/* =========================================================================
 *  Agent 助手合集 · 可交互原型 · 渲染 + 交互引擎（多助手）
 * ========================================================================= */

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const icon = (name, cls = '', fill = false) =>
  `<span class="material-symbols-outlined ${fill ? 'fill' : ''} ${cls}">${name}</span>`;

/* ---------- 全局状态 ---------- */
const state = {
  view: 'hub',
  assistantId: 'balance',
  screenId: 'intent',
  selectedPlan: null,
  messages: [],
  todos: [],
  products: [],
  fallbackIdx: 0,
  finished: false,
};

/* ---------- 数据访问 ---------- */
const currentAssistant = () => ASSISTANTS[state.assistantId];
const getScreen = id => currentAssistant().screens.find(s => s.id === id);

/* =========================================================================
 *  渲染入口
 * ========================================================================= */
function render() {
  const app = $('#app');
  if (state.view === 'hub') {
    app.innerHTML = renderTopbar('hub') + renderHub();
  } else if (state.view === 'assistantHome') {
    app.innerHTML = renderTopbar('assistantHome') + renderAssistantHome();
    bindAssistantHome();
  } else {
    app.innerHTML = renderTopbar('workspace') + renderWorkspace();
    bindWorkspace();
  }
  bindRemote();
}

/* =========================================================================
 *  顶栏
 * ========================================================================= */
function renderTopbar(mode) {
  const a = currentAssistant();
  const breadcrumb = (mode === 'workspace' || mode === 'assistantHome')
    ? `<nav class="flex items-center gap-xs font-title-sm text-title-sm">
         <span class="text-on-surface-variant cursor-pointer hover:text-on-surface" onclick="goHub()">Agent助手</span>
         <span class="material-symbols-outlined text-[16px] text-on-surface-variant">chevron_right</span>
         <span class="text-primary flex items-center gap-xs cursor-pointer">${a.name} <span class="material-symbols-outlined text-[16px]">expand_more</span></span>
       </nav>`
    : `<nav class="flex items-center gap-lg ml-xl">
         <span class="text-on-surface-variant hover:text-on-surface font-title-sm text-title-sm pb-4 transition-colors cursor-pointer">首页</span>
         <span class="text-primary border-b-2 border-primary pb-4 font-title-sm text-title-sm mt-4">Agent助手</span>
         <span class="text-on-surface-variant hover:text-on-surface font-title-sm text-title-sm pb-4 transition-colors cursor-pointer">配置中心</span>
       </nav>`;
  return `
  <header class="fixed top-0 left-0 right-0 h-[56px] z-50 bg-surface-high border-b border-outline-variant flex items-center justify-between px-margin">
    <div class="flex items-center gap-xl">
      <div class="flex items-center gap-sm cursor-pointer" onclick="goHub()">
        <div class="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-white font-bold text-sm">L1</div>
        <span class="font-headline-md text-headline-md font-bold text-on-surface">L1 王者工作台</span>
      </div>
      ${breadcrumb}
    </div>
    <div class="flex items-center gap-lg">
      <div class="flex items-center gap-xs px-md py-sm bg-primary/10 border border-primary/30 rounded-lg cursor-pointer hover:bg-primary/20 transition-colors" onclick="location.href='flow.html'">
        <span class="material-symbols-outlined text-[18px] text-primary">account_tree</span>
        <span class="font-title-sm text-title-sm text-primary">交互流程总览</span>
      </div>
      <div class="flex items-center gap-xs px-md py-sm bg-surface rounded-lg cursor-pointer hover:bg-surface-highest transition-colors">
        <span class="font-title-sm text-title-sm text-on-surface">王者荣耀</span>
        <span class="material-symbols-outlined text-[18px]">keyboard_arrow_down</span>
      </div>
      <div class="flex items-center gap-sm pl-md border-l border-outline-variant">
        <div class="text-right">
          <div class="font-title-sm text-title-sm text-on-surface">jasonlyan</div>
          <div class="text-[10px] text-on-surface-variant leading-none">Senior Engineer</div>
        </div>
        <div class="w-8 h-8 rounded-full bg-primary/30 border border-outline-variant flex items-center justify-center text-primary font-bold text-xs">达</div>
      </div>
    </div>
  </header>`;
}

/* =========================================================================
 *  首页
 * ========================================================================= */
function renderHub() {
  const cards = HUB.agents.map(ag => {
    if (ag.disabled) {
      return `<div class="tonal-1 p-xl rounded-xl border border-outline-variant flex flex-col opacity-50 cursor-not-allowed">
        <div class="w-12 h-12 bg-surface-highest rounded-lg flex items-center justify-center mb-lg">${icon(ag.icon, 'text-on-surface-variant text-[28px]')}</div>
        <h3 class="font-headline-md text-headline-md mb-xs text-on-surface-variant">${ag.name}</h3>
        <p class="font-body-sm text-body-sm text-on-surface-variant mb-xl line-clamp-2">${ag.desc}</p>
        <div class="mt-auto flex gap-xs">
          <span class="px-sm py-0.5 bg-surface-highest text-on-surface-variant font-label-caps text-label-caps rounded">${ag.tag}</span>
          <span class="px-sm py-0.5 bg-outline/20 text-on-surface-variant font-label-caps text-label-caps rounded">${ag.status}</span>
        </div></div>`;
    }
    const onclick = ag.go ? `enterAssistant('${ag.go}')` : `toast('该助手暂未开放')`;
    return `<div class="agent-card tonal-1 p-xl rounded-xl border border-outline-variant flex flex-col cursor-pointer relative group" onclick="${onclick}">
      ${ag.badge ? `<div class="absolute top-4 right-4 ${ag.primary?'bg-primary/20 text-primary':'bg-warning/15 text-warning'} px-sm py-0.5 rounded text-[10px] font-bold">${ag.badge}</div>` : ''}
      <div class="w-12 h-12 ${ag.primary?'bg-primary/10':'bg-surface-high'} rounded-lg flex items-center justify-center mb-lg group-hover:bg-primary/20 transition-colors">
        ${icon(ag.icon, `text-[28px] ${ag.primary?'text-primary':'text-on-surface'}`, ag.fill)}
      </div>
      <h3 class="font-headline-md text-headline-md mb-xs">${ag.name}</h3>
      <p class="font-body-sm text-body-sm text-on-surface-variant mb-xl line-clamp-2">${ag.desc}</p>
      <div class="mt-auto flex items-center justify-between">
        <div class="flex gap-xs">
          <span class="px-sm py-0.5 bg-surface-highest text-on-surface-variant font-label-caps text-label-caps rounded">${ag.tag}</span>
          <span class="px-sm py-0.5 bg-${ag.statusColor}/10 text-${ag.statusColor} font-label-caps text-label-caps rounded">${ag.status}</span>
        </div>
        ${icon('arrow_forward_ios', 'text-on-surface-variant opacity-0 group-hover:opacity-100 transition-opacity text-[16px]')}
      </div></div>`;
  }).join('');

  const tasks = HUB.recentTasks.map(t => {
    const onclick = t.assistantId ? `enterAssistant('${t.assistantId}')` : `toast('该助手暂未开放')`;
    return `<div class="flex-shrink-0 w-[300px] tonal-2 p-lg rounded-lg border-l-4 border-${t.statusColor} hover:bg-surface-highest transition-colors cursor-pointer" onclick="${onclick}">
      <div class="flex justify-between items-start mb-md">
        <h4 class="font-title-sm text-title-sm text-on-surface truncate pr-8">${t.name}</h4>
        <span class="px-sm py-0.5 bg-${t.statusColor}/10 text-${t.statusColor} font-label-caps text-[10px] rounded">${t.status}</span>
      </div>
      <div class="flex items-center gap-xs text-on-surface-variant mb-xs">${icon('smart_toy', 'text-[14px]')}<span class="font-body-sm text-body-sm">${t.agent}</span></div>
      <div class="text-[11px] text-on-surface-variant mt-md">${t.time}</div>
    </div>`;
  }).join('');

  return `
  <main class="mt-[56px] flex-grow flex justify-center overflow-y-auto bg-background scroll" style="height:100vh">
    <div class="w-full max-w-[1200px] px-margin py-xl">
      <div class="flex justify-between items-start mb-xl">
        <div>
          <h1 class="font-display-lg text-display-lg mb-xs">Agent 助手</h1>
          <p class="font-body-base text-body-base text-on-surface-variant max-w-[600px]">面向研发管线的 AI 智能体合集，选择一个助手开始工作。随 AI 工程推进，这里会接入更多助手。</p>
        </div>
        <div class="flex gap-md">
          <div class="relative">
            ${icon('search', 'absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-[20px]')}
            <input class="pl-10 pr-4 py-2 bg-surface-dim border border-outline rounded-lg font-body-base text-body-base text-on-surface focus:border-primary w-64 transition-all" placeholder="搜索助手"/>
          </div>
          <button class="flex items-center gap-xs px-lg py-2 bg-surface-high text-on-surface-variant font-title-sm text-title-sm rounded-lg hover:bg-surface-highest transition-all cursor-pointer">${icon('add', 'text-[20px]')}接入新助手</button>
        </div>
      </div>
      <div class="flex gap-sm mb-xl">
        ${['全部','策划','美术','程序','通用'].map((f,i) => `<button class="px-lg py-1.5 rounded-full font-title-sm text-title-sm ${i===0?'bg-primary text-white':'bg-surface text-on-surface-variant hover:bg-surface-highest'} transition-colors">${f}</button>`).join('')}
      </div>
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-xl mb-[48px]">${cards}</div>
      <section class="mt-xl">
        <div class="flex items-center justify-between mb-lg">
          <h2 class="font-headline-md text-headline-md flex items-center gap-sm">${icon('history', 'text-primary')}我最近的任务</h2>
        </div>
        <div class="flex gap-gutter overflow-x-auto pb-4 scroll">${tasks}</div>
      </section>
    </div>
  </main>`;
}

/* =========================================================================
 *  助手首页（散点 workflow 三入口）
 * ========================================================================= */
function renderAssistantHome() {
  const a = currentAssistant();
  const h = a.home || {};
  const mainEntry = h.mainEntry || {};
  const tools = (h.tools||[]).map(t => `
    <div class="agent-card tonal-1 p-xl rounded-xl border border-outline-variant flex flex-col cursor-pointer relative group" onclick="goToScreen('${t.id}')">
      <div class="absolute top-4 right-4 px-sm py-0.5 bg-primary/15 text-primary font-label-caps text-[10px] rounded">${t.badge||''}</div>
      <div class="w-12 h-12 bg-surface-high rounded-lg flex items-center justify-center mb-lg group-hover:bg-primary/20 transition-colors">${icon(t.icon,'text-[28px] text-primary')}</div>
      <h3 class="font-headline-md text-headline-md mb-xs">${t.name}</h3>
      <p class="font-body-sm text-body-sm text-on-surface-variant mb-lg line-clamp-2">${t.desc}</p>
      <div class="mt-auto flex items-center justify-between">
        <span class="px-sm py-0.5 bg-primary/10 text-primary font-label-caps text-label-caps rounded">${t.badge||''}</span>
        ${icon('arrow_forward_ios','text-on-surface-variant opacity-0 group-hover:opacity-100 transition-opacity text-[16px]')}
      </div>
    </div>`).join('');
  const tasks = (h.historyTasks||[]).map(t => {
    const tp = TASK_TYPES[t.type] || { label: t.type, color: '#9aa0ab' };
    const sIcon = t.status==='进行中' ? `<span class="w-2 h-2 rounded-full bg-primary animate-pulse"></span>`
      : t.status==='待确认' ? `<span class="text-warning text-[14px] leading-none">?</span>`
      : t.status==='已完成' ? `<span class="text-tertiary text-[14px] leading-none">✓</span>`
      : `<span class="w-2 h-2 rounded-full bg-on-surface-variant"></span>`;
    return `
    <div class="flex items-center gap-lg p-lg rounded-lg ${t.current?'bg-surface-high border border-primary/30':'hover:bg-surface-high border border-outline-variant'} cursor-pointer transition-all" onclick="goToScreen('workspace')">
      <div class="flex-1 min-w-0">
        <div class="flex items-center gap-sm mb-1">
          <span class="px-1.5 py-0.5 rounded text-[10px] font-bold whitespace-nowrap" style="background:${tp.color}20;color:${tp.color}">${tp.label}</span>
          <h4 class="font-title-sm text-title-sm text-on-surface truncate">${t.name}</h4>
          ${t.current?'<span class="text-[9px] bg-primary text-white px-1.5 py-0.5 rounded font-bold">当前</span>':''}
        </div>
        <div class="flex items-center gap-md text-[11px] text-on-surface-variant">
          <span class="flex items-center gap-xs">${icon('fork_right','text-[12px]')}${t.stage}</span>
          <span>${t.time}</span>
        </div>
      </div>
      <div class="flex items-center gap-sm">
        <span class="flex items-center justify-center w-5 h-5">${sIcon}</span>
        <span class="font-body-sm text-body-sm ${t.statusColor==='primary'?'text-primary':t.statusColor==='warning'?'text-warning':t.statusColor==='tertiary'?'text-tertiary':'text-on-surface-variant'}">${t.status}</span>
      </div>
    </div>`;
  }).join('');
  return `
  <main class="mt-[56px] flex-grow overflow-y-auto bg-background scroll" style="height:calc(100vh - 56px)">
    <div class="max-w-[1200px] mx-auto px-margin py-xl">
      <div class="mb-xl">
        <div class="flex items-center gap-md mb-xs">
          <div class="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">${icon(a.icon,'text-primary text-[24px]',a.fill)}</div>
          <h1 class="font-display-lg text-display-lg">${a.name}</h1>
        </div>
        <p class="font-body-base text-body-base text-on-surface-variant max-w-[680px]">${a.desc}</p>
      </div>

      <!-- 新建任务（主入口） -->
      <div class="mb-xl p-xl rounded-xl border border-primary/40 bg-gradient-to-br from-primary/10 to-transparent cursor-pointer hover:border-primary transition-all group" onclick="goToScreen('${mainEntry.screen||'intent'}')">
        <div class="flex items-center gap-xl">
          <div class="w-14 h-14 rounded-xl bg-primary/20 flex items-center justify-center group-hover:scale-105 transition-transform">${icon('rocket_launch','text-primary text-[32px]')}</div>
          <div class="flex-1">
            <h2 class="font-headline-md text-headline-md mb-xs">${mainEntry.title||'新建平衡调整'}</h2>
            <p class="font-body-base text-body-base text-on-surface-variant">${mainEntry.desc||'跑一次完整调整：意图确认 → 数据拉取 → 方案敲定 → 配置执行 → 建单文书 → 效果判断。6 步串成主流程，每步产物落任务工作空间。'}</p>
          </div>
          ${icon('arrow_forward_ios','text-primary text-[20px] group-hover:translate-x-1 transition-transform')}
        </div>
      </div>

      <!-- 独立能力工具 -->
      <section class="mb-xl">
        <div class="flex items-center justify-between mb-lg">
          <h2 class="font-headline-md text-headline-md flex items-center gap-sm">${icon('apps','text-primary')}独立能力工具</h2>
          <span class="font-body-sm text-body-sm text-on-surface-variant">不跑全流程，单点调一个能力 · 产物落工作空间可复用</span>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-lg">${tools}</div>
      </section>

      <!-- 历史调整任务 -->
      <section class="mb-xl">
        <div class="flex items-center justify-between mb-lg">
          <h2 class="font-headline-md text-headline-md flex items-center gap-sm">${icon('history','text-primary')}历史调整任务</h2>
          <button class="flex items-center gap-xs text-on-surface-variant hover:text-primary font-body-sm text-body-sm transition-colors" onclick="goToScreen('workspace')">${icon('workspace_premium','text-[16px]')}任务工作空间</button>
        </div>
        <div class="space-y-sm">${tasks}</div>
      </section>

      <!-- 架构说明 + 设计文档入口 -->
      <div class="grid grid-cols-3 gap-lg">
        <div class="col-span-2 p-lg rounded-lg border border-outline-variant bg-surface-dim/40 flex items-start gap-md">
          ${icon('hub','text-primary text-[20px] mt-1')}
          <div class="font-body-sm text-body-sm text-on-surface-variant">
            <b class="text-on-surface">${a.archTitle||'散点 workflow 架构'}</b>：${a.archDesc||'3 个独立工具既能脱离主流程单点调，也能被主流程串起来调用。任务工作空间让单点重跑不丢上下文。'}
          </div>
        </div>
        <a href="${a.docsUrl||'docs.html'}" class="p-lg rounded-lg border border-primary/40 bg-primary/5 hover:bg-primary/10 transition-all flex items-center gap-md group no-underline">
          ${icon('description','text-primary text-[24px]')}
          <div class="flex-1">
            <div class="font-title-sm text-title-sm text-primary">设计文档</div>
            <div class="text-[11px] text-on-surface-variant">${a.docsSub||'设计文档 + 具体能力需求'}</div>
          </div>
          ${icon('arrow_forward_ios','text-primary text-[16px] group-hover:translate-x-1 transition-transform')}
        </a>
      </div>
    </div>
  </main>`;
}
function bindAssistantHome() { /* 点击绑定已用 onclick 内联，此处预留 */ }

/* =========================================================================
 *  工作台
 * ========================================================================= */
function renderWorkspace() {
  const s = getScreen(state.screenId);
  return `
  <main class="mt-[56px] flex bg-background" style="height:calc(100vh - 56px)">
    ${renderLeftPanel()}
    <section class="flex-1 flex flex-col bg-background min-w-0">
      ${renderStageBar(s)}
      ${renderChat(s)}
      ${renderActionBar(s)}
      ${renderInput(s)}
    </section>
    ${renderRightPanel(s)}
  </main>`;
}

function renderLeftPanel() {
  const a = currentAssistant();
  const tasks = a.taskList.map(t => {
    const tp = TASK_TYPES[t.type] || { label: t.type, color: '#9aa0ab' };
    const sIcon = t.status==='进行中' ? `<span class="w-2 h-2 rounded-full bg-primary animate-pulse"></span>`
      : t.status==='待确认' ? `<span class="text-warning text-[14px] leading-none">?</span>`
      : t.status==='已完成' ? `<span class="text-tertiary text-[14px] leading-none">✓</span>`
      : `<span class="w-2 h-2 rounded-full bg-on-surface-variant"></span>`;
    return `
    <div class="${t.current ? 'bg-surface-high border-l-2 border-primary' : 'hover:bg-surface-high'} ${t.dim ? 'opacity-60' : ''} p-md rounded-lg cursor-pointer transition-all">
      <div class="flex items-center gap-sm mb-1">
        <span class="px-1.5 py-0.5 rounded text-[9px] font-bold whitespace-nowrap flex-shrink-0" style="background:${tp.color}20;color:${tp.color}">${tp.label}</span>
        <span class="font-title-sm text-title-sm ${t.current ? 'text-on-surface' : 'text-on-surface-variant'} truncate">${t.name}</span>
      </div>
      <div class="flex items-center justify-between">
        <span class="text-[10px] text-on-surface-variant truncate">${t.stage||t.status}</span>
        <div class="flex items-center gap-1 flex-shrink-0">
          <span class="flex items-center justify-center w-4 h-4">${sIcon}</span>
          <span class="text-[10px] text-on-surface-variant">${t.time}</span>
        </div>
      </div>
    </div>`;
  }).join('');
  return `
  <aside class="w-[280px] bg-surface flex flex-col border-r border-outline-variant flex-shrink-0">
    <div class="p-lg border-b border-outline-variant">
      <div class="flex items-center justify-between mb-md">
        <h2 class="font-headline-md text-headline-md flex items-center gap-xs">${icon(a.icon, 'text-primary text-[20px]', a.fill)}${a.name}</h2>
      </div>
      <button class="w-full flex items-center justify-center gap-xs py-1 mb-sm text-on-surface-variant hover:text-primary transition-colors font-body-sm text-body-sm" onclick="goAssistantHome()">${icon('arrow_back', 'text-[16px]')}返回助手首页</button>
      <button class="w-full flex items-center justify-center gap-xs py-2 border border-dashed border-outline-variant rounded-lg text-on-surface-variant hover:border-primary hover:text-primary transition-colors font-body-sm text-body-sm" onclick="goToScreen('${(a.home&&a.home.mainEntry&&a.home.mainEntry.screen)||'intent'}')">${icon('add', 'text-[16px]')}新建任务</button>
    </div>
    <div class="px-md py-md flex items-center justify-between">
      <span class="font-label-caps text-label-caps text-on-surface-variant">历史任务</span>
      <span class="text-[10px] text-on-surface-variant">${a.taskList.length}</span>
    </div>
    <div class="flex-1 px-md space-y-sm overflow-y-auto scroll">${tasks}</div>
    <div class="p-lg border-t border-outline-variant space-y-md">
      <div class="flex items-center gap-md text-on-surface-variant hover:text-primary transition-colors cursor-pointer font-label-caps text-label-caps">${icon('help', 'text-[18px]')}文档</div>
      <div class="flex items-center gap-md text-on-surface-variant hover:text-primary transition-colors cursor-pointer font-label-caps text-label-caps">${icon('contact_support', 'text-[18px]')}支持</div>
    </div>
  </aside>`;
}

function renderStageBar(s) {
  if (!s.stage) return '';
  const stages = currentAssistant().stages;
  const dots = stages.map((name, i) => {
    const n = i + 1;
    let cls = 'idle';
    if (n < s.stage) cls = 'done';
    else if (n === s.stage) cls = 'active';
    const isCheckpoint = n === s.stage && ['design','make','quality'].includes(s.id);
    if (isCheckpoint) cls += ' checkpoint';
    const dotContent = cls === 'done' ? 'check' : n;
    return `<div class="flex flex-col items-center gap-2 cursor-pointer" onclick="goToStage(${n})">
      <div class="stage-dot ${cls} w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold">${dotContent}</div>
      <span class="font-label-caps text-[10px] ${cls==='idle'?'text-on-surface-variant':cls.includes('active')?'text-primary':'text-tertiary'}">${name}</span>
    </div>`;
  }).join('');
  return `
  <div class="bg-surface-low/50 py-4 px-margin border-b border-outline-variant flex-shrink-0">
    <div class="flex items-center justify-between max-w-3xl mx-auto relative">
      <div class="absolute top-[14px] left-0 w-full h-[2px] bg-surface-highest z-0"></div>
      ${dots}
    </div>
  </div>`;
}

function renderChat(s) {
  const msgs = state.messages.map((m, i) => renderMessage(m, i)).join('');
  return `
  <div id="chat" class="flex-1 overflow-y-auto scroll px-margin py-xl space-y-xl flex flex-col">
    <div class="text-center text-[11px] text-on-surface-variant">${s.title} · ${s.subtitle}</div>
    ${msgs}
  </div>`;
}

function renderMessage(m, i) {
  if (m.role === 'user') {
    return `<div class="flex justify-end w-full msg-in" data-msg="${i}">
      <div class="bg-primary text-white px-lg py-md rounded-xl max-w-[80%] font-body-base text-body-base">${escapeHtml(m.text)}</div>
    </div>`;
  }
  const card = m.card ? renderCard(m.card.type) : '';
  return `<div class="flex items-start gap-md w-full msg-in" data-msg="${i}">
    <div class="w-8 h-8 rounded-lg bg-surface-high border border-primary/30 flex items-center justify-center text-primary flex-shrink-0">${icon('auto_awesome', 'text-[20px]')}</div>
    <div class="space-y-lg flex-1 min-w-0 max-w-[640px]">
      ${m.text ? `<div class="font-body-base text-body-base">${escapeHtml(m.text)}</div>` : ''}
      ${card}
    </div>
  </div>`;
}

function renderInput(s) {
  return `
  <div class="px-margin py-md bg-surface-dim/60 border-t border-outline-variant flex-shrink-0">
    <div class="max-w-3xl mx-auto bg-surface-low border border-outline rounded-xl p-md">
      <textarea id="input" class="w-full bg-transparent border-none focus:ring-0 text-on-surface font-body-base text-body-base placeholder:text-on-surface-variant/40 resize-none h-12 scroll" placeholder="${s.inputHint}"></textarea>
      <div class="flex items-center justify-between mt-md border-t border-outline-variant pt-md">
        <div class="flex items-center gap-lg">
          <div class="flex items-center gap-xs px-2 py-1 bg-surface rounded cursor-pointer border border-outline-variant hover:border-primary transition-all">
            <div class="w-1.5 h-1.5 rounded-full bg-tertiary"></div>
            <span class="text-[11px] font-semibold text-on-surface-variant">Claude-Opus-4.8</span>
            ${icon('unfold_more', 'text-[14px]')}
          </div>
          <div class="flex items-center gap-md text-on-surface-variant">
            ${icon('attach_file', 'text-[20px] cursor-pointer hover:text-primary')}
            ${icon('image', 'text-[20px] cursor-pointer hover:text-primary')}
          </div>
        </div>
        <button id="send" class="w-9 h-9 rounded-full bg-primary text-white flex items-center justify-center hover:scale-105 transition-transform btn-press">${icon('send', 'text-[20px]')}</button>
      </div>
    </div>
  </div>`;
}

function renderActionBar(s) {
  if (state.finished) {
    return `<div class="px-margin py-md bg-tertiary/10 border-t border-tertiary/30 flex-shrink-0">
      <div class="max-w-3xl mx-auto flex items-center justify-between">
        <div class="flex items-center gap-sm text-tertiary font-title-sm text-title-sm">${icon('check_circle', 'text-[20px]', true)}全流程已闭环，产物已归档</div>
        <button class="px-lg py-1.5 bg-surface-high hover:bg-surface-highest rounded-lg font-body-sm text-body-sm text-on-surface transition-colors" onclick="goHub()">返回助手合集</button>
      </div>
    </div>`;
  }
  const isCheckpoint = s.actions.some(a => a.kind === 'checkpoint');
  const btns = s.actions.map((a, i) => {
    const disabled = a.require === 'plan' && !state.selectedPlan;
    return `<button class="${a.primary ? 'bg-primary text-white hover:opacity-90' : 'border border-outline-variant text-on-surface hover:bg-surface-high'} ${disabled ? 'opacity-40 cursor-not-allowed' : 'btn-press'} px-lg py-2 rounded-lg font-title-sm text-title-sm transition-all flex items-center gap-xs" data-action="${i}" ${disabled ? 'disabled' : ''}>${a.label}</button>`;
  }).join('');
  return `
  <div class="px-margin py-md bg-surface-low/40 border-t border-outline-variant flex-shrink-0 ${isCheckpoint ? 'checkpoint-bar' : ''}">
    <div class="max-w-3xl mx-auto flex items-center gap-md">
      ${isCheckpoint ? `<span class="flex items-center gap-xs text-warning font-label-caps text-label-caps">${icon('pan_tool', 'text-[16px]')}人工卡点·需你拍板</span>` : `<span class="flex items-center gap-xs text-on-surface-variant font-label-caps text-label-caps">${icon('touch_app', 'text-[16px]')}下一步</span>`}
      <div class="flex gap-md ml-auto">${btns}</div>
    </div>
  </div>`;
}

function renderRightPanel(s) {
  const prods = state.products.map(p => `
    <div class="product-item ${p.lit ? 'lit' : 'dim'} flex items-center gap-md p-md border ${p.lit ? 'border-primary/40' : 'border-dashed border-outline'} rounded-lg cursor-pointer">
      ${icon(p.icon, 'product-icon text-[18px] ' + (p.lit ? 'text-primary' : 'text-on-surface-variant'))}
      <span class="text-body-sm ${p.lit ? 'text-on-surface' : 'text-on-surface-variant'}">${p.name}</span>
      ${p.isNew ? `<span class="ml-auto text-[9px] bg-primary text-white px-1.5 py-0.5 rounded font-bold">NEW</span>` : ''}
      ${p.lit && !p.isNew ? `<span class="ml-auto text-tertiary">${icon('check', 'text-[14px]')}</span>` : ''}
    </div>`).join('');
  const todos = s.todos.map((t, i) => `
    <label class="flex items-start gap-sm cursor-pointer group" onclick="toggleTodo(${i})">
      <span class="mt-0.5 w-4 h-4 rounded border ${t.done ? 'bg-tertiary border-tertiary' : 'border-outline-variant'} flex items-center justify-center flex-shrink-0">${t.done ? icon('check', 'text-[12px] text-background') : ''}</span>
      <span class="text-body-sm ${t.done ? 'todo-done text-on-surface-variant' : 'text-on-surface group-hover:text-primary'} transition-colors">${t.text}</span>
    </label>`).join('');
  return `
  <aside class="w-[320px] bg-surface flex flex-col border-l border-outline-variant flex-shrink-0">
    <div class="p-lg border-b border-outline-variant">
      <div class="flex items-center justify-between mb-1">
        <h2 class="font-headline-md text-headline-md">产物工作台</h2>
        ${icon('open_in_new', 'text-on-surface-variant cursor-pointer text-[18px]')}
      </div>
      <p class="text-on-surface-variant text-[11px]">按阶段生成浏览</p>
    </div>
    <div class="flex border-b border-outline-variant">
      <button class="flex-1 py-3 font-label-caps text-label-caps text-primary border-b-2 border-primary">产物库</button>
      <button class="flex-1 py-3 font-label-caps text-label-caps text-on-surface-variant hover:text-on-surface transition-colors">内容预览</button>
    </div>
    <div class="flex-1 p-lg flex flex-col gap-xl overflow-y-auto scroll">
      <div class="space-y-sm">${prods}</div>
      <div class="mt-auto space-y-md pt-lg border-t border-outline-variant">
        <h4 class="font-label-caps text-label-caps text-primary flex items-center gap-xs">${icon('task_alt', 'text-[16px]')}当前步骤 TODO</h4>
        <div class="space-y-sm">${todos}</div>
      </div>
    </div>
  </aside>`;
}

/* =========================================================================
 *  卡片渲染器（平衡 + 皮肤）
 * ========================================================================= */
function renderCard(type) {
  switch (type) {

    /* ========== 平衡管线卡片 ========== */
    case 'intentForm':
      return cardShell('assignment_turned_in', '调整预期确认', 'Draft', `
        <div class="p-lg grid grid-cols-2 gap-y-md gap-x-xl">
          ${field('HERO / SKILL', '小乔 · 1技能 · 基础伤害')}
          ${field('DIRECTION', `<span class="text-error flex items-center gap-xs">${icon('trending_down','text-[18px]')}下调</span>`)}
          ${field('TARGET METRICS', '胜率 -1% <span class="text-on-surface-variant font-normal text-[12px] ml-1">(容差 ±0.3%)</span>')}
          ${field('DATA SCOPE', '巅峰赛2100+ · 近7天')}
          ${field('CONSTRAINTS', '不改机制 / 不改手感（动画时长、施法半径、前摇等保持现状）', true)}
          ${field('ENVIRONMENT', 'PVP 3.0 + mdax')}
          ${field('TARGET VERSION', 'S24中期版本')}
        </div>`);

    case 'progress':
      return cardShell('cloud_download', '拉数进度', null, `
        <div class="p-lg space-y-md">
          ${progRow('连接 PVP 3.0 数据源', 'done')}
          ${progRow('拉取近7天巅峰赛2100+ 对局', 'done')}
          ${progRow('mdax 拉取强度指标', 'done')}
          ${progRow('数据整合与口径对齐', 'done')}
        </div>`);

    case 'snapshot':
      return cardShell('insights', '小乔 · 现状指标快照', '巅峰2100+ · 近7天', `
        <div class="p-lg">
          <table class="w-full text-body-sm">
            <thead><tr class="text-on-surface-variant text-label-caps"><th class="text-left pb-md">指标</th><th class="text-right pb-md">当前值</th><th class="text-right pb-md">参考位</th></tr></thead>
            <tbody class="divide-y divide-outline-variant">
              ${snapRow('胜率', '52.3%', '50.0%', 'warn')}
              ${snapRow('Ban 率', '18.7%', '10.0%', 'warn')}
              ${snapRow('Pick 率', '24.1%', '—', '')}
              ${snapRow('场均伤害', '78,420', '—', '')}
              ${snapRow('场均承伤', '12,310', '—', '')}
            </tbody>
          </table>
          <div class="mt-md text-[11px] text-on-surface-variant flex items-center gap-xs">${icon('info','text-[14px]')}胜率与Ban率均偏高，确有下调空间</div>
        </div>`);

    case 'plans':
      return `<div class="space-y-md">
        ${planCard('A','方案A · 削1技能基础伤害（推荐）',[['基础伤害','480 → 455'],['预期胜率','-1.0%'],['对机制影响','无'],['对手感影响','无']],'改动最小、最可控，精准命中强度来源',true)}
        ${planCard('B','方案B · 削 AP 加成',[['AP 加成','0.85 → 0.78'],['预期胜率','-1.1%'],['对机制影响','无'],['对手感影响','后期略弱']],'影响后期曲线，前中期基本不变')}
        ${planCard('C','方案C · 削击飞时间',[['击飞时间','0.6s → 0.5s'],['预期胜率','-1.3%'],['对机制影响','有'],['对手感影响','连招变紧']],'改动机制，风险高，不推荐')}
      </div>`;

    case 'planSource':
      return cardShell('upload_file', '调整方案来源', '第一步·对清方案', `
        <div class="p-lg space-y-md">
          <div class="border-2 border-dashed border-outline-variant rounded-lg p-xl text-center hover:border-primary transition-colors cursor-pointer">
            ${icon('cloud_upload','text-[32px] text-primary mb-sm')}
            <div class="font-title-sm text-title-sm text-on-surface mb-xs">拖入方案 md，或点此选择</div>
            <div class="text-[11px] text-on-surface-variant">支持 .md / .txt / 引用工作空间产物</div>
          </div>
          <div class="flex items-center gap-sm text-[11px] text-on-surface-variant">
            ${icon('link','text-[14px]')}或引用工作空间已有产物：
          </div>
          <div class="space-y-sm">
            <div class="flex items-center gap-md p-md bg-surface-dim/40 rounded-lg cursor-pointer hover:bg-surface-high">
              ${icon('description','text-primary text-[18px]')}
              <div class="flex-1 min-w-0">
                <div class="font-body-sm text-body-sm text-on-surface truncate">小乔1技能调整方案.md</div>
                <div class="text-[10px] text-on-surface-variant">今天 10:20 · 上传</div>
              </div>
              <span class="text-[10px] bg-tertiary/15 text-tertiary px-1.5 py-0.5 rounded">已选</span>
            </div>
            <div class="flex items-center gap-md p-md rounded-lg cursor-pointer hover:bg-surface-high">
              ${icon('insights','text-on-surface-variant text-[18px]')}
              <div class="flex-1 min-w-0">
                <div class="font-body-sm text-body-sm text-on-surface-variant truncate">数据快照_小乔（工作空间产物）</div>
                <div class="text-[10px] text-on-surface-variant">今天 09:10 · 数据拉取生成</div>
              </div>
            </div>
          </div>
        </div>`);

    case 'planConfig':
      return cardShell('tune', '配置内容确认', '第二步·对清配置', `
        <div class="p-lg space-y-md">
          <p class="text-body-sm text-body-sm text-on-surface-variant">AI 读方案，翻译成要改的文件与字段。确认配置范围：</p>
          <table class="w-full text-body-sm">
            <thead><tr class="text-on-surface-variant text-label-caps"><th class="text-left pb-sm">配置文件</th><th class="text-left pb-sm">字段</th><th class="text-left pb-sm">改动</th><th class="text-left pb-sm">白名单</th></tr></thead>
            <tbody class="divide-y divide-outline-variant">
              <tr><td class="py-sm">hero_xiaoqiao.xml</td><td>skill_1.base_damage</td><td class="text-primary">480→455</td><td><span class="text-tertiary text-[11px]">✓ 内</span></td></tr>
              <tr><td class="py-sm">skill_desc.csv</td><td>skill_1.tip_value</td><td class="text-primary">480→455</td><td><span class="text-tertiary text-[11px]">✓ 内</span></td></tr>
              <tr><td class="py-sm">skill_anim.xml</td><td>skill_1.duration</td><td class="text-on-surface-variant">不改</td><td><span class="text-on-surface-variant text-[11px]">—</span></td></tr>
            </tbody>
          </table>
          <div class="flex items-center gap-sm p-md bg-tertiary/5 rounded-lg">
            ${icon('verified','text-tertiary text-[18px]')}
            <span class="text-body-sm text-body-sm text-on-surface">所有改动在可改字段白名单内，无越界</span>
          </div>
        </div>`);

    case 'diff':
      return cardShell('difference', '配置 Diff 预览', '分支 feature/xiaoqiao-balance', `
        <div class="p-lg overflow-x-auto">
          <table class="w-full text-body-sm">
            <thead><tr class="text-on-surface-variant text-label-caps"><th class="text-left pb-md">配置文件</th><th class="text-left pb-md">字段</th><th class="text-right pb-md">改前</th><th class="text-right pb-md">改后</th></tr></thead>
            <tbody class="divide-y divide-outline-variant">
              <tr><td class="py-sm">hero_xiaoqiao.xml</td><td>skill_1.base_damage</td><td class="text-right text-on-surface-variant">480</td><td class="text-right text-tertiary font-bold">455</td></tr>
              <tr><td class="py-sm">skill_desc.csv</td><td>skill_1.tip_value</td><td class="text-right text-on-surface-variant">480</td><td class="text-right text-tertiary font-bold">455</td></tr>
            </tbody>
          </table>
          <div class="mt-md text-[11px] text-tertiary flex items-center gap-xs">${icon('verified','text-[14px]')}数值与文案已同步，无越界字段</div>
        </div>`);

    case 'selftest':
      return cardShell('science', '自测结果', 'AI 分支内自测', `
        <div class="p-lg space-y-md">
          ${testRow('改后值 = 方案值（455）','pass')}
          ${testRow('无越界字段（min/max 校验）','pass')}
          ${testRow('文案与数值同步','pass')}
        </div>`);

    case 'materials':
      return `<div class="space-y-md">
        ${matCard('bug_report','TAPD 缺陷单','已关联分支与方案A，含改动说明与预期指标','待确认')}
        ${matCard('campaign','版本公告','S24中期平衡调整 · 小乔条目，标准模板','待确认')}
        ${matCard('groups','协作部门同步','运营 / 百星团 / 大神团 三处同步','待确认')}
      </div>`;

    case 'metrics':
      return `<div class="grid grid-cols-3 gap-md">
        ${metricCard('胜率变化','-0.9%','达标（预期-1%±0.3%）','good')}
        ${metricCard('Ban 率变化','-2.1%','符合预期','good')}
        ${metricCard('场均伤害','-3.4%','待观察','warn')}
      </div>`;

    case 'trend':
      return cardShell('show_chart', '上线前后胜率趋势', '含预期区间带', `
        <div class="p-lg">
          ${trendSvg()}
          <div class="flex items-center gap-lg mt-md text-[11px] text-on-surface-variant">
            <span class="flex items-center gap-xs"><span class="w-3 h-0.5 bg-primary inline-block"></span>胜率</span>
            <span class="flex items-center gap-xs"><span class="w-3 h-0.5 bg-tertiary inline-block border-dashed"></span>预期区间</span>
            <span class="flex items-center gap-xs">${icon('flag','text-[12px] text-warning')}上线点</span>
          </div>
        </div>`);

    case 'verdict':
      return cardShell('verified', '有效性前置判断', 'AI 量化判断', `
        <div class="p-xl text-center">
          <div class="inline-flex items-center gap-sm bg-tertiary/15 text-tertiary px-xl py-md rounded-xl mb-md">
            ${icon('check_circle','text-[32px]',true)}
            <span class="text-[28px] font-bold text-tertiary">达标 VALIDATED</span>
          </div>
          <p class="font-body-base text-body-base text-on-surface-variant max-w-md mx-auto">胜率回落至预期区间、Ban率下降、手感无损；多渠道反馈偏正面。前置判断为有效，最终由你拍板。</p>
        </div>`);

    case 'channels':
      return cardShell('hub', '多渠道反馈汇总', '三渠道聚合', `
        <div class="p-lg space-y-md">
          ${chRow('forum','舆情','偏正面（好评占比 68%）','good')}
          ${chRow('sports','百星团 · 大神团','手感无损，连招体验一致','good')}
          ${chRow('sports_esports','AI 对局 SL/RL','胜率 49.1%（回归中位）','good')}
        </div>`);

    case 'verdictSupport':
      return cardShell('tune', '本工具支持', '能力范围 + 对话可调', `
        <div class="p-lg space-y-md">
          <div class="flex items-start gap-md">
            ${icon('science','text-primary text-[20px] mt-1')}
            <div><div class="font-label-md text-label-md text-on-surface">体验服数据</div><div class="text-[12px] text-on-surface-variant mt-1">可取体验服对局数据做上线前预判，不止正式服上线后</div></div>
          </div>
          <div class="flex items-start gap-md">
            ${icon('analytics','text-primary text-[20px] mt-1')}
            <div><div class="font-label-md text-label-md text-on-surface">多指标可取</div><div class="text-[12px] text-on-surface-variant mt-1">胜率 / Ban率 / Pick率 / 场均伤害 / 承伤 / KDA，按需勾选，不限于胜率</div></div>
          </div>
          <div class="flex items-start gap-md">
            ${icon('forum','text-primary text-[20px] mt-1')}
            <div><div class="font-label-md text-label-md text-on-surface">舆情收集</div><div class="text-[12px] text-on-surface-variant mt-1">接舆情工具拉正负反馈与热点，与数值一起汇总</div></div>
          </div>
          <div class="flex items-start gap-md">
            ${icon('chat','text-primary text-[20px] mt-1')}
            <div><div class="font-label-md text-label-md text-on-surface">对话调优</div><div class="text-[12px] text-on-surface-variant mt-1">指标口径、比对窗口、渠道权重、判断阈值，都可在下方对话里改，我重算</div></div>
          </div>
        </div>`);

    /* ========== 皮肤管线卡片 ========== */
    case 'briefCard':
      return cardShell('lightbulb', '前策材料 · 李白·凤求凰', '草案', `
        <div class="p-lg space-y-lg">
          <div class="grid grid-cols-2 gap-y-md gap-x-xl">
            ${field('主题','李白 · 凤求凰')}
            ${field('调性','国风仙侠 · 飘逸剑仙')}
            ${field('IP','原创·非联动', true)}
          </div>
          <div>
            <div class="text-on-surface-variant text-[10px] font-label-caps mb-sm">近似风格参考（AI 铺量）</div>
            <div class="flex flex-wrap gap-sm">
              ${refTag('画风','水墨留白')}
              ${refTag('动势','行云流水剑舞')}
              ${refTag('配色','青白鎏金')}
              ${refTag('元素','鹤翎·剑光·云气')}
            </div>
          </div>
          <div>
            <div class="text-on-surface-variant text-[10px] font-label-caps mb-sm">竞品 / 场景参考</div>
              <div class="space-y-xs text-body-sm text-on-surface-variant">
              <div>${icon('arrow_right','text-[14px] text-primary')}某竞品仙侠皮肤·大招剑阵场景（参考布局非照搬）</div>
              <div>${icon('arrow_right','text-[14px] text-primary')}同系列·青莲剑歌·出场云气表现</div>
            </div>
          </div>
          <div class="border-t border-outline-variant pt-md">
            <div class="text-on-surface-variant text-[10px] font-label-caps mb-sm">概念草案（2 版，人选一）</div>
            <div class="grid grid-cols-2 gap-md">
              ${conceptCard('A','剑舞流光','主视觉为剑光残影聚合成凤，动势凌厉','推荐')}
              ${conceptCard('B','鹤唳九霄','主视觉为鹤形剑气升腾，动势舒展')}
            </div>
          </div>
        </div>`);

    case 'designDocs':
      return `<div class="space-y-md">
        ${docCard('badge','角色演绎','凤求凰人格设定、台词基调、情绪曲线','已生成')}
        ${docCard('directions_run','动作','出场/待机/1-3技能/大招/受击/回城 动作设计稿','已生成')}
        ${docCard('auto_awesome','特效','技能特效设计（剑光·凤羽·云气），含规范校验','已生成')}
        ${docCard('record_voice_over','语音','台词文案与语音录制指引','已生成')}
        ${docCard('dashboard','UI','皮肤专属 UI 元素（血条/技能图标/加载边框）','已生成')}
      </div>`;

    case 'handfeel':
      return cardShell('sports_esports', '白盒手感卡 · 凤求凰', '验证用方案', `
        <div class="p-lg space-y-lg">
          <div>
            <div class="text-on-surface-variant text-[10px] font-label-caps mb-sm">关键帧数</div>
            <div class="grid grid-cols-4 gap-md text-center">
              ${kfCard('出场','48 帧')}
              ${kfCard('1技能','24 帧')}
              ${kfCard('大招','72 帧')}
              ${kfCard('回城','96 帧')}
            </div>
          </div>
          <div>
            <div class="text-on-surface-variant text-[10px] font-label-caps mb-sm">资产清单</div>
            <div class="space-y-xs text-body-sm text-on-surface">
              <div class="flex justify-between"><span>特效资产</span><span class="text-on-surface-variant">12 个（剑光×4 / 凤羽×5 / 云气×3）</span></div>
              <div class="flex justify-between"><span>动作资产</span><span class="text-on-surface-variant">8 套</span></div>
              <div class="flex justify-between"><span>语音条目</span><span class="text-on-surface-variant">15 条</span></div>
              <div class="flex justify-between"><span>UI 元素</span><span class="text-on-surface-variant">6 项</span></div>
            </div>
          </div>
          <div class="text-[11px] text-on-surface-variant flex items-center gap-xs">${icon('info','text-[14px]')}白盒方案仅验证手感与节奏，不含最终美术资源</div>
        </div>`);

    case 'trackDiff':
      return cardShell('layers', '表现层 Track Diff', '逻辑骨架不动·只换表现', `
        <div class="p-lg overflow-x-auto">
          <table class="w-full text-body-sm">
            <thead><tr class="text-on-surface-variant text-label-caps"><th class="text-left pb-md">Track</th><th class="text-left pb-md">字段</th><th class="text-right pb-md">改前</th><th class="text-right pb-md">改后</th></tr></thead>
            <tbody class="divide-y divide-outline-variant">
              <tr><td class="py-sm">特效</td><td>ult.fxbundle</td><td class="text-right text-on-surface-variant">default</td><td class="text-right text-tertiary font-bold">fenghuang_ult</td></tr>
              <tr><td class="py-sm">动作</td><td>ult.anim</td><td class="text-right text-on-surface-variant">default</td><td class="text-right text-tertiary font-bold">fenghuang_ult</td></tr>
              <tr><td class="py-sm">语音</td><td>ult.voice</td><td class="text-right text-on-surface-variant">default</td><td class="text-right text-tertiary font-bold">fenghuang_ult</td></tr>
              <tr><td class="py-sm">UI</td><td>ult.icon</td><td class="text-right text-on-surface-variant">default</td><td class="text-right text-tertiary font-bold">fenghuang_ult</td></tr>
            </tbody>
          </table>
          <div class="mt-md text-[11px] text-tertiary flex items-center gap-xs">${icon('lock','text-[14px]')}逻辑骨架字段未改动（skill.damage / skill.range 等未动）</div>
        </div>`);

    case 'whitelist':
      return cardShell('verified_user', '可改字段白名单校验', '边界锁定', `
        <div class="p-lg space-y-md">
          ${testRow('所有改动字段均在白名单内','pass')}
          ${testRow('逻辑骨架字段未被触碰','pass')}
          ${testRow('越界字段拦截（0 处）','pass')}
        </div>`);

    case 'verifyList':
      return cardShell('fact_check', '验收自检清单', '逐条比对', `
        <div class="p-lg space-y-lg">
          <div>
            <div class="font-title-sm text-title-sm mb-sm flex items-center gap-xs">${icon('block','text-error text-[18px]')}三条红线</div>
            <div class="space-y-xs pl-lg">
              ${verifyRow('涉政内容检查','pass')}
              ${verifyRow('涉黄内容检查','pass')}
              ${verifyRow('暴力血腥检查','pass')}
            </div>
          </div>
          <div>
            <div class="font-title-sm text-title-sm mb-sm flex items-center gap-xs">${icon('visibility','text-primary text-[18px]')}特效 / 战场清晰规范</div>
            <div class="space-y-xs pl-lg">
              ${verifyRow('特效不遮挡角色','pass')}
              ${verifyRow('战场清晰度（大招特效遮挡）','warn')}
              ${verifyRow('特效透明度合规','pass')}
            </div>
          </div>
          <div>
            <div class="font-title-sm text-title-sm mb-sm flex items-center gap-xs">${icon('sports_martial_arts','text-primary text-[18px]')}手感打击标准</div>
            <div class="space-y-xs pl-lg">
              ${verifyRow('打击帧对齐','pass')}
              ${verifyRow('受击反馈清晰','pass')}
              ${verifyRow('连招节奏连贯','pass')}
            </div>
          </div>
        </div>`);

    case 'qualityVerdict':
      return cardShell('verified', '品质前置判断', 'AI 量化判断', `
        <div class="p-xl text-center">
          <div class="inline-flex items-center gap-sm bg-tertiary/15 text-tertiary px-xl py-md rounded-xl mb-md">
            ${icon('check_circle','text-[32px]',true)}
            <span class="text-[28px] font-bold text-tertiary">达标</span>
          </div>
          <p class="font-body-base text-body-base text-on-surface-variant max-w-md mx-auto mb-lg">验收自检除1项待改进外全过；差异化比对与现有皮肤区分度足够。最终品质与调性由你拍板。</p>
          <div class="grid grid-cols-3 gap-md text-left max-w-md mx-auto">
            ${scoreCard('规范符合','9.2','good')}
            ${scoreCard('差异化','8.5','good')}
            ${scoreCard('完成度','9.0','good')}
          </div>
        </div>`);

    case 'retrospect':
      return cardShell('summarize', '复盘材料', '制作过程沉淀', `
        <div class="p-lg space-y-md text-body-sm">
          <div><div class="text-on-surface-variant text-[10px] font-label-caps mb-xs">制作概要</div><div class="text-on-surface">5 类设计文档全量生成，表现层 Track 配置 1 轮通过，白名单无越界。</div></div>
          <div><div class="text-on-surface-variant text-[10px] font-label-caps mb-xs">待改进项</div><div class="text-warning flex items-center gap-xs">${icon('warning','text-[16px]')}大招特效战场清晰度·遮挡（建议调透明度与层级）</div></div>
          <div><div class="text-on-surface-variant text-[10px] font-label-caps mb-xs">可沉淀经验</div><div class="text-on-surface">凤羽类特效的层级处理模式可复用于后续仙侠系皮肤。</div></div>
        </div>`);

    case 'degradeAnalysis':
      return cardShell('build', '退化分析 · 大招特效变糊', '定位结果', `
        <div class="p-lg space-y-md">
          <div><div class="text-on-surface-variant text-[10px] font-label-caps mb-xs">退化现象</div><div class="text-on-surface">玩家反馈凤求凰大招特效变糊，凤羽细节丢失。</div></div>
          <div><div class="text-on-surface-variant text-[10px] font-label-caps mb-xs">原因分析</div><div class="text-on-surface">07-12 热更时，ult.fxbundle 的 fx_opacity 参数被覆盖为 0.4（上线版本为 0.7）。</div></div>
          <div><div class="text-on-surface-variant text-[10px] font-label-caps mb-xs">定位配置</div><div class="text-primary font-title-sm text-title-sm">skin_fenghuang.fx &gt; ult.fxbundle &gt; fx_opacity</div></div>
          <div><div class="text-on-surface-variant text-[10px] font-label-caps mb-xs">修复方案</div><div class="text-tertiary flex items-start gap-xs">${icon('check_circle','text-[18px]',true)}将 fx_opacity 恢复为 0.7，已附改动前后对照。</div></div>
        </div>`);

    case 'degradeDiff':
      return cardShell('compare', '退化改动前后对照', null, `
        <div class="p-lg overflow-x-auto">
          <table class="w-full text-body-sm">
            <thead><tr class="text-on-surface-variant text-label-caps"><th class="text-left pb-md">字段</th><th class="text-right pb-md">上线版本</th><th class="text-right pb-md">当前（退化）</th><th class="text-right pb-md">修复后</th></tr></thead>
            <tbody class="divide-y divide-outline-variant">
              <tr><td class="py-sm">fx_opacity</td><td class="text-right text-tertiary">0.7</td><td class="text-right text-error">0.4</td><td class="text-right text-tertiary font-bold">0.7</td></tr>
            </tbody>
          </table>
        </div>`);

    case 'fixResult':
      return cardShell('check_circle', '修复结果对照', '复测通过', `
        <div class="p-lg space-y-md">
          ${testRow('fx_opacity 已恢复为 0.7','pass')}
          ${testRow('大招特效清晰度恢复','pass')}
          ${testRow('未引入新越界字段','pass')}
        </div>`);

    default:
      return '';
  }
}

/* ---------- 卡片构件 ---------- */
function cardShell(ic, title, badge, body) {
  return `<div class="bg-surface rounded-xl border border-outline-variant overflow-hidden max-w-[600px] card-in">
    <div class="p-md bg-surface-high border-b border-outline-variant flex items-center justify-between">
      <span class="font-title-sm text-title-sm flex items-center gap-xs">${icon(ic,'text-primary text-[18px]')}${title}</span>
      ${badge ? `<span class="text-[10px] ${badge==='Draft'||badge==='草案'?'bg-primary/10 text-primary':'bg-surface-highest text-on-surface-variant'} px-2 py-0.5 rounded uppercase tracking-wider">${badge}</span>` : ''}
    </div>${body}</div>`;
}
function field(label, val, span2) {
  return `<div class="space-y-1 ${span2 ? 'col-span-2' : ''}"><div class="text-on-surface-variant text-[10px] font-label-caps">${label}</div><div class="font-title-sm text-title-sm">${val}</div></div>`;
}
function progRow(text, st) {
  const map = { done: ['check_circle','text-tertiary','已完成'], run: ['progress_activity','text-primary','进行中'], idle: ['circle','text-on-surface-variant','待开始'] };
  const [ic, c, lb] = map[st];
  return `<div class="flex items-center gap-md">${icon(ic, `${c} text-[18px]`, st==='done')}<span class="text-body-sm text-on-surface flex-1">${text}</span><span class="text-[11px] ${c}">${lb}</span></div>`;
}
function snapRow(k, v, ref, tone) {
  return `<tr><td class="py-sm text-on-surface-variant">${k}</td><td class="py-sm text-right font-title-sm ${tone==='warn'?'text-warning':'text-on-surface'}">${v}</td><td class="py-sm text-right text-on-surface-variant text-body-sm">${ref}</td></tr>`;
}
function planCard(id, title, rows, basis, recommended) {
  const sel = state.selectedPlan === id ? 'selected' : '';
  return `<div class="plan-card ${sel} bg-surface rounded-xl border ${sel?'border-primary':'border-outline-variant'} p-lg relative" data-plan="${id}" onclick="selectPlan('${id}')">
    ${recommended ? `<span class="absolute -top-2 left-lg bg-primary text-white text-[10px] font-bold px-sm py-0.5 rounded">推荐</span>` : ''}
    <div class="flex items-center justify-between mb-md"><span class="font-title-sm text-title-sm">${title}</span><span class="check-badge w-6 h-6 rounded-full bg-primary text-white flex items-center justify-center">${icon('check','text-[14px]')}</span></div>
    <div class="grid grid-cols-2 gap-y-sm gap-x-lg mb-md">${rows.map(r => `<div><span class="text-on-surface-variant text-[11px]">${r[0]}</span><div class="text-body-sm text-on-surface">${r[1]}</div></div>`).join('')}</div>
    <div class="text-[11px] text-on-surface-variant flex items-start gap-xs">${icon('lightbulb','text-[14px] text-warning')}${basis}</div>
  </div>`;
}
function testRow(text, st) {
  return `<div class="flex items-center gap-md">${icon(st==='pass'?'check_circle':'cancel', `text-[18px] ${st==='pass'?'text-tertiary':'text-error'}`, st==='pass')}<span class="text-body-sm text-on-surface">${text}</span><span class="ml-auto text-[11px] ${st==='pass'?'text-tertiary':'text-error'}">${st==='pass'?'通过':'失败'}</span></div>`;
}
function matCard(ic, title, desc, tag) {
  return `<div class="bg-surface rounded-xl border border-outline-variant p-lg flex items-start gap-md card-in">
    <div class="w-9 h-9 bg-surface-high rounded-lg flex items-center justify-center flex-shrink-0">${icon(ic,'text-primary text-[20px]')}</div>
    <div class="flex-1 min-w-0"><div class="flex items-center justify-between mb-xs"><span class="font-title-sm text-title-sm">${title}</span><span class="text-[10px] bg-warning/10 text-warning px-1.5 py-0.5 rounded">${tag}</span></div><p class="text-body-sm text-on-surface-variant">${desc}</p></div>
    ${icon('edit_document','text-on-surface-variant hover:text-primary cursor-pointer text-[20px]')}
  </div>`;
}
function metricCard(title, val, desc, tone) {
  const c = tone === 'good' ? 'metric-good' : 'metric-warn';
  const ic = tone === 'good' ? 'trending_down' : 'warning';
  return `<div class="bg-surface rounded-xl border border-outline-variant p-lg card-in"><div class="text-on-surface-variant text-label-caps mb-xs">${title}</div><div class="flex items-baseline gap-xs mb-sm"><span class="text-stat-lg ${c}">${val}</span>${icon(ic, `text-[18px] ${c}`)}</div><div class="text-[11px] text-on-surface-variant">${desc}</div></div>`;
}
function chRow(ic, name, val, tone) {
  const c = tone === 'good' ? 'text-tertiary' : 'text-warning';
  return `<div class="flex items-center gap-md p-md bg-surface-high/50 rounded-lg">${icon(ic, 'text-on-surface-variant text-[20px]')}<div class="flex-1"><div class="font-title-sm text-title-sm">${name}</div><div class="text-[11px] text-on-surface-variant">${val}</div></div>${icon('check_circle', `${c} text-[18px]`, true)}</div>`;
}
function trendSvg() {
  return `<svg viewBox="0 0 400 140" class="w-full h-[140px]">
    <defs><pattern id="g" width="40" height="28" patternUnits="userSpaceOnUse"><path d="M40 0H0V28" fill="none" stroke="#2a2e38" stroke-width="1"/></pattern></defs>
    <rect width="400" height="140" fill="url(#g)"/>
    <rect x="0" y="58" width="400" height="24" fill="#35c759" opacity="0.08"/>
    <line x1="0" y1="58" x2="400" y2="58" stroke="#35c759" stroke-width="1" stroke-dasharray="4 4" opacity="0.5"/>
    <line x1="0" y1="82" x2="400" y2="82" stroke="#35c759" stroke-width="1" stroke-dasharray="4 4" opacity="0.5"/>
    <line x1="230" y1="0" x2="230" y2="140" stroke="#ff9f0a" stroke-width="1.5" stroke-dasharray="5 3"/>
    <text x="234" y="14" fill="#ff9f0a" font-size="10">上线</text>
    <polyline points="10,40 50,38 90,42 130,36 170,40 210,38 230,38 250,60 290,68 330,66 370,70 395,68" fill="none" stroke="#2f6bff" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>
    <circle cx="230" cy="38" r="3" fill="#2f6bff"/><circle cx="395" cy="68" r="3" fill="#2f6bff"/>
    <text x="10" y="132" fill="#9aa0ab" font-size="9">-7天</text><text x="370" y="132" fill="#9aa0ab" font-size="9">现在</text>
  </svg>`;
}
/* ---- 皮肤专用构件 ---- */
function refTag(cat, val) {
  return `<span class="inline-flex items-center gap-xs px-md py-sm bg-surface-high rounded-lg text-body-sm"><span class="text-on-surface-variant text-[11px]">${cat}</span><span class="text-on-surface">${val}</span></span>`;
}
function conceptCard(id, title, desc, tag) {
  return `<div class="border border-outline-variant rounded-lg p-md hover:border-primary transition-colors cursor-pointer">
    <div class="flex items-center justify-between mb-xs"><span class="font-title-sm text-title-sm">方案${id} · ${title}</span>${tag?`<span class="text-[9px] bg-primary text-white px-1.5 py-0.5 rounded font-bold">${tag}</span>`:''}</div>
    <div class="text-[11px] text-on-surface-variant">${desc}</div></div>`;
}
function docCard(ic, title, desc, tag) {
  return `<div class="bg-surface rounded-xl border border-outline-variant p-lg flex items-start gap-md card-in">
    <div class="w-9 h-9 bg-surface-high rounded-lg flex items-center justify-center flex-shrink-0">${icon(ic,'text-primary text-[20px]')}</div>
    <div class="flex-1 min-w-0"><div class="flex items-center justify-between mb-xs"><span class="font-title-sm text-title-sm">${title}</span><span class="text-[10px] bg-tertiary/10 text-tertiary px-1.5 py-0.5 rounded">${tag}</span></div><p class="text-body-sm text-on-surface-variant">${desc}</p></div>
    ${icon('open_in_new','text-on-surface-variant hover:text-primary cursor-pointer text-[18px]')}
  </div>`;
}
function kfCard(label, val) {
  return `<div class="bg-surface-high/50 rounded-lg p-md"><div class="text-on-surface-variant text-[11px] mb-xs">${label}</div><div class="font-title-sm text-title-sm text-primary">${val}</div></div>`;
}
function verifyRow(text, st) {
  const c = st === 'pass' ? 'text-tertiary' : 'text-warning';
  const ic = st === 'pass' ? 'check_circle' : 'warning';
  const lb = st === 'pass' ? '通过' : '待改进';
  return `<div class="flex items-center gap-sm">${icon(ic, `${c} text-[16px]`, st==='pass')}<span class="text-body-sm text-on-surface flex-1">${text}</span><span class="text-[10px] ${c}">${lb}</span></div>`;
}
function scoreCard(name, score, tone) {
  const c = tone === 'good' ? 'text-tertiary' : 'text-warning';
  return `<div class="bg-surface-high/50 rounded-lg p-md"><div class="text-on-surface-variant text-[11px] mb-xs">${name}</div><div class="font-stat-lg ${c}">${score}</div></div>`;
}

/* =========================================================================
 *  交互
 * ========================================================================= */
function bindWorkspace() {
  const input = $('#input');
  const send = $('#send');
  if (input) {
    input.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); } });
    send && send.addEventListener('click', sendMessage);
  }
  $$('#app [data-action]').forEach(btn => btn.addEventListener('click', () => clickAction(parseInt(btn.dataset.action))));
}

function sendMessage() {
  const input = $('#input');
  const text = (input.value || '').trim();
  if (!text) return;
  input.value = '';
  appendMessage({ role: 'user', text });
  showTyping();
  const s = getScreen(state.screenId);
  const replies = s.aiFallback;
  const reply = replies[state.fallbackIdx % replies.length];
  state.fallbackIdx++;
  setTimeout(() => { hideTyping(); appendMessage({ role: 'ai', text: reply }); }, 900);
}

function appendMessage(m) {
  state.messages.push(m);
  const chat = $('#chat');
  if (!chat) return;
  const tmp = document.createElement('div');
  tmp.innerHTML = renderMessage(m, state.messages.length - 1);
  chat.appendChild(tmp.firstElementChild);
  chat.scrollTop = chat.scrollHeight;
}
function showTyping() {
  const chat = $('#chat');
  if (!chat || $('#typing')) return;
  const tmp = document.createElement('div');
  tmp.innerHTML = `<div id="typing" class="flex items-start gap-md w-full msg-in">
    <div class="w-8 h-8 rounded-lg bg-surface-high border border-primary/30 flex items-center justify-center text-primary flex-shrink-0">${icon('auto_awesome','text-[20px]')}</div>
    <div class="bg-surface rounded-xl border border-outline-variant px-lg py-md flex items-center"><span class="typing-dot"></span><span class="typing-dot"></span><span class="typing-dot"></span></div>
  </div>`;
  chat.appendChild(tmp.firstElementChild);
  chat.scrollTop = chat.scrollHeight;
}
function hideTyping() { $('#typing')?.remove(); }

function clickAction(i) {
  const s = getScreen(state.screenId);
  const a = s.actions[i];
  if (a.require === 'plan' && !state.selectedPlan) { toast('请先选定一个候选方案'); return; }
  if (a.preMessages) a.preMessages.forEach((m, idx) => setTimeout(() => appendMessage(m), idx * 600));
  if (a.reply) { a.reply.forEach((m, idx) => setTimeout(() => appendMessage(m), 400 + idx * 600)); if (!a.goHome && !a.finish) return; }
  if (a.goHome) { setTimeout(() => goAssistantHome(), a.reply ? 1400 : 0); return; }
  if (a.finish) { setTimeout(() => { state.finished = true; render(); }, 1400); return; }
  if (a.next) setTimeout(() => goToScreen(a.next), 1500);
}

function selectPlan(id) {
  state.selectedPlan = id;
  $$('.plan-card').forEach(c => c.classList.toggle('selected', c.dataset.plan === id));
  $$('#app [data-action]').forEach(btn => {
    const a = getScreen(state.screenId).actions[parseInt(btn.dataset.action)];
    if (a && a.require === 'plan') { btn.disabled = false; btn.classList.remove('opacity-40','cursor-not-allowed'); }
  });
  toast(`已选定方案${id}`);
}

function toggleTodo(i) {
  const s = getScreen(state.screenId);
  s.todos[i].done = !s.todos[i].done;
  state.todos = s.todos;
  const aside = $$('#app aside').slice(-1)[0];
  if (aside) aside.outerHTML = renderRightPanel(s);
}

function toast(msg) {
  const t = document.createElement('div');
  t.className = 'fixed bottom-6 left-1/2 -translate-x-1/2 bg-surface-highest text-on-surface px-lg py-md rounded-lg border border-outline-variant shadow-xl z-[100] font-body-sm text-body-sm msg-in';
  t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(() => { t.style.opacity = '0'; t.style.transition = 'opacity .3s'; }, 1600);
  setTimeout(() => t.remove(), 2000);
}

/* =========================================================================
 *  导航
 * ========================================================================= */
function enterAssistant(asstId) {
  if (!ASSISTANTS[asstId]) { toast('该助手暂未开放'); return; }
  state.assistantId = asstId;
  state.selectedPlan = null;
  state.finished = false;
  state.fallbackIdx = 0;
  goAssistantHome();
}
function goAssistantHome() { state.view = 'assistantHome'; state.finished = false; render(); }
function goHub() { state.view = 'hub'; state.finished = false; render(); }

function loadScreen(s) {
  const a = currentAssistant();
  state.messages = s.messages.map(m => ({ ...m }));
  state.products = s.products.map(p => ({ ...p }));
  state.todos = s.todos.map(t => ({ ...t }));
  state.view = 'workspace';
  state.screenId = s.id;
}

function goToScreen(id) {
  const s = getScreen(id);
  if (!s) return;
  state.selectedPlan = null;
  state.finished = false;
  state.fallbackIdx = 0;
  loadScreen(s);
  render();
}

function goToStage(n) {
  const a = currentAssistant();
  const first = a.screens.find(s => s.stage === n);
  if (first) goToScreen(first.id);
}

function enterAt(asstId, screenId) {
  if (asstId !== state.assistantId) {
    state.assistantId = asstId;
    state.selectedPlan = null; state.finished = false; state.fallbackIdx = 0;
    const a = ASSISTANTS[asstId];
    const s = a.screens.find(x => x.id === screenId) || a.screens[0];
    loadScreen(s);
    render();
  } else {
    goToScreen(screenId);
  }
  $('#remotePanel')?.classList.add('hidden');
}

/* =========================================================================
 *  走查遥控器
 * ========================================================================= */
function buildRemotePanel() {
  const groups = Object.values(ASSISTANTS).map(a => {
    const items = a.screens.map(s => {
      const active = state.view === 'workspace' && state.assistantId === a.id && state.screenId === s.id;
      return `<button class="block w-full text-left pl-lg pr-md py-sm rounded font-body-sm text-body-sm ${active ? 'bg-primary text-white' : 'text-on-surface-variant hover:bg-surface-high'} transition-colors" onclick="enterAt('${a.id}','${s.id}')">${s.title}</button>`;
    }).join('');
    const hubActive = state.view === 'hub';
    return `<div class="mb-md">
      <div class="px-md py-xs font-label-caps text-label-caps text-on-surface-variant flex items-center gap-xs">${icon(a.icon,'text-[14px]',a.fill)}${a.name}</div>
      ${items}
      ${a.id === Object.keys(ASSISTANTS)[0] ? `<button class="block w-full text-left pl-lg pr-md py-sm rounded font-body-sm text-body-sm ${hubActive ? 'bg-primary text-white' : 'text-on-surface-variant hover:bg-surface-high'} transition-colors" onclick="goHub()">${icon('home','text-[14px]')}助手合集首页</button>` : ''}
    </div>`;
  }).join('');
  return `<div class="font-label-caps text-label-caps text-on-surface-variant px-md py-sm">走查导航</div>${groups}`;
}
function bindRemote() {
  if ($('#remote')) { const panel = $('#remotePanel'); if (panel) panel.innerHTML = buildRemotePanel(); return; }
  const remote = document.createElement('div');
  remote.id = 'remote';
  remote.className = 'fixed right-4 bottom-4 z-[80]';
  remote.innerHTML = `
    <button id="remoteToggle" class="w-11 h-11 rounded-full bg-primary text-white flex items-center justify-center shadow-xl hover:scale-105 transition-transform btn-press">${icon('menu','text-[22px]')}</button>
    <div id="remotePanel" class="hidden absolute right-0 bottom-12 w-[200px] bg-surface border border-outline-variant rounded-xl shadow-2xl p-sm max-h-[70vh] overflow-y-auto scroll">${buildRemotePanel()}</div>`;
  document.body.appendChild(remote);
  $('#remoteToggle').addEventListener('click', () => $('#remotePanel').classList.toggle('hidden'));
}

/* ---------- 工具 ---------- */
function escapeHtml(s) { return String(s).replace(/[&<>"]/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;' }[c])); }

/* ---------- 启动 ---------- */
const __hash = location.hash.slice(1);
if (__hash.includes(':')) {
  const [asstId, screenId] = __hash.split(':');
  if (ASSISTANTS[asstId]) { state.assistantId = asstId; if (screenId && getScreen(screenId)) goToScreen(screenId); else render(); }
  else render();
} else if (__hash && ASSISTANTS.balance.screens.find(s => s.id === __hash)) {
  goToScreen(__hash);
} else if (__hash && ASSISTANTS[__hash]) {
  state.assistantId = __hash; goAssistantHome();
} else {
  render();
}
