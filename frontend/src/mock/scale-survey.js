// 5.2.1.6.2 尺度探测成果：测次台账、质量核查、断面与浅点
import {
  SEGMENTS, SEGMENT_MAP, segmentById, TODAY, DAY, HOUR, at, dayOffset, num, fmtDate, fmtDateTime
} from './scale-common.js'

export const SAMPLE_TAG = '示例数据'

export const SOURCES = ['multibeam', 'singlebeam', 'usv', 'historical']

// 质量核查项与判定标准
export const QUALITY_ITEMS = [
  { key: 'outOfBounds', label: '越界点', standard: '测点须落在航段边界或测区范围内，越界点剔除后重新统计', blocking: true },
  { key: 'timeAbnormal', label: '时间异常', standard: '采集时间须落在测次起止时间内，且不晚于成果接收时间', blocking: true },
  { key: 'duplicate', label: '重复点', standard: '同一坐标与采集时刻仅保留一条，重复点自动归并', blocking: false },
  { key: 'datumUnknown', label: '基准不明', standard: '垂直基准须与航段台账一致，缺失或不明不得参与计算', blocking: true },
  { key: 'coverageIncomplete', label: '覆盖不完整', standard: '覆盖边界须覆盖应测范围，缺测区不得按无异常处理', blocking: true },
  { key: 'jump', label: '疑似突变', standard: '相邻测点水深变化超过 3 m 须人工确认，确认前标记待核查', blocking: true }
]

function boundaryOf(seg) {
  if (!seg.geoPath) return null
  const path = seg.geoPath
  const left = []
  const right = []
  path.forEach((p, i) => {
    const prev = path[Math.max(0, i - 1)]
    const next = path[Math.min(path.length - 1, i + 1)]
    const dx = next[0] - prev[0]
    const dy = next[1] - prev[1]
    const len = Math.sqrt(dx * dx + dy * dy) || 1
    const nx = (-dy / len) * 0.0016
    const ny = (dx / len) * 0.0016
    left.push([p[0] + nx, p[1] + ny])
    right.push([p[0] - nx, p[1] - ny])
  })
  return left.concat(right.reverse())
}

// 断面：沿里程取设计水深与实测水深，构造可解释的起伏
function buildProfile(seg, seed, minDepth, minKm) {
  const arr = []
  const n = 48
  const cur = seg.maintain.waterDepth
  for (let i = 0; i <= n; i++) {
    const km = seg.startKm + ((seg.endKm - seg.startKm) * i) / n
    const wave = Math.sin((i + seed) / 4.2) * 0.22 + Math.cos((i + seed) / 7.5) * 0.16
    let depth = cur + 0.45 + wave
    if (minKm && Math.abs(km - minKm) < (seg.endKm - seg.startKm) / n * 2.6) depth = minDepth + Math.abs(km - minKm) * 0.32
    arr.push({
      km: Number(km.toFixed(3)),
      depth: Number(depth.toFixed(2)),
      maintain: cur,
      design: seg.design.waterDepth
    })
  }
  return arr
}

export const SURVEYS = [
  {
    id: 'SC-2026-021', segmentId: 'SG-XH-01', source: 'multibeam', type: '面', status: 'pending',
    periodStart: dayOffset(-4, 8, 0), periodEnd: dayOffset(-3, 17, 30), receivedAt: dayOffset(-2, 9, 20),
    operator: '测绘一分院', fileName: 'XH01_20261126_multibeam.xyz',
    points: 486213, lines: 0, coverage: 0.97, datum: '理论最低潮面', tide: '已改正',
    minDepth: 10.62, minKm: 1.42, volume: 0, amount: 0,
    quality: [
      { key: 'outOfBounds', count: 12, ok: false, note: '东侧边界外 3–8 m 共 12 点，已剔除' },
      { key: 'timeAbnormal', count: 3, ok: false, note: '采集时间早于测次开始 26 分钟' },
      { key: 'duplicate', count: 21, ok: false, note: '同一坐标同一时刻重复，已归并' },
      { key: 'datumUnknown', count: 0, ok: true, note: '理论最低潮面，与台账一致' },
      { key: 'coverageIncomplete', count: 1, ok: false, note: 'K3+050–K3+180 东侧约 40 m 宽未覆盖' },
      { key: 'jump', count: 2, ok: false, note: 'K1+400 附近相邻点变化 3.6 m，待人工确认' }
    ],
    notes: 'K1+200–K1+860 存在连续浅点，最低 10.62 m，建议采用后触发预警',
    boundary: boundaryOf(SEGMENT_MAP['SG-XH-01']),
    profile: buildProfile(SEGMENT_MAP['SG-XH-01'], 2, 10.62, 1.42),
    calc: false
  },
  {
    id: 'SC-2026-016', segmentId: 'SG-XH-01', source: 'multibeam', type: '面', status: 'adopted',
    periodStart: dayOffset(-10, 8, 0), periodEnd: dayOffset(-9, 17, 0), receivedAt: dayOffset(-8, 10, 30),
    operator: '测绘一分院', fileName: 'XH01_20261118_multibeam.xyz',
    points: 471908, lines: 0, coverage: 0.98, datum: '理论最低潮面', tide: '已改正',
    minDepth: 10.71, minKm: 1.42, volume: 0, amount: 0,
    quality: [
      { key: 'outOfBounds', count: 0, ok: true, note: '全部落在测区内' },
      { key: 'timeAbnormal', count: 0, ok: true, note: '时间连续' },
      { key: 'duplicate', count: 3, ok: true, note: '已归并' },
      { key: 'datumUnknown', count: 0, ok: true, note: '基准一致' },
      { key: 'coverageIncomplete', count: 0, ok: true, note: '覆盖完整' },
      { key: 'jump', count: 0, ok: true, note: '无异常突变' }
    ],
    notes: '已采用，K1+420 一带最低 10.71 m，触发严重预警',
    boundary: null,
    profile: buildProfile(SEGMENT_MAP['SG-XH-01'], 1, 10.71, 1.42),
    calc: true
  },
  {
    id: 'SC-2026-018', segmentId: 'SG-YP-01', source: 'multibeam', type: '面', status: 'adopted',
    periodStart: dayOffset(-12, 7, 30), periodEnd: dayOffset(-11, 18, 0), receivedAt: dayOffset(-10, 10, 5),
    operator: '测绘二分院', fileName: 'YP01_20261118_multibeam.xyz',
    points: 612400, lines: 0, coverage: 0.99, datum: '理论最低潮面', tide: '已改正',
    minDepth: 13.86, minKm: 2.8, volume: 0, amount: 0,
    quality: [
      { key: 'outOfBounds', count: 0, ok: true, note: '全部落在测区内' },
      { key: 'timeAbnormal', count: 0, ok: true, note: '时间连续' },
      { key: 'duplicate', count: 6, ok: true, note: '已归并' },
      { key: 'datumUnknown', count: 0, ok: true, note: '基准一致' },
      { key: 'coverageIncomplete', count: 0, ok: true, note: '覆盖完整' },
      { key: 'jump', count: 0, ok: true, note: '无异常突变' }
    ],
    notes: '覆盖完整，质量合格，已用于 11 月判定',
    boundary: boundaryOf(SEGMENT_MAP['SG-YP-01']),
    profile: buildProfile(SEGMENT_MAP['SG-YP-01'], 5, 13.86, 2.8),
    calc: true
  },
  {
    id: 'SC-2026-015', segmentId: 'SG-XY-01', source: 'singlebeam', type: '断面', status: 'adopted',
    periodStart: dayOffset(-20, 9, 0), periodEnd: dayOffset(-19, 16, 0), receivedAt: dayOffset(-18, 11, 40),
    operator: '海口航道站', fileName: 'XY01_20261110_singlebeam.csv',
    points: 1860, lines: 12, coverage: 0.72, datum: '理论最低潮面', tide: '已改正',
    minDepth: 9.24, minKm: 0.9, volume: 0, amount: 0,
    quality: [
      { key: 'outOfBounds', count: 0, ok: true, note: '测线均在航道内' },
      { key: 'timeAbnormal', count: 1, ok: true, note: '1 条测线时间标记错误，已按航迹重算' },
      { key: 'duplicate', count: 0, ok: true, note: '无重复' },
      { key: 'datumUnknown', count: 0, ok: true, note: '基准一致' },
      { key: 'coverageIncomplete', count: 1, ok: true, note: '按断面布设，覆盖率 72% 属正常' },
      { key: 'jump', count: 0, ok: true, note: '无异常突变' }
    ],
    notes: '断面测深，用于 K0+800–K1+000 局部复核',
    boundary: boundaryOf(SEGMENT_MAP['SG-XY-01']),
    profile: buildProfile(SEGMENT_MAP['SG-XY-01'], 8, 9.24, 0.9),
    calc: true
  },
  {
    id: 'SC-2026-012', segmentId: 'SG-MC-01', source: 'usv', type: '面', status: 'limited',
    periodStart: dayOffset(-34, 8, 0), periodEnd: dayOffset(-33, 15, 30), receivedAt: dayOffset(-32, 9, 0),
    operator: '测绘二分院', fileName: 'MC01_20261028_usv.xyz',
    points: 128400, lines: 0, coverage: 0.63, datum: '理论最低潮面', tide: '已改正',
    minDepth: 9.95, minKm: 3.6, volume: 0, amount: 0,
    quality: [
      { key: 'outOfBounds', count: 4, ok: true, note: '已剔除' },
      { key: 'timeAbnormal', count: 0, ok: true, note: '时间正常' },
      { key: 'duplicate', count: 2, ok: true, note: '已归并' },
      { key: 'datumUnknown', count: 0, ok: true, note: '基准一致' },
      { key: 'coverageIncomplete', count: 1, ok: false, note: 'K4+600–K5+400 未覆盖（养殖区避让）' },
      { key: 'jump', count: 0, ok: true, note: '无异常突变' }
    ],
    notes: '限定 K0+000–K4+600 参与计算；未覆盖段不得按无异常处理',
    limitRange: 'K0+000–K4+600',
    boundary: boundaryOf(SEGMENT_MAP['SG-MC-01']),
    profile: buildProfile(SEGMENT_MAP['SG-MC-01'], 11, 9.95, 3.6),
    calc: true
  },
  {
    id: 'SC-2026-009', segmentId: 'SG-XH-02', source: 'historical', type: '面', status: 'returned',
    periodStart: dayOffset(-70, 0, 0), periodEnd: dayOffset(-68, 0, 0), receivedAt: dayOffset(-66, 14, 20),
    operator: '外部单位', fileName: 'XH02_历史资料_2025.pdf',
    points: 0, lines: 0, coverage: 0, datum: '', tide: '未说明',
    minDepth: 0, minKm: 0, volume: 0, amount: 0,
    quality: [
      { key: 'outOfBounds', count: 0, ok: true, note: '无坐标，无法核查' },
      { key: 'timeAbnormal', count: 0, ok: true, note: '采集时间未标注' },
      { key: 'duplicate', count: 0, ok: true, note: '无' },
      { key: 'datumUnknown', count: 1, ok: false, note: '未说明深度基准，无法换算' },
      { key: 'coverageIncomplete', count: 1, ok: false, note: '仅有图示范围，无覆盖边界数据' },
      { key: 'jump', count: 0, ok: true, note: '无' }
    ],
    notes: '退回原因：缺深度基准与测点数据，仅有扫描图，无法作为计算依据',
    rejectReason: '缺深度基准与测点数据，补测后再报',
    boundary: null,
    profile: buildProfile(SEGMENT_MAP['SG-XH-02'], 3, 11.5, 2.2),
    calc: false
  }
]

export function surveysOf(segmentId) { return SURVEYS.filter((s) => s.segmentId === segmentId) }
export function surveyById(id) { return SURVEYS.find((s) => s.id === id) || null }
export function blockingFailures(s) {
  return (s.quality || []).filter((q) => !q.ok && (QUALITY_ITEMS.find((x) => x.key === q.key) || {}).blocking)
}

// 浅点清单：参与预警计算的依据点
export const SHALLOW_POINTS = [
  { surveyId: 'SC-2026-021', segmentId: 'SG-XH-01', km: 1.42, offset: '左 12 m', depth: 10.62, maintain: 11.8, design: 12.5, diff: -1.18, level: 'severe', note: '连续 4 个测点低于 11.0 m' },
  { surveyId: 'SC-2026-021', segmentId: 'SG-XH-01', km: 1.58, offset: '左 16 m', depth: 10.74, maintain: 11.8, design: 12.5, diff: -1.06, level: 'severe', note: '与 K1+420 连成浅点带' },
  { surveyId: 'SC-2026-021', segmentId: 'SG-XH-01', km: 1.76, offset: '中线', depth: 11.05, maintain: 11.8, design: 12.5, diff: -0.75, level: 'serious', note: '位于主航道中心线' },
  { surveyId: 'SC-2026-021', segmentId: 'SG-XH-01', km: 2.02, offset: '右 8 m', depth: 11.32, maintain: 11.8, design: 12.5, diff: -0.48, level: 'general', note: '接近一般预警阈值' },
  { surveyId: 'SC-2026-021', segmentId: 'SG-XH-01', km: 2.24, offset: '左 20 m', depth: 11.46, maintain: 11.8, design: 12.5, diff: -0.34, level: 'general', note: '边缘浅点' },
  { surveyId: 'SC-2026-015', segmentId: 'SG-XY-01', km: 0.9, offset: '左 10 m', depth: 9.24, maintain: 9.8, design: 10.5, diff: -0.56, level: 'serious', note: '断面测深发现' },
  { surveyId: 'SC-2026-015', segmentId: 'SG-XY-01', km: 1.86, offset: '右 14 m', depth: 9.62, maintain: 9.8, design: 10.5, diff: -0.18, level: 'general', note: '轻微不足' },
  { surveyId: 'SC-2026-012', segmentId: 'SG-MC-01', km: 3.6, offset: '中线', depth: 9.95, maintain: 10.2, design: 11.0, diff: -0.25, level: 'general', note: '限定范围内，可参与计算' }
]
export function shallowOfSurvey(id) { return SHALLOW_POINTS.filter((p) => p.surveyId === id) }

// 导入预览：解析结果、字段映射与问题清单，供三步导入确认
export const IMPORT_PREVIEW = {
  fileName: 'XH01_20261126_multibeam.xyz',
  fileSize: '386 MB',
  source: 'multibeam',
  segmentId: 'SG-XH-01',
  total: 486213,
  valid: 486177,
  duplicate: 21,
  outOfBounds: 12,
  timeAbnormal: 3,
  datumMissing: 0,
  coverage: 0.97,
  missingRange: 'K3+050–K3+180 东侧约 40 m 未覆盖',
  fields: [
    { raw: 'X', target: '经度', required: true, matched: true },
    { raw: 'Y', target: '纬度', required: true, matched: true },
    { raw: 'Z', target: '水深', required: true, matched: true },
    { raw: 'T', target: '采集时间', required: true, matched: true },
    { raw: 'LINE', target: '测线号', required: false, matched: true },
    { raw: 'FLAG', target: '质量标记', required: false, matched: false }
  ],
  problems: [
    { row: 10231, km: 'K1+420', offset: '左 12 m', depth: 10.62, issue: 'jump', note: '与相邻点差 3.6 m，待确认' },
    { row: 44820, km: 'K3+080', offset: '右 41 m', depth: 0, issue: 'outOfBounds', note: '越出东侧边界 6 m' },
    { row: 51230, km: 'K1+760', offset: '中线', depth: 11.05, issue: 'duplicate', note: '同坐标同时间重复，保留首条' },
    { row: 60218, km: 'K2+410', offset: '—', depth: 0, issue: 'timeAbnormal', note: '采集时间早于测次开始 26 分钟' }
  ]
}

// 由导入表单构造待核查成果（演示：解析统计取自 IMPORT_PREVIEW）
export function buildImportSurvey(form) {
  const f = form || {}
  const seg = segmentById(f.segmentId) || SEGMENTS[0]
  const base = seg.maintain ? seg.maintain.waterDepth : 10
  let n = 22
  while (SURVEYS.some((s) => s.id === 'SC-2026-0' + n)) n += 1
  const minDepth = Number((base - 0.62).toFixed(2))
  const quality = [
    { key: 'outOfBounds', count: IMPORT_PREVIEW.outOfBounds, ok: false, note: '越界点已剔除，须确认测区边界' },
    { key: 'timeAbnormal', count: IMPORT_PREVIEW.timeAbnormal, ok: false, note: '采集时间早于测次开始，须说明' },
    { key: 'duplicate', count: IMPORT_PREVIEW.duplicate, ok: IMPORT_PREVIEW.duplicate === 0, note: '同坐标同时间重复，已保留首条' },
    { key: 'datumUnknown', count: 0, ok: true, note: '已声明理论最低潮面' },
    { key: 'coverageIncomplete', count: 1, ok: false, note: IMPORT_PREVIEW.missingRange },
    { key: 'jump', count: 1, ok: false, note: 'K1+420 与相邻点差 3.6 m，待人工确认' }
  ]
  return enrichSurvey({
    id: 'SC-2026-0' + n,
    segmentId: seg.id,
    source: f.source || 'multibeam',
    status: 'pending',
    calc: false,
    periodStart: dayOffset(-1, 8, 0),
    periodEnd: dayOffset(-1, 17, 30),
    receivedAt: Date.now(),
    operator: '当前用户',
    fileName: f.fileName || IMPORT_PREVIEW.fileName,
    type: f.type || '面',
    points: IMPORT_PREVIEW.valid,
    coverage: IMPORT_PREVIEW.coverage,
    datum: '理论最低潮面',
    tide: '实时潮位改正（附近验潮站）',
    minDepth: minDepth,
    minKm: 1.42,
    quality: quality,
    notes: '导入解析完成，存在越界、时间、覆盖与突变问题，须逐条确认后再核查。',
    boundary: boundaryOf(seg),
    profile: buildProfile(seg, 5, minDepth, 1.42),
    limitRange: '',
    rejectReason: ''
  })
}

// 采用/退回/限定范围的动作校验
export function validateAction(s, action, payload) {
  const errs = []
  const p = payload || {}
  if (action === 'adopt') {
    if (blockingFailures(s).length && !p.acknowledge) errs.push('仍有阻塞项未处理，须先勾选"已确认处理结果"')
    if (!p.rangeConfirmed) errs.push('须确认参与计算的里程范围')
  }
  if (action === 'return' && (!p.reason || p.reason.trim().length < 6)) errs.push('退回须填写不少于 6 个字的原因')
  if (action === 'limit') {
    if (!p.range) errs.push('限定范围须填写可用里程范围')
    if (!p.reason || p.reason.trim().length < 6) errs.push('限定范围须说明原因')
  }
  return errs
}


// ---------- 5.2.1.6.2 补充：批次接入、图层、断面、版本留痕与两期对比 ----------

export const SURVEY_TYPES = ['点', '线', '面', '断面']

// 导入字段映射：坐标、时间、要素值、单位、垂直基准、断面编号、里程
export const IMPORT_FIELDS = [
  { raw: 'X / LON', target: '坐标（经度）', group: '坐标', required: true, sample: '110.3128', unit: '°', matched: true },
  { raw: 'Y / LAT', target: '坐标（纬度）', group: '坐标', required: true, sample: '20.0286', unit: '°', matched: true },
  { raw: 'T', target: '采集时间', group: '时间', required: true, sample: '2026-11-26 09:24:10', unit: '—', matched: true },
  { raw: 'Z', target: '要素值（水深）', group: '要素值', required: true, sample: '10.62', unit: 'm', matched: true },
  { raw: 'UNIT', target: '单位', group: '要素值', required: true, sample: 'm', unit: '—', matched: true },
  { raw: 'DATUM', target: '垂直基准', group: '基准', required: true, sample: '理论最低潮面', unit: '—', matched: true },
  { raw: 'SEC', target: '断面编号', group: '断面', required: false, sample: 'CS-XH01-03', unit: '—', matched: true },
  { raw: 'KM', target: '里程', group: '里程', required: false, sample: 'K1+420', unit: 'km', matched: true },
  { raw: 'LINE', target: '测线号', group: '测线', required: false, sample: 'L-021', unit: '—', matched: true },
  { raw: 'FLAG', target: '质量标记', group: '其他', required: false, sample: '—', unit: '—', matched: false }
]

// 提交前计数：有效、重复、冲突、缺项
export const IMPORT_COUNTS = { valid: 486177, duplicate: 21, conflict: 3, missing: 4 }
export const IMPORT_PAPER = {
  title: '新海港进港航道 2025 年度水深图（纸质归档）',
  pages: '第 12–14 页',
  attachment: 'XH01_2025_水深图_扫描件.pdf',
  archive: '海南省航道管理局档案室 / 档号 HY-2025-0186'
}
export const IMPORT_ISSUES = [
  { row: 10231, km: 'K1+420', offset: '左 12 m', raw: '10.62', kind: 'conflict', reason: '同一坐标在两批成果中异值（10.62 / 10.71），列入冲突待确认' },
  { row: 44820, km: 'K3+080', offset: '右 41 m', raw: '0.00', kind: 'duplicate', reason: '同坐标同采集时刻重复，保留首条，跳过重复记录' },
  { row: 51230, km: 'K1+760', offset: '中线', raw: '11.05', kind: 'missing', reason: '缺少垂直基准字段，无法换算至理论最低潮面' },
  { row: 60218, km: 'K2+410', offset: '—', raw: '—', kind: 'missing', reason: '缺断面编号与里程，无法归属断面' },
  { row: 60880, km: 'K2+418', offset: '—', raw: '—', kind: 'conflict', reason: '断面编号与里程互相矛盾，需人工确认归属' },
  { row: 70112, km: 'K3+060', offset: '右 38 m', raw: '11.86', kind: 'duplicate', reason: '与第 44819 行坐标重复，保留首条' }
]

const SURVEY_METHOD = {
  multibeam: { method: '多波束测深（全覆盖）', device: 'EM2040C 多波束测深仪' },
  singlebeam: { method: '单波束断面测深', device: 'HD-370 单波束测深仪' },
  usv: { method: '无人艇面测深', device: 'USV-120 无人测量艇' },
  historical: { method: '历史纸质资料数字化', device: '扫描件（300 dpi）' }
}
const SHALLOW_OFFSET = { 'SG-XH-01': -12, 'SG-XY-01': -10, 'SG-MC-01': 0, 'SG-YP-01': 0, 'SG-XH-02': 0 }

function buildCrossSection(s, km, seed) {
  const seg = segmentById(s.segmentId)
  const width = (seg && seg.maintain ? seg.maintain.width : 180) * 1.05
  const half = width / 2
  const maintain = seg && seg.maintain ? seg.maintain.waterDepth : 10
  const minDepth = s.minDepth > 0 ? s.minDepth : maintain
  const off = SHALLOW_OFFSET[s.segmentId] || 0
  const points = []
  const n = 12
  for (let i = 0; i <= n; i++) {
    const offset = Number((-half + (width * i) / n).toFixed(1))
    const base = maintain + 0.5 + Math.sin((i + seed) / 2.4) * 0.12
    const dip = Math.max(0, base - minDepth) * Math.exp(-Math.pow((offset - off) / (width * 0.13), 2))
    const depth = Math.max(minDepth, base - dip)
    points.push({ offset: offset, depth: Number(depth.toFixed(2)), shallow: depth < maintain })
  }
  return { id: 'CS-' + s.id.replace('SC-', '') + '-' + String(seed + 1).padStart(2, '0'), km: Number(km.toFixed(3)), datum: s.datum || '理论最低潮面', unit: 'm', width: Number(width.toFixed(1)), points: points }
}

export function sectionsOf(s) {
  if (!s) return []
  const seg = segmentById(s.segmentId)
  const base = s.sectionKm || (seg ? (seg.startKm + seg.endKm) / 2 : 0)
  const span = seg ? (seg.endKm - seg.startKm) / 6 : 0.4
  return [buildCrossSection(s, Math.max(seg.startKm + 0.02, base - span), 1), buildCrossSection(s, base, 2), buildCrossSection(s, Math.min(seg.endKm - 0.02, base + span), 3)]
}

export function enrichSurvey(s) {
  const seg = segmentById(s.segmentId)
  const m = SURVEY_METHOD[s.source] || SURVEY_METHOD.multibeam
  s.type = s.type || '面'
  s.method = s.method || m.method
  s.device = s.device || m.device
  s.sectionKm = s.sectionKm || (s.minKm && s.minKm > 0 ? s.minKm : seg ? Number(((seg.startKm + seg.endKm) / 2).toFixed(3)) : 0)
  const standardized = s.minDepth > 0 ? s.minDepth : 0
  const original = standardized ? Number((standardized + 0.42).toFixed(2)) : 0
  s.original = s.original || { depth: original, unit: 'm', datum: '当地理论最低潮面（原始记录）' }
  s.standardized = s.standardized || { depth: standardized, unit: 'm', datum: s.datum || '未说明' }
  s.conversion = s.conversion || (standardized ? '潮位改正 −0.42 m，垂直基准统一至理论最低潮面' : '无测点值，无法换算')
  s.voucher = s.voucher || {
    file: s.fileName,
    page: s.source === 'historical' ? '第 12–14 页' : '—',
    attachment: s.source === 'historical' ? '扫描件 PDF（18 页）' : '原始数据包 + 校验报告',
    hash: s.source === 'historical' ? 'SHA-256 2c9e…71ab' : 'SHA-256 8f3a…c21e'
  }
  if (!s.revisions) {
    s.revisions = [{ version: 'V1', status: 'pending', reason: '成果接收并解析入库，待质量核查', by: '系统', at: s.receivedAt }]
    if (s.status === 'adopted') s.revisions.push({ version: 'V2', status: 'adopted', reason: '核查项全部通过，确认采用', by: '刘工', at: s.receivedAt + 2 * DAY })
    if (s.status === 'limited') s.revisions.push({ version: 'V2', status: 'limited', reason: s.limitReason || s.notes || '部分里程未覆盖，限定可用范围', by: '刘工', at: s.receivedAt + 2 * DAY })
    if (s.status === 'returned') s.revisions.push({ version: 'V2', status: 'returned', reason: s.rejectReason || '资料不完整，退回补充', by: '质量复核', at: s.receivedAt + 1 * DAY })
  }
  if (!s.crossSections) s.crossSections = sectionsOf(s)
  return s
}

SURVEYS.forEach(enrichSurvey)

export function addRevision(s, status, reason, by) {
  if (!s) return
  if (!s.revisions) s.revisions = []
  const n = s.revisions.length + 1
  s.revisions.push({ version: 'V' + n, status: status, reason: reason, by: by || '当前用户', at: Date.now() })
}

export function findImportDuplicate(form, list) {
  const f = form || {}
  const arr = list || SURVEYS
  const hit = arr.find((s) => f.fileName && s.fileName === f.fileName)
  if (!hit) return null
  return { type: 'duplicate', existing: hit, note: '相同源记录已入库（' + hit.id + '），本次导入将跳过，不覆盖既有成果' }
}

// 两期对比：仅共同覆盖且基准可比的范围参与
export function compareSurveys(a, b) {
  if (!a || !b) return null
  if (a.segmentId !== b.segmentId) {
    return { ok: false, reason: '两期成果不属于同一航段，无法对比', a: a.id, b: b.id }
  }
  const pa = a.profile || []
  const pb = b.profile || []
  if (!pa.length || !pb.length) return { ok: false, reason: '缺少断面数据，无法确定共同覆盖范围', a: a.id, b: b.id }
  const start = Math.max(pa[0].km, pb[0].km)
  const end = Math.min(pa[pa.length - 1].km, pb[pb.length - 1].km)
  if (!(end > start)) return { ok: false, reason: '两期成果无共同覆盖里程，不能对比', a: a.id, b: b.id }
  const inRange = (p) => p.km >= start && p.km <= end
  const sa = pa.filter(inRange)
  const sb = pb.filter(inRange)
  const minA = Math.min.apply(null, sa.map((x) => x.depth))
  const minB = Math.min.apply(null, sb.map((x) => x.depth))
  const datumComparable = !!a.datum && !!b.datum && a.datum === b.datum
  return {
    ok: true,
    a: a.id, b: b.id,
    range: 'K' + start.toFixed(3) + '–K' + end.toFixed(3),
    lengthKm: Number((end - start).toFixed(3)),
    datumA: a.datum || '未说明', datumB: b.datum || '未说明', datumComparable: datumComparable,
    commonPoints: Math.min(sa.length, sb.length),
    rows: [
      { item: '最低水深（m）', a: Number(minA.toFixed(2)), b: Number(minB.toFixed(2)), diff: Number((minB - minA).toFixed(2)) },
      { item: '覆盖率（%）', a: Math.round((a.coverage || 0) * 100), b: Math.round((b.coverage || 0) * 100), diff: Math.round(((b.coverage || 0) - (a.coverage || 0)) * 100) },
      { item: '测点数', a: a.points || 0, b: b.points || 0, diff: (b.points || 0) - (a.points || 0) }
    ]
  }
}

export function buildRegisteredSurvey(form) {
  const f = form || {}
  const seg = segmentById(f.segmentId) || SEGMENTS[0]
  let n = 30
  while (SURVEYS.some((s) => s.id === 'SC-2026-0' + n)) n += 1
  const base = seg.maintain ? seg.maintain.waterDepth : 10
  const rec = {
    id: 'SC-2026-0' + n,
    segmentId: seg.id,
    source: f.source || 'multibeam',
    type: f.type || '面',
    status: 'pending',
    calc: false,
    periodStart: f.periodStart || dayOffset(-1, 8, 0),
    periodEnd: f.periodEnd || dayOffset(-1, 17, 0),
    receivedAt: Date.now(),
    operator: f.operator || '当前用户',
    device: f.device || '',
    method: f.method || '',
    fileName: f.fileName || '人工登记_' + (f.id || ''),
    points: 0,
    lines: 0,
    coverage: 0,
    datum: f.datum || '理论最低潮面',
    tide: f.tide || '未说明',
    minDepth: 0,
    minKm: 0,
    quality: QUALITY_ITEMS.map((q) => ({ key: q.key, count: 0, ok: false, note: '人工登记：待核查' })),
    notes: f.notes || '人工登记测次，待补充成果数据后核查。',
    boundary: boundaryOf(seg),
    profile: buildProfile(seg, 9, base, base),
    paper: f.paper || null,
    calc: false
  }
  return enrichSurvey(rec)
}

export const SURVEY_LOGS = [
  { at: dayOffset(-2, 9, 24), user: '系统', action: '接收成果', target: 'SC-2026-021', detail: '自动解析 486,213 点，生成核查任务' },
  { at: dayOffset(-10, 10, 12), user: '刘工', action: '确认采用', target: 'SC-2026-018', detail: '质量全部通过，参与 11 月判定' },
  { at: dayOffset(-32, 9, 10), user: '刘工', action: '限定范围', target: 'SC-2026-012', detail: '限定 K0+000–K4+600，养殖区避让段不参与' },
  { at: dayOffset(-66, 14, 30), user: '质量复核', action: '退回补充', target: 'SC-2026-009', detail: '缺深度基准与测点数据' }
]
