# 一隅围棋

一个可离线运行的围棋网页 + Windows 局域网服务器。

- 网页：9 / 13 / 19 路、25 级到 9 段、推荐手、回退、数子、训练小隅
- 死活顾问：9/13/19 路；空点按控制度画不同大小的黑/白菱形，不再只显示完全围住的实地
- 侧栏卡片：状态、胜率、死活、训练、死活题、数子、棋谱都可收起，状态会记住
- 棋谱：SGF 导入、棋谱库、逐手复盘
- 死活题：5 道内置题 + 420 道 GoGameGuru 题，可按题包/题材/状态筛选，支持提示、悔棋、看答案
- 题库许可：GoGameGuru 数据为 CC BY-NC-SA 4.0，仅非商业使用；代码仍是 GPL-3.0
- 高段：通过本机 KataGo 提供 1–9 段、指导棋、老师复盘、KataGo 网络胜率
- Windows：便携式服务器，手机浏览器访问

## 这个仓库放什么

```text
web/                网页源码
server/server.py    跨平台 KataGo HTTP bridge
windows/            Windows 启动、更新、防火墙脚本
katago/             gtp.cfg 和第三方许可证（不含 exe/模型）
scripts/            本地打包脚本
.github/workflows/  GitHub Actions 发布 Windows ZIP
```

**不提交** 93MB 模型、KataGo exe、嵌入式 Python、ZIP、棋谱和日志。它们通过
GitHub Releases 的构建产物分发，或从官方地址下载。

## 本地开发

```bash
cd server
python3 server.py
```

默认监听 `0.0.0.0:8787`，手机和电脑同一局域网即可访问。

Windows 包本地构建：

```bash
KATAGO_BIN_DIR=/path/to/katago/bin \
KATAGO_MODEL=/path/to/model.bin.gz \
PYTHON_DIR=/path/to/python-embed \
./scripts/build-windows-package.sh
```

## 发布新版本

1. 修改 `VERSION`。
2. 提交并打 tag：

```bash
git tag v1.0.1
git push origin main --tags
```

3. GitHub Actions 会：
   - 下载并校验 Python embeddable；
   - 下载并校验 KataGo Windows 二进制；
   - 从仓库变量下载模型；
   - 生成 `YiyuGo-Windows-Server.zip`；
   - 上传 ZIP、SHA256 和 `version.json` 到 Release。

默认从 KataGo Training 官方地址下载 b18 模型，并校验 SHA256：

- 模型：`kata1-b18c384nbt-s9996604416-d4316597426.bin.gz`
- 许可：`katago/NETWORK_LICENSE.md`
- 默认 SHA256：`9d7a6afed8ff5b74894727e156f04f0cd36060a24824892008fbb6e0cba51f1d`

如果以后要换模型，在仓库 **Settings → Secrets and variables → Actions → Variables**
同时设置：

- `KATAGO_MODEL_URL`
- `KATAGO_MODEL_SHA256`

两者必须成对更新，否则构建会因校验失败而停止。

## Windows 更新

Windows 包内包含：

- `check-update.ps1`：检查最新 Release，写入 `update-state.json`
- `update.ps1`：下载、校验、备份、替换、健康检查、失败回滚
- `install-update-task.ps1`：注册每天检查的计划任务

默认只检查、不自动安装。安装需要运行 `update.bat` 并确认。

## 安全

- 不要把 8787 直接映射到公网；当前服务没有鉴权。
- 远程更新前请保护 GitHub 账号（2FA、分支保护、发布权限）。
- 更新包必须校验 SHA256；更高安全要求可给 `version.json` 增加签名。
- 只从本仓库 Release 下载，不跟随 fork。

## Changelog

见 [CHANGELOG.md](CHANGELOG.md)。

## License

本项目代码使用 GPL-3.0。KataGo、模型、Python 和 KataGo 依赖库的许可见
[THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。
