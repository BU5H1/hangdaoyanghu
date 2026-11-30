<template>
  <div class="gap-wrap">
    <div class="panel chip-row">
      <div v-for="k in kpis" :key="k.key" class="chip clickable" :class="[k.tone, { active: activeKpi === k.key }]" @click="toggleKpi(k.key)">
        <span class="cn">{{ k.value }}</span>
        <span class="cl">{{ k.label }}</span>
      </div>
      <span class="sp" />
      <span class="muted">{{ SAMPLE_TAG }}</span>
      <el-button size="small" :icon="DataAnalysis" @click="emit('goto-quality')">质量报告</el-button>
    </div>

    <div v-if="context" class="panel ctx">
      <el-tag type="warning" effect="plain">来自告警 {{ context.alarmId }}</el-tag>
      <span class="ctx-t">
        站点 {{ stationName(context.stationId) }} · 通道 {{ context.channelId }}（{{ context.element }}）· 异常区间
        {{ fmtTime(context.from) }} 至 {{ fmtTime(context.to) }}
      </span>
      <span class="sp" />
      <el-button link type="primary" size="small" @click="emit('view-alarm', context.alarmId)">查看原告警</el-button>
      <el-button link size="small" @click="emit('clear-context')">清除带入条件</el-button>
    </div>

    <div class="panel filter-panel">
      <el-form :inline="true" size="default" @submit.prevent>
        <el-form-item label="站点">
          <el-select v-model="q.stationId" placeholder="全部" clearable filterable style="width: 200px">
            <el-option v-for="s in STATIONS" :key="s.id" :label="s.name" :value="s.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="设备 / 通道">
          <el-select v-model="q.channelId" placeholder="全部" clearable style="width: 200px">
            <el-option v-for="c in channelOptions" :key="c.id" :label="c.element + '（' + c.unit + '）'" :value="c.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="要素">
          <el-select v-model="q.element" placeholder="全部" clearable style="width: 110px">
            <el-option v-for="e in elementOptions" :key="e" :label="e" :value="e" />
          </el-select>
        </el-form-item>
        <el-form-item label="发生时段">
          <el-date-picker v-model="range" type="datetimerange" range-separator="至" start-placeholder="开始" end-placeholder="结束" value-format="YYYY-MM-DD HH:mm" style="width: 320px" />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="q.status" placeholder="全部" clearable style="width: 130px">
            <el-option v-for="t in DICTS.gapStatus" :key="t.value" :label="t.label" :value="t.value" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :icon="Search" @click="noop">查询</el-button>
          <el-button :icon="RefreshLeft" @click="reset">重置</el-button>
        </el-form-item>
      </el-form>
    </div>

    <div class="panel table-panel">
      <el-table :data="filtered" stripe height="calc(100vh - 470px)">
        <el-table-column label="缺口编号" width="180" fixed>
          <template #default="{ row }"><span class="mono">{{ row.id }}</span></template>
        </el-table-column>
        <el-table-column label="站点" min-width="200">
          <template #default="{ row }">
            <div>{{ stationName(row.stationId) }}</div>
            <div class="mono">{{ row.channelId }} · {{ row.element }}</div>
          </template>
        </el-table-column>
        <el-table-column prop="element" label="要素" width="90" />
        <el-table-column label="起止时刻" width="300">
          <template #default="{ row }">
            <span class="mono">{{ fmtTime(row.startAt) }}</span>
            <span class="muted"> 至 </span>
            <span class="mono">{{ fmtTime(row.endAt) }}</span>
          </template>
        </el-table-column>
        <el-table-column label="应采点数" width="100" align="right">
          <template #default="{ row }">{{ expectedSlots(row).length }}</template>
        </el-table-column>
        <el-table-column label="实测已到点数" width="120" align="right">
          <template #default="{ row }">{{ rateStats(row).measured }}</template>
        </el-table-column>
        <el-table-column label="仍缺点数" width="100" align="right">
          <template #default="{ row }">
            <b :class="rateStats(row).missing ? 'bad' : 'ok'">{{ rateStats(row).missing }}</b>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="120">
          <template #default="{ row }">
            <el-tag size="small" :type="tagType(dictTone('gapStatus', row.status))" effect="light">{{ dictLabel('gapStatus', row.status) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="130" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" size="small" @click="handle(row)">处理</el-button>
            <el-button v-if="batchesOf(row.id).length" link type="primary" size="small" @click="emit('goto-result', batchesOf(row.id)[0].id)">结果</el-button>
          </template>
        </el-table-column>
        <template #empty>
          <div class="empty">未匹配到记录，请调整条件或重置</div>
        </template>
      </el-table>
    </div>
  </div>
</template>

<script setup>
import { computed, reactive, ref, watch } from 'vue'
import { DataAnalysis, RefreshLeft, Search } from '@element-plus/icons-vue'
import {
  BATCHES, CHANNELS, DICTS, GAPS, SAMPLE_TAG, STATIONS, batchesOf, dictLabel, dictTone, expectedSlots,
  fmtTime, rateStats, stationById, tagType
} from '../../mock/station-ops'

const props = defineProps({ context: { type: Object, default: null } })
const emit = defineEmits(['goto-repair', 'goto-quality', 'goto-result', 'view-alarm', 'clear-context'])

const context = ref(props.context)
const q = reactive({ stationId: '', channelId: '', element: '', status: '' })
const range = ref([])
const activeKpi = ref('')

const kpis = computed(() => [
  { key: 'pending', label: '待处理缺口数（个）', value: GAPS.filter((g) => g.status === 'pending').length, tone: 'bad' },
  { key: 'pendingReview', label: '待复核批次数（批）', value: BATCHES.filter((b) => b.status === 'pendingReview').length, tone: 'warn' },
  { key: 'partial', label: '部分修复缺口数（个）', value: GAPS.filter((g) => g.status === 'partial').length, tone: 'info' }
])

const channelOptions = computed(() => {
  if (!q.stationId) return CHANNELS.filter((c) => !c.resource)
  return CHANNELS.filter((c) => c.stationId === q.stationId && !c.resource)
})
const elementOptions = computed(() => Array.from(new Set(GAPS.map((g) => g.element))))

const filtered = computed(() => GAPS.filter((g) => {
  if (q.stationId && g.stationId !== q.stationId) return false
  if (q.channelId && g.channelId !== q.channelId) return false
  if (q.element && g.element !== q.element) return false
  if (q.status && g.status !== q.status) return false
  if (activeKpi.value === 'pending' && g.status !== 'pending') return false
  if (activeKpi.value === 'partial' && g.status !== 'partial') return false
  if (activeKpi.value === 'pendingReview' && !BATCHES.some((b) => b.gapId === g.id && b.status === 'pendingReview')) return false
  if (context.value) {
    if (g.stationId !== context.value.stationId) return false
    if (context.value.channelId && g.channelId !== context.value.channelId) return false
    if (context.value.gapId && g.id !== context.value.gapId) return false
    if (!context.value.gapId && (g.endAt <= context.value.from || g.startAt >= context.value.to)) return false
  }
  if (range.value && range.value[0] && range.value[1]) {
    const from = new Date(range.value[0]).getTime()
    const to = new Date(range.value[1]).getTime()
    if (g.endAt <= from || g.startAt >= to) return false
  }
  return true
}))

function stationName(id) { const s = stationById(id); return s ? s.name : id }
function toggleKpi(key) { activeKpi.value = activeKpi.value === key ? '' : key }
function reset() {
  q.stationId = ''; q.channelId = ''; q.element = ''; q.status = ''
  range.value = []
  activeKpi.value = ''
  context.value = null
}
function noop() {}
function handle(g) { emit('goto-repair', g.id) }

watch(() => props.context, (v) => { context.value = v })
</script>

<style scoped>
.gap-wrap { display: flex; flex-direction: column; gap: 10px; }
.chip-row { display: flex; align-items: center; gap: 10px; padding: 10px 12px; }
.chip { display: flex; align-items: baseline; gap: 8px; padding: 6px 14px; border-radius: 20px; border: 1px solid #e6ecf5; background: #fbfcfe; }
.chip.clickable { cursor: pointer; }
.chip .cn { font-size: 20px; font-weight: 700; }
.chip .cl { font-size: 12px; color: #5a6b82; }
.chip.bad .cn { color: #e04a4a; }
.chip.warn .cn { color: #d9930b; }
.chip.info .cn { color: #006fff; }
.chip.active { border-color: #2f6fd0; background: #eef5ff; }
.ctx { display: flex; align-items: center; gap: 10px; padding: 8px 12px; font-size: 12px; color: #5a6b82; background: #fffaf0; border-color: #f3e0b8; }
.mono { font-family: ui-monospace, Consolas, monospace; font-size: 12px; color: #5a6b82; }
.muted { color: #8a99ad; font-size: 12px; }
.sp { flex: 1; }
.empty { padding: 22px 0; color: #8a99ad; }
.bad { color: #c04343; }
.ok { color: #019c6c; }
</style>
