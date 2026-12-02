<template>
  <RptShell
    :title="meta.title" :sub="meta.sub" :code="meta.code"
    :snapshots="snaps" :current="curId"
    :export-meta="{ scope: scopeText, bookLabel: '档案清单' }"
    @query="doQuery" @reset="doReset" @export="doExport" @snapshot-change="onSnap"
  >
    <template #filters>
      <span class="sw-sub">统计基准日</span>
      <el-date-picker v-model="f.baseDate" type="date" size="small" value-format="YYYY-MM-DD" style="width: 150px" :disabled-date="notFuture" />
      <span class="sw-sub">对比日期</span>
      <el-date-picker v-model="f.compareDate" type="date" size="small" value-format="YYYY-MM-DD" style="width: 150px" :disabled-date="notFuture" clearable />
      <el-select v-model="f.unit" size="small" placeholder="全部单位" clearable style="width: 140px">
        <el-option v-for="u in unitOptions" :key="u.value" :value="u.value" :label="u.label" />
      </el-select>
      <el-select v-model="f.water" size="small" placeholder="全部水域" clearable style="width: 130px">
        <el-option v-for="w in waters" :key="w" :value="w" :label="w" />
      </el-select>
      <el-select v-model="f.dim" size="small" style="width: 132px">
        <el-option v-for="d in STATIC_DIMENSIONS" :key="d.value" :value="d.value" :label="d.label" />
      </el-select>
    </template>

    <div class="sw-panel" style="padding: 10px 14px">
      <div class="rpt-toolbar" style="margin: 0">
        <span class="sw-sub">摘要（按当前维度筛选）：</span>
        <el-tag type="primary" effect="plain">在册 {{ rows.length }} 座</el-tag>
        <el-tag type="success" effect="plain">有坐标 {{ locatedCount }} 座</el-tag>
        <el-tag type="warning" effect="plain" class="rpt-cell-link" @click="toggleMissing">属性未填 {{ missingCount }} 座</el-tag>
        <span class="sw-sub" v-if="f.compareDate">对比 {{ f.compareDate }}：在册 {{ compareRows.length }} 座（增减 {{ diffCount >= 0 ? '+' : '' }}{{ diffCount }}）</span>
        <div class="sp"></div>
        <span class="sw-sub">基准日不晚于今日；档案按当日生效版本判定。</span>
      </div>
    </div>

    <div class="sw-split main-right">
      <div class="sw-col sw-panel">
        <div class="rpt-sec">坐标分布（按{{ dimLabel }}着色）
          <div class="sp"></div>
          <span class="sw-sub">含已定位 {{ locatedCount }} 座；未定位 0 座</span>
        </div>
        <EChart :option="scatterOption" height="380px" />
        <div class="sw-note">点击图例或地图点只做筛选，不改变统计口径；档案属性以右侧清单为准。</div>
      </div>
      <div class="sw-col sw-panel">
        <div class="rpt-sec">{{ dimLabel }}构成
          <div class="sp"></div>
          <el-button v-if="category" link type="primary" size="small" @click="category = ''">全部类别</el-button>
        </div>
        <EChart :option="donutOption" height="230px" />
        <div class="rpt-hint">属性完整率：{{ ((rows.length - missingCount) / (rows.length || 1) * 100).toFixed(1) }}%，未填属性会在清单中标识。<br />类别较多时自动切换横向条形。</div>
      </div>
    </div>

    <div class="sw-panel">
      <div class="rpt-sec">航标档案清单（基准日 {{ f.baseDate }}）
        <div class="sp"></div>
        <span class="sw-sub">共 {{ rows.length }} 座；点行查看当期有效属性与档案版本历史</span>
      </div>
      <el-table :data="pageRows" size="small" border style="width: 100%" @row-click="openRow" row-class-name="rpt-row-click">
        <el-table-column label="航标编号" width="120" prop="no" />
        <el-table-column label="名称" width="130" prop="name" />
        <el-table-column label="类型" width="100" prop="type" />
        <el-table-column label="水域" width="120" prop="water" />
        <el-table-column label="灯质" width="110" prop="light" />
        <el-table-column label="结构材质" width="130">
          <template #default="{ row }">
            {{ row.material }}
            <el-tag v-if="row.attrMissing" size="small" type="warning" effect="plain" style="margin-left: 4px">未填</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="归属单位" width="150">
          <template #default="{ row }">{{ unitLabel(row.unitId) }}</template>
        </el-table-column>
        <el-table-column label="位置" width="150">
          <template #default="{ row }">{{ row.lng.toFixed(3) }}, {{ row.lat.toFixed(3) }}</template>
        </el-table-column>
        <el-table-column label="生效日期" width="110" prop="effective" />
        <el-table-column label="状态" width="90" prop="status" />
      </el-table>
      <div class="sw-pager">
        <span class="sw-sub">共 {{ rows.length }} 条</span>
        <el-pagination small layout="prev, pager, next" :total="rows.length" :page-size="8"
          :current-page="page" @current-change="(p) => (page = p)" />
      </div>
    </div>

    <el-drawer v-model="drawerOpen" size="720px" :with-header="false">
      <div class="rpt-drill-head">
        <div>
          <div class="t">{{ current ? current.name + '（' + current.no + '）档案' : '' }}</div>
          <div class="s">当期有效属性基于基准日 {{ f.baseDate }} 生效档案；历史版本只读。</div>
        </div>
        <div class="sp"></div>
        <el-button size="small" text @click="drawerOpen = false">关闭</el-button>
      </div>
      <div class="rpt-drill-body" v-if="current">
        <table class="sw-compare" style="width: 100%">
          <tbody>
            <tr v-for="(v, k) in attrRows" :key="k"><th>{{ k }}</th><td>{{ v }}</td></tr>
          </tbody>
        </table>
        <div class="rpt-sec" style="margin-top: 14px">档案版本历史</div>
        <div class="sw-timeline">
          <div v-for="(h, i) in ARCHIVE_HISTORY" :key="h.ver" class="sw-tl-item" :class="{ done: i === 0 }">
            <div class="h">{{ h.ver }} · {{ h.time }}</div>
            <div class="t">{{ h.note }}（{{ h.by }}）</div>
          </div>
        </div>
        <div class="sw-note">档案页只读；属性变更请走「航标异动变更」流程，变更后重新生成报表快照。</div>
      </div>
    </el-drawer>
  </RptShell>
</template>

<script setup>
import { computed, reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'
import RptShell from '../../components/report/RptShell.vue'
import EChart from '../../components/report/EChart.vue'
import { REPORT_MAP, snapshotsOf, BEACON_ROWS, unitOptions, unitLabel, fmtNum, downloadCsv } from '../../mock/report-suite'
import { STATIC_DIMENSIONS, STATIC_ATTR_FIELDS, ARCHIVE_HISTORY } from '../../mock/report-beacon-data'

const meta = REPORT_MAP['beacon-static']
const snaps = snapshotsOf('beacon-static')
const curId = ref(snaps[0].id)
const cur = computed(() => snaps.find((s) => s.id === curId.value) || snaps[0])

const f = reactive({ baseDate: '2026-12-01', compareDate: '', unit: '', water: '', dim: 'type' })
const category = ref('')
const onlyMissing = ref(false)
const page = ref(1)
const drawerOpen = ref(false)
const current = ref(null)

const waters = [...new Set(BEACON_ROWS.map((b) => b.water))]
const dimLabel = computed(() => (STATIC_DIMENSIONS.find((d) => d.value === f.dim) || {}).label || '航标类型')

function dimOf(b) {
  if (f.dim === 'unit') return unitLabel(b.unitId)
  return b[f.dim]
}
const rows = computed(() => BEACON_ROWS
  .filter((b) => b.status !== '已撤除')
  .filter((b) => !f.unit || b.unitId === f.unit)
  .filter((b) => !f.water || b.water === f.water)
  .filter((b) => !category.value || dimOf(b) === category.value)
  .filter((b) => !onlyMissing.value || b.attrMissing))
const compareRows = computed(() => (f.compareDate ? BEACON_ROWS.filter((b) => b.status !== '已撤除' && b.effective <= f.compareDate) : []))
const diffCount = computed(() => rows.value.length - compareRows.value.length)
const locatedCount = computed(() => rows.value.filter((b) => b.lng && b.lat).length)
const missingCount = computed(() => rows.value.filter((b) => b.attrMissing).length)
const pageRows = computed(() => rows.value.slice((page.value - 1) * 8, page.value * 8))

const cats = computed(() => {
  const m = new Map()
  rows.value.forEach((b) => { const k = dimOf(b); m.set(k, (m.get(k) || 0) + 1) })
  return [...m.entries()].map(([name, value]) => ({ name, value }))
})

const scatterOption = computed(() => ({
  tooltip: {
    formatter: (p) => p.data.name + '（' + p.data.no + '）<br/>经度 ' + p.data.value[0] + '<br/>纬度 ' + p.data.value[1]
  },
  legend: { top: 0, type: 'scroll', itemWidth: 10, textStyle: { fontSize: 11 } },
  grid: { left: 54, right: 16, top: 34, bottom: 40 },
  xAxis: { type: 'value', name: '经度', min: 108, max: 111.2, axisLabel: { fontSize: 10 }, splitLine: { lineStyle: { color: '#f0f4fa' } } },
  yAxis: { type: 'value', name: '纬度', min: 18, max: 20.4, axisLabel: { fontSize: 10 }, splitLine: { lineStyle: { color: '#f0f4fa' } } },
  series: cats.value.length ? cats.value.map((c, i) => ({
    name: c.name, type: 'scatter', symbolSize: 12,
    itemStyle: { color: ['#1845a0', '#01b27b', '#e6a23c', '#8e6fd8', '#4d94ff', '#f56c6c'][i % 6] },
    data: rows.value.filter((b) => dimOf(b) === c.name).map((b) => ({ value: [b.lng, b.lat], name: b.name, no: b.no }))
  })) : []
}))

const donutOption = computed(() => {
  const many = cats.value.length > 6
  return {
    tooltip: { trigger: 'item', formatter: '{b}：{c} 座（{d}%）' },
    series: [{
      type: many ? 'bar' : 'pie',
      radius: many ? undefined : ['42%', '68%'],
      center: many ? undefined : ['50%', '52%'],
      data: cats.value,
      label: { fontSize: 11, formatter: many ? '{b} {c}' : '{b}\n{c} 座' }
    }]
  }
})

function notFuture(d) { return d.getTime() > Date.now() }
function toggleMissing() { onlyMissing.value = !onlyMissing.value; page.value = 1 }
function openRow(row) { current.value = row; drawerOpen.value = true }
const attrRows = computed(() => {
  if (!current.value) return {}
  const b = current.value
  return {
    '航标编号': b.no, '航标名称': b.name, '航标类型': b.type, '所在水域': b.water, '灯质': b.light,
    '结构材质': b.material, '管理单位': unitLabel(b.unitId), '坐标（CGCS2000）': b.lng.toFixed(4) + ', ' + b.lat.toFixed(4),
    '生效日期': b.effective
  }
})

function onSnap(id) { curId.value = id }
function doQuery() { ElMessage.success('已按基准日 ' + f.baseDate + ' 生成档案快照视图') }
function doReset() {
  Object.assign(f, { baseDate: '2026-12-01', compareDate: '', unit: '', water: '', dim: 'type' })
  category.value = ''; onlyMissing.value = false; page.value = 1
  ElMessage.info('已重置筛选条件')
}
function doExport() {
  const header = ['航标编号', '名称', '类型', '水域', '灯质', '材质', '管理单位', '经度', '纬度', '生效日期', '基准日', '版次']
  const body = rows.value.map((b) => [b.no, b.name, b.type, b.water, b.light, b.material, unitLabel(b.unitId), b.lng, b.lat, b.effective, f.baseDate, cur.value.ver])
  downloadCsv('航标静态信息_' + cur.value.id + '.csv', header, body)
  ElMessage.success('已导出档案清单并记录留痕')
}
</script>
