#!/usr/bin/env python3
"""把 GoGameGuru Weekly Go Problems 的 SGF 转成一隅的题包 JSON。

数据来源：https://github.com/gogameguru/go-problems
许可：CC BY-NC-SA 4.0（见 web/puzzles/LICENSE-CC-BY-NC-SA-4.0.md）
"""
from __future__ import annotations

import json
import re
import sys
from pathlib import Path

LETTERS = "ABCDEFGHJKLMNOPQRST"


def parse_sgf(text: str) -> dict:
    pos = 0
    src = text.lstrip("\ufeff")

    def skip() -> None:
        nonlocal pos
        while pos < len(src) and src[pos].isspace():
            pos += 1

    def value() -> str:
        nonlocal pos
        if src[pos] != "[":
            raise ValueError("missing [")
        pos += 1
        out = []
        while pos < len(src):
            ch = src[pos]
            pos += 1
            if ch == "\\" and pos < len(src):
                out.append(src[pos])
                pos += 1
            elif ch == "]":
                return "".join(out)
            else:
                out.append(ch)
        raise ValueError("unterminated value")

    def node() -> dict:
        nonlocal pos
        props: dict[str, list[str]] = {}
        skip()
        while pos < len(src) and src[pos].isalpha():
            m = re.match(r"[A-Za-z]+", src[pos:])
            assert m
            key = m.group(0)
            pos += len(key)
            vals = []
            skip()
            while pos < len(src) and src[pos] == "[":
                vals.append(value())
                skip()
            props[key] = vals
        return props

    def tree() -> dict:
        nonlocal pos
        skip()
        if src[pos] != "(":
            raise ValueError("missing (")
        pos += 1
        nodes = []
        skip()
        while pos < len(src) and src[pos] == ";":
            pos += 1
            nodes.append(node())
            skip()
        children = []
        while pos < len(src) and src[pos] == "(":
            children.append(tree())
            skip()
        if pos >= len(src) or src[pos] != ")":
            raise ValueError("missing )")
        pos += 1
        return {"nodes": nodes, "children": children}

    return tree()


def is_correct(node: dict) -> bool:
    text = " ".join(node.get("C", []))
    return "correct" in text.lower()


def first_correct_path(tree: dict, path: list[dict] | None = None):
    path = list(path or [])
    path.extend(tree["nodes"])
    for node in tree["nodes"]:
        if is_correct(node):
            return path
    for child in tree["children"]:
        found = first_correct_path(child, path)
        if found:
            return found
    return None


def first_path(tree: dict, path: list[dict] | None = None):
    path = list(path or [])
    path.extend(tree["nodes"])
    if not tree["children"]:
        return path
    return first_path(tree["children"][0], path)


def go_coord(value: str, size: int) -> str:
    if not value or value == "tt" or len(value) < 2:
        return ""
    x = ord(value[0]) - 97
    y = ord(value[1]) - 97
    if x < 0 or y < 0 or x >= size or y >= size:
        return ""
    return LETTERS[x] + str(size - y)


def convert_sgf(text: str, *, pid: str, title: str, difficulty: str, source_file: str) -> dict:
    tree = parse_sgf(text)
    path = first_correct_path(tree) or first_path(tree)
    nodes = path
    root = nodes[0] if nodes else {}
    size_text = (root.get("SZ") or ["19"])[0]
    size = int(str(size_text).split(":")[0])
    black = []
    white = []
    for n in nodes:
        for v in n.get("AB", []):
            c = go_coord(v, size)
            if c:
                black.append(c)
        for v in n.get("AW", []):
            c = go_coord(v, size)
            if c:
                white.append(c)
    moves = []
    for n in nodes:
        color = "B" if "B" in n else "W" if "W" in n else ""
        if not color:
            continue
        raw = (n.get("B") or n.get("W") or [""])[0]
        coord = go_coord(raw, size)
        if raw and not coord and raw != "tt":
            continue
        moves.append({"color": color, "coord": coord, "pass": not coord})
    if not moves:
        raise ValueError("no moves")
    player = moves[0]["color"]

    def build(index: int):
        if index >= len(moves):
            return None
        move = moves[index]
        if move["color"] != player:
            return None
        reply = ""
        next_index = index + 1
        if next_index < len(moves) and moves[next_index]["color"] != player:
            reply = moves[next_index]["coord"]
            next_index += 1
        return {
            "player": move["coord"],
            "reply": reply,
            "next": build(next_index),
        }

    tree_json = build(0)
    if not tree_json:
        raise ValueError("no player path")
    comment = " ".join((root.get("C") or [""]))[:300]
    return {
        "id": pid,
        "title": title,
        "goal": "找出正解",
        "player": player,
        "black": black,
        "white": white,
        "tree": tree_json,
        "wrongReply": "",
        "goalType": "sequence",
        "targets": [],
        "difficulty": difficulty,
        "theme": "综合",
        "source": "GoGameGuru Weekly Go Problems",
        "sourceUrl": "https://github.com/gogameguru/go-problems",
        "sourceFile": source_file,
        "comment": comment,
    }


def main() -> None:
    if len(sys.argv) < 2:
        print("usage: import_gogameguru.py <go-problems-master>", file=sys.stderr)
        raise SystemExit(2)
    src = Path(sys.argv[1])
    out = Path(__file__).resolve().parents[1] / "web" / "puzzles"
    out.mkdir(parents=True, exist_ok=True)
    packs = []
    for folder, label in (("easy", "入门"), ("intermediate", "进阶"), ("hard", "高级")):
        files = sorted((src / "weekly-go-problems" / folder).glob("*.sgf"))
        puzzles = []
        failures = 0
        for i, file in enumerate(files, 1):
            pid = f"ggg-{folder}-{i:03d}"
            try:
                puzzle = convert_sgf(
                    file.read_text(encoding="utf-8", errors="replace"),
                    pid=pid,
                    title=f"GoGameGuru {label} {i:03d}",
                    difficulty=label,
                    source_file=file.name,
                )
                puzzles.append(puzzle)
            except Exception as exc:  # noqa: BLE001
                failures += 1
                print(f"skip {file.name}: {exc}", file=sys.stderr)
        data = {
            "id": f"ggg-{folder}",
            "name": f"GoGameGuru · {label}",
            "difficulty": label,
            "theme": "综合",
            "license": "CC BY-NC-SA 4.0",
            "source": "https://github.com/gogameguru/go-problems",
            "puzzles": puzzles,
        }
        (out / f"ggg-{folder}.json").write_text(
            json.dumps(data, ensure_ascii=False, separators=(",", ":")),
            encoding="utf-8",
        )
        packs.append({
            "id": f"ggg-{folder}",
            "name": f"GoGameGuru · {label}",
            "difficulty": label,
            "theme": "综合",
            "file": f"ggg-{folder}.json",
            "license": "CC BY-NC-SA 4.0",
            "count": len(puzzles),
            "source": "https://github.com/gogameguru/go-problems",
        })
        print(f"{folder}: {len(puzzles)} converted, {failures} skipped")
    (out / "index.json").write_text(
        json.dumps({"packs": packs}, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )


if __name__ == "__main__":
    main()
