/* 「实时动态与围栏」演示数据：接口给的是档案与历史位（2026-11-26 截止），
   这里补齐实时看板、围栏版本、告警核查、定位接入核验所需的演示字段。
   所有实时位、版本、告警处置时间均为示例数据，界面统一标注「示例数据」。 */

export const SAMPLE = '示例数据'

/* 授权管养范围（地图默认框定与「回到辖区」都用它） */
export const AUTH_REGION = {
  name: '琼州海峡授权管养范围',
  code: 'QZ-AUTH-01',
  polygon: [
    [108.25, 19.55], [108.95, 19.95], [109.55, 20.35], [110.05, 20.52],
    [110.62, 20.62], [111.32, 20.35], [111.28, 18.55], [110.6, 17.92],
    [109.5, 17.98], [108.55, 18.62], [108.25, 19.1]
  ]
}

/* 偏航判定用的已确认参考航线 */
export const REF_ROUTES = [
  { id: 'R1', name: '徐闻—海口主航线', points: [[110.24, 20.22], [110.26, 20.18], [110.295, 20.13], [110.325, 20.07], [110.335, 20.02]] },
  { id: 'R2', name: '海口湾进港航道', points: [[110.195, 20.125], [110.24, 20.095], [110.288, 20.052], [110.305, 20.02]] },
  { id: 'R3', name: '洋浦港进港航道', points: [[109.205, 19.72], [109.175, 19.795], [109.148, 19.855]] }
]

/* 链路状态：failed=true 时页面显示页级提示与上次成功更新时间 */
export const LINK_STATE = { failed: false, lastOkAt: '2026-11-30 00:58:12', channel: 'AIS / 北斗 / 定位终端' }

const NO_POS = [3, 6, 8, 17, 28]
const STALE = [4, 7, 12, 16, 21, 30, 33, 37]
const CHECK = [11, 19, 26, 35]

export function liveStatusOf(id) {
  if (NO_POS.indexOf(id) >= 0) return '暂无定位'
  if (STALE.indexOf(id) >= 0) return '已超时'
  if (CHECK.indexOf(id) >= 0) return '待核验'
  return '有效'
}

export const LIVE_STATUS_META = {
  有效: { color: '#01b27b', text: '有效' },
  已超时: { color: '#e6a23c', text: '已超时' },
  暂无定位: { color: '#909399', text: '暂无定位' },
  待核验: { color: '#f56c6c', text: '待核验' }
}

const pad = (n) => String(n).padStart(2, '0')
function fmt(d) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
}

/** 由接口实时位（已是 11-26 的历史位）生成演示用「当前」船位 */
export function liveFor(row, now) {
  const id = Number(row.shipId || row.id)
  const status = liveStatusOf(id)
  const base = { lng: Number(row.lon != null ? row.lon : row.lng), lat: Number(row.lat != null ? row.lat : row.lat) }
  const src = row.dataSource || (id % 3 === 0 ? '北斗' : id % 3 === 1 ? 'AIS' : '定位终端')
  if (status === '暂无定位') {
    return { status, lon: null, lat: null, heading: null, speed: null, source: src, collectAt: null, lastFixAt: fmt(new Date(now - (3 + (id % 5)) * 3600e3)), lastFixLon: base.lng, lastFixLat: base.lat }
  }
  if (status === '已超时') {
    return {
      status, lon: base.lng, lat: base.lat, heading: row.heading != null ? Number(row.heading) : null,
      speed: row.speed != null ? Number(row.speed) : null, source: src,
      collectAt: fmt(new Date(now - (35 + (id % 7) * 9) * 60e3)), lastFixAt: fmt(new Date(now - (35 + (id % 7) * 9) * 60e3)),
      lastFixLon: base.lng, lastFixLat: base.lat
    }
  }
  const jLng = (((id * 37) % 100) - 50) / 2600
  const jLat = (((id * 53) % 100) - 50) / 2600
  return {
    status,
    lon: +(base.lng + jLng).toFixed(5),
    lat: +(base.lat + jLat).toFixed(5),
    heading: status === '待核验' ? null : (row.heading != null ? Number(row.heading) : (id * 47) % 360),
    speed: status === '待核验' ? null : (row.speed != null ? Number(row.speed) : (id % 9)),
    source: src,
    collectAt: fmt(new Date(now - (40 + (id % 4) * 20) * 1000)),
    lastFixAt: fmt(new Date(now - (40 + (id % 4) * 20) * 1000)),
    lastFixLon: base.lng, lastFixLat: base.lat
  }
}

/* 围栏版本与规则补充（键为接口围栏 id） */
export const FENCE_EXTRA = {
  1: { objects: '琼港航海口005 等 4 艘', version: 'v3', stage: '生效', trigger: '进入即触发', confirmRule: '连续 2 个定位点（≈60 s）', recoverRule: '离开边界 200 m 且持续 120 s', notify: '值班室短信 · 平台弹窗 · 船端语音', owner: '通航值班室', updatedAt: '2026-11-28 09:12', versions: 3 },
  2: { objects: '琼港航海口006 等 3 艘', version: 'v2', stage: '生效', trigger: '离开即触发', confirmRule: '持续离开 120 s', recoverRule: '回到区内 300 m 且持续 180 s', notify: '平台弹窗 · 邮件', owner: '养护科', updatedAt: '2026-11-25 15:40', versions: 2 },
  3: { objects: '琼港航海口201 等 2 艘', version: 'v1', stage: '已发布待生效', trigger: '进入即触发', confirmRule: '连续 2 个定位点', recoverRule: '离开边界 200 m', notify: '值班室短信', owner: '通航值班室', updatedAt: '2026-11-29 17:05', versions: 1 },
  4: { objects: '琼港航儋州701 等 3 艘', version: 'v4', stage: '生效', trigger: '进入即触发', confirmRule: '连续 3 个定位点（≈90 s）', recoverRule: '离开边界 300 m 且持续 180 s', notify: '值班室短信 · 平台弹窗', owner: '洋浦值守点', updatedAt: '2026-11-27 11:20', versions: 4 },
  5: { objects: '琼港航海口101 等 6 艘', version: 'v6', stage: '生效', trigger: '偏航触发', confirmRule: '偏离参考航线 > 500 m 持续 60 s', recoverRule: '回到航线 200 m 内持续 120 s', notify: '平台弹窗', owner: '调度中心', updatedAt: '2026-11-26 08:35', versions: 6 },
  6: { objects: '琼港航东方501 等 2 艘', version: 'v2', stage: '生效', trigger: '偏航触发', confirmRule: '偏离 > 800 m 持续 60 s', recoverRule: '回到航线 200 m 内', notify: '平台弹窗', owner: '八所值守点', updatedAt: '2026-11-22 14:10', versions: 2 },
  7: { objects: '琼港航三亚001 等 5 艘', version: 'v1', stage: '生效', trigger: '进入即触发', confirmRule: '连续 2 个定位点', recoverRule: '离开边界 300 m', notify: '平台弹窗', owner: '三亚值守点', updatedAt: '2026-11-20 10:00', versions: 1 },
  8: { objects: '琼港航海口008 等 2 艘', version: 'v2', stage: '已停用', trigger: '离开即触发', confirmRule: '持续离开 120 s', recoverRule: '回到区内 300 m', notify: '平台弹窗 · 邮件', owner: '养护科', updatedAt: '2026-11-18 09:30', versions: 2 }
}

/* 原型补充的两条围栏：草稿与已过期（示例数据，不入接口） */
export const FENCE_MOCK_ROWS = [
  {
    id: 'M9', fenceNo: 'WL2026112609', name: '海口湾临时疏浚作业区', fenceType: 'forbidden', shape: 'polygon',
    ruleMode: 'intrude', workArea: '海口湾', points: '[[110.235, 20.03], [110.275, 20.03], [110.275, 20.062], [110.235, 20.062]]',
    centerLng: 110.255, centerLat: 20.046, corridorM: 0, areaSqkm: 7.2, alertLevel: 'warn',
    validFrom: '2026-12-05', validTo: '2027-01-31', status: 'draft', unitName: '海口养护中心',
    remark: '示例数据：待发布草稿，尚未参与判定'
  },
  {
    id: 'M10', fenceNo: 'WL2026112610', name: '铺前湾养殖区警戒线', fenceType: 'custom', shape: 'polygon',
    ruleMode: 'intrude', workArea: '琼州海峡', points: '[[110.53, 19.18], [110.59, 19.18], [110.59, 19.24], [110.53, 19.24]]',
    centerLng: 110.56, centerLat: 19.21, corridorM: 0, areaSqkm: 21.3, alertLevel: 'normal',
    validFrom: '2026-01-01', validTo: '2026-10-31', status: 'expired', unitName: '文昌养护中心',
    remark: '示例数据：有效期已结束，历史告警仍可查'
  }
]

export const FENCE_MOCK_EXTRA = {
  M9: { objects: '琼港航海口301 等 3 艘', version: 'v0.3 草稿', stage: '草稿', trigger: '进入即触发', confirmRule: '连续 2 个定位点', recoverRule: '离开边界 200 m', notify: '值班室短信', owner: '海口养护中心', updatedAt: '2026-11-30 00:20', versions: 0 },
  M10: { objects: '琼港航文昌201 等 2 艘', version: 'v5', stage: '已过期', trigger: '进入即触发', confirmRule: '连续 2 个定位点', recoverRule: '离开边界 200 m', notify: '平台弹窗', owner: '文昌养护中心', updatedAt: '2026-10-31 23:59', versions: 5 }
}

/* 告警补充：首次/最近触发、定位质量、规则版本、通知与处置时间线 */
export const ALARM_EXTRA = {
  1: {
    firstTime: '2026-11-26 16:18:00', lastTime: '2026-11-26 16:24:00', count: 4,
    quality: 'AIS · 精度 ±8 m · 采集间隔 30 s', ruleVersion: 'v3',
    notifications: [{ target: '通航值班室短信', status: '已送达', time: '2026-11-26 16:18:12' }, { target: '平台弹窗', status: '已送达', time: '2026-11-26 16:18:05' }],
    timeline: [{ time: '2026-11-26 16:18:00', text: '规则命中：进入作业禁区（禁区在内触发）', by: '系统' }]
  },
  2: {
    firstTime: '2026-11-26 16:04:00', lastTime: '2026-11-26 16:19:00', count: 2,
    quality: 'AIS · 精度 ±10 m · 采集间隔 30 s', ruleVersion: 'v3',
    notifications: [{ target: '通航值班室短信', status: '已送达', time: '2026-11-26 16:04:11' }],
    timeline: [{ time: '2026-11-26 16:04:00', text: '规则命中：进入作业禁区', by: '系统' }, { time: '2026-11-26 16:12:30', text: '签收', by: '王航海' }, { time: '2026-11-26 16:19:00', text: '核查结束：现场为航道测量作业，已补办进入报备，误报关闭', by: '王航海' }]
  },
  3: {
    firstTime: '2026-11-26 15:49:00', lastTime: '2026-11-26 15:58:00', count: 3,
    quality: '北斗 · 精度 ±12 m · 采集间隔 60 s', ruleVersion: 'v2',
    notifications: [{ target: '平台弹窗', status: '已送达', time: '2026-11-26 15:49:06' }, { target: '养护科邮件', status: '失败待重试', time: '2026-11-26 15:49:20' }],
    timeline: [{ time: '2026-11-26 15:49:00', text: '规则命中：离开安全作业区', by: '系统' }]
  },
  4: {
    firstTime: '2026-11-26 15:35:00', lastTime: '2026-11-26 15:41:00', count: 2,
    quality: '定位终端 · 精度 ±15 m · 采集间隔 60 s', ruleVersion: 'v2',
    notifications: [{ target: '平台弹窗', status: '已送达', time: '2026-11-26 15:35:04' }],
    timeline: [{ time: '2026-11-26 15:35:00', text: '规则命中：离开安全作业区', by: '系统' }, { time: '2026-11-26 15:41:00', text: '核查结束：设备漂移导致误报，关闭事件', by: '陈调度' }]
  },
  5: {
    firstTime: '2026-11-26 16:08:00', lastTime: '2026-11-26 16:16:00', count: 3,
    quality: 'AIS · 精度 ±9 m · 采集间隔 30 s', ruleVersion: 'v4',
    notifications: [{ target: '洋浦值守点短信', status: '已送达', time: '2026-11-26 16:08:15' }],
    timeline: [{ time: '2026-11-26 16:08:00', text: '规则命中：进入危险品锚地禁区', by: '系统' }]
  },
  6: {
    firstTime: '2026-11-26 15:57:00', lastTime: '2026-11-26 16:05:00', count: 2,
    quality: '北斗 · 精度 ±11 m · 采集间隔 60 s', ruleVersion: 'v6',
    notifications: [{ target: '平台弹窗', status: '已送达', time: '2026-11-26 15:57:09' }, { target: '调度中心短信', status: '已送达', time: '2026-11-26 15:57:12' }],
    timeline: [{ time: '2026-11-26 15:57:00', text: '规则命中：偏离参考航线 620 m', by: '系统' }]
  },
  7: {
    firstTime: '2026-11-26 15:42:00', lastTime: '2026-11-26 15:52:00', count: 1,
    quality: 'AIS · 精度 ±8 m · 采集间隔 30 s', ruleVersion: 'v6',
    notifications: [{ target: '平台弹窗', status: '已送达', time: '2026-11-26 15:42:03' }],
    timeline: [{ time: '2026-11-26 15:42:00', text: '规则命中：偏离参考航线 780 m', by: '系统' }, { time: '2026-11-26 15:52:00', text: '核查结束：避让渔船临时偏航，已恢复正常', by: '李值班' }]
  },
  8: {
    firstTime: '2026-11-26 15:23:00', lastTime: '2026-11-26 15:31:00', count: 2,
    quality: '定位终端 · 精度 ±14 m · 采集间隔 60 s', ruleVersion: 'v2',
    notifications: [{ target: '平台弹窗', status: '已送达', time: '2026-11-26 15:23:07' }],
    timeline: [{ time: '2026-11-26 15:23:00', text: '规则命中：偏离参考航线 860 m', by: '系统' }]
  },
  9: {
    firstTime: '2026-11-26 15:16:00', lastTime: '2026-11-26 15:22:00', count: 1,
    quality: '北斗 · 精度 ±10 m · 采集间隔 60 s', ruleVersion: 'v1',
    notifications: [{ target: '平台弹窗', status: '已送达', time: '2026-11-26 15:16:05' }],
    timeline: [{ time: '2026-11-26 15:16:00', text: '规则命中：进入三亚湾休闲水域围栏', by: '系统' }]
  }
}

/* 事件类型中文与处置状态映射（接口 status: pending / handled / ignored） */
export const ALARM_TYPE_LABEL = { intrude: '进入作业禁区', breach: '离开安全作业区', deviate: '偏离参考航线' }
export const ALARM_STATUS_LABEL = { pending: '待确认', checking: '核查中', handled: '已关闭', ignored: '已关闭' }
export const ALARM_LEVEL_LABEL = { serious: '严重', warn: '警告', normal: '提示' }

/* 定位接入核验：标识关联与待核验报文 */
export const BINDINGS = [
  { id: 'BD-01', source: 'AIS', extId: '413856201', vesselName: '琼港航海口005', vesselNo: 'QZCB0001', validFrom: '2026-01-01 00:00', validTo: '长期有效', lastRecv: '2026-11-30 00:59:41', status: '有效' },
  { id: 'BD-02', source: '北斗', extId: 'BD-2026-0071', vesselName: '琼港航海口006', vesselNo: 'QZCB0002', validFrom: '2026-03-01 00:00', validTo: '2027-02-28 23:59', lastRecv: '2026-11-30 00:58:12', status: '有效' },
  { id: 'BD-03', source: '定位终端', extId: 'QZDW0001', vesselName: '琼港航海口008', vesselNo: 'QZCB0005', validFrom: '2025-06-01 00:00', validTo: '2026-12-31 23:59', lastRecv: '2026-11-30 00:57:03', status: '有效' },
  { id: 'BD-04', source: 'AIS', extId: '413856233', vesselName: '琼港航海安302', vesselNo: 'QZCB0004', validFrom: '2026-02-01 00:00', validTo: '2026-12-01 00:00', lastRecv: '2026-11-30 00:56:20', status: '即将到期' },
  { id: 'BD-05', source: '北斗', extId: 'BD-2026-0099', vesselName: '琼港航儋州701', vesselNo: 'QZCB0015', validFrom: '2026-05-01 00:00', validTo: '2027-04-30 23:59', lastRecv: '2026-11-30 00:59:02', status: '有效' },
  { id: 'BD-06', source: 'AIS', extId: '413856277', vesselName: '琼港航海口101', vesselNo: 'QZCB0011', validFrom: '2026-04-01 00:00', validTo: '2027-03-31 23:59', lastRecv: '2026-11-30 00:55:48', status: '已失效（历史）' }
]

export const RAW_MESSAGES = [
  { id: 'RM-01', source: 'AIS', extId: '413856901', reason: '未匹配', recvAt: '2026-11-30 00:59:12', sample: 'MMSI=413856901 · 航速 8.2 kn · 航向 042° · 采集 00:59:10', action: '关联' },
  { id: 'RM-02', source: '北斗', extId: 'BD-2026-0120', reason: '重复关联', recvAt: '2026-11-30 00:58:40', sample: '终端号=BD-2026-0120 · 已关联 琼港航海口301（同源同时段）', action: '查看详情' },
  { id: 'RM-03', source: 'AIS', extId: '413856902', reason: '未匹配', recvAt: '2026-11-30 00:57:55', sample: 'MMSI=413856902 · 航速 0.4 kn · 航向 180°', action: '关联' },
  { id: 'RM-04', source: '定位终端', extId: 'QZDW0097', reason: '质量异常', recvAt: '2026-11-30 00:57:20', sample: '经纬度跳变 4.8 km · HDOP 6.2 · 时钟偏差 95 s', action: '查看详情' },
  { id: 'RM-05', source: '北斗', extId: 'BD-2026-0135', reason: '未匹配', recvAt: '2026-11-30 00:56:38', sample: '终端号=BD-2026-0135 · 报文类型 0x03 · 采集 00:56:30', action: '关联' },
  { id: 'RM-06', source: 'AIS', extId: '413856903', reason: '重复关联', recvAt: '2026-11-30 00:55:47', sample: 'MMSI=413856903 · 与 琼港航海安601 重叠 12 分钟', action: '查看详情' },
  { id: 'RM-07', source: 'AIS', extId: '413856904', reason: '质量异常', recvAt: '2026-11-30 00:54:30', sample: '越出授权范围（18.02N）· 采集时间晚于接收时间 3 分钟', action: '查看详情' },
  { id: 'RM-08', source: '定位终端', extId: 'QZDW0102', reason: '未匹配', recvAt: '2026-11-30 00:53:12', sample: '设备号=QZDW0102 · 电量 18% · 采集 00:53:02', action: '关联' }
]

/* 告警详情里的前后轨迹（接口只给触发点，这里补成可回放的片段） */
export function trackNear(lon, lat, n, dir, step) {
  const out = []
  for (let i = 0; i < n; i += 1) {
    const k = dir * (i + 1)
    out.push([+(lon + k * step).toFixed(5), +(lat + k * step * 0.45).toFixed(5)])
  }
  return out
}
