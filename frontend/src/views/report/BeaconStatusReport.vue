<template>
  <RptShell
    :title="meta.title" :sub="meta.sub" :code="meta.code"
    :snapshots="snaps" :current="curId"
    :export-meta="{ scope: scopeText, bookLabel: '运行状态合册' }"
    @query="doQuery" @reset="doReset" @export="doExport" @snapshot-change="onSnap"
  >
    <template #filters>
      <el-radio-group v-model="f.period" size="small">
        <el-radio-button value="day">日</el-radio-button>
        <el-radio-button value="week">周</el-radio-button>
        <el-radio-button value="month">月</el-radio-button>
      </el-radio-group>
      <el-select v-model="f.seg" size="small" placeholder="全部航段" clearable style="width: 180px">
        <el-option v-for="s in segOptions" :key="s.value" :value="s.value" :label="s.label" />
      </el-select>
      <el-select v-model="f.type" size="small" placeholder="全部航标类型" clearable style="width: 140px">
        <el-option value="侧面标" label="侧面标" />
        <el-option value="方位标" label="方位标" />
        <el-option value="专用标" label="专用标" />
      </el-select>
      <el-select v-model="f.unit" size="small" placeholder="全部管理单位" clearable style="width: 150px">
        <el-option v-for="u in unitOptions" :key="u.value" :value="u.value" :label="u.label" />
      </el-select>
    </template>

    <div class="sw-kpis five">
      <KpiCard v-for="k in STATUS_KPIS" :key="k.key" :kpi="k" />
    </div>

    <div class="sw-banner info" style="margin-bottom: 12px">
      <span class="ico">i</span>
      <div>{{ STATUS_UNKNOWN.label }}；计划维护区间不计入应监测时长。失常次数按事件号去重，跨期事件只在发生期 +1。</div>
    </div>

    <div class="sw-panel">
      <div class="rpt-sec">趋势：比率折线 + 失常次数柱（双轴）</div>
      <EChart :option="trendOption" height="250px" />
    </div>

    <div class="sw-panel">
      <div class="rpt-sec">逐标时间带（业务状态 / 通信状态）
        <div class="sp"></div>
        <span class="sw-sub">{{ bandFilter ? '已联动筛选：' + bandFilter : '点时段查看来源；点时间带联动下方事件明细' }}</span>
        <el-button v-if="bandFilter" link type="primary" size="small" @click="bandFilter = ''">清除联动</el-button>
      </div>
      <div v-for="b in bands" :key="b.no" class="rpt-band-row">
        <div class="rpt-band-name">
          <b>{{ b.name }}</b>
          <span class="sw-sub">{{ b.no }} · 正常率 {{ b.normalRate }}% · {{ b.events }} 次失常</span>
        </div>
        <div class="rpt-band">
          <i v-for="(s, i) in b.segs" :key="i" :class="{ unknown: s.state === 'unknown' }"
            :style="{ width: bandWidth(s), background: BAND_STATE[s.state].color }"
            :title="BAND_STATE[s.state].label + ' ' + s.s + '-' + s.e + ' 日'" @click="showSeg(b, s)"></i>
        </div>
      </div>
      <div class="rpt-band-legend">
        <span v-for="(v, k) in BAND_STATE" :key="k"><i :style="{ background: v.color }"></i>{{ v.label }}</span>
        <span class="sw-sub">未知区段为斜纹灰，文字标注「未知」，不并入分母。</span>
      </div>
    </div>

    <div class="sw-panel">
      <div class="rpt-sec">失常事件明细
        <div class="sp"></div>
        <span class="sw-sub">共 {{ filteredEvents.length }} 起；跨月事件展开整段，时段按日裁切计入本期</span>
      </div>
      <el-table :data="filteredEvents" size="small" border style="width: 100%">
        <el-table-column label="航标号" width="120" prop="beacon" />
        <el-table-column label="事件号" width="140" prop="no" />
        <el-table-column label="失常类别" width="110" prop="type" />
        <el-table-column label="发现时间" width="150" prop="found" />
        <el-table-column label="恢复期限" width="150" prop="limit" />
        <el-table-column label="恢复时间" width="150" prop="recovered" />
        <el-table-column label="按期" width="72">
          <template #default="{ row }">
            <el-tag size="small" :type="row.onTime === true ? 'success' : row.onTime === false ? 'danger' : 'info'" effect="plain">
              {{ row.onTime === true ? '按期' : row.onTime === false ? '超期' : '未恢复' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="核实" width="90" prop="verified" />
        <el-table-column label="说明" min-width="260">
          <template #default="{ row }">
            {{ row.note || '—' }}
            <el-tag v-if="row.crossMonth" size="small" type="warning" effect="plain" style="margin-left: 6px">跨月</el-tag>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <el-dialog v-model="segOpen" title="状态时段详情" width="460px">
      <table v-if="segInfo" class="sw-compare" style="width: 100%">
        <tbody>
          <tr><th>航标</th><td>{{ segInfo.name }}（{{ segInfo.no }}）</td></tr>
          <tr><th>起止</th><td>{{ segInfo.from }} ~ {{ segInfo.to }}</td></tr>
          <tr><th>持续</th><td>{{ segInfo.days }} 天</td></tr>
          <tr><th>状态</th><td>{{ segInfo.state }}</td></tr>
          <tr><th>来源</th><td>{{ segInfo.src }}</td></tr>
          <tr><th>说明</th><td>{{ segInfo.note || '—' }}</td></tr>
        </tbody>
      </table>
      <div class="sw-note" style="margin-top: 8px">来源可为遥测、现场确认或人工登记；人工登记需附凭证，未知时段不并入分母。</div>
    </el-dialog>
  </RptShell>
</template>

<script setup>
import { computed, reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'
import RptShell from '../../components/report/RptShell.vue'
import KpiCard from '../../components/report/KpiCard.vue'
import EChart from '../../components/report/EChart.vue'
import { REPORT_MAP, snapshotsOf, segOptions, unitOptions, segmentLabel, downloadCsv } from '../../mock/report-suite'
import { STATUS_KPIS, STATUS_UNKNOWN, STATUS_TREND, STATUS_BANDS, STATUS_EVENTS, BAND_STATE } from '../../mock/report-beacon-data'

const meta = REPORT_MAP['beacon-status']
const snaps = snapshotsOf('beacon-status')
const curId = ref(snaps[0].id)
const cur = computed(() => snaps.find((s) => s.id === curId.value) || snaps[0])

const f = reactive({ period: 'month', seg: '', type: '', unit: '' })
const bandFilter = ref('')
const segOpen = ref(false)
const segInfo = ref(null)
const DAYS = 30

const scopeText = computed(() => '2026-11 · ' + (f.period === 'month' ? '月' : f.period === 'week' ? '周' : '日') + '分段')
const bands = computed(() => STATUS_BANDS.filter((b) => !f.unit || b.unitId === f.unit)
  .filter((b) => !f.type || (b.no && (STATUS_BEACON_TYPE[b.no] || '') === f.type)))
const filteredEvents = computed(() => STATUS_EVENTS.filter((e) => !bandFilter.value || e.beacon === bandFilter.value))

const STATUS_BEACON_TYPE = { QZHB0001: '侧面标', QZHB0002: '侧面标', QZHB0003: '侧面标', QZHB0004: '侧面标', QZHB0007: '方位标', QZHB0008: '侧面标', QZHB0009: '侧面标', QZHB0010: '专用标' }

const trendOption = computed(() => ({
  tooltip: { trigger: 'axis' },
  legend: { data: ['正常率', '异常率', '离线率', '失常次数'], top: 0, itemWidth: 12, textStyle: { fontSize: 11 } },
  grid: { left: 48, right: 48, top: 34, bottom: 28 },
  xAxis: { type: 'category', data: STATUS_TREND.months.map((m) => m + '月'), axisLabel: { fontSize: 11 } },
  yAxis: [
    { type: 'value', name: '比率', min: 0, max: 100, axisLabel: { fontSize: 11, formatter: '{value}%' } },
    { type: 'value', name: '次数', min: 0, axisLabel: { fontSize: 11 } }
  ],
  series: [
    { name: '正常率', type: 'line', smooth: true, symbolSize: 5, data: STATUS_TREND.normal },
    { name: '异常率', type: 'line', smooth: true, symbolSize: 5, data: STATUS_TREND.fault },
    { name: '离线率', type: 'line', smooth: true, symbolSize: 5, data: STATUS_TREND.offline },
    { name: '失常次数', type: 'bar', yAxisIndex: 1, barWidth: 18, data: STATUS_TREND.times, itemStyle: { color: '#c6d8f5', borderRadius: [3, 3, 0, 0] } }
  ]
}))

function bandWidth(s) { return ((s.e - s.s + 1) / DAYS * 100).toFixed(3) + '%' }
function showSeg(b, s) {
  segInfo.value = {
    no: b.no, name: b.name, days: s.e - s.s + 1,
    from: '2026-11-' + String(s.s).padStart(2, '0'), to: '2026-11-' + String(s.e).padStart(2, '0'),
    state: BAND_STATE[s.state].label, src: s.src, note: s.note
  }
  bandFilter.value = b.no
  segOpen.value = true
}

function onSnap(id) { curId.value = id }
function doQuery() { ElMessage.success('已按当前条件查询（' + scopeText.value + '）') }
function doReset() { Object.assign(f, { period: 'month', seg: '', type: '', unit: '' }); bandFilter.value = ''; ElMessage.info('已重置筛选条件') }
function doExport(mode) {
  if (mode === 'book') {
    downloadCsv('航标运行状态_合册_' + cur.value.id + '.csv', ['指标', '值', '分母类型', '说明'], STATUS_KPIS.map((k) => [k.label, k.value + k.unit, k.denType || '', k.foot]))
  } else {
    downloadCsv('航标运行状态_事件_' + cur.value.id + '.csv', ['航标号', '事件号', '类别', '发现', '期限', '恢复', '按期', '核实', '跨月'],
      filteredEvents.value.map((e) => [e.beacon, e.no, e.type, e.found, e.limit, e.recovered, e.onTime === null ? '未恢复' : e.onTime ? '按期' : '超期', e.verified, e.crossMonth ? '是' : '否']))
  }
  ElMessage.success('已导出并记录留痕')
}
</script>
