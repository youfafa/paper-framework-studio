/**
 * Reusable Open-Canvas Algorithmic Studio Modules (Locked Algorithmic Track · v2.4-Editorial)
 *
 * Demonstrates Framework Studio's pluggable `registerStudioModule(variant, renderer)` API:
 * - 100% Unified Arial typography (>= 10.0 px body floor; math subscripts via vtext)
 * - Strict sharp corners (rx = 0 on every drawn rectangle; zero rounded boxes)
 * - Strict text color discipline (>= 93% #111827 black / #4B5563 gray / #FFFFFF on solid fills)
 * - RESTOR-inspired spatial color clustering (~60% monochrome base + Muted Slate-Steel Blue & Dusty Wine/Burgundy + surgical Crimson)
 * - Zero shadows, zero gradients, zero neon, zero domain-private hardcoding
 */

import {svg} from './icons.js';
import {FONT, parseMathRuns, registerStudioModule, vtext} from './drawing.js';

const INK = {
  black:     '#000000',
  primary:   '#111827',
  axis:      '#374151',
  muted:     '#4B5563',
  cue:       '#6B7280',
  lineLight: '#9CA3AF',
  chipBg:    '#F3F4F6',
  tailBar:   '#E2E8F0',
  tailStr:   '#94A3B8',
  // Cluster 1: Muted Slate-Steel Blue (core sparse backbone & topology adaptation)
  slateDeep: '#46689E',
  slateMid:  '#5A7BB0',
  slateDark: '#36527E',
  slateTint: '#EDF2F8',
  slateShade:'#DCE6F2',
  // Cluster 2: Muted Dusty Wine / Burgundy (active candidate S_c, snapshots & permanent lock)
  wine:      '#9E4B6A',
  wineDark:  '#7D3651',
  wineTint:  '#F7ECF0',
  // Surgical Crimson (destructive / stop / rollback markers only)
  crimson:   '#B91C1C',
  crimsonBg: '#FDF2F2',
  crimsonSf: '#FEE2E2',
};

const txt = (value, attrs = {}) => vtext(value, {'font-family': FONT, ...attrs});

function drawChip(g, {x, y, w, h, text, fill, stroke, textColor, dash = 'none', fontSize = 10.0, bold = true, literal = false}) {
  g.append(
    svg('rect', {x, y, width: w, height: h, rx: 0, fill, stroke, 'stroke-width': 0.9, 'stroke-dasharray': dash}),
    txt(text, {
      x: x + w / 2, y: y + h / 2 + fontSize * 0.35,
      'font-size': fontSize, 'font-weight': bold ? 700 : 500, fill: textColor,
      'text-anchor': 'middle', literal,
    })
  );
}

function drawStepHeader(g, num, title, {x = 6, y = 16, size = 12.4} = {}) {
  const node = svg('text', {x, y, 'font-family': FONT, 'font-size': size, 'font-weight': 700, fill: INK.primary, 'text-anchor': 'start'});
  const tNum = svg('tspan', {fill: INK.primary});
  tNum.textContent = `${num}. `;
  node.append(tNum);
  let shift = 0;
  for (const r of parseMathRuns(title)) {
    const ts = svg('tspan', {fill: INK.primary});
    ts.textContent = r.text;
    if (r.kind === 'norm') {
      if (shift !== 0) { ts.setAttribute('dy', (-shift).toFixed(2)); shift = 0; }
    } else if (r.kind === 'sub') {
      const target = size * 0.24;
      ts.setAttribute('dy', (target - shift).toFixed(2));
      shift = target;
      ts.setAttribute('font-size', (size * 0.72).toFixed(2));
    } else if (r.kind === 'sup') {
      const target = -size * 0.34;
      ts.setAttribute('dy', (target - shift).toFixed(2));
      shift = target;
      ts.setAttribute('font-size', (size * 0.72).toFixed(2));
    }
    node.append(ts);
  }
  g.append(node);
}

/* ==================== 1. UNBOXED MONOCHROME DATA STREAM STACK ==================== */
registerStudioModule('algo-data-stream', (g, {node: n, w}) => {
  const cx = w / 2;
  const badge = n.badge || 't';
  const chips = Array.isArray(n.chips) ? n.chips : [
    {text: 'TIL: Zero Replay', fill: INK.chipBg, stroke: INK.cue, color: INK.primary},
    {text: 'Class-IL: opt. B', fill: '#FFFFFF', stroke: INK.cue, color: INK.muted, dash: '3 2'},
  ];

  // Offset 3-sheet sharp rx=0 monochrome document/tensor stream stack
  const cw = 48, ch = 44, fx = cx - cw / 2 - 4, fy = 12;
  g.append(
    svg('rect', {x: fx + 8, y: fy - 8, width: cw, height: ch, rx: 0, fill: '#E5E7EB', stroke: '#9CA3AF', 'stroke-width': 0.95}),
    svg('rect', {x: fx + 4, y: fy - 4, width: cw, height: ch, rx: 0, fill: '#F3F4F6', stroke: '#6B7280', 'stroke-width': 1.05}),
    svg('rect', {x: fx, y: fy, width: cw, height: ch, rx: 0, fill: '#FFFFFF', stroke: INK.primary, 'stroke-width': 1.4}),
    svg('rect', {x: fx, y: fy, width: cw, height: 8, rx: 0, fill: INK.primary}),
    svg('line', {x1: fx + 8, y1: fy + 17, x2: fx + cw - 8,  y2: fy + 17, stroke: INK.primary, 'stroke-width': 1.8}),
    svg('line', {x1: fx + 8, y1: fy + 25, x2: fx + cw - 12, y2: fy + 25, stroke: INK.muted,   'stroke-width': 1.6}),
    svg('line', {x1: fx + 8, y1: fy + 33, x2: fx + cw - 16, y2: fy + 33, stroke: '#9CA3AF',   'stroke-width': 1.4}),
    svg('circle', {cx: fx + cw + 4, cy: fy + 4, r: 10.2, fill: INK.axis, stroke: '#FFFFFF', 'stroke-width': 1.8}),
    txt(badge, {x: fx + cw + 4, y: fy + 7.8, 'font-size': 10.6, 'font-weight': 700, 'font-style': 'italic', fill: '#FFFFFF', 'text-anchor': 'middle'})
  );

  g.append(
    txt(n.title || 'Task t Stream', {x: cx, y: 74, 'font-size': 11.2, 'font-weight': 700, fill: INK.primary, 'text-anchor': 'middle'}),
    txt(n.math || '(D_t, V_t)',     {x: cx, y: 90, 'font-size': 10.4, 'font-weight': 600, 'font-style': 'italic', fill: INK.muted, 'text-anchor': 'middle'})
  );

  chips.slice(0, 2).forEach((chItem, idx) => {
    drawChip(g, {
      x: 4, y: 100 + idx * 21, w: w - 8, h: 17,
      text: chItem.text, fill: chItem.fill, stroke: chItem.stroke,
      textColor: chItem.color, dash: chItem.dash || 'none', fontSize: 10.0,
    });
  });
});

/* ==================== 2. CLUSTER 1 (SLATE-BLUE) 3-LAYER SPARSE BACKBONE ==================== */
registerStudioModule('algo-sparse-backbone', (g, {node: n}) => {
  const cols = [30, 138, 246];
  const ys = [16, 37, 58, 79, 100];
  const r = 5.8;
  // Row roles: 0,1 = S (Slate-Blue), 2 = Sc (Dusty Wine), 3,4 = P (White with charcoal outline)
  const roleOf = row => (row <= 1 ? 'S' : row === 2 ? 'Sc' : 'P');

  const edges = [
    [0, 0, 1, 0, 'ss'], [0, 0, 1, 1, 'ss'], [0, 1, 1, 1, 'ss'],
    [0, 1, 1, 2, 'sc'], [0, 2, 1, 2, 'sc'],
    [0, 0, 1, 3, 'sp'], [0, 2, 1, 4, 'sp'],
    [0, 3, 1, 3, 'pp'], [0, 3, 1, 4, 'pp'], [0, 4, 1, 4, 'pp'],
    [1, 0, 2, 0, 'ss'], [1, 1, 2, 0, 'ss'], [1, 1, 2, 1, 'ss'],
    [1, 0, 2, 2, 'sc'], [1, 2, 2, 2, 'sc'],
    [1, 1, 2, 3, 'sp'], [1, 2, 2, 4, 'sp'],
    [1, 3, 2, 3, 'pp'], [1, 4, 2, 3, 'pp'], [1, 4, 2, 4, 'pp'],
    [1, 3, 2, 1, 'drop'],
  ];

  for (const [c1, r1, c2, r2, kind] of edges) {
    const x1 = cols[c1] + r, y1 = ys[r1], x2 = cols[c2] - r, y2 = ys[r2];
    if (kind === 'ss') {
      g.append(svg('line', {x1, y1, x2, y2, stroke: INK.slateDeep, 'stroke-width': 1.5}));
    } else if (kind === 'sc') {
      g.append(svg('line', {x1, y1, x2, y2, stroke: INK.wine, 'stroke-width': 1.25}));
    } else if (kind === 'sp') {
      g.append(svg('line', {x1, y1, x2, y2, stroke: '#94A3B8', 'stroke-width': 1.15, 'stroke-dasharray': '3.5 2.5'}));
    } else if (kind === 'pp') {
      g.append(svg('line', {x1, y1, x2, y2, stroke: INK.cue, 'stroke-width': 1.0}));
    } else if (kind === 'drop') {
      g.append(svg('line', {x1, y1, x2, y2, stroke: INK.crimson, 'stroke-width': 1.25, 'stroke-dasharray': '4 3'}));
      const mx = (x1 + x2) / 2 - 4, my = (y1 + y2) / 2 + 2;
      g.append(
        svg('circle', {cx: mx, cy: my, r: 6.2, fill: '#FFFFFF'}),
        txt('✕', {x: mx, y: my + 3.8, 'font-size': 11.0, 'font-weight': 700, fill: INK.crimson, 'text-anchor': 'middle', literal: true})
      );
    }
  }

  cols.forEach(cx => {
    ys.forEach((cy, ri) => {
      const role = roleOf(ri);
      if (role === 'S') {
        g.append(svg('circle', {cx, cy, r, fill: INK.slateDeep, stroke: INK.slateDark, 'stroke-width': 1.25}));
      } else if (role === 'Sc') {
        g.append(svg('circle', {cx, cy, r, fill: INK.wine, stroke: INK.wineDark, 'stroke-width': 1.25}));
      } else {
        g.append(svg('circle', {cx, cy, r, fill: '#FFFFFF', stroke: INK.muted, 'stroke-width': 1.4}));
      }
    });
  });

  const colLabels = Array.isArray(n.colLabels) ? n.colLabels : ['Layer l−1', 'Layer l', 'Output'];
  cols.forEach((cx, i) => {
    g.append(txt(colLabels[i] || '', {
      x: cx, y: 121, 'font-size': 10.0, 'font-style': 'italic', fill: INK.muted, 'text-anchor': 'middle',
    }));
  });

  // Middle invariant callout column (x: 274..350)
  drawChip(g, {
    x: 276, y: 26, w: 72, h: 20, text: 'P ↛ S',
    fill: INK.crimsonBg, stroke: INK.crimson, textColor: INK.crimson, fontSize: 10.4, literal: true,
  });
  g.append(
    txt('No Indirect', {x: 312, y: 62, 'font-size': 10.0, 'font-style': 'italic', fill: INK.muted, 'text-anchor': 'middle', literal: true}),
    txt('Forgetting',  {x: 312, y: 76, 'font-size': 10.0, 'font-style': 'italic', fill: INK.muted, 'text-anchor': 'middle', literal: true}),
    txt('d = const',   {x: 312, y: 102, 'font-size': 10.2, 'font-weight': 700, 'font-style': 'italic', fill: INK.primary, 'text-anchor': 'middle', literal: true})
  );

  // Right inline Partition Key card (rx=0, pure monochrome text!)
  const kx = 358, ky = 6, kw = 150, kh = 116;
  g.append(
    svg('rect', {x: kx, y: ky, width: kw, height: kh, rx: 0, fill: '#FFFFFF', stroke: INK.lineLight, 'stroke-width': 0.95, 'stroke-dasharray': '3.5 2.5'}),
    txt('U^l = S^l ⊔ S_c^l ⊔ P^l', {x: kx + kw / 2, y: ky + 15.5, 'font-size': 10.2, 'font-weight': 700, 'font-style': 'italic', fill: INK.primary, 'text-anchor': 'middle'}),
    svg('line', {x1: kx + 8, y1: ky + 22, x2: kx + kw - 8, y2: ky + 22, stroke: '#E5E7EB', 'stroke-width': 0.8}),
    svg('circle', {cx: kx + 16, cy: ky + 35, r: 4.3, fill: INK.slateDeep, stroke: INK.slateDark, 'stroke-width': 1.0}),
    txt('S  Stable (Frozen)', {x: kx + 27, y: ky + 38.5, 'font-size': 10.0, 'font-weight': 600, fill: INK.primary, literal: true}),
    svg('circle', {cx: kx + 16, cy: ky + 54, r: 4.3, fill: INK.wine, stroke: INK.wineDark, 'stroke-width': 1.0}),
    txt('S_c  Candidate',     {x: kx + 27, y: ky + 57.5, 'font-size': 10.0, 'font-weight': 600, fill: INK.primary}),
    svg('circle', {cx: kx + 16, cy: ky + 73, r: 4.3, fill: '#FFFFFF', stroke: INK.muted, 'stroke-width': 1.25}),
    txt('P  Plastic (Free)',  {x: kx + 27, y: ky + 76.5, 'font-size': 10.0, 'font-weight': 600, fill: INK.muted, literal: true}),
    svg('line', {x1: kx + 11, y1: ky + 91, x2: kx + 29, y2: ky + 91, stroke: INK.slateDeep, 'stroke-width': 1.6}),
    txt('S→S', {x: kx + 34, y: ky + 94.5, 'font-size': 10.0, 'font-weight': 600, fill: INK.primary, literal: true}),
    svg('line', {x1: kx + 76, y1: ky + 91, x2: kx + 94, y2: ky + 91, stroke: '#94A3B8', 'stroke-width': 1.4, 'stroke-dasharray': '3.5 2'}),
    txt('S→P', {x: kx + 99, y: ky + 94.5, 'font-size': 10.0, 'font-weight': 600, fill: INK.muted, literal: true}),
    txt('grad(→S) = 0', {x: kx + kw / 2, y: ky + 110, 'font-size': 10.0, 'font-weight': 700, 'font-style': 'italic', fill: INK.primary, 'text-anchor': 'middle', literal: true})
  );
});

/* ==================== 3. VALIDATION ACCURACY METER & DUAL SNAPSHOT CACHE ==================== */
registerStudioModule('algo-acc-cache', (g, {w}) => {
  g.append(
    txt('a = Acc(M, V_t)', {x: 8, y: 14, 'font-size': 10.4, 'font-weight': 700, 'font-style': 'italic', fill: INK.primary}),
    txt('best a_{max}',    {x: w - 8, y: 14, 'font-size': 10.0, 'font-style': 'italic', fill: INK.muted, 'text-anchor': 'end'}),
    svg('rect', {x: 8, y: 21, width: w - 16, height: 14, rx: 0, fill: '#FFFFFF', stroke: INK.axis, 'stroke-width': 1.0}),
    svg('rect', {x: 9, y: 22, width: 190, height: 12, rx: 0, fill: INK.slateShade}),
    svg('rect', {x: 195, y: 22, width: 4, height: 12, rx: 0, fill: INK.slateDeep}),
    svg('line', {x1: 176, y1: 18, x2: 176, y2: 38, stroke: INK.crimson, 'stroke-width': 1.6, 'stroke-dasharray': '3 2'}),
    svg('line', {x1: 226, y1: 18, x2: 226, y2: 38, stroke: INK.slateDeep, 'stroke-width': 1.6}),
    txt('a_{max} − a_f', {x: 182, y: 50, 'font-size': 10.0, 'font-weight': 700, 'font-style': 'italic', fill: INK.crimson, 'text-anchor': 'end'}),
    txt('a_{max}',       {x: 218, y: 50, 'font-size': 10.0, 'font-weight': 700, 'font-style': 'italic', fill: INK.primary, 'text-anchor': 'start'})
  );

  const drawStack = (sx, sy, sw, sh, stroke, tint, cap, title, sub) => {
    g.append(
      svg('rect', {x: sx + 8, y: sy - 8, width: sw, height: sh, rx: 0, fill: '#FFFFFF', stroke, 'stroke-width': 0.85, opacity: 0.55}),
      svg('rect', {x: sx + 4, y: sy - 4, width: sw, height: sh, rx: 0, fill: tint, stroke, 'stroke-width': 0.95, opacity: 0.85}),
      svg('rect', {x: sx, y: sy, width: sw, height: sh, rx: 0, fill: '#FFFFFF', stroke, 'stroke-width': 1.2}),
      svg('rect', {x: sx, y: sy, width: sw, height: 7, rx: 0, fill: cap}),
      txt(title, {x: sx + sw / 2, y: sy + 27, 'font-size': 10.4, 'font-weight': 700, fill: INK.primary, 'text-anchor': 'middle', literal: true}),
      txt(sub,   {x: sx + sw / 2, y: sy + sh + 14, 'font-size': 10.0, 'font-style': 'italic', fill: INK.muted, 'text-anchor': 'middle'})
    );
  };
  drawStack(12, 68, 102, 38, INK.slateMid, INK.slateTint, INK.slateDeep, 'CacheM[p]', 'Weights M_1…M_p');
  drawStack(148, 68, 102, 38, INK.wine, INK.wineTint, INK.wine, 'CacheS[p]', 'Sets S_1…S_p');
});

/* ==================== 4. STEP 1: PHASE TRAINING (CALM MONOCHROME + SLATE-BLUE) ==================== */
registerStudioModule('algo-train-phase', (g, {w}) => {
  drawStepHeader(g, '1', 'Train e Epochs', {x: 6, y: 16, size: 12.4});
  drawChip(g, {
    x: w - 62, y: 2, w: 56, h: 18, text: 'Phase p',
    fill: INK.chipBg, stroke: INK.cue, textColor: INK.primary, fontSize: 10.0,
  });

  // Left masked-gradient schematic (x: 6..166, y: 26..104, rx=0)
  g.append(
    svg('rect', {x: 6, y: 26, width: 160, height: 78, rx: 0, fill: '#FFFFFF', stroke: INK.lineLight, 'stroke-width': 0.95}),
    txt('→ S', {x: 13, y: 46, 'font-size': 10.2, 'font-weight': 700, fill: INK.primary, literal: true}),
    svg('line', {x1: 38, y1: 42, x2: 96, y2: 42, stroke: INK.slateDeep, 'stroke-width': 2.2}),
    svg('rect', {x: 102, y: 34, width: 58, height: 17, rx: 0, fill: INK.slateTint, stroke: INK.slateMid, 'stroke-width': 0.85}),
    txt('grad = 0', {x: 131, y: 46, 'font-size': 10.0, 'font-weight': 700, fill: INK.primary, 'text-anchor': 'middle', literal: true}),
    txt('→ P', {x: 13, y: 71, 'font-size': 10.2, 'font-weight': 700, fill: INK.muted, literal: true})
  );
  [18, 14, 10, 7].forEach((bh, idx) => {
    g.append(svg('rect', {
      x: 40 + idx * 14, y: 76 - bh, width: 10, height: bh, rx: 0,
      fill: idx === 0 ? INK.slateMid : INK.tailBar, stroke: idx === 0 ? INK.slateDark : INK.tailStr, 'stroke-width': 0.8,
    }));
  });
  g.append(
    svg('rect', {x: 102, y: 58, width: 58, height: 17, rx: 0, fill: INK.chipBg, stroke: INK.cue, 'stroke-width': 0.85}),
    txt('SGD', {x: 131, y: 70, 'font-size': 10.0, 'font-weight': 700, fill: INK.primary, 'text-anchor': 'middle', literal: true}),
    svg('line', {x1: 12, y1: 82, x2: 160, y2: 82, stroke: '#E5E7EB', 'stroke-width': 0.8}),
    txt('L_{CE} + λ·L_B (opt.)', {x: 86, y: 97, 'font-size': 10.0, 'font-style': 'italic', fill: INK.muted, 'text-anchor': 'middle'})
  );

  // Right epoch loss curve + Save CacheM[p] chip (x: 180..338)
  const gx = 184, gy = 30, gw = 146, gh = 42;
  const curveD = `M ${gx} ${gy + 6} C ${gx + 34} ${gy + 8}, ${gx + 60} ${gy + 28}, ${gx + gw - 16} ${gy + 34} L ${gx + gw} ${gy + 35}`;
  const shadeD = `${curveD} L ${gx + gw} ${gy + gh} L ${gx} ${gy + gh} Z`;
  g.append(
    svg('path', {d: shadeD, fill: INK.slateShade, 'fill-opacity': 0.7}),
    svg('path', {d: curveD, fill: 'none', stroke: INK.slateDeep, 'stroke-width': 1.8}),
    svg('path', {d: `M ${gx} ${gy} V ${gy + gh} H ${gx + gw}`, fill: 'none', stroke: INK.axis, 'stroke-width': 1.05}),
    svg('line', {x1: gx + gw - 14, y1: gy + 4, x2: gx + gw - 14, y2: gy + gh, stroke: INK.axis, 'stroke-width': 1.05, 'stroke-dasharray': '3 2'}),
    txt('Loss', {x: gx + 46, y: gy + 11, 'font-size': 10.0, 'font-style': 'italic', fill: INK.muted, literal: true}),
    txt('e ep', {x: gx + gw - 20, y: gy + 11, 'font-size': 10.0, 'font-weight': 700, 'font-style': 'italic', fill: INK.primary, 'text-anchor': 'end', literal: true})
  );
  drawChip(g, {
    x: 180, y: 84, w: 158, h: 20, text: 'Save CacheM[p]',
    fill: INK.slateTint, stroke: INK.slateMid, textColor: INK.primary, fontSize: 10.0, literal: true,
  });
});

/* ==================== 5. STEP 2: MONOCHROME VALIDATION GATE DIAMOND ==================== */
registerStudioModule('algo-val-diamond', (g, {w, h}) => {
  const cx = w / 2, cy = 58;
  g.append(
    svg('polygon', {
      points: `${cx},18 ${w - 10},${cy} ${cx},${h - 14} 10,${cy}`,
      fill: INK.chipBg, stroke: INK.axis, 'stroke-width': 1.45, 'stroke-linejoin': 'miter',
    }),
    txt('2. Acc. Kept?', {x: cx, y: 53, 'font-size': 12.0, 'font-weight': 700, fill: INK.primary, 'text-anchor': 'middle', literal: true}),
    txt('a ≥ a_{max} − a_f', {x: cx, y: 71, 'font-size': 10.4, 'font-weight': 600, 'font-style': 'italic', fill: INK.muted, 'text-anchor': 'middle'})
  );
});

/* ==================== 6. STEP 3 (CLUSTER 1): COSINE ANNEALING & SORTED BAR CHART ==================== */
registerStudioModule('algo-cosine-select', (g, {w}) => {
  drawStepHeader(g, '3', 'Cosine Select S_c', {x: 6, y: 15, size: 12.2});
  drawChip(g, {
    x: w - 66, y: 1, w: 62, h: 18, text: 'CacheS[p]',
    fill: INK.wineTint, stroke: INK.wine, textColor: INK.primary, fontSize: 10.0, literal: true,
  });

  // Left Plot: Shaded Slate-Blue Cosine Curve (x: 6..124, y: 24..96)
  const lx = 6, ly = 24, lw = 118, lh = 72;
  const ax0 = lx + 18, ax1 = lx + lw - 8, ay0 = ly + 10, ay1 = ly + 53;
  let cd = '';
  for (let i = 0; i <= 18; i++) {
    const f = i / 18;
    const px = ax0 + f * (ax1 - ax0);
    const tau = 0.5 * (1 + Math.cos(f * Math.PI));
    const py = ay1 - tau * (ay1 - ay0);
    cd += (i === 0 ? 'M' : 'L') + `${px.toFixed(1)} ${py.toFixed(1)} `;
  }
  const cShade = `${cd} L ${ax1} ${ay1} L ${ax0} ${ay1} Z`;
  const mx = ax0 + 0.42 * (ax1 - ax0);
  const my = ay1 - 0.5 * (1 + Math.cos(0.42 * Math.PI)) * (ay1 - ay0);
  g.append(
    svg('rect', {x: lx, y: ly, width: lw, height: lh, rx: 0, fill: '#FFFFFF', stroke: INK.slateMid, 'stroke-width': 0.95}),
    svg('path', {d: cShade, fill: INK.slateShade, 'fill-opacity': 0.65}),
    svg('path', {d: cd, fill: 'none', stroke: INK.slateDeep, 'stroke-width': 1.9}),
    svg('path', {d: `M ${ax0} ${ay0 - 2} V ${ay1} H ${ax1 + 2}`, fill: 'none', stroke: INK.axis, 'stroke-width': 1.0}),
    svg('line', {x1: mx, y1: my, x2: mx, y2: ay1, stroke: INK.wine, 'stroke-width': 1.1, 'stroke-dasharray': '2.5 2'}),
    svg('circle', {cx: mx, cy: my, r: 3.3, fill: INK.wine, stroke: INK.wineDark, 'stroke-width': 1.0}),
    txt('1',       {x: ax0 - 4, y: ay0 + 4, 'font-size': 10.0, fill: INK.muted, 'text-anchor': 'end', literal: true}),
    txt('τ_p',     {x: ax1 - 4, y: ay0 + 9, 'font-size': 10.2, 'font-weight': 700, 'font-style': 'italic', fill: INK.primary, 'text-anchor': 'end'}),
    txt('phase p', {x: (ax0 + ax1) / 2, y: ly + lh - 4, 'font-size': 10.0, 'font-style': 'italic', fill: INK.muted, 'text-anchor': 'middle', literal: true}),
    txt('τ_p = ½(1+cos pπ/k)', {x: lx + lw / 2, y: 114, 'font-size': 10.0, 'font-weight': 700, 'font-style': 'italic', fill: INK.primary, 'text-anchor': 'middle'})
  );

  // Right Plot: Sorted Activation Saliency Bar Chart (x: 134..256, y: 24..96)
  const rx = 134, ry = 24, rw = 122, rh = 72;
  const base = ry + 53;
  g.append(
    svg('rect', {x: rx, y: ry, width: rw, height: rh, rx: 0, fill: '#FFFFFF', stroke: INK.slateMid, 'stroke-width': 0.95})
  );
  const bars = [
    {h: 39, fill: INK.slateDeep, stroke: INK.slateDark},
    {h: 34, fill: INK.slateDeep, stroke: INK.slateDark},
    {h: 28, fill: INK.wine,      stroke: INK.wineDark},
    {h: 23, fill: INK.wine,      stroke: INK.wineDark},
    {h: 18, fill: INK.wineTint,  stroke: INK.wine},
    {h: 13, fill: INK.tailBar,   stroke: INK.tailStr},
    {h: 9,  fill: INK.tailBar,   stroke: INK.tailStr},
    {h: 6,  fill: INK.tailBar,   stroke: INK.tailStr},
  ];
  bars.forEach((b, i) => {
    g.append(svg('rect', {
      x: rx + 10 + i * 13, y: base - b.h, width: 10, height: b.h, rx: 0,
      fill: b.fill, stroke: b.stroke, 'stroke-width': 0.8,
    }));
  });
  g.append(
    svg('line', {x1: rx + 6, y1: base, x2: rx + rw - 6, y2: base, stroke: INK.axis, 'stroke-width': 1.0}),
    svg('line', {x1: rx + 73.5, y1: ry + 7, x2: rx + 73.5, y2: base, stroke: INK.crimson, 'stroke-width': 1.25, 'stroke-dasharray': '3 2'}),
    txt('τ_p', {x: rx + 97, y: ry + 18, 'font-size': 10.0, 'font-weight': 700, 'font-style': 'italic', fill: INK.crimson, 'text-anchor': 'middle'}),
    txt('S',   {x: rx + 21, y: ry + rh - 4, 'font-size': 10.0, 'font-weight': 700, fill: INK.primary, 'text-anchor': 'middle', literal: true}),
    txt('S_c', {x: rx + 54, y: ry + rh - 4, 'font-size': 10.0, 'font-weight': 700, fill: INK.primary, 'text-anchor': 'middle'}),
    txt('P',   {x: rx + 96, y: ry + rh - 4, 'font-size': 10.0, 'font-weight': 700, fill: INK.muted, 'text-anchor': 'middle', literal: true}),
    txt('Σ a_i ≥ τ_p · A_l', {x: rx + rw / 2, y: 114, 'font-size': 10.0, 'font-weight': 700, 'font-style': 'italic', fill: INK.primary, 'text-anchor': 'middle'})
  );
});

/* ==================== 7. STEP 4 (CLUSTER 1): CONSTANT-DENSITY REWIRE (DROP = GROW) ==================== */
registerStudioModule('algo-rewire-dual', (g, {w}) => {
  drawStepHeader(g, '4', 'Constant-Density Rewire', {x: 6, y: 15, size: 12.2});
  drawChip(g, {
    x: w - 144, y: 1, w: 138, h: 18, text: 'Drop = Grow · const d',
    fill: INK.slateTint, stroke: INK.slateMid, textColor: INK.primary, fontSize: 10.0, literal: true,
  });

  const subY = 22, subH = 82, subW = 173;
  const ys = [46, 58, 70, 84];
  const drawColNodes = (cx, side) => {
    const labels = ['S', 'S', 'S_c', 'P'];
    ys.forEach((cy, i) => {
      const fill = i <= 1 ? INK.slateDeep : i === 2 ? INK.wine : '#FFFFFF';
      const stroke = i <= 1 ? INK.slateDark : i === 2 ? INK.wineDark : INK.muted;
      g.append(svg('circle', {cx, cy, r: 4.3, fill, stroke, 'stroke-width': 1.2}));
      if (i !== 1) {
        const lx = side === 'left' ? cx - 9 : cx + 9;
        const anc = side === 'left' ? 'end' : 'start';
        g.append(txt(labels[i], {
          x: lx, y: cy + 3.4, 'font-size': 10.0, 'font-weight': 700,
          fill: i === 3 ? INK.muted : INK.primary, 'text-anchor': anc,
        }));
      }
    });
  };

  // Left Sub-Chamber: Drop P -> S U Sc (surgical crimson dashed border)
  const lx = 6, l1 = lx + 34, l2 = lx + subW - 34;
  g.append(
    svg('rect', {x: lx, y: subY, width: subW, height: subH, rx: 0, fill: '#FFFFFF', stroke: INK.crimson, 'stroke-width': 0.95, 'stroke-dasharray': '3.5 2.5'}),
    svg('rect', {x: lx, y: subY, width: subW, height: 17, rx: 0, fill: INK.crimsonBg}),
    txt('Drop P → S ∪ S_c', {x: lx + subW / 2, y: subY + 12.2, 'font-size': 10.0, 'font-weight': 700, fill: INK.crimson, 'text-anchor': 'middle'}),
    svg('line', {x1: l1 + 4.3, y1: ys[0], x2: l2 - 4.3, y2: ys[0], stroke: INK.slateDeep, 'stroke-width': 1.6}),
    svg('line', {x1: l1 + 4.3, y1: ys[1], x2: l2 - 4.3, y2: ys[1], stroke: INK.slateDeep, 'stroke-width': 1.35, opacity: 0.7}),
    svg('line', {x1: l1 + 4.3, y1: ys[3], x2: l2 - 4.3, y2: ys[0], stroke: INK.crimson, 'stroke-width': 1.35, 'stroke-dasharray': '4 3'}),
    svg('line', {x1: l1 + 4.3, y1: ys[3], x2: l2 - 4.3, y2: ys[2], stroke: INK.crimson, 'stroke-width': 1.35, 'stroke-dasharray': '4 3'}),
    svg('circle', {cx: (l1 + l2) / 2, cy: (ys[3] + ys[0]) / 2, r: 6.0, fill: '#FFFFFF'}),
    txt('✕', {x: (l1 + l2) / 2, y: (ys[3] + ys[0]) / 2 + 3.6, 'font-size': 11.0, 'font-weight': 700, fill: INK.crimson, 'text-anchor': 'middle', literal: true}),
    svg('circle', {cx: (l1 + l2) / 2 + 6, cy: (ys[3] + ys[2]) / 2, r: 6.0, fill: '#FFFFFF'}),
    txt('✕', {x: (l1 + l2) / 2 + 6, y: (ys[3] + ys[2]) / 2 + 3.6, 'font-size': 11.0, 'font-weight': 700, fill: INK.crimson, 'text-anchor': 'middle', literal: true})
  );
  drawColNodes(l1, 'left');
  drawColNodes(l2, 'right');
  g.append(txt('P ↛ S ∪ S_c (No Indirect Drift)', {x: lx + subW / 2, y: 114, 'font-size': 10.0, 'font-style': 'italic', fill: INK.muted, 'text-anchor': 'middle'}));

  g.append(txt('=', {x: w / 2, y: subY + subH / 2 + 5, 'font-size': 14.0, 'font-weight': 700, fill: INK.primary, 'text-anchor': 'middle', literal: true}));

  // Right Sub-Chamber: Grow -> P (Cluster 1 Slate-Steel Blue solid!)
  const rx = w - subW - 6, r1 = rx + 34, r2 = rx + subW - 34;
  g.append(
    svg('rect', {x: rx, y: subY, width: subW, height: subH, rx: 0, fill: '#FFFFFF', stroke: INK.slateMid, 'stroke-width': 1.0}),
    svg('rect', {x: rx, y: subY, width: subW, height: 17, rx: 0, fill: INK.slateTint}),
    txt('Grow → P  (const d)', {x: rx + subW / 2, y: subY + 12.2, 'font-size': 10.0, 'font-weight': 700, fill: INK.primary, 'text-anchor': 'middle', literal: true}),
    svg('line', {x1: r1 + 4.3, y1: ys[0], x2: r2 - 4.3, y2: ys[0], stroke: INK.slateDeep, 'stroke-width': 1.5, opacity: 0.65}),
    svg('line', {x1: r1 + 4.3, y1: ys[1], x2: r2 - 4.3, y2: ys[3], stroke: INK.slateMid,  'stroke-width': 1.6}),
    svg('line', {x1: r1 + 4.3, y1: ys[2], x2: r2 - 4.3, y2: ys[3], stroke: INK.slateMid,  'stroke-width': 1.35, 'stroke-dasharray': '3.5 2'}),
    svg('line', {x1: r1 + 4.3, y1: ys[3], x2: r2 - 4.3, y2: ys[3], stroke: INK.slateDeep, 'stroke-width': 1.75}),
    txt('S→P', {x: (r1 + r2) / 2 + 15, y: 59, 'font-size': 10.0, 'font-weight': 700, fill: INK.primary, stroke: '#FFFFFF', 'stroke-width': 3.2, 'paint-order': 'stroke', 'text-anchor': 'middle', literal: true}),
    txt('P→P', {x: (r1 + r2) / 2 - 8, y: 97.5, 'font-size': 10.0, 'font-weight': 700, fill: INK.primary, stroke: '#FFFFFF', 'stroke-width': 3.2, 'paint-order': 'stroke', 'text-anchor': 'middle', literal: true})
  );
  drawColNodes(r1, 'left');
  drawColNodes(r2, 'right');
  g.append(txt('Type-1 P→P · S→P ~ N(μ,σ)', {x: rx + subW / 2, y: 114, 'font-size': 10.0, 'font-style': 'italic', fill: INK.muted, 'text-anchor': 'middle'}));
});

/* ==================== 8. STEP 5: ROLLBACK BEST SNAPSHOT ==================== */
registerStudioModule('algo-rollback', (g, {w}) => {
  drawStepHeader(g, '5', 'Rollback Best', {x: 6, y: 16, size: 12.4});
  drawChip(g, {
    x: w - 68, y: 2, w: 62, h: 18, text: 'Early Stop',
    fill: INK.crimsonBg, stroke: INK.crimson, textColor: INK.crimson, fontSize: 10.0, literal: true,
  });

  const cx = 40, cy = 58, r = 20;
  g.append(
    svg('circle', {cx, cy, r, fill: '#FFFFFF', stroke: INK.crimsonSf, 'stroke-width': 3.2}),
    svg('path', {
      d: `M ${cx + r} ${cy} A ${r} ${r} 0 1 1 ${cx} ${cy - r}`,
      fill: 'none', stroke: INK.crimson, 'stroke-width': 1.9, 'stroke-linecap': 'round',
    }),
    svg('path', {
      d: `M ${cx + 5} ${cy - r - 4.2} L ${cx - 1.5} ${cy - r} L ${cx + 5} ${cy - r + 4.2}`,
      fill: 'none', stroke: INK.crimson, 'stroke-width': 1.85, 'stroke-linecap': 'round', 'stroke-linejoin': 'round',
    }),
    txt('p−1', {x: cx, y: cy + 4, 'font-size': 10.8, 'font-weight': 700, 'font-style': 'italic', fill: INK.primary, 'text-anchor': 'middle'})
  );

  const bx = 78, bw = w - bx - 6;
  drawChip(g, {
    x: bx, y: 30, w: bw, h: 25, text: 'M ← CacheM[p−1]',
    fill: INK.slateTint, stroke: INK.slateMid, textColor: INK.primary, fontSize: 10.4, literal: true,
  });
  drawChip(g, {
    x: bx, y: 62, w: bw, h: 25, text: 'S ← CacheS[p−2]',
    fill: INK.wineTint, stroke: INK.wine, textColor: INK.primary, fontSize: 10.4, literal: true,
  });

  g.append(txt('Restore pre-drop peak weights & mask', {
    x: w / 2, y: 104, 'font-size': 10.0, 'font-style': 'italic', fill: INK.muted, 'text-anchor': 'middle', literal: true,
  }));
});

/* ==================== 9. STEP 6 (CLUSTER 2 BURGUNDY): FREEZE S & RESET P ==================== */
registerStudioModule('algo-freeze-lock', (g, {w}) => {
  drawStepHeader(g, '6', 'Freeze S & Reset P', {x: 6, y: 16, size: 12.4});

  const mx = 28, my = 40, cw = 26, ch = 22;
  const hdrs = ['S', 'S_c', 'P'];
  hdrs.forEach((h, i) => {
    g.append(
      txt(h, {x: mx + i * cw + cw / 2, y: my - 5, 'font-size': 10.0, 'font-weight': 700, fill: i === 2 ? INK.muted : INK.primary, 'text-anchor': 'middle'}),
      txt(h, {x: mx - 6, y: my + i * ch + ch / 2 + 3.5, 'font-size': 10.0, 'font-weight': 700, fill: i === 2 ? INK.muted : INK.primary, 'text-anchor': 'end'})
    );
  });

  // 3x3 Synaptic Matrix (Slate-Blue S, Dusty Wine S_c, Neutral S->P, Surgical Crimson Drop, White Reset P->P)
  const cells = [
    [{bg: INK.slateShade, sym: '●', col: INK.slateDeep}, {bg: INK.wineTint,  sym: '■', col: INK.wine},    {bg: INK.chipBg, sym: '→', col: INK.axis}],
    [{bg: INK.wineTint,   sym: '■', col: INK.wine},      {bg: INK.wineTint,  sym: '■', col: INK.wine},    {bg: INK.chipBg, sym: '→', col: INK.axis}],
    [{bg: INK.crimsonBg,  sym: '✕', col: INK.crimson},   {bg: INK.crimsonBg, sym: '✕', col: INK.crimson}, {bg: '#FFFFFF',  sym: '↻', col: INK.muted}],
  ];
  cells.forEach((row, ri) => {
    row.forEach((c, ci) => {
      const cx = mx + ci * cw, cy = my + ri * ch;
      g.append(
        svg('rect', {x: cx, y: cy, width: cw, height: ch, rx: 0, fill: c.bg, stroke: INK.axis, 'stroke-width': 0.85}),
        txt(c.sym, {x: cx + cw / 2, y: cy + ch / 2 + 3.8, 'font-size': 10.6, 'font-weight': 700, fill: c.col, 'text-anchor': 'middle', literal: true})
      );
    });
  });
  g.append(txt('Synaptic Matrix', {x: mx + 1.5 * cw, y: 122, 'font-size': 10.0, 'font-style': 'italic', fill: INK.muted, 'text-anchor': 'middle', literal: true}));

  // Right: Solid Dusty-Wine Padlock Shield + Rules + Solid Wine Terminal Banner (rx=0!)
  const rx = 189, py = 44;
  g.append(
    svg('circle', {cx: rx, cy: py, r: 16.0, fill: INK.wine}),
    svg('path', {
      d: `M ${rx - 4.8} ${py - 0.8} V ${py - 5.0} A 4.8 4.8 0 0 1 ${rx + 4.8} ${py - 5.0} V ${py - 0.8}`,
      fill: 'none', stroke: '#FFFFFF', 'stroke-width': 2.0, 'stroke-linecap': 'round',
    }),
    svg('rect', {x: rx - 7.0, y: py - 1.2, width: 14, height: 10.5, rx: 0, fill: '#FFFFFF'}),
    svg('circle', {cx: rx, cy: py + 4.0, r: 1.6, fill: INK.wine}),
    txt('S ← S ∪ S_c (grad=0)', {x: rx, y: 74, 'font-size': 10.0, 'font-weight': 700, fill: INK.primary, 'text-anchor': 'middle'}),
    txt('Reinit U → P (fresh)', {x: rx, y: 89, 'font-size': 10.0, 'font-style': 'italic', fill: INK.muted, 'text-anchor': 'middle', literal: true}),
    svg('rect', {x: 122, y: 98, width: w - 128, height: 24, rx: 0, fill: INK.wine, stroke: INK.wineDark, 'stroke-width': 0.9}),
    txt('Next Task t + 1  →', {x: 122 + (w - 128) / 2, y: 113.8, 'font-size': 10.4, 'font-weight': 700, fill: '#FFFFFF', 'text-anchor': 'middle', literal: true})
  );
});

export {};
