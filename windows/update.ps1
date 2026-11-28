[CmdletBinding()]
param(
    [switch]$Apply,
    [switch]$Yes,
    [string]$ConfigPath = ''
)

$ErrorActionPreference = 'Stop'
$Root = $PSScriptRoot
if ([string]::IsNullOrWhiteSpace($ConfigPath)) {
    $ConfigPath = Join-Path $Root 'update-config.json'
}

function Write-Step {
    param([string]$Message)
    Write-Host ""
    Write-Host "== $Message =="
}

function Stop-YiyuServer {
    param([int]$Port)
    $stopped = $false
    if (Get-Command Get-NetTCPConnection -ErrorAction SilentlyContinue) {
        $connections = Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction SilentlyContinue
        foreach ($connection in $connections) {
            try {
                Stop-Process -Id $connection.OwningProcess -Force -ErrorAction Stop
                $stopped = $true
            } catch { }
        }
    } else {
        # 老系统没有 Get-NetTCPConnection，退回 netstat。
        $lines = netstat -ano | Select-String -Pattern ":$Port\s+.*LISTENING\s+(\d+)$"
        foreach ($line in $lines) {
            if ($line.Matches.Count -gt 0) {
                $procId = [int]$line.Matches[0].Groups[1].Value
                try {
                    Stop-Process -Id $procId -Force -ErrorAction Stop
                    $stopped = $true
                } catch { }
            }
        }
    }
    if ($stopped) { Start-Sleep -Seconds 2 }
}

function Start-YiyuServer {
    $bat = Join-Path $Root 'start-server.bat'
    if (-not (Test-Path $bat)) { throw "找不到 start-server.bat" }
    $cmd = $env:ComSpec
    if ([string]::IsNullOrWhiteSpace($cmd)) { $cmd = 'cmd.exe' }
    Start-Process -FilePath $cmd -ArgumentList @("/c", "`"$bat`"") -WorkingDirectory $Root -WindowStyle Minimized | Out-Null
}

function Test-YiyuHealth {
    param([int]$Port, [int]$TimeoutSeconds = 90)
    $deadline = (Get-Date).AddSeconds($TimeoutSeconds)
    while ((Get-Date) -lt $deadline) {
        try {
            $status = Invoke-RestMethod -Uri "http://127.0.0.1:$Port/api/katago/status" -TimeoutSec 3
            if ($status.ready -eq $true) { return $true }
        } catch { }
        Start-Sleep -Seconds 2
    }
    return $false
}

function Restore-Package {
    param([string]$BackupDir)
    Write-Step '回滚到更新前的版本'
    Stop-YiyuServer -Port $Port
    $keep = @('update-config.json', 'update-state.json', 'exports', 'logs', 'backups', 'updates', 'update.ps1', 'check-update.ps1', 'update.bat', 'check-update.bat')
    Get-ChildItem $Root -Force | Where-Object { $keep -notcontains $_.Name } | ForEach-Object {
        $target = Join-Path $Root $_.Name
        if ($_.PSIsContainer) {
            Remove-Item $target -Recurse -Force -ErrorAction SilentlyContinue
        } else {
            Remove-Item $target -Force -ErrorAction SilentlyContinue
        }
    }
    Get-ChildItem $BackupDir -Force | ForEach-Object {
        Copy-Item $_.FullName -Destination $Root -Recurse -Force
    }
    Start-YiyuServer
    if (Test-YiyuHealth -Port $Port -TimeoutSeconds 60) {
        Write-Host "已回滚并重新启动。"
    } else {
        Write-Host "回滚后服务仍未就绪，请手动检查 start-server.bat。"
    }
}

if (-not $Apply) {
    & (Join-Path $Root 'check-update.ps1') -ConfigPath $ConfigPath
    Write-Host ""
    Write-Host "当前只是检查。要安装更新，请运行:"
    Write-Host "  update.bat"
    Write-Host "或:"
    Write-Host "  powershell -ExecutionPolicy Bypass -File `"$Root\update.ps1`" -Apply"
    exit 0
}

$config = Get-Content -Raw -Encoding UTF8 $ConfigPath | ConvertFrom-Json
$port = 8787
if ($config.port) { $port = [int]$config.port }

Write-Step '检查新版本'
& (Join-Path $Root 'check-update.ps1') -ConfigPath $ConfigPath -Quiet
$statePath = Join-Path $Root 'update-state.json'
if (-not (Test-Path $statePath)) { throw "没有生成 update-state.json" }
$state = Get-Content -Raw -Encoding UTF8 $statePath | ConvertFrom-Json
if (-not $state.available) {
    Write-Host "已是最新版本: $($state.current)"
    exit 0
}

Write-Host "当前版本: $($state.current)"
Write-Host "最新版本: $($state.latest)"
if ($state.notes) {
    Write-Host ""
    Write-Host "更新说明:"
    Write-Host $state.notes
}
Write-Host ""
if (-not $Yes) {
    $answer = Read-Host "确认下载并安装这个版本？输入 y 继续"
    if ($answer -notmatch '^[yY]') {
        Write-Host "已取消。"
        exit 0
    }
}

$updatesDir = Join-Path $Root 'updates'
Remove-Item $updatesDir -Recurse -Force -ErrorAction SilentlyContinue
New-Item -ItemType Directory -Path $updatesDir | Out-Null
$zipPath = Join-Path $updatesDir 'package.zip'
$stageDir = Join-Path $updatesDir 'stage'

Write-Step "下载 $($state.latest)"
Invoke-WebRequest -Uri $state.url -OutFile $zipPath -UseBasicParsing -TimeoutSec 300
if (-not (Test-Path $zipPath)) { throw "下载失败" }

Write-Step '校验 SHA256'
if ([string]::IsNullOrWhiteSpace([string]$state.checksumUrl)) {
    throw "Release 没有提供 checksum 文件，拒绝安装"
}
$checksumText = (Invoke-WebRequest -Uri $state.checksumUrl -UseBasicParsing -TimeoutSec 30).Content
$expected = (($checksumText -split '\s+') | Where-Object { $_ -match '^[0-9a-fA-F]{64}$' } | Select-Object -First 1)
if (-not $expected) { throw "无法解析 SHA256 文件" }
$actual = (Get-FileHash -Algorithm SHA256 -Path $zipPath).Hash
if ($actual.ToLower() -ne $expected.ToLower()) {
    throw "SHA256 不匹配，拒绝安装"
}
Write-Host "SHA256 校验通过。"

Write-Step '解压'
Expand-Archive -Path $zipPath -DestinationPath $stageDir -Force
$packageRoot = Get-ChildItem $stageDir -Directory | Where-Object {
    Test-Path (Join-Path $_.FullName 'server.py')
} | Select-Object -First 1
if (-not $packageRoot) { throw "更新包结构不正确：找不到 server.py" }

Write-Step '停止服务'
Stop-YiyuServer -Port $port

$backupName = "v$($state.current)-$(Get-Date -Format 'yyyyMMdd-HHmmss')"
$backupDir = Join-Path $Root "backups\$backupName"
New-Item -ItemType Directory -Path $backupDir -Force | Out-Null
Write-Step "备份当前版本到 $backupDir"
$skipBackup = @('exports', 'logs', 'backups', 'updates')
Get-ChildItem $Root -Force | Where-Object { $skipBackup -notcontains $_.Name } | ForEach-Object {
    Copy-Item $_.FullName -Destination $backupDir -Recurse -Force
}

try {
    Write-Step '替换文件'
    $preserve = @(
        'update-config.json', 'update-state.json', 'exports', 'logs', 'backups', 'updates',
        'update.ps1', 'check-update.ps1', 'update.bat', 'check-update.bat'
    )
    Get-ChildItem $packageRoot.FullName -Force | Where-Object { $preserve -notcontains $_.Name } | ForEach-Object {
        $target = Join-Path $Root $_.Name
        if ($_.PSIsContainer) {
            Remove-Item $target -Recurse -Force -ErrorAction SilentlyContinue
            Copy-Item $_.FullName -Destination $target -Recurse -Force
        } else {
            Copy-Item $_.FullName -Destination $target -Force
        }
    }

    Write-Step '启动新版本'
    Start-YiyuServer
    if (-not (Test-YiyuHealth -Port $port -TimeoutSeconds 90)) {
        throw "新版本启动后健康检查失败"
    }
    Write-Host ""
    Write-Host "更新成功: $($state.latest)"
    Write-Host "手机刷新页面即可。"
} catch {
    Write-Host ""
    Write-Host "更新失败: $($_.Exception.Message)"
    Restore-Package -BackupDir $backupDir
    exit 1
} finally {
    Remove-Item $stageDir -Recurse -Force -ErrorAction SilentlyContinue
    Remove-Item $zipPath -Force -ErrorAction SilentlyContinue
}

# 只保留最近 3 个备份
$backups = Get-ChildItem (Join-Path $Root 'backups') -Directory -ErrorAction SilentlyContinue | Sort-Object Name -Descending
if ($backups.Count -gt 3) {
    $backups | Select-Object -Skip 3 | ForEach-Object {
        Remove-Item $_.FullName -Recurse -Force -ErrorAction SilentlyContinue
    }
}
