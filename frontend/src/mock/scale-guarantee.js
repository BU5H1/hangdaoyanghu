// 5.2.1.6.4 保证率统计与排名：批次、口径、公式例值、排名趋势、下钻与复算
import { SEGMENTS, SEGMENT_MAP, AREAS, UNITS, segmentById, unitName, areaName, TODAY, DAY, dayOffset, fmtDate, fmtDateTime } from './scale-common.js'
import { SHALLOW_POINTS } from './scale-survey.js'

export const SAMPLE_TAG = '示例数据'
export const MIN_OBS = 8
export const COVER_CONFIRM = 80

export const PERIODS = [
  { value: '2026-11', label: '2026 年 11 月' },
  { value: '2026-10', label: '2026 年 10 月' },
  { value: '2026-Q4', label: '2026 年第四季度' },
  { value: '2026', label: '2026 年度' }
]

export const METRICS = [
  { key: 'guarantee', name: '保证率', unit: '次', tone: 'info', formula: '保证率 = 达到维护值的有效评价单元数 ÷ 有效评价单元数 × 100%', desc: '分母为有效评价单元（次数），缺测不计入分母并单列。' },
  { key: 'compliance', name: '达标率', unit: '次', tone: 'ok', formula: '达标率 = 达到计划目标的有效评价单元数 ÷ 有效评价单元数 × 100%', desc: '计划目标缺失的单元不参与达标分子，分母仍计入有效单元。' },
  { key: 'excellent', name: '优良率', unit: '次', tone: 'ok', formula: '优良率 = 达到优良条件的有效评价单元数 ÷ 有效评价单元数 × 100%', desc: '优良条件未定义或分母为零时，显示暂不可计算。' },
  { key: 'coverage', name: '有效覆盖率', unit: 'km', tone: 'warn', formula: '有效覆盖率 = 有效观测覆盖里程 ÷ 计划监测里程 × 100%', desc: '覆盖里程以已采用成果的实际覆盖范围计，未覆盖单独披露。' }
]

export const CALIBERS = [
  { value: 'depth', label: '水深口径', desc: '仅按水深指标判定，宽度与弯曲半径不参与', configured: true },
  { value: 'composite', label: '综合口径', desc: '水深、有效宽度、弯曲半径同时达标才计达标；当前宽度与半径测次不足，优良条件未定义', configured: false }
]

export const STD_VERSIONS = [
  { value: 'plan-2026.1', label: '计划尺度 V2026.1' },
  { value: 'design-2026.1', label: '设计尺度 V2026.1' },
  { value: 'maintain-2026.2', label: '维护尺度 V2026.2' }
]

export const BATCHES = [
  { id: 'BT-2026-11-02', label: '2026-11 第 2 批（已确认）', period: '2026-11', status: 'confirmed', cutoff: '2026-11-30 06:10', by: '王海', checkedAt: dayOffset(-1, 16, 20), version: 'V2', std: 'plan-2026.1' },
  { id: 'BT-2026-11-01', label: '2026-11 第 1 批（草稿）', period: '2026-11', status: 'draft', cutoff: '2026-11-24 18:00', by: '李澈', checkedAt: dayOffset(-7, 18, 0), version: 'V1', std: 'plan-2026.1' },
  { id: 'BT-2026-10-03', label: '2026-10 第 3 批（已确认）', period: '2026-10', status: 'confirmed', cutoff: '2026-10-31 06:00', by: '王海', checkedAt: dayOffset(-31, 15, 40), version: 'V1', std: 'plan-2026.1' },
  { id: 'BT-2026-Q4-01', label: '2026 年第四季度（未配置口径）', period: '2026-Q4', status: 'unconfigured', cutoff: '—', by: '', checkedAt: 0, version: '—', std: 'plan-2026.1' }
]

export const COVERAGE_PREVIEW = {
  segments: 7,
  plannedKm: 22.7,
  validKm: 18.5,
  surveys: 6,
  ratio: 81.5,
  missingKm: 4.2,
  notes: [
    '秀英港回旋水域、洋浦港疏浚段本期无有效成果，仅可预览覆盖，不参与计算',
    '宽度与弯曲半径测次不足，综合口径暂不可用于达标率与优良率',
    '预览不生成统计结果，补齐口径配置后方可试算'
  ]
}

export const FORMULA_EXAMPLE = {
  status: '待评审示例',
  dueHours: 100,
  validHours: 80,
  passHours: 72,
  missingHours: 20,
  guarantee: 90,
  coverage: 80,
  note: '示例按有效评价时长作保证率分母、达标时长作分子；应评 100 h、有效 80 h、其中达标 72 h，保证率 72 ÷ 80 = 90%，覆盖率 80 ÷ 100 = 80%，缺测 20 h。例值与算法均为待评审示例。'
}

export const FORMULA_NOTES = [
  '保证率与达标率、优良率的分子分母均为有效评价单元；缺测、未覆盖不进入分母。',
  '覆盖率的分母为计划监测里程，分子为有效成果实际覆盖里程，两者单位均为 km。',
  '优良条件未定义、分母为零、或口径未配置时，对应指标显示暂不可计算，不以 0 代替。',
  '同一对象同一周期只允许一个已确认统计版本，复算须新存版本并保留前后差异。'
]

// 每个航段每个统计期的判定汇总：分母为有效观测次数，缺测不计入分母，单独列出
export const STATS = [
  { period: '2026-11', segmentId: 'SG-XH-01', total: 42, guarantee: 36, compliance: 33, excellent: 31, missing: 0, planKm: 3.2, coveredKm: 3.2 },
  { period: '2026-11', segmentId: 'SG-XH-02', total: 38, guarantee: 37, compliance: 36, excellent: 35, missing: 0, planKm: 3.3, coveredKm: 3.3 },
  { period: '2026-11', segmentId: 'SG-XY-01', total: 30, guarantee: 24, compliance: 23, excellent: 20, missing: 2, planKm: 2.8, coveredKm: 2.8 },
  { period: '2026-11', segmentId: 'SG-XY-02', total: 0, guarantee: 0, compliance: 0, excellent: 0, missing: 8, planKm: 0.8, coveredKm: 0 },
  { period: '2026-11', segmentId: 'SG-MC-01', total: 28, guarantee: 27, compliance: 26, excellent: 24, missing: 0, planKm: 5.4, coveredKm: 4.6 },
  { period: '2026-11', segmentId: 'SG-YP-01', total: 44, guarantee: 44, compliance: 43, excellent: 42, missing: 0, planKm: 4.6, coveredKm: 4.6 },
  { period: '2026-11', segmentId: 'SG-YP-02', total: 0, guarantee: 0, compliance: 0, excellent: 0, missing: 12, planKm: 2.6, coveredKm: 0 },
  { period: '2026-10', segmentId: 'SG-XH-01', total: 40, guarantee: 37, compliance: 35, excellent: 33, missing: 0, planKm: 3.2, coveredKm: 3.2 },
  { period: '2026-10', segmentId: 'SG-XH-02', total: 36, guarantee: 36, compliance: 36, excellent: 35, missing: 0, planKm: 3.3, coveredKm: 3.3 },
  { period: '2026-10', segmentId: 'SG-XY-01', total: 32, guarantee: 29, compliance: 28, excellent: 26, missing: 0, planKm: 2.8, coveredKm: 2.8 },
  { period: '2026-10', segmentId: 'SG-XY-02', total: 6, guarantee: 6, compliance: 6, excellent: 6, missing: 2, planKm: 0.8, coveredKm: 0.6 },
  { period: '2026-10', segmentId: 'SG-MC-01', total: 26, guarantee: 25, compliance: 24, excellent: 23, missing: 0, planKm: 5.4, coveredKm: 4.6 },
  { period: '2026-10', segmentId: 'SG-YP-01', total: 42, guarantee: 42, compliance: 41, excellent: 40, missing: 0, planKm: 4.6, coveredKm: 4.6 },
  { period: '2026-10', segmentId: 'SG-YP-02', total: 0, guarantee: 0, compliance: 0, excellent: 0, missing: 10, planKm: 2.6, coveredKm: 0 }
]

const SUPPLEMENT = [
  { segmentId: 'SG-XY-01', total: 2, guarantee: 2, compliance: 2, excellent: 2, missing: -2, coveredKm: 0 },
  { segmentId: 'SG-YP-02', total: 4, guarantee: 3, compliance: 3, excellent: 2, missing: -4, coveredKm: 0.9 }
]

const APPLIED = {}

function statRow(period, segmentId) {
  return STATS.find((s) => s.period === period && s.segmentId === segmentId) || null
}
function ratio(n, d) { return d > 0 ? Number(((n / d) * 100).toFixed(1)) : null }

function buildSummary(rows, caliber) {
  const total = rows.reduce((a, b) => a + b.total, 0)
  const guarantee = rows.reduce((a, b) => a + b.guarantee, 0)
  const compliance = rows.reduce((a, b) => a + b.compliance, 0)
  const excellentN = rows.reduce((a, b) => a + b.excellent, 0)
  const planKm = Number(rows.reduce((a, b) => a + b.planKm, 0).toFixed(1))
  const coveredKm = Number(rows.reduce((a, b) => a + b.coveredKm, 0).toFixed(1))
  const missing = rows.reduce((a, b) => a + b.missing, 0)
  const excellentBlocked = caliber === 'composite' ? '优良条件未定义' : null
  return {
    guarantee: { n: guarantee, d: total, rate: ratio(guarantee, total), unit: '次', excluded: missing, excludedText: '缺测 ' + missing + ' 次' },
    compliance: { n: compliance, d: total, rate: ratio(compliance, total), unit: '次', excluded: missing, excludedText: '缺测 ' + missing + ' 次' },
    excellent: {
      n: excellentBlocked ? null : excellentN,
      d: excellentBlocked ? null : total,
      rate: excellentBlocked ? null : ratio(excellentN, total),
      unit: '次',
      excluded: missing,
      excludedText: excellentBlocked ? excellentBlocked : '缺测 ' + missing + ' 次',
      blocked: excellentBlocked
    },
    coverage: { n: coveredKm, d: planKm, rate: ratio(coveredKm, planKm), unit: 'km', excluded: Number((planKm - coveredKm).toFixed(1)), excludedText: '未覆盖 ' + Number((planKm - coveredKm).toFixed(1)) + ' km' },
    missing,
    total
  }
}

export function summary(period, caliber) {
  return buildSummary(STATS.filter((s) => s.period === period), caliber || 'depth')
}

export function coverageRate(row) {
  return row && row.planKm ? ratio(row.coveredKm, row.planKm) : null
}

function metricRate(cur, metric) {
  if (metric === 'guarantee') return ratio(cur.guarantee, cur.total)
  if (metric === 'compliance') return ratio(cur.compliance, cur.total)
  if (metric === 'excellent') return ratio(cur.excellent, cur.total)
  return ratio(cur.coveredKm, cur.planKm)
}
function metricN(cur, metric) {
  if (metric === 'coverage') return cur.coveredKm
  return cur[metric]
}

function aggregate(members, period) {
  let n = 0, d = 0, guarantee = 0, compliance = 0, excellent = 0, miss = 0, covered = 0, plan = 0
  members.forEach((s) => {
    const cur = statRow(period, s.id)
    if (cur) {
      n += cur.total
      guarantee += cur.guarantee
      compliance += cur.compliance
      excellent += cur.excellent
      miss += cur.missing
      covered += cur.coveredKm
      plan += cur.planKm
    }
  })
  return { total: n, guarantee, compliance, excellent, missing: miss, coveredKm: Number(covered.toFixed(1)), planKm: Number(plan.toFixed(1)) }
}

// 排名：同周期同口径、覆盖率达到确认条件且有效观测充足才参与；不足者单列并给出原因
export function rankRows(period, granularity, metric, caliber) {
  const m = metric || 'guarantee'
  if (m === 'excellent' && caliber === 'composite') return { ranked: [], insufficient: [], blocked: '优良条件未定义，优良率暂不可计算，也不参与排名' }
  const prevPeriod = period === '2026-11' ? '2026-10' : null
  const rows = []
  if (granularity === 'segment') {
    SEGMENTS.forEach((s) => {
      const cur = statRow(period, s.id)
      if (!cur) return
      const pre = prevPeriod ? statRow(prevPeriod, s.id) : null
      rows.push({
        id: s.id, name: s.name, sub: s.code, unitId: s.unitId, areaId: s.areaId,
        n: metricN(cur, m), d: m === 'coverage' ? cur.planKm : cur.total,
        rate: metricRate(cur, m), coveredKm: cur.coveredKm, planKm: cur.planKm,
        coverage: coverageRate(cur), missing: cur.missing, total: cur.total,
        prevRate: pre ? metricRate(pre, m) : null
      })
    })
  } else {
    const groups = granularity === 'unit' ? UNITS : AREAS
    groups.forEach((g) => {
      const members = SEGMENTS.filter((s) => (granularity === 'unit' ? s.unitId === g.id : s.areaId === g.id))
      if (!members.length) return
      const cur = aggregate(members, period)
      const pre = prevPeriod ? aggregate(members, prevPeriod) : null
      rows.push({
        id: g.id, name: g.name, sub: members.length + ' 个航段',
        unitId: granularity === 'unit' ? g.id : '', areaId: granularity === 'unit' ? g.areaId : g.id,
        n: metricN(cur, m), d: m === 'coverage' ? cur.planKm : cur.total,
        rate: metricRate(cur, m), coveredKm: cur.coveredKm, planKm: cur.planKm,
        coverage: coverageRate(cur), missing: cur.missing, total: cur.total,
        prevRate: pre ? metricRate(pre, m) : null
      })
    })
  }
  rows.forEach((r) => {
    const reasons = []
    if (!r.total) reasons.push('本期无有效观测')
    else if (r.total < MIN_OBS) reasons.push('有效观测不足 ' + MIN_OBS + ' 次')
    if (r.coverage != null && r.coverage < COVER_CONFIRM) reasons.push('覆盖率未达 ' + COVER_CONFIRM + '%')
    r.reasons = reasons
    r.qualified = reasons.length === 0
  })
  const enough = rows.filter((r) => r.qualified)
  const insufficient = rows.filter((r) => !r.qualified)
  enough.sort((a, b) => (b.rate - a.rate) || String(a.id).localeCompare(String(b.id)))
  let lastRate = null
  let lastRank = 0
  enough.forEach((r, i) => {
    if (lastRate !== null && r.rate === lastRate) r.rank = lastRank
    else { r.rank = i + 1; lastRank = r.rank; lastRate = r.rate }
  })
  insufficient.forEach((r) => { r.rank = null })
  // 变动：与上期同名对象比较，输出名次变化与比率变化
  if (prevPeriod) {
    const preRows = enough.map((r) => {
      let p = null
      if (granularity === 'segment') p = statRow(prevPeriod, r.id)
      else {
        const members = SEGMENTS.filter((s) => (granularity === 'unit' ? s.unitId === r.id : s.areaId === r.id))
        p = aggregate(members, prevPeriod)
      }
      return { id: r.id, rate: p ? metricRate(p, m) : null }
    }).filter((x) => x.rate != null).sort((a, b) => b.rate - a.rate)
    const preRank = {}
    let pr = 0, last = null
    preRows.forEach((x, i) => {
      if (last !== null && x.rate === last) preRank[x.id] = pr
      else { pr = i + 1; preRank[x.id] = pr; last = x.rate }
    })
    enough.forEach((r) => {
      r.rateChange = r.prevRate == null ? null : Number((r.rate - r.prevRate).toFixed(1))
      r.rankChange = preRank[r.id] ? preRank[r.id] - r.rank : null
    })
  }
  return { ranked: enough, insufficient }
}

export function trendOf(caliber) {
  const order = ['2026-10', '2026-11']
  return order.map((p) => {
    const s = summary(p, caliber || 'depth')
    return {
      period: p,
      label: (PERIODS.find((x) => x.value === p) || {}).label || p,
      guarantee: s.guarantee.rate,
      compliance: s.compliance.rate,
      coverage: s.coverage.rate,
      excellent: s.excellent.rate
    }
  })
}

export function judgments(segmentId, period) {
  const s = statRow(period, segmentId)
  if (!s) return []
  const seg = segmentById(segmentId)
  const list = []
  const n = Math.min(6, Math.max(1, Math.round(s.total / 8)))
  for (let i = 0; i < n; i++) {
    const pass = i < Math.round((s.guarantee / s.total) * n)
    const actual = pass ? seg.maintain.waterDepth + 0.12 : seg.maintain.waterDepth - (0.22 + i * 0.08)
    list.push({
      at: dayOffset(-(i * 3 + 1), 9, 30),
      surveyId: 'SC-2026-' + (18 - i),
      actual: Number(actual.toFixed(2)),
      baseline: seg.maintain.waterDepth,
      pass,
      note: pass ? '达到维护水深' : '低于维护水深'
    })
  }
  return list
}

export function gapRows(period) {
  return STATS.filter((s) => s.period === period && (s.total === 0 || s.missing > 0)).map((s) => ({
    segmentId: s.segmentId,
    name: (SEGMENT_MAP[s.segmentId] || {}).name,
    unitName: unitName((SEGMENT_MAP[s.segmentId] || {}).unitId),
    total: s.total,
    missing: s.missing,
    coveredKm: s.coveredKm,
    planKm: s.planKm,
    rate: coverageRate(s),
    reason: s.total === 0 ? '本期无有效测量成果' : '部分观测缺测 / 部分里程未覆盖'
  }))
}

// 下钻：区域 → 单位 → 航段，附原始判定与缺测清单
export function drillOf(period, granularity, id, caliber) {
  const target = granularity === 'area' ? AREAS.find((a) => a.id === id)
    : granularity === 'unit' ? UNITS.find((u) => u.id === id)
      : segmentById(id)
  if (!target) return null
  const segs = granularity === 'area' ? SEGMENTS.filter((s) => s.areaId === id)
    : granularity === 'unit' ? SEGMENTS.filter((s) => s.unitId === id)
      : SEGMENTS.filter((s) => s.id === id)
  const path = []
  if (granularity === 'area') path.push({ level: '区域', name: areaName(id) })
  if (granularity === 'unit') { path.push({ level: '区域', name: areaName(target.areaId) }); path.push({ level: '单位', name: unitName(id) }) }
  if (granularity === 'segment') {
    path.push({ level: '区域', name: areaName(target.areaId) })
    path.push({ level: '单位', name: unitName(target.unitId) })
    path.push({ level: '航段', name: target.name })
  }
  const rows = []
  const areaIds = [...new Set(segs.map((s) => s.areaId))]
  areaIds.forEach((aid) => {
    const members = segs.filter((s) => s.areaId === aid)
    const cur = aggregate(members, period)
    rows.push({ level: '区域', id: aid, name: areaName(aid), ...cur, rate: ratio(cur.guarantee, cur.total), coverage: coverageRate(cur) })
  })
  const unitIds = [...new Set(segs.map((s) => s.unitId))]
  unitIds.forEach((uid) => {
    const members = segs.filter((s) => s.unitId === uid)
    const cur = aggregate(members, period)
    rows.push({ level: '单位', id: uid, name: unitName(uid), ...cur, rate: ratio(cur.guarantee, cur.total), coverage: coverageRate(cur) })
  })
  segs.forEach((s) => {
    const cur = statRow(period, s.id)
    if (!cur) return
    rows.push({ level: '航段', id: s.id, name: s.name + '（' + s.code + '）', ...cur, rate: ratio(cur.guarantee, cur.total), coverage: coverageRate(cur) })
  })
  const js = []
  segs.forEach((s) => {
    judgments(s.id, period).forEach((j) => js.push(Object.assign({ segment: s.name }, j)))
  })
  const gaps = gapRows(period).filter((g) => segs.some((s) => s.id === g.segmentId))
  return { path, rows, judgments: js, gaps }
}

export const RECOMPUTE_VERSIONS = [
  { id: 'V1', label: 'V1 初始汇算', at: dayOffset(-1, 8, 30), by: '王海', note: '按 2026-11 第 2 批已确认数据汇算', delta: '' }
]

export function previewSupplement(period, caliber) {
  const before = summary(period, caliber)
  const cloned = STATS.filter((s) => s.period === period).map((s) => Object.assign({}, s))
  const deltas = []
  SUPPLEMENT.forEach((d) => {
    const row = cloned.find((x) => x.segmentId === d.segmentId)
    if (!row) return
    row.total += d.total
    row.guarantee += d.guarantee
    row.compliance += d.compliance
    row.excellent += d.excellent
    row.missing = Math.max(0, row.missing + d.missing)
    row.coveredKm = Number((row.coveredKm + d.coveredKm).toFixed(1))
    deltas.push({ segmentId: d.segmentId, name: (SEGMENT_MAP[d.segmentId] || {}).name, total: d.total, guarantee: d.guarantee, coverageKm: d.coveredKm, missing: d.missing })
  })
  const after = buildSummary(cloned, caliber)
  return { before, after, deltas, applied: !!APPLIED[period] }
}

export function applySupplement(period, caliber) {
  if (APPLIED[period]) return false
  const preview = previewSupplement(period, caliber)
  SUPPLEMENT.forEach((d) => {
    const row = STATS.find((x) => x.period === period && x.segmentId === d.segmentId)
    if (!row) return
    row.total += d.total
    row.guarantee += d.guarantee
    row.compliance += d.compliance
    row.excellent += d.excellent
    row.missing = Math.max(0, row.missing + d.missing)
    row.coveredKm = Number((row.coveredKm + d.coveredKm).toFixed(1))
  })
  APPLIED[period] = true
  RECOMPUTE_VERSIONS.push({
    id: 'V' + (RECOMPUTE_VERSIONS.length + 1),
    label: 'V' + (RECOMPUTE_VERSIONS.length + 1) + ' 补测复算',
    at: Date.now(),
    by: '王海',
    note: '补测成果采用后复算，补入 ' + preview.deltas.reduce((a, b) => a + b.total, 0) + ' 次观测，覆盖 ' + preview.deltas.reduce((a, b) => a + b.coverageKm, 0).toFixed(1) + ' km',
    delta: '保证率 ' + (preview.before.guarantee.rate == null ? '—' : preview.before.guarantee.rate) + '% → ' + (preview.after.guarantee.rate == null ? '—' : preview.after.guarantee.rate) + '%'
  })
  return true
}

export function recomputePreview(period, caliber) {
  return previewSupplement(period, caliber || 'depth')
}

export function exportMeta(opts) {
  const o = opts || {}
  const batch = BATCHES.find((b) => b.id === o.batch) || BATCHES[0]
  const periodLabel = (PERIODS.find((p) => p.value === o.period) || {}).label || o.period
  const caliber = (CALIBERS.find((c) => c.value === o.caliber) || {}).label || o.caliber
  const std = (STD_VERSIONS.find((s) => s.value === o.std) || {}).label || o.std
  const granularity = o.granularity === 'segment' ? '按航段' : o.granularity === 'unit' ? '按单位' : '按区域'
  const area = o.area ? areaName(o.area) : '全部区域'
  const unit = o.unit ? unitName(o.unit) : '全部单位'
  return {
    period: periodLabel,
    caliber: caliber,
    granularity: granularity,
    area: area,
    unit: unit,
    std: std,
    batch: batch.label,
    batchStatus: batch.status === 'confirmed' ? '已确认' : batch.status === 'draft' ? '草稿' : '未配置口径',
    cutoff: batch.cutoff,
    rule: '现行阈值规则 V2026.1',
    coverageNote: '覆盖率分子为有效成果实际覆盖里程，分母为计划监测里程；缺测与未覆盖不计入保证率分母并单列',
    versions: RECOMPUTE_VERSIONS.map((v) => v.label).join('；'),
    note: '导出随附筛选条件、计算口径、规则版本、统计时点与覆盖说明；未确认批次仅供预览。'
  }
}

export function shallowSummary(segmentId) {
  return SHALLOW_POINTS.filter((p) => p.segmentId === segmentId).length
}
