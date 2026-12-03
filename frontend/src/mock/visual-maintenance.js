// 需求来源：《需求规格说明书 11.28，29》5.2.2.1.3 航道养护信息综合展示
// 页面依据：桌面《5.2.2.1_页面设计规格说明.md》第 342–442 行
//   （3.1 页面布局、3.2 组件 A–J、3.3 统计与空间归属口径、3.4 交互规则）
// 为什么先用本地数据：后端 /visual/maintenance 接口（规格 4.3）尚未定义。本文件把六个主题的
//   演示数据与规则函数（期间/截止过滤、完成率、净领用、有效期、跨区待分摊、导出随附口径）
//   集中在这里；接口就绪后整体替换本文件导出即可，视图只取数据与规则，不硬编码业务值。

import {
  SEGMENTS, SEGMENT_MAP, areaName, channelName, unauthorizedSegments, sourceOf,
  DATUM, ECDIS_VERSION, TODAY, NOW, DAY, HOUR,
  dayOffset, fmtDate, fmtDateTime, fmtArea
} from './visual-common'

// ---------------------------------------------------------------- 固定口径
const SEG_A = 'SG-XH-02' // 新海港航道南段（默认区域）
const SEG_B = 'SG-XY-01' // 秀英港主航道
const REGION_SEGS = [SEG_A, SEG_B]
const VALID_TO = fmtDate(dayOffset(95))
const UNIT_LABEL = { 'm³': '体积', km: '里程', 座: '件数', 次: '次数', 件: '件数', kg: '质量', L: '容积', h: '小时' }

function pad2(n) { return n < 10 ? '0' + n : '' + n }
function monthKeyOf(ts) {
  const d = new Date(ts)
  return d.getFullYear() + '-' + pad2(d.getMonth() + 1)
}
function unitLabelOf(unit) { return UNIT_LABEL[unit] || '数量' }

// 六个主题顺序固定（规格 3.2 组件 B，不得调整）
export const THEMES = [
  { key: 'scale', name: '尺度', mark: '▤', sourceKey: 'survey', unit: '按指标切换（m）', note: '计划尺度 / 实测维护尺度 / 可用预报分列，不共轴' },
  { key: 'plan', name: '生产计划', mark: '▦', sourceKey: 'plan', unit: '按单位分组', note: 'm³、km、座、次分组，不跨量纲累加' },
  { key: 'exec', name: '生产执行', mark: '▥', sourceKey: 'exec', unit: '按单位分组', note: '完成率 = 已验收 ÷ 有效计划；待验收不计入' },
  { key: 'material', name: '物资器材', mark: '◫', sourceKey: 'material', unit: '按单位分组', note: '净领用 = 领出 − 退回' },
  { key: 'vessel', name: '工作船舶', mark: '⛴', sourceKey: 'vessel', unit: '小时（h）', note: '按船名汇总有效作业小时' },
  { key: 'survey', name: '测绘', mark: '◈', sourceKey: 'survey', unit: '成果数（件）', note: '批次 / 测次 / 覆盖范围' }
]

export function themeMeta(key) {
  const t = THEMES.filter(function (x) { return x.key === key })[0] || THEMES[0]
  const src = sourceOf(t.sourceKey)
  return {
    key: t.key, name: t.name, mark: t.mark, note: t.note, unit: t.unit,
    sourceKey: t.sourceKey, sourceName: src.name, version: src.version
  }
}

// ---------------------------------------------------------------- 查询条件
export function defaultQuery() {
  return {
    mode: 'segment',       // segment（航段）/ polygon（地图多边形）
    segId: SEG_A,
    polygon: [],
    period: [fmtDate(dayOffset(-88)), fmtDate(TODAY)],
    cutoff: fmtDateTime(NOW)
  }
}

export function periodText(period) {
  if (!period || !period[0] || !period[1]) return '未选择'
  return period[0] + ' ~ ' + period[1]
}

export function parseLocal(s) {
  if (!s) return NaN
  const t = new Date(String(s).replace(' ', 'T')).getTime()
  return t
}

export function inPeriod(ts, period) {
  if (!period || !period[0] || !period[1]) return true
  const d = fmtDate(ts)
  return d >= period[0] && d <= period[1]
}

export function beforeCutoff(ts, cutoff) {
  const c = parseLocal(cutoff)
  if (!isFinite(c)) return true
  return ts <= c
}

function bboxOf(points) {
  let minLng = 999, maxLng = -999, minLat = 999, maxLat = -999
  ;(points || []).forEach(function (p) {
    if (p[0] < minLng) minLng = p[0]
    if (p[0] > maxLng) maxLng = p[0]
    if (p[1] < minLat) minLat = p[1]
    if (p[1] > maxLat) maxLat = p[1]
  })
  return { minLng: minLng, maxLng: maxLng, minLat: minLat, maxLat: maxLat }
}

function bboxHit(a, b) {
  return !(a.maxLng < b.minLng || a.minLng > b.maxLng || a.maxLat < b.minLat || a.minLat > b.maxLat)
}

// 多边形面积：与地图量算口径一致，按中心纬度的等距圆柱近似（仅供范围摘要）
function polyAreaM2(points) {
  if (!points || points.length < 3) return 0
  let lat0 = 0
  points.forEach(function (p) { lat0 += p[1] })
  lat0 = lat0 / points.length
  const k = Math.cos((lat0 * Math.PI) / 180)
  const xy = points.map(function (p) { return [p[0] * 111320 * k, p[1] * 110570] })
  let s = 0
  for (let i = 0; i < xy.length; i++) {
    const j = (i + 1) % xy.length
    s += xy[i][0] * xy[j][1] - xy[j][0] * xy[i][1]
  }
  return Math.abs(s) / 2
}

// 区域解析：航段直接取一条；多边形按与航段外包范围相交判定覆盖航段
export function resolveRegion(q) {
  if (!q) return { name: '—', summary: '—', segIds: [], segs: [], polygon: [], unauthorized: 0, area: 0, mode: 'segment' }
  if (q.mode === 'polygon') {
    const poly = q.polygon || []
    if (poly.length < 3) {
      return {
        name: '地图多边形', summary: '尚未绘制范围（至少 3 个顶点），请在小地图上绘制后查询',
        segIds: [], segs: [], polygon: poly, unauthorized: 0, area: 0, mode: 'polygon'
      }
    }
    const pb = bboxOf(poly)
    const segs = SEGMENTS.filter(function (s) { return bboxHit(pb, bboxOf(s.geoPath)) })
    const area = polyAreaM2(poly)
    return {
      name: '自绘多边形（覆盖 ' + segs.length + ' 条航段）',
      summary: '自绘范围 ' + poly.length + ' 个顶点 · 外包 ' + fmtArea(area, 'km2') + ' · ' + (segs.length ? segs.map(function (s) { return s.name }).join('、') : '范围内无航段'),
      segIds: segs.map(function (s) { return s.id }),
      segs: segs,
      polygon: poly,
      unauthorized: segs.filter(function (s) { return !s.authorized }).length,
      area: area,
      mode: 'polygon'
    }
  }
  const s = SEGMENT_MAP[q.segId]
  if (!s) return { name: '—', summary: '未选择航段', segIds: [], segs: [], polygon: [], unauthorized: 0, area: 0, mode: 'segment' }
  return {
    name: s.name + '（' + s.code + '）',
    summary: s.kmStart + '~' + s.kmEnd + ' · ' + channelName(s.channelId) + ' · ' + areaName(s.areaId) + ' · ' + s.level + (s.authorized ? ' · 已授权' : ' · 未授权'),
    segIds: [s.id],
    segs: [s],
    polygon: [],
    unauthorized: s.authorized ? 0 : 1,
    area: 0,
    mode: 'segment'
  }
}

// ---------------------------------------------------------------- 尺度：一个指标一条轴
const SCALE_DAYS = [-80, -71, -62, -53, -44, -35, -26, -17, -8]

const SCALE_DEFS = {
  depth: {
    key: 'depth', name: '水深', unit: 'm', digits: 1,
    plan: { 'SG-XH-02': 12.5, 'SG-XY-01': 10.5 },
    actual: {
      'SG-XH-02': [12.6, 12.52, 12.46, 12.38, 12.28, 12.18, 12.08, 11.98, 11.9],
      'SG-XY-01': [10.42, 10.36, 10.31, 10.24, 10.16, 10.08, 10.02, 9.96, 9.9]
    },
    forecast: {
      'SG-XH-02': [12.55, 12.5, 12.44, 12.36, 12.26, 12.16, 12.06, 11.96, 11.88],
      'SG-XY-01': null // 可用预报未发布：页面上要显示「暂无观测 / 未发布」而不是空白
    }
  },
  width: {
    key: 'width', name: '宽度', unit: 'm', digits: 1,
    plan: { 'SG-XH-02': 220, 'SG-XY-01': 180 },
    actual: {
      'SG-XH-02': [218, 217.8, 217.5, 217, 216.5, 216, 215.5, 215, 214.5],
      'SG-XY-01': [178, 177.5, 177, 176.5, 176, 175.5, 175, 174.5, 174]
    },
    forecast: {
      'SG-XH-02': [217.5, 217, 216.6, 216, 215.5, 215, 214.5, 214, 213.5],
      'SG-XY-01': [177, 176.5, 176, 175.5, 175, 174.5, 174, 173.5, 173]
    }
  },
  radius: {
    key: 'radius', name: '弯曲半径', unit: 'm', digits: 0,
    plan: { 'SG-XH-02': 1200, 'SG-XY-01': 900 },
    actual: {
      'SG-XH-02': [1195, 1193, 1192, 1190, 1188, 1186, 1185, 1183, 1182],
      'SG-XY-01': [895, 893, 891, 890, 888, 886, 884, 883, 881]
    },
    forecast: {
      'SG-XH-02': [1190, 1188, 1186, 1184, 1182, 1180, 1178, 1176, 1174],
      'SG-XY-01': [890, 888, 886, 884, 882, 880, 878, 876, 874]
    }
  }
}

export const SCALE_METRICS = ['depth', 'width', 'radius'].map(function (key) {
  const d = SCALE_DEFS[key]
  return { key: key, name: d.name, unit: d.unit, digits: d.digits }
})

function metricDef(key) { return SCALE_DEFS[key] || SCALE_DEFS.depth }

const SCALE_OBS = []
Object.keys(SCALE_DEFS).forEach(function (metric) {
  const def = SCALE_DEFS[metric]
  ;[SEG_A, SEG_B].forEach(function (segId) {
    const seg = SEGMENT_MAP[segId]
    SCALE_DAYS.forEach(function (days, i) {
      const ts = dayOffset(days, 9, 30)
      const fc = def.forecast[segId] ? def.forecast[segId][i] : null
      const actual = def.actual[segId][i]
      const plan = def.plan[segId]
      SCALE_OBS.push({
        id: 'SCL-' + seg.code.replace('SG-', '') + '-' + metric + '-' + (i + 1),
        segId: segId,
        metric: metric,
        metricName: def.name,
        unit: def.unit,
        at: ts,
        date: fmtDate(ts),
        plan: plan,
        actual: actual,
        forecast: fc,
        diff: actual - plan,
        surveyNo: 'MS-' + seg.code.replace('SG-', '') + '-' + fmtDate(ts).replace(/-/g, '').slice(2),
        planVersion: 'PLN-SCL-2026.1',
        version: 'SCL-' + monthKeyOf(ts),
        forecastVersion: fc == null ? '—' : 'FC-' + monthKeyOf(ts),
        forecastStatus: fc == null ? 'noobs' : 'ok',
        validTo: VALID_TO,
        datum: DATUM,
        sourceKey: 'survey'
      })
    })
  })
})

export function scaleRows(segIds, metric, period, cutoff) {
  const order = {}
  ;(segIds || []).forEach(function (id, i) { order[id] = i })
  return SCALE_OBS.filter(function (r) {
    return order[r.segId] !== undefined && r.metric === metric && inPeriod(r.at, period) && beforeCutoff(r.at, cutoff)
  }).sort(function (a, b) {
    return (order[a.segId] - order[b.segId]) || (a.at - b.at)
  })
}

// ---------------------------------------------------------------- 生产计划
let _planRow = 0
function makePlan(segId, specialty, item, qty, unit, days, planNo) {
  const ts = dayOffset(days, 10, 0)
  _planRow++
  return {
    id: 'PLAN-ROW-' + pad2(_planRow),
    planNo: planNo,
    segId: segId,
    specialty: specialty,
    item: item,
    qty: qty,
    unit: unit,
    at: ts,
    date: fmtDate(ts),
    period: monthKeyOf(ts),
    sourceKey: 'plan',
    version: 'PLN-' + monthKeyOf(ts),
    status: 'ok'
  }
}

export const PLAN_ROWS = [
  makePlan(SEG_A, '疏浚', '航道疏浚（维护性）', 120000, 'm³', -70, 'PLN-2026-09-02'),
  makePlan(SEG_A, '疏浚', '航道疏浚（维护性）', 90000, 'm³', -41, 'PLN-2026-10-04'),
  makePlan(SEG_A, '疏浚', '回淤清淤', 60000, 'm³', -9, 'PLN-2026-11-06'),
  makePlan(SEG_A, '疏浚', '航道扫浅', 10, 'km', -41, 'PLN-2026-10-01'),
  makePlan(SEG_A, '航标', '航标巡检', 12, 'km', -41, 'PLN-2026-10-02'),
  makePlan(SEG_A, '测量', '水深测量', 8, 'km', -9, 'PLN-2026-11-05'),
  makePlan(SEG_A, '航标', '灯浮更换', 5, '座', -70, 'PLN-2026-09-03'),
  makePlan(SEG_A, '航标', '灯浮更换', 6, '座', -9, 'PLN-2026-11-07'),
  makePlan(SEG_B, '巡航', '日常巡航', 24, '次', -41, 'PLN-2026-10-08'),
  makePlan(SEG_B, '航标', '航标巡检', 12, 'km', -41, 'PLN-2026-10-09')
]

export function planRows(segIds, period, cutoff) {
  return PLAN_ROWS.filter(function (r) {
    return segIds.indexOf(r.segId) >= 0 && inPeriod(r.at, period) && beforeCutoff(r.at, cutoff)
  }).sort(function (a, b) { return a.at - b.at })
}

// 按量纲分组；每组独立坐标轴，组间不累加（规格 3.2 组件 D / 3.3）
export function planGroups(segIds, period, cutoff) {
  const rows = planRows(segIds, period, cutoff)
  if (!rows.length) return []
  return ['m³', 'km', '座', '次'].filter(function (unit) {
    return rows.some(function (r) { return r.unit === unit })
  }).map(function (unit) {
    const list = rows.filter(function (r) { return r.unit === unit })
    const months = []
    list.forEach(function (r) { if (months.indexOf(r.period) < 0) months.push(r.period) })
    months.sort()
    const items = []
    list.forEach(function (r) {
      if (!items.some(function (x) { return x.name === r.item })) items.push({ name: r.item, specialty: r.specialty })
    })
    items.forEach(function (it) {
      it.data = months.map(function (m) {
        return list.filter(function (r) { return r.period === m && r.item === it.name })
          .reduce(function (s, r) { return s + Number(r.qty) }, 0)
      })
    })
    return { unit: unit, unitLabel: unitLabelOf(unit), rows: list, months: months, items: items, count: list.length }
  })
}

// ---------------------------------------------------------------- 生产执行
function makeExec(o) {
  return Object.assign({
    sourceKey: 'exec',
    version: 'EXE-2026.11',
    status: 'ok'
  }, o)
}

export const EXEC_ROWS = [
  // 必须实现的样例：计划 10 km、验收 6 km → 完成率 60%
  makeExec({
    id: 'EXEC-01',
    planDetailNo: 'PLD-2026-10-011',
    planNo: 'PLN-2026-10-01',
    segId: SEG_A,
    specialty: '疏浚',
    item: '航道扫浅',
    planQty: 10,
    acceptedQty: 6,
    pendingQty: 2,
    unit: 'km',
    workDate: dayOffset(-35, 8, 0),
    workDay: fmtDate(dayOffset(-35)),
    acceptNo: 'YS-2026-11-018',
    confirmedAt: dayOffset(-30, 16, 20),
    note: '计划 10 km、验收 6 km；待验收 2 km 单独列示'
  }),
  makeExec({
    id: 'EXEC-02',
    planDetailNo: 'PLD-2026-10-012',
    planNo: 'PLN-2026-10-04',
    segId: SEG_A,
    specialty: '疏浚',
    item: '航道疏浚',
    planQty: 120000,
    acceptedQty: 98000,
    pendingQty: 12000,
    unit: 'm³',
    workDate: dayOffset(-32, 7, 30),
    workDay: fmtDate(dayOffset(-32)),
    acceptNo: 'YS-2026-11-021',
    confirmedAt: dayOffset(-27, 10, 10),
    note: '按第三方测量方量确认'
  }),
  makeExec({
    id: 'EXEC-03',
    planDetailNo: 'PLD-2026-11-005',
    planNo: 'PLN-2026-11-07',
    segId: SEG_A,
    specialty: '航标',
    item: '灯浮更换',
    planQty: 5,
    acceptedQty: 4,
    pendingQty: 1,
    unit: '座',
    workDate: dayOffset(-20, 9, 0),
    workDay: fmtDate(dayOffset(-20)),
    acceptNo: 'YS-2026-11-030',
    confirmedAt: dayOffset(-18, 15, 40),
    note: '1 座待验收，不计入已验收'
  }),
  makeExec({
    id: 'EXEC-04',
    planDetailNo: 'PLD-2026-10-021',
    planNo: 'PLN-2026-10-09',
    segId: SEG_B,
    specialty: '航标',
    item: '航标巡检',
    planQty: 12,
    acceptedQty: 12,
    pendingQty: 0,
    unit: 'km',
    workDate: dayOffset(-18, 8, 30),
    workDay: fmtDate(dayOffset(-18)),
    acceptNo: 'YS-2026-11-025',
    confirmedAt: dayOffset(-17, 9, 20),
    note: '全额验收'
  }),
  makeExec({
    id: 'EXEC-05',
    planDetailNo: 'PLD-2026-10-031',
    planNo: 'PLN-2026-10-08',
    segId: SEG_B,
    specialty: '巡航',
    item: '日常巡航',
    planQty: 24,
    acceptedQty: 20,
    pendingQty: 2,
    unit: '次',
    workDate: dayOffset(-12, 7, 0),
    workDay: fmtDate(dayOffset(-12)),
    acceptNo: 'YS-2026-11-033',
    confirmedAt: dayOffset(-10, 17, 0),
    note: '2 次待验收'
  }),
  // 分母无有效计划量 → 完成率显示「—」并说明原因
  makeExec({
    id: 'EXEC-06',
    planDetailNo: 'PLD-2026-11-021',
    planNo: '—',
    segId: SEG_A,
    specialty: '测量',
    item: '临时增补测线',
    planQty: 0,
    acceptedQty: 1.2,
    pendingQty: 0,
    unit: 'km',
    workDate: dayOffset(-6, 10, 0),
    workDay: fmtDate(dayOffset(-6)),
    acceptNo: 'YS-2026-11-041',
    confirmedAt: dayOffset(-4, 11, 30),
    noPlanReason: '临时增补测线，未编入有效计划，无有效计划量',
    note: '有验收、无计划：完成率不可计算，验收量也不进入合计分母'
  })
]

export function execRows(segIds, period, cutoff) {
  return EXEC_ROWS.filter(function (r) {
    return segIds.indexOf(r.segId) >= 0 && inPeriod(r.workDate, period) && beforeCutoff(r.workDate, cutoff)
  }).sort(function (a, b) { return b.workDate - a.workDate })
}

function pctText(rate) {
  const v = rate * 100
  if (Math.abs(v - Math.round(v)) < 1e-9) return Math.round(v) + '%'
  return v.toFixed(1) + '%'
}

// 完成率 = 已确认验收量 / 有效计划量；无有效分母 → —（规格 3.3、3.4 第 3 条）
export function completionOf(row) {
  const plan = Number(row && row.planQty)
  const acc = Number(row && row.acceptedQty) || 0
  if (!isFinite(plan) || plan <= 0) {
    return {
      text: '—', rate: null, tone: 'unknown', sym: '?',
      reason: (row && row.noPlanReason) || '无有效计划量，完成率不可计算'
    }
  }
  const rate = acc / plan
  return {
    text: pctText(rate), rate: rate, tone: rate >= 0.8 ? 'ok' : (rate >= 0.5 ? 'warn' : 'bad'),
    sym: rate >= 0.8 ? '●' : (rate >= 0.5 ? '◐' : '!'), reason: ''
  }
}

// 组内合计：只把有有效计划量的记录计入分子/分母，待验收量单列
export function execTotals(rows) {
  const list = rows || []
  let plan = 0, accepted = 0, pending = 0, unplannedAccepted = 0, plannedCount = 0
  list.forEach(function (r) {
    const p = Number(r.planQty)
    const a = Number(r.acceptedQty) || 0
    const pd = Number(r.pendingQty) || 0
    if (isFinite(p) && p > 0) {
      plan += p
      accepted += a
      pending += pd
      plannedCount++
    } else {
      unplannedAccepted += a
    }
  })
  const rate = plan > 0 ? accepted / plan : null
  return {
    count: list.length,
    plannedCount: plannedCount,
    unplannedCount: list.length - plannedCount,
    plan: plan,
    accepted: accepted,
    pending: pending,
    unplannedAccepted: unplannedAccepted,
    rate: rate,
    rateText: rate == null ? '—' : pctText(rate),
    tone: rate == null ? 'unknown' : (rate >= 0.8 ? 'ok' : (rate >= 0.5 ? 'warn' : 'bad')),
    sym: rate == null ? '?' : (rate >= 0.8 ? '●' : (rate >= 0.5 ? '◐' : '!')),
    reason: rate == null ? '无有效计划量' : ''
  }
}

export function execGroups(segIds, period, cutoff) {
  const rows = execRows(segIds, period, cutoff)
  if (!rows.length) return []
  return ['m³', 'km', '座', '次'].filter(function (unit) {
    return rows.some(function (r) { return r.unit === unit })
  }).map(function (unit) {
    const list = rows.filter(function (r) { return r.unit === unit })
    const items = []
    list.forEach(function (r) {
      let it = items.filter(function (x) { return x.name === r.item })[0]
      if (!it) {
        it = { name: r.item, specialty: r.specialty, rows: [], plan: 0, accepted: 0, pending: 0 }
        items.push(it)
      }
      it.rows.push(r)
      it.plan += Number(r.planQty) || 0
      it.accepted += Number(r.acceptedQty) || 0
      it.pending += Number(r.pendingQty) || 0
    })
    return { unit: unit, unitLabel: unitLabelOf(unit), rows: list, items: items, totals: execTotals(list) }
  })
}

// ---------------------------------------------------------------- 物资器材
// 油料子库演示为「资料未接入」，始终返回一个不可用分组占位（规格 3.2 组件 J）
export const MATERIAL_UNITS = [
  { unit: 'm³', label: '体积', connected: true },
  { unit: '件', label: '件数', connected: true },
  { unit: 'kg', label: '质量', connected: true },
  {
    unit: 'L', label: '容积', connected: false,
    note: '物资系统油料子库尚未接入本平台，本期领出 / 退回数量与凭证号不可用；恢复接入后随查询自动出现。'
  }
]

let _matRow = 0
function makeMat(segId, category, matNo, spec, unit, outQty, returnQty, days, voucherNo) {
  const ts = dayOffset(days, 11, 0)
  _matRow++
  return {
    id: 'MAT-ROW-' + pad2(_matRow),
    segId: segId,
    category: category,
    matNo: matNo,
    spec: spec,
    unit: unit,
    outQty: outQty,
    returnQty: returnQty,
    voucherNo: voucherNo,
    at: ts,
    date: fmtDate(ts),
    sourceKey: 'material',
    version: 'MAT-' + monthKeyOf(ts),
    status: 'ok'
  }
}

export const MATERIAL_ROWS = [
  makeMat(SEG_A, '疏浚砂', 'M-DS-012', '中粗砂 0.5~1.0 mm', 'm³', 1200, 80, -42, 'MC-2026-10-021'),
  makeMat(SEG_A, '块石', 'M-ST-008', '100~300 mm 抛石', 'm³', 600, 20, -25, 'MC-2026-11-006'),
  makeMat(SEG_A, '灯浮', 'M-BF-003', 'Φ2.4 m 钢制灯浮', '件', 12, 2, -50, 'MC-2026-10-033'),
  makeMat(SEG_A, '防腐涂料', 'M-PT-021', '环氧富锌底漆', 'kg', 320, 15, -16, 'MC-2026-11-019'),
  makeMat(SEG_B, '蓄电池', 'M-BT-011', '12V / 200Ah', '件', 8, 1, -18, 'MC-2026-11-014')
]

export function netQty(r) {
  return (Number(r && r.outQty) || 0) - (Number(r && r.returnQty) || 0)
}

export function materialGroups(segIds, period, cutoff) {
  const rows = MATERIAL_ROWS.filter(function (r) {
    return segIds.indexOf(r.segId) >= 0 && inPeriod(r.at, period) && beforeCutoff(r.at, cutoff)
  })
  return MATERIAL_UNITS.map(function (u) {
    const list = rows.filter(function (r) { return r.unit === u.unit })
      .map(function (r) { return Object.assign({}, r, { net: netQty(r) }) })
    const categories = []
    list.forEach(function (r) { if (categories.indexOf(r.category) < 0) categories.push(r.category) })
    const out = categories.map(function (c) {
      return list.filter(function (r) { return r.category === c }).reduce(function (s, r) { return s + Number(r.outQty) }, 0)
    })
    const ret = categories.map(function (c) {
      return list.filter(function (r) { return r.category === c }).reduce(function (s, r) { return s + Number(r.returnQty) }, 0)
    })
    const totalOut = out.reduce(function (s, v) { return s + v }, 0)
    const totalReturn = ret.reduce(function (s, v) { return s + v }, 0)
    return {
      unit: u.unit, label: u.label,
      connected: u.connected !== false,
      note: u.note || '',
      rows: list, categories: categories, out: out, ret: ret,
      totalOut: totalOut, totalReturn: totalReturn, net: totalOut - totalReturn,
      count: list.length
    }
  }).filter(function (g) { return g.connected ? g.rows.length > 0 : true })
}

// ---------------------------------------------------------------- 工作船舶
let _shiftRow = 0
function makeShift(vessel, segId, shiftName, task, days, startH, hours, recordNo) {
  const start = dayOffset(days, startH, 0)
  _shiftRow++
  return {
    id: 'SHIFT-' + pad2(_shiftRow),
    vessel: vessel,
    segId: segId,
    shiftName: shiftName,
    task: task,
    start: start,
    end: start + hours * HOUR,
    hours: hours,
    date: fmtDate(start),
    recordNo: recordNo,
    status: 'ok',
    sourceKey: 'vessel',
    version: 'VES-2026.12'
  }
}

export const VESSEL_SHIFTS = [
  makeShift('海巡 1101', SEG_A, '白班', '航道扫浅', -30, 7, 7.5, 'VES-2026-11-001'),
  makeShift('海巡 1101', SEG_A, '夜班', '航道巡航', -16, 19, 6.5, 'VES-2026-11-014'),
  makeShift('海巡 1101', SEG_A, '白班', '应急处置', -4, 8, 8, 'VES-2026-11-039'),
  makeShift('疏浚 8 号', SEG_A, '白班', '航道疏浚', -34, 6, 10, 'VES-2026-11-003'),
  makeShift('疏浚 8 号', SEG_A, '夜班', '航道疏浚', -21, 18, 9.5, 'VES-2026-11-019'),
  makeShift('疏浚 8 号', SEG_A, '白班', '回淤清淤', -8, 6, 11, 'VES-2026-11-031'),
  makeShift('海测 02', SEG_A, '白班', '多波束扫测', -12, 8, 6, 'VES-2026-11-026'),
  makeShift('海测 02', SEG_A, '夜班', '侧扫核查', -6, 20, 5.5, 'VES-2026-11-035'),
  makeShift('航标 03', SEG_B, '白班', '灯浮巡检', -45, 7, 7, 'VES-2026-10-022'),
  makeShift('航标 03', SEG_B, '白班', '灯浮更换', -40, 7, 7, 'VES-2026-10-030')
]

export function vesselSummary(segIds, period, cutoff) {
  const map = {}
  VESSEL_SHIFTS.filter(function (s) {
    return segIds.indexOf(s.segId) >= 0 && inPeriod(s.start, period) && beforeCutoff(s.start, cutoff)
  }).forEach(function (s) {
    if (!map[s.vessel]) {
      map[s.vessel] = {
        vessel: s.vessel, hours: 0, shiftCount: 0,
        segIds: [], segNames: [], tasks: [], lastAt: 0, status: 'ok'
      }
    }
    const v = map[s.vessel]
    v.hours += Number(s.hours) || 0
    v.shiftCount++
    if (v.segIds.indexOf(s.segId) < 0) {
      v.segIds.push(s.segId)
      v.segNames.push(SEGMENT_MAP[s.segId] ? SEGMENT_MAP[s.segId].name : s.segId)
    }
    if (v.tasks.indexOf(s.task) < 0) v.tasks.push(s.task)
    if (s.start > v.lastAt) v.lastAt = s.start
  })
  return Object.keys(map).map(function (k) {
    const v = map[k]
    // 超过 10 天没有新班次 → 数据过期（文字 + 符号双编码，不只靠颜色）
    v.status = (NOW - v.lastAt) > 10 * DAY ? 'stale' : 'ok'
    return v
  }).sort(function (a, b) { return b.hours - a.hours })
}

export function shiftsOfVessel(vessel, segIds, period, cutoff) {
  return VESSEL_SHIFTS.filter(function (s) {
    return s.vessel === vessel && segIds.indexOf(s.segId) >= 0 && inPeriod(s.start, period) && beforeCutoff(s.start, cutoff)
  }).sort(function (a, b) { return b.start - a.start })
}

// ---------------------------------------------------------------- 测绘成果
function offsetPath(path, d) {
  if (!path || path.length < 2) return []
  const left = [], right = []
  for (let i = 0; i < path.length; i++) {
    const p = path[i]
    const prev = path[Math.max(0, i - 1)]
    const next = path[Math.min(path.length - 1, i + 1)]
    let dx = next[0] - prev[0]
    let dy = next[1] - prev[1]
    const len = Math.sqrt(dx * dx + dy * dy) || 1
    const nx = -dy / len
    const ny = dx / len
    left.push([p[0] + nx * d, p[1] + ny * d])
    right.push([p[0] - nx * d, p[1] - ny * d])
  }
  return left.concat(right.reverse())
}

function coverageOf(segId, d) {
  const s = SEGMENT_MAP[segId]
  if (!s) return []
  return offsetPath(s.geoPath, d || 0.0012)
}

function centerOf(points) {
  if (!points || !points.length) return [110.3, 20.0]
  let lng = 0, lat = 0
  points.forEach(function (p) { lng += p[0]; lat += p[1] })
  return [lng / points.length, lat / points.length]
}

let _srRow = 0
function makeResult(batchNo, segId, type, days, hh, mm, version, status) {
  const ts = dayOffset(days, hh, mm)
  _srRow++
  return {
    id: 'SR-' + pad2(_srRow),
    resultNo: 'SR-' + monthKeyOf(ts).replace('-', '') + '-' + pad2(_srRow),
    batchNo: batchNo,
    segId: segId,
    segIds: [segId],
    type: type,
    at: ts,
    timeText: fmtDateTime(ts),
    coverage: coverageOf(segId, 0.0011 + (_srRow % 3) * 0.00015),
    version: version,
    status: status || 'final',
    sourceKey: 'survey'
  }
}

export const SURVEY_BATCHES = [
  {
    batchNo: 'SV-2026-09', name: '9 月单波束扫测', type: '单波束',
    at: dayOffset(-72, 8, 0), date: fmtDate(dayOffset(-72)),
    version: 'SUR-2026.09', standard: 'IHO S-44 1b', sourceKey: 'survey',
    results: [
      makeResult('SV-2026-09', SEG_A, '单波束', -72, 9, 10, 'SUR-2026.09', 'final'),
      makeResult('SV-2026-09', SEG_B, '单波束', -71, 9, 40, 'SUR-2026.09', 'final')
    ]
  },
  {
    batchNo: 'SV-2026-11', name: '11 月多波束扫测', type: '多波束',
    at: dayOffset(-34, 8, 0), date: fmtDate(dayOffset(-34)),
    version: 'SUR-2026.11', standard: 'IHO S-44 1a', sourceKey: 'survey',
    results: [
      makeResult('SV-2026-11', SEG_A, '多波束', -34, 9, 20, 'SUR-2026.11', 'final'),
      makeResult('SV-2026-11', SEG_B, '多波束', -33, 10, 0, 'SUR-2026.11', 'final'),
      makeResult('SV-2026-11', SEG_A, '多波束', -31, 14, 30, 'SUR-2026.11', 'final')
    ]
  },
  {
    batchNo: 'SV-2026-12', name: '12 月侧扫核查', type: '侧扫声呐',
    at: dayOffset(-6, 9, 0), date: fmtDate(dayOffset(-6)),
    version: 'SUR-2026.12', standard: 'IHO S-44 2', sourceKey: 'survey',
    results: [
      makeResult('SV-2026-12', SEG_A, '侧扫声呐', -6, 9, 30, 'SUR-2026.12', 'draft')
    ]
  }
]

export function surveysOf(segIds, period, cutoff) {
  const batches = []
  const results = []
  SURVEY_BATCHES.forEach(function (b) {
    const rs = b.results.filter(function (r) {
      return r.segIds.some(function (id) { return segIds.indexOf(id) >= 0 }) &&
        inPeriod(r.at, period) && beforeCutoff(r.at, cutoff)
    })
    if (!rs.length) return
    batches.push(Object.assign({}, b, { results: rs, count: rs.length }))
    rs.forEach(function (r) { results.push(r) })
  })
  return { batches: batches, results: results }
}

export function surveyPolygon(result) {
  if (!result) return null
  return {
    id: 'COVER-' + result.id,
    name: result.resultNo + ' 覆盖范围',
    path: result.coverage,
    color: '#e6a20b',
    weight: 3,
    dash: null,
    fillOpacity: 0.16,
    label: result.resultNo + ' · ' + result.type + ' · ' + result.version
  }
}

// ---------------------------------------------------------------- 地图辅助
function pointAt(segId, t) {
  const s = SEGMENT_MAP[segId]
  if (!s || !s.geoPath || !s.geoPath.length) return [110.3, 20.0]
  const path = s.geoPath
  if (path.length === 1) return path[0].slice()
  const x = Math.max(0, Math.min(1, t)) * (path.length - 1)
  const i = Math.min(path.length - 2, Math.floor(x))
  const f = x - i
  return [
    path[i][0] + (path[i + 1][0] - path[i][0]) * f,
    path[i][1] + (path[i + 1][1] - path[i][1]) * f
  ]
}

export function regionLines(segIds, currentSegId) {
  const ids = segIds || []
  return SEGMENTS.map(function (s) {
    const hit = ids.indexOf(s.id) >= 0
    const cur = s.id === currentSegId
    let color = '#a9b6c6'
    let weight = 1.5
    if (hit) {
      color = cur ? '#006fff' : '#019c6c'
      weight = cur ? 5 : 3
    } else if (!s.authorized) {
      color = '#e04a4a'
      weight = 1.5
    }
    return {
      id: s.id,
      name: s.name,
      kind: 'segment',
      path: s.geoPath,
      color: color,
      weight: weight,
      dash: s.authorized ? null : '6 4',
      label: s.name + '（' + s.code + '）' + (s.authorized ? '' : ' · 未授权')
    }
  })
}

export function regionBounds(segIds) {
  const ids = (segIds && segIds.length) ? segIds : [SEG_A]
  const list = ids.map(function (id) { return SEGMENT_MAP[id] }).filter(Boolean)
  if (!list.length) return [[19.95, 110.25], [20.08, 110.35]]
  const ps = []
  list.forEach(function (s) { (s.geoPath || []).forEach(function (p) { ps.push(p) }) })
  const b = bboxOf(ps)
  const pad = 0.006
  return [[b.minLat - pad, b.minLng - pad], [b.maxLat + pad, b.maxLng + pad]]
}

export function vesselFeatures(summaries) {
  return (summaries || []).map(function (v, i) {
    const segId = v.segIds[0] || SEG_A
    const p = pointAt(segId, 0.3 + (i % 4) * 0.14)
    return {
      id: 'VES-' + i,
      name: v.vessel,
      code: v.vessel,
      kind: 'vessel',
      typeText: '工作船舶',
      segId: segId,
      lng: p[0],
      lat: p[1],
      status: v.status,
      shape: 'circle',
      color: v.status === 'stale' ? '#e6a20b' : '#0d6b4c',
      label: v.vessel,
      fields: [
        { k: '有效作业小时', v: v.hours.toFixed(1) + ' h' },
        { k: '班次', v: v.shiftCount + ' 班' },
        { k: '最近作业', v: fmtDateTime(v.lastAt) }
      ]
    }
  })
}

export function surveyFeatures(results) {
  return (results || []).map(function (r) {
    const c = centerOf(r.coverage)
    return {
      id: 'SF-' + r.id,
      name: r.resultNo,
      code: r.resultNo,
      kind: 'survey',
      typeText: r.type,
      segId: r.segId,
      lng: c[0],
      lat: c[1],
      status: r.status === 'final' ? 'ok' : 'pending',
      shape: 'square',
      color: '#4b89ff',
      label: r.type
    }
  })
}

// ---------------------------------------------------------------- 跨区待分摊
// 洋浦港两段未授权：记录仅空间相交、无已确认分配量，整单不默认计入任何区域（规格 3.3）
export const CROSS_REGION = [
  {
    id: 'CR-01', no: 'EX-2026-11-091', kind: '生产执行', title: '洋浦港深水航道扫浅',
    segId: 'SG-YP-01', qty: 3.6, unit: 'km', at: dayOffset(-14, 15, 0),
    qtyText: '3.6 km',
    reason: '仅空间相交，无已确认分配量；不得整单计入当前区域',
    sourceKey: 'exec', version: 'EXE-2026.11'
  },
  {
    id: 'CR-02', no: 'MC-2026-11-044', kind: '物资器材', title: '洋浦港疏浚段块石领用',
    segId: 'SG-YP-02', qty: 220, unit: 'm³', at: dayOffset(-9, 10, 30),
    qtyText: '220 m³',
    reason: '领用单跨洋浦港两段，未确认分摊比例；暂列待分摊',
    sourceKey: 'material', version: 'MAT-2026.11'
  }
]

// ---------------------------------------------------------------- 数量与导出
export function qtyText(v, unit) {
  if (v === null || v === undefined || v === '') return '—'
  const n = Number(v)
  if (!isFinite(n)) return '—'
  const fixed = Number.isInteger(n) ? 0 : 1
  return n.toLocaleString('en-US', { maximumFractionDigits: fixed, minimumFractionDigits: 0 }) + (unit ? ' ' + unit : '')
}

export function signedQty(v, unit) {
  if (v === null || v === undefined || v === '') return '—'
  const n = Number(v)
  if (!isFinite(n)) return '—'
  const sign = n > 0 ? '+' : (n < 0 ? '−' : '')
  return sign + qtyText(Math.abs(n), unit)
}

// 导出随附口径：主题 / 范围 / 时间 / 坐标基准 / 单位 / 来源版本 / 异常数量（规格 3.4 第 5 条）
export function exportRows(ctx) {
  const c = ctx || {}
  const region = c.region || {}
  const segs = region.segs || []
  const geometry = (region.polygon && region.polygon.length)
    ? ('自绘多边形 ' + region.polygon.length + ' 个顶点，外包 ' + fmtArea(region.area || 0, 'km2'))
    : ('航段 ' + (segs.length ? segs.map(function (s) { return s.code + ' ' + s.kmStart + '~' + s.kmEnd }).join('、') : '—'))
  return [
    { k: '导出内容', v: c.allThemes ? '六个主题（尺度 / 生产计划 / 生产执行 / 物资器材 / 工作船舶 / 测绘）' : ('当前主题：' + (c.themeName || '—')) },
    { k: '区域名称', v: region.name || '—' },
    { k: '范围摘要', v: region.summary || '—' },
    { k: '区域几何', v: geometry },
    { k: '统计期间', v: periodText(c.period) },
    { k: '截止时点', v: c.cutoff || '—' },
    { k: '快照时刻', v: c.queriedAt || '—' },
    { k: '坐标基准', v: DATUM + '；电子航道图 ' + ECDIS_VERSION },
    { k: '单位口径', v: '按主题与量纲分组展示：m³ / km / 座 / 次 / 件 / kg / h 不互相累加' },
    { k: '来源版本', v: '尺度 ' + sourceOf('survey').version + '；计划 ' + sourceOf('plan').version + '；执行 ' + sourceOf('exec').version + '；物资 ' + sourceOf('material').version + '；船舶 ' + sourceOf('vessel').version },
    { k: '异常数量说明', v: '资料未接入 1 组（物资·油料）；跨区待分摊 ' + CROSS_REGION.length + ' 笔；未授权航段 ' + unauthorizedSegments().length + ' 段' }
  ]
}

// 区域默认覆盖两条演示航段（多边形模式首屏示例时使用）
export const REGION_DEFAULT_SEGS = REGION_SEGS.slice()
