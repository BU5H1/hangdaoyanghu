/**
 * 养护物资管理 · 采购申请审批 · 演示数据层
 *
 * 为什么放在前端：
 * mat_purchase_apply / mat_purchase_apply_item 是演示库的只读种子（24 张申请、48 行明细），
 * 而审批要真实走「草稿 → 提交 → 初审 → 复核 → 终审 → 批准 → 到货」的节点流转，
 * 并保留退回前后的版本差异。直接写后端会污染演示库、也无法回放，因此：
 * - 首次进入用后端种子（申请单、明细、入库单、物资目录、库存）
 * - 所有写操作（保存草稿、提交、审批、退回、终止）记在 localStorage（key: yh_mat_purchase_v1）
 * - 本机行按 applyNo 覆盖种子行，明细按 applyNo 整组替换
 *
 * 口径：
 * - 估算金额 = Σ(申请量 × 参考单价)，缺价行不计入并在页面上标「待询价」
 * - 核准量：通过复核后按行记录；未审批前默认等于申请量（初审阶段可逐行调整并填理由）
 * - 已实收取明细 arriveQty（演示种子按到货率给出），待到货 = 核准量 − 已实收
 * - 入库单用 purchase_no 关联；演示种子只有 1 张申请能对上，其余显示「暂无可关联入库单」
 */
import { crud } from '../api'
import * as L from './mat-ledger'

const STORE_KEY = 'yh_mat_purchase_v1'

export const API = {
  apply: 'mat/purchase-apply',
  item: 'mat/purchase-apply-item',
  inbound: 'mat/inbound',
  material: 'mat/material',
  stock: 'mat/stock'
}

/** 申请来源（种子 reason_type 的取值） */
export const SOURCES = ['补库', '计划需求', '应急', '更新替换']

/** 明细行的采购来源 */
export const LINE_SOURCES = ['库存补库', '计划采购', '应急采购', '更新替换']

export const STATUS_OPTIONS = ['草稿', '待初审', '待复核', '待终审', '已批准', '已驳回', '采购执行中', '部分到货', '已完成']

/** 状态 → 当前节点；顺序也决定时间线长度 */
export const NODE_OF = {
  草稿: '编制中 · 申请人',
  待初审: '待初审 · 申请部门负责人',
  待复核: '待复核 · 资产管理科',
  待终审: '待终审 · 分管领导',
  已批准: '审批完成 · 采购执行',
  已驳回: '已退回 · 申请人修改',
  采购执行中: '采购执行中 · 采购员',
  部分到货: '部分到货 · 仓库验收',
  已完成: '已完成 · 已验收入库'
}

const CHAIN = ['草稿', '待初审', '待复核', '待终审', '已批准', '采购执行中', '部分到货', '已完成']

const ROLE_OF_STAGE = {
  提交: '申请人',
  初审: '申请部门负责人',
  复核: '资产管理科',
  终审: '分管领导',
  执行: '采购员',
  验收: '仓库管理员'
}

const OPS = {
  申请人: '物资管理员',
  申请部门负责人: '部门负责人 张励',
  资产管理科: '科长 王海',
  分管领导: '副主任 李振',
  采购员: '采购员 陈立',
  仓库管理员: '仓库管理员 王海'
}

const LINE_SOURCE_OF = { 补库: '库存补库', 计划需求: '计划采购', 应急: '应急采购', 更新替换: '更新替换' }

const state = {
  loaded: false,
  loading: null,
  error: '',
  applies: [],
  items: [],
  inbounds: [],
  authored: {
    applies: [],
    items: [],
    timeline: {},
    approved: {},
    rets: {},
    files: {},
    version: {},
    seq: 0
  }
}

/* ------------------------------------------------------------ 小工具 */

export const num = L.num
export const r2 = L.r2
export const money = L.money
export const today = L.today
export const nowStamp = L.nowStamp
export const currentUser = L.currentUser

function readStore() {
  try {
    const raw = localStorage.getItem(STORE_KEY)
    if (!raw) return null
    const obj = JSON.parse(raw)
    return obj && typeof obj === 'object' ? obj : null
  } catch (e) {
    return null
  }
}

function writeStore() {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(state.authored))
  } catch (e) {
    /* 演示环境忽略配额错误 */
  }
}

function stamp(prefix) {
  const d = nowStamp().replace(/[-: ]/g, '')
  state.authored.seq += 1
  return prefix + d + String(state.authored.seq % 1000).padStart(3, '0')
}

/** 权限：演示环境里 admin / 中心管理员 / 资产管理科口径视为审批人 */
export function permissions() {
  const u = currentUser()
  const full = u.account === 'admin' || u.name === '中心管理员' || u.dept === '资产管理科'
  return { create: full, approve: full, terminate: full }
}

export function me() {
  const u = currentUser()
  return { name: u.name, dept: u.dept || '资产管理科' }
}

/* ------------------------------------------------------------ 加载 */

export async function ensureLoaded(force) {
  if (state.loaded && !force) return state
  if (state.loading) return state.loading
  state.loading = (async () => {
    const [apps, items, inbounds] = await Promise.all([
      crud.list(API.apply).catch(() => []),
      crud.list(API.item).catch(() => []),
      crud.list(API.inbound).catch(() => [])
    ])
    state.applies = Array.isArray(apps) ? apps : []
    state.items = Array.isArray(items) ? items : []
    state.inbounds = Array.isArray(inbounds) ? inbounds : []
    state.error = state.applies.length ? '' : '采购申请种子未取到，页面数据可能不完整'
    try {
      await L.ensureLoaded()
    } catch (e) {
      /* 物资目录取不到时明细仍可手工填写 */
    }
    const store = readStore()
    if (store) {
      state.authored = Object.assign(state.authored, {
        applies: store.applies || [],
        items: store.items || [],
        timeline: store.timeline || {},
        approved: store.approved || {},
        rets: store.rets || {},
        files: store.files || {},
        version: store.version || {},
        seq: store.seq || 0
      })
    }
    state.loaded = true
    state.loading = null
    return state
  })()
  return state.loading
}

export function resetDemo() {
  state.authored = { applies: [], items: [], timeline: {}, approved: {}, rets: {}, files: {}, version: {}, seq: 0 }
  localStorage.removeItem(STORE_KEY)
  state.loaded = false
  return ensureLoaded(true)
}

/* ------------------------------------------------------------ 读 */

function authoredApply(no) {
  return state.authored.applies.filter((a) => a.applyNo === no)[0] || null
}

export function itemsOf(applyNo) {
  const mine = state.authored.items.filter((i) => i.applyNo === applyNo)
  if (mine.length) return mine
  return state.items.filter((i) => i.applyNo === applyNo)
}

/** 已实收：明细 arrive_qty（演示种子按到货率给出），无则 0 */
export function receivedOf(applyNo) {
  return itemsOf(applyNo).reduce((s, i) => s + num(i.arriveQty), 0)
}

export function approvedQtyOf(item) {
  const hit = (state.authored.approved[item.applyNo] || {})[item.key || item.materialCode]
  return hit ? num(hit.qty) : num(item.applyQty)
}

/** 时间线：本机记录过的申请以本机节点为准（真实审批轨迹）；种子申请按状态推演 */
export function timelineOf(applyNo) {
  const authored = state.authored.timeline[applyNo] || []
  if (authored.length) return authored.slice()
  return derivedTimeline(applyNo)
}

/** 由状态推演的轨迹（只读展示用） */
function derivedTimeline(applyNo) {
  const row = applyRows().filter((a) => a.applyNo === applyNo)[0]
  if (!row) return []
  const base = []
  const start = row.applyDate || today()
  const at = (d) => start + ' 09:2' + (d % 6) + ':00'
  base.push({ stage: '提交', role: ROLE_OF_STAGE.提交, operator: OPS.申请人 + ' ' + (row.applicantName || '').replace('物资管理员 ', ''), action: '提交申请', at: at(1), comment: '' })

  const idx = CHAIN.indexOf(row.status)
  const order = ['初审', '复核', '终审']
  if (row.status === '已驳回') {
    // 驳回发生在某一节点，按种子备注推断落在复核之前
    base.push({ stage: '初审', role: ROLE_OF_STAGE.初审, operator: OPS.申请部门负责人, action: '通过', at: at(2), comment: '同意采购' })
    base.push({ stage: '复核', role: ROLE_OF_STAGE.复核, operator: OPS.资产管理科, action: '退回修改', at: at(3), comment: row.remark || '申请理由与明细不匹配，请补充询价依据后重新提交' })
  } else {
    // 状态序号 s：1=待初审 2=待复核 3=待终审 4=已批准 5+=执行到货
    // 节点 i（0=初审 1=复核 2=终审）只要 i <= s-1 就已到达；i < s-1 的已通过，i === s-1 的是当前处理中
    order.forEach((stage, i) => {
      const cur = Math.min(idx - 1, 2)
      if (i > cur) return
      base.push({
        stage,
        role: ROLE_OF_STAGE[stage],
        operator: OPS[ROLE_OF_STAGE[stage]],
        action: i < cur ? '通过' : '处理中',
        at: at(3 + i),
        comment: i < cur ? ageComment(stage, i) : ''
      })
    })
    if (idx >= 5) base.push({ stage: '执行', role: ROLE_OF_STAGE.执行, operator: OPS.采购员, action: '下单采购', at: at(7), comment: row.supplierSuggest ? '拟向 ' + row.supplierSuggest + ' 采购' : '已下单' })
    if (idx >= 6) base.push({ stage: '验收', role: ROLE_OF_STAGE.验收, operator: OPS.仓库管理员, action: '部分验收', at: at(9), comment: '到货率 ' + num(row.arriveRate) + '%' })
    if (idx >= 7) base.push({ stage: '验收', role: ROLE_OF_STAGE.验收, operator: OPS.仓库管理员, action: '全部入库', at: at(12), comment: '已生成入库单' })
  }
  return base
}

function ageComment(stage, i) {
  if (stage === '初审') return '需求属实，同意上报'
  if (stage === '复核') return '复核核减 8%，按核准量执行'
  return '同意，按计划执行'
}

/** 未计价行数 */
export function unpricedCount(items) {
  return (items || []).filter((i) => !num(i.refPrice)).length
}

export function rowKey(i) {
  return i.key || (i.applyNo + '#' + i.materialCode + '#' + (i.lineNo || 0))
}

export function applyRows() {
  const list = state.applies.map((a) => {
    const auth = authoredApply(a.applyNo)
    const merged = auth ? Object.assign({}, a, auth) : Object.assign({}, a)
    const items = itemsOf(merged.applyNo)
    const filed = state.authored.files[merged.applyNo] || merged.files || []
    const total = merged.totalAmount != null ? num(merged.totalAmount) : items.reduce((s, i) => s + num(i.amount), 0)
    const approvedAmount = merged.approvedAmount != null ? num(merged.approvedAmount) : 0
    const received = receivedOf(merged.applyNo)
    const approvedQty = items.reduce((s, i) => s + approvedQtyOf(i), 0)
    return Object.assign(merged, {
      applyNo: merged.applyNo,
      applyOrg: merged.applyOrg,
      applicantName: merged.applicant || '',
      reasonType: merged.reasonType || '补库',
      reason: merged.reason || '',
      planTaskNo: merged.planTaskNo || '',
      expectDate: merged.expectDate,
      applyDate: merged.applyDate,
      warehouse: merged.warehouse || (items[0] && items[0].warehouse) || '海口仓库',
      itemCount: items.length,
      totalAmount: r2(total),
      approvedAmount: r2(approvedAmount),
      arriveRate: num(merged.arriveRate),
      status: merged.status || '草稿',
      node: NODE_OF[merged.status] || NODE_OF.草稿,
      receivedQty: r2(received),
      approvedQty: r2(approvedQty),
      pendingQty: r2(Math.max(approvedQty - received, 0)),
      unpriced: unpricedCount(items),
      updatedAt: merged.updatedAt || merged.updateTime || merged.createTime || '',
      files: filed,
      items
    })
  })
  // 本机新建但种子没有的申请
  state.authored.applies.forEach((a) => {
    if (state.applies.some((s) => s.applyNo === a.applyNo)) return
    const items = itemsOf(a.applyNo)
    const total = items.reduce((s, i) => s + num(i.amount), 0)
    const received = items.reduce((s, i) => s + num(i.arriveQty), 0)
    const approvedQty = items.reduce((s, i) => s + approvedQtyOf(i), 0)
    list.unshift(Object.assign({}, a, {
      itemCount: items.length,
      totalAmount: r2(a.totalAmount != null ? num(a.totalAmount) : total),
      approvedAmount: r2(num(a.approvedAmount)),
      arriveRate: num(a.arriveRate),
      node: NODE_OF[a.status] || NODE_OF.草稿,
      receivedQty: r2(received),
      approvedQty: r2(approvedQty),
      pendingQty: r2(Math.max(approvedQty - received, 0)),
      unpriced: unpricedCount(items),
      files: state.authored.files[a.applyNo] || [],
      items,
      applicantName: a.applicant || ''
    }))
  })
  return list.sort((x, y) => String(y.applyDate || '').localeCompare(String(x.applyDate || '')))
}

export function applyOf(applyNo) {
  return applyRows().filter((a) => a.applyNo === applyNo)[0] || null
}

/** 三个页签 */
export function tabRows(tab, f) {
  const u = currentUser()
  const all = applyRows()
  let rows = all
  if (tab === 'mine') rows = all.filter((a) => a.applicant === u.name || a.createdBy === u.account || (u.account === 'admin' && a.status === '草稿'))
  else if (tab === 'pending') rows = all.filter((a) => canApprove(a).ok)
  return rows.filter((a) => matchFilters(a, f))
}

export function matchFilters(a, f) {
  if (!f) return true
  if (f.org && a.applyOrg !== f.org) return false
  if (f.status && a.status !== f.status) return false
  if (f.source && a.reasonType !== f.source) return false
  if (f.from && String(a.expectDate || '') < f.from) return false
  if (f.to && String(a.expectDate || '') > f.to) return false
  if (f.keyword) {
    const kw = String(f.keyword)
    const hay = [a.applyNo, a.applyOrg, a.reason, a.applicant].join(' ')
    if (hay.indexOf(kw) < 0) return false
  }
  return true
}

export function canApprove(a) {
  const p = permissions()
  if (!p.approve) return { ok: false, why: '当前账号无审批权限' }
  if (['待初审', '待复核', '待终审'].indexOf(a.status) < 0) return { ok: false, why: '该申请不在审批节点' }
  return { ok: true, why: '' }
}

/** 物资目录（带库存快照），供明细选择 */
export function materialOptions() {
  return L.materialRows().map((m) => ({
    code: m.materialCode,
    name: m.materialName,
    spec: m.specModel || '',
    unit: m.unit || '',
    price: num(m.bookPrice) || num(m.refPrice),
    onHand: num(m.qtyOnHand),
    available: num(m.qtyAvailable),
    warehouse: (m.stockRows && m.stockRows[0] && m.stockRows[0].warehouse) || m.warehouse || '海口仓库',
    cat1: m.cat1 || ''
  }))
}

export function orgs() {
  const set = []
  applyRows().forEach((a) => { if (a.applyOrg && set.indexOf(a.applyOrg) < 0) set.push(a.applyOrg) })
  return set
}

export function warehouses() {
  const set = []
  applyRows().forEach((a) => { if (a.warehouse && set.indexOf(a.warehouse) < 0) set.push(a.warehouse) })
  return set.length ? set : ['海口仓库', '秀英仓库', '洋浦仓库']
}

export function planTasks() {
  const set = []
  applyRows().forEach((a) => { if (a.planTaskNo && set.indexOf(a.planTaskNo) < 0) set.push(a.planTaskNo) })
  return set
}

/** 已通过的申请可跳到入库单（purchase_no 关联；演示数据大多对不上，如实返回空） */
export function inboundsOf(applyNo) {
  return state.inbounds
    .filter((i) => i.purchaseNo === applyNo)
    .map((i) => ({
      inboundNo: i.inboundNo,
      inboundType: i.inboundType,
      materialCode: i.materialCode,
      materialName: i.materialName,
      batchNo: i.batchNo,
      qty: num(i.qty),
      unit: i.unit,
      warehouse: i.warehouse,
      inboundAt: i.inboundAt,
      operator: i.operator,
      status: i.status
    }))
}

/* ------------------------------------------------------------ 校验 */

/** 疑似重复：同部门 + 同物资 + 30 天内已有未完成的申请 */
export function duplicateHint(applyNo, org, items) {
  const limit = Date.now() - 30 * 864e5
  const hits = []
  applyRows().forEach((a) => {
    if (a.applyNo === applyNo) return
    if (a.applyOrg !== org) return
    if (['草稿', '已驳回', '已完成'].indexOf(a.status) >= 0) return
    if (new Date(String(a.applyDate || '').replace(/-/g, '/')).getTime() < limit) return
    a.items.forEach((i) => {
      if (items.some((x) => x.materialCode === i.materialCode)) hits.push(a.applyNo + ' · ' + i.materialName)
    })
  })
  return hits
}

export function validate(payload) {
  const errors = []
  const lineErrors = {}
  const fieldErrors = {}
  if (!payload.applyOrg) fieldErrors.applyOrg = '请选择申请部门'
  if (!String(payload.reason || '').trim()) fieldErrors.reason = '请填写申请理由（用途）'
  if (!payload.expectDate) fieldErrors.expectDate = '请选择需要日期'
  if (!payload.warehouse) fieldErrors.warehouse = '请选择收货仓库'
  if (!payload.items.length) errors.push('至少需要一行物资明细')

  payload.items.forEach((it, i) => {
    if (!it.materialCode) lineErrors[i] = '请选择物资'
    else if (!(num(it.applyQty) > 0)) lineErrors[i] = '申请数量必须大于 0'
    else if (num(it.refPrice) < 0) lineErrors[i] = '参考单价不能为负'
  })

  const dup = payload.items.length ? duplicateHint(payload.applyNo, payload.applyOrg, payload.items) : []
  Object.keys(fieldErrors).length && errors.push('表头信息不完整')
  if (Object.keys(lineErrors).length) errors.push(Object.keys(lineErrors).length + ' 行明细需要修正')
  if (dup.length) errors.push('疑似重复申请：' + dup.slice(0, 2).join('；'))
  return { ok: !errors.length, errors, lineErrors, fieldErrors, dup }
}

/* ------------------------------------------------------------ 写 */

function newNo() {
  const d = today().replace(/-/g, '')
  const n = state.applies.concat(state.authored.applies).filter((a) => String(a.applyNo).indexOf('WZCG' + d) === 0).length + 1
  return 'WZCG' + d + String(n).padStart(4, '0')
}

function normalizeItems(applyNo, items, org) {
  return items.map((it, i) => {
    const qty = num(it.applyQty)
    const price = it.refPrice == null || it.refPrice === '' ? null : num(it.refPrice)
    return {
      key: it.key || applyNo + '#' + it.materialCode + '#' + (i + 1),
      applyNo,
      lineNo: i + 1,
      materialCode: it.materialCode,
      materialName: it.materialName,
      specModel: it.specModel || '',
      unit: it.unit || '',
      applyQty: qty,
      refPrice: price,
      amount: price == null ? null : r2(qty * price),
      arriveQty: num(it.arriveQty),
      purpose: it.purpose || '',
      source: it.source || '库存补库',
      approvedQty: it.approvedQty != null ? num(it.approvedQty) : null,
      warehouse: it.warehouse || ''
    }
  })
}

function saveAuthored(applyNo, patch) {
  const i = state.authored.applies.findIndex((a) => a.applyNo === applyNo)
  const base = i >= 0 ? state.authored.applies[i] : { applyNo }
  const next = Object.assign({}, base, patch, { applyNo })
  if (i >= 0) state.authored.applies[i] = next
  else state.authored.applies.push(next)
  return next
}

function saveItems(applyNo, items) {
  state.authored.items = state.authored.items.filter((i) => i.applyNo !== applyNo).concat(items)
}

/** 保存草稿 / 提交：payload 与 validate 的入参一致 */
export function save(payload, submit) {
  const v = validate(payload)
  if (!v.ok) return { ok: false, ...v }
  const applyNo = payload.applyNo || newNo()
  const items = normalizeItems(applyNo, payload.items, payload.applyOrg)
  const total = items.reduce((s, i) => s + num(i.amount), 0)
  const u = currentUser()
  const prev = applyOf(applyNo)
  const patch = {
    applyNo,
    applyOrg: payload.applyOrg,
    applicant: prev ? prev.applicant : u.name,
    createdBy: prev ? prev.createdBy : u.account,
    reasonType: payload.reasonType || '补库',
    reason: payload.reason,
    planTaskNo: payload.planTaskNo || '',
    expectDate: payload.expectDate,
    warehouse: payload.warehouse,
    applyDate: prev ? prev.applyDate : today(),
    itemCount: items.length,
    totalAmount: r2(total),
    approvedAmount: prev ? prev.approvedAmount : 0,
    supplierSuggest: payload.supplierSuggest || '',
    arriveRate: prev ? prev.arriveRate : 0,
    status: submit ? '待初审' : '草稿',
    updatedAt: nowStamp(),
    files: payload.files || []
  }
  saveAuthored(applyNo, patch)
  saveItems(applyNo, items)
  if (payload.files && payload.files.length) state.authored.files[applyNo] = payload.files

  if (prev && prev.status !== '草稿' && submit) {
    pushVersion(applyNo, prev)
  }
  if (submit) {
    pushTimeline(applyNo, {
      stage: '提交',
      role: ROLE_OF_STAGE.提交,
      operator: u.name,
      action: '提交申请',
      at: nowStamp(),
      comment: payload.submitComment || ''
    })
  }
  writeStore()
  return { ok: true, applyNo, status: submit ? '待初审' : '草稿' }
}

function pushTimeline(applyNo, node) {
  const list = state.authored.timeline[applyNo] || []
  state.authored.timeline[applyNo] = list.concat(node)
}

/** 版本快照：保存退回前的申请与明细，供详情对照 */
function pushVersion(applyNo, row) {
  const list = state.authored.version[applyNo] || []
  list.unshift({
    at: nowStamp(),
    status: row.status,
    reason: row.reason,
    expectDate: row.expectDate,
    totalAmount: num(row.totalAmount),
    items: itemsOf(applyNo).map((i) => ({ materialCode: i.materialCode, materialName: i.materialName, applyQty: num(i.applyQty), refPrice: num(i.refPrice) }))
  })
  state.authored.version[applyNo] = list.slice(0, 5)
}

/** 审批动作：action = pass | return | terminate */
export function approve(applyNo, action, payload) {
  const row = applyOf(applyNo)
  if (!row) return { ok: false, error: '申请单不存在' }
  const guard = canApprove(row)
  if (!guard.ok) return { ok: false, error: guard.why }

  const u = currentUser()
  const stage = row.status.replace('待', '')
  const key = applyNo + '|' + action + '|' + row.status

  // 重复提交同一动作：返回已有结果，不重复落库
  const done = state.authored.rets[key]
  if (done) return { ok: true, duplicate: true, result: done }

  // 页面渲染时的状态已经变了（例如连点两次「通过」）：不再往下推进一步，直接把当前结果返回
  if (payload.expectedStatus && payload.expectedStatus !== row.status) {
    const last = (state.authored.timeline[applyNo] || []).slice(-1)[0]
    return {
      ok: true,
      duplicate: true,
      stale: true,
      result: { status: row.status, at: (last && last.at) || nowStamp(), by: (last && last.operator) || '—' }
    }
  }

  const lines = payload.lines || []
  const bad = lines.filter((l) => num(l.approvedQty) < 0)
  if (bad.length) return { ok: false, error: '核准量不能为负' }
  const adjusted = lines.filter((l) => num(l.approvedQty) !== num(l.applyQty))
  if (adjusted.length && !String(payload.comment || '').trim()) {
    return { ok: false, error: '调整了核准量，请填写调整理由' }
  }
  if (action === 'return' && !String(payload.comment || '').trim()) {
    return { ok: false, error: '退回修改需填写退回原因' }
  }

  // 首次在本机审批种子申请时，先把「已发生的节点」补进本机轨迹，避免时间线只剩一个动作。
  // 必须在状态变更前生成，否则 derivedTimeline 会按新状态推演，把本次动作重复记一遍。
  if (!(state.authored.timeline[applyNo] || []).length) {
    state.authored.timeline[applyNo] = derivedTimeline(applyNo).filter((n) => n.action !== '处理中')
  }

  const prev = row
  const nextStatus = action === 'pass'
    ? (row.status === '待终审' ? '已批准' : row.status === '待复核' ? '待终审' : '待复核')
    : action === 'return' ? '已驳回' : '已驳回'

  if (action === 'return') pushVersion(applyNo, prev)

  const approvedAmount = action === 'pass'
    ? r2(lines.reduce((s, l) => s + (num(l.approvedQty) * num(l.refPrice)), 0) || num(row.totalAmount))
    : num(row.approvedAmount)

  saveAuthored(applyNo, {
    status: nextStatus,
    approvedAmount,
    updatedAt: nowStamp(),
    remark: action === 'return' ? payload.comment : (prev.remark || ''),
    arriveRate: action === 'pass' && nextStatus === '已批准' ? 0 : prev.arriveRate
  })

  if (action === 'pass') {
    const map = state.authored.approved[applyNo] || {}
    lines.forEach((l) => {
      map[l.key] = { qty: num(l.approvedQty), reason: l.reason || '', by: u.name, at: nowStamp() }
    })
    state.authored.approved[applyNo] = map
    // 明细的核准量同步落库，便于详情与列表展示
    const items = itemsOf(applyNo).map((it) => Object.assign({}, it, {
      approvedQty: map[rowKey(it)] ? map[rowKey(it)].qty : num(it.applyQty)
    }))
    saveItems(applyNo, items)
  }

  // 首次在本机审批种子申请时，先把「已发生的节点」补进本机轨迹，避免时间线只剩一个动作
  pushTimeline(applyNo, {
    stage,
    role: ROLE_OF_STAGE[stage] || '审批人',
    operator: u.name,
    action: action === 'pass' ? '通过' : action === 'return' ? '退回修改' : '终止',
    at: nowStamp(),
    comment: payload.comment || ''
  })

  const result = { applyNo, action, status: nextStatus, approvedAmount, at: nowStamp(), by: u.name }
  state.authored.rets[key] = result
  writeStore()
  return { ok: true, result }
}

/** 到货跟踪：通过后展示核准量、已实收、待到货 */
export function trackingOf(applyNo) {
  const items = itemsOf(applyNo).map((i) => {
    const approved = approvedQtyOf(i)
    const received = num(i.arriveQty)
    return {
      key: rowKey(i),
      materialCode: i.materialCode,
      materialName: i.materialName,
      unit: i.unit,
      approvedQty: r2(approved),
      receivedQty: r2(received),
      pendingQty: r2(Math.max(approved - received, 0))
    }
  })
  return items
}

export function versionsOf(applyNo) {
  return state.authored.version[applyNo] || []
}

/** 版本差异：当前 vs 上一版（按物资编码对齐） */
export function diffOf(applyNo) {
  const v = versionsOf(applyNo)[0]
  if (!v) return []
  const cur = itemsOf(applyNo)
  const keys = []
  cur.forEach((i) => { if (keys.indexOf(i.materialCode) < 0) keys.push(i.materialCode) })
  v.items.forEach((i) => { if (keys.indexOf(i.materialCode) < 0) keys.push(i.materialCode) })
  return keys.map((code) => {
    const now = cur.filter((i) => i.materialCode === code)[0]
    const old = v.items.filter((i) => i.materialCode === code)[0]
    return {
      materialCode: code,
      materialName: (now && now.materialName) || (old && old.materialName) || '',
      qty: [old ? num(old.applyQty) : null, now ? num(now.applyQty) : null],
      price: [old ? num(old.refPrice) : null, now ? num(now.refPrice) : null],
      changed: !old || !now || num(old.applyQty) !== num(now.applyQty) || num(old.refPrice) !== num(now.refPrice)
    }
  })
}

/** 期内到货：已批准 / 执行中 / 部分到货申请的待到货量，按物资汇总（物资需求预测的「可用在途」） */
export function onwayByMaterial() {
  const out = {}
  applyRows().forEach((a) => {
    if (['已批准', '采购执行中', '部分到货'].indexOf(a.status) < 0) return
    ;(a.items || []).forEach((it) => {
      const qty = Math.max(0, num(approvedQtyOf(it)) - num(it.arriveQty))
      if (qty > 0) out[it.materialCode] = r2((out[it.materialCode] || 0) + qty)
    })
  })
  return out
}

export const _state = state
