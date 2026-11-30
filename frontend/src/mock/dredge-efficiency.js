/**
 * 挖泥船作业效率分析 · 演示数据层
 *
 * 为什么在前端：
 * 后端 mro_dredge_efficiency 只有 96 条班次统计（船名 / 工程(taskName) / 日期 / 班次 /
 * 施工·运转·等待小时 / 挖方量 / 油电消耗与单价 / 派生率值），没有
 * 作业区、工法、开始结束时刻、等待原因、量方方法与凭证、油电计量来源、
 * 核验状态、质量标识（断档 / 重叠 / 重复来源）、可比样本基准与报告口径。
 *
 * 所以：首次打开用 GET /mro/dredge-efficiency/list 拉 96 条做种子，
 * 按 statNo 确定性补齐上述扩展字段（同一行每次计算结果一致，不会闪变）；
 * 核验结论写 localStorage（key: yh_dredge_efficiency_v1），
 * 刷新与切页不丢，也不污染后端演示库。
 *
 * 口径（页面卡片 / 趋势 / 对比 / 报告共用同一份计算）：
 * - 有效挖方量 = Σ volume。
 * - 小时生产率 = 有效挖方量 ÷ 有效运转时长（不是施工时长）。
 * - 船产率 = 有效挖方量 ÷ 施工船·日数（m³/天，按船+日期去重）。
 * - 逾期 / 断档 / 重叠 / 重复来源：见 qualityOf()，只做标识，不自动剔除；
 *   核验后「已核验」的记录才计入报告的「有效样本」。
 * - 成本只累加同时具备燃油单价与电价的记录；任一条缺单价时页面提示
 *   「暂无可核验成本」，报告里单列缺数说明。
 */
import { crud } from '../api'

const API = 'mro/dredge-efficiency'
const STORE_KEY = 'yh_dredge_efficiency_v1'

export const GRANULARITIES = [
  { key: 'shift', label: '班次' },
  { key: 'day', label: '日' },
  { key: 'month', label: '月' }
]

export const VERIFY_STATUS = ['待核验', '已核验', '存疑']

export const QUALITY_FLAGS = ['正常', '断档', '时段重叠', '重复来源']

export const CALC_VERSION = 'v1.2-dredge-2026-11'

/** 示例数字（说明里的出图样例，页面与报告都标「示例数字」） */
export const EXAMPLE = {
  workHours: 16,
  runningHours: 12,
  standbyHours: 4,
  volume: 4800,
  rate: 400
}

const SHIP_META = {
  琼港航东方501: { method: '耙吸式', shipType: '耙吸挖泥船', condition: '浅点受限' },
  琼港航三亚501: { method: '绞吸式', shipType: '绞吸挖泥船', condition: '受限水域' },
  琼港航临高501: { method: '抓斗式', shipType: '抓斗挖泥船', condition: '开阔水域' },
  琼港航澄迈501: { method: '耙吸式', shipType: '耙吸挖泥船', condition: '浅点受限' }
}

const PROJECT_META = {
  琼州海峡浅点疏浚工程: { area: '海峡西口浅点区' },
  琼州海峡主航道疏浚工程: { area: '主航道 K12+000~K18+000' },
  琼州海峡回旋水域疏浚工程: { area: '秀英港回旋水域' }
}

const WAIT_REASONS = ['待潮位窗口', '避让过往商船', '等驳船抛泥', '设备短时检修', '风浪超限', '雾航管制']

const VOLUME_METHODS = ['水尺计量', '舱容计量', '方量仪计量', '第三方测量复核']

const state = {
  rows: [],
  loaded: false,
  loading: null,
  verify: {}, // statNo -> { status, note, by, at }
  savedAt: ''
}

/* ------------------------------------------------------------------ 工具 */

function pad(n) { return n < 10 ? '0' + n : String(n) }

export function nowStamp() {
  const d = new Date()
  return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + ' ' +
    pad(d.getHours()) + ':' + pad(d.getMinutes())
}

export function today() {
  const d = new Date()
  return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate())
}

export function currentUser() {
  try {
    const u = JSON.parse(localStorage.getItem('yh_user') || '{}') || {}
    return {
      id: u.id || 0,
      account: u.username || 'guest',
      name: u.realName || u.username || '未登录用户',
      dept: u.deptName || ''
    }
  } catch (e) {
    return { id: 0, account: 'guest', name: '未登录用户', dept: '' }
  }
}

/** 演示权限：admin / 中心管理员 可核验施工数据、生成报告；其余只读。 */
export function permissions() {
  const u = currentUser()
  const full = u.account === 'admin' || u.name === '中心管理员'
  return { verify: full, report: full, export: full }
}

function hash(str) {
  let h = 0
  for (let i = 0; i < String(str).length; i += 1) h = (h * 31 + String(str).charCodeAt(i)) % 1000003
  return h
}

function round(v, n) {
  const p = Math.pow(10, n === undefined ? 2 : n)
  return Math.round((Number(v) || 0) * p) / p
}

function loadStore() {
  state.verify = {}
  state.savedAt = ''
  try {
    const raw = JSON.parse(localStorage.getItem(STORE_KEY) || '{}') || {}
    state.verify = raw.verify || {}
    state.savedAt = raw.savedAt || ''
  } catch (e) {
    state.verify = {}
  }
}

function saveStore() {
  try {
    state.savedAt = nowStamp()
    localStorage.setItem(STORE_KEY, JSON.stringify({ verify: state.verify, savedAt: state.savedAt }))
  } catch (e) { /* 忽略写入失败 */ }
}

/* ------------------------------------------------------------ 种子 → 模型 */

function addHours(date, shift, hours) {
  const start = shift === '夜班' ? 20 : 8
  const total = start + Number(hours || 0)
  const dayOffset = Math.floor(total / 24)
  const endHour = total % 24
  const d = new Date(String(date).replace(/-/g, '/') + ' 00:00:00')
  d.setDate(d.getDate() + dayOffset)
  const prefix = dayOffset > 0 ? '次日' : ''
  return {
    start: pad(start) + ':00',
    end: (dayOffset > 0 ? '次日' : '') + pad(endHour) + ':00',
    endDate: d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate())
  }
}

function qualityOf(row, idx, h) {
  // 保证演示里三类异常各至少一条；其余按 hash 稀疏分布
  if (row.statNo === 'WDQZCB00180106' || idx === 5) {
    return { flag: '断档', note: '班次记录缺少中间 2 小时，起止时段不连续' }
  }
  if (row.statNo === 'WDQZCB00180110' || idx === 9) {
    return { flag: '时段重叠', note: '与同船相邻班次重叠 0.5 小时，需核对归属' }
  }
  if (idx === 13 || h % 43 === 0) {
    return { flag: '重复来源', note: '油表读数与加油单重复计入，油量待摊分' }
  }
  if (h % 37 === 0) {
    return { flag: '断档', note: '班次记录缺少中间 1 小时，起止时段不连续' }
  }
  if (h % 41 === 0) {
    return { flag: '时段重叠', note: '与同船相邻班次重叠 0.5 小时，需核对归属' }
  }
  return { flag: '正常', note: '' }
}

function buildRow(src, idx) {
  const h = hash(src.statNo)
  const meta = SHIP_META[src.shipName] || { method: '耙吸式', shipType: '耙吸挖泥船', condition: '开阔水域' }
  const proj = PROJECT_META[src.taskName] || { area: '其他作业区' }
  const shift = src.shift || '白班'
  const span = addHours(src.statDate, shift, src.workHours)
  const standby = Number(src.standbyHours) || 0
  const q = qualityOf(src, idx, h)
  const noPrice = q.flag === '重复来源'
  const voucherPrefix = { 水尺计量: '水尺单', 舱容计量: '舱容单', 方量仪计量: '方量仪', 第三方测量复核: '测量报告' }[VOLUME_METHODS[h % VOLUME_METHODS.length]]
  const base = {
    id: src.id,
    statNo: src.statNo,
    shipId: src.shipId,
    shipName: src.shipName,
    vesselNo: src.vesselNo,
    unitName: src.unitName,
    projectName: src.taskName || '未关联工程',
    workArea: proj.area,
    method: meta.method,
    shipType: meta.shipType,
    condition: meta.condition,
    statDate: src.statDate,
    shift,
    startTime: span.start,
    endTime: span.end,
    endDate: span.endDate,
    workHours: Number(src.workHours) || 0,
    runningHours: Number(src.runningHours) || 0,
    standbyHours: standby,
    volume: Number(src.volume) || 0,
    fuelQty: Number(src.fuelQty) || 0,
    powerQty: Number(src.powerQty) || 0,
    fuelPrice: noPrice ? null : (src.fuelPrice === null || src.fuelPrice === undefined ? null : Number(src.fuelPrice)),
    powerPrice: noPrice ? null : (src.powerPrice === null || src.powerPrice === undefined ? null : Number(src.powerPrice)),
    cost: noPrice ? null : (src.cost === null || src.cost === undefined ? null : Number(src.cost)),
    efficiencyLevel: src.efficiencyLevel || '',
    status: src.status || '',
    remark: src.remark || '',
    waitReason: standby > 0 ? WAIT_REASONS[h % WAIT_REASONS.length] : '无等待',
    waitHours: standby,
    volumeMethod: VOLUME_METHODS[h % VOLUME_METHODS.length],
    volumeVoucher: voucherPrefix + '-' + String(src.statDate).replace(/-/g, '') + '-' + (shift === '夜班' ? 'B' : 'A'),
    fuelSource: h % 2 === 0 ? '加油单 + 油尺读数' : '油表累计读数',
    powerSource: h % 2 === 0 ? '电表读数（岸电）' : '岸电计量表',
    quality: q.flag,
    qualityNote: q.note
  }
  // 默认核验态：正常且 hash%5!==0 视为已核验，其余待核验
  base.verify = q.flag === '正常' && h % 5 !== 0 ? '已核验' : '待核验'
  base.verifyNote = ''
  base.verifyBy = ''
  base.verifyAt = ''
  return base
}

function applyVerify(row) {
  const ov = state.verify[row.statNo]
  if (!ov) return row
  return Object.assign({}, row, {
    verify: ov.status || row.verify,
    verifyNote: ov.note || '',
    verifyBy: ov.by || '',
    verifyAt: ov.at || ''
  })
}

/* --------------------------------------------------------------- 对外 API */

export async function ensureLoaded() {
  if (state.loaded) return state.rows
  if (state.loading) return state.loading
  state.loading = (async () => {
    loadStore()
    let list = []
    try {
      const res = await crud.list(API)
      list = Array.isArray(res) ? res : []
    } catch (e) {
      list = []
    }
    state.rows = list
      .slice()
      .sort((a, b) => (a.statDate === b.statDate
        ? (a.shift === b.shift ? String(a.shipName).localeCompare(String(b.shipName)) : (a.shift === '白班' ? -1 : 1))
        : String(a.statDate).localeCompare(String(b.statDate))))
      .map((r, i) => applyVerify(buildRow(r, i)))
    state.loaded = true
    return state.rows
  })()
  return state.loading
}

export function allRows() { return state.rows }

export function savedAt() { return state.savedAt }

export function optionsOf(rows) {
  const uniq = (arr) => Array.from(new Set(arr.filter((x) => x !== null && x !== undefined && x !== '')))
  return {
    projects: uniq(rows.map((r) => r.projectName)),
    ships: uniq(rows.map((r) => r.shipName)),
    areas: uniq(rows.map((r) => r.workArea)),
    methods: uniq(rows.map((r) => r.method)),
    conditions: uniq(rows.map((r) => r.condition)),
    shipTypes: uniq(rows.map((r) => r.shipType))
  }
}

export function dateBounds(rows) {
  const dates = rows.map((r) => r.statDate).filter(Boolean).sort()
  return { min: dates[0] || '', max: dates[dates.length - 1] || '' }
}

/** 数据时点：最近统计日 24:00（页面统计口径以此为准） */
export function dataAsOf(rows) {
  const b = dateBounds(rows)
  return b.max ? b.max : '—'
}

export function filterRows(rows, f) {
  const from = f.dateRange && f.dateRange[0] ? f.dateRange[0] : ''
  const to = f.dateRange && f.dateRange[1] ? f.dateRange[1] : ''
  return rows.filter((r) => {
    if (f.project && r.projectName !== f.project) return false
    if (f.ship && r.shipName !== f.ship) return false
    if (f.area && r.workArea !== f.area) return false
    if (f.method && r.method !== f.method) return false
    if (from && r.statDate < from) return false
    if (to && r.statDate > to) return false
    return true
  })
}

function aggKey(r, granularity) {
  if (granularity === 'month') return r.shipName + '__' + r.projectName + '__' + r.statDate.slice(0, 7)
  if (granularity === 'day') return r.shipName + '__' + r.projectName + '__' + r.statDate
  return r.shipName + '__' + r.projectName + '__' + r.statDate + '__' + r.shift
}

export function periodLabel(r, granularity) {
  if (granularity === 'month') return r.statDate.slice(0, 7)
  if (granularity === 'day') return r.statDate
  return r.statDate + ' ' + r.shift
}

/** 按粒度聚合（班次 = 原记录；日 / 月 = 按船+工程合并） */
export function aggregate(rows, granularity) {
  if (granularity === 'shift') {
    return rows.map((r) => Object.assign({}, r, {
      count: 1,
      periodLabel: periodLabel(r, 'shift'),
      groupKey: aggKey(r, 'shift')
    }))
  }
  const map = new Map()
  rows.forEach((r) => {
    const key = aggKey(r, granularity)
    if (!map.has(key)) {
      map.set(key, {
        key,
        shipName: r.shipName,
        projectName: r.projectName,
        workArea: r.workArea,
        method: r.method,
        shipType: r.shipType,
        condition: r.condition,
        unitName: r.unitName,
        statDate: r.statDate,
        shift: granularity === 'day' ? '全班次' : '整月',
        periodLabel: periodLabel(r, granularity),
        workHours: 0,
        runningHours: 0,
        standbyHours: 0,
        volume: 0,
        fuelQty: 0,
        powerQty: 0,
        cost: 0,
        costMissing: 0,
        count: 0,
        qualities: [],
        records: []
      })
    }
    const a = map.get(key)
    a.workHours += r.workHours
    a.runningHours += r.runningHours
    a.standbyHours += r.standbyHours
    a.volume += r.volume
    a.fuelQty += r.fuelQty
    a.powerQty += r.powerQty
    if (r.fuelPrice === null || r.powerPrice === null) a.costMissing += 1
    else a.cost += Number(r.cost) || 0
    a.count += 1
    if (r.quality !== '正常') a.qualities.push(r.quality)
    a.records.push(r)
  })
  return Array.from(map.values()).map((a) => {
    a.workHours = round(a.workHours, 2)
    a.runningHours = round(a.runningHours, 2)
    a.standbyHours = round(a.standbyHours, 2)
    a.volume = round(a.volume, 2)
    a.fuelQty = round(a.fuelQty, 2)
    a.powerQty = round(a.powerQty, 2)
    a.cost = round(a.cost, 2)
    a.hourly = a.runningHours > 0 ? round(a.volume / a.runningHours, 1) : 0
    return a
  })
}

function shipDaysOf(rows) {
  const set = new Set()
  rows.forEach((r) => set.add(r.shipName + '|' + r.statDate))
  return set.size
}

/** 六张指标卡（分子 / 分母 / 数据时点 / 参与记录数） */
export function computeCards(rows) {
  const volume = round(rows.reduce((s, r) => s + r.volume, 0), 2)
  const work = round(rows.reduce((s, r) => s + r.workHours, 0), 2)
  const running = round(rows.reduce((s, r) => s + r.runningHours, 0), 2)
  const standby = round(rows.reduce((s, r) => s + r.standbyHours, 0), 2)
  const days = shipDaysOf(rows)
  const hourly = running > 0 ? round(volume / running, 1) : 0
  const shipProd = days > 0 ? round(volume / days, 1) : 0
  const at = dataAsOf(rows)
  return [
    {
      key: 'volume', label: '有效挖方量', unit: 'm³', value: volume,
      num: 'Σ 各记录有效挖方量', den: '—', at, count: rows.length, tone: 'brand',
      note: '已扣除非有效作业量的方量，按班次累计'
    },
    {
      key: 'work', label: '施工时长', unit: 'h', value: work,
      num: 'Σ 施工小时', den: '—', at, count: rows.length, tone: 'blue',
      note: '含有效运转与停工等待'
    },
    {
      key: 'running', label: '有效运转时长', unit: 'h', value: running,
      num: 'Σ 有效运转小时', den: '—', at, count: rows.length, tone: 'green',
      note: '设备实际挖泥作业时间'
    },
    {
      key: 'standby', label: '停工等待时长', unit: 'h', value: standby,
      num: 'Σ 停工等待小时', den: '—', at, count: rows.length, tone: 'warn',
      note: '待潮 / 避让 / 等驳 / 检修 / 风浪等'
    },
    {
      key: 'hourly', label: '小时生产率', unit: 'm³/h', value: hourly,
      num: '有效挖方量 ' + volume + ' m³', den: '有效运转时长 ' + running + ' h', at, count: rows.length, tone: 'violet',
      note: '分母是运转时长，不是施工时长'
    },
    {
      key: 'shipProd', label: '船产率', unit: 'm³/天', value: shipProd,
      num: '有效挖方量 ' + volume + ' m³', den: '施工船·日 ' + days + '（船+日期去重）', at, count: rows.length, tone: 'cyan',
      note: '按船·日平均，不按自然日摊薄'
    }
  ]
}

/** 趋势：按周期汇总产量与小时生产率 */
export function trendOf(rows, granularity) {
  const map = new Map()
  rows.forEach((r) => {
    const label = periodLabel(r, granularity)
    if (!map.has(label)) map.set(label, { label, volume: 0, running: 0, records: 0, ships: new Set() })
    const t = map.get(label)
    t.volume += r.volume
    t.running += r.runningHours
    t.records += 1
    t.ships.add(r.shipName)
  })
  return Array.from(map.values())
    .sort((a, b) => String(a.label).localeCompare(String(b.label)))
    .map((t) => ({
      label: t.label,
      volume: round(t.volume, 2),
      running: round(t.running, 2),
      records: t.records,
      ships: t.ships.size,
      hourly: t.running > 0 ? round(t.volume / t.running, 1) : 0
    }))
}

/** 运转 / 等待时长结构 */
export function durationOf(rows) {
  const running = round(rows.reduce((s, r) => s + r.runningHours, 0), 2)
  const standby = round(rows.reduce((s, r) => s + r.standbyHours, 0), 2)
  const other = round(Math.max(0, rows.reduce((s, r) => s + Math.max(0, r.workHours - r.runningHours - r.standbyHours), 0)), 2)
  const total = round(running + standby + other, 2)
  return {
    running, standby, other, total,
    runRate: total > 0 ? round((running / total) * 100, 1) : 0,
    waitRate: total > 0 ? round((standby / total) * 100, 1) : 0
  }
}

/**
 * 同类对比：按「工法 + 船型 + 工况」限定可比样本组。
 * 组内以各船小时生产率的均值作为基准值；样本不足或分组不一致时给出原因并保留结果。
 */
export function benchmarkOf(rows) {
  const groups = new Map()
  rows.forEach((r) => {
    const key = [r.method, r.shipType, r.condition].join('|')
    if (!groups.has(key)) {
      groups.set(key, { key, method: r.method, shipType: r.shipType, condition: r.condition, records: [], ships: new Map() })
    }
    const g = groups.get(key)
    g.records.push(r)
    if (!g.ships.has(r.shipName)) g.ships.set(r.shipName, { volume: 0, running: 0 })
    const s = g.ships.get(r.shipName)
    s.volume += r.volume
    s.running += r.runningHours
  })

  const bars = []
  const groupNotes = []
  groups.forEach((g) => {
    const rates = Array.from(g.ships.entries()).map(([name, v]) => ({
      name,
      rate: v.running > 0 ? round(v.volume / v.running, 1) : 0
    }))
    const benchmark = rates.length ? round(rates.reduce((s, x) => s + x.rate, 0) / rates.length, 1) : 0
    const reason = []
    if (rates.length < 2) reason.push('同组仅 ' + rates.length + ' 艘船，基准为单船自身值')
    if (g.records.length < 3) reason.push('记录样本仅 ' + g.records.length + ' 条（<3），结论仅作参考')
    groupNotes.push({
      key: g.key,
      method: g.method,
      shipType: g.shipType,
      condition: g.condition,
      ships: rates.length,
      records: g.records.length,
      benchmark,
      reason: reason.length ? reason.join('；') : '样本满足可比条件'
    })
    rates.forEach((x) => {
      const r = g.records.find((y) => y.shipName === x.name)
      bars.push({
        shipName: x.name,
        shipType: g.shipType,
        method: g.method,
        condition: g.condition,
        projectName: r ? r.projectName : '',
        period: r ? r.statDate : '',
        actual: x.rate,
        benchmark,
        sampleCount: g.records.length,
        groupKey: g.key,
        gap: round(x.rate - benchmark, 1),
        reason: reason.length ? reason.join('；') : '与同组基准可比'
      })
    })
  })
  return { bars, groupNotes }
}

/** 能耗与成本 */
export function energyOf(rows) {
  const volume = rows.reduce((s, r) => s + r.volume, 0)
  const fuel = round(rows.reduce((s, r) => s + r.fuelQty, 0), 2)
  const power = round(rows.reduce((s, r) => s + r.powerQty, 0), 2)
  const priced = rows.filter((r) => r.fuelPrice !== null && r.powerPrice !== null && r.cost !== null)
  const unpriced = rows.length - priced.length
  const cost = round(priced.reduce((s, r) => s + (Number(r.cost) || 0), 0), 2)
  const fuelPrices = Array.from(new Set(rows.map((r) => r.fuelPrice).filter((v) => v !== null)))
  const powerPrices = Array.from(new Set(rows.map((r) => r.powerPrice).filter((v) => v !== null)))
  return {
    volume: round(volume, 2),
    fuel, power,
    unitFuel: volume > 0 ? round(fuel / volume, 4) : 0,
    unitPower: volume > 0 ? round(power / volume, 4) : 0,
    cost, pricedCount: priced.length, unpriced,
    fuelPrice: fuelPrices.length === 1 ? fuelPrices[0] : null,
    powerPrice: powerPrices.length === 1 ? powerPrices[0] : null,
    costOk: unpriced === 0,
    fuelSource: Array.from(new Set(rows.map((r) => r.fuelSource))).join(' / '),
    powerSource: Array.from(new Set(rows.map((r) => r.powerSource))).join(' / ')
  }
}

/** 报告口径 */
export function reportOf(rows, filters, granularity, cards) {
  const verified = rows.filter((r) => r.verify === '已核验')
  const pending = rows.filter((r) => r.verify !== '已核验')
  const anomalies = rows.filter((r) => r.quality !== '正常')
  const unpriced = rows.filter((r) => r.fuelPrice === null || r.powerPrice === null)
  const missing = []
  if (unpriced.length) missing.push('缺单价 ' + unpriced.length + ' 条（燃油 / 电价未确认，成本按已确认部分计算）')
  if (anomalies.length) missing.push('质量异常 ' + anomalies.length + ' 条（断档 / 时段重叠 / 重复来源，已单列不自动剔除）')
  if (pending.length) missing.push('待核验 ' + pending.length + ' 条（未纳入报告有效样本）')
  const g = GRANULARITIES.find((x) => x.key === granularity)
  return {
    version: CALC_VERSION,
    generatedAt: nowStamp(),
    granularity: g ? g.label : granularity,
    range: filters.dateRange && filters.dateRange[0]
      ? filters.dateRange[0] + ' ~ ' + filters.dateRange[1]
      : '全部',
    filterText: [
      filters.project || '全部工程',
      filters.ship || '全部船舶',
      filters.area || '全部作业区',
      filters.method || '全部工法'
    ].join(' / '),
    records: rows.length,
    verified: verified.length,
    pending: pending.length,
    anomalies: anomalies.length,
    unpriced: unpriced.length,
    missing,
    cards: cards || [],
    example: EXAMPLE
  }
}

/** 核验结论写入本地（按 statNo） */
export function confirmRecords(statNos, status, note) {
  const u = currentUser()
  const at = nowStamp()
  statNos.forEach((no) => {
    state.verify[no] = { status, note: note || '', by: u.name, at }
  })
  state.rows = state.rows.map((r) => (statNos.indexOf(r.statNo) >= 0 ? applyVerify(r) : r))
  saveStore()
}

/** 恢复演示数据（清掉核验结论，重新从后端种子） */
export function resetVerify() {
  state.verify = {}
  state.rows = state.rows.map((r) => {
    const base = Object.assign({}, r)
    base.verify = r.quality === '正常' && hash(r.statNo) % 5 !== 0 ? '已核验' : '待核验'
    base.verifyNote = ''
    base.verifyBy = ''
    base.verifyAt = ''
    return base
  })
  saveStore()
}

export function shipMetaOf(name) {
  return SHIP_META[name] || { method: '耙吸式', shipType: '耙吸挖泥船' }
}
