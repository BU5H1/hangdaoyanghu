<template>
  <div class="page-wrap">
    <div class="tt-head">
      <span class="bar"></span>
      <h3>航标更换</h3>
      <span class="sub">申请 · 审批 · 派工 · 领用 · 执行 · 验收 · 归档</span>
      <span class="sp"></span>
      <el-button v-if="can('replaceApply')" type="primary" @click="applyDialog = true">
        <el-icon><Plus /></el-icon> 发起更换
      </el-button>
      <el-button @click="tick++"><el-icon><Refresh /></el-icon> 刷新</el-button>
    </div>


    <div class="panel filter-panel">
      <div class="filter-bar">
        <div class="fb-row">
          <div class="fb-item">
            <span class="fb-label">航标</span>
            <el-input v-model="q.beacon" placeholder="编码或名称" clearable style="width: 150px" />
          </div>
          <div class="fb-item">
            <span class="fb-label">工单号</span>
            <el-input v-model="q.order" placeholder="单号或来源号" clearable style="width: 150px" />
          </div>
          <div class="fb-item">
            <span class="fb-label">原因</span>
            <el-select v-model="q.reason" placeholder="全部" clearable style="width: 120px">
              <el-option v-for="r in REPLACE_REASONS" :key="r" :label="r" :value="r" />
            </el-select>
          </div>
          <div class="fb-item">
            <span class="fb-label">责任单位</span>
            <el-select v-model="q.unit" placeholder="全部" clearable style="width: 170px">
              <el-option v-for="u in UNITS" :key="u" :label="u" :value="u" />
            </el-select>
          </div>
        </div>
        <div class="fb-row">
          <div class="fb-item">
            <span class="fb-label">申请日期</span>
            <el-date-picker v-model="q.applyRange" type="daterange" value-format="YYYY-MM-DD" start-placeholder="起" end-placeholder="止" style="width: 232px" />
          </div>
          <div class="fb-item">
            <span class="fb-label">审批或验收状态</span>
            <el-select v-model="q.audit" placeholder="全部" clearable style="width: 170px">
              <el-option-group v-for="g in AUDIT_GROUPS" :key="g.label" :label="g.label">
                <el-option v-for="o in g.options" :key="o.value" :label="o.label" :value="o.value" />
              </el-option-group>
            </el-select>
          </div>
          <div class="fb-actions">
            <el-button type="primary" class="fb-btn" @click="page = 1"><el-icon><Search /></el-icon>查询</el-button>
            <el-button class="fb-btn" @click="reset"><el-icon><Refresh /></el-icon>重置</el-button>
          </div>
        </div>
      </div>
      <div v-if="lookup.beacon || lookup.order" class="lookup-hint">
        <span class="muted">回查：</span>
        <el-tag v-if="lookup.beacon" size="small" type="info" effect="plain">航标 {{ lookup.beacon }}</el-tag>
        <el-tag v-if="lookup.order" size="small" type="info" effect="plain">单号或来源 {{ lookup.order }}</el-tag>
        <el-link type="primary" :underline="false" @click="clearLookup">清除回查条件</el-link>
      </div>
    </div>

    <div class="panel table-panel">
      <div class="panel-head">
        <span class="t">更换单</span>
        <span class="sp"></span>
        <span class="muted">共 {{ filtered.length }} 条</span>
      </div>
      <el-table :data="paged" size="small" border class="dense-table" height="calc(100vh - 474px)" @row-dblclick="openDetail">
        <el-table-column label="单号" width="130">
          <template #default="{ row }">
            <span class="mono inline-link" @click="openDetail(row)">{{ row.id }}</span>
          </template>
        </el-table-column>
        <el-table-column label="原标" min-width="160">
          <template #default="{ row }">
            <div>{{ origName(row) }}</div>
            <div class="muted mono" style="font-size: 12px">{{ origNo(row) }}</div>
          </template>
        </el-table-column>
        <el-table-column label="新标" min-width="150">
          <template #default="{ row }">
            <template v-if="row.newBeaconId">
              <div>{{ newName(row) }}</div>
              <div class="muted mono" style="font-size: 12px">{{ newNo(row) }}</div>
            </template>
            <span v-else class="muted">待定</span>
          </template>
        </el-table-column>
        <el-table-column label="计划 / 实际时间" width="152">
          <template #default="{ row }">
            <div>{{ row.planAt ? row.planAt.slice(0, 10) : '—' }}</div>
            <div class="muted">{{ row.actualStart ? row.actualStart.slice(0, 10) : '—' }}</div>
          </template>
        </el-table-column>
        <el-table-column prop="unit" label="作业单位" width="160" show-overflow-tooltip />
        <el-table-column label="领用状态" width="104">
          <template #default="{ row }">
            <el-tag size="small" :type="dTag(dTone('ISSUE_STATUS', issueStatusOf(row)))">{{ dLabel('ISSUE_STATUS', issueStatusOf(row)) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="验收进度" width="150">
          <template #default="{ row }">
            <el-progress :percentage="replaceProgress(row)" :stroke-width="10" :status="row.status === 'returned' ? 'exception' : undefined" />
          </template>
        </el-table-column>
        <el-table-column label="状态" width="96">
          <template #default="{ row }">
            <el-tag size="small" :type="dTag(dTone('REPLACE_STATUS', row.status))">{{ dLabel('REPLACE_STATUS', row.status) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="196" fixed="right">
          <template #default="{ row }">
            <el-button text size="small" @click="openDetail(row)">变更详情</el-button>
            <el-button v-if="row.status === 'pendingApprove' && can('replaceApprove')" text size="small" @click="openDetail(row)">审批</el-button>
            <el-button v-if="row.status === 'approved' && can('replaceApprove')" text size="small" @click="openDetail(row)">派工</el-button>
            <el-button v-if="row.status === 'dispatched' && can('issue')" text size="small" @click="openDetail(row)">领用</el-button>
            <el-button v-if="row.status === 'executing' && can('replaceApply')" text size="small" @click="openDetail(row)">执行</el-button>
            <el-button v-if="row.status === 'toAccept' && can('replaceAccept')" text size="small" @click="openDetail(row)">验收</el-button>
            <el-button v-if="row.status === 'archived'" text size="small" @click="openDetail(row)">归档</el-button>
          </template>
        </el-table-column>
      </el-table>
      <el-pagination
        v-model:current-page="page"
        v-model:page-size="size"
        :total="filtered.length"
        :page-sizes="[10, 20, 50]"
        layout="total, sizes, prev, pager, next"
        style="margin-top: 10px; justify-content: flex-end"
      />
      <div v-if="!filtered.length" class="empty-box">
        <div>暂无更换单</div>
        <div class="hint">可从航标详情或预警发起更换</div>
      </div>
    </div>

    <!-- 发起更换 -->
    <el-dialog v-model="applyDialog" title="发起更换" width="620px">
      <el-form label-width="100px">
        <el-form-item label="原航标" required>
          <el-select v-model="form.originalBeaconId" filterable style="width: 100%" placeholder="选择原航标">
            <el-option v-for="b in BEACONS" :key="b.id" :label="`${b.name}（${b.no}）`" :value="b.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="更换原因" required>
          <el-select v-model="form.reason" style="width: 100%" placeholder="选择原因">
            <el-option v-for="r in REPLACE_REASONS" :key="r" :label="r" :value="r" />
          </el-select>
        </el-form-item>
        <el-form-item label="更换类型" required>
          <el-radio-group v-model="form.kind">
            <el-radio label="keepIdentity">业务身份延续</el-radio>
            <el-radio label="replaceBody">实体器材更换</el-radio>
            <el-radio label="newCode">正式编码新设</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="拟新标对象" :required="form.kind === 'newCode'">
          <el-select v-model="form.newBeaconId" filterable clearable style="width: 100%" placeholder="可选；新设编码时必填">
            <el-option v-for="b in candidates" :key="b.id" :label="`${b.name}（${b.no}）`" :value="b.id" />
          </el-select>
          <div class="hint">正式编码新设须选择未建档对象，或先到航标信息登记新编码。</div>
        </el-form-item>
        <el-form-item label="计划时间" required>
          <el-date-picker v-model="form.planAt" type="date" value-format="YYYY-MM-DD" :disabled-date="pastDate" style="width: 100%" />
        </el-form-item>
        <el-form-item label="作业单位" required>
          <el-select v-model="form.unit" style="width: 100%" placeholder="选择作业单位">
            <el-option v-for="u in UNITS" :key="u" :label="u" :value="u" />
          </el-select>
        </el-form-item>
        <el-form-item label="物资需求" required>
          <div style="width: 100%">
            <div v-for="(m, i) in form.materials" :key="i" style="display: flex; gap: 8px; margin-bottom: 6px">
              <el-select v-model="m.code" filterable style="flex: 1" placeholder="器材" @change="(v) => pickMaterial(m, v)">
                <el-option v-for="x in MATERIALS" :key="x.code" :label="`${x.name}（${x.code}）`" :value="x.code" />
              </el-select>
              <el-input-number v-model="m.qty" :min="1" :controls="false" style="width: 96px" />
              <el-button text type="danger" @click="form.materials.splice(i, 1)">删除</el-button>
            </div>
            <el-button size="small" @click="form.materials.push({ code: '', name: '', qty: 1 })">添加器材</el-button>
          </div>
        </el-form-item>
        <el-form-item label="说明">
          <el-input v-model="form.reasonNote" type="textarea" :rows="2" placeholder="选填" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="applyDialog = false">取消</el-button>
        <el-button type="primary" @click="doApply">提交申请</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { computed, reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import {
  BEACONS,
  MATERIALS,
  REPLACE_REASONS,
  REPLACE_STATUS,
  REPLACE_STEP_INDEX,
  REPLACEMENTS,
  UNITS,
  createReplacement,
  dLabel,
  dTag,
  dTone,
  useBeaconRole
} from '../mock/beacon-ops'

const router = useRouter()
const route = useRoute()
const { can } = useBeaconRole()

const q = reactive({ beacon: '', order: '', reason: '', unit: '', applyRange: [], audit: '' })
const page = ref(1)
const size = ref(10)
const tick = ref(0)
/* 回查：从原标/新标或关联预警跳进来时，预填筛选并给出提示 */
const lookup = reactive({ beacon: '', order: '' })

function applyLookup() {
  const b = route.query.beacon ? String(route.query.beacon) : ''
  const o = route.query.order ? String(route.query.order) : ''
  lookup.beacon = b
  lookup.order = o
  if (b) q.beacon = b
  if (o) q.order = o
  if (b || o) page.value = 1
}

function clearLookup() {
  lookup.beacon = ''
  lookup.order = ''
  q.beacon = ''
  q.order = ''
  page.value = 1
  if (route.query.beacon || route.query.order) router.replace({ path: '/replacements' })
}

watch(() => route.query, applyLookup, { immediate: true })

/* 审批或验收状态：把 9 个流转态归并为 5 个「审批 / 验收」口径 */
const AUDIT_GROUPS = [
  {
    label: '审批',
    options: [
      { label: '待审批', value: 'pendingApprove' },
      { label: '已审批（实施中）', value: 'approved' },
      { label: '已退回', value: 'returned' }
    ]
  },
  {
    label: '验收',
    options: [
      { label: '待验收', value: 'toAccept' },
      { label: '验收通过（已归档）', value: 'accepted' }
    ]
  }
]

function auditStateOf(r) {
  if (r.status === 'archived') return 'accepted'
  if (r.status === 'toAccept') return 'toAccept'
  if (r.status === 'returned') return 'returned'
  if (r.status === 'draft' || r.status === 'pendingApprove') return 'pendingApprove'
  return 'approved'
}

const filtered = computed(() => {
  void tick.value
  return REPLACEMENTS.filter((r) => {
    if (q.beacon && !(origName(r).includes(q.beacon) || origNo(r).includes(q.beacon) || newName(r).includes(q.beacon) || newNo(r).includes(q.beacon))) return false
    if (q.order && (String(r.id || '') + String(r.sourceId || '') + (r.title || '')).indexOf(q.order) < 0) return false
    if (q.reason && r.reason !== q.reason) return false
    if (q.unit && r.unit !== q.unit) return false
    if (q.audit && auditStateOf(r) !== q.audit) return false
    if (q.applyRange && q.applyRange.length === 2) {
      const d = (r.applyAt || '').slice(0, 10)
      if (!d || d < q.applyRange[0] || d > q.applyRange[1]) return false
    }
    return true
  })
})

const paged = computed(() => filtered.value.slice((page.value - 1) * size.value, page.value * size.value))

function reset() {
  q.beacon = ''
  q.order = ''
  q.reason = ''
  q.unit = ''
  q.applyRange = []
  q.audit = ''
  page.value = 1
  lookup.beacon = ''
  lookup.order = ''
  if (route.query.beacon || route.query.order) router.replace({ path: '/replacements' })
}

function origName(r) {
  const b = BEACONS.find((x) => x.id === r.originalBeaconId)
  return b ? b.name : '—'
}

function origNo(r) {
  const b = BEACONS.find((x) => x.id === r.originalBeaconId)
  return b ? b.no : '—'
}

function replaceProgress(r) {
  const idx = REPLACE_STEP_INDEX[r.status]
  if (idx == null) return 0
  return Math.min(100, Math.round(((idx + 1) / 7) * 100))
}

/* 领用状态由器材明细汇总：全部已领用 / 部分领用 / 未领用 */
function issueStatusOf(r) {
  const list = r.materials || []
  if (!list.length) return 'notIssued'
  const issued = list.filter((m) => m.issueStatus === 'issued').length
  if (issued === 0) return 'notIssued'
  return issued === list.length ? 'issued' : 'partial'
}

function newName(r) {
  const b = BEACONS.find((x) => x.id === r.newBeaconId)
  if (b) return b.name
  if (r.kind === 'newCode') return origName(r) + '（新设）'
  return '待确定'
}

function newNo(r) {
  const b = BEACONS.find((x) => x.id === r.newBeaconId)
  if (b) return b.no
  /* 新编码新设（如 JZ-018）时档案尚未建档，回查编码取验收/实装/申请值 */
  const row = (r.values || []).find((v) => v.field === 'code')
  return (row && (row.accept || row.actual || row.apply || row.suggest)) || '—'
}

function openDetail(row) {
  router.push(`/replacement-detail/${row.id}`)
}

const applyDialog = ref(false)
const form = reactive({ originalBeaconId: '', reason: '', kind: 'keepIdentity', newBeaconId: '', planAt: '', unit: '', reasonNote: '', materials: [] })
const candidates = computed(() => BEACONS.filter((b) => !b.archived))

function pastDate(d) {
  return d.getTime() < Date.now() - 24 * 3600e3
}

function pickMaterial(m, code) {
  const x = MATERIALS.find((y) => y.code === code)
  if (x) m.name = x.name
}

function doApply() {
  if (!form.originalBeaconId || !form.reason || !form.unit || !form.planAt) {
    ElMessage.warning('原航标、更换原因、计划时间与作业单位必填')
    return
  }
  if (form.kind === 'newCode' && !form.newBeaconId) {
    ElMessage.warning('正式编码新设必须选择拟新标对象')
    return
  }
  if (!form.materials.length || form.materials.some((m) => !m.code || !m.qty)) {
    ElMessage.warning('物资需求至少 1 项且需填写器材与数量')
    return
  }
  const r = createReplacement({ ...form, materials: form.materials.map((m) => ({ ...m })) })
  applyDialog.value = false
  ElMessage.success(`更换单 ${r.id} 已提交审批`)
  router.push(`/replacement-detail/${r.id}`)
}
</script>

<style scoped>
.filter-bar { display: flex; flex-direction: column; gap: 12px; }
.fb-row { display: flex; align-items: center; gap: 16px; flex-wrap: wrap; }
.fb-item { display: flex; align-items: center; gap: 6px; flex: 0 0 auto; }
.fb-label { font-size: 13px; color: #4a5c73; white-space: nowrap; }
.fb-actions { margin-left: auto; display: flex; align-items: center; gap: 8px; flex: 0 0 auto; }
.lookup-hint { display: flex; align-items: center; gap: 8px; margin: 10px 14px 0; padding-top: 10px; border-top: 1px dashed var(--el-border-color-lighter); font-size: 13px; }
.fb-actions :deep(.el-button) { height: 32px; padding: 0 13px; }
.fb-actions :deep(.el-icon) { font-size: 14px; margin-right: 4px; }
.filter-bar :deep(.el-select__wrapper),
.filter-bar :deep(.el-input__wrapper) { min-height: 32px; }
.filter-bar :deep(.el-date-editor.el-input__wrapper) { padding: 0 10px; }
</style>
