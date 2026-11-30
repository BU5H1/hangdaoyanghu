<template>
  <div class="page-wrap" v-if="tr">
    <div class="tt-head" style="flex-wrap: wrap">
      <span class="bar"></span>
      <h3>转移位申请</h3>
      <span class="sub">{{ tr.beaconName }}（{{ tr.beaconNo }}）· <span class="mono">{{ tr.id }}</span></span>
      <el-tag size="small" :type="statusTone">{{ statusText }}</el-tag>
      <span class="sp"></span>
      <el-button text @click="router.push(`/relocation/${tr.relocationId}`)">
        <el-icon><Back /></el-icon> 返回移标建议
      </el-button>
    </div>

    <div class="panel sum-bar">
      <div class="sb-item">
        <span class="sb-k">关联建议</span>
        <span class="sb-v mono inline-link" @click="router.push(`/relocation/${tr.relocationId}`)">{{ tr.relocationId }}</span>
      </div>
      <div class="sb-item">
        <span class="sb-k">原航标</span>
        <span class="sb-v">{{ tr.beaconName }} <span class="mono">{{ tr.beaconNo }}</span></span>
      </div>
      <div class="sb-item">
        <span class="sb-k">拟调整位置</span>
        <span class="sb-v mono">{{ tr.candidate }}</span>
      </div>
      <div class="sb-item">
        <span class="sb-k">提交</span>
        <span class="sb-v">{{ tr.applicant }} · {{ tr.submittedAt }}</span>
      </div>
      <div class="sb-note">
        建议编号与证据已沿用（{{ tr.relocationId }} · {{ evidence.length }} 条证据）；正式航标档案只在本申请「业务确认通过」后更新。
      </div>
    </div>

    <div class="split-2" style="grid-template-columns: 1.2fr 1fr">
      <div>
        <div class="panel">
          <div class="panel-head">
            <span class="t">拟调整位置</span>
            <span class="sp"></span>
            <span class="muted">{{ tr.direction }} · {{ distText }}</span>
          </div>
          <SurveyMap
            :markers="markers"
            :areas="areas"
            height="calc(100vh - 470px)"
            :legend="legend"
            @pick="() => {}"
          />
          <div class="kv" style="margin-top: 10px; font-size: 12px">
            <span class="k">{{ tr.archiveUpdated ? '原标位' : '现行标位' }}</span><span class="v mono">{{ tr.oldCoord }}</span>
            <span class="k">{{ tr.archiveUpdated ? '现行标位（已更新）' : '候选标位' }}</span><span class="v mono">{{ tr.candidate }}</span>
          </div>
        </div>

        <div class="panel">
          <div class="panel-head">
            <span class="t">沿用证据</span>
            <span class="sp"></span>
            <span class="muted">{{ evidence.length }} 条</span>
          </div>
          <div v-for="e in evidence" :key="e.id" class="ev-row">
            <el-tag size="small" :type="e.type === 'measured' ? 'success' : e.type === 'derived' ? 'warning' : 'info'">
              {{ dLabel('EVIDENCE_TYPE', e.type) }}
            </el-tag>
            <span style="margin-left: 6px">{{ e.label }}</span>
            <span class="muted" style="font-size: 12px; margin-left: 6px">{{ e.depth.toFixed(2) }} m</span>
            <span class="muted" style="font-size: 12px; margin-left: 6px">{{ batchName(e.batchId) }} · {{ e.version }}</span>
          </div>
          <div v-if="!evidence.length" class="hint">暂无证据</div>
        </div>
      </div>

      <div>
        <div class="panel">
          <div class="panel-head"><span class="t">办理流程</span></div>
          <ol class="flow">
            <li v-for="(s, i) in steps" :key="s.key" :class="{ on: i === stepIndex, done: i < stepIndex }">
              <span class="f-dot"></span>
              <div>
                <div class="f-t">{{ s.text }}</div>
                <div class="f-d">{{ s.desc }}</div>
              </div>
            </li>
          </ol>
        </div>

        <div class="panel">
          <div class="panel-head"><span class="t">档案核对</span></div>
          <div class="kv">
            <span class="k">原档案坐标</span><span class="v mono">{{ tr.oldCoord }}</span>
            <span class="k">更新后坐标</span><span class="v mono">{{ tr.candidate }}</span>
            <span class="k">档案状态</span>
            <span class="v">
              <el-tag size="small" :type="tr.archiveUpdated ? 'success' : 'info'" effect="plain">
                {{ tr.archiveUpdated ? '已按业务确认更新' : '未更新（等待业务确认）' }}
              </el-tag>
            </span>
            <span class="k">更新时间</span><span class="v">{{ tr.archiveUpdatedAt || '—' }}</span>
            <span class="k">依据规则</span><span class="v">{{ tr.ruleId }} · {{ tr.ruleVersion }}</span>
            <span class="k">来源测次</span><span class="v">{{ baseName }} → {{ cmpName }}</span>
          </div>
        </div>

        <div v-if="tr.status === 'confirmed'" class="notice info" style="margin-top: 10px">
          <span>业务确认通过：{{ tr.confirmedBy }} · {{ tr.confirmedAt }}；航标档案标位已由 {{ tr.oldCoord }} 更新为 {{ tr.candidate }}。</span>
        </div>
        <div v-else-if="tr.status === 'rejected'" class="notice warn" style="margin-top: 10px">
          <span>业务确认未通过：{{ tr.confirmNote }}（档案保持原标位）。</span>
        </div>
        <div v-else-if="tr.confirmNote" class="notice warn" style="margin-top: 10px">
          <span>确认意见：{{ tr.confirmNote }}</span>
        </div>
      </div>
    </div>

    <div class="panel stage-acts">
      <template v-if="tr.status === 'submitted'">
        <template v-if="can('transferConfirm')">
          <el-button type="primary" @click="openConfirm(true)">业务确认通过</el-button>
          <el-button @click="openConfirm(false)">业务确认驳回</el-button>
        </template>
        <span v-else class="hint">业务确认由航道航标科执行，当前账号无此权限。</span>
      </template>
      <template v-else>
        <span class="hint">本申请已{{ statusText }}，不再提供确认动作。</span>
      </template>
    </div>

    <el-dialog v-model="dialog" :title="dialogPass ? '业务确认通过' : '业务确认驳回'" width="520px">
      <div class="hint" style="margin-bottom: 10px">
        {{ dialogPass ? '确认通过后，航标档案标位将更新为候选坐标，并保留原标位作为历史记录。' : '驳回后档案保持原标位，申请与理由留痕。' }}
      </div>
      <el-input v-model="note" type="textarea" :rows="3" placeholder="确认意见（必填）" />
      <template #footer>
        <el-button @click="dialog = false">取消</el-button>
        <el-button type="primary" @click="submit">确认</el-button>
      </template>
    </el-dialog>
  </div>

  <div v-else class="page-wrap">
    <div class="panel empty-box"><div>未找到该转移位申请</div></div>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import SurveyMap from '../components/SurveyMap.vue'
import {
  TRANSFER_REQUESTS,
  batchById,
  confirmTransfer,
  dLabel,
  ensureTransferOf,
  evidenceOf,
  relocationById,
  transferById,
  useBeaconRole
} from '../mock/beacon-ops'

const route = useRoute()
const router = useRouter()
const { can } = useBeaconRole()

const tr = computed(() => {
  const direct = transferById(route.params.id)
  if (direct) return direct
  const byReloc = relocationById(route.params.id)
  if (byReloc) return ensureTransferOf(byReloc)
  const own = TRANSFER_REQUESTS.find((t) => t.relocationId === route.params.id)
  if (own) return own
  // 深链兜底：TR-2026-1xxx → RS-xxxx（编号规则见 reviewRelocation）
  const m = String(route.params.id || '').match(/^TR-\d{4}-1(\d{3})$/)
  if (m) {
    const sug = relocationById('RS-' + m[1])
    if (sug) return ensureTransferOf(sug)
  }
  return null
})
const sug = computed(() => (tr.value ? relocationById(tr.value.relocationId) : null))
const evidence = computed(() => (tr.value ? evidenceOf(tr.value.beaconId) : []))

const statusText = computed(() => {
  if (!tr.value) return ''
  return { submitted: '待业务确认', confirmed: '已确认 · 档案已更新', rejected: '确认驳回' }[tr.value.status] || tr.value.status
})
const statusTone = computed(() => (tr.value && tr.value.status === 'confirmed' ? 'success' : tr.value && tr.value.status === 'rejected' ? 'info' : 'primary'))

const baseName = computed(() => (tr.value && batchById(tr.value.baseBatchId) ? batchById(tr.value.baseBatchId).name : '—'))
const cmpName = computed(() => (tr.value && batchById(tr.value.compareBatchId) ? batchById(tr.value.compareBatchId).name : '—'))

const steps = computed(() => {
  const done = tr.value && tr.value.status === 'confirmed'
  const rejected = tr.value && tr.value.status === 'rejected'
  return [
    { key: 'sug', text: '移标建议', desc: '测次比对生成 ' + (tr.value ? tr.value.relocationId : '') },
    { key: 'review', text: '技术复核', desc: done || rejected ? '已复核' : '已复核（采纳）' },
    { key: 'submit', text: '转移位申请', desc: '提交 ' + (tr.value ? tr.value.submittedAt : '') },
    { key: 'confirm', text: '业务确认', desc: done ? '通过 · ' + tr.value.confirmedAt : rejected ? '驳回' : '等待航道航标科' },
    { key: 'archive', text: '档案更新', desc: done ? '标位已更新' : '未更新' }
  ]
})
const stepIndex = computed(() => {
  if (!tr.value) return 0
  if (tr.value.status === 'confirmed') return 4
  if (tr.value.status === 'rejected') return 3
  return 2
})

function parseCoord(c) {
  const p = String(c || '').split(',')
  if (p.length < 2) return null
  return [Number(p[0]), Number(p[1])]
}

const markers = computed(() => {
  if (!tr.value) return []
  const list = []
  const cur = parseCoord(tr.value.oldCoord)
  const cand = parseCoord(tr.value.candidate)
  if (tr.value.archiveUpdated) {
    if (cur) list.push({ id: 'old', lng: cur[0], lat: cur[1], tone: 'mute', shape: 'hollow', label: '原标位', tip: '更新前的档案标位' })
    if (cand) list.push({ id: 'cur', lng: cand[0], lat: cand[1], tone: 'info', shape: 'circle', label: '现行', tip: '已更新的档案标位' })
  } else {
    if (cur) list.push({ id: 'cur', lng: cur[0], lat: cur[1], tone: 'info', shape: 'circle', label: '现行', tip: '当前档案标位' })
    if (cand) list.push({ id: 'cand', lng: cand[0], lat: cand[1], tone: 'ok', shape: 'hollow', label: '候选', tip: '拟更新标位' })
  }
  return list
})

const areas = computed(() => {
  if (!tr.value) return []
  const cur = parseCoord(tr.value.oldCoord)
  const cand = parseCoord(tr.value.candidate)
  if (!cur || !cand) return []
  return [
    { type: 'line', color: '#c07a34', path: [cur, cand], weight: 2, dash: '6 6' },
    { type: 'circle', lng: cur[0], lat: cur[1], radius: 260, color: '#006fff', fillOpacity: 0.1, label: '原标位影响范围' }
  ]
})

const legend = computed(() =>
  tr.value && tr.value.archiveUpdated
    ? [
        { text: '现行档案标位（已更新）', tone: 'info', round: true },
        { text: '原标位', tone: 'mute', round: true },
        { text: '影响范围', tone: 'mute', round: true }
      ]
    : [
        { text: '现行档案标位', tone: 'info', round: true },
        { text: '拟更新标位', tone: 'ok', round: true },
        { text: '影响范围', tone: 'mute', round: true }
      ]
)

const distText = computed(() => {
  const d = tr.value ? tr.value.distance : ''
  if (d === null || d === undefined || d === '') return '—'
  return /^[0-9.]+$/.test(String(d)) ? d + ' m' : String(d)
})

function batchName(id) {
  const b = batchById(id)
  return b ? b.name : '—'
}

const dialog = ref(false)
const dialogPass = ref(true)
const note = ref('')

function openConfirm(pass) {
  dialogPass.value = pass
  note.value = ''
  dialog.value = true
}

function submit() {
  if (!note.value.trim()) {
    ElMessage.warning('确认意见必填')
    return
  }
  const before = tr.value.oldCoord
  const r = confirmTransfer(tr.value.id, dialogPass.value, note.value)
  dialog.value = false
  if (r && r.status === 'confirmed') {
    ElMessage.success(`业务确认通过，档案标位已由 ${before} 更新为 ${r.candidate}`)
  } else {
    ElMessage.info('已记录业务确认驳回')
  }
}
</script>

<style scoped>
.sum-bar { display: flex; flex-wrap: wrap; gap: 10px 26px; align-items: center; margin-bottom: 12px; padding: 10px 14px; }
.sb-item { display: flex; align-items: center; gap: 8px; }
.sb-k { font-size: 12px; color: #8a99ad; flex: none; white-space: nowrap; }
.sb-v { font-size: 13px; color: #1f2d3d; }
.sb-note { flex-basis: 100%; font-size: 12px; color: #a6b3c4; border-top: 1px dashed #eef3fa; padding-top: 8px; }
.ev-row { padding: 7px 4px; border-bottom: 1px solid #eef3fa; font-size: 13px; }
.flow { list-style: none; margin: 0; padding: 0; }
.flow li { display: flex; gap: 10px; padding: 7px 0; position: relative; }
.flow li + li { border-top: 1px dashed #eef3fa; }
.f-dot { width: 9px; height: 9px; border-radius: 50%; background: #d7e0ee; margin-top: 6px; flex: none; }
.flow li.done .f-dot { background: #01b27b; }
.flow li.on .f-dot { background: #006fff; box-shadow: 0 0 0 4px rgba(0, 111, 255, .16); }
.f-t { font-size: 13px; color: #1f2d3d; }
.flow li.on .f-t { color: #1845a0; font-weight: 600; }
.f-d { font-size: 12px; color: #8a99ad; margin-top: 1px; }
</style>
