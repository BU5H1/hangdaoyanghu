import { modules, groups } from './modules'

const GROUP_ICONS = {
  '航标管理': 'Aim',
  '工作船舶管理': 'Compass',
  '航标遥控遥测': 'Odometer',
  '船舶智能机务管理': 'Ship',
  '养护物资管理': 'Box',
  '养护计划管理': 'Document',
  '专项养护管理': 'OfficeBuilding',
  '例行养护管理': 'Files',
  '航道养护尺度管理': 'ScaleToOriginal',
  '航道养护尺度预警管理': 'BellFilled',
  '养护尺度动态发布': 'Promotion',
  '养护技术核查': 'Stamp',
  '应急抢通': 'FirstAidKit',
  '养护知识库': 'Reading',
  '统计分析': 'TrendCharts',
  '监测站点管理': 'Monitor',
  '系统': 'Setting'
}

const EXTRA = {
  '船舶智能机务管理': [
    { title: '安全检查台账', path: '/mro_safety_ledger' }
  ],
  '养护专题图': [
    { title: '养护尺度专题图', path: '/thematic/scale' },
    { title: '专项养护项目专题图', path: '/thematic/project' },
    { title: '养护巡查专题图', path: '/thematic/patrol' },
    { title: '航标专题图', path: '/thematic/beacon' },
    { title: '养护计划申报专题图', path: '/thematic/plan' }
  ]
}

const HIDDEN = ['plan_project_lib_item', 'spec_project_node', 'spec_project_month',
  'routine_month', 'patrol_record', 'patrol_track', 'scale_plan_detail', 'em_spare_record',
  'hb_terminal',
  // 安全检查模板 / 单 / 项 已并入「安全检查台账」（/mro_safety_ledger），侧栏不再单独出现
  'mro_check_tpl', 'mro_safety_check', 'mro_safety_check_item',
  // 发放出库改成手写页面（路由 mat_outbound），模块原名「物资出库单」不再单独出现
  'mat_outbound',
  // 领用申请与审核改为手写页面（路由 mat_requisition），模块原名「物资领用申请」不再单独出现
  'mat_requisition',
  // 「船舶智能机务管理」下原通用 CRUD 页（机务总览 / 船舶设备档案 / 故障记录 / 维保项目配置 / 能耗标杆）
  // 已由定制页取代，侧栏不再出现（路由保留，直接访问仍可打开）
  'mro_device', 'mro_fault', 'mro_maint_item', 'mro_energy_benchmark']

// 已从侧栏整体下线的业务分组（连同其子页面与路由一起移除）。
// 「基础数据管理」整组（航道 / 锚地 / 规程 / 服务区 / 船闸 / 信号 / 养护记录）已于 2026-12-01 下线；
// 同日再次整组下线：养护计划管理 / 专项养护管理 / 例行养护管理 / 航道养护尺度管理 /
// 养护技术核查 / 应急抢通 / 养护知识库 / 统计分析（连同其子页面与路由）。
// 其下 biz_beacon / biz_vessel 已分别迁入航标管理与工作船舶管理。
// 「航标遥控遥测」的 5 个模块仍留在 modules.js（生成器产物，不手改），
// 这里按分组名过滤掉，路由侧同步过滤，避免菜单与路由不一致。
const REMOVED_GROUPS = ['基础数据管理', '航标遥控遥测', '养护计划管理', '专项养护管理', '例行养护管理',
  '航道养护尺度管理', '养护技术核查', '应急抢通', '养护知识库', '统计分析']

// 侧栏标题覆盖：modules.js 是生成器产物（cn 仍为「挖泥作业统计」），
// 业务已于 2026-11-30 改名为「挖泥船作业效率分析」，只在菜单层覆盖。
// 「物资品规档案」同步改名为「物资器材台账」（页面已改为定制台账页 /mat_material）。
const TITLE_OVERRIDE = {
  mro_dredge_efficiency: '挖泥船作业效率分析',
  mat_material: '物资器材台账',
  // 业务已于 2026-11-30 将「技术状态评估」改为「船舶技术状态评估」，同样只在菜单层覆盖
  mro_tech_status_eval: '船舶技术状态评估',
  // 业务将「维保保养计划」改为「维保计划优化」（原通用 CRUD 页已换成定制页）
  mro_maint_plan: '维保计划优化',
  // 业务将「机务全生命周期」改为「船舶机务生命周期台账」（原通用 CRUD 页已换成定制页）
  mro_lifecycle: '船舶机务生命周期台账',
  // 业务将「船舶能耗记录」改为「船舶能耗分析与对标」（原通用 CRUD 页已换成定制页）
  mro_energy: '船舶能耗分析与对标',
  // 业务将「维修技改建议」改为「维修技改预测分析」（原通用 CRUD 页已换成定制页）
  mro_repair_forecast: '维修技改预测分析'
}

const SUB_ORDER = {
  // 船舶智能机务管理：不再折叠子分组；隐患知识库 / 安全检查台账 / 挖泥船作业效率分析 / 船舶技术状态评估排前四位
  '船舶智能机务管理': [
    '/mro_hazard_kb', '/mro_safety_ledger', '/mro_dredge_efficiency', '/mro_tech_status_eval', '/mro_maint_plan',
    '/mro_spare_part_forecast', '/mro_lifecycle', '/mro_energy', '/mro_repair_forecast'
  ]
}

// 整组只保留一个页面：其余子页面（分类/批次/库存/采购/领用/出库/核销/盘点/预测/异常/成本/预警）
// 已随 5.2.1.5 精简下线；模块仍留在 modules.js（生成器产物），这里按路径白名单过滤，
// 路由侧同步过滤，菜单与路由保持一致。
const GROUP_ONLY_PATHS = {
  '养护物资管理': ['/mat_material', '/mat_query', '/mat_purchase', '/mat_outbound', '/mat_requisition', '/mat_forecast', '/mat_anomaly', '/mat_lifecycle', '/mat_writeoff']
}

// 模块之外的手写页面：排在 own 之后（台账保持在最上面）
const EXTRA_AFTER = {
  '养护物资管理': [
    { title: '物资查询统计', path: '/mat_query' },
    { title: '采购申请审批', path: '/mat_purchase' },
    { title: '发放出库', path: '/mat_outbound' },
    { title: '领用申请与审核', path: '/mat_requisition' },
    { title: '物资需求预测', path: '/mat_forecast' },
    { title: '异常领用核查', path: '/mat_anomaly' },
    { title: '生命周期与成本', path: '/mat_lifecycle' },
    { title: '消耗核查', path: '/mat_writeoff' }
  ]
}

// 原「养护计划管理」二级折叠（专项养护计划 / 例行养护计划）随该分组下线，NEST 暂空。
const NEST = {}

function nestChildren(group, children) {
  const defs = NEST[group]
  if (!defs) return children
  const owner = {}
  defs.forEach((d) => d.paths.forEach((path) => { owner[path] = d.title }))
  const placed = {}
  const out = []
  children.forEach((c) => {
    const title = owner[c.path]
    if (!title) { out.push(c); return }
    if (placed[title]) return
    placed[title] = true
    const def = defs.find((d) => d.title === title)
    const sub = def.paths.map((path) => children.find((x) => x.path === path)).filter(Boolean)
    out.push({ title: title, folder: true, children: sub })
  })
  return out
}

function sortChildren(group, children) {
  const order = SUB_ORDER[group]
  if (!order) return children
  const rank = (p) => {
    const i = order.indexOf(p)
    return i < 0 ? order.length : i
  }
  return children
    .map((c, i) => ({ c, i }))
    .sort((a, b) => rank(a.c.path) - rank(b.c.path) || a.i - b.i)
    .map((x) => x.c)
}

// 航标管理：由原「航标基础信息」页签（航标信息 / 终端设备 / 绑定配置 / 预警处置 /
// 养护作业 / 航标更换）与地图页拆分而来的一级菜单。
// 航标信息（/biz_beacon）从基础数据管理迁入；子项顺序即侧栏顺序。
// 原「航标一张图」已改名为「台账地图联动」，并下移到「航标信息」之后。
const BEACON_GROUP = '航标管理'
const BEACON_CHILDREN = [
  { title: '航标信息', path: '/biz_beacon' },
  { title: '台账地图联动', path: '/onemap' },
  { title: '终端设备', path: '/terminal-devices' },
  { title: '绑定配置', path: '/terminal-bindings' },
  { title: '运行监测', path: '/terminal-monitor' },
  { title: '预警处置', path: '/beacon-warnings' },
  { title: '养护作业', path: '/maintenance' },
  { title: '航标更换', path: '/replacements' }
]

// 工作船舶管理：船舶功能相关页面从「基础数据管理」迁出的一级菜单。
// 「船舶实时状态 / 船舶轨迹 / 船舶定位终端 / 电子围栏 / 围栏告警」页面已下线，
// 定位、轨迹与围栏能力统一并入「实时动态与围栏」；该页下移到「工作船舶查询统计」之后。
const SHIP_GROUP = '工作船舶管理'
const SHIP_CHILDREN = [
  { title: '船舶档案', path: '/biz_vessel' },
  { title: '工作船舶查询统计', path: '/vessel-query-stats' },
  { title: '实时动态与围栏', path: '/vessel-map' }
]
const SHIP_KEYS = SHIP_CHILDREN.map((c) => c.path.slice(1))

const baseGroups = groups
  .filter((group) => group !== BEACON_GROUP && REMOVED_GROUPS.indexOf(group) < 0)
  .map((group) => {
    const only = GROUP_ONLY_PATHS[group]
    const allow = (path) => !only || only.indexOf(path) >= 0
    const own = modules
      // biz_beacon 已迁入航标管理，基础数据管理里不再重复出现
      .filter((m) => m.group === group && HIDDEN.indexOf(m.key) < 0 && m.key !== 'biz_beacon' && SHIP_KEYS.indexOf(m.key) < 0)
      .map((m) => ({ title: TITLE_OVERRIDE[m.key] || m.cn, path: '/' + m.key, key: m.key }))
      .filter((c) => allow(c.path))
    const extras = (EXTRA[group] || []).filter((c) => allow(c.path))
    const after = (EXTRA_AFTER[group] || []).filter((c) => allow(c.path))
    const children = nestChildren(group, sortChildren(group, extras.concat(own).concat(after)))
    return { title: group, icon: GROUP_ICONS[group] || 'Menu', children }
  })
  .filter((g) => g.children.length)

// 「基础数据管理」整组下线后，航标管理与工作船舶管理固定占据侧栏最前两位。
baseGroups.unshift({
  title: BEACON_GROUP,
  icon: GROUP_ICONS[BEACON_GROUP] || 'Menu',
  children: BEACON_CHILDREN
})
baseGroups.splice(1, 0, {
  title: SHIP_GROUP,
  icon: GROUP_ICONS[SHIP_GROUP] || 'Menu',
  children: SHIP_CHILDREN
})

// 监测站点管理：5.2.1.4 新增的一级菜单（六类监测站点的档案、地图监控、历史资料、异常告警，
// 以及数据断线补录的缺口工作台与修复工作区）。页内二级页签由 StationManageView 承载。
const STATION_GROUP = '监测站点管理'
const STATION_CHILDREN = [
  { title: '监测站点管理', path: '/station-manage' },
  { title: '监测数据断线补录', path: '/station-gap' }
]
// 2026-12-01 起「监测站点管理」上移到「船舶智能机务管理」之后。
const stationAnchor = baseGroups.findIndex((g) => g.title === '船舶智能机务管理')
baseGroups.splice(stationAnchor < 0 ? baseGroups.length : stationAnchor + 1, 0, {
  title: STATION_GROUP,
  icon: GROUP_ICONS[STATION_GROUP] || 'Monitor',
  children: STATION_CHILDREN
})

// 航道养护计划尺度管理：5.2.1.7 新增的一级菜单（计划编制 → 审批调整 → 任务编制 → 排班 →
// 指派执行 → 汇总冲突 → 工程进度）。各页自带三级面包屑，路由 meta.ownCrumb=true。
const CHANNEL_PLAN_GROUP = '航道养护计划尺度管理'
const CHANNEL_PLAN_CHILDREN = [
  { title: '养护计划编制', path: '/channel-plan/compile' },
  { title: '计划审批与调整', path: '/channel-plan/approval' },
  { title: '生产任务编制', path: '/channel-plan/task' },
  { title: '人员船舶排班', path: '/channel-plan/shift' },
  { title: '任务指派与执行', path: '/channel-plan/assign' },
  { title: '计划汇总与冲突', path: '/channel-plan/summary' },
  { title: '养护工程进度', path: '/channel-plan/progress' }
]
const channelPlanAnchor = baseGroups.findIndex((g) => g.title === STATION_GROUP)
baseGroups.splice(channelPlanAnchor < 0 ? baseGroups.length : channelPlanAnchor + 1, 0, {
  title: CHANNEL_PLAN_GROUP,
  icon: GROUP_ICONS[CHANNEL_PLAN_GROUP] || 'Calendar',
  children: CHANNEL_PLAN_CHILDREN
})

// 航道养护尺度预警管理：5.2.1.6 新增的一级菜单；原「航道养护尺度管理」下线后，尺度业务由这一组承接。
// 六个页面分别对应尺度台账、探测成果核查、预警监控、保证率统计、联动处置与阈值配置。
const SCALE_WARN_GROUP = '航道养护尺度预警管理'
const SCALE_WARN_CHILDREN = [
  { title: '航道基础属性库', path: '/scale/base' },
  { title: '尺度探测成果', path: '/scale/survey' },
  { title: '尺度预警监控', path: '/scale/alarm' },
  { title: '保证率统计和排名', path: '/scale/guarantee' },
  { title: '预警联动处置', path: '/scale/disposal' },
  { title: '预警阈值配置', path: '/scale/threshold' }
]
const scaleWarnAnchor = baseGroups.findIndex((g) => g.title === '养护物资管理')
baseGroups.splice(scaleWarnAnchor < 0 ? baseGroups.length : scaleWarnAnchor + 1, 0, {
  title: SCALE_WARN_GROUP,
  icon: GROUP_ICONS[SCALE_WARN_GROUP] || 'BellFilled',
  children: SCALE_WARN_CHILDREN
})

// 航道养护巡查信息管理：5.2.1.8 新增的一级菜单，位于「航道养护尺度管理」之后。
// 八个页面覆盖巡查设备档案、计划编制、现场记录、异常处置、成果归档、报告生成、多期对比与问题库。
const PATROL_GROUP = '航道养护巡查信息管理'
const PATROL_CHILDREN = [
  { title: '巡查设备管理', path: '/patrol/device' },
  { title: '航道养护巡查计划编制台账', path: '/patrol/plan' },
  { title: '航道现场巡查记录登记台账', path: '/patrol/record' },
  { title: '巡查异常发现自动关联处置流程', path: '/patrol/event' },
  { title: '航道巡查成果资料归档台账', path: '/patrol/archive' },
  { title: '巡查报告自动生成', path: '/patrol/report' },
  { title: '多期巡查对比分析', path: '/patrol/compare' },
  { title: '巡查问题库建设', path: '/patrol/library' }
]
// 养护尺度动态发布：5.2.2.2 新增的一级菜单，承接「航道养护尺度预警管理」之后的尺度发布链路。
// 三个页面分别对应数据发布管理、渠道发布执行、与数字底座对接，均自带三级面包屑（meta.ownCrumb=true）。
const PUBLISH_GROUP = '养护尺度动态发布'
const PUBLISH_CHILDREN = [
  { title: '养护尺度数据发布管理', path: '/publish/manage' },
  { title: '养护尺度数据发布', path: '/publish/release' },
  { title: '与数字底座对接', path: '/publish/digital-base' }
]
const publishAnchor = baseGroups.findIndex((g) => g.title === SCALE_WARN_GROUP)
baseGroups.splice(publishAnchor < 0 ? baseGroups.length : publishAnchor + 1, 0, {
  title: PUBLISH_GROUP,
  icon: GROUP_ICONS[PUBLISH_GROUP] || 'Promotion',
  children: PUBLISH_CHILDREN
})

const patrolAnchor = baseGroups.findIndex((g) => g.title === '航道养护尺度管理')
baseGroups.splice(patrolAnchor < 0 ? baseGroups.length : patrolAnchor + 1, 0, {
  title: PATROL_GROUP,
  icon: GROUP_ICONS[PATROL_GROUP] || 'DocumentChecked',
  children: PATROL_CHILDREN
})

// 航道智能巡查移动端：5.2.1.9 新增的一级菜单，挂在「航道养护巡查信息管理」之后。
// 移动端 11 屏（任务收件箱/现场巡查/事件上报/分类结果/任务详情/附近设施/路径规划/
// 作业窗口/通知中心/同步中心/语音录入）合并为一个演示页，手机机身框内切换。
const PATROL_MOBILE_GROUP = '航道智能巡查移动端'
const PATROL_MOBILE_CHILDREN = [
  { title: '移动端 H5 巡查端', path: '/patrol-mobile' }
]
const patrolMobileAnchor = baseGroups.findIndex((g) => g.title === PATROL_GROUP)
baseGroups.splice(patrolMobileAnchor < 0 ? baseGroups.length : patrolMobileAnchor + 1, 0, {
  title: PATROL_MOBILE_GROUP,
  icon: GROUP_ICONS[PATROL_MOBILE_GROUP] || 'Cellphone',
  children: PATROL_MOBILE_CHILDREN
})

// 业务报表与统计分析管理：5.2.1.10 新增的一级菜单，位于「航道养护巡查信息管理」之后。
// 12 个报表页共用报表壳（过滤 + 版次条 + 指标卡/图表/明细 + 钻取抽屉），路由 meta.ownCrumb=true。
const REPORT_GROUP = '业务报表与统计分析管理'
const REPORT_CHILDREN = [
  { title: '生产计划报表', path: '/report/production-plan' },
  { title: '计划编制建议', path: '/report/plan-advice' },
  { title: '计划执行统计', path: '/report/plan-execution' },
  { title: '航标运行状态', path: '/report/beacon-status' },
  { title: '航标静态信息', path: '/report/beacon-static' },
  { title: '航标异动变更', path: '/report/beacon-change' },
  { title: '航标器材使用', path: '/report/equipment-usage' },
  { title: '遥测终端在线状态', path: '/report/terminal-online' },
  { title: '水文气象时序', path: '/report/hydro-met' },
  { title: '船舶运营绩效', path: '/report/vessel-performance' },
  { title: '异常指标解读', path: '/report/anomaly' },
  { title: '养护计划执行考评', path: '/report/plan-evaluation' }
]
baseGroups.push({
  title: REPORT_GROUP,
  icon: GROUP_ICONS[REPORT_GROUP] || 'TrendCharts',
  children: REPORT_CHILDREN
})

// 5.2.2.1 综合信息可视化展示：新增一级菜单「航道养护尺度动态发布」，
// 二级分组「综合信息可视化展示」下平铺 4 个页面；面包屑三段式（分组 › 子分组 › 功能名）
// 由 AppLayout 按 meta.group / meta.parent / meta.title 生成，不用 ownCrumb。
const VISUAL_GROUP = '航道养护尺度动态发布'
const VISUAL_CHILDREN = [
  { title: '综合信息地图展示', path: '/visual/map' },
  { title: '航道动态信息综合展示', path: '/visual/dynamic' },
  { title: '航道养护信息综合展示', path: '/visual/maintenance' },
  { title: '航道地理空间信息展示', path: '/visual/spatial' }
]
baseGroups.push({
  title: VISUAL_GROUP,
  icon: GROUP_ICONS[VISUAL_GROUP] || 'DataLine',
  children: [{ title: '综合信息可视化展示', folder: true, children: VISUAL_CHILDREN }]
})

export const menuGroups = baseGroups

export const flatMenu = menuGroups.reduce((acc, g) => acc.concat(g.children.reduce((a, c) => a.concat(c.folder ? c.children : [c]), [])), [])
