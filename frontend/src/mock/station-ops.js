// 需求来源：《需求规格说明书 11.28，29》5.2.1.4 监测站点管理
//   5.2.1.4.1 监测站点综合管理 / 5.2.1.4.2 监测数据断线补录
// 页面依据：handoff 对应《5.2.1.4-监测站点管理-页面设计说明》
// 为什么用本地数据：后端 /station/* 接口尚未定义，先用本文件的演示数据把页面与业务
// 规则跑通（数值、时间均为示例数据）；接口就绪后整体替换本文件的导出即可，
// 视图只从这里取字典、数据与规则函数，不硬编码业务值。
import { reactive } from 'vue'

export const SAMPLE_TAG = '示例数据'
export const NOW = Date.now()
const _d = new Date()
_d.setHours(0, 0, 0, 0)
export const TODAY = _d.getTime()
export const MIN = 60000
export const DAY = 86400000

export function at(h, m) { return TODAY + h * 3600000 + m * 60000 }
function pad(n) { return n < 10 ? '0' + n : '' + n }
export function fmtTime(ts) {
  if (!ts) return '—'
  const d = new Date(ts)
  return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds())
}
export function fmtDate(ts) {
  if (!ts) return '—'
  const d = new Date(ts)
  return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate())
}
export function fmtHm(ts) { const d = new Date(ts); return pad(d.getHours()) + ':' + pad(d.getMinutes()) }
export function fmtRel(ts) {
  if (!ts) return '—'
  const diff = NOW - ts
  if (diff < 0) return '约 ' + Math.round(-diff / MIN) + ' 分钟后'
  if (diff < MIN) return '刚刚'
  if (diff < 3600000) return Math.round(diff / MIN) + ' 分钟前'
  if (diff < DAY) return (diff / 3600000).toFixed(1) + ' 小时前'
  return Math.floor(diff / DAY) + ' 天前'
}
export function fmtDur(ms) {
  if (!ms && ms !== 0) return '—'
  const m = Math.round(ms / MIN)
  if (m < 60) return m + ' 分钟'
  return Math.floor(m / 60) + ' 小时 ' + (m % 60) + ' 分钟'
}
export function num(v, d) {
  if (v === null || v === undefined || v === '') return '—'
  const n = Number(v)
  if (!isFinite(n)) return '—'
  return n.toFixed(d === undefined ? 2 : d)
}
export function fmtRate(n, d) {
  if (!d) return '不适用：本时段应采点数为 0'
  return n + '/' + d + ' · ' + ((n / d) * 100).toFixed(1) + '%'
}
export function fmtPct(n, d) {
  if (!d) return '—'
  return ((n / d) * 100).toFixed(1) + '%'
}

export const TONE = { ok: '#019c6c', warn: '#d9930b', bad: '#e04a4a', info: '#006fff', mute: '#8a99ad' }

// ---------- 状态字典（键为原型实现键，不是外部接口强制值） ----------
export const DICTS = {
  stationType: [
    { value: 'waterLevel', label: '水位站', tone: 'info', desc: '潮位／水位观测，展示水位基准' },
    { value: 'current', label: '流速站', tone: 'info', desc: '流速、流向观测，按层位成组展示' },
    { value: 'sediment', label: '水文泥沙监测站', tone: 'info', desc: '含沙量、浊度等泥沙要素' },
    { value: 'weather', label: '气象站', tone: 'info', desc: '气温、风速、能见度等气象要素' },
    { value: 'radar', label: '雷达站', tone: 'info', desc: '雷达扫描资源，绘制已确认覆盖范围' },
    { value: 'video', label: '视频监控点', tone: 'info', desc: '实时视频与录像回放（近 15 天）' }
  ],
  enableStatus: [
    { value: 'enabled', label: '启用', tone: 'ok', desc: '档案处于启用状态' },
    { value: 'disabled', label: '停用', tone: 'mute', desc: '档案停用，不等于设备离线' }
  ],
  onlineStatus: [
    { value: 'online', label: '在线', tone: 'ok', desc: '设备心跳正常' },
    { value: 'offline', label: '离线', tone: 'bad', desc: '设备心跳中断' },
    { value: 'notConnected', label: '未接入', tone: 'mute', desc: '设备从未接入平台' }
  ],
  commStatus: [
    { value: 'normal', label: '正常', tone: 'ok', desc: '最近一次通信正常' },
    { value: 'delayed', label: '迟报', tone: 'warn', desc: '数据到达晚于采样周期' },
    { value: 'interrupted', label: '通信中断', tone: 'bad', desc: '与站点的通信已中断' },
    { value: 'notConnected', label: '未接入', tone: 'mute', desc: '站点尚未接入平台通信' }
  ],
  quality: [
    { value: 'normal', label: '正常', tone: 'ok', desc: '已在采样周期内收到实测数据' },
    { value: 'late', label: '迟报', tone: 'warn', desc: '数据晚到，已按采集时刻归位' },
    { value: 'missing', label: '缺失', tone: 'bad', desc: '应采时刻未收到数据' },
    { value: 'abnormal', label: '异常突变', tone: 'bad', desc: '数值突变，原始值保留' },
    { value: 'estimated', label: '已批准估算', tone: 'info', desc: '经复核批准的插值估算，不计入实测完整率' }
  ],
  sourceType: [
    { value: 'raw', label: '原始实测', tone: 'ok', desc: '设备直接上传的原始观测' },
    { value: 'manual', label: '人工实测补录', tone: 'info', desc: '人工登记的实测值' },
    { value: 'backfill', label: '历史回填', tone: 'info', desc: '从历史文件或授权批次回填的实测值' },
    { value: 'resume', label: '断点续传', tone: 'info', desc: '按已确认断点重取补回的实测值' },
    { value: 'interpolation', label: '插值估算', tone: 'warn', desc: '按规则生成的估算值，须复核批准' }
  ],
  alarmType: [
    { value: 'deviceOffline', label: '设备掉线', tone: 'bad', desc: '设备心跳中断' },
    { value: 'commAbnormal', label: '通信异常', tone: 'warn', desc: '站点通信迟报或中断' },
    { value: 'dataMissing', label: '数据缺失', tone: 'bad', desc: '应采时刻未收到数据' },
    { value: 'abnormalJump', label: '异常突变', tone: 'bad', desc: '观测值突变超出阈值' }
  ],
  handleStatus: [
    { value: 'pending', label: '待核查', tone: 'bad', desc: '尚未有人确认该告警' },
    { value: 'acknowledged', label: '已确认', tone: 'ok', desc: '已确认，不代表数据已修复' }
  ],
  activeStatus: [
    { value: 'active', label: '活动中', tone: 'bad', desc: '异常仍在持续' },
    { value: 'recovered', label: '已恢复', tone: 'ok', desc: '异常已恢复，不代表缺口闭合' }
  ],
  alarmLevel: [
    { value: 'level1', label: '一级', tone: 'bad', desc: '一级异常' },
    { value: 'level2', label: '二级', tone: 'warn', desc: '二级异常' },
    { value: 'level3', label: '三级', tone: 'info', desc: '三级异常' }
  ],
  gapStatus: [
    { value: 'pending', label: '待处理', tone: 'bad', desc: '缺口尚未开始修复' },
    { value: 'processing', label: '处理中', tone: 'warn', desc: '已有草稿或批次进行中' },
    { value: 'partial', label: '部分修复', tone: 'warn', desc: '部分时点已补回，仍有缺口' },
    { value: 'pendingReview', label: '待复核', tone: 'info', desc: '批次已提交，等待逐行复核' },
    { value: 'closed', label: '已闭合', tone: 'ok', desc: '缺口已修复且复核通过' }
  ],
  repairMethod: [
    { value: 'manual', label: '人工补录', tone: 'info', desc: '按实测依据逐行登记' },
    { value: 'resume', label: '断点续传', tone: 'info', desc: '从已确认断点重取报文' },
    { value: 'backfill', label: '历史回填', tone: 'info', desc: '从历史文件或授权批次回填' },
    { value: 'interpolation', label: '插值补齐', tone: 'warn', desc: '按规则生成估算值，须复核批准' }
  ],
  checkStatus: [
    { value: 'valid', label: '可提交', tone: 'ok', desc: '校验通过' },
    { value: 'duplicate', label: '同值重复', tone: 'mute', desc: '相同来源、相同采集时刻且数值一致，可跳过' },
    { value: 'conflict', label: '异值冲突', tone: 'warn', desc: '当前采用值与候选值不一致，请核对来源凭证后处理' },
    { value: 'error', label: '错误', tone: 'bad', desc: '格式或口径错误，不进入可提交数量' }
  ],
  reviewStatus: [
    { value: 'pending', label: '待复核', tone: 'info', desc: '尚未复核' },
    { value: 'approved', label: '已通过', tone: 'ok', desc: '已通过并更新采用值' },
    { value: 'returned', label: '已退回', tone: 'bad', desc: '已退回，原因记录在行与批次时间线' }
  ],
  videoAccess: [
    { value: 'success', label: '成功', tone: 'ok', desc: '检索并播放成功' },
    { value: 'noFootage', label: '该时段暂无录像', tone: 'mute', desc: '检索成功但没有录像片段' },
    { value: 'serviceUnavailable', label: '视频服务暂不可用', tone: 'warn', desc: '视频服务异常' },
    { value: 'noPermission', label: '无回放权限', tone: 'warn', desc: '当前账号无该通道回放权限' }
  ]
}

export function dictLabel(k, v) {
  const it = (DICTS[k] || []).find((x) => x.value === v)
  return it ? it.label : (v || '—')
}
export function dictTone(k, v) {
  const it = (DICTS[k] || []).find((x) => x.value === v)
  return it ? it.tone : 'mute'
}
export function dictDesc(k, v) {
  const it = (DICTS[k] || []).find((x) => x.value === v)
  return it ? it.desc : ''
}
export function tagType(tone) {
  return tone === 'ok' ? 'success' : tone === 'warn' ? 'warning' : tone === 'bad' ? 'danger' : tone === 'info' ? 'primary' : 'info'
}

// ---------- 演示权限（原型用页面对象表达，不做真实鉴权） ----------
export const ROLES = [
  { value: 'duty', label: '值守人员', perms: { archiveEdit: false, createStation: false, repair: false, review: false, resolveConflict: false, replay: true, exportHistory: false, alarmAck: true } },
  { value: 'operator', label: '数据经办人员', perms: { archiveEdit: true, createStation: true, repair: true, review: false, resolveConflict: true, replay: true, exportHistory: true, alarmAck: true } },
  { value: 'reviewer', label: '质量复核人员', perms: { archiveEdit: false, createStation: false, repair: false, review: true, resolveConflict: false, replay: false, exportHistory: true, alarmAck: false } },
  { value: 'maintainer', label: '维护人员', perms: { archiveEdit: true, createStation: false, repair: false, review: false, resolveConflict: false, replay: false, exportHistory: false, alarmAck: false } },
  { value: 'consumer', label: '数据消费方', perms: { archiveEdit: false, createStation: false, repair: false, review: false, resolveConflict: false, replay: false, exportHistory: false, alarmAck: false } }
]
export const permState = reactive({ role: 'operator' })
export function currentRole() { return ROLES.find((r) => r.value === permState.role) || ROLES[1] }
export function can(perm) { const r = currentRole(); return !!(r.perms && r.perms[perm]) }

// ---------- 站点档案 ----------
export const STATIONS = reactive([
  {
    id: 'ST-HK-001', name: '秀英港客滚入港口水位站', type: 'waterLevel', area: '海口', longitude: 110.29012, latitude: 20.02712,
    coordDatum: 'CGCS2000', channelName: '海口湾进港航道', mileage: 'K3+200', coverageText: '进港口门至泊位前 300 m',
    coverageConfirmed: false, coverageGeometry: null, maintenanceOrg: '海口航标处养护一班',
    commissionedAt: '2021-03-18', enableStatus: 'enabled', sourceType: 'self', sourceName: '本地登记', sourceSyncedAt: at(7, 10),
    commStatus: 'normal', qualitySummary: 'normal', latestObservedAt: at(11, 55), pendingLocation: false,
    stopRecords: [{ at: at(6, 0), action: '启用', reason: '年度检修完成复启', by: '林海' }],
    channelHistory: [{ at: at(6, 0), text: '水位通道默认基准由「理论最低潮面」调整为「1985 国家高程基准」，原因：按省局统一口径', by: '林海' }],
    opRecords: [{ at: at(7, 10), text: '同步平台档案（平台提供字段只读）', by: '系统' }]
  },
  {
    id: 'ST-HK-002', name: '海口湾航道流速站', type: 'current', area: '海口', longitude: 110.30125, latitude: 20.04552,
    coordDatum: 'CGCS2000', channelName: '海口湾航道', mileage: 'K5+100', coverageText: '航道 K4+800 ~ K5+400',
    coverageConfirmed: false, coverageGeometry: null, maintenanceOrg: '海口航标处养护二班',
    commissionedAt: '2020-08-06', enableStatus: 'enabled', sourceType: 'self', sourceName: '本地登记', sourceSyncedAt: at(7, 10),
    commStatus: 'normal', qualitySummary: 'normal', latestObservedAt: at(11, 50), pendingLocation: false,
    stopRecords: [], channelHistory: [], opRecords: []
  },
  {
    id: 'ST-YP-003', name: '洋浦港水文泥沙监测站', type: 'sediment', area: '洋浦', longitude: 109.20113, latitude: 19.73021,
    coordDatum: 'CGCS2000', channelName: '洋浦港区航道', mileage: 'K2+800', coverageText: '港池回旋水域',
    coverageConfirmed: false, coverageGeometry: null, maintenanceOrg: '洋浦航标处养护班',
    commissionedAt: '2022-05-10', enableStatus: 'enabled', sourceType: 'platform', sourceName: '省局水文平台', sourceSyncedAt: at(6, 30),
    commStatus: 'delayed', qualitySummary: 'late', latestObservedAt: at(11, 0), pendingLocation: false,
    stopRecords: [], channelHistory: [], opRecords: [{ at: at(6, 30), text: '平台档案同步（只读）', by: '系统' }]
  },
  {
    id: 'ST-YP-004', name: '洋浦港区气象站', type: 'weather', area: '洋浦', longitude: 109.19352, latitude: 19.74213,
    coordDatum: 'CGCS2000', channelName: '洋浦港区航道', mileage: 'K3+000', coverageText: '港区全域',
    coverageConfirmed: false, coverageGeometry: null, maintenanceOrg: '洋浦航标处养护班',
    commissionedAt: '2022-05-10', enableStatus: 'enabled', sourceType: 'self', sourceName: '本地登记', sourceSyncedAt: at(6, 30),
    commStatus: 'normal', qualitySummary: 'missing', latestObservedAt: at(11, 30), pendingLocation: false,
    stopRecords: [], channelHistory: [], opRecords: []
  },
  {
    id: 'ST-HK-005', name: '海口湾雷达站', type: 'radar', area: '海口', longitude: 110.28021, latitude: 20.03312,
    coordDatum: 'CGCS2000', channelName: '海口湾航道', mileage: 'K4+600', coverageText: '半径 3 000 m 扇形覆盖',
    coverageConfirmed: true,
    coverageGeometry: [[110.28021, 20.03312], [110.3092, 20.0501], [110.3135, 20.0242], [110.2871, 20.0102]],
    maintenanceOrg: '海口航标处技防班', commissionedAt: '2023-01-12', enableStatus: 'enabled', sourceType: 'self',
    sourceName: '本地登记', sourceSyncedAt: at(7, 10), commStatus: 'normal', qualitySummary: 'normal',
    latestObservedAt: at(11, 58), pendingLocation: false, stopRecords: [], channelHistory: [], opRecords: []
  },
  {
    id: 'ST-CM-006', name: '马村港雷达站', type: 'radar', area: '澄迈', longitude: 110.04571, latitude: 19.93912,
    coordDatum: 'CGCS2000', channelName: '马村港航道', mileage: 'K1+500', coverageText: '待标定覆盖范围',
    coverageConfirmed: false,
    coverageGeometry: [[110.04571, 19.93912], [110.0702, 19.9512], [110.0741, 19.9302], [110.0512, 19.9202]],
    maintenanceOrg: '海口航标处技防班', commissionedAt: '2023-06-20', enableStatus: 'enabled', sourceType: 'self',
    sourceName: '本地登记', sourceSyncedAt: at(7, 10), commStatus: 'normal', qualitySummary: 'normal',
    latestObservedAt: at(11, 59), pendingLocation: false, stopRecords: [], channelHistory: [], opRecords: []
  },
  {
    id: 'ST-HK-007', name: '秀英港客滚出港口视频监控点', type: 'video', area: '海口', longitude: 110.29352, latitude: 20.02221,
    coordDatum: 'CGCS2000', channelName: '海口湾进港航道', mileage: 'K3+100', coverageText: '出港口门水域',
    coverageConfirmed: false, coverageGeometry: null, maintenanceOrg: '海口航标处技防班',
    commissionedAt: '2023-03-01', enableStatus: 'enabled', sourceType: 'self', sourceName: '本地登记', sourceSyncedAt: at(7, 10),
    commStatus: 'normal', qualitySummary: 'normal', latestObservedAt: at(11, 59), pendingLocation: false,
    stopRecords: [], channelHistory: [], opRecords: []
  },
  {
    id: 'ST-DF-008', name: '八所港进港航道水位站', type: 'waterLevel', area: '东方', longitude: 108.64123, latitude: 19.10123,
    coordDatum: 'CGCS2000', channelName: '八所港进港航道', mileage: 'K2+300', coverageText: '进港口门',
    coverageConfirmed: false, coverageGeometry: null, maintenanceOrg: '八所航标处养护班',
    commissionedAt: '2019-11-05', enableStatus: 'enabled', sourceType: 'platform', sourceName: '省局水文平台', sourceSyncedAt: at(6, 30),
    commStatus: 'interrupted', qualitySummary: 'missing', latestObservedAt: at(7, 50), pendingLocation: false,
    stopRecords: [], channelHistory: [], opRecords: [{ at: at(6, 30), text: '平台档案同步（只读）', by: '系统' }]
  },
  {
    id: 'ST-SY-009', name: '三亚崖州湾水位站', type: 'waterLevel', area: '三亚', longitude: 109.17123, latitude: 18.35452,
    coordDatum: 'CGCS2000', channelName: '崖州湾航道', mileage: 'K1+100', coverageText: '湾口',
    coverageConfirmed: false, coverageGeometry: null, maintenanceOrg: '三亚航标处养护班',
    commissionedAt: '2018-04-20', enableStatus: 'disabled', sourceType: 'self', sourceName: '本地登记', sourceSyncedAt: at(7, 10),
    commStatus: 'normal', qualitySummary: 'normal', latestObservedAt: at(9, 30), pendingLocation: false,
    stopRecords: [{ at: at(9, 30), action: '停用', reason: '码头改造，站点待迁移', by: '王举' }],
    channelHistory: [{ at: at(9, 30), text: '停用期间通道保留，不产生应采点', by: '王举' }],
    opRecords: []
  },
  {
    id: 'ST-WC-010', name: '清澜港水文泥沙监测站', type: 'sediment', area: '文昌', longitude: null, latitude: null,
    coordDatum: '', channelName: '清澜港航道', mileage: 'K0+800', coverageText: '',
    coverageConfirmed: false, coverageGeometry: null, maintenanceOrg: '文昌航标处养护班',
    commissionedAt: '2024-09-12', enableStatus: 'enabled', sourceType: 'self', sourceName: '本地登记', sourceSyncedAt: at(7, 10),
    commStatus: 'normal', qualitySummary: 'normal', latestObservedAt: at(11, 30), pendingLocation: true,
    stopRecords: [], channelHistory: [], opRecords: []
  },
  {
    id: 'ST-DF-011', name: '八所港区气象站', type: 'weather', area: '东方', longitude: 108.64012, latitude: 19.09324,
    coordDatum: 'CGCS2000', channelName: '八所港进港航道', mileage: 'K2+000', coverageText: '港区全域',
    coverageConfirmed: false, coverageGeometry: null, maintenanceOrg: '八所航标处养护班',
    commissionedAt: '2025-12-01', enableStatus: 'enabled', sourceType: 'platform', sourceName: '省局气象平台', sourceSyncedAt: at(6, 30),
    commStatus: 'notConnected', qualitySummary: 'missing', latestObservedAt: null, pendingLocation: false,
    stopRecords: [], channelHistory: [], opRecords: [{ at: at(6, 30), text: '平台档案同步（只读）', by: '系统' }]
  },
  {
    id: 'ST-HK-012', name: '新海港客滚码头视频监控点', type: 'video', area: '海口', longitude: 110.24321, latitude: 20.02811,
    coordDatum: 'CGCS2000', channelName: '海口湾进港航道', mileage: 'K2+600', coverageText: '客滚码头前沿',
    coverageConfirmed: false, coverageGeometry: null, maintenanceOrg: '海口航标处技防班',
    commissionedAt: '2024-02-28', enableStatus: 'enabled', sourceType: 'self', sourceName: '本地登记', sourceSyncedAt: at(7, 10),
    commStatus: 'normal', qualitySummary: 'normal', latestObservedAt: at(11, 58), pendingLocation: false,
    stopRecords: [], channelHistory: [], opRecords: []
  }
])

// ---------- 设备 ----------
export const DEVICES = reactive([
  { id: 'DEV-HK-0011', stationId: 'ST-HK-001', model: 'WL-600 雷达水位计', commType: '4G', maintenanceOrg: '海口航标处养护一班', commissionedAt: '2021-03-18', heartbeatAt: at(11, 59), onlineStatus: 'online', authorizedResources: ['水位观测'], resourceStatus: 'normal', replaySupported: true },
  { id: 'DEV-HK-0012', stationId: 'ST-HK-001', model: 'RG-20 翻斗雨量计', commType: '4G', maintenanceOrg: '海口航标处养护一班', commissionedAt: '2021-03-18', heartbeatAt: at(11, 59), onlineStatus: 'online', authorizedResources: ['降雨量观测'], resourceStatus: 'normal', replaySupported: true },
  { id: 'DEV-HK-0021', stationId: 'ST-HK-002', model: 'ADCP-300 声学多普勒流速剖面仪', commType: '光纤', maintenanceOrg: '海口航标处养护二班', commissionedAt: '2020-08-06', heartbeatAt: at(11, 58), onlineStatus: 'online', authorizedResources: ['流速剖面', '流向'], resourceStatus: 'normal', replaySupported: false },
  { id: 'DEV-YP-0031', stationId: 'ST-YP-003', model: 'SED-900 含沙量在线分析仪', commType: '4G', maintenanceOrg: '洋浦航标处养护班', commissionedAt: '2022-05-10', heartbeatAt: at(11, 20), onlineStatus: 'online', authorizedResources: ['含沙量', '浊度'], resourceStatus: 'delayed', replaySupported: true },
  { id: 'DEV-YP-0041', stationId: 'ST-YP-004', model: 'WS-800 自动气象站', commType: '4G', maintenanceOrg: '洋浦航标处养护班', commissionedAt: '2022-05-10', heartbeatAt: at(11, 58), onlineStatus: 'online', authorizedResources: ['气温', '风速', '能见度'], resourceStatus: 'normal', replaySupported: true },
  { id: 'DEV-HK-0051', stationId: 'ST-HK-005', model: 'RAD-10 岸基雷达', commType: '光纤', maintenanceOrg: '海口航标处技防班', commissionedAt: '2023-01-12', heartbeatAt: at(11, 59), onlineStatus: 'online', authorizedResources: ['目标跟踪'], resourceStatus: 'normal', replaySupported: false },
  { id: 'DEV-CM-0061', stationId: 'ST-CM-006', model: 'RAD-10 岸基雷达', commType: '光纤', maintenanceOrg: '海口航标处技防班', commissionedAt: '2023-06-20', heartbeatAt: at(11, 59), onlineStatus: 'online', authorizedResources: ['目标跟踪'], resourceStatus: 'normal', replaySupported: false },
  { id: 'DEV-HK-0071', stationId: 'ST-HK-007', model: 'CCTV-4K 枪机', commType: '光纤', maintenanceOrg: '海口航标处技防班', commissionedAt: '2023-03-01', heartbeatAt: at(11, 59), onlineStatus: 'online', authorizedResources: ['前端摄像机'], resourceStatus: 'normal', replaySupported: true },
  { id: 'DEV-DF-0081', stationId: 'ST-DF-008', model: 'WL-600 雷达水位计', commType: '4G', maintenanceOrg: '八所航标处养护班', commissionedAt: '2019-11-05', heartbeatAt: at(9, 12), onlineStatus: 'offline', authorizedResources: ['水位观测'], resourceStatus: 'offline', replaySupported: true },
  { id: 'DEV-SY-0091', stationId: 'ST-SY-009', model: 'WL-300 压力式水位计', commType: '4G', maintenanceOrg: '三亚航标处养护班', commissionedAt: '2018-04-20', heartbeatAt: at(9, 30), onlineStatus: 'offline', authorizedResources: ['水位观测'], resourceStatus: 'offline', replaySupported: false },
  { id: 'DEV-WC-0101', stationId: 'ST-WC-010', model: 'SED-900 含沙量在线分析仪', commType: '4G', maintenanceOrg: '文昌航标处养护班', commissionedAt: '2024-09-12', heartbeatAt: at(11, 58), onlineStatus: 'online', authorizedResources: ['含沙量'], resourceStatus: 'normal', replaySupported: true },
  { id: 'DEV-DF-0111', stationId: 'ST-DF-011', model: 'WS-800 自动气象站', commType: '4G', maintenanceOrg: '八所航标处养护班', commissionedAt: '2025-12-01', heartbeatAt: null, onlineStatus: 'notConnected', authorizedResources: ['气温', '风速'], resourceStatus: 'notConnected', replaySupported: false },
  { id: 'DEV-HK-0121', stationId: 'ST-HK-012', model: 'CCTV-4K 球机', commType: '光纤', maintenanceOrg: '海口航标处技防班', commissionedAt: '2024-02-28', heartbeatAt: at(11, 58), onlineStatus: 'online', authorizedResources: ['前端摄像机'], resourceStatus: 'normal', replaySupported: true }
])

// ---------- 通道 ----------
export const CHANNELS = reactive([
  { id: 'CH-HK-0011', deviceId: 'DEV-HK-0011', stationId: 'ST-HK-001', element: '水位', unit: 'm', samplingPeriodMin: 5, defaultDatum: '1985 国家高程基准', waterLevelDatum: '1985 国家高程基准', layer: '', effectiveFrom: '2021-03-18', effectiveTo: '', sourceMappingKey: 'SRC-WL-HK-01', changeReason: '初始建库', history: [] },
  { id: 'CH-HK-0012', deviceId: 'DEV-HK-0012', stationId: 'ST-HK-001', element: '降雨量', unit: 'mm', samplingPeriodMin: 60, defaultDatum: '累计量', waterLevelDatum: '', layer: '', effectiveFrom: '2021-03-18', effectiveTo: '', sourceMappingKey: 'SRC-RN-HK-01', changeReason: '初始建库', history: [] },
  { id: 'CH-HK-0021', deviceId: 'DEV-HK-0021', stationId: 'ST-HK-002', element: '流速', unit: 'm/s', samplingPeriodMin: 10, defaultDatum: '瞬时值', waterLevelDatum: '', layer: '表层（0.5H）', effectiveFrom: '2020-08-06', effectiveTo: '', sourceMappingKey: 'SRC-CU-HK-01', changeReason: '初始建库', history: [] },
  { id: 'CH-HK-0022', deviceId: 'DEV-HK-0021', stationId: 'ST-HK-002', element: '流速', unit: 'm/s', samplingPeriodMin: 10, defaultDatum: '瞬时值', waterLevelDatum: '', layer: '中层（1.0H）', effectiveFrom: '2020-08-06', effectiveTo: '', sourceMappingKey: 'SRC-CU-HK-02', changeReason: '初始建库', history: [] },
  { id: 'CH-HK-0023', deviceId: 'DEV-HK-0021', stationId: 'ST-HK-002', element: '流向', unit: '°', samplingPeriodMin: 10, defaultDatum: '真北顺时针', waterLevelDatum: '', layer: '表层（0.5H）', effectiveFrom: '2020-08-06', effectiveTo: '', sourceMappingKey: 'SRC-CD-HK-01', changeReason: '初始建库', circular: true, history: [] },
  { id: 'CH-YP-0031', deviceId: 'DEV-YP-0031', stationId: 'ST-YP-003', element: '含沙量', unit: 'kg/m³', samplingPeriodMin: 30, defaultDatum: '垂线平均', waterLevelDatum: '', layer: '', effectiveFrom: '2022-05-10', effectiveTo: '', sourceMappingKey: 'SRC-SS-YP-01', changeReason: '初始建库', history: [] },
  { id: 'CH-YP-0032', deviceId: 'DEV-YP-0031', stationId: 'ST-YP-003', element: '浊度', unit: 'NTU', samplingPeriodMin: 30, defaultDatum: '瞬时值', waterLevelDatum: '', layer: '', effectiveFrom: '2022-05-10', effectiveTo: '', sourceMappingKey: 'SRC-TB-YP-01', changeReason: '初始建库', history: [] },
  { id: 'CH-YP-0041', deviceId: 'DEV-YP-0041', stationId: 'ST-YP-004', element: '气温', unit: '℃', samplingPeriodMin: 30, defaultDatum: '瞬时值', waterLevelDatum: '', layer: '', effectiveFrom: '2022-05-10', effectiveTo: '', sourceMappingKey: 'SRC-AT-YP-01', changeReason: '初始建库', history: [] },
  { id: 'CH-YP-0042', deviceId: 'DEV-YP-0041', stationId: 'ST-YP-004', element: '风速', unit: 'm/s', samplingPeriodMin: 30, defaultDatum: '10 分钟平均', waterLevelDatum: '', layer: '', effectiveFrom: '2022-05-10', effectiveTo: '', sourceMappingKey: 'SRC-WS-YP-01', changeReason: '初始建库', history: [] },
  { id: 'CH-YP-0043', deviceId: 'DEV-YP-0041', stationId: 'ST-YP-004', element: '能见度', unit: 'km', samplingPeriodMin: 60, defaultDatum: '瞬时值', waterLevelDatum: '', layer: '', effectiveFrom: '2022-05-10', effectiveTo: '', sourceMappingKey: 'SRC-VS-YP-01', changeReason: '初始建库', history: [] },
  { id: 'CH-HK-0051', deviceId: 'DEV-HK-0051', stationId: 'ST-HK-005', element: '目标跟踪数', unit: '个', samplingPeriodMin: 5, defaultDatum: '瞬时值', waterLevelDatum: '', layer: '', effectiveFrom: '2023-01-12', effectiveTo: '', sourceMappingKey: 'SRC-RD-HK-01', changeReason: '初始建库', history: [] },
  { id: 'CH-CM-0061', deviceId: 'DEV-CM-0061', stationId: 'ST-CM-006', element: '目标跟踪数', unit: '个', samplingPeriodMin: 5, defaultDatum: '瞬时值', waterLevelDatum: '', layer: '', effectiveFrom: '2023-06-20', effectiveTo: '', sourceMappingKey: 'SRC-RD-CM-01', changeReason: '初始建库', history: [] },
  { id: 'CH-HK-0071', deviceId: 'DEV-HK-0071', stationId: 'ST-HK-007', element: '视频通道', unit: '', samplingPeriodMin: 0, defaultDatum: '', waterLevelDatum: '', layer: '', effectiveFrom: '2023-03-01', effectiveTo: '', sourceMappingKey: 'SRC-VD-HK-01', changeReason: '初始建库', resource: true, history: [] },
  { id: 'CH-DF-0081', deviceId: 'DEV-DF-0081', stationId: 'ST-DF-008', element: '水位', unit: 'm', samplingPeriodMin: 10, defaultDatum: '理论最低潮面', waterLevelDatum: '理论最低潮面', layer: '', effectiveFrom: '2019-11-05', effectiveTo: '', sourceMappingKey: 'SRC-WL-DF-01', changeReason: '初始建库', history: [] },
  { id: 'CH-SY-0091', deviceId: 'DEV-SY-0091', stationId: 'ST-SY-009', element: '水位', unit: 'm', samplingPeriodMin: 10, defaultDatum: '理论最低潮面', waterLevelDatum: '理论最低潮面', layer: '', effectiveFrom: '2018-04-20', effectiveTo: at(9, 30), sourceMappingKey: 'SRC-WL-SY-01', changeReason: '站点停用，通道失效', history: [] },
  { id: 'CH-WC-0101', deviceId: 'DEV-WC-0101', stationId: 'ST-WC-010', element: '含沙量', unit: 'kg/m³', samplingPeriodMin: 30, defaultDatum: '垂线平均', waterLevelDatum: '', layer: '', effectiveFrom: '2024-09-12', effectiveTo: '', sourceMappingKey: 'SRC-SS-WC-01', changeReason: '初始建库', history: [] },
  { id: 'CH-DF-0111', deviceId: 'DEV-DF-0111', stationId: 'ST-DF-011', element: '气温', unit: '℃', samplingPeriodMin: 30, defaultDatum: '瞬时值', waterLevelDatum: '', layer: '', effectiveFrom: '2025-12-01', effectiveTo: '', sourceMappingKey: 'SRC-AT-DF-01', changeReason: '初始建库', history: [] },
  { id: 'CH-HK-0121', deviceId: 'DEV-HK-0121', stationId: 'ST-HK-012', element: '视频通道', unit: '', samplingPeriodMin: 0, defaultDatum: '', waterLevelDatum: '', layer: '', effectiveFrom: '2024-02-28', effectiveTo: '', sourceMappingKey: 'SRC-VD-HK-02', changeReason: '初始建库', resource: true, history: [] }
])

export function stationById(id) { return STATIONS.find((s) => s.id === id) || null }
export function deviceById(id) { return DEVICES.find((d) => d.id === id) || null }
export function channelById(id) { return CHANNELS.find((c) => c.id === id) || null }
export function devicesOf(stationId) { return DEVICES.filter((d) => d.stationId === stationId) }
export function channelsOf(stationId) { return CHANNELS.filter((c) => c.stationId === stationId) }
export function channelsOfDevice(deviceId) { return CHANNELS.filter((c) => c.deviceId === deviceId) }
export function numericChannelsOf(stationId) { return channelsOf(stationId).filter((c) => !c.resource) }

// ---------- 观测数据（逐通道生成，含缺口 / 迟报 / 突变 / 版本） ----------
const OBS = reactive({})
export const obsAll = OBS
export function seriesOf(channelId) { return OBS[channelId] || [] }

const DEMO = {
  'CH-HK-0011': { base: 1.22, amp: 0.06, dp: 2, skips: [['09:05', '09:25']] },
  'CH-HK-0012': { base: 0.4, amp: 0.1, dp: 1 },
  'CH-HK-0021': { base: 0.62, amp: 0.12, dp: 2, skips: [['08:00', '08:30']] },
  'CH-HK-0022': { base: 0.45, amp: 0.08, dp: 2 },
  'CH-HK-0023': { base: 118, amp: 26, dp: 0 },
  'CH-YP-0031': { base: 0.48, amp: 0.08, dp: 3 },
  'CH-YP-0032': { base: 26, amp: 6, dp: 1 },
  'CH-YP-0041': { base: 24.6, amp: 1.8, dp: 1, skips: [['06:00', '06:30']] },
  'CH-YP-0042': { base: 5.2, amp: 1.6, dp: 1 },
  'CH-YP-0043': { base: 8.4, amp: 1.2, dp: 1 },
  'CH-HK-0051': { base: 12, amp: 4, dp: 0 },
  'CH-CM-0061': { base: 8, amp: 3, dp: 0 },
  'CH-DF-0081': { base: 1.86, amp: 0.22, dp: 2, skips: [['07:00', '07:40']], stopAfter: '07:50' },
  'CH-SY-0091': { base: 1.52, amp: 0.18, dp: 2, stopAfter: '09:30' },
  'CH-WC-0101': { base: 0.36, amp: 0.06, dp: 3, skips: [['05:00', '05:20']] }
}

function hmKey(ts) { const d = new Date(ts); return pad(d.getHours()) + ':' + pad(d.getMinutes()) }
function parseHm(s) { const a = s.split(':'); return at(Number(a[0]), Number(a[1])) }
function inSkip(ts, skips) {
  if (!skips) return false
  return skips.some((r) => ts >= parseHm(r[0]) && ts <= parseHm(r[1]))
}

const FIXED = { 'CH-HK-0011': { '09:00': 1.2, '09:05': 1.23, '09:10': 1.25, '09:15': 1.24, '09:20': 1.26, '09:25': 1.27 } }

function buildSeries() {
  CHANNELS.forEach((ch) => {
    const d = DEMO[ch.id]
    if (!d) { OBS[ch.id] = []; return }
    const step = ch.samplingPeriodMin * MIN
    const rows = []
    const stopAt = d.stopAfter ? parseHm(d.stopAfter) : at(12, 0)
    const fixed = FIXED[ch.id] || {}
    for (let t = at(6, 0); t + step <= stopAt; t += step) {
      if (inSkip(t, d.skips)) continue
      const key = hmKey(t)
      const wave = Math.sin((t - at(6, 0)) / (step * 7))
      const v = fixed[key] !== undefined ? fixed[key] : Number((d.base + d.amp * wave).toFixed(d.dp))
      const point = {
        at: t, receivedAt: t + 4000, sourceType: 'raw', sourceName: '原始实测',
        rawValue: v, adoptedValue: v, unit: ch.unit, datum: ch.defaultDatum,
        quality: 'normal', version: 1, repairBatchId: '', isValid: true,
        allowedUses: ['趋势分析', '养护决策参考'], operator: '自动接收'
      }
      rows.push(point)
    }
    OBS[ch.id] = rows
  })
  // 迟报：洋浦泥沙 早间一个时点晚到 25 分钟
  const yp = OBS['CH-YP-0031']
  if (yp && yp.length > 6) { yp[4].quality = 'late'; yp[4].receivedAt = yp[4].at + 25 * MIN }
  // 异常突变：秀英港水位 10:40 原始值 3.42，采用值保持 1.28（原始值永久保留）
  const wl = OBS['CH-HK-0011']
  const jt = wl && wl.find((p) => hmKey(p.at) === '10:40')
  if (jt) { jt.rawValue = 3.42; jt.adoptedValue = 1.28; jt.quality = 'abnormal'; jt.receivedAt = jt.at + 6000 }
}
buildSeries()

// ---------- 告警 ----------
export const ALARMS = reactive([
  {
    id: 'ALM-20261130-01', stationId: 'ST-HK-001', deviceId: 'DEV-HK-0011', channelId: 'CH-HK-0011', element: '水位',
    type: 'dataMissing', firstAbnormalAt: at(9, 5), recentAbnormalAt: at(9, 25), lastNormalAt: at(9, 0),
    level: 'level1', handleStatus: 'acknowledged', activeStatus: 'recovered', ruleVersion: 'RULE-MISS-1.2',
    impactStartAt: at(9, 5), impactEndAt: at(9, 30), gapId: 'GAP-20261130-01',
    rawObservations: [{ at: at(9, 0), text: '最后一条有效实测 1.20 m（采集 09:00:00，接收 09:00:04）' }],
    heartbeatRecords: [{ at: at(9, 30), text: '设备心跳恢复' }],
    handlingRecords: [{ at: at(10, 12), action: '确认告警', note: '已确认，缺口转修复流程', by: '林海（值守）' }]
  },
  {
    id: 'ALM-20261130-02', stationId: 'ST-HK-002', deviceId: 'DEV-HK-0021', channelId: 'CH-HK-0021', element: '流速',
    type: 'dataMissing', firstAbnormalAt: at(8, 0), recentAbnormalAt: at(8, 30), lastNormalAt: at(7, 50),
    level: 'level2', handleStatus: 'pending', activeStatus: 'recovered', ruleVersion: 'RULE-MISS-1.2',
    impactStartAt: at(8, 0), impactEndAt: at(8, 40), gapId: 'GAP-20261130-02',
    rawObservations: [{ at: at(7, 50), text: '最后一条有效实测 0.58 m/s（表层）' }],
    heartbeatRecords: [{ at: at(8, 35), text: '设备心跳正常，数据仍缺' }],
    handlingRecords: []
  },
  {
    id: 'ALM-20261130-03', stationId: 'ST-DF-008', deviceId: 'DEV-DF-0081', channelId: 'CH-DF-0081', element: '水位',
    type: 'commAbnormal', firstAbnormalAt: at(7, 0), recentAbnormalAt: at(9, 12), lastNormalAt: at(6, 50),
    level: 'level1', handleStatus: 'acknowledged', activeStatus: 'recovered', ruleVersion: 'RULE-COMM-1.4',
    impactStartAt: at(7, 0), impactEndAt: at(7, 50), gapId: 'GAP-20261130-03',
    rawObservations: [{ at: at(7, 50), last: '最后一条有效实测 1.84 m（迟到接收 07:58）' }],
    heartbeatRecords: [{ at: at(7, 20), text: '心跳中断（连续 3 次无响应）' }, { at: at(9, 12), text: '心跳恢复' }],
    handlingRecords: [{ at: at(9, 20), action: '确认告警', note: '通信恢复，历史缺口待复核', by: '王举（值守）' }]
  },
  {
    id: 'ALM-20261130-04', stationId: 'ST-HK-001', deviceId: 'DEV-HK-0011', channelId: 'CH-HK-0011', element: '水位',
    type: 'abnormalJump', firstAbnormalAt: at(10, 40), recentAbnormalAt: at(10, 40), lastNormalAt: at(10, 35),
    level: 'level2', handleStatus: 'pending', activeStatus: 'active', ruleVersion: 'RULE-JUMP-2.1',
    impactStartAt: at(10, 40), impactEndAt: at(10, 40), gapId: '',
    rawObservations: [{ at: at(10, 40), text: '触发值 3.42 m（原始观测），当前采用值 1.28 m，阈值 ±0.50 m/5 min' }],
    heartbeatRecords: [{ at: at(10, 40), text: '设备心跳正常' }],
    handlingRecords: []
  },
  {
    id: 'ALM-20261130-05', stationId: 'ST-DF-008', deviceId: 'DEV-DF-0081', channelId: '', element: '',
    type: 'deviceOffline', firstAbnormalAt: at(9, 12), recentAbnormalAt: at(11, 50), lastNormalAt: at(9, 6),
    level: 'level1', handleStatus: 'acknowledged', activeStatus: 'active', ruleVersion: 'RULE-OFFLINE-1.1',
    impactStartAt: at(9, 12), impactEndAt: null, gapId: '',
    rawObservations: [],
    heartbeatRecords: [{ at: at(9, 12), text: '心跳中断，最后一次心跳 09:12:04' }, { at: at(11, 50), text: '仍无心跳（持续 2 小时 38 分）' }],
    handlingRecords: [{ at: at(9, 30), action: '确认告警', note: '已联系现场，安排巡检', by: '王举（值守）' }]
  },
  {
    id: 'ALM-20261130-06', stationId: 'ST-YP-004', deviceId: 'DEV-YP-0041', channelId: 'CH-YP-0041', element: '气温',
    type: 'dataMissing', firstAbnormalAt: at(6, 0), recentAbnormalAt: at(6, 30), lastNormalAt: at(5, 30),
    level: 'level3', handleStatus: 'acknowledged', activeStatus: 'recovered', ruleVersion: 'RULE-MISS-1.2',
    impactStartAt: at(6, 0), impactEndAt: at(7, 0), gapId: 'GAP-20261130-04',
    rawObservations: [{ at: at(5, 30), text: '最后一条有效实测 23.9 ℃' }],
    heartbeatRecords: [{ at: at(6, 50), text: '心跳正常' }],
    handlingRecords: [{ at: at(7, 20), action: '登记说明', note: '疑似采集器重启，已恢复上报', by: '陈青（维护）' }]
  },
  {
    id: 'ALM-20261130-07', stationId: 'ST-WC-010', deviceId: 'DEV-WC-0101', channelId: 'CH-WC-0101', element: '含沙量',
    type: 'dataMissing', firstAbnormalAt: at(5, 0), recentAbnormalAt: at(5, 30), lastNormalAt: at(4, 30),
    level: 'level3', handleStatus: 'acknowledged', activeStatus: 'recovered', ruleVersion: 'RULE-MISS-1.2',
    impactStartAt: at(5, 0), impactEndAt: at(6, 0), gapId: 'GAP-20261130-05',
    rawObservations: [], heartbeatRecords: [], handlingRecords: [{ at: at(6, 10), action: '确认告警', note: '', by: '陈青（维护）' }]
  }
])

// ---------- 缺口 ----------
function plannedStopList() {
  return [{ startAt: at(8, 20), endAt: at(8, 30), reason: '计划检修停采', registeredAt: at(7, 0) }]
}

export const GAPS = reactive([
  {
    id: 'GAP-20261130-01', alarmId: 'ALM-20261130-01', stationId: 'ST-HK-001', deviceId: 'DEV-HK-0011', channelId: 'CH-HK-0011',
    element: '水位', startAt: at(9, 0), endAt: at(9, 30), unit: 'm', datum: '1985 国家高程基准', samplingPeriodMin: 5,
    expectedCount: 6, actualArrivedCount: 0, remainingCount: 0, status: 'closed', plannedStopPeriods: [],
    backfillSources: [{ id: 'FILE-HK-WL-20261130.csv', name: '秀英港水位原始报文 20261130.csv', rows: 288, authorized: true, kind: 'file' }]
  },
  {
    id: 'GAP-20261130-02', alarmId: 'ALM-20261130-02', stationId: 'ST-HK-002', deviceId: 'DEV-HK-0021', channelId: 'CH-HK-0021',
    element: '流速', startAt: at(8, 0), endAt: at(8, 40), unit: 'm/s', datum: '瞬时值', samplingPeriodMin: 10,
    expectedCount: 3, actualArrivedCount: 0, remainingCount: 3, status: 'pending', plannedStopPeriods: plannedStopList(),
    backfillSources: []
  },
  {
    id: 'GAP-20261130-03', alarmId: 'ALM-20261130-03', stationId: 'ST-DF-008', deviceId: 'DEV-DF-0081', channelId: 'CH-DF-0081',
    element: '水位', startAt: at(7, 0), endAt: at(7, 40), unit: 'm', datum: '理论最低潮面', samplingPeriodMin: 10,
    expectedCount: 4, actualArrivedCount: 0, remainingCount: 4, status: 'pendingReview', plannedStopPeriods: [],
    backfillSources: [
      { id: 'FILE-DF-WL-20261130.xlsx', name: '八所港水位历史回填 20261130.xlsx', rows: 144, authorized: true, kind: 'file' },
      { id: 'BATCH-AUTH-DF-0031', name: '授权历史批次 AUTH-DF-0031（八所港 2026-11 水位回填）', rows: 144, authorized: true, kind: 'batch' }
    ]
  },
  {
    id: 'GAP-20261130-04', alarmId: 'ALM-20261130-06', stationId: 'ST-YP-004', deviceId: 'DEV-YP-0041', channelId: 'CH-YP-0041',
    element: '气温', startAt: at(6, 0), endAt: at(7, 0), unit: '℃', datum: '瞬时值', samplingPeriodMin: 30,
    expectedCount: 2, actualArrivedCount: 0, remainingCount: 2, status: 'partial', plannedStopPeriods: [],
    backfillSources: [
      { id: 'FILE-YP-AT-20261130.csv', name: '洋浦气象气温回填 20261130.csv', rows: 48, authorized: true, kind: 'file' },
      { id: 'BATCH-AUTH-YP-0017', name: '授权历史批次 AUTH-YP-0017（洋浦气象 2026-11 气温回填）', rows: 48, authorized: true, kind: 'batch' }
    ]
  },
  {
    id: 'GAP-20261130-05', alarmId: 'ALM-20261130-07', stationId: 'ST-WC-010', deviceId: 'DEV-WC-0101', channelId: 'CH-WC-0101',
    element: '含沙量', startAt: at(5, 0), endAt: at(6, 0), unit: 'kg/m³', datum: '垂线平均', samplingPeriodMin: 30,
    expectedCount: 2, actualArrivedCount: 0, remainingCount: 2, status: 'closed', plannedStopPeriods: [],
    backfillSources: [{ id: 'FILE-WC-SS-20261130.csv', name: '清澜港含沙量回填 20261130.csv', rows: 24, authorized: true, kind: 'file' }]
  }
])

export function gapById(id) { return GAPS.find((g) => g.id === id) || null }
export function alarmById(id) { return ALARMS.find((a) => a.id === id) || null }
export function alarmsOfStation(stationId) { return ALARMS.filter((a) => a.stationId === stationId) }

// 应采时点（[startAt, endAt)，排除已登记生效的计划停采）
export function expectedSlots(gap) {
  const step = (gap.samplingPeriodMin || 5) * MIN
  const out = []
  for (let t = gap.startAt; t < gap.endAt; t += step) {
    const stopped = (gap.plannedStopPeriods || []).some((p) => t >= p.startAt && t < p.endAt)
    if (!stopped) out.push(t)
  }
  return out
}

// ---------- 批次与候选记录 ----------
function cand(id, batchId, collectedAt, rawValue, currentAdoptedValue, candidateValue, method, extra) {
  const ch = channelById(extra.channelId)
  return Object.assign({
    id: id, batchId: batchId, collectedAt: collectedAt, rawValue: rawValue,
    currentAdoptedValue: currentAdoptedValue, candidateValue: candidateValue,
    unit: ch ? ch.unit : '', method: method, quality: method === 'interpolation' ? 'estimated' : 'normal',
    checkStatus: 'valid', checkReason: '', sourceEvidence: '', sourceFileId: '', sourceRowNo: null,
    reviewStatus: 'pending', reviewReason: '', version: 1, versionChanged: false,
    versionStart: 1, versionNow: 1, candidateVersion: 1,
    allowedUses: method === 'interpolation' ? ['趋势分析（估算）'] : ['趋势分析', '养护决策参考']
  }, extra || {})
}

export const BATCHES = reactive([
  {
    id: 'B-20261130-0001', gapId: 'GAP-20261130-01', method: 'manual', status: 'approved', sourceName: '现场实测登记（RTK 比对）',
    evidence: '现场水尺读数照片 · 附件 EVD-0001.jpg', breakpoint: null,
    requestedStartAt: at(9, 0), requestedEndAt: at(9, 30), progress: 100, successCount: 3, skippedCount: 0, returnedCount: 0,
    createdBy: '林海（值守）', createdAt: at(10, 20), submittedAt: at(10, 26), reviewedBy: '吴敏（复核）', reviewedAt: at(10, 41),
    idempotencyKey: 'IDEM-20261130-0001',
    timeline: [{ at: at(10, 20), text: '创建批次（人工补录）', by: '林海（值守）' }, { at: at(10, 26), text: '提交复核', by: '林海（值守）' }, { at: at(10, 41), text: '逐行复核通过 3 行，更新采用值', by: '吴敏（复核）' }],
    candidates: null
  },
  {
    id: 'B-20261130-0002', gapId: 'GAP-20261130-01', method: 'interpolation', status: 'approved', sourceName: '线性插值规则 RULE-INT-1.0',
    evidence: '前后边界实测 09:00 与 09:30', breakpoint: null,
    requestedStartAt: at(9, 20), requestedEndAt: at(9, 30), progress: 100, successCount: 2, skippedCount: 0, returnedCount: 0,
    createdBy: '吴敏（复核）', createdAt: at(10, 50), submittedAt: at(10, 55), reviewedBy: '吴敏（复核）', reviewedAt: at(11, 6),
    idempotencyKey: 'IDEM-20261130-0002',
    timeline: [{ at: at(10, 50), text: '创建批次（插值补齐，规则版本 RULE-INT-1.0）', by: '吴敏（复核）' }, { at: at(11, 6), text: '复核通过 2 行，标记为已批准估算', by: '吴敏（复核）' }],
    candidates: null
  },
  {
    id: 'B-20261130-0003', gapId: 'GAP-20261130-03', method: 'backfill', status: 'pendingReview', sourceName: '八所港水位历史回填 20261130.xlsx',
    evidence: '授权历史批次 AUTH-DF-0031 · 文件 FILE-DF-WL-20261130.xlsx', breakpoint: null,
    requestedStartAt: at(7, 0), requestedEndAt: at(7, 40), progress: 100, successCount: 3, skippedCount: 1, returnedCount: 0,
    createdBy: '吴敏（复核）', createdAt: at(10, 5), submittedAt: at(10, 15), reviewedBy: '', reviewedAt: null,
    idempotencyKey: 'IDEM-20261130-0003',
    timeline: [{ at: at(10, 5), text: '创建批次（历史回填）', by: '吴敏（复核）' }, { at: at(10, 15), text: '提交复核，4 行可提交、1 行同值重复已跳过', by: '吴敏（复核）' }],
    candidates: null
  },
  {
    id: 'B-20261130-0004', gapId: 'GAP-20261130-04', method: 'manual', status: 'pendingReview', sourceName: '现场补录（手记）',
    evidence: '现场记录表 · 附件 EVD-0002.jpg', breakpoint: null,
    requestedStartAt: at(6, 0), requestedEndAt: at(7, 0), progress: 100, successCount: 1, skippedCount: 0, returnedCount: 1,
    createdBy: '陈青（维护）', createdAt: at(7, 30), submittedAt: at(7, 40), reviewedBy: '吴敏（复核）', reviewedAt: at(8, 2),
    idempotencyKey: 'IDEM-20261130-0004',
    timeline: [{ at: at(7, 30), text: '创建批次（人工补录）', by: '陈青（维护）' }, { at: at(7, 40), text: '提交复核', by: '陈青（维护）' }, { at: at(8, 2), text: '复核：06:00 通过，06:30 退回（实测值缺少凭证）', by: '吴敏（复核）' }],
    candidates: null
  },
  {
    id: 'B-20261130-0005', gapId: 'GAP-20261130-05', method: 'manual', status: 'approved', sourceName: '实验室采样比对',
    evidence: '采样记录 · 附件 EVD-0003.jpg', breakpoint: null,
    requestedStartAt: at(5, 0), requestedEndAt: at(6, 0), progress: 100, successCount: 2, skippedCount: 0, returnedCount: 0,
    createdBy: '陈青（维护）', createdAt: at(6, 5), submittedAt: at(6, 10), reviewedBy: '吴敏（复核）', reviewedAt: at(6, 30),
    idempotencyKey: 'IDEM-20261130-0005',
    timeline: [{ at: at(6, 5), text: '创建批次（人工补录）', by: '陈青（维护）' }, { at: at(6, 30), text: '复核通过 2 行', by: '吴敏（复核）' }],
    candidates: null
  }
])

export const CANDIDATES = reactive([
  cand('C-0001-1', 'B-20261130-0001', at(9, 5), 1.23, null, 1.23, 'manual', { channelId: 'CH-HK-0011', sourceEvidence: '现场水尺读数 09:05 · EVD-0001.jpg', reviewStatus: 'approved', reviewReason: '', version: 1 }),
  cand('C-0001-2', 'B-20261130-0001', at(9, 10), 1.25, null, 1.25, 'manual', { channelId: 'CH-HK-0011', sourceEvidence: '现场水尺读数 09:10 · EVD-0001.jpg', reviewStatus: 'approved', version: 1 }),
  cand('C-0001-3', 'B-20261130-0001', at(9, 15), 1.24, null, 1.24, 'manual', { channelId: 'CH-HK-0011', sourceEvidence: '现场水尺读数 09:15 · EVD-0001.jpg', reviewStatus: 'approved', version: 1 }),
  cand('C-0002-1', 'B-20261130-0002', at(9, 20), null, null, 1.26, 'interpolation', { channelId: 'CH-HK-0011', sourceEvidence: '线性插值 · 前后边界 09:00=1.20、09:30=1.30', reviewStatus: 'approved', quality: 'estimated', version: 1 }),
  cand('C-0002-2', 'B-20261130-0002', at(9, 25), null, null, 1.27, 'interpolation', { channelId: 'CH-HK-0011', sourceEvidence: '线性插值 · 前后边界 09:00=1.20、09:30=1.30', reviewStatus: 'approved', quality: 'estimated', version: 1 }),
  cand('C-0003-1', 'B-20261130-0003', at(7, 0), 1.84, null, 1.84, 'backfill', { channelId: 'CH-DF-0081', sourceEvidence: 'FILE-DF-WL-20261130.xlsx 第 37 行（原时标 20261130 07:00，单位 m）', sourceFileId: 'FILE-DF-WL-20261130.xlsx', sourceRowNo: 37, checkStatus: 'valid', versionChanged: true, versionStart: 1, versionNow: 2, candidateVersion: 2 }),
  cand('C-0003-2', 'B-20261130-0003', at(7, 10), 1.86, null, 1.86, 'backfill', { channelId: 'CH-DF-0081', sourceEvidence: 'FILE-DF-WL-20261130.xlsx 第 39 行', sourceFileId: 'FILE-DF-WL-20261130.xlsx', sourceRowNo: 39, checkStatus: 'duplicate', checkReason: '该文件第 42 行同为 07:10、1.86 m，相同来源、相同采集时刻且数值一致，可跳过' }),
  cand('C-0003-3', 'B-20261130-0003', at(7, 20), 1.92, 1.88, 1.92, 'backfill', { channelId: 'CH-DF-0081', sourceEvidence: 'FILE-DF-WL-20261130.xlsx 第 41 行；当前采用值来自迟到实测 1.88 m（版本 1）', sourceFileId: 'FILE-DF-WL-20261130.xlsx', sourceRowNo: 41, checkStatus: 'conflict', checkReason: '当前采用值与候选值不一致，请核对来源凭证后处理', version: 1 }),
  cand('C-0003-4', 'B-20261130-0003', at(7, 30), 2.1, null, 210, 'backfill', { channelId: 'CH-DF-0081', sourceEvidence: 'FILE-DF-WL-20261130.xlsx 第 43 行', sourceFileId: 'FILE-DF-WL-20261130.xlsx', sourceRowNo: 43, checkStatus: 'error', checkReason: '单位不一致（文件为 cm，通道为 m），不自动换算，本行不计入可提交数量' }),
  cand('C-0004-1', 'B-20261130-0004', at(6, 0), 23.9, null, 23.9, 'manual', { channelId: 'CH-YP-0041', sourceEvidence: '现场记录表 06:00 · EVD-0002.jpg', reviewStatus: 'approved', version: 1 }),
  cand('C-0004-2', 'B-20261130-0004', at(6, 30), 23.6, null, 23.6, 'manual', { channelId: 'CH-YP-0041', sourceEvidence: '现场记录表 06:30（无凭证附件）', reviewStatus: 'returned', reviewReason: '实测值缺少凭证，请补充后重新提交', version: 1 }),
  cand('C-0005-1', 'B-20261130-0005', at(5, 0), 0.34, null, 0.34, 'manual', { channelId: 'CH-WC-0101', sourceEvidence: '实验室采样记录 05:00 · EVD-0003.jpg', reviewStatus: 'approved', version: 1 }),
  cand('C-0005-2', 'B-20261130-0005', at(5, 30), 0.35, null, 0.35, 'manual', { channelId: 'CH-WC-0101', sourceEvidence: '实验室采样记录 05:30 · EVD-0003.jpg', reviewStatus: 'approved', version: 1 })
])

export function batchesOf(gapId) { return BATCHES.filter((b) => b.gapId === gapId) }
export function batchById(id) { return BATCHES.find((b) => b.id === id) || null }
export function candidatesOf(batchId) { return CANDIDATES.filter((c) => c.batchId === batchId) }

// ---------- 观测读写 ----------
function pushPoint(channelId, point) {
  if (!OBS[channelId]) OBS[channelId] = []
  OBS[channelId].push(point)
  OBS[channelId].sort((a, b) => a.at - b.at)
}
export function pointAt(channelId, ts) { return (OBS[channelId] || []).find((p) => p.at === ts) || null }
export function pointsBetween(channelId, from, to) {
  return (OBS[channelId] || []).filter((p) => p.at >= from && p.at < to)
}
export function lastPointBefore(channelId, ts) {
  const rows = (OBS[channelId] || []).filter((p) => p.at < ts && p.adoptedValue !== null && p.adoptedValue !== undefined)
  return rows.length ? rows[rows.length - 1] : null
}
export function firstPointAfter(channelId, ts) {
  const rows = (OBS[channelId] || []).filter((p) => p.at > ts && p.adoptedValue !== null && p.adoptedValue !== undefined)
  return rows.length ? rows[0] : null
}
export function latestObservation(channelId) {
  const rows = (OBS[channelId] || []).filter((p) => p.adoptedValue !== null && p.adoptedValue !== undefined)
  return rows.length ? rows[rows.length - 1] : null
}

// 迟到实测（八所港 07:20 在复核期间到达），批次校验时与回填值冲突
pushPoint('CH-DF-0081', {
  at: at(7, 20), receivedAt: at(9, 14), sourceType: 'raw', sourceName: '原始实测（迟到）',
  rawValue: 1.88, adoptedValue: 1.88, unit: 'm', datum: '理论最低潮面', quality: 'late',
  version: 1, repairBatchId: '', isValid: true, allowedUses: ['趋势分析', '养护决策参考'], operator: '自动接收'
})

// 已通过复核的候选记录写入采用值（演示数据初始化）
function materializeApproved() {
  CANDIDATES.forEach((c) => {
    if (c.reviewStatus !== 'approved' || c.checkStatus === 'duplicate' || c.checkStatus === 'error') return
    const exists = pointAt(channelById(c.channelId).id, c.collectedAt)
    if (exists) {
      exists.adoptedValue = c.candidateValue
      exists.sourceType = c.method
      exists.sourceName = dictLabel('sourceType', c.method)
      exists.quality = c.quality
      exists.version = (exists.version || 1) + 1
      exists.repairBatchId = c.batchId
      return
    }
    const ch = channelById(c.channelId)
    pushPoint(c.channelId, {
      at: c.collectedAt, receivedAt: c.collectedAt + 3600000, sourceType: c.method,
      sourceName: dictLabel('sourceType', c.method), rawValue: c.rawValue, adoptedValue: c.candidateValue,
      unit: ch.unit, datum: ch.defaultDatum, quality: c.quality, version: c.version || 1,
      repairBatchId: c.batchId, isValid: true, allowedUses: c.allowedUses, operator: '复核人 吴敏'
    })
  })
}

// ---------- 统计口径 ----------
export function refreshGap(gap) {
  const slots = expectedSlots(gap)
  const pts = pointsBetween(gap.channelId, gap.startAt, gap.endAt)
  let measured = 0
  let estimated = 0
  pts.forEach((p) => {
    if (p.adoptedValue === null || p.adoptedValue === undefined) return
    if (p.quality === 'estimated' || p.sourceType === 'interpolation') estimated += 1
    else measured += 1
  })
  gap.expectedCount = slots.length
  gap.actualArrivedCount = measured
  gap.remainingCount = Math.max(0, slots.length - measured - estimated)
  return gap
}

export function rateStats(gap) {
  refreshGap(gap)
  const expected = gap.expectedCount
  const pts = pointsBetween(gap.channelId, gap.startAt, gap.endAt)
  const measured = gap.actualArrivedCount
  const estimated = Math.max(0, pts.filter((p) => p.adoptedValue !== null && p.adoptedValue !== undefined && (p.quality === 'estimated' || p.sourceType === 'interpolation')).length)
  const covered = Math.min(expected, measured + estimated)
  const missing = Math.max(0, expected - covered)
  return {
    expected: expected, measured: measured, estimated: estimated, covered: covered, missing: missing,
    measuredText: fmtRate(measured, expected), coverageText: fmtRate(covered, expected),
    measuredPct: expected ? Number(((measured / expected) * 100).toFixed(1)) : null,
    coveragePct: expected ? Number(((covered / expected) * 100).toFixed(1)) : null,
    zeroExpected: expected === 0
  }
}

// 缺口逐时点明细：应采时刻 / 当前记录 / 候选记录
export function gapPointRows(gap) {
  const slots = expectedSlots(gap)
  const batch = batchesOf(gap.id).find((b) => b.status === 'pendingReview') || batchesOf(gap.id)[0]
  const cands = batch ? candidatesOf(batch.id) : []
  return slots.map((t) => {
    const cur = pointAt(gap.channelId, t)
    const c = cands.find((x) => x.collectedAt === t)
    return {
      at: t, current: cur, candidate: c || null,
      quality: cur ? cur.quality : (c ? c.quality : 'missing'),
      version: cur ? cur.version : (c ? c.version : null)
    }
  })
}

// ---------- 修复方式可用性 ----------
export function interpolationCheck(gap) {
  const ch = channelById(gap.channelId)
  const prev = lastPointBefore(gap.channelId, gap.startAt)
  const next = firstPointAfter(gap.channelId, gap.endAt - 1)
  if (!prev) return { ok: false, reason: '前后边界实测点不足，不能生成估算', detail: '缺少前侧边界实测点' }
  if (!next) return { ok: false, reason: '前后边界实测点不足，不能生成估算', detail: '缺少后侧边界实测点' }
  if (ch.unit !== gap.unit) return { ok: false, reason: '通道单位与缺口单位不一致，不能生成估算', detail: '单位不一致' }
  if (ch.defaultDatum !== gap.datum) return { ok: false, reason: '通道基准与缺口基准不一致，不能生成估算', detail: '基准不一致' }
  if (ch.circular) return { ok: false, reason: '该环形量尚未配置适配规则，不能启用插值', detail: '环形量未配置规则' }
  // 跨设备 / 通道变更：变更生效时刻落在缺口区间内时，两侧边界不属于同一设备口径，禁止生成估算
  const st = stationById(gap.stationId)
  const changedInGap = st && Array.isArray(st.channelHistory)
    ? st.channelHistory.some((h) => {
      if (!h || !h.effectiveAt) return false
      const t = new Date(String(h.effectiveAt).replace(' ', 'T') + ':00').getTime()
      return isFinite(t) && t >= gap.startAt && t < gap.endAt
    })
    : false
  if (changedInGap) return { ok: false, reason: '缺口区间内发生设备或通道变更，不能生成估算', detail: '跨设备变更' }
  const maxGap = 12
  if (gap.expectedCount > maxGap) return { ok: false, reason: '缺口长度超出插值规则允许的最大范围（' + maxGap + ' 个应采点），不能生成估算', detail: '超出规则允许最大缺口' }
  return { ok: true, reason: '', prev: prev, next: next, ruleVersion: 'RULE-INT-1.0', maxGap: maxGap, detail: '前后边界实测点齐备，可生成候选估算' }
}

export function methodOptions(gap) {
  const dev = deviceById(gap.deviceId)
  const ic = interpolationCheck(gap)
  const hasBackfill = !!(gap.backfillSources && gap.backfillSources.length)
  return [
    { value: 'manual', label: '人工补录', desc: '按实测依据逐行登记；缺少实测依据时可填草稿但不可提交', disabled: false, reason: '' },
    { value: 'resume', label: '断点续传', desc: '从已确认断点重取报文；断点按已确认入库的连续位置推进', disabled: !(dev && dev.replaySupported), reason: dev && dev.replaySupported ? '' : '来源接口不支持重放，可改用历史回填' },
    { value: 'backfill', label: '历史回填', desc: '从历史文件或授权历史批次回填实测值', disabled: !hasBackfill, reason: hasBackfill ? '' : '暂无可用来源文件或授权历史批次' },
    { value: 'interpolation', label: '插值补齐', desc: '按规则生成候选估算，复核批准后才计入含估算覆盖率', disabled: !ic.ok, reason: ic.ok ? '' : ic.reason }
  ]
}

// ---------- 演示交互：建批 / 校验 / 复核 ----------
let seq = 100
function nextId(prefix) { seq += 1; return prefix + '-' + seq }

export function buildManualRows(gap, drafts) {
  return drafts.map((d) => cand(nextId('C'), 'draft', d.at, d.value, null, d.value, 'manual', {
    channelId: gap.channelId, sourceEvidence: d.evidence || '', checkStatus: d.evidence ? 'valid' : 'error',
    checkReason: d.evidence ? '' : '缺少来源凭证，可保存草稿但不可提交'
  }))
}

export function buildBackfillRows(gap, sourceId) {
  const ch = channelById(gap.channelId)
  const src = (gap.backfillSources || []).find((s) => s.id === sourceId) || (gap.backfillSources || [])[0] || {}
  const srcLabel = src.kind === 'batch' ? '授权历史批次 ' + src.id : 'FILE ' + (src.id || 'UNKNOWN')
  const rows = []
  const step = gap.samplingPeriodMin * MIN
  let i = 0
  for (let t = gap.startAt; t < gap.endAt; t += step) {
    const cur = pointAt(ch.id, t)
    const v = Number((1.8 + 0.06 * i).toFixed(2))
    const row = cand(nextId('C'), 'draft', t, v, cur ? cur.adoptedValue : null, v, 'backfill', {
      channelId: gap.channelId,
      sourceEvidence: srcLabel + ' 第 ' + (37 + i) + ' 行（原时标 ' + fmtTime(t) + '，单位 ' + ch.unit + '）',
      sourceFileId: src.id || 'FILE-UNKNOWN', sourceRowNo: 37 + i
    })
    if (cur && cur.adoptedValue !== null && cur.adoptedValue !== undefined && Math.abs(cur.adoptedValue - v) > 0.0001) {
      row.checkStatus = 'conflict'
      row.checkReason = '当前采用值与候选值不一致，请核对来源凭证后处理'
    } else if (cur && cur.adoptedValue !== null && Math.abs(cur.adoptedValue - v) <= 0.0001) {
      row.checkStatus = 'duplicate'
      row.checkReason = '相同来源、相同采集时刻且数值一致，可跳过'
    }
    rows.push(row)
    i += 1
  }
  return rows
}

export function buildResumeRows(gap) {
  const ch = channelById(gap.channelId)
  const step = gap.samplingPeriodMin * MIN
  const rows = []
  let i = 0
  for (let t = gap.startAt; t < gap.endAt; t += step) {
    if (pointAt(ch.id, t)) { i += 1; continue }
    const v = Number((1.8 + 0.06 * i).toFixed(2))
    rows.push(cand(nextId('C'), 'draft', t, v, null, v, 'resume', {
      channelId: gap.channelId, sourceEvidence: '报文重放 · 断点 ' + fmtTime(gap.startAt) + ' 之后第 ' + (i + 1) + ' 帧'
    }))
    i += 1
  }
  return rows
}

export function buildInterpolationRows(gap) {
  const ch = channelById(gap.channelId)
  const ic = interpolationCheck(gap)
  if (!ic.ok) return []
  const slots = expectedSlots(gap).filter((t) => !pointAt(ch.id, t))
  const rows = []
  const total = slots.length + 1
  slots.forEach((t, i) => {
    const ratio = (i + 1) / total
    const v = Number((ic.prev.adoptedValue + (ic.next.adoptedValue - ic.prev.adoptedValue) * ratio).toFixed(2))
    rows.push(cand(nextId('C'), 'draft', t, null, null, v, 'interpolation', {
      channelId: gap.channelId, quality: 'estimated',
      sourceEvidence: '线性插值 · 规则版本 ' + ic.ruleVersion + ' · 边界 ' + fmtTime(ic.prev.at) + '=' + ic.prev.adoptedValue + '、' + fmtTime(ic.next.at) + '=' + ic.next.adoptedValue
    }))
  })
  return rows
}

export function submitBatch(gap, method, rows, meta) {
  if (meta && meta.idempotencyKey) {
    const exist = BATCHES.find((b) => b.idempotencyKey === meta.idempotencyKey)
    if (exist) return exist
  }
  const batch = {
    id: nextId('B-20261130'), gapId: gap.id, method: method,
    status: 'pendingReview', sourceName: (meta && meta.sourceName) || dictLabel('repairMethod', method),
    evidence: (meta && meta.evidence) || '', breakpoint: (meta && meta.breakpoint) || null,
    requestedStartAt: gap.startAt, requestedEndAt: gap.endAt, progress: 100,
    successCount: rows.filter((r) => r.checkStatus === 'valid' || r.checkStatus === 'conflict').length,
    skippedCount: rows.filter((r) => r.checkStatus === 'duplicate').length,
    returnedCount: 0, createdBy: currentRole().label, createdAt: Date.now(), submittedAt: Date.now(),
    reviewedBy: '', reviewedAt: null, idempotencyKey: (meta && meta.idempotencyKey) || 'IDEM-' + gap.id + '-' + Date.now(),
    timeline: [{ at: Date.now(), text: '提交复核（' + dictLabel('repairMethod', method) + '），' + rows.length + ' 行', by: currentRole().label }],
    candidates: null
  }
  BATCHES.push(batch)
  rows.forEach((r) => { r.batchId = batch.id; CANDIDATES.push(r) })
  gap.status = 'pendingReview'
  refreshGap(gap)
  return batch
}

export function approveRows(batchId, ids) {
  const batch = batchById(batchId)
  const rows = candidatesOf(batchId).filter((c) => ids.indexOf(c.id) >= 0)
  rows.forEach((c) => {
    if (c.checkStatus === 'error') return
    if (c.checkStatus === 'conflict' && !c.conflictResolved) return
    c.reviewStatus = 'approved'
    c.reviewReason = ''
    materializeCandidate(c, batch.method)
  })
  finishBatch(batch, rows)
  return rows
}

export function returnRows(batchId, ids, reason) {
  const batch = batchById(batchId)
  const rows = candidatesOf(batchId).filter((c) => ids.indexOf(c.id) >= 0)
  rows.forEach((c) => { c.reviewStatus = 'returned'; c.reviewReason = reason })
  finishBatch(batch, rows)
  return rows
}

export function resolveConflict(candidateId, action, reason) {
  const c = CANDIDATES.find((x) => x.id === candidateId)
  if (!c) return null
  c.conflictResolved = true
  c.conflictAction = action
  c.conflictReason = reason
  if (action === 'keep') {
    c.reviewStatus = 'returned'
    c.reviewReason = '保留现值（' + reason + '）'
  }
  return c
}

function materializeCandidate(c, method) {
  const ch = channelById(c.channelId || '')
  if (!ch) return
  const exists = pointAt(ch.id, c.collectedAt)
  if (exists) {
    exists.adoptedValue = c.candidateValue
    exists.sourceType = method
    exists.sourceName = dictLabel('sourceType', method)
    exists.quality = c.quality
    exists.version = (exists.version || 1) + 1
    exists.repairBatchId = c.batchId
    exists.allowedUses = c.allowedUses
    return
  }
  pushPoint(ch.id, {
    at: c.collectedAt, receivedAt: c.collectedAt + 3600000, sourceType: method,
    sourceName: dictLabel('sourceType', method), rawValue: c.rawValue, adoptedValue: c.candidateValue,
    unit: ch.unit, datum: ch.defaultDatum, quality: c.quality, version: c.version || 1,
    repairBatchId: c.batchId, isValid: true, allowedUses: c.allowedUses, operator: currentRole().label
  })
}

function finishBatch(batch, rows) {
  if (!batch) return
  const gap = gapById(batch.gapId)
  const all = candidatesOf(batch.id)
  const pending = all.filter((c) => c.reviewStatus === 'pending').length
  batch.successCount = all.filter((c) => c.reviewStatus === 'approved').length
  batch.returnedCount = all.filter((c) => c.reviewStatus === 'returned').length
  batch.skippedCount = all.filter((c) => c.checkStatus === 'duplicate').length
  batch.reviewedBy = currentRole().label
  batch.reviewedAt = Date.now()
  batch.timeline.push({ at: Date.now(), text: '复核：通过 ' + batch.successCount + ' 行，退回 ' + batch.returnedCount + ' 行' + (rows.length ? '（本批 ' + rows.length + ' 行）' : ''), by: currentRole().label })
  if (pending === 0) batch.status = 'approved'
  if (gap) {
    refreshGap(gap)
    if (gap.remainingCount === 0 && pending === 0) gap.status = 'closed'
    else if (gap.status === 'closed') gap.status = 'partial'
    else if (pending > 0) gap.status = 'pendingReview'
    else gap.status = 'partial'
  }
}

export function saveDraft(gap, payload) {
  gap.draft = Object.assign({ savedAt: Date.now(), savedBy: currentRole().label }, payload)
  if (gap.status === 'pending') gap.status = 'processing'
  return gap.draft
}
export function draftOf(gap) { return gap.draft || null }

// 字典项取值：视图里统一按 { value, label, tone, desc } 使用
export function dictItem(key, value) {
  const list = DICTS[key] || []
  const hit = list.find((x) => x.value === value)
  return hit || { value: value, label: value === undefined || value === null ? '—' : String(value), tone: 'mute', desc: '' }
}

// 站点点位汇总（P-01 右侧详情 / P-02 名录用）
export function stationSummary(station) {
  const devs = devicesOf(station.id)
  const online = devs.filter((d) => d.onlineStatus === 'online').length
  const offline = devs.filter((d) => d.onlineStatus === 'offline').length
  const notConnected = devs.filter((d) => d.onlineStatus === 'notConnected').length
  const chans = numericChannelsOf(station.id)
  let latest = null
  let latestCh = null
  chans.forEach((c) => {
    const p = latestObservation(c.id)
    if (p && (!latest || p.at > latest.at)) { latest = p; latestCh = c }
  })
  const quality = latest ? latest.quality : (notConnected === devs.length && devs.length ? 'missing' : station.qualitySummary)
  const deviceText = devs.length === 0 ? '未接入' : (notConnected === devs.length ? '未接入' : online + '/' + devs.length + ' 在线')
  let observationKind = 'normal'
  if (!devs.length || notConnected === devs.length) observationKind = 'notConnected'
  else if (offline === devs.length) observationKind = 'offline'
  else if (station.enableStatus === 'disabled') observationKind = 'disabled'
  return {
    devices: devs, channels: chans, onlineCount: online, offlineCount: offline, notConnectedCount: notConnected,
    deviceText: deviceText, deviceTone: notConnected === devs.length || !devs.length ? 'mute' : (offline ? 'bad' : 'ok'),
    comm: dictItem('commStatus', station.commStatus), quality: dictItem('quality', quality),
    latest: latest, latestChannel: latestCh,
    observationKind: observationKind,
    resourceChannels: channelsOf(station.id).filter((c) => c.resource),
    alarmCount: alarmsOfStation(station.id).filter((a) => a.activeStatus === 'active').length,
    pendingAlarmCount: alarmsOfStation(station.id).filter((a) => a.handleStatus === 'pending').length
  }
}

// 点位告警角标（地图）
export function stationAlarmTone(stationId) {
  const rows = alarmsOfStation(stationId)
  if (rows.some((a) => a.activeStatus === 'active')) return 'bad'
  if (rows.some((a) => a.handleStatus === 'pending')) return 'warn'
  return ''
}

// ---------- 质量报告 ----------
export function qualityData(filter) {
  const from = (filter && filter.from) || at(6, 0)
  const to = (filter && filter.to) || at(12, 0)
  const stationId = (filter && filter.stationId) || ''
  const element = (filter && filter.element) || ''
  const rows = []
  STATIONS.forEach((s) => {
    if (stationId && s.id !== stationId) return
    if (s.type === 'video' || s.type === 'radar') return
    numericChannelsOf(s.id).forEach((ch) => {
      if (element && ch.element !== element) return
      const step = ch.samplingPeriodMin * MIN
      const slots = []
      for (let t = from; t < to; t += step) slots.push(t)
      if (!slots.length) return
      const pts = pointsBetween(ch.id, from, to).filter((p) => p.adoptedValue !== null && p.adoptedValue !== undefined)
      const counts = { raw: 0, manual: 0, backfill: 0, resume: 0, interpolation: 0 }
      pts.forEach((p) => { if (counts[p.sourceType] !== undefined) counts[p.sourceType] += 1 })
      const measured = counts.raw + counts.manual + counts.backfill + counts.resume
      const estimated = counts.interpolation
      const missing = Math.max(0, slots.length - measured - estimated)
      if (!pts.length && !slots.length) return
      const gaps = GAPS.filter((g) => g.channelId === ch.id)
      rows.push({
        stationId: s.id, stationName: s.name, stationType: s.type, element: ch.element, unit: ch.unit,
        channelId: ch.id, channelLabel: ch.element + (ch.layer ? ' · ' + ch.layer : ''),
        from: from, to: to, expected: slots.length, measured: measured, estimated: estimated, missing: missing,
        counts: counts, gapIds: gaps.map((g) => g.id), batchIds: BATCHES.filter((b) => gaps.some((g) => g.id === b.gapId)).map((b) => b.id),
        points: pts
      })
    })
  })
  const summary = rows.reduce((acc, r) => {
    acc.expected += r.expected
    acc.measured += r.measured
    acc.estimated += r.estimated
    acc.missing += r.missing
    const keys = ['raw', 'manual', 'backfill', 'resume', 'interpolation']
    keys.forEach((k) => { acc.counts[k] = (acc.counts[k] || 0) + r.counts[k] })
    return acc
  }, { expected: 0, measured: 0, estimated: 0, missing: 0, counts: {} })
  return { summary: summary, rows: rows, from: from, to: to }
}

export function elementOptions() {
  const set = {}
  CHANNELS.forEach((c) => { if (!c.resource) set[c.element] = true })
  return Object.keys(set)
}

// 初始化：把已通过候选写入采用值，并刷新缺口计数
materializeApproved()
GAPS.forEach((g) => refreshGap(g))
