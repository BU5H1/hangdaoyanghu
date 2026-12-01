// 船舶能耗分析与对标 —— 原型 mock
// 数据确定性生成（固定种子），新增计量记录、节能建议确认与报告草稿写入 localStorage。
import { SHIPS } from './tech-status-eval'

export const TODAY = '2026-11-30'
export const STORE_KEY = 'yh_energy_analysis_v1'
export const STORE_VER = 2
const DAY_MS = 86400000

// ---------------- 枚举 ----------------

export const ENERGY_TYPES = [
  { key: 'fuel', name: '0# 柴油', unit: 'L' },
  { key: 'power', name: '电能', unit: 'kWh' }
]
export const ENERGY_NAME = { fuel: '0# 柴油', power: '电能' }
export const ENERGY_UNIT = { fuel: 'L', power: 'kWh' }

export const PERIODS = [
  { key: 'm11', name: '2026-11（本月）', from: '2026-11-01', to: '2026-11-30' },
  { key: 'm10', name: '2026-10（上月）', from: '2026-10-01', to: '2026-10-31' },
  { key: 'q4', name: '近 3 个月（2026-09-01 ~ 11-30）', from: '2026-09-01', to: '2026-11-30' }
]

export const ROUTES = ['琼州海峡定线制航道', '南港锚地测量区', '徐闻—海口疏浚作业区', '海口港进出港航道']
export const WORK_TYPES = ['航行', '疏浚作业', '锚泊', '装卸', '待命']
export const GRANULARITY = [
  { key: 'day', name: '日' },
  { key: 'week', name: '周' },
  { key: 'month', name: '月' }
]
export const SOURCES = ['燃油舱计量表', '加油单', '电能表', '岸电结算单', '人工抄表']
export const METHODS = [
  { key: 'period', name: '期间用量' },
  { key: 'reading', name: '起止读数' }
]
export const METHOD_NAME = { period: '期间用量', reading: '起止读数' }
export const UNITS = ['L', 'kWh', 't', 'm³']

export const STATUS = {
  verified: { name: '已核验', type: 'success' },
  pending: { name: '待核验', type: 'warning' },
  review: { name: '需复核', type: 'danger' }
}

export const BENCH_GROUPS = [
  { key: 'fleet', name: '本中心同作业类别船组' },
  { key: 'type', name: '同船型（含参考样本）' },
  { key: 'route', name: '同航线/作业区' },
  { key: 'size', name: '同吨位段（±20%）' }
]

export const BENCH_METHODS = [
  { key: 'median', name: '同组中位数' },
  { key: 'mean', name: '同组均值' },
  { key: 'industry', name: '行业参考值（指南值）' }
]

export const NORM_METRICS = [
  { key: 'L_per_m3', name: '单位挖方耗油（L/m³）', unit: 'L/m³', energy: 'fuel', denom: 'workVolume', industry: 0.115 },
  { key: 'L_per_nm', name: '单位航程耗油（L/n mile）', unit: 'L/n mile', energy: 'fuel', denom: 'distance', industry: 24.5 },
  { key: 'kWh_per_m3', name: '单位挖方电耗（kWh/m³）', unit: 'kWh/m³', energy: 'power', denom: 'workVolume', industry: 0.92 }
]

const GROUP_OF = {
  's-measure': '测量船组',
  's-dongfang': '疏浚船组',
  's-sanya': '疏浚船组',
  's-lingao': '疏浚船组',
  's-chengmai': '泥驳组'
}

const SPEC = {
  's-measure': { tonnage: 860, mainPower: 720, route: '南港锚地测量区', fuelPerDay: 900, m3PerDay: 0, nmPerDay: 92, powerPerDay: 260 },
  's-dongfang': { tonnage: 4200, mainPower: 2600, route: '徐闻—海口疏浚作业区', fuelPerDay: 2680, m3PerDay: 20800, nmPerDay: 46, powerPerDay: 1450 },
  's-sanya': { tonnage: 3600, mainPower: 1980, route: '徐闻—海口疏浚作业区', fuelPerDay: 2350, m3PerDay: 15600, nmPerDay: 38, powerPerDay: 1180 },
  's-lingao': { tonnage: 2900, mainPower: 1720, route: '海口港进出港航道', fuelPerDay: 1980, m3PerDay: 12600, nmPerDay: 34, powerPerDay: 980 },
  's-chengmai': { tonnage: 1800, mainPower: 640, route: '琼州海峡定线制航道', fuelPerDay: 620, m3PerDay: 0, nmPerDay: 108, powerPerDay: 210 }
}

// 参考样本：同中心同作业类别、非本系统在册船，仅用于对标分组，不进入明细台账
const REF_SHIPS = [
  { id: 'r-yangpu', name: '琼港航洋浦 502', type: '耙吸挖泥船', group: '疏浚船组', tonnage: 4400, route: '徐闻—海口疏浚作业区', fuelPerDay: 2510, m3PerDay: 21600, nmPerDay: 44, unit: '参考样本（洋浦航道站）' },
  { id: 'r-qinglan', name: '琼港航清澜 501', type: '绞吸挖泥船', group: '疏浚船组', tonnage: 3300, route: '海口港进出港航道', fuelPerDay: 2180, m3PerDay: 16200, nmPerDay: 30, unit: '参考样本（清澜航道站）' },
  { id: 'r-wenchang', name: '琼港航文昌 501', type: '测量船', group: '测量船组', tonnage: 820, route: '南港锚地测量区', fuelPerDay: 880, m3PerDay: 0, nmPerDay: 96, unit: '参考样本（文昌航道站）' },
  { id: 'r-danzhou', name: '琼港航儋州 501', type: '泥驳', group: '泥驳组', tonnage: 1750, route: '琼州海峡定线制航道', fuelPerDay: 590, m3PerDay: 0, nmPerDay: 112, unit: '参考样本（儋州航道站）' }
]

const MIN_SAMPLES = 4

// ---------------- 日期工具 ----------------

function dt(s) {
  const [y, m, d] = String(s).split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, d))
}
function iso(d) {
  return d.toISOString().slice(0, 10)
}
function addDays(s, n) {
  const d = dt(s)
  d.setUTCDate(d.getUTCDate() + n)
  return iso(d)
}
function daysBetween(a, b) {
  return Math.round((dt(b) - dt(a)) / DAY_MS)
}
function rangeDays(a, b) {
  const out = []
  let c = a
  while (c <= b && out.length < 500) {
    out.push(c)
    c = addDays(c, 1)
  }
  return out
}
function pad(n, w = 2) {
  return String(n).padStart(w, '0')
}
function mulberry32(seed) {
  let a = seed >>> 0
  return function () {
    a = (a + 0x6d2b79f5) >>> 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
function round(n, step = 1) {
  return Math.round(n / step) * step
}
function sum(arr, pick) {
  return arr.reduce((s, x) => s + (pick ? pick(x) : x) || 0, 0)
}
function uniq(arr) {
  return Array.from(new Set(arr.filter(Boolean)))
}
function fmtNum(n, digits = 0) {
  if (n === null || n === undefined || Number.isNaN(n)) return '—'
  return Number(n).toLocaleString('zh-CN', { minimumFractionDigits: digits, maximumFractionDigits: digits })
}

export function periodOf(key) {
  return PERIODS.find((p) => p.key === key) || PERIODS[0]
}
export function defaultGran(periodKey) {
  return periodKey === 'q4' ? 'week' : periodKey === 'm10' ? 'week' : 'day'
}

// ---------------- 种子数据 ----------------

const GAPS = {
  // 默认船种（三亚）留一段连续缺测，方便演示缺测区间与覆盖率扣减
  's-sanya': ['2026-11-10', '2026-11-11', '2026-11-12'],
  's-lingao': ['2026-11-16', '2026-11-17', '2026-11-18'],
  's-chengmai': ['2026-11-22', '2026-11-23'],
  's-measure': ['2026-10-24']
}

const WORK_FACTOR = { 疏浚作业: 1, 航行: 0.82, 锚泊: 0.35, 装卸: 0.55, 待命: 0.28 }

const ACTION_TEXT = {
  疏浚作业: '核对泥泵转速与排泥管线长度匹配情况，按《疏浚作业能耗控制指引》复测单位挖方耗油',
  航行: '检查主机负荷曲线与航速，评估经济航速区间，减少空载高速航行',
  锚泊: '核对待机辅机运行台数，锚泊期改为单辅机供电',
  装卸: '缩短装卸等待时间，减少辅机空转',
  待命: '核对待命期间设备运行状态，关闭非必要负荷'
}

function buildSeed() {
  const out = []
  let seq = 0
  const counters = {}
  const mk = (o) => {
    seq += 1
    out.push({
      id: 'en-' + pad(seq, 4),
      checks: [],
      note: '',
      meta: {},
      ...o,
      checks: o.checks || [],
      meta: o.meta || {}
    })
  }

  Object.keys(SPEC).forEach((shipId, si) => {
    const ship = SHIPS.find((s) => s.id === shipId)
    const spec = SPEC[shipId]
    const rand = mulberry32(20261101 + si * 977)
    const code = ship.code
    const gapDays = GAPS[shipId] || []
    let fuelReading = 82000 + si * 23000
    let powerReading = 41000 + si * 9000

    rangeDays('2026-09-01', TODAY).forEach((day, idx) => {
      if (gapDays.includes(day)) return
      const dow = dt(day).getUTCDay()
      let workType = '疏浚作业'
      if (spec.m3PerDay === 0) workType = '航行'
      if (dow === 0 && spec.m3PerDay > 0) workType = '锚泊'
      if (dow === 6 && spec.m3PerDay === 0) workType = '待命'
      const route = rand() < 0.14 ? ROUTES[(si + 2) % ROUTES.length] : spec.route
      const noise = 0.9 + rand() * 0.2

      // 燃油：逐日计量
      const fuelQty = round(spec.fuelPerDay * WORK_FACTOR[workType] * noise, 10)
      const usePeriod = idx % 11 === 5
      const vesselVolume = workType === '疏浚作业' ? round(spec.m3PerDay * (0.85 + rand() * 0.3), 100) : 0
      const distance = round(spec.nmPerDay * (0.88 + rand() * 0.24), 1)
      const voyageNo = 'VO-' + day.slice(2, 4) + day.slice(5, 7) + day.slice(8, 10) + '-' + pad(si + 1)
      if (usePeriod) {
        mk({
          shipId,
          shipName: ship.name,
          energy: 'fuel',
          from: day,
          to: day,
          qty: fuelQty,
          unit: 'L',
          source: '加油单',
          method: 'period',
          meterId: '',
          startReading: null,
          endReading: null,
          sourceNo: 'JY-' + day.replace(/-/g, '') + '-' + pad(si + 1),
          route,
          workType,
          voyageNo,
          workVolume: vesselVolume,
          distance,
          status: 'verified',
          collectedAt: day + ' 18:30'
        })
      } else {
        const start = fuelReading
        const end = start + fuelQty
        fuelReading = end
        mk({
          shipId,
          shipName: ship.name,
          energy: 'fuel',
          from: day,
          to: day,
          qty: fuelQty,
          unit: 'L',
          source: '燃油舱计量表',
          method: 'reading',
          meterId: 'FT-' + code + '-01',
          startReading: start,
          endReading: end,
          sourceNo: 'MT-' + day.replace(/-/g, '') + '-' + pad(si + 1),
          route,
          workType,
          voyageNo,
          workVolume: vesselVolume,
          distance,
          status: 'verified',
          collectedAt: day + ' 23:40'
        })
      }

      // 电能：每 5 天一条期间用量
      if (idx % 5 === 0) {
        const to = addDays(day, 4) > TODAY ? TODAY : addDays(day, 4)
        const qty = round(spec.powerPerDay * 5 * (0.92 + rand() * 0.16), 10)
        const start = powerReading
        const end = start + qty
        powerReading = end
        mk({
          shipId,
          shipName: ship.name,
          energy: 'power',
          from: day,
          to,
          qty,
          unit: 'kWh',
          source: '电能表',
          method: 'reading',
          meterId: 'EM-' + code + '-01',
          startReading: start,
          endReading: end,
          sourceNo: 'EM-' + day.replace(/-/g, '') + '-' + pad(si + 1),
          route,
          workType,
          voyageNo,
          workVolume: vesselVolume * 5,
          distance: round(distance * 5, 1),
          status: 'verified',
          collectedAt: to + ' 08:10'
        })
      }
    })
  })

  // 质控样例：读数回零
  mk({
    shipId: 's-sanya',
    shipName: '琼港航三亚 501',
    energy: 'fuel',
    from: '2026-11-09',
    to: '2026-11-09',
    qty: 2320,
    unit: 'L',
    source: '燃油舱计量表',
    method: 'reading',
    meterId: 'FT-SY501-01',
    startReading: 128450,
    endReading: 120,
    sourceNo: 'MT-20261109-03',
    route: '徐闻—海口疏浚作业区',
    workType: '疏浚作业',
    voyageNo: 'VO-261109-03',
    workVolume: 15200,
    distance: 36.4,
    status: 'review',
    collectedAt: '2026-11-09 23:50',
    checks: [{ code: 'reading-reset', level: 'review', text: '起止读数出现回零（起 128450 → 止 120），计量表可能重置或换表，需核对换表记录后重算' }],
    note: '已通知轮机部提供换表记录'
  })

  // 质控样例：时间重叠
  mk({
    shipId: 's-dongfang',
    shipName: '琼港航东方 501',
    energy: 'fuel',
    from: '2026-11-19',
    to: '2026-11-20',
    qty: 5160,
    unit: 'L',
    source: '加油单',
    method: 'period',
    meterId: '',
    startReading: null,
    endReading: null,
    sourceNo: 'JY-20261120-01',
    route: '徐闻—海口疏浚作业区',
    workType: '疏浚作业',
    voyageNo: 'VO-261119-01',
    workVolume: 40100,
    distance: 0,
    status: 'review',
    collectedAt: '2026-11-20 19:20',
    checks: [{ code: 'time-overlap', level: 'review', text: '与 2026-11-20 已有计量记录（MT-20261120-01）时间区间重叠，需确认是否同一批油量重复登记' }],
    note: '疑似同批加油单重复录入'
  })

  // 质控样例：单位不明
  mk({
    shipId: 's-measure',
    shipName: '示例测量船',
    energy: 'power',
    from: '2026-11-24',
    to: '2026-11-24',
    qty: 268,
    unit: '',
    source: '人工抄表',
    method: 'period',
    meterId: '',
    startReading: null,
    endReading: null,
    sourceNo: 'OB-20261124-01',
    route: '南港锚地测量区',
    workType: '航行',
    voyageNo: 'VO-261124-01',
    workVolume: 0,
    distance: 94.2,
    status: 'review',
    collectedAt: '2026-11-24 20:05',
    checks: [{ code: 'unit-unclear', level: 'review', text: '单位为空，无法判断是 kWh 还是度/表读数，需补齐单位与表计信息' }],
    note: '船上报送手写单，单位栏未填'
  })

  // 质控样例：缺来源编号（待核验）
  mk({
    shipId: 's-chengmai',
    shipName: '琼港航澄迈 501',
    energy: 'fuel',
    from: '2026-11-26',
    to: '2026-11-26',
    qty: 645,
    unit: 'L',
    source: '人工抄表',
    method: 'period',
    meterId: '',
    startReading: null,
    endReading: null,
    sourceNo: '',
    route: '琼州海峡定线制航道',
    workType: '航行',
    voyageNo: 'VO-261126-05',
    workVolume: 0,
    distance: 112.6,
    status: 'pending',
    collectedAt: '2026-11-26 21:15',
    checks: [{ code: 'missing-source-no', level: 'pending', text: '来源编号为空，需补录单据号后方可计入报告' }],
    note: ''
  })

  return out.sort((a, b) => (a.from < b.from ? 1 : a.from > b.from ? -1 : 0))
}

function seedReports() {
  return [
    {
      id: 'rp-02',
      no: 'NY-2026-11-002',
      at: '2026-11-05 09:20',
      by: '中心管理员',
      scope: '船舶：全部；能源：0# 柴油；统计期：2026-10（上月）；航线：全部；工况：全部；粒度：周',
      compare: '本中心同作业类别船组 · 同组中位数 · 单位挖方耗油（L/m³）',
      baselineVer: '基准 v2026.10 · 同组中位数 0.126 L/m³（样本 4 艘）',
      excluded: '琼港航临高 501 10-17~10-18 缺测 2 天；1 条读数回零记录待核验，未计入',
      kpis: { fuel: 248600, power: 137400, intensity: 0.129, coverage: 0.93 }
    },
    {
      id: 'rp-01',
      no: 'NY-2026-10-001',
      at: '2026-10-03 10:05',
      by: '中心管理员',
      scope: '船舶：全部；能源：全部；统计期：近 3 个月（2026-06-01 ~ 09-30）；航线：徐闻—海口疏浚作业区；工况：疏浚作业；粒度：月',
      compare: '同航线/作业区 · 同组均值 · 单位挖方耗油（L/m³）',
      baselineVer: '基准 v2026.09 · 同组均值 0.124 L/m³（样本 5 艘）',
      excluded: '剔除锚泊工况（作业量为 0，不适用单位挖方指标）',
      kpis: { fuel: 712500, power: 402100, intensity: 0.131, coverage: 0.96 }
    }
  ]
}

function blank() {
  return { ver: STORE_VER, records: buildSeed(), reports: seedReports(), suggestions: {}, draft: null }
}

const state = { loaded: false, data: null }

function load() {
  if (state.loaded) return state.data
  let data = null
  try {
    const raw = localStorage.getItem(STORE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (parsed && parsed.ver === STORE_VER) data = parsed
    }
  } catch (e) {
    data = null
  }
  if (!data) {
    data = blank()
    persist(data)
  }
  state.data = data
  state.loaded = true
  return data
}

function persist(data) {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(data || state.data))
  } catch (e) {
    // ignore
  }
}

export function resetEnergyMock() {
  state.loaded = false
  state.data = null
  try {
    localStorage.removeItem(STORE_KEY)
  } catch (e) {
    // ignore
  }
  load()
}

// ---------------- 基础查询 ----------------

export function listShips() {
  return SHIPS.map((s) => ({
    id: s.id,
    name: s.name,
    type: s.type,
    code: s.code,
    tonnage: SPEC[s.id] ? SPEC[s.id].tonnage : 0,
    mainPower: SPEC[s.id] ? SPEC[s.id].mainPower : 0,
    group: GROUP_OF[s.id] || '其他',
    route: SPEC[s.id] ? SPEC[s.id].route : '',
    isSample: !!s.isSample
  }))
}

function recordsIn(period) {
  return load().records.filter((r) => r.from <= period.to && r.to >= period.from)
}

function match(f, period) {
  return recordsIn(period).filter((r) => {
    if (f.shipId && r.shipId !== f.shipId) return false
    if (f.energy && r.energy !== f.energy) return false
    if (f.route && r.route !== f.route) return false
    if (f.workType && r.workType !== f.workType) return false
    return true
  })
}

// ---------------- 趋势分桶 ----------------

function bucketsOf(period, gran) {
  const out = []
  const days = rangeDays(period.from, period.to)
  if (gran === 'day') {
    days.forEach((d) => out.push({ key: d, label: d.slice(5), from: d, to: d }))
    return out
  }
  if (gran === 'week') {
    let start = period.from
    let i = 1
    while (start <= period.to) {
      const end = addDays(start, 6) > period.to ? period.to : addDays(start, 6)
      out.push({ key: 'w' + i, label: start.slice(5) + '~' + end.slice(5), from: start, to: end })
      start = addDays(end, 1)
      i += 1
    }
    return out
  }
  let cursor = period.from.slice(0, 7) + '-01'
  if (cursor < period.from) cursor = period.from
  const seen = {}
  days.forEach((d) => {
    const mk = d.slice(0, 7)
    if (seen[mk]) return
    seen[mk] = true
    const from = d
    const last = days.filter((x) => x.slice(0, 7) === mk).pop()
    out.push({ key: mk, label: mk, from, to: last })
  })
  return out
}

// ---------------- 单船分析 ----------------

export function analysis(f) {
  const period = periodOf(f.period)
  const gran = f.granularity || defaultGran(period.key)
  const recs = match(f, period)
  const valid = recs.filter((r) => r.status !== 'review')
  const fuel = valid.filter((r) => r.energy === 'fuel')
  const power = valid.filter((r) => r.energy === 'power')
  const reviewCount = recs.filter((r) => r.status === 'review').length
  const pendingCount = recs.filter((r) => r.status === 'pending').length

  const workVolume = sum(valid.filter((r) => r.energy === 'fuel'), (r) => r.workVolume)
  const distance = sum(valid.filter((r) => r.energy === 'fuel'), (r) => r.distance)
  const fuelTotal = sum(fuel, (r) => r.qty)
  const powerTotal = sum(power, (r) => r.qty)

  const metric = f.energy === 'power'
    ? NORM_METRICS.find((m) => m.key === 'kWh_per_m3')
    : NORM_METRICS.find((m) => m.key === 'L_per_m3')
  let intensity = null
  if (metric.denom === 'workVolume' && workVolume > 0) intensity = (metric.energy === 'fuel' ? fuelTotal : powerTotal) / workVolume
  const intensityMetric = metric.denom === 'workVolume' && workVolume > 0 ? metric : NORM_METRICS[1]
  if (intensity === null && distance > 0) intensity = fuelTotal / distance

  const trendEnergy = f.energy || 'fuel'
  const buckets = bucketsOf(period, gran)
  const trend = buckets.map((b) => {
    const rs = recs.filter((r) => r.energy === trendEnergy && r.from <= b.to && r.to >= b.from)
    // 实际线只取有效记录；需复核记录单列，不混入总量
    const validRs = rs.filter((r) => r.status !== 'review')
    const reviewRs = rs.filter((r) => r.status === 'review')
    const value = validRs.length ? sum(validRs, (r) => r.qty) : null
    const reviewValue = reviewRs.length ? sum(reviewRs, (r) => r.qty) : null
    let status = 'missing'
    if (validRs.length || reviewRs.length) {
      if (reviewRs.length) status = 'review'
      else if (validRs.some((r) => r.status === 'pending')) status = 'pending'
      else status = 'actual'
    }
    return {
      key: b.key,
      label: b.label,
      from: b.from,
      to: b.to,
      value,
      reviewValue,
      status,
      unit: ENERGY_UNIT[trendEnergy],
      sources: uniq(rs.map((r) => r.source)),
      records: rs.length
    }
  })
  const covered = trend.filter((t) => t.status !== 'missing').length
  const coverage = trend.length ? covered / trend.length : 0

  const shipsInScope = uniq(recs.map((r) => r.shipId)).length
  const meters = uniq(recs.map((r) => r.meterId)).length
  const noteScope = '燃油 ' + (uniq(fuel.map((r) => r.shipId)).length || 0) + ' 艘 / ' + (uniq(fuel.map((r) => r.meterId)).length || 0) + ' 个表计；电能 ' +
    (uniq(power.map((r) => r.shipId)).length || 0) + ' 艘 / ' + (uniq(power.map((r) => r.meterId)).length || 0) + ' 个表计'

  return {
    period,
    gran,
    kpis: {
      fuelTotal,
      powerTotal,
      intensity,
      intensityLabel: intensity === null ? '不适用' : (intensityMetric.denom === 'workVolume' ? '单位挖方耗油' : '单位航程耗油'),
      intensityUnit: intensity === null ? '' : (intensityMetric.denom === 'workVolume' ? intensityMetric.unit : 'L/n mile'),
      coverage,
      covered,
      expected: trend.length,
      records: recs.length,
      validRecords: valid.length,
      reviewCount,
      pendingCount,
      shipsInScope,
      meters,
      workVolume,
      distance
    },
    notes: {
      scope: noteScope,
      cutoff: period.to + ' 23:59',
      valid: valid.length + ' 条有效记录（需复核 ' + reviewCount + ' 条、待核验 ' + pendingCount + ' 条未计入总量）'
    },
    trend: { energy: trendEnergy, unit: ENERGY_UNIT[trendEnergy], granularity: gran, points: trend }
  }
}

// ---------------- 同类对标 ----------------

function aggOf(shipId, period) {
  const ref = REF_SHIPS.find((r) => r.id === shipId)
  const days = daysBetween(period.from, period.to) + 1
  if (ref) {
    return {
      fuel: round(ref.fuelPerDay * days, 1),
      power: round(ref.fuelPerDay * days * 0.42, 1),
      workVolume: round(ref.m3PerDay * days, 1),
      distance: round(ref.nmPerDay * days, 1),
      synthetic: true
    }
  }
  const recs = load().records.filter((r) => r.shipId === shipId && r.from <= period.to && r.to >= period.from && r.status !== 'review')
  return {
    fuel: sum(recs.filter((r) => r.energy === 'fuel'), (r) => r.qty),
    power: sum(recs.filter((r) => r.energy === 'power'), (r) => r.qty),
    workVolume: sum(recs.filter((r) => r.energy === 'fuel'), (r) => r.workVolume),
    distance: sum(recs.filter((r) => r.energy === 'fuel'), (r) => r.distance),
    synthetic: false
  }
}

function candidateShips(groupKey, targetId) {
  const all = listShips().concat(REF_SHIPS.map((r) => ({ id: r.id, name: r.name, type: r.type, group: r.group, tonnage: r.tonnage, route: r.route, unit: r.unit, ref: true })))
  const target = all.find((s) => s.id === targetId)
  if (!target) return []
  return all.filter((s) => {
    if (groupKey === 'type') return s.type === target.type
    if (groupKey === 'route') return s.route === target.route
    if (groupKey === 'size') return Math.abs(s.tonnage - target.tonnage) / target.tonnage <= 0.2
    return s.group === target.group
  })
}

function intensityOf(agg, metric) {
  const denom = metric.denom === 'workVolume' ? agg.workVolume : agg.distance
  if (!denom || denom <= 0) return null
  const num = metric.energy === 'fuel' ? agg.fuel : agg.power
  return num / denom
}

export function benchmark(f) {
  const period = periodOf(f.period)
  const targetId = f.shipId || 's-sanya'
  const groupKey = f.group || 'fleet'
  const methodKey = f.method || 'median'
  const metric = NORM_METRICS.find((m) => m.key === f.metric) || NORM_METRICS[0]
  const ships = listShips()
  const targetShip = ships.find((s) => s.id === targetId) || ships[0]
  const groupLabel = (BENCH_GROUPS.find((g) => g.key === groupKey) || BENCH_GROUPS[0]).name
  const methodLabel = (BENCH_METHODS.find((m) => m.key === methodKey) || BENCH_METHODS[0]).name

  const cands = candidateShips(groupKey, targetShip.id)
  const samples = cands.map((s) => {
    const agg = aggOf(s.id, period)
    const value = intensityOf(agg, metric)
    return {
      id: s.id,
      name: s.name,
      type: s.type,
      tonnage: s.tonnage,
      route: s.route,
      unit: s.unit || '海南省琼州海峡航道养护中心',
      ref: !!s.ref,
      isTarget: s.id === targetShip.id,
      value,
      fuel: agg.fuel,
      power: agg.power,
      workVolume: agg.workVolume,
      distance: agg.distance,
      periodLabel: period.name,
      excluded: value === null,
      reason: value === null ? (metric.denom === 'workVolume' ? '统计期内无有效作业量，不适用单位挖方指标' : '统计期内无有效航程') : ''
    }
  })
  const usable = samples.filter((s) => !s.excluded)
  const targetSample = usable.find((s) => s.isTarget) || null
  const peers = usable.filter((s) => !s.isTarget)
  const values = peers.map((s) => s.value).sort((a, b) => a - b)

  let baseline = null
  if (methodKey === 'industry') baseline = metric.industry
  else if (values.length) {
    if (methodKey === 'mean') baseline = values.reduce((a, b) => a + b, 0) / values.length
    else {
      const mid = Math.floor(values.length / 2)
      baseline = values.length % 2 ? values[mid] : (values[mid - 1] + values[mid]) / 2
    }
  }

  const sufficient = usable.length >= MIN_SAMPLES
  const missing = []
  if (!sufficient) {
    missing.push('有效样本 ' + usable.length + ' 个，低于统计口径要求 ' + MIN_SAMPLES + ' 个（' + groupLabel + '）')
    if (groupKey === 'type') missing.push('同船型在册船舶仅 ' + usable.length + ' 艘，缺少同型可比样本')
    if (groupKey === 'route') missing.push('同航线/作业区样本不足，建议改用同作业类别船组')
    if (groupKey === 'size') missing.push('同吨位段（±20%）样本不足，建议放宽吨位区间')
    missing.push('建议：保留单船强度结果，待补充样本后再出对标结论')
  }

  const deviation = targetSample && baseline !== null && baseline > 0 ? (targetSample.value - baseline) / baseline : null

  const applicable = [
    '统计期：' + period.name + '（计量数据截止 ' + period.to + ' 23:59）',
    '样本口径：' + groupLabel + '，作业量/航程取统计期内有效值，需复核记录已剔除',
    '基准方法：' + methodLabel + (methodKey === 'industry' ? '（指南参考值 ' + metric.industry + ' ' + metric.unit + '）' : '（不含目标船自身）'),
    '比较前提：船型与作业任务相近，土质、排距差异未归一化'
  ]

  // 单船结果：无论样本是否充足都保留
  const targetAgg = aggOf(targetShip.id, period)
  const single = {
    shipId: targetShip.id,
    shipName: targetShip.name,
    value: targetSample ? targetSample.value : null,
    unit: metric.unit,
    fuel: targetAgg.fuel,
    power: targetAgg.power,
    workVolume: targetAgg.workVolume,
    distance: targetAgg.distance,
    note: targetSample ? '本船 ' + period.name + ' 有效作业量 ' + fmtNum(targetAgg.workVolume, 0) + ' m³、航程 ' + fmtNum(targetAgg.distance, 1) + ' n mile' : '本船统计期内无有效作业量，单位挖方指标不适用'
  }

  // 建议：仅当样本充足且目标船偏差为正时给出
  const suggestions = []
  if (sufficient && targetSample && deviation !== null && deviation > 0.02) {
    const peerTypes = uniq(peers.map((p) => p.id))
    const peerAvg = peers.reduce((a, b) => a + b.value, 0) / (peers.length || 1)
    const gap = targetSample.value - peerAvg
    const volume = targetAgg.workVolume || targetAgg.distance
    const basisDenom = targetAgg.workVolume ? '有效挖方 ' + fmtNum(targetAgg.workVolume, 0) + ' m³' : '有效航程 ' + fmtNum(targetAgg.distance, 1) + ' n mile'
    suggestions.push({
      id: 'sug-1',
      workType: '疏浚作业',
      gap,
      evidence: '同组均值 ' + peerAvg.toFixed(3) + ' ' + metric.unit + '，本船 ' + targetSample.value.toFixed(3) + ' ' + metric.unit +
        '，偏差 +' + (deviation * 100).toFixed(1) + '%（' + period.name + '，含本船共 ' + peerTypes.length + ' 艘船）',
      action: ACTION_TEXT['疏浚作业'],
      saving: {
        value: Math.round(Math.abs(gap) * volume),
        unit: metric.energy === 'fuel' ? 'L' : 'kWh',
        basis: '按偏差 ' + Math.abs(gap).toFixed(3) + ' ' + metric.unit + ' × ' + basisDenom + ' 估算',
        limit: '未扣除船期、土质、排距与设备状态差异，仅用于排查排序，不构成考核依据'
      },
      state: load().suggestions['sug-1'] ? 'confirmed' : 'pending',
      confirmedBy: load().suggestions['sug-1'] ? load().suggestions['sug-1'].by : '',
      confirmedAt: load().suggestions['sug-1'] ? load().suggestions['sug-1'].at : ''
    })
    const second = WORK_TYPES.filter((w) => w !== '疏浚作业')[0]
    suggestions.push({
      id: 'sug-2',
      workType: '航行',
      gap: gap * 0.62,
      evidence: '按航次/工况台账分劈，航行段单位耗油较同组偏高约 ' + (deviation * 62).toFixed(1) + '%（同组 ' + peerAvg.toFixed(3) + ' ' +
        metric.unit + '，本船航行段折算 ' + (peerAvg * (1 + deviation * 0.62)).toFixed(3) + ' ' + metric.unit + '）',
      action: ACTION_TEXT['航行'],
      saving: {
        value: Math.round(Math.abs(deviation) * 0.62 * (metric.energy === 'fuel' ? targetAgg.fuel : targetAgg.power) * 0.35),
        unit: metric.energy === 'fuel' ? 'L' : 'kWh',
        basis: '按航行段偏差 +' + (deviation * 62).toFixed(1) + '% × 本船期间' + (metric.energy === 'fuel' ? '燃油总量 ' + fmtNum(targetAgg.fuel, 0) + ' L' : '用电总量 ' + fmtNum(targetAgg.power, 0) + ' kWh') + ' × 航行占比 35% 估算',
        limit: '航速与潮汐、待泊时间相关，估算区间 ±15%'
      },
      state: load().suggestions['sug-2'] ? 'confirmed' : 'pending',
      confirmedBy: load().suggestions['sug-2'] ? load().suggestions['sug-2'].by : '',
      confirmedAt: load().suggestions['sug-2'] ? load().suggestions['sug-2'].at : ''
    })
  }

  return {
    period,
    target: {
      id: targetShip.id,
      name: targetShip.name,
      type: targetShip.type,
      group: targetShip.group,
      route: targetShip.route,
      tonnage: targetShip.tonnage
    },
    groupKey,
    groupLabel,
    methodKey,
    methodLabel,
    metric,
    metricLabel: metric.name,
    unit: metric.unit,
    samples,
    usable: usable.length,
    sampleCount: samples.length,
    minSamples: MIN_SAMPLES,
    sufficient,
    missing,
    baseline,
    baselineLabel: baseline === null ? '无法计算' : methodLabel + ' ' + baseline.toFixed(3) + ' ' + metric.unit,
    deviation,
    applicable,
    single,
    suggestions
  }
}

export function confirmSuggestion(id, user) {
  const data = load()
  const u = user || { name: '中心管理员' }
  data.suggestions[id] = { by: u.name || u.account, at: new Date().toISOString().slice(0, 16).replace('T', ' ') }
  persist()
  return data.suggestions[id]
}

// ---------------- 能耗明细 ----------------

export function ledger(f) {
  const period = periodOf(f.period)
  const rows = match(f, period).map((r) => ({
    id: r.id,
    shipId: r.shipId,
    shipName: r.shipName,
    range: r.from === r.to ? r.from : r.from + ' ~ ' + r.to,
    energyKey: r.energy,
    energy: ENERGY_NAME[r.energy],
    qty: r.qty,
    qtyText: fmtNum(r.qty) + ' ' + (r.unit || '单位不明'),
    unit: r.unit,
    source: r.source,
    caliber: r.method === 'reading' ? '起止读数（表计 ' + (r.meterId || '未填') + '）' : '期间用量',
    workVolume: r.workVolume,
    workVolumeText: r.workVolume ? fmtNum(r.workVolume) + ' m³' : '—',
    distance: r.distance,
    distanceText: r.distance ? fmtNum(r.distance, 1) + ' n mile' : '—',
    status: r.status,
    statusText: STATUS[r.status].name,
    note: r.note || '',
    checks: r.checks || [],
    raw: r
  }))
  return {
    period,
    rows,
    total: rows.length,
    reviewCount: rows.filter((r) => r.status === 'review').length,
    pendingCount: rows.filter((r) => r.status === 'pending').length,
    reports: load().reports.slice()
  }
}

export function recordDetail(id) {
  const r = load().records.find((x) => x.id === id)
  if (!r) return null
  return {
    ...r,
    energyName: ENERGY_NAME[r.energy],
    methodName: METHOD_NAME[r.method],
    statusName: STATUS[r.status].name,
    reads: r.method === 'reading'
      ? [{ label: '计量表标识', value: r.meterId || '未填' }, { label: '起始读数', value: fmtNum(r.startReading) }, { label: '终止读数', value: fmtNum(r.endReading) }]
      : [{ label: '计量方式', value: '期间用量（无表计读数）' }]
  }
}

// ---------------- 计量录入 ----------------

const UNIT_BY_ENERGY = { fuel: 'L', power: 'kWh' }

export function qualityCheck(payload, ignoreId) {
  const checks = []
  const period = periodOf('m11')
  const unit = String(payload.unit || '').trim()
  if (!unit) checks.push({ code: 'unit-unclear', level: 'review', text: '单位为空，需明确计量单位（' + (UNIT_BY_ENERGY[payload.energy] || 'L/kWh') + '）' })
  else if (!UNITS.includes(unit)) checks.push({ code: 'unit-unknown', level: 'review', text: '单位「' + unit + '」不在允许列表（L、kWh、t、m³）中，需换算或说明' })
  if (payload.method === 'reading') {
    if (!String(payload.meterId || '').trim()) checks.push({ code: 'missing-meter', level: 'review', text: '起止读数方式缺少计量表标识，无法追溯表计' })
    const start = Number(payload.startReading)
    const end = Number(payload.endReading)
    if (!Number.isFinite(start) || !Number.isFinite(end)) {
      checks.push({ code: 'missing-reading', level: 'review', text: '起止读数未填写完整' })
    } else if (end < start) {
      checks.push({ code: 'reading-reset', level: 'review', text: '终止读数小于起始读数（' + start + ' → ' + end + '），疑似回零或换表，需核对后重算' })
    }
  }
  if (!String(payload.sourceNo || '').trim()) checks.push({ code: 'missing-source-no', level: 'pending', text: '来源编号为空，需补录单据号（加油单/抄表单/结算单编号）后方可计入报告' })
  if (payload.from && payload.to && payload.from > payload.to) checks.push({ code: 'range-invalid', level: 'review', text: '计量区间起止颠倒，请调整' })
  if (payload.from && payload.to && daysBetween(payload.from, payload.to) > 31) checks.push({ code: 'range-too-long', level: 'pending', text: '计量区间超过 31 天，建议按月拆分登记' })
  const qty = Number(payload.qty)
  if (Number.isFinite(qty) && qty <= 0) checks.push({ code: 'qty-invalid', level: 'review', text: '计量值非正数，无法计入统计' })
  if (payload.from && payload.to) {
    const overlap = load().records.find((r) =>
      r.id !== ignoreId &&
      r.shipId === payload.shipId &&
      r.energy === payload.energy &&
      r.from <= payload.to && r.to >= payload.from)
    if (overlap) checks.push({ code: 'time-overlap', level: 'review', text: '与 ' + overlap.id + '（' + overlap.from + (overlap.to !== overlap.from ? ' ~ ' + overlap.to : '') + '，' + overlap.source + '）时间区间重叠，需确认是否重复登记' })
  }
  return checks
}

export function registerRecord(payload, user) {
  const data = load()
  const ship = listShips().find((s) => s.id === payload.shipId)
  const checks = qualityCheck(payload)
  const level = checks.some((c) => c.level === 'review') ? 'review' : checks.some((c) => c.level === 'pending') ? 'pending' : 'verified'
  const qty = Number(payload.qty) || (payload.method === 'reading' ? Math.max(0, Number(payload.endReading) - Number(payload.startReading)) : 0)
  const id = 'en-' + pad(data.records.length + 1, 4) + '-' + Date.now().toString().slice(-3)
  const record = {
    id,
    shipId: payload.shipId,
    shipName: ship ? ship.name : payload.shipId,
    energy: payload.energy,
    from: payload.from,
    to: payload.to || payload.from,
    qty,
    unit: String(payload.unit || '').trim(),
    source: payload.source,
    method: payload.method,
    meterId: String(payload.meterId || '').trim(),
    startReading: payload.method === 'reading' ? Number(payload.startReading) : null,
    endReading: payload.method === 'reading' ? Number(payload.endReading) : null,
    sourceNo: String(payload.sourceNo || '').trim(),
    route: payload.route || (ship ? ship.route : ''),
    workType: payload.workType || '待命',
    voyageNo: payload.voyageNo || '',
    workVolume: Number(payload.workVolume) || 0,
    distance: Number(payload.distance) || 0,
    status: level,
    collectedAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
    checks,
    note: payload.note || '',
    attachments: payload.attachments || '',
    meta: {
      registeredBy: user ? (user.name || user.account) : '中心管理员',
      rawFields: {
        shipId: payload.shipId,
        energy: payload.energy,
        from: payload.from,
        to: payload.to,
        source: payload.source,
        method: payload.method,
        unit: payload.unit,
        meterId: payload.meterId,
        startReading: payload.startReading,
        endReading: payload.endReading,
        sourceNo: payload.sourceNo,
        voyageNo: payload.voyageNo,
        attachments: payload.attachments
      }
    }
  }
  data.records.unshift(record)
  persist()
  return { ok: true, record, checks, level }
}

// ---------------- 报告 ----------------

export function generateReport(f, bench) {
  const data = load()
  const a = analysis(f)
  const no = 'NY-2026-11-' + pad(data.reports.length + 1, 3)
  const report = {
    id: 'rp-' + pad(data.reports.length + 1, 2),
    no,
    at: new Date().toISOString().slice(0, 16).replace('T', ' '),
    by: '中心管理员',
    scope: '船舶：' + (f.shipId ? (listShips().find((s) => s.id === f.shipId) || {}).name : '全部') +
      '；能源：' + (f.energy ? ENERGY_NAME[f.energy] : '全部') +
      '；统计期：' + a.period.name +
      '；航线：' + (f.route || '全部') + '；工况：' + (f.workType || '全部') + '；粒度：' + (f.granularity === 'day' ? '日' : f.granularity === 'week' ? '周' : '月'),
    compare: bench ? bench.groupLabel + ' · ' + bench.methodLabel + ' · ' + bench.metricLabel : '未设置比较条件（仅单船分析）',
    baselineVer: bench && bench.baseline !== null ? '基准 v' + TODAY.slice(0, 7) + ' · ' + bench.methodLabel + ' ' + bench.baseline.toFixed(3) + ' ' + bench.unit + '（样本 ' + bench.usable + ' 艘）' : '未确定基准（样本不足或未选择比较组）',
    excluded: '缺测分桶 ' + (a.kpis.expected - a.kpis.covered) + ' 个；需复核 ' + a.kpis.reviewCount + ' 条、待核验 ' + a.kpis.pendingCount + ' 条已排除',
    kpis: {
      fuel: a.kpis.fuelTotal,
      power: a.kpis.powerTotal,
      intensity: a.kpis.intensity === null ? 0 : Number(a.kpis.intensity.toFixed(4)),
      coverage: Number(a.kpis.coverage.toFixed(3))
    }
  }
  data.reports.unshift(report)
  data.draft = { ...report, id: 'draft', no: '草稿（未归档）' }
  persist()
  return report
}

export function draftOf(f) {
  const data = load()
  return data.draft || null
}

export function recalc(f) {
  const a = analysis(f)
  const data = load()
  data.draft = {
    id: 'draft',
    no: '草稿（未归档）',
    at: new Date().toISOString().slice(0, 16).replace('T', ' '),
    by: '中心管理员',
    scope: a.period.name + ' · ' + (a.kpis.shipsInScope || 0) + ' 艘',
    compare: '',
    baselineVer: '',
    excluded: '缺测 ' + (a.kpis.expected - a.kpis.covered) + ' 个分桶',
    kpis: {
      fuel: a.kpis.fuelTotal,
      power: a.kpis.powerTotal,
      intensity: a.kpis.intensity === null ? 0 : Number(a.kpis.intensity.toFixed(4)),
      coverage: Number(a.kpis.coverage.toFixed(3))
    }
  }
  persist()
  return data.draft
}

// ---------------- 示例数据 ----------------

export function sampleCase() {
  return {
    label: '示例数据',
    shipName: '示例疏浚船',
    fuel: 600,
    unit: 'L',
    workVolume: 5000,
    volumeUnit: 'm³',
    intensity: 0.12,
    baseline: 0.10,
    unitIntensity: 'L/m³',
    deviation: 0.2,
    note: '仅用于说明出图与口径，不代表任何真实船舶'
  }
}

export function formOptions() {
  return {
    ships: listShips(),
    energies: ENERGY_TYPES,
    sources: SOURCES,
    methods: METHODS,
    units: UNITS,
    routes: ROUTES,
    workTypes: WORK_TYPES
  }
}
