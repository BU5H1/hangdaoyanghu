import { crud } from '../api'

/**
 * 生命周期与成本：以入库单、领用明细、核销单、库存台账为原始依据，
 * 计算期间采购入库金额、期末库存价值、正常耗用与损失/废弃，并给出可追溯的单据链路。
 * 演示数据下的已知缺口按原样保留（批次未关联、出库单只有单头），不补造、不插值。
 */

export const STORE_KEY = 'yh_mat_lifecycle_v1'
export const CURRENCY = 'CNY'
export const PRICING_VERSION = '成本口径 v1.2 · 批次入库单价优先 / 账面单价回落 / 参考价兜底，附加费用按数量分摊'
export const PRICING_ORDER = ['批次入库单价', '库存账面单价', '物资参考价']

export const API = {
  material: 'mat/material',
  stock: 'mat/stock',
  batch: 'mat/batch',
  instance: 'mat/instance',
  inbound: 'mat/inbound',
  outbound: 'mat/outbound',
  writeoff: 'mat/consume-writeoff',
  req: 'mat/requisition',
  reqItem: 'mat/requisition-item',
  purchase: 'mat/purchase-apply'
}

export const LOSS_TYPES = ['损坏', '报废', '遗失']
export const CONSUME_TYPES = ['使用消耗']
export const STAGE = { purchase: '采购', inbound: '入库', issue: '发放', writeoff: '核销', scrap: '报废' }
export const EXAMPLE_NOTE = '示例（仅说明核对口径）：10 件 × 20 元入库，领用 4 件后实际耗用 3 件 → 仓库余 6 件、领用方余 1 件、已耗成本 60 元。'

export function num(v) { const n = Number(v); return Number.isFinite(n) ? n : 0 }
export function r2(v) { return Math.round(num(v) * 100) / 100 }
export function money(v) {
  const n = r2(v)
  return n.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}
export function qty(v) { return r2(v).toLocaleString('zh-CN', { maximumFractionDigits: 2 }) }
export function today() { return new Date().toISOString().slice(0, 10) }
export function nowStamp() {
  const d = new Date()
  const p = (n) => String(n).padStart(2, '0')
  return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes()) + ':' + p(d.getSeconds())
}
export function monthOf(v) { const s = String(v || ''); return /^\d{4}-\d{2}/.test(s) ? s.slice(0, 7) : '' }
export function dateOf(v) { return String(v || '').slice(0, 10) || '—' }

export function currentUser() {
  try {
    const raw = localStorage.getItem('yh_user') || localStorage.getItem('yh_login_user')
    if (raw) { const o = JSON.parse(raw); return { name: o.realName || o.nickName || o.username || '中心管理员', org: o.deptName || '航道养护中心' } }
  } catch (e) { /* ignore */ }
  return { name: '中心管理员', org: '航道养护中心' }
}
export function permissions() {
  const u = currentUser()
  const admin = /admin/i.test(u.name) || u.name === '中心管理员' || u.name === '物资管理员' || /资产管理科/.test(u.org || '')
  return { view: true, report: admin }
}

/* ------------------------------------------------------------------ 本地存储 */

const emptyAuthored = () => ({ reports: [] })
function readStore() {
  try {
    const raw = localStorage.getItem(STORE_KEY)
    if (!raw) return emptyAuthored()
    const obj = JSON.parse(raw)
    return { reports: Array.isArray(obj.reports) ? obj.reports : [] }
  } catch (e) { return emptyAuthored() }
}
function writeStore() {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(state.authored)) } catch (e) { /* ignore */ }
}
export function resetDemo() {
  state.authored = emptyAuthored()
  writeStore()
}

const state = {
  authored: readStore(),
  loaded: false,
  material: [], stock: [], batch: [], instance: [], inbound: [], outbound: [], writeoff: [], req: [], reqItem: [], purchase: []
}

export function _state() { return state }

export async function ensureLoaded() {
  if (state.loaded) return state
  const [material, stock, batch, instance, inbound, outbound, writeoff, req, reqItem, purchase] = await Promise.all([
    crud.list(API.material), crud.list(API.stock), crud.list(API.batch), crud.list(API.instance),
    crud.list(API.inbound), crud.list(API.outbound), crud.list(API.writeoff), crud.list(API.req),
    crud.list(API.reqItem), crud.list(API.purchase).catch(() => [])
  ])
  state.material = material || []
  state.stock = stock || []
  state.batch = batch || []
  state.instance = instance || []
  state.inbound = inbound || []
  state.outbound = outbound || []
  state.writeoff = writeoff || []
  state.req = req || []
  state.reqItem = reqItem || []
  state.purchase = purchase || []
  state.loaded = true
  return state
}

/* ------------------------------------------------------------------ 基础取值 */

export function materialOptions() {
  return state.material.map((m) => ({
    code: m.materialCode, name: m.materialName, spec: m.specModel || '', unit: m.unit || '',
    cat1: m.cat1 || '', gran: m.manageGranularity || '批次管理', refPrice: num(m.refPrice), status: m.status || ''
  })).sort((a, b) => a.code.localeCompare(b.code))
}
export function materialOf(code) {
  return state.material.find((m) => m.materialCode === code) || null
}
export function warehouses() { return [...new Set(state.stock.map((s) => s.warehouse).filter(Boolean))].sort() }
export function orgs() {
  return [...new Set([
    ...state.outbound.map((o) => o.reqOrg),
    ...state.req.map((r) => r.reqOrg)
  ].filter(Boolean))].sort()
}
export function locations() {
  return [...new Set(state.reqItem.map((i) => i.useLocation).filter(Boolean))].sort()
}
export function periods() {
  const set = new Set()
  state.inbound.forEach((i) => { const m = monthOf(i.inboundAt); if (m) set.add(m) })
  state.writeoff.forEach((w) => { if (w.status === '已确认') { const m = monthOf(w.confirmAt); if (m) set.add(m) } })
  return [...set].sort().reverse()
}
export function batchesOf(code) {
  const map = new Map()
  state.stock.filter((s) => !code || s.materialCode === code).forEach((s) => {
    if (!s.batchNo) return
    if (!map.has(s.batchNo)) map.set(s.batchNo, { batchNo: s.batchNo, materialCode: s.materialCode, warehouse: s.warehouse, qty: 0 })
    map.get(s.batchNo).qty += num(s.qtyOnHand)
  })
  return [...map.values()].sort((a, b) => String(b.batchNo).localeCompare(String(a.batchNo)))
}
export function batchWarehouse(batchNo) {
  const s = state.stock.find((x) => x.batchNo === batchNo)
  if (s) return s.warehouse
  const b = state.batch.find((x) => x.batchNo === batchNo)
  return b ? b.warehouse : ''
}
export function priceOf(code, batchNo) {
  const rows = state.stock.filter((s) => s.materialCode === code)
  const hit = (batchNo && rows.find((s) => s.batchNo === batchNo)) || rows.slice().sort((a, b) => num(b.qtyOnHand) - num(a.qtyOnHand))[0]
  if (hit && num(hit.bookPrice) > 0) return { price: num(hit.bookPrice), source: '库存账面单价', batchNo: hit.batchNo || '', warehouse: hit.warehouse || '' }
  const b = batchNo && state.batch.find((x) => x.batchNo === batchNo)
  if (b && b.inboundNo) {
    const inbound = state.inbound.find((x) => x.inboundNo === b.inboundNo)
    if (inbound && num(inbound.unitPrice) > 0) return { price: num(inbound.unitPrice), source: '批次入库单价', batchNo, warehouse: b.warehouse || '' }
  }
  const m = materialOf(code)
  if (m && num(m.refPrice) > 0) return { price: num(m.refPrice), source: '物资参考价', batchNo: batchNo || '', warehouse: m.warehouse || '' }
  return { price: null, source: '缺价', batchNo: batchNo || '', warehouse: '' }
}
export function reqOf(reqNo) { return state.req.find((r) => r.reqNo === reqNo) || null }
export function outboundOfReq(reqNo) {
  const list = state.outbound.filter((o) => o.reqNo === reqNo).sort((a, b) => String(a.issuedAt || '').localeCompare(String(b.issuedAt || '')))
  return list[0] || null
}
export function locationOfReq(reqNo) {
  const hit = state.reqItem.find((i) => i.reqNo === reqNo && i.useLocation)
  return hit ? hit.useLocation : ''
}

/* ------------------------------------------------------------------ 条件与范围 */

export function defaultCond() {
  const ps = periods()
  return { period: ps[0] || monthOf(today()), material: '', batch: '', warehouse: '', org: '', location: '' }
}
export function condText(cond) {
  const m = cond.material ? materialOf(cond.material) : null
  return [
    (cond.period || '全部期间'),
    m ? m.materialName + '（' + m.materialCode + '）' : '全部物资',
    cond.batch ? '批次 ' + cond.batch : '全部批次',
    cond.warehouse || '全部仓库',
    cond.org || '全部使用单位',
    cond.location || '全部船舶/航段'
  ].join(' · ')
}
function hit(row, cond, opts) {
  const o = opts || {}
  if (cond.material && row.materialCode !== cond.material) return false
  if (cond.batch && row.batchNo !== cond.batch) return false
  if (cond.warehouse && row.warehouse !== cond.warehouse) return false
  if (!o.ignoreOrg && cond.org && row.org && row.org !== cond.org) return false
  if (!o.ignoreOrg && cond.org && !row.org) return false
  if (!o.ignoreLocation && cond.location && row.location !== cond.location) return false
  if (!o.ignoreLocation && cond.location && !row.location) return false
  return true
}

/* ------------------------------------------------------------------ 明细行 */

function inboundLine(r) {
  return {
    kind: 'inbound', stage: '入库', type: '采购入库', date: r.inboundAt,
    docNo: r.inboundNo, linkNo: r.purchaseNo || '', materialCode: r.materialCode, materialName: r.materialName,
    spec: r.specModel || '', unit: r.unit || '', batchNo: r.batchNo || '', qty: num(r.qty),
    unitCost: num(r.unitPrice), amount: num(r.amount) || r2(num(r.qty) * num(r.unitPrice)),
    priceSource: '入库单价', extra: 0, alloc: '直接归集（采购入库单）',
    warehouse: r.warehouse || '', org: '', task: '', location: r.location || '',
    status: r.status || '', redFlag: '', reason: r.remark || '', instanceCode: '',
    reqNo: '', outboundNo: '', supplier: r.supplier || '', inboundType: r.inboundType || ''
  }
}
function issueLine(item) {
  const req = reqOf(item.reqNo)
  const out = outboundOfReq(item.reqNo)
  const q = num(item.issuedQty)
  const pr = priceOf(item.materialCode, '')
  const oc = num(out && out.totalAmount)
  const oq = num(out && out.totalQty)
  const headerPrice = (oc > 0 && oq > 0) ? r2(oc / oq) : null
  const price = headerPrice || pr.price
  return {
    kind: 'issue', stage: '发放', type: '领用发放', date: (out && out.issuedAt) || (req && (req.finishDate || req.applyDate)) || '',
    docNo: (out && out.outboundNo) || item.reqNo, linkNo: item.reqNo,
    materialCode: item.materialCode, materialName: item.materialName, spec: item.specModel || '', unit: item.unit || '',
    batchNo: '', qty: q, unitCost: price, amount: price == null ? null : r2(q * price),
    priceSource: headerPrice ? '出库单均价' : pr.source, extra: 0,
    alloc: '按领用数量直接归集（出库单仅有单头）',
    warehouse: (out && out.warehouse) || pr.warehouse || '', org: (req && req.reqOrg) || (out && out.reqOrg) || '',
    task: (req && req.planTaskNo) || '', location: item.useLocation || '',
    status: (out && out.status) || '已发放', redFlag: '', reason: '', instanceCode: '',
    reqNo: item.reqNo, outboundNo: (out && out.outboundNo) || ''
  }
}
function writeoffLine(r) {
  const req = reqOf(r.reqNo)
  return {
    kind: 'writeoff', stage: LOSS_TYPES.includes(r.writeoffType) ? '报废' : '核销', type: r.writeoffType,
    date: r.confirmAt || '', docNo: r.writeoffNo, linkNo: r.outboundNo || r.reqNo || '',
    materialCode: r.materialCode, materialName: r.materialName,
    spec: (materialOf(r.materialCode) || {}).specModel || '', unit: (materialOf(r.materialCode) || {}).unit || '',
    batchNo: r.batchNo || '', qty: num(r.qty), unitCost: num(r.amount) / (num(r.qty) || 1),
    amount: num(r.amount), priceSource: '核销单金额', extra: 0, alloc: '按核销数量直接归集',
    warehouse: batchWarehouse(r.batchNo) || (materialOf(r.materialCode) || {}).warehouse || '',
    org: (req && req.reqOrg) || '', task: (req && req.planTaskNo) || '',
    location: (req && locationOfReq(req.reqNo)) || '',
    status: r.status || '', redFlag: r.redFlag || '', reason: r.reason || '', instanceCode: r.instanceCode || '',
    reqNo: r.reqNo || '', outboundNo: r.outboundNo || ''
  }
}

export function dueLines(cond) {
  const c = cond || defaultCond()
  const rows = []
  if (!c.batch) state.inbound.forEach((r) => { if (monthOf(r.inboundAt) === c.period) rows.push(inboundLine(r)) })
  state.reqItem.forEach((it) => {
    if (num(it.issuedQty) <= 0) return
    const line = issueLine(it)
    if (c.period && monthOf(line.date) !== c.period) return
    rows.push(line)
  })
  state.writeoff.forEach((r) => {
    const line = writeoffLine(r)
    if (line.status !== '已确认' || line.redFlag === '是') return
    if (c.period && monthOf(line.date) !== c.period) return
    rows.push(line)
  })
  return rows.filter((row) => hit(row, c))
}

export function purchaseRows(cond) {
  const c = cond || defaultCond()
  return state.inbound
    .filter((r) => (!c.period || monthOf(r.inboundAt) === c.period) && (!c.material || r.materialCode === c.material) && (!c.batch || r.batchNo === c.batch) && (!c.warehouse || r.warehouse === c.warehouse))
    .map(inboundLine)
}
export function stockRows(cond) {
  const c = cond || defaultCond()
  return state.stock.filter((s) => (!c.material || s.materialCode === c.material) && (!c.batch || s.batchNo === c.batch) && (!c.warehouse || s.warehouse === c.warehouse))
}

function confirmedWriteoffs(cond, opts) {
  const c = cond || defaultCond()
  return state.writeoff
    .filter((w) => w.status === '已确认' && w.redFlag !== '是')
    .map(writeoffLine)
    .filter((row) => (!c.period || monthOf(row.date) === c.period) && hit(row, c, opts))
}

export function stats(cond) {
  const c = cond || defaultCond()
  const purchase = purchaseRows(c)
  const stock = stockRows(c)
  const consume = confirmedWriteoffs(c).filter((r) => CONSUME_TYPES.includes(r.type))
  const loss = confirmedWriteoffs(c).filter((r) => LOSS_TYPES.includes(r.type))
  const due = dueLines(c)
  const missing = due.filter((r) => r.amount == null || !r.unitCost)
  const stockAt = state.stock.reduce((max, s) => {
    const d = [s.lastInAt, s.lastOutAt].filter(Boolean).sort().pop() || ''
    return d > max ? d : max
  }, '')
  const excluded = state.writeoff.filter((w) => {
    if (c.period && monthOf(w.confirmAt) !== c.period) return false
    if (c.material && w.materialCode !== c.material) return false
    return w.status !== '已确认' || w.redFlag === '是'
  })
  return {
    period: c.period, currency: CURRENCY,
    purchaseAmt: r2(purchase.reduce((s, r) => s + num(r.amount), 0)),
    purchaseQty: r2(purchase.reduce((s, r) => s + num(r.qty), 0)),
    purchaseCount: purchase.length,
    stockValue: r2(stock.reduce((s, r) => s + num(r.bookAmount), 0)),
    stockQty: r2(stock.reduce((s, r) => s + num(r.qtyOnHand), 0)),
    stockCount: stock.length,
    stockAt: stockAt ? dateOf(stockAt) : '—',
    consumeAmt: r2(consume.reduce((s, r) => s + num(r.amount), 0)),
    consumeQty: r2(consume.reduce((s, r) => s + num(r.qty), 0)),
    consumeCount: consume.length,
    lossAmt: r2(loss.reduce((s, r) => s + num(r.amount), 0)),
    lossQty: r2(loss.reduce((s, r) => s + num(r.qty), 0)),
    lossCount: loss.length,
    missingPrice: missing.length,
    missingRows: missing,
    excludedCount: excluded.length,
    excluded: excluded.reduce((acc, w) => { const k = w.status === '已红冲' ? '已红冲' : w.status; acc[k] = (acc[k] || 0) + 1; return acc }, {}),
    rowCount: due.length
  }
}

export function trend(cond) {
  const c = cond || defaultCond()
  const months = periods().slice(0, 6).sort()
  const series = months.map((m) => {
    const cc = Object.assign({}, c, { period: m })
    const s = stats(cc)
    return { month: m, purchase: s.purchaseAmt, consume: s.consumeAmt, loss: s.lossAmt, confirmed: s.consumeCount + s.lossCount }
  })
  return { series, months, emptyConfirmed: series.filter((x) => x.confirmed === 0).map((x) => x.month) }
}

export function distribution(cond, by) {
  const c = cond || defaultCond()
  const s = stats(c)
  if (by === 'task') {
    const map = new Map()
    dueLines(c).filter((r) => r.kind !== 'inbound').forEach((r) => {
      const k = r.task || '未关联任务'
      if (!map.has(k)) map.set(k, { key: k, label: k, consume: 0, loss: 0, count: 0 })
      const it = map.get(k)
      it.count += 1
      if (CONSUME_TYPES.includes(r.type)) it.consume = r2(it.consume + num(r.amount))
      if (LOSS_TYPES.includes(r.type)) it.loss = r2(it.loss + num(r.amount))
    })
    return [...map.values()].sort((a, b) => (b.consume + b.loss) - (a.consume + a.loss))
  }
  return [
    { key: 'purchase', label: '采购入库', amount: s.purchaseAmt, color: '#1845a0' },
    { key: 'consume', label: '正常耗用', amount: s.consumeAmt, color: '#2f9e6d' },
    { key: 'loss', label: '损失/废弃', amount: s.lossAmt, color: '#d9534f' }
  ]
}

/* ------------------------------------------------------------------ 物资汇总 */

export function materialRows(cond) {
  const c = cond || defaultCond()
  const due = dueLines(c)
  const purchase = purchaseRows(c)
  const stock = stockRows(c)
  const codes = materialOptions().map((m) => m.code).filter((code) => !c.material || code === c.material)
  const rows = []
  codes.forEach((code) => {
    const m = materialOf(code)
    if (!m) return
    const ib = purchase.filter((r) => r.materialCode === code)
    const iss = due.filter((r) => r.materialCode === code && r.kind === 'issue')
    const cw = due.filter((r) => r.materialCode === code && r.kind === 'writeoff')
    const use = cw.filter((r) => CONSUME_TYPES.includes(r.type))
    const loss = cw.filter((r) => LOSS_TYPES.includes(r.type))
    const st = stock.filter((r) => r.materialCode === code)
    const missing = due.filter((r) => r.materialCode === code && (r.amount == null || !r.unitCost)).length
    const batchGap = ib.filter((r) => !r.batchNo).length + cw.filter((r) => !r.batchNo).length
    const amount = r2(ib.reduce((s, r) => s + num(r.amount), 0))
    const useAmt = r2(use.reduce((s, r) => s + num(r.amount), 0))
    const lossAmt = r2(loss.reduce((s, r) => s + num(r.amount), 0))
    if (c.warehouse && !st.length && !ib.length && !iss.length && !cw.length) return
    rows.push({
      code, name: m.materialName, spec: m.specModel || '', unit: m.unit || '', cat1: m.cat1 || '',
      gran: m.manageGranularity || '批次管理', refPrice: num(m.refPrice),
      inQty: r2(ib.reduce((s, r) => s + num(r.qty), 0)), inAmt: amount, inCount: ib.length,
      issueQty: r2(iss.reduce((s, r) => s + num(r.qty), 0)), issueAmt: r2(iss.reduce((s, r) => s + num(r.amount), 0)),
      consumeQty: r2(use.reduce((s, r) => s + num(r.qty), 0)), consumeAmt: useAmt,
      lossQty: r2(loss.reduce((s, r) => s + num(r.qty), 0)), lossAmt,
      stockQty: r2(st.reduce((s, r) => s + num(r.qtyOnHand), 0)), stockAmt: r2(st.reduce((s, r) => s + num(r.bookAmount), 0)),
      missing, batchGap,
      quality: missing ? '金额待核实' : (batchGap ? '批次待补' : '可用')
    })
  })
  return rows
}

export function lifecycleOf(code) {
  const events = []
  state.inbound.filter((r) => r.materialCode === code).forEach((r) => {
    const purchase = state.purchase.find((p) => p.applyNo === r.purchaseNo)
    events.push({
      stage: '采购', date: (purchase && (purchase.approveDate || purchase.applyDate)) || r.inboundAt, sort: r.inboundAt,
      docNo: r.purchaseNo || '未关联采购单', linkNo: r.purchaseNo || '', batchNo: r.batchNo || '',
      qty: num(r.qty), unitCost: num(r.unitPrice), amount: num(r.amount), unit: r.unit || '',
      object: r.supplier || r.manufacturer || '', warehouse: r.warehouse || '', note: purchase ? '采购申请 ' + purchase.applyNo : '仅登记采购单号，采购申请未关联',
      status: r.status || '', instanceCode: ''
    })
    events.push({
      stage: '入库', date: r.inboundAt, sort: r.inboundAt,
      docNo: r.inboundNo, linkNo: r.inboundNo, batchNo: r.batchNo || '',
      qty: num(r.qty), unitCost: num(r.unitPrice), amount: num(r.amount), unit: r.unit || '',
      object: r.operator || '', warehouse: r.warehouse || '', location: r.location || '',
      note: r.batchNo ? '批次已登记' : '批次未关联（入库单未登记批次码）', status: r.status || '', instanceCode: ''
    })
  })
  state.reqItem.filter((i) => i.materialCode === code && num(i.issuedQty) > 0).forEach((i) => {
    const line = issueLine(i)
    events.push({
      stage: '发放', date: line.date, sort: line.date, docNo: line.docNo, linkNo: i.reqNo,
      batchNo: '', qty: num(i.issuedQty), unitCost: line.unitCost, amount: line.amount, unit: i.unit || '',
      object: (reqOf(i.reqNo) || {}).reqOrg || line.org, warehouse: line.warehouse, location: i.useLocation || '',
      task: i.reqNo, status: line.status, note: '出库单仅有单头，按领用明细还原发放数量', instanceCode: ''
    })
  })
  state.writeoff.filter((w) => w.materialCode === code && w.status === '已确认' && w.redFlag !== '是').forEach((r) => {
    const line = writeoffLine(r)
    events.push({
      stage: LOSS_TYPES.includes(r.writeoffType) ? '报废' : '核销', date: r.confirmAt || '', sort: r.confirmAt || '',
      docNo: r.writeoffNo, linkNo: r.reqNo || r.outboundNo || '', batchNo: r.batchNo || '',
      qty: num(r.qty), unitCost: line.unitCost, amount: num(r.amount), unit: line.unit,
      object: line.org || '', warehouse: line.warehouse, location: line.location || '',
      note: r.writeoffType + (r.reason ? ' · ' + r.reason : ''), status: r.status, instanceCode: r.instanceCode || ''
    })
  })
  return events.sort((a, b) => String(a.sort || '').localeCompare(String(b.sort || '')))
}

export function instancesOf(code) {
  return state.instance.filter((i) => i.materialCode === code).map((i) => ({
    code: i.instanceCode, batchNo: i.batchNo || '', status: i.status || '', holder: i.holder || '',
    org: i.holderOrg || '', warehouse: i.warehouse || '', location: i.location || '',
    grantDate: i.grantDate || '', writeoffNo: i.writeoffNo || ''
  }))
}
export function costTableOf(code) {
  const out = []
  state.inbound.filter((r) => r.materialCode === code).forEach((r) => {
    out.push({
      docNo: r.inboundNo, stage: '入库', date: r.inboundAt, qty: num(r.qty), unit: r.unit || '',
      unitCost: num(r.unitPrice), priceSource: '入库单价', extra: 0, alloc: '直接归集（采购入库单）',
      amount: num(r.amount), status: num(r.unitPrice) > 0 ? '已计价' : '金额待核实'
    })
  })
  state.reqItem.filter((i) => i.materialCode === code && num(i.issuedQty) > 0).forEach((i) => {
    const line = issueLine(i)
    out.push({
      docNo: line.docNo, stage: '发放', date: line.date, qty: num(i.issuedQty), unit: i.unit || '',
      unitCost: line.unitCost, priceSource: line.priceSource, extra: 0, alloc: line.alloc,
      amount: line.amount, status: line.unitCost == null ? '金额待核实' : '已计价'
    })
  })
  state.writeoff.filter((w) => w.materialCode === code && w.status === '已确认' && w.redFlag !== '是').forEach((r) => {
    out.push({
      docNo: r.writeoffNo, stage: '核销', date: r.confirmAt || '', qty: num(r.qty), unit: (materialOf(code) || {}).unit || '',
      unitCost: num(r.qty) ? r2(num(r.amount) / num(r.qty)) : null, priceSource: '核销单金额', extra: 0,
      alloc: '直接归集（消耗核销单）', amount: num(r.amount), status: num(r.amount) > 0 ? '已计价' : '金额待核实'
    })
  })
  return out.sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')))
}

/* ------------------------------------------------------------------ 对账与报告 */

export function reconcile(cond) {
  const c = cond || defaultCond()
  const due = dueLines(c)
  const amountMissing = due.filter((r) => num(r.qty) > 0 && (r.amount == null || num(r.amount) <= 0)).map((r) => ({
    docNo: r.docNo, date: dateOf(r.date), material: r.materialName, code: r.materialCode, stage: r.stage,
    qty: qty(r.qty), amount: r.amount == null ? '金额待核实' : money(r.amount), issue: '数量有据，单价缺失',
    duty: r.kind === 'inbound' ? '采购员 / 仓库管理员' : '物资管理员（核销计价）'
  }))
  const batchMissing = []
  state.inbound.filter((r) => !r.batchNo && (!c.period || monthOf(r.inboundAt) === c.period) && (!c.material || r.materialCode === c.material) && (!c.warehouse || r.warehouse === c.warehouse)).forEach((r) => {
    batchMissing.push({ docNo: r.inboundNo, date: dateOf(r.inboundAt), material: r.materialName, code: r.materialCode, stage: '入库', qty: qty(r.qty), amount: money(r.amount), issue: '入库单未登记批次码，批次成本无法归集', duty: '仓库管理员（批次登记）' })
  })
  state.writeoff.filter((w) => w.status === '已确认' && w.redFlag !== '是' && !w.batchNo && (!c.period || monthOf(w.confirmAt) === c.period) && (!c.material || w.materialCode === c.material)).forEach((w) => {
    batchMissing.push({ docNo: w.writeoffNo, date: dateOf(w.confirmAt), material: w.materialName, code: w.materialCode, stage: '核销', qty: qty(w.qty), amount: money(w.amount), issue: '核销单未登记批次，无法回溯入库成本', duty: '物资管理员（核销批次）' })
  })
  const redRows = state.writeoff.filter((w) => w.redFlag === '是' && (!c.period || monthOf(w.confirmAt) === c.period) && (!c.material || w.materialCode === c.material)).map((w) => {
    const pr = priceOf(w.materialCode, w.batchNo || '')
    const expected = pr.price == null ? null : r2(num(w.qty) * pr.price)
    const diff = expected == null ? null : r2(num(w.amount) - expected)
    return {
      docNo: w.writeoffNo, date: dateOf(w.confirmAt), material: w.materialName, code: w.materialCode,
      qty: qty(w.qty), amount: money(w.amount), expected: expected == null ? '—' : money(expected),
      diff: diff == null ? '—' : money(diff), priceSource: pr.source,
      issue: diff == null ? '缺价，无法核对冲销金额' : (Math.abs(diff) <= 0.02 ? '冲销金额与数量×单价一致' : '冲销金额与数量×单价不符'),
      mismatch: diff != null && Math.abs(diff) > 0.02, duty: '成本会计 / 物资管理员'
    }
  })
  const headerOnly = state.outbound.filter((o) => (!c.period || monthOf(o.issuedAt) === c.period) && (!c.warehouse || o.warehouse === c.warehouse) && (!c.org || o.reqOrg === c.org)).map((o) => ({
    docNo: o.outboundNo, date: dateOf(o.issuedAt), material: o.reqOrg, code: o.reqNo, stage: '发放',
    qty: qty(o.totalQty), amount: money(o.totalAmount), issue: '出库单只有单头，明细按领用单还原后核价',
    duty: '仓库管理员（出库明细）'
  }))
  return {
    amountMissing,
    batchMissing,
    redRows,
    redMismatch: redRows.filter((r) => r.mismatch),
    headerOnly,
    counts: {
      amountMissing: amountMissing.length, batchMissing: batchMissing.length,
      redChecked: redRows.length, redMismatch: redRows.filter((r) => r.mismatch).length,
      headerOnly: headerOnly.length
    }
  }
}

export function docList(cond) {
  const c = cond || defaultCond()
  const docs = []
  purchaseRows(c).forEach((r) => docs.push({ type: '采购入库单', docNo: r.docNo, date: dateOf(r.date), material: r.materialName, qty: qty(r.qty), amount: money(r.amount), status: r.status, link: r.linkNo || '—' }))
  confirmedWriteoffs(c).forEach((r) => docs.push({ type: '消耗核销单', docNo: r.docNo, date: dateOf(r.date), material: r.materialName, qty: qty(r.qty), amount: money(r.amount), status: r.status, link: r.reqNo || '—' }))
  state.outbound.filter((o) => (!c.period || monthOf(o.issuedAt) === c.period) && (!c.warehouse || o.warehouse === c.warehouse) && (!c.org || o.reqOrg === c.org)).forEach((o) => {
    docs.push({ type: '出库单（单头）', docNo: o.outboundNo, date: dateOf(o.issuedAt), material: o.reqOrg, qty: qty(o.totalQty), amount: money(o.totalAmount), status: o.status, link: o.reqNo })
  })
  return docs
}

export function reportInfo(cond) {
  const c = cond || defaultCond()
  const s = stats(c)
  const docs = docList(c)
  return {
    reportNo: 'WZCBG' + today().replace(/-/g, '') + String(state.authored.reports.length + 1).padStart(3, '0'),
    generatedAt: nowStamp(), generatedBy: currentUser().name,
    pricingVersion: PRICING_VERSION, currency: CURRENCY,
    condText: condText(c), period: c.period,
    totals: { purchase: s.purchaseAmt, stock: s.stockValue, consume: s.consumeAmt, loss: s.lossAmt, missing: s.missingPrice },
    excluded: s.excluded, excludedCount: s.excludedCount,
    docs, docCount: docs.length,
    stockAt: s.stockAt
  }
}

export function saveReport(cond) {
  if (!permissions().report) return { ok: false, msg: '当前账号没有生成报告的权限' }
  const info = reportInfo(cond)
  const rec = {
    reportNo: info.reportNo, at: info.generatedAt, by: info.generatedBy, period: info.period,
    condText: info.condText, pricingVersion: info.pricingVersion,
    totals: info.totals, docCount: info.docCount, excludedCount: info.excludedCount,
    cond: Object.assign({}, cond || defaultCond())
  }
  state.authored.reports.unshift(rec)
  state.authored.reports = state.authored.reports.slice(0, 30)
  writeStore()
  return { ok: true, report: rec, info }
}
export function reports() { return state.authored.reports }
