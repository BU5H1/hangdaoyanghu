// 需求来源：《需求规格说明书 11.28，29》5.2.2.2 养护尺度动态发布（5.2.2.2.1 数据发布管理 /
//   5.2.2.2.2 尺度数据发布 / 5.2.2.2.3 与数字底座对接）
// 页面依据：桌面《5.2.2.2_页面设计规格说明.md》
// 为什么用本地数据：后端 /scale/publish/* 与数字底座接口尚未定义，先用本目录演示数据把
//   资源目录、版本审核、渠道投递、两级回执等业务流程跑通；接口就绪后整体替换本文件导出即可，
//   视图只取字典、数据与规则函数，不硬编码业务值。
import { SAMPLE_TAG, SEGMENTS, SEGMENT_MAP, UNITS, AREAS, TODAY, HOUR, DAY, dayOffset, fmtDate, fmtDateTime, num } from './scale-common'

export { SAMPLE_TAG, SEGMENTS, SEGMENT_MAP, UNITS, AREAS, fmtDate, fmtDateTime, num }

function pad(n) { return n < 10 ? '0' + n : '' + n }
export function fmtClock(ts) {
  if (!ts && ts !== 0) return '—'
  const d = new Date(ts)
  return pad(d.getHours()) + ':' + pad(d.getMinutes())
}
export function fmtMinute(ts) { return fmtDateTime(ts).slice(11) }

// ---------- 字典 ----------
export const SCALE_TYPES = [
  { value: 'actual', label: '实测尺度', tone: 'info', desc: '多波束 / 单波束实测成果，须记测次与测量时间' },
  { value: 'plan', label: '计划尺度', tone: 'primary', desc: '年度 / 阶段养护计划下达的目标值，须关联生效计划' },
  { value: 'forecast', label: '预报尺度', tone: 'warning', desc: '按预报成果推算，须记起报时间与预报时段' },
  { value: 'restriction', label: '通航限制', tone: 'danger', desc: '吃水 / 航宽 / 单行等限制，随有效期生效' },
  { value: 'obstacle', label: '障碍物', tone: 'warning', desc: '碍航物最浅点与位置，必须配置空间范围' },
  { value: 'baseline', label: '基准面', tone: 'info', desc: '理论最低潮面等垂直基准，随尺度一并发布' },
  { value: 'guarantee', label: '保证率', tone: 'success', desc: '统计口径与统计期，随成果发布' }
]

export const RESOURCE_TYPES = [
  { value: 'catalog', label: '尺度目录资源' },
  { value: 'restriction', label: '通航限制资源' },
  { value: 'obstacle', label: '障碍物资源' },
  { value: 'baseline', label: '基准面资源' }
]

export const DICTS = {
  reviewStatus: [
    { value: 'draft', label: '草稿', tone: 'info', desc: '可编辑、可删除，不参与发布' },
    { value: 'pending', label: '待审核', tone: 'warning', desc: '已提交，等待技术复核与授权确认' },
    { value: 'effective', label: '现行', tone: 'success', desc: '已确认版本，可被发布批次引用' },
    { value: 'returned', label: '已退回', tone: 'danger', desc: '复核未通过，需补正后重新送审' },
    { value: 'superseded', label: '已替代', tone: 'mute', desc: '被新版本替代，仅历史查看' }
  ],
  sourceType: [
    { value: 'multibeam', label: '多波束测深', tone: 'info' },
    { value: 'singlebeam', label: '单波束测深', tone: 'info' },
    { value: 'plan', label: '养护计划', tone: 'primary' },
    { value: 'forecast', label: '预报成果', tone: 'warning' },
    { value: 'manual', label: '人工登记', tone: 'mute' },
    { value: 'history', label: '历史资料', tone: 'mute' }
  ],
  publicScope: [
    { value: 'none', label: '不公开', tone: 'mute', desc: '仅内部使用，不进入任何对外渠道' },
    { value: 'summary', label: '公开摘要', tone: 'warning', desc: '只公开航段、类型、数值与有效期' },
    { value: 'full', label: '公开明细', tone: 'success', desc: '公开完整字段与通航限制' }
  ],
  updateMode: [
    { value: 'auto', label: '自动同步', tone: 'info', desc: '按来源成果自动生成待确认记录' },
    { value: 'manual', label: '人工维护', tone: 'mute', desc: '由资源管理员登记后送审' }
  ],
  anomalyLevel: [
    { value: 'general', label: '一般', tone: 'warning' },
    { value: 'serious', label: '较重', tone: 'warning' },
    { value: 'severe', label: '严重', tone: 'danger' },
    { value: 'pending', label: '待核实', tone: 'mute' }
  ],
  checkStatus: [
    { value: 'unchecked', label: '未核查', tone: 'warning', desc: '仅有观测值，尚未登记结论' },
    { value: 'confirmed', label: '确认超限', tone: 'danger', desc: '已核实并进入处置' },
    { value: 'falseAlarm', label: '误报', tone: 'mute', desc: '数据或阈值问题，已登记原因' },
    { value: 'pending', label: '待核实', tone: 'mute', desc: '缺测或基准不一致，不得直接判超限' }
  ],
  notifyStatus: [
    { value: 'sent', label: '已发送', tone: 'info', desc: '仅表示通知已发出，不代表对方已读' },
    { value: 'delivered', label: '已送达', tone: 'success', desc: '收到送达回执' },
    { value: 'failed', label: '发送失败', tone: 'danger', desc: '可重发，重发关联原通知' }
  ],
  batchType: [
    { value: 'normal', label: '常态发布', tone: 'info' },
    { value: 'emergency', label: '应急发布', tone: 'danger' }
  ],
  deliveryStatus: [
    { value: 'queued', label: '待发送', tone: 'mute', desc: '已生成请求，尚未发出' },
    { value: 'sent', label: '已发送', tone: 'info', desc: '只代表请求已发出' },
    { value: 'accepted', label: '已受理', tone: 'warning', desc: '对方已受理，尚不可当作展示成功' },
    { value: 'received', label: '已接收', tone: 'info', desc: '对方确认接收数据' },
    { value: 'shown', label: '展示成功', tone: 'success', desc: '渠道回执确认已对外展示' },
    { value: 'failed', label: '失败', tone: 'danger', desc: '对方明确返回失败，可重试该渠道' },
    { value: 'timeout', label: '超时待核验', tone: 'warning', desc: '未收到回执，须先核验原请求' },
    { value: 'manual', label: '人工投放', tone: 'warning', desc: '人工渠道，须登记投放凭证' }
  ],
  shareStage: [
    { value: 'sent', label: '已发出', tone: 'info' },
    { value: 'received', label: '已接收', tone: 'success' },
    { value: 'failed', label: '未接收', tone: 'danger' },
    { value: 'timeout', label: '待核验', tone: 'warning' },
    { value: 'none', label: '未发出', tone: 'mute' }
  ],
  ministryStatus: [
    { value: 'none', label: '暂无回执', tone: 'mute', desc: '省级尚未上报或尚未返回' },
    { value: 'batch', label: '整批已回执', tone: 'success', desc: '只返回批次级结果，无逐条明细' },
    { value: 'partial', label: '部分回执', tone: 'warning', desc: '仅部分业务编码返回结果' },
    { value: 'rejected', label: '整批退回', tone: 'danger' }
  ]
}

const ALL_DICTS = Object.assign({}, DICTS, { scaleType: SCALE_TYPES })
export function dictItem(dict, value) {
  const arr = ALL_DICTS[dict] || []
  return arr.find((x) => x.value === value) || null
}
export function dictLabel(dict, value) { const it = dictItem(dict, value); return it ? it.label : (value || '—') }
export function dictTone(dict, value) { const it = dictItem(dict, value); return it ? it.tone : 'mute' }
export function typeLabel(v) { return dictLabel('scaleType', v) }
export function statusLabel(v) { return dictLabel('reviewStatus', v) }
export function orgName(id) { const u = UNITS.find((x) => x.id === id); return u ? u.name : (id || '—') }
export function segmentName(id) { const s = SEGMENT_MAP[id]; return s ? s.name : (id || '—') }
export function segmentCode(id) { const s = SEGMENT_MAP[id]; return s ? s.code : (id || '—') }

// ---------- 发布渠道（对外发布能力字典）----------
// autoOffline：渠道是否支持本系统标记失效后自动下线；receipt：回执粒度（channel 逐渠道 / item 逐条）
export const PUBLISH_CHANNELS = [
  { code: 'haieban', name: '海易办', kind: 'system', audience: '社会公众 / 港航企业', autoOffline: true, receipt: 'channel', required: ['segment', 'type', 'value', 'unit', 'period', 'datum'], limit: 0, desc: '按目录映射生成服务事项字段' },
  { code: 'website', name: '官方网站', kind: 'system', audience: '社会公众', autoOffline: true, receipt: 'channel', required: ['segment', 'type', 'value', 'unit', 'period'], limit: 1200, desc: '整篇公告，按航段与类型成文' },
  { code: 'board', name: '公告牌', kind: 'manual', audience: '现场船员 / 码头', autoOffline: false, receipt: 'channel', required: ['segment', 'type', 'value', 'unit', 'period', 'limitText'], limit: 96, desc: '现场屏显，人工投放并登记凭证' },
  { code: 'shipnav', name: '船舶导航系统', kind: 'system', audience: '船端', autoOffline: true, receipt: 'channel', required: ['segment', 'type', 'value', 'unit', 'period', 'coords'], limit: 0, desc: '结构化字段，需空间范围坐标' },
  { code: 'miniapp', name: '微信小程序', kind: 'system', audience: '注册用户', autoOffline: true, receipt: 'channel', required: ['segment', 'type', 'value', 'unit', 'period'], limit: 300, desc: '推送卡片，超长截断' },
  { code: 'social', name: '社交媒体', kind: 'manual', audience: '社会公众', autoOffline: false, receipt: 'channel', required: ['segment', 'type', 'value', 'period'], limit: 240, desc: '人工转发，不做自动下线跟踪' }
]
export const CHANNEL_MAP = Object.fromEntries(PUBLISH_CHANNELS.map((c) => [c.code, c]))
export function channelName(code) { const c = CHANNEL_MAP[code]; return c ? c.name : (code || '—') }

// ---------- 资源目录 ----------
function res(cfg) {
  const seg = SEGMENT_MAP[cfg.segmentId]
  return Object.assign({
    orgId: seg ? seg.unitId : 'U-HK',
    spacePath: seg ? seg.geoPath : null,
    publicScope: 'summary',
    updateMode: 'manual',
    publicFields: ['航段', '尺度类型', '数值', '单位', '有效期'],
    shareCatalog: '航道尺度资源目录',
    createdAt: dayOffset(-12, 9, 20),
    updatedAt: dayOffset(-1, 16, 10)
  }, cfg)
}

export const RESOURCES = [
  res({
    code: 'HD-XH-001-WD', name: '新海港航道北段水深', segmentId: 'SG-XH-01', type: 'actual',
    validFrom: TODAY - 30 * DAY, validTo: TODAY + 89 * DAY, source: 'multibeam', version: 'V2026.1',
    reviewStatus: 'effective', publicScope: 'full', updateMode: 'auto', spacePath: SEGMENT_MAP['SG-XH-01'].geoPath,
    publicFields: ['航段', '尺度类型', '水深', '单位', '水深基准', '有效期'], shareCatalog: '航道尺度资源目录'
  }),
  res({
    code: 'HD-XH-002-PL', name: '新海港航道南段计划尺度', segmentId: 'SG-XH-02', type: 'plan',
    validFrom: TODAY - 10 * DAY, validTo: TODAY + 120 * DAY, source: 'plan', version: 'V2027.1',
    reviewStatus: 'pending', publicScope: 'summary', updateMode: 'manual', publicFields: ['航段', '计划水深', '单位', '计划期']
  }),
  res({
    code: 'HD-XY-001-WD', name: '秀英港主航道水深', segmentId: 'SG-XY-01', type: 'actual',
    validFrom: TODAY - 120 * DAY, validTo: TODAY + 40 * DAY, source: 'singlebeam', version: 'V2025.2',
    reviewStatus: 'returned', publicScope: 'summary', updateMode: 'manual'
  }),
  res({
    code: 'HD-XY-001-RS', name: '秀英港主航道通航限制', segmentId: 'SG-XY-01', type: 'restriction',
    validFrom: TODAY - 5 * DAY, validTo: TODAY + 25 * DAY, source: 'manual', version: 'V2026.1',
    reviewStatus: 'effective', publicScope: 'full', updateMode: 'manual',
    publicFields: ['航段', '限制吃水', '限制航宽', '单行时段', '有效期'], shareCatalog: '通航限制资源目录'
  }),
  res({
    code: 'HD-MC-001-FC', name: '马村港进港航道水深预报', segmentId: 'SG-MC-01', type: 'forecast',
    validFrom: TODAY, validTo: TODAY + 3 * DAY, source: 'forecast', version: 'V2026.3',
    reviewStatus: 'pending', publicScope: 'summary', updateMode: 'auto', publicFields: ['航段', '预报水深', '起报时间', '预报时段']
  }),
  res({
    code: 'HD-MC-001-BS', name: '马村港进港航道基准面', segmentId: 'SG-MC-01', type: 'baseline',
    validFrom: TODAY - 200 * DAY, validTo: TODAY + 165 * DAY, source: 'history', version: 'V2026.1',
    reviewStatus: 'effective', publicScope: 'summary', updateMode: 'manual', publicFields: ['航段', '基准面名称', '关系值', '有效期']
  }),
  res({
    code: 'HD-XH-001-OS', name: '新海港北段 3.1 km 碍航物', segmentId: 'SG-XH-01', type: 'obstacle',
    validFrom: TODAY - 2 * DAY, validTo: TODAY + 60 * DAY, source: 'multibeam', version: 'V2026.1',
    reviewStatus: 'draft', publicScope: 'none', updateMode: 'manual', spacePath: null,
    publicFields: ['航段', '障碍物名称', '最浅点水深', '位置']
  }),
  res({
    code: 'HD-XH-001-GT', name: '新海港北段水深保证率', segmentId: 'SG-XH-01', type: 'guarantee',
    validFrom: TODAY - 60 * DAY, validTo: TODAY + 59 * DAY, source: 'multibeam', version: 'V2026.1',
    reviewStatus: 'effective', publicScope: 'summary', updateMode: 'auto', publicFields: ['航段', '保证率', '统计期']
  }),
  res({
    code: 'HD-YP-001-WD', name: '洋浦港深水航道水深', segmentId: 'SG-YP-01', type: 'actual',
    validFrom: TODAY - 45 * DAY, validTo: TODAY + 74 * DAY, source: 'multibeam', version: 'V2026.1',
    reviewStatus: 'effective', publicScope: 'full', updateMode: 'auto', publicFields: ['航段', '水深', '单位', '水深基准', '有效期']
  }),
  res({
    code: 'HD-YP-002-PL', name: '洋浦港疏浚段计划尺度', segmentId: 'SG-YP-02', type: 'plan',
    validFrom: TODAY, validTo: TODAY + 180 * DAY, source: 'plan', version: 'V2027.1',
    reviewStatus: 'draft', publicScope: 'none', updateMode: 'manual'
  }),
  res({
    code: 'HD-XY-002-OS', name: '秀英港回旋水域沉船点', segmentId: 'SG-XY-02', type: 'obstacle',
    validFrom: TODAY - 8 * DAY, validTo: TODAY + 90 * DAY, source: 'manual', version: 'V2026.1',
    reviewStatus: 'effective', publicScope: 'full', updateMode: 'manual', spacePath: null,
    publicFields: ['航段', '障碍物名称', '最浅点水深', '位置']
  })
]

export const RESOURCE_MAP = Object.fromEntries(RESOURCES.map((r) => [r.code, r]))
export function resourceOf(code) { return RESOURCE_MAP[code] || null }
export function resourceLabel(code) { const r = RESOURCE_MAP[code]; return r ? r.name : (code || '—') }
export function resourceCountBySegment(segmentId, type) {
  return RESOURCES.filter((r) => r.segmentId === segmentId && (!type || r.type === type)).length
}
export function resourceTree() {
  return SCALE_TYPES.map((t) => {
    const rows = RESOURCES.filter((r) => r.type === t.value)
    return {
      key: 'T-' + t.value,
      label: t.label,
      type: t.value,
      count: rows.length,
      children: SEGMENTS.filter((s) => rows.some((r) => r.segmentId === s.id)).map((s) => ({
        key: 'T-' + t.value + '-' + s.id,
        label: s.name,
        type: t.value,
        segmentId: s.id,
        count: resourceCountBySegment(s.id, t.value)
      }))
    }
  }).filter((t) => t.count)
}

// ---------- 尺度版本 ----------
function ind(name, value, unit, datum, source) {
  return { indicator: name, value: value, unit: unit, datum: datum || '理论最低潮面', source: source || '多波束测深' }
}
function ver(cfg) {
  return Object.assign({
    status: 'effective',
    sourceUpdated: false,
    submittedAt: dayOffset(-3, 10, 5),
    reviewedAt: dayOffset(-2, 15, 40),
    operator: '陈志远',
    reviewer: '周文彬',
    basis: [{ name: '2026 年度航道养护计划（琼航养〔2026〕17号）', page: '第 12 页', path: '养护管理 / 计划管理 / 2026 年度计划' }],
    reviewLog: []
  }, cfg)
}

export const SCALE_VERSIONS = [
  ver({
    id: 'SV-001', resourceCode: 'HD-XH-001-WD', version: 'V2026.1', type: 'actual', segmentId: 'SG-XH-01',
    validFrom: TODAY - 30 * DAY, validTo: TODAY + 89 * DAY, orgId: 'U-HK',
    indicators: [ind('水深', 12.3, 'm'), ind('有效宽度', 210, 'm'), ind('弯曲半径', 1200, 'm')],
    extra: { surveyRound: '2026 年第 4 测次', measuredAt: TODAY - 32 * DAY },
    limit: null, changeNote: '第 4 测次成果确认，水深较上版 -0.1 m'
  }),
  ver({
    id: 'SV-002', resourceCode: 'HD-XH-001-WD', version: 'V2026.2', type: 'actual', segmentId: 'SG-XH-01', status: 'pending',
    validFrom: TODAY + 1 * DAY, validTo: TODAY + 120 * DAY, orgId: 'U-HK', sourceUpdated: true,
    indicators: [ind('水深', 12.1, 'm'), ind('有效宽度', 205, 'm'), ind('弯曲半径', 1200, 'm')],
    extra: { surveyRound: '2026 年第 5 测次', measuredAt: TODAY - 3 * DAY },
    changeNote: '第 5 测次回淤，水深与有效宽度同步下调',
    submittedAt: TODAY - 1 * DAY, reviewedAt: null, operator: '陈志远', reviewer: '',
    basis: [{ name: '新海港航道 2026 年第 5 测次多波束成果', page: '成果包 3/8', path: '尺度探测成果 / 2026-11' }],
    diffNote: '源成果包在提交后又有更新（2026-12-02 17:40），确认前须先核对差异'
  }),
  ver({
    id: 'SV-003', resourceCode: 'HD-XH-002-PL', version: 'V2027.1', type: 'plan', segmentId: 'SG-XH-02', status: 'pending',
    validFrom: TODAY - 10 * DAY, validTo: TODAY + 120 * DAY, orgId: 'U-HK',
    indicators: [ind('水深', 12.5, 'm', '理论最低潮面', '养护计划'), ind('有效宽度', 220, 'm', '—', '养护计划')],
    extra: { planCode: 'JH-2027-001', planVersion: 'V3', planName: '2027 年度航道养护计划' },
    changeNote: '计划目标上调 0.2 m，与 2027 年度计划 V3 一致',
    submittedAt: TODAY - 2 * DAY, reviewedAt: null, operator: '林小满', reviewer: '',
    basis: [{ name: '2027 年度航道养护计划 V3', page: '第 4 页', path: '养护管理 / 计划管理 / 2027 年度计划' }]
  }),
  ver({
    id: 'SV-004', resourceCode: 'HD-XY-001-WD', version: 'V2025.2', type: 'actual', segmentId: 'SG-XY-01',
    validFrom: TODAY - 120 * DAY, validTo: TODAY + 40 * DAY, orgId: 'U-HK',
    indicators: [ind('水深', 9.9, 'm'), ind('有效宽度', 162, 'm'), ind('弯曲半径', 800, 'm')],
    extra: { surveyRound: '2025 年第 2 测次', measuredAt: TODAY - 128 * DAY },
    changeNote: '现行版本，2025 年第 2 测次成果'
  }),
  ver({
    id: 'SV-005', resourceCode: 'HD-XY-001-WD', version: 'V2026.1', type: 'actual', segmentId: 'SG-XY-01', status: 'returned',
    validFrom: TODAY + 41 * DAY, validTo: TODAY + 160 * DAY, orgId: 'U-HK',
    indicators: [ind('水深', 9.6, 'm'), ind('有效宽度', 158, 'm'), ind('弯曲半径', 800, 'm')],
    extra: { surveyRound: '2026 年第 1 测次', measuredAt: TODAY - 2 * DAY },
    changeNote: '回淤段水深下调 0.3 m',
    submittedAt: TODAY - 2 * DAY, reviewedAt: TODAY - 1 * DAY, operator: '陈志远', reviewer: '周文彬',
    returnNote: '第 1、3 行水深基准填「1985 国家高程基准」，与本航段现行基准「理论最低潮面」不一致，请补正后重新送审',
    reviewLog: [{ at: TODAY - 1 * DAY, by: '周文彬', action: '退回补正', note: '基准不一致（水深明细 2 行）' }]
  }),
  ver({
    id: 'SV-006', resourceCode: 'HD-XY-001-RS', version: 'V2026.1', type: 'restriction', segmentId: 'SG-XY-01',
    validFrom: TODAY - 5 * DAY, validTo: TODAY + 25 * DAY, orgId: 'U-HK',
    indicators: [ind('限制吃水', 9.2, 'm', '理论最低潮面', '人工登记'), ind('限制航宽', 150, 'm', '—', '人工登记')],
    extra: { oneWayFrom: '22:00', oneWayTo: '05:00' },
    limit: { maxDraft: 9.2, maxWidth: 150, oneWay: '22:00-05:00' },
    changeNote: '与海事部门会商后下调限制吃水 0.3 m',
    basis: [{ name: '海口海事局通航限制通知（2026-11-28）', page: '全文', path: '外部来文 / 海事局' }]
  }),
  ver({
    id: 'SV-007', resourceCode: 'HD-MC-001-FC', version: 'V2026.3', type: 'forecast', segmentId: 'SG-MC-01', status: 'pending',
    validFrom: TODAY, validTo: TODAY + 3 * DAY, orgId: 'U-CM',
    indicators: [ind('水深', 10.4, 'm', '理论最低潮面', '预报成果')],
    extra: { issuedAt: TODAY - 1 * DAY + 20 * HOUR, forecastFrom: TODAY, forecastTo: TODAY + 3 * DAY },
    changeNote: '按 72 h 潮位与回淤模型推算，低潮时段水深下调 0.2 m',
    submittedAt: TODAY - 1 * DAY, reviewedAt: null, operator: '吴海生', reviewer: '',
    basis: [{ name: '马村港回淤预报模型输出（2026-12-03 04:00 起报）', page: '预报输出 1/2', path: '预报成果 / 回淤' }]
  }),
  ver({
    id: 'SV-008', resourceCode: 'HD-MC-001-BS', version: 'V2026.1', type: 'baseline', segmentId: 'SG-MC-01',
    validFrom: TODAY - 200 * DAY, validTo: TODAY + 165 * DAY, orgId: 'U-CM',
    indicators: [ind('基准面名称', '理论最低潮面', '—', '—', '历史资料')],
    extra: { relation: '与 1985 国家高程基准 -1.72 m' },
    changeNote: '沿用 2026 年度基准关系，来源为 2025 年潮位调和分析'
  }),
  ver({
    id: 'SV-009', resourceCode: 'HD-XH-001-OS', version: 'V2026.1', type: 'obstacle', segmentId: 'SG-XH-01', status: 'draft',
    validFrom: TODAY - 2 * DAY, validTo: TODAY + 60 * DAY, orgId: 'U-HK',
    indicators: [ind('最浅点水深', 10.2, 'm', '理论最低潮面', '多波束测深')],
    extra: { obstacleName: '沉船（疑似）', position: 'K3+050 航道左侧 18 m', size: '12 m × 4 m' },
    changeNote: '第 5 测次发现疑似沉船，待现场扫测确认',
    submittedAt: null, reviewedAt: null, operator: '陈志远', reviewer: ''
  }),
  ver({
    id: 'SV-010', resourceCode: 'HD-YP-001-WD', version: 'V2026.1', type: 'actual', segmentId: 'SG-YP-01',
    validFrom: TODAY - 45 * DAY, validTo: TODAY + 74 * DAY, orgId: 'U-DZ',
    indicators: [ind('水深', 14.2, 'm'), ind('有效宽度', 280, 'm'), ind('弯曲半径', 1400, 'm')],
    extra: { surveyRound: '2026 年第 3 测次', measuredAt: TODAY - 47 * DAY },
    changeNote: '深水航道第 3 测次成果'
  })
]

export function versionOf(id) { return SCALE_VERSIONS.find((v) => v.id === id) || null }
export function versionsOf(resourceCode) { return SCALE_VERSIONS.filter((v) => v.resourceCode === resourceCode) }
export function currentVersionOf(resourceCode) { return versionsOf(resourceCode).find((v) => v.status === 'effective') || null }
export function candidateOf(resourceCode) { return versionsOf(resourceCode).find((v) => v.status === 'pending' || v.status === 'returned' || v.status === 'draft') || null }
export function unknownVersionText(resourceCode) { return currentVersionOf(resourceCode) ? '' : '无现行版本' }
export function bumpVersion(v) {
  const m = /V(\d{4})\.(\d+)/.exec(v || 'V2026.0')
  if (!m) return 'V2026.1'
  return 'V' + m[1] + '.' + (Number(m[2]) + 1)
}

// 版本比对：按指标名对齐，给出 新增 / 删除 / 变化 / 未变
export function compareRows(current, candidate) {
  const cur = (current && current.indicators) || []
  const nxt = (candidate && candidate.indicators) || []
  const names = []
  cur.forEach((x) => { if (names.indexOf(x.indicator) < 0) names.push(x.indicator) })
  nxt.forEach((x) => { if (names.indexOf(x.indicator) < 0) names.push(x.indicator) })
  return names.map((name) => {
    const a = cur.find((x) => x.indicator === name) || null
    const b = nxt.find((x) => x.indicator === name) || null
    let kind = 'same'
    if (!a) kind = 'added'
    else if (!b) kind = 'removed'
    else if (Number(a.value) !== Number(b.value) || a.unit !== b.unit || a.datum !== b.datum || a.source !== b.source) kind = 'changed'
    return { name: name, kind: kind, before: a, after: b }
  })
}

// 必填校验：返回 [{ tab, field, label, msg }]
export function validateScale(v) {
  const errs = []
  const need = (cond, tab, field, label, msg) => { if (!cond) errs.push({ tab: tab, field: field, label: label, msg: msg }) }
  need(!!v.segmentId, 'basic', 'segmentId', '航段', '请选择航段')
  need(!!v.type, 'basic', 'type', '尺度类型', '请选择尺度类型')
  need(!!v.validFrom && !!v.validTo, 'basic', 'validFrom', '有效期', '请填写有效期起止')
  need(!!v.orgId, 'basic', 'orgId', '责任机构', '请选择责任机构')
  if (v.validFrom && v.validTo && v.validTo <= v.validFrom) errs.push({ tab: 'basic', field: 'validTo', label: '有效期', msg: '有效期结束须晚于开始' })
  const rows = v.indicators || []
  need(rows.length > 0, 'detail', 'indicators', '尺度明细', '至少填写一条尺度明细')
  rows.forEach((r, i) => {
    need(r.value !== '' && r.value !== null && r.value !== undefined, 'detail', 'ind-' + i + '-value', r.indicator, '请填写数值')
    need(!!r.unit, 'detail', 'ind-' + i + '-unit', r.indicator, '请选择单位')
    need(!!r.datum, 'detail', 'ind-' + i + '-datum', r.indicator, '请选择基准')
  })
  if (v.type === 'actual') {
    need(!!v.extra || !!((v.extra || {}).surveyRound), 'basic', 'surveyRound', '测次', '实测尺度须填写测次')
    need(!!((v.extra || {}).measuredAt), 'basic', 'measuredAt', '测量时间', '实测尺度须填写测量时间')
  }
  if (v.type === 'plan') {
    need(!!((v.extra || {}).planCode), 'basic', 'planCode', '关联计划', '计划尺度须关联生效计划')
    need(!!((v.extra || {}).planVersion), 'basic', 'planVersion', '计划版本', '请填写关联计划版本')
  }
  if (v.type === 'forecast') {
    need(!!((v.extra || {}).issuedAt), 'basic', 'issuedAt', '起报时间', '预报尺度须填写起报时间')
    need(!!((v.extra || {}).forecastFrom) && !!((v.extra || {}).forecastTo), 'basic', 'forecastFrom', '预报时段', '请填写预报时段')
  }
  if (v.type === 'restriction') {
    need(!!(v.limit && v.limit.maxDraft), 'basic', 'maxDraft', '限制吃水', '通航限制须填写限制吃水')
  }
  if (v.type === 'obstacle') {
    need(!!((v.extra || {}).obstacleName), 'basic', 'obstacleName', '障碍物名称', '请填写障碍物名称')
    need(!!((v.extra || {}).position), 'basic', 'position', '位置', '请填写障碍物位置')
  }
  need((v.basis || []).length > 0, 'basis', 'basis', '依据', '请至少登记一条依据资料')
  return errs
}

// 更新策略（按资源类别配置）
export const UPDATE_POLICIES = [
  { id: 'UP-01', category: 'actual', categoryName: '实测尺度', mode: 'auto', frequency: '每测次（约 30 天）', sources: ['multibeam', 'singlebeam'], enabled: true, lastSuccessAt: dayOffset(-1, 6, 12), failReason: '', affected: 0 },
  { id: 'UP-02', category: 'plan', categoryName: '计划尺度', mode: 'manual', frequency: '随计划下达', sources: ['plan'], enabled: true, lastSuccessAt: dayOffset(-10, 9, 0), failReason: '', affected: 0 },
  { id: 'UP-03', category: 'forecast', categoryName: '预报尺度', mode: 'auto', frequency: '每日 2 次（04:00 / 16:00）', sources: ['forecast'], enabled: true, lastSuccessAt: dayOffset(0, 4, 20), failReason: '', affected: 0 },
  { id: 'UP-04', category: 'restriction', categoryName: '通航限制', mode: 'manual', frequency: '按需（海事会商）', sources: ['manual'], enabled: true, lastSuccessAt: dayOffset(-5, 15, 30), failReason: '', affected: 0 },
  { id: 'UP-05', category: 'obstacle', categoryName: '障碍物', mode: 'manual', frequency: '按需（扫测发现）', sources: ['multibeam', 'manual'], enabled: true, lastSuccessAt: dayOffset(-2, 11, 5), failReason: '', affected: 0 },
  { id: 'UP-06', category: 'baseline', categoryName: '基准面', mode: 'manual', frequency: '年度复核', sources: ['history'], enabled: false, lastSuccessAt: dayOffset(-200, 10, 0), failReason: '来源「历史资料」本季度未更新，同步已暂停', affected: 2 },
  { id: 'UP-07', category: 'guarantee', categoryName: '保证率', mode: 'auto', frequency: '每月 1 次', sources: ['multibeam'], enabled: true, lastSuccessAt: dayOffset(-8, 2, 0), failReason: '', affected: 0 }
]

// 自动成果待确认队列（只进队列，不直接改目录）
export const SYNC_QUEUE = [
  { id: 'Q-01', resourceCode: 'HD-XH-001-WD', segmentId: 'SG-XH-01', type: 'actual', source: 'multibeam', value: '水深 12.1 m', at: dayOffset(-1, 17, 40), result: '待确认', note: '第 5 测次成果，与候选版本 V2026.2 一致' },
  { id: 'Q-02', resourceCode: 'HD-YP-001-WD', segmentId: 'SG-YP-01', type: 'actual', source: 'multibeam', value: '有效宽度 276 m', at: dayOffset(0, 6, 5), result: '待确认', note: '第 4 测次成果，宽度较现行版本 -4 m' }
]

// ---------- 尺度异常 ----------
function curve(values, stepHours) {
  const t0 = TODAY + 8 * HOUR
  return values.map((v, i) => ({ t: t0 + i * (stepHours || 2) * HOUR, value: v }))
}

export const ANOMALIES = [
  {
    id: 'AN-20261203-001', resourceCode: 'HD-XH-001-WD', segmentId: 'SG-XH-01', type: 'actual', indicator: '水深',
    observed: 10.9, unit: 'm', baseline: 11.2, level: 'serious', at: dayOffset(-1, 9, 20), checkStatus: 'unchecked',
    ruleVersion: 'R-WD-2026.2', direction: '低于下限', lower: 11.2, upper: null, datum: '理论最低潮面',
    missing: false, datumMismatch: false, source: '第 5 测次多波束成果（2026-12-02 17:40 导入）',
    curve: curve([12.2, 12.0, 11.7, 11.4, 11.1, 10.9, 11.0, 11.1]),
    notify: [
      { name: '海口市航道养护中心 值班室', channel: '短信', status: 'delivered', at: dayOffset(-1, 9, 21), attempt: 1 },
      { name: '陈志远（资源管理员）', channel: '站内消息', status: 'failed', at: dayOffset(-1, 9, 21), attempt: 1, reason: '手机号未登记' }
    ],
    checkNote: ''
  },
  {
    id: 'AN-20261203-002', resourceCode: 'HD-MC-001-FC', segmentId: 'SG-MC-01', type: 'forecast', indicator: '水深',
    observed: null, unit: 'm', baseline: 10.2, level: 'pending', at: dayOffset(0, 5, 10), checkStatus: 'pending',
    ruleVersion: 'R-WD-2026.2', direction: '低于下限', lower: 10.2, upper: null, datum: '理论最低潮面',
    missing: true, datumMismatch: false, source: '预报成果 2026-12-03 04:00 起报（第 11 小时缺测）',
    curve: curve([10.6, 10.5, null, null, 10.3, 10.2, 10.2, 10.3]),
    notify: [{ name: '澄迈县航道养护中心 值班室', channel: '短信', status: 'sent', at: dayOffset(0, 5, 11), attempt: 1 }],
    checkNote: '缺测时段未取得有效值，按规则输出「待核实」，不直接判超限'
  },
  {
    id: 'AN-20261202-004', resourceCode: 'HD-YP-001-WD', segmentId: 'SG-YP-01', type: 'actual', indicator: '水深',
    observed: 13.9, unit: 'm', baseline: 14.2, level: 'general', at: dayOffset(-2, 16, 4), checkStatus: 'confirmed',
    ruleVersion: 'R-WD-2026.1', direction: '低于下限', lower: 14.2, upper: null, datum: '理论最低潮面',
    missing: false, datumMismatch: false, source: '第 3 测次多波束成果（2026-11-30 导入）',
    curve: curve([14.4, 14.3, 14.1, 14.0, 13.9, 14.0, 14.1, 14.2]),
    notify: [
      { name: '儋州市航道养护中心 值班室', channel: '短信', status: 'failed', at: dayOffset(-2, 16, 5), attempt: 1, reason: '网关超时' },
      { name: '吴海生（尺度监测员）', channel: '站内消息', status: 'delivered', at: dayOffset(-2, 16, 5), attempt: 1 }
    ],
    checkNote: '现场测深复核确认回淤 0.3 m，已转入应急发布'
  },
  {
    id: 'AN-20261201-003', resourceCode: 'HD-XY-001-WD', segmentId: 'SG-XY-01', type: 'actual', indicator: '水深',
    observed: 9.5, unit: 'm', baseline: 9.8, level: 'general', at: dayOffset(-3, 11, 30), checkStatus: 'falseAlarm',
    ruleVersion: 'R-WD-2026.1', direction: '低于下限', lower: 9.8, upper: null, datum: '1985 国家高程基准',
    missing: false, datumMismatch: true, source: '单波束成果（基准字段填写错误）',
    curve: curve([10.1, 10.0, 9.9, 9.8, 9.5, 9.7, 9.9, 10.0]),
    notify: [{ name: '海口市航道养护中心 值班室', channel: '站内消息', status: 'delivered', at: dayOffset(-3, 11, 31), attempt: 1 }],
    checkNote: '观测值基准填「1985 国家高程基准」，与本航段「理论最低潮面」不一致，换算后为 9.9 m，未超限；已退回成果要求更正基准字段'
  }
]

export function anomalyOf(id) { return ANOMALIES.find((a) => a.id === id) || null }
export function anomalyByIdSafe(id) { return anomalyOf(id) }
export function notifySummary(a) {
  const ok = (a.notify || []).filter((n) => n.status !== 'failed').length
  const bad = (a.notify || []).filter((n) => n.status === 'failed').length
  return { ok: ok, bad: bad, total: (a.notify || []).length }
}

// ---------- 发布批次 ----------
const CH = (code, cfg) => Object.assign({ code: code, requestAt: TODAY, sendStatus: 'sent', receiptNo: '', meaning: '', updateAt: TODAY, attempts: 1 }, cfg)

export const PUBLISH_BATCHES = [
  {
    id: 'PB-20261203-001', title: '新海港北段水深及通航限制常态发布', type: 'normal',
    resourceCode: 'HD-XH-001-WD', scaleVersion: 'V2026.1', segmentId: 'SG-XH-01',
    periodFrom: TODAY, periodTo: TODAY + 30 * DAY, effectiveAt: TODAY + 1 * DAY,
    operator: '陈志远', reviewer: '周文彬', createdAt: dayOffset(-1, 10, 20),
    status: 'published', reason: '', anomalyId: '', correctionOf: '', replacedBy: '',
    autoOffline: true,
    channels: [
      CH('haieban', { applicationNo: 'HYB-20261203-0001', requestAt: dayOffset(-1, 10, 22), sendStatus: 'received', receiptNo: 'HYB-R-88231', meaning: '已接收并发布', updateAt: dayOffset(-1, 10, 41) }),
      CH('website', { applicationNo: 'WEB-20261203-0007', requestAt: dayOffset(-1, 10, 23), sendStatus: 'shown', receiptNo: 'WEB-R-55120', meaning: '页面已展示（URL 已登记）', updateAt: dayOffset(-1, 11, 2) }),
      CH('board', { requestAt: dayOffset(-1, 10, 25), sendStatus: 'manual', receiptNo: '', meaning: '待登记投放凭证', updateAt: dayOffset(-1, 10, 25) }),
      CH('shipnav', { requestAt: dayOffset(-1, 10, 26), sendStatus: 'accepted', receiptNo: 'NAV-R-30912', meaning: '已受理，待船端拉取（不得视为展示成功）', updateAt: dayOffset(-1, 10, 58) }),
      CH('miniapp', { requestAt: dayOffset(-1, 10, 27), sendStatus: 'failed', receiptNo: '', meaning: '必传字段缺失：水深基准', updateAt: dayOffset(-1, 10, 33), error: 'missing:datum' }),
      CH('social', { requestAt: 0, sendStatus: 'queued', receiptNo: '', meaning: '未选择该渠道', updateAt: 0 })
    ]
  },
  {
    id: 'PB-20261202-003', title: '洋浦港深水航道回淤应急发布', type: 'emergency',
    resourceCode: 'HD-YP-001-WD', scaleVersion: 'V2026.1', segmentId: 'SG-YP-01',
    periodFrom: TODAY - 1 * DAY, periodTo: TODAY + 7 * DAY, effectiveAt: TODAY - 1 * DAY,
    operator: '吴海生', reviewer: '周文彬', createdAt: dayOffset(-2, 18, 10),
    status: 'published', reason: '第 3 测次确认回淤 0.3 m，低潮时段水深不足 14.0 m', anomalyId: 'AN-20261202-004',
    correctionOf: '', replacedBy: '',
    channels: [
      CH('haieban', { applicationNo: 'HYB-20261202-0019', requestAt: dayOffset(-2, 18, 12), sendStatus: 'received', receiptNo: 'HYB-R-88109', meaning: '已接收并发布', updateAt: dayOffset(-2, 18, 33) }),
      CH('website', { requestAt: dayOffset(-2, 18, 13), sendStatus: 'timeout', receiptNo: '', meaning: '超时未收到回执，须核验原请求', updateAt: dayOffset(-2, 18, 43) }),
      CH('board', { requestAt: dayOffset(-2, 18, 15), sendStatus: 'manual', receiptNo: 'PZ-20261202-04', meaning: '已登记投放凭证（现场照片 2 张）', updateAt: dayOffset(-2, 19, 5) }),
      CH('shipnav', { requestAt: dayOffset(-2, 18, 16), sendStatus: 'accepted', receiptNo: 'NAV-R-30877', meaning: '已受理，待船端拉取', updateAt: dayOffset(-2, 18, 50) }),
      CH('miniapp', { requestAt: dayOffset(-2, 18, 17), sendStatus: 'shown', receiptNo: 'WX-R-77120', meaning: '推送卡片已展示', updateAt: dayOffset(-2, 18, 36) }),
      CH('social', { requestAt: dayOffset(-2, 19, 0), sendStatus: 'manual', receiptNo: '', meaning: '人工转发，待跟踪', updateAt: dayOffset(-2, 19, 0) })
    ]
  },
  {
    id: 'PB-20261201-002', title: '秀英港主航道通航限制发布', type: 'normal',
    resourceCode: 'HD-XY-001-RS', scaleVersion: 'V2026.1', segmentId: 'SG-XY-01',
    periodFrom: TODAY - 4 * DAY, periodTo: TODAY + 25 * DAY, effectiveAt: TODAY - 4 * DAY,
    operator: '林小满', reviewer: '周文彬', createdAt: dayOffset(-5, 9, 0),
    status: 'published', reason: '', anomalyId: '', correctionOf: '', replacedBy: '',
    channels: [
      CH('haieban', { applicationNo: 'HYB-20261201-0003', requestAt: dayOffset(-5, 9, 2), sendStatus: 'received', receiptNo: 'HYB-R-87990', meaning: '已接收并发布', updateAt: dayOffset(-5, 9, 25) }),
      CH('website', { applicationNo: 'WEB-20261201-0011', requestAt: dayOffset(-5, 9, 3), sendStatus: 'shown', receiptNo: 'WEB-R-54881', meaning: '页面已展示', updateAt: dayOffset(-5, 9, 40) }),
      CH('board', { requestAt: dayOffset(-5, 9, 6), sendStatus: 'manual', receiptNo: 'PZ-20261201-01', meaning: '已登记投放凭证', updateAt: dayOffset(-5, 10, 10) }),
      CH('shipnav', { requestAt: dayOffset(-5, 9, 8), sendStatus: 'shown', receiptNo: 'NAV-R-30770', meaning: '船端已拉取并展示', updateAt: dayOffset(-5, 9, 55) }),
      CH('miniapp', { requestAt: 0, sendStatus: 'queued', receiptNo: '', meaning: '未选择该渠道', updateAt: 0 }),
      CH('social', { requestAt: 0, sendStatus: 'queued', receiptNo: '', meaning: '未选择该渠道', updateAt: 0 })
    ],
    expired: true
  },
  {
    id: 'PB-20261130-001', title: '马村港进港航道水深常态发布', type: 'normal',
    resourceCode: 'HD-MC-001-BS', scaleVersion: 'V2026.1', segmentId: 'SG-MC-01',
    periodFrom: TODAY - 8 * DAY, periodTo: TODAY - 1 * DAY, effectiveAt: TODAY - 8 * DAY,
    operator: '吴海生', reviewer: '周文彬', createdAt: dayOffset(-9, 14, 0),
    status: 'published', reason: '', anomalyId: '', correctionOf: '', replacedBy: '',
    channels: [
      CH('haieban', { requestAt: dayOffset(-9, 14, 2), sendStatus: 'received', receiptNo: 'HYB-R-87712', meaning: '已接收并发布', updateAt: dayOffset(-9, 14, 30) }),
      CH('website', { requestAt: dayOffset(-9, 14, 3), sendStatus: 'shown', receiptNo: 'WEB-R-54600', meaning: '页面已展示', updateAt: dayOffset(-9, 14, 50) }),
      CH('board', { requestAt: 0, sendStatus: 'queued', receiptNo: '', meaning: '未选择该渠道', updateAt: 0 }),
      CH('shipnav', { requestAt: dayOffset(-9, 14, 5), sendStatus: 'received', receiptNo: 'NAV-R-30610', meaning: '船端已接收', updateAt: dayOffset(-9, 14, 44) }),
      CH('miniapp', { requestAt: 0, sendStatus: 'queued', receiptNo: '', meaning: '未选择该渠道', updateAt: 0 }),
      CH('social', { requestAt: 0, sendStatus: 'queued', receiptNo: '', meaning: '未选择该渠道', updateAt: 0 })
    ],
    expired: true
  },
  {
    id: 'PB-20261129-004', title: '新海港北段水深更正发布', type: 'normal',
    resourceCode: 'HD-XH-001-WD', scaleVersion: 'V2026.1', segmentId: 'SG-XH-01',
    periodFrom: TODAY - 10 * DAY, periodTo: TODAY + 20 * DAY, effectiveAt: TODAY - 10 * DAY,
    operator: '陈志远', reviewer: '周文彬', createdAt: dayOffset(-10, 9, 30),
    status: 'published', reason: '', anomalyId: '', correctionOf: 'PB-20261128-002', replacedBy: '',
    channels: [
      CH('haieban', { requestAt: dayOffset(-10, 9, 32), sendStatus: 'received', receiptNo: 'HYB-R-87551', meaning: '已接收并发布', updateAt: dayOffset(-10, 9, 55) }),
      CH('website', { requestAt: dayOffset(-10, 9, 33), sendStatus: 'shown', receiptNo: 'WEB-R-54302', meaning: '页面已展示', updateAt: dayOffset(-10, 10, 5) }),
      CH('board', { requestAt: 0, sendStatus: 'queued', receiptNo: '', meaning: '未选择该渠道', updateAt: 0 }),
      CH('shipnav', { requestAt: 0, sendStatus: 'queued', receiptNo: '', meaning: '未选择该渠道', updateAt: 0 }),
      CH('miniapp', { requestAt: 0, sendStatus: 'queued', receiptNo: '', meaning: '未选择该渠道', updateAt: 0 }),
      CH('social', { requestAt: 0, sendStatus: 'queued', receiptNo: '', meaning: '未选择该渠道', updateAt: 0 })
    ]
  }
]

export const DELIVERY_STATUSES = ['sent', 'accepted', 'received', 'shown', 'failed', 'timeout', 'manual', 'queued']

export function batchOf(id) { return PUBLISH_BATCHES.find((b) => b.id === id) || null }
export function selectedChannels(b) { return (b.channels || []).filter((c) => c.sendStatus !== 'queued') }
// 渠道结果：成功 / 待核验 / 失败，分别按渠道计数，不与批次混算
export function deliverySummary(b) {
  const rows = selectedChannels(b)
  let ok = 0; let pending = 0; let failed = 0
  rows.forEach((c) => {
    if (c.sendStatus === 'shown' || c.sendStatus === 'received') ok += 1
    else if (c.sendStatus === 'failed') failed += 1
    else pending += 1
  })
  return { ok: ok, pending: pending, failed: failed, total: rows.length }
}
export function deliveryTotals(batches) {
  let batchCount = 0; let channelRows = 0
  batches.forEach((b) => { batchCount += 1; channelRows += deliverySummary(b).total })
  return { batches: batchCount, channels: channelRows }
}
export function publishStats(batches) {
  const byChannel = {}
  PUBLISH_CHANNELS.forEach((c) => { byChannel[c.code] = { name: c.name, ok: 0, pending: 0, failed: 0 } })
  batches.forEach((b) => (b.channels || []).forEach((c) => {
    if (c.sendStatus === 'queued') return
    const rec = byChannel[c.code]
    if (!rec) return
    if (c.sendStatus === 'shown' || c.sendStatus === 'received') rec.ok += 1
    else if (c.sendStatus === 'failed') rec.failed += 1
    else rec.pending += 1
  }))
  return Object.keys(byChannel).map((k) => Object.assign({ code: k }, byChannel[k])).filter((x) => x.ok + x.pending + x.failed > 0)
}

// 公告牌分屏预览：现场屏单行 24 个汉字，最多 4 行
export const BOARD_LINE_CHARS = 24
export const BOARD_MAX_LINES = 4
export function boardLines(scale, resource) {
  const name = segmentName(scale.segmentId)
  const limitText = scale.limit ? ('限制吃水 ' + scale.limit.maxDraft + ' m，限制航宽 ' + scale.limit.maxWidth + ' m') : ''
  const lines = [
    name + '  ' + typeLabel(scale.type),
    '水深 ' + (scale.indicators[0] ? scale.indicators[0].value : '—') + ' m' + (scale.indicators[0] ? '（' + scale.indicators[0].datum + '）' : ''),
    limitText || ('有效宽度 ' + (scale.indicators[1] ? scale.indicators[1].value : '—') + ' m'),
    '有效期 ' + fmtDate(scale.validFrom) + ' 至 ' + fmtDate(scale.validTo)
  ]
  return lines.map((text) => {
    const chars = Array.from(text)
    return { text: text, chars: chars.length, over: chars.length > BOARD_LINE_CHARS, shown: chars.slice(0, BOARD_LINE_CHARS).join('') }
  })
}

// 渠道必传字段校验：返回 [{ channel, channelName, field, fieldLabel }]
export const FIELD_LABELS = {
  segment: '航段', type: '尺度类型', value: '数值', unit: '单位', datum: '水深基准', period: '有效期',
  coords: '空间范围坐标', limitText: '通航限制说明'
}
export function channelIssues(scale, resource, channels) {
  const issues = []
  const selected = channels || []
  selected.forEach((code) => {
    const ch = CHANNEL_MAP[code]
    if (!ch) return
    ch.required.forEach((f) => {
      let missing = false
      if (f === 'value') missing = !(scale.indicators && scale.indicators.length && scale.indicators[0].value !== '' && scale.indicators[0].value !== null)
      else if (f === 'datum') missing = !(scale.indicators && scale.indicators[0] && scale.indicators[0].datum)
      else if (f === 'coords') missing = !(resource && resource.spacePath && resource.spacePath.length)
      else if (f === 'limitText') missing = !(scale.limit && scale.limit.maxDraft)
      else if (f === 'period') missing = !(scale.validFrom && scale.validTo)
      else if (f === 'segment') missing = !scale.segmentId
      else if (f === 'type') missing = !scale.type
      else if (f === 'unit') missing = !(scale.indicators && scale.indicators[0] && scale.indicators[0].unit)
      if (missing) issues.push({ channel: code, channelName: ch.name, field: f, fieldLabel: FIELD_LABELS[f] || f })
    })
  })
  return issues
}

// 发布报告：固化当时内容与结果（快照，不随后续改动变化）
export function releaseReport(b) {
  const s = deliverySummary(b)
  const rows = selectedChannels(b).map((c) => ({ channel: channelName(c.code), status: dictLabel('deliveryStatus', c.sendStatus), receiptNo: c.receiptNo || '—', meaning: c.meaning, at: c.updateAt }))
  return {
    batchId: b.id, title: b.title, version: b.scaleVersion, type: dictLabel('batchType', b.type),
    frozenAt: b.createdAt, summary: '渠道 ' + s.total + ' 条：成功 ' + s.ok + '、待核验 ' + s.pending + '、失败 ' + s.failed,
    rows: rows,
    stats: publishStats([b]),
    note: '报告内容为发布当时快照；后续重试与更正以补办记录追加，不覆盖本报告'
  }
}

// 渠道失效跟踪：不支持自动下线的渠道必须留人工处理入口
export function offlineTracking(b) {
  return selectedChannels(b).map((c) => {
    const ch = CHANNEL_MAP[c.code]
    return {
      code: c.code, name: ch ? ch.name : c.code, auto: ch ? ch.autoOffline : false,
      text: ch && ch.autoOffline ? '到期由本系统标记失效并自动下线' : '不支持自动下线：需人工处理 / 待跟踪'
    }
  })
}

// ---------- 数字底座报送 ----------
export const SHARE_CATALOGS = [
  { value: 'scale', label: '航道尺度资源目录', desc: '水深、宽度、弯曲半径与通航限制' },
  { value: 'restriction', label: '通航限制资源目录', desc: '限制吃水、航宽、单行时段' },
  { value: 'obstacle', label: '障碍物资源目录', desc: '碍航物位置与最浅点' }
]

export const SHARE_BATCHES = [
  {
    id: 'SB-20261203-001', catalog: 'scale', version: 'V2026.1', scope: '琼州海峡东段', resourceCodes: ['HD-XH-001-WD', 'HD-XH-001-GT', 'HD-XY-001-RS'],
    shouldCount: 26, provinceReceived: 26, ministryStatus: 'batch', granularity: false, packageVersion: 'DP-2.1',
    createdAt: dayOffset(-1, 11, 10), updatedAt: dayOffset(-1, 16, 20), status: 'received',
    stages: [
      { key: 'sent', label: '本系统已发出', status: 'sent', at: dayOffset(-1, 11, 12), no: 'SEND-20261203-0001', basis: '报送请求已生成（协议 DP-2.1）' },
      { key: 'province', label: '省级底座接收', status: 'received', at: dayOffset(-1, 11, 40), no: 'PRV-ACK-88120', basis: '省级返回整批接收凭证，条数 26' },
      { key: 'ministry', label: '部级平台回执', status: 'batch', at: dayOffset(-1, 16, 20), no: 'MOT-BATCH-2231', basis: '整批回执，未返回逐条结果' }
    ],
    items: [],
    granularityNote: '部级仅返回整批回执，逐条结果未提供',
    retry: { mode: 'batch', of: 'SB-20261203-001', packageVersion: 'DP-2.1', target: 26, verifiedNo: 'PRV-ACK-88120' },
    receiptLog: [{ at: dayOffset(-1, 16, 20), source: '部级', kind: '整批回执', digest: '批次+DP-2.1+回执 → 已归集', result: '归集成功' }]
  },
  {
    id: 'SB-20261202-002', catalog: 'restriction', version: 'V2026.1', scope: '琼州海峡东段', resourceCodes: ['HD-XY-001-RS'],
    shouldCount: 18, provinceReceived: 15, ministryStatus: 'partial', granularity: true, packageVersion: 'DP-2.1',
    createdAt: dayOffset(-2, 10, 0), updatedAt: dayOffset(-2, 15, 12), status: 'partial',
    stages: [
      { key: 'sent', label: '本系统已发出', status: 'sent', at: dayOffset(-2, 10, 2), no: 'SEND-20261202-0007', basis: '逐条受理模式' },
      { key: 'province', label: '省级底座接收', status: 'received', at: dayOffset(-2, 10, 30), no: 'PRV-ACK-88011', basis: '接收 15 / 18，退回 3 条' },
      { key: 'ministry', label: '部级平台回执', status: 'partial', at: dayOffset(-2, 15, 12), no: 'MOT-ITEM-9912', basis: '部分业务编码返回结果' }
    ],
    items: [
      { bizCode: 'HD-XY-001-RS-001', segmentId: 'SG-XY-01', type: 'restriction', value: '限制吃水 9.2 m', province: '已接收', ministry: '已接收', error: '' },
      { bizCode: 'HD-XY-001-RS-002', segmentId: 'SG-XY-01', type: 'restriction', value: '限制航宽 150 m', province: '已接收', ministry: '已接收', error: '' },
      { bizCode: 'HD-XY-001-RS-003', segmentId: 'SG-XY-01', type: 'restriction', value: '单行时段 22:00-05:00', province: '已接收', ministry: '待回执', error: '' },
      { bizCode: 'HD-XY-001-RS-004', segmentId: 'SG-XY-01', type: 'restriction', value: '限制吃水 9.0 m', province: '退回', ministry: '退回', error: '字段「限制吃水」与已发布版本冲突（版本号未递增）' },
      { bizCode: 'HD-XY-001-RS-005', segmentId: 'SG-XY-01', type: 'restriction', value: '限制航宽 150 m', province: '退回', ministry: '—', error: '业务编码重复' },
      { bizCode: 'HD-XY-001-RS-006', segmentId: 'SG-XY-01', type: 'restriction', value: '单行时段 23:00-04:00', province: '退回', ministry: '—', error: '空间范围坐标缺失' }
    ],
    granularityNote: '省级提供逐条结果；部级仅部分返回',
    retry: { mode: 'item', of: 'SB-20261202-002', packageVersion: 'DP-2.1', target: 3, verifiedNo: 'PRV-ACK-88011' },
    receiptLog: [
      { at: dayOffset(-2, 10, 30), source: '省级', kind: '逐条结果', digest: '批次+DP-2.1+省级 → 15 接收 / 3 退回', result: '归集成功' },
      { at: dayOffset(-2, 11, 5), source: '省级', kind: '重复回执', digest: '同一批次/版本/阶段重复回执 → 不覆盖新结果', result: '已忽略（留原始摘要）' },
      { at: dayOffset(-2, 15, 12), source: '部级', kind: '部分结果', digest: '3 条待回执，其余已归集', result: '待核验' }
    ]
  },
  {
    id: 'SB-20261201-003', catalog: 'scale', version: 'V2025.2', scope: '琼州海峡东段', resourceCodes: ['HD-XY-001-WD'],
    shouldCount: 9, provinceReceived: 8, ministryStatus: 'none', granularity: false, packageVersion: 'DP-2.1',
    createdAt: dayOffset(-3, 9, 40), updatedAt: dayOffset(-3, 10, 25), status: 'needFix',
    stages: [
      { key: 'sent', label: '本系统已发出', status: 'sent', at: dayOffset(-3, 9, 42), no: 'SEND-20261201-0004', basis: '整批受理模式' },
      { key: 'province', label: '省级底座接收', status: 'received', at: dayOffset(-3, 10, 10), no: 'PRV-ACK-87902', basis: '接收 8 / 9，1 条共享校验不通过' },
      { key: 'ministry', label: '部级平台回执', status: 'none', at: 0, no: '', basis: '暂无回执，不得推定成功' }
    ],
    items: [
      { bizCode: 'HD-XY-001-WD-001', segmentId: 'SG-XY-01', type: 'actual', value: '水深 9.9 m', province: '已接收', ministry: '暂无回执', error: '' },
      { bizCode: 'HD-XY-001-WD-002', segmentId: 'SG-XY-01', type: 'actual', value: '有效宽度 162 m', province: '已接收', ministry: '暂无回执', error: '' },
      { bizCode: 'HD-XY-001-WD-003', segmentId: 'SG-XY-01', type: 'actual', value: '弯曲半径 800 m', province: '校验不通过', ministry: '—', error: '公开范围「不公开」与共享目录要求冲突' }
    ],
    granularityNote: '部级未返回任何回执',
    retry: { mode: 'batch', of: 'SB-20261201-003', packageVersion: 'DP-2.1', target: 9, verifiedNo: 'PRV-ACK-87902' },
    receiptLog: [{ at: dayOffset(-3, 10, 10), source: '省级', kind: '整批+校验', digest: '1 条共享校验不通过', result: '需补报' }]
  },
  {
    id: 'SB-20261130-004', catalog: 'obstacle', version: 'V2026.1', scope: '琼州海峡东段', resourceCodes: ['HD-XY-002-OS'],
    shouldCount: 4, provinceReceived: 0, ministryStatus: 'none', granularity: false, packageVersion: 'DP-2.1',
    createdAt: dayOffset(-4, 14, 0), updatedAt: dayOffset(-4, 14, 0), status: 'toSend',
    stages: [
      { key: 'sent', label: '本系统已发出', status: 'none', at: 0, no: '', basis: '数据包已生成，尚未提交' },
      { key: 'province', label: '省级底座接收', status: 'none', at: 0, no: '', basis: '等待提交' },
      { key: 'ministry', label: '部级平台回执', status: 'none', at: 0, no: '', basis: '等待省级接收' }
    ],
    items: [],
    granularityNote: '未提交，暂无回执',
    retry: null,
    receiptLog: []
  }
]

export function shareBatchOf(id) { return SHARE_BATCHES.find((b) => b.id === id) || null }
export function ministryLabel(b) {
  if (!b.granularity) return b.ministryStatus === 'batch' ? '整批已回执' : dictLabel('ministryStatus', b.ministryStatus)
  return dictLabel('ministryStatus', b.ministryStatus)
}
export function shareStatusCards(batches) {
  const cards = [
    { key: 'toSend', label: '待发送', count: 0, tone: 'info', desc: '数据包已生成或待生成' },
    { key: 'toCheck', label: '待核验', count: 0, tone: 'warning', desc: '已发出但回执不完整' },
    { key: 'needFix', label: '需补报', count: 0, tone: 'danger', desc: '校验不通过或整批退回' }
  ]
  batches.forEach((b) => {
    if (b.status === 'toSend') cards[0].count += 1
    else if (b.status === 'received') return
    else if (b.status === 'needFix') cards[2].count += 1
    else cards[1].count += 1
  })
  return cards
}

// 字段映射：源字段 → 数字底座目标字段
export const MAPPING_ROWS = [
  { source: 'segCode', target: 'waterway_segment_code', rule: '直接映射', sample: 'HD-XH-001', required: true, status: 'ok' },
  { source: 'segName', target: 'waterway_segment_name', rule: '直接映射', sample: '新海港航道北段', required: true, status: 'ok' },
  { source: 'type', target: 'scale_type', rule: '字典转换：actual→measured', sample: 'measured', required: true, status: 'ok' },
  { source: 'value', target: 'scale_value', rule: '数值保留 2 位小数', sample: '12.10', required: true, status: 'ok' },
  { source: 'unit', target: 'scale_unit', rule: '字典转换：m→M', sample: 'M', required: true, status: 'ok' },
  { source: 'datum', target: 'vertical_datum', rule: '字典转换：理论最低潮面→LAT', sample: 'LAT', required: true, status: 'warn', message: '2 条记录基准为空，需补正后再生成数据包' },
  { source: 'validFrom', target: 'effective_from', rule: '时间格式化为 ISO 8601（+08:00）', sample: '2026-12-04T00:00:00+08:00', required: true, status: 'ok' },
  { source: 'validTo', target: 'effective_to', rule: '时间格式化为 ISO 8601（+08:00）', sample: '2026-12-31T23:59:59+08:00', required: true, status: 'ok' },
  { source: 'spacePath', target: 'geometry', rule: 'GeoJSON LineString（WGS-84）', sample: '4 点折线', required: false, status: 'ok' },
  { source: 'publicScope', target: 'share_scope', rule: '字典转换：summary→1 / full→2', sample: '2', required: true, status: 'error', message: '资源 HD-XY-001-WD 公开范围为「不公开」，与本目录要求冲突' }
]

// 权限（演示）：不同角色可用的操作不同，真实项目应接登录态与后端权限
export const MANAGE_ROLES = [
  { value: 'admin', label: '资源管理员', canEdit: true, canSubmit: true, canReview: true, canPublish: false },
  { value: 'reviewer', label: '技术复核 / 授权审核', canEdit: false, canSubmit: false, canReview: true, canPublish: false },
  { value: 'viewer', label: '只读查看', canEdit: false, canSubmit: false, canReview: false, canPublish: false }
]
export const RELEASE_ROLES = [
  { value: 'publisher', label: '发布经办', canCreate: true, canRetry: true, canCorrect: true },
  { value: 'authorizer', label: '授权发布', canCreate: true, canRetry: false, canCorrect: false },
  { value: 'viewer', label: '只读查看', canCreate: false, canRetry: false, canCorrect: false }
]
export const SHARE_ROLES = [
  { value: 'operator', label: '数据共享经办', canCreate: true, canSubmit: true, canRetry: true, canReconcile: true },
  { value: 'reconciler', label: '对账核验', canCreate: false, canSubmit: false, canRetry: false, canReconcile: true },
  { value: 'viewer', label: '只读查看', canCreate: false, canSubmit: false, canRetry: false, canReconcile: false }
]
