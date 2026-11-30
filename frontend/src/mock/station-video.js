// 需求来源：《需求规格说明书 11.28，29》5.2.1.4 监测站点管理 / 5.2.1.4.1 监测站点综合管理
//   页面依据：《5.2.1.4-监测站点管理-页面设计说明》§7 P-04 视频实时与录像回放、
//   §2.1 视频访问结果 VIDEO_ACCESS_RESULT、§2.3 权限与数据权属（录像检索必须记录访问日志）。
// 为什么用本地数据：视频源平台的「录像索引 / 取流 / 回放」接口尚未定义，先用本文件的演示数据
//   把「检索时段 → 时间轴有无录像 → 片段与标签命中跳转 → 访问日志」四条业务规则跑通；
//   文件内所有时间、片段、命中均为示例数据，不代表真实视频资源。
// 接口就绪后整体替换本文件的导出即可：视图只从这里取数据与规则函数，不硬编码业务值；
//   替换时保持同名导出与字段结构（CAMERAS / CLIPS / TAG_HITS / ACCESS_LOGS / 规则函数）不变。
import { reactive } from 'vue'
import { TODAY, DAY, MIN, at, fmtDate } from './station-ops'

// 可检索天数（含今天）
export const RECENT_DAYS = 15
// 可检索范围：含今天在内共 15 个自然日，左闭右闭；越界由页面按 §17 文案拦截
export const SEARCH_BOUNDS = { from: TODAY - (RECENT_DAYS - 1) * DAY, to: TODAY + DAY - 1 }

// ---------- 标签类别（标签是检索维度，不是视频内容识别结果） ----------
export const TAG_CATEGORIES = [
  { value: 'shipInOut', label: '船舶进出档', tone: 'info' },
  { value: 'berthing', label: '靠离泊作业', tone: 'ok' },
  { value: 'abnormal', label: '异常事件', tone: 'bad' },
  { value: 'construction', label: '施工船机', tone: 'warn' }
]

// ---------- 摄像机（授权 / 服务可用 / 实时可用 三态分离） ----------
// authorized：当前账号是否获该通道回放授权（§2.3 只显示已授权资源）
// available：视频服务当前是否可取流；realtimeAvailable：实时画面是否在线
export const CAMERAS = reactive([
  {
    id: 'CAM-HK-0071-01',
    stationId: 'ST-HK-007',
    channelId: 'CH-HK-0071',
    name: '秀英港客滚出港口 · 1 号机（全景）',
    shortName: '1 号机 · 全景',
    authorized: true,
    available: true,
    realtimeAvailable: true,
    lastHeartbeatAt: at(11, 58),
    streamNote: '取流正常 · 主码流 4 Mbps · 录像索引按 5 分钟切片'
  },
  {
    id: 'CAM-HK-0071-02',
    stationId: 'ST-HK-007',
    channelId: 'CH-HK-0071',
    name: '秀英港客滚出港口 · 2 号机（泊位特写）',
    shortName: '2 号机 · 泊位特写',
    authorized: true,
    available: false,
    realtimeAvailable: false,
    lastHeartbeatAt: at(10, 11),
    streamNote: '视频服务暂不可用：自 ' + fmtDate(at(10, 12)) + ' 10:12 起取流会话建立失败（服务返回 503），已缓存索引仍可查看'
  },
  {
    id: 'CAM-HK-0121-01',
    stationId: 'ST-HK-012',
    channelId: 'CH-HK-0121',
    name: '新海港客滚码头 · 1 号机（码头前沿）',
    shortName: '1 号机 · 码头前沿',
    authorized: false,
    available: true,
    realtimeAvailable: true,
    lastHeartbeatAt: at(11, 57),
    streamNote: '当前账号未获该通道回放授权，需由授权管理员分配后再检索'
  }
])

// 片段工厂：当天用 at(h, m)，往天统一减去 n 个 DAY（§2.2 时间口径）
function mkClip(id, cameraId, dayOffset, sh, sm, eh, em, tags, summary) {
  const cam = CAMERAS.find((c) => c.id === cameraId)
  const startAt = at(sh, sm) - dayOffset * DAY
  const endAt = at(eh, em) - dayOffset * DAY
  return {
    id: id,
    stationId: cam.stationId,
    cameraId: cameraId,
    startAt: startAt,
    endAt: endAt,
    channelId: cam.channelId,
    tags: tags,
    summary: summary
  }
}

// ---------- 录像片段：覆盖今天 / 昨天 / 前两天 / 前五天，共 17 条 ----------
// 今天 1 号机刻意留洞：10:05–10:25 有、10:25–10:40 无、10:40–11:10 有，
// 用于让时间轴表达「实线段 = 有录像、空白段 = 未检索到」。
export const CLIPS = [
  mkClip('CLP-0001', 'CAM-HK-0071-01', 0, 8, 2, 8, 31, ['shipInOut'], '早班客滚船集中出港，画面内 2 艘客滚船先后离泊'),
  mkClip('CLP-0002', 'CAM-HK-0071-01', 0, 9, 14, 9, 38, ['berthing'], '「粤海铁 3 号」靠泊 2# 泊位，码头前沿待渡车辆排队'),
  mkClip('CLP-0003', 'CAM-HK-0071-01', 0, 10, 5, 10, 25, ['shipInOut', 'berthing'], '「海装 8 号」进港靠泊 3# 泊位，跳板搭设完成'),
  mkClip('CLP-0004', 'CAM-HK-0071-01', 0, 10, 40, 11, 10, ['construction', 'abnormal'], '施工船机「琼航工 12」清淤作业；10:58 有人员违规穿行'),
  mkClip('CLP-0005', 'CAM-HK-0071-01', 0, 11, 24, 11, 41, ['shipInOut'], '「海装 9 号」离泊出港，尾流明显'),
  mkClip('CLP-0006', 'CAM-HK-0071-01', 1, 7, 45, 8, 20, ['shipInOut'], '首班客滚船出港，能见度良好'),
  mkClip('CLP-0007', 'CAM-HK-0071-01', 1, 9, 5, 9, 50, ['berthing', 'construction'], '靠离泊作业与码头面施工交叉进行，通道秩序正常'),
  mkClip('CLP-0008', 'CAM-HK-0071-01', 1, 14, 10, 14, 52, ['abnormal'], '码头前沿车辆滞留，影响船舶靠泊节奏'),
  mkClip('CLP-0009', 'CAM-HK-0071-01', 1, 16, 2, 16, 30, ['shipInOut', 'berthing'], '「粤海铁 4 号」靠泊 1# 泊位，车辆开始下船'),
  mkClip('CLP-0010', 'CAM-HK-0071-01', 2, 8, 30, 9, 12, ['berthing'], '早高峰靠泊作业，2 艘客滚船同时候泊'),
  mkClip('CLP-0011', 'CAM-HK-0071-01', 2, 13, 20, 14, 5, ['construction'], '护岸维修施工，作业船机在位'),
  mkClip('CLP-0012', 'CAM-HK-0071-01', 5, 10, 0, 10, 44, ['shipInOut', 'berthing'], '客滚船进出港与靠泊作业连续发生'),
  mkClip('CLP-0013', 'CAM-HK-0071-01', 5, 15, 15, 15, 40, ['abnormal'], '施工船机越过作业边界，已通知现场整改'),
  mkClip('CLP-0014', 'CAM-HK-0071-02', 0, 8, 40, 9, 5, ['shipInOut'], '（缓存）2 号机泊位特写：客滚船进港，泊位前沿无异常'),
  mkClip('CLP-0015', 'CAM-HK-0071-02', 0, 9, 20, 9, 46, ['berthing'], '（缓存）2 号机视角：车辆上下船作业'),
  mkClip('CLP-0016', 'CAM-HK-0121-01', 0, 9, 30, 10, 2, ['shipInOut'], '新海港码头前沿客滚船进港（该通道当前账号未授权，仅索引可见）'),
  mkClip('CLP-0017', 'CAM-HK-0121-01', 0, 10, 20, 10, 55, ['berthing'], '码头前沿靠泊作业（该通道当前账号未授权，仅索引可见）')
]

const sec = (n) => n * 1000

// ---------- 标签命中：11 条，落在 8 个片段上；点击跳至 hitAt 并高亮 ----------
export const TAG_HITS = [
  { id: 'HIT-0001', clipId: 'CLP-0001', cameraId: 'CAM-HK-0071-01', tag: 'shipInOut', hitAt: at(8, 7) + sec(10), summary: '两艘客滚船先后离泊出港，航向约 205°' },
  { id: 'HIT-0002', clipId: 'CLP-0002', cameraId: 'CAM-HK-0071-01', tag: 'berthing', hitAt: at(9, 22) + sec(10), summary: '「粤海铁 3 号」靠泊 2# 泊位，缆绳带妥' },
  { id: 'HIT-0003', clipId: 'CLP-0003', cameraId: 'CAM-HK-0071-01', tag: 'shipInOut', hitAt: at(10, 7) + sec(12), summary: '「海装 8 号」进入出港口门，航速 6 kn' },
  { id: 'HIT-0004', clipId: 'CLP-0003', cameraId: 'CAM-HK-0071-01', tag: 'berthing', hitAt: at(10, 18) + sec(40), summary: '靠泊 3# 泊位，跳板搭设完成，车辆开始下船' },
  { id: 'HIT-0005', clipId: 'CLP-0004', cameraId: 'CAM-HK-0071-01', tag: 'construction', hitAt: at(10, 47) + sec(5), summary: '施工船机「琼航工 12」进入清淤作业水域' },
  { id: 'HIT-0006', clipId: 'CLP-0004', cameraId: 'CAM-HK-0071-01', tag: 'abnormal', hitAt: at(10, 58) + sec(22), summary: '有人员在码头前沿违规穿行，画面已留痕' },
  { id: 'HIT-0007', clipId: 'CLP-0006', cameraId: 'CAM-HK-0071-01', tag: 'shipInOut', hitAt: at(7, 52) + sec(30) - DAY, summary: '首班客滚船出港，船艏向 210°' },
  { id: 'HIT-0008', clipId: 'CLP-0009', cameraId: 'CAM-HK-0071-01', tag: 'berthing', hitAt: at(16, 11) + sec(48) - DAY, summary: '「粤海铁 4 号」靠泊 1# 泊位，缆绳带妥' },
  { id: 'HIT-0009', clipId: 'CLP-0013', cameraId: 'CAM-HK-0071-01', tag: 'abnormal', hitAt: at(15, 22) + sec(5) - 5 * DAY, summary: '施工船机越过作业边界 15 m，已通知现场整改' },
  { id: 'HIT-0010', clipId: 'CLP-0014', cameraId: 'CAM-HK-0071-02', tag: 'shipInOut', hitAt: at(8, 48) + sec(15), summary: '2 号机视角：客滚船进港，泊位前沿无异常' },
  { id: 'HIT-0011', clipId: 'CLP-0016', cameraId: 'CAM-HK-0121-01', tag: 'shipInOut', hitAt: at(9, 36) + sec(20), summary: '码头前沿客滚船进港（该通道未授权，仅索引可见）' }
]

// ---------- 访问日志（预置 3 条历史；检索与播放均追加） ----------
// result 取 §2.1 VIDEO_ACCESS_RESULT：success / noFootage / serviceUnavailable / noPermission
export const ACCESS_LOGS = reactive([
  {
    id: 'LOG-0001',
    user: '林海',
    channelId: '秀英港客滚出港口 · 1 号机（全景）',
    searchStartAt: at(8, 0) - DAY,
    searchEndAt: at(9, 30) - DAY,
    playStartAt: at(8, 12) - DAY,
    result: 'success',
    accessedAt: at(8, 13) - DAY
  },
  {
    id: 'LOG-0002',
    user: '王举',
    channelId: '新海港客滚码头 · 1 号机（码头前沿）',
    searchStartAt: at(10, 0) - 2 * DAY,
    searchEndAt: at(11, 0) - 2 * DAY,
    playStartAt: null,
    result: 'noPermission',
    accessedAt: at(10, 0) - 2 * DAY + sec(4)
  },
  {
    id: 'LOG-0003',
    user: '陈曦',
    channelId: '秀英港客滚出港口 · 2 号机（泊位特写）',
    searchStartAt: at(9, 0),
    searchEndAt: at(10, 15),
    playStartAt: null,
    result: 'serviceUnavailable',
    accessedAt: at(10, 20)
  }
])

let logSeq = 3

// 追加一条访问日志；返回数组首条（reactive 代理），页面可直接更新其 playStartAt
export function addAccessLog(entry) {
  const e = entry || {}
  logSeq += 1
  const log = {
    id: 'LOG-' + String(logSeq).padStart(4, '0'),
    user: e.user || '演示用户',
    channelId: e.channelId || '—',
    searchStartAt: e.searchStartAt || null,
    searchEndAt: e.searchEndAt || null,
    playStartAt: e.playStartAt || null,
    result: e.result || 'success',
    accessedAt: e.accessedAt || Date.now()
  }
  ACCESS_LOGS.unshift(log)
  if (ACCESS_LOGS.length > 60) ACCESS_LOGS.splice(60)
  return ACCESS_LOGS[0]
}

// ---------- 规则函数 ----------
export function cameraById(id) {
  return CAMERAS.find((c) => c.id === id) || null
}

export function camerasOfStation(stationId) {
  return CAMERAS.filter((c) => c.stationId === stationId)
}

// 与检索时段相交的片段（左闭右开：clip.endAt > from 且 clip.startAt < to）
export function clipsInRange(cameraId, from, to) {
  if (!cameraId || !from || !to || to <= from) return []
  return CLIPS.filter((c) => c.cameraId === cameraId && c.endAt > from && c.startAt < to)
    .sort((a, b) => a.startAt - b.startAt)
}

export function tagsForClip(clipId) {
  const clip = CLIPS.find((c) => c.id === clipId)
  if (!clip) return []
  return clip.tags.map((t) => tagOf(t)).filter(Boolean)
}

// 命中落在检索时段内（闭区间）
export function hitsInRange(cameraId, from, to) {
  if (!cameraId || !from || !to || to < from) return []
  return TAG_HITS.filter((h) => h.cameraId === cameraId && h.hitAt >= from && h.hitAt <= to)
    .sort((a, b) => a.hitAt - b.hitAt)
}

export function hitsForClip(clipId) {
  return TAG_HITS.filter((h) => h.clipId === clipId).sort((a, b) => a.hitAt - b.hitAt)
}

export function tagOf(value) {
  return TAG_CATEGORIES.find((t) => t.value === value) || { value: value, label: value || '—', tone: 'mute' }
}

export function fmtClock(ts) {
  if (!ts) return '—'
  const d = new Date(ts)
  return pad2(d.getHours()) + ':' + pad2(d.getMinutes()) + ':' + pad2(d.getSeconds())
}

function pad2(n) {
  return n < 10 ? '0' + n : '' + n
}

// 演示用：便于视图在提示里说明「最近 15 天」的边界（不改动数据）
export function boundsText() {
  const fmt = (ts) => fmtDate(ts) + ' ' + fmtClock(ts).slice(0, 5)
  return { earliest: fmt(SEARCH_BOUNDS.from), latest: fmt(SEARCH_BOUNDS.to) }
}

export const VIDEO_MINUTES = MIN
