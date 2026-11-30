/**
 * 养护物资管理 · 领用申请与审核 · 演示数据层
 *
 * 为什么放在前端：
 * mat_requisition / mat_requisition_item / mat_requisition_audit 是演示库的只读种子（60 张单、
 * 120 行明细、180 条审批记录），而「填单 → 逐级审核 → 核准 → 待发放」要真实落库并回放版本，
 * 直接写后端会污染演示库。所以首次进入用后端种子，写操作记在 localStorage
 * （key: yh_mat_requisition_v1），清缓存即回到种子态。
 *
 * 口径与已知缺口（页面如实标注，不补造）：
 * - mat_requisition 表没有 warehouse / 船舶或航段 / 附件 / 依据字段，这些按本机扩展字段存；
 * - 参数量 60 张种子单都没有附件，附件区显示「种子无附件」，可登记本机附件清单；
 * - 种子审批记录的 audit_at 与节点顺序不一致（有的复核时间早于初审），时间线按真实时间列示，
 *   同时写出节点序号，不按流程重排；
 * - 待补审 = 应急先出库后补审，三个节点都已有通过记录，页面标注「补审」且不允许再走审批链。
 *
 * 与「发放出库」页的联动是单向的：本模块 import mat-issue 读已领量 / 签收状态，并在核准时
 * 调 I.registerRequisition 把单据登记过去；mat-issue 不反向 import 本模块。
 */
import { crud } from '../api'
import * as L from './mat-ledger'
import * as I from './mat-issue'

const STORE_KEY = 'yh_mat_requisition_v1'

export const API = {
  req: 'mat/requisition',
  item: 'mat/requisition-item',
  audit: 'mat/requisition-audit',
  material: 'mat/material'
}

/** 审批链：顺序即节点序，status 是种子里该节点待办的申请状态 */
export const NODES = [
  { key: 'qualify', name: '部门负责人初审', post: '部门负责人', role: '初审', status: '待资格审核' },
  { key: 'check', name: '物资部门复核', post: '物资部长 · 用量校核', role: '复核', status: '待用量校核' },
  { key: 'approve', name: '分管领导终审', post: '分管领导', role: '终审', status: '待审批' }
]

/** 页面口径的 7 个状态（种子的 11 个状态映射进来） */
export const UI_STATUS = ['草稿', '审核中', '退回', '已核准', '部分发放', '已发放', '已取消']

const UI_OF = {
  草稿: '草稿',
  已驳回: '退回',
  待资格审核: '审核中',
  待用量校核: '审核中',
  待审批: '审核中',
  待补审: '审核中',
  已批准: '已核准',
  待出库: '已核准',
  部分出库: '部分发放',
  已完成: '已发放',
  已取消: '已取消'
}

const CHAIN_STATUS = NODES.map((n) => n.status)
const DONE_STATUS = ['已批准', '待出库', '部分出库', '已完成']
const VOUCHER_STATUS = ['已批准', '待出库', '部分出库', '已完成']

/** 参考用量的回看窗口（天） */
const REF_DAYS = 180
/** 同类近期领用的展示条数 */
const REF_SAMPLES = 3

export const USE_TYPES = ['航标作业', '船舶养护', '日常保洁', '应急抢修', '安全消防', '其他']
export const JUDGEMENTS = ['合理', '偏高', '偏低', '暂无参考']

export const num = L.num
export const r2 = L.r2
export const money = L.money
export const today = L.today
export const nowStamp = L.nowStamp
export const currentUser = L.currentUser

const state = {
  loaded: false,
  loading: null,
  error: '',
  reqs: [],
  items: [],
  audits: [],
  materials: [],
  authored: emptyAuthored()
}

export const _state = state

function emptyAuthored() {
  return {
    reqs: [],
    items: [],
    timeline: {},
    versions: {},
    rets: {},
    basis: {},
    files: {},
    proposals: {},
    seq: 0
  }
}

export function me() {
  const u = L.currentUser()
  return { name: u.name, dept: u.dept || '资产管理科', account: u.account }
}

/** 演示权限：管理员 / 中心管理员 / 物资管理员 / 资产管理科 可审核，申请人可建单 */
export function permissions() {
  const u = L.currentUser()
  const full = u.account === 'admin' || u.name === '中心管理员' || u.name === '物资管理员' || u.dept === '资产管理科'
  return { create: true, audit: full, basis: full }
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
  rowsCache = null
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
  return (prefix || 'AUD') + nowStamp().replace(/[-: ]/g, '') + String(Math.floor(Math.random() * 9000) + 1000)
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
        crud.list(API.item).catch(() => []),
        crud.list(API.audit).catch(() => []),
        crud.list(API.material).catch(() => [])
      ])
      state.reqs = Array.isArray(res[0]) ? res[0] : []
      state.items = Array.isArray(res[1]) ? res[1] : []
      state.audits = Array.isArray(res[2]) ? res[2] : []
      state.materials = Array.isArray(res[3]) ? res[3] : []
      if (!state.reqs.length) throw new Error('empty')
      state.error = ''
    } catch (e) {
      state.reqs = []
      state.items = []
      state.audits = []
      state.materials = []
      state.error = '领用申请种子未取到，页面数据可能不完整'
    }
    try {
      await L.ensureLoaded()
    } catch (e) {
      /* 台账侧不可用时库位与可用量按空处理 */
    }
    try {
      await I.ensureLoaded()
    } catch (e) {
      /* 发放侧不可用时已领量与签收状态按 0 / 未签收展示 */
    }
    state.loaded = true
    state.loading = null
    rowsCache = null
    return state
  })()
  return state.loading
}

/* --------------------------------------------------------------- 基础读 */

function authRow(no) {
  return state.authored.reqs.filter((r) => r.reqNo === no)[0] || null
}

export function itemsOf(reqNo) {
  const mine = state.authored.items.filter((i) => i.reqNo === reqNo)
  if (mine.length) return mine
  return state.items.filter((i) => i.reqNo === reqNo)
}

function auditsOf(reqNo) {
  return state.audits.filter((a) => a.reqNo === reqNo)
}

function versionOf(reqNo) {
  const auth = authRow(reqNo)
  return auth && auth.version ? num(auth.version) : 1
}

function basisOf(reqNo) {
  const own = state.authored.basis[reqNo]
  if (own && own.length) return own
  const auth = authRow(reqNo)
  return (auth && auth.basis) || []
}

function filesOf(reqNo) {
  const own = state.authored.files[reqNo]
  if (own && own.length) return own
  const auth = authRow(reqNo)
  return (auth && auth.files) || []
}

export function materialOf(code) {
  return state.materials.filter((m) => m.materialCode === code)[0] || null
}

/** 物资目录（带当前可用量），供明细行选择 */
export function materialOptions() {
  return L.materialRows().map((m) => ({
    code: m.materialCode,
    name: m.materialName,
    spec: m.specModel || '',
    unit: m.unit || '',
    cat1: m.cat1 || '',
    available: r2(L.stockRows(m.materialCode).reduce((s, x) => s + num(x.qtyAvailable), 0)),
    granularity: m.manageGranularity || '批次管理'
  }))
}

export function availableOf(code, warehouse) {
  if (!code) return 0
  return r2(L.stockRows(code)
    .filter((s) => (warehouse ? s.warehouse === warehouse : true))
    .reduce((s, x) => s + num(x.qtyAvailable), 0))
}

/** 每行物资在各仓的可用量，形如「海口仓库 5.52 / 秀英仓库 2」 */
export function availabilityText(code) {
  if (!code) return '—'
  const rows = L.stockRows(code).filter((s) => num(s.qtyAvailable) > 0)
  if (!rows.length) return '无可用库存'
  return rows.map((s) => s.warehouse + ' ' + num(s.qtyAvailable)).join(' / ')
}

export function orgs() {
  const set = []
  state.reqs.forEach((r) => { if (r.reqOrg && set.indexOf(r.reqOrg) < 0) set.push(r.reqOrg) })
  state.authored.reqs.forEach((r) => { if (r.reqOrg && set.indexOf(r.reqOrg) < 0) set.push(r.reqOrg) })
  return set.sort()
}

export function warehouses() {
  return L.warehouses().slice().sort()
}

export function useTypes() {
  const set = USE_TYPES.slice()
  state.reqs.forEach((r) => { if (r.useType && set.indexOf(r.useType) < 0) set.push(r.useType) })
  return set
}

export function planTasks() {
  const set = []
  state.reqs.forEach((r) => { if (r.planTaskNo && set.indexOf(r.planTaskNo) < 0) set.push(r.planTaskNo) })
  return set
}

/* --------------------------------------------------------------- 行投影 */

/** 审核链当前节点：status → {index, node}；已完成的单返回 {index: 3} */
export function nodeIndex(status) {
  return CHAIN_STATUS.indexOf(status)
}

function nodeInfo(status) {
  const idx = nodeIndex(status)
  if (idx >= 0) return { index: idx, node: NODES[idx], name: NODES[idx].name, post: NODES[idx].post }
  if (status === '已补审' || status === '待补审') return { index: 9, node: null, name: '补审', post: '物资部门' }
  return { index: -1, node: null, name: '', post: '' }
}

/** 下一处理岗位（当前节点之后的那一环） */
export function nextPostOf(row) {
  const idx = nodeIndex(row.status)
  if (idx >= 0) return idx + 1 < NODES.length ? NODES[idx + 1].post : '发放出库 · 仓库'
  if (["已批准", "待出库", "部分出库"].indexOf(row.status) >= 0) return '发放出库 · 仓库'
  if (row.status === '已完成') return '流程结束'
  if (row.status === '已驳回') return '申请人修改后重新提交'
  return '申请人提交'
}

/** 种子审批记录里的处理人（演示数据是固定岗位人员） */
function handlerOfNode(reqNo, node) {
  const hit = auditsOf(reqNo).filter((a) => a.nodeName === node.name)[0]
  return hit ? hit.auditor : ''
}

export function canAudit(row) {
  const p = permissions()
  if (!p.audit) return { ok: false, why: '当前账号无审核权限（演示权限：管理员 / 中心管理员 / 物资管理员 / 资产管理科）' }
  if (row.status === '待补审') return { ok: false, why: '该单为应急先出库后补审，审批链已走完，需按补审归口处理' }
  if (CHAIN_STATUS.indexOf(row.status) < 0) return { ok: false, why: '该单当前状态为「' + row.status + '」，不在审核节点' }
  return { ok: true, why: '' }
}

/** 已领量 / 签收状态取自发放出库页（种子 issued_qty + 本机发放） */
function issuedQtyOf(reqNo, code) {
  return I.issuedOf(reqNo, code)
}

function signOf(reqNo) {
  const outs = I.outboundRows().filter((o) => o.reqNo === reqNo)
  if (!outs.length) return { status: '', signer: '', signAt: '', outbounds: [] }
  const signed = outs.filter((o) => o.signStatus === '已签收')
  const latest = outs.slice().sort((a, b) => String(b.issuedAt).localeCompare(String(a.issuedAt)))[0]
  return {
    status: signed.length === outs.length ? '已签收' : '未签收',
    signer: (signed[signed.length - 1] || {}).signer || '',
    signAt: (signed[signed.length - 1] || {}).signAt || '',
    outbounds: outs
  }
}

/** 一行明细的完整口径 */
function projectLine(reqNo, l, st) {
  const applyQty = num(l.applyQty)
  const approved = l.approvedQty == null || l.approvedQty === '' ? null : num(l.approvedQty)
  const issued = issuedQtyOf(reqNo, l.materialCode)
  return {
    key: reqNo + '|' + l.materialCode + '|' + (l.lineNo || 0),
    materialCode: l.materialCode,
    materialName: l.materialName || ((materialOf(l.materialCode) || {}).materialName || ''),
    specModel: l.specModel || '',
    unit: l.unit || ((materialOf(l.materialCode) || {}).unit || ''),
    applyQty: r2(applyQty),
    approvedQty: approved == null ? null : r2(approved),
    issuedQty: r2(issued),
    remaining: r2(Math.max((approved == null ? 0 : approved) - issued, 0)),
    available: availableOf(l.materialCode),
    availableText: availabilityText(l.materialCode),
    useLocation: l.useLocation || '',
    remark: l.remark || '',
    expectUseDate: l.expectUseDate || '',
    granularity: (materialOf(l.materialCode) || {}).manageGranularity || '批次管理',
    live: true
  }
}

/** 单头投影：种子行 + 本机覆盖 + 发放进度覆盖 */
function project(r) {
  const auth = authRow(r.reqNo)
  const merged = auth ? Object.assign({}, r, auth) : Object.assign({}, r)
  const lines = itemsOf(r.reqNo).map((l) => projectLine(r.reqNo, l, merged.status))
  const issueStatus = I.reqStatusOf(r.reqNo)
  let status = merged.status || '草稿'
  if (DONE_STATUS.indexOf(status) >= 0 && issueStatus && issueStatus !== status) {
    // 发放出库页可能已推进到 部分出库 / 已完成，取更新后的状态
    if (DONE_STATUS.indexOf(issueStatus) >= 0) status = issueStatus
  }
  const totalQty = r2(lines.reduce((s, l) => s + l.applyQty, 0))
  const approvedQty = r2(lines.reduce((s, l) => s + (l.approvedQty || 0), 0))
  const issuedQty = r2(lines.reduce((s, l) => s + l.issuedQty, 0))
  const node = nodeInfo(status)
  const sign = signOf(r.reqNo)
  const p = permissions()
  const result = {
    reqNo: r.reqNo,
    status,
    ui: UI_OF[status] || status,
    statusWhy: merged.remark || '',
    reqOrg: merged.reqOrg || '',
    requisitioner: merged.requisitioner || '',
    realUser: merged.realUser || '',
    useType: merged.useType || '',
    useDesc: merged.useDesc || '',
    planTaskNo: merged.planTaskNo || '',
    shipSection: merged.shipSection || '',
    warehouse: merged.warehouse || '',
    expectDate: merged.expectDate || '',
    applyDate: merged.applyDate || (merged.createTime || '').slice(0, 10),
    finishDate: merged.finishDate || '',
    emergencyFlag: merged.emergencyFlag || '否',
    remark: merged.remark || '',
    createdBy: merged.createdBy || '',
    updatedAt: merged.updatedAt || merged.updateTime || merged.createTime || '',
    version: versionOf(r.reqNo),
    basis: basisOf(r.reqNo),
    files: filesOf(r.reqNo),
    itemCount: lines.length,
    totalQty,
    approvedQty,
    issuedQty,
    lineCount: lines.length,
    lines,
    node: node.name,
    nodeIndex: node.index,
    post: node.post,
    handler: node.node ? handlerOfNode(r.reqNo, node.node) : '',
    nextPost: nextPostOf({ status }),
    signStatus: sign.status,
    signer: sign.signer,
    signAt: sign.signAt,
    outbounds: sign.outbounds,
    mine: merged.createdBy === L.currentUser().account || merged.requisitioner === L.currentUser().name || merged.realUser === L.currentUser().name,
    pending: p.audit && CHAIN_STATUS.indexOf(status) >= 0,
    backAudit: status === '待补审'
  }
  return result
}

let rowsCache = null

/** 外部（发放出库）改了库存或单据后，页面 reload 前调用一次清缓存 */
export function invalidate() {
  rowsCache = null
}

export function rowsAll() {
  if (rowsCache) return rowsCache
  const list = state.reqs.map(project)
  state.authored.reqs.forEach((a) => {
    if (state.reqs.some((r) => r.reqNo === a.reqNo)) return
    list.unshift(project(Object.assign({ reqNo: a.reqNo, status: '草稿' }, a)))
  })
  rowsCache = list.sort((x, y) => String(y.applyDate || '').localeCompare(String(x.applyDate || '')))
  return rowsCache
}

export function rowOf(reqNo) {
  return rowsAll().filter((r) => r.reqNo === reqNo)[0] || null
}

/* --------------------------------------------------------------- 列表 */

function matchFilters(row, f) {
  if (!f) return true
  if (f.org && row.reqOrg !== f.org) return false
  if (f.status && row.ui !== f.status) return false
  if (f.type && row.useType !== f.type) return false
  if (f.from && String(row.expectDate || '') < f.from) return false
  if (f.to && String(row.expectDate || '') > f.to) return false
  if (f.keyword) {
    const kw = String(f.keyword).trim()
    const hay = [row.reqNo, row.reqOrg, row.requisitioner, row.realUser, row.useDesc, row.planTaskNo, row.warehouse].join(' ')
    if (kw && hay.indexOf(kw) < 0) return false
  }
  return true
}

/** 我的领用：本人建的 / 本人为申请人或领用人；管理员额外看到待修改的草稿与退回件 */
export function mineRows(f) {
  const u = L.currentUser()
  const admin = u.account === 'admin' || u.name === '中心管理员'
  return rowsAll().filter((r) => {
    const own = r.createdBy === u.account || r.requisitioner === u.name || r.realUser === u.name
    const needsFix = admin && (r.ui === '草稿' || r.ui === '退回')
    return (own || needsFix) && matchFilters(r, f)
  })
}

export function pendingRows(f) {
  return rowsAll().filter((r) => canAudit(r).ok && matchFilters(r, f))
}

/** 审核记录：一行一次审批动作（含提交与退回），按时间倒序 */
export function logRows(f) {
  const out = []
  rowsAll().forEach((r) => {
    timelineOf(r.reqNo).forEach((ev) => {
      if (['提交', '核准发放', '退回', '通过'].indexOf(ev.action) < 0 && !ev.node) return
      if (ev.action === '处理中') return
      out.push({
        key: r.reqNo + '|' + ev.at + '|' + ev.action + '|' + (ev.node || ''),
        reqNo: r.reqNo,
        reqOrg: r.reqOrg,
        at: ev.at,
        stage: ev.stage || '',
        node: ev.node || ev.stage || '',
        post: ev.post || '',
        operator: ev.operator || '',
        action: ev.action,
        opinion: ev.opinion || '',
        before: ev.before == null ? '' : ev.before,
        after: ev.after == null ? '' : ev.after,
        voucherNo: ev.voucherNo || '',
        status: r.ui,
        rowSt: r.status
      })
    })
  })
  return out
    .filter((l) => matchLog(l, f))
    .sort((a, b) => String(b.at).localeCompare(String(a.at)))
}

function matchLog(l, f) {
  if (!f) return true
  if (f.org && l.reqOrg !== f.org) return false
  if (f.status && l.status !== f.status) return false
  if (f.from && String(l.at).slice(0, 10) < f.from) return false
  if (f.to && String(l.at).slice(0, 10) > f.to) return false
  if (f.keyword) {
    const kw = String(f.keyword).trim()
    const hay = [l.reqNo, l.node, l.operator, l.opinion, l.post].join(' ')
    if (kw && hay.indexOf(kw) < 0) return false
  }
  return true
}

export function counts(f) {
  const u = L.currentUser()
  const admin = u.account === 'admin' || u.name === '中心管理员'
  const all = rowsAll()
  return {
    mine: all.filter((r) => {
      const own = r.createdBy === u.account || r.requisitioner === u.name || r.realUser === u.name
      const needsFix = admin && (r.ui === '草稿' || r.ui === '退回')
      return own || needsFix
    }).length,
    pending: all.filter((r) => canAudit(r).ok).length,
    log: logRows(f).length
  }
}

/* ------------------------------------------------------------ 参考用量 */

/** 近 180 天同物资的已核准/已发放单：次数、均值与最近几笔（无历史返回 count 0 → 页面标「暂无参考」） */
export function refUsage(code, excludeReqNo) {
  if (!code) return { count: 0, avg: 0, samples: [], text: '暂无参考' }
  const limit = Date.now() - REF_DAYS * 864e5
  const samples = []
  rowsAll().forEach((r) => {
    if (r.reqNo === excludeReqNo) return
    if (['已核准', '部分发放', '已发放'].indexOf(r.ui) < 0) return
    const day = String(r.applyDate || '').replace(/-/g, '/')
    if (!day || new Date(day).getTime() < limit) return
    const line = r.lines.filter((l) => l.materialCode === code)[0]
    if (!line) return
    const qty = num(line.approvedQty == null ? line.applyQty : line.approvedQty)
    if (!(qty > 0)) return
    samples.push({ reqNo: r.reqNo, org: r.reqOrg, date: r.applyDate, qty: r2(qty), unit: line.unit, useType: r.useType })
  })
  if (!samples.length) return { count: 0, avg: 0, samples: [], text: '暂无参考' }
  samples.sort((a, b) => String(b.date).localeCompare(String(a.date)))
  const avg = r2(samples.reduce((s, x) => s + x.qty, 0) / samples.length)
  return { count: samples.length, avg, samples: samples.slice(0, REF_SAMPLES), text: '近 ' + REF_DAYS + ' 天 ' + samples.length + ' 次，均 ' + avg }
}

/** 已有待发量：在途单（待发放口径）里同物资的核准未发合计 */
export function pipelineOf(code, excludeReqNo) {
  if (!code) return { qty: 0, rows: [] }
  const rows = []
  rowsAll().forEach((r) => {
    if (r.reqNo === excludeReqNo) return
    if (['已核准', '部分发放'].indexOf(r.ui) < 0) return
    const line = r.lines.filter((l) => l.materialCode === code)[0]
    if (!line) return
    const remain = num(line.remaining)
    if (!(remain > 0)) return
    rows.push({ reqNo: r.reqNo, org: r.reqOrg, remain: r2(remain), unit: line.unit, expectDate: r.expectDate })
  })
  return { qty: r2(rows.reduce((s, x) => s + x.remain, 0)), rows }
}

/** 同规格、同用途的重复行：返回 [[i, j], ...]（i < j） */
export function duplicatePairs(lines) {
  const out = []
  const list = lines || []
  for (let i = 0; i < list.length; i += 1) {
    const a = list[i]
    if (!a.materialCode) continue
    for (let j = i + 1; j < list.length; j += 1) {
      const b = list[j]
      if (!b.materialCode) continue
      if (a.materialCode !== b.materialCode) continue
      const sameUse = String(a.remark || '').trim() === String(b.remark || '').trim()
      if (sameUse) out.push([i, j])
    }
  }
  return out
}

/* ------------------------------------------------------------ 校验与写 */

export function validate(payload) {
  const p = payload || {}
  const errors = []
  const fieldErrors = {}
  const lineErrors = {}
  if (!p.reqOrg) fieldErrors.reqOrg = '请选择领用单位'
  if (!String(p.requisitioner || '').trim()) fieldErrors.requisitioner = '请填写申请人'
  if (!p.expectDate) fieldErrors.expectDate = '请选择需求时间'
  if (!String(p.useDesc || '').trim()) fieldErrors.useDesc = '请填写用途（作业内容）'
  if (!p.warehouse) fieldErrors.warehouse = '请选择领取仓库'
  if (!(p.lines || []).length) errors.push('至少需要一行物资明细')
  ;(p.lines || []).forEach((l, i) => {
    if (!l.materialCode) lineErrors[i] = '请选择物资'
    else if (!(num(l.applyQty) > 0)) lineErrors[i] = '申请数量必须大于 0'
    else if (!String(l.unit || '').trim()) lineErrors[i] = '请填写计量单位'
  })
  if (Object.keys(fieldErrors).length) errors.push('表头信息不完整')
  if (Object.keys(lineErrors).length) errors.push('有 ' + Object.keys(lineErrors).length + ' 行明细需要修正')
  return { ok: !errors.length, errors, fieldErrors, lineErrors }
}

function newNo() {
  const d = today().replace(/-/g, '')
  const n = state.reqs.concat(state.authored.reqs)
    .filter((r) => String(r.reqNo).indexOf('WZLY' + d) === 0).length + 1
  return 'WZLY' + d + String(n).padStart(4, '0')
}

function normalizeLines(reqNo, lines) {
  return (lines || []).map((l, i) => ({
    key: reqNo + '|' + l.materialCode + '|' + (i + 1),
    reqNo,
    lineNo: i + 1,
    materialCode: l.materialCode,
    materialName: l.materialName || ((materialOf(l.materialCode) || {}).materialName || ''),
    specModel: l.specModel || ((materialOf(l.materialCode) || {}).specModel || ''),
    unit: l.unit || ((materialOf(l.materialCode) || {}).unit || ''),
    applyQty: num(l.applyQty),
    approvedQty: l.approvedQty == null ? null : num(l.approvedQty),
    issuedQty: 0,
    useLocation: l.useLocation || '',
    remark: l.remark || '',
    expectUseDate: l.expectUseDate || ''
  }))
}

function saveAuthored(reqNo, patch) {
  const i = state.authored.reqs.findIndex((r) => r.reqNo === reqNo)
  const base = i >= 0 ? state.authored.reqs[i] : { reqNo }
  const next = Object.assign({}, base, patch, { reqNo })
  if (i >= 0) state.authored.reqs[i] = next
  else state.authored.reqs.push(next)
  return next
}

function saveItems(reqNo, lines) {
  state.authored.items = state.authored.items.filter((i) => i.reqNo !== reqNo).concat(lines)
}

function pushTimeline(reqNo, ev) {
  const list = state.authored.timeline[reqNo] || []
  state.authored.timeline[reqNo] = list.concat(ev)
}

function pushVersion(reqNo, row) {
  const list = state.authored.versions[reqNo] || []
  list.unshift({
    v: row.version || versionOf(reqNo),
    at: nowStamp(),
    status: row.status,
    totalQty: num(row.totalQty),
    lines: itemsOf(reqNo).map((l) => ({
      materialCode: l.materialCode,
      materialName: l.materialName,
      applyQty: num(l.applyQty),
      approvedQty: l.approvedQty == null ? null : num(l.approvedQty)
    }))
  })
  state.authored.versions[reqNo] = list.slice(0, 5)
}

/** 保存草稿 / 提交审核。payload 与 validate 的入参一致。 */
export function save(payload, submit) {
  const v = validate(payload)
  if (!v.ok) return Object.assign({ ok: false }, v)
  const u = L.currentUser()
  const prev = payload.reqNo ? rowOf(payload.reqNo) : null
  if (prev && ['审核中', '已核准', '部分发放', '已发放', '已取消'].indexOf(prev.ui) >= 0) {
    return { ok: false, errors: ['当前状态为「' + prev.ui + '」，不能再修改'], fieldErrors: {}, lineErrors: {} }
  }
  const reqNo = payload.reqNo || newNo()
  const lines = normalizeLines(reqNo, payload.lines)
  const totalQty = r2(lines.reduce((s, l) => s + l.applyQty, 0))
  const version = (prev ? prev.version : 0) + 1
  saveAuthored(reqNo, {
    reqOrg: payload.reqOrg,
    requisitioner: payload.requisitioner,
    realUser: payload.realUser || payload.requisitioner,
    useType: payload.useType || '其他',
    useDesc: payload.useDesc,
    planTaskNo: payload.planTaskNo || '',
    shipSection: payload.shipSection || '',
    warehouse: payload.warehouse,
    expectDate: payload.expectDate,
    emergencyFlag: payload.emergencyFlag ? '是' : '否',
    remark: payload.remark || '',
    applyDate: prev ? prev.applyDate : today(),
    createdBy: prev ? prev.createdBy : u.account,
    itemCount: lines.length,
    totalQty,
    approvedQty: prev ? num(prev.approvedQty) : 0,
    status: submit ? '待资格审核' : '草稿',
    version,
    updatedAt: nowStamp()
  })
  saveItems(reqNo, lines)
  if (payload.basis && payload.basis.length) state.authored.basis[reqNo] = payload.basis.slice()

  if (submit) {
    if (prev && prev.ui !== '草稿') pushVersion(reqNo, prev)
    pushTimeline(reqNo, {
      stage: '提交',
      node: '',
      post: '部门负责人',
      operator: u.name,
      action: '提交',
      at: nowStamp(),
      opinion: payload.remark || '',
      before: totalQty,
      after: totalQty,
      voucherNo: ''
    })
  }
  writeStore()
  return { ok: true, reqNo, status: submit ? '待资格审核' : '草稿' }
}

export function setBasis(reqNo, list) {
  const row = rowOf(reqNo)
  if (!row) return { ok: false, errors: ['单据不存在'] }
  if (['已核准', '部分发放', '已发放', '已取消'].indexOf(row.ui) >= 0 && !permissions().basis) {
    return { ok: false, errors: ['当前状态不可再补充依据'] }
  }
  state.authored.basis[reqNo] = (list || []).map((b) => ({ name: b.name || '', note: b.note || '', at: b.at || nowStamp() }))
  pushTimeline(reqNo, {
    stage: '依据',
    node: '',
    post: '',
    operator: L.currentUser().name,
    action: '补充依据',
    at: nowStamp(),
    opinion: (list || []).map((b) => b.name).filter(Boolean).join('、'),
    before: '',
    after: '',
    voucherNo: ''
  })
  writeStore()
  return { ok: true }
}

export function addFile(reqNo, file) {
  const list = filesOf(reqNo).slice()
  list.push({ name: file.name || '', note: file.note || '', at: nowStamp() })
  state.authored.files[reqNo] = list
  writeStore()
  return list
}

/* ------------------------------------------------------------ 审批动作 */

/** 把种子的既成事实冻结进本机时间线（首次审批种子单时调用，避免轮询回推丢历史） */
function freezeTimeline(reqNo) {
  if ((state.authored.timeline[reqNo] || []).length) return
  state.authored.timeline[reqNo] = derivedTimeline(reqNo).filter((n) => n.action !== '处理中')
}

function proposalOf(reqNo) {
  return state.authored.proposals[reqNo] || {}
}

/**
 * 审批：action = 'pass' | 'return'
 * payload：{ action, node, status, version, opinion, lines:[{materialCode, approvedQty, judgement}], problemCodes:[], submitKey }
 * 校验顺序：单据存在 → 幂等键 → 权限 → 状态与节点 → 版本 → 明细 → 落库
 */
export function audit(reqNo, payload) {
  const p = payload || {}
  const row = rowOf(reqNo)
  if (!row) return { ok: false, errors: ['领用申请不存在：' + reqNo] }
  const guard = canAudit(row)
  if (!guard.ok) return { ok: false, errors: [guard.why] }

  const key = reqNo + '|' + (p.action || '') + '|' + (p.node || '') + '|' + (p.submitKey || '')
  if (p.submitKey && state.authored.rets[key]) {
    return { ok: true, duplicate: true, result: state.authored.rets[key] }
  }

  if (p.status && p.status !== row.status) {
    return {
      ok: false,
      stale: true,
      errors: ['该单已被处理，当前状态为「' + row.status + '」（' + (row.node || '—') + '），请刷新后再操作'],
      current: { status: row.status, node: row.node, version: row.version, handler: row.handler }
    }
  }
  if (p.version != null && num(p.version) !== num(row.version)) {
    return {
      ok: false,
      stale: true,
      errors: ['单据版本已从 v' + num(p.version) + ' 变为 v' + row.version + '，请刷新后重新填写'],
      current: { status: row.status, node: row.node, version: row.version }
    }
  }
  if (!NODES.some((n) => n.name === row.node)) return { ok: false, errors: ['当前节点不是可审批节点'] }

  const u = L.currentUser()
  const lines = (p.lines || []).map((l) => ({
    materialCode: l.materialCode,
    approvedQty: num(l.approvedQty),
    judgement: l.judgement || '',
    note: l.note || ''
  }))
  if (p.action === 'pass') {
    const errs = []
    lines.forEach((l) => {
      const src = row.lines.filter((x) => x.materialCode === l.materialCode)[0]
      if (!src) return
      if (!(l.approvedQty > 0)) errs.push(src.materialName + ' 的拟核准量必须大于 0')
      if (l.approvedQty > num(src.applyQty) + 0.0001) errs.push(src.materialName + ' 的拟核准量不能超过申请量 ' + src.applyQty + src.unit)
      if (row.status === '待用量校核' && !l.judgement) errs.push(src.materialName + ' 请选择用量判断（无适用定额选「暂无参考」）')
    })
    const changed = lines.some((l) => {
      const src = row.lines.filter((x) => x.materialCode === l.materialCode)[0]
      return src && Math.abs(num(src.applyQty) - l.approvedQty) > 0.0001
    })
    if (changed && !String(p.opinion || '').trim()) errs.push('调整了核准量，请填写核准说明')
    if (errs.length) return { ok: false, errors: errs }

    freezeTimeline(reqNo)
    const total = r2(lines.reduce((s, l) => s + l.approvedQty, 0))
    const idx = nodeIndex(row.status)
    const isFinal = idx === NODES.length - 1
    const next = isFinal ? '已批准' : NODES[idx + 1].status
    // 逐行拟核准结果先存为提案，终审通过时固化到明细
    const props = proposalOf(reqNo)
    lines.forEach((l) => { props[l.materialCode] = { qty: l.approvedQty, judgement: l.judgement, note: l.note, at: nowStamp(), by: u.name } })
    state.authored.proposals[reqNo] = props

    const version = row.version + 1
    if (isFinal) {
      const fixed = itemsOf(reqNo).map((it) => {
        const hit = props[it.materialCode]
        return Object.assign({}, it, { approvedQty: hit ? hit.qty : num(it.applyQty) })
      })
      saveItems(reqNo, fixed)
      saveAuthored(reqNo, { status: '已批准', approvedQty: total, finishDate: today(), version, updatedAt: nowStamp() })
      // 核准即进入「发放出库」的待发放池
      I.registerRequisition({
        head: {
          reqNo,
          reqOrg: row.reqOrg,
          requisitioner: row.requisitioner,
          realUser: row.realUser,
          useType: row.useType,
          useDesc: row.useDesc,
          planTaskNo: row.planTaskNo,
          expectDate: row.expectDate,
          emergencyFlag: row.emergencyFlag,
          status: '已批准',
          applyDate: row.applyDate,
          itemCount: fixed.length,
          totalQty: total,
          approvedQty: total,
          issuedQty: 0,
          warehouse: row.warehouse || ''
        },
        lines: fixed.map((l) => ({
          reqNo,
          materialCode: l.materialCode,
          materialName: l.materialName,
          specModel: l.specModel || '',
          unit: l.unit || '',
          applyQty: num(l.applyQty),
          approvedQty: num(l.approvedQty),
          issuedQty: 0,
          useLocation: l.useLocation || '',
          expectUseDate: l.expectUseDate || ''
        }))
      })
    } else {
      saveAuthored(reqNo, { status: next, version, updatedAt: nowStamp(), remark: p.opinion || row.remark })
    }
    pushTimeline(reqNo, {
      stage: row.node,
      node: row.node,
      post: row.post,
      operator: u.name,
      action: '通过',
      at: nowStamp(),
      opinion: p.opinion || '',
      before: row.totalQty,
      after: total,
      voucherNo: ''
    })
    if (isFinal) {
      pushTimeline(reqNo, {
        stage: '核准',
        node: '核准发放',
        post: '发放出库 · 仓库',
        operator: u.name,
        action: '核准发放',
        at: nowStamp(),
        opinion: '逐行核准结果已固化，进入待发放',
        before: row.totalQty,
        after: total,
        voucherNo: ''
      })
    }
    const result = { reqNo, action: 'pass', status: isFinal ? '已批准' : next, approvedQty: total, version, at: nowStamp(), by: u.name }
    if (p.submitKey) state.authored.rets[key] = result
    writeStore()
    return { ok: true, result }
  }

  // 退回：必须指定问题行与意见
  const codes = (p.problemCodes || []).filter(Boolean)
  if (!codes.length) return { ok: false, errors: ['退回需要勾选问题行'] }
  if (!String(p.opinion || '').trim()) return { ok: false, errors: ['退回需要填写审核意见'] }
  freezeTimeline(reqNo)
  const version = row.version + 1
  pushVersion(reqNo, row)
  saveAuthored(reqNo, { status: '已驳回', version, remark: p.opinion, updatedAt: nowStamp() })
  pushTimeline(reqNo, {
    stage: row.node,
    node: row.node,
    post: row.post,
    operator: u.name,
    action: '退回',
    at: nowStamp(),
    opinion: p.opinion + '（问题行：' + codes.join('、') + '）',
    before: row.totalQty,
    after: row.totalQty,
    voucherNo: ''
  })
  const result = { reqNo, action: 'return', status: '已驳回', version, at: nowStamp(), by: u.name }
  if (p.submitKey) state.authored.rets[key] = result
  writeStore()
  return { ok: true, result }
}

/* ------------------------------------------------------------ 时间线 */

export function timelineOf(reqNo) {
  const mine = state.authored.timeline[reqNo] || []
  if (mine.length) return mine.slice()
  return derivedTimeline(reqNo)
}

/** 由种子事实推演：提交 → 三个节点 → 关联出库单的发放/签收 */
function derivedTimeline(reqNo) {
  const row = rowOf(reqNo)
  if (!row) return []
  const out = []
  const applyAt = (row.applyDate || today()) + ' 09:00:00'
  out.push({
    stage: '提交',
    node: '',
    post: '申请人',
    operator: row.requisitioner + (row.reqOrg ? '（' + row.reqOrg + '）' : ''),
    action: '提交',
    at: applyAt,
    opinion: row.useDesc || '',
    before: row.totalQty,
    after: row.totalQty,
    voucherNo: ''
  })
  auditsOf(reqNo).forEach((a) => {
    if (!a.auditResult) return
    out.push({
      stage: a.nodeName,
      node: a.nodeName,
      post: a.postName || a.nodeName,
      operator: a.auditor,
      action: a.auditResult === '驳回' ? '退回' : '通过',
      at: a.auditAt || '',
      opinion: a.auditOpinion || '',
      before: a.beforeQty == null ? '' : num(a.beforeQty),
      after: a.afterQty == null ? '' : num(a.afterQty),
      voucherNo: ''
    })
  })
  row.outbounds.forEach((o) => {
    out.push({
      stage: '发放',
      node: '发放出库',
      post: '仓库',
      operator: o.operator || '',
      action: '出库',
      at: o.issuedAt || '',
      opinion: '出库单 ' + o.outboundNo + '，实发 ' + num(o.totalQty),
      before: '',
      after: num(o.totalQty),
      voucherNo: o.outboundNo
    })
    if (o.signStatus === '已签收') {
      out.push({
        stage: '签收',
        node: '签收',
        post: '领用人',
        operator: o.signer || '',
        action: '签收',
        at: o.signAt || '',
        opinion: '签收单 ' + o.outboundNo,
        before: '',
        after: num(o.totalQty),
        voucherNo: o.outboundNo
      })
    }
  })
  if (row.ui === '已发放' && !row.outbounds.length) {
    out.push({
      stage: '发放',
      node: '发放出库',
      post: '仓库',
      operator: '',
      action: '出库',
      at: row.finishDate ? row.finishDate + ' 09:20:00' : '',
      opinion: '演示种子只保留单头发放数量，未存出库单号，无法关联凭证',
      before: '',
      after: row.issuedQty,
      voucherNo: ''
    })
  }
  if (row.ui === '已取消') {
    out.push({
      stage: '取消',
      node: '单据取消',
      post: '',
      operator: '',
      action: '取消',
      at: '',
      opinion: row.remark || '申请已取消',
      before: '',
      after: '',
      voucherNo: ''
    })
  }
  return out.sort((a, b) => String(a.at).localeCompare(String(b.at)))
}

/* ------------------------------------------------------------ 详情 */

/** 审核视图用：单头 + 逐行对比 + 节点 + 时间线 + 关联出库单 + 版本 */
export function detailOf(reqNo) {
  const row = rowOf(reqNo)
  if (!row) return null
  const props = proposalOf(reqNo)
  const p = permissions()
  const guard = canAudit(row)
  const lines = row.lines.map((l) => {
    const ref = refUsage(l.materialCode, reqNo)
    const pipe = pipelineOf(l.materialCode, reqNo)
    const prop = props[l.materialCode]
    return Object.assign({}, l, {
      ref,
      pipeline: pipe,
      judgement: prop ? prop.judgement : '',
      proposed: prop ? prop.qty : (l.approvedQty == null ? l.applyQty : l.approvedQty),
      note: prop ? prop.note : ''
    })
  })
  return {
    row,
    lines,
    timeline: timelineOf(reqNo),
    versions: state.authored.versions[reqNo] || [],
    node: {
      name: row.node,
      post: row.post,
      handler: row.handler,
      index: row.nodeIndex,
      next: row.nextPost
    },
    can: guard,
    canCreate: p.create,
    files: row.files,
    basis: row.basis,
    sign: { status: row.signStatus, signer: row.signer, signAt: row.signAt },
    outbounds: row.outbounds
  }
}

/** 时间线去重（页面按类型筛选用） */
export function timelineKinds(timeline) {
  const set = []
  ;(timeline || []).forEach((t) => {
    const k = t.stage || '其他'
    if (set.indexOf(k) < 0) set.push(k)
  })
  return set
}
