<template>
  <div class="map-wrap">
    <aside class="map-list panel">
      <div class="ml-filters">
        <el-input v-model="q.keyword" size="small" placeholder="站点名称或编号" clearable :prefix-icon="Search" />
        <div class="row2">
          <el-select v-model="q.area" size="small" placeholder="区域" clearable>
            <el-option v-for="a in areaOptions" :key="a" :label="a" :value="a" />
          </el-select>
          <el-select v-model="q.type" size="small" placeholder="站型" clearable>
            <el-option v-for="t in DICTS.stationType" :key="t.value" :label="t.label" :value="t.value" />
          </el-select>
        </div>
        <div class="row2">
          <el-select v-model="q.enableStatus" size="small" placeholder="启用状态" clearable>
            <el-option v-for="t in DICTS.enableStatus" :key="t.value" :label="t.label" :value="t.value" />
          </el-select>
          <el-select v-model="q.deviceStatus" size="small" placeholder="设备状态" clearable>
            <el-option label="全部" value="" />
            <el-option label="在线" value="online" />
            <el-option label="离线" value="offline" />
            <el-option label="未接入" value="notConnected" />
          </el-select>
        </div>
        <div class="row2 acts">
          <el-button size="small" type="primary" :icon="Search" @click="noop">查询</el-button>
          <el-button size="small" :icon="RefreshLeft" @click="reset">重置</el-button>
        </div>
      </div>
      <div class="ml-count">
        共 {{ filtered.length }} 个站点<span v-if="pendingCount" class="muted"> · {{ pendingCount }} 个待定位</span>
        <span class="sp" />
        <span class="muted">{{ SAMPLE_TAG }}</span>
      </div>
      <div class="ml-rows">
        <div
          v-for="s in filtered"
          :key="s.id"
          :data-id="s.id"
          class="ml-row"
          :class="{ on: s.id === selectedId, mute: s.enableStatus === 'disabled' }"
          @click="select(s.id)"
        >
          <div class="r1">
            <span class="nm" :title="s.name">{{ s.name }}</span>
            <el-tag v-if="s.pendingLocation" size="small" type="warning" effect="plain">待定位</el-tag>
            <el-tag v-else-if="s.enableStatus === 'disabled'" size="small" type="info" effect="plain">停用</el-tag>
            <span class="sp" />
            <span class="al" :class="alarmTone(s.id)" v-if="alarmTone(s.id)">!</span>
          </div>
          <div class="r2">
            <span class="mono">{{ s.id }}</span>
            <span class="muted">{{ dictLabel('stationType', s.type) }}</span>
          </div>
          <div class="r3">
            <span class="dot" :class="stationSummary(s).deviceTone" />
            <span :class="'t-' + stationSummary(s).deviceTone">{{ stationSummary(s).deviceText }}</span>
            <span class="sep">·</span>
            <span :class="'t-' + stationSummary(s).comm.tone">{{ stationSummary(s).comm.label }}</span>
            <span class="sep">·</span>
            <span :class="'t-' + stationSummary(s).quality.tone">{{ stationSummary(s).quality.label }}</span>
          </div>
        </div>
        <div v-if="!filtered.length" class="ml-empty">
          <p>未匹配到记录，请调整条件或重置</p>
          <el-button size="small" text type="primary" @click="reset">重置条件</el-button>
        </div>
      </div>
    </aside>

    <section class="map-mid">
      <div v-if="tileFailed" class="tile-fail">
        <span>底图加载失败，站点名录与详情仍可使用</span>
        <el-button size="small" text type="primary" @click="retryTile">重新加载底图</el-button>
      </div>
      <SurveyMap
        :key="mapKey"
        :markers="markers"
        :areas="mapAreas"
        height="calc(100vh - 288px)"
        :legend="legend"
        :zoom="10"
        :center="[19.85, 109.75]"
        :focus="focusTarget"
        @pick="onPick"
        @tilefail="tileFailed = true"
        @tileok="tileFailed = false"
      />
      <div class="map-foot">
        <span class="scope-note">仅显示已授权范围内的站点与资源；雷达覆盖区仅在几何已确认时绘制</span>
        <span class="sp" />
        <span v-for="l in typeLegend" :key="l.text" class="lg"><i :class="'sh ' + l.shape" :style="{ background: l.color, borderColor: l.color }" />{{ l.text }}</span>
        <span class="sp" />
        <span v-if="pendingCount" class="pend">地图未显示 {{ pendingCount }} 个站点：这些站点尚未登记有效坐标（待定位）</span>
      </div>
    </section>

    <aside class="map-detail panel">
      <template v-if="sel">
        <div class="dt-head">
          <div class="dn">{{ sel.name }}</div>
          <div class="dm">
            <span class="mono">{{ sel.id }}</span>
            <el-tag size="small" :type="tagType(dictTone('stationType', sel.type))" effect="plain">{{ dictLabel('stationType', sel.type) }}</el-tag>
            <el-tag size="small" :type="tagType(dictTone('enableStatus', sel.enableStatus))" effect="light">{{ dictLabel('enableStatus', sel.enableStatus) }}</el-tag>
          </div>
        </div>

        <div class="cards">
          <div class="cd" @click="openDetail('live')">
            <div class="cd-t">通信状态</div>
            <div class="cd-v" :class="'t-' + ds.comm.tone">{{ ds.comm.label }}</div>
            <div class="cd-s">{{ ds.comm.desc || '—' }}</div>
          </div>
          <div class="cd" @click="openDetail('dev')">
            <div class="cd-t">设备在线</div>
            <div class="cd-v" :class="'t-' + ds.deviceTone">
              {{ ds.deviceText }}
              <span v-if="ds.devices.length > 1" class="more">明细</span>
            </div>
            <div class="cd-s">{{ ds.onlineCount }}/{{ ds.devices.length }} 在线 · {{ ds.offlineCount }} 离线 · {{ ds.notConnectedCount }} 未接入</div>
          </div>
          <div class="cd">
            <div class="cd-t">数据质量</div>
            <div class="cd-v" :class="'t-' + ds.quality.tone">{{ ds.quality.label }}</div>
            <div class="cd-s">{{ dictDesc('quality', sel.qualitySummary) || '—' }}</div>
          </div>
        </div>

        <div class="obs">
          <div class="obs-t">最新观测</div>
          <template v-if="ds.observationKind === 'notConnected'">
            <p class="grey">暂无数据：该通道未接入</p>
            <p class="tiny">该站点设备尚未接入平台，接入后自动显示观测值。</p>
          </template>
          <template v-else-if="ds.observationKind === 'disabled'">
            <p class="grey">该站点已停用</p>
            <p class="tiny" v-if="ds.latest">最后有效值 {{ num(ds.latest.adoptedValue) }} {{ ds.latest.unit }}（采集 {{ fmtTime(ds.latest.at) }}）</p>
          </template>
          <template v-else-if="ds.observationKind === 'offline'">
            <p class="warn">设备离线，以下为最后有效值</p>
            <div class="ob-v"><b>{{ num(ds.latest.adoptedValue) }}</b><span class="u">{{ ds.latest.unit }}</span></div>
            <div class="ob-m">采集时间 {{ fmtTime(ds.latest.at) }} · 接收时间 {{ fmtTime(ds.latest.receivedAt) }}</div>
            <div class="ob-m">来源 {{ dictLabel('sourceType', ds.latest.sourceType) }}</div>
          </template>
          <template v-else-if="ds.latest">
            <div class="ob-v"><b>{{ num(ds.latest.adoptedValue) }}</b><span class="u">{{ ds.latest.unit }}</span></div>
            <div class="ob-m">{{ ds.latestChannel ? ds.latestChannel.element : '' }} · 采集 {{ fmtTime(ds.latest.at) }}</div>
            <div class="ob-m">接收 {{ fmtTime(ds.latest.receivedAt) }} · 来源 {{ dictLabel('sourceType', ds.latest.sourceType) }}</div>
            <div class="ob-m" v-if="ds.latest.quality === 'late'">
              <span class="warn">迟报 {{ fmtDur(NOW - ds.latest.receivedAt) }}</span>
            </div>
            <div class="ob-m" v-if="ds.latest.quality === 'abnormal'">
              <span class="bad">该时点观测值异常突变</span>
              <el-button link type="primary" size="small" @click="openDetail('live')">查看告警</el-button>
            </div>
          </template>
          <p v-else class="grey">该时段暂无观测记录，请调整时段</p>
        </div>

        <div class="geo">
          <template v-if="sel.pendingLocation">
            <span class="warn">待定位</span>
            <span class="tiny">该站点尚未登记有效坐标，无法地图定位。</span>
          </template>
          <template v-else>
            <span class="tiny">经度 {{ sel.longitude }} · 纬度 {{ sel.latitude }} · 基准 {{ sel.coordDatum }}</span>
          </template>
        </div>

        <div class="dt-acts">
          <el-button size="small" type="primary" plain @click="openDetail('base')">查看完整档案</el-button>
          <el-button size="small" @click="emit('goto', { tab: 'history', stationId: sel.id })">历史资料</el-button>
          <template v-if="sel.type === 'video'">
            <el-button size="small" @click="emit('video', sel.id)">实时视频</el-button>
            <el-button size="small" :disabled="!can('replay')" @click="emit('video', sel.id)">录像回放</el-button>
          </template>
          <el-button size="small" @click="emit('goto', { tab: 'alarms', stationId: sel.id })">
            查看告警<span v-if="ds.pendingAlarmCount">（{{ ds.pendingAlarmCount }}）</span>
          </el-button>
        </div>
      </template>
      <div v-else class="dt-empty">未选择站点</div>
    </aside>
  </div>
</template>

<script setup>
import { computed, reactive, ref, watch } from 'vue'
import { RefreshLeft, Search } from '@element-plus/icons-vue'
import SurveyMap from '../../components/SurveyMap.vue'
import {
  DICTS, NOW, SAMPLE_TAG, STATIONS, can, dictDesc, dictLabel, dictTone, fmtDur, fmtTime, num, stationById,
  stationAlarmTone, stationSummary, tagType, TONE
} from '../../mock/station-ops'

const props = defineProps({
  stationId: { type: String, default: '' },
  // 从名录/详情带来的「地图定位」指令：{ id, at }，变化即定位
  locate: { type: Object, default: null }
})
const emit = defineEmits(['goto', 'video', 'detail'])

const q = reactive({ keyword: '', area: '', type: '', enableStatus: '', deviceStatus: '' })
const selectedId = ref(props.stationId || 'ST-HK-001')
const focusTarget = ref(null)
const tileFailed = ref(false)
const mapKey = ref(0)

const TYPE_STYLE = {
  waterLevel: { shape: 'circle', color: '#006fff', text: '水位站' },
  current: { shape: 'diamond', color: '#7a4fd0', text: '流速站' },
  sediment: { shape: 'triangle', color: '#0f8f7f', text: '水文泥沙监测站' },
  weather: { shape: 'hollow', color: '#c2740b', text: '气象站' },
  radar: { shape: 'triangle', color: '#1f5fc0', text: '雷达站' },
  video: { shape: 'diamond', color: '#b0399a', text: '视频监控点' }
}
const typeLegend = computed(() => DICTS.stationType.map((t) => ({ text: t.label, shape: TYPE_STYLE[t.value].shape, color: TYPE_STYLE[t.value].color })))
const legend = computed(() => [
  { text: '异常告警站点（角标 !）', tone: 'bad' },
  { text: '数据质量迟报', tone: 'warn' },
  { text: '已确认雷达覆盖区', tone: 'info' }
])

const areaOptions = computed(() => Array.from(new Set(STATIONS.map((s) => s.area))))

const filtered = computed(() => {
  const kw = q.keyword.trim().toLowerCase()
  return STATIONS.filter((s) => {
    if (kw && !(s.name.toLowerCase().includes(kw) || s.id.toLowerCase().includes(kw))) return false
    if (q.area && s.area !== q.area) return false
    if (q.type && s.type !== q.type) return false
    if (q.enableStatus && s.enableStatus !== q.enableStatus) return false
    if (q.deviceStatus) {
      const sm = stationSummary(s)
      const matched = sm.devices.some((d) => d.onlineStatus === q.deviceStatus)
      if (!matched) return false
    }
    return true
  })
})
const pendingCount = computed(() => filtered.value.filter((s) => s.pendingLocation).length)

const sel = computed(() => stationById(selectedId.value) || null)
const ds = computed(() => (sel.value ? stationSummary(sel.value) : null))

function alarmTone(id) { return stationAlarmTone(id) }

const markers = computed(() => filtered.value.filter((s) => !s.pendingLocation && Number.isFinite(Number(s.latitude))).map((s) => {
  const st = TYPE_STYLE[s.type]
  const tone = stationAlarmTone(s.id)
  return {
    id: s.id,
    lat: Number(s.latitude),
    lng: Number(s.longitude),
    shape: st.shape,
    color: s.enableStatus === 'disabled' ? '#b8c4d6' : st.color,
    size: s.id === selectedId.value ? 20 : 15,
    selected: s.id === selectedId.value,
    label: s.name.length > 10 ? s.name.slice(0, 10) : s.name,
    tip: s.name + '（' + s.id + '）· ' + dictLabel('stationType', s.type),
    badge: tone ? '!' : '',
    badgeColor: tone === 'warn' ? TONE.warn : TONE.bad
  }
}))

const areasGeo = computed(() => filtered.value
  .filter((s) => s.type === 'radar' && s.coverageConfirmed && s.coverageGeometry)
  .map((s) => ({
    type: 'polygon',
    path: s.coverageGeometry,
    color: '#006fff',
    weight: 1.4,
    fillOpacity: 0.1,
    label: s.name + ' 已确认覆盖区'
  })))
const mapAreas = computed(() => areasGeo.value)

function reset() {
  q.keyword = ''
  q.area = ''
  q.type = ''
  q.enableStatus = ''
  q.deviceStatus = ''
}
function noop() {}
function focusStation(s) {
  if (!s || s.pendingLocation) return
  const lat = Number(s.latitude)
  const lng = Number(s.longitude)
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return
  focusTarget.value = { lat, lng, zoom: Math.max(12, 12), key: Date.now() }
}
// 列表选中 → 地图定位并打开右侧详情（详情由父级 select 触发，这里只做定位）
function select(id) {
  selectedId.value = id
  focusStation(stationById(id))
}
// 地图点位点击 → 同步选中列表行并滚动到可视区
function onPick(m) {
  if (!m || !m.id) return
  selectedId.value = m.id
  const list = document.querySelector('.ml-rows')
  const row = list && list.querySelector('[data-id="' + m.id + '"]')
  if (row && row.scrollIntoView) row.scrollIntoView({ block: 'nearest' })
}
function retryTile() { mapKey.value += 1; tileFailed.value = false }
function openDetail(tab) { emit('detail', { stationId: selectedId.value, tab }) }

watch(() => props.stationId, (v) => { if (v) selectedId.value = v })
watch(() => props.locate, (v) => { if (v && v.id) select(v.id) })
</script>

<style scoped>
.map-wrap { display: flex; gap: 10px; align-items: stretch; }
.panel { background: #fff; border: 1px solid #e6ecf5; border-radius: 8px; }
.map-list { width: 280px; flex: none; display: flex; flex-direction: column; overflow: hidden; }
.ml-filters { padding: 10px; display: flex; flex-direction: column; gap: 8px; border-bottom: 1px solid #eef1f6; }
.ml-filters .row2 { display: flex; gap: 8px; }
.ml-filters .row2 > * { flex: 1; min-width: 0; }
.ml-filters .acts { margin-top: 2px; }
.ml-count { display: flex; align-items: center; gap: 6px; padding: 7px 10px; font-size: 12px; color: #5a6b82; background: #fafbfd; border-bottom: 1px solid #eef1f6; }
.ml-rows { overflow-y: auto; height: calc(100vh - 470px); padding: 6px; }
.ml-row { padding: 8px; border-radius: 6px; border: 1px solid transparent; cursor: pointer; margin-bottom: 4px; }
.ml-row:hover { background: #f5f9ff; }
.ml-row.on { background: #eef5ff; border-color: #bcd6ff; }
.ml-row.mute .nm { color: #8a99ad; }
.r1 { display: flex; align-items: center; gap: 6px; }
.r1 .nm { font-size: 13px; color: #1f3550; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 168px; }
.r1 .al { color: #e04a4a; font-weight: 700; font-size: 12px; }
.r2 { display: flex; gap: 8px; margin-top: 3px; font-size: 12px; }
.r3 { display: flex; align-items: center; gap: 5px; margin-top: 4px; font-size: 12px; }
.ml-empty { padding: 26px 8px; text-align: center; color: #8a99ad; font-size: 13px; }
.map-mid { flex: 1; min-width: 0; position: relative; }
.tile-fail { position: absolute; top: 8px; left: 8px; right: 8px; z-index: 600; background: #fff7e6; border: 1px solid #f3d19e; color: #8a5a00; border-radius: 6px; padding: 5px 10px; display: flex; align-items: center; gap: 8px; font-size: 12px; }
.map-foot { display: flex; align-items: center; gap: 12px; padding: 6px 4px 0; font-size: 12px; color: #5a6b82; flex-wrap: wrap; }
.map-foot .scope-note { color: #8a99ad; }
.map-foot .sh { width: 9px; height: 9px; display: inline-block; border-radius: 50%; margin-right: 4px; }
.map-foot .sh.diamond { transform: rotate(45deg); border-radius: 1px; }
.map-foot .sh.triangle { clip-path: polygon(50% 0, 100% 100%, 0 100%); border-radius: 0; }
.map-foot .sh.hollow { background: #fff !important; border: 2px solid; border-radius: 50%; }
.map-foot .pend { color: #b57400; }
.map-detail { width: 340px; flex: none; padding: 12px; overflow-y: auto; height: calc(100vh - 270px); }
.dt-head .dn { font-size: 15px; color: #1f3550; font-weight: 600; }
.dt-head .dm { display: flex; align-items: center; gap: 6px; margin-top: 5px; flex-wrap: wrap; }
.cards { display: flex; flex-direction: column; gap: 8px; margin-top: 10px; }
.cd { border: 1px solid #eef1f6; border-radius: 7px; padding: 8px 10px; cursor: pointer; background: #fbfcfe; }
.cd-t { font-size: 12px; color: #7a8aa0; }
.cd-v { font-size: 14px; margin-top: 2px; font-weight: 600; }
.cd-v .more { font-size: 11px; font-weight: 400; color: #006fff; margin-left: 6px; }
.cd-s { font-size: 11px; color: #8a99ad; margin-top: 3px; }
.obs { margin-top: 10px; padding: 10px; border: 1px solid #e6ecf5; border-radius: 7px; }
.obs-t { font-size: 12px; color: #7a8aa0; }
.ob-v b { font-size: 24px; color: #1f3550; }
.ob-v .u { margin-left: 4px; color: #7a8aa0; }
.ob-m { font-size: 12px; color: #7a8aa0; margin-top: 2px; }
.geo { margin-top: 10px; font-size: 12px; display: flex; flex-direction: column; gap: 2px; }
.dt-acts { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 12px; }
.dt-acts :deep(.el-button) { margin-left: 0; }
.dt-empty { color: #8a99ad; font-size: 13px; padding: 30px 0; text-align: center; }
.sp { flex: 1; }
.mono { font-family: ui-monospace, Consolas, monospace; color: #5a6b82; font-size: 12px; }
.muted { color: #8a99ad; }
.tiny { font-size: 12px; color: #8a99ad; }
.grey { color: #8a99ad; font-size: 13px; margin: 6px 0 2px; }
.warn { color: #b57400; font-size: 12px; }
.bad { color: #c04343; font-size: 12px; }
.dot { width: 7px; height: 7px; border-radius: 50%; display: inline-block; }
.dot.ok { background: #019c6c; }
.dot.warn { background: #d9930b; }
.dot.bad { background: #e04a4a; }
.dot.mute { background: #b8c4d6; }
.t-ok { color: #019c6c; }
.t-warn { color: #b57400; }
.t-bad { color: #c04343; }
.t-mute { color: #8a99ad; }
.t-info { color: #006fff; }
.sep { color: #cfd8e6; }
</style>
