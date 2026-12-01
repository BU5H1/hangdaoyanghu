// 需求来源：《需求规格说明书 11.28，29》5.2.1.7 航道养护计划尺度管理
//   5.2.1.7.1 养护计划编制 / .2 计划审批与调整 / .3 生产任务编制 / .4 人员船舶排班
//   .5 任务指派与执行 / .6 计划汇总与冲突 / .7 养护工程进度
// 页面依据：《5.2.1.7_页面设计规格说明》7 个页面 + 通用交互规范（状态流转、联动、校验、版本管理、留痕）
// 为什么用本地数据：后端 /plan/* 接口尚未定义（scale_plan / scale_plan_detail 等仍是通用 CRUD 表），
// 先用本文件的演示数据把 7 个页面与业务规则跑通（数值、时间均为示例数据）；接口就绪后整体替换
// 本文件的导出即可，视图只从这里取字典、数据与规则函数，不硬编码业务值。
import { reactive } from 'vue'

export const SAMPLE_TAG = '示例数据'
export const NOW = Date.now()
const _d = new Date()
_d.setHours(0, 0, 0, 0)
export const TODAY = _d.getTime()
export const DAY = 86400000
export const MIN = 60000

export function pad(n) { return n < 10 ? '0' + n : '' + n }
export function fmtDate(ts) {
  if (!ts) return '—'
  const d = new Date(ts)
  return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate())
}
export function fmtTime(ts) {
  if (!ts) return '—'
  const d = new Date(ts)
  return fmtDate(ts) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes())
}
export function fmtHm(ts) {
  if (!ts) return '—'
  const d = new Date(ts)
  return pad(d.getHours()) + ':' + pad(d.getMinutes())
}
export function fmtDur(ms) {
  if (ms === null || ms === undefined) return '—'
  const m = Math.round(Math.abs(ms) / MIN)
  if (m < 60) return m + ' 分钟'
  if (m < 1440) return Math.floor(m / 60) + ' 小时' + (m % 60 ? ' ' + (m % 60) + ' 分' : '')
  return Math.floor(m / 1440) + ' 天'
}
export function num(v, d) {
  if (v === null || v === undefined || v === '') return '—'
  const n = Number(v)
  if (!isFinite(n)) return '—'
  return n.toFixed(d === undefined ? 2 : d)
}
// 完成比例 = 累计验收量 ÷ 当前生效计划量；计划量为零显示「不适用」
export function pct(accepted, planned) {
  if (!planned) return '不适用'
  return ((accepted / planned) * 100).toFixed(1) + '%'
}
export function rateText(accepted, planned) {
  if (!planned) return '不适用：计划量为 0，不计完成比例'
  return ((accepted / planned) * 100).toFixed(1) + '%'
}
export function dstr(y, m, d) { return new Date(y, m - 1, d).getTime() }
export function dtime(y, m, d, h, mi) { return new Date(y, m - 1, d, h || 0, mi || 0).getTime() }

function td(offset) { return TODAY + offset * DAY }

// ---------- 状态字典（值为页面实现键，不是对外接口的强制枚举） ----------
export const DICTS = {
  cycle: [
    { value: 'year', label: '年度', tone: 'info' },
    { value: 'quarter', label: '季度', tone: 'info' },
    { value: 'month', label: '月', tone: 'info' },
    { value: 'special', label: '专项', tone: 'warn' }
  ],
  planStatus: [
    { value: 'draft', label: '草稿', tone: 'mute' },
    { value: 'pending', label: '待审核', tone: 'warn' },
    { value: 'approved', label: '已批复', tone: 'info' },
    { value: 'issued', label: '已下达', tone: 'ok' },
    { value: 'expired', label: '已失效', tone: 'mute' }
  ],
  taskStatus: [
    { value: 'toSchedule', label: '待排班', tone: 'mute' },
    { value: 'toAssign', label: '待指派', tone: 'info' },
    { value: 'toSign', label: '待签收', tone: 'info' },
    { value: 'running', label: '执行中', tone: 'ok' },
    { value: 'toAccept', label: '待验收', tone: 'warn' },
    { value: 'archived', label: '已归档', tone: 'mute' },
    { value: 'overdue', label: '逾期', tone: 'bad' }
  ],
  shiftStatus: [
    { value: 'draft', label: '草稿', tone: 'mute' },
    { value: 'published', label: '已发布', tone: 'ok' },
    { value: 'resourceUnavailable', label: '资源不可用', tone: 'bad' },
    { value: 'conflict', label: '冲突', tone: 'bad' }
  ],
  conflictLevel: [
    { value: 'notice', label: '提示', tone: 'warn' },
    { value: 'block', label: '阻断', tone: 'bad' }
  ],
  warnLevel: [
    { value: 'overdue', label: '超期未完', tone: 'bad' },
    { value: 'lag', label: '关键节点滞后', tone: 'warn' },
    { value: 'noReport', label: '应报未报', tone: 'warn' }
  ],
  profession: [
    { value: 'survey', label: '航道测绘', tone: 'info' },
    { value: 'dredge', label: '航道疏浚', tone: 'warn' },
    { value: 'beacon', label: '航标养护', tone: 'ok' }
  ],
  approvalScope: [
    { value: 'mine', label: '我的上报' },
    { value: 'todo', label: '待我审核' },
    { value: 'approved', label: '已批复' },
    { value: 'adjust', label: '调整记录' }
  ]
}
const DICT_MAP = {}
Object.keys(DICTS).forEach((k) => {
  DICT_MAP[k] = {}
  DICTS[k].forEach((d) => { DICT_MAP[k][d.value] = d })
})
export function dictOf(key, value) {
  const row = DICT_MAP[key] && DICT_MAP[key][value]
  return row || { value: value, label: value == null || value === '' ? '—' : String(value), tone: 'mute' }
}
export function toneOf(key, value) { return dictOf(key, value).tone }

// ---------- 角色与权限（页面内演示权限下拉，未接登录态） ----------
export const ROLES = [
  { value: 'authority', label: '港航管理局 · 航道业务技术', perms: ['plan.create', 'plan.check', 'plan.submit', 'plan.approve', 'plan.issue', 'plan.adjust', 'summary.run', 'conflict.handle'] },
  { value: 'branch', label: '基层单位经办人', perms: ['plan.create', 'plan.check', 'plan.submit', 'plan.correct'] },
  { value: 'planner', label: '计划管理人员', perms: ['task.decompose', 'task.confirm', 'summary.run', 'conflict.check'] },
  { value: 'dispatch', label: '调度 / 排班岗位', perms: ['shift.schedule', 'shift.publish', 'shift.swap', 'shift.export'] },
  { value: 'production', label: '生产管理岗位', perms: ['task.assign', 'task.accept', 'task.transfer'] },
  { value: 'crew', label: '作业班组', perms: ['mobile.sign', 'mobile.report'] },
  { value: 'stats', label: '工程管理统计', perms: ['progress.view', 'progress.warn', 'progress.export', 'summary.run', 'conflict.handle'] }
]
export const permState = reactive({ role: 'authority' })
export function can(perm) {
  const role = ROLES.find((r) => r.value === permState.role)
  if (!role) return false
  return role.perms.indexOf('*') >= 0 || role.perms.indexOf(perm) >= 0
}
export function roleLabel() { return (ROLES.find((r) => r.value === permState.role) || ROLES[0]).label }

// ---------- 单位树 ----------
export const UNIT_TREE = [
  {
    id: 'HQ', name: '海南省港航管理局', children: [
      {
        id: 'HK', name: '海口分局', children: [
          { id: 'QZ', name: '琼州海峡航道养护中心' },
          { id: 'XY', name: '秀英航道处' },
          { id: 'XE', name: '徐闻航道处' },
          { id: 'WC', name: '文昌航道处' }
        ]
      },
      {
        id: 'BS', name: '八所分局', children: [
          { id: 'BS1', name: '八所航道处' }
        ]
      }
    ]
  }
]
export const UNITS = [
  { id: 'HQ', name: '海南省港航管理局', parent: '', level: 1, path: '海南省港航管理局' },
  { id: 'HK', name: '海口分局', parent: 'HQ', level: 2, path: '海南省港航管理局 / 海口分局' },
  { id: 'QZ', name: '琼州海峡航道养护中心', parent: 'HK', level: 3, path: '海南省港航管理局 / 海口分局 / 琼州海峡航道养护中心' },
  { id: 'XY', name: '秀英航道处', parent: 'HK', level: 3, path: '海南省港航管理局 / 海口分局 / 秀英航道处' },
  { id: 'XE', name: '徐闻航道处', parent: 'HK', level: 3, path: '海南省港航管理局 / 海口分局 / 徐闻航道处' },
  { id: 'WC', name: '文昌航道处', parent: 'HK', level: 3, path: '海南省港航管理局 / 海口分局 / 文昌航道处' },
  { id: 'BS', name: '八所分局', parent: 'HQ', level: 2, path: '海南省港航管理局 / 八所分局' },
  { id: 'BS1', name: '八所航道处', parent: 'BS', level: 3, path: '海南省港航管理局 / 八所分局 / 八所航道处' }
]
export function unitName(id) {
  const u = UNITS.find((x) => x.id === id)
  return u ? u.name : (id || '—')
}
export function unitPath(id) {
  const u = UNITS.find((x) => x.id === id)
  return u ? u.path : '—'
}
export function unitChildren(id) {
  return UNITS.filter((u) => u.parent === id)
}

// ---------- 航段（含航道尺度现状与地图坐标） ----------
// path 为 [经度, 纬度] 折线，供地图预览绘制航段走向（SurveyMap areas 的 line 类型）
export const SEGMENTS = [
  { code: 'HN-A01', name: '海口湾航道', from: 'K0+000', to: 'K4+500', length: 4.5, depth: 8.2, width: 180, radius: 1200, ensure: 98, datum: '理论最低潮面', unit: 'QZ', path: [[110.286, 20.038], [110.312, 20.062], [110.338, 20.090]] },
  { code: 'HN-A02', name: '琼州海峡主航道北段', from: 'K0+000', to: 'K12+800', length: 12.8, depth: 12.5, width: 300, radius: 3000, ensure: 95, datum: '理论最低潮面', unit: 'QZ', path: [[110.312, 20.062], [110.520, 20.140], [110.760, 20.220]] },
  { code: 'HN-A03', name: '琼州海峡主航道南段', from: 'K0+000', to: 'K9+600', length: 9.6, depth: 12.0, width: 280, radius: 2500, ensure: 95, datum: '理论最低潮面', unit: 'XE', path: [[110.760, 20.220], [110.980, 20.180], [111.140, 20.120]] },
  { code: 'HN-B01', name: '秀英港进港航道', from: 'K0+000', to: 'K3+200', length: 3.2, depth: 9.5, width: 160, radius: 900, ensure: 96, datum: '理论最低潮面', unit: 'XY', path: [[110.250, 20.020], [110.276, 20.034], [110.298, 20.046]] },
  { code: 'HN-B02', name: '海安港航道', from: 'K0+000', to: 'K5+400', length: 5.4, depth: 7.8, width: 140, radius: 700, ensure: 94, datum: '理论最低潮面', unit: 'XE', path: [[110.180, 20.240], [110.204, 20.222], [110.230, 20.208]] },
  { code: 'HN-C01', name: '洋浦港支航道', from: 'K0+000', to: 'K2+600', length: 2.6, depth: 11.0, width: 200, radius: 1500, ensure: 96, datum: '理论最低潮面', unit: 'QZ', path: [[109.180, 19.700], [109.216, 19.726], [109.252, 19.752]] },
  { code: 'HN-D01', name: '清澜港航道', from: 'K0+000', to: 'K4+800', length: 4.8, depth: 6.5, width: 120, radius: 600, ensure: 93, datum: '理论最低潮面', unit: 'WC', path: [[110.760, 19.560], [110.788, 19.588], [110.816, 19.616]] },
  { code: 'HN-E01', name: '八所港航道', from: 'K0+000', to: 'K3+600', length: 3.6, depth: 10.2, width: 190, radius: 1300, ensure: 95, datum: '理论最低潮面', unit: 'BS1', path: [[108.600, 19.100], [108.634, 19.128], [108.668, 19.156]] }
]
export function segmentByCode(code) {
  return SEGMENTS.find((s) => s.code === code) || null
}
export function segmentMapAreas(codes, opts) {
  const o = opts || {}
  return codes.map((code) => {
    const s = segmentByCode(code)
    if (!s) return null
    return { type: 'line', path: s.path, color: o.color || '#006fff', weight: o.weight || 4, label: (o.label ? o.label + ' · ' : '') + s.name }
  }).filter(Boolean)
}
export function segmentMapMarkers(codes) {
  return codes.map((code) => {
    const s = segmentByCode(code)
    if (!s) return null
    return { lng: s.path[s.path.length - 1][0], lat: s.path[s.path.length - 1][1], tone: 'info', size: 14, label: s.name, tip: s.name + ' ' + s.from + '–' + s.to + ' · ' + s.length + ' km' }
  }).filter(Boolean)
}

// ---------- 分月水深（一行航段 × 12 个月） ----------
// 单元格 = { v: 目标水深(米) | null, note: 不适用/待填原因 }
function monthCells(base, seed, special) {
  const out = []
  for (let i = 0; i < 12; i++) {
    if (special && special[i]) { out.push({ v: null, note: special[i] }); continue }
    out.push({ v: +(base + ((seed + i * 7) % 5) * 0.05).toFixed(2) })
  }
  return out
}

function mkDetail(segCode, o) {
  const s = segmentByCode(segCode)
  const opt = o || {}
  return {
    seg: segCode,
    segName: s ? s.name : segCode,
    mileage: s ? s.from + '–' + s.to : '—',
    length: s ? s.length : 0,
    depth: opt.depth !== undefined ? opt.depth : (s ? s.depth : 0),
    width: opt.width !== undefined ? opt.width : (s ? s.width : 0),
    radius: opt.radius !== undefined ? opt.radius : (s ? s.radius : 0),
    ensure: opt.ensure !== undefined ? opt.ensure : (s ? s.ensure : 0),
    datum: opt.datum !== undefined ? opt.datum : (s ? s.datum : ''),
    unit: 'm',
    start: opt.start !== undefined ? opt.start : null,
    end: opt.end !== undefined ? opt.end : null,
    months: opt.months || monthCells(opt.depth !== undefined ? opt.depth : (s ? s.depth : 0), opt.seed || 1)
  }
}

// ---------- 养护计划 ----------
// 状态链：draft 草稿 → pending 待审核 → approved 已批复 → issued 已下达（过期/被替代 → expired）
export const PLANS = reactive([
  {
    id: 'PL-2026-001',
    code: 'HN-YH-2026-001',
    name: '2026 年度琼州海峡主航道养护计划',
    cycle: 'year',
    version: 'v1.2',
    status: 'issued',
    unitId: 'QZ',
    from: dstr(2026, 1, 1),
    to: dstr(2026, 12, 31),
    createdAt: dtime(2025, 11, 18, 9, 30),
    createdBy: '林海（琼州海峡航道养护中心）',
    submittedAt: dtime(2025, 11, 20, 16, 10),
    approvedAt: dtime(2025, 11, 26, 10, 0),
    issuedAt: dtime(2025, 11, 28, 9, 15),
    parentCode: 'HN-YH-2026-000',
    parentVersion: 'v1.0',
    basis: '《航道养护技术规范》JTS 320-3-2023；2026 年度全省航道养护计划大纲',
    scope: '琼州海峡主航道北段、南段（含两条航段的月度水深目标）',
    remark: '年度计划，已批复并下达至琼州海峡航道养护中心、徐闻航道处。',
    segCodes: ['HN-A02', 'HN-A03'],
    details: [
      mkDetail('HN-A02', { depth: 12.5, width: 300, radius: 3000, ensure: 95, seed: 1 }),
      mkDetail('HN-A03', { depth: 12.0, width: 280, radius: 2500, ensure: 95, seed: 4 })
    ],
    survey: [{ content: '多波束全覆盖测深', scale: '1:2000', times: 2, when: '2026-03 / 2026-09', workload: '412 km²' }],
    dredge: [{ part: 'HN-A02 K4+200–K5+100 浅点', bed: '粉砂', volume: 12.6, vessel: '海疏 02', duration: '25 天' }],
    beacon: [{ beacon: '琼北 1# 灯浮', work: '更换电池、复位', at: '2026-06' }],
    resources: [{ name: '测量船 海测 01', qty: '1 艘', note: '年度租赁' }, { name: '挖泥船 海疏 02', qty: '1 艘', note: '按需调用' }],
    attachments: [{ name: '2026年度养护计划大纲.pdf', size: '1.2 MB', at: dtime(2025, 11, 18, 9, 20) }],
    versionHistory: [
      { version: 'v1.0', at: dtime(2025, 11, 18, 9, 30), by: '林海', note: '初稿上报' },
      { version: 'v1.1', at: dtime(2025, 11, 24, 15, 0), by: '林海', note: '按退回意见补充 A03 分月目标' },
      { version: 'v1.2', at: dtime(2025, 11, 26, 10, 0), by: '陈晓（海口分局）', note: '审核通过并批复' }
    ]
  },
  {
    id: 'PL-2026-010',
    code: 'HN-YH-2026-010',
    name: '2026 年海安港航道维护性疏浚（专项）',
    cycle: 'special',
    version: 'v1.1',
    status: 'approved',
    unitId: 'XE',
    from: dstr(2026, 11, 1),
    to: dstr(2026, 12, 20),
    createdAt: dtime(2026, 10, 9, 10, 20),
    createdBy: '周成（徐闻航道处）',
    submittedAt: dtime(2026, 10, 12, 9, 0),
    approvedAt: dtime(2026, 10, 20, 14, 30),
    issuedAt: null,
    parentCode: 'HN-YH-2026-000',
    parentVersion: 'v1.0',
    basis: '海安港航道 2026 年汛后浅点测量报告（2026-09-28）',
    scope: '海安港航道 K0+000–K5+400，重点 K1+800–K2+600',
    remark: '待下达；疏浚船舶排班与测绘任务存在时间重叠，见汇编冲突 CF-2026-031。',
    segCodes: ['HN-B02'],
    details: [mkDetail('HN-B02', { depth: 8.0, width: 150, radius: 700, ensure: 94, seed: 2 })],
    survey: [{ content: '疏浚前后水深测量', scale: '1:1000', times: 2, when: '2026-11-01 / 2026-12-15', workload: '18 km²' }],
    dredge: [{ part: 'K1+800–K2+600', bed: '细砂', volume: 8.4, vessel: '海疏 03', duration: '18 天' }],
    beacon: [],
    resources: [{ name: '挖泥船 海疏 03', qty: '1 艘', note: '需与海测 01 错峰' }],
    attachments: [{ name: '海安港浅点测量报告.pdf', size: '3.4 MB', at: dtime(2026, 10, 9, 10, 0) }],
    versionHistory: [
      { version: 'v1.0', at: dtime(2026, 10, 9, 10, 20), by: '周成', note: '初稿' },
      { version: 'v1.1', at: dtime(2026, 10, 20, 14, 30), by: '陈晓', note: '工程量按测量报告修正为 8.4 万方' }
    ]
  },
  {
    id: 'PL-2026-007',
    code: 'HN-YH-2026-007',
    name: '2026 年 11 月海口湾航道疏浚计划',
    cycle: 'month',
    version: 'v2.0',
    status: 'issued',
    unitId: 'QZ',
    from: dstr(2026, 11, 1),
    to: dstr(2026, 11, 30),
    createdAt: dtime(2026, 10, 15, 8, 50),
    createdBy: '林海（琼州海峡航道养护中心）',
    submittedAt: dtime(2026, 10, 18, 11, 0),
    approvedAt: dtime(2026, 10, 24, 16, 20),
    issuedAt: dtime(2026, 10, 27, 9, 0),
    parentCode: 'HN-YH-2026-001',
    parentVersion: 'v1.2',
    basis: 'HN-YH-2026-001 年度计划分解；10 月浅点复核',
    scope: '海口湾航道 K2+100–K3+400',
    remark: 'v2.0 按调整单 AD-2026-004 将方量由 5.2 万方下调为 4.6 万方。',
    segCodes: ['HN-A01'],
    details: [mkDetail('HN-A01', { depth: 8.4, width: 180, radius: 1200, ensure: 98, seed: 5 })],
    survey: [],
    dredge: [{ part: 'K2+100–K3+400', bed: '淤泥质粉砂', volume: 4.6, vessel: '海疏 02', duration: '14 天' }],
    beacon: [{ beacon: '海口湾 3# 灯浮', work: '疏浚期临时移位并复位', at: '2026-11-05 至 2026-11-20' }],
    resources: [{ name: '挖泥船 海疏 02', qty: '1 艘', note: '' }],
    attachments: [{ name: '10月浅点复核表.xlsx', size: '86 KB', at: dtime(2026, 10, 15, 8, 40) }],
    versionHistory: [
      { version: 'v1.0', at: dtime(2026, 10, 15, 8, 50), by: '林海', note: '初稿' },
      { version: 'v2.0', at: dtime(2026, 10, 27, 9, 0), by: '陈晓', note: '调整方量后重新下达' }
    ]
  },
  {
    id: 'PL-2026-014',
    code: 'HN-YH-2026-014',
    name: '2026 年洋浦港支航道测绘计划',
    cycle: 'quarter',
    version: 'v1.0',
    status: 'pending',
    unitId: 'QZ',
    from: dstr(2026, 10, 1),
    to: dstr(2026, 12, 31),
    createdAt: dtime(2026, 11, 24, 15, 40),
    createdBy: '林海（琼州海峡航道养护中心）',
    submittedAt: dtime(2026, 11, 27, 10, 5),
    approvedAt: null,
    issuedAt: null,
    parentCode: 'HN-YH-2026-001',
    parentVersion: 'v1.2',
    basis: '季度测绘轮次；洋浦港支航道 2026 年未开展全覆盖测深',
    scope: '洋浦港支航道 K0+000–K2+600',
    remark: '等待海口分局审核；测绘船舶档期需与海安港疏浚错峰。',
    segCodes: ['HN-C01'],
    details: [mkDetail('HN-C01', { depth: 11.0, width: 200, radius: 1500, ensure: 96, seed: 3 })],
    survey: [{ content: '多波束全覆盖测深 + 侧扫声呐', scale: '1:2000', times: 1, when: '2026-12-05 至 2026-12-18', workload: '26 km²' }],
    dredge: [],
    beacon: [],
    resources: [{ name: '测量船 海测 01', qty: '1 艘', note: '12-05 至 12-18 全时占用' }],
    attachments: [{ name: '洋浦港支航道测深任务书.docx', size: '240 KB', at: dtime(2026, 11, 24, 15, 20) }],
    versionHistory: [{ version: 'v1.0', at: dtime(2026, 11, 24, 15, 40), by: '林海', note: '初稿上报' }]
  },
  {
    id: 'PL-2026-016',
    code: 'HN-YH-2026-016',
    name: '2026 年 12 月秀英港航标养护计划',
    cycle: 'month',
    version: 'v0.3',
    status: 'draft',
    unitId: 'XY',
    from: dstr(2026, 12, 1),
    to: dstr(2026, 12, 31),
    createdAt: dtime(2026, 11, 29, 9, 10),
    // 演示「检查计划」：此草稿刻意包含五类问题（上级版本不一致 / 周期越界 / 重复明细 / 同航段同月目标冲突 / 缺失基准）
    createdBy: '吴敏（秀英航道处）',
    submittedAt: null,
    approvedAt: null,
    issuedAt: null,
    parentCode: 'HN-YH-2026-010',
    parentVersion: 'v1.0',
    basis: '秀英港进港航道航标月度巡检安排',
    scope: '秀英港进港航道 K0+000–K3+200 沿线 6 座灯浮',
    remark: '草稿，检查计划未通过，需修正后再提交。',
    segCodes: ['HN-B01'],
    details: [
      mkDetail('HN-B01', { depth: 9.5, width: 160, radius: 900, ensure: 96, datum: '', seed: 2, start: dstr(2026, 11, 20) }),
      mkDetail('HN-B01', { depth: 9.5, width: 160, radius: 900, ensure: 96, seed: 2, months: monthCells(9.5, 2).map((c, i) => (i === 5 ? { v: 9.9, note: '' } : c)) })
    ],
    survey: [],
    dredge: [],
    beacon: [
      { beacon: '秀英 1# 灯浮', work: '灯器检修、锚链探摸', at: '2026-12-08' },
      { beacon: '秀英 4# 灯浮', work: '更换太阳能板', at: '2026-12-15' }
    ],
    resources: [{ name: '航标船 海标 01', qty: '1 艘', note: '' }],
    attachments: [],
    versionHistory: [{ version: 'v0.3', at: dtime(2026, 11, 29, 9, 10), by: '吴敏', note: '补充 4# 灯浮作业内容' }]
  },
  {
    id: 'PL-2026-018',
    code: 'HN-YH-2026-018',
    name: '2026 年第四季度八所港航道养护计划',
    cycle: 'quarter',
    version: 'v1.0',
    status: 'pending',
    unitId: 'BS1',
    from: dstr(2026, 10, 1),
    to: dstr(2026, 12, 31),
    createdAt: dtime(2026, 11, 26, 14, 0),
    createdBy: '黄强（八所航道处）',
    submittedAt: dtime(2026, 11, 28, 9, 40),
    approvedAt: null,
    issuedAt: null,
    parentCode: 'HN-YH-2026-000',
    parentVersion: 'v1.0',
    basis: '八所港航道季度养护安排；2026 年台风后扫测结果',
    scope: '八所港航道 K0+000–K3+600',
    remark: '等待八所分局审核。',
    segCodes: ['HN-E01'],
    details: [mkDetail('HN-E01', { depth: 10.2, width: 190, radius: 1300, ensure: 95, seed: 7 })],
    survey: [{ content: '单波束断面复测', scale: '1:1000', times: 1, when: '2026-11-10', workload: '9 km²' }],
    dredge: [{ part: 'K2+400–K2+900 回淤段', bed: '珊瑚碎屑混砂', volume: 2.1, vessel: '海疏 05', duration: '9 天' }],
    beacon: [{ beacon: '八所 2# 灯桩', work: '基础加固', at: '2026-12-02' }],
    resources: [{ name: '挖泥船 海疏 05', qty: '1 艘', note: '' }],
    attachments: [{ name: '八所港台风后扫测成果.pdf', size: '5.1 MB', at: dtime(2026, 11, 26, 13, 40) }],
    versionHistory: [{ version: 'v1.0', at: dtime(2026, 11, 26, 14, 0), by: '黄强', note: '初稿上报' }]
  },
  {
    id: 'PL-2025-004',
    code: 'HN-YH-2025-004',
    name: '2025 年度琼州海峡主航道养护计划',
    cycle: 'year',
    version: 'v3.0',
    status: 'expired',
    unitId: 'QZ',
    from: dstr(2025, 1, 1),
    to: dstr(2025, 12, 31),
    createdAt: dtime(2024, 11, 12, 9, 0),
    createdBy: '林海（琼州海峡航道养护中心）',
    submittedAt: dtime(2024, 11, 15, 10, 30),
    approvedAt: dtime(2024, 11, 22, 15, 0),
    issuedAt: dtime(2024, 11, 25, 9, 0),
    parentCode: '',
    parentVersion: '',
    basis: '2025 年度养护计划大纲',
    scope: '琼州海峡主航道北段、南段',
    remark: '已过期，仅作历史版本与复制来源。',
    segCodes: ['HN-A02', 'HN-A03'],
    details: [
      mkDetail('HN-A02', { depth: 12.3, width: 300, radius: 3000, ensure: 95, seed: 2 }),
      mkDetail('HN-A03', { depth: 11.8, width: 280, radius: 2500, ensure: 94, seed: 5 })
    ],
    survey: [{ content: '多波束全覆盖测深', scale: '1:2000', times: 2, when: '2025-03 / 2025-09', workload: '410 km²' }],
    dredge: [{ part: 'HN-A03 K6+100–K6+800', bed: '中砂', volume: 15.2, vessel: '海疏 02', duration: '28 天' }],
    beacon: [],
    resources: [{ name: '测量船 海测 01', qty: '1 艘', note: '' }],
    attachments: [{ name: '2025年度养护计划（批复版）.pdf', size: '1.8 MB', at: dtime(2024, 11, 25, 9, 0) }],
    versionHistory: [
      { version: 'v1.0', at: dtime(2024, 11, 12, 9, 0), by: '林海', note: '初稿' },
      { version: 'v2.0', at: dtime(2024, 11, 20, 11, 0), by: '林海', note: '补充工程量' },
      { version: 'v3.0', at: dtime(2025, 7, 8, 10, 0), by: '陈晓', note: '年中调整后换版' }
    ]
  },
  {
    id: 'PL-2026-020',
    code: 'HN-YH-2026-020',
    name: '2026 年 12 月琼州海峡主航道测绘计划',
    cycle: 'month',
    version: 'v1.0',
    status: 'draft',
    unitId: 'QZ',
    from: dstr(2026, 12, 1),
    to: dstr(2026, 12, 31),
    createdAt: dtime(2026, 11, 30, 8, 40),
    createdBy: '林海（琼州海峡航道养护中心）',
    submittedAt: null,
    approvedAt: null,
    issuedAt: null,
    parentCode: 'HN-YH-2026-001',
    parentVersion: 'v1.2',
    basis: 'HN-YH-2026-001 年度测绘第 2 测次',
    scope: '主航道北段 K0+000–K12+800',
    remark: '',
    segCodes: ['HN-A02'],
    details: [mkDetail('HN-A02', { depth: 12.5, width: 300, radius: 3000, ensure: 95, seed: 8 })],
    survey: [{ content: '多波束全覆盖测深', scale: '1:2000', times: 1, when: '2026-12-12 至 2026-12-22', workload: '128 km²' }],
    dredge: [],
    beacon: [],
    resources: [{ name: '测量船 海测 01', qty: '1 艘', note: '12-12 至 12-22' }],
    attachments: [],
    versionHistory: [{ version: 'v1.0', at: dtime(2026, 11, 30, 8, 40), by: '林海', note: '新建草稿' }]
  }
])
export function planById(id) { return PLANS.find((p) => p.id === id) || null }
export function planByCode(code) { return PLANS.find((p) => p.code === code) || null }
export function planStatusLabel(p) { return dictOf('planStatus', p.status).label }

// 计划目录树：年度 → 季度 → 月份；专项计划单列（关联周期写在副标题）
export function planTree() {
  const years = {}
  const special = []
  PLANS.forEach((p) => {
    if (p.status === 'expired' && p.cycle === 'year') { /* 仍进年度节点，标已失效 */ }
    if (p.cycle === 'special') { special.push(p); return }
    const y = new Date(p.from).getFullYear()
    const k = String(y)
    if (!years[k]) years[k] = { key: 'Y' + k, label: y + ' 年', kind: 'year', plans: [], children: {} }
    years[k].plans.push(p)
    const qn = Math.floor(new Date(p.from).getMonth() / 3) + 1
    const qk = 'Q' + qn
    if (!years[k].children[qk]) years[k].children[qk] = { key: 'Y' + k + qk, label: '第 ' + qn + ' 季度', kind: 'quarter', plans: [], children: {} }
    years[k].children[qk].plans.push(p)
    const mn = new Date(p.from).getMonth() + 1
    const mk = 'M' + mn
    if (!years[k].children[qk].children[mk]) years[k].children[qk].children[mk] = { key: 'Y' + k + qk + mk, label: mn + ' 月', kind: 'month', plans: [], children: {} }
    years[k].children[qk].children[mk].plans.push(p)
  })
  const out = []
  Object.keys(years).sort().reverse().forEach((k) => {
    const y = years[k]
    y.children = Object.keys(y.children).sort().map((qk) => {
      const q = y.children[qk]
      q.children = Object.keys(q.children).sort((a, b) => parseInt(a.slice(1)) - parseInt(b.slice(1))).map((mk) => {
        const mo = q.children[mk]
        mo.children = []
        return mo
      })
      return q
    })
    out.push(y)
  })
  if (special.length) out.push({ key: 'SPECIAL', label: '专项计划', kind: 'special', plans: special, children: [] })
  return out
}

// ---------- 检查计划（五项规则，逐行给出定位目标） ----------
export const CHECK_ITEMS = [
  { key: 'parent', label: '上级计划版本', desc: '引用的上级计划版本是否仍为现行版本' },
  { key: 'period', label: '周期越界', desc: '明细起止日期是否落在计划周期内' },
  { key: 'duplicate', label: '重复明细', desc: '同一航段是否被重复纳入' },
  { key: 'conflict', label: '同航段同月目标冲突', desc: '同一航段同一月份出现两个水深目标' },
  { key: 'datum', label: '缺失基准', desc: '水深目标是否缺水位基准或计量单位' }
]
export function checkPlan(plan) {
  const findings = []
  if (!plan) return { ok: false, findings: findings, counts: { block: 0, warn: 0 } }
  // 1 上级计划版本
  if (plan.parentCode) {
    const parent = planByCode(plan.parentCode)
    if (!parent) {
      findings.push({ key: 'parent', level: 'warn', text: '上级计划 ' + plan.parentCode + ' 不存在，无法核对版本', targets: [] })
    } else if (parent.version !== plan.parentVersion) {
      findings.push({
        key: 'parent', level: 'block',
        text: '上级计划 ' + parent.code + ' 现行版本为 ' + parent.version + '，本计划引用的是 ' + plan.parentVersion,
        targets: [{ seg: plan.segCodes[0], month: null }]
      })
    }
  }
  // 2 周期越界
  plan.details.forEach((d) => {
    if (d.start && d.start < plan.from) {
      findings.push({ key: 'period', level: 'block', text: d.segName + ' 明细起始 ' + fmtDate(d.start) + ' 早于计划开始 ' + fmtDate(plan.from), targets: [{ seg: d.seg, month: null }] })
    }
    if (d.end && d.end > plan.to) {
      findings.push({ key: 'period', level: 'block', text: d.segName + ' 明细结束 ' + fmtDate(d.end) + ' 晚于计划结束 ' + fmtDate(plan.to), targets: [{ seg: d.seg, month: null }] })
    }
  })
  // 3 重复明细 / 4 同航段同月目标冲突
  const seen = {}
  const monthSeen = {}
  plan.details.forEach((d) => {
    if (seen[d.seg]) {
      findings.push({ key: 'duplicate', level: 'warn', text: d.segName + '（' + d.seg + '）在计划明细中出现 ' + (seen[d.seg] + 1) + ' 次', targets: [{ seg: d.seg, month: null }] })
    }
    seen[d.seg] = (seen[d.seg] || 0) + 1
    d.months.forEach((cell, i) => {
      if (cell.v === null || cell.v === undefined) return
      const mk = d.seg + '#' + i
      if (monthSeen[mk] !== undefined && monthSeen[mk] !== cell.v) {
        findings.push({ key: 'conflict', level: 'warn', text: d.segName + ' ' + (i + 1) + ' 月出现两个水深目标：' + monthSeen[mk] + ' m 与 ' + cell.v + ' m', targets: [{ seg: d.seg, month: i }] })
      } else {
        monthSeen[mk] = cell.v
      }
    })
  })
  // 5 缺失基准
  plan.details.forEach((d) => {
    if (!d.datum) {
      findings.push({ key: 'datum', level: 'block', text: d.segName + ' 水深目标缺少水位基准，无法与实测值比对', targets: [{ seg: d.seg, month: null }] })
    }
  })
  const block = findings.filter((f) => f.level === 'block').length
  const warn = findings.filter((f) => f.level === 'warn').length
  return { ok: findings.length === 0, findings: findings, counts: { block: block, warn: warn } }
}

// 复制历史计划：清空审批与执行记录，保留明细供复核
export function copyPlan(src) {
  if (!src) return null
  const copy = JSON.parse(JSON.stringify(src))
  const now = Date.now()
  return Object.assign({}, copy, {
    id: 'PL-DRAFT-' + now,
    code: 'HN-YH-' + new Date().getFullYear() + '-D' + String(PLANS.length + 1).padStart(3, '0'),
    name: src.name + '（复制）',
    version: 'v0.1',
    status: 'draft',
    createdAt: now,
    createdBy: '当前用户',
    submittedAt: null,
    approvedAt: null,
    issuedAt: null,
    versionHistory: [{ version: 'v0.1', at: now, by: '当前用户', note: '由 ' + src.code + ' ' + src.version + ' 复制，审批与执行记录已清空，请复核日期与工程量' }],
    remark: '复制自 ' + src.code + ' ' + src.version + '，需复核计划日期与明细后再提交。',
    copiedFrom: src.code
  })
}

export function savePlan(next) {
  const i = PLANS.findIndex((p) => p.id === next.id)
  if (i >= 0) PLANS.splice(i, 1, next)
  else PLANS.unshift(next)
  return next
}
export function submitPlan(plan) {
  plan.status = 'pending'
  plan.submittedAt = Date.now()
  plan.version = plan.version === 'v0.1' ? 'v1.0' : plan.version
  plan.versionHistory = (plan.versionHistory || []).concat([{ version: plan.version, at: Date.now(), by: '当前用户', note: '提交上报' }])
  return plan
}

// ---------- 审批批次 / 下达 / 批复 ----------
// 一条记录 = 一个「计划版本 × 上报批次」；同一计划换版重新上报会生成新记录，旧记录保留可回看
export const APPROVALS = reactive([
  {
    id: 'AP-2026-0121',
    planId: 'PL-2026-014',
    planCode: 'HN-YH-2026-014',
    planName: '2026 年洋浦港支航道测绘计划',
    version: 'v1.0',
    batch: 'BB-20261127-02',
    node: '海口分局审核',
    submittedAt: dtime(2026, 11, 27, 10, 5),
    handler: '陈晓',
    handlerUnit: 'HK',
    status: 'pending',
    mine: false,
    children: [
      { code: 'HN-YH-2026-014', name: '洋浦港支航道测绘计划', version: 'v1.0', unitId: 'QZ', included: true, qty: '26 km²' }
    ],
    targets: [
      { seg: 'HN-C01', metric: '维护水深', plan: '11.0 m', basis: '理论最低潮面', compare: '现状 10.9 m' },
      { seg: 'HN-C01', metric: '维护水深保证率', plan: '96%', basis: '按季度', compare: '上季 95.4%' }
    ],
    quantities: [
      { item: '多波束测深', plan: '26 km²', reported: '26 km²' },
      { item: '侧扫声呐', plan: '26 km²', reported: '26 km²' }
    ],
    conflicts: [
      { level: 'notice', text: '测量船 海测 01 在 12-12 10:00–11:00 与海安港疏浚测绘任务重叠（CF-2026-031 资源冲突）' }
    ],
    attachments: [{ name: '洋浦港支航道测深任务书.docx', size: '240 KB', at: dtime(2026, 11, 24, 15, 20) }],
    timeline: [
      { at: dtime(2026, 11, 24, 15, 40), actor: '林海', action: '创建计划', note: 'v1.0' },
      { at: dtime(2026, 11, 27, 10, 5), actor: '林海', action: '提交上报', note: '批次 BB-20261127-02，快照已固定' },
      { at: dtime(2026, 11, 27, 10, 6), actor: '系统', action: '进入审核节点', note: '海口分局 · 陈晓' }
    ],
    dispatch: { status: 'none', batch: '', at: null, receivers: [] },
    reply: null
  },
  {
    id: 'AP-2026-0122',
    planId: 'PL-2026-018',
    planCode: 'HN-YH-2026-018',
    planName: '2026 年第四季度八所港航道养护计划',
    version: 'v1.0',
    batch: 'BB-20261128-01',
    node: '八所分局审核',
    submittedAt: dtime(2026, 11, 28, 9, 40),
    handler: '黄强',
    handlerUnit: 'BS',
    status: 'pending',
    mine: false,
    children: [
      { code: 'HN-YH-2026-018', name: '第四季度八所港航道养护计划', version: 'v1.0', unitId: 'BS1', included: true, qty: '9 km² / 2.1 万方' }
    ],
    targets: [
      { seg: 'HN-E01', metric: '维护水深', plan: '10.2 m', basis: '理论最低潮面', compare: '现状 10.0 m' },
      { seg: 'HN-E01', metric: '维护水深保证率', plan: '95%', basis: '按季度', compare: '上季 94.1%' }
    ],
    quantities: [
      { item: '单波束断面复测', plan: '9 km²', reported: '9 km²' },
      { item: '疏浚方量', plan: '2.1 万方', reported: '2.1 万方' }
    ],
    conflicts: [
      { level: 'notice', text: '疏浚船 海疏 05 与航标作业同周，人员不重叠，时间需错峰' }
    ],
    attachments: [{ name: '八所港台风后扫测成果.pdf', size: '5.1 MB', at: dtime(2026, 11, 26, 13, 40) }],
    timeline: [
      { at: dtime(2026, 11, 26, 14, 0), actor: '黄强', action: '创建计划', note: 'v1.0' },
      { at: dtime(2026, 11, 28, 9, 40), actor: '黄强', action: '提交上报', note: '批次 BB-20261128-01' }
    ],
    dispatch: { status: 'none', batch: '', at: null, receivers: [] },
    reply: null
  },
  {
    id: 'AP-2026-0118',
    planId: 'PL-2026-010',
    planCode: 'HN-YH-2026-010',
    planName: '2026 年海安港航道维护性疏浚（专项）',
    version: 'v1.1',
    batch: 'BB-20261020-01',
    node: '已批复',
    submittedAt: dtime(2026, 10, 12, 9, 0),
    handler: '陈晓',
    handlerUnit: 'HK',
    status: 'approved',
    mine: true,
    children: [
      { code: 'HN-YH-2026-010', name: '海安港航道维护性疏浚（专项）', version: 'v1.1', unitId: 'XE', included: true, qty: '18 km² / 8.4 万方' }
    ],
    targets: [
      { seg: 'HN-B02', metric: '维护水深', plan: '8.0 m', basis: '理论最低潮面', compare: '现状 7.4 m' },
      { seg: 'HN-B02', metric: '维护水深保证率', plan: '94%', basis: '按季度', compare: '上季 92.8%' }
    ],
    quantities: [
      { item: '疏浚方量', plan: '8.4 万方', reported: '8.4 万方' },
      { item: '前后水深测量', plan: '18 km²', reported: '18 km²' }
    ],
    conflicts: [
      { level: 'block', text: '疏浚与测绘共用测量船 海测 01：12-12 10:00–11:00 重叠 1 小时（CF-2026-031）' }
    ],
    attachments: [{ name: '海安港浅点测量报告.pdf', size: '3.4 MB', at: dtime(2026, 10, 9, 10, 0) }],
    timeline: [
      { at: dtime(2026, 10, 9, 10, 20), actor: '周成', action: '创建计划', note: 'v1.0' },
      { at: dtime(2026, 10, 12, 9, 0), actor: '周成', action: '提交上报', note: '批次 BB-20261012-01' },
      { at: dtime(2026, 10, 16, 15, 0), actor: '陈晓', action: '退回补充', note: '工程量与测量报告不一致，请按报告修正' },
      { at: dtime(2026, 10, 18, 11, 0), actor: '周成', action: '重新提交', note: 'v1.1，批次沿用 BB-20261012-01' },
      { at: dtime(2026, 10, 20, 14, 30), actor: '陈晓', action: '审核通过', note: '批复文号 琼航养批〔2026〕18 号' }
    ],
    dispatch: {
      status: 'resent',
      batch: 'BB-20261020-01',
      at: dtime(2026, 10, 22, 9, 0),
      receivers: [
        { unitId: 'XE', unit: '徐闻航道处', status: '已接收' },
        { unitId: 'QZ', unit: '琼州海峡航道养护中心', status: '待重发' }
      ]
    },
    reply: {
      no: '琼航养批〔2026〕18 号',
      basis: '《航道养护技术规范》JTS 320-3-2023；处务会 2026 年第 10 次',
      effectAt: dtime(2026, 11, 1),
      receivers: [
        { unitId: 'XE', unit: '徐闻航道处', role: '主办' },
        { unitId: 'QZ', unit: '琼州海峡航道养护中心', role: '配合' }
      ],
      version: 'v1.1'
    }
  },
  {
    id: 'AP-2026-0108',
    planId: 'PL-2026-001',
    planCode: 'HN-YH-2026-001',
    planName: '2026 年度琼州海峡主航道养护计划',
    version: 'v1.2',
    batch: 'BB-20251126-01',
    node: '已下达',
    submittedAt: dtime(2025, 11, 20, 16, 10),
    handler: '陈晓',
    handlerUnit: 'HK',
    status: 'issued',
    mine: true,
    children: [
      { code: 'HN-YH-2026-001', name: '2026 年度琼州海峡主航道养护计划', version: 'v1.2', unitId: 'QZ', included: true, qty: '412 km²' }
    ],
    targets: [
      { seg: 'HN-A02', metric: '维护水深', plan: '12.5 m', basis: '理论最低潮面', compare: '现状 12.4 m' },
      { seg: 'HN-A03', metric: '维护水深', plan: '12.0 m', basis: '理论最低潮面', compare: '现状 11.9 m' }
    ],
    quantities: [{ item: '多波束测深', plan: '412 km²', reported: '412 km²' }],
    conflicts: [],
    attachments: [{ name: '2026年度养护计划大纲.pdf', size: '1.2 MB', at: dtime(2025, 11, 18, 9, 20) }],
    timeline: [
      { at: dtime(2025, 11, 18, 9, 30), actor: '林海', action: '创建计划', note: 'v1.0' },
      { at: dtime(2025, 11, 20, 16, 10), actor: '林海', action: '提交上报', note: '批次 BB-20251120-01' },
      { at: dtime(2025, 11, 24, 15, 0), actor: '林海', action: '按意见补充', note: 'v1.1 增加 A03 分月目标' },
      { at: dtime(2025, 11, 26, 10, 0), actor: '陈晓', action: '审核通过', note: '批复文号 琼航养批〔2025〕42 号' },
      { at: dtime(2025, 11, 28, 9, 15), actor: '陈晓', action: '下达', note: '批次 BB-20251126-01，2 个接收单位均已接收' }
    ],
    dispatch: {
      status: 'received',
      batch: 'BB-20251126-01',
      at: dtime(2025, 11, 28, 9, 15),
      receivers: [
        { unitId: 'QZ', unit: '琼州海峡航道养护中心', status: '已接收' },
        { unitId: 'XE', unit: '徐闻航道处', status: '已接收' }
      ]
    },
    reply: {
      no: '琼航养批〔2025〕42 号',
      basis: '《航道养护技术规范》JTS 320-3-2023；2026 年度计划大纲',
      effectAt: dtime(2026, 1, 1),
      receivers: [
        { unitId: 'QZ', unit: '琼州海峡航道养护中心', role: '主办' },
        { unitId: 'XE', unit: '徐闻航道处', role: '主办' }
      ],
      version: 'v1.2'
    }
  },
  {
    id: 'AP-2026-0107',
    planId: 'PL-2026-007',
    planCode: 'HN-YH-2026-007',
    planName: '2026 年 11 月海口湾航道疏浚计划',
    version: 'v2.0',
    batch: 'BB-20261027-01',
    node: '已下达',
    submittedAt: dtime(2026, 10, 18, 11, 0),
    handler: '陈晓',
    handlerUnit: 'HK',
    status: 'issued',
    mine: true,
    children: [{ code: 'HN-YH-2026-007', name: '11 月海口湾航道疏浚计划', version: 'v2.0', unitId: 'QZ', included: true, qty: '4.6 万方' }],
    targets: [{ seg: 'HN-A01', metric: '维护水深', plan: '8.4 m', basis: '理论最低潮面', compare: '现状 8.1 m' }],
    quantities: [{ item: '疏浚方量', plan: '4.6 万方', reported: '4.6 万方' }],
    conflicts: [],
    attachments: [{ name: '10月浅点复核表.xlsx', size: '86 KB', at: dtime(2026, 10, 15, 8, 40) }],
    timeline: [
      { at: dtime(2026, 10, 15, 8, 50), actor: '林海', action: '创建计划', note: 'v1.0' },
      { at: dtime(2026, 10, 18, 11, 0), actor: '林海', action: '提交上报', note: '批次 BB-20261018-01' },
      { at: dtime(2026, 10, 24, 16, 20), actor: '陈晓', action: '审核通过', note: '批复文号 琼航养批〔2026〕21 号' },
      { at: dtime(2026, 10, 27, 9, 0), actor: '陈晓', action: '下达', note: '调整后换版 v2.0，批次 BB-20261027-01' }
    ],
    dispatch: {
      status: 'received',
      batch: 'BB-20261027-01',
      at: dtime(2026, 10, 27, 9, 0),
      receivers: [{ unitId: 'QZ', unit: '琼州海峡航道养护中心', status: '已接收' }]
    },
    reply: {
      no: '琼航养批〔2026〕21 号',
      basis: '10 月浅点复核表；年度计划 HN-YH-2026-001',
      effectAt: dtime(2026, 11, 1),
      receivers: [{ unitId: 'QZ', unit: '琼州海峡航道养护中心', role: '主办' }],
      version: 'v2.0'
    }
  },
  {
    id: 'AP-2026-0103',
    planId: 'PL-2026-016',
    planCode: 'HN-YH-2026-016',
    planName: '2026 年 12 月秀英港航标养护计划',
    version: 'v0.2',
    batch: 'BB-20261125-03',
    node: '已退回',
    submittedAt: dtime(2026, 11, 25, 16, 30),
    handler: '吴敏',
    handlerUnit: 'XY',
    status: 'returned',
    mine: true,
    children: [{ code: 'HN-YH-2026-016', name: '12 月秀英港航标养护计划', version: 'v0.2', unitId: 'XY', included: true, qty: '6 座灯浮' }],
    targets: [{ seg: 'HN-B01', metric: '维护水深', plan: '9.5 m', basis: '理论最低潮面', compare: '现状 9.4 m' }],
    quantities: [{ item: '航标养护', plan: '6 座', reported: '6 座' }],
    conflicts: [{ level: 'notice', text: '明细缺少水位基准，无法与实测比对' }],
    attachments: [],
    timeline: [
      { at: dtime(2026, 11, 24, 10, 0), actor: '吴敏', action: '创建计划', note: 'v0.2' },
      { at: dtime(2026, 11, 25, 16, 30), actor: '吴敏', action: '提交上报', note: '批次 BB-20261125-03' },
      { at: dtime(2026, 11, 27, 11, 20), actor: '陈晓', action: '退回补充', note: '缺少水位基准与 4# 灯浮作业内容，补齐后重新提交' }
    ],
    dispatch: { status: 'none', batch: '', at: null, receivers: [] },
    reply: null
  }
])
export function approvalsOf(scope) {
  if (scope === 'mine') return APPROVALS.filter((a) => a.mine)
  if (scope === 'todo') return APPROVALS.filter((a) => a.status === 'pending')
  if (scope === 'approved') return APPROVALS.filter((a) => a.status === 'approved' || a.status === 'issued')
  return APPROVALS
}
export function approvalById(id) { return APPROVALS.find((a) => a.id === id) || null }
export function approveStep(ap, note) {
  ap.status = 'approved'
  ap.node = '待下达'
  ap.timeline.push({ at: Date.now(), actor: roleLabel(), action: '审核通过', note: note || '同意上报内容' })
  const plan = planById(ap.planId)
  if (plan) { plan.status = 'approved'; plan.approvedAt = Date.now() }
  const included = (ap.children || []).filter((c) => c.included)
  const recv = (included.length ? included : [{ unitId: 'QZ' }]).map((c) => ({ unitId: c.unitId, unit: unitName(c.unitId), role: '主办' }))
  if (!ap.reply) {
    ap.reply = {
      no: '琼航养批〔2026〕' + (40 + APPROVALS.length) + ' 号',
      basis: '《航道养护技术规范》JTS 320-3-2023；本次审核意见',
      effectAt: NOW + 7 * DAY,
      version: ap.version,
      scope: included.map((c) => c.code).join('、') || ap.planCode,
      receivers: recv
    }
  }
  ap.timeline.push({ at: Date.now(), actor: roleLabel(), action: '生成批复预览', note: ap.reply.no + ' · 生效 ' + fmtDate(ap.reply.effectAt) + ' · 待下达' })
  return ap
}
export function returnStep(ap, note) {
  ap.status = 'returned'
  ap.node = '已退回'
  ap.timeline.push({ at: Date.now(), actor: '当前用户', action: '退回补充', note: note || '请补充后重新提交' })
  const plan = planById(ap.planId)
  if (plan) { plan.status = 'draft' }
  return ap
}
export function issueStep(ap, receivers) {
  ap.status = 'issued'
  ap.node = '已下达'
  ap.dispatch = {
    status: 'sent',
    batch: ap.dispatch && ap.dispatch.batch ? ap.dispatch.batch : 'BB-' + ap.batch.slice(3),
    at: Date.now(),
    receivers: (receivers && receivers.length ? receivers : [{ unitId: 'QZ', unit: '琼州海峡航道养护中心' }]).map((r) => ({ unitId: r.unitId, unit: r.unit || unitName(r.unitId), status: '已发送' }))
  }
  ap.reply = ap.reply || {
    no: '琼航养批〔2026〕' + (30 + APPROVALS.length) + ' 号',
    basis: '按审核意见批复',
    effectAt: NOW + 2 * DAY,
    receivers: ap.dispatch.receivers.map((r) => ({ unitId: r.unitId, unit: r.unit, role: '主办' })),
    version: ap.version
  }
  ap.timeline.push({ at: Date.now(), actor: '当前用户', action: '下达', note: '批次 ' + ap.dispatch.batch })
  const plan = planById(ap.planId)
  if (plan) { plan.status = 'issued'; plan.issuedAt = Date.now() }
  return ap
}
export function resendDispatch(ap) {
  if (!ap.dispatch) return ap
  ap.dispatch.receivers = ap.dispatch.receivers.map((r) => (r.status === '待重发' ? Object.assign({}, r, { status: '已发送' }) : r))
  ap.dispatch.at = Date.now()
  ap.dispatch.status = ap.dispatch.receivers.every((r) => r.status === '已接收') ? 'received' : 'resent'
  ap.timeline.push({ at: Date.now(), actor: '当前用户', action: '重发下达', note: '沿用原批次 ' + ap.dispatch.batch })
  return ap
}

// ---------- 调整申请（原值 vs 拟改值） ----------
export const ADJUSTMENTS = reactive([
  {
    id: 'AD-2026-004',
    planId: 'PL-2026-007',
    planCode: 'HN-YH-2026-007',
    planName: '2026 年 11 月海口湾航道疏浚计划',
    fromVersion: 'v1.0',
    toVersion: 'v2.0',
    applyAt: dtime(2026, 10, 26, 15, 0),
    effectAt: dtime(2026, 11, 1),
    applicant: '林海',
    approver: '陈晓',
    status: 'applied',
    items: [
      { seg: 'HN-A01', field: '疏浚方量', old: '5.2 万方', next: '4.6 万方' },
      { seg: 'HN-A01', field: '维护水深目标', old: '8.2 m', next: '8.4 m' }
    ],
    reason: '10 月浅点复核显示回淤量小于预测，且设计水深提高 0.2 m',
    basis: '《10 月浅点复核表》；设计单位 2026-10-14 技术联系单',
    impact: {
      schedule: '疏浚工期由 18 天缩短为 14 天，班次顺延 2 天',
      task: '2 条已生成任务需重编（TK-20261024-01、TK-20261024-02）',
      warning: '航道水深预警基线保持 8.2 m 不变，另行报批调整'
    },
    affected: [
      { type: '班次', id: 'SC-20261105-01', label: '海疏 02 · 11-05 疏浚班次', canView: true },
      { type: '任务', id: 'TK-20261024-01', label: '海口湾 K2+100–K2+800 疏浚', canView: true },
      { type: '预警基线', id: 'WL-HN-A01', label: '海口湾航道水深预警基线', canView: false }
    ],
    cancelled: {
      executed: [{ label: 'TK-20261024-01 已完成段落', action: '按 v1.0 保留当时方量依据，不追溯覆盖' }],
      unexecuted: [{ label: 'TK-20261024-02 未开工', action: '按 v2.0 重编任务单，原单作废' }]
    }
  },
  {
    id: 'AD-2026-006',
    planId: 'PL-2026-014',
    planCode: 'HN-YH-2026-014',
    planName: '2026 年洋浦港支航道测绘计划',
    fromVersion: 'v1.0',
    toVersion: 'v1.1',
    applyAt: dtime(2026, 11, 29, 9, 30),
    effectAt: null,
    applicant: '林海',
    approver: '',
    status: 'pending',
    items: [{ seg: 'HN-C01', field: '测绘时段', old: '12-05 至 12-18', next: '12-08 至 12-21' }],
    reason: '避开 12-12 10:00–11:00 与海安港疏浚测绘的测量船冲突',
    basis: 'CF-2026-031 冲突处理建议（错峰）',
    impact: {
      schedule: '测绘班次整体顺延 3 天',
      task: '候选任务尚未确认，无已生成任务受影响',
      warning: '无'
    },
    affected: [{ type: '班次', id: 'SC-20261212-01', label: '海测 01 · 12-12 测绘班次', canView: true }],
    cancelled: { executed: [], unexecuted: [] }
  },
  {
    id: 'AD-2026-003',
    planId: 'PL-2026-001',
    planCode: 'HN-YH-2026-001',
    planName: '2026 年度琼州海峡主航道养护计划',
    fromVersion: 'v1.1',
    toVersion: 'v1.2',
    applyAt: dtime(2025, 11, 23, 10, 0),
    effectAt: dtime(2026, 1, 1),
    applicant: '林海',
    approver: '陈晓',
    status: 'applied',
    items: [{ seg: 'HN-A03', field: '分月水深目标（7–9 月）', old: '11.8 m', next: '12.0 m' }],
    reason: '按退回意见补齐 A03 分月目标并统一到年度设计水深',
    basis: '海口分局退回意见（2025-11-22）',
    impact: { schedule: '无', task: '无', warning: '无' },
    affected: [],
    cancelled: { executed: [], unexecuted: [] }
  }
])
export function adjustOf(planId) { return ADJUSTMENTS.filter((a) => a.planId === planId) }
export function bumpVersion(v) {
  const m = /v(\d+)\.(\d+)/.exec(v || 'v1.0')
  if (!m) return 'v1.1'
  return 'v' + m[1] + '.' + (Number(m[2]) + 1)
}
export function planTasks(planId) { return TASKS.filter((t) => t.planId === planId) }
export function planShifts(planId) {
  const ids = planTasks(planId).map((t) => t.id)
  return SHIFTS.filter((s) => ids.indexOf(s.taskId) >= 0)
}
export function createAdjustment(plan, payload) {
  const n = ADJUSTMENTS.length + 5
  const tasks = planTasks(plan.id).filter((t) => t.status !== 'archived')
  const shifts = planShifts(plan.id)
  const ad = {
    id: 'AD-2026-0' + String(n).padStart(2, '0'),
    planId: plan.id,
    planCode: plan.code,
    planName: plan.name,
    fromVersion: plan.version,
    toVersion: bumpVersion(plan.version),
    applyAt: Date.now(),
    effectAt: null,
    applicant: roleLabel(),
    approver: '',
    status: 'pending',
    items: payload.items,
    reason: payload.reason,
    basis: payload.basis,
    impact: {
      schedule: shifts.length ? shifts.length + ' 条班次需顺延或换资源（' + shifts.map((s) => s.id).join('、') + '）' : '无已发布班次受影响',
      task: tasks.length ? tasks.length + ' 条未归档任务需核对' + (payload.recompile ? '并按新版本重编' : '（暂不重编）') : '无未完成任务受影响',
      warning: payload.warning || '无'
    },
    affected: payload.affected || [],
    cancelled: { executed: [], unexecuted: [] },
    checkTasks: [],
    notice: null,
    timeline: [{ at: Date.now(), actor: roleLabel(), action: '提交调整申请', note: payload.reason }]
  }
  ADJUSTMENTS.push(ad)
  return ad
}
export function applyAdjustment(ad) {
  ad.status = 'applied'
  ad.approver = roleLabel()
  ad.effectAt = Date.now()
  ad.timeline = (ad.timeline || []).concat([{ at: ad.effectAt, actor: roleLabel(), action: '批准生效', note: '建立新版本 ' + ad.toVersion }])
  const plan = planById(ad.planId)
  if (plan) {
    plan.version = ad.toVersion
    plan.versionHistory = (plan.versionHistory || []).concat([{ version: ad.toVersion, at: ad.effectAt, by: roleLabel(), note: '调整生效（' + ad.id + '）' }])
  }
  const tasks = planTasks(ad.planId).filter((t) => t.status !== 'archived')
  ad.notice = {
    at: ad.effectAt,
    to: (plan ? unitName(plan.unitId) : '责任单位') + ' · 调度排班岗 / 生产管理岗',
    status: '已推送',
    receipt: '待回执',
    text: '请核对未完成任务与新版本差异，需重编的在生产任务编制页发起变更'
  }
  ad.checkTasks = tasks.map((t) => ({ id: t.id, name: t.workPackage, status: t.status, due: t.to, check: '待核对' }))
  return ad
}
export function cancelAdjust(ad, note) {
  ad.status = 'cancelled'
  ad.cancelNote = note || '申请方撤销：未执行项恢复原值，已执行项保留当时依据，不追溯覆盖'
  const tasks = planTasks(ad.planId)
  const done = tasks.filter((t) => t.status === 'running' || t.status === 'toAccept' || t.status === 'archived' || (t.progress || 0) > 0)
  const todo = tasks.filter((t) => done.indexOf(t) < 0)
  const executed = done.map((t) => ({ label: t.id + ' ' + t.workPackage, action: '按原版本 ' + ad.fromVersion + ' 保留已完成量，不追溯覆盖' }))
    .concat((ad.affected || []).filter((a) => a.type === '班次').map((a) => ({ label: a.id + ' ' + a.label, action: '已发布班次保留，按实际执行记录结算' })))
  ad.cancelled = {
    executed: executed.length ? executed : [{ label: '无已执行项', action: '本次调整未产生执行记录' }],
    unexecuted: todo.length ? todo.map((t) => ({ label: t.id + ' ' + t.workPackage, action: '恢复按 ' + ad.fromVersion + ' 执行，本次调整作废' })) : [{ label: '无未执行项', action: '—' }]
  }
  ad.timeline = (ad.timeline || []).concat([{ at: Date.now(), actor: roleLabel(), action: '撤销调整申请', note: ad.cancelNote }])
  return ad
}

// 交接回执（归档视图用）
export const HANDOVERS = reactive([
  { at: dtime(2025, 12, 20, 10, 0), planCode: 'HN-YH-2026-001', from: '海口航道处', to: '秀英航道站', actor: '陈志远', receiver: '周文', status: '已接收', note: '年度计划分月目标与水位基准交接' },
  { at: dtime(2026, 10, 22, 9, 30), planCode: 'HN-YH-2026-010', from: '徐闻航道处', to: '琼州海峡航道养护中心', actor: '周成', receiver: '林海', status: '待确认', note: '专项疏浚测量成果与任务书交接' },
  { at: dtime(2026, 11, 27, 16, 0), planCode: 'HN-YH-2026-016', from: '秀英航道站', to: '海口分局', actor: '吴敏', receiver: '陈晓', status: '已接收', note: '退回补充材料（水位基准、4# 灯浮作业内容）回执' }
])

// 归档视图：旧版本、退回意见、交接回执按日期倒序
export function archiveEntries(planCode) {
  const list = []
  const apList = planCode ? APPROVALS.filter((a) => a.planCode === planCode) : APPROVALS
  apList.forEach((ap) => {
    const plan = planById(ap.planId)
    const vh = plan && plan.versionHistory ? plan.versionHistory : []
    vh.forEach((v) => list.push({ at: v.at, kind: '旧版本', title: ap.planCode + ' ' + v.version, body: v.note + ' · ' + v.by }))
    ap.timeline.forEach((t) => {
      if (t.action === '退回补充') list.push({ at: t.at, kind: '退回意见', title: ap.planCode + ' ' + ap.batch, body: t.actor + '：' + t.note })
      else if (t.action === '下达' || t.action === '重发下达') list.push({ at: t.at, kind: '下达记录', title: ap.planCode + ' ' + ap.batch, body: t.actor + '：' + t.note })
      else if (t.action === '重新提交') list.push({ at: t.at, kind: '版本记录', title: ap.planCode + ' ' + ap.batch, body: t.actor + '：' + t.note })
    })
  })
  const hs = planCode ? HANDOVERS.filter((h) => h.planCode === planCode) : HANDOVERS
  hs.forEach((h) => list.push({ at: h.at, kind: '交接回执', title: h.from + ' → ' + h.to, body: h.actor + ' 交由 ' + h.receiver + '，回执 ' + h.status + '；' + h.note }))
  return list.sort((a, b) => b.at - a.at)
}

// ---------- 生产任务 ----------
// status: toSchedule 待排班 → toAssign 待指派 → toSign 待签收 → running 执行中 → toAccept 待验收 → archived 已归档；逾期单独标记 overdue
export const TASKS = reactive([
  {
    id: 'TK-20261105-01',
    planId: 'PL-2026-007',
    planCode: 'HN-YH-2026-007',
    planVersion: 'v2.0',
    workPackage: '海口湾航道 K2+100–K3+400 疏浚',
    profession: 'dredge',
    seg: 'HN-A01',
    qty: 4.6,
    unit: '万方',
    from: dstr(2026, 11, 5),
    to: dstr(2026, 11, 18),
    unitId: 'QZ',
    resource: '挖泥船 海疏 02',
    deliverable: '竣工水深图、方量计量表',
    status: 'running',
    progress: 62,
    reportedQty: 2.8,
    acceptedQty: null,
    assignee: '王海（船长）',
    assigneeUnit: 'QZ',
    leader: '王海',
    crew: ['王海', '李涛'],
    noticeAt: dtime(2026, 11, 3, 9, 0),
    signAt: dtime(2026, 11, 3, 15, 20),
    startAt: dtime(2026, 11, 5, 8, 0),
    lastFeedback: '2026-11-18 完成 K2+100–K2+800，实测平均水深 8.35 m，剩余 1.8 万方',
    feedbackAt: dtime(2026, 11, 18, 17, 30),
    version: 'v1',
    timeline: [
      { at: dtime(2026, 11, 3, 9, 0), actor: '生产管理', action: '指派', note: '指派至琼州海峡航道养护中心，承办人 王海' },
      { at: dtime(2026, 11, 3, 15, 20), actor: '王海', action: '签收', note: '已签收，计划 11-05 开工' },
      { at: dtime(2026, 11, 5, 8, 0), actor: '王海', action: '开工', note: '挖泥船 海疏 02 进场' },
      { at: dtime(2026, 11, 18, 17, 30), actor: '王海', action: '提交反馈', note: '已完工 1.8 万方，附现场照片 6 张' }
    ]
  },
  {
    id: 'TK-20261105-02',
    planId: 'PL-2026-007',
    planCode: 'HN-YH-2026-007',
    planVersion: 'v2.0',
    workPackage: '海口湾 3# 灯浮疏浚期临时移位并复位',
    profession: 'beacon',
    seg: 'HN-A01',
    qty: 1,
    unit: '座',
    from: dstr(2026, 11, 5),
    to: dstr(2026, 11, 20),
    unitId: 'XY',
    resource: '航标船 海标 01',
    deliverable: '移位与复位记录、灯浮位置坐标',
    status: 'running',
    progress: 50,
    reportedQty: 0.5,
    acceptedQty: null,
    assignee: '周文',
    assigneeUnit: 'XY',
    leader: '周文',
    crew: ['周文', '吴凯'],
    noticeAt: dtime(2026, 11, 4, 10, 0),
    signAt: dtime(2026, 11, 4, 14, 0),
    startAt: dtime(2026, 11, 5, 9, 0),
    lastFeedback: '2026-11-05 临时移位完成，待疏浚结束后复位',
    feedbackAt: dtime(2026, 11, 5, 16, 0),
    version: 'v1',
    timeline: [
      { at: dtime(2026, 11, 4, 10, 0), actor: '生产管理', action: '指派', note: '指派至秀英航道处' },
      { at: dtime(2026, 11, 4, 14, 0), actor: '周文', action: '签收', note: '' },
      { at: dtime(2026, 11, 5, 16, 0), actor: '周文', action: '提交反馈', note: '移位完成，附坐标与照片' }
    ]
  },
  {
    id: 'TK-20261120-01',
    planId: 'PL-2026-010',
    planCode: 'HN-YH-2026-010',
    planVersion: 'v1.1',
    workPackage: '海安港航道 K1+800–K2+600 疏浚',
    profession: 'dredge',
    seg: 'HN-B02',
    qty: 8.4,
    unit: '万方',
    from: dstr(2026, 12, 1),
    to: dstr(2026, 12, 18),
    unitId: 'XE',
    resource: '挖泥船 海疏 03',
    deliverable: '竣工水深图、方量计量表',
    status: 'toSchedule',
    progress: 0,
    reportedQty: 0,
    acceptedQty: null,
    assignee: '',
    assigneeUnit: 'XE',
    leader: '',
    crew: [],
    lastFeedback: '尚未排班',
    version: 'v1',
    timeline: [{ at: dtime(2026, 11, 30, 9, 0), actor: '计划管理', action: '生成任务', note: '来源 HN-YH-2026-010 v1.1' }]
  },
  {
    id: 'TK-20261120-02',
    planId: 'PL-2026-010',
    planCode: 'HN-YH-2026-010',
    planVersion: 'v1.1',
    workPackage: '海安港疏浚前后水深测量',
    profession: 'survey',
    seg: 'HN-B02',
    qty: 18,
    unit: 'km²',
    from: dstr(2026, 12, 1),
    to: dstr(2026, 12, 20),
    unitId: 'XE',
    resource: '测量船 海测 01',
    deliverable: '前后水深图、测深报告',
    status: 'toSchedule',
    progress: 0,
    reportedQty: 0,
    acceptedQty: null,
    assignee: '',
    assigneeUnit: 'XE',
    leader: '',
    crew: [],
    lastFeedback: '尚未排班；与洋浦港测绘共用海测 01',
    version: 'v1',
    timeline: [{ at: dtime(2026, 11, 30, 9, 5), actor: '计划管理', action: '生成任务', note: '来源 HN-YH-2026-010 v1.1' }]
  },
  {
    id: 'TK-20261201-01',
    planId: 'PL-2026-014',
    planCode: 'HN-YH-2026-014',
    planVersion: 'v1.0',
    workPackage: '洋浦港支航道多波束全覆盖测深',
    profession: 'survey',
    seg: 'HN-C01',
    qty: 26,
    unit: 'km²',
    from: dstr(2026, 12, 5),
    to: dstr(2026, 12, 18),
    unitId: 'QZ',
    resource: '测量船 海测 01',
    deliverable: '多波束测深成果、1:2000 水深图',
    status: 'toAssign',
    progress: 0,
    reportedQty: 0,
    acceptedQty: null,
    assignee: '',
    assigneeUnit: 'QZ',
    leader: '',
    crew: [],
    lastFeedback: '已发布班次，待指派承办人',
    version: 'v1',
    timeline: [
      { at: dtime(2026, 11, 28, 10, 0), actor: '计划管理', action: '生成任务', note: '来源 HN-YH-2026-014 v1.0' },
      { at: dtime(2026, 11, 29, 16, 30), actor: '调度', action: '安排班次', note: '12-05 至 12-06、12-08 三段班次' }
    ]
  },
  {
    id: 'TK-20261024-01',
    planId: 'PL-2026-001',
    planCode: 'HN-YH-2026-001',
    planVersion: 'v1.2',
    workPackage: '主航道北段 K0+000–K6+400 多波束测深',
    profession: 'survey',
    seg: 'HN-A02',
    qty: 64,
    unit: 'km²',
    from: dstr(2026, 10, 24),
    to: dstr(2026, 11, 30),
    unitId: 'QZ',
    resource: '测量船 海测 01',
    deliverable: '多波束成果、断面图',
    status: 'toAccept',
    progress: 100,
    reportedQty: 64,
    acceptedQty: null,
    assignee: '陈志远',
    assigneeUnit: 'QZ',
    leader: '陈志远',
    crew: ['陈志远', '孙鹏'],
    noticeAt: dtime(2026, 10, 22, 9, 0),
    signAt: dtime(2026, 10, 22, 11, 0),
    startAt: dtime(2026, 10, 24, 8, 0),
    lastFeedback: '2026-11-27 提交 64 km² 成果，等待验收',
    feedbackAt: dtime(2026, 11, 27, 17, 0),
    version: 'v1',
    timeline: [
      { at: dtime(2026, 10, 22, 9, 0), actor: '生产管理', action: '指派', note: '承办人 陈志远' },
      { at: dtime(2026, 10, 22, 11, 0), actor: '陈志远', action: '签收', note: '' },
      { at: dtime(2026, 10, 24, 8, 0), actor: '陈志远', action: '开工', note: '' },
      { at: dtime(2026, 11, 27, 17, 0), actor: '陈志远', action: '提交反馈', note: '64 km² 全部完成，附成果目录' }
    ]
  },
  {
    id: 'TK-20261024-02',
    planId: 'PL-2026-001',
    planCode: 'HN-YH-2026-001',
    planVersion: 'v1.2',
    workPackage: '主航道南段 K0+000–K9+600 侧扫声呐',
    profession: 'survey',
    seg: 'HN-A03',
    qty: 48,
    unit: 'km²',
    from: dstr(2026, 10, 24),
    to: dstr(2026, 11, 25),
    unitId: 'XE',
    resource: '测量船 海测 01',
    deliverable: '侧扫声呐成果、障碍物清单',
    status: 'toAccept',
    progress: 100,
    reportedQty: 48,
    acceptedQty: null,
    assignee: '郑海',
    assigneeUnit: 'XE',
    leader: '郑海',
    crew: ['郑海'],
    noticeAt: dtime(2026, 10, 22, 9, 10),
    signAt: dtime(2026, 10, 23, 9, 0),
    startAt: dtime(2026, 10, 24, 8, 0),
    lastFeedback: '2026-11-26 提交成果，逾期 1 天，原因：海况 6 级',
    feedbackAt: dtime(2026, 11, 26, 16, 0),
    version: 'v1',
    timeline: [
      { at: dtime(2026, 10, 22, 9, 10), actor: '生产管理', action: '指派', note: '承办人 郑海' },
      { at: dtime(2026, 10, 23, 9, 0), actor: '郑海', action: '签收', note: '' },
      { at: dtime(2026, 11, 26, 16, 0), actor: '郑海', action: '提交反馈', note: '逾期 1 天，已提交成果' }
    ]
  },
  {
    id: 'TK-20261110-01',
    planId: 'PL-2026-018',
    planCode: 'HN-YH-2026-018',
    planVersion: 'v1.0',
    workPackage: '八所港航道单波束断面复测',
    profession: 'survey',
    seg: 'HN-E01',
    qty: 9,
    unit: 'km²',
    from: dstr(2026, 11, 10),
    to: dstr(2026, 12, 4),
    unitId: 'BS1',
    resource: '交通船 海交 01',
    deliverable: '断面图、复测报告',
    status: 'running',
    progress: 70,
    reportedQty: 6.2,
    acceptedQty: null,
    assignee: '郑海',
    assigneeUnit: 'BS1',
    leader: '郑海',
    crew: ['郑海', '赵敏'],
    noticeAt: dtime(2026, 11, 8, 9, 0),
    signAt: dtime(2026, 11, 8, 14, 0),
    startAt: dtime(2026, 11, 10, 8, 0),
    lastFeedback: '2026-11-28 完成 6.2 km²，剩余 2.8 km²',
    feedbackAt: dtime(2026, 11, 28, 17, 10),
    version: 'v1',
    timeline: [
      { at: dtime(2026, 11, 8, 9, 0), actor: '生产管理', action: '指派', note: '承办人 郑海（八所航道处）' },
      { at: dtime(2026, 11, 10, 8, 0), actor: '郑海', action: '开工', note: '' },
      { at: dtime(2026, 11, 28, 17, 10), actor: '郑海', action: '提交反馈', note: '6.2 km² 完成' }
    ]
  },
  {
    id: 'TK-20261118-01',
    planId: 'PL-2026-001',
    planCode: 'HN-YH-2026-001',
    planVersion: 'v1.1',
    workPackage: '清澜港航道灯浮季度巡检',
    profession: 'beacon',
    seg: 'HN-D01',
    qty: 8,
    unit: '座',
    from: dstr(2026, 11, 18),
    to: dstr(2026, 11, 24),
    unitId: 'WC',
    resource: '航标船 海标 01',
    deliverable: '巡检记录表、缺陷整改照片',
    status: 'overdue',
    progress: 40,
    reportedQty: 3,
    acceptedQty: null,
    assignee: '周文',
    assigneeUnit: 'WC',
    leader: '周文',
    crew: ['周文'],
    noticeAt: dtime(2026, 11, 16, 9, 0),
    signAt: dtime(2026, 11, 16, 15, 0),
    startAt: dtime(2026, 11, 18, 8, 0),
    lastFeedback: '2026-11-22 完成 3 座，航标船故障停航',
    feedbackAt: dtime(2026, 11, 22, 16, 30),
    version: 'v1',
    timeline: [
      { at: dtime(2026, 11, 16, 9, 0), actor: '生产管理', action: '指派', note: '承办人 周文' },
      { at: dtime(2026, 11, 18, 8, 0), actor: '周文', action: '开工', note: '' },
      { at: dtime(2026, 11, 22, 16, 30), actor: '周文', action: '提交反馈', note: '完成 3 座，船舶故障待修' }
    ]
  },
  {
    id: 'TK-20261126-01',
    planId: 'PL-2026-016',
    planCode: 'HN-YH-2026-016',
    planVersion: 'v0.3',
    workPackage: '秀英 1# 灯浮灯器检修与锚链探摸',
    profession: 'beacon',
    seg: 'HN-B01',
    qty: 1,
    unit: '座',
    from: dstr(2026, 12, 7),
    to: dstr(2026, 12, 9),
    unitId: 'XY',
    resource: '航标船 海标 01',
    deliverable: '检修记录、探摸报告',
    status: 'toSign',
    progress: 0,
    reportedQty: 0,
    acceptedQty: null,
    assignee: '周文',
    assigneeUnit: 'XY',
    leader: '周文',
    crew: ['周文', '吴凯'],
    noticeAt: dtime(2026, 11, 29, 10, 0),
    signAt: null,
    startAt: null,
    lastFeedback: '指派通知已发送，等待签收',
    feedbackAt: null,
    version: 'v1',
    timeline: [
      { at: dtime(2026, 11, 29, 10, 0), actor: '生产管理', action: '指派', note: '指派至秀英航道处，承办人 周文；通知已送达' }
    ]
  },
  {
    id: 'TK-20260915-01',
    planId: 'PL-2026-001',
    planCode: 'HN-YH-2026-001',
    planVersion: 'v1.2',
    workPackage: '主航道北段 9 月多波束测深',
    profession: 'survey',
    seg: 'HN-A02',
    qty: 128,
    unit: 'km²',
    from: dstr(2026, 9, 1),
    to: dstr(2026, 9, 28),
    unitId: 'QZ',
    resource: '测量船 海测 01',
    deliverable: '多波束成果',
    status: 'archived',
    progress: 100,
    reportedQty: 128,
    acceptedQty: 128,
    assignee: '陈志远',
    assigneeUnit: 'QZ',
    leader: '陈志远',
    crew: ['陈志远', '孙鹏'],
    noticeAt: dtime(2026, 8, 28, 9, 0),
    signAt: dtime(2026, 8, 28, 15, 0),
    startAt: dtime(2026, 9, 1, 8, 0),
    acceptAt: dtime(2026, 9, 30, 10, 0),
    acceptBy: '生产管理 · 陈晓',
    acceptNote: '数量、成果、质量均合格',
    lastFeedback: '已验收归档',
    feedbackAt: dtime(2026, 9, 29, 10, 0),
    version: 'v1',
    noticeBatch: 'NT-20260828-01',
    noticeReceivers: [
      { to: '陈志远', role: '承办人', channel: '移动端', status: 'sent', at: dtime(2026, 8, 28, 9, 0) },
      { to: '琼州海峡航道养护中心', role: '承办单位', channel: '站内消息', status: 'sent', at: dtime(2026, 8, 28, 9, 1) }
    ],
    corrections: [
      { id: 'CR-20260915-01-1', at: dtime(2026, 10, 12, 9, 30), by: '生产管理 · 陈晓', before: 126, after: 128, note: '复核补录 2 km² 测线成果', linkedAcceptAt: dtime(2026, 9, 30, 10, 0), effect: '替换为最新有效值，原记录保留' }
    ],
    archive: { planVersion: 'v1.2', taskSheet: 'TK-20260915-01.pdf', shift: 'SC-20260901-01', feedback: '3 份', voucher: '验收单 YS-2026-0928' },
    timeline: [
      { at: dtime(2026, 8, 28, 9, 0), actor: '生产管理', action: '指派', note: '通知批次 NT-20260828-01' },
      { at: dtime(2026, 9, 1, 8, 0), actor: '陈志远', action: '开工', note: '' },
      { at: dtime(2026, 9, 29, 10, 0), actor: '陈志远', action: '提交反馈', note: '128 km²' },
      { at: dtime(2026, 9, 30, 10, 0), actor: '陈晓', action: '验收通过', note: '数量、成果、质量均合格' },
      { at: dtime(2026, 10, 12, 9, 30), actor: '生产管理 · 陈晓', action: '已确认数据更正', note: 'CR-20260915-01-1：126 → 128 km²（关联原验收记录，不重复累加）' }
    ]
  },
  {
    id: 'TK-20260915-02',
    planId: 'PL-2026-001',
    planCode: 'HN-YH-2026-001',
    planVersion: 'v1.2',
    workPackage: '主航道南段 9 月侧扫声呐',
    profession: 'survey',
    seg: 'HN-A03',
    qty: 96,
    unit: 'km²',
    from: dstr(2026, 9, 1),
    to: dstr(2026, 9, 26),
    unitId: 'XE',
    resource: '测量船 海测 01',
    deliverable: '侧扫成果、障碍物清单',
    status: 'archived',
    progress: 100,
    reportedQty: 96,
    acceptedQty: 94,
    acceptNote: '2 km² 成果缺坐标文件，退回补充后已确认 94 km²，余 2 km² 待核',
    assignee: '郑海',
    assigneeUnit: 'XE',
    leader: '郑海',
    crew: ['郑海'],
    acceptAt: dtime(2026, 9, 29, 15, 0),
    acceptBy: '生产管理 · 陈晓',
    lastFeedback: '已验收 94 km²，2 km² 待核',
    feedbackAt: dtime(2026, 9, 26, 16, 0),
    version: 'v1',
    archive: { planVersion: 'v1.2', taskSheet: 'TK-20260915-02.pdf', shift: 'SC-20260901-02', feedback: '2 份', voucher: '验收单 YS-2026-0927（部分）' },
    timeline: [
      { at: dtime(2026, 8, 28, 9, 10), actor: '生产管理', action: '指派', note: '' },
      { at: dtime(2026, 9, 26, 16, 0), actor: '郑海', action: '提交反馈', note: '96 km²' },
      { at: dtime(2026, 9, 27, 10, 0), actor: '陈晓', action: '退回补充', note: '2 km² 缺坐标文件' },
      { at: dtime(2026, 9, 29, 15, 0), actor: '陈晓', action: '验收通过', note: '确认 94 km²，2 km² 待核' }
    ]
  }
])
export function taskById(id) { return TASKS.find((t) => t.id === id) || null }
export function tasksOf(status) { return TASKS.filter((t) => t.status === status) }
export function isOverdue(t) { return t.status !== 'archived' && t.to < TODAY }
export function taskIssues(tasks) {
  const out = []
  tasks.forEach((t) => {
    if (t.status !== 'archived' && t.to < TODAY) out.push({ taskId: t.id, level: 'block', text: '已逾期 ' + Math.ceil((TODAY - t.to) / DAY) + ' 天（期限 ' + fmtDate(t.to) + '）' })
    else if (t.status !== 'archived' && t.to - TODAY < 3 * DAY) out.push({ taskId: t.id, level: 'notice', text: '距期限不足 3 天' })
    if (t.status === 'running' && t.reportedQty > t.qty) out.push({ taskId: t.id, level: 'notice', text: '累计上报量超过任务量，保留原值待核查' })
  })
  return out
}
// 指派：通知按接收对象分别记送达状态；失败项可重发，重发沿用同一通知批次
export function assignTask(task, payload) {
  task.assignee = payload.assignee
  task.assigneeUnit = payload.unitId || task.unitId
  task.leader = payload.leader || payload.assignee
  task.crew = payload.crew || [payload.assignee]
  task.status = 'toSign'
  task.noticeAt = Date.now()
  task.noticeBatch = task.noticeBatch || ('NT-' + String(task.id).replace(/[^0-9]/g, '').slice(-8))
  const unit = payload.unitId || task.unitId
  task.noticeReceivers = [
    { to: payload.assignee, role: '承办人', channel: '移动端', status: 'sent', at: Date.now() },
    { to: unitName(unit), role: '承办单位', channel: '站内消息', status: 'sent', at: Date.now() },
    { to: '调度值班', role: '调度', channel: '站内消息', status: 'failed', at: Date.now() }
  ]
  task.timeline.push({ at: Date.now(), actor: '当前用户', action: '指派', note: '承办人 ' + payload.assignee + '；通知批次 ' + task.noticeBatch + '；送达与签收分开记录' + (payload.note ? '，' + payload.note : '') })
  return task
}
export function resendNotice(task, index) {
  const r = (task.noticeReceivers || [])[index]
  if (!r) return null
  r.status = 'sent'
  r.at = Date.now()
  r.retryTimes = (r.retryTimes || 0) + 1
  task.timeline.push({ at: Date.now(), actor: '当前用户', action: '重发通知', note: r.to + '（沿用批次 ' + task.noticeBatch + '，关联同一任务版本 ' + task.planVersion + '）' })
  return r
}
// 开始作业：签收只记签收，开工时间单独记录（移动端「开始作业」触发）
export function startTask(task) {
  if (!task.signAt) return null
  task.startAt = Date.now()
  task.timeline.push({ at: Date.now(), actor: '作业班组', action: '开始作业', note: '移动端点击开始作业，开工时间单独记录' })
  return task
}
// 已确认数据更正：不改写原验收记录，另建关联更正记录，进度按最新有效值计算，不重复累加
export function addCorrection(task, payload) {
  const before = Number(task.acceptedQty) || 0
  const after = Number(payload.qty)
  if (!task.corrections) task.corrections = []
  const rec = {
    id: 'CR-' + String(task.id).replace(/[^0-9]/g, '').slice(-8) + '-' + (task.corrections.length + 1),
    at: Date.now(),
    by: payload.by || '当前用户',
    before: before,
    after: after,
    note: payload.note || '',
    linkedAcceptAt: task.acceptAt || null,
    effect: '替换为最新有效值，原记录保留'
  }
  task.corrections.push(rec)
  task.acceptedQty = after
  task.progress = task.qty > 0 ? +Math.min(100, (after / Number(task.qty)) * 100).toFixed(1) : 100
  task.timeline.push({ at: Date.now(), actor: rec.by, action: '已确认数据更正', note: rec.id + '：' + before + ' → ' + after + ' ' + task.unit + '（关联原验收记录，不重复累加）' + (rec.note ? '；' + rec.note : '') })
  return rec
}
export function acceptTask(task, payload) {
  task.acceptedQty = payload.qty
  task.acceptNote = payload.note || ''
  task.acceptAt = Date.now()
  task.acceptBy = payload.by || '当前用户'
  task.status = 'archived'
  task.progress = 100
  task.timeline.push({ at: Date.now(), actor: '当前用户', action: '验收通过', note: '确认 ' + payload.qty + ' ' + task.unit + (payload.note ? '；' + payload.note : '') })
  return task
}
export function returnTask(task, note) {
  task.status = 'running'
  task.timeline.push({ at: Date.now(), actor: '当前用户', action: '退回补充', note: note || '成果不完整，请补充后重新提交' })
  return task
}
export function transferTask(task, payload) {
  task.prevAssignee = task.assignee
  task.assignee = payload.assignee
  task.transferredAt = Date.now()
  task.timeline.push({ at: Date.now(), actor: '当前用户', action: '转派', note: '原承办人 ' + (task.prevAssignee || '—') + ' → ' + payload.assignee + '，生效时间 ' + fmtTime(Date.now()) })
  return task
}

// ---------- 候选任务（由批复明细生成，可编辑、拆分、合并） ----------
export const CANDIDATES = reactive([
  {
    id: 'CD-01', planId: 'PL-2026-010', planCode: 'HN-YH-2026-010', planVersion: 'v1.1',
    workPackage: '海安港航道 K1+800–K2+600 疏浚', profession: 'dredge', seg: 'HN-B02',
    qty: 8.4, unit: '万方', from: dstr(2026, 12, 1), to: dstr(2026, 12, 18),
    unitId: 'XE', resource: '挖泥船 海疏 03', deliverable: '竣工水深图、方量计量表', source: 'HN-YH-2026-010 v1.1 · 疏浚明细'
  },
  {
    id: 'CD-02', planId: 'PL-2026-010', planCode: 'HN-YH-2026-010', planVersion: 'v1.1',
    workPackage: '海安港疏浚前后水深测量（前）', profession: 'survey', seg: 'HN-B02',
    qty: 9, unit: 'km²', from: dstr(2026, 12, 1), to: dstr(2026, 12, 5),
    unitId: 'XE', resource: '测量船 海测 01', deliverable: '浚前水深图', source: 'HN-YH-2026-010 v1.1 · 测绘明细'
  },
  {
    id: 'CD-03', planId: 'PL-2026-010', planCode: 'HN-YH-2026-010', planVersion: 'v1.1',
    workPackage: '海安港疏浚前后水深测量（后）', profession: 'survey', seg: 'HN-B02',
    qty: 9, unit: 'km²', from: dstr(2026, 12, 14), to: dstr(2026, 12, 20),
    unitId: 'XE', resource: '测量船 海测 01', deliverable: '浚后水深图与计量', source: 'HN-YH-2026-010 v1.1 · 测绘明细'
  },
  {
    id: 'CD-04', planId: 'PL-2026-001', planCode: 'HN-YH-2026-001', planVersion: 'v1.2',
    workPackage: '主航道北段年度第 2 测次多波束测深', profession: 'survey', seg: 'HN-A02',
    qty: 128, unit: 'km²', from: dstr(2026, 12, 12), to: dstr(2026, 12, 22),
    unitId: 'QZ', resource: '测量船 海测 01', deliverable: '多波束成果、断面图', source: 'HN-YH-2026-001 v1.2 · 测绘明细'
  },
  {
    id: 'CD-05', planId: 'PL-2026-001', planCode: 'HN-YH-2026-001', planVersion: 'v1.2',
    workPackage: '主航道北段 K4+200–K5+100 浅点疏浚', profession: 'dredge', seg: 'HN-A02',
    qty: 12.6, unit: '万方', from: dstr(2026, 12, 15), to: dstr(2027, 1, 10),
    unitId: 'QZ', resource: '挖泥船 海疏 02', deliverable: '竣工水深图', source: 'HN-YH-2026-001 v1.2 · 疏浚明细'
  }
])
export function candidateIssues(c, context) {
  const out = []
  const plan = planById(c.planId)
  if (plan) {
    if (c.from < plan.from) out.push({ field: 'from', level: 'block', text: '开始日期 ' + fmtDate(c.from) + ' 早于计划周期 ' + fmtDate(plan.from) })
    if (c.to > plan.to) out.push({ field: 'to', level: 'block', text: '到期日 ' + fmtDate(c.to) + ' 超出计划周期 ' + fmtDate(plan.to) })
    const already = sumAllocated(plan.id, c.seg, c.profession)
    const total = planTotal(plan, c.profession, c.seg)
    // 本次分解按同明细合计判断超分：拆分后的子行单独看不一定超，合起来会超
    const current = context && context.currentTotal ? Number(context.currentTotal) : Number(c.qty) || 0
    if (already + current > total + 0.001) {
      out.push({ field: 'qty', level: 'block', text: '数量超分：计划量 ' + num(total, 2) + '，已分解 ' + num(already, 2) + '，本次 ' + num(current, 2) })
    }
  }
  const dup = TASKS.find((t) => t.seg === c.seg && t.workPackage.replace(/（[前后]）/, '') === c.workPackage.replace(/（[前后]）/, ''))
  if (dup) out.push({ field: 'package', level: 'warn', text: '已存在同一工作包任务 ' + dup.id + '（' + fmtDate(dup.from) + ' 至 ' + fmtDate(dup.to) + '）' })
  return out
}
export function planTotal(plan, profession, seg) {
  if (!plan) return 0
  if (profession === 'survey' && plan.survey && plan.survey.length) return plan.survey.reduce((s, x) => s + (parseFloat(String(x.workload)) || 0), 0)
  if (profession === 'dredge' && plan.dredge && plan.dredge.length) return plan.dredge.reduce((s, x) => s + (Number(x.volume) || 0), 0)
  if (profession === 'beacon' && plan.beacon && plan.beacon.length) return plan.beacon.length
  // 未指定专业（或该专业无明细）时不做加总：水深是尺度指标，不能当工程量累加
  return 0
}
export function sumAllocated(planId, seg, profession) {
  return TASKS.filter((t) => t.planId === planId && (!seg || t.seg === seg) && (!profession || t.profession === profession)).reduce((s, t) => s + (Number(t.qty) || 0), 0)
}
// 同单位分解汇总：按「单位 + 专业」分组，量纲天然一致（测绘 km² / 疏浚 万方 / 航标 次），不做跨专业加总
export function candidateTotals(list) {
  const byKey = {}
  list.forEach((c) => {
    const key = c.unitId + '|' + c.profession
    if (!byKey[key]) byKey[key] = { key, unitId: c.unitId, profession: c.profession, unit: c.unit, planTotal: 0, allocated: 0, current: 0, planIds: {} }
    byKey[key].current += Number(c.qty) || 0
    byKey[key].planIds[c.planId] = 1
  })
  Object.keys(byKey).forEach((k) => {
    const row = byKey[k]
    // 计划量只统计候选所属计划在本专业的量；已分解只统计这些计划的同专业任务
    const ids = Object.keys(row.planIds)
    row.planTotal = +ids.reduce((s, id) => {
      const p = PLANS.find((x) => x.id === id)
      return s + (p ? planTotal(p, row.profession, '') : 0)
    }, 0).toFixed(2)
    row.allocated = +ids.reduce((s, id) => s + sumAllocated(id, '', row.profession), 0).toFixed(2)
    row.current = +row.current.toFixed(2)
    row.remain = +(row.planTotal - row.allocated - row.current).toFixed(2)
  })
  return Object.keys(byKey).map((k) => byKey[k])
}
export function splitCandidate(c, n) {
  const parts = []
  const q = +(Number(c.qty) / n).toFixed(2)
  for (let i = 0; i < n; i++) {
    parts.push(Object.assign({}, c, {
      id: c.id + '-' + (i + 1),
      workPackage: c.workPackage + '（' + (i + 1) + '/' + n + '）',
      qty: i === n - 1 ? +(Number(c.qty) - q * (n - 1)).toFixed(2) : q,
      isNew: true
    }))
  }
  return parts
}
export function confirmCandidates(list) {
  const created = []
  list.forEach((c, i) => {
    const id = 'TK-' + new Date(2026, 11, 1 + (i % 5)).getFullYear() + pad(12) + pad(1 + (i % 5)) + '-' + pad(created.length + 1)
    const t = reactive({
      id: id,
      planId: c.planId, planCode: c.planCode, planVersion: c.planVersion,
      workPackage: c.workPackage, profession: c.profession, seg: c.seg,
      qty: c.qty, unit: c.unit, from: c.from, to: c.to, unitId: c.unitId,
      resource: c.resource, deliverable: c.deliverable,
      status: 'toSchedule', progress: 0, reportedQty: 0, acceptedQty: null,
      assignee: '', assigneeUnit: c.unitId, leader: '', crew: [],
      lastFeedback: '任务已生成，待排班', version: 'v1',
      timeline: [{ at: Date.now(), actor: '当前用户', action: '生成任务', note: '来源 ' + c.planCode + ' ' + c.planVersion }]
    })
    TASKS.unshift(t)
    created.push(t)
  })
  return created
}

// ---------- 任务编制草稿（支持续编）与计划改版处置 ----------
export const TASK_DRAFTS = reactive([])
export function draftOfPlan(planId) {
  return TASK_DRAFTS.find((d) => d.planId === planId) || null
}
export function saveTaskDraft(payload) {
  const rows = (payload.rows || []).map((r) => JSON.parse(JSON.stringify(r)))
  let d = draftOfPlan(payload.planId)
  if (!d) {
    d = reactive({ id: 'DR-' + (TASK_DRAFTS.length + 1), planId: payload.planId, planCode: payload.planCode, rows: [], savedAt: 0 })
    TASK_DRAFTS.unshift(d)
  }
  d.rows = rows
  d.detail = payload.detail || ''
  d.savedAt = Date.now()
  d.by = payload.by || '当前用户'
  return d
}
export function dropTaskDraft(planId) {
  const i = TASK_DRAFTS.findIndex((x) => x.planId === planId)
  if (i >= 0) TASK_DRAFTS.splice(i, 1)
}
// 计划改版后受影响的任务：只算未归档的
export function affectedTasks(planId) {
  return TASKS.filter((t) => t.planId === planId && t.status !== 'archived')
}
// 处置一：对待办任务重新编制——保留任务编号与办理痕迹，只改工程量与日期
export function recompileTasks(planId, ids, info) {
  const list = TASKS.filter((t) => t.planId === planId && (ids || []).indexOf(t.id) >= 0)
  list.forEach((t) => {
    t.drift = { type: 'recompile', at: Date.now(), by: info.by, fromVersion: info.fromVersion, toVersion: info.toVersion, status: '待重编' }
    t.timeline.push({ at: Date.now(), actor: info.by, action: '计划改版：重新编制', note: '来源版本 ' + info.fromVersion + ' → ' + info.toVersion + '；保留原任务编号与历史办理痕迹' })
  })
  return list
}
// 处置二：对已下发任务发起变更——原任务版本保留，变更单单独可追溯
export function changeTasks(planId, ids, info) {
  const list = TASKS.filter((t) => t.planId === planId && (ids || []).indexOf(t.id) >= 0)
  list.forEach((t) => {
    t.drift = { type: 'change', at: Date.now(), by: info.by, fromVersion: info.fromVersion, toVersion: info.toVersion, status: '变更中' }
    t.timeline.push({ at: Date.now(), actor: info.by, action: '计划改版：发起变更', note: '来源版本 ' + info.fromVersion + ' → ' + info.toVersion + '；原任务版本 ' + (t.version || 'v1') + ' 保留，变更单与回执另行记录' })
  })
  return list
}

// ---------- 资源（人员 / 船舶 / 设备 / 物资） ----------
export const PEOPLE = [
  { id: 'P-01', name: '陈志远', trade: '测量员', unitId: 'QZ', level: '高级工' },
  { id: 'P-02', name: '王海', trade: '疏浚船长', unitId: 'QZ', level: '技师' },
  { id: 'P-03', name: '李涛', trade: '疏浚船员', unitId: 'QZ', level: '中级工' },
  { id: 'P-04', name: '周文', trade: '航标工', unitId: 'XY', level: '高级工' },
  { id: 'P-05', name: '吴凯', trade: '潜水员', unitId: 'XY', level: '中级工' },
  { id: 'P-06', name: '郑海', trade: '测量员', unitId: 'XE', level: '高级工' },
  { id: 'P-07', name: '黄强', trade: '疏浚船长', unitId: 'XE', level: '技师' },
  { id: 'P-08', name: '赵敏', trade: '安全员', unitId: 'QZ', level: '中级工' },
  { id: 'P-09', name: '孙鹏', trade: '测工', unitId: 'QZ', level: '初级工' }
]
export const VESSELS = [
  { id: 'V-01', name: '海测 01', type: '测量船', unitId: 'QZ', available: true, note: '' },
  { id: 'V-02', name: '海疏 02', type: '挖泥船', unitId: 'QZ', available: true, note: '' },
  { id: 'V-03', name: '海疏 03', type: '挖泥船', unitId: 'XE', available: true, note: '' },
  { id: 'V-04', name: '海标 01', type: '航标船', unitId: 'XY', available: false, note: '12-06 至 12-09 进厂维修' },
  { id: 'V-05', name: '海交 01', type: '交通船', unitId: 'QZ', available: true, note: '' }
]
export const EQUIPS = [
  { id: 'E-01', name: '多波束测深仪', type: '测量设备', available: true },
  { id: 'E-02', name: '侧扫声呐', type: '测量设备', available: true },
  { id: 'E-03', name: 'RTK 定位系统', type: '定位设备', available: true },
  { id: 'E-04', name: '测量无人机', type: '航拍设备', available: false, note: '电池待更换' }
]
export const MATERIALS = ['燃油', '航标电池', '锚链备件', '水样瓶', '安全防护用品']

// ---------- 班次 ----------
// from/to 为起止时刻；status: draft 草稿 / published 已发布 / resourceUnavailable 资源不可用 / conflict 冲突
export const SHIFTS = reactive([
  { id: 'SC-20261130-01', taskId: 'TK-20261105-01', seg: 'HN-A01', from: dtime(2026, 11, 30, 8, 0), to: dtime(2026, 11, 30, 17, 0), crew: ['P-02', 'P-03'], leader: 'P-02', vessel: 'V-02', equip: [], material: '燃油', status: 'published', note: '海口湾疏浚续作' },
  { id: 'SC-20261201-01', taskId: 'TK-20261105-01', seg: 'HN-A01', from: dtime(2026, 12, 1, 8, 0), to: dtime(2026, 12, 1, 12, 0), crew: ['P-02', 'P-03'], leader: 'P-02', vessel: 'V-02', equip: [], material: '燃油', status: 'published', note: '收尾' },
  { id: 'SC-20261202-01', taskId: 'TK-20261024-01', seg: 'HN-A02', from: dtime(2026, 12, 2, 9, 0), to: dtime(2026, 12, 2, 11, 0), crew: ['P-01', 'P-09'], leader: 'P-01', vessel: 'V-01', equip: ['E-01'], material: '', status: 'published', note: '补测段' },
  { id: 'SC-20261202-02', taskId: 'TK-20261120-02', seg: 'HN-B02', from: dtime(2026, 12, 2, 10, 0), to: dtime(2026, 12, 2, 12, 0), crew: ['P-06'], leader: 'P-06', vessel: 'V-01', equip: ['E-03'], material: '', status: 'conflict', note: '与 SC-20261202-01 共用海测 01' },
  { id: 'SC-20261203-01', taskId: 'TK-20261201-01', seg: 'HN-C01', from: dtime(2026, 12, 3, 8, 0), to: dtime(2026, 12, 3, 16, 0), crew: ['P-01'], leader: 'P-01', vessel: 'V-01', equip: ['E-01', 'E-02'], material: '', status: 'draft', note: '洋浦港测绘首日' },
  { id: 'SC-20261204-01', taskId: 'TK-20261110-01', seg: 'HN-E01', from: dtime(2026, 12, 4, 8, 0), to: dtime(2026, 12, 4, 17, 0), crew: ['P-06', 'P-07'], leader: 'P-06', vessel: 'V-05', equip: ['E-03'], material: '', status: 'published', note: '八所港断面复测' },
  { id: 'SC-20261205-01', taskId: 'TK-20261201-01', seg: 'HN-C01', from: dtime(2026, 12, 5, 7, 0), to: dtime(2026, 12, 6, 18, 0), crew: ['P-01', 'P-09'], leader: 'P-01', vessel: 'V-01', equip: ['E-01'], material: '燃油', status: 'published', note: '跨日作业，船上值守' },
  { id: 'SC-20261207-01', taskId: 'TK-20261126-01', seg: 'HN-B01', from: dtime(2026, 12, 7, 9, 0), to: dtime(2026, 12, 7, 15, 0), crew: ['P-04', 'P-05'], leader: 'P-04', vessel: 'V-04', equip: [], material: '锚链备件', status: 'resourceUnavailable', note: '航标船 12-06 起进厂维修' },
  { id: 'SC-20261208-01', taskId: 'TK-20261201-01', seg: 'HN-C01', from: dtime(2026, 12, 8, 8, 0), to: dtime(2026, 12, 8, 12, 0), crew: ['P-01'], leader: 'P-01', vessel: 'V-01', equip: ['E-01'], material: '', status: 'draft', note: '' },
  { id: 'SC-20261128-01', taskId: 'TK-20261024-02', seg: 'HN-A03', from: dtime(2026, 11, 28, 8, 0), to: dtime(2026, 11, 28, 17, 0), crew: ['P-06'], leader: 'P-06', vessel: 'V-01', equip: ['E-02'], material: '', status: 'published', note: '已完成' }
])
export function personName(id) { const p = PEOPLE.find((x) => x.id === id); return p ? p.name : id }
export function vesselName(id) { const v = VESSELS.find((x) => x.id === id); return v ? v.name : (id || '—') }
export function equipName(id) { const e = EQUIPS.find((x) => x.id === id); return e ? e.name : id }
export function weekStart(ts) {
  const d = new Date(ts)
  d.setHours(0, 0, 0, 0)
  const w = (d.getDay() + 6) % 7
  return d.getTime() - w * DAY
}
export function weekDays(start) {
  const out = []
  for (let i = 0; i < 7; i++) {
    const ts = start + i * DAY
    const d = new Date(ts)
    out.push({ ts: ts, day: i, label: (d.getMonth() + 1) + '-' + pad(d.getDate()), week: '日一二三四五六'[d.getDay()] })
  }
  return out
}
export function shiftsOfWeek(start) {
  const end = start + 7 * DAY
  return SHIFTS.filter((s) => s.from < end && s.to > start)
}
export function resourceRowOf(kind, id) {
  if (kind === 'person') return PEOPLE.find((p) => p.id === id)
  if (kind === 'vessel') return VESSELS.find((v) => v.id === id)
  return EQUIPS.find((e) => e.id === id)
}
// 排班冲突检查：同一责任人 / 同一船舶 / 同船班组在重叠时段被占用
export function shiftConflicts(draft, all) {
  const list = all || SHIFTS
  const hits = []
  list.forEach((s) => {
    if (s.id === draft.id) return
    const overlap = draft.from < s.to && draft.to > s.from
    if (!overlap) return
    const shared = []
    if (draft.vessel && s.vessel === draft.vessel) shared.push('船舶 ' + vesselName(draft.vessel))
    if (draft.leader && s.leader === draft.leader) shared.push('责任人 ' + personName(draft.leader))
    ;(draft.crew || []).forEach((p) => { if ((s.crew || []).indexOf(p) >= 0 && shared.indexOf('班组成员 ' + personName(p)) < 0) shared.push('班组成员 ' + personName(p)) })
    if (shared.length) {
      hits.push({
        shiftId: s.id, taskId: s.taskId,
        overlap: fmtTime(Math.max(draft.from, s.from)) + '–' + fmtTime(Math.min(draft.to, s.to)),
        text: shared.join('、') + ' 已被 ' + s.taskId + ' 占用'
      })
    }
  })
  if (draft.to <= draft.from) hits.push({ shiftId: '', taskId: '', overlap: '', text: '开始时间需早于结束时间' })
  if (draft.vessel) {
    const v = VESSELS.find((x) => x.id === draft.vessel)
    if (v && !v.available) hits.push({ shiftId: '', taskId: '', overlap: '', text: '船舶 ' + v.name + ' 不可用：' + v.note })
  }
  return hits
}
export function saveShift(draft, publish) {
  const i = SHIFTS.findIndex((s) => s.id === draft.id)
  const next = Object.assign({}, draft, { status: publish ? 'published' : (shiftConflicts(draft).length ? 'conflict' : 'draft'), savedAt: Date.now() })
  if (i >= 0) SHIFTS.splice(i, 1, next)
  else SHIFTS.push(next)
  return next
}
export function swapShift(shift, payload) {
  shift.prev = { crew: shift.crew.slice(), leader: shift.leader, vessel: shift.vessel, from: shift.from, to: shift.to }
  if (payload.crew) shift.crew = payload.crew
  if (payload.leader) shift.leader = payload.leader
  if (payload.vessel) shift.vessel = payload.vessel
  if (payload.from) shift.from = payload.from
  if (payload.to) shift.to = payload.to
  shift.status = shiftConflicts(shift).length ? 'conflict' : 'published'
  shift.swapLog = (shift.swapLog || []).concat([{
    at: Date.now(), by: '当前用户', reason: payload.reason || '',
    from: '船舶 ' + vesselName(shift.prev.vessel) + ' / 责任人 ' + personName(shift.prev.leader),
    to: '船舶 ' + vesselName(shift.vessel) + ' / 责任人 ' + personName(shift.leader),
    effectAt: shift.from, notify: '已通知调度与班组（送达）'
  }])
  return shift
}
export function shiftDeployPreview(list) {
  const rows = list.map((s) => ({
    shiftId: s.id, taskId: s.taskId, seg: s.seg,
    crew: (s.crew || []).map(personName).join('、'),
    leader: personName(s.leader), vessel: vesselName(s.vessel),
    equip: (s.equip || []).map(equipName).join('、') || '—',
    time: fmtTime(s.from) + ' 至 ' + fmtTime(s.to),
    status: s.status
  }))
  const missing = []
  list.forEach((s) => {
    const lack = []
    if (!s.vessel) lack.push('船舶')
    if (!s.leader) lack.push('责任人')
    if (!(s.crew || []).length) lack.push('班组成员')
    if (lack.length) missing.push({ shiftId: s.id, taskId: s.taskId, text: '未配齐：' + lack.join('、') })
  })
  const tasks = {}
  list.forEach((s) => { tasks[s.taskId] = (tasks[s.taskId] || 0) + 1 })
  return { rows: rows, missing: missing, affected: Object.keys(tasks).map((k) => ({ taskId: k, shifts: tasks[k] })) }
}

// 待排任务的资源需求（工种 / 船型 / 装备）：左侧待排卡片标注、「推荐组合」的匹配依据都取这里
export function taskNeeds(task) {
  const p = (task && task.profession) || 'survey'
  const map = {
    survey: { trades: ['测量员', '测工'], vesselType: '测量船', equips: ['多波束测深仪', 'RTK 定位系统'] },
    dredge: { trades: ['疏浚船长', '疏浚船员'], vesselType: '挖泥船', equips: [] },
    beacon: { trades: ['航标工', '潜水员'], vesselType: '航标船', equips: [] }
  }
  return map[p] || map.survey
}
// 最新占用：重叠时段里最近一次保存的班次（savedAt 大者）；用于「资源已被另一排班先占用」时提示最新占用
export function latestOccupancy(draft, all) {
  const list = all || SHIFTS
  let best = null
  list.forEach((s) => {
    if (s.id === draft.id) return
    if (!(draft.from < s.to && draft.to > s.from)) return
    const shared = []
    if (draft.vessel && s.vessel === draft.vessel) shared.push('船舶 ' + vesselName(draft.vessel))
    if (draft.leader && s.leader === draft.leader) shared.push('责任人 ' + personName(draft.leader))
    ;(draft.crew || []).forEach((p) => {
      if ((s.crew || []).indexOf(p) >= 0 && shared.indexOf('班组成员 ' + personName(p)) < 0) shared.push('班组成员 ' + personName(p))
    })
    if (!shared.length) return
    const at = s.savedAt || 0
    if (!best || at > (best.savedAt || 0)) {
      best = {
        shiftId: s.id, taskId: s.taskId, savedAt: at,
        overlap: fmtTime(Math.max(draft.from, s.from)) + '–' + fmtTime(Math.min(draft.to, s.to)),
        text: shared.join('、')
      }
    }
  })
  return best
}

// ---------- 汇总与冲突 ----------
export const SOURCES = reactive([
  { id: 'SRC-01', planId: 'PL-2026-010', code: 'HN-YH-2026-010', name: '海安港航道维护性疏浚（专项）', version: 'v1.1', unitId: 'XE', submittedAt: dtime(2026, 10, 12, 9, 0), included: true, changed: false, batch: 'BB-20261020-01' },
  { id: 'SRC-02', planId: 'PL-2026-014', code: 'HN-YH-2026-014', name: '洋浦港支航道测绘计划', version: 'v1.0', unitId: 'QZ', submittedAt: dtime(2026, 11, 27, 10, 5), included: true, changed: false, batch: 'BB-20261127-02' },
  { id: 'SRC-03', planId: 'PL-2026-018', code: 'HN-YH-2026-018', name: '第四季度八所港航道养护计划', version: 'v1.0', unitId: 'BS1', submittedAt: dtime(2026, 11, 28, 9, 40), included: true, changed: false, batch: 'BB-20261128-01' },
  { id: 'SRC-04', planId: 'PL-2026-001', code: 'HN-YH-2026-001', name: '2026 年度琼州海峡主航道养护计划', version: 'v1.2', unitId: 'QZ', submittedAt: dtime(2025, 11, 20, 16, 10), included: true, changed: false, batch: 'BB-20251126-01' },
  { id: 'SRC-05', planId: 'PL-2026-016', code: 'HN-YH-2026-016', name: '12 月秀英港航标养护计划', version: 'v0.2', unitId: 'XY', submittedAt: dtime(2026, 11, 25, 16, 30), included: false, changed: true, batch: 'BB-20261125-03' },
  { id: 'SRC-06', planId: 'PL-2026-007', code: 'HN-YH-2026-007', name: '2026 年 11 月海口湾航道疏浚计划', version: 'v2.0', unitId: 'QZ', submittedAt: dtime(2026, 10, 30, 10, 20), included: true, changed: false, batch: 'BB-20261031-01' }
])
// 汇总表：单位 → 航段 → 专业；计划量/分解量/未分解量按唯一明细去重后加总
export function summaryRows() {
  const groups = [
    { unitId: 'QZ', seg: 'HN-A01', profession: 'dredge', plan: 4.6, unit: '万方', sourceCount: 1, sources: ['HN-YH-2026-007 v2.0'] },
    { unitId: 'QZ', seg: 'HN-A02', profession: 'survey', plan: 128, unit: 'km²', sourceCount: 1, sources: ['HN-YH-2026-001 v1.2'] },
    { unitId: 'QZ', seg: 'HN-A02', profession: 'dredge', plan: 12.6, unit: '万方', sourceCount: 1, sources: ['HN-YH-2026-001 v1.2'] },
    { unitId: 'QZ', seg: 'HN-C01', profession: 'survey', plan: 26, unit: 'km²', sourceCount: 1, sources: ['HN-YH-2026-014 v1.0'] },
    { unitId: 'XE', seg: 'HN-B02', profession: 'dredge', plan: 8.4, unit: '万方', sourceCount: 1, sources: ['HN-YH-2026-010 v1.1'] },
    { unitId: 'XE', seg: 'HN-B02', profession: 'survey', plan: 18, unit: 'km²', sourceCount: 1, sources: ['HN-YH-2026-010 v1.1'] },
    { unitId: 'XE', seg: 'HN-A03', profession: 'survey', plan: 96, unit: 'km²', sourceCount: 1, sources: ['HN-YH-2026-001 v1.2'] },
    { unitId: 'BS1', seg: 'HN-E01', profession: 'survey', plan: 9, unit: 'km²', sourceCount: 1, sources: ['HN-YH-2026-018 v1.0'] },
    { unitId: 'BS1', seg: 'HN-E01', profession: 'dredge', plan: 2.1, unit: '万方', sourceCount: 1, sources: ['HN-YH-2026-018 v1.0'] }
  ]
  groups.forEach((g) => {
    g.allocated = TASKS.filter((t) => t.unitId === g.unitId && t.seg === g.seg && t.profession === g.profession).reduce((s, t) => s + Number(t.qty), 0)
    g.allocated = +g.allocated.toFixed(2)
    g.remain = +(g.plan - g.allocated).toFixed(2)
    // 钻取用：把行值拆回到来源（多来源时按数量均分、末条吸收尾差；合计仍等于行值）
    const n = g.sources.length || 1
    let acc = 0
    g.detail = g.sources.map((s, i) => {
      const parts = String(s).split(' ')
      const qty = i === n - 1 ? +(g.plan - acc).toFixed(2) : +(g.plan / n).toFixed(2)
      acc = +(acc + qty).toFixed(2)
      return { code: parts[0] || String(s), version: parts[1] || '', qty, included: true }
    })
  })
  return groups
}
export function summaryTreeOf(rows) {
  const byUnit = {}
  rows.forEach((r) => {
    if (!byUnit[r.unitId]) byUnit[r.unitId] = { unitId: r.unitId, unitName: unitName(r.unitId), children: [], plan: 0, allocated: 0, remain: 0, units: {} }
    const g = byUnit[r.unitId]
    g.children.push(r)
    g.units[r.unit] = true
    g.plan = +(g.plan + r.plan).toFixed(2)
    g.allocated = +(g.allocated + r.allocated).toFixed(2)
    g.remain = +(g.remain + r.remain).toFixed(2)
  })
  // 量纲不一致时上级不做合计：只分列展示，避免把 km² 与 万方 相加
  return Object.keys(byUnit).map((k) => {
    const g = byUnit[k]
    if (Object.keys(g.units).length > 1) {
      g.mixed = true
      g.plan = null
      g.allocated = null
      g.remain = null
      g.unit = '—'
    } else {
      g.unit = Object.keys(g.units)[0]
    }
    return g
  })
}

export const CONFLICTS = reactive([
  {
    id: 'CF-2026-031',
    group: '资源',
    level: 'block',
    title: '测量船 海测 01 在 12-02 10:00–11:00 被两条任务同时占用',
    plans: ['HN-YH-2026-001 v1.2', 'HN-YH-2026-010 v1.1'],
    tasks: ['TK-20261024-01', 'TK-20261120-02'],
    shifts: ['SC-20261202-01', 'SC-20261202-02'],
    resource: '测量船 海测 01',
    overlap: '2026-12-02 10:00–11:00',
    rule: 'RL-2026-03 资源互斥（船舶同一时段仅可投入一条任务）',
    handler: '调度 · 待处理',
    suggestion: '错峰：海安港浚前测量推后至 12-02 13:00 起（AD-2026-006 已按此提出调整）',
    timeline: {
      resource: '测量船 海测 01',
      a: { label: 'TK-20261024-01 主航道北段补测', from: dtime(2026, 12, 2, 9, 0), to: dtime(2026, 12, 2, 11, 0) },
      b: { label: 'TK-20261120-02 海安港浚前测量', from: dtime(2026, 12, 2, 10, 0), to: dtime(2026, 12, 2, 12, 0) }
    },
    resolution: null
  },
  {
    id: 'CF-2026-032',
    group: '时间',
    level: 'notice',
    title: '海口湾疏浚收尾与航标复位在同一时段作业',
    plans: ['HN-YH-2026-007 v2.0'],
    tasks: ['TK-20261105-01', 'TK-20261105-02'],
    shifts: ['SC-20261201-01'],
    resource: '海疏 02 / 海标 01',
    overlap: '2026-12-01 08:00–12:00',
    rule: 'RL-2026-05 通航安全（疏浚区内禁止非作业船舶进入）',
    handler: '调度 · 陈志远',
    suggestion: '改期：灯浮复位调整至 12-02 08:00 之后',
    timeline: {
      resource: '作业水域',
      a: { label: 'TK-20261105-01 疏浚收尾', from: dtime(2026, 12, 1, 8, 0), to: dtime(2026, 12, 1, 12, 0) },
      b: { label: 'TK-20261105-02 灯浮复位', from: dtime(2026, 12, 1, 8, 0), to: dtime(2026, 12, 1, 12, 0) }
    },
    resolution: null
  },
  {
    id: 'CF-2026-033',
    group: '区域',
    level: 'block',
    title: '海口湾疏浚作业区与灯浮移位作业区范围重叠',
    plans: ['HN-YH-2026-007 v2.0'],
    tasks: ['TK-20261105-01', 'TK-20261105-02'],
    shifts: [],
    resource: 'HN-A01 K2+100–K3+400',
    overlap: 'K2+900–K3+150 约 0.25 km 重叠',
    rule: 'RL-2026-05 通航安全（同一水域不得同时布置两处作业区）',
    handler: '计划管理 · 林海',
    suggestion: '合并重复任务：把灯浮移位并入疏浚作业区统一警戒，按一次作业实施',
    areas: [
      // 两块作业范围刻意保留一段重叠带（K2+900–K3+150），用于演示区域冲突叠加
      { name: '疏浚作业区', color: '#f56c6c', path: [[110.2900, 20.0380], [110.3080, 20.0380], [110.3080, 20.0560], [110.2900, 20.0560]] },
      { name: '灯浮移位作业区', color: '#fac459', path: [[110.3030, 20.0480], [110.3210, 20.0480], [110.3210, 20.0660], [110.3030, 20.0660]] }
    ],
    resolution: null
  },
  {
    id: 'CF-2026-034',
    group: '任务',
    level: 'notice',
    title: '主航道北段 12 月测次存在两条同工作包任务',
    plans: ['HN-YH-2026-001 v1.2', 'HN-YH-2026-020 v1.0'],
    tasks: ['CD-04', 'TK-20261201-01'],
    shifts: [],
    resource: '测量船 海测 01',
    overlap: '2026-12-12 至 2026-12-18',
    rule: 'RL-2026-02 重复任务（同航段同专业同周期只应生成一条任务）',
    handler: '计划管理 · 待处理',
    suggestion: '合并重复任务：年度计划第 2 测次与月度测绘计划合并，保留 1 条任务',
    timeline: {
      resource: '作业时段',
      a: { label: 'HN-YH-2026-001 年度第 2 测次', from: dtime(2026, 12, 12, 8, 0), to: dtime(2026, 12, 18, 18, 0) },
      b: { label: 'HN-YH-2026-020 月度测绘', from: dtime(2026, 12, 12, 8, 0), to: dtime(2026, 12, 22, 18, 0) }
    },
    resolution: null
  },
  {
    id: 'CF-2026-035',
    group: '资源',
    level: 'notice',
    title: '安全员 赵敏连续排班 6 天',
    plans: ['HN-YH-2026-014 v1.0', 'HN-YH-2026-010 v1.1'],
    tasks: ['TK-20261201-01', 'TK-20261110-01'],
    shifts: ['SC-20261203-01', 'SC-20261204-01', 'SC-20261205-01'],
    resource: '安全员 赵敏',
    overlap: '2026-12-03 至 2026-12-08',
    rule: 'RL-2026-07 连续作业上限（同一人员连续作业不超过 5 天）',
    handler: '调度 · 陈志远',
    suggestion: '替换资源：12-05 班次安全员改由 黄强 担任',
    resolution: null
  }
])
export function conflictsOf(group) { return group ? CONFLICTS.filter((c) => c.group === group) : CONFLICTS }
export function resolveConflict(c, payload) {
  c.resolution = {
    action: payload.action,
    reason: payload.reason || '',
    approver: payload.approver || '',
    permission: payload.permission || '',
    at: Date.now(),
    result: payload.result || '已登记处理结果'
  }
  c.handler = '当前用户'
  return c
}
export function reopenConflict(c) {
  c.before = c.resolution
  c.resolution = null
  return c
}

// ---------- 工程进度 ----------
export const PROJECTS = reactive([
  {
    id: 'PRJ-2026-01', name: '2026 年琼州海峡主航道养护工程', unitId: 'QZ', profession: '',
    segments: ['HN-A02', 'HN-A03'], professions: ['survey'], cycle: 'year', plans: ['HN-YH-2026-001', 'HN-YH-2026-007'],
    from: dstr(2026, 1, 1), to: dstr(2026, 12, 31), baseline: 'BN-2026-01 v1.2',
    planQty: 128, reported: 96, accepted: 64, unit: 'km²',
    planEnd: dstr(2026, 12, 22), lastFeedback: '2026-11-27 提交 64 km²，待验收',
    note: '含多波束与侧扫两个专业'
  },
  {
    id: 'PRJ-2026-02', name: '2026 年海安港航道维护性疏浚工程', unitId: 'XE', profession: 'dredge',
    segments: ['HN-B02'], professions: ['dredge'], cycle: 'special', plans: ['HN-YH-2026-010'],
    from: dstr(2026, 11, 1), to: dstr(2026, 12, 20), baseline: 'BN-2026-02 v1.1',
    planQty: 8.4, reported: 0, accepted: 0, unit: '万方',
    planEnd: dstr(2026, 12, 18), lastFeedback: '尚未开工，待排班',
    note: '与洋浦港测绘共用测量船，存在资源冲突'
  },
  {
    id: 'PRJ-2026-03', name: '2026 年八所港航道养护工程', unitId: 'BS1', profession: '',
    segments: ['HN-E01'], professions: ['survey'], cycle: 'quarter', plans: ['HN-YH-2026-018'],
    from: dstr(2026, 10, 1), to: dstr(2026, 12, 31), baseline: 'BN-2026-03 v1.0',
    planQty: 11.1, reported: 6.2, accepted: 0, unit: 'km²/万方',
    planEnd: dstr(2026, 12, 4), lastFeedback: '2026-11-28 完成 6.2 km²',
    note: '台风后扫测补充工程'
  }
])
// 历史时点：截至日期回看当时生效的基准版本（列基线版本时并列展示）
export const ASOF_VERSIONS = reactive([
  { projectId: 'PRJ-2026-01', from: dstr(2026, 1, 1), to: dstr(2026, 9, 14), version: 'BN-2026-01 v1.0', note: '年度计划首次批复' },
  { projectId: 'PRJ-2026-01', from: dstr(2026, 9, 15), to: dstr(2026, 11, 14), version: 'BN-2026-01 v1.1', note: '第 2 测次顺延至 12 月' },
  { projectId: 'PRJ-2026-01', from: dstr(2026, 11, 15), to: dstr(2026, 12, 31), version: 'BN-2026-01 v1.2', note: '补充主航道南段侧扫' },
  { projectId: 'PRJ-2026-02', from: dstr(2026, 11, 1), to: dstr(2026, 12, 20), version: 'BN-2026-02 v1.1', note: '疏浚方量由 9.2 调整为 8.4 万方' },
  { projectId: 'PRJ-2026-03', from: dstr(2026, 10, 1), to: dstr(2026, 11, 9), version: 'BN-2026-03 v0.9', note: '台风后扫测范围未含 HN-E01 北段' },
  { projectId: 'PRJ-2026-03', from: dstr(2026, 11, 10), to: dstr(2026, 12, 31), version: 'BN-2026-03 v1.0', note: '补充 HN-E01 北段断面' }
])
function dayTs(v) {
  if (typeof v === 'number') return v
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(v || ''))
  if (m) return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])).getTime()
  const t = new Date(String(v || '')).getTime()
  return isFinite(t) ? t : null
}
// 历史时点回看：接受时间戳或 'YYYY-MM-DD'，按当天生效窗口取版本
export function effectiveVersion(projectId, day) {
  const t = dayTs(day)
  if (!t) return null
  const hit = ASOF_VERSIONS.filter((v) => v.projectId === projectId && t >= v.from && t <= v.to)
  return hit.length ? hit[hit.length - 1] : null
}

// 进度明细：项目 → 计划 → 任务 → 验收批次
export const PROGRESS_ROWS = reactive([
  {
    id: 'PG-01', projectId: 'PRJ-2026-01', level: 2, name: 'HN-YH-2026-001 v1.2 年度计划',
    baseline: 'v1.2', planQty: 128, reported: 96, accepted: 64, remain: 64, unit: 'km²',
    planEnd: dstr(2026, 12, 22), lastFeedback: '2026-11-27 提交 64 km²', kind: 'plan',
    children: [
      {
        id: 'PG-01-1', projectId: 'PRJ-2026-01', level: 3, name: 'TK-20260915-01 9 月多波束', kind: 'task',
        baseline: 'v1.2', planQty: 128, reported: 128, accepted: 128, remain: 0, unit: 'km²',
        planEnd: dstr(2026, 9, 28), lastFeedback: '已验收归档',
        children: [{ id: 'PG-01-1-1', level: 4, name: '验收批次 YS-2026-0928', kind: 'batch', planQty: 128, reported: 128, accepted: 128, remain: 0, unit: 'km²', planEnd: dstr(2026, 9, 30), lastFeedback: '2026-09-30 验收通过' }]
      },
      {
        id: 'PG-01-2', projectId: 'PRJ-2026-01', level: 3, name: 'TK-20261024-01 主航道北段补测', kind: 'task',
        baseline: 'v1.2', planQty: 64, reported: 64, accepted: 0, remain: 64, unit: 'km²',
        planEnd: dstr(2026, 11, 30), lastFeedback: '2026-11-27 提交 64 km²，待验收',
        children: [{ id: 'PG-01-2-1', level: 4, name: '待建验收批次', kind: 'batch', planQty: 64, reported: 64, accepted: 0, remain: 64, unit: 'km²', planEnd: dstr(2026, 11, 30), lastFeedback: '成果已提交，未验收' }]
      },
      {
        id: 'PG-01-3', projectId: 'PRJ-2026-01', level: 3, name: 'TK-20261024-02 主航道南段侧扫', kind: 'task',
        baseline: 'v1.2', planQty: 96, reported: 96, accepted: 94, remain: 2, unit: 'km²',
        planEnd: dstr(2026, 11, 25), lastFeedback: '94 km² 已验收，2 km² 待核',
        children: [{ id: 'PG-01-3-1', level: 4, name: '验收批次 YS-2026-0927（部分）', kind: 'batch', planQty: 96, reported: 96, accepted: 94, remain: 2, unit: 'km²', planEnd: dstr(2026, 11, 29), lastFeedback: '2 km² 缺坐标文件，待核后补验' }]
      }
    ]
  },
  {
    id: 'PG-02', projectId: 'PRJ-2026-02', level: 2, name: 'HN-YH-2026-010 v1.1 专项计划',
    baseline: 'v1.1', planQty: 8.4, reported: 0, accepted: 0, remain: 8.4, unit: '万方',
    planEnd: dstr(2026, 12, 18), lastFeedback: '未开工', kind: 'plan',
    children: [
      {
        id: 'PG-02-1', projectId: 'PRJ-2026-02', level: 3, name: 'TK-20261120-01 海安港疏浚', kind: 'task',
        baseline: 'v1.1', planQty: 8.4, reported: 0, accepted: 0, remain: 8.4, unit: '万方',
        planEnd: dstr(2026, 12, 18), lastFeedback: '待排班',
        children: []
      },
      {
        id: 'PG-02-2', projectId: 'PRJ-2026-02', level: 3, name: 'TK-20261120-02 浚前浚后测量', kind: 'task',
        baseline: 'v1.1', planQty: 18, reported: 0, accepted: 0, remain: 18, unit: 'km²',
        planEnd: dstr(2026, 12, 20), lastFeedback: '待排班',
        children: []
      }
    ]
  },
  {
    id: 'PG-03', projectId: 'PRJ-2026-03', level: 2, name: 'HN-YH-2026-018 v1.0 季度计划',
    baseline: 'v1.0', planQty: 11.1, reported: 6.2, accepted: 0, remain: 4.9, unit: 'km²/万方',
    planEnd: dstr(2026, 12, 4), lastFeedback: '2026-11-28 完成 6.2 km²', kind: 'plan',
    children: [
      {
        id: 'PG-03-1', projectId: 'PRJ-2026-03', level: 3, name: 'TK-20261110-01 八所港断面复测', kind: 'task',
        baseline: 'v1.0', planQty: 9, reported: 6.2, accepted: 0, remain: 2.8, unit: 'km²',
        planEnd: dstr(2026, 12, 4), lastFeedback: '剩余 2.8 km²',
        children: []
      }
    ]
  }
])
// 示例：计划 10 km / 上报 8 km / 验收 6 km → 正式进度 60%，另列 2 km 待核
export const PROGRESS_SAMPLE = { planQty: 10, reported: 8, accepted: 6, unit: 'km', note: '示例口径：完成比例 = 累计验收 6 ÷ 计划 10 = 60.0%；现场已报 8，其中 2 待核' }
export const PROGRESS_WARNINGS = reactive([
  { id: 'PW-01', projectId: 'PRJ-2026-03', level: 'noReport', type: '应报未报', target: 'PRJ-2026-03 八所港航道养护工程', text: '11-25 至 11-28 期间未提交进度反馈', deadline: dstr(2026, 11, 28), rule: 'RL-2026-11 周报（每 7 天一次，连续 2 次未报升级）', owner: '郑海（八所航道处）', status: 'open' },
  { id: 'PW-02', projectId: 'PRJ-2026-02', level: 'lag', type: '关键节点滞后', target: 'PRJ-2026-02 海安港疏浚工程', text: '开工节点 12-01 未排班，距计划完工 18 天', deadline: dstr(2026, 12, 1), rule: 'RL-2026-12 节点控制（开工节点不得晚于计划开工 +3 天）', owner: '调度 · 陈志远', status: 'open' },
  { id: 'PW-03', projectId: 'PRJ-2026-01', level: 'overdue', type: '超期未完', target: 'TK-20261024-02 主航道南段侧扫', text: '期限 11-25 已过，成果 2 km² 待核', deadline: dstr(2026, 11, 25), rule: 'RL-2026-13 逾期判定（期限 + 未完成）', owner: '郑海（徐闻航道处）', status: 'open' },
  { id: 'PW-04', projectId: 'PRJ-2026-01', level: 'lag', type: '关键节点滞后', target: 'PRJ-2026-01 主航道北段补测', text: '验收批次超过 5 天未建', deadline: dstr(2026, 11, 27), rule: 'RL-2026-14 验收时限（成果提交后 5 个工作日内验收）', owner: '生产管理 · 陈晓', status: 'open' },
  { id: 'PW-05', projectId: 'PRJ-2026-01', level: 'drawing', type: '施工图进度提醒', target: 'PRJ-2026-01 主航道北段施工图供图', text: '施工图第 2 版 12-03 供图节点，编制单位尚未提交', deadline: dstr(2026, 12, 3), rule: 'RL-2026-15 施工图进度（供图节点前 5 个工作日提交）', owner: '设计代表 · 何凯', status: 'open' }
])
export function progressKpi(projectIds) {
  const want = projectIds && projectIds.length ? projectIds : null
  const projectOfTask = (t) => {
    const p = PROJECTS.filter((x) => (x.plans || []).indexOf(t.planCode) >= 0)
    return p.length ? p[0].id : null
  }
  const tasks = TASKS.filter((t) => !want || want.indexOf(projectOfTask(t)) >= 0)
  const running = tasks.filter((t) => t.status === 'running' || t.status === 'toAccept').length
  const overdue = tasks.filter((t) => t.status !== 'archived' && t.to < TODAY).length
  const pendingAccept = tasks.filter((t) => t.status === 'toAccept')
  const byUnit = {}
  pendingAccept.forEach((t) => { byUnit[t.unit] = (byUnit[t.unit] || 0) + (t.qty || 0) })
  const qtyText = Object.keys(byUnit).map((u) => num(byUnit[u], 2) + ' ' + u).join(' / ')
  return {
    projects: want ? want.length : PROJECTS.length,
    running: running,
    overdue: overdue,
    pendingAcceptQty: pendingAccept.length,
    pendingAcceptQtyText: qtyText || '—',
    pendingAcceptNote: '口径：状态为「待验收」的任务笔数；量按任务单位分列（' + (qtyText || '无') + '），不同量纲不加总',
    pendingAcceptRows: pendingAccept
  }
}
export function ganttRows(projectIds) {
  const want = projectIds && projectIds.length ? projectIds : null
  const all = [
    { id: 'TK-20260915-01', projectId: 'PRJ-2026-01', profession: 'survey', name: '9 月多波束测深', unit: 'km²', planFrom: dstr(2026, 9, 1), planTo: dstr(2026, 9, 28), actFrom: dtime(2026, 9, 1, 8, 0), actTo: dtime(2026, 9, 27, 17, 0), adjusted: false },
    { id: 'TK-20261024-01', projectId: 'PRJ-2026-01', profession: 'survey', name: '主航道北段补测', unit: 'km²', planFrom: dstr(2026, 10, 24), planTo: dstr(2026, 11, 30), actFrom: dtime(2026, 10, 24, 8, 0), actTo: dtime(2026, 11, 27, 17, 0), adjusted: false },
    { id: 'TK-20261024-02', projectId: 'PRJ-2026-01', profession: 'survey', name: '主航道南段侧扫', unit: 'km²', planFrom: dstr(2026, 10, 24), planTo: dstr(2026, 11, 25), actFrom: dtime(2026, 10, 24, 8, 0), actTo: dtime(2026, 11, 26, 16, 0), adjusted: true, adjustNote: '因海况 6 级顺延 1 天' },
    { id: 'TK-20261105-01', projectId: 'PRJ-2026-01', profession: 'dredge', name: '海口湾航道疏浚', unit: '万方', planFrom: dstr(2026, 11, 5), planTo: dstr(2026, 11, 18), actFrom: dtime(2026, 11, 5, 8, 0), actTo: null, adjusted: false },
    { id: 'TK-20261110-01', projectId: 'PRJ-2026-03', profession: 'survey', name: '八所港断面复测', unit: 'km²', planFrom: dstr(2026, 11, 10), planTo: dstr(2026, 12, 4), actFrom: dtime(2026, 11, 10, 8, 0), actTo: null, adjusted: false },
    { id: 'TK-20261120-01', projectId: 'PRJ-2026-02', profession: 'dredge', name: '海安港航道疏浚', unit: '万方', planFrom: dstr(2026, 12, 1), planTo: dstr(2026, 12, 18), actFrom: null, actTo: null, adjusted: false },
    { id: 'TK-20261201-01', projectId: 'PRJ-2026-01', profession: 'survey', name: '洋浦港支航道测深', unit: 'km²', planFrom: dstr(2026, 12, 5), planTo: dstr(2026, 12, 18), actFrom: null, actTo: null, adjusted: false }
  ]
  return all.filter((r) => !want || want.indexOf(r.projectId) >= 0)
}
// 累计曲线：计划量按月度分期（无分期数据时页面不绘制推算曲线）
export function cumulativeSeries() {
  const months = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月']
  return {
    months: months,
    planned: [0, 0, 0, 0, 0, 0, 0, 0, 128, 128, 192, 224],
    reported: [0, 0, 0, 0, 0, 0, 0, 0, 128, 160, 224, null],
    accepted: [0, 0, 0, 0, 0, 0, 0, 0, 128, 128, 222, null],
    unit: 'km²',
    hasPhasedPlan: true
  }
}
export const EXPORT_PREVIEW = {
  title: '2026 年养护工程进度报表',
  period: '2026-01-01 至 2026-11-30',
  version: 'RPT-2026-11-30-01',
  caliber: '计量口径：累计验收量（经验收确认）；现场已报量单列，不并入进度',
  rows: [
    { project: '琼州海峡主航道养护工程', plan: 128, reported: 96, accepted: 64, unit: 'km²', progress: '50.0%' },
    { project: '海安港疏浚工程', plan: 8.4, reported: 0, accepted: 0, unit: '万方', progress: '0.0%' },
    { project: '八所港航道养护工程', plan: 11.1, reported: 6.2, accepted: 0, unit: 'km²/万方', progress: '0.0%' }
  ],
  missing: ['海安港疏浚工程：无进度反馈', '八所港航道养护工程：疏浚量未分解到任务，缺量纲一致的加总口径']
}

// ---------- 移动端（作业班组 H5） ----------
export const MOBILE_TASKS = reactive([
  { taskId: 'TK-20261105-01', deadline: dstr(2026, 11, 18), seg: 'HN-A01', segName: '海口湾航道', vessel: '海疏 02', owner: '王海', note: '航道内禁止抛锚；作业区设警戒浮标', status: 'running' },
  { taskId: 'TK-20261126-01', deadline: dstr(2026, 12, 9), seg: 'HN-B01', segName: '秀英港进港航道', vessel: '海标 01', owner: '周文', note: '锚链探摸需潜水员配合，注意潮流', status: 'toSign' },
  { taskId: 'TK-20261118-01', deadline: dstr(2026, 11, 24), seg: 'HN-D01', segName: '清澜港航道', vessel: '海标 01', owner: '周文', note: '船舶故障，待换船后继续', status: 'overdue' }
])
export const MOBILE_DRAFTS = reactive([
  { taskId: 'TK-20261118-01', qty: 2, unit: '座', from: dtime(2026, 11, 22, 8, 0), to: dtime(2026, 11, 22, 15, 0), scene: '现场阵风 7 级，中断作业', attachments: ['现场照片-1.jpg'], savedAt: dtime(2026, 11, 22, 16, 20), offline: true }
])
// 移动端反馈：离线只存本地草稿；同一任务重复回执按记录去重，不重复计量
export function submitFeedback(task, payload) {
  if (payload.offline) {
    const d = MOBILE_DRAFTS.find((x) => x.taskId === task.id)
    const draft = {
      taskId: task.id,
      qty: Number(payload.qty) || 0,
      unit: task.unit,
      from: Date.now() - 4 * 3600000,
      to: Date.now(),
      period: payload.period || '08:00–12:00',
      scene: payload.scene || '现场作业',
      attachments: payload.attachments || [],
      savedAt: Date.now(),
      offline: true
    }
    if (d) Object.assign(d, draft)
    else MOBILE_DRAFTS.push(draft)
    return { receipt: 'DR-' + task.id.replace(/[^0-9]/g, '').slice(-6), offline: true, dup: null }
  }
  const dup = MOBILE_DRAFTS.find((d) => d.taskId === task.id && d.offline && d.savedAt > Date.now() - 7 * DAY)
  if (dup && Number(dup.qty) === Number(payload.qty)) {
    return { receipt: 'FB-' + task.id.replace(/[^0-9]/g, '').slice(-6), dup: { taskId: task.id, savedAt: dup.savedAt, qty: dup.qty }, offline: false }
  }
  task.reportedQty = +(Number(task.reportedQty) + Number(payload.qty)).toFixed(2)
  task.lastFeedback = fmtTime(Date.now()) + ' 上报 ' + payload.qty + ' ' + task.unit + '：' + (payload.scene || '现场作业')
  task.feedbackAt = Date.now()
  task.feedbackAttachments = payload.attachments || []
  task.timeline.push({ at: Date.now(), actor: '作业班组', action: '提交反馈', note: payload.qty + ' ' + task.unit + '；附件 ' + ((payload.attachments || []).length) + ' 个；按记录去重' })
  const idx = MOBILE_DRAFTS.findIndex((d) => d.taskId === task.id)
  if (idx >= 0) MOBILE_DRAFTS.splice(idx, 1)
  return { receipt: 'FB-' + String(Date.now()).slice(-8), dup: null, offline: false }
}
// 签收只记签收时间与送达分开；开工由 startTask 单独记录
export function signTask(task) {
  task.signAt = Date.now()
  task.status = 'running'
  task.startAt = null
  task.timeline.push({ at: Date.now(), actor: '作业班组', action: '签收', note: '移动端签收；通知送达 ' + (task.noticeAt ? fmtTime(task.noticeAt) : '未记录') + '，签收与送达分开记录' })
  return task
}
// 任务版本已变：班组反馈前需核对差异
export function taskVersionDiff(task) {
  const plan = planById(task.planId)
  if (!plan || !task.planVersion) return null
  if (plan.version === task.planVersion) return null
  return { taskId: task.id, taskVersion: task.planVersion, planVersion: plan.version, text: '来源计划已由 ' + task.planVersion + ' 更新为 ' + plan.version + '，请核对工程量与期限差异' }
}




