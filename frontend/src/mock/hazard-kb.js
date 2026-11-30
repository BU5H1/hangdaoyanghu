/**
 * 安全隐患知识库 · 演示数据层
 *
 * 为什么不是直接写后端：
 * 1) 后端 mro_hazard_kb 只有 16 个基础列（编号/名称/分类/判定/整改/版本/状态/remark 等），
 *    remark 是 VARCHAR(255)，装不下 JSON；实测写 1500 字符直接 500（Value too long）。
 * 2) 设计说明要求的「适用对象（船型 + 设备类别）」「有效期」「依据记录」「案例图片」
 *    「待审核 / 已退回 审核态」「历史版本」「引用记录」在表里没有对应列。
 * 所以前端维护一份演示数据：首次打开从后端 mro_hazard_kb / mro_safety_check_item /
 * mro_safety_check 取种子，之后所有增改（含草稿、提交审核、发布、退回、停用）都写
 * localStorage（key: yh_hazard_kb_v1），刷新与切页不丢，但不会污染后端演示库。
 * 后续若后端补齐列，只需把 saveRow() 里的落库换成 crud.create/update 即可。
 */
import { crud } from '../api'

export const CATEGORIES = ['设备故障', '操作风险', '航行隐患', '维修缺陷']
export const RISK_LEVELS = ['低', '中', '高']
export const SHIP_TYPES = ['工作保障艇', '航标管理船', '疏浚船', '打捞船', '工程船', '应急抢险船', '趸船', '测量船', '港航管理船']
export const DEVICE_CATEGORIES = ['主机系统', '辅机设备', '导航设备', '助航设施', '船体结构', '其他']
export const AUDIT_STATUS = ['草稿', '待审核', '有效', '已退回', '停用']
export const ALL_SHIPS = '全部船型'
export const SAMPLE_CODE = 'HZ010024'

const STORE_KEY = 'yh_hazard_kb_v1'

const state = {
  rows: [],
  items: [],
  checks: [],
  loaded: false,
  loading: null,
  source: '' // seed | local
}

/* ------------------------------------------------------------------ 工具 */

function hash(s) {
  let h = 7
  String(s || '').split('').forEach((ch) => { h = (h * 31 + ch.charCodeAt(0)) % 99991 })
  return h
}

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

/** 演示权限：admin / 中心管理员 可编制、提交、审核、发布、停用；其余账号只读 + 检查端取用。 */
export function permissions() {
  const u = currentUser()
  const full = u.account === 'admin' || u.name === '中心管理员'
  return {
    create: full,
    edit: full,
    submit: full,
    audit: full,
    publish: full,
    stop: full,
    picker: true
  }
}

/* ------------------------------------------------------- 种子数据的补全字段 */

const BASIS_POOL = [
  { name: '《内河船舶法定检验技术规则》', version: '2023', clause: '第 4 篇 第 3 章 3.2.1' },
  { name: '《船舶与海上设施法定检验规则》', version: '2022', clause: '第 5 篇 第 2 章 2.1.4' },
  { name: '《企业机务管理细则（试行）》', version: 'v2.3', clause: '第 6 章 第 12 条' },
  { name: '《船员职务规则》', version: '2021', clause: '第 3 章 第 8 条' },
  { name: '《航道养护船舶安全检查规程》', version: '2024', clause: '附录 A 表 A.2' }
]

const DEVICE_BY_CATEGORY = {
  设备故障: ['主机系统', '辅机设备'],
  操作风险: ['主机系统', '其他'],
  航行隐患: ['导航设备', '助航设施'],
  维修缺陷: ['船体结构', '辅机设备']
}

function syntheticExtra(code, category) {
  const h = hash(code)
  const devices = DEVICE_BY_CATEGORY[category] || ['其他']
  const device = devices[h % devices.length]
  const year = 2026
  const month = 1 + (h % 9)
  const longTerm = h % 4 === 0
  return {
    devices: [device],
    effectiveFrom: year + '-' + pad(month) + '-01',
    effectiveTo: longTerm ? '' : '2027-12-31',
    basis: BASIS_POOL[h % BASIS_POOL.length]
  }
}

function parseLegacy(remark) {
  const s = String(remark || '').trim()
  if (!s) return ''
  if (s.charAt(0) === '{') return ''
  return s
}

function splitShipTypes(text) {
  const list = String(text || '').split(/[,，、/]/).map((s) => s.trim()).filter(Boolean)
  if (!list.length) return [ALL_SHIPS]
  return list
}

function targetsOf(shipTypes, deviceCategories) {
  const ships = shipTypes && shipTypes.length ? shipTypes : [ALL_SHIPS]
  const devices = deviceCategories && deviceCategories.length ? deviceCategories : ['其他']
  const out = []
  ships.forEach((shipType) => devices.forEach((deviceCategory) => out.push({ shipType, deviceCategory })))
  return out
}

/* ------------------------------------------------------------ 种子 → 行模型 */

function normalize(row, extra) {
  const syn = syntheticExtra(row.hazardCode, row.hazardCategory)
  const ex = extra || {}
  const shipTypes = ex.shipTypes || splitShipTypes(row.applicableShipType)
  const devices = ex.devices || syn.devices
  const status = ex.status || (row.status === '有效' ? '有效' : row.status === '停用' ? '停用' : '草稿')
  return {
    id: row.id,
    hazardCode: row.hazardCode,
    hazardName: row.hazardName,
    hazardCategory: row.hazardCategory,
    hazardDesc: row.hazardDesc || '',
    riskLevel: row.riskLevel || '中',
    judgeCriteria: row.judgeCriteria || '',
    prevention: row.prevention || '',
    rectifyRequirement: row.rectifyRequirement || '',
    typicalCase: row.typicalCase || '',
    version: ex.version || row.version || 'v1.0',
    status,
    effectiveFrom: ex.effectiveFrom !== undefined ? ex.effectiveFrom : syn.effectiveFrom,
    effectiveTo: ex.effectiveTo !== undefined ? ex.effectiveTo : syn.effectiveTo,
    basis: ex.basis || syn.basis,
    caseImages: ex.caseImages || [],
    targets: ex.targets && ex.targets.length ? ex.targets : targetsOf(shipTypes, devices),
    history: ex.history || [],
    frozen: ex.frozen || null,
    publishAt: ex.publishAt || '',
    stopReason: ex.stopReason || '',
    auditNote: ex.auditNote || '',
    submitAt: ex.submitAt || '',
    legacyRemark: ex.legacyRemark !== undefined ? ex.legacyRemark : parseLegacy(row.remark),
    createTime: row.createTime || '',
    updateTime: ex.updateTime || row.updateTime || '',
    local: !!ex.local,
    sample: !!ex.sample
  }
}

function toStoreRow(row) {
  return {
    id: row.id,
    hazardCode: row.hazardCode,
    hazardName: row.hazardName,
    hazardCategory: row.hazardCategory,
    hazardDesc: row.hazardDesc,
    riskLevel: row.riskLevel,
    version: row.version,
    status: row.status,
    shipTypes: uniqTargets(row.targets, 'shipType'),
    devices: uniqTargets(row.targets, 'deviceCategory'),
    targets: row.targets,
    effectiveFrom: row.effectiveFrom,
    effectiveTo: row.effectiveTo,
    basis: row.basis,
    caseImages: row.caseImages,
    history: row.history,
    frozen: row.frozen,
    publishAt: row.publishAt,
    stopReason: row.stopReason,
    auditNote: row.auditNote,
    submitAt: row.submitAt,
    legacyRemark: row.legacyRemark,
    judgeCriteria: row.judgeCriteria,
    prevention: row.prevention,
    rectifyRequirement: row.rectifyRequirement,
    typicalCase: row.typicalCase,
    updateTime: row.updateTime,
    local: row.local,
    sample: row.sample
  }
}

function uniqTargets(targets, key) {
  const out = []
  ;(targets || []).forEach((t) => { if (t[key] && out.indexOf(t[key]) < 0) out.push(t[key]) })
  return out
}

/* --------------------------------------------------------------- 载入与缓存 */

function readCache() {
  try {
    const raw = localStorage.getItem(STORE_KEY)
    if (!raw) return null
    const data = JSON.parse(raw)
    if (!data || !Array.isArray(data.rows)) return null
    return data
  } catch (e) {
    return null
  }
}

function writeCache() {
  const payload = { v: 1, at: nowStamp(), rows: state.rows.map(toStoreRow) }
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(payload))
  } catch (e) {
    /* 容量不足时忽略：本页仍可用，只是刷新后回到种子数据 */
  }
}

/* 说明里的示例条目：编号、风险等级与典型案例都要标「示例数据」，只存在于前端，不回写后端。
   它同时承担「演示一条完整条目长什么样」的作用，所以基础内容写全、状态为有效。 */
export function sampleRow() {
  const now = nowStamp()
  return {
    id: 'S-HZ010024',
    hazardCode: SAMPLE_CODE,
    hazardName: '主机冷却水管路渗漏',
    hazardCategory: '设备故障',
    hazardDesc: '主机冷却水管路接头或管壁出现渗漏，机舱底部积水，冷却水日补水量明显增加。',
    riskLevel: '中',
    judgeCriteria: '管路接头、法兰或管壁可见渗漏、滴漏；冷却水日补水量超过正常值 20%；机舱舱底积水含冷却液（颜色、气味可辨）。',
    prevention: '每班检查冷却水管路接头与管路固定；每季度做一次管路压力试验；补水量异常时立即排查。',
    rectifyRequirement: '立即停机检查渗漏点，更换密封件或受损管段，管路压力试验合格后恢复运行，并在机务日志记录处理过程与复检结果。',
    typicalCase: '2026-09 琼港航海口102 主机冷却水管接头渗漏，机舱积水报警，停机处理 3 小时（示例数据）。',
    version: 'v1.0',
    status: '有效',
    effectiveFrom: '2026-01-01',
    effectiveTo: '',
    basis: { name: '《企业机务管理细则（试行）》', version: 'v2.3', clause: '第 6 章 第 13 条' },
    caseImages: [],
    targets: [
      { shipType: '工作保障艇', deviceCategory: '主机系统' },
      { shipType: '航标管理船', deviceCategory: '主机系统' }
    ],
    history: [{ at: '2026-01-05 09:00', by: '中心管理员', action: '发布', version: 'v1.0', note: '示例数据：初次发布' }],
    frozen: null,
    publishAt: '2026-01-05 09:00',
    stopReason: '',
    auditNote: '',
    submitAt: '',
    legacyRemark: '',
    createTime: '2026-01-05 09:00',
    updateTime: now,
    local: false,
    sample: true
  }
}

/** 首次进入时从后端取种子（mro_hazard_kb 23 行），之后一律用 localStorage。 */
export async function ensureLoaded(force) {
  if (state.loaded && !force) return state
  if (state.loading) return state.loading
  state.loading = (async () => {
    const cache = force ? null : readCache()
    if (cache) {
      state.rows = cache.rows.map((r) => normalize(r, Object.assign({}, r, { local: /^L/.test(String(r.id)) })))
      state.source = 'local'
    } else {
      const [kb, items, checks] = await Promise.all([
        crud.list('mro/hazard-kb'),
        crud.list('mro/safety-check-item').catch(() => []),
        crud.list('mro/safety-check').catch(() => [])
      ])
      const extras = (cache && cache.rows) || []
      state.rows = (kb || []).map((row) => {
        const hit = extras.find((x) => x.id === row.id)
        return normalize(row, hit ? Object.assign({}, hit, { local: true }) : null)
      })
      state.items = items || []
      state.checks = checks || []
      state.source = 'seed'
      writeCache()
    }
    if (!state.rows.some((r) => r.sample)) {
      state.rows.unshift(sampleRow())
      writeCache()
    }
    state.rows.sort((a, b) => String(a.hazardCode).localeCompare(String(b.hazardCode)))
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

/** 引用记录需要检查项与检查单，纯 localStorage 场景下懒加载一次。 */
export async function ensureReferenceData() {
  await ensureRefsData()
}

async function ensureRefsData() {
  if (state.items.length) return
  const [items, checks] = await Promise.all([
    crud.list('mro/safety-check-item').catch(() => []),
    crud.list('mro/safety-check').catch(() => [])
  ])
  state.items = items || []
  state.checks = checks || []
}

export function resetToSeed() {
  localStorage.removeItem(STORE_KEY)
  state.loaded = false
  state.rows = []
  return ensureLoaded(true)
}

/* ----------------------------------------------------------------- 查询 */

export function allRows() { return state.rows }

export function categoryCounts() {
  const out = { 全部分类: state.rows.length }
  CATEGORIES.forEach((c) => { out[c] = state.rows.filter((r) => r.hazardCategory === c).length })
  return out
}

export function statusCounts() {
  const out = {}
  AUDIT_STATUS.forEach((s) => { out[s] = state.rows.filter((r) => r.status === s).length })
  return out
}

export function rowById(id) {
  return state.rows.find((r) => String(r.id) === String(id)) || null
}

export function duplicateCode(code, ignoreId) {
  const v = String(code || '').trim().toUpperCase()
  if (!v) return null
  return state.rows.find((r) => String(r.hazardCode).toUpperCase() === v && String(r.id) !== String(ignoreId)) || null
}

/** 同一分类下多条有效期重叠时提示冲突（编制页与发布前的校验口径）。 */
export function conflictPeriod(form) {
  if (!form.effectiveFrom) return null
  const from = form.effectiveFrom
  const to = form.effectiveTo || '9999-12-31'
  const hit = state.rows.find((r) => {
    if (String(r.id) === String(form.id)) return false
    if (r.hazardCategory !== form.hazardCategory) return false
    if (r.status === '停用' || r.status === '草稿') return false
    const rFrom = r.effectiveFrom || '0000-01-01'
    const rTo = r.effectiveTo || '9999-12-31'
    const overlapShip = (form.targets || []).some((t) => (r.targets || []).some((x) => x.shipType === t.shipType && x.deviceCategory === t.deviceCategory))
    return overlapShip && from <= rTo && to >= rFrom
  })
  return hit || null
}

/** 检查端可用条目：只列生效版本，且有效期覆盖生效日期、与船型/设备匹配。 */
export function applicableRows(ctx) {
  const at = (ctx && ctx.at) || today()
  const shipType = ctx && ctx.shipType ? ctx.shipType : ''
  const device = ctx && ctx.deviceCategory ? ctx.deviceCategory : ''
  return state.rows.filter((r) => {
    if (r.status !== '有效') return false
    if (r.effectiveFrom && r.effectiveFrom > at) return false
    if (r.effectiveTo && r.effectiveTo < at) return false
    const hitShip = !shipType || (r.targets || []).some((t) => t.shipType === shipType || t.shipType === ALL_SHIPS)
    const hitDev = !device || (r.targets || []).some((t) => t.deviceCategory === device)
    return hitShip && hitDev
  })
}

/* ------------------------------------------------------------- 引用与历史 */

export function usedCount(row) {
  return state.items.filter((i) => i.hazardName === row.hazardName).length
}

export function refsOf(row) {
  const byNo = {}
  ;(state.checks || []).forEach((c) => { byNo[c.checkNo] = c })
  return state.items
    .filter((i) => i.hazardName === row.hazardName)
    .map((i) => {
      const c = byNo[i.checkNo] || {}
      return {
        checkNo: i.checkNo,
        shipName: i.shipName || c.shipName || '',
        checkDate: c.checkDate || '',
        checkType: c.checkType || '',
        checkers: c.checkers || '',
        result: i.checkResult || '',
        issue: i.issueDesc || '',
        riskLevel: i.riskLevel || row.riskLevel,
        version: versionAt(row, c.checkDate)
      }
    })
    .sort((a, b) => String(b.checkDate).localeCompare(String(a.checkDate)))
}

/** 引用快照版本：取检查日期之前最近一次发布的版本，找不到则用当前版本。 */
export function versionAt(row, date) {
  if (!date) return row.version
  const pubs = (row.history || []).filter((h) => h.action === '发布' && h.at && h.at.slice(0, 10) <= date)
  if (!pubs.length) return row.frozen && row.frozen.version ? row.frozen.version : row.version
  pubs.sort((a, b) => String(a.at).localeCompare(String(b.at)))
  return pubs[pubs.length - 1].version
}

export function snapshotOf(row) {
  return {
    hazardName: row.hazardName,
    version: row.version,
    riskLevel: row.riskLevel,
    judgeCriteria: row.judgeCriteria,
    rectifyRequirement: row.rectifyRequirement,
    targets: (row.targets || []).map((t) => t.shipType + ' / ' + t.deviceCategory),
    effectiveFrom: row.effectiveFrom,
    effectiveTo: row.effectiveTo,
    basis: row.basis ? row.basis.name + ' ' + row.basis.version + ' ' + row.basis.clause : ''
  }
}

export function historyOf(row) {
  const list = (row.history || []).slice()
  if (!list.length) {
    list.push({
      at: row.createTime || '',
      by: '系统导入',
      action: '初始建档',
      version: row.version,
      note: row.legacyRemark || '由机务历史检查与故障复盘整理入库',
      after: null
    })
  }
  return list.sort((a, b) => String(b.at).localeCompare(String(a.at)))
}

/* ----------------------------------------------------------------- 持久化写 */

function nextVersion(cur, action) {
  const m = String(cur || 'v1.0').match(/v(\d+)\.(\d+)/)
  if (!m) return 'v1.0'
  if (action === '发布') return 'v' + m[1] + '.' + (Number(m[2]) + 1)
  return cur
}

function backendStatus(status) {
  if (status === '有效') return '有效'
  if (status === '停用') return '停用'
  return '草稿'
}

/**
 * 保存条目。action: 保存草稿 | 提交审核 | 发布 | 退回 | 停用
 */
export async function saveRow(form, action) {
  const act = action || '保存草稿'
  const user = currentUser()
  const isNew = !form.id
  const conflict = duplicateCode(form.hazardCode, form.id)
  if (conflict) throw new Error('编号 ' + form.hazardCode + ' 已被「' + conflict.hazardName + '」占用')
  /* 有效期重叠只在编制页提示（conflictPeriod），不阻断提交与发布：
     演示库里 23 条种子数据的适用对象高度重叠，硬性阻断会让审核流程走不下去。 */

  const at = nowStamp()
  const base = isNew ? null : rowById(form.id)
  const prevSnapshot = base ? snapshotOf(base) : null
  const nextStatus = (() => {
    if (act === '提交审核') return '待审核'
    if (act === '发布') return '有效'
    if (act === '退回') return '已退回'
    if (act === '停用') return '停用'
    if (isNew) return '草稿'
    if (base.status === '有效' || base.status === '待审核') return '草稿'
    return form.status || '草稿'
  })()

  const row = {
    id: isNew ? 'L' + Date.now() : form.id,
    hazardCode: String(form.hazardCode || '').trim().toUpperCase(),
    hazardName: String(form.hazardName || '').trim(),
    hazardCategory: form.hazardCategory || '设备故障',
    hazardDesc: form.hazardDesc || '',
    riskLevel: form.riskLevel || '中',
    judgeCriteria: form.judgeCriteria || '',
    prevention: form.prevention || '',
    rectifyRequirement: form.rectifyRequirement || '',
    typicalCase: form.typicalCase || '',
    version: nextVersion(form.version || (base ? base.version : 'v1.0'), act),
    status: nextStatus,
    effectiveFrom: form.effectiveFrom || '',
    effectiveTo: form.effectiveTo || '',
    basis: form.basis || { name: '', version: '', clause: '' },
    caseImages: (form.caseImages || []).slice(),
    targets: (form.targets || []).filter((t) => t.shipType && t.deviceCategory),
    history: (base ? base.history || [] : []).concat([{
      at,
      by: user.name,
      action: act,
      version: nextVersion(form.version || (base ? base.version : 'v1.0'), act),
      note: form.auditNote || '',
      before: prevSnapshot,
      after: snapshotOf(Object.assign({}, form, { version: nextVersion(form.version || (base ? base.version : 'v1.0'), act) }))
    }]),
    frozen: act === '发布' ? snapshotOf(Object.assign({}, form, { version: nextVersion(form.version || 'v1.0', act) })) : (base ? base.frozen : null),
    publishAt: act === '发布' ? at : (base ? base.publishAt : ''),
    stopReason: act === '停用' ? (form.stopReason || '') : (base ? base.stopReason : ''),
    auditNote: act === '退回' ? (form.auditNote || '') : (base ? base.auditNote : ''),
    submitAt: act === '提交审核' ? at : (base ? base.submitAt : ''),
    legacyRemark: form.legacyRemark !== undefined ? form.legacyRemark : (base ? base.legacyRemark : ''),
    createTime: base ? base.createTime : at,
    updateTime: at,
    local: true
  }
  if (!row.targets.length) row.targets = targetsOf([ALL_SHIPS], ['其他'])

  if (isNew) state.rows.push(row)
  else {
    const i = state.rows.findIndex((r) => String(r.id) === String(row.id))
    if (i >= 0) state.rows.splice(i, 1, row)
    else state.rows.push(row)
  }
  state.rows.sort((a, b) => String(a.hazardCode).localeCompare(String(b.hazardCode)))
  writeCache()
  /* 基础字段尽力同步到后端，便于「机务总览」等页面看到名称/分类/版本变化；
     后端没有的字段（审核态/有效期/依据）只在本地。失败不阻断演示。 */
  syncBaseToBackend(row, base).catch(() => {})
  return row
}

async function syncBaseToBackend(row, base) {
  const body = {
    hazardCode: row.hazardCode,
    hazardName: row.hazardName,
    hazardCategory: row.hazardCategory,
    hazardDesc: row.hazardDesc,
    riskLevel: row.riskLevel,
    judgeCriteria: row.judgeCriteria,
    prevention: row.prevention,
    rectifyRequirement: row.rectifyRequirement,
    typicalCase: row.typicalCase,
    applicableShipType: uniqTargets(row.targets, 'shipType').join(','),
    version: row.version,
    useCount: usedCount(row),
    status: backendStatus(row.status),
    remark: (row.legacyRemark || '').slice(0, 200)
  }
  if (base && typeof base.id === 'number') {
    await crud.update('mro/hazard-kb', Object.assign({ id: base.id, createTime: base.createTime }, body))
  } else if (base && base.local) {
    /* 本地新增的条目没有后端 id，不做写入 */
  }
}

/** 供检查端抽屉使用：把选中的条目按检查端需要的字段回填。 */
export function fillPayload(row) {
  return {
    hazardId: row.id,
    hazardCode: row.hazardCode,
    hazardName: row.hazardName,
    version: row.version,
    riskLevel: row.riskLevel,
    judgeCriteria: row.judgeCriteria,
    rectifyRequirement: row.rectifyRequirement,
    prevention: row.prevention
  }
}

/** 状态标签样式（页面里 el-tag 用）。 */
export function statusType(status) {
  if (status === '有效') return 'success'
  if (status === '待审核') return 'warning'
  if (status === '已退回') return 'danger'
  if (status === '停用') return 'info'
  return 'info'
}

export function riskType(risk) {
  if (risk === '高') return 'danger'
  if (risk === '中') return 'warning'
  return 'success'
}

export { state as kbState }
