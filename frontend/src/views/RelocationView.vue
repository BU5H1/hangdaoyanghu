<template>
  <div class="page-wrap" v-if="sug">
    <div class="tt-head" style="flex-wrap: wrap">
      <span class="bar"></span>
      <h3>移标建议</h3>
      <span class="sub">{{ sug.beaconName }}（{{ sug.beaconNo }}）· <span class="mono">{{ sug.id }}</span></span>
      <el-tag size="small" :type="sug.status === 'adopted' ? 'success' : sug.status === 'returned' ? 'warning' : sug.status === 'rejected' ? 'info' : 'primary'">
        {{ statusText }}
      </el-tag>
      <span class="sp"></span>
      <el-button text @click="router.push(`/beacon-depth/${sug.beaconId}`)"><el-icon><Back /></el-icon> 返回水深比对</el-button>
    </div>

    <div class="panel sum-bar">
      <div class="sb-item">
        <span class="sb-k">原航标</span>
        <span class="sb-v">{{ sug.beaconName }} <span class="mono">{{ sug.beaconNo }}</span></span>
      </div>
      <div class="sb-item">
        <span class="sb-k">建议状态</span>
        <el-tag size="small" :type="statusTone">{{ statusText }}</el-tag>
      </div>
      <div class="sb-item">
        <span class="sb-k">来源测次</span>
        <span class="sb-v inline-link" @click="router.push(`/beacon-depth/${sug.beaconId}`)">{{ baseName }} → {{ cmpName }}</span>
      </div>
      <div class="sb-item wide">
        <span class="sb-k">评估结论</span>
        <span class="sb-v">{{ sug.conclusion }}</span>
      </div>
      <div class="sb-note">
        评估依据 {{ baseName }} → {{ cmpName }}；适用规则 {{ sug.ruleId }} · {{ sug.ruleVersion }}；建议未生效，正式标位以业务确认结果为准。
      </div>
    </div>

    <div class="panel flow-bar">
      <template v-for="(s, i) in flowSteps" :key="s.key">
        <span class="fb-step" :class="{ on: i === flowIndex, done: i < flowIndex }">{{ s.text }}</span>
        <span v-if="i < flowSteps.length - 1" class="fb-sep">›</span>
      </template>
      <span class="sp"></span>
      <span v-if="sug.transferRequestId" class="inline-link mono" @click="goTransfer">{{ sug.transferRequestId }}</span>
      <span v-else class="hint">采纳后生成转移位申请单</span>
    </div>

    <div v-if="sug.status === 'adopted'" class="notice info" style="margin-bottom: 12px">
      <span>
        已采纳并生成转移位申请
        <span class="inline-link mono" @click="goTransfer">{{ sug.transferRequestId }}</span>
        （沿用建议编号 {{ sug.id }} 与 {{ evidence.length }} 条证据；档案待业务确认后更新）
      </span>
    </div>

    <div class="split-2" style="grid-template-columns: 1.25fr 1fr">
      <div class="panel">
        <div class="panel-head">
          <span class="t">标位示意</span>
          <span class="sp"></span>
          <el-radio-group v-model="viewMode" size="small">
            <el-radio-button label="overlay">叠加</el-radio-button>
            <el-radio-button label="side">并排</el-radio-button>
          </el-radio-group>
        </div>
        <SurveyMap
          v-if="viewMode === 'overlay'"
          :markers="markers"
          :areas="areas"
          height="calc(100vh - 420px)"
          :legend="legend"
          @pick="() => {}"
        />
        <div v-else class="side-maps">
          <div v-for="m in sideMaps" :key="m.key">
            <div class="side-cap">{{ m.title }}</div>
            <SurveyMap
              :markers="m.markers"
              :areas="[]"
              :center="m.center"
              :zoom="m.zoom"
              :fit="false"
              height="calc((100vh - 470px) / 2)"
              :legend="[]"
              @pick="() => {}"
            />
          </div>
        </div>
        <div class="kv" style="margin-top: 10px; font-size: 12px">
          <span class="k">当前设标点</span><span class="v mono">{{ sug.beaconNo }} · {{ currentCoord }}</span>
          <span class="k">候选位置</span><span class="v mono">{{ sug.candidate }}</span>
        </div>
        <div v-if="viewMode === 'side'" class="hint">并排模式：上图以当前设标点为中心、下图以候选位置为中心（zoom 15），两张图各自可缩放。</div>
      </div>

      <div>
        <div class="panel">
          <div class="panel-head"><span class="t">调整方案</span></div>
          <div class="kv">
            <span class="k">拟调整方向</span><span class="v">{{ sug.direction }}</span>
            <span class="k">拟调整位置</span><span class="v mono">{{ sug.candidate }}</span>
            <span class="k">位移距离</span><span class="v">{{ distText }}</span>
            <span class="k">评估理由</span><span class="v wrap">{{ sug.reason }}</span>
            <span class="k">影响范围</span><span class="v wrap">{{ sug.impact }}</span>
            <span class="k">适用规则</span><span class="v">{{ sug.ruleId }} · {{ sug.ruleVersion }}</span>
            <span class="k">来源测次</span>
            <span class="v">
              <span class="inline-link" @click="router.push(`/beacon-depth/${sug.beaconId}`)">{{ baseName }} → {{ cmpName }}</span>
            </span>
            <span class="k">生成时间</span><span class="v">{{ sug.createdAt }}</span>
          </div>
        </div>

        <div class="panel">
          <div class="panel-head">
            <span class="t">证据列表</span>
            <span class="sp"></span>
            <span class="muted">{{ evidence.length }} 条</span>
          </div>
          <div v-for="e in evidence" :key="e.id" class="ev-row" @click="gotoEvidence">
            <el-tag size="small" :type="e.type === 'measured' ? 'success' : e.type === 'derived' ? 'warning' : 'info'">
              {{ dLabel('EVIDENCE_TYPE', e.type) }}
            </el-tag>
            <span style="margin-left: 6px">{{ e.label }}</span>
            <span class="muted" style="font-size: 12px; margin-left: 6px">{{ e.depth.toFixed(2) }} m</span>
          </div>
          <div v-if="!evidence.length" class="hint">暂无证据</div>
        </div>

        <div v-if="sug.reviewer" class="panel">
          <div class="panel-head"><span class="t">复核记录</span></div>
          <div class="kv">
            <span class="k">复核人</span><span class="v">{{ sug.reviewer }}</span>
            <span class="k">复核时间</span><span class="v">{{ sug.reviewedAt }}</span>
            <span class="k">复核意见</span><span class="v">{{ sug.reviewNote || '—' }}</span>
          </div>
        </div>
      </div>
    </div>

    <div class="panel stage-acts">
      <template v-if="sug.status === 'toReview'">
        <template v-if="can('relocation')">
          <el-button type="primary" @click="openAction('adopt')">采纳</el-button>
          <el-button @click="openAction('return')">退回补测</el-button>
          <el-button @click="openAction('reject')">不采纳</el-button>
        </template>
        <span v-else class="hint">采纳 / 退回 / 不采纳由航道航标科或技术复核岗执行</span>
      </template>
      <template v-else>
        <span class="hint">当前状态：{{ statusText }}，不再提供复核动作。</span>
        <span class="sp"></span>
        <template v-if="canTransfer">
          <el-button type="primary" @click="goTransfer">进入转移位申请</el-button>
        </template>
        <span v-else class="hint">转移位申请由航道航标科或技术复核岗发起</span>
      </template>
    </div>

    <el-dialog v-model="actionDialog" :title="actionTitle" width="520px">
      <div class="hint" style="margin-bottom: 10px">{{ actionHint }}</div>
      <el-input v-model="actionNote" type="textarea" :rows="3" placeholder="理由（必填）" />
      <template #footer>
        <el-button @click="actionDialog = false">取消</el-button>
        <el-button type="primary" @click="doAction">确认</el-button>
      </template>
    </el-dialog>
  </div>

  <div v-else class="page-wrap">
    <div class="panel empty-box"><div>未找到该移标建议</div></div>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import SurveyMap from '../components/SurveyMap.vue'
import {
  BEACONS,
  RELOCATION_SUGGESTIONS,
  batchById,
  dLabel,
  ensureTransferOf,
  evidenceOf,
  relocationById,
  reviewRelocation,
  useBeaconRole
} from '../mock/beacon-ops'

const route = useRoute()
const router = useRouter()
const { can } = useBeaconRole()

const sug = computed(() => RELOCATION_SUGGESTIONS.find((r) => r.id === route.params.id) || relocationById(route.params.id) || null)
const beacon = computed(() => BEACONS.find((b) => b.id === (sug.value && sug.value.beaconId)) || null)
const evidence = computed(() => (sug.value ? evidenceOf(sug.value.beaconId) : []))
const viewMode = ref('overlay')
const actionDialog = ref(false)
const actionKind = ref('adopt')
const actionNote = ref('')

const statusText = computed(() => {
  if (!sug.value) return ''
  return (
    {
      toReview: '待复核',
      adopted: '已采纳',
      confirmed: '已确认 · 档案已更新',
      returned: '退回补测',
      rejected: '不采纳',
      transferRejected: '业务确认驳回'
    }[sug.value.status] || sug.value.status
  )
})

const statusTone = computed(() => {
  const st = sug.value ? sug.value.status : ''
  if (st === 'confirmed' || st === 'adopted') return 'success'
  if (st === 'returned') return 'warning'
  if (st === 'rejected' || st === 'transferRejected') return 'info'
  return 'primary'
})

const canTransfer = computed(() => can('transferApply'))

const distText = computed(() => {
  const d = sug.value ? sug.value.distance : ''
  if (d === null || d === undefined || d === '') return '—'
  return /^[0-9.]+$/.test(String(d)) ? d + ' m' : String(d)
})

const flowSteps = [
  { key: 'sug', text: '建议生成' },
  { key: 'review', text: '技术复核' },
  { key: 'transfer', text: '转移位申请' },
  { key: 'confirm', text: '业务确认' },
  { key: 'archive', text: '档案更新' }
]
const flowIndex = computed(() => {
  const st = sug.value ? sug.value.status : ''
  if (st === 'confirmed') return 4
  if (st === 'transferRejected') return 3
  if (st === 'adopted') return 2
  return 1
})

const actionTitle = computed(() => ({ adopt: '采纳建议', return: '退回补测', reject: '不采纳建议' }[actionKind.value]))
const actionHint = computed(() => ({
  adopt: '采纳后生成转移位申请，正式标位仍需业务流程确认，不会直接修改航标档案。',
  return: '退回补测后记录理由，可回到水深比对工作区重新选择测次。',
  reject: '不采纳后记录理由，建议保留可追溯。'
}[actionKind.value]))

const baseName = computed(() => (sug.value && batchById(sug.value.baseBatchId) ? batchById(sug.value.baseBatchId).name : '—'))
const cmpName = computed(() => (sug.value && batchById(sug.value.compareBatchId) ? batchById(sug.value.compareBatchId).name : '—'))
const currentCoord = computed(() => (beacon.value ? beacon.value.coord : '—'))

function parseCoord(c) {
  const p = String(c || '').split(',')
  if (p.length < 2) return null
  return [Number(p[0]), Number(p[1])]
}

const markers = computed(() => {
  const list = []
  const cur = parseCoord(currentCoord.value)
  const cand = parseCoord(sug.value && sug.value.candidate)
  if (cur) list.push({ id: 'cur', lng: cur[0], lat: cur[1], tone: 'info', shape: 'circle', label: '现行', tip: '当前设标点' })
  if (cand) list.push({ id: 'cand', lng: cand[0], lat: cand[1], tone: 'ok', shape: 'hollow', label: '候选', tip: '拟调整位置' })
  return list
})

const sideMaps = computed(() => {
  const out = []
  const cur = parseCoord(currentCoord.value)
  const cand = parseCoord(sug.value && sug.value.candidate)
  if (cur) {
    out.push({
      key: 'cur',
      title: '当前设标点 · ' + (sug.value ? sug.value.beaconNo : ''),
      center: [cur[1], cur[0]],
      zoom: 15,
      markers: [{ id: 'cur', lng: cur[0], lat: cur[1], tone: 'info', shape: 'circle', label: '现行', tip: '当前设标点' }]
    })
  }
  if (cand) {
    out.push({
      key: 'cand',
      title: '候选位置 · ' + (sug.value ? sug.value.direction + ' ' + distText.value : ''),
      center: [cand[1], cand[0]],
      zoom: 15,
      markers: [{ id: 'cand', lng: cand[0], lat: cand[1], tone: 'ok', shape: 'hollow', label: '候选', tip: '拟调整位置' }]
    })
  }
  return out
})

const areas = computed(() => {
  if (!sug.value) return []
  const cur = parseCoord(currentCoord.value)
  const cand = parseCoord(sug.value.candidate)
  if (!cur || !cand) return []
  const list = [{ type: 'line', color: '#c07a34', path: [cur, cand], weight: 2, dash: '6 6' }]
  list.push({ type: 'circle', lng: cur[0], lat: cur[1], radius: 260, color: '#006fff', fillOpacity: 0.1, label: '影响范围' })
  return list
})

const legend = [
  { text: '现行标位', tone: 'info', round: true },
  { text: '候选标位', tone: 'ok', round: true },
  { text: '影响范围', tone: 'mute', round: true }
]

function gotoEvidence() {
  router.push(`/beacon-depth/${sug.value.beaconId}`)
}

function goTransfer() {
  const t = ensureTransferOf(sug.value)
  if (!t) {
    ElMessage.warning('请先采纳建议后再发起转移位申请')
    return
  }
  router.push(`/transfer/${t.id}`)
}

function openAction(kind) {
  actionKind.value = kind
  actionNote.value = ''
  actionDialog.value = true
}

function doAction() {
  if (!actionNote.value.trim()) {
    ElMessage.warning('理由必填')
    return
  }
  reviewRelocation(sug.value.id, actionKind.value, actionNote.value)
  actionDialog.value = false
  ElMessage.success(
    actionKind.value === 'adopt' ? '移标建议已采纳，已生成转移位申请' : actionKind.value === 'return' ? '已退回补测' : '已记录不采纳'
  )
}
</script>

<style scoped>
.sum-bar { display: flex; flex-wrap: wrap; gap: 10px 26px; align-items: center; margin-bottom: 10px; padding: 10px 14px; }
.sb-item { display: flex; align-items: center; gap: 8px; }
.sb-item.wide { flex: 1; min-width: 280px; }
.sb-k { font-size: 12px; color: #8a99ad; flex: none; white-space: nowrap; }
.sb-v { font-size: 13px; color: #1f2d3d; }
.sb-note { flex-basis: 100%; font-size: 12px; color: #a6b3c4; border-top: 1px dashed #eef3fa; padding-top: 8px; }
.flow-bar { display: flex; align-items: center; gap: 8px; margin-bottom: 12px; padding: 8px 14px; }
.fb-step { font-size: 12px; color: #a6b3c4; }
.fb-step.done { color: #01b27b; }
.fb-step.on { color: #1845a0; font-weight: 600; }
.fb-sep { color: #cfd9e6; font-size: 12px; }
.side-maps { display: flex; flex-direction: column; gap: 8px; }
.side-cap { font-size: 12px; color: #8a99ad; margin-bottom: 4px; }
.kv .v.wrap { white-space: normal; line-height: 1.6; }
.ev-row { padding: 7px 4px; border-bottom: 1px solid #eef3fa; cursor: pointer; font-size: 13px; }
.ev-row:hover { background: #f7fafd; }
</style>
