<template>
  <div ref="host" class="trend-host">
    <svg v-if="w > 0" :width="w" :height="height" class="trend-svg" @click="onPick">
      <g v-for="(t, i) in yTicks" :key="'y' + i">
        <line :x1="pad.l" :x2="w - pad.r" :y1="t.y" :y2="t.y" class="grid" />
        <text :x="pad.l - 8" :y="t.y + 4" text-anchor="end" class="ax">{{ t.v }}</text>
      </g>
      <g v-for="(t, i) in xTicks" :key="'x' + i">
        <line :x1="t.x" :x2="t.x" :y1="pad.t" :y2="height - pad.b" class="grid v" />
        <text :x="t.x" :y="height - pad.b + 16" text-anchor="middle" class="ax">{{ t.label }}</text>
      </g>

      <rect
        v-if="gapRect"
        :x="gapRect.x"
        :y="pad.t"
        :width="gapRect.w"
        :height="height - pad.t - pad.b"
        class="gap-band"
      />
      <text v-if="gapRect" :x="gapRect.x + gapRect.w / 2" :y="pad.t + 12" text-anchor="middle" class="gap-label">缺口区间</text>

      <g v-for="(d, i) in datumLines" :key="'dm' + i">
        <line :x1="d.x" :x2="d.x" :y1="pad.t" :y2="height - pad.b" class="datum-line" />
        <text :x="d.x + 4" :y="height - pad.b - 6" class="datum-label">{{ d.label }}</text>
      </g>

      <polyline
        v-for="(seg, i) in segments"
        :key="'s' + i"
        :points="seg.points"
        :class="['line', { dashed: seg.dashed }]"
        fill="none"
      />

      <g v-for="(p, i) in plotPoints" :key="'p' + i">
        <rect
          v-if="p.shape === 'square'"
          :x="p.x - 3.4" :y="p.y - 3.4" width="6.8" height="6.8"
          :fill="p.color"
          class="pt"
        />
        <circle
          v-else
          :cx="p.x" :cy="p.y" :r="p.r || 3.4"
          :fill="p.shape === 'hollow' ? '#fff' : p.color"
          :stroke="p.color"
          :stroke-width="p.shape === 'hollow' ? 1.6 : 0"
          :stroke-dasharray="p.shape === 'hollow' ? '2.4 2' : ''"
          class="pt"
        />
        <circle v-if="p.selected" :cx="p.x" :cy="p.y" r="7" class="hl" fill="none" />
      </g>

      <g v-for="(c, i) in candidatePoints" :key="'c' + i">
        <rect :x="c.x - 4" :y="c.y - 4" width="8" height="8" transform="rotate(45, c.x, c.y)" class="cand" />
      </g>

      <line :x1="pad.l" :x2="w - pad.r" :y1="height - pad.b" :y2="height - pad.b" class="axis" />
      <line :x1="pad.l" :x2="pad.l" :y1="pad.t" :y2="height - pad.b" class="axis" />
      <text :x="pad.l" :y="12" class="ax unit">{{ element }}（{{ unit || '—' }}）</text>
    </svg>

    <div v-if="showLegend" class="legend">
      <span class="lg"><i class="dot solid" />原始 / 补回实测</span>
      <span class="lg"><i class="dot square" />人工补录 · 回填 · 续传</span>
      <span class="lg"><i class="dot hollow" />已批准估算（虚线）</span>
      <span class="lg"><i class="cand-sq" />候选（未批准）</span>
      <span class="lg"><i class="band" />缺口区间（缺测不连线）</span>
    </div>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { fmtHm, MIN, TONE } from '../mock/station-ops'

const props = defineProps({
  points: { type: Array, default: () => [] },
  candidates: { type: Array, default: () => [] },
  gap: { type: Object, default: null },
  element: { type: String, default: '观测值' },
  unit: { type: String, default: '' },
  height: { type: Number, default: 252 },
  showLegend: { type: Boolean, default: true },
  selectedAt: { type: Number, default: 0 },
  // 基准变更点：[{ at, from, to }]；有变更时在变更时刻断开折线并标注，避免跨基准连线
  datumChanges: { type: Array, default: () => [] }
})
const emit = defineEmits(['pick'])

const host = ref(null)
const w = ref(0)
const pad = { l: 58, r: 18, t: 24, b: 30 }
let ro = null

onMounted(() => {
  if (!host.value) return
  const measure = () => { w.value = host.value.clientWidth || 0 }
  measure()
  ro = new ResizeObserver(measure)
  ro.observe(host.value)
})
onBeforeUnmount(() => { if (ro) ro.disconnect() })

const rows = computed(() => {
  return (props.points || [])
    .filter((p) => p.adoptedValue !== null && p.adoptedValue !== undefined)
    .slice()
    .sort((a, b) => a.at - b.at)
})
const cands = computed(() => (props.candidates || []).slice().sort((a, b) => a.collectedAt - b.collectedAt))

const domain = computed(() => {
  const list = []
  const add = (v) => {
    if (v === null || v === undefined || v === '') return
    const n = Number(v)
    if (isFinite(n)) list.push(n)
  }
  rows.value.forEach((r) => add(r.adoptedValue))
  cands.value.forEach((c) => add(c.candidateValue))
  if (!list.length) return { min: 0, max: 1, x0: 0, x1: 1 }
  let min = Math.min.apply(null, list)
  let max = Math.max.apply(null, list)
  if (min === max) { min -= 1; max += 1 }
  const spanY = max - min
  min -= spanY * 0.12
  max += spanY * 0.12
  const times = rows.value.map((r) => r.at).concat(cands.value.map((c) => c.collectedAt))
  if (props.gap) { times.push(props.gap.startAt); times.push(props.gap.endAt - 1) }
  let t0 = Math.min.apply(null, times)
  let t1 = Math.max.apply(null, times)
  if (t1 - t0 < MIN) { t0 -= MIN; t1 += MIN }
  return { min: min, max: max, x0: t0, x1: t1 }
})

function px(ts) {
  const d = domain.value
  const inner = w.value - pad.l - pad.r
  return pad.l + ((ts - d.x0) / (d.x1 - d.x0 || 1)) * inner
}
function py(v) {
  const d = domain.value
  const inner = props.height - pad.t - pad.b
  return pad.t + (1 - (Number(v) - d.min) / (d.max - d.min || 1)) * inner
}

const yTicks = computed(() => {
  const d = domain.value
  const out = []
  for (let i = 0; i <= 4; i++) {
    const v = d.min + ((d.max - d.min) * i) / 4
    out.push({ y: py(v), v: d.max - d.min > 20 ? Math.round(v) : v.toFixed(2) })
  }
  return out
})
const xTicks = computed(() => {
  const d = domain.value
  const out = []
  for (let i = 0; i <= 4; i++) {
    const ts = d.x0 + ((d.x1 - d.x0) * i) / 4
    out.push({ x: px(ts), label: fmtHm(ts) })
  }
  return out
})

const gapRect = computed(() => {
  if (!props.gap) return null
  const x1 = px(props.gap.startAt)
  const x2 = px(props.gap.endAt)
  return { x: x1, w: Math.max(2, x2 - x1) }
})

const datumLines = computed(() => (props.datumChanges || []).map((d) => ({
  x: px(d.at),
  label: '基准变更 ' + (d.from || '—') + ' → ' + (d.to || '—')
})))

const segStep = computed(() => {
  const list = rows.value
  if (list.length < 2) return 0
  const ds = []
  for (let i = 1; i < list.length; i++) ds.push(list[i].at - list[i - 1].at)
  ds.sort((x, y) => x - y)
  return ds[Math.floor(ds.length / 2)] || 0
})

// 缺测不连线：相邻两点间隔明显大于采样周期，或两点跨越缺口区间时断开
const segments = computed(() => {
  const list = rows.value
  const step = segStep.value
  const out = []
  for (let i = 1; i < list.length; i++) {
    const a = list[i - 1]
    const b = list[i]
    if (step > 0 && b.at - a.at > step * 1.6) continue
    if (props.gap && a.at < props.gap.endAt && b.at > props.gap.startAt) continue
    if ((props.datumChanges || []).some((d) => a.at < d.at && b.at >= d.at)) continue
    const estimated = a.quality === 'estimated' || b.quality === 'estimated'
    out.push({
      points: px(a.at) + ',' + py(a.adoptedValue) + ' ' + px(b.at) + ',' + py(b.adoptedValue),
      dashed: estimated
    })
  }
  return out
})

const plotPoints = computed(() => {
  return rows.value.map((p) => {
    let shape = 'circle'
    let color = p.quality === 'abnormal' ? TONE.bad : p.quality === 'late' ? TONE.warn : TONE.ok
    if (p.sourceType === 'manual' || p.sourceType === 'backfill' || p.sourceType === 'resume') {
      shape = 'square'
      color = TONE.info
    }
    if (p.quality === 'estimated' || p.sourceType === 'interpolation') {
      shape = 'hollow'
      color = TONE.warn
    }
    return {
      x: px(p.at), y: py(p.adoptedValue), shape: shape, color: color, r: 3.6,
      selected: props.selectedAt ? p.at === props.selectedAt : false,
      at: p.at
    }
  })
})

const candidatePoints = computed(() => cands.value.map((c) => ({ x: px(c.collectedAt), y: py(c.candidateValue) })))

function onPick(ev) {
  if (!rows.value.length) return
  const rect = ev.currentTarget.getBoundingClientRect()
  const x = ev.clientX - rect.left
  let best = null
  rows.value.forEach((p) => {
    const d = Math.abs(px(p.at) - x)
    if (!best || d < best.d) best = { d: d, at: p.at }
  })
  if (best) emit('pick', best.at)
}
</script>

<style scoped>
.trend-host { width: 100%; }
.trend-svg { display: block; width: 100%; cursor: crosshair; }
.grid { stroke: #eef1f6; stroke-width: 1; }
.grid.v { stroke: #f5f7fa; }
.axis { stroke: #cfd8e6; stroke-width: 1; }
.ax { fill: #7a8aa0; font-size: 11px; }
.ax.unit { fill: #5a6b82; font-size: 11px; }
.line { stroke: #2f6fd0; stroke-width: 1.7; }
.line.dashed { stroke: #d9930b; stroke-dasharray: 5 4; }
.gap-band { fill: rgba(224, 74, 74, 0.09); stroke: rgba(224, 74, 74, 0.35); stroke-dasharray: 4 3; }
.gap-label { fill: #c94b4b; font-size: 11px; }
.datum-line { stroke: #7a4fd0; stroke-width: 1; stroke-dasharray: 3 3; }
.datum-label { fill: #7a4fd0; font-size: 10px; }
.pt { cursor: pointer; }
.hl { stroke: #1f5fc0; stroke-width: 1.6; }
.cand { fill: none; stroke: #d9930b; stroke-width: 1.6; }
.legend { display: flex; flex-wrap: wrap; gap: 14px; margin-top: 6px; font-size: 12px; color: #5a6b82; }
.lg { display: inline-flex; align-items: center; gap: 5px; }
.lg .dot { width: 8px; height: 8px; border-radius: 50%; display: inline-block; background: #019c6c; }
.lg .dot.square { border-radius: 0; background: #006fff; }
.lg .dot.hollow { background: #fff; border: 1.6px dashed #d9930b; }
.cand-sq { width: 8px; height: 8px; display: inline-block; border: 1.6px solid #d9930b; transform: rotate(45deg); }
.lg .band { width: 14px; height: 8px; background: rgba(224, 74, 74, 0.14); border: 1px dashed rgba(224, 74, 74, 0.5); display: inline-block; }
</style>
