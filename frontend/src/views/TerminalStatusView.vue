<template>
  <div v-if="term" class="page-wrap">
    <div class="tt-head">
      <span class="back" @click="$router.push('/terminal-monitor')">← 返回运行监测</span>
      <h3>{{ term.sn }} 运行状态</h3>
      <el-tag size="small" :type="tagType(dictTone('commStatus', term.commStatus))" effect="light">
        {{ dictLabel('commStatus', term.commStatus) }}
      </el-tag>
      <span class="sub">
        {{ term.beaconName ? term.beaconName + '（' + term.beaconNo + '）' : '未绑定航标' }}
      </span>
      <span class="sp" />
    </div>

    <div class="panel head-times">
      <div class="ht">
        <span class="k">采集时间</span>
        <span class="v">{{ lastSampleText }}</span>
        <span class="k" style="margin-left: 28px">接收时间</span>
        <span class="v">{{ term.lastReceive || '—' }}</span>
        <span class="sp" />
        <span class="hint">采集时间为设备侧采样时刻，接收时间为平台侧入库时刻；两者可能因补传而不同。</span>
      </div>
    </div>

    <el-alert v-if="emptyReason" type="info" :closable="false" show-icon style="margin-top: 12px" :title="emptyReason">
      <div class="hint">{{ emptyHint }}</div>
    </el-alert>

    <el-alert
      v-else-if="staleHint"
      type="warning"
      :closable="false"
      show-icon
      style="margin-top: 12px"
      :title="staleHint"
    />

    <template v-if="!emptyReason">
      <div class="panel" style="margin-top: 12px">
        <div class="metric-grid">
          <div v-for="m in cards" :key="m.metric" class="metric" :class="m.state">
            <div class="top">
              <span class="name">{{ m.label }}</span>
              <el-tag size="small" :type="tagType(dictTone('metricState', m.state))" effect="plain">
                {{ dictLabel('metricState', m.state) }}
              </el-tag>
            </div>
            <div class="val">
              {{ m.valueText }}<small v-if="m.unit">{{ m.unit }}</small>
            </div>
            <div class="meta">{{ m.reason }}</div>
          </div>
          <div class="metric" :class="qualityTone">
            <div class="top">
              <span class="name">数据质量</span>
              <el-tag size="small" :type="tagType(qualityTone)" effect="plain">{{ dictLabel('dataQuality', qualityValue) }}</el-tag>
            </div>
            <div class="val">{{ qualityValue === 'normal' ? '正常' : dictLabel('dataQuality', qualityValue) }}</div>
            <div class="meta">补传点以空心标记呈现，缺测段留空不插值</div>
          </div>
        </div>
      </div>

      <div class="panel" style="margin-top: 12px">
        <div class="section-title chart-title">
          <span class="ct-name">指标趋势</span>
          <span class="muted ct-hint">点击异常时段可定位规则，点击规则行可高亮曲线</span>
          <span v-if="zoomWin" class="zoom-chip" @click="resetZoom">
            已聚焦 {{ zoomWin.fromText }} ~ {{ zoomWin.toText }} · 恢复全时段
          </span>
          <span class="sp" />
          <el-radio-group v-model="metricFocus" size="small" class="chart-ctrl">
            <el-radio-button value="">全部</el-radio-button>
            <el-radio-button v-for="f in judgements" :key="'mf-' + f.metric" :value="f.metric">{{ f.label }}</el-radio-button>
          </el-radio-group>
          <span class="ctrl-sep" />
          <el-radio-group v-model="rangeKey" size="small" class="chart-ctrl">
            <el-radio-button value="24h">近 24 小时</el-radio-button>
            <el-radio-button value="7d">近 7 天</el-radio-button>
            <el-radio-button value="30d">近 30 天</el-radio-button>
          </el-radio-group>
        </div>
        <div class="facet-grid" :class="{ single: !!metricFocus }">
          <div v-for="m in facets" :key="'f-' + m.metric" class="facet" :class="{ hot: hotMetric === m.metric }">
            <div class="facet-hd">
              <span class="fname">{{ m.label }}</span>
              <el-tag size="small" :type="tagType(dictTone('metricState', m.state))" effect="plain">{{ dictLabel('metricState', m.state) }}</el-tag>
              <span class="sp" />
              <span class="hint">{{ ruleLabel(m.metric) }}</span>
            </div>
            <div v-if="!supported(m.metric)" class="facet-empty">终端未提供该指标</div>
            <div v-else-if="!hasSeries(m.metric)" class="facet-empty">暂无有效遥测记录</div>
            <div v-else :ref="(el) => setChartEl(m.metric, el)" class="facet-chart" />
            <div v-if="supported(m.metric) && hasSeries(m.metric) && windowsFor(m.metric).length" class="win-row">
              <el-tag
                v-for="w in windowsFor(m.metric)"
                :key="w.eventId"
                size="small"
                type="danger"
                effect="plain"
                class="win-tag"
                @click="focusRule(m.metric)"
              >
                异常 {{ w.fromText }} ~ {{ w.toText }} · {{ w.eventId }}
              </el-tag>
            </div>
          </div>
        </div>
      </div>

      <div class="panel table-panel" style="margin-top: 12px">
        <div class="section-title">
          判定规则与异常时段
          <span class="muted">点击「异常时段」把对应曲线聚焦到该区间；规则待确认时该指标判定为「不可判定」</span>
        </div>
        <el-table :data="ruleRows" size="default" :row-class-name="ruleRowClass" @row-click="(row) => focusRow(row)">
          <el-table-column label="指标" width="160">
            <template #default="{ row }">
              <div class="cell-metric">
                <span class="cm-name">{{ row.label }}</span>
                <el-tag size="small" :type="tagType(dictTone('metricState', row.state))" effect="plain">
                  {{ dictLabel('metricState', row.state) }}
                </el-tag>
              </div>
            </template>
          </el-table-column>
          <el-table-column label="适用规则" min-width="176">
            <template #default="{ row }">
              <div class="cm-rule">
                <span>{{ row.ruleName }}</span>
                <span class="cm-id">{{ row.ruleId }}</span>
              </div>
            </template>
          </el-table-column>
          <el-table-column label="版本" width="120">
            <template #default="{ row }">
              <span class="cm-ver">{{ row.ruleVersion }}</span>
              <el-tag v-if="row.ruleStatus === '待确认'" size="small" type="warning" effect="plain" class="cm-tag">待确认</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="startText" label="开始时间" width="150" />
          <el-table-column prop="endText" label="恢复时间" width="150" />
          <el-table-column label="异常时段" width="138">
            <template #default="{ row }">
              <span v-if="row.hasWin" class="win-cell" :class="{ active: isZoomed(row) }" @click.stop="zoomTo(row)">
                {{ row.durText }}
              </span>
              <span v-else class="cm-mute">近期无异常</span>
            </template>
          </el-table-column>
          <el-table-column label="对应预警" min-width="146">
            <template #default="{ row }">
              <span v-if="row.hasWin" class="alm-link" @click.stop="$router.push('/beacon-event/' + row.eventId)">
                {{ row.eventId }}
              </span>
              <span v-else class="cm-mute">—</span>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </template>
  </div>

  <div v-else class="page-wrap">
    <div class="panel empty-box">
      终端不存在或已被删除<br />
      <span class="inline-link" @click="$router.push('/terminal-monitor')">返回运行监测</span>
    </div>
  </div>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import * as echarts from 'echarts'
import {
  DICTS, dictLabel, dictTone, fmtNum, fmtTime, metricJudgement, ruleOf, seriesInRange,
  tagType, terminalById, windowsOf
} from '../mock/terminals'

const route = useRoute()
const term = computed(() => terminalById(route.params.id))

const METRICS = ['signal', 'voltage', 'interval', 'drift']
const RANGES = { '24h': 24 * 3600e3, '7d': 7 * 24 * 3600e3, '30d': 30 * 24 * 3600e3 }
const rangeKey = ref('24h')
const rangeMs = computed(() => RANGES[rangeKey.value])
const hotMetric = ref('')

const charts = {}
const els = {}

function setChartEl(metric, el) {
  if (!el) { delete els[metric]; return }
  els[metric] = el
  if (charts[metric] && charts[metric].getDom() === el) return
  if (charts[metric]) charts[metric].dispose()
  charts[metric] = echarts.init(el)
  charts[metric].on('click', () => focusRule(metric))
}

function metricDef(metric) {
  return DICTS.metric.find((m) => m.value === metric) || { label: metric, unit: '', digits: 1 }
}
function metricLabel(metric) {
  return metricDef(metric).label
}

const judgements = computed(() => {
  if (!term.value) return []
  return METRICS.map((m) => metricJudgement(term.value, m))
})

/** 指标切换：'' = 四指标分面；指定 metric = 单指标铺满 */
const metricFocus = ref('')
const facets = computed(() =>
  metricFocus.value ? cards.value.filter((j) => j.metric === metricFocus.value) : cards.value
)

const supported = (metric) => !!(term.value && (term.value.metrics || []).indexOf(metric) >= 0)
const hasSeries = (metric) => seriesInRange(term.value.id, metric, rangeMs.value).length > 0

const emptyReason = computed(() => {
  const t = term.value
  if (!t) return ''
  if (!(t.metrics || []).length) return '该终端未配置遥测指标（未接入）'
  if (!t.lastSampleAt) return '设备已接入但尚未收到数据'
  return ''
})
const emptyHint = computed(() =>
  term.value && !(term.value.metrics || []).length
    ? '未配置通信通道或尚未接入遥测，无法进行状态校验。'
    : '通道已配置，自绑定以来尚未收到有效记录；收到首条上报后此处自动出图。'
)

const lastSampleText = computed(() => {
  const t = term.value
  if (!t) return '—'
  const stamps = METRICS.map((m) => metricJudgement(t, m).sampleAt).filter(Boolean)
  if (!stamps.length) return '—'
  return fmtTime(Math.max.apply(null, stamps))
})

const staleHint = computed(() => {
  const t = term.value
  if (!t || t.commStatus !== 'overdue') return ''
  const at = lastSampleText.value
  return '数据已过期，最近有效值采集于 ' + at
})

const qualityValue = computed(() => {
  const j = judgements.value.find((x) => x.quality)
  return (j && j.quality) || 'normal'
})
const qualityTone = computed(() => dictTone('dataQuality', qualityValue.value))

/** 卡片：在判定基础上叠加「数据已过期仍可看最近一次有效值与时间」 */
const cards = computed(() => {
  const t = term.value
  const overdue = !!(t && t.commStatus === 'overdue')
  return judgements.value.map((j) => {
    const c = { ...j }
    if (c.state === 'noData') {
      c.reason = '自绑定以来未收到有效记录，收到首条上报后自动出图'
      return c
    }
    if (!overdue || !j.sampleAt) return c
    const at = fmtTime(j.sampleAt)
    const last = '最近一次有效值 ' + j.valueText + (j.unit || '') + '（' + at + '）'
    if (j.state === 'undetermined') {
      // 规则未确认/未接入：仍按「不可判定」呈现，只补一句数据已过期
      c.reason = j.reason + ' · 数据已过期 · ' + last
      return c
    }
    if (j.state === 'abnormal') {
      c.reason = '数据已过期 · ' + last + '；' + j.reason
    } else {
      c.state = 'stale'
      c.reason = '数据已过期 · ' + last
    }
    return c
  })
})

/** 曲线聚焦区间（点「异常时段」触发） */
const zoomWin = ref(null)
function isZoomed(row) {
  return !!(zoomWin.value && row.hasWin && zoomWin.value.metric === row.metric)
}
function zoomTo(row) {
  if (!row.hasWin) return
  metricFocus.value = row.metric
  zoomWin.value = { metric: row.metric, from: row.from, to: row.to, fromText: row.startText, toText: row.endText }
  hotMetric.value = row.metric
  setTimeout(() => { if (hotMetric.value === row.metric) hotMetric.value = '' }, 2400)
  nextTick(() => {
    const el = document.querySelector('.facet')
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' })
  })
}
function resetZoom() {
  zoomWin.value = null
}

function durText(ms) {
  const m = Math.round(ms / 60000)
  if (m < 90) return m + ' 分钟'
  const h = ms / 3.6e6
  const v = h >= 10 ? Math.round(h) : Math.round(h * 10) / 10
  return String(v) + ' 小时'
}

/** 底表：每个指标 × 其异常时段；无异常时段补一行「近期无异常」 */
const ruleRows = computed(() => {
  const out = []
  METRICS.forEach((m) => {
    const rule = ruleOf(m)
    const j = judgements.value.find((x) => x.metric === m) || null
    const card = cards.value.find((x) => x.metric === m) || null
    const base = {
      key: m,
      metric: m,
      label: metricLabel(m),
      state: card ? card.state : 'undetermined',
      ruleId: rule ? rule.id : '—',
      ruleName: rule ? rule.name : '未配置校验规则',
      ruleVersion: rule ? rule.version : '—',
      ruleStatus: rule && rule.status === 'enabled' ? '已生效' : '待确认',
      hasWin: false,
      eventId: ''
    }
    if (!j) return
    const wins = windowsFor(m)
    if (!wins.length) {
      out.push({ ...base, id: m + '-none', startText: '—', endText: '—', durText: '—' })
      return
    }
    wins.forEach((w, i) => {
      out.push({
        ...base,
        id: m + '-' + i,
        hasWin: true,
        eventId: w.eventId,
        from: w.from,
        to: w.to,
        startText: w.fromText,
        endText: w.toText,
        durText: durText(w.to - w.from)
      })
    })
  })
  return out
})

function ruleLabel(metric) {
  const r = ruleOf(metric)
  if (!r) return ''
  if (r.status !== 'enabled') return r.id + ' · 待确认'
  return r.id + ' · ' + r.version + ' · ' + r.expression
}

function windowsFor(metric) {
  if (!term.value) return []
  const from = Date.now() - rangeMs.value
  return windowsOf(term.value.id, metric).filter((w) => w.to >= from - 24 * 3600e3)
}

function ruleRowClass({ row }) {
  return hotMetric.value === row.metric ? 'row-hot' : ''
}

function focusRow(row) {
  if (row.hasWin) { zoomTo(row); return }
  metricFocus.value = row.metric
  focusRule(row.metric)
}

function focusRule(metric) {
  hotMetric.value = metric
  setTimeout(() => { if (hotMetric.value === metric) hotMetric.value = '' }, 2400)
  const el = document.querySelector('.facet.hot, .facet')
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' })
}

const QUALITY_UI = {
  normal: { text: '正常', style: 'background:#eaf7f0;color:#12a45a' },
  backfill: { text: '补传', style: 'background:#fdf3e3;color:#b88230' },
  stale: { text: '已过期', style: 'background:#fdf3e3;color:#b88230' },
  invalid: { text: '异常值', style: 'background:#fdeeee;color:#d94a4a' },
  missing: { text: '缺测', style: 'background:#f2f5fa;color:#8a99ad' }
}

/**
 * 曲线 tooltip：采集时间 / 实测值 / 质量标记 / 生效阈值。
 * 补传点在折线上是断点，靠散点补出实测值，所以两个 series 的 param 都要看。
 */
function tooltipHtml(ps, metric) {
  const def = metricDef(metric)
  const rule = ruleOf(metric)
  const list = Array.isArray(ps) ? ps : [ps]
  let ts = null
  let val = null
  let quality = ''
  let gap = false
  list.forEach((p) => {
    const d = p.data || {}
    const pair = Array.isArray(d.value) ? d.value : Array.isArray(p.value) ? p.value : []
    if (ts === null && pair[0] !== undefined && pair[0] !== null) ts = pair[0]
    const q = d.quality || ''
    if (pair[1] !== null && pair[1] !== undefined) {
      val = pair[1]
      quality = q || 'normal'
      gap = false
    } else if (q === 'missing') {
      gap = true
    }
  })
  if (ts === null) return ''

  const rows = []
  rows.push('<div style="font-size:12px;color:#8a99ad;line-height:18px">采集时间 <b style="color:#3b4a5f;font-weight:600">' + fmtTime(ts) + '</b></div>')

  if (val === null) {
    rows.push(
      '<div style="display:flex;align-items:center;gap:6px;margin-top:3px;font-size:13px;color:#8a99ad">' +
        '实测值 <span style="color:#b7c2d3">—</span>' +
        '<span style="padding:0 6px;border-radius:8px;font-size:11px;line-height:17px;background:#f2f5fa;color:#8a99ad">缺测</span>' +
      '</div>' +
      '<div style="font-size:11px;color:#a9b6c8;line-height:16px">该时段未上报，曲线留空不插值</div>'
    )
  } else {
    const ui = QUALITY_UI[quality] || QUALITY_UI.normal
    rows.push(
      '<div style="display:flex;align-items:baseline;gap:6px;margin-top:3px">' +
        '<span style="font-size:12px;color:#8a99ad">实测值</span>' +
        '<b style="font-size:15px;color:#1845a0;line-height:20px">' + fmtNum(val, def.digits) + '</b>' +
        '<span style="font-size:12px;color:#5b6d86">' + (def.unit || '') + '</span>' +
        '<span style="padding:0 6px;border-radius:8px;font-size:11px;line-height:17px;' + ui.style + '">' + ui.text + '</span>' +
      '</div>'
    )
    if (quality === 'backfill') {
      rows.push('<div style="font-size:11px;color:#a9b6c8;line-height:16px">补传点：入库晚于采集时刻，图中以空心点单独标记</div>')
    }
  }

  let thText = '未配置校验规则'
  let thColor = '#8a99ad'
  if (rule) {
    if (rule.status !== 'enabled') {
      thText = rule.id + ' · ' + rule.expression + '（待确认，不参与判定）'
      thColor = '#b88230'
    } else {
      thText = rule.id + ' · ' + rule.expression
      thColor = '#d94a4a'
    }
  }
  rows.push(
    '<div style="display:flex;align-items:baseline;gap:6px;margin-top:2px">' +
      '<span style="font-size:12px;color:#8a99ad">生效阈值</span>' +
      '<span style="font-size:12px;color:' + thColor + '">' + thText + '</span>' +
    '</div>'
  )
  return '<div style="min-width:208px">' + rows.join('') + '</div>'
}

function buildOption(metric) {
  const t = term.value
  const def = metricDef(metric)
  const rule = ruleOf(metric)
  const pts = seriesInRange(t.id, metric, rangeMs.value)
  const interval = (t.reportInterval || 300) * 1000 * 2.4
  const line = []
  const fills = []
  let prev = null
  pts.forEach((p) => {
    if (prev && p.ts - prev.ts > interval) line.push({ value: [prev.ts + interval, null], quality: 'missing' })
    if (p.quality === 'backfill') {
      line.push({ value: [p.ts, null], quality: 'missing' })
      fills.push({ value: [p.ts, p.v], quality: 'backfill' })
    } else {
      line.push({ value: [p.ts, p.v === null ? null : p.v], quality: p.quality || 'normal' })
    }
    prev = p
  })

  const areas = windowsFor(metric).map((w) => [
    { xAxis: Math.max(w.from, Date.now() - rangeMs.value), name: w.eventId },
    { xAxis: w.to }
  ])

  const hideThreshold = !rule || rule.threshold === null || rule.status !== 'enabled'
  const zoomed = zoomWin.value && zoomWin.value.metric === metric ? zoomWin.value : null
  const xPad = zoomed ? Math.max((zoomed.to - zoomed.from) * 0.3, 20 * 60000) : 0
  const xMin = zoomed ? zoomed.from - xPad : Date.now() - rangeMs.value
  const xMax = zoomed ? zoomed.to + xPad : Date.now()

  return {
    animation: false,
    grid: { left: 46, right: 16, top: 16, bottom: 26 },
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'line', lineStyle: { color: '#c2d4ef', width: 1, type: 'dashed' } },
      backgroundColor: 'rgba(255, 255, 255, .98)',
      borderColor: '#dfe9f8',
      borderWidth: 1,
      padding: [8, 10],
      textStyle: { color: '#3b4a5f', fontSize: 12 },
      extraCssText: 'box-shadow: 0 6px 18px rgba(24,69,160,.12); border-radius: 6px;',
      formatter(ps) {
        return tooltipHtml(ps, metric)
      }
    },
    xAxis: {
      type: 'time',
      min: xMin,
      max: xMax,
      axisLine: { lineStyle: { color: '#dfe9f8' } },
      axisLabel: { color: '#8aa0bf', fontSize: 11, hideOverlap: true },
      splitLine: { show: false }
    },
    yAxis: {
      type: 'value',
      scale: true,
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: { color: '#8aa0bf', fontSize: 11 },
      splitLine: { lineStyle: { color: '#f0f5fd' } }
    },
    series: [
      {
        type: 'line',
        showSymbol: false,
        connectNulls: false,
        lineStyle: { width: 1.6, color: '#006fff' },
        data: line,
        markArea: areas.length
          ? {
              silent: false,
              itemStyle: { color: 'rgba(245, 108, 108, .12)' },
              label: { show: false },
              data: areas
            }
          : undefined,
        markLine: hideThreshold
          ? undefined
          : {
              silent: true,
              symbol: 'none',
              lineStyle: { type: 'dashed', color: '#f56c6c', width: 1 },
              label: { formatter: '阈值 ' + rule.threshold, color: '#f56c6c', fontSize: 10, position: 'insideEndTop' },
              data: [{ yAxis: rule.threshold }]
            }
      },
      {
        type: 'scatter',
        symbolSize: 5,
        itemStyle: { color: '#fff', borderColor: '#f7a600', borderWidth: 1.4 },
        data: fills,
        z: 3
      }
    ]
  }
}

function disposeAll() {
  Object.keys(charts).forEach((k) => { if (charts[k]) { charts[k].dispose(); delete charts[k] } })
  Object.keys(els).forEach((k) => { delete els[k] })
}

function renderAll() {
  if (emptyReason.value) return
  nextTick(() => {
    facets.value.forEach(({ metric: m }) => {
      if (!supported(m) || !hasSeries(m)) return
      const el = els[m]
      if (!el) return
      if (!charts[m]) charts[m] = echarts.init(el)
      charts[m].setOption(buildOption(m), true)
      charts[m].resize()
    })
  })
}

function onResize() {
  Object.keys(charts).forEach((k) => charts[k] && charts[k].resize())
}

onMounted(() => {
  renderAll()
  window.addEventListener('resize', onResize)
})
onBeforeUnmount(() => {
  window.removeEventListener('resize', onResize)
  disposeAll()
})
watch(rangeKey, renderAll)
watch(zoomWin, renderAll)
watch(metricFocus, () => { disposeAll(); nextTick(renderAll) })
watch(() => route.params.id, () => { disposeAll(); renderAll() })
</script>

<style scoped>
.back { font-size: 13px; color: #006fff; cursor: pointer; }
.head-times .ht { display: flex; align-items: center; gap: 8px; font-size: 13px; }
.head-times .k { color: #8a99ad; }
.head-times .v { color: #1845a0; font-weight: 600; }
.head-times .sp { flex: 1; }
.facet-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
.facet-grid.single { grid-template-columns: minmax(0, 1fr); }
.chart-title { flex-wrap: wrap; row-gap: 6px; }
.chart-title .ct-name { font-size: 13px; font-weight: 700; color: #1845a0; }
.chart-title .ct-hint { font-size: 12px; font-weight: 400; }
.chart-ctrl :deep(.el-radio-button__inner) { padding: 5px 11px; font-size: 12px; }
.ctrl-sep { width: 1px; height: 16px; background: #e3ebf7; margin: 0 2px; }
.facet {
  border: 1px solid #eef3fb; border-radius: 6px; padding: 10px 12px 8px;
  transition: border-color .2s, box-shadow .2s;
}
.facet.hot { border-color: #006fff; box-shadow: 0 0 0 3px rgba(0, 111, 255, .08); }
.facet-hd { display: flex; align-items: center; gap: 8px; font-size: 13px; }
.facet-hd .fname { font-weight: 600; color: #1845a0; }
.facet-hd .sp { flex: 1; }
.facet-chart { height: 208px; margin-top: 4px; }
.facet-empty { height: 208px; display: flex; align-items: center; justify-content: center; color: #8a99ad; font-size: 13px; }
.win-row { display: flex; flex-wrap: wrap; gap: 6px; padding-bottom: 2px; }
.win-tag { cursor: pointer; }
.table-panel :deep(.row-hot) { background: #eef5ff !important; }
.zoom-chip {
  margin-left: 10px; font-size: 12px; color: #a86400; cursor: pointer;
  background: #fffaf1; border: 1px solid #f3e0bd; border-radius: 9px; padding: 1px 9px;
}
.zoom-chip:hover { background: #fff3dd; }
.cell-metric { display: flex; align-items: center; gap: 6px; }
.cm-name { font-weight: 600; color: #1845a0; }
.cm-rule { display: flex; align-items: baseline; gap: 6px; min-width: 0; }
.cm-id { font-size: 12px; color: #8a99ad; font-family: Consolas, monospace; }
.cm-ver { font-size: 12px; color: #5b6d86; }
.cm-tag { margin-left: 6px; }
.cm-mute { color: #a9b6c8; font-size: 12px; }
.win-cell {
  display: inline-block; min-width: 62px; padding: 0 8px; line-height: 20px;
  border-radius: 10px; font-size: 12px; color: #d94a4a; background: #fdeeee; cursor: pointer;
}
.win-cell:hover { background: #fbdcdc; }
.win-cell.active { color: #fff; background: #d94a4a; }
.alm-link { color: #006fff; cursor: pointer; font-family: Consolas, monospace; font-size: 12px; }
.alm-link:hover { text-decoration: underline; }
</style>
