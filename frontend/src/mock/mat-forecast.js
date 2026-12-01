/**
 * 养护物资管理 · 物资需求预测 · 演示数据层
 *
 * 为什么放在前端：
 * mat_demand_forecast 是演示库的只读种子（46 行 = 上一版 v1.2 的预测结果，生成于 2026-11-24），
 * 而「生成预测」要按条件重算、保留历史版本、记录人工调整与引用去向。直接写后端会污染演示库，
 * 也无法回放版本，因此：
 * - 首次进入读后端种子（预测结果、物资目录、库存、出入库流水、核销单）
 * - 每次「生成预测」在本机产出一个新版本（localStorage key: yh_mat_forecast_v1）
 * - 历史版本 = 种子版本（V1.2，只读）+ 本机版本；每个版本保存当时的条件与逐行结果快照
 * - 人工调整、引用至采购申请都记在版本之外，按「版本号 + 物资编码」关联，不改写已生成的结果
 *
 * 口径：
 * - 历史消耗只有 2026-11 一个月有出库流水（种子事实），因此「可用月份」通常只有 1 个，
 *   数据质量按样本月数判定（>=3 充足 / 1-2 不足 / 0 估算），不做插值、不补造历史
 * - 预计用量 = 历史月均 × 季节因子 × 情景系数 + 计划工程量折算
 * - 储备目标 = 种子安全库存 × 情景储备系数（台风汛期 1.2）
 * - 可用在途 = 已批准 / 执行中采购申请的待到货量（按物资汇总）
 * - 建议补充量 = max(0, 预计用量 + 储备目标 − 可用库存 − 可用在途)
 * - 台风汛期情景下，历史区间不足 6 个月视为依据不足：任务失败，可按原条件重试或放宽条件
 */
import { crud } from '../api'
import * as P from './mat-purchase'

const STORE_KEY = 'yh_mat_forecast_v1'

export const API = {
  forecast: 'mat/demand-forecast',
  material: 'mat/material',
  stock: 'mat/stock',
  flow: 'mat/stock-flow',
  writeoff: 'mat/consume-writeoff'
}

/** 本页重算使用的算法版本（种子那版是 v1.2） */
export const MODEL_VERSION = 'v2.1-近12月核销加权×季节因子+计划工程量折算'
export const SEED_MODEL_VERSION = 'v1.2-移动平均12月×季节因子'

export const SCENES = [
  {
    value: 'normal',
    label: '常规',
    desc: '按常规消耗节奏测算：季节因子沿用物资近 12 个月核销拟合值，储备目标取安全库存，在途只计已批准未到货',
    factor: 1,
    reserveFactor: 1,
    note: '常规情景不额外上浮，历史样本不足时按可支持的单点估计给出结果并标注'
  },
  {
    value: 'typhoon',
    label: '台风汛期',
    desc: '汛期物资消耗上浮 25%，储备目标按 1.2 倍安全库存备货；历史区间不足 6 个月视为依据不足',
    factor: 1.25,
    reserveFactor: 1.2,
    note: '汛期备货口径：预计用量 ×1.25、储备目标 ×1.2，要求至少 6 个月历史校准'
  }
]

export const GRAINS = [
  { value: 'month', label: '按月' },
  { value: 'week', label: '按周' }
]

export const PERIODS = [
  { value: 1, label: '未来1个月' },
  { value: 2, label: '未来2个月' },
  { value: 3, label: '未来3个月' }
]

export const HISTORY_WINDOWS = [
  { value: 3, label: '近3个月' },
  { value: 6, label: '近6个月' },
  { value: 12, label: '近12个月' }
]

export const DATA_STATUS = { ok: '数据充足', low: '数据不足', est: '估算' }

export const CATEGORIES = ['航标器材', '船用物资', '养护耗材', '应急器材', '安全消防器材', '维修工具']

const load = { materials: [], stocks: [], flows: [], writeoffs: [], forecasts: [] }

const state = {
  loaded: false,
  loading: null,
  error: '',
  materials: [],
  stocks: [],
  flows: [],
  writeoffs: [],
  forecasts: [],
  authored: { tasks: [], versions: [], adjustments: [], refs: [] }
}

/* ------------------------------------------------------------ 小工具 */

function pad(n) { return n < 10 ? '0' + n : String(n) }

export function nowStamp() {
  const d = new Date()
  return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + ' ' +
    pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds())
}

export function num(v) {
  const n = Number(v)
  return Number.isFinite(n) ? n : 0
}

export function r2(v) { return Math.round(num(v) * 100) / 100 }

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

/** 授权人：admin / 中心管理员 / 物资管理员 / 资产管理科 */
export function permissions() {
  const u = currentUser()
  const full = u.account === 'admin' || u.name === '中心管理员' || u.name === '物资管理员' || /资产管理科/.test(u.dept)
  return { generate: true, adjust: full, refer: full, version: true }
}

/* ------------------------------------------------------------ 存储 */

function readStore() {
  try {
    const raw = localStorage.getItem(STORE_KEY)
    if (!raw) return
    const v = JSON.parse(raw)
    if (v && typeof v === 'object') {
      state.authored.tasks = Array.isArray(v.tasks) ? v.tasks : []
      state.authored.versions = Array.isArray(v.versions) ? v.versions : []
      state.authored.adjustments = Array.isArray(v.adjustments) ? v.adjustments : []
      state.authored.refs = Array.isArray(v.refs) ? v.refs : []
    }
  } catch (e) { /* 坏数据按空处理 */ }
}

function writeStore() {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(state.authored)) } catch (e) { /* 容量满时静默 */ }
}

export function resetDemo() {
  try { localStorage.removeItem(STORE_KEY) } catch (e) { /* ignore */ }
  state.authored = { tasks: [], versions: [], adjustments: [], refs: [] }
}

/* ------------------------------------------------------------ 载入 */

function listen(list) {
  const d = (list || {}).data !== undefined ? list.data : list
  return Array.isArray(d) ? d : (d && Array.isArray(d.records) ? d.records : [])
}

export function ensureLoaded() {
  if (state.loaded) return Promise.resolve(state)
  if (state.loading) return state.loading
  state.loading = Promise.all([
    P.ensureLoaded(),
    crud.list(API.material).then((x) => { state.materials = listen(x) }),
    crud.list(API.stock).then((x) => { state.stocks = listen(x) }),
    crud.list(API.flow).then((x) => { state.flows = listen(x) }),
    crud.list(API.writeoff).then((x) => { state.writeoffs = listen(x) }),
    crud.list(API.forecast).then((x) => { state.forecasts = listen(x) })
  ]).then(() => {
    readStore()
    state.loaded = true
    state.loading = null
    return state
  }).catch((e) => {
    state.error = (e && e.message) || '数据加载失败'
    state.loading = null
    throw e
  })
  return state.loading
}

export const _state = state

/* ------------------------------------------------------------ 条件 */

export function defaultCond() {
  return {
    cat1: '',
    warehouse: '',
    historyMonths: 3,
    forecastMonths: 1,
    grain: 'month',
    scene: 'normal'
  }
}

export function sceneOf(value) {
  return SCENES.find((s) => s.value === value) || SCENES[0]
}

export function condLabel(cond) {
  return [
    cond.cat1 || '全部类别',
    cond.warehouse || '全部仓库',
    '近' + num(cond.historyMonths) + '个月 → ' + (PERIODS.find((p) => p.value === num(cond.forecastMonths)) || PERIODS[0]).label,
    (GRAINS.find((g) => g.value === cond.grain) || GRAINS[0]).label,
    sceneOf(cond.scene).label
  ].join(' · ')
}

/* 月序列 */
function monthStr(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) }
function monthEnd(key) {
  const [y, m] = String(key).split('-').map(Number)
  return new Date(y, m, 0).getFullYear() + '-' + pad(new Date(y, m, 0).getMonth() + 1) + '-' + pad(new Date(y, m, 0).getDate())
}
function shiftMonth(key, delta) {
  const [y, m] = String(key).split('-').map(Number)
  const d = new Date(y, m - 1 + delta, 1)
  return monthStr(d)
}

/** 条件 → 历史窗口与预测窗口 */
export function windowOf(cond) {
  const now = new Date()
  const cur = monthStr(now)
  const histMs = []
  // 历史区间含当月：流水按自然月落在当月时才算做已发生消耗，只取到上个月会把当月核销全部漏掉
  for (let i = num(cond.historyMonths) - 1; i >= 0; i--) histMs.push(shiftMonth(cur, -i))
  const fcMs = []
  for (let i = 1; i <= num(cond.forecastMonths); i++) fcMs.push(shiftMonth(cur, i))
  return {
    histMonths: histMs,
    forecastMonths: fcMs,
    histStart: histMs[0] + '-01',
    histEnd: monthEnd(histMs[histMs.length - 1]),
    forecastStart: fcMs[0] + '-01',
    forecastEnd: monthEnd(fcMs[fcMs.length - 1]),
    demandDate: monthEnd(fcMs[fcMs.length - 1])
  }
}

/** 范围内物资：类别 + 仓库（仓库按库存是否有该物资判断） */
export function materialsOf(cond) {
  const wh = cond.warehouse || ''
  const whSet = {}
  if (wh) state.stocks.forEach((s) => { if (s.warehouse === wh && s.materialCode) whSet[s.materialCode] = true })
  return state.materials.filter((m) => {
    if (cond.cat1 && m.cat1 !== cond.cat1) return false
    if (wh && !whSet[m.materialCode]) return false
    return true
  })
}

function outflowRows(cond) {
  const win = windowOf(cond)
  const wh = cond.warehouse || ''
  const catCodes = {}
  if (cond.cat1) state.materials.forEach((m) => { if (m.cat1 === cond.cat1) catCodes[m.materialCode] = true })
  return state.flows.filter((f) => {
    if (String(f.changeType) !== '出库') return false
    if (num(f.changeQty) >= 0) return false
    const at = String(f.opAt || '')
    if (!at || at < win.histStart || at > win.histEnd + ' 23:59:59') return false
    if (wh && f.warehouse !== wh) return false
    if (cond.cat1 && !catCodes[f.materialCode]) return false
    return true
  })
}

/** 生成前自检：可用月份、计划覆盖、缺失输入、截止时点 */
export function precheck(cond) {
  const win = windowOf(cond)
  const mats = materialsOf(cond)
  const outs = outflowRows(cond)
  const byCode = {}
  outs.forEach((f) => { byCode[f.materialCode] = (byCode[f.materialCode] || 0) + Math.abs(num(f.changeQty)) })
  const withOut = Object.keys(byCode)

  const monthHit = {}
  outs.forEach((f) => { const k = String(f.opAt).slice(0, 7); monthHit[k] = (monthHit[k] || 0) + 1 })
  const availableMonths = win.histMonths.filter((m) => monthHit[m])

  const missing = []
  if (!mats.length) missing.push({ code: '', name: '预测范围为空', reason: '该仓库在当前类别下没有库存快照，先调整仓库或类别再计算' })
  const noHistory = mats.filter((m) => !byCode[m.materialCode])
  noHistory.slice(0, 6).forEach((m) => missing.push({ code: m.materialCode, name: m.materialName, reason: '历史区间内没有出库核销记录，只能给出估算' }))
  if (noHistory.length > 6) missing.push({ code: '', name: '其余 ' + (noHistory.length - 6) + ' 项', reason: '同样没有历史核销记录' })
  const noStock = mats.filter((m) => !state.stocks.some((s) => s.materialCode === m.materialCode && (!cond.warehouse || s.warehouse === cond.warehouse)))
  if (noStock.length) missing.push({ code: '', name: noStock.length + ' 项物资无库存快照', reason: '可用库存按 0 计算，建议补充量会偏高' })

  const scene = sceneOf(cond.scene)
  const sceneWarn = scene.value === 'typhoon' && availableMonths.length < 6
    ? '台风汛期情景要求至少 6 个月历史校准，当前仅 ' + availableMonths.length + ' 个月，任务将失败'
    : ''

  return {
    cond,
    window: win,
    availableMonths,
    histMonths: win.histMonths,
    coverage: {
      materials: mats.length,
      withHistory: withOut.length,
      warehouses: cond.warehouse ? 1 : uniqueWarehouses().length,
      categories: cond.cat1 ? 1 : CATEGORIES.length
    },
    missing,
    deadline: nowStamp(),
    sceneWarn,
    blocked: sceneWarn !== '' || !availableMonths.length
  }
}

export function uniqueWarehouses() {
  const set = []
  state.stocks.forEach((s) => { if (s.warehouse && set.indexOf(s.warehouse) < 0) set.push(s.warehouse) })
  return set.length ? set : ['海口仓库', '秀英仓库', '洋浦仓库']
}

export function orgOptions() {
  const list = P.orgs()
  return list.length ? list : ['资产管理科']
}

/* ------------------------------------------------------------ 计算 */

/** 物资的历史月度出库（窗口内） */
function historySeries(cond, code) {
  const win = windowOf(cond)
  const rows = outflowRows(cond).filter((f) => f.materialCode === code)
  const map = {}
  rows.forEach((f) => {
    const k = String(f.opAt).slice(0, 7)
    map[k] = r2((map[k] || 0) + Math.abs(num(f.changeQty)))
  })
  return win.histMonths.map((m) => ({ m, qty: map[m] || 0 }))
}

/** 种子上一版（v1.2）条件：类别/仓库不限，近3个月 → 未来1个月 */
export const SEED_COND = { cat1: '', warehouse: '', historyMonths: 3, forecastMonths: 1, grain: 'month', scene: 'normal' }

function seedRow(s) {
  const mat = state.materials.find((m) => m.materialCode === s.materialCode) || {}
  return {
    materialCode: s.materialCode,
    materialName: s.materialName,
    specModel: mat.specModel || '',
    unit: mat.unit || '',
    cat1: s.cat1 || '',
    forecastQty: num(s.forecastQty),
    lowerQty: num(s.lowerQty),
    upperQty: num(s.upperQty),
    safetyStock: num(s.safetyStock),
    availableQty: num(s.availableQty),
    onwayQty: num(s.onwayQty),
    suggestQty: num(s.suggestQty),
    historyAvg: num(s.historyAvg),
    seasonFactor: num(s.seasonFactor),
    planQty: num(s.planQty),
    dataStatus: s.dataStatus || '数据不足',
    quality: s.dataStatus === '数据充足' ? 'ok' : 'low',
    demandDate: monthEnd(windowOf(SEED_COND).forecastMonths[0]),
    modelVersion: s.modelVersion || SEED_MODEL_VERSION,
    sampleMonths: 0,
    sceneFactor: 1,
    reserveFactor: 1,
    formula: num(s.historyAvg) + ' × ' + num(s.seasonFactor) + ' + ' + num(s.planQty) + ' = ' + num(s.forecastQty),
    history: historySeries(SEED_COND, s.materialCode),
    forecast: [{ m: windowOf(SEED_COND).forecastMonths[0], qty: num(s.forecastQty) }],
    refApplyNo: '',
    manualQty: null,
    adjustReason: '',
    adjustedBy: '',
    adjustedAt: ''
  }
}

/** 种子版本：整个 46 行是同一版（同一批生成时间） */
export function seedVersion() {
  const rows = state.forecasts.map(seedRow)
  const generatedAt = (state.forecasts[0] && state.forecasts[0].generatedAt) || '2026-11-24 02:10:00'
  return {
    versionNo: 'WZPF-V1.2',
    seq: 1,
    label: 'V1.2 初始版本',
    source: 'seed',
    status: '已生成',
    generatedAt,
    generatedBy: '系统',
    modelVersion: SEED_MODEL_VERSION,
    cond: SEED_COND,
    rowCount: rows.length,
    rows
  }
}

function computeRows(cond) {
  const win = windowOf(cond)
  const scene = sceneOf(cond.scene)
  const mats = materialsOf(cond)
  const outs = outflowRows(cond)
  const onway = P.onwayByMaterial ? P.onwayByMaterial() : {}
  const seedMap = {}
  state.forecasts.forEach((s) => { seedMap[s.materialCode] = s })

  return mats.map((m) => {
    const seed = seedMap[m.materialCode] || {}
    const hist = historySeries(cond, m.materialCode)
    const total = r2(hist.reduce((s, x) => s + num(x.qty), 0))
    const sampleMonths = hist.filter((x) => num(x.qty) > 0).length
    const historyAvg = sampleMonths ? r2(total / sampleMonths) : 0
    const planQty = num(seed.planQty)
    const seasonFactor = seed.seasonFactor != null ? num(seed.seasonFactor) : 1
    const safety = num(seed.safetyStock) || num(m.safetyStock) || 0
    const forecastQty = r2(historyAvg * seasonFactor * scene.factor + planQty)
    const safetyStock = Math.ceil(safety * scene.reserveFactor * 100) / 100
    const avail = r2(state.stocks
      .filter((s) => s.materialCode === m.materialCode && (!cond.warehouse || s.warehouse === cond.warehouse))
      .reduce((a, s) => a + num(s.qtyAvailable), 0))
    const onwayQty = r2(onway[m.materialCode] || 0)
    const suggestQty = Math.max(0, r2(forecastQty + safetyStock - avail - onwayQty))
    const quality = sampleMonths >= 3 ? 'ok' : (sampleMonths >= 1 ? 'low' : 'est')
    return {
      materialCode: m.materialCode,
      materialName: m.materialName,
      specModel: m.specModel || '',
      unit: m.unit || '',
      cat1: m.cat1 || '',
      forecastQty,
      lowerQty: r2(forecastQty * 0.85),
      upperQty: r2(forecastQty * 1.15),
      safetyStock,
      availableQty: avail,
      onwayQty,
      suggestQty,
      historyAvg,
      seasonFactor,
      planQty,
      sampleMonths,
      dataStatus: DATA_STATUS[quality],
      quality,
      demandDate: win.demandDate,
      modelVersion: MODEL_VERSION,
      sceneFactor: scene.factor,
      reserveFactor: scene.reserveFactor,
      formula: historyAvg + ' × ' + seasonFactor + ' × ' + scene.factor + ' + ' + planQty + ' = ' + forecastQty,
      history: hist,
      forecast: win.forecastMonths.map((mm) => ({ m: mm, qty: forecastQty })),
      refApplyNo: '',
      manualQty: null,
      adjustReason: '',
      adjustedBy: '',
      adjustedAt: ''
    }
  })
}

/* ------------------------------------------------------------ 任务 */

export function startTask(cond) {
  const seq = state.authored.tasks.length + 1
  const task = {
    taskNo: 'WZPF' + nowStamp().replace(/[-: ]/g, '') + String(seq).padStart(2, '0'),
    cond: JSON.parse(JSON.stringify(cond)),
    status: '计算中',
    createdAt: nowStamp(),
    startedAt: Date.now(),
    duration: 0,
    failReason: '',
    versionNo: '',
    attempt: seq
  }
  state.authored.tasks.unshift(task)
  writeStore()
  return task
}

/** 结束任务：校验 → 计算 → 产出新版本；失败保留原因，可按原条件重试 */
export function finishTask(taskNo) {
  const task = state.authored.tasks.find((t) => t.taskNo === taskNo)
  if (!task) return { ok: false, error: '任务不存在' }
  const win = windowOf(task.cond)
  const pre = precheck(task.cond)
  const scene = sceneOf(task.cond.scene)
  let failReason = ''
  if (!pre.availableMonths.length) failReason = '历史区间 ' + win.histStart + ' ~ ' + win.histEnd + ' 内没有出库核销记录，无法建立月度消耗序列'
  else if (scene.value === 'typhoon' && pre.availableMonths.length < 6) failReason = '台风汛期情景需要至少 6 个月历史校准，当前只有 ' + pre.availableMonths.length + ' 个月'
  if (failReason) {
    task.status = '失败'
    task.failReason = failReason
    task.duration = Math.max(1, Math.round((Date.now() - task.startedAt) / 1000))
    writeStore()
    return { ok: false, task, failReason }
  }
  const rows = computeRows(task.cond)
  const seq = state.authored.versions.length + 2
  const versionNo = 'WZPF' + nowStamp().slice(0, 10).replace(/-/g, '') + String(seq).padStart(2, '0')
  const version = {
    versionNo,
    seq,
    label: 'V' + seq + ' · ' + nowStamp(),
    source: 'local',
    status: '已生成',
    generatedAt: nowStamp(),
    generatedBy: currentUser().name,
    modelVersion: MODEL_VERSION,
    cond: JSON.parse(JSON.stringify(task.cond)),
    rowCount: rows.length,
    rows
  }
  state.authored.versions.unshift(version)
  task.status = '成功'
  task.versionNo = versionNo
  task.duration = Math.max(1, Math.round((Date.now() - task.startedAt) / 1000))
  writeStore()
  return { ok: true, task, version }
}

export function tasks() { return state.authored.tasks }

/* ------------------------------------------------------------ 版本 */

export function versions() {
  return [seedVersion()].concat(state.authored.versions)
}

export function versionOf(versionNo) {
  if (versionNo === 'WZPF-V1.2') return seedVersion()
  return state.authored.versions.find((v) => v.versionNo === versionNo) || null
}

/** 装饰：叠加人工调整与引用申请单号 */
export function rowsOf(versionNo) {
  const v = versionOf(versionNo)
  if (!v) return []
  return v.rows.map((r) => {
    const adj = state.authored.adjustments.filter((a) => a.versionNo === versionNo && a.materialCode === r.materialCode)
    const last = adj[adj.length - 1]
    const ref = state.authored.refs.find((x) => x.versionNo === versionNo && x.materialCode === r.materialCode)
    const eff = last ? num(last.manualQty) : num(r.suggestQty)
    return Object.assign({}, r, {
      refApplyNo: ref ? ref.applyNo : '',
      manualQty: last ? num(last.manualQty) : null,
      adjustReason: last ? last.reason : '',
      adjustedBy: last ? last.by : '',
      adjustedAt: last ? last.at : '',
      effectiveQty: eff,
      refQty: ref ? num(ref.qty) : 0
    })
  })
}

export function adjust(versionNo, materialCode, manualQty, reason) {
  const v = versionOf(versionNo)
  if (!v) return { ok: false, error: '版本不存在' }
  if (v.source === 'seed') return { ok: false, error: '种子历史版本只读，请先重新计算' }
  const perms = permissions()
  if (!perms.adjust) return { ok: false, error: '当前账号无复核授权' }
  const text = String(reason || '').trim()
  if (!text) return { ok: false, error: '请填写调整理由（留痕必需）' }
  const qty = num(manualQty)
  if (!(qty >= 0)) return { ok: false, error: '调整后的建议补充量不能为负' }
  const row = rowsOf(versionNo).find((r) => r.materialCode === materialCode)
  if (!row) return { ok: false, error: '物资不在该版本结果中' }
  const u = currentUser()
  state.authored.adjustments.push({
    versionNo,
    materialCode,
    materialName: row.materialName,
    systemQty: num(row.suggestQty),
    manualQty: qty,
    reason: text,
    by: u.name,
    at: nowStamp()
  })
  writeStore()
  return { ok: true }
}

export function adjustmentsOf(versionNo, materialCode) {
  return state.authored.adjustments
    .filter((a) => a.versionNo === versionNo && (!materialCode || a.materialCode === materialCode))
    .slice()
}

/* ------------------------------------------------------------ 引用至采购申请 */

export function refsOf(versionNo) {
  return state.authored.refs.filter((r) => r.versionNo === versionNo)
}

/**
 * 引用选中行 → 生成本机采购申请草稿（mat-purchase.save）
 * payload: { versionNo, codes:[], applyOrg, warehouse }
 */
export function referToPurchase(payload) {
  const perms = permissions()
  if (!perms.refer) return { ok: false, error: '当前账号无引用授权' }
  const v = versionOf(payload.versionNo)
  if (!v) return { ok: false, error: '版本不存在' }
  const codes = (payload.codes || []).filter(Boolean)
  if (!codes.length) return { ok: false, error: '请选择要引用的物资行' }
  const rows = rowsOf(payload.versionNo)
  const picked = rows.filter((r) => codes.indexOf(r.materialCode) >= 0)
  const already = picked.filter((r) => r.refApplyNo)
  if (already.length) return { ok: false, error: '以下物资已引用过采购申请：' + already.map((r) => r.materialName + '(' + r.refApplyNo + ')').join('、') }
  const zero = picked.filter((r) => !(num(r.effectiveQty) > 0))
  if (zero.length) return { ok: false, error: '以下物资建议补充量为 0，无需引用：' + zero.map((r) => r.materialName).join('、') }
  const org = payload.applyOrg || (orgOptions()[0] || '')
  const wh = payload.warehouse || v.cond.warehouse || picked[0].warehouse || '海口仓库'
  const materials = {}
  state.materials.forEach((m) => { materials[m.materialCode] = m })
  const items = picked.map((r) => {
    const m = materials[r.materialCode] || {}
    return {
      materialCode: r.materialCode,
      materialName: r.materialName,
      specModel: r.specModel,
      unit: r.unit,
      applyQty: num(r.effectiveQty),
      refPrice: num(m.bookPrice) || num(m.refPrice) || 0,
      purpose: '需求预测 ' + v.label + '（' + r.dataStatus + '，预计 ' + r.forecastQty + '，储备 ' + r.safetyStock + '）',
      source: '计划采购',
      warehouse: wh
    }
  })
  const expectDate = picked.reduce((d, r) => (r.demandDate > d ? r.demandDate : d), '')
  const res = P.save({
    applyOrg: org,
    reasonType: '计划需求',
    reason: '物资需求预测引用：' + v.label + '（' + condLabel(v.cond) + '），覆盖 ' + picked.length + ' 项物资，需求日期 ' + expectDate,
    expectDate: expectDate || monthEnd(windowOf(v.cond).forecastMonths.slice(-1)[0]),
    warehouse: wh,
    supplierSuggest: '',
    items: items,
    files: []
  }, false)
  if (!res || !res.ok) return { ok: false, error: (res && (res.errors || []).join('；')) || '生成采购申请失败' }
  const u = currentUser()
  picked.forEach((r) => {
    state.authored.refs.push({
      versionNo: payload.versionNo,
      materialCode: r.materialCode,
      materialName: r.materialName,
      applyNo: res.applyNo,
      qty: num(r.effectiveQty),
      demandDate: r.demandDate,
      at: nowStamp(),
      by: u.name
    })
  })
  writeStore()
  return { ok: true, applyNo: res.applyNo, qty: r2(picked.reduce((s, r) => s + num(r.effectiveQty), 0)), count: picked.length }
}

/* ------------------------------------------------------------ 辅助 */

export function categories() {
  const set = []
  state.materials.forEach((m) => { if (m.cat1 && set.indexOf(m.cat1) < 0) set.push(m.cat1) })
  return set
}

export function catOf(code) {
  const m = state.materials.find((x) => x.materialCode === code)
  return (m && m.cat1) || ''
}

export function unitOf(code) {
  const m = state.materials.find((x) => x.materialCode === code)
  return (m && m.unit) || ''
}
