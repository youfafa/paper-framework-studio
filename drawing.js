import {svg} from './icons.js';

/* Strict Academic Paper Typography: Arial primary + Times/Cambria italic for math */
export const FONT = 'Arial, "Helvetica Neue", "PingFang SC", "Microsoft YaHei", sans-serif';
export const MATH = '"Times New Roman", "Cambria Math", Georgia, serif';

/* Clean Top-Venue Academic Color Palette (inspired by JitRL / DualNet / FA-LoRA / SLoRA) */
export const colors = {
  blue:    {name:'学术蓝', fill:'#E8F1FC', stroke:'#2563EB', ink:'#1E40AF', zone:'#EDF4FD', zoneStroke:'#93B8EA'},
  orange:  {name:'暖杏橙', fill:'#FFF1E0', stroke:'#D97706', ink:'#9A4A06', zone:'#FEF2E6', zoneStroke:'#E8B684'},
  teal:    {name:'青绿',   fill:'#E6F6F3', stroke:'#0D9488', ink:'#0F655E', zone:'#EDF8F6', zoneStroke:'#8ACBC2'},
  green:   {name:'森绿',   fill:'#E8F6EE', stroke:'#16A34A', ink:'#166534', zone:'#EEF8F2', zoneStroke:'#8CCBA4'},
  purple:  {name:'靛紫',   fill:'#F1EDFD', stroke:'#6D4BC4', ink:'#4C2FA0', zone:'#F4F1FC', zoneStroke:'#B8A8E4'},
  red:     {name:'绛红',   fill:'#FDECEE', stroke:'#DC2626', ink:'#991B1B', zone:'#FDF0F2', zoneStroke:'#E5A3AA'},
  slate:   {name:'中性灰', fill:'#F3F4F6', stroke:'#374151', ink:'#111827', zone:'#F7F8FA', zoneStroke:'#CBD5E1'},
};

const COLOR_ALIAS = {
  navy: 'blue', amber: 'orange', crimson: 'red', rose: 'red',
  indigo: 'purple', forest: 'green', gray: 'slate',
};
export const resolveColorKey = key => COLOR_ALIAS[key] || (colors[key] ? key : 'blue');

export const shapes = {
  box:              '简洁学术方框',
  doc:              '文档/数据输入图标',
  db:               '数据库/记忆圆柱',
  trapezoid:        '编码器/适配器梯形',
  modules:          '并行模块/专家阵列',
  'network-nispa':  '稀疏网络骨干（S / Sc / P）',
  'network-rewire': '恒密度重布线（Drop + Grow）',
  'network-freeze': '固化冻结 + 可塑重置',
  heads:            '多头分类输出银行',
  vector:           '列向量输出 [p₁…pₜ]ᵀ',
  cosine:           '余弦退火曲线 τ_p',
  op:               '行内数学算子圆（⊕ / ⊗ / L）',
  decision:         '菱形条件判断网关',
  formula:          '简洁公式标注',
  note:             '便签注释',
};

export const types = {
  source:   ['输入数据', 'blue'],
  process:  ['处理环节', 'slate'],
  encoder:  ['编码骨干', 'blue'],
  module:   ['核心模块', 'blue'],
  output:   ['输出头/预测', 'green'],
  memory:   ['回放记忆', 'purple'],
  activity: ['稀疏回路', 'teal'],
  control:  ['写入/门控', 'orange'],
  loss:     ['损失信号', 'red'],
  router:   ['路由门控', 'purple'],
  decision: ['条件判断', 'orange'],
  network:  ['稀疏网络', 'teal'],
  rewire:   ['连接重布线', 'orange'],
  freeze:   ['固化重置', 'teal'],
  schedule: ['退火筛选', 'blue'],
  summary:  ['注记', 'slate'],
  note:     ['便签', 'orange'],
};

/* Bold, unmistakable, high-contrast academic paper arrows (unified large open V-chevron) */
export const edgeKinds = {
  flow:     {name:'前向主流程',     color:'#111827', dash:'',        width:2.35},
  signal:   {name:'训练 / 回放信号', color:'#1D4ED8', dash:'7 4.5',   width:2.2},
  control:  {name:'写入 / 门控控制', color:'#C2410C', dash:'8 4 2 4', width:2.25},
  feedback: {name:'剪枝 / 停止回滚', color:'#B91C1C', dash:'6 4',     width:2.25},
  grow:     {name:'迭代 / 生长 / 更新', color:'#15803D', dash:'',      width:2.35},
  dashed:   {name:'虚线数据传递',   color:'#111827', dash:'6 4',     width:2.2},
};

export const colorOf = node => {
  const fallback = types[node.type]?.[1] || 'blue';
  return colors[resolveColorKey(node.color || fallback)];
};

const MATH_TOKEN_RE = /_(\{([^}]+)\}|([A-Za-z0-9+\-−]+))|\^(\{([^}]+)\}|([A-Za-z0-9+\-−⊤]+))/g;

export function parseMathRuns(value) {
  const str = String(value || '');
  if (!str.includes('_') && !str.includes('^')) return [{kind:'norm', text:str}];
  const runs = [];
  let last = 0, m;
  MATH_TOKEN_RE.lastIndex = 0;
  while ((m = MATH_TOKEN_RE.exec(str)) !== null) {
    if (m.index > last) runs.push({kind:'norm', text:str.slice(last, m.index)});
    if (m[0][0] === '_') runs.push({kind:'sub', text:m[2] ?? m[3]});
    else runs.push({kind:'sup', text:m[5] ?? m[6]});
    last = MATH_TOKEN_RE.lastIndex;
  }
  if (last < str.length) runs.push({kind:'norm', text:str.slice(last)});
  return runs;
}

const ctx = document.createElement('canvas').getContext('2d');
function widthOf(value, size, weight = 400, family = FONT, italic = false) {
  let total = 0;
  for (const r of parseMathRuns(value)) {
    const s = r.kind === 'norm' ? size : size * 0.72;
    const it = r.kind === 'norm' ? italic : (r.kind === 'sub' && r.text.length === 1 && /^[A-Za-z]$/.test(r.text) ? italic : false);
    ctx.font = `${it ? 'italic ' : ''}${weight} ${s}px ${family}`;
    total += ctx.measureText(r.text).width;
  }
  return total;
}

function wrap(value, maxW, size, weight = 400, family = FONT) {
  const lines = [];
  for (const para of (value || '').split('\n')) {
    let line = '';
    for (const token of para.match(/[A-Za-z0-9_.%/+-]+|[^\S\n]+|[^\s]/gu) || []) {
      if (line && widthOf(line + token, size, weight, family) > maxW) {
        lines.push(line.trimEnd());
        line = '';
      }
      for (const ch of token) {
        if (!line && !ch.trim()) continue;
        if (line && widthOf(line + ch, size, weight, family) > maxW) {
          lines.push(line.trimEnd());
          line = '';
        }
        line += ch;
      }
    }
    lines.push(line.trimEnd());
  }
  return lines.filter(Boolean);
}

function vtext(value, attrs = {}) {
  const node = svg('text', {'font-family': FONT, fill: '#111827', ...attrs});
  const runs = parseMathRuns(value);
  if (runs.length === 1 && runs[0].kind === 'norm') {
    node.textContent = runs[0].text;
    return node;
  }
  const baseSize = Number(attrs['font-size']) || 12;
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

/* ==================== CRISP STATE BADGES (Snowflake ❄ / Flame 🔥) ==================== */
function drawStateBadge(state, cx, cy) {
  const g = svg('g', {transform: `translate(${cx} ${cy})`});
  if (state === 'frozen') {
    const pw = 50, ph = 17;
    g.append(
      svg('rect', {x:-pw / 2, y:-ph / 2, width:pw, height:ph, rx:ph / 2, fill:'#EFF6FF', stroke:'#3B82F6', 'stroke-width':1.1}),
      svg('path', {
        transform:'translate(-16 0) scale(0.74)',
        d:'M0 -6.2V6.2 M-5.4 -3.1L5.4 3.1 M-5.4 3.1L5.4 -3.1 M-1.6 -4.5L0 -3L1.6 -4.5 M-1.6 4.5L0 3L1.6 4.5 M-4.6 -0.8L-2.7 -1.6L-3.2 -3.4 M4.6 0.8L2.7 1.6L3.2 3.4 M-4.6 0.8L-2.7 1.6L-3.2 3.4 M4.6 -0.8L2.7 -1.6L3.2 -3.4',
        stroke:'#2563EB', 'stroke-width':1.6, 'stroke-linecap':'round', fill:'none',
      }),
      vtext('Frozen', {x:5.5, y:3.1, 'font-size':8.6, 'font-weight':700, fill:'#1D4ED8', 'text-anchor':'middle'})
    );
  } else if (state === 'trainable') {
    const pw = 44, ph = 17;
    g.append(
      svg('rect', {x:-pw / 2, y:-ph / 2, width:pw, height:ph, rx:ph / 2, fill:'#FFF7ED', stroke:'#EA580C', 'stroke-width':1.1}),
      svg('path', {
        transform:'translate(-13.5 0) scale(0.74)',
        d:'M0.5 -6.5 C2.8 -3.5 5 -1.4 5 1.7 C5 4.5 2.8 6.4 0 6.4 C-2.8 6.4 -5 4.5 -5 1.7 C-5 -0.4 -3.8 -2.1 -2.3 -3.3 C-2.5 -1.6 -1.6 -0.7 -1 -0.6 C-1.8 -2.7 -0.9 -5 0.5 -6.5 Z',
        fill:'#F97316', stroke:'#C2410C', 'stroke-width':0.8,
      }),
      svg('path', {
        transform:'translate(-13.5 0) scale(0.74)',
        d:'M0.2 -1 C1.5 0.5 2.2 1.6 2.2 3 C2.2 4.3 1.2 5.2 0 5.2 C-1.2 5.2 -2.2 4.3 -2.2 3 C-2.2 1.8 -1.2 0.5 0.2 -1 Z',
        fill:'#FDE047',
      }),
      vtext('Train', {x:5.5, y:3.1, 'font-size':8.6, 'font-weight':700, fill:'#C2410C', 'text-anchor':'middle'})
    );
  }
  return g;
}

/* ==================== CRISP NUMBERED STEP CIRCLE (1, 2, 3...) ==================== */
function drawStepPill(stepText, x, y, bg = '#111827') {
  const g = svg('g', {transform: `translate(${x} ${y})`});
  const isShort = stepText.length <= 2;
  if (isShort) {
    g.append(
      svg('circle', {cx:0, cy:0, r:9.5, fill:bg, stroke:'#FFFFFF', 'stroke-width':1.5}),
      vtext(stepText, {x:0, y:3.6, 'font-size':10.5, 'font-weight':700, fill:'#FFFFFF', 'text-anchor':'middle'})
    );
  } else {
    const pw = Math.max(22, Math.ceil(widthOf(stepText, 10, 700)) + 10);
    g.append(
      svg('rect', {x:-pw / 2, y:-9, width:pw, height:18, rx:9, fill:bg, stroke:'#FFFFFF', 'stroke-width':1.4}),
      vtext(stepText, {x:0, y:3.5, 'font-size':10, 'font-weight':700, fill:'#FFFFFF', 'text-anchor':'middle'})
    );
  }
  return g;
}

/* ==================== BOX METRICS PER SHAPE ==================== */
function boxOf(node) {
  const shape = node.shape || 'box';
  let w = node.w ?? 156;
  let h = node.h ?? 72;

  if (!node.h) {
    const hasSub = Boolean(node.sub);
    if (shape === 'doc') { w = node.w ?? 102; h = hasSub ? 94 : 80; }
    else if (shape === 'db') { w = node.w ?? 116; h = hasSub ? 96 : 82; }
    else if (shape === 'op') { w = node.w ?? 42; h = w; }
    else if (shape === 'decision') { w = node.w ?? 176; h = 86; }
    else if (shape === 'vector') { w = node.w ?? 96; h = hasSub ? 108 : 94; }
    else if (shape === 'heads') { w = node.w ?? 176; h = hasSub ? 96 : 82; }
    else if (shape === 'modules') { w = node.w ?? 204; h = hasSub ? 104 : 90; }
    else if (shape === 'network-nispa') { w = node.w ?? 208; h = hasSub ? 150 : 136; }
    else if (shape === 'network-rewire') { w = node.w ?? 274; h = hasSub ? 130 : 114; }
    else if (shape === 'network-freeze') { w = node.w ?? 220; h = hasSub ? 110 : 96; }
    else if (shape === 'cosine') { w = node.w ?? 196; h = hasSub ? 108 : 96; }
    else if (shape === 'trapezoid') { w = node.w ?? 136; h = 80; }
    else if (shape === 'formula') { w = node.w ?? 180; h = 44; }
    else {
      const tLines = wrap(node.title || 'Module', w - 22, 13.5, 700);
      const sLines = node.sub ? wrap(node.sub, w - 22, 11.2, 400) : [];
      const mH = node.math ? 19 : 0;
      h = Math.max(54, 18 + tLines.length * 17 + sLines.length * 14.5 + mH + 8);
    }
  }
  return {x: node.x, y: node.y, w, h: Math.round(h), shape, node};
}

function extent(items) {
  if (!items.length) return {x:0, y:0, w:640, h:340};
  const x = Math.min(...items.map(v => v.x));
  const y = Math.min(...items.map(v => v.y));
  return {
    x, y,
    w: Math.max(...items.map(v => v.x + (v.w || 0))) - x,
    h: Math.max(...items.map(v => v.y + (v.h || 0))) - y,
  };
}

/* ==================== ORTHOGONAL / WAYPOINT ROUTER ==================== */
const dirs = {left:[-1,0], right:[1,0], top:[0,-1], bottom:[0,1]};
const same = (a, b) => Math.abs(a.x - b.x) < 0.5 && Math.abs(a.y - b.y) < 0.5;
const manhattan = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
const segLen = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

function port(box, side, at = 0.5) {
  const [dx, dy] = dirs[side];
  return {
    x: box.x + box.w * (dx ? (1 + dx) / 2 : at),
    y: box.y + box.h * (dy ? (1 + dy) / 2 : at),
  };
}
function offset(p, side, dist) {
  return {x: p.x + dirs[side][0] * dist, y: p.y + dirs[side][1] * dist};
}
function simplify(raw) {
  const pts = [];
  for (const p of raw) {
    const b = pts.at(-1), a = pts.at(-2);
    if (b && same(b, p)) continue;
    if (a && (
      (Math.abs(a.x - b.x) < 0.5 && Math.abs(b.x - p.x) < 0.5 && (b.y - a.y) * (p.y - b.y) >= 0) ||
      (Math.abs(a.y - b.y) < 0.5 && Math.abs(b.y - p.y) < 0.5 && (b.x - a.x) * (p.x - b.x) >= 0)
    )) pts.pop();
    pts.push(p);
  }
  return pts;
}
function hitsBox(a, b, box) {
  const pad = 6;
  if (Math.abs(a.x - b.x) < 0.5) {
    return a.x > box.x - pad && a.x < box.x + box.w + pad &&
      Math.min(a.y, b.y) < box.y + box.h + pad && Math.max(a.y, b.y) > box.y - pad;
  }
  return a.y > box.y - pad && a.y < box.y + box.h + pad &&
    Math.min(a.x, b.x) < box.x + box.w + pad && Math.max(a.x, b.x) > box.x - pad;
}

function route(edge, source, target, boxes, used) {
  const dx = target.x + target.w / 2 - source.x - source.w / 2;
  const dy = target.y + target.h / 2 - source.y - source.h / 2;
  const horiz = Math.abs(dx) / (source.w + target.w) >= Math.abs(dy) / (source.h + target.h);
  const autoOut = horiz ? (dx >= 0 ? 'right' : 'left') : (dy >= 0 ? 'bottom' : 'top');
  const autoIn = {right:'left', left:'right', top:'bottom', bottom:'top'}[autoOut];
  const out = dirs[edge.out] ? edge.out : autoOut;
  const into = dirs[edge.in] ? edge.in : autoIn;
  const start = offset(port(source, out, edge.fromAt ?? 0.5), out, 2);
  const end = offset(port(target, into, edge.toAt ?? 0.5), into, 5);

  if (Array.isArray(edge.waypoints) && edge.waypoints.length) {
    return simplify([start, ...edge.waypoints.map(([x, y]) => ({x, y})), end]);
  }

  const s = offset(start, out, 14), t = offset(end, into, 14);
  const candidates = [[s, {x:t.x, y:s.y}, t], [s, {x:s.x, y:t.y}, t]];
  const xs = new Set([(s.x + t.x) / 2]), ys = new Set([(s.y + t.y) / 2]);
  for (const b of boxes) {
    xs.add(b.x - 18); xs.add(b.x + b.w + 18);
    ys.add(b.y - 18); ys.add(b.y + b.h + 18);
  }
  for (const x of xs) candidates.push([s, {x, y:s.y}, {x, y:t.y}, t]);
  for (const y of ys) candidates.push([s, {x:s.x, y}, {x:t.x, y}, t]);

  let best, cost = Infinity;
  for (const raw of candidates) {
    const inner = simplify(raw), full = simplify([start, ...inner, end]);
    let score = full.length * 10;
    for (let i = 1; i < inner.length; i++) {
      const a = inner[i - 1], b = inner[i];
      score += manhattan(a, b);
      if (score >= cost) break;
      for (const ob of boxes) if (hitsBox(a, b, ob)) score += 100000;
      for (const [u, v] of used) {
        const sx = Math.abs(a.x - b.x) < 0.5 && Math.abs(a.x - u.x) < 0.5 && Math.abs(a.x - v.x) < 0.5;
        const sy = Math.abs(a.y - b.y) < 0.5 && Math.abs(a.y - u.y) < 0.5 && Math.abs(a.y - v.y) < 0.5;
        if (sx || sy) {
          const k = sx ? 'y' : 'x';
          score += Math.max(0, Math.min(Math.max(a[k], b[k]), Math.max(u[k], v[k])) - Math.max(Math.min(a[k], b[k]), Math.min(u[k], v[k]))) * 1.4;
        }
      }
    }
    if (score < cost) { cost = score; best = full; }
  }
  return best;
}

function roundedPath(points) {
  let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  for (let i = 1; i < points.length - 1; i++) {
    const a = points[i - 1], b = points[i], c = points[i + 1];
    const l1 = segLen(a, b), l2 = segLen(b, c);
    if (l1 < 1 || l2 < 1) { d += ` L ${b.x.toFixed(1)} ${b.y.toFixed(1)}`; continue; }
    const r = Math.min(5.5, l1 / 2, l2 / 2);
    const u = {x: b.x + (a.x - b.x) * r / l1, y: b.y + (a.y - b.y) * r / l1};
    const v = {x: b.x + (c.x - b.x) * r / l2, y: b.y + (c.y - b.y) * r / l2};
    d += ` L ${u.x.toFixed(1)} ${u.y.toFixed(1)} Q ${b.x.toFixed(1)} ${b.y.toFixed(1)} ${v.x.toFixed(1)} ${v.y.toFixed(1)}`;
  }
  const last = points.at(-1);
  return d + ` L ${last.x.toFixed(1)} ${last.y.toFixed(1)}`;
}

function edgeDisplayText(edge) {
  const step = edge.step ? `${edge.step}. ` : '';
  return (step + (edge.label || '')).trim();
}

function labelBox(edge, points, obstacles) {
  const step = (edge.step || '').trim();
  const labelText = (edge.label || '').trim();
  if (!step && !labelText) return null;
  const badgeW = step ? (step.length <= 2 ? 20 : Math.ceil(widthOf(step, 10, 700)) + 10) : 0;
  const textW = labelText ? Math.ceil(widthOf(labelText, 12, 700, FONT, true)) : 0;
  const w = Math.max(24, badgeW + (step && labelText ? 6 : 0) + textW + 12);
  const h = 22;
  if (Array.isArray(edge.labelPos) && edge.labelPos.length === 2) {
    return {x: edge.labelPos[0] - w / 2, y: edge.labelPos[1] - h / 2, w, h, step, text: labelText, badgeW};
  }
  let result, best = Infinity;
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1], b = points[i], dist = segLen(a, b);
    if (dist < 14) continue;
    for (const f of [0.5, 0.35, 0.65]) {
      const cx = a.x + (b.x - a.x) * f;
      const cy = a.y + (b.y - a.y) * f;
      // Prefer placing horizontal arrow labels slightly ABOVE the arrow (classic paper look!)
      const isHoriz = Math.abs(a.y - b.y) < 1;
      const x = cx - w / 2;
      const y = isHoriz ? cy - h - 5 : cy - h / 2;
      const hit = obstacles.filter(o => x < o.x + o.w + 3 && x + w > o.x - 3 && y < o.y + o.h + 3 && y + h > o.y - 3).length;
      const score = hit * 100000 - Math.min(dist, 500) / 3 + Math.abs(0.5 - f) * 16;
      if (score < best) { best = score; result = {x, y, w, h, step, text: labelText, badgeW}; }
    }
  }
  if (!result) {
    const a = points[0], b = points.at(-1);
    result = {x: (a.x + b.x) / 2 - w / 2, y: (a.y + b.y) / 2 - h / 2, w, h, step, text: labelText, badgeW};
  }
  return result;
}

export function boardLegend(board) {
  if (Array.isArray(board.legend) && board.legend.length) return board.legend;
  const present = new Set(board.edges.map(e => e.kind || 'flow'));
  return Object.entries(edgeKinds)
    .filter(([k]) => present.size ? present.has(k) : ['flow', 'signal', 'control'].includes(k))
    .map(([kind, meta]) => ({kind, label: meta.name}));
}

export function layout(board) {
  const boxes = board.nodes.map(boxOf);
  const byId = new Map(boxes.map(b => [b.node.id, b]));
  const groups = (board.groups || []).map(g => ({
    id: g.id, title: g.title, subtitle: g.subtitle || '',
    color: resolveColorKey(g.color || 'blue'),
    style: g.style || 'tint',
    labelPos: g.labelPos || 'bottom-left',
    x: g.x, y: g.y, w: g.w, h: g.h, raw: g,
  }));

  const used = [], labels = [], links = [];
  for (const edge of board.edges) {
    const src = byId.get(edge.from), dst = byId.get(edge.to);
    if (!src || !dst) continue;
    const points = route(edge, src, dst, boxes, used);
    for (let i = 1; i < points.length; i++) used.push([points[i - 1], points[i]]);
    const label = labelBox(edge, points, [...boxes, ...labels]);
    if (label) labels.push(label);
    links.push({edge, points, label});
  }

  const allGeoms = [
    ...groups,
    ...boxes,
    ...labels,
    ...links.flatMap(v => v.points.map(p => ({x: p.x - 8, y: p.y - 8, w: 16, h: 16}))),
  ];
  return {boxes, byId, groups, links, bounds: extent(allGeoms)};
}

/* ==================== MARKERS (UNIFIED LARGE OPEN V-CHEVRON ARROWHEADS) ==================== */
function makeDefs(prefix) {
  const defs = svg('defs');
  const map = {
    ...Object.fromEntries(Object.entries(edgeKinds).map(([k, v]) => [k, v.color])),
    selected: '#2563EB',
  };
  for (const [kind, color] of Object.entries(map)) {
    const marker = svg('marker', {
      id:`${prefix}-${kind}`, viewBox:'0 0 18 18', refX:14.4, refY:9,
      markerWidth:18, markerHeight:18, orient:'auto', markerUnits:'userSpaceOnUse',
    });
    marker.append(svg('path', {
      d:'M2.5 2.5 L15.5 9 L2.5 15.5',
      fill:'none', stroke:color, 'stroke-width':2.35,
      'stroke-linecap':'round', 'stroke-linejoin':'round',
    }));
    defs.append(marker);
  }
  return defs;
}

/* ==================== BESPOKE PAPER SCHEMATIC SHAPES ==================== */
function drawNode(box, selected, interactive) {
  const {node:n, x, y, w, h, shape} = box;
  const c = colorOf(n);
  const g = svg('g', {
    transform: `translate(${x} ${y})`,
    ...(interactive ? {'data-node': n.id, class: 'diagram-node'} : {}),
  });
  const tip = svg('title');
  tip.textContent = `${n.title}${n.sub ? ' — ' + n.sub : ''}（点击查看详解）`;
  g.append(tip);
  if (interactive) {
    // Full bounding hitbox so clicking any icon / label area selects cleanly
    g.append(svg('rect', {x:-3, y:-3, width:w + 6, height:h + 6, rx:8, fill:'transparent'}));
  }

  // Subtle selection halo
  if (selected) {
    g.append(svg('rect', {
      x:-6, y:-6, width:w + 12, height:h + 12, rx:10,
      fill:'rgba(37,99,235,0.06)', stroke:'#2563EB', 'stroke-width':1.8, 'stroke-dasharray':'5 3',
    }));
  }

  /* 1. DOCUMENT / DATA FILE ICON (clean paper graphic, no card box!) */
  if (shape === 'doc') {
    const cx = w / 2, dw = 42, dh = 50, dx = cx - dw / 2, dy = 4;
    const strokeCol = n.color === 'slate' ? '#334155' : '#1E3A8A';
    g.append(
      svg('path', {
        d:`M${dx} ${dy + 4} Q${dx} ${dy} ${dx + 4} ${dy} H${dx + dw - 12} L${dx + dw} ${dy + 12} V${dy + dh - 4} Q${dx + dw} ${dy + dh} ${dx + dw - 4} ${dy + dh} H${dx + 4} Q${dx} ${dy + dh} ${dx} ${dy + dh - 4} Z`,
        fill:'#FFFFFF', stroke:strokeCol, 'stroke-width':1.65,
      }),
      svg('path', {d:`M${dx + dw - 12} ${dy} V${dy + 12} H${dx + dw}`, fill:'#E2E8F0', stroke:strokeCol, 'stroke-width':1.35, 'stroke-linejoin':'round'}),
      svg('path', {d:`M${dx + 8} ${dy + 19} h16 M${dx + 8} ${dy + 26} h24 M${dx + 8} ${dy + 33} h19 M${dx + 8} ${dy + 40} h14`, stroke:'#64748B', 'stroke-width':1.7, 'stroke-linecap':'round'}),
      svg('circle', {cx:dx + dw - 2, cy:dy + dh - 5, r:9.5, fill:'#2563EB', stroke:'#FFFFFF', 'stroke-width':1.8}),
      svg('path', {d:`M${dx + dw - 2} ${dy + dh - 10} L${dx + dw + 2.3} ${dy + dh - 5} L${dx + dw - 2} ${dy + dh} L${dx + dw - 6.3} ${dy + dh - 5} Z`, fill:'#FFFFFF'}),
      vtext(n.title, {x:cx, y:dy + dh + 19, 'font-size':13, 'font-weight':700, 'text-anchor':'middle'})
    );
    if (n.sub) g.append(vtext(n.sub, {x:cx, y:dy + dh + 33, 'font-size':10.8, 'font-style':'italic', fill:'#4B5563', 'text-anchor':'middle'}));
  }

  /* 2. DATABASE / MEMORY CYLINDER ICON (clean 3D cylinder, no card box!) */
  else if (shape === 'db') {
    const cx = w / 2, cw = 54, rx = cw / 2, ry = 8.5, topY = 12, bodyH = 38;
    g.append(
      svg('path', {
        d:`M${cx - rx} ${topY} V${topY + bodyH} A${rx} ${ry} 0 0 0 ${cx + rx} ${topY + bodyH} V${topY} Z`,
        fill:c.fill, stroke:c.stroke, 'stroke-width':1.65,
      }),
      svg('path', {
        d:`M${cx - rx} ${topY + bodyH * 0.5} A${rx} ${ry * 0.85} 0 0 0 ${cx + rx} ${topY + bodyH * 0.5}`,
        fill:'none', stroke:c.stroke, 'stroke-width':1.1, opacity:0.5,
      }),
      svg('ellipse', {cx, cy:topY, rx, ry, fill:'#FFFFFF', stroke:c.stroke, 'stroke-width':1.65}),
      vtext(n.title, {x:cx, y:topY + bodyH + 23, 'font-size':13, 'font-weight':700, 'text-anchor':'middle'})
    );
    if (n.sub) g.append(vtext(n.sub, {x:cx, y:topY + bodyH + 37, 'font-size':10.8, 'font-style':'italic', fill:'#4B5563', 'text-anchor':'middle'}));
  }

  /* 3. TRAPEZOID (Encoder / Adapter / Bottleneck — classic DualNet / LoRA shape) */
  else if (shape === 'trapezoid') {
    const inset = 11;
    const pts = `0,2 ${w},${inset + 2} ${w},${h - inset - 2} 0,${h - 2}`;
    g.append(svg('polygon', {points:pts, fill:c.fill, stroke:c.stroke, 'stroke-width':1.7, 'stroke-linejoin':'round'}));
    const lines = wrap(n.title, w - 18, 13, 700);
    const baseY = h / 2 - (lines.length - 1) * 8 - (n.sub ? 6 : 0) + 4;
    lines.forEach((l, i) => g.append(vtext(l, {x:w / 2 - 2, y:baseY + i * 16, 'font-size':13, 'font-weight':700, fill:c.ink, 'text-anchor':'middle'})));
    if (n.sub) g.append(vtext(n.sub, {x:w / 2 - 2, y:baseY + lines.length * 16 + 1, 'font-size':11, 'font-style':'italic', 'font-family':MATH, fill:'#374151', 'text-anchor':'middle'}));
  }

  /* 4. PARALLEL SHARED MODULES / EXPERTS ARRAY (4 sleek colored blocks M1..M4) */
  else if (shape === 'modules') {
    const gap = 7, pad = 9, bw = (w - pad * 2 - gap * 3) / 4, bh = 48;
    const useAccent = n.color === 'slate';
    const activeSet = useAccent ? new Set([2, 3]) : new Set([0, 1]);
    g.append(svg('rect', {x:0, y:0, width:w, height:bh + 18, rx:7, fill:'#FFFFFF', stroke:'#334155', 'stroke-width':1.55}));
    for (let i = 0; i < 4; i++) {
      const bx = pad + i * (bw + gap);
      const on = activeSet.has(i);
      const bFill = on ? (useAccent ? '#FFF1E0' : '#DBEAFE') : '#F8FAFC';
      const bStroke = on ? (useAccent ? '#C2410C' : '#2563EB') : '#94A3B8';
      const bInk = on ? (useAccent ? '#9A3412' : '#1E40AF') : '#64748B';
      g.append(
        svg('rect', {
          x:bx, y:9, width:bw, height:bh, rx:5,
          fill:bFill, stroke:bStroke, 'stroke-width': on ? 1.65 : 1.15,
          'stroke-dasharray': !on ? '3.5 2.5' : 'none',
        }),
        vtext(`M_${i + 1}`, {x:bx + bw / 2, y:31, 'font-family':MATH, 'font-size':13.5, 'font-weight':700, 'font-style':'italic', fill:bInk, 'text-anchor':'middle'}),
        vtext(on ? 'active' : 'hold', {
          x:bx + bw / 2, y:47, 'font-size':8.4, 'font-weight': on ? 700 : 500, 'font-style':'italic', fill:bInk, 'text-anchor':'middle',
        })
      );
    }
    g.append(vtext(n.title, {x:w / 2, y:bh + 35, 'font-size':13, 'font-weight':700, 'text-anchor':'middle'}));
    if (n.sub) g.append(vtext(n.sub, {x:w / 2, y:bh + 49, 'font-size':10.8, 'font-style':'italic', fill:'#4B5563', 'text-anchor':'middle'}));
  }

  /* 5. MULTI-HEAD OUTPUT BANK (h1 lock, h2 lock, ..., ht train) */
  else if (shape === 'heads') {
    const gap = 6, pad = 8, bw = (w - pad * 2 - gap * 3) / 4, bh = 44;
    const warmTrain = n.color === 'slate';
    const heads = [
      {id:'h_1', on:false}, {id:'h_2', on:false}, {id:'…', on:false, dots:true}, {id:'h_t', on:true},
    ];
    g.append(svg('rect', {x:0, y:0, width:w, height:bh + 16, rx:7, fill:'#FFFFFF', stroke:'#334155', 'stroke-width':1.55}));
    heads.forEach((hd, i) => {
      const bx = pad + i * (bw + gap);
      const fill = hd.on ? (warmTrain ? '#FFF1E0' : '#DCFCE7') : (hd.dots ? '#F8FAFC' : '#EFF6FF');
      const stroke = hd.on ? (warmTrain ? '#C2410C' : '#16A34A') : (hd.dots ? '#CBD5E1' : '#93C5FD');
      const ink = hd.on ? (warmTrain ? '#9A3412' : '#166534') : (hd.dots ? '#64748B' : '#1E40AF');
      g.append(
        svg('rect', {
          x:bx, y:8, width:bw, height:bh, rx:5,
          fill, stroke, 'stroke-width': hd.on ? 1.65 : 1.15,
        }),
        vtext(hd.id, {x:bx + bw / 2, y:30, 'font-family':MATH, 'font-size':14, 'font-weight':700, 'font-style': hd.dots ? 'normal' : 'italic', fill:ink, 'text-anchor':'middle'})
      );
      if (hd.on) {
        g.append(vtext('train', {x:bx + bw / 2, y:45, 'font-size':8.3, 'font-weight':700, 'font-style':'italic', fill: warmTrain ? '#C2410C' : '#15803D', 'text-anchor':'middle'}));
      } else if (!hd.dots) {
        g.append(vtext('lock', {x:bx + bw / 2, y:45, 'font-size':8.3, 'font-style':'italic', fill:'#2563EB', 'text-anchor':'middle'}));
      }
    });
    g.append(vtext(n.title, {x:w / 2, y:bh + 33, 'font-size':13, 'font-weight':700, 'text-anchor':'middle'}));
    if (n.sub) g.append(vtext(n.sub, {x:w / 2, y:bh + 47, 'font-size':10.8, 'font-style':'italic', fill:'#4B5563', 'text-anchor':'middle'}));
  }

  /* 6. COLUMN OUTPUT VECTOR [p1, p2, ..., pt]^T */
  else if (shape === 'vector') {
    const cx = w / 2, vw = 36, vh = 64, vx = cx - vw / 2, vy = 4;
    const activeInk = n.color === 'slate' ? '#C2410C' : '#166534';
    g.append(
      // Crisp square brackets [ ]^T
      svg('path', {d:`M${vx + 8} ${vy} H${vx} V${vy + vh} H${vx + 8}`, fill:'none', stroke:'#111827', 'stroke-width':1.8}),
      svg('path', {d:`M${vx + vw - 8} ${vy} H${vx + vw} V${vy + vh} H${vx + vw - 8}`, fill:'none', stroke:'#111827', 'stroke-width':1.8}),
      vtext('⊤', {x:vx + vw + 5.5, y:vy + 7, 'font-family':MATH, 'font-size':9.5, 'font-weight':700, fill:'#374151', 'text-anchor':'middle'}),
      vtext('p_1', {x:cx, y:vy + 16, 'font-family':MATH, 'font-size':13.5, 'font-style':'italic', 'font-weight':700, fill:'#1E40AF', 'text-anchor':'middle'}),
      vtext('p_2', {x:cx, y:vy + 32, 'font-family':MATH, 'font-size':13.5, 'font-style':'italic', 'font-weight':700, fill:'#1E40AF', 'text-anchor':'middle'}),
      vtext('⋮',  {x:cx, y:vy + 47, 'font-family':MATH, 'font-size':13, fill:'#64748B', 'text-anchor':'middle'}),
      vtext('p_t', {x:cx, y:vy + 60, 'font-family':MATH, 'font-size':13.5, 'font-style':'italic', 'font-weight':700, fill:activeInk, 'text-anchor':'middle'}),
      vtext(n.title, {x:cx, y:vy + vh + 17, 'font-size':13, 'font-weight':700, 'text-anchor':'middle'})
    );
    if (n.sub) g.append(vtext(n.sub, {x:cx, y:vy + vh + 31, 'font-size':10.5, 'font-style':'italic', fill:'#4B5563', 'text-anchor':'middle'}));
  }

  /* 7. SPARSE NETWORK BACKBONE (3-layer network + crisp S / S_c / P legend dots, unified 2+1 palette) */
  else if (shape === 'network-nispa') {
    const bh = 110;
    g.append(
      svg('rect', {x:0, y:0, width:w, height:bh, rx:7, fill:'#FFFFFF', stroke:'#334155', 'stroke-width':1.55}),
      svg('line', {x1:10, y1:82, x2:w - 10, y2:82, stroke:'#E2E8F0', 'stroke-width':1})
    );
    const cols = [w * 0.2, w * 0.5, w * 0.8];
    const rows = [20, 44, 68];
    const edges = [
      [0,0,1,0,'s'],[0,1,1,1,'c'],[0,1,1,2,'p'],[0,2,1,2,'p'],
      [1,0,2,0,'s'],[1,0,2,1,'t'],[1,1,2,1,'c'],[1,2,2,2,'p'],
    ];
    for (const [c1,r1,c2,r2,t] of edges) {
      g.append(svg('line', {
        x1:cols[c1], y1:rows[r1], x2:cols[c2], y2:rows[r2],
        stroke: t === 's' ? '#2563EB' : t === 'c' ? '#60A5FA' : t === 't' ? '#64748B' : '#D97706',
        'stroke-width': t === 's' ? 2.1 : t === 't' ? 1.2 : 1.5,
        'stroke-dasharray': t === 't' ? '3.5 2.5' : 'none',
      }));
    }
    cols.forEach((cx, ci) => rows.forEach((cy, ri) => {
      const fill = ri === 0 ? '#2563EB' : (ri === 1 && ci > 0 ? '#DBEAFE' : '#FFF1E0');
      const st = ri === 0 ? '#1E40AF' : (ri === 1 && ci > 0 ? '#2563EB' : '#C2410C');
      g.append(svg('circle', {cx, cy, r:6.2, fill, stroke:st, 'stroke-width':1.6}));
    }));
    // Clean minimal inline English dot key inside bottom of network frame
    g.append(
      svg('circle', {cx:20, cy:96, r:3.8, fill:'#2563EB', stroke:'#1E40AF', 'stroke-width':1.2}),
      vtext('S Stable', {x:28, y:99.3, 'font-size':9.2, 'font-weight':700, fill:'#1E40AF'}),
      svg('circle', {cx:82, cy:96, r:3.8, fill:'#DBEAFE', stroke:'#2563EB', 'stroke-width':1.3}),
      vtext('S_c Cand.', {x:90, y:99.3, 'font-size':9.2, 'font-weight':700, fill:'#2563EB'}),
      svg('circle', {cx:148, cy:96, r:3.8, fill:'#FFF1E0', stroke:'#C2410C', 'stroke-width':1.3}),
      vtext('P Plastic', {x:156, y:99.3, 'font-size':9.2, 'font-weight':700, fill:'#C2410C'}),
      vtext(n.title, {x:w / 2, y:bh + 18, 'font-size':13, 'font-weight':700, 'text-anchor':'middle'})
    );
    if (n.sub) g.append(vtext(n.sub, {x:w / 2, y:bh + 32, 'font-size':10.8, 'font-style':'italic', fill:'#4B5563', 'text-anchor':'middle'}));
  }

  /* 8. CONSTANT-DENSITY REWIRING SCHEMATIC (Drop P->S U Sc vs Grow P->P & S->P, unified 2+1 palette) */
  else if (shape === 'network-rewire') {
    const bh = 90, mid = w / 2;
    g.append(
      svg('rect', {x:0, y:0, width:w, height:bh, rx:7, fill:'#FFFFFF', stroke:'#C2410C', 'stroke-width':1.65}),
      svg('line', {x1:mid, y1:10, x2:mid, y2:bh - 10, stroke:'#E2E8F0', 'stroke-width':1.2, 'stroke-dasharray':'4 3'})
    );
    const ys = [33, 52, 71];
    // Left: DROP
    const lx1 = 30, lx2 = mid - 22;
    g.append(
      vtext('Drop P → S∪S_c', {x:mid / 2, y:17, 'font-size':10, 'font-weight':700, 'font-style':'italic', fill:'#B91C1C', 'text-anchor':'middle'}),
      svg('line', {x1:lx1, y1:ys[0], x2:lx2, y2:ys[0], stroke:'#2563EB', 'stroke-width':2.0}),
      svg('line', {x1:lx1, y1:ys[2], x2:lx2, y2:ys[0], stroke:'#DC2626', 'stroke-width':1.6, 'stroke-dasharray':'4 3'}),
      svg('line', {x1:lx1, y1:ys[2], x2:lx2, y2:ys[1], stroke:'#DC2626', 'stroke-width':1.6, 'stroke-dasharray':'4 3'}),
      vtext('✕', {x:(lx1 + lx2) / 2, y:50, 'font-size':11.5, 'font-weight':700, fill:'#DC2626', 'text-anchor':'middle'}),
      vtext('✕', {x:(lx1 + lx2) / 2 + 2, y:66, 'font-size':11.5, 'font-weight':700, fill:'#DC2626', 'text-anchor':'middle'}),
      svg('circle', {cx:lx1, cy:ys[0], r:5, fill:'#2563EB', stroke:'#1E40AF', 'stroke-width':1.3}),
      svg('circle', {cx:lx1, cy:ys[1], r:5, fill:'#DBEAFE', stroke:'#2563EB', 'stroke-width':1.4}),
      svg('circle', {cx:lx1, cy:ys[2], r:5, fill:'#FFF1E0', stroke:'#C2410C', 'stroke-width':1.4}),
      svg('circle', {cx:lx2, cy:ys[0], r:5, fill:'#2563EB', stroke:'#1E40AF', 'stroke-width':1.3}),
      svg('circle', {cx:lx2, cy:ys[1], r:5, fill:'#DBEAFE', stroke:'#2563EB', 'stroke-width':1.4}),
      svg('circle', {cx:lx2, cy:ys[2], r:5, fill:'#FFF1E0', stroke:'#C2410C', 'stroke-width':1.4}),
      vtext('S',   {x:lx1 - 9, y:ys[0] + 3.2, 'font-size':9, 'font-weight':700, fill:'#1E40AF', 'text-anchor':'end'}),
      vtext('S_c', {x:lx1 - 9, y:ys[1] + 3.2, 'font-size':9, 'font-weight':700, fill:'#2563EB', 'text-anchor':'end'}),
      vtext('P',   {x:lx1 - 9, y:ys[2] + 3.2, 'font-size':9, 'font-weight':700, fill:'#C2410C', 'text-anchor':'end'})
    );
    // Right: GROW
    const rx1 = mid + 22, rx2 = w - 30;
    g.append(
      vtext('Grow → P (const d)', {x:mid + mid / 2, y:17, 'font-size':10, 'font-weight':700, 'font-style':'italic', fill:'#C2410C', 'text-anchor':'middle'}),
      svg('line', {x1:rx1, y1:ys[0], x2:rx2, y2:ys[0], stroke:'#2563EB', 'stroke-width':1.7, opacity:0.5}),
      svg('line', {x1:rx1, y1:ys[0], x2:rx2, y2:ys[2], stroke:'#64748B', 'stroke-width':1.6, 'stroke-dasharray':'3.5 2.5'}),
      svg('line', {x1:rx1, y1:ys[2], x2:rx2, y2:ys[2], stroke:'#D97706', 'stroke-width':2.1}),
      vtext('S→P', {x:(rx1 + rx2) / 2 + 6, y:49, 'font-size':8.6, 'font-weight':700, fill:'#475569', stroke:'#FFFFFF', 'stroke-width':3, 'paint-order':'stroke', 'text-anchor':'middle'}),
      vtext('P→P', {x:(rx1 + rx2) / 2, y:67, 'font-size':8.6, 'font-weight':700, fill:'#B45309', stroke:'#FFFFFF', 'stroke-width':3, 'paint-order':'stroke', 'text-anchor':'middle'}),
      svg('circle', {cx:rx1, cy:ys[0], r:5, fill:'#2563EB', stroke:'#1E40AF', 'stroke-width':1.3}),
      svg('circle', {cx:rx1, cy:ys[1], r:5, fill:'#DBEAFE', stroke:'#2563EB', 'stroke-width':1.4}),
      svg('circle', {cx:rx1, cy:ys[2], r:5, fill:'#FFF1E0', stroke:'#C2410C', 'stroke-width':1.4}),
      svg('circle', {cx:rx2, cy:ys[0], r:5, fill:'#2563EB', stroke:'#1E40AF', 'stroke-width':1.3}),
      svg('circle', {cx:rx2, cy:ys[1], r:5, fill:'#DBEAFE', stroke:'#2563EB', 'stroke-width':1.4}),
      svg('circle', {cx:rx2, cy:ys[2], r:5, fill:'#FFF1E0', stroke:'#C2410C', 'stroke-width':1.4}),
      vtext('S',   {x:rx2 + 9, y:ys[0] + 3.2, 'font-size':9, 'font-weight':700, fill:'#1E40AF'}),
      vtext('S_c', {x:rx2 + 9, y:ys[1] + 3.2, 'font-size':9, 'font-weight':700, fill:'#2563EB'}),
      vtext('P',   {x:rx2 + 9, y:ys[2] + 3.2, 'font-size':9, 'font-weight':700, fill:'#C2410C'}),
      vtext(n.title, {x:w / 2, y:bh + 18, 'font-size':13, 'font-weight':700, 'text-anchor':'middle'})
    );
    if (n.sub) g.append(vtext(n.sub, {x:w / 2, y:bh + 33, 'font-size':10.8, 'font-style':'italic', fill:'#4B5563', 'text-anchor':'middle'}));
  }

  /* 9. CONSOLIDATE: FREEZE S + REINIT P (unified 2+1 palette) */
  else if (shape === 'network-freeze') {
    const bh = 72;
    g.append(svg('rect', {x:0, y:0, width:w, height:bh, rx:7, fill:'#FFFFFF', stroke:'#2563EB', 'stroke-width':1.6}));
    const x1 = 30, x2 = w - 30, ys = [20, 38, 56];
    g.append(
      svg('line', {x1, y1:ys[0], x2, y2:ys[0], stroke:'#2563EB', 'stroke-width':2.2}),
      svg('line', {x1, y1:ys[0], x2, y2:ys[1], stroke:'#2563EB', 'stroke-width':2.2}),
      svg('line', {x1, y1:ys[1], x2, y2:ys[1], stroke:'#2563EB', 'stroke-width':2.2}),
      svg('line', {x1, y1:ys[1], x2, y2:ys[2], stroke:'#D97706', 'stroke-width':1.6, 'stroke-dasharray':'4 3'}),
      svg('line', {x1, y1:ys[2], x2, y2:ys[2], stroke:'#D97706', 'stroke-width':1.6, 'stroke-dasharray':'4 3'}),
      vtext('Freeze S (grad = 0)', {x:w / 2, y:14, 'font-size':9.5, 'font-weight':700, 'font-style':'italic', fill:'#1E40AF', 'text-anchor':'middle'}),
      vtext('Reinit P ~ N', {x:w / 2, y:51, 'font-size':9.5, 'font-weight':700, 'font-style':'italic', fill:'#C2410C', stroke:'#FFFFFF', 'stroke-width':3, 'paint-order':'stroke', 'text-anchor':'middle'}),
      svg('circle', {cx:x1, cy:ys[0], r:5, fill:'#2563EB', stroke:'#1E40AF', 'stroke-width':1.3}),
      svg('circle', {cx:x1, cy:ys[1], r:5, fill:'#2563EB', stroke:'#1E40AF', 'stroke-width':1.3}),
      svg('circle', {cx:x1, cy:ys[2], r:5, fill:'#FFF1E0', stroke:'#C2410C', 'stroke-width':1.4}),
      svg('circle', {cx:x2, cy:ys[0], r:5, fill:'#2563EB', stroke:'#1E40AF', 'stroke-width':1.3}),
      svg('circle', {cx:x2, cy:ys[1], r:5, fill:'#2563EB', stroke:'#1E40AF', 'stroke-width':1.3}),
      svg('circle', {cx:x2, cy:ys[2], r:5, fill:'#FFF1E0', stroke:'#C2410C', 'stroke-width':1.4}),
      vtext(n.title, {x:w / 2, y:bh + 18, 'font-size':13, 'font-weight':700, 'text-anchor':'middle'})
    );
    if (n.sub) g.append(vtext(n.sub, {x:w / 2, y:bh + 32, 'font-size':10.8, 'font-style':'italic', fill:'#4B5563', 'text-anchor':'middle'}));
  }

  /* 11. COSINE ANNEALING CURVE GRAPHIC */
  else if (shape === 'cosine') {
    const bh = 72, lx = 26, rx = w - 16, ty = 13, by = bh - 18;
    g.append(
      svg('rect', {x:0, y:0, width:w, height:bh, rx:8, fill:'#FFFFFF', stroke:c.stroke, 'stroke-width':1.6}),
      svg('line', {x1:lx, y1:ty, x2:lx, y2:by, stroke:'#374151', 'stroke-width':1.3}),
      svg('line', {x1:lx, y1:by, x2:rx, y2:by, stroke:'#374151', 'stroke-width':1.3}),
      vtext('1.0', {x:lx - 4, y:ty + 4, 'font-size':9, fill:'#4B5563', 'text-anchor':'end'}),
      vtext('τ_p', {x:lx + 6, y:ty + 9, 'font-family':MATH, 'font-size':11, 'font-style':'italic', 'font-weight':700, fill:'#1E40AF'}),
      vtext('phase p', {x:rx, y:bh - 5, 'font-size':9, 'font-style':'italic', fill:'#4B5563', 'text-anchor':'end'})
    );
    let d = '';
    for (let i = 0; i <= 18; i++) {
      const f = i / 18;
      const px = lx + f * (rx - lx);
      const tau = 0.5 * (1 + Math.cos(f * Math.PI * 0.55));
      const py = by - ((tau - 0.38) / 0.66) * (by - ty);
      d += (i === 0 ? 'M' : 'L') + `${px.toFixed(1)} ${py.toFixed(1)} `;
    }
    g.append(
      svg('path', {d, fill:'none', stroke:'#2563EB', 'stroke-width':2.2}),
      vtext(n.title, {x:w / 2, y:bh + 18, 'font-size':12.8, 'font-weight':700, 'text-anchor':'middle'})
    );
    if (n.sub) g.append(vtext(n.sub, {x:w / 2, y:bh + 32, 'font-size':10.8, 'font-style':'italic', fill:'#4B5563', 'text-anchor':'middle'}));
  }

  /* 12. INLINE MATH / LOSS OPERATOR CIRCLE (⊕, ⊗, ⊙, L) */
  else if (shape === 'op') {
    const cx = w / 2, cy = h / 2, r = Math.min(w, h) / 2 - 2;
    g.append(
      svg('circle', {cx, cy, r, fill:c.fill, stroke:c.stroke, 'stroke-width':1.9}),
      vtext(n.symbol || n.title, {
        x:cx, y:cy + 6, 'font-family':MATH, 'font-size':20, 'font-weight':700,
        'font-style': /^[A-Za-z]/.test(n.symbol || '') ? 'italic' : 'normal',
        fill:c.ink, 'text-anchor':'middle',
      })
    );
    if (n.sub) g.append(vtext(n.sub, {x:cx, y:h + 15, 'font-size':11.5, 'font-weight':700, fill:'#111827', 'text-anchor':'middle'}));
  }

  /* 13. CLEAN DIAMOND DECISION GATE */
  else if (shape === 'decision') {
    const pts = `${w / 2},1 ${w - 1},${h / 2} ${w / 2},${h - 1} 1,${h / 2}`;
    g.append(svg('polygon', {points:pts, fill:c.fill, stroke:c.stroke, 'stroke-width':1.8, 'stroke-linejoin':'round'}));
    g.append(vtext(n.title, {x:w / 2, y:h / 2 - (n.math ? 4 : -4), 'font-size':12.5, 'font-weight':700, fill:c.ink, 'text-anchor':'middle'}));
    if (n.math) g.append(vtext(n.math, {x:w / 2, y:h / 2 + 14, 'font-family':MATH, 'font-size':12.5, 'font-style':'italic', 'font-weight':700, fill:'#111827', 'text-anchor':'middle'}));
  }

  /* 14. STANDALONE CLEAN FORMULA ELEMENT */
  else if (shape === 'formula') {
    g.append(
      svg('rect', {x:0, y:0, width:w, height:h, rx:6, fill:'#FFFFFF', stroke:c.stroke, 'stroke-width':1.2, 'stroke-dasharray':'4 3'}),
      vtext(n.math || n.title, {x:w / 2, y:h / 2 + 4.5, 'font-family':MATH, 'font-size':13, 'font-style':'italic', 'font-weight':700, fill:'#111827', 'text-anchor':'middle'})
    );
  }

  /* 15. DEFAULT: CLEAN MINIMALIST PAPER BOX (NO card chrome, crisp Arial Bold + Italic math!) */
  else {
    g.append(svg('rect', {
      x:0, y:0, width:w, height:h, rx:7,
      fill: shape === 'note' ? '#FFFBEB' : c.fill,
      stroke: c.stroke, 'stroke-width': 1.7,
    }));
    const tLines = wrap(n.title || 'Module', w - 20, 13.5, 700);
    const sLines = n.sub ? wrap(n.sub, w - 20, 11.2, 400) : [];
    const rows = [];
    tLines.forEach(l => rows.push({text:l, h:17.5, size:13.5, weight:700, italic:false, family:FONT, fill:'#111827'}));
    if (sLines.length) {
      sLines.forEach((l, idx) => rows.push({text:l, h:15.5, gap:idx === 0 ? 3 : 0, size:11.2, weight:400, italic:true, family:FONT, fill:'#374151'}));
    }
    if (n.math) {
      rows.push({text:n.math, h:16.5, gap:4, size:12.2, weight:700, italic:true, family:MATH, fill:c.ink});
    }
    const totalH = rows.reduce((acc, r) => acc + r.h + (r.gap || 0), 0);
    let yCursor = (h - totalH) / 2;
    for (const r of rows) {
      yCursor += (r.gap || 0) + r.h * 0.78;
      g.append(vtext(r.text, {
        x:w / 2, y:yCursor, 'font-family':r.family, 'font-size':r.size,
        'font-weight':r.weight, 'font-style':r.italic ? 'italic' : 'normal',
        fill:r.fill, 'text-anchor':'middle',
      }));
      yCursor += r.h * 0.22;
    }
  }

  // Optional Frozen (❄ Frozen) / Trainable (🔥 Train) pill badge at top-right corner
  if (n.state === 'frozen' || n.state === 'trainable') {
    const bx = w - (n.state === 'frozen' ? 19 : 14);
    g.append(drawStateBadge(n.state, bx, 0));
  }

  // Optional crisp numbered step badge on top-left corner of component (1, 2, 3...)
  if (n.step) {
    const sx = shape === 'decision' ? w * 0.2 : 2;
    const sy = shape === 'decision' ? h * 0.17 : 2;
    g.append(drawStepPill(n.step, sx, sy, c.ink));
  }

  if (selected && interactive) {
    for (const side of Object.keys(dirs)) {
      const p = port({x:0, y:0, w, h}, side);
      g.append(svg('circle', {cx:p.x, cy:p.y, r:3.6, fill:'#FFFFFF', stroke:'#2563EB', 'stroke-width':1.6}));
    }
  }
  return g;
}

/* ==================== AIRY TRANSLUCENT ZONE PANELS ==================== */
function drawGroup(grp, selected, interactive) {
  const c = colors[grp.color] || colors.blue;
  const isDashed = grp.style === 'dashed';
  const isTint = grp.style === 'tint';
  const isSubZone = isDashed && grp.color === 'slate';
  const g = svg('g', interactive ? {'data-group': grp.id, class: 'diagram-group'} : {});

  g.append(svg('rect', {
    x:grp.x, y:grp.y, width:grp.w, height:grp.h, rx: isSubZone ? 8 : 11,
    fill: isTint ? c.zone : '#FFFFFF',
    'fill-opacity': isTint ? 0.92 : (isSubZone ? 0.45 : 0.72),
    stroke: selected ? '#2563EB' : (isSubZone ? '#94A3B8' : (isTint ? c.zoneStroke : c.stroke)),
    'stroke-width': selected ? 2.2 : (isSubZone ? 1.2 : (isDashed ? 2.0 : 1.35)),
    'stroke-dasharray': isDashed ? (isSubZone ? '5 4' : '8 5') : 'none',
  }));

  // Clean zone title: centered headers use upright bold (JitRL / DualNet convention); side headers keep bold-italic
  const lp = grp.labelPos || 'bottom-left';
  const centered = lp === 'top-center' || lp === 'bottom-center';
  let tx = grp.x + 16, ty = grp.y + grp.h - 12, anchor = 'start';
  if (lp === 'top-left') { tx = grp.x + (isSubZone ? 12 : 16); ty = grp.y + (isSubZone ? 17 : 23); anchor = 'start'; }
  else if (lp === 'top-center') { tx = grp.x + grp.w / 2; ty = grp.y + (isSubZone ? 20 : 27); anchor = 'middle'; }
  else if (lp === 'bottom-center') { tx = grp.x + grp.w / 2; ty = grp.y + grp.h - (isSubZone ? 10 : 14); anchor = 'middle'; }

  g.append(vtext(grp.title, {
    x:tx, y:ty,
    'font-size': isSubZone ? 11.5 : (centered ? 15.5 : 14),
    'font-weight': 700,
    'font-style': isSubZone ? 'italic' : (centered ? 'normal' : 'italic'),
    'letter-spacing': centered && !isSubZone ? '0.015em' : 'normal',
    fill: isSubZone ? '#475569' : c.ink, 'text-anchor':anchor,
  }));
  if (grp.subtitle) {
    g.append(vtext(grp.subtitle, {
      x:grp.x + grp.w - 16, y: lp.startsWith('top') ? grp.y + 22 : grp.y + grp.h - 12,
      'font-size':11.2, 'font-style':'italic', fill:'#4B5563', 'text-anchor':'end',
    }));
  }
  return g;
}

export function draw(model, {selection, connectFrom, interactive = false, prefix = 'canvas'} = {}) {
  const root = svg('g');
  root.append(makeDefs(prefix));

  // 1. Airy Stage Zones
  for (const grp of model.groups) {
    root.append(drawGroup(grp, selection?.type === 'group' && selection.id === grp.id, interactive));
  }

  // 2. Nodes, Bold Arrows, and Bold-Italic Numbered Step Labels
  const edgeLayer = svg('g'), nodeLayer = svg('g'), labelLayer = svg('g');
  root.append(nodeLayer, edgeLayer, labelLayer);

  for (const b of model.boxes) {
    const isSel = (selection?.type === 'node' && selection.id === b.node.id) || connectFrom === b.node.id;
    nodeLayer.append(drawNode(b, isSel, interactive));
  }

  for (const {edge, points, label} of model.links) {
    const chosen = selection?.type === 'edge' && selection.id === edge.id;
    const style = edgeKinds[edge.kind || 'flow'] || edgeKinds.flow;
    const color = chosen ? '#2563EB' : style.color;
    const d = roundedPath(points);
    const attrs = interactive ? {'data-edge': edge.id, class: 'diagram-edge'} : {};
    const eg = svg('g', attrs);
    // Subtle white halo keeps crossings clean without interfering with the open V-chevron tip
    eg.append(
      svg('path', {d, stroke:'#FFFFFF', 'stroke-width':4.4, fill:'none', 'stroke-opacity':0.65, 'stroke-linecap':'butt'}),
      svg('path', {
        d, stroke:color, 'stroke-width': chosen ? 3.2 : style.width,
        'stroke-dasharray': style.dash || 'none', fill:'none',
        'stroke-linecap':'round', 'stroke-linejoin':'round',
        'marker-end': `url(#${prefix}-${chosen ? 'selected' : (edge.kind || 'flow')})`,
      })
    );
    if (interactive) {
      eg.append(svg('path', {d, fill:'none', stroke:'transparent', 'stroke-width':15, 'pointer-events':'stroke'}));
    }
    edgeLayer.append(eg);

    if (label) {
      const lg = svg('g', attrs);
      const accentColor = chosen ? '#2563EB' : (edge.kind === 'flow' || edge.kind === 'dashed' ? '#111827' : color);
      // Clean translucent white backing + crisp numbered step badge + Bold Italic Arial label
      lg.append(svg('rect', {
        x:label.x, y:label.y, width:label.w, height:label.h, rx:5,
        fill:'#FFFFFF', 'fill-opacity':0.94,
        stroke: chosen ? '#2563EB' : 'none', 'stroke-width': chosen ? 1.2 : 0,
      }));
      let tx = label.x + 6;
      if (label.step) {
        const cx = tx + label.badgeW / 2;
        const cy = label.y + label.h / 2;
        if (label.step.length <= 2) {
          lg.append(svg('circle', {cx, cy, r:8.5, fill:accentColor}));
        } else {
          lg.append(svg('rect', {x:tx, y:cy - 8.5, width:label.badgeW, height:17, rx:8.5, fill:accentColor}));
        }
        lg.append(vtext(label.step, {
          x:cx, y:cy + 3.4, 'font-size':10, 'font-weight':700, fill:'#FFFFFF', 'text-anchor':'middle',
        }));
        tx += label.badgeW + 6;
      }
      if (label.text) {
        lg.append(vtext(label.text, {
          x: label.step ? tx : label.x + label.w / 2,
          y: label.y + 15,
          'font-size': 12, 'font-weight': 700, 'font-style': 'italic',
          fill: accentColor,
          'text-anchor': label.step ? 'start' : 'middle',
        }));
      }
      labelLayer.append(lg);
    }
  }
  return root;
}

export function thumbnail(board) {
  const boxes = board.nodes.map(boxOf), bounds = extent(boxes);
  const el = svg('svg', {
    viewBox:`${bounds.x - 40} ${bounds.y - 40} ${bounds.w + 80} ${bounds.h + 80}`,
    width:40, height:28, 'aria-hidden':'true',
  });
  const byId = new Map(boxes.map(b => [b.node.id, b]));
  for (const e of board.edges) {
    const a = byId.get(e.from), b = byId.get(e.to);
    if (!a || !b) continue;
    el.append(svg('line', {x1:a.x + a.w / 2, y1:a.y + a.h / 2, x2:b.x + b.w / 2, y2:b.y + b.h / 2, stroke:'#374151', 'stroke-width':14}));
  }
  for (const b of boxes) {
    el.append(svg('rect', {x:b.x, y:b.y, width:b.w, height:b.h, rx:12, fill:colorOf(b.node).stroke, opacity:0.85}));
  }
  return el;
}

/* ==================== CAMERA-READY SVG & 300-DPI PNG EXPORT ==================== */
export function exportSvg(board, {includeHeader = false} = {}) {
  const model = layout(board);
  const b = model.bounds;
  const padX = includeHeader ? 36 : 22;
  const legendItems = boardLegend(board);
  const legendH = legendItems.length ? 38 : 14;
  const w = Math.max(720, Math.ceil(b.w + padX * 2));

  let headerH = includeHeader ? 24 : 18;
  let titles = [], subtitles = [];
  if (includeHeader) {
    titles = wrap((board.figureTag ? `${board.figureTag}: ` : '') + (board.title || ''), w - padX * 2, 18, 700);
    subtitles = board.subtitle ? wrap(board.subtitle, w - padX * 2, 12.5, 400) : [];
    headerH = 30 + titles.length * 24 + (subtitles.length ? 4 + subtitles.length * 18 : 0) + 16;
  }

  const h = Math.ceil(headerH + b.h + legendH + 10);
  const root = svg('svg', {xmlns:'http://www.w3.org/2000/svg', width:w, height:h, viewBox:`0 0 ${w} ${h}`, role:'img'});
  const titleEl = svg('title'); titleEl.textContent = board.title || 'Architecture Diagram';
  root.append(titleEl, svg('rect', {width:w, height:h, fill:'#FFFFFF'}));

  if (includeHeader) {
    titles.forEach((s, i) => root.append(vtext(s, {x:padX, y:30 + i * 24, 'font-size':18, 'font-weight':700})));
    subtitles.forEach((s, i) => root.append(vtext(s, {x:padX, y:34 + titles.length * 24 + i * 18, 'font-size':12.5, fill:'#4B5563'})));
    root.append(svg('line', {x1:padX, y1:headerH - 10, x2:w - padX, y2:headerH - 10, stroke:'#E5E7EB', 'stroke-width':1}));
  }

  const body = draw(model, {prefix:'fig'});
  body.setAttribute('transform', `translate(${(w - b.w) / 2 - b.x} ${headerH - b.y})`);
  root.append(body);

  if (legendItems.length) {
    const ly = h - 18;
    const itemWidths = legendItems.map(it => 39 + widthOf(it.label, 11.5, 600));
    const totalW = itemWidths.reduce((a, b) => a + b, 0) + Math.max(0, legendItems.length - 1) * 26;
    let lx = Math.max(padX, (w - totalW) / 2);
    legendItems.forEach((item, idx) => {
      const meta = edgeKinds[item.kind] || edgeKinds.flow;
      root.append(
        svg('line', {x1:lx, y1:ly - 3.5, x2:lx + 30, y2:ly - 3.5, stroke:meta.color, 'stroke-width':meta.width, 'stroke-dasharray':meta.dash || 'none', 'stroke-linecap':'round'}),
        svg('path', {d:`M${lx + 21} ${ly - 8.8} L${lx + 31.5} ${ly - 3.5} L${lx + 21} ${ly + 1.8}`, fill:'none', stroke:meta.color, 'stroke-width':2.1, 'stroke-linecap':'round', 'stroke-linejoin':'round'}),
        vtext(item.label, {x:lx + 39, y:ly + 0.5, 'font-size':11.5, 'font-weight':600, fill:'#1F2937'})
      );
      lx += itemWidths[idx] + 26;
    });
  }
  return new XMLSerializer().serializeToString(root);
}

export async function exportPngBlob(board, {includeHeader = false, scale = 3} = {}) {
  const xml = exportSvg(board, {includeHeader});
  const doc = new DOMParser().parseFromString(xml, 'image/svg+xml');
  const root = doc.documentElement;
  const w = Number(root.getAttribute('width')) || 1200;
  const h = Number(root.getAttribute('height')) || 640;
  const blob = new Blob([xml], {type:'image/svg+xml;charset=utf-8'});
  const url = URL.createObjectURL(blob);
  try {
    const img = await new Promise((resolve, reject) => {
      const i = new Image();
      i.onload = () => resolve(i);
      i.onerror = reject;
      i.src = url;
    });
    const c = document.createElement('canvas');
    c.width = Math.round(w * scale);
    c.height = Math.round(h * scale);
    const g = c.getContext('2d');
    g.fillStyle = '#FFFFFF';
    g.fillRect(0, 0, c.width, c.height);
    g.scale(scale, scale);
    g.drawImage(img, 0, 0, w, h);
    return await new Promise((resolve, reject) => c.toBlob(b => b ? resolve(b) : reject(new Error('PNG 导出失败')), 'image/png'));
  } finally {
    URL.revokeObjectURL(url);
  }
}
