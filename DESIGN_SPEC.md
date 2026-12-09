# Framework Studio 论文级框架图设计规范（Design & Style Spec）

> 本规范面向希望绘制可直接投稿（IEEE S&P / ACM CCS / USENIX Security / NDSS / NeurIPS / ICML / ICLR / IEEE TSE & TIFS）矢量架构图与实验图的研究者与 AI 助手。完整的双轨锁定规范、机读设计令牌与 4 角色多智能体生产流水线详见 **[`.agents/skills/paper-figure-studio/SKILL.md`](.agents/skills/paper-figure-studio/SKILL.md)**。

---

## 1. 核心设计原则

1. **画布极简，解读入栏（Canvas Minimalism + Click-to-Explain）**
   - **画布上只放高信号图形与骨架**：70% 图形/代码/矩阵/电路实体 + ≤30% 简短英文标签与核心公式；避免在画布上堆砌大段文字墙。
   - **详尽解读放右侧面板**：利用 `overview`、`highlights`、`caption`、`notes`、`details` 承载完整原理解释、超参数与实证结果，点击任意模块、箭头或阶段分区即时联动展示。
2. **先核真，再画图（Real Physical Materials First）**
   - 任何维度、公式、代码片段、工具名称、阶段顺序与样本量，先对照论文或代码仓核实，再写入 `diagram.json`；严禁编造误导性缩写，严禁给竖排列向量误加转置 `⊤`。
3. **双轨风格路由（Dual-Track Locked Styles）**
   - **工程类 / 系统类图（Track A · `v9.1`）**：连续不破框 `2.8px #000000` 锐角外板（`rx = 0`）、五级外粗内细边框（`L1 2.8 > L2 1.6/1.5 > L2.5 1.2 > L3 0.95–1.0 > L4 0.70–0.85 px`）、`Times New Roman / Georgia` 衬线字阶（`≥ 10.0 px` / `≥ 7.0 pt`）+ `MONO`、85% 黑白灰 + 红 `#C83232` / 绿 `#1E7E55` 二元语义；共享虚线灰雾区内的独立编号步骤各自封装纯白 `1.2px` 实线箱并保留敞开灰雾走廊（详见 [`locked-style-v91.md`](.agents/skills/paper-figure-studio/references/locked-style-v91.md)）。
   - **算法类 / 机理模型类图（Track B · `v2.4-Editorial`）**：紧凑纯白双锐角黑框（`#FFFFFF`、`rx = 0`、`2.2px #000000`，间距 `24px`，顶部各明示 `(a)`/`(b)` 标题 + 左外侧单一深灰弯箭头 `stageBridge` 桥接）、**100% 统一 Arial**（`≥ 10.0 px` / `≥ 7.0 pt`）、**`≥ 93%` 黑/灰/白文字规范**、空间聚类低饱和配色（~60% 灰白黑 + 板岩蓝 `#46689E`/`#5A7BB0` 与暗酒红 `#9E4B6A` 双聚类 + 限量猩红 `#B91C1C`）、开放画布无套娃黑框、黑/深灰克制开口 V 箭头且**全箭头零穿框**（详见 [`locked-style-algo-v24.md`](.agents/skills/paper-figure-studio/references/locked-style-algo-v24.md)）。

---

## 2. 引擎核心能力与 Schema 约定

### 2.1 字体与严格 4 级字阶（固化于 `drawing.js`）
- `FONT`：`Arial, "Helvetica Neue", "PingFang SC", "Microsoft YaHei", sans-serif`（默认 / 算法类 100% 统一字体）
- `SERIF`：`"Times New Roman", Georgia, Cambria, serif`（工程类 `v9.1` 主字体）
- `MATH`：`"Times New Roman", "Cambria Math", Georgia, serif`
- `MONO`：`Consolas, "SFMono-Regular", Menlo, "Courier New", monospace`（工程代码/配置/角色标签）
- **单调字阶铁律**：`H1 (17–18px) > H2 (12.4–14.5px) > H3 (10.4–12.5px) > H4 (10.0–10.5px)`；**严禁将 H1 标题切开或骑跨在最外层纯黑边框上**，应通过 `headerStyle: "interior-academic"` 干净置于板内。

### 2.2 数学上下标规范（零裸下划线）
`drawing.js`（SVG `<tspan>`）与 `app.js`（HTML `<sub>`/`<sup>`）共享 `parseMathRuns()`，自动解析 `_x`、`_{multi}`、`^x`、`^{multi}`：
- 单字母变量下标（如 `S_c`、`D_t`、`τ_p`、`h_t`）自动斜体；多字母词下标与上标（如 `a_{max}`、`M_{p−1}`）自动正体缩小为 `72%`。
- 顶部 HTML 图例（`board.legend`）不经 `parseMathRuns`，须使用纯 Unicode 符号（如 `θ⁽ᵗ⁻¹⁾`、`→`、`∪`），严禁出现裸 `{}` 或 `_`。

### 2.3 出版级容器样式（`group.style`）
除基础的 `tint` / `dashed` / `solid` / `bento` / `bento-sub` / `editorial-zone` / `foundry-tower` / `foundry-bus` 外，新增双轨出版级容器 **`studio-tier`** 与 **`studio-sub`**：
- `open: true` + `outerFrame`：绘制连续不断裂纯黑外框（`{x, y, w, h, rx: 0, fill: "#FFFFFF", stroke: "#000000", strokeWidth: 2.6|2.8}`）。
- `spineFrame`：绘制虚线灰雾治理区/泳道/阶段舱，支持 `dash`、`dividers`、`dividerGapX`。
- `headerStyle`：
  - `"interior-academic"`：板内粗斜体 H1 标题 + 右对齐 `stepCue` + 可自动避让竖向箭头的分段底线 `ruleY` / `ruleSegments`。
  - `"mist-topbar"`：虚线泳道顶栏（`barTitle` / `barSub` / `barMeta` + 独立字号与字体族）。
  - `"none"`：纯容器无标题。
- `seamY` / `seamSegments`：可控断口的中缝虚线，自动避让跨层控制桥。

### 2.4 大号开口 V 箭头、空心块箭头与分体胶囊
- **6 枚语义彩色大号开口 V 箭头**（`edge.marker`）：`v6-chev-black`、`v6-chev-cobalt`、`v6-chev-teal`、`v6-chev-amber`、`v6-chev-green`、`v6-chev-red`；内部连线提供导出助手 `openChevronArrow(g, x1, y1, x2, y2, color, sw, headLen, headHalfW)`。
- **工程通道空心块箭头**：`edge.style = "hollow"`（`hollowFill`、`hollowSpan`、`strokeColor`、`strokeWidth`）。
- **在线路由分体胶囊**：`edge.pill` 支持 `{x, y, w, h, rx, badge, badgeW, badgeRx, badgeColor, text, fontFamily, fontSize}`。
- **精细标签控制**：支持 `edge.labelBg`（如灰雾走廊内设为 `"#F8F9FA"`）、`edge.labelRx`、`edge.labelFont`（`"serif"` / `"sans"`）、`edge.labelStyle`、`edge.strokeColor`、`edge.solid`、`edge.startPad`、`edge.endPad`。

### 2.5 自定义矢量模块插件机制与 16 枚图标库
- **插件式自定义模块**：对 `shape: "studio-module"` 节点，可参考内置示例 [`algo-modules.js`](algo-modules.js)，调用 `drawing.js` 导出的 **`registerStudioModule(variant, (g, box) => { ... })`** 注册专属矢量绘制函数，并直接复用导出的 `vtext`、`wrap`、`widthOf`、`renderMathEquation`、`subPrefixText`、`openChevronArrow`、`drawMiniFlow`、`drawHollowArrow`、`drawEdgePill` 等原语；未注册的 `variant` 自动回退到内置双轨标准模块卡（`theme: "ieee"` 或 `theme: "algo"`）。
- **16 枚 48×48 学术矢量图标套件**：定义于 [`paper-icons.js`](paper-icons.js)，通过 `paperIconElement(id, {size, embedded, x, y})` 嵌入画布，或访问 `/icons`（[`icon-gallery.html`](icon-gallery.html)）预览与下载单枚 `.svg`。

### 2.6 多项目目录与可选实验图联动
- **项目目录分组**：在 `board` 中设置 `"project": "Project Name"`，左侧边栏自动生成可折叠目录及「在当前项目新建图稿」快捷按钮；未设置时自动归入默认分组。
- **可选实验图（`experiments.json`）**：在同目录放置符合 `charts.js` 协议的 `experiments.json` 即可为任意 `board.id` 挂载顶刊实验图（折线轨迹、Pareto 散点、遗忘热力矩阵、对比柱图、可排序汇总总表与名词词典），并支持一键导出 SVG / 300 DPI PNG / LaTeX 三线表；若无该文件，工作台自动隐藏实验图入口且零报错。

---

## 3. 光学中线精确对齐表

带底部标题的图形其光学主体中心 $\neq h/2$。将同行节点的**局部光学中心 $y_{\text{opt}}$** 对齐到同一世界坐标，并按下表配置 `fromAt` / `toAt`，即可确保所有主连线笔直无折弯：

| `shape` | 推荐尺寸 `w × h` | 局部光学中心 $y_{\text{opt}}$ | 推荐水平 `fromAt` / `toAt` |
| --- | --- | --- | --- |
| `box` | `160–200 × 72–76` | `h / 2` | `0.5` |
| `doc` | `96–112 × 80` | `29` | `0.3625` |
| `db` | `112 × 80` | `32` | `0.4` |
| `modules` / `modules-ca` | `204 × 90` | `33` | `0.3667` |
| `heads` | `176–180 × 84` | `30` | `0.3571` |
| `vector` | `76–88 × 92` | `36` | `0.3913` |
| `network-nispa` | `208 × 136` | `55` | `0.4044` |
| `network-rewire` | `274 × 114` | `45` | `0.3947` |
| `network-freeze` | `220 × 96` | `36` | `0.375` |
| `cosine` | `196 × 96` | `36` | `0.375` |
| `op` | `48 × 48` | `24` | `0.5` |
| `decision` | `168–206 × 92–100` | `h / 2` | `0.5` |

- 竖向直连满足 `src.x + src.w * fromAt === dst.x + dst.w * toAt`；所有 `fromAt` / `toAt` 须在 `[0.05, 0.95]` 区间内。
- 接入无框算子下方的竖向箭头须精确居中（`0.0px` 偏移）并距文字底边留出 `≥ 6px` 留白。

---

## 4. 校验与 200% 分区视觉验收清单

1. **语法与 Schema 校验**：
   ```bash
   node --check drawing.js && node --check app.js && node --check charts.js
   python -B -c "import json, sys; sys.path.insert(0, '.'); import server; server.validate(json.load(open('diagram.json', encoding='utf-8'))); print('VALIDATED_OK')"
   ```
2. **SVG DOM 零瑕疵审查（`1440×900` 交互态 + 纯净视图）**：
   - 浏览器控制台 `0` 报错、`0` 个 404；`globalOverlaps == 0`、`protrusionCount == 0`、`0.00px` 端口漂移。
   - 核实 `H1 > H2 > H3 > H4` 且正文 `≥ 10.0 px`（印刷 `≥ 7.0 pt`），算法类确认 100% 统一 Arial。
3. **200% 分区放大视觉巡检**：
   ```bash
   python .agents/skills/paper-figure-studio/scripts/figure_pipeline.py crop-zones \
     --input rendered.png --out-dir patrol_out --grid 2x3 --scale 1.5 --auto-trim
   ```
   逐区排查折行、虚线穿字、边框倒挂、多步骤粘连与箭头擦碰，全部通过 12 维审稿门槛（全 `≥ 9.0 / 10`）后交付。
