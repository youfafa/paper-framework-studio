import {icon, svg} from './icons.js';
import {
  boardLegend, colors, colorOf, draw, edgeKinds, exportPngBlob, exportSvg,
  layout, parseMathRuns, resolveColorKey, shapes, thumbnail, types,
} from './drawing.js';
import './algo-modules.js';
import {exportChartPngBlob, exportChartSvg, renderExperimentFigure} from './charts.js';

const $ = id => document.getElementById(id);
const canvas = $('canvas'), stage = $('stage'), world = $('world'), modal = $('modal');
for (const el of document.querySelectorAll('[data-icon]')) {
  el.append(icon(el.dataset.icon, Number(el.dataset.size) || 17));
}
function el(tag, cls, value) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (value !== undefined) node.textContent = value;
  return node;
}
function mathEl(tag, cls, value) {
  const node = el(tag, cls);
  for (const r of parseMathRuns(value)) {
    if (r.kind === 'norm') node.append(document.createTextNode(r.text));
    else {
      const sub = document.createElement(r.kind);
      sub.textContent = r.text;
      if (r.kind === 'sup' || r.text.length > 1 || !/^[A-Za-z]$/.test(r.text)) sub.style.fontStyle = 'normal';
      node.append(sub);
    }
  }
  return node;
}
function button(label, glyph, action, cls = '') {
  const b = el('button', cls); b.type = 'button';
  if (glyph) b.append(icon(glyph, 15));
  b.append(el('span', '', label)); b.onclick = action; return b;
}
function glyphBadge(type, color) {
  const span = el('span', 'item-icon');
  span.style.background = color.fill;
  span.style.color = color.ink;
  span.append(icon(type, 13.5));
  return span;
}

let doc, base, tag, boardId, selected = null, model;
let expDoc = {schemaVersion: 1, boards: {}}, expTag = null;
let viewMode = 'arch', expFigId = null, expOrderKey = 'reverse', expSelectedKey = null;
let mode = 'select', connectFrom = null, gesture = null, spaceDown = false;
let camera = {x:0, y:0, k:1}, autoFit = true;
let showGrid = false, paperMode = false;
let panelOpen = true, panelTab = 'guide';
let staticMode = false;
let dirty = false, conflict = false, saving = false, polling = false, version = 0, saveTimer, fieldGroup = null, toastTimer;
let composing = false, lastEdit = 0, retryAt = Infinity, lastSaveError = '';
let past = [], future = [];
const closedGroups = new Set();
const closedProjects = new Set();

const board = () => doc.boards.find(b => b.id === boardId);
const projectOf = b => (b?.project || '未分组项目').trim() || '未分组项目';
const boardExp = (id = boardId) => expDoc?.boards?.[id] || null;
const activeExpFig = () => {
  const be = boardExp();
  if (!be || !Array.isArray(be.figures) || !be.figures.length) return null;
  return be.figures.find(f => f.id === expFigId) || be.figures[0];
};
const chosen = () => {
  if (!selected) return null;
  if (selected.type === 'node') return board().nodes.find(n => n.id === selected.id);
  if (selected.type === 'edge') return board().edges.find(e => e.id === selected.id);
  if (selected.type === 'group') return (board().groups || []).find(g => g.id === selected.id);
  return null;
};
const titleOf = b => b.title || '未命名图稿';
const readableId = id => id.length <= 10 ? id.toUpperCase() : id;
const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

function nextId(list, prefix) {
  const used = new Set((list || []).map(v => v.id));
  let i = 1; while (used.has(prefix + String(i).padStart(2, '0'))) i++;
  return prefix + String(i).padStart(2, '0');
}
function copyId(list, original) {
  const stem = original.slice(0, 63) + '-copy';
  let value = stem, i = 2;
  while (list.some(b => b.id === value)) value = stem + '-' + i++;
  return value;
}
function toast(message) {
  $('toast').textContent = message; $('toast').hidden = false;
  clearTimeout(toastTimer); toastTimer = setTimeout(() => $('toast').hidden = true, 2600);
}
function syncState(state, message, detail) {
  $('sync').dataset.state = state; $('sync-text').textContent = message;
  $('sync').title = detail || (message + ' · 点击立即同步（Ctrl+S）');
  $('sync').setAttribute('aria-label', $('sync').title);
  const glyph = state === 'warn' ? 'warn' : state === 'dirty' ? 'reload' : state === 'static' ? 'download' : 'synced';
  $('sync').firstElementChild.replaceChildren(icon(glyph, 15));
}
function scheduleSave(ms = 550) { if (staticMode) return; clearTimeout(saveTimer); saveTimer = setTimeout(save, ms); }
function changed() {
  dirty = true; version++; lastEdit = Date.now(); retryAt = Infinity;
  if (staticMode) {
    syncState('static', '已编辑 · 导出保存', '静态托管模式：点击下载修改后的 diagram.json（Ctrl+S）');
  } else if (!conflict) {
    syncState('dirty', '待保存'); scheduleSave();
  }
  updateHistory();
}
function snapshot() { return {doc: structuredClone(doc), boardId, selected: selected && {...selected}}; }
function remember(state = snapshot()) { past.push(state); if (past.length > 60) past.shift(); future = []; }
function edit(action, {field, keepForm = false} = {}) {
  if (!field || field !== fieldGroup) remember();
  fieldGroup = field || null; action(); changed(); renderAll(keepForm);
}
function updateHistory() { $('undo').disabled = !past.length; $('redo').disabled = !future.length; }
function historyStep(redo = false) {
  if (gesture || !doc) return;
  const src = redo ? future : past, dst = redo ? past : future;
  if (!src.length) return;
  dst.push(snapshot()); const previous = src.pop();
  doc = previous.doc; boardId = previous.boardId; selected = previous.selected;
  fieldGroup = null; connectFrom = null; setHash(); changed(); renderAll(); if (autoFit) fitView();
}

async function readDisk(conditionalTag) {
  const headers = conditionalTag ? {'If-None-Match': conditionalTag} : {};
  const response = await fetch('/api/diagram', {headers, cache: 'no-store'});
  if (response.status === 304) return null;
  if (!response.ok) throw new Error((await response.json()).message || '读取图稿失败');
  return {doc: await response.json(), tag: response.headers.get('ETag')};
}
async function readStatic() {
  const response = await fetch('./diagram.json', {cache: 'no-store'});
  if (!response.ok) throw new Error('无法加载图稿文件 diagram.json');
  return {doc: await response.json(), tag: null};
}
async function readExperiments(conditionalTag) {
  try {
    const headers = conditionalTag ? {'If-None-Match': conditionalTag} : {};
    const url = staticMode ? './experiments.json' : '/api/experiments';
    const response = await fetch(url, {headers, cache: 'no-store'});
    if (response.status === 304 || !response.ok) return null;
    return {doc: await response.json(), tag: response.headers.get('ETag')};
  } catch { return null; }
}
function parseHash() {
  const raw = location.hash.slice(1);
  if (!raw) return {id: '', view: 'arch', fig: null};
  const [id, sub, fig] = raw.split('/');
  return {id: id || '', view: sub === 'results' ? 'exp' : 'arch', fig: fig || null};
}
function setHash() {
  const fig = viewMode === 'exp' ? activeExpFig() : null;
  const target = viewMode === 'exp' && fig ? `${boardId}/results/${fig.id}` : boardId;
  if (location.hash.slice(1) !== target) history.replaceState(null, '', '#' + target);
}
function adopt(disk) {
  const before = boardId;
  doc = disk.doc; base = structuredClone(doc); tag = disk.tag; dirty = false; conflict = false;
  if (!doc.boards.some(b => b.id === boardId)) boardId = doc.boards[0].id;
  if (before !== boardId) { selected = null; autoFit = true; }
  if (selected && selected.type !== 'board' && !chosen()) selected = null;
  connectFrom = null; fieldGroup = null; past = []; future = []; version++;
  $('conflict').hidden = true;
  if (staticMode) {
    syncState('static', '在线预览模式', '静态托管模式：可自由交互与编辑，点击下载 diagram.json（Ctrl+S）');
    $('status-label').textContent = '在线预览工作区';
    $('status-dot').classList.add('static');
  } else {
    syncState('clean', '已同步到文件');
    $('status-label').textContent = '本地矢量工作区';
    $('status-dot').classList.remove('static');
  }
  setHash(); renderAll();
  if (autoFit) fitView();
}
async function save() {
  if (staticMode) return;
  clearTimeout(saveTimer);
  if (!doc || !dirty || saving || conflict || gesture || composing) return;
  const revision = version, payload = JSON.stringify(doc); saving = true; syncState('dirty', '正在保存');
  let success = false;
  try {
    const response = await fetch('/api/diagram', {
      method: 'PUT', headers: {'Content-Type': 'application/json', 'If-Match': tag}, body: payload,
    });
    if (response.status === 412) {
      const disk = await readDisk();
      if (JSON.stringify(disk.doc) !== payload) {
        conflict = true; $('conflict').hidden = false; syncState('warn', '有版本冲突'); return;
      }
      tag = disk.tag;
    } else {
      if (!response.ok) throw new Error((await response.json()).message || '写入失败');
      tag = response.headers.get('ETag');
    }
    base = JSON.parse(payload); dirty = version !== revision; success = true; retryAt = Infinity; lastSaveError = '';
    syncState(dirty ? 'dirty' : 'clean', dirty ? '待保存' : '已同步到文件');
  } catch (error) {
    retryAt = Date.now() + 5000; syncState('warn', '保存失败', error.message + ' · 点击重试');
    if (error.message !== lastSaveError) toast(error.message); lastSaveError = error.message;
  } finally {
    saving = false; if (success && dirty) scheduleSave(100);
  }
}
async function poll(force = false) {
  if (staticMode || !doc || saving || polling || conflict || gesture || composing) return;
  if (dirty) { if (force || Date.now() >= retryAt) await save(); return; }
  if (!force && (document.hidden || modal.open || (fieldGroup && Date.now() - lastEdit < 1600))) return;
  const expected = tag, initial = version; polling = true;
  try {
    const disk = await readDisk(expected);
    if (tag !== expected || version !== initial || dirty || gesture || saving || composing) return;
    if (disk) {
      const active = document.activeElement, fieldName = $('properties').contains(active) ? active.name : null;
      const start = active?.selectionStart, end = active?.selectionEnd;
      adopt(disk);
      const restored = fieldName && $('properties').querySelector(`[name="${CSS.escape(fieldName)}"]`);
      if (restored) { restored.focus({preventScroll:true}); if (typeof start === 'number') restored.setSelectionRange(start, end); }
      toast('已载入磁盘上的最新修改');
    } else syncState('clean', '已同步到文件');
  } catch (error) {
    if (!dirty) syncState('warn', '读取失败', error.message + ' · 点击重试');
  } finally { polling = false; }
}
function manualSync() {
  if (staticMode) {
    backup(); dirty = false;
    syncState('static', '在线预览模式', '已导出 diagram.json');
    toast('已下载最新 diagram.json');
    return;
  }
  if (conflict) resolveDialog(); else if (dirty) save(); else poll(true);
}
setInterval(() => poll(), 2000);
window.addEventListener('focus', () => poll());
document.addEventListener('visibilitychange', () => { if (!document.hidden) poll(); else if (dirty) save(); });
document.addEventListener('compositionstart', () => { composing = true; });
document.addEventListener('compositionend', () => { composing = false; if (dirty && !conflict) scheduleSave(); });
window.addEventListener('beforeunload', e => { if (dirty || saving || (gesture?.moved && gesture.kind === 'node')) { e.preventDefault(); e.returnValue = ''; } });

/* ==================== RENDERING & VIEWPORT ==================== */
function drawGraph() {
  const b = board();
  model = layout(b);
  world.replaceChildren(draw(model, {selection: selected, connectFrom, interactive: true}));
  $('empty').hidden = !!model.boxes.length;
  renderLegend(b);
}
function renderLegend(b) {
  const items = boardLegend(b);
  const host = $('legend');
  host.hidden = !items.length;
  host.replaceChildren(...items.map(item => {
    const meta = edgeKinds[item.kind] || edgeKinds.flow;
    const stroke = item.color || meta.color;
    const dash = item.dash ?? meta.dash ?? 'none';
    const span = el('span');
    const arrow = svg('svg', {width:30, height:14, viewBox:'0 0 30 14', 'aria-hidden':'true'});
    arrow.append(
      svg('line', {
        x1:1, y1:7, x2:26.5, y2:7, stroke, 'stroke-width':2.1,
        'stroke-dasharray':dash || 'none', 'stroke-linecap':'round',
      }),
      svg('path', {
        d:'M19.5 2.2 L28 7 L19.5 11.8', fill:'none', stroke,
        'stroke-width':2.1, 'stroke-linecap':'round', 'stroke-linejoin':'round',
      })
    );
    span.append(arrow, document.createTextNode(item.label));
    return span;
  }));
}
function transform() {
  world.setAttribute('transform', `translate(${camera.x} ${camera.y}) scale(${camera.k})`);
  $('zoom-amount').textContent = `${Math.round(camera.k * 100)}%`;
  stage.style.backgroundPosition = `${camera.x % 20}px ${camera.y % 20}px`;
}
function fitView(initial = false) {
  if (!model) return;
  const w = canvas.clientWidth, h = canvas.clientHeight;
  if (w < 1 || h < 1) return;
  const b = model.bounds, pad = w < 600 ? 14 : 26, top = h < 300 ? 40 : 54, bottom = w < 580 ? 92 : h < 300 ? 48 : 66;
  let k = clamp(Math.min((w - pad * 2) / Math.max(1, b.w), (h - top - bottom) / Math.max(1, b.h)), .05, 1.18);
  const closeUp = initial && w < 580 && k < .6;
  if (closeUp) k = .65;
  camera = {k, x: closeUp ? pad - b.x * k : (w - b.w * k) / 2 - b.x * k, y: (h + top - bottom - b.h * k) / 2 - b.y * k};
  autoFit = !closeUp; transform();
}
function zoom(factor, x = canvas.clientWidth / 2, y = canvas.clientHeight / 2) {
  const k = clamp(camera.k * factor, .05, 3.5), ratio = k / camera.k;
  camera = {x: x - (x - camera.x) * ratio, y: y - (y - camera.y) * ratio, k};
  autoFit = false; transform();
}
function localPoint(event) {
  const r = canvas.getBoundingClientRect();
  return {x: event.clientX - r.left, y: event.clientY - r.top};
}
function toWorld(point) { return {x: (point.x - camera.x) / camera.k, y: (point.y - camera.y) / camera.k}; }

function renderNav() {
  const grouped = new Map();
  for (const b of doc.boards) {
    const proj = projectOf(b);
    if (!grouped.has(proj)) grouped.set(proj, []);
    grouped.get(proj).push(b);
  }
  const sheets = document.createDocumentFragment();
  for (const [proj, list] of grouped.entries()) {
    const hasActive = list.some(b => b.id === boardId);
    const folder = el('details', 'project-folder' + (hasActive ? ' has-active' : ''));
    folder.open = !closedProjects.has(proj);
    const summary = el('summary', 'project-summary');
    const left = el('span', 'project-summary-left');
    left.append(icon('down', 12), el('span', 'project-name', proj));
    const right = el('span', 'project-summary-right');
    right.append(el('span', 'project-count', String(list.length)));
    const addBtn = el('button', 'project-add');
    addBtn.type = 'button'; addBtn.title = `在「${proj}」中新建图稿`;
    addBtn.setAttribute('aria-label', addBtn.title);
    addBtn.append(icon('plus', 12));
    addBtn.onclick = e => { e.preventDefault(); e.stopPropagation(); createBoard(proj); };
    right.append(addBtn);
    summary.append(left, right);
    folder.append(summary);
    folder.addEventListener('toggle', () => {
      if (!folder.isConnected) return;
      if (folder.open) closedProjects.delete(proj);
      else closedProjects.add(proj);
    });
    const body = el('div', 'project-sheets');
    for (const b of list) {
      const btn = el('button', 'sheet' + (b.id === boardId ? ' active' : ''));
      btn.type = 'button'; btn.title = titleOf(b);
      btn.setAttribute('aria-current', b.id === boardId ? 'page' : 'false');
      const tile = el('span', 'mini-board'); tile.append(thumbnail(b));
      const copy = el('span', 'sheet-copy');
      const subRow = el('span', 'sheet-id mono', (b.figureTag ? b.figureTag + ' · ' : '') + readableId(b.id));
      const expInfo = boardExp(b.id);
      if (expInfo?.figures?.length) {
        subRow.append(el('span', 'sheet-exp-dot', `实验 ${expInfo.figures.length}`));
      }
      copy.append(el('span', 'sheet-title', titleOf(b)), subRow);
      btn.append(tile, copy); btn.onclick = () => switchBoard(b.id); body.append(btn);
    }
    folder.append(body);
    sheets.append(folder);
  }
  $('board-list').replaceChildren(sheets);

  const b = board();
  if (viewMode === 'exp') {
    const be = boardExp();
    const figs = be?.figures || [];
    const active = activeExpFig();
    $('layers-heading-text').textContent = '实验图面板';
    $('layer-count').textContent = figs.length;
    const list = document.createDocumentFragment();
    for (const f of figs) {
      const btn = el('button', 'layer-item' + (active?.id === f.id ? ' selected' : ''));
      btn.title = `${f.tag || ''} · ${f.title}`;
      const isGlossary = f.kind === 'e0-glossary';
      const isTable = f.kind === 'e0-table';
      const badgeColor = isGlossary ? colors.green : (isTable ? (colors.teal || colors.purple || colors.green) : (f.status === 'audited' ? colors.blue : colors.orange));
      btn.append(glyphBadge((isGlossary || isTable) ? 'summary' : 'activity', badgeColor), el('span', '', `${f.tag ? f.tag + ' · ' : ''}${f.title}`));
      btn.onclick = () => { navOpen(false); selectExpFig(f.id); };
      list.append(btn);
    }
    $('layer-list').replaceChildren(list);
    return;
  }

  $('layers-heading-text').textContent = '组件目录';
  $('layer-count').textContent = b.nodes.length;

  const list = document.createDocumentFragment();
  if (Array.isArray(b.groups) && b.groups.length) {
    for (const grp of b.groups) {
      const members = b.nodes.filter(n => n.group === grp.id);
      if (!members.length) continue;
      const key = boardId + '-' + grp.id;
      const details = el('details', 'layer-group'); details.open = !closedGroups.has(key);
      const summary = el('summary'); summary.append(icon('down', 12), el('span', '', grp.title));
      details.append(summary);
      details.addEventListener('toggle', () => { if (!details.isConnected) return; if (details.open) closedGroups.delete(key); else closedGroups.add(key); });
      for (const n of members) {
        const active = selected?.type === 'node' && selected.id === n.id;
        const btn = el('button', 'layer-item' + (active ? ' selected' : ''));
        btn.title = `${n.id} · ${n.title || '未命名模块'}`;
        btn.append(glyphBadge(n.type || 'module', colorOf(n)), el('span', '', `${n.step ? n.step + '. ' : ''}${n.title || n.id}`));
        btn.onclick = () => { navOpen(false); selectObject('node', n.id); revealNode(n.id); };
        details.append(btn);
      }
      list.append(details);
    }
    const ungrouped = b.nodes.filter(n => !n.group || !b.groups.some(g => g.id === n.group));
    if (ungrouped.length) {
      const key = boardId + '-_free';
      const details = el('details', 'layer-group'); details.open = !closedGroups.has(key);
      const summary = el('summary'); summary.append(icon('down', 12), el('span', '', '其他组件'));
      details.append(summary);
      details.addEventListener('toggle', () => { if (!details.isConnected) return; if (details.open) closedGroups.delete(key); else closedGroups.add(key); });
      for (const n of ungrouped) {
        const active = selected?.type === 'node' && selected.id === n.id;
        const btn = el('button', 'layer-item' + (active ? ' selected' : ''));
        btn.append(glyphBadge(n.type || 'module', colorOf(n)), el('span', '', `${n.step ? n.step + '. ' : ''}${n.title || n.id}`));
        btn.onclick = () => { navOpen(false); selectObject('node', n.id); revealNode(n.id); };
        details.append(btn);
      }
      list.append(details);
    }
  } else {
    for (const n of b.nodes) {
      const active = selected?.type === 'node' && selected.id === n.id;
      const btn = el('button', 'layer-item' + (active ? ' selected' : ''));
      btn.append(glyphBadge(n.type || 'module', colorOf(n)), el('span', '', `${n.step ? n.step + '. ' : ''}${n.title || n.id}`));
      btn.onclick = () => { navOpen(false); selectObject('node', n.id); revealNode(n.id); };
      list.append(btn);
    }
  }
  $('layer-list').replaceChildren(list);
}

function setViewMode(nextMode, {figId} = {}) {
  const be = boardExp();
  if (nextMode === 'exp' && (!be || !be.figures?.length)) {
    toast('当前图稿为原理参考图，无独立实验面板（Fig. 1 / 2 / 4 / 5 / 6 均已接入实验图）');
    return;
  }
  viewMode = nextMode;
  if (viewMode === 'exp') {
    const figs = be.figures;
    expFigId = (figId && figs.some(f => f.id === figId)) ? figId : (figs.some(f => f.id === expFigId) ? expFigId : figs[0].id);
    expSelectedKey = null;
    if (panelTab !== 'guide') setPanelTab('guide');
  }
  setHash();
  renderAll();
  if (viewMode === 'arch' && autoFit) fitView();
}
function selectExpFig(figId) {
  expFigId = figId;
  expOrderKey = null;
  expSelectedKey = null;
  tableQuery = ''; tableGroup = 'all'; tableSort = {key: null, dir: 'desc'};
  setHash();
  renderAll();
}
let glossQuery = '', glossCat = 'all';
let tableQuery = '', tableGroup = 'all', tableSort = {key: null, dir: 'desc'};

function renderGlossaryView(be, fig, host) {
  const sections = fig.data?.sections || [];
  const nextFig = (be.figures || []).find(f => f.kind !== 'e0-glossary');
  const findFigBySlot = slot => (be.figures || []).find(f => f.slot === slot || f.id === slot);

  const toolbar = el('div', 'gloss-toolbar');
  const searchWrap = el('div', 'gloss-search-wrap');
  const input = document.createElement('input');
  input.type = 'search';
  input.className = 'gloss-search';
  input.placeholder = '搜索方法名、指标、赛道或缩写…';
  input.value = glossQuery;
  input.oninput = () => {
    glossQuery = input.value;
    renderSections();
  };
  searchWrap.append(input);

  const filters = el('div', 'gloss-filters');
  const cats = [{id: 'all', title: '全部'}].concat(sections.map(s => ({id: s.id, title: s.shortTitle || s.title})));
  if (!cats.some(c => c.id === glossCat)) glossCat = 'all';
  const chipBtns = [];
  for (const c of cats) {
    const cb = el('button', 'gloss-chip' + (glossCat === c.id ? ' active' : ''), c.title);
    cb.type = 'button';
    cb.onclick = () => {
      glossCat = c.id;
      chipBtns.forEach(x => x.btn.classList.toggle('active', x.id === glossCat));
      renderSections();
    };
    chipBtns.push({id: c.id, btn: cb});
    filters.append(cb);
  }
  toolbar.append(searchWrap, filters);

  if (nextFig) {
    const nextBtn = el('button', 'gloss-next-btn', `开始看图（${nextFig.slot || 'E1'}）→`);
    nextBtn.type = 'button';
    nextBtn.onclick = () => selectExpFig(nextFig.id);
    toolbar.append(nextBtn);
  }

  const body = el('div', '');
  body.style.display = 'flex';
  body.style.flexDirection = 'column';
  body.style.gap = '14px';

  function renderSections() {
    body.replaceChildren();
    const q = glossQuery.trim().toLowerCase();
    let shown = 0;

    for (const sec of sections) {
      if (glossCat !== 'all' && sec.id !== glossCat) continue;
      const matched = (sec.items || []).filter(it => {
        if (!q) return true;
        const hay = `${it.term || ''} ${it.cn || ''} ${it.badge || ''} ${it.desc || ''} ${(it.refs || []).join(' ')}`.toLowerCase();
        return hay.includes(q);
      });
      if (!matched.length) continue;
      shown += matched.length;

      const box = el('section', 'gloss-section');
      const head = el('div', 'gloss-sec-head');
      head.append(el('h3', '', sec.title), el('span', '', sec.subtitle || `${matched.length} 项`));
      const grid = el('div', 'gloss-grid');

      for (const it of matched) {
        const card = el('div', 'gloss-card');
        const top = el('div', 'gloss-card-top');
        const left = el('div', '');
        const termSpan = mathEl('span', 'gloss-term', it.term || '');
        left.append(termSpan);
        if (it.cn) left.append(el('span', 'gloss-cn', it.cn));
        top.append(left);

        const badgeList = Array.isArray(it.badges) ? it.badges : (it.badge ? [{text: it.badge, tone: it.tone || 'neutral'}] : []);
        if (badgeList.length) {
          const bwrap = el('div', 'gloss-badges');
          for (const b of badgeList) bwrap.append(el('span', `gloss-badge ${b.tone || 'neutral'}`, b.text));
          top.append(bwrap);
        }
        card.append(top);
        card.append(mathEl('p', 'gloss-desc', it.desc || ''));

        if (Array.isArray(it.refs) && it.refs.length) {
          const rwrap = el('div', 'gloss-refs');
          for (const r of it.refs) {
            const slot = typeof r === 'string' ? r : r.slot;
            const label = typeof r === 'string' ? `见 ${r}` : (r.label || `见 ${r.slot}`);
            const target = findFigBySlot(slot);
            if (target) {
              const rb = el('button', 'gloss-ref-btn', label);
              rb.type = 'button';
              rb.title = `跳转到 ${target.tag || target.slot} · ${target.title}`;
              rb.onclick = () => selectExpFig(target.id);
              rwrap.append(rb);
            }
          }
          if (rwrap.childElementCount) card.append(rwrap);
        }
        grid.append(card);
      }
      box.append(head, grid);
      body.append(box);
    }

    if (!shown) {
      body.append(el('div', 'gloss-empty', `未找到包含「${glossQuery}」的名词或指标，请尝试其他关键词。`));
    }
  }

  host.replaceChildren(toolbar, body);
  renderSections();
}

function buildTableMarkdown(tbl, rows) {
  const cols = tbl.columns || [];
  const esc = s => String(s ?? '—').replace(/\|/g, '\\|');
  const head = '| ' + cols.map(c => esc(c.label)).join(' | ') + ' |';
  const sep = '| ' + cols.map(c => (c.align === 'left' ? ':---' : (c.align === 'center' ? ':---:' : '---:'))).join(' | ') + ' |';
  const body = rows.map(r => '| ' + cols.map(c => esc(r.cells?.[c.key] ?? '—')).join(' | ') + ' |');
  return [head, sep, ...body].join('\n');
}

function buildTableLatex(tbl, rows) {
  const cols = tbl.columns || [];
  const esc = s => String(s ?? '—')
    .replace(/\\/g, '\\textbackslash{}')
    .replace(/([%&#_{}])/g, '\\$1')
    .replace(/±/g, '$\\pm$')
    .replace(/↑/g, '$\\uparrow$')
    .replace(/↓/g, '$\\downarrow$')
    .replace(/—/g, '--');
  const alignSpec = cols.map(c => (c.align === 'left' ? 'l' : (c.align === 'center' ? 'c' : 'r'))).join('');
  const lines = [
    `\\begin{table*}[t]`,
    `\\centering`,
    `\\caption{${esc(tbl.title || '')}}`,
    `\\resizebox{\\linewidth}{!}{%`,
    `\\begin{tabular}{${alignSpec}}`,
    `\\toprule`,
  ];
  if (Array.isArray(tbl.colGroups) && tbl.colGroups.length) {
    const parts = tbl.colGroups.map(g => g.span > 1 ? `\\multicolumn{${g.span}}{c}{${esc(g.label || '')}}` : esc(g.label || ''));
    lines.push(parts.join(' & ') + ' \\\\');
    let idx = 1;
    const cmids = [];
    for (const g of tbl.colGroups) {
      const span = Math.max(1, Number(g.span) || 1);
      if (g.label) cmids.push(`\\cmidrule(lr){${idx}-${idx + span - 1}}`);
      idx += span;
    }
    if (cmids.length) lines.push(cmids.join(' '));
  }
  lines.push(cols.map(c => esc(c.label)).join(' & ') + ' \\\\');
  lines.push('\\midrule');
  for (const r of rows) {
    if (r.dividerBefore) lines.push('\\midrule');
    const isHl = r.highlight === 'ours-v3' || r.highlight === 'ours-v2';
    const cells = cols.map((c, ci) => {
      const raw = esc(r.cells?.[c.key] ?? '—');
      return (ci === 0 && isHl) ? `\\textbf{${raw}}` : raw;
    });
    lines.push(cells.join(' & ') + ' \\\\');
  }
  lines.push('\\bottomrule', '\\end{tabular}%', '}', '\\end{table*}');
  return lines.join('\n');
}

function renderSummaryTableView(be, fig, host) {
  const tables = fig.data?.tables || [];
  if (!tables.length) { host.replaceChildren(el('div', 'gloss-empty', '暂无总表数据。')); return; }
  const activeTbl = tables.find(t => t.id === expOrderKey) || tables.find(t => t.id === fig.data?.defaultTable) || tables[0];
  expOrderKey = activeTbl.id;

  const wrap = el('div', 'tbl-wrap');

  // Optional KPI ribbon
  if (Array.isArray(activeTbl.kpis) && activeTbl.kpis.length) {
    const kpiRow = el('div', 'tbl-kpi-row');
    for (const k of activeTbl.kpis) {
      const card = el('div', 'tbl-kpi ' + (k.tone || 'teal'));
      card.append(
        el('span', 'tbl-kpi-label', k.label || ''),
        el('strong', 'tbl-kpi-val', k.value || ''),
        el('span', 'tbl-kpi-sub', k.sub || '')
      );
      kpiRow.append(card);
    }
    wrap.append(kpiRow);
  }

  // Toolbar: search + paradigm filters + copy Markdown / LaTeX
  const toolbar = el('div', 'tbl-toolbar');
  const searchWrap = el('div', 'gloss-search-wrap');
  const input = document.createElement('input');
  input.type = 'search';
  input.className = 'gloss-search';
  input.placeholder = '筛选方法名、范式或年份…';
  input.value = tableQuery;
  input.oninput = () => { tableQuery = input.value; renderBody(); };
  searchWrap.append(input);
  toolbar.append(searchWrap);

  const groups = activeTbl.groups || [];
  if (groups.length) {
    const filters = el('div', 'gloss-filters');
    const allGroups = [{id: 'all', label: '全部'}].concat(groups);
    if (!allGroups.some(g => g.id === tableGroup)) tableGroup = 'all';
    const btns = [];
    for (const g of allGroups) {
      const cb = el('button', 'gloss-chip' + (tableGroup === g.id ? ' active' : ''), g.label);
      cb.type = 'button';
      cb.onclick = () => {
        tableGroup = g.id;
        btns.forEach(x => x.btn.classList.toggle('active', x.id === tableGroup));
        renderBody();
      };
      btns.push({id: g.id, btn: cb});
      filters.append(cb);
    }
    toolbar.append(filters);
  }

  const actions = el('div', 'tbl-actions');
  const resetBtn = el('button', 'tbl-copy-btn', '恢复默认排序');
  resetBtn.type = 'button';
  resetBtn.hidden = !tableSort.key;
  resetBtn.onclick = () => { tableSort = {key: null, dir: 'desc'}; resetBtn.hidden = true; renderBody(); };
  const copyMdBtn = el('button', 'tbl-copy-btn', '复制 Markdown');
  copyMdBtn.type = 'button';
  const copyTexBtn = el('button', 'tbl-copy-btn', '复制 LaTeX 三线表');
  copyTexBtn.type = 'button';
  actions.append(resetBtn, copyMdBtn, copyTexBtn);
  toolbar.append(actions);
  wrap.append(toolbar);

  const card = el('div', 'tbl-card');
  const head = el('div', 'tbl-card-head');
  head.append(el('h3', '', activeTbl.title || ''), el('span', '', activeTbl.subtitle || ''));
  const scrollBox = el('div', 'tbl-scroll');
  card.append(head, scrollBox);
  if (activeTbl.footnote) card.append(el('div', 'tbl-footnote', activeTbl.footnote));
  wrap.append(card);
  host.replaceChildren(wrap);

  // Precompute best-in-column across ALL non-ref rows of activeTbl
  const cols = activeTbl.columns || [];
  const allRows = activeTbl.rows || [];
  const bestMap = new Map();
  for (const c of cols) {
    if (!c.dir) continue;
    let best = null;
    for (const r of allRows) {
      if (r.isRef) continue;
      const v = r.sort?.[c.key];
      if (typeof v !== 'number' || !Number.isFinite(v)) continue;
      if (best === null || (c.dir === 'up' ? v > best : v < best)) best = v;
    }
    if (best !== null) bestMap.set(c.key, best);
  }

  let currentRows = allRows;
  copyMdBtn.onclick = async () => {
    try { await navigator.clipboard.writeText(buildTableMarkdown(activeTbl, currentRows)); toast('已复制 Markdown 总表'); }
    catch { toast('请手动复制'); }
  };
  copyTexBtn.onclick = async () => {
    try { await navigator.clipboard.writeText(buildTableLatex(activeTbl, currentRows)); toast('已复制 LaTeX booktabs 三线表'); }
    catch { toast('请手动复制'); }
  };

  function renderBody() {
    const q = tableQuery.trim().toLowerCase();
    let rows = allRows.filter(r => {
      if (tableGroup !== 'all' && r.group !== tableGroup) return false;
      if (!q) return true;
      const hay = [r.id, r.name, r.paradigm, r.notes, ...Object.values(r.cells || {})].filter(Boolean).join(' ').toLowerCase();
      return hay.includes(q);
    });
    if (tableSort.key) {
      const sk = tableSort.key, sd = tableSort.dir;
      rows = [...rows].sort((a, b) => {
        const av = a.sort?.[sk], bv = b.sort?.[sk];
        const aOk = typeof av === 'number' && Number.isFinite(av);
        const bOk = typeof bv === 'number' && Number.isFinite(bv);
        if (!aOk && !bOk) return 0;
        if (!aOk) return 1;
        if (!bOk) return -1;
        return sd === 'asc' ? av - bv : bv - av;
      });
    }
    currentRows = rows;
    resetBtn.hidden = !tableSort.key;

    if (!rows.length) {
      scrollBox.replaceChildren(el('div', 'gloss-empty', '未找到匹配方案，请调整筛选条件。'));
      return;
    }

    const tblEl = el('table', 'master-table');
    const thead = el('thead');
    if (Array.isArray(activeTbl.colGroups) && activeTbl.colGroups.length) {
      const trGrp = el('tr', 'super-head');
      for (const g of activeTbl.colGroups) {
        const th = el('th', '', g.label || '');
        if (g.span > 1) th.colSpan = g.span;
        if (g.color) th.style.color = g.color;
        trGrp.append(th);
      }
      thead.append(trGrp);
    }
    const trHead = el('tr');
    for (const c of cols) {
      const canSort = allRows.some(r => typeof r.sort?.[c.key] === 'number');
      const alignCls = c.align === 'left' ? 'align-left' : (c.align === 'center' ? 'align-center' : '');
      const th = el('th', [alignCls, canSort ? 'sortable' : ''].filter(Boolean).join(' '));
      th.append(document.createTextNode(c.label || ''));
      if (canSort) {
        const ind = el('span', 'sort-ind', tableSort.key === c.key ? (tableSort.dir === 'asc' ? '▲' : '▼') : '↕');
        if (tableSort.key !== c.key) ind.style.opacity = '0.35';
        th.append(ind);
        th.title = '点击按此列排序';
        th.onclick = () => {
          if (tableSort.key === c.key) {
            tableSort.dir = tableSort.dir === 'desc' ? 'asc' : 'desc';
          } else {
            tableSort = {key: c.key, dir: c.dir === 'down' ? 'asc' : 'desc'};
          }
          renderBody();
        };
      }
      trHead.append(th);
    }
    thead.append(trHead);
    tblEl.append(thead);

    const tbody = el('tbody');
    for (const r of rows) {
      const rowKey = `tbl:${activeTbl.id}:${r.id}`;
      const cls = [];
      if (r.highlight) cls.push('hl-' + r.highlight);
      if (r.isRef) cls.push('hl-ref');
      if (r.dividerBefore && !tableSort.key && tableGroup === 'all' && !q) cls.push('divider-before');
      if (expSelectedKey === rowKey) cls.push('selected');
      const tr = el('tr', cls.join(' '));
      tr.onclick = () => {
        expSelectedKey = (expSelectedKey === rowKey) ? null : rowKey;
        if (expSelectedKey && !panelOpen && !paperMode) setPanelOpen(true);
        renderBody();
        renderExpGuide();
      };
      cols.forEach((c, ci) => {
        const alignCls = c.align === 'left' ? 'align-left' : (c.align === 'center' ? 'align-center' : '');
        const num = r.sort?.[c.key];
        const isBest = !r.isRef && bestMap.has(c.key) && typeof num === 'number' && Math.abs(num - bestMap.get(c.key)) < 1e-6;
        const tdCls = [alignCls, ci === 0 ? 'cell-name' : '', isBest ? 'cell-best' : ''].filter(Boolean).join(' ');
        const td = el('td', tdCls);
        td.append(document.createTextNode(String(r.cells?.[c.key] ?? '—')));
        if (ci === 0 && Array.isArray(r.badges) && r.badges.length) {
          const bwrap = el('span', 'row-badges');
          for (const b of r.badges) bwrap.append(el('span', 'gloss-badge ' + (b.tone || 'neutral'), b.text));
          td.append(bwrap);
        }
        tr.append(td);
      });
      tbody.append(tr);
    }
    tblEl.append(tbody);
    scrollBox.replaceChildren(tblEl);
  }
  renderBody();
}

function renderExpStage() {
  const be = boardExp();
  const fig = activeExpFig();
  const tabsHost = $('exp-tabs'), toolsHost = $('exp-tools'), svgHost = $('exp-canvas'), glossHost = $('exp-glossary'), vp = $('exp-viewport');
  tabsHost.replaceChildren(); toolsHost.replaceChildren(); svgHost.replaceChildren(); glossHost.replaceChildren();
  glossHost.classList.remove('table-mode');
  if (!be || !fig) return;

  for (const f of be.figures) {
    const btn = el('button', 'exp-tab' + (f.id === fig.id ? ' active' : ''));
    btn.type = 'button'; btn.setAttribute('role', 'tab'); btn.setAttribute('aria-selected', String(f.id === fig.id));
    btn.append(
      el('span', 'exp-status-dot' + (f.status === 'running' ? ' running' : '')),
      el('span', 'exp-pill-tag', f.slot || f.tag || ''),
      el('span', '', f.title.split('：')[0])
    );
    btn.onclick = () => selectExpFig(f.id);
    tabsHost.append(btn);
  }

  if (fig.kind === 'e0-glossary') {
    const stPill = el('span', 'guide-pill frozen', '📖 读图前置词典');
    toolsHost.append(stPill);
    vp.classList.add('glossary-mode');
    svgHost.hidden = true;
    glossHost.hidden = false;
    renderGlossaryView(be, fig, glossHost);
    return;
  }

  if (fig.kind === 'e0-table') {
    const tables = fig.data?.tables || [];
    if (!tables.some(t => t.id === expOrderKey)) expOrderKey = fig.data?.defaultTable || tables[0]?.id || null;
    for (const t of tables) {
      const ob = el('button', 'exp-order-btn' + (expOrderKey === t.id ? ' active' : ''), t.tabLabel || t.title);
      ob.type = 'button';
      ob.onclick = () => {
        expOrderKey = t.id; expSelectedKey = null;
        tableQuery = ''; tableGroup = 'all'; tableSort = {key: null, dir: 'desc'};
        renderExpStage(); renderExpGuide();
      };
      toolsHost.append(ob);
    }
    toolsHost.append(el('span', 'guide-pill frozen', '📊 已审计总表'));
    vp.classList.add('glossary-mode');
    glossHost.classList.add('table-mode');
    svgHost.hidden = true;
    glossHost.hidden = false;
    renderSummaryTableView(be, fig, glossHost);
    return;
  }

  vp.classList.remove('glossary-mode');
  glossHost.hidden = true;
  svgHost.hidden = false;

  // Unified multi-view switcher (for E2 safety/stability toggle and E3 track/order matrices)
  const views = fig.data?.views;
  if (views && Object.keys(views).length > 1) {
    if (!views[expOrderKey]) expOrderKey = fig.data.defaultView || Object.keys(views)[0];
    for (const [k, vw] of Object.entries(views)) {
      const ob = el('button', 'exp-order-btn' + (expOrderKey === k ? ' active' : ''), vw.label || k);
      ob.type = 'button';
      ob.onclick = () => { expOrderKey = k; expSelectedKey = null; renderExpStage(); renderExpGuide(); };
      toolsHost.append(ob);
    }
  } else if (views && Object.keys(views).length === 1) {
    expOrderKey = Object.keys(views)[0];
  }
  const stPill = el('span', 'guide-pill ' + (fig.status === 'audited' ? 'frozen' : 'trainable'),
    fig.status === 'audited' ? '✓ 已审计实证' : '⏳ 服务器运行中');
  toolsHost.append(stPill);

  const rendered = renderExperimentFigure(fig, {viewKey: expOrderKey, orderKey: expOrderKey, selectedKey: expSelectedKey});
  svgHost.setAttribute('viewBox', `0 0 ${rendered.w} ${rendered.h}`);
  svgHost.append(rendered.node);
}

function renderExpGuide() {
  const host = $('guide-body');
  host.replaceChildren();
  const be = boardExp();
  const fig = activeExpFig();
  if (!be || !fig) return;

  // Interactive clicked item detail (E1 curve / E2 scatter point / E3 matrix cell / E4 row)
  if (expSelectedKey) {
    const back = button('返回本图总体解读', 'undo', () => { expSelectedKey = null; renderExpStage(); renderExpGuide(); }, 'guide-back');
    host.append(back);

    if (expSelectedKey.startsWith('e1:')) {
      const [, pid, armName] = expSelectedKey.split(':');
      const panel = fig.data?.panels?.find(p => p.id === pid);
      const s = panel?.series?.find(x => x.arm === armName);
      if (s) {
        const kicker = el('div', 'guide-kicker');
        kicker.append(el('span', 'guide-pill kind', panel.title), el('span', 'guide-pill frozen', s.regime || 'Continual'));
        host.append(kicker, el('h2', 'guide-title', s.label || s.arm), el('p', 'guide-sub', `终态第 ${s.mean.length} 阶段均分 = ${s.mean.at(-1).toFixed(2)} ± ${(s.std?.at(-1) || 0).toFixed(2)}%`));
        const tblSec = el('section', 'guide-section');
        tblSec.append(el('h3', '', '逐阶段累积已学 Val F1（Mean ± SD）'));
        const tbl = el('table', 'exp-seq-table');
        const thead = el('thead'), tr0 = el('tr');
        for (const h of ['阶段', 'Mean F1', '± SD']) tr0.append(el('th', '', h));
        thead.append(tr0); tbl.append(thead);
        const tb = el('tbody');
        s.mean.forEach((m, idx) => {
          const tr = el('tr');
          tr.append(el('td', '', `S${idx + 1} · ${panel.stages[idx]}`), el('td', '', `${m.toFixed(2)}%`), el('td', '', `±${(s.std?.[idx] || 0).toFixed(2)}`));
          tb.append(tr);
        });
        tbl.append(tb); tblSec.append(tbl); host.append(tblSec);
        return;
      }
    } else if (expSelectedKey.startsWith('e2:')) {
      const [, vk, pid, armName] = expSelectedKey.split(':');
      const panel = fig.data?.views?.[vk]?.panels?.find(p => p.id === pid);
      const pt = panel?.points?.find(x => x.arm === armName);
      if (pt) {
        const a = pt.detail || {};
        const kicker = el('div', 'guide-kicker');
        kicker.append(el('span', 'guide-pill kind', panel.title), el('span', 'guide-pill frozen', pt.regime || 'Arm'));
        host.append(kicker, el('h2', 'guide-title', pt.arm), el('p', 'guide-sub', `${panel.xLabel}: ${pt.x.toFixed(2)} · ${panel.yLabel}: ${pt.y.toFixed(2)}`));
        const dlSec = el('section', 'guide-section');
        dlSec.append(el('h3', '', '核心审计汇总'));
        const dl = el('div', 'detail-list');
        const rows = [];
        if (typeof a.params === 'number') rows.push(['活跃共享参数', a.params.toLocaleString()]);
        if (typeof a.all8Mean === 'number') rows.push(['All-8 Mean ± SD', `${a.all8Mean.toFixed(2)} ± ${a.all8Std.toFixed(2)}%`]);
        else if (typeof a.mean === 'number') rows.push(['Final Mean', `${a.mean.toFixed(2)}${typeof a.std === 'number' ? ' ± ' + a.std.toFixed(2) : ''}%`]);
        if (typeof a.subsetMean === 'number') rows.push([a.subsetLabel || 'Subset Mean', `${a.subsetMean.toFixed(2)}%`]);
        if (typeof a.retentionPct === 'number') rows.push(['独立上限保持率', `${a.retentionPct.toFixed(1)}%`]);
        if (typeof a.fwdMean === 'number') rows.push(['正向 / 反向均分', `${a.fwdMean.toFixed(2)}% / ${a.revMean.toFixed(2)}%`]);
        else if (typeof a.fwd === 'number') rows.push(['正向 / 反向均分', `${a.fwd.toFixed(2)}% / ${a.rev.toFixed(2)}%`]);
        if (typeof a.bwtMean === 'number') rows.push(['后向迁移 BWT', `${a.bwtMean >= 0 ? '+' : ''}${a.bwtMean.toFixed(2)} pp`]);
        if (typeof a.s1FprMean === 'number') rows.push(['反事实 S1-FPR', `${a.s1FprMean.toFixed(2)}%`]);
        if (typeof a.fprMean === 'number') rows.push(['平均 Val FPR', `${a.fprMean.toFixed(2)}%`]);
        else if (typeof a.meanFpr === 'number') rows.push(['平均 Val FPR', `${a.meanFpr.toFixed(2)}%`]);
        if (typeof a.pairCleanMean === 'number') rows.push(['Pair-Clean', `${a.pairCleanMean.toFixed(2)}%`]);
        if (typeof a.worstSeq === 'number') rows.push(['最差单序列底线', `${a.worstSeq.toFixed(2)}%`]);
        for (const [k, v] of rows) { const r = el('dl', 'detail-row'); r.append(el('dt', '', k), el('dd', '', v)); dl.append(r); }
        dlSec.append(dl); host.append(dlSec);

        if (Array.isArray(a.sequences) && a.sequences.length) {
          const tblSec = el('section', 'guide-section');
          tblSec.append(el('h3', '', `${a.sequences.length} 条独立序列原始结果`));
          const tbl = el('table', 'exp-seq-table');
          const hasBwt = typeof a.sequences[0].bwt === 'number';
          const hasFpr = typeof a.sequences[0].fpr === 'number';
          const hasS1 = typeof a.sequences[0].s1Fpr === 'number';
          const thead = el('thead'), tr0 = el('tr');
          for (const h of ['Seed / 序', 'Final F1', ...(hasBwt ? ['BWT'] : []), ...(hasFpr ? ['FPR'] : []), ...(hasS1 ? ['S1-FPR'] : [])]) tr0.append(el('th', '', h));
          thead.append(tr0); tbl.append(thead);
          const tb = el('tbody');
          for (const s of a.sequences) {
            const tr = el('tr');
            tr.append(
              el('td', '', `s${s.seed} · ${s.order === 'forward' ? '正' : '反'}`),
              el('td', '', `${s.f1.toFixed(2)}%`),
              ...(hasBwt ? [el('td', '', `${s.bwt.toFixed(1)}`)] : []),
              ...(hasFpr ? [el('td', '', `${s.fpr.toFixed(1)}%`)] : []),
              ...(hasS1 ? [el('td', '', `${s.s1Fpr.toFixed(1)}%`)] : [])
            );
            tb.append(tr);
          }
          tbl.append(tb); tblSec.append(tbl); host.append(tblSec);
        }
        return;
      }
    } else if (expSelectedKey.startsWith('e3:')) {
      const [, vk, side, si, sj] = expSelectedKey.split(':');
      const vw = fig.data?.views?.[vk];
      const mat = vw?.[side];
      const i = Number(si), j = Number(sj);
      if (mat) {
        const f1 = mat.retention[i][j], initF1 = mat.retention[j][j], drift = mat.drift[i][j];
        const kicker = el('div', 'guide-kicker');
        kicker.append(el('span', 'guide-pill kind', mat.title || mat.arm), el('span', 'guide-pill ' + (Math.abs(drift || 0) < 0.05 ? 'frozen' : 'trainable'), i === j ? '初学对角格' : `漂移 ${drift >= 0 ? '+' : ''}${drift.toFixed(1)} pp`));
        host.append(kicker, el('h2', 'guide-title', `Stage ${i + 1} (${vw.stages[i]}) → Task ${vw.tasks[j]}`));
        const dlSec = el('section', 'guide-section');
        dlSec.append(el('h3', '', '矩阵单元格审计数值'));
        const dl = el('div', 'detail-list');
        for (const [k, v] of [
          ['当前阶段 Val F1 (R_{i,j})', `${f1.toFixed(1)}%`],
          ['初学时刻 Val F1 (R_{j,j})', `${initF1.toFixed(1)}%`],
          ['遗忘漂移 ΔF1_{i,j}', `${drift >= 0 ? '+' : ''}${drift.toFixed(1)} pp`],
          ['视图与平均 BWT', `${vw.label} · ${mat.bwtMean.toFixed(2)} pp`],
        ]) { const r = el('dl', 'detail-row'); r.append(el('dt', '', k), el('dd', '', v)); dl.append(r); }
        dlSec.append(dl); host.append(dlSec);
        return;
      }
    } else if (expSelectedKey.startsWith('e4:')) {
      const parts = expSelectedKey.split(':');
      const side = parts[1] === 'right' ? 'right' : 'left';
      const key = parts.slice(2).join(':');
      const panel = fig.data?.[side];
      const row = (panel?.rows || []).find(r => r.key === key);
      if (row) {
        if (row.detail) {
          const item = row.detail;
          const kicker = el('div', 'guide-kicker');
          kicker.append(el('span', 'guide-pill kind', item.track), el('span', 'guide-pill ' + (item.gamma >= 0.5 ? 'trainable' : 'frozen'), `Auto Route: ${item.route} (γ=${item.gamma})`));
          host.append(kicker, el('h2', 'guide-title', `${item.label} (${item.task})`), el('p', 'guide-sub', `Fused Val F1 = ${item.dualF1.toFixed(2)}% · FPR = ${item.dualFpr.toFixed(2)}%`));
          const dlSec = el('section', 'guide-section');
          dlSec.append(el('h3', '', '双尺度单任务审计对比'));
          const dl = el('div', 'detail-list');
          const rows = [
            [item.branchALabel || 'Branch A', `F1 ${item.macroF1.toFixed(2)}% · FPR ${item.macroFpr.toFixed(2)}%`],
            [item.branchBLabel || 'Branch B', `F1 ${item.microF1.toFixed(2)}% · FPR ${item.microFpr.toFixed(2)}%`],
            ['Branch B − A 差值', `${item.diffPP >= 0 ? '+' : ''}${item.diffPP.toFixed(2)} pp`],
            ['自动选路结果', `${item.route}（单路提交时未选中路整路回滚，新增稳定单元 = 0）`],
          ];
          if (item.s1Fpr !== null && item.s1Fpr !== undefined) rows.push(['反事实对照 FPR', `Base ${(item.macroS1Fpr ?? 0).toFixed(2)}% → Auto ${item.s1Fpr.toFixed(2)}%`]);
          for (const [k, v] of rows) { const r = el('dl', 'detail-row'); r.append(el('dt', '', k), el('dd', '', v)); dl.append(r); }
          dlSec.append(dl); host.append(dlSec);
          return;
        }
        const a = row.armDetail || {};
        const kicker = el('div', 'guide-kicker');
        kicker.append(el('span', 'guide-pill kind', panel.title));
        if (a.regime) kicker.append(el('span', 'guide-pill frozen', a.regime));
        host.append(kicker, el('h2', 'guide-title', row.label), el('p', 'guide-sub', `Mean ± SD = ${row.rightNote || ''}%`));
        if (Object.keys(a).length) {
          const dlSec = el('section', 'guide-section');
          dlSec.append(el('h3', '', '核心审计指标'));
          const dl = el('div', 'detail-list');
          const rows = [];
          if (typeof a.params === 'number') rows.push(['活跃共享参数', a.params.toLocaleString()]);
          if (typeof a.retentionPct === 'number') rows.push(['独立上限保持率', `${a.retentionPct.toFixed(1)}%`]);
          if (a.bwtMean !== null && typeof a.bwtMean === 'number') rows.push(['后向迁移 BWT', `${a.bwtMean >= 0 ? '+' : ''}${a.bwtMean.toFixed(2)} pp`]);
          if (typeof a.fprMean === 'number') rows.push(['平均 Val FPR', `${a.fprMean.toFixed(2)}%`]);
          if (typeof a.s1FprMean === 'number') rows.push(['反事实 S1-FPR', `${a.s1FprMean.toFixed(2)}%`]);
          if (typeof a.pairCleanMean === 'number') rows.push(['Pair-Clean', `${a.pairCleanMean.toFixed(2)}%`]);
          if (typeof a.worstSeq === 'number') rows.push(['最差单序列底线', `${a.worstSeq.toFixed(2)}%`]);
          for (const [k, v] of rows) { const r = el('dl', 'detail-row'); r.append(el('dt', '', k), el('dd', '', v)); dl.append(r); }
          dlSec.append(dl); host.append(dlSec);
        }
        if (Array.isArray(row.seqs) && row.seqs.length) {
          const tblSec = el('section', 'guide-section');
          tblSec.append(el('h3', '', `${row.seqs.length} 条独立运行明细`));
          const tbl = el('table', 'exp-seq-table');
          const hasBwt = typeof row.seqs[0].bwt === 'number';
          const hasFpr = typeof row.seqs[0].fpr === 'number';
          const thead = el('thead'), tr0 = el('tr');
          for (const h of ['Seed / 序', 'Final F1', ...(hasBwt ? ['BWT'] : []), ...(hasFpr ? ['FPR'] : [])]) tr0.append(el('th', '', h));
          thead.append(tr0); tbl.append(thead);
          const tb = el('tbody');
          for (const s of row.seqs) {
            const ordLbl = s.order === 'forward' ? '正' : (s.order === 'reverse' ? '反' : '联合');
            const tr = el('tr');
            tr.append(
              el('td', '', `s${s.seed} · ${ordLbl}`),
              el('td', '', `${s.f1.toFixed(2)}%`),
              ...(hasBwt ? [el('td', '', `${s.bwt.toFixed(1)}`)] : []),
              ...(hasFpr ? [el('td', '', `${s.fpr.toFixed(1)}%`)] : [])
            );
            tb.append(tr);
          }
          tbl.append(tb); tblSec.append(tbl); host.append(tblSec);
        }
        return;
      }
    } else if (expSelectedKey.startsWith('tbl:')) {
      const parts = expSelectedKey.split(':');
      const tblId = parts[1];
      const rowId = parts.slice(2).join(':');
      const tbl = (fig.data?.tables || []).find(t => t.id === tblId);
      const row = (tbl?.rows || []).find(r => r.id === rowId);
      if (row) {
        const kicker = el('div', 'guide-kicker');
        kicker.append(el('span', 'guide-pill kind', tbl.tabLabel || '汇总总表'));
        if (row.paradigm) kicker.append(el('span', 'guide-pill frozen', row.paradigm));
        host.append(kicker, el('h2', 'guide-title', row.name || row.id));
        if (row.subtitle) host.append(el('p', 'guide-sub', row.subtitle));
        if (row.notes) {
          const nSec = el('section', 'guide-section');
          nSec.append(el('h3', '', '方法定位与核心观察'), renderProse(row.notes));
          host.append(nSec);
        }
        if (Array.isArray(row.details) && row.details.length) {
          const dlSec = el('section', 'guide-section');
          dlSec.append(el('h3', '', '关键审计数值'));
          const dl = el('div', 'detail-list');
          for (const d of row.details) {
            const r = el('dl', 'detail-row');
            r.append(el('dt', '', d.k), el('dd', '', d.v));
            dl.append(r);
          }
          dlSec.append(dl); host.append(dlSec);
        }
        const renderSeqTable = (title, seqs) => {
          if (!Array.isArray(seqs) || !seqs.length) return;
          const tblSec = el('section', 'guide-section');
          tblSec.append(el('h3', '', title));
          const st = el('table', 'exp-seq-table');
          const hasBwt = typeof seqs[0].bwt === 'number';
          const hasFpr = typeof seqs[0].fpr === 'number';
          const hasKc = typeof seqs[0].macroKc === 'number';
          const th = el('thead'), tr0 = el('tr');
          for (const h of ['Seed / 序', 'F1', ...(hasBwt ? ['BWT'] : []), ...(hasFpr ? ['FPR'] : []), ...(hasKc ? ['M-KC'] : [])]) tr0.append(el('th', '', h));
          th.append(tr0); st.append(th);
          const tb = el('tbody');
          for (const s of seqs) {
            const ordLbl = s.order === 'forward' ? '正' : (s.order === 'reverse' ? '反' : '联合');
            const tr = el('tr');
            tr.append(
              el('td', '', `s${s.seed} · ${ordLbl}`),
              el('td', '', `${s.f1.toFixed(2)}%`),
              ...(hasBwt ? [el('td', '', `${s.bwt.toFixed(1)}`)] : []),
              ...(hasFpr ? [el('td', '', `${s.fpr.toFixed(1)}%`)] : []),
              ...(hasKc ? [el('td', '', `${s.macroKc.toFixed(1)}%`)] : [])
            );
            tb.append(tr);
          }
          st.append(tb); tblSec.append(st); host.append(tblSec);
        };
        if (Array.isArray(row.seqGroups)) {
          for (const sg of row.seqGroups) renderSeqTable(sg.title || '逐序列明细', sg.seqs);
        }
        renderSeqTable('逐序列明细', row.seqs);
        if (Array.isArray(row.refs) && row.refs.length) {
          const refSec = el('section', 'guide-section');
          refSec.append(el('h3', '', '跳转到对应实证图'));
          const refsRow = el('div', 'gloss-refs');
          for (const slot of row.refs) {
            const target = (be.figures || []).find(f => f.slot === slot || f.id === slot);
            if (!target) continue;
            const rb = el('button', 'gloss-ref-btn', `见 ${target.slot || slot}`);
            rb.type = 'button';
            rb.onclick = () => selectExpFig(target.id);
            refsRow.append(rb);
          }
          refSec.append(refsRow); host.append(refSec);
        }
        return;
      }
    }
  }

  // Default Figure Overview + Finding-First LaTeX Caption
  const tip = el('div', 'guide-tip');
  tip.append(
    icon('select', 14),
    el('span', '', fig.kind === 'e0-glossary'
      ? '本页是读图前置名词词典：先看清指标方向（↑越高越好 / ↓越低越好）与方法简称，点击条目中的「见 E*」可直接跳到对应实验图。'
      : (fig.kind === 'e0-table'
        ? '本页是实验汇总总表：顶部可切换子表视图，点击任意列头可排序，点击任意行在右侧查看多 Seed 原始明细，右上角支持直接导出 SVG / 300 DPI PNG 或复制 LaTeX 三线表。'
        : '点击图中任意数据点、曲线、任务行或矩阵格，即可下钻查看精确多 Seed 审计明细。'))
  );
  host.append(tip);

  const kicker = el('div', 'guide-kicker');
  if (fig.tag) kicker.append(el('span', 'guide-pill step', fig.tag));
  kicker.append(el('span', 'guide-pill kind', `协议 ${be.protocol}`));
  kicker.append(el('span', 'guide-pill ' + (fig.status === 'audited' ? 'frozen' : 'trainable'), fig.status === 'audited' ? '已审计' : '运行中'));
  host.append(kicker, el('h2', 'guide-title', fig.title));
  if (fig.subtitle) host.append(mathEl('p', 'guide-sub', fig.subtitle));

  if (fig.latexCaption) {
    const capSec = el('section', 'guide-section');
    capSec.append(el('h3', '', '顶刊英文 Caption（Finding-First，可直接贴入 LaTeX）'));
    const box = el('div', 'latex-box');
    box.append(el('div', '', fig.latexCaption));
    const row = el('div', 'latex-copy-row');
    row.append(button('复制英文 Caption', 'copy', async () => {
      try { await navigator.clipboard.writeText(fig.latexCaption); toast('已复制 LaTeX 英文 Caption'); }
      catch { toast('请手动选中复制'); }
    }, 'subtle-button'));
    box.append(row);
    capSec.append(box);
    host.append(capSec);
  }

  const ovSec = el('section', 'guide-section');
  ovSec.append(el('h3', '', '实验结论与读图要点'), renderProse(fig.overview || ''));
  host.append(ovSec);

  if (Array.isArray(fig.highlights) && fig.highlights.length) {
    const hlSec = el('section', 'guide-section');
    hlSec.append(el('h3', '', '已审计核心发现'));
    for (const h of fig.highlights) {
      const card = el('div', 'highlight-card');
      card.append(el('strong', '', h.title), el('p', '', h.text));
      hlSec.append(card);
    }
    host.append(hlSec);
  }
}

function renderAll(keepForm = false) {
  const b = board();
  const be = boardExp();
  const hasExp = Boolean(be && be.figures?.length);
  if (viewMode === 'exp' && !hasExp) viewMode = 'arch';

  $('view-arch').classList.toggle('active', viewMode === 'arch');
  $('view-arch').setAttribute('aria-selected', String(viewMode === 'arch'));
  $('view-exp').classList.toggle('active', viewMode === 'exp');
  $('view-exp').setAttribute('aria-selected', String(viewMode === 'exp'));
  $('view-exp').disabled = !hasExp;
  const badge = $('exp-badge');
  if (hasExp) { badge.textContent = be.figures.length; badge.hidden = false; } else badge.hidden = true;

  const isExp = viewMode === 'exp';
  $('stage').hidden = isExp;
  $('exp-stage').hidden = !isExp;
  $('tab-edit').hidden = isExp;
  if (isExp && panelTab !== 'guide') { panelTab = 'guide'; $('tab-guide').classList.add('active'); $('guide-body').hidden = false; $('properties').hidden = true; }

  const fig = isExp ? activeExpFig() : null;
  $('doc-category').textContent = `${projectOf(b)} · ${isExp ? '顶刊实验图' : '论文架构图'}`;
  $('board-title').textContent = isExp && fig ? fig.title : titleOf(b);
  $('board-subtitle').textContent = isExp && fig ? (fig.subtitle || '') : (b.subtitle || '');
  $('board-code').textContent = isExp && fig ? `${be.protocol} / ${fig.id}` : readableId(b.id);
  const figTag = $('board-figtag');
  const tagText = isExp && fig ? (fig.tag || b.figureTag) : b.figureTag;
  if (tagText) { figTag.textContent = tagText; figTag.hidden = false; } else figTag.hidden = true;
  document.title = (isExp && fig ? fig.title : titleOf(b)) + ' · 论文框架图工作台';

  if (isExp && fig) {
    $('stats').textContent = `${be.protocol} · ${be.figures.length} 张实验图 · ${fig.status === 'audited' ? '已审计实证' : '服务器运行中'}`;
    renderExpGuide();
    renderNav();
    renderExpStage();
  } else {
    const gCount = (b.groups || []).length;
    $('stats').textContent = `${gCount ? gCount + ' 个阶段 · ' : ''}${b.nodes.length} 个组件 · ${b.edges.length} 条流程线`;
    renderPanel(keepForm);
    renderNav(); drawGraph();
  }
  updateHistory(); updateTool();
}
function switchBoard(id, {nextView, figId} = {}) {
  const target = doc.boards.find(b => b.id === id);
  if (!target) return;
  closedProjects.delete(projectOf(target));
  navOpen(false); boardId = id; selected = null; connectFrom = null; fieldGroup = null; mode = 'select'; expSelectedKey = null; glossQuery = ''; glossCat = 'all'; tableQuery = ''; tableGroup = 'all'; tableSort = {key: null, dir: 'desc'};
  const be = boardExp(id);
  if (nextView === 'exp' && be?.figures?.length) {
    viewMode = 'exp';
    expFigId = (figId && be.figures.some(f => f.id === figId)) ? figId : be.figures[0].id;
  } else if (viewMode === 'exp' && (!be || !be.figures?.length)) {
    viewMode = 'arch';
    toast('该图稿暂未接入实验图，已切换回架构图');
  } else if (viewMode === 'exp' && be?.figures?.length) {
    expFigId = (figId && be.figures.some(f => f.id === figId)) ? figId : be.figures[0].id;
  }
  autoFit = true; setHash(); renderAll();
  if (viewMode === 'arch') fitView(true);
}
function navOpen(open) {
  $('navigator').classList.toggle('open', open); $('nav-scrim').hidden = !open;
  $('toggle-nav').setAttribute('aria-expanded', String(open));
}
function setPanelOpen(open) {
  panelOpen = open;
  $('inspector').hidden = !panelOpen;
  $('toggle-panel').setAttribute('aria-pressed', String(panelOpen));
  if (autoFit) requestAnimationFrame(() => fitView());
}
function setPanelTab(tab) {
  panelTab = tab;
  $('tab-guide').classList.toggle('active', tab === 'guide');
  $('tab-guide').setAttribute('aria-selected', String(tab === 'guide'));
  $('tab-edit').classList.toggle('active', tab === 'edit');
  $('tab-edit').setAttribute('aria-selected', String(tab === 'edit'));
  $('guide-body').hidden = tab !== 'guide';
  $('properties').hidden = tab !== 'edit';
  renderPanel(false);
}
function selectObject(type, id, {openTab} = {}) {
  selected = type ? {type, id} : null; fieldGroup = null;
  if (type && !panelOpen && !paperMode) setPanelOpen(true);
  if (openTab) { panelTab = openTab; setPanelTab(openTab); }
  else renderPanel(false);
  renderNav(); drawGraph();
}
function revealNode(id) {
  requestAnimationFrame(() => {
    const b = model.byId.get(id); if (!b || autoFit) return;
    const width = canvas.clientWidth, height = canvas.clientHeight;
    const px = (b.x + b.w / 2) * camera.k + camera.x, py = (b.y + b.h / 2) * camera.k + camera.y;
    if (px < 24 || py < 50 || px > width - 24 || py > height - 56) {
      camera.x += width / 2 - px; camera.y += height / 2 - py; transform();
    }
  });
}
function updateTool() {
  stage.dataset.mode = mode;
  document.querySelectorAll('[data-tool]').forEach(btn => btn.setAttribute('aria-pressed', String(btn.dataset.tool === mode)));
  $('mode-hint').hidden = mode !== 'connect';
  $('mode-hint').textContent = connectFrom ? `已选起点 ${connectFrom}，请点击终点模块` : '依次点击起点模块与终点模块建立连线';
}
function setMode(value) {
  mode = value; connectFrom = null;
  if (value === 'connect' && selected) selectObject(null);
  updateTool(); if (doc) drawGraph();
}

/* ==================== CLICK-TO-EXPLAIN GUIDE PANEL ==================== */
function renderProse(text) {
  const wrap = el('div', 'guide-prose');
  const paras = (text || '').split(/\n\s*\n/).map(s => s.trim()).filter(Boolean);
  if (!paras.length) {
    wrap.append(el('p', '', '暂无详细说明，可切换到「编辑属性」补充解释文本。'));
    return wrap;
  }
  for (const p of paras) wrap.append(el('p', '', p));
  return wrap;
}

function renderGuide() {
  const host = $('guide-body');
  host.replaceChildren();
  const b = board(), v = chosen();

  // Default: Overall Framework Overview
  if (!selected || selected.type === 'board' || !v) {
    const tip = el('div', 'guide-tip');
    tip.append(icon('select', 14), el('span', '', '点击画布中任意模块、箭头或阶段分区，查看该部件的详细原理解释。'));
    host.append(tip);

    const kicker = el('div', 'guide-kicker');
    if (b.figureTag) kicker.append(el('span', 'guide-pill step', b.figureTag));
    kicker.append(el('span', 'guide-pill kind', '总体框架介绍'));
    host.append(kicker, el('h2', 'guide-title', titleOf(b)));
    if (b.subtitle) host.append(el('p', 'guide-sub', b.subtitle));

    const ovSec = el('section', 'guide-section');
    ovSec.append(el('h3', '', '核心思路与流程总览'), renderProse(b.overview || b.subtitle || ''));
    host.append(ovSec);

    if (Array.isArray(b.highlights) && b.highlights.length) {
      const hlSec = el('section', 'guide-section');
      hlSec.append(el('h3', '', '关键机制与结论要点'));
      for (const h of b.highlights) {
        const card = el('div', 'highlight-card');
        card.append(el('strong', '', h.title), el('p', '', h.text));
        hlSec.append(card);
      }
      host.append(hlSec);
    }

    // Clickable sequential step walkthrough
    const stepEdges = b.edges.filter(e => e.step);
    const stepNodes = b.nodes.filter(n => n.step);
    const orderedItems = [
      ...stepEdges.map(e => ({kind:'edge', item:e, step:e.step, title:e.label || `${e.from} → ${e.to}`, sub:`${b.nodes.find(n=>n.id===e.from)?.title || e.from} → ${b.nodes.find(n=>n.id===e.to)?.title || e.to}`})),
      ...stepNodes.map(n => ({kind:'node', item:n, step:n.step, title:n.title, sub:n.sub || shapes[n.shape] || ''})),
    ].sort((a, b) => a.step.localeCompare(b.step, undefined, {numeric:true}));

    const navSec = el('section', 'guide-section');
    navSec.append(el('h3', '', orderedItems.length ? '按顺序精读步骤（点击定位）' : '核心组件导览（点击查看详解）'));
    const list = el('div', 'step-nav-list');
    const sourceList = orderedItems.length
      ? orderedItems
      : b.nodes.map(n => ({kind:'node', item:n, step:n.id, title:n.title, sub:n.sub || ''}));

    for (const entry of sourceList) {
      const btn = el('button', 'step-nav-item');
      btn.type = 'button';
      const badge = el('span', 'step-num', entry.step);
      if (entry.kind === 'node') badge.style.background = colorOf(entry.item).ink;
      else badge.style.background = (edgeKinds[entry.item.kind] || edgeKinds.flow).color;
      const copy = el('span', 'step-nav-copy');
      copy.append(mathEl('strong', '', entry.title));
      if (entry.sub) copy.append(el('small', '', entry.sub));
      btn.append(badge, copy);
      btn.onclick = () => {
        selectObject(entry.kind, entry.item.id);
        if (entry.kind === 'node') revealNode(entry.item.id);
      };
      list.append(btn);
    }
    navSec.append(list);
    host.append(navSec);
    return;
  }

  // Element Selected: Detailed Module / Edge / Group Explanation
  const back = button('返回总体框架介绍', 'undo', () => selectObject(null), 'guide-back');
  host.append(back);

  const kicker = el('div', 'guide-kicker');
  if (selected.type === 'node') {
    if (v.step) {
      const sp = el('span', 'guide-pill step', `步骤 ${v.step}`);
      sp.style.background = colorOf(v).ink;
      kicker.append(sp);
    }
    kicker.append(el('span', 'guide-pill kind', `${v.id} · ${types[v.type]?.[0] || '组件'}`));
    if (v.state === 'frozen') kicker.append(el('span', 'guide-pill frozen', '❄ 参数冻结'));
    if (v.state === 'trainable') kicker.append(el('span', 'guide-pill trainable', '🔥 参数可更新'));
    host.append(kicker, el('h2', 'guide-title', v.title || v.id));
    const subText = v.caption || v.sub;
    if (subText) host.append(mathEl('p', 'guide-sub', subText));
    if (v.math) host.append(mathEl('div', 'guide-math', v.math));

    const noteSec = el('section', 'guide-section');
    noteSec.append(el('h3', '', '模块原理解释'), renderProse(v.notes || v.caption || ''));
    host.append(noteSec);

    if (Array.isArray(v.details) && v.details.length) {
      const detSec = el('section', 'guide-section');
      detSec.append(el('h3', '', '关键参数与实现细节'));
      const dl = el('div', 'detail-list');
      for (const d of v.details) {
        const row = el('dl', 'detail-row');
        row.append(el('dt', '', d.k), el('dd', '', d.v));
        dl.append(row);
      }
      detSec.append(dl);
      host.append(detSec);
    }

    const incoming = b.edges.filter(e => e.to === v.id);
    const outgoing = b.edges.filter(e => e.from === v.id);
    if (incoming.length || outgoing.length) {
      const relSec = el('section', 'guide-section');
      relSec.append(el('h3', '', '上下游数据与控制流'));
      const chips = el('div', 'conn-chips');
      for (const e of incoming) {
        const src = b.nodes.find(n => n.id === e.from);
        const c = el('button', 'conn-chip'); c.type = 'button';
        c.append(
          el('span', 'conn-dir', '输入 ←'),
          mathEl('span', '', `${src?.title || e.from}${e.label ? '（' + (e.step ? e.step + '. ' : '') + e.label + '）' : ''}`)
        );
        c.onclick = () => { selectObject('node', e.from); revealNode(e.from); };
        chips.append(c);
      }
      for (const e of outgoing) {
        const dst = b.nodes.find(n => n.id === e.to);
        const c = el('button', 'conn-chip'); c.type = 'button';
        c.append(
          el('span', 'conn-dir', '输出 →'),
          mathEl('span', '', `${dst?.title || e.to}${e.label ? '（' + (e.step ? e.step + '. ' : '') + e.label + '）' : ''}`)
        );
        c.onclick = () => { selectObject('node', e.to); revealNode(e.to); };
        chips.append(c);
      }
      relSec.append(chips);
      host.append(relSec);
    }
  } else if (selected.type === 'edge') {
    const style = edgeKinds[v.kind || 'flow'] || edgeKinds.flow;
    if (v.step) {
      const sp = el('span', 'guide-pill step', `步骤 ${v.step}`);
      sp.style.background = style.color;
      kicker.append(sp);
    }
    kicker.append(el('span', 'guide-pill kind', style.name));
    const src = b.nodes.find(n => n.id === v.from);
    const dst = b.nodes.find(n => n.id === v.to);
    host.append(
      kicker,
      mathEl('h2', 'guide-title', v.label || `${src?.title || v.from} → ${dst?.title || v.to}`),
      el('p', 'guide-sub', `${src?.title || v.from}  →  ${dst?.title || v.to}`)
    );
    const noteSec = el('section', 'guide-section');
    noteSec.append(el('h3', '', '流程传递说明'), renderProse(v.notes || `从「${src?.title || v.from}」流向「${dst?.title || v.to}」的${style.name}。`));
    host.append(noteSec);

    const endSec = el('section', 'guide-section');
    endSec.append(el('h3', '', '两端模块（点击跳转）'));
    const chips = el('div', 'conn-chips');
    for (const [dir, nodeObj] of [['起点', src], ['终点', dst]]) {
      if (!nodeObj) continue;
      const c = el('button', 'conn-chip'); c.type = 'button';
      c.append(el('span', 'conn-dir', dir), el('span', '', `${nodeObj.title}${nodeObj.sub ? ' · ' + nodeObj.sub : ''}`));
      c.onclick = () => { selectObject('node', nodeObj.id); revealNode(nodeObj.id); };
      chips.append(c);
    }
    endSec.append(chips);
    host.append(endSec);
  } else if (selected.type === 'group') {
    kicker.append(el('span', 'guide-pill kind', '阶段分区'));
    host.append(kicker, el('h2', 'guide-title', v.title));
    if (v.subtitle) host.append(el('p', 'guide-sub', v.subtitle));
    const noteSec = el('section', 'guide-section');
    noteSec.append(el('h3', '', '阶段职责说明'), renderProse(v.notes || ''));
    host.append(noteSec);

    const members = b.nodes.filter(n => n.group === v.id);
    if (members.length) {
      const mSec = el('section', 'guide-section');
      mSec.append(el('h3', '', `包含组件（${members.length}）`));
      const chips = el('div', 'conn-chips');
      for (const m of members) {
        const c = el('button', 'conn-chip'); c.type = 'button';
        c.append(el('span', 'conn-dir', m.step || m.id), el('span', '', m.title));
        c.onclick = () => { selectObject('node', m.id); revealNode(m.id); };
        chips.append(c);
      }
      mSec.append(chips);
      host.append(mSec);
    }
  }

  const footer = el('div', 'guide-footer-actions');
  footer.append(button('编辑此元素属性', 'pencil', () => setPanelTab('edit'), 'subtle-button'));
  host.append(footer);
}

/* ==================== PROPERTY EDITOR PANEL ==================== */
function field(label, value, {kind = 'input', options, rows = 2, max = 140, name = '', cls = '', onValue} = {}) {
  const wrap = el('label', 'field'), caption = el('span', '', label);
  const input = el(kind === 'select' ? 'select' : kind === 'textarea' ? 'textarea' : 'input', cls);
  if (kind === 'select') for (const [id, labelText] of options) { const o = el('option', '', labelText); o.value = id; input.append(o); }
  if (kind === 'textarea') input.rows = rows;
  if (kind === 'number') { input.type = 'number'; input.step = '1'; }
  else if (kind !== 'select') input.maxLength = max;
  input.value = value ?? ''; if (name) input.name = name;
  input.addEventListener(kind === 'select' || kind === 'number' ? 'change' : 'input', () => onValue?.(input.value, input));
  input.addEventListener('blur', () => { fieldGroup = null; });
  wrap.append(caption, input); return wrap;
}
function property(object, key, label, spec = {}) {
  return field(label, object[key] ?? spec.fallback, {...spec, name: key, onValue: (raw, input) => {
    let value = raw;
    if (spec.kind === 'number') {
      if (!raw.trim() || !Number.isFinite(Number(raw))) { input.value = object[key] ?? spec.fallback; return; }
      value = clamp(Math.round(Number(raw)), spec.min ?? -100000, spec.maxValue ?? 100000); input.value = value;
    }
    if (object[key] === value) return;
    edit(() => {
      if (value === '' && spec.omitEmpty) delete object[key];
      else object[key] = value;
    }, {field: `${boardId}/${selected?.id || 'board'}/${key}`, keepForm: spec.kind !== 'select'});
  }});
}
function fieldRow(...fields) { const row = el('div', 'field-row'); row.append(...fields); return row; }
function actions(...buttons) { const row = el('div', 'object-actions'); row.append(...buttons); return row; }
function identity(kind, name, id, color = colors.slate) {
  const g = el('div', 'prop-identity');
  g.append(glyphBadge(kind, color), el('code', '', id), el('small', '', name));
  return g;
}
function colorSwatches(currentKey, onPick) {
  const swatches = el('div', 'colors');
  swatches.setAttribute('role', 'group'); swatches.setAttribute('aria-label', '配色方案');
  for (const [key, c] of Object.entries(colors)) {
    const btn = el('button', 'color-choice');
    btn.type = 'button'; btn.style.background = c.stroke; btn.title = c.name;
    btn.setAttribute('aria-label', c.name);
    btn.setAttribute('aria-pressed', String(key === currentKey));
    btn.onclick = () => onPick(key);
    swatches.append(btn);
  }
  return swatches;
}
function serializeDetails(details) {
  return (details || []).map(d => `${d.k} | ${d.v}`).join('\n');
}
function parseDetails(raw) {
  return raw.split('\n').map(l => l.trim()).filter(Boolean).slice(0, 16).map(line => {
    const idx = line.indexOf('|');
    if (idx < 0) return {k: '参数', v: line.slice(0, 600)};
    return {k: (line.slice(0, idx).trim() || '参数').slice(0, 80), v: line.slice(idx + 1).trim().slice(0, 600)};
  }).filter(d => d.v);
}

function renderProperties() {
  const host = $('properties');
  host.replaceChildren();
  const b = board(), v = chosen();

  if (!selected || selected.type === 'board' || !v) {
    host.append(
      identity('board', '图稿设置', b.id, colors.blue),
      property(b, 'project', '所属项目目录', {max:80, omitEmpty:true}),
      fieldRow(property(b, 'figureTag', '论文图号（如 Fig. 1）', {max:40, omitEmpty:true}), property(b, 'title', '图稿标题', {max:140})),
      property(b, 'subtitle', '简洁副标题', {kind:'textarea', rows:2, max:500}),
      property(b, 'overview', '总体框架介绍（显示在「框架解读」面板）', {kind:'textarea', rows:7, max:12000}),
      actions(button('复制图稿', 'copy', duplicateBoard), button('删除图稿', 'trash', deleteBoard, 'danger'))
    );
    return;
  }

  if (selected.type === 'group') {
    const cKey = resolveColorKey(v.color || 'blue');
    host.append(
      identity('group', '阶段分区', v.id, colors[cKey]),
      property(v, 'title', '分区标题（粗斜体显示）', {max:120}),
      property(v, 'subtitle', '右侧简注', {max:200, omitEmpty:true}),
      fieldRow(
        property(v, 'style', '背景样式', {kind:'select', fallback:'tint', options:[['tint','浅色柔底'],['dashed','虚线阶段框'],['solid','细实线框'],['studio-tier','出版级阶层区'],['studio-sub','出版级子区'],['editorial-zone','社论浅色区'],['bento','Bento 外框'],['bento-sub','Bento 子区']]}),
        property(v, 'labelPos', '标题位置', {kind:'select', fallback:'bottom-left', options:[['bottom-left','左下角'],['top-left','左上角'],['bottom-center','底部居中'],['top-center','顶部居中']]})
      ),
      el('span', 'field-label', '分区色系'),
      colorSwatches(cKey, key => { if (key !== cKey) edit(() => { v.color = key; }); }),
      property(v, 'notes', '阶段详细说明（点击分区显示）', {kind:'textarea', rows:5, max:6000}),
      fieldRow(property(v, 'x', 'X', {kind:'number'}), property(v, 'y', 'Y', {kind:'number'})),
      fieldRow(property(v, 'w', '宽度', {kind:'number', min:80, maxValue:5000}), property(v, 'h', '高度', {kind:'number', min:50, maxValue:5000})),
      actions(button('删除分区', 'trash', removeSelected, 'danger'))
    );
    return;
  }

  if (selected.type === 'edge') {
    const choices = b.nodes.map(n => [n.id, n.id + ' · ' + (n.title || '未命名模块')]);
    const sides = [['auto','自动'],['top','上方'],['right','右侧'],['bottom','下方'],['left','左侧']];
    host.append(
      identity('connect', '流程箭头', v.id, colors.blue),
      fieldRow(
        property(v, 'step', '步骤序号（如 1 / 2a）', {max:16, omitEmpty:true}),
        property(v, 'kind', '箭头语义', {kind:'select', options:Object.entries(edgeKinds).map(([id, obj]) => [id, obj.name])})
      ),
      property(v, 'label', '箭头简短标注（粗斜体）', {max:120}),
      property(v, 'notes', '点击箭头显示的详细解释', {kind:'textarea', rows:5, max:6000}),
      property(v, 'from', '起点模块', {kind:'select', options:choices.filter(([id]) => id !== v.to)}),
      property(v, 'to', '终点模块', {kind:'select', options:choices.filter(([id]) => id !== v.from)}),
      fieldRow(
        property(v, 'out', '起点方位', {kind:'select', options:sides, fallback:'auto'}),
        property(v, 'in', '终点方位', {kind:'select', options:sides, fallback:'auto'})
      ),
      actions(
        ...(v.waypoints?.length ? [button('恢复自动布线', 'reload', () => edit(() => { delete v.waypoints; delete v.labelPos; }))] : []),
        button('删除连线', 'trash', removeSelected, 'danger')
      )
    );
    return;
  }

  // Node Properties
  const cKey = resolveColorKey(v.color || types[v.type]?.[1] || 'blue');
  const groupOpts = [['', '未分组'], ...(b.groups || []).map(g => [g.id, g.title])];
  host.append(
    identity(v.type || 'module', '画布组件', v.id, colorOf(v)),
    fieldRow(
      property(v, 'step', '角标序号', {max:16, omitEmpty:true}),
      property(v, 'state', '参数状态图标', {kind:'select', fallback:'', options:[['','无角标'],['frozen','❄ 冻结（Frozen）'],['trainable','🔥 可更新（Trainable）']]})
    ),
    property(v, 'title', '画布简短标题（建议 ≤ 10 字）', {max:120}),
    property(v, 'sub', '画布简短副标（斜体，可选）', {max:160, omitEmpty:true}),
    property(v, 'math', '数学表达式（Times 斜体，可选）', {max:160, omitEmpty:true}),
    fieldRow(
      property(v, 'shape', '图形样式', {kind:'select', fallback:'box', options:Object.entries(shapes)}),
      property(v, 'group', '所属阶段分区', {kind:'select', fallback:'', options:groupOpts, omitEmpty:true})
    ),
    ...(v.shape === 'op' ? [property(v, 'symbol', '算子符号（如 ⊕ / ⊙ / L）', {max:24, omitEmpty:true})] : []),
    el('span', 'field-label', '组件配色'),
    colorSwatches(cKey, key => { if (key !== cKey) edit(() => { v.color = key; }); }),
    property(v, 'notes', '点击查看的详细文字说明（不在画布上堆字）', {kind:'textarea', rows:5, max:10000}),
    field('结构化参数条目（每行：项名 | 说明）', serializeDetails(v.details), {
      kind:'textarea', rows:3, max:3000, name:'_details', cls:'mono-ta',
      onValue: raw => {
        const parsed = parseDetails(raw);
        edit(() => { if (parsed.length) v.details = parsed; else delete v.details; }, {field:`${boardId}/${v.id}/details`, keepForm:true});
      },
    })
  );

  const geomDet = el('details', 'prop-details');
  geomDet.append(
    el('summary', '', '精确坐标与尺寸'),
    fieldRow(property(v, 'x', 'X', {kind:'number'}), property(v, 'y', 'Y', {kind:'number'})),
    fieldRow(
      property(v, 'w', '宽度', {kind:'number', fallback:156, min:34, maxValue:1400}),
      property(v, 'h', '高度（留空自动）', {kind:'number', fallback:'', min:34, maxValue:1000, omitEmpty:true})
    )
  );
  host.append(geomDet, actions(button('复制组件', 'copy', duplicateNode), button('删除组件', 'trash', removeSelected, 'danger')));
}

function renderPanel(keepForm = false) {
  $('inspector').hidden = !panelOpen;
  $('toggle-panel').setAttribute('aria-pressed', String(panelOpen));
  renderGuide();
  if (!keepForm) renderProperties();
}

/* ==================== EDIT ACTIONS ==================== */
function freePosition(x, y, w, h) {
  const clear = (xx, yy) => !model.boxes.some(b => xx < b.x + b.w + 12 && xx + w + 12 > b.x && yy < b.y + b.h + 12 && yy + h + 12 > b.y);
  x = Math.round(x / 8) * 8; y = Math.round(y / 8) * 8;
  if (clear(x, y)) return {x, y};
  for (let ring = 1; ring < 45; ring++) {
    for (let step = -ring; step <= ring; step++) {
      for (const [dx, dy] of [[step,ring],[ring,step],[step,-ring],[-ring,step]]) {
        const xx = x + dx * 32, yy = y + dy * 32;
        if (clear(xx, yy)) return {x:xx, y:yy};
      }
    }
  }
  return {x: Math.round(model.bounds.x + model.bounds.w + 32), y};
}
function focusName() {
  if (!panelOpen) setPanelOpen(true);
  if (panelTab !== 'edit') setPanelTab('edit');
  requestAnimationFrame(() => {
    const input = $('properties').querySelector('[name="title"], [name="label"]');
    input?.focus(); input?.select();
  });
}
function addNode(formulaMode = false) {
  setMode('select');
  const b = board(), id = nextId(b.nodes, formulaMode ? 'F' : 'N');
  const center = toWorld({x: canvas.clientWidth / 2, y: canvas.clientHeight / 2});
  const w = formulaMode ? 186 : 156, h = formulaMode ? 44 : 68;
  const pos = freePosition(center.x - w / 2, center.y - h / 2, w, h);
  const node = {
    id, type: formulaMode ? 'summary' : 'module', shape: formulaMode ? 'formula' : 'box',
    color: formulaMode ? 'slate' : 'blue',
    title: formulaMode ? '关键公式' : '新模块',
    ...(formulaMode ? {math: 'y = f(x)'} : {sub: ''}),
    notes: '', ...pos, w,
  };
  edit(() => { b.nodes.push(node); selected = {type:'node', id}; });
  revealNode(id); focusName();
}
function addGroup() {
  setMode('select');
  const b = board();
  if (!Array.isArray(b.groups)) b.groups = [];
  const id = nextId(b.groups, 'G');
  const center = toWorld({x: canvas.clientWidth / 2, y: canvas.clientHeight / 2});
  const grp = {
    id, title: 'Stage: 新阶段', subtitle: '', color: 'blue', style: 'tint', labelPos: 'bottom-left',
    notes: '', x: Math.round(center.x - 180), y: Math.round(center.y - 110), w: 360, h: 220,
  };
  edit(() => { b.groups.push(grp); selected = {type:'group', id}; });
  focusName();
}
function duplicateNode() {
  if (selected?.type !== 'node') return;
  const n = structuredClone(chosen()), b = board();
  n.id = nextId(b.nodes, 'N');
  const curBox = model.byId.get(selected.id);
  Object.assign(n, freePosition(n.x + 28, n.y + 24, n.w || curBox.w, curBox.h));
  edit(() => { b.nodes.push(n); selected = {type:'node', id:n.id}; });
  revealNode(n.id); focusName();
}
function removeSelected() {
  if (!selected || selected.type === 'board') return;
  const b = board(), {type, id} = selected;
  edit(() => {
    if (type === 'node') {
      b.nodes = b.nodes.filter(n => n.id !== id);
      b.edges = b.edges.filter(e => e.from !== id && e.to !== id);
    } else if (type === 'group') {
      b.groups = (b.groups || []).filter(g => g.id !== id);
      for (const n of b.nodes) if (n.group === id) delete n.group;
    } else {
      b.edges = b.edges.filter(e => e.id !== id);
    }
    selected = null;
  });
  toast(`已删除 ${id}，可按 Ctrl+Z 撤销`);
}
function connectNode(to) {
  if (!connectFrom) { connectFrom = to; drawGraph(); updateTool(); return; }
  if (connectFrom === to) { toast('请选择另一个模块作为终点'); return; }
  const b = board(), from = connectFrom, edge = {id: nextId(b.edges, 'E'), from, to, kind: 'flow', label: ''};
  mode = 'select'; connectFrom = null;
  edit(() => { b.edges.push(edge); selected = {type:'edge', id:edge.id}; });
  toast(`已连接 ${from} → ${to}`);
}

/* ==================== POINTER GESTURES ==================== */
const touches = new Map();
function endGesture(cancel = false) {
  if (!gesture) return;
  const g = gesture; gesture = null; stage.classList.remove('dragging');
  if ((g.kind === 'node' || g.kind === 'group') && g.moved) {
    if (cancel) { g.item.x = g.oldX; g.item.y = g.oldY; drawGraph(); }
    else { remember(g.before); selected = {type: g.kind, id: g.item.id}; fieldGroup = null; changed(); renderAll(); }
  } else if (!cancel && !g.moved) {
    if (g.kind === 'node') selectObject('node', g.item.id);
    if (g.kind === 'group') selectObject('group', g.item.id);
    if (g.kind === 'edge') selectObject('edge', g.id);
    if (g.kind === 'blank') selectObject(null);
    if (g.kind === 'connect' && g.id) connectNode(g.id);
  }
  if (dirty && !conflict) scheduleSave();
}
canvas.addEventListener('pointerdown', e => {
  if (!doc || (e.button !== 0 && e.button !== 1)) return;
  const p = localPoint(e); if (e.pointerType === 'touch') touches.set(e.pointerId, p);
  canvas.setPointerCapture(e.pointerId); canvas.focus({preventScroll:true}); e.preventDefault();
  if (touches.size === 2) {
    endGesture(true); const [a, b] = [...touches.values()], center = {x:(a.x + b.x) / 2, y:(a.y + b.y) / 2};
    gesture = {kind:'pinch', distance:Math.max(1, Math.hypot(a.x - b.x, a.y - b.y)), anchor:toWorld(center), k:camera.k, moved:true};
    return;
  }
  if (gesture) return;
  const nodeId = e.target.closest('[data-node]')?.dataset.node;
  const edgeId = e.target.closest('[data-edge]')?.dataset.edge;
  const groupId = e.target.closest('[data-group]')?.dataset.group;
  let g = {kind:'blank'};
  if (mode === 'pan' || spaceDown || e.button === 1) g.kind = 'pan';
  else if (mode === 'connect') g = {kind:'connect', id:nodeId};
  else if (nodeId) { const item = board().nodes.find(n => n.id === nodeId); g = {kind:'node', item, oldX:item.x, oldY:item.y}; }
  else if (edgeId) g = {kind:'edge', id:edgeId};
  else if (groupId) { const item = (board().groups || []).find(gr => gr.id === groupId); g = {kind:'group', item, oldX:item.x, oldY:item.y}; }
  gesture = {...g, p, idPointer:e.pointerId, origin:{...camera}, moved:false};
});
canvas.addEventListener('pointermove', e => {
  const g = gesture; if (!g) return;
  const p = localPoint(e); if (touches.has(e.pointerId)) touches.set(e.pointerId, p);
  if (g.kind === 'pinch') {
    if (touches.size !== 2) return;
    const [a, b] = [...touches.values()], k = clamp(g.k * Math.hypot(a.x - b.x, a.y - b.y) / g.distance, .05, 3.5);
    camera = {k, x:(a.x + b.x) / 2 - g.anchor.x * k, y:(a.y + b.y) / 2 - g.anchor.y * k}; autoFit = false; transform(); return;
  }
  if (g.idPointer !== e.pointerId) return;
  const dx = p.x - g.p.x, dy = p.y - g.p.y;
  if (!g.moved && Math.hypot(dx, dy) < 4) return;
  if (!g.moved && (g.kind === 'node' || g.kind === 'group')) g.before = snapshot();
  g.moved = true;
  if (g.kind === 'node' || g.kind === 'group') {
    g.item.x = clamp(Math.round(g.oldX + dx / g.origin.k), -100000, 100000);
    g.item.y = clamp(Math.round(g.oldY + dy / g.origin.k), -100000, 100000);
    autoFit = false; stage.classList.add('dragging'); drawGraph();
  } else if (g.kind === 'pan' || g.kind === 'blank') {
    camera.x = g.origin.x + dx; camera.y = g.origin.y + dy; autoFit = false; stage.classList.add('dragging'); transform();
  }
});
function pointerEnd(e, cancel) {
  touches.delete(e.pointerId);
  if (gesture?.kind === 'pinch' || gesture?.idPointer === e.pointerId) endGesture(cancel);
  if (canvas.hasPointerCapture(e.pointerId)) canvas.releasePointerCapture(e.pointerId);
}
canvas.addEventListener('pointerup', e => pointerEnd(e, false));
canvas.addEventListener('pointercancel', e => pointerEnd(e, true));
canvas.addEventListener('lostpointercapture', e => { touches.delete(e.pointerId); if (gesture?.idPointer === e.pointerId) endGesture(true); });
canvas.addEventListener('dblclick', e => {
  const id = e.target.closest('[data-node]')?.dataset.node;
  if (id && mode === 'select') { selectObject('node', id, {openTab: 'edit'}); focusName(); }
});
canvas.addEventListener('wheel', e => {
  e.preventDefault();
  const p = localPoint(e), step = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? canvas.clientHeight : 1;
  if (e.ctrlKey || e.metaKey) zoom(Math.exp(-e.deltaY * step * .006), p.x, p.y);
  else { camera.x -= (e.deltaX || (e.shiftKey ? e.deltaY : 0)) * step; if (!e.shiftKey) camera.y -= e.deltaY * step; autoFit = false; transform(); }
}, {passive:false});
new ResizeObserver(() => { if (model && autoFit && !gesture) fitView(); }).observe(canvas);

/* ==================== EXPORTS, DIALOGS, SHORTCUTS ==================== */
function downloadBlob(blob, name) {
  const url = URL.createObjectURL(blob), a = el('a');
  a.href = url; a.download = name; document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}
function download(content, mime, name) { downloadBlob(new Blob([content], {type: mime}), name); }
function backup() { download(JSON.stringify(doc, null, 2) + '\n', 'application/json', 'framework-studio.json'); }
function menuOpen(value) { $('export-menu').hidden = !value; $('export').setAttribute('aria-expanded', String(value)); }
function dialog(title, body, actions) {
  $('modal-title').textContent = title;
  $('modal-body').replaceChildren(...body);
  $('modal-actions').replaceChildren(...actions);
  if (!modal.open) modal.showModal();
}
const closeModal = () => modal.close();

function createBoard(defaultProject = '') {
  const initialProj = typeof defaultProject === 'string' ? defaultProject : '';
  const projWrap = el('div', 'modal-field');
  projWrap.append(el('label', 'field-label', '所属项目目录（可选择已有目录或输入新项目名）'));
  const projInput = el('input', 'modal-input');
  projInput.value = initialProj || projectOf(board());
  projInput.maxLength = 80;
  projInput.setAttribute('list', 'project-options');
  const dl = el('datalist'); dl.id = 'project-options';
  const seen = new Set();
  for (const b of doc.boards) {
    const p = projectOf(b);
    if (!seen.has(p)) { seen.add(p); const opt = document.createElement('option'); opt.value = p; dl.append(opt); }
  }
  projWrap.append(projInput, dl);

  const titleWrap = el('div', 'modal-field');
  titleWrap.append(el('label', 'field-label', '图稿标题'));
  const input = el('input', 'modal-input'); input.value = '新论文框架图'; input.maxLength = 140;
  titleWrap.append(input);

  const submit = () => {
    const id = nextId(doc.boards, 'fig-');
    const title = input.value.trim() || '新论文框架图';
    const project = projInput.value.trim() || '未分组项目';
    closeModal();
    closedProjects.delete(project);
    edit(() => { doc.boards.push({id, project, figureTag:'', title, subtitle:'', overview:'', groups:[], nodes:[], edges:[]}); boardId = id; selected = null; });
    switchBoard(id);
  };
  dialog('新建空白论文图稿', [projWrap, titleWrap], [button('取消', null, closeModal, 'subtle-button'), button('创建图稿', 'plus', submit, 'primary')]);
  const onEnter = e => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); submit(); } };
  input.onkeydown = onEnter; projInput.onkeydown = onEnter;
  input.focus(); input.select();
}
function duplicateBoard() {
  const copy = structuredClone(board()); copy.id = copyId(doc.boards, copy.id); copy.title = titleOf(copy).slice(0, 128) + '（副本）';
  edit(() => { doc.boards.push(copy); boardId = copy.id; selected = null; });
  setHash(); fitView(); focusName();
}
function deleteBoard() {
  if (doc.boards.length === 1) { toast('工作区至少保留一张图稿'); return; }
  const id = boardId;
  dialog('删除这张图稿？', [el('p', '', `「${titleOf(board())}」中的分区、模块和连线将一起删除（可按 Ctrl+Z 撤销）。`)], [
    button('取消', null, closeModal, 'subtle-button'),
    button('删除图稿', 'trash', () => {
      closeModal();
      edit(() => { doc.boards = doc.boards.filter(b => b.id !== id); boardId = doc.boards[0].id; selected = null; });
      switchBoard(boardId);
    }, 'primary'),
  ]);
}
async function resolveVersion(keepBoth) {
  try {
    const disk = await readDisk();
    const differences = doc.boards.filter(b => JSON.stringify(b) !== JSON.stringify(base.boards.find(old => old.id === b.id)));
    const previousId = boardId; closeModal(); adopt(disk);
    if (keepBoth && differences.length) {
      edit(() => {
        for (const local of differences) {
          const copy = structuredClone(local);
          if (doc.boards.some(b => b.id === copy.id)) { copy.id = copyId(doc.boards, copy.id); copy.title = titleOf(copy).slice(0, 120) + '（本地副本）'; }
          doc.boards.push(copy); if (local.id === previousId) boardId = copy.id;
        }
        selected = null;
      });
      setHash(); fitView(); await save();
    }
  } catch (error) { toast(error.message); }
}
function resolveDialog() {
  dialog('磁盘与网页都有修改', [el('p', '', '保留两版会以磁盘文件为基础，将网页中的改动另存为副本。')], [
    button('下载草稿', null, backup, 'subtle-button'),
    button('采用磁盘版', null, () => resolveVersion(false), 'subtle-button'),
    button('保留两版', 'copy', () => resolveVersion(true), 'primary'),
  ]);
}
async function importFile(file) {
  if (!file) return;
  try {
    if (file.size > 4 * 1024 * 1024) throw new Error('JSON 文件上限为 4 MiB');
    const source = await file.text(), imported = JSON.parse(source);
    if (!staticMode) {
      const verify = await fetch('/api/validate', {method:'POST', headers:{'Content-Type':'application/json'}, body:source});
      if (!verify.ok) throw new Error((await verify.json()).message || '图稿格式无效');
    } else if (!imported || !Array.isArray(imported.boards) || !imported.boards.length) {
      throw new Error('图稿 JSON 缺少有效的 boards 列表');
    }
    const revision = version, next = structuredClone(doc), ids = [];
    for (const b of imported.boards) {
      if (next.boards.some(old => old.id === b.id)) { b.id = copyId(next.boards, b.id); b.title = titleOf(b).slice(0, 128) + '（导入）'; }
      next.boards.push(b); ids.push(b.id);
    }
    if (!staticMode) {
      const combined = await fetch('/api/validate', {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(next, null, 2)});
      if (!combined.ok) throw new Error((await combined.json()).message || '合并后的图稿过大');
    }
    if (version !== revision) throw new Error('工作区刚有其他编辑，请重试');
    edit(() => { doc = next; boardId = ids[0]; selected = null; });
    switchBoard(boardId); toast(`已添加 ${ids.length} 张图稿`);
  } catch (error) { toast('导入失败：' + error.message); }
  finally { $('import-file').value = ''; }
}
function shortcuts() {
  const list = el('dl', 'shortcuts');
  for (const [a, b] of [
    ['点击模块 / 箭头 / 分区', '右侧显示详细解释'],
    ['双击模块', '直接进入属性编辑'],
    ['展开 / 收起解读面板', 'I'],
    ['纯净论文预览 / 网格', 'P / G'],
    ['选择 / 平移 / 连线', 'V / H / C'],
    ['添加模块 / 公式框', 'N / B'],
    ['适应画布', 'F'],
    ['临时平移 / 缩放', '空格+拖动 / Ctrl+滚轮'],
    ['微调选中元素', '方向键 · Shift 每次 10px'],
    ['删除 / 撤销 / 保存', 'Delete / Ctrl+Z / Ctrl+S'],
  ]) {
    const dd = el('dd'); dd.append(el('kbd', '', b)); list.append(el('dt', '', a), dd);
  }
  dialog('快捷键与交互说明', [list], [button('完成', null, closeModal, 'primary')]);
}

function toggleGrid() {
  showGrid = !showGrid;
  stage.classList.toggle('no-grid', !showGrid);
  $('toggle-grid').classList.toggle('on', showGrid);
  $('toggle-grid').setAttribute('aria-pressed', String(showGrid));
}
function togglePaperMode() {
  paperMode = !paperMode;
  stage.classList.toggle('paper-mode', paperMode);
  $('exp-stage').classList.toggle('paper-mode', paperMode);
  $('paper-preview').setAttribute('aria-pressed', String(paperMode));
  if (paperMode) {
    selected = null; expSelectedKey = null; setPanelOpen(false);
    renderAll(false);
  } else {
    setPanelOpen(true);
  }
}

$('view-arch').onclick = () => setViewMode('arch');
$('view-exp').onclick = () => setViewMode('exp');
$('exp-canvas').addEventListener('click', e => {
  const hit = e.target.closest('[data-exp-key], [data-exp-item]');
  expSelectedKey = hit ? (hit.dataset.expKey || hit.dataset.expItem) : null;
  if (expSelectedKey && !panelOpen && !paperMode) setPanelOpen(true);
  renderExpStage(); renderExpGuide();
});

$('modal-form').onsubmit = e => e.preventDefault();
$('modal-close').onclick = closeModal;
$('undo').onclick = () => historyStep();
$('redo').onclick = () => historyStep(true);
$('sync').onclick = manualSync;
$('resolve-conflict').onclick = resolveDialog;
$('new-board').onclick = createBoard;
$('toggle-panel').onclick = () => setPanelOpen(!panelOpen);
$('close-inspector').onclick = () => setPanelOpen(false);
$('tab-guide').onclick = () => setPanelTab('guide');
$('tab-edit').onclick = () => setPanelTab('edit');
$('toggle-nav').onclick = () => navOpen(true);
$('nav-scrim').onclick = () => navOpen(false);
$('help').onclick = shortcuts;
$('add-node').onclick = () => addNode(false);
$('empty-add').onclick = () => addNode(false);
$('add-group').onclick = addGroup;
$('add-note').onclick = () => addNode(true);
$('toggle-grid').onclick = toggleGrid;
$('paper-preview').onclick = togglePaperMode;
document.querySelectorAll('[data-tool]').forEach(b => b.onclick = () => setMode(b.dataset.tool));
$('zin').onclick = () => zoom(1.2);
$('zout').onclick = () => zoom(1 / 1.2);
$('fit').onclick = () => fitView();
$('zoom-amount').onclick = () => zoom(1 / camera.k);

$('export').onclick = () => menuOpen($('export-menu').hidden);
document.addEventListener('click', e => { if (!e.target.closest('.export-wrap')) menuOpen(false); });
$('export-svg-clean').onclick = () => {
  menuOpen(false);
  if (viewMode === 'exp' && activeExpFig()) {
    const f = activeExpFig();
    download(exportChartSvg(f, {includeHeader: false, orderKey: expOrderKey}), 'image/svg+xml', `${f.id}-figure.svg`);
    toast('已导出顶刊实验纯图 SVG');
    return;
  }
  download(exportSvg(board(), {includeHeader: false}), 'image/svg+xml', boardId + '-figure.svg');
  toast('已导出论文纯图 SVG');
};
$('export-svg-full').onclick = () => {
  menuOpen(false);
  if (viewMode === 'exp' && activeExpFig()) {
    const f = activeExpFig();
    download(exportChartSvg(f, {includeHeader: true, orderKey: expOrderKey}), 'image/svg+xml', `${f.id}-sheet.svg`);
    toast('已导出完整实验图稿 SVG');
    return;
  }
  download(exportSvg(board(), {includeHeader: true}), 'image/svg+xml', boardId + '-sheet.svg');
  toast('已导出完整图稿 SVG');
};
$('export-png').onclick = async () => {
  menuOpen(false);
  try {
    if (viewMode === 'exp' && activeExpFig()) {
      const f = activeExpFig();
      const blob = await exportChartPngBlob(f, {includeHeader: false, scale: 3, orderKey: expOrderKey});
      downloadBlob(blob, `${f.id}-300dpi.png`);
      toast('已导出 300 DPI 实验图 PNG');
      return;
    }
    const blob = await exportPngBlob(board(), {includeHeader: false, scale: 3});
    downloadBlob(blob, boardId + '-300dpi.png');
    toast('已导出 300 DPI 高清 PNG');
  } catch (err) {
    toast('PNG 导出失败：' + err.message);
  }
};
$('export-print').onclick = () => { menuOpen(false); if (viewMode === 'arch') fitView(); setTimeout(() => window.print(), 120); };
$('export-json').onclick = () => { menuOpen(false); backup(); };
$('import-json').onclick = () => { menuOpen(false); $('import-file').click(); };
$('import-file').onchange = e => importFile(e.target.files[0]);

window.addEventListener('hashchange', () => {
  if (!doc) return;
  const h = parseHash();
  if (h.id && (h.id !== boardId || h.view !== viewMode || (h.fig && h.fig !== expFigId))) {
    switchBoard(h.id, {nextView: h.view, figId: h.fig});
  }
});
window.addEventListener('blur', () => { spaceDown = false; stage.classList.remove('space'); });
document.addEventListener('keyup', e => { if (e.code === 'Space') { spaceDown = false; stage.classList.remove('space'); } });
document.addEventListener('keydown', e => {
  if (!doc || modal.open || e.isComposing) return;
  const key = e.key.toLowerCase(), cmd = e.ctrlKey || e.metaKey;
  if (cmd && key === 's') { e.preventDefault(); manualSync(); return; }
  if (e.key === 'Escape') { endGesture(true); menuOpen(false); navOpen(false); setMode('select'); selectObject(null); return; }
  if (e.target.closest('input,textarea,select,[contenteditable="true"]')) return;
  if (cmd && (key === 'z' || key === 'y')) { e.preventDefault(); historyStep(key === 'y' || e.shiftKey); return; }
  if (cmd || e.altKey || gesture) return;
  if (e.code === 'Space' && !e.target.closest('button,summary')) { e.preventDefault(); spaceDown = true; stage.classList.add('space'); return; }
  if (['delete', 'backspace'].includes(key)) { e.preventDefault(); removeSelected(); return; }
  if ((selected?.type === 'node' || selected?.type === 'group') && e.key.startsWith('Arrow')) {
    const item = chosen(), amount = e.shiftKey ? 10 : 1;
    const dir = {ArrowUp:[0,-1], ArrowDown:[0,1], ArrowLeft:[-1,0], ArrowRight:[1,0]}[e.key];
    if (dir && item) {
      e.preventDefault();
      edit(() => { item.x = clamp(item.x + dir[0] * amount, -100000, 100000); item.y = clamp(item.y + dir[1] * amount, -100000, 100000); });
    }
    return;
  }
  const shortcutsMap = {
    '1': () => setViewMode('arch'), '2': () => setViewMode('exp'),
    v: () => setMode('select'), h: () => setMode('pan'), c: () => setMode('connect'),
    n: () => addNode(false), b: () => addNode(true), f: () => fitView(),
    g: toggleGrid, p: togglePaperMode, i: () => setPanelOpen(!panelOpen),
  };
  if (shortcutsMap[key]) { e.preventDefault(); shortcutsMap[key](); }
});

async function start() {
  try {
    let disk;
    try {
      disk = await readDisk();
      staticMode = false;
    } catch {
      disk = await readStatic();
      staticMode = true;
    }
    const exp = await readExperiments();
    if (exp) { expDoc = exp.doc; expTag = exp.tag; }
    const h = parseHash();
    boardId = (h.id && disk.doc.boards.some(b => b.id === h.id)) ? h.id : disk.doc.boards[0].id;
    if (h.view === 'exp' && boardExp(boardId)?.figures?.length) {
      viewMode = 'exp';
      expFigId = (h.fig && boardExp(boardId).figures.some(f => f.id === h.fig)) ? h.fig : boardExp(boardId).figures[0].id;
    }
    adopt(disk);
    $('loading').hidden = true;
    if (viewMode === 'arch') fitView(true);
  } catch (error) {
    $('loading').querySelector('h2').textContent = '工作区暂时无法打开';
    $('loading').querySelector('p').textContent = error.message;
    if (!$('loading').querySelector('button')) $('loading').firstElementChild.append(button('重新连接', 'reload', start, 'subtle-button'));
  }
}
start();
