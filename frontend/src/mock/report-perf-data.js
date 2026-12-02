// 5.2.1.10-09 ~ 12：水文气象时序 / 船舶运营绩效 / 异常指标解读 / 养护计划执行考评 的演示数据
// 缺测、未知与「待核定」都保留原始记录，页面按口径分别标注，不用 0 顶替。

// ---------- 页 9 水文气象时序 ----------
export const STATIONS = [
  { id: 'XY', name: '秀英站', water: '琼州海峡', kind: '潮位站', base: '1985 国家高程基准' },
  { id: 'XH', name: '新海站', water: '琼州海峡', kind: '潮位站', base: '1985 国家高程基准' },
  { id: 'BSM', name: '白沙门站', water: '海口湾', kind: '气象站', base: '1985 国家高程基准' }
]
export const STATION_TREE = [
  { id: 'w1', name: '琼州海峡', children: [{ id: 'XY', name: '秀英站' }, { id: 'XH', name: '新海站' }] },
  { id: 'w2', name: '海口湾', children: [{ id: 'BSM', name: '白沙门站' }] }
]

export const HM_ELEMENTS = [
  { value: 'level', label: '水位', unit: 'm', aggs: ['avg', 'max', 'min'], base: '85 基准' },
  { value: 'rain', label: '降水量', unit: 'mm', aggs: ['sum', 'max'] },
  { value: 'wind', label: '风速', unit: 'm/s', aggs: ['avg', 'max'] }
]
export const HM_AGGS = [
  { value: 'avg', label: '平均值' },
  { value: 'max', label: '最大值' },
  { value: 'min', label: '最小值' },
  { value: 'sum', label: '累计值' }
]
export const HM_GRANULARITY = [
  { value: 'hour', label: '小时' },
  { value: 'day', label: '日' },
  { value: 'month', label: '月' }
]

export const HM_HOURS = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, '0'))
// 三站水位序列（m）；每站形状不同，便于演示多选叠加
export const HM_LEVEL_SERIES = {
  XY: [1.92, 2.05, 2.21, 2.38, 2.52, 2.61, 2.68, 2.72, 2.61, 2.44, 2.21, 1.98, 1.76, 1.61, 1.52, 1.58, 1.72, 1.94, 2.16, 2.35, 2.49, 2.58, 2.62, 2.55],
  XH: [1.84, 1.96, 2.12, 2.28, 2.42, 2.51, 2.58, 2.62, 2.52, 2.36, 2.14, 1.92, 1.70, 1.56, 1.48, 1.54, 1.66, 1.86, 2.06, 2.25, 2.39, 2.48, 2.52, 2.45],
  BSM: [1.99, 2.12, 2.28, 2.45, 2.60, 2.70, 2.78, 2.82, 2.70, 2.52, 2.28, 2.04, 1.82, 1.67, 1.58, 1.64, 1.79, 2.01, 2.23, 2.42, 2.56, 2.66, 2.70, 2.63]
}
// 降水量（mm）：08 时为有效 0，09 时为缺测 null，10 时为可疑 0.6
export const HM_RAIN_SERIES = {
  XY: [0, 0, 0, 0, 0, 0, 0, 0, 0, null, 0.6, 1.2, 3.4, 5.8, 2.2, 0.4, 0, 0, 0, 0, 0, 0, 0, 0]
}
export const HM_RAIN_FLAGS = { '08': 'valid-zero', '09': 'missing', '10': 'suspicious' }

export const HM_STATS = [
  { station: '秀英站', period: '2026-11-01 ~ 2026-11-30', element: '水位', valid: 718, should: 720, mean: '2.14', max: '2.72（11-08 07:00）', min: '1.48（11-22 15:00）', sum: '—', note: '' },
  { station: '新海站', period: '2026-11-01 ~ 2026-11-30', element: '水位', valid: 706, should: 720, mean: '2.06', max: '2.62（11-08 07:00）', min: '1.44（11-22 15:00）', sum: '—', note: '14 个样本缺测' },
  { station: '白沙门站', period: '2026-11-01 ~ 2026-11-30', element: '水位', valid: 720, should: 720, mean: '2.19', max: '2.82（11-08 07:00）', min: '1.58（11-22 15:00）', sum: '—', note: '' },
  { station: '秀英站', period: '2026-11-30 00:00 ~ 23:59', element: '降水量', valid: 22, should: 24, mean: '—', max: '5.8（14:00）', min: '—', sum: '14.0', note: '2 个样本缺测；08 时有效 0 mm，日累计标「不完整」' }
]

export const HM_PERIODS = [
  { name: '半日潮 M2', period: '12.4 h', strength: 0.82, coverage: '96%', usable: true, note: '与琼州海峡半日潮型一致' },
  { name: '全日潮 K1', period: '24.9 h', strength: 0.61, coverage: '91%', usable: true, note: '振幅次之' },
  { name: '四分之一日潮 M4', period: '6.2 h', strength: 0.34, coverage: '88%', usable: true, note: '浅水分潮' },
  { name: '半月周期', period: '14.8 d', strength: '—', coverage: '38%', usable: false, note: '样本不足（需 ≥ 60 d 连续序列），不做结论' }
]

export const HM_TREND = {
  hours: HM_HOURS,
  observed: HM_LEVEL_SERIES.XY,
  fitted: [1.95, 2.09, 2.24, 2.39, 2.52, 2.62, 2.69, 2.71, 2.62, 2.45, 2.23, 1.99, 1.78, 1.62, 1.53, 1.59, 1.74, 1.95, 2.17, 2.36, 2.50, 2.59, 2.63, 2.54],
  thresholdHigh: 2.70,
  thresholdLow: 1.60
}

// ---------- 页 10 船舶运营绩效 ----------
export const PERF_PERIOD = '2026-12'
export const PERF_KPIS = [
  { key: 'attendance', label: '出勤率', value: '92.0', unit: '%', tone: 'ok', foot: '实出勤 138 船日 / 应出勤 150 船日' },
  { key: 'hours', label: '作业小时', value: '168', unit: 'h', tone: 'info', foot: '班次去重后合计' },
  { key: 'work', label: '单位小时工作量', value: '20', unit: 'm³/h', tone: 'ok', foot: '示例：120 m³ ÷ 6 h = 20 m³/h' },
  { key: 'energy', label: '单位小时能耗', value: '3.1', unit: 'L/h', tone: 'warn', foot: '燃油 521 L ÷ 168 h' },
  { key: 'maint', label: '维保成本', value: '8.6', unit: '万元', tone: 'warn', foot: '考核期内维保工单合计' },
  { key: 'tasks', label: '任务完成率', value: '95.0', unit: '%', tone: 'ok', foot: '已完成 19 项 / 应完成 20 项' }
]

export const PERF_MONTHS = ['07', '08', '09', '10', '11', '12']
// series[metric][shipId] = 6 个月数值
export const PERF_SERIES = {
  attendance: {
    'V-01': [88.3, 90.0, 91.7, 93.3, 95.0, 96.7],
    'V-02': [86.7, 88.3, 90.0, 91.7, 91.7, 92.0],
    'V-03': [81.7, 83.3, 85.0, 86.7, 86.7, 88.3],
    'V-04': [76.7, 78.3, 80.0, 81.7, 83.3, 83.3],
    'V-05': [100.0, 100.0, 100.0, 100.0, 100.0, 100.0],
    'V-06': [85.0, 86.7, 88.3, 88.3, 90.0, 90.0]
  },
  hours: {
    'V-01': [140, 148, 152, 158, 162, 168],
    'V-02': [198, 204, 210, 212, 214, 216],
    'V-03': [162, 168, 172, 176, 178, 180],
    'V-04': [104, 108, 112, 116, 118, 120],
    'V-05': [92, 92, 94, 94, 96, 96],
    'V-06': [128, 132, 136, 138, 142, 144]
  },
  work: {
    'V-01': [2800, 2940, 3050, 3160, 3280, 3360],
    'V-02': [118000, 121000, 124000, 126000, 128000, 129600],
    'V-03': [86000, 89000, 91000, 94000, 95600, 97200],
    'V-04': [58, 60, 62, 65, 66, 68],
    'V-05': [0, 0, 0, 0, 0, 0],
    'V-06': [2520, 2600, 2700, 2780, 2840, 2880]
  },
  energy: {
    'V-01': [3.4, 3.3, 3.3, 3.2, 3.2, 3.1],
    'V-02': [6.9, 6.8, 6.7, 6.6, 6.5, 6.4],
    'V-03': [7.2, 7.1, 7.0, 7.0, 6.9, 6.8],
    'V-04': [4.5, 4.4, 4.4, 4.3, 4.3, 4.2],
    'V-05': [3.0, 3.0, 3.0, 3.0, 3.0, 2.9],
    'V-06': [3.6, 3.6, 3.5, 3.5, 3.4, 3.4]
  }
}
export const PERF_METRICS = [
  { value: 'attendance', label: '出勤率（%）' },
  { value: 'hours', label: '作业小时（h）' },
  { value: 'work', label: '验收工作量（原单位）' },
  { value: 'energy', label: '单位小时能耗（L/h）' }
]

export const PERF_ROWS = [
  { id: 'V-01', code: '琼海测01', name: '海测 01', type: '测量船', unitId: 'U-HK', trade: '测绘', shouldDays: 30, actualDays: 29, hours: 168, qty: '3,360', qtyUnit: 'km²', energy: '3.1 L/h', maint: '8.6 万', tasksShould: 20, tasksDone: 19, result: '达标', note: '' },
  { id: 'V-02', code: '琼海疏02', name: '海疏 02', type: '挖泥船', unitId: 'U-HK', trade: '疏浚', shouldDays: 30, actualDays: 28, hours: 216, qty: '129,600', qtyUnit: 'm³', energy: '6.4 L/h', maint: '12.4 万', tasksShould: 16, tasksDone: 15, result: '达标', note: '' },
  { id: 'V-03', code: '琼海疏03', name: '海疏 03', type: '挖泥船', unitId: 'U-DZ', trade: '疏浚', shouldDays: 30, actualDays: 27, hours: 180, qty: '97,200', qtyUnit: 'm³', energy: '6.8 L/h', maint: '15.2 万', tasksShould: 20, tasksDone: 18, result: '未达标', note: '出勤率低于 90%' },
  { id: 'V-04', code: '琼海标01', name: '海标 01', type: '航标船', unitId: 'U-HK', trade: '航标维护', shouldDays: 30, actualDays: 25, hours: 120, qty: '68', qtyUnit: '座次', energy: '4.2 L/h', maint: '9.8 万', tasksShould: 18, tasksDone: 16, result: '未达标', note: '进厂维修 4 天（不计出勤）' },
  { id: 'V-05', code: '琼海交01', name: '海交 01', type: '交通船', unitId: 'U-HK', trade: '交通保障', shouldDays: 30, actualDays: 30, hours: 96, qty: '—', qtyUnit: '—', energy: '2.9 L/h', maint: '3.2 万', tasksShould: 12, tasksDone: 12, result: '达标', note: '跨作业量单位不可合并，仅列示' },
  { id: 'V-06', code: '琼海测02', name: '海测 02', type: '测量船', unitId: 'U-XW', trade: '测绘', shouldDays: 30, actualDays: 27, hours: 144, qty: '2,880', qtyUnit: 'km²', energy: '3.4 L/h', maint: '7.5 万', tasksShould: 12, tasksDone: 11, result: '待核算', note: '12-03 与 12-05 班次重叠 2 h，去重后核算' }
]

export const PERF_SHIFTS = [
  { no: 'SC-20261201-01', task: 'TK-20261201-01', from: '12-01 08:00', to: '12-01 12:00', hours: 4, src: '排班日志', overlap: false },
  { no: 'SC-20261203-01', task: 'TK-20261203-01', from: '12-03 08:00', to: '12-03 16:00', hours: 8, src: '排班日志', overlap: false },
  { no: 'SC-20261205-01', task: 'TK-20261203-01', from: '12-05 07:00', to: '12-05 19:00', hours: 12, src: '排班日志', overlap: false },
  { no: 'SC-20261205-02', task: 'TK-20261203-02', from: '12-05 17:00', to: '12-05 19:00', hours: 2, src: '作业日志', overlap: true, note: '与 SC-20261205-01 重叠 2 h，去重前合计 26 h' }
]

export const PERF_ENERGY = [
  { date: '2026-12-01', qty: '168 L', amount: '1,142.40 元', alloc: '按作业小时分摊', src: 'JY-2026-1201' },
  { date: '2026-12-08', qty: '186 L', amount: '1,264.80 元', alloc: '按作业小时分摊', src: 'JY-2026-1208' },
  { date: '2026-12-16', qty: '167 L', amount: '1,135.60 元', alloc: '按作业小时分摊', src: 'JY-2026-1216' }
]

export const PERF_APPRAISAL = [
  { item: '出勤率', std: '≥ 90%', raw: '96.7%', result: '达标' },
  { item: '作业小时', std: '≥ 150 h', raw: '168 h', result: '达标' },
  { item: '单位小时工作量', std: '≥ 18 m³/h', raw: '20 m³/h', result: '达标' },
  { item: '单位小时能耗', std: '≤ 3.5 L/h', raw: '3.1 L/h', result: '达标' },
  { item: '维保成本', std: '≤ 10 万元', raw: '8.6 万元', result: '达标' }
]

// ---------- 页 11 异常指标解读 ----------
export const ANOMALY_TOPICS = [
  { value: 'exec', label: '计划执行统计' },
  { value: 'beacon', label: '航标运行状态' },
  { value: 'hydro', label: '水文气象时序' },
  { value: 'terminal', label: '遥测终端在线状态' }
]
export const ANOMALY_RULE_TYPES = [
  { value: 'over', label: '超限' },
  { value: 'wave', label: '波动' },
  { value: 'base', label: '基线偏离' }
]
export const ANOMALY_STATES = [
  { value: 'pending', label: '待核实' },
  { value: 'confirmed', label: '已确认解读' },
  { value: 'data', label: '已标记数据问题' },
  { value: 'reviewed', label: '复核完成' }
]

export const ANOMALY_ROWS = [
  {
    id: 'AN-2026-1101', topic: 'exec', metric: '计划完成率', rule: 'wave', state: 'pending',
    current: '深度覆盖 62%', ref: '基线 88% ± 5%', diff: '−26.0 pp', impact: '洋浦港深水航道 · 影响 1 个考评对象',
    ruleDetail: '波动规则 W-03：单期较近 6 期均值偏离超过 2 倍标准差',
    ruleVer: 'R-11', threshold: '62% < 83.0%（基线 − 2σ）', series: [92, 90, 91, 88, 87, 62], labels: ['06', '07', '08', '09', '10', '11'],
    causes: [
      { text: '11 月多波束测线覆盖仅 62%，受连续 6 天大风影响', chain: '作业日志 SC-2026-1121-01 / 气象记录 QX-2026-11-28', enough: true },
      { text: '疑似部分测线成果未归档', chain: '归档台账 GD-2026-1118（待核实）', enough: false }
    ],
    affects: ['计划完成率 → 考评 · 洋浦港深水航道', '作业小时 → 船舶运营绩效 · 海测 02'],
    review: null
  },
  {
    id: 'AN-2026-1102', topic: 'hydro', metric: '水位均值', rule: 'over', state: 'pending',
    current: '2.85 m', ref: '阈值 2.70 m', diff: '+0.15 m', impact: '秀英站 · 影响尺度预警 3 次',
    ruleDetail: '超限规则 O-01：小时均值超过预警阈值 2.70 m',
    ruleVer: 'R-11', threshold: '阈值 2.70 m（85 基准）', series: [2.12, 2.31, 2.48, 2.66, 2.85, 2.71], labels: ['18:00', '19:00', '20:00', '21:00', '22:00', '23:00'],
    causes: [
      { text: '天文大潮叠加风暴增水，属可解释的超限', chain: '潮汐预报表 T-2026-11 / 气象预警 QX-2026-11-30', enough: true }
    ],
    affects: ['尺度保证率 → 考评 · 秀英港主航道'],
    review: { by: '陈志远', time: '2026-11-30 21:20', conclusion: '确认为天文大潮叠加增水，非数据问题', basis: 'QX-2026-11-30 + T-2026-11' }
  },
  {
    id: 'AN-2026-1103', topic: 'beacon', metric: '失常次数', rule: 'base', state: 'data',
    current: '14 次', ref: '基线 7 次', diff: '+7 次', impact: '临高角1号 · 3 次集中于 11-13 ~ 11-24',
    ruleDetail: '基线偏离规则 B-02：单标月内失常次数超过同类均值 2 倍',
    ruleVer: 'R-11', threshold: '14 > 2 × 7.0', series: [4, 6, 9, 5, 7, 14], labels: ['06', '07', '08', '09', '10', '11'],
    causes: [
      { text: '疑似遥测状态误报，现场核查未发现灯质异常', chain: '运行监测记录 JC-2026-1124（缺现场照片）', enough: false }
    ],
    affects: ['正常率 → 航标运行状态月报', '恢复及时率 → 考评 · 航标养护岗'],
    review: { by: '周文', time: '2026-12-01 09:10', conclusion: '标记为数据问题，转遥测运维岗核实终端上报', basis: '待现场复核' }
  },
  {
    id: 'AN-2026-1104', topic: 'terminal', metric: '通信合格率', rule: 'over', state: 'reviewed',
    current: '93.5%', ref: '阈值 ≥ 95%', diff: '−1.5 pp', impact: '10 台终端 · 2 台连续离线',
    ruleDetail: '超限规则 O-04：月通信合格率低于 95% 触发',
    ruleVer: 'R-11', threshold: '93.5% < 95.0%', series: [96.2, 95.8, 95.1, 94.8, 94.0, 93.5], labels: ['06', '07', '08', '09', '10', '11'],
    causes: [
      { text: '白马井1号 4G 模块失联 12 天，拉低整体合格率', chain: '故障单 GD-2026-1108', enough: true }
    ],
    affects: ['在线率 → 遥测终端月报'],
    review: { by: '黄强', time: '2026-12-01 10:30', conclusion: '已定位 4G 模块故障，12-02 更换后复算', basis: 'GD-2026-1108' }
  },
  {
    id: 'AN-2026-1105', topic: 'exec', metric: '及时处置率', rule: 'wave', state: 'confirmed',
    current: '88.0%', ref: '基线 91.5% ± 4%', diff: '−3.5 pp', impact: '新海港航道北段 · 2 件延期处置',
    ruleDetail: '波动规则 W-03：单期偏离超过 1.5 倍标准差',
    ruleVer: 'R-11', threshold: '88.0% < 89.2%', series: [89, 90, 91, 90, 92, 88], labels: ['06', '07', '08', '09', '10', '11'],
    causes: [
      { text: '11-15 与 11-17 两件事件因大风获批延期', chain: '批文 QX-2026-11-31', enough: true }
    ],
    affects: ['及时处置率 → 计划执行统计'],
    review: { by: '李敏', time: '2026-12-01 11:05', conclusion: '延期已批准，属可解释波动，无需调整口径', basis: 'QX-2026-11-31' }
  },
  {
    id: 'AN-2026-1106', topic: 'hydro', metric: '覆盖率', rule: 'wave', state: 'pending',
    current: '96%', ref: '基线 98.5%', diff: '−2.5 pp', impact: '新海站 · 14 个样本缺测',
    ruleDetail: '波动规则 W-01：覆盖率低于基线 2 pp',
    ruleVer: 'R-11', threshold: '96.0% < 96.5%', series: [99, 98.6, 98.4, 98.0, 97.2, 96.0], labels: ['06', '07', '08', '09', '10', '11'],
    causes: [
      { text: '采集器 11-22 断电 3 小时，恢复后补传失败', chain: '运维记录 YW-2026-1122', enough: true }
    ],
    affects: ['数据覆盖率 → 水文气象月报'],
    review: null
  }
]
export const ANOMALY_RULE_LABEL = { over: '超限', wave: '波动', base: '基线偏离' }
export const ANOMALY_STATE_LABEL = { pending: '待核实', confirmed: '已确认解读', data: '已标记数据问题', reviewed: '复核完成' }

// 原报表中带标记的异常单元格（文字标记，不依赖颜色）
export const ANOMALY_CELLS = [
  { cell: '覆盖 62% [波动]', topic: '计划执行统计 · 数量完成率', ref: 'AN-2026-1101' },
  { cell: '水位均值 2.85 m [超限]', topic: '水文气象时序 · 秀英站', ref: 'AN-2026-1102' },
  { cell: '失常 14 次 [基线偏离]', topic: '航标运行状态 · 临高角1号', ref: 'AN-2026-1103' }
]

// ---------- 页 12 养护计划执行考评 ----------
export const EVAL_SCHEME = [
  { key: 'plan', name: '计划执行率', weight: 25, target: '≥ 95%', dir: 'up' },
  { key: 'task', name: '任务完成率', weight: 25, target: '≥ 95%', dir: 'up' },
  { key: 'scale', name: '尺度保证率', weight: 25, target: '≥ 90%', dir: 'up' },
  { key: 'hazard', name: '隐患整改率', weight: 25, target: '≥ 98%', dir: 'up' }
]
export const EVAL_SCHEME_META = {
  name: '2026 年度养护执行考评方案（示例方案）', ver: 'V1.2', effect: '2026-11-15', status: '已生效',
  owner: '养护管理科', note: '四项权重各 25%，合计 100%；标准分按达标率折算，上限 100 分'
}
export const EVAL_PERIODS = [
  { value: '2026', label: '2026 年度' },
  { value: '2026H2', label: '2026 下半年' },
  { value: '2026Q4', label: '2026 第四季度' }
]
export const EVAL_OBJECT_TYPES = [
  { value: 'unit', label: '养护单位' },
  { value: 'segment', label: '航段' }
]

export const EVAL_ROWS = [
  { key: 'U-HK', name: '海口市航道养护中心', type: '单位', plan: 96.5, task: 95.2, scale: 91.4, hazard: 98.6, integrity: '完整', status: '已核算' },
  { key: 'U-DZ', name: '儋州市航道养护中心', type: '单位', plan: 93.8, task: 92.1, scale: 90.2, hazard: 97.4, integrity: '完整', status: '已核算' },
  { key: 'U-CM', name: '澄迈县航道养护中心', type: '单位', plan: 91.2, task: 89.6, scale: 88.7, hazard: 96.8, integrity: '基本完整', status: '已核算' },
  { key: 'U-XW', name: '徐闻县航道养护中心', type: '单位', plan: 88.4, task: 86.9, scale: 87.1, hazard: 95.2, integrity: '完整', status: '已核算' },
  { key: 'SG-XH-01', name: '新海港航道北段', type: '航段', plan: 97.1, task: 96.4, scale: 92.8, hazard: 99.0, integrity: '完整', status: '已核算' },
  { key: 'SG-YP-01', name: '洋浦港深水航道', type: '航段', plan: null, task: 90.2, scale: 89.4, hazard: 97.1, integrity: '缺项', status: '待核算', missing: ['计划执行率（计划量未批复）'] }
]

export const EVAL_ISSUES = [
  { level: 'ok', text: '方案已生效（2026-11-15 起）' },
  { level: 'ok', text: '指标权重合计 100%' },
  { level: 'ok', text: '四项必需指标均已配置口径' },
  { level: 'warn', text: '洋浦港深水航道缺「计划执行率」原始值，进入待核算区，不参与排名' }
]

export const EVAL_CALC = {
  'U-HK': [
    { item: '计划执行率', src: '计划执行统计 V3', num: '已验收 6 km', den: '计划 10 km', raw: '96.5%', target: '≥ 95%', std: 100, weight: 25, score: 25 },
    { item: '任务完成率', src: '计划执行统计 V3', num: '24 项', den: '26 项', raw: '95.2%', target: '≥ 95%', std: 100, weight: 25, score: 25 },
    { item: '尺度保证率', src: '保证率统计 V3', num: '达标测次 128', den: '应测 140', raw: '91.4%', target: '≥ 90%', std: 100, weight: 25, score: 25 },
    { item: '隐患整改率', src: '巡查问题库 V2', num: '整改 68', den: '应整改 69', raw: '98.6%', target: '≥ 98%', std: 100, weight: 25, score: 25 }
  ],
  'U-DZ': [
    { item: '计划执行率', src: '计划执行统计 V3', num: '5,980 m³', den: '9,200 m³', raw: '93.8%', target: '≥ 95%', std: 94.2, weight: 25, score: 23.55 },
    { item: '任务完成率', src: '计划执行统计 V3', num: '14 项', den: '15 项', raw: '92.1%', target: '≥ 95%', std: 94.8, weight: 25, score: 23.7 },
    { item: '尺度保证率', src: '保证率统计 V3', num: '达标测次 96', den: '应测 106', raw: '90.2%', target: '≥ 90%', std: 100, weight: 25, score: 25 },
    { item: '隐患整改率', src: '巡查问题库 V2', num: '整改 41', den: '应整改 42', raw: '97.4%', target: '≥ 98%', std: 97.4, weight: 25, score: 24.35 }
  ],
  'U-CM': [
    { item: '计划执行率', src: '计划执行统计 V3', num: '3,120 m³', den: '4,800 m³', raw: '91.2%', target: '≥ 95%', std: 88.4, weight: 25, score: 22.1 },
    { item: '任务完成率', src: '计划执行统计 V3', num: '8 项', den: '9 项', raw: '89.6%', target: '≥ 95%', std: 92.1, weight: 25, score: 23.03 },
    { item: '尺度保证率', src: '保证率统计 V3', num: '达标测次 71', den: '应测 80', raw: '88.7%', target: '≥ 90%', std: 88.7, weight: 25, score: 22.18 },
    { item: '隐患整改率', src: '巡查问题库 V2', num: '整改 30', den: '应整改 31', raw: '96.8%', target: '≥ 98%', std: 96.8, weight: 25, score: 24.2 }
  ],
  'U-XW': [
    { item: '计划执行率', src: '计划执行统计 V3', num: '9 座次', den: '12 座次', raw: '88.4%', target: '≥ 95%', std: 85.2, weight: 25, score: 21.3 },
    { item: '任务完成率', src: '计划执行统计 V3', num: '3 项', den: '4 项', raw: '86.9%', target: '≥ 95%', std: 89.4, weight: 25, score: 22.35 },
    { item: '尺度保证率', src: '保证率统计 V3', num: '达标测次 61', den: '应测 70', raw: '87.1%', target: '≥ 90%', std: 87.1, weight: 25, score: 21.78 },
    { item: '隐患整改率', src: '巡查问题库 V2', num: '整改 19', den: '应整改 20', raw: '95.2%', target: '≥ 98%', std: 95.2, weight: 25, score: 23.8 }
  ]
}

export const EVAL_STATE_LABEL = {
  draft: '试算',
  pending: '待确认',
  confirmed: '已确认',
  adjusted: '方案调整重新试算'
}

export function evalScore(row) {
  if (!row || row.plan === null) return null
  return Number((row.plan * 0.25 + row.task * 0.25 + row.scale * 0.25 + row.hazard * 0.25).toFixed(1))
}
