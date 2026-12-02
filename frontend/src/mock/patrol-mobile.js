// 需求来源：5.2.1.9《航道智能巡查移动端 - 页面设计规格说明》（v1.0）
// 为何先用本地数据：移动端 App/H5 的任务收件箱、离线资料包、本地持久队列与同步回执都还没接入
// 真实任务系统与端侧存储，这里按规格把「任务 / 轨迹 / 事件 / 设施 / 路线 / 气象窗口 / 消息 / 队列」
// 的示例数据与状态机放在本地，页面只从这里取数据与判定函数，接入接口时整文件替换即可。
// 所有时间、编号、责任单位均为按规格构造的示例数据，不代表真实业务台账。

export const M_SAMPLE = '示例数据（按 5.2.1.9 规格构造）'

export const M_ROLES = [
  { value: 'field', label: '外业巡查人员' },
  { value: 'lead', label: '外业负责人' },
  { value: 'admin', label: '港航管理局' }
]

export const M_NET = { online: false, pending: 6, lastSync: '2026-12-02 10:05' }

export const M_TASK_TABS = [
  { key: 'pending', label: '待签收', count: 2 },
  { key: 'doing', label: '进行中', count: 1 },
  { key: 'feedback', label: '待反馈', count: 1 },
  { key: 'done', label: '已完成', count: 5 }
]

export const M_TASKS = [
  {
    id: 'RW-20261202-003', name: '琼州海峡东口航道日常巡查', state: 'pending',
    seg: 'K8+000 ~ K12+000 东口航段', time: '12-02 09:00 ~ 12:00', owner: '陈海涛',
    plan: 'PI-20261201-002', routeVersion: 'v2（2026-12-01 18:00 生效）',
    sync: '已同步', items: 5, device: '无人机 A', files: 2, changed: true,
    change: {
      version: 'v2', effective: '2026-12-01 18:00',
      oldTime: '12-02 09:00 ~ 11:30', newTime: '12-02 09:00 ~ 12:00',
      oldRoute: '东口航段 · 计划路线 v1', newRoute: '东口航段 · 计划路线 v2（K9+500 绕浅点）',
      itemDelta: '+1（新增 3# 灯浮复核项）'
    }
  },
  {
    id: 'RW-20261202-004', name: '琼州海峡西口航标复核', state: 'pending',
    seg: 'K4+000 ~ K7+000 西口航段', time: '12-02 14:00 ~ 16:30', owner: '陈海涛',
    plan: 'PI-20261201-002', routeVersion: 'v1', sync: '已同步', items: 4, device: '巡查艇 海巡 112', files: 1
  },
  {
    id: 'RW-20261202-001', name: '东口航道浅点专项复查', state: 'doing',
    seg: 'K9+000 ~ K9+500 浅点段', time: '12-02 09:01 ~ 12:40（实际）', owner: '陈海涛',
    plan: 'PI-20261130-004', routeVersion: 'v1', sync: '本地已保存', items: 5, device: '无人机 A', files: 5
  },
  {
    id: 'RW-20261201-006', name: '西口航段浮标位移复核', state: 'feedback',
    seg: 'K4+200 ~ K5+800 西口航段', time: '12-01 15:00 ~ 17:20（实际）', owner: '陈海涛',
    plan: 'PI-20261130-004', routeVersion: 'v1', sync: '待传', items: 3, device: '巡查艇 海巡 112', files: 3,
    feedback: { no: 'FB-0021', peer: '已退回', reason: '3# 检查项缺少现场照片，请补充后重新提交' }
  },
  {
    id: 'RW-20261130-002', name: '东口航道灯浮例行巡检', state: 'done',
    seg: 'K8+000 ~ K12+000 东口航段', time: '11-30 09:00 ~ 11:40（实际）', owner: '陈海涛',
    plan: 'PI-20261128-001', routeVersion: 'v1', sync: '已同步', items: 5, device: '无人机 A', files: 4
  },
  {
    id: 'RW-20261129-007', name: '航道水尺读数核对', state: 'done',
    seg: 'K1+000 ~ K3+000 北港航段', time: '11-29 08:30 ~ 10:10（实际）', owner: '陈海涛',
    plan: 'PI-20261128-001', routeVersion: 'v1', sync: '已同步', items: 3, device: '人工', files: 2
  }
]

export const M_TASK_DETAIL = {
  id: 'RW-20261202-001', name: '东口航道浅点专项复查',
  seg: 'K9+000 ~ K9+500 浅点段', plan: 'PI-20261130-004', routeVersion: 'v1',
  owner: '陈海涛', team: '养护一班', device: '无人机 A',
  actual: { start: '2026-12-02 09:01:12', end: '2026-12-02 12:40:08' },
  trackSegments: 3, events: 1, files: 5,
  checks: [
    { no: 1, name: '1# 灯浮位置实测', result: 'ok', note: '与上次偏差 1.2m，未超限' },
    { no: 2, name: '浅点高程复测', result: 'ok', note: '实测 4.1m，与预警基线一致' },
    { no: 3, name: '3# 灯浮灯质与外观', result: 'bad', note: '灯器透镜有水雾，亮度下降；已拍照留证' },
    { no: 4, name: '航道边线漂浮物检查', result: 'ok', note: '未见大面积漂浮物' },
    { no: 5, name: '周边渔船锚泊情况', result: 'ok', note: '2 艘渔船锚泊于航道外缘，已提醒' }
  ],
  feedback: { no: 'FB-0021', peer: '待回执', sentAt: '2026-12-02 12:48', reason: '' },
  timeline: [
    { at: '12-02 08:52', text: '任务下达，待签收', who: '计划系统' },
    { at: '12-02 08:56', text: '签收任务，执行人 陈海涛', who: '陈海涛' },
    { at: '12-02 09:01', text: '开始巡查，计划路线 v1', who: '陈海涛' },
    { at: '12-02 10:41', text: '到达 3# 检查点并录入结果', who: '陈海涛' },
    { at: '12-02 12:40', text: '结束巡查，生成记录 LN-0007', who: '端侧' },
    { at: '12-02 12:48', text: '提交执行反馈 FB-0021，等待管理端回执', who: '陈海涛' }
  ]
}

// 现场巡查：坐标系为 340x300 的示意画布，仅用于演示轨迹/检查点/偏航的画法
export const M_TRACK = {
  taskId: 'RW-20261202-001', seg: 'K9+000 ~ K9+500 浅点段', routeVersion: 'v1',
  shift: '12-02 白班 · 陈海涛 / 林诗雅', gps: '正常', gpsTip: '定位精度 ±4m，坐标基准 CGCS2000',
  plan: 'M 24 268 L 78 226 L 132 196 L 186 158 L 240 118 L 296 74',
  actual: 'M 24 268 L 76 228 L 128 200 L 182 162 L 238 122 L 292 82',
  deviation: { x: 262, y: 168, text: '偏航 42m' },
  lowAccuracy: [{ x: 150, y: 186, w: 26, text: '低精度断口' }],
  checkpoints: [
    { no: 1, name: '1# 灯浮', x: 76, y: 228, done: true, at: '09:24', acc: '±4m' },
    { no: 2, name: '浅点断面 A', x: 128, y: 200, done: true, at: '09:58', acc: '±6m' },
    { no: 3, name: '3# 灯浮', x: 182, y: 162, done: true, at: '10:41', acc: '±4m' },
    { no: 4, name: 'K9+350 断面', x: 238, y: 122, done: false, at: '—', acc: '待检' },
    { no: 5, name: '终点复核点', x: 292, y: 82, done: false, at: '—', acc: '待检' }
  ],
  next: { no: 4, name: 'K9+350 断面', distance: '120m', done: 3, total: 5 },
  arrive: { name: '3# 灯浮', time: '10:41:12', acc: '±4m', repeat: true, lastAt: '2026-11-30 10:12' },
  finish: {
    duration: '3h39m', validTrack: '2 段 · 4.8km', checked: '3 / 5',
    missing: [{ no: 4, name: 'K9+350 断面' }, { no: 5, name: '终点复核点' }],
    pending: [{ name: '表单 1 份', state: '待传' }, { name: '照片 4 张', state: '待传' }, { name: '轨迹 1 段', state: '待传' }]
  }
}

export const M_EVENT_FORM = {
  taskName: 'RW-20261202-001 东口航道浅点专项复查',
  collectAt: '2026-12-02 11:06:38',
  acc: '8m', location: '110.4123, 20.0912（CGCS2000）',
  correct: { keep: '110.4123, 20.0912', reason: '' },
  objects: [
    { value: 'bf-018', label: '3# 灯浮（QZ-018）', type: '航标' },
    { value: 'dp-k9350', label: 'K9+350 浅点断面', type: '水深点' },
    { value: 'seg-k9', label: 'K9+000~K9+500 东口航段', type: '航段' }
  ],
  object: 'bf-018',
  categories: [
    { value: 'shallow', label: '浅点淤积' },
    { value: 'beacon', label: '航标异常' },
    { value: 'float', label: '漂浮物' },
    { value: 'berth', label: '船舶违规锚泊' }
  ],
  category: 'beacon',
  scopes: ['单点', '局部航段', '整段航道'],
  scope: '局部航段',
  desc: '3# 灯浮灯器透镜内壁有水雾，夜间亮度下降，目测射程约不足 2 海里；灯浮位置未见明显位移。',
  measures: '已在现场拍照留证，并记录灯器编号；未做拆检（需专业班组作业）。',
  media: [
    { name: 'IMG_0031.jpg', size: '2.4MB', state: '本地已保存' },
    { name: 'IMG_0032.jpg', size: '2.1MB', state: '本地已保存' },
    { name: 'IMG_0033.jpg', size: '3.0MB', state: '本地已保存' }
  ]
}

export const M_EVENTS = [
  { no: 'EV-20261202-003', title: '3# 灯浮灯器水雾', state: 'draft', deal: '草稿未提交', at: '12-02 11:06' },
  { no: 'EV-20261202-002', title: 'K9+200 出现带状漂浮物', state: 'pending', deal: '待同步', at: '12-02 10:22' },
  { no: 'EV-20261201-011', title: '渔船锚泊侵占航道边线', state: 'reported', deal: '处置中', at: '12-01 16:40' },
  { no: 'EV-20261201-008', title: '4# 灯浮位置偏移约 6m', state: 'reported', deal: '待复核', at: '12-01 14:12' },
  { no: 'EV-20261130-005', title: 'K10+100 浅点回淤', state: 'reported', deal: '已销号', at: '11-30 10:30' }
]

export const M_CLASSIFY = {
  eventNo: 'EV-20261201-008', collectNo: 'CL-20261201-0088',
  title: '4# 灯浮位置偏移约 6m',
  category: '航标异常 · 灯浮位移', level: '较大', response: 'Ⅱ级', unit: '养护一班',
  flow: '航标位移处置流程（v3）', rule: '规则 v3（2026-10-15 发布）',
  basis: [
    { k: '命中对象', v: '航标 QZ-004（4# 灯浮），所属 辖区 东口航段' },
    { k: '辖区', v: '海口航标处 · 东口辖区（边界以 K6+000 为界）' },
    { k: '影响范围', v: '局部航段（1 个航标对象，影响长度 0.8km）' },
    { k: '判定规则', v: '航标位移 > 5m 且位于航道边线 30m 内 → 较大 / Ⅱ级' },
    { k: '标注来源', v: '现场上报（陈海涛）＋ 平台历史位移记录（近 30 天 2 次）' }
  ],
  conflicts: [
    { field: '辖区边界', candidates: ['东口辖区（K6 以东）', '西口辖区（K6 以西）'], fact: '灯浮实测坐标位于 K5+980，落在边界 20m 缓冲带内' },
    { field: '责任主体', candidates: ['养护一班', '养护二班'], fact: '两班组均在本月排班表内覆盖该水域' }
  ],
  matched: { order: 'GD-0091', unit: '养护一班', state: '已匹配（待接收）', at: '12-01 14:20' },
  timeline: [
    { at: '12-01 14:12', text: '现场上报，生成采集编号 CL-20261201-0088', who: '陈海涛' },
    { at: '12-01 14:13', text: '服务端回写事件号 EV-20261201-008', who: '事件服务' },
    { at: '12-01 14:18', text: '自动分类：航标异常 / 较大 / Ⅱ级', who: '规则引擎' },
    { at: '12-01 14:20', text: '匹配工单 GD-0091（养护一班），待接收', who: '派单服务' }
  ],
  pending: '冲突 2 项待人工核定，核定前不派单；已匹配工单 GD-0091 仅作候选。'
}

export const M_NEARBY = {
  keyword: '', range: 500, type: '全部',
  packAt: '2026-11-30 08:00', boundary: '覆盖 K4+000 ~ K13+000（东口航段）',
  types: ['全部', '航标', '水深点', '站点', '预警'],
  legend: [
    { mark: '⚑', label: '航标' }, { mark: '▲', label: '监测设施' }, { mark: '●', label: '水深点' }
  ],
  circle: { x: 170, y: 150, r: 96 },
  center: { x: 170, y: 150 },
  items: [
    { id: 'bf-018', name: '3# 灯浮 QZ-018', cat: '航标', dist: '120m', at: '12-02 10:41', tone: 'beacon', x: 196, y: 122 },
    { id: 'dp-k9350', name: 'K9+350 浅点断面', cat: '水深点', dist: '240m', at: '11-30 09:20', tone: 'depth', x: 150, y: 186 },
    { id: 'st-e03', name: '东口 3# 监测站', cat: '站点', dist: '380m', at: '12-02 10:58', tone: 'station', x: 118, y: 96 },
    { id: 'alarm-9', name: 'K9 浅点预警（Ⅱ级）', cat: '预警', dist: '460m', at: '12-01 09:00', tone: 'alarm', x: 232, y: 196 },
    { id: 'bf-004', name: '4# 灯浮 QZ-004', cat: '航标', dist: '480m', at: '12-01 14:12', tone: 'beacon', x: 96, y: 214 }
  ],
  selected: 'bf-018',
  detail: {
    id: 'bf-018', name: '3# 灯浮 QZ-018', cat: '航标',
    rows: [
      { k: '灯质', v: 'Fl R 4s（红光，4 秒一闪）' }, { k: '设计坐标', v: '110.4123, 20.0912' },
      { k: '最新实测', v: '12-02 10:41 偏移 1.2m（限值 5m）' }, { k: '设备状态', v: '灯器透镜水雾（待处置）' },
      { k: '最近处置', v: '11-30 更换灯器电池（养护一班）' }
    ]
  },
  missing: '此处未缓存：K13+000 以东无离线资料，联网后可搜索'
}

export const M_ROUTES = [
  { id: 'RT-E-002', name: '东口航段日常巡查路线', seg: 'K8+000 ~ K12+000', start: '东口 1# 灯浮', end: 'K12+000 转向点', points: 5, version: 'v2', updated: '2026-12-01 18:00', task: 'RW-20261202-003' },
  { id: 'RT-E-001', name: '东口浅点专项复核路线', seg: 'K9+000 ~ K9+500', start: 'K9+000 断面', end: 'K9+500 断面', points: 3, version: 'v1', updated: '2026-11-30 09:10', task: 'RW-20261202-001' },
  { id: 'RT-W-004', name: '西口航段灯浮复核路线', seg: 'K4+000 ~ K7+000', start: '西口 2# 灯浮', end: 'K7+000 边界标', points: 4, version: 'v1', updated: '2026-11-28 15:30', task: 'RW-20261202-004' }
]

export const M_ROUTE_PLAN = {
  task: 'RW-20261202-003', route: 'RT-E-002 v2',
  start: '东口 1# 灯浮（K8+000）', end: 'K12+000 转向点',
  vias: [{ no: 1, name: '1# 灯浮（K8+400）' }, { no: 2, name: '3# 灯浮（K9+120）' }, { no: 3, name: '6# 灯浮（K10+600）' }],
  cover: { need: 5, planned: 5 }, km: '12.4km', duration: '2h10m', speedBasis: '按 8kn 平均航速估算',
  restricted: [{ seg: 'K9+000 ~ K9+500', reason: '浅点受限段（水深 4.1m，大型艇不得进入）' }],
  checks: [
    { k: '连通性', v: '通过（12 段折线，无自交）', tone: 'ok' },
    { k: '必检点覆盖', v: '5 / 5，全部落在候选路线 200m 缓冲内', tone: 'ok' },
    { k: '限制区段', v: '1 段受限（K9~K9.5 浅点），路线已绕行', tone: 'warn' }
  ],
  original: 'M 18 250 L 74 216 L 130 190 L 186 150 L 242 112 L 300 70',
  candidate: 'M 18 250 L 70 214 L 126 192 L 178 160 L 210 132 L 246 108 L 300 70',
  risk: { x: 168, y: 196, text: '受限段 K9~K9.5 浅点' }
}

export const M_WINDOWS = {
  task: 'RW-20261202-003', device: '巡查艇 海巡 112', route: 'RT-E-002 v2', etd: '2026-12-02 08:00',
  band: {
    times: ['08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00'],
    rows: [
      { k: '风力', unit: 'm/s', vals: ['5.2', '5.8', '6.1', '5.6', '6.8', '7.4', '8.6', '8.1'], limit: '≤ 8.0', source: '海口海洋站 · 预报', kind: '预报', issue: '12-01 20:00 发布，有效期至 12-02 20:00，覆盖 K4~K13' },
      { k: '浪况', unit: 'm', vals: ['0.6', '0.7', '0.8', '0.7', '0.9', '1.0', '1.3', '1.2'], limit: '≤ 1.2', source: '浮标 F03 · 实况 + 预报', kind: '实况/预报', issue: '实况截至 10:00，之后为预报' },
      { k: '能见度', unit: 'km', vals: ['12', '11', '10', '9', '8', '7', '6', '6'], limit: '≥ 5', source: '东口 3# 监测站', kind: '实况', issue: '10:00 实况 9.6km；12:00 后转预报' },
      { k: '潮高', unit: 'm', vals: ['1.1', '1.6', '2.0', '2.2', '2.1', '1.8', '1.4', '1.0'], limit: '参考', source: '潮汐表（海口站）', kind: '预报', issue: '12-02 潮汐预报表' }
    ],
    missing: '13:00 之后浪况缺测（浮标 F03 断线 2h），相关时段不得判为适宜'
  },
  windows: [
    { id: 'w1', from: '10:00', to: '11:30', level: 'ok', label: '适宜', reason: '风力 5.6~6.1 m/s、浪 0.7~0.8m、能见度 ≥ 9km，均在阈值内', seg: 'K8+000 ~ K10+600', basis: { eta: '预计 10:12 抵达 3# 灯浮', fc: '风力 6.1 m/s（预报）', rule: '作业窗口规则 v2：风力 ≤ 8.0 且浪 ≤ 1.2 且能见度 ≥ 5' } },
    { id: 'w2', from: '14:00', to: '15:00', level: 'warn', label: '受限', reason: '风力 8.6 m/s 超限（阈值 8.0），浪 1.3m 超限', seg: 'K8+000 ~ K12+000 全线', basis: { eta: '预计 14:20 抵达 6# 灯浮', fc: '风力 8.6 m/s（预报）', rule: '作业窗口规则 v2：风力 > 8.0 判为受限' } }
  ],
  stale: { text: '12-01 20:00 生成的建议已过期（12-02 08:00 发布新预报）', flag: '需重新评估' },
  actions: ['保存建议', '申请调整任务']
}

export const M_MESSAGES = {
  lastSync: '10:05', unread: 4,
  tabs: [{ key: 'all', label: '全部' }, { key: 'unread', label: '未读' }],
  cats: ['全部', '预警', '任务指派', '进度提醒', '公告', '审核'],
  items: [
    { id: 'MSG-01', cat: '预警', title: 'K9 浅点预警（Ⅱ级）已发布', sum: '水深 4.1m，低于维护尺度 4.5m 报警线', obj: '东口航段 K9+000~K9+500', src: '尺度预警服务', at: '今天 09:40', unread: true, merge: 0 },
    { id: 'MSG-02', cat: '任务指派', title: '新任务待签收：RW-20261202-003', sum: '路线版本变更为 v2，检查项 +1', obj: 'RW-20261202-003', src: '任务系统', at: '今天 08:52', unread: true, merge: 0 },
    { id: 'MSG-03', cat: '进度提醒', title: '执行反馈 FB-0021 已退回', sum: '3# 检查项缺少现场照片，请补充', obj: 'RW-20261201-006', src: '管理端', at: '今天 08:10', unread: true, merge: 0 },
    { id: 'MSG-04', cat: '公告', title: '12-03 东口航段临时交通管制', sum: '06:00~12:00 半幅通航，请调整巡查时段', obj: '东口航段', src: '海事通告', at: '昨天 17:20', unread: true, merge: 3 },
    { id: 'MSG-05', cat: '审核', title: '巡查记录 LN-0005 已核定', sum: '核定人 王振宇，归档至成果台账', obj: 'LN-0005', src: '管理端', at: '昨天 15:02', unread: false, merge: 0 },
    { id: 'MSG-06', cat: '任务指派', title: '任务 RW-20261201-006 已改派给你', sum: '原执行人 林诗雅，改派原因：班组调整', obj: 'RW-20261201-006', src: '外业负责人', at: '12-01 09:30', unread: false, merge: 0 }
  ],
  popup: { cat: '任务指派', title: '新任务待签收', obj: 'RW-20261202-004 西口航标复核', action: '查看任务' }
}

export const M_SYNC = {
  storage: { need: '86MB', free: '42MB' },
  packages: [
    { name: '任务与路线包', ver: 'v12', at: '12-01 18:00', size: '18MB', state: '已下载' },
    { name: '检查点与问题字典', ver: 'v8', at: '12-01 18:00', size: '6MB', state: '已下载' },
    { name: '授权图层（航标 / 水深）', ver: 'v5', at: '11-30 08:00', size: '36MB', state: '下载中 72%' },
    { name: '历史巡查成果（近 3 期）', ver: 'v3', at: '11-30 08:00', size: '24MB', state: '未下载' },
    { name: '气象与潮汐资料', ver: 'v9', at: '12-02 06:00', size: '2MB', state: '已下载' }
  ],
  tabs: [{ key: 'pending', label: '待传', count: 3 }, { key: 'issue', label: '需处理', count: 2 }, { key: 'done', label: '已同步', count: 24 }],
  groups: [
    {
      task: 'RW-20261202-001', name: '东口航道浅点专项复查', tab: 'pending',
      items: [
        { kind: '表单', name: '巡查记录表单 LN-0007', state: '待传', pct: 0, fail: '' },
        { kind: '照片', name: '现场照片 4 张', state: '传输中', pct: 62, fail: '' },
        { kind: '视频', name: '无人机航拍 1 段', state: '待传', pct: 0, fail: '' },
        { kind: '轨迹', name: '轨迹段 2（K9+000~K9+500）', state: '已同步', pct: 100, fail: '' }
      ]
    },
    {
      task: 'RW-20261201-006', name: '西口航段浮标位移复核', tab: 'issue',
      items: [
        { kind: '表单', name: '巡查记录表单 LN-0006', state: '部分成功', pct: 100, fail: '服务端校验：3# 检查项缺少照片' },
        { kind: '照片', name: '现场照片 2 张', state: '需处理', pct: 100, fail: '回执超时（20s），已按本地编号查询到服务端已收 1 张' }
      ]
    },
    {
      task: 'RW-20261130-002', name: '东口航道灯浮例行巡检', tab: 'done',
      items: [
        { kind: '表单', name: '巡查记录表单 LN-0005', state: '已同步', pct: 100, fail: '' },
        { kind: '照片', name: '现场照片 3 张', state: '已同步', pct: 100, fail: '' }
      ]
    }
  ],
  conflict: {
    item: '巡查记录表单 LN-0007', field: '检查项清单（采集时 v2 / 现行 v3）',
    local: '采集时路线版本 v2，检查项 5 项', remote: '现行路线版本 v3，检查项 6 项（新增 4# 灯浮复核）',
    actions: ['保留并提交核实', '查看变更']
  },
  logs: [
    { at: '采集 12-02 11:06', text: '表单 LN-0007 写本地队列（业务编号 LN-0007）', code: '—' },
    { at: '重传 12-02 12:10', text: '照片 4 张重试第 1 次，服务端回执超时', code: '—' },
    { at: '接收 12-02 09:24', text: '轨迹段 2 由服务端接收', code: 'LN-0007-T2' }
  ]
}

export const M_VOICE = {
  field: '现场描述', header: '语音录入',
  recording: { target: '现场描述', seconds: 7, level: 62, status: '录音中' },
  transcript: '四号灯浮灯器透镜内壁有水雾，夜间亮度明显下降，目测射程不足两海里',
  confidence: '置信度 0.92', engine: '端侧识别（离线）',
  permission: { granted: false, text: '未获得麦克风权限。请在系统设置中允许本应用使用麦克风，或改用文字输入。' },
  offline: '当前离线：录音已本地保存，待联网后转写（状态：待转写）',
  search: { keyword: '浅点', voiceTip: '语音搜索：说出设施名称或编号' }
}

export const M_PAGES = [
  { key: 'task', tab: 'task', no: '5.2.1.9.9', title: '任务收件箱', desc: '待签收 / 进行中 / 待反馈 / 已完成，含变更卡与签收' },
  { key: 'patrol', tab: 'task', no: '5.2.1.9.1', title: '现场巡查打卡与轨迹', desc: '计划虚线 + 实际轨迹 + 检查点打卡 + 偏航/低精度提示' },
  { key: 'event', tab: 'task', no: '5.2.1.9.7', title: '现场事件上报', desc: '自动带入任务与采集时间，校核位置、照片、草稿与上报' },
  { key: 'classify', tab: 'task', no: '5.2.1.9.8', title: '事件分类与流转结果', desc: '分类等级 / 判定依据 / 冲突待人工核定 / 已匹配工单' },
  { key: 'detail', tab: 'task', no: '5.2.1.9.9', title: '任务详情与执行反馈', desc: '检查项逐条结果、实际起止、轨迹段、反馈编号与回执' },
  { key: 'nearby', tab: 'map', no: '5.2.1.9.4', title: '附近设施多维检索', desc: '500m 范围检索、按距离结果卡、分类详情、离线边界' },
  { key: 'route', tab: 'map', no: '5.2.1.9.5', title: '巡查路径规划', desc: '任务路线 / 已存路线，必经点、覆盖校核、受限段与时长' },
  { key: 'window', tab: 'map', no: '5.2.1.9.6', title: '作业窗口推荐', desc: '风力/浪/能见度/潮汐时间带，适宜与受限窗口及依据' },
  { key: 'message', tab: 'message', no: '5.2.1.9.10', title: '消息通知中心', desc: '五类筛选、未读圆点、同日合并、批量已读' },
  { key: 'sync', tab: 'mine', no: '5.2.1.9.2', title: '同步中心与离线资料包', desc: '资料包下载、待传/需处理/已同步、冲突与日志' },
  { key: 'voice', tab: 'mine', no: '5.2.1.9.3', title: '语音录入与语音搜索', desc: '录音面板、校对与插入、离线待转写、权限说明' }
]

export const M_TABS = [
  { key: 'task', label: '任务', icon: 'Tickets' },
  { key: 'map', label: '地图', icon: 'MapLocation' },
  { key: 'message', label: '消息', icon: 'Bell' },
  { key: 'mine', label: '我的', icon: 'User' }
]
