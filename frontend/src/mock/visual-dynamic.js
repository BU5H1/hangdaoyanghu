// 需求来源：《需求规格说明书 11.28，29》5.2.2.1.2 航道动态信息综合展示
// 页面依据：桌面《5.2.2.1_页面设计规格说明.md》二、页面2（2.1 布局 / 2.2 组件 A–G / 2.3 数据状态口径 / 2.4 交互规则）
// 为什么先用本地数据：后端 /visual/dynamic 接口（规格 4.3）尚未定义。本文件先把四类监测对象、
// 「采集时刻 + 有效版本」的当前记录选择、迟到样本、过期 / 连接异常 / 暂无观测口径、趋势与位置序列、
// 导出随附口径用演示数据跑通；接口就绪后整体替换本文件导出即可，视图只取字典、对象与规则函数，
// 不在模板里硬编码业务值。

import {
  SEGMENTS, SEGMENT_MAP, segmentName, channelName,
  statusOf, sourceOf, DATUM, at, fmtDateTimeSec, fmtTime, num
} from './visual-common'

const HOUR = 3600000
const MIN = 60000

function pad2(n) { return n < 10 ? '0' + n : '' + n }
export function fmtClock(ts) {
  if (ts === null || ts === undefined || ts === '') return '—'
  const d = new Date(ts)
  return pad2(d.getHours()) + ':' + pad2(d.getMinutes()) + ':' + pad2(d.getSeconds())
}
function ts(h, m, s) { return at(h, m) + (s || 0) * 1000 }

// ---------------------------------------------------------------- 时间基准
// 演示快照固定：最近一次成功刷新 10:08:32（迟到样本的接收时刻），状态判定基准 10:09:00。
// 页面「手动 / 自动刷新」只推进显示时刻，不改变业务快照（演示环境没有新样本）。
export const SNAPSHOT_AT = ts(10, 9, 0)
export const REFRESH_AT = ts(10, 8, 32)
export const SNAPSHOT_NOTE = '数据快照固定于 ' + fmtClock(REFRESH_AT) + '；状态按 ' + fmtClock(SNAPSHOT_AT) + ' 判定'

// 有效时限按来源约定（规格 2.3：区分当前 / 过期 / 无观测 / 连接异常）
export const TTL_MIN = { beacon: 10, hydro: 10, meteo: 15, vessel: 5 }
export const TTL_NOTE = '有效时限：航标 10 分钟 / 水文 10 分钟 / 气象 15 分钟 / 工作船定位 5 分钟'

// ---------------------------------------------------------------- 主题字典
export const TOPICS = [
  { key: 'beacon', label: '航标', unit: '个', color: '#006fff', shape: 'dot' },
  { key: 'hydro', label: '水文站', unit: '个', color: '#d9930b', shape: 'triangle' },
  { key: 'meteo', label: '气象站', unit: '个', color: '#0f8b8d', shape: 'diamond' },
  { key: 'vessel', label: '工作船', unit: '艘', color: '#0d6b4c', shape: 'square' }
]
export function topicOf(key) {
  return TOPICS.filter(function (t) { return t.key === key })[0] || null
}
export function topicLabel(key) {
  const t = topicOf(key)
  return t ? t.label : '全部'
}

// 四张主题卡：total 为全量接入口径，shown 为本页按航段加载的演示对象数；
// 过期 / 连接异常 / 暂无观测 / 待核实分别计数，不互相混算（规格 2.2 组件 C）。
export const CARD_STATS = [
  {
    topic: 'beacon', label: '有效航标监测对象数', unit: '个', total: 128, shown: 12,
    stale: 3, offline: 0, noobs: 0, pending: 1,
    scope: '全量接入 128 个；当前航段加载 12 个演示对象'
  },
  {
    topic: 'hydro', label: '水文站', unit: '个', total: 12, shown: 6,
    stale: 1, offline: 0, noobs: 1, pending: 0,
    scope: '全量接入 12 个；当前航段加载 6 个演示对象'
  },
  {
    topic: 'meteo', label: '气象站', unit: '个', total: 9, shown: 4,
    stale: 0, offline: 1, noobs: 0, pending: 1,
    scope: '全量接入 9 个；当前航段加载 4 个演示对象'
  },
  {
    topic: 'vessel', label: '工作船', unit: '艘', total: 16, shown: 6,
    stale: 2, offline: 0, noobs: 0, pending: 0,
    scope: '全量接入 16 艘；当前航段加载 6 艘演示船舶'
  }
]

export const SEG_OPTIONS = [{ value: 'ALL', label: '全部授权航段' }].concat(
  SEGMENTS.filter(function (s) { return s.authorized }).map(function (s) {
    return { value: s.id, label: s.name + '（' + s.code + '）' }
  })
)

export const STATE_FILTERS = [
  { value: 'all', label: '全部状态' },
  { value: 'ok', label: '当前' },
  { value: 'stale', label: '数据过期' },
  { value: 'noobs', label: '暂无观测' },
  { value: 'offline', label: '连接异常' }
]

// ---------------------------------------------------------------- 状态规则
// 当前记录按「采集时刻 + 有效版本」选择，不按接收先后（规格 2.3）。
export function dedupeSamples(records) {
  const seen = {}
  return (records || []).filter(function (r) {
    const key = (r.sourceId || '') + '@' + r.collectAt + '#' + r.version
    if (seen[key]) return false
    seen[key] = true
    return true
  })
}
export function selectCurrent(records) {
  const list = records || []
  if (!list.length) return null
  return list.slice().sort(function (a, b) {
    if (b.collectAt !== a.collectAt) return b.collectAt - a.collectAt
    return (b.version || 0) - (a.version || 0)
  })[0]
}

// 数据状态：暂无观测 > 连接异常 > 待核实 > 过期 > 当前。
// 待核实单独标记，不并入过期数；连接异常表示来源链路中断，与单对象无观测分开表达。
export function dataState(obj, baseAt) {
  if (!obj) return 'unknown'
  if (obj.everObserved === false) return 'noobs'
  if (obj.linkDown) return 'offline'
  if (obj.quality === '待核实' || obj.quality === '来源冲突') return 'pending'
  if (!obj.current || !obj.current.collectAt) return 'unknown'
  const base = baseAt || SNAPSHOT_AT
  const ttl = (TTL_MIN[obj.topic] || 10) * MIN
  return base - obj.current.collectAt > ttl ? 'stale' : 'ok'
}
export function needsReview(obj) {
  return !!(obj && obj.quality && obj.quality !== '已核验')
}

// ---------------------------------------------------------------- 航标双轨状态时间带
const BAND_START = SNAPSHOT_AT - 24 * HOUR

function mkBand(idx, state, lastAt) {
  const start = BAND_START
  const A = start + (3 + (idx % 4)) * HOUR
  const B = A + (20 + (idx % 3) * 15) * MIN
  const segs = []
  segs.push({ from: start, to: A, biz: 'ok', bizText: '正常', comm: 'ok', commText: '在线' })
  segs.push({
    from: A, to: B, biz: 'warn', bizText: '告警', comm: 'ok', commText: '在线',
    note: '灯光异常告警 ' + fmtTime(A) + '–' + fmtTime(B) + '，已恢复'
  })
  if (state === 'stale' && lastAt) {
    segs.push({ from: B, to: lastAt, biz: 'ok', bizText: '正常', comm: 'ok', commText: '在线' })
    segs.push({
      from: lastAt, to: SNAPSHOT_AT, biz: 'unknown', bizText: '未知', comm: 'bad', commText: '中断',
      note: fmtTime(lastAt) + ' 后通信中断，业务状态未知，保留最后有效值'
    })
    return segs
  }
  if (state === 'pending') {
    const C = SNAPSHOT_AT - 2 * HOUR
    segs.push({ from: B, to: C, biz: 'ok', bizText: '正常', comm: 'ok', commText: '在线' })
    segs.push({
      from: C, to: SNAPSHOT_AT, biz: 'warn', bizText: '待核实', comm: 'ok', commText: '在线',
      note: '业务状态来源冲突，' + fmtTime(C) + ' 起待核实'
    })
    return segs
  }
  if (idx % 3 === 0) {
    const D = B + 3 * HOUR
    const E = D + 8 * MIN
    segs.push({ from: B, to: D, biz: 'ok', bizText: '正常', comm: 'ok', commText: '在线' })
    segs.push({
      from: D, to: E, biz: 'ok', bizText: '正常', comm: 'bad', commText: '瞬断',
      note: '通信瞬断 ' + fmtTime(D) + '–' + fmtTime(E) + '，已恢复'
    })
    segs.push({ from: E, to: SNAPSHOT_AT, biz: 'ok', bizText: '正常', comm: 'ok', commText: '在线' })
    return segs
  }
  segs.push({ from: B, to: SNAPSHOT_AT, biz: 'ok', bizText: '正常', comm: 'ok', commText: '在线' })
  return segs
}

export function beaconBand(obj) {
  if (!obj || !obj.band) return null
  return {
    start: BAND_START,
    end: SNAPSHOT_AT,
    rows: [
      {
        key: 'biz', label: '业务状态',
        segments: obj.band.map(function (s) {
          return { from: s.from, to: s.to, code: s.biz, text: s.bizText, note: s.note }
        })
      },
      {
        key: 'comm', label: '通信状态',
        segments: obj.band.map(function (s) {
          return { from: s.from, to: s.to, code: s.comm, text: s.commText, note: s.note }
        })
      }
    ]
  }
}
export function bandNotes(obj) {
  return (obj && obj.band ? obj.band : []).filter(function (s) { return !!s.note }).map(function (s) {
    return { time: fmtTime(s.from) + '–' + fmtTime(s.to), note: s.note }
  })
}

// ---------------------------------------------------------------- 趋势序列生成
function hydroSeries(seed, endH) {
  const tide = []
  const flow = []
  for (let i = 23; i >= 0; i--) {
    const t = at(endH, 0) - i * HOUR
    tide.push({
      t: t, v: Number((1.85 + 0.55 * Math.sin((i / 12) * Math.PI * 2 + seed)).toFixed(2)),
      receivedAt: t + 40000, quality: '已核验', sourceKey: 'station'
    })
    flow.push({
      t: t, v: Number((0.55 + 0.25 * Math.sin((i / 8) * Math.PI * 2 + seed)).toFixed(2)),
      receivedAt: t + 40000, quality: '已核验', sourceKey: 'station'
    })
  }
  return { tide: tide, flow: flow }
}
function meteoSeries(seed) {
  const wind = []
  const vis = []
  for (let i = 23; i >= 0; i--) {
    const t = at(9, 0) - i * HOUR
    wind.push({
      t: t, v: Number((5.6 + 1.4 * Math.sin((i / 9) * Math.PI * 2 + seed)).toFixed(1)),
      receivedAt: t + 22000, quality: '已核验', sourceKey: 'station'
    })
    vis.push({
      t: t, v: Number((8.2 + 1.3 * Math.cos((i / 11) * Math.PI * 2 + seed)).toFixed(1)),
      receivedAt: t + 22000, quality: '已核验', sourceKey: 'station'
    })
  }
  return { wind: wind, vis: vis }
}
function sogSeries(seed) {
  const out = []
  for (let i = 23; i >= 0; i--) {
    const t = at(9, 0) - i * HOUR
    out.push({
      t: t, v: Number((4.2 + 1.8 * Math.sin((i / 7) * Math.PI * 2 + seed)).toFixed(1)),
      receivedAt: t + 30000, quality: '已核验', sourceKey: 'vessel'
    })
  }
  return out
}

// ---------------------------------------------------------------- 对象构造
function beaconObj(id, name, segId, lng, lat, current, opt) {
  const o = {
    id: id, code: id, topic: 'beacon', name: name, segId: segId, lng: lng, lat: lat,
    shape: 'dot', color: '#006fff', sourceKey: 'beacon',
    quality: (opt && opt.quality) || '已核验',
    current: {
      light: current.light,
      bizText: current.bizText,
      bizCode: current.bizCode || 'ok',
      commText: current.commText,
      commCode: current.commCode || 'ok',
      collectAt: current.collectAt,
      receivedAt: current.receivedAt || (current.collectAt + 9000),
      version: (opt && opt.version) || 8,
      quality: (opt && opt.quality) || '已核验'
    }
  }
  o.band = mkBand((opt && opt.idx) || 0, dataState(o), o.current.collectAt)
  return o
}

function hydroObj(id, name, segId, lng, lat, current, opt) {
  const o = {
    id: id, code: id, topic: 'hydro', name: name, segId: segId, lng: lng, lat: lat,
    shape: 'triangle', color: '#d9930b', sourceKey: 'station',
    quality: (opt && opt.quality) || '已核验',
    current: current ? {
      tide: current.tide,
      flow: current.flow,
      collectAt: current.collectAt,
      receivedAt: current.receivedAt || (current.collectAt + 8000),
      version: (opt && opt.version) || 5,
      quality: (opt && opt.quality) || '已核验'
    } : null,
    everObserved: !(opt && opt.noobs)
  }
  if (opt && opt.noobs) {
    o.series = { tide: [], flow: [] }
  } else {
    o.series = hydroSeries((opt && opt.seed) || 0, (opt && opt.endH) || 10)
  }
  return o
}

function meteoObj(id, name, segId, lng, lat, current, opt) {
  const o = {
    id: id, code: id, topic: 'meteo', name: name, segId: segId, lng: lng, lat: lat,
    shape: 'diamond', color: '#0f8b8d', sourceKey: 'station',
    quality: (opt && opt.quality) || '已核验',
    linkDown: !!(opt && opt.linkDown),
    linkDownAt: (opt && opt.linkDownAt) || null,
    lastValid: (opt && opt.lastValid) || null,
    current: current ? {
      wind: current.wind,
      dirDeg: current.dirDeg,
      dirText: current.dirText,
      vis: current.vis,
      temp: current.temp,
      humidity: current.humidity,
      pressure: current.pressure,
      collectAt: current.collectAt,
      receivedAt: current.receivedAt || (current.collectAt + 8000),
      version: (opt && opt.version) || 6,
      quality: (opt && opt.quality) || '已核验'
    } : null,
    series: meteoSeries((opt && opt.seed) || 0)
  }
  return o
}

function trackRun(endAt, n, stepMin, lng1, lat1, lng2, lat2, src, baseSog) {
  const pts = []
  const startAt = endAt - (n - 1) * stepMin * MIN
  for (let i = 0; i < n; i++) {
    const f = n === 1 ? 0 : i / (n - 1)
    pts.push({
      t: startAt + i * stepMin * MIN,
      lng: Number((lng1 + (lng2 - lng1) * f).toFixed(5)),
      lat: Number((lat1 + (lat2 - lat1) * f).toFixed(5)),
      sog: Number((baseSog + 0.5 * Math.sin(i * 1.4)).toFixed(1)),
      cog: 148,
      source: src,
      quality: '已核验'
    })
  }
  return pts
}
function mkTrack(segments, opt) {
  return {
    segments: segments,
    gapNote: (opt && opt.gapNote) || '',
    note: (opt && opt.note) || ''
  }
}
function vesselObj(id, name, segId, lng, lat, current, track, opt) {
  return {
    id: id, code: id, topic: 'vessel', name: name, segId: segId, lng: lng, lat: lat,
    shape: 'square', color: '#0d6b4c', sourceKey: 'vessel',
    quality: (opt && opt.quality) || '已核验',
    current: {
      bizStatus: current.bizStatus,
      task: current.task,
      bizAt: current.bizAt,
      sog: current.sog,
      cog: current.cog,
      posSource: current.posSource,
      collectAt: current.collectAt,
      receivedAt: current.receivedAt || (current.collectAt + 12000),
      version: (opt && opt.version) || 9,
      quality: (opt && opt.quality) || '已核验'
    },
    series: { sog: sogSeries((opt && opt.seed) || 0) },
    track: track
  }
}

// ---------------------------------------------------------------- 演示对象：航标 12 条（3 条过期、1 条待核实）
const BEACONS = [
  beaconObj('HB-001', '一号灯浮', 'SG-XH-01', 110.2885, 20.0663,
    { light: '单闪红', bizText: '正常', commText: '在线', collectAt: ts(10, 7, 40) }, { idx: 1, version: 14 }),
  beaconObj('HB-002', '二号灯浮', 'SG-XH-01', 110.2912, 20.0600,
    { light: '单闪绿', bizText: '正常', commText: '在线', collectAt: ts(10, 7, 5) }, { idx: 2, version: 11 }),
  beaconObj('HB-003', '三号灯浮', 'SG-XH-01', 110.2938, 20.0537,
    { light: '单闪绿', bizText: '正常', commText: '中断', commCode: 'bad', collectAt: ts(9, 41, 20) }, { idx: 3, version: 9 }),
  beaconObj('HB-004', '四号灯浮', 'SG-XH-02', 110.3050, 20.0240,
    { light: '双闪绿', bizText: '正常', commText: '在线', collectAt: ts(10, 6, 50) }, { idx: 4, version: 12 }),
  beaconObj('HB-005', '五号灯浮', 'SG-XH-02', 110.3090, 20.0140,
    { light: '单闪红', bizText: '正常', commText: '在线', collectAt: ts(10, 5, 12) }, { idx: 5, version: 10 }),
  beaconObj('HB-006', '六号灯浮', 'SG-XH-02', 110.3130, 20.0040,
    { light: '双闪红', bizText: '正常', commText: '中断', commCode: 'bad', collectAt: ts(9, 33, 0) }, { idx: 6, version: 7 }),
  beaconObj('HB-007', '七号灯浮', 'SG-XH-02', 110.3170, 19.9940,
    { light: '单闪黄', bizText: '正常', commText: '在线', collectAt: ts(10, 6, 31) }, { idx: 7, version: 13 }),
  beaconObj('HB-018', '港池口灯浮', 'SG-XY-01', 110.3165, 20.0330,
    { light: '单闪绿', bizText: '正常', commText: '在线', collectAt: ts(10, 7, 18) }, { idx: 8, version: 15 }),
  beaconObj('HB-019', '主航道一号灯浮', 'SG-XY-01', 110.3210, 20.0225,
    { light: '单闪红', bizText: '正常', commText: '在线', collectAt: ts(10, 3, 44) }, { idx: 9, version: 8 }),
  beaconObj('HB-021', '港池口灯桩', 'SG-XY-01', 110.3255, 20.0145,
    { light: '定红', bizText: '待核实', bizCode: 'warn', commText: '在线', collectAt: ts(10, 6, 10) },
    { idx: 10, version: 6, quality: '来源冲突' }),
  beaconObj('HB-031', '马村进口灯浮', 'SG-MC-01', 110.1540, 19.9550,
    { light: '单闪红', bizText: '正常', commText: '在线', collectAt: ts(10, 4, 22) }, { idx: 11, version: 9 }),
  beaconObj('HB-032', '马村口灯桩', 'SG-MC-01', 110.1740, 19.9340,
    { light: '单闪绿', bizText: '正常', commText: '中断', commCode: 'bad', collectAt: ts(9, 20, 10) }, { idx: 12, version: 5 })
]

// ---------------------------------------------------------------- 演示对象：水文站 6 条（1 条过期、1 条暂无观测）
const HYDROS = [
  hydroObj('ST-001', '新海港潮位站', 'SG-XH-01', 110.2898, 20.0635,
    { tide: 2.42, flow: 0.62, collectAt: ts(10, 5, 10) }, { seed: 0.4, version: 6 }),
  hydroObj('ST-002', '新海港流速站', 'SG-XH-02', 110.3110, 20.0090,
    { tide: 2.38, flow: 0.71, collectAt: ts(10, 5, 0) }, { seed: 1.2, version: 5 }),
  hydroObj('ST-003', '秀英港潮位站', 'SG-XY-01', 110.3190, 20.0270,
    { tide: 1.95, flow: 0.48, collectAt: ts(10, 5, 20) }, { seed: 2.1, version: 7 }),
  hydroObj('ST-004', '秀英港流速站', 'SG-XY-01', 110.3245, 20.0165,
    { tide: 1.88, flow: 0.55, collectAt: ts(10, 5, 15) }, { seed: 2.8, version: 4 }),
  hydroObj('ST-005', '马村港潮位站', 'SG-MC-01', 110.1620, 19.9470, null, { noobs: true }),
  hydroObj('ST-006', '马村港流速站', 'SG-MC-01', 110.1790, 19.9290,
    { tide: 1.66, flow: 0.36, collectAt: ts(9, 52, 30) }, { seed: 3.4, version: 3, endH: 9 })
]

// 迟到样本（规格 2.4 第 2 条，必须实现）：
// 站点最新采集时刻 10:05（v5），10:08:32 又收到采集于 10:00 的补报（v4）。
// 当前记录仍按「采集时刻 + 有效版本」选 10:05；补报只进入历史序列，不覆盖当前值。
const LATE_RECORDS = dedupeSamples([
  {
    sourceId: 'SRC-STATION', collectAt: ts(10, 5, 0), receivedAt: ts(10, 5, 7), version: 5,
    tide: 2.38, flow: 0.71, quality: '已核验'
  },
  {
    sourceId: 'SRC-STATION', collectAt: ts(10, 0, 0), receivedAt: REFRESH_AT, version: 4,
    tide: 2.35, flow: 0.69, quality: '已核验'
  },
  {
    sourceId: 'SRC-STATION', collectAt: ts(10, 0, 0), receivedAt: REFRESH_AT, version: 4,
    tide: 2.35, flow: 0.69, quality: '已核验'
  }
])
const ST002 = HYDROS[1]
const LATE_CURRENT = selectCurrent(LATE_RECORDS)
ST002.current = {
  tide: LATE_CURRENT.tide,
  flow: LATE_CURRENT.flow,
  collectAt: LATE_CURRENT.collectAt,
  receivedAt: LATE_CURRENT.receivedAt,
  version: LATE_CURRENT.version,
  quality: LATE_CURRENT.quality
}
ST002.lateSample = {
  at: at(10, 0), tide: 2.35, flow: 0.69, receivedAt: REFRESH_AT, version: 4,
  receivedCount: 2
}
ST002.series.tide[23] = {
  t: at(10, 0), v: 2.35, receivedAt: REFRESH_AT, quality: '已核验', sourceKey: 'station',
  late: true, note: '10:08:32 补报'
}
ST002.series.flow[23] = {
  t: at(10, 0), v: 0.69, receivedAt: REFRESH_AT, quality: '已核验', sourceKey: 'station',
  late: true, note: '10:08:32 补报'
}

export const LATE_CASE = {
  code: ST002.code,
  name: ST002.name,
  element: '潮位',
  unit: 'm',
  lateAt: at(10, 0),
  lateValue: 2.35,
  lateReceivedAt: REFRESH_AT,
  currentAt: ST002.current.collectAt,
  currentValue: ST002.current.tide,
  version: ST002.current.version,
  receivedCount: 2,
  note: fmtClock(REFRESH_AT) + ' 收到采集于 ' + fmtTime(at(10, 0)) + ' 的补报（潮位 ' + num(2.35, 2) + ' m）；' +
    '当前记录仍为 ' + fmtTime(ST002.current.collectAt) + ' 的 ' + num(ST002.current.tide, 2) + ' m' +
    '（有效版本 v' + ST002.current.version + ' 高于补报 v4），补报只进入历史序列，不覆盖当前值。'
}

// ---------------------------------------------------------------- 演示对象：气象站 4 条（0 条过期、1 条连接异常、1 条待核实）
const METEOS = [
  meteoObj('WS-001', '新海港气象站', 'SG-XH-01', 110.2930, 20.0570,
    { wind: 6.2, dirDeg: 135, dirText: '东南', vis: 8.5, temp: 23.8, humidity: 78, pressure: 1012.4, collectAt: ts(10, 0, 0) },
    { seed: 0.2, version: 8 }),
  meteoObj('WS-002', '秀英港气象站', 'SG-XY-01', 110.3145, 20.0360,
    { wind: 5.4, dirDeg: 128, dirText: '东南', vis: 9.2, temp: 24.1, humidity: 76, pressure: 1011.8, collectAt: ts(10, 0, 0) },
    { seed: 0.8, version: 7 }),
  meteoObj('WS-003', '马村港气象站', 'SG-MC-01', 110.1580, 19.9510,
    { wind: 7.1, dirDeg: 142, dirText: '东南', vis: 6.8, temp: 23.2, humidity: 82, pressure: 1010.9, collectAt: ts(10, 0, 0) },
    { seed: 1.1, version: 4, quality: '待核实' }),
  meteoObj('WS-004', '秀英港东气象站', 'SG-XY-02', 110.3340, 20.0000, null, {
    seed: 1.8, linkDown: true, linkDownAt: ts(9, 34, 0),
    lastValid: { wind: 4.8, dirDeg: 120, dirText: '东南', vis: 10.2, temp: 23.5, humidity: 74, pressure: 1013.1, collectAt: ts(9, 34, 0) }
  })
]

// ---------------------------------------------------------------- 演示对象：工作船 6 条（2 条定位过期）
const VESSELS = [
  vesselObj('VS-001', '海巡 1101', 'SG-XH-01', 110.2960, 20.0510,
    { bizStatus: '执行任务', task: '航标巡检（HB-004~HB-007）', bizAt: ts(9, 58, 0), sog: 6.8, cog: 152, posSource: 'GPS', collectAt: ts(10, 7, 50) },
    mkTrack([trackRun(ts(10, 7, 50), 13, 4, 110.2860, 20.0705, 110.2960, 20.0510, 'GPS', 6.8)]),
    { seed: 0.3, version: 11 }),
  vesselObj('VS-002', '养护 202', 'SG-XH-02', 110.3162, 19.9966,
    { bizStatus: '待命', task: '新海港待命', bizAt: ts(10, 4, 0), sog: 0.3, cog: 0, posSource: 'GPS', collectAt: ts(10, 6, 40) },
    mkTrack([trackRun(ts(10, 6, 40), 4, 8, 110.3155, 19.9972, 110.3162, 19.9966, 'GPS', 0.3)]),
    { seed: 0.9, version: 8 }),
  vesselObj('VS-003', '琼港拖 3', 'SG-XY-01', 110.3270, 20.0115,
    { bizStatus: '拖带作业', task: '航标器材转运', bizAt: ts(10, 2, 0), sog: 4.2, cog: 158, posSource: 'AIS', collectAt: ts(10, 5, 30) },
    mkTrack([trackRun(ts(10, 5, 30), 10, 5, 110.3170, 20.0380, 110.3270, 20.0115, 'AIS', 4.2)]),
    { seed: 1.5, version: 13 }),
  vesselObj('VS-004', '测量船 05', 'SG-XY-02', 110.3360, 19.9965,
    { bizStatus: '测量作业', task: '秀英港回旋水域测深', bizAt: ts(9, 56, 0), sog: 3.1, cog: 205, posSource: 'GPS', collectAt: ts(10, 5, 40) },
    mkTrack([
      trackRun(ts(9, 52, 0), 4, 4, 110.3345, 20.0020, 110.3352, 19.9990, 'GPS', 3.2),
      trackRun(ts(10, 5, 40), 3, 3, 110.3355, 19.9982, 110.3360, 19.9965, 'GPS', 3.0)
    ], { gapNote: '09:52–09:59:40 无定位（链路中断），轨迹在此断开、不连线。' }),
    { seed: 2.2, version: 6 }),
  vesselObj('VS-005', '养护 305', 'SG-MC-01', 110.1690, 19.9400,
    { bizStatus: '待命', task: '马村港待命', bizAt: ts(9, 36, 20), sog: 0.2, cog: 0, posSource: 'GPS', collectAt: ts(9, 36, 20) },
    mkTrack([trackRun(ts(9, 36, 20), 6, 3, 110.1640, 19.9455, 110.1690, 19.9400, 'GPS', 0.4)],
      { note: '09:36:20 后无定位，定位数据已过期；运行状态仍显示最近一次业务上报，不按位置推断。' }),
    { seed: 2.8, version: 5 }),
  vesselObj('VS-006', '引航艇 2', 'SG-MC-01', 110.1800, 19.9278,
    { bizStatus: '执行任务', task: '引航保障（QY-208）', bizAt: ts(9, 41, 10), sog: 4.6, cog: 210, posSource: 'AIS', collectAt: ts(9, 41, 10) },
    mkTrack([trackRun(ts(9, 41, 10), 8, 4, 110.1750, 19.9320, 110.1800, 19.9278, 'AIS', 4.6)],
      { note: '09:41:10 后无定位，定位数据已过期；运行状态仍显示最近一次业务上报，不按位置推断。' }),
    { seed: 3.3, version: 4 })
]

export const OBJECTS = BEACONS.concat(HYDROS, METEOS, VESSELS)
export function objectByCode(code) {
  return OBJECTS.filter(function (o) { return o.code === code })[0] || null
}

// ---------------------------------------------------------------- 列表列与行
export const LIST_COLUMNS = {
  ALL: [
    { key: 'code', label: '编码', w: 70, mono: true },
    { key: 'name', label: '名称', w: 90 },
    { key: 'topicText', label: '主题', w: 60 },
    { key: 'value', label: '当前值', w: 140 },
    { key: 'state', label: '状态', w: 86 },
    { key: 'at', label: '测时', w: 56 },
    { key: 'quality', label: '质量', w: 62 }
  ],
  beacon: [
    { key: 'code', label: '编码', w: 68, mono: true },
    { key: 'name', label: '名称', w: 88 },
    { key: 'biz', label: '灯光/业务状态', w: 112 },
    { key: 'comm', label: '通信状态', w: 78 },
    { key: 'state', label: '状态', w: 84 },
    { key: 'at', label: '报告时间', w: 54 },
    { key: 'quality', label: '质量', w: 60 }
  ],
  hydro: [
    { key: 'code', label: '编码', w: 68, mono: true },
    { key: 'name', label: '站名', w: 88 },
    { key: 'tide', label: '潮位', w: 76 },
    { key: 'flow', label: '流速', w: 80 },
    { key: 'state', label: '状态', w: 84 },
    { key: 'at', label: '测时', w: 54 },
    { key: 'quality', label: '质量', w: 60 }
  ],
  meteo: [
    { key: 'code', label: '编码', w: 68, mono: true },
    { key: 'name', label: '站名', w: 84 },
    { key: 'wind', label: '风速', w: 64 },
    { key: 'dir', label: '风向', w: 58 },
    { key: 'vis', label: '能见度', w: 64 },
    { key: 'state', label: '状态', w: 84 },
    { key: 'at', label: '观测时刻', w: 54 },
    { key: 'quality', label: '质量', w: 56 }
  ],
  vessel: [
    { key: 'code', label: '编码', w: 68, mono: true },
    { key: 'name', label: '船名', w: 84 },
    { key: 'biz', label: '运行状态', w: 104 },
    { key: 'sog', label: '航速', w: 56 },
    { key: 'state', label: '状态', w: 84 },
    { key: 'at', label: '定位时刻', w: 54 },
    { key: 'quality', label: '质量', w: 58 }
  ]
}
export function listColumns(topic) {
  return LIST_COLUMNS[topic] || LIST_COLUMNS.ALL
}

function listCells(obj) {
  const st = dataState(obj)
  const c = obj.current
  const cells = {
    code: obj.code,
    name: obj.name,
    topicText: topicLabel(obj.topic),
    quality: obj.quality,
    state: statusOf(st).text
  }
  const titles = {}
  const missReason = st === 'noobs' ? '暂无观测：从未收到有效样本'
    : st === 'offline' ? '站点离线，无观测'
      : st === 'stale' ? '数据过期：显示最后有效值与测时'
        : st === 'pending' ? '质量待核实，数值不作为正式当前值'
          : '字段缺失'
  if (obj.topic === 'beacon') {
    cells.biz = c ? c.light + ' · ' + c.bizText : '—'
    cells.comm = c ? c.commText : '—'
    cells.value = cells.biz
    cells.at = c ? fmtTime(c.collectAt) : '—'
    if (!c) { titles.biz = missReason; titles.comm = missReason }
    if (st === 'stale') { titles.biz = '数据过期：显示最后有效值'; titles.at = '最后报告 ' + fmtDateTimeSec(c.collectAt) }
    if (st === 'pending') { titles.biz = '业务状态待核实（来源冲突）' }
  } else if (obj.topic === 'hydro') {
    cells.tide = c ? num(c.tide, 2) + ' m' : '—'
    cells.flow = c ? num(c.flow, 2) + ' m/s' : '—'
    cells.value = c ? '潮位 ' + num(c.tide, 2) + ' m' : '—'
    cells.at = c ? fmtTime(c.collectAt) : '—'
    if (!c) { titles.tide = missReason; titles.flow = missReason; titles.at = missReason }
    if (st === 'stale') titles.tide = '数据过期：显示最后有效值'
  } else if (obj.topic === 'meteo') {
    cells.wind = c ? num(c.wind, 1) : '—'
    cells.dir = c ? c.dirText : '—'
    cells.vis = c ? num(c.vis, 1) : '—'
    cells.value = c ? '风速 ' + num(c.wind, 1) + ' m/s' : '—'
    cells.at = c ? fmtTime(c.collectAt) : '—'
    if (!c) {
      titles.wind = missReason; titles.dir = missReason; titles.vis = missReason; titles.at = missReason
    }
  } else {
    cells.biz = c ? c.bizStatus : '—'
    cells.sog = c && c.sog != null ? num(c.sog, 1) : '—'
    cells.value = c ? c.bizStatus : '—'
    cells.at = c ? fmtTime(c.collectAt) : '—'
    if (st === 'stale') { titles.at = '定位数据过期：显示最后定位时刻 ' + fmtDateTimeSec(c.collectAt); titles.biz = '运行状态取最近一次业务上报，不按 GPS 推断' }
  }
  return { cells: cells, titles: titles }
}

export function listRows(objs) {
  return (objs || []).map(function (o) {
    const built = listCells(o)
    return {
      id: o.id, code: o.code, name: o.name, topic: o.topic,
      state: dataState(o), lng: o.lng, lat: o.lat,
      cells: built.cells, titles: built.titles
    }
  })
}

// ---------------------------------------------------------------- 详情字段
export function detailFields(obj) {
  if (!obj) return []
  const st = dataState(obj)
  const c = obj.current
  const seg = SEGMENT_MAP[obj.segId] || {}
  const src = sourceOf(obj.sourceKey)
  const rows = []
  function push(k, v, opt) {
    rows.push({
      k: k, v: v,
      muted: !!(opt && opt.muted),
      strong: !!(opt && opt.strong),
      mono: !!(opt && opt.mono),
      link: (opt && opt.link) || ''
    })
  }
  const stateText = statusOf(st).text
  if (obj.topic === 'beacon') {
    push('灯光业务状态', c ? c.light + '（' + c.bizText + '）' : '—', { strong: true })
    push('通信状态', c ? c.commText : '—')
    push('数据状态', statusOf(st).sym + ' ' + stateText)
    push('报告时间（采集）', c ? fmtDateTimeSec(c.collectAt) : '—', { mono: true })
    push('接收时间', c ? fmtDateTimeSec(c.receivedAt) : '—', { mono: true })
    push('有效版本', c ? 'v' + c.version : '—')
    push('来源', src.id + ' · ' + src.name, { link: 'source' })
    push('质量', obj.quality)
    push('航段', seg.name + '（' + seg.kmStart + '~' + seg.kmEnd + '）')
    push('所属航道', channelName(seg.channelId))
    push('坐标', Number(obj.lng).toFixed(5) + ', ' + Number(obj.lat).toFixed(5) + '（' + DATUM + '）', { mono: true })
    if (st === 'stale') {
      push('最后有效值', c ? c.light + ' / ' + c.bizText : '—')
      push('最后有效测时', c ? fmtDateTimeSec(c.collectAt) : '—', { mono: true })
    }
    push('状态记录口径', '业务状态与通信状态分别记录：业务状态取航标遥测业务报文，通信状态取链路心跳')
  } else if (obj.topic === 'hydro') {
    if (c) {
      push('潮位', num(c.tide, 2) + ' m', { strong: true })
      push('流速', num(c.flow, 2) + ' m/s')
      push('潮位基准', '理论最低潮面（m）')
      push('流速口径', '垂线平均流速（m/s）')
    } else {
      push('当前值', '—', { strong: true })
      push('无值原因', '暂无观测：站点新接入，从未收到有效样本', { muted: true })
    }
    push('数据状态', statusOf(st).sym + ' ' + stateText)
    push('采集时刻', c ? fmtDateTimeSec(c.collectAt) : '—', { mono: true })
    push('接收时刻', c ? fmtDateTimeSec(c.receivedAt) : '—', { mono: true })
    push('有效版本', c ? 'v' + c.version : '—')
    push('来源', src.id + ' · ' + src.name, { link: 'source' })
    push('质量', obj.quality)
    push('航段', seg.name + '（' + seg.kmStart + '~' + seg.kmEnd + '）')
    push('坐标', Number(obj.lng).toFixed(5) + ', ' + Number(obj.lat).toFixed(5) + '（' + DATUM + '）', { mono: true })
    if (st === 'stale') {
      push('最后有效值', '潮位 ' + num(c.tide, 2) + ' m / 流速 ' + num(c.flow, 2) + ' m/s')
      push('最后有效测时', fmtDateTimeSec(c.collectAt), { mono: true })
    }
    if (obj.lateSample) {
      push('迟到补报', fmtTime(obj.lateSample.at) + ' 采集值 ' + num(obj.lateSample.tide, 2) + ' m，于 ' +
        fmtClock(obj.lateSample.receivedAt) + ' 补报（v' + obj.lateSample.version + '），仅进入历史序列')
    }
  } else if (obj.topic === 'meteo') {
    if (c) {
      push('风速', num(c.wind, 1) + ' m/s', { strong: true })
      push('风向', c.dirText + '（' + c.dirDeg + '°）')
      push('能见度', num(c.vis, 1) + ' km')
      push('气温', num(c.temp, 1) + ' °C')
      push('相对湿度', c.humidity + ' %')
      push('气压', num(c.pressure, 1) + ' hPa')
    } else {
      push('当前值', '—', { strong: true })
      push('无值原因', '站点离线，无观测', { muted: true })
    }
    push('数据状态', statusOf(st).sym + ' ' + stateText)
    push('观测时刻', c ? fmtDateTimeSec(c.collectAt) : '—', { mono: true })
    push('接收时刻', c ? fmtDateTimeSec(c.receivedAt) : '—', { mono: true })
    push('有效版本', c ? 'v' + c.version : '—')
    push('来源', src.id + ' · ' + src.name, { link: 'source' })
    push('质量', obj.quality)
    push('航段', seg.name + '（' + seg.kmStart + '~' + seg.kmEnd + '）')
    push('坐标', Number(obj.lng).toFixed(5) + ', ' + Number(obj.lat).toFixed(5) + '（' + DATUM + '）', { mono: true })
    if (obj.linkDown) {
      push('中断时刻', fmtClock(obj.linkDownAt), { mono: true })
      if (obj.lastValid) {
        push('最后有效值', '风速 ' + num(obj.lastValid.wind, 1) + ' m/s / 能见度 ' + num(obj.lastValid.vis, 1) + ' km')
        push('最后有效测时', fmtDateTimeSec(obj.lastValid.collectAt), { mono: true })
      }
    }
    push('已接入要素', '风速、风向、能见度、气温、相对湿度、气压；未接入要素不展示')
  } else {
    push('运行状态', c ? c.bizStatus : '—', { strong: true })
    push('当前任务', c ? c.task : '—')
    push('航速', c && c.sog != null ? num(c.sog, 1) + ' kn' : '—')
    push('航向', c && c.cog != null ? c.cog + '°' : '—')
    push('业务状态上报时刻', c ? fmtDateTimeSec(c.bizAt) : '—', { mono: true })
    push('定位时刻', c ? fmtDateTimeSec(c.collectAt) : '—', { mono: true })
    push('位置来源', c ? c.posSource : '—')
    push('数据状态', statusOf(st).sym + ' ' + stateText)
    push('来源', src.id + ' · ' + src.name, { link: 'source' })
    push('质量', obj.quality)
    push('航段', seg.name + '（' + seg.kmStart + '~' + seg.kmEnd + '）')
    push('最后位置', c ? Number(obj.lng).toFixed(5) + ', ' + Number(obj.lat).toFixed(5) + '（' + DATUM + '）' : '—', { mono: true })
    push('业务状态约束', '运行状态仅取船舶调度业务上报，不根据 GPS/AIS 位置推断')
  }
  return rows
}

// ---------------------------------------------------------------- 趋势 / 轨迹
export const ELEMENTS = {
  hydro: [
    { key: 'tide', label: '潮位', unit: 'm', digits: 2 },
    { key: 'flow', label: '流速', unit: 'm/s', digits: 2 }
  ],
  meteo: [
    { key: 'wind', label: '风速', unit: 'm/s', digits: 1 },
    { key: 'vis', label: '能见度', unit: 'km', digits: 1 }
  ],
  vessel: [
    { key: 'sog', label: '航速', unit: 'kn', digits: 1 }
  ]
}
export function elementsFor(topic) { return ELEMENTS[topic] || [] }
export function elementOf(topic, key) {
  return elementsFor(topic).filter(function (e) { return e.key === key })[0] || null
}

export function seriesOf(obj, key) {
  if (!obj || !obj.series || !obj.series[key]) return []
  const pts = obj.series[key].slice()
  const c = obj.current
  if (!c || c[key] === null || c[key] === undefined) return pts
  const last = pts.length ? pts[pts.length - 1] : null
  if (last && c.collectAt <= last.t) return pts
  return pts.concat([{
    t: c.collectAt, v: c[key], receivedAt: c.receivedAt, quality: c.quality,
    sourceKey: obj.sourceKey, current: true
  }])
}

function tipHtml(p, el) {
  const src = sourceOf(p.sourceKey)
  const lines = [
    '<b>' + fmtDateTimeSec(p.t) + '</b>',
    '原值：' + (p.v === null || p.v === undefined ? '—' : num(p.v, el ? el.digits : 1) + ' ' + (el ? el.unit : '')),
    '来源：' + src.name + '（' + src.version + '）',
    '质量：' + (p.quality || '—'),
    '接收：' + fmtClock(p.receivedAt)
  ]
  if (p.late) lines.push('<span style="color:#a06a00">补报样本：按采集时刻归位，不覆盖当前值</span>')
  if (p.current) lines.push('<span style="color:#1f4f92">当前记录：按采集时刻 + 有效版本选定</span>')
  return '<div style="line-height:1.7;font-size:12px">' + lines.join('<br/>') + '</div>'
}

export function trendOption(obj, key) {
  const el = elementOf(obj.topic, key)
  const pts = seriesOf(obj, key)
  if (!el || !pts.length) return null
  const labels = pts.map(function (p) { return fmtTime(p.t) })
  const marks = []
  pts.forEach(function (p, i) {
    if (p.late) {
      marks.push({
        name: '补报', coord: [i, p.v], symbol: 'pin', symbolSize: 30,
        itemStyle: { color: '#e6a20b' },
        label: { formatter: '补报 ' + fmtTime(p.t), position: 'bottom', fontSize: 10, color: '#a06a00' }
      })
    }
    if (p.current) {
      marks.push({
        name: '当前', coord: [i, p.v], symbol: 'circle', symbolSize: 8,
        itemStyle: { color: '#006fff', borderColor: '#fff', borderWidth: 2 },
        label: { formatter: '当前 ' + fmtTime(p.t), position: 'top', fontSize: 10, color: '#1f4f92' }
      })
    }
  })
  const lastIdx = pts.length - 1
  let markLine = null
  if (dataState(obj) === 'stale') {
    markLine = {
      symbol: 'none',
      data: [{
        xAxis: lastIdx,
        lineStyle: { color: '#d9930b', type: 'dashed' },
        label: { formatter: '最后有效 ' + fmtTime(pts[lastIdx].t), fontSize: 10, color: '#a06a00' }
      }]
    }
  } else if (dataState(obj) === 'offline') {
    markLine = {
      symbol: 'none',
      data: [{
        xAxis: lastIdx,
        lineStyle: { color: '#e04a4a', type: 'dashed' },
        label: { formatter: '最后有效 ' + fmtTime(pts[lastIdx].t) + '，' + fmtClock(obj.linkDownAt) + ' 起中断', fontSize: 10, color: '#c0392b' }
      }]
    }
  }
  return {
    animation: false,
    grid: { left: 54, right: 26, top: 38, bottom: 30 },
    tooltip: {
      trigger: 'axis',
      formatter: function (ps) {
        const p = ps && ps[0] && ps[0].data && ps[0].data.meta
        return p ? tipHtml(p, el) : ''
      }
    },
    xAxis: {
      type: 'category', data: labels, boundaryGap: false,
      axisLabel: { fontSize: 10, color: '#7a8aa0', interval: Math.max(1, Math.ceil(pts.length / 7)) },
      axisLine: { lineStyle: { color: '#dde5ee' } }
    },
    yAxis: {
      type: 'value', scale: true,
      name: el.label + '（' + el.unit + '）',
      nameTextStyle: { fontSize: 10, color: '#7a8aa0' },
      axisLabel: { fontSize: 10, color: '#7a8aa0' },
      splitLine: { lineStyle: { color: '#eef2f8' } }
    },
    series: [{
      type: 'line', name: el.label,
      data: pts.map(function (p) { return { value: p.v, meta: p } }),
      symbolSize: 4, connectNulls: false,
      lineStyle: { color: '#006fff', width: 2 },
      itemStyle: { color: '#006fff' },
      markPoint: marks.length ? { data: marks } : undefined,
      markLine: markLine || undefined
    }]
  }
}

export function trackOption(obj) {
  const tr = obj && obj.track
  if (!tr || !tr.segments || !tr.segments.length) return null
  const series = tr.segments.map(function (seg, i) {
    return {
      name: '轨迹 ' + (i + 1), type: 'line',
      data: seg.map(function (p) { return { value: [p.lng, p.lat], meta: p } }),
      symbolSize: 5, connectNulls: false,
      lineStyle: { width: 2, color: '#0d6b4c' },
      itemStyle: { color: '#0d6b4c' },
      emphasis: { focus: 'series' }
    }
  })
  const firstSeg = tr.segments[0]
  const lastSeg = tr.segments[tr.segments.length - 1]
  const first = firstSeg[0]
  const last = lastSeg[lastSeg.length - 1]
  const startMark = {
    coord: [first.lng, first.lat], symbol: 'circle', symbolSize: 9,
    itemStyle: { color: '#0d6b4c', borderColor: '#fff', borderWidth: 2 },
    label: { formatter: '起点 ' + fmtTime(first.t), position: 'right', fontSize: 10, color: '#0d6b4c' }
  }
  const endMark = {
    coord: [last.lng, last.lat], symbol: 'circle', symbolSize: 9,
    itemStyle: { color: '#e04a4a', borderColor: '#fff', borderWidth: 2 },
    label: { formatter: '终点 ' + fmtTime(last.t), position: 'left', fontSize: 10, color: '#c0392b' }
  }
  if (series.length === 1) {
    series[0].markPoint = { data: [startMark, endMark] }
  } else {
    series[0].markPoint = { data: [startMark] }
    series[series.length - 1].markPoint = { data: [endMark] }
  }
  return {
    animation: false,
    grid: { left: 58, right: 42, top: 30, bottom: 40 },
    tooltip: {
      trigger: 'item',
      formatter: function (pa) {
        const p = pa && pa.data && pa.data.meta
        if (!p) return ''
        return '<div style="line-height:1.7;font-size:12px">' +
          '<b>' + fmtDateTimeSec(p.t) + '</b><br/>' +
          '位置：' + p.lng.toFixed(5) + ', ' + p.lat.toFixed(5) + '（' + DATUM + '）<br/>' +
          '航速：' + num(p.sog, 1) + ' kn · 航向：' + p.cog + '°<br/>' +
          '位置来源：' + p.source + '<br/>' +
          '质量：' + p.quality +
          '</div>'
      }
    },
    xAxis: {
      type: 'value', scale: true, name: '经度（°E）',
      nameTextStyle: { fontSize: 10, color: '#7a8aa0' },
      axisLabel: { fontSize: 10, color: '#7a8aa0', formatter: function (v) { return Number(v).toFixed(3) } },
      splitLine: { lineStyle: { color: '#eef2f8' } }
    },
    yAxis: {
      type: 'value', scale: true, name: '纬度（°N）',
      nameTextStyle: { fontSize: 10, color: '#7a8aa0' },
      axisLabel: { fontSize: 10, color: '#7a8aa0', formatter: function (v) { return Number(v).toFixed(3) } },
      splitLine: { lineStyle: { color: '#eef2f8' } }
    },
    series: series
  }
}

export function trackRows(obj) {
  const tr = obj && obj.track
  if (!tr || !tr.segments || !tr.segments.length) {
    return { rows: [], count: 0, startText: '—', endText: '—', gapNote: '', note: '' }
  }
  const rows = []
  let no = 0
  tr.segments.forEach(function (seg, si) {
    if (si > 0) {
      const prevSeg = tr.segments[si - 1]
      const prev = prevSeg[prevSeg.length - 1]
      const cur = seg[0]
      rows.push({ gap: true, text: fmtTime(prev.t) + '–' + fmtTime(cur.t) + ' 无定位（链路中断），轨迹在此断开、不连线' })
    }
    seg.forEach(function (p) {
      no++
      rows.push({
        no: no, t: fmtTime(p.t),
        lng: p.lng.toFixed(5), lat: p.lat.toFixed(5),
        sog: num(p.sog, 1), cog: p.cog + '°',
        source: p.source, quality: p.quality
      })
    })
  })
  const all = []
  tr.segments.forEach(function (seg) { seg.forEach(function (p) { all.push(p) }) })
  return {
    rows: rows, count: all.length,
    startText: fmtTime(all[0].t), endText: fmtTime(all[all.length - 1].t),
    gapNote: tr.gapNote, note: tr.note
  }
}

// ---------------------------------------------------------------- 详情页签
export function tabsFor(topic) {
  if (topic === 'beacon') return [{ key: 'band', label: '双轨状态时间带' }, { key: 'notes', label: '状态变更记录' }]
  if (topic === 'hydro') return [{ key: 'trend', label: '近期趋势' }]
  if (topic === 'meteo') return [{ key: 'trend', label: '近期趋势（分图）' }]
  if (topic === 'vessel') return [{ key: 'track', label: '最近位置序列' }, { key: 'sog', label: '航速趋势' }]
  return []
}

// ---------------------------------------------------------------- 来源原单 / 导出
export function sourceRecord(obj) {
  const c = obj && obj.current
  const src = sourceOf(obj.sourceKey)
  const rows = [
    { k: '来源编号', v: src.id },
    { k: '来源名称', v: src.name },
    { k: '来源版本', v: src.version },
    { k: '对象编码', v: obj.code },
    { k: '对象名称', v: obj.name },
    { k: '航段', v: segmentName(obj.segId) },
    { k: '记录版本', v: c ? 'v' + c.version : '—' },
    { k: '采集时刻', v: c ? fmtDateTimeSec(c.collectAt) : '—' },
    { k: '接收时刻', v: c ? fmtDateTimeSec(c.receivedAt) : '—' },
    { k: '质量标记', v: obj.quality },
    { k: '数据状态', v: statusOf(dataState(obj)).text }
  ]
  if (obj.topic === 'beacon') {
    rows.push({ k: '业务/通信原始字段', v: c ? c.light + ' / ' + c.bizText + '；' + c.commText : '—' })
  } else if (obj.topic === 'hydro') {
    rows.push({ k: '潮位/流速原始值', v: c ? num(c.tide, 2) + ' m / ' + num(c.flow, 2) + ' m/s' : '—' })
    if (obj.lateSample) rows.push({ k: '迟到补报', v: fmtTime(obj.lateSample.at) + ' 采集 ' + num(obj.lateSample.tide, 2) + ' m，' + fmtClock(obj.lateSample.receivedAt) + ' 接收，v' + obj.lateSample.version })
  } else if (obj.topic === 'meteo') {
    rows.push({ k: '要素原始值', v: c ? '风速 ' + num(c.wind, 1) + ' m/s / ' + c.dirText + ' / 能见度 ' + num(c.vis, 1) + ' km / 气温 ' + num(c.temp, 1) + ' °C' : '—' })
    if (obj.linkDown) rows.push({ k: '链路状态', v: '中断（' + fmtClock(obj.linkDownAt) + '）' })
  } else {
    rows.push({ k: '业务状态原始值', v: c ? c.bizStatus + ' / ' + c.task : '—' })
    rows.push({ k: '定位原始值', v: c ? num(c.sog, 1) + ' kn / ' + c.cog + '° / ' + c.posSource : '—' })
  }
  rows.push({ k: '读取方式', v: '只读原单；关闭抽屉后保留当前选中对象、筛选条件与地图视口' })
  return rows
}

export function exportMeta(opt) {
  const src = ['beacon', 'station', 'vessel'].map(function (k) {
    const s = sourceOf(k)
    return s.name + ' ' + s.version
  }).join('；')
  return [
    { k: '页面', v: '5.2.2.1.2 航道动态信息综合展示' },
    { k: '主题', v: opt.topicLabel },
    { k: '航段范围', v: opt.segLabel },
    { k: '数据状态筛选', v: opt.stateLabel + (opt.pendingOnly ? ' + 仅看待核实' : '') },
    { k: '查询时刻', v: fmtDateTimeSec(opt.queriedAt) },
    { k: '最近刷新时刻', v: fmtClock(opt.lastRefreshAt) },
    { k: '数据快照 / 状态判定基准', v: fmtDateTimeSec(SNAPSHOT_AT) },
    { k: '坐标基准', v: DATUM },
    { k: '单位', v: '潮位 m / 流速 m/s / 风速 m/s / 能见度 km / 航速 kn' },
    { k: '来源与版本', v: src },
    { k: '有效时限', v: TTL_NOTE },
    { k: '对象数', v: String(opt.count) + ' 个（当前筛选结果）' },
    { k: '口径说明', v: '当前记录按采集时刻 + 有效版本选择；迟到样本只进历史序列；过期对象保留最后有效值与测时；船舶业务状态不按 GPS 位置推断。' }
  ]
}

export function exportObjectRows(objs) {
  return (objs || []).map(function (o) {
    const c = o.current
    const s = sourceOf(o.sourceKey)
    return {
      code: o.code,
      topicText: topicLabel(o.topic),
      at: c ? fmtDateTimeSec(c.collectAt) : '—',
      source: s.id + ' ' + s.version,
      quality: o.quality,
      stateText: statusOf(dataState(o)).text
    }
  })
}
