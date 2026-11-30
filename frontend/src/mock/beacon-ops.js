import { reactive } from 'vue'
import { NOW, fmtTime, fmtRel, fmtDuration, BEACONS } from './terminals.js'

export { BEACONS }

/**
 * 航标管理 · 预警处置 / 养护作业 / 周边水深 / 航标更换 演示数据层
 *
 * 设计依据：`5.2.1.1.5-5.2.1.1.8-航标预警养护水深更换-页面设计说明.md`
 * 约束：航标预警使用独立的 ALARM_* 字典，与既有航道尺度预警 WARNINGS 无关。
 * 接真实后端时，只需替换本文件导出的数组与操作函数。
 */

const MIN = 60 * 1000
const HOUR = 60 * MIN
const DAY = 24 * HOUR

export const OP_NOW = NOW

export const BEACON_MAP = {}
BEACONS.forEach((b) => {
  BEACON_MAP[b.id] = b
})

export function beaconOf(id) {
  return BEACON_MAP[id] || { id, no: '—', name: '—', coord: '', type: '—', unit: '—' }
}

/** "110.3123, 20.0456" → [110.3123, 20.0456]；缺坐标返回 null */
export function coordOf(id) {
  const b = BEACON_MAP[id]
  if (!b || !b.coord) return null
  const parts = b.coord.split(',').map((s) => Number(s.trim()))
  if (parts.length !== 2 || isNaN(parts[0]) || isNaN(parts[1])) return null
  return parts
}

/* ============ 字典（§2.1） ============ */

const D = (value, label, tone) => ({ value, label, tone })

export const ALARM_LEVEL = [
  D('urgent', '紧急', 'bad'),
  D('high', '严重', 'bad'),
  D('mid', '一般', 'warn'),
  D('low', '提示', 'info')
]

export const ALARM_STATUS = [
  D('toConfirm', '待确认', 'bad'),
  D('toHandle', '待处置', 'warn'),
  D('toReview', '待复核', 'info'),
  D('closed', '已销号', 'ok')
]

export const ALARM_TYPE = [
  '灯灭', '灯质异常', '位置漂移', '移位', '电压过低', '终端离线', '倾斜', '沉没', '碰撞损坏'
]

/** 遥测可直接推断的类型；其余必须由传感器事件 / 现场上报 / 外部接入确认 */
export const ALARM_TYPE_TELEMETRY = ['灯灭', '灯质异常', '位置漂移', '移位', '电压过低', '终端离线']

export const ALARM_SOURCE = [
  '遥测指标', '传感器事件', '现场巡查', '外部接入', '人工上报'
]

export const ALARM_ACTION = [
  '确认异常', '关闭误报', '派单', '提交反馈', '复核通过', '复核退回', '销号'
]

export const WORK_TYPE = [
  '设标', '日常巡检', '清洁保养', '器材更换', '故障维修', '移位调整', '失常恢复', '应急抢修', '撤除'
]

export const WORK_STATUS = [
  D('draft', '草稿', 'mute'),
  D('dispatched', '待执行', 'info'),
  D('executing', '执行中', 'warn'),
  D('toAccept', '待验收', 'info'),
  D('archived', '已归档', 'ok'),
  D('voided', '已作废', 'mute')
]

export const WORK_SOURCE = ['主动发起', '预警派单', '巡查转单', '计划任务', '更换作业']

export const UPLOAD_STATUS = [
  D('uploading', '上传中', 'info'),
  D('uploaded', '已上传', 'ok'),
  D('failed', '上传失败', 'bad'),
  D('deleted', '已删除', 'mute')
]

export const REPLACE_STATUS = [
  D('draft', '草稿', 'mute'),
  D('pendingApprove', '待审批', 'warn'),
  D('approved', '已审批', 'info'),
  D('dispatched', '已派工', 'info'),
  D('issuing', '领用中', 'warn'),
  D('executing', '执行中', 'warn'),
  D('toAccept', '待验收', 'info'),
  D('archived', '已归档', 'ok'),
  D('returned', '已退回', 'bad')
]

export const REPLACE_KIND = [
  D('keepIdentity', '业务身份延续', 'info'),
  D('replaceBody', '实体器材更换', 'info'),
  D('newCode', '正式编码新设', 'warn')
]

export const ISSUE_STATUS = [
  D('notIssued', '未领用', 'mute'),
  D('partial', '部分领用', 'warn'),
  D('issued', '已领用', 'ok')
]

export const SYNC_STATUS = [
  D('synced', '已同步', 'ok'),
  D('pending', '待同步', 'warn'),
  D('failed', '同步失败', 'bad')
]

export const EVIDENCE_TYPE = [
  D('measured', '实测', 'ok'),
  D('derived', '推算', 'info'),
  D('model', '模型成果', 'warn')
]

export const COMPARABILITY = [
  D('comparable', '可比', 'ok'),
  D('partial', '部分可比', 'warn'),
  D('incomparable', '不可比', 'bad')
]

export const SURVEY_QUALITY = [
  D('pass', '合格', 'ok'),
  D('pending', '待确认', 'warn'),
  D('fail', '不合格', 'bad')
]

export const FAULT_REASONS = ['传感器故障', '数据异常', '规则误配', '现场核实无异常', '其他']
export const REPLACE_REASONS = ['损坏', '老化', '移位', '升级', '其他']
export const STOP_WORK_REASONS = ['任务取消', '重复派单', '天气原因', '其他']
export const UNITS = ['海口航道养护中心', '洋浦航道养护中心', '东方航道养护中心', '三亚航道养护中心', '文昌航道养护中心', '琼海航道养护中心']
export const VESSELS = ['琼航标01', '琼航标02', '海巡1163', '琼航测05']
export const CREW = ['陈海', '王胜', '李昌', '周文', '吴志强', '黄海涛', '林明文', '郑国平']

const DICTS = {
  ALARM_LEVEL,
  ALARM_STATUS,
  WORK_STATUS,
  UPLOAD_STATUS,
  REPLACE_STATUS,
  REPLACE_KIND,
  ISSUE_STATUS,
  SYNC_STATUS,
  EVIDENCE_TYPE,
  COMPARABILITY,
  SURVEY_QUALITY,
  ALARM_TYPE: ALARM_TYPE.map((t) => D(t, t, 'info')),
  ALARM_SOURCE: ALARM_SOURCE.map((t) => D(t, t, 'info')),
  WORK_TYPE: WORK_TYPE.map((t) => D(t, t, 'info')),
  WORK_SOURCE: WORK_SOURCE.map((t) => D(t, t, 'info'))
}

export function dLabel(kind, v) {
  const list = DICTS[kind] || []
  const it = list.find((x) => x.value === v)
  return it ? it.label : v || '—'
}

export function dTone(kind, v) {
  const list = DICTS[kind] || []
  const it = list.find((x) => x.value === v)
  return it ? it.tone : 'mute'
}

export function dTag(tone) {
  if (tone === 'ok') return 'success'
  if (tone === 'warn') return 'warning'
  if (tone === 'bad') return 'danger'
  return 'info'
}

/* ============ 角色与权限（§2.3 / §17） ============ */

export const BEACON_ROLES = [
  { value: 'admin', label: '管理员' },
  { value: 'dept', label: '航道航标科' },
  { value: 'duty', label: '值守' },
  { value: 'maint', label: '养护人员' },
  { value: 'review', label: '复核人员' },
  { value: 'tech', label: '技术复核' },
  { value: 'material', label: '物资岗' },
  { value: 'device', label: '设备运维' },
  { value: 'data', label: '数据运维' }
]

const ROLE_PERMS = {
  // 演示账号 admin 视为系统管理员，拥有全部权限（权限由登录账号决定，不再提供页内角色切换）
  admin: ['confirm', 'falseAlarm', 'dispatch', 'feedback', 'review', 'stats', 'orderCreate', 'orderAccept', 'depth', 'relocation', 'transferApply', 'transferConfirm', 'replaceApply', 'replaceApprove', 'replaceAccept', 'issue', 'sync', 'deviceVerify', 'intake'],
  dept: ['confirm', 'falseAlarm', 'dispatch', 'feedback', 'review', 'stats', 'orderCreate', 'orderAccept', 'depth', 'relocation', 'transferApply', 'transferConfirm', 'replaceApply', 'replaceApprove', 'replaceAccept', 'issue', 'sync'],
  duty: ['confirm', 'falseAlarm', 'stats', 'depth'],
  maint: ['feedback', 'orderCreate', 'depth', 'replaceApply'],
  review: ['review', 'stats', 'orderAccept', 'replaceAccept'],
  tech: ['stats', 'depth', 'relocation', 'transferApply'],
  material: ['issue'],
  device: ['stats', 'depth', 'deviceVerify', 'sync'],
  data: ['intake']
}

const store = typeof localStorage === 'undefined' ? null : localStorage
/** 权限角色由登录账号决定：当前演示环境只有 admin 账号，固定为管理员角色。 */
const roleRef = reactive({ value: 'admin' })

export function useBeaconRole() {
  const setRole = (v) => {
    roleRef.value = v
  }
  const label = () => (BEACON_ROLES.find((r) => r.value === roleRef.value) || BEACON_ROLES[0]).label
  const can = (perm) => (ROLE_PERMS[roleRef.value] || []).indexOf(perm) >= 0
  return { role: roleRef, roleLabel: label, setRole, can }
}

/* ============ 预警事件（§3.1） ============ */

let evNo = 0

function makeEvidence(list) {
  return list.map((e) => ({
    at: fmtTime(e[0]),
    metric: e[1],
    value: e[2],
    unit: e[3] || '',
    quality: e[4] || 'normal',
    note: e[5] || ''
  }))
}

function makeTimeline(list) {
  return list.map((t) => ({ at: t[0], actor: t[1], action: t[2], note: t[3] || '', attachments: t[4] || [] }))
}

function event(o) {
  evNo += 1
  const b = beaconOf(o.beaconId)
  const c = coordOf(o.beaconId)
  return {
    id: o.id,
    beaconId: o.beaconId,
    beaconNo: b.no,
    beaconName: b.name,
    type: o.type,
    typeName: o.type,
    level: o.level,
    status: o.status,
    firstAt: o.firstAt,
    lastAt: o.lastAt,
    count: o.count || 1,
    merged: (o.count || 1) > 1,
    judgment: o.judgment,
    ruleId: o.ruleId || '',
    ruleName: o.ruleName || '',
    ruleVersion: o.ruleVersion || '',
    ruleCondition: o.ruleCondition || '',
    ruleDuration: o.ruleDuration || '',
    ruleOwner: o.ruleOwner || '',
    ruleConfirmed: o.ruleConfirmed !== false,
    lng: c ? c[0] : null,
    lat: c ? c[1] : null,
    impact: o.impact || '',
    impactRadius: o.impactRadius || 0,
    source: o.source,
    sourceLabel: o.sourceLabel || '',
    external: o.source === '外部接入',
    readOnly: !!o.readOnly,
    evidence: makeEvidence(o.evidence || []),
    missingNote: o.missingNote || '',
    timeline: makeTimeline(o.timeline || []),
    deliveries: (o.deliveries || []).map((d) => ({ channel: d[0], target: d[1], at: d[2], status: d[3], failReason: d[4] || '' })),
    orderId: o.orderId || '',
    recoveredAt: o.recoveredAt || '',
    recoveryMinutes: o.recoveryMinutes || 0,
    closedAt: o.closedAt || '',
    falseAlarm: o.falseAlarm || null,
    review: o.review || null,
    unit: o.unit || b.unit,
    handler: o.handler || ''
  }
}

export const BEACON_EVENTS = reactive([
  /* —— 待确认：持续合并（count≥3）—— */
  event({
    id: 'ALM-20261128-001', beaconId: 'JZ-016', type: '电压过低', level: 'high', status: 'toConfirm',
    firstAt: fmtTime(NOW - 13 * HOUR), lastAt: fmtTime(NOW - 35 * MIN), count: 4,
    judgment: '供电电压连续 3 个上报周期低于 11.5 V，判定为电压过低，影响持续照明能力。',
    ruleId: 'RL-V-01', ruleName: '供电电压过低', ruleVersion: 'v1.2', ruleCondition: '电压 < 11.5 V', ruleDuration: '连续 3 个周期', ruleOwner: '技术管理 · 何工',
    impact: '以航标为圆心 300 m 范围，涉及博鳌港区进港航道南侧',
    impactRadius: 300, source: '遥测指标', unit: '文昌航道养护中心',
    evidence: [
      [NOW - 35 * MIN, '电压', 11.2, 'V', 'normal', '低于阈值 0.3 V'],
      [NOW - 45 * MIN, '电压', 11.4, 'V', 'normal', ''],
      [NOW - 55 * MIN, '电压', 11.3, 'V', 'stale', '延迟上报'],
      [NOW - 12 * HOUR, '电压', 11.4, 'V', 'normal', '首次触发'],
      [NOW - 13 * HOUR, '电压', 11.6, 'V', 'normal', '触发前基线']
    ],
    missingNote: '12:20–12:50 终端重启，缺测 3 个周期，恢复后电压持续走低。',
    timeline: [
      [fmtTime(NOW - 13 * HOUR), '系统', '识别', '遥测规则 RL-V-01 触发，生成预警事件'],
      [fmtTime(NOW - 13 * HOUR), '系统', '通知', '短信已发送至文昌航道养护中心值班手机']
    ],
    deliveries: [
      ['短信', '文昌航道养护中心 值班手机 138****6612', fmtTime(NOW - 13 * HOUR), 'sent'],
      ['平台消息', '文昌航道养护中心', fmtTime(NOW - 12 * HOUR), 'failed', '短信网关超时（E-1042），消息未送达']
    ]
  }),
  event({
    id: 'ALM-20261128-002', beaconId: 'JZ-008', type: '位置漂移', level: 'mid', status: 'toConfirm',
    firstAt: fmtTime(NOW - 9 * HOUR), lastAt: fmtTime(NOW - 42 * MIN), count: 3,
    judgment: '定位漂移量连续 3 个周期超过 30 m，最大 46.8 m，判定为位置漂移。',
    ruleId: 'RL-D-01', ruleName: '位置漂移超限', ruleVersion: 'v1.3', ruleCondition: '漂移 > 30 m', ruleDuration: '连续 3 个周期', ruleOwner: '技术管理 · 何工',
    impact: '漂移方向东北，半径 80 m', impactRadius: 80, source: '遥测指标', unit: '洋浦航道养护中心',
    evidence: [
      [NOW - 42 * MIN, '漂移', 46.8, 'm', 'normal', '较设标点偏东北'],
      [NOW - 5 * HOUR, '漂移', 38.2, 'm', 'normal', ''],
      [NOW - 9 * HOUR, '漂移', 31.5, 'm', 'normal', '首次触发']
    ],
    timeline: [[fmtTime(NOW - 9 * HOUR), '系统', '识别', '漂移规则触发，生成预警事件']],
    deliveries: [['平台消息', '洋浦航道养护中心', fmtTime(NOW - 9 * HOUR), 'sent']]
  }),
  event({
    id: 'ALM-20261128-003', beaconId: 'JZ-011', type: '灯灭', level: 'urgent', status: 'toConfirm',
    firstAt: fmtTime(NOW - 26 * HOUR), lastAt: fmtTime(NOW - 20 * MIN), count: 5,
    judgment: '灯器电流连续 5 个周期为 0，判定灯灭；该规则尚未完成技术确认。',
    ruleId: 'RL-L-01', ruleName: '灯器电流为零', ruleVersion: 'v0.9', ruleCondition: '电流 = 0', ruleDuration: '连续 2 个周期', ruleOwner: '待确认',
    ruleConfirmed: false,
    impact: '八所港航道入口，半径 500 m', impactRadius: 500, source: '遥测指标', unit: '东方航道养护中心',
    evidence: [
      [NOW - 20 * MIN, '灯器电流', 0, 'A', 'normal', ''],
      [NOW - 2 * HOUR, '灯器电流', 0, 'A', 'normal', ''],
      [NOW - 26 * HOUR, '灯器电流', 0, 'A', 'normal', '首次触发']
    ],
    missingNote: '近 24 小时有 3 段时间戳缺失（终端重启/换网），已在证据表中标记，未做插值。',
    timeline: [[fmtTime(NOW - 26 * HOUR), '系统', '识别', '灯灭规则（未确认版本）触发，事件仅供人工核查']],
    deliveries: [['短信', '东方航道养护中心 值班手机 139****2231', fmtTime(NOW - 26 * HOUR), 'sent']]
  }),
  /* —— 待确认：单次触发 —— */
  event({
    id: 'ALM-20261127-020', beaconId: 'JZ-003', type: '灯质异常', level: 'mid', status: 'toConfirm',
    firstAt: fmtTime(NOW - 30 * HOUR), lastAt: fmtTime(NOW - 30 * HOUR), count: 1,
    judgment: '灯质实测闪光周期 6 s，标称 4 s，偏差超过规则容差。',
    ruleId: 'RL-L-02', ruleName: '灯质周期偏差', ruleVersion: 'v1.1', ruleCondition: '周期偏差 > 20%', ruleDuration: '连续 2 个周期', ruleOwner: '技术管理 · 何工',
    impact: '新海港航道北侧，半径 400 m', impactRadius: 400, source: '遥测指标', unit: '海口航道养护中心',
    evidence: [[NOW - 30 * HOUR, '灯质周期', 6, 's', 'normal', '标称 4 s']],
    timeline: [[fmtTime(NOW - 30 * HOUR), '系统', '识别', '灯质规则触发']],
    deliveries: [['平台消息', '海口航道养护中心', fmtTime(NOW - 30 * HOUR), 'sent']]
  }),
  event({
    id: 'ALM-20261128-004', beaconId: 'JZ-015', type: '沉没', level: 'urgent', status: 'toConfirm',
    firstAt: fmtTime(NOW - 4 * HOUR), lastAt: fmtTime(NOW - 4 * HOUR), count: 1,
    judgment: '外部接入事件：南保平台上报「浮标沉没」，证据由外部系统提供，本地只读。',
    source: '外部接入', sourceLabel: '南保接入 · 同步于 2026-11-28 11:05', unit: '文昌航道养护中心',
    impact: '清澜港航道口门，半径 300 m', impactRadius: 300, readOnly: true,
    evidence: [
      [NOW - 4 * HOUR, '外部事件', 0, '', 'normal', '南保平台事件编号 NB-2026-2211'],
      [NOW - 4 * HOUR, '浮标状态', 0, '', 'normal', '沉没（外部判定）']
    ],
    timeline: [[fmtTime(NOW - 4 * HOUR), '南保平台', '外部接入', '事件同步至本系统，证据只读']],
    deliveries: [['平台消息', '文昌航道养护中心', fmtTime(NOW - 4 * HOUR), 'sent']]
  }),
  /* —— 待处置 —— */
  event({
    id: 'ALM-20261127-011', beaconId: 'JZ-005', type: '终端离线', level: 'high', status: 'toHandle',
    firstAt: fmtTime(NOW - 34 * HOUR), lastAt: fmtTime(NOW - 3 * HOUR), count: 6,
    judgment: '超过 3 倍上报间隔未收到数据，判定终端离线。',
    ruleId: 'RL-T-01', ruleName: '终端数据中断', ruleVersion: 'v1.1', ruleCondition: 'Δ > 3 × 上报间隔', ruleDuration: '即时', ruleOwner: '技术管理 · 何工',
    impact: '马村港区航道，半径 300 m', impactRadius: 300, source: '遥测指标', unit: '海口航道养护中心',
    orderId: 'WO-20261127-01',
    evidence: [
      [NOW - 3 * HOUR, '上报间隔', 5400, 's', 'stale', '超过 3 倍阈值（300 s）'],
      [NOW - 34 * HOUR, '上报间隔', 3600, 's', 'stale', '首次触发']
    ],
    timeline: [
      [fmtTime(NOW - 34 * HOUR), '系统', '识别', '终端离线规则触发'],
      [fmtTime(NOW - 32 * HOUR), '值守 · 王敏', '确认异常', '已电话核实终端失联，确认异常'],
      [fmtTime(NOW - 31 * HOUR), '航道航标科 · 陈科', '派单', '派发工单 WO-20261127-01，责任单位海口航道养护中心']
    ],
    deliveries: [['短信', '海口航道养护中心 值班手机 137****9021', fmtTime(NOW - 34 * HOUR), 'sent']]
  }),
  event({
    id: 'ALM-20261127-014', beaconId: 'JZ-013', type: '移位', level: 'mid', status: 'toHandle',
    firstAt: fmtTime(NOW - 28 * HOUR), lastAt: fmtTime(NOW - 28 * HOUR), count: 1,
    judgment: '现场巡查发现标位偏离设标点约 65 m，已拍照留证。',
    source: '现场巡查', unit: '三亚航道养护中心',
    impact: '三亚湾口门航道，半径 120 m', impactRadius: 120,
    evidence: [
      [NOW - 28 * HOUR, '现场核查', 65, 'm', 'normal', '巡查照片 SX-20261127-04'],
      [NOW - 28 * HOUR, '漂移', 62.4, 'm', 'backfill', '事后补传定位记录']
    ],
    timeline: [
      [fmtTime(NOW - 28 * HOUR), '养护人员 · 周文', '人工上报', '巡查发现标位偏移，提交现场照片'],
      [fmtTime(NOW - 27 * HOUR), '值守 · 王敏', '确认异常', '影像与坐标核对一致，确认异常']
    ],
    deliveries: [['平台消息', '三亚航道养护中心', fmtTime(NOW - 28 * HOUR), 'sent']]
  }),
  /* —— 待复核 —— */
  event({
    id: 'ALM-20261126-008', beaconId: 'JZ-009', type: '倾斜', level: 'high', status: 'toReview',
    firstAt: fmtTime(NOW - 2 * DAY), lastAt: fmtTime(NOW - 26 * HOUR), count: 3,
    judgment: '姿态传感器倾角连续超过 15°，判定倾斜，需现场复核。',
    source: '传感器事件', unit: '洋浦航道养护中心',
    orderId: 'WO-20261126-02',
    impact: '白马井港池，半径 200 m', impactRadius: 200,
    evidence: [
      [NOW - 26 * HOUR, '倾角', 21.4, '°', 'normal', '阈值为 15°'],
      [NOW - 40 * HOUR, '倾角', 18.2, '°', 'normal', ''],
      [NOW - 2 * DAY, '倾角', 16.1, '°', 'normal', '首次触发']
    ],
    timeline: [
      [fmtTime(NOW - 2 * DAY), '传感器', '外部接入', '姿态传感器上报倾角超限'],
      [fmtTime(NOW - 46 * HOUR), '值守 · 王敏', '确认异常', '确认倾斜异常，转技术复核'],
      [fmtTime(NOW - 44 * HOUR), '航道航标科 · 陈科', '派单', '派发工单 WO-20261126-02'],
      [fmtTime(NOW - 28 * HOUR), '养护人员 · 吴志强', '提交反馈', '现场确认浮标倾斜约 20°，已临时加固并申请更换']
    ],
    deliveries: [['短信', '洋浦航道养护中心 值班手机 135****4478', fmtTime(NOW - 2 * DAY), 'sent']]
  }),
  event({
    id: 'ALM-20261126-003', beaconId: 'JZ-002', type: '灯质异常', level: 'mid', status: 'toReview',
    firstAt: fmtTime(NOW - 3 * DAY), lastAt: fmtTime(NOW - 30 * HOUR), count: 2,
    judgment: '灯质实测为「单闪·红」，档案为「单闪·白」，光色与档案不符。',
    ruleId: 'RL-L-02', ruleName: '灯质周期偏差', ruleVersion: 'v1.1', ruleCondition: '灯质与档案不符', ruleDuration: '连续 2 个周期', ruleOwner: '技术管理 · 何工',
    source: '遥测指标', unit: '海口航道养护中心',
    orderId: 'WO-20261126-03',
    impact: '秀英港航道东侧，半径 400 m', impactRadius: 400,
    evidence: [
      [NOW - 30 * HOUR, '灯质灯色', 0, '', 'normal', '实测单闪·红，档案单闪·白'],
      [NOW - 3 * DAY, '灯质灯色', 0, '', 'normal', '首次触发']
    ],
    timeline: [
      [fmtTime(NOW - 3 * DAY), '系统', '识别', '灯质规则触发'],
      [fmtTime(NOW - 3 * DAY), '值守 · 王敏', '确认异常', '与档案核对不一致，确认异常'],
      [fmtTime(NOW - 2 * DAY), '航道航标科 · 陈科', '派单', '派发工单 WO-20261126-03'],
      [fmtTime(NOW - 31 * HOUR), '养护人员 · 李昌', '提交反馈', '更换灯器为白色闪光，已拍照上传']
    ],
    deliveries: [['平台消息', '海口航道养护中心', fmtTime(NOW - 3 * DAY), 'sent']]
  }),
  /* —— 已销号 —— */
  event({
    id: 'ALM-20261125-006', beaconId: 'JZ-014', type: '碰撞损坏', level: 'urgent', status: 'closed',
    firstAt: fmtTime(NOW - 4 * DAY), lastAt: fmtTime(NOW - 4 * DAY + 2 * HOUR), count: 1,
    judgment: '现场巡查发现标体被碰撞变形，灯器损坏。',
    source: '现场巡查', unit: '三亚航道养护中心', orderId: 'WO-20261125-01',
    recoveredAt: fmtTime(NOW - 4 * DAY + 26 * HOUR), recoveryMinutes: 26 * 60 + 18, closedAt: fmtTime(NOW - 4 * DAY + 30 * HOUR),
    impact: '崖州湾航道北侧，半径 150 m', impactRadius: 150,
    evidence: [
      [NOW - 4 * DAY, '现场核查', 0, '', 'normal', '照片 SX-20261125-02，标体变形'],
      [NOW - 4 * DAY, '灯器状态', 0, '', 'normal', '灯器不亮']
    ],
    timeline: [
      [fmtTime(NOW - 4 * DAY), '养护人员 · 周文', '人工上报', '巡查发现碰撞损坏'],
      [fmtTime(NOW - 4 * DAY + HOUR), '值守 · 王敏', '确认异常', '确认异常'],
      [fmtTime(NOW - 4 * DAY + 2 * HOUR), '航道航标科 · 陈科', '派单', '派发抢修工单 WO-20261125-01'],
      [fmtTime(NOW - 4 * DAY + 8 * HOUR), '养护人员 · 吴志强', '提交反馈', '已更换灯器并校正标位'],
      [fmtTime(NOW - 4 * DAY + 26 * HOUR), '系统', '恢复', '遥测恢复，记录恢复时间'],
      [fmtTime(NOW - 4 * DAY + 30 * HOUR), '复核人员 · 林明文', '复核通过', '复核通过并销号']
    ],
    deliveries: [['短信', '三亚航道养护中心 值班手机 136****7788', fmtTime(NOW - 4 * DAY), 'sent']]
  }),
  event({
    id: 'ALM-20261125-002', beaconId: 'JZ-001', type: '电压过低', level: 'high', status: 'closed',
    firstAt: fmtTime(NOW - 3 * DAY - 6 * HOUR), lastAt: fmtTime(NOW - 3 * DAY), count: 3,
    judgment: '供电电压低于 11.5 V 连续 3 个周期。',
    ruleId: 'RL-V-01', ruleName: '供电电压过低', ruleVersion: 'v1.2', ruleCondition: '电压 < 11.5 V', ruleDuration: '连续 3 个周期', ruleOwner: '技术管理 · 何工',
    source: '遥测指标', unit: '海口航道养护中心', orderId: 'WO-20261125-02',
    recoveredAt: fmtTime(NOW - 3 * DAY + 5 * HOUR), recoveryMinutes: 5 * 60 + 12, closedAt: fmtTime(NOW - 3 * DAY + 7 * HOUR),
    impact: '海口湾口门，半径 300 m', impactRadius: 300,
    evidence: [
      [NOW - 3 * DAY, '电压', 11.4, 'V', 'normal', ''],
      [NOW - 3 * DAY - 6 * HOUR, '电压', 11.3, 'V', 'normal', '首次触发']
    ],
    timeline: [
      [fmtTime(NOW - 3 * DAY - 6 * HOUR), '系统', '识别', '电压规则触发'],
      [fmtTime(NOW - 3 * DAY - 5 * HOUR), '值守 · 王敏', '确认异常', '确认电压异常'],
      [fmtTime(NOW - 3 * DAY - 4 * HOUR), '航道航标科 · 陈科', '派单', '派发工单 WO-20261125-02'],
      [fmtTime(NOW - 3 * DAY + 4 * HOUR), '养护人员 · 陈海', '提交反馈', '更换蓄电池并复测'],
      [fmtTime(NOW - 3 * DAY + 5 * HOUR), '系统', '恢复', '电压恢复至 12.6 V'],
      [fmtTime(NOW - 3 * DAY + 7 * HOUR), '复核人员 · 林明文', '复核通过', '复核通过并销号']
    ],
    deliveries: [['短信', '海口航道养护中心 值班手机 137****9021', fmtTime(NOW - 3 * DAY - 6 * HOUR), 'sent']]
  }),
  event({
    id: 'ALM-20261124-009', beaconId: 'JZ-012', type: '终端离线', level: 'mid', status: 'closed',
    firstAt: fmtTime(NOW - 5 * DAY), lastAt: fmtTime(NOW - 5 * DAY), count: 2,
    judgment: '上报间隔超过 3 倍阈值，判定终端离线。',
    ruleId: 'RL-T-01', ruleName: '终端数据中断', ruleVersion: 'v1.1', ruleCondition: 'Δ > 3 × 上报间隔', ruleDuration: '即时', ruleOwner: '技术管理 · 何工',
    source: '遥测指标', unit: '东方航道养护中心', orderId: 'WO-20261124-03',
    recoveredAt: fmtTime(NOW - 5 * DAY + 9 * HOUR), recoveryMinutes: 9 * 60 + 40, closedAt: fmtTime(NOW - 5 * DAY + 11 * HOUR),
    impact: '莺歌海海域，半径 300 m', impactRadius: 300,
    evidence: [[NOW - 5 * DAY, '上报间隔', 12600, 's', 'stale', '超过 3 倍阈值']],
    timeline: [
      [fmtTime(NOW - 5 * DAY), '系统', '识别', '终端离线规则触发'],
      [fmtTime(NOW - 4 * DAY - 22 * HOUR), '养护人员 · 吴志强', '提交反馈', '更换 SIM 卡并重启终端'],
      [fmtTime(NOW - 5 * DAY + 9 * HOUR), '系统', '恢复', '恢复上报'],
      [fmtTime(NOW - 5 * DAY + 11 * HOUR), '复核人员 · 林明文', '复核通过', '复核通过并销号']
    ],
    deliveries: [['平台消息', '东方航道养护中心', fmtTime(NOW - 5 * DAY), 'sent']]
  }),
  event({
    id: 'ALM-20261124-004', beaconId: 'JZ-007', type: '位置漂移', level: 'low', status: 'closed',
    firstAt: fmtTime(NOW - 6 * DAY), lastAt: fmtTime(NOW - 6 * DAY), count: 3,
    judgment: '漂移量短时超过阈值，经核实为定位模块跳点，关闭为误报。',
    ruleId: 'RL-D-01', ruleName: '位置漂移超限', ruleVersion: 'v1.3', ruleCondition: '漂移 > 30 m', ruleDuration: '连续 3 个周期', ruleOwner: '技术管理 · 何工',
    source: '遥测指标', unit: '海口航道养护中心',
    closedAt: fmtTime(NOW - 6 * DAY + 3 * HOUR),
    falseAlarm: { reason: '规则误配', note: '定位模块跳点，规则阈值未考虑近岸多路径效应', operator: '航道航标科 · 陈科', at: fmtTime(NOW - 6 * DAY + 3 * HOUR) },
    impact: '临高角灯塔附近，半径 80 m', impactRadius: 80,
    evidence: [[NOW - 6 * DAY, '漂移', 41.2, 'm', 'normal', '单点跳变']],
    timeline: [
      [fmtTime(NOW - 6 * DAY), '系统', '识别', '漂移规则触发'],
      [fmtTime(NOW - 6 * DAY + 2 * HOUR), '航道航标科 · 陈科', '关闭误报', '定位模块跳点，非真实漂移']
    ],
    deliveries: [['平台消息', '海口航道养护中心', fmtTime(NOW - 6 * DAY), 'sent']]
  }),
  event({
    id: 'ALM-20261123-001', beaconId: 'JZ-010', type: '灯灭', level: 'low', status: 'closed',
    firstAt: fmtTime(NOW - 8 * DAY), lastAt: fmtTime(NOW - 8 * DAY), count: 1,
    judgment: '灯器电流为零，持续 2 个周期后恢复。',
    ruleId: 'RL-L-01', ruleName: '灯器电流为零', ruleVersion: 'v0.9', ruleCondition: '电流 = 0', ruleDuration: '连续 2 个周期', ruleOwner: '待确认',
    ruleConfirmed: false,
    source: '遥测指标', unit: '东方航道养护中心', orderId: 'WO-20261123-01',
    recoveredAt: fmtTime(NOW - 8 * DAY + 4 * HOUR), recoveryMinutes: 4 * 60, closedAt: fmtTime(NOW - 8 * DAY + 6 * HOUR),
    impact: '昌化江口，半径 400 m', impactRadius: 400,
    evidence: [[NOW - 8 * DAY, '灯器电流', 0, 'A', 'normal', '']],
    timeline: [
      [fmtTime(NOW - 8 * DAY), '系统', '识别', '灯灭规则（未确认）触发'],
      [fmtTime(NOW - 8 * DAY + 4 * HOUR), '系统', '恢复', '电流恢复至 0.8 A'],
      [fmtTime(NOW - 8 * DAY + 6 * HOUR), '复核人员 · 林明文', '复核通过', '复核通过并销号']
    ],
    deliveries: [['平台消息', '东方航道养护中心', fmtTime(NOW - 8 * DAY), 'sent']]
  }),
  event({
    id: 'ALM-20261122-005', beaconId: 'JZ-006', type: '移位', level: 'mid', status: 'closed',
    firstAt: fmtTime(NOW - 10 * DAY), lastAt: fmtTime(NOW - 10 * DAY), count: 2,
    judgment: '浮标漂移出标位，现场复位。',
    source: '传感器事件', unit: '海口航道养护中心', orderId: 'WO-20261122-02',
    recoveredAt: fmtTime(NOW - 10 * DAY + 12 * HOUR), recoveryMinutes: 12 * 60, closedAt: fmtTime(NOW - 10 * DAY + 14 * HOUR),
    impact: '盈滨半岛西侧，半径 120 m', impactRadius: 120,
    evidence: [[NOW - 10 * DAY, '漂移', 88.5, 'm', 'normal', '']],
    timeline: [
      [fmtTime(NOW - 10 * DAY), '传感器', '外部接入', '锚链传感器触发漂移事件'],
      [fmtTime(NOW - 10 * DAY + 12 * HOUR), '系统', '恢复', '标位复位后漂移归零'],
      [fmtTime(NOW - 10 * DAY + 14 * HOUR), '复核人员 · 林明文', '复核通过', '复核通过并销号']
    ],
    deliveries: [['短信', '海口航道养护中心 值班手机 137****9021', fmtTime(NOW - 10 * DAY), 'sent']]
  }),
  /* —— 由终端遥测判定生成、对应状态详情页异常时段 —— */
  event({
    id: 'ALM-20261128-007', beaconId: 'JZ-001', type: '电压过低', level: 'high', status: 'toHandle',
    firstAt: fmtTime(NOW - 13 * HOUR), lastAt: fmtTime(NOW - 10.5 * HOUR), count: 3,
    judgment: '供电电压连续 3 个上报周期低于 11.5 V，判定为电压过低。',
    ruleId: 'RL-V-01', ruleName: '供电电压下限', ruleVersion: 'v1.2', ruleCondition: '电压 < 11.5 V', ruleDuration: '连续 3 个周期', ruleOwner: '技术管理 · 林工',
    impact: '以航标为圆心 300 m 范围，海口湾进港航道北侧', impactRadius: 300,
    source: '遥测指标', unit: '海口航道养护中心',
    evidence: [
      [NOW - 10.5 * HOUR, '电压', 11.1, 'V', 'normal', '最低值'],
      [NOW - 11 * HOUR, '电压', 11.3, 'V', 'normal', ''],
      [NOW - 12 * HOUR, '电压', 11.4, 'V', 'normal', ''],
      [NOW - 13 * HOUR, '电压', 11.6, 'V', 'normal', '触发前基线']
    ],
    timeline: [
      [fmtTime(NOW - 13 * HOUR), '系统', '识别', '遥测规则 RL-V-01 触发，生成预警事件'],
      [fmtTime(NOW - 10.5 * HOUR), '系统', '恢复', '电压回升至 11.9 V，异常时段结束']
    ],
    deliveries: [['平台消息', '海口航道养护中心', fmtTime(NOW - 13 * HOUR), 'sent']]
  }),
  event({
    id: 'ALM-20261127-009', beaconId: 'JZ-003', type: '位置漂移', level: 'mid', status: 'toHandle',
    firstAt: fmtTime(NOW - 20 * HOUR), lastAt: fmtTime(NOW - 18 * HOUR), count: 3,
    judgment: '定位漂移量连续 3 个周期超过 30 m，最大 41.2 m，判定为位置漂移。',
    ruleId: 'RL-D-01', ruleName: '位置漂移上限', ruleVersion: 'v1.3', ruleCondition: '漂移 > 30 m', ruleDuration: '连续 3 个周期', ruleOwner: '技术管理 · 林工',
    impact: '漂移方向东南，半径 60 m', impactRadius: 60,
    source: '遥测指标', unit: '海口航道养护中心',
    evidence: [
      [NOW - 18 * HOUR, '漂移', 41.2, 'm', 'normal', ''],
      [NOW - 19 * HOUR, '漂移', 35.7, 'm', 'normal', ''],
      [NOW - 20 * HOUR, '漂移', 31.4, 'm', 'normal', '首次触发']
    ],
    timeline: [
      [fmtTime(NOW - 20 * HOUR), '系统', '识别', '漂移规则 RL-D-01 触发，生成预警事件'],
      [fmtTime(NOW - 18 * HOUR), '系统', '恢复', '漂移回落至 8.6 m，异常时段结束']
    ],
    deliveries: [['平台消息', '海口航道养护中心', fmtTime(NOW - 20 * HOUR), 'sent']]
  }),
  event({
    id: 'ALM-20261127-021', beaconId: 'JZ-007', type: '终端离线', level: 'high', status: 'toHandle',
    firstAt: fmtTime(NOW - 4 * HOUR), lastAt: fmtTime(NOW - 2 * HOUR), count: 4,
    judgment: '终端连续 4 个上报周期未送达，信号强度低于 -100 dBm，判定离线。',
    ruleId: 'RL-S-01', ruleName: '信号强度下限', ruleVersion: 'v1.0', ruleCondition: '信号 < -100 dBm', ruleDuration: '连续 5 个周期', ruleOwner: '技术管理 · 林工',
    impact: '临高角1号标通信中断，灯器状态不可远程确认', impactRadius: 0,
    source: '遥测指标', unit: '海口航道养护中心',
    evidence: [
      [NOW - 2 * HOUR, '信号', -104, 'dBm', 'normal', ''],
      [NOW - 3 * HOUR, '信号', -103, 'dBm', 'backfill', '延迟上报'],
      [NOW - 4 * HOUR, '信号', -101, 'dBm', 'normal', '首次触发']
    ],
    timeline: [
      [fmtTime(NOW - 4 * HOUR), '系统', '识别', '信号强度规则 RL-S-01 触发，生成预警事件'],
      [fmtTime(NOW - 2 * HOUR), '系统', '恢复', '信号恢复至 -78 dBm，恢复上报']
    ],
    deliveries: [['平台消息', '海口航道养护中心', fmtTime(NOW - 4 * HOUR), 'sent']]
  }),
  event({
    id: 'ALM-20261128-012', beaconId: 'JZ-005', type: '上报间隔超时', level: 'mid', status: 'toConfirm',
    firstAt: fmtTime(NOW - 6 * HOUR), lastAt: fmtTime(NOW - 4 * HOUR), count: 3,
    judgment: '上报间隔达到设定值 3 倍（900 s），连续 3 个周期超时。',
    ruleId: 'RL-I-01', ruleName: '上报间隔超时', ruleVersion: 'v1.1', ruleCondition: '间隔 > 2 倍设定值', ruleDuration: '连续 2 个周期', ruleOwner: '技术管理 · 林工（待业务确认）',
    ruleConfirmed: false,
    impact: '马村1号标上报节奏异常，状态判定暂不可用', impactRadius: 0,
    source: '遥测指标', unit: '海口航道养护中心',
    evidence: [
      [NOW - 4 * HOUR, '间隔', 900, 's', 'normal', ''],
      [NOW - 5 * HOUR, '间隔', 900, 's', 'normal', ''],
      [NOW - 6 * HOUR, '间隔', 905, 's', 'normal', '首次触发']
    ],
    timeline: [
      [fmtTime(NOW - 6 * HOUR), '系统', '识别', '间隔规则 RL-I-01（未确认）触发'],
      [fmtTime(NOW - 4 * HOUR), '系统', '恢复', '上报间隔回到 300 s']
    ],
    deliveries: [['平台消息', '海口航道养护中心', fmtTime(NOW - 6 * HOUR), 'sent']]
  })
])

export function eventById(id) {
  return BEACON_EVENTS.find((e) => e.id === id) || null
}

export function eventsOf(beaconId) {
  return BEACON_EVENTS.filter((e) => e.beaconId === beaconId)
}

export function activeOrderOfEvent(id) {
  const ev = eventById(id)
  return ev && ev.orderId ? MAINT_ORDERS.find((o) => o.id === ev.orderId) : null
}

/* ============ 养护工单（§3.2） ============ */

const attach = (name, kind, status, size) => ({ name, kind, status, size })

export const MAINT_ORDERS = reactive([
  {
    id: 'WO-20261128-01', title: 'JZ-016 博鳌港区新设标', beaconId: 'JZ-016',
    source: '主动发起', sourceId: '', type: '设标', status: 'draft',
    planStart: fmtTime(NOW + 2 * DAY).slice(0, 10) + ' 08:00', planEnd: fmtTime(NOW + 2 * DAY).slice(0, 10) + ' 17:00',
    actualStart: '', actualEnd: '', unit: '文昌航道养护中心', team: '文昌航标班组', crew: ['陈海', '李昌'], vessel: '琼航标01',
    deadline: fmtTime(NOW + 3 * DAY).slice(0, 10), content: '博鳌港区进港航道新设侧面标 1 座，配套终端登记与绑定。', result: '',
    attachments: [], materials: [{ code: 'M-FB-001', name: 'Φ2.4 m 钢质浮标', spec: 'H=3.6 m', qty: 1, unit: '座', voucher: '' }],
    changes: [], warningId: '', acceptance: { status: 'pending', reviewer: '', note: '', at: '' }, voidInfo: null,
    history: [{ version: 1, at: fmtTime(NOW - 2 * HOUR), operator: '航道航标科 · 陈科', summary: '创建工单草稿' }]
  },
  {
    id: 'WO-20261128-03', title: 'JZ-005 马村1号标 移位调整', beaconId: 'JZ-005',
    source: '预警派单', sourceId: 'ALM-20261127-011', type: '移位调整', status: 'executing',
    planStart: fmtTime(NOW - 6 * HOUR).slice(0, 10) + ' 08:30', planEnd: fmtTime(NOW - 6 * HOUR).slice(0, 10) + ' 16:00',
    actualStart: fmtTime(NOW - 5 * HOUR), actualEnd: '', unit: '海口航道养护中心', team: '海口航标二班', crew: ['王胜', '周文'], vessel: '琼航标02',
    deadline: fmtTime(NOW + 1 * DAY).slice(0, 10),
    content: '结合水深比对结果，将马村1号标向东移位约 40 m，并同步更新终端安装位置。', result: '',
    attachments: [
      attach('移位前全景.jpg', '现场照片', 'uploaded', '2.4 MB'),
      attach('移位后全景.jpg', '现场照片', 'failed', '0 KB'),
      attach('坐标记录_20261128.txt', '坐标记录', 'uploaded', '3 KB')
    ],
    materials: [{ code: 'M-AN-012', name: '锚链 Φ22', spec: '每节 27.5 m', qty: 2, unit: '节', voucher: 'LY-20261128-03' }],
    changes: [{ field: 'position', before: '109.7215, 19.9512', after: '109.7222, 19.9512', basis: '水深比对 RS-0008 与现场复测' }],
    warningId: 'ALM-20261127-011', acceptance: { status: 'pending', reviewer: '', note: '', at: '' }, voidInfo: null,
    history: [
      { version: 1, at: fmtTime(NOW - 6 * HOUR), operator: '航道航标科 · 陈科', summary: '由预警 ALM-20261127-011 派单生成' },
      { version: 2, at: fmtTime(NOW - 5 * HOUR), operator: '养护人员 · 王胜', summary: '开始执行，记录实际开始时间' }
    ]
  },
  {
    id: 'WO-20261127-01', title: 'JZ-005 马村1号标 终端离线恢复', beaconId: 'JZ-005',
    source: '预警派单', sourceId: 'ALM-20261127-011', type: '故障维修', status: 'dispatched',
    planStart: fmtTime(NOW - 30 * HOUR).slice(0, 10) + ' 09:00', planEnd: fmtTime(NOW - 30 * HOUR).slice(0, 10) + ' 15:00',
    actualStart: '', actualEnd: '', unit: '海口航道养护中心', team: '海口航标二班', crew: ['王胜'], vessel: '琼航标02',
    deadline: fmtTime(NOW + 6 * HOUR).slice(0, 10),
    content: '排查终端失联原因，恢复遥测上报。', result: '', attachments: [],
    materials: [], changes: [], warningId: 'ALM-20261127-011',
    acceptance: { status: 'pending', reviewer: '', note: '', at: '' }, voidInfo: null,
    history: [{ version: 1, at: fmtTime(NOW - 31 * HOUR), operator: '航道航标科 · 陈科', summary: '由预警派单生成' }]
  },
  {
    id: 'WO-20261126-02', title: 'JZ-009 白马井1号标 倾斜处置', beaconId: 'JZ-009',
    source: '预警派单', sourceId: 'ALM-20261126-008', type: '失常恢复', status: 'toAccept',
    planStart: fmtTime(NOW - 44 * HOUR).slice(0, 10) + ' 09:00', planEnd: fmtTime(NOW - 44 * HOUR).slice(0, 10) + ' 17:00',
    actualStart: fmtTime(NOW - 30 * HOUR), actualEnd: fmtTime(NOW - 27 * HOUR), unit: '洋浦航道养护中心', team: '洋浦航标班', crew: ['吴志强', '黄海涛'], vessel: '琼航标01',
    deadline: fmtTime(NOW - 24 * HOUR).slice(0, 10),
    content: '现场校正浮标姿态，临时加固锚链，评估是否更换。', result: '浮标倾斜约 20°，已临时加固，建议走更换流程。',
    attachments: [attach('现场倾斜照片.jpg', '现场照片', 'uploaded', '3.1 MB'), attach('修复后照片.jpg', '现场照片', 'uploaded', '2.8 MB')],
    materials: [{ code: 'M-AN-012', name: '锚链 Φ22', spec: '每节 27.5 m', qty: 1, unit: '节', voucher: 'LY-20261126-01' }],
    changes: [],
    warningId: 'ALM-20261126-008',
    acceptance: { status: 'pending', reviewer: '', note: '', at: '' }, voidInfo: null,
    history: [
      { version: 1, at: fmtTime(NOW - 44 * HOUR), operator: '航道航标科 · 陈科', summary: '由预警派单生成' },
      { version: 2, at: fmtTime(NOW - 27 * HOUR), operator: '养护人员 · 吴志强', summary: '提交现场反馈，进入待验收' }
    ]
  },
  {
    id: 'WO-20261126-03', title: 'JZ-002 秀英1号标 灯器更换', beaconId: 'JZ-002',
    source: '预警派单', sourceId: 'ALM-20261126-003', type: '器材更换', status: 'toAccept',
    planStart: fmtTime(NOW - 2 * DAY).slice(0, 10) + ' 09:00', planEnd: fmtTime(NOW - 2 * DAY).slice(0, 10) + ' 16:00',
    actualStart: fmtTime(NOW - 33 * HOUR), actualEnd: fmtTime(NOW - 31 * HOUR), unit: '海口航道养护中心', team: '海口航标一班', crew: ['李昌'], vessel: '琼航标02',
    deadline: fmtTime(NOW - 20 * HOUR).slice(0, 10),
    content: '更换灯器为白光闪光型，核对灯质灯色并复测。', result: '更换 5 海里 LED 灯器，实测单闪·白，周期 4 s。',
    attachments: [attach('更换前.jpg', '现场照片', 'uploaded', '2.2 MB'), attach('更换后.jpg', '现场照片', 'uploaded', '2.5 MB'), attach('灯器合格证.pdf', '器材凭证', 'uploaded', '180 KB')],
    materials: [{ code: 'M-LD-005', name: '5 海里 LED 灯器', spec: '单闪·白', qty: 1, unit: '台', voucher: 'LY-20261126-02' }],
    changes: [{ field: 'light', before: '单闪·红', after: '单闪·白', basis: '按航标档案灯质要求更换' }],
    warningId: 'ALM-20261126-003',
    acceptance: { status: 'pending', reviewer: '', note: '', at: '' }, voidInfo: null,
    history: [
      { version: 1, at: fmtTime(NOW - 2 * DAY), operator: '航道航标科 · 陈科', summary: '由预警派单生成' },
      { version: 2, at: fmtTime(NOW - 31 * HOUR), operator: '养护人员 · 李昌', summary: '提交验收' }
    ]
  },
  {
    id: 'WO-20261125-01', title: 'JZ-014 崖州湾1号标 碰撞抢修', beaconId: 'JZ-014',
    source: '预警派单', sourceId: 'ALM-20261125-006', type: '应急抢修', status: 'archived',
    planStart: fmtTime(NOW - 4 * DAY).slice(0, 10) + ' 10:00', planEnd: fmtTime(NOW - 4 * DAY).slice(0, 10) + ' 18:00',
    actualStart: fmtTime(NOW - 4 * DAY + 3 * HOUR), actualEnd: fmtTime(NOW - 4 * DAY + 8 * HOUR), unit: '三亚航道养护中心', team: '三亚航标班', crew: ['周文', '郑国平'], vessel: '琼航标01',
    deadline: fmtTime(NOW - 3 * DAY).slice(0, 10),
    content: '抢修碰撞损坏标体，更换灯器并校正标位。', result: '已更换灯器与顶标，标位校正至设标点。',
    attachments: [attach('损坏情况.jpg', '现场照片', 'uploaded', '3.6 MB'), attach('修复完成.jpg', '现场照片', 'uploaded', '3.2 MB')],
    materials: [{ code: 'M-LD-005', name: '5 海里 LED 灯器', spec: '单闪·白', qty: 1, unit: '台', voucher: 'LY-20261125-01' }],
    changes: [{ field: 'position', before: '109.2812, 18.3102', after: '109.2812, 18.3102', basis: '校正回设标点，坐标未变' }],
    warningId: 'ALM-20261125-006',
    acceptance: { status: 'passed', reviewer: '复核人员 · 林明文', note: '照片与遥测核对一致', at: fmtTime(NOW - 4 * DAY + 30 * HOUR) },
    voidInfo: null,
    history: [
      { version: 1, at: fmtTime(NOW - 4 * DAY + 2 * HOUR), operator: '航道航标科 · 陈科', summary: '由预警派单生成' },
      { version: 2, at: fmtTime(NOW - 4 * DAY + 8 * HOUR), operator: '养护人员 · 周文', summary: '提交验收' },
      { version: 3, at: fmtTime(NOW - 4 * DAY + 30 * HOUR), operator: '复核人员 · 林明文', summary: '验收通过，工单归档' }
    ]
  },
  {
    id: 'WO-20261125-02', title: 'JZ-001 海口湾1号标 蓄电池更换', beaconId: 'JZ-001',
    source: '预警派单', sourceId: 'ALM-20261125-002', type: '故障维修', status: 'archived',
    planStart: fmtTime(NOW - 3 * DAY).slice(0, 10) + ' 08:00', planEnd: fmtTime(NOW - 3 * DAY).slice(0, 10) + ' 15:00',
    actualStart: fmtTime(NOW - 3 * DAY - 2 * HOUR), actualEnd: fmtTime(NOW - 3 * DAY + 4 * HOUR), unit: '海口航道养护中心', team: '海口航标一班', crew: ['陈海'], vessel: '琼航标02',
    deadline: fmtTime(NOW - 2 * DAY).slice(0, 10),
    content: '更换供电蓄电池，复测电压与充电电流。', result: '更换 12 V/100 Ah 蓄电池，电压恢复 12.6 V。',
    attachments: [attach('蓄电池更换.jpg', '现场照片', 'uploaded', '2.9 MB')],
    materials: [{ code: 'M-BT-002', name: '蓄电池 12V/100Ah', spec: '胶体', qty: 1, unit: '块', voucher: 'LY-20261125-02' }],
    changes: [],
    warningId: 'ALM-20261125-002',
    acceptance: { status: 'passed', reviewer: '复核人员 · 林明文', note: '电压与充电电流正常', at: fmtTime(NOW - 3 * DAY + 7 * HOUR) },
    voidInfo: null,
    history: [
      { version: 1, at: fmtTime(NOW - 3 * DAY - 4 * HOUR), operator: '航道航标科 · 陈科', summary: '由预警派单生成' },
      { version: 2, at: fmtTime(NOW - 3 * DAY + 7 * HOUR), operator: '复核人员 · 林明文', summary: '验收通过，工单归档' }
    ]
  },
  {
    id: 'WO-20261124-03', title: 'JZ-012 莺歌海1号标 通信恢复', beaconId: 'JZ-012',
    source: '预警派单', sourceId: 'ALM-20261124-009', type: '故障维修', status: 'archived',
    planStart: fmtTime(NOW - 5 * DAY).slice(0, 10) + ' 09:00', planEnd: fmtTime(NOW - 5 * DAY).slice(0, 10) + ' 17:00',
    actualStart: fmtTime(NOW - 5 * DAY + 6 * HOUR), actualEnd: fmtTime(NOW - 5 * DAY + 9 * HOUR), unit: '东方航道养护中心', team: '东方航标班', crew: ['黄海涛'], vessel: '琼航标01',
    deadline: fmtTime(NOW - 4 * DAY).slice(0, 10),
    content: '更换 SIM 卡并重启终端，核验上报。', result: '恢复上报，间隔 300 s。',
    attachments: [attach('恢复上报截图.png', '遥测记录', 'uploaded', '420 KB')],
    materials: [], changes: [], warningId: 'ALM-20261124-009',
    acceptance: { status: 'passed', reviewer: '复核人员 · 林明文', note: '上报正常', at: fmtTime(NOW - 5 * DAY + 11 * HOUR) },
    voidInfo: null,
    history: [{ version: 1, at: fmtTime(NOW - 5 * DAY), operator: '航道航标科 · 陈科', summary: '由预警派单生成' }]
  },
  {
    id: 'WO-20261122-02', title: 'JZ-006 盈滨1号标 标位复位', beaconId: 'JZ-006',
    source: '传感器事件', sourceId: 'ALM-20261122-005', type: '移位调整', status: 'archived',
    planStart: fmtTime(NOW - 10 * DAY).slice(0, 10) + ' 08:00', planEnd: fmtTime(NOW - 10 * DAY).slice(0, 10) + ' 16:00',
    actualStart: fmtTime(NOW - 10 * DAY + 6 * HOUR), actualEnd: fmtTime(NOW - 10 * DAY + 12 * HOUR), unit: '海口航道养护中心', team: '海口航标二班', crew: ['王胜', '周文'], vessel: '琼航标02',
    deadline: fmtTime(NOW - 9 * DAY).slice(0, 10),
    content: '将浮标复位至设标点，重新抛设锚链。', result: '标位复位，漂移归零。',
    attachments: [attach('复位后坐标.txt', '坐标记录', 'uploaded', '4 KB'), attach('复位照片.jpg', '现场照片', 'uploaded', '3.0 MB')],
    materials: [{ code: 'M-AN-012', name: '锚链 Φ22', spec: '每节 27.5 m', qty: 2, unit: '节', voucher: 'LY-20261122-01' }],
    changes: [{ field: 'position', before: '109.6120, 19.9203', after: '109.6120, 19.9203', basis: '复位回设标点' }],
    warningId: 'ALM-20261122-005',
    acceptance: { status: 'passed', reviewer: '复核人员 · 林明文', note: '漂移归零', at: fmtTime(NOW - 10 * DAY + 14 * HOUR) },
    voidInfo: null,
    history: [{ version: 1, at: fmtTime(NOW - 10 * DAY), operator: '航道航标科 · 陈科', summary: '由传感器事件转单' }]
  },
  {
    id: 'WO-20261128-02', title: 'JZ-003 新海1号标 巡检（重复）', beaconId: 'JZ-003',
    source: '计划任务', sourceId: '', type: '日常巡检', status: 'voided',
    planStart: fmtTime(NOW - 1 * DAY).slice(0, 10) + ' 09:00', planEnd: fmtTime(NOW - 1 * DAY).slice(0, 10) + ' 12:00',
    actualStart: '', actualEnd: '', unit: '海口航道养护中心', team: '海口航标一班', crew: ['李昌'], vessel: '',
    deadline: fmtTime(NOW - 1 * DAY).slice(0, 10), content: '常规巡检。', result: '',
    attachments: [], materials: [], changes: [], warningId: '',
    acceptance: { status: 'pending', reviewer: '', note: '', at: '' },
    voidInfo: { reason: '重复派单', operator: '航道航标科 · 陈科', at: fmtTime(NOW - 20 * HOUR), replacedBy: '' },
    history: [
      { version: 1, at: fmtTime(NOW - 2 * DAY), operator: '航道航标科 · 陈科', summary: '计划任务生成' },
      { version: 2, at: fmtTime(NOW - 20 * HOUR), operator: '航道航标科 · 陈科', summary: '作废：重复派单' }
    ]
  }
])

function beaconLabel(id) {
  const b = beaconOf(id)
  return b ? { beaconName: b.name, beaconNo: b.no } : { beaconName: '—', beaconNo: '—' }
}

MAINT_ORDERS.forEach((o) => {
  const lb = beaconLabel(o.beaconId)
  o.beaconName = o.beaconName || lb.beaconName
  o.beaconNo = o.beaconNo || lb.beaconNo
})

export function orderById(id) {
  return MAINT_ORDERS.find((o) => o.id === id) || null
}

export function ordersOf(beaconId) {
  return MAINT_ORDERS.filter((o) => o.beaconId === beaconId)
}

export function orderProgress(o) {
  const map = { draft: 10, dispatched: 30, executing: 55, toAccept: 80, archived: 100, voided: 0 }
  return map[o.status] || 0
}

/* ============ 测深批次 / 水深证据（§3.3） ============ */

export const SURVEY_BATCHES = [
  {
    id: 'SB-2026-014', name: '2026 年度海口湾周边测量', at: '2026-11-12', beaconIds: ['JZ-001'],
    cover: '以设标点为圆心 1 km 范围', org: '交通运输部南海航海保障中心', planeDatum: 'CGCS2000',
    depthDatum: '理论最低潮面', quality: 'pass', version: 'v3', scale: '1:2000'
  },
  {
    id: 'SB-2026-009', name: '2026 年度海口湾周边测量（上期）', at: '2026-05-20', beaconIds: ['JZ-001'],
    cover: '以设标点为圆心 1 km 范围', org: '交通运输部南海航海保障中心', planeDatum: 'CGCS2000',
    depthDatum: '理论最低潮面', quality: 'pass', version: 'v2', scale: '1:2000'
  },
  {
    id: 'SB-2026-016', name: '三亚湾回淤分析成果', at: '2026-11-18', beaconIds: ['JZ-013'],
    cover: '三亚湾口门 0.8 km²', org: '海南测绘院', planeDatum: 'CGCS2000',
    depthDatum: '理论最低潮面', quality: 'pending', version: 'v1', scale: '1:5000'
  },
  {
    id: 'SB-2026-011', name: '三亚湾夏季测深', at: '2026-06-08', beaconIds: ['JZ-013'],
    cover: '三亚湾口门 0.8 km²', org: '海南测绘院', planeDatum: 'CGCS2000',
    depthDatum: '理论最低潮面', quality: 'pass', version: 'v2', scale: '1:5000'
  },
  {
    id: 'SB-2026-018', name: '洋浦港区水深成果（第三方模型）', at: '2026-11-20', beaconIds: ['JZ-008'],
    cover: '洋浦港区航道里程 K0+000–K2+400', org: '洋浦港航服务中心', planeDatum: 'WGS84',
    depthDatum: '84 高程基准', quality: 'fail', version: 'v1', scale: '1:10000'
  },
  {
    id: 'SB-2026-012', name: '洋浦港区常规测深', at: '2026-07-02', beaconIds: ['JZ-008'],
    cover: '洋浦港区航道里程 K0+000–K2+400', org: '洋浦港航服务中心', planeDatum: 'CGCS2000',
    depthDatum: '理论最低潮面', quality: 'pass', version: 'v2', scale: '1:10000'
  }
]

export function batchById(id) {
  return SURVEY_BATCHES.find((b) => b.id === id) || null
}

/** 比对结论：可比 / 部分可比 / 不可比（原因） */
export function compareBatches(baseId, cmpId) {
  const a = batchById(baseId)
  const b = batchById(cmpId)
  if (!a || !b) return { level: 'incomparable', reasons: ['未选择完整的两期测次'] }
  if (a.id === b.id) return { level: 'incomparable', reasons: ['基准期与对比期不可为同一测次'] }
  const hard = []
  if (a.depthDatum !== b.depthDatum) hard.push('基准期深度基准不同')
  if (a.planeDatum !== b.planeDatum) hard.push('平面坐标系不同')
  if (b.quality === 'fail') hard.push('对比期质检结论不合格')
  if (hard.length) return { level: 'incomparable', reasons: hard }
  if (b.quality === 'pending') return { level: 'partial', reasons: ['对比期质检结论待确认'] }
  return { level: 'comparable', reasons: [] }
}

export const DEPTH_EVIDENCE = [
  { id: 'DE-01', beaconId: 'JZ-001', type: 'measured', batchId: 'SB-2026-014', version: 'v3', at: '2026-11-12', lng: 110.3131, lat: 20.0461, label: '设标点水深', depth: 5.4, note: '实测 5.4 m，较上期淤积 0.6 m' },
  { id: 'DE-02', beaconId: 'JZ-001', type: 'measured', batchId: 'SB-2026-009', version: 'v2', at: '2026-05-20', lng: 110.3131, lat: 20.0461, label: '设标点水深', depth: 6.0, note: '上期实测 6.0 m' },
  { id: 'DE-03', beaconId: 'JZ-001', type: 'derived', batchId: 'SB-2026-014', version: 'v3', at: '2026-11-12', lng: 110.3148, lat: 20.0470, label: '浅点（推算）', depth: 3.2, note: '浅点面积扩大约 1 850 m²' },
  { id: 'DE-04', beaconId: 'JZ-001', type: 'model', batchId: 'SB-2026-014', version: 'v3', at: '2026-11-12', lng: 110.3120, lat: 20.0444, label: '冲淤模型成果', depth: -0.6, note: '淤积厚度 0.6 m（模型推算）' },
  { id: 'DE-05', beaconId: 'JZ-013', type: 'measured', batchId: 'SB-2026-016', version: 'v1', at: '2026-11-18', lng: 109.4216, lat: 18.2416, label: '设标点水深', depth: 4.1, note: '实测 4.1 m' },
  { id: 'DE-06', beaconId: 'JZ-013', type: 'measured', batchId: 'SB-2026-011', version: 'v2', at: '2026-06-08', lng: 109.4216, lat: 18.2416, label: '设标点水深', depth: 5.0, note: '上期实测 5.0 m' },
  { id: 'DE-07', beaconId: 'JZ-013', type: 'derived', batchId: 'SB-2026-016', version: 'v1', at: '2026-11-18', lng: 109.4225, lat: 18.2409, label: '浅点（推算）', depth: 2.9, note: '浅点向航道侧扩展 60 m' },
  { id: 'DE-08', beaconId: 'JZ-008', type: 'measured', batchId: 'SB-2026-018', version: 'v1', at: '2026-11-20', lng: 109.2016, lat: 19.7418, label: '设标点水深', depth: 3.6, note: '第三方成果，质检不合格' },
  { id: 'DE-09', beaconId: 'JZ-008', type: 'measured', batchId: 'SB-2026-012', version: 'v2', at: '2026-07-02', lng: 109.2016, lat: 19.7418, label: '设标点水深', depth: 6.2, note: '常规测深' }
]

export function evidenceOf(beaconId) {
  return DEPTH_EVIDENCE.filter((e) => e.beaconId === beaconId)
}

/* ============ 移标建议（§3.4） ============ */

export const RELOCATION_SUGGESTIONS = reactive([
  {
    id: 'RS-0007', beaconId: 'JZ-001', status: 'toReview', baseBatchId: 'SB-2026-009', compareBatchId: 'SB-2026-014',
    conclusion: '设标点水深由 6.0 m 降至 5.4 m，浅点向航道侧扩展，建议向东南外移 120 m。',
    direction: '东南', distance: 120, candidate: '110.3147, 20.0448',
    reason: '设标点周边淤积 0.6 m，浅点面积扩大 1 850 m²，外移后可保证 5.5 m 以上水深。',
    impact: '航道有效宽度由 220 m 变为 240 m，通航影响较小；需同步调整灯浮标链长。',
    ruleId: 'RL-M-02', ruleVersion: 'v1.1', createdAt: fmtTime(NOW - 2 * DAY),
    reviewer: '', reviewNote: '', reviewedAt: '', transferRequestId: ''
  },
  {
    id: 'RS-0006', beaconId: 'JZ-013', status: 'adopted', baseBatchId: 'SB-2026-011', compareBatchId: 'SB-2026-016',
    conclusion: '浅点向航道侧扩展 60 m，建议向西南外移 80 m。',
    direction: '西南', distance: 80, candidate: '109.4207, 18.2406',
    reason: '浅点与航道边线距离缩短至 35 m，存在搁浅风险。',
    impact: '航道宽度不变，需同步调整浮标位置与锚链。',
    ruleId: 'RL-M-02', ruleVersion: 'v1.1', createdAt: fmtTime(NOW - 4 * DAY),
    reviewer: '技术复核 · 何工', reviewNote: '证据充分，同意采纳', reviewedAt: fmtTime(NOW - 3 * DAY), transferRequestId: 'TR-2026-006'
  },
  {
    id: 'RS-0005', beaconId: 'JZ-008', status: 'returned', baseBatchId: 'SB-2026-012', compareBatchId: 'SB-2026-018',
    conclusion: '第三方成果显示水深不足，建议向东南外移 150 m。',
    direction: '东南', distance: 150, candidate: '109.2029, 19.7425',
    reason: '第三方模型成果显示设标点水深 3.6 m。',
    impact: '需补充测次后重新评估。',
    ruleId: 'RL-M-02', ruleVersion: 'v1.1', createdAt: fmtTime(NOW - 6 * DAY),
    reviewer: '技术复核 · 何工', reviewNote: '对比期质检不合格且深度基准不同，退回补测', reviewedAt: fmtTime(NOW - 5 * DAY), transferRequestId: ''
  },
  {
    id: 'RS-0004', beaconId: 'JZ-006', status: 'rejected', baseBatchId: 'SB-2026-003', compareBatchId: 'SB-2026-010',
    conclusion: '建议向西北移位 90 m。',
    direction: '西北', distance: 90, candidate: '109.6111, 19.9209',
    reason: '上期测深显示浅点接近设标点。',
    impact: '外移后会进入锚地边界。',
    ruleId: 'RL-M-02', ruleVersion: 'v1.0', createdAt: fmtTime(NOW - 9 * DAY),
    reviewer: '技术复核 · 何工', reviewNote: '外移后进入锚地边界，不采纳', reviewedAt: fmtTime(NOW - 8 * DAY), transferRequestId: ''
  }
])

RELOCATION_SUGGESTIONS.forEach((r) => {
  const lb = beaconLabel(r.beaconId)
  r.beaconName = r.beaconName || lb.beaconName
  r.beaconNo = r.beaconNo || lb.beaconNo
})

export function relocationById(id) {
  return RELOCATION_SUGGESTIONS.find((r) => r.id === id) || null
}

let relocNo = 8

/* 由测次比对生成移标建议（§5.4 / P-07 生成建议） */
export function generateRelocation(beaconId, baseBatchId, compareBatchId) {
  const b = beaconOf(beaconId)
  const base = batchById(baseBatchId)
  const cmp = batchById(compareBatchId)
  const evs = evidenceOf(beaconId)
  const shallow = evs.filter((e) => e.type === 'derived').sort((x, y) => x.depth - y.depth)[0]
  relocNo += 1
  const id = `RS-${String(relocNo).padStart(4, '0')}`
  const sug = {
    id,
    beaconId,
    beaconName: b ? b.name : '',
    beaconNo: b ? b.no : '',
    status: 'toReview',
    baseBatchId,
    compareBatchId,
    conclusion: `水深不足且浅点扩大，建议向东南外移 120 m`,
    direction: '东南',
    distance: '120 m',
    candidate: b && b.coord ? shiftCoord(b.coord, 0.0012, -0.0032) : '—',
    reason: `对比期（${cmp ? cmp.at : '—'}）设标点水深较基准期（${base ? base.at : '—'}）下降，浅点范围扩大${shallow ? `，最浅 ${shallow.depth.toFixed(2)} m` : ''}`,
    impact: '外移后仍位于航道边缘外侧，不影响主航道通航宽度',
    ruleId: 'RL-D-02',
    ruleVersion: 'v1.1',
    createdAt: nowStr(),
    reviewer: '',
    reviewNote: '',
    reviewedAt: '',
    transferRequestId: ''
  }
  RELOCATION_SUGGESTIONS.unshift(sug)
  return sug
}

function shiftCoord(coord, dlng, dlat) {
  const p = String(coord).split(',')
  if (p.length < 2) return coord
  return `${(Number(p[0]) + dlng).toFixed(4)}, ${(Number(p[1]) + dlat).toFixed(4)}`
}

export function relocationOf(beaconId) {
  return RELOCATION_SUGGESTIONS.filter((r) => r.beaconId === beaconId)
}

/* ============ 航标更换（§3.5） ============ */

export const REPLACE_NODES = [
  { key: 'apply', label: '申请' },
  { key: 'approve', label: '审批' },
  { key: 'dispatch', label: '派工' },
  { key: 'issue', label: '领用' },
  { key: 'execute', label: '执行' },
  { key: 'accept', label: '验收' },
  { key: 'archive', label: '归档' }
]

export const REPLACE_STEP_INDEX = {
  draft: 0,
  pendingApprove: 1,
  approved: 2,
  dispatched: 3,
  issuing: 3,
  executing: 4,
  toAccept: 5,
  archived: 7,
  returned: 1
}

const rv = (field, suggest, apply, actual, accept, note) => ({ field, suggest, apply, actual, accept, note })

export const REPLACEMENTS = reactive([
  {
    id: 'RP-2026-001', title: '博鳌1号标 标体更换', originalBeaconId: 'JZ-016', newBeaconId: '',
    kind: 'replaceBody', status: 'pendingApprove', source: '航标信息', sourceId: '',
    reason: '老化', reasonNote: '标体锈蚀严重，浮力不足，需整体更换。',
    applyAt: fmtTime(NOW - 8 * HOUR), applicant: '养护人员 · 李昌', approver: '', planAt: fmtTime(NOW + 3 * DAY).slice(0, 10),
    actualStart: '', actualEnd: '', unit: '文昌航道养护中心',
    nodes: { apply: { at: fmtTime(NOW - 8 * HOUR), operator: '养护人员 · 李昌', note: '提交更换申请' } },
    values: [
      rv('code', '沿用 QZHB0016', '', '', ''),
      rv('coord', '110.5912, 19.1420', '', '', ''),
      rv('type', '侧面标', '', '', ''),
      rv('light', '单闪·绿 4s', '', '', ''),
      rv('terminal', 'SN-2025-0462', '', '', '')
    ],
    materials: [{ code: 'M-FB-001', name: 'Φ2.4 m 钢质浮标', spec: 'H=3.6 m', qty: 1, unit: '座', issueNo: '', issueStatus: 'notIssued', stockAfter: 6, voucher: '' }],
    recycle: { status: '未回收', list: '', operator: '', at: '', photos: [] },
    attachments: {}, timeline: [{ at: fmtTime(NOW - 8 * HOUR), operator: '养护人员 · 李昌', action: '申请', note: '提交更换申请' }],
    sync: { status: 'synced', objects: [], reason: '', lastAt: '' }, returned: null
  },
  {
    id: 'RP-2026-002', title: '白马井1号标 浮标更换', originalBeaconId: 'JZ-009', newBeaconId: 'JZ-009',
    kind: 'keepIdentity', status: 'executing', source: '预警', sourceId: 'ALM-20261126-008',
    reason: '损坏', reasonNote: '浮标倾斜 20°，锚链受损，按业务身份延续更换实体浮标。',
    applyAt: fmtTime(NOW - 5 * DAY), applicant: '养护人员 · 吴志强', approver: '航道航标科 · 陈科', planAt: fmtTime(NOW - 2 * DAY).slice(0, 10),
    actualStart: fmtTime(NOW - 6 * HOUR), actualEnd: '', unit: '洋浦航道养护中心',
    nodes: {
      apply: { at: fmtTime(NOW - 5 * DAY), operator: '养护人员 · 吴志强', note: '由预警 ALM-20261126-008 发起' },
      approve: { at: fmtTime(NOW - 5 * DAY + 4 * HOUR), operator: '航道航标科 · 陈科', note: '同意更换，保留原编码' },
      dispatch: { at: fmtTime(NOW - 4 * DAY), operator: '航道航标科 · 陈科', note: '派工至洋浦航标班' },
      issue: { at: fmtTime(NOW - 3 * DAY), operator: '物资岗 · 黄海涛', note: '浮标与锚链已领用' },
      execute: { at: fmtTime(NOW - 6 * HOUR), operator: '养护人员 · 吴志强', note: '开始现场拆装' }
    },
    values: [
      rv('code', '沿用 QZHB0009', '沿用 QZHB0009', 'QZHB0009', '', ''),
      rv('coord', '109.4310, 19.7011', '109.4310, 19.7011', '109.4312, 19.7010', '', '现场微调 2 m'),
      rv('type', '侧面标', '侧面标', '侧面标', '', ''),
      rv('light', '单闪·红 4s', '单闪·红 4s', '单闪·红 4s', '', ''),
      rv('terminal', 'SN-2025-0460', 'SN-2025-0460', 'SN-2025-0460', '', '原终端沿用')
    ],
    materials: [
      { code: 'M-FB-001', name: 'Φ2.4 m 钢质浮标', spec: 'H=3.6 m', qty: 1, unit: '座', issueNo: 'LY-20261125-05', issueStatus: 'issued', stockAfter: 5, voucher: '领用单-05' },
      { code: 'M-AN-012', name: '锚链 Φ22', spec: '每节 27.5 m', qty: 3, unit: '节', issueNo: 'LY-20261125-05', issueStatus: 'issued', stockAfter: 12, voucher: '领用单-05' }
    ],
    recycle: { status: '已回收', list: '旧浮标 1 座、锚链 2 节', operator: '养护人员 · 吴志强', at: fmtTime(NOW - 4 * HOUR), photos: ['旧标照片-1.jpg'] },
    attachments: { coords: ['坐标记录_20261128.txt'], photos: ['现场拆装-1.jpg', '现场拆装-2.jpg'], verify: '终端绑定沿用，遥测核验通过' },
    timeline: [
      { at: fmtTime(NOW - 5 * DAY), operator: '养护人员 · 吴志强', action: '申请', note: '由预警发起' },
      { at: fmtTime(NOW - 5 * DAY + 4 * HOUR), operator: '航道航标科 · 陈科', action: '审批', note: '同意' },
      { at: fmtTime(NOW - 4 * DAY), operator: '航道航标科 · 陈科', action: '派工', note: '洋浦航标班' },
      { at: fmtTime(NOW - 3 * DAY), operator: '物资岗 · 黄海涛', action: '领用', note: '浮标、锚链已出库' },
      { at: fmtTime(NOW - 6 * HOUR), operator: '养护人员 · 吴志强', action: '执行', note: '开始现场拆装' }
    ],
    sync: { status: 'synced', objects: [], reason: '', lastAt: '' }, returned: null
  },
  {
    id: 'RP-2026-003', title: '八所1号标 灯器与顶标更换', originalBeaconId: 'JZ-011', newBeaconId: 'JZ-011',
    kind: 'replaceBody', status: 'toAccept', source: '预警', sourceId: 'ALM-20261128-003',
    reason: '损坏', reasonNote: '灯灭且顶标缺失，按实体器材更换处理。',
    applyAt: fmtTime(NOW - 3 * DAY), applicant: '养护人员 · 黄海涛', approver: '航道航标科 · 陈科', planAt: fmtTime(NOW - 1 * DAY).slice(0, 10),
    actualStart: fmtTime(NOW - 20 * HOUR), actualEnd: fmtTime(NOW - 16 * HOUR), unit: '东方航道养护中心',
    nodes: {
      apply: { at: fmtTime(NOW - 3 * DAY), operator: '养护人员 · 黄海涛', note: '' },
      approve: { at: fmtTime(NOW - 3 * DAY + 3 * HOUR), operator: '航道航标科 · 陈科', note: '同意' },
      dispatch: { at: fmtTime(NOW - 2 * DAY), operator: '航道航标科 · 陈科', note: '东方航标班' },
      issue: { at: fmtTime(NOW - 2 * DAY + 2 * HOUR), operator: '物资岗 · 黄海涛', note: '灯器与顶标领用' },
      execute: { at: fmtTime(NOW - 20 * HOUR), operator: '养护人员 · 黄海涛', note: '完成拆装' },
      accept: { at: '', operator: '', note: '' }
    },
    values: [
      rv('code', '沿用 QZHB0011', '沿用 QZHB0011', 'QZHB0011', '', ''),
      rv('coord', '108.6214, 19.1011', '108.6214, 19.1011', '108.6214, 19.1011', '', ''),
      rv('type', '方位标', '方位标', '方位标', '', ''),
      rv('light', '单闪·红 4s', '单闪·红 4s', '单闪·红 4s', '', ''),
      rv('terminal', 'SN-2025-0462', 'SN-2025-0462', 'SN-2025-0462', '', '')
    ],
    materials: [
      { code: 'M-LD-005', name: '5 海里 LED 灯器', spec: '单闪·白', qty: 1, unit: '台', issueNo: 'LY-20261126-05', issueStatus: 'issued', stockAfter: 18, voucher: '领用单-05' }
    ],
    recycle: { status: '已回收', list: '旧灯器 1 台', operator: '养护人员 · 黄海涛', at: fmtTime(NOW - 17 * HOUR), photos: ['旧灯器.jpg'] },
    attachments: { coords: ['新标坐标.txt'], photos: ['新灯器.jpg'], verify: '' },
    timeline: [
      { at: fmtTime(NOW - 3 * DAY), operator: '养护人员 · 黄海涛', action: '申请', note: '' },
      { at: fmtTime(NOW - 20 * HOUR), operator: '养护人员 · 黄海涛', action: '执行', note: '完成拆装，提交验收' }
    ],
    sync: { status: 'synced', objects: [], reason: '', lastAt: '' }, returned: null
  },
  {
    id: 'RP-2026-004', title: '崖州湾1号标 正式编码新设', originalBeaconId: 'JZ-014', newBeaconId: 'JZ-018',
    kind: 'newCode', status: 'archived', source: '预警', sourceId: 'ALM-20261125-006',
    reason: '损坏', reasonNote: '原标体结构性损坏，撤销原编码并新设编码 QZHB0042。',
    applyAt: fmtTime(NOW - 7 * DAY), applicant: '养护人员 · 周文', approver: '航道航标科 · 陈科', planAt: fmtTime(NOW - 5 * DAY).slice(0, 10),
    actualStart: fmtTime(NOW - 6 * DAY), actualEnd: fmtTime(NOW - 5 * DAY), unit: '三亚航道养护中心',
    nodes: {
      apply: { at: fmtTime(NOW - 7 * DAY), operator: '养护人员 · 周文', note: '' },
      approve: { at: fmtTime(NOW - 7 * DAY + 2 * HOUR), operator: '航道航标科 · 陈科', note: '同意新设编码' },
      dispatch: { at: fmtTime(NOW - 6 * DAY - 8 * HOUR), operator: '航道航标科 · 陈科', note: '三亚航标班' },
      issue: { at: fmtTime(NOW - 6 * DAY - 4 * HOUR), operator: '物资岗 · 黄海涛', note: '新浮标领用' },
      execute: { at: fmtTime(NOW - 6 * DAY), operator: '养护人员 · 周文', note: '旧标撤除、新标布设' },
      accept: { at: fmtTime(NOW - 5 * DAY + 2 * HOUR), operator: '复核人员 · 林明文', note: '坐标与照片核对一致' },
      archive: { at: fmtTime(NOW - 5 * DAY + 4 * HOUR), operator: '航道航标科 · 陈科', note: '完成归档' }
    },
    values: [
      rv('code', 'QZHB0042（新）', 'QZHB0042', 'QZHB0042', 'QZHB0042', ''),
      rv('coord', '109.2812, 18.3102', '109.2830, 18.3095', '109.2831, 18.3094', '109.2831, 18.3094', '现场调整 2 m'),
      rv('type', '侧面标', '侧面标', '侧面标', '侧面标', ''),
      rv('light', '单闪·白 4s', '单闪·白 4s', '单闪·白 4s', '单闪·白 4s', ''),
      rv('terminal', 'SN-2025-0458', 'SN-2025-0467', 'SN-2025-0467', 'SN-2025-0467', '新终端绑定')
    ],
    materials: [{ code: 'M-FB-001', name: 'Φ2.4 m 钢质浮标', spec: 'H=3.6 m', qty: 1, unit: '座', issueNo: 'LY-20261121-02', issueStatus: 'issued', stockAfter: 4, voucher: '领用单-02' }],
    recycle: { status: '已回收', list: '旧浮标 1 座（报废）', operator: '养护人员 · 周文', at: fmtTime(NOW - 6 * DAY + 4 * HOUR), photos: ['旧标.jpg'] },
    attachments: { coords: ['新标坐标.txt'], photos: ['新标照片.jpg'], verify: '新终端 SN-2025-0467 绑定完成，遥测核验通过' },
    timeline: [
      { at: fmtTime(NOW - 7 * DAY), operator: '养护人员 · 周文', action: '申请', note: '' },
      { at: fmtTime(NOW - 5 * DAY + 2 * HOUR), operator: '复核人员 · 林明文', action: '验收', note: '通过' },
      { at: fmtTime(NOW - 5 * DAY + 4 * HOUR), operator: '航道航标科 · 陈科', action: '归档', note: '档案与同步待完成' }
    ],
    sync: { status: 'pending', objects: ['航标档案（新编码 JZ-018）', '航标位置', '终端绑定关系'], reason: '档案服务超时（E-5003），尚未写入位置与绑定', lastAt: fmtTime(NOW - 5 * DAY + 5 * HOUR), attempts: 3 },
    returned: null
  },
  {
    id: 'RP-2026-005', title: '三亚湾1号标 标体升级', originalBeaconId: 'JZ-013', newBeaconId: '',
    kind: 'replaceBody', status: 'returned', source: '航标信息', sourceId: '',
    reason: '升级', reasonNote: '升级为一体化灯浮标。',
    applyAt: fmtTime(NOW - 6 * DAY), applicant: '养护人员 · 周文', approver: '航道航标科 · 陈科', planAt: fmtTime(NOW - 2 * DAY).slice(0, 10),
    actualStart: '', actualEnd: '', unit: '三亚航道养护中心',
    nodes: {
      apply: { at: fmtTime(NOW - 6 * DAY), operator: '养护人员 · 周文', note: '' },
      approve: { at: fmtTime(NOW - 6 * DAY + HOUR), operator: '航道航标科 · 陈科', note: '退回：物资需求缺少领用凭证' }
    },
    values: [rv('code', '沿用 QZHB0013', '沿用 QZHB0013', '', ''), rv('coord', '109.4210, 18.2411', '109.4210, 18.2411', '', '')],
    materials: [{ code: 'M-FB-003', name: '一体化灯浮标', spec: 'Φ2.4 m', qty: 1, unit: '座', issueNo: '', issueStatus: 'notIssued', stockAfter: 2, voucher: '' }],
    recycle: { status: '未回收', list: '', operator: '', at: '', photos: [] },
    attachments: {}, timeline: [
      { at: fmtTime(NOW - 6 * DAY), operator: '养护人员 · 周文', action: '申请', note: '' },
      { at: fmtTime(NOW - 6 * DAY + HOUR), operator: '航道航标科 · 陈科', action: '退回', note: '物资需求缺少领用凭证，请补齐后重提' }
    ],
    sync: { status: 'synced', objects: [], reason: '', lastAt: '' },
    returned: { reason: '物资需求缺少领用凭证，请补齐后重提', at: fmtTime(NOW - 6 * DAY + HOUR), operator: '航道航标科 · 陈科' }
  }
])

export function replacementById(id) {
  return REPLACEMENTS.find((r) => r.id === id) || null
}

/* ============ 派生统计（P-04） ============ */

export function alarmKpi() {
  const pick = (s) => BEACON_EVENTS.filter((e) => e.status === s).length
  return { toConfirm: pick('toConfirm'), toHandle: pick('toHandle'), toReview: pick('toReview'), closed: pick('closed') }
}

export function closureStats() {
  const closed = BEACON_EVENTS.filter((e) => e.status === 'closed' && !e.falseAlarm)
  const total = closed.length
  const timely = closed.filter((e) => e.recoveryMinutes > 0 && e.recoveryMinutes <= 24 * 60).length
  return { total, timely, rate: total ? Math.round((timely / total) * 100) : 0 }
}

/* ============ 统计口径与规则记录（P-04） ============ */

export const RULE_RECORDS = [
  { id: 'RL-V-01', name: '供电电压过低', metric: '供电电压', condition: '电压 < 11.5 V', duration: '连续 3 个周期', version: 'v1.2', from: '2026-08-01', to: '', enabled: true, owner: '技术管理 · 何工', note: '纳入阈值 11.5 V' },
  { id: 'RL-S-01', name: '信号强度弱', metric: '信号强度', condition: '信号 < -100 dBm', duration: '连续 5 个周期', version: 'v1.0', from: '2026-06-15', to: '', enabled: true, owner: '技术管理 · 何工', note: '含近岸多路径修正' },
  { id: 'RL-L-01', name: '灯器电流为零', metric: '灯器电流', condition: '电流 = 0', duration: '连续 2 个周期', version: 'v0.9', from: '2026-11-20', to: '', enabled: false, owner: '待确认', note: '规则尚未技术确认' },
  { id: 'RL-L-02', name: '灯质周期偏差', metric: '灯质灯色', condition: '周期偏差 > 20%', duration: '连续 2 个周期', version: 'v1.1', from: '2026-09-10', to: '', enabled: true, owner: '技术管理 · 何工', note: '含灯色与档案不一致判定' },
  { id: 'RL-D-01', name: '位置漂移超限', metric: '位置漂移', condition: '漂移 > 30 m', duration: '连续 3 个周期', version: 'v1.3', from: '2026-10-08', to: '', enabled: true, owner: '技术管理 · 何工', note: '2026-11-24 调整阈值 50→30 m' },
  { id: 'RL-T-01', name: '终端数据中断', metric: '上报间隔', condition: 'Δ > 3 × 上报间隔', duration: '即时', version: 'v1.1', from: '2026-07-01', to: '', enabled: true, owner: '设备运维 · 王工', note: '' },
  { id: 'RL-M-02', name: '移标评估', metric: '周边水深', condition: '水深 < 设计值 0.5 m', duration: '—', version: 'v1.1', from: '2026-11-01', to: '', enabled: true, owner: '技术复核 · 何工', note: '仅生成建议，不直接改档案' }
]

/** 图表数据：按周期聚合失常次数（按类型堆叠） */
export function alarmTrend(period) {
  const buckets = period === 'day' ? 12 : period === 'quarter' ? 4 : 6
  const labels = []
  const types = ['灯灭', '灯质异常', '位置漂移', '终端离线', '电压过低']
  const series = types.map((t) => ({ name: t, data: [] }))
  for (let i = buckets - 1; i >= 0; i -= 1) {
    if (period === 'day') labels.push(`${-i}d`)
    else if (period === 'quarter') labels.push(`Q${4 - i}`)
    else labels.push(`${6 - i}月`)
    types.forEach((t, ti) => {
      const seed = Math.abs(Math.sin((i + 1) * (ti + 2) * 1.7))
      series[ti].data.push(Math.round(seed * 3))
    })
  }
  if (period === 'day') {
    labels.length = 0
    for (let i = 11; i >= 0; i -= 1) labels.push(fmtTime(NOW - i * 2 * DAY).slice(5, 10))
  }
  return { labels, series }
}

export function onlineTrend(period) {
  const { labels } = alarmTrend(period)
  return { labels, data: labels.map((_, i) => Number((96.2 + Math.sin(i * 0.9) * 1.6).toFixed(1))) }
}

export function recoveryTrend(period) {
  const { labels } = alarmTrend(period)
  return { labels, data: labels.map((_, i) => Number((82 + Math.cos(i * 0.7) * 9).toFixed(1))) }
}

/* ============ 操作（写操作，会话内生效） ============ */

let orderNo = 10
let replaceNo = 6

// 派单前可先取到即将生成的作业号，弹窗里展示的号码与实际派单一致
export function peekOrderId() {
  return `WO-${nowStr().slice(0, 10).replace(/-/g, '')}-${String(orderNo + 1).padStart(2, '0')}`
}

function nowStr() {
  return fmtTime(Date.now())
}

function actorOf(prefix) {
  const r = roleRef.value
  const name = (BEACON_ROLES.find((x) => x.value === r) || BEACON_ROLES[0]).label
  return `${name} · 演示账号`
}

function pushTimeline(item, action, note) {
  item.timeline = item.timeline || []
  item.timeline.push({ at: nowStr(), actor: actorOf(), action, note: note || '' })
}

export function confirmAlarm(id, note) {
  const ev = eventById(id)
  if (!ev) return null
  ev.status = 'toHandle'
  pushTimeline(ev, '确认异常', note || '人工确认异常')
  return ev
}

export function closeFalseAlarm(id, payload) {
  const ev = eventById(id)
  if (!ev) return null
  ev.status = 'closed'
  ev.closedAt = nowStr()
  ev.falseAlarm = { reason: payload.reason, note: payload.note || '', operator: actorOf(), at: nowStr() }
  pushTimeline(ev, '关闭误报', `${payload.reason}${payload.note ? ' · ' + payload.note : ''}`)
  return ev
}

export function dispatchAlarm(id, payload) {
  const ev = eventById(id)
  if (!ev) return null
  const orderId = payload.orderId || peekOrderId()
  const seq = Number(orderId.slice(-2))
  orderNo = Math.max(orderNo, Number.isFinite(seq) ? seq : orderNo + 1)
  const type = ev.type === '灯灭' || ev.type === '灯质异常' || ev.type === '电压过低' || ev.type === '终端离线' ? '失常恢复' : '故障维修'
  MAINT_ORDERS.unshift({
    id: orderId, title: `${beaconOf(ev.beaconId).id} ${beaconOf(ev.beaconId).name} ${ev.type}处置`,
    beaconId: ev.beaconId, source: '预警派单', sourceId: ev.id, type, status: 'draft',
    planStart: `${payload.deadline} 08:00`, planEnd: `${payload.deadline} 17:00`, actualStart: '', actualEnd: '',
    unit: payload.unit, team: '', crew: [], vessel: '', deadline: payload.deadline,
    content: payload.requirement || `${ev.type}处置`, result: '', attachments: [], materials: [], changes: [],
    warningId: ev.id, acceptance: { status: 'pending', reviewer: '', note: '', at: '' }, voidInfo: null,
    history: [{ version: 1, at: nowStr(), operator: actorOf(), summary: `由预警 ${ev.id} 派单生成` }]
  })
  ev.orderId = orderId
  ev.dispatched = true
  ev.handler = payload.handler
  ev.deliveries.push({ channel: '平台消息', target: `${payload.unit} ${payload.handler}`, at: nowStr(), status: payload.deliverFail ? 'failed' : 'sent', failReason: payload.deliverFail ? '送达网关未响应（E-2201）' : '' })
  pushTimeline(ev, '派单', `派发工单 ${orderId}，责任单位 ${payload.unit}`)
  return { ev, orderId }
}

export function submitFeedback(id, payload) {
  const ev = eventById(id)
  if (!ev) return null
  ev.status = 'toReview'
  ev.feedback = { result: payload.result, note: payload.note, at: payload.at || nowStr(), photos: payload.photos || [] }
  pushTimeline(ev, '提交反馈', payload.result)
  return ev
}

export function reviewPass(id, note) {
  const ev = eventById(id)
  if (!ev) return null
  ev.status = 'closed'
  ev.closedAt = nowStr()
  ev.review = { result: 'pass', note: note || '', operator: actorOf(), at: nowStr() }
  const first = new Date(ev.firstAt.replace(/-/g, '/')).getTime()
  const rec = ev.recoveredAt ? new Date(ev.recoveredAt.replace(/-/g, '/')).getTime() : Date.now()
  ev.recoveryMinutes = Math.max(1, Math.round((rec - first) / MIN))
  pushTimeline(ev, '复核通过', note || '复核通过并销号')
  return ev
}

export function reviewReturn(id, reason) {
  const ev = eventById(id)
  if (!ev) return null
  ev.status = 'toHandle'
  ev.review = { result: 'return', note: reason, operator: actorOf(), at: nowStr() }
  pushTimeline(ev, '复核退回', reason)
  return ev
}

export function createOrder(payload) {
  orderNo += 1
  const id = `WO-${nowStr().slice(0, 10).replace(/-/g, '')}-${String(orderNo).padStart(2, '0')}`
  const b = beaconOf(payload.beaconId)
  const order = {
    id, title: `${b.id} ${b.name} ${payload.type}`, beaconId: payload.beaconId,
    beaconName: b.name, beaconNo: b.no,
    source: payload.source || '主动发起', sourceId: payload.sourceId || '', type: payload.type, status: 'draft',
    planStart: payload.planStart, planEnd: payload.planEnd, actualStart: '', actualEnd: '',
    unit: payload.unit, team: '', crew: payload.crew || [], vessel: payload.vessel || '', deadline: payload.deadline,
    content: payload.content || '', result: '', attachments: [], materials: [], changes: [],
    warningId: payload.warningId || '', acceptance: { status: 'pending', reviewer: '', note: '', at: '' },
    voidInfo: null, history: [{ version: 1, at: nowStr(), operator: actorOf(), summary: '创建工单' }]
  }
  MAINT_ORDERS.unshift(order)
  return order
}

export function submitOrder(id) {
  const o = orderById(id)
  if (!o) return null
  o.status = 'dispatched'
  o.history.push({ version: o.history.length + 1, at: nowStr(), operator: actorOf(), summary: '提交工单，进入待执行' })
  return o
}

export function startOrder(id) {
  const o = orderById(id)
  if (!o) return null
  o.status = 'executing'
  o.actualStart = nowStr()
  o.history.push({ version: o.history.length + 1, at: nowStr(), operator: actorOf(), summary: '开始执行' })
  return o
}

export function saveOrderFill(id, patch) {
  const o = orderById(id)
  if (!o) return null
  Object.assign(o, patch)
  return o
}

export function submitAccept(id, patch) {
  const o = orderById(id)
  if (!o) return null
  Object.assign(o, patch || {})
  o.status = 'toAccept'
  o.history.push({ version: o.history.length + 1, at: nowStr(), operator: actorOf(), summary: '提交验收' })
  return o
}

export function acceptOrder(id, pass, note) {
  const o = orderById(id)
  if (!o) return null
  if (pass) {
    o.status = 'archived'
    o.actualEnd = o.actualEnd || nowStr()
    o.acceptance = { status: 'passed', reviewer: actorOf(), note: note || '', at: nowStr() }
  } else {
    o.status = 'executing'
    o.acceptance = { status: 'returned', reviewer: actorOf(), note: note || '', at: nowStr() }
  }
  o.history.push({ version: o.history.length + 1, at: nowStr(), operator: actorOf(), summary: pass ? '验收通过，已归档' : `验收退回：${note || ''}` })
  return o
}

export function voidOrder(id, reason) {
  const o = orderById(id)
  if (!o) return null
  o.status = 'voided'
  o.voidInfo = { reason, operator: actorOf(), at: nowStr(), replacedBy: '' }
  o.history.push({ version: o.history.length + 1, at: nowStr(), operator: actorOf(), summary: `作废：${reason}` })
  return o
}

export function reviewRelocation(id, action, note) {
  const r = relocationById(id)
  if (!r) return null
  r.reviewer = actorOf()
  r.reviewNote = note || ''
  r.reviewedAt = nowStr()
  if (action === 'adopt') {
    r.status = 'adopted'
    r.transferRequestId = `TR-2026-${String(Number(r.id.slice(3)) + 1000)}`
    ensureTransferOf(r)
  } else if (action === 'return') {
    r.status = 'returned'
  } else {
    r.status = 'rejected'
  }
  return r
}

/* ============ 转移位申请（§3.4 采纳后） ============ */

export const TRANSFER_REQUESTS = reactive([])

function makeTransfer(sug) {
  const b = beaconOf(sug.beaconId)
  const tr = {
    id: sug.transferRequestId || 'TR-2026-' + String(Number(sug.id.slice(3)) + 1000),
    relocationId: sug.id,
    beaconId: sug.beaconId,
    beaconName: b.name,
    beaconNo: b.no,
    oldCoord: b.coord,
    candidate: sug.candidate,
    direction: sug.direction,
    distance: sug.distance,
    baseBatchId: sug.baseBatchId,
    compareBatchId: sug.compareBatchId,
    ruleId: sug.ruleId,
    ruleVersion: sug.ruleVersion,
    applicant: sug.reviewer || actorOf(),
    submittedAt: sug.reviewedAt || nowStr(),
    status: 'submitted',
    confirmNote: '',
    confirmedAt: '',
    confirmedBy: '',
    archiveUpdated: false,
    archiveUpdatedAt: '',
    evidenceIds: evidenceOf(sug.beaconId).map((e) => e.id)
  }
  sug.transferRequestId = tr.id
  TRANSFER_REQUESTS.unshift(tr)
  return tr
}

export function transferById(id) {
  return TRANSFER_REQUESTS.find((t) => t.id === id) || null
}

/** 采纳后进入转移位申请：按建议编号复用同一张申请单 */
export function ensureTransferOf(sug) {
  if (!sug) return null
  const exist = TRANSFER_REQUESTS.find((t) => t.relocationId === sug.id)
  if (exist) return exist
  return makeTransfer(sug)
}

/** 业务确认：只有通过才更新航标档案标位，并保留原标位为历史 */
export function confirmTransfer(id, pass, note) {
  const tr = transferById(id)
  if (!tr) return null
  tr.status = pass ? 'confirmed' : 'rejected'
  tr.confirmNote = note || ''
  tr.confirmedAt = nowStr()
  tr.confirmedBy = actorOf()
  const sug = relocationById(tr.relocationId)
  if (pass) {
    const b = BEACON_MAP[tr.beaconId]
    if (b) {
      b.coordHistory = b.coordHistory || []
      b.coordHistory.push({ at: nowStr(), from: b.coord, to: tr.candidate, transferId: tr.id, relocationId: tr.relocationId })
      b.coord = tr.candidate
    }
    if (sug) sug.status = 'confirmed'
    tr.archiveUpdated = true
    tr.archiveUpdatedAt = nowStr()
  } else if (sug) {
    sug.status = 'transferRejected'
  }
  return tr
}

/** 演示种子：已采纳的 RS-0006 已在转移位申请中 */
RELOCATION_SUGGESTIONS.filter((r) => r.status === 'adopted').forEach((r) => ensureTransferOf(r))

export function retryReplacementSync(id) {
  const r = replacementById(id)
  if (!r) return null
  r.sync.lastAt = nowStr()
  r.sync.status = 'synced'
  r.sync.reason = ''
  r.timeline.push({ at: nowStr(), operator: actorOf(), action: '同步重试', note: '同步成功' })
  return r
}

/** 授权人员复核后发起补办：补齐档案/位置/绑定同步，并记下复核意见与累计尝试次数 */
export function repairReplacementSync(id, note) {
  const r = replacementById(id)
  if (!r) return null
  const text = String(note || '').trim()
  if (!text) return { ok: false, reason: '请填写复核意见' }
  const objects = (r.sync.objects || []).join('、')
  r.sync.attempts = (r.sync.attempts || 1) + 1
  r.sync.lastAt = nowStr()
  r.sync.lastBy = actorOf()
  r.sync.status = 'synced'
  r.sync.reason = ''
  r.timeline.push({
    at: nowStr(),
    operator: actorOf(),
    action: '同步补办',
    note: `复核意见：${text}${objects ? `；已补齐 ${objects}` : ''}`
  })
  return { ok: true, r }
}

export function createReplacement(payload) {
  replaceNo += 1
  const id = `RP-2026-${String(replaceNo).padStart(3, '0')}`
  const b = beaconOf(payload.originalBeaconId)
  REPLACEMENTS.unshift({
    id, title: payload.title || `${b.name} 更换`, originalBeaconId: payload.originalBeaconId,
    newBeaconId: payload.newBeaconId || '', kind: payload.kind, status: 'pendingApprove',
    source: payload.source || '航标信息', sourceId: payload.sourceId || '', reason: payload.reason,
    reasonNote: payload.reasonNote || '', applyAt: nowStr(), applicant: actorOf(), approver: '',
    planAt: payload.planAt, actualStart: '', actualEnd: '', unit: payload.unit,
    nodes: { apply: { at: nowStr(), operator: actorOf(), note: '提交更换申请' } },
    values: [
      { field: 'code', suggest: payload.newBeaconId ? '新编码待登记' : `沿用 ${b.no}`, apply: '', actual: '', accept: '', note: '' },
      { field: 'coord', suggest: b.coord || '—', apply: '', actual: '', accept: '', note: '' },
      { field: 'type', suggest: b.type, apply: '', actual: '', accept: '', note: '' },
      { field: 'light', suggest: '—', apply: '', actual: '', accept: '', note: '' },
      { field: 'terminal', suggest: '—', apply: '', actual: '', accept: '', note: '' }
    ],
    materials: (payload.materials || []).map((m) => ({ ...m, issueNo: '', issueStatus: 'notIssued', voucher: '' })),
    recycle: { status: '未回收', list: '', operator: '', at: '', photos: [] },
    attachments: {}, timeline: [{ at: nowStr(), operator: actorOf(), action: '申请', note: '' }],
    sync: { status: 'synced', objects: [], reason: '', lastAt: '' }, returned: null,
    versions: [], returns: []
  })
  ensureReplacementMeta(REPLACEMENTS[0])
  return id
}

export function stepReplacement(id, action, payload) {
  const r = replacementById(id)
  if (!r) return null
  const p = payload || {}
  if (action === 'approve') {
    r.status = 'approved'
    r.approver = actorOf()
    r.nodes.approve = { at: nowStr(), operator: actorOf(), note: p.note || '' }
  } else if (action === 'dispatch') {
    r.status = 'dispatched'
    r.nodes.dispatch = { at: nowStr(), operator: actorOf(), note: p.note || '' }
  } else if (action === 'issue') {
    r.status = 'issuing'
    r.materials.forEach((m) => {
      m.issueNo = m.issueNo || `LY-${nowStr().slice(0, 10).replace(/-/g, '')}-${String(Math.floor(Math.random() * 90) + 10)}`
      m.issueStatus = 'issued'
    })
    r.nodes.issue = { at: nowStr(), operator: actorOf(), note: p.note || '物资领用登记完成' }
  } else if (action === 'execute') {
    r.status = 'executing'
    r.actualStart = r.actualStart || nowStr()
    r.nodes.execute = { at: nowStr(), operator: actorOf(), note: p.note || '' }
  } else if (action === 'accept') {
    if (p.pass) {
      r.status = 'archived'
      r.actualEnd = r.actualEnd || nowStr()
      r.nodes.accept = { at: nowStr(), operator: actorOf(), note: p.note || '' }
      r.nodes.archive = { at: nowStr(), operator: actorOf(), note: '完成归档' }
      r.sync = { status: 'synced', objects: [], reason: '', lastAt: nowStr() }
    } else {
      r.status = 'executing'
      r.returned = { reason: p.note || '', at: nowStr(), operator: actorOf() }
      r.nodes.accept = { at: nowStr(), operator: actorOf(), note: `退回：${p.note || ''}` }
    }
  } else if (action === 'archive') {
    r.status = 'archived'
    r.actualEnd = r.actualEnd || nowStr()
    r.nodes.archive = { at: nowStr(), operator: actorOf(), note: p.note || '完成归档' }
    r.sync = { status: 'pending', objects: ['航标档案', '航标位置', '终端绑定关系'], reason: '档案服务超时（E-5003），待重试', lastAt: nowStr() }
  } else if (action === 'return') {
    r.status = 'returned'
    r.returned = { reason: p.note || '', at: nowStr(), operator: actorOf() }
  }
  r.timeline.push({ at: nowStr(), operator: actorOf(), action: dLabel('REPLACE_STATUS', r.status), note: p.note || '' })
  return r
}

/* ============ 更换单：版本、退回记录与缺项校验 ============ */

const REPLACE_FIELDS = { code: '编码', coord: '坐标', type: '标体类型', light: '灯质灯色', terminal: '关联终端' }

function cloneDeep(o) {
  return JSON.parse(JSON.stringify(o == null ? null : o))
}

function replacementVersion(r, note) {
  return {
    v: (r.versions || []).length + 1,
    at: nowStr(),
    by: actorOf(),
    status: r.status,
    planAt: r.planAt || '',
    unit: r.unit || '',
    newBeaconId: r.newBeaconId || '',
    materials: cloneDeep(r.materials || []),
    values: cloneDeep(r.values || []),
    attachments: cloneDeep(r.attachments || {}),
    recycle: cloneDeep(r.recycle || {}),
    result: r.result || '',
    note: note || ''
  }
}

/** 旧种子没有版本/退回数组，首次访问时惰性补齐 */
export function ensureReplacementMeta(r) {
  if (!r) return r
  if (!Array.isArray(r.versions)) r.versions = [replacementVersion(r, '初始版本')]
  if (!Array.isArray(r.returns)) {
    r.returns = r.returned ? [{ reason: r.returned.reason, at: r.returned.at, by: r.returned.operator, stage: '审批', version: 1 }] : []
  }
  return r
}

function rowOf(r, field) {
  return (r.values || []).find((v) => v.field === field) || {}
}

/** 沿用原终端更换不必补终端；换体、新编码新设必须补 */
function needTerminal(r) {
  return r.kind !== 'keepIdentity'
}

/** 执行填报的缺项（提交验收前必须清零） */
export function missingReplacementFill(r) {
  ensureReplacementMeta(r)
  const out = []
  if (!String(rowOf(r, 'coord').actual || '').trim()) out.push('新标坐标')
  if (!String((r.recycle && r.recycle.list) || '').trim()) out.push('旧标回收清单')
  if ((((r.attachments || {}).photos) || []).length < 2) out.push('现场照片（至少 2 张）')
  if (needTerminal(r) && !String(((r.attachments || {}).terminal) || '').trim()) out.push('新标终端')
  if (!String(r.result || '').trim()) out.push('作业结果')
  return out
}

/** 验收前的数据缺项（物资单据、回收、坐标、终端核验） */
export function missingReplacementAccept(r) {
  ensureReplacementMeta(r)
  const out = []
  const mats = r.materials || []
  if (!mats.length) out.push('物资明细')
  else if (mats.some((m) => m.issueStatus !== 'issued')) out.push('物资领用与单据')
  if ((r.recycle || {}).status !== '已回收') out.push('旧标回收登记')
  if (!String(rowOf(r, 'coord').actual || '').trim()) out.push('新标坐标实测值')
  if (!((r.attachments || {}).photos || []).length) out.push('现场照片')
  if (needTerminal(r) && !String(((r.attachments || {}).terminal) || '').trim()) out.push('新标终端绑定')
  return out
}

/** 执行填报：可分批保存，返回还剩哪些缺项 */
export function saveReplacementFill(id, payload) {
  const r = ensureReplacementMeta(replacementById(id))
  if (!r) return { ok: false, missing: ['更换单'] }
  const p = payload || {}
  const setVal = (field, val) => {
    const row = (r.values || []).find((v) => v.field === field)
    if (row && val) row.actual = val
  }
  setVal('coord', p.coord)
  setVal('terminal', p.terminal)
  setVal('code', p.code)
  r.attachments = {
    ...(r.attachments || {}),
    coords: p.coord ? [p.coord] : (r.attachments || {}).coords || [],
    photos: p.photos || (r.attachments || {}).photos || [],
    terminal: p.terminal || (r.attachments || {}).terminal || '',
    verify: p.verify || (r.attachments || {}).verify || ''
  }
  if (p.recycleList) {
    r.recycle = { status: '已回收', list: p.recycleList, operator: actorOf(), at: nowStr(), photos: (p.photos || []).slice(0, 1) }
  }
  if (p.result) r.result = p.result
  r.nodes.execute = r.nodes.execute || { at: nowStr(), operator: actorOf(), note: '执行填报' }
  r.timeline.push({ at: nowStr(), operator: actorOf(), action: '执行填报', note: p.note || '' })
  return { ok: true, missing: missingReplacementFill(r) }
}

/** 提交验收：缺项时返回缺项清单，不流转 */
export function submitReplacementAccept(id, note) {
  const r = ensureReplacementMeta(replacementById(id))
  if (!r) return { ok: false, missing: ['更换单'] }
  const missing = missingReplacementFill(r)
  if (missing.length) return { ok: false, missing }
  r.status = 'toAccept'
  r.versions.push(replacementVersion(r, note || '提交验收'))
  r.nodes.accept = { at: nowStr(), operator: actorOf(), note: note || '提交验收' }
  r.timeline.push({ at: nowStr(), operator: actorOf(), action: '提交验收', note: note || '' })
  return { ok: true, missing: [] }
}

/** 验收：pass 前先核对缺项；退回则记入多轮退回并回到执行中 */
export function reviewReplacementAccept(id, pass, note) {
  const r = ensureReplacementMeta(replacementById(id))
  if (!r) return { ok: false, missing: ['更换单'] }
  if (pass) {
    const missing = missingReplacementAccept(r)
    if (missing.length) return { ok: false, missing }
    r.values.forEach((v) => { v.accept = v.actual || v.apply || v.suggest })
    r.status = 'archived'
    r.actualEnd = r.actualEnd || nowStr()
    r.nodes.accept = { at: nowStr(), operator: actorOf(), note: note || '' }
    r.nodes.archive = { at: nowStr(), operator: actorOf(), note: '完成归档' }
    r.sync = { status: 'synced', objects: [], reason: '', lastAt: nowStr() }
    r.versions.push(replacementVersion(r, note || '验收通过并归档'))
    r.timeline.push({ at: nowStr(), operator: actorOf(), action: '已归档', note: note || '验收通过' })
    return { ok: true, missing: [] }
  }
  if (!String(note || '').trim()) return { ok: false, missing: ['验收退回意见'] }
  r.status = 'executing'
  r.returned = { reason: note, at: nowStr(), operator: actorOf() }
  r.returns.push({ reason: note, at: nowStr(), by: actorOf(), stage: '验收', version: (r.versions || []).length })
  r.nodes.accept = { at: nowStr(), operator: actorOf(), note: `验收退回：${note}` }
  r.timeline.push({ at: nowStr(), operator: actorOf(), action: '验收退回', note })
  return { ok: true, missing: [] }
}

/** 审批退回：保留意见与当时版本号 */
export function returnReplacement(id, note) {
  const r = ensureReplacementMeta(replacementById(id))
  if (!r) return { ok: false, missing: ['更换单'] }
  if (!String(note || '').trim()) return { ok: false, missing: ['退回意见'] }
  r.status = 'returned'
  r.returned = { reason: note, at: nowStr(), operator: actorOf() }
  r.returns.push({ reason: note, at: nowStr(), by: actorOf(), stage: '审批', version: (r.versions || []).length })
  r.nodes.approve = { at: nowStr(), operator: actorOf(), note: `退回：${note}` }
  r.timeline.push({ at: nowStr(), operator: actorOf(), action: '退回', note })
  return { ok: true, missing: [] }
}

/** 重新提交申请：改申请值后生成新版本，回到待审批 */
export function resubmitReplacement(id, payload) {
  const r = ensureReplacementMeta(replacementById(id))
  if (!r) return { ok: false, missing: ['更换单'] }
  const p = payload || {}
  const missing = []
  if (!String(p.planAt || '').trim()) missing.push('计划时间')
  if (!String(p.unit || '').trim()) missing.push('作业单位')
  if (!(p.materials || []).length) missing.push('物资需求')
  if (r.kind === 'newCode' && !String(p.newBeaconId || '').trim()) missing.push('拟更换对象')
  if (missing.length) return { ok: false, missing }
  r.planAt = p.planAt
  r.unit = p.unit
  if (p.newBeaconId !== undefined) r.newBeaconId = p.newBeaconId || ''
  if (p.reasonNote !== undefined) r.reasonNote = p.reasonNote
  r.materials = (p.materials || []).map((m) => ({ ...m, issueNo: '', issueStatus: 'notIssued', voucher: '' }))
  r.status = 'pendingApprove'
  r.returned = null
  r.versions.push(replacementVersion(r, p.note || '重新提交'))
  r.timeline.push({ at: nowStr(), operator: actorOf(), action: '重新提交', note: p.note || '' })
  return { ok: true, missing: [] }
}

/** 最新版本相对上一版本的变更（用于「重新提交展示变更」） */
export function replacementVersionDiff(r) {
  ensureReplacementMeta(r)
  const vs = r.versions || []
  if (vs.length < 2) return []
  const a = vs[vs.length - 2]
  const b = vs[vs.length - 1]
  const out = []
  const cmp = (label, x, y) => {
    const sx = String(x == null ? '' : x)
    const sy = String(y == null ? '' : y)
    if (sx !== sy) out.push({ label, from: sx || '—', to: sy || '—' })
  }
  cmp('计划时间', a.planAt, b.planAt)
  cmp('作业单位', a.unit, b.unit)
  cmp('拟更换对象', a.newBeaconId, b.newBeaconId)
  cmp('物资项数', (a.materials || []).length, (b.materials || []).length)
  const pack = (v) => {
    const m = {}
    ;(v.values || []).forEach((x) => { m[x.field] = x.actual || x.apply || '' })
    return m
  }
  const av = pack(a)
  const bv = pack(b)
  Object.keys(REPLACE_FIELDS).forEach((f) => { if ((av[f] || '') !== (bv[f] || '')) out.push({ label: REPLACE_FIELDS[f], from: av[f] || '—', to: bv[f] || '—' }) })
  cmp('现场照片数', ((a.attachments || {}).photos || []).length, ((b.attachments || {}).photos || []).length)
  cmp('旧标回收清单', (a.recycle || {}).list, (b.recycle || {}).list)
  cmp('作业结果', a.result, b.result)
  return out
}

/* ============ 作业类型提交校验（§9.8） ============ */

export const SUBMIT_REQUIREMENTS = {
  设标: ['现场照片', '坐标记录'],
  日常巡检: ['巡检记录'],
  清洁保养: ['保养前后照片'],
  器材更换: ['器材凭证', '更换照片'],
  故障维修: ['故障与修复照片'],
  移位调整: ['现场照片', '新旧坐标'],
  失常恢复: ['恢复前后照片'],
  应急抢修: ['抢修记录', '现场照片'],
  撤除: ['撤除照片', '回收清单']
}

export function missingAttachments(order) {
  const need = SUBMIT_REQUIREMENTS[order.type] || []
  const have = (order.attachments || []).filter((a) => a.status === 'uploaded')
  return need.filter((n) => !have.some((a) => (a.kind || '').indexOf(n) >= 0 || (a.name || '').indexOf(n) >= 0))
}

export function missingChangesBasis(order) {
  return (order.changes || []).filter((c) => !c.basis)
}

/* ============ 物资库（器材明细可选编码） ============ */

export const MATERIALS = [
  { code: 'WL-1001', name: 'LED 一体化航标灯', spec: 'HL-3 型', unit: '套', stock: 24 },
  { code: 'WL-1002', name: '太阳能板', spec: '80W', unit: '块', stock: 36 },
  { code: 'WL-1003', name: '免维护蓄电池', spec: '12V 100Ah', unit: '只', stock: 52 },
  { code: 'WL-1004', name: '遥测终端', spec: 'HT-200', unit: '台', stock: 18 },
  { code: 'WL-1005', name: '航标锚链', spec: 'Φ22mm', unit: '节', stock: 60 },
  { code: 'WL-1006', name: '浮鼓', spec: 'FB-1.8', unit: '个', stock: 12 },
  { code: 'WL-1007', name: '灯器支架', spec: '不锈钢', unit: '套', stock: 30 },
  { code: 'WL-1008', name: '反光贴', spec: '红白', unit: '卷', stock: 48 }
]


/* 种子补版本/退回结构（惰性函数统一处理，启动时补一次即可） */
REPLACEMENTS.forEach((r) => ensureReplacementMeta(r))
