<template>
  <div class="ov">
    <div ref="el" class="ov-canvas"></div>
    <div class="ov-cap">鹰眼 · 点击定位</div>
  </div>
</template>

<script setup>
// 鹰眼图：160×110，显示全域与当前视口框；主图移动时框跟着变，点鹰眼把主图移过去（双向同步）
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import L from 'leaflet'

const props = defineProps({
  center: { type: Array, default: () => [20.02, 110.26] },
  zoom: { type: Number, default: 11 },
  bounds: { type: Array, default: null },
  lines: { type: Array, default: () => [] }
})
const emit = defineEmits(['move'])

const el = ref(null)
let map = null
let rect = null
let lineLayer = null

onMounted(function () {
  if (!el.value) return
  map = L.map(el.value, {
    center: props.center,
    zoom: props.zoom,
    zoomControl: false,
    attributionControl: false,
    dragging: false,
    scrollWheelZoom: false,
    doubleClickZoom: false,
    boxZoom: false,
    keyboard: false,
    touchZoom: false
  })
  L.tileLayer('https://webrd0{s}.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=1&style=8&x={x}&y={y}&z={z}', {
    subdomains: '1234',
    maxZoom: 18
  }).addTo(map)
  lineLayer = L.layerGroup().addTo(map)
  props.lines.forEach(function (l) {
    if (l.path && l.path.length) {
      L.polyline(l.path.map(function (p) { return [p[1], p[0]] }), { color: '#019c6c', weight: 1.5, opacity: 0.85 }).addTo(lineLayer)
    }
  })
  map.on('click', function (e) {
    emit('move', { lng: e.latlng.lng, lat: e.latlng.lat })
  })
  setTimeout(function () { if (map) map.invalidateSize() }, 260)
})

watch(function () { return props.bounds }, function (b) {
  if (!map) return
  if (!b) return
  if (rect) map.removeLayer(rect)
  rect = L.rectangle(b, { color: '#006fff', weight: 1.5, fillColor: '#006fff', fillOpacity: 0.1 }).addTo(map)
}, { deep: true })

onBeforeUnmount(function () { if (map) { map.remove(); map = null } })
</script>

<style scoped>
.ov { width: 160px; }
.ov-canvas { width: 160px; height: 110px; border-radius: 4px; overflow: hidden; background: #dce7f6; }
.ov-cap { font-size: 10px; color: #7a8aa0; text-align: center; padding-top: 2px; }
</style>
