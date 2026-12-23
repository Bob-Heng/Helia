# 澄屿 · Helia

一座可以走进去的太阳朋克港口城市。沿着花园和空中连廊步行，在地下街换乘地铁，或自己开车过桥看海。

**[下载游玩版 ZIP](https://github.com/Bob-Heng/Helia/releases/latest/download/Helia-v1.0.0-Play.zip)** · [版本说明](https://github.com/Bob-Heng/Helia/releases/latest) · [参观指南](apps/helia/参观指南.md)

![海湾破晓，澄屿的中央岛与滨水天际线](packages/helia/content/cinema/海湾破晓.jpg)

## 开始漫游

1. 下载 Release 中的 `Helia-v1.0.0-Play.zip`，完整解压。GitHub 自动生成的 Source code 仅供开发。
2. 用桌面 Chrome 或 Edge 打开 `澄屿.html`。Windows 也可以双击 `澄屿-独显漫游.cmd`。运行需要 WebGL 2 和图形加速，解压后可以离线游玩。
3. 选择「步入城市」。按 **M** 搜索 84 个地点，或按 **B** 在城市图集中挑选起点。第 14 景可以直接坐进地铁。

| 操作 | 按键 |
| --- | --- |
| 移动与环视 | W A S D，鼠标拖动，Shift 加速 |
| 互动、上下车 | E，按现场提示使用 R、X |
| 地图与交通 | M，驾车时按 V 选线 |
| 飞行与落地 | F，空格上升，C 下降 |
| 昼夜、画质与界面 | T 切换光照，P 调整画质，H 隐藏界面 |

## 本地构建

推荐 Node.js 24 和 npm 11。克隆后在仓库根目录运行以下命令。

```sh
npm ci
npm run build
npm run verify
```

打开 `apps/helia/澄屿.html` 漫游，或打开同目录的 `导视图册.html` 查看车站与街区。另有 Python 3.13 时，可运行 `npm run release` 生成 `apps/Helia-v1.0.0-Play.zip`。已生成的网页和 ZIP 不进入版本库。

- [模块索引](docs/spec/模块索引.md)列出世界、交通、人物、渲染和界面的职责。运行 `npm run deps -- src/world/layout/destinations.js` 查询模块的直接依赖。
- [场景入口](packages/helia/src/world/world.js)装配城市。[地点表](packages/helia/content/world/places.json)保留数字访问编号，潮候台的链接为 `澄屿.html?visit=68`。
- [城市研究](docs/intro/城市研究与设计.md)介绍街区、地下系统与旧港的设计背景。

## 许可

原创代码按 [MITNC-1.0](LICENSE) 公开，含针对 Anthropic 等指定主体的限制。媒体素材、第三方授权与来源见 [NOTICE](NOTICE.md) 和[素材与致谢](docs/intro/素材与致谢.md)。
