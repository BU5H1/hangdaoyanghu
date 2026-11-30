<template>
  <div class="his-wrap">
    <div class="panel filter-panel">
      <el-form :inline="true" size="default" @submit.prevent>
        <el-form-item label="站点">
          <el-select v-model="form.stationId" placeholder="请选择站点" filterable style="width: 220px" @change="onStation">
            <el-option v-for="s in STATIONS" :key="s.id" :label="s.name" :value="s.id">
              <span>{{ s.name }}</span><span class="opt-code">{{ s.id }}</span>
            </el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="设备 / 通道">
          <el-select v-model="form.channelId" placeholder="请选择通道" style="width: 220px" @change="onChannel">
            <el-option v-for="c in channelOptions" :key="c.id" :label="channelLabel(c)" :value="c.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="要素">
          <el-select v-model="form.element" placeholder="全部" clearable style="width: 120px">
            <el-option v-for="e in elementOptions" :key="e" :label="e" :value="e" />
          </el-select>
        </el-form-item>
        <el-form-item label="时间区间" :error="timeError">
          <el-date-picker v-model="range" type="datetimerange" range-separator="至" start-placeholder="开始时间" end-placeholder="结束时间" value-format="YYYY-MM-DD HH:mm" style="width: 340px" />
        </el-form-item>
        <el-form-item label="质量状态">
          <el-select v-model="form.quality" multiple collapse-tags placeholder="全部" style="width: 190px">
            <el-option v-for="t in DICTS.quality" :key="t.value" :label="t.label" :value="t.value" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :icon="Search" @click="query">查询</el-button>
          <el-button :icon="RefreshLeft" @click="resetAll">重置</el-button>
        </el-form-item>
      </el-form>
      <div class="ch-meta" v-if="ch">
        <el-tag size="small" effect="plain">{{ ch.element }}</el-tag>
        <span>单位 <b>{{ ch.unit }}</b></span>
        <span>默认基准 <b>{{ ch.defaultDatum || '—' }}</b></span>
        <span v-if="ch.waterLevelDatum">水位基准 <b>{{ ch.waterLevelDatum }}</b></span>
        <span v-if="ch.layer">层位 <b>{{ ch.layer }}</b></span>
        <span class="muted">本区间基准未变更，趋势不分段</span>
        <span>采样周期 <b>{{ ch.samplingPeriodMin }} 分钟</b></span>
        <span class="sp" />
        <span class="muted">{{ SAMPLE_TAG }}</span>
      </div>
      <div class="tags" v-if="snap">
        <span class="muted">本次查询条件：</span>
        <el-tag v-for="(t, i) in condTags" :key="i" size="small" effect="plain">{{ t }}</el-tag>
        <span class="muted">共 {{ rows.length }} 个观测点</span>
      </div>
    </div>

    <div class="panel trend-panel">
      <div class="tp-head">
        <span class="ttl">观测趋势 <span class="muted">{{ ch ? ch.element + '（' + ch.unit + '）' : '' }}</span></span>
        <span class="sp" />
        <el-button size="small" :icon="Download" :disabled="!can('exportHistory') || !rows.length" @click="exportVisible = true">导出</el-button>
      </div>
      <StationTrend
        v-if="ch && rows.length"
        :points="rows"
        :element="ch.element"
        :unit="ch.unit"
        :selected-at="selectedAt"
        :height="250"
        @pick="pickPoint"
      />
      <div v-else class="empty-trend">该时段暂无观测记录，请调整时段</div>
    </div>

    <div class="panel table-panel">
      <el-table ref="tableRef" :data="rows" stripe height="calc(100vh - 620px)" row-key="at" :row-class-name="rowClass">
        <el-table-column label="采集时间" width="170">
          <template #default="{ row }"><span class="mono">{{ fmtTime(row.at) }}</span></template>
        </el-table-column>
        <el-table-column label="接收时间" width="170">
          <template #default="{ row }"><span class="mono">{{ fmtTime(row.receivedAt) }}</span></template>
        </el-table-column>
        <el-table-column label="来源" width="150">
          <template #default="{ row }">
            <el-tag size="small" :type="tagType(dictTone('sourceType', row.sourceType))" effect="light">{{ dictLabel('sourceType', row.sourceType) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="原始值" width="110">
          <template #default="{ row }"><span class="mn">{{ row.rawValue == null ? '—' : num(row.rawValue) }}</span></template>
        </el-table-column>
        <el-table-column label="采用值" width="120">
          <template #default="{ row }"><b class="mn">{{ num(row.adoptedValue) }}</b> <span class="muted">{{ row.unit }}</span></template>
        </el-table-column>
        <el-table-column label="质量" width="110">
          <template #default="{ row }">
            <el-tag size="small" :type="tagType(dictTone('quality', row.quality))" effect="light">{{ dictLabel('quality', row.quality) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="版本" width="80">
          <template #default="{ row }"><span class="mono">v{{ row.version }}</span></template>
        </el-table-column>
        <el-table-column label="操作" width="100" fixed="right">
          <template #default="{ row }"><el-button link type="primary" size="small" @click="openTrace(row)">追溯</el-button></template>
        </el-table-column>
        <template #empty>
          <div class="empty">
            <p>{{ snap ? '该时段暂无观测记录，请调整时段' : '请选择站点与通道后查询' }}</p>
          </div>
        </template>
      </el-table>
    </div>

    <el-drawer v-model="traceVisible" title="观测记录追溯" size="560px">
      <template v-if="trace">
        <el-descriptions :column="2" border size="small">
          <el-descriptions-item label="采集时间" :span="2">{{ fmtTime(trace.at) }}</el-descriptions-item>
          <el-descriptions-item label="接收时间" :span="2">{{ fmtTime(trace.receivedAt) }}</el-descriptions-item>
          <el-descriptions-item label="原始值">{{ trace.rawValue == null ? '—' : num(trace.rawValue) + ' ' + trace.unit }}</el-descriptions-item>
          <el-descriptions-item label="采用值">{{ num(trace.adoptedValue) + ' ' + trace.unit }}</el-descriptions-item>
          <el-descriptions-item label="单位">{{ trace.unit }}</el-descriptions-item>
          <el-descriptions-item label="基准">{{ trace.datum || '—' }}</el-descriptions-item>
          <el-descriptions-item label="质量">{{ dictLabel('quality', trace.quality) }}</el-descriptions-item>
          <el-descriptions-item label="来源">{{ dictLabel('sourceType', trace.sourceType) }}</el-descriptions-item>
          <el-descriptions-item label="来源名称" :span="2">{{ trace.sourceName || '—' }}</el-descriptions-item>
          <el-descriptions-item label="允许用途" :span="2">{{ (trace.allowedUses || []).join('、') || '—' }}</el-descriptions-item>
          <el-descriptions-item label="原始记录编号" :span="2">{{ trace.id }}</el-descriptions-item>
        </el-descriptions>

        <h4 class="h4">版本链</h4>
        <el-timeline>
          <el-timeline-item :timestamp="fmtTime(trace.receivedAt)" placement="top" type="info">
            v1 原始实测入库（值 {{ num(trace.rawValue != null ? trace.rawValue : trace.adoptedValue) }} {{ trace.unit }}）
          </el-timeline-item>
          <el-timeline-item v-if="trace.version > 1" :timestamp="'当前'" placement="top" type="primary">
            v{{ trace.version }} 采用版本（值 {{ num(trace.adoptedValue) }} {{ trace.unit }}，来源 {{ dictLabel('sourceType', trace.sourceType) }}）
            <span v-if="trace.operator" class="muted"> · 处理人 {{ trace.operator }}</span>
          </el-timeline-item>
        </el-timeline>
        <div v-if="trace.repairBatchId" class="batch-line">
          <span>该记录来自补录批次</span>
          <el-button link type="primary" size="small" @click="gotoBatch(trace.repairBatchId)">{{ trace.repairBatchId }}</el-button>
        </div>
      </template>
    </el-drawer>

    <el-dialog v-model="exportVisible" title="导出确认" width="520px">
      <el-descriptions :column="1" border size="small">
        <el-descriptions-item label="站点">{{ snap ? stationName(snap.stationId) : '—' }}</el-descriptions-item>
        <el-descriptions-item label="设备 / 通道">{{ snap && ch ? ch.id + ' · ' + ch.element : '—' }}</el-descriptions-item>
        <el-descriptions-item label="要素">{{ snap ? snap.element || '全部' : '—' }}</el-descriptions-item>
        <el-descriptions-item label="起止时间">{{ snap ? fmtTime(snap.from) + ' 至 ' + fmtTime(snap.to) : '—' }}</el-descriptions-item>
        <el-descriptions-item label="质量状态">{{ snap && snap.quality.length ? snap.quality.map((v) => dictLabel('quality', v)).join('、') : '全部' }}</el-descriptions-item>
        <el-descriptions-item label="单位">{{ ch ? ch.unit : '—' }}</el-descriptions-item>
        <el-descriptions-item label="数据时点">共 {{ rows.length }} 个时点</el-descriptions-item>
      </el-descriptions>
      <p class="hint">导出范围与本次查询条件一致，不会扩大范围。</p>
      <template #footer>
        <el-button @click="exportVisible = false">取消</el-button>
        <el-button type="primary" @click="doExport">确认导出</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { Download, RefreshLeft, Search } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import StationTrend from '../../components/StationTrend.vue'
import {
  DICTS, SAMPLE_TAG, STATIONS, at, can, channelById, channelsOf, dictLabel, dictTone, fmtTime, num,
  pointsBetween, stationById, tagType
} from '../../mock/station-ops'

const props = defineProps({ stationId: { type: String, default: '' }, highlightAt: { type: Number, default: 0 } })
const emit = defineEmits(['goto-batch'])

const form = reactive({ stationId: '', channelId: '', element: '', quality: [] })
const range = ref([new Date(at(6, 0)), new Date(at(12, 0))])
const timeError = ref('')
const snap = ref(null)
const rows = ref([])
const selectedAt = ref(0)
const traceVisible = ref(false)
const trace = ref(null)
const exportVisible = ref(false)
const tableRef = ref(null)

const ch = computed(() => (form.channelId ? channelById(form.channelId) : null))
const channelOptions = computed(() => {
  if (!form.stationId) return []
  return channelsOf(form.stationId).filter((c) => !c.resource)
})
const elementOptions = computed(() => Array.from(new Set(channelOptions.value.map((c) => c.element))))
const condTags = computed(() => {
  if (!snap.value) return []
  const out = [stationName(snap.value.stationId)]
  const c = channelById(snap.value.channelId)
  if (c) out.push(c.id + ' · ' + c.element)
  if (snap.value.element) out.push('要素 ' + snap.value.element)
  out.push(fmtTime(snap.value.from) + ' 至 ' + fmtTime(snap.value.to))
  if (snap.value.quality.length) out.push(snap.value.quality.map((v) => dictLabel('quality', v)).join('、'))
  return out
})

function stationName(id) { const s = stationById(id); return s ? s.name : id }
function channelLabel(c) { return c.element + (c.layer ? ' · ' + c.layer : '') + '（' + c.unit + '）' }

function onStation() {
  const list = channelsOf(form.stationId).filter((c) => !c.resource)
  form.channelId = list.length ? list[0].id : ''
  form.element = ch.value ? ch.value.element : ''
}
function onChannel() {
  if (ch.value) form.element = ch.value.element
}
function resetAll() {
  form.element = ''
  form.quality = []
  range.value = [new Date(at(6, 0)), new Date(at(12, 0))]
  timeError.value = ''
  query()
}

function query() {
  timeError.value = ''
  if (!form.stationId) { ElMessage.warning('请先选择站点'); return }
  if (!form.channelId) { ElMessage.warning('请先选择设备通道'); return }
  const from = range.value && range.value[0] ? new Date(range.value[0]).getTime() : 0
  const to = range.value && range.value[1] ? new Date(range.value[1]).getTime() : 0
  if (!from || !to) { timeError.value = '请选择完整的时间区间'; return }
  if (from >= to) { timeError.value = '开始时间必须早于结束时间'; return }
  snap.value = { stationId: form.stationId, channelId: form.channelId, element: form.element, from: from, to: to, quality: form.quality.slice() }
  let list = pointsBetween(form.channelId, from, to)
  if (form.element && ch.value && ch.value.element !== form.element) list = []
  if (form.quality.length) list = list.filter((p) => form.quality.includes(p.quality))
  rows.value = list
  selectedAt.value = 0
}

function pickPoint(ts) {
  selectedAt.value = ts
  const idx = rows.value.findIndex((r) => r.at === ts)
  if (idx >= 0 && tableRef.value) {
    tableRef.value.setCurrentRow(rows.value[idx])
    const body = tableRef.value.$el && tableRef.value.$el.querySelector('.el-table__body-wrapper')
    if (body) body.scrollTop = Math.max(0, idx * 42 - 84)
  }
}
function rowClass({ row }) { return selectedAt.value && row.at === selectedAt.value ? 'hl-row' : '' }
function openTrace(row) { trace.value = row; traceVisible.value = true }
function gotoBatch(id) { traceVisible.value = false; emit('goto-batch', id) }
function doExport() {
  exportVisible.value = false
  ElMessage.success('已按当前查询条件导出 ' + rows.value.length + ' 个时点（演示环境不生成实际文件）')
}

onMounted(() => {
  form.stationId = props.stationId || 'ST-HK-001'
  onStation()
  if (props.highlightAt) { range.value = [new Date(at(6, 0)), new Date(at(12, 0))] }
  query()
  if (props.highlightAt) pickPoint(props.highlightAt)
})
watch(() => props.stationId, (v) => { if (v) { form.stationId = v; onStation(); query() } })
</script>

<style scoped>
.his-wrap { display: flex; flex-direction: column; gap: 10px; }
.opt-code { float: right; color: #a9b5c6; font-size: 12px; margin-left: 12px; }
.ch-meta { display: flex; align-items: center; gap: 14px; font-size: 12px; color: #5a6b82; border-top: 1px dashed #e6ecf5; margin-top: 8px; padding-top: 8px; flex-wrap: wrap; }
.ch-meta b { color: #1f3550; }
.tags { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; margin-top: 8px; font-size: 12px; }
.trend-panel { padding: 10px 12px 6px; }
.tp-head { display: flex; align-items: center; gap: 8px; margin-bottom: 4px; }
.tp-head .ttl { font-size: 13px; color: #33465e; }
.empty-trend { padding: 40px 0; text-align: center; color: #8a99ad; font-size: 13px; }
.mono { font-family: ui-monospace, Consolas, monospace; font-size: 12px; color: #5a6b82; }
.mn { font-variant-numeric: tabular-nums; color: #1f3550; }
.muted { color: #8a99ad; font-size: 12px; }
.sp { flex: 1; }
.empty { padding: 22px 0; color: #8a99ad; }
.h4 { margin: 14px 0 8px; font-size: 13px; color: #33465e; }
.batch-line { display: flex; align-items: center; gap: 6px; font-size: 12px; color: #5a6b82; }
.hint { font-size: 12px; color: #8a99ad; margin-top: 8px; }
:deep(.hl-row) { background: #eef5ff !important; }
</style>
