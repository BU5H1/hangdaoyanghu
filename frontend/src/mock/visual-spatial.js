// 需求来源：《需求规格说明书 11.28，29》5.2.2.1.4 航道地理空间信息展示
// 页面依据：桌面《5.2.2.1_页面设计规格说明.md》二、页面4（4.1 页面布局 / 4.2 组件 A–H /
//   4.3 空间查询与对比口径 / 4.4 交互与规则）
// 为什么先用本地数据：后端 /visual/spatial 的空间查询、双期对比与报告接口尚未定义。
//   本文件先用可核对的演示数据把「选区几何 → 命中判定 → 逐时轨迹 → 视频授权 → 双期匹配 →
//   可比性检查 → 报告快照」整条链路跑通；接口就绪后整体替换本文件导出即可，
//   视图只取字典、数据与规则函数，不硬编码业务值。
// 坐标与单位：一律 [lng, lat]，平面基准 CGCS2000；面积按高斯-克吕格 0.5° 带投影平面近似计算，
//   与页面1 MapViewport 的量算口径一致。所有时间均为本地时（不使用 toISOString）。

import {
  SEGMENTS, SEGMENT_MAP, CHANNELS, authorizedSegments, segmentName, segmentKm,
  STATUS, statusOf, SOURCES, sourceOf, DATUM, DATUM_NOTE, ECDIS_VERSION,
  TODAY, NOW, dayOffset, fmtDateTime, fmtTime, num, fmtArea
} from './visual-common'

// ---------------------------------------------------------------- 主题 / 角色 / 筛选字典
export const SPATIAL_THEMES = [
  { id: 'beacon', name: '航标', sym: '●', color: '#006fff', sourceKey: 'beacon', valueLabel: '位置偏移', unit: 'm' },
  { id: 'channel', name: '航道尺度', sym: '▤', color: '#019c6c', sourceKey: 'survey', valueLabel: '维护水深', unit: 'm' },
  { id: 'hydro', name: '水文气象', sym: '≋', color: '#d9930b', sourceKey: 'station', valueLabel: '观测值', unit: 'm' },
  { id: 'vessel', name: '工作船舶', sym: '⛴', color: '#0d6b4c', sourceKey: 'vessel', valueLabel: '轨迹里程', unit: 'km' },
  { id: 'video', name: '视频监控', sym: '▣', color: '#9b59b6', sourceKey: 'video', valueLabel: '—', unit: '' }
]
const THEME_MAP = {}
SPATIAL_THEMES.forEach(function (t) { THEME_MAP[t.id] = t })
export function themeOf(id) { return THEME_MAP[id] || null }
export function themeName(id) {
  if (id === 'all' || !id) return '全部主题'
  return THEME_MAP[id] ? THEME_MAP[id].name : id
}
export function themeColor(id) { return THEME_MAP[id] ? THEME_MAP[id].color : '#006fff' }
export const THEME_OPTIONS = [{ value: 'all', label: '全部主题' }].concat(
  SPATIAL_THEMES.map(function (t) { return { value: t.id, label: t.name + '（' + t.sym + '）' } })
)

// 演示角色：保存/导出权限分开控制（规格 4.2 组件H「按权限导出」）
export const SPATIAL_ROLES = [
  { value: 'admin', label: '养护管理员', canSave: true, canExport: true, note: '可查询、对比、保存报告快照并导出' },
  { value: 'analyst', label: '分析人员', canSave: false, canExport: true, note: '可查询、对比与导出，不可保存报告快照' },
  { value: 'guest', label: '外部共享', canSave: false, canExport: false, note: '仅查看，不可保存或导出' }
]
export function roleOf(v) {
  return SPATIAL_ROLES.filter(function (r) { return r.value === v })[0] || SPATIAL_ROLES[0]
}

export const FILTER_STATUSES = ['ok', 'stale', 'unknown', 'noobs', 'offline'].map(function (code) {
  const s = STATUS[code]
  return { value: code, label: s.text + '（' + s.sym + '）', sym: s.sym, tone: s.tone }
})

const CHECK_STATE = {
  ok: { code: 'ok', text: '通过', sym: '✓', tone: 'ok' },
  warn: { code: 'warn', text: '需注意', sym: '△', tone: 'warn' },
  bad: { code: 'bad', text: '不满足', sym: '✕', tone: 'bad' }
}
function ck(key, name, std, state, note) {
  return { key: key, name: name, std: std, note: note || '', state: CHECK_STATE[state] || CHECK_STATE.ok }
}

// ---------------------------------------------------------------- 几何工具
function dt(y, m, d, h, mi) { return new Date(y, m - 1, d, h || 0, mi || 0, 0, 0).getTime() }
function pad2(n) { return n < 10 ? '0' + n : '' + n }

export function regionArea(path) {
  if (!path || path.length < 3) return 0
  let lat0 = 0
  path.forEach(function (p) { lat0 += p[1] })
  lat0 = lat0 / path.length
  const k = Math.cos((lat0 * Math.PI) / 180)
  const xy = path.map(function (p) { return [p[0] * 111320 * k, p[1] * 110570] })
  let s = 0
  for (let i = 0; i < xy.length; i++) {
    const j = (i + 1) % xy.length
    s += xy[i][0] * xy[j][1] - xy[j][0] * xy[i][1]
  }
  return Math.abs(s) / 2
}

export function pathBounds(path) {
  let minLng = 999, maxLng = -999, minLat = 999, maxLat = -999
  ;(path || []).forEach(function (p) {
    if (p[0] < minLng) minLng = p[0]
    if (p[0] > maxLng) maxLng = p[0]
    if (p[1] < minLat) minLat = p[1]
    if (p[1] > maxLat) maxLat = p[1]
  })
  return [[minLat, minLng], [maxLat, maxLng]]
}

export function pointInPolygon(p, path) {
  if (!path || path.length < 3) return false
  const x = p[0], y = p[1]
  let inside = false
  for (let i = 0, j = path.length - 1; i < path.length; j = i++) {
    const xi = path[i][0], yi = path[i][1], xj = path[j][0], yj = path[j][1]
    const hit = ((yi > y) !== (yj > y)) && (x < ((xj - xi) * (y - yi)) / (yj - yi) + xi)
    if (hit) inside = !inside
  }
  return inside
}

export function polygonsIntersect(a, b) {
  if (!a || !b || a.length < 3 || b.length < 3) return false
  for (let i = 0; i < a.length; i++) if (pointInPolygon(a[i], b)) return true
  for (let i = 0; i < b.length; i++) if (pointInPolygon(b[i], a)) return true
  const ba = pathBounds(a), bb = pathBounds(b)
  return !(ba[1][1] < bb[0][1] || bb[1][1] < ba[0][1] || ba[1][0] < bb[0][0] || bb[1][0] < ba[0][0])
}

// 航道边界：沿中心线按设计宽度生成走廊多边形（左右各半宽），几何变化后重算面积
function corridor(path, widthM) {
  const left = [], right = []
  for (let i = 0; i < path.length; i++) {
    const p = path[i]
    const prev = path[Math.max(0, i - 1)]
    const next = path[Math.min(path.length - 1, i + 1)]
    const k = Math.cos((p[1] * Math.PI) / 180)
    const dx = (next[0] - prev[0]) * 111320 * k
    const dy = (next[1] - prev[1]) * 110570
    const len = Math.sqrt(dx * dx + dy * dy) || 1
    const nx = -dy / len, ny = dx / len
    const half = (widthM || 200) / 2
    left.push([p[0] + (nx * half) / (111320 * k), p[1] + (ny * half) / 110570])
    right.push([p[0] - (nx * half) / (111320 * k), p[1] - (ny * half) / 110570])
  }
  return left.concat(right.reverse()).map(function (p) { return [+p[0].toFixed(6), +p[1].toFixed(6)] })
}

function channelGeo(channelId) {
  const path = []
  authorizedSegments().filter(function (s) { return s.channelId === channelId }).forEach(function (s) {
    ;(s.geoPath || []).forEach(function (p) {
      const last = path[path.length - 1]
      if (!last || Math.abs(last[0] - p[0]) > 1e-9 || Math.abs(last[1] - p[1]) > 1e-9) path.push(p)
    })
  })
  return path
}

function regionOfChannel(c) {
  const segs = authorizedSegments().filter(function (s) { return s.channelId === c.id })
  if (!segs.length) return null
  const width = Math.max.apply(null, segs.map(function (s) { return s.width }))
  const path = corridor(channelGeo(c.id), width)
  return {
    id: 'RG-' + c.id, kind: 'segment', segId: '', channelId: c.id,
    name: c.name + ' · 全段边界', path: path, area: regionArea(path), bounds: pathBounds(path),
    note: '按全段设计宽度 ' + width + ' m 生成，几何变化后自动重算面积'
  }
}

function regionOfSegment(s) {
  const path = corridor(s.geoPath, s.width)
  return {
    id: 'RG-' + s.id, kind: 'segment', segId: s.id, channelId: s.channelId,
    name: s.name + ' · 航段边界', path: path, area: regionArea(path), bounds: pathBounds(path),
    note: '按航段设计宽度 ' + s.width + ' m 生成，里程 ' + s.kmStart + '~' + s.kmEnd
  }
}

const _regions = []
CHANNELS.forEach(function (c) {
  if (authorizedSegments().some(function (s) { return s.channelId === c.id })) {
    const r = regionOfChannel(c)
    if (r) _regions.push(r)
  }
})
SEGMENTS.filter(function (s) { return s.authorized }).forEach(function (s) { _regions.push(regionOfSegment(s)) })

export const REGION_MAP = {}
_regions.forEach(function (r) { REGION_MAP[r.id] = r })
export function regionOf(id) { return REGION_MAP[id] || null }
export const REGION_GROUPS = [
  { label: '航道（全段）', options: _regions.filter(function (r) { return !r.segId }).map(function (r) { return { value: r.id, label: r.name } }) },
  { label: '航段边界', options: _regions.filter(function (r) { return !!r.segId }).map(function (r) { return { value: r.id, label: r.name } }) }
]
export const DEFAULT_REGION = REGION_MAP['RG-CH-XH']

// 两期共同覆盖：A、B 两期测次都覆盖的新海港北段（K0+000~K3+200）
const _chXhGeo = channelGeo('CH-XH')
const _chXhWidth = Math.max.apply(null, authorizedSegments().filter(function (s) { return s.channelId === 'CH-XH' }).map(function (s) { return s.width }))
export const COMMON_COVERAGE = {
  id: 'COV-XH-N',
  name: '两期共同覆盖 · 新海港航道北段',
  path: corridor(_chXhGeo.slice(0, 4), _chXhWidth),
  area: 0,
  note: 'A、B 两期测次均覆盖 K0+000~K3+200；以南仅有单期覆盖，不参与差值计算。'
}
COMMON_COVERAGE.area = regionArea(COMMON_COVERAGE.path)

// ---------------------------------------------------------------- 观测记录与轨迹
function genRecords(base, amp, seed, recStatus) {
  const out = []
  for (let t = dayOffset(-7, 0, 0); t <= dayOffset(0, 23, 0); t += 3600000) {
    const d = new Date(t)
    const h = d.getHours()
    if (h < 6 || h >= 18) continue // 日间逐时采集，夜间不采集（滑块无数据时据此说明）
    const v = base + Math.sin((Math.floor(t / 3600000) + (seed || 0)) * 0.8) * amp
    out.push({ ts: t, value: Math.round(v * 1000) / 1000, status: recStatus || 'ok' })
  }
  return out
}

function mkFixed(o) {
  const records = genRecords(o.base, o.amp, o.seed, o.recStatus || 'ok')
  const last = records.length ? records[records.length - 1] : null
  return Object.assign({
    status: 'ok', digits: 2, unit: 'm', valueLabel: '观测值',
    records: null, observedAt: null, value: null, track: null
  }, o, {
    records: records,
    observedAt: last ? last.ts : null,
    value: last ? last.value : null
  })
}

function pointAt(path, f) {
  const segs = []
  let total = 0
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1], b = path[i]
    const k = Math.cos((((a[1] + b[1]) / 2) * Math.PI) / 180)
    const len = Math.sqrt(Math.pow((b[0] - a[0]) * 111320 * k, 2) + Math.pow((b[1] - a[1]) * 110570, 2))
    segs.push({ a: a, b: b, len: len })
    total += len
  }
  let target = Math.max(0, Math.min(1, f)) * total
  for (let i = 0; i < segs.length; i++) {
    const s = segs[i]
    if (target <= s.len) {
      const r = s.len ? target / s.len : 0
      return [s.a[0] + (s.b[0] - s.a[0]) * r, s.a[1] + (s.b[1] - s.a[1]) * r]
    }
    target -= s.len
  }
  const last = path[path.length - 1]
  return [last[0], last[1]]
}

function makeTrack(path, opts) {
  const out = []
  for (let i = 0; i < opts.count; i++) {
    const ts = opts.start + i * opts.step * 60000
    if (opts.gap && ts > opts.gap[0] && ts < opts.gap[1]) continue // 轨迹中断：不生成点，地图与滑块均不连线
    const p = pointAt(path, i / (opts.count - 1))
    out.push({
      ts: ts,
      lng: +(p[0] + (opts.offLng || 0)).toFixed(6),
      lat: +(p[1] + (opts.offLat || 0)).toFixed(6)
    })
  }
  return out
}

function distanceM(a, b) {
  const k = Math.cos((((a.lat + b.lat) / 2) * Math.PI) / 180)
  const dx = (b.lng - a.lng) * 111320 * k
  const dy = (b.lat - a.lat) * 110570
  return Math.sqrt(dx * dx + dy * dy)
}

function trackMileage(pts) {
  let s = 0
  for (let i = 1; i < (pts || []).length; i++) s += distanceM(pts[i - 1], pts[i])
  return s
}

function mkVessel(o) {
  const track = makeTrack(o.path, { start: o.start, count: o.count, step: o.step, gap: o.gap, offLng: o.offLng, offLat: o.offLat })
  return Object.assign({
    status: 'ok', unit: 'km', digits: 2, valueLabel: '轨迹里程', records: null, observedAt: null, value: null, lng: null, lat: null
  }, o, { track: track, mileageKm: trackMileage(track) / 1000 })
}

const XH_GEO = channelGeo('CH-XH')
const XY_GEO = channelGeo('CH-XY')
const MC_GEO = channelGeo('CH-MC')

export const SPATIAL_OBJECTS = [
  // ---------------------------------------------------------------- 航标（按稳定对象编号）
  mkFixed({
    id: 'HB-001', code: 'HB-001', name: '一号灯浮', theme: 'beacon', kind: 'beacon', segId: 'SG-XH-01',
    lng: 110.2898, lat: 20.0646, base: 0.42, amp: 0.16, seed: 1, unit: 'm', digits: 2,
    valueLabel: '位置偏移（设计坐标）', status: 'ok', sourceKey: 'beacon',
    attrs: [{ k: '灯质', v: '单闪红' }, { k: '灯高', v: '7.2 m' }, { k: '射程', v: '5 n mile' }, { k: '投用日期', v: '2019-05-18' }]
  }),
  mkFixed({
    id: 'HB-002', code: 'HB-002', name: '二号灯浮', theme: 'beacon', kind: 'beacon', segId: 'SG-XH-01',
    lng: 110.2952, lat: 20.0501, base: 0.35, amp: 0.12, seed: 2, unit: 'm', digits: 2,
    valueLabel: '位置偏移（设计坐标）', status: 'ok', sourceKey: 'beacon',
    attrs: [{ k: '灯质', v: '单闪绿' }, { k: '灯高', v: '7.0 m' }, { k: '射程', v: '5 n mile' }, { k: '投用日期', v: '2019-05-18' }]
  }),
  mkFixed({
    id: 'HB-003', code: 'HB-003', name: '三号灯浮', theme: 'beacon', kind: 'beacon', segId: 'SG-XH-01',
    lng: 110.3008, lat: 20.0351, base: 2.3, amp: 0.2, seed: 3, unit: 'm', digits: 2,
    valueLabel: '位置偏移（设计坐标）', status: 'stale', recStatus: 'stale', sourceKey: 'beacon',
    attrs: [{ k: '灯质', v: '单闪红' }, { k: '灯高', v: '6.8 m' }, { k: '射程', v: '4 n mile' }, { k: '最近校准', v: '2026-11-02（超 30 天）' }]
  }),
  mkFixed({
    id: 'HB-004', code: 'HB-004', name: '四号灯浮', theme: 'beacon', kind: 'beacon', segId: 'SG-XH-02',
    lng: 110.3128, lat: 20.0051, base: 0.61, amp: 0.15, seed: 4, unit: 'm', digits: 2,
    valueLabel: '位置偏移（设计坐标）', status: 'ok', sourceKey: 'beacon',
    attrs: [{ k: '灯质', v: '双闪绿' }, { k: '灯高', v: '6.6 m' }, { k: '射程', v: '4 n mile' }, { k: '投用日期', v: '2020-03-11' }]
  }),
  mkFixed({
    id: 'HB-005', code: 'HB-005', name: '五号灯浮（2026 新设）', theme: 'beacon', kind: 'beacon', segId: 'SG-XH-01',
    lng: 110.2925, lat: 20.0560, base: 0.33, amp: 0.1, seed: 5, unit: 'm', digits: 2,
    valueLabel: '位置偏移（设计坐标）', status: 'ok', sourceKey: 'beacon',
    attrs: [{ k: '灯质', v: '单闪黄' }, { k: '灯高', v: '6.4 m' }, { k: '射程', v: '4 n mile' }, { k: '投用日期', v: '2026-06-20' }]
  }),
  mkFixed({
    id: 'HB-018', code: 'HB-018', name: '一号灯浮（秀英）', theme: 'beacon', kind: 'beacon', segId: 'SG-XY-01',
    lng: 110.3205, lat: 20.0245, base: 0.48, amp: 0.14, seed: 6, unit: 'm', digits: 2,
    valueLabel: '位置偏移（设计坐标）', status: 'ok', sourceKey: 'beacon',
    attrs: [{ k: '灯质', v: '单闪黄' }, { k: '灯高', v: '5.4 m' }, { k: '射程', v: '3 n mile' }]
  }),
  mkFixed({
    id: 'HB-021', code: 'HB-021', name: '港池口灯桩', theme: 'beacon', kind: 'beacon', segId: 'SG-XY-01',
    lng: 110.3155, lat: 20.0345, base: 0.78, amp: 0.2, seed: 7, unit: 'm', digits: 2,
    valueLabel: '位置偏移（设计坐标）', status: 'unknown', recStatus: 'unknown', sourceKey: 'beacon',
    attrs: [{ k: '灯质', v: '定红' }, { k: '灯高', v: '8.1 m' }, { k: '备注', v: '2026-12 起未回传校准记录' }]
  }),
  mkFixed({
    id: 'HB-031', code: 'HB-031', name: '马村进口灯浮', theme: 'beacon', kind: 'beacon', segId: 'SG-MC-01',
    lng: 110.1584, lat: 19.9504, base: 0.52, amp: 0.15, seed: 8, unit: 'm', digits: 2,
    valueLabel: '位置偏移（设计坐标）', status: 'ok', sourceKey: 'beacon',
    attrs: [{ k: '灯质', v: '单闪红' }, { k: '灯高', v: '6.0 m' }, { k: '射程', v: '4 n mile' }]
  }),
  mkFixed({
    id: 'HB-032', code: 'HB-032', name: '马村口灯桩', theme: 'beacon', kind: 'beacon', segId: 'SG-MC-01',
    lng: 110.1710, lat: 19.9375, base: 0.66, amp: 0.18, seed: 9, unit: 'm', digits: 2,
    valueLabel: '位置偏移（设计坐标）', status: 'ok', sourceKey: 'beacon',
    attrs: [{ k: '灯质', v: '单闪绿' }, { k: '灯高', v: '6.2 m' }, { k: '射程', v: '4 n mile' }]
  }),

  // ---------------------------------------------------------------- 航道尺度（确认断面）
  mkFixed({
    id: 'CH-SEC-XH01', code: 'SEC-XH-01', name: '新海港 K1+200 断面', theme: 'channel', kind: 'section', segId: 'SG-XH-01',
    lng: 110.2902, lat: 20.0625, base: 12.42, amp: 0.04, seed: 11, unit: 'm', digits: 2,
    valueLabel: '维护水深（理论最低潮面）', status: 'ok', sourceKey: 'survey',
    attrs: [{ k: '断面编号', v: '2026-S12' }, { k: '设计水深', v: '12.5 m' }, { k: '测次', v: '2026-11 多波束' }, { k: '断面映射', v: '2025-S12 ↔ 2026-S12（已确认）' }]
  }),
  mkFixed({
    id: 'CH-SEC-XH03', code: 'SEC-XH-03', name: '新海港 K2+600 断面', theme: 'channel', kind: 'section', segId: 'SG-XH-01',
    lng: 110.3000, lat: 20.0360, base: 12.31, amp: 0.05, seed: 12, unit: 'm', digits: 2,
    valueLabel: '维护水深（理论最低潮面）', status: 'ok', sourceKey: 'survey',
    attrs: [{ k: '断面编号', v: '2026-S13' }, { k: '设计水深', v: '12.5 m' }, { k: '测次', v: '2026-11 多波束' }, { k: '断面映射', v: '2025-S13 ↔ 2026-S13（已确认）' }]
  }),
  mkFixed({
    id: 'CH-SEC-XH02', code: 'SEC-XH-02', name: '新海港 K4+800 断面', theme: 'channel', kind: 'section', segId: 'SG-XH-02',
    lng: 110.3105, lat: 20.0115, base: 12.38, amp: 0.04, seed: 13, unit: 'm', digits: 2,
    valueLabel: '维护水深（理论最低潮面）', status: 'ok', sourceKey: 'survey',
    attrs: [{ k: '断面编号', v: '2026-S14' }, { k: '设计水深', v: '12.5 m' }, { k: '测次', v: '2026-11 多波束' }, { k: '断面映射', v: '2025-S14 ↔ 2026-S14（已确认）' }]
  }),
  mkFixed({
    id: 'CH-SEC-XY01', code: 'SEC-XY-01', name: '秀英 K1+600 断面', theme: 'channel', kind: 'section', segId: 'SG-XY-01',
    lng: 110.3195, lat: 20.0270, base: 10.36, amp: 0.05, seed: 14, unit: 'm', digits: 2,
    valueLabel: '维护水深（理论最低潮面）', status: 'ok', sourceKey: 'survey',
    attrs: [{ k: '断面编号', v: '2026-XY-06' }, { k: '设计水深', v: '10.5 m' }, { k: '测次', v: '2026-11 单波束' }]
  }),

  // ---------------------------------------------------------------- 水文气象（同站同要素同口径）
  mkFixed({
    id: 'ST-TIDE-02', code: 'ST-TIDE-02', name: '新海潮位站', theme: 'hydro', kind: 'station', segId: 'SG-XH-01',
    lng: 110.2955, lat: 20.0490, base: 1.42, amp: 0.22, seed: 21, unit: 'm', digits: 2,
    valueLabel: '潮位（日均）', status: 'ok', sourceKey: 'station',
    attrs: [{ k: '要素', v: '潮位' }, { k: '聚合口径', v: '日均（每小时 1 次）' }, { k: '基准', v: '理论最低潮面' }, { k: '站点类型', v: '潮位站' }]
  }),
  mkFixed({
    id: 'ST-TIDE-03', code: 'ST-TIDE-03', name: '新海南潮位站', theme: 'hydro', kind: 'station', segId: 'SG-XH-01',
    lng: 110.2985, lat: 20.0405, base: 1.38, amp: 0.2, seed: 22, unit: 'm', digits: 2,
    valueLabel: '潮位（日均）', status: 'ok', sourceKey: 'station',
    attrs: [{ k: '要素', v: '潮位' }, { k: '聚合口径', v: '日均（每小时 1 次）' }, { k: '基准', v: '理论最低潮面' }, { k: '站点类型', v: '潮位站' }]
  }),
  mkFixed({
    id: 'ST-WIND-01', code: 'ST-WIND-01', name: '新海风速站', theme: 'hydro', kind: 'station', segId: 'SG-XH-01',
    lng: 110.2932, lat: 20.0566, base: 6.3, amp: 1.2, seed: 23, unit: 'm/s', digits: 1,
    valueLabel: '风速（10 分钟平均）', status: 'ok', sourceKey: 'station',
    attrs: [{ k: '要素', v: '风速' }, { k: '聚合口径', v: '10 分钟平均' }, { k: '站点类型', v: '气象站' }]
  }),

  // ---------------------------------------------------------------- 工作船舶（轨迹）
  mkVessel({
    id: 'VES-01', code: 'VES-0912', name: '海巡 0912', theme: 'vessel', kind: 'vessel', segId: 'SG-XH-01',
    path: XH_GEO, start: dayOffset(-2, 9, 0), count: 108, step: 20,
    gap: [dayOffset(-2, 18, 0), dayOffset(-2, 21, 0)], offLng: 0.00015,
    sourceKey: 'vessel',
    attrs: [{ k: '船舶类型', v: '巡逻船' }, { k: '轨迹间隔', v: '20 分钟' }, { k: '轨迹中断', v: '2026-12-01 18:00–21:00（设备关机）' }]
  }),
  mkVessel({
    id: 'VES-02', code: 'VES-0207', name: '养护作业 01', theme: 'vessel', kind: 'vessel', segId: 'SG-XY-01',
    path: XY_GEO, start: dayOffset(-2, 8, 30), count: 96, step: 22, offLng: -0.00012,
    sourceKey: 'vessel',
    attrs: [{ k: '船舶类型', v: '养护作业船' }, { k: '轨迹间隔', v: '22 分钟' }, { k: '作业任务', v: '秀英港航道扫测' }]
  }),
  mkVessel({
    id: 'VES-03', code: 'VES-0311', name: '测量船 01', theme: 'vessel', kind: 'vessel', segId: 'SG-MC-01',
    path: MC_GEO, start: dayOffset(-2, 10, 0), count: 80, step: 28, offLng: 0.0001,
    sourceKey: 'vessel',
    attrs: [{ k: '船舶类型', v: '测量船' }, { k: '轨迹间隔', v: '28 分钟' }, { k: '作业任务', v: '马村港断面复测' }]
  }),

  // ---------------------------------------------------------------- 视频点位（按主题单列）
  {
    id: 'VID-01', code: 'VID-01', name: '新海港航道口摄像机', theme: 'video', kind: 'camera', segId: 'SG-XH-01',
    lng: 110.3014, lat: 20.0334, status: 'ok', sourceKey: 'video', unit: '', digits: 0,
    valueLabel: '视频点位', records: null, observedAt: null, value: null, track: null,
    attrs: [{ k: '点位类型', v: '航道口全景' }, { k: '覆盖说明', v: 'K0+000~K3+200 航道口及一号灯浮水域' }, { k: '授权范围', v: '航道养护（有效）' }]
  },
  {
    id: 'VID-05', code: 'VID-05', name: '新海港南段摄像机', theme: 'video', kind: 'camera', segId: 'SG-XH-02',
    lng: 110.3128, lat: 20.0045, status: 'ok', sourceKey: 'video', unit: '', digits: 0,
    valueLabel: '视频点位', records: null, observedAt: null, value: null, track: null,
    attrs: [{ k: '点位类型', v: '航道南段' }, { k: '覆盖说明', v: 'K3+200~K6+500 南段及四号灯浮水域' }, { k: '授权范围', v: '未申请共享' }]
  },
  {
    id: 'VID-02', code: 'VID-02', name: '秀英港区摄像机', theme: 'video', kind: 'camera', segId: 'SG-XY-01',
    lng: 110.3212, lat: 20.0214, status: 'ok', sourceKey: 'video', unit: '', digits: 0,
    valueLabel: '视频点位', records: null, observedAt: null, value: null, track: null,
    attrs: [{ k: '点位类型', v: '港区全景' }, { k: '覆盖说明', v: '秀英港 K0+000~K2+800 及港池口' }, { k: '授权范围', v: '航道养护（有效）' }]
  },
  {
    id: 'VID-03', code: 'VID-03', name: '马村港区摄像机', theme: 'video', kind: 'camera', segId: 'SG-MC-01',
    lng: 110.1762, lat: 19.9336, status: 'ok', sourceKey: 'video', unit: '', digits: 0,
    valueLabel: '视频点位', records: null, observedAt: null, value: null, track: null,
    attrs: [{ k: '点位类型', v: '进港口门' }, { k: '覆盖说明', v: '马村港进港航道口及一号灯浮水域' }, { k: '授权范围', v: '航道养护（有效）' }]
  }
]

export const OBJECT_MAP = {}
SPATIAL_OBJECTS.forEach(function (o) { OBJECT_MAP[o.id] = o })
export function objectById(id) { return OBJECT_MAP[id] || null }

const _srcKeys = []
SPATIAL_OBJECTS.forEach(function (o) { if (_srcKeys.indexOf(o.sourceKey) < 0) _srcKeys.push(o.sourceKey) })
export const SOURCE_OPTIONS = [{ value: 'all', label: '全部来源' }].concat(_srcKeys.map(function (k) {
  const s = sourceOf(k)
  return { value: k, label: s.name + '（' + s.version + '）' }
}))

export const DEFAULT_WINDOW = { from: dayOffset(-2, 8, 0), to: dayOffset(0, 8, 0) }

// ---------------------------------------------------------------- 轨迹片段（只保留与查询时段相交、且落在选区内的部分）
export function trackFragments(obj, from, to, region) {
  if (!obj || !obj.track) return []
  const pts = obj.track.filter(function (p) { return p.ts >= from && p.ts <= to })
  const runs = []
  let cur = []
  pts.forEach(function (p) {
    const inside = !region || pointInPolygon([p.lng, p.lat], region.path)
    if (!inside) {
      if (cur.length) { runs.push(cur); cur = [] }
      return
    }
    if (cur.length && p.ts - cur[cur.length - 1].ts > 45 * 60000) { runs.push(cur); cur = [] }
    cur.push(p)
  })
  if (cur.length) runs.push(cur)
  return runs.filter(function (r) { return r.length >= 2 }).map(function (r) {
    return {
      objectId: obj.id, name: obj.name,
      path: r.map(function (p) { return [p.lng, p.lat] }),
      from: r[0].ts, to: r[r.length - 1].ts, points: r.length
    }
  })
}

// ---------------------------------------------------------------- 视频监测结果（授权状态三态分开）
export const CAMERAS = {
  'VID-01': {
    coverage: '新海港航道 K0+000~K3+200 航道口、一号灯浮水域',
    auth: '授权有效（航道养护）',
    clips: [
      { start: dayOffset(-1, 9, 0), end: dayOffset(-1, 9, 45), status: 'available', index: 'IDX-VID01-0900', title: '航道口全景（45 分钟）' },
      { start: dayOffset(-1, 16, 20), end: dayOffset(-1, 17, 5), status: 'available', index: 'IDX-VID01-1620', title: '一号灯浮水域（45 分钟）' },
      { start: dayOffset(0, 6, 30), end: dayOffset(0, 7, 0), status: 'noperm', index: 'IDX-VID01-0630', title: '夜航时段（需授权）' }
    ]
  },
  'VID-05': {
    coverage: '新海港航道 K3+200~K6+500 南段、四号灯浮水域',
    auth: '无调阅权限（未申请共享）',
    clips: [
      { start: dayOffset(-1, 10, 0), end: dayOffset(-1, 11, 0), status: 'noperm', index: 'IDX-VID05-1000', title: '南段航道（需授权）' }
    ]
  },
  'VID-02': {
    coverage: '秀英港 K0+000~K2+800 及港池口',
    auth: '授权有效（航道养护）',
    clips: [
      { start: dayOffset(-3, 8, 0), end: dayOffset(-3, 9, 0), status: 'available', index: 'IDX-VID02-0800', title: '港池口全景（60 分钟）' }
    ]
  },
  'VID-03': {
    coverage: '马村港进港航道口、一号灯浮水域',
    auth: '授权有效（航道养护）',
    clips: []
  }
}

export function videoRowsFor(region, from, to) {
  const rows = []
  SPATIAL_OBJECTS.filter(function (o) { return o.theme === 'video' }).forEach(function (o) {
    if (region && !pointInPolygon([o.lng, o.lat], region.path)) return
    const info = CAMERAS[o.id] || { coverage: '—', auth: '—', clips: [] }
    const clips = (info.clips || []).filter(function (c) { return c.end >= from && c.start <= to })
    const avail = clips.filter(function (c) { return c.status === 'available' })[0]
    const deny = clips.filter(function (c) { return c.status === 'noperm' })[0]
    let out = {
      id: o.id, code: o.code, name: o.name, lng: o.lng, lat: o.lat, segId: o.segId,
      coverage: info.coverage, auth: info.auth,
      status: 'norec', statusText: '无录像', sym: '–', tone: 'mute',
      clipText: '—', clipIndex: '', canView: false,
      note: '查询时段内无录像索引（平台仅保留最近 72 小时，并按事件触发录制）。',
      sourceKey: 'video'
    }
    if (avail) {
      out = Object.assign(out, {
        status: 'ok', statusText: '可调阅', sym: '✓', tone: 'ok',
        clipText: fmtDateTime(avail.start) + ' ~ ' + fmtTime(avail.end),
        clipIndex: avail.index, canView: true,
        note: '存在可访问索引 ' + avail.index + '（' + avail.title + '）；仅提供索引与时间段，演示系统不播放视频流。'
      })
    } else if (deny) {
      out = Object.assign(out, {
        status: 'noperm', statusText: '无调阅权限', sym: '⊘', tone: 'warn',
        clipText: '—（无权限，不展示片段内容）', clipIndex: '', canView: false,
        note: '该摄像点未获得调阅授权；授权前不返回索引、片段与画面，请向视频监控平台申请。'
      })
    }
    rows.push(out)
  })
  return rows
}

// ---------------------------------------------------------------- 时空查询
function fmtGap(ms) {
  const h = Math.floor(ms / 3600000)
  const m = Math.round((ms % 3600000) / 60000)
  return (h ? h + ' 小时 ' : '') + (m ? m + ' 分' : '')
}

export function querySpatial(params) {
  const theme = params.theme || 'all'
  const region = params.region
  const from = params.from
  const to = params.to
  const statuses = params.statuses || []
  const sourceKey = params.sourceKey || 'all'
  const onlyTrack = !!params.onlyTrack
  const rows = []
  const trackClips = []
  const themeCounts = {}
  let recordCount = 0
  if (!region) {
    return { objects: [], trackClips: [], objectCount: 0, recordCount: 0, themeCounts: {}, videoRows: [] }
  }
  SPATIAL_OBJECTS.forEach(function (o) {
    if (theme !== 'all' && o.theme !== theme) return
    if (sourceKey !== 'all' && o.sourceKey !== sourceKey) return
    if (onlyTrack && !(o.track && o.track.length)) return
    if (statuses.length && statuses.indexOf(o.status) < 0) return

    if (o.track) {
      const inRange = o.track.filter(function (p) {
        return p.ts >= from && p.ts <= to && pointInPolygon([p.lng, p.lat], region.path)
      })
      if (!inRange.length) return
      const frags = trackFragments(o, from, to, region)
      frags.forEach(function (f) { trackClips.push(f) })
      recordCount += inRange.length
      const km = trackMileage(inRange) / 1000
      rows.push({
        id: o.id, code: o.code, name: o.name, theme: o.theme, themeName: themeName(o.theme),
        segId: o.segId, segName: segmentName(o.segId), lng: null, lat: null,
        status: 'ok', statusText: STATUS.ok.text, statusSym: STATUS.ok.sym, statusTone: STATUS.ok.tone,
        sourceKey: o.sourceKey, sourceName: sourceOf(o.sourceKey).name, sourceId: sourceOf(o.sourceKey).id,
        timeText: frags.length ? fmtDateTime(frags[0].from) + ' ~ ' + fmtTime(frags[frags.length - 1].to) : '—（期内无相交片段）',
        locText: '轨迹 ' + frags.length + ' 段 · ' + inRange.length + ' 点 · ' + segmentKm(o.segId),
        valueText: num(km, 2) + ' km（轨迹里程）',
        unit: 'km', digits: 2, recordCount: inRange.length,
        firstAt: inRange[0].ts, observedAt: inRange[inRange.length - 1].ts,
        track: o.track, trackPoints: inRange.length, attrs: o.attrs || [], valueLabel: o.valueLabel
      })
    } else {
      if (!pointInPolygon([o.lng, o.lat], region.path)) return
      const recs = (o.records || []).filter(function (r) { return r.ts >= from && r.ts <= to })
      recordCount += recs.length
      const last = recs.length ? recs[recs.length - 1] : null
      const rowStatus = last ? (last.status || o.status) : 'noobs'
      const s = statusOf(rowStatus)
      rows.push({
        id: o.id, code: o.code, name: o.name, theme: o.theme, themeName: themeName(o.theme),
        segId: o.segId, segName: segmentName(o.segId), lng: o.lng, lat: o.lat,
        status: rowStatus, statusText: s.text, statusSym: s.sym, statusTone: s.tone,
        sourceKey: o.sourceKey, sourceName: sourceOf(o.sourceKey).name, sourceId: sourceOf(o.sourceKey).id,
        timeText: last ? fmtDateTime(last.ts) : '—（期内无观测）',
        locText: o.lng.toFixed(4) + ', ' + o.lat.toFixed(4) + ' · ' + segmentKm(o.segId),
        valueText: last ? num(last.value, o.digits == null ? 2 : o.digits) + (o.unit ? ' ' + o.unit : '') : '—',
        unit: o.unit, digits: o.digits, recordCount: recs.length,
        firstAt: last ? last.ts : null, observedAt: last ? last.ts : null,
        track: null, trackPoints: 0, attrs: o.attrs || [], valueLabel: o.valueLabel
      })
    }
    themeCounts[o.theme] = (themeCounts[o.theme] || 0) + 1
  })
  rows.sort(function (a, b) {
    if (a.theme !== b.theme) return SPATIAL_THEMES.findIndex(function (t) { return t.id === a.theme }) - SPATIAL_THEMES.findIndex(function (t) { return t.id === b.theme })
    return a.code < b.code ? -1 : 1
  })
  return {
    objects: rows,
    trackClips: trackClips,
    objectCount: rows.length,
    recordCount: recordCount,
    themeCounts: themeCounts,
    videoRows: videoRowsFor(region, from, to)
  }
}

export function hourlyState(obj, ts, region) {
  const end = ts + 3600000
  if (!obj) return { hasData: false, text: '无数据', sym: '–', tone: 'mute', valueText: '—', note: '未选择对象。', ts: ts }
  if (obj.theme === 'video') {
    return { hasData: false, text: '视频点位', sym: '▣', tone: 'info', valueText: '—', note: '视频点位不产生逐时观测值；请在「视频监测」页查看授权状态与录像范围。', ts: ts }
  }
  const s = statusOf(obj.status)
  if (obj.track) {
    const all = obj.track
    const inHour = all.filter(function (p) {
      return p.ts >= ts && p.ts < end && (!region || pointInPolygon([p.lng, p.lat], region.path))
    })
    if (!inHour.length) {
      let before = null, after = null
      all.forEach(function (p) {
        if (p.ts < ts && (!before || p.ts > before.ts)) before = p
        if (p.ts >= end && (!after || p.ts < after.ts)) after = p
      })
      let note = '该小时无轨迹点（船舶未上报或不在选区）。'
      if (before && after && after.ts - before.ts > 45 * 60000) {
        note = '轨迹中断：相邻轨迹点间隔 ' + fmtGap(after.ts - before.ts) + '；地图不跨缺口连线，也不插值。'
      } else if (region && before && after &&
        !pointInPolygon([before.lng, before.lat], region.path) &&
        !pointInPolygon([after.lng, after.lat], region.path)) {
        note = '该小时船舶位于选区外，不计入本次查询结果。'
      }
      return { hasData: false, text: '无数据', sym: '–', tone: 'mute', valueText: '—', note: note, ts: ts, lng: null, lat: null }
    }
    const p = inHour[inHour.length - 1]
    return {
      hasData: true, text: '有轨迹', sym: '●', tone: 'ok', statusTone: s.tone,
      valueText: p.lng.toFixed(4) + ', ' + p.lat.toFixed(4),
      note: '取该小时最后一个轨迹点（' + fmtTime(p.ts) + '）；轨迹中断处不连线。',
      ts: ts, lng: p.lng, lat: p.lat
    }
  }
  const recs = (obj.records || []).filter(function (r) { return r.ts >= ts && r.ts < end })
  if (!recs.length) {
    const h = new Date(ts).getHours()
    const note = h < 6 || h >= 18
      ? '该小时无观测记录：06:00–18:00 每小时采集 1 次，夜间不采集；留空不插值。'
      : '该小时无观测记录（设备可能离线或补测中）；留空不插值。'
    return { hasData: false, text: '无数据', sym: '–', tone: 'mute', valueText: '—', note: note, ts: ts, statusTone: 'noobs' }
  }
  const r = recs[recs.length - 1]
  return {
    hasData: true, text: s.text, sym: s.sym, tone: s.tone, statusTone: s.tone,
    valueText: num(r.value, obj.digits == null ? 2 : obj.digits) + (obj.unit ? ' ' + obj.unit : ''),
    note: '观测时刻 ' + fmtDateTime(r.ts) + '；' + (obj.valueLabel || '观测值'),
    ts: ts, lng: obj.lng, lat: obj.lat
  }
}

// ---------------------------------------------------------------- 双期对比
export const PERIODS = [
  { id: 'P2025-06', short: '2025-06', label: '2025 年 6 月测次', run: '2025-06-26 测次', from: dt(2025, 6, 20), to: dt(2025, 6, 30) },
  { id: 'P2025-12', short: '2025-12', label: '2025 年 12 月测次', run: '2025-12-18 测次', from: dt(2025, 12, 12), to: dt(2025, 12, 24) },
  { id: 'P2026-06', short: '2026-06', label: '2026 年 6 月测次', run: '2026-06-22 测次', from: dt(2026, 6, 16), to: dt(2026, 6, 28) },
  { id: 'P2026-12', short: '2026-12', label: '2026 年 12 月测次', run: '2026-12-16 测次', from: dt(2026, 12, 10), to: dt(2026, 12, 22) }
]
export const PERIOD_OPTIONS = PERIODS.map(function (p) { return { value: p.id, label: p.label + '（' + p.run + '）' } })
export function periodOf(id) { return PERIODS.filter(function (p) { return p.id === id })[0] || PERIODS[1] }

export const COMPARE_METRICS = [
  {
    id: 'M-BEACON-OFF', theme: 'beacon', name: '位置偏移', unit: 'm', digits: 2, better: 'lower',
    match: '按稳定对象编号匹配（HB-xxx）；不按灯浮名称或临时编号匹配',
    srcA: 'BMS-2025.11', srcB: 'BMS-2026.11',
    legend: [
      { label: '≤ 0.50 m', max: 0.5, color: '#019c6c' },
      { label: '0.50–1.50 m', min: 0.5, max: 1.5, color: '#e6a20b' },
      { label: '> 1.50 m', min: 1.5, color: '#e04a4a' }
    ],
    note: '位置偏移为实测坐标与设计坐标的平面距离，CGCS2000 投影计算。'
  },
  {
    id: 'M-CHN-DEPTH', theme: 'channel', name: '维护水深', unit: 'm', digits: 2, better: 'higher',
    match: '按已确认断面映射匹配（2025-S12 ↔ 2026-S12）；同断面、同基准才计算差值',
    srcA: 'SUR-2025.11', srcB: 'SUR-2026.11',
    legend: [
      { label: '≥ 12.50 m', min: 12.5, color: '#019c6c' },
      { label: '11.50–12.50 m', min: 11.5, max: 12.5, color: '#e6a20b' },
      { label: '< 11.50 m', max: 11.5, color: '#e04a4a' }
    ],
    note: '维护水深统一折算到理论最低潮面；基准不一致且缺转换关系的断面判为不可比。'
  },
  {
    id: 'M-HYDRO-TIDE', theme: 'hydro', name: '平均潮位', unit: 'm', digits: 2, better: 'none',
    match: '同站（潮位站）、同要素（潮位）、同聚合口径（日均）匹配',
    srcA: 'STM-2025.12', srcB: 'STM-2026.12',
    legend: [
      { label: '≥ 1.45 m', min: 1.45, color: '#019c6c' },
      { label: '1.35–1.45 m', min: 1.35, max: 1.45, color: '#e6a20b' },
      { label: '< 1.35 m', max: 1.35, color: '#e04a4a' }
    ],
    note: '聚合口径不同（日均 vs 小时均值）的站点判为不可比，保留两期原始值。'
  },
  {
    id: 'M-VESSEL-KM', theme: 'vessel', name: '本期里程', unit: 'km', digits: 1, better: 'higher',
    match: '同一船舶、同期（各期首尾 30 天）可用轨迹累计里程；无轨迹则不计入',
    srcA: 'VES-2025.12', srcB: 'VES-2026.12',
    legend: [
      { label: '≥ 16.0 km', min: 16, color: '#019c6c' },
      { label: '12.0–16.0 km', min: 12, max: 16, color: '#e6a20b' },
      { label: '< 12.0 km', max: 12, color: '#e04a4a' }
    ],
    note: '里程按同期可用轨迹累计；轨迹覆盖不足的行在「覆盖」列注明，不按 0 处理。'
  }
]
export function metricById(id) {
  return COMPARE_METRICS.filter(function (m) { return m.id === id })[0] || null
}
export function metricsOfTheme(theme) {
  return COMPARE_METRICS.filter(function (m) { return m.theme === theme })
}
export function valueClass(metric, v) {
  if (v == null || !metric) return null
  for (let i = 0; i < metric.legend.length; i++) {
    const b = metric.legend[i]
    if ((b.min == null || v >= b.min) && (b.max == null || v <= b.max)) return b
  }
  return metric.legend[metric.legend.length - 1]
}

// 各期值放在同一张表里：A/B 任选两期都能算，趋势图也直接取这张表，缺期一律 null（不插值）
const COMPARE_SEED = {
  'M-BEACON-OFF': [
    { id: 'HB-001', name: '一号灯浮', segId: 'SG-XH-01', lng: 110.2898, lat: 20.0646, coverage: 100, values: { 'P2025-06': 0.50, 'P2025-12': 0.42, 'P2026-06': 0.55, 'P2026-12': 0.48 } },
    { id: 'HB-002', name: '二号灯浮', segId: 'SG-XH-01', lng: 110.2952, lat: 20.0501, coverage: 100, values: { 'P2025-06': 0.38, 'P2025-12': 0.35, 'P2026-06': 0.47, 'P2026-12': 0.61 } },
    { id: 'HB-003', name: '三号灯浮', segId: 'SG-XH-01', lng: 110.3008, lat: 20.0351, coverage: 100, values: { 'P2025-06': 0.49, 'P2025-12': 0.52, 'P2026-06': 0.71, 'P2026-12': 2.35 }, note: 'B 期偏移显著增大，需现场复核' },
    { id: 'HB-007', name: '六号灯浮', segId: 'SG-XH-01', lng: 110.2975, lat: 20.0470, coverage: 100, values: { 'P2025-06': 0.36, 'P2025-12': 0.33, 'P2026-06': 0.41, 'P2026-12': null }, note: 'B 期未观测（缺测）' },
    { id: 'HB-005', name: '五号灯浮（2026 新设）', segId: 'SG-XH-01', lng: 110.2925, lat: 20.0560, coverage: 100, values: { 'P2025-06': null, 'P2025-12': null, 'P2026-06': 0.31, 'P2026-12': 0.35 } },
    { id: 'HB-006', name: '六号灯浮（已撤除）', segId: 'SG-XH-01', lng: 110.2935, lat: 20.0585, coverage: 100, values: { 'P2025-06': 0.44, 'P2025-12': 0.46, 'P2026-06': null, 'P2026-12': null } },
    { id: 'HB-004', name: '四号灯浮', segId: 'SG-XH-02', lng: 110.3128, lat: 20.0051, coverage: 100, values: { 'P2025-06': 0.42, 'P2025-12': 0.40, 'P2026-06': 0.50, 'P2026-12': 0.47 } }
  ],
  'M-CHN-DEPTH': [
    { id: 'CH-SEC-XH01', name: '新海港 K1+200 断面', segId: 'SG-XH-01', lng: 110.2902, lat: 20.0625, coverage: 100, values: { 'P2025-06': 12.52, 'P2025-12': 12.42, 'P2026-06': 12.36, 'P2026-12': 12.28 } },
    { id: 'CH-SEC-XH06', name: '新海港 K1+800 断面', segId: 'SG-XH-01', lng: 110.2938, lat: 20.0548, coverage: 100, values: { 'P2025-06': 12.44, 'P2025-12': 12.35, 'P2026-06': 12.29, 'P2026-12': null }, note: 'B 期未观测（缺测）' },
    { id: 'CH-SEC-XH03', name: '新海港 K2+600 断面', segId: 'SG-XH-01', lng: 110.3000, lat: 20.0360, coverage: 100, incomparable: true, missing: ['水深基准转换关系'], datumA: '理论最低潮面（2025 版）', datumB: '1985 国家高程基准', values: { 'P2025-06': 12.46, 'P2025-12': 12.31, 'P2026-06': 12.22, 'P2026-12': 12.12 }, note: 'B 期改用 1985 国家高程基准，缺转换关系，不计算差值' },
    { id: 'CH-SEC-XH04', name: 'K2+900 断面（2026 新增）', segId: 'SG-XH-01', lng: 110.3012, lat: 20.0322, coverage: 100, values: { 'P2025-06': null, 'P2025-12': null, 'P2026-06': 12.20, 'P2026-12': 12.18 } },
    { id: 'CH-SEC-XH05', name: 'K0+300 断面（已撤除）', segId: 'SG-XH-01', lng: 110.2872, lat: 20.0692, coverage: 100, values: { 'P2025-06': 12.45, 'P2025-12': 12.36, 'P2026-06': null, 'P2026-12': null } },
    { id: 'CH-SEC-XH02', name: '新海港 K4+800 断面', segId: 'SG-XH-02', lng: 110.3105, lat: 20.0115, coverage: 100, values: { 'P2025-06': 12.48, 'P2025-12': 12.38, 'P2026-06': 12.30, 'P2026-12': 12.24 } }
  ],
  'M-HYDRO-TIDE': [
    { id: 'ST-TIDE-02', name: '新海潮位站', segId: 'SG-XH-01', lng: 110.2955, lat: 20.0490, coverage: 100, values: { 'P2025-06': 1.45, 'P2025-12': 1.42, 'P2026-06': 1.39, 'P2026-12': 1.44 } },
    { id: 'ST-TIDE-03', name: '新海南潮位站', segId: 'SG-XH-01', lng: 110.2985, lat: 20.0405, coverage: 100, incomparable: true, missing: ['聚合口径（A 日均 / B 小时均值）'], values: { 'P2025-06': 1.41, 'P2025-12': 1.38, 'P2026-06': 1.34, 'P2026-12': 1.31 }, note: 'B 期改用小时均值，聚合口径不同，不计算差值' },
    { id: 'ST-TIDE-04', name: '新海北潮位站（2026 新增）', segId: 'SG-XH-01', lng: 110.3020, lat: 20.0305, coverage: 100, values: { 'P2025-06': null, 'P2025-12': null, 'P2026-06': 1.40, 'P2026-12': 1.43 } },
    { id: 'ST-TIDE-05', name: '老港池潮位站（已撤除）', segId: 'SG-XH-01', lng: 110.2940, lat: 20.0555, coverage: 100, values: { 'P2025-06': 1.43, 'P2025-12': 1.40, 'P2026-06': null, 'P2026-12': null } },
    { id: 'ST-TIDE-06', name: '新海港南潮位站', segId: 'SG-XH-02', lng: 110.3120, lat: 20.0120, coverage: 100, values: { 'P2025-06': 1.37, 'P2025-12': 1.34, 'P2026-06': 1.31, 'P2026-12': 1.29 } }
  ],
  'M-VESSEL-KM': [
    { id: 'VES-01', name: '海巡 0912', segId: 'SG-XH-01', lng: 110.2950, lat: 20.0500, coverage: 92, values: { 'P2025-06': 16.2, 'P2025-12': 18.4, 'P2026-06': 15.8, 'P2026-12': 16.9 } },
    { id: 'VES-04', name: '养护作业 02（2026 新增）', segId: 'SG-XH-01', lng: 110.3000, lat: 20.0400, coverage: 100, values: { 'P2025-06': null, 'P2025-12': null, 'P2026-06': 12.4, 'P2026-12': 13.1 } },
    { id: 'VES-05', name: '测量船 02（已撤除）', segId: 'SG-XH-01', lng: 110.2920, lat: 20.0580, coverage: 100, values: { 'P2025-06': 9.8, 'P2025-12': 10.2, 'P2026-06': null, 'P2026-12': null } },
    { id: 'VES-06', name: '养护作业 03', segId: 'SG-XH-02', lng: 110.3110, lat: 20.0130, coverage: 62, values: { 'P2025-06': 11.4, 'P2025-12': 11.9, 'P2026-06': 12.1, 'P2026-12': 11.6 } }
  ]
}

const VERDICTS = {
  ok: { code: 'ok', text: '可比', sym: '✓', tone: 'ok' },
  incomparable: { code: 'incomparable', text: '不可比', sym: '≠', tone: 'warn' },
  missing: { code: 'missing', text: '缺测', sym: '—', tone: 'mute' },
  added: { code: 'added', text: '新增', sym: '＋', tone: 'info' },
  removed: { code: 'removed', text: '撤除', sym: '－', tone: 'mute' }
}

const COMPARE_CHECKS = {
  'M-BEACON-OFF': [
    ck('crs', '坐标参考', '两期均为 CGCS2000', 'ok', '高斯-克吕格投影 0.5° 带'),
    ck('transform', '坐标转换', '两期无需转换', 'ok', 'B 期已由独立坐标转换并记录参数 GP-2026-02'),
    ck('datum', '水深/水位基准', '本主题不涉及', 'ok', '航标位置为平面坐标，不涉及水深基准'),
    ck('unit', '单位', '两期均为 m', 'ok', ''),
    ck('period', '时段', '各期同月、同观测频次', 'ok', ''),
    ck('coverage', '覆盖质量', '共同覆盖 ≥ 90%', 'warn', '仅对共同覆盖部分计算差值，覆盖外对象单列')
  ],
  'M-CHN-DEPTH': [
    ck('crs', '坐标参考', '两期均为 CGCS2000', 'ok', ''),
    ck('transform', '坐标转换', '两期无需转换', 'ok', '断面定位点已统一到 CGCS2000'),
    ck('datum', '水深基准', '两期同为理论最低潮面', 'bad', 'K2+600 断面 B 期改用 1985 国家高程基准，缺转换关系'),
    ck('unit', '单位', '两期均为 m', 'ok', ''),
    ck('period', '时段', '同月同期', 'ok', ''),
    ck('coverage', '覆盖质量', '共同覆盖 ≥ 90%', 'warn', '仅对共同覆盖部分计算差值，覆盖外断面单列')
  ],
  'M-HYDRO-TIDE': [
    ck('crs', '坐标参考', '两期均为 CGCS2000', 'ok', '站点位置不参与差值'),
    ck('transform', '坐标转换', '两期无需转换', 'ok', ''),
    ck('datum', '水位基准', '两期同为理论最低潮面', 'ok', ''),
    ck('unit', '单位', '两期均为 m', 'ok', ''),
    ck('period', '时段', '同月同期', 'ok', ''),
    ck('aggregation', '聚合口径', '两期均为日均', 'bad', '新海南站 B 期改用小时均值，聚合口径不同'),
    ck('coverage', '覆盖质量', '共同覆盖 ≥ 90%', 'warn', '仅对共同覆盖部分计算差值')
  ],
  'M-VESSEL-KM': [
    ck('crs', '坐标参考', '两期均为 CGCS2000', 'ok', '轨迹点由船载定位统一转换'),
    ck('transform', '坐标转换', '两期无需转换', 'ok', ''),
    ck('datum', '水深/水位基准', '本主题不涉及', 'ok', '里程为轨迹累计平面距离'),
    ck('unit', '单位', '两期均为 km', 'ok', ''),
    ck('period', '时段', '各期首尾 30 天', 'ok', ''),
    ck('coverage', '覆盖质量', '轨迹覆盖率 ≥ 80%', 'warn', '养护作业 03 同期轨迹覆盖 62%，里程仅作参考')
  ]
}
export function checksOf(metricId) { return (COMPARE_CHECKS[metricId] || []).map(function (c) { return Object.assign({}, c) }) }

export function compareRows(metricId, region, periodAId, periodBId) {
  const metric = metricById(metricId)
  const A = periodOf(periodAId)
  const B = periodOf(periodBId)
  const empty = { metric: metric, periodA: A, periodB: B, rows: [], added: [], removed: [], outOfCoverage: [], checks: checksOf(metricId), comparableCount: 0, incomparableCount: 0, missingCount: 0, coveragePct: 0, regionCount: 0 }
  if (!metric || !region) return empty
  const seeds = COMPARE_SEED[metricId] || []
  const list = []
  seeds.forEach(function (r) {
    if (!pointInPolygon([r.lng, r.lat], region.path)) return
    const av = r.values ? r.values[A.id] : null
    const bv = r.values ? r.values[B.id] : null
    if (av == null && bv == null) return
    const only = av == null && bv != null ? 'added' : (av != null && bv == null ? 'removed' : null)
    const both = av != null && bv != null
    const missing = only ? [] : (r.incomparable ? (r.missing || []) : (both ? [] : [av == null ? 'A 期观测' : 'B 期观测']))
    const comparable = both && !r.incomparable
    const diff = comparable ? +(bv - av) : null
    let code = 'ok'
    if (only === 'added') code = 'added'
    else if (only === 'removed') code = 'removed'
    else if (!both) code = 'missing'
    else if (r.incomparable) code = 'incomparable'
    const srcKey = (THEME_MAP[metric.theme] || {}).sourceKey || 'survey'
    list.push({
      id: r.id, code: r.id, name: r.name, segId: r.segId, lng: r.lng, lat: r.lat,
      theme: metric.theme, themeName: themeName(metric.theme), sourceKey: srcKey,
      coverage: r.coverage == null ? 100 : r.coverage,
      coverageText: r.coverage == null || r.coverage >= 100 ? '完全覆盖' : '部分 ' + r.coverage + '%',
      inCommon: pointInPolygon([r.lng, r.lat], COMMON_COVERAGE.path),
      only: only, comparable: comparable, missing: missing, note: r.note || '',
      a: { value: av, text: av == null ? '—' : num(av, metric.digits) + ' ' + metric.unit, run: A.run, sourceVersion: metric.srcA, datum: r.datumA || DATUM, observedAt: A.run },
      b: { value: bv, text: bv == null ? '—' : num(bv, metric.digits) + ' ' + metric.unit, run: B.run, sourceVersion: metric.srcB, datum: r.datumB || DATUM, observedAt: B.run },
      diff: diff,
      diffText: diff == null ? '—' : (diff > 0 ? '+' : '') + num(diff, metric.digits),
      diffClass: diff == null ? '' : (diff > 0 ? 'diff-up' : (diff < 0 ? 'diff-down' : '')),
      verdict: VERDICTS[code]
    })
  })
  const rows = [], added = [], removed = [], outOfCoverage = []
  list.forEach(function (r) {
    // 新增 / 撤除先单列，不因落在共同覆盖外而被归为「覆盖外」丢失对象身份
    if (r.verdict.code === 'added') { added.push(r); return }
    if (r.verdict.code === 'removed') { removed.push(r); return }
    if (!r.inCommon) { outOfCoverage.push(r); return }
    rows.push(r)
  })
  const coveragePct = region.area ? Math.min(100, Math.round((COMMON_COVERAGE.area / region.area) * 100)) : 0
  const checks = checksOf(metricId).map(function (c) {
    if (c.key !== 'coverage') return c
    return Object.assign({}, c, { note: (c.note ? c.note + '；' : '') + '本次选区共同覆盖约占 ' + coveragePct + '%' })
  })
  return {
    metric: metric, periodA: A, periodB: B,
    rows: rows, added: added, removed: removed, outOfCoverage: outOfCoverage,
    checks: checks,
    comparableCount: rows.filter(function (r) { return r.verdict.code === 'ok' }).length,
    incomparableCount: rows.filter(function (r) { return r.verdict.code === 'incomparable' }).length,
    missingCount: rows.filter(function (r) { return r.verdict.code === 'missing' }).length,
    coveragePct: coveragePct,
    regionCount: list.length
  }
}

// 多期趋势：横轴测次，纵轴单一指标；缺期 null 留空
export const TREND_PERIODS = PERIODS.map(function (p) { return p.short })
export function trendItems(metricId) {
  const metric = metricById(metricId)
  return (COMPARE_SEED[metricId] || []).map(function (r) {
    return {
      objectId: r.id, name: r.name,
      values: PERIODS.map(function (p) { return r.values ? (r.values[p.id] == null ? null : r.values[p.id]) : null }),
      unit: metric ? metric.unit : ''
    }
  })
}

// ---------------------------------------------------------------- 报告 / 导出口径
export const REPORT_LIMITS = [
  '差值统一为「对比期 B − 基期 A」，只对两期共同覆盖范围计算；共同覆盖以外的对象单列，不参与差值。',
  '匹配规则：航标按稳定对象编号；航道尺度按已确认断面映射；水文气象同站、同要素、同聚合口径；工作船舶按同期可用轨迹或里程。',
  '新增与撤除对象单列，不按 0 参与差值；缺期在趋势图中留空，不插值伪造连续序列。',
  '缺基准或口径不一致的对象判为「不可比」，保留两期原始值与来源，差值栏不计算。',
  '本报告由演示数据生成，不替代正式测绘成果；导出件含保存时间、查询条件与引用版本，源数据更新不改写已保存快照。'
]

export function reportMetaRows(metricId, region, periodAId, periodBId) {
  const m = metricById(metricId) || COMPARE_METRICS[0]
  const A = periodOf(periodAId)
  const B = periodOf(periodBId)
  return [
    { k: '主题与指标', v: themeName(m.theme) + ' · ' + m.name + '（' + m.unit + '）' },
    { k: '选区', v: region.name + '（' + region.path.length + ' 顶点；' + fmtArea(region.area, 'm2') + ' / ' + fmtArea(region.area, 'km2') + '）' },
    { k: '基期 A', v: A.short + ' · ' + A.run },
    { k: '对比期 B', v: B.short + ' · ' + B.run },
    { k: '坐标基准', v: DATUM + '（' + DATUM_NOTE + '）' },
    { k: '匹配方法', v: m.match },
    { k: '引用版本', v: 'A ' + m.srcA + '；B ' + m.srcB },
    { k: '共同覆盖', v: COMMON_COVERAGE.name + '（' + fmtArea(COMMON_COVERAGE.area, 'm2') + '）' }
  ]
}

export function queryExportRows(p) {
  const srcKeys = []
  ;(p.result.objects || []).forEach(function (o) { if (srcKeys.indexOf(o.sourceKey) < 0) srcKeys.push(o.sourceKey) })
  const vers = srcKeys.map(function (k) {
    const s = sourceOf(k)
    return s.name + ' ' + s.version
  }).join('；')
  return [
    { k: '页面', v: '5.2.2.1.4 航道地理空间信息展示 · 时空查询' },
    { k: '主题', v: p.theme === 'all' ? '全部主题' : themeName(p.theme) },
    { k: '选区', v: p.region.name + '（' + p.region.path.length + ' 顶点；面积 ' + fmtArea(p.region.area, 'm2') + ' / ' + fmtArea(p.region.area, 'km2') + '）' },
    { k: '时间范围', v: fmtDateTime(p.from) + ' ~ ' + fmtDateTime(p.to) + '（本地时；滑块步长 1 小时）' },
    { k: '坐标基准', v: DATUM + '（' + DATUM_NOTE + '）' },
    { k: '单位', v: '面积 m²/km²；偏移 m；水深 m；潮位 m；风速 m/s；里程 km' },
    { k: '查询结果', v: '命中对象 ' + p.result.objectCount + ' 个；记录 ' + p.result.recordCount + ' 条；轨迹片段 ' + p.result.trackClips.length + ' 段' },
    { k: '来源版本', v: vers || '—' },
    { k: '生成时间', v: fmtDateTime(NOW) }
  ]
}

export function compareExportRows(p) {
  const m = metricById(p.metricId) || COMPARE_METRICS[0]
  const A = periodOf(p.periodAId)
  const B = periodOf(p.periodBId)
  return [
    { k: '页面', v: '5.2.2.1.4 航道地理空间信息展示 · 历年对比' },
    { k: '主题与指标', v: themeName(m.theme) + ' · ' + m.name + '（' + m.unit + '）' },
    { k: '选区', v: p.region.name + '（' + fmtArea(p.region.area, 'm2') + ' / ' + fmtArea(p.region.area, 'km2') + '）' },
    { k: '基期 A', v: A.label + ' · ' + A.run },
    { k: '对比期 B', v: B.label + ' · ' + B.run },
    { k: '差值方向', v: '对比期 B − 基期 A（列头已标方向）' },
    { k: '坐标基准', v: DATUM + '（' + DATUM_NOTE + '）' },
    { k: '单位', v: m.unit },
    { k: '匹配方法', v: m.match },
    { k: '引用版本', v: 'A ' + m.srcA + '；B ' + m.srcB },
    { k: '差异统计', v: '可比 ' + p.result.comparableCount + ' 个；不可比 ' + p.result.incomparableCount + ' 个；缺测 ' + p.result.missingCount + ' 个；新增 ' + p.result.added.length + ' 个；撤除 ' + p.result.removed.length + ' 个' },
    { k: '共同覆盖', v: COMMON_COVERAGE.name + '（' + fmtArea(COMMON_COVERAGE.area, 'm2') + '）；约占选区 ' + p.result.coveragePct + '%' },
    { k: '生成时间', v: fmtDateTime(NOW) }
  ]
}

let _rptSeq = 0
export function nextReportNo() {
  _rptSeq += 1
  const d = new Date(NOW)
  return 'RPT-' + d.getFullYear() + pad2(d.getMonth() + 1) + pad2(d.getDate()) + '-' + (1000 + _rptSeq)
}

export const SPATIAL_DATA_VERSION = 'SPA-2026.12'
export const SPATIAL_DATA_NOTE = '空间查询与双期对比演示数据；坐标基准 ' + DATUM + '，图源 ' + ECDIS_VERSION
export { TODAY }
