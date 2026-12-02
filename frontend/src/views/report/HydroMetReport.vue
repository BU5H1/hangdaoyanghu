<template>
  <div class="rpt-page">
    <RptShell
      :title="meta.title"
      :sub="meta.sub"
      :code="meta.code"
      :snapshots="snaps"
      :current="cur"
      :export-meta="exportMeta"
      @query="onQuery"
      @reset="onReset"
      @export="onExport"
      @snapshot-change="onSnap"
    >
      <template #filters>
        <el-select v-model="f.element" style="width: 120px">
          <el-option v-for="e in HM_ELEMENTS" :key="e.value" :label="e.label" :value="e.value" />
        </el-select>
        <el-date-picker v-model="f.range" type="daterange" value-format="YYYY-MM-DD" style="width: 250px" :clearable="false" />
        <el-select v-model="f.gran" style="width: 96px">
          <el-option v-for="g in HM_GRANULARITY" :key="g.value" :label="g.label" :value="g.value" />
        </el-select>
        <el-select v-model="f.agg" style="width: 110px">
          <el-option v-for="a in aggOptions" :key="a.value" :label="a.label" :value="a.value" />
        </el-select>
        <el-select v-model="f.compare" style="width: 130px">
          <el-option label="不比较" value="none" />
          <el-option label="上月同期" value="prevMonth" />
          <el-option label="去年同期" value="prevYear" />
        </el-select>
      </template>

      <div class="rpt-sec">
        <div class="rpt-toolbar">
          <span>站点 <b>{{ selectedStations.length }}</b> 个</span>
          <span>要素 <b>{{ elementLabel }}</b> · 单位 {{ currentElement.unit }}</span>
          <span class="rpt-hint">基准：{{ currentElement.base || '站点自定' }}</span>
          <span class="sp"></span>
          <el-tag size="small" type="info" effect="plain">缺测与有效 0 分列，不用 0 顶替缺测</el-tag>
        </div>
      </div>

      <div class="sw-split">
        <div class="sw-panel sw-col">
          <div class="sw-panel-head"><span class="t">站点</span><span class="sp"></span><span class="hint">多选叠加</span></div>
          <el-tree
            ref="treeRef"
            :data="STATION_TREE"
            node-key="id"
            show-checkbox
            default-expand-all
            :default-checked-keys="['XY']"
            :props="{ label: 'name', children: 'children' }"
            @check="onTreeCheck"
          />
          <div class="rpt-hint">站点按水域分组；跨水域叠加时纵轴单位必须一致。</div>
        </div>

        <div>
          <div class="sw-panel">
            <div class="sw-panel-head">
              <span class="t">{{ viewLabel }}</span>
              <span class="sp"></span>
              <el-radio-group v-model="view" size="small">
                <el-radio-button label="series">观测序列</el-radio-button>
                <el-radio-button label="fit">趋势拟合</el-radio-button>
                <el-radio-button label="period">周期分析</el-radio-button>
              </el-radio-group>
            </div>

            <EChart v-if="view !== 'period'" :option="mainOption" height="300px" />

            <div v-if="view === 'period'">
              <el-table :data="HM_PERIODS" size="small" border>
                <el-table-column prop="name" label="候选周期" width="130" />
                <el-table-column prop="period" label="周期长度" width="100" />
                <el-table-column prop="strength" label="强度" width="80" align="right" />
                <el-table-column prop="coverage" label="覆盖率" width="90" align="right" />
                <el-table-column prop="note" label="说明" min-width="200" />
                <el-table-column label="结论可用性" width="120" align="center">
                  <template #default="{ row }">
                    <el-tag v-if="row.usable" size="small" type="success" effect="plain">可用</el-tag>
                    <el-tag v-else size="small" type="warning" effect="plain">样本不足</el-tag>
                  </template>
                </el-table-column>
              </el-table>
              <div class="rpt-hint">样本不足的周期不做结论，强度按「—」显示，不参与主周期判定。</div>
            </div>

            <div v-if="f.element === 'rain' && view !== 'period'" class="rpt-rain">
              <EChart :option="rainOption" height="220px" />
              <div class="rpt-hint">08 时为有效 0 mm（柱贴底），09 时为缺测（空心标记 + 文字「缺测」），10 时为可疑值 0.6 mm（斜纹）。日累计标「不完整」。</div>
            </div>
          </div>

          <div class="sw-panel" style="margin-top: 12px">
            <div class="sw-panel-head"><span class="t">统计表</span><span class="sp"></span><span class="hint">有效数 / 应有数 · 覆盖率 · 均值 · 极值及发生时间</span></div>
            <el-table :data="HM_STATS" size="small" border>
              <el-table-column prop="station" label="站点" width="100" />
              <el-table-column prop="period" label="期间" width="190" />
              <el-table-column prop="element" label="要素" width="80" />
              <el-table-column label="有效 / 应有" width="110" align="right">
                <template #default="{ row }">{{ row.valid }} / {{ row.should }}</template>
              </el-table-column>
              <el-table-column label="覆盖率" width="90" align="right">
                <template #default="{ row }">{{ cov(row) }}%</template>
              </el-table-column>
              <el-table-column prop="mean" label="均值" width="80" align="right" />
              <el-table-column prop="max" label="最大值（发生时间）" min-width="170" />
              <el-table-column prop="min" label="最小值（发生时间）" min-width="170" />
              <el-table-column prop="sum" label="累计值" width="90" align="right" />
              <el-table-column prop="note" label="说明" min-width="150" />
            </el-table>
          </div>

          <div class="sw-panel" style="margin-top: 12px">
            <div class="sw-panel-head"><span class="t">序列明细（{{ selectedStations[0]?.name || '秀英站' }} · 小时）</span><span class="sp"></span><span class="hint">质量标识：有效 / 缺测 / 可疑 / 修订</span></div>
            <el-table :data="detailRows" size="small" border max-height="240">
              <el-table-column prop="time" label="时间" width="90" />
              <el-table-column prop="value" label="原始值" width="90" align="right">
                <template #default="{ row }">
                  <span v-if="row.value === null" class="rpt-diff">—</span>
                  <span v-else>{{ row.value }}</span>
                </template>
              </el-table-column>
              <el-table-column prop="base" label="基准" width="130" />
              <el-table-column label="质量标识" width="110">
                <template #default="{ row }">
                  <el-tag size="small" :type="flagTone(row.flag)" effect="plain">{{ row.flag }}</el-tag>
                </template>
              </el-table-column>
              <el-table-column label="修订履历" width="110" align="center">
                <template #default="{ row }">
                  <el-popover v-if="row.flag === '修订'" placement="left" width="260" trigger="click" :content="row.rev">
                    <template #reference><span class="rpt-cell-link">查看</span></template>
                  </el-popover>
                  <span v-else>—</span>
                </template>
              </el-table-column>
            </el-table>
          </div>
        </div>
      </div>
    </RptShell>
  </div>
</template>

<script setup>
import { computed, nextTick, reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'
import RptShell from '../../components/report/RptShell.vue'
import EChart from '../../components/report/EChart.vue'
import { REPORT_MAP, snapshotsOf, downloadCsv } from '../../mock/report-suite'
import {
  STATIONS, STATION_TREE, HM_ELEMENTS, HM_AGGS, HM_GRANULARITY, HM_HOURS,
  HM_LEVEL_SERIES, HM_RAIN_SERIES, HM_STATS, HM_PERIODS, HM_TREND
} from '../../mock/report-perf-data'

const meta = REPORT_MAP['hydro-met']
const snaps = snapshotsOf('hydro-met')
const curId = ref(snaps[0].id)
const cur = computed(() => snaps.find((s) => s.id === curId.value) || snaps[0])

const f = reactive({
  element: 'level', range: ['2026-11-01', '2026-11-30'], gran: 'hour', agg: 'avg', compare: 'none'
})
const applied = reactive({ ...f })
const view = ref('series')
const treeRef = ref(null)
const selectedStations = ref([STATIONS[0]])

const elementLabel = computed(() => currentElement.value.label)
const currentElement = computed(() => HM_ELEMENTS.find((e) => e.value === applied.element) || HM_ELEMENTS[0])
const aggOptions = computed(() => HM_AGGS.filter((a) => currentElement.value.aggs.includes(a.value)))
const viewLabel = computed(() => ({ series: '观测序列', fit: '趋势拟合', period: '周期分析' }[view.value]))

const exportMeta = computed(() => ({
  scope: '统计范围：' + selectedStations.value.map((s) => s.name).join(' / ') + ' · 期间 ' + applied.range.join(' ~ '),
  bookLabel: '水文气象时序报表（序列 + 统计 + 周期分析）'
}))

function onTreeCheck() {
  nextTick(() => {
    const keys = treeRef.value ? treeRef.value.getCheckedKeys() : []
    const picked = STATIONS.filter((s) => keys.includes(s.id))
    selectedStations.value = picked.length ? picked : [STATIONS[0]]
  })
}

function stationSeries(st) {
  if (applied.element === 'rain') return HM_RAIN_SERIES[st.id] || HM_RAIN_SERIES.XY
  if (applied.element === 'wind') return (HM_LEVEL_SERIES[st.id] || HM_LEVEL_SERIES.XY).map((v) => Number((v * 3.4).toFixed(1)))
  return HM_LEVEL_SERIES[st.id] || HM_LEVEL_SERIES.XY
}

const mainOption = computed(() => {
  const colors = ['#2f6fd0', '#01b27b', '#e9a23b']
  const unit = currentElement.value.unit
  const x = HM_HOURS.map((h) => h + ':00')
  if (view.value === 'period') return {}
  if (view.value === 'fit') {
    return {
      tooltip: { trigger: 'axis' },
      legend: { top: 0, right: 8, itemWidth: 12, itemHeight: 8 },
      grid: { left: 48, right: 18, top: 36, bottom: 30 },
      xAxis: { type: 'category', data: x, axisLabel: { color: '#6b7a90' }, axisLine: { lineStyle: { color: '#d5ddea' } } },
      yAxis: {
        type: 'value', name: unit + '（' + (currentElement.value.base || '站点自定') + '）',
        nameTextStyle: { color: '#8a99ad' }, splitLine: { lineStyle: { color: '#eef2f7' } }
      },
      series: [
        { name: '观测值', type: 'line', smooth: true, symbol: 'none', data: HM_TREND.observed, itemStyle: { color: '#2f6fd0' },
          markArea: { silent: true, itemStyle: { color: 'rgba(233,162,59,.10)' }, data: [[{ yAxis: HM_TREND.thresholdLow }, { yAxis: HM_TREND.thresholdHigh }]] },
          markLine: { silent: true, symbol: 'none', lineStyle: { type: 'dashed', color: '#e9a23b' }, data: [{ yAxis: HM_TREND.thresholdHigh, name: '高阈值' }, { yAxis: HM_TREND.thresholdLow, name: '低阈值' }] } },
        { name: '拟合值', type: 'line', smooth: true, symbol: 'none', data: HM_TREND.fitted, lineStyle: { type: 'dashed', width: 1.5 }, itemStyle: { color: '#7a6ff0' } }
      ]
    }
  }
  const series = selectedStations.value.map((st, i) => ({
    name: st.name, type: 'line', smooth: true, symbol: 'circle', symbolSize: 4,
    data: stationSeries(st), itemStyle: { color: colors[i % 3] },
    connectNulls: false
  }))
  if (applied.compare !== 'none' && series.length) {
    series.push({
      name: '比较期（' + (applied.compare === 'prevMonth' ? '上月同期' : '去年同期') + '）',
      type: 'line', smooth: true, symbol: 'none', connectNulls: false,
      data: stationSeries(selectedStations.value[0]).map((v) => (v === null ? null : Number((v * 0.96).toFixed(2)))),
      lineStyle: { type: 'dashed', width: 1.2 }, itemStyle: { color: '#9aa7ba' }
    })
  }
  return {
    tooltip: { trigger: 'axis' },
    legend: { top: 0, right: 8, itemWidth: 12, itemHeight: 8 },
    grid: { left: 48, right: 18, top: 36, bottom: 30 },
    xAxis: { type: 'category', data: x, axisLabel: { color: '#6b7a90' }, axisLine: { lineStyle: { color: '#d5ddea' } } },
    yAxis: {
      type: 'value', name: unit + '（' + (currentElement.value.base || '站点自定') + '）',
      nameTextStyle: { color: '#8a99ad' }, splitLine: { lineStyle: { color: '#eef2f7' } }
    },
    series
  }
})

const rainOption = computed(() => {
  const data = HM_RAIN_SERIES.XY
  const missing = data.map((v, i) => (v === null ? i : null)).filter((i) => i !== null)
  return {
    tooltip: { trigger: 'axis' },
    legend: { top: 0, right: 8, itemWidth: 12, itemHeight: 8 },
    grid: { left: 44, right: 16, top: 34, bottom: 28 },
    xAxis: { type: 'category', data: HM_HOURS.map((h) => h + ':00'), axisLabel: { color: '#6b7a90' }, axisLine: { lineStyle: { color: '#d5ddea' } } },
    yAxis: { type: 'value', name: 'mm', nameTextStyle: { color: '#8a99ad' }, splitLine: { lineStyle: { color: '#eef2f7' } } },
    series: [
      { name: '降水量', type: 'bar', barWidth: 10, data: data, itemStyle: { color: '#3aa8c1' } },
      {
        name: '缺测', type: 'scatter', symbol: 'rect', symbolSize: [10, 10], data: missing.map((i) => [i, 0]),
        itemStyle: { color: '#fff', borderColor: '#f56c6c', borderWidth: 1.5 }, label: { show: true, formatter: '缺测', position: 'top', color: '#f56c6c', fontSize: 10 }
      }
    ]
  }
})

const detailRows = computed(() => {
  const st = selectedStations.value[0] || STATIONS[0]
  const arr = stationSeries(st)
  return HM_HOURS.map((h, i) => {
    let flag = '有效'
    if (applied.element === 'rain') {
      if (arr[i] === null) flag = '缺测'
      else if (h === '10') flag = '可疑'
    }
    if (applied.element === 'level' && st.id === 'XH' && ['11', '12', '13'].includes(h)) flag = '修订'
    return {
      time: h + ':00',
      value: arr[i],
      base: currentElement.value.base || '—',
      flag,
      rev: '修订前 2.46 m（采集器漂移）→ 修订后 ' + arr[i] + ' m；修订人 黄强，2026-11-23 10:12；依据 YW-2026-1122'
    }
  })
})

function flagTone(flag) {
  return { 有效: 'success', 缺测: 'danger', 可疑: 'warning', 修订: 'info' }[flag] || 'info'
}
function cov(row) {
  return ((row.valid / row.should) * 100).toFixed(1)
}

function onQuery() {
  Object.assign(applied, f)
  ElMessage.success('已按当前条件重新取数（版次 ' + cur.value.ver + '）')
}
function onReset() {
  Object.assign(f, { element: 'level', range: ['2026-11-01', '2026-11-30'], gran: 'hour', agg: 'avg', compare: 'none' })
  Object.assign(applied, f)
}
function onSnap(id) { curId.value = id }

function onExport(mode) {
  const head = ['站点', '期间', '要素', '有效', '应有', '覆盖率%', '均值', '最大值', '最小值', '累计']
  const rows = HM_STATS.map((r) => [r.station, r.period, r.element, r.valid, r.should, cov(r), r.mean, r.max, r.min, r.sum])
  if (mode === 'book') {
    downloadCsv('水文气象报表合册_' + cur.value.id + '.csv',
      ['表', ...head, '说明'],
      [
        ...rows.map((r) => ['统计表', ...r, '']),
        ...HM_PERIODS.map((p) => ['周期分析', p.name, p.period, p.strength, p.coverage, '', '', '', p.note, ''])
      ])
  } else {
    downloadCsv('水文气象时序_' + cur.value.id + '.csv', head, rows)
  }
  ElMessage.success('导出完成：表头已带业务截止时间、统计范围与版次（' + cur.value.id + '），并记入审计留痕')
}
</script>

<style scoped>
.rpt-rain { margin-top: 8px; border-top: 1px dashed #e3e9f2; padding-top: 8px; }
</style>
