// 5.2.1.10-01 ~ 03：生产计划报表 / 计划编制建议 / 计划执行统计 的演示数据
// 数字彼此可复算：计划执行统计的 10 km 计划、已验收 6 km 与生产计划报表的明细同源。
import { fmtNum } from './report-suite'

export const PLAN_CYCLES = [
  { value: 'day', label: '日报' },
  { value: 'week', label: '周报' },
  { value: 'month', label: '月报' },
  { value: 'quarter', label: '季报' },
  { value: 'year', label: '年报' },
  { value: 'special', label: '专项' }
]
export const PLAN_TRADES = [
  { value: 'dredge', label: '疏浚' },
  { value: 'survey', label: '测绘' },
  { value: 'beacon', label: '航标维护' },
  { value: 'repair', label: '设施维修' }
]
export const PLAN_LEVELS = [
  { value: 'project', label: '项目级' },
  { value: 'segment', label: '航段级' },
  { value: 'unit', label: '单位级' }
]
export const TRADE_LABEL = Object.fromEntries(PLAN_TRADES.map((t) => [t.value, t.label]))

// 汇总表：单位 × 航段 × 作业专业（点「计划数」下钻到明细）
export const PLAN_SUMMARY_ROWS = [
  { key: 'S1', unitId: 'U-HK', segId: 'SG-XH-01', trade: 'dredge', count: 12, planCode: 'JH-2026-001' },
  { key: 'S2', unitId: 'U-HK', segId: 'SG-XH-02', trade: 'survey', count: 8, planCode: 'JH-2026-003' },
  { key: 'S3', unitId: 'U-HK', segId: 'SG-XY-01', trade: 'survey', count: 6, planCode: 'JH-2026-005' },
  { key: 'S4', unitId: 'U-HK', segId: 'SG-XY-02', trade: 'beacon', count: 9, planCode: 'JH-2026-007' },
  { key: 'S5', unitId: 'U-CM', segId: 'SG-MC-01', trade: 'dredge', count: 7, planCode: 'JH-2026-009' },
  { key: 'S6', unitId: 'U-DZ', segId: 'SG-YP-01', trade: 'dredge', count: 11, planCode: 'JH-2026-011' },
  { key: 'S7', unitId: 'U-DZ', segId: 'SG-YP-02', trade: 'survey', count: 5, planCode: 'JH-2026-012' },
  { key: 'S8', unitId: 'U-XW', segId: 'SG-XH-01', trade: 'repair', count: 4, planCode: 'JH-2026-014' }
]

export const PLAN_DETAIL_ROWS = [
  { code: 'JH-2026-001', ver: 'V3', name: '新海港航道北段年度疏浚', segId: 'SG-XH-01', trade: 'dredge', unitId: 'U-HK', start: '2026-01-05', end: '2026-12-20', qty: 12500, qtyUnit: 'm³', approved: '琼航养〔2026〕17号', parent: '—' },
  { code: 'JH-2026-002', ver: 'V2', name: '新海港航道北段汛后清淤', segId: 'SG-XH-01', trade: 'dredge', unitId: 'U-HK', start: '2026-07-01', end: '2026-09-30', qty: 3600, qtyUnit: 'm³', approved: '琼航养〔2026〕17号', parent: 'JH-2026-001' },
  { code: 'JH-2026-003', ver: 'V2', name: '新海港航道南段多波束复测', segId: 'SG-XH-02', trade: 'survey', unitId: 'U-HK', start: '2026-03-01', end: '2026-11-30', qty: 120, qtyUnit: 'km', approved: '琼航养〔2026〕21号', parent: '—' },
  { code: 'JH-2026-005', ver: 'V1', name: '秀英港主航道断面测量', segId: 'SG-XY-01', trade: 'survey', unitId: 'U-HK', start: '2026-04-01', end: '2026-12-15', qty: 86, qtyUnit: 'km', approved: '琼航养〔2026〕21号', parent: '—' },
  { code: 'JH-2026-007', ver: 'V3', name: '秀英港回旋水域航标巡检保养', segId: 'SG-XY-02', trade: 'beacon', unitId: 'U-HK', start: '2026-01-01', end: '2026-12-31', qty: 96, qtyUnit: '座次', approved: '琼航养〔2026〕08号', parent: '—' },
  { code: 'JH-2026-009', ver: 'V2', name: '马村港进港航道维护疏浚', segId: 'SG-MC-01', trade: 'dredge', unitId: 'U-CM', start: '2026-02-10', end: '2026-12-10', qty: 4800, qtyUnit: 'm³', approved: '琼航养〔2026〕17号', parent: '—' },
  { code: 'JH-2026-011', ver: 'V3', name: '洋浦港深水航道年度疏浚', segId: 'SG-YP-01', trade: 'dredge', unitId: 'U-DZ', start: '2026-01-15', end: '2026-12-25', qty: 9200, qtyUnit: 'm³', approved: '琼航养〔2026〕09号', parent: '—' },
  { code: 'JH-2026-012', ver: 'V2', name: '洋浦港疏浚段汛后补挖', segId: 'SG-YP-02', trade: 'dredge', unitId: 'U-DZ', start: '2026-08-01', end: '2026-10-31', qty: 2600, qtyUnit: 'm³', approved: '琼航养〔2026〕09号', parent: 'JH-2026-011' },
  { code: 'JH-2026-013', ver: 'V1', name: '洋浦港疏浚段地形复测', segId: 'SG-YP-02', trade: 'survey', unitId: 'U-DZ', start: '2026-05-01', end: '2026-11-30', qty: 86, qtyUnit: 'km', approved: '琼航养〔2026〕21号', parent: '—' },
  { code: 'JH-2026-014', ver: 'V1', name: '新海港航道灯浮标设施维修', segId: 'SG-XH-01', trade: 'repair', unitId: 'U-XW', start: '2026-06-01', end: '2026-12-20', qty: 12, qtyUnit: '座次', approved: '琼航养〔2026〕08号', parent: '—' }
]

// 工程量表：按责任单位分组，组内按作业项，单位内小计（禁止跨单位合计）
export const PLAN_QTY_GROUPS = [
  {
    unitId: 'U-HK',
    items: [
      { item: '疏浚', unit: 'm³', plan: 16100 },
      { item: '测绘', unit: 'km', plan: 206 },
      { item: '航标维护', unit: '座次', plan: 96 }
    ],
    note: '本单位合计：疏浚 16,100 m³、测绘 206 km、航标维护 96 座次（不同计量单位分别小计）'
  },
  {
    unitId: 'U-CM',
    items: [{ item: '疏浚', unit: 'm³', plan: 4800 }],
    note: '本单位合计：疏浚 4,800 m³'
  },
  {
    unitId: 'U-DZ',
    items: [
      { item: '疏浚', unit: 'm³', plan: 11800 },
      { item: '测绘', unit: 'km', plan: 86 }
    ],
    note: '本单位合计：疏浚 11,800 m³、测绘 86 km'
  },
  {
    unitId: 'U-XW',
    items: [{ item: '设施维修', unit: '座次', plan: 12 }],
    note: '本单位合计：设施维修 12 座次'
  }
]

export const PLAN_RESOURCE_ROWS = [
  { code: 'JH-2026-001', ver: 'V3', vessel: '绞吸式挖泥船 海疏 02', crewDays: 208, equip: '多波束测深仪（12-01 ~ 12-05，占用 5 d）' },
  { code: 'JH-2026-003', ver: 'V2', vessel: '测量船 海测 01', crewDays: 96, equip: '多波束测深仪、RTK 定位系统（每旬 2 d）' },
  { code: 'JH-2026-007', ver: 'V3', vessel: '航标船 海标 01', crewDays: 64, equip: '航标灯检测仪（按巡检批次占用）' },
  { code: 'JH-2026-009', ver: 'V2', vessel: '绞吸式挖泥船 海疏 03', crewDays: 84, equip: '—' },
  { code: 'JH-2026-011', ver: 'V3', vessel: '绞吸式挖泥船 海疏 02', crewDays: 168, equip: '侧扫声呐（月度抽查 2 d）' },
  { code: 'JH-2026-014', ver: 'V1', vessel: '交通船 海交 01', crewDays: 36, equip: '—' }
]

// 计划号 → 来源抽屉（父子关系 + 批复依据 + 版本历史）
export const PLAN_SOURCES = {
  'JH-2026-001': {
    code: 'JH-2026-001', name: '新海港航道北段年度疏浚', ver: 'V3', status: '已批复',
    parent: null,
    children: [
      { code: 'JH-2026-002', name: '新海港航道北段汛后清淤', ver: 'V2', qty: '3,600 m³', effect: '2026-07-01' }
    ],
    approval: { basis: '琼航养〔2026〕17号', time: '2026-11-12 10:20', effect: '2026-12-01', level: '省级备案' },
    versions: [
      { ver: 'V3', time: '2026-11-12 10:20', note: '批复后调整工程量 12,500 m³' },
      { ver: 'V2', time: '2026-10-28 15:40', note: '补充汛后清淤子计划' },
      { ver: 'V1', time: '2026-09-30 09:12', note: '首次报送' }
    ]
  },
  'JH-2026-011': {
    code: 'JH-2026-011', name: '洋浦港深水航道年度疏浚', ver: 'V3', status: '已批复',
    parent: null,
    children: [
      { code: 'JH-2026-012', name: '洋浦港疏浚段汛后补挖', ver: 'V2', qty: '2,600 m³', effect: '2026-08-01' }
    ],
    approval: { basis: '琼航养〔2026〕09号', time: '2026-11-08 16:05', effect: '2026-12-01', level: '省级备案' },
    versions: [
      { ver: 'V3', time: '2026-11-08 16:05', note: '补挖并入父计划统计' },
      { ver: 'V2', time: '2026-10-12 11:30', note: '调整工期至 12-25' },
      { ver: 'V1', time: '2026-09-20 08:45', note: '首次报送' }
    ]
  }
}

// ---------- 页 2 计划编制建议 ----------
export const ADVICE_PERIODS = ['2027-01', '2027-02', '2027-03', '2027-04', '2027-05', '2027-06', '2027-07', '2027-08', '2027-09', '2027-10', '2027-11', '2027-12']
export const ADVICE_REF_PERIODS = [
  { value: '3y', label: '近 3 年同期（2024—2026）' },
  { value: '2y', label: '近 2 年同期（2025—2026）' },
  { value: '5y', label: '近 5 年同期（2022—2026）' }
]
export const ADVICE_SEASONS = [
  { value: 'normal', label: '常规季节条件' },
  { value: 'flood', label: '汛期偏丰' },
  { value: 'dry', label: '枯水偏枯' }
]

export const ADVICE_CARDS = [
  {
    id: 'AD-2027-001', segId: 'SG-XH-01', trade: 'survey', title: '复测', completeness: 78,
    suggest: '6 ~ 8', unit: 'km', period: '2027-03 ~ 2027-04', refPeriod: '近 3 年同期（2024—2026）',
    missing: [], status: '待生成', draft: '',
    history: [{ y: '2024', v: 6.2 }, { y: '2025', v: 7.1 }, { y: '2026', v: 6.8 }],
    guarantee: [{ m: '01', v: 96.2 }, { m: '02', v: 95.8 }, { m: '03', v: 94.1 }, { m: '04', v: 93.6 }, { m: '05', v: 92.8 }, { m: '06', v: 91.4 }],
    evidence: [
      { no: 'EV-2403', survey: '2024 春季多波束', seg: '新海港航道北段', samples: 128, qty: '6.2 km', note: '基准一致，可比' },
      { no: 'EV-2503', survey: '2025 春季多波束', seg: '新海港航道北段', samples: 132, qty: '7.1 km', note: '基准一致，可比' },
      { no: 'EV-2603', survey: '2026 春季多波束', seg: '新海港航道北段', samples: 130, qty: '6.8 km', note: '基准一致，可比' },
      { no: 'EV-2409', survey: '2024 汛后断面', seg: '新海港航道北段', samples: 0, qty: '—', note: '基准为 1985 高程，与本期不可比', disabled: true }
    ]
  },
  {
    id: 'AD-2027-002', segId: 'SG-XY-01', trade: 'dredge', title: '维护疏浚', completeness: 45,
    suggest: '待核实', unit: 'm³', period: '2027-05 ~ 2027-06', refPeriod: '近 3 年同期（2024—2026）',
    missing: ['缺同基准历史断面', '回淤速率样本不足'], status: '待补项', draft: '',
    history: [{ y: '2024', v: 0 }, { y: '2025', v: 0 }, { y: '2026', v: 0 }],
    guarantee: [{ m: '01', v: 88.2 }, { m: '02', v: 87.4 }, { m: '03', v: 86.6 }, { m: '04', v: 85.2 }, { m: '05', v: 84.1 }, { m: '06', v: 82.8 }],
    evidence: [
      { no: 'EV-2405', survey: '2024 汛前断面', seg: '秀英港主航道', samples: 0, qty: '—', note: '旧基准，未完成换算', disabled: true },
      { no: 'EV-2505', survey: '2025 汛前断面', seg: '秀英港主航道', samples: 42, qty: '—', note: '样本量不足（< 60）', disabled: true }
    ]
  },
  {
    id: 'AD-2027-003', segId: 'SG-MC-01', trade: 'dredge', title: '维护疏浚', completeness: 92,
    suggest: '31,000 ~ 33,000', unit: 'm³', period: '2027-02 ~ 2027-04', refPeriod: '近 3 年同期（2024—2026）',
    missing: [], status: '待生成', draft: '',
    history: [{ y: '2024', v: 28400 }, { y: '2025', v: 30200 }, { y: '2026', v: 31600 }],
    guarantee: [{ m: '01', v: 95.4 }, { m: '02', v: 94.8 }, { m: '03', v: 94.2 }, { m: '04', v: 93.5 }, { m: '05', v: 92.6 }, { m: '06', v: 91.8 }],
    evidence: [
      { no: 'EV-2402', survey: '2024 汛前多波束', seg: '马村港进港航道', samples: 164, qty: '28,400 m³', note: '基准一致，可比' },
      { no: 'EV-2502', survey: '2025 汛前多波束', seg: '马村港进港航道', samples: 170, qty: '30,200 m³', note: '基准一致，可比' },
      { no: 'EV-2602', survey: '2026 汛前多波束', seg: '马村港进港航道', samples: 176, qty: '31,600 m³', note: '基准一致，可比' }
    ]
  },
  {
    id: 'AD-2027-004', segId: 'SG-YP-01', trade: 'survey', title: '地形复测', completeness: 66,
    suggest: '78 ~ 92', unit: 'km', period: '2027-04 ~ 2027-05', refPeriod: '近 2 年同期（2025—2026）',
    missing: ['2024 年同期资料缺失'], status: '待生成', draft: '',
    history: [{ y: '2024', v: 0 }, { y: '2025', v: 84 }, { y: '2026', v: 88 }],
    guarantee: [{ m: '01', v: 97.1 }, { m: '02', v: 96.4 }, { m: '03', v: 95.9 }, { m: '04', v: 95.2 }, { m: '05', v: 94.6 }, { m: '06', v: 93.8 }],
    evidence: [
      { no: 'EV-2504', survey: '2025 春季地形', seg: '洋浦港深水航道', samples: 142, qty: '84 km', note: '基准一致，可比' },
      { no: 'EV-2604', survey: '2026 春季地形', seg: '洋浦港深水航道', samples: 150, qty: '88 km', note: '基准一致，可比' }
    ]
  }
]

// 采纳后的计划草稿号（演示：按航段固定）
export const ADVICE_DRAFTS = {
  'SG-XH-01': 'CG-2027-006',
  'SG-XY-01': 'CG-2027-007',
  'SG-MC-01': 'CG-2027-008',
  'SG-YP-01': 'CG-2027-009'
}

// ---------- 页 3 计划执行统计 ----------
export const EXEC_KPIS = [
  { key: 'completion', label: '计划完成率', value: '60.0', unit: '%', num: 6, den: 10, denUnit: 'km', caliber: 'pe.completion', tone: 'warn', foot: '已验收 6 km / 计划 10 km；待验收 2 km 单列' },
  { key: 'execution', label: '任务执行率', value: '92.3', unit: '%', num: 24, den: 26, denUnit: '项', caliber: 'pe.execution', tone: 'ok', foot: '已执行 24 项 / 应执行 26 项' },
  { key: 'timely', label: '及时处置率', value: '88.0', unit: '%', num: 22, den: 25, denUnit: '件', caliber: 'pe.timely', tone: 'ok', foot: '时限内处置 22 件 / 应处置 25 件' },
  { key: 'overdue', label: '逾期率', value: '4.1', unit: '%', num: 1, den: 24, denUnit: '项', caliber: 'pe.overdue', tone: 'bad', foot: '逾期 1 项 / 应执行 24 项' }
]

export const EXEC_BAR_ROWS = [
  { name: '新海港北段', plan: 10, accepted: 6, unit: 'km' },
  { name: '新海港南段', plan: 120, accepted: 96, unit: 'km' },
  { name: '秀英港主航道', plan: 86, accepted: 62, unit: 'km' },
  { name: '马村港', plan: 4800, accepted: 3120, unit: 'm³' },
  { name: '洋浦港深水航道', plan: 9200, accepted: 5980, unit: 'm³' }
]
export const EXEC_TREND = {
  months: ['08', '09', '10', '11', '12'],
  completion: [55.2, 57.8, 58.4, 59.1, 60.0],
  execution: [88.5, 90.1, 91.6, 92.0, 92.3],
  timely: [82.4, 84.0, 86.2, 87.5, 88.0],
  overdue: [8.3, 6.9, 5.4, 4.8, 4.1]
}

export const EXEC_ROWS = [
  { code: 'JH-2026-001', segId: 'SG-XH-01', trade: 'dredge', unitId: 'U-HK', plan: 10, accepted: 6, unit: 'km', due: 26, done: 24, overdue: 1, caliber: 'pe.completion' },
  { code: 'JH-2026-003', segId: 'SG-XH-02', trade: 'survey', unitId: 'U-HK', plan: 120, accepted: 96, unit: 'km', due: 18, done: 17, overdue: 0, caliber: 'pe.completion' },
  { code: 'JH-2026-005', segId: 'SG-XY-01', trade: 'survey', unitId: 'U-HK', plan: 86, accepted: 62, unit: 'km', due: 12, done: 11, overdue: 0, caliber: 'pe.completion' },
  { code: 'JH-2026-007', segId: 'SG-XY-02', trade: 'beacon', unitId: 'U-HK', plan: 96, accepted: 78, unit: '座次', due: 14, done: 13, overdue: 0, caliber: 'pe.completion' },
  { code: 'JH-2026-009', segId: 'SG-MC-01', trade: 'dredge', unitId: 'U-CM', plan: 4800, accepted: 3120, unit: 'm³', due: 9, done: 8, overdue: 0, caliber: 'pe.completion' },
  { code: 'JH-2026-011', segId: 'SG-YP-01', trade: 'dredge', unitId: 'U-DZ', plan: 9200, accepted: 5980, unit: 'm³', due: 15, done: 14, overdue: 0, caliber: 'pe.completion' },
  { code: 'JH-2026-012', segId: 'SG-YP-02', trade: 'dredge', unitId: 'U-DZ', plan: 2600, accepted: 1560, unit: 'm³', due: 6, done: 6, overdue: 0, caliber: 'pe.completion' },
  { code: 'JH-2026-014', segId: 'SG-XH-01', trade: 'repair', unitId: 'U-XW', plan: 12, accepted: 9, unit: '座次', due: 4, done: 3, overdue: 0, caliber: 'pe.completion' }
]

// 钻取：已验收量 → 验收单 + 源任务；超期数 → 任务清单；及时处置率 → 事件清单
export const EXEC_DRILL = {
  accepted: [
    { no: 'YS-2026-1218', code: 'JH-2026-001', segId: 'SG-XH-01', qty: '4.0 km', time: '2026-11-18', task: 'TK-20261105-01', result: '已验收' },
    { no: 'YS-2026-1226', code: 'JH-2026-001', segId: 'SG-XH-01', qty: '2.0 km', time: '2026-11-26', task: 'TK-20261120-02', result: '已验收' },
    { no: 'YS-2026-1206', code: 'JH-2026-001', segId: 'SG-XH-01', qty: '2.0 km', time: '2026-11-06', task: 'TK-20261024-01', result: '待验收（已报 8 km 中的 2 km）' }
  ],
  overdue: [
    { task: 'TK-20261105-03', code: 'JH-2026-001', segId: 'SG-XH-01', due: '2026-11-20', finish: '—', over: '11 天', status: '到期未完成' },
    { task: 'TK-20261024-01', code: 'JH-2026-001', segId: 'SG-XH-01', due: '2026-11-15', finish: '2026-11-19', over: '4 天', status: '已逾期完成' }
  ],
  events: [
    { no: 'SJ-2026-1108', name: '新海港北段浅点预警', time: '2026-11-08 09:20', limit: '2026-11-10 09:20', finish: '2026-11-09 16:40', onTime: true },
    { no: 'SJ-2026-1115', name: '秀英港回淤异常', time: '2026-11-15 14:10', limit: '2026-11-17 14:10', finish: '2026-11-18 09:00', onTime: false, note: '恶劣天气获批延期 1 天（批文 QX-2026-11-21）' },
    { no: 'SJ-2026-1122', name: '马村港灯浮移位', time: '2026-11-22 07:45', limit: '2026-11-23 07:45', finish: '2026-11-22 18:10', onTime: true }
  ]
}

// 版本对照：同一统计口径下 V3 与 V2 的差异
export const EXEC_COMPARE = {
  left: { ver: 'V3', cutoff: '2026-12-01 18:00', rows: [{ k: '计划完成率', v: '60.0%' }, { k: '任务执行率', v: '92.3%' }, { k: '及时处置率', v: '88.0%' }, { k: '逾期率', v: '4.1%' }] },
  right: { ver: 'V2', cutoff: '2026-11-24 18:00', rows: [{ k: '计划完成率', v: '57.8%' }, { k: '任务执行率', v: '90.1%' }, { k: '及时处置率', v: '86.2%' }, { k: '逾期率', v: '5.4%' }] }
}

export function execDiff(row) {
  const gap = Number((row.accepted - row.plan).toFixed(2))
  const p = row.plan ? Number(((row.accepted / row.plan) * 100).toFixed(1)) : null
  return { gap, gapText: (gap > 0 ? '+' : '') + fmtNum(gap) + ' ' + row.unit, pct: p }
}
