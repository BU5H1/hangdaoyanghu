<template>
  <RptShell
    :title="meta.title" :sub="meta.sub" :code="meta.code"
    :snapshots="snaps" :current="curId"
    :export-meta="{ scope: scopeText, bookLabel: '四项比率合册' }"
    @query="doQuery" @reset="doReset" @export="doExport" @snapshot-change="onSnap"
  >
    <template #actions>
      <el-button size="small" @click="compareOpen = true">版本对照</el-button>
    </template>
    <template #filters>
      <el-select v-model="f.period" size="small" style="width: 120px">
        <el-option value="2026-11" label="2026-11" />
        <el-option value="2026-10" label="2026-10" />
      </el-select>
      <el-select v-model="f.unit" size="small" placeholder="全部单位" clearable style="width: 140px">
        <el-option v-for="u in unitOptions" :key="u.value" :value="u.value" :label="u.label" />
      </el-select>
      <el-select v-model="f.seg" size="small" placeholder="全部航段" clearable style="width: 190px">
        <el-option v-for="s in segOptions" :key="s.value" :value="s.value" :label="s.label" />
      </el-select>
      <el-select v-model="f.trade" size="small" placeholder="全部专业" clearable style="width: 130px">
        <el-option v-for="t in PLAN_TRADES" :key="t.value" :value="t.value" :label="t.label" />
      </el-select>
      <el-select v-model="f.level" size="small" style="width: 112px">
        <el-option value="project" label="项目级" />
        <el-option value="segment" label="航段级" />
      </el-select>
      <el-date-picker v-model="f.cutoff" type="date" size="small" value-format="YYYY-MM-DD"
        placeholder="截止日期" style="width: 150px" :disabled-date="notFuture" />
    </template>

    <div class="sw-kpis four">
      <KpiCard v-for="k in EXEC_KPIS" :key="k.key" :kpi="k" />
    </div>

    <div class="sw-split two">
      <div class="sw-panel">
        <div class="rpt-sec">计划量 vs 验收量（按航段）
          <div class="sp"></div>
          <span class="sw-sub">单位：按行内计量单位，不跨单位合计</span>
        </div>
        <EChart :option="barOption" height="260px" />
      </div>
      <div class="sw-panel">
        <div class="rpt-sec">四项比率趋势
          <div class="sp"></div>
          <el-button size="small" text type="primary" @click="openEvents">事件清单钻取</el-button>
        </div>
        <EChart :option="trendOption" height="260px" />
      </div>
    </div>

    <div class="sw-panel">
      <div class="rpt-toolbar">
        <div class="rpt-sec" style="margin: 0">执行明细</div>
        <div class="sp"></div>
        <span class="sw-sub">差额为负数的行高亮；点「已验收量」「超期数」可下钻，点「及时处置率」卡片可查看事件</span>
      </div>
      <el-table :data="rows" size="small" border style="width: 100%">
        <el-table-column label="计划号" width="142" prop="code" />
        <el-table-column label="航段" min-width="160">
          <template #default="{ row }">{{ segmentLabel(row.segId) }}</template>
        </el-table-column>
        <el-table-column label="作业类型" width="100">
          <template #default="{ row }">{{ TRADE_LABEL[row.trade] }}</template>
        </el-table-column>
        <el-table-column label="单位" width="130">
          <template #default="{ row }">{{ unitLabel(row.unitId) }}</template>
        </el-table-column>
        <el-table-column label="计划量" width="110" align="right">
          <template #default="{ row }">{{ fmtNum(row.plan) }} {{ row.unit }}</template>
        </el-table-column>
        <el-table-column label="已验收量" width="120" align="right">
          <template #default="{ row }">
            <span class="rpt-cell-link" @click="openAccepted(row)">{{ fmtNum(row.accepted) }} {{ row.unit }}</span>
          </template>
        </el-table-column>
        <el-table-column label="差额" width="120" align="right">
          <template #default="{ row }">
            <span :class="execDiff(row).gap < 0 ? 'rpt-diff' : ''">{{ execDiff(row).gapText }}（{{ execDiff(row).pct === null ? '—' : execDiff(row).pct + '%' }}）</span>
          </template>
        </el-table-column>
        <el-table-column label="应执行数" width="92" align="right" prop="due" />
        <el-table-column label="已执行数" width="92" align="right" prop="done" />
        <el-table-column label="超期数" width="88" align="right">
          <template #default="{ row }">
            <span v-if="row.overdue" class="rpt-cell-link" @click="openOverdue(row)">{{ row.overdue }}</span>
            <span v-else>0</span>
          </template>
        </el-table-column>
      </el-table>
      <div class="sw-note" style="margin-top: 8px">
        计划完成率 = 已验收 6 km / 计划 10 km = 60.0%；待验收 2 km 在钻取中单列，不进入分子。截止日期不得晚于当前时间。
      </div>
    </div>

    <DrillDrawer v-model="drillOpen" :title="drillTitle" :sub="drillSub" :snapshot="cur" @export="exportDrill">
      <template v-if="drillType === 'accepted'">
        <div class="sw-banner info" style="margin-bottom: 8px"><span class="ico">i</span><div>已验收 6.0 km；另有 2.0 km 已报待验收，单列如下（不进入完成率）。</div></div>
        <el-table :data="EXEC_DRILL.accepted" size="small" border style="width: 100%">
          <el-table-column label="验收单号" width="140" prop="no" />
          <el-table-column label="计划号" width="140" prop="code" />
          <el-table-column label="数量" width="90" prop="qty" />
          <el-table-column label="验收时间" width="110" prop="time" />
          <el-table-column label="源任务号" width="150" prop="task" />
          <el-table-column label="结果" min-width="200" prop="result" />
        </el-table>
      </template>
      <template v-else-if="drillType === 'overdue'">
        <el-table :data="EXEC_DRILL.overdue" size="small" border style="width: 100%">
          <el-table-column label="任务号" width="150" prop="task" />
          <el-table-column label="计划号" width="140" prop="code" />
          <el-table-column label="截止" width="110" prop="due" />
          <el-table-column label="实际完成" width="110" prop="finish" />
          <el-table-column label="超期时长" width="100" prop="over" />
          <el-table-column label="状态" min-width="140" prop="status" />
        </el-table>
        <div class="sw-note" style="margin-top: 8px">超期数按任务号去重；已批准延期的任务带批文，不计入逾期率。</div>
      </template>
      <template v-else>
        <el-table :data="EXEC_DRILL.events" size="small" border style="width: 100%">
          <el-table-column label="事件号" width="140" prop="no" />
          <el-table-column label="事件" min-width="200" prop="name" />
          <el-table-column label="发生时间" width="150" prop="time" />
          <el-table-column label="处置时限" width="150" prop="limit" />
          <el-table-column label="完成时间" width="150" prop="finish" />
          <el-table-column label="及时" width="72">
            <template #default="{ row }">
              <el-tag size="small" :type="row.onTime ? 'success' : 'danger'" effect="plain">{{ row.onTime ? '是' : '否' }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="说明" min-width="220">
            <template #default="{ row }">{{ row.note || '—' }}</template>
          </el-table-column>
        </el-table>
        <div class="sw-note" style="margin-top: 8px">及时处置率 22 / 25 = 88.0%；未到期事件与已判定数据问题的记录不进入分母。</div>
      </template>
    </DrillDrawer>

    <el-dialog v-model="compareOpen" title="版本对照" width="720px">
      <div class="rpt-compare-grid">
        <div>
          <h4>{{ EXEC_COMPARE.left.ver }}（当前 · 截止 {{ EXEC_COMPARE.left.cutoff }}）</h4>
          <table class="sw-compare" style="width: 100%">
            <tbody><tr v-for="r in EXEC_COMPARE.left.rows" :key="r.k"><th>{{ r.k }}</th><td>{{ r.v }}</td></tr></tbody>
          </table>
        </div>
        <div>
          <h4>{{ EXEC_COMPARE.right.ver }}（对比 · 截止 {{ EXEC_COMPARE.right.cutoff }}）</h4>
          <table class="sw-compare" style="width: 100%">
            <tbody>
              <tr v-for="(r, i) in EXEC_COMPARE.right.rows" :key="r.k">
                <th>{{ r.k }}</th>
                <td>{{ r.v }} <span v-if="r.v !== EXEC_COMPARE.left.rows[i].v" class="rpt-diff">（差异）</span></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
      <div class="sw-note" style="margin-top: 10px">差异仅由业务数据与截止时点变化引起，规则版本一致（{{ cur.rule }}）；两版快照均保留，可随时回看。</div>
    </el-dialog>
  </RptShell>
</template>

<script setup>
import { computed, reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'
import RptShell from '../../components/report/RptShell.vue'
import KpiCard from '../../components/report/KpiCard.vue'
import DrillDrawer from '../../components/report/DrillDrawer.vue'
import EChart from '../../components/report/EChart.vue'
import { REPORT_MAP, snapshotsOf, fmtNum, downloadCsv, segOptions, unitOptions, segmentLabel, unitLabel } from '../../mock/report-suite'
import { PLAN_TRADES, TRADE_LABEL, EXEC_KPIS, EXEC_BAR_ROWS, EXEC_TREND, EXEC_ROWS, EXEC_DRILL, EXEC_COMPARE, execDiff } from '../../mock/report-plan-data'

const meta = REPORT_MAP['plan-execution']
const snaps = snapshotsOf('plan-execution')
const curId = ref(snaps[0].id)
const cur = computed(() => snaps.find((s) => s.id === curId.value) || snaps[0])

const f = reactive({ period: '2026-11', unit: '', seg: '', trade: '', level: 'project', cutoff: '2026-12-01' })
const compareOpen = ref(false)
const drillOpen = ref(false)
const drillType = ref('accepted')
const drillRow = ref(null)

const scopeText = computed(() => f.period + ' · 截止 ' + f.cutoff)
const rows = computed(() => EXEC_ROWS.filter((r) => (!f.unit || r.unitId === f.unit) && (!f.seg || r.segId === f.seg) && (!f.trade || r.trade === f.trade)))

const barOption = computed(() => ({
  tooltip: { trigger: 'axis' },
  legend: { data: ['计划量', '已验收量'], right: 0, top: 0, itemWidth: 12, textStyle: { fontSize: 11 } },
  grid: { left: 56, right: 12, top: 30, bottom: 40 },
  xAxis: { type: 'category', data: EXEC_BAR_ROWS.map((r) => r.name), axisLabel: { fontSize: 10, interval: 0, rotate: 18 } },
  yAxis: { type: 'value', axisLabel: { fontSize: 11 } },
  series: [
    { name: '计划量', type: 'bar', barWidth: 16, data: EXEC_BAR_ROWS.map((r) => r.plan), itemStyle: { color: '#9fc4ff', borderRadius: [2, 2, 0, 0] } },
    { name: '已验收量', type: 'bar', barWidth: 16, data: EXEC_BAR_ROWS.map((r) => r.accepted), itemStyle: { color: '#1845a0', borderRadius: [2, 2, 0, 0] } }
  ]
}))
const trendOption = computed(() => ({
  tooltip: { trigger: 'axis' },
  legend: { data: ['完成率', '执行率', '及时率', '逾期率'], top: 0, itemWidth: 12, textStyle: { fontSize: 11 } },
  grid: { left: 44, right: 12, top: 34, bottom: 28 },
  xAxis: { type: 'category', data: EXEC_TREND.months.map((m) => m + '月'), axisLabel: { fontSize: 11 } },
  yAxis: { type: 'value', min: 0, max: 100, axisLabel: { fontSize: 11, formatter: '{value}%' } },
  series: [
    { name: '完成率', type: 'line', smooth: true, symbolSize: 5, data: EXEC_TREND.completion, lineStyle: { width: 2 } },
    { name: '执行率', type: 'line', smooth: true, symbolSize: 5, data: EXEC_TREND.execution, lineStyle: { width: 2 } },
    { name: '及时率', type: 'line', smooth: true, symbolSize: 5, data: EXEC_TREND.timely, lineStyle: { width: 2 } },
    { name: '逾期率', type: 'line', smooth: true, symbolSize: 5, data: EXEC_TREND.overdue, lineStyle: { width: 2, type: 'dashed' } }
  ]
}))

const drillTitle = computed(() => {
  if (drillType.value === 'accepted') return '已验收量钻取：验收单与源任务'
  if (drillType.value === 'overdue') return '超期数钻取：任务清单'
  return '及时处置率钻取：事件清单'
})
const drillSub = computed(() => (drillRow.value ? drillRow.value.code + ' · ' + segmentLabel(drillRow.value.segId) : '全部对象'))

function openAccepted(row) { drillRow.value = row; drillType.value = 'accepted'; drillOpen.value = true }
function openOverdue(row) { drillRow.value = row; drillType.value = 'overdue'; drillOpen.value = true }
function openEvents() { drillRow.value = null; drillType.value = 'events'; drillOpen.value = true }
function notFuture(d) { return d.getTime() > Date.now() }
function onSnap(id) { curId.value = id }
function doQuery() { ElMessage.success('已按当前条件查询（截止 ' + f.cutoff + '，不得晚于当前时间）') }
function doReset() { Object.assign(f, { period: '2026-11', unit: '', seg: '', trade: '', level: 'project', cutoff: '2026-12-01' }); ElMessage.info('已重置筛选条件') }

function doExport(mode) {
  if (mode === 'book') {
    downloadCsv('计划执行统计_合册_' + cur.value.id + '.csv', ['指标', '值', '分子', '分母'],
      EXEC_KPIS.map((k) => [k.label, k.value + k.unit, k.num, k.den]))
  } else {
    downloadCsv('计划执行统计_明细_' + cur.value.id + '.csv',
      ['计划号', '航段', '作业类型', '单位', '计划量', '单位', '已验收量', '差额', '应执行', '已执行', '超期', '截止', '版次'],
      rows.value.map((r) => [r.code, segmentLabel(r.segId), TRADE_LABEL[r.trade], unitLabel(r.unitId), r.plan, r.unit, r.accepted, execDiff(r).gapText, r.due, r.done, r.overdue, cur.value.cutoff, cur.value.ver]))
  }
  ElMessage.success('已导出并记录留痕')
}
function exportDrill() {
  if (drillType.value === 'accepted') {
    downloadCsv('钻取_已验收明细.csv', ['验收单号', '计划号', '数量', '验收时间', '源任务', '结果'], EXEC_DRILL.accepted.map((r) => [r.no, r.code, r.qty, r.time, r.task, r.result]))
  } else if (drillType.value === 'overdue') {
    downloadCsv('钻取_超期任务.csv', ['任务号', '计划号', '截止', '完成', '超期', '状态'], EXEC_DRILL.overdue.map((r) => [r.task, r.code, r.due, r.finish, r.over, r.status]))
  } else {
    downloadCsv('钻取_及时处置事件.csv', ['事件号', '事件', '发生', '时限', '完成', '及时'], EXEC_DRILL.events.map((r) => [r.no, r.name, r.time, r.limit, r.finish, r.onTime ? '是' : '否']))
  }
  ElMessage.success('已导出当前钻取结果')
}
</script>
