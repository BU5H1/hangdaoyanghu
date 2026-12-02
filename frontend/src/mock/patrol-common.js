// 5.2.1.8 航道养护巡查信息管理：八个页面共享的字典、单位、航段、点位与跨页登记簿
// 页面私有的明细（设备档案、计划路线、事件流转等）放在各自的 mock/patrol-*.js 里，
// 这里只保「跨页面要互相引用」的那一层，保证 8 个页面的编号、名称、状态能对得上。
export const SAMPLE_TAG = '示例数据 · 演示环境'

const NOW = new Date()
export const TODAY = new Date(NOW.getFullYear(), NOW.getMonth(), NOW.getDate()).getTime()
export const DAY = 86400000
export const HOUR = 3600000

export function dayOffset(days, hour = 9, minute = 0) {
  const d = new Date(TODAY + days * DAY)
  d.setHours(hour, minute, 0, 0)
  return d.getTime()
}
const pad = (n) => String(n).padStart(2, '0')
export function fmtDate(ts) {
  if (!ts) return '—'
  const d = new Date(ts)
  return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate())
}
export function fmtTime(ts) {
  if (!ts) return '—'
  const d = new Date(ts)
  return pad(d.getHours()) + ':' + pad(d.getMinutes())
}
export function fmtDateTime(ts) {
  if (!ts) return '—'
  return fmtDate(ts) + ' ' + fmtTime(ts)
}
export function fmtMonth(ts) {
  if (!ts) return '—'
  const d = new Date(ts)
  return d.getFullYear() + '-' + pad(d.getMonth() + 1)
}
export function num(v, d = 2) {
  if (v === null || v === undefined || v === '') return '—'
  const n = Number(v)
  if (Number.isNaN(n)) return String(v)
  return n.toFixed(d)
}
// 期限倒计时：返回到期还剩多久 / 已逾期多久
export function dueText(ts) {
  if (!ts) return '—'
  const diff = ts - Date.now()
  const abs = Math.abs(diff)
  const d = Math.floor(abs / DAY)
  const h = Math.floor((abs % DAY) / HOUR)
  const text = d > 0 ? d + ' 天 ' + h + ' 小时' : h > 0 ? h + ' 小时' : Math.floor(abs / 60000) + ' 分钟'
  return diff < 0 ? '逾期 ' + text : '剩 ' + text
}

// ---------------------------------------------------------------- 单位 / 航段 / 点位
export const UNITS = [
  { id: 'U-HK', name: '海口航道站', short: '海口站' },
  { id: 'U-CM', name: '澄迈航道站', short: '澄迈站' },
  { id: 'U-LG', name: '临高航道站', short: '临高站' },
  { id: 'U-DZ', name: '儋州航道站', short: '儋州站' }
]
export const unitById = (id) => UNITS.find((u) => u.id === id)
export const unitName = (id) => (unitById(id) || {}).name || '—'

// 航段：path 为电子航道图上的边界折线（[lat, lng]），点位沿折线按里程排布
export const SEGMENTS = [
  {
    id: 'SG-XH-01', name: '海口秀英航道段', code: 'XH01', unitId: 'U-HK',
    kmStart: 'K0+000', kmEnd: 'K6+420', width: '180 m', maintainDepth: 9.8,
    center: [20.0245, 110.2762],
    path: [[20.0142, 110.2604], [20.0198, 110.2688], [20.0262, 110.2786], [20.0331, 110.2884], [20.0392, 110.2981]]
  },
  {
    id: 'SG-XY-02', name: '海口新港航道段', code: 'XY02', unitId: 'U-HK',
    kmStart: 'K0+000', kmEnd: 'K4+150', width: '150 m', maintainDepth: 8.6,
    center: [20.0481, 110.3128],
    path: [[20.0412, 110.3011], [20.0471, 110.3084], [20.0524, 110.3162], [20.0578, 110.3241]]
  },
  {
    id: 'SG-MC-01', name: '澄迈马村航道段', code: 'MC01', unitId: 'U-CM',
    kmStart: 'K0+000', kmEnd: 'K5+300', width: '200 m', maintainDepth: 11.2,
    center: [19.9588, 110.1487],
    path: [[19.9482, 110.1352], [19.9541, 110.1428], [19.9602, 110.1509], [19.9668, 110.1588]]
  },
  {
    id: 'SG-BH-01', name: '临高博厚航道段', code: 'BH01', unitId: 'U-LG',
    kmStart: 'K0+000', kmEnd: 'K3+600', width: '120 m', maintainDepth: 7.4,
    center: [19.9412, 109.8563],
    path: [[19.9331, 109.8442], [19.9398, 109.8517], [19.9456, 109.8598], [19.9501, 109.8671]]
  },
  {
    id: 'SG-YP-01', name: '儋州洋浦航道段', code: 'YP01', unitId: 'U-DZ',
    kmStart: 'K0+000', kmEnd: 'K7+800', width: '250 m', maintainDepth: 13.5,
    center: [19.7215, 109.2058],
    path: [[19.7102, 109.1901], [19.7176, 109.1988], [19.7248, 109.2071], [19.7321, 109.2156]]
  }
]
export const segmentById = (id) => SEGMENTS.find((s) => s.id === id)
export const segName = (id) => (segmentById(id) || {}).name || '—'
export const segShort = (id) => {
  const s = segmentById(id)
  return s ? s.name.replace('航道段', '') : '—'
}

// 巡查对象（航段内的具体对象，供检查项、事件定位引用）
export const OBJECTS = [
  { id: 'OB-01', segId: 'SG-XH-01', name: '秀英港 1 号灯浮', mile: 'K1+200', type: '航标' },
  { id: 'OB-02', segId: 'SG-XH-01', name: '秀英航道 K2+400 断面', mile: 'K2+400', type: '断面' },
  { id: 'OB-03', segId: 'SG-XH-01', name: '秀英航道 K4+600 浅点带', mile: 'K4+600', type: '浅点' },
  { id: 'OB-04', segId: 'SG-XY-02', name: '新港航道 K0+900 左缘标', mile: 'K0+900', type: '航标' },
  { id: 'OB-05', segId: 'SG-XY-02', name: '新港航道 K2+800 断面', mile: 'K2+800', type: '断面' },
  { id: 'OB-06', segId: 'SG-MC-01', name: '马村港池口门', mile: 'K1+500', type: '设施' },
  { id: 'OB-07', segId: 'SG-MC-01', name: '马村航道 K3+200 断面', mile: 'K3+200', type: '断面' },
  { id: 'OB-08', segId: 'SG-BH-01', name: '博厚航道 K1+800 碍航物', mile: 'K1+800', type: '碍航物' },
  { id: 'OB-09', segId: 'SG-YP-01', name: '洋浦航道 K5+000 断面', mile: 'K5+000', type: '断面' },
  { id: 'OB-10', segId: 'SG-YP-01', name: '洋浦 3 号灯浮', mile: 'K6+300', type: '航标' }
]
export const objectById = (id) => OBJECTS.find((o) => o.id === id)

// ---------------------------------------------------------------- 字典
// tone 取 Element Plus 的 tag type：primary / success / warning / danger / info
export const DICTS = {
  deviceType: {
    label: '设备类型',
    options: [
      { value: 'uav', label: '无人机', tone: 'primary' },
      { value: 'usv', label: '无人船', tone: 'success' },
      { value: 'ship', label: '测量船', tone: 'warning' },
      { value: 'terminal', label: '巡检终端', tone: 'info' },
      { value: 'monitor', label: '监测设备', tone: 'danger' }
    ]
  },
  commStatus: {
    label: '通信状态',
    options: [
      { value: 'online', label: '正常上报', tone: 'success' },
      { value: 'never', label: '尚未接入', tone: 'info' },
      { value: 'stale', label: '数据过期', tone: 'danger' }
    ]
  },
  deviceStatus: {
    label: '维护状态',
    options: [
      { value: 'inUse', label: '在用', tone: 'success' },
      { value: 'maintaining', label: '维护中', tone: 'warning' },
      { value: 'stopped', label: '停用', tone: 'info' }
    ]
  },
  planKind: { label: '计划类型', options: [{ value: 'once', label: '单次', tone: 'info' }, { value: 'cycle', label: '周期', tone: 'primary' }] },
  frequency: {
    label: '频次',
    options: [
      { value: 'daily', label: '每日', tone: 'danger' },
      { value: 'weekly', label: '每周', tone: 'warning' },
      { value: 'biweekly', label: '每两周', tone: 'primary' },
      { value: 'monthly', label: '每月', tone: 'success' },
      { value: 'quarterly', label: '每季', tone: 'info' },
      { value: 'once', label: '单次', tone: 'info' }
    ]
  },
  planStatus: {
    label: '计划状态',
    options: [
      { value: 'draft', label: '草稿', tone: 'info' },
      { value: 'active', label: '执行中', tone: 'success' },
      { value: 'changed', label: '已变更', tone: 'warning' },
      { value: 'paused', label: '已暂停', tone: 'warning' },
      { value: 'expired', label: '已到期', tone: 'info' }
    ]
  },
  taskStatus: {
    label: '任务状态',
    options: [
      { value: 'draft', label: '草稿', tone: 'info' },
      { value: 'issued', label: '已下达', tone: 'primary' },
      { value: 'signed', label: '已签收', tone: 'warning' },
      { value: 'done', label: '已完成', tone: 'success' }
    ]
  },
  syncStatus: {
    label: '同步状态',
    options: [
      { value: 'synced', label: '已同步', tone: 'success' },
      { value: 'partial', label: '部分同步', tone: 'warning' },
      { value: 'weak', label: '弱网缺项', tone: 'danger' }
    ]
  },
  checkStatus: {
    label: '核查状态',
    options: [
      { value: 'toCheck', label: '待核查', tone: 'warning' },
      { value: 'supplemented', label: '已补正', tone: 'primary' },
      { value: 'archived', label: '已确认归档', tone: 'success' }
    ]
  },
  eventStatus: {
    label: '事件状态',
    options: [
      { value: 'toAssign', label: '待分派', tone: 'danger' },
      { value: 'toAccept', label: '待接收', tone: 'warning' },
      { value: 'processing', label: '处置中', tone: 'primary' },
      { value: 'toReview', label: '待复核', tone: 'warning' },
      { value: 'closed', label: '已销号', tone: 'success' }
    ]
  },
  level: {
    label: '等级',
    options: [
      { value: 'minor', label: '一般', tone: 'info' },
      { value: 'serious', label: '较重', tone: 'warning' },
      { value: 'severe', label: '严重', tone: 'danger' }
    ]
  },
  achType: {
    label: '成果类型',
    options: [
      { value: 'aerial', label: '航拍影像', tone: 'primary' },
      { value: 'photo', label: '现场照片', tone: 'info' },
      { value: 'depth', label: '水深成果', tone: 'success' },
      { value: 'section', label: '断面成果', tone: 'warning' },
      { value: 'terrain', label: '水下地形', tone: 'danger' },
      { value: 'flow', label: '流速流量', tone: 'info' },
      { value: 'beacon', label: '航标状态', tone: 'primary' }
    ]
  },
  quality: {
    label: '质量状态',
    options: [
      { value: 'pass', label: '质检合格', tone: 'success' },
      { value: 'pending', label: '待质检', tone: 'warning' },
      { value: 'fail', label: '质检不通过', tone: 'danger' }
    ]
  },
  archiveStatus: {
    label: '归档状态',
    options: [
      { value: 'received', label: '已接收', tone: 'info' },
      { value: 'toMeta', label: '待补元数据', tone: 'danger' },
      { value: 'checked', label: '已质检', tone: 'warning' },
      { value: 'archived', label: '已归档', tone: 'success' }
    ]
  },
  reportStatus: {
    label: '报告状态',
    options: [
      { value: 'draft', label: '草稿', tone: 'info' },
      { value: 'generated', label: '已生成', tone: 'primary' },
      { value: 'sealed', label: '已盖章', tone: 'warning' },
      { value: 'submitted', label: '已报送', tone: 'success' }
    ]
  },
  standardStatus: {
    label: '标准状态',
    options: [
      { value: 'draft', label: '草稿', tone: 'info' },
      { value: 'submitted', label: '待发布', tone: 'warning' },
      { value: 'published', label: '已发布', tone: 'success' },
      { value: 'stopped', label: '已停用', tone: 'info' }
    ]
  },
  comparable: {
    label: '可比性结论',
    options: [
      { value: 'ok', label: '可比', tone: 'success' },
      { value: 'part', label: '部分可比', tone: 'warning' },
      { value: 'no', label: '不可比', tone: 'danger' }
    ]
  }
}
export function dictOptions(key) {
  return (DICTS[key] || { options: [] }).options
}
export function dictLabel(key, value) {
  const hit = dictOptions(key).find((o) => o.value === value)
  return hit ? hit.label : value || '—'
}
export function dictTone(key, value) {
  const hit = dictOptions(key).find((o) => o.value === value)
  return hit ? hit.tone : 'info'
}

// ---------------------------------------------------------------- 角色与权限
// 规格 1.3：按钮按岗位显示；无权时置灰并提示所需岗位（数据不隐藏）。
export const ROLES = [
  { value: 'deviceAdmin', label: '设备管理员', perms: ['device.edit', 'device.maint', 'device.stop'] },
  { value: 'planAdmin', label: '计划管理员', perms: ['plan.edit', 'plan.publish', 'plan.change'] },
  { value: 'fieldLead', label: '外业负责人', perms: ['task.dispatch', 'task.adjust', 'record.reassign'] },
  { value: 'fieldPatrol', label: '外业巡查人员', perms: ['record.fill', 'record.upload', 'record.sync'] },
  { value: 'patrolAdmin', label: '巡查管理人员', perms: ['plan.view', 'record.verify', 'record.supplement', 'task.adjust'] },
  { value: 'dispatchReview', label: '派单复核岗', perms: ['event.dispatch', 'event.reassign', 'event.review', 'event.close'] },
  { value: 'archiveAdmin', label: '成果管理员', perms: ['archive.upload', 'archive.meta', 'archive.confirm'] },
  { value: 'reportEditor', label: '报告编制岗', perms: ['report.generate', 'report.edit', 'report.export'] },
  { value: 'reportReview', label: '报告审核岗', perms: ['report.review'] },
  { value: 'reportSeal', label: '用章管理岗', perms: ['report.seal'] },
  { value: 'reportSubmit', label: '报送岗', perms: ['report.submit'] },
  { value: 'analyst', label: '技术分析人员', perms: ['compare.run', 'compare.save', 'compare.export'] },
  { value: 'bizAdmin', label: '业务管理员', perms: ['*'] }
]
export const roleByValue = (v) => ROLES.find((r) => r.value === v) || ROLES[0]
// 当前岗位是否有该权限；业务管理员通吃
export function hasPerm(role, perm) {
  const r = roleByValue(role)
  return r.perms.indexOf('*') >= 0 || r.perms.indexOf(perm) >= 0
}
// 无权时给用户的提示：说明需要什么岗位
export const PERM_HINT = {
  'device.edit': '设备管理员',
  'device.maint': '设备管理员',
  'device.stop': '设备管理员',
  'plan.edit': '计划管理员',
  'plan.publish': '计划管理员',
  'plan.change': '计划管理员',
  'task.dispatch': '外业负责人',
  'task.adjust': '外业负责人 / 巡查管理人员',
  'record.fill': '外业巡查人员',
  'record.upload': '外业巡查人员',
  'record.sync': '外业巡查人员',
  'record.verify': '巡查管理人员',
  'record.supplement': '巡查管理人员',
  'record.reassign': '外业负责人',
  'event.dispatch': '派单复核岗',
  'event.reassign': '派单复核岗',
  'event.review': '派单复核岗',
  'event.close': '派单复核岗',
  'archive.upload': '成果管理员',
  'archive.meta': '成果管理员',
  'archive.confirm': '成果管理员',
  'report.generate': '报告编制岗',
  'report.edit': '报告编制岗',
  'report.export': '报告编制岗',
  'report.review': '报告审核岗',
  'report.seal': '用章管理岗',
  'report.submit': '报送岗',
  'compare.run': '技术分析人员',
  'compare.save': '技术分析人员',
  'compare.export': '技术分析人员'
}

// ---------------------------------------------------------------- 跨页登记簿：设备
export const DEVICE_ROWS = [
  {
    id: 'DV-UAV-01', name: '巡查无人机 01（M350 激光）', type: 'uav', unitId: 'U-HK', segId: 'SG-XH-01',
    mode: 'gateway', serial: 'UAV-HK-350-01', originNo: 'YJ-2024-0117',
    collectTypes: ['aerial', 'photo'], comm: 'online', status: 'inUse',
    lastCollectAt: dayOffset(0, 8, 42), lastReportAt: dayOffset(0, 8, 45),
    occupyTaskId: 'TK-20261201-01', coords: [20.0301, 110.2842],
    monitorItem: '', maintainer: '王海', maintainerAt: dayOffset(-32, 10, 0)
  },
  {
    id: 'DV-UAV-02', name: '巡查无人机 02（M30T 热成像）', type: 'uav', unitId: 'U-HK', segId: 'SG-XY-02',
    mode: 'gateway', serial: 'UAV-HK-30T-02', originNo: 'YJ-2024-0118',
    collectTypes: ['aerial', 'photo'], comm: 'online', status: 'inUse',
    lastCollectAt: dayOffset(-1, 15, 10), lastReportAt: dayOffset(-1, 15, 12),
    occupyTaskId: '', coords: [20.0471, 110.3086],
    monitorItem: '', maintainer: '王海', maintainerAt: dayOffset(-32, 10, 0)
  },
  {
    id: 'DV-USV-01', name: '测量无人船（单波束）', type: 'usv', unitId: 'U-CM', segId: 'SG-MC-01',
    mode: 'gateway', serial: 'USV-CM-01', originNo: 'YJ-2024-0135',
    collectTypes: ['depth', 'section', 'photo'], comm: 'online', status: 'inUse',
    lastCollectAt: dayOffset(-2, 10, 26), lastReportAt: dayOffset(-2, 10, 31),
    occupyTaskId: 'TK-20261128-02', coords: [19.9602, 110.1509],
    monitorItem: '', maintainer: '何川', maintainerAt: dayOffset(-28, 9, 30)
  },
  {
    id: 'DV-SV-01', name: '测量船「海测 01」', type: 'ship', unitId: 'U-HK', segId: 'SG-XH-01',
    mode: 'gateway', serial: 'SV-HC-01', originNo: 'YJ-2023-0088',
    collectTypes: ['depth', 'section', 'terrain', 'flow'], comm: 'online', status: 'inUse',
    lastCollectAt: dayOffset(-3, 14, 5), lastReportAt: dayOffset(-3, 14, 9),
    occupyTaskId: '', coords: [20.0142, 110.2604],
    monitorItem: '', maintainer: '王海', maintainerAt: dayOffset(-40, 10, 0)
  },
  {
    id: 'DV-SV-02', name: '测量船「海测 02」', type: 'ship', unitId: 'U-DZ', segId: 'SG-YP-01',
    mode: 'manual', serial: 'SV-HC-02', originNo: 'YJ-2023-0089',
    collectTypes: ['depth', 'section'], comm: 'stale', status: 'maintaining',
    lastCollectAt: dayOffset(-9, 11, 20), lastReportAt: dayOffset(-9, 11, 24),
    occupyTaskId: '', coords: [19.7176, 109.1988],
    monitorItem: '', maintainer: '周洋', maintainerAt: dayOffset(-22, 16, 0)
  },
  {
    id: 'DV-TM-01', name: '巡检终端 T01（海口站班组）', type: 'terminal', unitId: 'U-HK', segId: 'SG-XH-01',
    mode: 'gateway', serial: 'TM-HK-01', originNo: 'YJ-2025-0201',
    collectTypes: ['photo', 'beacon'], comm: 'online', status: 'inUse',
    lastCollectAt: dayOffset(0, 9, 12), lastReportAt: dayOffset(0, 9, 13),
    occupyTaskId: 'TK-20261201-01', coords: [20.0262, 110.2786],
    monitorItem: '', maintainer: '林岸', maintainerAt: dayOffset(-15, 9, 0)
  },
  {
    id: 'DV-TM-02', name: '巡检终端 T02（澄迈站班组）', type: 'terminal', unitId: 'U-CM', segId: 'SG-MC-01',
    mode: 'gateway', serial: 'TM-CM-02', originNo: 'YJ-2025-0202',
    collectTypes: ['photo'], comm: 'stale', status: 'inUse',
    lastCollectAt: dayOffset(-4, 16, 38), lastReportAt: dayOffset(-4, 16, 40),
    occupyTaskId: '', coords: [19.9541, 110.1428],
    monitorItem: '', maintainer: '何川', maintainerAt: dayOffset(-15, 9, 0)
  },
  {
    id: 'DV-TM-03', name: '巡检终端 T03（临高站备用）', type: 'terminal', unitId: 'U-LG', segId: 'SG-BH-01',
    mode: 'manual', serial: 'TM-LG-03', originNo: '',
    collectTypes: ['photo'], comm: 'never', status: 'stopped',
    lastCollectAt: null, lastReportAt: null,
    occupyTaskId: '', coords: null,
    monitorItem: '', maintainer: '黄海', maintainerAt: dayOffset(-60, 10, 0)
  },
  {
    id: 'DV-MN-01', name: 'K4+600 水下地形监测桩', type: 'monitor', unitId: 'U-HK', segId: 'SG-XH-01',
    mode: 'gateway', serial: 'MN-HK-4600', originNo: 'YJ-2025-0301',
    collectTypes: ['terrain', 'depth'], comm: 'online', status: 'inUse',
    lastCollectAt: dayOffset(0, 6, 0), lastReportAt: dayOffset(0, 6, 4),
    occupyTaskId: '', coords: [20.0331, 110.2884],
    monitorItem: '床面高程、回淤厚度', maintainer: '王海', maintainerAt: dayOffset(-18, 11, 0)
  },
  {
    id: 'DV-MN-02', name: '洋浦港池水位计', type: 'monitor', unitId: 'U-DZ', segId: 'SG-YP-01',
    mode: 'gateway', serial: 'MN-DZ-WL01', originNo: 'YJ-2025-0307',
    collectTypes: ['flow'], comm: 'stale', status: 'maintaining',
    lastCollectAt: dayOffset(-6, 21, 0), lastReportAt: dayOffset(-6, 21, 3),
    occupyTaskId: '', coords: [19.7248, 109.2071],
    monitorItem: '潮位、流速', maintainer: '周洋', maintainerAt: dayOffset(-12, 15, 0)
  }
]
export const deviceById = (id) => DEVICE_ROWS.find((d) => d.id === id)
export const deviceName = (id) => (deviceById(id) || {}).name || '—'

// ---------------------------------------------------------------- 跨页登记簿：计划
export const PLAN_ROWS = [
  {
    id: 'PA-2026-011', name: '秀英航道段 12 月周期巡查', unitId: 'U-HK', segId: 'SG-XH-01',
    kind: 'cycle', frequency: 'weekly', startDate: dayOffset(-24, 0, 0), endDate: dayOffset(6, 23, 59),
    window: '08:30-16:30', objects: 'OB-01,OB-02,OB-03', owner: '林岸',
    deviceIds: ['DV-UAV-01', 'DV-TM-01'], taskCount: 4, status: 'active',
    version: 'V2', routeVersion: 'R2', createdAt: dayOffset(-26, 10, 20), nextRunAt: dayOffset(2, 8, 30)
  },
  {
    id: 'PA-2026-012', name: '新港航道段 12 月周期巡查', unitId: 'U-HK', segId: 'SG-XY-02',
    kind: 'cycle', frequency: 'biweekly', startDate: dayOffset(-18, 0, 0), endDate: dayOffset(12, 23, 59),
    window: '09:00-17:00', objects: 'OB-04,OB-05', owner: '陈曦',
    deviceIds: ['DV-UAV-02'], taskCount: 2, status: 'active',
    version: 'V1', routeVersion: 'R1', createdAt: dayOffset(-20, 14, 0), nextRunAt: dayOffset(4, 9, 0)
  },
  {
    id: 'PA-2026-013', name: '马村航道段 11 月月度巡查', unitId: 'U-CM', segId: 'SG-MC-01',
    kind: 'cycle', frequency: 'monthly', startDate: dayOffset(-40, 0, 0), endDate: dayOffset(-10, 23, 59),
    window: '08:00-16:00', objects: 'OB-06,OB-07', owner: '何川',
    deviceIds: ['DV-USV-01'], taskCount: 2, status: 'expired',
    version: 'V1', routeVersion: 'R1', createdAt: dayOffset(-42, 9, 10), nextRunAt: null
  },
  {
    id: 'PA-2026-014', name: '博厚航道段专项检查（单次）', unitId: 'U-LG', segId: 'SG-BH-01',
    kind: 'once', frequency: 'once', startDate: dayOffset(1, 0, 0), endDate: dayOffset(1, 23, 59),
    window: '09:00-15:00', objects: 'OB-08', owner: '黄海',
    deviceIds: ['DV-TM-03'], taskCount: 0, status: 'draft',
    version: 'V1', routeVersion: 'R1', createdAt: dayOffset(-2, 16, 40), nextRunAt: dayOffset(1, 9, 0)
  },
  {
    id: 'PA-2026-015', name: '洋浦航道段 12 月周期巡查', unitId: 'U-DZ', segId: 'SG-YP-01',
    kind: 'cycle', frequency: 'weekly', startDate: dayOffset(-9, 0, 0), endDate: dayOffset(21, 23, 59),
    window: '07:30-15:30', objects: 'OB-09,OB-10', owner: '周洋',
    deviceIds: ['DV-SV-02'], taskCount: 3, status: 'changed',
    version: 'V3', routeVersion: 'R3', createdAt: dayOffset(-12, 11, 0), nextRunAt: dayOffset(3, 7, 30)
  },
  {
    id: 'PA-2026-016', name: '海口辖区夜间巡查试点', unitId: 'U-HK', segId: 'SG-XH-01',
    kind: 'cycle', frequency: 'monthly', startDate: dayOffset(8, 0, 0), endDate: dayOffset(100, 23, 59),
    window: '19:00-23:00', objects: 'OB-01,OB-02', owner: '陈曦',
    deviceIds: ['DV-UAV-02'], taskCount: 0, status: 'draft',
    version: 'V1', routeVersion: 'R1', createdAt: dayOffset(-1, 15, 0), nextRunAt: dayOffset(8, 19, 0)
  }
]
export const planById = (id) => PLAN_ROWS.find((p) => p.id === id)
export const planName = (id) => (planById(id) || {}).name || '—'

// ---------------------------------------------------------------- 跨页登记簿：任务
export const TASK_ROWS = [
  {
    id: 'TK-20261201-01', planId: 'PA-2026-011', planVersion: 'V2', routeVersion: 'R2', segId: 'SG-XH-01',
    workDate: dayOffset(0, 0, 0), owner: '林岸', team: '海口航道站现场班组', deviceId: 'DV-UAV-01',
    status: 'signed', itemCount: 10, checkedCount: 8, problemCount: 3, pendingCount: 2,
    syncStatus: 'partial', checkStatus: 'toCheck',
    actualStart: dayOffset(0, 8, 35), actualEnd: null, sourceCollectNo: 'CL-20261201-XH01-01',
    issuedAt: dayOffset(-1, 10, 0), signedAt: dayOffset(-1, 10, 22), completedAt: null
  },
  {
    id: 'TK-20261130-02', planId: 'PA-2026-012', planVersion: 'V1', routeVersion: 'R1', segId: 'SG-XY-02',
    workDate: dayOffset(-1, 0, 0), owner: '陈曦', team: '海口航道站', deviceId: 'DV-UAV-02',
    status: 'done', itemCount: 8, checkedCount: 8, problemCount: 1, pendingCount: 0,
    syncStatus: 'synced', checkStatus: 'archived',
    actualStart: dayOffset(-1, 9, 5), actualEnd: dayOffset(-1, 14, 40), sourceCollectNo: 'CL-20261130-XY02-01',
    issuedAt: dayOffset(-3, 9, 30), signedAt: dayOffset(-3, 9, 48), completedAt: dayOffset(-1, 15, 10)
  },
  {
    id: 'TK-20261128-02', planId: 'PA-2026-013', planVersion: 'V1', routeVersion: 'R1', segId: 'SG-MC-01',
    workDate: dayOffset(-3, 0, 0), owner: '何川', team: '澄迈航道站现场班组', deviceId: 'DV-USV-01',
    status: 'done', itemCount: 9, checkedCount: 9, problemCount: 2, pendingCount: 1,
    syncStatus: 'weak', checkStatus: 'supplemented',
    actualStart: dayOffset(-3, 8, 10), actualEnd: dayOffset(-3, 15, 20), sourceCollectNo: 'CL-20261128-MC01-02',
    issuedAt: dayOffset(-5, 10, 0), signedAt: dayOffset(-5, 10, 26), completedAt: dayOffset(-3, 16, 0)
  },
  {
    id: 'TK-20261127-03', planId: 'PA-2026-015', planVersion: 'V2', routeVersion: 'R2', segId: 'SG-YP-01',
    workDate: dayOffset(-4, 0, 0), owner: '周洋', team: '儋州航道站技术组', deviceId: 'DV-SV-02',
    status: 'done', itemCount: 12, checkedCount: 10, problemCount: 1, pendingCount: 2,
    syncStatus: 'partial', checkStatus: 'toCheck',
    actualStart: dayOffset(-4, 7, 40), actualEnd: dayOffset(-4, 13, 15), sourceCollectNo: 'CL-20261127-YP01-03',
    issuedAt: dayOffset(-6, 11, 0), signedAt: dayOffset(-6, 11, 20), completedAt: dayOffset(-4, 14, 0)
  },
  {
    id: 'TK-20261126-01', planId: 'PA-2026-011', planVersion: 'V1', routeVersion: 'R1', segId: 'SG-XH-01',
    workDate: dayOffset(-5, 0, 0), owner: '林岸', team: '海口航道站现场班组', deviceId: 'DV-TM-01',
    status: 'done', itemCount: 10, checkedCount: 10, problemCount: 0, pendingCount: 0,
    syncStatus: 'synced', checkStatus: 'archived',
    actualStart: dayOffset(-5, 8, 40), actualEnd: dayOffset(-5, 12, 30), sourceCollectNo: 'CL-20261126-XH01-01',
    issuedAt: dayOffset(-7, 10, 30), signedAt: dayOffset(-7, 10, 52), completedAt: dayOffset(-5, 13, 0)
  },
  {
    id: 'TK-20261124-02', planId: 'PA-2026-012', planVersion: 'V1', routeVersion: 'R1', segId: 'SG-XY-02',
    workDate: dayOffset(-7, 0, 0), owner: '陈曦', team: '海口航道站', deviceId: 'DV-UAV-02',
    status: 'done', itemCount: 8, checkedCount: 7, problemCount: 2, pendingCount: 1,
    syncStatus: 'partial', checkStatus: 'supplemented',
    actualStart: dayOffset(-7, 9, 0), actualEnd: dayOffset(-7, 13, 20), sourceCollectNo: 'CL-20261124-XY02-02',
    issuedAt: dayOffset(-9, 10, 0), signedAt: dayOffset(-9, 10, 18), completedAt: dayOffset(-7, 14, 0)
  },
  {
    id: 'TK-20261202-01', planId: 'PA-2026-011', planVersion: 'V2', routeVersion: 'R2', segId: 'SG-XH-01',
    workDate: dayOffset(1, 0, 0), owner: '林岸', team: '海口航道站现场班组', deviceId: 'DV-UAV-01',
    status: 'issued', itemCount: 10, checkedCount: 0, problemCount: 0, pendingCount: 0,
    syncStatus: 'synced', checkStatus: 'toCheck',
    actualStart: null, actualEnd: null, sourceCollectNo: '',
    issuedAt: dayOffset(0, 9, 0), signedAt: null, completedAt: null
  },
  {
    id: 'TK-20261203-01', planId: 'PA-2026-015', planVersion: 'V3', routeVersion: 'R3', segId: 'SG-YP-01',
    workDate: dayOffset(2, 0, 0), owner: '周洋', team: '儋州航道站技术组', deviceId: 'DV-SV-01',
    status: 'draft', itemCount: 12, checkedCount: 0, problemCount: 0, pendingCount: 0,
    syncStatus: 'synced', checkStatus: 'toCheck',
    actualStart: null, actualEnd: null, sourceCollectNo: '',
    issuedAt: null, signedAt: null, completedAt: null
  },
  {
    id: 'TK-20261122-01', planId: 'PA-2026-013', planVersion: 'V1', routeVersion: 'R1', segId: 'SG-MC-01',
    workDate: dayOffset(-9, 0, 0), owner: '何川', team: '澄迈航道站现场班组', deviceId: 'DV-USV-01',
    status: 'done', itemCount: 9, checkedCount: 9, problemCount: 1, pendingCount: 0,
    syncStatus: 'synced', checkStatus: 'archived',
    actualStart: dayOffset(-9, 8, 20), actualEnd: dayOffset(-9, 14, 50), sourceCollectNo: 'CL-20261122-MC01-01',
    issuedAt: dayOffset(-11, 9, 0), signedAt: dayOffset(-11, 9, 15), completedAt: dayOffset(-9, 15, 30)
  },
  {
    id: 'TK-20261120-02', planId: 'PA-2026-015', planVersion: 'V1', routeVersion: 'R1', segId: 'SG-YP-01',
    workDate: dayOffset(-11, 0, 0), owner: '周洋', team: '儋州航道站技术组', deviceId: 'DV-SV-02',
    status: 'done', itemCount: 12, checkedCount: 12, problemCount: 0, pendingCount: 0,
    syncStatus: 'synced', checkStatus: 'archived',
    actualStart: dayOffset(-11, 7, 50), actualEnd: dayOffset(-11, 12, 10), sourceCollectNo: 'CL-20261120-YP01-02',
    issuedAt: dayOffset(-13, 10, 0), signedAt: dayOffset(-13, 10, 25), completedAt: dayOffset(-11, 13, 0)
  }
]
export const taskById = (id) => TASK_ROWS.find((t) => t.id === id)
export const tasksOfPlan = (planId) => TASK_ROWS.filter((t) => t.planId === planId)

// ---------------------------------------------------------------- 跨页登记簿：事件
export const EVENT_ROWS = [
  {
    id: 'EV-20261201-01', reportNo: 'RP-20261201-0001', taskId: 'TK-20261201-01', segId: 'SG-XH-01',
    objectId: 'OB-03', mile: 'K4+600', category: '浅点', level: 'serious',
    status: 'toAssign', unitId: 'U-HK', foundAt: dayOffset(0, 9, 18), receivedAt: dayOffset(0, 9, 21),
    deadline: dayOffset(2, 18, 0), assignRule: { id: 'RULE-PATROL-03', version: 'V4', unitId: null, matched: false, reason: '范围内无有效责任单位规则（里程段缺维护责任划分）' }
  },
  {
    id: 'EV-20261201-02', reportNo: 'RP-20261201-0002', taskId: 'TK-20261201-01', segId: 'SG-XH-01',
    objectId: 'OB-01', mile: 'K1+200', category: '航标异常', level: 'minor',
    status: 'toAssign', unitId: 'U-HK', foundAt: dayOffset(0, 10, 2), receivedAt: dayOffset(0, 10, 5),
    deadline: dayOffset(3, 18, 0), assignRule: { id: 'RULE-PATROL-01', version: 'V4', unitId: 'U-HK', matched: true, reason: '按航段责任划分命中海口航道站' }
  },
  {
    id: 'EV-20261130-03', reportNo: 'RP-20261130-0007', taskId: 'TK-20261130-02', segId: 'SG-XY-02',
    objectId: 'OB-04', mile: 'K0+900', category: '设施损坏', level: 'minor',
    status: 'toAccept', unitId: 'U-HK', foundAt: dayOffset(-1, 11, 12), receivedAt: dayOffset(-1, 11, 15),
    deadline: dayOffset(2, 18, 0), assignRule: { id: 'RULE-PATROL-02', version: 'V4', unitId: 'U-HK', matched: true, reason: '按设施维护责任命中海口航道站' }
  },
  {
    id: 'EV-20261128-01', reportNo: 'RP-20261128-0011', taskId: 'TK-20261128-02', segId: 'SG-MC-01',
    objectId: 'OB-06', mile: 'K1+500', category: '碍航物', level: 'serious',
    status: 'processing', unitId: 'U-CM', foundAt: dayOffset(-3, 10, 40), receivedAt: dayOffset(-3, 10, 44),
    deadline: dayOffset(1, 18, 0), assignRule: { id: 'RULE-PATROL-02', version: 'V3', unitId: 'U-CM', matched: true, reason: '按航段责任划分命中澄迈航道站' }
  },
  {
    id: 'EV-20261127-02', reportNo: 'RP-20261127-0004', taskId: 'TK-20261127-03', segId: 'SG-YP-01',
    objectId: 'OB-09', mile: 'K5+000', category: '浅点', level: 'severe',
    status: 'processing', unitId: 'U-DZ', foundAt: dayOffset(-4, 9, 55), receivedAt: dayOffset(-4, 10, 2),
    deadline: dayOffset(-1, 18, 0), assignRule: { id: 'RULE-PATROL-03', version: 'V3', unitId: 'U-DZ', matched: true, reason: '实测水深低于维护水深 0.9 m，命中严重等级' }
  },
  {
    id: 'EV-20261124-01', reportNo: 'RP-20261124-0009', taskId: 'TK-20261124-02', segId: 'SG-XY-02',
    objectId: 'OB-05', mile: 'K2+800', category: '浅点', level: 'minor',
    status: 'toReview', unitId: 'U-HK', foundAt: dayOffset(-7, 10, 20), receivedAt: dayOffset(-7, 10, 26),
    deadline: dayOffset(-2, 18, 0), assignRule: { id: 'RULE-PATROL-03', version: 'V3', unitId: 'U-HK', matched: true, reason: '按航段责任划分命中海口航道站' }
  },
  {
    id: 'EV-20261122-02', reportNo: 'RP-20261122-0005', taskId: 'TK-20261122-01', segId: 'SG-MC-01',
    objectId: 'OB-07', mile: 'K3+200', category: '航标异常', level: 'minor',
    status: 'closed', unitId: 'U-CM', foundAt: dayOffset(-9, 11, 30), receivedAt: dayOffset(-9, 11, 34),
    deadline: dayOffset(-6, 18, 0), assignRule: { id: 'RULE-PATROL-01', version: 'V3', unitId: 'U-CM', matched: true, reason: '按航标责任划分命中澄迈航道站' }
  },
  {
    id: 'EV-20261120-01', reportNo: 'RP-20261120-0002', taskId: 'TK-20261120-02', segId: 'SG-YP-01',
    objectId: 'OB-10', mile: 'K6+300', category: '设施损坏', level: 'serious',
    status: 'closed', unitId: 'U-DZ', foundAt: dayOffset(-11, 8, 50), receivedAt: dayOffset(-11, 8, 55),
    deadline: dayOffset(-8, 18, 0), assignRule: { id: 'RULE-PATROL-02', version: 'V3', unitId: 'U-DZ', matched: true, reason: '按设施维护责任命中儋州航道站' }
  }
]
export const eventById = (id) => EVENT_ROWS.find((e) => e.id === id)

// ---------------------------------------------------------------- 跨页登记簿：成果
export const ACHIEVEMENT_ROWS = [
  { id: 'AC-20261201-001', name: '秀英航道 K4+600 浅点航拍', type: 'aerial', segId: 'SG-XH-01', taskId: 'TK-20261201-01', objectId: 'OB-03', collectAt: dayOffset(0, 8, 52), receiveAt: dayOffset(0, 8, 58), version: 'V1', quality: 'pending', archive: 'received', archivist: '', metaMissing: ['断面标识'], refs: [] },
  { id: 'AC-20261201-002', name: '秀英航道 1 号灯浮状态照片', type: 'beacon', segId: 'SG-XH-01', taskId: 'TK-20261201-01', objectId: 'OB-01', collectAt: dayOffset(0, 9, 30), receiveAt: dayOffset(0, 9, 33), version: 'V1', quality: 'pending', archive: 'received', archivist: '', metaMissing: ['采集设备'], refs: [] },
  { id: 'AC-20261130-004', name: '新港航道 K2+800 断面水深', type: 'section', segId: 'SG-XY-02', taskId: 'TK-20261130-02', objectId: 'OB-05', collectAt: dayOffset(-1, 12, 20), receiveAt: dayOffset(-1, 12, 34), version: 'V2', quality: 'pass', archive: 'archived', archivist: '李粤', metaMissing: [], refs: [{ kind: 'report', id: 'RPT-2026-11-001', version: 'V1' }] },
  { id: 'AC-20261130-003', name: '新港航道水下地形扫测', type: 'terrain', segId: 'SG-XY-02', taskId: 'TK-20261130-02', objectId: 'OB-05', collectAt: dayOffset(-1, 12, 40), receiveAt: dayOffset(-1, 13, 5), version: 'V1', quality: 'pass', archive: 'archived', archivist: '李粤', metaMissing: [], refs: [] },
  { id: 'AC-20261128-002', name: '马村航道 K3+200 断面水深', type: 'section', segId: 'SG-MC-01', taskId: 'TK-20261128-02', objectId: 'OB-07', collectAt: dayOffset(-3, 12, 10), receiveAt: dayOffset(-3, 12, 26), version: 'V1', quality: 'pass', archive: 'checked', archivist: '', metaMissing: [], refs: [{ kind: 'compare', id: 'CP-2026-11-03', version: 'V1' }] },
  { id: 'AC-20261128-005', name: '马村港池口门碍航物照片', type: 'photo', segId: 'SG-MC-01', taskId: 'TK-20261128-02', objectId: 'OB-06', collectAt: dayOffset(-3, 10, 41), receiveAt: dayOffset(-3, 10, 43), version: 'V1', quality: 'pass', archive: 'archived', archivist: '李粤', metaMissing: [], refs: [{ kind: 'event', id: 'EV-20261128-01' }] },
  { id: 'AC-20261127-001', name: '洋浦航道 K5+000 断面水深', type: 'section', segId: 'SG-YP-01', taskId: 'TK-20261127-03', objectId: 'OB-09', collectAt: dayOffset(-4, 9, 50), receiveAt: dayOffset(-4, 10, 12), version: 'V1', quality: 'fail', archive: 'toMeta', archivist: '', metaMissing: ['测次', '水深基准', '覆盖区'], refs: [{ kind: 'event', id: 'EV-20261127-02' }] },
  { id: 'AC-20261127-002', name: '洋浦航道 3 号灯浮照片', type: 'beacon', segId: 'SG-YP-01', taskId: 'TK-20261127-03', objectId: 'OB-10', collectAt: dayOffset(-4, 11, 15), receiveAt: dayOffset(-4, 11, 22), version: 'V1', quality: 'pending', archive: 'received', archivist: '', metaMissing: [], refs: [] },
  { id: 'AC-20261126-001', name: '秀英航道全段航拍正射', type: 'aerial', segId: 'SG-XH-01', taskId: 'TK-20261126-01', objectId: 'OB-02', collectAt: dayOffset(-5, 9, 10), receiveAt: dayOffset(-5, 9, 40), version: 'V1', quality: 'pass', archive: 'archived', archivist: '李粤', metaMissing: [], refs: [{ kind: 'report', id: 'RPT-2026-11-001', version: 'V1' }] },
  { id: 'AC-20261126-002', name: '秀英航道 K2+400 断面水深', type: 'section', segId: 'SG-XH-01', taskId: 'TK-20261126-01', objectId: 'OB-02', collectAt: dayOffset(-5, 10, 30), receiveAt: dayOffset(-5, 10, 48), version: 'V2', quality: 'pass', archive: 'archived', archivist: '李粤', metaMissing: [], refs: [{ kind: 'compare', id: 'CP-2026-11-01', version: 'V1' }, { kind: 'report', id: 'RPT-2026-11-001', version: 'V1' }] },
  { id: 'AC-20261124-001', name: '新港航道流速流量测验', type: 'flow', segId: 'SG-XY-02', taskId: 'TK-20261124-02', objectId: 'OB-05', collectAt: dayOffset(-7, 10, 0), receiveAt: dayOffset(-7, 10, 30), version: 'V1', quality: 'pass', archive: 'checked', archivist: '', metaMissing: [], refs: [] },
  { id: 'AC-20261122-001', name: '马村航道航拍巡查影像', type: 'aerial', segId: 'SG-MC-01', taskId: 'TK-20261122-01', objectId: 'OB-07', collectAt: dayOffset(-9, 9, 20), receiveAt: dayOffset(-9, 9, 50), version: 'V1', quality: 'pass', archive: 'archived', archivist: '李粤', metaMissing: [], refs: [] }
]
export const achById = (id) => ACHIEVEMENT_ROWS.find((a) => a.id === id)

// ---------------------------------------------------------------- 跨页登记簿：问题标准
export const STANDARD_ROWS = [
  { id: 'IS-2026-001', code: 'PRB-001', name: '航道浅点（水深不足）', category: '浅点', level: 'serious', unitId: 'U-HK', scope: '秀英航道段 / 新港航道段', version: 'V3', effectFrom: dayOffset(-120, 0, 0), status: 'published', refCount: 14, objectType: '断面', effectTo: dayOffset(245, 23, 59) },
  { id: 'IS-2026-002', code: 'PRB-002', name: '航道内碍航物', category: '碍航物', level: 'severe', unitId: 'U-CM', scope: '澄迈马村航道段', version: 'V2', effectFrom: dayOffset(-200, 0, 0), status: 'published', refCount: 6, objectType: '碍航物', effectTo: dayOffset(165, 23, 59) },
  { id: 'IS-2026-003', code: 'PRB-003', name: '航标灯质异常', category: '航标异常', level: 'minor', unitId: 'U-HK', scope: '海口辖区全域', version: 'V4', effectFrom: dayOffset(-60, 0, 0), status: 'published', refCount: 21, objectType: '航标', effectTo: dayOffset(300, 23, 59) },
  { id: 'IS-2026-004', code: 'PRB-004', name: '航标移位超限', category: '航标异常', level: 'serious', unitId: 'U-DZ', scope: '儋州洋浦航道段', version: 'V1', effectFrom: dayOffset(-150, 0, 0), status: 'published', refCount: 3, objectType: '航标', effectTo: dayOffset(215, 23, 59) },
  { id: 'IS-2026-005', code: 'PRB-005', name: '码头设施结构损坏', category: '设施损坏', level: 'serious', unitId: 'U-CM', scope: '澄迈马村航道段', version: 'V2', effectFrom: dayOffset(-90, 0, 0), status: 'published', refCount: 4, objectType: '设施', effectTo: dayOffset(275, 23, 59) },
  { id: 'IS-2026-006', code: 'PRB-006', name: '岸标标体涂装剥落', category: '设施损坏', level: 'minor', unitId: 'U-LG', scope: '临高博厚航道段', version: 'V1', effectFrom: dayOffset(-40, 0, 0), status: 'published', refCount: 2, objectType: '航标', effectTo: dayOffset(320, 23, 59) },
  { id: 'IS-2026-007', code: 'PRB-007', name: '禁航区误入船舶痕迹', category: '碍航物', level: 'minor', unitId: 'U-HK', scope: '海口辖区全域', version: 'V1', effectFrom: dayOffset(-10, 0, 0), status: 'draft', refCount: 0, objectType: '航段', effectTo: dayOffset(355, 23, 59) },
  { id: 'IS-2026-008', code: 'PRB-008', name: '回淤厚度超设计值', category: '浅点', level: 'severe', unitId: 'U-DZ', scope: '儋州洋浦航道段', version: 'V1', effectFrom: dayOffset(-300, 0, 0), status: 'stopped', refCount: 9, objectType: '断面', effectTo: dayOffset(-30, 23, 59) },
  { id: 'IS-2026-009', code: 'PRB-009', name: '航标灯质异常（外海备用规则）', category: '航标异常', level: 'minor', unitId: 'U-CM', scope: '海口辖区全域', version: 'V1', effectFrom: dayOffset(-45, 0, 0), status: 'published', refCount: 1, objectType: '航标', effectTo: dayOffset(320, 23, 59) }
]

// ---------------------------------------------------------------- 跨页登记簿：报告
export const REPORT_ROWS = [
  {
    id: 'RPT-2026-11-001', title: '海口辖区航道养护巡查月报', period: '2026-11', segId: 'SG-XH-01',
    version: 'V1', status: 'sealed', generatedAt: dayOffset(-2, 16, 20), sealedAt: dayOffset(-1, 10, 15),
    submittedAt: null, taskIds: ['TK-20261126-01', 'TK-20261130-02', 'TK-20261128-02'],
    editor: '周敏', reviewer: '王海', sealer: '陈曦', receiver: '海南省航道养护中心'
  },
  {
    id: 'RPT-2026-11-002', title: '洋浦航道段巡查专项报告', period: '2026-11', segId: 'SG-YP-01',
    version: 'V2', status: 'submitted', generatedAt: dayOffset(-5, 10, 0), sealedAt: dayOffset(-4, 9, 30),
    submittedAt: dayOffset(-4, 15, 40), taskIds: ['TK-20261127-03', 'TK-20261120-02'],
    editor: '周敏', reviewer: '王海', sealer: '陈曦', receiver: '儋州航道站'
  },
  {
    id: 'RPT-2026-12-001', title: '海口辖区航道养护巡查月报', period: '2026-12', segId: 'SG-XH-01',
    version: 'V0', status: 'draft', generatedAt: null, sealedAt: null, submittedAt: null,
    taskIds: ['TK-20261201-01'], editor: '', reviewer: '', sealer: '', receiver: ''
  }
]

// ---------------------------------------------------------------- 电子航道图
export const MAP_TILE = 'https://webrd0{s}.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=1&style=8&x={x}&y={y}&z={z}'
export const MAP_TILE_OPT = { subdomains: '1234', minZoom: 5, maxZoom: 18, attribution: '&copy; 高德地图' }
export const MAP_DEFAULT_CENTER = [20.01, 110.29]

// 检查项字典：计划编制（选检查项）与现场记录（逐点核查）共用同一套编码
export const CHECK_ITEM_LIB = [
  { code: 'CK-BCN-01', name: '航标状态与灯质', type: '航标', requirePhoto: true, desc: '灯质、灯浮位置、标体完好' },
  { code: 'CK-BCN-02', name: '航标编号与位置', type: '航标', requirePhoto: true, desc: '编号可辨、偏离设计位置不超过 10 m' },
  { code: 'CK-DEP-01', name: '水深与碍航物', type: '水深', requirePhoto: false, desc: '实测水深不低于维护水深，无新增碍航物' },
  { code: 'CK-DEP-02', name: '浅点范围与回淤', type: '水深', requirePhoto: false, desc: '记录浅点带范围与最浅值' },
  { code: 'CK-SEC-01', name: '断面覆盖与测次', type: '断面', requirePhoto: false, desc: '断面测次、覆盖范围齐全' },
  { code: 'CK-FAC-01', name: '码头与护岸设施', type: '设施', requirePhoto: true, desc: '结构无破损、护岸无坍塌' },
  { code: 'CK-WAY-01', name: '通航秩序与占道', type: '秩序', requirePhoto: true, desc: '无违规锚泊、无占道养殖' },
  { code: 'CK-ENV-01', name: '水面漂浮物与环境', type: '环境', requirePhoto: true, desc: '无成片漂浮物、无油污' }
]
export const checkItemByCode = (code) => CHECK_ITEM_LIB.find((c) => c.code === code)

// 问题分类树（问题库与事件共用）
export const CATEGORY_TREE = [
  {
    id: 'CT-01', name: '浅点', children: [
      { id: 'CT-0101', name: '回淤浅点', problems: ['PRB-001', 'PRB-008'] },
      { id: 'CT-0102', name: '设计不足浅点', problems: [] }
    ]
  },
  {
    id: 'CT-02', name: '碍航物', children: [
      { id: 'CT-0201', name: '沉船沉物', problems: [] },
      { id: 'CT-0202', name: '违规养殖与网具', problems: ['PRB-002', 'PRB-007'] }
    ]
  },
  {
    id: 'CT-03', name: '航标异常', children: [
      { id: 'CT-0301', name: '灯质与灯器故障', problems: ['PRB-003'] },
      { id: 'CT-0302', name: '移位与漂失', problems: ['PRB-004'] }
    ]
  },
  {
    id: 'CT-04', name: '设施损坏', children: [
      { id: 'CT-0401', name: '码头结构损坏', problems: ['PRB-005'] },
      { id: 'CT-0402', name: '标体涂装剥落', problems: ['PRB-006'] }
    ]
  }
]

// 岗位提示文本（无权置灰时统一文案）
export function permTip(perm) {
  return '需要「' + (PERM_HINT[perm] || '授权岗位') + '」权限，当前岗位不可操作（数据仍可见）'
}
