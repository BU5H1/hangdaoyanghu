<template>
  <div class="page-wrap">
    <el-breadcrumb separator="›" class="crumb">
      <el-breadcrumb-item>航道养护尺度动态管理</el-breadcrumb-item>
      <el-breadcrumb-item>监测站点管理</el-breadcrumb-item>
      <el-breadcrumb-item>{{ outerTab === 'gap' ? '监测数据断线补录' : '监测站点综合管理' }}</el-breadcrumb-item>
    </el-breadcrumb>

    <div class="page-head">
      <div>
        <h3>{{ outerTab === 'gap' ? '监测数据断线补录' : '监测站点综合管理' }}</h3>
        <div class="sub">
          {{ outerTab === 'gap'
            ? '数据缺失告警进入缺口工作区，按「选择方式 → 预览校验 → 提交复核」完成补录、续传、回填或插值补齐'
            : '六类监测站点的地图监控、名录档案、历史资料与异常告警；档案启停、设备在线、通信状态、数据质量分别独立表达' }}
        </div>
      </div>
      <div class="head-actions">
        <el-tag type="info" effect="plain">{{ SAMPLE_TAG }}</el-tag>
        <el-button size="default" :icon="Refresh" @click="refresh">刷新</el-button>
      </div>
    </div>

    <el-tabs v-model="outerTab" class="outer-tabs" @tab-change="onOuterTab">
      <el-tab-pane label="监测站点综合管理" name="manage" />
      <el-tab-pane label="监测数据断线补录" name="gap" />
    </el-tabs>

    <template v-if="outerTab === 'manage'">
      <el-tabs v-model="innerTab" type="card" class="inner-tabs" @tab-change="onInnerTab">
        <el-tab-pane label="地图监控" name="map" />
        <el-tab-pane label="站点名录" name="directory" />
        <el-tab-pane label="历史资料" name="history" />
        <el-tab-pane label="异常告警" name="alarms" />
      </el-tabs>

      <StationMapPanel
        v-if="innerTab === 'map'"
        :station-id="stationId"
        @goto="onMapGoto"
        @video="onVideo"
        @detail="onDetail"
      />
      <StationDirectoryPanel
        v-else-if="innerTab === 'directory'"
        ref="dirRef"
        :highlight-id="highlightId"
        @view="onDetailById"
        @locate="onLocate"
        @saved="onSaved"
      />
      <StationHistoryPanel
        v-else-if="innerTab === 'history'"
        :station-id="stationId"
        @goto-batch="onGotoBatch"
      />
      <StationAlarmPanel v-else-if="innerTab === 'alarms'" @goto-gap="onAlarmGap" />
    </template>

    <StationGapPanel
      v-else
      :context="gapContext"
      @goto-repair="onRepair"
      @goto-quality="onQuality"
      @goto-result="onResult"
      @view-alarm="onViewAlarm"
    />

    <StationDetailDrawer
      v-model:visible="detailVisible"
      :station-id="detailStationId"
      @edit="onEditFromDrawer"
    />
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Refresh } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { SAMPLE_TAG, stationById } from '../mock/station-ops'
import StationMapPanel from './station/StationMapPanel.vue'
import StationDirectoryPanel from './station/StationDirectoryPanel.vue'
import StationHistoryPanel from './station/StationHistoryPanel.vue'
import StationAlarmPanel from './station/StationAlarmPanel.vue'
import StationGapPanel from './station/StationGapPanel.vue'
import StationDetailDrawer from './StationDetailDrawer.vue'

const route = useRoute()
const router = useRouter()

const INNER = ['map', 'directory', 'history', 'alarms']
const outerTab = ref('manage')
const innerTab = ref('map')
const stationId = ref('')
const highlightId = ref('')
const detailVisible = ref(false)
const detailStationId = ref('')
const gapContext = ref(null)
const dirRef = ref(null)

function parseQuery() {
  const tab = String(route.query.tab || 'map')
  if (tab === 'gap') { outerTab.value = 'gap'; innerTab.value = 'map' }
  else { outerTab.value = 'manage'; innerTab.value = INNER.includes(tab) ? tab : 'map' }
  stationId.value = String(route.query.station || '')
  if (route.query.alarm) {
    gapContext.value = {
      alarmId: String(route.query.alarm),
      stationId: String(route.query.station || ''),
      channelId: String(route.query.channel || ''),
      element: String(route.query.element || ''),
      from: Number(route.query.from || 0),
      to: Number(route.query.to || 0),
      gapId: String(route.query.gap || '')
    }
  } else if (!gapContext.value) {
    gapContext.value = null
  }
  if (route.query.highlightAt) highlightId.value = String(route.query.station || '')
}
parseQuery()
watch(() => route.query, parseQuery)

function syncQuery(extra) {
  const q = Object.assign({}, route.query, { tab: outerTab.value === 'gap' ? 'gap' : innerTab.value }, extra || {})
  Object.keys(q).forEach((k) => { if (q[k] === '' || q[k] === undefined || q[k] === null) delete q[k] })
  router.replace({ path: route.path, query: q })
}
function onOuterTab() { syncQuery() }
function onInnerTab() { highlightId.value = ''; syncQuery() }

function onMapGoto(payload) {
  if (payload.tab) { innerTab.value = payload.tab; stationId.value = payload.stationId || stationId.value; syncQuery({ station: stationId.value }) }
}
function onVideo(id) { router.push('/station-video/' + id) }
function onDetail(payload) {
  detailStationId.value = payload.stationId
  detailVisible.value = true
}
function onDetailById(id) { detailStationId.value = id; detailVisible.value = true }
function onLocate(id) {
  const st = stationById(id)
  if (st && st.pendingLocation) { ElMessage.warning('该站点尚未登记有效坐标，无法地图定位'); return }
  innerTab.value = 'map'
  stationId.value = id
  syncQuery({ station: id })
}
function onSaved(id) {
  innerTab.value = 'directory'
  highlightId.value = id
  syncQuery({ station: '' })
  ElMessage.success('档案已保存：' + id)
}
function onEditFromDrawer(id) {
  detailVisible.value = false
  innerTab.value = 'directory'
  syncQuery()
  setTimeout(() => { if (dirRef.value) dirRef.value.openEdit(id) }, 60)
}
function onGotoBatch(batchId) { router.push('/station-repair-result/' + batchId) }
function onAlarmGap(ctx) {
  outerTab.value = 'gap'
  gapContext.value = ctx
  syncQuery({ tab: 'gap', alarm: ctx.alarmId, station: ctx.stationId, channel: ctx.channelId, element: ctx.element, from: String(ctx.from), to: String(ctx.to), gap: ctx.gapId || '' })
}
function onRepair(gapId) { router.push('/station-repair/' + gapId) }
function onResult(batchId) { router.push('/station-repair-result/' + batchId) }
function onQuality() { router.push('/station-quality-report') }
function onViewAlarm(alarmId) {
  outerTab.value = 'manage'
  innerTab.value = 'alarms'
  gapContext.value = null
  syncQuery({ tab: 'alarms', alarm: '', station: '', channel: '', element: '', from: '', to: '', gap: '' })
}
function refresh() {
  innerTab.value = innerTab.value
  ElMessage.success('已刷新当前页数据')
}
</script>

<style scoped>
.crumb { margin-bottom: 8px; }
.sub { font-size: 12px; color: #7a8aa0; margin-top: 4px; max-width: 860px; line-height: 18px; }
.outer-tabs { margin-top: 4px; }
.outer-tabs :deep(.el-tabs__header) { margin-bottom: 8px; }
.inner-tabs { margin-bottom: 8px; }
.inner-tabs :deep(.el-tabs__header) { margin-bottom: 10px; }
</style>
