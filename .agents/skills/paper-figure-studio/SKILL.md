---
name: paper-figure-studio
description: >-
  End-to-end top-venue academic figure production workflow (IEEE S&P, ACM CCS,
  USENIX Security, NDSS, NeurIPS, ICML, ICLR, IEEE TSE/TIFS) with Dual-Track
  Locked Golden Styles: (1) Engineering Track v9.1 Formal IEEE
  Monochrome-Editorial (rx=0, unbroken 2.8px black plate, 5-tier border pyramid,
  Times/Georgia serif >=10px + Mono, 85% grayscale + binary Red/Green,
  independent white sub-modules in dashed mist zones); (2) Algorithmic Track
  v2.4-Editorial Compact Dual-Block Pure-White Sharp Editorial (compact stacked
  rx=0 2.2px black pure-white blocks with explicit top headers + single outside-
  left curved transition arrow, 100% unified Arial >=10px, >=93% monochrome text,
  spatial color clustering with ~60% grayscale + Slate-Steel Blue & Dusty
  Wine/Burgundy + surgical Crimson, zero border-piercing black/charcoal arrows). Combines venue-corpus learning, modular native
  editable vector generation (primary: Framework Studio interactive SVG;
  optional: python-pptx -> PowerPoint COM PDF -> 400 DPI PNG), programmatic
  OOXML sanitization, 200% zone-crop visual patrol, and a 4-role multi-agent
  studio. Use whenever designing, drawing, polishing, or auditing paper
  architecture/method/overview figures.
---

# Paper Figure Studio (Top-Venue Publication Workflow · Dual-Track Locked Styles)

Production runbook for crafting **camera-ready academic figures** locked to two complementary publication gold standards — **Engineering Track (`v9.1` Formal IEEE Monochrome-Editorial)** and **Algorithmic Track (`v2.4-Editorial` Compact Dual-Block Pure-White Sharp Editorial)** — with **zero AI bitmaps, zero Office shadows/rounded bloat, zero border-piercing arrows, zero typography inversions, and zero unverified visual defects**.

## Dual-Track Locked Default Styles & Reference Harnesses (Read On Demand)

0. **LOCKED DEFAULT VISUAL STYLES (Route by Track — Read First!)**:
   - **Track A · Engineering / Systems Default (`v9.1` Formal IEEE Monochrome-Editorial)**:
     - Spec: [locked-style-v91.md](./references/locked-style-v91.md) · Tokens: [style-tokens-v91.json](./assets/style-tokens-v91.json)
     - Essence: `rx = 0`, unbroken `2.8px #000000` outer plate, 5-tier border pyramid (`L1 > L2 > L2.5 > L3 > L4`), independent pure-white `1.2px` solid modules inside `#F8F9FA` dashed `1.6px` zones, `Times New Roman / Georgia` `>= 10.0px` + `MONO`, `85%` grayscale + `#1E7E55` Green / `#C83232` Red, sharp geometric glyphs, real physical artifacts.
   - **Track B · Algorithmic / Model Default (`v2.4-Editorial` Compact Dual-Block Pure-White Sharp Editorial)**:
     - Spec: [locked-style-algo-v24.md](./references/locked-style-algo-v24.md) · Tokens: [style-tokens-algo-v24.json](./assets/style-tokens-algo-v24.json)
     - Essence: **compact stacked pure-white `#FFFFFF` sharp `rx = 0` blocks** (`2.2px #000000`, zero unnecessary background washes, tight `24px` inter-block seam, explicit top-left header `(a)`/`(b)` on EACH block, **single sculpted outside-left curved charcoal arrow** bridging `(a) → (b)` instead of noisy multi-wire bouncing), **100% unified Arial (`>= 10.0px`)**, **`>= 93%` black/neutral-gray/on-solid-white text** (zero rainbow body text!), **spatial color clustering** (~60% monochrome infrastructure + ONLY 2 vertically clustered low-saturation accents: **Muted Slate-Steel Blue `#46689E`/`#5A7BB0`** on central core column + **Muted Dusty Wine/Burgundy `#9E4B6A`** on right readout/fusion/lock column + surgical `#B91C1C` ONLY for Drop/Rollback/Cap), **open-canvas unboxed operators**, and **restrained black/charcoal Open V-Chevrons with `0` border piercings**.
1. **Universal Standard (Mandatory for ALL figures)**: [universal-harness.md](./references/universal-harness.md)
   - `182 mm` (double-col) / `88 mm` (single-col) physical print scale with **`>= 7.0 pt`** (`>= 10.0 px` on Studio SVG) font floor.
   - True 4-level typography (`H1 > H2 > H3 > H4`); **NEVER cut/punch border-astride pills into the outer frame**.
   - Strict descending border pyramid (`L1 > L2 > [L2.5] > L3 > L4`), curing AI flat/inverted borders & multi-step adhesion.
   - Programmatic anti-AI / anti-Office hygiene (`0` shadow/glow/3D tags, `0` neon hues, crisp formal geometry).
   - 70/30 visual dominance + real physical materials + non-rigid asymmetric Swiss-grid (`0.0px` stagger) + generous Open V-Chevrons + 12-Dimension Critic Rubric.
2. **Engineering & Systems Track**: [engineering-track.md](./references/engineering-track.md)
   - For security tools, program analysis/verification systems, multi-agent pipelines, compilers, benchmarks (`ACFIX`, `AutoData`, `GPTScan`, `ContractTinker`, `DeceptionDelta`, **`v9.1 Locked Style`**).
3. **Algorithmic & Model Track**: [algorithmic-track.md](./references/algorithmic-track.md)
   - For ML, continual learning, sparse/bio-inspired networks, GNNs, diffusion/LoRA (`ParaVul`, `FACL`, `DREAM`, `HYDRA`, `RETROFIT`, `FlyGCL`, `FlyHash`, `NISPA`, **`v2.4-Editorial Locked Style`**).
4. **3-Role Subagent Prompts & Patrol Checklist**: [subagent-prompts.md](./references/subagent-prompts.md)

## Executable Toolchain

- **CLI Pipeline**: [figure_pipeline.py](./scripts/figure_pipeline.py) (`survey-corpus`, `sanitize-pptx`, `export-pptx`, `crop-zones`)
- **Native Editable PPTX Template**: [pptx_modular_template.py](./scripts/pptx_modular_template.py) (`182 mm` double-col modular `draw_zone_a / b / c` + automatic OOXML sanitizer)

---

## 6-Stage Production Pipeline

### Stage 0 · Track Routing, Locked Style Alignment & Real Material Harvest
1. **Classify Track & Load Its Locked Default Style FIRST**:
   - **Engineering / Systems Track** → read [locked-style-v91.md](./references/locked-style-v91.md) + [style-tokens-v91.json](./assets/style-tokens-v91.json).
   - **Algorithmic / Model Track** → read [locked-style-algo-v24.md](./references/locked-style-algo-v24.md) + [style-tokens-algo-v24.json](./assets/style-tokens-algo-v24.json).
   *(Always layer atop [universal-harness.md](./references/universal-harness.md) + the corresponding track guide.)*
2. **Learn Target Venue Harness** *(optional when entering a new venue/sub-field)*:
   ```powershell
   python .agents/skills/paper-figure-studio/scripts/figure_pipeline.py survey-corpus `
     --pdf-dir <target_papers_dir> --out-dir <scratch_out> --limit 12
   ```
   Inspect the generated contact sheets to confirm venue conventions before sketching.
3. **Harvest Real Physical Materials First**: Read the actual paper/codebase to extract exact code diffs, file trees, formulas, tensor/circuit dimensions, tool names, sample counts, and verified stage terminology. **Never fabricate placeholder labels or misleading shorthand** (e.g., never claim `"0-Compile"` for a stage that compiles downstream test targets, and never put `^T` on a vertical column vector).

### Stage 1 · Modular Swiss-Grid Blueprint (`figure-architect`, read-only)
- Define & invoke `figure-architect` (`EnableWriteTools: false`) using [subagent-prompts.md](./references/subagent-prompts.md).
- Blueprint MUST match the active track's locked style (**Engineering**: [locked-style-v91.md](./references/locked-style-v91.md) distinct pure-white `1.2px` sub-modules in dashed mist zones; **Algorithmic**: [locked-style-algo-v24.md](./references/locked-style-algo-v24.md) compact pure-white sharp `rx=0` dual blocks + single outside-left curved transition arrow + open-canvas unboxed operators + 2-accent spatial clustering + `>= 93%` black/gray/white Arial text + `0` border piercings), on an explicit **non-rigid asymmetric Swiss grid** (`0.0px` accidental stagger, zero stiff `3×2` tables), specifying exact `182 mm` / `88 mm` or `px` coordinates, descending border weights, H1–H4 sizes (`>= 10.0 px` SVG / `>= 7.0 pt` printed), and 200% zone-crop coordinates.

### Stage 2 · Modular Native Vector Build (`figure-implementer`, write-enabled)
- Build **zone-by-zone via separate modular functions** (`draw_outer_plate`, `draw_zone_a`, `draw_zone_b`, `draw_zone_c`, `draw_connectors`) — never one monolithic script dump, and **never AI raster bitmaps**.
- **Backend A — Framework Studio Native Interactive SVG (PRIMARY DEFAULT)**:
  - Preferred whenever building project figures: preserves full programmatic customizability, bespoke domain icons/artifacts via `registerStudioModule(variant, renderer)`, interactive inspector notes, live browser preview (`http://127.0.0.1:8765/`), direct `.svg`/`.png`/`.pdf` export, and optional side-by-side experiment charts (`experiments.json`)!
  - Implement modular zone builders using `drawing.js` primitives + a reproducible `rebuild_*.py` updating ONLY the target board in `diagram.json`.
  - Verify `node --check drawing.js`, `server.validate(doc)` (other boards byte-for-byte unchanged), and automated SVG DOM audit (`0` overlaps, `0` `NaN`, `0.00px` edge drift, strict border/palette/typography assertions).
- **Backend B — Native Editable PPTX (Optional Print/Deck Export)**:
  - Use when the user explicitly requests a `.pptx` deck or PowerPoint-editable slide master. Model after [pptx_modular_template.py](./scripts/pptx_modular_template.py) (`182 mm` / `88 mm`, `MSO_SHAPE.RECTANGLE`, Times New Roman `>= 7.0 pt`, Open V-Chevrons).
  - Run the **Programmatic Anti-AI / Anti-Office Sanitizer & Hard Gate**:
    ```powershell
    python .agents/skills/paper-figure-studio/scripts/figure_pipeline.py sanitize-pptx `
      --input <fig.pptx> --min-pt 7.0 --forbid-rounded --assert-zero --report <audit.json>
    ```
    Must assert `effect_violations_count == 0` (`<a:effectRef idx="0">` + empty `<a:effectLst/>`, zero shadow/glow/3D/gradient), `small_font_violations_count == 0`, and `rounded_shape_violations_count == 0`.

### Stage 3 · High-DPI Render & Auto Zone-Crop Patrol Generation
- **For PPTX Backend** (local Microsoft PowerPoint COM -> vector PDF -> `pdftocairo` 400 DPI PNG):
  ```powershell
  python .agents/skills/paper-figure-studio/scripts/figure_pipeline.py export-pptx `
    --input <fig.pptx> --out-dir <out_dir> --dpi 400
  ```
- **For SVG Backend**: Capture cache-busted headless browser screenshot + run SVG DOM `getBBox()` overlap/protrusion audit.
- **Mandatory Zone-Zoom Patrol Crops (BOTH Backends!)**:
  ```powershell
  python .agents/skills/paper-figure-studio/scripts/figure_pipeline.py crop-zones `
    --input <rendered_png> --out-dir <patrol_dir> --grid 2x3 --scale 1.5 --auto-trim
  ```
  *(Pass `--zones zones.json` for custom semantic zone boxes.)* Outputs `whole_plate.png`, magnified per-zone `zone_*.png`, `zone_center_seam.png`, and `patrol_sheet.png`.

### Stage 4 · Independent 12-Dimension High-Magnification Critic Loop (`figure-critic`, read-only)
- Invoke `figure-critic` (`EnableWriteTools: false`) with `whole_plate.png` **AND every magnified zone crop**.
- Critic inspects every zone at high magnification for: **unexpected line wraps (`折行`), dashed lines cutting through text (`虚线穿字`), alignment drift (`对齐偏差`), border-weight inversions (`外粗内细`), hollow interior pockets, clipping, or AI/Office artifacts**, and scores **D1–D12**.
- **Pass Gate**: **ALL 12 scores >= 9.0 / 10**, `0` Critical, `0` Major -> `VERDICT: APPROVE`.
- Otherwise apply Critic's Top-3 surgical pixel/mm fixes in Stage 2, re-export, re-crop, and re-verify immediately (max 2–3 surgical loops; re-architect if macro flaws persist).

### Stage 5 · Camera-Ready Delivery
- Deliver editable source (`.pptx` + vector `.pdf` + `400 DPI .png`, and/or Framework Studio `.svg`/`.json` + live preview URL) together with the automated sanitizer/audit receipt and final Critic scorecard.
