[CmdletBinding()]
param(
    [string]$TaskName = 'YiyuGoUpdateCheck',
    [string]$Time = '10:00'
)

$ErrorActionPreference = 'Stop'
$check = Join-Path $PSScriptRoot 'check-update.ps1'
if (-not (Test-Path $check)) { throw "找不到 check-update.ps1" }

$userId = [System.Security.Principal.WindowsIdentity]::GetCurrent().Name
$action = New-ScheduledTaskAction -Execute 'powershell.exe' -Argument "-NoProfile -ExecutionPolicy Bypass -File `"$check`" -Notify"
# 非管理员注册 AtLogOn 在部分 Windows 10 上会被拒绝；每日触发更可靠。
$daily = New-ScheduledTaskTrigger -Daily -At $Time
$settings = New-ScheduledTaskSettingsSet -StartWhenAvailable -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries
$principal = New-ScheduledTaskPrincipal -UserId $userId -LogonType Interactive -RunLevel Limited

try {
    Register-ScheduledTask `
        -TaskName $TaskName `
        -Action $action `
        -Trigger @($daily) `
        -Settings $settings `
        -Principal $principal `
        -Description '一隅围棋：每天检查 GitHub Release 新版本' `
        -Force | Out-Null
} catch {
    Write-Host "注册计划任务失败：$($_.Exception.Message)" -ForegroundColor Red
    Write-Host "请右键 install-update-task.bat，选择「以管理员身份运行」后重试。" -ForegroundColor Yellow
    exit 1
}

Write-Host "已注册计划任务: $TaskName"
Write-Host "触发时机: 每天 $Time"
Write-Host "它只检查并提示，不会自动替换文件。"
