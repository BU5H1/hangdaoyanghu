// 需求来源：5.2.1.10《业务报表与统计分析管理 - 页面设计规格说明》(v1.0)
// 为什么先用本地数据：报表页依赖「报表引擎 + 快照库 + 指标口径库 + 规则版本」，
// 后端目前只有基础档案 CRUD（无 /api/report/*）；演示阶段把 12 页的版次、口径、
// 指标卡、明细、钻取与来源单据固化在这里，页面只从这里取数与规则。
// 接口就绪后整体替换本文件的导出即可，页面无需改动结构。
import { SEGMENTS, UNITS, AREAS, segmentName, unitName } from './scale-common'

export const SAMPLE_TAG = '示例数据 · 演示环境'
export const RP_GROUP = '业务报表与统计分析管理'
export const RP_ROOT = '航道养护尺度动态管理'

// 12 页元信息：顺序即菜单顺序
export const REPORTS = [
  {
    key: 'production-plan', title: '生产计划报表', path: '/report/production-plan', code: '5.2.1.10-01',
    sub: '按报表周期汇总生产计划的计划量、明细与资源配置；汇总、明细、工程量、资源四表同源，可逐级复算。'
  },
  {
    key: 'plan-advice', title: '计划编制建议', path: '/report/plan-advice', code: '5.2.1.10-02',
    sub: '基于历年同期作业量、尺度保证率与回淤规律给出下一年度编制建议，依据完整度低的建议优先处理。'
  },
  {
    key: 'plan-execution', title: '计划执行统计', path: '/report/plan-execution', code: '5.2.1.10-03',
    sub: '计划完成率、任务执行率、及时处置率与逾期率四项比率同源统计，任一数字可下钻到任务与验收单据。'
  },
  {
    key: 'beacon-status', title: '航标运行状态', path: '/report/beacon-status', code: '5.2.1.10-04',
    sub: '按周期统计航标正常、异常、离线与失常次数；逐标时间带区分业务状态与通信状态，未知时长单列不并入分母。'
  },
  {
    key: 'beacon-static', title: '航标静态信息', path: '/report/beacon-static', code: '5.2.1.10-05',
    sub: '以统计基准日为准的航标档案快照：在册座数、坐标完整性与属性完整率，支持双日期对比与档案版本追溯。'
  },
  {
    key: 'beacon-change', title: '航标异动变更', path: '/report/beacon-change', code: '5.2.1.10-06',
    sub: '按业务生效时间统计异动单据、明细次数与涉及航标数，三类计数各自标出去重键，避免一张单据多标重复计数。'
  },
  {
    key: 'equipment-usage', title: '航标器材使用', path: '/report/equipment-usage', code: '5.2.1.10-07',
    sub: '库存收支、耗用与更换、使用效率三段口径联动；期初加收发等于期末，逐笔可对账到单据。'
  },
  {
    key: 'terminal-online', title: '遥测终端在线状态', path: '/report/terminal-online', code: '5.2.1.10-08',
    sub: '按时间格统计终端在线、离线、未知与计划维护；通信合格率与数据完好率分别按应报时隙、应收报文计算。'
  },
  {
    key: 'hydro-met', title: '水文气象时序', path: '/report/hydro-met', code: '5.2.1.10-09',
    sub: '多站点要素时序叠加与趋势拟合；零值与缺测分开标记，日累计旁注有效时段数，样本不足的周期结论不给正式结果。'
  },
  {
    key: 'vessel-performance', title: '船舶运营绩效', path: '/report/vessel-performance', code: '5.2.1.10-10',
    sub: '出勤、作业小时、单位小时工作量与能耗按考核期统计；跨作业量单位只展示可合并指标，考核结论可下钻到凭证。'
  },
  {
    key: 'anomaly', title: '异常指标解读', path: '/report/anomaly', code: '5.2.1.10-11',
    sub: '超限、波动与基线偏离三类规则命中后进入解读流程；系统推断与人工结论分开标识，未复核项不得进入正式报告。'
  },
  {
    key: 'plan-evaluation', title: '养护计划执行考评', path: '/report/plan-evaluation', code: '5.2.1.10-12',
    sub: '按考评方案对单位与航段加权评分；方案未生效、权重不等于 100% 或必需指标缺失时禁止确认结果。'
  }
]
export const REPORT_MAP = Object.fromEntries(REPORTS.map((r) => [r.key, r]))

// ---------- 工具 ----------
export function fmtNum(v, d) {
  if (v === null || v === undefined || v === '') return '—'
  const n = Number(v)
  if (Number.isNaN(n)) return String(v)
  const fixed = d === undefined ? n : n.toFixed(d)
  return String(fixed).replace(/\B(?=(\d{3})+(?!\d))/g, ',')
}
export function rate(n, d, digits) {
  if (!d) return null
  return Number(((n / d) * 100).toFixed(digits === undefined ? 1 : digits))
}
export function rateText(n, d, digits) {
  const v = rate(n, d, digits)
  return v === null ? '—' : v.toFixed(digits === undefined ? 1 : digits) + '%'
}
export function downloadCsv(filename, header, rows) {
  const esc = (x) => '"' + String(x === null || x === undefined ? '' : x).replace(/"/g, '""') + '"'
  const text = [header, ...rows].map((r) => r.map(esc).join(',')).join('\r\n')
  const blob = new Blob(['\ufeff' + text], { type: 'text/csv;charset=utf-8' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(a.href)
}

// ---------- 版次 / 快照 ----------
// 版次条与历史版次下拉共用；status：已生成 / 已被新版替代 / 生成中
function makeSnaps(prefix, metas) {
  const total = metas.length
  return metas.map((m, i) => ({
    id: prefix + '-' + m.date.replace(/-/g, '') + '-0' + (total - i),
    ver: 'V' + (total - i),
    cutoff: m.cutoff,
    gen: m.gen,
    status: m.status || (i === 0 ? '已生成' : '已被新版替代'),
    by: m.by || '系统调度',
    note: m.note || '',
    scope: m.scope || '本月 1 日 00:00 至业务截止时点',
    rule: m.rule || 'R-2026-11'
  }))
}

export const SNAPSHOTS = {
  'production-plan': makeSnaps('SNP-PP', [
    { date: '2026-12-01', cutoff: '2026-12-01 18:00', gen: '2026-12-01 18:06', note: '月度常规报表，含 12 月批复计划' },
    { date: '2026-11-24', cutoff: '2026-11-24 18:00', gen: '2026-11-24 18:04', note: '计划 V2 批复后重算' },
    { date: '2026-11-17', cutoff: '2026-11-17 18:00', gen: '2026-11-17 18:02', note: '计划 V1 批复后首版' }
  ]),
  'plan-advice': makeSnaps('SNP-PA', [
    { date: '2026-11-30', cutoff: '2026-11-30 09:00', gen: '2026-11-30 09:07', note: '2027 年度建议首版', rule: 'A-2026-11' },
    { date: '2026-11-20', cutoff: '2026-11-20 09:00', gen: '2026-11-20 09:05', note: '历史数据补录后重算', rule: 'A-2026-10' }
  ]),
  'plan-execution': makeSnaps('SNP-PE', [
    { date: '2026-12-01', cutoff: '2026-12-01 18:00', gen: '2026-12-01 18:08', note: '本月执行统计' },
    { date: '2026-11-24', cutoff: '2026-11-24 18:00', gen: '2026-11-24 18:05', note: '上周执行统计' },
    { date: '2026-11-17', cutoff: '2026-11-17 18:00', gen: '2026-11-17 18:03', note: '上半月执行统计' }
  ]),
  'beacon-status': makeSnaps('SNP-BS', [
    { date: '2026-12-01', cutoff: '2026-12-01 23:59', gen: '2026-12-02 00:06', note: '11 月运行月报', rule: 'B-2026-11' },
    { date: '2026-11-24', cutoff: '2026-11-24 18:00', gen: '2026-11-24 18:10', note: '周报', rule: 'B-2026-11' }
  ]),
  'beacon-static': makeSnaps('SNP-BT', [
    { date: '2026-12-01', cutoff: '2026-12-01 00:00', gen: '2026-12-01 00:12', note: '基准日 2026-12-01 档案快照', rule: 'S-2026-12' },
    { date: '2026-11-01', cutoff: '2026-11-01 00:00', gen: '2026-11-01 00:09', note: '基准日 2026-11-01 档案快照', rule: 'S-2026-11' }
  ]),
  'beacon-change': makeSnaps('SNP-BC', [
    { date: '2026-12-01', cutoff: '2026-12-01 18:00', gen: '2026-12-01 18:11', note: '11 月异动月报' },
    { date: '2026-11-24', cutoff: '2026-11-24 18:00', gen: '2026-11-24 18:08', note: '周报' }
  ]),
  'equipment-usage': makeSnaps('SNP-EQ', [
    { date: '2026-12-01', cutoff: '2026-12-01 18:00', gen: '2026-12-01 18:14', note: '月度器材月报' },
    { date: '2026-11-24', cutoff: '2026-11-24 18:00', gen: '2026-11-24 18:09', note: '周报' }
  ]),
  'terminal-online': makeSnaps('SNP-TO', [
    { date: '2026-12-01', cutoff: '2026-12-01 23:59', gen: '2026-12-02 00:14', note: '11 月终端月报', rule: 'T-2026-11' },
    { date: '2026-11-24', cutoff: '2026-11-24 18:00', gen: '2026-11-24 18:12', note: '周报', rule: 'T-2026-11' }
  ]),
  'hydro-met': makeSnaps('SNP-HM', [
    { date: '2026-12-01', cutoff: '2026-12-01 18:00', gen: '2026-12-01 18:20', note: '小时序列报表', rule: 'H-2026-11' },
    { date: '2026-11-24', cutoff: '2026-11-24 18:00', gen: '2026-11-24 18:16', note: '日序列报表', rule: 'H-2026-11' }
  ]),
  'vessel-performance': makeSnaps('SNP-VP', [
    { date: '2026-12-01', cutoff: '2026-12-01 18:00', gen: '2026-12-01 18:24', note: '2026-12 考核月报' },
    { date: '2026-11-24', cutoff: '2026-11-24 18:00', gen: '2026-11-24 18:20', note: '2026-11 考核月报' }
  ]),
  'anomaly': makeSnaps('SNP-AN', [
    { date: '2026-12-01', cutoff: '2026-12-01 18:00', gen: '2026-12-01 18:26', note: '本月异常清单', rule: 'R-11' },
    { date: '2026-11-24', cutoff: '2026-11-24 18:00', gen: '2026-11-24 18:22', note: '上周异常清单', rule: 'R-11' }
  ]),
  'plan-evaluation': makeSnaps('SNP-EV', [
    { date: '2026-12-01', cutoff: '2026-12-01 18:00', gen: '2026-12-01 18:30', status: '已生成', note: '2026 年度考评 V1（已确认）' },
    { date: '2026-11-25', cutoff: '2026-11-25 18:00', gen: '2026-11-25 18:40', status: '已被新版替代', note: '2026 年度考评试算' }
  ])
}

export function snapshotsOf(key) { return SNAPSHOTS[key] || [] }

// ---------- 口径 ----------
// 口径弹窗只读展示；同一快照内所有指标共用同一截止时点与规则版本
export const CALIBERS = {
  'pp.count': { name: '计划数', num: '纳入统计的有效计划明细行数（去重键：计划明细编号 + 版本）', den: '无（计数指标）', unit: '项', scope: '统计周期内、责任单位权限范围内的有效计划明细；父子计划按统计层级只取一层', exclude: '作废、撤项计划；同一明细的历史版本；跨层级重复行', rule: 'P-2026-11', effect: '2026-11-01 至 2027-10-31', updated: '2026-11-28 16:40', owner: '养护计划岗' },
  'pp.qty': { name: '期间计划量', num: '计划明细中作业量按计量单位分组求和', den: '无（数量指标）', unit: '按作业项（m³ / km / 座）', scope: '同一责任单位、同一计量单位的计划量合并；不同单位不合计', exclude: '未批复版本的计划量；跨单位行', rule: 'P-2026-11', effect: '2026-11-01 起', updated: '2026-11-28 16:40', owner: '养护计划岗' },
  'pa.confidence': { name: '依据完整度', num: '已具备且可比的历史证据权重之和', den: '该作业类型建议所需的全部证据权重（历史断面、尺度保证率、回淤速率、邻近航段类比）', unit: '%', scope: '目标期间前推 3 年、同期季节条件可比的数据', exclude: '基准不一致的测次；缺样本量或未归档的测次', rule: 'A-2026-11', effect: '2026-11-01 起', updated: '2026-11-29 10:20', owner: '养护技术岗' },
  'pe.completion': { name: '计划完成率', num: '已验收量合计（验收单状态为已验收）', den: '计划量合计（已批复版本）', unit: '%', scope: '统计期间内到期且已批复的计划；跨单位分行计算，不合并', exclude: '已撤销计划；待验收数量单列，不进入分子', rule: 'P-2026-11', effect: '2026-11-01 起', updated: '2026-11-28 17:02', owner: '养护计划岗' },
  'pe.execution': { name: '任务执行率', num: '已执行任务数（已开工或已完成）', den: '应执行任务数（统计期间内到期）', unit: '%', scope: '统计期间内应执行的生产任务，按任务号去重', exclude: '已取消任务；未到期的排班任务', rule: 'P-2026-11', effect: '2026-11-01 起', updated: '2026-11-28 17:02', owner: '调度岗' },
  'pe.timely': { name: '及时处置率', num: '在时限内完成处置的任务数（实际完成时间 ≤ 处置时限）', den: '统计期间内应处置的事件任务数', unit: '%', scope: '尺度预警、巡查异常与航标失常事件对应的处置任务', exclude: '未到期事件；已判定为数据问题的记录', rule: 'P-2026-11', effect: '2026-11-01 起', updated: '2026-11-28 17:02', owner: '调度岗' },
  'pe.overdue': { name: '逾期率', num: '截止时点仍未完成的应执行任务数', den: '应执行任务总数', unit: '%', scope: '与任务执行率同一任务集合', exclude: '已批准延期的任务（需带延期批文）', rule: 'P-2026-11', effect: '2026-11-01 起', updated: '2026-11-28 17:02', owner: '调度岗' },
  'bs.normal': { name: '正常率', num: '业务状态为正常的航标-时长合计', den: '应监测时长合计（扣除计划维护区间）', unit: '%', scope: '周期内逐标、逐时段的业务状态区间', exclude: '计划维护时长；供电检修区间；未知状态时长（单列）', rule: 'B-2026-11', effect: '2026-11-01 起', updated: '2026-11-30 09:12', owner: '航标养护岗' },
  'bs.fault': { name: '失常次数', num: '新发失常事件数（事件号去重）', den: '无（计数指标）', unit: '次', scope: '按事件发生时间归属周期；跨期事件只在本期计入 1 次', exclude: '同一事件的状态回跳；已撤销误报', rule: 'B-2026-11', effect: '2026-11-01 起', updated: '2026-11-30 09:12', owner: '航标养护岗' },
  'bs.recover': { name: '恢复及时率', num: '在恢复期限内恢复的失常事件数', den: '已发生失常事件数（不含仍在时长内且未超期的事件）', unit: '%', scope: '与失常次数同一事件集合', exclude: '因恶劣天气获批延期的事件（延期批文为证）', rule: 'B-2026-11', effect: '2026-11-01 起', updated: '2026-11-30 09:12', owner: '航标养护岗' },
  'bt.coverage': { name: '坐标完整率', num: '基准日档案中存在有效坐标的航标座数', den: '基准日在册航标座数', unit: '%', scope: '按当日生效档案版本判定，坐标系统需在有效清单内', exclude: '已撤标、已移交他单位的航标', rule: 'S-2026-12', effect: '2026-12-01 起', updated: '2026-11-30 15:30', owner: '航标档案岗' },
  'bc.count': { name: '异动明细次数', num: '异动单内明细行按「单号 + 对象 + 明细编号」去重后的次数', den: '无（计数指标）', unit: '次', scope: '按业务生效时间落入统计区间', exclude: '作废单据；同一明细的重复推送', rule: 'C-2026-11', effect: '2026-11-01 起', updated: '2026-11-29 11:00', owner: '航标档案岗' },
  'eq.net': { name: '净领用', num: '领用出库数量 − 退库数量', den: '无（数量指标）', unit: '按器材计量单位', scope: '同一库房、同一料号；跨库调拨单独列示', exclude: '跨库调拨（调入/调出两端）；盘点调整', rule: 'E-2026-11', effect: '2026-11-01 起', updated: '2026-11-27 14:10', owner: '物资岗' },
  'eq.life': { name: '服役比值', num: '实际服役天数（拆卸日 − 装用日，截至期末按截止时点）', den: '参考寿命（器材类别核定值）', unit: '倍', scope: '已装用且有装用日期的器材；在位器材标注「截至期末」', exclude: '缺装用日期或参考寿命未核定的器材（标「待核定」，不给正式比值）', rule: 'E-2026-11', effect: '2026-11-01 起', updated: '2026-11-27 14:10', owner: '物资岗' },
  'to.online': { name: '在线率', num: '在线时隙数（收到有效心跳）', den: '应报时隙数（扣除计划维护）', unit: '%', scope: '按终端号去重；绑定变更按有效期分段归属航标', exclude: '计划维护时隙；未知时隙（单列，不并入分母）', rule: 'T-2026-11', effect: '2026-11-01 起', updated: '2026-12-01 08:30', owner: '遥测运维岗' },
  'to.quality': { name: '数据完好率', num: '字段完整且通过校验的报文数', den: '应收报文数', unit: '%', scope: '与在线率同一时间格集合', exclude: '重复报文；迟到但字段完整报文仅计入到达不计完好', rule: 'T-2026-11', effect: '2026-11-01 起', updated: '2026-12-01 08:30', owner: '遥测运维岗' },
  'hm.coverage': { name: '数据覆盖率', num: '有效观测样本数', den: '应有观测样本数（按粒度与时段）', unit: '%', scope: '同一站点、要素、粒度与基准', exclude: '缺测、可疑与已删除样本；零值属于有效样本', rule: 'H-2026-11', effect: '2026-11-01 起', updated: '2026-11-30 07:50', owner: '水文监测岗' },
  'vp.work': { name: '单位小时工作量', num: '验收工作量合计（同一计量单位）', den: '作业小时合计（去重后的班次时长）', unit: 'm³/h 或 km/h', scope: '考核期内同一船型、同一作业类型的可合并工作量', exclude: '跨作业量单位的行（不可合并，单独列示）；未去重的重叠班次', rule: 'V-2026-11', effect: '2026-11-01 起', updated: '2026-11-29 16:00', owner: '机务统计岗' },
  'an.rule': { name: '异常判定', num: '本期值超出阈值 / 波动超过基线倍数 / 偏离历史基线', den: '不适用（规则型判定）', unit: '次', scope: '规则类型、对象与期间确定的指标单元', exclude: '已标记为数据问题并完成修订的指标（复算后重新判定）', rule: 'R-11', effect: '2026-11-01 起', updated: '2026-11-30 18:20', owner: '统计分析岗' },
  'ev.score': { name: '综合得分', num: 'Σ（分项折算分 × 指标权重）', den: 'Σ 指标权重（须等于 100%）', unit: '分', scope: '考评期内、考评对象类型一致的方案指标', exclude: '数据缺失的指标（进入待核算区，不参与排名）', rule: 'EV-2026', effect: '2026-11-15 起', updated: '2026-11-26 10:00', owner: '考评岗' }
}

// ---------- 基础对象（航标 / 终端 / 船舶） ----------
export const BEACON_ROWS = [
  { no: 'QZHB0001', name: '海口湾1号', type: '侧面标', water: '海口湾', light: '闪红 4s', material: '钢质浮标', unitId: 'U-HK', lng: 110.301, lat: 20.031, effective: '2025-06-01', status: '正常', attrMissing: false },
  { no: 'QZHB0002', name: '秀英1号', type: '侧面标', water: '秀英港', light: '闪绿 4s', material: '钢质浮标', unitId: 'U-HK', lng: 110.322, lat: 20.012, effective: '2025-06-01', status: '正常', attrMissing: false },
  { no: 'QZHB0003', name: '新海1号', type: '侧面标', water: '新海港', light: '闪红 3s', material: '钢质浮标', unitId: 'U-HK', lng: 110.293, lat: 20.052, effective: '2025-08-15', status: '正常', attrMissing: false },
  { no: 'QZHB0004', name: '南港1号', type: '侧面标', water: '新海港', light: '闪绿 3s', material: '钢质浮标', unitId: 'U-HK', lng: 110.311, lat: 20.026, effective: '2025-08-15', status: '维护中', attrMissing: false },
  { no: 'QZHB0005', name: '马村1号', type: '方位标', water: '马村港', light: '闪白 6s', material: '钢质固定标', unitId: 'U-CM', lng: 110.152, lat: 19.952, effective: '2024-12-20', status: '正常', attrMissing: true },
  { no: 'QZHB0006', name: '盈滨1号', type: '侧面标', water: '马村港', light: '闪红 4s', material: '钢质浮标', unitId: 'U-CM', lng: 110.164, lat: 19.941, effective: '2025-03-05', status: '正常', attrMissing: false },
  { no: 'QZHB0007', name: '临高角1号', type: '方位标', water: '琼州海峡西段', light: '闪白 8s', material: '混凝土固定标', unitId: 'U-DZ', lng: 109.702, lat: 19.988, effective: '2023-11-01', status: '失常', attrMissing: true },
  { no: 'QZHB0008', name: '洋浦1号', type: '侧面标', water: '洋浦港', light: '闪绿 4s', material: '钢质浮标', unitId: 'U-DZ', lng: 109.201, lat: 19.741, effective: '2025-01-10', status: '正常', attrMissing: false },
  { no: 'QZHB0009', name: '白马井1号', type: '侧面标', water: '洋浦港', light: '闪红 4s', material: '钢质浮标', unitId: 'U-DZ', lng: 109.232, lat: 19.716, effective: '2025-01-10', status: '离线', attrMissing: false },
  { no: 'QZHB0010', name: '昌化江口1号', type: '专用标', water: '昌化江口', light: '莫尔斯 A', material: '钢质固定标', unitId: 'U-DZ', lng: 108.662, lat: 19.321, effective: '2024-07-18', status: '正常', attrMissing: true },
  { no: 'QZHB0011', name: '八所1号', type: '方位标', water: '八所港', light: '闪白 6s', material: '钢质固定标', unitId: 'U-DZ', lng: 108.612, lat: 19.102, effective: '2024-05-01', status: '正常', attrMissing: false },
  { no: 'QZHB0012', name: '三亚湾1号', type: '侧面标', water: '三亚湾', light: '闪红 3s', material: '钢质浮标', unitId: 'U-HK', lng: 109.472, lat: 18.236, effective: '2025-09-01', status: '已撤除', attrMissing: false }
]

export const TERMINALS = [
  { no: 'QT-2026001', beacon: 'QZHB0001', name: '海口湾1号终端', type: '北斗遥测', unitId: 'U-HK', onlineRate: 99.2, fault: 0, lastComm: '12-01 23:58' },
  { no: 'QT-2026002', beacon: 'QZHB0002', name: '秀英1号终端', type: '北斗遥测', unitId: 'U-HK', onlineRate: 98.4, fault: 0, lastComm: '12-01 23:57' },
  { no: 'QT-2026003', beacon: 'QZHB0003', name: '新海1号终端', type: '4G 遥测', unitId: 'U-HK', onlineRate: 97.1, fault: 1, lastComm: '12-01 23:58' },
  { no: 'QT-2026004', beacon: 'QZHB0004', name: '南港1号终端', type: '4G 遥测', unitId: 'U-HK', onlineRate: 62.5, fault: 2, lastComm: '11-28 03:47' },
  { no: 'QT-2026005', beacon: 'QZHB0005', name: '马村1号终端', type: '北斗遥测', unitId: 'U-CM', onlineRate: 96.3, fault: 0, lastComm: '12-01 23:56' },
  { no: 'QT-2026006', beacon: 'QZHB0006', name: '盈滨1号终端', type: '北斗遥测', unitId: 'U-CM', onlineRate: 95.8, fault: 0, lastComm: '12-01 23:58' },
  { no: 'QT-2026007', beacon: 'QZHB0007', name: '临高角1号终端', type: '4G 遥测', unitId: 'U-DZ', onlineRate: 71.2, fault: 3, lastComm: '11-30 21:12' },
  { no: 'QT-2026008', beacon: 'QZHB0008', name: '洋浦1号终端', type: '北斗遥测', unitId: 'U-DZ', onlineRate: 99.0, fault: 0, lastComm: '12-01 23:59' },
  { no: 'QT-2026009', beacon: 'QZHB0009', name: '白马井1号终端', type: '4G 遥测', unitId: 'U-DZ', onlineRate: 44.6, fault: 4, lastComm: '11-25 08:31' },
  { no: 'QT-2026010', beacon: 'QZHB0010', name: '昌化江口1号终端', type: '北斗遥测', unitId: 'U-DZ', onlineRate: 93.4, fault: 0, lastComm: '12-01 23:55' }
]

export const SHIPS = [
  { id: 'V-01', code: '琼海测01', name: '海测 01', type: '测量船', unitId: 'U-HK', trade: '测绘', attendance: 96.7, hours: 168, workQty: 3360, workUnit: 'km²', energy: 3.1, energyUnit: 'L/h', maint: 8.6, taskDone: 95.0, tasks: [19, 20] },
  { id: 'V-02', code: '琼海疏02', name: '海疏 02', type: '挖泥船', unitId: 'U-HK', trade: '疏浚', attendance: 92.0, hours: 216, workQty: 129600, workUnit: 'm³', energy: 6.4, energyUnit: 'L/h', maint: 12.4, taskDone: 93.8, tasks: [15, 16] },
  { id: 'V-03', code: '琼海疏03', name: '海疏 03', type: '挖泥船', unitId: 'U-DZ', trade: '疏浚', attendance: 88.3, hours: 180, workQty: 97200, workUnit: 'm³', energy: 6.8, energyUnit: 'L/h', maint: 15.2, taskDone: 90.0, tasks: [18, 20] },
  { id: 'V-04', code: '琼海标01', name: '海标 01', type: '航标船', unitId: 'U-HK', trade: '航标维护', attendance: 83.3, hours: 120, workQty: 68, workUnit: '座次', energy: 4.2, energyUnit: 'L/h', maint: 9.8, taskDone: 88.9, tasks: [16, 18] },
  { id: 'V-05', code: '琼海交01', name: '海交 01', type: '交通船', unitId: 'U-HK', trade: '交通保障', attendance: 100.0, hours: 96, workQty: 0, workUnit: '—', energy: 2.9, energyUnit: 'L/h', maint: 3.2, taskDone: 100.0, tasks: [12, 12] },
  { id: 'V-06', code: '琼海测02', name: '海测 02', type: '测量船', unitId: 'U-XW', trade: '测绘', attendance: 90.0, hours: 144, workQty: 2880, workUnit: 'km²', energy: 3.4, energyUnit: 'L/h', maint: 7.5, taskDone: 91.7, tasks: [11, 12] }
]

export const UNITS_OF_REPORT = UNITS
export const SEGMENTS_OF_REPORT = SEGMENTS
export const AREAS_OF_REPORT = AREAS
export const segmentLabel = segmentName
export const unitLabel = unitName
export const segOptions = SEGMENTS.map((s) => ({ value: s.id, label: s.name + '（' + s.code + '）' }))
export const unitOptions = UNITS.map((u) => ({ value: u.id, label: u.name }))
