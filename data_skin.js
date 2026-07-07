/* =========================================================================
 *  皮肤管线助手 · 数据（散点 workflow 架构 · 对齐平衡管线助手 V2.0）
 *  - 3 个单点工具：前策铺量 / 表现层配置 / 验收自检（可脱离主流程单独调）
 *  - 主流程 5 阶段 7 屏：前策 → 概念与设计 → 制作 → 验收 → 退化修复
 *  - 1 个任务工作空间：一次皮肤制作的全部产物聚合
 *  - 3 个人工卡点：概念定稿（design）/ 配置验收提交（make）/ 品质拍板（quality）
 *  - 核心：逻辑骨架不动、只换表现层；AI 做机械，人做创意与品质拍板
 *  - 任务类型标签（颜色只区分类型，不踩对错语义）：皮肤制作/前策铺量/表现层配置/验收自检/退化修复
 *  ========================================================================= */

/* 皮肤任务类型 → 标签颜色（追加到 data_balance.js 的 TASK_TYPES，色相区分，避开绿红橙的对错语义） */
Object.assign(TASK_TYPES, {
  skin:    { label: '皮肤制作',     color: '#2f6bff' }, // 蓝·完整主流程
  brief:   { label: '前策铺量',     color: '#0fb5d6' }, // 青
  make:    { label: '表现层配置',   color: '#9b6dff' }, // 紫
  verify:  { label: '验收自检',     color: '#d4a017' }, // 琥珀
  degrade: { label: '退化修复',     color: '#e879a6' }, // 品红
});

const SKIN_PRODUCTS = [
  { name:'前策材料', icon:'lightbulb' },
  { name:'设计文档', icon:'description' },
  { name:'手感卡 / 白盒方案', icon:'sports_esports' },
  { name:'表现层配置', icon:'layers' },
  { name:'验收自检报告', icon:'fact_check' },
  { name:'退化修复方案', icon:'build' },
];

ASSISTANTS.skin = {
  id: 'skin',
  name: '皮肤管线助手',
  icon: 'apparel',
  fill: true,
  tag: '策划',
  status: '内测中',
  statusColor: 'warning',
  desc: '皮肤前策、设计文档、表现层配置到验收与退化修复的管线提效。',
  docsUrl: 'docs_skin.html',
  docsSub: '设计文档 + 具体能力需求',
  archTitle: '表现层管线架构',
  archDesc: '逻辑骨架不动、只换表现层。AI 做机械（铺量/配表现层/自检/退化定位），策划做创意与品质拍板。3 个独立工具既能单点调也能被主流程串，工作空间让单点重跑不丢上下文。',
  firstScreen: 'home',
  stages: ['前策', '概念与设计', '制作', '验收', '退化修复'],
  products: SKIN_PRODUCTS,
  taskList: [
    /* 历史任务列表：每个任务带 type（决定标签颜色文字），含单点调用记录 */
    { name:'李白·凤求凰·特效退化排查', type:'degrade', status:'待确认', statusColor:'warning', stage:'退化方案待验收', time:'今天 09:15', current:true },
    { name:'貂蝉·仲夏夜之梦·重塑', type:'skin', status:'进行中', statusColor:'primary', stage:'概念与设计', time:'昨天 14:30' },
    { name:'韩信·白龙吟·表现层配置', type:'make', status:'待验收', statusColor:'warning', stage:'配置待验收', time:'06-20' },
    { name:'王昭君·偶像歌手·验收', type:'verify', status:'进行中', statusColor:'primary', stage:'自检比对中', time:'06-19' },
    { name:'赵云·引擎之心·归档', type:'skin', status:'已归档', statusColor:'secondary', stage:'已归档', time:'06-15', dim:true },
  ],
  home: {
    /* 主入口大卡（标题/描述/落地屏，供 app.js 读取） */
    mainEntry: {
      title: '新建皮肤制作',
      desc: '跑一次完整皮肤管线：前策 → 概念与设计 → 表现层配置 → 验收 → 退化修复。5 阶段串成主流程，每步产物落任务工作空间。',
      screen: 'brief',
    },
    historyTasks: [
      { name:'李白·凤求凰·特效退化排查', type:'degrade', status:'待确认', statusColor:'warning', stage:'退化方案待验收', time:'今天 09:15', current:true },
      { name:'貂蝉·仲夏夜之梦·重塑', type:'skin', status:'进行中', statusColor:'primary', stage:'概念与设计', time:'昨天 14:30' },
      { name:'韩信·白龙吟·表现层配置', type:'make', status:'待验收', statusColor:'warning', stage:'配置待验收', time:'06-20' },
      { name:'王昭君·偶像歌手·验收', type:'verify', status:'进行中', statusColor:'primary', stage:'自检比对中', time:'06-19' },
      { name:'赵云·引擎之心·归档', type:'skin', status:'已完成', statusColor:'tertiary', stage:'已归档', time:'06-15' },
    ],
    tools: [
      { id:'tool_brief', name:'前策铺量', icon:'lightbulb',
        desc:'拉近似风格/竞品/场景，出前策材料与概念草案。', badge:'单点' },
      { id:'tool_make', name:'表现层配置', icon:'layers',
        desc:'配表现层 Track + 白名单校验，产 Diff。', badge:'单点' },
      { id:'tool_verify', name:'验收自检', icon:'fact_check',
        desc:'逐条比对三条红线/清晰度/手感，前置判断供拍板。', badge:'单点' },
    ],
  },
  screens: [

/* ============ 主流程 5 阶段 / 7 屏 ============ */

/* ---- ① 前策铺量 ---- */
{
  id: 'brief', stage: 1, title: '前策铺量',
  subtitle: '策划定主题，AI 铺参考与概念草案，人选定方向',
  inputHint: '补充主题方向或风格要求…',
  messages: [
    { role:'user', text:'新皮肤主题定了：李白·凤求凰，国风仙侠调性，要飘逸剑仙气质' },
    { role:'ai', text:'收到，我按这个主题拉了一批参考并铺了一版前策材料，你选个方向：', card:{ type:'briefCard' } },
  ],
  products: buildProducts(SKIN_PRODUCTS, 1, arr => { arr[0].isNew = true; }),
  todos: [
    { text:'核对主题与调性（李白·凤求凰·国风仙侠）', done:false },
    { text:'查看参考铺量与概念草案', done:false },
    { text:'点击「选定前策方向」', done:false },
  ],
  aiFallback: [
    '参考是从皮肤COC和历史案例里拉的近似风格，需要换方向告诉我。',
    '概念草案有两版（A 剑舞流光 / B 鹤唳九霄），差异在主视觉动势。',
  ],
  actions: [
    { label:'✓ 选定前策方向，进入设计', primary:true, kind:'normal', next:'design',
      preMessages:[
        { role:'user', text:'选定方向A·剑舞流光，进入设计' },
        { role:'ai', text:'已锁定前策方向。进入概念与设计阶段，我按设计规范模板生成各类设计文档。' },
      ] },
    { label:'换一版概念草案', primary:false, next:null,
      reply:[ { role:'ai', text:'好的，告诉我哪里要改（主视觉/动势/配色/元素），我重新铺一版草案。' } ] },
  ],
},

/* ---- ② 设计文档生成（卡点①） ---- */
{
  id: 'design', stage: 2, title: '设计文档生成',
  subtitle: 'AI 按模板生成设计文档与白盒手感卡，人拍板定稿（核心人工卡点①）',
  inputHint: '对设计文档或手感有修改意见…',
  messages: [
    { role:'ai', text:'按定稿概念，我套设计规范模板生成了 5 类设计文档：', card:{ type:'designDocs' } },
    { role:'ai', text:'同时出了白盒验证方案与手感卡：', card:{ type:'handfeel' } },
    { role:'ai', text:'设计目标与核心创意请你拍板——我只铺文档，创意判断在人。' },
  ],
  products: buildProducts(SKIN_PRODUCTS, 3, arr => { arr[1].isNew = true; arr[2].isNew = true; }),
  todos: [
    { text:'审 5 类设计文档（角色演绎/动作/特效/语音/UI）', done:false },
    { text:'查看白盒手感卡与关键帧', done:false },
    { text:'点击「概念定稿，进入制作」', done:false },
  ],
  aiFallback: [
    '5 类文档都套的标准模板，角色演绎和动作是重点，特效/语音/UI 铺量为主。',
    '白盒手感卡有关键帧数和资产清单，手感不对可以让我调关键帧。',
  ],
  actions: [
    { label:'✓ 概念定稿，进入制作', primary:true, kind:'checkpoint', next:'make',
      preMessages:[
        { role:'user', text:'概念定稿，进入制作' },
        { role:'ai', text:'已定稿。进入制作阶段，我在编辑器里按设计配表现层 Track。' },
      ] },
    { label:'打回修改设计', primary:false, next:null,
      reply:[ { role:'ai', text:'好的，告诉我哪类文档/哪个环节要改，我重生成后再给你审。' } ] },
  ],
},

/* ---- ③ 表现层配置（卡点②） ---- */
{
  id: 'make', stage: 3, title: '表现层配置',
  subtitle: 'AI 配表现层 Track + 白名单校验，人验收后提交（核心人工卡点②）',
  inputHint: '对配置或白名单校验有疑问…',
  messages: [
    { role:'ai', text:'已在编辑器选中皮肤对象，按设计配了表现层 Track（逻辑骨架不动）：', card:{ type:'trackDiff' } },
    { role:'ai', text:'可改字段白名单校验完成，无越界：', card:{ type:'whitelist' } },
    { role:'ai', text:'表现层配置就绪。请验收后手动提交——我不自动提交合并。' },
  ],
  products: buildProducts(SKIN_PRODUCTS, 4, arr => { arr[3].isNew = true; }),
  todos: [
    { text:'核对表现层 Track Diff（特效/动作/语音/UI）', done:false },
    { text:'确认白名单校验无越界', done:false },
    { text:'点击「验收并提交」', done:false },
  ],
  aiFallback: [
    '只改了表现层 Track，逻辑骨架字段未动，白名单全部通过。',
    '提交合并由你手动完成，我不自动提交。',
  ],
  actions: [
    { label:'✓ 验收并提交', primary:true, kind:'checkpoint', next:'verify',
      preMessages:[
        { role:'user', text:'验收通过，提交' },
        { role:'ai', text:'已提交。进入验收阶段，我按验收清单逐条自检。' },
      ] },
    { label:'打回重配', primary:false, next:null,
      reply:[ { role:'ai', text:'好的，告诉我哪个 Track 配错了（如特效/动作/语音/UI），我重配后再校验。' } ] },
  ],
},

/* ---- ④·4.1 验收自检 ---- */
{
  id: 'verify', stage: 4, title: '验收自检',
  subtitle: 'AI 按验收清单逐条比对三条红线 / 清晰度 / 手感',
  inputHint: '对自检项或标准有疑问…',
  messages: [
    { role:'ai', text:'按验收清单自检完毕，逐条比对结果：', card:{ type:'verifyList' } },
    { role:'ai', text:'发现 1 项待改进（战场清晰度·特效遮挡），已列改法。其余全过。' },
  ],
  products: buildProducts(SKIN_PRODUCTS, 5, arr => { arr[4].isNew = true; }),
  todos: [
    { text:'查看三条红线（全过）', done:true },
    { text:'查看清晰度规范（1项待改进）', done:false },
    { text:'查看手感打击标准（全过）', done:false },
    { text:'点击「生成验收报告」', done:false },
  ],
  aiFallback: [
    '三条红线（涉政/涉黄/暴力）全过；清晰度有一项特效遮挡待改进。',
    '改法已列出：调整该特效的透明度与层级。改后可复检。',
  ],
  actions: [
    { label:'✓ 生成验收报告，进入拍板', primary:true, kind:'normal', next:'quality',
      preMessages:[
        { role:'user', text:'生成验收报告' },
        { role:'ai', text:'验收报告已生成。最终品质与调性请你拍板——我只做规范自检，品质终审在人。' },
      ] },
    { label:'先改进待改进项', primary:false, next:null,
      reply:[ { role:'ai', text:'好的，我已标注待改进项。你可以回制作阶段改完特效再来复检。' } ] },
  ],
},

/* ---- ④·4.2 品质拍板（卡点③） ---- */
{
  id: 'quality', stage: 4, title: '品质拍板',
  subtitle: 'AI 出复盘材料与前置判断，人做最终品质调性判断（核心人工卡点③）',
  inputHint: '对品质或调性结论有异议…',
  messages: [
    { role:'ai', text:'综合验收自检与差异化比对，前置判断如下：', card:{ type:'qualityVerdict' } },
    { role:'ai', text:'复盘材料已整理：', card:{ type:'retrospect' } },
    { role:'ai', text:'前置判断是「达标」，但最终品质与调性由你拍板——差异化是硬性评审维度，我不替你定。' },
  ],
  products: buildProducts(SKIN_PRODUCTS, 5),
  todos: [
    { text:'查看前置品质判断', done:false },
    { text:'查看差异化比对（与现有皮肤像不像）', done:false },
    { text:'点击「判定品质达标并归档」', done:false },
  ],
  aiFallback: [
    '前置判断基于验收自检 + 差异化比对 + 多维度评分。',
    '若判断不达标，可转人工终审或返工重做。',
  ],
  actions: [
    { label:'✓ 判定品质达标并归档', primary:true, kind:'checkpoint', next:'degrade',
      preMessages:[
        { role:'user', text:'判定品质达标，归档' },
        { role:'ai', text:'已归档。本次「李白·凤求凰」制作验收闭环。上线后如出现退化，可在退化修复流程处理。' },
      ] },
    { label:'需返工重做', primary:false, next:null,
      reply:[ { role:'ai', text:'好的，我已标注返工项。你回对应阶段（前策/设计/制作）调整后再走验收。' } ] },
    { label:'转人工终审', primary:false, next:null,
      reply:[ { role:'ai', text:'好的，已汇总材料包转交品质终审。我的前置判断供参考。' } ] },
  ],
},

/* ---- ⑤·5.1 退化分析 ---- */
{
  id: 'degrade', stage: 5, title: '退化分析',
  subtitle: '上线后表现退化，AI 分析原因、定位配置、给修复方案',
  inputHint: '补充退化现象或复现条件…',
  messages: [
    { role:'user', text:'凤求凰上线后玩家反馈大招特效变糊了，帮忙分析下退化' },
    { role:'ai', text:'已对比上线前后版本，定位到退化原因：', card:{ type:'degradeAnalysis' } },
    { role:'ai', text:'这是改动前后对照：', card:{ type:'degradeDiff' } },
    { role:'ai', text:'修复方案已给出。应用后人验收即可提交。' },
  ],
  products: buildProducts(SKIN_PRODUCTS, 6, arr => { arr[5].isNew = true; }),
  todos: [
    { text:'查看退化原因与定位配置', done:false },
    { text:'查看改动前后对照', done:false },
    { text:'点击「应用修复方案」', done:false },
  ],
  aiFallback: [
    '退化原因是大招特效某帧透明度参数在上次热更时被覆盖。',
    '修复方案是恢复该参数到上线版本值，已附改动前后对照。',
  ],
  actions: [
    { label:'✓ 应用修复方案', primary:true, kind:'normal', next:'fixverify',
      preMessages:[
        { role:'user', text:'应用修复方案' },
        { role:'ai', text:'已应用。请验收修复效果后提交——我不自动提交。' },
      ] },
    { label:'分析别的退化', primary:false, next:null,
      reply:[ { role:'ai', text:'好的，告诉我新的退化现象（哪个特效/动作/语音），我重新定位。' } ] },
  ],
},

/* ---- ⑤·5.2 退化修复提交 ---- */
{
  id: 'fixverify', stage: 5, title: '退化修复提交',
  subtitle: '人验收修复效果后手动提交（退化卡点）',
  inputHint: '对修复效果有反馈…',
  messages: [
    { role:'ai', text:'修复已应用并复测，对照如下：', card:{ type:'fixResult' } },
    { role:'ai', text:'退化表现已恢复至上线版本水平。请验收后提交。' },
  ],
  products: buildProducts(SKIN_PRODUCTS, 6),
  todos: [
    { text:'核对修复前后对照', done:false },
    { text:'确认退化已恢复', done:false },
    { text:'点击「验收修复并提交」', done:false },
  ],
  aiFallback: [
    '修复复测通过，大招特效已恢复清晰。',
    '提交合并由你手动完成，归档后本次退化修复闭环。',
  ],
  actions: [
    { label:'✓ 验收修复并提交', primary:true, kind:'checkpoint', next:null, finish:true,
      preMessages:[
        { role:'user', text:'验收通过，提交修复' },
        { role:'ai', text:'已提交归档。本次「李白·凤求凰·特效退化」修复闭环。退化修复模式已沉淀供后续参考。' },
      ] },
    { label:'打回重修', primary:false, next:null,
      reply:[ { role:'ai', text:'好的，告诉我修复哪里没达标，我重新给方案。' } ] },
  ],
},

/* ============ 单点工具 3 个 ============ */

/* ---- 单点 · 前策铺量 ---- */
{
  id: 'tool_brief', stage: 0, isTool: true, title: '前策铺量',
  subtitle: '独立工具 · 产物落工作空间，表现层配置/验收自检可复用',
  inputHint: '说清主题与调性，或补充风格要求…',
  messages: [
    { role:'ai', text:'这是「前策铺量」工具。你说主题与调性，我拉近似风格/竞品/场景参考铺量，出前策材料与概念草案。拉完落到工作空间，你可以继续进表现层配置，也可以就到这。' },
    { role:'user', text:'李白·凤求凰，国风仙侠，飘逸剑仙气质' },
    { role:'ai', text:'好，按主题拉了参考并铺了一版前策材料：', card:{ type:'briefCard' } },
    { role:'ai', text:'前策材料已落到任务工作空间。需要的话可继续进表现层配置，或返回首页。' },
  ],
  products: buildProducts(SKIN_PRODUCTS, 1, arr => { arr[0].isNew = true; }),
  todos: [
    { text:'核对主题与调性（李白·凤求凰·国风仙侠）', done:true },
    { text:'查看参考铺量与概念草案', done:false },
    { text:'继续进表现层配置 或 返回首页', done:false },
  ],
  aiFallback: [
    '参考从皮肤 COC 和历史案例库拉，需要换方向告诉我。',
    '工具产物都落工作空间，下次进表现层配置能直接读定稿方向。',
  ],
  actions: [
    { label:'继续进表现层配置 →', primary:true, kind:'normal', next:'tool_make',
      preMessages:[
        { role:'user', text:'继续进表现层配置' },
        { role:'ai', text:'好，我读工作空间里的定稿方向。你可在编辑器选中皮肤对象，我按设计配表现层 Track。' },
      ] },
    { label:'返回助手首页', primary:false, next:null, goHome:true,
      reply:[ { role:'ai', text:'已返回。前策材料留在工作空间，随时可继续。' } ] },
  ],
},

/* ---- 单点 · 表现层配置 ---- */
{
  id: 'tool_make', stage: 0, isTool: true, title: '表现层配置',
  subtitle: '独立工具 · 读工作空间定稿方向，配表现层 Track + 白名单校验',
  inputHint: '对配置或白名单校验有疑问…',
  messages: [
    { role:'ai', text:'这是「表现层配置」工具。我从工作空间读了定稿方向，你在编辑器选中皮肤对象后，我按设计配表现层 Track（逻辑骨架不动）。' },
    { role:'ai', text:'表现层 Track 配好，Diff：', card:{ type:'trackDiff' } },
    { role:'ai', text:'可改字段白名单校验完成，无越界：', card:{ type:'whitelist' } },
    { role:'ai', text:'配置 Diff 已落到工作空间，可被验收自检复用。验收后提交合并由你完成。' },
  ],
  products: buildProducts(SKIN_PRODUCTS, 4, arr => { arr[3].isNew = true; }),
  todos: [
    { text:'选中皮肤对象（编辑器）', done:true },
    { text:'核对表现层 Track Diff', done:false },
    { text:'确认白名单校验无越界', done:false },
  ],
  aiFallback: [
    '只改了表现层 Track，逻辑骨架字段未动，白名单全部通过。',
    'Diff 改动与定稿方向一致，提交合并由你手动完成。',
  ],
  actions: [
    { label:'✓ 验收并提交', primary:true, kind:'checkpoint', next:null, finish:true,
      preMessages:[
        { role:'user', text:'验收通过' },
        { role:'ai', text:'已提交，表现层配置 Diff 落到工作空间。本次单点调用完成。' },
      ] },
    { label:'继续进验收自检 →', primary:false, next:'tool_verify',
      preMessages:[
        { role:'user', text:'继续进验收自检' },
        { role:'ai', text:'好，我读工作空间里的表现层配置，按验收清单逐条自检。' },
      ] },
    { label:'返回助手首页', primary:false, next:null, goHome:true,
      reply:[ { role:'ai', text:'已返回。配置 Diff 留在工作空间。' } ] },
  ],
},

/* ---- 单点 · 验收自检（含自动比对 + 前置判断供拍板） ---- */
{
  id: 'tool_verify', stage: 0, isTool: true, title: '验收自检',
  subtitle: '独立工具 · 读工作空间表现层配置，自检 + 前置判断供拍板',
  inputHint: '对自检项、标准或结论提问…',
  messages: [
    { role:'ai', text:'这是「验收自检」工具。我从工作空间读了表现层配置，按验收清单逐条自检：', card:{ type:'verifyList' } },
    { role:'ai', text:'综合自检与差异化比对，前置品质判断：', card:{ type:'qualityVerdict' } },
    { role:'ai', text:'复盘材料已整理：', card:{ type:'retrospect' } },
    { role:'ai', text:'前置判断「达标」。最终品质与调性由你拍板——差异化是硬性评审维度，我不替你下结论。自检项、差异化维度有异议，下面直接说，我重检。' },
  ],
  products: buildProducts(SKIN_PRODUCTS, 5, arr => { arr[4].isNew = true; }),
  todos: [
    { text:'查看三条红线 / 清晰度 / 手感自检', done:false },
    { text:'查看差异化比对与前置判断', done:false },
    { text:'拍板（判定达标/返工/转终审）', done:false },
  ],
  aiFallback: [
    '三条红线全过；清晰度有 1 项特效遮挡待改进，改法已列。',
    '差异化比对与现有皮肤区分度足够，前置判断达标。',
    '若你判断不达标，可转人工终审或返工重做。',
  ],
  actions: [
    { label:'✓ 判定品质达标并归档', primary:true, kind:'checkpoint', next:null, finish:true,
      preMessages:[
        { role:'user', text:'判定品质达标，归档' },
        { role:'ai', text:'已归档，验收自检报告落到工作空间。本次单点调用完成。' },
      ] },
    { label:'需返工重做', primary:false, next:null,
      reply:[ { role:'ai', text:'好的，我已标注返工项。可回表现层配置调整后再来复检。' } ] },
    { label:'返回助手首页', primary:false, next:null, goHome:true,
      reply:[ { role:'ai', text:'已返回。自检结果留在工作空间。' } ] },
  ],
},

/* ============ 任务工作空间 ============ */

{
  id: 'workspace', stage: 0, isWorkspace: true, title: '任务工作空间',
  subtitle: '本次李白·凤求凰制作全部产物 · 任何工作流可读',
  inputHint: '输入备注或提问…',
  messages: [
    { role:'ai', text:'这是本次「李白·凤求凰」的任务工作空间。所有工作流的产物都落在这里，互相可读、可复用：' },
    { role:'ai', text:'前策材料（前策铺量产物，被表现层配置复用）：', card:{ type:'briefCard' } },
    { role:'ai', text:'设计文档 + 白盒手感卡（设计文档生成产物）：', card:{ type:'designDocs' } },
    { role:'ai', text:'表现层配置 Diff（表现层配置产物，被验收自检复用）：', card:{ type:'trackDiff' } },
    { role:'ai', text:'验收自检报告（验收自检产物）：', card:{ type:'verifyList' } },
    { role:'ai', text:'退化修复方案（退化修复产物）：', card:{ type:'degradeAnalysis' } },
  ],
  products: buildProducts(SKIN_PRODUCTS, 6),
  todos: [
    { text:'任意产物可点开查看详情', done:false },
    { text:'单点重跑某工作流会读这里的上下文', done:true },
  ],
  aiFallback: [
    '工作空间里的产物是结构化的，工作流间靠 schema 传递。',
    '单点重跑「表现层配置」会读已有定稿方向，不重头铺量。',
  ],
  actions: [
    { label:'返回助手首页', primary:false, next:null, goHome:true,
      reply:[ { role:'ai', text:'已返回助手首页。' } ] },
  ],
},

  ],
};
