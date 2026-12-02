/**
 * 终端设备 / 绑定配置 / 状态校验 —— 本地演示数据层
 *
 * 需求来源：海口养护系统《5.2.1.1.2-5.2.1.1.4 终端设备与状态校验-页面设计说明》第 3 章。
 * 为什么用本地数据：后端 hb_terminal 只有「遥测号 / 厂商 / SIM / 绑定航标 / 最后上报」五个字段，
 * hb_telemetry 是 2025 年的稀疏样本（signal 还是正值），撑不起设计说明要求的
 * 「一设备一档 + 24h/7d/30d 趋势 + 五类通信状态 + 规则判定」。
 * 因此这里按设计说明 §3.1–§3.7 把演示数据写死在本文件：视图只读本文件导出，不硬编码业务数据。
 * 后续接真实接口时，替换本文件的导出即可，页面不用改。
 */
import { computed, reactive, ref } from 'vue'

const MIN = 60000
const HOUR = 3600000
const DAY = 86400000
const pad = (n) => String(n).padStart(2, '0')

/** 演示基准时刻：模块加载瞬间。所有「N 分钟前」都相对它推 */
export const NOW = Date.now()

export function fmtTime(ts, withSec = true) {
  const d = new Date(ts)
  const base = d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes())
  return withSec ? base + ':' + pad(d.getSeconds()) : base
}
export function fmtRel(ts) {
  if (!ts) return '—'
  const diff = NOW - ts
  if (diff < MIN) return '刚刚'
  if (diff < HOUR) return Math.max(1, Math.round(diff / MIN)) + ' 分钟前'
  if (diff < DAY) return Math.round(diff / HOUR) + ' 小时前'
  return Math.round(diff / DAY) + ' 天前'
}
export function fmtDuration(ms) {
  if (!ms || ms < 0) return '—'
  const h = Math.floor(ms / HOUR)
  const m = Math.round((ms % HOUR) / MIN)
  if (h >= 24) return Math.floor(h / 24) + ' 天 ' + (h % 24) + ' 小时'
  if (h > 0) return h + ' 小时 ' + m + ' 分'
  return m + ' 分'
}
export function fmtNum(v, digits = 1) {
  if (v === null || v === undefined || v === '' || Number.isNaN(Number(v))) return '—'
  return Number(v).toFixed(digits)
}

/* ============ 2.1 状态字典 ============ */

export const DICTS = {
  useStatus: [
    { value: 'pending', label: '待投用', tone: 'info', desc: '已登记未上电/未安装' },
    { value: 'in_service', label: '在用', tone: 'ok', desc: '正常服役' },
    { value: 'stopped', label: '停用', tone: 'mute', desc: '暂停使用，不可参与新绑定' },
    { value: 'retired', label: '退役', tone: 'mute', desc: '报废，档案保留' }
  ],
  commStatus: [
    { value: 'online', label: '在线', tone: 'ok', desc: '最近数据在 2 个上报间隔内' },
    { value: 'overdue', label: '数据超期', tone: 'warn', desc: '超过 2 个且不超过 3 个上报间隔无新数据' },
    { value: 'offline', label: '离线', tone: 'bad', desc: '超过 3 个上报间隔无新数据' },
    { value: 'noData', label: '未收到数据', tone: 'mute', desc: '已配置通信通道但从未收到有效记录' },
    { value: 'notConnected', label: '未接入', tone: 'mute', desc: '无遥测通道或未配置接入' }
  ],
  bindStatus: [
    { value: 'bound', label: '已绑定', tone: 'ok' },
    { value: 'unbound', label: '未绑定', tone: 'mute' }
  ],
  verifyStatus: [
    { value: 'verified', label: '核验通过', tone: 'ok' },
    { value: 'pending', label: '待核验', tone: 'warn' },
    { value: 'failed', label: '核验失败', tone: 'bad' },
    { value: 'channelFail', label: '通道未通', tone: 'bad' }
  ],
  metricState: [
    { value: 'normal', label: '正常', tone: 'ok' },
    { value: 'abnormal', label: '异常', tone: 'bad' },
    { value: 'undetermined', label: '不可判定', tone: 'warn' },
    { value: 'noData', label: '暂无数据', tone: 'mute' },
    { value: 'stale', label: '已过期', tone: 'warn' }
  ],
  dataQuality: [
    { value: 'normal', label: '正常', tone: 'ok' },
    { value: 'stale', label: '已过期', tone: 'warn' },
    { value: 'backfill', label: '补传', tone: 'info' },
    { value: 'invalid', label: '异常值', tone: 'bad' }
  ],
  metric: [
    { value: 'signal', label: '信号强度', unit: 'dBm', digits: 0 },
    { value: 'voltage', label: '供电电压', unit: 'V', digits: 1 },
    { value: 'interval', label: '上报间隔', unit: 's', digits: 0 },
    { value: 'drift', label: '位置漂移', unit: 'm', digits: 1 }
  ],
  changeType: [
    { value: 'first', label: '首次绑定', tone: 'info' },
    { value: 'replace', label: '更换', tone: 'warn' },
    { value: 'rebind', label: '重新绑定', tone: 'info' },
    { value: 'unbind', label: '解绑', tone: 'mute' }
  ],
  receipt: [
    { value: 'submitted', label: '已提交', tone: 'info' },
    { value: 'success', label: '成功', tone: 'ok' },
    { value: 'failed', label: '失败', tone: 'bad' },
    { value: 'verifying', label: '待核实', tone: 'warn' }
  ]
}

const DICT_MAP = {}
Object.keys(DICTS).forEach((k) => {
  DICT_MAP[k] = Object.fromEntries(DICTS[k].map((o) => [o.value, o]))
})

export function dictLabel(kind, v) {
  const hit = DICT_MAP[kind] && DICT_MAP[kind][v]
  return hit ? hit.label : v === null || v === undefined || v === '' ? '—' : String(v)
}
export function dictTone(kind, v) {
  const hit = DICT_MAP[kind] && DICT_MAP[kind][v]
  return hit ? hit.tone : 'mute'
}
/** tone → el-tag type */
export function tagType(tone) {
  return tone === 'ok' ? 'success' : tone === 'warn' ? 'warning' : tone === 'bad' ? 'danger' : 'info'
}

/* ============ 字典：型号 / 通道 / 安装方式 / 动作 ============ */

export const MODELS = [
  { value: 'HT-200', label: 'HT-200 航标遥测终端' },
  { value: 'HT-100', label: 'HT-100 小型航标终端' },
  { value: 'BD-30', label: 'BD-30 北斗短报文终端' },
  { value: 'LR-10', label: 'LR-10 LoRa 汇聚终端' },
  { value: 'VS-50', label: 'VS-50 卫星通信终端' }
]
export const COMM_TYPES = ['4G', '5G', '北斗', 'LoRa', '卫星']
export const CHANNELS = [
  { value: 'MQTT-海口-01', label: 'MQTT-海口-01', online: true },
  { value: 'MQTT-海口-02', label: 'MQTT-海口-02', online: true },
  { value: 'MQTT-文昌-01', label: 'MQTT-文昌-01', online: true },
  { value: '北斗短报文-01', label: '北斗短报文-01', online: true },
  { value: 'MQTT-三亚-01', label: 'MQTT-三亚-01', online: false }
]
export const INSTALL_MODES = ['顶标抱箍', '灯架侧装', '浮鼓内置', '灯桩壁挂']
export const STOP_REASONS = ['设备故障', '计划更换', '点位撤销', '其他']
export const CONTROL_ACTIONS = [
  { value: '重启终端', impact: '设备将离线约 30 秒，重启后自动恢复上报' },
  { value: '切换备用灯', impact: '主灯熄灭、备用灯点亮，视觉效果与主灯一致' },
  { value: '下发校时', impact: '校准终端时钟，不影响灯质与遥测' },
  { value: '远程复位遥测模块', impact: '遥测模块重启，期间可能丢 1~2 条上报' }
]

/* ============ 角色与权限（§2.3 / §14） ============ */

export const ROLES = [
  { value: 'admin', label: '管理员' },
  { value: 'ops', label: '设备运维' },
  { value: 'remote', label: '遥控操作' },
  { value: 'duty', label: '值守' },
  { value: 'biz', label: '业务管理' },
  { value: 'tech', label: '技术管理' },
  { value: 'data', label: '数据运维' },
  { value: 'nanbao', label: '南保来源' }
]

const PERMS = {
  // 演示账号 admin 视为系统管理员，拥有全部权限（权限由登录账号决定，不再提供页内角色切换）
  admin: ['edit', 'stop', 'bind', 'sim', 'control', 'bindingRead', 'rule', 'intake'],
  ops: ['edit', 'stop', 'bind', 'sim'],
  remote: ['control'],
  duty: [],
  biz: ['bindingRead'],
  tech: ['rule'],
  data: ['intake'],
  nanbao: []
}

const store = typeof localStorage === 'undefined' ? null : localStorage
/** 权限角色由登录账号决定：当前演示环境只有 admin 账号，固定为管理员角色。 */
const roleRef = ref('admin')
export function useRole() {
  const setRole = (v) => {
    roleRef.value = v
  }
  return {
    role: roleRef,
    roleLabel: computed(() => (ROLES.find((r) => r.value === roleRef.value) || ROLES[0]).label),
    setRole,
    can: (perm) => (PERMS[roleRef.value] || []).indexOf(perm) >= 0
  }
}

/* ============ 3.1 终端设备档案 ============ */

/** 每台设备：dataOffsetSec 决定最后一条遥测距「现在」多久，通信状态由 13.2 规则推导 */
const RAW_TERMINALS = [
  {
    id: 'TM-0001', productNo: 'PN-HT200-0451', sn: 'SN-2025-0451', model: 'HT-200', firmware: 'v2.3.1',
    installPoint: '海口湾1号标 顶标', installCoord: '110.3123, 20.0456', installMode: '顶标抱箍',
    useStatus: 'in_service', commType: '4G', simNo: '89860412345678901023', reportInterval: 300,
    voltageThreshold: 11.5, source: 'self', metrics: ['signal', 'voltage', 'interval', 'drift'],
    controlCapable: true, controlActions: ['重启终端', '切换备用灯', '下发校时'], controlAuthorized: true,
    channel: 'MQTT-海口-01', faultSummary: '电压偏低', dataOffsetSec: 90,
    createdAt: '2025-04-14 09:12:00', updatedAt: '2026-11-28 09:41:12'
  },
  {
    id: 'TM-0002', productNo: 'PN-HT200-0452', sn: 'SN-2025-0452', model: 'HT-200', firmware: 'v2.3.1',
    installPoint: '秀英1号标 顶标', installCoord: '110.2891, 20.0301', installMode: '顶标抱箍',
    useStatus: 'in_service', commType: '4G', simNo: '89860412345678901024', reportInterval: 300,
    voltageThreshold: 11.5, source: 'self', metrics: ['signal', 'voltage', 'interval', 'drift'],
    controlCapable: true, controlActions: ['重启终端', '下发校时'], controlAuthorized: true,
    channel: 'MQTT-海口-01', faultSummary: '', dataOffsetSec: 150,
    createdAt: '2025-04-14 09:20:00', updatedAt: '2026-11-28 09:43:30'
  },
  {
    id: 'TM-0003', productNo: 'PN-HT200-0453', sn: 'SN-2025-0453', model: 'HT-200', firmware: 'v2.2.8',
    installPoint: '新海1号标 灯架', installCoord: '110.2712, 20.0416', installMode: '灯架侧装',
    useStatus: 'in_service', commType: '5G', simNo: '89860412345678901025', reportInterval: 180,
    voltageThreshold: 11.8, source: 'self', metrics: ['signal', 'voltage', 'interval', 'drift'],
    controlCapable: true, controlActions: ['重启终端', '切换备用灯'], controlAuthorized: true,
    channel: 'MQTT-海口-02', faultSummary: '位置漂移', dataOffsetSec: 60,
    createdAt: '2025-05-02 14:00:00', updatedAt: '2026-11-28 09:44:10'
  },
  {
    id: 'TM-0004', productNo: 'PN-HT100-0461', sn: 'SN-2025-0454', model: 'HT-100', firmware: 'v1.9.4',
    installPoint: '南港1号标 浮鼓', installCoord: '110.3108, 20.0219', installMode: '浮鼓内置',
    useStatus: 'in_service', commType: '4G', simNo: '89860412345678901026', reportInterval: 300,
    voltageThreshold: 11.5, source: 'self', metrics: ['signal', 'voltage', 'interval'],
    controlCapable: false, controlActions: [], controlAuthorized: false,
    channel: 'MQTT-海口-02', faultSummary: '', dataOffsetSec: 220,
    createdAt: '2025-05-02 14:10:00', updatedAt: '2026-11-28 09:40:02'
  },
  {
    id: 'TM-0005', productNo: 'PN-HT200-0470', sn: 'SN-2025-0455', model: 'HT-200', firmware: 'v2.3.0',
    installPoint: '临高角1号标 灯架', installCoord: '109.7104, 19.9128', installMode: '灯架侧装',
    useStatus: 'in_service', commType: '4G', simNo: '89860412345678901027', reportInterval: 300,
    voltageThreshold: 11.5, source: 'self', metrics: ['signal', 'voltage', 'interval', 'drift'],
    controlCapable: true, controlActions: ['重启终端'], controlAuthorized: true,
    channel: 'MQTT-海口-01', faultSummary: '上报间隔超时', dataOffsetSec: 780,
    createdAt: '2025-06-11 08:30:00', updatedAt: '2026-11-26 18:02:00'
  },
  {
    id: 'TM-0006', productNo: 'PN-BD30-0121', sn: 'SN-2025-0456', model: 'BD-30', firmware: 'v1.4.2',
    installPoint: '洋浦1号标 灯桩', installCoord: '109.2011, 19.7412', installMode: '灯桩壁挂',
    useStatus: 'in_service', commType: '北斗', simNo: '', reportInterval: 600,
    voltageThreshold: 11.2, source: 'self', metrics: ['signal', 'voltage', 'interval', 'drift'],
    controlCapable: false, controlActions: [], controlAuthorized: false,
    channel: '北斗短报文-01', faultSummary: '数据超期', dataOffsetSec: 1700,
    createdAt: '2025-06-11 08:40:00', updatedAt: '2026-11-27 20:15:00'
  },
  {
    id: 'TM-0007', productNo: 'PN-HT200-0488', sn: 'SN-2025-0457', model: 'HT-200', firmware: 'v2.3.1',
    installPoint: '白马井1号标 顶标', installCoord: '109.4310, 19.7011', installMode: '顶标抱箍',
    useStatus: 'in_service', commType: '4G', simNo: '89860412345678901028', reportInterval: 300,
    voltageThreshold: 11.5, source: 'self', metrics: ['signal', 'voltage', 'interval', 'drift'],
    controlCapable: true, controlActions: ['重启终端', '远程复位遥测模块'], controlAuthorized: true,
    channel: 'MQTT-海口-01', faultSummary: '信号弱 · 离线', dataOffsetSec: 5400,
    createdAt: '2025-07-03 10:00:00', updatedAt: '2026-11-27 22:40:00'
  },
  {
    id: 'TM-0008', productNo: 'PN-LR10-0033', sn: 'SN-2025-0458', model: 'LR-10', firmware: 'v1.2.0',
    installPoint: '昌化江口1号标 浮鼓', installCoord: '108.9012, 19.5120', installMode: '浮鼓内置',
    useStatus: 'in_service', commType: 'LoRa', simNo: '', reportInterval: 900,
    voltageThreshold: 11.0, source: 'self', metrics: ['signal', 'voltage', 'interval'],
    controlCapable: false, controlActions: [], controlAuthorized: false,
    channel: 'MQTT-文昌-01', faultSummary: '离线', dataOffsetSec: 7200,
    createdAt: '2025-07-03 10:10:00', updatedAt: '2026-11-27 18:00:00'
  },
  {
    id: 'TM-0009', productNo: 'PN-HT200-0501', sn: 'SN-2025-0459', model: 'HT-200', firmware: 'v2.3.1',
    installPoint: '八所1号标 顶标', installCoord: '108.6214, 19.1011', installMode: '顶标抱箍',
    useStatus: 'in_service', commType: '4G', simNo: '89860412345678901029', reportInterval: 300,
    voltageThreshold: 11.5, source: 'self', metrics: ['signal', 'voltage', 'interval', 'drift'],
    controlCapable: true, controlActions: ['重启终端'], controlAuthorized: true,
    channel: 'MQTT-海口-02', faultSummary: '已接入但未收到数据', dataOffsetSec: null,
    createdAt: '2026-11-20 09:00:00', updatedAt: '2026-11-28 08:00:00'
  },
  {
    id: 'TM-0010', productNo: 'PN-VS50-0007', sn: 'SN-2025-0460', model: 'VS-50', firmware: 'v0.9.8',
    installPoint: '莺歌海1号标 浮鼓', installCoord: '108.7012, 18.5104', installMode: '浮鼓内置',
    useStatus: 'in_service', commType: '卫星', simNo: '', reportInterval: 1800,
    voltageThreshold: 10.8, source: 'self', metrics: [],
    controlCapable: false, controlActions: [], controlAuthorized: false,
    channel: '', faultSummary: '未接入', dataOffsetSec: null,
    createdAt: '2026-11-22 15:20:00', updatedAt: '2026-11-22 15:20:00'
  },
  {
    id: 'TM-0011', productNo: 'PN-NB-0001', sn: 'SN-NB-0001', model: 'HT-200', firmware: 'v2.1.0',
    installPoint: '昌化江口1号标 顶标', installCoord: '108.9044, 19.5133', installMode: '顶标抱箍',
    useStatus: 'in_service', commType: '北斗', simNo: '', reportInterval: 600,
    voltageThreshold: 11.5, source: 'nanbao', metrics: ['signal', 'voltage', 'interval'],
    controlCapable: false, controlActions: [], controlAuthorized: false,
    channel: '北斗短报文-01', faultSummary: '', dataOffsetSec: 400,
    createdAt: '2026-08-01 00:00:00', updatedAt: '2026-11-28 09:20:00'
  },
  {
    id: 'TM-0012', productNo: 'PN-HT100-0477', sn: 'SN-2025-0461', model: 'HT-100', firmware: 'v1.9.4',
    installPoint: '八所2号标 灯架', installCoord: '108.6311, 19.1120', installMode: '灯架侧装',
    useStatus: 'pending', commType: '4G', simNo: '89860412345678901030', reportInterval: 300,
    voltageThreshold: 11.5, source: 'self', metrics: ['signal', 'voltage', 'interval'],
    controlCapable: false, controlActions: [], controlAuthorized: false,
    channel: 'MQTT-海口-02', faultSummary: '', dataOffsetSec: null,
    createdAt: '2026-11-25 16:40:00', updatedAt: '2026-11-25 16:40:00'
  },
  {
    id: 'TM-0013', productNo: 'PN-HT100-0478', sn: 'SN-2025-0462', model: 'HT-100', firmware: 'v1.9.2',
    installPoint: '莺歌海2号标 浮鼓', installCoord: '108.7102, 18.5201', installMode: '浮鼓内置',
    useStatus: 'pending', commType: '4G', simNo: '89860412345678901031', reportInterval: 300,
    voltageThreshold: 11.5, source: 'self', metrics: ['signal', 'voltage', 'interval'],
    controlCapable: false, controlActions: [], controlAuthorized: false,
    channel: 'MQTT-三亚-01', faultSummary: '', dataOffsetSec: null,
    createdAt: '2026-11-26 09:10:00', updatedAt: '2026-11-26 09:10:00'
  },
  {
    id: 'TM-0014', productNo: 'PN-HT200-0512', sn: 'SN-2025-0463', model: 'HT-200', firmware: 'v2.3.1',
    installPoint: '三亚湾1号标 灯桩', installCoord: '109.4210, 18.2411', installMode: '灯桩壁挂',
    useStatus: 'stopped', commType: '4G', simNo: '89860412345678901032', reportInterval: 300,
    voltageThreshold: 11.5, source: 'self', metrics: ['signal', 'voltage', 'interval', 'drift'],
    controlCapable: true, controlActions: ['重启终端'], controlAuthorized: true,
    channel: 'MQTT-三亚-01', faultSummary: '设备故障停用', dataOffsetSec: 86400 * 3,
    createdAt: '2025-08-09 11:00:00', updatedAt: '2026-11-25 10:30:00'
  },
  {
    id: 'TM-0015', productNo: 'PN-HT200-0520', sn: 'SN-2025-0464', model: 'HT-200', firmware: 'v2.2.8',
    installPoint: '崖州湾1号标 顶标', installCoord: '109.2812, 18.3102', installMode: '顶标抱箍',
    useStatus: 'stopped', commType: '4G', simNo: '89860412345678901033', reportInterval: 300,
    voltageThreshold: 11.5, source: 'self', metrics: ['signal', 'voltage', 'interval', 'drift'],
    controlCapable: true, controlActions: ['重启终端'], controlAuthorized: true,
    channel: 'MQTT-三亚-01', faultSummary: '计划更换停用（仍有绑定）', dataOffsetSec: 86400 * 2,
    createdAt: '2025-08-09 11:10:00', updatedAt: '2026-11-24 15:00:00'
  },
  {
    id: 'TM-0016', productNo: 'PN-HT200-0533', sn: 'SN-2025-0465', model: 'HT-200', firmware: 'v2.3.1',
    installPoint: '清澜1号标 顶标', installCoord: '110.8011, 19.5612', installMode: '顶标抱箍',
    useStatus: 'in_service', commType: '5G', simNo: '89860412345678901034', reportInterval: 180,
    voltageThreshold: 11.5, source: 'self', metrics: ['signal', 'voltage', 'interval', 'drift'],
    controlCapable: true, controlActions: ['重启终端', '下发校时'], controlAuthorized: false,
    channel: 'MQTT-文昌-01', faultSummary: '', dataOffsetSec: 120,
    createdAt: '2026-03-01 09:00:00', updatedAt: '2026-11-28 09:44:30'
  },
  {
    id: 'TM-0017', productNo: 'PN-HT100-0490', sn: 'SN-2025-0466', model: 'HT-100', firmware: 'v1.9.4',
    installPoint: '博鳌1号标 灯架', installCoord: '110.5912, 19.1420', installMode: '灯架侧装',
    useStatus: 'in_service', commType: '4G', simNo: '89860412345678901035', reportInterval: 300,
    voltageThreshold: 11.5, source: 'self', metrics: ['signal', 'voltage', 'interval'],
    controlCapable: false, controlActions: [], controlAuthorized: false,
    channel: 'MQTT-文昌-01', faultSummary: '', dataOffsetSec: 240,
    createdAt: '2026-03-01 09:10:00', updatedAt: '2026-11-28 09:42:10'
  }
]

/** 绑定关系（§3.2）：先登记，再从有效关系回填设备的 bindState / beaconId */
const RAW_BINDINGS = [
  // —— 有效关系 ——
  { id: 'BD-0001', beaconId: 'JZ-001', beaconName: '海口湾1号标', beaconNo: 'QZHB0001', terminalId: 'TM-0001', terminalSn: 'SN-2025-0451', changeType: 'first', effectiveFrom: '2025-04-14 10:00:00', effectiveTo: '', status: 'active', verifyStatus: 'verified', verifyResult: '接收通道连通，控制能力已批准', channel: 'MQTT-海口-01', controlCapability: '已批准', reason: '新设备投用首次绑定', operator: '设备运维 · 陈工', verifier: '设备运维 · 林工', approvalNo: 'SP-2025-0414-01', point: '海口湾1号标 顶标' },
  { id: 'BD-0002', beaconId: 'JZ-002', beaconName: '秀英1号标', beaconNo: 'QZHB0002', terminalId: 'TM-0002', terminalSn: 'SN-2025-0452', changeType: 'replace', effectiveFrom: '2026-05-20 09:30:00', effectiveTo: '', status: 'active', verifyStatus: 'verified', verifyResult: '通道连通，控制能力已批准', channel: 'MQTT-海口-01', controlCapability: '已批准', reason: '原终端电压异常，整机更换', operator: '设备运维 · 陈工', verifier: '设备运维 · 林工', approvalNo: 'SP-2026-0520-03', point: '秀英1号标 顶标' },
  { id: 'BD-0003', beaconId: 'JZ-003', beaconName: '新海1号标', beaconNo: 'QZHB0003', terminalId: 'TM-0003', terminalSn: 'SN-2025-0453', changeType: 'first', effectiveFrom: '2025-05-02 15:00:00', effectiveTo: '', status: 'active', verifyStatus: 'verified', verifyResult: '通道连通，控制能力已批准', channel: 'MQTT-海口-02', controlCapability: '已批准', reason: '新设备投用首次绑定', operator: '设备运维 · 陈工', verifier: '设备运维 · 林工', approvalNo: '', point: '新海1号标 灯架' },
  { id: 'BD-0004', beaconId: 'JZ-004', beaconName: '南港1号标', beaconNo: 'QZHB0004', terminalId: 'TM-0004', terminalSn: 'SN-2025-0454', changeType: 'first', effectiveFrom: '2025-05-02 15:20:00', effectiveTo: '', status: 'active', verifyStatus: 'verified', verifyResult: '通道连通，设备不支持远程控制', channel: 'MQTT-海口-02', controlCapability: '不适用', reason: '新设备投用首次绑定', operator: '设备运维 · 陈工', verifier: '设备运维 · 林工', approvalNo: '', point: '南港1号标 浮鼓' },
  { id: 'BD-0005', beaconId: 'JZ-005', beaconName: '马村1号标', beaconNo: 'QZHB0005', terminalId: 'TM-0005', terminalSn: 'SN-2025-0455', changeType: 'first', effectiveFrom: '2025-06-11 09:00:00', effectiveTo: '', status: 'active', verifyStatus: 'pending', verifyResult: '接收通道连通性待复核', channel: 'MQTT-海口-01', controlCapability: '已批准', reason: '新设备投用首次绑定', operator: '设备运维 · 陈工', verifier: '', approvalNo: '', point: '临高角1号标 灯架' },
  { id: 'BD-0006', beaconId: 'JZ-006', beaconName: '盈滨1号标', beaconNo: 'QZHB0006', terminalId: 'TM-0006', terminalSn: 'SN-2025-0456', changeType: 'first', effectiveFrom: '2025-06-11 09:10:00', effectiveTo: '', status: 'active', verifyStatus: 'verified', verifyResult: '北斗通道连通，设备不支持远程控制', channel: '北斗短报文-01', controlCapability: '不适用', reason: '新设备投用首次绑定', operator: '设备运维 · 陈工', verifier: '设备运维 · 林工', approvalNo: '', point: '洋浦1号标 灯桩' },
  { id: 'BD-0007', beaconId: 'JZ-007', beaconName: '临高角1号标', beaconNo: 'QZHB0007', terminalId: 'TM-0007', terminalSn: 'SN-2025-0457', changeType: 'rebind', effectiveFrom: '2026-02-18 10:00:00', effectiveTo: '', status: 'active', verifyStatus: 'verified', verifyResult: '通道连通，控制能力已批准', channel: 'MQTT-海口-01', controlCapability: '已批准', reason: '原终端退役，重新绑定新终端', operator: '设备运维 · 陈工', verifier: '设备运维 · 林工', approvalNo: 'SP-2026-0218-01', point: '白马井1号标 顶标' },
  { id: 'BD-0008', beaconId: 'JZ-009', beaconName: '八所1号标', beaconNo: 'QZHB0009', terminalId: 'TM-0009', terminalSn: 'SN-2025-0459', changeType: 'first', effectiveFrom: '2026-11-20 09:30:00', effectiveTo: '', status: 'active', verifyStatus: 'channelFail', verifyResult: '通道已配置但尚未收到有效记录', channel: 'MQTT-海口-02', controlCapability: '已批准', reason: '新设备投用首次绑定', operator: '设备运维 · 陈工', verifier: '数据运维 · 周工', approvalNo: '', point: '八所1号标 顶标' },
  { id: 'BD-0009', beaconId: 'JZ-011', beaconName: '昌化江口1号标', beaconNo: 'QZHB0011', terminalId: 'TM-0011', terminalSn: 'SN-NB-0001', changeType: 'first', effectiveFrom: '2026-08-01 00:00:00', effectiveTo: '', status: 'active', verifyStatus: 'verified', verifyResult: '南保接入数据，本地只读', channel: '北斗短报文-01', controlCapability: '不适用', reason: '南保接入', operator: '数据运维 · 周工', verifier: '数据运维 · 周工', approvalNo: '', point: '昌化江口1号标 顶标' },
  { id: 'BD-0010', beaconId: 'JZ-012', beaconName: '莺歌海1号标', beaconNo: 'QZHB0012', terminalId: 'TM-0014', terminalSn: 'SN-2025-0463', changeType: 'unbind', effectiveFrom: '2026-11-25 10:30:00', effectiveTo: '', status: 'active', verifyStatus: 'verified', verifyResult: '解绑完成，历史关系保留', channel: 'MQTT-三亚-01', controlCapability: '已批准', reason: '设备故障停用，先解绑', operator: '设备运维 · 陈工', verifier: '设备运维 · 林工', approvalNo: '', point: '三亚湾1号标 灯桩' },
  { id: 'BD-0011', beaconId: 'JZ-013', beaconName: '崖州湾1号标', beaconNo: 'QZHB0013', terminalId: 'TM-0015', terminalSn: 'SN-2025-0464', changeType: 'first', effectiveFrom: '2025-08-09 11:30:00', effectiveTo: '2026-11-27 23:59:59', status: 'active', verifyStatus: 'verified', verifyResult: '通道连通，控制能力已批准', channel: 'MQTT-三亚-01', controlCapability: '已批准', reason: '新设备投用首次绑定', operator: '设备运维 · 陈工', verifier: '设备运维 · 林工', approvalNo: '', point: '崖州湾1号标 顶标' },
  { id: 'BD-0012', beaconId: 'JZ-015', beaconName: '清澜1号标', beaconNo: 'QZHB0015', terminalId: 'TM-0016', terminalSn: 'SN-2025-0465', changeType: 'first', effectiveFrom: '2026-03-01 09:40:00', effectiveTo: '2027-03-31 23:59:59', status: 'active', verifyStatus: 'verified', verifyResult: '通道连通，控制能力已批准', channel: 'MQTT-文昌-01', controlCapability: '已批准', reason: '新设备投用首次绑定', operator: '设备运维 · 陈工', verifier: '设备运维 · 林工', approvalNo: '', point: '清澜1号标 顶标' },
  { id: 'BD-0013', beaconId: 'JZ-016', beaconName: '博鳌1号标', beaconNo: 'QZHB0016', terminalId: 'TM-0017', terminalSn: 'SN-2025-0466', changeType: 'first', effectiveFrom: '2026-03-01 09:50:00', effectiveTo: '2026-12-31 23:59:59', status: 'active', verifyStatus: 'verified', verifyResult: '通道连通，设备不支持远程控制', channel: 'MQTT-文昌-01', controlCapability: '不适用', reason: '新设备投用首次绑定', operator: '设备运维 · 陈工', verifier: '设备运维 · 林工', approvalNo: '', point: '博鳌1号标 灯架' },

  // —— 历史关系（已失效） ——
  { id: 'BD-0050', beaconId: 'JZ-002', beaconName: '秀英1号标', beaconNo: 'QZHB0002', terminalId: 'TM-0090', terminalSn: 'SN-2024-0312', changeType: 'first', effectiveFrom: '2024-12-01 09:00:00', effectiveTo: '2026-05-20 09:30:00', status: 'invalid', verifyStatus: 'verified', verifyResult: '通道连通，控制能力已批准', channel: 'MQTT-海口-01', controlCapability: '已批准', reason: '初次投用', operator: '设备运维 · 陈工', verifier: '设备运维 · 林工', approvalNo: '', point: '秀英1号标 顶标' },
  { id: 'BD-0051', beaconId: 'JZ-007', beaconName: '临高角1号标', beaconNo: 'QZHB0007', terminalId: 'TM-0088', terminalSn: 'SN-2024-0288', changeType: 'first', effectiveFrom: '2024-12-01 09:30:00', effectiveTo: '2026-02-18 10:00:00', status: 'invalid', verifyStatus: 'verified', verifyResult: '通道连通，控制能力已批准', channel: 'MQTT-海口-01', controlCapability: '已批准', reason: '初次投用', operator: '设备运维 · 陈工', verifier: '设备运维 · 林工', approvalNo: '', point: '白马井1号标 顶标' },
  { id: 'BD-0052', beaconId: 'JZ-012', beaconName: '莺歌海1号标', beaconNo: 'QZHB0012', terminalId: 'TM-0061', terminalSn: 'SN-2024-0155', changeType: 'first', effectiveFrom: '2024-10-10 10:00:00', effectiveTo: '2026-11-25 10:30:00', status: 'invalid', verifyStatus: 'failed', verifyResult: '解绑前已连续超期，核验失败', channel: 'MQTT-三亚-01', controlCapability: '已批准', reason: '设备故障停用，解绑', operator: '设备运维 · 陈工', verifier: '设备运维 · 林工', approvalNo: '', point: '三亚湾1号标 灯桩' },
  { id: 'BD-0053', beaconId: 'JZ-014', beaconName: '崖州湾1号标', beaconNo: 'QZHB0014', terminalId: 'TM-0070', terminalSn: 'SN-2024-0203', changeType: 'unbind', effectiveFrom: '2025-01-08 09:00:00', effectiveTo: '2026-03-02 16:20:00', status: 'invalid', verifyStatus: 'verified', verifyResult: '解绑完成', channel: 'MQTT-三亚-01', controlCapability: '已批准', reason: '点位迁改，临时解绑', operator: '设备运维 · 陈工', verifier: '设备运维 · 林工', approvalNo: '', point: '崖州湾1号标 顶标' }
]

/* ============ 3.4 校验规则 ============ */

export const RULES = [
  {
    id: 'RL-V-01', metric: 'voltage', name: '供电电压下限', version: 'v1.2',
    expression: '电压 < 11.5 V', duration: '连续 3 个上报周期', status: 'enabled',
    effectiveFrom: '2026-10-01', updatedBy: '技术管理 · 林工', threshold: 11.5, compare: 'lt'
  },
  {
    id: 'RL-S-01', metric: 'signal', name: '信号强度下限', version: 'v1.0',
    expression: '信号 < -100 dBm', duration: '连续 5 个上报周期', status: 'enabled',
    effectiveFrom: '2026-09-01', updatedBy: '技术管理 · 林工', threshold: -100, compare: 'lt'
  },
  {
    id: 'RL-I-01', metric: 'interval', name: '上报间隔超时', version: 'v1.1',
    expression: '间隔 > 2 倍设定值', duration: '连续 2 个上报周期', status: 'pending',
    effectiveFrom: '', updatedBy: '技术管理 · 林工（待业务确认）', threshold: null, compare: 'gt'
  },
  {
    id: 'RL-D-01', metric: 'drift', name: '位置漂移上限', version: 'v1.3',
    expression: '漂移 > 30 m', duration: '连续 3 个上报周期', status: 'enabled',
    effectiveFrom: '2026-10-15', updatedBy: '技术管理 · 林工', threshold: 30, compare: 'gt'
  }
]

export function ruleOf(metric) {
  return RULES.find((r) => r.metric === metric) || null
}

/** 异常时段：按「终端 + 指标」挂，供曲线底色与规则表联动（§12.4/§12.5） */
const WINDOW_DEFS = [
  { terminalId: 'TM-0001', metric: 'voltage', from: NOW - 13 * HOUR, to: NOW - 10.5 * HOUR, level: 'mid', eventId: 'ALM-20261128-007' },
  { terminalId: 'TM-0007', metric: 'signal', from: NOW - 4 * HOUR, to: NOW - 2 * HOUR, level: 'high', eventId: 'ALM-20261127-021' },
  { terminalId: 'TM-0003', metric: 'drift', from: NOW - 20 * HOUR, to: NOW - 18 * HOUR, level: 'mid', eventId: 'ALM-20261127-009' },
  { terminalId: 'TM-0005', metric: 'interval', from: NOW - 6 * HOUR, to: NOW - 4 * HOUR, level: 'mid', eventId: 'ALM-20261128-012' }
]

export function windowsOf(terminalId, metric) {
  return WINDOW_DEFS.filter((w) => w.terminalId === terminalId && (!metric || w.metric === metric)).map((w) => ({
    from: w.from, to: w.to, level: w.level, eventId: w.eventId,
    fromText: fmtTime(w.from, false), toText: fmtTime(w.to, false)
  }))
}

/* ============ 3.3 遥测时序（按需生成，保证每次刷新一致） ============ */

function hashSeed(str) {
  let h = 2166136261
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}
function rng(seed) {
  let a = seed >>> 0
  return function () {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const STEP = 10 * MIN
const SPAN = 30 * DAY
const seriesCache = new Map()

const BASE = {
  signal: { base: -88, swing: 9, min: -116, max: -68 },
  voltage: { base: 12.5, swing: 0.35, min: 10.4, max: 13.2 },
  interval: { base: 0, swing: 0, min: 0, max: 3600 },
  drift: { base: 1.4, swing: 1.2, min: 0, max: 60 }
}

/** 终端 × 指标 的 30 天序列：10 分钟一个点，含缺测段与补传点 */
export function terminalSeries(terminalId, metric) {
  const key = terminalId + '|' + metric
  if (seriesCache.has(key)) return seriesCache.get(key)
  const term = TERMINALS.find((t) => t.id === terminalId)
  if (!term || term.metrics.indexOf(metric) < 0) {
    seriesCache.set(key, [])
    return []
  }
  if (term.commStatus === 'noData' || term.commStatus === 'notConnected') {
    seriesCache.set(key, [])
    return []
  }
  const endAt = term.lastSampleAt
  const start = Math.floor((endAt - SPAN) / STEP) * STEP
  const rand = rng(hashSeed(terminalId + metric))
  const out = []
  const b = BASE[metric]
  const wins = WINDOW_DEFS.filter((w) => w.terminalId === terminalId && w.metric === metric)
  // 缺测段：TM-0005 的电压/间隔各断 3 小时（放在近 24 小时视图内，便于演示「留空不插值」）
  const gap = terminalId === 'TM-0005' && (metric === 'voltage' || metric === 'interval')
    ? { from: NOW - 12 * HOUR, to: NOW - 9 * HOUR }
    : null
  // 补传：断档恢复后的前两条按补传入库（空心点标记）
  let fillLeft = gap ? 2 : 0
  let gapEntered = false
  const cycle = metric === 'interval' ? (term.reportInterval || 300) : 0
  for (let t = start; t <= endAt; t += STEP) {
    if (gap && t > gap.from && t < gap.to) { gapEntered = true; continue }
    let v
    if (metric === 'interval') {
      v = cycle + Math.round(rand() * 4)
      if (wins.some((w) => t >= w.from && t <= w.to)) v = cycle * 3
    } else if (metric === 'voltage') {
      v = b.base + (rand() - 0.5) * 2 * b.swing
      const w = wins.find((x) => t >= x.from && t <= x.to)
      if (w) v = 11.02 + rand() * 0.36
      if (term.voltageThreshold && rand() < 0.02) v = term.voltageThreshold - 0.15
    } else if (metric === 'signal') {
      v = b.base + (rand() - 0.5) * 2 * b.swing
      const w = wins.find((x) => t >= x.from && t <= x.to)
      if (w) v = -103 - rand() * 8
    } else {
      v = b.base + rand() * b.swing
      const w = wins.find((x) => t >= x.from && t <= x.to)
      if (w) v = 32 + rand() * 14
    }
    v = Math.min(b.max, Math.max(b.min, v))
    let quality = 'normal'
    if (gap && t > gap.from && t < gap.to) { gapEntered = true; }
    else if (gapEntered && fillLeft > 0) { quality = 'backfill'; fillLeft -= 1 }
    out.push({ ts: t, t: fmtTime(t, false), v: Number(v.toFixed(metric === 'signal' ? 0 : 1)), quality })
  }
  // 数据超期/离线：尾部打「已过期」标记
  if (term.commStatus === 'overdue' || term.commStatus === 'offline') {
    for (let i = out.length - 1; i >= 0 && out.length - i <= 6; i--) out[i].quality = 'stale'
  }
  seriesCache.set(key, out)
  return out
}

/** 取某一时间范围内、按目标点数抽稀后的序列 */
export function seriesInRange(terminalId, metric, rangeMs) {
  const all = terminalSeries(terminalId, metric)
  if (!all.length) return []
  const from = NOW - rangeMs
  const rows = all.filter((p) => p.ts >= from)
  const maxPoints = 320
  if (rows.length <= maxPoints) return rows
  const step = Math.ceil(rows.length / maxPoints)
  const out = []
  for (let i = 0; i < rows.length; i += step) {
    const bucket = rows.slice(i, i + step)
    const normal = bucket.filter((p) => p.v !== null)
    if (!normal.length) continue
    out.push(normal[Math.floor(normal.length / 2)])
  }
  const last = rows[rows.length - 1]
  if (out[out.length - 1] !== last) out.push(last)
  return out
}

/* ============ 判定（§12.3 / §13.2） ============ */

export function deriveCommStatus(term, ts = NOW) {
  if (!term.metrics || !term.metrics.length) return 'notConnected'
  if (!term.lastSampleAt) return 'noData'
  const interval = (term.reportInterval || 300) * 1000
  const gap = ts - term.lastSampleAt
  if (gap <= 2 * interval) return 'online'
  if (gap <= 3 * interval) return 'overdue'
  return 'offline'
}

export function latestSample(terminalId, metric) {
  const all = terminalSeries(terminalId, metric)
  return all.length ? all[all.length - 1] : null
}

/** 指标判定：值 / 单位 / 采集时间 / 质量 / 状态 / 原因 */
export function metricJudgement(term, metric) {
  const def = DICTS.metric.find((m) => m.value === metric)
  const rule = ruleOf(metric)
  const supported = (term.metrics || []).indexOf(metric) >= 0
  if (!supported) {
    return { metric, label: def.label, unit: def.unit, digits: def.digits, state: 'undetermined', reason: '终端未提供该指标', valueText: '未接入', sampleAt: null, quality: null }
  }
  const s = latestSample(term.id, metric)
  if (!s) {
    return { metric, label: def.label, unit: def.unit, digits: def.digits, state: 'noData', reason: '设备已接入但尚未收到数据', valueText: '暂无数据', sampleAt: null, quality: null }
  }
  let value = s.v
  if (metric === 'interval') value = term.reportInterval
  const valueText = metric === 'interval' ? String(value) : fmtNum(value, def.digits)
  let state = 'normal'
  let reason = ''
  if (!rule) {
    state = 'undetermined'
    reason = '校验规则未确认'
  } else if (rule.status === 'pending' || rule.threshold === null) {
    state = 'undetermined'
    reason = '校验规则未确认'
  } else {
    const bad = rule.compare === 'lt' ? value < rule.threshold : value > rule.threshold
    state = bad ? 'abnormal' : 'normal'
    reason = bad ? '超出「' + rule.expression + '」，' + rule.duration : '满足「' + rule.expression + '」'
  }
  return { metric, label: def.label, unit: def.unit, digits: def.digits, state, reason, valueText, sampleAt: s.ts, quality: s.quality }
}

/* ============ 组装：设备 + 绑定 + 通信状态 ============ */

export const BINDINGS = reactive(RAW_BINDINGS.map((b) => ({ ...b })))

export const TERMINALS = reactive(RAW_TERMINALS.map((t) => {
  const active = BINDINGS.find((b) => b.terminalId === t.id && b.status === 'active')
  const lastSampleAt = t.dataOffsetSec === null ? null : NOW - t.dataOffsetSec * 1000
  const term = {
    ...t,
    bindState: active ? 'bound' : 'unbound',
    beaconId: active ? active.beaconId : '',
    beaconName: active ? active.beaconName : '',
    beaconNo: active ? active.beaconNo : '',
    bindingId: active ? active.id : '',
    lastSampleAt,
    lastReport: lastSampleAt ? fmtTime(lastSampleAt) : '',
    lastReceive: lastSampleAt ? fmtTime(lastSampleAt + 3000) : ''
  }
  term.commStatus = deriveCommStatus(term)
  return term
}))

/** 供下拉用的航标候选（与基础数据页的编码体系一致） */
export const BEACONS = [
  { id: 'JZ-001', no: 'QZHB0001', name: '海口湾1号标', point: '海口湾口门', coord: '110.3123, 20.0456', type: '侧面标', unit: '海口航道养护中心', archived: false },
  { id: 'JZ-002', no: 'QZHB0002', name: '秀英1号标', point: '秀英港航道', coord: '110.2891, 20.0301', type: '侧面标', unit: '海口航道养护中心', archived: false },
  { id: 'JZ-003', no: 'QZHB0003', name: '新海1号标', point: '新海港航道', coord: '110.2712, 20.0416', type: '方位标', unit: '海口航道养护中心', archived: false },
  { id: 'JZ-004', no: 'QZHB0004', name: '南港1号标', point: '南港锚地', coord: '110.3108, 20.0219', type: '浮标', unit: '海口航道养护中心', archived: false },
  { id: 'JZ-005', no: 'QZHB0005', name: '马村1号标', point: '马村港区', coord: '109.7215, 19.9512', type: '侧面标', unit: '海口航道养护中心', archived: false },
  { id: 'JZ-006', no: 'QZHB0006', name: '盈滨1号标', point: '盈滨半岛', coord: '109.6120, 19.9203', type: '浮标', unit: '海口航道养护中心', archived: false },
  { id: 'JZ-007', no: 'QZHB0007', name: '临高角1号标', point: '临高角灯塔', coord: '109.7104, 19.9128', type: '灯桩', unit: '海口航道养护中心', archived: false },
  { id: 'JZ-008', no: 'QZHB0008', name: '洋浦1号标', point: '洋浦港区', coord: '109.2011, 19.7412', type: '方位标', unit: '洋浦航道养护中心', archived: false },
  { id: 'JZ-009', no: 'QZHB0009', name: '白马井1号标', point: '白马井港', coord: '109.4310, 19.7011', type: '侧面标', unit: '洋浦航道养护中心', archived: false, setAt: '2023-11-02', light: '单闪·红 4s', range: '6 nm', termAt: '2023-11-02 09:30:00' },
  { id: 'JZ-010', no: 'QZHB0010', name: '昌化江口1号标', point: '昌化江口', coord: '108.9012, 19.5120', type: '浮标', unit: '东方航道养护中心', archived: false },
  { id: 'JZ-011', no: 'QZHB0011', name: '八所1号标', point: '八所港航道', coord: '108.6214, 19.1011', type: '方位标', unit: '东方航道养护中心', archived: false, setAt: '2022-09-15', light: '单闪·红 4s', range: '8 nm', termAt: '2022-09-15 10:15:00' },
  { id: 'JZ-012', no: 'QZHB0012', name: '莺歌海1号标', point: '莺歌海海域', coord: '108.7012, 18.5104', type: '浮标', unit: '东方航道养护中心', archived: false },
  { id: 'JZ-013', no: 'QZHB0013', name: '三亚湾1号标', point: '三亚湾口门', coord: '109.4210, 18.2411', type: '浮标', unit: '三亚航道养护中心', archived: false, setAt: '2024-02-08', light: '单闪·红 4s', range: '6 nm', termAt: '2024-02-08 08:40:00' },
  { id: 'JZ-014', no: 'QZHB0014', name: '崖州湾1号标', point: '崖州湾航道', coord: '109.2812, 18.3102', type: '侧面标', unit: '三亚航道养护中心', archived: false, setAt: '2023-04-20', light: '单闪·白 4s', range: '6 nm', termAt: '2023-04-20 11:05:00' },
  { id: 'JZ-015', no: 'QZHB0015', name: '清澜1号标', point: '清澜港航道', coord: '110.8011, 19.5612', type: '方位标', unit: '文昌航道养护中心', archived: false },
  { id: 'JZ-016', no: 'QZHB0016', name: '博鳌1号标', point: '博鳌港区', coord: '110.5912, 19.1420', type: '侧面标', unit: '文昌航道养护中心', archived: false, setAt: '2024-06-18', light: '单闪·绿 4s', range: '6 nm', termAt: '2024-06-18 09:50:00' },
  { id: 'JZ-017', no: 'QZHB0041', name: '铺前湾1号标', point: '铺前湾海域', coord: '', type: '侧面标', unit: '文昌航道养护中心', archived: true }
]

/* ============ 3.5 / 3.6 日志 ============ */

export const CONTROL_LOGS = reactive([
  {
    id: 'CT-0001', terminalId: 'TM-0001', beaconId: 'JZ-001', beaconName: '海口湾1号标', action: '重启终端',
    reason: '终端上报中断 18 分钟，尝试远程重启恢复', operator: '遥控操作 · 王工',
    requestedAt: fmtTime(NOW - 40 * MIN), receiptStatus: 'verifying', receiptAt: fmtTime(NOW - 40 * MIN + 6000),
    verifyResult: '等待下一条遥测上报确认'
  },
  {
    id: 'CT-0002', terminalId: 'TM-0003', beaconId: 'JZ-003', beaconName: '新海1号标', action: '切换备用灯',
    reason: '主灯亮度异常，切换备用灯维持灯质', operator: '遥控操作 · 王工',
    requestedAt: fmtTime(NOW - 26 * HOUR), receiptStatus: 'success', receiptAt: fmtTime(NOW - 26 * HOUR + 5000),
    verifyResult: '下一条遥测显示灯质恢复，核验通过'
  },
  {
    id: 'CT-0003', terminalId: 'TM-0007', beaconId: 'JZ-007', beaconName: '临高角1号标', action: '远程复位遥测模块',
    reason: '信号强度长期偏弱，尝试复位遥测模块', operator: '遥控操作 · 王工',
    requestedAt: fmtTime(NOW - 8 * HOUR), receiptStatus: 'failed', receiptAt: fmtTime(NOW - 8 * HOUR + 30000),
    verifyResult: '设备无应答，需现场处理'
  }
])

export const TERMINAL_LOGS = reactive([
  { id: 'LG-0001', terminalId: 'TM-0001', type: 'fault', title: '电压偏低', detail: '连续 3 个上报周期低于 11.5 V', at: fmtTime(NOW - 10.5 * HOUR), operator: '系统', relatedEvent: 'ALM-20261128-007', receiptStatus: '' },
  { id: 'LG-0002', terminalId: 'TM-0001', type: 'operate', title: '下发重启终端', detail: '终端上报中断 18 分钟，尝试远程重启恢复', at: fmtTime(NOW - 40 * MIN), operator: '遥控操作 · 王工', relatedEvent: '', receiptStatus: 'verifying' },
  { id: 'LG-0003', terminalId: 'TM-0003', type: 'fault', title: '位置漂移超限', detail: '连续 3 个上报周期漂移超过 30 m', at: fmtTime(NOW - 18 * HOUR), operator: '系统', relatedEvent: 'ALM-20261127-009', receiptStatus: '' },
  { id: 'LG-0004', terminalId: 'TM-0003', type: 'operate', title: '下发切换备用灯', detail: '主灯亮度异常，切换备用灯', at: fmtTime(NOW - 26 * HOUR), operator: '遥控操作 · 王工', relatedEvent: '', receiptStatus: 'success' },
  { id: 'LG-0005', terminalId: 'TM-0007', type: 'fault', title: '通信中断', detail: '连续 3 个上报周期无数据，判定离线', at: fmtTime(NOW - 90 * MIN), operator: '系统', relatedEvent: 'ALM-20261127-021', receiptStatus: '' },
  { id: 'LG-0006', terminalId: 'TM-0007', type: 'operate', title: '下发远程复位遥测模块', detail: '设备无应答，需现场处理', at: fmtTime(NOW - 8 * HOUR), operator: '遥控操作 · 王工', relatedEvent: '', receiptStatus: 'failed' },
  { id: 'LG-0007', terminalId: 'TM-0005', type: 'fault', title: '上报间隔超时', detail: '上报间隔达到设定值 3 倍', at: fmtTime(NOW - 4 * HOUR), operator: '系统', relatedEvent: 'ALM-20261128-012', receiptStatus: '' },
  { id: 'LG-0008', terminalId: 'TM-0002', type: 'operate', title: '修改设备档案', detail: '更换 SIM 卡号，其余字段未变', at: fmtTime(NOW - 3 * DAY), operator: '设备运维 · 陈工', relatedEvent: '', receiptStatus: '' },
  { id: 'LG-0009', terminalId: 'TM-0009', type: 'fault', title: '未收到数据', detail: '通道已配置，自绑定后尚未收到有效记录', at: fmtTime(NOW - 9 * HOUR), operator: '系统', relatedEvent: '', receiptStatus: '' },
  { id: 'LG-0010', terminalId: 'TM-0014', type: 'operate', title: '停用设备', detail: '设备故障，停用并解绑', at: fmtTime(NOW - 3 * DAY), operator: '设备运维 · 陈工', relatedEvent: '', receiptStatus: '' }
])

/* ============ 便捷查询 ============ */

export function terminalById(id) {
  return TERMINALS.find((t) => t.id === id) || null
}
export function terminalBySn(sn) {
  return TERMINALS.find((t) => t.sn === sn) || null
}
export function bindingsOf(terminalId) {
  return BINDINGS.filter((b) => b.terminalId === terminalId).sort((a, b) => b.effectiveFrom.localeCompare(a.effectiveFrom))
}
export function activeBindingOf(terminalId) {
  return BINDINGS.find((b) => b.terminalId === terminalId && b.status === 'active') || null
}
export function logsOf(terminalId) {
  return TERMINAL_LOGS.filter((l) => l.terminalId === terminalId).sort((a, b) => b.at.localeCompare(a.at))
}
export function controlLogsOf(terminalId) {
  return CONTROL_LOGS.filter((l) => l.terminalId === terminalId)
}
export function isNanbao(term) {
  return term && term.source === 'nanbao'
}
/** 本次绑定的关系快照（§3.2 snapshot 的演示实现） */
export function snapshotOf(binding) {
  const t = terminalById(binding.terminalId)
  const b = BEACONS.find((x) => x.id === binding.beaconId) || {}
  return {
    beacon: { no: b.no || '', name: b.name || binding.beaconName, type: b.type || '', coord: b.coord || '', unit: b.unit || '' },
    terminal: { sn: binding.terminalSn, model: t ? t.model : '', firmware: t ? t.firmware : '', point: binding.point || '' }
  }
}

/* ============ 演示用的写操作（仅内存，刷新页面即还原） ============ */

let seqNo = 18
let bindNo = 60
let ctlNo = 4
let logNo = 11

const padN = (n, len) => String(n).padStart(len, '0')
const NOW2 = () => Date.now()

/** 重新计算单台设备的绑定信息与通信状态 */
export function syncTerminal(term) {
  const active = BINDINGS.find((b) => b.terminalId === term.id && b.status === 'active')
  term.bindState = active ? 'bound' : 'unbound'
  term.beaconId = active ? active.beaconId : ''
  term.beaconName = active ? active.beaconName : ''
  term.beaconNo = active ? active.beaconNo : ''
  term.bindingId = active ? active.id : ''
  term.commStatus = deriveCommStatus(term)
  return term
}

export function refreshAll() {
  TERMINALS.forEach((t) => syncTerminal(t))
}

/** SIM 卡号：仅设备运维可见完整值，其余角色按 §14 遮蔽 */
export function simText(sim, canReadFull) {
  if (!sim) return '—'
  if (canReadFull) return sim
  const tail = sim.slice(-4)
  return '8986 **** ' + tail
}

export function addTerminal(payload) {
  seqNo += 1
  const now = NOW2()
  const term = {
    id: 'TM-' + padN(seqNo, 4),
    productNo: 'HT' + String(now).slice(-8),
    sn: payload.sn,
    model: payload.model,
    firmware: payload.firmware || 'v1.0.0',
    installPoint: payload.installPoint || '',
    installCoord: payload.installCoord || '',
    installMode: payload.installMode || '固定安装',
    useStatus: payload.useStatus || 'pending',
    commStatus: 'noData',
    commType: payload.commType || '4G',
    channel: payload.channel || '',
    simNo: payload.simNo || '',
    reportInterval: Number(payload.reportInterval || 300),
    voltageThreshold: Number(payload.voltageThreshold || 11.5),
    bindState: 'unbound',
    beaconId: '',
    beaconName: '',
    beaconNo: '',
    bindingId: '',
    lastSampleAt: null,
    lastReport: '',
    lastReceive: '',
    source: 'self',
    metrics: TERMINALS.find((t) => t.metrics && t.metrics.length) ? ['signal', 'voltage', 'interval'] : [],
    controlCapable: payload.controlCapable !== false,
    controlActions: ['重启终端', '下发校时'],
    controlAuthorized: false,
    faultSummary: '',
    remark: payload.remark || '',
    createdAt: fmtTime(now),
    updatedAt: fmtTime(now)
  }
  term.commStatus = deriveCommStatus(term)
  TERMINALS.unshift(term)
  TERMINAL_LOGS.unshift({
    id: 'LG-' + padN(++logNo, 4), terminalId: term.id, type: 'operate', title: '登记设备',
    detail: '新增外场终端设备 ' + term.sn, at: fmtTime(now), operator: '设备运维 · 陈工', relatedEvent: '', receiptStatus: ''
  })
  return term
}

export function updateTerminal(id, patch) {
  const term = terminalById(id)
  if (!term) return null
  Object.assign(term, patch, { updatedAt: fmtTime(NOW2()) })
  term.commStatus = deriveCommStatus(term)
  TERMINAL_LOGS.unshift({
    id: 'LG-' + padN(++logNo, 4), terminalId: id, type: 'operate', title: '修改设备档案',
    detail: patch.__note || '更新设备档案字段', at: fmtTime(NOW2()), operator: '设备运维 · 陈工', relatedEvent: '', receiptStatus: ''
  })
  return term
}

export function stopTerminal(id, reason, note) {
  const term = terminalById(id)
  if (!term) return null
  term.useStatus = 'stopped'
  term.stopReason = reason
  term.stopNote = note || ''
  term.updatedAt = fmtTime(NOW2())
  TERMINAL_LOGS.unshift({
    id: 'LG-' + padN(++logNo, 4), terminalId: id, type: 'operate', title: '停用设备',
    detail: reason + (note ? '：' + note : ''), at: fmtTime(NOW2()), operator: '设备运维 · 陈工', relatedEvent: '', receiptStatus: ''
  })
  return term
}

export function addBinding({ terminalId, beaconId, changeType, reason, operator, effectiveTo }) {
  const term = terminalById(terminalId)
  const beacon = BEACONS.find((b) => b.id === beaconId)
  if (!term || !beacon) return null
  const now = fmtTime(NOW2())
  const cur = activeBindingOf(terminalId)
  if (cur) {
    cur.status = 'invalid'
    cur.effectiveTo = now
  }
  bindNo += 1
  const b = {
    id: 'BD-' + padN(bindNo, 4),
    beaconId,
    beaconName: beacon.name,
    beaconNo: beacon.no,
    terminalId,
    terminalSn: term.sn,
    changeType: changeType || (cur ? 'replace' : 'first'),
    effectiveFrom: now,
    effectiveTo: effectiveTo || '',
    status: 'active',
    verifyStatus: 'verified',
    verifyResult: '接收通道核验通过；控制能力核验通过',
    channel: term.channel || '',
    controlCapability: term.controlCapable ? '支持远程控制' : '不支持远程控制',
    reason: reason || (cur ? '换绑' : '首次绑定'),
    operator: operator || '设备运维 · 陈工',
    verifier: '系统自动核验',
    approvalNo: 'SP-' + String(NOW2()).slice(-8),
    point: term.installPoint
  }
  BINDINGS.unshift(b)
  syncTerminal(term)
  TERMINAL_LOGS.unshift({
    id: 'LG-' + padN(++logNo, 4), terminalId, type: 'operate', title: cur ? '换绑航标' : '绑定航标',
    detail: (cur ? '由 ' + cur.beaconName + ' 换绑到 ' : '绑定到 ') + beacon.name + '（' + beacon.no + '）',
    at: now, operator: b.operator, relatedEvent: '', receiptStatus: ''
  })
  return b
}

/**
 * 预定失效时间到期自动失效：active 且 effectiveTo <= 当前时间的关系转为 invalid，
 * 并同步释放终端绑定（§3.2 关系的生命周期由生效/失效时间表达）。
 */
export function sweepExpiredBindings() {
  const now = fmtTime(NOW2())
  let count = 0
  BINDINGS.forEach((b) => {
    if (b.status !== 'active' || !b.effectiveTo) return
    if (String(b.effectiveTo) > now) return
    b.status = 'invalid'
    b.autoExpired = true
    b.reason = '预定失效时间到期，自动失效' + (b.reason ? '（原绑定原因：' + b.reason + '）' : '')
    count += 1
    const term = terminalById(b.terminalId)
    if (term) {
      syncTerminal(term)
      TERMINAL_LOGS.unshift({
        id: 'LG-' + padN(++logNo, 4), terminalId: b.terminalId, type: 'operate',
        title: '绑定关系到期失效',
        detail: '与 ' + b.beaconName + '（' + b.beaconNo + '）的绑定按预定失效时间 ' + b.effectiveTo + ' 自动失效',
        at: now, operator: '系统自动', relatedEvent: '', receiptStatus: ''
      })
    }
  })
  return count
}

export function unbind(terminalId, reason, operator) {
  const cur = activeBindingOf(terminalId)
  if (!cur) return null
  const now = fmtTime(NOW2())
  cur.status = 'invalid'
  cur.effectiveTo = now
  cur.reason = reason
  const term = terminalById(terminalId)
  if (term) syncTerminal(term)
  TERMINAL_LOGS.unshift({
    id: 'LG-' + padN(++logNo, 4), terminalId, type: 'operate', title: '解绑航标',
    detail: '解除与 ' + cur.beaconName + ' 的绑定关系，原因：' + reason,
    at: now, operator: operator || '设备运维 · 陈工', relatedEvent: '', receiptStatus: ''
  })
  return cur
}

export function addControlLog(terminalId, action, reason) {
  const term = terminalById(terminalId)
  if (!term) return null
  ctlNo += 1
  const now = fmtTime(NOW2())
  const log = {
    id: 'CT-' + padN(ctlNo, 4), terminalId, beaconId: term.beaconId, beaconName: term.beaconName,
    action, reason, operator: '遥控操作 · 王工', requestedAt: now,
    receiptStatus: 'submitted', receiptAt: '', verifyResult: '回执等待中，超时后可查看后续回执'
  }
  CONTROL_LOGS.unshift(log)
  TERMINAL_LOGS.unshift({
    id: 'LG-' + padN(++logNo, 4), terminalId, type: 'operate', title: '下发' + action,
    detail: reason, at: now, operator: log.operator, relatedEvent: '', receiptStatus: 'submitted'
  })
  return log
}

export function advanceReceipt(logId) {
  const log = CONTROL_LOGS.find((l) => l.id === logId)
  if (!log) return null
  log.receiptStatus = 'verifying'
  log.receiptAt = fmtTime(NOW2())
  log.verifyResult = '已收到设备回执，等待下一条遥测上报核验'
  return log
}

/* ============ 故障摘要 / 遥控可用性（§3.1 列表、§4 授权控制） ============ */

/**
 * 故障摘要：列表列与详情「故障摘要」共用。
 * 取该设备故障类日志的条数与最近一条标题；没有日志时回落到档案里的 faultSummary 文本
 * （演示数据里台账是人工/南保接入的摘要，不一定有对应告警单）。
 */
export function faultSummaryOf(terminalId) {
  const term = terminalById(terminalId)
  if (!term) return { count: 0, text: '', items: [] }
  const faults = TERMINAL_LOGS.filter((l) => l.terminalId === terminalId && l.type === 'fault')
  if (faults.length) {
    return { count: faults.length, text: term.faultSummary || faults[0].title, items: faults }
  }
  if (term.faultSummary) return { count: 1, text: term.faultSummary, items: [] }
  return { count: 0, text: '', items: [] }
}

/**
 * 遥控入口不可用的原因（§4 授权控制场景）：
 * role=当前账号无遥控授权；capable=设备不支持远控；auth=设备未取得遥控授权；
 * noTelemetry=暂无遥测（未接入/从未上报，无法确认在线）；actions=无可用动作；''=可用。
 */
export function controlStateOf(term, canControl) {
  if (!term || !canControl) return 'role'
  if (!term.controlCapable) return 'capable'
  if (!term.controlAuthorized) return 'auth'
  if (!term.lastSampleAt || term.commStatus === 'noData' || term.commStatus === 'notConnected') return 'noTelemetry'
  if (!(term.controlActions || []).length) return 'actions'
  return ''
}

export const CONTROL_STATE_TEXT = {
  role: { title: '无操作权限', text: '当前账号没有遥控操作授权，控制入口不开放。', hint: '请联系管理员为账号开通「遥控操作」权限后重试。' },
  capable: { title: '设备无控制能力', text: '该型号终端不支持远程控制，仅可查看遥测与档案。', hint: '如需远控，请更换支持遥控的终端，或改由现场处理。' },
  auth: { title: '未取得遥控授权', text: '设备本身支持远控，但尚未取得遥控授权，控制入口不开放。', hint: '请在「绑定配置」完成控制能力核验并取得授权后再操作。' },
  noTelemetry: { title: '暂无遥测上报', text: '设备未接入或从未上报有效数据，无法确认在线，禁止下发控制指令。', hint: '待设备首次上报、通信状态恢复在线后再操作。' },
  actions: { title: '无可用控制动作', text: '设备能力已确认，但当前没有可下发的控制动作。', hint: '请补充设备可用动作，或联系厂家确认固件能力。' },
  '': { title: '可远程控制', text: '设备能力、遥控授权与遥测状态均满足条件，可下发已确认的控制动作。', hint: '' }
}
/* 初始化：把已到预定失效时间的关系转入历史 */
sweepExpiredBindings()
