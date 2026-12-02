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
      <template #actions>
        <el-tag size="small" type="info" effect="plain">考核期间 {{ PERF_PERIOD }}</el-tag>
      </template>
      <template #filters>
        <el-select v-model="f.type" style="width: 120px">
          <el-option label="全部船型" value="all" />
          <el-option v-for="t in typeOptions" :key="t" :label="t" :value="t" />
        </el-select>
        <el-input v-model="f.keyword" style="width: 140px" clearable placeholder="船名 / 船号" />
        <el-select v-model="f.trade" style="width: 130px">
          <el-option label="全部作业类型" value="all" />
          <el-option v-for="t in tradeOptions" :key="t" :label="t" :value="t" />
        </el-select>
        <el-select v-model="f.unit" style="width: 168px">
          <el-option label="全部单位" value="all" />
          <el-option v-for="u in unitOptionsOf" :key="u.value" :label="u.label" :value="u.value" />
        </el-select>
        <el-select v-model="f.seg" style="width: 168px">
          <el-option label="全部航段" value="all" />
          <el-option v-for="s in SEGMENTS_OF_REPORT" :key="s.id" :label="s.name" :value="s.id" />
        </el-select>
      </template>

      <div class="sw-kpis six">
        <KpiCard v-for="k in PERF_KPIS" :key="k.key" :kpi="k" />
      </div>
      <div class="rpt-hint" style="margin-top: -4px">
        跨作业量单位（m³ / km² / 座次）不做合并；「单位小时工作量」按单船口径展示，不跨船型汇总。
      </div>

      <div class="sw-split main-right" style="margin-top: 10px">
        <div class="sw-panel">
          <div class="sw-panel-head">
            <span class="t">月度趋势</span>
            <span class="sp"></span>
            <el-select v-model="metric" size="small" style="width: 160px">
              <el-option v-for="m in PERF_METRICS" :key="m.value" :label="m.label" :value="m.value" />
            </el-select>
            <el-radio-group v-model="trendMode" size="small" style="margin-left: 8px">
              <el-radio-button label="all">全部船舶</el-radio-button>
              <el-radio-button label="sameType">同类型对照</el-radio-button>
            </el-radio-group>
          </div>
          <EChart :option="trendOption" height="280px" />
          <div class="rpt-hint">纵轴只放一个指标（下拉切换），避免双轴误读；点表格行可高亮对应曲线。</div>
        </div>
        <div class="sw-panel">
          <div class="sw-panel-head"><span class="t">选中船舶</span></div>
          <div v-if="selectedRow" class="sw-field-grid">
            <div class="sw-field"><div class="label">船号 · 船名</div><div class="val">{{ selectedRow.code }} · {{ selectedRow.name }}</div></div>
            <div class="sw-field"><div class="label">船型 / 作业类型</div><div class="val">{{ selectedRow.type }} / {{ selectedRow.trade }}</div></div>
            <div class="sw-field"><div class="label">应出勤 / 实出勤</div><div class="val">{{ selectedRow.shouldDays }} / {{ selectedRow.actualDays }} 船日</div></div>
            <div class="sw-field"><div class="label">作业小时</div><div class="val">{{ selectedRow.hours }} h</div></div>
            <div class="sw-field"><div class="label">能耗</div><div class="val">{{ selectedRow.energy }}</div></div>
            <div class="sw-field"><div class="label">考核结论</div><div class="val">
              <el-tag size="small" :type="selectedRow.result === '达标' ? 'success' : selectedRow.result === '待核算' ? 'info' : 'danger'" effect="plain">{{ selectedRow.result }}</el-tag>
            </div></div>
          </div>
          <div v-else class="rpt-hint">点击下方绩效表任意行，查看该船明细。</div>
          <div class="rpt-hint" v-if="selectedRow && selectedRow.note">{{ selectedRow.note }}</div>
        </div>
      </div>

      <div class="sw-panel" style="margin-top: 12px">
        <div class="sw-panel-head"><span class="t">船舶绩效表</span><span class="sp"></span><span class="hint">点「作业小时」「能耗」「查看」进入钻取</span></div>
        <el-table :data="rows" size="small" border highlight-current-row row-class-name="rpt-row-click" @row-click="selectRow">
          <el-table-column prop="code" label="船号" width="104" />
          <el-table-column prop="name" label="船名" width="90" />
          <el-table-column prop="type" label="船型" width="90" />
          <el-table-column label="应出勤 / 实出勤" width="130" align="right">
            <template #default="{ row }">{{ row.shouldDays }} / {{ row.actualDays }}</template>
          </el-table-column>
          <el-table-column label="作业小时" width="110" align="right">
            <template #default="{ row }">
              <span class="rpt-cell-link" @click.stop="openShifts(row)">{{ row.hours }} h</span>
              <el-tag v-if="row.note && row.note.includes('重叠')" size="small" type="warning" effect="plain" style="margin-left: 4px">待核算</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="验收量" width="130" align="right">
            <template #default="{ row }">{{ row.qty }} {{ row.qtyUnit }}</template>
          </el-table-column>
          <el-table-column label="能耗" width="110" align="right">
            <template #default="{ row }"><span class="rpt-cell-link" @click.stop="openEnergy(row)">{{ row.energy }}</span></template>
          </el-table-column>
          <el-table-column prop="maint" label="维保金额" width="94" align="right" />
          <el-table-column label="应完成 / 已完成任务" width="150" align="right">
            <template #default="{ row }">{{ row.tasksShould }} / {{ row.tasksDone }}</template>
          </el-table-column>
          <el-table-column label="考核" width="96" align="center">
            <template #default="{ row }"><span class="rpt-cell-link" @click.stop="openAppraisal(row)">查看</span></template>
          </el-table-column>
        </el-table>
        <div class="rpt-hint">班次重叠未去重时「作业小时」标待核算，并显示重叠时长；去重后重算单位小时工作量与能耗。</div>
      </div>
    </RptShell>

    <DrillDrawer v-model="shiftOpen" :title="drillRow ? drillRow.code + ' · 作业小时' : '作业小时'" :sub="'考核期间 ' + PERF_PERIOD" :snapshot="cur" width="720px" @export="exportShifts">
      <el-table :data="PERF_SHIFTS" size="small" border>
        <el-table-column prop="no" label="班次号" width="150" />
        <el-table-column prop="task" label="任务号" width="150" />
        <el-table-column prop="from" label="起" width="120" />
        <el-table-column prop="to" label="止" width="120" />
        <el-table-column prop="hours" label="小时" width="70" align="right" />
        <el-table-column prop="src" label="来源" width="100" />
        <el-table-column label="重叠" width="90" align="center">
          <template #default="{ row }">
            <el-tag v-if="row.overlap" size="small" type="warning" effect="plain">重叠</el-tag>
            <span v-else>—</span>
          </template>
        </el-table-column>
        <el-table-column prop="note" label="说明" min-width="180" />
      </el-table>
      <div class="rpt-hint">重叠段着色显示；去重前合计 26 h、去重后 24 h，页面作业小时以去重后为准。</div>
    </DrillDrawer>

    <DrillDrawer v-model="energyOpen" :title="drillRow ? drillRow.code + ' · 能耗凭证' : '能耗凭证'" :sub="'考核期间 ' + PERF_PERIOD" :snapshot="cur" width="720px" @export="exportEnergy">
      <el-table :data="PERF_ENERGY" size="small" border>
        <el-table-column prop="date" label="日期" width="120" />
        <el-table-column prop="qty" label="数量" width="100" align="right" />
        <el-table-column prop="amount" label="金额" width="120" align="right" />
        <el-table-column prop="alloc" label="分配方式" width="140" />
        <el-table-column prop="src" label="来源单号" min-width="130" />
      </el-table>
      <div class="rpt-hint">能耗按作业小时分摊到船舶；跨船共用加油单时按分摊比例拆，不重复计入。</div>
    </DrillDrawer>

    <DrillDrawer v-model="appraisalOpen" :title="drillRow ? drillRow.code + ' · 考核明细' : '考核明细'" :sub="'考核期间 ' + PERF_PERIOD" :snapshot="cur" width="720px" @export="exportAppraisal">
      <el-table :data="PERF_APPRAISAL" size="small" border>
        <el-table-column prop="item" label="指标" width="150" />
        <el-table-column prop="std" label="标准" width="120" />
        <el-table-column prop="raw" label="原值" width="110" />
        <el-table-column label="结果" width="100">
          <template #default="{ row }">
            <el-tag size="small" :type="row.result === '达标' ? 'success' : row.result === '待核算' ? 'info' : 'danger'" effect="plain">{{ row.result }}</el-tag>
          </template>
        </el-table-column>
      </el-table>
      <div class="rpt-hint">未去重或数据缺项时结果标「待核算」，不参与达标率统计。</div>
    </DrillDrawer>
  </div>
</template>

<script setup>
import { computed, reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'
import RptShell from '../../components/report/RptShell.vue'
import KpiCard from '../../components/report/KpiCard.vue'
import EChart from '../../components/report/EChart.vue'
import DrillDrawer from '../../components/report/DrillDrawer.vue'
import { REPORT_MAP, snapshotsOf, downloadCsv, UNITS_OF_REPORT, SEGMENTS_OF_REPORT } from '../../mock/report-suite'
import {
  PERF_PERIOD, PERF_KPIS, PERF_MONTHS, PERF_SERIES, PERF_METRICS,
  PERF_ROWS, PERF_SHIFTS, PERF_ENERGY, PERF_APPRAISAL
} from '../../mock/report-perf-data'

const meta = REPORT_MAP['vessel-performance']
const snaps = snapshotsOf('vessel-performance')
const curId = ref(snaps[0].id)
const cur = computed(() => snaps.find((s) => s.id === curId.value) || snaps[0])

const f = reactive({ type: 'all', keyword: '', trade: 'all', unit: 'all', seg: 'all' })
const applied = reactive({ ...f })
const metric = ref('attendance')
const trendMode = ref('all')
const selectedId = ref('V-01')

const exportMeta = computed(() => ({
  scope: '考核范围：' + (applied.type === 'all' ? '全部船型' : applied.type) + ' · 期间 ' + PERF_PERIOD,
  bookLabel: '船舶运营绩效报表（指标 + 趋势 + 绩效表）'
}))

const typeOptions = computed(() => Array.from(new Set(PERF_ROWS.map((r) => r.type))))
const tradeOptions = computed(() => Array.from(new Set(PERF_ROWS.map((r) => r.trade))))
const unitOptionsOf = computed(() => UNITS_OF_REPORT.map((u) => ({ value: u.id, label: u.name })))

const rows = computed(() => PERF_ROWS.filter((r) => {
  if (applied.type !== 'all' && r.type !== applied.type) return false
  if (applied.trade !== 'all' && r.trade !== applied.trade) return false
  if (applied.unit !== 'all' && r.unitId !== applied.unit) return false
  if (applied.keyword && !(r.code + r.name).includes(applied.keyword)) return false
  return true
}))
const selectedRow = computed(() => PERF_ROWS.find((r) => r.id === selectedId.value) || null)

const trendOption = computed(() => {
  const colors = ['#2f6fd0', '#01b27b', '#e9a23b', '#7a6ff0', '#3aa8c1', '#9aa7ba']
  const list = rows.value.filter((r) => trendMode.value === 'all' || (selectedRow.value && r.type === selectedRow.value.type))
  const series = list.map((r, i) => ({
    name: r.code,
    type: 'line',
    smooth: true,
    symbol: 'circle',
    symbolSize: 4,
    data: PERF_SERIES[metric.value] ? PERF_SERIES[metric.value][r.id] : [],
    itemStyle: { color: colors[i % 6] },
    lineStyle: { width: r.id === selectedId.value ? 3 : 1.5 }
  }))
  return {
    tooltip: { trigger: 'axis' },
    legend: { top: 0, right: 8, itemWidth: 12, itemHeight: 8, type: 'scroll' },
    grid: { left: 48, right: 18, top: 40, bottom: 28 },
    xAxis: { type: 'category', data: PERF_MONTHS.map((m) => m + ' 月'), axisLabel: { color: '#6b7a90' }, axisLine: { lineStyle: { color: '#d5ddea' } } },
    yAxis: { type: 'value', splitLine: { lineStyle: { color: '#eef2f7' } }, axisLabel: { color: '#8a99ad' } },
    series
  }
})

function selectRow(row) { selectedId.value = row.id }

const shiftOpen = ref(false)
const energyOpen = ref(false)
const appraisalOpen = ref(false)
const drillRow = ref(null)

function openShifts(row) { drillRow.value = row; shiftOpen.value = true }
function openEnergy(row) { drillRow.value = row; energyOpen.value = true }
function openAppraisal(row) { drillRow.value = row; appraisalOpen.value = true }

function onQuery() {
  Object.assign(applied, f)
  ElMessage.success('已按当前条件重新取数（版次 ' + cur.value.ver + '）')
}
function onReset() {
  Object.assign(f, { type: 'all', keyword: '', trade: 'all', unit: 'all', seg: 'all' })
  Object.assign(applied, f)
}
function onSnap(id) { curId.value = id }

function exportShifts() {
  downloadCsv('班次明细_' + cur.value.id + '.csv',
    ['班次号', '任务号', '起', '止', '小时', '来源', '重叠'],
    PERF_SHIFTS.map((r) => [r.no, r.task, r.from, r.to, r.hours, r.src, r.overlap ? '是' : '否']))
  ElMessage.success('已导出当前钻取结果，并记入导出留痕')
}
function exportEnergy() {
  downloadCsv('能耗凭证_' + cur.value.id + '.csv',
    ['日期', '数量', '金额', '分配方式', '来源单号'],
    PERF_ENERGY.map((r) => [r.date, r.qty, r.amount, r.alloc, r.src]))
  ElMessage.success('已导出当前钻取结果，并记入导出留痕')
}
function exportAppraisal() {
  downloadCsv('考核明细_' + cur.value.id + '.csv',
    ['指标', '标准', '原值', '结果'],
    PERF_APPRAISAL.map((r) => [r.item, r.std, r.raw, r.result]))
  ElMessage.success('已导出当前钻取结果，并记入导出留痕')
}

function onExport(mode) {
  const head = ['船号', '船名', '船型', '应出勤', '实出勤', '作业小时', '验收量', '单位', '能耗', '维保', '应完成', '已完成', '考核']
  const body = rows.value.map((r) => [r.code, r.name, r.type, r.shouldDays, r.actualDays, r.hours, r.qty, r.qtyUnit, r.energy, r.maint, r.tasksShould, r.tasksDone, r.result])
  if (mode === 'book') {
    downloadCsv('船舶运营绩效合册_' + cur.value.id + '.csv',
      ['表', ...head],
      [
        ...body.map((r) => ['绩效表', ...r]),
        ...PERF_KPIS.map((k) => ['指标卡', k.label, '', '', '', '', k.value + ' ' + k.unit, '', '', '', '', '', '', ''])
      ])
  } else {
    downloadCsv('船舶运营绩效_' + cur.value.id + '.csv', head, body)
  }
  ElMessage.success('导出完成：表头已带业务截止时间、统计范围与版次（' + cur.value.id + '），并记入审计留痕')
}
</script>
