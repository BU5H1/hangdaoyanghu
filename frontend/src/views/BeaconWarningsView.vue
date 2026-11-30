<template>
  <div class="page-wrap">
    <div class="tt-head">
      <span class="bar"></span>
      <h3>预警处置</h3>
      <span class="sub">异常自动识别 · 证据可溯 · 确认派工复核销号闭环</span>
      <span class="sp"></span>
      <div class="acts">
        <el-button v-if="can('stats') || can('relocation')" @click="ruleDrawer = true">
          <el-icon><Setting /></el-icon> 规则配置
        </el-button>
        <el-button @click="exportList"><el-icon><Download /></el-icon> 导出</el-button>
      </div>
    </div>


    <el-tabs v-model="tab" class="op-tabs">
      <el-tab-pane label="预警台账" name="list" />
      <el-tab-pane label="统计分析" name="stats" />
    </el-tabs>

    <template v-if="tab === 'list'">
      <div class="chip-row" style="margin-bottom: 12px">
        <div
          v-for="k in kpis"
          :key="k.value"
          class="chip"
          :class="[k.tone, { picked: query.status === k.value }]"
          style="cursor: pointer"
          @click="pickStatus(k.value)"
        >
          <div class="n">{{ k.count }}</div>
          <div class="l">{{ k.label }}</div>
        </div>
      </div>
      <div class="hint" style="margin: -4px 0 12px">
        统计口径：按事件「最近发生时间」落在所选时间范围内计数；已销号含恢复时长与误报关闭，误报单列统计。
      </div>

      <div class="panel filter-panel">
        <div class="filter-bar">
          <div class="fb-item">
            <span class="fb-label">时间范围</span>
            <el-select v-model="query.range" style="width: 124px">
              <el-option label="近 24 小时" value="24h" />
              <el-option label="近 7 天" value="7d" />
              <el-option label="近 30 天" value="30d" />
              <el-option label="全部" value="all" />
            </el-select>
          </div>
          <div class="fb-item">
            <span class="fb-label">等级</span>
            <el-select v-model="query.level" clearable placeholder="全部" style="width: 104px">
              <el-option v-for="l in ALARM_LEVEL" :key="l.value" :label="l.label" :value="l.value" />
            </el-select>
          </div>
          <div class="fb-item">
            <span class="fb-label">航标</span>
            <el-input v-model="query.keyword" clearable placeholder="编码或名称" style="width: 132px" />
          </div>
          <div class="fb-item">
            <span class="fb-label">来源</span>
            <el-select v-model="query.source" clearable placeholder="全部" style="width: 116px">
              <el-option v-for="s in ALARM_SOURCE" :key="s" :label="s" :value="s" />
            </el-select>
          </div>
          <div class="fb-item">
            <span class="fb-label">处置状态</span>
            <el-select v-model="query.status" clearable placeholder="全部" style="width: 112px">
              <el-option v-for="s in ALARM_STATUS" :key="s.value" :label="s.label" :value="s.value" />
            </el-select>
          </div>
          <div class="fb-item">
            <span class="fb-label">责任单位</span>
            <el-select v-model="query.unit" clearable placeholder="全部" style="width: 140px">
              <el-option v-for="u in units" :key="u" :label="u" :value="u" />
            </el-select>
          </div>
          <div class="fb-actions">
            <el-button type="primary" class="fb-btn" @click="applyFilter"><el-icon><Search /></el-icon>查询</el-button>
            <el-button class="fb-btn" @click="resetFilter"><el-icon><Refresh /></el-icon>重置</el-button>
          </div>
        </div>
      </div>

      <div class="split-2">
        <div class="panel table-panel">
          <div class="panel-head">
            <span class="t">事件列表</span>
            <span class="muted">共 {{ filtered.length }} 条</span>
            <span class="sp"></span>
            <el-tag v-if="chartPick" size="small" type="info" closable @close="clearChartPick">
              图表定位：{{ chartPick.text }}
            </el-tag>
            <el-tag v-if="appliedTags.length" v-for="t in appliedTags" :key="t.key" size="small" closable @close="removeTag(t.key)">
              已应用：{{ t.text }}
            </el-tag>
          </div>
          <el-table
            :data="paged"
            size="small"
            class="dense-table"
            height="calc(100vh - 520px)"
            :row-class-name="rowClass"
            @row-click="openEvent"
          >
            <el-table-column type="expand">
              <template #default="{ row }">
                <div style="padding: 4px 18px 10px">
                  <div class="hint" style="margin-bottom: 6px">
                    该事件为持续事件，已合并 {{ row.count }} 次触发，可展开查看全部证据
                  </div>
                  <el-table :data="row.evidence.slice(0, 3)" size="small" border>
                    <el-table-column prop="at" label="采集时间" width="150" />
                    <el-table-column prop="metric" label="指标" width="100" />
                    <el-table-column label="实测值" width="110">
                      <template #default="{ row: e }">{{ e.value }}{{ e.unit }}</template>
                    </el-table-column>
                    <el-table-column label="质量" width="88">
                      <template #default="{ row: e }">
                        <el-tag size="small" :type="e.quality === 'normal' ? 'success' : e.quality === 'backfill' ? 'warning' : 'info'">
                          {{ e.quality === 'normal' ? '正常' : e.quality === 'backfill' ? '补传' : '异常' }}
                        </el-tag>
                      </template>
                    </el-table-column>
                    <el-table-column prop="note" label="说明" />
                  </el-table>
                  <div class="inline-link" style="margin-top: 6px" @click.stop="openEvent(row)">查看全部证据 →</div>
                </div>
              </template>
            </el-table-column>
            <el-table-column label="事件编号" width="150">
              <template #default="{ row }">
                <span class="mono" style="font-weight: 700">{{ row.id }}</span>
              </template>
            </el-table-column>
            <el-table-column label="定位" width="72" align="center">
              <template #default="{ row }">
                <el-button
                  text
                  size="small"
                  class="locate-btn"
                  :class="{ on: locatedId === row.id }"
                  :disabled="!Number.isFinite(row.lng)"
                  @click.stop="locateEvent(row)"
                >
                  <el-icon><Aim /></el-icon>定位
                </el-button>
              </template>
            </el-table-column>
            <el-table-column label="航标" min-width="132">
              <template #default="{ row }">
                <div>{{ row.beaconName }}</div>
                <div class="muted mono">{{ row.beaconNo }}</div>
              </template>
            </el-table-column>
            <el-table-column label="首发 / 最近" width="150">
              <template #default="{ row }">
                <div>{{ row.firstAt.slice(5, 16) }}</div>
                <div class="muted">{{ row.lastAt.slice(5, 16) }}</div>
              </template>
            </el-table-column>
            <el-table-column label="累计次数" width="86" align="center">
              <template #default="{ row }">
                <span>{{ row.count }}</span>
              </template>
            </el-table-column>
            <el-table-column label="等级" width="92">
              <template #default="{ row }">
                <el-tag size="small" :type="dTag(dTone('ALARM_LEVEL', row.level))">{{
                  dLabel('ALARM_LEVEL', row.level)
                }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column label="类型" width="112">
              <template #default="{ row }">
                <span>{{ row.type }}</span>
                <span v-if="row.merged" class="merge-mark">×{{ row.count }}</span>
              </template>
            </el-table-column>
            <el-table-column label="状态" width="88">
              <template #default="{ row }">
                <el-tag size="small" effect="plain" :type="dTag(dTone('ALARM_STATUS', row.status))">{{
                  dLabel('ALARM_STATUS', row.status)
                }}</el-tag>
              </template>
            </el-table-column>
          </el-table>
          <div style="display: flex; justify-content: flex-end; margin-top: 8px">
            <el-pagination
              v-model:current-page="page"
              :page-size="pageSize"
              :total="filtered.length"
              layout="total, prev, pager, next"
              small
            />
          </div>
        </div>

        <div class="panel panel-narrow">
          <div class="panel-head">
            <span class="t">分布与影响范围</span>
            <span class="sp"></span>
            <span class="muted">共 {{ mapPoints.length }} 个点位</span>
            <el-button v-if="locatedId" text size="small" @click="resetMap">重置视图</el-button>
          </div>
          <SurveyMap
            :markers="mapPoints"
            :areas="mapAreas"
            height="calc(100vh - 520px)"
            :zoom="mapZoom"
            :center="mapCenter"
            :legend="mapLegend"
            @pick="onPick"
          />
          <div v-if="!mapPoints.length" class="hint" style="margin-top: 8px">当前位置与筛选条件下暂无可定位事件。</div>
        </div>
      </div>
    </template>

    <template v-else>
      <div class="panel">
        <div class="panel-head">
          <span class="t">统计分析</span>
          <span class="sp"></span>
          <el-radio-group v-model="period" size="small" @change="drawStats">
            <el-radio-button label="day">日</el-radio-button>
            <el-radio-button label="month">月</el-radio-button>
            <el-radio-button label="quarter">季度</el-radio-button>
          </el-radio-group>
        </div>
        <div class="stat-scope">
          统计口径：航标范围「{{ applied.keyword || '全部航标' }}」；时间范围「{{ periodText }}」；异常类型「灯灭、灯质异常、位置漂移、移位、电压过低、终端离线」；
          状态口径「不含误报（误报单列）」；数据来源「遥测指标 + 传感器事件 + 现场上报 + 外部接入」。
        </div>
        <div class="kpi-3">
          <div class="kpi-card">
            <div class="k">失常次数</div>
            <div class="v">{{ totalFaults }}</div>
            <div class="n">环比上月 {{ totalFaults > 10 ? '+3' : '-2' }} 次；分母为统计期内全部航标失常事件</div>
          </div>
          <div class="kpi-card">
            <div class="k">在线率</div>
            <div class="v">{{ onlineRate }}%</div>
            <div class="n">分母为统计期内应上报终端数（17 台）</div>
          </div>
          <div class="kpi-card">
            <div class="k">恢复及时率</div>
            <div class="v">{{ closure.rate }}%</div>
            <div class="n">恢复及时率 = 24 小时内恢复次数 / 已恢复次数（{{ closure.timely }}/{{ closure.total }}）</div>
          </div>
        </div>
      </div>

      <div class="chart-grid" style="margin-top: 12px">
        <div class="panel">
          <div class="panel-head">
            <span class="t">失常次数（按类型）</span>
            <span class="sp"></span>
            <span v-if="hasSample" class="muted">点击柱状可查看对应台账</span>
          </div>
          <div v-if="hasSample" ref="faultChart" class="chart-box"></div>
          <div v-else class="empty-box">
            <div>样本不足</div>
            <div>统计期内有效观测样本少于阈值，结果不具代表性</div>
            <div class="empty-scope">影响范围：{{ statsScope }}</div>
          </div>
        </div>
        <div class="panel">
          <div class="panel-head">
            <span class="t">在线率</span>
            <span class="sp"></span>
            <span v-if="hasSample" class="muted">点击折线点可查看对应台账</span>
          </div>
          <div v-if="hasSample" ref="onlineChart" class="chart-box"></div>
          <div v-else class="empty-box">
            <div>样本不足</div>
            <div>统计期内有效观测样本少于阈值，结果不具代表性</div>
            <div class="empty-scope">影响范围：{{ statsScope }}</div>
          </div>
        </div>
        <div class="panel">
          <div class="panel-head">
            <span class="t">恢复及时率</span>
            <span class="sp"></span>
            <span v-if="hasSample" class="muted">点击折线点可查看对应台账</span>
          </div>
          <div v-if="hasSample" ref="recoveryChart" class="chart-box"></div>
          <div v-else class="empty-box">
            <div>样本不足</div>
            <div>统计期内有效观测样本少于阈值，结果不具代表性</div>
            <div class="empty-scope">影响范围：{{ statsScope }}</div>
          </div>
        </div>
        <div class="panel">
          <div class="panel-head">
            <span class="t">规则生效记录</span>
            <span class="sp"></span>
            <span class="muted">只读</span>
          </div>
          <el-table :data="RULE_RECORDS" size="small" class="dense-table" height="250px">
            <el-table-column prop="name" label="规则名称" min-width="120" />
            <el-table-column prop="condition" label="条件" min-width="130" />
            <el-table-column prop="version" label="版本" width="64" />
            <el-table-column prop="from" label="生效起" width="96" />
            <el-table-column label="启用" width="70">
              <template #default="{ row }">
                <el-tag size="small" :type="row.enabled ? 'success' : 'info'">{{ row.enabled ? '启用' : '停用' }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="owner" label="更新人" width="120" />
          </el-table>
        </div>
      </div>
    </template>

    <el-drawer v-model="ruleDrawer" title="识别规则配置（只读演示）" size="620px">
      <div class="notice info">
        <span>规则版本与生效记录可追溯；未确认规则触发的事件在详情中标注「规则未确认，事件仅供人工核查」。</span>
      </div>
      <el-table :data="RULE_RECORDS" size="small" class="dense-table">
        <el-table-column prop="id" label="规则号" width="88" />
        <el-table-column prop="name" label="名称" min-width="120" />
        <el-table-column prop="metric" label="指标" width="90" />
        <el-table-column prop="condition" label="条件" min-width="130" />
        <el-table-column prop="duration" label="持续时间" width="110" />
        <el-table-column label="状态" width="76">
          <template #default="{ row }">
            <el-tag size="small" :type="row.enabled ? 'success' : 'info'">{{ row.enabled ? '启用' : '停用' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="note" label="变更说明" min-width="140" />
      </el-table>
    </el-drawer>
  </div>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import * as echarts from 'echarts'
import SurveyMap from '../components/SurveyMap.vue'
import {
  ALARM_LEVEL,
  ALARM_SOURCE,
  ALARM_STATUS,
  BEACON_EVENTS,
  RULE_RECORDS,
  UNITS,
  alarmTrend,
  closureStats,
  dLabel,
  dTag,
  dTone,
  onlineTrend,
  recoveryTrend,
  useBeaconRole
} from '../mock/beacon-ops'

const route = useRoute()
const router = useRouter()
const { can } = useBeaconRole()

const tab = ref(route.query.tab === 'stats' ? 'stats' : 'list')
const period = ref('month')
const page = ref(1)
const pageSize = 12
const ruleDrawer = ref(false)
const units = UNITS

const query = reactive({ range: '30d', level: '', keyword: '', source: '', status: '', unit: '', type: '' })
const applied = reactive({ range: '30d', level: '', keyword: '', source: '', status: '', unit: '', type: '' })

if (route.query.status) {
  query.status = String(route.query.status)
  applied.status = query.status
}

const kpis = computed(() => [
  { value: 'toConfirm', label: '待确认', tone: 'bad', count: BEACON_EVENTS.filter((e) => e.status === 'toConfirm').length },
  { value: 'toHandle', label: '待处置', tone: 'warn', count: BEACON_EVENTS.filter((e) => e.status === 'toHandle').length },
  { value: 'toReview', label: '待复核', tone: 'info', count: BEACON_EVENTS.filter((e) => e.status === 'toReview').length },
  { value: 'closed', label: '已销号', tone: 'ok', count: BEACON_EVENTS.filter((e) => e.status === 'closed').length }
])

const RANGE_MS = { '24h': 24 * 3600e3, '7d': 7 * 24 * 3600e3, '30d': 30 * 24 * 3600e3, all: Infinity }

function inRange(e) {
  const span = RANGE_MS[applied.range] || Infinity
  if (span === Infinity) return true
  return Date.now() - new Date(e.lastAt.replace(/-/g, '/')).getTime() <= span
}

const filtered = computed(() =>
  BEACON_EVENTS.filter((e) => {
    if (!inRange(e)) return false
    if (applied.status && e.status !== applied.status) return false
    if (applied.level && e.level !== applied.level) return false
    if (applied.source && e.source !== applied.source) return false
    if (applied.unit && e.unit !== applied.unit) return false
    if (applied.type && e.type !== applied.type) return false
    if (applied.keyword) {
      const k = applied.keyword.trim()
      if (e.beaconName.indexOf(k) < 0 && e.beaconNo.indexOf(k) < 0 && e.id.indexOf(k) < 0) return false
    }
    return true
  }).sort((a, b) => {
    const rank = { urgent: 0, high: 1, mid: 2, low: 3 }
    if (rank[a.level] !== rank[b.level]) return rank[a.level] - rank[b.level]
    return b.lastAt.localeCompare(a.lastAt)
  })
)

const paged = computed(() => filtered.value.slice((page.value - 1) * pageSize, page.value * pageSize))

const appliedTags = computed(() => {
  const out = []
  if (applied.status) out.push({ key: 'status', text: '状态 ' + dLabel('ALARM_STATUS', applied.status) })
  if (applied.level) out.push({ key: 'level', text: '等级 ' + dLabel('ALARM_LEVEL', applied.level) })
  if (applied.source) out.push({ key: 'source', text: '来源 ' + applied.source })
  if (applied.unit) out.push({ key: 'unit', text: '单位 ' + applied.unit })
  if (applied.keyword) out.push({ key: 'keyword', text: '航标 ' + applied.keyword })
  if (applied.type) out.push({ key: 'type', text: '类型 ' + applied.type })
  return out
})

function removeTag(key) {
  applied[key] = ''
  query[key] = ''
}

const mapPoints = computed(() =>
  filtered.value
    .filter((e) => Number.isFinite(e.lng))
    .map((e) => {
      const hot = locatedId.value === e.id
      return {
        id: e.id,
        lng: e.lng,
        lat: e.lat,
        lnglat: [e.lng, e.lat],
        tone: dTone('ALARM_LEVEL', e.level),
        shape: e.level === 'mid' ? 'diamond' : e.level === 'low' ? 'hollow' : 'circle',
        size: hot ? 22 : 14,
        label: hot || route.query.id === e.id ? dLabel('ALARM_LEVEL', e.level) : '',
        tip: `${e.id} · ${e.beaconName} · ${e.type} · ${dLabel('ALARM_LEVEL', e.level)}`,
        selected: hot || route.query.id === e.id
      }
    })
)

const mapAreas = computed(() =>
  filtered.value
    .filter((e) => Number.isFinite(e.lng) && e.impactRadius)
    .map((e) => ({
      id: e.id,
      type: 'circle',
      lng: e.lng,
      lat: e.lat,
      radius: e.impactRadius,
      color: dTone('ALARM_LEVEL', e.level) === 'bad' ? '#e04a4a' : dTone('ALARM_LEVEL', e.level) === 'warn' ? '#d9930b' : '#006fff',
      fillOpacity: 0.1,
      label: e.impact
    }))
)

const mapLegend = computed(() => [
  { text: '紧急 / 严重', tone: 'bad', round: true },
  { text: '一般', tone: 'warn', round: false },
  { text: '提示', tone: 'info', round: true },
  { text: '影响范围', tone: 'mute', round: true }
])

function rowClass({ row }) {
  return route.query.id === row.id ? 'rule-row-hot' : ''
}

function pickStatus(v) {
  applied.status = applied.status === v ? '' : v
  query.status = applied.status
  page.value = 1
}

function applyFilter() {
  Object.assign(applied, query)
  page.value = 1
  ElMessage.success(`已筛选出 ${filtered.value.length} 条事件`)
}

function resetFilter() {
  Object.assign(query, { range: '30d', level: '', keyword: '', source: '', status: '', unit: '', type: '' })
  Object.assign(applied, query)
  chartPick.value = null
  page.value = 1
}

function openEvent(row) {
  router.push({ path: `/beacon-event/${row.id}` })
}

// —— 列表「定位」：把右侧地图移过去并放大 ——
const mapCenter = ref([19.9, 109.9])
const mapZoom = ref(8)
const locatedId = ref('')

function locateEvent(row) {
  if (!Number.isFinite(row.lng) || !Number.isFinite(row.lat)) {
    ElMessage.warning('该事件暂无可定位坐标')
    return
  }
  locatedId.value = row.id
  mapZoom.value = 13
  mapCenter.value = [row.lat, row.lng]
}

function resetMap() {
  locatedId.value = ''
  mapZoom.value = 8
  mapCenter.value = [19.9, 109.9]
}

function onPick(m) {
  if (m && m.id) router.push({ path: `/beacon-event/${m.id}` })
}

function exportList() {
  ElMessage.success('事件台账已导出（演示）')
}

const closure = computed(() => closureStats())
const totalFaults = computed(() => filtered.value.length)
const hasSample = computed(() => filtered.value.length > 0)
const statsScope = computed(() => {
  const parts = []
  parts.push(applied.keyword ? `航标「${applied.keyword}」` : '全部航标')
  if (applied.level) parts.push(`等级「${dLabel('ALARM_LEVEL', applied.level)}」`)
  if (applied.type) parts.push(`类型「${applied.type}」`)
  if (applied.source) parts.push(`来源「${applied.source}」`)
  if (applied.unit) parts.push(`责任单位「${applied.unit}」`)
  parts.push(periodText.value)
  parts.push(`当前台账 ${filtered.value.length} 条事件`)
  return parts.join(' · ')
})
const chartPick = ref(null)

// 统计图点选 → 回到台账并带上对应筛选
function pickFromChart(kind, p) {
  const label = Array.isArray(p.name) ? p.name[0] : p.name
  const type = kind === '失常次数（按类型）' ? p.seriesName : ''
  const range = period.value === 'day' ? '30d' : 'all'
  Object.assign(query, { range, level: '', keyword: '', source: '', status: '', unit: '', type })
  Object.assign(applied, query)
  chartPick.value = {
    text: `${kind} · ${label}${type ? ' · ' + type : ''}${p.value != null ? ' · ' + p.value : ''}`,
    type,
    label
  }
  page.value = 1
  tab.value = 'list'
}

function clearChartPick() {
  chartPick.value = null
}
const onlineRate = computed(() => onlineTrend(period.value).data.slice(-1)[0] || '—')
const periodText = computed(() => (period.value === 'day' ? '近 12 日' : period.value === 'quarter' ? '近 4 季度' : '近 6 个月'))

const faultChart = ref(null)
const onlineChart = ref(null)
const recoveryChart = ref(null)
let charts = []

function axisBase() {
  return {
    grid: { left: 44, right: 16, top: 30, bottom: 28 },
    tooltip: { trigger: 'axis' },
    xAxis: { type: 'category', axisLine: { lineStyle: { color: '#dfe9f8' } }, axisLabel: { color: '#8aa0bf', fontSize: 11 } },
    yAxis: {
      type: 'value',
      splitLine: { lineStyle: { color: '#f0f5fd' } },
      axisLabel: { color: '#8aa0bf', fontSize: 11 }
    }
  }
}

function drawStats() {
  nextTick(() => {
    charts.forEach((c) => c.dispose())
    charts = []
    if (!hasSample.value) return
    const t = alarmTrend(period.value)
    if (faultChart.value) {
      const c = echarts.init(faultChart.value)
      c.setOption({
        ...axisBase(),
        legend: { top: 0, right: 0, textStyle: { fontSize: 11, color: '#4a5c73' } },
        xAxis: { ...axisBase().xAxis, data: t.labels },
        series: t.series.map((s) => ({ name: s.name, type: 'bar', stack: 'a', barMaxWidth: 22, data: s.data }))
      })
      c.on('click', (p) => pickFromChart('失常次数（按类型）', p))
      charts.push(c)
    }
    const on = onlineTrend(period.value)
    if (onlineChart.value) {
      const c = echarts.init(onlineChart.value)
      c.setOption({
        ...axisBase(),
        xAxis: { ...axisBase().xAxis, data: on.labels },
        yAxis: { ...axisBase().yAxis, min: 90, max: 100, axisLabel: { formatter: '{value}%' } },
        series: [{ type: 'line', smooth: true, data: on.data, areaStyle: { opacity: 0.12 }, itemStyle: { color: '#006fff' } }]
      })
      c.on('click', (p) => pickFromChart('在线率', p))
      charts.push(c)
    }
    const rec = recoveryTrend(period.value)
    if (recoveryChart.value) {
      const c = echarts.init(recoveryChart.value)
      c.setOption({
        ...axisBase(),
        xAxis: { ...axisBase().xAxis, data: rec.labels },
        yAxis: { ...axisBase().yAxis, min: 60, max: 100, axisLabel: { formatter: '{value}%' } },
        series: [{ type: 'line', smooth: true, data: rec.data, areaStyle: { opacity: 0.12 }, itemStyle: { color: '#01b27b' } }]
      })
      c.on('click', (p) => pickFromChart('恢复及时率', p))
      charts.push(c)
    }
  })
}

function resize() {
  charts.forEach((c) => c.resize())
}

watch([tab, period], () => {
  if (tab.value === 'stats') drawStats()
})
watch(hasSample, () => {
  if (tab.value === 'stats') drawStats()
})
watch(() => route.query.id, () => {})
watch(() => route.query.status, (v) => {
  applied.status = v ? String(v) : ''
  query.status = applied.status
})

onMounted(() => {
  window.addEventListener('resize', resize)
  if (tab.value === 'stats') drawStats()
})
onBeforeUnmount(() => {
  window.removeEventListener('resize', resize)
  charts.forEach((c) => c.dispose())
})
</script>

<style scoped>
.chip.picked { box-shadow: 0 0 0 2px #006fff inset; }

/* 查询栏：控件与按钮同一水平线、同一高度 */
.filter-panel { padding: 12px 12px; }
.filter-bar { display: flex; flex-wrap: nowrap; align-items: center; gap: 12px; overflow-x: auto; }
.fb-item { display: flex; align-items: center; gap: 6px; flex: 0 0 auto; }
.fb-label { font-size: 13px; color: #4a5c73; white-space: nowrap; }
.fb-actions { margin-left: auto; display: flex; align-items: center; gap: 8px; flex: 0 0 auto; }
.fb-actions :deep(.el-button) { height: 32px; padding: 0 15px; }
.fb-actions :deep(.el-icon) { font-size: 14px; margin-right: 4px; }
.filter-bar :deep(.el-select__wrapper),
.filter-bar :deep(.el-input__wrapper) { min-height: 32px; }

.locate-btn { padding: 0 4px; color: #4a5c73; }
.locate-btn :deep(.el-icon) { margin-right: 3px; font-size: 14px; }
.locate-btn.on { color: #006fff; font-weight: 600; }

.empty-scope { margin-top: 6px; color: #8a99ad; font-size: 12px; }
.op-tabs :deep(.el-tabs__header) { margin: 0 0 12px; }
</style>
