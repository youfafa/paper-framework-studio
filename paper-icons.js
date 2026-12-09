/**
 * Paper Figure Studio — Cohesive 16-Icon Academic & Engineering SVG Kit
 *
 * Unified Visual Grammar:
 * - Grid:       48 x 48 viewBox (4px optical safe margin -> 4..44 live area, center 24,24)
 * - Outer ink:  #24303F, stroke-width 2.0, round caps & joins
 * - Inner ink:  1.4 - 1.8px semantic deep ink (#26446B / #7C4523 / #245245 / #991B1B)
 * - Fill craft: Crisp academic pastel base + 1-step depth accent (pops on white, blue & orange zones)
 * - Badge halo: True transparent SVG <mask> cutout behind corner badges (zero white halo on tinted zones)
 * - Scaling:    Verified for legibility at 64px (detail), 36px (diagram), and 20px (inline badge)
 */

const NS = 'http://www.w3.org/2000/svg';
let _maskSeq = 0;

function escXml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export const ICON_FAMILIES = [
  {id: 'actors',   title: '核心智能体与角色',     en: 'Actors & Agents',        desc: '固定角色符号系统：顶栏图例定义一次，全图复用以区分控制权与隔离边界'},
  {id: 'engines',  title: '确定性引擎与建模',     en: 'Deterministic Engines',  desc: '编译器 AST 解析、跨函数碰撞合成、大规模语料流式筛选与稀疏网络拓扑'},
  {id: 'artifacts',title: '代码、合约与微工件',   en: 'Code & Micro-Artifacts', desc: '置于运行轨迹正下方的具象状态卡片：源码、差分、整数演算表与微探针'},
  {id: 'security', title: '沙盒、收据与护栏',     en: 'Sandboxes & Guardrails', desc: '隔离执行环境、哈希证据链、硬安全门禁拦截与保守计费/恢复账本'},
];

export const PAPER_ICONS = [
  /* ==================== FAMILY 1: ACTORS & AGENTS ==================== */
  {
    id: 'agent-orchestrator',
    family: 'actors',
    name: '主控 / 本地代理',
    en: 'Outer Orchestrator',
    accent: 'blue',
    usage: '会话主控 Agent / Edge Agent / 总调度器',
    markup: `
      <line x1="24" y1="12.5" x2="24" y2="8.2" stroke="#24303F" stroke-width="2" stroke-linecap="round"/>
      <circle cx="24" cy="6.6" r="2.2" fill="#6D90B8" stroke="#24303F" stroke-width="1.8"/>
      <rect x="5.5" y="19" width="4.5" height="9" rx="2" fill="#B0C6DF" stroke="#24303F" stroke-width="1.85"/>
      <rect x="38" y="19" width="4.5" height="9" rx="2" fill="#B0C6DF" stroke="#24303F" stroke-width="1.85"/>
      <rect x="10" y="12.5" width="28" height="21.5" rx="6.5" fill="#E4ECF5" stroke="#24303F" stroke-width="2"/>
      <path d="M11 30.2 C12.2 32.5 14.2 33.4 16.5 33.4 H31.5 C33.8 33.4 35.8 32.5 37 30.2 V31 C37 32.8 34.4 33.8 31.5 33.8 H16.5 C13.6 33.8 11 32.8 11 31 Z" fill="#B0C6DF" opacity="0.7"/>
      <rect x="14.5" y="16" width="19" height="13" rx="3.5" fill="#FFFFFF" stroke="#26446B" stroke-width="1.5"/>
      <rect x="18.3" y="19" width="2.8" height="4.2" rx="1.4" fill="#24303F"/>
      <rect x="26.9" y="19" width="2.8" height="4.2" rx="1.4" fill="#24303F"/>
      <circle cx="19.1" cy="20" r="0.65" fill="#FFFFFF"/>
      <circle cx="27.7" cy="20" r="0.65" fill="#FFFFFF"/>
      <path d="M21 25.1 Q24 27 27 25.1" fill="none" stroke="#26446B" stroke-width="1.5" stroke-linecap="round"/>
      <path d="M15.5 34 H32.5 L34.4 40.3 C34.7 41.4 33.8 42.5 32.6 42.5 H15.4 C14.2 42.5 13.3 41.4 13.6 40.3 Z" fill="#FFFFFF" stroke="#24303F" stroke-width="2" stroke-linejoin="round"/>
      <circle cx="18.8" cy="38.3" r="1.55" fill="#2F5586"/>
      <circle cx="23.2" cy="38.3" r="1.55" fill="#2F6E5B"/>
      <line x1="26.8" y1="38.3" x2="31" y2="38.3" stroke="#26446B" stroke-width="1.65" stroke-linecap="round"/>
    `,
  },
  {
    id: 'agent-isolated',
    family: 'actors',
    name: '隔离推理 / 云端代理',
    en: 'Isolated LLM / Cloud',
    accent: 'orange',
    usage: '独立干净上下文（independentCall）/ Cloud Agent / 规划角色',
    markup: `
      <path d="M13.5 32.2 H35.5 C39.6 32.2 42.5 29.2 42.5 25.3 C42.5 21.9 40.1 19.1 36.8 18.6 C35.8 12.6 30.8 8.2 24.6 8.2 C19.3 8.2 14.8 11.5 13.1 16.3 C9 16.7 5.5 20.1 5.5 24.4 C5.5 28.8 9.1 32.2 13.5 32.2 Z" fill="#F4EAE0" stroke="#24303F" stroke-width="2" stroke-linejoin="round"/>
      <path d="M9.5 29.5 C10.8 30.6 12.2 31.1 14 31.1 H35.2 C37.8 31.1 39.8 29.9 40.8 28.1 C39.5 29.1 37.6 29.6 35.3 29.6 H13.8 C12.1 29.6 10.6 29.6 9.5 29.5 Z" fill="#DDB692" opacity="0.8"/>
      <rect x="14.5" y="16.4" width="19" height="11.8" rx="3" fill="#FFFFFF" stroke="#9A582C" stroke-width="1.55"/>
      <path d="M20.3 18.8 L21.3 21.3 L23.8 22.3 L21.3 23.3 L20.3 25.8 L19.3 23.3 L16.8 22.3 L19.3 21.3 Z" fill="#B36A3A"/>
      <line x1="25.6" y1="20.4" x2="30.6" y2="20.4" stroke="#7C4523" stroke-width="1.65" stroke-linecap="round"/>
      <line x1="25.6" y1="24.3" x2="29.3" y2="24.3" stroke="#9A582C" stroke-width="1.65" stroke-linecap="round"/>
      <line x1="9" y1="38.2" x2="19.5" y2="38.2" stroke="#9A582C" stroke-width="1.75" stroke-dasharray="3.2 2.4" stroke-linecap="round"/>
      <line x1="28.5" y1="38.2" x2="39" y2="38.2" stroke="#9A582C" stroke-width="1.75" stroke-dasharray="3.2 2.4" stroke-linecap="round"/>
      <rect x="21" y="35.3" width="6" height="5.8" rx="1.4" fill="#DDB692" stroke="#24303F" stroke-width="1.6"/>
      <circle cx="24" cy="38.2" r="1" fill="#24303F"/>
    `,
  },
  {
    id: 'agent-reviewer',
    family: 'actors',
    name: '独立复核 / 裁决员',
    en: 'Independent Reviewer',
    accent: 'orange',
    usage: '独立安全复核员 / 逐项裁决 Adjudicator / 反例挑战',
    markup: `
      <defs>
        <mask id="__MASK_ID__" maskUnits="userSpaceOnUse" maskContentUnits="userSpaceOnUse" x="0" y="0" width="48" height="48">
          <rect x="0" y="0" width="48" height="48" fill="#FFFFFF"/>
          <circle cx="30.8" cy="28.6" r="10.8" fill="#000000"/>
        </mask>
      </defs>
      <g mask="url(#__MASK_ID__)">
        <rect x="7" y="6.5" width="24.5" height="32.5" rx="4" fill="#FFFFFF" stroke="#24303F" stroke-width="2"/>
        <path d="M7 10.5 C7 8.3 8.8 6.5 11 6.5 H27.5 C29.7 6.5 31.5 8.3 31.5 10.5 V13.5 H7 Z" fill="#E4ECF5" stroke="#24303F" stroke-width="2" stroke-linejoin="round"/>
        <line x1="12" y1="10" x2="22" y2="10" stroke="#26446B" stroke-width="1.6" stroke-linecap="round"/>
        <path d="M11.2 19.3 L12.8 20.9 L15.6 17.9" fill="none" stroke="#2F6E5B" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
        <line x1="18.2" y1="19.5" x2="26.5" y2="19.5" stroke="#64748B" stroke-width="1.65" stroke-linecap="round"/>
        <path d="M11.2 25.8 L12.8 27.4 L15.6 24.4" fill="none" stroke="#2F6E5B" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
        <line x1="18.2" y1="26" x2="21.5" y2="26" stroke="#64748B" stroke-width="1.65" stroke-linecap="round"/>
        <circle cx="13.2" cy="32.3" r="1.8" fill="#B36A3A"/>
        <line x1="17.8" y1="32.3" x2="20.4" y2="32.3" stroke="#94A3B8" stroke-width="1.65" stroke-linecap="round"/>
      </g>
      <line x1="36.4" y1="34.4" x2="41.4" y2="39.4" stroke="#24303F" stroke-width="4.2" stroke-linecap="round"/>
      <line x1="36.4" y1="34.4" x2="41.1" y2="39.1" stroke="#9A582C" stroke-width="1.9" stroke-linecap="round"/>
      <circle cx="30.8" cy="28.6" r="8.6" fill="#F4EAE0" stroke="#24303F" stroke-width="2"/>
      <circle cx="30.8" cy="28.6" r="5.9" fill="#FFFFFF" stroke="#9A582C" stroke-width="1.35"/>
      <path d="M27.7 28.7 L29.9 30.9 L34.2 26.4" fill="none" stroke="#2F6E5B" stroke-width="2.05" stroke-linecap="round" stroke-linejoin="round"/>
    `,
  },
  {
    id: 'router-gate',
    family: 'actors',
    name: '路由 / 双路反馈网关',
    en: 'Router & Dispatcher',
    accent: 'blue',
    usage: '策略路由 / 双路反馈分流 / 条件闸门',
    markup: `
      <line x1="5" y1="24" x2="10.4" y2="24" stroke="#24303F" stroke-width="2.1" stroke-linecap="round"/>
      <path d="M24.2 18.2 L29.8 13.5 H41.2" fill="none" stroke="#2F5586" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M37.8 10.4 L42.2 13.5 L37.8 16.6" fill="none" stroke="#2F5586" stroke-width="2.05" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M24.2 29.8 L29.8 34.5 H41.2" fill="none" stroke="#9A582C" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M37.8 31.4 L42.2 34.5 L37.8 37.6" fill="none" stroke="#9A582C" stroke-width="2.05" stroke-linecap="round" stroke-linejoin="round"/>
      <polygon points="19.2,13.2 28,24 19.2,34.8 10.4,24" fill="#F4EAE0" stroke="#24303F" stroke-width="2" stroke-linejoin="round"/>
      <polygon points="19.2,17.2 24.4,24 19.2,30.8 14,24" fill="#FFFFFF" stroke="#9A582C" stroke-width="1.25" stroke-linejoin="round"/>
      <circle cx="19.2" cy="24" r="2.25" fill="#9A582C"/>
    `,
  },

  /* ==================== FAMILY 2: DETERMINISTIC ENGINES ==================== */
  {
    id: 'compiler-ast',
    family: 'engines',
    name: '编译器与 AST 引擎',
    en: 'Compiler & AST Engine',
    accent: 'blue',
    usage: 'solc 标准 JSON AST / 存储布局建模 / 静态谓词分析',
    markup: `
      <path d="M20.5 14.1 L23.1 14.2 L23.1 17.4 L20.5 17.5 L19.7 19.3 L21.5 21.3 L19.3 23.5 L17.3 21.7 L15.5 22.5 L15.4 25.1 L12.2 25.1 L12.1 22.5 L10.3 21.7 L8.3 23.5 L6.1 21.3 L7.9 19.3 L7.1 17.5 L4.5 17.4 L4.5 14.2 L7.1 14.1 L7.9 12.3 L6.1 10.3 L8.3 8.1 L10.3 9.9 L12.1 9.1 L12.2 6.5 L15.4 6.5 L15.5 9.1 L17.3 9.9 L19.3 8.1 L21.5 10.3 L19.7 12.3 Z" fill="#CBD5E1" stroke="#24303F" stroke-width="1.85" stroke-linejoin="round"/>
      <circle cx="13.8" cy="15.8" r="2.65" fill="#FFFFFF" stroke="#24303F" stroke-width="1.7"/>
      <rect x="19.2" y="14.2" width="24" height="27.3" rx="4.2" fill="#E4ECF5" stroke="#24303F" stroke-width="2"/>
      <rect x="21" y="16" width="20.4" height="23.7" rx="2.7" fill="#FFFFFF"/>
      <line x1="31.2" y1="22.8" x2="25.8" y2="28.4" stroke="#26446B" stroke-width="1.75" stroke-linecap="round"/>
      <line x1="31.2" y1="22.8" x2="36.6" y2="28.4" stroke="#26446B" stroke-width="1.75" stroke-linecap="round"/>
      <line x1="25.8" y1="30.8" x2="23.4" y2="35.4" stroke="#64748B" stroke-width="1.55" stroke-linecap="round"/>
      <line x1="25.8" y1="30.8" x2="28.6" y2="35.4" stroke="#64748B" stroke-width="1.55" stroke-linecap="round"/>
      <circle cx="31.2" cy="20.4" r="3" fill="#2F5586" stroke="#24303F" stroke-width="1.6"/>
      <circle cx="25.8" cy="29" r="2.55" fill="#F2F6FA" stroke="#26446B" stroke-width="1.55"/>
      <circle cx="36.6" cy="29" r="2.55" fill="#F4EAE0" stroke="#9A582C" stroke-width="1.55"/>
      <circle cx="23.4" cy="35.9" r="1.85" fill="#2F5586"/>
      <circle cx="28.6" cy="35.9" r="1.85" fill="#2F5586"/>
    `,
  },
  {
    id: 'collider-leads',
    family: 'engines',
    name: '跨函数碰撞合成器',
    en: 'Gadget × Sink Collider',
    accent: 'orange',
    usage: 'Skew Gadget × Value Sink 共享状态碰撞 / 跨函数攻击线索合成',
    markup: `
      <rect x="5" y="8" width="13.5" height="9.5" rx="3" fill="#F4EAE0" stroke="#24303F" stroke-width="1.95"/>
      <path d="M8 14 L10.2 11.2 L12.4 14.2 L15.2 11.3" fill="none" stroke="#9A582C" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/>
      <rect x="5" y="30.5" width="13.5" height="9.5" rx="3" fill="#E4ECF5" stroke="#24303F" stroke-width="1.95"/>
      <line x1="8.2" y1="35.2" x2="15" y2="35.2" stroke="#26446B" stroke-width="1.7" stroke-linecap="round"/>
      <path d="M12.8 32.9 L15.4 35.2 L12.8 37.5" fill="none" stroke="#26446B" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M18.5 12.8 H25.2 Q28 12.8 28 15.6 V16.5" fill="none" stroke="#9A582C" stroke-width="1.9" stroke-linecap="round"/>
      <path d="M18.5 35.2 H25.2 Q28 35.2 28 32.4 V31.5" fill="none" stroke="#2F5586" stroke-width="1.9" stroke-linecap="round"/>
      <circle cx="28" cy="24" r="7.5" fill="#FFFFFF" stroke="#24303F" stroke-width="2"/>
      <circle cx="28" cy="24" r="5.3" fill="#F6E8E8"/>
      <path d="M25.3 21.3 L30.7 26.7 M30.7 21.3 L25.3 26.7" stroke="#A83D3B" stroke-width="2.15" stroke-linecap="round"/>
      <line x1="35.5" y1="24" x2="42.2" y2="24" stroke="#24303F" stroke-width="2.1" stroke-linecap="round"/>
      <path d="M38.4 20.3 L43.2 24 L38.4 27.7" fill="none" stroke="#24303F" stroke-width="2.05" stroke-linecap="round" stroke-linejoin="round"/>
    `,
  },
  {
    id: 'corpus-stream',
    family: 'engines',
    name: '大规模语料流式筛池',
    en: 'Streaming Corpus Pool',
    accent: 'blue',
    usage: '大规模去重语料池 / 流式筛选与精炼管道',
    markup: `
      <path d="M6.5 11 V32.2 C6.5 35 11.4 37.2 17.5 37.2 C23.6 37.2 28.5 35 28.5 32.2 V11 Z" fill="#E4ECF5" stroke="#24303F" stroke-width="2" stroke-linejoin="round"/>
      <path d="M6.5 18.2 C6.5 20.8 11.4 22.7 17.5 22.7 C23.6 22.7 28.5 20.8 28.5 18.2" fill="none" stroke="#2F5586" stroke-width="1.5" opacity="0.75"/>
      <path d="M6.5 25.4 C6.5 28 11.4 29.9 17.5 29.9 C23.6 29.9 28.5 28 28.5 25.4" fill="none" stroke="#2F5586" stroke-width="1.5" opacity="0.75"/>
      <ellipse cx="17.5" cy="11" rx="11" ry="4.4" fill="#FFFFFF" stroke="#24303F" stroke-width="2"/>
      <circle cx="31.5" cy="15.8" r="1.75" fill="#2F5586"/>
      <circle cx="35.6" cy="12.8" r="1.75" fill="#2F5586"/>
      <circle cx="39.5" cy="16" r="1.75" fill="#64748B"/>
      <polygon points="24,19.8 42.5,19.8 35.8,28.8 35.8,36.8 31,39 31,28.8" fill="#F4EAE0" stroke="#24303F" stroke-width="2" stroke-linejoin="round"/>
      <line x1="27.8" y1="23.2" x2="38.7" y2="23.2" stroke="#9A582C" stroke-width="1.45" stroke-linecap="round"/>
      <circle cx="33.4" cy="41.8" r="2" fill="#2F6E5B" stroke="#24303F" stroke-width="1.2"/>
    `,
  },
  {
    id: 'sparse-circuit',
    family: 'engines',
    name: '稀疏网络 / 拓扑隔离',
    en: 'Sparse Circuit (S / P)',
    accent: 'blue',
    usage: '恒密度稀疏网络 / 稳定 S 与可塑 P 隔离拓扑 / 连接组子网',
    markup: `
      <rect x="5" y="7" width="38" height="34" rx="5.5" fill="#FFFFFF" stroke="#24303F" stroke-width="2"/>
      <line x1="13" y1="15" x2="24" y2="15" stroke="#2F5586" stroke-width="2"/>
      <line x1="24" y1="15" x2="35" y2="15" stroke="#2F5586" stroke-width="2"/>
      <line x1="13" y1="15" x2="24" y2="24" stroke="#64748B" stroke-width="1.5" stroke-dasharray="3.2 2"/>
      <line x1="24" y1="15" x2="35" y2="24" stroke="#64748B" stroke-width="1.5" stroke-dasharray="3.2 2"/>
      <line x1="13" y1="24" x2="24" y2="33" stroke="#A66C2E" stroke-width="1.9"/>
      <line x1="13" y1="33" x2="24" y2="33" stroke="#A66C2E" stroke-width="1.9"/>
      <line x1="24" y1="24" x2="35" y2="33" stroke="#A66C2E" stroke-width="1.9"/>
      <line x1="24" y1="33" x2="35" y2="33" stroke="#A66C2E" stroke-width="1.9"/>
      <circle cx="13" cy="15" r="3.4" fill="#2F5586" stroke="#24303F" stroke-width="1.5"/>
      <circle cx="24" cy="15" r="3.4" fill="#2F5586" stroke="#24303F" stroke-width="1.5"/>
      <circle cx="35" cy="15" r="3.4" fill="#2F5586" stroke="#24303F" stroke-width="1.5"/>
      <circle cx="13" cy="24" r="3.1" fill="#E4ECF5" stroke="#26446B" stroke-width="1.5"/>
      <circle cx="24" cy="24" r="3.1" fill="#E4ECF5" stroke="#26446B" stroke-width="1.5"/>
      <circle cx="35" cy="24" r="3.1" fill="#F4EAE0" stroke="#9A582C" stroke-width="1.5"/>
      <circle cx="13" cy="33" r="3.1" fill="#F4EAE0" stroke="#9A582C" stroke-width="1.5"/>
      <circle cx="24" cy="33" r="3.1" fill="#F4EAE0" stroke="#9A582C" stroke-width="1.5"/>
      <circle cx="35" cy="33" r="3.1" fill="#F4EAE0" stroke="#9A582C" stroke-width="1.5"/>
    `,
  },

  /* ==================== FAMILY 3: CODE & MICRO-ARTIFACTS ==================== */
  {
    id: 'contract-doc',
    family: 'artifacts',
    name: '目标合约 / 源码文件',
    en: 'Contract Source (.sol)',
    accent: 'blue',
    usage: '目标智能合约源码 / 固定指纹快照输入',
    markup: `
      <defs>
        <mask id="__MASK_ID__" maskUnits="userSpaceOnUse" maskContentUnits="userSpaceOnUse" x="0" y="0" width="48" height="48">
          <rect x="0" y="0" width="48" height="48" fill="#FFFFFF"/>
          <circle cx="34.5" cy="34.5" r="10.3" fill="#000000"/>
        </mask>
      </defs>
      <g mask="url(#__MASK_ID__)">
        <path d="M8.5 9.5 C8.5 7.6 10.1 6 12 6 H26 L34.5 14.5 V38.5 C34.5 40.4 32.9 42 31 42 H12 C10.1 42 8.5 40.4 8.5 38.5 Z" fill="#FFFFFF" stroke="#24303F" stroke-width="2" stroke-linejoin="round"/>
        <path d="M26 6 V14.5 H34.5 Z" fill="#E4ECF5" stroke="#24303F" stroke-width="1.8" stroke-linejoin="round"/>
        <line x1="13.5" y1="18.5" x2="22" y2="18.5" stroke="#2F5586" stroke-width="1.95" stroke-linecap="round"/>
        <line x1="16" y1="24" x2="29" y2="24" stroke="#64748B" stroke-width="1.75" stroke-linecap="round"/>
        <line x1="16" y1="29.2" x2="24.5" y2="29.2" stroke="#64748B" stroke-width="1.75" stroke-linecap="round"/>
        <line x1="13.5" y1="34.5" x2="21.5" y2="34.5" stroke="#94A3B8" stroke-width="1.75" stroke-linecap="round"/>
      </g>
      <circle cx="34.5" cy="34.5" r="8" fill="#2F5586" stroke="#24303F" stroke-width="1.9"/>
      <polygon points="34.5,29.5 38,34.5 34.5,39.5 31,34.5" fill="#FFFFFF"/>
    `,
  },
  {
    id: 'diff-patch',
    family: 'artifacts',
    name: '受限差分构造',
    en: 'Constrained Diff',
    accent: 'green',
    usage: '基线 → 补丁 → 对照受限差分 / AST 形态守恒编辑',
    markup: `
      <defs>
        <mask id="__MASK_ID__" maskUnits="userSpaceOnUse" maskContentUnits="userSpaceOnUse" x="0" y="0" width="48" height="48">
          <rect x="0" y="0" width="48" height="48" fill="#FFFFFF"/>
          <circle cx="36.5" cy="12" r="8.8" fill="#000000"/>
        </mask>
      </defs>
      <g mask="url(#__MASK_ID__)">
        <rect x="5.5" y="8.5" width="34" height="32.5" rx="4.5" fill="#FFFFFF" stroke="#24303F" stroke-width="2"/>
        <path d="M5.5 13 C5.5 10.5 7.5 8.5 10 8.5 H35 C37.5 8.5 39.5 10.5 39.5 13 V15.5 H5.5 Z" fill="#E2E8F0" stroke="#24303F" stroke-width="2" stroke-linejoin="round"/>
        <circle cx="10.2" cy="12" r="1.3" fill="#64748B"/>
        <circle cx="14.2" cy="12" r="1.3" fill="#64748B"/>
        <rect x="9" y="18.6" width="27" height="8" rx="2" fill="#F6E8E8"/>
        <line x1="12" y1="22.6" x2="15.8" y2="22.6" stroke="#A83D3B" stroke-width="2" stroke-linecap="round"/>
        <line x1="19" y1="22.6" x2="32.5" y2="22.6" stroke="#A83D3B" stroke-width="1.75" stroke-linecap="round" opacity="0.85"/>
        <rect x="9" y="29.4" width="27" height="8" rx="2" fill="#E5F2EC"/>
        <path d="M13.9 31.4 V35.4 M12 33.4 H15.8" stroke="#2F6E5B" stroke-width="2" stroke-linecap="round"/>
        <line x1="19" y1="33.4" x2="33.5" y2="33.4" stroke="#245245" stroke-width="1.75" stroke-linecap="round" opacity="0.85"/>
      </g>
      <circle cx="36.5" cy="12" r="6.7" fill="#E4ECF5" stroke="#24303F" stroke-width="1.85"/>
      <path d="M34.3 11.4 V10 C34.3 8.8 35.3 7.9 36.5 7.9 C37.7 7.9 38.7 8.8 38.7 10 V11.4" fill="none" stroke="#26446B" stroke-width="1.6" stroke-linecap="round"/>
      <rect x="33.2" y="11.4" width="6.6" height="4.6" rx="1.1" fill="#2F5586"/>
    `,
  },
  {
    id: 'toy-trace',
    family: 'artifacts',
    name: '整数演算 / 真值微表',
    en: 'Toy Trace / Table',
    accent: 'orange',
    usage: 'toy_trace 整数状态推演表 / 双侧差分真值矩阵 / 环境状态表',
    markup: `
      <rect x="6" y="8" width="36" height="32" rx="4.5" fill="#FFFFFF" stroke="#24303F" stroke-width="2"/>
      <path d="M6 12.5 C6 10 8 8 10.5 8 H37.5 C40 8 42 10 42 12.5 V16 H6 Z" fill="#E4ECF5" stroke="#24303F" stroke-width="2" stroke-linejoin="round"/>
      <rect x="7" y="24" width="34" height="8" fill="#F4EAE0"/>
      <line x1="6" y1="24" x2="42" y2="24" stroke="#CBD5E1" stroke-width="1.35"/>
      <line x1="6" y1="32" x2="42" y2="32" stroke="#CBD5E1" stroke-width="1.35"/>
      <line x1="19" y1="16" x2="19" y2="40" stroke="#CBD5E1" stroke-width="1.35"/>
      <line x1="30.5" y1="16" x2="30.5" y2="40" stroke="#CBD5E1" stroke-width="1.35"/>
      <line x1="10" y1="12" x2="16" y2="12" stroke="#26446B" stroke-width="1.65" stroke-linecap="round"/>
      <line x1="22.5" y1="12" x2="27" y2="12" stroke="#26446B" stroke-width="1.65" stroke-linecap="round"/>
      <line x1="34" y1="12" x2="38.5" y2="12" stroke="#26446B" stroke-width="1.65" stroke-linecap="round"/>
      <line x1="9.8" y1="20" x2="15.5" y2="20" stroke="#475569" stroke-width="1.65" stroke-linecap="round"/>
      <line x1="9.8" y1="28" x2="15.5" y2="28" stroke="#7C4523" stroke-width="1.65" stroke-linecap="round"/>
      <line x1="9.8" y1="36" x2="15.5" y2="36" stroke="#475569" stroke-width="1.65" stroke-linecap="round"/>
      <path d="M22.5 20 L24.2 21.8 L27.1 18.4" fill="none" stroke="#2F6E5B" stroke-width="1.95" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M34 20 L35.7 21.8 L38.6 18.4" fill="none" stroke="#2F6E5B" stroke-width="1.95" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M22.5 28 L24.2 29.8 L27.1 26.4" fill="none" stroke="#2F6E5B" stroke-width="1.95" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M34.4 26.2 L38.2 30 M38.2 26.2 L34.4 30" stroke="#A83D3B" stroke-width="2.05" stroke-linecap="round"/>
      <path d="M22.5 36 L24.2 37.8 L27.1 34.4" fill="none" stroke="#2F6E5B" stroke-width="1.95" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M34 36 L35.7 37.8 L38.6 34.4" fill="none" stroke="#2F6E5B" stroke-width="1.95" stroke-linecap="round" stroke-linejoin="round"/>
      <rect x="6" y="8" width="36" height="32" rx="4.5" fill="none" stroke="#24303F" stroke-width="2"/>
    `,
  },
  {
    id: 'probe-micro',
    family: 'artifacts',
    name: 'EVM 微探针 / 实验',
    en: 'Micro-Probe & Experiment',
    accent: 'green',
    usage: 'needs_probe 交互式最小探测脚本 / 本地 PoC 实测',
    markup: `
      <path d="M20 7 V17 L9.6 36.2 C8.3 38.6 10 41.5 12.8 41.5 H35.2 C38 41.5 39.7 38.6 38.4 36.2 L28 17 V7 Z" fill="#FFFFFF"/>
      <path d="M15.1 26.8 H32.9 L37.7 35.8 C38.6 37.5 37.4 39.8 35.4 39.8 H12.6 C10.6 39.8 9.4 37.5 10.3 35.8 Z" fill="#D7EBE3"/>
      <path d="M14.2 33.8 H18.8 L21.4 29.2 L24.8 37.2 L27.4 32.5 H33.6" fill="none" stroke="#245245" stroke-width="1.95" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="23.5" cy="21.5" r="1.75" fill="#2F5586"/>
      <circle cx="27.2" cy="18.2" r="1.3" fill="#2F6E5B"/>
      <path d="M20 7 V17 L9.6 36.2 C8.3 38.6 10 41.5 12.8 41.5 H35.2 C38 41.5 39.7 38.6 38.4 36.2 L28 17 V7 Z" fill="none" stroke="#24303F" stroke-width="2" stroke-linejoin="round"/>
      <line x1="17.5" y1="7" x2="30.5" y2="7" stroke="#24303F" stroke-width="2.2" stroke-linecap="round"/>
    `,
  },

  /* ==================== FAMILY 4: SANDBOXES & GUARDRAILS ==================== */
  {
    id: 'sandbox-forge',
    family: 'security',
    name: '隔离 EVM 验证沙盒',
    en: 'Isolated Sandbox',
    accent: 'green',
    usage: '离线执行沙盒 / 只读内存 Fork / 双侧验证基座',
    markup: `
      <path d="M24 5.5 L39.5 11.2 V23.2 C39.5 32.8 32.8 39 24 42.5 C15.2 39 8.5 32.8 8.5 23.2 V11.2 Z" fill="#E5F2EC"/>
      <path d="M24 6.5 L38.5 11.8 V23.2 C38.5 32.1 32.2 38 24 41.4 Z" fill="#D7EBE3" opacity="0.7"/>
      <path d="M24 5.5 L39.5 11.2 V23.2 C39.5 32.8 32.8 39 24 42.5 C15.2 39 8.5 32.8 8.5 23.2 V11.2 Z" fill="none" stroke="#24303F" stroke-width="2" stroke-linejoin="round"/>
      <rect x="14.5" y="15.2" width="19" height="13.8" rx="2.8" fill="#24303F"/>
      <path d="M18.2 19.3 L21.6 22.1 L18.2 24.9" fill="none" stroke="#7AB89E" stroke-width="1.95" stroke-linecap="round" stroke-linejoin="round"/>
      <line x1="23.8" y1="24.9" x2="29.4" y2="24.9" stroke="#7AB89E" stroke-width="1.95" stroke-linecap="round"/>
      <path d="M21.8 33.4 V32.2 C21.8 31 22.8 30.1 24 30.1 C25.2 30.1 26.2 31 26.2 32.2 V33.4" fill="none" stroke="#245245" stroke-width="1.65" stroke-linecap="round"/>
      <rect x="20.4" y="33.2" width="7.2" height="5" rx="1.2" fill="#2F6E5B" stroke="#24303F" stroke-width="1.45"/>
    `,
  },
  {
    id: 'receipt-hash',
    family: 'security',
    name: '哈希绑定执行收据',
    en: 'Hash-Bound Receipt',
    accent: 'green',
    usage: '同源码 SHA-256 指纹 receipt.json / 双侧实证定案凭证',
    markup: `
      <defs>
        <mask id="__MASK_ID__" maskUnits="userSpaceOnUse" maskContentUnits="userSpaceOnUse" x="0" y="0" width="48" height="48">
          <rect x="0" y="0" width="48" height="48" fill="#FFFFFF"/>
          <circle cx="34.2" cy="33" r="10.4" fill="#000000"/>
        </mask>
      </defs>
      <g mask="url(#__MASK_ID__)">
        <path d="M9 8.5 C9 7.1 10.1 6 11.5 6 H31 C32.4 6 33.5 7.1 33.5 8.5 V41 L29.7 38.2 L26 41 L21.3 38.2 L16.7 41 L12.9 38.2 L9 41 Z" fill="#FFFFFF" stroke="#24303F" stroke-width="2" stroke-linejoin="round"/>
        <rect x="13" y="10.5" width="16.5" height="4.8" rx="1.5" fill="#E4ECF5"/>
        <line x1="15.3" y1="12.9" x2="27.3" y2="12.9" stroke="#26446B" stroke-width="1.55" stroke-linecap="round"/>
        <line x1="13" y1="20" x2="29" y2="20" stroke="#64748B" stroke-width="1.7" stroke-linecap="round"/>
        <line x1="13" y1="25.2" x2="24.5" y2="25.2" stroke="#64748B" stroke-width="1.7" stroke-linecap="round"/>
        <line x1="13" y1="30.5" x2="21.5" y2="30.5" stroke="#94A3B8" stroke-width="1.7" stroke-linecap="round"/>
      </g>
      <circle cx="34.2" cy="33" r="8.2" fill="#2F6E5B" stroke="#24303F" stroke-width="1.9"/>
      <path d="M30.4 33.2 L33 35.8 L38.2 30.4" fill="none" stroke="#FFFFFF" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round"/>
    `,
  },
  {
    id: 'guardrail-block',
    family: 'security',
    name: '安全门禁 / 快退拦截',
    en: 'Security Guardrail',
    accent: 'red',
    usage: 'FFI/Broadcast 禁令 / 差分公平护栏 / blocked_reason 1 次快退',
    markup: `
      <polygon points="17.2,6 30.8,6 42,17.2 42,30.8 30.8,42 17.2,42 6,30.8 6,17.2" fill="#F6E8E8" stroke="#24303F" stroke-width="2" stroke-linejoin="round"/>
      <polygon points="19,10 29,10 38,19 38,29 29,38 19,38 10,29 10,19" fill="#FFFFFF" stroke="#A83D3B" stroke-width="1.35" stroke-opacity="0.55" stroke-linejoin="round"/>
      <line x1="17.5" y1="17.5" x2="30.5" y2="30.5" stroke="#A83D3B" stroke-width="3.2" stroke-linecap="round"/>
      <line x1="30.5" y1="17.5" x2="17.5" y2="30.5" stroke="#A83D3B" stroke-width="3.2" stroke-linecap="round"/>
    `,
  },
  {
    id: 'budget-ledger',
    family: 'security',
    name: '预算与容错检查点账本',
    en: 'Budget & State Ledger',
    accent: 'orange',
    usage: 'Reserve → Settle 保守计费 / OS PID 恢复 / 原子状态锁',
    markup: `
      <defs>
        <mask id="__MASK_ID__" maskUnits="userSpaceOnUse" maskContentUnits="userSpaceOnUse" x="0" y="0" width="48" height="48">
          <rect x="0" y="0" width="48" height="48" fill="#FFFFFF"/>
          <circle cx="34.5" cy="33.2" r="10.6" fill="#000000"/>
        </mask>
      </defs>
      <g mask="url(#__MASK_ID__)">
        <rect x="7.5" y="6.5" width="26.5" height="35" rx="3.8" fill="#F2F6FA" stroke="#24303F" stroke-width="2"/>
        <path d="M7.5 10.3 C7.5 8.2 9.2 6.5 11.3 6.5 H14.3 V41.5 H11.3 C9.2 41.5 7.5 39.8 7.5 37.7 Z" fill="#C9D9EA" stroke="#24303F" stroke-width="2" stroke-linejoin="round"/>
        <rect x="17.7" y="12.5" width="12.2" height="5.2" rx="1.5" fill="#FFFFFF" stroke="#2F5586" stroke-width="1.4"/>
        <line x1="18" y1="22.8" x2="29" y2="22.8" stroke="#64748B" stroke-width="1.7" stroke-linecap="round"/>
        <line x1="18" y1="27.6" x2="24.5" y2="27.6" stroke="#64748B" stroke-width="1.7" stroke-linecap="round"/>
      </g>
      <circle cx="34.5" cy="33.2" r="8.4" fill="#F6EEDB" stroke="#24303F" stroke-width="1.9"/>
      <circle cx="34.5" cy="33.2" r="5.8" fill="#E7D4A8" stroke="#A66C2E" stroke-width="1.15"/>
      <path d="M34.5 28.4 V38 M36.9 30.8 C36.9 29.7 35.8 29.2 34.5 29.2 C33.1 29.2 32.2 29.8 32.2 30.9 C32.2 32.1 33.4 32.4 34.6 32.8 C35.9 33.2 37 33.7 37 35 C37 36.2 35.9 36.9 34.4 36.9 C33 36.9 32 36.2 31.9 35.1" fill="none" stroke="#7C4523" stroke-width="1.6" stroke-linecap="round"/>
    `,
  },
];

export const PAPER_ICON_MAP = Object.fromEntries(PAPER_ICONS.map(it => [it.id, it]));

/** Build a standalone camera-ready SVG string for export / Inkscape / Illustrator / PPT */
export function paperIconSvgString(id, size = 48, maskSuffix = '') {
  const item = PAPER_ICON_MAP[id];
  if (!item) return '';
  const safeLabel = escXml(item.en);
  const maskId = `pi-cut-${id}${maskSuffix}`;
  const body = item.markup.trim().replaceAll('__MASK_ID__', maskId);
  return `<svg xmlns="${NS}" width="${size}" height="${size}" viewBox="0 0 48 48" role="img" aria-label="${safeLabel}"><title>${safeLabel}</title>${body}</svg>`;
}

/** Build an SVG DOM element (<svg> or embedded <g>) for canvas or gallery rendering */
export function paperIconElement(id, {size = 48, embedded = false, x = 0, y = 0, flipX = false} = {}) {
  const item = PAPER_ICON_MAP[id];
  if (!item) return null;
  const parser = new DOMParser();
  const doc = parser.parseFromString(paperIconSvgString(id, size, `-${++_maskSeq}`), 'image/svg+xml');
  const root = document.importNode(doc.documentElement, true);
  if (!embedded) return root;
  const g = document.createElementNS(NS, 'g');
  const scale = size / 48;
  const tf = flipX
    ? `translate(${(x + size).toFixed(2)} ${y}) scale(${(-scale).toFixed(4)} ${scale.toFixed(4)})`
    : `translate(${x} ${y}) scale(${scale.toFixed(4)})`;
  g.setAttribute('transform', tf);
  for (const child of [...root.childNodes]) {
    if (child.nodeType === 1 && child.tagName !== 'title') g.append(child);
  }
  return g;
}
