/**
 * 养护物资管理 · 异常领用核查 · 演示数据层
 *
 * 为什么放在前端：
 * 后端只有 mat_alert（库存/签收类预警，13 行种子），没有「异常领用」事件表；而本页要
 * 按规则扫描领用数据、保留核查过程（开始核查 / 补充说明 / 结论 / 处置去向）、发布规则版本，
 * 并让重复运行落到同一事件（去重）。所以：
 * - 规则命中在浏览器里按种子领用数据实时计算，不落库、不写后端
 * - 事件编号与事件 key 由「规则 + 物资 + 领用人 + 首次时间」稳定生成，重复运行不产生重复事件
 * - 核查动作、结论、依据附件、规则版本写入 localStorage（key: yh_mat_anomaly_v1）
 * - 已关闭事件保留关闭时的规则版本与处理时间，规则再发布也不改写历史
 *
 * 口径（都来自种子事实，不做插值）：
 * - 领用数据 60 单 / 120 行明细，申请日期集中在 2026-10-08 ~ 2026-11-24（约 90 天）
 * - 实际领用人取 realUser，缺省回落到申请人；班组按领用单位标注
 * - 仓库取该物资在 mat_stock 中在库量最大的仓库（种子库存快照）
 * - 可比样本（同物资近 90 天申请行数）少于 3 的，标「基准不足」，不生成超量事件
 * - 关联出库单只有 1 张（种子事实），没有出库的事件在时间线上如实标注「无关联出库」
 */
import { crud } from '../api'

const STORE_KEY = 'yh_mat_anomaly_v1'

export const API = {
  requisition: 'mat/requisition',
  item: 'mat/requisition-item',
  audit: 'mat/requisition-audit',
  outbound: 'mat/outbound',
  stock: 'mat/stock',
  material: 'mat/material'
}

export const STATUS = ['待核查', '核查中', '已关闭']
export const LEVELS = ['高', '中', '低']
export const CONCLUSION_TYPES = ['合理领用', '数据错误', '确认异常', '待补证据']
export const CHANNELS = ['补办审批', '转采购补充', '通报部门整改', '移交核查', '无需办理']

/** 规则定义（params 可由规则页调整并发布新版本） */
export const RULES = [
  {
    id: 'R01',
    name: '单次超量领用',
    level: '高',
    scope: '全部物资 · 全部单位',
    condition: '单次申请量 ≥ 同物资近 90 天单次申请中位数 × 3，且申请量 ≥ 10',
    exception: '抢险救援（应急标识为「是」）不触发；可比样本少于 3 次的物资标「基准不足」，只观察不生成事件',
    version: 'v1.3',
    effectiveFrom: '2026-09-01',
    effectiveTo: '长期有效',
    params: { minQty: 10, factor: 3, windowDays: 90 },
    basis: '中位数'
  },
  {
    id: 'R02',
    name: '份额集中领用',
    level: '中',
    scope: '全部物资 · 全部单位',
    condition: '单张申请量占同物资近 90 天申请总量 ≥ 60%，且申请量 ≥ 10',
    exception: '年度计划内集中采购、按项目一次性领用（关联计划任务号）除外',
    version: 'v1.1',
    effectiveFrom: '2026-09-01',
    effectiveTo: '长期有效',
    params: { minQty: 10, sharePct: 60, windowDays: 90 },
    basis: '占比'
  },
  {
    id: 'R03',
    name: '同人同物短期重复',
    level: '中',
    scope: '全部物资 · 全部单位',
    condition: '同一实际领用人、同一物资 10 天内申请 ≥ 2 次',
    exception: '用途说明注明「分批」或同一计划任务分次领用的除外',
    version: 'v1.2',
    effectiveFrom: '2026-09-01',
    effectiveTo: '长期有效',
    params: { days: 10, times: 2 },
    basis: '频次'
  },
  {
    id: 'R04',
    name: '应急领用缺作业依据',
    level: '高',
    scope: '应急器材 · 全部单位',
    condition: '应急标识为「是」，且未关联计划任务号',
    exception: '突发抢修可事后 24 小时内补录作业依据，核查人确认后事件转入「核查中」',
    version: 'v1.0',
    effectiveFrom: '2026-09-01',
    effectiveTo: '长期有效',
    params: {},
    basis: '凭证'
  }
]

const state = {
  loaded: false,
  loading: null,
  error: '',
  reqs: [],
  items: [],
  audits: [],
  outbounds: [],
  stocks: [],
  materials: [],
  authored: { overrides: {}, rules: {} }
}

/* ------------------------------------------------------------ 小工具 */

function pad(n) { return n < 10 ? '0' + n : String(n) }

export function nowStamp() {
  const d = new Date()
  return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + ' ' +
    pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds())
}

export function today() {
  return nowStamp().slice(0, 10)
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

export function me() { return currentUser() }

/** 核查权限：admin / 中心管理员 / 物资管理员 / 资产管理科 */
export function permissions() {
  const u = currentUser()
  const full = u.account === 'admin' || u.name === '中心管理员' || u.name === '物资管理员' || /资产管理科/.test(u.dept)
  return { inspect: full, rule: full, view: true }
}

function hashKey(s) {
  let h = 0
  const str = String(s)
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0
  return h
}

function toDate(s) {
  const str = String(s || '').slice(0, 10)
  return new Date(str + 'T00:00:00')
}

function dayStr(d) {
  return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate())
}

function addDays(s, n) {
  const d = toDate(s)
  d.setDate(d.getDate() + n)
  return dayStr(d)
}

function diffDays(a, b) {
  return Math.round((toDate(b) - toDate(a)) / 86400000)
}

function median(arr) {
  if (!arr.length) return 0
  const q = arr.slice().sort((a, b) => a - b)
  const mid = Math.floor(q.length / 2)
  return q.length % 2 ? q[mid] : (q[mid - 1] + q[mid]) / 2
}

export function statusType(s) {
  return s === '待核查' ? 'warn' : s === '核查中' ? 'primary' : s === '已关闭' ? 'info' : 'info'
}

export function levelType(l) {
  return l === '高' ? 'danger' : l === '中' ? 'warning' : 'info'
}

/* ------------------------------------------------------------ 存储 */

function readStore() {
  try {
    const raw = localStorage.getItem(STORE_KEY)
    if (!raw) return
    const v = JSON.parse(raw)
    if (v && typeof v === 'object') {
      state.authored.overrides = v.overrides && typeof v.overrides === 'object' ? v.overrides : {}
      state.authored.rules = v.rules && typeof v.rules === 'object' ? v.rules : {}
    }
  } catch (e) { /* 坏数据按空处理 */ }
}

function writeStore() {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(state.authored)) } catch (e) { /* 容量满时静默 */ }
}

export function resetDemo() {
  try { localStorage.removeItem(STORE_KEY) } catch (e) { /* ignore */ }
  state.authored = { overrides: {}, rules: {} }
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
    crud.list(API.requisition).then((x) => { state.reqs = listen(x) }),
    crud.list(API.item).then((x) => { state.items = listen(x) }),
    crud.list(API.audit).then((x) => { state.audits = listen(x) }),
    crud.list(API.outbound).then((x) => { state.outbounds = listen(x) }),
    crud.list(API.stock).then((x) => { state.stocks = listen(x) }),
    crud.list(API.material).then((x) => { state.materials = listen(x) })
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

/* ------------------------------------------------------------ 规则版本 */

export function ruleOf(id, draftParams) {
  const base = RULES.find((r) => r.id === id)
  if (!base) return null
  const auth = state.authored.rules[id] || {}
  return {
    ...base,
    ...auth,
    params: { ...base.params, ...(auth.params || {}), ...(draftParams || {}) },
    version: auth.version || base.version,
    enabled: auth.enabled !== false,
    publishedAt: auth.publishedAt || '',
    publishedBy: auth.publishedBy || '',
    history: Array.isArray(auth.history) ? auth.history : []
  }
}

export function ruleRows() {
  return RULES.map((r) => ruleOf(r.id))
}

function bumpVersion(v) {
  const m = String(v || 'v1.0').match(/^v(\d+)\.(\d+)$/)
  if (!m) return 'v1.1'
  return 'v' + m[1] + '.' + (Number(m[2]) + 1)
}

export function setRuleEnabled(id, enabled) {
  const r = ruleOf(id)
  if (!r) return { ok: false, msg: '规则不存在' }
  const prev = state.authored.rules[id] || {}
  state.authored.rules[id] = { ...prev, enabled: !!enabled }
  writeStore()
  return { ok: true }
}

/* ------------------------------------------------------------ 基础索引 */

function reqMap() {
  const m = {}
  state.reqs.forEach((r) => { m[r.reqNo] = r })
  return m
}

function materialOf(code) {
  return state.materials.find((m) => m.materialCode === code) || {}
}

function primaryWarehouse(code) {
  let best = null
  state.stocks.forEach((s) => {
    if (s.materialCode !== code) return
    const q = num(s.qtyOnHand)
    if (!best || q > best.qty) best = { warehouse: s.warehouse, qty: q }
  })
  return best ? best.warehouse : '—'
}

function centralName() {
  return '物资管理员'
}

function ownerByOrg(org) {
  const map = { '海口航标处': '王海', '秀英养护站': '陈立', '洋浦养护站': '黄强', '航道养护中心': '中心管理员' }
  return map[org] || '王海'
}

function rowsOfItems() {
  const byNo = reqMap()
  return state.items
    .map((it) => ({ ...it, req: byNo[it.reqNo] }))
    .filter((x) => x.req)
}

function userOf(req) { return req.realUser || req.requisitioner || '—' }

/* ------------------------------------------------------------ 规则引擎 */

function buildEvents(draftRuleId, draftParams) {
  const rules = RULES.map((r) => ruleOf(r.id, r.id === draftRuleId ? draftParams : undefined))
  const ruleById = {}
  rules.forEach((r) => { ruleById[r.id] = r })
  const rows = rowsOfItems()
  const events = []
  const stats = {}

  const push = (e) => {
    e.key = e.ruleId + '|' + e.materialCode + '|' + e.user + '|' + e.firstAt
    e.level = e.level || ruleById[e.ruleId].level
    events.push(e)
  }

  /* R01 单次超量 */
  {
    const rule = ruleById.R01
    const byMat = {}
    rows.forEach((x) => { (byMat[x.materialCode] = byMat[x.materialCode] || []).push(x) })
    let samples = 0
    let low = 0
    Object.keys(byMat).forEach((code) => {
      const list = byMat[code]
      samples += list.length
      const med = median(list.map((x) => num(x.applyQty)))
      if (list.length < 3) { low++; return }
      list.forEach((x) => {
        if (x.req.emergencyFlag === '是') return
        const q = num(x.applyQty)
        if (q < num(rule.params.minQty) || q < med * num(rule.params.factor)) return
        const mat = materialOf(code)
        const winEnd = x.req.applyDate
        push({
          ruleId: 'R01',
          ruleName: rule.name,
          ruleVersion: rule.version,
          materialCode: code,
          materialName: x.materialName || mat.name,
          specModel: x.specModel || mat.specModel,
          unit: x.unit || mat.unit,
          cat1: mat.cat1 || '',
          user: userOf(x.req),
          userOrg: x.req.reqOrg,
          warehouse: primaryWarehouse(code),
          reqNos: [x.reqNo],
          hitCount: 1,
          firstAt: winEnd,
          lastAt: winEnd,
          actual: '单次申请 ' + r2(q) + ' ' + (x.unit || mat.unit || ''),
          compare: '≥ ' + r2(med * num(rule.params.factor)) + ' ' + (x.unit || '') + '（中位 ' + r2(med) + ' × ' + rule.params.factor + '）',
          windowStart: addDays(winEnd, -num(rule.params.windowDays)),
          windowEnd: winEnd,
          sampleCount: list.length,
          useDesc: x.req.useDesc || '',
          useType: x.req.useType || '',
          planTaskNo: x.req.planTaskNo || '',
          emergency: x.req.emergencyFlag === '是',
          level: rule.level
        })
      })
    })
    stats.R01 = { samples, insufficient: low }
  }

  /* R02 份额集中 */
  {
    const rule = ruleById.R02
    const byMat = {}
    rows.forEach((x) => { (byMat[x.materialCode] = byMat[x.materialCode] || []).push(x) })
    let samples = 0
    Object.keys(byMat).forEach((code) => {
      const list = byMat[code]
      samples += list.length
      const total = list.reduce((s, x) => s + num(x.applyQty), 0)
      if (!total) return
      list.forEach((x) => {
        const q = num(x.applyQty)
        const share = q / total
        if (q < num(rule.params.minQty) || share < num(rule.params.sharePct) / 100) return
        const mat = materialOf(code)
        const winEnd = x.req.applyDate
        push({
          ruleId: 'R02',
          ruleName: rule.name,
          ruleVersion: rule.version,
          materialCode: code,
          materialName: x.materialName || mat.name,
          specModel: x.specModel || mat.specModel,
          unit: x.unit || mat.unit,
          cat1: mat.cat1 || '',
          user: userOf(x.req),
          userOrg: x.req.reqOrg,
          warehouse: primaryWarehouse(code),
          reqNos: [x.reqNo],
          hitCount: 1,
          firstAt: winEnd,
          lastAt: winEnd,
          actual: '单次 ' + r2(q) + ' ' + (x.unit || '') + '，占同物资 ' + Math.round(share * 100) + '%',
          compare: '≥ ' + rule.params.sharePct + '%（总量 ' + r2(total) + ' ' + (x.unit || '') + '）',
          windowStart: addDays(winEnd, -num(rule.params.windowDays)),
          windowEnd: winEnd,
          sampleCount: list.length,
          useDesc: x.req.useDesc || '',
          useType: x.req.useType || '',
          planTaskNo: x.req.planTaskNo || '',
          emergency: x.req.emergencyFlag === '是',
          level: share >= 0.9 ? '高' : rule.level
        })
      })
    })
    stats.R02 = { samples, insufficient: 0 }
  }

  /* R03 同人同物短期重复 */
  {
    const rule = ruleById.R03
    const byKey = {}
    rows.forEach((x) => {
      const k = userOf(x.req) + '|' + x.materialCode
      ;(byKey[k] = byKey[k] || []).push(x)
    })
    let samples = 0
    Object.keys(byKey).forEach((k) => {
      const list = byKey[k].slice().sort((a, b) => toDate(a.req.applyDate) - toDate(b.req.applyDate))
      samples += list.length
      let best = []
      list.forEach((a) => {
        const w = list.filter((y) => toDate(y.req.applyDate) >= toDate(a.req.applyDate) &&
          diffDays(a.req.applyDate, y.req.applyDate) <= num(rule.params.days))
        if (w.length > best.length) best = w
      })
      if (best.length < num(rule.params.times)) return
      const x = best[0]
      const mat = materialOf(x.materialCode)
      const reqNos = []
      best.forEach((y) => { if (reqNos.indexOf(y.reqNo) < 0) reqNos.push(y.reqNo) })
      const dates = best.map((y) => y.req.applyDate).sort()
      push({
        ruleId: 'R03',
        ruleName: rule.name,
        ruleVersion: rule.version,
        materialCode: x.materialCode,
        materialName: x.materialName || mat.name,
        specModel: x.specModel || mat.specModel,
        unit: x.unit || mat.unit,
        cat1: mat.cat1 || '',
        user: userOf(x.req),
        userOrg: x.req.reqOrg,
        warehouse: primaryWarehouse(x.materialCode),
        reqNos,
        hitCount: reqNos.length,
        firstAt: dates[0],
        lastAt: dates[dates.length - 1],
        actual: num(rule.params.days) + ' 天内 ' + reqNos.length + ' 次：' + best.map((y) => r2(y.applyQty)).join(' / '),
        compare: '≥ ' + rule.params.times + ' 次',
        windowStart: addDays(dates[dates.length - 1], -num(rule.params.days)),
        windowEnd: dates[dates.length - 1],
        sampleCount: list.length,
        useDesc: x.req.useDesc || '',
        useType: x.req.useType || '',
        planTaskNo: x.req.planTaskNo || '',
        emergency: x.req.emergencyFlag === '是',
        level: rule.level
      })
    })
    stats.R03 = { samples, insufficient: 0 }
  }

  /* R04 应急领用缺作业依据 */
  {
    const rule = ruleById.R04
    let samples = 0
    state.reqs.forEach((r) => {
      if (r.emergencyFlag !== '是') return
      samples++
      if (r.planTaskNo) return
      const its = state.items.filter((x) => x.reqNo === r.reqNo)
      const x = its[0] || {}
      const mat = materialOf(x.materialCode)
      push({
        ruleId: 'R04',
        ruleName: rule.name,
        ruleVersion: rule.version,
        materialCode: x.materialCode || '',
        materialName: x.materialName || mat.name || '—',
        specModel: x.specModel || mat.specModel || '',
        unit: x.unit || mat.unit || '',
        cat1: mat.cat1 || '',
        user: userOf(r),
        userOrg: r.reqOrg,
        warehouse: primaryWarehouse(x.materialCode),
        reqNos: [r.reqNo],
        hitCount: 1,
        firstAt: r.applyDate,
        lastAt: r.applyDate,
        actual: '应急标识「是」，计划任务号为空',
        compare: '需关联计划任务，或事后补录作业依据',
        windowStart: '',
        windowEnd: '',
        sampleCount: samples,
        useDesc: r.useDesc || '',
        useType: r.useType || '',
        planTaskNo: r.planTaskNo || '',
        emergency: true,
        level: rule.level
      })
    })
    stats.R04 = { samples, insufficient: 0 }
  }

  /* 去重：同一 key 只保留一条（重复运行落回同一事件） */
  const seen = {}
  const uniq = []
  events.forEach((e) => {
    if (seen[e.key]) return
    seen[e.key] = true
    uniq.push(e)
  })

  uniq.sort((a, b) => {
    const d = toDate(b.lastAt) - toDate(a.lastAt)
    return d !== 0 ? d : a.key.localeCompare(b.key)
  })

  /* 事件编号：稳定哈希，重复运行保持一致 */
  const usedNo = {}
  uniq.forEach((e) => {
    let n = 1000 + (hashKey(e.key) % 9000)
    while (usedNo[n]) n = n === 9999 ? 1000 : n + 1
    usedNo[n] = true
    e.eventNo = 'WZYJ202611' + n
  })

  /* 种子状态：待核查 / 核查中 / 已关闭 ≈ 50% / 25% / 25%；已关闭按顺序给三种结论 */
  /* 8 桶按 key 定状态：约 50% 待核查 / 25% 核查中 / 25% 已关闭，且规则调整后同一事件状态不漂移 */
  const pattern = ['待核查', '待核查', '待核查', '待核查', '核查中', '核查中', '已关闭', '已关闭']
  let closedSeq = 0
  uniq.forEach((e) => {
    const seedStatus = pattern[hashKey(e.key) % pattern.length]
    const seed = seedInfo(e, seedStatus, closedSeq)
    if (seedStatus === '已关闭') closedSeq++
    const ov = state.authored.overrides[e.key] || {}
    e.status = ov.status || seed.status
    e.owner = ov.owner || seed.owner
    e.handledAt = ov.handledAt || seed.handledAt || ''
    e.conclusion = ov.conclusion || seed.conclusion || null
    e.notes = ov.notes || seed.notes || []
    e.attachments = ov.attachments || seed.attachments || []
    e.ruleVersion = ov.ruleVersion || seed.ruleVersion || e.ruleVersion
    e.handledBy = ov.handledBy || seed.handledBy || ''
  })

  /* 已关闭事件保留快照：规则调整后不再命中的历史事件仍然可见，按关闭时版本追溯 */
  Object.keys(state.authored.overrides).forEach((k) => {
    const ov = state.authored.overrides[k] || {}
    if (!ov.snapshot) return
    if (uniq.some((e) => e.key === k)) return
    uniq.push({
      ...ov.snapshot,
      status: ov.status || '已关闭',
      owner: ov.owner || ov.snapshot.owner,
      handledAt: ov.handledAt || '',
      handledBy: ov.handledBy || '',
      conclusion: ov.conclusion || null,
      notes: ov.notes || [],
      attachments: ov.attachments || [],
      ruleVersion: ov.ruleVersion || ov.snapshot.ruleVersion,
      detached: true
    })
  })
  uniq.sort((a, b) => {
    const d = toDate(b.lastAt) - toDate(a.lastAt)
    return d !== 0 ? d : a.key.localeCompare(b.key)
  })

  return { events: uniq, stats, rules }
}

function seedInfo(e, status, closedSeq) {
  const owner = ownerByOrg(e.userOrg)
  if (status === '待核查') {
    return { status, owner, handledAt: '', conclusion: null, notes: [], attachments: [], ruleVersion: e.ruleVersion }
  }
  if (status === '核查中') {
    return {
      status,
      owner,
      handledAt: '',
      conclusion: null,
      ruleVersion: e.ruleVersion,
      attachments: [],
      notes: [{
        at: addDays(e.lastAt, 1) + ' 10:15:00',
        by: owner,
        text: '已联系领用班组核对作业量与核销凭证，补充说明后登记结论。'
      }]
    }
  }
  const types = ['合理领用', '数据错误', '确认异常']
  const t = types[closedSeq % types.length]
  const opinionMap = {
    '合理领用': '核对作业任务与班组用量，领用数量与现场实际消耗一致，属合理领用。',
    '数据错误': '申请行与出库流水字段对应错误，已按实际批次更正，不构成异常。',
    '确认异常': '同一物资短期内重复领用且用途说明重复，确认存在重复申报，按渠道办理并记录去向。'
  }
  const conclusion = {
    type: t,
    opinion: opinionMap[t],
    channel: t === '确认异常' ? '补办审批' : '',
    destination: t === '确认异常' ? '转物资部门补办领用审批并核减后续申请额度' : '',
    by: owner,
    at: addDays(e.lastAt, 2) + ' 16:20:00'
  }
  return {
    status,
    owner,
    handledAt: conclusion.at,
    conclusion,
    ruleVersion: e.ruleVersion,
    attachments: [],
    notes: []
  }
}

/* ------------------------------------------------------------ 对外查询 */

/** 全部事件（已叠加本机核查动作） */
export function eventRows() {
  return buildEvents().events
}

export function ruleStats() {
  const b = buildEvents()
  return b.stats
}

export function counts(scope) {
  const rows = eventRows().filter((e) => inScope(e, scope))
  return {
    total: rows.length,
    pending: rows.filter((e) => e.status === '待核查').length,
    doing: rows.filter((e) => e.status === '核查中').length,
    closed: rows.filter((e) => e.status === '已关闭').length
  }
}

export function inScope(e, scope) {
  if (scope !== 'mine') return true
  const u = currentUser()
  return e.owner === u.name || e.user === u.name
}

export function filterRows(f, scope) {
  return eventRows().filter((e) => {
    if (!inScope(e, scope)) return false
    if (f.warehouse && e.warehouse !== f.warehouse) return false
    if (f.org && e.userOrg !== f.org) return false
    if (f.materialCode && e.materialCode !== f.materialCode) return false
    if (f.ruleId && e.ruleId !== f.ruleId) return false
    if (f.level && e.level !== f.level) return false
    if (f.status && e.status !== f.status) return false
    if (f.start && e.lastAt < f.start) return false
    if (f.end && e.firstAt > f.end) return false
    if (f.kw) {
      const hay = [e.eventNo, e.materialName, e.materialCode, e.user, e.userOrg, e.reqNos.join(' ')].join(' ')
      if (hay.indexOf(f.kw) < 0) return false
    }
    return true
  })
}

export function optionOf(list, value, label) {
  const m = {}
  list.forEach((x) => { m[x[value]] = x[label] })
  return m
}

/** 事件详情：证据 + 时间线 + 关联单据 + 处理记录 */
export function detailOf(key) {
  const all = buildEvents()
  const e = all.events.find((x) => x.key === key)
  if (!e) return null
  const byNo = reqMap()
  const reqs = e.reqNos.map((no) => byNo[no]).filter(Boolean)
  const timeline = []
  reqs.forEach((r) => {
    timeline.push({
      at: r.applyDate + ' 09:20:00',
      date: r.applyDate,
      kind: '申请',
      title: r.reqNo + ' 提交领用申请',
      who: r.requisitioner + (r.realUser ? '（领用 ' + r.realUser + '）' : ''),
      text: '申请 ' + r.totalQty + '，用途：' + (r.useDesc || '—'),
      no: r.reqNo,
      status: r.status
    })
    state.audits.filter((a) => a.reqNo === r.reqNo).forEach((a) => {
      timeline.push({
        at: a.auditAt,
        date: String(a.auditAt).slice(0, 10),
        kind: '审批',
        title: a.nodeName,
        who: a.auditor,
        text: a.auditResult + '：' + (a.auditOpinion || '—') + '（' + (a.beforeQty != null ? a.beforeQty + ' → ' + a.afterQty : '—') + '）',
        no: r.reqNo,
        status: a.auditResult
      })
    })
    state.outbounds.filter((o) => o.reqNo === r.reqNo).forEach((o) => {
      timeline.push({
        at: o.issuedAt,
        date: String(o.issuedAt).slice(0, 10),
        kind: '出库',
        title: o.outboundNo,
        who: o.operator,
        text: o.warehouse + ' · 实发 ' + o.totalQty + ' · ' + o.status,
        no: o.outboundNo,
        status: o.status
      })
    })
  })
  if (e.emergency) {
    timeline.push({
      at: e.lastAt + ' 08:30:00',
      date: e.lastAt,
      kind: '应急依据',
      title: e.attachments.length ? '应急作业依据已登记' : '应急作业依据待补录',
      who: e.attachments.length ? e.attachments[e.attachments.length - 1].by : e.user,
      text: e.attachments.length
        ? e.attachments.map((a) => a.name + (a.confirmed ? '（已确认）' : '（待核查人确认）')).join('；')
        : '应急标识为「是」，上传作业依据后由核查人确认',
      no: '—',
      status: e.attachments.length ? '已登记' : '待补录'
    })
  }
  timeline.sort((a, b) => String(a.at).localeCompare(String(b.at)))
  let prev = ''
  timeline.forEach((t) => {
    t.flags = []
    if (prev) {
      const a = toDate(prev)
      const b = toDate(t.date)
      const week = (d) => {
        const wd = (d.getDay() + 6) % 7
        const s = new Date(d)
        s.setDate(s.getDate() - wd)
        return s.getFullYear() + '-' + pad(s.getMonth() + 1) + '-' + pad(s.getDate())
      }
      if (week(a) !== week(b) && diffDays(prev, t.date) <= 7) t.flags.push('跨周')
      if (String(prev).slice(0, 7) !== String(t.date).slice(0, 7)) t.flags.push('跨月')
    }
    prev = t.date
  })
  const audits = state.audits.filter((a) => e.reqNos.indexOf(a.reqNo) >= 0)
  const outbounds = state.outbounds.filter((o) => e.reqNos.indexOf(o.reqNo) >= 0)
  return {
    event: e,
    rule: all.rules.find((r) => r.id === e.ruleId),
    reqs,
    timeline,
    audits,
    outbounds,
    evidence: {
      actual: e.actual,
      compare: e.compare,
      windowStart: e.windowStart,
      windowEnd: e.windowEnd,
      sampleCount: e.sampleCount,
      useDesc: e.useDesc,
      useType: e.useType,
      planTaskNo: e.planTaskNo,
      emergency: e.emergency
    },
    relatedCount: { reqs: reqs.length, audits: audits.length, outbounds: outbounds.length }
  }
}

/* ------------------------------------------------------------ 核查动作 */

export function startInspect(key) {
  if (!permissions().inspect) return { ok: false, msg: '当前账号没有核查权限' }
  const e = eventRows().find((x) => x.key === key)
  if (!e) return { ok: false, msg: '事件不存在' }
  if (e.status === '已关闭') return { ok: false, msg: '事件已关闭，不能再开始核查' }
  const prev = state.authored.overrides[key] || {}
  const u = currentUser()
  state.authored.overrides[key] = {
    ...prev,
    status: '核查中',
    owner: prev.owner || e.owner || u.name,
    notes: (prev.notes || e.notes || []).concat([{ at: nowStamp(), by: u.name, text: '开始核查，已锁定事件与关联单据。' }])
  }
  writeStore()
  return { ok: true }
}

export function addNote(key, text) {
  if (!permissions().inspect) return { ok: false, msg: '当前账号没有核查权限' }
  const t = String(text || '').trim()
  if (!t) return { ok: false, msg: '请填写补充说明' }
  const e = eventRows().find((x) => x.key === key)
  if (!e) return { ok: false, msg: '事件不存在' }
  const prev = state.authored.overrides[key] || {}
  state.authored.overrides[key] = {
    ...prev,
    status: e.status === '待核查' ? '核查中' : e.status,
    notes: (prev.notes || e.notes || []).concat([{ at: nowStamp(), by: currentUser().name, text: t }])
  }
  writeStore()
  return { ok: true }
}

export function addAttachment(key, payload) {
  if (!permissions().inspect) return { ok: false, msg: '当前账号没有核查权限' }
  const name = String((payload && payload.name) || '').trim()
  if (!name) return { ok: false, msg: '请填写作业依据名称' }
  const e = eventRows().find((x) => x.key === key)
  if (!e) return { ok: false, msg: '事件不存在' }
  const prev = state.authored.overrides[key] || {}
  state.authored.overrides[key] = {
    ...prev,
    attachments: (prev.attachments || e.attachments || []).concat([{
      name,
      desc: String((payload && payload.desc) || '').trim(),
      by: currentUser().name,
      at: nowStamp(),
      confirmed: false,
      confirmedBy: '',
      confirmedAt: ''
    }])
  }
  writeStore()
  return { ok: true }
}

export function confirmAttachment(key, index) {
  if (!permissions().inspect) return { ok: false, msg: '当前账号没有核查权限' }
  const e = eventRows().find((x) => x.key === key)
  if (!e) return { ok: false, msg: '事件不存在' }
  if (e.status === '已关闭') return { ok: false, msg: '事件已关闭，依据只读' }
  const prev = state.authored.overrides[key] || {}
  const list = (prev.attachments || e.attachments || []).map((a, i) => i === index
    ? { ...a, confirmed: true, confirmedBy: currentUser().name, confirmedAt: nowStamp() }
    : a)
  const status = prev.status || e.status
  state.authored.overrides[key] = {
    ...prev,
    status: status === '待核查' ? '核查中' : status,
    attachments: list
  }
  writeStore()
  return { ok: true }
}

export function closeEvent(key, form) {
  if (!permissions().inspect) return { ok: false, msg: '当前账号没有核查权限' }
  const e = eventRows().find((x) => x.key === key)
  if (!e) return { ok: false, msg: '事件不存在' }
  if (e.status === '已关闭') return { ok: false, msg: '事件已关闭' }
  const type = String((form && form.type) || '')
  if (CONCLUSION_TYPES.indexOf(type) < 0) return { ok: false, msg: '请选择结论类型' }
  const opinion = String((form && form.opinion) || '').trim()
  if (!opinion) return { ok: false, msg: '请填写处理意见' }
  if (type === '确认异常') {
    if (CHANNELS.indexOf(String(form.channel || '')) < 0) return { ok: false, msg: '确认异常需选择处置渠道' }
    if (!String(form.destination || '').trim()) return { ok: false, msg: '确认异常需填写去向说明' }
  }
  const owner = String((form && form.owner) || e.owner || '').trim()
  if (!owner) return { ok: false, msg: '请指定责任人' }
  const prev = state.authored.overrides[key] || {}
  const at = nowStamp()
  state.authored.overrides[key] = {
    ...prev,
    status: '已关闭',
    owner,
    handledAt: at,
    handledBy: currentUser().name,
    ruleVersion: e.ruleVersion,
    snapshot: { ...e },
    conclusion: {
      type,
      opinion,
      channel: String(form.channel || ''),
      destination: String(form.destination || '').trim(),
      by: currentUser().name,
      at
    },
    notes: (prev.notes || e.notes || []).concat([{ at, by: currentUser().name, text: '登记结论：' + type }])
  }
  writeStore()
  return { ok: true, at }
}

/* ------------------------------------------------------------ 规则预览与发布 */

/** 按草稿阈值预览命中；发布前先看历史样本 */
export function previewRule(id, draftParams) {
  const b = buildEvents(id, draftParams)
  const rule = b.rules.find((r) => r.id === id)
  const hits = b.events.filter((e) => e.ruleId === id)
  const stats = b.stats[id] || { samples: 0, insufficient: 0 }
  return {
    rule,
    hits,
    samples: stats.samples,
    insufficient: stats.insufficient,
    hitCount: hits.length
  }
}

export function publishRule(id, draft) {
  if (!permissions().rule) return { ok: false, msg: '当前账号没有规则发布权限' }
  const cur = ruleOf(id)
  if (!cur) return { ok: false, msg: '规则不存在' }
  const params = { ...cur.params, ...((draft && draft.params) || {}) }
  const valid = validateParams(id, params)
  if (!valid.ok) return valid
  const version = bumpVersion(cur.version)
  const at = nowStamp()
  const by = currentUser().name
  /* 发布前先把已关闭事件固化为快照：规则调整后即使不再命中，历史仍可追溯 */
  buildEvents().events.filter((e) => e.status === '已关闭').forEach((e) => {
    const p = state.authored.overrides[e.key] || {}
    state.authored.overrides[e.key] = { ...p, snapshot: p.snapshot || { ...e } }
  })
  const prev = state.authored.rules[id] || {}
  state.authored.rules[id] = {
    ...prev,
    params,
    version,
    enabled: cur.enabled,
    effectiveFrom: (draft && draft.effectiveFrom) || cur.effectiveFrom,
    exception: (draft && draft.exception) || cur.exception,
    publishedAt: at,
    publishedBy: by,
    history: (prev.history || []).concat([{
      version,
      at,
      by,
      summary: describeParams(id, params)
    }])
  }
  writeStore()
  return { ok: true, version, at }
}

function validateParams(id, p) {
  if (id === 'R01') {
    if (!(num(p.minQty) > 0)) return { ok: false, msg: '最小申请量需大于 0' }
    if (!(num(p.factor) >= 1)) return { ok: false, msg: '中位数倍数需不小于 1' }
    if (!(num(p.windowDays) >= 7)) return { ok: false, msg: '比较窗口至少 7 天' }
  }
  if (id === 'R02') {
    if (!(num(p.minQty) > 0)) return { ok: false, msg: '最小申请量需大于 0' }
    if (!(num(p.sharePct) > 0 && num(p.sharePct) <= 100)) return { ok: false, msg: '占比阈值需在 1~100 之间' }
  }
  if (id === 'R03') {
    if (!(num(p.days) >= 1)) return { ok: false, msg: '窗口天数至少 1 天' }
    if (!(num(p.times) >= 2)) return { ok: false, msg: '重复次数至少 2 次' }
  }
  return { ok: true }
}

export function describeParams(id, p) {
  if (id === 'R01') return '单次 ≥ ' + p.minQty + '，且 ≥ 中位 × ' + p.factor + '，窗口 ' + p.windowDays + ' 天'
  if (id === 'R02') return '单次 ≥ ' + p.minQty + '，且占同物资 ≥ ' + p.sharePct + '%，窗口 ' + p.windowDays + ' 天'
  if (id === 'R03') return '同人同物 ' + p.days + ' 天内 ≥ ' + p.times + ' 次'
  if (id === 'R04') return '应急标识为是且无计划任务号'
  return ''
}

export function ruleSampleText(id, stats) {
  if (id === 'R01') return '可比物资 ' + (stats.R01 ? stats.R01.samples : 0) + ' 行 · 基准不足 ' + (stats.R01 ? stats.R01.insufficient : 0) + ' 种'
  if (id === 'R02') return '同物资申请 ' + (stats.R02 ? stats.R02.samples : 0) + ' 行'
  if (id === 'R03') return '领用人×物资 ' + (stats.R03 ? stats.R03.samples : 0) + ' 行'
  if (id === 'R04') return '应急领用 ' + (stats.R04 ? stats.R04.samples : 0) + ' 单'
  return ''
}
