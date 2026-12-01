/**
 * 养护物资管理 · 发放出库 · 演示数据层
 *
 * 为什么放在前端：
 * mat_requisition / mat_requisition_item / mat_outbound 是演示库的只读种子，schema 里没有
 * mat_outbound_item（出库单只存单头 item_count / total_qty），说明要求「选批次 → 填实发 →
 * 核实物编号 → 提交预览 → 落账到库存流水 → 签收与差异」每一步都能回放，直接写后端既会污染
 * 演示库也没法演示重试与差异。所以首次进入用后端种子，写操作记在 localStorage
 * （key: yh_mat_issue_v1），清缓存即回到种子态。
 *
 * 库存口径与台账页共用（都落在 yh_mat_ledger_v1）：出库一次，库存余额、批次结余、出库流水
 * 三处同时生效，切到物资器材台账看到的是扣减后的数量；签收差异里的「退回」经核实后由
 * returnStock 回补库存并写一条正向退库流水，与发放流水互为反向，历史凭证数量不改。
 *
 * 种子数据的已知缺口（页面必须如实标注，不补造）：
 * - 48 张种子出库单里只有 1 张能按 req_no 找到来源申请，47 张既无明细行也无流水；
 * - 单件管理物资每个品规只登记了 6 条实物编号（3 条在库），少于核准量时只能按已登记件数发。
 */
import { crud } from '../api'
import * as L from './mat-ledger'

const STORE_KEY = 'yh_mat_issue_v1'

export const API = {
  req: 'mat/requisition',
  reqItem: 'mat/requisition-item',
  outbound: 'mat/outbound',
  instance: 'mat/instance',
  material: 'mat/material'
}

/** 可发放的领用申请状态：待出库 / 部分出库 / 已批准（其余状态不进入待发列表）。 */
export const PENDING_STATUS = ['待出库', '部分出库', '已批准']
export const DIFF_OPTIONS = ['短收', '错发', '退回']
export const TAB_TITLE = { pending: '待发放', issued: '已出库', sign: '待签收' }
export const TAB_HINT = {
  pending: '点申请号或「发放登记」进入批次分配',
  issued: '点出库单号查看凭证、发放通知与差异记录',
  sign: '点「签收」确认收到的数量，短收 / 错发 / 退回要填原因并留处理记录'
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
  reqs: [],
  reqItems: [],
  outbounds: [],
  instances: [],
  materials: [],
  authored: emptyAuthored()
}

export const _state = state

function emptyAuthored() {
  return {
    outbounds: [],
    lines: [],
    signatures: {},
    diffs: [],
    instanceChanges: {},
    reqIssued: {},
    reqStatus: {},
    timeline: {},
    outboundOver: {},
    rets: {},
    reqs: [],
    seq: 0
  }
}

export function currentUser() {
  return L.currentUser()
}

export function me() {
  const u = L.currentUser()
  return { name: u.name, dept: u.dept }
}

/** 演示权限：管理员 / 中心管理员 / 物资管理员 / 资产管理科 可发放、签收；其余只读。 */
export function permissions() {
  const u = L.currentUser()
  const full = u.account === 'admin' || u.name === '中心管理员' || u.name === '物资管理员' || u.dept === '资产管理科'
  return { issue: full, sign: full }
}

function readStore() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORE_KEY) || 'null')
    if (!raw || raw.v !== 1) return null
    return raw.authored || null
  } catch (e) {
    return null
  }
}

function writeStore() {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify({ v: 1, at: nowStamp(), authored: state.authored }))
  } catch (e) {
    /* 忽略容量异常：本页仍可继续操作，只是刷新后回到种子态 */
  }
}

function stamp(prefix) {
  state.authored.seq = num(state.authored.seq) + 1
  const d = nowStamp().replace(/[-: ]/g, '')
  return prefix + d + String(state.authored.seq % 1000).padStart(3, '0')
}

export function newSubmitKey(prefix) {
  return (prefix || 'K') + nowStamp().replace(/[-: ]/g, '') + String(Math.floor(Math.random() * 9000) + 1000)
}

export function resetDemo() {
  localStorage.removeItem(STORE_KEY)
  state.authored = emptyAuthored()
  state.loaded = false
  state.loading = null
  return ensureLoaded(true)
}

/* --------------------------------------------------------------- 种子加载 */

export async function ensureLoaded(force) {
  if (state.loaded && !force) return state
  if (state.loading) return state.loading
  state.loading = (async () => {
    const cache = readStore()
    if (cache) state.authored = Object.assign(emptyAuthored(), cache)
    try {
      const res = await Promise.all([
        crud.list(API.req).catch(() => []),
        crud.list(API.reqItem).catch(() => []),
        crud.list(API.outbound).catch(() => []),
        crud.list(API.instance).catch(() => []),
        crud.list(API.material).catch(() => [])
      ])
      state.reqs = Array.isArray(res[0]) ? res[0] : []
      state.reqItems = Array.isArray(res[1]) ? res[1] : []
      state.outbounds = Array.isArray(res[2]) ? res[2] : []
      state.instances = Array.isArray(res[3]) ? res[3] : []
      state.materials = Array.isArray(res[4]) ? res[4] : []
      if (!state.reqs.length) throw new Error('empty')
      state.error = ''
      state.source = cache ? 'local' : 'seed'
    } catch (e) {
      state.reqs = []
      state.reqItems = []
      state.outbounds = []
      state.instances = []
      state.materials = []
      state.source = 'empty'
      state.error = '领用申请种子未取到，页面数据可能不完整'
    }
    try {
      await L.ensureLoaded()
    } catch (e) {
      /* 台账侧不可用时库存按空处理，页面会提示没有可用批次 */
    }
    applyAuthoredReqs()
    state.loaded = true
    state.loading = null
    return state
  })()
  return state.loading
}

/* ------------------------------------------------- 领用页核准后登记的单据 */

/** 领用页核准时登记过来的本机单据：单头按 reqNo 覆盖种子，明细整组替换 */
function applyAuthoredReqs() {
  ;(state.authored.reqs || []).forEach((snap) => {
    if (!snap || !snap.head || !snap.head.reqNo) return
    const head = Object.assign({}, snap.head)
    const idx = state.reqs.findIndex((r) => r.reqNo === head.reqNo)
    if (idx >= 0) state.reqs[idx] = Object.assign({}, state.reqs[idx], head)
    else state.reqs.unshift(head)
    const lines = (snap.lines || []).map((l) => Object.assign({}, l, { reqNo: head.reqNo }))
    if (lines.length) state.reqItems = state.reqItems.filter((i) => i.reqNo !== head.reqNo).concat(lines)
    if (!state.authored.reqStatus[head.reqNo]) state.authored.reqStatus[head.reqNo] = head.status
  })
}

/** 领用核准后调用：登记进待发放池（按 reqNo 幂等覆盖） */
export function registerRequisition(snap) {
  const head = snap && snap.head
  if (!head || !head.reqNo) return null
  state.authored.reqs = (state.authored.reqs || []).filter((s) => s.head && s.head.reqNo !== head.reqNo)
  state.authored.reqs.push({ head: Object.assign({}, head), lines: (snap.lines || []).map((l) => Object.assign({}, l)) })
  if (!state.authored.reqStatus[head.reqNo]) state.authored.reqStatus[head.reqNo] = head.status
  applyAuthoredReqs()
  writeStore()
  return head.reqNo
}

/* --------------------------------------------------------------- 基础查询 */

export function reqOf(reqNo) {
  return state.reqs.find((r) => r.reqNo === reqNo) || null
}

export function reqLines(reqNo) {
  return state.reqItems.filter((i) => i.reqNo === reqNo)
}

export function materialOf(code) {
  return state.materials.find((m) => m.materialCode === code) || null
}

export function granularityOf(code) {
  const m = materialOf(code)
  return m && m.manageGranularity ? m.manageGranularity : '批次管理'
}

export function approvedOf(reqNo, code) {
  const item = state.reqItems.find((i) => i.reqNo === reqNo && i.materialCode === code)
  return item ? num(item.approvedQty) : 0
}

export function issuedOf(reqNo, code) {
  const item = state.reqItems.find((i) => i.reqNo === reqNo && i.materialCode === code)
  const seed = item ? num(item.issuedQty) : 0
  const mine = num(state.authored.reqIssued[reqNo + '|' + code])
  return r2(seed + mine)
}

export function remainingOf(reqNo, code) {
  return r2(Math.max(approvedOf(reqNo, code) - issuedOf(reqNo, code), 0))
}

export function reqStatusOf(reqNo) {
  const own = state.authored.reqStatus[reqNo]
  if (own) return own
  const r = reqOf(reqNo)
  return r ? r.status : ''
}

export function linesOf(outboundNo) {
  return (state.authored.lines || []).filter((l) => l.outboundNo === outboundNo)
}

/* ------------------------------------------------------------ 批次与实物 */

/** 质量状态：有效期 + 批次状态合并成一个可读口径（页面「质量状态」列用它）。 */
export function qualityOf(expiry, batchStatus) {
  const st = String(batchStatus || '')
  if (st && /冻结|停用|报废|待检|隔离/.test(st)) return { text: st, tone: 'danger', days: null }
  const d = String(expiry || '').slice(0, 10)
  if (!d) return { text: '无有效期', tone: 'ok', days: null }
  const end = new Date(d.replace(/-/g, '/') + ' 23:59:59').getTime()
  const days = Math.floor((end - Date.now()) / 86400000)
  if (days < 0) return { text: '已过期', tone: 'danger', days }
  if (days <= 60) return { text: '临近有效期', tone: 'warn', days }
  return { text: '正常', tone: 'ok', days }
}

function qualityText(q) {
  return q && q.text ? q.text : ''
}

export function stockAvailable(code, warehouse, batchNo) {
  return r2(L.stockRows(code)
    .filter((s) => s.warehouse === warehouse && (!batchNo || s.batchNo === batchNo))
    .reduce((s, x) => s + num(x.qtyAvailable), 0))
}

/** 某物资在某仓库的可发批次（按近效期先出排序，有效期空的排最后）。 */
export function stockOptions(code, warehouse) {
  if (!code || !warehouse) return []
  return L.stockRows(code)
    .filter((s) => s.warehouse === warehouse && num(s.qtyAvailable) > 0)
    .map((s) => ({
      batchNo: s.batchNo,
      location: s.location,
      warehouse: s.warehouse,
      available: r2(s.qtyAvailable),
      price: num(s.bookPrice),
      expiryDate: s.expiryDate || '',
      batchStatus: s.batchStatus || '',
      quality: qualityOf(s.expiryDate, s.batchStatus),
      instances: inStockInstances(code, s.batchNo, s.warehouse).length
    }))
    .sort((a, b) => {
      const ea = a.expiryDate || '9999-99-99'
      const eb = b.expiryDate || '9999-99-99'
      return ea.localeCompare(eb) || String(a.batchNo).localeCompare(String(b.batchNo))
    })
}

/** 在库实物编号（叠加本页签收 / 退回后的状态）。 */
export function inStockInstances(code, batchNo, warehouse) {
  return state.instances
    .filter((x) => x.materialCode === code && x.batchNo === batchNo && (!warehouse || x.warehouse === warehouse))
    .map((x) => Object.assign({}, x, state.authored.instanceChanges[x.instanceCode] || {}))
    .filter((x) => x.status === '在库')
}

/** 一张申请能覆盖到的仓库：每行在该仓有可用量才计入。跨仓必须拆单（出库单只有一个仓库字段）。 */
export function warehouseCover(reqNo) {
  const map = {}
  reqLines(reqNo).forEach((l) => {
    L.stockRows(l.materialCode)
      .filter((s) => num(s.qtyAvailable) > 0)
      .forEach((s) => {
        const w = s.warehouse
        if (!map[w]) map[w] = { warehouse: w, lines: [], qty: 0 }
        if (map[w].lines.indexOf(l.materialCode) < 0) map[w].lines.push(l.materialCode)
        map[w].qty = r2(map[w].qty + num(s.qtyAvailable))
      })
  })
  return Object.keys(map)
    .map((k) => map[k])
    .sort((a, b) => b.lines.length - a.lines.length)
}

export function orgs() {
  const set = []
  state.reqs.forEach((r) => { if (r.reqOrg && set.indexOf(r.reqOrg) < 0) set.push(r.reqOrg) })
  return set.sort()
}

export function warehouses() {
  const list = L.warehouses()
  return list.slice().sort()
}

/* ------------------------------------------------------------------ 列表 */

function coverOfReq(reqNo) {
  return warehouseCover(reqNo)
}

export function pendingRows(filter) {
  const f = filter || {}
  return state.reqs
    .filter((r) => PENDING_STATUS.indexOf(reqStatusOf(r.reqNo)) >= 0)
    .filter((r) => reqLines(r.reqNo).some((l) => remainingOf(r.reqNo, l.materialCode) > 0))
    .filter((r) => {
      if (f.org && r.reqOrg !== f.org) return false
      if (f.reqNo && String(r.reqNo).indexOf(f.reqNo) < 0) return false
      const covers = coverOfReq(r.reqNo)
      if (f.warehouse && !covers.some((c) => c.warehouse === f.warehouse)) return false
      if (f.from && String(r.expectDate || '') < f.from) return false
      if (f.to && String(r.expectDate || '') > f.to) return false
      return true
    })
    .map((r) => {
      const lines = reqLines(r.reqNo).map((l) => ({
        materialCode: l.materialCode,
        materialName: l.materialName,
        specModel: l.specModel || '',
        unit: l.unit || '',
        approvedQty: approvedOf(r.reqNo, l.materialCode),
        issuedQty: issuedOf(r.reqNo, l.materialCode),
        remaining: remainingOf(r.reqNo, l.materialCode),
        useLocation: l.useLocation || '',
        expectUseDate: l.expectUseDate || '',
        granularity: granularityOf(l.materialCode)
      }))
      const remainingQty = r2(lines.reduce((s, x) => s + x.remaining, 0))
      const covers = coverOfReq(r.reqNo)
      return {
        key: 'REQ|' + r.reqNo,
        kind: 'req',
        reqNo: r.reqNo,
        reqOrg: r.reqOrg,
        requisitioner: r.requisitioner,
        realUser: r.realUser || '',
        useType: r.useType || '',
        useDesc: r.useDesc || '',
        planTaskNo: r.planTaskNo || '',
        expectDate: r.expectDate || '',
        applyDate: r.applyDate || '',
        emergencyFlag: r.emergencyFlag || '否',
        status: reqStatusOf(r.reqNo),
        itemCount: num(r.itemCount),
        totalQty: num(r.totalQty),
        lineCount: lines.length,
        openLineCount: lines.filter((x) => x.remaining > 0).length,
        remainingQty,
        lines,
        covers,
        warehouses: covers.map((c) => c.warehouse),
        split: covers.length > 1
      }
    })
    .sort((a, b) => String(b.expectDate).localeCompare(String(a.expectDate)))
}

function normalizeOut(o) {
  return {
    outboundNo: o.outboundNo,
    reqNo: o.reqNo || '',
    outboundType: o.outboundType || '正常出库',
    warehouse: o.warehouse || '',
    requisitioner: o.requisitioner || '',
    reqOrg: o.reqOrg || '',
    itemCount: num(o.itemCount),
    totalQty: num(o.totalQty),
    totalAmount: num(o.totalAmount),
    emergencyFlag: o.emergencyFlag || '否',
    signStatus: o.signStatus || '未签收',
    signer: o.signer || '',
    signAt: o.signAt || '',
    issuedAt: o.issuedAt || o.createTime || '',
    operator: o.operator || '',
    status: o.status || '已出库',
    remark: o.remark || '',
    mine: false
  }
}

/** 出库单（本机新建在前，种子在后，签收覆盖层叠在上面）。 */
export function outboundRows() {
  const mine = (state.authored.outbounds || []).map((o) => Object.assign(normalizeOut(o), { mine: true }))
  const seeds = state.outbounds.map(normalizeOut)
  return mine.concat(seeds).map((o) =>
    Object.assign(o, state.authored.outboundOver[o.outboundNo] || {}, { lines: linesOf(o.outboundNo) }))
}

export function issuedRows(filter, onlySign) {
  const f = filter || {}
  return outboundRows()
    .filter((o) => (onlySign
      ? (o.status === '已出库' && o.signStatus === '未签收')
      : (o.status === '已出库' || o.status === '已签收')))
    .filter((o) => {
      if (f.warehouse && o.warehouse !== f.warehouse) return false
      if (f.org && o.reqOrg !== f.org) return false
      if (f.reqNo && String(o.reqNo || o.outboundNo).indexOf(f.reqNo) < 0) return false
      const day = String(o.issuedAt || '').slice(0, 10)
      if (f.from && day && day < f.from) return false
      if (f.to && day && day > f.to) return false
      return true
    })
    .sort((a, b) => String(b.issuedAt).localeCompare(String(a.issuedAt)))
}

export function tabRows(tab, filter) {
  if (tab === 'issued') return issuedRows(filter, false)
  if (tab === 'sign') return issuedRows(filter, true)
  return pendingRows(filter)
}

export function counts(filter) {
  const f = filter || {}
  return {
    pending: pendingRows(f).length,
    issued: issuedRows(f, false).length,
    sign: issuedRows(f, true).length
  }
}

/* ------------------------------------------------------------ 申请与凭证 */

export function reqDetail(reqNo) {
  const r = reqOf(reqNo) || {}
  return {
    reqNo,
    reqOrg: r.reqOrg || '',
    requisitioner: r.requisitioner || '',
    receiver: r.realUser || r.requisitioner || '',
    useType: r.useType || '',
    useDesc: r.useDesc || '',
    planTaskNo: r.planTaskNo || '',
    expectDate: r.expectDate || '',
    applyDate: r.applyDate || '',
    emergencyFlag: r.emergencyFlag || '否',
    status: reqStatusOf(reqNo),
    itemCount: num(r.itemCount),
    totalQty: num(r.totalQty),
    remark: r.remark || '',
    covers: warehouseCover(reqNo),
    lines: reqLines(reqNo).map((l) => ({
      materialCode: l.materialCode,
      materialName: l.materialName,
      specModel: l.specModel || '',
      unit: l.unit || '',
      approvedQty: approvedOf(reqNo, l.materialCode),
      issuedQty: issuedOf(reqNo, l.materialCode),
      remaining: remainingOf(reqNo, l.materialCode),
      useLocation: l.useLocation || '',
      expectUseDate: l.expectUseDate || '',
      granularity: granularityOf(l.materialCode)
    }))
  }
}

export function flowsOfVoucher(outboundNo) {
  if (!outboundNo) return []
  return L.recentFlows('', 5000).filter((f) => f.billNo === outboundNo)
}

export function voucherOf(outboundNo) {
  const head = outboundRows().find((o) => o.outboundNo === outboundNo)
  if (!head) return null
  const lines = linesOf(outboundNo)
  const req = reqOf(head.reqNo)
  return Object.assign({}, head, {
    sourceReq: head.reqNo
      ? (req
        ? { reqNo: req.reqNo, reqOrg: req.reqOrg, requisitioner: req.requisitioner, realUser: req.realUser || '', useDesc: req.useDesc, planTaskNo: req.planTaskNo, expectDate: req.expectDate }
        : { reqNo: head.reqNo })
      : null,
    lines,
    missingLines: !lines.length,
    batches: lines.map((l) => ({
      batchNo: l.batchNo,
      materialName: l.materialName,
      qty: l.qty,
      unit: l.unit,
      location: l.location,
      quality: l.quality || ''
    })),
    locations: lines.map((l) => l.location).filter((v, i, arr) => v && arr.indexOf(v) === i),
    timeline: state.authored.timeline[outboundNo] || [],
    diffRecords: (state.authored.diffs || []).filter((d) => d.outboundNo === outboundNo),
    signature: state.authored.signatures[outboundNo] || null,
    flows: flowsOfVoucher(outboundNo)
  })
}

/* ------------------------------------------------------------------ 校验 */

/** 组装一次发放的明细（页面预览与提交共用同一份口径）。 */
export function checkIssue(payload) {
  const p = payload || {}
  const errors = []
  const stale = []
  const req = reqOf(p.reqNo)
  if (!req) return { ok: false, errors: [{ line: 0, text: '来源领用申请不存在：' + (p.reqNo || '') }], stale: [], lines: [], totals: { qty: 0, amount: 0 } }
  if (PENDING_STATUS.indexOf(reqStatusOf(p.reqNo)) < 0) {
    errors.push({ line: 0, text: '该申请当前状态为「' + reqStatusOf(p.reqNo) + '」，不在待发放范围' })
  }
  if (!p.warehouse) errors.push({ line: 0, text: '请先选择本次出库仓库（一张出库单只能对应一个仓库，跨仓请拆单）' })
  if (!permissions().issue) errors.push({ line: 0, text: '当前账号没有发放权限（演示权限：管理员 / 中心管理员 / 物资管理员 / 资产管理科）' })
  const picked = (p.lines || []).filter((l) => l.alloc && l.alloc.filter((a) => num(a.qty) > 0).length)
  if (!picked.length) errors.push({ line: 0, text: '还没有选择批次：请在明细行点「选择批次」并填写实发量' })
  const out = []
  let lineNo = 0
  picked.forEach((l) => {
    lineNo += 1
    const item = state.reqItems.find((x) => x.reqNo === p.reqNo && x.materialCode === l.materialCode)
    const name = (item && item.materialName) || l.materialName || l.materialCode
    const unit = (item && item.unit) || l.unit || ''
    if (!item) {
      errors.push({ line: lineNo, text: '第 ' + lineNo + ' 行物资不在该申请明细内' })
      return
    }
    const remaining = remainingOf(p.reqNo, l.materialCode)
    const granularity = granularityOf(l.materialCode)
    const allocs = l.alloc.filter((a) => num(a.qty) > 0)
    const qty = r2(allocs.reduce((s, a) => s + num(a.qty), 0))
    if (qty > remaining) {
      errors.push({ line: lineNo, text: name + ' 本行合计 ' + qty + unit + '，超过剩余可发 ' + remaining + unit })
    }
    if (granularity === '单件管理') {
      if (Math.abs(qty - Math.round(qty)) > 0.0001) {
        errors.push({ line: lineNo, text: name + ' 为单件管理物资，实发量必须按整件发放（当前 ' + qty + unit + '）' })
      }
      allocs.forEach((a) => {
        const pickedCount = (a.instances || []).length
        if (pickedCount !== Math.round(num(a.qty))) {
          errors.push({ line: lineNo, text: name + ' 批次 ' + a.batchNo + ' 已核对实物 ' + pickedCount + ' 件，与实发 ' + num(a.qty) + ' 件不一致' })
        }
      })
    }
    const rows = allocs.map((a) => {
      const now = stockAvailable(l.materialCode, p.warehouse, a.batchNo)
      if (num(a.qty) > now) {
        errors.push({ line: lineNo, text: name + ' 批次 ' + a.batchNo + ' 可用量只剩 ' + now + unit + '，不足本次 ' + num(a.qty) + unit })
      }
      if (a.available != null && num(a.available) !== now) {
        stale.push({
          line: lineNo,
          materialCode: l.materialCode,
          materialName: name,
          unit,
          batchNo: a.batchNo,
          before: num(a.available),
          now
        })
      }
      return {
        batchNo: a.batchNo,
        location: a.location || '',
        qty: r2(a.qty),
        availableBefore: num(a.available),
        availableAfter: r2(now - num(a.qty)),
        instances: (a.instances || []).slice(),
        quality: qualityText(a.quality),
        price: num(a.price)
      }
    })
    out.push({
      materialCode: l.materialCode,
      materialName: name,
      specModel: item.specModel || '',
      unit,
      granularity,
      approvedQty: num(item.approvedQty),
      issuedQty: issuedOf(p.reqNo, l.materialCode),
      remaining,
      qty,
      useLocation: l.useLocation || item.useLocation || '',
      allocs: rows
    })
  })
  return {
    ok: !errors.length,
    errors,
    stale,
    lines: out,
    totals: {
      qty: r2(out.reduce((s, l) => s + l.qty, 0)),
      amount: r2(out.reduce((s, l) => s + l.allocs.reduce((t, a) => t + a.qty * (a.price || 0), 0), 0))
    }
  }
}

/* ------------------------------------------------------------------ 落账 */

export function confirmIssue(payload, submitKey) {
  const p = payload || {}
  const key = String(submitKey || '')
  if (key && state.authored.rets['ISSUE|' + key]) {
    const saved = state.authored.rets['ISSUE|' + key]
    return { ok: true, duplicate: true, voucherNo: saved.outboundNo, voucher: voucherOf(saved.outboundNo) }
  }
  const checked = checkIssue(p)
  if (checked.stale.length) return { ok: false, stale: checked.stale, errors: checked.errors }
  if (!checked.ok) return { ok: false, errors: checked.errors }
  const req = reqOf(p.reqNo)
  const outboundNo = stamp('WZCK')
  const lines = []
  let failed = null
  checked.lines.forEach((l) => {
    if (failed) return
    l.allocs.forEach((a) => {
      if (failed) return
      const res = L.issueStock({
        materialCode: l.materialCode,
        qty: a.qty,
        warehouse: p.warehouse,
        batchNo: a.batchNo,
        location: a.location,
        billNo: outboundNo,
        remark: '按已批准领用单 ' + p.reqNo + ' 发放'
      })
      if (!res.ok) { failed = res.error; return }
      lines.push({
        outboundNo,
        reqNo: p.reqNo,
        materialCode: l.materialCode,
        materialName: l.materialName,
        specModel: l.specModel,
        unit: l.unit,
        granularity: l.granularity,
        approvedQty: l.approvedQty,
        remainingBefore: l.remaining,
        qty: a.qty,
        batchNo: a.batchNo,
        location: a.location,
        unitPrice: a.price,
        amount: r2(a.qty * (a.price || 0)),
        instances: a.instances.slice(),
        quality: a.quality,
        flowNo: res.flow ? res.flow.flowNo : ''
      })
      a.instances.forEach((code) => {
        state.authored.instanceChanges[code] = {
          status: '已领用',
          holder: p.receiver || req.realUser || req.requisitioner || '',
          holderOrg: req.reqOrg || '',
          grantDate: today(),
          outboundNo,
          returnedAt: ''
        }
      })
    })
    if (!failed) {
      state.authored.reqIssued[p.reqNo + '|' + l.materialCode] =
        r2(num(state.authored.reqIssued[p.reqNo + '|' + l.materialCode]) + l.qty)
    }
  })
  if (failed) return { ok: false, errors: [{ line: 0, text: failed }] }
  const remainTotal = r2(reqLines(p.reqNo).reduce((s, i) => s + remainingOf(p.reqNo, i.materialCode), 0))
  state.authored.reqStatus[p.reqNo] = remainTotal > 0 ? '部分出库' : '已完成'
  const header = {
    outboundNo,
    reqNo: p.reqNo,
    outboundType: (req.emergencyFlag === '是' || p.emergency) ? '应急出库' : '正常出库',
    warehouse: p.warehouse,
    requisitioner: p.receiver || req.realUser || req.requisitioner || '',
    reqOrg: req.reqOrg || '',
    itemCount: checked.lines.length,
    totalQty: checked.totals.qty,
    totalAmount: checked.totals.amount,
    emergencyFlag: req.emergencyFlag || '否',
    signStatus: '未签收',
    signer: '',
    signAt: '',
    issuedAt: nowStamp(),
    operator: me().name,
    status: '已出库',
    remark: p.remark || '按已批准领用单发放'
  }
  state.authored.outbounds.push(header)
  state.authored.lines = state.authored.lines.concat(lines)
  state.authored.timeline[outboundNo] = [
    {
      stage: '发放登记',
      action: '出库',
      operator: me().name,
      at: nowStamp(),
      comment: '来源申请 ' + p.reqNo + '，仓库 ' + p.warehouse + '，实发 ' + checked.totals.qty + '，按 ' + lines.length + ' 个批次扣减'
    },
    {
      stage: '库存落账',
      action: '已生效',
      operator: '系统',
      at: nowStamp(),
      comment: '库存余额、批次结余与出库流水同时生效；' + (remainTotal > 0 ? '剩余待发 ' + remainTotal + ' 保留在来源申请' : '该申请核准量已全部发放')
    }
  ]
  if (key) state.authored.rets['ISSUE|' + key] = { outboundNo, at: nowStamp() }
  writeStore()
  return { ok: true, duplicate: false, voucherNo: outboundNo, voucher: voucherOf(outboundNo) }
}

/* ------------------------------------------------------------------ 签收 */

export function signIn(outboundNo, payload, submitKey) {
  const v = voucherOf(outboundNo)
  if (!v) return { ok: false, error: '出库单不存在：' + outboundNo }
  if (!permissions().sign) return { ok: false, error: '当前账号没有签收权限' }
  if (v.signStatus === '已签收') return { ok: false, error: '该出库单已签收，历史凭证与签收记录不再改动' }
  const p = payload || {}
  const key = String(submitKey || '')
  if (key && state.authored.rets['SIGN|' + key]) {
    return { ok: true, duplicate: true, voucher: voucherOf(outboundNo) }
  }
  const errors = []
  const diffs = []
  const hasLines = v.lines.length > 0
  let received = 0
  if (hasLines) {
    v.lines.forEach((l, i) => {
      const row = (p.lines || [])[i] || {}
      const rec = row.receivedQty == null || row.receivedQty === '' ? num(l.qty) : num(row.receivedQty)
      received = r2(received + rec)
      if (rec < 0) errors.push({ line: i + 1, text: l.materialName + ' 收到数不能为负' })
      if (rec > num(l.qty)) errors.push({ line: i + 1, text: l.materialName + ' 收到数 ' + rec + ' 超过凭证实发 ' + l.qty })
      const gap = r2(num(l.qty) - rec)
      if (gap > 0 || row.diffType) {
        if (!row.diffType) errors.push({ line: i + 1, text: l.materialName + ' 与实发不一致，请选择差异类型' })
        if (!String(row.diffReason || '').trim()) errors.push({ line: i + 1, text: l.materialName + ' 有差异，必须填写差异原因' })
        diffs.push({
          outboundNo,
          reqNo: v.reqNo,
          materialCode: l.materialCode,
          materialName: l.materialName,
          batchNo: l.batchNo,
          location: l.location,
          unit: l.unit,
          qty: gap > 0 ? gap : num(l.qty),
          diffType: row.diffType || '短收',
          reason: String(row.diffReason || '').trim(),
          instances: (l.instances || []).slice()
        })
      }
    })
  } else {
    received = p.receivedTotal == null || p.receivedTotal === '' ? num(v.totalQty) : num(p.receivedTotal)
    if (received < 0) errors.push({ line: 1, text: '收到总数不能为负' })
    if (received > num(v.totalQty)) errors.push({ line: 1, text: '收到数 ' + received + ' 超过凭证合计 ' + num(v.totalQty) })
    const gap = r2(num(v.totalQty) - received)
    if (gap > 0 || p.diffType) {
      if (!p.diffType) errors.push({ line: 1, text: '与凭证合计不一致，请选择差异类型' })
      if (!String(p.diffReason || '').trim()) errors.push({ line: 1, text: '有差异，必须填写差异原因' })
      diffs.push({
        outboundNo,
        reqNo: v.reqNo,
        materialCode: '',
        materialName: '整单',
        batchNo: '',
        location: '',
        unit: '',
        qty: gap > 0 ? gap : num(v.totalQty),
        diffType: p.diffType || '短收',
        reason: String(p.diffReason || '').trim(),
        instances: [],
        seed: true
      })
    }
  }
  if (errors.length) return { ok: false, errors }
  diffs.forEach((d) => {
    d.diffNo = stamp('WZCY')
    d.qty = r2(Math.abs(num(d.qty)))
    d.at = nowStamp()
    d.by = me().name
    d.status = d.diffType === '退回' ? '已核实' : '待处理'
    if (d.diffType === '退回' && d.batchNo && d.qty > 0) {
      const res = L.returnStock({
        materialCode: d.materialCode,
        qty: d.qty,
        warehouse: v.warehouse,
        batchNo: d.batchNo,
        location: d.location,
        billNo: outboundNo,
        remark: '签收差异退回（差异单 ' + d.diffNo + '）：' + d.reason
      })
      d.reversed = !!res.ok
      d.reversedNote = res.ok
        ? '已生成反向退库流水 ' + (res.flow ? res.flow.flowNo : '') + '，库存与批次同步回补'
        : res.error
      if (res.ok) {
        d.instances.forEach((code) => {
          state.authored.instanceChanges[code] = {
            status: '在库',
            holder: '',
            holderOrg: '',
            grantDate: '',
            outboundNo: '',
            returnedAt: nowStamp()
          }
        })
      }
    } else if (d.diffType === '退回' && !d.batchNo) {
      d.reversed = false
      d.reversedNote = '种子出库单未存明细批次，退回只登记差异；实物需按入库流程另行回补'
    }
  })
  const signature = {
    outboundNo,
    signer: p.signer || me().name,
    signAt: nowStamp(),
    received,
    note: p.note || '',
    diffs: diffs.map((d) => d.diffNo)
  }
  state.authored.signatures[outboundNo] = signature
  state.authored.outboundOver[outboundNo] = {
    signStatus: '已签收',
    signer: signature.signer,
    signAt: signature.signAt,
    status: '已签收'
  }
  state.authored.diffs = diffs.concat(state.authored.diffs || [])
  const tl = (state.authored.timeline[outboundNo] || []).slice()
  tl.push({
    stage: '签收',
    action: diffs.length ? '差异登记' : '已签收',
    operator: signature.signer,
    at: signature.signAt,
    comment: '实收 ' + received + '，凭证 ' + num(v.totalQty) +
      (diffs.length ? '；差异 ' + diffs.map((d) => d.diffType + ' ' + d.qty + (d.unit || '')).join('，') : '，数量一致')
  })
  state.authored.timeline[outboundNo] = tl
  if (key) state.authored.rets['SIGN|' + key] = { outboundNo, at: nowStamp() }
  writeStore()
  return { ok: true, duplicate: false, voucher: voucherOf(outboundNo), diffs }
}

export function diffsOf(outboundNo) {
  return (state.authored.diffs || []).filter((d) => d.outboundNo === outboundNo)
}
