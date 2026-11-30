<template>
  <div class="page-wrap">
    <div class="tt-head">
      <span class="bar" />
      <h3>运行监测</h3>
      <span class="sub">终端在线状态与指标校验 · 规则化判定 · 点选统计项可筛选台账</span>
      <span class="sp" />
      <div class="acts">
        <el-button :icon="Refresh" @click="reload">刷新</el-button>
      </div>
    </div>

    <div class="panel" style="margin-top: 12px">
      <div class="chip-row">
        <div
          v-for="c in chips"
          :key="c.key"
          class="chip clickable"
          :class="[c.tone, { active: isChipActive(c.key) }]"
          :title="c.key === 'abnormal' ? '只看存在异常指标的终端，再次点击取消' : '按「' + c.label + '」筛选下方台账，再次点击取消'"
          @click="pickChip(c.key)"
        >
          <div class="n">{{ c.n }}</div>
          <div class="l">{{ c.label }}<i v-if="isChipActive(c.key)" class="chip-dot" /></div>
        </div>
      </div>
    </div>

    <div class="panel filter-panel">
      <el-form :inline="true" size="default" @submit.prevent>
        <el-form-item label="设备 / 航标">
          <el-input v-model="query.keyword" clearable placeholder="序列号 / 型号 / 航标名称或编码" style="width: 236px" @keyup.enter="search" />
        </el-form-item>
        <el-form-item label="点位">
          <el-input v-model="query.point" clearable placeholder="设标位置，如 海口湾" style="width: 178px" @keyup.enter="search" />
        </el-form-item>
        <el-form-item label="当前状态">
          <el-select v-model="query.status" clearable placeholder="全部" style="width: 132px">
            <el-option v-for="o in DICTS.commStatus" :key="o.value" :label="o.label" :value="o.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="异常类型">
          <el-select v-model="query.anomaly" clearable placeholder="全部" style="width: 152px">
            <el-option v-for="o in ANOMALY_OPTIONS" :key="o.value" :label="o.label" :value="o.value">
              <span class="opt-row">
                <span>{{ o.label }}</span>
                <span class="opt-n" :class="{ zero: !o.n }">{{ o.n }}</span>
              </span>
            </el-option>
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :icon="Search" @click="search">查询</el-button>
          <el-button :icon="RefreshLeft" @click="reset">重置</el-button>
        </el-form-item>
      </el-form>
    </div>

    <div class="panel table-panel">
      <el-table :data="displayRows" stripe height="calc(100vh - 470px)" @row-dblclick="(row) => $router.push('/terminal-status/' + row.id)">
        <el-table-column type="index" label="序号" width="56" />
        <el-table-column label="终端" min-width="190">
          <template #default="{ row }">
            <div class="term-cell">
              <span class="mono sn">{{ row.sn }}</span>
              <div class="sub-line">
                <span class="muted">{{ row.model }}</span>
                <el-tag size="small" :type="tagType(dictTone('commStatus', row.commStatus))" effect="light">
                  {{ dictLabel('commStatus', row.commStatus) }}
                </el-tag>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="对应航标" min-width="170">
          <template #default="{ row }">
            <div v-if="row.beaconName" class="term-cell">
              <span>{{ row.beaconName }}</span>
              <span class="muted mono">{{ row.beaconNo }}</span>
            </div>
            <span v-else class="muted">未绑定</span>
          </template>
        </el-table-column>
        <el-table-column label="最后采集" width="152">
          <template #default="{ row }">
            <el-tooltip v-if="row.lastSampleAt" :content="'相对现在 ' + fmtRel(row.lastSampleAt)" placement="top">
              <span class="mono">{{ fmtTime(row.lastSampleAt) }}</span>
            </el-tooltip>
            <span v-else class="muted">—</span>
          </template>
        </el-table-column>
        <el-table-column label="最后接收" width="152">
          <template #default="{ row }">
            <el-tooltip v-if="row.lastSampleAt" content="采集后约 3 s 到达平台" placement="top">
              <span class="mono">{{ fmtTime(row.lastSampleAt + 3000) }}</span>
            </el-tooltip>
            <span v-else class="muted">—</span>
          </template>
        </el-table-column>
        <el-table-column label="上报间隔" width="96" align="right">
          <template #default="{ row }">
            <span v-if="row.metrics.length">{{ row.reportInterval }}<span class="unit"> s</span></span>
            <span v-else class="muted">—</span>
          </template>
        </el-table-column>
        <el-table-column label="信号" width="96" align="right">
          <template #default="{ row }">
            <el-tooltip :content="row.c.signal.reason" placement="top" :disabled="!row.c.signal.reason">
              <span :class="cellClass(row.c.signal)">
                {{ row.c.signal.valueText }}<span v-if="hasNum(row.c.signal)" class="unit"> dBm</span>
              </span>
            </el-tooltip>
          </template>
        </el-table-column>
        <el-table-column label="电压" width="92" align="right">
          <template #default="{ row }">
            <el-tooltip :content="row.c.voltage.reason" placement="top" :disabled="!row.c.voltage.reason">
              <span :class="cellClass(row.c.voltage)">
                {{ row.c.voltage.valueText }}<span v-if="hasNum(row.c.voltage)" class="unit"> V</span>
              </span>
            </el-tooltip>
          </template>
        </el-table-column>
        <el-table-column label="漂移" width="96" align="right">
          <template #default="{ row }">
            <el-tooltip :content="row.c.drift.reason" placement="top" :disabled="!row.c.drift.reason">
              <span :class="cellClass(row.c.drift)">
                {{ row.c.drift.valueText }}<span v-if="hasNum(row.c.drift)" class="unit"> m</span>
              </span>
            </el-tooltip>
          </template>
        </el-table-column>
        <el-table-column label="质量状态" width="104">
          <template #default="{ row }">
            <el-tooltip :content="row.q.hint" placement="top" :disabled="!row.q.hint">
              <el-tag size="small" :type="tagType(row.q.tone)" effect="light">{{ row.q.label }}</el-tag>
            </el-tooltip>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="100" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="$router.push('/terminal-status/' + row.id)">状态详情</el-button>
          </template>
        </el-table-column>
        <template #empty>
          <div class="empty-box">暂无符合筛选条件的终端</div>
        </template>
      </el-table>
    </div>
  </div>
</template>

<script setup>
import { computed, reactive, ref } from 'vue'
import { Refresh, RefreshLeft, Search } from '@element-plus/icons-vue'
import { DICTS, TERMINALS, dictLabel, dictTone, fmtRel, fmtTime, metricJudgement, tagType } from '../mock/terminals'

const query = reactive({ keyword: '', point: '', status: '', anomaly: '' })
const applied = reactive({ ...query })
const onlyAbnormal = ref(false)
const tick = ref(0)

const METRICS = ['signal', 'voltage', 'interval', 'drift']

const anomalyCounts = computed(() => {
  const m = { signal: 0, voltage: 0, interval: 0, drift: 0 }
  for (const t of TERMINALS) {
    for (const k of METRICS) if (metricJudgement(t, k).state === 'abnormal') m[k] += 1
  }
  return m
})

const ANOMALY_OPTIONS = computed(() => [
  { value: 'signal', label: '信号强度异常', n: anomalyCounts.value.signal },
  { value: 'voltage', label: '供电电压异常', n: anomalyCounts.value.voltage },
  { value: 'interval', label: '上报间隔超时', n: anomalyCounts.value.interval },
  { value: 'drift', label: '位置漂移超限', n: anomalyCounts.value.drift }
])

const chips = computed(() => [
  { key: 'online', tone: 'ok', label: '在线', n: count('online') },
  { key: 'overdue', tone: 'warn', label: '数据超期', n: count('overdue') },
  { key: 'offline', tone: 'bad', label: '离线', n: count('offline') },
  { key: 'noData', tone: 'mute', label: '未收到数据', n: count('noData') },
  { key: 'notConnected', tone: 'mute', label: '未接入', n: count('notConnected') },
  { key: 'abnormal', tone: 'info', label: '存在异常指标', n: abnormalTerminals.value }
])

function isChipActive(key) {
  return key === 'abnormal' ? onlyAbnormal.value : applied.status === key
}

function pickChip(key) {
  if (key === 'abnormal') {
    onlyAbnormal.value = !onlyAbnormal.value
    return
  }
  query.status = applied.status === key ? '' : key
  onlyAbnormal.value = false
  search()
}

/** 只有正常/异常两种状态有真实数值，其余（未接入 / 暂无数据）不带单位 */
function hasNum(j) {
  return j.state === 'normal' || j.state === 'abnormal'
}

/** 行内四指标判定 + 质量状态，一次算好给模板用 */
function cellsOf(t) {
  const c = {}
  METRICS.forEach((m) => { c[m] = metricJudgement(t, m) })
  return c
}

const QUALITY_RANK = { invalid: 3, backfill: 2, normal: 1 }

function qualityOf(t) {
  if (!t.metrics || !t.metrics.length) return { value: 'notConnected', label: '未接入', tone: 'mute', hint: '无遥测通道，未配置接入' }
  if (!t.lastSampleAt) return { value: 'noData', label: '无数据', tone: 'mute', hint: '通道已配置但从未收到有效记录' }
  if (t.commStatus === 'overdue' || t.commStatus === 'offline') {
    return {
      value: 'stale',
      label: dictLabel('dataQuality', 'stale'),
      tone: dictTone('dataQuality', 'stale'),
      hint: '最近有效记录采集于 ' + fmtTime(t.lastSampleAt)
    }
  }
  let best = 'normal'
  METRICS.forEach((m) => {
    const q = metricJudgement(t, m).quality
    if (q && (QUALITY_RANK[q] || 0) > (QUALITY_RANK[best] || 0)) best = q
  })
  return { value: best, label: dictLabel('dataQuality', best), tone: dictTone('dataQuality', best), hint: '' }
}

function cellClass(j) {
  if (j.state === 'abnormal') return 'v-bad'
  if (j.state === 'undetermined') return 'v-warn'
  if (j.state === 'noData' || j.valueText === '未接入') return 'v-mute'
  return ''
}

const rows = computed(() => {
  tick.value
  const kw = (applied.keyword || '').trim().toLowerCase()
  const pt = (applied.point || '').trim().toLowerCase()
  return TERMINALS.filter((t) => {
    if (applied.status && t.commStatus !== applied.status) return false
    if (applied.anomaly && metricJudgement(t, applied.anomaly).state !== 'abnormal') return false
    if (pt && String(t.installPoint || '').toLowerCase().indexOf(pt) < 0) return false
    if (kw) {
      const hit = [t.sn, t.beaconName, t.beaconNo, t.model].some((v) => String(v || '').toLowerCase().indexOf(kw) >= 0)
      if (!hit) return false
    }
    if (onlyAbnormal.value) {
      const has = METRICS.some((m) => metricJudgement(t, m).state === 'abnormal')
      if (!has) return false
    }
    return true
  })
})

const displayRows = computed(() =>
  rows.value.map((t) => {
    const c = cellsOf(t)
    return {
      ...t,
      c,
      q: qualityOf(t)
    }
  })
)

const abnormalTerminals = computed(() =>
  TERMINALS.filter((t) => METRICS.some((m) => metricJudgement(t, m).state === 'abnormal')).length
)

function count(status) {
  return TERMINALS.filter((t) => t.commStatus === status).length
}

function search() {
  Object.assign(applied, query)
}
function reset() {
  Object.assign(query, { keyword: '', point: '', status: '', anomaly: '' })
  onlyAbnormal.value = false
  search()
}
function reload() {
  tick.value += 1
}
</script>

<style scoped>
.mono { font-family: Consolas, "Courier New", monospace; font-size: 12px; }
.term-cell { display: flex; flex-direction: column; line-height: 1.5; }
.term-cell .sn { font-weight: 700; color: #1845a0; }
.sub-line { display: flex; align-items: center; gap: 6px; }
.unit { color: #9aa9bd; font-size: 11px; }
.v-bad { color: #e04a4a; font-weight: 600; }
.v-warn { color: #d9930b; }
.v-mute { color: #9aa9bd; }
.chip-dot {
  display: inline-block; width: 6px; height: 6px; margin-left: 5px; border-radius: 50%;
  background: #006fff; vertical-align: middle;
}
.opt-row { display: flex; align-items: center; justify-content: space-between; gap: 14px; width: 100%; }
.opt-n {
  min-width: 18px; padding: 0 5px; border-radius: 8px; background: #eef3fb; color: #1845a0;
  font-size: 11px; font-weight: 700; line-height: 16px; text-align: center;
}
.opt-n.zero { background: #f4f6fa; color: #b7c2d3; font-weight: 600; }
</style>
