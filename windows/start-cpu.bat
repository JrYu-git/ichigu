@echo off
chcp 65001 >nul
cd /d "%~dp0"
title 一隅围棋 · KataGo Server (CPU 兼容模式)

if not exist "runtime\python\python.exe" (
  echo [错误] 找不到 runtime\python\python.exe
  pause
  exit /b 1
)

if not exist "katago\bin\katago-eigen.exe" (
  echo [错误] 找不到 katago\bin\katago-eigen.exe
  pause
  exit /b 1
)

set PYTHONUTF8=1
set YIGO_BACKEND=eigen
set YIGO_HOST=0.0.0.0
set PORT=8787

echo.
echo 正在启动 CPU 兼容模式（没有可用 OpenCL 显卡时使用）
echo.
"runtime\python\python.exe" server.py

echo.
echo 服务已停止。
pause
