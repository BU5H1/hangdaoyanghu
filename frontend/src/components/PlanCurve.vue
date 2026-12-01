<template>
  <div ref="el" class="curve" :style="{ height: height }"></div>
</template>

<script setup>
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import * as echarts from 'echarts'

const props = defineProps({
  data: { type: Object, default: () => ({ months: [], planned: [], reported: [], accepted: [], unit: '', hasPhasedPlan: true }) },
  height: { type: String, default: '260px' }
})
const el = ref(null)
let chart = null

function option() {
  const d = props.data
  const series = [
    { name: '计划量（累计）', type: 'line', smooth: false, symbol: 'none', data: d.planned, lineStyle: { type: 'dashed', width: 2, color: '#8a99ad' }, itemStyle: { color: '#8a99ad' } },
    { name: '已报量（累计）', type: 'line', smooth: false, symbolSize: 5, data: d.reported, lineStyle: { width: 2, color: '#4b89ff' }, itemStyle: { color: '#4b89ff' } },
    { name: '已验收量（累计）', type: 'line', smooth: false, symbolSize: 5, data: d.accepted, lineStyle: { width: 2, color: '#01b27b' }, itemStyle: { color: '#01b27b' }, areaStyle: { color: 'rgba(1,178,123,0.06)' } }
  ]
  if (!d.hasPhasedPlan) series.shift()
  return {
    grid: { left: 46, right: 16, top: 34, bottom: 28 },
    tooltip: {
      trigger: 'axis',
      valueFormatter: (v) => (v === null || v === undefined ? '缺数' : v + ' ' + (d.unit || ''))
    },
    legend: { top: 4, itemWidth: 14, itemHeight: 8, textStyle: { fontSize: 12, color: '#5b6b80' } },
    xAxis: { type: 'category', boundaryGap: false, data: d.months, axisLine: { lineStyle: { color: '#dbe4f0' } }, axisLabel: { color: '#8a99ad', fontSize: 11 } },
    yAxis: {
      type: 'value',
      name: d.unit || '',
      nameTextStyle: { color: '#8a99ad', fontSize: 11, padding: [0, 0, 4, 0] },
      axisLabel: { color: '#8a99ad', fontSize: 11 },
      splitLine: { lineStyle: { color: '#f0f4fa' } }
    },
    series: series
  }
}
function render() {
  if (!chart) return
  chart.setOption(option(), true)
}
onMounted(() => {
  chart = echarts.init(el.value)
  render()
  window.addEventListener('resize', onResize)
})
function onResize() { if (chart) chart.resize() }
onBeforeUnmount(() => {
  window.removeEventListener('resize', onResize)
  if (chart) { chart.dispose(); chart = null }
})
watch(() => props.data, render, { deep: true })
</script>

<style scoped>
.curve { width: 100%; }
</style>
