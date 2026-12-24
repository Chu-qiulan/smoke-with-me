# 陪一根 · smoke with me

一张可以互动的 PSX 风格阳台壁纸。傍晚的电车从对街开过，六只猫轮流到栏杆边来。拿起手机，选两位常驻搭档，或让朋友偶尔来串门。

![雅尼和妹子在夕阳下的阳台](docs/cover.jpg)

## 直接使用

下载并解压整个仓库，打开 `dist` 文件夹。四个 HTML 都能独立离线运行。建议使用支持 WebGL 2 的 Chrome 或 Edge。GitHub 的文件预览只显示源代码。

| 入口 | 用途 |
| --- | --- |
| [index.html](dist/index.html) | 普通版。用浏览器打开，或在 Wallpaper Engine 中作为网页壁纸导入 |
| [development.html](dist/development.html) | 开发版。用 F2 打开动作面板，预览双人动作、节日和服装 |
| [model-editor.html](dist/model-editor.html) | 人物编辑器。调整比例、五官、头发和顶点，导入导出造型 JSON，导出 GLB |
| [paint-editor.html](dist/paint-editor.html) | 贴图编辑器。在模型表面绘画，导出图层 JSON、PNG 或带手绘的普通版壁纸 |

[操作与导出](docs/offline.md) · [调试面板](docs/debug.md) · [创意工坊](https://steamcommunity.com/sharedfiles/filedetails/?id=3856287097)

## 重新构建

使用 Python 3.10 或更高版本，在仓库根目录运行。构建只依赖标准库，无需网络。

```sh
python build.py
python build.py --check
python build.py --zip
```

第一条命令从源码重建四个页面，第二条检查成品与源码是否一致，第三条还会生成 `packages/smoke-with-me-v2.0.zip`。修改前先备份个人导出。直接改动 `dist` 会在下次构建时被覆盖。

| 目录 | 内容 |
| --- | --- |
| `src/wallpaper/` | HTML 外壳及按加载顺序组合的脚本。人物、天气、手机、双人动作和贴图分开维护 |
| `src/debug/` | 开发版动作检查器及其挂接逻辑 |
| `src/model/` · `src/paint/` | 造型编辑和表面绘画工具 |
| `assets/characters/` · `assets/paint.json` | 六人默认参数和手绘图层 |
| `assets/audio/` · `vendor/` | 工程音频、Three.js 及其许可文件 |

### 更新默认人物

造型参数与角色编号对应。先核对导出 JSON 的 `format` 为 `five-v2-编号`，再替换 `assets/characters/编号.json` 并重新构建。GLB 用于外部建模软件，壁纸读取 JSON。

| 编号 | 0 | 1 | 2 | 3 | 4 | 5 |
| --- | --- | --- | --- | --- | --- | --- |
| 人物 | 妹子 | ヤクねこ | ハメねこ | カンサイねこ | アルねこ | 佐藤雅尼子 |

手绘图层 JSON 中的 `character` 是编号，`src` 是 PNG 数据。将 `src` 写到 `assets/paint.json` 里对应编号的键，保留其他人的图层。修改网格或衣物后应检查耳尖等局部颜色。新增服装如有独立纹理，应与原有手绘图集分开，避免打乱已有三角面的顺序。

### 验证

可选的浏览器测试需要 Node.js、Playwright 和本机 Chrome。

```sh
npm install --no-save --no-package-lock playwright
node tests/offline.cjs
```

测试会在独立浏览器环境中检查人物切换、参数与模型导出、贴图图层和手绘壁纸导出，以及普通版和开发版入口。

本仓库仅收录 v2.0 六人普通版、对应开发工具和重建所需资源。素材来源见 [NOTICE.md](NOTICE.md)。
