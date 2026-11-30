/**
 * 物资查询统计 —— 数据层
 *
 * 数据来源：
 *  - 库存快照：mat_stock（批次/库位余额）+ mat_batch（效期）+ mat_material（档案、阈值）
 *  - 期间收发：mat_stock_flow（期初 = 首条流水变动前，期末 = 末条流水变动后）
 *  - 消耗趋势：mat_consume_writeoff（只取「已确认」且未红冲）+ mat_requisition（领用单位/用途/任务号）
 *  - 主数据：base/vessel（船舶）、chn/segment（航段），仅用于筛选项，演示单据未登记这两个维度
 *
 * 本页只读，不写 localStorage；种子与台账页共用 mat-ledger 的加载结果，避免重复请求。
 */
import { crud } from '../api'
import * as L from './mat-ledger'

export const MODES = [
  { key: 'snapshot', label: '库存快照' },
  { key: 'period', label: '期间收发' },
  { key: 'trend', label: '消耗趋势' }
]

export const GRANULARITY = ['按日', '按周', '按月']

export const STATUS_OPTIONS = ['全部', '启用', '停用']

export const EXPIRY_OPTIONS = ['全部', '30 天内到期', '已过期', '无有效期']

export const DETAIL_KINDS = [
  { key: 'stock', label: '库存收发' },
  { key: 'consume', label: '消耗' }
]

/** 明细列范围（导出弹窗复用） */
export const STOCK_COLUMNS = [
  { key: 'warehouse', label: '仓库' },
  { key: 'materialName', label: '物资' },
  { key: 'batchNo', label: '批次' },
  { key: 'unit', label: '单位' },
  { key: 'opening', label: '期初' },
  { key: 'inQty', label: '入库' },
  { key: 'outQty', label: '出库' },
  { key: 'backQty', label: '退回' },
  { key: 'adjQty', label: '调整' },
  { key: 'closing', label: '期末' }
]

/** 快照模式的列（同一张明细表，随模式切换列头） */
export const SNAPSHOT_COLUMNS = [
  { key: 'warehouse', label: '仓库' },
  { key: 'materialName', label: '物资' },
  { key: 'batchNo', label: '批次' },
  { key: 'unit', label: '单位' },
  { key: 'onHand', label: '现存量' },
  { key: 'available', label: '可用量' },
  { key: 'amount', label: '账面金额' },
  { key: 'expiryDate', label: '有效期至' }
]

export const CONSUME_COLUMNS = [
  { key: 'reasonType', label: '核销原因' },
  { key: 'target', label: '作业对象' },
  { key: 'qty', label: '数量' },
  { key: 'confirmedAt', label: '确认时间' },
  { key: 'evidence', label: '凭证' }
]

const num = L.num
const r2 = L.r2
const money = L.money

const state = {
  loaded: false,
  loading: null,
  requisitions: [],
  outbounds: [],
  writeoffs: [],
  vessels: [],
  segments: []
}

/* ------------------------------------------------------------ 加载 */

export async function ensureLoaded(force) {
  if (state.loaded && !force) return state
  if (state.loading) return state.loading
  state.loading = (async () => {
    await L.ensureLoaded()
    const [req, out, wo, ves, seg] = await Promise.all([
      crud.list('mat/requisition').catch(() => []),
      crud.list('mat/outbound').catch(() => []),
      crud.list('mat/consume-writeoff').catch(() => []),
      crud.list('base/vessel').catch(() => []),
      crud.list('chn/segment').catch(() => [])
    ])
    state.requisitions = Array.isArray(req) ? req : []
    state.outbounds = Array.isArray(out) ? out : []
    state.writeoffs = Array.isArray(wo) ? wo : []
    state.vessels = Array.isArray(ves) ? ves : []
    state.segments = Array.isArray(seg) ? seg : []
    state.loaded = true
    state.loading = null
    return state
  })()
  return state.loading
}

export function sourceInfo() {
  const ledger = L._state
  return {
    seed: ledger.source === 'seed' || ledger.source === 'local',
    error: ledger.error || '',
    writeoffCount: state.writeoffs.length,
    flowCount: ledger.flows.length
  }
}

/* ------------------------------------------------------------ 基础字典 */

export function warehouses() {
  const set = []
  L._state.stocks.forEach((s) => { if (s.warehouse && set.indexOf(s.warehouse) < 0) set.push(s.warehouse) })
  return set.sort()
}

export function locations() {
  const set = []
  L._state.stocks.forEach((s) => { if (s.location && set.indexOf(s.location) < 0) set.push(s.location) })
  return set.sort()
}

export function categories() {
  const set = []
  L._state.materials.forEach((m) => { if (m.cat1 && set.indexOf(m.cat1) < 0) set.push(m.cat1) })
  return set
}

export function departments() {
  const set = []
  state.requisitions.forEach((r) => { if (r.reqOrg && set.indexOf(r.reqOrg) < 0) set.push(r.reqOrg) })
  return set.sort()
}

export function ships() {
  return state.vessels.map((v) => v.name || v.vesselNo).filter(Boolean)
}

export function segments() {
  return state.segments.map((s) => s.segmentName).filter(Boolean)
}

/** 数据范围提示：日期选择器的可用区间 */
export function dateBounds() {
  const dates = []
  L._state.flows.forEach((f) => { if (f.opAt) dates.push(String(f.opAt).slice(0, 10)) })
  state.writeoffs.forEach((w) => { if (w.confirmAt) dates.push(String(w.confirmAt).slice(0, 10)) })
  dates.sort()
  const today = new Date()
  const pad = (n) => String(n).padStart(2, '0')
  const now = today.getFullYear() + '-' + pad(today.getMonth() + 1) + '-' + pad(today.getDate())
  return { min: dates[0] || '2026-01-01', max: now }
}

export function defaultFilters() {
  const b = dateBounds()
  return {
    mode: 'snapshot',
    asOf: b.max,
    from: b.min,
    to: b.max,
    gran: '按月',
    cat1: '',
    keyword: '',
    warehouse: '',
    location: '',
    status: '全部',
    expiry: '全部',
    qtyMin: null,
    qtyMax: null,
    dept: '',
    ship: '',
    segment: '',
    detailKind: 'stock',
    catDrill: '',
    periodDrill: ''
  }
}

/* ------------------------------------------------------------ 过滤 */

function matchMaterial(m, f) {
  if (f.cat1 && m.cat1 !== f.cat1) return false
  if (f.status && f.status !== '全部' && m.status !== f.status) return false
  const kw = String(f.keyword || '').trim()
  if (kw) {
    const hay = [m.materialCode, m.materialName, m.specModel].join(' ')
    if (hay.indexOf(kw) < 0) return false
  }
  return true
}

function matchQty(qty, f) {
  if (f.qtyMin != null && f.qtyMin !== '' && num(qty) < num(f.qtyMin)) return false
  if (f.qtyMax != null && f.qtyMax !== '' && num(qty) > num(f.qtyMax)) return false
  return true
}

function expiryBucket(b) {
  const date = b.expiryDate ? String(b.expiryDate).slice(0, 10) : ''
  if (!date) return '无有效期'
  const today = new Date()
  const pad = (n) => String(n).padStart(2, '0')
  const now = today.getFullYear() + '-' + pad(today.getMonth() + 1) + '-' + pad(today.getDate())
  if (date < now) return '已过期'
  const end = new Date(today.getTime() + 30 * 86400000)
  const limit = end.getFullYear() + '-' + pad(end.getMonth() + 1) + '-' + pad(end.getDate())
  return date <= limit ? '30 天内到期' : '正常'
}

function matchExpiry(b, f) {
  if (!f.expiry || f.expiry === '全部') return true
  return expiryBucket(b) === f.expiry
}

/* ------------------------------------------------------------ 库存快照 */

/** 快照明细：一行 = 仓库 + 批次 + 库位 */
export function snapshotRows(f) {
  const byCode = {}
  L._state.materials.forEach((m) => { byCode[m.materialCode] = m })
  const batchByNo = {}
  L._state.batches.forEach((b) => { batchByNo[b.batchNo] = b })

  const rows = []
  L._state.stocks.forEach((s) => {
    const m = byCode[s.materialCode] || { materialCode: s.materialCode, materialName: s.materialName, unit: s.unit }
    if (!matchMaterial(m, f)) return
    if (f.warehouse && s.warehouse !== f.warehouse) return
    if (f.location && String(s.location || '').indexOf(f.location) < 0) return
    const b = batchByNo[s.batchNo] || {}
    if (!matchExpiry(b, f)) return
    if (!matchQty(s.qtyOnHand, f)) return
    if (f.catDrill && m.cat1 !== f.catDrill) return
    rows.push({
      key: [s.materialCode, s.warehouse, s.batchNo, s.location].join('|'),
      warehouse: s.warehouse,
      location: s.location,
      materialCode: s.materialCode,
      materialName: s.materialName || m.materialName,
      specModel: s.specModel || m.specModel,
      unit: s.unit || m.unit,
      batchNo: s.batchNo || '—',
      onHand: r2(s.qtyOnHand),
      available: r2(s.qtyAvailable),
      locked: r2(s.qtyLocked),
      amount: r2(s.bookAmount),
      bookPrice: num(s.bookPrice),
      expiryDate: b.expiryDate || '',
      expiryState: expiryBucket(b),
      materialStatus: m.status || '启用',
      cat1: m.cat1 || '未分类'
    })
  })
  return rows
}

export function snapshotStats(rows) {
  const codes = {}
  const low = {}
  const expiring = {}
  let amount = 0
  let priced = 0
  rows.forEach((r) => {
    codes[r.materialCode] = true
    const m = L._state.materials.find((x) => x.materialCode === r.materialCode)
    if (m) {
      const sh = L.shortageOf(m)
      if (sh.configured && sh.below) low[r.materialCode] = true
    }
    if (r.expiryState === '30 天内到期' || r.expiryState === '已过期') expiring[r.key] = true
    if (r.bookPrice > 0) { amount += r.amount; priced++ }
  })
  return {
    materialCount: Object.keys(codes).length,
    lowCount: Object.keys(low).length,
    expiringCount: Object.keys(expiring).length,
    amount: r2(amount),
    pricedRows: priced,
    unpricedRows: rows.length - priced
  }
}

/** 快照图表：按一级分类的库存金额、按仓库的库存金额（都从当前明细行聚合） */
export function snapshotCharts(rows) {
  const byCat = {}
  const byWh = {}
  rows.forEach((r) => {
    byCat[r.cat1] = r2((byCat[r.cat1] || 0) + r.amount)
    byWh[r.warehouse] = r2((byWh[r.warehouse] || 0) + r.amount)
  })
  const toList = (map) => Object.keys(map)
    .map((k) => ({ name: k, value: map[k] }))
    .sort((a, b) => b.value - a.value)
  return { byCat: toList(byCat), byWarehouse: toList(byWh) }
}

/* ------------------------------------------------------------ 期间收发 */

function inRange(dateStr, from, to) {
  const d = String(dateStr || '').slice(0, 10)
  if (!d) return false
  if (from && d < from) return false
  if (to && d > to) return false
  return true
}

function flowKind(t) {
  const s = String(t || '')
  if (s.indexOf('入库') >= 0) return 'in'
  if (s.indexOf('出库') >= 0) return 'out'
  if (s.indexOf('退回') >= 0 || s.indexOf('归还') >= 0) return 'back'
  return 'adj'
}

/**
 * 期间收发明细：一行 = 仓库 + 物资 + 批次。
 * 期初取窗口内首条流水的变动前数量，期末取末条流水的变动后数量；
 * 窗口内没有流水的批次不出现（与「缺资料时段留空」口径一致）。
 */
export function periodRows(f) {
  const byCode = {}
  L._state.materials.forEach((m) => { byCode[m.materialCode] = m })
  const batchByNo = {}
  L._state.batches.forEach((b) => { batchByNo[b.batchNo] = b })

  const groups = {}
  L._state.flows.forEach((fl) => {
    if (!inRange(fl.opAt, f.from, f.to)) return
    const m = byCode[fl.materialCode] || { materialCode: fl.materialCode, materialName: fl.materialName }
    if (!matchMaterial(m, f)) return
    if (f.warehouse && fl.warehouse !== f.warehouse) return
    if (f.location) {
      const hit = L._state.stocks.some((s) => s.materialCode === fl.materialCode &&
        s.warehouse === fl.warehouse && String(s.location || '').indexOf(f.location) >= 0 &&
        (!fl.batchNo || !s.batchNo || s.batchNo === fl.batchNo))
      if (!hit) return
    }
    if (f.catDrill && m.cat1 !== f.catDrill) return
    const b = fl.batchNo ? (batchByNo[fl.batchNo] || {}) : {}
    if (!matchExpiry(b, f)) return
    const key = [fl.warehouse, fl.materialCode, fl.batchNo || '—'].join('|')
    if (!groups[key]) {
      groups[key] = {
        key,
        warehouse: fl.warehouse,
        materialCode: fl.materialCode,
        materialName: fl.materialName || m.materialName,
        specModel: m.specModel,
        unit: m.unit,
        batchNo: fl.batchNo || '—',
        cat1: m.cat1 || '未分类',
        opening: num(fl.qtyBefore),
        inQty: 0,
        outQty: 0,
        backQty: 0,
        adjQty: 0,
        closing: num(fl.qtyAfter),
        lastAt: String(fl.opAt),
        firstAt: String(fl.opAt),
        rows: []
      }
    }
    const g = groups[key]
    g.rows.push(fl)
    const at = String(fl.opAt || '')
    if (!g.firstAt || at < g.firstAt) { g.firstAt = at; g.opening = num(fl.qtyBefore) }
    if (!g.lastAt || at > g.lastAt) { g.lastAt = at; g.closing = num(fl.qtyAfter) }
    const k = flowKind(fl.changeType)
    const q = num(fl.changeQty)
    if (k === 'in') g.inQty += q
    else if (k === 'out') g.outQty += Math.abs(q)
    else if (k === 'back') g.backQty += Math.abs(q)
    else g.adjQty += q
  })

  const rows = Object.keys(groups).map((k) => {
    const g = groups[k]
    return Object.assign(g, {
      opening: r2(g.opening),
      inQty: r2(g.inQty),
      outQty: r2(g.outQty),
      backQty: r2(g.backQty),
      adjQty: r2(g.adjQty),
      closing: r2(g.closing),
      flowCount: g.rows.length
    })
  })

  const drill = f.periodDrill
  return rows
    .filter((r) => !drill || bucketOf(r.firstAt, f.gran) === drill)
    .filter((r) => matchQty(r.closing, f))
}

export function periodStats(rows) {
  const codes = {}
  const opening = { v: 0 }
  const inQty = { v: 0 }
  const outQty = { v: 0 }
  const backQty = { v: 0 }
  const adjQty = { v: 0 }
  const closing = { v: 0 }
  rows.forEach((r) => {
    codes[r.materialCode] = true
    opening.v += num(r.opening); inQty.v += num(r.inQty)
    outQty.v += num(r.outQty); backQty.v += num(r.backQty)
    adjQty.v += num(r.adjQty); closing.v += num(r.closing)
  })
  const expect = opening.v + inQty.v + backQty.v + adjQty.v - outQty.v
  return {
    materialCount: Object.keys(codes).length,
    opening: r2(opening.v),
    inQty: r2(inQty.v),
    outQty: r2(outQty.v),
    backQty: r2(backQty.v),
    adjQty: r2(adjQty.v),
    closing: r2(closing.v),
    diff: r2(closing.v - expect),
    batchRows: rows.length
  }
}

/* ------------------------------------------------------------ 消耗 */

function reqMap() {
  const map = {}
  state.requisitions.forEach((r) => { map[r.reqNo] = r })
  return map
}

/** 消耗明细：只取已确认且未红冲的核销单；作业对象 = 领用单位 · 用途 · 任务号 */
export function consumeRows(f) {
  const reqs = reqMap()
  const byCode = {}
  L._state.materials.forEach((m) => { byCode[m.materialCode] = m })
  const rows = []
  state.writeoffs.forEach((w) => {
    if (w.status !== '已确认') return
    if (String(w.redFlag) === '是') return
    if (!inRange(w.confirmAt, f.from, f.to)) return
    const m = byCode[w.materialCode] || { materialCode: w.materialCode, materialName: w.materialName }
    if (!matchMaterial(m, f)) return
    // 演示种子有部分核销单关联的领用单未收录（16/18），此时部门留空、作业对象回退显示领用单号，
    // 不臆造单位与用途；口径在明细表尾注明。
    const req = reqs[w.reqNo] || null
    if (f.dept && (!req || req.reqOrg !== f.dept)) return
    if (f.catDrill && m.cat1 !== f.catDrill) return
    const target = req
      ? [req.reqOrg || '', req.useType || '', req.planTaskNo || ''].filter(Boolean).join(' · ')
      : '领用单 ' + (w.reqNo || '—') + '（演示种子未收录）'
    if (f.ship && String(target || '').indexOf(f.ship) < 0) return
    if (f.segment && String(target || '').indexOf(f.segment) < 0) return
    if (f.periodDrill && bucketOf(w.confirmAt, f.gran) !== f.periodDrill) return
    rows.push({
      key: w.writeoffNo,
      warehouse: (state.outbounds.find((o) => o.outboundNo === w.outboundNo) || {}).warehouse || '—',
      materialCode: w.materialCode,
      materialName: w.materialName || m.materialName,
      specModel: m.specModel,
      unit: m.unit,
      batchNo: w.batchNo || '—',
      qty: num(w.qty),
      amount: r2(w.amount),
      reasonType: w.writeoffType || '使用消耗',
      reasonText: w.reason || '',
      target: target || '—',
      department: req ? req.reqOrg || '—' : '—',
      reqMissing: !req,
      confirmedAt: w.confirmAt || '',
      confirmBy: w.confirmBy || '—',
      evidence: w.evidence || '—',
      writeoffNo: w.writeoffNo,
      reqNo: w.reqNo || '',
      outboundNo: w.outboundNo || '',
      cat1: m.cat1 || '未分类'
    })
  })
  return rows.sort((a, b) => String(b.confirmedAt).localeCompare(String(a.confirmedAt)))
}

export function consumeStats(rows) {
  const codes = {}
  let qty = { v: 0 }
  let amount = 0
  rows.forEach((r) => { codes[r.materialCode] = true; qty.v += num(r.qty); amount += num(r.amount) })
  return { materialCount: Object.keys(codes).length, qty: r2(qty.v), amount: r2(amount), rows: rows.length }
}

/* ------------------------------------------------------------ 趋势分桶 */

const pad2 = (n) => String(n).padStart(2, '0')

function toDate(s) {
  const str = String(s || '').slice(0, 10).replace(/-/g, '/')
  const d = new Date(str)
  return isNaN(d.getTime()) ? null : d
}

export function bucketOf(dateStr, gran) {
  const d = toDate(dateStr)
  if (!d) return ''
  if (gran === '按日') return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate())
  if (gran === '按月') return d.getFullYear() + '-' + pad2(d.getMonth() + 1)
  const day = (d.getDay() + 6) % 7 // 周一为一周起点
  const start = new Date(d.getTime() - day * 86400000)
  return start.getFullYear() + '-' + pad2(start.getMonth() + 1) + '-' + pad2(start.getDate()) + ' 周'
}

/** 枚举窗口内所有分桶，缺资料时段保留空桶（图表留空，不补 0） */
export function bucketsOf(f) {
  const out = []
  const from = toDate(f.from)
  const to = toDate(f.to)
  if (!from || !to) return out
  const cursor = new Date(from.getTime())
  const guard = 400
  let i = 0
  while (cursor <= to && i < guard) {
    const key = bucketOf(cursor.toISOString().slice(0, 10), f.gran)
    if (out.indexOf(key) < 0) out.push(key)
    if (f.gran === '按月') cursor.setMonth(cursor.getMonth() + 1)
    else if (f.gran === '按周') cursor.setDate(cursor.getDate() + 7)
    else cursor.setDate(cursor.getDate() + 1)
    i++
  }
  return out
}

/**
 * 消耗趋势：按单位拆分（不同量纲不能同图），每张图一个单位。
 * value 为 null 表示该时段没有已确认消耗，图上留空而不是画成 0。
 */
export function trendSeries(f) {
  const rows = consumeRows(Object.assign({}, f, { periodDrill: '' }))
  const buckets = bucketsOf(f)
  const byUnit = {}
  rows.forEach((r) => {
    const unit = r.unit || '未注单位'
    if (!byUnit[unit]) byUnit[unit] = {}
    const b = bucketOf(r.confirmedAt, f.gran)
    byUnit[unit][b] = (byUnit[unit][b] || 0) + num(r.qty)
  })
  const units = Object.keys(byUnit).sort((a, b) => {
    const qa = Object.keys(byUnit[a]).reduce((s, k) => s + byUnit[a][k], 0)
    const qb = Object.keys(byUnit[b]).reduce((s, k) => s + byUnit[b][k], 0)
    return qb - qa
  })
  return units.map((unit) => {
    const values = buckets.map((b) => (byUnit[unit][b] == null ? null : r2(byUnit[unit][b])))
    return {
      unit,
      buckets,
      values,
      points: values.filter((v) => v != null).length,
      total: r2(Object.keys(byUnit[unit]).reduce((s, k) => s + byUnit[unit][k], 0))
    }
  })
}

/** 期间趋势：库存出入库按分桶，用于「期间收发」的折线（单位：数量合计） */
export function periodSeries(f) {
  const buckets = bucketsOf(f)
  const map = {}
  L._state.flows.forEach((fl) => {
    if (!inRange(fl.opAt, f.from, f.to)) return
    if (f.warehouse && fl.warehouse !== f.warehouse) return
    const b = bucketOf(fl.opAt, f.gran)
    if (!map[b]) map[b] = { inQty: 0, outQty: 0 }
    const k = flowKind(fl.changeType)
    if (k === 'in') map[b].inQty += num(fl.changeQty)
    if (k === 'out') map[b].outQty += Math.abs(num(fl.changeQty))
  })
  return {
    buckets,
    inQty: buckets.map((b) => (map[b] ? r2(map[b].inQty) : null)),
    outQty: buckets.map((b) => (map[b] ? r2(map[b].outQty) : null))
  }
}

/* ------------------------------------------------------------ 流水下钻 */

/** 查看流水：沿用当前页条件，只按行主键收窄；返回 { rows, filters, denied } */
export function flowsForRow(row, f, kind) {
  const perms = L.permissions()
  const denied = !perms.export
  const base = (fl) => {
    if (row.materialCode && fl.materialCode !== row.materialCode) return false
    if (row.warehouse && row.warehouse !== '—' && fl.warehouse !== row.warehouse) return false
    return true
  }
  let rows = []
  let exact = true
  if (kind === 'consume') {
    const billNo = row.outboundNo || row.reqNo
    rows = L._state.flows.filter((fl) => {
      if (billNo && fl.billNo === billNo) return true
      return base(fl) && (!row.batchNo || row.batchNo === '—' || fl.batchNo === row.batchNo)
    })
    if (!rows.length && billNo) {
      exact = false
      rows = L._state.flows.filter(base)
    }
  } else {
    rows = L._state.flows.filter((fl) => {
      if (!base(fl)) return false
      if (row.batchNo && row.batchNo !== '—' && fl.batchNo !== row.batchNo) return false
      if (f.from && f.to && !inRange(fl.opAt, f.from, f.to)) return false
      return true
    })
    // 演示种子早期流水未登记批次号：该批次无带批次的流水时，回退到该物资（同仓库、同期间）的流水，
    // 并把 exact=false 交给界面提示「下列为该物资的流水，可对照单据号核对」。
    if (!rows.length && row.batchNo && row.batchNo !== '—') {
      exact = false
      rows = L._state.flows.filter((fl) => {
        if (!base(fl)) return false
        if (f.from && f.to && !inRange(fl.opAt, f.from, f.to)) return false
        return true
      })
    }
  }
  rows = rows.slice().sort((a, b) => String(b.opAt).localeCompare(String(a.opAt)))
  return {
    rows,
    exact,
    denied,
    operator: (o) => (denied ? maskName(o) : (o || '—'))
  }
}

function maskName(name) {
  const s = String(name || '')
  if (s.length <= 1) return '*'
  return s.slice(0, 1) + '*'.repeat(Math.max(1, s.length - 1))
}

/* ------------------------------------------------------------ 导出 */

/** 汇总口径：按物资+单位汇总期间收发；快照按物资汇总 */
export function summaryRows(f, kind) {
  const unitKey = (r) => r.materialCode + '|' + (r.unit || '')
  if (kind === 'consume') {
    const rows = consumeRows(f)
    const map = {}
    rows.forEach((r) => {
      const k = unitKey(r)
      if (!map[k]) map[k] = { materialCode: r.materialCode, materialName: r.materialName, unit: r.unit, qty: 0, amount: 0, rows: 0 }
      map[k].qty += num(r.qty)
      map[k].amount += num(r.amount)
      map[k].rows++
    })
    return Object.keys(map).map((k) => Object.assign(map[k], { qty: r2(map[k].qty), amount: r2(map[k].amount) }))
  }
  if (f.mode === 'snapshot') {
    const rows = snapshotRows(f)
    const map = {}
    rows.forEach((r) => {
      const k = unitKey(r)
      if (!map[k]) map[k] = { materialCode: r.materialCode, materialName: r.materialName, unit: r.unit, onHand: 0, available: 0, amount: 0 }
      map[k].onHand += num(r.onHand)
      map[k].available += num(r.available)
      map[k].amount += num(r.amount)
    })
    return Object.keys(map).map((k) => Object.assign(map[k], { onHand: r2(map[k].onHand), available: r2(map[k].available), amount: r2(map[k].amount) }))
  }
  const rows = periodRows(f)
  const map = {}
  rows.forEach((r) => {
    const k = unitKey(r) + '|' + r.warehouse
    if (!map[k]) map[k] = { warehouse: r.warehouse, materialCode: r.materialCode, materialName: r.materialName, unit: r.unit, opening: 0, inQty: 0, outQty: 0, closing: 0 }
    map[k].opening += num(r.opening)
    map[k].inQty += num(r.inQty)
    map[k].outQty += num(r.outQty)
    map[k].closing += num(r.closing)
  })
  return Object.keys(map).map((k) => Object.assign(map[k], {
    opening: r2(map[k].opening), inQty: r2(map[k].inQty), outQty: r2(map[k].outQty), closing: r2(map[k].closing)
  }))
}

/** 生成 CSV 文本（带 BOM，Excel 直接打开） */
export function toCsv(headers, rows) {
  const esc = (v) => {
    const s = v == null ? '' : String(v)
    return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s
  }
  const lines = [headers.map(esc).join(',')]
  rows.forEach((r) => lines.push(r.map(esc).join(',')))
  return '\ufeff' + lines.join('\r\n')
}

export { money }
