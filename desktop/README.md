# 陪一根 · Desktop Preview 0.3.1

[中文离线安装包](./SmokeWithMe-0.3.1-zh-CN.msi?raw=true) · [English offline installer](./SmokeWithMe-0.3.1-en-US.msi?raw=true) · [图解 / Quick start](../README.md)

[下载 Windows x64 便携版 0.3.1](./SmokeWithMe-Desktop-0.3.1-win-x64.zip?raw=true)

0.3.1 修正了整理刘海、拨耳朵、揉眼、打哈欠、迎风压发和托腮时的手掌朝向。升级前请右键托盘里的猫图标，点「Exit Smoke with Me」，再运行新版安装包。

Version 0.3.1 fixes reversed palms in six face and hair gestures. To update, right-click the tray cat, choose “Exit Smoke with Me”, then run the new installer.

解压整个压缩包，打开 `SmokeWithMe/SmokeWithMe.exe`。需要 Microsoft Edge WebView2 运行时，无需安装 Wallpaper Engine。

[离线操作指南](app/先读我.txt)

- `app/` 是完整运行目录。用 SmokeWithMe.exe 启动。
- `src/Main.cs` 管理 WebView2、窗口、托盘、音频和自测。
- `src/Shell.cs` 探测 Explorer 的显示层，挂载和还原主屏窗口。桌面鼠标轮询只在壁纸模式开启，不安装系统范围的输入钩子。
- `src/bridge.js` 在本地页面启动前注入，限制动画帧率并把桌面点按映射到原有手机和角色交互。
- `app/balcony.html` 是 v2.0 普通版的独立副本，已移除 tick 里的 23 毫秒限帧并关闭 WebGL 绘图缓冲区保留，网页标题和辅助标签使用英文。更换这份副本不会写回原工程。替换新场景时，请确认没有重新引入内部限帧。交互适配依赖 v2.0 的画布、手机与动画接口。
- `checks/` 存放测试截图、记录和独立的测试配置。不要把它或 SDK 缓存放进便携包。

## 登录启动与模式记忆

右键托盘图标，在 Start with Windows 前打勾。src/StartupLink.cs 通过当前用户的 Startup 文件夹管理应用专用快捷方式。只在明确操作开关时更改该快捷方式。命令行参数 --startup 用于登录启动，--window 用于恢复到普通窗口。

模式切换和正常退出时，程序在桌面配置 desktop.txt 写入 mode=window、mode=mini 或 mode=desktop。读取旧版设置时保留原有的鼠标、自动暂停和帧率设置。首次启动默认为 window。桌面恢复会先等待 Explorer 图层，最多尝试 12 次。未能挂载时可从普通窗口再试。

## 帧率

新版由 bridge.js 统一调度帧率。默认 60 FPS，可切换至 15、30、90、120 或 Match display。桌面偏好写入 desktop.txt 中的 limit 字段，0 表示使用原生刷新节奏。自测报告的帧数来自实际场景 render() 调用，显示器最终呈现的帧数受系统合成影响。

## 构建

在 Windows x64 环境下运行 `./build.ps1`。使用 .NET Framework 自带的 64 位 C# 编译器和 Microsoft.Web.WebView2 1.0.2903.40，缺少开发组件时从 NuGet 下载到本目录。生成的应用使用本机 WebView2 Runtime。程序不需要 Node.js、Python 或 HTTP 服务器。

普通自测用 `app\SmokeWithMe.exe --test`。桌面自测用 `app\SmokeWithMe.exe --test-desktop`，后者短暂挂载到桌面，模拟场景内点按，再恢复窗口。两项测试都自动退出。通过时 `checks/run.txt` 末尾为 PASS。

## 测试边界

桌面挂载依赖 Explorer 当前的窗口布局。原型在找不到支持的图层时退回普通窗口。测试覆盖主屏挂载、渲染、模拟互动与正常退出，未验证所有显卡、多屏缩放、桌面整理工具及资源管理器重启情况。

## 模式恢复自测

依次使用 --test-desktop --cycle=window=mini --window、--test-desktop --cycle=mini=desktop、--test-desktop --cycle=desktop=desktop --startup、--test-desktop --cycle=desktop=window、--test-desktop --cycle=window=window。每次等待进程退出。检查 checks/restart/run.txt。测试只在 checks/restart/test-startup 内验证快捷方式的创建与移除，不要求用户注销或重启。

## 打包离线安装版

安装包包含 app 目录下的场景、音乐、程序和许可文件，使用电脑已有的 .NET Framework 4.8 和 WebView2 Runtime。安装范围为当前用户，创建桌面和开始菜单快捷方式。两个安装包对应同一个产品，选择其中一种语言即可。

使用 WiX Toolset 3.14.1。在 desktop 目录中运行以下命令，将路径替换成本机包含 candle.exe 和 light.exe 的目录。

    ./installer/build.ps1 -Wix "C:\Program Files (x86)\WiX Toolset v3.14\bin"

发布新版时应更新 Setup.wxs 的产品版本及 Product Id，保留 UpgradeCode，并同步修改安装包名称和下载链接。
