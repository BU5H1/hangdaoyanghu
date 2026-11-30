<template>
  <div class="page-wrap">
    <div class="toolbar-title">
      <span class="bar" />
      <h3>{{ title }}</h3>
      <span class="sub">专题图 · 地图与统计联动</span>
    </div>
    <div class="th-grid">
      <div class="panel map-panel">
        <svg viewBox="0 0 620 470" class="map-svg">
          <path :d="provincePath" fill="#eaf2ff" stroke="#8ab4ff" stroke-width="1.4" />
          <g>
            <circle v-for="(p, i) in points" :key="i" :cx="p.x" :cy="p.y" :r="p.r" :fill="p.color" fill-opacity="0.75" stroke="#fff" stroke-width="1" />
          </g>
        </svg>
        <div class="map-legend">
          <span v-for="l in legend" :key="l.label"><i :style="{ background: l.color }" />{{ l.label }}</span>
        </div>
      </div>
      <div class="panel side-panel">
        <div class="side-head">{{ title }}明细</div>
        <el-scrollbar height="calc(100vh - 330px)">
          <div v-for="(r, i) in list" :key="i" class="side-item">
            <div class="si-title">{{ r.name || r.unit || ('记录' + (i + 1)) }}</div>
            <div class="si-meta">{{ metaOf(r) }}</div>
          </div>
          <el-empty v-if="!list.length" description="暂无数据" :image-size="70" />
        </el-scrollbar>
      </div>
      <div class="panel chart-panel">
        <div ref="chart" class="chart" />
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import * as echarts from 'echarts'
import { statApi } from '../api'

const route = useRoute()
const list = ref([])
const chart = ref(null)
let inst = null

const titleMap = {
  project: '养护专项项目专题图',
  beacon: '航标专题图',
  patrol: '养护巡查专题图',
  scale: '养护尺度专题图',
  plan: '养护计划申报专题图'
}
const title = computed(() => titleMap[route.params.type] || '养护专题图')

const provincePath =
  'M196 44 L262 36 L318 58 L352 44 L410 62 L446 96 L470 150 L446 196 L470 240 L438 286 L456 330 L420 372 L372 392 L330 424 L286 412 L244 428 L206 398 L186 352 L196 306 L166 268 L186 226 L156 186 L176 142 L162 100 Z'

const seedPoints = [
  [222, 108], [268, 158], [316, 214], [356, 262], [240, 244], [300, 300], [386, 316],
  [246, 350], [336, 372], [292, 148], [286, 190], [330, 176], [366, 208], [388, 244]
]
const points = computed(() => {
  const colors = ['#006fff', '#01b27b', '#fac459', '#f56c6c']
  return list.value.slice(0, 14).map((r, i) => {
    const p = seedPoints[i % seedPoints.length]
    const v = Number(r.value || r.cnt || 1)
    return { x: p[0], y: p[1], r: 6 + Math.min(10, v), color: colors[i % colors.length] }
  })
})
const legend = [
  { label: '正常', color: '#006fff' },
  { label: '进行中', color: '#01b27b' },
  { label: '预警', color: '#fac459' }
]

const STATUS_TEXT = { 1: '未开工', 2: '实施中', 3: '已完工', 4: '已验收' }
function metaOf(r) {
  const parts = []
  if (r.unit) parts.push(r.unit)
  if (r.kind) parts.push(r.kind)
  if (r.status !== null && r.status !== undefined && r.status !== '') {
    parts.push(STATUS_TEXT[String(r.status)] || ('状态' + r.status))
  }
  if (r.value !== null && r.value !== undefined && r.value !== '') parts.push(r.value + ' 万')
  if (r.time) parts.push(String(r.time).slice(0, 10))
  return parts.join(' · ') || '—'
}

async function load() {
  try {
    const d = await statApi.thematic(route.params.type || 'project')
    list.value = (d && d.points) || (Array.isArray(d) ? d : [])
  } catch (e) {
    list.value = []
  }
  render()
}

function render() {
  if (!chart.value) return
  if (!inst) inst = echarts.init(chart.value)
  const names = list.value.slice(0, 8).map((r, i) => r.name || r.unit || '对象' + (i + 1))
  const values = list.value.slice(0, 8).map((r) => Number(r.value || r.cnt || 1))
  inst.setOption({
    grid: { left: 175, right: 30, top: 20, bottom: 20 },
    tooltip: {},
    xAxis: { type: 'value', axisLabel: { color: '#8aa0bf' }, splitLine: { lineStyle: { color: '#eef4ff' } } },
    yAxis: {
      type: 'category',
      data: names,
      axisLabel: { color: '#5b6f8c', fontSize: 11, width: 165, overflow: 'truncate' },
      axisLine: { lineStyle: { color: '#e2ebf9' } }
    },
    series: [{ type: 'bar', data: values, barWidth: 12, itemStyle: { color: '#2f8dff', borderRadius: [0, 3, 3, 0] } }]
  })
}

watch(() => route.params.type, load)
onMounted(load)
</script>

<style scoped>
.th-grid {
  display: grid;
  grid-template-columns: 1.35fr 300px 1fr;
  gap: 14px;
  height: calc(100vh - 190px);
}
.map-panel {
  position: relative;
  background: radial-gradient(circle at 50% 40%, #f6faff, #e9f2ff);
  padding: 0;
  overflow: hidden;
}
.map-svg {
  width: 100%;
  height: 100%;
}
.map-legend {
  position: absolute;
  left: 14px;
  bottom: 12px;
  display: flex;
  gap: 14px;
  font-size: 12px;
  color: #5b6f8c;
}
.map-legend i {
  display: inline-block;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  margin-right: 5px;
}
.side-panel {
  padding: 10px 12px;
}
.side-head {
  font-size: 14px;
  font-weight: 600;
  color: var(--brand-deep);
  margin-bottom: 8px;
}
.side-item {
  padding: 10px 8px;
  border-bottom: 1px dashed #eaf1fb;
}
.side-item:hover {
  background: #f5f9ff;
}
.si-title {
  font-size: 13px;
  color: #22385c;
  font-weight: 600;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.si-meta {
  font-size: 12px;
  color: #8aa0bf;
  margin-top: 4px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.chart-panel {
  padding: 12px;
}
.chart {
  width: 100%;
  height: 100%;
}
</style>
