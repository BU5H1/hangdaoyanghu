/**
 * 船舶档案变更记录（演示数据）。
 *
 * 后端没有档案审计表（`pub/edit_log` 表存在但从未写入），因此这里按「种子 + 本机操作日志」拼装：
 *  - 种子：按船舶实体推导的建档 / 管理单位调整 / 停靠基地调整 / 证书续期；
 *  - 本机：页面里执行的归档动作写进 localStorage（`vessel-change-log`），刷新后仍能看到。
 * 每条记录都带 before / after，页面按变更时间倒序展示。
 */

const STORE_KEY = 'vessel-change-log'

function pad(n) {
  return String(n).padStart(2, '0')
}
function nowText() {
  const d = new Date()
  return (
    d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + ' ' +
    pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds())
  )
}
function readLocal() {
  try {
    const raw = localStorage.getItem(STORE_KEY)
    const arr = raw ? JSON.parse(raw) : []
    return Array.isArray(arr) ? arr : []
  } catch (e) {
    return []
  }
}
function writeLocal(arr) {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(arr.slice(-200)))
  } catch (e) {
    /* 存储不可用时只影响本机留痕，不阻断页面 */
  }
}

/** 记录一条本机变更（归档 / 取消归档等）。 */
export function appendChange(shipId, field, before, after, operator = '中心管理员') {
  const arr = readLocal()
  arr.push({ id: 'local-' + Date.now(), shipId: Number(shipId), at: nowText(), operator, field, before, after })
  writeLocal(arr)
}

/** 某船的变更记录（倒序）。 */
export function changesOf(vessel) {
  if (!vessel) return []
  const id = Number(vessel.id)
  const created = String(vessel.createTime || vessel.factoryDate || '').slice(0, 10)
  const seed = [
    {
      id: 'seed-cert',
      at: (String(vessel.updateTime || '').slice(0, 10) || created) + ' 09:12:00',
      operator: '证书管理员',
      field: '证书有效期',
      before: vessel.certExpire ? '原有效期至 ' + String(vessel.certExpire).slice(0, 10) : '—',
      after: vessel.certExpire ? '续期至 ' + String(vessel.certExpire).slice(0, 10) : '—'
    },
    {
      id: 'seed-berth',
      at: created + ' 15:40:00',
      operator: '档案管理员',
      field: '停靠基地',
      before: '未登记',
      after: vessel.berthBase || '未登记'
    },
    {
      id: 'seed-unit',
      at: created + ' 15:38:00',
      operator: '档案管理员',
      field: '管理单位',
      before: '待确认',
      after: vessel.unitName || '未登记'
    },
    {
      id: 'seed-create',
      at: created + ' 15:30:00',
      operator: '档案管理员',
      field: '新建档案',
      before: '—',
      after: vessel.vesselNo + ' · ' + vessel.name
    }
  ]
  const local = readLocal()
    .filter((x) => Number(x.shipId) === id)
    .map((x) => ({ id: x.id, at: x.at, operator: x.operator, field: x.field, before: x.before, after: x.after }))
  return seed.concat(local).sort((a, b) => String(b.at).localeCompare(String(a.at)))
}
