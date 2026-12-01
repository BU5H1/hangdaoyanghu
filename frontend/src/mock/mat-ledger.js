/**
 * 养护物资管理 · 物资器材台账 · 演示数据层
 *
 * 为什么放在前端：
 * mat_material / mat_stock / mat_stock_flow / mat_batch / mat_inbound 这些表是演示库的
 * 只读种子（46 个品规、75 条库存余额、92 条流水），说明里要求的「期初录入、登记入库、
 * 发起盘点、阈值提示恢复、同一来源重复提交显示原记录」都要在页面上真实走一遍，
 * 直接写后端会污染演示库、也无法回放。所以首次进入用后端种子，之后所有写操作都记在
 * localStorage（key: yh_mat_ledger_v1），刷新与切页不丢，清缓存即恢复种子态。
 *
 * 库存口径（列表、展开余额、详情、阈值判断共用）：
 * - 现存量 = 各仓库/库位/批次 mat_stock.qty_on_hand 之和
 * - 可用量 = 各仓库/库位/批次 mat_stock.qty_available 之和
 * - 主要库位 = 现存量最大的那条库位；多库位时页面追加「共 N 个库位」
 * - 最近到期日 = 未用完批次（qty_left > 0）里最早的 expiry_date
 * - 库存只由 入库(+) / 出库(−) / 核销(−) / 盘点(±) / 期初转入(+) 驱动
 */
import { crud } from '../api'

const STORE_KEY = 'yh_mat_ledger_v1'

export const API = {
  material: 'mat/material',
  category: 'mat/category',
  batch: 'mat/batch',
  stock: 'mat/stock',
  flow: 'mat/stock-flow',
  inbound: 'mat/inbound',
  purchase: 'mat/purchase-apply',
  purchaseItem: 'mat/purchase-apply-item',
  reqItem: 'mat/requisition-item',
  check: 'mat/inventory-check',
  checkItem: 'mat/inventory-check-item',
  alert: 'mat/alert'
}

export const UNIT_OPTIONS = ['个', '套', '台', '件', '只', '米', '千克', '箱', '卷', '桶', '块', '付']
export const GRANULARITY = ['单件管理', '批次管理']
export const DIFF_TYPES = ['盘盈', '盘亏', '损坏未核销', '单据未及时登记', '其他']
export const CAT1_OPTIONS = ['航标器材', '工作船舶配件', '养护机具', '安全防护', '信息化设备', '应急物资']
export const ABC_OPTIONS = ['A', 'B', 'C']

export const OPENING_FIELDS = [
  { key: 'code', label: '物资编码' },
  { key: 'name', label: '物资名称' },
  { key: 'qty', label: '数量' },
  { key: 'unit', label: '单位' },
  { key: 'batchNo', label: '批次号' },
  { key: 'location', label: '库位' },
  { key: 'expiry', label: '有效期至' }
]

const FIELD_HINTS = {
  code: ['编码', '料号', '物资编码', 'code'],
  name: ['名称', '物资名称', '品名', 'name'],
  qty: ['数量', '实盘', 'qty'],
  unit: ['单位', 'unit'],
  batchNo: ['批次', 'batch'],
  location: ['库位', '货位', 'location'],
  expiry: ['有效期', '到期', 'expiry']
}

const state = {
  loaded: false,
  loading: null,
  source: 'seed',
  error: '',
  materials: [],
  categories: [],
  batches: [],
  stocks: [],
  flows: [],
  inbounds: [],
  purchases: [],
  purchaseItems: [],
  reqItems: [],
  checks: [],
  checkItems: [],
  alerts: [],
  /* 本页写入的增量（持久化到 localStorage） */
  authored: {
    materials: [],
    batches: [],
    stocks: [],
    flows: [],
    inbounds: [],
    checks: [],
    checkItems: [],
    opening: [],
    recovered: {},
    audit: []
  }
}

/* ------------------------------------------------------------------ 工具 */

function pad(n) { return n < 10 ? '0' + n : String(n) }

export function nowStamp() {
  const d = new Date()
  return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + ' ' +
    pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds())
}

export function today() {
  const d = new Date()
  return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate())
}

export function num(v) {
  const n = Number(v)
  return Number.isFinite(n) ? n : 0
}

export function r2(v) {
  return Math.round(num(v) * 100) / 100
}

export function money(v) {
  return num(v).toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

function stamp(prefix, date) {
  const d = date ? String(date).replace(/[-: ]/g, '') : nowStamp().replace(/[-: ]/g, '')
  return prefix + d + String(Math.floor(Math.random() * 900) + 100)
}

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

/** 演示权限：admin / 中心管理员 / 物资管理员 可建档、入库、盘点；其余只读。 */
export function permissions() {
  const u = currentUser()
  const full = u.account === 'admin' || u.name === '中心管理员' || u.name === '物资管理员'
  return { create: full, inbound: full, check: full, adjust: full, export: full }
}

function readCache() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORE_KEY) || 'null')
    if (!raw || raw.v !== 1) return null
    return raw
  } catch (e) {
    return null
  }
}

function save() {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify({
      v: 1,
      at: nowStamp(),
      authored: state.authored
    }))
  } catch (e) {
    /* 忽略容量异常：本页仍可继续操作，只是刷新后回到种子态 */
  }
}

export function resetDemo() {
  localStorage.removeItem(STORE_KEY)
  Object.keys(state.authored).forEach((k) => {
    state.authored[k] = k === 'recovered' ? {} : []
  })
  state.loaded = false
  state.loading = null
}

/* ------------------------------------------------------- 内置兜底样本 */

const FALLBACK = {
  materials: [
    { materialCode: '01010001', materialName: 'LED航标灯器', specModel: 'HLD-4A/太阳能', unit: '个', cat1: '航标器材', cat2: '灯器', manageGranularity: '批次管理', expiryManage: '是', abcClass: 'A', safetyStock: 6, warehouse: '海口仓库', location: 'H-01-01', status: '启用' },
    { materialCode: '01010002', materialName: '灯器太阳能板', specModel: 'SP-60W', unit: '块', cat1: '航标器材', cat2: '灯器', manageGranularity: '批次管理', expiryManage: '否', abcClass: 'B', safetyStock: 3, warehouse: '海口仓库', location: 'H-02-02', status: '启用' },
    { materialCode: '01020003', materialName: '浮标锚链', specModel: 'Φ22mm×27.5m', unit: '米', cat1: '航标器材', cat2: '浮标', manageGranularity: '批次管理', expiryManage: '否', abcClass: 'A', safetyStock: 40, warehouse: '秀英仓库', location: 'X-01-03', status: '启用' },
    { materialCode: '02010004', materialName: '船用齿轮油', specModel: 'CD40 18L', unit: '桶', cat1: '工作船舶配件', cat2: '润滑油脂', manageGranularity: '批次管理', expiryManage: '是', abcClass: 'B', safetyStock: 8, warehouse: '洋浦仓库', location: 'Y-02-01', status: '启用' },
    { materialCode: '03010005', materialName: '救生衣', specModel: '成人款 150N', unit: '件', cat1: '安全防护', cat2: '救生器材', manageGranularity: '单件管理', expiryManage: '是', abcClass: 'C', safetyStock: 10, warehouse: '海口仓库', location: 'H-03-01', status: '启用' },
    { materialCode: '04010006', materialName: '手持对讲机', specModel: 'PD-780', unit: '台', cat1: '信息化设备', cat2: '通信设备', manageGranularity: '单件管理', expiryManage: '否', abcClass: 'C', safetyStock: 0, warehouse: '秀英仓库', location: 'X-02-02', status: '停用' }
  ],
  stocks: [
    { materialCode: '01010001', materialName: 'LED航标灯器', warehouse: '海口仓库', location: 'H-01-01', batchNo: '0101000120260927001', qtyOnHand: 6, qtyLocked: 0.48, qtyAvailable: 5.52, bookPrice: 8084, bookAmount: 48504, lastInAt: '2026-09-27 09:20:00', lastOutAt: '2026-11-25 09:20:00' },
    { materialCode: '01010002', materialName: '灯器太阳能板', warehouse: '海口仓库', location: 'H-02-02', batchNo: '0101000220260928001', qtyOnHand: 9, qtyLocked: 0, qtyAvailable: 9, bookPrice: 1228.8, bookAmount: 11059.2, lastInAt: '2026-09-28 09:20:00', lastOutAt: '2026-11-24 09:20:00' },
    { materialCode: '01020003', materialName: '浮标锚链', warehouse: '秀英仓库', location: 'X-01-03', batchNo: '0102000320260930001', qtyOnHand: 27.5, qtyLocked: 0, qtyAvailable: 27.5, bookPrice: 186, bookAmount: 5115, lastInAt: '2026-09-30 09:20:00', lastOutAt: '2026-11-20 09:20:00' },
    { materialCode: '02010004', materialName: '船用齿轮油', warehouse: '洋浦仓库', location: 'Y-02-01', batchNo: '0201000420261010001', qtyOnHand: 4, qtyLocked: 1, qtyAvailable: 3, bookPrice: 620, bookAmount: 2480, lastInAt: '2026-10-10 09:20:00', lastOutAt: '2026-11-26 09:20:00' },
    { materialCode: '03010005', materialName: '救生衣', warehouse: '海口仓库', location: 'H-03-01', batchNo: '0301000520250701001', qtyOnHand: 12, qtyLocked: 0, qtyAvailable: 12, bookPrice: 168, bookAmount: 2016, lastInAt: '2025-07-01 09:20:00', lastOutAt: '2026-11-18 09:20:00' }
  ],
  batches: [
    { batchNo: '0101000120260927001', materialCode: '01010001', materialName: 'LED航标灯器', qtyIn: 10, qtyLeft: 6, warehouse: '海口仓库', location: 'H-01-01', expiryDate: '2027-09-27', status: '在库' },
    { batchNo: '0101000220260928001', materialCode: '01010002', materialName: '灯器太阳能板', qtyIn: 12, qtyLeft: 9, warehouse: '海口仓库', location: 'H-02-02', expiryDate: '', status: '在库' },
    { batchNo: '0102000320260930001', materialCode: '01020003', materialName: '浮标锚链', qtyIn: 40, qtyLeft: 27.5, warehouse: '秀英仓库', location: 'X-01-03', expiryDate: '', status: '在库' },
    { batchNo: '0201000420261010001', materialCode: '02010004', materialName: '船用齿轮油', qtyIn: 6, qtyLeft: 4, warehouse: '洋浦仓库', location: 'Y-02-01', expiryDate: '2027-10-10', status: '在库' },
    { batchNo: '0301000520250701001', materialCode: '03010005', materialName: '救生衣', qtyIn: 20, qtyLeft: 12, warehouse: '海口仓库', location: 'H-03-01', expiryDate: '2028-07-01', status: '在库' }
  ],
  flows: [
    { flowNo: 'WZLS00011', materialCode: '01010001', materialName: 'LED航标灯器', batchNo: '0101000120260927001', changeType: '入库', changeQty: 3.48, qtyBefore: 2.52, qtyAfter: 6, billNo: 'WZCG-RK202609270001', warehouse: '海口仓库', operator: '王海', opAt: '2026-09-27 09:20:00', remark: '采购到货验收入库' },
    { flowNo: 'WZLS00012', materialCode: '01010001', materialName: 'LED航标灯器', batchNo: '0101000120260927001', changeType: '出库', changeQty: -0.72, qtyBefore: 6.72, qtyAfter: 6, billNo: 'WZCK202611250001', warehouse: '海口仓库', operator: '陈立', opAt: '2026-11-25 09:20:00', remark: '按已批准领用单发放' }
  ],
  inbounds: [
    { inboundNo: 'WZCG-RK202609270001', inboundType: '采购入库', materialCode: '01010001', materialName: 'LED航标灯器', qty: 3.48, unit: '个', warehouse: '海口仓库', location: 'H-01-01', batchNo: '0101000120260927001', supplier: '武汉航标器材厂', inboundAt: '2026-09-27 09:20:00', operator: '王海', status: '已入库' }
  ],
  purchases: [
    { applyNo: 'WZCG202609200001', applyOrg: '海口航道所', applicant: '王海', itemCount: 2, totalAmount: 52800, status: '已审批', applyDate: '2026-09-20', expectDate: '2026-10-10', supplierSuggest: '武汉航标器材厂' }
  ],
  purchaseItems: [
    { applyNo: 'WZCG202609200001', materialCode: '01010001', materialName: 'LED航标灯器', specModel: 'HLD-4A/太阳能', unit: '个', applyQty: 6, arriveQty: 3.48, refPrice: 8084 }
  ],
  reqItems: [
    { reqNo: 'WZLY202611250001', materialCode: '01010001', materialName: 'LED航标灯器', unit: '个', applyQty: 1, approvedQty: 1, issuedQty: 0.72 }
  ],
  checks: [],
  checkItems: [],
  alerts: [
    { alertNo: 'WZYJ2026110009', alertType: '临期预警', materialCode: '03010005', materialName: '救生衣', warehouse: '海口仓库', level: '中', content: '距有效期至不足 30 天，请按近效期先出安排使用', status: '待处理', firedAt: '2026-11-18 08:30:00' }
  ]
}

/* ------------------------------------------------------------- 种子加载 */

function seedFromFallback() {
  state.materials = FALLBACK.materials.slice()
  state.stocks = FALLBACK.stocks.slice()
  state.batches = FALLBACK.batches.slice()
  state.flows = FALLBACK.flows.slice()
  state.inbounds = FALLBACK.inbounds.slice()
  state.purchases = FALLBACK.purchases.slice()
  state.purchaseItems = FALLBACK.purchaseItems.slice()
  state.reqItems = FALLBACK.reqItems.slice()
  state.checks = FALLBACK.checks.slice()
  state.checkItems = FALLBACK.checkItems.slice()
  state.alerts = FALLBACK.alerts.slice()
  state.categories = [
    { categoryCode: '01', categoryName: '航标器材', parentCode: null, level: 1 },
    { categoryCode: '0101', categoryName: '灯器', parentCode: '01', level: 2 },
    { categoryCode: '0102', categoryName: '浮标', parentCode: '01', level: 2 },
    { categoryCode: '02', categoryName: '工作船舶配件', parentCode: null, level: 1 },
    { categoryCode: '0201', categoryName: '润滑油脂', parentCode: '02', level: 2 },
    { categoryCode: '03', categoryName: '安全防护', parentCode: null, level: 1 },
    { categoryCode: '0301', categoryName: '救生器材', parentCode: '03', level: 2 },
    { categoryCode: '04', categoryName: '信息化设备', parentCode: null, level: 1 },
    { categoryCode: '0401', categoryName: '通信设备', parentCode: '04', level: 2 }
  ]
  state.source = 'fallback'
  state.error = '后端物资数据未能加载，当前显示内置演示样本（写入仍保存在本机）'
}

function stockKey(s) {
  return [s.materialCode, s.warehouse, s.location, s.batchNo].join('|')
}

/**
 * 把本机增量叠加到后端种子上：
 * - 物资 / 流水 / 入库单 / 盘点单是追加型，直接拼接
 * - 库存余额与批次会被入库、盘点改动，按业务主键覆盖种子行，避免刷新后
 *   「流水在、数量没变」的口径不一致
 */
function merge() {
  const a = state.authored
  state.materials = state.materials.concat(a.materials || [])
  state.flows = (a.flows || []).concat(state.flows)
  state.inbounds = (a.inbounds || []).concat(state.inbounds)
  state.checks = (a.checks || []).concat(state.checks)
  state.checkItems = state.checkItems.concat(a.checkItems || [])

  const batchMap = {}
  ;(a.batches || []).forEach((b) => { batchMap[b.batchNo] = b })
  const seededBatches = state.batches
  state.batches = seededBatches.map((b) => (batchMap[b.batchNo] ? Object.assign({}, b, batchMap[b.batchNo]) : b))
  ;(a.batches || []).forEach((b) => {
    if (!seededBatches.some((x) => x.batchNo === b.batchNo)) state.batches.push(b)
  })

  const stockMap = {}
  ;(a.stocks || []).forEach((s) => { stockMap[stockKey(s)] = s })
  const seededStocks = state.stocks
  state.stocks = seededStocks.map((s) => (stockMap[stockKey(s)] ? Object.assign({}, s, stockMap[stockKey(s)]) : s))
  ;(a.stocks || []).forEach((s) => {
    if (!seededStocks.some((x) => stockKey(x) === stockKey(s))) state.stocks.push(s)
  })
}

/** 首次进入时用后端种子，之后一律用种子 + 本机增量。 */
export async function ensureLoaded(force) {
  if (state.loaded && !force) return state
  if (state.loading) return state.loading
  state.loading = (async () => {
    const cache = readCache()
    if (cache && cache.authored) {
      state.authored = Object.assign(state.authored, cache.authored)
      state.authored.recovered = cache.authored.recovered || {}
    }
    try {
      const names = Object.keys(API)
      const res = await Promise.all(names.map((k) => crud.list(API[k]).catch(() => null)))
      const data = {}
      names.forEach((k, i) => { data[k] = Array.isArray(res[i]) ? res[i] : [] })
      if (!data.material.length) throw new Error('empty')
      state.materials = data.material
      state.categories = data.category.length ? data.category : state.materials
        .map((m) => m.cat1).filter((v, i, arr) => v && arr.indexOf(v) === i)
        .map((name, i) => ({ categoryCode: 'L' + (i + 1), categoryName: name, parentCode: null, level: 1 }))
      state.batches = data.batch
      state.stocks = data.stock
      state.flows = data.flow
      state.inbounds = data.inbound
      state.purchases = data.purchase
      state.purchaseItems = data.purchaseItem
      state.reqItems = data.reqItem
      state.checks = data.check
      state.checkItems = data.checkItem
      state.alerts = data.alert
      state.source = cache ? 'local' : 'seed'
      state.error = ''
      merge()
    } catch (e) {
      seedFromFallback()
      merge()
    }
    state.loaded = true
    state.loading = null
    return state
  })()
  return state.loading
}

/* ------------------------------------------------------------ 派生查询 */

function stocksOf(code) {
  return state.stocks.filter((s) => s.materialCode === code)
}

function batchesOfRaw(code) {
  return state.batches.filter((b) => b.materialCode === code)
}

function expiresOf(code) {
  const list = batchesOfRaw(code)
    .filter((b) => b.expiryDate && num(b.qtyLeft) > 0)
    .map((b) => String(b.expiryDate).slice(0, 10))
    .sort()
  return list[0] || ''
}

export function shortageOf(m) {
  const threshold = num(m.safetyStock)
  const st = stocksOf(m.materialCode)
  const available = r2(st.reduce((s, x) => s + num(x.qtyAvailable), 0))
  const main = st.slice().sort((a, b) => num(b.qtyOnHand) - num(a.qtyOnHand))[0] || null
  const base = {
    configured: threshold > 0,
    threshold,
    available,
    warehouse: main ? main.warehouse : (m.warehouse || ''),
    location: main ? main.location : (m.location || '')
  }
  if (!(threshold > 0)) return Object.assign(base, { below: false, configured: false })
  const alert = state.alerts.find((a) => a.materialCode === m.materialCode &&
    /库存不足|低于|安全库存|短缺/.test((a.alertType || '') + (a.content || '')))
  if (available < threshold) {
    const since = (alert && alert.firedAt) || m.lastOutDate || m.lastInDate || ''
    const days = since ? Math.max(0, Math.floor((Date.now() - new Date(String(since).replace(/-/g, '/')).getTime()) / 86400000)) : 0
    return Object.assign(base, {
      below: true,
      since,
      days,
      level: (alert && alert.level) || (available <= threshold * 0.5 ? '高' : '中'),
      merged: true
    })
  }
  return Object.assign(base, {
    below: false,
    recoveredAt: state.authored.recovered[m.materialCode] || (alert && alert.status === '已处理' ? alert.handledAt : '')
  })
}

/** 列表行：主表、导出、详情共用同一份口径。 */
export function materialRows() {
  return state.materials.map((m) => {
    const st = stocksOf(m.materialCode)
    const qtyOnHand = r2(st.reduce((s, x) => s + num(x.qtyOnHand), 0))
    const qtyLocked = r2(st.reduce((s, x) => s + num(x.qtyLocked), 0))
    const qtyAvailable = r2(st.reduce((s, x) => s + num(x.qtyAvailable), 0))
    const bookAmount = r2(st.reduce((s, x) => s + num(x.bookAmount), 0))
    const main = st.slice().sort((a, b) => num(b.qtyOnHand) - num(a.qtyOnHand))[0] || null
    const locations = st.filter((x) => num(x.qtyOnHand) > 0)
    const shortages = shortageOf(m)
    return Object.assign({}, m, {
      qtyOnHand,
      qtyLocked,
      qtyAvailable,
      bookAmount,
      warehouseCount: locations.length,
      locationCount: locations.length,
      batchCount: batchesOfRaw(m.materialCode).length,
      mainWarehouse: main ? main.warehouse : (m.warehouse || ''),
      mainLocation: main ? main.location : (m.location || ''),
      locationText: main
        ? (locations.length > 1 ? main.location + '（共 ' + locations.length + ' 个库位）' : main.location)
        : '—',
      nearestExpiry: expiresOf(m.materialCode),
      shortage: shortages
    })
  })
}

export function categories() {
  return state.categories.slice().sort((a, b) =>
    String(a.categoryCode).localeCompare(String(b.categoryCode)))
}

export function stockRows(code) {
  return stocksOf(code).map((s) => {
    const batch = state.batches.find((b) => b.batchNo === s.batchNo)
    return Object.assign({}, s, {
      expiryDate: batch ? batch.expiryDate : '',
      batchStatus: batch ? batch.status : ''
    })
  })
}

export function flowsOfMaterial(code, batchNo) {
  return state.flows
    .filter((f) => f.materialCode === code && (!batchNo || f.batchNo === batchNo))
    .slice()
    .sort((a, b) => String(b.opAt).localeCompare(String(a.opAt)))
}

export function flowsOfBatch(code, batchNo) {
  const all = flowsOfMaterial(code)
  const exact = batchNo ? all.filter((f) => f.batchNo === batchNo) : []
  if (exact.length) return { rows: exact, exact: true }
  // 演示种子里较早的流水没有记批次号：按物资回退，界面要说明这是物资级流水
  return { rows: all, exact: false }
}

export function inboundsOfMaterial(code) {
  return state.inbounds.filter((i) => i.materialCode === code)
}

export function reqsOfMaterial(code) {
  return state.reqItems.filter((r) => r.materialCode === code)
}

export function batchRows(code) {
  return batchesOfRaw(code)
}

export function warehouses() {
  const set = []
  state.stocks.forEach((s) => { if (s.warehouse && set.indexOf(s.warehouse) < 0) set.push(s.warehouse) })
  state.materials.forEach((m) => { if (m.warehouse && set.indexOf(m.warehouse) < 0) set.push(m.warehouse) })
  return set.sort()
}

export function categoryTree() {
  const rows = materialRows()
  const countOf = (name) => rows.filter((r) => r.cat1 === name).length
  const lv1 = state.categories.filter((c) => num(c.level) === 1 || !c.parentCode)
  return lv1.map((c) => ({
    code: c.categoryCode,
    name: c.categoryName,
    count: countOf(c.categoryName),
    children: state.categories
      .filter((x) => x.parentCode === c.categoryCode)
      .map((x) => ({
        code: x.categoryCode,
        name: x.categoryName,
        count: rows.filter((r) => r.cat1 === c.categoryName && r.cat2 === x.categoryName).length
      }))
  }))
}

export function stats(list) {
  const rows = list || materialRows()
  return {
    total: rows.length,
    active: rows.filter((r) => r.status !== '停用').length,
    qty: r2(rows.reduce((s, r) => s + r.qtyOnHand, 0)),
    amount: r2(rows.reduce((s, r) => s + r.bookAmount, 0)),
    below: rows.filter((r) => r.shortage.below).length,
    noStock: rows.filter((r) => r.qtyOnHand <= 0).length
  }
}

export function purchaseOptions() {
  return state.purchases
    .slice()
    .sort((a, b) => String(b.applyDate).localeCompare(String(a.applyDate)))
}

export function purchaseLines(applyNo) {
  return state.purchaseItems.filter((i) => i.applyNo === applyNo)
}

export function recentFlows(warehouse, limit) {
  return state.flows
    .filter((f) => !warehouse || f.warehouse === warehouse)
    .slice()
    .sort((a, b) => String(b.opAt).localeCompare(String(a.opAt)))
    .slice(0, limit || 5)
}

/* --------------------------------------------------------------- 写操作 */

function audit(code, action, text) {
  state.authored.audit.unshift({
    materialCode: code,
    at: nowStamp(),
    by: currentUser().name,
    action,
    text: text || ''
  })
}

function upsertBatch(code, name, batchNo, qty, warehouse, location, expiry, manufacturer) {
  const existed = state.batches.find((b) => b.batchNo === batchNo)
  if (existed) {
    existed.qtyIn = r2(num(existed.qtyIn) + qty)
    existed.qtyLeft = r2(num(existed.qtyLeft) + qty)
    if (expiry) existed.expiryDate = expiry
    recordBatchOverride(existed)
    return
  }
  const created = {
    batchNo,
    materialCode: code,
    materialName: name,
    qtyIn: qty,
    qtyLeft: qty,
    warehouse,
    location,
    expiryDate: expiry || '',
    manufacturer: manufacturer || '',
    status: '在库',
    inboundNo: ''
  }
  state.batches.push(created)
  state.authored.batches.push(created)
}

/** 种子批次被改动后，把改动后的整行记为本机覆盖，刷新时按批次号覆盖种子。 */
function recordBatchOverride(row) {
  const own = state.authored.batches.find((b) => b.batchNo === row.batchNo)
  if (own) Object.assign(own, row)
  else state.authored.batches.push(Object.assign({}, row))
}

function upsertStock(code, name, warehouse, location, batchNo, delta, price) {
  const existed = state.stocks.find((s) =>
    s.materialCode === code && s.warehouse === warehouse && s.location === location && s.batchNo === batchNo)
  if (existed) {
    existed.qtyOnHand = r2(num(existed.qtyOnHand) + delta)
    existed.qtyAvailable = r2(num(existed.qtyOnHand) - num(existed.qtyLocked))
    if (price) existed.bookPrice = price
    existed.bookAmount = r2(num(existed.qtyOnHand) * num(existed.bookPrice))
    if (delta > 0) existed.lastInAt = nowStamp()
    recordStockOverride(existed)
    return existed
  }
  const row = {
    materialCode: code,
    materialName: name,
    warehouse,
    location,
    batchNo,
    qtyOnHand: r2(delta),
    qtyLocked: 0,
    qtyAvailable: r2(delta),
    bookPrice: num(price),
    bookAmount: r2(delta * num(price)),
    stockAgeDays: 0,
    lastInAt: delta > 0 ? nowStamp() : '',
    lastOutAt: delta < 0 ? nowStamp() : ''
  }
  state.authored.stocks.push(row)
  state.stocks.push(row)
  return row
}

/** 种子库存行被改动后，把改动后的整行记为本机覆盖，刷新时按业务主键覆盖种子。 */
function recordStockOverride(row) {
  const own = state.authored.stocks.find((s) => stockKey(s) === stockKey(row))
  if (own) Object.assign(own, row)
  else state.authored.stocks.push(Object.assign({}, row))
}

/**
 * 发放出库扣减：按批次扣库存行、同步批次结余，并写一条出库流水。
 * 发放出库页调用它落账，台账页刷新后看到的是同一笔扣减（共用 yh_mat_ledger_v1 本机覆盖），
 * 避免「出库登记了、台账数量没动」的两套口径。
 */
export function issueStock(payload) {
  const p = payload || {}
  const code = String(p.materialCode || '')
  const m = state.materials.find((x) => x.materialCode === code)
  if (!m) return { ok: false, error: '物资未建档：' + code }
  if (m.status === '停用') return { ok: false, error: m.materialName + ' 已停用，不能发放' }
  const qty = r2(p.qty)
  if (!(qty > 0)) return { ok: false, error: m.materialName + ' 实发数必须大于 0' }
  const stock = state.stocks.find((s) => s.materialCode === code && s.warehouse === p.warehouse &&
    s.batchNo === p.batchNo && (!p.location || s.location === p.location))
  if (!stock) {
    return { ok: false, error: m.materialName + ' 在 ' + (p.warehouse || '') + ' 没有批次 ' + (p.batchNo || '') + ' 的库存行', available: 0 }
  }
  const before = num(stock.qtyOnHand)
  const available = num(stock.qtyAvailable)
  if (qty > available) {
    return { ok: false, error: m.materialName + ' 批次 ' + p.batchNo + ' 可用量只剩 ' + r2(available), available: r2(available) }
  }
  const row = upsertStock(code, m.materialName, p.warehouse, stock.location, p.batchNo, -qty, stock.bookPrice)
  row.lastOutAt = nowStamp()
  recordStockOverride(row)
  const batch = state.batches.find((b) => b.batchNo === p.batchNo)
  if (batch) {
    batch.qtyLeft = r2(num(batch.qtyLeft) - qty)
    recordBatchOverride(batch)
  }
  const flow = addFlow({
    materialCode: code,
    materialName: m.materialName,
    batchNo: p.batchNo,
    changeType: p.changeType || '出库',
    changeQty: -qty,
    qtyBefore: r2(before),
    qtyAfter: r2(row.qtyOnHand),
    billNo: p.billNo || '',
    warehouse: p.warehouse,
    remark: p.remark || '按已批准领用单发放'
  })
  audit(code, '出库', (p.billNo ? p.billNo + ' ' : '') + '发放 ' + qty + (m.unit || '') +
    '（批次 ' + (p.batchNo || '—') + '，' + (p.warehouse || '') + '）')
  save()
  return { ok: true, flow, stock: row, location: row.location, batchNo: p.batchNo }
}

/**
 * 差异退回回补：签收时核实实物退回，库存与批次同步回补并写一条正向「退库」流水，
 * 与发放时的出库流水互为反向，凭证原数量不改。
 */
export function returnStock(payload) {
  const p = payload || {}
  const code = String(p.materialCode || '')
  const m = state.materials.find((x) => x.materialCode === code)
  if (!m) return { ok: false, error: '物资未建档：' + code }
  const qty = r2(p.qty)
  if (!(qty > 0)) return { ok: false, error: '退回数量必须大于 0' }
  if (!p.warehouse) return { ok: false, error: '退回缺少仓库' }
  const existed = state.stocks.find((s) => s.materialCode === code && s.warehouse === p.warehouse && s.batchNo === p.batchNo)
  const before = existed ? num(existed.qtyOnHand) : 0
  const location = p.location || (existed && existed.location) || m.location || ''
  const row = upsertStock(code, m.materialName, p.warehouse, location, p.batchNo, qty,
    existed ? existed.bookPrice : (m.bookPrice || m.refPrice))
  row.lastInAt = nowStamp()
  recordStockOverride(row)
  const batch = state.batches.find((b) => b.batchNo === p.batchNo)
  if (batch) {
    batch.qtyLeft = r2(num(batch.qtyLeft) + qty)
    recordBatchOverride(batch)
  }
  const flow = addFlow({
    materialCode: code,
    materialName: m.materialName,
    batchNo: p.batchNo,
    changeType: '退库',
    changeQty: qty,
    qtyBefore: r2(before),
    qtyAfter: r2(row.qtyOnHand),
    billNo: p.billNo || '',
    warehouse: p.warehouse,
    remark: p.remark || '签收差异退回'
  })
  audit(code, '退库', (p.billNo ? p.billNo + ' ' : '') + '退回 ' + qty + (m.unit || '') + '（批次 ' + (p.batchNo || '—') + '）')
  save()
  return { ok: true, flow, stock: row }
}

function addFlow(payload) {
  const last = state.flows.find((f) => f.materialCode === payload.materialCode)
  const before = last ? num(last.qtyAfter) : 0
  const row = {
    flowNo: stamp('WZLS'),
    materialCode: payload.materialCode,
    materialName: payload.materialName,
    batchNo: payload.batchNo || '',
    instanceCode: '',
    changeType: payload.changeType,
    changeQty: payload.changeQty,
    qtyBefore: payload.qtyBefore != null ? payload.qtyBefore : before,
    qtyAfter: payload.qtyAfter != null ? payload.qtyAfter : r2(before + num(payload.changeQty)),
    billNo: payload.billNo || '',
    warehouse: payload.warehouse || '',
    operator: currentUser().name,
    opAt: nowStamp(),
    remark: payload.remark || ''
  }
  state.authored.flows.push(row)
  state.flows.push(row)
  return row
}

function markRecovery(code) {
  const m = state.materials.find((x) => x.materialCode === code)
  if (!m) return
  const s = shortageOf(m)
  if (s.configured && !s.below && state.authored.recovered[code] == null) {
    state.authored.recovered[code] = nowStamp()
  }
}

/** 新增物资（建档）：编码唯一、名称+规格不重复；期初库存从「登记入库 / 期初录入」产生。 */
export function createMaterial(payload) {
  const p = payload || {}
  const code = String(p.materialCode || '').trim()
  const name = String(p.materialName || '').trim()
  const unit = String(p.unit || '').trim()
  if (!code) return { ok: false, error: '唯一编码必填' }
  if (!name) return { ok: false, error: '物资名称必填' }
  if (!unit) return { ok: false, error: '基本单位必填' }
  if (!p.cat1) return { ok: false, error: '物资分类必填' }
  const dup = state.materials.find((m) => String(m.materialCode).toLowerCase() === code.toLowerCase())
  if (dup) return { ok: false, error: '编码「' + code + '」已存在（' + dup.materialName + '），请核对后重新录入' }
  const same = state.materials.find((m) => m.materialName === name && String(m.specModel || '') === String(p.specModel || ''))
  if (same) {
    const st = stocksOf(same.materialCode)
    const qty = r2(st.reduce((s, x) => s + num(x.qtyOnHand), 0))
    return {
      ok: false,
      error: '名称+规格已建档：编码 ' + same.materialCode + '，现存量 ' + qty + '，请直接使用已有档案'
    }
  }
  const row = {
    materialCode: code,
    materialName: name,
    specModel: String(p.specModel || '').trim(),
    unit,
    cat1: p.cat1,
    cat2: p.cat2 || '',
    manageGranularity: p.manageGranularity || '批次管理',
    expiryManage: p.expiryManage || '否',
    instanceRule: p.instanceRule || '自动生成',
    labelPrint: p.labelPrint !== false,
    abcClass: p.abcClass || 'C',
    safetyStock: num(p.safetyStock),
    refPrice: num(p.refPrice),
    warehouse: p.warehouse || '',
    location: p.location || '',
    defaultSupplier: p.defaultSupplier || '',
    manufacturer: p.manufacturer || '',
    qtyOnHand: 0,
    qtyLocked: 0,
    qtyAvailable: 0,
    bookPrice: 0,
    bookAmount: 0,
    alertFlag: '正常',
    status: '启用',
    remark: p.remark || '',
    attachments: p.attachments || [],
    createTime: nowStamp()
  }
  state.authored.materials.push(row)
  state.materials.push(row)
  audit(code, '建档', '新增物资档案：' + name + ' / ' + row.specModel + '，单位 ' + unit +
    '，' + row.manageGranularity + (row.expiryManage === '是' ? '，启用有效期管理' : ''))
  save()
  return { ok: true, row }
}

/** 期初台账校验（预览阶段也用这一份口径，提交时再复核一次）。 */
export function validateOpening(payload) {
  const p = payload || {}
  const rows = p.rows || []
  const errors = []
  const seen = {}
  if (!rows.length) return { ok: false, errors: [{ line: 0, code: '', reason: '没有可导入的明细行' }] }
  rows.forEach((row, i) => {
    const line = i + 1
    const code = String(row.code || '').trim()
    if (!code) { errors.push({ line, code, reason: '缺少物资编码' }); return }
    if (!state.materials.find((m) => m.materialCode === code)) {
      errors.push({ line, code, reason: '编码未建档，请先新增物资档案' })
      return
    }
    if (seen[code]) errors.push({ line, code, reason: '同一份台账内编码重复（第 ' + seen[code] + ' 行已出现）' })
    seen[code] = seen[code] || line
    const unit = String(row.unit || p.unit || '').trim()
    if (!unit) errors.push({ line, code, reason: '单位不明：未填写单位且未指定默认单位' })
    else if (UNIT_OPTIONS.indexOf(unit) < 0) errors.push({ line, code, reason: '单位不明：「' + unit + '」不在计量单位字典内' })
    if (!String(row.location || '').trim()) errors.push({ line, code, reason: '缺少库位' })
    if (!(num(row.qty) > 0)) errors.push({ line, code, reason: '数量必须大于 0' })
  })
  return { ok: !errors.length, errors }
}

/** 期初录入：同一来源再次提交返回原记录，不重复生成流水。 */
export function openingImport(payload) {
  const p = payload || {}
  const source = String(p.source || '').trim()
  if (!source) return { ok: false, error: '请填写来源凭证或台账文件名' }
  const existed = state.authored.opening.find((o) => o.source === source)
  if (existed) return { ok: true, duplicate: true, record: existed }
  if (!p.warehouse) return { ok: false, error: '请选择期初仓库' }
  if (!p.checkDate) return { ok: false, error: '请选择盘点日期' }
  const checked = validateOpening(p)
  if (!checked.ok) return { ok: false, error: '校验未通过，共 ' + checked.errors.length + ' 处问题', errors: checked.errors }
  const rows = p.rows || []
  const record = { source, checkDate: p.checkDate, warehouse: p.warehouse, voucher: p.voucher || '', at: nowStamp(), rows: [] }
  rows.forEach((row) => {
    const code = String(row.code || '').trim()
    const m = state.materials.find((x) => x.materialCode === code)
    const qty = r2(row.qty)
    const unit = String(row.unit || p.unit || m.unit || '').trim()
    const batchNo = String(row.batchNo || '').trim() || (code + String(p.checkDate).replace(/-/g, '') + '001')
    const location = String(row.location || '').trim()
    upsertBatch(code, m.materialName, batchNo, qty, p.warehouse, location, row.expiry || '', m.manufacturer)
    const stock = upsertStock(code, m.materialName, p.warehouse, location, batchNo, qty, m.refPrice || m.bookPrice)
    const flow = addFlow({
      materialCode: code,
      materialName: m.materialName,
      batchNo,
      changeType: '期初转入',
      changeQty: qty,
      qtyBefore: r2(num(stock.qtyOnHand) - qty),
      qtyAfter: num(stock.qtyOnHand),
      billNo: 'WZQC' + String(p.checkDate).replace(/-/g, '') + '001',
      warehouse: p.warehouse,
      remark: '期初录入（' + source + '）'
    })
    record.rows.push({ code, name: m.materialName, qty, unit, batchNo, location, flowNo: flow.flowNo })
  })
  state.authored.opening.push(record)
  audit(record.rows[0].code, '期初录入', '来源 ' + source + '，' + record.rows.length + ' 行，盘点日期 ' + p.checkDate)
  save()
  return { ok: true, duplicate: false, record }
}

/** 登记入库：按明细行增加库存并生成入库流水；显示待收与实收差额。 */
export function submitInbound(payload) {
  const p = payload || {}
  if (!p.warehouse) return { ok: false, error: '请选择收货仓库' }
  const lines = (p.lines || []).filter((l) => l.materialCode)
  if (!lines.length) return { ok: false, error: '请至少填写一行入库明细' }
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i]
    const m = state.materials.find((x) => x.materialCode === l.materialCode)
    const n = i + 1
    if (!m) return { ok: false, error: '第 ' + n + ' 行物资不存在' }
    if (m.status === '停用') return { ok: false, error: '第 ' + n + ' 行物资已停用，不能新建入库单' }
    if (!(num(l.qty) > 0)) return { ok: false, error: '第 ' + n + ' 行实收数必须大于 0' }
    if (!String(l.location || '').trim()) return { ok: false, error: '第 ' + n + ' 行缺少库位' }
    if (!String(l.batchNo || '').trim()) return { ok: false, error: '第 ' + n + ' 行缺少批次号' }
    if (m.expiryManage === '是' && !l.expiry) return { ok: false, error: '第 ' + n + ' 行物资启用有效期管理，有效期必填' }
    if (l.expiry) {
      const todayStr = today()
      if (String(l.expiry).slice(0, 10) < todayStr) return { ok: false, error: '第 ' + n + ' 行有效期已过期，过期批次不许入库' }
    }
  }
  const inboundNo = stamp('WZRK')
  const results = []
  lines.forEach((l) => {
    const m = state.materials.find((x) => x.materialCode === l.materialCode)
    const qty = r2(l.qty)
    upsertBatch(l.materialCode, m.materialName, l.batchNo, qty, p.warehouse, l.location, l.expiry || '', m.manufacturer)
    const stock = upsertStock(l.materialCode, m.materialName, p.warehouse, l.location, l.batchNo, qty,
      m.refPrice || m.bookPrice)
    const flow = addFlow({
      materialCode: l.materialCode,
      materialName: m.materialName,
      batchNo: l.batchNo,
      changeType: '入库',
      changeQty: qty,
      qtyBefore: r2(num(stock.qtyOnHand) - qty),
      qtyAfter: num(stock.qtyOnHand),
      billNo: inboundNo,
      warehouse: p.warehouse,
      remark: p.purchaseNo ? '采购到货验收入库（' + p.purchaseNo + '）' : '登记入库'
    })
    state.authored.inbounds.push({
      inboundNo,
      inboundType: p.purchaseNo ? '采购入库' : '其他入库',
      materialCode: l.materialCode,
      materialName: m.materialName,
      specModel: m.specModel,
      batchNo: l.batchNo,
      qty,
      unit: m.unit,
      unitPrice: num(m.refPrice) || num(m.bookPrice),
      amount: r2(qty * (num(m.refPrice) || num(m.bookPrice))),
      warehouse: p.warehouse,
      location: l.location,
      purchaseNo: p.purchaseNo || '',
      supplier: p.supplier || m.defaultSupplier || '',
      produceDate: l.produceDate || '',
      expiryDate: l.expiry || '',
      inboundAt: nowStamp(),
      operator: currentUser().name,
      status: '已入库'
    })
    markRecovery(l.materialCode)
    results.push({ materialCode: l.materialCode, flowNo: flow.flowNo, qty })
  })
  const plan = r2(lines.reduce((s, l) => s + num(l.expectQty), 0))
  const real = r2(lines.reduce((s, l) => s + num(l.qty), 0))
  save()
  return {
    ok: true,
    inboundNo,
    results,
    diff: r2(plan - real),
    status: plan - real > 0.001 ? '部分到货' : '全部到货',
    purchaseNo: p.purchaseNo || ''
  }
}

/** 发起盘点：确认前重新核对账面，差异必须选原因并授权。 */
export function snapshotLines(warehouse) {
  return state.stocks
    .filter((s) => !warehouse || s.warehouse === warehouse)
    .map((s) => {
      const m = state.materials.find((x) => x.materialCode === s.materialCode) || {}
      return {
        materialCode: s.materialCode,
        materialName: m.materialName || s.materialName,
        specModel: m.specModel || '',
        unit: m.unit || '',
        warehouse: s.warehouse,
        location: s.location,
        batchNo: s.batchNo,
        bookQty: r2(num(s.qtyOnHand)),
        actualQty: r2(num(s.qtyOnHand)),
        diffQty: 0,
        diffType: '',
        diffReason: ''
      }
    })
    .filter((r) => r.bookQty > 0)
}

export function submitStocktake(payload) {
  const p = payload || {}
  if (!p.warehouse) return { ok: false, error: '请选择盘点仓库' }
  if (!p.lines || !p.lines.length) return { ok: false, error: '没有盘点明细' }
  const changed = p.lines.filter((l) => Math.abs(num(l.diffQty)) > 0.0001)
  if (changed.length && !p.authorized) return { ok: false, error: '差异调整需授权确认后才能生成调整流水' }
  for (let i = 0; i < changed.length; i++) {
    const l = changed[i]
    if (!l.diffType) return { ok: false, error: '第 ' + (i + 1) + ' 条差异需要选择差异原因' }
    if (num(l.diffQty) > 0 && l.diffType !== '盘盈' && l.diffType !== '其他') {
      return { ok: false, error: '第 ' + (i + 1) + ' 条为盘盈，差异原因需选择「盘盈」或「其他」' }
    }
    if (num(l.diffQty) < 0 && l.diffType === '盘盈') {
      return { ok: false, error: '第 ' + (i + 1) + ' 条为盘亏，差异原因不能选择「盘盈」' }
    }
    if (l.diffType === '其他' && !String(l.diffReason || '').trim()) {
      return { ok: false, error: '差异原因选择「其他」时必须填写说明' }
    }
  }
  // 快照按「物资 + 仓库 + 批次 + 库位」一行，复核必须同口径，否则同一物资多批次会被误判为账面变动
  const stockKey = (x) => [x.materialCode, x.warehouse, x.batchNo, x.location].join('|')
  const stockByKey = new Map(state.stocks.map((x) => [stockKey(x), x]))
  const stale = []
  p.lines.forEach((l) => {
    const key = [l.materialCode, l.warehouse || p.warehouse, l.batchNo, l.location].join('|')
    const cur = stockByKey.has(key) ? r2(num(stockByKey.get(key).qtyOnHand)) : 0
    if (Math.abs(cur - num(l.bookQty)) > 0.0001) {
      stale.push({ materialCode: l.materialCode, materialName: l.materialName, bookQty: l.bookQty, currentQty: cur })
    }
  })
  if (stale.length) return { ok: false, stale, error: '盘点期间账面数量已变动，请重新核对后再确认' }
  const checkNo = stamp('WZPD')
  const checkDate = today()
  const items = []
  p.lines.forEach((l) => {
    const diff = r2(num(l.actualQty) - num(l.bookQty))
    if (Math.abs(diff) < 0.0001) {
      state.authored.checkItems.push({ checkNo, materialCode: l.materialCode, materialName: l.materialName, batchNo: l.batchNo, bookQty: num(l.bookQty), actualQty: num(l.actualQty), diffQty: 0, diffType: '', diffReason: '' })
      return
    }
    const target = state.stocks.find((s) => s.materialCode === l.materialCode &&
      s.warehouse === (l.warehouse || p.warehouse) && s.batchNo === l.batchNo && s.location === l.location) ||
      state.stocks.find((s) => s.materialCode === l.materialCode &&
        s.warehouse === (l.warehouse || p.warehouse) && s.batchNo === l.batchNo) ||
      state.stocks.find((s) => s.materialCode === l.materialCode && s.warehouse === (l.warehouse || p.warehouse))
    if (target) {
      target.qtyOnHand = r2(num(target.qtyOnHand) + diff)
      target.qtyAvailable = r2(num(target.qtyOnHand) - num(target.qtyLocked))
      target.bookAmount = r2(num(target.qtyOnHand) * num(target.bookPrice))
      recordStockOverride(target)
    }
    const before = target ? r2(num(target.qtyOnHand) - diff) : 0
    addFlow({
      materialCode: l.materialCode,
      materialName: l.materialName,
      batchNo: target ? target.batchNo : l.batchNo,
      changeType: diff > 0 ? '盘盈' : '盘亏',
      changeQty: diff,
      qtyBefore: before,
      qtyAfter: target ? num(target.qtyOnHand) : 0,
      billNo: checkNo,
      warehouse: l.warehouse || p.warehouse,
      remark: '盘点差异：' + l.diffType + (l.diffReason ? '（' + l.diffReason + '）' : '')
    })
    const item = { checkNo, materialCode: l.materialCode, materialName: l.materialName, batchNo: target ? target.batchNo : l.batchNo, bookQty: num(l.bookQty), actualQty: num(l.actualQty), diffQty: diff, diffType: l.diffType, diffReason: l.diffReason || '' }
    state.authored.checkItems.push(item)
    items.push(item)
  })
  const bookTotal = r2(p.lines.reduce((s, l) => s + num(l.bookQty), 0))
  const actualTotal = r2(p.lines.reduce((s, l) => s + num(l.actualQty), 0))
  const header = {
    checkNo,
    warehouse: p.warehouse,
    checkDate,
    checkType: p.checkType || '按仓库盘点',
    checker: '盘点人 ' + currentUser().name,
    itemCount: p.lines.length,
    bookTotal,
    actualTotal,
    diffTotal: r2(actualTotal - bookTotal),
    status: '已确认',
    confirmAt: nowStamp(),
    remark: p.authorized ? '盘点差异经 ' + (p.authorizer || currentUser().name) + ' 授权确认后生成调整流水' : '无差异'
  }
  state.authored.checks.unshift(header)
  // 当前会话内也要能看到刚确认的盘点：state.checkItems 只在 load 时合并本机增量
  state.checks.unshift(header)
  state.checkItems = state.checkItems.concat(state.authored.checkItems.filter((i) => i.checkNo === checkNo))
  if (items.length) audit(items[0].materialCode, '盘点调整', checkNo + ' 差异 ' + items.length + ' 条')
  save()
  return { ok: true, checkNo, header, items }
}

export function checkHistory(code) {
  return state.checkItems.filter((i) => i.materialCode === code)
}

export function checkHeader(checkNo) {
  return state.checks.find((c) => c.checkNo === checkNo)
}

export function allChecks() {
  return state.checks.slice()
}

export { state as _state }
