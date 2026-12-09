/**
 * Reusable Open-Canvas Algorithmic Studio Modules (Locked Algorithmic Track · v2.1-Arial)
 *
 * Demonstrates Framework Studio's pluggable `registerStudioModule(variant, renderer)` API:
 * - 100% Unified Arial typography (>= 10.0 px body floor; math subscripts via vtext)
 * - Open-canvas unboxed sculptural operators (ZERO heavy box-in-box cages)
 * - Curated 5-Ink Scientific Palette (Cobalt / Deep Teal / Warm Amber / Emerald / Crimson)
 * - Zero shadows, zero gradients, zero neon, zero domain-private hardcoding
 */

import {svg} from './icons.js';
import {FONT, parseMathRuns, registerStudioModule, vtext} from './drawing.js';

const INK = {
  black:   '#000000',
  primary: '#111827',
  axis:    '#374151',
  muted:   '#4B5563',
  cue:     '#6B7280',
  cobalt:  '#1E40AF',
  cobalt2: '#2563EB',
  cobaltBg:'#EFF6FF',
  cobaltSf:'#DBEAFE',
  teal:    '#0F766E',
  teal2:   '#0D9488',
  tealBg:  '#F2FBF9',
  tealSf:  '#CCFBF1',
  amber:   '#B45309',
  amber2:  '#D97706',
  amberHi: '#F59E0B',
  amberBg: '#FFFBEB',
  amberSf: '#FEF3C7',
  emerald: '#1E7E55',
  emeraldBg:'#F0FDF4',
  emeraldSf:'#D1FAE5',
  crimson: '#C83232',
  crimsonBg:'#FEF2F2',
  crimsonSf:'#FEE2E2',
  slateBar:'#CBD5E1',
  slateStr:'#64748B',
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

function drawStepHeader(g, num, title, numColor, {x = 6, y = 16, size = 12.6} = {}) {
  const node = svg('text', {x, y, 'font-family': FONT, 'font-size': size, 'font-weight': 700, 'text-anchor': 'start'});
  const tNum = svg('tspan', {fill: numColor});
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

/* ==================== 1. UNBOXED DATA STREAM STACK ==================== */
registerStudioModule('algo-data-stream', (g, {node: n, w}) => {
  const cx = w / 2;
  const badge = n.badge || 't';
  const chips = Array.isArray(n.chips) ? n.chips : [
    {text: 'TIL: Zero Replay', fill: INK.emeraldBg, stroke: INK.emerald, color: INK.emerald},
    {text: 'Class-IL: opt. B', fill: INK.tealBg, stroke: INK.teal, color: INK.teal, dash: '3 2'},
  ];

  // Offset 3-sheet document/tensor stream stack (open canvas, zero outer box)
  const cw = 48, ch = 44, fx = cx - cw / 2 - 4, fy = 12;
  g.append(
    svg('rect', {x: fx + 8, y: fy - 8, width: cw, height: ch, rx: 1, fill: '#E2E8F0', stroke: '#94A3B8', 'stroke-width': 1.0}),
    svg('rect', {x: fx + 4, y: fy - 4, width: cw, height: ch, rx: 1, fill: INK.cobaltSf, stroke: INK.cobalt2, 'stroke-width': 1.1}),
    svg('rect', {x: fx, y: fy, width: cw, height: ch, rx: 1, fill: '#FFFFFF', stroke: INK.cobalt, 'stroke-width': 1.45}),
    // Top cobalt ribbon + crisp data lines
    svg('rect', {x: fx, y: fy, width: cw, height: 8, rx: 0, fill: INK.cobalt}),
    svg('line', {x1: fx + 8, y1: fy + 17, x2: fx + cw - 8, y2: fy + 17, stroke: INK.cobalt2, 'stroke-width': 2.0, 'stroke-linecap': 'round'}),
    svg('line', {x1: fx + 8, y1: fy + 25, x2: fx + cw - 12, y2: fy + 25, stroke: INK.teal2, 'stroke-width': 2.0, 'stroke-linecap': 'round'}),
    svg('line', {x1: fx + 8, y1: fy + 33, x2: fx + cw - 16, y2: fy + 33, stroke: '#94A3B8', 'stroke-width': 1.8, 'stroke-linecap': 'round'}),
    // Circular task badge crest with white knockout halo
    svg('circle', {cx: fx + cw + 4, cy: fy + 4, r: 10.5, fill: INK.cobalt, stroke: '#FFFFFF', 'stroke-width': 2.0}),
    txt(badge, {x: fx + cw + 4, y: fy + 7.8, 'font-size': 10.8, 'font-weight': 700, 'font-style': 'italic', fill: '#FFFFFF', 'text-anchor': 'middle'})
  );

  // Title & math
  g.append(
    txt(n.title || 'Task t Stream', {x: cx, y: 76, 'font-size': 11.4, 'font-weight': 700, fill: INK.primary, 'text-anchor': 'middle'}),
    txt(n.math || '(D_t, V_t)', {x: cx, y: 92, 'font-size': 10.8, 'font-weight': 700, 'font-style': 'italic', fill: INK.cobalt, 'text-anchor': 'middle'})
  );

  // Stacked protocol chips
  chips.slice(0, 2).forEach((chItem, idx) => {
    drawChip(g, {
      x: 6, y: 102 + idx * 21, w: w - 12, h: 17,
      text: chItem.text, fill: chItem.fill, stroke: chItem.stroke,
      textColor: chItem.color, dash: chItem.dash || 'none', fontSize: 10.0,
    });
  });
});

/* ==================== 2. OPEN-CANVAS 3-LAYER SPARSE BACKBONE ==================== */
registerStudioModule('algo-sparse-backbone', (g, {node: n}) => {
  const cols = [36, 152, 268];
  const ys = [18, 40, 62, 84, 106];
  const r = 6.0;
  // Row roles: 0,1 = S (Cobalt solid), 2 = Sc (Amber solid), 3,4 = P (White with Amber ring)
  const roleOf = row => (row <= 1 ? 'S' : row === 2 ? 'Sc' : 'P');

  // Sparse edges between adjacent layers (visually legible, balanced density)
  const edges = [
    // Layer 0 -> 1
    [0, 0, 1, 0, 'ss'], [0, 0, 1, 1, 'ss'], [0, 1, 1, 1, 'ss'],
    [0, 1, 1, 2, 'sc'], [0, 2, 1, 2, 'sc'],
    [0, 0, 1, 3, 'sp'], [0, 2, 1, 4, 'sp'],
    [0, 3, 1, 3, 'pp'], [0, 3, 1, 4, 'pp'], [0, 4, 1, 4, 'pp'],
    // Layer 1 -> 2
    [1, 0, 2, 0, 'ss'], [1, 1, 2, 0, 'ss'], [1, 1, 2, 1, 'ss'],
    [1, 0, 2, 2, 'sc'], [1, 2, 2, 2, 'sc'],
    [1, 1, 2, 3, 'sp'], [1, 2, 2, 4, 'sp'],
    [1, 3, 2, 3, 'pp'], [1, 4, 2, 3, 'pp'], [1, 4, 2, 4, 'pp'],
    // One explicitly blocked P -> S edge (zero indirect forgetting visual)
    [1, 3, 2, 1, 'drop'],
  ];

  for (const [c1, r1, c2, r2, kind] of edges) {
    const x1 = cols[c1] + r, y1 = ys[r1], x2 = cols[c2] - r, y2 = ys[r2];
    if (kind === 'ss') {
      g.append(svg('line', {x1, y1, x2, y2, stroke: INK.cobalt, 'stroke-width': 1.55}));
    } else if (kind === 'sc') {
      g.append(svg('line', {x1, y1, x2, y2, stroke: INK.amber2, 'stroke-width': 1.25}));
    } else if (kind === 'sp') {
      g.append(svg('line', {x1, y1, x2, y2, stroke: INK.teal2, 'stroke-width': 1.25, 'stroke-dasharray': '3.5 2.5'}));
    } else if (kind === 'pp') {
      g.append(svg('line', {x1, y1, x2, y2, stroke: '#94A3B8', 'stroke-width': 1.05}));
    } else if (kind === 'drop') {
      g.append(svg('line', {x1, y1, x2, y2, stroke: INK.crimson, 'stroke-width': 1.25, 'stroke-dasharray': '4 3'}));
      const mx = (x1 + x2) / 2 - 4, my = (y1 + y2) / 2 + 2;
      g.append(
        svg('circle', {cx: mx, cy: my, r: 6.5, fill: '#F5F8FF'}),
        txt('✕', {x: mx, y: my + 3.8, 'font-size': 11.2, 'font-weight': 700, fill: INK.crimson, 'text-anchor': 'middle', literal: true})
      );
    }
  }

  // Neurons
  cols.forEach(cx => {
    ys.forEach((cy, ri) => {
      const role = roleOf(ri);
      if (role === 'S') {
        g.append(svg('circle', {cx, cy, r, fill: INK.cobalt2, stroke: INK.cobalt, 'stroke-width': 1.4}));
      } else if (role === 'Sc') {
        g.append(svg('circle', {cx, cy, r, fill: INK.amberHi, stroke: INK.amber, 'stroke-width': 1.4}));
      } else {
        g.append(svg('circle', {cx, cy, r, fill: '#FFFFFF', stroke: INK.amber2, 'stroke-width': 1.55}));
      }
    });
  });

  // Column labels
  const colLabels = Array.isArray(n.colLabels) ? n.colLabels : ['Layer l−1', 'Layer l', 'Output'];
  cols.forEach((cx, i) => {
    g.append(txt(colLabels[i] || '', {
      x: cx, y: 127, 'font-size': 10.0, 'font-style': 'italic', fill: INK.muted, 'text-anchor': 'middle',
    }));
  });

  // Middle invariant callout column (x: 294..372)
  drawChip(g, {
    x: 296, y: 30, w: 74, h: 20, text: 'P ↛ S',
    fill: INK.crimsonBg, stroke: INK.crimson, textColor: INK.crimson, fontSize: 10.6, literal: true,
  });
  g.append(
    txt('No Indirect', {x: 333, y: 66, 'font-size': 10.0, 'font-style': 'italic', fill: INK.crimson, 'text-anchor': 'middle', literal: true}),
    txt('Forgetting',  {x: 333, y: 80, 'font-size': 10.0, 'font-style': 'italic', fill: INK.crimson, 'text-anchor': 'middle', literal: true}),
    txt('d = const',   {x: 333, y: 106, 'font-size': 10.4, 'font-weight': 700, 'font-style': 'italic', fill: INK.cobalt, 'text-anchor': 'middle', literal: true})
  );

  // Right inline Partition Key card (x: 382..528, y: 8..126)
  const kx = 382, ky = 8, kw = 146, kh = 118;
  g.append(
    svg('rect', {x: kx, y: ky, width: kw, height: kh, rx: 2, fill: '#FFFFFF', stroke: '#94A3B8', 'stroke-width': 1.0}),
    txt('U^l = S^l ⊔ S_c^l ⊔ P^l', {x: kx + kw / 2, y: ky + 16, 'font-size': 10.2, 'font-weight': 700, 'font-style': 'italic', fill: INK.primary, 'text-anchor': 'middle'}),
    svg('line', {x1: kx + 8, y1: ky + 23, x2: kx + kw - 8, y2: ky + 23, stroke: '#E5E7EB', 'stroke-width': 0.8}),
    // Row 1: S
    svg('circle', {cx: kx + 16, cy: ky + 36, r: 4.5, fill: INK.cobalt2, stroke: INK.cobalt, 'stroke-width': 1.2}),
    txt('S  Stable (Frozen)', {x: kx + 27, y: ky + 39.5, 'font-size': 10.0, 'font-weight': 600, fill: INK.cobalt, literal: true}),
    // Row 2: Sc
    svg('circle', {cx: kx + 16, cy: ky + 55, r: 4.5, fill: INK.amberHi, stroke: INK.amber, 'stroke-width': 1.2}),
    txt('S_c  Candidate', {x: kx + 27, y: ky + 58.5, 'font-size': 10.0, 'font-weight': 600, fill: INK.amber}),
    // Row 3: P
    svg('circle', {cx: kx + 16, cy: ky + 74, r: 4.5, fill: '#FFFFFF', stroke: INK.amber2, 'stroke-width': 1.4}),
    txt('P  Plastic (Free)', {x: kx + 27, y: ky + 77.5, 'font-size': 10.0, 'font-weight': 600, fill: INK.axis, literal: true}),
    // Edge swatches
    svg('line', {x1: kx + 11, y1: ky + 93, x2: kx + 29, y2: ky + 93, stroke: INK.cobalt, 'stroke-width': 1.6}),
    txt('S→S', {x: kx + 34, y: ky + 96.5, 'font-size': 10.0, 'font-weight': 600, fill: INK.cobalt, literal: true}),
    svg('line', {x1: kx + 76, y1: ky + 93, x2: kx + 94, y2: ky + 93, stroke: INK.teal2, 'stroke-width': 1.4, 'stroke-dasharray': '3.5 2'}),
    txt('S→P', {x: kx + 99, y: ky + 96.5, 'font-size': 10.0, 'font-weight': 600, fill: INK.teal, literal: true}),
    // Footer invariant
    txt('grad(→S) = 0', {x: kx + kw / 2, y: ky + 112, 'font-size': 10.0, 'font-weight': 700, 'font-style': 'italic', fill: INK.cobalt, 'text-anchor': 'middle', literal: true})
  );
});

/* ==================== 3. VALIDATION ACCURACY METER & DUAL SNAPSHOT CACHE ==================== */
registerStudioModule('algo-acc-cache', (g, {w}) => {
  // Top: Live validation meter
  g.append(
    txt('a = Acc(M, V_t)', {x: 8, y: 15, 'font-size': 10.6, 'font-weight': 700, 'font-style': 'italic', fill: INK.teal}),
    txt('best a_{max}', {x: w - 8, y: 15, 'font-size': 10.0, 'font-style': 'italic', fill: INK.muted, 'text-anchor': 'end'}),
    // Meter frame
    svg('rect', {x: 8, y: 23, width: w - 16, height: 14, rx: 0, fill: '#FFFFFF', stroke: INK.teal, 'stroke-width': 1.0}),
    svg('rect', {x: 9, y: 24, width: 196, height: 12, rx: 0, fill: INK.tealSf}),
    svg('rect', {x: 201, y: 24, width: 4, height: 12, rx: 0, fill: INK.teal2}),
    // Threshold tick (a_max - a_f) at x=182 and peak tick (a_max) at x=232
    svg('line', {x1: 182, y1: 20, x2: 182, y2: 40, stroke: INK.crimson, 'stroke-width': 1.6, 'stroke-dasharray': '3 2'}),
    svg('line', {x1: 232, y1: 20, x2: 232, y2: 40, stroke: INK.cobalt, 'stroke-width': 1.6}),
    txt('a_{max} − a_f', {x: 188, y: 52, 'font-size': 10.0, 'font-weight': 700, 'font-style': 'italic', fill: INK.crimson, 'text-anchor': 'end'}),
    txt('a_{max}', {x: 224, y: 52, 'font-size': 10.0, 'font-weight': 700, 'font-style': 'italic', fill: INK.cobalt, 'text-anchor': 'start'})
  );

  // Bottom: Dual 3D offset snapshot caches
  const drawStack = (sx, sy, sw, sh, stroke, tint, cap, title, sub) => {
    g.append(
      svg('rect', {x: sx + 8, y: sy - 8, width: sw, height: sh, rx: 0, fill: '#FFFFFF', stroke, 'stroke-width': 0.85, opacity: 0.55}),
      svg('rect', {x: sx + 4, y: sy - 4, width: sw, height: sh, rx: 0, fill: tint, stroke, 'stroke-width': 0.95, opacity: 0.8}),
      svg('rect', {x: sx, y: sy, width: sw, height: sh, rx: 0, fill: '#FFFFFF', stroke, 'stroke-width': 1.25}),
      svg('rect', {x: sx, y: sy, width: sw, height: 7, rx: 0, fill: cap}),
      txt(title, {x: sx + sw / 2, y: sy + 27, 'font-size': 10.6, 'font-weight': 700, fill: cap, 'text-anchor': 'middle', literal: true}),
      txt(sub,   {x: sx + sw / 2, y: sy + sh + 15, 'font-size': 10.0, 'font-style': 'italic', fill: INK.muted, 'text-anchor': 'middle'})
    );
  };
  drawStack(14, 72, 102, 40, INK.cobalt2, INK.cobaltBg, INK.cobalt, 'CacheM[p]', 'Weights M_1…M_p');
  drawStack(154, 72, 102, 40, INK.amber2, INK.amberBg, INK.amber, 'CacheS[p]', 'Sets S_1…S_p');
});

/* ==================== 4. STEP 1: PHASE TRAINING (OPEN CANVAS) ==================== */
registerStudioModule('algo-train-phase', (g, {w}) => {
  drawStepHeader(g, '1', 'Train e Epochs', INK.amber, {x: 6, y: 16, size: 12.6});
  drawChip(g, {
    x: w - 62, y: 2, w: 56, h: 18, text: 'Phase p',
    fill: INK.amberSf, stroke: INK.amber2, textColor: INK.amber, fontSize: 10.0,
  });

  // Left L3 masked-gradient schematic (x: 6..166, y: 26..104)
  g.append(
    svg('rect', {x: 6, y: 26, width: 160, height: 78, rx: 0, fill: '#FFFFFF', stroke: INK.amber2, 'stroke-width': 0.95}),
    // Row 1: -> S frozen (grad = 0)
    txt('→ S', {x: 13, y: 46, 'font-size': 10.2, 'font-weight': 700, fill: INK.cobalt, literal: true}),
    svg('line', {x1: 38, y1: 42, x2: 96, y2: 42, stroke: INK.cobalt, 'stroke-width': 2.2}),
    svg('rect', {x: 102, y: 34, width: 58, height: 17, rx: 0, fill: INK.cobaltBg, stroke: INK.cobalt2, 'stroke-width': 0.85}),
    txt('grad = 0', {x: 131, y: 46, 'font-size': 10.0, 'font-weight': 700, fill: INK.cobalt, 'text-anchor': 'middle', literal: true}),
    // Row 2: -> P plastic (SGD bars)
    txt('→ P', {x: 13, y: 71, 'font-size': 10.2, 'font-weight': 700, fill: INK.amber, literal: true})
  );
  [18, 14, 10, 7].forEach((bh, idx) => {
    g.append(svg('rect', {
      x: 40 + idx * 14, y: 76 - bh, width: 10, height: bh, rx: 0,
      fill: idx === 0 ? INK.amberHi : INK.amberSf, stroke: INK.amber, 'stroke-width': 0.85,
    }));
  });
  g.append(
    svg('rect', {x: 102, y: 58, width: 58, height: 17, rx: 0, fill: INK.amberBg, stroke: INK.amber2, 'stroke-width': 0.85}),
    txt('SGD', {x: 131, y: 70, 'font-size': 10.0, 'font-weight': 700, fill: INK.amber, 'text-anchor': 'middle', literal: true}),
    svg('line', {x1: 12, y1: 82, x2: 160, y2: 82, stroke: '#E5E7EB', 'stroke-width': 0.8}),
    txt('L_{CE} + λ·L_B (opt.)', {x: 86, y: 97, 'font-size': 10.0, 'font-style': 'italic', fill: INK.muted, 'text-anchor': 'middle'})
  );

  // Right: Open-canvas epoch loss/recovery curve + CacheM[p] chip (x: 178..342)
  const gx = 184, gy = 30, gw = 148, gh = 42;
  const curveD = `M ${gx} ${gy + 6} C ${gx + 34} ${gy + 8}, ${gx + 60} ${gy + 28}, ${gx + gw - 16} ${gy + 34} L ${gx + gw} ${gy + 35}`;
  const shadeD = `${curveD} L ${gx + gw} ${gy + gh} L ${gx} ${gy + gh} Z`;
  g.append(
    svg('path', {d: shadeD, fill: INK.amberSf, 'fill-opacity': 0.55}),
    svg('path', {d: curveD, fill: 'none', stroke: INK.amber2, 'stroke-width': 1.85}),
    svg('path', {d: `M ${gx} ${gy} V ${gy + gh} H ${gx + gw}`, fill: 'none', stroke: INK.axis, 'stroke-width': 1.1}),
    svg('line', {x1: gx + gw - 14, y1: gy + 4, x2: gx + gw - 14, y2: gy + gh, stroke: INK.amber, 'stroke-width': 1.1, 'stroke-dasharray': '3 2'}),
    txt('Loss', {x: gx + 54, y: gy + 11, 'font-size': 10.0, 'font-style': 'italic', fill: INK.muted, literal: true}),
    txt('e ep', {x: gx + gw - 18, y: gy + 11, 'font-size': 10.0, 'font-weight': 700, 'font-style': 'italic', fill: INK.amber, 'text-anchor': 'end', literal: true})
  );
  drawChip(g, {
    x: 180, y: 84, w: 160, h: 20, text: 'Save CacheM[p]',
    fill: INK.cobaltBg, stroke: INK.cobalt2, textColor: INK.cobalt, fontSize: 10.0, literal: true,
  });
});

/* ==================== 5. STEP 2: VALIDATION GATE DIAMOND (OPEN CANVAS) ==================== */
registerStudioModule('algo-val-diamond', (g, {w, h}) => {
  const cx = w / 2, cy = 58;
  g.append(
    svg('polygon', {
      points: `${cx},18 ${w - 10},${cy} ${cx},${h - 14} 10,${cy}`,
      fill: INK.amberBg, stroke: INK.amber, 'stroke-width': 1.8, 'stroke-linejoin': 'miter',
    })
  );
  const hNode = svg('text', {x: cx, y: 53, 'font-family': FONT, 'font-size': 12.2, 'font-weight': 700, 'text-anchor': 'middle'});
  const t1 = svg('tspan', {fill: INK.amber}); t1.textContent = '2. ';
  const t2 = svg('tspan', {fill: INK.primary}); t2.textContent = 'Acc. Kept?';
  hNode.append(t1, t2);
  g.append(
    hNode,
    txt('a ≥ a_{max} − a_f', {x: cx, y: 71, 'font-size': 10.8, 'font-weight': 700, 'font-style': 'italic', fill: INK.amber, 'text-anchor': 'middle'})
  );
});

/* ==================== 6. STEP 3: COSINE ANNEALING & SORTED ACTIVATION BAR CHART ==================== */
registerStudioModule('algo-cosine-select', (g, {w}) => {
  drawStepHeader(g, '3', 'Cosine Select S_c', INK.cobalt, {x: 6, y: 15, size: 12.4});
  drawChip(g, {
    x: w - 66, y: 1, w: 62, h: 18, text: 'CacheS[p]',
    fill: INK.amberSf, stroke: INK.amber2, textColor: INK.amber, fontSize: 10.0, literal: true,
  });

  // Left Plot: Shaded Cosine Annealing Curve (x: 6..126, y: 25..98)
  const lx = 6, ly = 25, lw = 120, lh = 73;
  const ax0 = lx + 18, ax1 = lx + lw - 8, ay0 = ly + 10, ay1 = ly + 54;
  let cd = '';
  for (let i = 0; i <= 18; i++) {
    const f = i / 18;
    const px = ax0 + f * (ax1 - ax0);
    const tau = 0.5 * (1 + Math.cos(f * Math.PI));
    const py = ay1 - tau * (ay1 - ay0);
    cd += (i === 0 ? 'M' : 'L') + `${px.toFixed(1)} ${py.toFixed(1)} `;
  }
  const cShade = `${cd} L ${ax1} ${ay1} L ${ax0} ${ay1} Z`;
  // Marker dot at f = 0.42
  const mx = ax0 + 0.42 * (ax1 - ax0);
  const my = ay1 - 0.5 * (1 + Math.cos(0.42 * Math.PI)) * (ay1 - ay0);
  g.append(
    svg('rect', {x: lx, y: ly, width: lw, height: lh, rx: 0, fill: '#FFFFFF', stroke: INK.cobalt2, 'stroke-width': 0.95}),
    svg('path', {d: cShade, fill: INK.cobaltSf, 'fill-opacity': 0.55}),
    svg('path', {d: cd, fill: 'none', stroke: INK.cobalt, 'stroke-width': 2.0}),
    svg('path', {d: `M ${ax0} ${ay0 - 2} V ${ay1} H ${ax1 + 2}`, fill: 'none', stroke: INK.axis, 'stroke-width': 1.05}),
    svg('line', {x1: mx, y1: my, x2: mx, y2: ay1, stroke: INK.amber2, 'stroke-width': 1.1, 'stroke-dasharray': '2.5 2'}),
    svg('circle', {cx: mx, cy: my, r: 3.3, fill: INK.amberHi, stroke: INK.amber, 'stroke-width': 1.1}),
    txt('1', {x: ax0 - 4, y: ay0 + 4, 'font-size': 10.0, fill: INK.muted, 'text-anchor': 'end', literal: true}),
    txt('τ_p', {x: ax1 - 4, y: ay0 + 9, 'font-size': 10.2, 'font-weight': 700, 'font-style': 'italic', fill: INK.cobalt, 'text-anchor': 'end'}),
    txt('phase p', {x: (ax0 + ax1) / 2, y: ly + lh - 4, 'font-size': 10.0, 'font-style': 'italic', fill: INK.muted, 'text-anchor': 'middle', literal: true}),
    txt('τ_p = ½(1+cos pπ/k)', {x: lx + lw / 2, y: 116, 'font-size': 10.0, 'font-weight': 700, 'font-style': 'italic', fill: INK.cobalt, 'text-anchor': 'middle'})
  );

  // Right Plot: Sorted Activation Saliency Bar Chart (x: 136..258, y: 25..98)
  const rx = 136, ry = 25, rw = 122, rh = 73;
  const base = ry + 54;
  g.append(
    svg('rect', {x: rx, y: ry, width: rw, height: rh, rx: 0, fill: '#FFFFFF', stroke: INK.amber2, 'stroke-width': 0.95})
  );
  const bars = [
    {h: 40, fill: INK.cobalt2, stroke: INK.cobalt},
    {h: 35, fill: INK.cobalt2, stroke: INK.cobalt},
    {h: 29, fill: INK.amberHi, stroke: INK.amber},
    {h: 24, fill: INK.amberHi, stroke: INK.amber},
    {h: 19, fill: INK.amberSf, stroke: INK.amber2},
    {h: 13, fill: INK.slateBar, stroke: INK.slateStr},
    {h: 9,  fill: INK.slateBar, stroke: INK.slateStr},
    {h: 6,  fill: INK.slateBar, stroke: INK.slateStr},
  ];
  bars.forEach((b, i) => {
    g.append(svg('rect', {
      x: rx + 10 + i * 13, y: base - b.h, width: 10, height: b.h, rx: 0,
      fill: b.fill, stroke: b.stroke, 'stroke-width': 0.8,
    }));
  });
  g.append(
    svg('line', {x1: rx + 6, y1: base, x2: rx + rw - 6, y2: base, stroke: INK.axis, 'stroke-width': 1.05}),
    // Vertical cutoff separating S+Sc from P
    svg('line', {x1: rx + 73.5, y1: ry + 7, x2: rx + 73.5, y2: base, stroke: INK.crimson, 'stroke-width': 1.25, 'stroke-dasharray': '3 2'}),
    txt('τ_p', {x: rx + 97, y: ry + 18, 'font-size': 10.0, 'font-weight': 700, 'font-style': 'italic', fill: INK.crimson, 'text-anchor': 'middle'}),
    txt('S',   {x: rx + 21, y: ry + rh - 4, 'font-size': 10.0, 'font-weight': 700, fill: INK.cobalt, 'text-anchor': 'middle', literal: true}),
    txt('S_c', {x: rx + 54, y: ry + rh - 4, 'font-size': 10.0, 'font-weight': 700, fill: INK.amber, 'text-anchor': 'middle'}),
    txt('P',   {x: rx + 96, y: ry + rh - 4, 'font-size': 10.0, 'font-weight': 700, fill: INK.muted, 'text-anchor': 'middle', literal: true}),
    txt('Σ a_i ≥ τ_p · A_l', {x: rx + rw / 2, y: 116, 'font-size': 10.0, 'font-weight': 700, 'font-style': 'italic', fill: INK.amber, 'text-anchor': 'middle'})
  );
});

/* ==================== 7. STEP 4: CONSTANT-DENSITY REWIRE (DROP = GROW) ==================== */
registerStudioModule('algo-rewire-dual', (g, {w}) => {
  drawStepHeader(g, '4', 'Constant-Density Rewire', INK.cobalt, {x: 6, y: 15, size: 12.4});
  drawChip(g, {
    x: w - 144, y: 1, w: 138, h: 18, text: 'Drop = Grow · const d',
    fill: INK.emeraldBg, stroke: INK.emerald, textColor: INK.emerald, fontSize: 10.0, literal: true,
  });

  const subY = 25, subH = 85, subW = 178;
  const ys = [49, 63, 77, 91]; // S, S, Sc, P (extra 6px air below P->P label)
  const drawColNodes = (cx, side) => {
    const labels = ['S', 'S', 'S_c', 'P'];
    ys.forEach((cy, i) => {
      const fill = i <= 1 ? INK.cobalt2 : i === 2 ? INK.amberHi : '#FFFFFF';
      const stroke = i <= 1 ? INK.cobalt : i === 2 ? INK.amber : INK.amber2;
      g.append(svg('circle', {cx, cy, r: 4.5, fill, stroke, 'stroke-width': 1.3}));
      if (i !== 1) {
        const lx = side === 'left' ? cx - 9 : cx + 9;
        const anc = side === 'left' ? 'end' : 'start';
        g.append(txt(labels[i], {
          x: lx, y: cy + 3.4, 'font-size': 10.0, 'font-weight': 700,
          fill: i === 0 ? INK.cobalt : i === 2 ? INK.amber : INK.axis, 'text-anchor': anc,
        }));
      }
    });
  };

  // Left Sub-Chamber: Drop P -> S U Sc (x: 6..184)
  const lx = 6, l1 = lx + 34, l2 = lx + subW - 34;
  g.append(
    svg('rect', {x: lx, y: subY, width: subW, height: subH, rx: 0, fill: '#FFFFFF', stroke: INK.crimson, 'stroke-width': 1.0}),
    svg('rect', {x: lx, y: subY, width: subW, height: 17, rx: 0, fill: INK.crimsonBg}),
    txt('Drop P → S ∪ S_c', {x: lx + subW / 2, y: subY + 12.5, 'font-size': 10.2, 'font-weight': 700, fill: INK.crimson, 'text-anchor': 'middle'}),
    // Intact S -> S
    svg('line', {x1: l1 + 4.5, y1: ys[0], x2: l2 - 4.5, y2: ys[0], stroke: INK.cobalt, 'stroke-width': 1.7}),
    svg('line', {x1: l1 + 4.5, y1: ys[1], x2: l2 - 4.5, y2: ys[1], stroke: INK.cobalt, 'stroke-width': 1.4, opacity: 0.7}),
    // Dropped crimson dashed P -> S & P -> Sc
    svg('line', {x1: l1 + 4.5, y1: ys[3], x2: l2 - 4.5, y2: ys[0], stroke: INK.crimson, 'stroke-width': 1.45, 'stroke-dasharray': '4 3'}),
    svg('line', {x1: l1 + 4.5, y1: ys[3], x2: l2 - 4.5, y2: ys[2], stroke: INK.crimson, 'stroke-width': 1.45, 'stroke-dasharray': '4 3'}),
    svg('circle', {cx: (l1 + l2) / 2, cy: (ys[3] + ys[0]) / 2, r: 6.2, fill: '#FFFFFF'}),
    txt('✕', {x: (l1 + l2) / 2, y: (ys[3] + ys[0]) / 2 + 3.8, 'font-size': 11.2, 'font-weight': 700, fill: INK.crimson, 'text-anchor': 'middle', literal: true}),
    svg('circle', {cx: (l1 + l2) / 2 + 6, cy: (ys[3] + ys[2]) / 2, r: 6.2, fill: '#FFFFFF'}),
    txt('✕', {x: (l1 + l2) / 2 + 6, y: (ys[3] + ys[2]) / 2 + 3.8, 'font-size': 11.2, 'font-weight': 700, fill: INK.crimson, 'text-anchor': 'middle', literal: true})
  );
  drawColNodes(l1, 'left');
  drawColNodes(l2, 'right');
  g.append(txt('P ↛ S ∪ S_c  (Zero Indirect Drift)', {x: lx + subW / 2, y: 123, 'font-size': 10.0, 'font-style': 'italic', fill: INK.crimson, 'text-anchor': 'middle'}));

  // Center "=" operator
  g.append(txt('=', {x: w / 2, y: subY + subH / 2 + 5, 'font-size': 14.5, 'font-weight': 700, fill: INK.primary, 'text-anchor': 'middle', literal: true}));

  // Right Sub-Chamber: Grow -> P (x: 210..388)
  const rx = w - subW - 6, r1 = rx + 34, r2 = rx + subW - 34;
  g.append(
    svg('rect', {x: rx, y: subY, width: subW, height: subH, rx: 0, fill: '#FFFFFF', stroke: INK.emerald, 'stroke-width': 1.0}),
    svg('rect', {x: rx, y: subY, width: subW, height: 17, rx: 0, fill: INK.emeraldBg}),
    txt('Grow → P  (const d)', {x: rx + subW / 2, y: subY + 12.5, 'font-size': 10.2, 'font-weight': 700, fill: INK.emerald, 'text-anchor': 'middle', literal: true}),
    // Intact S -> S
    svg('line', {x1: r1 + 4.5, y1: ys[0], x2: r2 - 4.5, y2: ys[0], stroke: INK.cobalt, 'stroke-width': 1.6, opacity: 0.65}),
    // Type-2: S / Sc -> P (Teal forward transfer)
    svg('line', {x1: r1 + 4.5, y1: ys[1], x2: r2 - 4.5, y2: ys[3], stroke: INK.teal2, 'stroke-width': 1.65}),
    svg('line', {x1: r1 + 4.5, y1: ys[2], x2: r2 - 4.5, y2: ys[3], stroke: INK.teal2, 'stroke-width': 1.45, 'stroke-dasharray': '3.5 2'}),
    // Type-1: P -> P (Emerald new path)
    svg('line', {x1: r1 + 4.5, y1: ys[3], x2: r2 - 4.5, y2: ys[3], stroke: INK.emerald, 'stroke-width': 1.85}),
    // Cleanly positioned white-halo labels in open non-crossing regions
    txt('S→P', {x: (r1 + r2) / 2 + 12, y: 65, 'font-size': 10.0, 'font-weight': 700, fill: INK.teal, stroke: '#FFFFFF', 'stroke-width': 3.2, 'paint-order': 'stroke', 'text-anchor': 'middle', literal: true}),
    txt('P→P', {x: (r1 + r2) / 2 - 8, y: 103.5, 'font-size': 10.0, 'font-weight': 700, fill: INK.emerald, stroke: '#FFFFFF', 'stroke-width': 3.2, 'paint-order': 'stroke', 'text-anchor': 'middle', literal: true})
  );
  drawColNodes(r1, 'left');
  drawColNodes(r2, 'right');
  g.append(txt('Type-1 P→P · Type-2 S→P  ~ N(μ,σ)', {x: rx + subW / 2, y: 123, 'font-size': 10.0, 'font-style': 'italic', fill: INK.emerald, 'text-anchor': 'middle'}));
});

/* ==================== 8. STEP 5: ROLLBACK BEST SNAPSHOT ==================== */
registerStudioModule('algo-rollback', (g, {w}) => {
  drawStepHeader(g, '5', 'Rollback Best', INK.emerald, {x: 6, y: 16, size: 12.6});
  drawChip(g, {
    x: w - 68, y: 2, w: 62, h: 18, text: 'Early Stop',
    fill: INK.crimsonBg, stroke: INK.crimson, textColor: INK.crimson, fontSize: 10.0, literal: true,
  });

  // Left sculptural counter-clockwise rewind ring (cx=40, cy=59)
  const cx = 40, cy = 59, r = 21;
  g.append(
    svg('circle', {cx, cy, r, fill: '#FFFFFF', stroke: INK.crimsonSf, 'stroke-width': 3.5}),
    svg('path', {
      d: `M ${cx + r} ${cy} A ${r} ${r} 0 1 1 ${cx} ${cy - r}`,
      fill: 'none', stroke: INK.crimson, 'stroke-width': 2.0, 'stroke-linecap': 'round',
    }),
    // Open V-chevron arrowhead at top pointing left (counter-clockwise)
    svg('path', {
      d: `M ${cx + 5} ${cy - r - 4.5} L ${cx - 1.5} ${cy - r} L ${cx + 5} ${cy - r + 4.5}`,
      fill: 'none', stroke: INK.crimson, 'stroke-width': 1.9, 'stroke-linecap': 'round', 'stroke-linejoin': 'round',
    }),
    txt('p−1', {x: cx, y: cy + 4, 'font-size': 11.0, 'font-weight': 700, 'font-style': 'italic', fill: INK.cobalt, 'text-anchor': 'middle'})
  );

  // Right stacked restore bars (x: 80..258)
  const bx = 80, bw = w - bx - 6;
  drawChip(g, {
    x: bx, y: 31, w: bw, h: 25, text: 'M ← CacheM[p−1]',
    fill: INK.cobaltBg, stroke: INK.cobalt2, textColor: INK.cobalt, fontSize: 10.6, literal: true,
  });
  drawChip(g, {
    x: bx, y: 63, w: bw, h: 25, text: 'S ← CacheS[p−2]',
    fill: INK.amberBg, stroke: INK.amber2, textColor: INK.amber, fontSize: 10.6, literal: true,
  });

  g.append(txt('Restore pre-drop peak weights & mask', {
    x: w / 2, y: 106, 'font-size': 10.0, 'font-style': 'italic', fill: INK.muted, 'text-anchor': 'middle', literal: true,
  }));
});

/* ==================== 9. STEP 6: FREEZE S & RESET P (3×3 SYNAPTIC MATRIX + PADLOCK) ==================== */
registerStudioModule('algo-freeze-lock', (g, {w}) => {
  drawStepHeader(g, '6', 'Freeze S & Reset P', INK.emerald, {x: 6, y: 17, size: 12.6});

  // Left: Colored 3x3 Synaptic Weight Matrix (x: 30..108, y: 42..111)
  const mx = 30, my = 42, cw = 26, ch = 23;
  const hdrs = ['S', 'S_c', 'P'];
  const hdrCols = [INK.cobalt, INK.amber, INK.axis];
  hdrs.forEach((h, i) => {
    g.append(
      txt(h, {x: mx + i * cw + cw / 2, y: my - 5, 'font-size': 10.0, 'font-weight': 700, fill: hdrCols[i], 'text-anchor': 'middle'}),
      txt(h, {x: mx - 6, y: my + i * ch + ch / 2 + 3.5, 'font-size': 10.0, 'font-weight': 700, fill: hdrCols[i], 'text-anchor': 'end'})
    );
  });

  // Matrix rows = source (S, Sc, P), cols = target (S, Sc, P)
  const cells = [
    [{bg: INK.cobaltSf, sym: '●', col: INK.cobalt},   {bg: INK.emeraldSf, sym: '■', col: INK.emerald}, {bg: INK.tealSf,    sym: '→', col: INK.teal}],
    [{bg: INK.emeraldSf, sym: '■', col: INK.emerald}, {bg: INK.emeraldSf, sym: '■', col: INK.emerald}, {bg: INK.tealSf,    sym: '→', col: INK.teal}],
    [{bg: INK.crimsonSf, sym: '✕', col: INK.crimson}, {bg: INK.crimsonSf, sym: '✕', col: INK.crimson}, {bg: '#FFFFFF',     sym: '↻', col: INK.amber}],
  ];
  cells.forEach((row, ri) => {
    row.forEach((c, ci) => {
      const cx = mx + ci * cw, cy = my + ri * ch;
      g.append(
        svg('rect', {x: cx, y: cy, width: cw, height: ch, rx: 0, fill: c.bg, stroke: INK.axis, 'stroke-width': 0.85}),
        txt(c.sym, {x: cx + cw / 2, y: cy + ch / 2 + 4.0, 'font-size': 10.8, 'font-weight': 700, fill: c.col, 'text-anchor': 'middle', literal: true})
      );
    });
  });
  g.append(txt('Synaptic Matrix', {x: mx + 1.5 * cw, y: 127, 'font-size': 10.0, 'font-style': 'italic', fill: INK.muted, 'text-anchor': 'middle', literal: true}));

  // Right: Sculptural Emerald Padlock Shield + Consolidation Rules + Next Task Banner
  const rx = 191, py = 46;
  g.append(
    svg('circle', {cx: rx, cy: py, r: 16.5, fill: INK.emeraldBg, stroke: INK.emerald, 'stroke-width': 1.6}),
    // Crisp vector padlock inside circle
    svg('path', {
      d: `M ${rx - 5} ${py - 1} V ${py - 5.5} A 5 5 0 0 1 ${rx + 5} ${py - 5.5} V ${py - 1}`,
      fill: 'none', stroke: INK.emerald, 'stroke-width': 2.0, 'stroke-linecap': 'round',
    }),
    svg('rect', {x: rx - 7.5, y: py - 1.5, width: 15, height: 11, rx: 1, fill: INK.emerald}),
    svg('circle', {cx: rx, cy: py + 4, r: 1.7, fill: '#FFFFFF'}),
    // Consolidation rules
    txt('S ← S ∪ S_c (grad=0)', {x: rx, y: 77, 'font-size': 10.0, 'font-weight': 700, fill: INK.emerald, 'text-anchor': 'middle'}),
    txt('Reinit U → P (fresh)', {x: rx, y: 92, 'font-size': 10.0, 'font-weight': 700, fill: INK.amber, 'text-anchor': 'middle', literal: true}),
    // Solid Emerald terminal banner
    svg('rect', {x: 126, y: 101, width: w - 132, height: 24, rx: 0, fill: INK.emerald}),
    txt('Next Task t + 1  →', {x: 126 + (w - 132) / 2, y: 116.8, 'font-size': 10.6, 'font-weight': 700, fill: '#FFFFFF', 'text-anchor': 'middle', literal: true})
  );
});

export {};
