<template>
  <div class="mv" :class="'mode-' + mode">
    <div ref="el" class="mv-canvas"></div>
    <div v-if="hintText" class="mv-hint">{{ hintText }}</div>
    <div v-if="!interactive" class="mv-lock">当前角色为只读，量算与绘制不可用</div>
    <div class="mv-scale">
      <div class="bar"><i :style="{ width: scalePx + 'px' }"></i></div>
      <div class="txt">{{ scaleLabel }} · 约 1:{{ scaleDenom }}</div>
      <div class="txt">{{ datum }} · 图源 {{ ecdis }}</div>
    </div>
  </div>
</template>

<script setup>
// 5.2.2.1 共用地图视口：底图/航道图、要素、框选与量算、图幅失败提示、比例尺与基准注记、鹰眼
// - 地理数据一律传 [lng, lat]，内部转 leaflet 的 [lat, lng]
// - 工具互斥由页面持有 mode，本组件只按 mode 执行，不自己切换工具
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

const props = defineProps({
  // 要素：{ id, name, code, type, segId, lng, lat, shape, color, status, label }
  features: { type: Array, default: () => [] },
  // 线：{ id, name, path: [[lng, lat]], color, weight, dash, label }
  lines: { type: Array, default: () => [] },
  // 面：{ id, name, path: [[lng, lat]], color, fillOpacity, dash, label, weight }
  polygons: { type: Array, default: () => [] },
  // 加载失败的图幅：{ id, name, bounds: [[lat, lng], [lat, lng]], scale }
  failedTiles: { type: Array, default: () => [] },
  mode: { type: String, default: 'select' }, // select | pan | measure-line | measure-area | rect | polygon
  selected: { type: String, default: '' },
  center: { type: Array, default: () => [20.02, 110.29] },
  zoom: { type: Number, default: 12 },
  interactive: { type: Boolean, default: true },
  datum: { type: String, default: 'CGCS2000' },
  ecdis: { type: String, default: 'ECDIS-2026-12' }
})
const emit = defineEmits(['pick', 'mapclick', 'measure', 'region', 'retry-tile', 'scale', 'ready'])

const el = ref(null)
let map = null
let tileLayer = null
let featLayer = null
let lineLayer = null
let polyLayer = null
let tileFailLayer = null
let drawLayer = null
let draft = null // 正在绘制的临时图形
let points = [] // 正在绘制的顶点
let hintText = ref('')

const ZOOM_MAX = 18

function ll(p) { return [p[1], p[0]] }

// 投影平面近似：以绘图中心纬度做等距圆柱投影，单位米（与 MEASURE_METHODS 的说明一致）
function toMeters(p, lat0) {
  const k = Math.cos((lat0 * Math.PI) / 180)
  return [p[0] * 111320 * k, p[1] * 110570]
}
function distOf(a, b) {
  const lat0 = (a[1] + b[1]) / 2
  const pa = toMeters(a, lat0)
  const pb = toMeters(b, lat0)
  return Math.sqrt(Math.pow(pb[0] - pa[0], 2) + Math.pow(pb[1] - pa[1], 2))
}
function pathLength(pts) {
  let s = 0
  for (let i = 1; i < pts.length; i++) s += distOf(pts[i - 1], pts[i])
  return s
}
function polygonArea(pts) {
  if (pts.length < 3) return 0
  let lat0 = 0
  pts.forEach(function (p) { lat0 += p[1] })
  lat0 = lat0 / pts.length
  const xy = pts.map(function (p) { return toMeters(p, lat0) })
  let s = 0
  for (let i = 0; i < xy.length; i++) {
    const j = (i + 1) % xy.length
    s += xy[i][0] * xy[j][1] - xy[j][0] * xy[i][1]
  }
  return Math.abs(s) / 2
}
// 三点共线判定（规格：测面至少 3 个不共线点）
function collinear(pts) {
  if (pts.length < 3) return true
  const lat0 = pts[0][1]
  const xy = pts.map(function (p) { return toMeters(p, lat0) })
  let maxArea = 0
  for (let i = 1; i < xy.length - 1; i++) {
    const a = xy[0]; const b = xy[i]; const c = xy[i + 1]
    const ar = Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])) / 2
    if (ar > maxArea) maxArea = ar
  }
  return maxArea < 1
}

const TONE = { ok: '#019c6c', stale: '#d9930b', warn: '#e6a20b', bad: '#e04a4a', info: '#006fff', mute: '#8a99ad' }

function shapeHtml(f) {
  const color = f.color || TONE[f.status] || '#006fff'
  const hollow = f.status === 'stale' || f.status === 'noobs' || f.status === 'unknown'
  const border = hollow ? '2px solid ' + color : '1px solid ' + color
  const bg = hollow ? '#fff' : color
  const base = 'display:block;width:11px;height:11px;border:' + border + ';'
  let extra = 'border-radius:50%;background:' + bg + ';'
  if (f.shape === 'triangle') extra = 'clip-path:polygon(50% 0,100% 100%,0 100%);background:' + bg + ';border:0;'
  if (f.shape === 'diamond') extra = 'transform:rotate(45deg);background:' + bg + ';border-radius:1px;'
  if (f.shape === 'square') extra = 'background:' + bg + ';border-radius:1px;'
  if (f.shape === 'hollow') extra = 'border-radius:50%;background:#fff;'
  if (f.shape === 'line') extra = 'height:2px;border:0;background:' + color + ';margin-top:5px;'
  return '<i class="mv-sym" style="' + base + extra + '"></i>'
}

function featureIcon(f) {
  const sel = props.selected && props.selected === f.id
  const t = TONE[f.status] || '#006fff'
  const html = '<span class="mv-pin' + (sel ? ' sel' : '') + '" style="--ring:' + t + '">' + shapeHtml(f) +
    (f.label ? '<em class="mv-lab">' + f.label + '</em>' : '') + '</span>'
  return L.divIcon({ className: 'mv-icon', html: html, iconSize: [0, 0] })
}

function draw() {
  if (!map) return
  // 渲染自下而上固定顺序：业务面 → 业务线 → 点符号 → 图幅失败提示（先建的在下层）
  if (!polyLayer) polyLayer = L.layerGroup().addTo(map)
  if (!lineLayer) lineLayer = L.layerGroup().addTo(map)
  if (!featLayer) featLayer = L.layerGroup().addTo(map)
  if (!tileFailLayer) tileFailLayer = L.layerGroup().addTo(map)
  featLayer.clearLayers(); lineLayer.clearLayers(); polyLayer.clearLayers(); tileFailLayer.clearLayers()

  props.polygons.forEach(function (a) {
    if (!a.path || !a.path.length) return
    const pg = L.polygon(a.path.map(ll), {
      color: a.color || '#006fff', weight: a.weight || 1, opacity: a.dash ? 0.85 : 0.9,
      fillColor: a.color || '#006fff', fillOpacity: a.fillOpacity == null ? 0.1 : a.fillOpacity,
      dashArray: a.dash || null
    }).addTo(polyLayer)
    if (a.label) pg.bindTooltip(a.label, { sticky: true, direction: 'top' })
  })
  props.lines.forEach(function (l) {
    if (!l.path || !l.path.length) return
    const pl = L.polyline(l.path.map(ll), {
      color: l.color || '#019c6c', weight: l.weight || 3, opacity: 0.92,
      dashArray: l.dash || null, lineCap: 'round'
    }).addTo(lineLayer)
    if (l.name) pl.bindTooltip(l.name, { sticky: true, direction: 'top' })
    pl.on('click', function () { emit('pick', { id: l.id, name: l.name, kind: l.kind || 'line' }) })
  })
  props.features.forEach(function (f) {
    if (!Number.isFinite(f.lng) || !Number.isFinite(f.lat)) return
    const mk = L.marker([f.lat, f.lng], { icon: featureIcon(f), zIndexOffset: props.selected === f.id ? 900 : 0 })
    mk.addTo(featLayer)
    mk.on('click', function (e) { L.DomEvent.stopPropagation(e); emit('pick', f) })
    if (f.name) mk.bindTooltip(f.name + (f.code ? '（' + f.code + '）' : ''), { direction: 'top' })
  })
  // 单图幅加载失败：只在该图幅范围内提示并可原地重试，不整片弹窗
  props.failedTiles.forEach(function (t) {
    const rc = L.rectangle(t.bounds, {
      color: '#e04a4a', weight: 1, dashArray: '5 5', fillColor: '#e04a4a', fillOpacity: 0.06
    }).addTo(tileFailLayer)
    rc.bindTooltip(t.name + ' 图幅加载失败', { permanent: true, direction: 'center', className: 'mv-fail-tip' })
    const c = [(t.bounds[0][0] + t.bounds[1][0]) / 2, (t.bounds[0][1] + t.bounds[1][1]) / 2]
    const btn = L.marker(c, {
      icon: L.divIcon({
        className: 'mv-icon',
        html: '<button class="mv-retry" type="button">重试加载</button>',
        iconSize: [0, 0]
      })
    })
    btn.on('click', function (e) { L.DomEvent.stopPropagation(e); emit('retry-tile', t) })
    btn.addTo(tileFailLayer)
  })
}

function redrawDraft() {
  if (!map) return
  if (!drawLayer) drawLayer = L.layerGroup().addTo(map)
  drawLayer.clearLayers()
  if (!points.length) return
  const latlngs = points.map(ll)
  const color = props.mode === 'measure-area' ? '#e6a20b' : '#006fff'
  points.forEach(function (p, i) {
    L.circleMarker(ll(p), { radius: 4, color: '#fff', weight: 1, fillColor: color, fillOpacity: 1 })
      .bindTooltip(String(i + 1), { permanent: true, direction: 'right', className: 'mv-idx' })
      .addTo(drawLayer)
  })
  if (props.mode === 'measure-area' || props.mode === 'polygon') {
    if (points.length >= 3) {
      L.polygon(latlngs, { color: color, weight: 2, dashArray: '6 5', fillColor: color, fillOpacity: 0.14 }).addTo(drawLayer)
    } else {
      L.polyline(latlngs, { color: color, weight: 2, dashArray: '6 5' }).addTo(drawLayer)
    }
  } else if (props.mode === 'rect') {
    if (points.length >= 2) {
      const a = points[0]
      const b = points[1]
      L.rectangle([[a[1], a[0]], [b[1], b[0]]], { color: color, weight: 2, dashArray: '6 5', fillColor: color, fillOpacity: 0.12 }).addTo(drawLayer)
    } else {
      L.circleMarker(ll(points[0]), { radius: 4, color: color, fillColor: '#fff', fillOpacity: 1 }).addTo(drawLayer)
    }
  } else {
    L.polyline(latlngs, { color: color, weight: 2, dashArray: '5 4' }).addTo(drawLayer)
    if (points.length >= 2) {
      L.marker(ll(points[points.length - 1]), {
        icon: L.divIcon({ className: 'mv-len', html: '<b>' + pathLength(points).toFixed(1) + ' m</b>', iconSize: [0, 0] }),
        interactive: false
      }).addTo(drawLayer)
    }
  }
}

function resetDraw(silent) {
  points = []
  if (drawLayer) drawLayer.clearLayers()
  if (!silent) hintText.value = ''
}

function hintOf(mode) {
  if (mode === 'measure-line') return '点击加点，双击完成测距（至少 2 个点）'
  if (mode === 'measure-area') return '点击加点，双击完成测面（至少 3 个不共线点）'
  if (mode === 'rect') return '点击起点，再点击对角点完成框选'
  if (mode === 'polygon') return '依次点击顶点，双击闭合完成绘制'
  return ''
}

function onMapClick(e) {
  const m = props.mode
  const p = [e.latlng.lng, e.latlng.lat]
  if (m === 'select' || m === 'pan') {
    emit('pick', null)
    emit('mapclick', { lng: p[0], lat: p[1] })
    return
  }
  if (!props.interactive) return
  if (m === 'rect') {
    if (points.length === 0) {
      points.push(p)
      emit('hint', '再点击对角点完成框选')
    } else {
      points.push(p)
      const a = points[0]
      const b = points[1]
      const area = Math.abs((a[0] - b[0]) * 111320 * Math.cos((a[1] * Math.PI) / 180)) * Math.abs((a[1] - b[1]) * 110570)
      emit('region', {
        kind: 'rect',
        points: [[a[0], a[1]], [b[0], a[1]], [b[0], b[1]], [a[0], b[1]]],
        area: area,
        bounds: [[Math.min(a[1], b[1]), Math.min(a[0], b[0])], [Math.max(a[1], b[1]), Math.max(a[0], b[0])]]
      })
      resetDraw(true)
      return
    }
    redrawDraft()
    return
  }
  points.push(p)
  redrawDraft()
  hintText.value = hintOf(m)
}

function onDblClick() {
  const m = props.mode
  if (m === 'select' || m === 'pan') return
  if (m === 'measure-line') {
    if (points.length < 2) { emit('measure', { kind: 'distance', valid: false, reason: '至少需要 2 个点才能测距' }); return }
    const segs = []
    for (let i = 1; i < points.length; i++) segs.push(distOf(points[i - 1], points[i]))
    emit('measure', { kind: 'distance', valid: true, points: points.slice(), segs: segs, total: pathLength(points) })
    resetDraw(true)
    return
  }
  if (m === 'measure-area' || m === 'polygon') {
    if (points.length < 3) {
      emit('measure', { kind: 'area', valid: false, reason: '测面至少需要 3 个点' })
      return
    }
    if (collinear(points)) {
      emit('measure', { kind: 'area', valid: false, reason: '3 个点共线，无法构成有效面' })
      return
    }
    const res = { valid: true, points: points.slice(), area: polygonArea(points), perimeter: pathLength(points.concat([points[0]])) }
    if (m === 'polygon') emit('region', { kind: 'polygon', points: res.points, area: res.area, perimeter: res.perimeter })
    else emit('measure', { kind: 'area', valid: true, points: res.points, area: res.area, perimeter: res.perimeter })
    resetDraw(true)
  }
}

function onMove(e) {
  if (!points.length) return
  if (props.mode === 'measure-line' || props.mode === 'polygon' || props.mode === 'measure-area') {
    const tmp = points.concat([[e.latlng.lng, e.latlng.lat]])
    if (drawLayer) {
      if (draft) drawLayer.removeLayer(draft)
      draft = L.polyline(tmp.map(ll), { color: '#7aa8e8', weight: 1, dashArray: '3 5' }).addTo(drawLayer)
    }
  }
}

// 比例尺：按当前缩放级别与中心纬度估算，换算到屏幕像素
function mppOf(zoom, lat) {
  return (156543.03392 * Math.cos((lat * Math.PI) / 180)) / Math.pow(2, zoom)
}
const scaleState = ref({ px: 100, label: '—', denom: '—' })
const scalePx = computed(function () { return scaleState.value.px })
const scaleLabel = computed(function () { return scaleState.value.label })
const scaleDenom = computed(function () { return scaleState.value.denom })
function updateScale() {
  if (!map) return
  const z = map.getZoom()
  const c = map.getCenter()
  const mpp = mppOf(z, c.lat)
  const target = mpp * 96 // 目标 96px 的整数刻度
  const pow = Math.pow(10, Math.floor(Math.log10(target)))
  const cands = [1, 2, 5, 10].map(function (k) { return k * pow })
  let nice = cands[0]
  cands.forEach(function (cand) { if (cand <= target) nice = cand })
  const px = nice / mpp
  const denom = Math.round(mpp * 3779.527559)
  const label = nice >= 1000 ? (nice / 1000) + ' km' : nice + ' m'
  scaleState.value = { px: Math.max(28, Math.round(px)), label: label, denom: denom.toLocaleString('en-US') }
  const b = map.getBounds()
  emit('scale', {
    zoom: z, denom: denom, label: label,
    center: { lng: c.lng, lat: c.lat },
    bounds: [[b.getSouthWest().lat, b.getSouthWest().lng], [b.getNorthEast().lat, b.getNorthEast().lng]]
  })
}

onMounted(function () {
  if (!el.value) return
  map = L.map(el.value, {
    center: props.center,
    zoom: props.zoom,
    minZoom: 8,
    maxZoom: ZOOM_MAX,
    attributionControl: false,
    zoomControl: false,
    doubleClickZoom: false
  })
  tileLayer = L.tileLayer('https://webrd0{s}.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=1&style=8&x={x}&y={y}&z={z}', {
    subdomains: '1234',
    maxZoom: ZOOM_MAX
  }).addTo(map)
  draw()
  map.on('click', onMapClick)
  map.on('dblclick', onDblClick)
  map.on('mousemove', onMove)
  map.on('zoomend moveend', updateScale)
  updateScale()
  setTimeout(function () { if (map) { map.invalidateSize(); updateScale() } }, 240)
  emit('ready', map)
})

watch(function () { return [props.features, props.lines, props.polygons, props.failedTiles, props.selected] }, draw, { deep: true })
watch(function () { return props.mode }, function (m) {
  resetDraw(true)
  hintText.value = hintOf(m)
})
watch(function () { return props.center }, function (c) { if (map && c) map.setView(c, props.zoom, { animate: false }) })

onBeforeUnmount(function () {
  if (map) { map.remove(); map = null }
})

// ---- 对外方法：工具条与页面控件通过 ref 调用，避免把 leaflet 实例泄露给页面
function zoomIn() { if (map) map.zoomIn(1) }
function zoomOut() { if (map) map.zoomOut(1) }
function fitBounds(b) { if (map && b) map.fitBounds(b, { animate: false, maxZoom: 14 }) }
function focusPoint(lng, lat, z) {
  if (!map) return
  map.setView([lat, lng], z || Math.max(map.getZoom(), 13), { animate: true })
}
function setView(center, zoom) { if (map) map.setView(center, zoom, { animate: false }) }
function clearDraw() { resetDraw(false) }
function undoPoint() {
  if (!points.length) return
  points.pop()
  redrawDraft()
  if (!points.length) hintText.value = hintOf(props.mode)
}
function getZoom() { return map ? map.getZoom() : 0 }
function getPoints() { return points.slice() }

defineExpose({ zoomIn, zoomOut, fitBounds, focusPoint, setView, clearDraw, undoPoint, getZoom, getPoints })
</script>

<style scoped>
.mv { position: absolute; inset: 0; }
.mv-canvas { position: absolute; inset: 0; background: #eaf1fa; }
.mode-measure-line .mv-canvas, .mode-measure-area .mv-canvas, .mode-rect .mv-canvas, .mode-polygon .mv-canvas { cursor: crosshair; }
.mv-hint {
  position: absolute; left: 50%; top: 10px; transform: translateX(-50%); z-index: 600;
  background: rgba(24, 69, 160, .88); color: #fff; font-size: 12px; padding: 4px 12px; border-radius: 12px;
  white-space: nowrap;
}
.mv-lock {
  position: absolute; right: 10px; bottom: 84px; z-index: 600;
  background: rgba(255, 255, 255, .94); color: #a06a00; font-size: 11px; padding: 3px 8px; border-radius: 4px;
}
.mv-scale {
  position: absolute; left: 10px; bottom: 10px; z-index: 600;
  background: rgba(255, 255, 255, .94); border-radius: 4px; padding: 5px 8px; font-size: 11px; color: #4a5c74; line-height: 1.6;
  box-shadow: 0 1px 5px rgba(16, 68, 145, .14); pointer-events: none;
}
.mv-scale .bar { height: 5px; border: 1px solid #33475f; border-top: 0; margin-bottom: 2px; }
.mv-scale .bar i { display: block; height: 5px; background: #33475f; }
.mv-scale .txt { white-space: nowrap; }
:deep(.mv-icon) { background: transparent; border: 0; }
:deep(.mv-pin) { position: relative; display: block; }
:deep(.mv-pin.sel .mv-sym) { box-shadow: 0 0 0 5px rgba(0, 111, 255, .25); }
:deep(.mv-lab) {
  position: absolute; left: 14px; top: -10px; font-style: normal; white-space: nowrap; font-size: 11px;
  background: rgba(24, 69, 160, .84); color: #fff; padding: 0 5px; border-radius: 3px; line-height: 16px;
}
:deep(.mv-fail-tip) { background: rgba(224, 74, 74, .92); color: #fff; border: 0; font-size: 11px; box-shadow: none; }
:deep(.mv-retry) {
  transform: translate(-50%, 10px); background: #fff; border: 1px solid #e04a4a; color: #c0392b;
  font-size: 11px; border-radius: 4px; padding: 2px 8px; cursor: pointer; white-space: nowrap;
}
:deep(.mv-idx) { background: rgba(24, 69, 160, .8); color: #fff; border: 0; font-size: 10px; box-shadow: none; padding: 0 3px; }
:deep(.mv-len b) { background: rgba(24, 69, 160, .85); color: #fff; font-size: 11px; padding: 1px 5px; border-radius: 3px; transform: translate(6px, -14px); display: inline-block; }
</style>
