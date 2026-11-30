<template>
  <div class="page-wrap">
    <el-breadcrumb separator="›" class="crumb">
      <el-breadcrumb-item>航道养护尺度动态管理</el-breadcrumb-item>
      <el-breadcrumb-item>监测站点管理</el-breadcrumb-item>
      <el-breadcrumb-item>监测数据断线补录</el-breadcrumb-item>
    </el-breadcrumb>

    <div class="page-head">
      <div>
        <h3>监测数据断线补录</h3>
        <div class="sub">数据缺失告警进入缺口工作区，按「选择方式 → 预览校验 → 提交复核」完成人工补录、断点续传、历史回填或插值补齐</div>
      </div>
      <div class="head-actions">
        <el-tag type="info" effect="plain">{{ SAMPLE_TAG }}</el-tag>
        <el-button size="default" :icon="Refresh" @click="refresh">刷新</el-button>
      </div>
    </div>

    <StationGapPanel
      :context="gapContext"
      @goto-repair="onRepair"
      @goto-quality="onQuality"
      @goto-result="onResult"
      @view-alarm="onViewAlarm"
      @clear-context="clearContext"
    />
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Refresh } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { SAMPLE_TAG } from '../mock/station-ops'
import StationGapPanel from './station/StationGapPanel.vue'

const route = useRoute()
const router = useRouter()

// 告警带入的上下文（站点 / 通道 / 要素 / 异常区间 / 缺口），从 query 读，刷新与分享链接都保留
const gapContext = ref(null)

function parseQuery() {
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
  } else {
    gapContext.value = null
  }
}
parseQuery()
watch(() => route.query, parseQuery)

function clearContext() {
  gapContext.value = null
  const q = Object.assign({}, route.query)
  delete q.alarm
  delete q.channel
  delete q.element
  delete q.from
  delete q.to
  delete q.gap
  router.replace({ path: route.path, query: q })
}

function onRepair(gapId) { router.push('/station-repair/' + gapId) }
function onResult(batchId) { router.push('/station-repair-result/' + batchId) }
function onQuality() {
  const q = Object.assign({}, route.query)
  delete q.alarm
  delete q.channel
  delete q.gap
  router.push({ path: '/station-quality-report', query: q })
}
function onViewAlarm(alarmId) {
  router.push({ path: '/station-manage', query: { tab: 'alarms', alarm: alarmId } })
}
function refresh() { ElMessage.success('已刷新当前页数据') }
</script>

<style scoped>
.crumb { margin-bottom: 8px; }
.sub { font-size: 12px; color: #7a8aa0; margin-top: 4px; max-width: 860px; line-height: 18px; }
</style>
