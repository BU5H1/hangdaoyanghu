// 需求来源：《需求规格说明书 11.28，29》5.2.2.1 综合信息可视化展示（4 个子模块）
//   5.2.2.1.1 综合信息地图展示 / .2 航道动态信息综合展示 / .3 航道养护信息综合展示 / .4 航道地理空间信息展示
// 页面依据：桌面《5.2.2.1_页面设计规格说明.md》
// 为什么用本地数据：后端 /visual/* 接口（规格 4.3）尚未定义，先用本目录的演示数据把页面、
// 图层、状态口径与业务规则跑通；接口就绪后整体替换 mock 导出即可，视图只取字典、数据与规则
// 函数，不硬编码业务值。
//
// 本文件是四个页面共用的基础口径：区域/航道/航段、坐标基准与图源版本、状态字典、图层定义、
// 单位换算与格式化函数。页面各自的数据在 visual-map / visual-dynamic / visual-maintenance /
// visual-spatial 四个文件里。

export const SAMPLE_TAG = '示例数据'

// 坐标基准与图源版本：所有地图、量算、导出都要随结果带出（规格 1.3、3.5、4.4）
export const DATUM = 'CGCS2000'
export const DATUM_NOTE = 'CGCS2000 / 高斯-克吕格投影（0.5° 带）'
export const ECDIS_VERSION = 'ECDIS-2026-12'
export const ECDIS_VALID = '2026-12-01 起有效'

const _d = new Date()
_d.setHours(0, 0, 0, 0)
export const TODAY = _d.getTime()
export const NOW = Date.now()
export const MIN = 60000
export const HOUR = 3600000
export const DAY = 86400000

function pad(n) { return n < 10 ? '0' + n : '' + n }
export function at(h, m) { return TODAY + (h || 0) * HOUR + (m || 0) * MIN }
export function dayOffset(n, h, m) { return TODAY + (n || 0) * DAY + (h || 0) * HOUR + (m || 0) * MIN }
export function fmtDate(ts) {
  if (ts === null || ts === undefined || ts === '') return '—'
  const d = new Date(ts)
  return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate())
}
export function fmtDateTime(ts) {
  if (ts === null || ts === undefined || ts === '') return '—'
  const d = new Date(ts)
  return fmtDate(ts) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes())
}
export function fmtDateTimeSec(ts) {
  if (ts === null || ts === undefined || ts === '') return '—'
  const d = new Date(ts)
  return fmtDateTime(ts) + ':' + pad(d.getSeconds())
}
export function fmtTime(ts) {
  if (ts === null || ts === undefined || ts === '') return '—'
  const d = new Date(ts)
  return pad(d.getHours()) + ':' + pad(d.getMinutes())
}
export function fmtRel(ts) {
  if (!ts) return '—'
  const diff = NOW - ts
  if (diff < 0) return '约 ' + Math.round(-diff / MIN) + ' 分钟后'
  if (diff < MIN) return '刚刚'
  if (diff < HOUR) return Math.round(diff / MIN) + ' 分钟前'
  if (diff < DAY) return (diff / HOUR).toFixed(1) + ' 小时前'
  return Math.floor(diff / DAY) + ' 天前'
}
export function num(v, d) {
  if (v === null || v === undefined || v === '') return '—'
  const n = Number(v)
  if (!isFinite(n)) return '—'
  return n.toFixed(d === undefined ? 1 : d)
}
export function pct(n, d) {
  if (!d) return '—'
  return ((n / d) * 100).toFixed(1) + '%'
}
export function int(v) {
  if (v === null || v === undefined || v === '') return '—'
  return String(Math.round(Number(v)))
}

// ---------------------------------------------------------------- 区域 / 航道 / 航段
export const AREAS = [
  { id: 'AR-E', name: '琼州海峡东段' },
  { id: 'AR-W', name: '琼州海峡西段' }
]
export const CHANNELS = [
  { id: 'CH-XH', name: '新海港进港航道', areaId: 'AR-E', level: 'Ⅰ级' },
  { id: 'CH-XY', name: '秀英港航道', areaId: 'AR-E', level: 'Ⅱ级' },
  { id: 'CH-MC', name: '马村港进港航道', areaId: 'AR-E', level: 'Ⅱ级' },
  { id: 'CH-YP', name: '洋浦港航道', areaId: 'AR-W', level: 'Ⅰ级' }
]

// geoPath 为电子航道图上的航道中心线，[lng, lat]；kmStart / kmEnd 为里程桩号。
// 洋浦港两段演示为「未授权」，用于验证「全域只适配授权范围」与跨区待分摊。
export const SEGMENTS = [
  {
    id: 'SG-XH-01', name: '新海港航道北段', code: 'SG-006', channelId: 'CH-XH', areaId: 'AR-E', unitId: 'U-HK',
    kmStart: 'K0+000', kmEnd: 'K3+200', level: 'Ⅰ级', width: 220, depth: 12.5, radius: 1200,
    authorized: true, version: 'V2026.1',
    geoPath: [[110.286, 20.072], [110.292, 20.058], [110.298, 20.042], [110.303, 20.028]]
  },
  {
    id: 'SG-XH-02', name: '新海港航道南段', code: 'SG-007', channelId: 'CH-XH', areaId: 'AR-E', unitId: 'U-HK',
    kmStart: 'K3+200', kmEnd: 'K6+500', level: 'Ⅰ级', width: 220, depth: 12.5, radius: 1200,
    authorized: true, version: 'V2026.1',
    geoPath: [[110.303, 20.028], [110.309, 20.012], [110.316, 19.996], [110.322, 19.982]]
  },
  {
    id: 'SG-XY-01', name: '秀英港主航道', code: 'SG-008', channelId: 'CH-XY', areaId: 'AR-E', unitId: 'U-HK',
    kmStart: 'K0+000', kmEnd: 'K2+800', level: 'Ⅱ级', width: 180, depth: 10.5, radius: 900,
    authorized: true, version: 'V2025.2',
    geoPath: [[110.312, 20.041], [110.318, 20.030], [110.324, 20.019], [110.329, 20.008]]
  },
  {
    id: 'SG-XY-02', name: '秀英港回旋水域', code: 'SG-009', channelId: 'CH-XY', areaId: 'AR-E', unitId: 'U-HK',
    kmStart: 'K2+800', kmEnd: 'K3+600', level: 'Ⅱ级', width: 260, depth: 10.5, radius: 0,
    authorized: true, version: 'V2025.2', geoPath: [[110.329, 20.008], [110.334, 19.999], [110.339, 19.992]]
  },
  {
    id: 'SG-MC-01', name: '马村港进港航道', code: 'SG-010', channelId: 'CH-MC', areaId: 'AR-E', unitId: 'U-CM',
    kmStart: 'K0+000', kmEnd: 'K5+400', level: 'Ⅱ级', width: 200, depth: 11.0, radius: 1000,
    authorized: true, version: 'V2026.1',
    geoPath: [[110.148, 19.961], [110.159, 19.949], [110.171, 19.937], [110.183, 19.925]]
  },
  {
    id: 'SG-YP-01', name: '洋浦港深水航道', code: 'SG-011', channelId: 'CH-YP', areaId: 'AR-W', unitId: 'U-DZ',
    kmStart: 'K0+000', kmEnd: 'K4+600', level: 'Ⅰ级', width: 300, depth: 15.0, radius: 1500,
    authorized: false, version: 'V2026.1',
    geoPath: [[109.196, 19.742], [109.207, 19.736], [109.219, 19.730], [109.231, 19.724]]
  },
  {
    id: 'SG-YP-02', name: '洋浦港疏浚段', code: 'SG-012', channelId: 'CH-YP', areaId: 'AR-W', unitId: 'U-DZ',
    kmStart: 'K4+600', kmEnd: 'K7+200', level: 'Ⅰ级', width: 300, depth: 15.0, radius: 1500,
    authorized: false, version: 'V2027.1',
    geoPath: [[109.231, 19.724], [109.243, 19.718], [109.255, 19.712], [109.267, 19.706]]
  }
]

export const SEGMENT_MAP = {}
SEGMENTS.forEach(function (s) { SEGMENT_MAP[s.id] = s })
export function segmentById(id) { return SEGMENT_MAP[id] || null }
export function segmentName(id) { const s = SEGMENT_MAP[id]; return s ? s.name : (id || '—') }
export function segmentKm(id) { const s = SEGMENT_MAP[id]; return s ? s.kmStart + '~' + s.kmEnd : '—' }
export function segmentLabel(id) { const s = SEGMENT_MAP[id]; return s ? s.name + '（' + s.code + '）' : (id || '—') }
export function channelName(id) { const c = CHANNELS.filter(function (x) { return x.id === id })[0]; return c ? c.name : (id || '—') }
export function areaName(id) { const a = AREAS.filter(function (x) { return x.id === id })[0]; return a ? a.name : (id || '—') }
export function authorizedSegments() { return SEGMENTS.filter(function (s) { return s.authorized }) }
export function unauthorizedSegments() { return SEGMENTS.filter(function (s) { return !s.authorized }) }
export function segmentOptions() {
  return SEGMENTS.map(function (s) {
    return { value: s.id, label: s.name + '（' + s.code + '）' + (s.authorized ? '' : ' · 未授权') }
  })
}

// 地理范围：授权航段的整体外包范围，用于「全域」按钮与首屏适配
export function authBounds() {
  let minLng = 999, maxLng = -999, minLat = 999, maxLat = -999
  authorizedSegments().forEach(function (s) {
    (s.geoPath || []).forEach(function (p) {
      if (p[0] < minLng) minLng = p[0]
      if (p[0] > maxLng) maxLng = p[0]
      if (p[1] < minLat) minLat = p[1]
      if (p[1] > maxLat) maxLat = p[1]
    })
  })
  return [[minLat, minLng], [maxLat, maxLng]]
}

// 电子航道图覆盖范围：演示为「授权航段已覆盖，马村以南 1 个图幅未覆盖」，
// 未覆盖处保留电子地图并显示虚线覆盖边界与文字说明（规格 3.6 第 1 条）。
export const ECDIS_COVERAGE = {
  note: '电子航道图覆盖边界（虚线）；边界外保留电子地图，业务要素按台账里程提示',
  uncovered: '马村港以南至徐闻 3 段暂无有效电子航道图，仅显示电子地图与航道边线',
  polygon: [
    [110.130, 19.900], [110.130, 20.090], [110.345, 20.090], [110.345, 19.900]
  ]
}

// 图幅：按视口与比例尺返回；演示固定 6 幅，其中 T-04 加载失败（可在原位重试）
export const TILES = [
  { id: 'T-01', name: '海口湾幅', bounds: [[20.030, 110.250], [20.090, 110.345]], scale: '1:10,000', status: 'ok' },
  { id: 'T-02', name: '秀英幅', bounds: [[19.980, 110.250], [20.030, 110.345]], scale: '1:10,000', status: 'ok' },
  { id: 'T-03', name: '新海幅', bounds: [[19.960, 110.130], [20.030, 110.250]], scale: '1:10,000', status: 'ok' },
  { id: 'T-04', name: '马村幅', bounds: [[19.900, 110.130], [19.960, 110.250]], scale: '1:25,000', status: 'failed' },
  { id: 'T-05', name: '澄迈湾幅', bounds: [[19.900, 109.980], [19.960, 110.130]], scale: '1:25,000', status: 'ok' },
  { id: 'T-06', name: '临高幅', bounds: [[19.900, 109.780], [19.960, 109.980]], scale: '1:25,000', status: 'ok' }
]

// ---------------------------------------------------------------- 状态字典
// 状态一律「双编码」：文字 + 符号，不能只靠颜色（规格 1.2、3.6）。
export const STATUS = {
  ok: { code: 'ok', text: '正常', sym: '●', tone: 'ok' },
  stale: { code: 'stale', text: '数据过期', sym: '○', tone: 'stale' },
  unknown: { code: 'unknown', text: '未知', sym: '?', tone: 'unknown' },
  noobs: { code: 'noobs', text: '暂无观测', sym: '–', tone: 'mute' },
  offline: { code: 'offline', text: '连接异常', sym: '⚡', tone: 'bad' },
  notstack: { code: 'notstack', text: '暂不可叠加', sym: '⊘', tone: 'mute' },
  incomparable: { code: 'incomparable', text: '不可比', sym: '≠', tone: 'warn' },
  pending: { code: 'pending', text: '待核实', sym: '◐', tone: 'warn' }
}
export function statusOf(code) { return STATUS[code] || STATUS.unknown }

// ---------------------------------------------------------------- 图层定义（页面1 图层树）
// scaleRange：比例尺不适用时行尾仍显示该图层的可见尺度范围，图层行不得无故消失。
export const LAYER_GROUPS = [
  {
    id: 'base', title: '底图',
    rows: [
      { id: 'emap', name: '电子地图', shape: 'tile', color: '#8fb6e8', checked: true, fixed: true, detail: '高德电子地图 / GCJ-02 瓦片，仅作背景不参与量算' },
      { id: 'ecdis', name: '有效电子航道图', shape: 'sheet', color: '#006fff', checked: true, version: ECDIS_VERSION, detail: '按比例尺与有效版本加载 6 幅，其中 1 幅加载失败' }
    ]
  },
  {
    id: 'channel', title: '航道要素',
    rows: [
      { id: 'beacon', name: '航标', shape: 'dot', color: '#006fff', checked: true, scaleRange: '1:2,000~1:50,000' },
      { id: 'segment', name: '航段', shape: 'line', color: '#019c6c', checked: true },
      { id: 'shoal', name: '浅点与碍航物', shape: 'triangle', color: '#e6a20b', checked: true, scaleRange: '1:2,000~1:25,000', outOfScale: true },
      { id: 'survey', name: '测深断面', shape: 'cross', color: '#4b89ff', checked: false }
    ]
  },
  {
    id: 'biz', title: '业务图层',
    rows: [
      { id: 'station', name: '监测站点', shape: 'triangle', color: '#d9930b', checked: true },
      { id: 'vessel', name: '工作船位', shape: 'circle', color: '#0d6b4c', checked: false },
      { id: 'workarea', name: '养护作业面', shape: 'area', color: '#9b59b6', checked: true },
      { id: 'terrain', name: '水下地形（缺坐标参考）', shape: 'grid', color: '#a9b6c6', checked: false, notStackable: true, missing: ['坐标参考', '与 CGCS2000 的转换关系'] }
    ]
  }
]

// ---------------------------------------------------------------- 单位换算
export const DIST_UNITS = [
  { value: 'm', label: '米（m）', factor: 1, digits: 1 },
  { value: 'km', label: '千米（km）', factor: 0.001, digits: 3 }
]
export const AREA_UNITS = [
  { value: 'm2', label: '平方米（m²）', factor: 1, digits: 0 },
  { value: 'km2', label: '平方千米（km²）', factor: 0.000001, digits: 4 }
]
export function distUnit(v) { return DIST_UNITS.filter(function (u) { return u.value === v })[0] || DIST_UNITS[0] }
export function areaUnit(v) { return AREA_UNITS.filter(function (u) { return u.value === v })[0] || AREA_UNITS[0] }
export function fmtDistance(meters, unit) {
  const u = distUnit(unit)
  const v = Number(meters) * u.factor
  return (isFinite(v) ? v.toFixed(u.digits) : '—') + ' ' + u.value
}
export function fmtArea(sqMeters, unit) {
  const u = areaUnit(unit)
  const v = Number(sqMeters) * u.factor
  return (isFinite(v) ? v.toFixed(u.digits) : '—') + ' ' + (u.value === 'm2' ? 'm²' : 'km²')
}

// 测算方法随结果返回，禁止只给数值不给方法（规格 4.4）
export const MEASURE_METHODS = {
  distance: '投影平面直线距离（高斯-克吕格 0.5° 带，CGCS2000）',
  area: '投影平面多边形面积（高斯-克吕格 0.5° 带，CGCS2000）'
}

// ---------------------------------------------------------------- 来源与版本
export const SOURCES = {
  beacon: { id: 'SRC-BEACON', name: '航标台账', version: 'BMS-2026.11' },
  segment: { id: 'SRC-CHANNEL', name: '航道基础属性库', version: 'CHN-2026.12' },
  station: { id: 'SRC-STATION', name: '监测站点台账', version: 'STM-2026.12' },
  vessel: { id: 'SRC-VESSEL', name: '工作船舶动态', version: 'VES-2026.12' },
  survey: { id: 'SRC-SURVEY', name: '尺度探测成果', version: 'SUR-2026.11' },
  plan: { id: 'SRC-PLAN', name: '养护计划台账', version: 'PLN-2026.12' },
  exec: { id: 'SRC-EXEC', name: '生产执行与验收', version: 'EXE-2026.12' },
  material: { id: 'SRC-MAT', name: '物资领用凭证', version: 'MAT-2026.12' },
  video: { id: 'SRC-VIDEO', name: '视频监控平台', version: 'VID-2026.12' }
}
export function sourceOf(key) { return SOURCES[key] || { id: '—', name: '—', version: '—' } }

// 演示角色（真实项目接登录态）
export const ROLES = [
  { value: 'admin', label: '养护管理员', canMeasure: true, canExport: true },
  { value: 'viewer', label: '只读查看', canMeasure: false, canExport: true }
]
