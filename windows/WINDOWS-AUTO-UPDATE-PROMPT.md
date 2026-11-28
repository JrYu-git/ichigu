# Windows 定时更新围棋程序 · 给 DSH 的提示词

把下面整段复制给 Windows 那边的 DSH。

当前更新来源：

```text
https://github.com/JrYu-git/yiyu-go
```

> 注意：仓库如果没有发布 Release，任务可以先建好，但要等第一个
> `v1.0.0` Release 后才会真正下载更新。

## 复制给 Windows DSH 的提示词

~~~text
你是 Windows 上的 DSH。请实际执行下面的操作，不要只给建议。

目标：
在这台 Windows 上，为「一隅围棋」配置每天 04:00 自动更新。
更新来源是公开 GitHub 仓库：
https://github.com/JrYu-git/yiyu-go

安全约束：
- 仓库是公开的，不要上传、打印或保存任何 GitHub token。
- 不要修改 exports/、logs/、backups/ 里的用户数据。
- 更新失败必须使用 update.ps1 自带逻辑回滚。
- 如果找不到安装目录、更新脚本或 Release，停止并报告，不要创建假任务。
- 只在这台 Windows 上操作，不要动 Mac。

第一步：找到安装目录
寻找同时包含以下文件的目录：
- server.py
- update.ps1
- check-update.ps1
- web\index.html
- start-server.bat

优先检查：
D:\YiyuGo
C:\YiyuGo
如果不在，再在 C:\ 和 D:\ 下搜索 server.py + update.ps1。
找到后把绝对路径记为 $root。

第二步：检查更新配置
读取 $root\update-config.json。
如果不是下面内容，就修正并保存：
{
  "repo": "JrYu-git/yiyu-go",
  "asset": "YiyuGo-Windows-Server.zip",
  "checksumAsset": "YiyuGo-Windows-Server.zip.sha256",
  "port": 8787
}

第三步：检查 GitHub Release
请求：
https://api.github.com/repos/JrYu-git/yiyu-go/releases/latest

要求：
- 必须存在 tag_name。
- 必须存在 YiyuGo-Windows-Server.zip。
- 必须存在 YiyuGo-Windows-Server.zip.sha256。

如果返回 404、没有 Release 或缺少资产：
记录“当前没有可用 Release”，继续创建任务，但明确报告
“任务已建，等第一个 Release 后才生效”，不要声称已经能自动更新。

第四步：先测试检查脚本
在 $root 下运行：
powershell -NoProfile -ExecutionPolicy Bypass -File "$root\check-update.ps1"

要求：
- 不报语法错误。
- 生成 update-state.json。
- 如果有 Release，输出当前版本和最新版本。

第五步：创建自动更新包装脚本
在 $root 下创建 auto-update.ps1，内容如下（把 $root 换成实际路径）：

$logDir = Join-Path $PSScriptRoot 'logs'
New-Item -ItemType Directory -Force -Path $logDir | Out-Null
$log = Join-Path $logDir 'auto-update.log'
"[$(Get-Date -Format o)] auto update start" | Out-File $log -Append -Encoding utf8
& (Join-Path $PSScriptRoot 'update.ps1') -Apply -Yes *>> $log
"[$(Get-Date -Format o)] auto update exit=$LASTEXITCODE" | Out-File $log -Append -Encoding utf8

第六步：注册计划任务
任务名：YiyuGoAutoUpdate
触发：每天 04:00
执行：
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "$root\auto-update.ps1"
要求：
- 使用当前 Windows 用户。
- LogonType 使用 Interactive，只在用户登录时运行。
- RunLevel 使用 Limited，不需要管理员。
- 设置 StartWhenAvailable。
- 任务失败后保留日志。
- 注册完成后用 Get-ScheduledTask 和 Get-ScheduledTaskInfo 验证。

第七步：健康检查
请求：
http://127.0.0.1:8787/api/katago/status
要求 ready 为 true。
如果服务当前没运行，不要为了测试强行更新；只报告“服务未运行”。

第八步：输出结果
请明确列出：
1. 安装目录
2. 任务名和下次运行时间
3. 日志路径
4. 当前版本
5. 最新 Release 版本（没有就写“暂无 Release”）
6. /api/katago/status 是否 ready
7. 是否已经具备自动更新条件

不要做：
- 不要开放 8787 到公网。
- 不要用 git pull 覆盖运行目录。
- 不要在游戏进行中手动触发更新。
- 不要删除旧版本备份；update.ps1 会保留最近 3 个。
~~~

## 使用说明

- 默认每天 **04:00** 自动更新，避免影响下棋。
- 更新前会备份，更新后会请求 `/api/katago/status` 做健康检查；失败会自动回滚。
- 日志位置：

```text
安装目录\logs\auto-update.log
```

- 现在仓库如果没有 Release，任务第一次运行只会记录“暂无 Release”。等发布
  `v1.0.0` 后才会真正下载更新。
- 如果只想每天检查、不自动安装，把任务里的 `auto-update.ps1` 换成
  `check-update.ps1`，并去掉 `-Apply -Yes`。
