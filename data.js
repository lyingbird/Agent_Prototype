/* =========================================================================
 *  平衡管线助手 · 可交互原型 · 数据层
 *  8 个流程屏 + 1 个首页。对话/卡片/产物/TODO/卡点动作全部数据驱动。
 * ========================================================================= */

/* ---------- 首页（助手合集） ---------- */
const HUB = {
  agents: [
    { name:'平衡管线助手', desc:'英雄数值平衡调整全流程：拉数据、算方案、配置、验证。', icon:'equalizer', fill:true, tag:'策划', status:'已上线', statusColor:'tertiary', badge:'进行中 2', go:'intent', primary:true },
    { name:'英雄管线助手', desc:'新英雄从设计、配置到上线迭代的完整陪伴。', icon:'person_play', fill:true, tag:'策划', status:'内测中', statusColor:'warning' },
    { name:'皮肤管线助手', desc:'皮肤前策、表现层配置到验收的管线提效。', icon:'apparel', fill:true, tag:'策划', status:'内测中', statusColor:'warning' },
    { name:'BugFix 助手', desc:'配置类缺陷的定位、修复与验证闭环。', icon:'pest_control', fill:true, tag:'策划', status:'已上线', statusColor:'tertiary' },
    { name:'配置检查助手', desc:'扫描配置规范与逻辑，列出问题并给改法。', icon:'fact_check', fill:false, tag:'通用', status:'规划中', statusColor:'secondary', disabled:true },
  ],
  recentTasks: [
    { name:'小乔·1技能伤害调整', agent:'平衡管线助手', status:'进行中', statusColor:'primary', time:'今天 10:24', current:true },
    { name:'貂蝉·大招CD调整', agent:'平衡管线助手', status:'已上线', statusColor:'tertiary', time:'昨天 16:45' },
    { name:'暗信·被动特效', agent:'BugFix助手', status:'已修复', statusColor:'secondary', time:'06-19 14:12' },
  ],
};

/* ---------- 5 阶段 ---------- */
const STAGES = ['确定预期', '方案准备', '配置自测', '建单同步', '上线验证'];

/* ---------- 产物清单（6 项，按阶段依次点亮） ---------- */
const PRODUCTS = [
  { name:'数据快照', icon:'insights' },
  { name:'候选方案对比', icon:'compare' },
  { name:'配置 Diff', icon:'difference' },
  { name:'建单材料', icon:'article' },
  { name:'效果比对报告', icon:'monitoring' },
  { name:'有效性判断', icon:'verified' },
];

/* ---------- 工具：生成产物状态数组 ---------- */
function buildProducts(litCount, extra) {
  const arr = PRODUCTS.map((p, i) => ({ ...p, lit: i < litCount, isNew: false }));
  if (extra) extra(arr);
  return arr;
}

/* =========================================================================
 *  8 个流程屏
 *  id / stage(1-5) / title / subtitle / messages / products / todos /
 *  inputHint / aiFallback / actions
 * ========================================================================= */
const SCREENS = [

/* ---- ① 意图确认 ---- */
{
  id: 'intent',
  stage: 1,
  title: '意图确认',
  subtitle: '说清调整意图，AI 整理成表单卡等你确认',
  inputHint: '描述你的调整需求或补充说明…',
  messages: [
    { role:'user', text:'我想小幅削弱小乔的强度，削1技能伤害，让胜率回落约1%，别动机制和手感' },
    { role:'ai', text:'好的，我把这次调整的意图整理成一张卡，你确认下：', card:{ type:'intentForm' } },
  ],
  products: buildProducts(0),
  todos: [
    { text:'核对调整对象（小乔·1技能）', done:false },
    { text:'确认预期胜率与容差（-1% ±0.3%）', done:false },
    { text:'点击「确认预期」进入拉数', done:false },
  ],
  aiFallback: [
    '收到，已记录你的补充。确认预期后我会开始拉数。',
    '明白。如果约束有变化，可以直接告诉我，我更新这张卡。',
  ],
  actions: [
    { label:'✓ 确认预期，开始拉数', primary:true, kind:'normal', next:'data',
      preMessages:[
        { role:'user', text:'确认预期，开始拉数' },
        { role:'ai', text:'已确认。进入方案准备阶段，我先连数据源拉取近况指标。' },
      ] },
    { label:'我想修改', primary:false, next:null,
      reply:[ { role:'ai', text:'好的，你直接说要改哪个字段（对象/方向/预期/约束/数据范围/目标版本），我更新表单。' } ] },
  ],
},

/* ---- ②·2.1 数据拉取 ---- */
{
  id: 'data',
  stage: 2,
  title: '数据拉取',
  subtitle: 'AI 自动连数据源、拉数、清洗、对齐口径',
  inputHint: '补充数据范围或口径说明…',
  messages: [
    { role:'ai', text:'开始拉数，进度如下：', card:{ type:'progress' } },
    { role:'ai', text:'数据齐了，这是小乔当前现状快照：', card:{ type:'snapshot' } },
    { role:'ai', text:'口径已对齐（巅峰赛2100+ · 近7天 · PVP3.0 + mdax）。是否开始算候选方案？' },
  ],
  products: buildProducts(1),
  todos: [
    { text:'确认数据口径无误', done:true },
    { text:'查看现状指标快照', done:false },
    { text:'点击「开始算方案」', done:false },
  ],
  aiFallback: [
    '数据口径以巅峰赛2100+、近7天为准，需要换范围告诉我。',
    '指标已对齐，可以开始算方案了。',
  ],
  actions: [
    { label:'开始算候选方案', primary:true, kind:'normal', next:'pilot',
      preMessages:[
        { role:'user', text:'开始算方案' },
        { role:'ai', text:'好，基于现状指标，我算了 3 个候选方案，你选一个：' , card:{ type:'plans' } },
      ] },
    { label:'换数据范围', primary:false, next:null,
      reply:[ { role:'ai', text:'好的，告诉我新的数据范围（如改分段/天数/对局类型），我重新拉。' } ] },
  ],
},

/* ---- ②·2.2 方案敲定（卡点①） ---- */
{
  id: 'pilot',
  stage: 2,
  title: '方案敲定',
  subtitle: 'AI 出候选方案，由策划选定（核心人工卡点①）',
  inputHint: '对方案有疑问或要微调…',
  messages: [
    { role:'ai', text:'三个候选方案对比已生成到右栏。我的推荐是方案A——改动最小、最稳：', card:{ type:'plans' } },
  ],
  products: buildProducts(2, arr => { arr[1].isNew = true; }),
  todos: [
    { text:'对比 3 个候选方案的预期指标', done:false },
    { text:'选定一个方案', done:false },
    { text:'点击「确认并继续」', done:false },
  ],
  aiFallback: [
    '方案A只动基础伤害、对手感零影响，最稳；方案B/C 影响面更大。',
    '如果要微调某个方案的数值，告诉我，我重算预期指标。',
  ],
  actions: [
    { label:'✓ 确认并继续', primary:true, kind:'checkpoint', next:'config', require:'plan',
      preMessages:[
        { role:'user', text:'选定方案A，确认继续' },
        { role:'ai', text:'已锁定方案A。进入配置自测阶段，我在分支内改配置并自测。' },
      ] },
    { label:'我想修改方案', primary:false, next:null,
      reply:[ { role:'ai', text:'告诉我怎么改（如把基础伤害从455调到450），我重算预期并更新方案卡。' } ] },
  ],
},

/* ---- ③ 配置自测（卡点②） ---- */
{
  id: 'config',
  stage: 3,
  title: '配置自测',
  subtitle: 'AI 在分支内配置并自测，人验收后手动提交（核心人工卡点②）',
  inputHint: '对配置或自测有疑问…',
  messages: [
    { role:'ai', text:'已在分支 feature/xiaoqiao-balance 改好配置，这是 Diff：', card:{ type:'diff' } },
    { role:'ai', text:'自测跑完，三项全过：', card:{ type:'selftest' } },
    { role:'ai', text:'配置与数值文案已同步，没有越界字段。请验收后手动提交合并——我不自动提交。' },
  ],
  products: buildProducts(3, arr => { arr[2].isNew = true; }),
  todos: [
    { text:'核对配置 Diff（480→455）', done:false },
    { text:'确认自测三项全过', done:false },
    { text:'点击「验收并提交」', done:false },
  ],
  aiFallback: [
    'Diff 里只有1技能基础伤害一处改动，文案数值已同步。',
    '自测覆盖：改后值=方案值、无越界字段、文案与数值同步。',
  ],
  actions: [
    { label:'✓ 验收并提交', primary:true, kind:'checkpoint', next:'docs',
      preMessages:[
        { role:'user', text:'验收通过，提交合并' },
        { role:'ai', text:'已提交合并。进入建单同步阶段，我拟好协作材料给你确认。' },
      ] },
    { label:'打回重配', primary:false, next:null,
      reply:[ { role:'ai', text:'好的，告诉我哪里不对（如数值填错/字段越界），我重配后再自测。' } ] },
  ],
},

/* ---- ④ 建单同步 ---- */
{
  id: 'docs',
  stage: 4,
  title: '建单同步',
  subtitle: 'AI 套模板拟好协作材料，人确认后发出',
  inputHint: '对协作材料有修改意见…',
  messages: [
    { role:'ai', text:'三份协作材料已拟好，都带「待确认」，发出前你过一遍：', card:{ type:'materials' } },
  ],
  products: buildProducts(4, arr => { arr[3].isNew = true; }),
  todos: [
    { text:'核对 TAPD 缺陷单内容', done:false },
    { text:'核对版本公告措辞', done:false },
    { text:'点击「确认并发出全部」', done:false },
  ],
  aiFallback: [
    'TAPD单已关联本次分支与方案A，公告用的是标准模板。',
    '协作部门同步给运营/百星团/大神团三处，发出前可逐项编辑。',
  ],
  actions: [
    { label:'✓ 确认并发出全部', primary:true, kind:'normal', next:'effect',
      preMessages:[
        { role:'user', text:'确认，发出全部材料' },
        { role:'ai', text:'已发出。配置上线后进入上线验证阶段，我拉数据做效果比对。' },
      ] },
    { label:'逐项确认', primary:false, next:null,
      reply:[ { role:'ai', text:'好的，你可以逐张材料点「确认」，都确认后我再统一发出。' } ] },
  ],
},

/* ---- ⑤·5.1 效果比对 ---- */
{
  id: 'effect',
  stage: 5,
  title: '效果比对',
  subtitle: '上线后 AI 拉数据、按预期比对',
  inputHint: '对比对口径或观察窗口有要求…',
  messages: [
    { role:'ai', text:'上线 3 天数据回来了，按预期指标比对：', card:{ type:'metrics' } },
    { role:'ai', text:'这是上线前后胜率趋势：', card:{ type:'trend' } },
    { role:'ai', text:'胜率与Ban率达标，场均伤害略有下降待观察。可以生成有效性报告进入拍板。' },
  ],
  products: buildProducts(5, arr => { arr[4].isNew = true; }),
  todos: [
    { text:'查看三项指标达标情况', done:false },
    { text:'查看胜率趋势曲线', done:false },
    { text:'点击「生成有效性报告」', done:false },
  ],
  aiFallback: [
    '观察窗口默认上线后3天，可要求延长。',
    '胜率-0.9%在预期-1%±0.3%区间内，达标。',
  ],
  actions: [
    { label:'生成有效性报告', primary:true, kind:'normal', next:'verdict',
      preMessages:[
        { role:'user', text:'生成有效性报告' },
        { role:'ai', text:'已汇总多渠道反馈，给出量化前置判断，最终有效性请你拍板：', card:{ type:'verdict' } },
      ] },
    { label:'再观察 2 天', primary:false, next:null,
      reply:[ { role:'ai', text:'好的，2天后再拉一次数据复比对。当前结论暂不归档。' } ] },
  ],
},

/* ---- ⑤·5.2 有效性拍板（卡点③） ---- */
{
  id: 'verdict',
  stage: 5,
  title: '有效性拍板',
  subtitle: 'AI 给量化前置判断 + 多渠道汇总，人做最终拍板（核心人工卡点③）',
  inputHint: '对有效性结论有异议…',
  messages: [
    { role:'ai', text:'综合数据比对与三渠道反馈，前置判断如下：', card:{ type:'verdict' } },
    { role:'ai', text:'多渠道汇总：', card:{ type:'channels' } },
    { role:'ai', text:'我的前置判断是「达标」，但最终有效性由你拍板——我不替你下结论。' },
  ],
  products: buildProducts(6, arr => { arr[5].isNew = true; }),
  todos: [
    { text:'查看前置量化判断', done:false },
    { text:'查看多渠道汇总', done:false },
    { text:'点击「判定有效并归档」', done:false },
  ],
  aiFallback: [
    '前置判断基于胜率/Ban率/伤害三指标 + 舆情/百星团/AI对局三渠道。',
    '若你判断不达标，可转人工复盘，我会归档本次数据供复盘用。',
  ],
  actions: [
    { label:'✓ 判定为有效并归档', primary:true, kind:'checkpoint', next:null, finish:true,
      preMessages:[
        { role:'user', text:'判定有效，归档' },
        { role:'ai', text:'已归档。本次「小乔·1技能伤害调整」全流程闭环。产物均已留存，可回工作台查看。' },
      ] },
    { label:'需继续观察', primary:false, next:null,
      reply:[ { role:'ai', text:'好的，暂不归档，进入观察期。我会在2天后再拉数提醒你复判。' } ] },
    { label:'转人工复盘', primary:false, next:null,
      reply:[ { role:'ai', text:'好的，已生成复盘材料包（含本次数据/方案/配置/反馈），转交平衡侧复盘。' } ] },
  ],
},

];

/* ---------- screen 索引 ---------- */
const SCREEN_MAP = {};
SCREENS.forEach(s => { SCREEN_MAP[s.id] = s; });

/* ---------- 左栏任务列表（所有流程屏共用） ---------- */
const TASK_LIST = [
  { name:'小乔·1技能伤害调整', status:'进行中', statusColor:'primary', time:'今天 10:24', current:true },
  { name:'貂蝉·大招CD调整', status:'已上线', statusColor:'tertiary', time:'06-19' },
  { name:'王昭君·被动', status:'进行中', statusColor:'primary', time:'06-19' },
  { name:'安琪拉·2技能范围', status:'待确认', statusColor:'warning', time:'06-18' },
  { name:'李白·2技能属性', status:'已归档', statusColor:'secondary', time:'06-19', dim:true },
];
