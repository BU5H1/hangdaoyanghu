<template>
  <div class="bmm">
    <div class="bmm-head">
      <span class="bmm-title">电子航道图</span>
      <div class="bmm-layers">
        <button type="button" :class="['bmm-chip', { on: showSet }]" @click="toggle('set')">设标点</button>
        <button type="button" :class="['bmm-chip', { on: showReport }]" @click="toggle('report')">回传点</button>
      </div>
    </div>
    <div class="bmm-canvas">
      <div ref="el" class="bmm-map" />
      <div v-if="failed" class="bmm-mask">
        <div class="t">电子航道图加载失败</div>
        <div class="s">底图不可用时，台账与航标详情仍可正常查看</div>
        <el-button size="small" @click="retry">重试</el-button>
      </div>
      <div v-else-if="!pointCount" class="bmm-tip">当前列表没有带坐标的航标，地图不显示点位</div>
    </div>
  </div>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

/* 航标台账右侧的小地图：只画当前页航标，设标点与最新回传点用不同符号。
   底图与 OneMapView 一致使用高德街道瓦片。 */
const props = defineProps({
  beacons: { type: Array, default: () => [] },
  reportPoints: { type: Array, default: () => [] },
  selectedId: { type: [Number, String], default: null }
})
const emit = defineEmits(['select'])

const el = ref(null)
const failed = ref(false)
const showSet = ref(true)
const showReport = ref(true)

const STATUS_COLOR = { '0': '#22c55e', '1': '#ef4444', '2': '#f5b301', '3': '#94a3b8' }
const AMAP_STREET = 'https://webrd0{s}.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=1&style=8&x={x}&y={y}&z={z}'

let map = null
let baseLayer = null
let setLayer = null
let reportLayer = null
let tileErrors = 0
let disposed = false
const markers = new Map()
let resizeObs = null

const coordRows = computed(() =>
  props.beacons.filter((r) => {
    const x = Number(r && r.lng)
    const y = Number(r && r.lat)
    return isFinite(x) && isFinite(y) && x !== 0 && y !== 0
  })
)
const pointCount = computed(() => (showSet.value ? coordRows.value.length : 0) + (showReport.value ? props.reportPoints.length : 0))

function tileUrl() {
  return AMAP_STREET
}

function init() {
  if (!el.value || disposed) return
  failed.value = false
  tileErrors = 0
  if (map) {
    map.remove()
    map = null
  }
  try {
    map = L.map(el.value, {
      center: [20.05, 110.25],
      zoom: 8,
      zoomControl: true,
      attributionControl: false,
      minZoom: 7,
      maxZoom: 15,
      maxBounds: [[17.2, 105.4], [22.8, 115.0]],
      maxBoundsViscosity: 0.8
    })
    baseLayer = L.tileLayer(tileUrl(), {
      minZoom: 7,
      maxZoom: 18,
      subdomains: '1234',
      updateWhenZooming: false,
      updateInterval: 150
    })
    baseLayer.on('tileerror', () => {
      tileErrors += 1
      if (tileErrors >= 6) failed.value = true
    })
    baseLayer.addTo(map)
    setLayer = L.layerGroup().addTo(map)
    reportLayer = L.layerGroup().addTo(map)
    if (typeof ResizeObserver !== 'undefined') {
      resizeObs = new ResizeObserver(() => { if (map) map.invalidateSize() })
      resizeObs.observe(el.value)
    }
    render()
  } catch (e) {
    failed.value = true
  }
}

function retry() {
  init()
}

function toggle(kind) {
  if (kind === 'set') showSet.value = !showSet.value
  else showReport.value = !showReport.value
  render()
}

function render() {
  if (!map) return
  setLayer.clearLayers()
  reportLayer.clearLayers()
  markers.clear()
  if (showSet.value) {
    coordRows.value.forEach((r) => {
      const color = STATUS_COLOR[String(r.status)] || STATUS_COLOR['0']
      const marker = L.circleMarker([Number(r.lat), Number(r.lng)], {
        radius: 6.5,
        color: 'rgba(255,255,255,.9)',
        weight: 1.4,
        fillColor: color,
        fillOpacity: 0.95
      })
      marker.bindTooltip(r.name || '—', { direction: 'top', offset: [0, -6] })
      marker.on('click', () => emit('select', r.id))
      marker.addTo(setLayer)
      markers.set(r.id, marker)
    })
  }
  if (showReport.value) {
    props.reportPoints.forEach((p) => {
      const icon = L.divIcon({ className: 'bmm-rp-icon', html: '<span class="bmm-rp-dot"></span>', iconSize: [16, 16], iconAnchor: [8, 8] })
      const m = L.marker([Number(p.lat), Number(p.lng)], { icon, zIndexOffset: -100 })
      m.bindTooltip('最新回传点' + (p.at ? ' · ' + p.at : ''), { direction: 'top', offset: [0, -8] })
      m.addTo(reportLayer)
    })
  }
  paint()
}

function paint() {
  markers.forEach((marker, id) => {
    const on = String(id) === String(props.selectedId)
    marker.setStyle(
      on
        ? { radius: 10, weight: 2.6, color: '#ffffff', fillOpacity: 1 }
        : { radius: 6.5, weight: 1.4, color: 'rgba(255,255,255,.9)', fillOpacity: 0.95 }
    )
    if (on) marker.bringToFront()
  })
}

function focus(beacon) {
  if (!map || !beacon) return
  const x = Number(beacon.lng)
  const y = Number(beacon.lat)
  if (!isFinite(x) || !isFinite(y)) return
  map.setView([y, x], Math.max(map.getZoom(), 13), { animate: true })
  const marker = markers.get(beacon.id)
  if (marker) marker.openTooltip()
}

watch(() => props.beacons, () => { render() })
watch(() => props.reportPoints, () => { render() })
watch(showSet, () => render())
watch(showReport, () => render())
watch(() => props.selectedId, (id) => {
  paint()
  if (id === null || id === undefined || !map) return
  const r = props.beacons.find((b) => String(b.id) === String(id))
  if (!r) return
  const x = Number(r.lng)
  const y = Number(r.lat)
  if (isFinite(x) && isFinite(y) && map) map.panTo([y, x], { animate: true })
})

onMounted(async () => {
  await nextTick()
  init()
})

onBeforeUnmount(() => {
  disposed = true
  if (resizeObs) resizeObs.disconnect()
  if (map) map.remove()
  map = null
})

defineExpose({ focus })
</script>

<style scoped>
.bmm { display: flex; flex-direction: column; height: 320px; min-height: 0; background: #fff; border-radius: 10px; box-shadow: 0 1px 3px rgba(20, 42, 80, .08); overflow: hidden; }
.bmm-head { display: flex; align-items: center; justify-content: space-between; padding: 10px 12px; border-bottom: 1px solid #eef2f7; }
.bmm-title { font-size: 13px; font-weight: 600; color: #1f2d3d; letter-spacing: .2px; }
.bmm-layers { display: flex; gap: 6px; }
.bmm-chip { border: 1px solid #dbe3ee; background: #f7f9fc; color: #6b7c93; font-size: 12px; line-height: 1; padding: 5px 9px; border-radius: 999px; cursor: pointer; transition: all .15s; }
.bmm-chip.on { background: #eaf2ff; border-color: #9dbdf0; color: #1a6fe8; }
.bmm-canvas { position: relative; flex: 1; min-height: 0; }
.bmm-map { position: absolute; inset: 0; background: #eef4fb; }
.bmm-mask { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; background: rgba(247, 250, 255, .94); text-align: center; padding: 16px; }
.bmm-mask .t { font-size: 13px; font-weight: 600; color: #35455c; }
.bmm-mask .s { font-size: 12px; color: #7b8aa0; margin-bottom: 4px; }
.bmm-tip { position: absolute; left: 10px; bottom: 10px; z-index: 500; background: rgba(255, 255, 255, .92); border: 1px solid #e3eaf4; border-radius: 6px; padding: 5px 9px; font-size: 12px; color: #6b7c93; }
:deep(.bmm-rp-dot) { display: block; width: 12px; height: 12px; margin: 2px; border-radius: 50%; background: #fff; border: 3px solid #1a6fe8; box-shadow: 0 0 0 3px rgba(26, 111, 232, .18); }
:deep(.leaflet-container) { font: inherit; }
</style>
