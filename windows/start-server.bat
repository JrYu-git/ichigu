@echo off
chcp 65001 >nul
cd /d "%~dp0"
title 一隅围棋 · KataGo Server

if not exist "runtime\python\python.exe" (
  echo [错误] 找不到 runtime\python\python.exe
  echo 请确认压缩包完整解压，不要只复制 bat 文件。
  pause
  exit /b 1
)

if not exist "katago\bin\katago-opencl.exe" (
  echo [错误] 找不到 katago\bin\katago-opencl.exe
  pause
  exit /b 1
)

set PYTHONUTF8=1
set YIGO_BACKEND=opencl
set YIGO_HOST=0.0.0.0
set PORT=8787

echo.
echo 正在启动 一隅围棋 · KataGo Server
echo 首次加载 93MB 模型可能需要几秒。
echo 关闭这个窗口即停止服务。
echo.
"runtime\python\python.exe" server.py

echo.
echo 服务已停止。
pause
