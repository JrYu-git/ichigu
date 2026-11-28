@echo off
chcp 65001 >nul
echo 本机 IPv4 地址：
echo.
powershell -NoProfile -Command "Get-NetIPAddress -AddressFamily IPv4 | Where-Object { $_.IPAddress -notlike '127.*' -and $_.IPAddress -notlike '169.254.*' } | Select-Object IPAddress,InterfaceAlias | Format-Table -AutoSize"
echo.
echo 手机和电脑要在同一个 Wi-Fi/局域网，手机浏览器打开：
echo http://电脑IP:8787/
pause
