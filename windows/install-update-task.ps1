[CmdletBinding()]
param(
    [string]$TaskName = 'YiyuGoUpdateCheck',
    [string]$Time = '10:00'
)

$ErrorActionPreference = 'Stop'
$check = Join-Path $PSScriptRoot 'check-update.ps1'
if (-not (Test-Path $check)) { throw "找不到 check-update.ps1" }

$action = New-ScheduledTaskAction -Execute 'powershell.exe' -Argument "-NoProfile -ExecutionPolicy Bypass -File `"$check`" -Notify"
$logon = New-ScheduledTaskTrigger -AtLogOn
$daily = New-ScheduledTaskTrigger -Daily -At $Time
$settings = New-ScheduledTaskSettingsSet -StartWhenAvailable -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries

Register-ScheduledTask `
    -TaskName $TaskName `
    -Action $action `
    -Trigger @($logon, $daily) `
    -Settings $settings `
    -Description '一隅围棋：检查 GitHub Release 新版本' `
    -RunLevel Limited `
    -Force | Out-Null

Write-Host "已注册计划任务: $TaskName"
Write-Host "触发时机: 登录时 + 每天 $Time"
Write-Host "它只检查并提示，不会自动替换文件。"
