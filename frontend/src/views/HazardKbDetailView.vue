<template>
  <div class="page-wrap hkd-page" v-loading="loading">
    <div v-if="row" class="hkd-inner">
      <div class="hkd-head">
        <el-button link :icon="ArrowLeft" @click="back">返回列表</el-button>
        <span class="bar" />
        <h3>{{ row.hazardName }}</h3>
        <span class="hk-chip" :class="'risk-' + row.riskLevel">{{ row.riskLevel }}风险</span>
        <span v-if="row.sample" class="sample-tag">示例数据</span>
        <span class="hk-chip" :class="'st-' + STATUS_CLASS[row.status]">{{ row.status }}</span>
        <span class="ver">当前版本 {{ row.version }}</span>
        <span class="code">{{ row.hazardCode }}</span>
        <span v-if="row.sample" class="sample-tag">示例数据</span>
        <div class="head-right">
          <el-button v-if="canRevise" size="small" :icon="EditPen" @click="revise">修订</el-button>
          <el-button v-if="canAudit" size="small" :icon="Back" @click="openReject">退回</el-button>
          <el-button v-if="canPublish" size="small" type="primary" :icon="Promotion" @click="openPublish">发布</el-button>
          <el-button v-if="canStop" size="small" type="danger" plain :icon="CircleClose" @click="openStop">停用</el-button>
        </div>
      </div>

      <div class="hkd-meta">
        <span>分类：{{ row.hazardCategory }}</span>
        <span>适用对象：{{ targetSummary }}</span>
        <span>有效期：{{ row.effectiveFrom || '—' }} ~ {{ row.effectiveTo || '长期' }}</span>
        <span>引用：{{ refs.length }} 次</span>
        <span>更新：{{ row.updateTime || '—' }}</span>
      </div>

      <div v-if="row.status === '已退回'" class="notice bad">
        <el-icon><WarningFilled /></el-icon>
        已退回：{{ row.auditNote || '审核人未填写意见' }}<template v-if="lastAuditAt">（{{ lastAuditAt }}）</template>
      </div>
      <div v-else-if="row.status === '待审核'" class="notice warn">
        <el-icon><Clock /></el-icon>
        待审核：{{ row.submitAt || '—' }} 由 {{ submitter }} 提交，审核通过并发布后生效。
      </div>
      <div v-else-if="row.status === '停用'" class="notice muted">
        <el-icon><Remove /></el-icon>
        已停用：{{ row.stopReason || '未填写原因' }}
      </div>

      <div class="panel hkd-tabs">
        <el-tabs v-model="tab" @tab-change="onTab">
          <el-tab-pane label="当前内容" name="content">
            <div class="content-grid">
              <div class="blk span-2">
                <div class="blk-t">隐患描述</div>
                <div class="blk-v">{{ row.hazardDesc || '—' }}</div>
              </div>
              <div class="blk span-2">
                <div class="blk-t">判定条件</div>
                <div class="blk-v pre">{{ row.judgeCriteria || '—' }}</div>
              </div>
              <div class="blk span-2">
                <div class="blk-t">防范措施</div>
                <div class="blk-v pre">{{ row.prevention || '—' }}</div>
              </div>
              <div class="blk span-2">
                <div class="blk-t">整改要求</div>
                <div class="blk-v pre">{{ row.rectifyRequirement || '—' }}</div>
              </div>
              <div class="blk">
                <div class="blk-t">依据记录</div>
                <div class="blk-v">
                  <template v-if="row.basis && row.basis.name">
                    {{ row.basis.name }}<span class="muted"> · {{ row.basis.version || '—' }} · {{ row.basis.clause || '—' }}</span>
                  </template>
                  <span v-else class="muted">—</span>
                </div>
              </div>
              <div class="blk">
                <div class="blk-t">适用对象明细</div>
                <div class="blk-v targets">
                  <span v-for="(t, i) in (row.targets || [])" :key="i" class="target-chip">{{ t.shipType }} × {{ t.deviceCategory }}</span>
                </div>
              </div>
              <div class="blk span-2">
                <div class="blk-t">典型案例<span v-if="row.sample" class="sample-tag">示例数据</span></div>
                <div class="blk-v pre">{{ row.typicalCase || '—' }}</div>
                <div v-if="(row.caseImages || []).length" class="case-imgs">
                  <img v-for="(img, i) in row.caseImages" :key="i" :src="img.url" :alt="img.name" />
                </div>
              </div>
            </div>
          </el-tab-pane>

          <el-tab-pane label="历史版本" name="history">
            <div class="hist-head">
              <span>共 {{ history.length }} 条变更记录</span>
              <span class="muted">发布时自动冻结名称、依据与版本；历史条目标注适用范围、等级与整改要求的前后值。</span>
            </div>
            <el-timeline class="hist-line">
              <el-timeline-item
                v-for="(h, i) in history"
                :key="i"
                :timestamp="h.at || '—'"
                placement="top"
                :type="h.action === '发布' ? 'success' : h.action === '退回' ? 'danger' : 'primary'"
              >
                <div class="hist-item">
                  <div class="hist-row">
                    <b>{{ h.action }}</b>
                    <span class="ver-chip">{{ h.version }}</span>
                    <span class="muted">by {{ h.by }}</span>
                    <el-button v-if="h.after" link type="primary" size="small" @click="openDiff(h)">对比</el-button>
                  </div>
                  <div v-if="h.note" class="hist-note">{{ h.note }}</div>
                </div>
              </el-timeline-item>
            </el-timeline>
          </el-tab-pane>

          <el-tab-pane label="引用记录" name="refs">
            <div class="hist-head">
              <span>被检查项引用 {{ refs.length }} 次</span>
              <span class="muted">引用时保存版本快照；此处展示各次检查记录的引用版本。</span>
            </div>
            <el-table v-if="refs.length" :data="refs" size="small" stripe>
              <el-table-column prop="checkNo" label="检查单号" width="176" />
              <el-table-column prop="shipName" label="船舶" min-width="140" />
              <el-table-column prop="checkDate" label="检查日期" width="110" />
              <el-table-column prop="checkType" label="检查类型" width="110" />
              <el-table-column prop="result" label="结果" width="86" align="center">
                <template #default="{ row: r }">
                  <el-tag size="small" :type="r.result === '合格' ? 'success' : 'danger'" effect="plain">{{ r.result || '—' }}</el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="version" label="引用版本" width="92" align="center" />
              <el-table-column prop="issue" label="问题描述" min-width="180" show-overflow-tooltip />
              <el-table-column label="快照" width="78" align="center">
                <template #default="{ row: r }">
                  <el-button link type="primary" size="small" @click="openSnapshot(r)">查看</el-button>
                </template>
              </el-table-column>
            </el-table>
            <div v-else class="empty-refs">
              <el-icon><Document /></el-icon>
              <p>暂无检查记录引用该条目</p>
              <p class="muted">检查端在抽屉中选择该条目并保存后，这里会出现引用记录与版本快照。</p>
            </div>
          </el-tab-pane>
        </el-tabs>
      </div>
    </div>

    <!-- 退回 -->
    <el-dialog v-model="rejectDialog" title="退回条目" width="520px">
      <p class="dlg-tip">退回后条目变为「已退回」，编制人可修改后重新提交。意见会记入历史版本。</p>
      <el-input v-model="rejectNote" type="textarea" :rows="4" maxlength="200" show-word-limit placeholder="请填写退回原因（必填）" @input="rejectErr = ''" />
      <p v-if="rejectErr" class="dlg-err">{{ rejectErr }}</p>
      <template #footer>
        <el-button @click="rejectDialog = false">取消</el-button>
        <el-button type="danger" :loading="acting" @click="doReject">确认退回</el-button>
      </template>
    </el-dialog>

    <!-- 发布 -->
    <el-dialog v-model="publishDialog" title="发布条目" width="560px">
      <p class="dlg-tip">发布后条目状态为「有效」，名称、依据与版本将被冻结；版本号自动升位。</p>
      <div class="dlg-grid">
        <div class="dg-row"><span class="k">适用范围</span><span class="v">{{ targetSummary }}</span></div>
        <div class="dg-row"><span class="k">生效时间</span><span class="v">{{ row && row.effectiveFrom || '—' }} ~ {{ row && row.effectiveTo || '长期' }}</span></div>
        <div class="dg-row"><span class="k">本次版本</span><span class="v">{{ row && row.version }} → {{ nextVer }}</span></div>
      </div>
      <template #footer>
        <el-button @click="publishDialog = false">取消</el-button>
        <el-button type="primary" :loading="acting" @click="doPublish">确认发布</el-button>
      </template>
    </el-dialog>

    <!-- 停用 -->
    <el-dialog v-model="stopDialog" title="停用条目" width="520px">
      <p class="dlg-tip">停用后检查端不再列出该条目，历史引用保持可查。</p>
      <el-input v-model="stopReason" type="textarea" :rows="3" maxlength="200" show-word-limit placeholder="请填写停用原因（必填）" @input="stopErr = ''" />
      <p v-if="stopErr" class="dlg-err">{{ stopErr }}</p>
      <template #footer>
        <el-button @click="stopDialog = false">取消</el-button>
        <el-button type="danger" :loading="acting" @click="doStop">确认停用</el-button>
      </template>
    </el-dialog>

    <!-- 历史对比 -->
    <el-dialog v-model="diffDialog" title="版本对比" width="720px">
      <div v-if="diffData" class="diff-wrap">
        <div class="diff-head">
          <span class="ver-chip">{{ diffData.version }}</span>
          <span class="muted">{{ diffData.action }} · {{ diffData.at }} · {{ diffData.by }}</span>
        </div>
        <table class="diff-table">
          <thead>
            <tr><th style="width: 116px">字段</th><th>变更前</th><th>变更后</th></tr>
          </thead>
          <tbody>
            <tr v-for="d in diffRows" :key="d.k" :class="{ changed: d.changed }">
              <td class="k">{{ d.k }}</td>
              <td class="before">{{ d.before || '—' }}</td>
              <td class="after">{{ d.after || '—' }}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <template #footer>
        <el-button type="primary" @click="diffDialog = false">关闭</el-button>
      </template>
    </el-dialog>

    <!-- 引用快照 -->
    <el-dialog v-model="snapDialog" title="引用版本快照" width="560px">
      <div v-if="snapData" class="snap-wrap">
        <div class="dg-row"><span class="k">条目</span><span class="v">{{ snapData.name }}</span></div>
        <div class="dg-row"><span class="k">引用版本</span><span class="v">{{ snapData.version }}</span></div>
        <div class="dg-row"><span class="k">检查记录</span><span class="v">{{ snapData.checkNo }} · {{ snapData.shipName }} · {{ snapData.checkDate }}</span></div>
        <div class="dg-row"><span class="k">适用范围</span><span class="v">{{ snapData.targets }}</span></div>
        <div class="dg-row"><span class="k">风险等级</span><span class="v">{{ snapData.riskLevel }}</span></div>
        <div class="dg-row"><span class="k">判定依据</span><span class="v pre">{{ snapData.judgeCriteria || '—' }}</span></div>
        <div class="dg-row"><span class="k">整改要求</span><span class="v pre">{{ snapData.rectifyRequirement || '—' }}</span></div>
        <p class="snap-note">现场判定由处理人另填，不覆盖条目快照内容。</p>
      </div>
      <template #footer>
        <el-button type="primary" @click="snapDialog = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import {
  ArrowLeft, Back, CircleClose, Clock, Document, EditPen, Promotion, Remove, WarningFilled
} from '@element-plus/icons-vue'
import {
  ensureLoaded, ensureReferenceData, historyOf, permissions, refsOf,
  rowById, saveRow
} from '../mock/hazard-kb'

const route = useRoute()
const router = useRouter()
const perms = permissions()

const loading = ref(true)
const row = ref(null)
const refs = ref([])
const tab = ref('content')
const acting = ref(false)

const rejectDialog = ref(false)
const rejectNote = ref('')
const publishDialog = ref(false)
const stopDialog = ref(false)
const stopReason = ref('')
const rejectErr = ref('')
const stopErr = ref('')
const diffDialog = ref(false)
const diffData = ref(null)
const snapDialog = ref(false)
const snapData = ref(null)

const STATUS_CLASS = { 草稿: 'draft', 待审核: 'pending', 有效: 'ok', 已退回: 'back', 停用: 'stop' }

const canRevise = computed(() => !!row.value && perms.edit && ['草稿', '有效', '已退回'].includes(row.value.status))
const canAudit = computed(() => !!row.value && perms.audit && row.value.status === '待审核')
const canPublish = computed(() => !!row.value && perms.publish && row.value.status === '待审核')
const canStop = computed(() => !!row.value && perms.stop && row.value.status === '有效')

const history = computed(() => (row.value ? historyOf(row.value) : []))

const targetSummary = computed(() => {
  if (!row.value) return '—'
  const ships = uniq(row.value.targets, 'shipType')
  const devices = uniq(row.value.targets, 'deviceCategory')
  return (ships.join('/') || '—') + ' × ' + (devices.join('/') || '—')
})

const submitter = computed(() => {
  const h = (row.value && row.value.history || []).filter((x) => x.action === '提交审核').pop()
  return h ? h.by : '—'
})

const lastAuditAt = computed(() => {
  const h = (row.value && row.value.history || []).filter((x) => x.action === '退回').pop()
  return h ? h.at : ''
})

const nextVer = computed(() => {
  if (!row.value) return '—'
  const m = String(row.value.version).match(/v(\d+)\.(\d+)/)
  return m ? 'v' + m[1] + '.' + (Number(m[2]) + 1) : 'v1.1'
})

const diffRows = computed(() => {
  if (!diffData.value) return []
  const b = diffData.value.before || {}
  const a = diffData.value.after || {}
  const fmt = (v) => {
    if (v === undefined || v === null || v === '') return ''
    if (Array.isArray(v)) return v.join('、')
    return String(v)
  }
  const rows = [
    { k: '名称', before: fmt(b.hazardName), after: fmt(a.hazardName) },
    { k: '风险等级', before: fmt(b.riskLevel), after: fmt(a.riskLevel) },
    { k: '适用范围', before: fmt(b.targets), after: fmt(a.targets) },
    { k: '生效时间', before: fmt(b.effectiveFrom) + ' ~ ' + (fmt(b.effectiveTo) || '长期'), after: fmt(a.effectiveFrom) + ' ~ ' + (fmt(a.effectiveTo) || '长期') },
    { k: '判定条件', before: fmt(b.judgeCriteria), after: fmt(a.judgeCriteria) },
    { k: '整改要求', before: fmt(b.rectifyRequirement), after: fmt(a.rectifyRequirement) },
    { k: '依据记录', before: fmt(b.basis), after: fmt(a.basis) }
  ]
  rows.forEach((r) => { r.changed = r.before !== r.after })
  return rows
})

function uniq(list, key) {
  const out = []
  ;(list || []).forEach((t) => { if (t && t[key] && out.indexOf(t[key]) < 0) out.push(t[key]) })
  return out
}

async function load() {
  loading.value = true
  try {
    await ensureLoaded()
    const hit = rowById(route.params.id)
    if (!hit) {
      ElMessage.error('条目不存在或已被移除')
      router.replace('/mro_hazard_kb')
      return
    }
    row.value = hit
    await ensureReferenceData()
    refs.value = refsOf(hit)
  } finally {
    loading.value = false
  }
}

function onTab(name) {
  if (name === 'refs' && row.value) refs.value = refsOf(row.value)
}

function back() {
  router.push('/mro_hazard_kb')
}

function revise() {
  router.push('/mro_hazard_kb/' + row.value.id + '/edit')
}

function openReject() {
  rejectErr.value = ''
  rejectNote.value = ''
  rejectDialog.value = true
}

async function act(action, extra) {
  acting.value = true
  try {
    const payload = Object.assign({}, row.value, extra || {})
    const next = await saveRow(payload, action)
    row.value = next
    refs.value = refsOf(next)
    return next
  } catch (e) {
    ElMessage.error(e.message || '操作失败')
    return null
  } finally {
    acting.value = false
  }
}

async function doReject() {
  if (!rejectNote.value.trim()) {
    rejectErr.value = '请填写退回原因'
    return
  }
  const next = await act('退回', { auditNote: rejectNote.value.trim() })
  if (next) {
    rejectDialog.value = false
    ElMessage.success('已退回编制人修改')
  }
}

function openPublish() {
  publishDialog.value = true
}

async function doPublish() {
  const next = await act('发布')
  if (next) {
    publishDialog.value = false
    ElMessage.success('已发布，版本 ' + next.version + ' 生效')
  }
}

function openStop() {
  stopReason.value = ''
  stopErr.value = ''
  stopDialog.value = true
}

async function doStop() {
  if (!stopReason.value.trim()) {
    stopErr.value = '请填写停用原因'
    return
  }
  const next = await act('停用', { stopReason: stopReason.value.trim() })
  if (next) {
    stopDialog.value = false
    ElMessage.success('已停用该条目')
  }
}

function openDiff(h) {
  diffData.value = { version: h.version, action: h.action, at: h.at, by: h.by, before: h.before, after: h.after }
  diffDialog.value = true
}

function openSnapshot(r) {
  const after = (row.value.history || []).filter((h) => h.action === '发布' && h.after && h.after.version === r.version).pop()
  const snap = after ? after.after : null
  snapData.value = {
    name: row.value.hazardName,
    version: r.version,
    checkNo: r.checkNo,
    shipName: r.shipName,
    checkDate: r.checkDate,
    targets: snap ? (snap.targets || []).join('、') : targetSummary.value,
    riskLevel: snap ? snap.riskLevel : r.riskLevel,
    judgeCriteria: snap ? snap.judgeCriteria : row.value.judgeCriteria,
    rectifyRequirement: snap ? snap.rectifyRequirement : row.value.rectifyRequirement
  }
  snapDialog.value = true
}

onMounted(load)
</script>

<style scoped>
.hkd-page { padding-bottom: 24px; }
.hkd-head { display: flex; align-items: center; gap: 10px; margin-bottom: 8px; flex-wrap: wrap; }
.hkd-head .bar { width: 3px; height: 16px; background: var(--brand); border-radius: 2px; }
.hkd-head h3 { margin: 0; font-size: 17px; color: var(--brand-deep); font-weight: 700; }
.dlg-err { margin: 6px 0 0; font-size: 12px; color: #f56c6c; }
.hkd-head .hk-chip {
  flex: 0 0 auto;
  min-width: 0;
  font-size: 11px;
  line-height: 18px;
  padding: 0 7px;
  border-radius: 3px;
  border: 1px solid transparent;
  white-space: nowrap;
}
.hk-chip.risk-低 { color: #34a06b; background: #eefaf3; border-color: #c9ecd8; }
.hk-chip.risk-中 { color: #b88230; background: #fdf6ec; border-color: #f3d19e; }
.hk-chip.risk-高 { color: #c45656; background: #fef0f0; border-color: #f6c6c6; }
.hk-chip.st-draft { color: #6b7c93; background: #f4f6fa; border-color: #e3e8f0; }
.hk-chip.st-pending { color: #b88230; background: #fdf6ec; border-color: #f3d19e; }
.hk-chip.st-ok { color: #34a06b; background: #eefaf3; border-color: #c9ecd8; }
.hk-chip.st-back { color: #c45656; background: #fef0f0; border-color: #f6c6c6; }
.hk-chip.st-stop { color: #7a8290; background: #f4f4f5; border-color: #e2e3e6; }
.hkd-head .ver { font-size: 12px; color: #4b89ff; background: #eef5ff; border-radius: 4px; padding: 1px 8px; }
.hkd-head .code { font-size: 12px; color: #8a99ad; }
.sample-tag {
  flex: 0 0 auto;
  font-size: 10px;
  line-height: 16px;
  padding: 0 4px;
  color: #8a99ad;
  background: #f4f6fa;
  border: 1px dashed #cfd8e6;
  border-radius: 3px;
  white-space: nowrap;
}
.hkd-head .head-right { margin-left: auto; display: flex; gap: 8px; }

.hkd-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 18px;
  font-size: 12px;
  color: #6b7c93;
  padding: 0 2px 10px;
}

.notice {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  border-radius: 5px;
  padding: 8px 12px;
  margin-bottom: 10px;
}
.notice.warn { background: #fdf6ec; color: #b88230; }
.notice.bad { background: #fef0f0; color: #c45656; }
.notice.muted { background: #f4f4f5; color: #7a8290; }

.hkd-tabs { padding: 6px 16px 16px; }
.hkd-tabs :deep(.el-tabs__header) { margin-bottom: 12px; }

.content-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px 24px; }
.blk.span-2 { grid-column: 1 / -1; }
.blk-t { font-size: 12px; color: #8a99ad; margin-bottom: 6px; }
.blk-v { font-size: 13px; color: #1f2d3d; line-height: 1.8; }
.blk-v.pre { white-space: pre-wrap; }
.muted { color: #98a6ba; }
.targets { display: flex; flex-wrap: wrap; gap: 6px; }
.target-chip { font-size: 12px; background: #f2f6fc; color: #4a5c73; border-radius: 4px; padding: 1px 7px; }
.case-imgs { display: flex; gap: 8px; margin-top: 8px; flex-wrap: wrap; }
.case-imgs img { width: 120px; height: 90px; object-fit: cover; border-radius: 5px; border: 1px solid #e3eaf3; }

.hist-head { display: flex; gap: 14px; font-size: 12px; color: #4a5c73; margin-bottom: 14px; }
.hist-head .muted { color: #a3b1c6; }
.hist-line { padding-left: 4px; }
.hist-item .hist-row { display: flex; align-items: center; gap: 8px; font-size: 13px; }
.ver-chip {
  font-size: 11px;
  color: #4b89ff;
  background: #eef5ff;
  border-radius: 3px;
  padding: 0 6px;
  line-height: 17px;
}
.hist-note { font-size: 12px; color: #6b7c93; margin-top: 4px; line-height: 1.7; }

.empty-refs { text-align: center; padding: 48px 10px; color: #a3b1c6; }
.empty-refs .el-icon { font-size: 34px; }
.empty-refs p { margin: 8px 0 0; font-size: 13px; }

.dlg-tip { font-size: 12px; color: #6b7c93; margin: 0 0 10px; line-height: 1.7; }
.dlg-grid { font-size: 13px; }
.dg-row { display: flex; gap: 12px; padding: 6px 0; border-bottom: 1px dashed #eef2f8; }
.dg-row .k { flex: 0 0 76px; color: #8a99ad; }
.dg-row .v { color: #1f2d3d; }
.dg-row .v.pre { white-space: pre-wrap; }

.diff-head { display: flex; align-items: center; gap: 10px; font-size: 12px; margin-bottom: 10px; }
.diff-table { width: 100%; border-collapse: collapse; font-size: 12px; }
.diff-table th, .diff-table td { border: 1px solid #e8eef7; padding: 7px 10px; text-align: left; vertical-align: top; }
.diff-table th { background: #f5f9ff; color: #4a5c73; font-weight: 600; }
.diff-table .k { color: #8a99ad; }
.diff-table tr.changed .after { background: #eefaf3; }
.diff-table tr.changed .before { background: #fdf3f3; }
.snap-wrap { font-size: 13px; }
.snap-note { margin: 10px 0 0; font-size: 11px; color: #a3b1c6; }
</style>
