/* =========================================================================
 *  平衡管线助手 · 可交互原型 · 渲染 + 交互引擎
 * ========================================================================= */

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const icon = (name, cls = '', fill = false) =>
  `<span class="material-symbols-outlined ${fill ? 'fill' : ''} ${cls}">${name}</span>`;

/* ---------- 全局状态 ---------- */
const state = {
  view: 'hub',          // 'hub' | 'workspace'
  screenId: 'intent',
  selectedPlan: null,
  messages: [],         // 当前屏对话流
  todos: [],
  products: [],
  fallbackIdx: 0,
  finished: false,
  visited: new Set(['intent']),
};

/* =========================================================================
 *  渲染入口
 * ========================================================================= */
function render() {
  const app = $('#app');
  if (state.view === 'hub') {
    app.innerHTML = renderTopbar('hub') + renderHub();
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
  const tab = (label, active) =>
    `<a class="text-${active ? 'primary border-b-2 border-primary' : 'on-surface-variant hover:text-on-surface'} font-title-sm text-title-sm pb-4 ${active ? 'mt-4' : ''} transition-colors cursor-pointer">${label}</a>`;
  const breadcrumb = mode === 'workspace'
    ? `<nav class="flex items-center gap-xs font-title-sm text-title-sm">
         <span class="text-on-surface-variant cursor-pointer hover:text-on-surface" onclick="goHub()">Agent助手</span>
         <span class="material-symbols-outlined text-[16px] text-on-surface-variant">chevron_right</span>
         <span class="text-primary flex items-center gap-xs cursor-pointer">平衡管线助手 <span class="material-symbols-outlined text-[16px]">expand_more</span></span>
       </nav>`
    : `<nav class="flex items-center gap-lg ml-xl">
         ${tab('首页', false)}${tab('Agent助手', true)}${tab('配置中心', false)}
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
 *  首页（助手合集）
 * ========================================================================= */
function renderHub() {
  const cards = HUB.agents.map(a => {
    if (a.disabled) {
      return `<div class="tonal-1 p-xl rounded-xl border border-outline-variant flex flex-col opacity-50 cursor-not-allowed">
        <div class="w-12 h-12 bg-surface-highest rounded-lg flex items-center justify-center mb-lg">${icon(a.icon, 'text-on-surface-variant text-[28px]')}</div>
        <h3 class="font-headline-md text-headline-md mb-xs text-on-surface-variant">${a.name}</h3>
        <p class="font-body-sm text-body-sm text-on-surface-variant mb-xl line-clamp-2">${a.desc}</p>
        <div class="mt-auto flex gap-xs">
          <span class="px-sm py-0.5 bg-surface-highest text-on-surface-variant font-label-caps text-label-caps rounded">${a.tag}</span>
          <span class="px-sm py-0.5 bg-outline/20 text-on-surface-variant font-label-caps text-label-caps rounded">${a.status}</span>
        </div></div>`;
    }
    return `<div class="agent-card tonal-1 p-xl rounded-xl border border-outline-variant flex flex-col cursor-pointer relative group" onclick="enterAgent('${a.go || ''}')">
      ${a.badge ? `<div class="absolute top-4 right-4 bg-primary/20 text-primary px-sm py-0.5 rounded text-[10px] font-bold">${a.badge}</div>` : ''}
      <div class="w-12 h-12 ${a.primary ? 'bg-primary/10' : 'bg-surface-high'} rounded-lg flex items-center justify-center mb-lg group-hover:bg-primary/20 transition-colors">
        ${icon(a.icon, `text-[28px] ${a.primary ? 'text-primary' : 'text-on-surface'}`, a.fill)}
      </div>
      <h3 class="font-headline-md text-headline-md mb-xs">${a.name}</h3>
      <p class="font-body-sm text-body-sm text-on-surface-variant mb-xl line-clamp-2">${a.desc}</p>
      <div class="mt-auto flex items-center justify-between">
        <div class="flex gap-xs">
          <span class="px-sm py-0.5 bg-surface-highest text-on-surface-variant font-label-caps text-label-caps rounded">${a.tag}</span>
          <span class="px-sm py-0.5 bg-${a.statusColor}/10 text-${a.statusColor} font-label-caps text-label-caps rounded">${a.status}</span>
        </div>
        ${icon('arrow_forward_ios', 'text-on-surface-variant opacity-0 group-hover:opacity-100 transition-opacity text-[16px]')}
      </div></div>`;
  }).join('');

  const tasks = HUB.recentTasks.map(t => `
    <div class="flex-shrink-0 w-[300px] tonal-2 p-lg rounded-lg border-l-4 border-${t.statusColor} hover:bg-surface-highest transition-colors cursor-pointer" onclick="enterAgent('intent')">
      <div class="flex justify-between items-start mb-md">
        <h4 class="font-title-sm text-title-sm text-on-surface truncate pr-8">${t.name}</h4>
        <span class="px-sm py-0.5 bg-${t.statusColor}/10 text-${t.statusColor} font-label-caps text-[10px] rounded">${t.status}</span>
      </div>
      <div class="flex items-center gap-xs text-on-surface-variant mb-xs">${icon('smart_toy', 'text-[14px]')}<span class="font-body-sm text-body-sm">${t.agent}</span></div>
      <div class="text-[11px] text-on-surface-variant mt-md">${t.time}</div>
    </div>`).join('');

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
 *  工作台（流程屏）
 * ========================================================================= */
function renderWorkspace() {
  const s = SCREEN_MAP[state.screenId];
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

/* ---------- 左栏 · 任务列表 ---------- */
function renderLeftPanel() {
  const tasks = TASK_LIST.map(t => `
    <div class="${t.current ? 'bg-surface-high border-l-2 border-primary' : 'hover:bg-surface-high'} ${t.dim ? 'opacity-60' : ''} p-md rounded-lg cursor-pointer transition-all">
      <div class="font-title-sm text-title-sm mb-1 ${t.current ? 'text-on-surface' : 'text-on-surface-variant'}">${t.name}</div>
      <div class="flex items-center justify-between">
        <span class="text-[10px] px-1.5 py-0.5 bg-${t.statusColor}/15 text-${t.statusColor} rounded-sm font-semibold">${t.status}</span>
        <span class="text-[10px] text-on-surface-variant">${t.time}</span>
      </div>
    </div>`).join('');
  return `
  <aside class="w-[280px] bg-surface flex flex-col border-r border-outline-variant flex-shrink-0">
    <div class="p-lg border-b border-outline-variant">
      <div class="flex items-center justify-between mb-md">
        <h2 class="font-headline-md text-headline-md flex items-center gap-xs">${icon('equalizer', 'text-primary text-[20px]', true)}平衡管线助手</h2>
      </div>
      <button class="w-full flex items-center justify-center gap-xs py-2 border border-dashed border-outline-variant rounded-lg text-on-surface-variant hover:border-primary hover:text-primary transition-colors font-body-sm text-body-sm">${icon('add', 'text-[16px]')}新建调整任务</button>
    </div>
    <div class="px-md py-md flex items-center justify-between">
      <span class="font-label-caps text-label-caps text-on-surface-variant">历史任务</span>
      <span class="text-[10px] text-on-surface-variant">${TASK_LIST.length}</span>
    </div>
    <div class="flex-1 px-md space-y-sm overflow-y-auto scroll">${tasks}</div>
    <div class="p-lg border-t border-outline-variant space-y-md">
      <div class="flex items-center gap-md text-on-surface-variant hover:text-primary transition-colors cursor-pointer font-label-caps text-label-caps">${icon('help', 'text-[18px]')}文档</div>
      <div class="flex items-center gap-md text-on-surface-variant hover:text-primary transition-colors cursor-pointer font-label-caps text-label-caps">${icon('contact_support', 'text-[18px]')}支持</div>
    </div>
  </aside>`;
}

/* ---------- 阶段条 ---------- */
function renderStageBar(s) {
  const stageScreens = { 1:['intent'], 2:['data','pilot'], 3:['config'], 4:['docs'], 5:['effect','verdict'] };
  const dots = STAGES.map((name, i) => {
    const n = i + 1;
    let cls = 'idle';
    if (n < s.stage) cls = 'done';
    else if (n === s.stage) cls = 'active';
    const isCheckpoint = n === s.stage && (s.kind === 'checkpoint' || ['pilot','config','verdict'].includes(s.id));
    if (isCheckpoint) cls += ' checkpoint';
    const icon_ = cls === 'done' ? 'check' : n;
    return `<div class="flex flex-col items-center gap-2 cursor-pointer" onclick="goToStage(${n})">
      <div class="stage-dot ${cls} w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold">${icon_}</div>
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

/* ---------- 对话区 ---------- */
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

/* ---------- 输入框 ---------- */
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

/* ---------- 操作条（卡点按钮） ---------- */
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
    return `<button class="${a.primary ? 'bg-primary text-white hover:opacity-90' : 'border border-outline-variant text-on-surface hover:bg-surface-high'} ${disabled ? 'opacity-40 cursor-not-allowed' : 'btn-press'} px-lg py-2 rounded-lg font-title-sm text-title-sm transition-all flex items-center gap-xs" data-action="${i}" ${disabled ? 'disabled' : ''}>
      ${a.label}
    </button>`;
  }).join('');
  return `
  <div class="px-margin py-md bg-surface-low/40 border-t border-outline-variant flex-shrink-0 ${isCheckpoint ? 'checkpoint-bar' : ''}">
    <div class="max-w-3xl mx-auto flex items-center gap-md">
      ${isCheckpoint ? `<span class="flex items-center gap-xs text-warning font-label-caps text-label-caps">${icon('pan_tool', 'text-[16px]')}人工卡点·需你拍板</span>` : `<span class="flex items-center gap-xs text-on-surface-variant font-label-caps text-label-caps">${icon('touch_app', 'text-[16px]')}下一步</span>`}
      <div class="flex gap-md ml-auto">${btns}</div>
    </div>
  </div>`;
}

/* ---------- 右栏 · 产物 + TODO ---------- */
function renderRightPanel(s) {
  const prods = state.products.map((p, i) => `
    <div class="product-item ${p.lit ? 'lit' : 'dim'} flex items-center gap-md p-md border ${p.lit ? 'border-primary/40' : 'border-dashed border-outline'} rounded-lg cursor-pointer">
      ${icon(p.icon, 'product-icon text-[18px] ' + (p.lit ? 'text-primary' : 'text-on-surface-variant'))}
      <span class="text-body-sm ${p.lit ? 'text-on-surface' : 'text-on-surface-variant'}">${p.name}</span>
      ${p.isNew ? `<span class="ml-auto text-[9px] bg-primary text-white px-1.5 py-0.5 rounded font-bold">NEW</span>` : ''}
      ${p.lit && !p.isNew ? `<span class="ml-auto text-tertiary text-[14px]">${icon('check', 'text-[14px]')}</span>` : ''}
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
 *  卡片渲染器
 * ========================================================================= */
function renderCard(type) {
  switch (type) {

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
            <thead><tr class="text-on-surface-variant text-label-caps">
              <th class="text-left pb-md">指标</th><th class="text-right pb-md">当前值</th><th class="text-right pb-md">参考位</th>
            </tr></thead>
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
        ${planCard('A','方案A · 削1技能基础伤害（推荐）',[
          ['基础伤害','480 → 455'],['预期胜率','-1.0%'],['对机制影响','无'],['对手感影响','无'],
        ],'改动最小、最可控，精准命中强度来源',true)}
        ${planCard('B','方案B · 削 AP 加成',[
          ['AP 加成','0.85 → 0.78'],['预期胜率','-1.1%'],['对机制影响','无'],['对手感影响','后期略弱'],
        ],'影响后期曲线，前中期基本不变')}
        ${planCard('C','方案C · 削击飞时间',[
          ['击飞时间','0.6s → 0.5s'],['预期胜率','-1.3%'],['对机制影响','有'],['对手感影响','连招变紧',
        ]],'改动机制，风险高，不推荐')}
      </div>`;

    case 'diff':
      return cardShell('difference', '配置 Diff 预览', '分支 feature/xiaoqiao-balance', `
        <div class="p-lg overflow-x-auto">
          <table class="w-full text-body-sm">
            <thead><tr class="text-on-surface-variant text-label-caps">
              <th class="text-left pb-md">配置文件</th><th class="text-left pb-md">字段</th><th class="text-right pb-md">改前</th><th class="text-right pb-md">改后</th>
            </tr></thead>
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

    default:
      return '';
  }
}

/* ---------- 卡片构件 ---------- */
function cardShell(ic, title, badge, body) {
  return `<div class="bg-surface rounded-xl border border-outline-variant overflow-hidden max-w-[600px] card-in">
    <div class="p-md bg-surface-high border-b border-outline-variant flex items-center justify-between">
      <span class="font-title-sm text-title-sm flex items-center gap-xs">${icon(ic,'text-primary text-[18px]')}${title}</span>
      ${badge ? `<span class="text-[10px] ${badge==='Draft'?'bg-primary/10 text-primary':'bg-surface-highest text-on-surface-variant'} px-2 py-0.5 rounded uppercase tracking-wider">${badge}</span>` : ''}
    </div>
    ${body}
  </div>`;
}
function field(label, val, span2) {
  return `<div class="space-y-1 ${span2 ? 'col-span-2' : ''}">
    <div class="text-on-surface-variant text-[10px] font-label-caps">${label}</div>
    <div class="font-title-sm text-title-sm">${val}</div></div>`;
}
function progRow(text, st) {
  const map = { done: ['check_circle','text-tertiary','已完成'], run: ['progress_activity','text-primary','进行中'], idle: ['circle','text-on-surface-variant','待开始'] };
  const [ic, c, lb] = map[st];
  return `<div class="flex items-center gap-md">
    ${icon(ic, `${c} text-[18px]`, st==='done')}
    <span class="text-body-sm text-on-surface flex-1">${text}</span>
    <span class="text-[11px] ${c}">${lb}</span></div>`;
}
function snapRow(k, v, ref, tone) {
  return `<tr><td class="py-sm text-on-surface-variant">${k}</td>
    <td class="py-sm text-right font-title-sm ${tone==='warn'?'text-warning':'text-on-surface'}">${v}</td>
    <td class="py-sm text-right text-on-surface-variant text-body-sm">${ref}</td></tr>`;
}
function planCard(id, title, rows, basis, recommended) {
  const sel = state.selectedPlan === id ? 'selected' : '';
  return `<div class="plan-card ${sel} bg-surface rounded-xl border ${sel?'border-primary':'border-outline-variant'} p-lg relative" data-plan="${id}" onclick="selectPlan('${id}')">
    ${recommended ? `<span class="absolute -top-2 left-lg bg-primary text-white text-[10px] font-bold px-sm py-0.5 rounded">推荐</span>` : ''}
    <div class="flex items-center justify-between mb-md">
      <span class="font-title-sm text-title-sm">${title}</span>
      <span class="check-badge w-6 h-6 rounded-full bg-primary text-white flex items-center justify-center">${icon('check','text-[14px]')}</span>
    </div>
    <div class="grid grid-cols-2 gap-y-sm gap-x-lg mb-md">
      ${rows.map(r => `<div><span class="text-on-surface-variant text-[11px]">${r[0]}</span><div class="text-body-sm text-on-surface">${r[1]}</div></div>`).join('')}
    </div>
    <div class="text-[11px] text-on-surface-variant flex items-start gap-xs">${icon('lightbulb','text-[14px] text-warning')}${basis}</div>
  </div>`;
}
function testRow(text, st) {
  return `<div class="flex items-center gap-md">
    ${icon(st==='pass'?'check_circle':'cancel', `text-[18px] ${st==='pass'?'text-tertiary':'text-error'}`, st==='pass')}
    <span class="text-body-sm text-on-surface">${text}</span>
    <span class="ml-auto text-[11px] ${st==='pass'?'text-tertiary':'text-error'}">${st==='pass'?'通过':'失败'}</span></div>`;
}
function matCard(ic, title, desc, tag) {
  return `<div class="bg-surface rounded-xl border border-outline-variant p-lg flex items-start gap-md card-in">
    <div class="w-9 h-9 bg-surface-high rounded-lg flex items-center justify-center flex-shrink-0">${icon(ic,'text-primary text-[20px]')}</div>
    <div class="flex-1 min-w-0">
      <div class="flex items-center justify-between mb-xs"><span class="font-title-sm text-title-sm">${title}</span><span class="text-[10px] bg-warning/10 text-warning px-1.5 py-0.5 rounded">${tag}</span></div>
      <p class="text-body-sm text-on-surface-variant">${desc}</p>
    </div>
    ${icon('edit_document','text-on-surface-variant hover:text-primary cursor-pointer text-[20px]')}
  </div>`;
}
function metricCard(title, val, desc, tone) {
  const c = tone === 'good' ? 'metric-good' : 'metric-warn';
  const ic = tone === 'good' ? 'trending_down' : 'warning';
  return `<div class="bg-surface rounded-xl border border-outline-variant p-lg card-in">
    <div class="text-on-surface-variant text-label-caps mb-xs">${title}</div>
    <div class="flex items-baseline gap-xs mb-sm">
      <span class="text-stat-lg ${c}">${val}</span>
      ${icon(ic, `text-[18px] ${c}`)}
    </div>
    <div class="text-[11px] text-on-surface-variant">${desc}</div>
  </div>`;
}
function chRow(ic, name, val, tone) {
  const c = tone === 'good' ? 'text-tertiary' : 'text-warning';
  return `<div class="flex items-center gap-md p-md bg-surface-high/50 rounded-lg">
    ${icon(ic, `text-on-surface-variant text-[20px]`)}
    <div class="flex-1"><div class="font-title-sm text-title-sm">${name}</div><div class="text-[11px] text-on-surface-variant">${val}</div></div>
    ${icon('check_circle', `${c} text-[18px]`, true)}
  </div>`;
}
function trendSvg() {
  // 简单 SVG 折线：上线前平稳高、上线后回落到预期区间
  return `<svg viewBox="0 0 400 140" class="w-full h-[140px]">
    <defs><pattern id="g" width="40" height="28" patternUnits="userSpaceOnUse"><path d="M40 0H0V28" fill="none" stroke="#2a2e38" stroke-width="1"/></pattern></defs>
    <rect width="400" height="140" fill="url(#g)"/>
    <!-- 预期区间带 -->
    <rect x="0" y="58" width="400" height="24" fill="#35c759" opacity="0.08"/>
    <line x1="0" y1="58" x2="400" y2="58" stroke="#35c759" stroke-width="1" stroke-dasharray="4 4" opacity="0.5"/>
    <line x1="0" y1="82" x2="400" y2="82" stroke="#35c759" stroke-width="1" stroke-dasharray="4 4" opacity="0.5"/>
    <!-- 上线参考线 -->
    <line x1="230" y1="0" x2="230" y2="140" stroke="#ff9f0a" stroke-width="1.5" stroke-dasharray="5 3"/>
    <text x="234" y="14" fill="#ff9f0a" font-size="10">上线</text>
    <!-- 胜率曲线 -->
    <polyline points="10,40 50,38 90,42 130,36 170,40 210,38 230,38 250,60 290,68 330,66 370,70 395,68" fill="none" stroke="#2f6bff" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>
    <circle cx="230" cy="38" r="3" fill="#2f6bff"/>
    <circle cx="395" cy="68" r="3" fill="#2f6bff"/>
    <text x="10" y="132" fill="#9aa0ab" font-size="9">-7天</text>
    <text x="370" y="132" fill="#9aa0ab" font-size="9">现在</text>
  </svg>`;
}

/* =========================================================================
 *  交互
 * ========================================================================= */
function bindWorkspace() {
  const input = $('#input');
  const send = $('#send');
  if (input) {
    input.addEventListener('keydown', e => {
      if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
    });
    send && send.addEventListener('click', sendMessage);
  }
  // action 按钮
  $$('#app [data-action]').forEach(btn => {
    btn.addEventListener('click', () => clickAction(parseInt(btn.dataset.action)));
  });
}

function sendMessage() {
  const input = $('#input');
  const text = (input.value || '').trim();
  if (!text) return;
  input.value = '';
  appendMessage({ role: 'user', text });
  showTyping();
  const s = SCREEN_MAP[state.screenId];
  const replies = s.aiFallback;
  const reply = replies[state.fallbackIdx % replies.length];
  state.fallbackIdx++;
  setTimeout(() => {
    hideTyping();
    appendMessage({ role: 'ai', text: reply });
  }, 900);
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
  const s = SCREEN_MAP[state.screenId];
  const a = s.actions[i];
  if (a.require === 'plan' && !state.selectedPlan) {
    toast('请先选定一个候选方案');
    return;
  }
  // 追加过渡消息
  if (a.preMessages) {
    a.preMessages.forEach((m, idx) => {
      setTimeout(() => appendMessage(m), idx * 600);
    });
  }
  if (a.reply) {
    a.reply.forEach((m, idx) => setTimeout(() => appendMessage(m), 400 + idx * 600));
    return;
  }
  if (a.finish) {
    setTimeout(() => { state.finished = true; render(); }, 1400);
    return;
  }
  if (a.next) {
    setTimeout(() => goToScreen(a.next), 1500);
  }
}

function selectPlan(id) {
  state.selectedPlan = id;
  $$('.plan-card').forEach(c => c.classList.toggle('selected', c.dataset.plan === id));
  // 激活确认按钮
  $$('#app [data-action]').forEach(btn => {
    const a = SCREEN_MAP[state.screenId].actions[parseInt(btn.dataset.action)];
    if (a && a.require === 'plan') {
      btn.disabled = false;
      btn.classList.remove('opacity-40', 'cursor-not-allowed');
    }
  });
  toast(`已选定方案${id}`);
}

function toggleTodo(i) {
  const s = SCREEN_MAP[state.screenId];
  s.todos[i].done = !s.todos[i].done;
  state.todos = s.todos;
  // 局部更新右栏 TODO（重渲染右栏）
  const aside = $('#app aside:last-child');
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

/* ---------- 导航 ---------- */
function enterAgent(go) {
  if (!go) { toast('该助手暂未开放'); return; }
  goToScreen(go);
}
function goHub() {
  state.view = 'hub';
  state.finished = false;
  render();
}
function goToScreen(id) {
  if (!SCREEN_MAP[id]) return;
  state.view = 'workspace';
  state.screenId = id;
  state.selectedPlan = null;
  state.finished = false;
  state.fallbackIdx = 0;
  const s = SCREEN_MAP[id];
  state.messages = s.messages.map(m => ({ ...m }));
  state.products = s.products.map(p => ({ ...p }));
  state.todos = s.todos.map(t => ({ ...t }));
  state.visited.add(id);
  render();
}
function goToStage(n) {
  const map = { 1:'intent', 2:'data', 3:'config', 4:'docs', 5:'effect' };
  goToScreen(map[n]);
}

/* ---------- 走查遥控器（浮动） ---------- */
function buildRemotePanel() {
  const steps = [['首页','hub'], ...SCREENS.map(s => [s.title, s.id])];
  const btns = steps.map(([t, id]) => {
    const active = (id === 'hub' && state.view === 'hub') || (state.view === 'workspace' && id === state.screenId);
    return `<button class="block w-full text-left px-md py-sm rounded font-body-sm text-body-sm ${active ? 'bg-primary text-white' : 'text-on-surface-variant hover:bg-surface-high'} transition-colors" onclick="goToScreenOrHub('${id}')">${t}</button>`;
  }).join('');
  return `<div class="font-label-caps text-label-caps text-on-surface-variant px-md py-sm">走查导航</div>${btns}`;
}
function bindRemote() {
  if ($('#remote')) {
    const panel = $('#remotePanel');
    if (panel) panel.innerHTML = buildRemotePanel();
    return;
  }
  const remote = document.createElement('div');
  remote.id = 'remote';
  remote.className = 'fixed right-4 bottom-4 z-[80]';
  remote.innerHTML = `
    <button id="remoteToggle" class="w-11 h-11 rounded-full bg-primary text-white flex items-center justify-center shadow-xl hover:scale-105 transition-transform btn-press">${icon('menu','text-[22px]')}</button>
    <div id="remotePanel" class="hidden absolute right-0 bottom-12 w-[180px] bg-surface border border-outline-variant rounded-xl shadow-2xl p-sm">
      ${buildRemotePanel()}
    </div>`;
  document.body.appendChild(remote);
  $('#remoteToggle').addEventListener('click', () => {
    $('#remotePanel').classList.toggle('hidden');
  });
}
function goToScreenOrHub(id) {
  if (id === 'hub') goHub(); else goToScreen(id);
  $('#remotePanel')?.classList.add('hidden');
}

/* ---------- 工具 ---------- */
function escapeHtml(s) {
  return String(s).replace(/[&<>"]/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;' }[c]));
}

/* ---------- 启动 ---------- */
const initScreen = location.hash.slice(1);
if (initScreen && SCREEN_MAP[initScreen]) {
  goToScreen(initScreen);
} else {
  render();
}
