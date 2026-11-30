# Changelog

## v1.3.0

- 接入 GoGameGuru 420 道分级死活题，含完整解答路径。
- 新增题库选择：按题包、题材、通过状态筛选，支持搜索。
- 做题进度保存到浏览器。
- GoGameGuru 数据按 CC BY-NC-SA 4.0 单独授权，仅非商业使用。


## v1.2.2

Windows 发布包与更新器修复：

- 发布包补齐 KataGo 运行库 DLL，修复 `0xC0000135` 无法启动。
- `.ps1` 改为 UTF-8 with BOM，兼容 Windows PowerShell 5.1。
- `check-update.ps1` / `update.ps1` 不再在 param 默认值里使用 `$PSScriptRoot`。
- 计划任务改为普通用户可注册的每日触发，并显式指定 `-Principal`。
- KataGo 可执行文件/模型缺失时，`starting` 会正确归零并显示错误。

## v1.2.1

- 增加连续提子死活题。
- 完成 SGF 导入、棋谱库、逐手复盘。
- 侧栏卡片可收起并记忆状态。

## v1.2.0

- 19 路死活顾问控制度菱形。
- 侧栏卡片可收起。
