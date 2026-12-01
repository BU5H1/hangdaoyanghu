/**
 * 养护物资管理 · 消耗核查 · 演示数据层
 *
 * 口径说明：
 * - mat_consume_writeoff 是演示库只读种子（40 条：已确认 18 / 待确认 6 / 待审核 6 / 已红冲 5 / 草稿 5），
 *   没有「来源行」概念，也没有领用方余额。领用明细在 mat_requisition_item.issued_qty，
 *   出库单只有单头，因此本页按「领用单 + 物资」聚合来源行：已领 = 签发量，已核销 = 已确认核销单数量，
 *   剩余可核销 = 已领 − 已退回 − 已核销 − 在审占用。
 * - 在库损失直接取 mat_batch.qty_left，确认报废时调用台账 issueStock 扣减库存与批次结余，
 *   流水类型写「报废」，台账页同步看到减量。
 * - 所有写操作落 localStorage yh_mat_writeoff_v1，清缓存回到种子态。
 */
import { crud } from '../api'
import * as L from './mat-ledger'

const STORE_KEY = 'yh_mat_writeoff_v1'

export const API = {
  writeoff: 'mat/consume-writeoff',
  req: 'mat/requisition',
  reqItem: 'mat/requisition-item',
  stock: 'mat/stock',
  batch: 'mat/batch',
  instance: 'mat/instance',
  material: 'mat/material'
}

export const CAUSES = ['使用消耗', '损坏', '报废', '遗失']
export const STATUS = ['草稿', '待审核', '已确认', '已退回', '已作废']
export const NEED_EVIDENCE = ['报废', '遗失']
export const TAB_TITLE = { pending: '待核销领用记录', stock: '在库损失', records: '核销记录' }
export const TAB_HINT = {
  pending: '按领用单来源行列出已领、已退回、已核销与剩余可核销量，选中后登记核销',
  stock: '在库直接报废：确认后仓库与批次结余同步减量，领用方余额不变',
  records: '草稿可继续修改，提交后转待审核，退回原因与重提版本都在详情里'
}

export const num = L.num
export const r2 = L.r2
export const money = L.money
export const today = L.today
export const nowStamp = L.nowStamp

const state = {
  loaded: false,
  loading: null,
  source: 'seed',
  error: '',
  writeoffs: [],
  reqs: [],
  items: [],
  stocks: [],
  batches: [],
  instances: [],
  materials: [],
  authored: emptyAuthored()
}

function emptyAuthored() {
  return { vouchers: [], seq: 0, instanceUsed: {}, audit: [] }
}

export function currentUser() { return L.currentUser() }
export function me() { return L.currentUser() }
export function permissions() {
  const u = L.currentUser()
  const admin = u.username === 'admin' || u.name === '中心管理员'
  const role = String(u.role || u.post || '')
  return { write: admin || /物资管理员|仓库管理员|资产管理/.test(role), audit: admin || /物资管理员|中心管理员|部长/.test(role) }
}

export function resetDemo() {
  state.authored = emptyAuthored()
  persist()
}

function persist() {
  try { localStorage.setItem(STORE_KEY, JSON.stringify({ v: 1, at: nowStamp(), authored: state.authored })) } catch (e) { /* 演示态不阻断 */ }
}

function loadAuthored() {
  try {
    const raw = localStorage.getItem(STORE_KEY)
    if (!raw) return
    const obj = JSON.parse(raw)
    if (obj && obj.authored) state.authored = Object.assign(emptyAuthored(), obj.authored)
  } catch (e) { /* 忽略坏数据 */ }
}

const gate = { loaded: false, loading: null }
export function ensureLoaded() {
  if (gate.loaded) return Promise.resolve()
  if (gate.loading) return gate.loading
  loadAuthored()
  gate.loading = Promise.all([
    L.ensureLoaded(),
    crud.list(API.writeoff), crud.list(API.req), crud.list(API.reqItem),
    crud.list(API.stock), crud.list(API.batch), crud.list(API.instance), crud.list(API.material)
  ]).then(([, wo, req, items, stocks, batches, instances, materials]) => {
    state.writeoffs = wo || []
    state.reqs = req || []
    state.items = items || []
    state.stocks = stocks || []
    state.batches = batches || []
    state.instances = instances || []
    state.materials = materials || []
    state.loaded = true
    state.source = 'seed'
    gate.loaded = true
  }).catch((e) => {
    state.error = '读取核销数据失败：' + (e && e.message ? e.message : e)
    gate.loading = null
  })
  return gate.loading
}

export function _state() { return state }

export function materialOf(code) { return state.materials.find((m) => m.materialCode === code) || null }
export function unitOf(code) { const m = materialOf(code); return m ? (m.unit || '') : '' }
export function granularityOf(code) { const m = materialOf(code); return m ? m.manageGranularity : '批次管理' }
export function reqOf(no) { return state.reqs.find((r) => r.reqNo === no) || null }
export function reqItemsOf(no) { return state.items.filter((i) => i.reqNo === no) }

export function lineKey(reqNo, code) { return reqNo + '|' + code }

function seedRecords() {
  return state.writeoffs.map((w) => {
    const st = w.status === '待确认' ? '待审核' : w.status === '已红冲' ? '已作废' : w.status
    const r = reqOf(w.reqNo)
    return {
      voucherNo: w.writeoffNo,
      seed: true,
      sourceType: w.reqNo ? '领用核销' : '在库损失',
      reqNo: w.reqNo || '',
      outboundNo: w.outboundNo || '',
      materialCode: w.materialCode,
      materialName: w.materialName,
      batchNo: w.batchNo || '',
      instanceCode: w.instanceCode || '',
      qty: num(w.qty),
      amount: w.amount == null ? null : num(w.amount),
      cause: w.writeoffType,
      reason: w.reason || '',
      evidence: w.evidence || '',
      useNote: w.reason || '',
      attachments: w.evidence ? [{ name: w.evidence, at: w.confirmAt || w.createTime }] : [],
      keeper: w.applyBy || '—',
      org: r ? r.reqOrg : '',
      taskNo: r ? (r.planTaskNo || '') : '',
      occurDate: (w.confirmAt || w.createTime || '').slice(0, 10),
      status: st,
      confirmBy: w.confirmBy || '',
      confirmAt: w.confirmAt || '',
      auditBy: w.auditBy || '',
      costStatus: st === '已确认' ? '已核成本' : '成本待核',
      redFlag: !!w.redFlag,
      version: 1,
      versions: [],
      timeline: []
    }
  })
}

export function vouchers() {
  return seedRecords().concat(state.authored.vouchers || [])
}

function occupyOf(records) {
  const map = {}
  records.forEach((r) => {
    if (!r.reqNo) return
    if (!['待审核', '已确认'].includes(r.status)) return
    const k = lineKey(r.reqNo, r.materialCode)
    map[k] = r2((map[k] || 0) + num(r.qty))
  })
  return map
}

function confirmedOf(records) {
  const map = {}
  records.forEach((r) => {
    if (r.status !== '已确认' || !r.reqNo) return
    const k = lineKey(r.reqNo, r.materialCode)
    map[k] = r2((map[k] || 0) + num(r.qty))
  })
  return map
}

function lostOf(records) {
  const map = {}
  records.forEach((r) => {
    if (r.seed || r.status !== '已确认' || r.sourceType !== '在库损失') return
    const k = r.materialCode + '|' + r.batchNo
    map[k] = r2((map[k] || 0) + num(r.qty))
  })
  return map
}

/** 已退回：台账里按原出库单记录的退库流水（签收差异核实后回补）。 */
function returnedOf(code) {
  return L.flowsOfMaterial(code).filter((f) => f.changeType === '退库').reduce((n, f) => r2(n + Math.abs(num(f.changeQty))), 0)
}

export function pendingRows() {
  const records = vouchers()
  const occupied = occupyOf(records)
  const confirmed = confirmedOf(records)
  const rows = []
  state.items.filter((i) => num(i.issuedQty) > 0).forEach((i) => {
    const req = reqOf(i.reqNo)
    const k = lineKey(i.reqNo, i.materialCode)
    const issued = num(i.issuedQty)
    const done = confirmed[k] || 0
    const locked = occupied[k] || 0
    const returned = returnedOf(i.materialCode)
    const left = r2(issued - returned - locked)
    if (left <= 0.0001) return
    const m = materialOf(i.materialCode)
    rows.push({
      key: k,
      reqNo: i.reqNo,
      reqOrg: req ? req.reqOrg : '',
      requisitioner: req ? (req.realUser || req.requisitioner) : '',
      planTaskNo: req ? (req.planTaskNo || '') : '',
      taskName: req ? (req.useDesc || '') : '',
      useLocation: i.useLocation || '',
      materialCode: i.materialCode,
      materialName: i.materialName,
      specModel: i.specModel || '',
      unit: i.unit || (m ? m.unit : ''),
      granularity: granularityOf(i.materialCode),
      batchNo: '',
      issued: r2(issued),
      returned: r2(returned),
      written: r2(done),
      inAudit: r2(Math.max(0, locked - done)),
      left,
      reqStatus: req ? req.status : ''
    })
  })
  return rows
}

function batchRemaining(code, batchNo, warehouse) {
  const s = state.stocks.find((x) => x.materialCode === code && x.batchNo === batchNo && (!warehouse || x.warehouse === warehouse))
  const done = lostOf(vouchers())[code + '|' + batchNo] || 0
  if (s) return r2(num(s.qtyOnHand) - done)
  const b = state.batches.find((x) => x.batchNo === batchNo && x.materialCode === code)
  return b ? r2(num(b.qtyLeft) - done) : 0
}

export function stockLossRows() {
  const lost = lostOf(vouchers())
  return state.stocks.filter((s) => num(s.qtyOnHand) > 0).map((s) => {
    const done = lost[s.materialCode + '|' + s.batchNo] || 0
    const remain = r2(num(s.qtyOnHand) - done)
    if (remain <= 0.0001) return null
    const m = materialOf(s.materialCode)
    const b = state.batches.find((x) => x.batchNo === s.batchNo)
    return {
      key: 'S|' + s.materialCode + '|' + s.batchNo + '|' + s.warehouse,
      reqNo: '',
      batchNo: s.batchNo,
      materialCode: s.materialCode,
      materialName: s.materialName,
      specModel: m ? (m.specModel || '') : '',
      unit: unitOf(s.materialCode),
      granularity: granularityOf(s.materialCode),
      warehouse: s.warehouse,
      location: s.location,
      qtyOnHand: remain,
      lost: r2(done),
      left: remain,
      expiryDate: b ? (b.expiryDate || '') : '',
      status: b ? b.status : '在库'
    }
  }).filter(Boolean)
}

export function recordRows() { return vouchers().sort((a, b) => String(b.occurDate || '').localeCompare(String(a.occurDate || ''))) }

export function counts() {
  const recs = vouchers()
  return {
    pending: pendingRows().length,
    stock: stockLossRows().length,
    audit: recs.filter((r) => r.status === '待审核').length,
    confirmed: recs.filter((r) => r.status === '已确认').length,
    draft: recs.filter((r) => r.status === '草稿').length,
    rejected: recs.filter((r) => r.status === '已退回').length,
    voided: recs.filter((r) => r.status === '已作废').length
  }
}

export function orgs() { return [...new Set(state.reqs.map((r) => r.reqOrg).filter(Boolean))] }
export function warehouses() { return [...new Set(state.stocks.map((s) => s.warehouse).filter(Boolean))] }
export function tasks() { return [...new Set(state.reqs.map((r) => r.planTaskNo).filter(Boolean))] }
export function useLocations() { return [...new Set(state.items.map((i) => i.useLocation).filter(Boolean))] }

export function instancesOf(code) {
  const used = state.authored.instanceUsed || {}
  return state.instances.filter((i) => i.materialCode === code && i.status === '已发放' && !used[i.instanceCode])
}

export function batchOptions(code, warehouse) {
  const lost = lostOf(vouchers())
  return state.batches.filter((b) => b.materialCode === code && num(b.qtyLeft) > 0 && (!warehouse || b.warehouse === warehouse))
    .map((b) => ({ batchNo: b.batchNo, warehouse: b.warehouse, location: b.location, qtyLeft: r2(num(b.qtyLeft) - (lost[code + '|' + b.batchNo] || 0)), expiryDate: b.expiryDate || '' }))
    .filter((b) => b.qtyLeft > 0)
}

export function voucherOf(no) { return vouchers().find((v) => v.voucherNo === no) || null }

export function balanceOf(v) {
  if (!v) return { before: null, after: null, note: '' }
  const qty = num(v.qty)
  if (v.sourceType === '在库损失') {
    if (v.stockAfter != null) {
      const after = num(v.stockAfter)
      const before = v.stockBefore != null ? num(v.stockBefore) : r2(after + qty)
      return { before, after, note: '仓库批次余额' }
    }
    const current = batchRemaining(v.materialCode, v.batchNo, v.warehouse)
    return { before: current, after: r2(current - qty), note: '仓库批次余额' }
  }
  const item = state.items.find((i) => i.reqNo === v.reqNo && i.materialCode === v.materialCode)
  const issued = item ? num(item.issuedQty) : 0
  if (!item) return { before: null, after: null, note: '来源领用单不在种子台账内' }
  const returned = returnedOf(v.materialCode)
  const confirmedOthers = vouchers().filter((x) => x.status === '已确认' && x.voucherNo !== v.voucherNo && x.reqNo === v.reqNo && x.materialCode === v.materialCode)
    .reduce((n, x) => r2(n + num(x.qty)), 0)
  const current = r2(issued - returned - confirmedOthers - (v.status === '已确认' ? qty : 0))
  const after = v.status === '已确认' ? current : r2(current - qty)
  return { before: r2(after + qty), after, note: '领用方持有' }
}

export function detailOf(no) {
  const v = voucherOf(no)
  if (!v) return null
  const req = reqOf(v.reqNo)
  const item = state.items.find((i) => i.reqNo === v.reqNo && i.materialCode === v.materialCode)
  const stock = v.batchNo ? state.stocks.find((s) => s.materialCode === v.materialCode && s.batchNo === v.batchNo) : null
  const bal = balanceOf(v)
  return { voucher: v, req, item, stock, balance: bal, timeline: timelineOf(v) }
}

export function timelineOf(v) {
  const base = []
  if (v.seed) {
    base.push({ at: (v.occurDate || '') + ' 09:00:00', text: '历史核销单导入（种子）', who: v.keeper || '系统' })
  } else {
    (v.versions || []).forEach((ver) => {
      base.push({ at: ver.at, text: 'v' + ver.version + ' ' + ver.action + (ver.note ? '：' + ver.note : ''), who: ver.by })
    })
  }
  if (v.status === '已确认') base.push({ at: v.confirmAt, text: '审核通过，生成核销编号 ' + v.voucherNo + '，成本状态 ' + v.costStatus, who: v.confirmBy || v.auditBy })
  if (v.status === '已退回') base.push({ at: v.rejectAt || '', text: '审核退回：' + (v.rejectReason || ''), who: v.rejectBy || '' })
  if (v.status === '已作废') base.push({ at: v.confirmAt || '', text: '单据已红冲 / 作废，不再占用余额', who: v.confirmBy || '' })
  return base.concat(v.timeline || []).sort((a, b) => String(a.at).localeCompare(String(b.at)))
}

/** 余额预览：领用方余额 = 已领 − 已退回 − 已占用（含本次）；在库来源另算仓库余额。 */
export function preview(payload) {
  const p = payload || {}
  const qty = num(p.qty)
  if (p.sourceType === '在库损失') {
    const before = batchRemaining(p.materialCode, p.batchNo, p.warehouse)
    const b = state.batches.find((x) => x.batchNo === p.batchNo && x.materialCode === p.materialCode)
    return { holderBefore: null, holderAfter: null, stockBefore: before, stockAfter: r2(before - qty), unit: unitOf(p.materialCode), warehouse: b ? b.warehouse : (p.warehouse || '') }
  }
  const item = state.items.find((i) => i.reqNo === p.reqNo && i.materialCode === p.materialCode)
  const issued = item ? num(item.issuedQty) : 0
  const row = pendingRows().find((r) => r.key === lineKey(p.reqNo, p.materialCode))
  const ex = p.voucherNo ? voucherOf(p.voucherNo) : null
  const own = ex && ex.status === '待审核' ? num(ex.qty) : 0
  const base = row ? r2(row.left + own) : issued
  return { holderBefore: r2(base), holderAfter: r2(base - qty), stockBefore: null, stockAfter: null, unit: unitOf(p.materialCode), warehouse: '' }
}

export function validate(payload, opts) {
  const p = payload || {}
  const draft = !!(opts && opts.draft)
  const errors = []
  if (!p.sourceType) errors.push({ field: 'source', text: '缺少核销来源' })
  if (!p.cause) errors.push({ field: 'cause', text: '请选择核销原因' })
  const qty = num(p.qty)
  if (!(qty > 0)) errors.push({ field: 'qty', text: '核销数量必须大于 0' })
  if (!p.occurDate) errors.push({ field: 'occurDate', text: '请填写发生日期' })
  if (!draft && !String(p.keeper || '').trim()) errors.push({ field: 'keeper', text: '请填写保管人' })
  const attachments = p.attachments || []
  if (!draft && NEED_EVIDENCE.includes(p.cause)) {
    if (!String(p.reason || '').trim()) errors.push({ field: 'reason', text: p.cause + '必须填写情况说明' })
    if (!attachments.length && !String(p.evidence || '').trim()) errors.push({ field: 'evidence', text: p.cause + '必须上传对应证明材料' })
    if (!String(p.useNote || '').trim()) errors.push({ field: 'useNote', text: '请填写实际用途 / 现场情况' })
  }
  if (p.sourceType === '在库损失') {
    if (!p.batchNo) errors.push({ field: 'batchNo', text: '在库报废必须选择批次' })
    const remain = batchRemaining(p.materialCode, p.batchNo)
    if (qty > remain + 0.0001) errors.push({ field: 'qty', text: '核销数量 ' + r2(qty) + ' 超过批次在库量 ' + r2(remain) })
  } else {
    const row = pendingRows().find((r) => r.key === lineKey(p.reqNo, p.materialCode))
    const ex = p.voucherNo ? voucherOf(p.voucherNo) : null
    const own = ex && ex.status === '待审核' && ex.reqNo === p.reqNo && ex.materialCode === p.materialCode ? num(ex.qty) : 0
    const limit = row ? r2(row.left + own) : 0
    if (!row) errors.push({ field: 'source', text: '来源行不存在或已核销完毕' })
    else if (qty > limit + 0.0001) errors.push({ field: 'qty', text: '核销数量 ' + r2(qty) + ' 超过剩余可核销量 ' + limit })
    if (!draft && granularityOf(p.materialCode) === '单件管理') {
      const picked = p.instances || []
      if (Math.abs(picked.length - qty) > 0.0001) errors.push({ field: 'instances', text: '单件管理物资需逐件选择实物编号：已选 ' + picked.length + ' 件，核销数量 ' + r2(qty) })
    }
  }
  return errors
}

function nextNo(prefix) {
  state.authored.seq = num(state.authored.seq) + 1
  const d = today().replace(/-/g, '')
  return prefix + d + String(state.authored.seq % 1000).padStart(3, '0')
}

export function saveVoucher(payload, submit) {
  const p = payload || {}
  const errors = validate(p, { draft: !submit })
  if (errors.length) return { ok: false, errors }
  const existing = p.voucherNo ? voucherOf(p.voucherNo) : null
  const at = nowStamp()
  if (existing) {
    if (existing.seed) return { ok: false, errors: [{ field: 'source', text: '种子核销单只读，不能修改' }] }
    if (existing.status !== '草稿' && existing.status !== '已退回') return { ok: false, errors: [{ field: 'source', text: '只有草稿或退回单可以修改' }] }
    const ver = num(existing.version) + 1
    existing.qty = r2(p.qty)
    existing.cause = p.cause
    existing.reason = p.reason || ''
    existing.evidence = p.evidence || ''
    existing.useNote = p.useNote || ''
    existing.attachments = p.attachments || []
    existing.instances = p.instances || []
    existing.keeper = p.keeper
    existing.occurDate = p.occurDate
    existing.taskNo = p.taskNo || ''
    existing.org = p.org || existing.org
    existing.batchNo = p.batchNo || existing.batchNo
    existing.status = submit ? '待审核' : '草稿'
    existing.version = ver
    existing.versions = (existing.versions || []).concat([{ version: ver, action: submit ? '重提审核' : '保存修改', at, by: me().name, note: p.changeNote || '' }])
    persist()
    return { ok: true, voucher: existing, errors: [] }
  }
  const v = {
    voucherNo: nextNo('WZHX'),
    seed: false,
    sourceType: p.sourceType,
    reqNo: p.reqNo || '',
    outboundNo: p.outboundNo || '',
    materialCode: p.materialCode,
    materialName: p.materialName || (materialOf(p.materialCode) || {}).materialName,
    batchNo: p.batchNo || '',
    instanceCode: (p.instances || []).join(','),
    instances: p.instances || [],
    qty: r2(p.qty),
    amount: null,
    cause: p.cause,
    reason: p.reason || '',
    evidence: p.evidence || '',
    useNote: p.useNote || '',
    attachments: p.attachments || [],
    keeper: p.keeper,
    org: p.org || '',
    taskNo: p.taskNo || '',
    occurDate: p.occurDate,
    status: submit ? '待审核' : '草稿',
    costStatus: '成本待核',
    version: 1,
    versions: [{ version: 1, action: submit ? '提交审核' : '保存草稿', at, by: me().name }],
    timeline: [],
    warehouse: p.warehouse || ''
  }
  state.authored.vouchers.unshift(v)
  persist()
  return { ok: true, voucher: v, errors: [] }
}

export function submitVoucher(no) {
  const v = voucherOf(no)
  if (!v || v.seed) return { ok: false, error: '单据不存在或为种子只读' }
  if (v.status !== '草稿' && v.status !== '已退回') return { ok: false, error: '当前状态不能提交' }
  const errors = validate(Object.assign({}, v, { attachments: v.attachments }))
  if (errors.length) return { ok: false, errors }
  v.status = '待审核'
  v.version = num(v.version) + 1
  v.versions = (v.versions || []).concat([{ version: v.version, action: '提交审核', at: nowStamp(), by: me().name }])
  persist()
  return { ok: true, voucher: v }
}

export function auditVoucher(no, pass, note) {
  const v = voucherOf(no)
  if (!v || v.seed) return { ok: false, error: '单据不存在或为种子只读' }
  if (v.status !== '待审核') return { ok: false, error: '只有待审核单据可以处理' }
  if (!permissions().audit) return { ok: false, error: '当前账号没有核销审核权限' }
  if (!pass && !String(note || '').trim()) return { ok: false, error: '退回必须填写原因' }
  if (pass) {
    const errors = validate(Object.assign({}, v, { attachments: v.attachments }))
    const stale = errors.find((e) => e.field === 'qty')
    if (stale) return { ok: false, errors, stale: true }
    if (v.sourceType === '在库损失') {
      const r = L.issueStock({ materialCode: v.materialCode, batchNo: v.batchNo, warehouse: v.warehouse, qty: v.qty, billNo: v.voucherNo, remark: '在库核销报废：' + v.cause, changeType: '报废' })
      if (!r.ok) return { ok: false, errors: [{ field: 'qty', text: r.error }], stale: true }
      v.warehouse = r.stock.warehouse
      v.stockBefore = v.stockBefore != null ? v.stockBefore : r.flow.qtyBefore
      v.stockAfter = r.flow.qtyAfter
    }
    if (v.instances && v.instances.length) {
      v.instances.forEach((code) => { state.authored.instanceUsed[code] = v.voucherNo })
    }
    v.status = '已确认'
    v.confirmBy = me().name
    v.confirmAt = nowStamp()
    v.costStatus = '成本待核'
    v.timeline = (v.timeline || []).concat([{ at: v.confirmAt, text: '核销确认：' + v.qty + ' ' + unitOf(v.materialCode) + '，成本待核', who: me().name }])
  } else {
    v.status = '已退回'
    v.rejectBy = me().name
    v.rejectAt = nowStamp()
    v.rejectReason = String(note || '')
    v.timeline = (v.timeline || []).concat([{ at: v.rejectAt, text: '审核退回：' + note, who: me().name }])
  }
  persist()
  return { ok: true, voucher: v }
}

/** 已确认核销单的成本状态批量标记（演示：财务复核后由本页「同步成本」触发）。 */
export function markCostReady(no) {
  const v = voucherOf(no)
  if (!v || v.seed || v.status !== '已确认') return { ok: false }
  v.costStatus = '已核成本'
  persist()
  return { ok: true }
}