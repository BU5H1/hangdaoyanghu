// 船舶技术状态评估 · 前端演示数据层
//
// 为什么数据在前端：后端 mro/tech-status-eval 目前只有通用 CRUD，没有种子数据，
// 而「发起评估 → 计算 → 待复核 / 已确认 / 证据不足 / 计算失败 → 退回重算 → 历史版本留档」
// 是一条需要连续操作才能演示的流程，因此原型阶段用前端 mock 承载。
// 只把评估单快照元数据写入 localStorage，指标序列由设备定义确定性生成，刷新后趋势不变。

const STORE_KEY = 'yh_tech_status_eval_v1'
const STORE_VER = 4

export const CUTOFF = '2026-11-24'
export const CUTOFF_LABEL = '2026-11-24 23:59'
export const RULE_VERSION = 'RL-TSE-2026 v2.3'

// ---------------- 等级 / 分组 / 专业 / 状态 ----------------

export const GRADES = [
  { key: 'excellent', label: '优良', color: '#01b27b', min: 90 },
  { key: 'normal', label: '正常', color: '#2f7dfa', min: 75 },
  { key: 'watch', label: '关注', color: '#e6a23c', min: 60 },
  { key: 'abnormal', label: '异常', color: '#f0854a', min: 40 },
  { key: 'severe', label: '严重', color: '#f56c6c', min: 0 }
]

// 证据不足单独成一类：显示为空缺，不参与得分，也不按 0 分处理
export const MISSING_GRADE = { key: 'missing', label: '证据不足', color: '#aab6c8', min: null }

export const GROUPS = [
  { key: 'main', label: '主机', profession: 'engine' },
  { key: 'aux', label: '辅机', profession: 'engine' },
  { key: 'nav', label: '导航设备', profession: 'nav' },
  { key: 'aid', label: '助航设施', profession: 'nav' },
  { key: 'hull', label: '船体结构', profession: 'hull' }
]

export const PROFESSIONS = [
  { key: 'all', label: '全部专业' },
  { key: 'engine', label: '轮机' },
  { key: 'nav', label: '航海' },
  { key: 'hull', label: '船体' }
]

export const EVAL_PERIODS = [
  { key: '3m', label: '近 3 个月', days: 92 },
  { key: '6m', label: '近 6 个月', days: 183 },
  { key: 'year', label: '本年度', days: 330 }
]

export const EVAL_STATUS = {
  computing: { label: '计算中', type: 'primary' },
  pending: { label: '待复核', type: 'warning' },
  confirmed: { label: '已确认', type: 'success' },
  returned: { label: '已退回', type: 'danger' },
  insufficient: { label: '证据不足', type: 'info' },
  failed: { label: '计算失败', type: 'danger' },
  superseded: { label: '已替代', type: '' }
}

export function gradeMeta(key) {
  if (!key || key === 'missing') return MISSING_GRADE
  return GRADES.find((g) => g.key === key) || GRADES[1]
}

export function gradeOfScore(score) {
  if (score === null || score === undefined || isNaN(score)) return MISSING_GRADE
  const hit = GRADES.find((g) => score >= g.min)
  return hit || GRADES[GRADES.length - 1]
}

export function groupMeta(key) {
  return GROUPS.find((g) => g.key === key) || { key, label: key, profession: 'all' }
}

export function statusMeta(key) {
  return EVAL_STATUS[key] || { label: key, type: '' }
}

export function periodMeta(key) {
  return EVAL_PERIODS.find((p) => p.key === key) || EVAL_PERIODS[0]
}

// ---------------- 时间与确定性随机 ----------------

function pad2(n) {
  return String(n).padStart(2, '0')
}

function fmtDate(d) {
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`
}

function fmtDateTime(d) {
  return `${fmtDate(d)} ${pad2(d.getHours())}:${pad2(d.getMinutes())}`
}

function parseDate(str) {
  const [datePart, timePart = '00:00'] = String(str).split(' ')
  const [y, m, d] = datePart.split('-').map(Number)
  const [hh, mm] = timePart.split(':').map(Number)
  return new Date(y, m - 1, d, hh, mm)
}

function addDays(date, n) {
  const d = new Date(date.getTime())
  d.setDate(d.getDate() + n)
  return d
}

const CUTOFF_DATE = parseDate(CUTOFF + ' 23:59')

function hashStr(s) {
  let h = 2166136261
  for (let i = 0; i < s.length; i += 1) {
    h = Math.imul(h ^ s.charCodeAt(i), 16777619)
  }
  return h >>> 0
}

function mulberry(seed) {
  let a = seed
  return function rnd() {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function round(v, digits) {
  const p = 10 ** (digits || 0)
  return Math.round(v * p) / p
}

function clamp(v, min, max) {
  return Math.min(max, Math.max(min, v))
}

function nowStamp() {
  const d = new Date()
  return `${fmtDate(d)} ${pad2(d.getHours())}:${pad2(d.getMinutes())}`
}

function nowText() {
  const d = new Date()
  return `${fmtDate(d)} ${pad2(d.getHours())}:${pad2(d.getMinutes())}`
}

// ---------------- 设备模板 ----------------

// gen 控制确定性序列：base 初值、slope 全期漂移、amp 波动幅度、
// anomalyAt 异常起始点下标、anomalyDelta 异常偏移、sparse 稀疏检查项
const DEVICE_TEMPLATES = [
  {
    id: 'main-1',
    group: 'main',
    name: '主机 1#',
    code: 'ME-01',
    model: 'MAN B&W 6L23/30H',
    maker: '沪东重机',
    commissionedAt: '2019-06-18',
    metrics: [
      { key: 'exh-temp', label: '排气温度', unit: '℃', digits: 1, ruleNo: 'RL-ENG-011', appliesTo: '负荷 50%~85%', threshold: { op: '<=', value: 420 }, gen: { base: 352, slope: 26, amp: 7, anomalyAt: 46, anomalyDelta: 74 } },
      { key: 'lo-press', label: '滑油压力', unit: 'MPa', digits: 2, ruleNo: 'RL-ENG-014', appliesTo: '热态、额定负荷', threshold: { op: '>=', value: 0.25 }, gen: { base: 0.32, slope: -0.03, amp: 0.014, anomalyAt: 40, anomalyDelta: -0.055 } },
      { key: 'jacket-temp', label: '缸套冷却水温度', unit: '℃', digits: 1, ruleNo: 'RL-ENG-018', appliesTo: '热态运行', threshold: { op: '<=', value: 95 }, gen: { base: 78, slope: 5, amp: 2.2, anomalyAt: 30, anomalyDelta: 9 } }
    ],
    faultTitle: '排气温度高报警（右舷）',
    repairTitle: '清洗空冷器并检查喷油定时',
    inspectTitle: '主机外部检查：缸头、增压器、管系'
  },
  {
    id: 'main-2',
    group: 'main',
    name: '主机 2#',
    code: 'ME-02',
    model: 'MAN B&W 6L23/30H',
    maker: '沪东重机',
    commissionedAt: '2019-06-18',
    metrics: [
      { key: 'exh-temp', label: '排气温度', unit: '℃', digits: 1, ruleNo: 'RL-ENG-011', appliesTo: '负荷 50%~85%', threshold: { op: '<=', value: 420 }, gen: { base: 356, slope: 14, amp: 6 } },
      { key: 'lo-press', label: '滑油压力', unit: 'MPa', digits: 2, ruleNo: 'RL-ENG-014', appliesTo: '热态、额定负荷', threshold: { op: '>=', value: 0.25 }, gen: { base: 0.31, slope: -0.015, amp: 0.01 } },
      { key: 'jacket-temp', label: '缸套冷却水温度', unit: '℃', digits: 1, ruleNo: 'RL-ENG-018', appliesTo: '热态运行', threshold: { op: '<=', value: 95 }, gen: { base: 80, slope: 3, amp: 1.8 } }
    ],
    faultTitle: '2# 主机启动空气压力低',
    repairTitle: '更换启动空气管接头密封',
    inspectTitle: '主机外部检查：机脚螺栓、隔热层'
  },
  {
    id: 'aux-1',
    group: 'aux',
    name: '发电机组 1#',
    code: 'AE-01',
    model: 'CCFJ-200J',
    maker: '潍柴重机',
    commissionedAt: '2020-03-09',
    metrics: [
      { key: 'exh-temp', label: '排气温度', unit: '℃', digits: 1, ruleNo: 'RL-AUX-021', appliesTo: '负荷 40%~90%', threshold: { op: '<=', value: 480 }, gen: { base: 386, slope: 12, amp: 8 } },
      { key: 'insulation', label: '绕组绝缘电阻', unit: 'MΩ', digits: 1, ruleNo: 'RL-AUX-025', appliesTo: '冷态、停机 1 h 后', threshold: { op: '>=', value: 1 }, gen: { base: 8, slope: -2.4, amp: 1.1, anomalyAt: 52, anomalyDelta: -5.2 } },
      { key: 'fuel-rate', label: '燃油消耗率', unit: 'g/kWh', digits: 0, ruleNo: 'RL-AUX-028', appliesTo: '负荷 75%', threshold: { op: '<=', value: 215 }, gen: { base: 203, slope: 3, amp: 2 } }
    ],
    faultTitle: '1# 发电机组绝缘低报警',
    repairTitle: '烘干发电机绕组并复测绝缘',
    inspectTitle: '发电机组检查：接线盒、冷却风扇'
  },
  {
    id: 'aux-2',
    group: 'aux',
    name: '发电机组 2#',
    code: 'AE-02',
    model: 'CCFJ-200J',
    maker: '潍柴重机',
    commissionedAt: '2020-03-09',
    metrics: [
      { key: 'exh-temp', label: '排气温度', unit: '℃', digits: 1, ruleNo: 'RL-AUX-021', appliesTo: '负荷 40%~90%', threshold: { op: '<=', value: 480 }, gen: { base: 392, slope: 8, amp: 7 } },
      { key: 'insulation', label: '绕组绝缘电阻', unit: 'MΩ', digits: 1, ruleNo: 'RL-AUX-025', appliesTo: '冷态、停机 1 h 后', threshold: { op: '>=', value: 1 }, gen: { base: 11, slope: -1.2, amp: 0.8 } },
      { key: 'fuel-rate', label: '燃油消耗率', unit: 'g/kWh', digits: 0, ruleNo: 'RL-AUX-028', appliesTo: '负荷 75%', threshold: { op: '<=', value: 215 }, gen: { base: 206, slope: 2, amp: 2 } }
    ],
    faultTitle: '2# 发电机组冷却水温高',
    repairTitle: '清洗板式换热器',
    inspectTitle: '发电机组检查：皮带张紧度、蓄电池'
  },
  {
    id: 'aux-3',
    group: 'aux',
    name: '应急发电机组',
    code: 'AE-03',
    model: 'CCFJ-90J',
    maker: '潍柴重机',
    commissionedAt: '2020-03-09',
    metrics: [
      { key: 'start-time', label: '黑启动时间', unit: 's', digits: 1, ruleNo: 'RL-AUX-031', appliesTo: '空载冷态', threshold: { op: '<=', value: 15 }, gen: { base: 9.2, slope: 1.4, amp: 0.8 } },
      { key: 'insulation', label: '绕组绝缘电阻', unit: 'MΩ', digits: 1, ruleNo: 'RL-AUX-025', appliesTo: '冷态、停机 1 h 后', threshold: { op: '>=', value: 1 }, gen: { base: 16, slope: -2.2, amp: 1.2 } }
    ],
    faultTitle: '应急机组月检启动超时',
    repairTitle: '更换启动蓄电池',
    inspectTitle: '应急机组检查：燃油存量、启动回路'
  },
  {
    id: 'nav-radar',
    group: 'nav',
    name: '雷达',
    code: 'NAV-RAD-02',
    model: 'FURUNO FAR-2117',
    maker: 'FURUNO',
    commissionedAt: '2026-09-11',
    metrics: [
      { key: 'target-loss', label: '目标丢失率', unit: '%', digits: 1, ruleNo: 'RL-NAV-041', appliesTo: '6 n mile 量程、近岸航行', threshold: { op: '<=', value: 2 }, gen: { base: 0.8, slope: 0.5, amp: 0.3 } },
      { key: 'antenna-rpm', label: '天线转速', unit: 'rpm', digits: 0, ruleNo: 'RL-NAV-043', appliesTo: '开机稳定后', threshold: { op: '>=', value: 24 }, gen: { base: 24.4, slope: -0.2, amp: 0.3 } }
    ],
    faultTitle: '雷达回波弱（近岸段）',
    repairTitle: '更换天线旋转关节',
    inspectTitle: '雷达检查：磁控管工作时间、波导'
  },
  {
    id: 'nav-ais',
    group: 'nav',
    name: 'AIS 自动识别系统',
    code: 'NAV-AIS-01',
    model: 'FT-8700',
    maker: '新诺航科',
    commissionedAt: '2019-06-18',
    metrics: [
      { key: 'position-dev', label: '定位偏差', unit: 'm', digits: 1, ruleNo: 'RL-NAV-045', appliesTo: '开阔水域、GNSS 正常', threshold: { op: '<=', value: 10 }, gen: { base: 4, slope: 3, amp: 1.4, anomalyAt: 44, anomalyDelta: 8 } },
      { key: 'msg-gap', label: '报文中断次数', unit: '次/月', digits: 0, ruleNo: 'RL-NAV-046', appliesTo: '连续航行', threshold: { op: '<=', value: 2 }, gen: { base: 1, slope: 1.2, amp: 0.4, anomalyAt: 50, anomalyDelta: 1.4 } }
    ],
    faultTitle: 'AIS 定位偏差大',
    repairTitle: '检查 GNSS 天线馈线与接头',
    inspectTitle: 'AIS 检查：MMSI 配置、静态信息'
  },
  {
    id: 'nav-ecdis',
    group: 'nav',
    name: '电子海图 ECDIS',
    code: 'NAV-ECD-01',
    model: 'JAN-7201',
    maker: 'JRC',
    commissionedAt: '2021-04-22',
    metrics: [
      { key: 'chart-age', label: '海图版本时效', unit: '天', digits: 0, ruleNo: 'RL-NAV-051', appliesTo: '最近一次更新后', threshold: { op: '<=', value: 30 }, gen: { base: 12, slope: 4, amp: 3 } },
      { key: 'pos-consist', label: '与 GPS 定位一致性', unit: 'm', digits: 0, ruleNo: 'RL-NAV-053', appliesTo: '航行状态', threshold: { op: '<=', value: 15 }, gen: { base: 7, slope: 1.2, amp: 1.6 } }
    ],
    faultTitle: 'ECDIS 海图更新许可临期',
    repairTitle: '导入 2026 年第 46 期改正通告',
    inspectTitle: 'ECDIS 检查：备用电源、报警设置'
  },
  {
    id: 'nav-depth',
    group: 'nav',
    name: '测深仪',
    code: 'NAV-DEP-01',
    model: 'HD-370',
    maker: '中海仪器',
    commissionedAt: '2019-06-18',
    metrics: [
      { key: 'depth-err', label: '测深误差', unit: 'm', digits: 2, ruleNo: 'RL-NAV-056', appliesTo: '水深 5~30 m', threshold: { op: '<=', value: 0.5 }, gen: { base: 0.18, slope: 0.12, amp: 0.05 } }
    ],
    faultTitle: '测深仪浅水段跳数',
    repairTitle: '更换换能器连接线',
    inspectTitle: '测深仪检查：换能器外观、吃水修正'
  },
  {
    id: 'aid-light',
    group: 'aid',
    name: '航行灯与信号灯',
    code: 'AID-LGT-01',
    model: 'CXH-3',
    maker: '海星船舶',
    commissionedAt: '2019-06-18',
    metrics: [
      { key: 'illuminance', label: '桅灯照度', unit: 'cd', digits: 0, ruleNo: 'RL-AID-061', appliesTo: '额定电压', threshold: { op: '>=', value: 15 }, gen: { base: 22, slope: -3, amp: 1.6 } },
      { key: 'alarm-delay', label: '失电告警响应', unit: 's', digits: 1, ruleNo: 'RL-AID-063', appliesTo: '模拟失电', threshold: { op: '<=', value: 5 }, gen: { base: 2.4, slope: 0.8, amp: 0.4 } }
    ],
    faultTitle: '左舷航行灯接触不良',
    repairTitle: '更换灯座与防水密封圈',
    inspectTitle: '航行灯检查：灯罩清洁、双套切换'
  },
  {
    id: 'aid-shape',
    group: 'aid',
    name: '号型与声响信号',
    code: 'AID-SHP-01',
    model: '—',
    maker: '—',
    commissionedAt: '2019-06-18',
    metrics: [
      { key: 'shape-pass', label: '号型检查合格率', unit: '%', digits: 0, ruleNo: 'RL-AID-066', appliesTo: '现场目视检查', threshold: { op: '>=', value: 100 }, gen: { base: 100, slope: 0, amp: 0 } },
      { key: 'shape-vis', label: '号型可见距离', unit: 'n mile', digits: 1, ruleNo: 'RL-AID-067', appliesTo: '能见度良好', threshold: { op: '>=', value: 3 }, gen: { base: 3.4, slope: 0.1, amp: 0.1 } }
    ],
    faultTitle: '号型球体褪色',
    repairTitle: '重新涂装号型',
    inspectTitle: '号型检查：尺寸、悬挂位置'
  },
  {
    id: 'hull-plate',
    group: 'hull',
    name: '船体外板',
    code: 'HUL-PLT-01',
    model: '—',
    maker: '中船黄埔',
    commissionedAt: '2019-06-18',
    metrics: [
      { key: 'plate-thick', label: '外板剩余板厚', unit: 'mm', digits: 1, ruleNo: 'RL-HUL-071', appliesTo: '测厚点 A1~A6', threshold: { op: '>=', value: 12 }, gen: { base: 13.4, slope: -1.6, amp: 0.4, sparse: true } }
    ],
    faultTitle: '外板局部锈蚀',
    repairTitle: '除锈补漆（坞修）',
    inspectTitle: '船体检查：外板、焊缝、锌块'
  },
  {
    id: 'hull-frame',
    group: 'hull',
    name: '主船体结构',
    code: 'HUL-FRM-01',
    model: '—',
    maker: '中船黄埔',
    commissionedAt: '2019-06-18',
    metrics: [
      { key: 'deform', label: '结构变形量', unit: 'mm', digits: 1, ruleNo: 'RL-HUL-074', appliesTo: '舱壁与强框架', threshold: { op: '<=', value: 8 }, gen: { base: 3.2, slope: 1.1, amp: 0.5, sparse: true } }
    ],
    faultTitle: '货舱舱壁轻微变形',
    repairTitle: '加强筋补强（坞修）',
    inspectTitle: '结构检查：舱壁、强框架、压载舱'
  },
  {
    id: 'hull-deck',
    group: 'hull',
    name: '甲板与舱口',
    code: 'HUL-DEK-01',
    model: '—',
    maker: '中船黄埔',
    commissionedAt: '2019-06-18',
    metrics: [
      { key: 'corrosion', label: '甲板腐蚀等级', unit: '级', digits: 1, ruleNo: 'RL-HUL-077', appliesTo: '全甲板目视', threshold: { op: '<=', value: 2 }, gen: { base: 1.3, slope: 0.5, amp: 0.2, sparse: true } }
    ],
    faultTitle: '主甲板排水口锈蚀',
    repairTitle: '更换排水口格栅',
    inspectTitle: '甲板检查：舱口盖、排水口、护栏'
  }
]

// ---------------- 船舶档案 ----------------

// grades: [等级, 分数]；missing: 证据不足设备及缺测说明；replacement: 评估期内更换设备
export const SHIPS = [
  {
    id: 's-measure',
    name: '示例测量船',
    vesselNo: '琼港航测 01',
    code: 'CL01',
    type: '测量船',
    unit: '海南省琼州海峡航道养护中心',
    builtAt: '2019-06-18',
    runningHours: 21860,
    isSample: true,
    grades: {
      'main-1': ['abnormal', 46],
      'main-2': ['normal', 81],
      'aux-1': ['normal', 86],
      'aux-2': ['normal', 84],
      'aux-3': ['normal', 88],
      'nav-radar': ['normal', 84],
      'nav-ais': ['watch', 68],
      'nav-ecdis': ['normal', 82],
      'nav-depth': ['normal', 80],
      'aid-light': ['normal', 85],
      'aid-shape': ['normal', 83]
    },
    replacement: {
      'nav-radar': {
        at: '2026-09-11',
        old: { name: '雷达（旧）', code: 'NAV-RAD-01', model: 'FURUNO FAR-2117', ownedFrom: '2019-06-18', ownedTo: '2026-09-10', grade: ['normal', 80] },
        new: { name: '雷达（新）', code: 'NAV-RAD-02', model: 'FURUNO FAR-2117', ownedFrom: '2026-09-11', ownedTo: null, grade: ['normal', 84] }
      }
    },
    missingDevices: {
      'hull-plate': { fields: ['外板测厚记录（A1~A6 测点）', '坞修报告'], period: '2026-08-21 ~ 2026-11-24', sources: ['船体检查台账：本年度无测厚记录', '坞修档案：2026-03 坞修报告未上传'] },
      'hull-frame': { fields: ['结构变形测量记录', '压载舱检查记录'], period: '2026-08-21 ~ 2026-11-24', sources: ['船体检查台账：无强框架测量记录', '现场检查：仅目视，无量化数据'] },
      'hull-deck': { fields: ['甲板腐蚀评级记录'], period: '2026-08-21 ~ 2026-11-24', sources: ['甲板检查表：缺 2026 年三季度记录'] }
    }
  },
  {
    id: 's-dongfang',
    name: '琼港航东方 501',
    vesselNo: '琼港航东方 501',
    code: 'DF501',
    type: '耙吸挖泥船',
    unit: '海南省琼州海峡航道养护中心',
    builtAt: '2021-08-16',
    runningHours: 12480,
    grades: {
      'main-1': ['excellent', 93],
      'main-2': ['normal', 88],
      'aux-1': ['excellent', 91],
      'aux-2': ['normal', 86],
      'aux-3': ['normal', 84],
      'nav-radar': ['excellent', 92],
      'nav-ais': ['normal', 88],
      'nav-ecdis': ['excellent', 90],
      'nav-depth': ['normal', 86],
      'aid-light': ['normal', 87],
      'aid-shape': ['normal', 90],
      'hull-plate': ['normal', 86],
      'hull-frame': ['normal', 88],
      'hull-deck': ['normal', 82]
    }
  },
  {
    id: 's-sanya',
    name: '琼港航三亚 501',
    vesselNo: '琼港航三亚 501',
    code: 'SY501',
    type: '绞吸挖泥船',
    unit: '海南省琼州海峡航道养护中心',
    builtAt: '2018-11-02',
    runningHours: 31240,
    grades: {
      'main-1': ['watch', 72],
      'main-2': ['watch', 70],
      'aux-1': ['normal', 80],
      'aux-2': ['normal', 82],
      'aux-3': ['normal', 79],
      'nav-radar': ['watch', 66],
      'nav-ais': ['normal', 78],
      'nav-ecdis': ['normal', 76],
      'nav-depth': ['normal', 80],
      'aid-light': ['normal', 81],
      'aid-shape': ['normal', 83],
      'hull-plate': ['watch', 69],
      'hull-frame': ['normal', 77],
      'hull-deck': ['watch', 64]
    },
    replacement: {
      'aux-2': {
        at: '2026-10-06',
        old: { name: '发电机组 2#（旧）', code: 'AE-02', model: 'CCFJ-200J', ownedFrom: '2018-11-02', ownedTo: '2026-10-05', grade: ['watch', 63] },
        new: { name: '发电机组 2#（新）', code: 'AE-02N', model: 'CCFJ-220J', ownedFrom: '2026-10-06', ownedTo: null, grade: ['normal', 82] }
      }
    }
  },
  {
    id: 's-lingao',
    name: '琼港航临高 501',
    vesselNo: '琼港航临高 501',
    code: 'LG501',
    type: '抓斗挖泥船',
    unit: '海南省琼州海峡航道养护中心',
    builtAt: '2017-05-20',
    runningHours: 36980,
    grades: {
      'main-1': ['normal', 76],
      'main-2': ['normal', 78],
      'aux-1': ['watch', 66],
      'aux-2': ['watch', 68],
      'aux-3': ['normal', 80],
      'nav-radar': ['normal', 81],
      'nav-ais': ['normal', 79],
      'nav-ecdis': ['normal', 80],
      'nav-depth': ['normal', 75],
      'aid-light': ['normal', 82],
      'aid-shape': ['normal', 81],
      'hull-plate': ['watch', 65],
      'hull-frame': ['normal', 78],
      'hull-deck': ['watch', 62]
    },
    failNext: '数据接入中断：机务监测网关 11-15 22:10 起离线，主机与辅机测点持续无数据（已 18 小时）。'
  },
  {
    id: 's-chengmai',
    name: '琼港航澄迈 501',
    vesselNo: '琼港航澄迈 501',
    code: 'CM501',
    type: '泥驳',
    unit: '海南省琼州海峡航道养护中心',
    builtAt: '2020-07-01',
    runningHours: 15620,
    grades: {
      'main-1': ['normal', 79],
      'main-2': ['normal', 77],
      'aux-1': ['normal', 82],
      'aux-2': ['normal', 80],
      'aux-3': ['normal', 83],
      'nav-radar': ['normal', 81],
      'nav-ais': ['normal', 80],
      'nav-ecdis': ['normal', 78],
      'nav-depth': ['missing', null],
      'aid-light': ['normal', 84],
      'aid-shape': ['normal', 85]
    },
    missingDevices: {
      'nav-depth': { fields: ['测深仪校准记录', '换能器检查记录'], period: '2026-08-21 ~ 2026-11-24', sources: ['导航设备台账：2026 年未校准', '现场检查：换能器线路待查'] },
      'hull-plate': { fields: ['外板测厚记录'], period: '2026-08-21 ~ 2026-11-24', sources: ['船体检查台账：无记录'] },
      'hull-frame': { fields: ['结构变形测量记录'], period: '2026-08-21 ~ 2026-11-24', sources: ['船体检查台账：无记录'] },
      'hull-deck': { fields: ['甲板腐蚀评级记录'], period: '2026-08-21 ~ 2026-11-24', sources: ['甲板检查表：无记录'] }
    }
  }
]

// ---------------- 指标序列（确定性生成） ----------------

const seriesCache = new Map()

function buildSeries(ship, deviceId, metric) {
  const shipId = ship.id
  const cacheKey = `${shipId}:${deviceId}:${metric.key}`
  if (seriesCache.has(cacheKey)) return seriesCache.get(cacheKey)
  const gen = metric.gen
  // 指标异常只在设备本身处于「关注」及以下等级时出现，
  // 避免出现「设备等级正常、证据表却超限」的自相矛盾。
  const baseGrade = (ship.grades[deviceId] || [])[0]
  const allowAnomaly = ['watch', 'abnormal', 'severe'].indexOf(baseGrade) >= 0
  const step = gen.sparse ? 30 : 6
  const span = 360
  const count = Math.floor(span / step) + 1
  const rnd = mulberry(hashStr(cacheKey))
  const points = []
  for (let i = 0; i < count; i += 1) {
    const t = addDays(CUTOFF_DATE, -span + i * step)
    let v = gen.base + (gen.slope || 0) * (i / (count - 1)) + Math.sin(i / 2.7) * (gen.amp || 0) * 0.55 + (rnd() - 0.5) * (gen.amp || 0) * 0.9
    if (allowAnomaly && gen.anomalyAt !== undefined && i >= gen.anomalyAt) {
      const ramp = Math.min(1, (i - gen.anomalyAt + 1) / 4)
      v += (gen.anomalyDelta || 0) * ramp
    }
    points.push({ t: fmtDate(t), v: round(v, gen.digits !== undefined ? gen.digits : 1) })
  }
  seriesCache.set(cacheKey, points)
  return points
}

// 阈值判定；数值型指标按 ops 比较，系列为空则数据不足
export function judgeMetric(metric, series) {
  if (!series || !series.length) return { key: 'missing', label: '数据不足' }
  const last = series[series.length - 1].v
  const th = metric.threshold
  const pass = th.op === '<=' ? last <= th.value : th.op === '>=' ? last >= th.value : true
  return pass ? { key: 'normal', label: '正常' } : { key: 'over', label: '超限' }
}

export function thresholdText(metric) {
  const op = metric.threshold.op === '<=' ? '≤' : '≥'
  return `${op} ${metric.threshold.value} ${metric.unit}`
}

// ---------------- 设备档案与记录 ----------------

const RECORD_PRESETS = {
  main: {
    working: [
      { at: '2026-11-22 08:10', text: '航行工况 · 负荷 76% · 转速 720 r/min · 冷却水进口 26℃' },
      { at: '2026-11-20 15:40', text: '疏浚工况 · 负荷 82% · 排温右舷偏高 · 滑油压力 0.26 MPa' },
      { at: '2026-11-18 09:05', text: '停泊工况 · 暖机 30 min · 各缸排温偏差 18℃' }
    ],
    inspections: [
      { at: '2026-11-16', title: '主机外部检查', by: '轮机部 · 周海', result: '右舷增压器隔热层局部破损，已记录' },
      { at: '2026-10-21', title: '故障后专项检查', by: '轮机部 · 周海', result: '空冷器积垢，清洗后排温下降 12℃' }
    ]
  },
  aux: {
    working: [
      { at: '2026-11-23 10:20', text: '备用工况 · 每周试机 30 min · 负荷 45%' },
      { at: '2026-11-19 07:50', text: '并网运行 · 负荷 68% · 频率 50.02 Hz' }
    ],
    inspections: [
      { at: '2026-11-17', title: '发电机组月检', by: '轮机部 · 陈磊', result: '绝缘电阻实测值偏低，已安排烘干' },
      { at: '2026-10-15', title: '冷却系统检查', by: '轮机部 · 陈磊', result: '换热器压差正常' }
    ]
  },
  nav: {
    working: [
      { at: '2026-11-23 06:30', text: '航行工况 · 6 n mile 量程 · 自动舵联动' },
      { at: '2026-11-22 18:15', text: '靠泊工况 · 近岸模式 · 干扰较多' }
    ],
    inspections: [
      { at: '2026-11-18', title: '导航设备航前检查', by: '甲板部 · 王涛', result: 'AIS 静态信息正确，定位偏差待复核' }
    ]
  },
  aid: {
    working: [
      { at: '2026-11-23 19:05', text: '夜航工况 · 航行灯全亮 · 失电告警自检正常' }
    ],
    inspections: [
      { at: '2026-11-18', title: '航行灯与号型检查', by: '甲板部 · 王涛', result: '左舷灯座接触不良，已处理' }
    ]
  },
  hull: {
    working: [
      { at: '2026-11-21 14:00', text: '压载状态 · 吃水 4.2 m · 无异常振动' }
    ],
    inspections: [
      { at: '2026-09-12', title: '船体年度检查', by: '船体组 · 李工', result: '外板局部锈蚀，测厚记录缺失' }
    ]
  }
}

function buildRecords(ship, template) {
  const preset = RECORD_PRESETS[template.group]
  const seedRnd = mulberry(hashStr(ship.id + template.id + 'records'))
  const faults = [
    {
      at: template.group === 'hull' ? '2026-09-12' : '2026-10-18',
      title: template.faultTitle,
      level: template.group === 'main' ? '重要' : '一般',
      remark: `${template.name} · ${template.code} · 已纳入本次评估证据`
    },
    {
      at: '2026-07-03',
      title: `${template.group === 'nav' ? '设备自检' : '运行巡检'}异常提醒`,
      level: '提示',
      remark: '复盘未复现，保留记录'
    }
  ]
  const repairs = [
    {
      at: template.group === 'hull' ? '2026-03-18' : '2026-10-20',
      title: template.repairTitle,
      by: template.group === 'main' ? '轮机部 · 周海' : template.group === 'hull' ? '坞修车间 · 外协' : '设备组 · 陈磊',
      remark: template.group === 'hull' ? '结合坞修实施，报告待补' : '完工验收合格，纳入设备履历'
    },
    {
      at: '2026-09-25',
      title: `${template.name}例行保养`,
      by: '设备组 · 陈磊',
      remark: `累计运行 ${Math.round(ship.runningHours * (0.82 + seedRnd() * 0.1)).toLocaleString('zh-CN')} h`
    }
  ]
  return {
    working: preset.working,
    faults,
    repairs,
    inspections: preset.inspections
  }
}

// ---------------- 评估快照 ----------------

// 分组权重：主机权重最高，船体结构缺测时该组不计入并按剩余权重归一
const GROUP_WEIGHT = { main: 0.35, aux: 0.15, nav: 0.25, aid: 0.1, hull: 0.15 }

const RISK_TEXT = {
  'main-1': {
    title: '1# 主机排气温度持续超限',
    evidence: '10-18 起右舷排气温度由 395℃ 升至 452℃，超过规则阈值 420℃；滑油压力同步降至 0.24 MPa。',
    advice: '结合 11 月坞修检查增压器、空冷器与喷油定时，复测后再评估。'
  },
  'main-2': {
    title: '2# 主机排温偏差偏大',
    evidence: '各缸排温偏差 18℃，尚在允许范围，但较上期扩大 6℃。',
    advice: '下次 500 h 保养时校验各缸负荷均匀性。'
  },
  'aux-1': {
    title: '1# 发电机组绝缘电阻下降',
    evidence: '绕组绝缘电阻由 8.0 MΩ 降至 0.9 MΩ，低于 1 MΩ 阈值。',
    advice: '完成绕组烘干并复测，复测合格前避免长期并网运行。'
  },
  'aux-2': {
    title: '2# 发电机组冷却水温偏高',
    evidence: '满负荷工况冷却水出口温度接近报警值，换热器压差上升。',
    advice: '清洗板式换热器，检查海水泵流量。'
  },
  'nav-ais': {
    title: 'AIS 定位偏差与报文中断超阈值',
    evidence: '近 30 天定位偏差峰值 15.2 m（阈值 10 m），报文中断 3 次/月（阈值 2 次/月）。',
    advice: '12 月首周安排 GNSS 天线馈线与接头检查，并核对 MMSI 静态信息。'
  },
  'nav-radar': {
    title: '雷达近岸段回波偏弱',
    evidence: '近岸 2 n mile 内目标丢失率 2.3%，略高于 2% 阈值。',
    advice: '检查天线旋转关节与波导，必要时更换磁控管。'
  },
  'hull-plate': {
    title: '外板测厚证据缺失',
    evidence: '评估期内无 A1~A6 测点测厚记录，无法判定板厚衰减。',
    advice: '安排水下检测或结合下次坞修补测，补齐后重算。'
  },
  'hull-deck': {
    title: '甲板腐蚀等级偏高',
    evidence: '最近一次目视评级 2.1 级，超过 2 级阈值。',
    advice: '安排甲板除锈补漆，更新腐蚀评级记录。'
  }
}

function riskFor(entry) {
  return RISK_TEXT[entry.deviceId] || {
    title: `${entry.name}状态低于阈值`,
    evidence: `本次评估得分 ${entry.score}，等级「${gradeMeta(entry.grade).label}」，建议结合设备档案复核。`,
    advice: '补充最近一次检修与现场检查记录后复评。'
  }
}

function shipAgeText(ship) {
  const years = (CUTOFF_DATE.getTime() - parseDate(ship.builtAt).getTime()) / (365.25 * 24 * 3600 * 1000)
  return `${years.toFixed(1)} 年`
}

function buildAging(ship, overall) {
  const list = [
    { item: '船龄', text: `${shipAgeText(ship)}（${ship.builtAt} 投用）`, basis: '船舶档案' },
    { item: '主机累计运行', text: `${ship.runningHours.toLocaleString('zh-CN')} h`, basis: '机务监测系统' },
    { item: '关键部件', text: overall && overall.score < 75 ? '主轴承间隙接近上限，空冷器效率下降' : '关键部件磨损在允许范围内', basis: '2026-10 检修记录 / 阈值趋势' }
  ]
  return list
}

function coverageOf(ship, entries) {
  const totalDevices = DEVICE_TEMPLATES.length
  const coveredDevices = entries.filter((e) => e.grade !== 'missing' && e.segmentKey !== 'old').length
  const totalMetrics = DEVICE_TEMPLATES.reduce((n, t) => n + t.metrics.length, 0)
  const missingMetrics = entries.reduce((n, e) => {
    if (e.segmentKey === 'old') return n
    if (e.grade === 'missing') {
      const tpl = DEVICE_TEMPLATES.find((t) => t.id === e.deviceId)
      return n + (tpl ? tpl.metrics.length : 0)
    }
    return n
  }, 0)
  return {
    devices: coveredDevices,
    totalDevices,
    metrics: totalMetrics - missingMetrics,
    totalMetrics,
    missingDevices: totalDevices - coveredDevices,
    missingMetrics
  }
}

function buildDeviceEntries(ship, variant) {
  const adjust = variant * 7
  const entries = []
  DEVICE_TEMPLATES.forEach((tpl) => {
    const rep = ship.replacement && ship.replacement[tpl.id]
    if (rep) {
      const pushSeg = (segKey, seg, base) => {
        if (!base) return
        const missing = base[0] === 'missing'
        const score = missing ? null : clamp(base[1] + adjust, 20, 99)
        entries.push({
          deviceId: tpl.id,
          segmentKey: segKey,
          name: seg.name,
          code: seg.code,
          group: tpl.group,
          grade: missing ? 'missing' : gradeOfScore(score).key,
          score: missing ? null : score,
          ownedFrom: seg.ownedFrom,
          ownedTo: seg.ownedTo
        })
      }
      pushSeg('old', rep.old, rep.old.grade)
      pushSeg('new', rep.new, rep.new.grade)
      return
    }
    const base = ship.grades[tpl.id]
    const miss = ship.missingDevices && ship.missingDevices[tpl.id]
    if (!base && !miss) return
    const missing = !base || base[0] === 'missing'
    const score = missing ? null : clamp(base[1] + adjust, 20, 99)
    entries.push({
      deviceId: tpl.id,
      segmentKey: '',
      name: tpl.name,
      code: tpl.code,
      group: tpl.group,
      grade: missing ? 'missing' : gradeOfScore(score).key,
      score: missing ? null : score,
      ownedFrom: tpl.commissionedAt,
      ownedTo: null
    })
  })
  return entries
}

function groupGradesOf(entries) {
  const map = {}
  GROUPS.forEach((g) => {
    const items = entries.filter((e) => e.group === g.key && e.segmentKey !== 'old')
    const scored = items.filter((e) => e.grade !== 'missing')
    if (!scored.length) {
      map[g.key] = { grade: 'missing', score: null, count: items.length }
      return
    }
    // 组内按短板原则取最低分设备等级；组得分取可用设备均值
    const worst = scored.reduce((a, b) => (a.score <= b.score ? a : b))
    const avg = Math.round(scored.reduce((n, e) => n + e.score, 0) / scored.length)
    map[g.key] = { grade: worst.grade, score: avg, count: items.length, worstName: worst.name }
  })
  return map
}

function overallOf(groupGrades) {
  let sum = 0
  let weight = 0
  Object.keys(groupGrades).forEach((key) => {
    const g = groupGrades[key]
    if (g.grade === 'missing' || g.score === null) return
    sum += g.score * (GROUP_WEIGHT[key] || 0)
    weight += GROUP_WEIGHT[key] || 0
  })
  if (!weight) return null
  const score = Math.round((sum / weight) * 10) / 10
  return { grade: gradeOfScore(score).key, score }
}

function buildMissing(ship) {
  const list = []
  Object.keys(ship.missingDevices || {}).forEach((deviceId) => {
    const tpl = DEVICE_TEMPLATES.find((t) => t.id === deviceId)
    const info = ship.missingDevices[deviceId]
    list.push({
      deviceId,
      group: tpl.group,
      name: tpl.name,
      fields: info.fields,
      period: info.period,
      sources: info.sources
    })
  })
  return list
}

function buildEval(ship, periodKey, opt) {
  const period = periodMeta(periodKey)
  const variant = opt.variant || 0
  const entries = buildDeviceEntries(ship, variant)
  const groupGrades = groupGradesOf(entries)
  let overall = overallOf(groupGrades)
  // 关键证据不足时不形成综合结论：整体给「证据不足」，不拿已覆盖部分硬凑分数
  if ((opt.status || 'confirmed') === 'insufficient') {
    overall = { grade: 'missing', score: null, partial: true }
  }
  const missing = buildMissing(ship)
  const risks = entries
    .filter((e) => e.segmentKey !== 'old' && e.score !== null && e.score < 75)
    .sort((a, b) => a.score - b.score)
    .map((e, i) => ({ id: `${opt.id}-risk-${i}`, deviceId: e.deviceId, segmentKey: e.segmentKey, name: e.name, grade: e.grade, ...riskFor(e) }))
  const advice = risks.map((r) => `${r.name}：${r.advice}`)
  if (missing.length) {
    advice.push(`船体结构：补齐 ${missing.map((m) => m.name).join('、')} 的检查/测量记录后重新计算，当前按「证据不足」处理。`)
  }
  const coverage = coverageOf(ship, entries)
  const at = opt.at || nowStamp()
  const evalObj = {
    id: opt.id,
    evalNo: opt.evalNo,
    shipId: ship.id,
    shipName: ship.name,
    vesselNo: ship.vesselNo,
    type: ship.type,
    unit: ship.unit,
    periodKey,
    periodLabel: period.label,
    start: fmtDate(addDays(parseDate(at.split(' ')[0]), -period.days)),
    end: CUTOFF,
    ruleVersion: RULE_VERSION,
    status: opt.status || 'confirmed',
    at,
    evalUser: opt.evalUser || '林昭',
    confirmedAt: opt.confirmedAt || null,
    confirmUser: opt.confirmUser || null,
    versionNo: opt.versionNo || 1,
    overall,
    groupGrades,
    deviceGrades: entries,
    coverage,
    risks,
    missing,
    advice,
    aging: buildAging(ship, overall),
    timeline: opt.timeline || [],
    supersededBy: opt.supersededBy || null,
    failReason: opt.failReason || null,
    returnReason: opt.returnReason || null,
    returnedBy: opt.returnedBy || null,
    returnedAt: opt.returnedAt || null,
    createdMs: opt.createdMs || null,
    pendingOutcome: opt.pendingOutcome || 'pending'
  }
  if (opt.status === 'confirmed') {
    evalObj.confirmedAt = opt.confirmedAt || at
    evalObj.confirmUser = opt.confirmUser || '陈国栋'
  }
  if (!evalObj.timeline.length) {
    evalObj.timeline = defaultTimeline(evalObj)
  }
  return evalObj
}

function defaultTimeline(evalObj) {
  const list = [
    { at: evalObj.at, text: `发起技术状态评估 · ${evalObj.periodLabel} · ${evalObj.ruleVersion}` },
    { at: evalObj.at, text: `汇总 ${evalObj.coverage.devices}/${evalObj.coverage.totalDevices} 台设备、${evalObj.coverage.metrics}/${evalObj.coverage.totalMetrics} 项指标证据` }
  ]
  if (evalObj.status === 'pending') list.push({ at: evalObj.at, text: '计算完成，提交复核' })
  if (evalObj.status === 'confirmed' || evalObj.status === 'superseded') {
    list.push({ at: evalObj.confirmedAt || evalObj.at, text: `复核确认 · ${evalObj.confirmUser || '陈国栋'} · 报告归档` })
  }
  if (evalObj.status === 'returned') list.push({ at: evalObj.returnedAt || evalObj.at, text: `复核退回补充 · ${evalObj.returnReason || ''}` })
  if (evalObj.status === 'failed') list.push({ at: evalObj.at, text: `计算失败：${evalObj.failReason || '数据未接入'}` })
  if (evalObj.status === 'insufficient') list.push({ at: evalObj.at, text: '计算完成，关键证据不足，未形成综合结论' })
  return list
}

// ---------------- 种子评估 ----------------

const SEED_EVALS = {
  's-measure': [
    { periodKey: '3m', at: '2026-11-15 09:20', status: 'confirmed', confirmAt: '2026-11-15 16:40', evalUser: '林昭', confirmUser: '陈国栋', variant: 0 },
    { periodKey: '3m', at: '2026-08-12 10:05', status: 'superseded', confirmAt: '2026-08-12 15:20', evalUser: '林昭', confirmUser: '陈国栋', variant: 2 },
    { periodKey: '6m', at: '2026-05-13 09:40', status: 'superseded', confirmAt: '2026-05-13 17:10', evalUser: '周海', confirmUser: '陈国栋', variant: 3 },
    { periodKey: 'year', at: '2026-02-10 14:10', status: 'superseded', confirmAt: '2026-02-11 09:30', evalUser: '周海', confirmUser: '陈国栋', variant: 4 }
  ],
  's-dongfang': [
    { periodKey: '3m', at: '2026-11-10 08:50', status: 'confirmed', confirmAt: '2026-11-10 14:20', evalUser: '林昭', confirmUser: '陈国栋', variant: 0 },
    { periodKey: '3m', at: '2026-08-09 09:10', status: 'superseded', confirmAt: '2026-08-09 16:00', evalUser: '林昭', confirmUser: '陈国栋', variant: 1 }
  ],
  's-sanya': [
    { periodKey: '3m', at: '2026-11-20 10:40', status: 'pending', evalUser: '周海', variant: 0 },
    { periodKey: '3m', at: '2026-08-18 08:30', status: 'superseded', confirmAt: '2026-08-18 15:50', evalUser: '周海', confirmUser: '陈国栋', variant: 1 },
    { periodKey: '6m', at: '2026-05-19 09:00', status: 'superseded', confirmAt: '2026-05-19 16:30', evalUser: '周海', confirmUser: '陈国栋', variant: 2 }
  ],
  's-lingao': [
    { periodKey: '3m', at: '2026-11-16 09:05', status: 'failed', evalUser: '林昭', variant: 0, failReason: '数据接入中断：机务监测网关 11-15 22:10 起离线，主机与辅机测点持续无数据（已 18 小时）。' },
    { periodKey: '3m', at: '2026-08-14 10:15', status: 'superseded', confirmAt: '2026-08-14 16:10', evalUser: '林昭', confirmUser: '陈国栋', variant: 1 }
  ],
  's-chengmai': [
    { periodKey: '3m', at: '2026-11-18 11:30', status: 'insufficient', evalUser: '周海', variant: 0, failReason: '船体结构与测深仪缺少有效证据，仅形成设备级结论。' }
  ]
}

function seedState() {
  const ships = {}
  SHIPS.forEach((ship) => {
    const seeds = SEED_EVALS[ship.id] || []
    const total = seeds.length
    const evals = seeds.map((s, i) => {
      const atDate = s.at.slice(0, 10).replace(/-/g, '')
      const status = s.status === 'superseded' && i === 0 ? 'confirmed' : s.status
      return buildEval(ship, s.periodKey, {
        id: `EV-${ship.code}-${atDate}`,
        evalNo: `TSE-${ship.code}-${atDate}`,
        status,
        at: s.at,
        evalUser: s.evalUser,
        confirmUser: s.confirmUser,
        confirmedAt: s.confirmAt,
        variant: s.variant,
        versionNo: total - i,
        failReason: s.failReason || null,
        pendingOutcome: ship.failNext ? 'failed' : 'pending'
      })
    })
    // 历史版本互相关联：较新的一版替代上一版，单独留档可查
    for (let i = evals.length - 1; i >= 1; i -= 1) {
      const older = evals[i]
      if (['failed', 'pending', 'insufficient', 'computing'].indexOf(older.status) >= 0) continue
      older.status = 'superseded'
      if (!older.supersededBy) older.supersededBy = evals[i - 1].id
    }
    ships[ship.id] = { evals }
  })
  return { v: STORE_VER, at: nowText(), ships }
}

// ---------------- 状态读写 ----------------

const state = { data: null, loaded: false }

function load() {
  if (state.loaded) return state.data
  let data = null
  try {
    const raw = localStorage.getItem(STORE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (parsed && parsed.v === STORE_VER && parsed.ships) data = parsed
    }
  } catch (e) {
    data = null
  }
  state.data = data || seedState()
  state.loaded = true
  if (!data) persist()
  resolveStaleComputing()
  return state.data
}

function persist() {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(state.data))
  } catch (e) {
    // 演示环境忽略存储失败
  }
}

function resolveStaleComputing() {
  Object.keys(state.data.ships).forEach((shipId) => {
    state.data.ships[shipId].evals.forEach((ev) => {
      if (ev.status !== 'computing') return
      if (!ev.createdMs || Date.now() - ev.createdMs > 60000) {
        ev.status = ev.pendingOutcome === 'failed' ? 'failed' : ev.pendingOutcome === 'insufficient' ? 'insufficient' : 'pending'
        ev.at = nowStamp()
        ev.timeline = defaultTimeline({ ...ev, at: ev.at })
        persist()
      }
    })
  })
}

// 视图每 400 ms 调用一次，到时间后把「计算中」落成四种结果之一
export function tickComputing() {
  const data = load()
  let changed = false
  Object.keys(data.ships).forEach((shipId) => {
    data.ships[shipId].evals.forEach((ev) => {
      if (ev.status !== 'computing') return
      if (ev.createdMs && Date.now() - ev.createdMs < 2600) return
      ev.status = ev.pendingOutcome === 'failed' ? 'failed' : ev.pendingOutcome === 'insufficient' ? 'insufficient' : 'pending'
      ev.at = nowStamp()
      ev.timeline = defaultTimeline({ ...ev, at: ev.at })
      changed = true
    })
  })
  if (changed) persist()
}

// ---------------- 对外查询 ----------------

export function listShips() {
  return SHIPS.map((s) => ({ id: s.id, name: s.name, vesselNo: s.vesselNo, type: s.type, unit: s.unit, isSample: !!s.isSample }))
}

export function getShip(id) {
  return SHIPS.find((s) => s.id === id) || SHIPS[0]
}

export function listEvals(shipId) {
  const data = load()
  const list = (data.ships[shipId] && data.ships[shipId].evals) || []
  // 同一分钟内可能连续生成多份评估：时间戳相同时按版本号倒序，保证「最新」稳定
  return list.slice().sort((a, b) => {
    if (a.at !== b.at) return a.at < b.at ? 1 : -1
    return (b.versionNo || 0) - (a.versionNo || 0)
  })
}

export function getEval(evalId) {
  const data = load()
  for (const shipId of Object.keys(data.ships)) {
    const hit = data.ships[shipId].evals.find((e) => e.id === evalId)
    if (hit) return hit
  }
  return null
}

export function latestEval(shipId) {
  return listEvals(shipId)[0] || null
}

export function latestConfirmed(shipId) {
  return listEvals(shipId).find((e) => e.status === 'confirmed') || null
}

// 设备树：当前查看评估下各设备的等级（更换设备按归属段返回）
export function deviceTree(shipId, evalObj) {
  const ship = getShip(shipId)
  const entries = (evalObj && evalObj.deviceGrades) || buildDeviceEntries(ship, 0)
  return GROUPS.map((g) => {
    const nodes = DEVICE_TEMPLATES.filter((t) => t.group === g.key).map((tpl) => {
      const segments = entries.filter((e) => e.deviceId === tpl.id)
      const current = segments.find((e) => e.segmentKey !== 'old') || segments[0] || null
      return {
        id: tpl.id,
        group: tpl.group,
        name: tpl.name,
        code: tpl.code,
        model: tpl.model,
        maker: tpl.maker,
        commissionedAt: tpl.commissionedAt,
        replaced: !!(ship.replacement && ship.replacement[tpl.id]),
        grade: current ? current.grade : 'missing',
        score: current ? current.score : null,
        segments: segments.map((s) => ({ ...s }))
      }
    })
    const groupResult = (evalObj && evalObj.groupGrades && evalObj.groupGrades[g.key]) || null
    return { ...g, grade: groupResult ? groupResult.grade : 'missing', gradeScore: groupResult ? groupResult.score : null, devices: nodes }
  })
}

export function deviceDetail(shipId, deviceId) {
  const ship = getShip(shipId)
  const tpl = DEVICE_TEMPLATES.find((t) => t.id === deviceId)
  if (!tpl) return null
  const rep = ship.replacement && ship.replacement[deviceId]
  const metrics = tpl.metrics.map((m) => {
    const series = buildSeries(ship, deviceId, m)
    return { ...m, series, thresholdText: thresholdText(m), judgement: judgeMetric(m, series) }
  })
  const missing = (ship.missingDevices && ship.missingDevices[deviceId]) || null
  const segments = rep
    ? [
        { key: 'old', ...rep.old, at: rep.old.ownedTo },
        { key: 'new', ...rep.new, at: rep.new.ownedFrom }
      ]
    : []
  return {
    id: tpl.id,
    name: tpl.name,
    code: (rep && rep.new.code) || tpl.code,
    group: tpl.group,
    model: (rep && rep.new.model) || tpl.model,
    maker: tpl.maker,
    commissionedAt: rep ? rep.new.ownedFrom : tpl.commissionedAt,
    ownedFrom: rep ? rep.new.ownedFrom : tpl.commissionedAt,
    ownedTo: null,
    replaced: !!rep,
    replacementAt: rep ? rep.at : null,
    segments,
    metrics,
    missing,
    records: buildRecords(ship, tpl)
  }
}

// 证据表：每个指标一行；更换设备时新旧归属段分别出行
export function evidenceRows(shipId, deviceId) {
  const detail = deviceDetail(shipId, deviceId)
  if (!detail) return []
  const ship = getShip(shipId)
  const rep = ship.replacement && ship.replacement[deviceId]
  const rows = []
  const pushRows = (segmentKey, segmentLabel) => {
    detail.metrics.forEach((m) => {
      const last = m.series.length ? m.series[m.series.length - 1] : null
      // 旧设备只保留更换日之前的点
      const usable = rep && segmentKey === 'old' ? m.series.filter((p) => p.t <= rep.old.ownedTo).slice(-12) : m.series
      const lastUsable = rep && segmentKey === 'old' ? (usable.length ? usable[usable.length - 1] : null) : last
      // 证据不足的设备：即使台账里有单点值，也不做阈值判定，避免「等级证据不足、证据表却超限」
      const judgement = detail.missing
        ? { key: 'missing', label: '证据不足' }
        : m.series.length && lastUsable
          ? judgeMetric(m, [lastUsable])
          : { key: 'missing', label: '数据不足' }
      const cond = m.group === 'main' || m.group === 'aux' ? '负荷 75%' : m.group === 'hull' ? '压载 / 检查' : '航行'
      const sourceMap = { main: '机务监测系统', aux: '机务监测系统', nav: '航行数据平台', aid: '现场检查', hull: '船体检查台账' }
      rows.push({
        id: `${deviceId}-${segmentKey}-${m.key}`,
        deviceId,
        segmentKey,
        segmentLabel,
        metricKey: m.key,
        metricLabel: m.label,
        unit: m.unit,
        value: lastUsable ? lastUsable.v : null,
        actualText: lastUsable ? `${lastUsable.v} ${m.unit}` : '—',
        cond,
        collectedAt: lastUsable ? `${lastUsable.t} 08:00` : '—',
        source: sourceMap[m.group] || '设备台账',
        ruleNo: m.ruleNo,
        ruleVersion: RULE_VERSION,
        appliesTo: m.appliesTo,
        thresholdText: m.thresholdText,
        judgement,
        remark: detail.missing
          ? '缺少测点级记录，仅列示台账值，不参与判定与计分'
          : judgement.key === 'over'
            ? '连续 3 点超限，已复核'
            : judgement.key === 'missing'
              ? '无有效记录'
              : '阈值内'
      })
    })
  }
  if (rep) {
    pushRows('old', rep.old.name)
    pushRows('new', rep.new.name)
  } else {
    pushRows('', '')
  }
  return rows
}

// 当前查看评估中某设备（段）的结果
export function evalDeviceResult(evalObj, deviceId, segmentKey) {
  if (!evalObj) return null
  const seg = segmentKey === undefined ? null : segmentKey
  const hit = evalObj.deviceGrades.find((e) => e.deviceId === deviceId && (seg === null ? e.segmentKey !== 'old' : e.segmentKey === seg))
  return hit || null
}

// ---------------- 评估动作 ----------------

function nextVersion(shipId) {
  const list = listEvals(shipId)
  return list.reduce((n, e) => Math.max(n, e.versionNo || 0), 0) + 1
}

function pushEval(shipId, evalObj) {
  const data = load()
  if (!data.ships[shipId]) data.ships[shipId] = { evals: [] }
  data.ships[shipId].evals.unshift(evalObj)
  persist()
  return evalObj
}

export function createEval({ shipId, periodKey, profession, user, forceOutcome }) {
  const ship = getShip(shipId)
  const stamp = nowText()
  const dateNo = stamp.slice(0, 10).replace(/-/g, '')
  const id = `EV-${ship.code}-${Date.now()}`
  const evalObj = buildEval(ship, periodKey, {
    id,
    evalNo: `TSE-${ship.code}-${dateNo}`,
    status: 'computing',
    at: stamp,
    evalUser: (user && user.name) || '林昭',
    variant: 0,
    versionNo: nextVersion(shipId),
    createdMs: Date.now(),
    pendingOutcome: forceOutcome || (ship.failNext ? 'failed' : ship.id === 's-chengmai' ? 'insufficient' : 'pending')
  })
  evalObj.profession = profession || 'all'
  evalObj.timeline = [
    { at: stamp, text: `发起技术状态评估 · ${periodMeta(periodKey).label} · ${RULE_VERSION}` },
    { at: stamp, text: '计算中：汇总设备运行、检修与检查记录，校验阈值版本与适用工况' }
  ]
  return pushEval(shipId, evalObj)
}

export function retryEval(evalId, user) {
  const ev = getEval(evalId)
  if (!ev) return null
  // 重试视为数据接入已恢复：本次重算直接出待复核结果
  return createEval({ shipId: ev.shipId, periodKey: ev.periodKey, profession: ev.profession || 'all', user, forceOutcome: 'pending' })
}

export function confirmEval(evalId, user) {
  const data = load()
  const ev = getEval(evalId)
  if (!ev) return null
  const stamp = nowText()
  ev.status = 'confirmed'
  ev.confirmUser = (user && user.name) || '陈国栋'
  ev.confirmedAt = stamp
  ev.timeline = defaultTimeline(ev)
  // 同一船舶上一份已确认报告转为「已替代」，单独留档
  Object.keys(data.ships).forEach((shipId) => {
    data.ships[shipId].evals.forEach((other) => {
      if (other.id !== ev.id && other.shipId === ev.shipId && other.status === 'confirmed') {
        other.status = 'superseded'
        other.supersededBy = ev.id
      }
    })
  })
  persist()
  return ev
}

export function returnEval(evalId, reason, user) {
  const ev = getEval(evalId)
  if (!ev) return null
  ev.status = 'returned'
  ev.returnReason = reason
  ev.returnedBy = (user && user.name) || '陈国栋'
  ev.returnedAt = nowText()
  ev.timeline = defaultTimeline(ev)
  persist()
  return ev
}

export function recomputeReturned(evalId, user) {
  const ev = getEval(evalId)
  if (!ev) return null
  return createEval({ shipId: ev.shipId, periodKey: ev.periodKey, profession: ev.profession || 'all', user })
}

export function submitEvidenceReview(evalId, row, user) {
  const ev = getEval(evalId)
  if (!ev) return null
  ev.timeline = [
    ...(ev.timeline || []),
    { at: nowText(), text: `提交指标证据复核：${row.metricLabel} ${row.actualText} · 来源 ${row.source} · ${(user && user.name) || '林昭'}` }
  ]
  persist()
  return ev
}

export function missingDevicesOf(shipId) {
  return buildMissing(getShip(shipId))
}

// ---------------- 用户与权限 ----------------

export function currentUser() {
  try {
    const raw = localStorage.getItem('yh_user')
    if (raw) {
      const u = JSON.parse(raw)
      return {
        id: u.id,
        account: u.username || u.account,
        name: u.realName || u.name || u.username,
        deptName: u.deptName
      }
    }
  } catch (e) {
    // ignore
  }
  return { id: 1, account: 'admin', name: '中心管理员', deptName: '航道养护中心' }
}

export function permissions() {
  const u = currentUser()
  const full = u.account === 'admin' || u.name === '中心管理员'
  return { evaluate: full, review: full, view: true }
}

export function resetMock() {
  state.loaded = false
  state.data = null
  try {
    localStorage.removeItem(STORE_KEY)
  } catch (e) {
    // ignore
  }
  load()
}

// 便于页面展示规则依据
export function ruleCatalog() {
  return DEVICE_TEMPLATES.map((t) => ({
    deviceId: t.id,
    name: t.name,
    group: t.group,
    metricCount: t.metrics.length,
    metrics: t.metrics.map((m) => ({
      key: m.key,
      label: m.label,
      unit: m.unit,
      ruleNo: m.ruleNo,
      version: RULE_VERSION,
      appliesTo: m.appliesTo,
      thresholdText: thresholdText(m)
    }))
  }))
}

export { DEVICE_TEMPLATES }
export { nowText as currentStamp }
