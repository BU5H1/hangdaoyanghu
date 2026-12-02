// 5.2.1.8.6 巡查报告自动生成：本页私有的模板、章节取数口径、版本流转与用章/报送登记
// 报告清单（REPORT_ROWS）、任务、事件、成果、航段一律引用 patrol-common.js，此文件只补出具记录，不复制台账。
import { dayOffset } from './patrol-common.js'

// 章节口径：与规格 6.2 组件B 一致。章节顺序、取数台账、取数字段由模板固定，不随筛选变化。
export const CHAPTER_LIB = [
  {
    key: 'overview', no: '一', title: '概况', source: '巡查计划 / 巡查任务台账',
    fields: '计划号与计划版本、任务数、航段里程、作业窗口、责任班组'
  },
  {
    key: 'route', no: '二', title: '实巡路线图', source: '巡查记录（轨迹与打卡点）',
    fields: '实巡起止时间、轨迹坐标基准、定位精度、打卡点数量'
  },
  {
    key: 'inspect', no: '三', title: '检查成果', source: '巡查记录 + 航道巡查成果资料归档台账',
    fields: '检查项结论、成果编号与版本、采集时间、平台接收时间'
  },
  {
    key: 'event', no: '四', title: '异常处置', source: '事件单 + 问题标准',
    fields: '事件编号、等级、对象/里程、销号状态、销号判定时点'
  },
  {
    key: 'attach', no: '五', title: '附件索引', source: '航道巡查成果资料归档台账（按版本引用）',
    fields: '成果版本、质量状态、归档状态、引用情况'
  }
]

// 报告模板：sections 决定正文包含哪些章节
export const REPORT_TEMPLATES = [
  {
    value: 'monthly', label: '航道养护巡查月报（标准版）',
    desc: '按月归集辖区各航段任务、记录、事件与成果，章节齐全，适用于月度例会与上级报送。',
    sections: ['overview', 'route', 'inspect', 'event', 'attach'],
    receiverHint: '海南省航道养护中心'
  },
  {
    value: 'special', label: '航段巡查专项报告（单次）',
    desc: '针对单一航段一轮巡查，突出现场发现与处置建议，附件按需附加。',
    sections: ['overview', 'route', 'inspect', 'event'],
    receiverHint: '航段所属航道站'
  },
  {
    value: 'quarterly', label: '季度巡查分析报告',
    desc: '季度内多航段横向对比，含问题分类统计与趋势说明，不附全量附件。',
    sections: ['overview', 'inspect', 'event', 'attach'],
    receiverHint: '海南省航道养护中心'
  }
]

// 报告周期（本演示以月为周期，季度报告取三个月合并口径）
export const REPORT_PERIODS = [
  { value: '2026-12', label: '2026 年 12 月（本期）', current: true },
  { value: '2026-11', label: '2026 年 11 月', current: false },
  { value: '2026-10', label: '2026 年 10 月', current: false }
]

// 报送接收单位与渠道（规格 6.2 组件F）
export const RECEIVERS = ['海南省航道养护中心', '海口航道站', '澄迈航道站', '儋州航道站']
export const SUBMIT_CHANNELS = [
  { value: 'online', label: '线上报送（接口直传）' },
  { value: 'exchange', label: '公文交换（电子文件）' },
  { value: 'manual', label: '线下报送（人工回执）' }
]

// 一键生成的分步提示（.pi-steps）
export const GEN_STEPS = ['核对参数', '归集数据', '校核版式', '版本与用章']

// 已出报告的出具记录：数据截止时间、版本流转、用章登记、报送记录。
// versions.at / seal.at / submits.at 均为时间戳，页面统一用 fmtDateTime 展示。
export const REPORT_FIXES = {
  'RPT-2026-11-001': {
    template: 'monthly',
    cutoffAt: dayOffset(-3, 18, 0),
    snapshotNo: 'SN-20261128-01',
    versions: [
      { version: 'V1', status: 'draft', at: dayOffset(-4, 9, 10), by: '周敏', note: '按 11 月任务范围生成初稿，数据快照未固定' },
      { version: 'V1', status: 'generated', at: dayOffset(-2, 16, 20), by: '周敏', note: '固定数据快照 SN-20261128-01，引用成果 5 件（含 2 个版本）' },
      { version: 'V1', status: 'sealed', at: dayOffset(-1, 10, 15), by: '陈曦', note: '用章登记完成，签章回执 YZ-20261129-07' }
    ],
    seal: {
      file: 'RPT-2026-11-001-V1-盖章件.pdf', unit: '海南省航道养护中心',
      by: '陈曦', at: dayOffset(-1, 10, 15), receipt: 'YZ-20261129-07'
    },
    submits: []
  },
  'RPT-2026-11-002': {
    template: 'special',
    cutoffAt: dayOffset(-6, 18, 0),
    snapshotNo: 'SN-20261125-02',
    versions: [
      { version: 'V2', status: 'draft', at: dayOffset(-6, 9, 20), by: '周敏', note: '洋浦航段专项，V1 结论被审核退回后重出 V2' },
      { version: 'V2', status: 'generated', at: dayOffset(-5, 10, 0), by: '周敏', note: '固定数据快照 SN-20261125-02，引用成果 2 件' },
      { version: 'V2', status: 'sealed', at: dayOffset(-4, 9, 30), by: '陈曦', note: '用章登记完成，签章回执 YZ-20261126-02' },
      { version: 'V2', status: 'submitted', at: dayOffset(-4, 15, 40), by: '黄海', note: '报送儋州航道站，公文交换渠道，已收回执' }
    ],
    seal: {
      file: 'RPT-2026-11-002-V2-盖章件.pdf', unit: '海南省航道养护中心',
      by: '陈曦', at: dayOffset(-4, 9, 30), receipt: 'YZ-20261126-02'
    },
    submits: [
      { unit: '儋州航道站', channel: 'exchange', at: dayOffset(-4, 15, 40), result: '已签收', receipt: 'HZ-20261126-03', by: '黄海' }
    ]
  },
  'RPT-2026-12-001': {
    template: 'monthly',
    cutoffAt: dayOffset(0, 18, 0),
    snapshotNo: '—',
    versions: [],
    seal: null,
    submits: []
  }
}

// 事件证据照片张数：同一事件多张照片在报告正文合并在同一行，不重复计数（规格 6.2 组件C）
export const EVENT_EVIDENCE = {
  'EV-20261201-01': 4,
  'EV-20261201-02': 2,
  'EV-20261130-03': 3,
  'EV-20261128-01': 5,
  'EV-20261127-02': 3,
  'EV-20261124-01': 4,
  'EV-20261122-02': 2,
  'EV-20261120-01': 3
}

// 未登记出具记录的报告使用的兜底口径（新建报告在本次会话内生成）
export const DEFAULT_FIX = {
  template: 'monthly',
  cutoffAt: dayOffset(0, 18, 0),
  snapshotNo: '—',
  versions: [],
  seal: null,
  submits: []
}
