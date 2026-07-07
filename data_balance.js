/* =========================================================================
 *  平衡管线助手 · 数据（散点 workflow 架构）
 *  - 4 个 workflow：数据拉取与计算 / 方案配置 / 建单文书 / 效果判断
 *  - 3 个单点工具：数据拉取与计算 / 方案配置 / 效果判断（可脱离主流程单独调）
 *  - 建单文书：主流程内嵌
 *  - 1 个任务工作空间：一次调整的全部产物聚合
 *  - 3 个人工卡点：方案确认 / 配置验收 / 有效性拍板
 *  - 任务类型标签（颜色只区分类型，不踩对错语义）：平衡调整/数据拉取与计算/方案配置/效果判断
 *  ========================================================================= */

/* 任务类型 → 标签颜色（色相区分，避开绿红橙的对错语义） */
const TASK_TYPES = {
  balance:    { label: '平衡调整',         color: '#2f6bff' }, // 蓝·完整主流程
  data:       { label: '数据拉取与计算',   color: '#0fb5d6' }, // 青
  plan:       { label: '方案配置',         color: '#9b6dff' }, // 紫
  verdict:    { label: '效果判断',         color: '#d4a017' }, // 琥珀
};

const BALANCE_PRODUCTS = [
  { name:'意图对象', icon:'flag' },
  { name:'数据快照', icon:'insights' },
  { name:'调整方案', icon:'description' },
  { name:'配置 Diff', icon:'difference' },
  { name:'建单材料', icon:'article' },
  { name:'效果判断报告', icon:'verified' },
];

ASSISTANTS.balance = {
  id: 'balance',
  name: '平衡管线助手',
  icon: 'equalizer',
  fill: true,
  tag: '策划',
  status: '已上线',
  statusColor: 'tertiary',
  desc: '英雄数值平衡调整：能力独立，可单点调，可串成完整调整。',
  firstScreen: 'home',
  stages: ['意图确认', '数据拉取', '方案配置', '建单文书', '效果判断'],
  products: BALANCE_PRODUCTS,
  taskList: [
    /* 历史任务列表：每个任务带 type（决定标签颜色文字），含单点调用记录 */
    { name:'小乔·1技能伤害调整', type:'balance', status:'进行中', statusColor:'primary', stage:'方案配置', time:'今天 10:24', current:true },
    { name:'貂蝉·大招CD调整', type:'balance', status:'已完成', statusColor:'tertiary', stage:'已归档', time:'06-19' },
    { name:'小乔·近7天巅峰赛数据', type:'data', status:'已完成', statusColor:'tertiary', stage:'数据快照已生成', time:'今天 09:10' },
    { name:'李白·2技能属性调整方案', type:'plan', status:'待确认', statusColor:'warning', stage:'方案待策划确认', time:'昨天 16:45' },
    { name:'王昭君·被动上线效果', type:'verdict', status:'进行中', statusColor:'primary', stage:'数据比对中', time:'06-19' },
    { name:'安琪拉·2技能范围配置', type:'plan', status:'待确认', statusColor:'warning', stage:'配置待验收', time:'06-18' },
    { name:'上官婉儿·数据拉取', type:'data', status:'已完成', statusColor:'tertiary', stage:'数据快照已生成', time:'06-17' },
    { name:'韩信·胜率回归判断', type:'verdict', status:'已完成', statusColor:'tertiary', stage:'已判定有效', time:'06-15', dim:true },
  ],
  home: {
    historyTasks: [
      { name:'小乔·1技能伤害调整', type:'balance', status:'进行中', statusColor:'primary', stage:'方案配置', time:'今天 10:24', current:true },
      { name:'小乔·近7天巅峰赛数据', type:'data', status:'已完成', statusColor:'tertiary', stage:'数据快照', time:'今天 09:10' },
      { name:'李白·2技能属性调整方案', type:'plan', status:'待确认', statusColor:'warning', stage:'方案待确认', time:'昨天 16:45' },
      { name:'王昭君·被动上线效果', type:'verdict', status:'进行中', statusColor:'primary', stage:'数据比对中', time:'06-19' },
      { name:'貂蝉·大招CD调整', type:'balance', status:'已完成', statusColor:'tertiary', stage:'已归档', time:'06-19' },
      { name:'安琪拉·2技能范围配置', type:'plan', status:'待确认', statusColor:'warning', stage:'配置待验收', time:'06-18' },
    ],
    tools: [
      { id:'tool_data', name:'数据拉取与计算', icon:'insights',
        desc:'拉 mdax、PVP3.0，清洗对齐成数据快照。', badge:'单点' },
      { id:'tool_plan', name:'方案配置', icon:'tune',
        desc:'上传/引用方案 md，对清配置，落配置验证，产 Diff。', badge:'单点' },
      { id:'tool_verdict', name:'效果判断', icon:'verified',
        desc:'自动比对 + 多渠道汇总，前置判断供拍板。', badge:'单点' },
    ],
  },
  screens: [

/* ============ 主流程 5 步 ============ */

/* ---- ① 意图确认（任务入口仪式） ---- */
{
  id: 'intent', stage: 1, title: '意图确认',
  subtitle: '说意图，AI 出表单卡确认',
  inputHint: '描述你的调整需求或补充说明…',
  messages: [
    { role:'user', text:'我想小幅削弱小乔的强度，削1技能伤害，让胜率回落约1%，别动机制和手感' },
    { role:'ai', text:'好的，我把这次调整的意图整理成一张卡，你确认下：', card:{ type:'intentForm' } },
  ],
  products: buildProducts(BALANCE_PRODUCTS, 1, arr => { arr[0].isNew = true; }),
  todos: [
    { text:'核对调整对象（小乔·1技能）', done:false },
    { text:'确认预期胜率与容差（-1% ±0.3%）', done:false },
    { text:'点击「确认预期」进入数据拉取', done:false },
  ],
  aiFallback: [
    '收到，已记录你的补充。确认预期后我会开始拉数。',
    '明白。如果约束有变化，可以直接告诉我，我更新这张卡。',
  ],
  actions: [
    { label:'✓ 确认预期，开始拉数', primary:true, kind:'normal', next:'data',
      preMessages:[
        { role:'user', text:'确认预期，开始拉数' },
        { role:'ai', text:'已确认，意图对象落到工作空间。进入数据拉取，我连数据源拉近况指标。' },
      ] },
    { label:'我想修改', primary:false, next:null,
      reply:[ { role:'ai', text:'好的，你直接说要改哪个字段（对象/方向/预期/约束/数据范围/目标版本），我更新表单。' } ] },
  ],
},

/* ---- ② 数据拉取（= 调单点工具） ---- */
{
  id: 'data', stage: 2, title: '数据拉取与计算',
  subtitle: '拉 mdax、PVP3.0，清洗对齐成数据快照',
  inputHint: '补充数据范围或口径说明…',
  messages: [
    { role:'ai', text:'开始拉数，进度如下：', card:{ type:'progress' } },
    { role:'ai', text:'数据齐了，这是小乔当前现状快照：', card:{ type:'snapshot' } },
    { role:'ai', text:'口径已对齐（巅峰赛2100+ · 近7天 · PVP3.0 + mdax）。是否进入方案配置？' },
  ],
  products: buildProducts(BALANCE_PRODUCTS, 2, arr => { arr[1].isNew = true; }),
  todos: [
    { text:'确认数据口径无误', done:true },
    { text:'查看现状指标快照', done:false },
    { text:'点击「进入方案配置」', done:false },
  ],
  aiFallback: [
    '数据口径以巅峰赛2100+、近7天为准，需要换范围告诉我。',
    '指标已对齐，可以进入方案配置了。',
  ],
  actions: [
    { label:'进入方案配置', primary:true, kind:'normal', next:'plan',
      preMessages:[
        { role:'user', text:'进入方案配置' },
        { role:'ai', text:'好，进入方案配置。先对清调整方案——你可以上传方案 md，或引用工作空间里已有的方案产物。' },
      ] },
    { label:'换数据范围', primary:false, next:null,
      reply:[ { role:'ai', text:'好的，告诉我新的数据范围（如改分段/天数/对局类型），我重新拉。' } ] },
  ],
},

/* ---- ③ 方案配置（卡点①② · 整合：对方案→对配置→配置验证） ---- */
{
  id: 'plan', stage: 3, title: '方案配置',
  subtitle: '对清方案，对清配置，落配置验证',
  inputHint: '上传方案 md、引用产物，或对配置有疑问…',
  messages: [
    { role:'ai', text:'方案配置三步：对清方案，对清配置，落配置验证。' },
    { role:'ai', text:'第一步·对清方案。上传 md（拖入或点附件），或引用工作空间已有方案：', card:{ type:'planSource' } },
    { role:'user', text:'[上传] 小乔1技能调整方案.md' },
    { role:'ai', text:'已读方案：削小乔1技能基础伤害 480→455，预期胜率 -1% ±0.3%。第二步·对清配置：', card:{ type:'planConfig' } },
    { role:'ai', text:'第三步·落配置验证。分支 feature/xiaoqiao-balance 改好，Diff：', card:{ type:'diff' } },
    { role:'ai', text:'自测跑完，三项全过：', card:{ type:'selftest' } },
    { role:'ai', text:'配置与数值文案已同步，没有越界字段。请验收后手动提交合并——我不自动提交。' },
  ],
  products: buildProducts(BALANCE_PRODUCTS, 4, arr => { arr[2].isNew = true; arr[3].isNew = true; }),
  todos: [
    { text:'确认调整方案（对象/幅度/预期）', done:true },
    { text:'确认配置内容（改哪些文件/字段）', done:true },
    { text:'验收配置 Diff 与自测结果', done:false },
    { text:'点击「验收并提交」', done:false },
  ],
  aiFallback: [
    '方案 md 我已解析，配置范围只动1技能基础伤害一处。',
    'Diff 里只有1技能基础伤害一处改动，文案数值已同步。',
    '自测覆盖：改后值=方案值、无越界字段、文案与数值同步。',
  ],
  actions: [
    { label:'✓ 验收并提交', primary:true, kind:'checkpoint', next:'docs',
      preMessages:[
        { role:'user', text:'验收通过，提交合并' },
        { role:'ai', text:'已提交合并，调整方案 + 配置 Diff 落到工作空间。进入建单文书，我拟好协作材料给你确认。' },
      ] },
    { label:'打回重配', primary:false, next:null,
      reply:[ { role:'ai', text:'好的，告诉我哪里不对（如数值填错/字段越界/方案理解有偏），我重配后再自测。' } ] },
  ],
},

/* ---- ④ 建单文书（主流程内嵌） ---- */
{
  id: 'docs', stage: 4, title: '建单文书',
  subtitle: '套模板出协作材料，确认后发出',
  inputHint: '对协作材料有修改意见…',
  messages: [
    { role:'ai', text:'三份协作材料已拟好，都带「待确认」，发出前你过一遍：', card:{ type:'materials' } },
  ],
  products: buildProducts(BALANCE_PRODUCTS, 5, arr => { arr[4].isNew = true; }),
  todos: [
    { text:'核对 TAPD 缺陷单内容', done:false },
    { text:'核对版本公告措辞', done:false },
    { text:'点击「确认并发出全部」', done:false },
  ],
  aiFallback: [
    'TAPD单已关联本次分支与方案，公告用的是标准模板。',
    '协作部门同步给运营/百星团/大神团三处，发出前可逐项编辑。',
  ],
  actions: [
    { label:'✓ 确认并发出全部', primary:true, kind:'normal', next:'verdict',
      preMessages:[
        { role:'user', text:'确认，发出全部材料' },
        { role:'ai', text:'已发出，建单材料落到工作空间。配置上线后进入效果判断，我拉数据做比对。' },
      ] },
    { label:'逐项确认', primary:false, next:null,
      reply:[ { role:'ai', text:'好的，你可以逐张材料点「确认」，都确认后我再统一发出。' } ] },
  ],
},

/* ---- ⑤ 效果判断（卡点③ · = 调单点工具，含自动比对+拍板） ---- */
{
  id: 'verdict', stage: 5, title: '效果判断',
  subtitle: '自动比对 + 多渠道汇总，前置判断供拍板',
  inputHint: '改指标/窗口/渠道，或对结论提问…',
  messages: [
    { role:'ai', text:'进入效果判断。本环节支持：', card:{ type:'verdictSupport' } },
    { role:'ai', text:'上线 3 天数据回来了，按方案预期自动比对：', card:{ type:'metrics' } },
    { role:'ai', text:'这是上线前后胜率趋势：', card:{ type:'trend' } },
    { role:'ai', text:'综合数据比对与多渠道反馈，前置判断如下：', card:{ type:'verdict' } },
    { role:'ai', text:'多渠道汇总：', card:{ type:'channels' } },
    { role:'ai', text:'我的前置判断是「达标」，但最终有效性由你拍板——我不替你下结论。指标、窗口、舆情口径有异议，下面直接说，我重算。' },
  ],
  products: buildProducts(BALANCE_PRODUCTS, 6, arr => { arr[5].isNew = true; }),
  todos: [
    { text:'查看自动比对结果（达标/偏离/待观察）', done:false },
    { text:'查看多渠道汇总', done:false },
    { text:'点击「判定有效并归档」', done:false },
  ],
  aiFallback: [
    '可取体验服数据做上线前预判，不限于正式服上线后。',
    '除胜率外，Ban/Pick/伤害/承伤/KDA 都可勾，说一声我换指标重算。',
    '舆情接现成工具，能拉正负反馈和热点一起汇总。',
    '比对窗口、渠道权重、判断阈值都能在对话里改，我重算不重拉。',
    '若你判断不达标，可转人工复盘，我会归档本次数据供复盘用。',
  ],
  actions: [
    { label:'✓ 判定为有效并归档', primary:true, kind:'checkpoint', next:null, finish:true,
      preMessages:[
        { role:'user', text:'判定有效，归档' },
        { role:'ai', text:'已归档，效果判断报告落到工作空间。本次「小乔·1技能伤害调整」全流程闭环。' },
      ] },
    { label:'需继续观察', primary:false, next:null,
      reply:[ { role:'ai', text:'好的，暂不归档，进入观察期。我会在2天后再拉数提醒你复判。' } ] },
    { label:'转人工复盘', primary:false, next:null,
      reply:[ { role:'ai', text:'好的，已生成复盘材料包（含本次数据/方案/配置/反馈），转交平衡侧复盘。' } ] },
  ],
},

/* ============ 单点工具 3 个 ============ */

/* ---- 单点 · 数据拉取与计算 ---- */
{
  id: 'tool_data', stage: 0, isTool: true, title: '数据拉取与计算',
  subtitle: '独立工具 · 产物落工作空间，方案配置/效果判断可复用',
  inputHint: '说清对象和时间范围，或补充口径…',
  messages: [
    { role:'ai', text:'这是「数据拉取与计算」工具。你想看哪个英雄、什么范围的数据？拉完落到工作空间，你可以继续进方案配置，也可以就到这。' },
    { role:'user', text:'拉小乔近7天巅峰赛2100+的数据' },
    { role:'ai', text:'好，开始拉数，进度：', card:{ type:'progress' } },
    { role:'ai', text:'数据齐了，快照：', card:{ type:'snapshot' } },
    { role:'ai', text:'数据快照已落到任务工作空间。需要的话可继续进方案配置，或返回首页。' },
  ],
  products: buildProducts(BALANCE_PRODUCTS, 2, arr => { arr[1].isNew = true; }),
  todos: [
    { text:'确认数据口径（巅峰赛2100+ · 近7天）', done:true },
    { text:'查看数据快照', done:false },
    { text:'继续进方案配置 或 返回首页', done:false },
  ],
  aiFallback: [
    '数据口径以巅峰赛2100+、近7天为准，需要换范围告诉我。',
    '工具产物都落工作空间，下次进方案配置能直接读。',
  ],
  actions: [
    { label:'继续进方案配置 →', primary:true, kind:'normal', next:'tool_plan',
      preMessages:[
        { role:'user', text:'继续进方案配置' },
        { role:'ai', text:'好，我读工作空间里的数据快照。你上传方案 md 或引用已有方案，我对清后落配置。' },
      ] },
    { label:'返回助手首页', primary:false, next:null, goHome:true,
      reply:[ { role:'ai', text:'已返回。数据快照留在工作空间，随时可继续。' } ] },
  ],
},

/* ---- 单点 · 方案配置（整合：对方案→对配置→配置验证） ---- */
{
  id: 'tool_plan', stage: 0, isTool: true, title: '方案配置',
  subtitle: '独立工具 · 上传/引用方案 md，对清配置，落配置验证',
  inputHint: '上传方案 md、引用产物，或对配置有疑问…',
  messages: [
    { role:'ai', text:'方案配置三步：对清方案，对清配置，落配置验证。' },
    { role:'ai', text:'第一步·对清方案。上传 md，或引用工作空间已有方案：', card:{ type:'planSource' } },
    { role:'user', text:'[上传] 李白2技能调整方案.md' },
    { role:'ai', text:'已读方案。第二步·对清配置：', card:{ type:'planConfig' } },
    { role:'ai', text:'第三步·落配置验证。Diff：', card:{ type:'diff' } },
    { role:'ai', text:'自测通过：', card:{ type:'selftest' } },
    { role:'ai', text:'配置 Diff 已落到工作空间，可被建单文书复用。验收后提交合并由你完成。' },
  ],
  products: buildProducts(BALANCE_PRODUCTS, 4, arr => { arr[2].isNew = true; arr[3].isNew = true; }),
  todos: [
    { text:'上传/引用调整方案', done:true },
    { text:'确认配置内容', done:true },
    { text:'验收配置 Diff 与自测', done:false },
  ],
  aiFallback: [
    '方案 md 我已解析，配置范围清晰。',
    'Diff 改动与方案一致，文案数值已同步。',
  ],
  actions: [
    { label:'✓ 验收并提交', primary:true, kind:'checkpoint', next:null, finish:true,
      preMessages:[
        { role:'user', text:'验收通过' },
        { role:'ai', text:'已提交，调整方案 + 配置 Diff 落到工作空间。本次单点调用完成。' },
      ] },
    { label:'返回助手首页', primary:false, next:null, goHome:true,
      reply:[ { role:'ai', text:'已返回。配置 Diff 留在工作空间。' } ] },
  ],
},

/* ---- 单点 · 效果判断 ---- */
{
  id: 'tool_verdict', stage: 0, isTool: true, title: '效果判断',
  subtitle: '独立工具 · 读工作空间方案预期，自动比对后拍板',
  inputHint: '改指标/窗口/渠道，或对结论提问…',
  messages: [
    { role:'ai', text:'这是「效果判断」工具。先说明本工具支持什么：', card:{ type:'verdictSupport' } },
    { role:'ai', text:'我从工作空间读了方案预期（降1%胜率，容差±0.3%）和上线后数据，自动比对：', card:{ type:'metrics' } },
    { role:'ai', text:'上线前后胜率趋势：', card:{ type:'trend' } },
    { role:'ai', text:'多渠道汇总 + 前置判断：', card:{ type:'verdict' } },
    { role:'ai', text:'前置判断「达标」。最终有效性由你拍板——我不替你下结论。指标、窗口、舆情口径有异议，下面直接说，我重算。' },
  ],
  products: buildProducts(BALANCE_PRODUCTS, 6, arr => { arr[5].isNew = true; }),
  todos: [
    { text:'查看自动比对结果', done:false },
    { text:'查看多渠道汇总', done:false },
    { text:'拍板（判定有效/继续观察/转复盘）', done:false },
  ],
  aiFallback: [
    '可取体验服数据做上线前预判，不限于正式服上线后。',
    '除胜率外，Ban/Pick/伤害/承伤/KDA 都可勾，说一声我换指标重算。',
    '舆情接现成工具，能拉正负反馈和热点一起汇总。',
    '比对窗口、渠道权重、判断阈值都能在对话里改，我重算不重拉。',
  ],
  actions: [
    { label:'✓ 判定为有效并归档', primary:true, kind:'checkpoint', next:null, finish:true,
      preMessages:[
        { role:'user', text:'判定有效，归档' },
        { role:'ai', text:'已归档，效果判断报告落到工作空间。本次单点调用完成。' },
      ] },
    { label:'需继续观察', primary:false, next:null,
      reply:[ { role:'ai', text:'好的，暂不归档，进入观察期。' } ] },
    { label:'返回助手首页', primary:false, next:null, goHome:true,
      reply:[ { role:'ai', text:'已返回。比对结果留在工作空间。' } ] },
  ],
},

/* ============ 任务工作空间 ============ */

{
  id: 'workspace', stage: 0, isWorkspace: true, title: '任务工作空间',
  subtitle: '本次小乔1技能调整全部产物 · 任何工作流可读',
  inputHint: '输入备注或提问…',
  messages: [
    { role:'ai', text:'这是本次「小乔·1技能伤害调整」的任务工作空间。所有工作流的产物都落在这里，互相可读、可复用：' },
    { role:'ai', text:'意图对象：', card:{ type:'intentForm' } },
    { role:'ai', text:'数据快照（数据拉取产物，被方案配置 + 效果判断复用）：', card:{ type:'snapshot' } },
    { role:'ai', text:'调整方案 + 配置 Diff（方案配置产物）：', card:{ type:'diff' } },
    { role:'ai', text:'建单材料（建单文书产物）：', card:{ type:'materials' } },
    { role:'ai', text:'效果判断报告（效果判断产物）：', card:{ type:'verdict' } },
  ],
  products: buildProducts(BALANCE_PRODUCTS, 6),
  todos: [
    { text:'任意产物可点开查看详情', done:false },
    { text:'单点重跑某工作流会读这里的上下文', done:true },
  ],
  aiFallback: [
    '工作空间里的产物是结构化的，工作流间靠 schema 传递。',
    '单点重跑「方案配置」会读已有意图+数据快照，不重头拉数。',
  ],
  actions: [
    { label:'返回助手首页', primary:false, next:null, goHome:true,
      reply:[ { role:'ai', text:'已返回助手首页。' } ] },
  ],
},

  ],
};
