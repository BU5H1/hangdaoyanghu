<template>
  <div class="page-wrap mat-ov" v-loading="loading">
    <div class="toolbar-title">
      <span class="bar" />
      <h3>物资总览</h3>
      <span class="sub">品规台账 / 库存 / 采购 / 领用 / 出库核销 / 盘点 / 预测 / 成本 / 预警</span>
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
        <div ref="catPie" class="chart" />
      </div>
      <div class="panel">
        <div ref="abcBar" class="chart" />
      </div>
      <div class="panel">
        <div ref="outLine" class="chart" />
      </div>
      <div class="panel">
        <div ref="whBar" class="chart" />
      </div>
      <div class="panel">
        <div ref="purBar" class="chart" />
      </div>
      <div class="panel">
        <div ref="woPie" class="chart" />
      </div>
    </div>

    <!-- 库存预警 -->
    <div class="panel">
      <div class="table-actions">
        <span class="hint">库存预警（按触发时间倒序，前 8 条）</span>
        <el-button size="small" @click="$router.push('/mat_alert')">查看全部</el-button>
      </div>
      <el-table :data="alertRows" stripe height="260">
        <el-table-column prop="alertNo" label="预警编号" width="150" show-overflow-tooltip />
        <el-table-column prop="alertType" label="预警类型" width="130" />
        <el-table-column prop="materialName" label="物资名称" min-width="160" show-overflow-tooltip />
        <el-table-column prop="warehouse" label="仓库" width="110" />
        <el-table-column prop="level" label="级别" width="80" />
        <el-table-column prop="content" label="预警内容" min-width="260" show-overflow-tooltip />
        <el-table-column prop="firedAt" label="触发时间" width="160" />
        <el-table-column prop="status" label="状态" width="90" />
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
const alertRows = ref([])
const catPie = ref(null)
const abcBar = ref(null)
const outLine = ref(null)
const whBar = ref(null)
const purBar = ref(null)
const woPie = ref(null)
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
const wan = (v) => (num(v) / 10000).toFixed(2)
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

async function fetchAll(api, pageSize = 900) {
  try {
    const d = await crud.page(api, { pageNum: 1, pageSize })
    return d.records || []
  } catch (e) {
    return []
  }
}

const PUR_WAIT = ['待初审', '待复核', '待终审']
const REQ_WAIT = ['待资格审核', '待用量校核', '待审批']

async function load() {
  loading.value = true
  const [materials, stocks, purchases, reqs, outbounds, writeoffs, alerts, clues, forecasts, costs] =
    await Promise.all([
      fetchAll('mat/material'),
      fetchAll('mat/stock'),
      fetchAll('mat/purchase-apply'),
      fetchAll('mat/requisition'),
      fetchAll('mat/outbound'),
      fetchAll('mat/consume-writeoff'),
      fetchAll('mat/alert'),
      fetchAll('mat/abnormal-usage'),
      fetchAll('mat/demand-forecast'),
      fetchAll('mat/cost-stat')
    ])

  // ---------- KPI ----------
  const lowStock = materials.filter((m) => num(m.qtyAvailable) < num(m.safetyStock)).length
  const oneOff = materials.filter((m) => m.manageGranularity === '单件管理').length
  const alertOpen = alerts.filter((a) => a.status === '待处理' || a.status === '处理中').length
  const alertShort = alerts.filter((a) => a.alertType === '缺货预警' && a.status !== '已关闭').length
  const alertExpiry = alerts.filter((a) => a.alertType === '临期预警' && a.status !== '已关闭').length
  const purWait = purchases.filter((p) => PUR_WAIT.indexOf(p.status) >= 0)
  const reqWait = reqs.filter((r) => REQ_WAIT.indexOf(r.status) >= 0)
  const unSign = outbounds.filter((o) => o.signStatus !== '已签收' && o.status !== '已作废').length
  const clueOpen = clues.filter((c) => c.status === '待核实' || c.status === '核实中').length
  const suggest = forecasts.filter((f) => num(f.suggestQty) > 0).length

  kpis.value = [
    {
      label: '在册物资品规',
      value: materials.length,
      note: `单件管理 ${oneOff} · 批次管理 ${materials.length - oneOff}`
    },
    {
      label: '库存账面金额（万元）',
      value: wan(sumBy(stocks, (s) => s.bookAmount)),
      note: `库存台账 ${stocks.length} 条 · 账面价=移动加权平均`
    },
    {
      label: '可用量低于安全库存',
      value: lowStock,
      note: `建议采购 ${suggest} 条`,
      tone: lowStock ? 'warn' : 'ok'
    },
    {
      label: '库存预警待处理',
      value: alertOpen,
      note: `缺货 ${alertShort} · 临期 ${alertExpiry}`,
      tone: alertOpen ? 'bad' : 'ok'
    },
    {
      label: '采购申请待审批',
      value: purWait.length,
      note: `涉及金额 ${wan(sumBy(purWait, (p) => p.totalAmount))} 万元`,
      tone: purWait.length ? 'warn' : 'ok'
    },
    {
      label: '领用申请待审批',
      value: reqWait.length,
      note: `出库未签收 ${unSign} 单`,
      tone: reqWait.length ? 'warn' : 'ok'
    },
    {
      label: '异常领用线索待核实',
      value: clueOpen,
      note: `线索合计 ${clues.length} 条`,
      tone: clueOpen ? 'bad' : 'ok'
    },
    {
      label: '本期消耗成本（万元）',
      value: wan(sumBy(costs.filter((c) => c.period === '2026-11'), (c) => c.consumeCost)),
      note: `成本快照 ${costs.length} 条`
    }
  ]

  await nextTick()

  // ---------- 1. 库存金额分类占比 ----------
  const catAmount = new Map()
  materials.forEach((m) => {
    const k = m.cat1 || '未分类'
    catAmount.set(k, (catAmount.get(k) || 0) + num(m.bookPrice) * num(m.qtyOnHand))
  })
  const catData = [...catAmount].map(([name, value]) => ({ name, value: +value.toFixed(2) })).sort((a, b) => b.value - a.value)
  draw('cat', catPie.value, {
    title: title('库存账面金额分类占比', `${materials.length} 个品规 · 合计 ${wan(sumBy(catData, (d) => d.value))} 万元`),
    tooltip: { trigger: 'item', formatter: (p) => `${p.name}: ${wan(p.value)} 万元 (${p.percent}%)` },
    legend: {
      orient: 'vertical',
      right: 8,
      top: 48,
      itemWidth: 10,
      itemHeight: 10,
      textStyle: { fontSize: 11, color: '#5b6f8c' },
      formatter: (name) => name + ' ' + wan(catAmount.get(name) || 0) + '万'
    },
    color: PALETTE,
    series: [
      {
        type: 'pie',
        radius: ['40%', '64%'],
        center: ['36%', '58%'],
        avoidLabelOverlap: true,
        label: { show: false },
        labelLine: { show: false },
        data: catData
      }
    ]
  })

  // ---------- 2. ABC 结构 ----------
  const abcOrder = ['A', 'B', 'C']
  draw('abc', abcBar.value, {
    title: title('ABC 分类结构与库存金额', '按品规数量（柱）与账面金额（折线，万元）'),
    tooltip: { trigger: 'axis' },
    legend: { right: 12, top: 8, textStyle: { fontSize: 11, color: '#5b6f8c' } },
    grid: { left: 52, right: 56, top: 58, bottom: 28 },
    xAxis: { type: 'category', data: abcOrder.map((a) => a + ' 类'), ...axis },
    yAxis: [
      { type: 'value', ...axis },
      { type: 'value', max: (v) => Math.ceil(v.max / 100) * 100 + 100, ...axis, splitLine: { show: false } }
    ],
    series: [
      {
        name: '品规数',
        type: 'bar',
        barWidth: 34,
        itemStyle: { borderRadius: [3, 3, 0, 0], color: '#006fff' },
        label: { show: true, position: 'top', fontSize: 11, color: '#5b6f8c' },
        data: abcOrder.map((a) => materials.filter((m) => m.abcClass === a).length)
      },
      {
        name: '账面金额(万元)',
        type: 'line',
        smooth: true,
        symbolSize: 7,
        yAxisIndex: 1,
        itemStyle: { color: '#f7a600' },
        data: abcOrder.map((a) =>
          +wan(
            materials
              .filter((m) => m.abcClass === a)
              .reduce((s, m) => s + num(m.bookPrice) * num(m.qtyOnHand), 0)
          )
        )
      }
    ]
  })

  // ---------- 3. 出库金额趋势 ----------
  const outByDay = new Map()
  outbounds
    .filter((o) => o.status !== '已作废' && o.issuedAt)
    .forEach((o) => {
      const day = String(o.issuedAt).slice(0, 10)
      outByDay.set(day, (outByDay.get(day) || 0) + num(o.totalAmount))
    })
  const outDays = [...outByDay.keys()].sort().slice(-14)
  draw('out', outLine.value, {
    title: title('出库金额趋势', `按出库时间最近 ${outDays.length} 个出库日 · 单位：万元`),
    tooltip: { trigger: 'axis' },
    grid: { left: 56, right: 24, top: 58, bottom: 30 },
    xAxis: { type: 'category', data: outDays.map((d) => d.slice(5)), ...axis },
    yAxis: { type: 'value', ...axis },
    series: [
      {
        name: '出库金额',
        type: 'line',
        smooth: true,
        symbolSize: 6,
        areaStyle: { opacity: 0.14 },
        itemStyle: { color: '#006fff' },
        data: outDays.map((d) => +wan(outByDay.get(d) || 0))
      }
    ]
  })

  // ---------- 4. 仓库库存分布 ----------
  const whMap = new Map()
  stocks.forEach((s) => {
    const k = s.warehouse || '未指定仓库'
    const cur = whMap.get(k) || { amount: 0, qty: 0, cnt: 0 }
    cur.amount += num(s.bookAmount)
    cur.qty += num(s.qtyOnHand)
    cur.cnt += 1
    whMap.set(k, cur)
  })
  const whRows = [...whMap].sort((a, b) => b[1].amount - a[1].amount)
  draw('wh', whBar.value, {
    title: title('仓库库存分布', `${whRows.length} 个仓库 · 账面金额（万元）`),
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      formatter: (ps) => {
        const [k, v] = whRows[ps[0].dataIndex]
        return `${k}<br/>账面金额 ${wan(v.amount)} 万元<br/>现存数量 ${v.qty.toFixed(2)}<br/>台账 ${v.cnt} 条`
      }
    },
    grid: { left: 56, right: 24, top: 58, bottom: 28 },
    xAxis: { type: 'category', data: whRows.map(([k]) => k), ...axis },
    yAxis: { type: 'value', ...axis },
    series: [
      {
        type: 'bar',
        barWidth: 36,
        itemStyle: { borderRadius: [3, 3, 0, 0], color: (p) => PALETTE[p.dataIndex % PALETTE.length] },
        label: { show: true, position: 'top', fontSize: 11, color: '#5b6f8c', formatter: (p) => p.value },
        data: whRows.map(([, v]) => +wan(v.amount))
      }
    ]
  })

  // ---------- 5. 采购申请状态 ----------
  const purOrder = ['草稿', '待初审', '待复核', '待终审', '已批准', '采购执行中', '部分到货', '已完成', '已驳回', '已作废']
  const purData = purOrder.map((s) => purchases.filter((p) => p.status === s).length)
  draw('pur', purBar.value, {
    title: title('采购申请状态分布', `共 ${purchases.length} 单 · 批准金额合计 ${wan(sumBy(purchases, (p) => p.approvedAmount))} 万元`),
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
    grid: { left: 46, right: 20, top: 58, bottom: 46 },
    xAxis: { type: 'category', data: purOrder, ...axis, axisLabel: { ...axis.axisLabel, interval: 0, rotate: 30 } },
    yAxis: { type: 'value', ...axis },
    series: [
      {
        type: 'bar',
        barWidth: 20,
        itemStyle: { borderRadius: [3, 3, 0, 0], color: (p) => PALETTE[p.dataIndex % PALETTE.length] },
        label: { show: true, position: 'top', fontSize: 11, color: '#5b6f8c' },
        data: purData
      }
    ]
  })

  // ---------- 6. 核销类型构成 ----------
  const woData = [...countBy(writeoffs, (w) => w.writeoffType)].map(([name, value]) => ({ name, value }))
  draw('wo', woPie.value, {
    title: title('消耗核销类型构成', `${writeoffs.length} 张核销单 · 金额 ${wan(sumBy(writeoffs, (w) => w.amount))} 万元`),
    tooltip: { trigger: 'item', formatter: '{b}: {c} 张 ({d}%)' },
    legend: { orient: 'vertical', right: 8, top: 48, textStyle: { fontSize: 11, color: '#5b6f8c' } },
    color: ['#01b27b', '#f7a600', '#e8483c', '#8a63d2', '#00a9c8'],
    series: [
      {
        type: 'pie',
        radius: '62%',
        center: ['36%', '58%'],
        label: { show: true, formatter: '{b}\n{c}', fontSize: 11, color: '#41567a' },
        data: woData
      }
    ]
  })

  // ---------- 预警列表 ----------
  alertRows.value = [...alerts]
    .sort((a, b) => String(b.firedAt || '').localeCompare(String(a.firedAt || '')))
    .slice(0, 8)

  loading.value = false
}

onMounted(load)
window.addEventListener('resize', () => Object.values(insts).forEach((i) => i.resize()))
</script>

<style scoped>
.mat-ov {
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
