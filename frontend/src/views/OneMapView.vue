<template>
  <div class="page-wrap onemap" :class="'bm-' + basemap">
    <div ref="mapEl" class="map-canvas" />

    <div class="status-legend">
      <template v-if="isBeacon">
        <div class="lg-title">航标状态</div>
        <div class="lg-row" v-for="s in STATUS" :key="s.key">
          <i class="dot" :style="{ background: s.color }" />
          <span class="lb">{{ s.label }}</span>
          <em class="num">{{ counts[s.key] || 0 }}</em>
        </div>
        <div class="lg-sum">共 {{ beaconTotal }} 座 · 点击点位查看灯质与终端</div>
      </template>
      <template v-else>
        <div class="lg-title">船舶状态</div>
        <div class="lg-row" v-for="s in NAV_STATUS" :key="s.key">
          <i class="dot" :style="{ background: s.color }" />
          <span class="lb">{{ s.label }}</span>
          <em class="num">{{ navCount(s.key) }}</em>
        </div>
        <div class="lg-title" style="margin-top: 10px">图层</div>
        <div class="lg-toggles">
          <label v-for="l in VESSEL_LAYERS" :key="l.key" class="lg-tg">
            <input type="checkbox" v-model="layerOn[l.key]" @change="renderAllLayers" />
            <span>{{ l.label }}</span>
          </label>
        </div>
        <div class="lg-title" style="margin-top: 10px">管控区域</div>
        <div class="lg-row" v-for="f in FENCE_TYPES" :key="f.value">
          <i class="dot" :style="{ background: f.color }" />
          <span class="lb">{{ f.label }}</span>
        </div>
      </template>
    </div>

    <div v-if="drawing && !isBeacon" class="draw-tip">
      <b>{{ drawMode === 'polygon' ? '绘制多边形区域' : '绘制航线走廊' }}</b>
      <span class="dt-sub">
        在地图上依次点击{{ drawMode === 'polygon' ? '区域顶点（≥3 个）' : '航路点（≥2 个）' }}，已落
        {{ tempPts.length }} 点
      </span>
      <el-button size="small" type="primary" :disabled="tempPts.length < minPts" @click="finishDraw">完成</el-button>
      <el-button size="small" @click="cancelDraw">取消</el-button>
    </div>

    <div v-if="!isBeacon" class="mp">
      <div class="mp-tabs">
        <span v-for="t in TABS" :key="t.key" :class="{ on: tab === t.key }" @click="switchTab(t.key)">
          {{ t.label }}<em v-if="t.key === 'alarm' && pendingCount" class="badge">{{ pendingCount }}</em>
        </span>
      </div>

      <div class="mp-body">
        <!-- 区域管控 -->
        <div v-if="tab === 'fence'">
          <div class="mp-tools">
            <el-button size="small" type="primary" @click="startDraw('polygon')">自定义电子围栏</el-button>
            <el-button size="small" @click="startDraw('route')">自定义航线走廊</el-button>
          </div>
          <div class="mp-hint">
            共 {{ fences.length }} 个区域 · 启用 {{ enabledFence }} 个 · 禁入类进入即告警，保持类驶出即告警 ·
            缩放至海口一带或点「定位」可看清区域轮廓与名称
          </div>
          <div class="mp-list">
            <div v-for="f in fences" :key="f.id" class="mp-row" :class="{ off: f.status !== 'enabled' }">
              <i class="dot" :style="{ background: fenceColor(f) }" />
              <div class="mp-main">
                <div class="mp-name">{{ f.name }}</div>
                <div class="mp-sub">
                  {{ typeLabel('fence_type', f.fenceType) }} ·
                  {{ f.shape === 'route' ? '走廊 ' + (f.corridorM || 0) + 'm' : (f.areaSqkm || 0) + ' km²' }} ·
                  {{ f.workArea || '全水域' }}
                </div>
              </div>
              <div class="mp-ops">
                <el-button link type="primary" size="small" @click="locateFence(f)">定位</el-button>
                <el-button link type="primary" size="small" @click="toggleFence(f)">
                  {{ f.status === 'enabled' ? '停用' : '启用' }}
                </el-button>
                <el-button link type="danger" size="small" @click="removeFence(f)">删除</el-button>
              </div>
            </div>
            <div v-if="!fences.length" class="mp-empty">还没有管控区域，点上方按钮在地图上画一个</div>
          </div>
        </div>

        <!-- 动态监控 -->
        <div v-else-if="tab === 'vessel'">
          <div class="mp-chips">
            <span class="chip">船舶 {{ vessels.length }}</span>
            <span class="chip on">在航 {{ navCount('sailing') + navCount('working') }}</span>
            <span class="chip">作业中 {{ navCount('working') }}</span>
            <span class="chip">锚泊 {{ navCount('anchor') }}</span>
            <span class="chip">离线 {{ navCount('offline') }}</span>
          </div>
          <div class="mp-list">
            <div v-for="v in vesselRows" :key="v.id" class="mp-row" @click="locateVessel(v)">
              <i class="dot" :style="{ background: navColor(v.navStatus) }" />
              <div class="mp-main">
                <div class="mp-name">{{ v.shipName }}</div>
                <div class="mp-sub">
                  {{ navLabel(v.navStatus) }} · {{ v.workArea }} · {{ v.speed || 0 }} kn · {{ v.course || 0 }}°
                </div>
              </div>
              <div class="mp-mini">{{ fmtTime(v.collectAt) }}</div>
            </div>
          </div>
        </div>

        <!-- 告警中心 -->
        <div v-else-if="tab === 'alarm'">
          <div class="mp-tools">
            <el-button size="small" type="primary" :loading="scanning" @click="scanAlarms(false)">立即扫描</el-button>
            <el-button size="small" @click="loadAlarms">刷新</el-button>
            <label class="mp-switch">
              <input type="checkbox" v-model="autoScan" />
              <span>自动扫描</span>
            </label>
          </div>
          <div class="mp-hint">
            未处置 {{ pendingCount }} 条 · 越界 / 非法进入 / 偏离航线，同船同区域同类 24h 内只报一次
          </div>
          <div class="mp-list">
            <div v-for="a in alarmRows" :key="a.id" class="mp-row alarm" :class="{ off: a.status !== 'pending' }">
              <i class="dot" :style="{ background: levelColor(a.alarmLevel) }" />
              <div class="mp-main">
                <div class="mp-name">
                  <em class="tag" :class="'t-' + a.alarmType">{{ typeLabel('alarm_type', a.alarmType) }}</em>
                  {{ a.shipName }}
                </div>
                <div class="mp-sub">
                  {{ a.fenceName }} · {{ typeLabel('alarm_level', a.alarmLevel) }} ·
                  {{ a.distanceM ? '偏 ' + Math.round(a.distanceM) + ' m' : '区内' }} · {{ fmtTime(a.alarmTime) }}
                </div>
              </div>
              <div class="mp-ops">
                <el-button v-if="a.status === 'pending'" link type="primary" size="small" @click="handleAlarm(a)">
                  处置
                </el-button>
                <span v-else class="done">{{ typeLabel('alarm_handle_status', a.status) }}</span>
              </div>
            </div>
            <div v-if="!alarmRows.length" class="mp-empty">暂无告警，点「立即扫描」按当前船位算一次</div>
          </div>
        </div>

        <!-- 轨迹回放 -->
        <div v-else>
          <div class="mp-tools">
            <el-select v-model="replay.shipId" size="small" filterable placeholder="选择船舶" style="width: 100%">
              <el-option v-for="v in vesselRows" :key="v.id" :label="v.shipName" :value="v.id" />
            </el-select>
            <el-button size="small" type="primary" style="margin-top: 8px" @click="loadTrack">加载轨迹</el-button>
          </div>
          <div class="mp-hint" v-if="replay.list.length">
            {{ replay.list.length }} 个轨迹点 · {{ fmtTime(replay.list[0].collectAt) }} → {{ fmtTime(replay.list[replay.list.length - 1].collectAt) }}
          </div>
          <div class="rp-bar" v-if="replay.list.length">
            <el-slider v-model="replay.idx" :max="replay.list.length - 1" :show-tooltip="false" size="small" />
            <div class="rp-ctrl">
              <el-button size="small" type="primary" @click="togglePlay">{{ replay.playing ? '暂停' : '播放' }}</el-button>
              <el-select v-model="replay.speed" size="small" style="width: 84px">
                <el-option :value="1" label="1×" />
                <el-option :value="2" label="2×" />
                <el-option :value="4" label="4×" />
                <el-option :value="8" label="8×" />
              </el-select>
              <span class="rp-now">{{ currentPoint ? currentPoint.collectAt : '-' }}</span>
            </div>
          </div>
          <div class="mp-list" v-if="currentPoint">
            <div class="mp-row">
              <i class="dot" :style="{ background: '#38bdf8' }" />
              <div class="mp-main">
                <div class="mp-name">{{ currentPoint.shipName }}</div>
                <div class="mp-sub">
                  {{ Number(currentPoint.lon).toFixed(5) }}, {{ Number(currentPoint.lat).toFixed(5) }} ·
                  {{ currentPoint.speed }} kn · {{ currentPoint.course }}°
                </div>
              </div>
            </div>
          </div>
          <div class="mp-empty" v-else>选一艘船加载轨迹，可在此回放近 24 h 航行过程</div>
        </div>
      </div>
    </div>

    <div v-if="isBeacon" class="mp bc-panel">
      <div class="mp-tabs">
        <span class="on">航标列表</span>
      </div>
      <div class="mp-body">
        <div class="mp-hint">
          共 {{ beaconList.length }} 座 · 「摘要」看详情，点行或「定位」置中并高亮，点地图点位反向选中
        </div>
        <div class="mp-list bc-list">
          <div
            v-for="b in beaconList"
            :key="b.id"
            class="mp-row bc-row"
            :class="{ on: selBeaconId === b.id, 'no-coord': !b.hasCoord }"
            :data-id="b.id"
            @click="focusBeacon(b)"
          >
            <i class="dot" :style="{ background: statusColor(b.status) }" />
            <div class="mp-main">
              <div class="mp-name">
                {{ b.name }}<em class="bc-code">{{ b.beaconNo }}</em>
                <em v-if="b.meta && b.meta.readonly" class="bc-nanbao">南保接入</em>
                <em v-if="!b.hasCoord" class="bc-nocoord">无坐标</em>
              </div>
            </div>
            <div class="mp-ops">
              <el-button link type="primary" size="small" @click.stop="openBeaconDetail(b)">摘要</el-button>
              <el-tooltip
                v-if="!b.hasCoord"
                content="缺少定位坐标，无法在地图上定位"
                placement="left"
                :show-after="120"
              >
                <span class="bc-disabled">
                  <el-button link type="primary" size="small" disabled>定位</el-button>
                </span>
              </el-tooltip>
              <el-button v-else link type="primary" size="small" @click.stop="focusBeacon(b)">定位</el-button>
            </div>
          </div>
          <div v-if="!beaconList.length" class="mp-empty">{{ beaconLoadError ? '地图数据加载失败，请稍后刷新重试' : '暂无带坐标的航标' }}</div>
        </div>
      </div>
    </div>

    <div class="map-tip">
      底图 © 高德地图 ·
      {{ isBeacon ? '航标位置、灯质与终端状态来自本地种子数据' : '船舶 / 围栏 / 告警数据来自本地种子数据' }}
    </div>

    <el-dialog v-model="bcDialog" :title="bcDetail.name" width="560px" append-to-body class="bc-dialog">
      <div class="bc-detail">
        <div class="bc-d-head">
          <span class="bc-d-no">{{ bcDetail.no }}</span>
          <span class="bc-d-tag">{{ bcDetail.cls }} · {{ bcDetail.type }}</span>
          <span class="bc-d-st" :style="{ color: bcDetail.statusColor }">● {{ bcDetail.status }}</span>
        </div>
        <div class="bc-d-grid">
          <div class="bc-d-row"><span>所属航段</span><b>{{ bcDetail.section }}</b></div>
          <div class="bc-d-row"><span>设标位置</span><b>{{ bcDetail.loc }}</b></div>
          <div class="bc-d-row"><span>岸别</span><b>{{ bcDetail.bank }}</b></div>
          <div class="bc-d-row"><span>维护单位</span><b>{{ bcDetail.maintain }}</b></div>
          <div class="bc-d-row"><span>数据来源</span><b>{{ bcDetail.source }}</b></div>
          <div v-if="bcDetail.syncAt" class="bc-d-row"><span>同步时间</span><b>{{ bcDetail.syncAt }}</b></div>
          <div class="bc-d-row"><span>灯质灯色</span><b>{{ bcDetail.light }}</b></div>
          <div class="bc-d-row">
            <span>关联终端</span>
            <b><i class="bc-d-dot" :style="{ background: bcDetail.terminalColor }" />{{ bcDetail.terminal }}</b>
          </div>
          <div class="bc-d-row"><span>终端编号</span><b>{{ bcDetail.telemetryNo }}</b></div>
          <div class="bc-d-row full"><span>经纬度</span><b>{{ bcDetail.coord || '—' }}</b></div>
        </div>
        <div v-if="bcDetail.readonly" class="bc-d-warn">
          南保接入档案，本地只读：可查看与定位，修改请在南方保障平台办理。
        </div>
        <div v-if="!bcDetail.coord" class="bc-d-warn">
          该航标缺少定位坐标：地图上不显示其点位，右侧列表仍可查看摘要。
        </div>
      </div>
      <template #footer>
        <el-button @click="bcDialog = false">关闭</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="fenceDialog" :title="fenceForm.shape === 'route' ? '保存航线走廊' : '保存管控区域'" width="520px">
      <el-form :model="fenceForm" label-width="96px">
        <el-form-item label="区域名称" required>
          <el-input v-model="fenceForm.name" placeholder="如：秀英港施工水域（作业禁区）" />
        </el-form-item>
        <el-form-item label="区域类型">
          <el-select v-model="fenceForm.fenceType" style="width: 100%">
            <el-option v-for="f in FENCE_TYPES" :key="f.value" :label="f.label" :value="f.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="管控规则">
          <el-select v-model="fenceForm.ruleMode" style="width: 100%">
            <el-option v-for="r in RULES" :key="r.value" :label="r.label" :value="r.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="作用水域">
          <el-select v-model="fenceForm.workArea" clearable placeholder="不限" style="width: 100%">
            <el-option v-for="a in dictList('vessel_area')" :key="a.value" :label="a.label" :value="a.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="告警等级">
          <el-select v-model="fenceForm.alertLevel" style="width: 100%">
            <el-option v-for="l in dictList('alarm_level')" :key="l.value" :label="l.label" :value="l.value" />
          </el-select>
        </el-form-item>
        <el-form-item v-if="fenceForm.shape === 'route'" label="走廊半宽">
          <el-input-number v-model="fenceForm.corridorM" :min="100" :step="100" :controls="false" style="width: 160px" />
          <span class="dp-unit">米（偏离超过该距离告警）</span>
        </el-form-item>
        <el-form-item label="有效期">
          <el-date-picker
            v-model="fenceForm.range"
            type="daterange"
            value-format="YYYY-MM-DD"
            start-placeholder="开始"
            end-placeholder="结束"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="fenceForm.remark" type="textarea" :rows="2" />
        </el-form-item>
        <el-form-item label="范围">
          <span class="dp-range">
            {{ fenceForm.shape === 'route' ? '航路点' : '顶点' }} {{ fenceForm.points.length }} 个 ·
            {{ fenceForm.areaSqkm }} km²
          </span>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="fenceDialog = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="saveFence">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch, nextTick } from 'vue'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { BoatIcon, BoatMarker } from '../lib/leaflet.boatmarker'
import { ElMessage } from 'element-plus'
import { crud } from '../api'
import { dicts } from '../config/modules'
import { ledgerMetaOf } from '../mock/beacon-ledger'

/* 一张图拆成两张：航标图（mode=beacon，仍是 /onemap）与船舶图（mode=vessel，/vessel-map）。
   底图、瓦片预取、省界范围两张图共用，只有左侧图例与右侧面板按模式切换。 */
const props = defineProps({ mode: { type: String, default: 'beacon' } })
const isBeacon = computed(() => props.mode !== 'vessel')

const mapEl = ref(null)
const counts = ref({ '0': 0, '1': 0, '2': 0, '3': 0 })
const beaconList = ref([])
const beaconLoadError = ref(false)
const selBeaconId = ref(null)
const beaconMarkers = new Map()
const beaconTotal = computed(() =>
  Object.values(counts.value).reduce((n, v) => n + (Number(v) || 0), 0)
)
let map = null
let beaconLayer = null
let boundaryLayer = null
let fenceLayer = null
let fenceLabelLayer = null
let vesselLayer = null
let alarmLayer = null
let drawLayer = null
let trackLayer = null
let playMarker = null
let playTimer = null
let lastVesselSize = 0

const STATUS = [
  { key: '0', label: '正常', color: '#22c55e' },
  { key: '1', label: '失常', color: '#ef4444' },
  { key: '2', label: '维护中', color: '#f5b301' },
  { key: '3', label: '已撤除', color: '#94a3b8' }
]
const STATUS_MAP = {}
STATUS.forEach((s) => {
  STATUS_MAP[s.key] = s
})

const FENCE_TYPES = [
  { value: 'custom', label: '自定义电子围栏', color: '#3b82f6' },
  { value: 'forbidden', label: '作业禁区', color: '#ef4444' },
  { value: 'safety', label: '安全作业区', color: '#22c55e' }
]
const RULES = [
  { value: 'intrude', label: '禁止进入（进入即告警）' },
  { value: 'keepin', label: '保持在区内（驶出即告警）' }
]
const NAV_COLOR = { sailing: '#38bdf8', working: '#f59e0b', anchor: '#a78bfa', standby: '#94a3b8', offline: '#64748b' }
const LEVEL_COLOR = { normal: '#38bdf8', warn: '#f5b301', serious: '#ef4444' }
const LAYERS = [
  { key: 'beacon', label: '航标' },
  { key: 'vessel', label: '船舶' },
  { key: 'fence', label: '管控区域' },
  { key: 'alarm', label: '告警点' }
]
/* 航标图不显示图层开关（只有航标一层），船舶图去掉航标这一层 */
const VESSEL_LAYERS = LAYERS.filter((l) => l.key !== 'beacon')
const NAV_STATUS = Object.keys(NAV_COLOR).map((k) => ({ key: k, label: navLabel(k), color: NAV_COLOR[k] }))
const TABS = [
  { key: 'fence', label: '区域管控' },
  { key: 'vessel', label: '动态监控' },
  { key: 'alarm', label: '告警中心' },
  { key: 'replay', label: '轨迹回放' }
]

const tab = ref('fence')
const fences = ref([])
const vessels = ref([])
const alarms = ref([])
const scanning = ref(false)
const saving = ref(false)
const autoScan = ref(false)
const layerOn = reactive({ beacon: true, vessel: true, fence: true, alarm: true })

const drawing = ref(false)
const drawMode = ref('polygon')
const tempPts = ref([])

const fenceDialog = ref(false)
const fenceForm = reactive({
  name: '',
  fenceType: 'custom',
  ruleMode: 'intrude',
  workArea: '琼州海峡',
  alertLevel: 'warn',
  corridorM: 1000,
  range: [],
  remark: '',
  shape: 'polygon',
  points: [],
  areaSqkm: 0
})

const replay = reactive({ shipId: null, list: [], idx: 0, playing: false, speed: 1 })

/** 底图（高德在线瓦片）：中文地名与国内路网完整，两张一张图都固定用街道图（不再提供切换）。 */
const AMAP_STREET =
  'https://webrd0{s}.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=1&style=8&x={x}&y={y}&z={z}'
const basemap = ref('street')
let baseLayer = null

const minPts = computed(() => (drawMode.value === 'polygon' ? 3 : 2))
const enabledFence = computed(() => fences.value.filter((f) => f.status === 'enabled').length)
const pendingCount = computed(() => alarms.value.filter((a) => a.status === 'pending').length)
const vesselRows = computed(() => vessels.value.filter((v) => v.lon != null && v.lat != null))
const vesselTypeMap = ref({})
const alarmRows = computed(() =>
  [...alarms.value].sort((a, b) => String(b.alarmTime || '').localeCompare(String(a.alarmTime || ''))).slice(0, 60)
)
const currentPoint = computed(() => (replay.list.length ? replay.list[Math.min(replay.idx, replay.list.length - 1)] : null))

function dictList(type) {
  return (dicts[type] || []).map(([value, label]) => ({ value, label }))
}
function typeLabel(type, v) {
  const hit = dictList(type).find((o) => o.value === v)
  return hit ? hit.label : v || '-'
}
function fmtTime(v) {
  return String(v || '').replace('T', ' ').slice(5, 16)
}
function navColor(s) {
  return NAV_COLOR[s] || '#94a3b8'
}
function navLabel(s) {
  return typeLabel('ship_nav_status', s)
}
function levelColor(s) {
  return LEVEL_COLOR[s] || '#38bdf8'
}
function navCount(s) {
  return vessels.value.filter((v) => v.navStatus === s).length
}
function fenceColor(f) {
  if (f.status !== 'enabled') return '#64748b'
  const hit = FENCE_TYPES.find((t) => t.value === f.fenceType)
  return hit ? hit.color : '#3b82f6'
}
function parsePts(f) {
  try {
    const arr = JSON.parse(f.points || '[]')
    return Array.isArray(arr) ? arr : []
  } catch (e) {
    return []
  }
}
function esc(v) {
  return String(v === null || v === undefined ? '' : v)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

/* ---------- 几何计算 ---------- */
const EARTH = 6371000
const rad = (d) => (d * Math.PI) / 180

function distM(a, b) {
  const dLat = rad(b[0] - a[0])
  const dLng = rad(b[1] - a[1])
  const s = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a[0])) * Math.cos(rad(b[0])) * Math.sin(dLng / 2) ** 2
  return 2 * EARTH * Math.asin(Math.sqrt(s))
}
function toXY(p, lat0) {
  return [p[1] * 111320 * Math.cos(rad(lat0)), p[0] * 110540]
}
function segDist(p, a, b) {
  const lat0 = p[0]
  const P = toXY(p, lat0)
  const A = toXY(a, lat0)
  const B = toXY(b, lat0)
  const dx = B[0] - A[0]
  const dy = B[1] - A[1]
  const len2 = dx * dx + dy * dy
  let t = len2 ? ((P[0] - A[0]) * dx + (P[1] - A[1]) * dy) / len2 : 0
  t = Math.max(0, Math.min(1, t))
  const dxp = P[0] - (A[0] + t * dx)
  const dyp = P[1] - (A[1] + t * dy)
  return Math.sqrt(dxp * dxp + dyp * dyp)
}
function distToRoute(p, pts) {
  let best = Infinity
  for (let i = 0; i < pts.length - 1; i++) best = Math.min(best, segDist(p, pts[i], pts[i + 1]))
  return best
}
function distToPolyEdge(p, poly) {
  let best = Infinity
  for (let i = 0; i < poly.length; i++) best = Math.min(best, segDist(p, poly[i], poly[(i + 1) % poly.length]))
  return best
}
function pointInPoly(p, poly) {
  let inside = false
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i][1]
    const yi = poly[i][0]
    const xj = poly[j][1]
    const yj = poly[j][0]
    const hit = yi > p[0] !== yj > p[0] && p[1] < ((xj - xi) * (p[0] - yi)) / (yj - yi) + xi
    if (hit) inside = !inside
  }
  return inside
}
function polyAreaKm2(pts) {
  let s = 0
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i]
    const b = pts[(i + 1) % pts.length]
    s += a[0] * b[1] - b[0] * a[1]
  }
  return Math.round((Math.abs(s) / 2) * 104.6 * 110.9 * 1000) / 1000
}

/* ---------- 地图初始化 ---------- */
function initMap() {
  map = L.map(mapEl.value, {
    center: [20.05, 110.25],
    zoom: 8,
    zoomControl: false,
    attributionControl: false,
    minZoom: 6,
    maxZoom: 15,
    maxBounds: [[17.6, 105.8], [22.4, 114.6]],
    maxBoundsViscosity: 0.8,
    worldCopyJump: false
  })
  L.control.zoom({ position: 'bottomright' }).addTo(map)
  boundaryLayer = L.layerGroup().addTo(map)
  beaconLayer = L.layerGroup().addTo(map)
  fenceLayer = L.layerGroup().addTo(map)
  fenceLabelLayer = L.layerGroup()
  vesselLayer = L.layerGroup().addTo(map)
  alarmLayer = L.layerGroup().addTo(map)
  drawLayer = L.layerGroup().addTo(map)
  trackLayer = L.layerGroup().addTo(map)
  map.on('click', onMapClick)
  map.on('zoomend', applyZoomVisibility)
  // 预取：停稳时提前拉下一级瓦片，用户一动就让出连接数
  map.on('movestart zoomstart', cancelPrefetch)
  map.on('moveend zoomend', schedulePrefetch)
}

function applyBasemap() {
  if (!map) return
  cancelPrefetch()
  if (baseLayer) map.removeLayer(baseLayer)
  baseLayer = L.tileLayer(AMAP_STREET, {
    minZoom: 6,
    maxZoom: 18,
    subdomains: '1234',
    // 缩放动画期间不换瓦片：中途抢带宽会明显卡顿
    updateWhenZooming: false,
    updateInterval: 150,
    attribution: '&copy; 高德地图'
  }).addTo(map)
  baseLayer.on('load', schedulePrefetch)
  schedulePrefetch()
}

/* ---------- 瓦片预取 ----------
   高德瓦片按 z/x/y 直取、可直接 new Image 预热，停稳后把下一级/下两级的瓦片
   提前拉进浏览器缓存，再放大时全是缓存命中。 */
const PRE_CONCURRENCY = 4
const prefetched = new Set()
const preImages = new Set()
let preQueue = []
let preTimer = null
let preRunning = 0

function lonToTileX(lon, z) {
  return Math.floor(((lon + 180) / 360) * 2 ** z)
}
function latToTileY(lat, z) {
  const r = (lat * Math.PI) / 180
  return Math.floor(((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2) * 2 ** z)
}

function buildPrefetchQueue() {
  if (!map) return []
  const key0 = 'street'
  const z = Math.round(map.getZoom())
  const c = map.getCenter()
  const out = []
  const ring = (zz, radius) => {
    if (zz > 16) return // 地图最高 15 级，再往下一级已超出瓦片可用范围
    const n = 2 ** zz
    const cx = lonToTileX(c.lng, zz)
    const cy = latToTileY(c.lat, zz)
    for (let dy = -radius; dy <= radius; dy++) {
      for (let dx = -radius; dx <= radius; dx++) {
        const x = ((cx + dx) % n + n) % n
        const y = cy + dy
        if (y < 0 || y >= n) continue
        const key = key0 + '/' + zz + '/' + x + '/' + y
        if (prefetched.has(key)) continue
        prefetched.add(key)
        out.push(
          AMAP_STREET
            .replace('{z}', zz)
            .replace('{x}', x)
            .replace('{y}', y)
            .replace('{s}', (Math.abs(x + y + zz) % 4) + 1) // 高德子域 1~4：按瓦片坐标固定取一个，避免同一块反复换源
        )
      }
    }
  }
  ring(z + 1, 2) // 下一级 5×5：一次滚轮/点 + 基本立刻出图
  ring(z + 2, 1) // 下两级 3×3：连续放大也不至于一片空白
  return out
}

function pumpPrefetch() {
  while (preRunning < PRE_CONCURRENCY && preQueue.length) {
    const url = preQueue.shift()
    const img = new Image()
    preRunning++
    preImages.add(img)
    const done = () => {
      preImages.delete(img)
      preRunning--
      pumpPrefetch()
    }
    img.onload = done
    img.onerror = done
    img.src = url
  }
}

function schedulePrefetch() {
  clearTimeout(preTimer)
  preTimer = setTimeout(() => {
    if (!map) return
    preQueue = buildPrefetchQueue()
    pumpPrefetch()
  }, 500)
}

function cancelPrefetch() {
  clearTimeout(preTimer)
  preQueue = []
  // 用户开始缩放/平移时让出连接数给正在看的瓦片
  preImages.forEach((img) => {
    img.onload = null
    img.onerror = null
    img.src = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'
  })
  preImages.clear()
  preRunning = 0
}


function applyZoomVisibility() {
  if (!map) return
  const z = map.getZoom()
  if (fenceLabelLayer) {
    const showLabel = layerOn.fence && z >= 9
    if (showLabel && !map.hasLayer(fenceLabelLayer)) map.addLayer(fenceLabelLayer)
    if (!showLabel && map.hasLayer(fenceLabelLayer)) map.removeLayer(fenceLabelLayer)
  }
  if (alarmLayer) {
    const showAlarm = layerOn.alarm && z >= 10
    if (showAlarm && !map.hasLayer(alarmLayer)) map.addLayer(alarmLayer)
    if (!showAlarm && map.hasLayer(alarmLayer)) map.removeLayer(alarmLayer)
  }
  // 图标随缩放档位换尺寸（近景大、全景小，避免扎堆糊成一片）
  if (vesselLayer && layerOn.vessel) {
    const s = vesselSize()
    if (s !== lastVesselSize) {
      lastVesselSize = s
      renderVessels()
    }
  }
}

function updateFenceLabels() {
  applyZoomVisibility()
}

function onMapClick(e) {
  if (!drawing.value) return
  tempPts.value.push([Number(e.latlng.lng.toFixed(6)), Number(e.latlng.lat.toFixed(6))])
  renderDraw()
}

/* ---------- 底图 / 航标（沿用原逻辑） ---------- */
async function loadBoundary() {
  // 省界面在这里只用来算初始视野：底图自带真实海陆轮廓，这层概化面（104 点）若再填色会在
  // 放大后露出明显不是海岸线的灰块，所以只取边界不绘制。
  const files = [{ url: '/geo/hainan.json' }, { url: '/geo/guangdong.json' }]
  for (const f of files) {
    try {
      const res = await fetch(f.url)
      const geo = await res.json()
      L.geoJSON(geo, {
        style: { stroke: false, fill: false }
      }).addTo(boundaryLayer)
    } catch (e) {
      /* 省界不可用时底图仍可浏览 */
    }
  }
  const b = boundaryLayer.getBounds && boundaryLayer.getBounds()
  if (b && b.isValid()) map.fitBounds(b, { padding: [20, 20] })
}

function terminalInfo(r) {
  if (r.hasTelemetry !== 'Y') return { text: '未配置终端', color: '#94a3b8' }
  if (r.status === '3') return { text: '已拆除', color: '#94a3b8' }
  if (r.status === '2') return { text: '离线', color: '#f5b301' }
  if (r.status === '1') return { text: '在线（告警）', color: '#ef4444' }
  return { text: '在线', color: '#22c55e' }
}

function popupHtml(r) {
  const st = STATUS_MAP[r.status] || { label: '未标注', color: '#94a3b8' }
  const light = [r.lightQuality, r.lightColor].filter(Boolean).join(' · ') || '—'
  const term = terminalInfo(r)
  const meta = ledgerMetaOf(r)
  let html = '<div class="bp">'
  html += '<div class="bp-title">' + esc(r.name) + '</div>'
  html += '<div class="bp-row"><span>航标编号</span><b>' + esc(r.beaconNo || '—') + '</b></div>'
  html += '<div class="bp-row"><span>数据来源</span><b>' + esc(meta.sourceLabel) + '</b></div>'
  html += '<div class="bp-row"><span>灯质灯色</span><b>' + esc(light) + '</b></div>'
  html +=
    '<div class="bp-row"><span>状态</span><b><i class="bp-dot" style="background:' +
    st.color +
    '"></i>' +
    esc(st.label) +
    '</b></div>'
  html +=
    '<div class="bp-row"><span>关联终端</span><b><i class="bp-dot" style="background:' +
    term.color +
    '"></i>' +
    esc(term.text) +
    '</b></div>'
  if (r.telemetryNo) {
    html += '<div class="bp-row"><span>终端编号</span><b>' + esc(r.telemetryNo) + '</b></div>'
  }
  html += '</div>'
  return html
}

async function loadBeacons() {
  let records = []
  try {
    const d = await crud.page('base/beacon', { pageNum: 1, pageSize: 800 })
    records = d.records || []
    beaconLoadError.value = false
  } catch (e) {
    records = []
    beaconLoadError.value = true
  }
  const c = { '0': 0, '1': 0, '2': 0, '3': 0 }
  beaconLayer.clearLayers()
  beaconMarkers.clear()
  const list = []
  records.forEach((r) => {
    const hasCoord =
      r.lng !== null && r.lng !== undefined && r.lat !== null && r.lat !== undefined
    const k = STATUS_MAP[r.status] ? r.status : '0'
    c[k] = (c[k] || 0) + 1
    if (hasCoord) {
      const st = STATUS_MAP[r.status] || STATUS_MAP['0']
      const marker = L.circleMarker([Number(r.lat), Number(r.lng)], {
        radius: 6.5,
        color: 'rgba(255,255,255,.85)',
        weight: 1.2,
        fillColor: st.color,
        fillOpacity: 0.95
      })
        .bindPopup(popupHtml(r), {
          className: 'beacon-pop',
          minWidth: 250,
          maxWidth: 300,
          closeButton: true,
          offset: [0, -2],
          ...POPUP_OPTS
        })
        .addTo(beaconLayer)
      marker.on('click', () => {
        selBeaconId.value = r.id
      })
      beaconMarkers.set(r.id, { marker, data: r })
    }
    list.push({
      id: r.id,
      beaconNo: r.beaconNo,
      name: r.name,
      markerClass: r.markerClass,
      beaconType: r.beaconType,
      sectionName: r.sectionName,
      hasTelemetry: r.hasTelemetry,
      status: r.status,
      hasCoord,
      meta: ledgerMetaOf(r),
      lat: hasCoord ? Number(r.lat) : null,
      lng: hasCoord ? Number(r.lng) : null,
      raw: r
    })
  })
  list.sort((a, b) => String(a.beaconNo || '').localeCompare(String(b.beaconNo || '')))
  beaconList.value = list
  counts.value = c
  paintBeaconSel()
}

function statusColor (v) {
  return (STATUS_MAP[v] || STATUS_MAP['0']).color
}
function statusLabel (v) {
  return (STATUS_MAP[v] || STATUS_MAP['0']).label
}

function paintBeaconSel () {
  beaconMarkers.forEach(({ marker, data }) => {
    const st = STATUS_MAP[data.status] || STATUS_MAP['0']
    const on = data.id === selBeaconId.value
    marker.setStyle(
      on
        ? { radius: 10, weight: 2.8, color: '#ffffff', fillColor: st.color, fillOpacity: 1 }
        : {
            radius: 6.5,
            weight: 1.2,
            color: 'rgba(255,255,255,.85)',
            fillColor: st.color,
            fillOpacity: 0.95
          }
    )
    if (on) marker.bringToFront()
  })
}

function focusBeacon (b) {
  if (!b.hasCoord) return
  selBeaconId.value = b.id
  if (!map) return
  const zoom = Math.max(map.getZoom(), 12)
  map.setView([b.lat, b.lng], zoom, { animate: true })
  const entry = beaconMarkers.get(b.id)
  if (entry) entry.marker.openPopup()
}

const bcDialog = ref(false)
const bcDetail = ref({})

function openBeaconDetail (b) {
  const r = b.raw || {}
  const st = STATUS_MAP[r.status] || STATUS_MAP['0']
  const term = terminalInfo(r) || {}
  bcDetail.value = {
    name: r.name || '—',
    no: r.beaconNo || '—',
    cls: r.markerClass || '—',
    type: r.beaconType || '—',
    section: r.sectionName || '—',
    bank: r.bank || '—',
    loc: [r.district, r.mileage].filter(Boolean).join(' · ') || '—',
    maintain: r.maintainUnit || '—',
    source: ledgerMetaOf(r).sourceLabel,
    syncAt: ledgerMetaOf(r).readonly ? ledgerMetaOf(r).syncAt : '',
    readonly: ledgerMetaOf(r).readonly,
    status: st.label,
    statusColor: st.color,
    light: [r.lightQuality, r.lightColor].filter(Boolean).join(' · ') || '—',
    terminal: term.text || '—',
    terminalColor: term.color || '#94a3b8',
    telemetryNo: r.telemetryNo || '—',
    coord: b.hasCoord ? Number(r.lng).toFixed(5) + ', ' + Number(r.lat).toFixed(5) : ''
  }
  bcDialog.value = true
}

watch(selBeaconId, async (id) => {
  paintBeaconSel()
  if (!id) return
  await nextTick()
  const el = document.querySelector('.bc-list .bc-row[data-id="' + id + '"]')
  if (el && el.scrollIntoView) el.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
})

/* 气泡避让：船舶图左侧图例约 540px、右侧监管面板约 380px；
   航标图右侧没有面板，左右只留边距 */
/* 两张图右侧都有面板（宽 352 + 16 边距），气泡统一避让右侧面板 */
const POPUP_OPTS = {
  autoPan: true,
  autoPanPaddingTopLeft: [isBeacon.value ? 26 : 548, 26],
  autoPanPaddingBottomRight: [384, 26]
}

/* ---------- 围栏渲染 ---------- */
function renderFences() {
  fenceLayer.clearLayers()
  if (fenceLabelLayer) fenceLabelLayer.clearLayers()
  fences.value.forEach((f) => {
    const pts = parsePts(f)
    if (!pts.length) return
    const latlngs = pts.map((p) => [p[1], p[0]])
    const color = fenceColor(f)
    const st = { color, weight: 2, opacity: 0.9 }
    let layer
    if (f.shape === 'route') {
      layer = L.polyline(latlngs, { ...st, dashArray: '8,6', weight: 3 }).addTo(fenceLayer)
    } else {
      layer = L.polygon(latlngs, {
        ...st,
        fillColor: color,
        fillOpacity: f.status === 'enabled' ? 0.16 : 0.05,
        dashArray: f.status === 'enabled' ? null : '5,5'
      }).addTo(fenceLayer)
    }
    const tip =
      '<div class="bp"><div class="bp-title">' + esc(f.name) + '</div>' +
      '<div class="bp-row"><span>类型</span><b>' + esc(typeLabel('fence_type', f.fenceType)) + '</b></div>' +
      '<div class="bp-row"><span>规则</span><b>' + esc(typeLabel('fence_rule', f.ruleMode)) + '</b></div>' +
      '<div class="bp-row"><span>作用水域</span><b>' + esc(f.workArea || '不限') + '</b></div>' +
      '<div class="bp-row"><span>范围</span><b>' +
      (f.shape === 'route' ? '走廊 ' + (f.corridorM || 0) + ' m' : (f.areaSqkm || 0) + ' km²') +
      '</b></div></div>'
    layer.bindPopup(tip, { className: 'beacon-pop', minWidth: 220, ...POPUP_OPTS })
    const clat = f.centerLat != null ? Number(f.centerLat) : latlngs.reduce((s, p) => s + p[0], 0) / latlngs.length
    const clng = f.centerLng != null ? Number(f.centerLng) : latlngs.reduce((s, p) => s + p[1], 0) / latlngs.length
    L.marker([clat, clng], {
      icon: L.divIcon({
        className: 'fence-label',
        html:
          '<span style="border-color:' + color + ';color:' + (f.status === 'enabled' ? '#eaf4ff' : '#94a3b8') + '">' +
          esc(f.name) + '</span>',
        iconSize: [0, 0],
        iconAnchor: [0, 0]
      }),
      keyboard: false,
      zIndexOffset: -20,
      bubblingMouseEvents: false
    })
      .bindPopup(tip, { className: 'beacon-pop', minWidth: 220, ...POPUP_OPTS })
      .addTo(fenceLabelLayer)
  })
}

/* ---------- 船舶渲染 ---------- */
function vesselHtml(v) {
  let html = '<div class="bp">'
  html += '<div class="bp-title">' + esc(v.shipName) + '</div>'
  html += '<div class="bp-row"><span>船舶编码</span><b>' + esc(v.vesselNo || '—') + '</b></div>'
  html +=
    '<div class="bp-row"><span>船舶类型</span><b>' +
    esc(typeLabel('vessel_type', vesselTypeMap.value[v.shipId])) +
    '</b></div>'
  html += '<div class="bp-row"><span>航行状态</span><b>' + esc(navLabel(v.navStatus)) + '</b></div>'
  html += '<div class="bp-row"><span>作业状态</span><b>' + esc(typeLabel('vessel_work_status', v.workStatus)) + '</b></div>'
  html += '<div class="bp-row"><span>作业区域</span><b>' + esc(v.workArea || '—') + '</b></div>'
  html += '<div class="bp-row"><span>航速 / 航向</span><b>' + esc(v.speed || 0) + ' kn / ' + esc(v.course || 0) + '°</b></div>'
  html += '<div class="bp-row"><span>数据来源</span><b>' + esc(v.dataSource || '—') + '</b></div>'
  html += '<div class="bp-row"><span>采集时间</span><b>' + esc(v.collectAt || '—') + '</b></div>'
  html += '</div>'
  return html
}
/* 船形图标用 leaflet.boatmarker 的 canvas 船形（内置在 src/lib）：船艏朝上、按航向旋转，
   与航标的圆点区分开；尺寸随缩放档位变化 */
function vesselSize() {
  const z = map ? map.getZoom() : 9
  return z >= 10 ? 32 : z >= 9 ? 28 : 22
}
function vesselMarker(v) {
  const s = vesselSize()
  // 插件默认画布 150×150、船形只画在其中一角；这里把画布缩到档位尺寸，
  // 并按比例缩船形（船身约 0.42s 宽、0.8s 高），让船心正落在 marker 坐标上
  const xf = s * 0.0042
  const yf = s * 0.0031
  const icon = new BoatIcon({
    color: navColor(v.navStatus),
    course: Number(v.course) || 0,
    speed: Number(v.speed) || 0,
    iconSize: L.point(s, s)
  })
  icon.x_fac = xf
  icon.y_fac = yf
  icon.x = s / 2 - 50 * xf
  icon.y = s / 2 + 70 * yf
  return new BoatMarker([Number(v.lat), Number(v.lon)], { icon, keyboard: false, zIndexOffset: 100 })
}
function renderVessels() {
  vesselLayer.clearLayers()
  if (!layerOn.vessel) return
  vesselRows.value.forEach((v) => {
    vesselMarker(v)
      .bindPopup(vesselHtml(v), { className: 'beacon-pop', minWidth: 250, ...POPUP_OPTS })
      .bindTooltip(v.shipName || '', {
        direction: 'top',
        offset: [0, -(vesselSize() / 2 + 2)],
        className: 'vessel-tip'
      })
      .addTo(vesselLayer)
  })
}

/* ---------- 告警渲染 ---------- */
function renderAlarms() {
  alarmLayer.clearLayers()
  if (!layerOn.alarm) return
  alarms.value
    .filter((a) => a.status === 'pending' && a.lon != null && a.lat != null)
    .slice(0, 80)
    .forEach((a) => {
      L.marker([Number(a.lat), Number(a.lon)], {
        icon: L.divIcon({
          className: 'alarm-pin',
          html: '<span class="ap-dot" style="--c:' + levelColor(a.alarmLevel) + '"></span>',
          iconSize: [18, 18],
          iconAnchor: [9, 9]
        })
      })
        .bindPopup(
          '<div class="bp"><div class="bp-title">' + esc(typeLabel('alarm_type', a.alarmType)) + '</div>' +
            '<div class="bp-row"><span>船舶</span><b>' + esc(a.shipName) + '</b></div>' +
            '<div class="bp-row"><span>区域</span><b>' + esc(a.fenceName) + '</b></div>' +
            '<div class="bp-row"><span>告警时间</span><b>' + esc(a.alarmTime) + '</b></div>' +
            '<div class="bp-row"><span>等级</span><b>' + esc(typeLabel('alarm_level', a.alarmLevel)) + '</b></div></div>',
          { className: 'beacon-pop', minWidth: 230, ...POPUP_OPTS }
        )
        .addTo(alarmLayer)
    })
}

function renderAllLayers() {
  if (!map) return
  if (beaconLayer && map.hasLayer(beaconLayer) !== layerOn.beacon) {
    if (layerOn.beacon) map.addLayer(beaconLayer)
    else map.removeLayer(beaconLayer)
  }
  renderFences()
  renderVessels()
  renderAlarms()
  if (fenceLayer && map.hasLayer(fenceLayer) !== layerOn.fence) {
    if (layerOn.fence) map.addLayer(fenceLayer)
    else map.removeLayer(fenceLayer)
  }
  updateFenceLabels()
  if (alarmLayer) {
    if (layerOn.alarm && map.getZoom() >= 10 && !map.hasLayer(alarmLayer)) map.addLayer(alarmLayer)
    if ((!layerOn.alarm || map.getZoom() < 10) && map.hasLayer(alarmLayer)) map.removeLayer(alarmLayer)
  }
}

/* ---------- 绘制 ---------- */
function startDraw(mode) {
  drawMode.value = mode
  drawing.value = true
  tempPts.value = []
  drawLayer.clearLayers()
  map.closePopup()
  if (mode === 'route') {
    switchTab('fence')
  }
}
function renderDraw() {
  drawLayer.clearLayers()
  const latlngs = tempPts.value.map((p) => [p[1], p[0]])
  if (latlngs.length > 1) {
    if (drawMode.value === 'polygon' && latlngs.length > 2) {
      L.polygon(latlngs, { color: '#facc15', weight: 2, dashArray: '6,4', fillColor: '#facc15', fillOpacity: 0.12 }).addTo(drawLayer)
    } else {
      L.polyline(latlngs, { color: '#facc15', weight: 2, dashArray: '6,4' }).addTo(drawLayer)
    }
  }
  latlngs.forEach((p, i) => {
    L.circleMarker(p, { radius: 4, color: '#facc15', fillColor: '#0b1b2f', fillOpacity: 1, weight: 2 })
      .bindTooltip(String(i + 1), { permanent: false, direction: 'top' })
      .addTo(drawLayer)
  })
}
function cancelDraw() {
  drawing.value = false
  tempPts.value = []
  drawLayer.clearLayers()
}
function finishDraw() {
  if (tempPts.value.length < minPts.value) return
  const pts = tempPts.value.slice()
  fenceForm.shape = drawMode.value
  fenceForm.points = pts
  fenceForm.areaSqkm = drawMode.value === 'polygon' ? polyAreaKm2(pts) : 0
  fenceForm.name = ''
  fenceForm.fenceType = drawMode.value === 'route' ? 'custom' : 'custom'
  fenceForm.ruleMode = drawMode.value === 'route' ? 'deviate' : 'intrude'
  fenceForm.remark = ''
  drawing.value = false
  fenceDialog.value = true
}

/* ---------- 围栏 CRUD ---------- */
async function loadFences() {
  try {
    const d = await crud.page('shp/geofence', { pageNum: 1, pageSize: 200 })
    fences.value = d.records || []
  } catch (e) {
    fences.value = []
  }
  renderFences()
}
async function saveFence() {
  if (!fenceForm.name) return ElMessage.warning('请填写区域名称')
  const pts = fenceForm.points
  const clng = pts.reduce((s, p) => s + p[0], 0) / pts.length
  const clat = pts.reduce((s, p) => s + p[1], 0) / pts.length
  const payload = {
    fenceNo: 'WL' + String(Date.now()).slice(-10),
    name: fenceForm.name,
    fenceType: fenceForm.fenceType,
    shape: fenceForm.shape,
    ruleMode: fenceForm.ruleMode === 'deviate' ? 'intrude' : fenceForm.ruleMode,
    workArea: fenceForm.workArea || null,
    points: JSON.stringify(pts),
    centerLng: Number(clng.toFixed(6)),
    centerLat: Number(clat.toFixed(6)),
    corridorM: fenceForm.shape === 'route' ? fenceForm.corridorM : 0,
    areaSqkm: fenceForm.areaSqkm,
    alertLevel: fenceForm.alertLevel,
    validFrom: fenceForm.range && fenceForm.range[0] ? fenceForm.range[0] : null,
    validTo: fenceForm.range && fenceForm.range[1] ? fenceForm.range[1] : null,
    status: 'enabled',
    unitName: '琼州海峡航道养护中心',
    remark: fenceForm.remark
  }
  saving.value = true
  try {
    await crud.create('shp/geofence', payload)
    ElMessage.success('区域已保存，正在参与告警计算')
    fenceDialog.value = false
    drawLayer.clearLayers()
    await loadFences()
    await scanAlarms(true)
  } catch (e) {
    /* 错误已由拦截器提示 */
  } finally {
    saving.value = false
  }
}
async function toggleFence(f) {
  try {
    await crud.update('shp/geofence', { id: f.id, status: f.status === 'enabled' ? 'disabled' : 'enabled' })
    await loadFences()
  } catch (e) {
    /* ignore */
  }
}
async function removeFence(f) {
  try {
    await crud.remove('shp/geofence', f.id)
    ElMessage.success('已删除 ' + f.name)
    await loadFences()
    renderAlarms()
  } catch (e) {
    /* ignore */
  }
}
function locateFence(f) {
  if (f.centerLng == null) return
  map.flyTo([Number(f.centerLat), Number(f.centerLng)], 12, { duration: 0.6 })
}
function locateVessel(v) {
  map.flyTo([Number(v.lat), Number(v.lon)], 13, { duration: 0.6 })
  renderVessels()
}

/* ---------- 船舶 / 告警数据 ---------- */
async function loadVesselTypes() {
  try {
    const rows = await crud.list('base/vessel')
    const m = {}
    ;(rows || []).forEach((r) => {
      m[r.id] = r.vesselType
    })
    vesselTypeMap.value = m
  } catch (e) {
    vesselTypeMap.value = {}
  }
}
async function loadVessels() {
  try {
    const d = await crud.page('shp/realtime-status', { pageNum: 1, pageSize: 200 })
    vessels.value = d.records || []
  } catch (e) {
    vessels.value = []
  }
  renderVessels()
}
async function loadAlarms() {
  try {
    const d = await crud.page('shp/geofence-alarm', { pageNum: 1, pageSize: 200 })
    alarms.value = d.records || []
  } catch (e) {
    alarms.value = []
  }
  renderAlarms()
}

function sameAlarmExists(shipId, fenceId, type) {
  const now = Date.now()
  return alarms.value.some((a) => {
    if (Number(a.shipId) !== Number(shipId) || Number(a.fenceId) !== Number(fenceId) || a.alarmType !== type) return false
    const t = Date.parse(String(a.alarmTime || '').replace(' ', 'T'))
    return !Number.isNaN(t) && now - t < 24 * 3600 * 1000
  })
}

function nowStr() {
  const d = new Date()
  const p = (n) => String(n).padStart(2, '0')
  return (
    d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' +
    p(d.getHours()) + ':' + p(d.getMinutes()) + ':' + p(d.getSeconds())
  )
}

async function scanAlarms(silent) {
  if (scanning.value) return
  scanning.value = true
  const created = []
  try {
    const ships = vesselRows.value
    for (const f of fences.value.filter((x) => x.status === 'enabled')) {
      const raw = parsePts(f)
      if (!raw.length) continue
      const pts = raw.map((p) => [p[1], p[0]])
      const poly = f.shape === 'route' ? null : pts
      let cnt = 0
      for (const v of ships) {
        if (cnt >= 3 || created.length >= 10) break
        if (f.workArea && v.workArea && v.workArea !== f.workArea) continue
        const p = [Number(v.lat), Number(v.lon)]
        let hit = null
        if (f.shape === 'route') {
          const d = distToRoute(p, pts)
          if (d > (f.corridorM || 0)) hit = { type: 'deviate', dist: Math.round(d) }
        } else {
          const inside = pointInPoly(p, poly)
          if (f.ruleMode === 'keepin') {
            if (!inside) hit = { type: 'breach', dist: Math.round(distToPolyEdge(p, poly)) }
          } else if (inside) {
            hit = { type: 'intrude', dist: 0 }
          }
        }
        if (!hit) continue
        if (sameAlarmExists(v.shipId, f.id, hit.type)) continue
        created.push({
          alarmNo: 'GJA' + String(Date.now()).slice(-8) + String(created.length + 1).padStart(2, '0'),
          fenceId: f.id,
          fenceName: f.name,
          fenceType: f.fenceType,
          alarmType: hit.type,
          alarmLevel: f.alertLevel || 'normal',
          shipId: v.shipId,
          shipName: v.shipName,
          vesselNo: v.vesselNo,
          alarmTime: nowStr(),
          lon: Number(v.lon),
          lat: Number(v.lat),
          distanceM: hit.dist,
          speed: v.speed || 0,
          workArea: v.workArea,
          status: 'pending',
          remark: '围栏扫描自动生成'
        })
        cnt++
      }
    }
    for (const a of created) await crud.create('shp/geofence-alarm', a)
    if (created.length) await loadAlarms()
    if (!silent) {
      if (created.length) ElMessage.warning('新发现 ' + created.length + ' 条围栏告警')
      else ElMessage.success('未发现新的越界 / 进入行为')
    }
  } catch (e) {
    /* 错误已由拦截器提示 */
  } finally {
    scanning.value = false
  }
}

async function handleAlarm(a) {
  try {
    await crud.update('shp/geofence-alarm', {
      id: a.id,
      status: 'handled',
      handler: '省中心管理员',
      handleTime: nowStr(),
      handleRemark: '已电话通知现场船艇避让并留痕'
    })
    ElMessage.success('已处置')
    await loadAlarms()
  } catch (e) {
    /* ignore */
  }
}

/* ---------- 轨迹回放 ---------- */
async function loadTrack() {
  if (!replay.shipId) return ElMessage.warning('请先选择船舶')
  try {
    const d = await crud.page('shp/track', { pageNum: 1, pageSize: 2000 })
    const rows = (d.records || [])
      .filter((r) => Number(r.shipId) === Number(replay.shipId))
      .sort((a, b) => String(a.collectAt).localeCompare(String(b.collectAt)))
    replay.list = rows
    replay.idx = 0
    stopPlay()
    drawTrack()
    if (!rows.length) ElMessage.warning('该船暂无轨迹数据')
    else map.flyTo([Number(rows[rows.length - 1].lat), Number(rows[rows.length - 1].lon)], 12, { duration: 0.6 })
  } catch (e) {
    /* ignore */
  }
}
function drawTrack() {
  trackLayer.clearLayers()
  if (playMarker) {
    playMarker.remove()
    playMarker = null
  }
  if (!replay.list.length) return
  const latlngs = replay.list.map((r) => [Number(r.lat), Number(r.lon)])
  L.polyline(latlngs, { color: '#38bdf8', weight: 2.5, opacity: 0.85 }).addTo(trackLayer)
  L.circleMarker(latlngs[0], { radius: 4, color: '#22c55e', fillOpacity: 1 }).bindTooltip('起点').addTo(trackLayer)
  L.circleMarker(latlngs[latlngs.length - 1], { radius: 4, color: '#ef4444', fillOpacity: 1 }).bindTooltip('终点').addTo(trackLayer)
  playMarker = L.circleMarker(latlngs[0], {
    radius: 8,
    color: '#ffffff',
    weight: 2,
    fillColor: '#38bdf8',
    fillOpacity: 1
  }).addTo(trackLayer)
}
function togglePlay() {
  if (!replay.list.length) return ElMessage.warning('请先加载轨迹')
  if (replay.playing) return stopPlay()
  replay.playing = true
  playTimer = setInterval(() => {
    replay.idx = replay.idx + 1
    if (replay.idx >= replay.list.length - 1) {
      replay.idx = replay.list.length - 1
      stopPlay()
    }
    syncPlayMarker()
  }, 320)
}
function stopPlay() {
  replay.playing = false
  if (playTimer) {
    clearInterval(playTimer)
    playTimer = null
  }
}
function syncPlayMarker() {
  const p = currentPoint.value
  if (!p || !playMarker) return
  playMarker.setLatLng([Number(p.lat), Number(p.lon)])
  if (map && !map.getBounds().contains(playMarker.getLatLng())) {
    map.panTo(playMarker.getLatLng(), { animate: true })
  }
}

function switchTab(key) {
  tab.value = key
  if (key === 'alarm') loadAlarms()
  if (key === 'vessel') loadVessels()
}

onMounted(async () => {
  initMap()
  // 两张图只拉各自的数据：航标图不调船舶/围栏/告警接口，船舶图不调 base/beacon
  if (isBeacon.value) {
    await Promise.all([loadBoundary(), loadBeacons()])
  } else {
    await Promise.all([loadBoundary(), loadFences(), loadVesselTypes(), loadVessels(), loadAlarms()])
  }
  // 省界把视野 fitBounds 定下来之后再挂底图：否则默认视野那一屏瓦片白拉一轮
  applyBasemap()
  renderAllLayers()
  setTimeout(() => map && map.invalidateSize(), 120)
  if (!isBeacon.value) {
    setInterval(() => {
      if (document.hidden) return
      loadVessels()
      if (autoScan.value && !drawing.value) scanAlarms(true)
    }, 20000)
  }
})

onBeforeUnmount(() => {
  stopPlay()
  cancelPrefetch()
  if (map) {
    map.remove()
    map = null
  }
})
</script>

<style scoped>
.onemap {
  position: relative;
  flex: 1;
  min-height: 0;
  padding: 0;
  background: #08182e;
}
.map-canvas {
  width: 100%;
  height: 100%;
  background: #08182e;
}
.onemap :deep(.leaflet-container) {
  background: #08182e;
  font-family: inherit;
}
/* 瓦片加载中的占位底色按底图深浅区分，避免亮色底图先闪一片深蓝 */
.onemap.bm-street {
  background: #dfe8f2;
}
.onemap.bm-street .map-canvas,
.onemap.bm-street :deep(.leaflet-container) {
  background: #dfe8f2;
}
/* 气泡要盖在左侧图例与右侧面板之上，否则靠近边缘时被遮住半截 */
.onemap :deep(.leaflet-popup-pane) {
  z-index: 950;
}
.status-legend {
  position: absolute;
  top: 16px;
  left: 16px;
  z-index: 500;
  padding: 10px 14px 10px;
  border-radius: 8px;
  background: rgba(8, 26, 50, 0.78);
  border: 1px solid rgba(63, 208, 255, 0.25);
  box-shadow: 0 4px 14px rgba(0, 12, 30, 0.45);
  color: #dbe9ff;
  font-size: 12.5px;
  backdrop-filter: blur(4px);
}
.status-legend .lg-title {
  font-size: 13px;
  font-weight: 600;
  color: #9fd0ff;
  margin-bottom: 8px;
  letter-spacing: 0.5px;
}
.status-legend .lg-row {
  display: flex;
  align-items: center;
  gap: 8px;
  line-height: 24px;
}
.status-legend .dot {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  box-shadow: 0 0 6px currentColor;
}
.status-legend .lb {
  min-width: 48px;
}
.status-legend .num {
  margin-left: auto;
  font-style: normal;
  color: #8fb6ff;
  font-family: 'DIN Alternate', 'Arial Narrow', sans-serif;
}
.status-legend .lg-sum {
  margin-top: 6px;
  padding-top: 6px;
  border-top: 1px dashed rgba(120, 170, 230, 0.25);
  color: #8fb6ff;
  font-size: 11.5px;
  line-height: 18px;
  max-width: 196px;
}
.lg-toggles {
  display: flex;
  flex-wrap: wrap;
  gap: 6px 12px;
}
.lg-tg {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  cursor: pointer;
  color: #bcd4f5;
}
.lg-tg input {
  accent-color: #38bdf8;
}
.draw-tip {
  position: absolute;
  top: 16px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 900;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 14px;
  border-radius: 8px;
  background: rgba(8, 26, 50, 0.92);
  border: 1px solid rgba(250, 204, 21, 0.5);
  color: #fde68a;
  font-size: 12.5px;
  box-shadow: 0 6px 18px rgba(0, 12, 30, 0.5);
}
.draw-tip .dt-sub {
  color: #e2e8f0;
}
.mp {
  position: absolute;
  top: 16px;
  right: 16px;
  bottom: 16px;
  width: 352px;
  z-index: 700;
  display: flex;
  flex-direction: column;
  border-radius: 10px;
  background: rgba(8, 26, 50, 0.88);
  border: 1px solid rgba(63, 208, 255, 0.28);
  box-shadow: 0 10px 30px rgba(0, 12, 30, 0.55);
  backdrop-filter: blur(6px);
  overflow: hidden;
}
.mp-tabs {
  display: flex;
  border-bottom: 1px solid rgba(63, 208, 255, 0.2);
  flex: 0 0 auto;
}
.mp-tabs span {
  position: relative;
  flex: 1;
  text-align: center;
  padding: 11px 0;
  font-size: 13px;
  color: #9db8d8;
  cursor: pointer;
  user-select: none;
}
.mp-tabs span.on {
  color: #eaf4ff;
  background: rgba(56, 189, 248, 0.14);
  box-shadow: inset 0 -2px 0 #38bdf8;
}
.mp-tabs .badge {
  position: absolute;
  top: 5px;
  right: 6px;
  min-width: 15px;
  height: 15px;
  line-height: 15px;
  border-radius: 8px;
  background: #ef4444;
  color: #fff;
  font-size: 10px;
  font-style: normal;
  padding: 0 4px;
  text-align: center;
}
.mp-body {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  padding: 10px 12px 12px;
}
.mp-tools {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
  flex: 0 0 auto;
}
.mp-tools .el-button + .el-button {
  margin-left: 0;
}
.mp-switch {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  color: #9db8d8;
  font-size: 12.5px;
  cursor: pointer;
}
.mp-switch input {
  accent-color: #38bdf8;
}
.mp-hint {
  flex: 0 0 auto;
  margin: 8px 0 6px;
  color: #7f9bbd;
  font-size: 12px;
  line-height: 1.6;
}
.mp-list {
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
  margin-right: -4px;
  padding-right: 4px;
}
.mp-row {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding: 8px 6px;
  border-radius: 6px;
  cursor: pointer;
}
.mp-row + .mp-row {
  border-top: 1px solid rgba(63, 208, 255, 0.1);
}
.mp-row:hover {
  background: rgba(56, 189, 248, 0.09);
}
.mp-row.off {
  opacity: 0.55;
}
.mp-row.on {
  background: rgba(56, 189, 248, 0.16);
  box-shadow: inset 2px 0 0 #38bdf8;
}
.bc-code {
  margin-left: 6px;
  font-size: 11.5px;
  font-style: normal;
  color: #7f9bbd;
  letter-spacing: 0.3px;
}
.bc-src {
  color: #6f8cb0 !important;
}
.bc-nanbao {
  margin-left: 6px;
  padding: 0 5px;
  border: 1px solid rgba(56, 189, 248, 0.5);
  border-radius: 3px;
  font-size: 10.5px;
  font-style: normal;
  color: #38bdf8;
  vertical-align: 1px;
}
.bc-nocoord {
  margin-left: 6px;
  padding: 0 5px;
  border: 1px solid rgba(245, 179, 1, 0.55);
  border-radius: 3px;
  font-size: 10.5px;
  font-style: normal;
  color: #f5b301;
  vertical-align: 1px;
}
.bc-row.no-coord .mp-name {
  color: #c2d4e8;
}
.bc-disabled {
  display: inline-flex;
}
.bc-detail .bc-d-head {
  display: flex;
  align-items: center;
  gap: 10px;
  padding-bottom: 10px;
  border-bottom: 1px solid #e8eef7;
}
.bc-detail .bc-d-no {
  font-weight: 600;
  color: #1845a0;
  letter-spacing: 0.5px;
}
.bc-detail .bc-d-tag {
  font-size: 12.5px;
  color: #5b6b7f;
}
.bc-detail .bc-d-st {
  margin-left: auto;
  font-size: 12.5px;
  font-weight: 600;
}
.bc-detail .bc-d-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0 18px;
  margin-top: 10px;
}
.bc-detail .bc-d-row {
  display: flex;
  gap: 8px;
  padding: 6px 0;
  font-size: 13px;
  border-bottom: 1px dashed #eef2f8;
}
.bc-detail .bc-d-row.full {
  grid-column: 1 / -1;
}
.bc-detail .bc-d-row span {
  flex: 0 0 66px;
  color: #7b8aa0;
}
.bc-detail .bc-d-row b {
  font-weight: 500;
  color: #1f2d3d;
  word-break: break-all;
}
.bc-detail .bc-d-dot {
  display: inline-block;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  margin-right: 5px;
  vertical-align: 1px;
}
.bc-detail .bc-d-warn {
  margin-top: 12px;
  padding: 8px 10px;
  border-radius: 6px;
  background: #fff8e6;
  border: 1px solid #f7e0a8;
  color: #a06b00;
  font-size: 12.5px;
  line-height: 1.6;
}

.mp-row .dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  margin-top: 6px;
  flex: 0 0 auto;
}
.mp-main {
  flex: 1;
  min-width: 0;
}
.mp-name {
  font-size: 13px;
  color: #eaf4ff;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.mp-sub {
  margin-top: 3px;
  font-size: 11.5px;
  color: #86a3c4;
  line-height: 1.45;
}
.mp-ops {
  display: flex;
  align-items: center;
  gap: 2px;
  flex: 0 0 auto;
}
.mp-mini {
  font-size: 11px;
  color: #7f9bbd;
  flex: 0 0 auto;
  margin-top: 3px;
}
.mp-empty {
  padding: 26px 10px;
  text-align: center;
  color: #7590b0;
  font-size: 12.5px;
  line-height: 1.7;
}
.mp-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 6px;
  flex: 0 0 auto;
}
.chip {
  padding: 2px 8px;
  border-radius: 10px;
  font-size: 11.5px;
  color: #b6cfe9;
  background: rgba(63, 208, 255, 0.12);
}
.chip.on {
  color: #d7f0ff;
  background: rgba(56, 189, 248, 0.28);
}
.tag {
  display: inline-block;
  margin-right: 4px;
  padding: 0 5px;
  border-radius: 4px;
  font-size: 10.5px;
  font-style: normal;
  line-height: 17px;
  color: #0b1b2f;
  background: #94a3b8;
}
.tag.t-intrude {
  background: #f87171;
}
.tag.t-breach {
  background: #fbbf24;
}
.tag.t-deviate {
  background: #38bdf8;
}
.done {
  color: #22c55e;
  font-size: 11.5px;
}
.rp-bar {
  margin: 10px 0 6px;
  flex: 0 0 auto;
}
.rp-ctrl {
  display: flex;
  align-items: center;
  gap: 8px;
}
.rp-now {
  font-size: 11.5px;
  color: #86a3c4;
}
.dp-unit {
  margin-left: 8px;
  color: #86a3c4;
  font-size: 12px;
}
.dp-range {
  color: #86a3c4;
  font-size: 12.5px;
}
.map-tip {
  position: absolute;
  left: 12px;
  bottom: 8px;
  z-index: 500;
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 12px;
  color: rgba(31, 45, 61, 0.72);
  background: rgba(255, 255, 255, 0.72);
  pointer-events: none;
}
</style>

<style>
.beacon-pop .leaflet-popup-content-wrapper {
  background: #0d2138;
  color: #dbe9ff;
  border: 1px solid rgba(63, 208, 255, 0.35);
  border-radius: 8px;
  box-shadow: 0 8px 24px rgba(0, 12, 30, 0.6);
}
.beacon-pop .leaflet-popup-tip {
  background: #0d2138;
  border: 1px solid rgba(63, 208, 255, 0.35);
}
.beacon-pop .leaflet-popup-content {
  margin: 12px 14px;
  font-size: 12.5px;
  line-height: 1.7;
}
.beacon-pop .leaflet-popup-close-button {
  color: #8fb6ff;
}
.beacon-pop .bp-title {
  font-size: 14px;
  font-weight: 600;
  color: #9fd0ff;
  padding-bottom: 7px;
  margin-bottom: 6px;
  border-bottom: 1px dashed rgba(63, 208, 255, 0.28);
}
.beacon-pop .bp-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}
.beacon-pop .bp-row span {
  color: #8fb6ff;
}
.beacon-pop .bp-row b {
  font-weight: 500;
  color: #e8f2ff;
  display: inline-flex;
  align-items: center;
  gap: 6px;
}
.beacon-pop .bp-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  display: inline-block;
}
.vessel-tip {
  background: rgba(8, 26, 50, 0.9);
  border: 1px solid rgba(63, 208, 255, 0.35);
  color: #dbe9ff;
  font-size: 11.5px;
  padding: 2px 7px;
  border-radius: 4px;
  box-shadow: none;
}
.vessel-tip::before {
  display: none;
}
/* boatmarker 的 canvas：去掉默认白底，加投影让船形在卫星底图上更立体 */
.onemap .leaflet-boat-icon {
  background: none;
  border: none;
  filter: drop-shadow(0 1px 2px rgba(2, 10, 24, 0.75));
}
.fence-label {
  background: none;
  border: none;
}
.fence-label span {
  position: absolute;
  left: 0;
  top: 0;
  transform: translate(-50%, -50%);
  display: inline-block;
  padding: 1px 7px;
  border-radius: 9px;
  background: rgba(8, 26, 50, 0.84);
  border: 1px solid #3b82f6;
  font-size: 11px;
  line-height: 16px;
  white-space: nowrap;
  pointer-events: none;
  box-shadow: 0 2px 8px rgba(0, 12, 30, 0.5);
}
.alarm-pin .ap-dot {
  display: block;
  width: 9px;
  height: 9px;
  margin: 4px;
  border-radius: 50%;
  background: var(--c, #ef4444);
  box-shadow: 0 0 0 0 color-mix(in srgb, var(--c, #ef4444) 70%, transparent);
  animation: ap-pulse 1.8s infinite;
}
@keyframes ap-pulse {
  0% {
    box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.45);
  }
  70% {
    box-shadow: 0 0 0 7px rgba(239, 68, 68, 0);
  }
  100% {
    box-shadow: 0 0 0 0 rgba(239, 68, 68, 0);
  }
}
</style>
