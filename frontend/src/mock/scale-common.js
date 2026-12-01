// 需求来源：《需求规格说明书 11.28，29》5.2.1.6 航道养护尺度预警管理
//   5.2.1.6.1 航道基础属性库 / .2 尺度探测成果 / .3 尺度预警监控
//   .4 保证率统计与排名 / .5 预警联动处置 / .6 预警阈值配置
// 页面依据：桌面《5.2.1.6_页面设计规格说明.md》
// 为什么用本地数据：后端 /scale/* 接口尚未定义，先用本目录的演示数据把页面与业务规则
// 跑通；接口就绪后整体替换 mock 导出即可，视图只取字典、数据与规则函数，不硬编码业务值。
export const SAMPLE_TAG = '示例数据'
export const NOW = Date.now()
const _d = new Date()
_d.setHours(0, 0, 0, 0)
export const TODAY = _d.getTime()
export const MIN = 60000
export const HOUR = 3600000
export const DAY = 86400000

export function at(h, m) { return TODAY + h * HOUR + (m || 0) * MIN }
export function dayOffset(n, h, m) { return TODAY + n * DAY + (h || 0) * HOUR + (m || 0) * MIN }
function pad(n) { return n < 10 ? '0' + n : '' + n }
export function fmtDate(ts) {
  if (!ts && ts !== 0) return '—'
  const d = new Date(ts)
  return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate())
}
export function fmtDateTime(ts) {
  if (!ts && ts !== 0) return '—'
  const d = new Date(ts)
  return fmtDate(ts) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes())
}
export function fmtTime(ts) {
  if (!ts && ts !== 0) return '—'
  const d = new Date(ts)
  return pad(d.getHours()) + ':' + pad(d.getMinutes())
}
export function fmtRel(ts) {
  if (!ts && ts !== 0) return '—'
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
export function fmtKm(start, end) {
  const f = (v) => 'K' + v.toFixed(3)
  return f(start) + '–' + f(end)
}
// 里程差（米）
export function kmLen(start, end) { return Math.round((end - start) * 1000) }

export const TONE = { ok: '#019c6c', warn: '#d9930b', bad: '#e04a4a', info: '#006fff', mute: '#8a99ad' }
const TAG_TYPE = { ok: 'success', warn: 'warning', bad: 'danger', info: 'primary', mute: 'info' }
export function tagType(tone) { return TAG_TYPE[tone] || 'info' }
export function dictItem(dict, value) {
  const arr = DICTS[dict] || []
  return arr.find((x) => x.value === value) || null
}
export function dictLabel(dict, value) {
  const it = dictItem(dict, value)
  return it ? it.label : (value || '—')
}
export function dictTone(dict, value) {
  const it = dictItem(dict, value)
  return it ? it.tone : 'mute'
}
export function dictOptions(dict) { return DICTS[dict] || [] }

// ---------- 状态字典 ----------
export const DICTS = {
  indicator: [
    { value: 'waterDepth', label: '水深', unit: 'm', tone: 'info', desc: '以航行基准面起算的水深' },
    { value: 'width', label: '有效宽度', unit: 'm', tone: 'info', desc: '满足设计水深的可航宽度' },
    { value: 'radius', label: '弯曲半径', unit: 'm', tone: 'info', desc: '航道中心线最小弯曲半径' }
  ],
  level: [
    { value: 'general', label: '一般', tone: 'warn', desc: '低于比较基线但未达较重阈值' },
    { value: 'serious', label: '较重', tone: 'warn', desc: '低于比较基线且达到较重阈值' },
    { value: 'severe', label: '严重', tone: 'bad', desc: '低于比较基线且达到严重阈值' },
    { value: 'pending', label: '待判定', tone: 'mute', desc: '规则缺测或阈值未配置，暂不判定' }
  ],
  versionStatus: [
    { value: 'draft', label: '草稿', tone: 'info', desc: '可编辑、可删除，不参与预警计算' },
    { value: 'inReview', label: '待审核', tone: 'warn', desc: '已提交，等待发布确认' },
    { value: 'pending', label: '待生效', tone: 'warn', desc: '已发布，尚未到生效时点' },
    { value: 'effective', label: '现行', tone: 'ok', desc: '当前生效版本，只读；修改需复制为新版本' },
    { value: 'superseded', label: '已失效', tone: 'mute', desc: '被新版本替代，仅历史查看' },
    { value: 'disabled', label: '已停用', tone: 'mute', desc: '人工停用，历史记录保留' }
  ],
  surveySource: [
    { value: 'multibeam', label: '多波束测深', tone: 'info', desc: '全覆盖测深，点云密度高' },
    { value: 'singlebeam', label: '单波束测深', tone: 'info', desc: '断面测深，按测线布设' },
    { value: 'usv', label: '无人船测量', tone: 'info', desc: '浅水区或受限水域补充测量' },
    { value: 'historical', label: '历史资料', tone: 'mute', desc: '纸质或历史成果数字化，须标注页码' }
  ],
  surveyStatus: [
    { value: 'pending', label: '待核查', tone: 'warn', desc: '成果已导入，尚未完成质量核查' },
    { value: 'adopted', label: '已采用', tone: 'ok', desc: '质量核查通过，参与预警计算' },
    { value: 'limited', label: '限定范围', tone: 'warn', desc: '仅部分范围可用，超出范围不参与计算' },
    { value: 'returned', label: '已退回', tone: 'bad', desc: '退回补充，不参与预警计算' }
  ],
  qualityItem: [
    { value: 'outOfBounds', label: '越界点', tone: 'bad', desc: '测点落在航段边界或测区之外' },
    { value: 'timeAbnormal', label: '时间异常', tone: 'warn', desc: '采集时间早于测次开始或晚于接收时间' },
    { value: 'duplicate', label: '重复点', tone: 'warn', desc: '同一坐标与采集时刻出现多条记录' },
    { value: 'datumUnknown', label: '基准不明', tone: 'warn', desc: '垂直基准缺失或与航段基准不一致' },
    { value: 'coverageIncomplete', label: '覆盖不完整', tone: 'warn', desc: '测线或覆盖边界未覆盖应测范围' },
    { value: 'jump', label: '疑似突变', tone: 'bad', desc: '相邻测点水深变化超过突变阈值' }
  ],
  taskStatus: [
    { value: 'toAssign', label: '待分派', tone: 'warn', desc: '预警已生成，尚未指定责任人与时限' },
    { value: 'toAccept', label: '待签收', tone: 'warn', desc: '已下达，等待现场人员签收' },
    { value: 'processing', label: '处置中', tone: 'info', desc: '已签收，正在现场办理' },
    { value: 'toReview', label: '待复核', tone: 'info', desc: '现场已提交，等待复核销号' },
    { value: 'closed', label: '已销号', tone: 'ok', desc: '复核通过并销号' }
  ],
  notifyStatus: [
    { value: 'sent', label: '已送达', tone: 'ok', desc: '消息回执已收到' },
    { value: 'failed', label: '发送失败', tone: 'bad', desc: '任务保留，可补发' },
    { value: 'retrying', label: '重试中', tone: 'warn', desc: '正在重发，关联原事件' }
  ],
  ruleStatus: [
    { value: 'draft', label: '草稿', tone: 'info', desc: '可编辑、可删除，不参与判定' },
    { value: 'inReview', label: '待审核', tone: 'warn', desc: '已提交审核，等待发布确认' },
    { value: 'pending', label: '待生效', tone: 'warn', desc: '已发布，尚未到生效时点' },
    { value: 'effective', label: '生效', tone: 'ok', desc: '当前参与判定；修改需复制为草稿' },
    { value: 'superseded', label: '被替代', tone: 'mute', desc: '已有新版本替代，仅历史查看' },
    { value: 'disabled', label: '停用', tone: 'mute', desc: '人工停用；无替代版本时提示缺少适用规则' }
  ],
  baselineType: [
    { value: 'plan', label: '计划目标', tone: 'info', desc: '年度养护计划下达的目标值' },
    { value: 'design', label: '设计值', tone: 'info', desc: '航道设计文件确定的值' },
    { value: 'maintain', label: '维护值', tone: 'info', desc: '现行维护尺度标准值' }
  ],
  measure: [
    { value: 'actual', label: '实际值', tone: 'info', desc: '实际测值直接与阈值比较' },
    { value: 'diff', label: '差值', tone: 'info', desc: '实际值减比较基线后与阈值比较' },
    { value: 'ratio', label: '比例', tone: 'info', desc: '实际值除以比较基线的比例' }
  ],
  guaranteeCaliber: [
    { value: 'depth', label: '水深口径', tone: 'info', desc: '按水深达标情况统计' },
    { value: 'composite', label: '综合口径', tone: 'info', desc: '水深、宽度、弯曲半径同时达标' }
  ],
  granularity: [
    { value: 'region', label: '区域', tone: 'info' },
    { value: 'unit', label: '管理单位', tone: 'info' },
    { value: 'segment', label: '航段', tone: 'info' }
  ]
}

// ---------- 区域 / 航道 / 航段 ----------
export const AREAS = [
  { id: 'AR-E', name: '琼州海峡东段' },
  { id: 'AR-W', name: '琼州海峡西段' }
]
export const UNITS = [
  { id: 'U-HK', name: '海口市航道养护中心', areaId: 'AR-E' },
  { id: 'U-CM', name: '澄迈县航道养护中心', areaId: 'AR-E' },
  { id: 'U-DZ', name: '儋州市航道养护中心', areaId: 'AR-W' },
  { id: 'U-XW', name: '徐闻县航道养护中心', areaId: 'AR-E' }
]
export const CHANNELS = [
  { id: 'CH-XH', name: '新海港进港航道', areaId: 'AR-E', level: 'Ⅰ级' },
  { id: 'CH-XY', name: '秀英港航道', areaId: 'AR-E', level: 'Ⅱ级' },
  { id: 'CH-MC', name: '马村港进港航道', areaId: 'AR-E', level: 'Ⅱ级' },
  { id: 'CH-YP', name: '洋浦港航道', areaId: 'AR-W', level: 'Ⅰ级' }
]

// geoPath: [lng, lat]；缺省表示尚未登记几何（页面保留台账与资料链接）
export const SEGMENTS = [
  {
    id: 'SG-XH-01', name: '新海港航道北段', channelId: 'CH-XH', areaId: 'AR-E', unitId: 'U-HK',
    startKm: 0, endKm: 3.2, level: 'Ⅰ级', code: 'HD-XH-001',
    design: { waterDepth: 12.5, width: 220, radius: 1200 },
    maintain: { waterDepth: 11.8, width: 200, radius: 1000 },
    basisNo: '琼航养〔2026〕17号', validFrom: '2026-01-01', validTo: '2026-12-31',
    status: 'effective', version: 'V2026.1',
    geoPath: [[110.286, 20.072], [110.292, 20.058], [110.298, 20.042], [110.303, 20.028]]
  },
  {
    id: 'SG-XH-02', name: '新海港航道南段', channelId: 'CH-XH', areaId: 'AR-E', unitId: 'U-HK',
    startKm: 3.2, endKm: 6.5, level: 'Ⅰ级', code: 'HD-XH-002',
    design: { waterDepth: 12.5, width: 220, radius: 1200 },
    maintain: { waterDepth: 11.8, width: 200, radius: 1000 },
    basisNo: '琼航养〔2026〕17号', validFrom: '2026-01-01', validTo: '2026-12-31',
    status: 'effective', version: 'V2026.1',
    geoPath: [[110.303, 20.028], [110.309, 20.012], [110.316, 19.996], [110.322, 19.982]]
  },
  {
    id: 'SG-XY-01', name: '秀英港主航道', channelId: 'CH-XY', areaId: 'AR-E', unitId: 'U-HK',
    startKm: 0, endKm: 2.8, level: 'Ⅱ级', code: 'HD-XY-001',
    design: { waterDepth: 10.5, width: 180, radius: 900 },
    maintain: { waterDepth: 9.8, width: 160, radius: 800 },
    basisNo: '琼航养〔2025〕42号', validFrom: '2025-07-01', validTo: '2026-12-31',
    status: 'effective', version: 'V2025.2',
    geoPath: [[110.312, 20.041], [110.318, 20.030], [110.324, 20.019], [110.329, 20.008]]
  },
  {
    id: 'SG-XY-02', name: '秀英港回旋水域', channelId: 'CH-XY', areaId: 'AR-E', unitId: 'U-HK',
    startKm: 2.8, endKm: 3.6, level: 'Ⅱ级', code: 'HD-XY-002',
    design: { waterDepth: 10.5, width: 260, radius: 0 },
    maintain: { waterDepth: 9.8, width: 240, radius: 0 },
    basisNo: '琼航养〔2025〕42号', validFrom: '2025-07-01', validTo: '2026-12-31',
    status: 'effective', version: 'V2025.2', geoPath: null
  },
  {
    id: 'SG-MC-01', name: '马村港进港航道', channelId: 'CH-MC', areaId: 'AR-E', unitId: 'U-CM',
    startKm: 0, endKm: 5.4, level: 'Ⅱ级', code: 'HD-MC-001',
    design: { waterDepth: 11.0, width: 200, radius: 1000 },
    maintain: { waterDepth: 10.2, width: 180, radius: 900 },
    basisNo: '琼航养〔2026〕03号', validFrom: '2026-03-01', validTo: '2026-12-31',
    status: 'effective', version: 'V2026.1',
    geoPath: [[110.148, 19.961], [110.159, 19.949], [110.171, 19.937], [110.183, 19.925]]
  },
  {
    id: 'SG-YP-01', name: '洋浦港深水航道', channelId: 'CH-YP', areaId: 'AR-W', unitId: 'U-DZ',
    startKm: 0, endKm: 4.6, level: 'Ⅰ级', code: 'HD-YP-001',
    design: { waterDepth: 15.0, width: 300, radius: 1500 },
    maintain: { waterDepth: 14.2, width: 280, radius: 1400 },
    basisNo: '琼航养〔2026〕09号', validFrom: '2026-04-01', validTo: '2027-03-31',
    status: 'effective', version: 'V2026.1',
    geoPath: [[109.196, 19.742], [109.207, 19.736], [109.219, 19.730], [109.231, 19.724]]
  },
  {
    id: 'SG-YP-02', name: '洋浦港疏浚段', channelId: 'CH-YP', areaId: 'AR-W', unitId: 'U-DZ',
    startKm: 4.6, endKm: 7.2, level: 'Ⅰ级', code: 'HD-YP-002',
    design: { waterDepth: 15.0, width: 300, radius: 1500 },
    maintain: { waterDepth: 14.2, width: 280, radius: 1400 },
    basisNo: '琼航养〔2026〕09号', validFrom: '2026-04-01', validTo: '2027-03-31',
    status: 'draft', version: 'V2027.1',
    geoPath: [[109.231, 19.724], [109.243, 19.718], [109.255, 19.712], [109.267, 19.706]]
  }
]

export const SEGMENT_MAP = Object.fromEntries(SEGMENTS.map((s) => [s.id, s]))
export function segmentById(id) { return SEGMENT_MAP[id] || null }
export function segmentName(id) { const s = SEGMENT_MAP[id]; return s ? s.name : (id || '—') }
export function channelName(id) { const c = CHANNELS.find((x) => x.id === id); return c ? c.name : (id || '—') }
export function unitName(id) { const u = UNITS.find((x) => x.id === id); return u ? u.name : (id || '—') }
export function areaName(id) { const a = AREAS.find((x) => x.id === id); return a ? a.name : (id || '—') }
export function unitOfSegment(id) { const s = SEGMENT_MAP[id]; return s ? s.unitId : '' }

// 区域 → 航道 → 航段
export function buildTree(segments) {
  const list = segments || SEGMENTS
  return AREAS.map((a) => {
    const chs = CHANNELS.filter((c) => c.areaId === a.id).map((c) => ({
      id: c.id,
      name: c.name,
      level: c.level,
      children: list.filter((s) => s.channelId === c.id).map((s) => ({
        id: s.id, name: s.name, startKm: s.startKm, endKm: s.endKm, status: s.status
      }))
    })).filter((c) => c.children.length)
    return { id: a.id, name: a.name, children: chs }
  }).filter((a) => a.children.length)
}

export function segmentOptions() {
  return SEGMENTS.map((s) => ({ value: s.id, label: s.name + '（' + s.code + '）' }))
}

// 演示权限：不同角色可见/可用的操作不同（真实项目应接登录态与后端权限）
export const ROLES = [
  { value: 'admin', label: '养护管理员', canEdit: true, canPublish: true, canReview: true },
  { value: 'operator', label: '尺度监测员', canEdit: true, canPublish: false, canReview: false },
  { value: 'reviewer', label: '质量复核人员', canEdit: false, canPublish: false, canReview: true },
  { value: 'viewer', label: '只读查看', canEdit: false, canPublish: false, canReview: false }
]
