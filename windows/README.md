# 一隅围棋 · Windows 局域网服务器

这是一个可以直接复制到 Windows 电脑运行的版本。它同时做两件事：

1. 托管网页版围棋。
2. 启动 KataGo，为 1–9 段、KataGo 胜率、指导棋、老师复盘提供本地 API。

不需要 Android 开发环境，也不需要另外安装 Python（压缩包内附 embeddable Python 3.11）。

## 解压后目录

```text
YiyuGo-Windows-<日期>/
├─ start-server.bat          OpenCL 加速模式（推荐有独显/核显的电脑）
├─ start-cpu.bat            CPU/Eigen 模式（没有可用 OpenCL 时）
├─ allow-firewall.bat       只对专用网络开放 8787 端口
├─ show-ip.bat
├─ server.py
├─ web/                    网页资源
├─ katago/
│  ├─ bin/katago-opencl.exe
│  ├─ bin/katago-eigen.exe
│  ├─ models/…b18….bin.gz
│  └─ configs/gtp.cfg
├─ runtime/python/         嵌入式 Python 3.11
└─ tools/allow-firewall.ps1
```

## 检查/安装更新

先编辑 `update-config.json`，把 `repo` 改成你的 GitHub 仓库（Release 包里通常已自动填好）。

```text
check-update.bat   只检查，有新版本会写 update-state.json / 弹通知
update.bat         下载、校验、备份、替换、健康检查、失败回滚
install-update-task.bat  注册计划任务：登录时 + 每天 10:00 检查
```

默认不会静默自动安装；更新前会让你确认。

## 第一次运行

1. 解压到**非中文路径**也可以，但建议放在简单路径，例如 `D:\YiyuGo\`。
2. 双击 `allow-firewall.bat`，允许管理员权限，添加防火墙规则。
3. 双击 `start-server.bat`。
4. 看到类似输出：

```text
本机: http://127.0.0.1:8787/
手机: http://192.168.1.20:8787/
```

5. 手机连接同一个 Wi-Fi，用浏览器打开“手机”那一行的地址。
6. 不要关闭服务器窗口；关闭窗口就停止服务。

## 没有 OpenCL / 启动失败

先运行 `start-cpu.bat`。它使用 CPU/Eigen，速度慢一些，但兼容性更好。

如果仍然失败，检查：

- `katago/bin/katago-opencl.exe` 或 `katago-eigen.exe` 是否存在；
- `katago/models/…bin.gz` 是否存在；
- 端口 8787 是否被其他程序占用；
- Windows 防火墙是否放行；
- 是否把整个压缩包解压，而不是只运行 bat。

## 手机访问不了

1. 电脑和手机必须在同一个局域网/Wi-Fi。
2. 先运行 `show-ip.bat`，确认 IP。
3. 手机浏览器访问 `http://电脑IP:8787/`，不要用 `https://`。
4. 运行 `allow-firewall.bat` 后重试。
5. Windows 网络类型设为“专用网络”。
6. 公司/学校 Wi-Fi 可能开启 AP 隔离，设备间不能互访；换手机热点或家庭路由器。

## 安全

- 默认监听 `0.0.0.0:8787`，同一局域网内的设备都能访问。
- 不要把 8787 端口映射到公网，不要开 DMZ。
- 只建议在家庭/可信局域网使用。
- 棋谱导出文件在 `exports/` 下。
- 关闭窗口即停止服务。

## 修改端口

在 `start-server.bat` 里改：

```bat
set PORT=8787
```

同时修改防火墙规则端口，或重新运行防火墙脚本并调整端口。

## 包含的引擎

- KataGo **v1.18.1 Windows x64**：OpenCL 版和 Eigen 通用 x64 版。
- b18c384nbt 模型，约 93MB（KataGo Neural Network License，见 `katago/NETWORK_LICENSE.md`）。
- Python 3.11.9 embeddable，约 21MB。
- 整个解压包约 130MB。

OpenCL 版需要显卡驱动提供 OpenCL；老机器或驱动异常时用 `start-cpu.bat`。

## 这个版本的边界

- Windows 电脑必须开机并保持服务器运行。
- 手机端只是网页/浏览器，不是离线 APK。
- 关闭电脑后，手机页面会显示 KataGo 未连接，并退回本地 1 级 AI 和本地胜率估算。
