// 5.2.1.8.3 航道现场巡查记录登记台账：任务对应的现场记录明细
// 跨页共用的任务、事件、成果、航段、检查项字典全部来自 patrol-common.js，
// 本文件只补「记录详情」这一层：打卡点、实际轨迹分段、检查项逐条结论、照片与补录留痕。
// 采集时间 / 平台接收时间在任何一条记录里都成对保留，不合并、不派生。
import {
  TODAY, HOUR, SEGMENTS, segmentById, segShort, OBJECTS,
  taskById, CHECK_ITEM_LIB, checkItemByCode
} from './patrol-common.js'

const MIN = 60000

// 沿航段折线取比例位置，用于打卡点与轨迹分段
function pointAt(path, t) {
  const n = path.length - 1
  const x = Math.max(0, Math.min(1, t)) * n
  const i = Math.min(Math.floor(x), n - 1)
  const f = x - i
  const a = path[i]
  const b = path[i + 1]
  return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]
}

// 轨迹按中断点切段：缺段留白，不用直线连接
function trackRanges(gaps) {
  const cuts = (gaps || []).map((g) => g.frac).sort((a, b) => a - b)
  const ranges = []
  let start = 0.03
  cuts.forEach((f) => {
    if (f - 0.03 > start) ranges.push([start, f - 0.02])
    start = f + 0.03
  })
  if (start < 0.96) ranges.push([start, 0.96])
  return ranges
}

function sampleTrack(path, ranges) {
  return ranges.map(([a, b]) => {
    const out = []
    for (let i = 0; i <= 10; i++) out.push(pointAt(path, a + ((b - a) * i) / 10))
    return out
  })
}

// 检查项逐条结论：结果 ok / problem / skip，未检原因不得为空
function buildItems(codes, pointNames, overrides = {}) {
  return codes.map((code, i) => {
    const lib = checkItemByCode(code) || CHECK_ITEM_LIB[0]
    const o = overrides[i] || {}
    const result = o.result || 'ok'
    return {
      code,
      name: lib.name,
      type: lib.type,
      requirePhoto: lib.requirePhoto,
      point: pointNames[i] || '—',
      result,
      note: o.note || (result === 'problem' ? '' : result === 'skip' ? '' : '现场核查正常'),
      skipReason: o.skipReason || '',
      photos: o.photos != null ? o.photos : lib.requirePhoto ? 1 : 0
    }
  })
}

// 明细缺失时的兜底：按任务字段生成一份可读记录
function genItems(task, points) {
  const count = Math.min(task.itemCount || 8, 12)
  const unchecked = Math.max((task.itemCount || 8) - (task.checkedCount || 0), 0)
  const problems = task.problemCount || 0
  const rows = []
  for (let i = 0; i < count; i++) {
    const lib = CHECK_ITEM_LIB[i % CHECK_ITEM_LIB.length]
    const p = points[i % points.length]
    const skipped = i >= count - unchecked
    const isProblem = !skipped && problems > 0 && i === Math.min(count - 1, 2 + rows.filter((r) => r.result === 'problem').length * 3)
    rows.push({
      code: lib.code, name: lib.name, type: lib.type, requirePhoto: lib.requirePhoto,
      point: p.name,
      result: skipped ? 'skip' : isProblem ? 'problem' : 'ok',
      note: skipped ? '' : isProblem ? '现场发现异常，已登记问题并关联事件单' : '现场核查正常',
      skipReason: skipped ? '未抵达该点位（时间不足），列入下期补检' : '',
      photos: skipped ? 0 : isProblem ? 2 : lib.requirePhoto ? 1 : 0
    })
  }
  return rows
}

function defaultPoints(task) {
  const objs = OBJECTS.filter((o) => o.segId === task.segId)
  if (!objs.length) {
    return [{ min: 12, note: '按计划路线依次打卡' }, { min: 68, note: '' }, { min: 126, note: '' }]
  }
  return objs.slice(0, 3).map((o, i) => ({
    name: o.mile + ' ' + o.name,
    frac: 0.08 + i * 0.4,
    min: 12 + i * 55,
    note: i === 0 ? '现场目视正常，无新增异常' : ''
  }))
}

function defaultAttachments(task) {
  return [
    { name: task.id + '_现场记录表.pdf', size: '2.4 MB', kind: '记录表', ok: true },
    { name: task.id + '_打卡照片.zip', size: '18.6 MB', kind: '现场照片', ok: task.syncStatus !== 'weak' },
    { name: task.id + '_轨迹.gpx', size: '186 KB', kind: '轨迹', ok: true }
  ]
}

// 一条记录的完整明细；start 缺省取任务的实巡开始时间
export function buildRecord(task, opts = {}) {
  if (!task) return null
  const seg = segmentById(task.segId) || SEGMENTS[0]
  const path = seg.path
  const start = opts.start || task.actualStart || (task.workDate || TODAY) + 8 * HOUR
  const specs = opts.points || defaultPoints(task)
  const points = specs.map((p, i) => {
    const frac = p.frac != null ? p.frac : 0.06 + (i * 0.86) / Math.max(specs.length - 1, 1)
    const at = start + (p.min != null ? p.min : 8 + i * 42) * MIN
    const lag = p.lag != null ? p.lag : 2 + (i % 3) * 2
    const coords = p.coords || pointAt(path, frac)
    return {
      no: i + 1,
      name: p.name || segShort(task.segId) + ' 第 ' + (i + 1) + ' 打卡点',
      frac,
      at,
      collectAt: at,
      receiveAt: at + lag * MIN,
      lagMin: lag,
      coords,
      accuracy: p.accuracy || opts.accuracy || '±4 m',
      photos: (p.photos || []).map((ph, k) => ({
        label: ph.label || '现场照片 ' + (k + 1),
        at: ph.at != null ? ph.at : at + (ph.min != null ? ph.min : k + 1) * MIN,
        coords: ph.coords || coords
      })),
      note: p.note || '',
      issue: p.issue || ''
    }
  })
  const last = points[points.length - 1]
  const gaps = (opts.gaps || []).map((g) => ({
    frac: g.frac,
    coords: g.coords || pointAt(path, g.frac),
    from: g.from != null ? g.from : start + g.minFrom * MIN,
    to: g.to != null ? g.to : start + g.minTo * MIN,
    text: g.text
  }))
  // 偏航段：按偏差米数把指定打卡点垂向偏出计划航线，地图上绘成可见的偏航折线
  if (opts.deviation && points.length > 1) {
    const idx = opts.deviationAt != null ? opts.deviationAt : points.length - 1
    const pt = points[idx]
    const prev = points[idx - 1]
    const dLat = pt.coords[0] - prev.coords[0]
    const dLng = pt.coords[1] - prev.coords[1]
    const len = Math.hypot(dLat, dLng) || 1
    const m = (opts.deviationM || 260) / 111320
    pt.coords = [pt.coords[0] - (dLng / len) * m, pt.coords[1] + (dLat / len) * m]
    pt.offset = (opts.deviationM || 260) + ' m'
  }
  const deviationLegs = opts.deviation && points.length > 1
    ? [[points[points.length - 2].coords, points[points.length - 1].coords]]
    : []
  const items = opts.items || genItems(task, points)
  const photoNeeded = items.filter((it) => it.requirePhoto).length
  const total = opts.totalFiles != null ? opts.totalFiles : photoNeeded + points.length
  const lack = task.syncStatus === 'synced' ? 0 : task.syncStatus === 'partial' ? 2 : 4
  const received = opts.receivedFiles != null ? opts.receivedFiles : Math.max(total - lack, 0)
  const missing = items.filter((it) => it.requirePhoto && !it.photos).map((it) => it.code)
  const pending = opts.pendingItems || items
    .filter((it) => it.result === 'skip' || (it.requirePhoto && !it.photos))
    .map((it) => it.code + ' ' + it.name + '（' + it.point + '）')
  return {
    taskId: task.id,
    segId: task.segId,
    sourceType: opts.sourceType || 'auto',
    sourceCollectNo: task.sourceCollectNo,
    datum: opts.datum || 'CGCS2000 坐标，定位精度按打卡点逐点记录',
    collectAt: opts.collectAt || last.collectAt,
    receiveAt: opts.receiveAt || last.receiveAt,
    lastSyncAt: opts.lastSyncAt || last.receiveAt + 3 * MIN,
    files: { total, received },
    deviation: opts.deviation || '',
    deviationLegs,
    missing,
    pending,
    points,
    gaps,
    items,
    track: sampleTrack(path, trackRanges(gaps)),
    corrections: opts.corrections || [{ version: 'V1', at: last.receiveAt, by: '系统', kind: 'auto', reason: '现场终端自动回传，按来源采集编号 ' + task.sourceCollectNo + ' 建档' }],
    attachments: opts.attachments || defaultAttachments(task),
    supplement: opts.supplement || null,
    verifiedBy: opts.verifiedBy || '',
    verifiedAt: opts.verifiedAt || null
  }
}

// ---------------------------------------------------------------- 重点记录的明细
// 记录 1：今日执行中，弱网中断，采集到 11:27，平台接收落后
const R1 = taskById('TK-20261201-01')
const R1_START = R1.actualStart
const REC1 = buildRecord(R1, {
  points: [
    { name: 'K1+200 秀英港 1 号灯浮', frac: 0.08, min: 27, lag: 3, accuracy: '±3 m', note: '灯质正常（红单闪 4 s），标体无破损', photos: [{ label: '灯浮正面' }, { label: '灯器特写' }] },
    { name: 'K2+400 断面起点', frac: 0.34, min: 65, lag: 4, accuracy: '±4 m', note: '断面标齐全，测次已登记', photos: [{ label: '断面标' }] },
    { name: 'K4+600 浅点带', frac: 0.66, min: 135, lag: 6, accuracy: '±12 m', note: '定位精度不足 10 m，位置按最近基站纠偏，已标记复核', issue: '定位精度不足，坐标待复核', photos: [{ label: '浅点水域', min: 2 }] },
    { name: 'K5+900 航道右缘', frac: 0.9, min: 172, lag: 26, accuracy: '±6 m', note: '弱网，照片延迟回传，位置按缓存点补传', photos: [] }
  ],
  gaps: [{ frac: 0.5, minFrom: 100, minTo: 122, text: '10:15–10:37 无定位回传（弱网），轨迹在此留白，不连线' }],
  deviation: 'K5+900 右缘偏离计划航线约 38 m（避让临时养殖网具）',
  totalFiles: 12,
  receivedFiles: 9,
  items: buildItems(
    ['CK-BCN-01', 'CK-BCN-02', 'CK-DEP-01', 'CK-DEP-02', 'CK-SEC-01', 'CK-BCN-01', 'CK-FAC-01', 'CK-WAY-01', 'CK-ENV-01', 'CK-DEP-01'],
    ['K1+200 灯浮', 'K1+200 灯浮', 'K2+400 断面', 'K4+600 浅点', 'K5+900 右缘', 'K1+200 灯浮', 'K5+900 右缘', 'K2+400 断面', 'K4+600 浅点', 'K4+600 浅点'],
    {
      3: { result: 'problem', note: '浅点范围约 180 m × 40 m，最浅 8.9 m（维护水深 9.8 m）', photos: 2 },
      5: { result: 'problem', note: '1 号灯浮标体局部褪色，编号可辨', photos: 1 },
      7: { result: 'problem', note: 'K5+900 右缘有临时养殖网具，占航道约 30 m', photos: 1 },
      8: { result: 'skip', skipReason: '弱网中断，照片未回传，待补拍后同步', photos: 0 },
      9: { result: 'skip', skipReason: '未抵达该点位，列入下期补检', photos: 0 }
    }
  ),
  pendingItems: ['CK-ENV-01 水面漂浮物与环境（K4+600 浅点）', 'CK-DEP-01 水深与碍航物（K4+600 浅点）', 'K5+900 右缘打卡照片 0/1 未回传'],
  corrections: [
    { version: 'V1', at: R1_START + 176 * MIN, by: '系统', kind: 'auto', reason: '终端自动回传（弱网中断后补传），按来源采集编号 CL-20261201-XH01-01 建档' },
    { version: 'V2', at: R1_START + 214 * MIN, by: '周洋', kind: 'manual', eventId: 'EV-20261201-01', reason: '补正 K4+600 浅点带检查项结论与照片，同步更新问题卡片；更正依据挂事件单 EV-20261201-01' }
  ],
  attachments: [
    { name: 'TK-20261201-01_现场记录表.pdf', size: '2.4 MB', kind: '记录表', ok: true },
    { name: 'TK-20261201-01_打卡照片.zip', size: '18.6 MB', kind: '现场照片', ok: false },
    { name: 'TK-20261201-01_轨迹.gpx', size: '186 KB', kind: '轨迹', ok: true },
    { name: 'K5+900_养殖网具.mp4', size: '42.1 MB', kind: '现场视频', ok: true }
  ]
})

// 记录 2：已完成并确认归档，采集/接收间隔 2–4 分钟
const R2 = taskById('TK-20261130-02')
const R2_START = R2.actualStart
const REC2 = buildRecord(R2, {
  points: [
    { name: 'K0+900 新港左缘标', frac: 0.1, min: 18, lag: 2, accuracy: '±3 m', note: '灯质正常，标体清洁', photos: [{ label: '左缘标正面' }] },
    { name: 'K2+800 断面', frac: 0.42, min: 96, lag: 3, accuracy: '±3 m', note: '断面测次齐全', photos: [{ label: '断面标' }] },
    { name: 'K3+400 航道右缘', frac: 0.7, min: 205, lag: 4, accuracy: '±4 m', note: '无违规锚泊', photos: [{ label: '航道全景' }] },
    { name: 'K4+000 返航点', frac: 0.92, min: 310, lag: 3, accuracy: '±3 m', note: '返航打卡，设备电量 32%', photos: [] }
  ],
  items: buildItems(
    ['CK-BCN-01', 'CK-BCN-02', 'CK-DEP-01', 'CK-DEP-02', 'CK-SEC-01', 'CK-FAC-01', 'CK-WAY-01', 'CK-ENV-01'],
    ['K0+900 左缘标', 'K0+900 左缘标', 'K2+800 断面', 'K2+800 断面', 'K2+800 断面', 'K3+400 右缘', 'K3+400 右缘', 'K3+400 右缘'],
    { 2: { result: 'problem', note: 'K2+800 断面最浅 8.4 m，低于维护水深 8.6 m 0.2 m', photos: 1 } }
  ),
  verifiedBy: '王海',
  verifiedAt: R2_START + 380 * MIN
})

// 记录 3：弱网回传不完整，已人工补正（补录人与补录时间随记录保留）
const R3 = taskById('TK-20261128-02')
const R3_START = R3.actualStart
const REC3 = buildRecord(R3, {
  accuracy: '±8 m',
  points: [
    { name: 'K1+500 马村港池口门', frac: 0.12, min: 20, lag: 25, accuracy: '±8 m', note: '口门水域碍航物已拍照，弱网延迟回传', photos: [{ label: '碍航物全景' }, { label: '碍航物近景' }] },
    { name: 'K3+200 断面', frac: 0.46, min: 95, lag: 48, accuracy: '±6 m', note: '断面测次齐全，照片补传中', photos: [{ label: '断面标' }] },
    { name: 'K4+100 护岸段', frac: 0.72, min: 200, lag: 95, accuracy: '±7 m', note: '护岸局部坍塌，已登记问题', issue: '护岸坍塌约 6 m，已关联事件单', photos: [{ label: '护岸坍塌' }] },
    { name: 'K4+900 返航点', frac: 0.94, min: 330, lag: 120, accuracy: '±9 m', note: '返航打卡，照片次日补传', photos: [] }
  ],
  gaps: [{ frac: 0.58, minFrom: 230, minTo: 268, text: '11:40–12:18 回传中断（外海弱网），轨迹留白' }],
  totalFiles: 13,
  receivedFiles: 8,
  items: buildItems(
    ['CK-BCN-01', 'CK-BCN-02', 'CK-DEP-01', 'CK-DEP-02', 'CK-SEC-01', 'CK-FAC-01', 'CK-WAY-01', 'CK-ENV-01', 'CK-DEP-01'],
    ['K1+500 口门', 'K1+500 口门', 'K3+200 断面', 'K3+200 断面', 'K3+200 断面', 'K4+100 护岸', 'K4+100 护岸', 'K4+100 护岸', 'K3+200 断面'],
    {
      5: { result: 'problem', note: '护岸局部坍塌约 6 m，块石散落至航道边线', photos: 2 },
      7: { result: 'problem', note: '口门处水面成片漂浮物约 200 ㎡', photos: 0 },
      8: { result: 'ok', photos: 0 }
    }
  ),
  pendingItems: ['CK-WAY-01 通航秩序与占道（K4+100 护岸）应拍未拍', 'CK-ENV-01 水面漂浮物与环境（K4+100 护岸）应拍未拍', 'K4+900 返航点照片未回传'],
  corrections: [
    { version: 'V1', at: R3_START + 340 * MIN, by: '系统', kind: 'auto', reason: '现场终端自动回传，弱网缺项 4 份' },
    { version: 'V2', at: R3_START + 1500 * MIN, by: '何川', kind: 'supplement', reason: '按补录说明补正 2 个检查项结论与 3 张照片，旧版只读留痕' }
  ],
  supplement: { by: '何川', at: R3_START + 1500 * MIN, reason: '外海弱网，2 个检查项与 3 张照片延迟回传', situation: '口门至 4+100 段通信不稳定，部分照片在返航后补传', result: 'ok', handling: '现场已口头告知船方避让，照片次日补传', category: '碍航物' }
})

// 记录 4：回传不完整且待核查，含轨迹中断与漏检点
const R4 = taskById('TK-20261127-03')
const R4_START = R4.actualStart
const REC4 = buildRecord(R4, {
  accuracy: '±6 m',
  points: [
    { name: 'K5+000 断面', frac: 0.14, min: 35, lag: 9, accuracy: '±5 m', note: '断面测次齐全，水深偏低', photos: [{ label: '断面起点' }] },
    { name: 'K6+300 洋浦 3 号灯浮', frac: 0.5, min: 110, lag: 14, accuracy: '±6 m', note: '灯浮位置正常，灯质待夜间复核', photos: [{ label: '灯浮正面' }] },
    { name: 'K7+400 航道口门', frac: 0.9, min: 240, lag: 32, accuracy: '±15 m', note: '定位漂移，坐标按基站纠偏后回填', issue: '定位漂移，坐标已人工纠偏', photos: [] }
  ],
  gaps: [{ frac: 0.68, minFrom: 150, minTo: 190, text: '10:10–10:50 定位中断（设备重启），轨迹留白' }],
  totalFiles: 14,
  receivedFiles: 11,
  items: buildItems(
    ['CK-BCN-01', 'CK-BCN-02', 'CK-DEP-01', 'CK-DEP-02', 'CK-SEC-01', 'CK-BCN-01', 'CK-FAC-01', 'CK-WAY-01', 'CK-ENV-01', 'CK-DEP-01', 'CK-SEC-01', 'CK-DEP-02'],
    ['K5+000 断面', 'K6+300 灯浮', 'K5+000 断面', 'K5+000 断面', 'K5+000 断面', 'K6+300 灯浮', 'K7+400 口门', 'K7+400 口门', 'K7+400 口门', 'K6+300 灯浮', 'K7+400 口门', 'K7+400 口门'],
    {
      2: { result: 'problem', note: 'K5+000 断面最浅 12.4 m，低于维护水深 13.5 m 1.1 m', photos: 1 },
      9: { result: 'skip', skipReason: '设备重启后未抵达该点位，列入下期补检', photos: 0 },
      10: { result: 'skip', skipReason: '未抵达该点位，断面测次缺失', photos: 0 },
      11: { result: 'skip', skipReason: '未抵达该点位，浅点范围待补测', photos: 0 }
    }
  ),
  pendingItems: ['CK-DEP-01 水深与碍航物（K6+300 灯浮）漏检', 'CK-SEC-01 断面覆盖与测次（K7+400 口门）漏检', 'CK-DEP-02 浅点范围与回淤（K7+400 口门）漏检', 'K7+400 口门打卡照片 0/1 未回传'],
  corrections: [{ version: 'V1', at: R4_START + 350 * MIN, by: '系统', kind: 'auto', reason: '现场终端自动回传，定位中断 40 分钟，轨迹留白' }]
})

export const RECORD_DETAILS = {
  'TK-20261201-01': REC1,
  'TK-20261130-02': REC2,
  'TK-20261128-02': REC3,
  'TK-20261127-03': REC4
}

// 有明细用明细；已执行（有实巡开始时间）但没登记的按任务字段生成，未执行的返回 null
export function recordOf(task) {
  if (!task) return null
  if (RECORD_DETAILS[task.id]) return RECORD_DETAILS[task.id]
  if (!task.actualStart) return null
  return buildRecord(task)
}

// 同步状态口径：按「已收文件 / 应传文件」与缺项数判定，不只看最后一次心跳
export const SYNC_GUIDE = {
  synced: { tone: 'ok', title: '同步完整', text: '应传文件全部接收，采集时间与平台接收时间间隔在回传周期内。' },
  partial: { tone: 'warn', title: '部分同步', text: '部分附件或检查项未回传，记录可查看但不得确认归档，需补传或补录说明。' },
  weak: { tone: 'bad', title: '弱网缺项', text: '回传不完整且存在缺项：显示缺项清单、已收文件数与最后同步时间，支持重新同步与人工补录。' }
}

export const CHECK_RESULTS = [
  { value: 'ok', label: '正常', tone: 'success' },
  { value: 'problem', label: '发现问题', tone: 'danger' },
  { value: 'skip', label: '未检', tone: 'info' }
]

export function checkResultLabel(v) {
  const hit = CHECK_RESULTS.find((r) => r.value === v)
  return hit ? hit.label : v || '—'
}
export function checkResultTone(v) {
  const hit = CHECK_RESULTS.find((r) => r.value === v)
  return hit ? hit.tone : 'info'
}

export const SUPPLEMENT_REASONS = [
  '弱网中断，附件与检查项延迟回传',
  '终端故障，现场改用纸质记录后补录',
  '漏打卡点，按现场照片与轨迹补录',
  '任务临时调整，原记录需补录说明'
]
