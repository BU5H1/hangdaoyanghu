<template>
  <RptShell
    :title="meta.title" :sub="meta.sub" :code="meta.code"
    :snapshots="snaps" :current="curId"
    :export-meta="{ scope: scopeText, bookLabel: '异动统计合册' }"
    @query="doQuery" @reset="doReset" @export="doExport" @snapshot-change="onSnap"
  >
    <template #filters>
      <el-date-picker v-model="f.range" type="daterange" size="small" value-format="YYYY-MM-DD"
        start-placeholder="生效日期起" end-placeholder="生效日期止" style="width: 250px" />
      <el-select v-model="f.type" size="small" placeholder="全部异动类型" clearable style="width: 140px">
        <el-option v-for="t in CHANGE_TYPES" :key="t.value" :value="t.value" :label="t.label" />
      </el-select>
      <el-input v-model="f.beacon" size="small" placeholder="航标号 / 名称" clearable style="width: 150px" />
      <el-select v-model="f.unit" size="small" placeholder="全部单位" clearable style="width: 140px">
        <el-option v-for="u in unitOptions" :key="u.value" :value="u.value" :label="u.label" />
      </el-select>
      <el-checkbox v-model="f.includeVoid" size="small">包含作废</el-checkbox>
    </template>

    <div class="sw-kpis three">
      <div class="sw-kpi info"><div class="k">异动单据数</div><div class="v">{{ docCount }}<small>张</small></div><div class="f">去重键：单号</div></div>
      <div class="sw-kpi ok"><div class="k">异动明细次数</div><div class="v">{{ detailCount }}<small>次</small></div><div class="f">去重键：单号 + 对象 + 明细编号</div></div>
      <div class="sw-kpi warn"><div class="k">涉及航标数</div><div class="v">{{ beaconCount }}<small>座</small></div><div class="f">去重键：航标号</div></div>
    </div>
    <div class="sw-banner info" style="margin-bottom: 12px">
      <span class="ico">i</span>
      <div>时间口径为<b>业务生效时间</b>，不是登记时间；一张单据可涉及多座航标，三类计数各自去重，不可互相替代。</div>
    </div>

    <div class="sw-panel">
      <div class="rpt-sec">月度趋势（明细次数）
        <div class="sp"></div>
        <span class="sw-sub">图例可逐类开关</span>
      </div>
      <EChart :option="trendOption" height="250px" />
    </div>

    <div class="sw-panel">
      <div class="rpt-sec">异动单据
        <div class="sp"></div>
        <span class="sw-sub">共 {{ rows.length }} 张；行首箭头展开多明细</span>
      </div>
      <el-table :data="rows" size="small" border style="width: 100%" :row-class-name="rowClass">
        <el-table-column type="expand">
          <template #default="{ row }">
            <el-table :data="row.details" size="small" border style="margin: 0 12px 8px">
              <el-table-column label="航标号" width="120" prop="no" />
              <el-table-column label="名称" width="130" prop="name" />
              <el-table-column label="变更摘要" min-width="200" prop="summary" />
              <el-table-column label="变更前" min-width="180" prop="before" />
              <el-table-column label="变更后" min-width="180" prop="after" />
            </el-table>
          </template>
        </el-table-column>
        <el-table-column label="单号" width="136" prop="id" />
        <el-table-column label="类型" width="92">
          <template #default="{ row }">{{ CHANGE_TYPE_LABEL[row.type] }}</template>
        </el-table-column>
        <el-table-column label="航标" min-width="180">
          <template #default="{ row }">{{ row.details.map((d) => d.name + '（' + d.no + '）').join('、') }}</template>
        </el-table-column>
        <el-table-column label="生效时间" width="150" prop="effect" />
        <el-table-column label="变更摘要" min-width="210">
          <template #default="{ row }">{{ row.details.map((d) => d.summary).join('；') }}</template>
        </el-table-column>
        <el-table-column label="经办单位" width="140">
          <template #default="{ row }">{{ unitLabel(row.unitId) }}</template>
        </el-table-column>
        <el-table-column label="关联事件" width="130" prop="event" />
        <el-table-column label="版本" width="72" prop="ver" />
        <el-table-column label="状态" width="90">
          <template #default="{ row }">
            <el-tag size="small" :type="row.void ? 'info' : 'success'" effect="plain">{{ row.status }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="92" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" size="small" @click="openRow(row)">前后对照</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <el-drawer v-model="drawerOpen" size="820px" :with-header="false">
      <div class="rpt-drill-head">
        <div>
          <div class="t">{{ current ? current.id + ' 前后对照' : '' }}</div>
          <div class="s">按业务生效时间：{{ current && current.effect }}；单号 {{ current && current.id }} · 版本 {{ current && current.ver }}</div>
        </div>
        <div class="sp"></div>
        <el-button size="small" @click="exportCurrent">导出</el-button>
        <el-button size="small" text @click="drawerOpen = false">关闭</el-button>
      </div>
      <div class="rpt-drill-body" v-if="current">
        <div v-for="d in current.details" :key="d.no" style="margin-bottom: 14px">
          <div class="rpt-sec">{{ d.name }}（{{ d.no }}）{{ d.summary }}</div>
          <div class="rpt-compare-grid">
            <div>
              <h4>变更前</h4>
              <div class="sw-field"><div class="val">{{ d.before }}</div></div>
            </div>
            <div>
              <h4>变更后（差异字段加粗）</h4>
              <div class="sw-field"><div class="val sw-strong">{{ d.after }}</div></div>
            </div>
          </div>
        </div>

        <div class="rpt-sec" style="margin-top: 12px">办理时间线</div>
        <div class="sw-timeline">
          <div class="sw-tl-item done"><div class="h">申请 · 2026-11-04 09:12</div><div class="t">经办单位提交异动申请，附现场照片</div></div>
          <div class="sw-tl-item done"><div class="h">审批 · 2026-11-05 15:40</div><div class="t">航标档案岗复核，批复文号 BG-PF-2026-118</div></div>
          <div class="sw-tl-item done"><div class="h">生效 · {{ current.effect }}</div><div class="t">档案版本 {{ current.ver }} 生效，进入月度快照</div></div>
          <div class="sw-tl-item"><div class="h">归档 · 待归档</div><div class="t">凭证齐全后归档（当前演示未归档）</div></div>
        </div>
        <div class="sw-note">凭证：现场照片 3 张、审批单 1 份、原档案版本截图 1 份。</div>
        <div style="margin-top: 10px">
          <el-button size="small" @click="mock('查看原值')">查看原值</el-button>
          <el-button size="small" type="primary" @click="mock('查看有效值')">查看有效值</el-button>
        </div>
      </div>
    </el-drawer>
  </RptShell>
</template>

<script setup>
import { computed, reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'
import RptShell from '../../components/report/RptShell.vue'
import EChart from '../../components/report/EChart.vue'
import { REPORT_MAP, snapshotsOf, unitOptions, unitLabel, downloadCsv } from '../../mock/report-suite'
import { CHANGE_TYPES, CHANGE_TYPE_LABEL, CHANGE_ROWS, CHANGE_TREND } from '../../mock/report-beacon-data'

const meta = REPORT_MAP['beacon-change']
const snaps = snapshotsOf('beacon-change')
const curId = ref(snaps[0].id)
const cur = computed(() => snaps.find((s) => s.id === curId.value) || snaps[0])

const f = reactive({ range: ['2026-11-01', '2026-11-30'], type: '', beacon: '', unit: '', includeVoid: false })
const drawerOpen = ref(false)
const current = ref(null)

const scopeText = computed(() => (f.range ? f.range.join(' 至 ') : '本月') + ' · 业务生效时间口径')
const rows = computed(() => CHANGE_ROWS
  .filter((r) => !r.void || f.includeVoid)
  .filter((r) => !f.type || r.type === f.type)
  .filter((r) => !f.unit || r.unitId === f.unit)
  .filter((r) => !f.beacon || r.details.some((d) => d.no.includes(f.beacon) || d.name.includes(f.beacon)))
  .filter((r) => !f.range || (r.effect.slice(0, 10) >= f.range[0] && r.effect.slice(0, 10) <= f.range[1])))

const docCount = computed(() => rows.value.length)
const detailCount = computed(() => rows.value.reduce((n, r) => n + r.details.length, 0))
const beaconCount = computed(() => new Set(rows.value.flatMap((r) => r.details.map((d) => d.no))).size)

const trendOption = computed(() => ({
  tooltip: { trigger: 'axis' },
  legend: { top: 0, type: 'scroll', itemWidth: 10, textStyle: { fontSize: 11 } },
  grid: { left: 44, right: 16, top: 46, bottom: 26 },
  xAxis: { type: 'category', data: CHANGE_TREND.months.map((m) => m + '月'), axisLabel: { fontSize: 11 } },
  yAxis: { type: 'value', name: '明细次数', axisLabel: { fontSize: 11 } },
  series: CHANGE_TREND.series.map((s) => ({ name: s.name, type: 'line', smooth: true, symbolSize: 4, stack: 'total', areaStyle: { opacity: 0.15 }, data: s.data }))
}))

function rowClass({ row }) { return row.void ? 'rpt-void-row' : '' }
function openRow(row) { current.value = row; drawerOpen.value = true }
function mock(what) { ElMessage.info('演示环境：' + what + '查看已省略，报表页只读') }
function exportCurrent() {
  if (!current.value) return
  downloadCsv('异动单_' + current.value.id + '.csv', ['航标号', '名称', '摘要', '变更前', '变更后', '生效时间'],
    current.value.details.map((d) => [d.no, d.name, d.summary, d.before, d.after, current.value.effect]))
  ElMessage.success('已导出当前单据明细并记录留痕')
}
function onSnap(id) { curId.value = id }
function doQuery() { ElMessage.success('已按业务生效时间查询') }
function doReset() { Object.assign(f, { range: ['2026-11-01', '2026-11-30'], type: '', beacon: '', unit: '', includeVoid: false }); ElMessage.info('已重置筛选条件') }
function doExport(mode) {
  if (mode === 'book') {
    downloadCsv('航标异动变更_合册_' + cur.value.id + '.csv', ['统计项', '数值', '去重键'], [['异动单据数', docCount.value, '单号'], ['异动明细次数', detailCount.value, '单号+对象+明细编号'], ['涉及航标数', beaconCount.value, '航标号']])
  } else {
    downloadCsv('航标异动变更_单据_' + cur.value.id + '.csv', ['单号', '类型', '航标号', '变更摘要', '生效时间', '经办单位', '关联事件', '版本', '状态'],
      rows.value.flatMap((r) => r.details.map((d) => [r.id, CHANGE_TYPE_LABEL[d.type || r.type], d.no, d.summary, r.effect, unitLabel(r.unitId), r.event, r.ver, r.status])))
  }
  ElMessage.success('已导出并记录留痕')
}
</script>
