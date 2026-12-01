// 5.2.1.6.3 尺度预警监控：活动预警、比较依据、发展趋势、适航提示与处置联动
import {
  SEGMENTS, SEGMENT_MAP, segmentById, TODAY, DAY, HOUR, MIN, at, dayOffset, num,
  fmtDate, fmtDateTime, fmtRel, dictLabel
} from './scale-common.js'
import { SURVEYS, surveyById } from './scale-survey.js'

export const SAMPLE_TAG = '示例数据'

export const LEVEL_RANK = { pending: 0, general: 1, serious: 2, severe: 3 }

// 预警记录：实际值与基线比较，等级由现行阈值规则计算，不由页面推断
export const ALARMS = [
  {
    id: 'AL-20261129-01', segmentId: 'SG-XH-01', indicator: 'waterDepth', level: 'severe', status: 'active',
    mileStart: 1.2, mileEnd: 1.86, mileLabel: 'K1+200–K1+860',
    actual: 10.71, baselineType: 'maintain', baseline: 11.8, plan: 12.0, design: 12.5,
    diff: -1.09, measure: 'actual',
    ruleId: 'RL-D-01', ruleName: '水深低于维护值分级预警', ruleVersion: 'V2026.1',
    surveyId: 'SC-2026-016', sourceText: '多波束测深 · 2026-11-19',
    firstAt: dayOffset(-8, 10, 42), lastAt: dayOffset(-1, 15, 20), updatedAt: dayOffset(-1, 15, 20),
    unitId: 'U-HK', taskId: 'TK-20261129-01', notified: true, ackBy: '海口航道站 陈曦',
    summary: 'K1+420 附近连续浅点，最低 10.71 m，低于维护水深 1.09 m',
    valid: true
  },
  {
    id: 'AL-20261125-03', segmentId: 'SG-XY-01', indicator: 'waterDepth', level: 'serious', status: 'active',
    mileStart: 0.8, mileEnd: 1.1, mileLabel: 'K0+800–K1+100',
    actual: 9.24, baselineType: 'maintain', baseline: 9.8, plan: 9.8, design: 10.5,
    diff: -0.56, measure: 'actual',
    ruleId: 'RL-D-02', ruleName: '水深低于维护值分级预警（二级航道）', ruleVersion: 'V2026.1',
    surveyId: 'SC-2026-015', sourceText: '单波束断面 · 2026-11-11',
    firstAt: dayOffset(-17, 11, 55), lastAt: dayOffset(-3, 9, 10), updatedAt: dayOffset(-3, 9, 10),
    unitId: 'U-HK', taskId: 'TK-20261125-03', notified: true, ackBy: '海口航道站 林岸',
    summary: 'K0+900 左 10 m 断面出现 9.24 m 浅点，为设计水深以下 1.26 m',
    valid: true
  },
  {
    id: 'AL-20261128-02', segmentId: 'SG-MC-01', indicator: 'waterDepth', level: 'general', status: 'active',
    mileStart: 3.4, mileEnd: 3.8, mileLabel: 'K3+400–K3+800',
    actual: 9.95, baselineType: 'maintain', baseline: 10.2, plan: 10.2, design: 11.0,
    diff: -0.25, measure: 'actual',
    ruleId: 'RL-D-02', ruleName: '水深低于维护值分级预警（二级航道）', ruleVersion: 'V2026.1',
    surveyId: 'SC-2026-012', sourceText: '无人船测量 · 2026-10-29（限定范围）',
    firstAt: dayOffset(-32, 9, 20), lastAt: dayOffset(-4, 16, 0), updatedAt: dayOffset(-4, 16, 0),
    unitId: 'U-CM', taskId: 'TK-20261128-02', notified: true, ackBy: '澄迈航道站 何川',
    summary: '限定计算范围内 K3+600 中线浅点 9.95 m，接近一般预警阈值',
    valid: true
  },
  {
    id: 'AL-20261127-04', segmentId: 'SG-YP-01', indicator: 'waterDepth', level: 'general', status: 'active',
    mileStart: 2.6, mileEnd: 3.0, mileLabel: 'K2+600–K3+000',
    actual: 13.86, baselineType: 'maintain', baseline: 14.2, plan: 14.2, design: 15.0,
    diff: -0.34, measure: 'actual',
    ruleId: 'RL-D-01', ruleName: '水深低于维护值分级预警', ruleVersion: 'V2026.1',
    surveyId: 'SC-2026-018', sourceText: '多波束测深 · 2026-11-19',
    firstAt: dayOffset(-9, 10, 5), lastAt: dayOffset(-1, 8, 0), updatedAt: dayOffset(-1, 8, 0),
    unitId: 'U-DZ', taskId: '', notified: false, ackBy: '',
    summary: 'K2+800 一带低于维护水深 0.34 m，趋势平稳',
    valid: true
  },
  {
    id: 'AL-20261129-05', segmentId: 'SG-XH-02', indicator: 'waterDepth', level: 'pending', status: 'active',
    mileStart: 4.2, mileEnd: 4.6, mileLabel: 'K4+200–K4+600',
    actual: 11.2, baselineType: 'maintain', baseline: 11.8, plan: 12.0, design: 12.5,
    diff: -0.6, measure: 'actual',
    ruleId: '', ruleName: '', ruleVersion: '',
    surveyId: '', sourceText: '临时测报（未形成正式成果）',
    firstAt: dayOffset(-1, 9, 12), lastAt: dayOffset(-1, 9, 12), updatedAt: dayOffset(-1, 9, 12),
    unitId: 'U-HK', taskId: '', notified: false, ackBy: '',
    summary: '暂无该航段适用阈值规则，系统不判定等级',
    pendingReason: '缺少适用阈值规则（该航段规则尚未配置生效）',
    valid: false
  },
  {
    id: 'AL-20261120-06', segmentId: 'SG-YP-02', indicator: 'width', level: 'pending', status: 'active',
    mileStart: 5.4, mileEnd: 6.2, mileLabel: 'K5+400–K6+200',
    actual: 262, baselineType: 'design', baseline: 300, plan: 300, design: 300,
    diff: -38, measure: 'actual',
    ruleId: '', ruleName: '', ruleVersion: '',
    surveyId: '', sourceText: '航道巡查记录',
    firstAt: dayOffset(-3, 14, 0), lastAt: dayOffset(-3, 14, 0), updatedAt: dayOffset(-3, 14, 0),
    unitId: 'U-DZ', taskId: '', notified: false, ackBy: '',
    summary: '该航段台账为草稿 V2027.1，未生效，不参与判定',
    pendingReason: '航段台账未生效（草稿版本），不参与预警计算',
    valid: false
  },
  {
    id: 'AL-20261112-02', segmentId: 'SG-XH-01', indicator: 'waterDepth', level: 'general', status: 'closed',
    mileStart: 4.6, mileEnd: 5.0, mileLabel: 'K4+600–K5+000',
    actual: 11.42, baselineType: 'maintain', baseline: 11.8, plan: 12.0, design: 12.5,
    diff: -0.38, measure: 'actual',
    ruleId: 'RL-D-01', ruleName: '水深低于维护值分级预警', ruleVersion: 'V2025.2',
    surveyId: '', sourceText: '单波束断面 · 2026-10-20',
    firstAt: dayOffset(-41, 9, 0), lastAt: dayOffset(-20, 10, 0), updatedAt: dayOffset(-19, 16, 20),
    unitId: 'U-HK', taskId: 'TK-20261112-02', notified: true, ackBy: '海口航道站 陈曦',
    summary: '已按维护疏浚恢复，复测 11.92 m，销号',
    closedAt: dayOffset(-19, 16, 20), closeNote: '复测恢复至维护水深以上，复核通过',
    valid: true
  }
]

export function alarmsOf(segmentId) { return ALARMS.filter((a) => a.segmentId === segmentId) }
export function alarmById(id) { return ALARMS.find((a) => a.id === id) || null }
export const ACTIVE_ALARMS = ALARMS.filter((a) => a.status === 'active')

export const ALARM_KPI = {
  active: ACTIVE_ALARMS.length,
  severe: ACTIVE_ALARMS.filter((a) => a.level === 'severe').length,
  serious: ACTIVE_ALARMS.filter((a) => a.level === 'serious').length,
  pending: ACTIVE_ALARMS.filter((a) => a.level === 'pending').length,
  unhandled: ACTIVE_ALARMS.filter((a) => !a.taskId).length,
  updatedAt: dayOffset(0, 6, 10)
}

export function durationText(a) {
  const ms = NOW_MS() - a.firstAt
  const h = Math.floor(ms / HOUR)
  if (h < 1) return '不足 1 小时'
  if (h < 48) return h + ' 小时'
  return Math.floor(h / 24) + ' 天 ' + (h % 24) + ' 小时'
}
function NOW_MS() { return Date.now() }

// 比较依据：实际值与计划/设计/维护值并列，说明为何命中阈值
export function compareRows(a) {
  const ind = { waterDepth: '水深', width: '有效宽度', radius: '弯曲半径' }[a.indicator] || a.indicator
  const unit = 'm'
  return [
    { key: 'actual', label: '实际值', value: a.actual + ' ' + unit, note: a.sourceText, tone: 'bad' },
    { key: 'plan', label: '计划目标', value: a.plan + ' ' + unit, note: '年度养护计划下达', tone: 'mute' },
    { key: 'design', label: '设计值', value: a.design + ' ' + unit, note: '设计文件', tone: 'mute' },
    { key: 'maintain', label: '维护值', value: a.baseline + ' ' + unit, note: '现行养护尺度 · ' + (a.ruleVersion || '—'), tone: 'info' },
    { key: 'diff', label: '与基线差值', value: (a.diff > 0 ? '+' : '') + num(a.diff, 2) + ' ' + unit, note: '按' + ind + '实际值比较', tone: 'bad' }
  ]
}

// 趋势：按测次回放，展示阈值与有效覆盖，不补插缺测点
export function trendOf(a) {
  const seg = segmentById(a.segmentId)
  if (!seg) return []
  const pts = []
  const start = a.firstAt - 12 * DAY
  for (let i = 0; i <= 12; i++) {
    const t = start + i * DAY
    if (t > Date.now()) break
    const gap = i > 6 && a.level === 'pending'
    pts.push({
      t,
      value: gap ? null : Number((a.baseline + (a.diff * Math.min(1, i / 9)) + Math.sin(i) * 0.08).toFixed(2)),
      baseline: a.baseline,
      design: a.design
    })
  }
  return pts
}

// 适航提示：由预警等级映射，缺映射不得编造，显示待技术确认
const NAV_MAP = {
  severe: {
    level: '限制通航',
    condition: '按维护水深减 0.5 m 控制吃水，单船单向通行，禁止夜间交会',
    basis: '预警等级·严重 → 限制通航（养护尺度预警管理办法第 18 条）',
    suggestion: '建议立即发布航行通告，组织维护性疏浚，复测后评估恢复'
  },
  serious: {
    level: '限制吃水',
    condition: '按实测水深控制吃水，保留 0.3 m 富余，加强瞭望',
    basis: '预警等级·较重 → 限制吃水（养护尺度预警管理办法第 18 条）',
    suggestion: '建议 7 日内完成复测，视结果安排疏浚'
  },
  general: {
    level: '加强监测',
    condition: '维持正常通航，加密监测频次至每周 1 次',
    basis: '预警等级·一般 → 加强监测（养护尺度预警管理办法第 18 条）',
    suggestion: '建议纳入下周巡查计划，跟踪发展趋势'
  }
}
export function navHint(a) {
  if (a.level === 'pending') {
    return { level: '待技术确认', condition: '—', basis: '等级未判定，不输出通航结论', suggestion: '先处理待判定原因，再评估通航影响', missing: true }
  }
  return NAV_MAP[a.level] || { level: '待技术确认', condition: '—', basis: '该等级尚无通航映射', suggestion: '请航务部门确认', missing: true }
}

// 通知回执：谁、何时、通过什么渠道收到；失败可补发
export const RECEIPTS = [
  { alarmId: 'AL-20261129-01', name: '陈曦', role: '海口航道站 · 值班站长', channel: '短信', status: 'sent', at: dayOffset(-8, 10, 44) },
  { alarmId: 'AL-20261129-01', name: '林岸', role: '海口航道站 · 现场班组', channel: 'APP 推送', status: 'sent', at: dayOffset(-8, 10, 44) },
  { alarmId: 'AL-20261129-01', name: '航务处值班', role: '通航管理处', channel: '短信', status: 'retrying', at: dayOffset(-8, 10, 50) },
  { alarmId: 'AL-20261125-03', name: '林岸', role: '海口航道站 · 现场班组', channel: 'APP 推送', status: 'sent', at: dayOffset(-17, 11, 57) },
  { alarmId: 'AL-20261128-02', name: '何川', role: '澄迈航道站 · 现场班组', channel: 'APP 推送', status: 'failed', at: dayOffset(-32, 9, 22) },
  { alarmId: 'AL-20261127-04', name: '周洋', role: '儋州航道站 · 技术员', channel: '短信', status: 'failed', at: dayOffset(-9, 10, 8) }
]
export function receiptsOf(id) { return RECEIPTS.filter((r) => r.alarmId === id) }

// 历史快照：规则版本或成果更新都会留痕
export const SNAPSHOTS = [
  { alarmId: 'AL-20261129-01', at: dayOffset(-8, 10, 42), level: 'serious', actual: 10.92, ruleVersion: 'V2026.1', note: '首次生成（成果 SC-2026-016 采用）' },
  { alarmId: 'AL-20261129-01', at: dayOffset(-6, 9, 0), level: 'severe', actual: 10.71, ruleVersion: 'V2026.1', note: '复测确认最低点 10.71 m，升级为严重' },
  { alarmId: 'AL-20261129-01', at: dayOffset(-1, 15, 20), level: 'severe', actual: 10.62, ruleVersion: 'V2026.1', note: '新成果 SC-2026-021（待核查），仅更新实测值' },
  { alarmId: 'AL-20261125-03', at: dayOffset(-17, 11, 55), level: 'general', actual: 9.62, ruleVersion: 'V2026.1', note: '首次生成' },
  { alarmId: 'AL-20261125-03', at: dayOffset(-3, 9, 10), level: 'serious', actual: 9.24, ruleVersion: 'V2026.1', note: '断面复测升级为较重' }
]
export function snapshotsOf(id) { return SNAPSHOTS.filter((s) => s.alarmId === id) }

// 地图：按里程截取航段几何，颜色对应预警等级
export function geoSlice(seg, startKm, endKm) {
  if (!seg || !seg.geoPath) return null
  const total = seg.endKm - seg.startKm
  const samples = 16
  const out = []
  for (let i = 0; i <= samples; i++) {
    const km = seg.startKm + total * (i / samples)
    if (km < startKm || km > endKm) continue
    const ratio = (km - seg.startKm) / total
    const pos = ratio * (seg.geoPath.length - 1)
    const i0 = Math.floor(pos)
    const i1 = Math.min(seg.geoPath.length - 1, i0 + 1)
    const f = pos - i0
    out.push([
      seg.geoPath[i0][0] + (seg.geoPath[i1][0] - seg.geoPath[i0][0]) * f,
      seg.geoPath[i0][1] + (seg.geoPath[i1][1] - seg.geoPath[i0][1]) * f
    ])
  }
  return out.length > 1 ? out : null
}

export function levelLabel(a) { return dictLabel('level', a.level) }

// ---------- 指标比对证据：水深、有效宽度、弯曲半径三行 ----------
function evRow(indicator, actual, plan, design, maintain, baselineType, level, extra) {
  const baseline = baselineType === 'design' ? design : maintain
  const row = {
    indicator: indicator, unit: 'm', actual: actual, plan: plan, design: design,
    maintain: maintain, baselineType: baselineType, baseline: baseline,
    diff: Number((actual - baseline).toFixed(2)), level: level,
    rule: '', effective: false, section: '', shallow: '', surveyId: '', surveyText: '',
    waterSource: '', missing: '', conclusion: ''
  }
  return Object.assign(row, extra || {})
}

export const ALARM_EVIDENCE = {
  'AL-20261129-01': {
    rows: [
      evRow('waterDepth', 10.71, 12.0, 12.5, 11.8, 'maintain', 'severe', {
        rule: 'RL-D-01 V2026.1', effective: true, section: 'CS-XH01-03 · K1+420',
        shallow: 'K1+420 左 12 m · 10.62 m（SC-2026-021 待核查）',
        surveyId: 'SC-2026-016', surveyText: '多波束测深 · 2026-11-19 采用',
        waterSource: '海口潮位站 · 潮位改正 −0.42 m',
        conclusion: '控制断面最低 10.71 m；待核查成果最低 10.62 m，复核采用后将重新计算。'
      }),
      evRow('width', 198, 200, 220, 200, 'maintain', 'general', {
        rule: 'RL-W-01 V2027.1（待生效）', effective: false, section: 'CS-XH01-03 · K1+420',
        surveyId: 'SC-2026-016', surveyText: '多波束测深 · 2026-11-19',
        missing: '有效宽度规则尚未生效',
        conclusion: '预计算偏差 −2 m（−1%），仅供趋势参考，不参与定级。'
      }),
      evRow('radius', 1000, null, 1200, 1000, 'maintain', 'normal', {
        rule: 'RL-R-01 V2025.2（已废止）', effective: false, section: '—',
        missing: '年度计划未下达弯曲半径目标值',
        conclusion: '按维护值比较偏差 0 m，未触发弯曲半径预警；计划目标缺失不影响本次判定。'
      })
    ],
    composite: '水深（生效）判为严重；有效宽度（预计算）为一般。多指标综合显示策略待技术确认，对外发布仅采用生效口径。'
  },
  'AL-20261125-03': {
    rows: [
      evRow('waterDepth', 9.24, 9.8, 10.5, 9.8, 'maintain', 'serious', {
        rule: 'RL-D-02 V2026.1', effective: true, section: 'CS-XY01-02 · K0+900',
        shallow: 'K0+900 左 10 m · 9.24 m', surveyId: 'SC-2026-015',
        surveyText: '单波束断面 · 2026-11-11 采用', waterSource: '秀英潮位站 · 潮位改正 −0.35 m',
        conclusion: '复测 9.62 m 仍低于维护值，尚未恢复。'
      }),
      evRow('width', 158, 160, 180, 160, 'maintain', 'general', {
        rule: 'RL-W-01 V2027.1（待生效）', effective: false, section: 'CS-XY01-02 · K0+900',
        surveyId: 'SC-2026-015', surveyText: '单波束断面 · 2026-11-11',
        missing: '有效宽度规则尚未生效', conclusion: '预计算偏差 −2 m，不参与定级。'
      }),
      evRow('radius', 800, null, 900, 800, 'maintain', 'normal', {
        rule: 'RL-R-01 V2025.2（已废止）', effective: false, missing: '年度计划未下达弯曲半径目标值',
        conclusion: '按维护值比较偏差 0 m，未触发弯曲半径预警。'
      })
    ],
    composite: '水深（生效）判为较重；有效宽度（预计算）为一般。多指标综合显示策略待技术确认。'
  },
  'AL-20261128-02': {
    rows: [
      evRow('waterDepth', 9.95, 10.2, 11.0, 10.2, 'maintain', 'general', {
        rule: 'RL-D-02 V2026.1', effective: true, section: 'CS-MC01-04 · K3+600',
        shallow: 'K3+600 中线 · 9.95 m', surveyId: 'SC-2026-012',
        surveyText: '无人船测量 · 2026-10-29 限定范围采用',
        waterSource: '马村潮位站 · 潮位改正 −0.31 m',
        conclusion: '限定范围 K0+000–K4+600 内计算，范围外不参与判定。'
      }),
      evRow('width', 178, 180, 200, 180, 'maintain', 'general', {
        rule: 'RL-W-01 V2027.1（待生效）', effective: false, section: 'CS-MC01-04 · K3+600',
        surveyId: 'SC-2026-012', surveyText: '无人船测量 · 2026-10-29（限定范围）',
        missing: '有效宽度规则尚未生效', conclusion: '预计算偏差 −2 m，不参与定级。'
      }),
      evRow('radius', 900, null, 1000, 900, 'maintain', 'normal', {
        rule: 'RL-R-01 V2025.2（已废止）', effective: false, missing: '年度计划未下达弯曲半径目标值',
        conclusion: '按维护值比较偏差 0 m。'
      })
    ],
    composite: '水深（生效）为一般；有效宽度（预计算）为一般。综合策略待确认，限定范围外结论不对外发布。'
  },
  'AL-20261127-04': {
    rows: [
      evRow('waterDepth', 13.86, 14.2, 15.0, 14.2, 'maintain', 'general', {
        rule: 'RL-D-01 V2026.1', effective: true, section: 'CS-YP01-02 · K2+800',
        shallow: 'K2+800 中线 · 13.86 m', surveyId: 'SC-2026-018',
        surveyText: '多波束测深 · 2026-11-19 采用', waterSource: '洋浦潮位站 · 潮位改正 −0.28 m',
        conclusion: 'K2+800 一带低于维护水深 0.34 m，趋势平稳。'
      }),
      evRow('width', 278, 280, 300, 280, 'maintain', 'general', {
        rule: 'RL-W-01 V2027.1（待生效）', effective: false, section: 'CS-YP01-02 · K2+800',
        surveyId: 'SC-2026-018', surveyText: '多波束测深 · 2026-11-19',
        missing: '有效宽度规则尚未生效', conclusion: '预计算偏差 −2 m，不参与定级。'
      }),
      evRow('radius', 1400, null, 1500, 1400, 'maintain', 'normal', {
        rule: 'RL-R-01 V2025.2（已废止）', effective: false, missing: '年度计划未下达弯曲半径目标值',
        conclusion: '按维护值比较偏差 0 m。'
      })
    ],
    composite: '水深（生效）为一般；有效宽度（预计算）为一般。多指标综合策略待技术确认。'
  },
  'AL-20261129-05': {
    rows: [
      evRow('waterDepth', 11.2, 12.0, 12.5, 11.8, 'maintain', 'pending', {
        rule: '无适用规则', effective: false, section: '—', surveyId: '',
        surveyText: '临时测报（未形成正式成果）', waterSource: '—',
        missing: '该航段尚无生效阈值规则（RL-D-07 V2027.1 为草稿）',
        conclusion: '不判定等级，待规则发布后重算；当前不得作为通航依据。'
      }),
      evRow('width', 196, 200, 220, 200, 'maintain', 'pending', {
        rule: '无适用规则', effective: false, missing: '无生效宽度规则',
        conclusion: '保留实测依据，不判定等级。'
      }),
      evRow('radius', 1000, null, 1200, 1000, 'maintain', 'normal', {
        rule: 'RL-R-01 V2025.2（已废止）', effective: false, missing: '年度计划未下达弯曲半径目标值',
        conclusion: '按维护值比较偏差 0 m；规则已废止，仅供参考。'
      })
    ],
    composite: '三项指标均因规则缺失不判定等级，保留各自依据；综合结论待规则发布后重算。'
  },
  'AL-20261120-06': {
    rows: [
      evRow('waterDepth', 13.8, 14.2, 15.0, 14.2, 'maintain', 'pending', {
        rule: '无适用规则', effective: false, missing: '航段台账为草稿 V2027.1，未生效',
        conclusion: '不参与判定，台账发布后重算。'
      }),
      evRow('width', 262, 300, 300, 280, 'design', 'pending', {
        rule: '无适用规则', effective: false, section: 'CS-YP02-03 · K5+800',
        surveyText: '航道巡查记录', missing: '航段台账为草稿 V2027.1，未生效',
        conclusion: '不参与判定；按设计宽度比较偏差 −38 m，仅作现状记录。'
      }),
      evRow('radius', 1400, null, 1500, 1400, 'maintain', 'normal', {
        rule: 'RL-R-01 V2025.2（已废止）', effective: false, missing: '年度计划未下达弯曲半径目标值',
        conclusion: '按维护值比较偏差 0 m。'
      })
    ],
    composite: '台账未生效，水深与宽度均不判定等级；以现行台账重算后再生成综合结论。'
  },
  'AL-20261112-02': {
    rows: [
      evRow('waterDepth', 11.42, 12.0, 12.5, 11.8, 'maintain', 'general', {
        rule: 'RL-D-01 V2025.2', effective: true, section: 'CS-XH01-05 · K4+800',
        shallow: 'K4+800 中线 · 11.42 m', surveyText: '单波束断面 · 2026-10-20',
        waterSource: '海口潮位站 · 潮位改正 −0.36 m',
        conclusion: '复测 11.92 m 恢复至维护值以上，2026-11-11 销号。'
      }),
      evRow('width', 197, 200, 220, 200, 'maintain', 'normal', {
        rule: 'RL-W-01 V2027.1（待生效）', effective: false, surveyText: '单波束断面 · 2026-10-20',
        missing: '有效宽度规则尚未生效', conclusion: '偏差 −3 m，仅供参考。'
      }),
      evRow('radius', 1000, null, 1200, 1000, 'maintain', 'normal', {
        rule: 'RL-R-01 V2025.2（已废止）', effective: false, missing: '年度计划未下达弯曲半径目标值',
        conclusion: '按维护值比较偏差 0 m。'
      })
    ],
    composite: '已恢复并销号；历史口径保留，不回溯改写。'
  }
}

export function evidenceOf(id) {
  return ALARM_EVIDENCE[id] || { rows: [], composite: '暂无指标比对证据' }
}
export function evidenceRowLabel(k) {
  return { waterDepth: '水深', width: '有效宽度', radius: '弯曲半径' }[k] || k
}

// ---------- 事件归并：同航段 + 同指标 + 同规则版本 ----------
export function eventOf(a) {
  const snaps = snapshotsOf(a.id).slice().sort((x, y) => x.at - y.at)
  const firstAt = snaps.length ? snaps[0].at : a.firstAt
  let peak = { actual: a.actual, at: a.updatedAt, level: a.level }
  snaps.forEach((s) => { if (s.actual < peak.actual) peak = { actual: s.actual, at: s.at, level: s.level } })
  const changes = []
  for (let i = 1; i < snaps.length; i++) {
    if (snaps[i].level !== snaps[i - 1].level) {
      changes.push({ at: snaps[i].at, from: snaps[i - 1].level, to: snaps[i].level })
    }
  }
  return {
    id: 'EV-' + a.id.replace('AL-', ''), firstAt: firstAt, lastAt: a.updatedAt,
    peak: peak, changes: changes, ruleVersion: a.ruleVersion,
    active: a.status === 'active'
  }
}

// ---------- 规则恢复与现场复核 ----------
export const RECOVERIES = [
  {
    alarmId: 'AL-20261112-02', at: dayOffset(-19, 16, 20),
    note: '复测 11.92 m，高于维护值 11.8 m，规则判定恢复',
    taskId: 'TK-20261112-02', taskStatus: 'closed', reviewAt: dayOffset(-19, 17, 30),
    reviewNote: '现场任务复核结案，销号留痕'
  },
  {
    alarmId: 'AL-20261125-03', at: null,
    note: '尚未记录恢复；复测 9.62 m 仍低于维护值',
    taskId: 'TK-20261125-03', taskStatus: 'toReview', reviewAt: null,
    reviewNote: '复测低于维护值，现场任务不能结案'
  }
]
export function recoveryOf(id) { return RECOVERIES.find((r) => r.alarmId === id) || null }

// ---------- 适航信息：仅展示航务部门确认记录，不由预警等级换算 ----------
export const NAVIGABILITY = {
  'SG-XH-01': {
    level: '限制通航', scope: 'K1+200–K1+860（与预警范围一致）',
    condition: '按维护水深减 0.5 m 控制吃水，单船单向通行，禁止夜间交会',
    basis: '2026-11-29 航务处会商纪要〔2026〕第 12 期',
    confirmedAt: dayOffset(-1, 16, 30), by: '通航管理处 值班处',
    advice: '立即发布航行通告；组织维护性疏浚；复测后评估恢复',
    reviewStatus: '已核实', dataVersion: 'SC-2026-016 · RL-D-01 V2026.1 · 台账 V2026.1'
  },
  'SG-XY-01': {
    level: '限制吃水', scope: 'K0+800–K1+100',
    condition: '按实测 9.24 m 控制吃水，保留 0.3 m 富余，加强瞭望',
    basis: '2026-11-27 航务处确认单 HY-2026-118',
    confirmedAt: dayOffset(-3, 10, 0), by: '通航管理处',
    advice: '7 日内完成复测，视结果安排疏浚',
    reviewStatus: '已核实', dataVersion: 'SC-2026-015 · RL-D-02 V2026.1 · 台账 V2025.2'
  },
  'SG-MC-01': {
    level: '加强监测', scope: 'K3+400–K3+800',
    condition: '维持正常通航，加密监测频次至每周 1 次',
    basis: '2026-11-26 航务处确认单 HY-2026-121',
    confirmedAt: dayOffset(-4, 17, 0), by: '通航管理处',
    advice: '纳入下周巡查计划，跟踪发展趋势',
    reviewStatus: '已核实', dataVersion: 'SC-2026-012 · RL-D-02 V2026.1 · 台账 V2026.1'
  }
}
export function navigabilityOf(segmentId) { return NAVIGABILITY[segmentId] || null }

export function publishPackOf(a) {
  const nav = navigabilityOf(a.segmentId)
  const seg = segmentById(a.segmentId)
  return {
    scope: a.mileLabel, segmentId: a.segmentId,
    dataVersion: (a.surveyId || '—') + ' · ' + (a.ruleId ? a.ruleId + ' ' + a.ruleVersion : '无生效规则') + ' · 台账 ' + ((seg && seg.version) || '—'),
    reviewStatus: nav ? nav.reviewStatus : '待核实',
    navLevel: nav ? nav.level : '待技术确认',
    ready: !!(nav && nav.reviewStatus === '已核实')
  }
}
