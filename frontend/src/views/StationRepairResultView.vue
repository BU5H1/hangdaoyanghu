<template>
  <div class="page-wrap rr-page">
    <el-breadcrumb separator="›" class="crumb">
      <el-breadcrumb-item>航道养护尺度动态管理</el-breadcrumb-item>
      <el-breadcrumb-item>监测站点管理</el-breadcrumb-item>
      <el-breadcrumb-item>监测数据断线补录</el-breadcrumb-item>
      <el-breadcrumb-item>{{ batch ? batch.id : '修复结果' }}</el-breadcrumb-item>
    </el-breadcrumb>

    <div class="page-head">
      <div>
        <h3>修复结果 · {{ batch ? batch.id : '—' }}</h3>
        <div class="sub">批次提交与逐行复核结果；实测完整率与含估算覆盖率分别计算，估算不冒充实测</div>
      </div>
      <div class="head-actions">
        <el-select v-model="permState.role" size="default" style="width: 160px">
          <el-option v-for="r in ROLES" :key="r.value" :label="r.label" :value="r.value" />
        </el-select>
        <el-tag type="info" effect="plain">{{ SAMPLE_TAG }}</el-tag>
        <el-button :icon="ArrowLeft" @click="backToGap">返回缺口工作台</el-button>
        <el-button :icon="DataAnalysis" @click="gotoQuality">查看质量报告</el-button>
        <el-button type="primary" plain :icon="Warning" @click="gotoAlarm">查看原告警</el-button>
      </div>
    </div>

    <div v-if="!batch" class="panel empty-state">
      <el-empty description="未找到该批次，请从缺口工作台重新进入" />
      <el-button type="primary" @click="backToGap">返回缺口工作台</el-button>
    </div>

    <template v-else>
      <div class="panel head-card">
        <div class="hc-grid">
          <div class="hc"><span class="k">批次号</span><span class="v mono">{{ batch.id }}</span></div>
          <div class="hc"><span class="k">缺口编号</span><span class="v mono">{{ batch.gapId }}</span></div>
          <div class="hc"><span class="k">修复方式</span><span class="v">{{ dictLabel('repairMethod', batch.method) }}</span></div>
          <div class="hc"><span class="k">提交时间</span><span class="v mono">{{ fmtTime(batch.submittedAt) }}</span></div>
          <div class="hc"><span class="k">责任人</span><span class="v">{{ batch.createdBy }}</span></div>
          <div class="hc"><span class="k">复核状态</span>
            <span class="v"><el-tag :type="tagType(reviewTone)" effect="light">{{ reviewText }}</el-tag></span>
          </div>
          <div class="hc"><span class="k">复核人</span><span class="v">{{ batch.reviewedBy || '—' }}</span></div>
          <div class="hc"><span class="k">复核时间</span><span class="v mono">{{ batch.reviewedAt ? fmtTime(batch.reviewedAt) : '—' }}</span></div>
        </div>
        <div class="hc-sub">来源：{{ batch.sourceName }} · 凭证：{{ batch.evidence || '—' }}<span v-if="batch.breakpoint"> · 断点：{{ batch.breakpoint }}</span> · 幂等键 <span class="mono">{{ batch.idempotencyKey }}</span></div>
      </div>

      <div class="panel chip-row">
        <div class="chip ok"><span class="cn">{{ stat.approved }}</span><span class="cl">通过（行）</span></div>
        <div class="chip mute"><span class="cn">{{ stat.skipped }}</span><span class="cl">跳过（行）</span></div>
        <div class="chip warn"><span class="cn">{{ stat.returned }}</span><span class="cl">退回（行）</span></div>
        <div class="chip bad"><span class="cn">{{ stat.pending }}</span><span class="cl">待复核（行）</span></div>
        <span class="sp" />
        <span class="muted">批次共 {{ rows.length }} 行</span>
      </div>

      <div class="panel gap-strip">
        <div class="gs-item"><span class="k">缺口</span><span class="v mono">{{ gap ? gap.id : '—' }}</span></div>
        <div class="gs-item"><span class="k">缺口状态</span>
          <el-tag v-if="gap" :type="tagType(dictTone('gapStatus', gap.status))" effect="light">{{ dictLabel('gapStatus', gap.status) }}</el-tag>
        </div>
        <div class="gs-item"><span class="k">剩余缺口</span><span class="v bad-text">{{ stats.missing }} 个时点</span></div>
        <div class="gs-item"><span class="k">实测完整率</span><span class="v mono">{{ stats.measuredText }}</span></div>
        <div class="gs-item"><span class="k">含估算覆盖率</span><span class="v mono">{{ stats.coverageText }}</span></div>
        <span class="sp" />
        <span class="muted">应采 {{ stats.expected }} 个时点（已排除计划停采）</span>
      </div>

      <div v-if="hasVersionChanged" class="panel notice bad">
        <el-icon><Warning /></el-icon>
        <span>复核期间已有新实测到达，请重新比对受影响记录；新实测替代候选估算时保留旧候选与采用版本。</span>
      </div>

      <div class="panel">
        <div class="sec-title">修复前后对比（{{ gap ? gap.element + ' / ' + gap.unit : '' }}）</div>
        <StationTrend
          v-if="gap"
          :points="trendPoints"
          :candidates="approvedCandidates"
          :gap="{ startAt: gap.startAt, endAt: gap.endAt }"
          :element="gap.element"
          :unit="gap.unit"
          :height="240"
        />
        <div class="muted legend-tip">实心圆点＝原有实测；方点＝已通过复核的补回实测；虚线空心点＝已批准估算；缺口红色阴影为缺测区间，缺测不连线。</div>
      </div>

      <div class="panel table-panel">
        <div class="sec-title">逐时点明细与逐行复核</div>
        <div v-if="can('review') && stat.pending" class="review-bar">
          <span class="muted">勾选候选行后逐行通过或退回；错误行与未解决冲突行不能通过。</span>
          <span class="sp" />
          <el-button size="small" type="success" plain :disabled="!selected.length" @click="approveSelected">确认通过</el-button>
          <el-button size="small" type="warning" plain :disabled="!selected.length" @click="askReturn">退回</el-button>
        </div>
        <el-table :data="rows" size="small" border stripe height="calc(100vh - 560px)" @selection-change="onSelect" :row-class-name="rowClass">
          <el-table-column v-if="can('review')" type="selection" width="46" :selectable="selectable" />
          <el-table-column label="应采时刻" width="160">
            <template #default="{ row }"><span class="mono">{{ fmtTime(row.collectedAt) }}</span></template>
          </el-table-column>
          <el-table-column label="修复前采用值" width="120" align="right">
            <template #default="{ row }">{{ row.currentAdoptedValue === null || row.currentAdoptedValue === undefined ? '—' : num(row.currentAdoptedValue) }}</template>
          </el-table-column>
          <el-table-column label="修复后采用值" width="120" align="right">
            <template #default="{ row }"><span class="mono">{{ afterValue(row) }}</span></template>
          </el-table-column>
          <el-table-column label="质量标识" width="120">
            <template #default="{ row }">
              <el-tag :type="tagType(dictTone('quality', row.quality))" size="small" effect="light">{{ dictLabel('quality', row.quality) }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="来源 / 生成方式" min-width="150">
            <template #default="{ row }">{{ dictLabel('repairMethod', row.method) }}</template>
          </el-table-column>
          <el-table-column label="校验结果" width="120">
            <template #default="{ row }">
              <el-tag :type="tagType(dictTone('checkStatus', row.checkStatus))" size="small" effect="light">{{ dictLabel('checkStatus', row.checkStatus) }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="复核状态" min-width="200">
            <template #default="{ row }">
              <el-tag :type="tagType(dictTone('reviewStatus', row.reviewStatus))" size="small" effect="light">{{ dictLabel('reviewStatus', row.reviewStatus) }}</el-tag>
              <el-tag v-if="row.versionChanged && row.reviewStatus === 'pending'" type="danger" size="small" effect="dark" class="ml6">版本已变化</el-tag>
              <div v-if="row.reviewReason" class="muted reason">{{ row.reviewReason }}</div>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="120" fixed="right" align="center">
            <template #default="{ row }">
              <el-button v-if="row.checkStatus === 'conflict' && row.reviewStatus === 'pending'" link type="primary" size="small" @click="openConflict(row)">
                {{ can('resolveConflict') ? '处理冲突' : '只看差异' }}
              </el-button>
              <span v-else-if="row.sourceEvidence" class="muted linkish" @click="showEvidence(row)">凭证</span>
              <span v-else class="muted">—</span>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <div class="panel">
        <div class="sec-title">批次时间线</div>
        <el-timeline>
          <el-timeline-item v-for="(t, i) in batch.timeline" :key="i" :timestamp="fmtTime(t.at)" placement="top">
            <div class="tl-text">{{ t.text }}</div>
            <div class="muted">{{ t.by }}</div>
          </el-timeline-item>
        </el-timeline>
      </div>

      <div class="panel empty-state" v-if="!rows.length">
        <el-empty description="该批次暂无候选记录" />
      </div>
    </template>

    <el-dialog v-model="conflict.visible" title="异值冲突处理" width="720px" :close-on-click-modal="false">
      <template v-if="conflict.row">
        <el-alert type="warning" :closable="false" class="mb8" title="当前采用值与候选值不一致，请核对来源凭证后处理" />
        <div class="cf-grid">
          <div class="cf-col">
            <div class="cf-t">当前采用值</div>
            <div class="cf-v">{{ conflict.row.currentAdoptedValue === null ? '—' : num(conflict.row.currentAdoptedValue) }} {{ unit }}</div>
            <div class="cf-l">版本 V{{ conflict.row.version }}</div>
          </div>
          <div class="cf-col cand">
            <div class="cf-t">候选值</div>
            <div class="cf-v">{{ conflict.row.candidateValue }} {{ unit }}</div>
            <div class="cf-l">生成方式 {{ dictLabel('repairMethod', conflict.row.method) }} · 版本 V{{ conflict.row.candidateVersion }}</div>
          </div>
        </div>
        <el-form label-width="80px" class="mt8">
          <el-form-item label="处理方式">
            <el-radio-group v-model="conflict.action" :disabled="!can('resolveConflict')">
              <el-radio value="keep">保留现值（候选行跳过并记理由）</el-radio>
              <el-radio value="adopt">采用新版本（保留旧版本）</el-radio>
            </el-radio-group>
          </el-form-item>
          <el-form-item label="理由" required>
            <el-input v-model="conflict.reason" type="textarea" :rows="3" :disabled="!can('resolveConflict')" placeholder="填写核对依据；无理由不得确认" />
          </el-form-item>
        </el-form>
        <el-alert v-if="!can('resolveConflict')" type="info" :closable="false" title="当前角色无冲突处理权限，仅可查看差异；请联系授权人员处理。" />
      </template>
      <template #footer>
        <el-button @click="conflict.visible = false">取消</el-button>
        <el-button type="primary" :disabled="!can('resolveConflict')" @click="confirmConflict">确认处理</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { computed, reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { ArrowLeft, DataAnalysis, Warning } from '@element-plus/icons-vue'
import StationTrend from '../components/StationTrend.vue'
import {
  SAMPLE_TAG, fmtTime, num, dictLabel, dictTone, tagType,
  ROLES, permState, can, stationById,
  gapById, batchById, candidatesOf, pointAt, pointsBetween, rateStats,
  approveRows, returnRows, resolveConflict
} from '../mock/station-ops'

const route = useRoute()
const router = useRouter()

const batchId = computed(() => String(route.params.batchId || ''))
const batch = computed(() => batchById(batchId.value))
const gap = computed(() => (batch.value ? gapById(batch.value.gapId) : null))
const station = computed(() => (gap.value ? stationById(gap.value.stationId) : null))
const rows = computed(() => (batch.value ? candidatesOf(batch.value.id) : []))
const stats = computed(() => (gap.value ? rateStats(gap.value) : { expected: 0, measuredText: '—', coverageText: '—', missing: 0 }))
const unit = computed(() => (gap.value ? gap.value.unit : ''))
const selected = ref([])
const conflict = reactive({ visible: false, row: null, action: '', reason: '' })

const stat = computed(() => {
  const s = { approved: 0, returned: 0, pending: 0, skipped: 0 }
  rows.value.forEach((r) => {
    if (r.reviewStatus === 'approved') s.approved += 1
    else if (r.reviewStatus === 'returned') s.returned += 1
    else s.pending += 1
    if (r.checkStatus === 'duplicate') s.skipped += 1
  })
  return s
})
const reviewText = computed(() => {
  if (!batch.value) return '—'
  if (batch.value.status === 'approved') return '复核完成'
  if (batch.value.status === 'pendingReview') return '待复核'
  return dictLabel('gapStatus', batch.value.status)
})
const reviewTone = computed(() => (batch.value && batch.value.status === 'approved' ? 'ok' : 'warn'))
const hasVersionChanged = computed(() => rows.value.some((r) => r.versionChanged && r.reviewStatus === 'pending'))
const approvedCandidates = computed(() => rows.value
  .filter((r) => r.reviewStatus === 'approved')
  .map((r) => ({ collectedAt: r.collectedAt, candidateValue: r.candidateValue, method: r.method })))
const trendPoints = computed(() => {
  if (!gap.value) return []
  return pointsBetween(gap.value.channelId, gap.value.startAt - 60 * 60000, gap.value.endAt + 60 * 60000)
})

function afterValue(row) {
  if (row.reviewStatus === 'approved') return row.candidateValue
  const cur = gap.value ? pointAt(gap.value.channelId, row.collectedAt) : null
  return cur && cur.adoptedValue !== null && cur.adoptedValue !== undefined ? num(cur.adoptedValue) : '—'
}
function rowClass({ row }) {
  if (row.checkStatus === 'error') return 'row-error'
  if (row.checkStatus === 'conflict' && row.reviewStatus === 'pending') return 'row-conflict'
  if (row.reviewStatus === 'approved') return 'row-ok'
  return ''
}
function selectable(row) {
  return row.reviewStatus === 'pending' && row.checkStatus !== 'error' && !(row.checkStatus === 'conflict' && !row.conflictResolved)
}
function onSelect(list) { selected.value = list }

function approveSelected() {
  if (!can('review')) { ElMessage.warning('当前角色无质量复核权限'); return }
  const blocked = selected.value.filter((r) => r.checkStatus === 'error' || (r.checkStatus === 'conflict' && !r.conflictResolved))
  if (blocked.length) {
    ElMessage.warning('选中行中有 ' + blocked.length + ' 行不可通过（错误行或未解决冲突），请先处理')
    return
  }
  const ids = selected.value.map((r) => r.id)
  approveRows(batch.value.id, ids)
  selected.value = []
  ElMessage.success('已通过 ' + ids.length + ' 行，采用值已更新，原始记录与版本链保留')
}
function askReturn() {
  if (!can('review')) { ElMessage.warning('当前角色无质量复核权限'); return }
  ElMessageBox.prompt('退回原因必填，原因将显示在该行与批次时间线', '退回复核', {
    confirmButtonText: '确认退回',
    cancelButtonText: '取消',
    inputPlaceholder: '如 实测值缺少凭证，请补充后重新提交',
    inputValidator: (v) => (v && v.trim() ? true : '请填写退回原因')
  }).then(({ value }) => {
    const ids = selected.value.map((r) => r.id)
    returnRows(batch.value.id, ids, value.trim())
    selected.value = []
    ElMessage.success('已退回 ' + ids.length + ' 行')
  }).catch(() => {})
}

function openConflict(row) {
  conflict.row = row
  conflict.action = row.conflictAction || ''
  conflict.reason = row.conflictReason || ''
  conflict.visible = true
}
function confirmConflict() {
  if (!can('resolveConflict')) { ElMessage.warning('无冲突处理权限'); return }
  if (!conflict.action) { ElMessage.warning('请选择处理方式'); return }
  if (!conflict.reason.trim()) { ElMessage.warning('无理由不得确认，请填写处理理由'); return }
  resolveConflict(conflict.row.id, conflict.action, conflict.reason.trim())
  conflict.visible = false
  ElMessage.success(conflict.action === 'keep' ? '已保留现值，候选行将跳过' : '已选择采用新版本，复核通过时更新采用值')
}
function showEvidence(row) { ElMessage.info(row.sourceEvidence) }

function backToGap() { router.push({ path: '/station-manage', query: { tab: 'gap' } }) }
function gotoQuality() {
  const q = { tab: 'gap' }
  if (gap.value) {
    q.station = gap.value.stationId
    q.element = gap.value.element
    q.from = gap.value.startAt
    q.to = gap.value.endAt
  }
  router.push({ path: '/station-quality-report', query: q })
}
function gotoAlarm() {
  if (!gap.value) return
  router.push({ path: '/station-manage', query: { tab: 'alarms', station: gap.value.stationId, alarm: gap.value.alarmId } })
}

watch(batchId, () => { selected.value = [] })
</script>

<style scoped>
.rr-page { padding-bottom: 24px; }
.crumb { margin-bottom: 10px; }
.head-card { padding: 12px 16px; }
.hc-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px 20px; }
.hc { display: flex; gap: 8px; font-size: 13px; align-items: center; }
.hc .k { color: #6b7a90; min-width: 72px; }
.hc .v { color: #1f2d3d; }
.hc-sub { margin-top: 8px; font-size: 12px; color: #6b7a90; }
.chip-row { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.chip { border-radius: 10px; padding: 6px 14px; background: #fff; border: 1px solid #e3e8f0; display: flex; align-items: baseline; gap: 6px; }
.chip .cn { font-size: 18px; font-weight: 700; }
.chip .cl { font-size: 12px; color: #6b7a90; }
.chip.ok { border-color: #bfe3d3; } .chip.ok .cn { color: #019c6c; }
.chip.mute .cn { color: #8a99ad; }
.chip.warn { border-color: #f2dcae; } .chip.warn .cn { color: #d9930b; }
.chip.bad { border-color: #f3c2c2; } .chip.bad .cn { color: #e04a4a; }
.gap-strip { display: flex; align-items: center; gap: 18px; flex-wrap: wrap; padding: 10px 16px; }
.gs-item { display: flex; align-items: center; gap: 6px; font-size: 13px; }
.gs-item .k { color: #6b7a90; }
.bad-text { color: #e04a4a; font-weight: 600; }
.notice { display: flex; align-items: center; gap: 8px; padding: 10px 16px; font-size: 13px; }
.notice.bad { background: #fff4f4; color: #a4262c; }
.sec-title { font-weight: 600; font-size: 14px; margin-bottom: 10px; }
.review-bar { display: flex; align-items: center; gap: 10px; margin-bottom: 10px; }
.legend-tip { font-size: 12px; margin-top: 6px; }
.reason { font-size: 12px; margin-top: 2px; }
.linkish { cursor: pointer; text-decoration: underline; }
.tl-text { font-size: 13px; }
.empty-state { padding: 40px 16px; text-align: center; }
.cf-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.cf-col { border: 1px solid #e6ebf2; border-radius: 8px; padding: 10px 12px; }
.cf-col.cand { border-color: #f0d7a8; background: #fffdf6; }
.cf-t { font-size: 12px; color: #6b7a90; }
.cf-v { font-size: 20px; font-weight: 700; margin: 4px 0; }
.cf-l { font-size: 12px; color: #6b7a90; }
.mb8 { margin-bottom: 8px; }
.mt8 { margin-top: 8px; }
.ml6 { margin-left: 6px; }
:deep(.row-error) { background: #fff5f5 !important; }
:deep(.row-conflict) { background: #fffaf0 !important; }
:deep(.row-ok) { background: #f4fbf7 !important; }
</style>
