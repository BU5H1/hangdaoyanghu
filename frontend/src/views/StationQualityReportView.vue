<template>
  <div class="page-wrap qr-page">
    <el-breadcrumb separator="›" class="crumb">
      <el-breadcrumb-item>航道养护尺度动态管理</el-breadcrumb-item>
      <el-breadcrumb-item>监测站点管理</el-breadcrumb-item>
      <el-breadcrumb-item>质量报告</el-breadcrumb-item>
    </el-breadcrumb>

    <div class="page-head qr-head">
      <div>
        <h3>质量报告</h3>
        <div class="sub qr-sub">
          统计期间 {{ periodText }}
          <span class="dot">·</span>
          <el-tag size="small" type="info" effect="plain">{{ SAMPLE_TAG }}</el-tag>
          <span class="dot">·</span>当前角色 {{ roleLabel }}
          <span class="dot">·</span>实测完整率与含估算覆盖率分口径计算
        </div>
      </div>
      <div class="head-actions qr-actions">
        <el-button v-if="canExport" :icon="Download" @click="exportCsv">导出明细</el-button>
        <el-button type="primary" :icon="Back" @click="goGap">返回缺口工作台</el-button>
      </div>
    </div>

    <div class="panel filter-panel qr-filter">
      <el-form :inline="true" size="default" @submit.prevent>
        <el-form-item label="站点">
          <el-select v-model="draft.stationId" clearable filterable placeholder="全部站点" style="width: 224px">
            <el-option v-for="s in STATIONS" :key="s.id" :label="s.name" :value="s.id">
              <span class="opt-row">
                <span class="opt-name">{{ s.name }}</span>
                <span class="opt-sub">{{ dictLabel('stationType', s.type) }}</span>
              </span>
            </el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="要素">
          <el-select v-model="draft.element" clearable placeholder="全部要素" style="width: 140px">
            <el-option v-for="e in elements" :key="e" :label="e" :value="e" />
          </el-select>
        </el-form-item>
        <el-form-item label="统计期间">
          <el-date-picker
            v-model="draft.range"
            type="datetimerange"
            :default-time="defaultTime"
            range-separator="至"
            start-placeholder="开始时刻"
            end-placeholder="结束时刻"
            style="width: 380px"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :icon="Search" @click="search">查询</el-button>
          <el-button :icon="RefreshLeft" @click="reset">重置</el-button>
        </el-form-item>
      </el-form>
      <div class="qr-filter-hint muted">
        支持从修复结果带入站点、要素与缺口所在期间；统计期间按左闭右开区间计算，最长 31 天，未选择时按今天 06:00–12:00 统计。
      </div>
    </div>

    <div class="panel qr-summary">
      <div class="qr-panel-head">
        <span class="t">质量摘要</span>
        <span class="sp" />
        <span class="muted">{{ periodText }}</span>
      </div>
      <div class="sum-grid">
        <div v-for="c in summaryCards" :key="c.key" class="sum-card" :class="'tone-' + c.tone">
          <div class="k">{{ c.label }}</div>
          <div class="v" :class="{ 'is-na': c.na }">{{ c.value }}</div>
          <div class="f" :class="{ mono: c.mono }">{{ c.sub }}</div>
        </div>
      </div>
      <el-alert
        v-if="!summary.expected"
        class="na-alert"
        type="info"
        :closable="false"
        show-icon
        title="不适用：本时段应采点数为 0"
        description="请调整站点、要素或统计期间后重新查询；两个比例不会以零值或非法数值表示。"
      />
      <div class="rate-note">
        <b>计算口径：</b>实测完整率 =（原始实测 + 人工实测补录 + 历史回填 + 断点续传）÷ 应采点数；
        含估算覆盖率 =（已核实实测 + 经确认插值，按采集时刻去重）÷ 应采点数。
        应采点数为 0 时两率均显示「不适用：本时段应采点数为 0」；估算点不写成实测点，仍缺失点数单独统计。
      </div>
    </div>

    <div class="panel qr-table">
      <div class="qr-panel-head">
        <span class="t">来源明细</span>
        <span class="sp" />
        <span class="muted">{{ tableSummaryText }}</span>
      </div>
      <div class="src-bar">
        <el-radio-group v-model="activeSource" size="small" @change="onSourceChange">
          <el-radio-button v-for="tab in sourceTabs" :key="tab.key" :value="tab.key">
            {{ tab.label }}<span class="src-n">{{ tab.n }}</span>
          </el-radio-button>
        </el-radio-group>
        <span class="src-hint muted">{{ sourceHint }}</span>
      </div>
      <el-table :data="displayRows" stripe class="detail-table" @row-click="openDetail">
        <el-table-column label="站点" width="170">
          <template #default="{ row }">
            <div class="cell-main">{{ row.stationName }}</div>
            <div class="cell-sub">
              <span class="mono">{{ row.stationId }}</span>
              <el-tag size="small" :type="tagType(dictTone('stationType', row.stationType))" effect="light">
                {{ dictLabel('stationType', row.stationType) }}
              </el-tag>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="要素" width="110">
          <template #default="{ row }">
            <div>{{ row.channelLabel }}</div>
            <div class="cell-sub">
              <span class="muted">单位 {{ row.unit || '—' }}</span>
              <span class="muted mono">{{ row.channelId }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="采集时段" width="230">
          <template #default="{ row }">
            <div class="mono period-cell">{{ fmtMinute(row.from) }}</div>
            <div class="mono period-cell">至 {{ fmtMinute(row.to) }}</div>
          </template>
        </el-table-column>
        <el-table-column label="来源类型" width="165">
          <template #default="{ row }">
            <div class="src-tags">
              <el-tag
                v-for="t in sourceTagsOf(row)"
                :key="t.key"
                size="small"
                effect="light"
                :type="tagType(dictTone('sourceType', t.key))"
                :class="{ 'tag-active': activeSource === t.key }"
              >
                {{ t.label }} {{ t.n }}
              </el-tag>
              <span v-if="!sourceTagsOf(row).length" class="muted">—</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="实测点数" width="80" align="right">
          <template #default="{ row }"><span class="num">{{ row.measured }}</span></template>
        </el-table-column>
        <el-table-column label="估算点数" width="80" align="right">
          <template #default="{ row }"><span class="num">{{ row.estimated }}</span></template>
        </el-table-column>
        <el-table-column label="仍缺失点数" width="92" align="right">
          <template #default="{ row }">
            <b :class="row.missing ? 'v-bad' : 'v-ok'">{{ row.missing }}</b>
          </template>
        </el-table-column>
        <el-table-column label="异常原因" width="185">
          <template #default="{ row }">
            <div v-for="(line, i) in reasonLines(row)" :key="i" class="reason-line">{{ line }}</div>
          </template>
        </el-table-column>
        <el-table-column label="关联批次" width="140">
          <template #default="{ row }">
            <div v-if="row.batchIds && row.batchIds.length" class="batch-cell">
              <el-tag v-for="b in row.batchIds" :key="b" size="small" effect="plain" class="mono">{{ b }}</el-tag>
            </div>
            <span v-else-if="row.gapIds && row.gapIds.length" class="muted">缺口未建批次</span>
            <span v-else class="muted">—</span>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="130" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click.stop="openDetail(row)">时点明细</el-button>
            <el-button v-if="row.gapIds && row.gapIds.length" link type="primary" @click.stop="goGapWith(row)">关联缺口</el-button>
          </template>
        </el-table-column>
        <template #empty>
          <div class="empty-box">
            <div v-if="activeSource !== 'all'">未匹配到记录，请调整条件或重置</div>
            <div v-else>该时段暂无观测记录，请调整时段</div>
            <div v-if="activeSource === 'all'" class="muted">也可调整站点、要素或统计期间后重新查询</div>
          </div>
        </template>
      </el-table>
    </div>

    <div class="panel qr-use">
      <div class="qr-panel-head">
        <span class="t">下游使用提示</span>
        <span class="sp" />
        <span class="muted">质量标识与允许用途同时给出，不以颜色单独表达</span>
      </div>
      <div class="use-layout">
        <div class="use-hints">
          <div v-for="(h, i) in useHints" :key="i" class="use-hint">
            <span class="dot-mark" />{{ h }}
          </div>
          <div class="use-extra">
            <div>候选插值生成 ≠ 已批准估算：只有复核通过的估算才计入「经确认估算时点数」与含估算覆盖率。</div>
            <div>批次已提交 ≠ 所有候选行复核通过：来源明细中的采用版本以复核结果为准。</div>
            <div>当前采用值更新 ≠ 原始值或旧版本被删除：时点明细保留原始值、接收时刻与版本记录。</div>
            <div v-if="!canExport" class="muted">当前角色无历史导出权限，仅可查看质量报告。</div>
          </div>
        </div>
        <div class="legend">
          <div v-for="q in qualityLegend" :key="q.value" class="legend-row">
            <el-tag size="small" :type="tagType(q.tone)" effect="light">{{ q.label }}</el-tag>
            <span class="legend-desc">{{ q.desc }}</span>
            <span class="legend-use">允许用途：{{ q.allowed }}</span>
          </div>
        </div>
      </div>
    </div>

    <el-drawer
      v-model="drawerOpen"
      :title="drawerTitle"
      size="64%"
      class="qr-drawer"
      :close-on-click-modal="false"
    >
      <div v-if="activeRow" class="drawer-body">
        <div class="drawer-info panel">
          <div class="di-item"><span class="di-k">站点</span>{{ activeRow.stationName }}（{{ activeRow.stationId }}）</div>
          <div class="di-item"><span class="di-k">要素</span>{{ activeRow.channelLabel }} · 单位 {{ activeRow.unit || '—' }}</div>
          <div class="di-item"><span class="di-k">通道</span><span class="mono">{{ activeRow.channelId }}</span></div>
          <div class="di-item"><span class="di-k">采样周期</span>{{ samplingText(activeRow) }}</div>
          <div class="di-item"><span class="di-k">采集时段</span>{{ fmtTime(activeRow.from) }} 至 {{ fmtTime(activeRow.to) }}（左闭右开）</div>
          <div class="di-item"><span class="di-k">来源聚焦</span>{{ activeSource === 'all' ? '全部来源' : activeSourceLabel }}
            <el-button v-if="activeSource !== 'all'" link type="primary" size="small" @click="showAllSources">查看全部来源</el-button>
          </div>
        </div>

        <div class="mini-sum">
          <div v-for="m in drawerMetrics" :key="m.k" class="mini-card">
            <div class="mk">{{ m.k }}</div>
            <div class="mv">{{ m.v }}</div>
          </div>
        </div>

        <el-alert
          v-if="activePlannedStops.length"
          class="drawer-alert"
          type="info"
          :closable="false"
          show-icon
          :title="'本行登记的计划停采：' + plannedStopText"
          description="计划停采时段不计应采，也不作为缺失；落入该时段的采集点会标注「计划停采，不计应采」。"
        />
        <div v-if="activeStopSlots.length" class="stop-slot-list">
          <div class="stop-slot-head">计划停采时点（不计应采）</div>
          <div v-for="s in activeStopSlots" :key="s.at" class="stop-slot-item">
            <span class="mono">{{ fmtTime(s.at) }}</span>
            <el-tag size="small" type="info" effect="plain">计划停采，不计应采</el-tag>
            <span class="muted">{{ s.reason }}</span>
          </div>
        </div>
        <el-alert
          v-if="activeRow.estimated > 0"
          class="drawer-alert"
          type="warning"
          :closable="false"
          show-icon
          :title="'本行含 ' + activeRow.estimated + ' 个经批准的估算时点'"
          description="该值为经批准的估算，不计入实测完整率；含估算覆盖率与实测完整率须分开阅读。"
        />

        <div class="qr-panel-head drawer-sub-head">
          <span class="t">时点级明细</span>
          <span class="sp" />
          <span class="muted">共 {{ detailPoints.length }} 个时点 · 点击任一时点查看版本记录</span>
        </div>
        <el-table :data="detailPoints" stripe size="small" class="detail-table" :row-class-name="pointRowClass" @row-click="selectPoint">
          <el-table-column label="采集时刻" width="164">
            <template #default="{ row }"><span class="mono">{{ fmtTime(row.at) }}</span></template>
          </el-table-column>
          <el-table-column label="原始值" width="104" align="right">
            <template #default="{ row }"><span class="mono">{{ fmtVal(row.rawValue, activeRow.unit) }}</span></template>
          </el-table-column>
          <el-table-column label="采用值" width="104" align="right">
            <template #default="{ row }"><span class="mono">{{ fmtVal(row.adoptedValue, activeRow.unit) }}</span></template>
          </el-table-column>
          <el-table-column label="质量标识" width="112">
            <template #default="{ row }">
              <el-tag size="small" :type="tagType(qualityToneOf(row))" effect="light">{{ qualityLabelOf(row) }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="来源" width="132">
            <template #default="{ row }">{{ dictLabel('sourceType', row.sourceType) }}</template>
          </el-table-column>
          <el-table-column label="版本" width="74" align="center">
            <template #default="{ row }"><span class="mono">v{{ row.version || 1 }}</span></template>
          </el-table-column>
          <el-table-column label="允许用途" min-width="178">
            <template #default="{ row }">{{ allowedUsesText(row) }}</template>
          </el-table-column>
          <el-table-column label="说明" min-width="230">
            <template #default="{ row }">
              <div v-if="pointNotes(row, activeRow).length" class="note-list">
                <div v-for="(n, i) in pointNotes(row, activeRow)" :key="i" class="point-note">{{ n }}</div>
              </div>
              <span v-else class="muted">—</span>
            </template>
          </el-table-column>
          <template #empty>
            <div class="empty-box">
              <div v-if="activeSource !== 'all'">未匹配到记录，请调整条件或重置</div>
              <div v-else>该时段暂无观测记录，请调整时段</div>
            </div>
          </template>
        </el-table>

        <div class="version-block">
          <div class="vb-title">当前口径与版本更新记录</div>
          <template v-if="selectedPoint">
            <div class="cur-line">
              当前采用版本 <b class="mono">v{{ selectedPoint.version || 1 }}</b>
              · 来源 {{ dictLabel('sourceType', selectedPoint.sourceType) }}
              · 质量标识 {{ qualityLabelOf(selectedPoint) }}
              · 采用值 <b class="mono">{{ fmtVal(selectedPoint.adoptedValue, activeRow.unit) }}</b>
            </div>
            <el-timeline>
              <el-timeline-item
                v-for="it in versionItems"
                :key="it.key"
                :timestamp="it.time"
                :type="it.type"
                placement="top"
              >
                {{ it.text }}
              </el-timeline-item>
            </el-timeline>
            <div class="cur-uses">
              允许用途：{{ allowedUsesText(selectedPoint) }}
              <span v-if="isEstimated(selectedPoint)" class="cur-warn">该值为经批准的估算，不计入实测完整率。</span>
            </div>
          </template>
          <div v-else class="muted version-hint">
            点击上表任一时点，查看当前采用版本、原始值、接收时刻与版本更新记录。
          </div>
        </div>
      </div>

      <template #footer>
        <el-button @click="drawerOpen = false">关闭</el-button>
        <el-button type="primary" :disabled="!activeRow || !activeRow.gapIds || !activeRow.gapIds.length" @click="goGapWith(activeRow)">
          查看关联缺口
        </el-button>
      </template>
    </el-drawer>
  </div>
</template>

<script setup>
import { computed, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Back, Download, RefreshLeft, Search } from '@element-plus/icons-vue'
import {
  DAY,
  DICTS,
  GAPS,
  MIN,
  ROLES,
  SAMPLE_TAG,
  STATIONS,
  at,
  can,
  channelById,
  dictLabel,
  dictTone,
  elementOptions,
  fmtRate,
  fmtTime,
  permState,
  qualityData,
  stationById,
  tagType
} from '../mock/station-ops'

const route = useRoute()
const router = useRouter()

const elements = elementOptions()
const SOURCE_KEYS = ['raw', 'manual', 'backfill', 'resume', 'interpolation']
const SOURCE_LABEL = {}
SOURCE_KEYS.forEach((k) => { SOURCE_LABEL[k] = dictLabel('sourceType', k) })
const SOURCE_TABS = [{ key: 'all', label: '全部' }].concat(SOURCE_KEYS.map((k) => ({ key: k, label: SOURCE_LABEL[k] })))

const QUALITY_ALLOWED = {
  normal: '趋势分析、养护决策参考',
  late: '趋势分析、养护决策参考（按采集时刻归位）',
  missing: '不可用于完整率统计或养护决策',
  abnormal: '仅作异常参考；采用值与原始值均可追溯',
  estimated: '仅趋势分析（估算），不计入实测完整率'
}

const MAX_SPAN = 31 * DAY
const defaultTime = [new Date(2000, 0, 1, 6, 0, 0), new Date(2000, 0, 1, 12, 0, 0)]

function tsOf(v) {
  if (v instanceof Date) return v.getTime()
  if (typeof v === 'number') return isFinite(v) ? v : 0
  if (typeof v === 'string') {
    const n = Number(v)
    if (isFinite(n) && n > 0) return n
    let p = Date.parse(v)
    if (isNaN(p)) p = Date.parse(v.replace(' ', 'T'))
    if (!isNaN(p)) return p
  }
  return 0
}

function defaultRange() {
  return [at(6, 0), at(12, 0)]
}

function initialRange() {
  const from = tsOf(route.query.from)
  const to = tsOf(route.query.to)
  if (from && to && to > from && to - from <= MAX_SPAN) return [from, to]
  return defaultRange()
}

const initRange = initialRange()
const initStation = route.query.stationId ? String(route.query.stationId) : ''
const initElement = route.query.element ? String(route.query.element) : ''

const draft = reactive({
  stationId: initStation,
  element: initElement,
  range: [new Date(initRange[0]), new Date(initRange[1])]
})
const applied = reactive({
  stationId: initStation,
  element: initElement,
  from: initRange[0],
  to: initRange[1]
})
const activeSource = ref('all')

function rangeToMs(range) {
  if (!range || !range[0] || !range[1]) return null
  const from = tsOf(range[0])
  const to = tsOf(range[1])
  if (!from || !to) return null
  return { from: from, to: to }
}

function search() {
  let range = rangeToMs(draft.range)
  if (!range) {
    const fallback = defaultRange()
    draft.range = [new Date(fallback[0]), new Date(fallback[1])]
    range = { from: fallback[0], to: fallback[1] }
    ElMessage.info('未选择统计期间，已按今天 06:00–12:00 统计')
  }
  if (range.to <= range.from) {
    ElMessage.warning('统计期间的结束时刻需晚于开始时刻')
    return
  }
  if (range.to - range.from > MAX_SPAN) {
    ElMessage.warning('统计期间最长 31 天，请缩小范围后重试')
    return
  }
  applied.stationId = draft.stationId || ''
  applied.element = draft.element || ''
  applied.from = range.from
  applied.to = range.to
  activeSource.value = 'all'
  drawerOpen.value = false
  activeRow.value = null
  selectedPoint.value = null
}

function reset() {
  const fallback = defaultRange()
  draft.stationId = ''
  draft.element = ''
  draft.range = [new Date(fallback[0]), new Date(fallback[1])]
  applied.stationId = ''
  applied.element = ''
  applied.from = fallback[0]
  applied.to = fallback[1]
  activeSource.value = 'all'
  drawerOpen.value = false
  activeRow.value = null
  selectedPoint.value = null
}

const data = computed(() => qualityData({
  stationId: applied.stationId,
  element: applied.element,
  from: applied.from,
  to: applied.to
}))
const rows = computed(() => data.value.rows)

// qualityData 的 expected 未排除计划停采时点；按 §13.2 在页面侧扣减，保证「计划停采不计应采」
function plannedStopSlotCount(row) {
  const ch = channelById(row.channelId)
  const step = ((ch && ch.samplingPeriodMin) || 5) * MIN
  const hits = new Set()
  plannedStopsOf(row.channelId).forEach((p) => {
    for (let t = row.from; t < row.to; t += step) {
      if (t >= p.startAt && t < p.endAt) hits.add(t)
    }
  })
  return hits.size
}

const adjustedRows = computed(() => rows.value.map((r) => {
  const stopSlots = plannedStopSlotCount(r)
  const expected = Math.max(0, r.expected - stopSlots)
  const missing = Math.max(0, expected - r.measured - r.estimated)
  return Object.assign({}, r, { expected: expected, missing: missing, plannedStopSlots: stopSlots })
}))

const summary = computed(() => {
  const base = data.value.summary
  const expected = adjustedRows.value.reduce((n, r) => n + r.expected, 0)
  const missing = adjustedRows.value.reduce((n, r) => n + r.missing, 0)
  return Object.assign({}, base, { expected: expected, missing: missing })
})

function countTotal(key) {
  const counts = summary.value.counts || {}
  return counts[key] || 0
}

const measuredRateText = computed(() => fmtRate(summary.value.measured, summary.value.expected))
const coverageRateText = computed(() => fmtRate(summary.value.measured + summary.value.estimated, summary.value.expected))

const roleLabel = computed(() => {
  const r = ROLES.find((x) => x.value === permState.role)
  return r ? r.label : '—'
})
const canExport = computed(() => can('exportHistory'))

function fmtMinute(ts) {
  const s = fmtTime(ts)
  return s === '—' ? '—' : s.slice(0, 16)
}

const periodText = computed(() => fmtMinute(applied.from) + ' 至 ' + fmtMinute(applied.to) + '（左闭右开）')

const summaryCards = computed(() => {
  const s = summary.value
  return [
    {
      key: 'expected',
      label: '应采点数',
      value: s.expected + ' 点',
      sub: '按采样周期与应采时段计算，排除已登记且生效的计划停采',
      tone: 'info',
      na: false,
      mono: false
    },
    {
      key: 'measured',
      label: '实测时点数',
      value: s.measured + ' 点',
      sub: fmtRate(s.measured, s.expected),
      tone: 'ok',
      na: false,
      mono: true
    },
    {
      key: 'estimated',
      label: '经确认估算时点数',
      value: s.estimated + ' 点',
      sub: fmtRate(s.estimated, s.expected),
      tone: 'warn',
      na: false,
      mono: true
    },
    {
      key: 'missing',
      label: '仍缺失时点数',
      value: s.missing + ' 点',
      sub: fmtRate(s.missing, s.expected),
      tone: 'bad',
      na: false,
      mono: true
    },
    {
      key: 'measuredRate',
      label: '实测完整率',
      value: measuredRateText.value,
      sub: '分子含原始实测与经确认的人工补录 / 历史回填 / 断点续传，不含估算',
      tone: 'rate',
      na: !s.expected,
      mono: false
    },
    {
      key: 'coverageRate',
      label: '含估算覆盖率',
      value: coverageRateText.value,
      sub: '实测与估算按采集时刻去重后计入；与实测完整率分口径阅读',
      tone: 'rate2',
      na: !s.expected,
      mono: false
    }
  ]
})

const sourceTabs = computed(() => {
  const all = { key: 'all', label: '全部', n: summary.value.measured + summary.value.estimated }
  const tabs = SOURCE_KEYS.map((k) => ({ key: k, label: SOURCE_LABEL[k], n: countTotal(k) }))
  return [all].concat(tabs)
})

const activeSourceLabel = computed(() => {
  const tab = SOURCE_TABS.find((t) => t.key === activeSource.value)
  return tab ? tab.label : '全部'
})

const filteredRows = computed(() => {
  if (activeSource.value === 'all') return adjustedRows.value
  return adjustedRows.value.filter((r) => ((r.counts && r.counts[activeSource.value]) || 0) > 0)
})
const displayRows = computed(() => filteredRows.value)

const tableSummaryText = computed(() => {
  const total = adjustedRows.value.length
  const shown = displayRows.value.length
  if (activeSource.value === 'all') return '共 ' + total + ' 行来源记录'
  return '来源聚焦：' + activeSourceLabel.value + ' · 匹配 ' + shown + ' / ' + total + ' 行'
})

const sourceHint = computed(() => {
  if (activeSource.value === 'all') {
    return '按来源类型聚焦：切换后仅保留该来源点数大于 0 的行；五种来源分别统计，不互相替代。'
  }
  return '已聚焦「' + activeSourceLabel.value + '」：当前条件下共 ' + countTotal(activeSource.value) + ' 点，无该来源点数的行已隐藏。'
})

const useHints = computed(() => {
  const s = summary.value
  const list = []
  if (!s.expected) {
    list.push('本时段应采点数为 0，两个比例均显示「不适用」，不按零值处理，也不能据此判断数据质量。')
  }
  if (s.estimated > 0) {
    list.push('本时段含 ' + s.estimated + ' 个经批准的估算时点：仅可用于趋势分析（估算），不得计入实测完整率，也不得作为考核或结算依据。')
  }
  if (s.missing > 0) {
    list.push('仍有 ' + s.missing + ' 个应采时点缺失：缺口未闭合前，相关时段结论仅作参考，不应作为考核或结算依据。')
  }
  if (s.expected && !s.estimated && !s.missing) {
    list.push('本时段未发现估算或仍缺失时点，数据可按实测口径用于趋势分析与养护决策参考。')
  }
  if (s.expected) {
    list.push('含估算覆盖率 ' + coverageRateText.value + ' 与实测完整率 ' + measuredRateText.value + ' 必须分开阅读：含估算覆盖 100% 不代表实测完整率 100%。')
  }
  return list
})

const qualityLegend = computed(() => DICTS.quality.map((q) => ({
  value: q.value,
  label: q.label,
  tone: q.tone,
  desc: q.desc,
  allowed: QUALITY_ALLOWED[q.value] || '—'
})))

function sourceTagsOf(row) {
  const counts = row.counts || {}
  return SOURCE_KEYS
    .map((k) => ({ key: k, label: SOURCE_LABEL[k], n: counts[k] || 0 }))
    .filter((t) => t.n > 0)
}

function plannedStopsOf(channelId) {
  const list = []
  GAPS.forEach((g) => {
    if (g.channelId !== channelId) return
    ;(g.plannedStopPeriods || []).forEach((p) => list.push(p))
  })
  return list
}

function reasonLines(row) {
  const lines = []
  const st = stationById(row.stationId)
  const ch = channelById(row.channelId)
  if (row.measured + row.estimated === 0) {
    if (st && st.commStatus === 'notConnected') lines.push('暂无数据：该通道未接入')
    else lines.push('该时段未收到实测数据点，无法评估完整率')
  } else {
    if (row.estimated > 0) lines.push('含 ' + row.estimated + ' 个经批准的估算时点（不计入实测完整率）')
    if (row.missing > 0) lines.push('仍有 ' + row.missing + ' 个应采时点缺失')
  }
  const abnormal = row.points.filter((p) => p.quality === 'abnormal').length
  if (abnormal) lines.push('异常突变 ' + abnormal + ' 点（原始值保留，采用值未覆盖）')
  const late = row.points.filter((p) => p.quality === 'late').length
  if (late) lines.push('迟报 ' + late + ' 点，已按采集时刻归位')
  const stops = plannedStopsOf(row.channelId)
  if (stops.length) {
    lines.push('计划停采 ' + stops.map((p) => fmtTime(p.startAt) + '–' + fmtTime(p.endAt)).join('、') + '，已登记')
  }
  if (st && st.enableStatus === 'disabled') {
    const rec = (st.stopRecords || []).find((r) => r.action === '停用')
    lines.push('站点档案已停用' + (rec ? '：' + rec.reason : ''))
  } else if (st && st.commStatus === 'interrupted') {
    lines.push('设备通信中断，最后有效采集 ' + fmtTime(st.latestObservedAt))
  }
  if (ch && ch.effectiveTo) lines.push('通道已于 ' + fmtTime(ch.effectiveTo) + ' 失效')
  return lines.length ? lines.slice(0, 4) : ['未发现异常原因']
}

const drawerOpen = ref(false)
const activeRow = ref(null)
const selectedPoint = ref(null)

const activePlannedStops = computed(() => (activeRow.value ? plannedStopsOf(activeRow.value.channelId) : []))
const plannedStopText = computed(() => activePlannedStops.value
  .map((p) => fmtTime(p.startAt) + ' 至 ' + fmtTime(p.endAt) + (p.reason ? '（' + p.reason + '）' : ''))
  .join('；'))

const activeStopSlots = computed(() => {
  const r = activeRow.value
  if (!r) return []
  const ch = channelById(r.channelId)
  const step = ((ch && ch.samplingPeriodMin) || 5) * MIN
  const seen = new Set()
  const out = []
  activePlannedStops.value.forEach((p) => {
    for (let t = r.from; t < r.to; t += step) {
      if (t >= p.startAt && t < p.endAt && !seen.has(t)) {
        seen.add(t)
        out.push({ at: t, reason: p.reason || '' })
      }
    }
  })
  return out.sort((a, b) => a.at - b.at)
})

const detailPoints = computed(() => {
  if (!activeRow.value) return []
  const src = activeSource.value
  const list = src === 'all'
    ? activeRow.value.points
    : activeRow.value.points.filter((p) => p.sourceType === src)
  return list.slice().sort((a, b) => a.at - b.at)
})

const drawerTitle = computed(() => (activeRow.value ? '时点级明细 · ' + activeRow.value.stationName : '时点级明细'))

const drawerMetrics = computed(() => {
  const r = activeRow.value
  if (!r) return []
  return [
    { k: '应采点数', v: r.expected + ' 点' },
    { k: '实测时点数', v: r.measured + ' 点' },
    { k: '经确认估算时点数', v: r.estimated + ' 点' },
    { k: '仍缺失时点数', v: r.missing + ' 点' },
    { k: '实测完整率', v: fmtRate(r.measured, r.expected) },
    { k: '含估算覆盖率', v: fmtRate(r.measured + r.estimated, r.expected) }
  ]
})

function samplingText(row) {
  const ch = channelById(row.channelId)
  return ch && ch.samplingPeriodMin ? ch.samplingPeriodMin + ' 分钟' : '—'
}

function poolOf(row) {
  if (!row) return []
  return activeSource.value === 'all' ? row.points : row.points.filter((p) => p.sourceType === activeSource.value)
}

function openDetail(row) {
  activeRow.value = row
  const pool = poolOf(row)
  selectedPoint.value = pool.find((p) => (p.version || 1) > 1) || pool[0] || null
  drawerOpen.value = true
}

function onSourceChange() {
  const pool = poolOf(activeRow.value)
  selectedPoint.value = pool.find((p) => (p.version || 1) > 1) || pool[0] || null
}

function selectPoint(row) {
  selectedPoint.value = row
}

function showAllSources() {
  activeSource.value = 'all'
  selectedPoint.value = null
}

function pointRowClass({ row }) {
  return selectedPoint.value && selectedPoint.value.at === row.at ? 'point-selected' : ''
}

function isEstimated(p) {
  return p.sourceType === 'interpolation' || p.quality === 'estimated'
}

function qualityValueOf(p) {
  if (isEstimated(p)) return 'estimated'
  return p.quality || 'normal'
}

function qualityLabelOf(p) {
  return dictLabel('quality', qualityValueOf(p))
}

function qualityToneOf(p) {
  return dictTone('quality', qualityValueOf(p))
}

function allowedUsesText(p) {
  if (p.allowedUses && p.allowedUses.length) return p.allowedUses.join('、')
  return isEstimated(p) ? '趋势分析（估算）' : '—'
}

function fmtVal(v, unit) {
  if (v === null || v === undefined || v === '') return '—'
  const n = Number(v)
  if (!isFinite(n)) return '—'
  return n + (unit ? ' ' + unit : '')
}

function isPlannedStopAt(row, ts) {
  if (!row) return false
  return plannedStopsOf(row.channelId).some((p) => ts >= p.startAt && ts < p.endAt)
}

function pointNotes(p, row) {
  const notes = []
  if (isPlannedStopAt(row, p.at)) notes.push('计划停采，不计应采')
  if (isEstimated(p)) notes.push('该值为经批准的估算，不计入实测完整率')
  if (p.quality === 'late') notes.push('迟报，已按采集时刻归位')
  if (p.quality === 'abnormal') notes.push('异常突变：原始值保留，采用值未覆盖')
  if ((p.version || 1) > 1) notes.push('当前采用版本 v' + p.version + '，旧版本未删除')
  return notes
}

const versionItems = computed(() => {
  const p = selectedPoint.value
  if (!p || !activeRow.value) return []
  const unit = activeRow.value.unit
  const items = []
  items.push({
    key: 'origin',
    time: fmtTime(p.at),
    type: 'primary',
    text: '采集时刻 ' + fmtTime(p.at) + '：原始值 ' + fmtVal(p.rawValue, unit) + ' 永久保留，不因采用值更新而删除。'
  })
  if (p.receivedAt) {
    const late = p.receivedAt - p.at >= 5 * MIN
    items.push({
      key: 'receive',
      time: fmtTime(p.receivedAt),
      type: late ? 'warning' : 'info',
      text: late
        ? '接收时刻 ' + fmtTime(p.receivedAt) + '：迟到到达，已按采集时刻归位，不重复计数。'
        : '接收时刻 ' + fmtTime(p.receivedAt) + '：按采集时刻归位。'
    })
  }
  if ((p.version || 1) > 1) {
    items.push({
      key: 'version',
      time: '版本 v' + p.version,
      type: 'success',
      text: '原版本 v' + Math.max(1, p.version - 1) + ' → 当前采用版本 v' + p.version + '：原始值 ' + fmtVal(p.rawValue, unit)
        + ' 永久保留，旧版本记录不删除'
        + (p.repairBatchId ? '；关联批次 ' + p.repairBatchId : '')
        + (p.sourceType === 'interpolation'
          ? '；当前为已批准估算，不计入实测完整率。'
          : '；当前为实测采用值，实测完整率已按新值重算。')
    })
  } else if (isEstimated(p)) {
    items.push({
      key: 'estimated',
      time: '当前版本 v1',
      type: 'info',
      text: '当前为经批准的估算版本' + (p.repairBatchId ? '（关联批次 ' + p.repairBatchId + '）' : '') + '，尚未被实测替代；若迟到实测到达，将保留旧估算版本，并重新计算实测完整率与含估算覆盖率。'
    })
  } else if (p.repairBatchId) {
    items.push({
      key: 'batch',
      time: '当前版本 v1',
      type: 'success',
      text: '由修复批次 ' + p.repairBatchId + ' 写入实测采用值，实测完整率已按新采用值重算。'
    })
  } else {
    items.push({
      key: 'current',
      time: '当前版本 v1',
      type: 'info',
      text: '当前采用版本为 v1，采用值 ' + fmtVal(p.adoptedValue, unit)
        + (Number(p.rawValue) === Number(p.adoptedValue) ? ' 与原始值一致。' : '，与原始值不同且原始值仍保留。')
    })
  }
  if (p.quality === 'abnormal') {
    items.push({
      key: 'abnormal',
      time: '质量口径',
      type: 'warning',
      text: '异常突变：原始值 ' + fmtVal(p.rawValue, unit) + ' 保留，采用值保持 ' + fmtVal(p.adoptedValue, unit)
        + '；该采用值按实测口径计入实测时点数，原始突变值可追溯。'
    })
  }
  if (p.quality === 'late') {
    items.push({
      key: 'late',
      time: '质量口径',
      type: 'warning',
      text: '迟报：按采集时刻归位后计入实测时点数，同一时点只计一次。'
    })
  }
  return items
})

function goGap() {
  router.push('/station-gap')
}

function goGapWith(row) {
  if (!row) return
  const query = {
    stationId: row.stationId,
    element: row.element,
    from: String(applied.from),
    to: String(applied.to)
  }
  if (row.gapIds && row.gapIds.length) query.gapId = row.gapIds[0]
  router.push({ path: '/station-gap', query: query })
}

function csvCell(v) {
  const s = String(v === null || v === undefined ? '' : v)
  return '"' + s.replace(/"/g, '""') + '"'
}

function exportCsv() {
  const header = ['站点编号', '站点名称', '要素', '采集时段起', '采集时段止', '来源构成', '实测点数', '估算点数', '仍缺失点数', '实测完整率', '含估算覆盖率', '异常原因', '关联批次']
  const lines = [header.map(csvCell).join(',')]
  displayRows.value.forEach((r) => {
    const src = sourceTagsOf(r).map((t) => t.label + ' ' + t.n).join('；')
    lines.push([
      r.stationId,
      r.stationName,
      r.channelLabel,
      fmtTime(r.from),
      fmtTime(r.to),
      src,
      r.measured,
      r.estimated,
      r.missing,
      fmtRate(r.measured, r.expected),
      fmtRate(r.measured + r.estimated, r.expected),
      reasonLines(r).join('；'),
      (r.batchIds || []).join('；')
    ].map(csvCell).join(','))
  })
  const blob = new Blob(['\ufeff' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = '质量报告_' + fmtTime(Date.now()).replace(/[-: ]/g, '') + '.csv'
  a.click()
  URL.revokeObjectURL(url)
  ElMessage.success('已导出当前条件下的来源明细')
}
</script>

<style scoped>
.crumb { margin-bottom: 8px; }
.crumb :deep(.el-breadcrumb__inner) { color: #8a99ad; font-weight: 400; }
.crumb :deep(.el-breadcrumb__item:last-child .el-breadcrumb__inner) { color: var(--brand); font-weight: 600; }

.qr-head {
  display: flex; align-items: flex-start; justify-content: space-between; gap: 12px;
  margin-bottom: 12px; flex-wrap: wrap;
}
.qr-head h3 { margin: 0; font-size: 18px; color: var(--brand-deep); font-weight: 700; }
.qr-sub { margin-top: 5px; font-size: 12px; color: #7a8798; line-height: 1.9; }
.qr-sub .dot { margin: 0 6px; color: #c3cfdf; }
.qr-actions { display: flex; gap: 8px; flex-wrap: wrap; }

.qr-filter :deep(.el-form-item) { margin-bottom: 10px; }
.qr-filter-hint { font-size: 12px; line-height: 1.7; margin-top: 2px; }

.qr-panel-head { display: flex; align-items: center; gap: 8px; margin-bottom: 10px; }
.qr-panel-head .t { font-size: 14px; font-weight: 700; color: #1845a0; }
.qr-panel-head .sp { flex: 1; }

.sum-grid {
  display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 10px;
}
.sum-card {
  padding: 11px 13px 10px; border-radius: 6px; background: #f8fbff;
  border: 1px solid #e6eefb; border-top: 3px solid #c9d9f2; min-width: 0;
}
.sum-card.tone-info { border-top-color: #4b89ff; }
.sum-card.tone-ok { border-top-color: #01b27c; }
.sum-card.tone-warn { border-top-color: #d9930b; }
.sum-card.tone-bad { border-top-color: #e04a4a; }
.sum-card.tone-rate { border-top-color: #006fff; background: #f4f9ff; }
.sum-card.tone-rate2 { border-top-color: #1845a0; background: #f4f9ff; }
.sum-card .k { font-size: 12px; color: #6b7a8f; line-height: 1.4; }
.sum-card .v {
  margin-top: 6px; font-size: 23px; font-weight: 700; color: #1845a0;
  line-height: 1.25; word-break: break-all;
}
.sum-card.tone-ok .v { color: #018a63; }
.sum-card.tone-warn .v { color: #a86e00; }
.sum-card.tone-bad .v { color: #c93c3c; }
.sum-card.tone-rate .v, .sum-card.tone-rate2 .v { font-size: 15px; line-height: 1.5; }
.sum-card .v.is-na { color: #8a5a00; font-size: 13px; font-weight: 600; }
.sum-card .f { margin-top: 5px; font-size: 11px; color: #8a99ad; line-height: 1.6; }
.sum-card .f.mono { font-family: Consolas, "Courier New", monospace; font-size: 12px; color: #4a5a6f; }

.na-alert { margin-top: 10px; }
.rate-note {
  margin-top: 10px; padding: 8px 10px; background: #f7f9fd; border-left: 3px solid var(--brand);
  font-size: 12px; color: #4a5a6f; line-height: 1.8;
}
.rate-note b { color: #1845a0; }

.qr-table { margin-top: 12px; }
.src-bar {
  display: flex; align-items: center; gap: 12px; flex-wrap: wrap;
  margin-bottom: 10px; padding-bottom: 10px; border-bottom: 1px dashed #e6eefb;
}
.src-bar .src-n {
  display: inline-block; min-width: 18px; padding: 0 5px; margin-left: 5px;
  border-radius: 8px; background: #eef3fb; color: #1845a0; font-size: 11px;
  font-weight: 700; line-height: 16px; text-align: center;
}
.src-hint { font-size: 12px; line-height: 1.6; }
.detail-table { width: 100%; }
.detail-table :deep(.el-table__row) { cursor: pointer; }

.cell-main { font-size: 13px; color: #1f2d3d; line-height: 1.5; }
.cell-sub { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; font-size: 11px; color: #8a99ad; line-height: 1.6; }
.period-cell { font-size: 12px; color: #4a5a6f; line-height: 1.6; }
.src-tags { display: flex; align-items: center; gap: 5px; flex-wrap: wrap; }
.src-tags .tag-active { font-weight: 700; box-shadow: 0 0 0 2px rgba(0, 111, 255, 0.18); }
.num { font-family: Consolas, "Courier New", monospace; font-size: 13px; }
.v-bad { color: #e04a4a; font-weight: 700; }
.v-ok { color: #019c6c; font-weight: 600; }
.reason-line { font-size: 12px; color: #4a5a6f; line-height: 1.65; word-break: break-all; }
.batch-cell { display: flex; flex-direction: column; gap: 4px; align-items: flex-start; }
.batch-cell .el-tag { max-width: 100%; }
.empty-box { padding: 26px 0; text-align: center; color: #8a99ad; font-size: 13px; line-height: 1.9; }

.qr-use { margin-top: 12px; }
.use-layout { display: grid; grid-template-columns: minmax(0, 1.05fr) minmax(0, 1fr); gap: 16px; }
.use-hints { min-width: 0; }
.use-hint { position: relative; padding-left: 14px; font-size: 12px; color: #33475f; line-height: 1.8; }
.use-hint + .use-hint { margin-top: 4px; }
.use-hint .dot-mark {
  position: absolute; left: 0; top: 8px; width: 6px; height: 6px; border-radius: 50%;
  background: var(--brand);
}
.use-extra {
  margin-top: 10px; padding: 8px 10px; border-radius: 4px; background: #f8fafd;
  font-size: 12px; color: #6b7a8f; line-height: 1.75;
}
.legend { border-left: 1px dashed #e6eefb; padding-left: 14px; min-width: 0; }
.legend-row { display: flex; align-items: flex-start; gap: 8px; flex-wrap: wrap; padding: 5px 0; border-bottom: 1px dashed #eef2f8; }
.legend-row:last-child { border-bottom: none; }
.legend-desc { flex: 1; min-width: 150px; font-size: 12px; color: #4a5a6f; line-height: 1.6; }
.legend-use { flex-basis: 100%; font-size: 11px; color: #8a99ad; line-height: 1.5; }

.qr-drawer :deep(.el-drawer__body) { padding-top: 10px; }
.drawer-body { padding-bottom: 8px; }
.drawer-info {
  display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 4px 18px;
  background: #f8fbff; border: 1px solid #e6eefb; margin-bottom: 12px;
}
.di-item { font-size: 12px; color: #33475f; line-height: 1.8; }
.di-k { display: inline-block; min-width: 58px; color: #8a99ad; margin-right: 6px; }
.mini-sum { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 8px; margin-bottom: 12px; }
.mini-card { padding: 8px 10px; border-radius: 5px; background: #f5f9ff; border: 1px solid #e6eefb; min-width: 0; }
.mini-card .mk { font-size: 11px; color: #8a99ad; line-height: 1.4; }
.mini-card .mv { margin-top: 4px; font-size: 13px; font-weight: 700; color: #1845a0; line-height: 1.5; word-break: break-all; }
.drawer-alert { margin-bottom: 10px; }
.stop-slot-list { margin: 0 0 12px; padding: 8px 10px; border: 1px dashed #dbe4f0; border-radius: 4px; background: #fbfdff; }
.stop-slot-head { font-size: 12px; font-weight: 600; color: #1845a0; margin-bottom: 4px; }
.stop-slot-item { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; font-size: 12px; color: #33475f; line-height: 1.9; }
.drawer-sub-head { margin: 12px 0 8px; }

.detail-table :deep(.point-selected) td { background: #eef5ff !important; }
.note-list { display: flex; flex-direction: column; gap: 2px; }
.point-note { font-size: 11px; color: #a86e00; line-height: 1.55; }

.version-block { margin-top: 16px; padding-top: 12px; border-top: 1px dashed #dbe4f0; }
.vb-title { font-size: 14px; font-weight: 700; color: #1845a0; margin-bottom: 8px; }
.cur-line { font-size: 12px; color: #33475f; line-height: 1.8; margin-bottom: 8px; }
.cur-line .mono { font-family: Consolas, "Courier New", monospace; color: #1845a0; }
.version-block :deep(.el-timeline) { padding-left: 2px; }
.version-block :deep(.el-timeline-item__content) { font-size: 12px; color: #4a5a6f; line-height: 1.7; }
.cur-uses { font-size: 12px; color: #33475f; line-height: 1.7; }
.cur-warn { display: inline-block; margin-left: 6px; color: #a86e00; font-weight: 600; }
.version-hint { font-size: 12px; line-height: 1.8; }

.opt-row { display: flex; align-items: center; justify-content: space-between; gap: 14px; width: 100%; }
.opt-name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.opt-sub { flex: none; font-size: 11px; color: #8a99ad; }

@media (max-width: 1500px) {
  .sum-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .mini-sum { grid-template-columns: repeat(3, minmax(0, 1fr)); }
}
@media (max-width: 1100px) {
  .use-layout { grid-template-columns: minmax(0, 1fr); }
  .legend { border-left: none; padding-left: 0; border-top: 1px dashed #e6eefb; padding-top: 8px; }
  .drawer-info { grid-template-columns: minmax(0, 1fr); }
}
@media (max-width: 760px) {
  .sum-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
</style>
