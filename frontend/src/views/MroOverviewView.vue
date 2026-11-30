<template>
  <div class="page-wrap mro-ov" v-loading="loading">
    <div class="toolbar-title">
      <span class="bar" />
      <h3>机务总览</h3>
      <span class="sub">船舶设备 / 安全隐患 / 安全检查 / 维保 / 能耗 / 挖泥效率</span>
      <el-button class="ref-btn" size="small" :icon="Refresh" @click="load">刷新</el-button>
    </div>

    <!-- KPI -->
    <div class="kpi-row">
      <div v-for="k in kpis" :key="k.label" class="kpi" :class="k.tone">
        <div class="kpi-num">{{ k.value }}</div>
        <div class="kpi-label">{{ k.label }}</div>
        <div v-if="k.note" class="kpi-note">{{ k.note }}</div>
      </div>
    </div>

    <!-- 图表 -->
    <div class="ov-grid">
      <div class="panel">
        <div ref="devicePie" class="chart" />
      </div>
      <div class="panel">
        <div ref="hazardBar" class="chart" />
      </div>
      <div class="panel">
        <div ref="checkPie" class="chart" />
      </div>
      <div class="panel">
        <div ref="maintBar" class="chart" />
      </div>
      <div class="panel">
        <div ref="dredgeLine" class="chart" />
      </div>
      <div class="panel">
        <div ref="energyBar" class="chart" />
      </div>
    </div>

    <!-- 近期故障 -->
    <div class="panel">
      <div class="table-actions">
        <span class="hint">近期故障记录（按发现时间倒序，前 8 条）</span>
        <el-button size="small" @click="$router.push('/mro_fault')">查看全部</el-button>
      </div>
      <el-table :data="faultRows" stripe height="260">
        <el-table-column prop="faultNo" label="故障编号" width="150" show-overflow-tooltip />
        <el-table-column prop="shipName" label="船名" width="140" show-overflow-tooltip />
        <el-table-column prop="deviceName" label="设备名称" width="140" show-overflow-tooltip />
        <el-table-column prop="discoverTime" label="发现时间" width="150" />
        <el-table-column prop="faultLevel" label="等级" width="80" />
        <el-table-column prop="stopHours" label="停机(h)" width="90" />
        <el-table-column prop="faultCost" label="维修费(元)" width="110" />
        <el-table-column prop="status" label="状态" width="90" />
        <el-table-column prop="faultDesc" label="故障现象" min-width="220" show-overflow-tooltip />
      </el-table>
    </div>
  </div>
</template>

<script setup>
import { onMounted, nextTick, ref } from 'vue'
import * as echarts from 'echarts'
import { Refresh } from '@element-plus/icons-vue'
import { crud } from '../api'

const loading = ref(false)
const kpis = ref([])
const faultRows = ref([])
const devicePie = ref(null)
const hazardBar = ref(null)
const checkPie = ref(null)
const maintBar = ref(null)
const dredgeLine = ref(null)
const energyBar = ref(null)
const insts = {}

const axis = {
  axisLine: { lineStyle: { color: '#dfe9f8' } },
  axisLabel: { color: '#8aa0bf', fontSize: 11 },
  splitLine: { lineStyle: { color: '#f0f5fd' } }
}
const title = (text, sub) => ({
  text,
  subtext: sub || '',
  left: 12,
  top: 6,
  textStyle: { fontSize: 13, color: '#1845a0' },
  subtextStyle: { fontSize: 11, color: '#8aa0bf' }
})
const PALETTE = ['#006fff', '#01b27b', '#f7a600', '#e8483c', '#8a63d2', '#00a9c8', '#9aa7bb']

function draw(key, el, option) {
  if (!el) return
  if (!insts[key]) insts[key] = echarts.init(el)
  insts[key].setOption(option, true)
}

const num = (v) => {
  const n = Number(v)
  return Number.isFinite(n) ? n : 0
}
const countBy = (rows, fn) => {
  const map = new Map()
  rows.forEach((r) => {
    const k = fn(r)
    if (k === undefined || k === null || k === '') return
    map.set(k, (map.get(k) || 0) + 1)
  })
  return map
}
const sumBy = (rows, fn) => rows.reduce((a, r) => a + num(fn(r)), 0)

async function fetchAll(api, pageSize = 600) {
  try {
    const d = await crud.page(api, { pageNum: 1, pageSize })
    return d.records || []
  } catch (e) {
    return []
  }
}

async function load() {
  loading.value = true
  const [devices, hazards, checks, items, plannings, dredges, energys, benchmarks,
    spares, advices, evals, faults] = await Promise.all([
    fetchAll('mro/device'),
    fetchAll('mro/hazard-kb'),
    fetchAll('mro/safety-check'),
    fetchAll('mro/safety-check-item'),
    fetchAll('mro/maint-plan'),
    fetchAll('mro/dredge-efficiency'),
    fetchAll('mro/energy'),
    fetchAll('mro/energy-benchmark'),
    fetchAll('mro/spare-part-forecast'),
    fetchAll('mro/repair-forecast'),
    fetchAll('mro/tech-status-eval'),
    fetchAll('mro/fault')
  ])

  // ---------- KPI ----------
  const running = devices.filter((d) => d.status === '正常').length
  const faultDev = devices.filter((d) => d.status === '故障' || d.status === '维修中').length
  const openChecks = checks.filter((c) => c.status === '待整改' || c.status === '待复查').length
  const overdueItems = items.filter((i) => i.overdueFlag === '是' || i.itemStatus === '待整改').length
  const highHazards = hazards.filter((h) => h.status === '有效' && h.riskLevel === '高').length
  const overduePlans = plannings.filter((p) => p.status === '已逾期').length
  const todoPlans = plannings.filter((p) => p.status === '待执行').length
  const waitSpare = spares.filter((s) => s.confirmStatus === '待确认').length
  const waitAdvice = advices.filter((a) => a.auditStatus === '待审核').length
  const lowEff = dredges.filter((d) => d.efficiencyLevel === '偏低').length
  kpis.value = [
    { label: '在册设备', value: devices.length, note: `正常运行 ${running}`, tone: '' },
    { label: '故障/维修中设备', value: faultDev, tone: faultDev ? 'warn' : 'ok' },
    { label: '未闭环检查单', value: openChecks, note: `待整改检查项 ${overdueItems}`, tone: openChecks ? 'warn' : 'ok' },
    { label: '有效高风险隐患', value: highHazards, note: `知识库共 ${hazards.length} 条`, tone: highHazards ? 'bad' : 'ok' },
    { label: '维保待执行 / 已逾期', value: `${todoPlans} / ${overduePlans}`, tone: overduePlans ? 'bad' : 'ok' },
    { label: '挖泥效率偏低班次', value: lowEff, note: `统计 ${dredges.length} 班次`, tone: lowEff ? 'warn' : 'ok' },
    { label: '备件待确认', value: waitSpare, tone: waitSpare ? 'warn' : 'ok' },
    { label: '技改建议待审核', value: waitAdvice, note: `评估待确认 ${evals.filter((e) => e.status === '待确认').length}`, tone: waitAdvice ? 'warn' : 'ok' }
  ]

  await nextTick()

  // ---------- 1. 设备状态 ----------
  const devStatus = [...countBy(devices, (d) => d.status)]
  draw('device', devicePie.value, {
    title: title('设备状态分布', `${devices.length} 台在册设备`),
    tooltip: { trigger: 'item', formatter: '{b}: {c} 台 ({d}%)' },
    legend: { orient: 'vertical', right: 16, top: 54, textStyle: { fontSize: 11, color: '#5b6f8c' } },
    color: PALETTE,
    series: [
      {
        type: 'pie',
        radius: ['42%', '66%'],
        center: ['38%', '58%'],
        avoidLabelOverlap: true,
        label: { show: true, formatter: '{b}\n{c}', fontSize: 11, color: '#41567a' },
        data: devStatus.map(([name, value]) => ({ name, value }))
      }
    ]
  })

  // ---------- 2. 隐患分类 x 风险等级 ----------
  const cats = ['设备故障', '操作风险', '航行隐患', '维修缺陷']
  const levels = ['高', '中', '低']
  draw('hazard', hazardBar.value, {
    title: title('安全隐患分类 / 风险等级', `有效隐患 ${hazards.filter((h) => h.status === '有效').length} 条`),
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
    legend: { right: 12, top: 8, textStyle: { fontSize: 11, color: '#5b6f8c' } },
    grid: { left: 46, right: 20, top: 58, bottom: 28 },
    xAxis: { type: 'category', data: cats, ...axis },
    yAxis: { type: 'value', ...axis },
    series: levels.map((lv, i) => ({
      name: lv + '风险',
      type: 'bar',
      stack: 'hz',
      barWidth: 28,
      itemStyle: { color: ['#e8483c', '#f7a600', '#00a9c8'][i] },
      data: cats.map((c) => hazards.filter((h) => h.hazardCategory === c && h.riskLevel === lv).length)
    }))
  })

  // ---------- 3. 检查结论 ----------
  const concl = [...countBy(checks, (c) => c.conclusion)]
  draw('check', checkPie.value, {
    title: title('安全检查结论构成', `${checks.length} 张检查单 · 问题 ${sumBy(checks, (c) => c.issueCount)} 项`),
    tooltip: { trigger: 'item', formatter: '{b}: {c} 张 ({d}%)' },
    legend: { orient: 'vertical', right: 16, top: 54, textStyle: { fontSize: 11, color: '#5b6f8c' } },
    color: ['#01b27b', '#f7a600', '#e8483c', '#8a63d2'],
    series: [
      {
        type: 'pie',
        radius: '62%',
        center: ['38%', '58%'],
        label: { show: true, formatter: '{b}\n{c}', fontSize: 11, color: '#41567a' },
        data: concl.map(([name, value]) => ({ name, value }))
      }
    ]
  })

  // ---------- 4. 维保计划状态 ----------
  const maintOrder = ['待执行', '执行中', '已完成', '已逾期', '已取消']
  const maintData = maintOrder.map((s) => plannings.filter((p) => p.status === s).length)
  draw('maint', maintBar.value, {
    title: title('维保保养计划执行情况', `共 ${plannings.length} 条 · 费用 ${(sumBy(plannings, (p) => p.cost) / 10000).toFixed(2)} 万元`),
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
    grid: { left: 46, right: 20, top: 58, bottom: 28 },
    xAxis: { type: 'category', data: maintOrder, ...axis },
    yAxis: { type: 'value', ...axis },
    series: [
      {
        type: 'bar',
        barWidth: 30,
        label: { show: true, position: 'top', fontSize: 11, color: '#5b6f8c' },
        itemStyle: {
          borderRadius: [3, 3, 0, 0],
          color: (p) => ['#006fff', '#00a9c8', '#01b27b', '#e8483c', '#9aa7bb'][p.dataIndex]
        },
        data: maintData
      }
    ]
  })

  // ---------- 5. 挖泥效率趋势 ----------
  const dates = [...new Set(dredges.map((d) => d.statDate))].filter(Boolean).sort().slice(-12)
  const avgOf = (list, field) => (list.length ? sumBy(list, (r) => r[field]) / list.length : 0)
  const prodSeries = dates.map((d) => +avgOf(dredges.filter((r) => r.statDate === d), 'hourProductivity').toFixed(1))
  const utilSeries = dates.map((d) => +avgOf(dredges.filter((r) => r.statDate === d), 'timeUtil').toFixed(1))
  draw('dredge', dredgeLine.value, {
    title: title('挖泥作业效率趋势', '近 12 个统计日班次平均（左：m³/h，右：%）'),
    tooltip: { trigger: 'axis' },
    legend: { right: 12, top: 8, textStyle: { fontSize: 11, color: '#5b6f8c' } },
    grid: { left: 52, right: 52, top: 58, bottom: 30 },
    xAxis: { type: 'category', data: dates.map((d) => d.slice(5)), ...axis },
    yAxis: [
      { type: 'value', ...axis },
      { type: 'value', max: 100, ...axis, splitLine: { show: false } }
    ],
    series: [
      { name: '小时生产率', type: 'line', smooth: true, symbolSize: 6, itemStyle: { color: '#006fff' }, areaStyle: { opacity: 0.12 }, data: prodSeries },
      { name: '时间利用率', type: 'line', smooth: true, symbolSize: 6, yAxisIndex: 1, itemStyle: { color: '#01b27b' }, data: utilSeries }
    ]
  })

  // ---------- 6. 能耗对标（实际 / 标杆 指数） ----------
  const isVol = (u) => String(u || '').indexOf('m³') >= 0
  const bgroup = new Map()
  benchmarks.forEach((b) => {
    const k = b.workType || '全部'
    const v = num(b.benchmarkValue)
    if (!v) return
    const cur = bgroup.get(k) || { sum: 0, cnt: 0, unit: b.unit }
    cur.sum += v
    cur.cnt += 1
    if (!cur.unit) cur.unit = b.unit
    bgroup.set(k, cur)
  })
  const workTypes = [...new Set(energys.map((e) => e.workType))].filter(Boolean)
  const benchRows = workTypes
    .map((w) => {
      const b = bgroup.get(w)
      const list = energys.filter((e) => e.workType === w)
      if (!b || !list.length) return null
      const vol = isVol(b.unit)
      const denom = vol ? sumBy(list, (e) => e.workVolume) : sumBy(list, (e) => e.voyageDistance)
      const nume = vol ? sumBy(list, (e) => e.energyTotal) : sumBy(list, (e) => e.fuelQty)
      if (!denom) return null
      const actual = nume / denom
      const benchVal = b.sum / b.cnt
      return {
        w,
        unit: b.unit,
        actual: +actual.toFixed(3),
        benchVal: +benchVal.toFixed(3),
        index: benchVal ? +((actual / benchVal) * 100).toFixed(1) : 0
      }
    })
    .filter(Boolean)
  const overTypes = benchRows.filter((r) => r.index > 100).map((r) => r.w)
  draw('energy', energyBar.value, {
    title: title(
      '单位能耗对标指数（实际 / 标杆）',
      benchRows.length
        ? `疏浚口径 kgce/m³、航行类口径 L/n mile · 超标 ${overTypes.length} 项`
        : '暂无同时具备实际能耗与标杆值的作业类型'
    ),
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      formatter: (ps) => {
        const r = benchRows[ps[0].dataIndex]
        return `${r.w}<br/>实际 ${r.actual} ${r.unit}<br/>标杆 ${r.benchVal} ${r.unit}<br/>指数 <b>${r.index}%</b>`
      }
    },
    grid: { left: 52, right: 20, top: 58, bottom: 28 },
    xAxis: { type: 'category', data: benchRows.map((r) => r.w), ...axis },
    yAxis: { type: 'value', max: (v) => Math.max(140, Math.ceil(v.max / 20) * 20 + 20), ...axis },
    series: [
      {
        type: 'bar',
        barWidth: 26,
        label: { show: true, position: 'top', fontSize: 11, color: '#5b6f8c', formatter: '{c}%' },
        itemStyle: { borderRadius: [3, 3, 0, 0], color: (q) => (q.value > 100 ? '#e8483c' : '#01b27b') },
        markLine: {
          silent: true,
          symbol: 'none',
          lineStyle: { color: '#f7a600', type: 'dashed' },
          label: { formatter: '标杆 100%', position: 'insideEndTop', fontSize: 11, color: '#d98600' },
          data: [{ yAxis: 100 }]
        },
        data: benchRows.map((r) => r.index)
      }
    ]
  })

  // ---------- 近期故障 ----------
  faultRows.value = [...faults]
    .sort((a, b) => String(b.discoverTime || '').localeCompare(String(a.discoverTime || '')))
    .slice(0, 8)

  loading.value = false
}

onMounted(load)
window.addEventListener('resize', () => Object.values(insts).forEach((i) => i.resize()))
</script>

<style scoped>
.mro-ov {
  padding: 16px 18px 22px;
}
.ref-btn {
  margin-left: auto;
}
.kpi-row {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
  margin-bottom: 14px;
}
.kpi {
  background: #fff;
  border: 1px solid #e6eefa;
  border-radius: 6px;
  padding: 12px 14px;
  box-shadow: 0 1px 2px rgba(16, 62, 132, 0.04);
}
.kpi-num {
  font-size: 22px;
  font-weight: 600;
  color: #1845a0;
  line-height: 1.2;
}
.kpi-label {
  margin-top: 4px;
  font-size: 12px;
  color: #6b809f;
}
.kpi-note {
  margin-top: 2px;
  font-size: 11px;
  color: #9aabc4;
}
.kpi.warn .kpi-num {
  color: #d98600;
}
.kpi.bad .kpi-num {
  color: #d8382c;
}
.ov-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
  margin-bottom: 12px;
}
.panel {
  background: #fff;
  border: 1px solid #e6eefa;
  border-radius: 6px;
  padding: 8px 10px 10px;
}
.chart {
  height: 260px;
  width: 100%;
}
.table-actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 2px 2px 8px;
}
.hint {
  font-size: 12px;
  color: #6b809f;
}
@media (max-width: 1400px) {
  .kpi-row {
    grid-template-columns: repeat(2, 1fr);
  }
  .ov-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
