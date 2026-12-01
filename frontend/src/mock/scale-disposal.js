// 5.2.1.6.5 预警联动处置：分派、签收、现场办理、复核销号与留痕
import { TODAY, DAY, HOUR, dayOffset, fmtDate, fmtDateTime, dictLabel } from './scale-common.js'
import { alarmById } from './scale-alarm.js'
import { segmentById } from './scale-common.js'

export const SAMPLE_TAG = '示例数据'

export const ASSIGNEES = [
  { value: 'U-HK-01', label: '林岸 · 海口航道站现场班组', team: '海口航道站现场班组', phone: '138****2210' },
  { value: 'U-HK-02', label: '陈曦 · 海口航道站值班站长', team: '海口航道站', phone: '139****3382' },
  { value: 'U-CM-01', label: '何川 · 澄迈航道站现场班组', team: '澄迈航道站现场班组', phone: '137****9901' },
  { value: 'U-DZ-01', label: '周洋 · 儋州航道站技术组', team: '儋州航道站技术组', phone: '136****7745' }
]

export const TASKS = [
  {
    id: 'TK-20261129-01', alarmId: 'AL-20261129-01', segmentId: 'SG-XH-01', status: 'processing', priority: 'high',
    owner: '林岸', team: '海口航道站现场班组', assigner: '王海',
    assignedAt: dayOffset(-8, 11, 0), acceptedAt: dayOffset(-8, 11, 26),
    deadline: dayOffset(0, 18, 0), closedAt: null,
    measures: '维护性疏浚 + 疏浚后复测',
    requirement: '处置后复测 K1+200–K1+860 三个断面，提供施工记录与现场影像；复测不得使用待核查成果',
    field: {
      found: 'K1+420 附近为回淤浅点带，范围约 120 m × 40 m，最浅 10.71 m，与 11 月多波束成果一致',
      action: '抓斗式挖泥船清淤，设计疏浚量 3,200 m³，疏浚后扫测',
      workStart: dayOffset(-2, 7, 30), workEnd: dayOffset(0, 12, 0),
      person: '林岸', attachments: [
        { name: 'K1+420_疏浚施工记录.pdf', size: '2.1 MB' },
        { name: '现场影像_20261130_01.jpg', size: '1.8 MB' }
      ],
      savedAt: dayOffset(0, 12, 20)
    },
    review: null,
    subtasks: [
      { name: '测量放样', done: true, at: dayOffset(-3, 9, 0) },
      { name: '疏浚施工', done: true, at: dayOffset(0, 11, 40) },
      { name: '复测（3 个断面）', done: false, at: null },
      { name: '资料归档', done: false, at: null }
    ],
    notify: [
      { name: '林岸', channel: 'APP 推送', status: 'sent', at: dayOffset(-8, 11, 1) },
      { name: '陈曦', channel: '短信', status: 'sent', at: dayOffset(-8, 11, 1) }
    ],
    timeline: [
      { at: dayOffset(-8, 11, 0), user: '王海', action: '分派任务', note: '限 2026-11-30 18:00 前完成疏浚与复测' },
      { at: dayOffset(-8, 11, 26), user: '林岸', action: '签收', note: '已组织班组，计划 11-28 进场' },
      { at: dayOffset(-3, 9, 2), user: '林岸', action: '子任务完成', note: '测量放样完成' },
      { at: dayOffset(0, 11, 40), user: '林岸', action: '子任务完成', note: '疏浚施工完成，疏浚量 3,180 m³' },
      { at: dayOffset(0, 12, 20), user: '林岸', action: '保存现场记录', note: '待复测后提交复核' }
    ]
  },
  {
    id: 'TK-20261125-03', alarmId: 'AL-20261125-03', segmentId: 'SG-XY-01', status: 'toReview', priority: 'high',
    owner: '林岸', team: '海口航道站现场班组', assigner: '陈曦',
    assignedAt: dayOffset(-17, 12, 10), acceptedAt: dayOffset(-17, 13, 0),
    deadline: dayOffset(-1, 18, 0), closedAt: null,
    measures: '局部清淤 + 复测',
    requirement: '复测断面不得少于 2 个，须附测深原始数据',
    field: {
      found: 'K0+900 左 10 m 为航道边缘浅点，疑似回淤，范围约 40 m × 20 m',
      action: '小型抓斗船清淤 420 m³',
      workStart: dayOffset(-4, 8, 0), workEnd: dayOffset(-3, 10, 0),
      person: '林岸', attachments: [{ name: 'XY01_清淤记录.pdf', size: '0.9 MB' }],
      savedAt: dayOffset(-3, 10, 30)
    },
    review: {
      submittedAt: dayOffset(-3, 10, 40), reviewer: '', opinion: '',
      retestAt: dayOffset(-2, 15, 0), retestDepth: 9.62, baseline: 9.8, result: 'fail'
    },
    subtasks: [
      { name: '现场核查', done: true, at: dayOffset(-16, 9, 0) },
      { name: '局部清淤', done: true, at: dayOffset(-3, 10, 0) },
      { name: '复测', done: true, at: dayOffset(-2, 15, 0) },
      { name: '资料归档', done: false, at: null }
    ],
    notify: [
      { name: '林岸', channel: 'APP 推送', status: 'sent', at: dayOffset(-17, 12, 11) }
    ],
    timeline: [
      { at: dayOffset(-17, 12, 10), user: '陈曦', action: '分派任务', note: '要求 2026-11-29 前完成' },
      { at: dayOffset(-17, 13, 0), user: '林岸', action: '签收', note: '' },
      { at: dayOffset(-3, 10, 40), user: '林岸', action: '提交复核', note: '复测 9.62 m，未达维护水深' }
    ]
  },
  {
    id: 'TK-20261128-02', alarmId: 'AL-20261128-02', segmentId: 'SG-MC-01', status: 'toAccept', priority: 'normal',
    owner: '何川', team: '澄迈航道站现场班组', assigner: '王海',
    assignedAt: dayOffset(-2, 10, 30), acceptedAt: null,
    deadline: dayOffset(3, 18, 0), closedAt: null,
    measures: '加密监测 + 视复测结果处置',
    requirement: '一周内完成 2 次断面复测，暂不安排疏浚',
    field: { found: '', action: '', workStart: null, workEnd: null, person: '', attachments: [], savedAt: null },
    review: null,
    subtasks: [
      { name: '签收任务', done: false, at: null },
      { name: '断面复测（2 次）', done: false, at: null },
      { name: '提交复核', done: false, at: null }
    ],
    notify: [
      { name: '何川', channel: 'APP 推送', status: 'failed', at: dayOffset(-2, 10, 31), error: '用户未绑定设备，推送失败' }
    ],
    timeline: [
      { at: dayOffset(-2, 10, 30), user: '王海', action: '分派任务', note: '通知发送失败，需补发' }
    ]
  },
  {
    id: 'TK-20261127-04', alarmId: 'AL-20261127-04', segmentId: 'SG-YP-01', status: 'toAssign', priority: 'normal',
    owner: '', team: '', assigner: '',
    assignedAt: null, acceptedAt: null,
    deadline: null, closedAt: null,
    measures: '',
    requirement: '',
    field: { found: '', action: '', workStart: null, workEnd: null, person: '', attachments: [], savedAt: null },
    review: null,
    subtasks: [],
    notify: [],
    timeline: [
      { at: dayOffset(-9, 10, 10), user: '系统', action: '生成处置任务', note: '一般预警自动生成，等待分派' }
    ]
  },
  {
    id: 'TK-20261112-02', alarmId: 'AL-20261112-02', segmentId: 'SG-XH-01', status: 'closed', priority: 'normal',
    owner: '陈曦', team: '海口航道站', assigner: '王海',
    assignedAt: dayOffset(-40, 9, 30), acceptedAt: dayOffset(-40, 10, 0),
    deadline: dayOffset(-22, 18, 0), closedAt: dayOffset(-19, 16, 20),
    measures: '维护疏浚 + 复测',
    requirement: '复测 2 个断面，恢复至维护水深以上',
    field: {
      found: 'K4+600–K5+000 局部回淤 0.38 m',
      action: '疏浚 1,150 m³',
      workStart: dayOffset(-24, 8, 0), workEnd: dayOffset(-21, 17, 0),
      person: '陈曦', attachments: [{ name: '复测报告_20261111.pdf', size: '1.4 MB' }],
      savedAt: dayOffset(-21, 17, 30)
    },
    review: {
      submittedAt: dayOffset(-20, 9, 0), reviewer: '王海', opinion: '复测 11.92 m，高于维护水深 0.12 m，同意销号',
      retestAt: dayOffset(-20, 8, 30), retestDepth: 11.92, baseline: 11.8, result: 'pass',
      reviewedAt: dayOffset(-19, 16, 20)
    },
    subtasks: [
      { name: '现场核查', done: true, at: dayOffset(-39, 9, 0) },
      { name: '疏浚施工', done: true, at: dayOffset(-21, 17, 0) },
      { name: '复测', done: true, at: dayOffset(-20, 8, 30) },
      { name: '资料归档', done: true, at: dayOffset(-19, 16, 10) }
    ],
    notify: [{ name: '陈曦', channel: '短信', status: 'sent', at: dayOffset(-40, 9, 31) }],
    timeline: [
      { at: dayOffset(-40, 9, 30), user: '王海', action: '分派任务', note: '' },
      { at: dayOffset(-20, 9, 0), user: '陈曦', action: '提交复核', note: '复测 11.92 m' },
      { at: dayOffset(-19, 16, 20), user: '王海', action: '复核通过并销号', note: '复测恢复至维护水深以上' }
    ]
  }
]

export function taskById(id) { return TASKS.find((t) => t.id === id) || null }
export function taskOfAlarm(alarmId) { return TASKS.find((t) => t.alarmId === alarmId) || null }

export const TASK_KPI = {
  toAssign: TASKS.filter((t) => t.status === 'toAssign').length,
  toAccept: TASKS.filter((t) => t.status === 'toAccept').length,
  processing: TASKS.filter((t) => t.status === 'processing').length,
  toReview: TASKS.filter((t) => t.status === 'toReview').length,
  closed: TASKS.filter((t) => t.status === 'closed').length,
  overdue: TASKS.filter((t) => t.status !== 'closed' && t.deadline && t.deadline < Date.now()).length
}

export function overdue(t) {
  if (t.status === 'closed' || !t.deadline) return false
  return t.deadline < Date.now()
}
export function overdueText(t) {
  if (!overdue(t)) return ''
  const h = Math.floor((Date.now() - t.deadline) / HOUR)
  return h < 24 ? '逾期 ' + h + ' 小时' : '逾期 ' + Math.floor(h / 24) + ' 天'
}

export function triggerOf(t) {
  const a = alarmById(t.alarmId)
  if (!a) return null
  return {
    level: a.level, actual: a.actual, baseline: a.baseline, diff: a.diff,
    mile: a.mileLabel, ruleVersion: a.ruleVersion, source: a.sourceText,
    at: a.lastAt, summary: a.summary
  }
}

// 复核阻断条件：必须显式说明，不允许"带病销号"
export function reviewBlocks(t) {
  const blocks = []
  const r = t.review || {}
  const f = t.field || {}
  const attached = f.attachments || []
  if (!f.savedAt) blocks.push('现场记录尚未填写')
  else if ((f.status || 'submitted') !== 'submitted') blocks.push('现场反馈仍为草稿，须提交后才能复核')
  if (attached.some((a) => a.accessible === false)) {
    const names = attached.filter((a) => a.accessible === false).map((a) => a.name).join('、')
    blocks.push('附件不可访问：' + names)
  }
  if (!attached.length) blocks.push('缺少现场影像或复测成果附件')
  const hasRetestFile = attached.some((a) => /复测|测深|报告|原始数据/.test(a.name))
  if (r.retestAt && !hasRetestFile) blocks.push('缺少复测成果附件（测深报告或原始数据）')
  if (!r.retestAt) blocks.push('缺少处置后复测时间与复测依据')
  if (r.retestDepth === undefined || r.retestDepth === null) blocks.push('缺少复测实测水深')
  else if (r.retestDepth <= (r.baseline || 0)) blocks.push('持续超限：复测 ' + r.retestDepth + ' m 仍不高于同期基准 ' + r.baseline + ' m，须继续处置或申请例外授权')
  const undone = (t.subtasks || []).filter((s) => !s.done)
  if (undone.length) blocks.push('子任务未完成：' + undone.map((s) => s.name).join('、'))
  return blocks
}

export function validateDispatch(form) {
  const errs = []
  if (!form.owner) errs.push('须指定责任人')
  if (!form.deadline) errs.push('须设置处置时限')
  else if (form.deadline <= Date.now()) errs.push('时限必须晚于当前时间')
  if (!form.requirement || form.requirement.trim().length < 6) errs.push('处置要求至少 6 个字')
  return errs
}

export function validateField(form) {
  const errs = []
  if (!form.found || form.found.trim().length < 6) errs.push('现场发现至少 6 个字')
  if (!form.action || form.action.trim().length < 4) errs.push('实际措施至少 4 个字')
  if (!form.person) errs.push('须填写现场责任人')
  if (!form.workStart || !form.workEnd) errs.push('须填写作业起止时间')
  else if (form.workEnd < form.workStart) errs.push('作业结束时间不得早于开始时间')
  if (form.inconsistent) {
    if (!form.diffReason || form.diffReason.trim().length < 6) errs.push('与预警判断不一致时须填写差异原因（至少 6 个字）')
    if (!form.diffBasis || form.diffBasis.trim().length < 6) errs.push('须填写差异判断依据（至少 6 个字）')
  }
  return errs
}

export function validateReturn(form) {
  const errs = []
  if (!form.problem || form.problem.trim().length < 6) errs.push('须填写退回问题（至少 6 个字）')
  if (!form.requirement || form.requirement.trim().length < 6) errs.push('须填写补充要求（至少 6 个字）')
  return errs
}

export function addTimeline(t, user, action, note) {
  t.timeline.unshift({ at: Date.now(), user, action, note: note || '' })
}
export function pushNotify(t, name, channel) {
  t.notify.push({ name, channel, status: 'retrying', at: Date.now() })
}

export const CHANNELS = [
  { value: 'sms', label: '短信' },
  { value: 'app', label: 'APP 推送' },
  { value: 'phone', label: '电话通知' }
]
