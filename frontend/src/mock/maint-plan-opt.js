// 船舶维保计划优化 · 前端演示数据层
//
// 后端 mro/maint-plan 只有通用 CRUD，没有「周期建议 → 时间窗 → 下达 → 执行反馈 → 验收 → 基准回写」
// 这条链路需要的种子数据，因此原型阶段用前端 mock 承载。
// 只把计划状态写 localStorage（yh_maint_opt_v1），其余数据确定性生成，刷新后日期与冲突不变。

import { SHIPS, DEVICE_TEMPLATES } from './tech-status-eval'

const STORE_KEY = 'yh_maint_opt_v1'
const STORE_VER = 1

export const TODAY = '2026-11-30'
export const TODAY_LABEL = '2026-11-30 08:00'
export const RULE_VERSION = 'MP-OPT-2026 v1.4'

export const DEPTS = ['海南省琼州海峡航道养护中心']

// ---------------- 基础字典 ----------------

export const MAINT_TYPES = [
  { key: 'routine', label: '例行保养', color: '#2f7dfa' },
  { key: 'intermediate', label: '中修', color: '#7a5af8' },
  { key: 'annual', label: '年度检验', color: '#01b27b' },
  { key: 'special', label: '专项', color: '#e6a23c' }
]

export const OWNERS = ['王海涛', '陈国栋', '林明', '黄立诚', '周远']

export const STATUS = {
  draft: { label: '草稿', type: 'info' },
  pending: { label: '待下达', type: 'primary' },
  dispatched: { label: '已下达', type: 'primary' },
  adjusting: { label: '调整中', type: 'warning' },
  executing: { label: '执行中', type: 'warning' },
  done: { label: '已完成', type: 'success' },
  overdue: { label: '已逾期', type: 'danger' },
  conflict: { label: '存在冲突', type: 'danger' },
  returned: { label: '验收退回', type: 'danger' }
}

export const DUE_WINDOWS = [
  { key: 'all', label: '全部' },
  { key: '7d', label: '7 天内到期', days: 7 },
  { key: '30d', label: '30 天内到期', days: 30 },
  { key: 'overdue', label: '已逾期' },
  { key: 'quarter', label: '本季度', days: 92 }
]

export function maintTypeMeta(key) {
  return MAINT_TYPES.find((t) => t.key === key) || MAINT_TYPES[0]
}

export function statusMeta(key) {
  return STATUS[key] || { label: key, type: '' }
}

// 维保项目目录：周期分「小时周期」和「日历周期」，可同时存在，先触发者为准
export const ITEMS = [
  { id: 'it-main-routine', name: '主机例保', deviceGroups: ['main'], maintType: 'routine', hourCycle: 250, dayCycle: null, rigid: true, vendorDoc: 'MAN 维护手册 6L23/30H · 4.2 节', content: '清洗空冷器、检查喷油定时、更换滑油滤器、记录各缸排温与爆压', materials: [{ name: '滑油滤芯', qty: '2 件' }, { name: '燃油滤芯', qty: '2 件' }, { name: '密封垫', qty: '1 套' }] },
  { id: 'it-main-inter', name: '主机中修', deviceGroups: ['main'], maintType: 'intermediate', hourCycle: 1000, dayCycle: 365, rigid: false, vendorDoc: 'MAN 维护手册 6L23/30H · 4.5 节', content: '吊缸检查、测量缸套磨损、校验喷油泵与增压器', materials: [{ name: '缸套密封圈', qty: '6 套' }, { name: '连杆瓦', qty: '6 组' }] },
  { id: 'it-aux-routine', name: '辅机例保', deviceGroups: ['aux'], maintType: 'routine', hourCycle: 500, dayCycle: null, rigid: true, vendorDoc: '潍柴 CCFJ-200J 保养手册 · 3.1 节', content: '更换机油与三滤、检查皮带张紧、复测绝缘电阻', materials: [{ name: '机油滤芯', qty: '2 件' }, { name: '空气滤芯', qty: '2 件' }] },
  { id: 'it-aux-insul', name: '发电机绝缘检测', deviceGroups: ['aux'], maintType: 'routine', hourCycle: null, dayCycle: 92, rigid: true, vendorDoc: '电气设备预防性试验规程 · 5.3', content: '冷态测量绕组绝缘电阻与吸收比，记录环境温湿度', materials: [{ name: '绝缘电阻表', qty: '1 台' }] },
  { id: 'it-nav-annual', name: '导航设备年度检验', deviceGroups: ['nav'], maintType: 'annual', hourCycle: null, dayCycle: 365, rigid: true, vendorDoc: '船舶导航设备检验规则 · 第 4 章', content: '雷达/AIS/ECDIS 功能校验、天线与接线检查、出具检验记录', materials: [] },
  { id: 'it-aid-annual', name: '助航设施年度检验', deviceGroups: ['aid'], maintType: 'annual', hourCycle: null, dayCycle: 365, rigid: true, vendorDoc: '船舶信号设备检验规则 · 第 3 章', content: '号灯号型、声响信号装置功能与安装位置核查', materials: [{ name: '号灯泡', qty: '2 只' }] },
  { id: 'it-hull-thick', name: '船体外板测厚', deviceGroups: ['hull'], maintType: 'special', hourCycle: null, dayCycle: 730, rigid: false, vendorDoc: '船体检验规程 · 测厚要求', content: 'A1~A6 测点超声测厚，与上次测厚对比出报告', materials: [{ name: '测厚耦合剂', qty: '2 瓶' }] },
  { id: 'it-oil-test', name: '滑油取样化验', deviceGroups: ['main', 'aux'], maintType: 'routine', hourCycle: 250, dayCycle: null, rigid: false, vendorDoc: '油液监测作业指导书 · OIL-02', content: '取主辅机滑油样送检，检测水分、铁谱与黏度', materials: [{ name: '取样瓶', qty: '4 只' }] }
]

export function itemMeta(id) {
  return ITEMS.find((i) => i.id === id) || ITEMS[0]
}

export function deviceOf(shipId, deviceId) {
  const t = DEVICE_TEMPLATES.find((d) => d.id === deviceId)
  return t ? { id: t.id, name: t.name, code: t.code, model: t.model, group: t.group } : { id: deviceId, name: deviceId, code: '', group: 'main' }
}

export function shipMeta(id) {
  return SHIPS.find((s) => s.id === id) || SHIPS[0]
}

// ---------------- 日期工具（确定性，不依赖本地时间） ----------------

function parseDate(s) {
  const str = String(s).trim()
  if (/^\d{4}-\d{2}-\d{2}$/.test(str)) return new Date(str + 'T00:00:00')
  if (/^\d{4}-\d{2}-\d{2}[ T]\d{2}:\d{2}$/.test(str)) return new Date(str.replace(' ', 'T') + ':00')
  return new Date(str.replace(' ', 'T'))
}

export function fmtDate(d) {
  const p = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

export function fmtDateTime(s) {
  if (!s) return '—'
  return String(s).length > 10 ? s : s + ' 08:00'
}

export function dayDiff(a, b) {
  return Math.round((parseDate(b) - parseDate(a)) / 86400000)
}

export function addDays(s, n) {
  const d = parseDate(s)
  d.setDate(d.getDate() + n)
  return fmtDate(d)
}

function iso(s) {
  return fmtDate(parseDate(s))
}

// 作业占用：锚地测量、航标巡检等「占用船舶」的作业计划
const OCCUPANCY = [
  { id: 'op-1180', from: '2026-12-01', to: '2026-12-01', label: '锚地测量作业（全天）', shipId: 's-measure', source: '作业计划 OPS-2026-1180' },
  { id: 'op-1186', from: '2026-12-04', to: '2026-12-05', label: '航道疏浚外业（2 天）', shipId: 's-measure', source: '作业计划 OPS-2026-1186' },
  { id: 'op-1191', from: '2026-12-02', to: '2026-12-03', label: '航标巡视（2 天）', shipId: 's-dongfang', source: '作业计划 OPS-2026-1191' },
  { id: 'op-1198', from: '2026-12-08', to: '2026-12-09', label: '抛泥区监测', shipId: 's-sanya', source: '作业计划 OPS-2026-1198' },
  { id: 'op-1203', from: '2026-12-10', to: '2026-12-10', label: '应急值守交接', shipId: 's-lingao', source: '作业计划 OPS-2026-1203' },
  { id: 'op-1210', from: '2026-12-15', to: '2026-12-16', label: '年度消防演练', shipId: 's-chengmai', source: '作业计划 OPS-2026-1210' }
]

export function occupancyOf(shipId, from, to) {
  return OCCUPANCY.filter((o) => o.shipId === shipId && o.from <= (to || '9999-12-31') && o.to >= (from || '0000-01-01'))
}

export function allOccupancy() {
  return OCCUPANCY.slice()
}

// ---------------- 计划种子 ----------------

// readHours 为该船主机当前累计运行小时；例保剩余阈值 = base + cycle - readHours
const HOURS = {
  's-measure': 24976,
  's-dongfang': 12480,
  's-sanya': 31240,
  's-lingao': 18760,
  's-chengmai': 9240
}

function seedPlans() {
  const rows = []
  const push = (o) => rows.push({ attachments: [], feedback: null, acceptance: null, adjustments: [], ...o })

  push({
    id: 'p-01', planNo: 'MP-2026-0141', shipId: 's-measure', deviceId: 'main-1', itemId: 'it-main-routine',
    maintType: 'routine', cycleOrigin: { label: '250 h', hours: 250 }, cycleSuggested: { label: '200 h', hours: 200, why: '厂家通告 SL-2026-07：连续高负荷工况缩短至 200 h' },
    dueAt: '2026-12-03 08:00', plannedAt: '2026-12-02 08:00', windowTo: '2026-12-02 12:00',
    owner: '王海涛', status: 'pending',
    basis: '小时周期：距计时到期 24 h',
    readHours: HOURS['s-measure'], baseHours: 24750,
    baseline: { timerSource: '机务监测网关 · 主机累计运行小时', readingAt: '2026-11-29 23:59', lastAccept: '2026-10-30 主机例保', vendorDoc: 'MAN 维护手册 6L23/30H · 4.2 节' },
    conflicts: [
      { type: '作业', ref: '锚地测量作业（全天）', at: '2026-12-01', source: '作业计划 OPS-2026-1180' },
      { type: '备件', ref: '燃油滤芯 2 件未到货', at: '2026-12-03', source: '备件申领 SP-2026-0452' }
    ],
    windows: [{ label: '首选', from: '2026-12-02 08:00', to: '2026-12-02 12:00' }, { label: '可选', from: '2026-12-03 13:00', to: '2026-12-03 17:00' }],
    remind: { at: '2026-12-01 08:00', label: '计时到期前 24 h', version: 'V2' },
    progress: [{ at: '2026-11-29 16:20', label: '生成优化建议（王海涛）', by: '王海涛' }, { at: '2026-11-30 08:05', label: '提交确认', by: '王海涛' }],
    content: itemMeta('it-main-routine').content,
    materials: itemMeta('it-main-routine').materials
  })

  push({
    id: 'p-02', planNo: 'MP-2026-0138', shipId: 's-measure', deviceId: 'aux-1', itemId: 'it-aux-insul',
    maintType: 'routine', cycleOrigin: { label: '92 天', hours: null }, cycleSuggested: { label: '92 天', hours: null, why: '维持现行周期' },
    dueAt: '2026-12-06 08:00', plannedAt: '2026-12-05 09:00', windowTo: '2026-12-05 11:00',
    owner: '林明', status: 'dispatched',
    basis: '日历周期：距到期 6 天',
    baseline: { timerSource: '维保台账 · 上次验收日期', readingAt: '2026-09-04', lastAccept: '2026-09-04 发电机绝缘检测', vendorDoc: '电气设备预防性试验规程 · 5.3' },
    conflicts: [],
    windows: [{ label: '首选', from: '2026-12-05 09:00', to: '2026-12-05 11:00' }],
    remind: { at: '2026-12-04 09:00', label: '到期前 2 天', version: 'V1' },
    progress: [{ at: '2026-11-27 10:12', label: '生成优化建议（林明）', by: '林明' }, { at: '2026-11-28 09:00', label: '下达（陈国栋）', by: '陈国栋' }],
    content: '冷态测量绕组绝缘电阻与吸收比，记录环境温湿度',
    materials: [{ name: '绝缘电阻表', qty: '1 台' }]
  })

  push({
    id: 'p-03', planNo: 'MP-2026-0132', shipId: 's-measure', deviceId: 'hull-plate', itemId: 'it-hull-thick',
    maintType: 'special', cycleOrigin: { label: '730 天', hours: null }, cycleSuggested: { label: '730 天', hours: null, why: '维持现行周期' },
    dueAt: '2026-11-27 08:00', plannedAt: '2026-11-26 08:00', windowTo: '2026-11-26 18:00',
    owner: '黄立诚', status: 'overdue',
    basis: '日历周期：已逾期 3 天',
    baseline: { timerSource: '船体检验台账 · 上次测厚报告', readingAt: '2024-11-27', lastAccept: '2024-11-27 船体外板测厚', vendorDoc: '船体检验规程 · 测厚要求' },
    conflicts: [{ type: '作业', ref: '航道疏浚外业（2 天）', at: '2026-12-04', source: '作业计划 OPS-2026-1186' }],
    windows: [{ label: '首选', from: '2026-12-02 08:00', to: '2026-12-02 18:00' }],
    remind: { at: '2026-11-26 08:00', label: '到期前 1 天（发送失败）', version: 'V1', failed: true },
    progress: [{ at: '2026-11-20 15:00', label: '生成优化建议（黄立诚）', by: '黄立诚' }, { at: '2026-11-23 09:30', label: '下达（陈国栋）', by: '陈国栋' }, { at: '2026-11-27 08:00', label: '系统标记逾期', by: '系统' }],
    content: 'A1~A6 测点超声测厚，与上次测厚对比出报告',
    materials: [{ name: '测厚耦合剂', qty: '2 瓶' }]
  })

  push({
    id: 'p-04', planNo: 'MP-2026-0129', shipId: 's-dongfang', deviceId: 'main-1', itemId: 'it-main-routine',
    maintType: 'routine', cycleOrigin: { label: '250 h', hours: 250 }, cycleSuggested: { label: '250 h', hours: 250, why: '维持现行周期' },
    dueAt: '2026-12-09 08:00', plannedAt: '2026-12-08 08:00', windowTo: '2026-12-08 12:00',
    owner: '周远', status: 'executing',
    basis: '小时周期：距计时到期 112 h',
    readHours: HOURS['s-dongfang'], baseHours: 12500,
    baseline: { timerSource: '机务监测网关 · 主机累计运行小时', readingAt: '2026-11-30 07:00', lastAccept: '2026-10-12 主机例保', vendorDoc: 'MAN 维护手册 6L23/30H · 4.2 节' },
    conflicts: [],
    windows: [{ label: '首选', from: '2026-12-08 08:00', to: '2026-12-08 12:00' }],
    remind: { at: '2026-12-08 08:00', label: '到期前 24 h', version: 'V1' },
    progress: [{ at: '2026-11-25 09:00', label: '生成优化建议（周远）', by: '周远' }, { at: '2026-11-26 09:00', label: '下达（陈国栋）', by: '陈国栋' }, { at: '2026-11-30 07:40', label: '开始执行（周远）', by: '周远' }],
    content: itemMeta('it-main-routine').content,
    materials: itemMeta('it-main-routine').materials
  })

  push({
    id: 'p-05', planNo: 'MP-2026-0118', shipId: 's-dongfang', deviceId: 'nav-radar', itemId: 'it-nav-annual',
    maintType: 'annual', cycleOrigin: { label: '365 天', hours: null }, cycleSuggested: { label: '365 天', hours: null, why: '维持现行周期' },
    dueAt: '2026-12-20 08:00', plannedAt: '2026-12-18 08:00', windowTo: '2026-12-18 17:00',
    owner: '林明', status: 'conflict',
    basis: '日历周期：距到期 20 天；与检验机构排期冲突',
    baseline: { timerSource: '设备档案 · 上次检验日期', readingAt: '2025-12-20', lastAccept: '2025-12-20 导航设备年度检验', vendorDoc: '船舶导航设备检验规则 · 第 4 章' },
    conflicts: [{ type: '外部', ref: '检验机构 12-18 已排满，最早 12-22', at: '2026-12-18', source: '检验预约 CG-2026-0331' }],
    windows: [{ label: '首选', from: '2026-12-22 08:00', to: '2026-12-22 17:00' }],
    remind: { at: '2026-12-19 08:00', label: '到期前 1 天', version: 'V1' },
    progress: [{ at: '2026-11-18 10:00', label: '生成优化建议（林明）', by: '林明' }, { at: '2026-11-20 10:00', label: '下达（陈国栋）', by: '陈国栋' }, { at: '2026-11-26 14:00', label: '记录冲突：检验排期', by: '林明' }],
    content: '雷达/AIS/ECDIS 功能校验、天线与接线检查、出具检验记录',
    materials: []
  })

  push({
    id: 'p-06', planNo: 'MP-2026-0102', shipId: 's-sanya', deviceId: 'main-1', itemId: 'it-main-inter',
    maintType: 'intermediate', cycleOrigin: { label: '1000 h / 365 天', hours: 1000 }, cycleSuggested: { label: '900 h', hours: 900, why: '近 3 个月负荷率 87%，缸套磨损偏快' },
    dueAt: '2027-01-15 08:00', plannedAt: '2027-01-12 08:00', windowTo: '2027-01-16 17:00',
    owner: '王海涛', status: 'draft',
    basis: '小时/日历双周期，先触发者为准（预计 2027-01-15 到期，实测读数 31 240 h）',
    readHours: HOURS['s-sanya'], baseHours: 32000,
    baseline: { timerSource: '机务监测网关 · 主机累计运行小时', readingAt: '2026-11-30 07:00', lastAccept: '2026-03-18 主机中修', vendorDoc: 'MAN 维护手册 6L23/30H · 4.5 节' },
    conflicts: [],
    windows: [{ label: '首选', from: '2027-01-12 08:00', to: '2027-01-16 17:00' }],
    remind: { at: '2027-01-08 08:00', label: '预计到期前 7 天', version: 'V1' },
    progress: [{ at: '2026-11-28 15:30', label: '保存建议草稿（王海涛）', by: '王海涛' }],
    content: itemMeta('it-main-inter').content,
    materials: itemMeta('it-main-inter').materials
  })

  push({
    id: 'p-07', planNo: 'MP-2026-0097', shipId: 's-sanya', deviceId: 'aid-light', itemId: 'it-aid-annual',
    maintType: 'annual', cycleOrigin: { label: '365 天', hours: null }, cycleSuggested: { label: '365 天', hours: null, why: '维持现行周期' },
    dueAt: '2026-12-12 08:00', plannedAt: '2026-12-11 08:00', windowTo: '2026-12-11 16:00',
    owner: '黄立诚', status: 'returned',
    basis: '日历周期：距到期 12 天',
    baseline: { timerSource: '设备档案 · 上次验收日期', readingAt: '2025-12-12', lastAccept: '2025-12-12 助航设施年度检验', vendorDoc: '船舶信号设备检验规则 · 第 3 章' },
    conflicts: [],
    windows: [{ label: '首选', from: '2026-12-11 08:00', to: '2026-12-11 16:00' }],
    remind: { at: '2026-12-10 08:00', label: '到期前 1 天', version: 'V2' },
    progress: [{ at: '2026-11-20 09:00', label: '下达（陈国栋）', by: '陈国栋' }, { at: '2026-11-28 16:20', label: '登记完成（黄立诚）', by: '黄立诚' }, { at: '2026-11-29 09:10', label: '验收退回（陈国栋）', by: '陈国栋' }],
    content: '号灯号型、声响信号装置功能与安装位置核查',
    materials: [{ name: '号灯泡', qty: '2 只' }],
    feedback: { actualAt: '2026-11-28 14:00', hourReading: null, result: '号灯功能正常，声响信号测试通过', parts: '更换号灯泡 1 只', files: [] },
    acceptance: { at: '2026-11-29 09:10', by: '陈国栋', pass: false, note: '缺少号灯照度测试记录与现场照片，退回补充' }
  })

  push({
    id: 'p-08', planNo: 'MP-2026-0088', shipId: 's-lingao', deviceId: 'aux-2', itemId: 'it-aux-routine',
    maintType: 'routine', cycleOrigin: { label: '500 h', hours: 500 }, cycleSuggested: { label: '500 h', hours: 500, why: '维持现行周期' },
    dueAt: '2026-12-04 08:00', plannedAt: '2026-12-03 13:00', windowTo: '2026-12-03 17:00',
    owner: '周远', status: 'adjusting',
    basis: '小时周期：距计时到期 40 h（计时数据 11-15 起中断，按约定基线推算）',
    readHours: HOURS['s-lingao'], baseHours: 19000,
    baseline: { timerSource: '人工抄录（网关 11-15 起离线）', readingAt: '2026-11-15 20:00', lastAccept: '2026-09-02 辅机例保', vendorDoc: '潍柴 CCFJ-200J 保养手册 · 3.1 节', manual: true },
    conflicts: [{ type: '备件', ref: '机油滤芯 1 件待入库', at: '2026-12-02', source: '备件申领 SP-2026-0471' }],
    windows: [{ label: '首选', from: '2026-12-03 13:00', to: '2026-12-03 17:00' }, { label: '可选', from: '2026-12-05 08:00', to: '2026-12-05 12:00' }],
    remind: { at: '2026-12-03 08:00', label: '到期前 1 天', version: 'V1' },
    progress: [{ at: '2026-11-22 10:00', label: '下达（陈国栋）', by: '陈国栋' }, { at: '2026-11-27 15:40', label: '申请调整（周远）', by: '周远' }],
    adjustments: [{ at: '2026-11-27 15:40', by: '周远', reason: '机油滤芯未到货，申请改期至 12-05', from: '2026-12-03 13:00', to: '2026-12-05 08:00', status: '待审批' }],
    content: itemMeta('it-aux-routine').content,
    materials: itemMeta('it-aux-routine').materials
  })

  push({
    id: 'p-09', planNo: 'MP-2026-0075', shipId: 's-chengmai', deviceId: 'nav-ais', itemId: 'it-nav-annual',
    maintType: 'annual', cycleOrigin: { label: '365 天', hours: null }, cycleSuggested: { label: '365 天', hours: null, why: '维持现行周期' },
    dueAt: '2026-11-20 08:00', plannedAt: '2026-11-19 08:00', windowTo: '2026-11-19 17:00',
    owner: '林明', status: 'done',
    basis: '日历周期：已完成',
    baseline: { timerSource: '设备档案 · 上次验收日期', readingAt: '2025-11-20', lastAccept: '2025-11-20 导航设备年度检验', vendorDoc: '船舶导航设备检验规则 · 第 4 章' },
    conflicts: [],
    windows: [{ label: '首选', from: '2026-11-19 08:00', to: '2026-11-19 17:00' }],
    remind: { at: '2026-11-18 08:00', label: '到期前 1 天', version: 'V1' },
    progress: [{ at: '2026-11-10 09:00', label: '下达（陈国栋）', by: '陈国栋' }, { at: '2026-11-19 16:40', label: '登记完成（林明）', by: '林明' }, { at: '2026-11-20 09:20', label: '验收通过（陈国栋），下次周期基准回写 2026-11-20', by: '陈国栋' }],
    content: '雷达/AIS/ECDIS 功能校验、天线与接线检查、出具检验记录',
    materials: [],
    feedback: { actualAt: '2026-11-19 14:30', hourReading: null, result: 'AIS 静态信息、动态信息与天线驻波比均正常', parts: '更换天线馈线 1 根', files: ['ais-check-20261119.pdf'] },
    acceptance: { at: '2026-11-20 09:20', by: '陈国栋', pass: true, note: '证据齐全，周期基准更新为 2026-11-20' }
  })

  push({
    id: 'p-10', planNo: 'MP-2026-0061', shipId: 's-measure', deviceId: 'main-2', itemId: 'it-oil-test',
    maintType: 'routine', cycleOrigin: { label: '250 h', hours: 250 }, cycleSuggested: { label: '250 h', hours: 250, why: '维持现行周期' },
    dueAt: '2026-12-16 08:00', plannedAt: '2026-12-15 08:00', windowTo: '2026-12-15 10:00',
    owner: '王海涛', status: 'dispatched',
    basis: '小时周期：距计时到期 164 h',
    readHours: HOURS['s-measure'], baseHours: 24750,
    baseline: { timerSource: '机务监测网关 · 主机累计运行小时', readingAt: '2026-11-29 23:59', lastAccept: '2026-11-02 滑油取样化验', vendorDoc: '油液监测作业指导书 · OIL-02' },
    conflicts: [],
    windows: [{ label: '首选', from: '2026-12-15 08:00', to: '2026-12-15 10:00' }],
    remind: { at: '2026-12-15 08:00', label: '到期前 24 h', version: 'V1' },
    progress: [{ at: '2026-11-24 11:00', label: '下达（陈国栋）', by: '陈国栋' }],
    content: itemMeta('it-oil-test').content,
    materials: itemMeta('it-oil-test').materials
  })

  push({
    id: 'p-11', planNo: 'MP-2026-0052', shipId: 's-chengmai', deviceId: 'aux-3', itemId: 'it-aux-routine',
    maintType: 'routine', cycleOrigin: { label: '500 h', hours: 500 }, cycleSuggested: { label: '500 h', hours: 500, why: '维持现行周期' },
    dueAt: '2026-12-28 08:00', plannedAt: '2026-12-27 08:00', windowTo: '2026-12-27 12:00',
    owner: '黄立诚', status: 'pending',
    basis: '小时周期：距计时到期 260 h',
    readHours: HOURS['s-chengmai'], baseHours: 9500,
    baseline: { timerSource: '人工抄录（网关 09-20 起离线）', readingAt: '2026-11-18 18:00', lastAccept: '2026-07-28 辅机例保', vendorDoc: '潍柴 CCFJ-200J 保养手册 · 3.1 节', manual: true },
    conflicts: [],
    windows: [{ label: '首选', from: '2026-12-27 08:00', to: '2026-12-27 12:00' }],
    remind: { at: '2026-12-27 08:00', label: '到期前 24 h', version: 'V1' },
    progress: [{ at: '2026-11-29 17:10', label: '生成优化建议（黄立诚）', by: '黄立诚' }],
    content: itemMeta('it-aux-routine').content,
    materials: itemMeta('it-aux-routine').materials
  })

  return rows
}

// ---------------- 状态存储 ----------------

const state = { data: null, loaded: false }

function ensure() {
  if (state.loaded) return
  state.loaded = true
  const raw = localStorage.getItem(STORE_KEY)
  if (raw) {
    try {
      const parsed = JSON.parse(raw)
      if (parsed && parsed.ver === STORE_VER && Array.isArray(parsed.plans)) {
        state.data = parsed
        return
      }
    } catch (e) { /* ignore */ }
  }
  state.data = { ver: STORE_VER, plans: seedPlans() }
  persist()
}

function persist() {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(state.data)) } catch (e) { /* ignore */ }
}

function clone(list) {
  return JSON.parse(JSON.stringify(list))
}

export function resetMock() {
  state.data = { ver: STORE_VER, plans: seedPlans() }
  state.loaded = true
  persist()
}

export function listShips() {
  return SHIPS.map((s) => ({ id: s.id, name: s.name, code: s.code, type: s.type }))
}

export function listDevices(shipId) {
  return DEVICE_TEMPLATES.map((d) => ({ id: d.id, name: d.name, group: d.group }))
}

export function listItems(shipId, deviceId) {
  const g = deviceId ? deviceOf(shipId, deviceId).group : null
  return ITEMS.filter((i) => !g || i.deviceGroups.indexOf(g) >= 0)
}

// ---------------- 查询 ----------------

function windowMatches(plan, windowKey) {
  if (!windowKey || windowKey === 'all') return true
  const diff = dayDiff(TODAY, iso(plan.dueAt))
  if (windowKey === 'overdue') return diff < 0 && plan.status !== 'done'
  const meta = DUE_WINDOWS.find((w) => w.key === windowKey)
  if (!meta || !meta.days) return true
  return diff >= 0 && diff <= meta.days
}

export function listPlans(filters = {}) {
  ensure()
  let rows = state.data.plans.slice()
  if (filters.shipId) rows = rows.filter((p) => p.shipId === filters.shipId)
  if (filters.deviceId) rows = rows.filter((p) => p.deviceId === filters.deviceId)
  if (filters.maintType) rows = rows.filter((p) => p.maintType === filters.maintType)
  if (filters.owner) rows = rows.filter((p) => p.owner === filters.owner)
  if (filters.status) rows = rows.filter((p) => p.status === filters.status)
  if (filters.dueWindow) rows = rows.filter((p) => windowMatches(p, filters.dueWindow))
  return clone(rows).sort((a, b) => String(a.dueAt).localeCompare(String(b.dueAt)))
}

export function kpis(rows) {
  const active = rows.filter((p) => p.status !== 'done')
  return {
    near: active.filter((p) => {
      const d = dayDiff(TODAY, iso(p.dueAt))
      return d >= 0 && d <= 7
    }).length,
    overdue: active.filter((p) => dayDiff(TODAY, iso(p.dueAt)) < 0).length,
    conflict: active.filter((p) => (p.conflicts || []).length > 0).length,
    done: rows.filter((p) => p.status === 'done').length
  }
}

export function getPlan(id) {
  ensure()
  const p = state.data.plans.find((x) => x.id === id)
  return p ? clone(p) : null
}

export function remainingHours(plan) {
  if (!plan.cycleOrigin || plan.cycleOrigin.hours === null || plan.readHours === undefined) return null
  return plan.baseHours + plan.cycleOrigin.hours - plan.readHours
}

// ---------------- 日历 ----------------

export function calendarOf(monthKey, filters = {}) {
  const rows = listPlans(filters)
  const days = []
  const [y, m] = monthKey.split('-').map(Number)
  const first = new Date(y, m - 1, 1)
  const start = new Date(first)
  start.setDate(1 - ((first.getDay() + 6) % 7)) // 周一开头
  for (let i = 0; i < 42; i += 1) {
    const d = new Date(start)
    d.setDate(start.getDate() + i)
    days.push(fmtDate(d))
  }
  const monthDays = days.filter((x) => x.slice(0, 7) === monthKey)
  const events = []
  allOccupancy().forEach((o) => {
    if (filters.shipId && o.shipId !== filters.shipId) return
    for (let d = o.from; d <= o.to; d = addDays(d, 1)) {
      events.push({ date: d, type: 'occupy', label: o.label, source: o.source, shipId: o.shipId })
    }
  })
  rows.forEach((p) => {
    const start2 = iso(p.plannedAt)
    const end2 = iso(p.windowTo || p.plannedAt)
    for (let d = start2; d <= end2; d = addDays(d, 1)) {
      events.push({ date: d, type: 'plan', label: `${shipMeta(p.shipId).name} · ${itemMeta(p.itemId).name}`, planId: p.id, planNo: p.planNo, status: p.status })
    }
    events.push({ date: iso(p.dueAt), type: 'due', label: `${itemMeta(p.itemId).name} 最晚完成`, planId: p.id, planNo: p.planNo, overdue: iso(p.dueAt) < TODAY })
  })
  const byDate = {}
  events.forEach((e) => {
    if (monthDays.indexOf(e.date) < 0) return
    byDate[e.date] = byDate[e.date] || []
    byDate[e.date].push(e)
  })
  return { days, monthDays, byDate }
}

// ---------------- 优化建议 ----------------

function freeWindows(shipId, from, take = 2) {
  const out = []
  let d = from
  for (let guard = 0; guard < 60 && out.length < take; guard += 1) {
    const busy = occupancyOf(shipId, d, d)
    if (!busy.length) {
      out.push({ label: out.length === 0 ? '首选' : '可选', from: d + ' 08:00', to: d + (out.length === 0 ? ' 12:00' : ' 17:00') })
    }
    d = addDays(d, 1)
  }
  return out
}

export function buildSuggestion({ shipId, deviceId, itemId, owner }) {
  const item = itemMeta(itemId)
  const ship = shipMeta(shipId)
  const dev = deviceOf(shipId, deviceId)
  const readHours = HOURS[shipId] || 12480

  // 双周期：小时与日历同时存在时取先触发者
  let hourDue = null
  let dayDue = null
  if (item.hourCycle) {
    const base = Math.ceil(readHours / item.hourCycle) * item.hourCycle
    hourDue = addDays(TODAY, Math.max(1, Math.round((base - readHours) / 8)))
  }
  if (item.dayCycle) dayDue = addDays(TODAY, Math.min(item.dayCycle, 40))
  const dueAt = hourDue && dayDue ? (hourDue < dayDue ? hourDue : dayDue) : hourDue || dayDue
  const remaining = item.hourCycle ? Math.ceil(readHours / item.hourCycle) * item.hourCycle - readHours : null

  const suggested = item.hourCycle && dev.group === 'main' && item.id === 'it-main-routine'
    ? { label: '200 h', hours: 200, why: '厂家通告 SL-2026-07：连续高负荷工况缩短至 200 h；近 3 个月负荷率 82%' }
    : { label: item.hourCycle ? item.hourCycle + ' h' : item.dayCycle + ' 天', hours: item.hourCycle, why: '维持厂家现行周期' }

  const windows = freeWindows(shipId, addDays(dueAt, -1), 2)
  const conflicts = []
  occupancyOf(shipId, windows[0] ? windows[0].from.slice(0, 10) : dueAt, windows[0] ? windows[0].to.slice(0, 10) : dueAt)
    .forEach((o) => conflicts.push({ type: '作业', ref: o.label, at: o.from, source: o.source }))
  if (itemId === 'it-main-routine' && shipId === 's-measure') {
    conflicts.push({ type: '备件', ref: '燃油滤芯 2 件未到货', at: '2026-12-03', source: '备件申领 SP-2026-0452' })
  }

  return {
    shipId, deviceId, itemId, owner,
    shipName: ship.name, deviceName: dev.name, itemName: item.name, maintType: item.maintType,
    cycleOrigin: { label: item.hourCycle ? item.hourCycle + ' h' : item.dayCycle + ' 天', hours: item.hourCycle },
    cycleSuggested: suggested,
    latest: { hours: readHours, at: '2026-11-29 23:59', source: '机务监测网关 · 主机累计运行小时', remaining },
    dueAt: dueAt + ' 08:00',
    dueKind: remaining !== null ? '实测到期' : '预计到期',
    windows,
    conflicts,
    rigid: !!item.rigid,
    baseline: {
      timerSource: item.hourCycle ? '机务监测网关 · 设备累计运行小时' : '维保台账 · 上次验收日期',
      readingAt: '2026-11-29 23:59',
      lastAccept: '2026-10-30 ' + item.name,
      vendorDoc: item.vendorDoc
    },
    evidence: {
      faults: shipId === 's-measure' && deviceId === 'main-1' ? ['2026-10-18 排气温度高报警（右舷）'] : [],
      load: '近 3 个月平均负荷 82%，累计运行 128 h',
      lastDone: '2026-10-30 ' + item.name,
      report: shipId === 's-measure' ? 'TSE-CL01-20261115 · V4（主机 1# 异常 46 分）' : 'TSE-DF501-20261110 · V2（设备正常）'
    }
  }
}

// ---------------- 计划动作 ----------------

function nextPlanNo() {
  ensure()
  const used = state.data.plans.map((p) => Number(String(p.planNo).split('-').pop()) || 0)
  return 'MP-2026-' + String(Math.max(...used, 140) + 1).padStart(4, '0')
}

export function planFromSuggestion(sug, status = 'pending') {
  ensure()
  const item = itemMeta(sug.itemId)
  const plan = {
    id: 'p-' + Date.now(),
    planNo: nextPlanNo(),
    shipId: sug.shipId,
    deviceId: sug.deviceId,
    itemId: sug.itemId,
    maintType: sug.maintType,
    cycleOrigin: sug.cycleOrigin,
    cycleSuggested: sug.cycleSuggested,
    dueAt: sug.dueAt,
    plannedAt: sug.windows[0] ? sug.windows[0].from : sug.dueAt,
    windowTo: sug.windows[0] ? sug.windows[0].to : sug.dueAt,
    owner: sug.owner || OWNERS[0],
    status,
    basis: (sug.cycleOrigin.hours ? '小时周期' : '日历周期') + '：' + (sug.latest.remaining !== null ? '距计时到期 ' + sug.latest.remaining + ' h' : '按基准日期推算'),
    readHours: sug.latest.hours,
    baseHours: Math.floor(sug.latest.hours / (sug.cycleOrigin.hours || 1000)) * (sug.cycleOrigin.hours || 1000),
    baseline: sug.baseline,
    conflicts: sug.conflicts,
    windows: sug.windows,
    remind: { at: addDays(sug.dueAt, -1) + ' 08:00', label: '到期前 24 h', version: 'V1' },
    progress: [{ at: TODAY_LABEL, label: status === 'draft' ? '保存建议草稿' : '保存建议并提交确认', by: sug.owner || OWNERS[0] }],
    adjustments: [],
    feedback: null,
    acceptance: null,
    attachments: [],
    content: item.content,
    materials: item.materials
  }
  state.data.plans.push(plan)
  persist()
  return clone(plan)
}

export function dispatchPlan(id, conflictsNow, force) {
  ensure()
  const p = state.data.plans.find((x) => x.id === id)
  if (!p) return null
  p.conflicts = conflictsNow || []
  p.status = p.conflicts.length && !force ? 'conflict' : 'dispatched'
  p.progress.push({
    at: TODAY_LABEL,
    label: force ? '记录 ' + p.conflicts.length + ' 项冲突后下达（陈国栋）' : (p.conflicts.length ? '下达校验发现冲突，已定位' : '下达（陈国栋）'),
    by: '陈国栋'
  })
  persist()
  return clone(p)
}

export function reschedulePlan(id, window, reason) {
  ensure()
  const p = state.data.plans.find((x) => x.id === id)
  if (!p) return null
  p.adjustments.push({ at: TODAY_LABEL, by: '陈国栋', reason: reason || '排期调整', from: p.plannedAt, to: window.from, status: '已通过' })
  p.plannedAt = window.from
  p.windowTo = window.to
  // 改期后不再与窗口重叠的作业冲突自动消解，备件/资源类保留
  const [wf, wt] = [String(window.from).slice(0, 10), String(window.to).slice(0, 10)]
  p.conflicts = (p.conflicts || []).filter((c) => {
    if (c.type !== '作业') return true
    const d = String(c.at).slice(0, 10)
    return d >= wf && d <= wt
  })
  p.status = p.conflicts && p.conflicts.length ? 'conflict' : 'dispatched'
  p.progress.push({ at: TODAY_LABEL, label: '调整排期至 ' + window.from, by: '陈国栋' })
  persist()
  return clone(p)
}

export function requestAdjust(id, reason) {
  ensure()
  const p = state.data.plans.find((x) => x.id === id)
  if (!p) return null
  p.status = 'adjusting'
  p.adjustments.push({ at: TODAY_LABEL, by: p.owner, reason, from: p.plannedAt, to: p.plannedAt, status: '待审批' })
  p.progress.push({ at: TODAY_LABEL, label: '申请调整（' + p.owner + '）：' + reason, by: p.owner })
  persist()
  return clone(p)
}

export function registerComplete(id, fb) {
  ensure()
  const p = state.data.plans.find((x) => x.id === id)
  if (!p) return null
  p.feedback = fb
  p.status = 'executing'
  p.progress.push({ at: TODAY_LABEL, label: '登记完成，等待验收（' + p.owner + '）', by: p.owner })
  persist()
  return clone(p)
}

export function acceptPlan(id, pass, note) {
  ensure()
  const p = state.data.plans.find((x) => x.id === id)
  if (!p) return null
  p.acceptance = { at: TODAY_LABEL, by: '陈国栋', pass, note }
  if (pass) {
    p.status = 'done'
    const item = itemMeta(p.itemId)
    const base = p.feedback && p.feedback.actualAt ? String(p.feedback.actualAt).slice(0, 10) : TODAY
    p.baseline = { ...p.baseline, lastAccept: base + ' ' + item.name, readingAt: base }
    if (p.feedback && p.feedback.hourReading) p.baseHours = Number(p.feedback.hourReading)
    p.nextDueAt = item.dayCycle ? addDays(base, item.dayCycle) + ' 08:00' : null
    p.dueAt = p.nextDueAt || p.dueAt
    p.basis = '验收通过回写基准 ' + base + (item.dayCycle ? '，下次日历周期 ' + item.dayCycle + ' 天后到期' : '')
    p.progress.push({ at: TODAY_LABEL, label: '验收通过（陈国栋），下次周期基准回写 ' + base, by: '陈国栋' })
  } else {
    p.status = 'returned'
    p.progress.push({ at: TODAY_LABEL, label: '验收退回（陈国栋）：' + note, by: '陈国栋' })
  }
  persist()
  return clone(p)
}

export function reminders() {
  ensure()
  return clone(state.data.plans
    .filter((p) => p.status !== 'done')
    .map((p) => ({
      planId: p.id,
      planNo: p.planNo,
      label: itemMeta(p.itemId).name,
      at: p.remind.at,
      version: p.remind.version,
      failed: !!p.remind.failed,
      status: p.status
    }))
    .sort((a, b) => a.at.localeCompare(b.at)))
}

export function ruleCatalog() {
  return {
    version: RULE_VERSION,
    rows: [
      { key: 'hour-first', label: '双周期取先触发者', desc: '日历周期与小时周期并行时，先到期的约束作为到期依据' },
      { key: 'manual-baseline', label: '无可信计时', desc: '网关离线时按约定基线推算，并提示人工核查' },
      { key: 'rigid', label: '刚性期限', desc: '年度检验、例保等刚性项目不得超出最晚完成时间' },
      { key: 'recheck', label: '下达再校验', desc: '计划下达时重新校验当前作业与备件资源' }
    ]
  }
}
