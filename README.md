# Framework Studio — 顶会论文交互式架构图工作台 & AI Agent 制图工作流

> 零前端依赖（Vanilla JS + 原生 SVG + Python 标准库）的顶会论文**架构图 & 实验图绘制、交互解读与矢量导出工作台**，内置完整**双轨锁定出版级论文制图 Agent Skill（`paper-figure-studio`）**。  
> 既适合研究者本地可视化微调 / 一键发布 **GitHub Pages**，也专门为 **AI Coding Agent**（Antigravity / Claude Code / Cursor / Codex / Gemini CLI 等）设计了开箱即用的规范、脚本与自检闭环——**让 Agent 读完本 README 即可独立完成安装、出图、200% 分区放大巡检与交付**。

---

## 🤖 AI Agent 安装与使用指南（Agent Quick-Start）

> **如果你是 AI Agent，请直接按下面 3 步安装与执行；如果你是人类用户，直接把本仓库路径或 URL 丢给你的 Agent 并附文末提示词即可。**

### 1. 安装（Installation）

#### 方式 A：直接克隆作为独立论文画图工作区（推荐）
```bash
git clone <this-repo-url> framework-studio
cd framework-studio
```
本仓库已内置 Skill 目录 [`.agents/skills/paper-figure-studio/`](.agents/skills/paper-figure-studio/SKILL.md)，支持 `.agents/skills/` 协议的 Agent（如 Antigravity 等）打开本目录即可自动发现。

#### 方式 B：将制图 Skill 安装到你现有的论文项目或其他 Agent
将本仓库中的 `.agents/skills/paper-figure-studio` 复制到目标项目的 Skill 目录即可：
- **通用 `.agents/skills/`（Antigravity 等）**：复制到 `<your-paper-repo>/.agents/skills/paper-figure-studio/`
- **Claude Code / Cursor 等**：复制到 `<your-paper-repo>/.claude/skills/paper-figure-studio/` 或对应全局 skills 目录

```bash
# macOS / Linux
mkdir -p /path/to/your-repo/.agents/skills
cp -r .agents/skills/paper-figure-studio /path/to/your-repo/.agents/skills/
```
```powershell
# Windows PowerShell
New-Item -ItemType Directory -Force -Path "C:\path\to\your-repo\.agents\skills" | Out-Null
Copy-Item -Recurse -Force ".\.agents\skills\paper-figure-studio" "C:\path\to\your-repo\.agents\skills\"
```

#### 环境依赖（按需分层，工作台本身零依赖）

| 功能层级 | 所需环境 / 依赖 | 安装命令 |
| :--- | :--- | :--- |
| **1. Framework Studio Web 工作台（画图 / 交互 / 导出 SVG·PNG·PDF）** | Python 3.8+（**零第三方依赖**，无需 `npm`/`pip`） | 无需安装 |
| **2. 200% 分区放大视觉巡检（`figure_pipeline.py crop-zones`）** | `Pillow` | `pip install pillow` |
| **3. 可选：原生可编辑 182 mm PPTX 生成、OOXML 净身与语料调研** | `python-pptx`、`PyMuPDF`、`Pillow` | `pip install pillow python-pptx pymupdf` |
| **4. 可选：Windows 本机 PowerPoint COM 导出 PDF + 400 DPI PNG** | `pywin32` + 本机 Microsoft PowerPoint（可选 `pdftocairo`） | `pip install pywin32` |

---

### 2. Agent 收到画图任务后的标准 6 步执行协议（Agent Execution Protocol）

当用户要求绘制、重绘或打磨论文方法图 / 框架图时，Agent **必须**按以下顺序执行：

1. **读取总控 Skill 并路由双轨锁定风格（先读再画，绝不拍脑袋）**：
   - 先读 [`.agents/skills/paper-figure-studio/SKILL.md`](.agents/skills/paper-figure-studio/SKILL.md) 与 [`universal-harness.md`](.agents/skills/paper-figure-studio/references/universal-harness.md)。
   - **Track A · 工程 / 系统类论文**（安全工具、程序分析、多 Agent 系统、编译器、基准流水线）→ 读取 [`locked-style-v91.md`](.agents/skills/paper-figure-studio/references/locked-style-v91.md) + [`style-tokens-v91.json`](.agents/skills/paper-figure-studio/assets/style-tokens-v91.json)（`rx=0`、`2.8px` 连续黑外板、五级外粗内细边框、Times/Georgia 衬线 `≥ 10px` + Mono、85% 黑白灰 + 红绿二元语义、共享虚线灰雾区内的独立纯白实线箱）。
   - **Track B · 算法 / 机理模型类论文**（ML/DL、持续学习、稀疏网络、GNN、扩散/LoRA）→ 读取 [`locked-style-algo-v24.md`](.agents/skills/paper-figure-studio/references/locked-style-algo-v24.md) + [`style-tokens-algo-v24.json`](.agents/skills/paper-figure-studio/assets/style-tokens-algo-v24.json)（紧凑纯白双锐角黑框 `rx=0`、顶左明确命名 + 左外侧单一弯箭头桥接、**100% 统一 Arial `≥ 10px`**、`≥ 93%` 黑灰白文字、~60% 灰白黑 + 板岩蓝/暗酒红双聚类低饱和配色、全箭头零穿框）。
2. **核实真实素材 + 输出瑞士网格蓝图（只读架构师）**：
   - 先读论文/代码提取真实公式、维度、代码差分、工具名与样本量（禁止捏造占位符，禁止给竖排列向量加错误 `⊤`）。
   - 按 [`subagent-prompts.md`](.agents/skills/paper-figure-studio/references/subagent-prompts.md) 中的 `figure-architect` 规划精确像素坐标（双栏 `1048×582` 工程 / `1100×636` 算法）、`0.0px` 对齐轨道、零交叉连线与 6 块 200% 巡检裁切框。
3. **原生矢量实现（首选 Framework Studio 交互式 SVG）**：
   - **通用图稿**：直接用脚本向 [`diagram.json`](diagram.json) 新增或更新目标 `board`（可设置 `"project": "My Paper"` 自动归类到左侧项目目录；确保同文件内其他图稿逐字节不变）。
   - **高表现力定制矢量模块（强烈推荐）**：不要修改 `drawing.js` 核心逻辑，参照 [`algo-modules.js`](algo-modules.js) 用插件 API **`registerStudioModule(variant, renderer)`** 注册模块：
     ```js
     // 示例：在自定义 ES 模块中注册专属出版级矢量算子（见 algo-modules.js）
     import {svg} from './icons.js';
     import {FONT, registerStudioModule, vtext} from './drawing.js';

     registerStudioModule('my-custom-operator', (g, {node, w, h}) => {
       g.append(
         svg('rect', {x: 0, y: 0, width: w, height: h, rx: 0, fill: '#FFFFFF', stroke: '#1E40AF', 'stroke-width': 1.25}),
         vtext(node.title, {x: w / 2, y: h / 2 + 4, 'font-family': FONT, 'font-size': 11, 'font-weight': 700, 'text-anchor': 'middle'})
       );
     });
     ```
     在 `diagram.json` 中令节点 `"shape": "studio-module", "variant": "my-custom-operator"` 即可渲染，完整继承点击解读、拖拽、缩放与 SVG/PNG/PDF 导出。
   - 如需内置 16 枚 48×48 学术矢量图标，在节点中使用 `"shape": "hero-icon", "icon": "<id>"` 或在自定义模块中调用 `paperIconElement(id, {size, embedded: true, x, y})`（访问 `/icons` 查看全部图标 ID）。
4. **强制静态语法与 Schema 校验（必须全部退出码 `0`）**：
   ```bash
   node --check drawing.js && node --check algo-modules.js && node --check app.js && node --check charts.js
   python -B -c "import json, sys; sys.path.insert(0, '.'); import server; server.validate(json.load(open('diagram.json', encoding='utf-8'))); print('VALIDATED_OK')"
   ```
5. **启动预览 → DOM 零重叠自检 → 200% 分区放大巡检**：
   - 启动本地服务：`python -B server.py --port 8765`
   - 浏览器打开 `http://127.0.0.1:8765/#<board-id>`，点击右上角 **「纯净视图」**（`P`）与适应画布（`F`），检查控制台 `0` 报错、`<text>` 最小字号 `≥ 10.0px`（算法类 `100% Arial`）、`0` 文字重叠、`0` 溢框。
   - 截屏后运行 200% 分区放大巡检脚本，生成 `whole_plate.png`、各分区放大图与 `patrol_sheet.png`：
     ```bash
     python .agents/skills/paper-figure-studio/scripts/figure_pipeline.py crop-zones \
       --input rendered_plate.png --out-dir patrol_out --grid 2x3 --scale 2.0 --auto-trim
     ```
6. **12 维独立审美师验收闭环（Pass Gate）**：
   - 按 [`subagent-prompts.md`](.agents/skills/paper-figure-studio/references/subagent-prompts.md) 调用独立只读 `figure-critic` 逐张审查 `whole_plate.png` 与所有 200% 分区图，按 12 维量表打分；**12 维全 `≥ 9.0/10`、`0` Critical、`0` Major** 方可交付。
   - **可选原生 PPTX 交付**：若用户明确要 `.pptx` 源文件，参照 [`pptx_modular_template.py`](.agents/skills/paper-figure-studio/scripts/pptx_modular_template.py) 按 `182 mm` 实尺分模块生成，并执行 OOXML 净身硬门禁与高清导出：
     ```bash
     python .agents/skills/paper-figure-studio/scripts/figure_pipeline.py sanitize-pptx \
       --input fig.pptx --min-pt 7.0 --forbid-rounded --assert-zero --report audit.json
     python .agents/skills/paper-figure-studio/scripts/figure_pipeline.py export-pptx \
       --input fig.pptx --out-dir export_out --dpi 400
     ```

---

### 3. 给人类用户的即拷即用提示词（Copy-Paste Prompts for Your Agent）

- **画算法 / 模型类图（默认 `v2.4-Editorial` 紧凑纯白双锐角 + 空间聚类低饱和风）**：
  > 请读取 `framework-studio/README.md` 和 `.agents/skills/paper-figure-studio/SKILL.md`，按照 **Algorithmic Track (`v2.4-Editorial`)** 锁定风格（紧凑纯白锐角块 `rx=0`、左外侧单弯箭头、100% Arial、`≥ 93%` 黑灰白字、板岩蓝/暗酒红空间聚类、全箭头零穿框），结合我们论文的 `<method.tex / code>` 真实内容，在 Framework Studio 中新增一个项目目录并绘制 Fig. 1 架构图，完成后跑完 Schema 校验、DOM 零重叠检查、200% 分区放大巡检和 12 维独立审稿。
- **画工程 / 系统类图（默认 `v9.1` 锐角单色 IEEE 蓝图风）**：
  > 请读取 `framework-studio/README.md` 和 `.agents/skills/paper-figure-studio/SKILL.md`，按照 **Engineering Track (`v9.1`)** 锁定风格（锐角黑外框、五级外粗内细边框、Times/Georgia 衬线、85% 灰白 + 红绿二元语义、独立纯白子模块），在 Framework Studio 中为我们的系统绘制架构图并完成 200% 分区巡检。
- **只要原生可编辑 182 mm PPTX**：
  > 请按照 `.agents/skills/paper-figure-studio/SKILL.md` 的 PPTX 流水线（参考 `scripts/pptx_modular_template.py`）分模块生成 `182 mm` 双栏原生可编辑 `.pptx`，强制通过 `sanitize-pptx --min-pt 7.0 --forbid-rounded --assert-zero`，并导出 PDF 与 400 DPI PNG 做 200% 分区巡检。

---

## 📁 文件架构地图（Repository Map）

| 路径 | 职责说明 | 编辑指引 |
| :--- | :--- | :--- |
| [`diagram.json`](diagram.json) | 图稿主数据（多项目多图稿、节点/连线/分区与右侧中文交互解读） | **最常修改**（修改后用 `server.validate` 校验） |
| [`algo-modules.js`](algo-modules.js) | 9 个开放画布算法算子插件示例（演示 `registerStudioModule` 用法，驱动内置 NISPA 示例） | **推荐扩展点**（新增自定义矢量算子） |
| [`drawing.js`](drawing.js) | 核心 SVG 渲染与正交布线引擎（27 种基础图形、双轨容器、6 色开口 V 箭头、SVG/PNG 导出） | 一般无需改动，直接调用其导出 API |
| [`paper-icons.js`](paper-icons.js) / [`icon-gallery.html`](icon-gallery.html) | 16 枚 48×48 统一学术矢量图标库，访问 `/icons` 预览与下载 `.svg` | 可按 48×48 网格扩展自定义图标 |
| [`charts.js`](charts.js) | 顶刊交互式实验图引擎（配合可选同目录 `experiments.json` 启用「实验图」视图） | 无需改动，按协议提供 `experiments.json` 即可 |
| [`app.js`](app.js) / [`index.html`](index.html) / [`style.css`](style.css) | 交互式工作台前端（项目折叠目录、点击解读面板、属性编辑、撤销重做、GitHub Pages 静态模式） | 无需改动 |
| [`server.py`](server.py) / [`start.cmd`](start.cmd) / [`start.sh`](start.sh) | 零依赖 Python 本地回环服务器（ETag 并发保护、Schema 校验、原子保存） | 仅注册新 JS 模块时在 `FILES` 加一行 |
| [`.agents/skills/paper-figure-studio/`](.agents/skills/paper-figure-studio/SKILL.md) | 双轨锁定论文制图 Skill（规范文档、JSON 设计令牌、多角色提示词、`figure_pipeline.py`、`pptx_modular_template.py`） | Agent 核心知识库与自动化 CLI |
| [`DESIGN_SPEC.md`](DESIGN_SPEC.md) | 引擎排版、双轨容器/箭头字段速查与光学中线对齐表 | 查阅具体 JSON 字段参数 |

---

## 🚀 人类研究者快速开始

### 1. 本地运行（实时自动保存模式）
无需安装任何第三方依赖，只需 Python 3.8+：
- **Windows**：双击 [`start.cmd`](start.cmd)，或在终端运行 `python server.py --open`
- **macOS / Linux**：运行 `bash start.sh` 或 `python3 server.py --open`

默认打开 `http://127.0.0.1:8765/`（可用 `--port 8775` 指定端口）。访问 `http://127.0.0.1:8765/icons` 可浏览并一键下载全部 16 枚内置学术图标。

### 2. 发布到 GitHub Pages（零后端静态交互主页）
将本目录直接推送至 GitHub 仓库，在 **Settings → Pages** 选择根目录 `/` 即可上线。工作台检测到无本地后端时自动切换至 **在线预览模式**，直接读取 `./diagram.json`（及可选 `./experiments.json`），完整支持点击解读、纯净视图、浏览器试编辑与 SVG / 300 DPI PNG / JSON 导出。

### 3. 内置示例图稿（`v2.1-Arial` 开放画布彩色算法版）
- **Fig. 1 · NISPA（ICML 2022）**：基于公开论文 *NISPA: Neuro-Inspired Stability-Plasticity Adaptation for Continual Learning in Sparse Networks*（Gurbuz & Dovrolis, ICML 2022）按最新 **Algorithmic Track (`v2.1-Arial`)** 锁定风格重绘的旗舰示例——采用连续 `2.6px` 黑外板、100% 统一 Arial、5 色语义色盘与 9 个去框化开放画布算子（3 层稀疏骨干 + 验证精度计与双 3D 快照栈 + 顺时针 `2×2` 余弦退火/恒密度 `Drop = Grow` 重布线闭环 + 右侧通高回滚与 `3×3` 突触锁死矩阵），通过 200% 六分区放大巡检与 12 维审稿。

### 4. 可选：挂载顶刊实验图（`experiments.json`）
在同目录放置符合 `charts.js` 协议的 `experiments.json`，即可为对应 `board.id` 自动激活顶部 **「架构图 / 实验图」** 切换（支持多视图折线轨迹、Pareto 散点、遗忘热力矩阵、对比柱图、可排序汇总总表与一键复制 LaTeX 三线表）。无该文件时静默禁用，零报错。

---

## ⌨️ 常用快捷键

| 快捷键 | 功能 |
| :--- | :--- |
| 点击任意模块 / 箭头 / 分区 | 右侧面板展示详细原理解读、公式与上下游跳转 |
| 双击模块 | 直接进入属性编辑 |
| `1` / `2` | 切换「架构图」/「实验图」视图 |
| `I` | 展开 / 收起右侧解读面板 |
| `P` / `G` | 切换纯净论文白纸预览 / 参考网格 |
| `V` / `H` / `C` | 选择 / 平移 / 连线工具 |
| `N` / `B` | 新建模块 / 新建公式框 |
| `F` | 画布自适应缩放 |
| `空格 + 拖动` / `Ctrl + 滚轮` | 临时平移 / 缩放 |
| `方向键`（`Shift` 10px） | 像素级微调选中元素 |
| `Ctrl+Z` / `Ctrl+Shift+Z` / `Ctrl+S` | 撤销 / 重做 / 立即同步（静态模式为下载 `diagram.json`） |

## License

[MIT](LICENSE)

