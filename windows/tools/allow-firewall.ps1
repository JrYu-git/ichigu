$ErrorActionPreference = 'Stop'
$ruleName = '一隅围棋 KataGo 8787'
$existing = Get-NetFirewallRule -DisplayName $ruleName -ErrorAction SilentlyContinue
if ($existing) {
    Write-Host "防火墙规则已存在，无需重复添加。"
} else {
    New-NetFirewallRule -DisplayName $ruleName -Direction Inbound -Protocol TCP -LocalPort 8787 -Action Allow -Profile Private | Out-Null
    Write-Host "已添加防火墙规则：$ruleName（仅专用网络）"
}
Read-Host "按回车关闭"
