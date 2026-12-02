// 5.2.1.8.8 巡查问题库建设：问题条目详情、现场必填要素、典型案例照片、变更记录与同步结果
// 主表（STANDARD_ROWS：PRB-* 问题条目与 IS-* 判定标准）、分类树 CATEGORY_TREE、事件单与成果
// 统一从 patrol-common.js 引用；本文件只补「每个判定标准各自的定义、判定要点、处置建议」这类本页私有明细。
import { dayOffset } from './patrol-common.js'

// 现场必填要素候选（维护抽屉与新增/编辑表单共用）
export const REQUIRED_FIELD_OPTIONS = [
  '测点坐标',
  '实测水深',
  '水深基准',
  '浅点范围',
  '航标编号',
  '参数实测值',
  '发现点坐标',
  '碍航物类型',
  '占用宽度',
  '断面编号',
  '里程桩号',
  '现场照片',
  '临时标志设置情况',
  '异常现象',
  '发现时间'
]

// 左侧分类树的说明文案：点分类时提示该类判定的取证重点
export const CATEGORY_NOTES = {
  浅点: '以实测水深与维护水深比对；判定前先确认测深仪检定有效期与水深基准。',
  碍航物: '含沉船沉物、违规养殖与网具；需同时登记发现点坐标与临时标志设置情况。',
  航标异常: '灯质、灯器、标体、位置四类；夜间观测与 RTK 实测是等级判定依据。',
  设施损坏: '码头、护岸、标体等结构性与外观性损坏；结构损坏须附外观检查结论。'
}

// 问题对象类型 → 可关联的成果类型（从成果反查时按航段 + 对象类型匹配）
export const OBJECT_ACH_TYPES = {
  断面: ['section', 'depth', 'terrain'],
  航标: ['beacon'],
  设施: ['photo'],
  碍航物: ['photo', 'aerial'],
  航段: ['aerial', 'photo', 'section']
}

// 键为判定标准编号（STANDARD_ROWS[].id），与问题编码 PRB-* 一一对应
export const PROBLEM_DETAILS = {
  'IS-2026-001': {
    definition: '航道内实测水深低于本航段维护水深，或床面高程高于设计值，形成影响船舶安全通航的水深条件异常。',
    template: '在{航段}{里程}处实测最浅水深{实测水深} m，低于维护水深{维护水深} m，浅点范围约{浅点范围}㎡，较上期回淤{回淤厚度} m。',
    requiredFields: ['测点坐标', '实测水深', '水深基准', '浅点范围', '现场照片'],
    levelBasis: '最浅水深低于维护水深 0.5 m 以内记一般；0.5–1.0 m 记较重；超过 1.0 m 或位于主航道中心线 50 m 内记严重。',
    keyPoints: [
      '以本航次实测水深为准，测深仪须在检定有效期内',
      '浅点范围需闭合，边界点不少于 6 个',
      '连续两期回淤厚度递增时按高一级判定'
    ],
    measures: '发布航行通告；安排扫浅或疏浚；加密该浅点带测次至每周一次，复测达到维护水深后解除。',
    segIds: ['SG-XH-01', 'SG-XY-02'],
    photos: [
      { label: '浅点最浅处测深记录', note: '测深仪截图，含坐标与时间' },
      { label: '浅点范围示意', note: '电子航道图叠加浅点边界' },
      { label: '现场水面照片', note: '待外业补拍', missing: true }
    ],
    history: [
      { version: 'V3', at: dayOffset(-120, 10, 0), field: '等级依据', oldVal: '低于 1.2 m 记严重', newVal: '低于 1.0 m 记严重', reason: '与《航道养护技术规范》2026 版阈值对齐', by: '业务管理员 陈曦' },
      { version: 'V2', at: dayOffset(-260, 15, 30), field: '现场必填要素', oldVal: '测点坐标、实测水深', newVal: '增加水深基准、浅点范围', reason: '补正记录缺少基准导致判定争议', by: '业务负责人 王海' }
    ],
    evidenceAchIds: ['AC-20261201-001'],
    sync: { at: dayOffset(0, 6, 30), clients: 6, result: '已同步', note: '6 台终端拉取 V3，其中 1 台弱网延迟' }
  },
  'IS-2026-002': {
    definition: '航道及港池水域内存在沉船、沉物、渔网渔具、养殖设施等妨碍船舶正常通航的物体。',
    template: '在{航段}{里程}处发现{碍航物类型}，占用航道宽度约{占用宽度} m，距航道中心线{距离} m，已设置{临时标志设置情况}。',
    requiredFields: ['发现点坐标', '碍航物类型', '占用宽度', '现场照片', '临时标志设置情况'],
    levelBasis: '占用通航宽度不足 10% 记一般；10%–30% 记较重；超过 30% 或位于口门、转向点记严重。',
    keyPoints: [
      '碍航物位置以发现点坐标为准，需与电子航道图套合',
      '养殖设施需注明权属与养殖证情况',
      '夜间发现的需补拍灯光警示照片'
    ],
    measures: '立即发布航行通告并设置临时助航标志；联系权属单位限期清除；清除前每日巡查确认位置未漂移。',
    segIds: ['SG-MC-01'],
    photos: [
      { label: '碍航物全景', note: '含航道边缘参照物' },
      { label: '临时标志设置', note: '灯浮或旗标近景' },
      { label: '碍航物位置套合', note: '电子航道图截图', missing: true }
    ],
    history: [
      { version: 'V2', at: dayOffset(-200, 9, 20), field: '等级依据', oldVal: '占用 20% 以上记严重', newVal: '占用 30% 以上或位于口门记严重', reason: '口门段船舶操纵受限，单独加严', by: '业务负责人 王海' }
    ],
    evidenceAchIds: ['AC-20261128-005'],
    sync: { at: dayOffset(-3, 17, 0), clients: 4, result: '已同步', note: '澄迈站 4 台终端已更新 V2' }
  },
  'IS-2026-003': {
    definition: '航标灯质、灯器、标体、位置等与公布技术状况不符，影响船舶识别与定位的异常。',
    template: '{航标名称}（{航标编号}）于{发现时间}发现{异常现象}，实测{参数实测值}，与公布参数{偏差}。',
    requiredFields: ['航标编号', '异常现象', '现场照片', '发现时间', '参数实测值'],
    levelBasis: '灯质、标体轻微异常记一般；灯器熄灭或位置偏移 10–30 m 记较重；偏移超过 30 m 或漂失记严重。',
    keyPoints: [
      '灯质判定以夜间观测或灯器检测记录为依据',
      '位置偏移以 RTK 实测坐标与公布坐标比对',
      '同一航标 30 日内重复异常需升级并核查维护单位'
    ],
    measures: '通知航标维护单位 24 h 内到场；临时设置替代标志；修复后夜间复测灯质并回填检测记录。',
    segIds: [],
    photos: [
      { label: '航标灯质夜间照片', note: '含时间水印' },
      { label: '标体外观', note: '编号可辨' },
      { label: '位置实测截图', note: 'RTK 坐标比对', missing: true }
    ],
    history: [
      { version: 'V4', at: dayOffset(-60, 11, 0), field: '判定要点', oldVal: '位置偏移 15 m 记较重', newVal: '位置偏移 10–30 m 记较重', reason: '与航标维护标准统一偏移阈值', by: '业务管理员 陈曦' },
      { version: 'V3', at: dayOffset(-180, 9, 40), field: '现场必填要素', oldVal: '航标编号、现场照片', newVal: '增加参数实测值、发现时间', reason: '灯质争议需时间与参数佐证', by: '业务负责人 王海' }
    ],
    evidenceAchIds: ['AC-20261201-002'],
    sync: { at: dayOffset(0, 7, 10), clients: 6, result: '已同步', note: '海口辖区 6 台终端全部拉取成功' }
  },
  'IS-2026-004': {
    definition: '航标实际位置与公布位置偏差超过允许值，或锚链断裂、标体漂失，导致船舶按标航行存在触浅、搁浅风险。',
    template: '{航标名称}实测坐标与公布坐标偏差{偏移距离} m，偏移方向{方向}，锚链{锚链状态}。',
    requiredFields: ['航标编号', '参数实测值', '现场照片', '发现时间'],
    levelBasis: '偏移 10–30 m 记较重；超过 30 m、漂失或移位后进入浅点区记严重。',
    keyPoints: [
      '以 RTK 实测坐标为唯一判定依据，不用目测距离',
      '移位后须核对新位置是否落入浅点或碍航区',
      '漂失的需同时登记末次目视时间'
    ],
    measures: '立即发布航标异动通告；48 h 内复位并夜间复测灯质；复位后更新航道图航标图层。',
    segIds: ['SG-YP-01'],
    photos: [
      { label: '移位前后位置对比', note: '航道图叠加截图' },
      { label: '锚链与标体近景', note: '判断断裂或缠绕' },
      { label: '夜间灯质', note: '待复位后补拍', missing: true }
    ],
    history: [
      { version: 'V1', at: dayOffset(-150, 10, 0), field: '状态', oldVal: '—', newVal: '首次发布', reason: '洋浦航道段航标维护职责移交后新建', by: '业务管理员 陈曦' }
    ],
    evidenceAchIds: [],
    sync: { at: dayOffset(-2, 9, 0), clients: 3, result: '部分同步', note: '洋浦 1 台终端离线，恢复后自动拉取' }
  },
  'IS-2026-005': {
    definition: '码头、护岸、系靠泊设施出现裂缝、沉降、护岸坍塌等结构性损伤，影响靠泊与通航安全。',
    template: '{设施名称}（{里程桩号}）发现{损坏部位}{损坏现象}，长度约{长度} m，宽度约{宽度} m，已{临时防护措施}。',
    requiredFields: ['发现点坐标', '现场照片', '里程桩号'],
    levelBasis: '表面裂缝、涂装剥落记一般；结构裂缝或护岸局部坍塌记较重；影响靠泊安全或护岸整体失稳记严重。',
    keyPoints: [
      '结构裂缝需量测宽度并附外观检查结论',
      '护岸坍塌需注明是否侵入航道边界',
      '同一部位 90 日内重复登记需升级并核查维修记录'
    ],
    measures: '设置警示与临时围挡；通知设施权属单位 72 h 内提交维修方案；维修期间调整靠泊计划。',
    segIds: ['SG-MC-01'],
    photos: [
      { label: '损坏部位全景', note: '含里程桩号参照' },
      { label: '裂缝宽度量测', note: '带刻度尺近景' },
      { label: '临时防护措施', note: '围挡或警示标志' }
    ],
    history: [
      { version: 'V2', at: dayOffset(-90, 14, 20), field: '等级依据', oldVal: '护岸坍塌即记严重', newVal: '护岸整体失稳才记严重', reason: '避免与局部坍塌重复升级', by: '业务负责人 王海' }
    ],
    evidenceAchIds: [],
    sync: { at: dayOffset(-1, 8, 30), clients: 4, result: '已同步', note: '澄迈站 4 台终端已拉取 V2' }
  },
  'IS-2026-006': {
    definition: '岸标标体涂装起皮、剥落、褪色，导致标体颜色与公布涂装方案不符、识别距离下降。',
    template: '{航标名称}标体{朝向}面涂装剥落，面积约{面积}㎡，占该面{占比}，颜色{是否可辨}。',
    requiredFields: ['航标编号', '现场照片', '发现时间'],
    levelBasis: '剥落面积小于单面 10% 记一般；10%–30% 记较重；超过 30% 或颜色不可辨记严重。',
    keyPoints: [
      '按单面面积占比判定，需注明朝向',
      '颜色不可辨时按高一级处理',
      '补漆后 7 日内复拍同一角度照片'
    ],
    measures: '列入年度航标维护计划；颜色不可辨的 15 日内补漆；补漆后复拍归档。',
    segIds: ['SG-BH-01'],
    photos: [
      { label: '标体剥落近景', note: '含标体编号' },
      { label: '整体识别距离', note: '晴天日间 500 m 视角' },
      { label: '补漆后对比', note: '待维护后补拍', missing: true }
    ],
    history: [
      { version: 'V1', at: dayOffset(-40, 10, 30), field: '状态', oldVal: '—', newVal: '首次发布', reason: '临高博厚航道段岸标普查后新建', by: '业务管理员 陈曦' }
    ],
    evidenceAchIds: [],
    sync: { at: dayOffset(-1, 16, 0), clients: 2, result: '已同步', note: '临高站 2 台终端已更新' }
  },
  'IS-2026-007': {
    definition: '禁航区、施工水域内出现船舶航迹、锚泊痕迹或作业痕迹，存在违规进入或未按规定绕行情形。',
    template: '在{航段}{里程}禁航区发现{痕迹类型}，范围约{范围}㎡，形成于{时间}内，已{处置措施}。',
    requiredFields: ['发现点坐标', '现场照片', '发现时间'],
    levelBasis: '单次航迹且未停留记一般；多次往返或存在锚泊痕迹记较重；与施工船舶发生避让事件记严重。',
    keyPoints: [
      '航迹需与 AIS 轨迹比对确认船名',
      '锚泊痕迹需量测范围并判断停留时长',
      '夜间痕迹以灯光或视频佐证'
    ],
    measures: '调取 AIS 轨迹核实船舶；向海事部门通报；在禁航区边界增设警示标志。',
    segIds: [],
    photos: [
      { label: '航迹或锚泊痕迹', note: '航拍俯视图' },
      { label: '禁航区边界标志', note: '含位置参照' },
      { label: 'AIS 轨迹比对', note: '待调取后补充', missing: true }
    ],
    history: [
      { version: 'V1', at: dayOffset(-10, 11, 0), field: '状态', oldVal: '—', newVal: '草稿创建', reason: '现场发现未命中标准，先登记再补建条目', by: '业务负责人 王海' }
    ],
    evidenceAchIds: [],
    sync: null
  },
  'IS-2026-008': {
    definition: '航段床面回淤厚度超过设计回淤允许值，导致维护水深不足或疏浚周期缩短。',
    template: '{航段}{里程}断面实测回淤厚度{回淤厚度} m，超过设计允许值{设计值} m，影响长度约{长度} m。',
    requiredFields: ['断面编号', '实测水深', '水深基准', '浅点范围'],
    levelBasis: '超设计值 0–0.3 m 记一般；0.3–0.6 m 记较重；超过 0.6 m 或影响长度超过 500 m 记严重。',
    keyPoints: [
      '回淤厚度按同一断面两期测次比对，基准须一致',
      '影响长度以连续超值断面计',
      '与疏浚合同工程量比对，异常时启动复核'
    ],
    measures: '纳入下一期疏浚计划；加密断面测次至每月一次；疏浚后复测并更新回淤预测模型。',
    segIds: ['SG-YP-01'],
    photos: [
      { label: '断面回淤对比', note: '两期断面套合图' },
      { label: '床面取样', note: '含取样点坐标' },
      { label: '疏浚后复测', note: '待疏浚后补拍', missing: true }
    ],
    history: [
      { version: 'V1', at: dayOffset(-300, 9, 0), field: '状态', oldVal: '—', newVal: '首次发布', reason: '洋浦航道段回淤专项分析后新建', by: '业务管理员 陈曦' },
      { version: 'V1', at: dayOffset(-30, 10, 0), field: '状态', oldVal: '已发布', newVal: '已停用', reason: '回淤判定并入 PRB-001，本条停止对新事件生效', by: '业务管理员 陈曦' }
    ],
    evidenceAchIds: ['AC-20261127-001'],
    sync: { at: dayOffset(-30, 10, 5), clients: 5, result: '已同步', note: '停用指令已下发，历史引用不回写' }
  },
  'IS-2026-009': {
    definition: '航标灯质、灯器或闪光周期与公布资料不一致，夜间识别困难；外海备用规则用于主规则未覆盖时的临时判定。',
    template: '在{航段}{里程}处观测到{航标名称}灯质为{实测灯质}，与公布{公布灯质}不一致，持续{持续时间} min。',
    requiredFields: ['航标名称', '实测灯质', '观测时间', '现场照片'],
    levelBasis: '单次观测异常记一般；连续两夜异常或位于口门记较重；导致船舶误航记严重。',
    keyPoints: ['夜间观测不少于 10 min', '需与航标动态通报比对'],
    measures: '通知航标维护单位 24 h 内到场；临时设置替代标志；复核后更新航标动态通报。',
    segIds: [],
    photos: [{ label: '夜间灯质照片', note: '含时间水印' }],
    history: [{ version: 'V1', at: dayOffset(-45, 9, 0), field: '发布', oldVal: '—', newVal: '已发布', reason: '外海备用规则先行发布，待与 PRB-003 合并', by: '业务管理员 陈曦' }],
    evidenceAchIds: [],
    sync: { at: dayOffset(-45, 9, 10), clients: 6, result: '部分同步', note: '1 台终端离线，恢复后补拉' }
  }
}

// 历史事件命中快照：事件保存命中时的规则版本与责任单位，发布后不回写（交互规则 3）
export const REF_SNAPSHOTS = {
  'EV-20261201-01': { stdId: 'IS-2026-001', version: 'V2', unitId: 'U-HK', measures: '发布航行通告；安排扫浅；加密该浅点带测次至每周一次。', at: dayOffset(-118, 10, 0), note: '命中当时 V2，V3 发布后不回写' },
  'EV-20261201-02': { stdId: 'IS-2026-003', version: 'V3', unitId: 'U-HK', measures: '通知航标维护单位 24 h 内到场；临时设置替代标志。', at: dayOffset(-58, 9, 0), note: '灯质判定夜间观测记录' },
  'EV-20261130-03': { stdId: 'IS-2026-006', version: 'V0', unitId: 'U-HK', measures: '列入年度维护计划，15 日内补漆并复拍归档。', at: dayOffset(-38, 10, 0), note: '条目当时未发布，按同类临时措施处置' },
  'EV-20261128-01': { stdId: 'IS-2026-002', version: 'V1', unitId: 'U-CM', measures: '立即发布航行通告并设置临时助航标志；联系权属单位限期清除。', at: dayOffset(-198, 9, 0), note: '占用航道宽度 18%' },
  'EV-20261127-02': { stdId: 'IS-2026-008', version: 'V1', unitId: 'U-DZ', measures: '纳入下一期疏浚计划；加密断面测次至每月一次。', at: dayOffset(-298, 9, 0), note: '条目 2026-11 已停用，历史事件保留命中版本' },
  'EV-20261124-01': { stdId: null, version: '', unitId: '', measures: '', at: dayOffset(-7, 10, 20), note: '未命中标准，按未登记问题先处置，核实后补建条目' },
  'EV-20261122-02': { stdId: 'IS-2026-003', version: 'V2', unitId: 'U-CM', measures: '夜间复测灯质并回填检测记录；临时设置替代标志。', at: dayOffset(-178, 9, 0), note: '澄迈站执行' },
  'EV-20261120-01': { stdId: 'IS-2026-005', version: 'V1', unitId: 'U-DZ', measures: '设置警示与临时围挡；通知权属单位 72 h 内提交维修方案。', at: dayOffset(-88, 14, 0), note: '结构裂缝宽度 8 mm' }
}

// 移动端同步结果（管理端可查看逐终端拉取结果）
export function syncClientsOf(id, version) {
  const list = [
    { name: '海口航道站 · 外业终端 01', at: dayOffset(0, 6, 32), result: '成功', note: '' },
    { name: '海口航道站 · 外业终端 02', at: dayOffset(0, 6, 34), result: '成功', note: '' },
    { name: '澄迈航道站 · 外业终端 01', at: dayOffset(0, 6, 41), result: '成功', note: '' },
    { name: '儋州航道站 · 外业终端 01', at: dayOffset(0, 7, 5), result: '成功', note: '' },
    { name: '临高航道站 · 外业终端 01', at: dayOffset(0, 7, 12), result: '成功', note: '' },
    { name: '新港航道站 · 外业终端 01', at: dayOffset(0, 7, 20), result: '成功', note: '' }
  ]
  if (id === 'IS-2026-004') list[3] = { ...list[3], at: null, result: '离线待补拉', note: '终端关机，恢复联网后自动拉取' }
  if (id === 'IS-2026-001') list[2] = { ...list[2], result: '成功（弱网延迟）', note: '回传延迟 42 min，已补拉完整版本' }
  if (!version) return list
  return list.map((c) => ({ ...c, version }))
}

