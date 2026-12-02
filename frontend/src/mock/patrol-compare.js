// 5.2.1.8.7 多期巡查对比分析 —— 本页私有数据
// 历史期次、断面测点与逐期统计只服务本页对比：跨页登记簿（patrol-common.js）只收录本月在办数据，
// 因此 08–11 月的期次/测次/成果编号在本文件维护；单位、航段、对象、设备名称仍从 patrol-common.js 引用，不在此复制。
import { dayOffset } from './patrol-common.js'

// 期次：一期 = 一个成果版本；采集时间与平台接收时间成对成对使用，不可互相替代
export const COMPARE_PERIODS = [
  {
    id: 'P-2608', label: '2026-08 期', month: '2026-08', version: 'V1',
    surveyNo: 'SC-2026-08-XH01', taskId: 'TK-20260812-XH01', achId: 'AC-20260812-XH01-01',
    deviceId: 'DV-SV-01', collectAt: dayOffset(-116, 8, 40), receiveAt: dayOffset(-116, 9, 12),
    note: '夏季回淤观测，按理论最低潮面整编'
  },
  {
    id: 'P-2609', label: '2026-09 期', month: '2026-09', version: 'V1',
    surveyNo: 'SC-2026-09-XH01', taskId: 'TK-20260911-XH01', achId: 'AC-20260911-XH01-02',
    deviceId: 'DV-SV-01', collectAt: dayOffset(-86, 9, 5), receiveAt: dayOffset(-86, 9, 38),
    note: '月度周期巡查，覆盖四个断面与两座航标'
  },
  {
    id: 'P-2610', label: '2026-10 期', month: '2026-10', version: 'V1',
    surveyNo: 'SC-2026-10-XH01', taskId: 'TK-20261012-XH01', achId: 'AC-20261012-XH01-01',
    deviceId: 'DV-USV-01', collectAt: dayOffset(-55, 8, 20), receiveAt: dayOffset(-55, 9, 2),
    note: '测量船年度检修，改用测量无人船单波束，已做比测'
  },
  {
    id: 'P-2611', label: '2026-11 期', month: '2026-11', version: 'V2',
    surveyNo: 'SC-2026-11-XH01', taskId: 'TK-20261107-XH01', achId: 'AC-20261107-XH01-02',
    deviceId: 'DV-SV-01', collectAt: dayOffset(-25, 9, 15), receiveAt: dayOffset(-25, 9, 55),
    note: '月度周期巡查，V2 更正断面 3 号点高程'
  }
]
export const periodById = (id) => COMPARE_PERIODS.find((p) => p.id === id) || null

// 参与对比的对象：断面 / 浅点带（有水深测点）与航标设施（只有数量与状态）
export const COMPARE_OBJECTS = [
  { objectId: 'OB-02', kind: 'section', points: true, positionMatch: true, offsetText: '断面重合，平面偏差 0.6 m（容许 ±2 m）', commonRange: 'K2+340 ~ K2+520' },
  { objectId: 'OB-03', kind: 'shoal', points: true, positionMatch: true, offsetText: '浅点带范围一致，偏差 1.1 m', commonRange: 'K4+520 ~ K4+700' },
  { objectId: 'OB-05', kind: 'section', points: true, positionMatch: true, offsetText: '断面重合，平面偏差 1.4 m', commonRange: 'K2+740 ~ K2+870' },
  { objectId: 'OB-07', kind: 'section', points: true, positionMatch: false, offsetText: '断面偏移 3.8 m，超出 ±2 m 容许范围', commonRange: 'K3+160 ~ K3+250' },
  { objectId: 'OB-09', kind: 'section', points: true, positionMatch: true, offsetText: '断面重合，平面偏差 0.9 m', commonRange: 'K4+960 ~ K5+090' },
  { objectId: 'OB-01', kind: 'beacon', points: false, positionMatch: true, offsetText: '灯浮位置一致，偏差 0.4 m', commonRange: 'K1+200 灯浮及周边 100 m' },
  { objectId: 'OB-10', kind: 'beacon', points: false, positionMatch: false, offsetText: '灯浮移位 4.2 m，已登记航标异常', commonRange: 'K6+300 灯浮及周边 100 m' }
]
export const compareObjectById = (id) => COMPARE_OBJECTS.find((o) => o.objectId === id) || null

// 逐期统计：浅点/碍航物/航标数量按对象范围统计，覆盖、质检、基准按该期成果登记
// missing 表示该期成果缺测（质检不通过），此时只保留单期资料，不参与差值计算
const stat = (shoal, obstacle, beacon, opts = {}) => ({
  shoal,
  obstacle,
  beacon,
  coverage: opts.coverage || 'full',
  quality: opts.quality || 'pass',
  bench: opts.bench || '理论最低潮面',
  unit: opts.unit || 'm',
  note: opts.note || ''
})

export const OBJECT_STATS = {
  'OB-02': {
    'P-2608': stat(0, 0, 0),
    'P-2609': stat(0, 0, 0),
    'P-2610': stat(0, 0, 0),
    'P-2611': stat(1, 0, 0, { note: 'K2+400 断面 3 号点回淤 0.19 m，新增浅点 1 处，低于维护水深 9.8 m' })
  },
  'OB-03': {
    'P-2608': stat(2, 0, 0),
    'P-2609': stat(2, 0, 0),
    'P-2610': stat(3, 1, 0, { note: '新增违规网具 1 处，已生成事件单 EV-20261128-01' }),
    'P-2611': stat(3, 1, 0, { coverage: 'part', note: '南侧 60 m 因养殖区未扫测，共同区段 K4+520~K4+640' })
  },
  'OB-05': {
    'P-2608': stat(0, 0, 0),
    'P-2609': stat(0, 0, 0),
    'P-2610': stat(0, 0, 0, { coverage: 'part', note: '北端 40 m 未覆盖，共同区段 K2+740~K2+870' }),
    'P-2611': stat(0, 0, 0)
  },
  'OB-07': {
    'P-2608': stat(0, 0, 0),
    'P-2609': stat(0, 0, 0),
    'P-2610': stat(0, 0, 0, { coverage: 'part', quality: 'missing', note: '10 月期成果缺测，质检不通过，仅保留单期说明' }),
    'P-2611': stat(0, 0, 0)
  },
  'OB-09': {
    'P-2608': stat(0, 0, 0),
    'P-2609': stat(0, 0, 0),
    'P-2610': stat(0, 0, 0),
    'P-2611': stat(0, 0, 0, { bench: '1985 国家高程基准', note: '11 月期按 1985 国家高程基准整编，与前三期不一致' })
  },
  'OB-01': {
    'P-2608': stat(0, 0, 1),
    'P-2609': stat(0, 0, 1),
    'P-2610': stat(0, 0, 1),
    'P-2611': stat(0, 0, 1, { note: '灯浮位置偏差 0.4 m，灯质与标体正常' })
  },
  'OB-10': {
    'P-2608': stat(0, 0, 1),
    'P-2609': stat(0, 0, 1),
    'P-2610': stat(0, 0, 0, { quality: 'pending', note: '10 月期灯浮漂失，位置待核实，数量按 0 计' }),
    'P-2611': stat(0, 0, 1, { note: '11 月期已复设 3 号灯浮，待人工确认编号' })
  }
}

// 断面测点：values 按期次存放实测水深（m）；null 表示该期该点无有效测值，趋势线在此断开
const point = (code, offset, values) => ({ code, offset, values })

export const SECTION_POINTS = {
  'OB-02': [
    point('K2+400-01', '-120 m', { 'P-2608': 10.12, 'P-2609': 10.06, 'P-2610': 10.01, 'P-2611': 9.91 }),
    point('K2+400-02', '-60 m', { 'P-2608': 10.05, 'P-2609': 9.99, 'P-2610': 9.95, 'P-2611': 9.84 }),
    point('K2+400-03', '0 m', { 'P-2608': 9.98, 'P-2609': 9.92, 'P-2610': 9.88, 'P-2611': 9.79 }),
    point('K2+400-04', '+60 m', { 'P-2608': 10.02, 'P-2609': 9.96, 'P-2610': 9.92, 'P-2611': 9.83 }),
    point('K2+400-05', '+120 m', { 'P-2608': 10.15, 'P-2609': 10.08, 'P-2610': 10.03, 'P-2611': 9.95 })
  ],
  'OB-03': [
    point('K4+600-01', '-120 m', { 'P-2608': 8.12, 'P-2609': 8.04, 'P-2610': 7.99, 'P-2611': 7.86 }),
    point('K4+600-02', '-60 m', { 'P-2608': 8.05, 'P-2609': 7.97, 'P-2610': 7.92, 'P-2611': 7.79 }),
    point('K4+600-03', '0 m', { 'P-2608': 7.98, 'P-2609': 7.90, 'P-2610': 7.84, 'P-2611': 7.68 }),
    point('K4+600-04', '+60 m', { 'P-2608': 8.03, 'P-2609': 7.95, 'P-2610': 7.90, 'P-2611': 7.76 }),
    point('K4+600-05', '+120 m', { 'P-2608': 8.15, 'P-2609': 8.08, 'P-2610': 8.02, 'P-2611': 7.91 })
  ],
  'OB-05': [
    point('K2+800-01', '-120 m', { 'P-2608': 8.92, 'P-2609': 8.87, 'P-2610': 8.84, 'P-2611': 8.81 }),
    point('K2+800-02', '-60 m', { 'P-2608': 8.86, 'P-2609': 8.80, 'P-2610': 8.78, 'P-2611': 8.74 }),
    point('K2+800-03', '0 m', { 'P-2608': 8.80, 'P-2609': 8.74, 'P-2610': 8.71, 'P-2611': 8.66 }),
    point('K2+800-04', '+60 m', { 'P-2608': 8.84, 'P-2609': 8.79, 'P-2610': 8.76, 'P-2611': 8.72 }),
    point('K2+800-05', '+120 m', { 'P-2608': 8.95, 'P-2609': 8.90, 'P-2610': 8.87, 'P-2611': 8.84 })
  ],
  'OB-07': [
    point('K3+200-01', '-120 m', { 'P-2608': 11.62, 'P-2609': 11.57, 'P-2610': null, 'P-2611': 11.48 }),
    point('K3+200-02', '-60 m', { 'P-2608': 11.55, 'P-2609': 11.49, 'P-2610': null, 'P-2611': 11.40 }),
    point('K3+200-03', '0 m', { 'P-2608': 11.48, 'P-2609': 11.42, 'P-2610': null, 'P-2611': 11.31 }),
    point('K3+200-04', '+60 m', { 'P-2608': 11.53, 'P-2609': 11.47, 'P-2610': null, 'P-2611': 11.37 }),
    point('K3+200-05', '+120 m', { 'P-2608': 11.66, 'P-2609': 11.60, 'P-2610': null, 'P-2611': 11.52 })
  ],
  'OB-09': [
    point('K5+000-01', '-120 m', { 'P-2608': 13.82, 'P-2609': 13.77, 'P-2610': 13.74, 'P-2611': 13.55 }),
    point('K5+000-02', '-60 m', { 'P-2608': 13.75, 'P-2609': 13.69, 'P-2610': 13.66, 'P-2611': 13.47 }),
    point('K5+000-03', '0 m', { 'P-2608': 13.68, 'P-2609': 13.62, 'P-2610': 13.58, 'P-2611': 13.38 }),
    point('K5+000-04', '+60 m', { 'P-2608': 13.73, 'P-2609': 13.67, 'P-2610': 13.63, 'P-2611': 13.44 }),
    point('K5+000-05', '+120 m', { 'P-2608': 13.86, 'P-2609': 13.80, 'P-2610': 13.77, 'P-2611': 13.60 })
  ]
}
export const pointsOf = (objectId) => SECTION_POINTS[objectId] || []
export const statOf = (objectId, periodId) => (OBJECT_STATS[objectId] || {})[periodId] || null

// 指标口径：worse 指明哪个方向算退化，阈值内视为基本稳定
export const METRIC_META = {
  depth: {
    label: '水深', unit: 'm', digits: 2, worse: 'down', threshold: 0.1,
    bad: '变浅', ok: '增深', flat: '基本稳定',
    desc: '对比期水深 − 基期水深；负值表示变浅，超过 0.10 m 记为差异超限'
  },
  shoal: {
    label: '浅点', unit: '处', digits: 0, worse: 'up', threshold: 0,
    bad: '增加', ok: '减少', flat: '持平',
    desc: '按对象范围内实测浅点数统计；增加为退化，须关联事件单'
  },
  obstacle: {
    label: '碍航物', unit: '处', digits: 0, worse: 'up', threshold: 0,
    bad: '增加', ok: '减少', flat: '持平',
    desc: '新增碍航物须关联事件单；未巡及范围不判定为已清除'
  },
  beacon: {
    label: '航标数量', unit: '座', digits: 0, worse: 'down', threshold: 0,
    bad: '减少', ok: '增加', flat: '不变',
    desc: '按对象范围内有效航标座数统计；减少须人工核实是否漂失'
  }
}
export const METRIC_KEYS = ['depth', 'shoal', 'obstacle', 'beacon']

// 已保存的分析结论（示例，演示环境不落库）
// 隐患主题清单：跨期同一隐患必须事件关联或人工确认；未巡及对象不得判为已恢复
// state: new 新增 / ongoing 持续 / closed 已销号 / verify 待核实
export const HAZARD_ROWS = [
  {
    id: 'HZ-01', objectId: 'OB-03', category: '浅点回淤', state: 'new',
    eventIds: ['EV-20261201-01'], achIds: ['AC-20261201-001', 'AC-20261107-XH01-02'],
    foundAt: dayOffset(-25, 9, 15),
    note: '11 月期 K4+600 浅点带新增回淤 0.24 m，3 号点低于维护水深 9.8 m；事件 EV-20261201-01 尚未销号，不得判为已恢复'
  },
  {
    id: 'HZ-02', objectId: 'OB-03', category: '违规网具', state: 'ongoing',
    eventIds: ['EV-20261128-01'], achIds: ['AC-20261128-002', 'AC-20261107-XH01-02'],
    foundAt: dayOffset(-55, 8, 20),
    note: '10 月期发现违规网具 1 处，11 月期共同区段内仍存在，事件处置中，按持续隐患跟踪'
  },
  {
    id: 'HZ-03', objectId: 'OB-10', category: '航标漂失', state: 'verify',
    eventIds: [], achIds: ['AC-20261012-XH01-01', 'AC-20261107-XH01-02'],
    foundAt: dayOffset(-55, 8, 20),
    note: '10 月期 3 号灯浮漂失、11 月期已复设，编号与位置需人工确认；未完成核对前不判为已恢复'
  },
  {
    id: 'HZ-04', objectId: 'OB-07', category: '断面缺测', state: 'verify',
    eventIds: [], achIds: ['AC-20261012-XH01-01'],
    foundAt: dayOffset(-55, 8, 20),
    note: '10 月期成果缺测、质检不通过，本期无有效测值，仅保留单期资料，不按零变化处理'
  },
  {
    id: 'HZ-05', objectId: 'OB-09', category: '浅点', state: 'ongoing',
    eventIds: ['EV-20261127-02'], achIds: ['AC-20261107-XH01-02'],
    foundAt: dayOffset(-4, 9, 55),
    note: '11 月期 K5+000 断面前沿浅点持续；该期改用 1985 国家高程基准，未换算前不下结论'
  },
  {
    id: 'HZ-06', objectId: 'OB-05', category: '水深不足（已处置）', state: 'closed',
    eventIds: ['EV-20261122-02'], achIds: ['AC-20261107-XH01-02'],
    foundAt: dayOffset(-86, 9, 5),
    note: '9 月期 K2+800 断面浅点经疏浚后复测合格，事件已销号；11 月期未再复现'
  }
]

export const SAVED_ANALYSES = [
  {
    id: 'CP-2026-11-01', title: '秀英航道段 K2+400 断面回淤趋势',
    periods: '2026-08 期 → 2026-09 期 → 2026-11 期', version: 'V2',
    savedAt: dayOffset(-18, 15, 20), by: '技术分析组',
    note: '回淤 0.21 m，建议 12 月加密观测并复核维护水深'
  },
  {
    id: 'CP-2026-11-03', title: 'K4+600 浅点带与碍航物对比',
    periods: '2026-09 期 → 2026-11 期', version: 'V1',
    savedAt: dayOffset(-6, 10, 5), by: '技术分析组',
    note: '最浅 7.68 m，低于维护水深 2.12 m，已关联事件单'
  }
]
