<template>
  <div class="page-wrap lg-page">
    <el-breadcrumb separator="/" class="crumb">
      <el-breadcrumb-item>航道养护尺度动态管理</el-breadcrumb-item>
      <el-breadcrumb-item>船舶智能机务管理</el-breadcrumb-item>
      <el-breadcrumb-item><a @click="back">船舶安全检查台账</a></el-breadcrumb-item>
      <el-breadcrumb-item>检查详情</el-breadcrumb-item>
    </el-breadcrumb>

    <template v-if="check">
      <div class="panel head-panel">
        <div class="hp-top">
          <div class="hp-title">
            <span class="back" @click="back">‹ 返回台账</span>
            <h3>{{ check.checkNo }}</h3>
            <span class="st" :class="'st-' + statusClass(check.status)">{{ check.status }}</span>
            <span class="muted">{{ check.shipName }}<template v-if="check.vesselNo"> · {{ check.vesselNo }}</template></span>
          </div>
          <div class="hp-actions">
            <el-button v-if="check.status === '草稿' && perms.edit" size="small" @click="continueEdit">继续录入</el-button>
            <el-button v-if="check.status === '已闭环' && perms.edit" size="small" @click="doArchive">归档</el-button>
          </div>
        </div>

        <div class="hp-body">
          <div class="res">
            <div class="res-item wide"><span class="k">检查结果</span><b :title="conclusion">{{ conclusion }}</b></div>
            <div class="res-item"><span class="k">检查类型</span><b>{{ check.checkType }}</b></div>
            <div class="res-item"><span class="k">检查时间</span><b :title="check.checkTime">{{ check.checkTime }}</b></div>
            <div class="res-item"><span class="k">检查人员</span><b>{{ check.checkers }}</b></div>
            <div class="res-item"><span class="k">责任单位</span><b>{{ check.unitName || '—' }}</b></div>
            <div class="res-item wide"><span class="k">依据</span><b class="long" :title="check.basis">{{ check.basis || '—' }}</b></div>
            <div class="res-item"><span class="k">地点</span><b :title="check.place">{{ check.place || '—' }}</b></div>
            <div class="res-item"><span class="k">结案</span><b>{{ check.closeDate || (check.status === '已闭环' ? '全部隐患已销号' : '—') }}</b></div>
          </div>
          <div class="prog">
            <div class="prog-title">隐患进度</div>
            <div class="prog-bar">
              <div class="pb pb-fix" :style="{ width: pct(prog.fixing) }" :title="'待整改 ' + prog.fixing"></div>
              <div class="pb pb-recheck" :style="{ width: pct(prog.rechecking) }" :title="'待复查 ' + prog.rechecking"></div>
              <div class="pb pb-ok" :style="{ width: pct(prog.closed) }" :title="'已销号 ' + prog.closed"></div>
            </div>
            <div class="prog-legend">
              <span><i class="dot fix"></i>待整改 {{ prog.fixing }}</span>
              <span v-if="prog.overdue"><i class="dot bad"></i>逾期 {{ prog.overdue }}</span>
              <span><i class="dot recheck"></i>待复查 {{ prog.rechecking }}</span>
              <span><i class="dot ok"></i>已销号 {{ prog.closed }}</span>
              <span class="prog-total">共 {{ prog.total }} 项</span>
            </div>
          </div>
        </div>
      </div>

      <div class="panel">
        <el-tabs v-model="tab">
          <el-tab-pane label="检查项目" name="items">
            <el-table :data="itemsFlat" class="item-table" size="small">
              <el-table-column prop="category" label="类别" width="110" />
              <el-table-column prop="content" label="检查内容" min-width="220" show-overflow-tooltip />
              <el-table-column label="结果" width="92" align="center">
                <template #default="{ row }">
                  <span class="res-chip" :class="'r-' + resClass(row.result)">{{ row.result }}</span>
                </template>
              </el-table-column>
              <el-table-column label="说明" min-width="240">
                <template #default="{ row }">
                  <span v-if="row.note" class="cell-note">{{ row.note }}</span>
                  <span v-else class="muted">—</span>
                </template>
              </el-table-column>
              <el-table-column label="证据" width="110">
                <template #default="{ row }">
                  <span v-if="(row.evidence || []).length" class="muted">{{ row.evidence.length }} 个附件</span>
                  <span v-else class="muted">—</span>
                </template>
              </el-table-column>
              <el-table-column label="隐患" width="140">
                <template #default="{ row }">
                  <el-button v-if="row.hazardId" link type="primary" @click="jumpHazard(row.hazardId)">
                    {{ hazardNoOf(row.hazardId) }}
                  </el-button>
                  <span v-else class="muted">—</span>
                </template>
              </el-table-column>
            </el-table>
            <div v-if="!check.items.length" class="empty">该检查单没有检查项目。</div>
          </el-tab-pane>

          <el-tab-pane name="hazards">
            <template #label>隐患与整改<span class="tab-n">{{ check.hazards.length }}</span></template>
            <div v-if="!check.hazards.length" class="empty">本次检查未发现需要整改的隐患。</div>
            <div v-for="h in sortedHazards" :key="h.id" :id="'hz-' + h.id" class="hz-card" :class="{ focus: focusId === h.id }">
              <div class="hz-left">
                <div class="hz-head">
                  <span class="hz-no">{{ h.hazardNo }}</span>
                  <span class="lv" :class="'lv-' + h.level">{{ h.level }}风险</span>
                  <span class="st" :class="'hz-' + hazardClass(h.status)">{{ h.status }}</span>
                  <span v-if="isOverdue(h)" class="overdue">逾期 {{ overdueDays(h) }} 天</span>
                </div>
                <div class="hz-content">{{ h.content }}</div>
                <div class="hz-grid">
                  <div><span class="muted">部位</span>{{ h.part || '—' }}</div>
                  <div><span class="muted">责任人</span>{{ h.owner || '—' }}</div>
                  <div><span class="muted">整改期限</span>{{ h.dueDate || '—' }}</div>
                  <div><span class="muted">处置意见</span>{{ h.advice || '—' }}</div>
                </div>
                <div v-if="h.basis" class="hz-basis"><span class="muted">判定依据</span>{{ h.basis }}</div>
                <div v-if="(h.attachments || []).length" class="hz-files">
                  <span class="muted">附件</span>
                  <span v-for="(f, i) in h.attachments" :key="i" class="file-chip">{{ f.name }}</span>
                </div>
              </div>
              <div class="hz-right">
                <div class="tl">
                  <div v-for="(l, i) in h.logs" :key="i" class="tl-item">
                    <span class="tl-dot" :class="'d-' + logClass(l.action)"></span>
                    <div class="tl-body">
                      <div class="tl-head">
                        <b>{{ l.action }}</b>
                        <span class="muted">{{ l.by }} · {{ l.at }}</span>
                      </div>
                      <div v-if="l.text" class="tl-text">{{ l.text }}</div>
                      <div v-if="(l.evidence || []).length" class="tl-files">
                        <span v-for="(e, j) in l.evidence" :key="j" class="file-chip">{{ e.name }}</span>
                      </div>
                    </div>
                  </div>
                  <div v-if="!h.logs.length" class="tl-empty muted">尚未提交整改。</div>
                </div>
                <div class="hz-acts">
                  <el-button
                    v-if="canRectify(h)"
                    size="small"
                    type="primary"
                    plain
                    @click="openRectify(h)"
                  >提交整改</el-button>
                  <template v-if="h.status === '待复查' && perms.recheck">
                    <el-button size="small" type="success" plain @click="openRecheck(h, '通过并销号')">通过并销号</el-button>
                    <el-button size="small" type="danger" plain @click="openRecheck(h, '退回整改')">退回整改</el-button>
                  </template>
                  <span v-if="!canRectify(h) && h.status !== '待复查'" class="muted act-tip">
                    {{ h.status === '已销号' ? '已销号，整改与复查记录只读' : '等待责任人提交整改' }}
                  </span>
                </div>
              </div>
            </div>
          </el-tab-pane>

          <el-tab-pane label="处理记录" name="logs">
            <div class="all-logs">
              <div v-for="(l, i) in allLogs" :key="i" class="log-row">
                <span class="log-time">{{ l.at }}</span>
                <span class="log-hz">{{ l.hazardNo }}</span>
                <span class="log-act" :class="'a-' + logClass(l.action)">{{ l.action }}</span>
                <span class="log-by">{{ l.by }}</span>
                <span class="log-text">{{ l.text }}</span>
              </div>
              <div v-if="!allLogs.length" class="empty">暂无处理记录。</div>
            </div>
          </el-tab-pane>
        </el-tabs>
      </div>
    </template>
    <div v-else class="panel empty-panel">检查单不存在或已删除。<el-button link type="primary" @click="back">返回台账</el-button></div>

    <el-dialog v-model="rectifyOpen" title="提交整改" width="580px" append-to-body>
      <div class="dlg">
        <div class="dlg-hz">{{ current ? current.hazardNo + ' · ' + current.content : '' }}</div>
        <el-form label-width="84px" @submit.prevent>
          <el-form-item label="整改措施" required :error="rectErr.text">
            <el-input v-model="rect.text" type="textarea" :rows="3" placeholder="说明处理过程、更换部件、试验结果" />
          </el-form-item>
          <el-form-item label="完成时间" required :error="rectErr.doneAt">
            <el-date-picker v-model="rect.doneAt" type="datetime" value-format="YYYY-MM-DD HH:mm" format="YYYY-MM-DD HH:mm" style="width: 100%" />
          </el-form-item>
          <el-form-item label="整改证据">
            <label class="ev-add"><input type="file" multiple hidden @change="addRectFiles" />+ 上传照片或试验记录</label>
            <span v-for="(f, i) in rect.evidence" :key="i" class="file-chip">{{ f.name }}<i @click="rect.evidence.splice(i, 1)">×</i></span>
          </el-form-item>
        </el-form>
      </div>
      <template #footer>
        <el-button @click="rectifyOpen = false">取消</el-button>
        <el-button type="primary" :loading="busy" @click="submitRectify()">提交整改</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="recheckOpen" :title="recheckForm.result" width="560px" append-to-body>
      <div class="dlg">
        <div class="dlg-hz">{{ current ? current.hazardNo + ' · ' + current.content : '' }}</div>
        <div class="dlg-tip">
          {{ recheckForm.result === '通过并销号'
            ? '确认整改到位后销号，复查人「' + user.name + '」与时间将写入处理记录。'
            : '退回后隐患回到「整改退回」，需责任人修改后再次提交整改。' }}
        </div>
        <el-form label-width="84px" @submit.prevent>
          <el-form-item label="复查意见" :required="recheckForm.result === '退回整改'" :error="recheckErr">
            <el-input v-model="recheckForm.note" type="textarea" :rows="3" :placeholder="recheckForm.result === '退回整改' ? '说明退回原因与需补充的内容（必填）' : '复查结论（选填）'" />
          </el-form-item>
        </el-form>
      </div>
      <template #footer>
        <el-button @click="recheckOpen = false">取消</el-button>
        <el-button :type="recheckForm.result === '通过并销号' ? 'success' : 'danger'" :loading="busy" @click="submitRecheck()">
          {{ recheckForm.result }}
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  CATEGORY_ORDER, archiveCheck, checkById, currentUser, ensureLoaded,
  hazardStats, isBefore, permissions, recheck as recheckApi, submitRectify as submitRectifyApi, today
} from '../mock/safety-ledger'

const route = useRoute()
const router = useRouter()
const perms = permissions()
const user = currentUser()

const check = ref(null)
const tab = ref(route.query.tab === 'hazards' ? 'hazards' : 'items')
const focusId = ref(route.query.hazard || '')
const busy = ref(false)
const versionToken = ref('')

// 检查项目按类别顺序平铺成一张表（类别列 + 结果/说明/证据/隐患）
const itemsFlat = computed(() => {
  if (!check.value) return []
  const order = CATEGORY_ORDER || []
  return check.value.items.slice().sort((a, b) => {
    const ia = order.indexOf(a.category)
    const ib = order.indexOf(b.category)
    return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib)
  })
})

const prog = computed(() => hazardStats(check.value ? check.value.hazards : []))
const conclusion = computed(() => {
  const p = prog.value
  if (!p.total) return '未发现隐患'
  if (!p.open) return '全部隐患已销号'
  return '发现 ' + p.total + ' 项隐患，未闭环 ' + p.open + ' 项'
})

const sortedHazards = computed(() => {
  if (!check.value) return []
  const order = { 待整改: 0, 整改退回: 0, 待复查: 1, 已销号: 2 }
  return check.value.hazards.slice().sort((a, b) => (order[a.status] ?? 3) - (order[b.status] ?? 3))
})

const allLogs = computed(() => {
  if (!check.value) return []
  const out = []
  check.value.hazards.forEach((h) => {
    ;(h.logs || []).forEach((l) => out.push({ ...l, hazardNo: h.hazardNo }))
  })
  return out.sort((a, b) => String(b.at).localeCompare(String(a.at)))
})

function statusClass(s) {
  return { 草稿: 'draft', 整改中: 'fix', 复查中: 'recheck', 已闭环: 'ok', 已归档: 'arch' }[s] || 'draft'
}
function hazardClass(s) {
  return { 待整改: 'fix', 待复查: 'recheck', 整改退回: 'back', 已销号: 'ok' }[s] || 'fix'
}
function resClass(r) {
  return { 符合: 'ok', 不符合: 'bad', 不适用: 'na', 未检: 'none' }[r] || 'none'
}
function logClass(a) {
  if (a === '提交整改') return 'rect'
  if (a === '复查通过') return 'pass'
  if (a === '复查退回') return 'back'
  return 'other'
}
function pct(n) {
  const total = prog.value.total || 1
  return Math.round((n / total) * 100) + '%'
}
function hazardNoOf(id) {
  const h = (check.value.hazards || []).find((x) => x.id === id)
  return h ? h.hazardNo : '—'
}
function isOverdue(h) {
  return h.status !== '已销号' && isBefore(h.dueDate, today())
}
function overdueDays(h) {
  if (!h.dueDate) return 0
  const d1 = new Date(String(h.dueDate).replace(/-/g, '/') + ' 00:00:00')
  const d2 = new Date(String(today()).replace(/-/g, '/') + ' 00:00:00')
  return Math.max(1, Math.round((d2 - d1) / 86400000))
}
function canRectify(h) {
  return perms.rectify && (h.status === '待整改' || h.status === '整改退回')
}

function reload() {
  const raw = checkById(route.params.id)
  check.value = raw ? JSON.parse(JSON.stringify(raw)) : null
  versionToken.value = raw ? String(raw.updatedAt) : ''
}

function back() { router.push('/mro_safety_ledger') }
function continueEdit() { router.push('/mro_safety_ledger/new?id=' + check.value.id) }
function jumpHazard(id) {
  focusId.value = id
  tab.value = 'hazards'
  setTimeout(() => {
    const el = document.getElementById('hz-' + id)
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }, 80)
}

function versionGuard() {
  const fresh = checkById(check.value.id)
  if (!fresh) return false
  if (String(fresh.updatedAt) !== versionToken.value) {
    ElMessageBox.alert('这张检查单在别处已更新（或本次提交重复），将重新读取最新状态。', '数据已变化', {
      confirmButtonText: '重新读取',
      type: 'warning'
    }).then(() => reload()).catch(() => reload())
    return false
  }
  return true
}

/* ------------------------------------------------- 提交整改 */
const rectifyOpen = ref(false)
const current = ref(null)
const rect = reactive({ text: '', doneAt: '', evidence: [] })
const rectErr = reactive({ text: '', doneAt: '' })

function openRectify(h) {
  current.value = h
  Object.assign(rect, { text: '', doneAt: today() + ' 16:00', evidence: [] })
  rectErr.text = ''
  rectErr.doneAt = ''
  rectifyOpen.value = true
}
function addRectFiles(e) {
  Array.from(e.target.files || []).forEach((f) => rect.evidence.push({ name: f.name, size: f.size }))
  e.target.value = ''
}
function submitRectify() {
  rectErr.text = rect.text.trim() ? '' : '请填写整改措施'
  rectErr.doneAt = rect.doneAt ? '' : '请选择完成时间'
  if (rectErr.text || rectErr.doneAt) return
  if (!versionGuard()) { rectifyOpen.value = false; return }
  busy.value = true
  const r = submitRectifyDo()
  busy.value = false
  if (!r) { ElMessage.warning('状态已变化，请重新读取后再提交'); reload(); return }
  rectifyOpen.value = false
  reload()
  ElMessage.success('整改已提交，等待复查')
}
function submitRectifyDo() {
  return submitRectifyApi(check.value.id, current.value.id, {
    text: rect.text,
    doneAt: rect.doneAt,
    evidence: rect.evidence.slice()
  })
}

/* ------------------------------------------------- 复查 */
const recheckOpen = ref(false)
const recheckForm = reactive({ result: '通过并销号', note: '' })
const recheckErr = ref('')

function openRecheck(h, result) {
  current.value = h
  recheckForm.result = result
  recheckForm.note = ''
  recheckErr.value = ''
  recheckOpen.value = true
}
function submitRecheck() {
  if (recheckForm.result === '退回整改' && !recheckForm.note.trim()) {
    recheckErr.value = '退回整改必须说明原因'
    return
  }
  recheckErr.value = ''
  if (!versionGuard()) { recheckOpen.value = false; return }
  busy.value = true
  const r = recheckDo()
  busy.value = false
  if (!r) { ElMessage.warning('该隐患已不是「待复查」，请重新读取'); reload(); return }
  recheckOpen.value = false
  reload()
  ElMessage.success(recheckForm.result === '通过并销号' ? '复查通过，隐患已销号' : '已退回责任人整改')
}
function recheckDo() {
  return recheckApi(check.value.id, current.value.id, { result: recheckForm.result, note: recheckForm.note })
}

function doArchive() {
  ElMessageBox.confirm('归档后检查单只读，历史记录仍可查。确定归档？', '归档检查单', {
    type: 'warning', confirmButtonText: '归档', cancelButtonText: '取消'
  }).then(() => {
    if (!versionGuard()) return
    archiveCheck(check.value.id)
    reload()
    ElMessage.success('已归档')
  }).catch(() => {})
}

onMounted(async () => {
  await ensureLoaded()
  reload()
})
</script>

<style scoped>
.lg-page { padding-bottom: 22px; }
.crumb { font-size: 12px; color: #8a99ad; margin-bottom: 10px; }
.crumb :deep(.el-breadcrumb__inner) { color: #8a99ad; font-weight: 400; }
.crumb a { color: #8a99ad; cursor: pointer; }
.crumb :deep(.el-breadcrumb__item:last-child .el-breadcrumb__inner) { color: var(--brand); }

.head-panel { padding: 12px 16px 10px; margin-bottom: 10px; }
.hp-top { display: flex; align-items: center; justify-content: space-between; }
.hp-title { display: flex; align-items: center; gap: 10px; }
.hp-title h3 { margin: 0; font-size: 17px; color: var(--brand-deep); font-weight: 700; }
.back { color: #8a99ad; cursor: pointer; font-size: 13px; }
.hp-actions { display: flex; gap: 8px; }
.muted { color: #9aa7ba; font-size: 12px; }

.hp-body { display: flex; gap: 24px; margin-top: 10px; }
.res { flex: 1; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px 16px; font-size: 12px; }
.res-item.wide { grid-column: span 3; }
.res-item { display: flex; gap: 6px; align-items: baseline; min-width: 0; }
.res-item .k { color: #9aa7ba; flex: 0 0 56px; }
.res-item b { color: #33465e; font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.res-item b.long { white-space: normal; }

.prog { flex: 0 0 330px; }
.prog-title { font-size: 12px; color: #7a8798; margin-bottom: 6px; }
.prog-legend .dot.bad { background: #e46b6b; }
.prog-bar { display: flex; height: 10px; border-radius: 5px; overflow: hidden; background: #f1f4f9; }
.pb { height: 100%; }
.pb-fix { background: #e9b95f; }
.pb-recheck { background: #7aa7ea; }
.pb-ok { background: #6ec39a; }
.prog-legend { display: flex; gap: 12px; flex-wrap: wrap; margin-top: 6px; font-size: 12px; color: #5b6b81; }
.prog-legend .dot { display: inline-block; width: 7px; height: 7px; border-radius: 50%; margin-right: 4px; vertical-align: middle; }
.dot.fix { background: #e9b95f; }
.dot.recheck { background: #7aa7ea; }
.dot.ok { background: #6ec39a; }
.prog-total { margin-left: auto; color: #9aa7ba; }

.tab-n { margin-left: 6px; font-size: 11px; background: #eef3fb; color: #4b89ff; border-radius: 8px; padding: 0 6px; }

.group { margin-bottom: 14px; }
.group-title { font-size: 13px; font-weight: 600; color: #2b3f57; margin: 6px 0; }
.item-table :deep(th.el-table__cell) { background: #f5f9ff; color: #3f5670; font-weight: 600; }
.cell-note { font-size: 12px; color: #5b6b81; }
.res-chip { font-size: 11px; padding: 1px 6px; border-radius: 3px; }
.r-ok { color: #34a06b; background: #eefaf3; }
.r-bad { color: #c45656; background: #fef0f0; }
.r-na { color: #6b7c93; background: #f4f6fa; }
.r-none { color: #9aa7ba; background: #f6f7f9; }

.hz-card { display: flex; gap: 18px; border: 1px solid #e8eef7; border-radius: 6px; padding: 12px 14px; margin-bottom: 12px; background: #fff; }
.hz-card.focus { border-color: #b9d4ff; box-shadow: 0 0 0 2px rgba(0, 111, 255, 0.08); }
.hz-left { flex: 1; min-width: 0; }
.hz-right { flex: 0 0 420px; border-left: 1px dashed #eef1f6; padding-left: 16px; display: flex; flex-direction: column; }
.hz-head { display: flex; align-items: center; gap: 8px; margin-bottom: 6px; }
.hz-no { font-size: 13px; font-weight: 600; color: #2b3f57; }
.lv { font-size: 11px; padding: 0 6px; border-radius: 3px; }
.lv-高 { color: #c45656; background: #fef0f0; }
.lv-中 { color: #b88230; background: #fdf6ec; }
.lv-低 { color: #34a06b; background: #eefaf3; }
.overdue { font-size: 11px; color: #c45656; background: #fef0f0; border-radius: 3px; padding: 1px 6px; }
.hz-content { font-size: 13px; color: #24374f; line-height: 1.6; margin-bottom: 8px; }
.hz-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 6px 14px; font-size: 12px; color: #43536b; }
.hz-grid > div { display: flex; gap: 6px; }
.hz-basis { margin-top: 6px; font-size: 12px; color: #43536b; display: flex; gap: 6px; }
.hz-files { margin-top: 6px; font-size: 12px; display: flex; gap: 6px; align-items: center; flex-wrap: wrap; }

.file-chip { display: inline-flex; gap: 4px; align-items: center; background: #f2f6fc; color: #4a5f7a; border-radius: 3px; padding: 1px 6px; font-size: 12px; }
.file-chip i { cursor: pointer; color: #9aa7ba; font-style: normal; }

.tl { flex: 1; overflow: auto; max-height: 220px; padding-right: 4px; }
.tl-item { position: relative; padding-left: 16px; padding-bottom: 10px; }
.tl-dot { position: absolute; left: 3px; top: 5px; width: 7px; height: 7px; border-radius: 50%; background: #cbd7e6; }
.d-rect { background: #e9b95f; }
.d-pass { background: #6ec39a; }
.d-back { background: #e28a8a; }
.tl-head { display: flex; gap: 8px; align-items: baseline; font-size: 12px; }
.tl-head b { color: #33465e; }
.tl-text { font-size: 12px; color: #5b6b81; line-height: 1.6; margin-top: 2px; }
.tl-files { margin-top: 4px; display: flex; gap: 6px; flex-wrap: wrap; }
.tl-empty { font-size: 12px; }
.hz-acts { display: flex; gap: 8px; padding-top: 8px; border-top: 1px dashed #eef1f6; margin-top: 6px; flex-wrap: wrap; }
.act-tip { align-self: center; }

.all-logs { padding: 4px 2px; }
.log-row { display: flex; gap: 12px; align-items: baseline; padding: 7px 4px; border-bottom: 1px dashed #eef1f6; font-size: 12px; color: #43536b; }
.log-time { flex: 0 0 128px; color: #7a8798; }
.log-hz { flex: 0 0 76px; color: #2b3f57; font-weight: 600; }
.log-act { flex: 0 0 72px; }
.a-rect { color: #b88230; }
.a-pass { color: #34a06b; }
.a-back { color: #c45656; }
.log-by { flex: 0 0 88px; color: #7a8798; }
.log-text { flex: 1; min-width: 0; }

.empty { padding: 20px 0; text-align: center; color: #9aa7ba; font-size: 13px; }
.empty-panel { padding: 40px; text-align: center; color: #7a8798; }

.st { font-size: 11px; line-height: 18px; padding: 0 6px; border-radius: 3px; border: 1px solid transparent; white-space: nowrap; }
.st-draft { color: #6b7c93; background: #f4f6fa; border-color: #e3e8f0; }
.st-fix { color: #b88230; background: #fdf6ec; border-color: #f3d19e; }
.st-recheck { color: #3f7ad6; background: #eef5ff; border-color: #c5daf7; }
.st-ok { color: #34a06b; background: #eefaf3; border-color: #c9ecd8; }
.st-arch { color: #7a8290; background: #f4f4f5; border-color: #e2e3e6; }
.hz-fix { color: #b88230; background: #fdf6ec; border-color: #f3d19e; }
.hz-recheck { color: #3f7ad6; background: #eef5ff; border-color: #c5daf7; }
.hz-back { color: #c45656; background: #fef0f0; border-color: #f6c6c6; }
.hz-ok { color: #34a06b; background: #eefaf3; border-color: #c9ecd8; }

.dlg { font-size: 13px; color: #43536b; }
.dlg-hz { background: #f6f9ff; border-radius: 4px; padding: 8px 10px; font-size: 12px; color: #5b6b81; margin-bottom: 12px; }
.dlg-tip { font-size: 12px; color: #7a8798; margin-bottom: 10px; }
.ev-add { font-size: 12px; color: var(--brand); cursor: pointer; }
:deep(.dlg-err) { color: #c45656; }
</style>
