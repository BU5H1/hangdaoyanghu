<template>
  <div class="page-wrap">
    <div class="toolbar-title">
      <span class="bar" />
      <h3>统计分析</h3>
      <span class="sub">养护计划 / 应急抢通 / 自定义报表</span>
    </div>
    <el-tabs v-model="tab" class="report-tabs">
      <el-tab-pane label="养护计划统计" name="plan">
        <div class="rep-grid">
          <div class="panel"><div ref="planChart" class="chart" /></div>
          <div class="panel"><div ref="monthChart" class="chart" /></div>
        </div>
        <div class="panel">
          <el-table :data="planRows" stripe height="280">
            <el-table-column prop="name" label="计划名称" show-overflow-tooltip />
            <el-table-column prop="unitName" label="管理单位" width="200" show-overflow-tooltip />
            <el-table-column prop="year" label="年度" width="90" />
            <el-table-column prop="amount" label="金额(万元)" width="130" />
            <el-table-column prop="statusLabel" label="状态" width="100" />
          </el-table>
        </div>
      </el-tab-pane>

      <el-tab-pane label="应急抢通统计" name="emergency">
        <div class="rep-grid">
          <div class="panel"><div ref="emChart" class="chart" /></div>
          <div class="panel"><div ref="emPie" class="chart" /></div>
        </div>
        <div class="panel">
          <el-table :data="emRows" stripe height="280">
            <el-table-column prop="name" label="工程名称" show-overflow-tooltip />
            <el-table-column prop="dutyDept" label="责任部门" width="150" />
            <el-table-column prop="actualAmount" label="实际经费(万元)" width="150" />
            <el-table-column prop="statusLabel" label="状态" width="100" />
            <el-table-column prop="nodeStatus" label="项目节点" width="140" />
          </el-table>
        </div>
      </el-tab-pane>

      <el-tab-pane label="自定义报表" name="custom">
        <div class="panel">
          <div class="table-actions">
            <span class="hint">船舶基础数据台账（多字段，支持导出 CSV）</span>
            <el-button type="primary" :icon="Download" @click="exportCustom">导出报表</el-button>
          </div>
          <el-table :data="customRows" stripe height="480">
            <el-table-column type="index" label="序号" width="60" />
            <el-table-column v-for="c in customCols" :key="c.prop" :prop="c.prop" :label="c.label" min-width="130" show-overflow-tooltip />
          </el-table>
        </div>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script setup>
import { nextTick, onMounted, ref, watch } from 'vue'
import * as echarts from 'echarts'
import { Download } from '@element-plus/icons-vue'
import { statApi, crud } from '../api'
import { getModule } from '../config/modules'

const tab = ref('plan')
const planRows = ref([])
const emRows = ref([])
const customRows = ref([])
const customCols = ref([])
const planChart = ref(null)
const monthChart = ref(null)
const emChart = ref(null)
const emPie = ref(null)
const insts = {}

const axis = {
  axisLine: { lineStyle: { color: '#dfe9f8' } },
  axisLabel: { color: '#8aa0bf', fontSize: 11 },
  splitLine: { lineStyle: { color: '#f0f5fd' } }
}
const title = (text) => ({ text, left: 12, top: 6, textStyle: { fontSize: 13, color: '#1845a0' } })

function draw(key, el, option) {
  if (!el) return
  if (!insts[key]) insts[key] = echarts.init(el)
  insts[key].setOption(option, true)
}

const statusLabel = (s) => ({ 0: '未开始', 1: '执行中', 2: '已完成', 3: '已验收' }[String(s)] || s)

async function loadPlan() {
  let d = {}
  try {
    d = await statApi.plan()
  } catch (e) {
    d = {}
  }
  const buckets = d.byYear || []
  const spec = d.specByMonth || []
  const routine = d.routineByMonth || []
  const months = Array.from(new Set([...spec, ...routine].map((r) => r.y + '-' + String(r.m).padStart(2, '0')))).sort()
  const pick = (arr, m) => {
    const [y, mm] = m.split('-').map(Number)
    const hit = arr.find((r) => Number(r.y) === y && Number(r.m) === mm)
    return hit ? hit.cnt : 0
  }
  await nextTick()
  draw('plan', planChart.value, {
    title: title('年度养护计划金额(万元)'),
    grid: { left: 60, right: 24, top: 56, bottom: 30 },
    tooltip: { trigger: 'axis' },
    xAxis: { type: 'category', data: buckets.map((b) => b.name), ...axis },
    yAxis: { type: 'value', ...axis },
    series: [{ type: 'bar', data: buckets.map((b) => b.value), barWidth: 26, itemStyle: { color: '#006fff', borderRadius: [3, 3, 0, 0] } }]
  })
  draw('month', monthChart.value, {
    title: title('专项 / 例行项目月度数量'),
    grid: { left: 46, right: 24, top: 56, bottom: 30 },
    tooltip: { trigger: 'axis' },
    legend: { right: 10, top: 8, textStyle: { fontSize: 11, color: '#5b6f8c' } },
    xAxis: { type: 'category', data: months, ...axis },
    yAxis: { type: 'value', ...axis },
    series: [
      { name: '专项', type: 'line', smooth: true, data: months.map((m) => pick(spec, m)), itemStyle: { color: '#006fff' } },
      { name: '例行', type: 'line', smooth: true, data: months.map((m) => pick(routine, m)), itemStyle: { color: '#01b27b' } }
    ]
  })
  try {
    const p = await crud.page('plan/budget', { pageNum: 1, pageSize: 8 })
    planRows.value = (p.records || []).map((r) => ({ ...r, statusLabel: statusLabel(r.status) }))
  } catch (e) {
    planRows.value = []
  }
}

async function loadEmergency() {
  let d = {}
  try {
    d = await statApi.emergency()
  } catch (e) {
    d = {}
  }
  const byUnit = d.taskByUnit || []
  const byStatus = d.taskByStatus || []
  await nextTick()
  draw('em', emChart.value, {
    title: title('各单位应急任务数'),
    grid: { left: 130, right: 30, top: 56, bottom: 24 },
    tooltip: {},
    xAxis: { type: 'value', ...axis },
    yAxis: { type: 'category', data: byUnit.map((u) => u.name), axisLabel: { color: '#5b6f8c', fontSize: 10 }, axisLine: { lineStyle: { color: '#dfe9f8' } } },
    series: [{ type: 'bar', data: byUnit.map((u) => u.cnt), barWidth: 12, itemStyle: { color: '#01b27b', borderRadius: [0, 3, 3, 0] } }]
  })
  draw('emPie', emPie.value, {
    title: title('应急任务状态分布'),
    tooltip: { trigger: 'item' },
    legend: { bottom: 6, textStyle: { fontSize: 11, color: '#5b6f8c' } },
    series: [
      {
        type: 'pie',
        radius: ['40%', '62%'],
        center: ['50%', '52%'],
        label: { fontSize: 11, color: '#5b6f8c', formatter: '{b}: {c}' },
        data: byStatus.map((s) => ({ name: statusLabel(s.name), value: s.cnt }))
      }
    ]
  })
  try {
    const p = await crud.page('em/task', { pageNum: 1, pageSize: 8 })
    emRows.value = (p.records || []).map((r) => ({ ...r, statusLabel: statusLabel(r.status) }))
  } catch (e) {
    emRows.value = []
  }
}

async function loadCustom() {
  const m = getModule('biz_vessel')
  customCols.value = ((m && m.columns) || []).slice(0, 16)
  try {
    const d = await crud.page('report/custom', { pageNum: 1, pageSize: 200 })
    customRows.value = d.records || []
  } catch (e) {
    customRows.value = []
  }
}

function exportCustom() {
  const cols = customCols.value
  const head = cols.map((c) => c.label).join(',')
  const body = customRows.value
    .map((r) => cols.map((c) => '"' + String(r[c.prop] ?? '').replace(/"/g, '""') + '"').join(','))
    .join('\n')
  const blob = new Blob(['\ufeff' + head + '\n' + body], { type: 'text/csv;charset=utf-8' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = '自定义报表.csv'
  a.click()
}

watch(tab, (v) => {
  if (v === 'plan') loadPlan()
  if (v === 'emergency') loadEmergency()
  if (v === 'custom') loadCustom()
})
onMounted(() => {
  loadPlan()
  loadEmergency()
})
</script>

<style scoped>
.report-tabs :deep(.el-tabs__header) {
  margin-bottom: 12px;
}
.rep-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
  margin-bottom: 14px;
}
.chart {
  height: 260px;
}
.table-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}
.hint {
  font-size: 12px;
  color: #8aa0bf;
}
</style>
