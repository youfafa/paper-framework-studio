import {svg} from './icons.js';
import {paperIconElement} from './paper-icons.js';

/* Strict Academic Paper Typography: Arial primary + Times/Cambria italic for math */
export const FONT = 'Arial, "Helvetica Neue", "PingFang SC", "Microsoft YaHei", sans-serif';
export const MATH = '"Times New Roman", "Cambria Math", Georgia, serif';
export const SERIF = '"Times New Roman", Georgia, Cambria, serif';
export const MONO = 'Consolas, "SFMono-Regular", Menlo, "Courier New", monospace';

/* Print-Grade Top-Venue Academic Color Palette (desaturated editorial ink, zero neon) */
export const colors = {
  blue:    {name:'学术蓝', fill:'#ECF2F8', stroke:'#2F5586', ink:'#244269', zone:'#F2F6FA', zoneStroke:'#AEC3DC'},
  orange:  {name:'暖杏橙', fill:'#F7EFE7', stroke:'#A66C2E', ink:'#7C4523', zone:'#FAF4EE', zoneStroke:'#D9BD9F'},
  teal:    {name:'青绿',   fill:'#EAF4F2', stroke:'#2B7A73', ink:'#1F5A55', zone:'#F0F7F6', zoneStroke:'#A1CBC6'},
  green:   {name:'森绿',   fill:'#EBF4F0', stroke:'#2F6E5B', ink:'#245245', zone:'#F1F8F5', zoneStroke:'#A6CCC0'},
  purple:  {name:'靛紫',   fill:'#F2EFF9', stroke:'#5E4E9A', ink:'#433575', zone:'#F6F4FB', zoneStroke:'#C2B8DF'},
  red:     {name:'绛红',   fill:'#F8ECEC', stroke:'#A83D3B', ink:'#822E2C', zone:'#FAF1F1', zoneStroke:'#D9AEAD'},
  slate:   {name:'中性灰', fill:'#F3F5F7', stroke:'#475569', ink:'#24303F', zone:'#F7F9FB', zoneStroke:'#CBD5E1'},
};

const COLOR_ALIAS = {
  navy: 'blue', amber: 'orange', crimson: 'red', rose: 'red',
  indigo: 'purple', forest: 'green', gray: 'slate',
};
export const resolveColorKey = key => COLOR_ALIAS[key] || (colors[key] ? key : 'blue');

export const shapes = {
  box:              '简洁学术方框',
  doc:              '源码/文档图标',
  db:               '数据库/记忆圆柱',
  trapezoid:        '编码器/适配器梯形',
  modules:          '并行模块阵列（4 块）',
  'modules-ca':     '条件掩码模块阵列（2/4 读）',
  'network-fly':    '稀疏扩展回路（PN→KC）',
  'sparse-layer':   'S/P 稀疏连接层（Expand / Compress）',
  'bioprior-rewire':'先验重布线（Drop + Grow）',
  'network-nispa':  '稀疏网络骨干（S / Sc / P）',
  'network-rewire': 'NISPA 重布线（断干扰 + 长新边）',
  'network-freeze': 'NISPA 固化冻结 + 重置',
  heads:            '多头分类输出银行',
  vector:           '列向量输出 [p₁…pₜ]',
  cosine:           '余弦退火曲线 τ_p',
  op:               '行内数学算子圆（⊕ / ⊗ / L）',
  decision:         '菱形条件判断网关',
  formula:          '简洁公式标注',
  note:             '便签注释',
  'role-banner':    '顶部标题与角色图例栏',
  'icon-step':      '轨迹图标步骤节点',
  'callout-pill':   '轨迹浮窗微标注',
  'bento-checklist':'确定性输入 / 建模清单卡',
  'strategy-card':  '机制 / 护栏策略卡',
  'pillar-card':    '系统保证 / 评估支柱卡',
  'hero-icon':      '顶会大图标主角节点（无框）',
  'studio-module':  '顶会出版级模块（Engineering / Algorithmic）',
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

/* Print-grade academic paper arrows (unified open V-chevron, muted editorial ink) */
export const edgeKinds = {
  flow:     {name:'前向主流程',     color:'#24303F', dash:'',        width:2.25},
  signal:   {name:'训练 / 回放信号', color:'#2F5586', dash:'7 4.5',   width:2.15},
  control:  {name:'写入 / 门控控制', color:'#9A582C', dash:'8 4 2 4', width:2.15},
  feedback: {name:'剪枝 / 停止回滚', color:'#9E3B39', dash:'6 4',     width:2.15},
  grow:     {name:'迭代 / 生长 / 更新', color:'#2F6E5B', dash:'',      width:2.25},
  dashed:   {name:'虚线数据传递',   color:'#475569', dash:'5.5 4',   width:1.95},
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
export function widthOf(value, size, weight = 400, family = FONT, italic = false) {
  let total = 0;
  for (const r of parseMathRuns(value)) {
    const s = r.kind === 'norm' ? size : size * 0.72;
    const it = r.kind === 'norm' ? italic : (r.kind === 'sub' && r.text.length === 1 && /^[A-Za-z]$/.test(r.text) ? italic : false);
    ctx.font = `${it ? 'italic ' : ''}${weight} ${s}px ${family}`;
    total += ctx.measureText(r.text).width;
  }
  return total;
}

export function wrap(value, maxW, size, weight = 400, family = FONT) {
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

export function vtext(value, attrs = {}) {
  const {literal = false, ...svgAttrs} = attrs;
  const node = svg('text', {'font-family': FONT, fill: '#111827', ...svgAttrs});
  if (literal) {
    node.textContent = String(value ?? '');
    return node;
  }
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
export function drawStackBadge(label, cx, cy) {
  const g = svg('g', {transform: `translate(${cx} ${cy})`});
  const pw = Math.max(32, String(label).length * 6.5 + 12), ph = 15.5;
  g.append(
    svg('rect', {x:-pw / 2, y:-ph / 2, width:pw, height:ph, rx:ph / 2, fill:'#EFF6FF', stroke:'#2563EB', 'stroke-width':1.1}),
    vtext(label, {x:0, y:3.2, 'font-family':MATH, 'font-size':9.5, 'font-weight':700, 'font-style':'italic', fill:'#1E40AF', 'text-anchor':'middle'})
  );
  return g;
}

export function drawStackBackCards(g, w, cardH, stroke, backFill1, backFill2) {
  g.append(
    svg('rect', {x:-7, y:-7, width:w, height:cardH, rx:7, fill:backFill2, stroke, 'stroke-width':1.05, 'stroke-opacity':0.5}),
    svg('rect', {x:-3.5, y:-3.5, width:w, height:cardH, rx:7, fill:backFill1, stroke, 'stroke-width':1.2, 'stroke-opacity':0.75})
  );
}

export function drawStateBadge(state, cx, cy) {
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
export function drawStepPill(stepText, x, y, bg = '#111827') {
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
    else if (shape === 'modules' || shape === 'modules-ca') { w = node.w ?? 210; h = hasSub ? 104 : 90; }
    else if (shape === 'network-fly') { w = node.w ?? 190; h = hasSub ? 98 : 84; }
    else if (shape === 'sparse-layer') { w = node.w ?? 152; h = 92; }
    else if (shape === 'bioprior-rewire') { w = node.w ?? 274; h = 112; }
    else if (shape === 'network-nispa') { w = node.w ?? 202; h = hasSub ? 150 : 136; }
    else if (shape === 'network-rewire') { w = node.w ?? 282; h = hasSub ? 130 : 114; }
    else if (shape === 'network-freeze') { w = node.w ?? 218; h = hasSub ? 110 : 96; }
    else if (shape === 'cosine') { w = node.w ?? 196; h = hasSub ? 108 : 94; }
    else if (shape === 'trapezoid') { w = node.w ?? 136; h = 80; }
    else if (shape === 'formula') { w = node.w ?? 180; h = 44; }
    else if (shape === 'role-banner') { w = node.w ?? 998; h = 46; }
    else if (shape === 'icon-step') { w = node.w ?? 96; h = 98; }
    else if (shape === 'callout-pill') { w = node.w ?? 176; h = 42; }
    else if (shape === 'bento-checklist') { w = node.w ?? 228; h = 222; }
    else if (shape === 'strategy-card') { w = node.w ?? 302; h = 118; }
    else if (shape === 'pillar-card') { w = node.w ?? 440; h = 116; }
    else if (shape === 'hero-icon') { w = node.w ?? 96; h = 112; }
    else if (shape === 'studio-module') { w = node.w ?? 200; h = 116; }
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
  const startPad = edge.startPad ?? (edge.style === 'hollow' ? 0 : 2);
  const endPad = (edge.endPad ?? (edge.style === 'hollow' ? 0 : 5)) - (edge.endShift ?? 0);
  const start = offset(port(source, out, edge.fromAt ?? 0.5), out, startPad);
  const end = offset(port(target, into, edge.toAt ?? 0.5), into, endPad);

  if (Array.isArray(edge.waypoints) && edge.waypoints.length) {
    const wps = edge.waypoints.map(([x, y]) => ({x, y}));
    // Snap first & last waypoints strictly perpendicular to port direction when within 3px
    if ((out === 'top' || out === 'bottom') && Math.abs(wps[0].x - start.x) <= 3) wps[0].x = start.x;
    if ((out === 'left' || out === 'right') && Math.abs(wps[0].y - start.y) <= 3) wps[0].y = start.y;
    const last = wps.at(-1);
    if ((into === 'top' || into === 'bottom') && Math.abs(last.x - end.x) <= 3) last.x = end.x;
    if ((into === 'left' || into === 'right') && Math.abs(last.y - end.y) <= 3) last.y = end.y;
    return simplify([start, ...wps, end]);
  }

  // Clean direct straight line when aligned ports face each other with unobstructed clearance
  const others = boxes.filter(b => b !== source && b !== target);
  if (
    (out === 'right' && into === 'left' && end.x > start.x && Math.abs(start.y - end.y) < 1.5) ||
    (out === 'left' && into === 'right' && start.x > end.x && Math.abs(start.y - end.y) < 1.5) ||
    (out === 'bottom' && into === 'top' && end.y > start.y && Math.abs(start.x - end.x) < 1.5) ||
    (out === 'top' && into === 'bottom' && start.y > end.y && Math.abs(start.x - end.x) < 1.5)
  ) {
    if (!others.some(ob => hitsBox(start, end, ob))) {
      return [start, end];
    }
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
    // Preserve clean straight entry tail before arrowhead marker on the final corner
    const maxEndR = i === points.length - 2 ? Math.max(1.5, Math.min(5.5, l2 - 12)) : 5.5;
    const r = Math.min(5.5, maxEndR, l1 / 2, l2 / 2);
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
  const fontSize = edge.labelSize || 12;
  const badgeW = step ? (step.length <= 2 ? 20 : Math.ceil(widthOf(step, 10, 700)) + 10) : 0;
  const lblFont = edge.labelFont === 'serif' ? SERIF : FONT;
  const textW = labelText ? Math.ceil(widthOf(labelText, fontSize, 700, lblFont, true)) : 0;
  const padX = fontSize < 11 ? 8 : 12;
  const w = Math.max(24, badgeW + (step && labelText ? 6 : 0) + textW + padX);
  const h = fontSize < 11 ? 18 : 22;
  if (Array.isArray(edge.labelPos) && edge.labelPos.length === 2) {
    return {x: edge.labelPos[0] - w / 2, y: edge.labelPos[1] - h / 2, w, h, step, text: labelText, badgeW, fontSize};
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
      if (score < best) { best = score; result = {x, y, w, h, step, text: labelText, badgeW, fontSize}; }
    }
  }
  if (!result) {
    const a = points[0], b = points.at(-1);
    result = {x: (a.x + b.x) / 2 - w / 2, y: (a.y + b.y) / 2 - h / 2, w, h, step, text: labelText, badgeW, fontSize};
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
    ...groups.map(g => ((g.style === 'studio-tier' || g.style === 'studio-sub') && !g.raw?.open)
      ? {x: g.x, y: g.y - 14, w: g.w, h: g.h + 14}
      : g),
    ...groups.filter(g => g.raw?.outerFrame).map(g => g.raw.outerFrame),
    ...groups.filter(g => g.raw?.stageBridge?.mode === 'outside-left').map(g => ({
      x: (g.raw.stageBridge.wallX ?? 38) - 32,
      y: (g.raw.stageBridge.midY ?? 306) - 40,
      w: 34,
      h: 80,
    })),
    ...groups.filter(g => g.raw?.open && g.title).map(g => ({
      x: g.raw.pillX ?? g.x,
      y: g.raw.pillY ?? g.y,
      w: g.raw.pillW ?? 180,
      h: g.raw.pillH ?? 24,
    })),
    ...boxes,
    ...labels,
    ...links.filter(v => v.edge.pill).map(v => ({
      x: v.edge.pill.x, y: v.edge.pill.y, w: v.edge.pill.w, h: v.edge.pill.h || 24,
    })),
    ...links.flatMap(v => v.points.map(p => ({x: p.x - 8, y: p.y - 8, w: 16, h: 16}))),
  ];
  return {boxes, byId, groups, links, bounds: extent(allGeoms)};
}

/* ==================== MARKERS (UNIFIED LARGE OPEN V-CHEVRON ARROWHEADS) ==================== */
function makeDefs(prefix) {
  const defs = svg('defs');
  const map = {
    ...Object.fromEntries(Object.entries(edgeKinds).map(([k, v]) => [k, v.color])),
    navy: '#244269',
    ochre: '#9A582C',
    sage: '#2F6E5B',
    brick: '#9E3B39',
    graphite: '#24303F',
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
  // Crisp filled triangle marker for bold Stage I -> II vertical turnaround
  const tri = svg('marker', {
    id:`${prefix}-navy-tri`, viewBox:'0 0 18 18', refX:14.2, refY:9,
    markerWidth:18, markerHeight:18, orient:'auto', markerUnits:'userSpaceOnUse',
  });
  tri.append(svg('path', {d:'M3 3.2 L15.5 9 L3 14.8 L5.6 9 Z', fill:'#244269'}));
  defs.append(tri);
  // Compact solid TikZ-style triangle arrowheads for high-density publication plates (v4.0 / v6.0)
  for (const [key, fill] of [
    ['tikz-navy', '#244269'], ['tikz-sage', '#2F6E5B'], ['tikz-brick', '#9E3B39'],
    ['tikz-black', '#111827'], ['tikz-red', '#C83232'], ['tikz-green', '#1E7E55'],
  ]) {
    const m = svg('marker', {
      id:`${prefix}-${key}`, viewBox:'0 0 12 10', refX:10.5, refY:5,
      markerWidth:10, markerHeight:8.5, orient:'auto', markerUnits:'userSpaceOnUse',
    });
    m.append(svg('path', {d:'M1 1.2 L11 5 L1 8.8 L3.2 5 Z', fill}));
    defs.append(m);
  }
  // Bold, crisp large open V-chevron arrowheads for Dual-Track Engineering & Algorithmic wire edges
  for (const [key, stroke] of [
    ['v6-chev-black', '#111827'], ['v6-chev-charcoal', '#374151'], ['v6-chev-crimson', '#B91C1C'],
    ['v6-chev-red', '#C83232'], ['v6-chev-green', '#1E7E55'],
    ['v6-chev-cobalt', '#1E40AF'], ['v6-chev-teal', '#0F766E'], ['v6-chev-amber', '#B45309'],
  ]) {
    const m = svg('marker', {
      id:`${prefix}-${key}`, viewBox:'0 0 16 16', refX:12.5, refY:8,
      markerWidth:14, markerHeight:14, orient:'auto', markerUnits:'userSpaceOnUse',
    });
    m.append(svg('path', {
      d:'M 2.5 2.2 L 12.5 8 L 2.5 13.8',
      fill:'none', stroke, 'stroke-width':2.1,
      'stroke-linecap':'round', 'stroke-linejoin':'round',
    }));
    defs.append(m);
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

  /* 1. SMART CONTRACT / DOCUMENT ICON (clean paper graphic, no card box!) */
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
      // Small Ethereum/code diamond emblem on bottom-right corner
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

  /* 4. PARALLEL SHARED MODULES ARRAY (4 sleek colored blocks M1..M4 directly on canvas!) */
  else if (shape === 'modules' || shape === 'modules-ca') {
    const isCA = shape === 'modules-ca';
    const gap = 7, pad = 9, bw = (w - pad * 2 - gap * 3) / 4, bh = 48;
    const useAccent = !isCA && n.color === 'slate';
    const activeSet = isCA ? new Set([0, 2]) : (useAccent ? new Set([2, 3]) : new Set([0, 1]));
    // Clean subtle frame around the 4 blocks
    g.append(svg('rect', {x:0, y:0, width:w, height:bh + 18, rx:7, fill:'#FFFFFF', stroke:'#334155', 'stroke-width':1.55}));
    for (let i = 0; i < 4; i++) {
      const bx = pad + i * (bw + gap);
      const on = activeSet.has(i);
      const bFill = on ? (isCA ? '#DBEAFE' : (useAccent ? '#FFF1E0' : '#DCFCE7')) : '#F8FAFC';
      const bStroke = on ? (isCA ? '#2563EB' : (useAccent ? '#C2410C' : '#16A34A')) : '#94A3B8';
      const bInk = on ? (isCA ? '#1E40AF' : (useAccent ? '#9A3412' : '#166534')) : '#64748B';
      g.append(
        svg('rect', {
          x:bx, y:9, width:bw, height:bh, rx:5,
          fill:bFill, stroke:bStroke, 'stroke-width': on ? 1.65 : 1.15,
          'stroke-dasharray': !on ? '3.5 2.5' : 'none',
        }),
        vtext(`M_${i + 1}`, {x:bx + bw / 2, y:31, 'font-family':MATH, 'font-size':13.5, 'font-weight':700, 'font-style':'italic', fill:bInk, 'text-anchor':'middle'}),
        vtext(isCA ? (on ? 'read' : 'mask') : (on ? 'write' : 'hold'), {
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
      ...(n.transpose ? [vtext('⊤', {x:vx + vw + 5.5, y:vy + 7, 'font-family':MATH, 'font-size':9.5, 'font-weight':700, fill:'#374151', 'text-anchor':'middle'})] : []),
      vtext('p_1', {x:cx, y:vy + 16, 'font-family':MATH, 'font-size':13.5, 'font-style':'italic', 'font-weight':700, fill:'#1E40AF', 'text-anchor':'middle'}),
      vtext('p_2', {x:cx, y:vy + 32, 'font-family':MATH, 'font-size':13.5, 'font-style':'italic', 'font-weight':700, fill:'#1E40AF', 'text-anchor':'middle'}),
      vtext('⋮',  {x:cx, y:vy + 47, 'font-family':MATH, 'font-size':13, fill:'#64748B', 'text-anchor':'middle'}),
      vtext('p_t', {x:cx, y:vy + 60, 'font-family':MATH, 'font-size':13.5, 'font-style':'italic', 'font-weight':700, fill:activeInk, 'text-anchor':'middle'}),
      vtext(n.title, {x:cx, y:vy + vh + 17, 'font-size':13, 'font-weight':700, 'text-anchor':'middle'})
    );
    if (n.sub) g.append(vtext(n.sub, {x:cx, y:vy + vh + 31, 'font-size':10.5, 'font-style':'italic', fill:'#4B5563', 'text-anchor':'middle'}));
  }

  /* 7. FLY SPARSE NEURAL CIRCUIT (PN -> KC, crisp bipartite schematic on canvas!) */
  else if (shape === 'network-fly') {
    const bh = 64;
    g.append(svg('rect', {x:0, y:0, width:w, height:bh, rx:7, fill:'#FFFFFF', stroke:c.stroke, 'stroke-width':1.6}));
    const pnX = 28, kcX = w - 38;
    const pns = [13, 24, 35, 46];
    const kcs = [10, 18, 26, 34, 42, 49];
    const lit = new Set([1, 4]);
    for (let i = 0; i < pns.length; i++) {
      for (const j of [i, (i + 2) % kcs.length]) {
        const on = lit.has(j);
        g.append(svg('line', {x1:pnX + 4, y1:pns[i], x2:kcX - 4, y2:kcs[j], stroke: on ? c.stroke : '#CBD5E1', 'stroke-width': on ? 1.55 : 0.9}));
      }
    }
    pns.forEach(py => g.append(svg('circle', {cx:pnX, cy:py, r:3.6, fill:'#FFFFFF', stroke:'#374151', 'stroke-width':1.4})));
    kcs.forEach((ky, idx) => {
      const on = lit.has(idx);
      g.append(svg('circle', {cx:kcX, cy:ky, r: on ? 4.3 : 3.2, fill: on ? c.stroke : '#FFFFFF', stroke: on ? c.ink : '#94A3B8', 'stroke-width':1.4}));
    });
    g.append(
      vtext('PN', {x:pnX, y:bh - 4, 'font-size':8.6, 'font-weight':700, fill:'#4B5563', 'text-anchor':'middle'}),
      vtext('KC (≤5%)', {x:w - 11, y:bh - 4, 'font-size':8.6, 'font-weight':700, fill:c.ink, 'text-anchor':'end'}),
      vtext(n.title, {x:w / 2, y:bh + 17, 'font-size':13, 'font-weight':700, 'text-anchor':'middle'})
    );
    if (n.sub) g.append(vtext(n.sub, {x:w / 2, y:bh + 31, 'font-size':10.8, 'font-style':'italic', fill:'#4B5563', 'text-anchor':'middle'}));
  }

  /* 7b. S/P SPARSE BIPARTITE LAYER (expand or compress, P->S strictly 0) */
  else if (shape === 'sparse-layer') {
    const bh = 68, compress = n.symbol === 'compress';
    if (n.stack) drawStackBackCards(g, w, bh, '#475569', '#F8FAFC', '#F1F5F9');
    g.append(
      svg('rect', {x:0, y:0, width:w, height:bh, rx:7, fill:'#FFFFFF', stroke:'#334155', 'stroke-width':1.55}),
      svg('line', {x1:8, y1:49, x2:w - 8, y2:49, stroke:'#E2E8F0', 'stroke-width':1})
    );
    const lx = 28, rx = w - 24;
    const ys3 = [11, 24, 37];
    const ys5 = [8, 16, 24, 32, 40];
    const lNodes = (compress ? ys5 : ys3).map((ny, i) => ({y:ny, s: compress ? i < 2 : i < 1}));
    const rNodes = (compress ? ys3 : ys5).map((ny, i) => ({y:ny, s: compress ? i < 1 : i < 2}));
    const edgeSpecs = compress
      ? [[0,0,'ss'],[1,0,'ss'],[0,1,'sp'],[1,2,'sp'],[2,1,'pp'],[3,1,'pp'],[3,2,'pp'],[4,2,'pp']]
      : [[0,0,'ss'],[0,1,'ss'],[0,2,'sp'],[0,3,'sp'],[1,2,'pp'],[1,3,'pp'],[2,3,'pp'],[2,4,'pp']];
    for (const [li, ri, kind] of edgeSpecs) {
      g.append(svg('line', {
        x1:lx + 4, y1:lNodes[li].y, x2:rx - 4, y2:rNodes[ri].y,
        stroke: kind === 'ss' ? '#2563EB' : kind === 'sp' ? '#64748B' : '#D97706',
        'stroke-width': kind === 'ss' ? 1.85 : kind === 'sp' ? 1.15 : 1.5,
        'stroke-dasharray': kind === 'sp' ? '3.5 2.5' : 'none',
      }));
    }
    lNodes.forEach(nd => g.append(svg('circle', {
      cx:lx, cy:nd.y, r:3.5,
      fill: nd.s ? '#2563EB' : '#FFF1E0',
      stroke: nd.s ? '#1E40AF' : '#C2410C', 'stroke-width':1.35,
    })));
    rNodes.forEach(nd => g.append(svg('circle', {
      cx:rx, cy:nd.y, r:3.5,
      fill: nd.s ? '#2563EB' : '#FFF1E0',
      stroke: nd.s ? '#1E40AF' : '#C2410C', 'stroke-width':1.35,
    })));
    g.append(
      vtext('S', {x:13, y:14, 'font-size':8.5, 'font-weight':700, 'font-style':'italic', fill:'#1E40AF', 'text-anchor':'middle'}),
      vtext('P', {x:13, y:41, 'font-size':8.5, 'font-weight':700, 'font-style':'italic', fill:'#C2410C', 'text-anchor':'middle'}),
      vtext(n.sub || 'P↛S', {x:w / 2, y:61, 'font-size':8.5, 'font-weight':700, 'font-style':'italic', fill:'#334155', 'text-anchor':'middle'}),
      vtext(n.title, {x:w / 2, y:bh + 17, 'font-size':13, 'font-weight':700, 'text-anchor':'middle'})
    );
  }

  /* 7c. PRIOR-GUIDED REWIRING SCHEMATIC (Drop P->S U Sc vs Grow -> P at constant density) */
  else if (shape === 'bioprior-rewire') {
    const bh = 88, mid = w / 2;
    g.append(
      svg('rect', {x:0, y:0, width:w, height:bh, rx:7, fill:'#FFFFFF', stroke:'#C2410C', 'stroke-width':1.65}),
      svg('line', {x1:mid, y1:10, x2:mid, y2:bh - 10, stroke:'#E2E8F0', 'stroke-width':1.2, 'stroke-dasharray':'4 3'})
    );
    const ys = [32, 50, 68];
    const lx1 = 30, lx2 = mid - 22;
    g.append(
      vtext('Drop P → S∪S_c', {x:mid / 2, y:16, 'font-size':9.8, 'font-weight':700, 'font-style':'italic', fill:'#B91C1C', 'text-anchor':'middle'}),
      svg('line', {x1:lx1, y1:ys[0], x2:lx2, y2:ys[0], stroke:'#2563EB', 'stroke-width':2.0}),
      svg('line', {x1:lx1, y1:ys[2], x2:lx2, y2:ys[0], stroke:'#DC2626', 'stroke-width':1.6, 'stroke-dasharray':'4 3'}),
      svg('line', {x1:lx1, y1:ys[2], x2:lx2, y2:ys[1], stroke:'#DC2626', 'stroke-width':1.6, 'stroke-dasharray':'4 3'}),
      vtext('✕', {x:(lx1 + lx2) / 2, y:49, 'font-size':11.5, 'font-weight':700, fill:'#DC2626', 'text-anchor':'middle'}),
      vtext('✕', {x:(lx1 + lx2) / 2 + 2, y:64, 'font-size':11.5, 'font-weight':700, fill:'#DC2626', 'text-anchor':'middle'}),
      svg('circle', {cx:lx1, cy:ys[0], r:5, fill:'#2563EB', stroke:'#1E40AF', 'stroke-width':1.3}),
      svg('circle', {cx:lx1, cy:ys[1], r:5, fill:'#DBEAFE', stroke:'#2563EB', 'stroke-width':1.4}),
      svg('circle', {cx:lx1, cy:ys[2], r:5, fill:'#FFF1E0', stroke:'#C2410C', 'stroke-width':1.4}),
      svg('circle', {cx:lx2, cy:ys[0], r:5, fill:'#2563EB', stroke:'#1E40AF', 'stroke-width':1.3}),
      svg('circle', {cx:lx2, cy:ys[1], r:5, fill:'#DBEAFE', stroke:'#2563EB', 'stroke-width':1.4}),
      svg('circle', {cx:lx2, cy:ys[2], r:5, fill:'#FFF1E0', stroke:'#C2410C', 'stroke-width':1.4}),
      vtext('S',   {x:lx1 - 9, y:ys[0] + 3.2, 'font-size':8.8, 'font-weight':700, fill:'#1E40AF', 'text-anchor':'end'}),
      vtext('S_c', {x:lx1 - 9, y:ys[1] + 3.2, 'font-size':8.8, 'font-weight':700, fill:'#2563EB', 'text-anchor':'end'}),
      vtext('P',   {x:lx1 - 9, y:ys[2] + 3.2, 'font-size':8.8, 'font-weight':700, fill:'#C2410C', 'text-anchor':'end'}),
      vtext('Zero P → S drift', {x:mid / 2, y:83, 'font-size':8.2, 'font-style':'italic', fill:'#64748B', 'text-anchor':'middle'})
    );
    const rx1 = mid + 22, rx2 = w - 30;
    g.append(
      vtext('Bio-Grow → P (const d)', {x:mid + mid / 2, y:16, 'font-size':9.8, 'font-weight':700, 'font-style':'italic', fill:'#C2410C', 'text-anchor':'middle'}),
      svg('line', {x1:rx1, y1:ys[0], x2:rx2, y2:ys[0], stroke:'#2563EB', 'stroke-width':1.7, opacity:0.5}),
      svg('line', {x1:rx1, y1:ys[0], x2:rx2, y2:ys[2], stroke:'#64748B', 'stroke-width':1.6, 'stroke-dasharray':'3.5 2.5'}),
      svg('line', {x1:rx1, y1:ys[2], x2:rx2, y2:ys[2], stroke:'#D97706', 'stroke-width':2.1}),
      vtext('S→P', {x:(rx1 + rx2) / 2 + 6, y:47, 'font-size':8.5, 'font-weight':700, fill:'#475569', stroke:'#FFFFFF', 'stroke-width':3, 'paint-order':'stroke', 'text-anchor':'middle'}),
      vtext('P→P', {x:(rx1 + rx2) / 2, y:64, 'font-size':8.5, 'font-weight':700, fill:'#B45309', stroke:'#FFFFFF', 'stroke-width':3, 'paint-order':'stroke', 'text-anchor':'middle'}),
      svg('circle', {cx:rx1, cy:ys[0], r:5, fill:'#2563EB', stroke:'#1E40AF', 'stroke-width':1.3}),
      svg('circle', {cx:rx1, cy:ys[1], r:5, fill:'#DBEAFE', stroke:'#2563EB', 'stroke-width':1.4}),
      svg('circle', {cx:rx1, cy:ys[2], r:5, fill:'#FFF1E0', stroke:'#C2410C', 'stroke-width':1.4}),
      svg('circle', {cx:rx2, cy:ys[0], r:5, fill:'#2563EB', stroke:'#1E40AF', 'stroke-width':1.3}),
      svg('circle', {cx:rx2, cy:ys[1], r:5, fill:'#DBEAFE', stroke:'#2563EB', 'stroke-width':1.4}),
      svg('circle', {cx:rx2, cy:ys[2], r:5, fill:'#FFF1E0', stroke:'#C2410C', 'stroke-width':1.4}),
      vtext('S',   {x:rx2 + 9, y:ys[0] + 3.2, 'font-size':8.8, 'font-weight':700, fill:'#1E40AF'}),
      vtext('S_c', {x:rx2 + 9, y:ys[1] + 3.2, 'font-size':8.8, 'font-weight':700, fill:'#2563EB'}),
      vtext('P',   {x:rx2 + 9, y:ys[2] + 3.2, 'font-size':8.8, 'font-weight':700, fill:'#C2410C'}),
      vtext(n.sub || 'Prior-Guided Grow (const d)', {x:mid + mid / 2, y:83, 'font-size':8.2, 'font-weight':700, 'font-style':'italic', fill:'#9A3412', 'text-anchor':'middle'}),
      vtext(n.title, {x:w / 2, y:bh + 17, 'font-size':13, 'font-weight':700, 'text-anchor':'middle'})
    );
  }

  /* 8. NISPA SPARSE NETWORK BACKBONE (3-layer network + crisp S / Sc / P legend dots) */
  else if (shape === 'network-nispa') {
    const bh = 110;
    g.append(svg('rect', {x:0, y:0, width:w, height:bh, rx:8, fill:'#FFFFFF', stroke:c.stroke, 'stroke-width':1.6}));
    const cols = [w * 0.2, w * 0.5, w * 0.8];
    const rows = [22, 46, 70];
    const edges = [
      [0,0,1,0,'s'],[0,1,1,1,'c'],[0,1,1,2,'p'],[0,2,1,1,'p'],
      [1,0,2,0,'s'],[1,0,2,1,'p'],[1,1,2,1,'c'],[1,2,2,2,'p'],
    ];
    for (const [c1,r1,c2,r2,t] of edges) {
      g.append(svg('line', {
        x1:cols[c1], y1:rows[r1], x2:cols[c2], y2:rows[r2],
        stroke: t === 's' ? '#0D9488' : t === 'c' ? '#D97706' : '#CBD5E1',
        'stroke-width': t === 's' ? 2.2 : 1.3,
      }));
    }
    cols.forEach((cx, ci) => rows.forEach((cy, ri) => {
      const fill = ri === 0 ? '#0D9488' : ri === 1 && ci > 0 ? '#FEF3C7' : '#FFFFFF';
      const st = ri === 0 ? '#0F655E' : ri === 1 && ci > 0 ? '#D97706' : '#64748B';
      g.append(svg('circle', {cx, cy, r:6.5, fill, stroke:st, 'stroke-width':1.8}));
    }));
    // Clean minimal inline dot key inside bottom of network frame
    g.append(
      svg('circle', {cx:24, cy:94, r:4, fill:'#0D9488', stroke:'#0F655E', 'stroke-width':1.2}),
      vtext('S 稳定', {x:32, y:97.5, 'font-size':10, 'font-weight':700, fill:'#0F655E'}),
      svg('circle', {cx:82, cy:94, r:4, fill:'#FEF3C7', stroke:'#D97706', 'stroke-width':1.4}),
      vtext('Sc 候选', {x:90, y:97.5, 'font-size':10, 'font-weight':700, fill:'#9A4A06'}),
      svg('circle', {cx:146, cy:94, r:4, fill:'#FFFFFF', stroke:'#64748B', 'stroke-width':1.3}),
      vtext('P 可塑', {x:154, y:97.5, 'font-size':10, 'font-weight':700, fill:'#4B5563'}),
      vtext(n.title, {x:w / 2, y:bh + 18, 'font-size':13, 'font-weight':700, 'text-anchor':'middle'})
    );
    if (n.sub) g.append(vtext(n.sub, {x:w / 2, y:bh + 33, 'font-size':11, 'font-style':'italic', fill:'#4B5563', 'text-anchor':'middle'}));
  }

  /* 9. NISPA REWIRING SCHEMATIC (Side-by-side: Drop P->S vs Grow P->P & S->P) */
  else if (shape === 'network-rewire') {
    const bh = 90, mid = w / 2;
    g.append(
      svg('rect', {x:0, y:0, width:w, height:bh, rx:8, fill:'#FFFFFF', stroke:c.stroke, 'stroke-width':1.7}),
      svg('line', {x1:mid, y1:10, x2:mid, y2:bh - 10, stroke:'#E2E8F0', 'stroke-width':1.2, 'stroke-dasharray':'4 3'})
    );
    const ys = [32, 54, 74];
    // Left: DROP
    const lx1 = 30, lx2 = mid - 26;
    g.append(
      vtext('Drop P → S∪Sc', {x:mid / 2, y:17, 'font-size':10.5, 'font-weight':700, 'font-style':'italic', fill:'#B91C1C', 'text-anchor':'middle'}),
      svg('line', {x1:lx1, y1:ys[0], x2:lx2, y2:ys[0], stroke:'#0D9488', 'stroke-width':2.1}),
      svg('line', {x1:lx1, y1:ys[2], x2:lx2, y2:ys[0], stroke:'#DC2626', 'stroke-width':1.7, 'stroke-dasharray':'4 3'}),
      svg('line', {x1:lx1, y1:ys[2], x2:lx2, y2:ys[1], stroke:'#DC2626', 'stroke-width':1.7, 'stroke-dasharray':'4 3'}),
      vtext('✕', {x:(lx1 + lx2) / 2, y:52, 'font-size':12, 'font-weight':700, fill:'#DC2626', 'text-anchor':'middle'}),
      vtext('✕', {x:(lx1 + lx2) / 2 + 2, y:68, 'font-size':12, 'font-weight':700, fill:'#DC2626', 'text-anchor':'middle'}),
      svg('circle', {cx:lx1, cy:ys[0], r:5.5, fill:'#0D9488', stroke:'#0F655E', 'stroke-width':1.3}),
      svg('circle', {cx:lx1, cy:ys[1], r:5.5, fill:'#FEF3C7', stroke:'#D97706', 'stroke-width':1.6}),
      svg('circle', {cx:lx1, cy:ys[2], r:5.5, fill:'#FFFFFF', stroke:'#64748B', 'stroke-width':1.5}),
      svg('circle', {cx:lx2, cy:ys[0], r:5.5, fill:'#0D9488', stroke:'#0F655E', 'stroke-width':1.3}),
      svg('circle', {cx:lx2, cy:ys[1], r:5.5, fill:'#FEF3C7', stroke:'#D97706', 'stroke-width':1.6}),
      svg('circle', {cx:lx2, cy:ys[2], r:5.5, fill:'#FFFFFF', stroke:'#64748B', 'stroke-width':1.5}),
      vtext('S',  {x:lx1 - 10, y:ys[0] + 3.5, 'font-size':9.5, 'font-weight':700, fill:'#0F655E', 'text-anchor':'end'}),
      vtext('Sc', {x:lx1 - 10, y:ys[1] + 3.5, 'font-size':9.5, 'font-weight':700, fill:'#9A4A06', 'text-anchor':'end'}),
      vtext('P',  {x:lx1 - 10, y:ys[2] + 3.5, 'font-size':9.5, 'font-weight':700, fill:'#4B5563', 'text-anchor':'end'})
    );
    // Right: GROW
    const rx1 = mid + 26, rx2 = w - 30;
    g.append(
      vtext('Grow → P (d const)', {x:mid + mid / 2, y:17, 'font-size':10.5, 'font-weight':700, 'font-style':'italic', fill:'#15803D', 'text-anchor':'middle'}),
      svg('line', {x1:rx1, y1:ys[0], x2:rx2, y2:ys[0], stroke:'#0D9488', 'stroke-width':1.8, opacity:0.65}),
      svg('line', {x1:rx1, y1:ys[0], x2:rx2, y2:ys[2], stroke:'#16A34A', 'stroke-width':2.1}),
      svg('line', {x1:rx1, y1:ys[2], x2:rx2, y2:ys[2], stroke:'#2563EB', 'stroke-width':2.1}),
      vtext('S→P', {x:(rx1 + rx2) / 2 + 12, y:49, 'font-size':9.5, 'font-weight':700, fill:'#15803D', 'text-anchor':'middle'}),
      vtext('P→P', {x:(rx1 + rx2) / 2, y:69, 'font-size':9.5, 'font-weight':700, fill:'#1E40AF', 'text-anchor':'middle'}),
      svg('circle', {cx:rx1, cy:ys[0], r:5.5, fill:'#0D9488', stroke:'#0F655E', 'stroke-width':1.3}),
      svg('circle', {cx:rx1, cy:ys[1], r:5.5, fill:'#FEF3C7', stroke:'#D97706', 'stroke-width':1.6}),
      svg('circle', {cx:rx1, cy:ys[2], r:5.5, fill:'#FFFFFF', stroke:'#64748B', 'stroke-width':1.5}),
      svg('circle', {cx:rx2, cy:ys[0], r:5.5, fill:'#0D9488', stroke:'#0F655E', 'stroke-width':1.3}),
      svg('circle', {cx:rx2, cy:ys[1], r:5.5, fill:'#FEF3C7', stroke:'#D97706', 'stroke-width':1.6}),
      svg('circle', {cx:rx2, cy:ys[2], r:5.5, fill:'#FFFFFF', stroke:'#64748B', 'stroke-width':1.5}),
      vtext('S',  {x:rx2 + 10, y:ys[0] + 3.5, 'font-size':9.5, 'font-weight':700, fill:'#0F655E'}),
      vtext('Sc', {x:rx2 + 10, y:ys[1] + 3.5, 'font-size':9.5, 'font-weight':700, fill:'#9A4A06'}),
      vtext('P',  {x:rx2 + 10, y:ys[2] + 3.5, 'font-size':9.5, 'font-weight':700, fill:'#4B5563'}),
      vtext(n.title, {x:w / 2, y:bh + 18, 'font-size':13, 'font-weight':700, 'text-anchor':'middle'})
    );
    if (n.sub) g.append(vtext(n.sub, {x:w / 2, y:bh + 33, 'font-size':10.8, 'font-style':'italic', fill:'#4B5563', 'text-anchor':'middle'}));
  }

  /* 10. NISPA CONSOLIDATE: FREEZE S + REINIT P */
  else if (shape === 'network-freeze') {
    const bh = 72;
    g.append(svg('rect', {x:0, y:0, width:w, height:bh, rx:8, fill:'#FFFFFF', stroke:c.stroke, 'stroke-width':1.6}));
    const x1 = 30, x2 = w - 30, ys = [19, 37, 56];
    g.append(
      svg('line', {x1, y1:ys[0], x2, y2:ys[0], stroke:'#0D9488', 'stroke-width':2.4}),
      svg('line', {x1, y1:ys[0], x2, y2:ys[1], stroke:'#0D9488', 'stroke-width':2.4}),
      svg('line', {x1, y1:ys[1], x2, y2:ys[1], stroke:'#0D9488', 'stroke-width':2.4}),
      svg('line', {x1, y1:ys[1], x2, y2:ys[2], stroke:'#6D4BC4', 'stroke-width':1.6, 'stroke-dasharray':'4 3'}),
      svg('line', {x1, y1:ys[2], x2, y2:ys[2], stroke:'#6D4BC4', 'stroke-width':1.6, 'stroke-dasharray':'4 3'}),
      vtext('Freeze S (grad=0)', {x:w / 2, y:14, 'font-size':9.8, 'font-weight':700, 'font-style':'italic', fill:'#0F655E', 'text-anchor':'middle'}),
      vtext('Reinit P ~ N', {x:w / 2, y:51, 'font-size':9.8, 'font-weight':700, 'font-style':'italic', fill:'#5B21B6', 'text-anchor':'middle'}),
      svg('circle', {cx:x1, cy:ys[0], r:5.2, fill:'#0D9488', stroke:'#0F655E', 'stroke-width':1.3}),
      svg('circle', {cx:x1, cy:ys[1], r:5.2, fill:'#0D9488', stroke:'#D97706', 'stroke-width':1.8}),
      svg('circle', {cx:x1, cy:ys[2], r:5.2, fill:'#FFFFFF', stroke:'#64748B', 'stroke-width':1.5}),
      svg('circle', {cx:x2, cy:ys[0], r:5.2, fill:'#0D9488', stroke:'#0F655E', 'stroke-width':1.3}),
      svg('circle', {cx:x2, cy:ys[1], r:5.2, fill:'#0D9488', stroke:'#D97706', 'stroke-width':1.8}),
      svg('circle', {cx:x2, cy:ys[2], r:5.2, fill:'#FFFFFF', stroke:'#64748B', 'stroke-width':1.5}),
      vtext(n.title, {x:w / 2, y:bh + 18, 'font-size':12.8, 'font-weight':700, 'text-anchor':'middle'})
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

  /* 15. BENTO TOP BANNER + FIXED INLINE ROLE LEGEND */
  else if (shape === 'role-banner') {
    g.append(
      vtext(n.title, {x:4, y:24, 'font-size':18.5, 'font-weight':700, fill:'#0F172A', 'letter-spacing':'-0.015em', literal:true}),
      svg('line', {x1:0, y1:h - 1, x2:w, y2:h - 1, stroke:'#E2E8F0', 'stroke-width':1.2})
    );
    const roles = Array.isArray(n.roles) ? n.roles : [];
    if (roles.length) {
      const iconSz = 23, gap = 12;
      const items = roles.map(r => {
        const lbl = `= ${r.label}`;
        const tw = Math.ceil(widthOf(lbl, 11.2, 600, FONT, true));
        return {...r, lbl, tw, total: iconSz + 4 + tw};
      });
      const totalW = items.reduce((a, it) => a + it.total, 0) + (items.length - 1) * gap;
      let rx = Math.max(220, w - totalW - 4);
      const cy = 18;
      for (const it of items) {
        const ic = paperIconElement(it.icon, {size: iconSz, embedded: true, x: rx, y: cy - iconSz / 2});
        if (ic) g.append(ic);
        g.append(vtext(it.lbl, {
          x: rx + iconSz + 4, y: cy + 3.8,
          'font-size': 11.2, 'font-weight': 600, 'font-style': 'italic', fill: '#475569', literal: true,
        }));
        rx += it.total + gap;
      }
    }
  }

  /* 16. BENTO TRAJECTORY ROLE-ICON STEP (compact numbered circle + semantic icon + upright/italic labels) */
  else if (shape === 'icon-step') {
    const iconSz = n.iconSize || 38;
    const cx = w / 2;
    const iconY = 20;
    if (n.step) {
      g.append(
        svg('circle', {cx, cy:9.5, r:8.5, fill:c.fill, stroke:c.stroke, 'stroke-width':1.45}),
        vtext(n.step, {x:cx, y:13, 'font-size':10, 'font-weight':700, fill:c.ink, 'text-anchor':'middle', literal:true})
      );
    }
    if (n.icon) {
      const ic = paperIconElement(n.icon, {size: iconSz, embedded: true, x: cx - iconSz / 2, y: iconY});
      if (ic) g.append(ic);
    }
    const tLines = wrap(n.title || '', Math.max(76, w + 26), 10.8, 700);
    tLines.slice(0, 2).forEach((l, idx) => {
      g.append(vtext(l, {
        x:cx, y: iconY + iconSz + 12.5 + idx * 12,
        'font-size': 10.8, 'font-weight': 700, fill: '#0F172A', 'text-anchor': 'middle', literal: true,
      }));
    });
    if (n.sub && tLines.length <= 1) {
      g.append(vtext(n.sub, {
        x:cx, y: iconY + iconSz + 24.5,
        'font-size': 9.2, 'font-style': 'italic', fill: '#64748B', 'text-anchor': 'middle', literal: true,
      }));
    }
  }

  /* 17. BENTO FLOATING CALLOUT PILL (NO decorative title icon — italic header + semantic content below) */
  else if (shape === 'callout-pill') {
    g.append(svg('rect', {
      x:0, y:0, width:w, height:h, rx:8,
      fill:c.zone, stroke:c.stroke, 'stroke-width':1.2, 'stroke-dasharray':'4 2.8',
    }));
    g.append(vtext(n.title, {
      x:w / 2, y:14,
      'font-size':10.5, 'font-weight':700, 'font-style':'italic', fill:c.ink, 'text-anchor':'middle', literal:true,
    }));
    if (Array.isArray(n.flow) && n.flow.length) {
      drawMiniFlow(g, n.flow, 6, 17, w - 12, h - 19, {iconSz: 18, fontSz: 8.8, gap: 4});
    } else if (n.sub) {
      g.append(vtext(n.sub, {
        x:w / 2, y:h - 7.5,
        'font-size':9.4, 'font-style':'italic', fill:'#475569', 'text-anchor':'middle', literal:true,
      }));
    }
  }

  /* 18. BENTO DETERMINISTIC INPUT / CHECKLIST CARD (reference-style italic checklist) */
  else if (shape === 'bento-checklist') {
    g.append(svg('rect', {
      x:0, y:0, width:w, height:h, rx:9,
      fill:'#FFFFFF', stroke:c.zoneStroke, 'stroke-width':1.3, 'stroke-dasharray':'4.5 3',
    }));
    if (n.icon) {
      const ic = paperIconElement(n.icon, {size: 22, embedded: true, x: 8, y: 8});
      if (ic) g.append(ic);
    }
    const titleX = n.icon ? 33 : 10;
    const prefix = n.prefix || '';
    const fullTitle = prefix ? `${prefix} ${n.title}` : (n.title || '');
    const pillW = Math.min(w - titleX - 8, Math.ceil(widthOf(fullTitle, 11.2, 700)) + 14);
    g.append(svg('rect', {x:titleX, y:9, width:pillW, height:21, rx:5.5, fill:c.zone}));
    if (prefix) {
      const preW = Math.ceil(widthOf(prefix + ' ', 11.2, 700));
      g.append(
        vtext(prefix, {x:titleX + 6, y:23, 'font-size':11.2, 'font-weight':700, fill:'#0F172A', literal:true}),
        vtext(n.title, {x:titleX + 6 + preW, y:23, 'font-size':11.2, 'font-weight':700, 'font-style':'italic', fill:c.ink, literal:true})
      );
    } else {
      g.append(vtext(n.title, {x:titleX + 7, y:23, 'font-size':11.2, 'font-weight':700, fill:c.ink, literal:true}));
    }
    const items = Array.isArray(n.items) ? n.items : [];
    const topY = 39, botY = n.footer ? h - 22 : h - 8;
    const pitch = items.length ? (botY - topY) / items.length : 34;
    items.forEach((txt, i) => {
      const ry = topY + i * pitch + pitch * 0.44;
      g.append(
        svg('circle', {cx:19, cy:ry, r:7.6, fill:c.fill, stroke:c.stroke, 'stroke-width':1.2}),
        vtext(String(i + 1), {x:19, y:ry + 3.1, 'font-size':9.2, 'font-weight':700, fill:c.ink, 'text-anchor':'middle', literal:true})
      );
      const lines = wrap(txt, w - 39, 10.6, 500);
      const baseY = lines.length > 1 ? ry - 2.2 : ry + 3.5;
      lines.slice(0, 2).forEach((l, li) => {
        g.append(vtext(l, {x:32, y:baseY + li * 12.2, 'font-size':10.6, 'font-weight':500, 'font-style':'italic', fill:'#1E293B', literal:true}));
      });
    });
    if (n.footer) {
      g.append(vtext(n.footer, {x:w / 2, y:h - 8.5, 'font-size':9, 'font-style':'italic', fill:'#94A3B8', 'text-anchor':'middle', literal:true}));
    }
  }


  /* 19. GENERIC STRATEGY / GUARDRAIL CARD (2-col split: italic note left + data-driven flow or badge strip right) */
  else if (shape === 'strategy-card') {
    g.append(svg('rect', {x:0, y:0, width:w, height:h, rx:9.5, fill:'#FFFFFF', stroke:'#CBD5E1', 'stroke-width':1.3}));
    const badge = n.badge || n.step || '1';
    g.append(
      svg('circle', {cx:19, cy:17.5, r:9.5, fill:c.stroke}),
      vtext(badge, {x:19, y:21.2, 'font-size':11, 'font-weight':700, fill:'#FFFFFF', 'text-anchor':'middle', literal:true}),
      vtext(n.title, {x:35, y:21.2, 'font-size':12, 'font-weight':700, fill:'#0F172A', literal:true})
    );
    const hasRight = Boolean(n.flow || n.icon || (Array.isArray(n.items) && n.items.length));
    if (n.sub) {
      const sLines = wrap(n.sub, hasRight ? 98 : w - 22, 9.6, 400);
      const startY = 34 + Math.max(0, (h - 42 - sLines.length * 13) / 2) + 10;
      sLines.slice(0, 4).forEach((l, i) => {
        g.append(vtext(l, {x:11, y:startY + i * 13, 'font-size':9.6, 'font-style':'italic', fill:'#475569', literal:true}));
      });
    }
    if (hasRight) {
      const rx = 114, rw = w - rx - 8, ry = 32, rh = h - ry - 8;
      g.append(svg('rect', {x:rx, y:ry, width:rw, height:rh, rx:6.5, fill:'#F8FAFC', stroke:'#E2E8F0', 'stroke-width':0.9}));
      if (Array.isArray(n.flow) && n.flow.length) {
        drawMiniFlow(g, n.flow, rx + 4, ry + 4, rw - 8, rh - 8, {iconSz: 26, fontSz: 9.2, gap: 6});
      } else {
        let tx = rx + 10;
        if (n.icon) {
          const ic = paperIconElement(n.icon, {size: 28, embedded: true, x: rx + 8, y: ry + (rh - 28) / 2});
          if (ic) g.append(ic);
          tx = rx + 44;
        }
        const items = Array.isArray(n.items) ? n.items : [];
        items.slice(0, 3).forEach((txt, idx) => {
          g.append(vtext(txt, {x:tx, y:ry + 20 + idx * 17, 'font-size':8.8, 'font-weight': idx === 0 ? 700 : 500, fill: idx === 0 ? c.ink : '#475569', literal:true}));
        });
      }
    }
  }

  /* 20. GENERIC PILLAR / SYSTEM GUARANTEE CARD (badge + title pill + data-driven flow or metrics strip + footer) */
  else if (shape === 'pillar-card') {
    g.append(svg('rect', {x:0, y:0, width:w, height:h, rx:9, fill:'#FFFFFF', stroke:'#CBD5E1', 'stroke-width':1.2}));
    const badge = n.badge || 'G1';
    const bw = Math.max(28, Math.ceil(widthOf(badge, 10.5, 700)) + 12);
    const titleW = Math.min(w - bw - 26, Math.ceil(widthOf(n.title || '', 11.4, 700)) + 14);
    g.append(
      svg('rect', {x:10, y:7.5, width:bw, height:19.5, rx:9.5, fill:c.stroke}),
      vtext(badge, {x:10 + bw / 2, y:20.6, 'font-size':10.4, 'font-weight':700, fill:'#FFFFFF', 'text-anchor':'middle', literal:true}),
      svg('rect', {x:10 + bw + 5, y:7.5, width:titleW, height:19.5, rx:5.5, fill:c.zone}),
      vtext(n.title, {x:10 + bw + 12, y:20.6, 'font-size':11.3, 'font-weight':700, fill:c.ink, literal:true})
    );
    if (Array.isArray(n.flow) && n.flow.length) {
      drawMiniFlow(g, n.flow, 12, 34, w - 24, h - 54, {iconSz: 26, fontSz: 9.2, gap: 6});
    } else if (Array.isArray(n.metrics) && n.metrics.length) {
      const mCount = n.metrics.length;
      const mx = 12, my = 34, mw = w - 24, mh = 42, colW = mw / mCount;
      g.append(svg('rect', {x:mx, y:my, width:mw, height:mh, rx:6, fill:c.zone, stroke:c.zoneStroke, 'stroke-width':1}));
      n.metrics.forEach((m, idx) => {
        const cx = mx + colW * (idx + 0.5);
        if (idx > 0) g.append(svg('line', {x1:mx + colW * idx, y1:my + 6, x2:mx + colW * idx, y2:my + mh - 6, stroke:c.zoneStroke, 'stroke-width':1}));
        g.append(
          vtext(m.value || '', {x:cx, y:my + 17, 'font-size':10.5, 'font-weight':700, fill:c.ink, 'text-anchor':'middle', literal:true}),
          vtext(m.label || '', {x:cx, y:my + 31, 'font-size':8.6, 'font-style':'italic', fill:'#64748B', 'text-anchor':'middle', literal:true})
        );
      });
    }
    if (n.sub) {
      g.append(vtext(n.sub, {x:w / 2, y:h - 10, 'font-size':9.4, 'font-style':'italic', fill:'#64748B', 'text-anchor':'middle', literal:true}));
    }
  }

  /* 23. TOP-VENUE HERO ICON NODE (BIG 52–64px semantic icon floating directly on clean paper, ZERO card box!) */
  else if (shape === 'hero-icon') {
    const iconSz = n.iconSize || 58;
    const cx = w / 2;
    const iconY = n.iconY ?? 6;
    // Ultra-subtle monochrome paper disc behind hero icon (calm architectural unity, no rainbow halos)
    if (n.halo !== false) {
      const haloFill = n.color === 'slate' ? '#EEF2F6' : c.zone;
      g.append(svg('circle', {cx, cy: iconY + iconSz / 2, r: iconSz * 0.54, fill: haloFill, 'fill-opacity': 0.55}));
    }
    if (n.icon) {
      const ic = paperIconElement(n.icon, {
        size: iconSz, embedded: true, x: cx - iconSz / 2, y: iconY, flipX: Boolean(n.flipX),
      });
      if (ic) g.append(ic);
    }
    // Quiet monochrome editorial corner badge (never neon)
    if (n.tag) {
      const tw = Math.ceil(widthOf(n.tag, 8.6, 700)) + 10;
      g.append(
        svg('rect', {x: cx + iconSz / 2 - tw * 0.65, y: iconY - 3, width: tw, height: 15, rx: 7.5, fill: '#FFFFFF', stroke: '#94A3B8', 'stroke-width': 1.05}),
        vtext(n.tag, {x: cx + iconSz / 2 - tw * 0.15, y: iconY + 7.4, 'font-size': 8.5, 'font-weight': 700, fill: '#334155', 'text-anchor': 'middle', literal: true})
      );
    }
    const labelY = iconY + iconSz + 17;
    g.append(vtext(n.title, {
      x: cx, y: labelY, 'font-size': 12.1, 'font-weight': 700, fill: '#1E293B', 'text-anchor': 'middle',
      literal: Boolean(n.literalTitle),
    }));
    if (n.sub) {
      g.append(vtext(n.sub, {
        x: cx, y: labelY + 14.5, 'font-size': 10, 'font-style': 'italic', fill: '#64748B', 'text-anchor': 'middle',
        literal: Boolean(n.literalSub),
      }));
    }
    if (n.math) {
      g.append(vtext(n.math, {
        x: cx, y: labelY + (n.sub ? 28.5 : 15), 'font-family': MATH, 'font-size': 11, 'font-style': 'italic', 'font-weight': 700,
        fill: '#244269', 'text-anchor': 'middle',
      }));
    }
  }

  /* 25. TOP-VENUE HIGH-CONTRAST STUDIO MODULES (MorphFlow / NeurIPS print-grade vector primitives) */
  else if (shape === 'studio-module') {
    drawStudioModule(g, box);
  }

  /* 15. DEFAULT: CLEAN MINIMALIST PAPER BOX (NO card chrome, crisp Arial Bold + Italic math!) */
  else {
    if (n.stack) drawStackBackCards(g, w, h, c.stroke, '#F1F6FE', '#F8FAFC');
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

  // Optional multi-instance stack badge (e.g. ×N_f / ×N_b) on top-left of stacked cards
  if (n.stack) {
    g.append(drawStackBadge(n.stack, 16, -7));
  }

  // Optional crisp numbered step badge on top-left corner of component (1, 2, 3...)
  if (n.step && shape !== 'icon-step' && shape !== 'strategy-card' && shape !== 'pillar-card') {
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

/* ==================== COMPACT INLINE ICON-FLOW STRIP FOR BENTO CARDS ==================== */
export function drawMiniFlow(g, tokens, x, y, w, h, {iconSz = 28, fontSz = 9.8, gap = 6} = {}) {
  if (!Array.isArray(tokens) || !tokens.length) return;
  const measured = tokens.map(tk => {
    if (tk.icon) return {kind:'icon', w:iconSz, tk};
    if (tk.arrow) return {kind:'arrow', w:13, tk};
    const lbl = tk.pill || tk.text || '';
    const pw = Math.ceil(widthOf(lbl, fontSz, 700)) + (tk.pill ? 12 : 2);
    return {kind: tk.pill ? 'pill' : 'text', w:pw, tk, lbl};
  });
  const totalW = measured.reduce((a, m) => a + m.w, 0) + (measured.length - 1) * gap;
  let cx = x + Math.max(2, (w - totalW) / 2);
  const midY = y + h / 2;
  for (const m of measured) {
    if (m.kind === 'icon') {
      const ic = paperIconElement(m.tk.icon, {size: iconSz, embedded: true, x: cx, y: midY - iconSz / 2});
      if (ic) g.append(ic);
    } else if (m.kind === 'arrow') {
      const sym = m.tk.arrow;
      const col = m.tk.color ? (colors[resolveColorKey(m.tk.color)]?.stroke || '#475569') : '#94A3B8';
      if (sym === '→') {
        g.append(
          svg('line', {x1:cx + 1, y1:midY, x2:cx + m.w - 2, y2:midY, stroke:col, 'stroke-width':1.6, 'stroke-linecap':'round'}),
          svg('path', {d:`M${cx + m.w - 6} ${midY - 3.3} L${cx + m.w - 1.5} ${midY} L${cx + m.w - 6} ${midY + 3.3}`, fill:'none', stroke:col, 'stroke-width':1.6, 'stroke-linecap':'round', 'stroke-linejoin':'round'})
        );
      } else {
        g.append(vtext(sym, {x:cx + m.w / 2, y:midY + 3.6, 'font-size':11.5, 'font-weight':700, fill:col, 'text-anchor':'middle', literal:true}));
      }
    } else if (m.kind === 'pill') {
      const pc = colors[resolveColorKey(m.tk.color || 'blue')] || colors.blue;
      const ph = fontSz + 8;
      g.append(
        svg('rect', {x:cx, y:midY - ph / 2, width:m.w, height:ph, rx:4.5, fill:m.tk.solid ? pc.stroke : pc.fill, stroke:pc.stroke, 'stroke-width':0.95}),
        vtext(m.lbl, {x:cx + m.w / 2, y:midY + fontSz * 0.34, 'font-size':fontSz, 'font-weight':700, fill:m.tk.solid ? '#FFFFFF' : pc.ink, 'text-anchor':'middle', literal:true})
      );
    } else {
      g.append(vtext(m.lbl, {x:cx + m.w / 2, y:midY + fontSz * 0.34, 'font-size':fontSz, 'font-weight':600, 'font-style': m.tk.italic ? 'italic' : 'normal', fill:'#475569', 'text-anchor':'middle', literal:true}));
    }
    cx += m.w + gap;
  }
}

/* ==================== TOP-VENUE STUDIO MODULE PRIMITIVES ==================== */
export function topCapPath(x, y, w, capH, rx) {
  return `M${x} ${y + rx} Q${x} ${y} ${x + rx} ${y} H${x + w - rx} Q${x + w} ${y} ${x + w} ${y + rx} V${y + capH} H${x} Z`;
}

export function leftBarPath(x, y, barW, h, rx) {
  return `M${x + rx} ${y} H${x + barW} V${y + h} H${x + rx} Q${x} ${y + h} ${x} ${y + h - rx} V${y + rx} Q${x} ${y} ${x + rx} ${y} Z`;
}

export function subPrefixText(sym, sub, rest, attrs = {}) {
  const baseSize = Number(attrs['font-size']) || 9;
  const node = svg('text', {'font-family': FONT, fill: '#1E293B', ...attrs});
  const t1 = svg('tspan'); t1.textContent = sym;
  const t2 = svg('tspan', {dy: (baseSize * 0.24).toFixed(2), 'font-size': (baseSize * 0.72).toFixed(2)}); t2.textContent = sub;
  const t3 = svg('tspan', {dy: (-baseSize * 0.24).toFixed(2)}); t3.textContent = rest;
  node.append(t1, t2, t3);
  return node;
}

/* Crisp LaTeX-grade math equation helper (explicit italic variables + upright subscripts, zero colliding brackets) */
export function renderMathEquation(parts, {x, y, size = 11.5, subSize = 8.2, fill = '#244269', anchor = 'middle'} = {}) {
  const node = svg('text', {
    x, y, 'font-family': MATH, 'font-size': size, fill, 'text-anchor': anchor,
  });
  let shifted = false;
  for (const p of parts) {
    const ts = svg('tspan');
    ts.textContent = p.t;
    if (p.kind === 'sub') {
      ts.setAttribute('dy', shifted ? '0' : '2.6');
      ts.setAttribute('font-size', String(subSize));
      ts.setAttribute('font-style', 'normal');
      ts.setAttribute('font-weight', '600');
      shifted = true;
    } else {
      if (shifted) { ts.setAttribute('dy', '-2.6'); shifted = false; }
      ts.setAttribute('font-style', p.kind === 'var' ? 'italic' : 'normal');
      ts.setAttribute('font-weight', p.kind === 'var' ? '700' : '600');
    }
    node.append(ts);
  }
  return node;
}

export function drawAtomGlyph(g, kind, cx, cy, col) {
  const gg = svg('g', {transform: `translate(${cx} ${cy})`});
  if (kind === 'value') {
    gg.append(
      svg('polygon', {points: '-5,0 -1,-6 3,0 -1,6', fill: '#FFFFFF', stroke: col, 'stroke-width': 1.25, 'stroke-linejoin': 'round'}),
      svg('line', {x1: 3.5, y1: 0, x2: 10.5, y2: 0, stroke: col, 'stroke-width': 1.3, 'stroke-linecap': 'round'}),
      svg('path', {d: 'M8 -2.6 L11 0 L8 2.6', fill: 'none', stroke: col, 'stroke-width': 1.25, 'stroke-linecap': 'round', 'stroke-linejoin': 'round'})
    );
  } else if (kind === 'read') {
    gg.append(
      svg('rect', {x: -10.5, y: -5.2, width: 9.5, height: 10.4, rx: 2, fill: '#FFFFFF', stroke: col, 'stroke-width': 1.2}),
      svg('line', {x1: -8, y1: -1.6, x2: -3.5, y2: -1.6, stroke: col, 'stroke-width': 1.1, 'stroke-linecap': 'round'}),
      svg('line', {x1: -8, y1: 1.8, x2: -4.5, y2: 1.8, stroke: col, 'stroke-width': 1.1, 'stroke-linecap': 'round'}),
      svg('line', {x1: -0.5, y1: 0, x2: 5.5, y2: 0, stroke: col, 'stroke-width': 1.2, 'stroke-dasharray': '2 1.8'}),
      svg('circle', {cx: 8.5, cy: 0, r: 3.3, fill: '#FFFFFF', stroke: col, 'stroke-width': 1.2}),
      svg('circle', {cx: 8.5, cy: 0, r: 1.1, fill: col})
    );
  } else if (kind === 'coupled') {
    gg.append(
      svg('circle', {cx: -8.5, cy: -4, r: 2.6, fill: '#FFFFFF', stroke: col, 'stroke-width': 1.2}),
      svg('circle', {cx: -8.5, cy: 4, r: 2.6, fill: '#FFFFFF', stroke: col, 'stroke-width': 1.2}),
      svg('path', {d: 'M-5.8 -4 L2.2 0 M-5.8 4 L2.2 0', fill: 'none', stroke: col, 'stroke-width': 1.2}),
      svg('rect', {x: 2.4, y: -4.8, width: 8.2, height: 9.6, rx: 2, fill: '#EFF4FA', stroke: col, 'stroke-width': 1.2}),
      svg('line', {x1: 4.5, y1: -1.4, x2: 8.5, y2: -1.4, stroke: col, 'stroke-width': 1.1}),
      svg('line', {x1: 4.5, y1: 1.8, x2: 8.5, y2: 1.8, stroke: col, 'stroke-width': 1.1})
    );
  } else if (kind === 'guard') {
    gg.append(
      svg('path', {d: 'M0 -6.4 L6.4 -3.8 V0.6 C6.4 4.2 3.6 6.2 0 7.4 C-3.6 6.2 -6.4 4.2 -6.4 0.6 V-3.8 Z', fill: '#FFFFFF', stroke: col, 'stroke-width': 1.25, 'stroke-linejoin': 'round'}),
      svg('path', {d: 'M-2.5 0.6 L-0.7 2.4 L2.9 -1.5', fill: 'none', stroke: '#2F6E5B', 'stroke-width': 1.45, 'stroke-linecap': 'round', 'stroke-linejoin': 'round'})
    );
  } else if (kind === 'auth') {
    gg.append(
      svg('circle', {cx: -4.2, cy: 0, r: 3.8, fill: '#FFFFFF', stroke: col, 'stroke-width': 1.25}),
      svg('circle', {cx: -4.2, cy: 0, r: 1.15, fill: col}),
      svg('path', {d: 'M-0.4 0 H9.6 M6.4 0 V3.2 M9.4 0 V2.4', fill: 'none', stroke: col, 'stroke-width': 1.3, 'stroke-linecap': 'round'})
    );
  } else if (kind === 'repair') {
    gg.append(
      svg('rect', {x: -11, y: -4.8, width: 8.2, height: 9.6, rx: 2, fill: '#F2F8F5', stroke: '#2F6E5B', 'stroke-width': 1.15}),
      svg('path', {d: 'M-8.8 0.2 L-7.3 1.8 L-4.8 -1.2', fill: 'none', stroke: '#2F6E5B', 'stroke-width': 1.3, 'stroke-linecap': 'round', 'stroke-linejoin': 'round'}),
      svg('path', {d: 'M-1.5 0 H2.5 M0.7 -2 L2.8 0 L0.7 2', fill: 'none', stroke: col, 'stroke-width': 1.2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round'}),
      svg('rect', {x: 3.6, y: -4.8, width: 8.2, height: 9.6, rx: 2, fill: '#FDF3F3', stroke: '#9E3B39', 'stroke-width': 1.15}),
      svg('path', {d: 'M6 -1.8 L9.4 1.8 M9.4 -1.8 L6 1.8', fill: 'none', stroke: '#9E3B39', 'stroke-width': 1.3, 'stroke-linecap': 'round'})
    );
  }
  g.append(gg);
}

export function drawMiniArrow(g, x1, y1, x2, y2, col = '#475569') {
  const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1;
  const ux = dx / len, uy = dy / len, nx = -uy, ny = ux;
  const ah = 4.2, aw = 3.1;
  g.append(
    svg('line', {x1, y1, x2: x2 - ux * 1.2, y2: y2 - uy * 1.2, stroke: col, 'stroke-width': 1.4, 'stroke-linecap': 'round'}),
    svg('path', {
      d: `M${(x2 - ux * ah + nx * aw).toFixed(1)} ${(y2 - uy * ah + ny * aw).toFixed(1)} L${x2.toFixed(1)} ${y2.toFixed(1)} L${(x2 - ux * ah - nx * aw).toFixed(1)} ${(y2 - uy * ah - ny * aw).toFixed(1)}`,
      fill: 'none', stroke: col, 'stroke-width': 1.4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round',
    })
  );
}

/* ==================== PLUGGABLE PUBLICATION STUDIO MODULE REGISTRY ==================== */
const STUDIO_MODULES = new Map();

/**
 * Register a custom publication-grade SVG renderer for `shape: "studio-module"` nodes.
 * @param {string} variant - Matches `node.variant` in diagram.json.
 * @param {(g: SVGGElement, box: {x:number, y:number, w:number, h:number, node:object}) => void} renderer
 */
export function registerStudioModule(variant, renderer) {
  if (typeof variant === 'string' && typeof renderer === 'function') {
    STUDIO_MODULES.set(variant, renderer);
  }
}

function drawStudioModule(g, box) {
  const {node: n, w, h} = box;
  const custom = n.variant ? STUDIO_MODULES.get(n.variant) : null;
  if (custom) {
    custom(g, box);
    return;
  }

  // Built-in generic Dual-Track module renderer:
  // - Engineering Track (default / theme === 'ieee'): rx=0, #111827 crisp border, Serif headings, monochrome + semantic Green/Red
  // - Algorithmic Track (theme === 'algo' or n.open === true): 100% Arial, optional unboxed or soft-tinted sculptural card
  const isAlgo = n.theme === 'algo' || n.variant === 'algorithmic-card';
  const c = colorOf(n);
  const ff = n.fontFamily || (isAlgo ? FONT : SERIF);
  const rx = n.rx ?? (isAlgo ? 6 : 0);

  if (!n.open) {
    g.append(svg('rect', {
      x: 0, y: 0, width: w, height: h, rx,
      fill: n.fill || (isAlgo ? c.zone : '#FFFFFF'),
      stroke: n.stroke || (isAlgo ? c.stroke : '#111827'),
      'stroke-width': n.strokeWidth ?? (isAlgo ? 1.45 : 1.25),
      'stroke-dasharray': n.dash || 'none',
    }));
  }

  let cursorY = 18;
  if (n.title) {
    g.append(vtext(n.title, {
      x: w / 2, y: cursorY,
      'font-family': ff, 'font-size': n.titleSize ?? (isAlgo ? 12.2 : 12.5),
      'font-weight': 700, fill: n.titleColor || '#111827', 'text-anchor': 'middle',
      literal: Boolean(n.literalTitle),
    }));
    cursorY += 8;
    if (!n.open && n.headerRule !== false) {
      g.append(svg('line', {x1: 10, y1: cursorY, x2: w - 10, y2: cursorY, stroke: isAlgo ? c.zoneStroke : '#D1D5DB', 'stroke-width': 0.85}));
      cursorY += 10;
    } else {
      cursorY += 6;
    }
  }

  if (n.icon) {
    const icSz = n.iconSize || 34;
    const ic = paperIconElement(n.icon, {size: icSz, embedded: true, x: w / 2 - icSz / 2, y: cursorY});
    if (ic) g.append(ic);
    cursorY += icSz + 12;
  }

  if (Array.isArray(n.items) && n.items.length) {
    n.items.slice(0, 5).forEach(txt => {
      g.append(vtext(String(txt), {
        x: w / 2, y: cursorY,
        'font-family': ff, 'font-size': 10.2, 'font-weight': 600,
        fill: '#374151', 'text-anchor': 'middle',
      }));
      cursorY += 14.5;
    });
  } else if (n.sub) {
    const linesSub = wrap(n.sub, w - 20, 10.4, 400, ff);
    linesSub.slice(0, 3).forEach(line => {
      g.append(vtext(line, {
        x: w / 2, y: cursorY,
        'font-family': ff, 'font-size': 10.4, 'font-style': 'italic',
        fill: '#4B5563', 'text-anchor': 'middle',
      }));
      cursorY += 14;
    });
  }

  if (n.math) {
    g.append(vtext(n.math, {
      x: w / 2, y: Math.min(h - (n.footer ? 20 : 10), cursorY + 4),
      'font-family': isAlgo ? FONT : MATH, 'font-size': 11, 'font-weight': 700, 'font-style': 'italic',
      fill: isAlgo ? c.ink : '#111827', 'text-anchor': 'middle',
    }));
  }

  if (n.footer) {
    g.append(vtext(n.footer, {
      x: w / 2, y: h - 8,
      'font-family': ff, 'font-size': 9.8, 'font-style': 'italic',
      fill: '#6B7280', 'text-anchor': 'middle',
    }));
  }
}


/* Bold, crisp open V-chevron internal arrow helper (zero tiny solid filled triangles!) */
export function openChevronArrow(g, x1, y1, x2, y2, color, sw = 1.75, headLen = 7.5, headHalfW = 5.2) {
  const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1;
  const ux = dx / len, uy = dy / len;
  const nx = -uy, ny = ux;
  const bx = x2 - ux * headLen, by = y2 - uy * headLen;
  const p1x = bx + nx * headHalfW, p1y = by + ny * headHalfW;
  const p2x = bx - nx * headHalfW, p2y = by - ny * headHalfW;
  g.append(
    svg('line', {x1, y1, x2, y2, stroke: color, 'stroke-width': sw, 'stroke-linecap': 'round'}),
    svg('path', {
      d: `M${p1x.toFixed(1)} ${p1y.toFixed(1)} L${x2.toFixed(1)} ${y2.toFixed(1)} L${p2x.toFixed(1)} ${p2y.toFixed(1)}`,
      fill: 'none', stroke: color, 'stroke-width': sw, 'stroke-linecap': 'round', 'stroke-linejoin': 'round',
    })
  );
}

/* ==================== HOLLOW BLOCK ARROW & INLINE CAPSULE PILLS ==================== */
export function drawHollowArrow(p0, p1, strokeColor, hollowSpan, {fill = '#FFFFFF', strokeWidth = 1.6} = {}) {
  let sx = p0.x, sy = p0.y, ex = p1.x, ey = p1.y;
  const horiz = Math.abs(ey - sy) <= Math.abs(ex - sx);
  if (Array.isArray(hollowSpan) && hollowSpan.length === 2) {
    if (horiz) { sx = hollowSpan[0]; ex = hollowSpan[1]; }
    else { sy = hollowSpan[0]; ey = hollowSpan[1]; }
  } else {
    const dx = ex - sx, dy = ey - sy, L = Math.hypot(dx, dy) || 1;
    const pad = Math.min(4.5, L * 0.14);
    sx += (dx / L) * pad; sy += (dy / L) * pad;
    ex -= (dx / L) * pad; ey -= (dy / L) * pad;
  }
  const dx = ex - sx, dy = ey - sy, len = Math.max(12, Math.hypot(dx, dy));
  const ux = dx / len, uy = dy / len, nx = -uy, ny = ux;
  const sw = 3.9, hw = 7.9, hl = Math.min(10.5, len * 0.42);
  const bx = ex - ux * hl, by = ey - uy * hl;
  const pts = [
    [sx + nx * sw, sy + ny * sw],
    [bx + nx * sw, by + ny * sw],
    [bx + nx * hw, by + ny * hw],
    [ex, ey],
    [bx - nx * hw, by - ny * hw],
    [bx - nx * sw, by - ny * sw],
    [sx - nx * sw, sy - ny * sw],
  ].map(([px, py]) => `${px.toFixed(1)},${py.toFixed(1)}`).join(' ');
  return svg('polygon', {
    points: pts, fill, stroke: strokeColor, 'stroke-width': strokeWidth, 'stroke-linejoin': 'round',
  });
}

export function drawMidChevron(mc, color) {
  const {x, y, dir = 'up'} = mc;
  let d = `M${x - 4.8} ${y + 3.5} L${x} ${y - 4.2} L${x + 4.8} ${y + 3.5}`;
  if (dir === 'down') d = `M${x - 4.8} ${y - 3.5} L${x} ${y + 4.2} L${x + 4.8} ${y - 3.5}`;
  else if (dir === 'left') d = `M${x + 3.5} ${y - 4.8} L${x - 4.2} ${y} L${x + 3.5} ${y + 4.8}`;
  else if (dir === 'right') d = `M${x - 3.5} ${y - 4.8} L${x + 4.2} ${y} L${x - 3.5} ${y + 4.8}`;
  const g = svg('g');
  g.append(
    svg('path', {d, fill: 'none', stroke: '#FFFFFF', 'stroke-width': 4.2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round'}),
    svg('path', {d, fill: 'none', stroke: color, 'stroke-width': 2.1, 'stroke-linecap': 'round', 'stroke-linejoin': 'round'})
  );
  return g;
}

export function drawEdgePill(pill, fallbackColor, chosen, attrs) {
  const {x, y, w, h = 24, rx, badge, badgeW, badgeRx, badgeColor, badgeFontSize, text, textColor, borderColor, borderWidth = 1.2, dashed = false, literal = false, fontSize = 8.8, fontFamily, fontWeight = 700} = pill;
  const bCol = chosen ? '#2563EB' : (borderColor || badgeColor || fallbackColor);
  const ff = fontFamily || FONT;
  const g = svg('g', attrs);
  g.append(svg('rect', {
    x, y, width: w, height: h, rx: rx ?? (h / 2),
    fill: '#FFFFFF', stroke: bCol, 'stroke-width': chosen ? 1.8 : borderWidth,
    'stroke-dasharray': dashed ? '4.5 2.5' : 'none',
  }));
  let tx = x + w / 2;
  let anchor = 'middle';
  if (badge) {
    const bw = badgeW || (Math.ceil(widthOf(badge, 8.4, 700)) + 16);
    const bh = h - 6;
    const bfs = badgeFontSize ?? Math.max(8.3, fontSize - 0.8);
    g.append(
      svg('rect', {x: x + 3, y: y + 3, width: bw, height: bh, rx: badgeRx ?? (bh / 2), fill: chosen ? '#2563EB' : (badgeColor || bCol)}),
      vtext(badge, {
        x: x + 3 + bw / 2, y: y + h / 2 + bfs * 0.34,
        'font-family': ff, 'font-size': bfs, 'font-weight': 700, fill: '#FFFFFF', 'text-anchor': 'middle', literal: true,
      })
    );
    tx = x + 3 + bw + 9;
    anchor = 'start';
  }
  if (text) {
    g.append(vtext(text, {
      x: tx, y: y + h / 2 + fontSize * 0.35,
      'font-family': ff, 'font-size': fontSize, 'font-weight': fontWeight, fill: chosen ? '#2563EB' : (textColor || '#1E293B'),
      'text-anchor': anchor, literal,
    }));
  }
  return g;
}

/* ==================== AIRY TRANSLUCENT ZONE PANELS ==================== */
function drawGroup(grp, selected, interactive) {
  const c = colors[grp.color] || colors.blue;
  const isBento = grp.style === 'bento';
  const isBentoSub = grp.style === 'bento-sub';
  const isDashed = grp.style === 'dashed';
  const isTint = grp.style === 'tint';
  const isSubZone = isDashed && grp.color === 'slate';
  const g = svg('g', interactive ? {'data-group': grp.id, class: 'diagram-group'} : {});

  if (grp.style === 'studio-tier' || grp.style === 'studio-sub') {
    const isTier = grp.style === 'studio-tier';
    const inkMap = {blue: '#244269', green: '#2F6E5B', red: '#9E3B39', orange: '#9A582C', purple: '#4E4687', slate: '#24303F'};
    const borderCol = isTier ? (inkMap[grp.color] || '#244269') : '#334155';
    const pillFill = isTier ? borderCol : '#24303F';
    // Open editorial stage header mode (v3.1: crisp optional pure-white outer framework plate + navy pill + seam!)
    if (isTier && grp.raw?.open) {
      if (grp.raw?.outerFrame) {
        const f = grp.raw.outerFrame;
        g.append(svg('rect', {
          x: f.x, y: f.y, width: f.w, height: f.h, rx: f.rx ?? 12,
          fill: f.fill ?? '#FFFFFF',
          stroke: selected ? '#2563EB' : (f.stroke ?? '#94A3B8'),
          'stroke-width': selected ? 2.0 : (f.strokeWidth ?? 1.45),
          'stroke-dasharray': f.dash || 'none',
        }));
      }
      if (grp.raw?.spineFrame) {
        const sf = grp.raw.spineFrame;
        g.append(svg('rect', {
          x: sf.x, y: sf.y, width: sf.w, height: sf.h, rx: sf.rx ?? 9,
          fill: sf.fill ?? '#FFFFFF',
          stroke: selected ? '#2563EB' : (sf.stroke ?? '#111827'),
          'stroke-width': selected ? 2.0 : (sf.strokeWidth ?? 1.5),
          'stroke-dasharray': sf.dash || 'none',
        }));
        const divs = Array.isArray(sf.dividers) ? sf.dividers : [];
        const gapX = Array.isArray(sf.dividerGapX) && sf.dividerGapX.length === 2 ? sf.dividerGapX : null;
        for (const dy of divs) {
          if (gapX) {
            g.append(
              svg('line', {x1: sf.x + 10, y1: dy, x2: gapX[0], y2: dy, stroke: '#D1D5DB', 'stroke-width': 0.85, 'stroke-dasharray': '4 3'}),
              svg('line', {x1: gapX[1], y1: dy, x2: sf.x + sf.w - 10, y2: dy, stroke: '#D1D5DB', 'stroke-width': 0.85, 'stroke-dasharray': '4 3'})
            );
          } else {
            g.append(svg('line', {x1: sf.x + 10, y1: dy, x2: sf.x + sf.w - 10, y2: dy, stroke: '#D1D5DB', 'stroke-width': 0.85, 'stroke-dasharray': '4 3'}));
          }
        }
      }
      if (typeof grp.raw?.seamY === 'number') {
        const segs = Array.isArray(grp.raw.seamSegments) && grp.raw.seamSegments.length
          ? grp.raw.seamSegments
          : [[grp.raw.seamX1 ?? grp.x, grp.raw.seamX2 ?? (grp.x + grp.w)]];
        const sCol = grp.raw.seamColor || '#CBD5E1';
        const sW = grp.raw.seamWidth ?? 1.25;
        for (const [sx1, sx2] of segs) {
          g.append(svg('line', {
            x1: sx1, y1: grp.raw.seamY, x2: sx2, y2: grp.raw.seamY,
            stroke: sCol, 'stroke-width': sW, 'stroke-dasharray': '5 4',
          }));
        }
      }
      // Sculptural curved stage-transition arrow + optional summary caption (compact dual-block style)
      if (grp.raw?.stageBridge) {
        const sb = grp.raw.stageBridge;
        const col = sb.color || '#374151';
        if (sb.mode === 'outside-left') {
          const wx = sb.wallX ?? 38;
          const my = sb.midY ?? 306;
          const x0 = wx - 1;
          g.append(svg('path', {
            d: `M ${x0} ${my - 36} C ${x0 - 25} ${my - 34}, ${x0 - 29} ${my + 12}, ${x0 - 15} ${my + 29} L ${x0 - 20} ${my + 34} L ${x0} ${my + 36} L ${x0 - 6} ${my + 17} L ${x0 - 10} ${my + 22} C ${x0 - 19} ${my + 10}, ${x0 - 15} ${my - 27}, ${x0} ${my - 36} Z`,
            fill: col,
          }));
        } else {
          const ox = sb.x ?? 66;
          const oy = sb.y ?? 308;
          g.append(svg('path', {
            d: `M ${ox + 12} ${oy} C ${ox - 14} ${oy}, ${ox - 20} ${oy + 26}, ${ox - 4} ${oy + 43} L ${ox - 9} ${oy + 48} L ${ox + 12} ${oy + 51} L ${ox + 9} ${oy + 31} L ${ox + 4} ${oy + 36} C ${ox - 7} ${oy + 26}, ${ox - 5} ${oy + 7}, ${ox + 12} ${oy} Z`,
            fill: col,
          }));
        }
        if (sb.label) {
          g.append(vtext(sb.label, {
            x: sb.labelX ?? 565, y: sb.labelY ?? 309.5,
            'font-family': sb.fontFamily || FONT,
            'font-size': sb.fontSize ?? 10.2,
            'font-weight': 700,
            'font-style': 'italic',
            fill: sb.labelColor || '#374151',
            'text-anchor': sb.labelAnchor || 'start',
          }));
        }
      }
      // Optional secondary footer header inside an outer plate
      if (grp.raw?.footerTitle) {
        const ft = grp.raw.footerTitle;
        const ff = ft.fontFamily || FONT;
        g.append(vtext(ft.text, {
          x: ft.x ?? 28, y: ft.y ?? 616,
          'font-family': ff, 'font-size': ft.fontSize ?? 16.5,
          'font-weight': 700, 'font-style': 'italic',
          fill: selected ? '#2563EB' : '#000000', 'text-anchor': 'start', literal: true,
        }));
        if (ft.stepCue) {
          g.append(vtext(ft.stepCue, {
            x: ft.stepCueX ?? 1072, y: ft.y ?? 616,
            'font-family': ff, 'font-size': ft.stepCueSize ?? 10.2,
            'font-weight': 500, 'font-style': 'italic',
            fill: '#4B5563', 'text-anchor': 'end', literal: true,
          }));
        }
      }
      if (grp.title && grp.raw?.headerStyle !== 'none') {
        if (grp.raw?.headerStyle === 'mist-topbar') {
          const sf = grp.raw.spineFrame || grp;
          const by = sf.y + 16.5;
          const bt = grp.raw.barTitle || grp.title;
          const bs = grp.raw.barSub || '';
          const bm = grp.raw.barMeta || '';
          const bx = sf.x + 10;
          const barFF = grp.raw.barFontFamily || SERIF;
          const metaFF = grp.raw.barMetaFontFamily || MONO;
          const tSize = grp.raw.barTitleSize ?? 11.8;
          const sSize = grp.raw.barSubSize ?? 10.4;
          const mSize = grp.raw.barMetaSize ?? 10.2;
          g.append(vtext(bt, {
            x: bx, y: by, 'font-family': barFF, 'font-size': tSize, 'font-weight': 700,
            fill: selected ? '#2563EB' : (grp.raw.barTitleColor || '#111827'), 'text-anchor': 'start', literal: true,
          }));
          if (bs) {
            const subX = grp.raw.barSubX ?? (bx + Math.ceil(widthOf(bt, tSize, 700, barFF)) + 12);
            g.append(vtext(bs, {
              x: subX, y: by, 'font-family': barFF, 'font-size': sSize, 'font-style': 'italic',
              fill: '#4B5563', 'text-anchor': 'start', literal: true,
            }));
          }
          if (bm) {
            g.append(vtext(bm, {
              x: sf.x + sf.w - 10, y: by, 'font-family': metaFF, 'font-size': mSize,
              fill: grp.raw.barMetaColor || '#374151', 'text-anchor': 'end', literal: true,
            }));
          }
        } else if (grp.raw?.headerStyle === 'stage-badge') {
          const bx = grp.raw?.titleX ?? (grp.x + 16);
          const by = grp.raw?.titleY ?? (grp.y + 22);
          const fs = grp.raw?.fontSize ?? 14.2;
          const ff = grp.raw?.fontFamily || FONT;
          const num = grp.raw?.stageNum ?? '';
          const accent = selected ? '#2563EB' : (grp.raw?.badgeBg || '#111827');
          let textX = bx;
          if (num) {
            const r = grp.raw?.badgeR ?? 9.2;
            const cx = bx + r;
            const cy = by - 4.4;
            g.append(
              svg('circle', {cx, cy, r, fill: accent}),
              vtext(String(num), {
                x: cx, y: cy + 3.8, 'font-family': ff, 'font-size': 10.6, 'font-weight': 700,
                fill: '#FFFFFF', 'text-anchor': 'middle', literal: true,
              })
            );
            textX = bx + r * 2 + 8;
          }
          g.append(vtext(grp.title, {
            x: textX, y: by,
            'font-family': ff, 'font-size': fs, 'font-weight': 700,
            fill: selected ? '#2563EB' : '#111827', 'text-anchor': 'start', literal: true,
          }));
          if (grp.raw?.stepCue) {
            g.append(vtext(grp.raw.stepCue, {
              x: grp.raw?.stepCueX ?? (grp.x + grp.w - 16), y: by,
              'font-family': ff, 'font-size': grp.raw?.stepCueSize ?? 10.2,
              'font-weight': 500, 'font-style': 'italic',
              fill: '#4B5563', 'text-anchor': 'end', literal: true,
            }));
          }
        } else if (grp.raw?.headerStyle === 'interior-academic') {
          const tx = grp.raw?.titleX ?? grp.x;
          const ty = grp.raw?.titleY ?? (grp.y - 12);
          const fs = grp.raw?.fontSize ?? 15.5;
          const ff = grp.raw?.fontFamily || FONT;
          const cueFs = grp.raw?.stepCueSize ?? 9.5;
          const ruleW = grp.raw?.ruleWidth ?? 0.9;
          const accent = selected ? '#2563EB' : '#000000';
          g.append(vtext(grp.title, {
            x: tx, y: ty,
            'font-family': ff, 'font-size': fs, 'font-weight': 700, 'font-style': 'italic',
            fill: accent, 'text-anchor': 'start', literal: true,
          }));
          if (grp.raw?.stepCue) {
            g.append(vtext(grp.raw.stepCue, {
              x: grp.raw?.stepCueX ?? (grp.x + grp.w), y: ty,
              'font-family': ff, 'font-size': cueFs, 'font-weight': 500, 'font-style': 'italic',
              fill: '#6B7280', 'text-anchor': 'end', literal: true,
            }));
          }
          if (typeof grp.raw?.ruleY === 'number') {
            const segs = Array.isArray(grp.raw.ruleSegments) && grp.raw.ruleSegments.length
              ? grp.raw.ruleSegments
              : [[tx, grp.x + grp.w]];
            for (const [rx1, rx2] of segs) {
              g.append(svg('line', {
                x1: rx1, y1: grp.raw.ruleY, x2: rx2, y2: grp.raw.ruleY,
                stroke: '#111827', 'stroke-width': ruleW,
              }));
            }
          }
        } else if (grp.raw?.headerStyle === 'display-h1') {
          const px = grp.raw?.pillX ?? grp.x;
          const py = grp.raw?.pillY ?? grp.y;
          const ph = grp.raw?.pillH ?? 24;
          const pw = grp.raw?.pillW ?? (Math.ceil(widthOf(grp.title, 10.4, 700)) + 26);
          const prefixW = grp.raw?.prefixW ?? 62;
          const prefix = grp.raw?.prefix || '';
          const accent = selected ? '#2563EB' : '#000000';
          const padX = 8;
          g.append(
            svg('rect', {x: px - padX, y: py, width: pw + padX * 2, height: ph, rx: 4, fill: '#FFFFFF'}),
            svg('rect', {x: px, y: py + 2, width: prefixW, height: ph - 4, rx: 4.5, fill: accent}),
            vtext(prefix, {
              x: px + prefixW / 2, y: py + ph / 2 + 4.0,
              'font-size': 11.8, 'font-weight': 800,
              fill: '#FFFFFF', 'text-anchor': 'middle', literal: true,
            }),
            vtext(grp.title, {
              x: px + prefixW + 10, y: py + 19.8,
              'font-size': 16.5, 'font-weight': 800,
              fill: accent, 'text-anchor': 'start', literal: true,
            })
          );
        } else {
          const px = grp.raw?.pillX ?? grp.x;
          const py = grp.raw?.pillY ?? grp.y;
          const ph = grp.raw?.pillH ?? 24;
          const pw = grp.raw?.pillW ?? (Math.ceil(widthOf(grp.title, 10.4, 700)) + 26);
          const halo = grp.raw?.pillHalo;
          g.append(
            svg('rect', {
              x: px, y: py, width: pw, height: ph, rx: 5,
              fill: selected ? '#2563EB' : pillFill,
              ...(halo ? {stroke: '#FFFFFF', 'stroke-width': halo} : {}),
            }),
            vtext(grp.title, {
              x: px + pw / 2, y: py + ph / 2 + 3.5,
              'font-size': 10.4, 'font-weight': 700, 'letter-spacing': '0.02em',
              fill: '#FFFFFF', 'text-anchor': 'middle', literal: true,
            })
          );
        }
      }
      return g;
    }
    g.append(svg('rect', {
      x: grp.x, y: grp.y, width: grp.w, height: grp.h, rx: isTier ? 12 : 9,
      fill: '#FFFFFF',
      stroke: selected ? '#2563EB' : borderCol,
      'stroke-width': selected ? 2.2 : (isTier ? 1.55 : 1.25),
      'stroke-dasharray': isTier ? '6 4' : '5 3',
    }));
    if (grp.title) {
      const ph = isTier ? 21 : 20;
      const fs = isTier ? 10.1 : 10.0;
      const px = grp.raw?.pillX ?? (grp.x + (isTier ? 16 : 12));
      const pw = grp.raw?.pillW ?? (Math.ceil(widthOf(grp.title, fs, 700)) + 26);
      const py = grp.y - ph / 2;
      g.append(
        svg('rect', {
          x: px, y: py, width: pw, height: ph, rx: ph / 2,
          fill: selected ? '#2563EB' : pillFill, stroke: '#FFFFFF', 'stroke-width': 2.2,
        }),
        vtext(grp.title, {
          x: px + pw / 2, y: py + ph / 2 + 3.4,
          'font-size': fs, 'font-weight': 700,
          'letter-spacing': isTier ? '0.045em' : '0.01em',
          fill: '#FFFFFF', 'text-anchor': 'middle', literal: true,
        })
      );
    }
    return g;
  }

  if (grp.style === 'editorial-zone') {
    const isMono = grp.color === 'slate';
    g.append(svg('rect', {
      x:grp.x, y:grp.y, width:grp.w, height:grp.h, rx:9,
      fill: isMono ? '#F8FAFC' : c.zone, 'fill-opacity': isMono ? 0.84 : 0.52,
      stroke: selected ? '#2F5586' : '#CBD5E1',
      'stroke-width': selected ? 2.1 : 1.05,
      'stroke-dasharray':'4.5 3.5',
    }));
    if (grp.title) {
      g.append(vtext(grp.title, {
        x:grp.x + 12, y:grp.y + 20,
        'font-size':11.8, 'font-weight':700, 'font-style':'italic',
        fill: isMono ? '#334155' : c.ink, literal:true,
      }));
    }
    return g;
  }

  if (grp.style === 'foundry-tower') {
    g.append(
      svg('rect', {
        x:grp.x, y:grp.y, width:grp.w, height:grp.h, rx:11,
        fill:'#FFFFFF', stroke: selected ? '#2563EB' : c.zoneStroke,
        'stroke-width': selected ? 2.2 : 1.45,
      }),
      svg('path', {
        d:`M${grp.x} ${grp.y + 11} Q${grp.x} ${grp.y} ${grp.x + 11} ${grp.y} H${grp.x + grp.w - 11} Q${grp.x + grp.w} ${grp.y} ${grp.x + grp.w} ${grp.y + 11} V${grp.y + 34} H${grp.x} Z`,
        fill:c.zone,
      }),
      svg('line', {x1:grp.x, y1:grp.y + 34, x2:grp.x + grp.w, y2:grp.y + 34, stroke:c.zoneStroke, 'stroke-width':1})
    );
    const badge = grp.raw?.badge || '';
    let tx = grp.x + 12;
    if (badge) {
      const bw = Math.ceil(widthOf(badge, 9.6, 700)) + 14;
      g.append(
        svg('rect', {x:tx, y:grp.y + 8, width:bw, height:18.5, rx:4.5, fill:c.stroke}),
        vtext(badge, {x:tx + bw / 2, y:grp.y + 20.5, 'font-size':9.6, 'font-weight':700, fill:'#FFFFFF', 'text-anchor':'middle', literal:true})
      );
      tx += bw + 8;
    }
    g.append(vtext(grp.title, {x:tx, y:grp.y + 21.2, 'font-size':12.2, 'font-weight':700, fill:'#0F172A', literal:true}));
    return g;
  }

  if (grp.style === 'foundry-bus') {
    g.append(svg('rect', {
      x:grp.x, y:grp.y, width:grp.w, height:grp.h, rx:10,
      fill:'#F8FAFC', 'fill-opacity':0.85,
      stroke: selected ? '#2563EB' : '#CBD5E1',
      'stroke-width': selected ? 2.1 : 1.25,
      'stroke-dasharray':'5 3.5',
    }));
    if (grp.title) {
      g.append(vtext(grp.title, {x:grp.x + 12, y:grp.y + 18, 'font-size':10.5, 'font-weight':700, 'font-style':'italic', fill:'#475569', literal:true}));
    }
    return g;
  }

  if (isBento) {
    g.append(svg('rect', {
      x:grp.x, y:grp.y, width:grp.w, height:grp.h, rx:12,
      fill:'#FFFFFF', stroke: selected ? '#2563EB' : '#334155',
      'stroke-width': selected ? 2.2 : 1.5,
    }));
    if (!grp.raw?.hideTitle && grp.title) {
      const centered = (grp.labelPos || 'top-left') === 'top-center';
      if (grp.raw?.titlePill) {
        const pw = Math.ceil(widthOf(grp.title, 13.5, 700)) + 18;
        const px = centered ? grp.x + grp.w / 2 - pw / 2 : grp.x + 12;
        g.append(
          svg('rect', {x:px, y:grp.y + 7, width:pw, height:22, rx:6, fill:c.zone}),
          vtext(grp.title, {
            x: centered ? grp.x + grp.w / 2 : px + 9, y:grp.y + 22,
            'font-size':13.5, 'font-weight':700, fill:'#0F172A',
            'text-anchor': centered ? 'middle' : 'start', literal:true,
          })
        );
      } else {
        g.append(vtext(grp.title, {
          x: centered ? grp.x + grp.w / 2 : grp.x + 14, y:grp.y + 30,
          'font-size':17, 'font-weight':700, fill:'#0F172A',
          'text-anchor': centered ? 'middle' : 'start', literal:true,
        }));
      }
    }
    return g;
  }

  if (isBentoSub) {
    g.append(svg('rect', {
      x:grp.x, y:grp.y, width:grp.w, height:grp.h, rx:9,
      fill:'#FFFFFF', 'fill-opacity':0.9,
      stroke: selected ? '#2563EB' : c.zoneStroke,
      'stroke-width': selected ? 2.1 : 1.3,
      'stroke-dasharray':'4.5 3',
    }));
    if (grp.title) {
      const pw = Math.ceil(widthOf(grp.title, 11.4, 700)) + 16;
      g.append(
        svg('rect', {x:grp.x + 10, y:grp.y + 6, width:pw, height:20, rx:5.5, fill:c.zone}),
        vtext(grp.title, {x:grp.x + 18, y:grp.y + 19.6, 'font-size':11.4, 'font-weight':700, fill:c.ink, literal:true})
      );
    }
    return g;
  }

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
    const color = chosen ? '#2563EB' : (edge.strokeColor || style.color);
    const attrs = interactive ? {'data-edge': edge.id, class: 'diagram-edge'} : {};
    const eg = svg('g', attrs);
    if (edge.style === 'hollow') {
      const p0 = points[0], p1 = points.at(-1);
      eg.append(drawHollowArrow(p0, p1, color, edge.hollowSpan, {
        fill: edge.hollowFill || '#FFFFFF',
        strokeWidth: chosen ? 2.4 : (edge.strokeWidth || 1.6),
      }));
      if (interactive) {
        eg.append(svg('line', {x1: p0.x, y1: p0.y, x2: p1.x, y2: p1.y, stroke: 'transparent', 'stroke-width': 18, 'pointer-events': 'stroke'}));
      }
    } else {
      const d = roundedPath(points);
      const dash = edge.solid ? 'none' : (style.dash || 'none');
      const sw = chosen ? 3.2 : (edge.strokeWidth || style.width);
      const markerKey = chosen ? 'selected' : (edge.marker || edge.kind || 'flow');
      // Subtle white halo keeps crossings clean without interfering with the open V-chevron tip
      eg.append(
        svg('path', {d, stroke:'#FFFFFF', 'stroke-width':4.4, fill:'none', 'stroke-opacity':0.65, 'stroke-linecap':'butt'}),
        svg('path', {
          d, stroke:color, 'stroke-width': sw,
          'stroke-dasharray': dash, fill:'none',
          'stroke-linecap':'round', 'stroke-linejoin':'round',
          'marker-end': `url(#${prefix}-${markerKey})`,
        })
      );
      if (edge.midChevron) eg.append(drawMidChevron(edge.midChevron, color));
      if (interactive) {
        eg.append(svg('path', {d, fill:'none', stroke:'transparent', 'stroke-width':15, 'pointer-events':'stroke'}));
      }
    }
    edgeLayer.append(eg);

    if (edge.pill) {
      labelLayer.append(drawEdgePill(edge.pill, color, chosen, attrs));
    }

    if (label) {
      const lg = svg('g', attrs);
      const accentColor = chosen ? '#2563EB' : (edge.labelColor || edge.strokeColor || (edge.kind === 'flow' || edge.kind === 'dashed' ? '#111827' : color));
      const fs = label.fontSize || 12;
      // Clean translucent white backing + crisp numbered step badge + Bold Italic Arial label
      lg.append(svg('rect', {
        x:label.x, y:label.y, width:label.w, height:label.h, rx: edge.labelRx ?? 5,
        fill: edge.labelBg || '#FFFFFF', 'fill-opacity':0.94,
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
          y: label.y + label.h / 2 + fs * 0.34,
          ...(edge.labelFont === 'serif' ? {'font-family': SERIF} : {}),
          'font-size': fs, 'font-weight': 700, 'font-style': edge.labelStyle || 'italic',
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
      const stroke = item.color || meta.color;
      const dash = item.dash ?? meta.dash ?? 'none';
      root.append(
        svg('line', {x1:lx, y1:ly - 3.5, x2:lx + 30, y2:ly - 3.5, stroke, 'stroke-width':meta.width, 'stroke-dasharray':dash || 'none', 'stroke-linecap':'round'}),
        svg('path', {d:`M${lx + 21} ${ly - 8.8} L${lx + 31.5} ${ly - 3.5} L${lx + 21} ${ly + 1.8}`, fill:'none', stroke, 'stroke-width':2.1, 'stroke-linecap':'round', 'stroke-linejoin':'round'}),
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
