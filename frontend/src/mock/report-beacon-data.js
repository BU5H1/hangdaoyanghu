// 5.2.1.10-04 ~ 08：航标运行状态 / 航标静态信息 / 航标异动变更 / 航标器材使用 /
// 遥测终端在线状态 的演示数据。全部为可复算的示例：时间带、计数与去重键都在本文件里。
import { BEACON_ROWS, TERMINALS } from './report-suite'

// ---------- 页 4 航标运行状态 ----------
export const STATUS_KPIS = [
  { key: 'normal', label: '正常率', value: '97.2', unit: '%', caliber: 'bs.normal', tone: 'ok', foot: '业务状态正常时长 / 应监测时长（已扣维护）', denType: '航标-时长' },
  { key: 'fault', label: '异常率', value: '2.1', unit: '%', caliber: 'bs.normal', tone: 'warn', foot: '异常时长 / 应监测时长' },
  { key: 'offline', label: '离线率', value: '0.7', unit: '%', caliber: 'bs.normal', tone: 'bad', foot: '通信离线时长 / 应监测时长' },
  { key: 'times', label: '失常次数', value: '14', unit: '次', caliber: 'bs.fault', tone: 'info', foot: '事件号去重；跨期事件只在发生期 +1' },
  { key: 'recover', label: '恢复及时率', value: '85.7', unit: '%', caliber: 'bs.recover', tone: 'warn', foot: '12 / 14 起在恢复期限内恢复' }
]

export const STATUS_UNKNOWN = { minutes: 1860, label: '未知时长 31 h（不并入分母）' }

export const STATUS_TREND = {
  months: ['06', '07', '08', '09', '10', '11'],
  normal: [98.4, 97.8, 96.9, 97.5, 97.0, 97.2],
  fault: [1.2, 1.6, 2.6, 1.9, 2.3, 2.1],
  offline: [0.4, 0.6, 0.5, 0.6, 0.7, 0.7],
  times: [6, 9, 21, 12, 16, 14]
}

// 逐标时间带：day 为 11 月内的日；state: normal / fault / offline / unknown / maint
export const STATUS_BANDS = [
  {
    no: 'QZHB0001', name: '海口湾1号', unitId: 'U-HK', normalRate: 99.6, events: 0,
    segs: [{ s: 1, e: 30, state: 'normal', src: '遥测' }]
  },
  {
    no: 'QZHB0004', name: '南港1号', unitId: 'U-HK', normalRate: 92.4, events: 2,
    segs: [
      { s: 1, e: 7, state: 'normal', src: '遥测' },
      { s: 8, e: 9, state: 'fault', src: '遥测', note: '灯质异常，现场确认' },
      { s: 10, e: 10, state: 'maint', src: '人工登记', note: '计划维护（更换电池）' },
      { s: 11, e: 14, state: 'normal', src: '遥测' },
      { s: 15, e: 18, state: 'offline', src: '遥测', note: '通信中断' },
      { s: 19, e: 20, state: 'unknown', src: '遥测', note: '报文缺失，状态未知' },
      { s: 21, e: 30, state: 'normal', src: '遥测' }
    ]
  },
  {
    no: 'QZHB0007', name: '临高角1号', unitId: 'U-DZ', normalRate: 88.1, events: 3,
    segs: [
      { s: 1, e: 12, state: 'normal', src: '遥测' },
      { s: 13, e: 15, state: 'fault', src: '遥测', note: '北斗定位漂移' },
      { s: 16, e: 16, state: 'normal', src: '遥测' },
      { s: 17, e: 23, state: 'offline', src: '遥测', note: '4G 断链' },
      { s: 24, e: 30, state: 'normal', src: '现场确认' }
    ]
  },
  {
    no: 'QZHB0009', name: '白马井1号', unitId: 'U-DZ', normalRate: 61.3, events: 4,
    segs: [
      { s: 1, e: 3, state: 'normal', src: '遥测' },
      { s: 4, e: 18, state: 'offline', src: '遥测', note: '长期离线，待现场核查' },
      { s: 19, e: 22, state: 'unknown', src: '遥测' },
      { s: 23, e: 24, state: 'fault', src: '人工登记', note: '浮标漂移' },
      { s: 25, e: 30, state: 'normal', src: '遥测' }
    ]
  },
  {
    no: 'QZHB0003', name: '新海1号', unitId: 'U-HK', normalRate: 98.9, events: 1,
    segs: [
      { s: 1, e: 20, state: 'normal', src: '遥测' },
      { s: 21, e: 21, state: 'fault', src: '遥测', note: '单日灯质异常' },
      { s: 22, e: 30, state: 'normal', src: '遥测' }
    ]
  },
  {
    no: 'QZHB0010', name: '昌化江口1号', unitId: 'U-DZ', normalRate: 95.5, events: 1,
    segs: [
      { s: 1, e: 9, state: 'normal', src: '遥测' },
      { s: 10, e: 11, state: 'unknown', src: '遥测' },
      { s: 12, e: 30, state: 'normal', src: '遥测' }
    ]
  },
  {
    no: 'QZHB0008', name: '洋浦1号', unitId: 'U-DZ', normalRate: 99.1, events: 0,
    segs: [{ s: 1, e: 30, state: 'normal', src: '遥测' }]
  },
  {
    no: 'QZHB0002', name: '秀英1号', unitId: 'U-HK', normalRate: 97.8, events: 1,
    segs: [
      { s: 1, e: 14, state: 'normal', src: '遥测' },
      { s: 15, e: 15, state: 'fault', src: '遥测' },
      { s: 16, e: 30, state: 'normal', src: '遥测' }
    ]
  }
]

export const STATUS_EVENTS = [
  { no: 'SJ-2026-1102', beacon: 'QZHB0004', name: '南港1号', type: '灯质异常', found: '2026-11-08 21:10', limit: '2026-11-10 21:10', recovered: '2026-11-09 16:20', onTime: true, verified: '已核实', crossMonth: false },
  { no: 'SJ-2026-1109', beacon: 'QZHB0004', name: '南港1号', type: '通信中断', found: '2026-11-15 03:00', limit: '2026-11-17 03:00', recovered: '2026-11-18 09:40', onTime: false, verified: '已核实', crossMonth: false, note: '恶劣天气延期 1 天（批文 QX-2026-11-31）' },
  { no: 'SJ-2026-1113', beacon: 'QZHB0007', name: '临高角1号', type: '定位漂移', found: '2026-11-13 08:15', limit: '2026-11-15 08:15', recovered: '2026-11-14 11:00', onTime: true, verified: '已核实', crossMonth: false },
  { no: 'SJ-2026-1117', beacon: 'QZHB0007', name: '临高角1号', type: '通信中断', found: '2026-11-17 00:20', limit: '2026-11-19 00:20', recovered: '2026-11-20 10:05', onTime: false, verified: '已核实', crossMonth: false },
  { no: 'SJ-2026-1124', beacon: 'QZHB0007', name: '临高角1号', type: '灯质异常', found: '2026-11-24 19:40', limit: '2026-11-26 19:40', recovered: '2026-11-26 08:10', onTime: true, verified: '已核实', crossMonth: false },
  { no: 'SJ-2026-1119', beacon: 'QZHB0009', name: '白马井1号', type: '通信中断', found: '2026-11-04 06:30', limit: '2026-11-06 06:30', recovered: '—', onTime: null, verified: '待核实', crossMonth: true, note: '跨月延续：计入 11 月 1 小时，12 月 1 小时，次数只在 11 月 +1' },
  { no: 'SJ-2026-1121', beacon: 'QZHB0003', name: '新海1号', type: '灯质异常', found: '2026-11-21 22:05', limit: '2026-11-23 22:05', recovered: '2026-11-22 07:30', onTime: true, verified: '已核实', crossMonth: false }
]

export const BAND_STATE = {
  normal: { label: '正常', color: '#01b27b' },
  fault: { label: '异常', color: '#f56c6c' },
  offline: { label: '离线', color: '#e6a20b' },
  unknown: { label: '未知', color: '#c3ccd8' },
  maint: { label: '计划维护', color: '#8fa9c9' }
}

// ---------- 页 5 航标静态信息 ----------
export const STATIC_DIMENSIONS = [
  { value: 'type', label: '航标类型' },
  { value: 'water', label: '所在水域' },
  { value: 'light', label: '灯质' },
  { value: 'unit', label: '管理单位' },
  { value: 'material', label: '结构材质' }
]

export const STATIC_ATTR_FIELDS = ['航标编号', '航标名称', '航标类型', '所在水域', '灯质', '结构材质', '管理单位', '坐标（CGCS2000）', '生效日期']

export const ARCHIVE_HISTORY = [
  { ver: 'V2026.2', time: '2026-11-18 10:20', note: '更换灯器，灯质由「闪红 4s」改为「闪红 3s」', by: '王海' },
  { ver: 'V2026.1', time: '2026-06-02 09:00', note: '年度档案复核，补充结构材质', by: '周文' },
  { ver: 'V2025.2', time: '2025-08-15 14:30', note: '调整归属单位为海口市航道养护中心', by: '陈志远' }
]

// ---------- 页 6 航标异动变更 ----------
export const CHANGE_TYPES = [
  { value: 'move', label: '移位' },
  { value: 'remove', label: '撤标' },
  { value: 'new', label: '新设' },
  { value: 'adjust', label: '调整' },
  { value: 'fault', label: '失常' },
  { value: 'recover', label: '恢复' },
  { value: 'replace', label: '更换' }
]
export const CHANGE_TYPE_LABEL = Object.fromEntries(CHANGE_TYPES.map((t) => [t.value, t.label]))

export const CHANGE_ROWS = [
  {
    id: 'BG-2026-1101', type: 'move', effect: '2026-11-06 09:00', unitId: 'U-HK', event: 'SJ-2026-1102', ver: 'V3', operator: '周文', status: '已生效',
    details: [
      { no: 'QZHB0004', name: '南港1号', summary: '移位 120 m', before: '110.3110, 20.0260', after: '110.3123, 20.0241' },
      { no: 'QZHB0006', name: '盈滨1号', summary: '移位 80 m', before: '110.1651, 19.9420', after: '110.1662, 19.9408' }
    ]
  },
  {
    id: 'BG-2026-1102', type: 'replace', effect: '2026-11-12 14:20', unitId: 'U-HK', event: 'SJ-2026-1109', ver: 'V2', operator: '王海', status: '已生效',
    details: [{ no: 'QZHB0004', name: '南港1号', summary: '更换灯器与电池', before: '灯器 L-2022-08 / 电池 12V 100Ah', after: '灯器 L-2026-11 / 电池 12V 150Ah' }]
  },
  {
    id: 'BG-2026-1103', type: 'fault', effect: '2026-11-13 08:15', unitId: 'U-DZ', event: 'SJ-2026-1113', ver: 'V1', operator: '陈志远', status: '已生效',
    details: [{ no: 'QZHB0007', name: '临高角1号', summary: '登记定位漂移', before: '2026-11-13 08:15 前状态正常', after: '定位偏差 38 m' }]
  },
  {
    id: 'BG-2026-1104', type: 'adjust', effect: '2026-11-18 10:20', unitId: 'U-HK', event: '—', ver: 'V1', operator: '周文', status: '已生效',
    details: [{ no: 'QZHB0003', name: '新海1号', summary: '灯质由闪红 4s 调整为闪红 3s', before: '闪红 4s', after: '闪红 3s' }]
  },
  {
    id: 'BG-2026-1105', type: 'new', effect: '2026-11-20 09:00', unitId: 'U-CM', event: '—', ver: 'V1', operator: '李涛', status: '已生效',
    details: [{ no: 'QZHB0101', name: '马村2号', summary: '新设侧面标 1 座', before: '—', after: '110.1702, 19.9331；闪绿 4s' }]
  },
  {
    id: 'BG-2026-1106', type: 'remove', effect: '2026-11-25 16:00', unitId: 'U-HK', event: '—', ver: 'V2', operator: '王海', status: '已作废', void: true,
    details: [{ no: 'QZHB0012', name: '三亚湾1号', summary: '撤标（作废：撤标范围与批复不一致）', before: '在册', after: '已撤除' }]
  },
  {
    id: 'BG-2026-1107', type: 'recover', effect: '2026-11-26 08:10', unitId: 'U-DZ', event: 'SJ-2026-1124', ver: 'V1', operator: '陈志远', status: '已生效',
    details: [{ no: 'QZHB0007', name: '临高角1号', summary: '灯质恢复', before: '灯质异常', after: '恢复正常闪白 8s' }]
  },
  {
    id: 'BG-2026-1108', type: 'move', effect: '2026-11-28 11:40', unitId: 'U-XW', event: '—', ver: 'V1', operator: '郑海', status: '已生效',
    details: [{ no: 'QZHB0001', name: '海口湾1号', summary: '移位 45 m', before: '110.3010, 20.0310', after: '110.3018, 20.0303' }]
  }
]

export const CHANGE_TREND = {
  months: ['06', '07', '08', '09', '10', '11'],
  series: [
    { type: 'move', name: '移位', data: [2, 3, 1, 2, 4, 2] },
    { type: 'remove', name: '撤标', data: [0, 0, 1, 0, 0, 1] },
    { type: 'new', name: '新设', data: [1, 0, 2, 1, 0, 1] },
    { type: 'adjust', name: '调整', data: [3, 2, 4, 2, 3, 1] },
    { type: 'fault', name: '失常', data: [4, 6, 9, 5, 7, 1] },
    { type: 'recover', name: '恢复', data: [3, 5, 8, 4, 6, 2] },
    { type: 'replace', name: '更换', data: [1, 1, 2, 1, 2, 1] }
  ]
}

// ---------- 页 7 航标器材使用 ----------
export const KIT_CATEGORIES = [
  { value: 'lamp', label: '灯器' },
  { value: 'battery', label: '电池' },
  { value: 'chain', label: '锚链锚系' },
  { value: 'float', label: '浮标体' },
  { value: 'solar', label: '太阳能板' }
]

export const STOCK_ROWS = [
  { code: 'L-2026-11', name: 'LED 灯器 5 海里', cat: 'lamp', spec: 'L-5N/220', unit: '套', open: 40, in: 20, out: -12, back: 3, moveIn: 0, moveOut: 0, adjust: 0, close: 51, store: '海口库' },
  { code: 'L-2026-08', name: 'LED 灯器 3 海里', cat: 'lamp', spec: 'L-3N/180', unit: '套', open: 28, in: 0, out: -6, back: 1, moveIn: 2, moveOut: 0, adjust: 0, close: 25, store: '海口库' },
  { code: 'B-12V-100', name: '蓄电池 12V 100Ah', cat: 'battery', spec: '12V/100Ah', unit: '只', open: 60, in: 30, out: -18, back: 2, moveIn: 0, moveOut: -5, adjust: 0, close: 69, store: '海口库' },
  { code: 'B-12V-150', name: '蓄电池 12V 150Ah', cat: 'battery', spec: '12V/150Ah', unit: '只', open: 24, in: 10, out: -8, back: 0, moveIn: 5, moveOut: 0, adjust: 0, close: 31, store: '海口库' },
  { code: 'C-38', name: '锚链 φ38', cat: 'chain', spec: 'φ38×27.5m', unit: '节', open: 36, in: 8, out: -4, back: 0, moveIn: 0, moveOut: 0, adjust: -1, close: 38, store: '洋浦库' },
  { code: 'F-2.4', name: '钢质浮标 φ2.4m', cat: 'float', spec: 'φ2.4m', unit: '座', open: 12, in: 4, out: -3, back: 1, moveIn: 0, moveOut: 0, adjust: 0, close: 14, store: '洋浦库' },
  { code: 'S-200W', name: '太阳能板 200W', cat: 'solar', spec: '200W/18V', unit: '块', open: 48, in: 12, out: -10, back: 0, moveIn: 0, moveOut: 0, adjust: 2, close: 52, store: '海口库' },
  { code: 'S-120W', name: '太阳能板 120W', cat: 'solar', spec: '120W/18V', unit: '块', open: 30, in: 0, out: -6, back: 2, moveIn: 0, moveOut: 0, adjust: 0, close: 26, store: '海口库' }
]

export const USAGE_MONTHS = ['06', '07', '08', '09', '10', '11']
export const USAGE_SERIES = {
  net: [26, 31, 38, 28, 33, 30],
  actual: [22, 27, 35, 24, 30, 26]
}
export const REPLACE_SERIES = [
  { name: '灯器', data: [3, 4, 6, 3, 5, 4] },
  { name: '电池', data: [5, 6, 9, 5, 7, 6] },
  { name: '锚链', data: [1, 2, 2, 1, 2, 1] }
]
export const REPLACE_ORDERS = [
  { no: 'GD-2026-1106', beacon: 'QZHB0004', part: '灯器', oldCode: 'L-2022-08', newCode: 'L-2026-11', date: '2026-11-12' },
  { no: 'GD-2026-1112', beacon: 'QZHB0004', part: '电池', oldCode: 'B-12V-100', newCode: 'B-12V-150', date: '2026-11-12' },
  { no: 'GD-2026-1118', beacon: 'QZHB0007', part: '灯器', oldCode: 'L-2023-05', newCode: 'L-2026-08', date: '2026-11-26' },
  { no: 'GD-2026-1121', beacon: 'QZHB0009', part: '电池', oldCode: 'B-12V-100', newCode: 'B-12V-100', date: '2026-11-28' }
]

export const EFFICIENCY_ROWS = [
  { code: 'L-2026-03', beacon: 'QZHB0003', part: '灯器', install: '2024-03-12', remove: '2026-11-18', days: 981, life: 1825, note: '' },
  { code: 'B-24-0912', beacon: 'QZHB0004', part: '电池', install: '2024-09-12', remove: '2026-11-12', days: 791, life: 1095, note: '' },
  { code: 'L-2026-06', beacon: 'QZHB0008', part: '灯器', install: '2025-06-01', remove: '', days: 549, life: 1825, note: '在用，截至期末' },
  { code: 'B-25-0303', beacon: 'QZHB0007', part: '电池', install: '2025-03-03', remove: '', days: 639, life: 1095, note: '在用，截至期末' },
  { code: 'L-2023-05', beacon: 'QZHB0007', part: '灯器', install: '', remove: '2026-11-26', days: null, life: 1825, note: '缺装用日期，待核定' },
  { code: 'C-2025-08', beacon: 'QZHB0009', part: '锚链', install: '2025-08-08', remove: '', days: 481, life: null, note: '参考寿命未核定，待核定' }
]

export const STOCK_LEDGER = [
  { date: '2026-11-01', doc: '—', type: '期初', qty: 40, bal: 40, note: '10 月末结存' },
  { date: '2026-11-03', doc: 'RK-881', type: '入库', qty: 20, bal: 60, note: '采购入库（供应商：海星照明）' },
  { date: '2026-11-06', doc: 'LY-2261', type: '领用出库', qty: -2, bal: 58, note: '南港1号更换灯器' },
  { date: '2026-11-09', doc: 'LY-2274', type: '领用出库', qty: -4, bal: 54, note: '新海1号巡检备件' },
  { date: '2026-11-12', doc: 'LY-2288', type: '领用出库', qty: -2, bal: 52, note: '临高角1号更换灯器' },
  { date: '2026-11-15', doc: 'TK-3301', type: '退库', qty: 2, bal: 54, note: '巡检剩余退回' },
  { date: '2026-11-18', doc: 'LY-2302', type: '领用出库', qty: -3, bal: 51, note: '秀英1号更换灯器' },
  { date: '2026-11-22', doc: 'LY-2315', type: '领用出库', qty: -1, bal: 50, note: '马村1号' },
  { date: '2026-11-26', doc: 'TK-3318', type: '退库', qty: 1, bal: 51, note: '规格不符退回' },
  { date: '2026-11-30', doc: '—', type: '期末', qty: 51, bal: 51, note: '11 月末结存（期初 40 + 入 20 − 领 12 + 退 3）' }
]

export const LEDGER_PENDING = [
  { doc: 'LY-2321', date: '2026-11-28', qty: -2, note: '单据已出库，ERP 流水未回传，待匹配' },
  { doc: 'DB-4412', date: '2026-11-29', qty: -5, note: '跨库调出至洋浦库，调入端未确认' }
]

// ---------- 页 8 遥测终端在线状态 ----------
export const TERMINAL_KPIS = [
  { key: 'online', label: '在线率', value: '96.1', caliber: 'to.online', tone: 'ok', foot: '在线时隙 / 应报时隙（规则 T-2026-11）' },
  { key: 'offline', label: '离线率', value: '2.4', caliber: 'to.online', tone: 'warn', foot: '离线时隙 / 应报时隙' },
  { key: 'fault', label: '故障率', value: '1.2', caliber: 'to.online', tone: 'bad', foot: '已确认故障终端 / 在册终端' },
  { key: 'comm', label: '通信合格率', value: '93.5', caliber: 'to.online', tone: 'info', foot: '187 / 200 时隙' },
  { key: 'data', label: '数据完好率', value: '88.2', caliber: 'to.quality', tone: 'warn', foot: '105 / 119 报文' }
]
export const TERMINAL_META = { coverage: '98.6%', rule: 'T-2026-11', unknown: '3 个时间格状态未知（不并入分母）' }

export const HEAT_HOURS = ['00', '02', '04', '06', '08', '10', '12', '14', '16', '18', '20', '22', '24']
// 行顺序与 TERMINALS 一致；o 在线 / f 离线 / u 未知 / m 计划维护
export const HEAT_ROWS = [
  ['o', 'o', 'o', 'o', 'o', 'o', 'o', 'o', 'o', 'o', 'o', 'o', 'o'],
  ['o', 'o', 'o', 'o', 'o', 'o', 'o', 'o', 'o', 'o', 'o', 'o', 'u'],
  ['o', 'o', 'o', 'o', 'o', 'o', 'o', 'o', 'o', 'f', 'f', 'o', 'o'],
  ['o', 'f', 'f', 'f', 'f', 'u', 'u', 'f', 'f', 'f', 'f', 'f', 'f'],
  ['o', 'o', 'o', 'o', 'o', 'o', 'o', 'o', 'o', 'o', 'o', 'o', 'o'],
  ['o', 'o', 'o', 'o', 'o', 'o', 'o', 'o', 'o', 'o', 'o', 'o', 'o'],
  ['o', 'o', 'm', 'm', 'o', 'o', 'o', 'o', 'o', 'o', 'o', 'f', 'f'],
  ['o', 'o', 'o', 'o', 'o', 'o', 'o', 'o', 'o', 'o', 'o', 'o', 'o'],
  ['o', 'o', 'f', 'f', 'f', 'f', 'f', 'f', 'f', 'f', 'f', 'f', 'f'],
  ['o', 'o', 'o', 'o', 'o', 'o', 'o', 'o', 'o', 'o', 'o', 'o', 'u']
]
export const HEAT_STATE = {
  o: { label: '在线', color: '#01b27b' },
  f: { label: '离线', color: '#f56c6c' },
  u: { label: '未知', color: '#c3ccd8' },
  m: { label: '计划维护', color: '#8fa9c9' }
}

export const TERMINAL_INTERVALS = [
  { from: '11-01 00:00', to: '11-28 03:47', state: '在线', src: '遥测心跳' },
  { from: '11-28 03:47', to: '11-30 18:00', state: '离线', src: '遥测心跳' },
  { from: '11-30 18:00', to: '12-01 23:59', state: '在线', src: '遥测心跳' }
]
export const TERMINAL_MESSAGES = [
  { slot: '11-28 02:00', should: 4, arrived: 3, dup: 0, late: 1, badField: 1, last: '03:47' },
  { slot: '11-28 04:00', should: 4, arrived: 0, dup: 0, late: 0, badField: 0, last: '03:47' }
]
export const TERMINAL_FAULTS = [
  { no: 'GD-2026-1108', time: '2026-11-28 04:10', type: '4G 模块失联', action: '更换通信模块', status: '已处置' },
  { no: 'GD-2026-1121', time: '2026-11-30 09:30', type: '供电电压不足', action: '更换蓄电池', status: '处置中' }
]

export const TERMINAL_DIAG_ROWS = TERMINALS.map((t, i) => ({
  ...t,
  shouldHours: 720,
  onlineHours: Math.round(720 * (t.onlineRate / 100)),
  offlineHours: 720 - Math.round(720 * (t.onlineRate / 100)),
  commRate: Math.max(40, Math.round(t.onlineRate - 3.1)),
  dataRate: Math.max(35, Math.round(t.onlineRate - 7.9)),
  faultsConfirmed: t.fault
}))

export { BEACON_ROWS }
