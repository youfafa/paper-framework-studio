import {svg} from './icons.js';
import {parseMathRuns} from './drawing.js';

/* ==================== NATURE / NPG EDITORIAL SYSTEM ==================== */
const CHART_FONT = "'Helvetica Neue', Helvetica, Arial, sans-serif";
const INK = '#1A1A1A';
const INK2 = '#444444';
const MUTED = '#767676';
const GRID = '#EFEFEF';
const AXIS = '#1A1A1A';
const DIAG_FILL = '#EDF2F8';
const DIAG_INK = '#26385C';

function vtext(value, attrs = {}) {
  const node = svg('text', {'font-family': CHART_FONT, fill: INK, ...attrs});
  const runs = parseMathRuns(String(value ?? ''));
  if (runs.length === 1 && runs[0].kind === 'norm') {
    node.textContent = runs[0].text;
    return node;
  }
  const baseSize = Number(attrs['font-size']) || 11;
  let shift = 0;
  for (const r of runs) {
    const ts = svg('tspan');
    ts.textContent = r.text;
    if (r.kind === 'norm') {
      if (shift !== 0) { ts.setAttribute('dy', (-shift).toFixed(2)); shift = 0; }
    } else if (r.kind === 'sub') {
      const target = baseSize * 0.24;
      ts.setAttribute('dy', (target - shift).toFixed(2));
      shift = target;
      ts.setAttribute('font-size', (baseSize * 0.72).toFixed(2));
      if (r.text.length > 1 || !/^[A-Za-z]$/.test(r.text)) ts.setAttribute('font-style', 'normal');
    } else if (r.kind === 'sup') {
      const target = -baseSize * 0.34;
      ts.setAttribute('dy', (target - shift).toFixed(2));
      shift = target;
      ts.setAttribute('font-size', (baseSize * 0.72).toFixed(2));
      ts.setAttribute('font-style', 'normal');
    }
    node.append(ts);
  }
  return node;
}

function panelHeader(g, letter, title, x, y, subtext = '') {
  const row = svg('g');
  row.append(vtext(letter, {x, y, 'font-size': 14.5, 'font-weight': 700, fill: INK}));
  row.append(vtext(title, {x: x + 16, y: y - 0.5, 'font-size': 11.5, 'font-weight': 600, fill: INK}));
  if (subtext) {
    row.append(vtext(subtext, {x: x + 16, y: y + 14.5, 'font-size': 9.8, fill: MUTED}));
  }
  g.append(row);
}

function drawMarker(kind, cx, cy, r, color, strokeW = 1.45) {
  if (kind === 'star') {
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const rr = i % 2 === 0 ? r * 1.28 : r * 0.54;
      pts.push(`${(cx + Math.cos(a) * rr).toFixed(2)},${(cy + Math.sin(a) * rr).toFixed(2)}`);
    }
    return svg('polygon', {points: pts.join(' '), fill: color, stroke: '#FFFFFF', 'stroke-width': 0.85, 'stroke-linejoin': 'miter'});
  }
  if (kind === 'triangle' || kind === 'triangle-open') {
    const h = r * 1.15;
    const pts = `${cx},${(cy - h).toFixed(2)} ${(cx + h * 0.94).toFixed(2)},${(cy + h * 0.74).toFixed(2)} ${(cx - h * 0.94).toFixed(2)},${(cy + h * 0.74).toFixed(2)}`;
    return svg('polygon', {
      points: pts,
      fill: kind === 'triangle' ? color : '#FFFFFF',
      stroke: kind === 'triangle' ? '#FFFFFF' : color,
      'stroke-width': kind === 'triangle' ? 0.75 : strokeW,
      'stroke-linejoin': 'miter',
    });
  }
  if (kind === 'square' || kind === 'square-open') {
    const s = r * 1.66;
    return svg('rect', {
      x: cx - s / 2, y: cy - s / 2, width: s, height: s, rx: 0,
      fill: kind === 'square' ? color : '#FFFFFF',
      stroke: kind === 'square' ? '#FFFFFF' : color,
      'stroke-width': kind === 'square' ? 0.75 : strokeW,
    });
  }
  if (kind === 'diamond' || kind === 'diamond-open') {
    const d = r * 1.2;
    const pts = `${cx},${cy - d} ${cx + d},${cy} ${cx},${cy + d} ${cx - d},${cy}`;
    return svg('polygon', {
      points: pts,
      fill: kind === 'diamond' ? color : '#FFFFFF',
      stroke: kind === 'diamond' ? '#FFFFFF' : color,
      'stroke-width': kind === 'diamond' ? 0.75 : strokeW,
    });
  }
  if (kind === 'cross') {
    const d = r * 0.88;
    return svg('path', {
      d: `M${cx - d} ${cy - d} L${cx + d} ${cy + d} M${cx + d} ${cy - d} L${cx - d} ${cy + d}`,
      stroke: color, 'stroke-width': strokeW + 0.15, 'stroke-linecap': 'square', fill: 'none',
    });
  }
  const open = kind === 'circle-open';
  return svg('circle', {
    cx, cy, r,
    fill: open ? '#FFFFFF' : color,
    stroke: open ? color : '#FFFFFF',
    'stroke-width': open ? strokeW : 0.85,
  });
}

function linearScale(domain, range) {
  const [d0, d1] = domain, [r0, r1] = range;
  const span = d1 - d0 || 1;
  return v => r0 + ((v - d0) / span) * (r1 - r0);
}

function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

function niceTicks(minV, maxV, step) {
  const out = [];
  const start = Math.ceil((minV - 1e-9) / step) * step;
  for (let v = start; v <= maxV + 1e-6; v += step) out.push(Math.round(v * 100) / 100);
  return out;
}

function relaxY(items, minGap, minY, maxY) {
  const sorted = items.map(it => ({...it, ly: clamp(it.y, minY, maxY)})).sort((a, b) => a.ly - b.ly);
  for (let pass = 0; pass < 16; pass++) {
    for (let i = 1; i < sorted.length; i++) {
      const gap = sorted[i].ly - sorted[i - 1].ly;
      if (gap < minGap) {
        const push = (minGap - gap) / 2;
        sorted[i - 1].ly -= push;
        sorted[i].ly += push;
      }
    }
    if (sorted.length && sorted[0].ly < minY) sorted[0].ly = minY;
    for (let i = 1; i < sorted.length; i++) {
      if (sorted[i].ly - sorted[i - 1].ly < minGap) sorted[i].ly = sorted[i - 1].ly + minGap;
    }
    if (sorted.length && sorted[sorted.length - 1].ly > maxY) {
      sorted[sorted.length - 1].ly = maxY;
      for (let i = sorted.length - 2; i >= 0; i--) {
        if (sorted[i + 1].ly - sorted[i].ly < minGap) sorted[i].ly = sorted[i + 1].ly - minGap;
      }
    }
  }
  return sorted;
}

function drawLAxes(g, px, py, pw, ph, {yTicks = [], xTicks = [], sy, sx, yGrid = true, yLabel = '', xLabel = '', yFmt = v => String(v), xFmt = v => String(v)}) {
  // Whisper-thin horizontal gridlines only
  if (yGrid && sy) {
    for (const v of yTicks) {
      const yy = sy(v);
      if (yy < py - 1 || yy > py + ph + 1) continue;
      g.append(svg('line', {x1: px, y1: yy, x2: px + pw, y2: yy, stroke: GRID, 'stroke-width': 0.65}));
    }
  }
  // Crisp Nature L-axes
  g.append(
    svg('line', {x1: px, y1: py, x2: px, y2: py + ph, stroke: AXIS, 'stroke-width': 1.0, 'stroke-linecap': 'square'}),
    svg('line', {x1: px, y1: py + ph, x2: px + pw, y2: py + ph, stroke: AXIS, 'stroke-width': 1.0, 'stroke-linecap': 'square'})
  );
  // Outward Y ticks
  if (sy) {
    for (const v of yTicks) {
      const yy = sy(v);
      if (yy < py - 1 || yy > py + ph + 1) continue;
      g.append(
        svg('line', {x1: px - 4, y1: yy, x2: px, y2: yy, stroke: AXIS, 'stroke-width': 0.9}),
        vtext(yFmt(v), {x: px - 7, y: yy + 3.4, 'font-size': 9.5, 'text-anchor': 'end', fill: INK2})
      );
    }
  }
  // Outward X ticks
  if (sx) {
    for (const v of xTicks) {
      const xx = sx(v);
      if (xx < px - 1 || xx > px + pw + 1) continue;
      g.append(
        svg('line', {x1: xx, y1: py + ph, x2: xx, y2: py + ph + 4, stroke: AXIS, 'stroke-width': 0.9}),
        vtext(xFmt(v), {x: xx, y: py + ph + 16, 'font-size': 9.5, 'text-anchor': 'middle', fill: INK2})
      );
    }
  }
  if (yLabel) {
    g.append(vtext(yLabel, {
      x: px - 36, y: py + ph / 2, 'font-size': 10.5, 'font-weight': 600,
      'text-anchor': 'middle', fill: INK, transform: `rotate(-90 ${px - 36} ${py + ph / 2})`,
    }));
  }
  if (xLabel) {
    g.append(vtext(xLabel, {x: px + pw / 2, y: py + ph + 34, 'font-size': 10.5, 'font-weight': 600, 'text-anchor': 'middle', fill: INK}));
  }
}

/* ==================== E1: CONTINUAL TRAJECTORY ==================== */
function renderE1Trajectory(fig, opts = {}) {
  const W = 1080, H = 485;
  const root = svg('g');
  const d = fig.data;
  const panels = d.panels || [];
  const gap = 28, padL = 12, padR = 12;
  const panelW = (W - padL - padR - gap) / 2;
  const letters = ['a', 'b'];

  panels.forEach((p, idx) => {
    const ox = padL + idx * (panelW + gap);
    const pg = svg('g');
    panelHeader(pg, letters[idx] || String(idx + 1), p.title, ox + 4, 24);

    const ml = 50, mr = 136, mt = 44, mb = 48;
    const px = ox + ml, py = mt, pw = panelW - ml - mr, ph = H - mt - mb;
    const n = p.stages.length;
    const sx = i => (n === 1 ? px + pw / 2 : px + (i / (n - 1)) * pw);
    const sy = linearScale(d.yDomain, [py + ph, py]);
    const span = d.yDomain[1] - d.yDomain[0];
    const yStep = span <= 30 ? 5 : (span <= 60 ? 10 : 20);
    const yTicks = niceTicks(d.yDomain[0], d.yDomain[1], yStep);

    drawLAxes(pg, px, py, pw, ph, {
      yTicks, sy, yGrid: true,
      yLabel: idx === 0 ? d.yLabel : '',
      xLabel: p.xLabel || 'Continual stage',
    });

    // Stage categorical X ticks
    for (let i = 0; i < n; i++) {
      const xx = sx(i);
      pg.append(
        svg('line', {x1: xx, y1: py + ph, x2: xx, y2: py + ph + 4, stroke: AXIS, 'stroke-width': 0.9}),
        vtext(p.stages[i], {
          x: xx, y: py + ph + 16,
          'font-size': n > 6 ? 8.6 : 9.4,
          'text-anchor': 'middle', fill: INK2,
        })
      );
    }

    // Optional independent ceiling line
    if (typeof p.ceiling === 'number') {
      const cy = sy(p.ceiling);
      pg.append(
        svg('line', {x1: px, y1: cy, x2: px + pw, y2: cy, stroke: '#555555', 'stroke-width': 1.0, 'stroke-dasharray': '4 3'}),
        vtext(`Indep. ceiling (${p.ceiling.toFixed(1)}%)`, {
          x: px + 4, y: cy - 5, 'font-size': 8.9, 'font-style': 'italic', fill: '#555555',
        })
      );
    }

    // Draw SD ribbons first (subtle 11% tint)
    for (const s of p.series) {
      if (!s.std || !s.std.some(v => v > 0.01)) continue;
      const topPts = s.mean.map((m, i) => `${sx(i).toFixed(1)},${clamp(sy(m + s.std[i]), py, py + ph).toFixed(1)}`);
      const botPts = s.mean.map((m, i) => `${sx(i).toFixed(1)},${clamp(sy(m - s.std[i]), py, py + ph).toFixed(1)}`).reverse();
      pg.append(svg('polygon', {points: [...topPts, ...botPts].join(' '), fill: s.color, opacity: s.tier === 'ours' ? 0.14 : 0.08}));
    }

    // Draw lines + markers (ours on top)
    const ordered = [...p.series].sort((a, b) => (a.tier === 'ours' ? 1 : 0) - (b.tier === 'ours' ? 1 : 0));
    const endItems = [];
    for (const s of ordered) {
      const sel = opts.selectedKey === `e1:${p.id}:${s.arm}`;
      const isOurs = s.tier === 'ours';
      const sg = svg('g', {class: 'exp-hit', 'data-exp-key': `e1:${p.id}:${s.arm}`});
      const pts = s.mean.map((m, i) => `${sx(i).toFixed(1)},${sy(m).toFixed(1)}`).join(' ');
      sg.append(svg('polyline', {
        points: pts, fill: 'none', stroke: s.color,
        'stroke-width': sel ? 2.8 : (isOurs ? 2.2 : (s.tier === 'ours-alt' || s.tier === 'special' ? 1.85 : 1.5)),
        'stroke-dasharray': s.dash || 'none',
        'stroke-linejoin': 'miter',
      }));
      s.mean.forEach((m, i) => {
        sg.append(drawMarker(s.marker, sx(i), sy(m), isOurs ? 4.2 : 3.3, s.color, 1.35));
      });
      pg.append(sg);
      const lastVal = s.mean[s.mean.length - 1];
      const shortLbl = s.label.replace(' [Replay]', '').replace(' (Ours)', '');
      endItems.push({arm: s.arm, text: `${shortLbl} ${lastVal.toFixed(1)}%`, y: sy(lastVal), color: s.color, isOurs});
    }

    // Right-margin direct labels (collision-relaxed cleanly)
    const placed = relaxY(endItems, 14.5, py + 6, py + ph - 4);
    for (const it of placed) {
      const lg = svg('g', {class: 'exp-hit', 'data-exp-key': `e1:${p.id}:${it.arm}`});
      if (Math.abs(it.ly - it.y) > 2.5) {
        lg.append(svg('path', {
          d: `M${px + pw + 3} ${it.y.toFixed(1)} L${px + pw + 11} ${it.ly.toFixed(1)}`,
          stroke: '#BDBDBD', 'stroke-width': 0.75, fill: 'none',
        }));
      }
      lg.append(vtext(it.text, {
        x: px + pw + 13, y: it.ly + 3.2,
        'font-size': it.isOurs ? 9.6 : 8.9,
        'font-weight': it.isOurs ? 700 : 500,
        fill: it.isOurs ? it.color : INK2,
      }));
      pg.append(lg);
    }

    root.append(pg);
  });

  return {w: W, h: H, node: root};
}

/* ==================== SMART 2D SCATTER LABEL PLACER ==================== */
function placeScatterLabels(points, bounds, refX = null, refY = null) {
  const {x0, y0, x1, y1} = bounds;
  const placedBoxes = [];
  // Prioritize ours -> ours-alt -> special -> ablation -> baseline
  const rank = t => (t === 'ours' ? 0 : t === 'ours-alt' ? 1 : t === 'special' ? 2 : t === 'ablation' ? 3 : 4);
  const sorted = [...points].sort((a, b) => rank(a.tier) - rank(b.tier) || b.y - a.y);

  const offsets = [
    {dx: 9, dy: -6, anchor: 'start'},
    {dx: -9, dy: -6, anchor: 'end'},
    {dx: 9, dy: 11, anchor: 'start'},
    {dx: -9, dy: 11, anchor: 'end'},
    {dx: 0, dy: -12, anchor: 'middle'},
    {dx: 0, dy: 16, anchor: 'middle'},
    {dx: 16, dy: -16, anchor: 'start'},
    {dx: -16, dy: -16, anchor: 'end'},
    {dx: 16, dy: 18, anchor: 'start'},
    {dx: -16, dy: 18, anchor: 'end'},
    {dx: 24, dy: -2, anchor: 'start'},
    {dx: -24, dy: -2, anchor: 'end'},
    {dx: 24, dy: -24, anchor: 'start'},
    {dx: -24, dy: -24, anchor: 'end'},
    {dx: 24, dy: 24, anchor: 'start'},
    {dx: -24, dy: 24, anchor: 'end'},
    {dx: -36, dy: -12, anchor: 'end'},
    {dx: -36, dy: 16, anchor: 'end'},
    {dx: 36, dy: -12, anchor: 'start'},
    {dx: 36, dy: 16, anchor: 'start'},
    {dx: 48, dy: 4, anchor: 'start'},
    {dx: 48, dy: 20, anchor: 'start'},
    {dx: 48, dy: 36, anchor: 'start'},
    {dx: 48, dy: -18, anchor: 'start'},
    {dx: 68, dy: 10, anchor: 'start'},
    {dx: 68, dy: 26, anchor: 'start'},
    {dx: 68, dy: 42, anchor: 'start'},
    {dx: -48, dy: 28, anchor: 'end'},
    {dx: -48, dy: -24, anchor: 'end'},
    {dx: 92, dy: 18, anchor: 'start'},
    {dx: 92, dy: 34, anchor: 'start'},
    {dx: 92, dy: 50, anchor: 'start'},
  ];

  const out = [];
  for (const pt of sorted) {
    const label = pt.shortLabel;
    const estW = Math.max(30, label.length * 5.45 + 4);
    const estH = 12;
    let best = null, bestScore = Infinity;

    for (let oi = 0; oi < offsets.length; oi++) {
      const o = offsets[oi];
      const lx = pt.cx + o.dx;
      const ly = pt.cy + o.dy;
      const bx0 = o.anchor === 'start' ? lx : (o.anchor === 'end' ? lx - estW : lx - estW / 2);
      const bx1 = bx0 + estW;
      const by0 = ly - estH + 2;
      const by1 = ly + 2;

      let score = oi * 1.4;
      // Strongly penalize exiting plot bounds
      if (bx0 < x0 + 2) score += 200 + (x0 + 2 - bx0) * 6;
      if (bx1 > x1 - 2) score += 200 + (bx1 - (x1 - 2)) * 6;
      if (by0 < y0 + 4) score += 200 + (y0 + 4 - by0) * 6;
      if (by1 > y1 - 3) score += 200 + (by1 - (y1 - 3)) * 6;

      // Penalize overlapping previously placed labels
      for (const b of placedBoxes) {
        const ox = Math.min(bx1 + 3, b.bx1 + 3) - Math.max(bx0 - 3, b.bx0 - 3);
        const oy = Math.min(by1 + 2, b.by1 + 2) - Math.max(by0 - 2, b.by0 - 2);
        if (ox > 0 && oy > 0) score += 500 + ox * oy * 4;
      }

      // Penalize overlapping ANY data point marker
      for (const other of points) {
        const pad = other === pt ? 6 : 8;
        if (other.cx >= bx0 - pad && other.cx <= bx1 + pad && other.cy >= by0 - pad && other.cy <= by1 + pad) {
          score += 350;
        }
      }

      // Gently avoid crossing reference line
      if (refX !== null && bx0 < refX + 3 && bx1 > refX - 3) score += 18;
      if (refY !== null && by0 < refY + 3 && by1 > refY - 3) score += 18;

      if (score < bestScore) {
        bestScore = score;
        best = {pt, lx, ly, anchor: o.anchor, bx0, bx1, by0, by1, dist: Math.hypot(o.dx, o.dy)};
      }
    }
    placedBoxes.push({bx0: best.bx0, bx1: best.bx1, by0: best.by0, by1: best.by1});
    out.push(best);
  }
  return out;
}

/* ==================== E2: STABILITY & SAFETY TRADE-OFF ==================== */
function renderE2Tradeoff(fig, opts = {}) {
  const W = 1080, H = 510;
  const root = svg('g');
  const d = fig.data;
  const viewKey = (opts.viewKey && d.views[opts.viewKey]) ? opts.viewKey : (d.defaultView || Object.keys(d.views)[0]);
  const view = d.views[viewKey];
  const panels = view.panels || [];
  const gap = 36, padL = 16, padR = 16;
  const panelW = (W - padL - padR - gap) / 2;
  const letters = ['a', 'b'];

  const legendSeen = new Map();

  panels.forEach((p, idx) => {
    const ox = padL + idx * (panelW + gap);
    const pg = svg('g');
    panelHeader(pg, letters[idx] || String(idx + 1), p.title, ox + 2, 24);

    const ml = 52, mr = 18, mt = 46, mb = 78;
    const px = ox + ml, py = mt, pw = panelW - ml - mr, ph = H - mt - mb;
    const sx = linearScale(p.xDomain, [px, px + pw]);
    const sy = linearScale(p.yDomain, [py + ph, py]);
    const xTicks = niceTicks(p.xDomain[0], p.xDomain[1], p.xStep || 10);
    const yTicks = niceTicks(p.yDomain[0], p.yDomain[1], p.yStep || 10);

    drawLAxes(pg, px, py, pw, ph, {
      xTicks, yTicks, sx, sy, yGrid: true,
      xLabel: p.xLabel,
      yLabel: p.yLabel,
    });

    // Subtle directional hint above plot corner (no pill!)
    if (p.betterHint) {
      const isRight = p.betterHint.includes('↗');
      pg.append(vtext(p.betterHint, {
        x: isRight ? px + pw - 2 : px + 4,
        y: py - 6,
        'font-size': 9.2, 'font-style': 'italic', 'text-anchor': isRight ? 'end' : 'start', fill: MUTED,
      }));
    }

    // Optional reference line
    let refPxX = null, refPxY = null;
    if (p.refLine) {
      if (p.refLine.type === 'vline') {
        refPxX = sx(p.refLine.value);
        pg.append(
          svg('line', {x1: refPxX, y1: py, x2: refPxX, y2: py + ph, stroke: '#555555', 'stroke-width': 1.0, 'stroke-dasharray': '4 3'}),
          vtext(p.refLine.label, {x: refPxX - 5, y: py + ph - 8, 'font-size': 9.0, 'font-style': 'italic', 'text-anchor': 'end', fill: '#555555'})
        );
      } else if (p.refLine.type === 'hline') {
        refPxY = sy(p.refLine.value);
        pg.append(
          svg('line', {x1: px, y1: refPxY, x2: px + pw, y2: refPxY, stroke: '#555555', 'stroke-width': 1.0, 'stroke-dasharray': '4 3'}),
          vtext(p.refLine.label, {x: px + pw - 4, y: refPxY - 5, 'font-size': 9.0, 'font-style': 'italic', 'text-anchor': 'end', fill: '#555555'})
        );
      } else if (p.refLine.type === 'diag') {
        const dMin = Math.max(p.xDomain[0], p.yDomain[0]);
        const dMax = Math.min(p.xDomain[1], p.yDomain[1]);
        if (dMax > dMin) {
          pg.append(
            svg('line', {
              x1: sx(dMin), y1: sy(dMin), x2: sx(dMax), y2: sy(dMax),
              stroke: '#999999', 'stroke-width': 0.95, 'stroke-dasharray': '4 3',
            }),
            vtext(p.refLine.label || 'y = x', {
              x: sx(dMin) + 8, y: sy(dMin) - 8, 'font-size': 9.0, 'font-style': 'italic', fill: MUTED,
            })
          );
        }
      }
    }

    // Error crosshairs + points
    const mapped = [];
    for (const pt of p.points) {
      const cx = sx(pt.x), cy = sy(pt.y);
      const isOurs = pt.tier === 'ours';
      const sel = opts.selectedKey === `e2:${viewKey}:${p.id}:${pt.arm}`;
      const hit = svg('g', {class: 'exp-hit', 'data-exp-key': `e2:${viewKey}:${p.id}:${pt.arm}`});

      if (pt.xStd && pt.xStd > 0.05) {
        hit.append(svg('line', {
          x1: clamp(sx(pt.x - pt.xStd), px, px + pw), y1: cy,
          x2: clamp(sx(pt.x + pt.xStd), px, px + pw), y2: cy,
          stroke: pt.color, 'stroke-width': 1.0, opacity: 0.45,
        }));
      }
      if (pt.yStd && pt.yStd > 0.05) {
        hit.append(svg('line', {
          x1: cx, y1: clamp(sy(pt.y + pt.yStd), py, py + ph),
          x2: cx, y2: clamp(sy(pt.y - pt.yStd), py, py + ph),
          stroke: pt.color, 'stroke-width': 1.0, opacity: 0.45,
        }));
      }
      if (sel) {
        hit.append(svg('circle', {cx, cy, r: 9.5, fill: 'none', stroke: INK, 'stroke-width': 1.2, 'stroke-dasharray': '2.5 2'}));
      }
      hit.append(drawMarker(pt.marker, cx, cy, isOurs ? 6.2 : 4.8, pt.color, 1.55));
      pg.append(hit);

      const shortLabel = pt.label
        .replace(' [Replay]', '')
        .replace(' [O(T)]', '')
        .replace(' (Ours)', '')
        .replace(' (2/4)', '');
      mapped.push({...pt, cx, cy, shortLabel});
      if (!legendSeen.has(pt.regime) || pt.tier === 'ours') {
        legendSeen.set(pt.regime, {marker: pt.marker, color: pt.color, label: pt.regime});
      }
    }

    // Collision-free direct labels
    const placed = placeScatterLabels(mapped, {x0: px, y0: py, x1: px + pw, y1: py + ph}, refPxX, refPxY);
    for (const lb of placed) {
      const isOurs = lb.pt.tier === 'ours';
      const lg = svg('g', {class: 'exp-hit', 'data-exp-key': `e2:${viewKey}:${p.id}:${lb.pt.arm}`});
      if (lb.dist > 13) {
        const tx = lb.anchor === 'start' ? lb.lx - 2 : (lb.anchor === 'end' ? lb.lx + 2 : lb.lx);
        lg.append(svg('line', {
          x1: lb.pt.cx, y1: lb.pt.cy, x2: tx, y2: lb.ly - 3,
          stroke: '#B8B8B8', 'stroke-width': 0.7,
        }));
      }
      lg.append(vtext(lb.pt.shortLabel, {
        x: lb.lx, y: lb.ly,
        'font-size': isOurs ? 9.6 : 8.8,
        'font-weight': isOurs ? 700 : 500,
        'text-anchor': lb.anchor,
        fill: isOurs ? lb.pt.color : INK2,
        stroke: '#FFFFFF',
        'stroke-width': 2.8,
        'stroke-linejoin': 'round',
        'paint-order': 'stroke',
      }));
      pg.append(lg);
    }

    root.append(pg);
  });

  // Pure typographic bottom legend strip (max 6 unique regimes, zero box border)
  const items = [...legendSeen.values()].slice(0, 6);
  const legY = H - 18;
  const itemW = Math.min(172, (W - 60) / Math.max(1, items.length));
  const startX = (W - itemW * items.length) / 2 + 8;
  items.forEach((it, i) => {
    const lx = startX + i * itemW;
    root.append(
      drawMarker(it.marker, lx, legY - 3, 4.0, it.color, 1.35),
      vtext(it.label, {x: lx + 9, y: legY, 'font-size': 9.2, fill: INK2})
    );
  });

  return {w: W, h: H, node: root};
}

/* ==================== E3: STAGE × TASK FORGETTING MATRIX ==================== */
function driftFill(val) {
  if (val === null || val === undefined) return 'none';
  if (Math.abs(val) < 0.05) return '#FFFFFF';
  if (val > 0) {
    const t = Math.min(1, val / 12);
    const r = Math.round(255 - t * 128);
    const g = Math.round(255 - t * 46);
    const b = Math.round(255 - t * 59);
    return `rgb(${r},${g},${b})`; // Soft NPG Persian Green tint
  }
  const t = Math.min(1, Math.abs(val) / 50);
  // White -> #FBE2DE -> NPG Cinnabar #E64B35 -> #9E2A1C
  if (t <= 0.6) {
    const u = t / 0.6;
    const r = Math.round(255 + u * (230 - 255));
    const g = Math.round(255 + u * (75 - 255));
    const b = Math.round(255 + u * (53 - 255));
    return `rgb(${r},${g},${b})`;
  }
  const u = (t - 0.6) / 0.4;
  const r = Math.round(230 + u * (158 - 230));
  const g = Math.round(75 + u * (42 - 75));
  const b = Math.round(53 + u * (28 - 53));
  return `rgb(${r},${g},${b})`;
}

function renderE3Forgetting(fig, opts = {}) {
  const W = 1080, H = 550;
  const root = svg('g');
  const d = fig.data;
  const viewKey = (opts.viewKey && d.views[opts.viewKey]) ? opts.viewKey : (d.defaultView || Object.keys(d.views)[0]);
  const view = d.views[viewKey];
  const n = view.stages.length;
  const gap = 36, padL = 22, padR = 22;
  const panelW = (W - padL - padR - gap) / 2;

  const gridSize = Math.min(344, panelW - 96);
  const cell = gridSize / n;
  const topY = 82;

  for (const [idx, side, letter] of [[0, 'left', 'a'], [1, 'right', 'b']]) {
    const mat = view[side];
    const ox = padL + idx * (panelW + gap);
    const gx = ox + 78;
    const pg = svg('g');

    const bwtStr = `${mat.bwtMean >= 0 ? '+' : ''}${mat.bwtMean.toFixed(2)} pp`;
    panelHeader(pg, letter, mat.title, ox + 2, 24, `BWT = ${bwtStr}  ·  Final Val F1 = ${mat.finalMean.toFixed(1)}%`);

    // Column labels (bottom, crisp horizontal or slight angle if n >= 7)
    for (let j = 0; j < n; j++) {
      const cx = gx + j * cell + cell / 2;
      const cy = topY + n * cell + 16;
      const tNode = vtext(view.tasks[j], {
        x: cx, y: cy, 'font-size': n >= 7 ? 9.0 : 9.8,
        'text-anchor': n >= 7 ? 'end' : 'middle', fill: INK2,
        ...(n >= 7 ? {transform: `rotate(-32 ${cx} ${cy})`} : {}),
      });
      pg.append(tNode);
    }

    // Row labels (stage index + name)
    for (let i = 0; i < n; i++) {
      const cy = topY + i * cell + cell / 2 + 3.2;
      pg.append(vtext(`S${i + 1} ${view.stages[i]}`, {
        x: gx - 8, y: cy, 'font-size': n >= 7 ? 9.0 : 9.6, 'text-anchor': 'end', fill: INK2,
      }));
    }

    // Lower-triangular cells (sharp rx=0)
    for (let i = 0; i < n; i++) {
      for (let j = 0; j <= i; j++) {
        const val = mat.retention[i][j];
        const dr = mat.drift[i][j];
        if (val === null) continue;
        const x = gx + j * cell;
        const y = topY + i * cell;
        const isDiag = i === j;
        const fill = isDiag ? DIAG_FILL : driftFill(dr);
        const darkText = !isDiag && dr <= -22;
        const txtColor = isDiag ? DIAG_INK : (darkText ? '#FFFFFF' : (Math.abs(dr) < 0.05 ? MUTED : (dr > 0.05 ? '#006B5B' : INK)));
        const sel = opts.selectedKey === `e3:${viewKey}:${side}:${i}:${j}`;

        const cg = svg('g', {class: 'exp-hit', 'data-exp-key': `e3:${viewKey}:${side}:${i}:${j}`});
        cg.append(svg('rect', {
          x: x + 0.6, y: y + 0.6, width: cell - 1.2, height: cell - 1.2, rx: 0,
          fill,
          stroke: sel ? INK : (isDiag ? '#C6D4E8' : '#E2E2E2'),
          'stroke-width': sel ? 1.8 : 0.65,
        }));
        const label = isDiag ? val.toFixed(1) : (Math.abs(dr) < 0.05 ? '0.0' : `${dr > 0 ? '+' : ''}${dr.toFixed(1)}`);
        cg.append(vtext(label, {
          x: x + cell / 2, y: y + cell / 2 + 3.4,
          'font-size': n >= 7 ? 8.8 : 10.2,
          'font-weight': isDiag || darkText ? 700 : 500,
          'text-anchor': 'middle',
          fill: txtColor,
        }));
        pg.append(cg);
      }
    }

    // Clean axis caption
    pg.append(vtext('Evaluated task (j)', {
      x: gx + gridSize / 2, y: topY + n * cell + (n >= 7 ? 52 : 36),
      'font-size': 10.2, 'font-weight': 600, 'text-anchor': 'middle', fill: INK,
    }));
    pg.append(vtext('Training stage (i)', {
      x: ox + 10, y: topY + gridSize / 2, 'font-size': 10.2, 'font-weight': 600,
      'text-anchor': 'middle', fill: INK, transform: `rotate(-90 ${ox + 10} ${topY + gridSize / 2})`,
    }));

    root.append(pg);
  }

  // Bottom crisp Nature colorbar (rx=0, 0.8px #1A1A1A outline)
  const cbW = 280, cbH = 10, cbX = (W - cbW) / 2, cbY = H - 40;
  const nSteps = 56;
  for (let k = 0; k < nSteps; k++) {
    const frac = k / (nSteps - 1);
    const val = -50 + frac * 60; // -50 .. +10
    root.append(svg('rect', {
      x: cbX + (k / nSteps) * cbW, y: cbY, width: cbW / nSteps + 0.6, height: cbH, rx: 0, fill: driftFill(val),
    }));
  }
  root.append(svg('rect', {x: cbX, y: cbY, width: cbW, height: cbH, rx: 0, fill: 'none', stroke: AXIS, 'stroke-width': 0.8}));
  for (const [tv, lbl] of [[-50, '−50'], [-25, '−25'], [0, '0.0'], [10, '+10 pp']]) {
    const tx = cbX + ((tv + 50) / 60) * cbW;
    root.append(
      svg('line', {x1: tx, y1: cbY + cbH, x2: tx, y2: cbY + cbH + 3.5, stroke: AXIS, 'stroke-width': 0.8}),
      vtext(lbl, {x: tx, y: cbY + cbH + 14.5, 'font-size': 9.2, 'text-anchor': 'middle', fill: INK2})
    );
  }
  // Diagonal swatch legend on left of colorbar
  root.append(
    svg('rect', {x: cbX - 185, y: cbY, width: 12, height: cbH, rx: 0, fill: DIAG_FILL, stroke: '#9BB0CF', 'stroke-width': 0.7}),
    vtext('Diagonal = initial learned F1 (R_{j,j})', {x: cbX - 168, y: cbY + 8.5, 'font-size': 9.2, fill: INK2}),
    vtext('Off-diagonal = drift ΔF1_{i,j} (pp)', {x: cbX + cbW + 14, y: cbY + 8.5, 'font-size': 9.2, fill: INK2})
  );

  return {w: W, h: H, node: root};
}

/* ==================== E4: PURE MECHANISM & ABLATION PRIMITIVES ==================== */
function drawDumbbellPanel(pg, p, ox, pwTotal, H, letter, opts) {
  panelHeader(pg, letter, p.title, ox + 2, 24);
  const rows = p.rows || [];
  const ml = 104, mr = 54, mt = 54, mb = 48;
  const px = ox + ml, py = mt, pw = pwTotal - ml - mr, ph = H - mt - mb;
  const sx = linearScale(p.xDomain, [px, px + pw]);
  const xStep = (p.xDomain[1] - p.xDomain[0]) <= 40 ? 10 : 15;
  const xTicks = niceTicks(p.xDomain[0], p.xDomain[1], xStep);

  // Top compact pure-typographic legend (zero boxes!)
  const legY = 42;
  const s2x = px + Math.max(116, (p.series1.label || '').length * 5.6 + 26);
  pg.append(
    svg('circle', {cx: px + 4, cy: legY - 3, r: 4.0, fill: p.series1.color}),
    vtext(p.series1.label, {x: px + 12, y: legY, 'font-size': 9.3, fill: INK2}),
    svg('circle', {cx: s2x, cy: legY - 3, r: 4.0, fill: p.series2.color}),
    vtext(p.series2.label, {x: s2x + 8, y: legY, 'font-size': 9.3, fill: INK2})
  );
  if (p.ringLabel) {
    const rx = s2x + Math.max(106, (p.series2.label || '').length * 5.6 + 22);
    pg.append(
      svg('circle', {cx: rx, cy: legY - 3, r: 4.8, fill: '#FFFFFF', stroke: INK, 'stroke-width': 1.5}),
      vtext(p.ringLabel, {x: rx + 9, y: legY, 'font-size': 9.3, fill: INK2})
    );
  }
  if (p.rightHeader) {
    pg.append(vtext(p.rightHeader, {x: px + pw + mr - 4, y: legY, 'font-size': 9.0, 'font-weight': 600, 'text-anchor': 'end', fill: MUTED}));
  }

  // Bottom axis only + subtle vertical hairlines at x ticks
  for (const v of xTicks) {
    const xx = sx(v);
    if (xx < px || xx > px + pw) continue;
    pg.append(svg('line', {x1: xx, y1: py, x2: xx, y2: py + ph, stroke: GRID, 'stroke-width': 0.65}));
  }
  pg.append(
    svg('line', {x1: px, y1: py + ph, x2: px + pw, y2: py + ph, stroke: AXIS, 'stroke-width': 1.0}),
    svg('line', {x1: px, y1: py, x2: px, y2: py + ph, stroke: AXIS, 'stroke-width': 1.0})
  );
  for (const v of xTicks) {
    const xx = sx(v);
    if (xx < px || xx > px + pw) continue;
    pg.append(
      svg('line', {x1: xx, y1: py + ph, x2: xx, y2: py + ph + 4, stroke: AXIS, 'stroke-width': 0.9}),
      vtext(String(v), {x: xx, y: py + ph + 16, 'font-size': 9.4, 'text-anchor': 'middle', fill: INK2})
    );
  }
  pg.append(vtext(p.xLabel, {x: px + pw / 2, y: py + ph + 34, 'font-size': 10.4, 'font-weight': 600, 'text-anchor': 'middle', fill: INK}));

  const rowH = ph / rows.length;
  rows.forEach((r, i) => {
    const cy = py + (i + 0.5) * rowH;
    if (r.dividerBefore) {
      const dy = py + i * rowH;
      pg.append(svg('line', {x1: ox + 10, y1: dy, x2: px + pw + mr - 4, y2: dy, stroke: '#CCCCCC', 'stroke-width': 0.85, 'stroke-dasharray': '3 3'}));
    }
    const sel = opts.selectedKey === `e4:row:${r.key}`;
    const rg = svg('g', {class: 'exp-hit', 'data-exp-key': `e4:row:${r.key}`});
    rg.append(vtext(r.label, {
      x: px - 8, y: cy + 3.2, 'font-size': rows.length > 10 ? 9.4 : 10.0,
      'font-weight': sel ? 700 : 500, 'text-anchor': 'end', fill: sel ? INK : INK2,
    }));
    const x1 = sx(r.v1), x2 = sx(r.v2);
    rg.append(svg('line', {x1, y1: cy, x2, y2: cy, stroke: '#BDBDBD', 'stroke-width': 1.5}));
    rg.append(
      svg('circle', {cx: x1, cy, r: 4.3, fill: p.series1.color, stroke: (r.winner === 1 || r.winner === 3) && p.ringLabel ? INK : '#FFFFFF', 'stroke-width': (r.winner === 1 || r.winner === 3) && p.ringLabel ? 1.55 : 0.8}),
      svg('circle', {cx: x2, cy, r: 4.3, fill: p.series2.color, stroke: (r.winner === 2 || r.winner === 3) && p.ringLabel ? INK : '#FFFFFF', 'stroke-width': (r.winner === 2 || r.winner === 3) && p.ringLabel ? 1.55 : 0.8})
    );
    if (r.rightNote) {
      const sNote = String(r.rightNote);
      const isPos = sNote.startsWith('+');
      const isNeg = sNote.startsWith('-') || sNote.startsWith('−');
      rg.append(vtext(sNote, {
        x: px + pw + mr - 4, y: cy + 3.2, 'font-size': 9.1, 'font-weight': 600,
        'text-anchor': 'end', fill: isPos ? p.series2.color : (isNeg ? (p.negColor || p.series1.color) : INK2),
      }));
    }
    pg.append(rg);
  });
}

function drawGroupedBarsPanel(pg, p, ox, pwTotal, H, letter) {
  panelHeader(pg, letter, p.title, ox + 2, 24);
  const ml = 50, mr = 16, mt = 56, mb = 48;
  const px = ox + ml, py = mt, pw = pwTotal - ml - mr, ph = H - mt - mb;
  const sy = linearScale(p.yDomain, [py + ph, py]);
  const span = p.yDomain[1] - p.yDomain[0];
  const yStep = span <= 40 ? 10 : 20;
  const yTicks = niceTicks(p.yDomain[0], p.yDomain[1], yStep);

  drawLAxes(pg, px, py, pw, ph, {yTicks, sy, yGrid: true, yLabel: p.yLabel || ''});

  // Compact top legend with sharp rx=0 swatches
  const series = p.series || [];
  let lx = px;
  const ly = 42;
  for (const s of series) {
    pg.append(
      svg('rect', {x: lx, y: ly - 7.5, width: 8.5, height: 8.5, rx: 0, fill: s.color, stroke: INK, 'stroke-width': 0.5}),
      vtext(s.label, {x: lx + 12, y: ly, 'font-size': 9.0, fill: INK2})
    );
    lx += Math.max(62, s.label.length * 5.6 + 24);
  }

  const groups = p.groups || [];
  const ng = groups.length, ns = series.length;
  const slotW = pw / ng;
  const barGap = 2.5;
  const groupPad = Math.max(10, slotW * 0.14);
  const barW = Math.min(28, (slotW - groupPad * 2 - barGap * (ns - 1)) / ns);
  const actualGroupW = barW * ns + barGap * (ns - 1);

  groups.forEach((grp, gi) => {
    const gx0 = px + gi * slotW + (slotW - actualGroupW) / 2;
    pg.append(vtext(grp.label, {
      x: px + (gi + 0.5) * slotW, y: py + ph + 16,
      'font-size': ng >= 6 ? 8.6 : 9.6, 'font-weight': 500, 'text-anchor': 'middle', fill: INK,
    }));
    grp.values.forEach((val, si) => {
      const bx = gx0 + si * (barW + barGap);
      const by = clamp(sy(val), py, py + ph);
      const bh = Math.max(0.5, py + ph - by);
      pg.append(svg('rect', {
        x: bx, y: by, width: barW, height: bh, rx: 0,
        fill: series[si].color, stroke: INK, 'stroke-width': 0.6,
      }));
      const sd = grp.stds ? grp.stds[si] : 0;
      let labelTop = by - 4;
      if (sd && sd > 0.05) {
        const yHi = clamp(sy(val + sd), py, py + ph);
        const yLo = clamp(sy(val - sd), py, py + ph);
        const cx = bx + barW / 2;
        pg.append(
          svg('line', {x1: cx, y1: yHi, x2: cx, y2: yLo, stroke: INK, 'stroke-width': 0.9}),
          svg('line', {x1: cx - 3, y1: yHi, x2: cx + 3, y2: yHi, stroke: INK, 'stroke-width': 0.9}),
          svg('line', {x1: cx - 3, y1: yLo, x2: cx + 3, y2: yLo, stroke: INK, 'stroke-width': 0.9})
        );
        labelTop = yHi - 4;
      }
      if (barW >= 15) {
        pg.append(vtext(val.toFixed(1), {
          x: bx + barW / 2, y: Math.max(py + 8, labelTop),
          'font-size': (ns >= 5 || barW < 20) ? 7.4 : 8.5, 'font-weight': 600,
          'text-anchor': 'middle', fill: INK2,
        }));
      }
    });
  });
}

function drawForestPanel(pg, p, ox, pwTotal, H, letter, opts, side = 'left') {
  panelHeader(pg, letter, p.title, ox + 2, 24);
  const rows = p.rows || [];
  const compact = rows.length >= 12;
  const ml = compact ? 120 : 122, mr = compact ? 74 : 82, mt = 54, mb = 48;
  const px = ox + ml, py = mt, pw = pwTotal - ml - mr, ph = H - mt - mb;
  const sx = linearScale(p.xDomain, [px, px + pw]);
  const span = p.xDomain[1] - p.xDomain[0];
  const xStep = span <= 20 ? 2 : (span <= 50 ? 10 : 15);
  const xTicks = niceTicks(p.xDomain[0], p.xDomain[1], xStep);

  // Compact top legend for sequence dots
  const legY = 42;
  pg.append(
    svg('circle', {cx: px + 4, cy: legY - 3, r: 3.1, fill: INK2}),
    vtext('Fwd', {x: px + 10, y: legY, 'font-size': 8.8, fill: INK2}),
    svg('circle', {cx: px + 40, cy: legY - 3, r: 3.1, fill: '#FFFFFF', stroke: INK2, 'stroke-width': 1.2}),
    vtext('Rev', {x: px + 46, y: legY, 'font-size': 8.8, fill: INK2}),
    vtext('Mean ± SD', {x: px + pw + mr - 4, y: legY, 'font-size': 8.8, 'font-weight': 600, 'text-anchor': 'end', fill: MUTED})
  );
  if (typeof p.ceiling === 'number') {
    const cxCeil = clamp(sx(p.ceiling), px, px + pw);
    pg.append(
      svg('line', {x1: cxCeil, y1: py, x2: cxCeil, y2: py + ph, stroke: '#555555', 'stroke-width': 1.0, 'stroke-dasharray': '3.5 3'}),
      vtext(`Ceil. ${p.ceiling.toFixed(1)}%`, {x: cxCeil - 4, y: legY, 'font-size': 8.5, 'font-style': 'italic', 'text-anchor': 'end', fill: '#555555'})
    );
  }

  for (const v of xTicks) {
    const xx = sx(v);
    if (xx < px || xx > px + pw) continue;
    pg.append(svg('line', {x1: xx, y1: py, x2: xx, y2: py + ph, stroke: GRID, 'stroke-width': 0.65}));
  }
  pg.append(
    svg('line', {x1: px, y1: py + ph, x2: px + pw, y2: py + ph, stroke: AXIS, 'stroke-width': 1.0}),
    svg('line', {x1: px, y1: py, x2: px, y2: py + ph, stroke: AXIS, 'stroke-width': 1.0})
  );
  for (const v of xTicks) {
    const xx = sx(v);
    if (xx < px || xx > px + pw) continue;
    pg.append(
      svg('line', {x1: xx, y1: py + ph, x2: xx, y2: py + ph + 4, stroke: AXIS, 'stroke-width': 0.9}),
      vtext(String(v), {x: xx, y: py + ph + 16, 'font-size': 9.2, 'text-anchor': 'middle', fill: INK2})
    );
  }
  pg.append(vtext(p.xLabel, {x: px + pw / 2, y: py + ph + 34, 'font-size': 10.2, 'font-weight': 600, 'text-anchor': 'middle', fill: INK}));

  const rowH = ph / rows.length;
  rows.forEach((r, i) => {
    const cy = py + (i + 0.5) * rowH;
    const isOurs = r.tier === 'ours';
    const hitKey = `e4:${side}:${r.key}`;
    const sel = opts.selectedKey === hitKey || opts.selectedKey === `e4:row:${r.key}`;
    const rg = svg('g', {class: 'exp-hit', 'data-exp-key': hitKey});

    rg.append(vtext(r.label.replace(' (Ours)', ''), {
      x: px - 7, y: cy + 3.1,
      'font-size': compact ? 8.6 : (rows.length > 8 ? 9.2 : 9.8),
      'font-weight': isOurs || sel ? 700 : 500,
      'text-anchor': 'end', fill: isOurs ? r.color : INK2,
    }));

    // ±1 SD whisker
    const xLo = clamp(sx(r.mean - r.std), px, px + pw);
    const xHi = clamp(sx(r.mean + r.std), px, px + pw);
    rg.append(
      svg('line', {x1: xLo, y1: cy, x2: xHi, y2: cy, stroke: r.color, 'stroke-width': 1.5}),
      svg('line', {x1: xLo, y1: cy - 3.0, x2: xLo, y2: cy + 3.0, stroke: r.color, 'stroke-width': 1.0}),
      svg('line', {x1: xHi, y1: cy - 3.0, x2: xHi, y2: cy + 3.0, stroke: r.color, 'stroke-width': 1.0})
    );

    // Individual sequence dots
    for (const s of r.seqs || []) {
      const cx = clamp(sx(s.f1), px, px + pw);
      const isFwd = s.order === 'forward' || s.order === 'joint';
      const jy = s.order === 'joint' ? 0 : (isFwd ? -3.0 : 3.0);
      rg.append(svg('circle', {
        cx, cy: cy + jy, r: compact ? 2.2 : 2.6,
        fill: isFwd ? r.color : '#FFFFFF',
        stroke: r.color, 'stroke-width': 1.0, opacity: 0.78,
      }));
    }

    // Mean marker
    rg.append(drawMarker(isOurs ? 'star' : (r.marker || 'diamond'), sx(r.mean), cy, isOurs ? 4.4 : 3.4, r.color, 1.2));

    // Right tabular Mean ± SD
    rg.append(vtext(r.rightNote, {
      x: px + pw + mr - 4, y: cy + 3.1,
      'font-size': compact ? 8.5 : 9.1, 'font-weight': isOurs ? 700 : 500,
      'text-anchor': 'end', fill: isOurs ? r.color : INK2,
    }));
    pg.append(rg);
  });
}

function drawOccupancyPanel(pg, p, ox, pwTotal, H, letter) {
  panelHeader(pg, letter, p.title, ox + 2, 24);
  const ml = 50, mr = 126, mt = 48, mb = 48;
  const px = ox + ml, py = mt, pw = pwTotal - ml - mr, ph = H - mt - mb;
  const n = p.stages.length;
  const sx = i => px + (i / Math.max(1, n - 1)) * pw;
  const sy = linearScale(p.yDomain, [py + ph, py]);
  const yTicks = niceTicks(p.yDomain[0], p.yDomain[1], 10);

  drawLAxes(pg, px, py, pw, ph, {yTicks, sy, yGrid: true, yLabel: p.yLabel, xLabel: p.xLabel});
  for (let i = 0; i < n; i++) {
    const xx = sx(i);
    pg.append(
      svg('line', {x1: xx, y1: py + ph, x2: xx, y2: py + ph + 4, stroke: AXIS, 'stroke-width': 0.9}),
      vtext(p.stages[i], {x: xx, y: py + ph + 16, 'font-size': 9.3, 'text-anchor': 'middle', fill: INK2})
    );
  }

  // Pure thin dashed expansion threshold (NO shaded amber banner!)
  if (p.threshold) {
    const ty = sy(p.threshold.value);
    pg.append(
      svg('line', {x1: px, y1: ty, x2: px + pw, y2: ty, stroke: '#555555', 'stroke-width': 1.0, 'stroke-dasharray': '4 3'}),
      vtext(p.threshold.label, {x: px + 4, y: ty - 5, 'font-size': 8.9, 'font-style': 'italic', fill: '#555555'})
    );
  }

  const endItems = [];
  for (const s of p.series) {
    const pts = s.values.map((v, i) => `${sx(i).toFixed(1)},${sy(v).toFixed(1)}`).join(' ');
    pg.append(svg('polyline', {
      points: pts, fill: 'none', stroke: s.color,
      'stroke-width': s.dash ? 1.65 : 2.1, 'stroke-dasharray': s.dash || 'none',
    }));
    s.values.forEach((v, i) => pg.append(drawMarker(s.marker, sx(i), sy(v), 3.6, s.color, 1.3)));
    const lastV = s.values[s.values.length - 1];
    endItems.push({text: `${s.label.split(' ')[0]} ${lastV.toFixed(1)}%`, y: sy(lastV), color: s.color, bold: !s.dash});
  }
  const placed = relaxY(endItems, 14.5, py + 8, py + ph - 6);
  for (const it of placed) {
    if (Math.abs(it.ly - it.y) > 2.5) {
      pg.append(svg('line', {x1: px + pw + 3, y1: it.y, x2: px + pw + 10, y2: it.ly, stroke: '#BDBDBD', 'stroke-width': 0.75}));
    }
    pg.append(vtext(it.text, {
      x: px + pw + 12, y: it.ly + 3.2, 'font-size': 9.2,
      'font-weight': it.bold ? 700 : 500, fill: it.bold ? it.color : INK2,
    }));
  }
}

function drawStacked100Panel(pg, p, ox, pwTotal, H, letter) {
  panelHeader(pg, letter, p.title, ox + 2, 24);
  const ml = 112, mr = 18, mt = 66, mb = 64;
  const px = ox + ml, py = mt, pw = pwTotal - ml - mr, ph = H - mt - mb;
  const sx = linearScale([0, 100], [px, px + pw]);
  const xTicks = [0, 25, 50, 75, 100];

  // Top sharp legend
  let lx = px;
  const ly = 44;
  for (const seg of p.segments) {
    pg.append(
      svg('rect', {x: lx, y: ly - 7.5, width: 9, height: 9, rx: 0, fill: seg.color, stroke: INK, 'stroke-width': 0.5}),
      vtext(seg.label, {x: lx + 13, y: ly, 'font-size': 9.4, fill: INK2})
    );
    lx += seg.label.length * 6.0 + 30;
  }

  for (const v of xTicks) {
    const xx = sx(v);
    pg.append(svg('line', {x1: xx, y1: py, x2: xx, y2: py + ph, stroke: GRID, 'stroke-width': 0.65}));
  }
  pg.append(
    svg('line', {x1: px, y1: py + ph, x2: px + pw, y2: py + ph, stroke: AXIS, 'stroke-width': 1.0}),
    svg('line', {x1: px, y1: py, x2: px, y2: py + ph, stroke: AXIS, 'stroke-width': 1.0})
  );
  for (const v of xTicks) {
    const xx = sx(v);
    pg.append(
      svg('line', {x1: xx, y1: py + ph, x2: xx, y2: py + ph + 4, stroke: AXIS, 'stroke-width': 0.9}),
      vtext(`${v}%`, {x: xx, y: py + ph + 16, 'font-size': 9.4, 'text-anchor': 'middle', fill: INK2})
    );
  }
  pg.append(vtext(p.xLabel, {x: px + pw / 2, y: py + ph + 35, 'font-size': 10.4, 'font-weight': 600, 'text-anchor': 'middle', fill: INK}));

  const rows = p.rows || [];
  const rowH = ph / rows.length;
  const barH = Math.min(30, rowH * 0.56);

  rows.forEach((r, i) => {
    const cy = py + (i + 0.5) * rowH;
    const by = cy - barH / 2;
    pg.append(vtext(r.label, {x: px - 8, y: cy + 3.4, 'font-size': 9.6, 'font-weight': 500, 'text-anchor': 'end', fill: INK}));
    let acc = 0;
    for (const seg of p.segments) {
      const cnt = r[seg.key] || 0;
      const pct = (cnt / Math.max(1, r.total)) * 100;
      if (pct <= 0) continue;
      const x0 = sx(acc);
      const w = sx(acc + pct) - x0;
      pg.append(svg('rect', {x: x0, y: by, width: w, height: barH, rx: 0, fill: seg.color, stroke: '#FFFFFF', 'stroke-width': 1.0}));
      if (pct >= 13) {
        pg.append(vtext(`${pct.toFixed(0)}%`, {
          x: x0 + w / 2, y: cy + 3.4, 'font-size': 9.4, 'font-weight': 700, 'text-anchor': 'middle', fill: '#FFFFFF',
        }));
      }
      acc += pct;
    }
    // Crisp outer frame
    pg.append(svg('rect', {x: px, y: by, width: pw, height: barH, rx: 0, fill: 'none', stroke: INK, 'stroke-width': 0.7}));
  });
}

function drawRegimeTrajectoryPanel(pg, p, ox, pwTotal, H, letter) {
  panelHeader(pg, letter, p.title, ox + 2, 24);
  const ml = 50, mr = 128, mt = 48, mb = 48;
  const px = ox + ml, py = mt, pw = pwTotal - ml - mr, ph = H - mt - mb;
  const n = p.stages.length;
  const sx = i => px + (i / Math.max(1, n - 1)) * pw;
  const sy = linearScale(p.yDomain, [py + ph, py]);
  const span = p.yDomain[1] - p.yDomain[0];
  const yStep = span <= 30 ? 5 : 10;
  const yTicks = niceTicks(p.yDomain[0], p.yDomain[1], yStep);

  // Subtle shaded late-regime zone right of splitAfterIdx
  if (typeof p.splitAfterIdx === 'number') {
    const splitX = sx(p.splitAfterIdx);
    pg.append(svg('rect', {
      x: splitX, y: py, width: px + pw - splitX, height: ph,
      fill: '#F8FAFC', opacity: 0.9,
    }));
  }

  drawLAxes(pg, px, py, pw, ph, {yTicks, sy, yGrid: true, yLabel: p.yLabel, xLabel: p.xLabel});
  for (let i = 0; i < n; i++) {
    const xx = sx(i);
    pg.append(
      svg('line', {x1: xx, y1: py + ph, x2: xx, y2: py + ph + 4, stroke: AXIS, 'stroke-width': 0.9}),
      vtext(p.stages[i], {x: xx, y: py + ph + 16, 'font-size': n >= 10 ? 8.3 : 9.2, 'text-anchor': 'middle', fill: INK2})
    );
  }

  // Vertical regime-shift divider
  if (typeof p.splitAfterIdx === 'number') {
    const splitX = sx(p.splitAfterIdx);
    pg.append(
      svg('line', {x1: splitX, y1: py, x2: splitX, y2: py + ph, stroke: '#B91C1C', 'stroke-width': 1.15, 'stroke-dasharray': '4 3'}),
      vtext(p.splitLabel || 'Regime shift', {
        x: splitX + 4, y: py + 12, 'font-size': 8.6, 'font-weight': 600, 'font-style': 'italic', fill: '#B91C1C',
      })
    );
  }

  // Optional horizontal reference line (e.g., Joint-MT or Ceiling)
  if (p.refLine) {
    const ry = sy(p.refLine.value);
    const isRight = p.refLine.align === 'right';
    const lyOff = p.refLine.below ? 10.5 : -4.5;
    pg.append(
      svg('line', {x1: px, y1: ry, x2: px + pw, y2: ry, stroke: '#555555', 'stroke-width': 1.0, 'stroke-dasharray': '3.5 3'}),
      vtext(p.refLine.label, {
        x: isRight ? px + pw - 3 : px + 4, y: ry + lyOff,
        'font-size': 8.6, 'font-style': 'italic', 'text-anchor': isRight ? 'end' : 'start', fill: '#555555',
      })
    );
  }

  // Draw SD ribbons first
  for (const s of p.series) {
    if (!s.std || !s.std.some(v => v > 0.05)) continue;
    const topPts = s.values.map((v, i) => `${sx(i).toFixed(1)},${clamp(sy(v + s.std[i]), py, py + ph).toFixed(1)}`);
    const botPts = s.values.map((v, i) => `${sx(i).toFixed(1)},${clamp(sy(v - s.std[i]), py, py + ph).toFixed(1)}`).reverse();
    pg.append(svg('polygon', {points: [...topPts, ...botPts].join(' '), fill: s.color, opacity: s.bold ? 0.13 : 0.07}));
  }

  const endItems = [];
  for (const s of p.series) {
    const pts = s.values.map((v, i) => `${sx(i).toFixed(1)},${sy(v).toFixed(1)}`).join(' ');
    pg.append(svg('polyline', {
      points: pts, fill: 'none', stroke: s.color,
      'stroke-width': s.bold ? 2.2 : 1.65, 'stroke-dasharray': s.dash || 'none',
    }));
    s.values.forEach((v, i) => pg.append(drawMarker(s.marker, sx(i), sy(v), s.bold ? 3.8 : 3.0, s.color, 1.25)));
    const lastV = s.values[s.values.length - 1];
    endItems.push({text: `${s.label} ${lastV.toFixed(1)}%`, y: sy(lastV), color: s.color, bold: Boolean(s.bold)});
  }
  const placed = relaxY(endItems, 14.5, py + 8, py + ph - 6);
  for (const it of placed) {
    if (Math.abs(it.ly - it.y) > 2.5) {
      pg.append(svg('line', {x1: px + pw + 3, y1: it.y, x2: px + pw + 10, y2: it.ly, stroke: '#BDBDBD', 'stroke-width': 0.75}));
    }
    pg.append(vtext(it.text, {
      x: px + pw + 12, y: it.ly + 3.2, 'font-size': 9.0,
      'font-weight': it.bold ? 700 : 500, fill: it.bold ? it.color : INK2,
    }));
  }
}

function renderE4Mechanism(fig, opts = {}) {
  const d = fig.data;
  const maxRows = Math.max((d.left.rows || []).length, (d.right.rows || []).length);
  const W = 1080, H = maxRows >= 16 ? 585 : (maxRows >= 13 ? 535 : 510);
  const root = svg('g');
  const gap = 28, padL = 14, padR = 14;
  const leftW = d.left.type === d.right.type ? 512 : (d.left.type === 'dumbbell' || d.left.type === 'forest' ? 536 : 512);
  const rightW = W - padL - padR - gap - leftW;

  const drawPanel = (spec, ox, pwTotal, letter, side) => {
    const pg = svg('g');
    if (spec.type === 'dumbbell') drawDumbbellPanel(pg, spec, ox, pwTotal, H, letter, opts);
    else if (spec.type === 'grouped-bars') drawGroupedBarsPanel(pg, spec, ox, pwTotal, H, letter);
    else if (spec.type === 'forest') drawForestPanel(pg, spec, ox, pwTotal, H, letter, opts, side);
    else if (spec.type === 'occupancy') drawOccupancyPanel(pg, spec, ox, pwTotal, H, letter);
    else if (spec.type === 'stacked-100') drawStacked100Panel(pg, spec, ox, pwTotal, H, letter);
    else if (spec.type === 'regime-trajectory') drawRegimeTrajectoryPanel(pg, spec, ox, pwTotal, H, letter);
    root.append(pg);
  };

  drawPanel(d.left, padL, leftW, 'a', 'left');
  drawPanel(d.right, padL + leftW + gap, rightW, 'b', 'right');
  return {w: W, h: H, node: root};
}

/* ==================== E0: GLOSSARY VECTOR EXPORT SHEET ==================== */
function renderE0Glossary(fig) {
  const sections = fig.data?.sections || [];
  const W = 1080;
  const padX = 24, colGap = 24;
  const colW = (W - padX * 2 - colGap) / 2;
  const root = svg('g');
  let y = 26;

  for (const sec of sections) {
    root.append(
      vtext(sec.title || '', {x: padX, y, 'font-size': 12.5, 'font-weight': 700, fill: INK}),
      svg('line', {x1: padX, y1: y + 6, x2: W - padX, y2: y + 6, stroke: AXIS, 'stroke-width': 0.9})
    );
    y += 22;
    const items = sec.items || [];
    for (let i = 0; i < items.length; i += 2) {
      const pair = [items[i], items[i + 1]].filter(Boolean);
      let rowH = 38;
      pair.forEach((it, ci) => {
        const ox = padX + ci * (colW + colGap);
        const head = it.cn ? `${it.term}（${it.cn}）` : it.term;
        const badge = it.badge ? ` [${it.badge}]` : '';
        root.append(vtext(head + badge, {x: ox, y, 'font-size': 9.8, 'font-weight': 700, fill: INK}));
        const desc = String(it.desc || '');
        const maxChars = 44;
        const line1 = desc.slice(0, maxChars);
        const line2 = desc.length > maxChars ? desc.slice(maxChars, maxChars * 2) + (desc.length > maxChars * 2 ? '…' : '') : '';
        root.append(vtext(line1, {x: ox, y: y + 14, 'font-size': 8.6, fill: INK2}));
        if (line2) {
          root.append(vtext(line2, {x: ox, y: y + 26, 'font-size': 8.6, fill: INK2}));
          rowH = Math.max(rowH, 44);
        }
      });
      y += rowH;
    }
    y += 10;
  }
  return {w: W, h: Math.max(320, y + 12), node: root};
}

/* ==================== E0-TABLE: MASTER SUMMARY BOOKTABS SVG EXPORT ==================== */
function renderE0Table(fig, opts = {}) {
  const tables = fig.data?.tables || [];
  const reqId = opts.viewKey || opts.orderKey || fig.data?.defaultTable;
  const tbl = tables.find(t => t.id === reqId) || tables[0];
  const root = svg('g');
  if (!tbl) {
    root.append(vtext('Empty summary table', {x: 24, y: 40, 'font-size': 12, fill: INK}));
    return {w: 1080, h: 120, node: root};
  }

  const cols = tbl.columns || [];
  const rows = tbl.rows || [];
  const colGroups = tbl.colGroups || [];
  const W = 1160;
  const padX = 20;
  const innerW = W - padX * 2;
  const weights = cols.map(c => Number(c.weight) || (c.align === 'left' ? 1.7 : 1.0));
  const sumW = weights.reduce((a, b) => a + b, 0) || 1;
  const colX = [];
  const colW = weights.map(w => (w / sumW) * innerW);
  let cx = padX;
  for (let i = 0; i < cols.length; i++) {
    colX.push(cx);
    cx += colW[i];
  }

  let y = 26;
  root.append(vtext(tbl.title || fig.title || '', {x: padX, y, 'font-size': 13, 'font-weight': 700, fill: INK}));
  if (tbl.subtitle) {
    y += 16;
    root.append(vtext(tbl.subtitle, {x: padX, y, 'font-size': 9.4, fill: MUTED}));
  }
  y += 12;

  // Top booktabs rule
  root.append(svg('line', {x1: padX, y1: y, x2: W - padX, y2: y, stroke: AXIS, 'stroke-width': 1.5}));
  y += 4;

  // Optional super-header column groups
  if (colGroups.length) {
    let idx = 0;
    const gy = y + 13;
    for (const grp of colGroups) {
      const span = Math.max(1, Number(grp.span) || 1);
      const x0 = colX[idx] ?? padX;
      const x1 = (idx + span < cols.length ? colX[idx + span] : W - padX);
      if (grp.label) {
        root.append(vtext(grp.label, {
          x: (x0 + x1) / 2, y: gy,
          'font-size': 9.2, 'font-weight': 700, 'text-anchor': 'middle', fill: grp.color || INK,
        }));
        root.append(svg('line', {
          x1: x0 + 4, y1: y + 18, x2: x1 - 4, y2: y + 18,
          stroke: '#B5B5B5', 'stroke-width': 0.75,
        }));
      }
      idx += span;
    }
    y += 22;
  }

  // Column header row
  const hy = y + 14;
  cols.forEach((c, i) => {
    const isLeft = c.align === 'left';
    const isCenter = c.align === 'center';
    const tx = isLeft ? colX[i] + 5 : (isCenter ? colX[i] + colW[i] / 2 : colX[i] + colW[i] - 5);
    const anchor = isLeft ? 'start' : (isCenter ? 'middle' : 'end');
    root.append(vtext(c.shortLabel || c.label || '', {
      x: tx, y: hy, 'font-size': 8.9, 'font-weight': 700, 'text-anchor': anchor, fill: INK,
    }));
  });
  y += 21;
  root.append(svg('line', {x1: padX, y1: y, x2: W - padX, y2: y, stroke: AXIS, 'stroke-width': 0.9}));

  // Compute best values for numeric columns (among non-ref rows)
  const bestMap = new Map();
  cols.forEach(c => {
    if (!c.dir) return;
    let bestVal = null;
    for (const r of rows) {
      if (r.isRef) continue;
      const num = r.sort?.[c.key];
      if (typeof num !== 'number' || !Number.isFinite(num)) continue;
      if (bestVal === null || (c.dir === 'up' ? num > bestVal : num < bestVal)) bestVal = num;
    }
    if (bestVal !== null) bestMap.set(c.key, bestVal);
  });

  const rowH = 22.5;
  rows.forEach((r, ri) => {
    if (r.dividerBefore) {
      root.append(svg('line', {x1: padX, y1: y, x2: W - padX, y2: y, stroke: '#BDBDBD', 'stroke-width': 0.75, 'stroke-dasharray': '3 2.5'}));
    }
    const bgFill = r.highlight === 'ours-v3' ? '#ECFDF5'
      : (r.highlight === 'ours-lite' ? '#EFF6FF'
        : (r.highlight === 'ours-v2' ? '#FEF2F2'
          : (r.highlight === 'warn' ? '#FFFBEB' : (ri % 2 === 1 ? '#FAFAFA' : '#FFFFFF'))));
    root.append(svg('rect', {x: padX, y, width: innerW, height: rowH, fill: bgFill}));
    if (r.highlight === 'ours-v3' || r.highlight === 'ours-v2' || r.highlight === 'ours-lite') {
      const barColor = r.highlight === 'ours-v3' ? '#0F766E' : (r.highlight === 'ours-lite' ? '#2563EB' : '#C0392B');
      root.append(svg('rect', {x: padX, y, width: 3, height: rowH, fill: barColor}));
    }
    const ty = y + 14.5;
    cols.forEach((c, ci) => {
      const val = r.cells?.[c.key] ?? '—';
      const isLeft = c.align === 'left';
      const isCenter = c.align === 'center';
      const tx = isLeft ? colX[ci] + (ci === 0 ? 7 : 5) : (isCenter ? colX[ci] + colW[ci] / 2 : colX[ci] + colW[ci] - 5);
      const anchor = isLeft ? 'start' : (isCenter ? 'middle' : 'end');
      const num = r.sort?.[c.key];
      const isBest = !r.isRef && bestMap.has(c.key) && typeof num === 'number' && Math.abs(num - bestMap.get(c.key)) < 1e-6;
      const isBold = isBest || (ci === 0 && (r.highlight === 'ours-v3' || r.highlight === 'ours-v2' || r.highlight === 'ours-lite'));
      const fill = isBest ? '#0F766E'
        : (ci === 0 && r.highlight === 'ours-v3' ? '#0F766E'
          : (ci === 0 && r.highlight === 'ours-v2' ? '#B91C1C'
            : (ci === 0 && r.highlight === 'ours-lite' ? '#1D4ED8' : (r.isRef ? MUTED : INK2))));
      root.append(vtext(String(val), {
        x: tx, y: ty, 'font-size': 8.6, 'font-weight': isBold ? 700 : 400, 'text-anchor': anchor, fill,
      }));
    });
    y += rowH;
  });

  // Bottom booktabs rule
  root.append(svg('line', {x1: padX, y1: y, x2: W - padX, y2: y, stroke: AXIS, 'stroke-width': 1.5}));
  y += 14;
  if (tbl.footnote) {
    const fn = String(tbl.footnote);
    const chunk = 118;
    for (let i = 0; i < fn.length; i += chunk) {
      root.append(vtext(fn.slice(i, i + chunk), {x: padX, y, 'font-size': 8.2, fill: MUTED}));
      y += 12;
    }
  }
  return {w: W, h: Math.max(240, y + 10), node: root};
}

/* ==================== PUBLIC DISPATCHER & VECTOR EXPORT ==================== */
export function renderExperimentFigure(fig, opts = {}) {
  if (fig.kind === 'e0-glossary') return renderE0Glossary(fig);
  if (fig.kind === 'e0-table') return renderE0Table(fig, opts);
  if (fig.kind === 'e1-trajectory') return renderE1Trajectory(fig, opts);
  if (fig.kind === 'e2-tradeoff') return renderE2Tradeoff(fig, opts);
  if (fig.kind === 'e3-forgetting') return renderE3Forgetting(fig, opts);
  if (fig.kind === 'e4-mechanism') return renderE4Mechanism(fig, opts);
  const g = svg('g');
  g.append(vtext(`Unsupported chart kind: ${fig.kind}`, {x: 40, y: 60, 'font-size': 13, fill: INK}));
  return {w: 800, h: 160, node: g};
}

export function exportChartSvg(fig, {includeHeader = false, viewKey, orderKey} = {}) {
  const vk = viewKey || orderKey;
  const rendered = renderExperimentFigure(fig, {viewKey: vk, orderKey: vk});
  const pad = 20;
  const headH = includeHeader ? 54 : 0;
  const totalW = rendered.w + pad * 2;
  const totalH = rendered.h + pad * 2 + headH;

  const out = svg('svg', {
    xmlns: 'http://www.w3.org/2000/svg',
    width: totalW,
    height: totalH,
    viewBox: `0 0 ${totalW} ${totalH}`,
  });
  out.append(svg('rect', {x: 0, y: 0, width: totalW, height: totalH, fill: '#FFFFFF'}));
  if (includeHeader) {
    out.append(
      vtext(`${fig.tag ? fig.tag + '  ·  ' : ''}${fig.title}`, {x: pad + 4, y: pad + 18, 'font-size': 13.5, 'font-weight': 700, fill: INK}),
      vtext(fig.subtitle || '', {x: pad + 4, y: pad + 36, 'font-size': 10.2, fill: MUTED})
    );
  }
  const wrap = svg('g', {transform: `translate(${pad} ${pad + headH})`});
  wrap.append(rendered.node);
  out.append(wrap);
  return '<?xml version="1.0" encoding="UTF-8"?>\n' + new XMLSerializer().serializeToString(out);
}

export async function exportChartPngBlob(fig, {includeHeader = false, scale = 3, viewKey, orderKey} = {}) {
  const markup = exportChartSvg(fig, {includeHeader, viewKey, orderKey});
  const blob = new Blob([markup], {type: 'image/svg+xml;charset=utf-8'});
  const url = URL.createObjectURL(blob);
  try {
    const img = new Image();
    await new Promise((resolve, reject) => {
      img.onload = resolve;
      img.onerror = () => reject(new Error('SVG 转 PNG 渲染失败'));
      img.src = url;
    });
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(img.width * scale);
    canvas.height = Math.round(img.height * scale);
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.scale(scale, scale);
    ctx.drawImage(img, 0, 0);
    return await new Promise((resolve, reject) => {
      canvas.toBlob(b => (b ? resolve(b) : reject(new Error('Canvas 导出失败'))), 'image/png');
    });
  } finally {
    URL.revokeObjectURL(url);
  }
}
