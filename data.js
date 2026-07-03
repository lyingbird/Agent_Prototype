/* =========================================================================
 *  Agent 助手合集 · 可交互原型 · 数据层（多助手架构）
 *  - HUB：首页助手卡片 + 最近任务
 *  - ASSISTANTS：各助手数据（balance / skin 各自文件填充）
 *  ========================================================================= */

const HUB = {
  agents: [
    { name:'平衡管线助手', desc:'英雄数值平衡调整全流程：拉数据、算方案、配置、验证。', icon:'equalizer', fill:true, tag:'策划', status:'已上线', statusColor:'tertiary', badge:'进行中 2', go:'balance', primary:true },
    { name:'皮肤管线助手', desc:'皮肤前策、设计文档、表现层配置到验收与退化修复的管线提效。', icon:'apparel', fill:true, tag:'策划', status:'内测中', statusColor:'warning', badge:'新', go:'skin' },
    { name:'英雄管线助手', desc:'新英雄从设计、配置到上线迭代的完整陪伴。', icon:'person_play', fill:true, tag:'策划', status:'内测中', statusColor:'warning' },
    { name:'BugFix 助手', desc:'配置类缺陷的定位、修复与验证闭环。', icon:'pest_control', fill:true, tag:'策划', status:'已上线', statusColor:'tertiary' },
    { name:'配置检查助手', desc:'扫描配置规范与逻辑，列出问题并给改法。', icon:'fact_check', fill:false, tag:'通用', status:'规划中', statusColor:'secondary', disabled:true },
  ],
  recentTasks: [
    { name:'小乔·1技能伤害调整', agent:'平衡管线助手', status:'进行中', statusColor:'primary', time:'今天 10:24', assistantId:'balance' },
    { name:'李白·凤求凰·特效退化排查', agent:'皮肤管线助手', status:'待确认', statusColor:'warning', time:'今天 09:15', assistantId:'skin' },
    { name:'貂蝉·大招CD调整', agent:'平衡管线助手', status:'已上线', statusColor:'tertiary', time:'昨天 16:45', assistantId:'balance' },
    { name:'暗信·被动特效', agent:'BugFix助手', status:'已修复', statusColor:'secondary', time:'06-19 14:12' },
  ],
};

const ASSISTANTS = {};

/* 工具：按 litCount 生成产物状态 */
function buildProducts(products, litCount, extra) {
  const arr = products.map((p, i) => ({ ...p, lit: i < litCount, isNew: false }));
  if (extra) extra(arr);
  return arr;
}
