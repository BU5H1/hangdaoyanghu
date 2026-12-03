// 需求来源：《需求规格说明书 11.28，29》5.2.2.1.1 综合信息地图展示
// 页面依据：桌面《5.2.2.1_页面设计规格说明.md》一、整体架构 与 二、页面1（布局 / 组件 A–I / 交互规则）
// 为什么先用本地数据：后端 /visual/map 接口（规格 4.3）尚未定义。演化路径：本文件导出整体替换为
// crud 请求即可，视图只引用这些字典、要素与规则函数，不硬编码业务值。
//
// 本文件提供：地图要素（航标 / 浅点碍航物 / 监测站点 / 养护作业面 / 测深断面）、
// 要素属性字段、同位置多对象候选判定、框选结果换算、导出随附口径。

import {
  SEGMENTS, SEGMENT_MAP, segmentName, segmentKm, areaName, channelName,
  DATUM, ECDIS_VERSION, sourceOf, fmtDateTime, fmtDate, statusOf, at
} from './visual-common'

// ---------------------------------------------------------------- 要素类型字典
export const KIND_TEXT = {
  beacon: '航标',
  shoal: '浅点与碍航物',
  station: '监测站点',
  workarea: '养护作业面',
  segment: '航道要素',
  survey: '测深断面'
}

// 图层开关 → 要素类型归属（图层树勾选后按此过滤）
export const LAYER_OF_KIND = {
  beacon: 'beacon',
  shoal: 'shoal',
  station: 'station',
  workarea: 'workarea',
  survey: 'survey',
  segment: 'segment'
}

function beacon(id, name, code, segId, lng, lat, status, minutesAgo, extra) {
  const s = SEGMENT_MAP[segId] || {}
  return Object.assign({
    id: id, name: name, code: code, kind: 'beacon', typeText: '航标', segId: segId,
    lng: lng, lat: lat, status: status, updatedAt: at(9, 0) - minutesAgo * 60000,
    sourceKey: 'beacon', shape: 'dot', color: '#006fff',
    fields: [
      { k: '灯质', v: extra && extra.light ? extra.light : '单闪红' },
      { k: '灯高（m）', v: extra && extra.h ? extra.h : 6.5 },
      { k: '射程（n mile）', v: extra && extra.range ? extra.range : 4 },
      { k: '所属航道', v: channelName(s.channelId) }
    ]
  }, {})
}

// ---------------------------------------------------------------- 地图要素
export const FEATURES = [
  beacon('HB-001', '一号灯浮', 'HB-001', 'SG-XH-01', 110.2901, 20.0602, 'ok', 4, { light: '单闪红', h: 7.2, range: 5 }),
  beacon('HB-002', '二号灯浮', 'HB-002', 'SG-XH-01', 110.2962, 20.0451, 'ok', 6, { light: '单闪绿', h: 7.0, range: 5 }),
  beacon('HB-003', '三号灯浮', 'HB-003', 'SG-XH-02', 110.3012, 20.0298, 'stale', 96, { light: '单闪红', h: 6.8, range: 4 }),
  beacon('HB-004', '四号灯浮', 'HB-004', 'SG-XH-02', 110.3072, 20.0149, 'ok', 3, { light: '双闪绿', h: 6.6, range: 4 }),
  beacon('HB-018', '一号灯浮', 'HB-018', 'SG-XY-01', 110.3265, 20.0135, 'ok', 2, { light: '单闪黄', h: 5.4, range: 3 }),
  beacon('HB-021', '港池口灯桩', 'HB-021', 'SG-XY-01', 110.3142, 20.0401, 'ok', 5, { light: '定红', h: 8.1, range: 6 }),
  beacon('HB-031', '马村进口灯浮', 'HB-031', 'SG-MC-01', 110.1502, 19.9598, 'ok', 8, { light: '单闪红', h: 6.0, range: 4 }),
  beacon('HB-032', '马村口灯桩', 'HB-032', 'SG-MC-01', 110.1690, 19.9402, 'unknown', 320, { light: '单闪绿', h: 6.2, range: 4 }),

  {
    id: 'SH-01', name: '浅点 8.6 m', code: 'SH-01', kind: 'shoal', typeText: '浅点与碍航物',
    segId: 'SG-XH-02', lng: 110.3041, lat: 20.0248, status: 'ok', updatedAt: at(7, 30), sourceKey: 'survey',
    shape: 'triangle', color: '#e6a20b',
    fields: [
      { k: '最小水深（m）', v: 8.6 },
      { k: '性质', v: '天然浅点' },
      { k: '发现方式', v: '多波束测深（2026-11 测次）' }
    ]
  },
  {
    id: 'SH-02', name: '碍航物 · 沉船', code: 'SH-02', kind: 'shoal', typeText: '浅点与碍航物',
    segId: 'SG-XY-01', lng: 110.3119, lat: 20.0102, status: 'ok', updatedAt: at(8, 10), sourceKey: 'survey',
    shape: 'triangle', color: '#e6a20b',
    fields: [
      { k: '最小水深（m）', v: 6.2 },
      { k: '性质', v: '沉船残骸（已设标）' },
      { k: '关联航标', v: 'HB-004' }
    ]
  },

  {
    id: 'ST-006', name: '秀英站', code: 'ST-006', kind: 'station', typeText: '监测站点',
    segId: 'SG-XY-01', lng: 110.3265, lat: 20.0135, status: 'ok', updatedAt: at(9, 0) - 2 * 60000,
    sourceKey: 'station', shape: 'triangle', color: '#d9930b',
    fields: [
      { k: '站点类型', v: '水文站' },
      { k: '观测要素', v: '潮位、流速、流向、水温' },
      { k: '是否过期', v: '否' }
    ]
  },
  {
    id: 'ST-007', name: '新海水文站', code: 'ST-007', kind: 'station', typeText: '监测站点',
    segId: 'SG-XH-01', lng: 110.2949, lat: 20.0378, status: 'ok', updatedAt: at(9, 0) - 3 * 60000,
    sourceKey: 'station', shape: 'triangle', color: '#d9930b',
    fields: [
      { k: '站点类型', v: '水文站' },
      { k: '观测要素', v: '潮位、流速、含沙量' },
      { k: '是否过期', v: '否' }
    ]
  },
  {
    id: 'ST-008', name: '马村气象站', code: 'ST-008', kind: 'station', typeText: '监测站点',
    segId: 'SG-MC-01', lng: 110.1699, lat: 19.9451, status: 'stale', updatedAt: at(6, 40),
    sourceKey: 'station', shape: 'triangle', color: '#d9930b',
    fields: [
      { k: '站点类型', v: '气象站' },
      { k: '观测要素', v: '风速、风向、能见度' },
      { k: '是否过期', v: '是（超过 60 分钟未更新）' }
    ]
  },
  {
    id: 'ST-009', name: '洋浦水文站', code: 'ST-009', kind: 'station', typeText: '监测站点',
    segId: 'SG-YP-01', lng: 109.2098, lat: 19.7349, status: 'noobs', updatedAt: null,
    sourceKey: 'station', shape: 'triangle', color: '#d9930b',
    fields: [
      { k: '站点类型', v: '水文站' },
      { k: '观测要素', v: '潮位、流速' },
      { k: '是否过期', v: '—（暂无观测）' }
    ]
  }
]

// 测深断面（默认不勾选）：两条覆盖新海港航道的多波束测线
export const SURVEY_LINES = [
  {
    id: 'SS-26-01', name: '测深断面 SS-26-01', kind: 'survey', segId: 'SG-XH-01',
    path: [[110.2835, 20.0685], [110.2965, 20.0425], [110.3075, 20.0175]], color: '#4b89ff'
  },
  {
    id: 'SS-26-02', name: '测深断面 SS-26-02', kind: 'survey', segId: 'SG-XH-02',
    path: [[110.3105, 20.0225], [110.3215, 19.9965], [110.3305, 19.9740]], color: '#4b89ff'
  }
]

// 养护作业面（业务图层）：演示当期疏浚与清障范围
export const WORK_AREAS = [
  {
    id: 'WA-01', name: '新海港航道疏浚作业面', kind: 'workarea', segId: 'SG-XH-02',
    status: 'ok', updatedAt: at(8, 20), sourceKey: 'plan', color: '#9b59b6', fillOpacity: 0.16,
    path: [[110.3005, 20.0325], [110.3125, 20.0325], [110.3125, 20.0185], [110.3005, 20.0185]],
    fields: [
      { k: '作业类型', v: '维护性疏浚' },
      { k: '计划工期', v: '2026-12-01 ~ 2026-12-20' },
      { k: '责任单位', v: '海口航标养护中心' }
    ]
  },
  {
    id: 'WA-02', name: '秀英港清障作业面', kind: 'workarea', segId: 'SG-XY-01',
    status: 'ok', updatedAt: at(8, 0), sourceKey: 'plan', color: '#9b59b6', fillOpacity: 0.16,
    path: [[110.3095, 20.0135], [110.3185, 20.0135], [110.3185, 20.0045], [110.3095, 20.0045]],
    fields: [
      { k: '作业类型', v: '清障扫测' },
      { k: '计划工期', v: '2026-12-05 ~ 2026-12-12' },
      { k: '责任单位', v: '海口航标养护中心' }
    ]
  }
]

// 航段线（图层「航段」）：来自 visual-common 的电子航道图中心线
export const SEGMENT_LINES = SEGMENTS.map(function (s) {
  return {
    id: s.id, name: s.name + '（' + s.kmStart + '~' + s.kmEnd + '）', kind: 'segment',
    segId: s.id, path: s.geoPath,
    color: s.authorized ? '#019c6c' : '#a9b6c6',
    dash: s.authorized ? null : '8 6'
  }
})

// ---------------------------------------------------------------- 同位置多对象
// 规格：点选位置存在多个对象时先列候选（示例「该位置有 3 个对象 ① HB-018 一号灯浮
// 航标 ② SG-008 K10 航段 航道要素 ③ ST-006 秀英站 水文站」），用户选定后再开属性卡。
function ptSegDist(p, a, b) {
  const k = Math.cos((p[1] * Math.PI) / 180)
  const px = p[0] * k; const py = p[1]
  const ax = a[0] * k; const ay = a[1]
  const bx = b[0] * k; const by = b[1]
  const dx = bx - ax; const dy = by - ay
  const len2 = dx * dx + dy * dy
  let t = len2 ? ((px - ax) * dx + (py - ay) * dy) / len2 : 0
  t = Math.max(0, Math.min(1, t))
  const cx = ax + t * dx; const cy = ay + t * dy
  return Math.sqrt(Math.pow(px - cx, 2) + Math.pow(py - cy, 2))
}

// 容差按 0.0006 度（约 60 m）判定同位置；航段按点到中心线距离判断
export function candidatesAt(lng, lat, tol) {
  const t = tol || 0.0008
  const p = [lng, lat]
  const out = []
  FEATURES.forEach(function (f) {
    if (f.kind === 'workarea') return
    const d = Math.sqrt(Math.pow(f.lng - lng, 2) + Math.pow(f.lat - lat, 2))
    if (d <= t) out.push({ kind: 'point', feature: f })
  })
  SEGMENTS.forEach(function (s) {
    const path = s.geoPath || []
    for (let i = 1; i < path.length; i++) {
      if (ptSegDist(p, path[i - 1], path[i]) <= t * 0.6) {
        out.push({
          kind: 'segment',
          feature: {
            id: s.id, name: s.name, code: s.code, kind: 'segment', typeText: '航道要素',
            segId: s.id, status: 'ok', updatedAt: null, sourceKey: 'segment', shape: 'line', color: '#019c6c',
            fields: [
              { k: '里程', v: s.kmStart + '~' + s.kmEnd },
              { k: '维护尺度（宽×深）', v: s.width + ' m × ' + s.depth + ' m' },
              { k: '弯曲半径（m）', v: s.radius || '—' },
              { k: '电子航道图授权', v: s.authorized ? '已授权' : '未授权（仅电子地图）' }
            ]
          }
        })
      }
    }
  })
  return out
}

// ---------------------------------------------------------------- 属性卡 / 侧栏字段
// 规格：点选卡固定四项 名称 / 类型 / 编码 / 所属航段 / 更新时间；侧栏再展开全部字段与来源。
export function cardFields(f) {
  const s = SEGMENT_MAP[f.segId]
  return [
    { k: '名称', v: f.name },
    { k: '类型', v: f.typeText || KIND_TEXT[f.kind] || '—' },
    { k: '编码', v: f.code || f.id },
    { k: '所属航段', v: s ? s.name + '（' + s.code + '）' : '—' },
    { k: '更新时间', v: f.updatedAt ? fmtDateTime(f.updatedAt) : '—' }
  ]
}

export function allFields(f) {
  const s = SEGMENT_MAP[f.segId]
  const base = [
    { k: '对象名称', v: f.name },
    { k: '对象类型', v: f.typeText || KIND_TEXT[f.kind] || '—' },
    { k: '对象编码', v: f.code || f.id },
    { k: '所属区域', v: s ? areaName(s.areaId) : '—' },
    { k: '所属航道', v: s ? channelName(s.channelId) : '—' },
    { k: '所属航段', v: s ? s.name + '（' + s.code + '）' : '—' },
    { k: '里程桩号', v: s ? s.kmStart + '~' + s.kmEnd : '—' },
    { k: '经度 / 纬度', v: Number.isFinite(f.lng) ? f.lng.toFixed(5) + ' / ' + f.lat.toFixed(5) : '—' },
    { k: '坐标基准', v: DATUM },
    { k: '状态', v: statusOf(f.status).text + ' ' + statusOf(f.status).sym },
    { k: '更新时间', v: f.updatedAt ? fmtDateTime(f.updatedAt) : '—' },
    { k: '来源', v: sourceOf(f.sourceKey).name + '（' + sourceOf(f.sourceKey).version + '）' }
  ]
  return base.concat(f.fields || [])
}

// ---------------------------------------------------------------- 框选结果
// 规格：结果栏列 序号 / 对象编码 / 名称 / 类型 / 航段 / 来源；点行居中高亮，点属性开侧栏。
export function boxQuery(bounds) {
  if (!bounds) return []
  const s = Math.min(bounds[0][0], bounds[1][0])
  const n = Math.max(bounds[0][0], bounds[1][0])
  const w = Math.min(bounds[0][1], bounds[1][1])
  const e = Math.max(bounds[0][1], bounds[1][1])
  const rows = FEATURES.filter(function (f) {
    if (f.kind === 'workarea') return false
    return f.lat >= s && f.lat <= n && f.lng >= w && f.lng <= e
  })
  SEGMENTS.forEach(function (seg) {
    const inside = (seg.geoPath || []).some(function (p) { return p[1] >= s && p[1] <= n && p[0] >= w && p[0] <= e })
    if (inside) {
      const mid = seg.geoPath && seg.geoPath.length ? seg.geoPath[Math.floor(seg.geoPath.length / 2)] : null
      rows.push({
        id: seg.id, name: seg.name, code: seg.code, kind: 'segment', typeText: '航道要素',
        segId: seg.id, status: 'ok', updatedAt: null, sourceKey: 'segment', shape: 'line', color: '#019c6c',
        lng: mid ? mid[0] : null, lat: mid ? mid[1] : null, fields: []
      })
    }
  })
  return rows.map(function (f, i) {
    return {
      no: i + 1, id: f.id, code: f.code || f.id, name: f.name,
      typeText: f.typeText || KIND_TEXT[f.kind] || '—',
      segName: segmentName(f.segId) + '（' + segmentKm(f.segId) + '）',
      sourceName: sourceOf(f.sourceKey).name,
      feature: f
    }
  })
}

// ---------------------------------------------------------------- 导出随附口径
// 规格 3.5：导出必须附页面主题 / 范围 / 时间 / 坐标基准 / 单位 / 来源版本 / 生成时间。
export function exportMeta(scopeText) {
  return [
    { k: '页面主题', v: '5.2.2.1.1 综合信息地图展示' },
    { k: '数据范围', v: scopeText || '授权航段（新海港、秀英港、马村港）' },
    { k: '数据时间', v: fmtDateTime(at(9, 0)) + '（演示快照）' },
    { k: '坐标基准', v: DATUM },
    { k: '图源版本', v: '有效电子航道图 ' + ECDIS_VERSION },
    { k: '单位', v: '长度 m / km，面积 m² / km²' },
    { k: '来源版本', v: '航标台账 BMS-2026.11、航道基础属性库 CHN-2026.12、尺度探测成果 SUR-2026.11' },
    { k: '生成时间', v: fmtDate(Date.now()) + ' ' + new Date().toTimeString().slice(0, 8) }
  ]
}
