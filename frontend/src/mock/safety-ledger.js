/**
 * 船舶安全检查台账 · 演示数据层
 *
 * 为什么在前端：
 * 后端 mro_safety_check / mro_safety_check_item 只有检查单与检查项的基础列，
 * 没有整改时间线、复查意见、证据附件、隐患编号、归档态、导出快照这些列；
 * mro_safety_check_item 的 remark 也只有 255 字符。说明里要求的
 * 「待整改 / 待复查 / 整改退回 / 已销号」「检查项目 → 隐患 → 复查」三级过程
 * 只能放在前端维护：首次打开用后端 60 张检查单 + 240 个检查项做种子，
 * 之后所有新增、整改提交、复查销号都写 localStorage（key: yh_safety_ledger_v1），
 * 刷新与切页不丢，也不会污染后端演示库。
 *
 * 派生口径（列表、看板、导出共用同一份计算）：
 * - 隐患数 = 该检查单下的隐患条数；未闭环数 = 状态不是「已销号」的条数。
 * - 逾期 = 整改期限早于今天且未销号（不看检查单状态，草稿单的隐患不参与逾期）。
 * - 检查单状态：草稿保持；归档保持；其余按隐患推导——有待复查 → 复查中，
 *   有未销号（待整改 / 整改退回）→ 整改中，全部销号 → 已闭环。
 */
import { crud } from '../api'

const STORE_KEY = 'yh_safety_ledger_v1'

export const CHECK_STATUS = ['草稿', '整改中', '复查中', '已闭环', '已归档']
export const ITEM_RESULTS = ['符合', '不符合', '不适用', '未检']
export const HAZARD_STATUS = ['待整改', '待复查', '整改退回', '已销号']
export const HAZARD_LEVELS = ['低', '中', '高']
export const CHECK_TYPES = ['日常检查', '专项检查', '年度检查']
export const CATEGORY_ORDER = ['主机系统', '辅机设备', '导航设备', '助航设施', '船体结构', '其他']

const CATEGORY_BY_ITEM = {
  主机运行工况: '主机系统',
  辅机与电站: '辅机设备',
  舵机与操舵装置: '辅机设备',
  锚泊设备: '船体结构',
  消防救生设备: '其他',
  航行信号灯与号型: '导航设备',
  'AIS 与北斗终端': '导航设备',
  船体结构与水密: '船体结构',
  防污染设备: '其他',
  值班与记录: '其他',
  应急演练落实: '其他',
  证书与船员配备: '其他'
}

const state = {
  checks: [],
  loaded: false,
  loading: null,
  source: '' // seed | local
}

/* ------------------------------------------------------------------ 工具 */

function pad(n) { return n < 10 ? '0' + n : String(n) }

export function nowStamp() {
  const d = new Date()
  return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + ' ' +
    pad(d.getHours()) + ':' + pad(d.getMinutes())
}

export function today() {
  const d = new Date()
  return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate())
}

export function addDays(date, n) {
  const d = new Date(String(date).replace(/-/g, '/') + ' 00:00:00')
  d.setDate(d.getDate() + n)
  return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate())
}

export function isBefore(date, base) { return !!date && String(date) < String(base || today()) }

export function currentUser() {
  try {
    const u = JSON.parse(localStorage.getItem('yh_user') || '{}') || {}
    return {
      id: u.id || 0,
      account: u.username || 'guest',
      name: u.realName || u.username || '未登录用户',
      dept: u.deptName || ''
    }
  } catch (e) {
    return { id: 0, account: 'guest', name: '未登录用户', dept: '' }
  }
}

/** 演示权限：admin / 中心管理员 可登记检查、提交、整改、复查、导出；其余只读。 */
export function permissions() {
  const u = currentUser()
  const full = u.account === 'admin' || u.name === '中心管理员'
  return {
    create: full,
    edit: full,
    submit: full,
    rectify: full,
    recheck: full,
    export: full
  }
}

function uid(prefix) {
  return prefix + Date.now().toString(36) + Math.random().toString(36).slice(2, 6)
}

function categoryOf(itemName) {
  return CATEGORY_BY_ITEM[itemName] || '其他'
}

/* ------------------------------------------------------------- 种子 → 模型 */

function logOf(at, by, action, text, evidence) {
  return { at: at || '', by: by || '—', action, text: text || '', evidence: evidence || [] }
}

function seedHazard(check, item, seq) {
  const status = item.itemStatus === '复查通过'
    ? '已销号'
    : item.itemStatus === '已整改'
      ? '待复查'
      : '待整改'
  const logs = []
  if (item.rectifyResult) {
    logs.push(logOf(
      (item.rectifyDate || check.checkDate) + ' 15:20',
      item.rectifyOwner || '—',
      '提交整改',
      item.rectifyResult
    ))
  }
  if (item.recheckResult === '通过') {
    logs.push(logOf(item.recheckAt || (check.closeDate || check.checkDate) + ' 09:20', item.rechecker || '机务科复查员', '复查通过', '复查通过并销号。'))
  }
  return {
    id: 'HZ' + item.id,
    hazardNo: 'YH' + String(seq).padStart(4, '0'),
    itemId: 'IT' + item.id,
    content: item.hazardName || item.itemName,
    part: item.itemName,
    level: item.riskLevel || '中',
    basis: check.standardRef || '《航道养护船舶安全检查规程》',
    advice: '按整改要求处理并留存照片、试验记录等证据。',
    owner: item.rectifyOwner || '轮机长 张伟',
    dueDate: item.rectifyDeadline || addDays(check.checkDate, 15),
    status,
    attachments: [],
    createdAt: check.checkDate + ' 10:30',
    closedAt: status === '已销号' ? (item.recheckAt || check.closeDate || '') : '',
    logs
  }
}

function seedCheck(c, items, seqStart) {
  const list = items.map((it, idx) => {
    const result = it.checkResult === '合格' ? '符合' : it.checkResult === '不适用' ? '不适用' : '不符合'
    const hz = result === '不符合' ? seedHazard(c, it, seqStart + idx) : null
    return {
      id: 'IT' + it.id,
      category: categoryOf(it.itemName),
      content: it.itemName,
      result,
      note: result === '不适用' ? '本船未配置该类设备，本次不检查。' : (it.issueDesc || ''),
      evidence: [],
      hazardId: hz ? hz.id : '',
      hazard: hz
    }
  })
  const hazards = list.filter((x) => x.hazard).map((x) => x.hazard)
  const raw = c.status
  const seedStatus = raw === '草稿' ? '草稿' : raw === '已作废' ? '已归档' : '整改中'
  return {
    id: 'C' + c.id,
    checkNo: c.checkNo,
    shipId: c.shipId,
    shipName: c.shipName,
    vesselNo: c.vesselNo || '',
    vesselType: c.vesselType || '',
    unitName: c.unitName || '',
    checkType: c.checkType || '日常检查',
    checkDate: c.checkDate,
    checkTime: (c.checkDate || '') + ' 09:00',
    place: c.checkOrg ? c.checkOrg + ' 机舱与甲板' : '船舶停泊码头',
    checkers: c.checkers || '',
    checkOrg: c.checkOrg || '',
    basis: c.standardRef || '《航道养护船舶安全检查规程》(2024)',
    standardRef: c.standardRef || '',
    draftItems: list.filter((x) => !x.hazard),
    items: list,
    hazards,
    archived: raw === '已作废',
    seedStatus,
    status: seedStatus,
    closeDate: c.closeDate || '',
    attachment: c.attachment || '',
    createdAt: (c.createTime || c.checkDate) + '',
    updatedAt: c.updateTime || (c.checkDate + ' 09:00')
  }
}

function deriveStatus(check) {
  if (check.archived) return '已归档'
  if (check.status === '草稿') return '草稿'
  if (!check.hazards.length) return '已闭环'
  const open = check.hazards.filter((h) => h.status !== '已销号')
  if (!open.length) return '已闭环'
  if (open.some((h) => h.status === '待复查')) return '复查中'
  return '整改中'
}

/** 隐患集合的统计口径（列表 chips、详情进度、导出统计共用）。 */
export function hazardStats(hazards, base) {
  const at = base || today()
  const out = { total: 0, fixing: 0, rechecking: 0, closed: 0, overdue: 0, open: 0 }
  ;(hazards || []).forEach((h) => {
    out.total++
    if (h.status === '已销号') { out.closed++; return }
    out.open++
    if (h.status === '待复查') out.rechecking++
    else out.fixing++
    if (h.dueDate && h.dueDate < at) out.overdue++
  })
  return out
}

/** 检查单上的「整改 a / 复查 b」并行数量。 */
export function checkProgress(check) {
  return hazardStats(check.hazards)
}

function toStoreRow(check) {
  return {
    id: check.id,
    checkNo: check.checkNo,
    shipId: check.shipId,
    shipName: check.shipName,
    vesselNo: check.vesselNo,
    vesselType: check.vesselType,
    unitName: check.unitName,
    checkType: check.checkType,
    checkDate: check.checkDate,
    checkTime: check.checkTime,
    place: check.place,
    checkers: check.checkers,
    checkOrg: check.checkOrg,
    basis: check.basis,
    standardRef: check.standardRef,
    items: check.items,
    hazards: check.hazards,
    archived: check.archived,
    status: check.status,
    closeDate: check.closeDate,
    attachment: check.attachment,
    createdAt: check.createdAt,
    updatedAt: check.updatedAt
  }
}

function fromStoreRow(row) {
  return {
    ...row,
    items: (row.items || []).map((it) => ({ ...it })),
    hazards: (row.hazards || []).map((h) => ({ ...h, logs: (h.logs || []).slice() })),
    draftItems: []
  }
}

/* --------------------------------------------------------------- 载入与缓存 */

function readCache() {
  try {
    const raw = localStorage.getItem(STORE_KEY)
    if (!raw) return null
    const data = JSON.parse(raw)
    if (!data || !Array.isArray(data.checks)) return null
    return data
  } catch (e) {
    return null
  }
}

function writeCache() {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify({ v: 1, at: nowStamp(), checks: state.checks.map(toStoreRow) }))
  } catch (e) {
    /* 容量不足忽略：页面仍可用，刷新后回到种子 */
  }
}

/** 让原型里的「一条待复查 + 一条未闭环逾期」稳定出现（挑选一条多隐患检查单加工）。 */
function ensurePrototype(checks) {
  const cand = checks.find((c) => !c.archived && c.status !== '草稿' && c.hazards.length >= 2 && c.hazards.some((h) => h.status === '已销号')) ||
    checks.find((c) => !c.archived && c.status !== '草稿' && c.hazards.length >= 2)
  if (!cand) return
  const [h1, h2] = cand.hazards
  if (h1) {
    h1.status = '待复查'
    h1.closedAt = ''
    h1.logs = h1.logs.filter((l) => l.action !== '复查通过')
    if (!h1.logs.some((l) => l.action === '提交整改')) {
      h1.logs.push(logOf(cand.checkDate + ' 15:20', h1.owner, '提交整改', '已更换渗漏管段接头并做压力试验，试验合格，现场照片已上传。'))
    }
  }
  if (h2) {
    h2.status = '待整改'
    h2.closedAt = ''
    h2.dueDate = addDays(today(), -4)
    h2.logs = h2.logs.filter((l) => l.action !== '复查通过' && l.action !== '提交整改')
  }
  cand.status = '复查中'
  cand.updatedAt = nowStamp()
}

/** 首次进入时用后端 60 张检查单 + 240 个检查项做种子，之后一律用 localStorage。 */
export async function ensureLoaded(force) {
  if (state.loaded && !force) return state
  if (state.loading) return state.loading
  state.loading = (async () => {
    const cache = force ? null : readCache()
    if (cache) {
      state.checks = cache.checks.map(fromStoreRow)
      state.source = 'local'
    } else {
      const [checks, items] = await Promise.all([
        crud.list('mro/safety-check').catch(() => []),
        crud.list('mro/safety-check-item').catch(() => [])
      ])
      const byCheck = {}
      ;(items || []).forEach((it) => {
        ;(byCheck[it.checkId] = byCheck[it.checkId] || []).push(it)
      })
      let seq = 1
      const built = (checks || []).map((c) => {
        const list = byCheck[c.id] || []
        const row = seedCheck(c, list, seq)
        seq += list.length
        return row
      })
      state.checks = built
      ensurePrototype(state.checks)
      state.checks.forEach((c) => { c.status = deriveStatus(c) })
      state.checks.sort((a, b) => String(b.checkDate).localeCompare(String(a.checkDate)) || String(b.id).localeCompare(String(a.id)))
      state.source = 'seed'
      writeCache()
    }
    state.loaded = true
    return state
  })()
  try {
    await state.loading
  } finally {
    state.loading = null
  }
  return state
}

export function resetToSeed() {
  try { localStorage.removeItem(STORE_KEY) } catch (e) { /* ignore */ }
  state.checks = []
  state.loaded = false
  return ensureLoaded(true)
}

/* --------------------------------------------------------------- 查询接口 */

export function allChecks() { return state.checks.slice() }

export function checkById(id) { return state.checks.find((c) => String(c.id) === String(id)) || null }

export function shipsOf(checks) {
  const map = {}
  ;(checks || state.checks).forEach((c) => {
    if (c.shipId && !map[c.shipId]) map[c.shipId] = { shipId: c.shipId, shipName: c.shipName, vesselNo: c.vesselNo, unitName: c.unitName, vesselType: c.vesselType }
  })
  return Object.values(map).sort((a, b) => String(a.shipName).localeCompare(String(b.shipName)))
}

export function unitsOf(checks) {
  return [...new Set((checks || state.checks).map((c) => c.unitName).filter(Boolean))].sort()
}

export function ownersOf(checks) {
  const set = new Set()
  ;(checks || state.checks).forEach((c) => (c.hazards || []).forEach((h) => h.owner && set.add(h.owner)))
  return [...set].sort()
}

/** 检查记录列表：按条件过滤 + 常用排序（日期倒序）。 */
export function filterChecks(cond) {
  const c = cond || {}
  return state.checks.filter((row) => {
    if (c.tab === 'todos' && row.status === '草稿') return false
    if (c.shipId && String(row.shipId) !== String(c.shipId)) return false
    if (c.checkType && row.checkType !== c.checkType) return false
    if (c.status && row.status !== c.status) return false
    if (c.unitName && row.unitName !== c.unitName) return false
    if (c.dateFrom && String(row.checkDate) < c.dateFrom) return false
    if (c.dateTo && String(row.checkDate) > c.dateTo) return false
    if (c.quick && !quickHit(row, c.quick)) return false
    if (c.tab === 'todos') {
      if (!(row.hazards || []).some((h) => todoHit(row, h, c))) return false
    }
    return true
  })
}

function quickHit(row, quick) {
  const st = hazardStats(row.hazards)
  if (quick === '待整改') return st.fixing > 0
  if (quick === '待复查') return st.rechecking > 0
  if (quick === '已逾期') return st.overdue > 0
  if (quick === '已闭环') return row.status === '已闭环' || row.status === '已归档'
  return true
}

function todoHit(row, h, c) {
  if (h.status === '已销号') return false
  if (c.level && h.level !== c.level) return false
  if (c.owner && h.owner !== c.owner) return false
  if (c.dueFrom && String(h.dueDate) < c.dueFrom) return false
  if (c.dueTo && String(h.dueDate) > c.dueTo) return false
  if (c.onlyOverdue && !(h.dueDate && h.dueDate < today())) return false
  return true
}

/** 整改待办：以隐患编号为行。 */
export function todoRows(cond) {
  const c = cond || {}
  const out = []
  filterChecks(c).forEach((row) => {
    ;(row.hazards || []).forEach((h) => {
      if (h.status === '已销号') return
      if (c.level && h.level !== c.level) return
      if (c.owner && h.owner !== c.owner) return
      if (c.dueFrom && String(h.dueDate) < c.dueFrom) return
      if (c.dueTo && String(h.dueDate) > c.dueTo) return
      if (c.onlyOverdue && !(h.dueDate && h.dueDate < today())) return
      out.push({ ...h, checkId: row.id, checkNo: row.checkNo, shipId: row.shipId, shipName: row.shipName, unitName: row.unitName, checkDate: row.checkDate, checkType: row.checkType })
    })
  })
  return out.sort((a, b) => String(a.dueDate).localeCompare(String(b.dueDate)))
}

/** 四个口径 chips 的数量（作用于当前筛选，不含 chip 本身）。 */
export function boardStats(cond) {
  const c = Object.assign({}, cond)
  delete c.quick
  const rows = filterChecks(c)
  let fixing = 0
  let rechecking = 0
  let overdue = 0
  let closed = 0
  rows.forEach((row) => {
    const st = hazardStats(row.hazards)
    fixing += st.fixing
    rechecking += st.rechecking
    overdue += st.overdue
    closed += st.closed
    if (row.status === '草稿') {
      // 草稿单的隐患不参与逾期与「已闭环」统计
      overdue -= st.overdue
    }
  })
  return { fixing, rechecking, overdue, closed, checks: rows.length }
}

/* --------------------------------------------------------------- 写入接口 */

function touch(check) {
  check.updatedAt = nowStamp()
  check.status = deriveStatus(check)
}

export function saveCheck(form) {
  const action = form.action
  const now = nowStamp()
  const existing = form.id ? checkById(form.id) : null
  const check = existing || {
    id: uid('C'),
    checkNo: form.checkNo || ('SC' + today().replace(/-/g, '') + String(state.checks.length + 1).padStart(3, '0')),
    items: [],
    hazards: [],
    createdAt: now,
    archived: false,
    closeDate: ''
  }
  check.shipId = form.shipId
  check.shipName = form.shipName
  check.vesselNo = form.vesselNo
  check.vesselType = form.vesselType
  check.unitName = form.unitName
  check.checkType = form.checkType
  check.checkDate = form.checkDate
  check.checkTime = form.checkTime || (form.checkDate + ' 09:00')
  check.place = form.place
  check.checkers = form.checkers
  check.checkOrg = form.checkOrg || form.unitName
  check.basis = form.basis
  check.standardRef = form.basis
  check.items = (form.items || []).map((it) => ({
    id: it.id,
    category: it.category,
    content: it.content,
    result: it.result,
    note: it.note || '',
    evidence: (it.evidence || []).slice(),
    hazardId: it.hazardId || '',
    hazard: null
  }))
  check.hazards = (form.hazards || []).map((h) => ({
    id: h.id,
    hazardNo: h.hazardNo,
    itemId: h.itemId,
    content: h.content,
    part: h.part,
    level: h.level,
    basis: h.basis,
    advice: h.advice,
    owner: h.owner,
    dueDate: h.dueDate,
    status: h.status || '待整改',
    attachments: (h.attachments || []).slice(),
    createdAt: h.createdAt || now,
    closedAt: h.closedAt || '',
    logs: (h.logs || []).slice()
  }))
  // 编制页里新登记的隐患先用临时 id（N…）挂着，这里统一换成正式隐患编号与 id，
  // 同时把检查项的 hazardId 指向新 id，避免「临时 + 正式」两条并存。
  let seq = state.checks.reduce((n, c) => n + (c.hazards || []).length, 0) + 1
  const remap = new Map()
  check.hazards = check.hazards.map((h) => {
    if (!String(h.id).startsWith('N')) return h
    const id = 'H' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6)
    remap.set(h.id, id)
    return Object.assign({}, h, { id, hazardNo: 'YH' + String(seq++).padStart(4, '0') })
  })
  check.items.forEach((it) => {
    if (remap.has(it.hazardId)) it.hazardId = remap.get(it.hazardId)
  })
  check.status = action === '保存草稿' ? '草稿' : '整改中'
  if (action === '保存草稿') check.closeDate = ''
  touch(check)
  if (!existing) state.checks.unshift(check)
  writeCache()
  return check
}

export function addHazard(checkId, itemId, form) {
  const check = checkById(checkId)
  if (!check) return null
  const item = check.items.find((it) => it.id === itemId)
  if (!item) return null
  const seq = state.checks.reduce((n, c) => n + (c.hazards || []).length, 0) + 1
  const hz = {
    id: uid('H'),
    hazardNo: 'YH' + String(seq).padStart(4, '0'),
    itemId,
    content: form.content,
    part: form.part,
    level: form.level,
    basis: form.basis,
    advice: form.advice,
    owner: form.owner,
    dueDate: form.dueDate,
    status: '待整改',
    attachments: (form.attachments || []).slice(),
    createdAt: nowStamp(),
    closedAt: '',
    logs: []
  }
  check.hazards.push(hz)
  item.hazardId = hz.id
  writeCache()
  return hz
}

export function updateHazard(checkId, hazardId, form) {
  const check = checkById(checkId)
  if (!check) return null
  const hz = check.hazards.find((h) => h.id === hazardId)
  if (!hz) return null
  Object.assign(hz, {
    content: form.content,
    part: form.part,
    level: form.level,
    basis: form.basis,
    advice: form.advice,
    owner: form.owner,
    dueDate: form.dueDate
  })
  writeCache()
  return hz
}

/** 责任人提交整改：写措施 / 完成时间 / 证据，置为待复查。 */
export function submitRectify(checkId, hazardId, payload) {
  const check = checkById(checkId)
  if (!check) return null
  const hz = check.hazards.find((h) => h.id === hazardId)
  if (!hz) return null
  if (hz.status === '待复查' || hz.status === '已销号') return null
  const u = currentUser()
  hz.status = '待复查'
  hz.logs.push(logOf(nowStamp(), u.name, '提交整改', payload.text, payload.evidence || []))
  hz.doneAt = payload.doneAt
  check.hazards = check.hazards.slice()
  touch(check)
  writeCache()
  return hz
}

/** 复查：通过并销号 / 退回整改，均记录人员与时间。 */
export function recheck(checkId, hazardId, payload) {
  const check = checkById(checkId)
  if (!check) return null
  const hz = check.hazards.find((h) => h.id === hazardId)
  if (!hz) return null
  if (hz.status !== '待复查') return null
  const u = currentUser()
  if (payload.result === '通过并销号') {
    hz.status = '已销号'
    hz.closedAt = nowStamp()
    hz.logs.push(logOf(nowStamp(), u.name, '复查通过', payload.note || '复查通过并销号。'))
  } else {
    hz.status = '整改退回'
    hz.logs.push(logOf(nowStamp(), u.name, '复查退回', payload.note || ''))
  }
  check.hazards = check.hazards.slice()
  touch(check)
  writeCache()
  return hz
}

export function archiveCheck(checkId) {
  const check = checkById(checkId)
  if (!check) return null
  check.archived = true
  check.status = '已归档'
  check.updatedAt = nowStamp()
  writeCache()
  return check
}

/* --------------------------------------------------------------- 导出数据 */

/** 导出用的扁平行：检查项目 + 整改结果 + 复查结论。 */
export function exportRows(cond) {
  const out = []
  filterChecks(cond).forEach((check) => {
    ;(check.items || []).forEach((it) => {
      const hz = check.hazards.find((h) => h.id === it.hazardId)
      out.push({
        检查编号: check.checkNo,
        船舶: check.shipName + '（' + (check.vesselNo || '—') + '）',
        检查类型: check.checkType,
        检查日期: check.checkDate,
        检查人: check.checkers,
        检查类别: it.category,
        检查内容: it.content,
        检查结果: it.result,
        说明: it.note || '',
        隐患编号: hz ? hz.hazardNo : '',
        隐患等级: hz ? hz.level : '',
        整改责任人: hz ? hz.owner : '',
        整改期限: hz ? hz.dueDate : '',
        整改措施: hz ? (hz.logs.filter((l) => l.action === '提交整改').map((l) => l.text).join('；')) : '',
        整改完成时间: hz ? (hz.doneAt || '') : '',
        复查结论: hz ? (hz.status === '已销号' ? '复查通过并销号' : hz.status) : '',
        复查人: hz ? (hz.logs.filter((l) => l.action === '复查通过').map((l) => l.by).join('；')) : '',
        复查时间: hz ? (hz.closedAt || '') : ''
      })
    })
  })
  return out
}

export { STORE_KEY }
