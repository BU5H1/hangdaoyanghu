<template>
  <div class="page-wrap">
    <el-breadcrumb separator="›" class="crumb">
      <el-breadcrumb-item>航道养护尺度动态管理</el-breadcrumb-item>
      <el-breadcrumb-item>监测站点管理</el-breadcrumb-item>
      <el-breadcrumb-item>监测站点综合管理</el-breadcrumb-item>
    </el-breadcrumb>

    <div class="page-head">
      <div>
        <h3>监测站点综合管理</h3>
        <div class="sub">六类监测站点的地图监控、名录档案、历史资料与异常告警；档案启停、设备在线、通信状态、数据质量分别独立表达</div>
      </div>
      <div class="head-actions">
        <span class="role-lab">演示权限</span>
        <el-select v-model="permState.role" size="default" style="width: 150px">
          <el-option v-for="r in ROLES" :key="r.value" :label="r.label" :value="r.value" />
        </el-select>
        <el-tag type="info" effect="plain">{{ SAMPLE_TAG }}</el-tag>
        <el-button size="default" :icon="Refresh" @click="refresh">刷新</el-button>
      </div>
    </div>

    <el-tabs v-model="innerTab" type="card" class="inner-tabs" @tab-change="onInnerTab">
      <el-tab-pane label="地图监控" name="map" />
      <el-tab-pane label="站点名录" name="directory" />
      <el-tab-pane label="历史资料" name="history" />
      <el-tab-pane label="异常告警" name="alarms" />
    </el-tabs>

    <StationMapPanel
      v-if="innerTab === 'map'"
      :station-id="stationId"
      :locate="locateTarget"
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
import { ROLES, SAMPLE_TAG, permState, stationById } from '../mock/station-ops'
import StationMapPanel from './station/StationMapPanel.vue'
import StationDirectoryPanel from './station/StationDirectoryPanel.vue'
import StationHistoryPanel from './station/StationHistoryPanel.vue'
import StationAlarmPanel from './station/StationAlarmPanel.vue'
import StationDetailDrawer from './StationDetailDrawer.vue'

const route = useRoute()
const router = useRouter()

const INNER = ['map', 'directory', 'history', 'alarms']
const innerTab = ref('map')
// 名录「地图定位」：切到地图页把地图移动到该站点（{ id, at } 每次点击都变化）
const locateTarget = ref(null)
const stationId = ref('')
const highlightId = ref('')
const detailVisible = ref(false)
const detailStationId = ref('')
const dirRef = ref(null)

function parseQuery() {
  const tab = String(route.query.tab || 'map')
  innerTab.value = INNER.includes(tab) ? tab : 'map'
  stationId.value = String(route.query.station || '')
  if (route.query.highlightAt) highlightId.value = String(route.query.station || '')
}
parseQuery()
watch(() => route.query, parseQuery)

function syncQuery(extra) {
  const q = Object.assign({}, route.query, { tab: innerTab.value }, extra || {})
  Object.keys(q).forEach((k) => { if (q[k] === '' || q[k] === undefined || q[k] === null) delete q[k] })
  router.replace({ path: route.path, query: q })
}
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
  locateTarget.value = { id, at: Date.now() }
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
// 数据缺失告警「查看缺口」：跳到独立的断线补录工作台，并带上站点 / 通道 / 要素 / 异常区间
function onAlarmGap(ctx) {
  router.push({
    path: '/station-gap',
    query: {
      alarm: ctx.alarmId, station: ctx.stationId, channel: ctx.channelId,
      element: ctx.element, from: String(ctx.from), to: String(ctx.to), gap: ctx.gapId || ''
    }
  })
}
function refresh() { ElMessage.success('已刷新当前页数据') }
</script>

<style scoped>
.crumb { margin-bottom: 8px; }
.sub { font-size: 12px; color: #7a8aa0; margin-top: 4px; max-width: 860px; line-height: 18px; }
.head-actions .role-lab { font-size: 12px; color: #6b7c92; }
.inner-tabs { margin-top: 4px; margin-bottom: 8px; }
.inner-tabs :deep(.el-tabs__header) { margin-bottom: 10px; }
</style>
