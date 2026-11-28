[CmdletBinding()]
param(
    [string]$ConfigPath = '',
    [switch]$Quiet,
    [switch]$Notify
)

$ErrorActionPreference = 'Stop'
try { [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12 } catch { }
if ([string]::IsNullOrWhiteSpace($ConfigPath)) {
    $ConfigPath = Join-Path $PSScriptRoot 'update-config.json'
}

function Write-Info {
    param([string]$Message)
    if (-not $Quiet) { Write-Host $Message }
}

function ConvertTo-AppVersion {
    param([string]$Text)
    if ([string]::IsNullOrWhiteSpace($Text)) { return [version]::new(0, 0, 0) }
    $match = [regex]::Match($Text.Trim(), '(?i)^v?(\d+)(?:\.(\d+))?(?:\.(\d+))?')
    if (-not $match.Success) { throw "无法识别版本号: $Text" }
    $major = [int]$match.Groups[1].Value
    $minor = 0
    $patch = 0
    if ($match.Groups[2].Success) { $minor = [int]$match.Groups[2].Value }
    if ($match.Groups[3].Success) { $patch = [int]$match.Groups[3].Value }
    return [version]::new($major, $minor, $patch)
}

if (-not (Test-Path $ConfigPath)) {
    throw "找不到更新配置: $ConfigPath"
}

$config = Get-Content -Raw -Encoding UTF8 $ConfigPath | ConvertFrom-Json
$repo = [string]$config.repo
if ([string]::IsNullOrWhiteSpace($repo) -or $repo -match 'YOUR_|OWNER|example') {
    throw "请先编辑 update-config.json，把 repo 改成你的 GitHub 仓库，例如 yourname/yiyu-go"
}

$versionPath = Join-Path $PSScriptRoot 'VERSION'
$currentText = '0.0.0'
if (Test-Path $versionPath) {
    $currentText = (Get-Content -Raw -Encoding UTF8 $versionPath).Trim()
}
$current = ConvertTo-AppVersion $currentText

$headers = @{
    'User-Agent' = 'YiyuGo-Updater/1.0'
    'Accept' = 'application/vnd.github+json'
}

try {
    $release = Invoke-RestMethod -Uri "https://api.github.com/repos/$repo/releases/latest" -Headers $headers -TimeoutSec 25
} catch {
    throw "检查 GitHub Release 失败: $($_.Exception.Message)"
}

$latest = ConvertTo-AppVersion ([string]$release.tag_name)
$assetName = [string]$config.asset
$checksumName = [string]$config.checksumAsset
$asset = $release.assets | Where-Object { $_.name -eq $assetName } | Select-Object -First 1
$checksumAsset = $release.assets | Where-Object { $_.name -eq $checksumName } | Select-Object -First 1

if (-not $asset) {
    throw "Release $($release.tag_name) 里找不到资产 $assetName"
}

$available = $latest -gt $current
$checksumUrl = ''
if ($checksumAsset) { $checksumUrl = [string]$checksumAsset.browser_download_url }
$state = [ordered]@{
    current = $current.ToString()
    latest = $latest.ToString()
    available = $available
    tag = [string]$release.tag_name
    name = [string]$release.name
    publishedAt = [string]$release.published_at
    url = [string]$asset.browser_download_url
    checksumUrl = $checksumUrl
    notes = [string]$release.body
    checkedAt = (Get-Date).ToString('o')
}

$statePath = Join-Path $PSScriptRoot 'update-state.json'
$state | ConvertTo-Json -Depth 5 | Set-Content -Encoding UTF8 $statePath

if (-not $available) {
    Write-Info "已是最新版本: $current"
    return
}

Write-Info "发现新版本: $latest（当前 $current）"
Write-Info "下载地址: $($asset.browser_download_url)"
Write-Info "运行 update.bat 安装；或执行: powershell -ExecutionPolicy Bypass -File `"$PSScriptRoot\update.ps1`" -Apply"

if ($Notify) {
    try {
        Add-Type -AssemblyName System.Windows.Forms
        Add-Type -AssemblyName System.Drawing
        $notify = New-Object System.Windows.Forms.NotifyIcon
        $notify.Icon = [System.Drawing.SystemIcons]::Information
        $notify.BalloonTipTitle = '一隅围棋有新版本'
        $notify.BalloonTipText = "v$latest 可用，运行 update.bat 安装"
        $notify.Visible = $true
        $notify.ShowBalloonTip(10000)
        Start-Sleep -Seconds 10
        $notify.Dispose()
    } catch {
        # 计划任务/无桌面会话下通知可能不可用，静默忽略。
    }
}
