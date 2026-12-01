<template>
  <div class="survey-map" :style="{ height: height }">
    <div ref="el" class="canvas"></div>
    <div v-if="legend" class="legend">
      <div v-for="l in legend" :key="l.text" class="item">
        <span class="dot" :class="l.tone" :style="{ borderRadius: l.round ? '50%' : '2px' }"></span>
        <span>{{ l.text }}</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

const props = defineProps({
  markers: { type: Array, default: () => [] },
  areas: { type: Array, default: () => [] },
  height: { type: String, default: '420px' },
  zoom: { type: Number, default: 11 },
  center: { type: Array, default: () => [19.9, 109.9] },
  legend: { type: Array, default: () => [] },
  fit: { type: Boolean, default: true },
  // { lat, lng, zoom? } 变化时把地图定位到该点（列表选中 → 地图定位）
  focus: { type: Object, default: null }
})
const emit = defineEmits(['pick', 'tilefail', 'tileok'])

const el = ref(null)
let map = null
let layerGroup = null

const TONE_COLOR = {
  bad: '#e04a4a',
  warn: '#d9930b',
  info: '#006fff',
  ok: '#019c6c',
  mute: '#8a99ad'
}

function shapeHtml(m) {
  const color = m.color || TONE_COLOR[m.tone || 'info']
  const size = m.size || 14
  if (m.shape === 'triangle') {
    return `<div class="sm-shape" style="width:${size}px;height:${size}px;background:${color};clip-path:polygon(50% 0,100% 100%,0 100%)"></div>`
  }
  if (m.shape === 'diamond') {
    return `<div class="sm-shape" style="width:${size - 3}px;height:${size - 3}px;background:${color};transform:rotate(45deg)"></div>`
  }
  if (m.shape === 'hollow') {
    return `<div class="sm-shape" style="width:${size - 4}px;height:${size - 4}px;border:2px solid ${color};background:#fff;border-radius:50%"></div>`
  }
  return `<div class="sm-shape" style="width:${size - 4}px;height:${size - 4}px;background:${color};border-radius:50%"></div>`
}

function draw() {
  if (!map) return
  if (layerGroup) {
    layerGroup.clearLayers()
  } else {
    layerGroup = L.layerGroup().addTo(map)
  }
  props.areas.forEach((a) => {
    const style = {
      color: a.color || '#006fff',
      weight: a.weight || 1,
      opacity: 0.8,
      fillColor: a.color || '#006fff',
      fillOpacity: a.fillOpacity == null ? 0.12 : a.fillOpacity
    }
    let layer = null
    if (a.type === 'polygon' && a.path && a.path.length) {
      layer = L.polygon(a.path.map((p) => [p[1], p[0]]), style)
    } else if (a.type === 'line' && a.path && a.path.length) {
      layer = L.polyline(a.path.map((p) => [p[1], p[0]]), {
        color: a.color || '#006fff',
        weight: a.weight || 2,
        opacity: 0.9,
        dashArray: a.dash || '6 6'
      })
    } else if (a.radius) {
      layer = L.circle([a.lat, a.lng], { ...style, radius: a.radius })
    }
    if (layer) {
      layer.addTo(layerGroup)
      if (a.label) layer.bindTooltip(a.label, { direction: 'top', sticky: true })
    }
  })
  props.markers.forEach((m) => {
    const icon = L.divIcon({
      className: 'sm-icon',
      html: `<div class="sm-wrap${m.selected ? ' sel' : ''}">${shapeHtml(m)}${
        m.badge ? `<span class="sm-badge" style="background:${m.badgeColor || TONE_COLOR.bad}">${m.badge}</span>` : ''
      }${
        m.label ? `<span class="sm-label" style="border-color:${m.color || TONE_COLOR[m.tone || 'info']}">${m.label}</span>` : ''
      }</div>`,
      iconSize: [0, 0]
    })
    const mk = L.marker([m.lat, m.lng], { icon, zIndexOffset: m.selected ? 800 : 0 })
    mk.addTo(layerGroup)
    mk.on('click', () => emit('pick', m))
    if (m.tip) mk.bindTooltip(m.tip, { direction: 'top' })
  })
}

function fitView() {
  if (!map) return
  const pts = props.markers.filter((m) => Number.isFinite(m.lng) && Number.isFinite(m.lat))
  // 区域叠加（polygon/polyline/circle）也要参与取景，否则只有作业范围、没有标记点时地图会停在默认中心
  const areaPts = []
  ;(props.areas || []).forEach((a) => {
    if (Array.isArray(a.path)) {
      a.path.forEach((p) => { if (Array.isArray(p) && Number.isFinite(p[0]) && Number.isFinite(p[1])) areaPts.push({ lat: p[1], lng: p[0] }) })
    } else if (Number.isFinite(a.lat) && Number.isFinite(a.lng)) {
      areaPts.push({ lat: a.lat, lng: a.lng })
    }
  })
  const all = pts.concat(areaPts)
  if (props.fit && all.length > 1) {
    const bounds = L.latLngBounds(all.map((m) => [m.lat, m.lng]))
    // 只有作业范围没有标记点时把视野收紧一些，范围才看得清
    const pad = pts.length ? 0.45 : 0.12
    const maxZoom = pts.length ? 13 : 15
    map.fitBounds(bounds.pad(pad), { animate: false, maxZoom })
  } else if (all.length === 1) {
    map.setView([all[0].lat, all[0].lng], props.zoom, { animate: false })
  } else {
    map.setView(props.center, props.zoom, { animate: false })
  }
}

onMounted(() => {
  if (!el.value) return
  map = L.map(el.value, {
    center: props.center,
    zoom: props.zoom,
    minZoom: 5,
    maxZoom: 16,
    attributionControl: false,
    zoomControl: true
  })
  const tiles = L.tileLayer('https://webrd0{s}.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=1&style=8&x={x}&y={y}&z={z}', {
    subdomains: '1234',
    maxZoom: 18
  })
  let tileFails = 0
  let reported = false
  tiles.on('tileerror', () => {
    tileFails += 1
    if (tileFails >= 3 && !reported) {
      reported = true
      emit('tilefail')
    }
  })
  tiles.on('tileload', () => {
    tileFails = 0
    if (reported) {
      reported = false
      emit('tileok')
    }
  })
  tiles.addTo(map)
  draw()
  fitView()
  setTimeout(() => { if (map) map.invalidateSize() }, 220)
})

watch(() => [props.markers, props.areas], () => { draw() }, { deep: true })
watch(() => props.focus, (f) => {
  if (!map || !f) return
  const lat = Number(f.lat)
  const lng = Number(f.lng)
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return
  map.setView([lat, lng], f.zoom || Math.max(map.getZoom(), 12), { animate: true })
})
watch(() => props.center, () => { if (map) map.setView(props.center, props.zoom) })
watch(() => props.zoom, (z) => { if (map) map.setView(map.getCenter(), z) })

onBeforeUnmount(() => {
  if (map) { map.remove(); map = null }
})
</script>

<style scoped>
.survey-map { position: relative; width: 100%; border-radius: 6px; overflow: hidden; background: #eef4fb; }
.canvas { position: absolute; inset: 0; }
.legend {
  position: absolute; right: 10px; bottom: 10px; z-index: 500;
  background: rgba(255, 255, 255, .94); border-radius: 5px; padding: 7px 10px;
  font-size: 12px; color: #4a5c73; box-shadow: 0 1px 6px rgba(16, 68, 145, .14);
  display: flex; flex-direction: column; gap: 4px;
}
.legend .item { display: flex; align-items: center; gap: 6px; }
.legend .dot { width: 9px; height: 9px; display: inline-block; }
.legend .dot.bad { background: #e04a4a; }
.legend .dot.warn { background: #d9930b; }
.legend .dot.info { background: #006fff; }
.legend .dot.ok { background: #019c6c; }
.legend .dot.mute { background: #b8c4d6; }
:deep(.sm-icon) { background: transparent; border: 0; }
:deep(.sm-wrap) { position: relative; display: flex; align-items: center; justify-content: center; }
:deep(.sm-wrap.sel .sm-shape) { box-shadow: 0 0 0 5px rgba(0, 111, 255, .22); }
:deep(.sm-label) {
  position: absolute; left: 12px; top: -9px; white-space: nowrap;
  font-size: 11px; line-height: 16px; padding: 0 5px; color: #fff;
  background: rgba(24, 69, 160, .82); border-radius: 3px;
}
:deep(.sm-badge) {
  position: absolute; right: -10px; top: -12px; min-width: 15px; height: 15px;
  border-radius: 8px; color: #fff; font-size: 11px; line-height: 15px; text-align: center;
  padding: 0 3px; box-shadow: 0 0 0 1px #fff; font-weight: 700;
}
</style>
