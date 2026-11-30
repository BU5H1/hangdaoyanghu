// 维修技改预测分析 · 前端演示数据层
//
// 为什么数据在前端：后端 mro/repair-forecast 目前只有通用 CRUD 与种子数据，
// 而「发起预测 → 资料就绪检查 → 生成建议 → 方案比选/证据估算 → 提交评审 → 采纳/退回/不采纳
// → 引用至计划 → 调整生成新版本」是一条需要连续操作才能演示的流程，原型阶段由前端 mock 承载。
// 只把预测任务、评审与引用状态写入 localStorage，证据序列按任务确定性生成，刷新后一致。

import { SHIPS, getShip, gradeMeta, currentUser, permissions } from './tech-status-eval'

const STORE_KEY = 'yh_repair_forecast_v1'
const STORE_VER = 1

export const TODAY = '2026-11-30'
export const CUTOFF_LABEL = '2026-11-30 23:59'
export const RULE_VERSION = 'RF-2026 v1.3'

// ---------------- 字典 ----------------

export const ADVICE_TYPES = [
  { key: 'repair', label: '维修', color: '#2f7dfa' },
  { key: 'overhaul', label: '大修', color: '#e6a23c' },
  { key: 'upgrade', label: '更新改造', color: '#8b5cf6' }
]

export const PRIORITIES = [
  { key: 'high', label: '高', type: 'danger' },
  { key: 'mid', label: '中', type: 'warning' },
  { key: 'low', label: '低', type: 'info' }
]

export const REVIEW_STATUS = {
  missing: { label: '待补资料', type: 'info' },
  generated: { label: '已生成', type: '' },
  review: { label: '待评审', type: 'warning' },
  adopted: { label: '已采纳', type: 'success' },
  rejected: { label: '不采纳', type: 'danger' },
  returned: { label: '退回补充', type: 'warning' }
}

export const DATA_STATUS = {
  complete: { label: '资料齐全', type: 'success' },
  partial: { label: '部分缺项', type: 'warning' },
  pending: { label: '待补资料', type: 'info' }
}

export const BUDGET_STATUS = {
  estimated: { label: '估算', type: 'warning' },
  verified: { label: '已核实', type: 'success' },
  pending: { label: '待补', type: 'danger' }
}

const RANK = { high: 3, mid: 2, low: 1 }

export const PERIODS = [
  { key: '6m', label: '近 6 个月', months: 6 },
  { key: '12m', label: '近 12 个月', months: 12 },
  { key: 'year', label: '本年度', months: 11 }
]

export const RULES = [
  { key: 'rl-me', label: '主机大修判定规则 RL-ME-2026 v2', devices: ['main'] },
  { key: 'rl-aux', label: '发电机组与辅机维修规则 RL-AUX-2026 v1', devices: ['aux'] },
  { key: 'rl-deck', label: '甲板机械与舵机规则 RL-DECK-2026 v1', devices: ['steer', 'windlass', 'hyd'] },
  { key: 'rl-nav', label: '导航设备更新改造规则 RL-NAV-2026 v1', devices: ['nav'] },
  { key: 'rl-hull', label: '船体结构更新改造规则 RL-HULL-2026 v1', devices: ['hull'] }
]

export const DEVICE_SYSTEMS = [
  { key: 'main', label: '主机', evalKey: 'main-1' },
  { key: 'aux', label: '发电机组', evalKey: 'aux-1' },
  { key: 'steer', label: '舵机', evalKey: null },
  { key: 'windlass', label: '锚机', evalKey: null },
  { key: 'hyd', label: '液压系统', evalKey: null },
  { key: 'nav', label: '导航设备', evalKey: 'nav-ais' },
  { key: 'hull', label: '船体结构', evalKey: 'hull-plate' }
]

export const COST_CATEGORIES = ['备件', '人工', '坞修船坞', '外协', '运输', '检验', '其他']

export const READINESS_ITEMS = [
  { key: 'eval', label: '最近技术状态评估' },
  { key: 'fault', label: '故障与维修记录' },
  { key: 'hours', label: '运行小时与工况' },
  { key: 'constraint', label: '计划与禁航约束' },
  { key: 'price', label: '费用基准库' }
]

export function priorityMeta(key) {
  return PRIORITIES.find((p) => p.key === key) || PRIORITIES[1]
}
export function adviceTypeMeta(key) {
  return ADVICE_TYPES.find((t) => t.key === key) || { key, label: key, color: '#909399' }
}
export function deviceMeta(key) {
  return DEVICE_SYSTEMS.find((d) => d.key === key) || { key, label: key, evalKey: null }
}
export function reviewMeta(key) {
  return REVIEW_STATUS[key] || { label: key, type: '' }
}
export function dataMeta(key) {
  return DATA_STATUS[key] || { label: key, type: '' }
}
export function budgetMeta(key) {
  return BUDGET_STATUS[key] || BUDGET_STATUS.estimated
}
export function ruleOf(deviceKey) {
  return RULES.find((r) => r.devices.includes(deviceKey)) || RULES[0]
}
export function periodMeta(key) {
  return PERIODS.find((p) => p.key === key) || PERIODS[1]
}

// ---------------- 工具 ----------------

function pad2(n) {
  return String(n).padStart(2, '0')
}
function hash(text) {
  let h = 2166136261
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}
function mulberry32(seed) {
  let t = seed >>> 0
  return function rand() {
    t += 0x6d2b79f5
    let r = Math.imul(t ^ (t >>> 15), t | 1)
    r ^= r + Math.imul(r ^ (r >>> 7), r | 61)
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296
  }
}
function r2(n) {
  return Math.round(n * 100) / 100
}

// 12 个月历史 + 4 个月未来（用于承载计划约束窗口）
function buildAxis() {
  const out = []
  let y = 2025
  let m = 12
  for (let i = 0; i < 16; i += 1) {
    out.push({ label: y + '-' + pad2(m), future: i >= 12 })
    m += 1
    if (m > 12) {
      m = 1
      y += 1
    }
  }
  return out
}
const AXIS = buildAxis()

function buildEvidence(task) {
  const rand = mulberry32(hash(task.id))
  const faults = []
  const scores = []
  AXIS.forEach((p) => {
    if (p.future) {
      faults.push(null)
      scores.push(null)
      return
    }
    faults.push(Math.round(rand() * 4) + (task.seedFaultBase || 1))
    scores.push(Math.round(62 + rand() * 24))
  })
  return {
    period: { from: '2025-12-01', to: '2026-11-30', label: '2025-12-01 ~ 2026-11-30' },
    faultSamples: faults.filter((n) => n !== null).reduce((a, b) => a + b, 0),
    axis: AXIS.map((p) => p.label),
    faults,
    scores,
    constraints: task.constraints || [{ label: '计划坞修窗口', from: '2027-03', to: '2027-04', months: 1 }],
    basis: task.basis || [],
    missing: task.evidenceMissing || [],
    latestEval: null
  }
}

// ---------------- 种子 ----------------

function cost(planId, seq, cat, item, qty, min, max, source, asOf, opt) {
  const o = opt || {}
  return {
    id: planId + '-c' + seq,
    planId,
    cat,
    item,
    qty,
    price: o.missing ? null : { min, max },
    source: o.missing ? (source || '费用基准库（缺少报价）') : source,
    asOf: asOf || '2026-10-31',
    missing: !!o.missing,
    note: o.note || ''
  }
}

function planSeed(taskId, seq, type, o) {
  return {
    id: taskId + '-p' + seq,
    type,
    content: o.content,
    trigger: o.trigger,
    priority: o.priority || 'mid',
    window: o.window,
    stopDays: o.stopDays,
    impact: o.impact,
    verified: !!o.verified,
    costs: []
  }
}

function gradeOf(ship, deviceKey) {
  const meta = deviceMeta(deviceKey)
  const hit = meta.evalKey && ship.grades && ship.grades[meta.evalKey]
  if (!hit) return { key: 'missing', label: '证据不足', score: null }
  const gm = gradeMeta(hit[0])
  return { key: hit[0], label: gm.label, score: hit[1] }
}

function task(seed) {
  const t = { ...seed }
  t.evidence = buildEvidence(t)
  t.evidence.latestEval = gradeOf(getShip(t.shipId), t.deviceKey)
  return t
}

function tlSeed(at, actor, action, opinion) {
  return { at, actor, action, opinion: opinion || '' }
}

function seedTasks() {
  const list = []

  // 1) 原型示例：示例测量船 主机大修（维修/大修两方案、待确认估算、待评审）
  const t1 = task({
    id: 'rf-2026-11-001',
    no: 'RF-2026-11-001',
    shipId: 's-measure',
    deviceKey: 'main',
    periodKey: '12m',
    ruleKey: 'rl-me',
    at: '2026-11-18 09:12',
    versionNo: 1,
    seedFaultBase: 2,
    evidenceMissing: ['2026-11 缸套磨损测量记录（未上传）', '主机拆检照片（待复核）'],
    basis: [
      '主机最近评估等级：异常（46 分），缸套磨损速率超阈值',
      '近 12 个月故障 21 次，其中 5 次为高压油泵/喷油器故障',
      '运行小时 21,860 h，距上次大修 9,400 h（大修间隔 12,000 h）',
      { label: '主机大修判定规则', version: 'RL-ME-2026 v2' }
    ],
    constraints: [
      { label: '计划坞修窗口', from: '2027-03-05', to: '2027-03-26', months: 1 },
      { label: '春运禁航保障期', from: '2027-01-20', to: '2027-02-10', months: 1 }
    ],
    review: {
      status: 'review',
      reviewer: '中心管理员',
      at: '2026-11-19 10:20',
      opinion: '方案可取，大修预算需补船厂报价后再评审。',
      timeline: [
        tlSeed('2026-11-18 09:12', '系统', '生成建议', '按 RL-ME-2026 v2 生成 2 个候选方案'),
        tlSeed('2026-11-18 09:40', '中心管理员', '提交评审', '大修方案待补船厂报价'),
        tlSeed('2026-11-19 10:20', '中心管理员', '评审意见', '方案可取，大修预算需补船厂报价后再评审。')
      ]
    },
    references: [],
    versions: [{ version: 1, at: '2026-11-18 09:12', status: 'review', note: '首版建议' }]
  })
  t1.plans = [
    planSeed(t1.id, 1, 'repair', {
      content: '更换高压油泵柱塞、出油阀与喷油器总成，清洗燃油系统并做负荷试验',
      trigger: '缸套磨损速率超阈值 + 近 6 个月 3 次高压油泵故障',
      priority: 'high',
      window: { label: '2026-12-10 ~ 2026-12-20', from: '2026-12-10', to: '2026-12-20' },
      stopDays: 3,
      impact: '影响 1 个航次；主机功率受限 10%，可维持基本作业'
    }),
    planSeed(t1.id, 2, 'overhaul', {
      content: '主机整机解体大修：缸套/活塞/轴瓦更换，曲轴检测，机架找正，坞内试车',
      trigger: '距上次大修 9,400 h + 评估异常（46 分）',
      priority: 'high',
      window: { label: '2027-03-05 ~ 2027-03-26', from: '2027-03-05', to: '2027-03-26' },
      stopDays: 21,
      impact: '与坞修同步，停用 21 天；需提前安排替代运力'
    })
  ]
  t1.plans[0].costs = [
    cost(t1.plans[0].id, 1, '备件', '高压油泵柱塞/出油阀组件', 1, 4.2, 4.8, '备件价格库 2026-Q3', '2026-10-31'),
    cost(t1.plans[0].id, 2, '备件', '喷油器总成', 6, 0.9, 1.15, '备件价格库 2026-Q3', '2026-10-31'),
    cost(t1.plans[0].id, 3, '人工', '轮机班检修工时', 1, 2.6, 3.2, '工时定额 2026 版', '2026-10-31'),
    cost(t1.plans[0].id, 4, '检验', '负荷试验与探伤', 1, 1.1, 1.4, '检验机构报价（2026-09）', '2026-09-20'),
    cost(t1.plans[0].id, 5, '其他', '耗材与清洗', 1, 0.5, 0.7, '历史同类项目均值', '2026-10-31')
  ]
  t1.plans[1].costs = [
    cost(t1.plans[1].id, 1, '备件', '缸套/活塞/轴瓦成套', 1, 38, 42, '备件价格库 2026-Q3', '2026-10-31'),
    cost(t1.plans[1].id, 2, '坞修船坞', '坞内占坞 21 天', 21, 0.55, 0.65, '船厂坞期报价（2026-08）', '2026-08-15'),
    cost(t1.plans[1].id, 3, '外协', '曲轴检测与机架找正', 1, 0, 0, '', '2026-10-31', { missing: true, note: '船厂报价未回，待补' }),
    cost(t1.plans[1].id, 4, '人工', '拆装与调试工时', 1, 9, 11, '工时定额 2026 版', '2026-10-31'),
    cost(t1.plans[1].id, 5, '检验', '坞内试车与验收', 1, 2.2, 2.8, '检验机构报价（2026-09）', '2026-09-20')
  ]
  list.push(t1)

  // 2) 待评审（可操作）
  const t2 = task({
    id: 'rf-2026-11-007',
    no: 'RF-2026-11-007',
    shipId: 's-sanya',
    deviceKey: 'hyd',
    periodKey: '12m',
    ruleKey: 'rl-deck',
    at: '2026-11-24 10:30',
    versionNo: 1,
    seedFaultBase: 1,
    evidenceMissing: ['液压系统压力曲线（只有月度点检值）'],
    basis: [
      '近 12 个月液压系统故障 11 次，3 次导致抓斗动作迟滞',
      '液压油检测：水分 0.12%（限值 0.1%），颗粒度 NAS 9 级',
      '最近评估未单独覆盖液压系统，按辅机段评估 86 分参考'
    ],
    constraints: [{ label: '计划坞修窗口', from: '2027-03-05', to: '2027-03-26', months: 1 }],
    review: {
      status: 'review',
      reviewer: '中心管理员',
      at: '2026-11-24 14:10',
      opinion: '同意按维修处理，建议先换油并清洗滤器，窗口与坞修错开。',
      timeline: [
        tlSeed('2026-11-24 10:30', '系统', '生成建议', '按 RL-DECK-2026 v1 生成维修方案'),
        tlSeed('2026-11-24 14:10', '中心管理员', '提交评审', '建议与 12 月上坞计划错开')
      ]
    },
    references: [],
    versions: [{ version: 1, at: '2026-11-24 10:30', status: 'review', note: '首版建议' }]
  })
  t2.plans = [
    planSeed(t2.id, 1, 'repair', {
      content: '更换液压油、清洗吸油/回油滤器，检修主阀组与油缸密封',
      trigger: '油液水分超限 + 抓斗动作迟滞 3 次',
      priority: 'mid',
      window: { label: '2026-12-15 ~ 2026-12-22', from: '2026-12-15', to: '2026-12-22' },
      stopDays: 2,
      impact: '停用 2 天，可安排在非作业高峰'
    })
  ]
  t2.plans[0].costs = [
    cost(t2.plans[0].id, 1, '备件', '液压油（46# 抗磨）', 800, 0.0018, 0.0022, '物资采购价 2026-09', '2026-09-30'),
    cost(t2.plans[0].id, 2, '备件', '滤器与密封件', 1, 1.1, 1.4, '备件价格库 2026-Q3', '2026-10-31'),
    cost(t2.plans[0].id, 3, '人工', '液压班检修工时', 1, 1.2, 1.6, '工时定额 2026 版', '2026-10-31')
  ]
  list.push(t2)

  // 3) 已采纳 + 引用（采纳后调整出 v2，引用仍显示 v1 并提示替换）
  const t3 = task({
    id: 'rf-2026-11-003',
    no: 'RF-2026-11-003',
    shipId: 's-dongfang',
    deviceKey: 'steer',
    periodKey: '6m',
    ruleKey: 'rl-deck',
    at: '2026-11-20 11:05',
    versionNo: 2,
    seedFaultBase: 1,
    evidenceMissing: [],
    basis: [
      '舵机近 6 个月故障 5 次，2 次舵角反馈失步',
      '原装舵机已使用 12 年，备件停产',
      '更新改造预算按 2026 年船厂报价测算'
    ],
    constraints: [{ label: '计划坞修窗口', from: '2027-03-05', to: '2027-03-26', months: 1 }],
    review: {
      status: 'adopted',
      reviewer: '中心管理员',
      at: '2026-11-23 09:10',
      opinion: '同意按更新改造纳入 2027 年度计划，按 v2 窗口执行。',
      timeline: [
        tlSeed('2026-11-20 11:05', '系统', '生成建议', '生成更新改造方案'),
        tlSeed('2026-11-20 15:00', '中心管理员', '提交评审', '建议坞修期同步实施'),
        tlSeed('2026-11-21 09:30', '中心管理员', '采纳', '同意按更新改造纳入 2027 年度计划'),
        tlSeed('2026-11-21 10:05', '中心管理员', '引用至计划', '已引用至 MP-2027-014（引用 v1）'),
        tlSeed('2026-11-22 16:20', '中心管理员', '调整生成新版本', '窗口改为 2027-03-10 起，生成 v2 并重新提交评审'),
        tlSeed('2026-11-23 09:10', '中心管理员', '采纳', 'v2 评审通过，按新窗口执行')
      ]
    },
    references: [
      {
        id: 'ref-1',
        planNo: 'MP-2027-014',
        planName: '2027 年度维保计划',
        refVersion: 1,
        at: '2026-11-21 10:05',
        replacedBy: 2,
        note: '建议窗口调整，已按 v2 重新提交；计划仍显示原引用 v1，待计划侧确认替换。'
      }
    ],
    versions: [
      { version: 1, at: '2026-11-20 11:05', status: 'adopted', note: '首版建议（已引用）' },
      { version: 2, at: '2026-11-22 16:20', status: 'adopted', note: '窗口调整为 2027-03-10 起' }
    ]
  })
  t3.plans = [
    planSeed(t3.id, 1, 'upgrade', {
      content: '舵机整体更新为电液伺服舵机，配套更换舵角反馈与控制系统',
      trigger: '原装舵机 12 年 + 备件停产 + 6 个月 5 次故障',
      priority: 'high',
      window: { label: '2027-03-10 ~ 2027-03-24', from: '2027-03-10', to: '2027-03-24' },
      stopDays: 12,
      impact: '与坞修同步，停用 12 天；需提前排替代船',
      verified: true
    })
  ]
  t3.plans[0].costs = [
    cost(t3.plans[0].id, 1, '备件', '电液伺服舵机成套', 1, 86, 92, '船厂报价 2026-08', '2026-08-20'),
    cost(t3.plans[0].id, 2, '外协', '安装调试与码头试验', 1, 12, 14, '船厂报价 2026-08', '2026-08-20'),
    cost(t3.plans[0].id, 3, '坞修船坞', '坞内占坞 12 天', 12, 0.55, 0.65, '船厂坞期报价 2026-08', '2026-08-20'),
    cost(t3.plans[0].id, 4, '检验', '舵机性能验收', 1, 1.2, 1.6, '检验机构报价 2026-09', '2026-09-20')
  ]
  list.push(t3)

  // 4) 退回补充
  const t4 = task({
    id: 'rf-2026-11-004',
    no: 'RF-2026-11-004',
    shipId: 's-lingao',
    deviceKey: 'windlass',
    periodKey: '6m',
    ruleKey: 'rl-deck',
    at: '2026-11-22 08:45',
    versionNo: 1,
    seedFaultBase: 1,
    evidenceMissing: ['最近两次锚机故障记录', '锚机负荷试验报告'],
    basis: ['锚机近 6 个月故障 2 次，制动器打滑 1 次', '最近评估未覆盖锚机'],
    constraints: [{ label: '计划坞修窗口', from: '2027-03-05', to: '2027-03-26', months: 1 }],
    review: {
      status: 'returned',
      reviewer: '中心管理员',
      at: '2026-11-22 16:40',
      opinion: '需补充最近两次故障记录与负荷试验报告后再评审。',
      timeline: [
        tlSeed('2026-11-22 08:45', '系统', '生成建议', '生成锚机制动器维修方案'),
        tlSeed('2026-11-22 16:40', '中心管理员', '退回补充', '需补充最近两次故障记录与负荷试验报告后再评审。')
      ]
    },
    references: [],
    versions: [{ version: 1, at: '2026-11-22 08:45', status: 'returned', note: '首版建议（被退回）' }]
  })
  t4.plans = [
    planSeed(t4.id, 1, 'repair', {
      content: '更换锚机制动带与液压释放阀，做负荷试验',
      trigger: '制动器打滑 + 2 次故障',
      priority: 'mid',
      window: { label: '2026-12-18 ~ 2026-12-24', from: '2026-12-18', to: '2026-12-24' },
      stopDays: 2,
      impact: '停用 2 天，需临时调整靠泊计划'
    })
  ]
  t4.plans[0].costs = [
    cost(t4.plans[0].id, 1, '备件', '制动带与释放阀', 1, 2.4, 3.0, '备件价格库 2026-Q3', '2026-10-31'),
    cost(t4.plans[0].id, 2, '人工', '甲板机械班工时', 1, 1.0, 1.3, '工时定额 2026 版', '2026-10-31'),
    cost(t4.plans[0].id, 3, '检验', '负荷试验', 1, 0.6, 0.8, '检验机构报价 2026-09', '2026-09-20')
  ]
  list.push(t4)

  // 5) 不采纳
  const t5 = task({
    id: 'rf-2026-11-005',
    no: 'RF-2026-11-005',
    shipId: 's-chengmai',
    deviceKey: 'aux',
    periodKey: '12m',
    ruleKey: 'rl-aux',
    at: '2026-11-19 14:20',
    versionNo: 1,
    seedFaultBase: 1,
    evidenceMissing: [],
    basis: ['发电机组运行 8,900 h（大修阈值 12,000 h）', '近 12 个月故障 3 次，均为传感器类'],
    constraints: [{ label: '计划坞修窗口', from: '2027-03-05', to: '2027-03-26', months: 1 }],
    review: {
      status: 'rejected',
      reviewer: '中心管理员',
      at: '2026-11-20 09:00',
      opinion: '运行小时未达阈值，先按维修跟踪，不纳入大修。',
      timeline: [
        tlSeed('2026-11-19 14:20', '系统', '生成建议', '生成发电机组大修方案'),
        tlSeed('2026-11-20 09:00', '中心管理员', '不采纳', '运行小时未达阈值，先按维修跟踪，不纳入大修。')
      ]
    },
    references: [],
    versions: [{ version: 1, at: '2026-11-19 14:20', status: 'rejected', note: '首版建议（不采纳）' }]
  })
  t5.plans = [
    planSeed(t5.id, 1, 'overhaul', {
      content: '发电机组整机大修：缸头、活塞环、轴瓦更换，调速器校验',
      trigger: '按运行小时周期预防（未达阈值，系统按趋势提示）',
      priority: 'low',
      window: { label: '2027-03-05 ~ 2027-03-20', from: '2027-03-05', to: '2027-03-20' },
      stopDays: 14,
      impact: '停用 14 天，需岸电/备用机组保障'
    })
  ]
  t5.plans[0].costs = [
    cost(t5.plans[0].id, 1, '备件', '缸头/活塞环/轴瓦成套', 1, 18, 21, '备件价格库 2026-Q3', '2026-10-31'),
    cost(t5.plans[0].id, 2, '人工', '大修工时', 1, 6, 7.5, '工时定额 2026 版', '2026-10-31')
  ]
  list.push(t5)

  // 6) 待补资料（设备未纳入最近评估，资料就绪不足）
  const t6 = task({
    id: 'rf-2026-11-006',
    no: 'RF-2026-11-006',
    shipId: 's-measure',
    deviceKey: 'hyd',
    periodKey: '6m',
    ruleKey: 'rl-deck',
    at: '2026-11-26 15:40',
    versionNo: 1,
    seedFaultBase: 1,
    evidenceMissing: ['液压系统最近评估（未纳入评估范围）', '近 6 个月压力/流量记录'],
    basis: ['该设备未纳入最近一次技术状态评估', '仅有月度点检记录，无连续压力曲线'],
    constraints: [{ label: '计划坞修窗口', from: '2027-03-05', to: '2027-03-26', months: 1 }],
    review: {
      status: 'missing',
      reviewer: '',
      at: '',
      opinion: '资料未就绪：缺最近评估与连续运行记录，补齐后可重试生成。',
      timeline: [
        tlSeed('2026-11-26 15:40', '系统', '生成建议', '资料就绪 3/5，未生成完整建议'),
        tlSeed('2026-11-26 15:41', '系统', '待补资料', '缺最近评估与液压系统连续记录')
      ]
    },
    references: [],
    versions: [{ version: 1, at: '2026-11-26 15:40', status: 'missing', note: '资料未就绪' }]
  })
  t6.plans = []
  list.push(t6)

  // 7) 已采纳、预算已核实
  const t7 = task({
    id: 'rf-2026-10-001',
    no: 'RF-2026-10-001',
    shipId: 's-sanya',
    deviceKey: 'main',
    periodKey: '12m',
    ruleKey: 'rl-me',
    at: '2026-10-08 09:35',
    versionNo: 1,
    seedFaultBase: 1,
    evidenceMissing: [],
    basis: ['主机评估正常（81 分）', '按 2,000 h 保养节点提示燃油系统检修', '费用引用 2026 年实际结算单'],
    constraints: [{ label: '计划坞修窗口', from: '2027-03-05', to: '2027-03-26', months: 1 }],
    review: {
      status: 'adopted',
      reviewer: '中心管理员',
      at: '2026-10-10 11:00',
      opinion: '按维修方案执行，费用以实际结算核实。',
      timeline: [
        tlSeed('2026-10-08 09:35', '系统', '生成建议', '生成燃油系统维修方案'),
        tlSeed('2026-10-10 11:00', '中心管理员', '采纳', '按维修方案执行'),
        tlSeed('2026-10-10 11:05', '中心管理员', '引用至计划', '已引用至 MP-2026-118')
      ]
    },
    references: [
      { id: 'ref-2', planNo: 'MP-2026-118', planName: '2026 年四季度维保计划', refVersion: 1, at: '2026-10-10 11:05', replacedBy: null, note: '' }
    ],
    versions: [{ version: 1, at: '2026-10-08 09:35', status: 'adopted', note: '首版建议（已引用）' }]
  })
  t7.plans = [
    planSeed(t7.id, 1, 'repair', {
      content: '燃油系统检修：更换滤器、清洗油柜、校验高压油泵',
      trigger: '2,000 h 保养节点 + 滤器压差报警',
      priority: 'mid',
      window: { label: '2026-10-20 ~ 2026-10-26', from: '2026-10-20', to: '2026-10-26' },
      stopDays: 2,
      impact: '停用 2 天，影响 1 个航次',
      verified: true
    })
  ]
  t7.plans[0].costs = [
    cost(t7.plans[0].id, 1, '备件', '滤器与密封件', 1, 0.8, 0.95, '2026-10 实际结算单', '2026-10-28'),
    cost(t7.plans[0].id, 2, '人工', '轮机班工时', 1, 1.1, 1.25, '2026-10 实际结算单', '2026-10-28'),
    cost(t7.plans[0].id, 3, '检验', '油泵校验', 1, 0.5, 0.6, '2026-10 实际结算单', '2026-10-28')
  ]
  list.push(t7)

  // 8) 最新生成（默认查看）
  const t8 = task({
    id: 'rf-2026-11-008',
    no: 'RF-2026-11-008',
    shipId: 's-dongfang',
    deviceKey: 'main',
    periodKey: '12m',
    ruleKey: 'rl-me',
    at: '2026-11-30 09:20',
    versionNo: 1,
    seedFaultBase: 1,
    evidenceMissing: ['2026-11 机油光谱分析（待出报告）'],
    basis: ['主机评估优良（93 分）', '距上次大修 6,200 h', '近 12 个月故障 7 次，无重大故障'],
    constraints: [{ label: '计划坞修窗口', from: '2027-03-05', to: '2027-03-26', months: 1 }],
    review: {
      status: 'generated',
      reviewer: '',
      at: '',
      opinion: '',
      timeline: [tlSeed('2026-11-30 09:20', '系统', '生成建议', '按 RL-ME-2026 v2 生成大修建议（估算）')]
    },
    references: [],
    versions: [{ version: 1, at: '2026-11-30 09:20', status: 'generated', note: '首版建议' }]
  })
  t8.plans = [
    planSeed(t8.id, 1, 'overhaul', {
      content: '主机计划性大修：按 12,000 h 周期安排，拆检缸套与轴瓦',
      trigger: '距下次大修节点 5,800 h，趋势提示提前安排',
      priority: 'mid',
      window: { label: '2027-03-05 ~ 2027-03-24', from: '2027-03-05', to: '2027-03-24' },
      stopDays: 18,
      impact: '与坞修同步，停用 18 天'
    })
  ]
  t8.plans[0].costs = [
    cost(t8.plans[0].id, 1, '备件', '缸套/活塞环成套', 1, 26, 30, '备件价格库 2026-Q3', '2026-10-31'),
    cost(t8.plans[0].id, 2, '坞修船坞', '坞内占坞 18 天', 18, 0.55, 0.65, '船厂坞期报价 2026-08', '2026-08-15'),
    cost(t8.plans[0].id, 3, '人工', '拆装调试工时', 1, 8, 9.5, '工时定额 2026 版', '2026-10-31')
  ]
  list.push(t8)

  return list
}

// ---------------- 存储 ----------------

const state = { loaded: false, data: null }

function seed() {
  return { ver: STORE_VER, tasks: seedTasks() }
}

function load() {
  if (state.loaded) return state.data
  let data = null
  try {
    const raw = localStorage.getItem(STORE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (parsed && parsed.ver === STORE_VER && Array.isArray(parsed.tasks)) data = parsed
    }
  } catch (e) {
    data = null
  }
  if (!data) {
    data = seed()
    persist(data)
  }
  state.data = data
  state.loaded = true
  return data
}

function persist(data) {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(data))
  } catch (e) {
    // ignore
  }
}

function nowLabel() {
  return '2026-11-30 16:40'
}

function touch(data) {
  persist(data)
}

function findTask(data, id) {
  return data.tasks.find((t) => t.id === id) || null
}

// ---------------- 计算 ----------------

function sumCosts(rows) {
  let min = 0
  let max = 0
  let hasMissing = false
  rows.forEach((r) => {
    if (r.missing || !r.price) {
      hasMissing = true
      return
    }
    min += r.qty * r.price.min
    max += r.qty * r.price.max
  })
  return { min: r2(min), max: r2(max), hasMissing }
}

function planBudget(plan) {
  const s = sumCosts(plan.costs || [])
  const status = s.hasMissing ? 'pending' : plan.verified ? 'verified' : 'estimated'
  const text = s.hasMissing && s.max === 0 ? '待补' : s.min + '~' + s.max
  return { ...s, status, text }
}

function taskEstimate(task) {
  const plans = task.plans || []
  if (!plans.length) return { min: null, max: null, status: 'pending', text: '待补' }
  const budgets = plans.map(planBudget)
  const valid = budgets.filter((b) => b.max > 0)
  const min = valid.length ? Math.min(...valid.map((b) => b.min)) : null
  const max = Math.max(...budgets.map((b) => b.max))
  const status = budgets.some((b) => b.status === 'pending')
    ? 'pending'
    : budgets.every((b) => b.status === 'verified')
      ? 'verified'
      : 'estimated'
  return {
    min,
    max,
    status,
    text: min === null ? max + ' 万元' : min + '~' + max + ' 万元'
  }
}

function dataStatusOf(task) {
  const missingEvidence = (task.evidence && task.evidence.missing) || []
  const plans = task.plans || []
  const costMissing = plans.some((p) => (p.costs || []).some((c) => c.missing))
  if (task.review && task.review.status === 'missing') return 'pending'
  if (missingEvidence.length >= 2 && !plans.length) return 'pending'
  if (missingEvidence.length || costMissing) return 'partial'
  return 'complete'
}

function windowText(task) {
  const plans = task.plans || []
  if (!plans.length) return '—'
  const w = plans[0].window
  return w ? w.label : '—'
}

function decorate(task) {
  const ship = getShip(task.shipId)
  const device = deviceMeta(task.deviceKey)
  const grade = gradeOf(ship, task.deviceKey)
  const plans = (task.plans || []).map((p) => {
    const b = planBudget(p)
    return {
      ...p,
      typeLabel: adviceTypeMeta(p.type).label,
      typeColor: adviceTypeMeta(p.type).color,
      priorityLabel: priorityMeta(p.priority).label,
      priorityType: priorityMeta(p.priority).type,
      budget: b,
      budgetMeta: budgetMeta(b.status),
      costs: (p.costs || []).map((c) => ({
        ...c,
        subtotal: c.price ? { min: r2(c.qty * c.price.min), max: r2(c.qty * c.price.max) } : null
      }))
    }
  })
  const estimate = taskEstimate({ ...task, plans })
  const status = (task.review && task.review.status) || 'generated'
  return {
    ...task,
    shipName: ship.name,
    shipType: ship.type,
    shipUnit: ship.unit,
    deviceLabel: device.label,
    grade,
    plans,
    estimate,
    dataStatus: dataStatusOf(task),
    reviewStatus: status,
    reviewMeta: reviewMeta(status),
    budgetMeta: budgetMeta(estimate.status),
    windowText: windowText(task),
    types: plans.map((p) => p.type),
    typeLabels: plans.map((p) => p.typeLabel),
    priority: plans.length ? plans[0].priority : 'mid',
    references: (task.references || []).slice().sort((a, b) => (a.at < b.at ? 1 : -1)),
    versions: (task.versions || []).slice().sort((a, b) => b.version - a.version)
  }
}

export function listTasks(filters) {
  const f = filters || {}
  const data = load()
  let rows = data.tasks.map(decorate)
  if (f.shipId) rows = rows.filter((t) => t.shipId === f.shipId)
  if (f.deviceKey) rows = rows.filter((t) => t.deviceKey === f.deviceKey)
  if (f.periodKey) rows = rows.filter((t) => t.periodKey === f.periodKey)
  if (f.type) rows = rows.filter((t) => t.types.includes(f.type))
  if (f.priority) {
    const min = RANK[f.priority] || 1
    rows = rows.filter((t) => (RANK[t.priority] || 1) >= min)
  }
  if (f.status) rows = rows.filter((t) => t.reviewStatus === f.status)
  rows.sort((a, b) => (a.at < b.at ? 1 : a.at > b.at ? -1 : 0))
  return rows
}

export function getTask(id) {
  const data = load()
  const t = findTask(data, id)
  return t ? decorate(t) : null
}

export function defaultTaskId() {
  const rows = listTasks({})
  return rows.length ? rows[0].id : null
}

export function taskStats() {
  const rows = listTasks({})
  const count = (k) => rows.filter((r) => r.reviewStatus === k).length
  return {
    total: rows.length,
    review: count('review'),
    adopted: count('adopted'),
    pending: count('missing') + count('returned'),
    generated: count('generated')
  }
}

// ---------------- 发起预测：资料就绪 ----------------

export function readiness(shipId, deviceKey) {
  const ship = getShip(shipId)
  const grade = gradeOf(ship, deviceKey)
  const evalReady = grade.key !== 'missing'
  const items = READINESS_ITEMS.map((it) => {
    if (it.key === 'eval') {
      return { ...it, ready: evalReady, detail: evalReady ? grade.label + '（' + grade.score + ' 分）' : '该设备未纳入最近评估' }
    }
    if (it.key === 'fault') return { ...it, ready: true, detail: '近 12 个月故障记录可读' }
    if (it.key === 'hours') return { ...it, ready: true, detail: '运行 ' + ship.runningHours + ' h' }
    if (it.key === 'constraint') return { ...it, ready: true, detail: '2027 年坞修窗口与禁航期已发布' }
    return { ...it, ready: true, detail: '费用基准库 2026-Q3 可用' }
  })
  const readyCount = items.filter((i) => i.ready).length
  return { items, readyCount, total: items.length, complete: readyCount === items.length }
}

export function createTask(payload) {
  const data = load()
  const p = payload || {}
  const rd = readiness(p.shipId, p.deviceKey)
  const u = p.user || currentUser()
  const ship = getShip(p.shipId)
  const device = deviceMeta(p.deviceKey)
  const seq = data.tasks.length + 1
  const id = 'rf-2026-11-' + String(seq).padStart(3, '0')
  const at = nowLabel()
  const task = {
    id,
    no: id.toUpperCase(),
    shipId: p.shipId,
    deviceKey: p.deviceKey,
    periodKey: p.periodKey || '12m',
    ruleKey: p.ruleKey || ruleOf(p.deviceKey).key,
    at,
    versionNo: 1,
    seedFaultBase: 1,
    evidenceMissing: rd.complete ? [] : [rd.items.filter((i) => !i.ready).map((i) => i.label).join('、')],
    basis: [
      device.label + '最近评估：' + rd.items[0].detail,
      ship.name + ' 运行 ' + ship.runningHours + ' h',
      { label: ruleOf(p.deviceKey).label, version: RULE_VERSION }
    ],
    constraints: [{ label: '计划坞修窗口', from: '2027-03-05', to: '2027-03-26', months: 1 }],
    review: {
      status: rd.complete ? 'generated' : 'missing',
      reviewer: '',
      at: '',
      opinion: rd.complete ? '' : '资料就绪 ' + rd.readyCount + '/' + rd.total + '，未生成完整建议',
      timeline: [
        tlSeed(at, u.name || '中心管理员', '发起预测', ship.name + ' · ' + device.label + ' · ' + periodMeta(p.periodKey).label),
        tlSeed(at, '系统', rd.complete ? '生成建议' : '待补资料', rd.complete ? '按规则生成候选方案' : '资料未就绪，补齐后可重试')
      ]
    },
    references: [],
    versions: [{ version: 1, at, status: rd.complete ? 'generated' : 'missing', note: '首版建议' }],
    plans: []
  }
  task.evidence = buildEvidence(task)
  task.evidence.latestEval = gradeOf(ship, p.deviceKey)
  if (rd.complete) fillPlans(task, ship, device)
  data.tasks.push(task)
  touch(data)
  return { ok: rd.complete, task: decorate(task), readiness: rd }
}

function fillPlans(task, ship, device) {
  const id = task.id
  const repair = planSeed(id, 1, 'repair', {
    content: device.label + '常规维修：更换易损件、清洗与调试',
    trigger: '按近 12 个月故障频次与运行小时提示',
    priority: 'mid',
    window: { label: '2026-12-15 ~ 2026-12-22', from: '2026-12-15', to: '2026-12-22' },
    stopDays: 2,
    impact: '停用 2 天，可安排在非作业高峰'
  })
  repair.costs = [
    cost(repair.id, 1, '备件', '易损件与密封', 1, 3.2, 4.5, '备件价格库 2026-Q3', '2026-10-31'),
    cost(repair.id, 2, '人工', '检修工时', 1, 1.8, 2.4, '工时定额 2026 版', '2026-10-31')
  ]
  const overhaul = planSeed(id, 2, 'overhaul', {
    content: device.label + '整机大修：解体检查、关键件更换与试验',
    trigger: '按大修周期与趋势提示',
    priority: 'high',
    window: { label: '2027-03-05 ~ 2027-03-24', from: '2027-03-05', to: '2027-03-24' },
    stopDays: 18,
    impact: '与坞修同步，停用 18 天；需提前排替代运力'
  })
  overhaul.costs = [
    cost(overhaul.id, 1, '备件', '大修关键件成套', 1, 22, 28, '备件价格库 2026-Q3', '2026-10-31'),
    cost(overhaul.id, 2, '坞修船坞', '坞内占坞 18 天', 18, 0.55, 0.65, '船厂坞期报价 2026-08', '2026-08-15'),
    cost(overhaul.id, 3, '人工', '拆装调试工时', 1, 7, 9, '工时定额 2026 版', '2026-10-31')
  ]
  task.plans = [repair, overhaul]
}

export function retryGenerate(id, user) {
  const data = load()
  const t = findTask(data, id)
  if (!t) return { ok: false, reason: '任务不存在' }
  if (!['missing', 'returned', 'generated'].includes(t.review.status)) {
    return { ok: false, reason: '当前状态无需重试生成' }
  }
  const rd = readiness(t.shipId, t.deviceKey)
  const u = user || currentUser()
  const ship = getShip(t.shipId)
  const device = deviceMeta(t.deviceKey)
  t.evidence.missing = (t.evidence.missing || []).slice(0, 1)
  if (!t.plans || !t.plans.length) fillPlans(t, ship, device)
  t.review.status = 'review'
  t.review.opinion = ''
  t.evidence.latestEval = gradeOf(ship, t.deviceKey)
  t.versions = (t.versions || []).concat([{ version: t.versionNo, at: nowLabel(), status: 'review', note: '补齐资料后重试生成' }])
  t.review.timeline.push(tlSeed(nowLabel(), u.name || '中心管理员', '补齐资料重试', '资料就绪 ' + rd.readyCount + '/' + rd.total + '，重新生成建议'))
  touch(data)
  return { ok: true, task: decorate(t), readiness: rd }
}

// ---------------- 评审与采纳 ----------------

export function submitReview(id, opinion, user) {
  const data = load()
  const t = findTask(data, id)
  if (!t) return { ok: false, reason: '任务不存在' }
  if (!['generated', 'returned'].includes(t.review.status)) return { ok: false, reason: '当前状态不能提交评审' }
  const u = user || currentUser()
  const at = nowLabel()
  t.review.status = 'review'
  t.review.reviewer = u.name || '中心管理员'
  t.review.at = at
  t.review.opinion = opinion || ''
  t.review.timeline.push(tlSeed(at, u.name || '中心管理员', '提交评审', opinion || '提请评审'))
  touch(data)
  return { ok: true, task: decorate(t) }
}

export function adoptTask(id, planId, note, user) {
  const data = load()
  const t = findTask(data, id)
  if (!t) return { ok: false, reason: '任务不存在' }
  if (t.review.status !== 'review') return { ok: false, reason: '仅待评审任务可采纳' }
  const plan = (t.plans || []).find((p) => p.id === planId) || (t.plans || [])[0]
  if (!plan) return { ok: false, reason: '没有可采纳的方案' }
  const u = user || currentUser()
  const at = nowLabel()
  t.review.status = 'adopted'
  t.review.reviewer = u.name || '中心管理员'
  t.review.at = at
  t.review.opinion = note || '采纳方案：' + adviceTypeMeta(plan.type).label
  t.adoptedPlanId = plan.id
  t.review.timeline.push(tlSeed(at, u.name || '中心管理员', '采纳', '采纳' + adviceTypeMeta(plan.type).label + '方案'))
  touch(data)
  return { ok: true, task: decorate(t) }
}

export function returnTask(id, reason, user) {
  const data = load()
  const t = findTask(data, id)
  if (!t) return { ok: false, reason: '任务不存在' }
  if (!reason || !reason.trim()) return { ok: false, reason: '退回补充必须填写原因' }
  if (!['review', 'generated'].includes(t.review.status)) return { ok: false, reason: '当前状态不能退回' }
  const u = user || currentUser()
  const at = nowLabel()
  t.review.status = 'returned'
  t.review.reviewer = u.name || '中心管理员'
  t.review.at = at
  t.review.opinion = reason
  t.review.timeline.push(tlSeed(at, u.name || '中心管理员', '退回补充', reason))
  touch(data)
  return { ok: true, task: decorate(t) }
}

export function rejectTask(id, reason, user) {
  const data = load()
  const t = findTask(data, id)
  if (!t) return { ok: false, reason: '任务不存在' }
  if (!reason || !reason.trim()) return { ok: false, reason: '不采纳必须填写原因' }
  if (t.review.status !== 'review') return { ok: false, reason: '仅待评审任务可不采纳' }
  const u = user || currentUser()
  const at = nowLabel()
  t.review.status = 'rejected'
  t.review.reviewer = u.name || '中心管理员'
  t.review.at = at
  t.review.opinion = reason
  t.review.timeline.push(tlSeed(at, u.name || '中心管理员', '不采纳', reason))
  touch(data)
  return { ok: true, task: decorate(t) }
}

// 采纳后调整：冻结当前版本，生成新版本重新进入评审
export function adjustTask(id, patch, user) {
  const data = load()
  const t = findTask(data, id)
  if (!t) return { ok: false, reason: '任务不存在' }
  if (!['adopted', 'review'].includes(t.review.status)) return { ok: false, reason: '仅已采纳或待评审任务可调整' }
  const u = user || currentUser()
  const at = nowLabel()
  const prev = t.versionNo
  t.versions = (t.versions || []).concat([{ version: prev, at, status: t.review.status, note: patch.note || '调整前版本' }])
  t.versionNo = prev + 1
  if (patch.window && t.plans[0]) t.plans[0].window = { ...t.plans[0].window, ...patch.window }
  if (patch.content && t.plans[0]) t.plans[0].content = patch.content
  if (patch.priority && t.plans[0]) t.plans[0].priority = patch.priority
  t.review.status = 'review'
  t.review.opinion = ''
  t.review.timeline.push(tlSeed(at, u.name || '中心管理员', '调整生成新版本', 'v' + prev + ' → v' + t.versionNo + '：' + (patch.note || '调整建议') + '，需重新评审'))
  ;(t.references || []).forEach((r) => {
    if (r.refVersion === prev) r.replacedBy = t.versionNo
  })
  touch(data)
  return { ok: true, task: decorate(t) }
}

export function quoteToPlan(id, payload, user) {
  const data = load()
  const t = findTask(data, id)
  if (!t) return { ok: false, reason: '任务不存在' }
  if (t.review.status !== 'adopted') return { ok: false, reason: '采纳后才能引用至计划' }
  const u = user || currentUser()
  const at = nowLabel()
  const p = payload || {}
  if (!p.planNo) return { ok: false, reason: '请填写计划编号' }
  const dup = (t.references || []).find((r) => r.planNo === p.planNo && r.refVersion === t.versionNo)
  if (dup) return { ok: false, reason: '该版本已引用至该计划' }
  const ref = {
    id: 'ref-' + Date.now(),
    planNo: p.planNo,
    planName: p.planName || '维保计划',
    refVersion: t.versionNo,
    at,
    replacedBy: null,
    note: p.note || ''
  }
  t.references = (t.references || []).concat([ref])
  t.review.timeline.push(tlSeed(at, u.name || '中心管理员', '引用至计划', '已引用至 ' + ref.planNo + '（引用 v' + ref.refVersion + '）'))
  touch(data)
  return { ok: true, task: decorate(t), reference: ref }
}

// ---------------- 给页面用的常量 ----------------

export function formOptions() {
  return {
    ships: SHIPS.map((s) => ({ id: s.id, name: s.name, type: s.type, runningHours: s.runningHours })),
    devices: DEVICE_SYSTEMS,
    periods: PERIODS,
    rules: RULES,
    types: ADVICE_TYPES,
    priorities: PRIORITIES,
    statuses: Object.keys(REVIEW_STATUS).map((k) => ({ key: k, ...REVIEW_STATUS[k] })),
    costCategories: COST_CATEGORIES
  }
}

export { currentUser, permissions }

export function resetRepairMock() {
  state.loaded = false
  state.data = null
  try {
    localStorage.removeItem(STORE_KEY)
  } catch (e) {
    // ignore
  }
  load()
}
