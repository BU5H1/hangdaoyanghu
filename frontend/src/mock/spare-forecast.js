// 备件消耗预测 —— 原型 mock
// 口径：历史用量来自备件领用/退库台账，预测量按「季节性 + 运行工时回归」推导；
// 区间仅在方法支持时给出（人工估算、样本不足不提供区间）。
import { SHIPS } from './tech-status-eval'

export { SHIPS }

export const STORE_KEY = 'yh_spare_forecast_v1'
export const STORE_VER = 2
export const TODAY = '2026-11-30'
export const TODAY_LABEL = '2026-11-30 08:00'
export const MODEL_VERSION = 'SPF-2026 v2.1'

export const UNITS = [
  { id: 'u-main', name: '海南省琼州海峡航道养护中心', short: '中心本部' },
  { id: 'u-sanya', name: '三亚养护分中心', short: '三亚分中心' }
]

export const CATEGORIES = [
  { key: 'filter', label: '滤芯' },
  { key: 'seal', label: '密封件' },
  { key: 'elec', label: '电气件' },
  { key: 'part', label: '专用备件' }
]

export const PERIODS = [
  { key: '3m', label: '未来 3 个月', months: 3, factor: 1 },
  { key: '6m', label: '未来 6 个月', months: 6, factor: 1.9 }
]

export const GRANULARITY = [
  { key: 'month', label: '按月' },
  { key: 'quarter', label: '按季度' }
]

// 质量状态：草稿 / 已确认 / 需核查 / 计算中 / 计算失败 / 人工估算 / 样本不足
export const QUALITY = {
  draft: { label: '预测草稿', type: 'info' },
  confirmed: { label: '已确认', type: 'success' },
  need: { label: '需核查', type: 'warning' },
  running: { label: '计算中', type: 'primary' },
  failed: { label: '计算失败', type: 'danger' },
  manual: { label: '人工估算', type: 'warning' },
  insufficient: { label: '样本不足', type: 'warning' }
}

export const METHODS = {
  seasonal: { label: '季节性 + 工时回归', hasRange: true },
  manual: { label: '人工估算', hasRange: false },
  sparse: { label: '样本不足未运行', hasRange: false }
}

export const PRIORITIES = [
  { key: 'high', label: '高' },
  { key: 'normal', label: '中' },
  { key: 'low', label: '低' }
]

const HISTORY_MONTHS = ['2026-03', '2026-04', '2026-05', '2026-06', '2026-07', '2026-08', '2026-09', '2026-10', '2026-11']
const FORECAST_MONTHS = ['2026-12', '2027-01', '2027-02', '2027-03', '2027-04', '2027-05']

function monthLabel(key) {
  const [y, m] = key.split('-')
  return y + '-' + m
}

function quarterLabel(key) {
  const [y, m] = key.split('-').map(Number)
  return y + ' Q' + (Math.floor((m - 1) / 3) + 1)
}

// 备件种子：devices 用 shipId + deviceId（与设备树一致）
const SEED_PARTS = [
  {
    id: 'sp-01',
    code: 'SP-OIL-001',
    name: '机油滤芯',
    spec: '6L23/30H 专用 · 2 件/次',
    unit: '件',
    category: 'filter',
    unitId: 'u-main',
    devices: [
      { shipId: 's-measure', deviceId: 'main-1', name: '示例测量船 · 主机 1#' },
      { shipId: 's-measure', deviceId: 'main-2', name: '示例测量船 · 主机 2#' }
    ],
    method: 'seasonal',
    quality: 'confirmed',
    hist: [2, 2, 1, 3, 2, 2, 3, 2, 3],
    forecast: [4, 4, 4],
    range: [10, 15],
    replaceBy: '2026-12-20',
    replaceBasis: '维保安排：主机例保 2026-12-02 起 3 个月内',
    stock: 6,
    stockAt: '2026-11-29 18:00',
    stockSource: '备件库台账（中心库）',
    hours: 720,
    confirmedQty: 12,
    priority: 'high',
    confirmedBy: '陈国栋',
    confirmedAt: '2026-11-28 10:20',
    note: '11 月主机例保后用量上升，已按 12 件备货'
  },
  {
    id: 'sp-02',
    code: 'SP-FUEL-002',
    name: '燃油滤芯',
    spec: '粗滤 + 精滤套装',
    unit: '套',
    category: 'filter',
    unitId: 'u-main',
    devices: [
      { shipId: 's-measure', deviceId: 'main-1', name: '示例测量船 · 主机 1#' },
      { shipId: 's-dongfang', deviceId: 'main-1', name: '琼港航东方 501 · 主机 1#' }
    ],
    method: 'seasonal',
    quality: 'draft',
    hist: [1, 1, 1, 2, 1, 1, 2, 1, 2],
    forecast: [3, 3, 3],
    range: [7, 12],
    replaceBy: '2027-01-10',
    replaceBasis: '预测窗口：燃油系统保养周期 500 h',
    stock: 4,
    stockAt: '2026-11-29 18:00',
    stockSource: '备件库台账（中心库）',
    hours: 500
  },
  {
    id: 'sp-03',
    code: 'SP-AIR-003',
    name: '空气滤芯',
    spec: '空压机进气滤芯',
    unit: '件',
    category: 'filter',
    unitId: 'u-main',
    devices: [{ shipId: 's-lingao', deviceId: 'main-1', name: '琼港航临高 501 · 主机 1#' }],
    method: 'seasonal',
    quality: 'need',
    hist: [1, 0, 1, 1, 0, 1, 1, 0, 1],
    forecast: [2, 2, 2],
    range: [4, 8],
    replaceBy: '2027-01-20',
    replaceBasis: '预测窗口：空压机季度保养',
    stock: null,
    stockAt: null,
    stockSource: null,
    hours: 420,
    missing: {
      reason: '2026-08 领用单缺少出库明细，无法确认实际耗用',
      at: '2026-11-30 07:40',
      months: ['2026-08'],
      fields: ['领用明细', '出库数量']
    }
  },
  {
    id: 'sp-04',
    code: 'SP-SEAL-004',
    name: '主机密封垫套件',
    spec: '缸盖垫 + 排气管垫 各 1',
    unit: '套',
    category: 'seal',
    unitId: 'u-main',
    devices: [{ shipId: 's-measure', deviceId: 'main-1', name: '示例测量船 · 主机 1#' }],
    method: 'seasonal',
    quality: 'draft',
    hist: [0, 1, 0, 0, 1, 0, 1, 0, 1],
    forecast: [2, 1, 2],
    range: [3, 6],
    replaceBy: '2026-12-25',
    replaceBasis: '维保安排：主机例保拆检时更换',
    stock: 1,
    stockAt: '2026-11-29 18:00',
    stockSource: '备件库台账（中心库）',
    hours: 680
  },
  {
    id: 'sp-05',
    code: 'SP-ELEC-021',
    name: '号灯泡（白色）',
    spec: '助航灯 24V / 100W',
    unit: '只',
    category: 'elec',
    unitId: 'u-sanya',
    devices: [{ shipId: 's-sanya', deviceId: 'aid-lgt', name: '琼港航三亚 501 · 航行灯与信号灯' }],
    method: 'manual',
    quality: 'manual',
    hist: [2, 1, 2, 2, 1, 2, 2, 1, 2],
    forecast: [5, 5, 5],
    range: null,
    replaceBy: '2027-01-15',
    replaceBasis: '预测窗口：灯具季度巡检批次',
    stock: 12,
    stockAt: '2026-11-28 16:30',
    stockSource: '三亚分中心库台账',
    hours: 240,
    manual: {
      basis: '按近 9 个月巡检更换记录平均 2 只/月，叠加 12 月灯器年检，人工上浮至 5 只/月',
      by: '黄立诚',
      at: '2026-11-27 15:10'
    }
  },
  {
    id: 'sp-06',
    code: 'SP-ELEC-006',
    name: '绝缘电阻表电池组',
    spec: '12V 镍氢 · 便携式',
    unit: '组',
    category: 'elec',
    unitId: 'u-main',
    devices: [{ shipId: 's-measure', deviceId: 'ae-1', name: '示例测量船 · 发电机组 1#' }],
    method: 'seasonal',
    quality: 'confirmed',
    hist: [0, 0, 1, 0, 0, 1, 0, 0, 1],
    forecast: [1, 1, 1],
    range: [2, 4],
    replaceBy: '2027-02-01',
    replaceBasis: '预测窗口：电气月度试验',
    stock: 3,
    stockAt: '2026-11-29 18:00',
    stockSource: '备件库台账（中心库）',
    hours: 160,
    confirmedQty: 2,
    priority: 'normal',
    confirmedBy: '陈国栋',
    confirmedAt: '2026-11-26 09:05'
  },
  {
    id: 'sp-07',
    code: 'SP-PART-007',
    name: '辅机海水泵叶轮',
    spec: '铜合金 · 配 80CLH-13',
    unit: '件',
    category: 'part',
    unitId: 'u-main',
    devices: [{ shipId: 's-dongfang', deviceId: 'ae-2', name: '琼港航东方 501 · 发电机组 2#' }],
    method: 'seasonal',
    quality: 'running',
    hist: [0, 1, 0, 1, 0, 0, 1, 0, 1],
    forecast: [1, 1, 1],
    range: [2, 4],
    replaceBy: '2026-12-28',
    replaceBasis: '维保安排：辅机例保 2026-12-04',
    stock: 1,
    stockAt: '2026-11-29 18:00',
    stockSource: '备件库台账（中心库）',
    hours: 300,
    run: { batchNo: 'SPF-BATCH-20261130-02', progress: 62, step: '正在拟合工时回归系数' }
  },
  {
    id: 'sp-08',
    code: 'SP-PART-008',
    name: '喷油器偶件',
    spec: '6L23/30H 配套',
    unit: '套',
    category: 'part',
    unitId: 'u-main',
    devices: [{ shipId: 's-measure', deviceId: 'main-1', name: '示例测量船 · 主机 1#' }],
    method: 'seasonal',
    quality: 'failed',
    hist: [1, 0, 1, 0, 1, 0, 1, 1, 0],
    forecast: [1, 1, 1],
    range: [2, 3],
    replaceBy: '2027-01-25',
    replaceBasis: '预测窗口：喷油器校检',
    stock: 2,
    stockAt: '2026-11-29 18:00',
    stockSource: '备件库台账（中心库）',
    hours: 260,
    failed: {
      reason: '工时回归样本不足：评估期内有效点 4 个，少于模型要求 6 个',
      at: '2026-11-30 06:20',
      canRetry: true
    }
  },
  {
    id: 'sp-09',
    code: 'SP-PART-009',
    name: '舵机轴承',
    spec: '圆锥滚子 30210',
    unit: '套',
    category: 'part',
    unitId: 'u-sanya',
    devices: [{ shipId: 's-sanya', deviceId: 'nav-rad', name: '琼港航三亚 501 · 雷达' }],
    method: 'sparse',
    quality: 'insufficient',
    hist: [0, 0, 0, 1, 0, 0, 0, 0, 0],
    forecast: [0, 0, 0],
    range: null,
    replaceBy: '—',
    replaceBasis: '历史不足，未给出更换时间',
    stock: 0,
    stockAt: '2026-11-28 16:30',
    stockSource: '三亚分中心库台账',
    hours: 120,
    sparse: {
      coveredMonths: 3,
      missingMonths: ['2026-03', '2026-04', '2026-05', '2026-06', '2026-07', '2026-08'],
      reason: '该备件 2026-09 起才有独立领用记录，实际覆盖 3 个月'
    }
  },
  {
    id: 'sp-10',
    code: 'SP-SEAL-010',
    name: '排气管垫片',
    spec: '耐高温石墨 · 6 件/套',
    unit: '套',
    category: 'seal',
    unitId: 'u-main',
    devices: [{ shipId: 's-chengmai', deviceId: 'main-1', name: '琼港航澄迈 501 · 主机 1#' }],
    method: 'seasonal',
    quality: 'confirmed',
    hist: [1, 1, 0, 1, 1, 0, 1, 1, 1],
    forecast: [2, 2, 2],
    range: [4, 7],
    replaceBy: '2026-12-30',
    replaceBasis: '维保安排：主机例保排期 2026-12-27',
    stock: 0,
    stockAt: '2026-11-29 18:00',
    stockSource: '备件库台账（中心库）',
    hours: 320,
    confirmedQty: 6,
    priority: 'normal',
    confirmedBy: '王海涛',
    confirmedAt: '2026-11-25 14:40'
  }
]

const state = { loaded: false, data: null }

function load() {
  if (state.loaded) return state.data
  let saved = null
  try {
    saved = JSON.parse(localStorage.getItem(STORE_KEY) || 'null')
  } catch (e) {
    saved = null
  }
  if (saved && saved.ver === STORE_VER && saved.parts) {
    state.data = saved
  } else {
    state.data = {
      ver: STORE_VER,
      parts: SEED_PARTS.map((p) => ({ ...p, devices: p.devices.map((d) => ({ ...d })) })),
      runs: [
        {
          id: 'run-20261128',
          batchNo: 'SPF-BATCH-20261128-01',
          at: '2026-11-28 02:10',
          scope: '中心本部 · 全部船舶 · 未来 3 个月',
          model: MODEL_VERSION,
          count: 10,
          status: '完成',
          operator: '系统调度'
        },
        {
          id: 'run-20261120',
          batchNo: 'SPF-BATCH-20261120-01',
          at: '2026-11-20 02:10',
          scope: '中心本部 · 全部船舶 · 未来 3 个月',
          model: 'SPF-2026 v2.0',
          count: 10,
          status: '完成',
          operator: '系统调度'
        }
      ],
      quotes: []
    }
  }
  state.loaded = true
  save()
  return state.data
}

function save() {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(state.data))
  } catch (e) {
    // ignore
  }
}

function partById(id) {
  return load().parts.find((p) => p.id === id)
}

function devicesOf(part) {
  return (part.devices || []).map((d) => {
    const ship = SHIPS.find((s) => s.id === d.shipId)
    return { ...d, shipName: ship ? ship.name : d.shipId }
  })
}

function unitName(id) {
  const u = UNITS.find((x) => x.id === id)
  return u ? u.name : id
}

// 依据预测期间折算预测量与区间
function scaled(part, months) {
  const base = part.forecast.reduce((a, b) => a + b, 0)
  const factor = months === 6 ? 1.9 : 1
  const qty = Math.max(0, Math.round(base * factor))
  const range = part.range ? [Math.round(part.range[0] * factor), Math.round(part.range[1] * factor)] : null
  return { qty, range }
}

function qualityOf(part) {
  return QUALITY[part.quality] ? part.quality : 'draft'
}

// 可用库存是否可比较（缺来源或时点过旧则不可比）
function stockState(part) {
  if (part.stock === null || part.stock === undefined) return { text: '待核实', comparable: false }
  const date = part.stockAt ? part.stockAt.slice(0, 10) : ''
  const days = date ? Math.round((new Date(TODAY + 'T00:00:00') - new Date(date + 'T00:00:00')) / 86400000) : 999
  const fresh = days >= 0 && days <= 3
  return {
    text: String(part.stock),
    comparable: fresh,
    note: fresh ? '' : '库存时点超过 3 天，仅作参考'
  }
}

export function listRows(filters = {}) {
  const months = (PERIODS.find((p) => p.key === (filters.period || '3m')) || PERIODS[0]).months
  return load()
    .parts.filter((p) => {
      if (filters.unitId && p.unitId !== filters.unitId) return false
      if (filters.category && p.category !== filters.category) return false
      if (filters.shipId && !p.devices.some((d) => d.shipId === filters.shipId)) return false
      if (filters.deviceId && !p.devices.some((d) => d.deviceId === filters.deviceId)) return false
      if (filters.quality && qualityOf(p) !== filters.quality) return false
      return true
    })
    .map((p) => {
      const { qty, range } = scaled(p, months)
      const st = stockState(p)
      return {
        id: p.id,
        code: p.code,
        name: p.name,
        spec: p.spec,
        unit: p.unit,
        categoryLabel: (CATEGORIES.find((c) => c.key === p.category) || {}).label || p.category,
        unitId: p.unitId,
        unitName: unitName(p.unitId),
        devices: devicesOf(p),
        historyQty: p.hist.reduce((a, b) => a + b, 0),
        forecastQty: qty,
        range,
        rangeText: range ? range[0] + ' – ' + range[1] + ' ' + p.unit : '—',
        replaceBy: p.replaceBy,
        stock: p.stock,
        stockText: st.text,
        stockAt: p.stockAt || '—',
        stockComparable: st.comparable,
        stockNote: st.note || '',
        quality: qualityOf(p),
        method: METHODS[p.method] ? METHODS[p.method].label : p.method,
        priority: p.priority || 'normal'
      }
    })
}

export function kpis(rows) {
  const needKeys = ['need', 'insufficient', 'failed']
  return {
    covered: rows.length,
    needCheck: rows.filter((r) => needKeys.includes(r.quality)).length,
    gap: rows.filter((r) => r.stock !== null && r.forecastQty > 0 && r.stock < r.forecastQty).length
  }
}

export function deviceOptions(shipId) {
  const set = new Map()
  load().parts.forEach((p) => {
    p.devices.forEach((d) => {
      if (shipId && d.shipId !== shipId) return
      set.set(d.shipId + '|' + d.deviceId, { shipId: d.shipId, deviceId: d.deviceId, name: d.name })
    })
  })
  return [...set.values()]
}

export function partDetail(id) {
  const p = partById(id)
  if (!p) return null
  const rows = listRows({})
  const row = rows.find((r) => r.id === id)
  return {
    ...row,
    methodKey: p.method,
    method: METHODS[p.method] ? METHODS[p.method].label : p.method,
    hasRange: METHODS[p.method] ? METHODS[p.method].hasRange : false,
    priorityLabel: (PRIORITIES.find((x) => x.key === (p.priority || 'normal')) || {}).label,
    confirmedQty: p.confirmedQty ?? null,
    confirmedBy: p.confirmedBy || '',
    confirmedAt: p.confirmedAt || '',
    note: p.note || '',
    stockSource: p.stockSource || '',
    replaceBasis: p.replaceBasis || '',
    quote: load().quotes.find((q) => q.partId === id) || null,
    missing: p.missing || null,
    failed: p.failed || null,
    sparse: p.sparse || null,
    manual: p.manual || null,
    run: p.run || null,
    devices: devicesOf(p)
  }
}

export function seriesOf(id, granularity = 'month') {
  const p = partById(id)
  if (!p) return { labels: [], history: [], forecast: [], band: [] }
  if (granularity === 'quarter') {
    const histQ = aggregate(HISTORY_MONTHS, (m) => p.hist[HISTORY_MONTHS.indexOf(m)])
    const foreQ = aggregate(FORECAST_MONTHS, (m, i) => p.forecast[i] ?? p.forecast[p.forecast.length - 1])
    const histLabels = histQ.map((r) => r.label)
    const foreLabels = foreQ.map((r) => (histLabels.includes(r.label) ? r.label + '（预测）' : r.label))
    const labels = [...histLabels, ...foreLabels]
    return {
      labels,
      history: [...histQ.map((r) => r.qty), ...foreQ.map(() => null)],
      forecast: [...histQ.map(() => null), ...foreQ.map((r) => r.qty)],
      band: foreQ.map((r) => (p.range ? Math.round(p.range[1] / 3) : null))
    }
  }
  return {
    labels: [...HISTORY_MONTHS.map(monthLabel), ...FORECAST_MONTHS.map(monthLabel)],
    history: [...HISTORY_MONTHS.map((m) => p.hist[HISTORY_MONTHS.indexOf(m)]), ...FORECAST_MONTHS.map(() => null)],
    forecast: [...HISTORY_MONTHS.map(() => null), ...FORECAST_MONTHS.map((m, i) => p.forecast[i] ?? p.forecast[p.forecast.length - 1])],
    band: FORECAST_MONTHS.map(() => (p.range ? Math.round(p.range[1] / 3) : null))
  }
}

function aggregate(months, pick) {
  const map = new Map()
  months.forEach((m, i) => {
    const k = quarterLabel(m)
    if (!map.has(k)) map.set(k, { key: k, label: k, qty: 0 })
    map.get(k).qty += pick(m, i) || 0
  })
  return [...map.values()]
}

// 按月份列：领用 / 退库 / 实际耗用 / 相关维保 / 运行小时
export function monthlyRows(id, granularity = 'month') {
  const p = partById(id)
  if (!p) return []
  const base = HISTORY_MONTHS.map((m, i) => {
    const issued = p.hist[i]
    const returned = i % 4 === 3 ? 1 : 0
    return {
      key: m,
      label: monthLabel(m),
      issued,
      returned,
      used: Math.max(0, issued - returned),
      maint: i % 3 === 1 ? 2 : 1,
      hours: p.hours
    }
  })
  const fore = FORECAST_MONTHS.map((m, i) => ({
    key: m,
    label: monthLabel(m),
    issued: null,
    returned: null,
    used: p.forecast[i] ?? 0,
    forecast: true,
    maint: 1,
    hours: p.hours
  }))
  if (granularity !== 'quarter') return [...base, ...fore]
  const histQ = new Map()
  base.forEach((r) => {
    const k = quarterLabel(r.key)
    if (!histQ.has(k)) histQ.set(k, { label: k, issued: 0, returned: 0, used: 0, maint: 0, hours: 0 })
    const t = histQ.get(k)
    t.issued += r.issued || 0
    t.returned += r.returned || 0
    t.used += r.used || 0
    t.maint += r.maint || 0
    t.hours = r.hours
  })
  const foreQ = new Map()
  fore.forEach((r) => {
    const k = quarterLabel(r.key)
    if (!foreQ.has(k)) foreQ.set(k, { label: k, issued: null, returned: null, used: 0, maint: 0, hours: r.hours, forecast: true })
    const t = foreQ.get(k)
    t.used += r.used || 0
    t.maint += r.maint || 0
  })
  const histLabels = [...histQ.values()].map((r) => r.label)
  return [...histQ.values(), ...[...foreQ.values()].map((r) => ({ ...r, label: histLabels.includes(r.label) ? r.label + '（预测）' : r.label }))]
}

export function sourcesOf(id) {
  const p = partById(id)
  if (!p) return []
  const ship = SHIPS.find((s) => s.id === (p.devices[0] || {}).shipId)
  return [
    { label: '备件领用台账', value: 'mro_spare_issue · 2026-03 ~ 2026-11 · ' + (p.hist.reduce((a, b) => a + b, 0)) + ' 次领用' },
    { label: '备件退库台账', value: 'mro_spare_return · 2026-03 ~ 2026-11 · 3 次退库' },
    { label: '相关维保记录', value: 'mro_maint_plan · 例保/中修 共 9 条' },
    { label: '运行工时', value: '机务监测网关 · ' + (ship ? ship.name + ' · ' : '') + p.hours + ' h/月' },
    { label: '库存快照', value: p.stockSource ? p.stockSource + ' · ' + p.stockAt : '无有效库存来源' }
  ]
}

export function historyResults(id) {
  return load().runs.map((r) => ({ ...r, partId: id }))
}

export function runForecast(scopeLabel) {
  const d = load()
  const seq = d.runs.length + 1
  const batchNo = 'SPF-BATCH-' + TODAY.replace(/-/g, '') + '-' + String(seq).padStart(2, '0')
  const run = {
    id: 'run-' + batchNo,
    batchNo,
    at: TODAY_LABEL,
    scope: scopeLabel || '中心本部 · 全部船舶 · 未来 3 个月',
    model: MODEL_VERSION,
    count: d.parts.length,
    status: '完成',
    operator: '陈国栋'
  }
  d.runs.unshift(run)
  d.parts.forEach((p) => {
    if (p.quality === 'draft' || p.quality === 'need') p.quality = 'draft'
  })
  save()
  return run
}

export function retryPart(id) {
  const p = partById(id)
  if (!p) return null
  p.quality = 'running'
  p.run = { batchNo: 'SPF-BATCH-' + TODAY.replace(/-/g, '') + '-03', progress: 15, step: '重新拉取工时与领用记录' }
  p.failed = null
  save()
  return p
}

export function recomputePart(id) {
  const p = partById(id)
  if (!p) return null
  p.quality = 'running'
  p.run = { batchNo: 'SPF-BATCH-' + TODAY.replace(/-/g, '') + '-04', progress: 30, step: '补齐缺失资料后重算' }
  p.missing = null
  p.sparse = null
  save()
  return p
}

export function tickRun(id) {
  const p = partById(id)
  if (!p || !p.run) return null
  p.run.progress = Math.min(100, p.run.progress + 34)
  if (p.run.progress >= 100) {
    p.quality = 'draft'
    p.run = null
  }
  save()
  return p
}

export function confirmPart(id, payload = {}) {
  const p = partById(id)
  if (!p) return null
  p.quality = 'confirmed'
  p.confirmedQty = payload.qty ?? p.forecast.reduce((a, b) => a + b, 0)
  p.priority = payload.priority || p.priority || 'normal'
  p.note = payload.note || ''
  p.confirmedBy = payload.by || '陈国栋'
  p.confirmedAt = TODAY_LABEL
  save()
  return p
}

export function submitRequirement(id, payload = {}) {
  const d = load()
  const p = partById(id)
  if (!p) return null
  if (d.quotes.some((q) => q.partId === id)) return d.quotes.find((q) => q.partId === id)
  const no = 'MR-' + TODAY.replace(/-/g, '') + '-' + String(d.quotes.length + 1).padStart(3, '0')
  const quote = {
    no,
    partId: id,
    partCode: p.code,
    partName: p.name,
    qty: payload.qty ?? p.confirmedQty ?? 0,
    unit: p.unit,
    at: TODAY_LABEL,
    forecastNo: 'SPF-' + p.code + '-' + TODAY.replace(/-/g, ''),
    status: '已引用',
    by: payload.by || '陈国栋'
  }
  d.quotes.push(quote)
  save()
  return quote
}

export function quotesOf(id) {
  return load().quotes.filter((q) => !id || q.partId === id)
}

export function ruleCatalog() {
  return [
    { label: '预测方法', value: '季节性（同月同比）+ 运行工时线性回归；样本 < 6 点不运行' },
    { label: '区间口径', value: '按 80% 置信区间给出，仅回归方法提供；人工估算不给区间' },
    { label: '库存对比时点', value: '库存快照取预测结果生成时点；非当日快照标注「仅作参考」' },
    { label: '缺口口径', value: '缺口 = 预测量 − 可用库存；可用库存无来源时按「待核实」处理，不计缺口' },
    { label: '确认后', value: '经确认备货量替代预测量进入缺口计算，物资需求参考引用确认版本' }
  ]
}

export function resetMock() {
  state.loaded = false
  state.data = null
  try {
    localStorage.removeItem(STORE_KEY)
  } catch (e) {
    // ignore
  }
  load()
}
