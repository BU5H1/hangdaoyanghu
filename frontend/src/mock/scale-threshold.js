// 5.2.1.6.6 预警阈值配置：规则目录、等级区间、生效范围、校验、试算与发布影响
import { SEGMENTS, SEGMENT_MAP, AREAS, CHANNELS, TODAY, DAY, dayOffset, num } from './scale-common.js'

export const SAMPLE_TAG = '示例数据'

export const RULE_FIELDS = [
  { key: 'indicator', label: '预警指标', required: true },
  { key: 'baselineType', label: '比较基线', required: true },
  { key: 'measure', label: '比较方式', required: true },
  { key: 'priority', label: '优先级', required: true },
  { key: 'effectiveFrom', label: '生效时间', required: true },
  { key: 'effectiveTo', label: '失效时间', required: false }
]

export const INDICATOR_META = {
  waterDepth: { label: '水深', unit: 'm', precision: 2, baselines: ['maintain', 'design', 'plan'], hint: '航道水深类阈值，按维护值或设计值比较' },
  width: { label: '有效宽度', unit: 'm', precision: 0, baselines: ['design', 'maintain'], hint: '航道有效宽度类阈值，按设计宽度或维护宽度比较' },
  radius: { label: '弯曲半径', unit: 'm', precision: 0, baselines: ['design'], hint: '弯曲半径通常按设计半径的比例判定' }
}

export const BASELINE_META = { plan: '计划目标', design: '设计值', maintain: '维护值' }
export const MEASURE_META = { actual: '实际值', diff: '差值', ratio: '比例' }
export const SEASON_LIST = [
  { value: 'all', label: '全年' },
  { value: 'flood', label: '汛期' },
  { value: 'dry', label: '枯水期' }
]
export const VERSION_LIST = ['V2025.2', 'V2026.1', 'V2027.1']

// 等级区间用与基线的比较量表达；includeLower=true 表示 [min,max)，false 表示 (min,max]
export const RULES = [
  {
    id: 'RL-D-01', name: '水深低于维护值分级预警（Ⅰ级航道）', indicator: 'waterDepth', unit: 'm',
    baselineType: 'maintain', measure: 'diff', priority: 10, season: 'all',
    scope: { areaIds: ['AR-E', 'AR-W'], channelIds: [], segmentIds: ['SG-XH-01', 'SG-YP-01'] },
    version: 'V2026.1', status: 'effective',
    effectiveFrom: '2026-01-01', effectiveTo: '2026-12-31',
    levels: [
      { level: 'general', min: -0.5, max: -0.2, duration: 1, recovery: -0.1, recoveryCount: 2 },
      { level: 'serious', min: -1.0, max: -0.5, duration: 1, recovery: -0.1, recoveryCount: 2 },
      { level: 'severe', min: null, max: -1.0, duration: 1, recovery: -0.1, recoveryCount: 2 }
    ],
    trigger: '差值 ≤ -0.2 m 且连续 1 个测次',
    recovery: '差值 > -0.1 m 且连续 2 个测次',
    createdBy: '王海', updatedAt: dayOffset(-300, 10, 0), publishedAt: dayOffset(-320, 10, 0)
  },
  {
    id: 'RL-D-02', name: '水深低于维护值分级预警（Ⅱ级航道）', indicator: 'waterDepth', unit: 'm',
    baselineType: 'maintain', measure: 'diff', priority: 10, season: 'all',
    scope: { areaIds: ['AR-E'], channelIds: [], segmentIds: ['SG-XY-01', 'SG-MC-01'] },
    version: 'V2026.1', status: 'effective',
    effectiveFrom: '2026-01-01', effectiveTo: '2026-12-31',
    levels: [
      { level: 'general', min: -0.5, max: -0.2, duration: 2, recovery: -0.1, recoveryCount: 2 },
      { level: 'serious', min: -0.9, max: -0.5, duration: 2, recovery: -0.1, recoveryCount: 2 },
      { level: 'severe', min: null, max: -0.9, duration: 2, recovery: -0.1, recoveryCount: 2 }
    ],
    trigger: '差值 ≤ -0.2 m 且连续 2 个测次（减少单次测量误差误报）',
    recovery: '差值 > -0.1 m 且连续 2 个测次',
    createdBy: '陈曦', updatedAt: dayOffset(-300, 10, 30), publishedAt: dayOffset(-320, 11, 0)
  },
  {
    id: 'RL-W-01', name: '有效宽度不足分级预警', indicator: 'width', unit: 'm',
    baselineType: 'design', measure: 'diff', priority: 20, season: 'all',
    scope: { areaIds: ['AR-W'], channelIds: [], segmentIds: ['SG-YP-02'] },
    version: 'V2026.1', status: 'pending',
    effectiveFrom: '2027-01-01', effectiveTo: '2027-12-31',
    levels: [
      { level: 'general', min: -20, max: -10, duration: 1, recovery: -5, recoveryCount: 1 },
      { level: 'serious', min: -40, max: -20, duration: 1, recovery: -5, recoveryCount: 1 },
      { level: 'severe', min: null, max: -40, duration: 1, recovery: -5, recoveryCount: 1 }
    ],
    trigger: '差值 ≤ -10 m 且连续 1 个测次',
    recovery: '差值 > -5 m',
    createdBy: '周洋', updatedAt: dayOffset(-6, 15, 20), publishedAt: null
  },
  {
    id: 'RL-R-01', name: '弯曲半径不足预警', indicator: 'radius', unit: 'm',
    baselineType: 'design', measure: 'ratio', priority: 30, season: 'all',
    scope: { areaIds: ['AR-E'], channelIds: ['CH-XH'], segmentIds: [] },
    version: 'V2025.2', status: 'superseded',
    effectiveFrom: '2025-01-01', effectiveTo: '2025-12-31',
    levels: [
      { level: 'general', min: 0.9, max: 1.0, duration: 1, recovery: 0.98, recoveryCount: 1, includeLower: true },
      { level: 'serious', min: 0.8, max: 0.9, duration: 1, recovery: 0.98, recoveryCount: 1, includeLower: true }
    ],
    trigger: '实际/设计比例 ≤ 1.0',
    recovery: '比例 > 0.98',
    createdBy: '王海', updatedAt: dayOffset(-400, 9, 0), publishedAt: dayOffset(-420, 9, 0)
  },
  {
    id: 'RL-D-07', name: '水深低于维护值分级预警（新海港南段·草稿）', indicator: 'waterDepth', unit: 'm',
    baselineType: 'maintain', measure: 'diff', priority: 10, season: 'all',
    scope: { areaIds: ['AR-E'], channelIds: [], segmentIds: ['SG-XH-02'] },
    version: 'V2027.1', status: 'draft',
    effectiveFrom: '2027-01-01', effectiveTo: '2027-12-31',
    levels: [
      { level: 'general', min: -0.5, max: -0.2, duration: 1, recovery: -0.1, recoveryCount: 2 },
      { level: 'serious', min: -1.0, max: -0.5, duration: 1, recovery: -0.1, recoveryCount: 2 }
    ],
    trigger: '差值 ≤ -0.2 m 持续 1 个测次',
    recovery: '差值 > -0.1 m 连续 2 个测次',
    createdBy: '李澈', updatedAt: dayOffset(-2, 11, 0), publishedAt: null
  }
]

export function ruleSeason(rule) {
  return (rule && rule.season) || 'all'
}

export function normLevel(l) {
  return {
    level: l.level,
    min: l.min === undefined ? null : l.min,
    max: l.max === undefined ? null : l.max,
    includeLower: l.includeLower === true,
    duration: Number(l.duration) || 1,
    recovery: l.recovery === undefined ? 0 : Number(l.recovery),
    recoveryCount: Number(l.recoveryCount) || 1
  }
}

export function rulesOfSegment(segmentId) {
  return RULES.filter((r) => r.status === 'effective' && appliesToSegment(r, segmentId))
}
export function ruleById(id) { return RULES.find((r) => r.id === id) || null }
export function activeRuleFor(segmentId) {
  const list = rulesOfSegment(segmentId).sort((a, b) => a.priority - b.priority)
  return list[0] || null
}

export function appliesToSegment(rule, segmentId) {
  const seg = SEGMENT_MAP[segmentId]
  if (!seg || !rule || !rule.scope) return false
  const sc = rule.scope
  if ((sc.segmentIds || []).includes(segmentId)) return true
  if (!(sc.segmentIds || []).length && (sc.channelIds || []).includes(seg.channelId)) return true
  if (!(sc.segmentIds || []).length && !(sc.channelIds || []).length && (sc.areaIds || []).includes(seg.areaId)) return true
  return false
}

export function scopeSegments(rule) {
  if (!rule) return []
  return SEGMENTS.filter((s) => appliesToSegment(rule, s.id))
}

export function scopeText(rule) {
  const segs = scopeSegments(rule).map((s) => s.name).filter(Boolean)
  if (segs.length) return segs.join('、')
  return '全部航段'
}

function rangeText(l, measure, precision) {
  const p = precision || 2
  const n = (v) => num(v, p)
  if (l.min === null && l.max === null) return '覆盖全部比较量'
  if (l.min === null) return '≤ ' + n(l.max)
  if (l.max === null) return (l.includeLower ? '≥ ' : '> ') + n(l.min)
  if (l.includeLower) return n(l.min) + ' ≤ x < ' + n(l.max)
  return n(l.min) + ' < x ≤ ' + n(l.max)
}

export function levelRows(rule) {
  const meta = INDICATOR_META[rule.indicator] || {}
  return (rule.levels || []).map((raw) => {
    const l = normLevel(raw)
    return {
      ...l,
      rangeText: rangeText(l, rule.measure, meta.precision),
      rateText: rangeText(l, rule.measure, 2)
    }
  })
}

function overlapScope(a, b) {
  const segA = a.segmentIds || []
  const segB = b.segmentIds || []
  if (segA.length && segB.length) return segA.some((x) => segB.includes(x))
  const chA = a.channelIds || []
  const chB = b.channelIds || []
  if (chA.length && chB.length) return chA.some((x) => chB.includes(x))
  const arA = a.areaIds || []
  const arB = b.areaIds || []
  if (segA.length || chA.length) {
    if (!segB.length && !chB.length) return arA.some((x) => arB.includes(x))
    return false
  }
  return arA.some((x) => arB.includes(x))
}

function seasonOverlap(a, b) {
  const sa = ruleSeason(a)
  const sb = ruleSeason(b)
  return sa === 'all' || sb === 'all' || sa === sb
}

function datesOverlap(a, b) {
  const a1 = a.effectiveFrom || '0000-01-01'
  const a2 = a.effectiveTo || '9999-12-31'
  const b1 = b.effectiveFrom || '0000-01-01'
  const b2 = b.effectiveTo || '9999-12-31'
  return a1 <= b2 && b1 <= a2
}

// 保存/发布前校验：倒置、重叠、空档、边界归属、生效期与同优先级范围
export function validateRule(rule, allRules) {
  const errs = []
  const list = allRules || RULES
  const levels = (rule.levels || []).map(normLevel)
  if (!levels.length) {
    errs.push({ field: 'levels', tab: 'levels', levelIndex: -1, message: '至少配置一个预警等级；缺少阈值时只能保存草稿' })
  }
  levels.forEach((l, i) => {
    if (l.min !== null && l.max !== null && Number(l.min) >= Number(l.max)) {
      errs.push({ field: 'levels', tab: 'levels', levelIndex: i, message: '第 ' + (i + 1) + ' 行下限不得大于等于上限' })
    }
    if (l.duration < 1) errs.push({ field: 'levels', tab: 'levels', levelIndex: i, message: '第 ' + (i + 1) + ' 行持续测次不得小于 1' })
    if (l.recoveryCount < 1) errs.push({ field: 'levels', tab: 'levels', levelIndex: i, message: '第 ' + (i + 1) + ' 行恢复确认次数不得小于 1' })
  })
  const sorted = levels.map((l, i) => ({ ...l, index: i })).sort((a, b) => {
    const av = a.min === null ? -Infinity : Number(a.min)
    const bv = b.min === null ? -Infinity : Number(b.min)
    return av - bv
  })
  for (let i = 1; i < sorted.length; i++) {
    const prev = sorted[i - 1]
    const cur = sorted[i]
    if (prev.max === null) {
      errs.push({ field: 'levels', tab: 'levels', levelIndex: cur.index, message: '第 ' + (prev.index + 1) + ' 行上限留空表示无穷，不能与后续等级重叠' })
      continue
    }
    if (cur.min === null) {
      errs.push({ field: 'levels', tab: 'levels', levelIndex: cur.index, message: '第 ' + (cur.index + 1) + ' 行下限留空表示负无穷，不能与后续等级重叠' })
      continue
    }
    const gap = Number(cur.min) - Number(prev.max)
    if (gap > 0.0001) {
      errs.push({ field: 'levels', tab: 'levels', levelIndex: cur.index, message: '等级区间存在空档：' + num(prev.max, 2) + ' ~ ' + num(cur.min, 2) + ' 未被覆盖' })
    } else if (gap < -0.0001) {
      errs.push({ field: 'levels', tab: 'levels', levelIndex: cur.index, message: '等级区间重叠：' + num(cur.min, 2) + ' ~ ' + num(prev.max, 2) + ' 同时属于两个等级' })
    } else {
      const prevIncludes = prev.includeLower === false
      const curIncludes = cur.includeLower === true
      if (prevIncludes === curIncludes) {
        errs.push({
          field: 'levels', tab: 'levels', levelIndex: cur.index,
          message: '边界 ' + num(prev.max, 2) + ' 的等值归属冲突：' + (prevIncludes ? '两侧都包含' : '两侧都不包含') + '，请调整包含等号选项'
        })
      }
    }
  }
  const sc = rule.scope || { areaIds: [], channelIds: [], segmentIds: [] }
  if (!(sc.segmentIds || []).length && !(sc.channelIds || []).length && !(sc.areaIds || []).length) {
    errs.push({ field: 'scope', tab: 'scope', levelIndex: -1, message: '适用范围不能为空' })
  }
  const meta = INDICATOR_META[rule.indicator] || {}
  if (meta.unit && rule.unit !== meta.unit) {
    errs.push({ field: 'unit', tab: 'scope', levelIndex: -1, message: '单位须随指标联动为 ' + meta.unit })
  }
  if (meta.baselines && meta.baselines.indexOf(rule.baselineType) < 0) {
    errs.push({ field: 'baselineType', tab: 'scope', levelIndex: -1, message: '当前指标不允许使用该比较基线' })
  }
  if (rule.effectiveFrom && rule.effectiveTo && rule.effectiveFrom >= rule.effectiveTo) {
    errs.push({ field: 'effectiveTo', tab: 'scope', levelIndex: -1, message: '失效时间须晚于生效时间' })
  }
  if (!rule.effectiveFrom) errs.push({ field: 'effectiveFrom', tab: 'scope', levelIndex: -1, message: '须填写生效时间' })
  if (!/^V\d{4}\.\d+$/.test(rule.version || '')) {
    errs.push({ field: 'version', tab: 'scope', levelIndex: -1, message: '版本号格式应为 V2027.1' })
  }
  if (!rule.name || !rule.name.trim()) errs.push({ field: 'name', tab: 'scope', levelIndex: -1, message: '须填写规则名称' })
  if (!/^RL-[A-Z]+-\d+$/.test(rule.id || '')) errs.push({ field: 'id', tab: 'scope', levelIndex: -1, message: '规则编号格式应为 RL-字母-数字' })
  list.forEach((other) => {
    if (!other || other.id === rule.id) return
    if (other.status !== 'effective' && other.status !== 'pending') return
    if (other.indicator !== rule.indicator) return
    if (Number(other.priority) !== Number(rule.priority)) return
    if (!overlapScope(other.scope || {}, sc)) return
    if (!seasonOverlap(other, rule)) return
    if (datesOverlap(other, rule)) {
      errs.push({
        field: 'effectiveFrom', tab: 'scope', levelIndex: -1, severity: 'warn', code: 'effectiveConflict',
        message: '与 ' + other.id + '（' + other.version + '）生效期重叠且优先级相同；发布时须确认替代关系'
      })
    } else {
      errs.push({
        field: 'priority', tab: 'scope', levelIndex: -1, severity: 'warn', code: 'priorityScope',
        message: '与 ' + other.id + ' 同优先级且适用范围重叠；请确认判定顺序'
      })
    }
  })
  return errs
}

export function blockingErrors(errs) {
  return (errs || []).filter((e) => e.severity !== 'warn')
}

export function trialSamples() {
  return [
    { id: 'S1', kind: 'boundary', label: '边界等值：差值恰为 -0.20 m', value: 11.6, baseline: 11.8, consecutive: 1, hasSurvey: true, expect: '一般', expectedLevel: 'general', desc: '覆盖等于界值的归属' },
    { id: 'S2', kind: 'consecutive', label: '连续命中：差值 -0.30 m，连续 2 个测次', value: 11.5, baseline: 11.8, consecutive: 2, hasSurvey: true, expect: '一般', expectedLevel: 'general', desc: '验证持续时间条件' },
    { id: 'S3', kind: 'recovery', label: '恢复：差值 -0.05 m，回到恢复区间', value: 11.75, baseline: 11.8, consecutive: 2, hasSurvey: true, expect: '正常', expectedLevel: 'normal', desc: '验证恢复判定' },
    { id: 'S4', kind: 'missing', label: '缺测：无有效成果', value: null, baseline: 11.8, consecutive: 0, hasSurvey: false, expect: '待判定', expectedLevel: 'pending', desc: '缺测不判定等级' }
  ]
}

export function trialRun(rule, sample, opts) {
  const o = opts || {}
  if (!rule || rule.status === 'disabled' || rule.status === 'superseded') {
    return { level: 'pending', ruleId: rule ? rule.id : '', ruleVersion: rule ? rule.version : '', reason: '缺少适用规则：规则未生效或已停用', missing: true }
  }
  if (!sample || !sample.hasSurvey || sample.value === null || sample.value === undefined) {
    return { level: 'pending', ruleId: rule.id, ruleVersion: rule.version, amount: null, baseline: sample ? sample.baseline : null, reason: '无有效测次，按缺测处理，不判定等级', missing: true }
  }
  const baseline = o.baseline !== undefined && o.baseline !== null ? Number(o.baseline) : Number(sample.baseline)
  const value = Number(sample.value)
  const measure = rule.measure || 'diff'
  const amount = measure === 'ratio' ? value / baseline : measure === 'actual' ? value : value - baseline
  const levels = (rule.levels || []).map(normLevel).slice().sort((a, b) => {
    const av = a.min === null ? -Infinity : Number(a.min)
    const bv = b.min === null ? -Infinity : Number(b.min)
    return av - bv
  })
  if (sample.kind === 'recovery') {
    const rec = Number(rule.recovery)
    const recovered = amount > rec
    if (recovered) {
      return { level: 'normal', ruleId: rule.id, ruleVersion: rule.version, amount, baseline, diff: value - baseline, ratio: value / baseline, reason: '已回到恢复区间（' + (measure === 'ratio' ? '比例' : '差值') + ' > ' + num(rec, 2) + '）' }
    }
  }
  let hit = null
  let multi = false
  levels.forEach((l) => {
    const loOk = l.min === null ? true : (l.includeLower ? amount >= Number(l.min) : amount > Number(l.min))
    const hiOk = l.max === null ? true : (l.includeLower ? amount < Number(l.max) : amount <= Number(l.max))
    if (loOk && hiOk) {
      if (hit) multi = true
      hit = l
    }
  })
  if (!hit) return { level: 'normal', ruleId: rule.id, ruleVersion: rule.version, amount, baseline, diff: value - baseline, ratio: value / baseline, reason: '计算量未落入任何预警区间' }
  if (multi) return { level: hit.level, hit, amount, baseline, reason: '命中多个等级区间，规则边界需校验', multi: true }
  const need = Number(hit.duration) || 1
  if (sample.consecutive && sample.consecutive < need) {
    return { level: 'normal', hit, amount, baseline, diff: value - baseline, ratio: value / baseline, reason: '已命中' + levelText(hit.level) + '区间，但连续 ' + sample.consecutive + ' 个测次 < 要求 ' + need + ' 个，暂不升级' }
  }
  return {
    level: hit.level, hit, amount, baseline, diff: value - baseline, ratio: value / baseline,
    ruleId: rule.id, ruleVersion: rule.version,
    reason: '按' + (measure === 'ratio' ? '比例' : measure === 'actual' ? '实际值' : '差值') + '计算，落入' + levelText(hit.level) + '区间'
  }
}

export function publishedImpact(rule, allRules) {
  const list = allRules || RULES
  const segs = scopeSegments(rule)
  const replaced = list.filter((r) => r.id !== rule.id && r.status === 'effective' && r.indicator === rule.indicator && segs.some((s) => appliesToSegment(r, s.id)))
  return { segments: segs, replaced, effectiveAt: rule.effectiveFrom, events: 4 }
}

export function levelText(level) {
  const map = { general: '一般', serious: '较重', severe: '严重', normal: '正常', pending: '待判定' }
  return map[level] || level
}

export const RULE_HISTORY = [
  { id: 'RC-2026-11-30-01', ruleId: 'RL-D-01', version: 'V2026.1', type: '重算批次', at: dayOffset(-1, 9, 20), events: 4, diff: 0, note: '已发事件沿用 V2026.1；重算差异 0 起' },
  { id: 'TR-2026-11-28-02', ruleId: 'RL-D-01', version: 'V2026.1', type: '试算', at: dayOffset(-3, 14, 10), events: 0, diff: 0, note: '边界等值与连续命中试算通过' }
]
