@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo 即将请求管理员权限，为 8787 端口添加入站防火墙规则。
echo 只对“专用网络/家庭网络”开放，请不要在公共 Wi-Fi 下使用。
powershell -NoProfile -ExecutionPolicy Bypass -Command "Start-Process powershell -Verb RunAs -ArgumentList '-NoProfile -ExecutionPolicy Bypass -File \"%~dp0tools\allow-firewall.ps1\"'"
pause
