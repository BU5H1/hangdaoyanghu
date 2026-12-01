// 5.2.1.6.1 航道基础属性库：航段台账、尺度版本、依据资料与现行状态
// 数据口径：设计值来自设计文件，维护值为现行养护尺度标准，计划目标为年度计划下达值。
import {
  SEGMENTS, SEGMENT_MAP, segmentById, TODAY, DAY, HOUR, at, dayOffset,
  fmtDate, fmtDateTime, dictLabel, unitName, num
} from './scale-common.js'

export const SAMPLE_TAG = '示例数据'

export const INDICATORS = [
  { key: 'waterDepth', label: '水深', unit: 'm', step: 0.1, precision: 1, required: true },
  { key: 'width', label: '有效宽度', unit: 'm', step: 1, precision: 0, required: true },
  { key: 'radius', label: '弯曲半径', unit: 'm', step: 10, precision: 0, required: false }
]

export const INDICATOR_MAP = Object.fromEntries(INDICATORS.map((x) => [x.key, x]))

// 航段属性扩展：水位基准、坐标系、资料来源（来源按权属只读或可编辑）
export const SEG_EXTRAS = {
  'SG-XH-01': { coordSystem: 'CGCS2000 国家大地坐标系', waterDatum: '理论最低潮面', sourceKind: '设计文件', sourceUnit: '海口市航道养护中心', sourceRef: '新海港进港航道工程总平面图（HD-XH-001）' },
  'SG-XH-02': { coordSystem: 'CGCS2000 国家大地坐标系', waterDatum: '理论最低潮面', sourceKind: '设计文件', sourceUnit: '海口市航道养护中心', sourceRef: '新海港航道南段设计图纸（HD-XH-002）' },
  'SG-XY-01': { coordSystem: 'CGCS2000 国家大地坐标系', waterDatum: '理论最低潮面', sourceKind: '批复文件', sourceUnit: '海口市航道养护中心', sourceRef: '琼航养〔2025〕42号' },
  'SG-XY-02': { coordSystem: 'CGCS2000 国家大地坐标系', waterDatum: '理论最低潮面', sourceKind: '批复文件', sourceUnit: '海口市航道养护中心', sourceRef: '琼航养〔2025〕42号' },
  'SG-MC-01': { coordSystem: 'CGCS2000 国家大地坐标系', waterDatum: '理论最低潮面', sourceKind: '批复文件', sourceUnit: '澄迈县航道养护中心', sourceRef: '琼航养〔2026〕03号' },
  'SG-YP-01': { coordSystem: 'CGCS2000 国家大地坐标系', waterDatum: '理论最低潮面', sourceKind: '验收资料', sourceUnit: '儋州市航道养护中心', sourceRef: '洋浦港20万吨级航道疏浚验收资料' },
  'SG-YP-02': { coordSystem: 'CGCS2000 国家大地坐标系', waterDatum: '理论最低潮面', sourceKind: '示意图', sourceUnit: '儋州市航道养护中心', sourceRef: '洋浦港疏浚段范围示意图' }
}

export function extrasOf(segmentId) {
  const seg = SEGMENT_MAP[segmentId]
  return SEG_EXTRAS[segmentId] || {
    coordSystem: 'CGCS2000 国家大地坐标系', waterDatum: (seg && seg.datum) || '理论最低潮面',
    sourceKind: '设计文件', sourceUnit: seg ? unitName(seg.unitId) : '', sourceRef: ''
  }
}

function vals(seg, plan, design, maintain) {
  const p = plan || {}
  const d = Object.assign({}, seg.design, design || {})
  const m = Object.assign({}, seg.maintain, maintain || {})
  return {
    waterDepth: { plan: p.waterDepth === undefined ? d.waterDepth : p.waterDepth, design: d.waterDepth, maintain: m.waterDepth },
    width: { plan: p.width === undefined ? d.width : p.width, design: d.width, maintain: m.width },
    radius: { plan: p.radius === undefined ? d.radius : p.radius, design: d.radius, maintain: m.radius }
  }
}

// 版本记录：现行版本只读；修改现行须复制为草稿；草稿不参与预警计算
export const VERSIONS = [
  {
    id: 'BV-XH01-251', segmentId: 'SG-XH-01', version: 'V2025.1', status: 'superseded',
    effectiveFrom: '2025-01-01', effectiveTo: '2025-12-31',
    basisNo: '琼航养〔2025〕08号', basisTitle: '关于下达2025年度航道养护尺度的通知',
    approvedAt: dayOffset(-690, 9, 30), approvedBy: '海南省航道管理局',
    updatedAt: dayOffset(-680, 15, 20), updatedBy: '王海',
    changeLog: '首次按航段登记维护尺度',
    datum: '理论最低潮面',
    values: vals(SEGMENT_MAP['SG-XH-01'], {}, {}, { waterDepth: 11.5, width: 195, radius: 1000 }),
    files: ['F-XH01-1']
  },
  {
    id: 'BV-XH01-261', segmentId: 'SG-XH-01', version: 'V2026.1', status: 'effective',
    effectiveFrom: '2026-01-01', effectiveTo: '2026-12-31',
    basisNo: '琼航养〔2026〕17号', basisTitle: '关于下达2026年度航道养护尺度的通知',
    approvedAt: dayOffset(-330, 10, 0), approvedBy: '海南省航道管理局',
    updatedAt: dayOffset(-320, 16, 40), updatedBy: '王海',
    changeLog: '水深由 11.5 m 调整为 11.8 m，依据年度疏浚计划复核',
    datum: '理论最低潮面',
    values: vals(SEGMENT_MAP['SG-XH-01']),
    files: ['F-XH01-1', 'F-XH01-2']
  },
  {
    id: 'BV-XH01-262', segmentId: 'SG-XH-01', version: 'V2026.2', status: 'draft',
    effectiveFrom: '2027-01-01', effectiveTo: '2027-12-31',
    basisNo: '琼航养〔2026〕31号', basisTitle: '关于下达2027年度航道养护尺度的通知（征求意见稿）',
    approvedAt: null, approvedBy: '',
    updatedAt: dayOffset(-2, 9, 15), updatedBy: '李澈',
    changeLog: '依据 2026 年测量成果复核，计划水深提高至 12.0 m，宽度调整为 205 m',
    datum: '理论最低潮面',
    values: vals(SEGMENT_MAP['SG-XH-01'], { waterDepth: 12.0, width: 205, radius: 1200 }, {}, { waterDepth: 12.0, width: 205, radius: 1000 }),
    files: ['F-XH01-3']
  },
  {
    id: 'BV-XH02-261', segmentId: 'SG-XH-02', version: 'V2026.1', status: 'effective',
    effectiveFrom: '2026-01-01', effectiveTo: '2026-12-31',
    basisNo: '琼航养〔2026〕17号', basisTitle: '关于下达2026年度航道养护尺度的通知',
    approvedAt: dayOffset(-330, 10, 0), approvedBy: '海南省航道管理局',
    updatedAt: dayOffset(-320, 16, 45), updatedBy: '王海',
    changeLog: '沿用 2025 年维护尺度',
    datum: '理论最低潮面',
    values: vals(SEGMENT_MAP['SG-XH-02']),
    files: ['F-XH02-1']
  },
  {
    id: 'BV-XY01-252', segmentId: 'SG-XY-01', version: 'V2025.2', status: 'effective',
    effectiveFrom: '2025-07-01', effectiveTo: '2026-12-31',
    basisNo: '琼航养〔2025〕42号', basisTitle: '关于秀英港航道养护尺度的批复',
    approvedAt: dayOffset(-515, 14, 30), approvedBy: '海南省航道管理局',
    updatedAt: dayOffset(-500, 11, 10), updatedBy: '陈曦',
    changeLog: '回旋水域与主航道合并复核，统一维护尺度',
    datum: '理论最低潮面',
    values: vals(SEGMENT_MAP['SG-XY-01']),
    files: ['F-XY01-1']
  },
  {
    id: 'BV-XY02-252', segmentId: 'SG-XY-02', version: 'V2025.2', status: 'effective',
    effectiveFrom: '2025-07-01', effectiveTo: '2026-12-31',
    basisNo: '琼航养〔2025〕42号', basisTitle: '关于秀英港航道养护尺度的批复',
    approvedAt: dayOffset(-515, 14, 30), approvedBy: '海南省航道管理局',
    updatedAt: dayOffset(-500, 11, 10), updatedBy: '陈曦',
    changeLog: '回旋水域与主航道合并复核，统一维护尺度',
    datum: '理论最低潮面',
    values: vals(SEGMENT_MAP['SG-XY-02']),
    files: ['F-XY01-1']
  },
  {
    id: 'BV-MC01-261', segmentId: 'SG-MC-01', version: 'V2026.1', status: 'effective',
    effectiveFrom: '2026-03-01', effectiveTo: '2026-12-31',
    basisNo: '琼航养〔2026〕03号', basisTitle: '关于马村港进港航道养护尺度的批复',
    approvedAt: dayOffset(-280, 9, 0), approvedBy: '海南省航道管理局',
    updatedAt: dayOffset(-270, 14, 0), updatedBy: '陈曦',
    changeLog: '新建航段首次登记；有效期至 2026-12-31，需在到期前完成复核',
    datum: '理论最低潮面',
    values: vals(SEGMENT_MAP['SG-MC-01']),
    files: ['F-MC01-1']
  },
  {
    id: 'BV-YP01-261', segmentId: 'SG-YP-01', version: 'V2026.1', status: 'effective',
    effectiveFrom: '2026-04-01', effectiveTo: '2027-03-31',
    basisNo: '琼航养〔2026〕09号', basisTitle: '关于洋浦港航道养护尺度的批复',
    approvedAt: dayOffset(-250, 10, 30), approvedBy: '海南省航道管理局',
    updatedAt: dayOffset(-240, 15, 30), updatedBy: '周洋',
    changeLog: '依据 20 万吨级航道疏浚验收成果复核',
    datum: '理论最低潮面',
    values: vals(SEGMENT_MAP['SG-YP-01']),
    files: ['F-YP01-1']
  },
  {
    id: 'BV-YP02-271', segmentId: 'SG-YP-02', version: 'V2027.1', status: 'draft',
    effectiveFrom: '2027-01-01', effectiveTo: '2027-12-31',
    basisNo: '琼航养〔2026〕34号', basisTitle: '关于洋浦港疏浚段养护尺度的批复（草稿）',
    approvedAt: null, approvedBy: '',
    updatedAt: dayOffset(-5, 16, 20), updatedBy: '周洋',
    changeLog: '疏浚段新增登记，等待审核发布',
    datum: '理论最低潮面',
    values: vals(SEGMENT_MAP['SG-YP-02']),
    files: ['F-YP02-1']
  }
]

export function versionsOf(segmentId) {
  return VERSIONS.filter((v) => v.segmentId === segmentId)
    .sort((a, b) => (a.version < b.version ? 1 : -1))
}
export function currentVersion(segmentId) {
  return VERSIONS.find((v) => v.segmentId === segmentId && v.status === 'effective') || null
}
export function draftOf(segmentId) {
  return VERSIONS.find((v) => v.segmentId === segmentId && (v.status === 'draft' || v.status === 'inReview')) || null
}
export function versionById(id) { return VERSIONS.find((v) => v.id === id) || null }

// 台账表格行：一航段一行，列出三项指标的计划/设计/维护值与版本状态
export const SEGMENT_ROWS = SEGMENTS.map((s) => {
  const cur = currentVersion(s.id)
  const draft = draftOf(s.id)
  const to = new Date(s.validTo).getTime()
  const daysLeft = Math.round((to - TODAY) / DAY)
  return {
    ...s,
    current: cur,
    draft,
    daysLeft,
    expiring: !!cur && daysLeft >= 0 && daysLeft <= 60,
    expired: !!cur && daysLeft < 0,
    hasGeo: !!s.geoPath,
    plan: cur ? cur.values : null
  }
})

// 资料与依据
export const FILES = [
  { id: 'F-XH01-1', segmentId: 'SG-XH-01', name: '新海港航道2026年度多波束测量报告.pdf', type: '测量报告', size: '18.2 MB', at: dayOffset(-12, 15, 20), by: '测绘一分院', url: '' },
  { id: 'F-XH01-2', segmentId: 'SG-XH-01', name: '琼航养〔2026〕17号 批复文件.pdf', type: '批复文件', size: '1.1 MB', at: dayOffset(-320, 16, 30), by: '王海', url: '' },
  { id: 'F-XH01-3', segmentId: 'SG-XH-01', name: '2027年度养护尺度复核说明（征求意见）.docx', type: '复核说明', size: '0.6 MB', at: dayOffset(-2, 9, 10), by: '李澈', url: '' },
  { id: 'F-XH02-1', segmentId: 'SG-XH-02', name: '新海港航道南段设计图纸（总平面）.dwg', type: '设计图纸', size: '6.8 MB', at: dayOffset(-420, 10, 0), by: '设计院', url: '' },
  { id: 'F-XY01-1', segmentId: 'SG-XY-01', name: '秀英港航道养护尺度批复（2025）.pdf', type: '批复文件', size: '0.9 MB', at: dayOffset(-515, 14, 40), by: '陈曦', url: '' },
  { id: 'F-MC01-1', segmentId: 'SG-MC-01', name: '马村港进港航道测量成果（2026-08）.pdf', type: '测量报告', size: '9.4 MB', at: dayOffset(-95, 11, 0), by: '测绘二分院', url: '' },
  { id: 'F-YP01-1', segmentId: 'SG-YP-01', name: '洋浦港20万吨级航道疏浚验收资料.pdf', type: '验收资料', size: '24.6 MB', at: dayOffset(-245, 9, 30), by: '工程科', url: '' },
  { id: 'F-YP02-1', segmentId: 'SG-YP-02', name: '洋浦港疏浚段范围示意图.pdf', type: '示意图', size: '3.2 MB', at: dayOffset(-6, 10, 0), by: '周洋', url: '' }
]
export function filesOf(segmentId) { return FILES.filter((f) => f.segmentId === segmentId) }

// 外部系统引用：不允许在本页重录，仅跳转
export const EXTERNAL_REFS = [
  { id: 'R-1', name: '航段设计文件（档案系统）', kind: '档案', target: '档案管理系统 · 设计文件库', note: '按档案号检索，不在本页维护' },
  { id: 'R-2', name: '现行养护尺度批复（公文系统）', kind: '公文', target: '公文流转系统', note: '以批复原文为准' },
  { id: 'R-3', name: '航道电子海图（一张图）', kind: '空间', target: '航道一张图', note: '几何中心线与范围以一张图为准' }
]

// 操作记录（仅追加，不可编辑）
export const BASE_LOGS = [
  { id: 'L-9', at: dayOffset(-2, 9, 16), user: '李澈', action: '创建草稿', target: 'SG-XH-01 · V2026.2', detail: '复制 V2026.1 后修改水深、宽度' },
  { id: 'L-8', at: dayOffset(-12, 15, 26), user: '测绘一分院', action: '上传资料', target: 'F-XH01-1', detail: '2026 年度多波束测量报告' },
  { id: 'L-7', at: dayOffset(-95, 11, 4), user: '测绘二分院', action: '上传资料', target: 'F-MC01-1', detail: '马村港进港航道测量成果' },
  { id: 'L-6', at: dayOffset(-240, 15, 31), user: '周洋', action: '发布版本', target: 'SG-YP-01 · V2026.1', detail: '按批复生效 2026-04-01' },
  { id: 'L-5', at: dayOffset(-270, 14, 2), user: '陈曦', action: '发布版本', target: 'SG-MC-01 · V2026.1', detail: '新建航段首次登记' }
]

export function fieldLabel(key) {
  const m = { version: '版本号', effectiveFrom: '生效日期', effectiveTo: '失效日期', basisNo: '依据文号', basisTitle: '依据名称', changeLog: '变更说明', datum: '深度基准', waterDatum: '水位基准', coordSystem: '坐标系', sourceUnit: '资料维护单位', sourceKind: '来源类型', sourceRef: '来源说明' }
  return m[key] || key
}

// 版本对比：字段级差异，含三项尺度值
export function diffVersions(a, b) {
  if (!a || !b) return []
  const rows = []
  const f = ['version', 'effectiveFrom', 'effectiveTo', 'basisNo', 'basisTitle', 'datum', 'waterDatum', 'coordSystem', 'sourceUnit', 'sourceKind', 'sourceRef', 'changeLog']
  f.forEach((k) => {
    const from = a[k] === null || a[k] === undefined ? '' : String(a[k])
    const to = b[k] === null || b[k] === undefined ? '' : String(b[k])
    if (from !== to) rows.push({ group: '基础信息', field: fieldLabel(k), from: from || '—', to: to || '—', changed: true })
  })
  INDICATORS.forEach((ind) => {
    const av = a.values[ind.key] || {}
    const bv = b.values[ind.key] || {}
    ;['plan', 'design', 'maintain'].forEach((k) => {
      if (av[k] !== bv[k]) {
        rows.push({
          group: ind.label,
          field: { plan: '计划目标', design: '设计值', maintain: '维护值' }[k],
          from: av[k] === undefined ? '—' : num(av[k], ind.precision) + ' ' + ind.unit,
          to: bv[k] === undefined ? '—' : num(bv[k], ind.precision) + ' ' + ind.unit,
          changed: true
        })
      }
    })
  })
  return rows
}

// 保存前校验：维护值不得高于设计值，有效期必须连续且不早于今天
export function validateDraft(d) {
  const errs = []
  if (!d.version || !/^V\d{4}\.\d+$/.test(d.version)) errs.push({ field: 'version', message: '版本号格式应为 V2027.1' })
  if (!d.effectiveFrom || !d.effectiveTo) errs.push({ field: 'effectiveFrom', message: '生效与失效日期必填' })
  else if (d.effectiveFrom >= d.effectiveTo) errs.push({ field: 'effectiveTo', message: '失效日期须晚于生效日期' })
  if (!d.basisNo) errs.push({ field: 'basisNo', message: '依据文号必填' })
  if (!d.changeLog || d.changeLog.trim().length < 6) errs.push({ field: 'changeLog', message: '变更说明至少 6 个字，便于追溯' })
  const v = d.values || {}
  if (!(v.waterDepth && v.waterDepth.maintain > 0)) errs.push({ field: 'waterDepth', message: '维护水深必须大于 0' })
  if (!(v.width && v.width.maintain > 0)) errs.push({ field: 'width', message: '维护宽度必须大于 0' })
  if (v.waterDepth && v.waterDepth.maintain > v.waterDepth.design) errs.push({ field: 'waterDepth', message: '维护水深不得高于设计水深' })
  if (v.width && v.width.maintain > v.width.design) errs.push({ field: 'width', message: '维护宽度不得大于设计宽度' })
  const other = VERSIONS.filter((x) => x.segmentId === d.segmentId && x.id !== d.id && x.status === 'draft')
  if (other.length) errs.push({ field: 'version', message: '该航段已有草稿版本 ' + other[0].version + '，请先处理' })
  return errs
}

export function blankDraft(seg) {
  return {
    id: 'BV-' + seg.id + '-N' + Date.now(),
    segmentId: seg.id,
    version: 'V2027.' + (1 + versionsOf(seg.id).length),
    status: 'draft',
    effectiveFrom: '2027-01-01',
    effectiveTo: '2027-12-31',
    basisNo: '',
    basisTitle: '',
    approvedAt: null,
    approvedBy: '',
    updatedAt: Date.now(),
    updatedBy: '当前用户',
    changeLog: '',
    datum: '理论最低潮面',
    values: JSON.parse(JSON.stringify((currentVersion(seg.id) || { values: vals(seg) }).values)),
    files: []
  }
}
