<template>
  <div class="gantt">
    <div class="gantt-legend">
      <span class="lg"><i class="plan-bar"></i>计划工期</span>
      <span class="lg"><i class="act-bar"></i>实际工期</span>
      <span class="lg"><i class="adj-dot"></i>计划调整</span>
      <span class="lg muted">单位：{{ unitHint }}</span>
    </div>
    <div class="gantt-head">
      <div class="col-name">任务</div>
      <div class="col-axis">
        <span v-for="t in ticks" :key="t.ts" class="tick" :style="{ left: t.left + '%' }">{{ t.label }}</span>
      </div>
    </div>
    <div v-for="r in rows" :key="r.id" class="gantt-row">
      <div class="col-name">
        <div class="name">{{ r.name }}</div>
        <div class="muted small">{{ r.id }} · 单位 {{ r.unit }}</div>
      </div>
      <div class="col-axis track">
        <div
          class="plan-bar-bar"
          :style="barStyle(r.planFrom, r.planTo)"
          :title="'计划工期 ' + fmtDate(r.planFrom) + ' 至 ' + fmtDate(r.planTo) + '（单位 ' + r.unit + '）'"
        ></div>
        <div
          v-if="r.actFrom"
          class="act-line"
          :style="lineStyle(r.actFrom, r.actTo || now)"
          :title="'实际工期 ' + fmtDate(r.actFrom) + ' 起' + (r.actTo ? ' 至 ' + fmtDate(r.actTo) : '，进行中')"
        ></div>
        <span
          v-if="r.adjusted"
          class="adj-dot"
          :style="{ left: pos(r.planTo) + '%' }"
          :title="r.adjustNote || '计划调整已标记'"
        ></span>
        <span v-if="!r.actFrom" class="not-start" :style="{ left: pos(r.planFrom) + '%' }">未开工</span>
      </div>
    </div>
    <div class="gantt-foot muted">
      说明：计划工期用实心粗线、实际工期用细线；计划调整在计划结束处标三角，悬停显示原因。单位随任务展示，不做跨工程量纲合并。
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { fmtDate, TODAY } from '../mock/plan-ops'

const props = defineProps({
  rows: { type: Array, default: () => [] },
  unitHint: { type: String, default: 'km² / 万方（按任务各自单位）' }
})
const now = TODAY
const span = computed(() => {
  let min = Infinity
  let max = -Infinity
  props.rows.forEach((r) => {
    ;[r.planFrom, r.actFrom].forEach((v) => { if (v && v < min) min = v })
    ;[r.planTo, r.actTo, now].forEach((v) => { if (v && v > max) max = v })
  })
  if (!isFinite(min) || !isFinite(max)) return { min: now - 30 * 86400000, max: now + 30 * 86400000 }
  return { min, max: max + 2 * 86400000 }
})
function pos(ts) {
  const spanMs = span.value.max - span.value.min
  if (!spanMs) return 0
  return Math.min(100, Math.max(0, ((ts - span.value.min) / spanMs) * 100))
}
function barStyle(from, to) {
  const a = pos(from)
  const b = pos(to || now)
  return { left: a + '%', width: Math.max(0.6, b - a) + '%' }
}
function lineStyle(from, to) {
  const a = pos(from)
  const b = pos(to)
  return { left: a + '%', width: Math.max(0.6, b - a) + '%' }
}
const ticks = computed(() => {
  const out = []
  const start = new Date(span.value.min)
  const end = new Date(span.value.max)
  const cur = new Date(start.getFullYear(), start.getMonth(), 1)
  while (cur.getTime() <= end.getTime() && out.length < 16) {
    out.push({ ts: cur.getTime(), label: (cur.getMonth() + 1) + '月', left: pos(cur.getTime()) })
    cur.setMonth(cur.getMonth() + 1)
  }
  return out
})
</script>

<style scoped>
.gantt { padding: 4px 2px 0; }
.gantt-legend { display: flex; gap: 16px; align-items: center; margin-bottom: 10px; font-size: 12px; color: #5b6b80; }
.lg { display: inline-flex; align-items: center; gap: 6px; }
.lg i { display: inline-block; }
i.plan-bar { width: 26px; height: 8px; border-radius: 2px; background: #006fff; opacity: .85; }
i.act-bar { width: 26px; height: 2px; background: #01b27b; }
i.adj-dot { width: 0; height: 0; border-left: 5px solid transparent; border-right: 5px solid transparent; border-bottom: 8px solid #f56c6c; }
.gantt-head { display: flex; font-size: 12px; color: #8a99ad; border-bottom: 1px solid #e8eef7; padding-bottom: 6px; }
.col-name { width: 240px; flex: none; padding-right: 10px; }
.col-axis { position: relative; flex: 1; }
.gantt-head .col-axis { height: 16px; }
.tick { position: absolute; top: 0; transform: translateX(-50%); font-size: 11px; white-space: nowrap; }
.gantt-row { display: flex; align-items: center; padding: 7px 0; border-bottom: 1px dashed #f0f4fa; }
.gantt-row .col-name .name { font-size: 13px; color: #24384f; font-weight: 600; }
.small { font-size: 11px; }
.track { height: 26px; background: linear-gradient(to right, #f7faff 0, #f7faff 100%); border-radius: 3px; }
.plan-bar-bar { position: absolute; top: 5px; height: 8px; background: #006fff; opacity: .85; border-radius: 2px; }
.act-line { position: absolute; top: 16px; height: 2px; background: #01b27b; border-radius: 1px; }
.act-line::after { content: ''; position: absolute; right: -2px; top: -2px; width: 6px; height: 6px; border-radius: 50%; background: #01b27b; }
.adj-dot { position: absolute; top: 0; width: 0; height: 0; border-left: 5px solid transparent; border-right: 5px solid transparent; border-bottom: 8px solid #f56c6c; transform: translateX(-50%); }
.not-start { position: absolute; top: 5px; font-size: 11px; color: #8a99ad; white-space: nowrap; }
.gantt-foot { margin-top: 8px; font-size: 12px; line-height: 1.6; }
</style>
