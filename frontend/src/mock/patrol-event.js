// 5.2.1.8.4 巡查异常发现自动关联处置流程 —— 本页私有明细
// 跨页登记簿（EVENT_ROWS / TASK_ROWS / STANDARD_ROWS 等）在 patrol-common.js；
// 这里只补本页才用的派单规则、现场证据、流转时间线、处置与复核记录，编号与 common 严格一致。
import { dayOffset, SEGMENTS } from './patrol-common.js'

// 承办岗位（责任单位内部班组）
export const POST_OPTIONS = [
  { value: '航标维护班', label: '航标维护班' },
  { value: '航道疏浚班', label: '航道疏浚班' },
  { value: '设施维修班', label: '设施维修班' },
  { value: '测量班', label: '测量班' },
  { value: '安全环保班', label: '安全环保班' }
]

// 复核退回可指定的缺项（退回必须至少选择一项，不写自由文本）
export const REVIEW_GAPS = [
  '处置前后对照照片不全',
  '实际措施与问题描述不对应',
  '完成时间早于发现时间',
  '缺少第三方见证或签认',
  '证据未标注采集时间'
]

// 派单规则：按「适用航段 + 问题分类 + 等级」匹配责任单位与承办岗位
// version 是规则版本；bySeg = 按航段维护责任单位动态取值；miles 有值时按已划定里程段判定
export const ASSIGN_RULES = [
  {
    id: 'RULE-PATROL-01', name: '航标类问题辖区派单', version: 'V4',
    categories: ['航标异常'], levels: ['minor', 'serious'],
    segIds: ['SG-XH-01', 'SG-XY-02', 'SG-MC-01'],
    miles: ['K1+200', 'K0+900', 'K3+200', 'K0+300'],
    unitId: 'U-HK', bySeg: false, post: '航标维护班',
    basis: '有效标准 PRB-003 / PRB-004 + 海口辖区 + 等级不高于较重',
    effectFrom: dayOffset(-60, 0, 0), status: 'published', by: '王海', updatedAt: dayOffset(-60, 9, 30)
  },
  {
    id: 'RULE-PATROL-02', name: '设施与碍航物按航段责任派单', version: 'V4',
    categories: ['设施损坏', '碍航物'], levels: ['minor', 'serious', 'severe'],
    segIds: ['SG-XH-01', 'SG-XY-02', 'SG-MC-01', 'SG-BH-01', 'SG-YP-01'],
    miles: null, unitId: '', bySeg: true, post: '设施维修班',
    basis: '有效标准 PRB-002 / PRB-005 / PRB-006 + 航段维护责任单位',
    effectFrom: dayOffset(-90, 0, 0), status: 'published', by: '王海', updatedAt: dayOffset(-90, 10, 0)
  },
  {
    id: 'RULE-PATROL-03', name: '浅点按实测水深与里程段派单', version: 'V4',
    categories: ['浅点'], levels: ['minor', 'serious', 'severe'],
    segIds: ['SG-XH-01', 'SG-XY-02', 'SG-MC-01', 'SG-BH-01', 'SG-YP-01'],
    miles: ['K5+000', 'K2+800', 'K3+200', 'K1+800', 'K6+300'],
    unitId: '', bySeg: true, post: '航道疏浚班',
    basis: '有效标准 PRB-001 / PRB-008 + 实测水深低于维护水深 + 已划定里程段',
    effectFrom: dayOffset(-120, 0, 0), status: 'published', by: '周敏', updatedAt: dayOffset(-120, 14, 0)
  },
  {
    id: 'RULE-PATROL-04', name: '航标移位严重级专项派单', version: 'V2',
    categories: ['航标异常'], levels: ['severe'], segIds: ['SG-YP-01'],
    miles: null, unitId: 'U-DZ', bySeg: false, post: '安全环保班',
    basis: '有效标准 PRB-004 + 儋州洋浦航道段 + 严重等级',
    effectFrom: dayOffset(-30, 0, 0), status: 'published', by: '周敏', updatedAt: dayOffset(-30, 9, 0)
  },
  {
    id: 'RULE-PATROL-05', name: '岸标涂装剥落临高段专项', version: 'V1',
    categories: ['设施损坏'], levels: ['minor'], segIds: ['SG-BH-01'],
    miles: null, unitId: 'U-LG', bySeg: false, post: '设施维修班',
    basis: '有效标准 PRB-006 + 临高博厚航道段 + 一般等级（尚未发布）',
    effectFrom: dayOffset(-8, 0, 0), status: 'draft', by: '黄海', updatedAt: dayOffset(-8, 11, 0)
  }
]

// 匹配计算：仅已发布规则参与；带 miles 的规则只在已划定里程段内命中，
// 因此「规则覆盖该航段但里程未划入」会返回 0 条，这正是未匹配事件的人工分派原因。
export function ruleCandidates(ev) {
  const seg = SEGMENTS.find((s) => s.id === ev.segId)
  return ASSIGN_RULES.filter((r) => {
    if (r.status !== 'published') return false
    if (r.categories.indexOf(ev.category) < 0) return false
    if (r.levels.indexOf(ev.level) < 0) return false
    if (r.segIds.indexOf(ev.segId) < 0) return false
    if (r.miles && r.miles.indexOf(ev.mile) < 0) return false
    return true
  }).map((r) => ({ ...r, unitId: r.bySeg && seg ? seg.unitId : r.unitId }))
}

// 时间线条目；done = 已完成的节点（未完成节点在时间线上显示为空心点）
const T = (step, at, by, note, done = true) => ({ step, at, by, note, done })

// 事件明细：坐标用于发现点地图，evidence 的采集/接收时间成对登记
export const EVENT_DETAILS = {
  'EV-20261201-01': {
    coords: [20.0307, 110.2841], post: '', acceptedAt: null,
    desc: '秀英航道 K4+600 处实测最浅水深 8.9 m，低于该段维护水深 9.8 m；浅点带长约 180 m，较上月测次向东扩展约 40 m。',
    basis: '命中问题标准 PRB-001「航道浅点（水深不足）」V3：实测水深低于维护水深 0.9 m，判为较重。',
    standardCode: 'PRB-001',
    evidence: [
      { name: 'K4+600 浅点带照片 1', collectAt: dayOffset(0, 9, 12), receiveAt: dayOffset(0, 9, 20), note: '含标尺，读尺 8.9 m' },
      { name: 'K4+600 浅点带照片 2', collectAt: dayOffset(0, 9, 13), receiveAt: dayOffset(0, 9, 20), note: '带方位，向东延伸' },
      { name: '断面测深原始文件', collectAt: dayOffset(0, 9, 15), receiveAt: dayOffset(0, 9, 21), note: 'S7K 原始记录 18 MB' }
    ],
    timeline: [
      T('问题上报', dayOffset(0, 9, 18), '林岸 · 外业巡查人员', '现场确认浅点，随记录 TK-20261201-01 上报，附照片 2 张'),
      T('平台接收', dayOffset(0, 9, 21), '巡查平台', '接收上报编号 RP-20261201-0001，生成事件单并锁定证据'),
      T('自动匹配', dayOffset(0, 9, 22), '派单引擎', '规则 RULE-PATROL-03 V4 未命中：K4+600 里程段未划分维护责任单位，转人工分派', false)
    ],
    disposal: null, review: null, close: null, dispatchLog: []
  },
  'EV-20261201-02': {
    coords: [20.0210, 110.2706], post: '航标维护班', acceptedAt: null,
    desc: '秀英港 1 号灯浮灯质闪烁异常，实测周期约 6 s（设计 4 s），标体完好、位置未见漂移。',
    basis: '命中问题标准 PRB-003「航标灯质异常」V4：灯质周期偏差超过 ±20%，判为一般。',
    standardCode: 'PRB-003',
    evidence: [
      { name: '1 号灯浮夜间灯质视频', collectAt: dayOffset(0, 9, 58), receiveAt: dayOffset(0, 10, 4), note: '连续 3 个周期，约 18 s' },
      { name: '灯浮标体与编号照片', collectAt: dayOffset(0, 10, 0), receiveAt: dayOffset(0, 10, 4), note: '编号可辨，无移位' }
    ],
    timeline: [
      T('问题上报', dayOffset(0, 10, 2), '林岸 · 外业巡查人员', '夜间灯质异常，随记录 TK-20261201-01 上报'),
      T('平台接收', dayOffset(0, 10, 5), '巡查平台', '接收上报编号 RP-20261201-0002，生成事件单'),
      T('自动匹配', dayOffset(0, 10, 6), '派单引擎', '命中 RULE-PATROL-01 V4 → 海口航道站；承办岗位尚未登记'),
      T('待人工派单', dayOffset(0, 10, 6), '派单复核岗', '规则命中但承办岗位空缺，需指定岗位并提交指派', false)
    ],
    disposal: null, review: null, close: null, dispatchLog: []
  },
  'EV-20261130-03': {
    coords: [20.0452, 110.3058], post: '设施维修班', acceptedAt: null,
    desc: '新港航道 K0+900 左缘标灯支架被撞变形，标灯仍正常发光，基础螺栓松动 2 处。',
    basis: '命中问题标准 PRB-005「码头设施结构损坏」V2 支架类条款：结构变形但未失效，判为一般。',
    standardCode: 'PRB-005',
    evidence: [
      { name: '支架变形照片（正面）', collectAt: dayOffset(-1, 11, 8), receiveAt: dayOffset(-1, 11, 14), note: '含撞击擦痕' },
      { name: '螺栓松动照片（近景）', collectAt: dayOffset(-1, 11, 9), receiveAt: dayOffset(-1, 11, 14), note: '2 处松动，垫片缺失' }
    ],
    timeline: [
      T('问题上报', dayOffset(-1, 11, 12), '陈曦 · 外业负责人', '随记录 TK-20261130-02 上报设施损坏'),
      T('平台接收', dayOffset(-1, 11, 15), '巡查平台', '接收上报编号 RP-20261130-0007，生成事件单'),
      T('自动派单', dayOffset(-1, 11, 16), '派单引擎', '命中 RULE-PATROL-02 V4 → 海口航道站 · 设施维修班；接收结果：已推送'),
      T('承办接收', dayOffset(-1, 11, 16), '海口航道站', '等待海口航道站接收并安排维修', false)
    ],
    disposal: null, review: null, close: null, dispatchLog: []
  },
  'EV-20261128-01': {
    coords: [19.9510, 110.1395], post: '航道疏浚班', acceptedAt: dayOffset(-3, 11, 20),
    desc: '马村港池口门 K1+500 发现沉没渔网与竹架，占航道宽度约 25 m，夜间通航风险高。',
    basis: '命中问题标准 PRB-002「航道内碍航物」V2：碍航物占道且影响夜间通航，判为较重。',
    standardCode: 'PRB-002',
    evidence: [
      { name: '碍航物全景照片', collectAt: dayOffset(-3, 10, 38), receiveAt: dayOffset(-3, 10, 43), note: '含航标参照物' },
      { name: '碍航物近景照片', collectAt: dayOffset(-3, 10, 39), receiveAt: dayOffset(-3, 10, 43), note: '渔网与竹架缠绕' },
      { name: '现场视频（通航视距）', collectAt: dayOffset(-3, 10, 40), receiveAt: dayOffset(-3, 10, 44), note: '约 45 s' }
    ],
    timeline: [
      T('问题上报', dayOffset(-3, 10, 40), '何川 · 外业巡查人员', '随记录 TK-20261128-02 上报碍航物'),
      T('平台接收', dayOffset(-3, 10, 44), '巡查平台', '接收上报编号 RP-20261128-0011，生成事件单'),
      T('自动派单', dayOffset(-3, 10, 45), '派单引擎', '命中 RULE-PATROL-02 V3 → 澄迈航道站 · 航道疏浚班'),
      T('承办接收', dayOffset(-3, 11, 20), '澄迈航道站', '接收并签收办理要求：48 小时内清障'),
      T('现场处置', dayOffset(-2, 8, 30), '澄迈航道站 · 航道疏浚班', '清障船已进场，正在打捞，预计次日完成', false)
    ],
    disposal: null, review: null, close: null, dispatchLog: []
  },
  'EV-20261127-02': {
    coords: [19.7208, 109.2030], post: '测量班', acceptedAt: dayOffset(-4, 10, 40),
    desc: '洋浦航道 K5+000 断面实测最浅 12.1 m，低于维护水深 13.5 m；回淤厚度较上期增加 0.6 m。',
    basis: '命中问题标准 PRB-008「回淤厚度超设计值」V1：回淤超设计值 0.4 m 以上，判为严重。',
    standardCode: 'PRB-008',
    evidence: [
      { name: 'K5+000 断面测深成果', collectAt: dayOffset(-4, 9, 50), receiveAt: dayOffset(-4, 10, 12), note: '质量状态：不通过（缺测次）' },
      { name: '回淤对比截图', collectAt: dayOffset(-4, 9, 55), receiveAt: dayOffset(-4, 10, 12), note: '与上月同期对比' }
    ],
    timeline: [
      T('问题上报', dayOffset(-4, 9, 55), '周洋 · 外业负责人', '随记录 TK-20261127-03 上报浅点'),
      T('平台接收', dayOffset(-4, 10, 2), '巡查平台', '接收上报编号 RP-20261127-0004，生成事件单'),
      T('自动派单', dayOffset(-4, 10, 3), '派单引擎', '命中 RULE-PATROL-03 V3 → 儋州航道站 · 测量班'),
      T('承办接收', dayOffset(-4, 10, 40), '儋州航道站', '接收；办理要求：3 日内完成复测与清淤方案'),
      T('超期升级', dayOffset(-1, 18, 10), '处置督办', '办理期限 11-30 18:00 已过，升级提醒至儋州航道站负责人', true),
      T('现场处置', dayOffset(-1, 8, 30), '儋州航道站 · 测量班', '复测完成，清淤方案待审批', false)
    ],
    disposal: null, review: null, close: null,
    dispatchLog: [
      { fromUnitId: 'U-HK', toUnitId: 'U-DZ', at: dayOffset(-6, 9, 0), reason: '原单位无清障与复测设备，按辖区改派儋州站', by: '王海' }
    ]
  },
  'EV-20261124-01': {
    coords: [20.0538, 110.3181], post: '航道疏浚班', acceptedAt: dayOffset(-6, 9, 30),
    desc: '新港航道 K2+800 断面出现浅点，实测最浅 8.1 m，低于维护水深 8.6 m，范围约 60 m×25 m。',
    basis: '命中问题标准 PRB-001「航道浅点（水深不足）」V3：低于维护水深 0.5 m，判为一般。',
    standardCode: 'PRB-001',
    evidence: [
      { name: '浅点范围测深图', collectAt: dayOffset(-7, 10, 18), receiveAt: dayOffset(-7, 10, 25), note: '覆盖 K2+750～K2+860' },
      { name: '现场照片（含标尺）', collectAt: dayOffset(-7, 10, 20), receiveAt: dayOffset(-7, 10, 26), note: '读尺 8.1 m' }
    ],
    timeline: [
      T('问题上报', dayOffset(-7, 10, 20), '陈曦 · 外业负责人', '随记录 TK-20261124-02 上报浅点'),
      T('平台接收', dayOffset(-7, 10, 26), '巡查平台', '接收上报编号 RP-20261124-0009，生成事件单'),
      T('自动派单', dayOffset(-7, 10, 27), '派单引擎', '命中 RULE-PATROL-03 V3 → 海口航道站 · 航道疏浚班'),
      T('承办接收', dayOffset(-6, 9, 30), '海口航道站', '接收；办理要求：5 日内完成清挖并复测'),
      T('处置反馈', dayOffset(-3, 16, 25), '海口航道站 · 航道疏浚班', '提交实际措施、完成时间与处置前后对照证据'),
      T('待复核', dayOffset(-3, 16, 25), '派单复核岗', '等待复核现场证据与处置结果', false)
    ],
    disposal: {
      measures: '组织抓斗船清挖浅点 1 200 m³，复测最浅水深 8.8 m（维护水深 8.6 m），范围缩至 0。',
      doneAt: dayOffset(-3, 16, 20), result: 'cleared', by: '海口航道站 · 航道疏浚班',
      beforeAfter: '处置前 3 张 / 处置后 3 张（含复测断面图）'
    },
    review: null, close: null, dispatchLog: []
  },
  'EV-20261122-02': {
    coords: [19.9588, 110.1490], post: '航标维护班', acceptedAt: dayOffset(-9, 12, 10),
    desc: '马村航道 3 号灯浮灯器故障，夜间不亮；标体与锚系正常，位置无明显漂移。',
    basis: '命中问题标准 PRB-003「航标灯质异常」V3：灯器失效不发光，判为一般。',
    standardCode: 'PRB-003',
    evidence: [
      { name: '灯浮夜间不亮照片', collectAt: dayOffset(-9, 11, 28), receiveAt: dayOffset(-9, 11, 34), note: '同帧含相邻灯浮' },
      { name: '灯器铭牌照片', collectAt: dayOffset(-9, 11, 30), receiveAt: dayOffset(-9, 11, 34), note: '型号与出厂编号' },
      { name: '处置后灯质视频', collectAt: dayOffset(-8, 15, 42), receiveAt: dayOffset(-8, 15, 48), note: '周期 4 s 正常' }
    ],
    timeline: [
      T('问题上报', dayOffset(-9, 11, 30), '何川 · 外业巡查人员', '随记录 TK-20261122-01 上报航标异常'),
      T('平台接收', dayOffset(-9, 11, 34), '巡查平台', '接收上报编号 RP-20261122-0005，生成事件单'),
      T('自动派单', dayOffset(-9, 11, 35), '派单引擎', '命中 RULE-PATROL-01 V3 → 澄迈航道站 · 航标维护班'),
      T('承办接收', dayOffset(-9, 12, 10), '澄迈航道站', '接收并安排灯器更换'),
      T('处置反馈', dayOffset(-8, 15, 45), '澄迈航道站 · 航标维护班', '更换灯器与太阳能板，提交处置前后证据'),
      T('复核通过', dayOffset(-7, 9, 20), '王海 · 派单复核岗', '灯质复核正常，证据齐备'),
      T('销号', dayOffset(-7, 9, 25), '王海 · 派单复核岗', '结论：处置结果与现场证据一致，同意销号；已回写现场记录问题卡片')
    ],
    disposal: {
      measures: '更换 3 号灯浮灯器与太阳能板，复核灯质 4 s 正常，锚系加装防转销。',
      doneAt: dayOffset(-8, 15, 40), result: 'cleared', by: '澄迈航道站 · 航标维护班',
      beforeAfter: '处置前 2 张 / 处置后 2 张（含灯质视频）'
    },
    review: { reviewer: '王海 · 派单复核岗', at: dayOffset(-7, 9, 20), conclusion: '灯质复核正常，证据齐备', gaps: [] },
    close: { by: '王海 · 派单复核岗', at: dayOffset(-7, 9, 25), conclusion: '处置结果与现场证据一致，同意销号' },
    dispatchLog: []
  },
  'EV-20261120-01': {
    coords: [19.7265, 109.2095], post: '设施维修班', acceptedAt: dayOffset(-11, 9, 40),
    desc: '洋浦航道 K6+300 护岸护栏被撞断 12 m，反光标识缺失 6 处，岸坡局部冲刷。',
    basis: '命中问题标准 PRB-005「码头设施结构损坏」V2：结构损坏影响通行安全，判为较重。',
    standardCode: 'PRB-005',
    evidence: [
      { name: '护栏断裂全景', collectAt: dayOffset(-11, 8, 46), receiveAt: dayOffset(-11, 8, 52), note: '含里程桩' },
      { name: '反光标识缺失近景', collectAt: dayOffset(-11, 8, 47), receiveAt: dayOffset(-11, 8, 52), note: '6 处缺失' },
      { name: '处置后恢复照片', collectAt: dayOffset(-9, 17, 5), receiveAt: dayOffset(-9, 17, 12), note: '护栏与标识复位' }
    ],
    timeline: [
      T('问题上报', dayOffset(-11, 8, 50), '周洋 · 外业负责人', '随记录 TK-20261120-02 上报设施损坏'),
      T('平台接收', dayOffset(-11, 8, 55), '巡查平台', '接收上报编号 RP-20261120-0002，生成事件单'),
      T('自动派单', dayOffset(-11, 8, 56), '派单引擎', '命中 RULE-PATROL-02 V3 → 儋州航道站 · 设施维修班'),
      T('承办接收', dayOffset(-11, 9, 40), '儋州航道站', '接收；办理要求：3 日内修复并回传照片'),
      T('处置反馈', dayOffset(-9, 17, 10), '儋州航道站 · 设施维修班', '修复护栏 12 m、补装反光标识 6 处、回填冲刷坑'),
      T('复核通过', dayOffset(-8, 10, 5), '王海 · 派单复核岗', '对照处置前后照片，缺项已补齐'),
      T('销号', dayOffset(-8, 10, 10), '王海 · 派单复核岗', '结论：现场恢复符合要求，同意销号')
    ],
    disposal: {
      measures: '修复护岸护栏 12 m，补装反光标识 6 处，回填冲刷坑并夯实。',
      doneAt: dayOffset(-9, 17, 0), result: 'cleared', by: '儋州航道站 · 设施维修班',
      beforeAfter: '处置前 4 张 / 处置后 4 张'
    },
    review: { reviewer: '王海 · 派单复核岗', at: dayOffset(-8, 10, 5), conclusion: '对照照片，损坏部位已修复，标识齐全', gaps: [] },
    close: { by: '王海 · 派单复核岗', at: dayOffset(-8, 10, 10), conclusion: '现场恢复符合要求，同意销号' },
    dispatchLog: []
  }
}
