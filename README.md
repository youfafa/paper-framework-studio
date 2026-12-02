# Framework Studio — 论文级交互式框架图工作台

> 零前端依赖（纯 Vanilla JS + SVG + Python 标准库）的学术论文架构图绘制、交互解读与矢量导出工作台。既支持本地一键实时编辑保存，也支持直接托管到 **GitHub Pages** 作为论文主页的交互式架构展示页。

## 核心特性

- **顶会论文极简排版规范**：严格采用 Arial 正文 + Times/Cambria 数学排版、自动 SVG `<tspan>` / HTML `<sub>`/`<sup>` 数学上下标（告别裸下划线）、克制 `2+1` 学术色板与黑白打印友好的线型编码、统一大号开放 V 形箭头与清晰步骤编号。
- **极简画布 + 点击即看详解（Click-to-Explain）**：画布上只保留简洁英文架构骨架与核心公式，避免堆字；右侧「框架解读」面板默认展示总体框架介绍，点击画布中任意模块、箭头或阶段分区即可查看详细原理解释、公式、结构化参数与上下游导航。
- **双模式运行（本地实时保存 + 静态在线预览）**：
  - **本地编辑模式**：运行 `python server.py --open`，拖拽、连线、属性编辑自动实时写回同目录 `diagram.json`（带 ETag 乐观锁冲突保护与撤销/重做）。
  - **静态托管模式（GitHub Pages 开箱即用）**：无后端时自动降级读取 `./diagram.json`，完整支持点击解读、纯净视图、画布缩放、浏览器内试编辑与 SVG / PNG / JSON 导出。
- **一键出版级导出**：
  - **论文纯图 SVG**（LaTeX / Inkscape / Illustrator 推荐，纯白底、居中图例）
  - **完整图稿 SVG**（含图号、标题、副标题）
  - **300 DPI 高清 PNG（3×）**
  - **打印 / 矢量 PDF** 与 **工作区 JSON 导入/导出**

## 快速开始

### 1. 本地运行（完整实时保存模式）

需要 Python 3.8+（**无需安装任何第三方依赖**，零 `npm` / `pip`）：

- **Windows**：双击 `start.cmd`，或在终端运行：
  ```bash
  python server.py --open
  ```
- **macOS / Linux**：
  ```bash
  bash start.sh
  # 或直接运行
  python3 server.py --open
  ```

默认启动在 `http://127.0.0.1:8765/`（端口被占用时自动顺延，也可用 `--port 8775` 指定）。

### 2. 发布到 GitHub Pages（静态交互预览）

将本目录全部文件直接推送至 GitHub 仓库，在仓库 **Settings → Pages** 中选择分支根目录（`/`）即可上线。访客无需安装任何环境即可在浏览器中交互式浏览你的论文架构图、点击查看各模块详解并导出高清图。

## 内置示例图稿

- **Fig. 1 · NISPA（ICML 2022）**：基于公开论文 *NISPA: Neuro-Inspired Stability-Plasticity Adaptation for Continual Learning in Sparse Networks*（Gurbuz & Dovrolis, ICML 2022）按统一论文排版规范重绘的交互式架构示例，展示三阶段稀疏骨干、余弦退火筛选、恒密度重布线循环与任务边界固化重置。

## 常用快捷键

| 快捷键 | 功能 |
| --- | --- |
| 点击模块 / 箭头 / 分区 | 右侧面板显示详细解读 |
| 双击模块 | 直接进入属性编辑 |
| `I` | 展开 / 收起右侧解读面板 |
| `P` / `G` | 切换纯净论文白纸视图 / 参考网格 |
| `V` / `H` / `C` | 选择 / 平移 / 连线工具 |
| `N` / `B` | 新建模块 / 新建公式框 |
| `F` | 画布自适应缩放 |
| `空格 + 拖动` / `Ctrl + 滚轮` | 临时平移 / 缩放 |
| `方向键`（`Shift` 10px） | 像素级微调选中元素 |
| `Ctrl+Z` / `Ctrl+Shift+Z` / `Ctrl+S` | 撤销 / 重做 / 立即同步（静态模式为下载 JSON） |

## 自定义与画图规范

新增论文图稿或扩展自定义矢量图形（`shapes`）前，请参考 **[DESIGN_SPEC.md](DESIGN_SPEC.md)**，内含配色表、光学中线精确对齐参数、JSON Schema 校验命令及视觉验收清单。

## License

[MIT](LICENSE)
