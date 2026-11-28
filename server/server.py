#!/usr/bin/env python3
"""一隅 · KataGo 本地桥（Windows / macOS / Linux 可运行）
启动 KataGo GTP 子进程，并给网页提供 /api/katago/* 接口。
默认监听 0.0.0.0，方便同一局域网内的手机访问；请只在可信局域网使用。
"""
from __future__ import annotations

import json
import os
import re
import queue
import socket
import subprocess
import sys
import threading
import time
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlparse

BASE = Path(__file__).resolve().parent

def _default_dir(name: str) -> Path:
    """包根目录和源码目录都能找到资源。"""
    local = BASE / name
    if local.exists():
        return local
    return BASE.parent / name

KATAGO_DIR = Path(os.environ.get("KATAGO_HOME", _default_dir("katago"))).resolve()
MODEL = Path(
    os.environ.get(
        "KATAGO_MODEL",
        KATAGO_DIR / "models" / "kata1-b18c384nbt-s9996604416-d4316597426.bin.gz",
    )
).resolve()
CONFIG = Path(os.environ.get("KATAGO_CONFIG", KATAGO_DIR / "configs" / "gtp.cfg")).resolve()
WEB_DIR = Path(os.environ.get("YIGO_WEB_DIR", _default_dir("web"))).resolve()
EXPORT_DIR = Path(os.environ.get("YIGO_EXPORT_DIR", BASE / "exports")).resolve()

def _default_katago_exe() -> Path:
    if os.name == "nt":
        backend = (os.environ.get("YIGO_BACKEND") or "opencl").lower()
        name = "katago-eigen.exe" if backend in ("eigen", "cpu", "eigenavx2") else "katago-opencl.exe"
        return KATAGO_DIR / "bin" / name
    return KATAGO_DIR / "bin" / "katago"

KATAGO_EXE = Path(os.environ.get("YIGO_KATAGO_EXE", str(_default_katago_exe()))).resolve()
HOST = os.environ.get("YIGO_HOST", "0.0.0.0")
PORT = int(os.environ.get("PORT", "8787"))
MAX_HISTORY = 500


def log(message: str) -> None:
    try:
        print(message, flush=True)
    except UnicodeEncodeError:
        print(message.encode("utf-8", "replace").decode("utf-8", "replace"), flush=True)


class KataGoError(RuntimeError):
    pass


class KataGoEngine:
    def __init__(self) -> None:
        self.lock = threading.RLock()
        self.proc: subprocess.Popen | None = None
        self.ready = False
        self.starting = False
        self.error = ""
        self.version = ""
        self.backend = ""
        self.last_stderr: list[str] = []
        self._start_thread: threading.Thread | None = None
        self.line_queue: queue.Queue = queue.Queue()

    def start_async(self) -> None:
        if self._start_thread and self._start_thread.is_alive():
            return
        self._start_thread = threading.Thread(target=self._start_safe, name="katago-start", daemon=True)
        self._start_thread.start()

    def _start_safe(self) -> None:
        try:
            self.start()
        except Exception as exc:  # noqa: BLE001
            self.ready = False
            self.error = str(exc)
            log("KataGo 启动失败: " + str(exc))

    def start(self) -> None:
        with self.lock:
            if self.ready and self.proc and self.proc.poll() is None:
                return
            if self.starting:
                return
            self.starting = True
            self.error = ""
            self.ready = False
            try:
                if not KATAGO_DIR.exists():
                    raise KataGoError("找不到 katago 目录")
                if not KATAGO_EXE.exists():
                    raise KataGoError("找不到 KataGo 可执行文件: " + str(KATAGO_EXE))
                if not MODEL.exists():
                    raise KataGoError("找不到模型文件: " + str(MODEL))
                log("正在加载 KataGo / " + MODEL.name + " ...")
                self.line_queue = queue.Queue()
                self.proc = subprocess.Popen(
                    [
                        str(KATAGO_EXE),
                        "gtp",
                        "-model",
                        str(MODEL),
                        "-config",
                        str(CONFIG),
                    ],
                    cwd=str(KATAGO_DIR),
                    stdin=subprocess.PIPE,
                    stdout=subprocess.PIPE,
                    stderr=subprocess.PIPE,
                    text=True,
                    bufsize=1,
                    creationflags=(subprocess.CREATE_NO_WINDOW if os.name == "nt" else 0),
                )
                threading.Thread(target=self._drain_stdout, name="katago-stdout", daemon=True).start()
                threading.Thread(target=self._drain_stderr, name="katago-stderr", daemon=True).start()
                try:
                    version = self.command("version", timeout=45)
                    self.version = version.strip()
                    log("KataGo 已就绪: " + self.version)
                    self.ready = True
                except Exception:
                    self.ready = False
                    raise
            finally:
                # 关键：前置检查/Popen/握手任何一步失败，都必须清掉 starting，
                # 否则前端会永远显示“引擎加载中”。
                self.starting = False

    def _drain_stdout(self) -> None:
        proc = self.proc
        if not proc or not proc.stdout:
            return
        q = self.line_queue
        try:
            for line in proc.stdout:
                q.put(line.rstrip("\r\n"))
        except Exception:  # noqa: BLE001
            pass
        finally:
            q.put(None)

    def _drain_stderr(self) -> None:
        proc = self.proc
        if not proc or not proc.stderr:
            return
        for line in proc.stderr:
            text = line.rstrip()
            if not text:
                continue
            self.last_stderr.append(text)
            if len(self.last_stderr) > 20:
                self.last_stderr.pop(0)
            if "backend" in text.lower() or "MPSGraph" in text:
                if "Metal" in text:
                    self.backend = "Metal"
                elif "OpenCL" in text:
                    self.backend = "OpenCL"
                elif "Eigen" in text:
                    self.backend = "CPU"
            if os.environ.get("KATAGO_VERBOSE"):
                print("[katago] " + text, flush=True)

    def _readline(self, timeout: float) -> str:
        if not self.proc:
            raise KataGoError("KataGo 进程不存在")
        try:
            line = self.line_queue.get(timeout=max(0.01, timeout))
        except queue.Empty:
            raise KataGoError("KataGo 响应超时")
        if line is None:
            raise KataGoError("KataGo 进程已退出")
        return line

    def command(self, text: str, timeout: float = 90.0, collect: bool = False):
        if not self.proc or not self.proc.stdin:
            raise KataGoError("KataGo 进程未启动")
        with self.lock:
            if self.proc.poll() is not None:
                raise KataGoError("KataGo 进程已退出")
            self.proc.stdin.write(text + "\n")
            self.proc.stdin.flush()
            extra: list[str] = []
            deadline = time.monotonic() + timeout
            while True:
                remain = deadline - time.monotonic()
                if remain <= 0:
                    raise KataGoError("KataGo 响应超时")
                line = self._readline(remain)
                if not line:
                    continue
                if line.startswith("="):
                    body = line[1:].strip()
                    return (body, extra) if collect else body
                if line.startswith("?"):
                    raise KataGoError("KataGo: " + line[1:].strip())
                if collect:
                    extra.append(line)

    def evaluate(self, size: int, komi: float, history: list, handicap: list = None) -> dict:
        """KataGo 单次网络评估，返回白棋胜率（0-1）。"""
        with self.lock:
            if not self.ready:
                raise KataGoError(self.error or "KataGo 正在加载")
            if self.proc is None or self.proc.poll() is not None:
                self.ready = False
                self.start()
            try:
                self._prepare(size, komi, history, handicap)
                self.proc.stdin.write("kata-raw-nn 0\n")
                self.proc.stdin.flush()
                prefix = []
                while True:
                    line = self._readline(20)
                    if line.startswith("="):
                        break
                    if line.startswith("?"):
                        raise KataGoError("KataGo: " + line[1:].strip())
                    prefix.append(line)
                # KataGo 的 raw-nn 结果会缓冲到下一次命令，发一个 name 把输出冲出来。
                _, extra = self.command("name", timeout=20, collect=True)
                text = " ".join(prefix + extra)
                match = re.search(r"whiteWin\s+([0-9.]+)", text)
                if not match:
                    raise KataGoError("KataGo 没有返回 whiteWin")
                white_win = max(0.0, min(1.0, float(match.group(1))))
                lead = 0.0
                lead_match = re.search(r"whiteLead\s+(-?[0-9.]+)", text)
                if lead_match:
                    lead = float(lead_match.group(1))
                return {
                    "whiteWin": white_win,
                    "blackWin": 1.0 - white_win,
                    "whiteLead": lead,
                }
            except Exception:
                try:
                    self.restart_process()
                except Exception:  # noqa: BLE001
                    pass
                raise

    def status(self) -> dict:
        return {
            "available": True,
            "ready": self.ready,
            "starting": self.starting,
            "error": self.error,
            "version": self.version,
            "backend": self.backend,
            "model": MODEL.name,
            "modelSizeMB": round(MODEL.stat().st_size / 1024 / 1024) if MODEL.exists() else 0,
            "port": PORT,
        }

    def _prepare(self, size: int, komi: float, history: list, handicap: list = None) -> None:
        if size not in (9, 13, 19):
            raise KataGoError("不支持的棋盘大小")
        self.command("boardsize %d" % size, timeout=15)
        self.command("komi %.1f" % float(komi), timeout=15)
        self.command("kata-set-rules chinese", timeout=15)
        self.command("clear_board", timeout=15)
        if handicap:
            coords = []
            for point in handicap:
                text = str(point).strip()
                if text:
                    coords.append(text)
            if coords:
                # 4 子以内用 set_free_handicap；5-7 子先摆 4 子，再把多出的黑子
                # 用 play B 补上。KataGo 对 5/6 子的 set_free_handicap 偶尔会失步。
                base = coords[:4] if len(coords) > 4 else coords
                self.command("set_free_handicap " + " ".join(base), timeout=15)
                for extra in coords[4:]:
                    self.command("play B " + extra, timeout=15)
        for item in history:
            color = str(item.get("color", "")).upper()
            move = str(item.get("move", ""))
            if color not in ("B", "W") or not move:
                continue
            if move.lower() == "pass":
                move = "pass"
            self.command("play %s %s" % (color, move), timeout=15)

    def restart_process(self) -> None:
        try:
            if self.proc is not None:
                self.proc.kill()
                self.proc.wait(timeout=5)
        except Exception:  # noqa: BLE001
            pass
        self.proc = None
        self.ready = False
        self.starting = False
        self.start()

    def genmove(self, size: int, komi: float, history: list, visits: int, color: str = "W", handicap: list = None) -> dict:
        color = str(color).upper()
        if color not in ("B", "W"):
            color = "W"
        with self.lock:
            if not self.ready:
                raise KataGoError(self.error or "KataGo 正在加载")
            if self.proc is None or self.proc.poll() is not None:
                self.ready = False
                self.start()
            try:
                self._prepare(size, komi, history, handicap)
                self.command("kata-set-param maxVisits %d" % max(20, min(3000, int(visits))), timeout=15)
                started = time.monotonic()
                move = self.command("genmove %s" % color, timeout=60)
            except Exception:
                try:
                    self.restart_process()
                except Exception:  # noqa: BLE001
                    pass
                raise
            elapsed = time.monotonic() - started
            raw = move.strip()
            move = raw.split()[0] if raw else "pass"
            # 如果 GTP 流发生错位，genmove 会瞬间返回 pass。棋盘还远未下满时，
            # 重启子进程再试一次，避免整盘白棋全部变成“虚手”。
            near_end = len(history) + len(handicap or []) >= size * size - 10
            if (not raw or (move.lower() in ("resign", "pass") and not near_end)):
                log("KataGo 疑似失步，重启子进程后重试")
                self.restart_process()
                self._prepare(size, komi, history, handicap)
                self.command("kata-set-param maxVisits %d" % max(20, min(3000, int(visits))), timeout=15)
                started = time.monotonic()
                move = self.command("genmove %s" % color, timeout=60)
                elapsed = time.monotonic() - started
                raw = move.strip()
                move = raw.split()[0] if raw else "pass"
            if move.lower() in ("resign", "pass"):
                return {"move": "pass", "raw": move, "visits": visits, "elapsed": elapsed}
            return {
                "move": move,
                "raw": move,
                "visits": visits,
                "elapsed": elapsed,
                "model": MODEL.name,
            }



ENGINE = KataGoEngine()


def parse_body(handler) -> dict:
    length = int(handler.headers.get("Content-Length", "0") or "0")
    if length <= 0 or length > 2_000_000:
        raise ValueError("请求体为空或过大")
    raw = handler.rfile.read(length)
    return json.loads(raw.decode("utf-8"))


class Handler(SimpleHTTPRequestHandler):
    server_version = "YiyuKataGo/1.0"

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(WEB_DIR), **kwargs)

    def end_headers(self) -> None:
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def do_OPTIONS(self) -> None:  # noqa: N802
        self.send_response(204)
        self.end_headers()

    def do_GET(self) -> None:  # noqa: N802
        path = urlparse(self.path).path
        if path == "/api/katago/status":
            self.send_json(ENGINE.status())
            return
        if path.startswith("/katago/"):
            # 运行时不通过静态服务器暴露，避免误下载大模型
            self.send_error(404)
            return
        super().do_GET()

    def do_POST(self) -> None:  # noqa: N802
        path = urlparse(self.path).path
        if path not in ("/api/katago/move", "/api/katago/review", "/api/katago/eval", "/api/kifu/save"):
            self.send_error(404)
            return
        try:
            data = parse_body(self)
            if path == "/api/kifu/save":
                name = "".join(
                    ch for ch in str(data.get("name", "game")) if ch.isalnum() or ch in "-_."
                ).strip("._") or "game"
                if not name.lower().endswith(".sgf"):
                    name += ".sgf"
                sgf = str(data.get("sgf", ""))
                if not sgf.startswith("(") or len(sgf) > 500_000:
                    raise ValueError("棋谱内容无效")
                EXPORT_DIR.mkdir(parents=True, exist_ok=True)
                target = EXPORT_DIR / name
                counter = 1
                while target.exists():
                    target = EXPORT_DIR / (Path(name).stem + "-" + str(counter) + ".sgf")
                    counter += 1
                target.write_text(sgf, encoding="utf-8")
                meta = data.get("meta")
                if isinstance(meta, dict):
                    target.with_suffix(".json").write_text(
                        json.dumps(meta, ensure_ascii=False, indent=2),
                        encoding="utf-8",
                    )
                self.send_json({"ok": True, "path": str(target.relative_to(BASE))})
                return
            size = int(data.get("size", 19))
            komi = float(data.get("komi", 7.5))
            visits = int(data.get("visits", 500))
            if path.endswith("/eval"):
                history = data.get("history", [])
                if not isinstance(history, list):
                    raise ValueError("history 必须是数组")
                handicap = data.get("handicap", [])
                if not isinstance(handicap, list):
                    handicap = []
                result = ENGINE.evaluate(size, komi, history[-MAX_HISTORY:], handicap)
                self.send_json({"ok": True, **result, "model": MODEL.name})
                return
            if path.endswith("/review"):
                positions = data.get("positions", [])
                if not isinstance(positions, list) or not positions:
                    raise ValueError("positions 必须是非空数组")
                out = []
                for item in positions[:8]:
                    moves = item.get("moves", [])
                    if not isinstance(moves, list):
                        moves = []
                    color = str(item.get("color", "W")).upper()
                    handicap = item.get("handicap", [])
                    if not isinstance(handicap, list):
                        handicap = []
                    try:
                        result = ENGINE.genmove(size, komi, moves[-MAX_HISTORY:], visits, color, handicap)
                        out.append({
                            "best": result.get("move", "pass"),
                            "visits": result.get("visits", visits),
                            "elapsed": result.get("elapsed", 0),
                        })
                    except Exception as exc:  # noqa: BLE001
                        out.append({"best": "", "error": str(exc)})
                self.send_json({"ok": True, "positions": out, "model": MODEL.name})
                return
            history = data.get("history", [])
            if not isinstance(history, list):
                raise ValueError("history 必须是数组")
            history = history[-MAX_HISTORY:]
            handicap = data.get("handicap", [])
            if not isinstance(handicap, list):
                handicap = []
            result = ENGINE.genmove(size, komi, history, visits, "W", handicap)
            self.send_json({"ok": True, **result})
        except KataGoError as exc:
            self.send_json({"ok": False, "error": str(exc), "status": ENGINE.status()}, status=503)
        except Exception as exc:  # noqa: BLE001
            self.send_json({"ok": False, "error": str(exc)}, status=400)

    def send_json(self, payload: dict, status: int = 200) -> None:
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def log_message(self, fmt: str, *args) -> None:
        # 只记录 API 和错误，静态文件安静一点
        if self.path.startswith("/api/"):
            log("%s - %s" % (self.address_string(), fmt % args))


def main() -> None:
    if not MODEL.exists():
        log("找不到模型: " + str(MODEL))
    ENGINE.start_async()
    server = ThreadingHTTPServer((HOST, PORT), Handler)
    server.daemon_threads = True
    ips = set()
    try:
        for ip in socket.gethostbyname_ex(socket.gethostname())[2]:
            if not ip.startswith("127."):
                ips.add(ip)
    except Exception:  # noqa: BLE001
        pass
    log("")
    log("一隅 · KataGo Server")
    log("  本机: http://127.0.0.1:%d/" % PORT)
    for ip in sorted(ips):
        log("  手机: http://%s:%d/" % (ip, PORT))
    log("  模型: " + MODEL.name)
    log("  引擎: " + str(KATAGO_EXE))
    log("  监听: %s:%d" % (HOST, PORT))
    log("  提示: 首次加载模型需要几秒；关闭窗口即停止。")
    log("")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        log("\n正在退出。")
    finally:
        if ENGINE.proc and ENGINE.proc.poll() is None:
            try:
                ENGINE.proc.terminate()
            except Exception:
                pass
        server.server_close()


if __name__ == "__main__":
    main()
