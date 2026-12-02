// 5.2.1.8.1 巡查设备管理：设备档案的类型专属字段、接入字段、状态记录与维护记录
import { dayOffset } from './patrol-common.js'

// 设备类型专属字段（档案页按类型动态展示；监测设备必须有监测项目）
export const DEVICE_TYPE_FIELDS = {
  uav: [
    { label: '机型', key: 'model' },
    { label: '挂载设备', key: 'payload' },
    { label: '最大航时', key: 'endurance' },
    { label: '抗风等级', key: 'wind' }
  ],
  usv: [
    { label: '船型', key: 'model' },
    { label: '船长 / 型宽', key: 'size' },
    { label: '测绘设备', key: 'payload' },
    { label: '续航能力', key: 'endurance' }
  ],
  ship: [
    { label: '船名', key: 'model' },
    { label: '船籍港 / 总吨', key: 'size' },
    { label: '测绘设备', key: 'payload' },
    { label: '核定乘员', key: 'endurance' }
  ],
  terminal: [
    { label: '终端型号', key: 'model' },
    { label: '绑定人员', key: 'payload' },
    { label: '通信卡号', key: 'size' },
    { label: '采集能力', key: 'endurance' }
  ],
  monitor: [
    { label: '监测项目', key: 'monitorItem', required: true },
    { label: '安装位置', key: 'model' },
    { label: '采样频次', key: 'size' },
    { label: '供电方式', key: 'endurance' }
  ]
}

// 接入区：数据来源标识 / 可用字段 / 最后成功接收 / 数据状态
export const ACCESS_FIELD_LABEL = {
  aerial: '航拍影像', photo: '现场照片', depth: '水深值', section: '断面测点',
  terrain: '水下地形', flow: '流速流量', beacon: '航标状态'
}

// 每台设备的档案明细：typeFields 为类型专属取值，access 为接入区信息
const RAW_DETAILS = {
  'DV-UAV-01': {
    model: '大疆 M350 RTK', payload: '激光雷达 + 可见光云台', endurance: '42 min', wind: '7 级',
    access: { lastOkAt: dayOffset(0, 8, 45), fields: ['aerial', 'photo'], dataState: 'normal', gateway: '海口站采集网关', period: '实时回传' },
    remark: '承担秀英航道段航拍与浅点复核，作业时避让进出港船流。'
  },
  'DV-UAV-02': {
    model: '大疆 M30T', payload: '可见光 + 热成像', endurance: '38 min', wind: '6 级',
    access: { lastOkAt: dayOffset(-1, 15, 12), fields: ['aerial', 'photo'], dataState: 'normal', gateway: '海口站采集网关', period: '实时回传' },
    remark: '新港航道段周期巡查主力机，夜间试点计划使用。'
  },
  'DV-USV-01': {
    model: '单波束无人测量船', payload: '单波束测深仪 + 侧扫', endurance: '6 h', wind: '4 级',
    access: { lastOkAt: dayOffset(-2, 10, 31), fields: ['depth', 'section', 'photo'], dataState: 'normal', gateway: '澄迈站采集网关', period: '每 5 min' },
    remark: '马村航道段断面测量专用。'
  },
  'DV-SV-01': {
    model: '海测 01', payload: '多波束 + ADCP', endurance: '定员 8 人', wind: '',
    access: { lastOkAt: dayOffset(-3, 14, 9), fields: ['depth', 'section', 'terrain', 'flow'], dataState: 'normal', gateway: '海口站采集网关', period: '靠港后回传' },
    remark: '承担全辖区水深与水下地形复核。'
  },
  'DV-SV-02': {
    model: '海测 02', payload: '多波束', endurance: '定员 6 人', wind: '',
    access: { lastOkAt: dayOffset(-9, 11, 24), fields: ['depth', 'section'], dataState: 'stale', gateway: '儋州站采集网关（人工抄录）', period: '靠港后人工上传' },
    remark: '主机故障停航，维护中；修复前不得安排洋浦航道段测量任务。'
  },
  'DV-TM-01': {
    model: '华为 MatePad 11', payload: '林岸（海口站）', size: '138****2210', endurance: '照片 + 航标状态',
    access: { lastOkAt: dayOffset(0, 9, 13), fields: ['photo', 'beacon'], dataState: 'normal', gateway: '移动网络', period: '现场实时上传' },
    remark: '外业巡查人员随身终端，现场照片与打卡数据来源。'
  },
  'DV-TM-02': {
    model: '华为 MatePad 11', payload: '何川（澄迈站）', size: '137****9901', endurance: '照片',
    access: { lastOkAt: dayOffset(-4, 16, 40), fields: ['photo'], dataState: 'stale', gateway: '移动网络', period: '现场实时上传' },
    remark: '近 4 天未上报数据，需确认终端是否开机与同步。'
  },
  'DV-TM-03': {
    model: '荣耀 Pad 8', payload: '黄海（临高站）', size: '189****6633', endurance: '照片',
    access: { lastOkAt: null, fields: ['photo'], dataState: 'never', gateway: '未配置', period: '—' },
    remark: '备用终端未接入，临高站暂无可用巡检终端。'
  },
  'DV-MN-01': {
    model: 'K4+600 航道左侧', size: '每 30 min', endurance: '太阳能 + 蓄电池', monitorItem: '床面高程、回淤厚度',
    access: { lastOkAt: dayOffset(0, 6, 4), fields: ['terrain', 'depth'], dataState: 'normal', gateway: '监测站点平台', period: '每 30 min' },
    remark: '浅点带自动监测，回淤超 0.3 m 触发预警。'
  },
  'DV-MN-02': {
    model: '洋浦港池口门', size: '每 10 min', endurance: '市电', monitorItem: '潮位、流速',
    access: { lastOkAt: dayOffset(-6, 21, 3), fields: ['flow'], dataState: 'stale', gateway: '监测站点平台', period: '每 10 min' },
    remark: '通信模块故障，维护中；维修期间潮位以港调数据替代。'
  }
}

// 统一结构：类型专属字段收进 typeFields，接入区与备注独立
export const DEVICE_DETAILS = Object.fromEntries(Object.entries(RAW_DETAILS).map(([id, v]) => {
  const { access, remark, typeFields, ...rest } = v
  return [id, { typeFields: typeFields || rest, access: access || {}, remark: remark || '' }]
}))

// 状态记录：通信状态变化与上报情况，按时间倒序
export const STATE_LOGS = {
  'DV-UAV-01': [
    { at: dayOffset(0, 8, 45), comm: 'online', collectAt: dayOffset(0, 8, 42), reportAt: dayOffset(0, 8, 45), note: '任务 TK-20261201-01 起飞，航拍影像实时回传' },
    { at: dayOffset(-2, 16, 10), comm: 'online', collectAt: dayOffset(-2, 16, 2), reportAt: dayOffset(-2, 16, 6), note: '例行自检上传成功' },
    { at: dayOffset(-9, 9, 30), comm: 'stale', collectAt: dayOffset(-9, 9, 10), reportAt: dayOffset(-9, 11, 5), note: '基站信号弱，回传延迟约 2 h' },
    { at: dayOffset(-32, 10, 0), comm: 'online', collectAt: dayOffset(-32, 9, 40), reportAt: dayOffset(-32, 9, 44), note: '完成维护后重新接入' },
    { at: dayOffset(-32, 9, 40), comm: 'online', collectAt: null, reportAt: null, tag: '检修完成', note: '检修完成：更换减震球并完成航前检查；检查结果 试飞 12 min 正常；经办 王海' },
    { at: dayOffset(-34, 9, 0), comm: 'stale', collectAt: null, reportAt: null, tag: '登记维护', note: '登记维护：云台异响，预计 2026-10-30 18:00 恢复；关联任务 无；经办 王海' }
  ],
  'DV-SV-02': [
    { at: dayOffset(-9, 11, 24), comm: 'stale', collectAt: dayOffset(-9, 11, 20), reportAt: dayOffset(-9, 11, 24), note: '靠港人工上传最后一次测量数据' },
    { at: dayOffset(-22, 16, 0), comm: 'stale', collectAt: dayOffset(-22, 15, 30), reportAt: dayOffset(-22, 18, 0), note: '主机异响，暂停作业' }
  ],
  'DV-TM-02': [
    { at: dayOffset(-4, 16, 40), comm: 'stale', collectAt: dayOffset(-4, 16, 38), reportAt: dayOffset(-4, 16, 40), note: '最后一条现场照片回传' },
    { at: dayOffset(-11, 10, 15), comm: 'online', collectAt: dayOffset(-11, 10, 12), reportAt: dayOffset(-11, 10, 14), note: '驻场打卡正常' }
  ],
  'DV-TM-03': [
    { at: dayOffset(-58, 14, 20), comm: 'never', collectAt: null, reportAt: null, tag: '停用', note: '停用原因：长期未接入，改为临高站备用；经办 设备管理员；仅从派发列表移除，档案与历史保留' },
    { at: dayOffset(-60, 10, 0), comm: 'never', collectAt: null, reportAt: null, note: '入库登记为备用终端，未配置采集参数' }
  ],
  'DV-MN-02': [
    { at: dayOffset(-6, 21, 3), comm: 'stale', collectAt: dayOffset(-6, 21, 0), reportAt: dayOffset(-6, 21, 3), note: '通信模块掉线，最后一次潮位数据' },
    { at: dayOffset(-12, 15, 0), comm: 'online', collectAt: dayOffset(-12, 14, 50), reportAt: dayOffset(-12, 14, 54), note: '维护后恢复上报' }
  ]
}

export const DEFAULT_STATE_LOGS = [
  { at: dayOffset(-1, 7, 30), comm: 'online', collectAt: dayOffset(-1, 7, 28), reportAt: dayOffset(-1, 7, 31), note: '定时自检上报正常' },
  { at: dayOffset(-8, 17, 20), comm: 'online', collectAt: dayOffset(-8, 17, 10), reportAt: dayOffset(-8, 17, 14), note: '数据校验通过' }
]

// 维护记录：故障登记 → 检修完成
export const MAINT_RECORDS = {
  'DV-SV-02': [
    {
      id: 'MT-20261109-01', faultType: '主机故障', startAt: dayOffset(-22, 16, 0), expectAt: dayOffset(3, 18, 0),
      actualAt: null, reason: '主机第 3 缸异响并伴随机油压力低，需进厂大修',
      taskIds: ['TK-20261127-03'], attachments: [{ name: '主机故障诊断单.pdf', size: '0.8 MB' }],
      result: '', checkResult: '', by: '周洋', status: 'maintaining'
    },
    {
      id: 'MT-20260815-02', faultType: '测深仪校准超差', startAt: dayOffset(-108, 9, 0), expectAt: dayOffset(-104, 18, 0),
      actualAt: dayOffset(-103, 15, 20), reason: '换能器声速校准超差 0.12 m',
      taskIds: [], attachments: [{ name: '测深仪校准报告.pdf', size: '1.1 MB' }],
      result: '更换声速探头并重新校准', checkResult: '比对断面对照合格', by: '周洋', status: 'closed'
    }
  ],
  'DV-MN-02': [
    {
      id: 'MT-20261119-03', faultType: '通信模块故障', startAt: dayOffset(-12, 15, 0), expectAt: dayOffset(2, 18, 0),
      actualAt: null, reason: '4G 模块无法附着网络，供电正常',
      taskIds: [], attachments: [], result: '', checkResult: '', by: '周洋', status: 'maintaining'
    }
  ],
  'DV-UAV-01': [
    {
      id: 'MT-20261030-01', faultType: '云台异响', startAt: dayOffset(-34, 9, 0), expectAt: dayOffset(-32, 18, 0),
      actualAt: dayOffset(-32, 9, 40), reason: '云台减震球老化',
      taskIds: [], attachments: [{ name: '维护记录.jpg', size: '1.4 MB' }],
      result: '更换减震球并完成航前检查', checkResult: '试飞 12 min 正常', by: '王海', status: 'closed'
    }
  ],
  'DV-USV-01': [
    {
      id: 'MT-20261103-02', faultType: '电池续航下降', startAt: dayOffset(-28, 9, 0), expectAt: dayOffset(-28, 18, 0),
      actualAt: dayOffset(-27, 10, 10), reason: '电池组循环次数接近上限',
      taskIds: [], attachments: [], result: '更换电池组', checkResult: '续航恢复至 5.6 h', by: '何川', status: 'closed'
    }
  ]
}

export const FAULT_TYPES = [
  { value: 'power', label: '电源 / 电池故障' },
  { value: 'comm', label: '通信模块故障' },
  { value: 'sensor', label: '传感器 / 测深仪故障' },
  { value: 'host', label: '主机故障' },
  { value: 'gimbal', label: '云台 / 挂载故障' },
  { value: 'structure', label: '结构损坏' },
  { value: 'other', label: '其他' }
]
// 可关联的既有船舶 / 设备档案：选择后带出「档案编号（原档编号）」；已被占用的档案不可重复接入
export const VESSEL_ARCHIVES = [
  { id: 'AR-001', name: '测量船「海测 01」', type: 'ship', originNo: 'YJ-2023-0088', owner: '海口航道站', linkedDevice: 'DV-SV-01' },
  { id: 'AR-002', name: '测量船「海测 02」', type: 'ship', originNo: 'YJ-2023-0089', owner: '儋州航道站', linkedDevice: 'DV-SV-02' },
  { id: 'AR-003', name: '巡航艇「琼航巡 03」', type: 'ship', originNo: 'YJ-2022-0064', owner: '海口航道站', linkedDevice: '' },
  { id: 'AR-004', name: '无人机「大疆 M300」', type: 'uav', originNo: 'YJ-2024-0121', owner: '澄迈航道站', linkedDevice: '' },
  { id: 'AR-005', name: '无人船「海豚 01」', type: 'usv', originNo: 'YJ-2024-0140', owner: '临高航道站', linkedDevice: '' },
  { id: 'AR-006', name: '测量船「海测 03」', type: 'ship', originNo: 'YJ-2025-0012', owner: '海口航道站', linkedDevice: '' }
]

// 接入来源标识：接入区展示，新增/改档时用于「绑定冲突」校验
export const SOURCE_IDS = {
  'DV-UAV-01': 'SRC-HK-01/UAV-350-01',
  'DV-UAV-02': 'SRC-HK-01/UAV-30T-02',
  'DV-USV-01': 'SRC-CM-02/USV-01',
  'DV-SV-01': 'SRC-HK-01/SV-HC-01',
  'DV-SV-02': 'MAN-DZ-01/SV-HC-02',
  'DV-TM-01': 'SRC-MOB/TM-HK-01',
  'DV-TM-02': 'SRC-MOB/TM-CM-02',
  'DV-TM-03': '',
  'DV-MN-01': 'SRC-MON/HK-4600',
  'DV-MN-02': 'SRC-MON/DZ-WL01'
}

// 人工维护数值：人工录入不参与自动接收判定，仅作档案补充；每条附「录入人 + 录入日期」
export const MANUAL_VALUES = {
  'DV-SV-02': [
    { field: '声速校准值', value: '1502 m/s', by: '周洋', at: dayOffset(-9, 10, 40) },
    { field: '换能器吃水', value: '0.85 m', by: '周洋', at: dayOffset(-9, 10, 42) },
    { field: 'GNSS 天线高', value: '3.20 m', by: '何川', at: dayOffset(-30, 9, 20) }
  ],
  'DV-USV-01': [
    { field: 'GNSS 天线高', value: '1.15 m', by: '何川', at: dayOffset(-28, 9, 35) },
    { field: '电池循环次数', value: '286 次', by: '何川', at: dayOffset(-28, 9, 36) }
  ],
  'DV-TM-03': [
    { field: '终端编号', value: 'TM-LG-03', by: '黄海', at: dayOffset(-60, 10, 5) },
    { field: 'SIM 卡号', value: '未配置', by: '黄海', at: dayOffset(-60, 10, 6) }
  ]
}

