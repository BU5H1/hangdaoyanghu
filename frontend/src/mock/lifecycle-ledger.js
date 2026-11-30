// 船舶机务生命周期台账 · 前端演示数据层
//
// 后端 mro/lifecycle 只有通用 CRUD（事件编号/船名/阶段/事件日期/事件类型/费用/经办人），
// 没有「履历时间轴 → 原始记录 → 复核归档 → 按权更正」这条链路需要的种子数据，
// 因此原型阶段用前端 mock 承载。只把事件状态与更正写 localStorage（yh_lifecycle_ledger_v1）。

import { SHIPS, currentUser, permissions } from './tech-status-eval'

const STORE_KEY = 'yh_lifecycle_ledger_v1'
const STORE_VER = 1

export const TODAY = '2026-11-30'
export const TODAY_LABEL = '2026-11-30 08:00'
export const RULE_VERSION = 'LC-2026 v1.2'

export { currentUser, permissions }

// ---------------- 字典 ----------------

export const EVENT_TYPES = [
  { key: 'replacement', label: '设备更换', color: '#2f7dfa' },
  { key: 'maint', label: '定期保养', color: '#01b27b' },
  { key: 'inspection', label: '年度检查', color: '#e6a23c' },
  { key: 'docking', label: '坞修', color: '#7a5af8' },
  { key: 'fault', label: '故障维修', color: '#f56c6c' },
  { key: 'retro', label: '历史补录', color: '#8a99ad' }
]

export const SOURCES = [
  { key: 'biz', label: '业务单据' },
  { key: 'retro', label: '历史补录' },
  { key: 'manual', label: '人工录入' }
]

export const STATUS = {
  draft: { label: '草稿', type: 'info' },
  pending: { label: '待复核', type: 'primary' },
  returned: { label: '已退回', type: 'danger' },
  confirmed: { label: '已确认', type: 'success' },
  correcting: { label: '更正待复核', type: 'warning' }
}

export const PRECISION = {
  day: { label: '日', hint: '按日精度' },
  month: { label: '月', hint: '仅知月份，按当月 1 日占位' },
  year: { label: '年', hint: '仅知年份，按当年 1 月 1 日占位' },
  unknown: { label: '未知', hint: '发生时间未知，按资料登记日期排序' }
}

export const ARCHIVE_STATUS = [
  { key: 'all', label: '全部' },
  { key: 'archived', label: '已归档' },
  { key: 'open', label: '未归档' }
]

export const UNITS = [...new Set(SHIPS.map((s) => s.unit))]

export function typeMeta(key) {
  return EVENT_TYPES.find((t) => t.key === key) || EVENT_TYPES[0]
}

export function statusMeta(key) {
  return STATUS[key] || { label: key, type: '' }
}

export function sourceMeta(key) {
  return SOURCES.find((s) => s.key === key) || SOURCES[0]
}

export function precisionMeta(key) {
  return PRECISION[key] || PRECISION.day
}

// ---------------- 种子数据 ----------------

const baseFacts = (list) => list.map(([label, value]) => ({ label, value }))

function ev(o) {
  return {
    version: 1,
    versions: [{ version: 1, at: o.at || '2026-11-20 09:30', by: o.handler || '陈国栋', note: '初始登记' }],
    status: 'confirmed',
    archived: true,
    relatedBiz: o.source === 'biz',
    attachments: [],
    corrections: [],
    datePrecision: 'day',
    sourceAccessible: true,
    ...o
  }
}

const SEED_EVENTS = [
  // ---- 示例测量船：设备更换 / 定期保养 / 年度检查 / 坞修 / 故障维修 / 历史补录 ----
  ev({
    id: 'lc-m-01',
    eventNo: 'LC-2026-0115',
    shipId: 's-measure',
    deviceId: 'nav-radar',
    deviceName: '雷达 NAV-RAD-02',
    type: 'replacement',
    title: '雷达整机更换（FAR-2117 新机投用）',
    bizDate: '2026-09-11',
    dateRange: '2026-09-11 ~ 2026-09-14',
    source: 'biz',
    sourceNo: 'WO-2026-0912',
    sourceRecordId: 'mro/device-change/DC-2026-0412',
    unitName: '海南省琼州海峡航道养护中心',
    handler: '王海涛',
    regNo: '琼航养〔2026〕86 号',
    summary: '原雷达 NAV-RAD-01 按键失灵、目标丢失率偏高，经厂家检测后整机更换，新机 9 月 11 日装船、9 月 14 日完成海上试机。',
    facts: baseFacts([
      ['设备编码', 'NAV-RAD-02'],
      ['旧设备编码', 'NAV-RAD-01（2019-06-18 ~ 2026-09-10）'],
      ['设备型号', 'FURUNO FAR-2117'],
      ['更换原因', '目标丢失率偏高、按键失效'],
      ['实施单位', '琼州海峡航道养护中心 · 机务班组'],
      ['验收人', '黄立诚'],
      ['关联业务', '设备更换单 WO-2026-0912']
    ]),
    attachments: [
      { name: '设备更换单-WO-2026-0912.pdf', size: '412 KB', kind: '业务单据' },
      { name: '海上试机记录-20260914.pdf', size: '286 KB', kind: '验收记录' },
      { name: '旧机拆除照片.jpg', size: '1.8 MB', kind: '现场照片' }
    ]
  }),
  ev({
    id: 'lc-m-02',
    eventNo: 'LC-2026-0114',
    shipId: 's-measure',
    deviceId: 'main-1',
    deviceName: '主机 1# ME-01',
    type: 'maint',
    title: '主机例保（500 h 级）',
    bizDate: '2026-10-30',
    source: 'biz',
    sourceNo: 'MP-2026-0138',
    sourceRecordId: 'mro/maint-plan/MP-2026-0138',
    unitName: '海南省琼州海峡航道养护中心',
    handler: '王海涛',
    regNo: '琼航养〔2026〕94 号',
    summary: '更换滑油滤芯与燃油滤芯，清洗空冷器，检查喷油定时，各缸排温偏差 18 ℃ 在限值内。',
    facts: baseFacts([
      ['设备编码', 'ME-01'],
      ['保养级别', '例行保养（500 h）'],
      ['计时读数', '24 750 h'],
      ['下次到期', '计时 25 000 h / 2027-01-15 先到者'],
      ['关联业务', '维保计划 MP-2026-0138']
    ]),
    attachments: [{ name: '主机例保记录-20261030.pdf', size: '318 KB', kind: '保养记录' }]
  }),
  ev({
    id: 'lc-m-03',
    eventNo: 'LC-2026-0113',
    shipId: 's-measure',
    type: 'inspection',
    title: '2026 年度船舶检验（初次年度检验）',
    bizDate: '2026-11-15',
    source: 'biz',
    sourceNo: 'INS-2026-0211',
    sourceRecordId: 'mro/inspection/INS-2026-0211',
    unitName: '海南省琼州海峡航道养护中心',
    handler: '林明',
    regNo: '琼船检〔2026〕年检字第 0412 号',
    summary: '船检机构年度检验，船体、消防、救生、主辅机均合格，缺陷项 2 项已现场整改闭合。',
    facts: baseFacts([
      ['检验机构', '海南省船舶检验局'],
      ['检验类别', '初次年度检验'],
      ['检验结论', '合格（缺陷 2 项已闭合）'],
      ['下次检验', '2027-11-15 前'],
      ['关联业务', '检验报告 INS-2026-0211']
    ]),
    attachments: [
      { name: '年度检验报告-INS-2026-0211.pdf', size: '2.1 MB', kind: '检验报告' },
      { name: '缺陷整改闭合单.pdf', size: '164 KB', kind: '整改记录' }
    ]
  }),
  ev({
    id: 'lc-m-04',
    eventNo: 'LC-2026-0112',
    shipId: 's-measure',
    type: 'fault',
    title: '主机 1# 排气温度高报警（右舷）',
    bizDate: '2026-10-18',
    source: 'biz',
    sourceNo: 'FR-2026-0087',
    sourceRecordId: 'mro/fault/FR-2026-0087',
    unitName: '海南省琼州海峡航道养护中心',
    handler: '陈国栋',
    regNo: '',
    summary: '右舷排气温度持续超过 420 ℃，检查为空冷器脏堵，清洗后恢复；列入下次例保复测。',
    facts: baseFacts([
      ['故障设备', '主机 1# ME-01'],
      ['故障现象', '排气温度 451.8 ℃（阈值 ≤ 420 ℃）'],
      ['处理措施', '清洗空冷器、复测排温 409 ℃'],
      ['停机时长', '4.5 h'],
      ['关联业务', '故障单 FR-2026-0087']
    ]),
    attachments: [{ name: '故障处理单-FR-2026-0087.pdf', size: '206 KB', kind: '故障单' }]
  }),
  ev({
    id: 'lc-m-05',
    eventNo: 'LC-2026-0111',
    shipId: 's-measure',
    type: 'docking',
    title: '2026 年坞修（换板与防腐）',
    bizDate: '2026-03-16',
    dateRange: '2026-03-16 ~ 2026-04-08',
    source: 'biz',
    sourceNo: 'DCK-2026-002',
    sourceRecordId: 'mro/docking/DCK-2026-002',
    unitName: '海南省琼州海峡航道养护中心',
    handler: '黄立诚',
    regNo: '琼航养〔2026〕28 号',
    summary: '进坞 23 天，外板换板 12 ㎡、水下防腐重涂，尾轴密封更换，坞修报告已归档。',
    facts: baseFacts([
      ['坞修船厂', '海口秀英船厂'],
      ['坞期', '2026-03-16 ~ 2026-04-08（23 天）'],
      ['主要工程', '外板换板 12 ㎡、防腐重涂、尾轴密封更换'],
      ['费用', '48.6 万元'],
      ['关联业务', '坞修合同 DCK-2026-002']
    ]),
    attachments: [{ name: '坞修完工报告.pdf', size: '3.4 MB', kind: '坞修报告' }]
  }),
  ev({
    id: 'lc-m-06',
    eventNo: 'LC-2026-0110',
    shipId: 's-measure',
    type: 'retro',
    title: '船舶建造完工与初次登记（历史补录）',
    bizDate: '2019-06-18',
    datePrecision: 'year',
    source: 'retro',
    sourceNo: '档案-2019-建造-03',
    sourceRecordId: 'archive/paper/2019-build-03',
    unitName: '海南省琼州海峡航道养护中心',
    handler: '周远',
    regNo: '琼航养〔2019〕建造备字 03 号',
    summary: '按纸质档案补录：2019 年 6 月 18 日完工交船，原始资料仅记到年份，具体日期待核。',
    status: 'pending',
    archived: false,
    sourceAccessible: false,
    relatedBiz: false,
    summaryNote: '来源待确认：纸质档案仅有年份与船名，缺交船验收单原件。',
    facts: baseFacts([
      ['建造船厂', '广州黄埔造船厂'],
      ['交船年份', '2019 年（仅知年份）'],
      ['原始资料', '纸质建造档案 2019-建造-03'],
      ['补录人', '周远（档案室）'],
      ['待核验原因', '缺交船验收单原件，日期仅到年份']
    ]),
    attachments: [{ name: '建造档案扫描件.pdf', size: '5.2 MB', kind: '历史档案' }]
  }),

  // ---- 琼港航东方 501 ----
  ev({
    id: 'lc-d-01',
    eventNo: 'LC-2026-0108',
    shipId: 's-dongfang',
    deviceId: 'main-1',
    deviceName: '主机 1# ME-01',
    type: 'maint',
    title: '主机例保（500 h 级）',
    bizDate: '2026-10-12',
    source: 'biz',
    sourceNo: 'MP-2026-0121',
    sourceRecordId: 'mro/maint-plan/MP-2026-0121',
    unitName: '海南省琼州海峡航道养护中心',
    handler: '周远',
    regNo: '琼航养〔2026〕91 号',
    summary: '按小时周期执行例保，更换滑油滤芯 2 件，各缸排温均匀。',
    facts: baseFacts([
      ['设备编码', 'ME-01'],
      ['计时读数', '12 350 h'],
      ['关联业务', '维保计划 MP-2026-0121']
    ]),
    attachments: [{ name: '例保记录-20261012.pdf', size: '244 KB', kind: '保养记录' }]
  }),
  ev({
    id: 'lc-d-02',
    eventNo: 'LC-2026-0107',
    shipId: 's-dongfang',
    type: 'inspection',
    title: '2026 年度检验',
    bizDate: '2026-09-22',
    source: 'biz',
    sourceNo: 'INS-2026-0198',
    sourceRecordId: 'mro/inspection/INS-2026-0198',
    unitName: '海南省琼州海峡航道养护中心',
    handler: '林明',
    regNo: '琼船检〔2026〕年检字第 0388 号',
    summary: '年度检验合格，无遗留缺陷。',
    facts: baseFacts([
      ['检验结论', '合格'],
      ['下次检验', '2027-09-22 前']
    ]),
    attachments: [{ name: '年度检验报告.pdf', size: '1.9 MB', kind: '检验报告' }]
  }),
  ev({
    id: 'lc-d-03',
    eventNo: 'LC-2026-0106',
    shipId: 's-dongfang',
    type: 'retro',
    title: '舵机液压系统改造（历史补录）',
    bizDate: '2023-05-20',
    datePrecision: 'month',
    source: 'retro',
    sourceNo: '档案-2023-改造-11',
    sourceRecordId: 'archive/paper/2023-mod-11',
    unitName: '海南省琼州海峡航道养护中心',
    handler: '周远',
    regNo: '',
    summary: '按改造档案补录舵机液压系统改造，仅有月份记录。',
    facts: baseFacts([
      ['改造内容', '舵机液压泵组更换'],
      ['原始资料', '纸质改造档案 2023-改造-11'],
      ['待核验原因', '缺改造验收单']
    ]),
    attachments: [{ name: '改造档案.pdf', size: '2.6 MB', kind: '历史档案' }]
  }),

  // ---- 三亚 501 ----
  ev({
    id: 'lc-s-01',
    eventNo: 'LC-2026-0104',
    shipId: 's-sanya',
    type: 'inspection',
    title: '助航设施年度检验',
    bizDate: '2026-11-12',
    source: 'biz',
    sourceNo: 'INS-2026-0230',
    sourceRecordId: 'mro/inspection/INS-2026-0230',
    unitName: '海南省琼州海峡航道养护中心',
    handler: '黄立诚',
    regNo: '琼船检〔2026〕年检字第 0433 号',
    summary: '号灯、号型、声响信号检验合格，绝缘电阻实测记录待补。',
    status: 'returned',
    returnNote: '缺少号灯绝缘电阻实测记录与检查照片，请补充后重新提交',
    returnedAt: '2026-11-26 14:20',
    archived: false,
    facts: baseFacts([
      ['检验结论', '合格（待补绝缘电阻记录）'],
      ['退回依据', '缺少号灯绝缘电阻实测记录与检查照片']
    ]),
    attachments: [{ name: '年度检验报告.pdf', size: '1.7 MB', kind: '检验报告' }]
  }),
  ev({
    id: 'lc-s-02',
    eventNo: 'LC-2026-0103',
    shipId: 's-sanya',
    deviceId: 'aid-light',
    deviceName: '航行灯与信号灯',
    type: 'maint',
    title: '号灯回路例行保养',
    bizDate: '2026-08-09',
    source: 'biz',
    sourceNo: 'MP-2026-0098',
    sourceRecordId: 'mro/maint-plan/MP-2026-0098',
    unitName: '海南省琼州海峡航道养护中心',
    handler: '黄立诚',
    regNo: '',
    summary: '更换号灯灯泡 2 只、清洁灯罩、测量绝缘电阻 520 MΩ。',
    facts: baseFacts([
      ['设备编码', 'AID-LGT-01'],
      ['绝缘电阻', '520 MΩ'],
      ['关联业务', '维保计划 MP-2026-0098']
    ]),
    attachments: []
  }),

  // ---- 临高 501 ----
  ev({
    id: 'lc-l-01',
    eventNo: 'LC-2026-0102',
    shipId: 's-lingao',
    deviceId: 'aux-2',
    deviceName: '发电机组 2# AE-02',
    type: 'fault',
    title: '发电机组 2# 冷却水温高停机',
    bizDate: '2026-07-18',
    source: 'biz',
    sourceNo: 'FR-2026-0061',
    sourceRecordId: 'mro/fault/FR-2026-0061',
    unitName: '海南省琼州海峡航道养护中心',
    handler: '周远',
    regNo: '',
    summary: '冷却水温 97 ℃ 触发停机，更换节温器后恢复。',
    facts: baseFacts([
      ['故障设备', '发电机组 2# AE-02'],
      ['故障现象', '冷却水温 97 ℃ 停机'],
      ['处理措施', '更换节温器、清洗热交换器']
    ]),
    attachments: []
  }),

  // ---- 澄迈 501 ----
  ev({
    id: 'lc-c-01',
    eventNo: 'LC-2026-0101',
    shipId: 's-chengmai',
    type: 'retro',
    title: '船舶交接与设备清点（历史补录）',
    bizDate: '2020-07-01',
    datePrecision: 'day',
    source: 'retro',
    sourceNo: '档案-2020-交接-06',
    sourceRecordId: 'archive/paper/2020-handover-06',
    unitName: '海南省琼州海峡航道养护中心',
    handler: '周远',
    regNo: '',
    summary: '按交接清册补录，设备清单缺测深仪原始编号。',
    status: 'pending',
    archived: false,
    facts: baseFacts([
      ['交接日期', '2020-07-01'],
      ['原始资料', '交接清册 2020-交接-06'],
      ['待核验原因', '测深仪原始编号缺失']
    ]),
    attachments: [{ name: '交接清册.pdf', size: '1.1 MB', kind: '历史档案' }]
  })
]

// ---------------- 状态存取 ----------------

const state = { loaded: false, data: null }

function seed() {
  return {
    ver: STORE_VER,
    seq: 116,
    events: JSON.parse(JSON.stringify(SEED_EVENTS))
  }
}

function load() {
  if (state.loaded) return state.data
  let data = null
  try {
    const raw = localStorage.getItem(STORE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (parsed && parsed.ver === STORE_VER) data = parsed
    }
  } catch (e) {
    // ignore
  }
  state.data = data || seed()
  state.loaded = true
  return state.data
}

function persist() {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(state.data))
  } catch (e) {
    // ignore
  }
}

export function resetMock() {
  state.loaded = false
  state.data = null
  try {
    localStorage.removeItem(STORE_KEY)
  } catch (e) {
    // ignore
  }
  load()
}

// ---------------- 船舶 ----------------

function unitOf(shipId) {
  const s = SHIPS.find((x) => x.id === shipId)
  return s ? s.unit : ''
}

function shipById(id) {
  return SHIPS.find((s) => s.id === id) || null
}

export function listShips({ keyword = '', shipId = '', unit = '' } = {}) {
  const kw = String(keyword || '').replace(/\s+/g, '').toLowerCase()
  return SHIPS.map((s) => {
    const events = listEvents({ shipId: s.id })
    const archived = events.filter((e) => e.archived).length
    const pending = events.filter((e) => e.status === 'pending' || e.status === 'returned' || e.status === 'correcting').length
    return {
      id: s.id,
      name: s.name,
      vesselNo: s.vesselNo,
      type: s.type,
      unit: s.unit,
      eventCount: events.length,
      archivedCount: archived,
      pendingCount: pending,
      archiveLabel: pending ? `${events.length} 条中 ${pending} 条待处理` : `${events.length} 条已归档`,
      archiveState: pending ? 'open' : 'archived'
    }
  }).filter((s) => {
    if (shipId && s.id !== shipId) return false
    if (unit && s.unit !== unit) return false
    if (!kw) return true
    return (s.name + s.vesselNo).replace(/\s+/g, '').toLowerCase().indexOf(kw) >= 0
  })
}

export function shipInfo(id) {
  const s = shipById(id) || SHIPS[0]
  const events = listEvents({ shipId: s.id })
  const archived = events.filter((e) => e.archived).length
  return {
    id: s.id,
    name: s.name,
    vesselNo: s.vesselNo,
    code: s.code,
    type: s.type,
    unit: s.unit,
    builtAt: s.builtAt,
    runningHours: s.runningHours,
    eventCount: events.length,
    archivedCount: archived,
    pendingCount: events.filter((e) => e.status === 'pending' || e.status === 'returned' || e.status === 'correcting').length,
    latest: events[0] || null
  }
}

export function defaultShipId() {
  return SHIPS[0].id
}

// ---------------- 事件 ----------------

function sortEvents(list) {
  return list.slice().sort((a, b) => {
    if (a.bizDate !== b.bizDate) return a.bizDate < b.bizDate ? 1 : -1
    return (b.version || 1) - (a.version || 1)
  })
}

export function listEvents({ shipId = '', keyword = '', unit = '', type = '', from = '', to = '', source = '', archive = 'all', status = '' } = {}) {
  const kw = String(keyword || '').replace(/\s+/g, '').toLowerCase()
  const list = load().events.filter((e) => {
    if (shipId && e.shipId !== shipId) return false
    if (unit && e.unitName !== unit) return false
    if (type && e.type !== type) return false
    if (source && e.source !== source) return false
    if (status && e.status !== status) return false
    if (archive === 'archived' && !e.archived) return false
    if (archive === 'open' && e.archived) return false
    if (from && e.bizDate < from) return false
    if (to && e.bizDate > to) return false
    if (!kw) return true
    const hay = [e.eventNo, e.title, e.sourceNo, e.deviceName, (shipById(e.shipId) || {}).name, (shipById(e.shipId) || {}).vesselNo]
      .filter(Boolean).join('').replace(/\s+/g, '').toLowerCase()
    return hay.indexOf(kw) >= 0
  })
  return sortEvents(list)
}

export function timelineOf(shipId, filters = {}) {
  return listEvents({ ...filters, shipId }).map((e) => ({
    ...e,
    precision: precisionMeta(e.datePrecision),
    typeLabel: typeMeta(e.type).label,
    typeColor: typeMeta(e.type).color,
    statusLabel: statusMeta(e.status).label,
    statusType: statusMeta(e.status).type,
    sourceLabel: sourceMeta(e.source).label,
    versionBadge: `V${e.version}`,
    waitingConfirm: (e.source === 'retro' || !!e.dupReason) && (e.status === 'pending' || e.status === 'returned')
  }))
}

export function eventOf(id) {
  const e = load().events.find((x) => x.id === id)
  if (!e) return null
  const ship = shipById(e.shipId)
  return {
    ...e,
    shipName: ship ? ship.name : '',
    vesselNo: ship ? ship.vesselNo : '',
    typeLabel: typeMeta(e.type).label,
    typeColor: typeMeta(e.type).color,
    statusLabel: statusMeta(e.status).label,
    statusType: statusMeta(e.status).type,
    sourceLabel: sourceMeta(e.source).label,
    precision: precisionMeta(e.datePrecision),
    waitingConfirm: (e.source === 'retro' || !!e.dupReason) && (e.status === 'pending' || e.status === 'returned'),
    canCorrect: e.archived && e.status === 'confirmed' && permissions().review,
    canReview: e.status === 'pending' || e.status === 'correcting' || e.status === 'returned'
  }
}

export function kpis(shipId) {
  const list = listEvents({ shipId })
  return {
    total: list.length,
    archived: list.filter((e) => e.archived).length,
    waiting: list.filter((e) => e.status === 'pending' || e.status === 'returned' || e.status === 'correcting').length,
    biz: list.filter((e) => e.source === 'biz').length,
    retro: list.filter((e) => e.source === 'retro').length
  }
}

export function deviceOptions(shipId) {
  const map = {}
  listEvents({ shipId }).forEach((e) => {
    if (e.deviceId && !map[e.deviceId]) map[e.deviceId] = e.deviceName
  })
  const extra = { 'main-1': '主机 1# ME-01', 'main-2': '主机 2# ME-02', 'aux-1': '发电机组 1# AE-01', 'nav-radar': '雷达 NAV-RAD-02', 'aid-light': '航行灯与信号灯' }
  Object.keys(extra).forEach((k) => { if (!map[k]) map[k] = extra[k] })
  return Object.keys(map).map((k) => ({ id: k, name: map[k] }))
}

function nextEventNo() {
  const data = load()
  data.seq += 1
  return `LC-2026-${String(data.seq).padStart(4, '0')}`
}

// 来源重复检查：同一船舶 + 同一来源文号（或来源记录号）已存在
export function checkDuplicate({ shipId, regNo = '', sourceNo = '' }) {
  const key = String(regNo || sourceNo || '').trim()
  if (!key) return null
  const hit = load().events.find((e) => e.shipId === shipId && (e.regNo === key || e.sourceNo === key))
  if (!hit) return null
  return {
    id: hit.id,
    eventNo: hit.eventNo,
    title: hit.title,
    bizDate: hit.bizDate,
    sourceNo: hit.sourceNo,
    regNo: hit.regNo,
    statusLabel: statusMeta(hit.status).label,
    reason: `来源文号「${key}」已登记在 ${hit.eventNo}（${hit.title}），若确为新事件请在摘要中说明差异，登记后将标记「来源待确认」等待复核。`
  }
}

export function saveDraft(payload) {
  const data = load()
  const no = nextEventNo()
  const event = {
    id: 'lc-' + no.toLowerCase(),
    eventNo: no,
    shipId: payload.shipId,
    deviceId: payload.deviceId || '',
    deviceName: payload.deviceName || '',
    type: payload.type,
    title: payload.title || '',
    bizDate: payload.bizDate,
    dateRange: payload.dateRange || '',
    datePrecision: payload.datePrecision || 'day',
    source: payload.source || 'manual',
    sourceNo: payload.sourceNo || '',
    sourceRecordId: payload.sourceRecordId || '',
    unitName: payload.unitName || unitOf(payload.shipId),
    handler: payload.handler || currentUser().name,
    regNo: payload.regNo || '',
    summary: payload.summary || '',
    summaryNote: payload.summaryNote || '',
    facts: payload.facts || [],
    attachments: payload.attachments || [],
    corrections: [],
    versions: [{ version: 1, at: TODAY_LABEL, by: currentUser().name, note: '登记草稿' }],
    version: 1,
    status: 'draft',
    archived: false,
    relatedBiz: (payload.source || 'manual') === 'biz',
    sourceAccessible: payload.sourceAccessible !== false,
    dupReason: payload.dupReason || ''
  }
  data.events.push(event)
  persist()
  return eventOf(event.id)
}

export function submitEvent(id, { dupReason = '' } = {}) {
  const e = load().events.find((x) => x.id === id)
  if (!e) return null
  e.status = 'pending'
  if (dupReason) e.dupReason = dupReason
  persist()
  return eventOf(id)
}

export function reviewEvent(id, pass, note = '') {
  const e = load().events.find((x) => x.id === id)
  if (!e) return null
  if (pass) {
    e.status = 'confirmed'
    e.versions.push({ version: e.version, at: TODAY_LABEL, by: currentUser().name, note: '复核通过' })
  } else {
    e.status = 'returned'
    e.returnNote = note
    e.returnedAt = TODAY_LABEL
  }
  persist()
  return eventOf(id)
}

export function archiveEvent(id) {
  const e = load().events.find((x) => x.id === id)
  if (!e) return null
  e.archived = true
  if (e.status === 'confirmed') e.versions.push({ version: e.version, at: TODAY_LABEL, by: currentUser().name, note: '确认归档' })
  persist()
  return eventOf(id)
}

// 更正：提交时记录原值与更正值，复核通过后版本 +1，时间轴默认显示最新确认版本
export function requestCorrection(id, changes, reason) {
  const e = load().events.find((x) => x.id === id)
  if (!e) return null
  const fields = changes.filter((c) => String(c.from) !== String(c.to)).map((c) => ({ label: c.label, from: c.from, to: c.to, key: c.key }))
  if (!fields.length) return { error: '没有需要更正的字段' }
  if (!String(reason || '').trim()) return { error: '请填写更正理由' }
  const version = e.version + 1
  e.corrections.push({ at: TODAY_LABEL, by: currentUser().name, reason, fields, version, status: 'pending' })
  e.status = 'correcting'
  persist()
  return eventOf(id)
}

export function approveCorrection(id) {
  const e = load().events.find((x) => x.id === id)
  if (!e) return null
  const rec = [...e.corrections].reverse().find((c) => c.status === 'pending')
  if (!rec) return eventOf(id)
  rec.fields.forEach((f) => {
    if (f.key === 'title') e.title = f.to
    else if (f.key === 'bizDate') e.bizDate = f.to
    else if (f.key === 'regNo') e.regNo = f.to
    else if (f.key === 'summary') e.summary = f.to
    else if (f.key === 'sourceNo') e.sourceNo = f.to
    else if (f.key === 'deviceName') e.deviceName = f.to
    else {
      const fact = (e.facts || []).find((x) => x.label === f.label)
      if (fact) fact.value = f.to
    }
  })
  rec.status = 'applied'
  rec.appliedAt = TODAY_LABEL
  e.version = rec.version
  e.versions.push({ version: rec.version, at: TODAY_LABEL, by: currentUser().name, note: `按更正理由修订：${rec.reason}` })
  e.status = 'confirmed'
  persist()
  return eventOf(id)
}

export function rejectCorrection(id, note = '') {
  const e = load().events.find((x) => x.id === id)
  if (!e) return null
  const rec = [...e.corrections].reverse().find((c) => c.status === 'pending')
  if (rec) {
    rec.status = 'rejected'
    rec.rejectNote = note
    rec.rejectedAt = TODAY_LABEL
  }
  e.status = 'confirmed'
  persist()
  return eventOf(id)
}

export function exportSummary({ shipId = '', from = '', to = '', types = [], withAttachment = true }) {
  const list = listEvents({ shipId, from, to }).filter((e) => !types.length || types.indexOf(e.type) >= 0)
  const att = list.reduce((n, e) => n + (e.attachments || []).length, 0)
  return {
    events: list.length,
    archived: list.filter((e) => e.archived).length,
    attachments: withAttachment ? att : 0,
    shipping: shipId ? (shipById(shipId) || {}).name : '全部船舶',
    types: types.length ? types.map((t) => typeMeta(t).label).join('、') : '全部类别',
    range: from || to ? `${from || '最早'} ~ ${to || '今天'}` : '全部时间',
    fileName: `机务生命周期履历_${(shipById(shipId) || {}).name || '全部船舶'}_${TODAY.replace(/-/g, '')}.xlsx`
  }
}

export function ruleCatalog() {
  return [
    { key: 'source', label: '归集口径', text: '优先使用业务单据原始编号、设备编码与版本号；历史补录保留来源文号并标记精度。' },
    { key: 'precision', label: '时间精度', text: '仅知月份/年份的历史资料按占位日期排序，并在卡片上注明时间精度。' },
    { key: 'version', label: '版本规则', text: '时间轴默认展示最新确认版本，旧版保留可查；更正需对比原值并填写理由。' },
    { key: 'access', label: '原单权限', text: '无权访问原始业务单据时仅显示来源编号，不暴露原单内容。' },
    { key: 'export', label: '导出范围', text: '批量导出前确认船舶、时间、事件类别与附件授权范围，附件按授权范围导出。' }
  ]
}
