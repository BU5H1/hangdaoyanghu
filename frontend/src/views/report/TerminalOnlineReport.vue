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
        <el-date-picker v-model="f.period" type="month" value-format="YYYY-MM" style="width: 120px" :clearable="false" />
        <el-select v-model="f.type" style="width: 130px">
          <el-option label="全部设备类型" value="all" />
          <el-option v-for="t in typeOptions" :key="t" :label="t" :value="t" />
        </el-select>
        <el-input v-model="f.keyword" style="width: 140px" clearable placeholder="终端号" />
        <el-input v-model="f.beacon" style="width: 140px" clearable placeholder="绑定航标" />
        <el-select v-model="f.unit" style="width: 168px">
          <el-option label="全部单位" value="all" />
          <el-option v-for="u in unitOptionsOf" :key="u.value" :label="u.label" :value="u.value" />
        </el-select>
        <el-select v-model="f.gran" style="width: 100px">
          <el-option label="时" value="hour" />
          <el-option label="日" value="day" />
          <el-option label="周" value="week" />
        </el-select>
      </template>

      <div class="sw-kpis five">
        <KpiCard v-for="k in TERMINAL_KPIS" :key="k.key" :kpi="{ ...k, unit: '%' }" />
      </div>

      <div class="rpt-sec">
        <div class="rpt-toolbar">
          <el-tag size="small" type="info" effect="plain">规则版本 {{ TERMINAL_META.rule }}</el-tag>
          <span>数据覆盖率 <b>{{ TERMINAL_META.coverage }}</b></span>
          <span class="rpt-hint">{{ TERMINAL_META.unknown }}</span>
          <span class="sp"></span>
          <el-radio-group v-model="heatMode" size="small">
            <el-radio-button label="state">状态</el-radio-button>
            <el-radio-button label="quality">通信质量</el-radio-button>
          </el-radio-group>
        </div>
      </div>

      <div class="sw-panel">
        <div class="sw-panel-head">
          <span class="t">终端时隙热力图</span>
          <span class="sp"></span>
          <span class="hint">横轴时间格（每 2 小时）· 纵轴终端 · 点格子查看该时段报文</span>
        </div>
        <div class="rpt-heat-wrap">
          <div class="rpt-heat" :style="{ gridTemplateColumns: '150px repeat(' + HEAT_HOURS.length + ', 1fr)' }">
            <div class="hh"></div>
            <div v-for="h in HEAT_HOURS" :key="'h' + h" class="hh">{{ h }}</div>
            <template v-for="(row, ri) in heatRows" :key="'r' + ri">
              <div class="hn" :title="row.no + ' ' + row.name">{{ row.no }} · {{ row.name }}</div>
              <div
                v-for="(cell, ci) in row.cells"
                :key="ri + '-' + ci"
                class="hc"
                :style="{ background: cellColor(row, ci, cell) }"
                :title="cellTitle(row, ci, cell)"
                @click="openSlot(row, ci, cell)"
              >{{ cellText(cell) }}</div>
            </template>
          </div>
          <div class="rpt-heat-legend">
            <template v-if="heatMode === 'state'">
              <span v-for="(v, k) in HEAT_STATE" :key="k"><i :style="{ background: v.color }"></i>{{ v.label }}</span>
            </template>
            <template v-else>
              <span><i style="background: #01b27b"></i>≥ 95%（合格）</span>
              <span><i style="background: #e9a23b"></i>90% ~ 95%（关注）</span>
              <span><i style="background: #f56c6c"></i>&lt; 90%（不合格）</span>
              <span><i style="background: #e6ebf2"></i>无数值（未知时段）</span>
            </template>
          </div>
        </div>
      </div>

      <div class="sw-panel" style="margin-top: 12px">
        <div class="sw-panel-head">
          <span class="t">单机诊断</span>
          <span class="sp"></span>
          <span class="hint">点击行查看状态区间 / 报文质量 / 故障凭证</span>
        </div>
        <el-table :data="diagRows" size="small" border row-class-name="rpt-row-click" @row-click="openDiag">
          <el-table-column prop="no" label="终端号" width="126" />
          <el-table-column prop="beacon" label="绑定航标" width="112" />
          <el-table-column prop="name" label="终端名称" min-width="150" />
          <el-table-column prop="type" label="设备类型" width="110" />
          <el-table-column label="应监测时长" width="104" align="right">
            <template #default="{ row }">{{ row.shouldHours }} h</template>
          </el-table-column>
          <el-table-column label="在线 / 离线" width="126" align="right">
            <template #default="{ row }">{{ row.onlineHours }} / {{ row.offlineHours }} h</template>
          </el-table-column>
          <el-table-column label="通信合格率" width="110" align="right">
            <template #default="{ row }">{{ row.commRate }}%</template>
          </el-table-column>
          <el-table-column label="数据完好率" width="110" align="right">
            <template #default="{ row }">{{ row.dataRate }}%</template>
          </el-table-column>
          <el-table-column label="已确认故障" width="100" align="center">
            <template #default="{ row }">{{ row.faultsConfirmed }} 次</template>
          </el-table-column>
        </el-table>
        <div class="rpt-hint">终端层按终端号去重；绑定变更按有效期分段归属，同一终端换绑两个航标时不重复计入在线率分母。</div>
      </div>
    </RptShell>

    <DrillDrawer
      v-model="diagOpen"
      :title="diagRow ? diagRow.no : '终端诊断'"
      :sub="diagRow ? '绑定 ' + diagRow.beacon + ' · ' + diagRow.name : ''"
      :snapshot="cur"
      width="760px"
      @export="exportDiag"
    >
      <template v-if="diagRow">
        <el-tabs v-model="diagTab">
          <el-tab-pane label="状态区间" name="state">
            <el-table :data="TERMINAL_INTERVALS" size="small" border>
              <el-table-column prop="from" label="起" width="130" />
              <el-table-column prop="to" label="止" width="130" />
              <el-table-column prop="state" label="状态" width="90">
                <template #default="{ row }">
                  <el-tag size="small" :type="row.state === '在线' ? 'success' : 'danger'" effect="plain">{{ row.state }}</el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="src" label="来源" min-width="120" />
            </el-table>
            <div class="rpt-hint">状态区间按遥测心跳判定；未知时段单独列出，不并入在线或离线时长。</div>
          </el-tab-pane>
          <el-tab-pane label="报文质量" name="msg">
            <el-table :data="TERMINAL_MESSAGES" size="small" border>
              <el-table-column prop="slot" label="时隙" width="120" />
              <el-table-column prop="should" label="应报" width="70" align="right" />
              <el-table-column prop="arrived" label="到达" width="70" align="right" />
              <el-table-column prop="dup" label="重复" width="70" align="right" />
              <el-table-column prop="late" label="迟到" width="70" align="right" />
              <el-table-column prop="badField" label="缺字段" width="80" align="right" />
              <el-table-column prop="last" label="最后通信" width="100" />
            </el-table>
            <div class="rpt-hint">样例：11-28 02:00 应报 4、到达 3、其中 1 条缺字段 → 通信合格 3/4，数据完好 2/3（迟到 1 条单独计）。</div>
          </el-tab-pane>
          <el-tab-pane label="故障凭证" name="fault">
            <el-table :data="TERMINAL_FAULTS" size="small" border>
              <el-table-column prop="no" label="故障单" width="130" />
              <el-table-column prop="time" label="发现时间" width="150" />
              <el-table-column prop="type" label="故障类型" min-width="120" />
              <el-table-column prop="action" label="处置措施" min-width="120" />
              <el-table-column prop="status" label="状态" width="90" />
            </el-table>
          </el-tab-pane>
        </el-tabs>
      </template>
    </DrillDrawer>
  </div>
</template>

<script setup>
import { computed, reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'
import RptShell from '../../components/report/RptShell.vue'
import KpiCard from '../../components/report/KpiCard.vue'
import DrillDrawer from '../../components/report/DrillDrawer.vue'
import { REPORT_MAP, snapshotsOf, downloadCsv, TERMINALS, UNITS_OF_REPORT } from '../../mock/report-suite'
import {
  TERMINAL_KPIS, TERMINAL_META, HEAT_HOURS, HEAT_ROWS, HEAT_STATE,
  TERMINAL_INTERVALS, TERMINAL_MESSAGES, TERMINAL_FAULTS, TERMINAL_DIAG_ROWS
} from '../../mock/report-beacon-data'

const meta = REPORT_MAP['terminal-online']
const snaps = snapshotsOf('terminal-online')
const curId = ref(snaps[0].id)
const cur = computed(() => snaps.find((s) => s.id === curId.value) || snaps[0])

const f = reactive({ period: '2026-11', type: 'all', keyword: '', beacon: '', unit: 'all', gran: 'hour' })
const applied = reactive({ ...f })
const heatMode = ref('state')

const exportMeta = computed(() => ({
  scope: '统计范围：管辖范围内全部遥测终端 · 期间 ' + applied.period,
  bookLabel: '遥测终端在线状态报表（热力图 + 单机诊断）'
}))

const typeOptions = computed(() => Array.from(new Set(TERMINALS.map((t) => t.type))))
const unitOptionsOf = computed(() => UNITS_OF_REPORT.map((u) => ({ value: u.id, label: u.name })))

const heatRows = computed(() => TERMINAL_DIAG_ROWS.map((t, i) => ({ ...t, cells: HEAT_ROWS[i] || [] })))
const diagRows = computed(() => TERMINAL_DIAG_ROWS.filter((t) => {
  if (applied.type !== 'all' && t.type !== applied.type) return false
  if (applied.unit !== 'all' && t.unitId !== applied.unit) return false
  if (applied.keyword && !t.no.includes(applied.keyword)) return false
  if (applied.beacon && !t.beacon.includes(applied.beacon)) return false
  return true
}))

function cellBg(cell) {
  if (heatMode.value === 'state') return (HEAT_STATE[cell] || {}).color || '#e6ebf2'
  if (cell === 'u' || cell === 'm') return '#e6ebf2'
  return null
}
function cellQuality(row, ci) {
  const base = row.commRate
  const jitter = [2, 1, 0, -1, 1, 0, -2, 0, 1, -1, 0, 2, -1][ci % 13]
  return Math.max(30, Math.min(100, base + jitter))
}
function cellText(cell) {
  if (heatMode.value === 'state') return ''
  return cell === 'u' || cell === 'm' ? '—' : ''
}
function cellTitle(row, ci, cell) {
  const h = HEAT_HOURS[ci]
  if (heatMode.value === 'state') return row.no + ' ' + h + ':00 · ' + (HEAT_STATE[cell] || {}).label
  return row.no + ' ' + h + ':00 · 通信合格率 ' + cellQuality(row, ci) + '%'
}
function cellColor(row, ci, cell) {
  if (heatMode.value === 'state') return cellBg(cell)
  if (cell === 'u' || cell === 'm') return '#e6ebf2'
  const v = cellQuality(row, ci)
  if (v >= 95) return '#01b27b'
  if (v >= 90) return '#e9a23b'
  return '#f56c6c'
}

const diagOpen = ref(false)
const diagRow = ref(null)
const diagTab = ref('state')
function openDiag(row) {
  diagRow.value = row
  diagTab.value = 'state'
  diagOpen.value = true
}

const slotOpen = ref(false)
const slotRow = ref(null)
const slotHour = ref('')
function openSlot(row, ci, cell) {
  slotRow.value = row
  slotHour.value = HEAT_HOURS[ci]
  if (!row) return
  ElMessage.info(row.no + ' ' + slotHour.value + ':00 · ' + (heatMode.value === 'state' ? (HEAT_STATE[cell] || {}).label : '通信合格率 ' + cellQuality(row, ci) + '%') + '（演示：该时隙报文见右侧诊断抽屉「报文质量」）')
  openDiag(row)
  diagTab.value = 'msg'
}

function onQuery() {
  Object.assign(applied, f)
  ElMessage.success('已按当前条件重新取数（规则版本 ' + TERMINAL_META.rule + '）')
}
function onReset() {
  Object.assign(f, { period: '2026-11', type: 'all', keyword: '', beacon: '', unit: 'all', gran: 'hour' })
  Object.assign(applied, f)
}
function onSnap(id) { curId.value = id }

function exportDiag() {
  downloadCsv('终端诊断_' + cur.value.id + '.csv',
    ['终端号', '绑定航标', '设备类型', '应监测时长', '在线', '离线', '通信合格率', '数据完好率', '已确认故障'],
    diagRows.value.map((r) => [r.no, r.beacon, r.type, r.shouldHours, r.onlineHours, r.offlineHours, r.commRate, r.dataRate, r.faultsConfirmed]))
  ElMessage.success('已导出当前钻取结果，并记入导出留痕')
}

function onExport(mode) {
  if (mode === 'book') {
    downloadCsv('遥测终端报表合册_' + cur.value.id + '.csv',
      ['表', '终端号', '项目', '数值'],
      [
        ...TERMINAL_KPIS.map((k) => ['指标卡', '—', k.label, k.value + '%']),
        ...diagRows.value.map((r) => ['单机诊断', r.no, '在线 / 离线', r.onlineHours + ' / ' + r.offlineHours + ' h'])
      ])
  } else {
    downloadCsv('遥测终端在线状态_' + cur.value.id + '.csv',
      ['终端号', '绑定航标', '设备类型', '在线率', '通信合格率', '数据完好率', '故障数'],
      diagRows.value.map((r) => [r.no, r.beacon, r.type, r.onlineRate + '%', r.commRate + '%', r.dataRate + '%', r.faultsConfirmed]))
  }
  ElMessage.success('导出完成：表头已带业务截止时间、统计范围与版次（' + cur.value.id + '），并记入审计留痕')
}
</script>

<style scoped>
.rpt-heat .hc { font-size: 11px; display: flex; align-items: center; justify-content: center; }
</style>
