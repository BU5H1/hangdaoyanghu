// 5.2.1.8.2 计划编制台账：台账分类、编制/平台记录、版本快照、失效与逾期看板、向导选项与频率展开
// 跨页共享的计划/任务/设备仍从 patrol-common.js 引用，这里只补本页需要的计划属性、历史版本与看板记录。
import { TODAY, dayOffset, fmtDate } from './patrol-common.js'

// ---------------------------------------------------------------- 台账分类（年度 / 周期 / 普查）
export const PLAN_CATEGORIES = [
  { value: 'annual', label: '年度计划', tone: 'primary' },
  { value: 'cycle', label: '周期计划', tone: 'success' },
  { value: 'survey', label: '普查专项', tone: 'warning' }
]
export const PLAN_CATEGORY_LABEL = (v) => {
  const hit = PLAN_CATEGORIES.find((c) => c.value === v)
  return hit ? hit.label : '周期计划'
}
export const PLAN_CATEGORY_TONE = (v) => {
  const hit = PLAN_CATEGORIES.find((c) => c.value === v)
  return hit ? hit.tone : 'info'
}

// 本页补充的计划：现有 6 条覆盖草稿/执行中/已变更/已到期，这里补年度计划、已暂停与普查专项
export const PLAN_EXTRA_ROWS = [
  {
    id: 'PA-2026-001', name: '海口辖区航道年度巡查计划（2026）', unitId: 'U-HK', segId: 'SG-XH-01',
    kind: 'cycle', frequency: 'quarterly', startDate: dayOffset(-180, 0, 0), endDate: dayOffset(120, 23, 59),
    window: '08:00-17:00', objects: 'OB-01,OB-02,OB-03', owner: '林岸',
    deviceIds: ['DV-UAV-01', 'DV-SV-01'], taskCount: 6, status: 'active',
    version: 'V2', routeVersion: 'R2', createdAt: dayOffset(-190, 9, 30), nextRunAt: dayOffset(5, 8, 0),
    category: 'annual', content: '航标状态、水深与碍航物、通航秩序', checkCodes: ['CK-BCN-01', 'CK-DEP-01', 'CK-WAY-01'],
    refTask: 'YW-2026-006'
  },
  {
    id: 'PA-2026-008', name: '年度碍航物普查（秀英—新港）', unitId: 'U-HK', segId: 'SG-XY-02',
    kind: 'cycle', frequency: 'monthly', startDate: dayOffset(-60, 0, 0), endDate: dayOffset(60, 23, 59),
    window: '08:00-16:00', objects: 'OB-04,OB-05', owner: '陈曦',
    deviceIds: ['DV-UAV-02'], taskCount: 2, status: 'paused',
    version: 'V1', routeVersion: 'R1', createdAt: dayOffset(-62, 14, 10), nextRunAt: dayOffset(18, 8, 0),
    category: 'annual', content: '碍航物排查、航标编号与位置', checkCodes: ['CK-DEP-01', 'CK-BCN-02'],
    refTask: '', pauseAt: dayOffset(-9, 15, 0), pauseReason: '航道疏浚施工占用作业面，按业务要求暂停生成'
  },
  {
    id: 'PA-2026-017', name: '洋浦辖区碍航物专项普查', unitId: 'U-DZ', segId: 'SG-YP-01',
    kind: 'cycle', frequency: 'monthly', startDate: dayOffset(-16, 0, 0), endDate: dayOffset(74, 23, 59),
    window: '07:30-15:30', objects: 'OB-09,OB-10', owner: '周洋',
    deviceIds: ['DV-SV-01'], taskCount: 3, status: 'active',
    version: 'V1', routeVersion: 'R1', createdAt: dayOffset(-18, 10, 0), nextRunAt: dayOffset(14, 7, 30),
    category: 'survey', content: '水深、碍航物、设施', checkCodes: ['CK-DEP-01', 'CK-FAC-01'],
    refTask: ''
  }
]

// 计划属性的本页补充：分类、平台接收延迟、编制人、内容、引用与检查项快照
export const PLAN_META = {
  'PA-2026-011': { category: 'cycle', receiveDelayMin: 14, compiledBy: '周敏', content: '航标状态、水深与碍航物、通航秩序', parentRef: 'YW-2026-118（12 月秀英航道养护任务）', checkCodes: ['CK-BCN-01', 'CK-DEP-01', 'CK-WAY-01'], routeNote: '起点 K0+000 秀英 1 号灯浮，终点 K6+420 终点标，途经 3 个检查点' },
  'PA-2026-012': { category: 'cycle', receiveDelayMin: 26, compiledBy: '周敏', content: '航标编号与位置、断面覆盖与测次', parentRef: '', checkCodes: ['CK-BCN-02', 'CK-SEC-01'], routeNote: '起点 K0+000 左缘标，终点 K4+150 新港口门，途经 2 个检查点' },
  'PA-2026-013': { category: 'cycle', receiveDelayMin: 9, compiledBy: '何川', content: '水下地形、断面水深', parentRef: 'YW-2026-092（11 月马村航道养护任务）', checkCodes: ['CK-DEP-01', 'CK-SEC-01'], routeNote: '起点 K0+000 马村口门，终点 K5+300 断面，途经 2 个检查点' },
  'PA-2026-014': { category: 'survey', receiveDelayMin: 33, compiledBy: '黄海', content: '碍航物排查、航标状态', parentRef: '', checkCodes: ['CK-BCN-01', 'CK-DEP-01'], routeNote: '起点 K0+000，终点 K3+600，含 K1+800 碍航物重点检查点' },
  'PA-2026-015': { category: 'cycle', receiveDelayMin: 11, compiledBy: '周洋', content: '水深、碍航物、码头设施', parentRef: 'YW-2026-101（12 月洋浦航道养护任务）', checkCodes: ['CK-DEP-01', 'CK-FAC-01'], routeNote: '起点 K0+000，终点 K7+800，途经 2 个断面检查点' },
  'PA-2026-016': { category: 'cycle', receiveDelayMin: 21, compiledBy: '陈曦', content: '夜间航标灯质、通航秩序', parentRef: '', checkCodes: ['CK-BCN-01', 'CK-WAY-01'], routeNote: '起点 K1+200 灯浮，终点 K4+600 浅点带，共 2 个检查点' },
  'PA-2026-001': { receiveDelayMin: 17, compiledBy: '周敏', routeNote: '年度计划按航段边界生成 3 个分段路线，起终点与检查点齐全' },
  'PA-2026-008': { receiveDelayMin: 25, compiledBy: '陈曦', routeNote: '新港航道段起终点完整，K2+800 断面为重点检查点' },
  'PA-2026-017': { receiveDelayMin: 12, compiledBy: '何川', routeNote: '洋浦航道段起终点完整，K5+000、K6+300 为检查点' }
}

export function planCategory(plan) {
  if (!plan) return 'cycle'
  return plan.category || (PLAN_META[plan.id] && PLAN_META[plan.id].category) || (plan.kind === 'once' ? 'survey' : 'cycle')
}

// 编制时间与平台记录时间成对：平台记录时间取落库时间，默认比业务提交晚若干分钟
export function planPlatformAt(plan) {
  if (!plan || !plan.createdAt) return null
  const meta = PLAN_META[plan.id] || {}
  return plan.createdAt + (meta.receiveDelayMin || 20) * 60000
}
export function planCompiledBy(plan) {
  return (PLAN_META[plan.id] && PLAN_META[plan.id].compiledBy) || '周敏'
}
export function planChecks(plan) {
  if (plan.checkCodes && plan.checkCodes.length) return plan.checkCodes
  return (PLAN_META[plan.id] && PLAN_META[plan.id].checkCodes) || []
}

// ---------------------------------------------------------------- 版本快照
const snap = (frequencyText, window, owner, deviceText, startTs, endTs) => ({
  frequencyText, window, owner, deviceText, rangeText: fmtDate(startTs) + ' ~ ' + fmtDate(endTs)
})
const range11 = [dayOffset(-24, 0, 0), dayOffset(6, 23, 59)]
const range12 = [dayOffset(-18, 0, 0), dayOffset(12, 23, 59)]
const range13 = [dayOffset(-40, 0, 0), dayOffset(-10, 23, 59)]
const range14 = [dayOffset(1, 0, 0), dayOffset(1, 23, 59)]
const range15 = [dayOffset(-9, 0, 0), dayOffset(21, 23, 59)]
const range16 = [dayOffset(8, 0, 0), dayOffset(100, 23, 59)]

export const PLAN_VERSIONS = {
  'PA-2026-011': [
    { version: 'V1', at: dayOffset(-26, 10, 20), by: '周敏', reason: '初始编制：按每日频次生成首期任务，覆盖秀英航道段 3 个检查点', affected: 4, syncOpen: false, snapshot: snap('每日', '08:30-16:30', '林岸', '巡查无人机 01、巡检终端 T01', range11[0], range11[1]) },
    { version: 'V2', at: dayOffset(-12, 9, 0), by: '周敏', reason: '频次由每日调整为每周，避开周末船流高峰；未执行任务一并更新', affected: 2, syncOpen: true, snapshot: snap('每周', '08:30-16:30', '林岸', '巡查无人机 01、巡检终端 T01', range11[0], range11[1]) }
  ],
  'PA-2026-012': [
    { version: 'V1', at: dayOffset(-20, 14, 0), by: '周敏', reason: '初始编制：新港航道段按每两周频次生成任务', affected: 2, syncOpen: false, snapshot: snap('每两周', '09:00-17:00', '陈曦', '巡查无人机 02', range12[0], range12[1]) }
  ],
  'PA-2026-013': [
    { version: 'V1', at: dayOffset(-42, 9, 10), by: '何川', reason: '初始编制：马村航道段 11 月月度巡查', affected: 2, syncOpen: false, snapshot: snap('每月', '08:00-16:00', '何川', '测量无人船（单波束）', range13[0], range13[1]) }
  ],
  'PA-2026-014': [
    { version: 'V1', at: dayOffset(-2, 16, 40), by: '黄海', reason: '单次专项检查，保存草稿尚未发布', affected: 0, syncOpen: false, snapshot: snap('单次', '09:00-15:00', '黄海', '巡检终端 T03（临高站备用）', range14[0], range14[1]) }
  ],
  'PA-2026-015': [
    { version: 'V1', at: dayOffset(-12, 11, 0), by: '周洋', reason: '初始编制：洋浦航道段按每两周频次生成任务', affected: 2, syncOpen: false, snapshot: snap('每两周', '08:00-16:00', '周洋', '测量船「海测 02」', range15[0], range15[1]) },
    { version: 'V2', at: dayOffset(-7, 9, 30), by: '周洋', reason: '加密频次为每周，配合疏浚后效果跟踪', affected: 2, syncOpen: true, snapshot: snap('每周', '08:00-16:00', '周洋', '测量船「海测 02」', range15[0], range15[1]) },
    { version: 'V3', at: dayOffset(-2, 15, 10), by: '周敏', reason: '更换执行设备并调整作业时段为 07:30-15:30；已执行任务保留原依据', affected: 2, syncOpen: true, snapshot: snap('每周', '07:30-15:30', '周洋', '测量船「海测 02」、测量船「海测 01」', range15[0], range15[1]) }
  ],
  'PA-2026-016': [
    { version: 'V1', at: dayOffset(-1, 15, 0), by: '陈曦', reason: '夜间巡查试点，草稿待会签后发布', affected: 0, syncOpen: false, snapshot: snap('每月', '19:00-23:00', '陈曦', '巡查无人机 02', range16[0], range16[1]) }
  ],
  'PA-2026-001': [
    { version: 'V1', at: dayOffset(-190, 10, 0), by: '周敏', reason: '年度计划初始编制：按季度覆盖海口辖区三个航道段', affected: 4, syncOpen: false, snapshot: snap('每季', '08:00-17:00', '林岸', '巡查无人机 01', dayOffset(-180, 0, 0), dayOffset(120, 23, 59)) },
    { version: 'V2', at: dayOffset(-45, 9, 20), by: '周敏', reason: '增加测量船「海测 01」执行水深断面，责任人不变', affected: 2, syncOpen: true, snapshot: snap('每季', '08:00-17:00', '林岸', '巡查无人机 01、测量船「海测 01」', dayOffset(-180, 0, 0), dayOffset(120, 23, 59)) }
  ],
  'PA-2026-008': [
    { version: 'V1', at: dayOffset(-62, 14, 10), by: '陈曦', reason: '年度碍航物普查初始编制', affected: 2, syncOpen: false, snapshot: snap('每月', '08:00-16:00', '陈曦', '巡查无人机 02', dayOffset(-60, 0, 0), dayOffset(60, 23, 59)) }
  ],
  'PA-2026-017': [
    { version: 'V1', at: dayOffset(-18, 10, 0), by: '何川', reason: '洋浦辖区碍航物普查初始编制', affected: 3, syncOpen: false, snapshot: snap('每月', '07:30-15:30', '周洋', '测量船「海测 01」', dayOffset(-16, 0, 0), dayOffset(74, 23, 59)) }
  ]
}

// ---------------------------------------------------------------- 停用 / 失效与逾期看板
export const PLAN_HEALTH_KINDS = [
  { value: 'overdue', label: '逾期未生成', tone: 'bad', hint: '应生成时间已过，平台无对应生成记录' },
  { value: 'paused', label: '停用 / 暂停', tone: 'warn', hint: '暂停期间不生成新任务，已下达任务继续执行' },
  { value: 'invalid', label: '失效待归档', tone: 'mute', hint: '有效期结束且历史任务未完成归档' }
]
export const PLAN_HEALTH = [
  { id: 'HB-01', planId: 'PA-2026-011', kind: 'overdue', title: 'V2 生效后任务未重新下达', text: '2 条未执行任务仍挂 V1 路线版本，需按 V2 重新生成任务号', expectAt: dayOffset(-1, 8, 30), platformAt: null, owner: '林岸' },
  { id: 'HB-02', planId: 'PA-2026-012', kind: 'overdue', title: '本期任务延迟生成', text: '应生成时间已过 2 天，平台仅有上期记录，需核对设备可用性', expectAt: dayOffset(-2, 9, 0), platformAt: dayOffset(-2, 11, 18), owner: '陈曦' },
  { id: 'HB-03', planId: 'PA-2026-008', kind: 'paused', title: '暂停超过 7 天未恢复', text: '暂停原因为疏浚施工占道，需与施工窗口核对后恢复生成', expectAt: dayOffset(-9, 15, 0), platformAt: dayOffset(-9, 15, 6), owner: '陈曦' },
  { id: 'HB-04', planId: 'PA-2026-013', kind: 'invalid', title: '计划到期后未归档', text: '有效期已结束 10 天，仍有 1 条任务待核查，台账需归档留痕', expectAt: dayOffset(-10, 16, 0), platformAt: dayOffset(-10, 16, 9), owner: '何川' },
  { id: 'HB-05', planId: 'PA-2026-015', kind: 'overdue', title: '变更影响任务待确认', text: 'V3 更换设备后 1 条未执行任务尚未按新版本重新下达', expectAt: dayOffset(-1, 15, 30), platformAt: dayOffset(-1, 16, 5), owner: '周洋' }
]

// ---------------------------------------------------------------- 向导选项
export const OWNER_OPTIONS = [
  { value: '林岸', label: '林岸 · 海口航道站现场班组', team: '海口航道站现场班组' },
  { value: '陈曦', label: '陈曦 · 海口航道站', team: '海口航道站' },
  { value: '何川', label: '何川 · 澄迈航道站现场班组', team: '澄迈航道站现场班组' },
  { value: '周洋', label: '周洋 · 儋州航道站技术组', team: '儋州航道站技术组' },
  { value: '黄海', label: '黄海 · 临高航道站', team: '临高航道站' }
]
export const WINDOW_OPTIONS = ['07:30-15:30', '08:00-16:00', '08:30-16:30', '09:00-15:00', '09:00-17:00', '19:00-23:00']
export const CONTENT_OPTIONS = [
  '航标状态与编号、灯质检查',
  '水深与碍航物排查',
  '断面覆盖与测次核对',
  '码头与护岸设施检查',
  '通航秩序与占道检查',
  '水面漂浮物与环境检查',
  '夜间灯质与通航秩序检查'
]
export const REF_TASK_OPTIONS = [
  { value: 'YW-2026-118', label: 'YW-2026-118 · 12 月秀英航道养护任务' },
  { value: 'YW-2026-101', label: 'YW-2026-101 · 12 月洋浦航道养护任务' },
  { value: 'YW-2026-092', label: 'YW-2026-092 · 11 月马村航道养护任务' },
  { value: 'YW-2026-006', label: 'YW-2026-006 · 2026 年度养护任务' }
]

// ---------------------------------------------------------------- 生成频率展开
const addMonths = (d, n) => {
  const day = d.getDate()
  const first = new Date(d.getFullYear(), d.getMonth() + n, 1)
  const dim = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate()
  first.setDate(Math.min(day, dim))
  return first
}

// 把频次展开成具体作业日（含起始日）；月末按当月天数截断，避免 1-31 跨月溢出
export function expandDates(start, end, frequency, max = 80) {
  const out = []
  if (!start || !end) return out
  const s = new Date(start)
  s.setHours(0, 0, 0, 0)
  const e = new Date(end)
  e.setHours(23, 59, 59, 0)
  if (s.getTime() > e.getTime()) return out
  if (frequency === 'once') return [s.getTime()]
  let cur = new Date(s.getTime())
  let guard = 0
  while (cur.getTime() <= e.getTime() && guard < max) {
    out.push(cur.getTime())
    guard += 1
    if (frequency === 'daily') cur = new Date(cur.getFullYear(), cur.getMonth(), cur.getDate() + 1)
    else if (frequency === 'weekly') cur = new Date(cur.getFullYear(), cur.getMonth(), cur.getDate() + 7)
    else if (frequency === 'biweekly') cur = new Date(cur.getFullYear(), cur.getMonth(), cur.getDate() + 14)
    else if (frequency === 'monthly') cur = addMonths(cur, 1)
    else if (frequency === 'quarterly') cur = addMonths(cur, 3)
    else break
  }
  return out
}

// 从 from 起取未来若干次作业日（用于台账抽屉、日历侧栏的频率展开清单）
export function nextDates(start, end, frequency, from = TODAY, max = 14) {
  const base = new Date(from)
  base.setHours(0, 0, 0, 0)
  return expandDates(start, end, frequency, 120)
    .filter((ts) => ts >= base.getTime())
    .slice(0, max)
}

// 作业日 + 作业时段 → 应生成时间（平台按窗口起点生成任务）
export function windowStartAt(dateTs, window) {
  const d = new Date(dateTs)
  const parts = String(window || '08:30').split('-')[0].split(':')
  d.setHours(Number(parts[0]) || 8, Number(parts[1]) || 30, 0, 0)
  return d.getTime()
}
