/**
 * 船舶使用记录（演示数据）。
 *
 * 真实数据由两类来源拼装：
 *  - 定位轨迹（`/api/shp/track?shipId=…`）：按天聚合成一次「出船使用」，给出起止时间、时长与里程；
 *  - 养护日志（`/api/base/maintain-record?objectType=船舶`）：没有轨迹的船退化为日志记录，并标注缺失项。
 *
 * 负责人 / 使用人 / 用途目前没有接口字段，用本文件的 USAGE_META 补；缺哪项就写进 missing，
 * 页面必须把缺失原因显示出来，而不是留白。
 */

/** 每条船的演示人员与用途；故意让部分船缺负责人，用来展示「缺失原因」。 */
const USAGE_META = {
  1: { principal: '陈海东', operator: '林志强', purpose: '航道巡检' },
  2: { principal: '王振宇', operator: '周立', purpose: '航标维护运输' },
  3: { principal: '', operator: '黄开明', purpose: '水上测量' },
  4: { principal: '李国栋', operator: '陈伟', purpose: '应急值守' },
  5: { principal: '许明文', operator: '', purpose: '疏浚作业' },
  6: { principal: '', operator: '', purpose: '航标巡检' },
  7: { principal: '陈海东', operator: '林志强', purpose: '航道巡查' },
  8: { principal: '吴海涛', operator: '郑康', purpose: '船闸引航' }
}

const MISSING_REASON = {
  principal: '负责人未登记（船员档案未关联）',
  operator: '使用人未登记（当班记录未录入）',
  mileage: '轨迹点不足 2 个，无法计算里程',
  track: '该时段无定位轨迹（终端未上报）'
}

function pad(n) {
  return String(n).padStart(2, '0')
}
function dayKey(t) {
  return String(t || '').slice(0, 10)
}
function hhmm(t) {
  const s = String(t || '')
  return s.length >= 16 ? s.slice(11, 16) : '—'
}
/** 两个经纬度之间的球面距离（km）。 */
function haversine(a, b) {
  const R = 6371
  const toRad = (d) => (d * Math.PI) / 180
  const dLat = toRad(Number(b.lat) - Number(a.lat))
  const dLon = toRad(Number(b.lon) - Number(a.lon))
  const la1 = toRad(Number(a.lat))
  const la2 = toRad(Number(b.lat))
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(la1) * Math.cos(la2) * Math.sin(dLon / 2) ** 2
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)))
}

/**
 * 把某船的轨迹点聚合成按天的使用记录。
 * @param {object} vessel 船舶实体
 * @param {Array} points 轨迹点（collectAt/lon/lat）
 * @param {Array} maintainRecords 该船的养护日志
 * @param {string[]} [range] ['YYYY-MM-DD','YYYY-MM-DD']
 */
export function buildUsage(vessel, points, maintainRecords, range) {
  const meta = USAGE_META[Number(vessel.id)] || {}
  const rows = []
  const byDay = new Map()
  ;(points || [])
    .slice()
    .sort((a, b) => String(a.collectAt).localeCompare(String(b.collectAt)))
    .forEach((p) => {
      const d = dayKey(p.collectAt)
      if (!d) return
      if (range && range[0] && d < range[0]) return
      if (range && range[1] && d > range[1]) return
      if (!byDay.has(d)) byDay.set(d, [])
      byDay.get(d).push(p)
    })

  byDay.forEach((list, date) => {
    const from = list[0]
    const to = list[list.length - 1]
    const startAt = String(from.collectAt || '')
    const endAt = String(to.collectAt || '')
    const ms = new Date(endAt.replace(' ', 'T')) - new Date(startAt.replace(' ', 'T'))
    const duration = Number.isFinite(ms) && ms > 0 ? ms / 3600000 : null
    let mileage = null
    if (list.length >= 2) {
      mileage = 0
      for (let i = 1; i < list.length; i += 1) {
        const seg = haversine(list[i - 1], list[i])
        if (Number.isFinite(seg)) mileage += seg
      }
    }
    const missing = []
    if (!meta.principal) missing.push({ field: '负责人', reason: MISSING_REASON.principal })
    if (!meta.operator) missing.push({ field: '使用人', reason: MISSING_REASON.operator })
    if (mileage === null) missing.push({ field: '里程', reason: MISSING_REASON.mileage })
    rows.push({
      key: 'track-' + date,
      date,
      startAt,
      endAt,
      startText: hhmm(startAt),
      endText: hhmm(endAt),
      duration,
      mileage,
      principal: meta.principal || '',
      operator: meta.operator || '',
      purpose: meta.purpose || '航道巡检',
      source: '定位轨迹',
      link: { path: '/vessel-map', query: { shipName: vessel.name } },
      missing,
      points: list.length
    })
  })

  // 没有轨迹：用养护日志兜底，并明确标出缺失项，避免看起来「没有数据」。
  if (!rows.length) {
    ;(maintainRecords || []).forEach((r) => {
      const date = String(r.maintainDate || '').slice(0, 10)
      if (!date) return
      if (range && range[0] && date < range[0]) return
      if (range && range[1] && date > range[1]) return
      rows.push({
        key: 'log-' + r.id,
        date,
        startAt: date,
        endAt: date,
        startText: date,
        endText: date,
        duration: null,
        mileage: null,
        principal: '',
        operator: '',
        purpose: r.recordName || '养护作业',
        source: '养护日志',
        link: null,
        missing: [
          { field: '使用起止', reason: '养护日志只有日期，没有起止时刻' },
          { field: '时长', reason: '养护日志不记录作业时长' },
          { field: '里程', reason: '养护日志不记录航行里程' },
          { field: '轨迹', reason: MISSING_REASON.track },
          { field: '负责人', reason: MISSING_REASON.principal },
          { field: '使用人', reason: MISSING_REASON.operator }
        ],
        points: 0
      })
    })
  }

  rows.sort((a, b) => String(b.startAt).localeCompare(String(a.startAt)))
  return rows
}

/** 使用记录筛选默认区间：近 30 天（含当天）。 */
export function defaultUsageRange(now = new Date()) {
  const end = new Date(now)
  const start = new Date(now)
  start.setDate(start.getDate() - 29)
  const f = (d) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate())
  return [f(start), f(end)]
}

export { MISSING_REASON }
