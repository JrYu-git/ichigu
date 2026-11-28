#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
VERSION="$(tr -d '[:space:]' < "$ROOT/VERSION")"
KATAGO_BIN_DIR="${KATAGO_BIN_DIR:-$ROOT/../windows-server/katago/bin}"
KATAGO_MODEL="${KATAGO_MODEL:-$ROOT/../windows-server/katago/models/kata1-b18c384nbt-s9996604416-d4316597426.bin.gz}"
PYTHON_DIR="${PYTHON_DIR:-$ROOT/../windows-server/runtime/python}"
REPO="${GITHUB_REPOSITORY:-YOUR_GITHUB_USER/yiyu-go}"

for f in "$KATAGO_BIN_DIR/katago-opencl.exe" "$KATAGO_BIN_DIR/katago-eigen.exe" "$KATAGO_MODEL" "$PYTHON_DIR/python.exe"; do
  if [ ! -e "$f" ]; then
    echo "缺少打包输入: $f" >&2
    exit 2
  fi
done
if ! ls "$KATAGO_BIN_DIR"/*.dll >/dev/null 2>&1; then
  echo "缺少 KataGo 运行库 DLL: $KATAGO_BIN_DIR/*.dll" >&2
  exit 2
fi

WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT
PKG="$WORK/YiyuGo-Windows-$VERSION"
mkdir -p "$PKG/katago/bin" "$PKG/katago/models" "$PKG/katago/configs" "$PKG/web" "$PKG/runtime" "$PKG/tools" "$PKG/exports" "$PKG/katago/logs"

cp -R "$ROOT/web/." "$PKG/web/"
cp "$ROOT/server/server.py" "$PKG/server.py"
cp "$ROOT/katago/configs/gtp.cfg" "$PKG/katago/configs/"
cp "$ROOT/katago/NOTICE.md" "$ROOT/katago/LICENSE" "$ROOT/katago/NETWORK_LICENSE.md" "$PKG/katago/"
cp -R "$ROOT/windows/." "$PKG/"
cp "$KATAGO_BIN_DIR/katago-opencl.exe" "$KATAGO_BIN_DIR/katago-eigen.exe" "$PKG/katago/bin/"
cp "$KATAGO_BIN_DIR"/*.dll "$PKG/katago/bin/"
cp "$KATAGO_MODEL" "$PKG/katago/models/"
cp -R "$PYTHON_DIR" "$PKG/runtime/python"
cp "$ROOT/VERSION" "$PKG/VERSION"

printf '{\n  "repo": "%s",\n  "asset": "YiyuGo-Windows-Server.zip",\n  "checksumAsset": "YiyuGo-Windows-Server.zip.sha256",\n  "port": 8787\n}\n' "$REPO" > "$PKG/update-config.json"

find "$PKG" -name '__pycache__' -type d -prune -exec rm -rf {} +
find "$PKG" -name '.DS_Store' -delete

mkdir -p "$ROOT/dist"
rm -f "$ROOT/dist/YiyuGo-Windows-Server.zip" "$ROOT/dist/YiyuGo-Windows-Server.zip.sha256"
( cd "$WORK" && zip -r -q "$ROOT/dist/YiyuGo-Windows-Server.zip" "YiyuGo-Windows-$VERSION" )
( cd "$ROOT/dist" && sha256sum "YiyuGo-Windows-Server.zip" > "YiyuGo-Windows-Server.zip.sha256" )
echo "built -> $ROOT/dist/YiyuGo-Windows-Server.zip"
