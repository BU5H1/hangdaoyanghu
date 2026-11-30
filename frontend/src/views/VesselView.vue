<template>
  <div class="page-wrap vessel-page">
    <div class="toolbar-title">
      <span class="bar" />
      <h3>船舶档案</h3>
      <span v-if="!loadError" class="sub">共 {{ total }} 条</span>
      <div class="head-right">
        <el-button type="primary" :icon="Plus" @click="openCreate">新增船舶</el-button>
      </div>
    </div>

    <div class="panel filter-panel">
      <el-form class="filter-form" :inline="true" size="default" @submit.prevent>
        <div class="filter-row">
          <el-form-item label="船舶">
            <el-input v-model="query.keyword" clearable placeholder="船名或编码" style="width: 190px" @keyup.enter="search" />
          </el-form-item>
          <el-form-item label="船舶种类">
            <el-select v-model="query.vesselType" clearable placeholder="全部" style="width: 150px">
              <el-option v-for="o in dictOptions('vessel_type')" :key="o.value" :label="o.label" :value="o.value" />
            </el-select>
          </el-form-item>
          <el-form-item label="管理单位">
            <el-select v-model="query.unitName" clearable filterable placeholder="全部" style="width: 210px">
              <el-option v-for="u in units" :key="u" :label="u" :value="u" />
            </el-select>
          </el-form-item>
          <el-form-item label="档案状态">
            <el-select v-model="query.archiveStatus" clearable placeholder="全部" style="width: 120px">
              <el-option label="有效" value="0" />
              <el-option label="已归档" value="1" />
            </el-select>
          </el-form-item>
        </div>
        <div class="filter-row">
          <el-form-item label="停靠基地">
            <el-select v-model="query.berthBase" clearable filterable placeholder="全部" style="width: 190px">
              <el-option v-for="b in allBases" :key="b" :label="b" :value="b" />
            </el-select>
          </el-form-item>
          <el-form-item label="证书状态">
            <el-select v-model="query.certStatus" clearable placeholder="全部" style="width: 130px">
              <el-option v-for="o in dictOptions('vessel_cert_status')" :key="o.value" :label="o.label" :value="o.value" />
            </el-select>
          </el-form-item>
          <el-form-item class="btn-item">
            <el-button type="primary" :icon="Search" @click="search">查询</el-button>
            <el-button :icon="Refresh" @click="reset">重置</el-button>
          </el-form-item>
        </div>
      </el-form>
      <div class="view-tools">
        <el-button-group class="mode-group">
          <el-button :type="mode === 'list' ? 'primary' : 'default'" :icon="Grid" @click="switchMode('list')">列表</el-button>
          <el-button :type="mode === 'map' ? 'primary' : 'default'" :icon="Location" @click="switchMode('map')">地图</el-button>
        </el-button-group>
      </div>
    </div>

    <div v-if="mode === 'list'" class="panel table-panel">
      <div v-if="loadError" class="state-block">
        <el-icon :size="30" color="#f56c6c"><WarningFilled /></el-icon>
        <p>加载失败，请重试</p>
        <el-button type="primary" :icon="Refresh" @click="load">重试</el-button>
      </div>
      <template v-else>
        <el-table v-loading="loading" :data="rows" stripe height="calc(100vh - 432px)">
          <el-table-column prop="vesselNo" label="船舶编码" width="118" show-overflow-tooltip />
          <el-table-column label="船名" min-width="150" show-overflow-tooltip>
            <template #default="{ row }">
              <el-button link type="primary" class="name-link" @click="openDetail(row)">{{ row.name }}</el-button>
            </template>
          </el-table-column>
          <el-table-column prop="vesselType" label="船型" width="118" show-overflow-tooltip />
          <el-table-column prop="unitName" label="管理单位" min-width="180" show-overflow-tooltip />
          <el-table-column prop="berthBase" label="停靠基地" min-width="160" show-overflow-tooltip>
            <template #default="{ row }">
              <span>{{ row.berthBase || '—' }}</span>
              <el-tooltip v-if="row.berthBase && !baseHasCoords(row.berthBase)" content="停靠基地暂无位置" placement="top">
                <el-icon class="no-pos"><WarningFilled /></el-icon>
              </el-tooltip>
            </template>
          </el-table-column>
          <el-table-column label="档案状态" width="96">
            <template #default="{ row }">
              <el-tag size="small" effect="plain" :type="row.status === '1' ? 'info' : 'success'">
                {{ row.status === '1' ? '已归档' : '有效' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="证书状态" width="100">
            <template #default="{ row }">
              <el-tag v-if="row.certStatus" size="small" effect="plain" :type="certTag(row.certStatus)">{{ row.certStatus }}</el-tag>
              <span v-else>—</span>
            </template>
          </el-table-column>
          <el-table-column label="最后更新" width="146">
            <template #default="{ row }"><span class="num">{{ lastUpdate(row) }}</span></template>
          </el-table-column>
          <el-table-column label="操作" width="196" fixed="right">
            <template #default="{ row }">
              <el-button link type="primary" @click="openDetail(row)">详情</el-button>
              <el-button link type="primary" @click="openEdit(row)">编辑</el-button>
              <el-dropdown trigger="click" class="more-drop" @command="(c) => onMore(c, row)">
                <el-button link type="primary">更多<el-icon class="el-icon--right"><ArrowDown /></el-icon></el-button>
                <template #dropdown>
                  <el-dropdown-menu>
                    <el-dropdown-item command="locate" :disabled="!row.berthBase">地图定位</el-dropdown-item>
                    <el-dropdown-item command="archive" :disabled="row.status === '1' || !canArchive">归档</el-dropdown-item>
                  </el-dropdown-menu>
                </template>
              </el-dropdown>
            </template>
          </el-table-column>
          <template #empty>
            <div class="empty-block">
              <p>当前条件下暂无船舶</p>
              <el-button link type="primary" @click="reset">重置筛选</el-button>
            </div>
          </template>
        </el-table>
        <div class="pager">
          <span class="total">共 {{ total }} 条</span>
          <el-select v-model="pageSize" style="width: 112px" @change="onPageSize">
            <el-option :value="10" label="10 条/页" />
            <el-option :value="20" label="20 条/页" />
            <el-option :value="50" label="50 条/页" />
          </el-select>
          <el-pagination
            v-model:current-page="pageNum"
            background
            layout="prev, pager, next, jumper"
            :page-size="pageSize"
            :total="total"
            @current-change="load"
          />
        </div>
      </template>
    </div>

    <div v-else class="panel map-panel">
      <div class="map-canvas-wrap">
        <div ref="mapEl" class="map-canvas"></div>
        <div class="map-legend">
          <span class="lg-pin" />
          <span>档案基地</span>
          <span class="lg-note">已登记且授权的停靠基地</span>
        </div>
      </div>
      <aside class="map-side">
        <div class="side-head">
          <div class="side-title">
            <b>{{ selectedBase || '停靠基地' }}</b>
            <span v-if="selectedBase">{{ baseLoading ? '加载中…' : '共 ' + baseVessels.length + ' 艘' }}</span>
            <span v-else>点击地图上的基地标记查看船舶</span>
          </div>
          <el-button v-if="selectedBase" link type="primary" @click="selectBase('')">清除</el-button>
        </div>
        <div v-if="selectedBase" v-loading="baseLoading" class="side-cards">
          <div v-for="v in baseVessels" :key="v.id" class="base-card">
            <div class="bc-top">
              <span class="bc-name">{{ v.name }}</span>
              <el-tag size="small" effect="plain" :type="v.status === '1' ? 'info' : 'success'">{{ v.status === '1' ? '已归档' : '有效' }}</el-tag>
            </div>
            <div class="bc-meta"><span>船型</span>{{ v.vesselType || '—' }}</div>
            <div class="bc-meta"><span>所属单位</span>{{ v.unitName || '—' }}</div>
            <div class="bc-meta"><span>停靠基地</span>{{ v.berthBase || '—' }}</div>
            <div class="bc-act">
              <el-button link type="primary" @click="openDetail(v)">查看档案</el-button>
            </div>
          </div>
          <div v-if="!baseLoading && !baseVessels.length" class="side-empty">该基地当前条件下暂无船舶</div>
        </div>
        <div v-else class="side-empty">
          <p>地图展示已登记且授权的档案基地 {{ mapBasesList.length }} 个。</p>
          <p v-if="noCoordBases.length">另有 {{ noCoordBases.length }} 个基地未登记坐标（{{ noCoordBases.join('、') }}），基地船舶仍可在列表中查看，定位入口会提示「停靠基地暂无位置」。</p>
        </div>
      </aside>
    </div>

    <el-dialog v-model="recordsVisible" title="维护记录" width="1000px" top="8vh">
      <div class="rec-head">
        <b>{{ current?.name }}</b>
        <span>{{ current?.vesselType }} · {{ current?.unitName }}</span>
      </div>
      <el-table v-loading="recLoading" :data="records" stripe max-height="380">
        <el-table-column type="index" label="序号" width="64" />
        <el-table-column prop="maintainDate" label="维护日期" width="120" />
        <el-table-column prop="recordName" label="记录名称" min-width="190" show-overflow-tooltip />
        <el-table-column prop="unitName" label="维护单位" min-width="220" show-overflow-tooltip />
        <el-table-column prop="content" label="维护内容" min-width="260" show-overflow-tooltip />
        <el-table-column label="经费(元)" width="110" align="right">
          <template #default="{ row }">{{ fmt(row.cost) }}</template>
        </el-table-column>
      </el-table>
      <div v-if="!recLoading && !records.length" class="rec-empty">暂无维护记录</div>
      <template #footer><el-button @click="recordsVisible = false">关闭</el-button></template>
    </el-dialog>

    <el-dialog v-model="locateVisible" title="地图定位" width="760px" top="8vh" @closed="disposeLocateMap">
      <div class="locate-head">
        <b>{{ locateBase?.name }}</b>
        <span v-if="locateBase">经度 {{ locateBase.lng }} · 纬度 {{ locateBase.lat }}</span>
      </div>
      <div ref="locateEl" class="locate-map"></div>
      <template #footer><el-button @click="locateVisible = false">关闭</el-button></template>
    </el-dialog>
  </div>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useRouter } from 'vue-router'
import {
  ArrowDown, Grid, Location, Picture, Plus, Refresh, Search, Tickets, VideoCamera, WarningFilled
} from '@element-plus/icons-vue'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { dicts } from '../config/modules'
import { crud } from '../api'
import { useUserStore } from '../stores/user'
import { VESSEL_BASES, baseHasCoords, getBase, mapBases } from '../mock/vessel-bases'

const router = useRouter()
const userStore = useUserStore()

const AMAP_STREET =
  'https://webrd0{s}.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=1&style=8&x={x}&y={y}&z={z}'

const mode = ref('list')
const rows = ref([])
const total = ref(0)
const pageNum = ref(1)
const pageSize = ref(10)
const loading = ref(false)
const loadError = ref(false)
const units = ref([])
const query = reactive({ keyword: '', vesselType: '', unitName: '', archiveStatus: '0', berthBase: '', certStatus: '' })

const recordsVisible = ref(false)
const recLoading = ref(false)
const records = ref([])
const current = ref(null)

const allBases = VESSEL_BASES.map((b) => b.name)
const mapBasesList = mapBases()
const noCoordBases = computed(() =>
  VESSEL_BASES.filter((b) => b.registered && b.authorized && (b.lng === null || b.lng === undefined)).map((b) => b.name)
)
const canArchive = computed(() => !userStore.roles.length || userStore.roles.indexOf('admin') >= 0)

const blocks = [
  {
    title: '基本信息',
    fields: [
      { label: '船舶唯一编码', prop: 'vesselNo', req: true },
      { label: '船名', prop: 'name', req: true },
      { label: '船舶种类', prop: 'vesselType', dict: 'vessel_type', req: true },
      { label: '作业状态', prop: 'workStatus', dict: 'vessel_work_status' },
      { label: '航行区域', prop: 'sailingArea', dict: 'vessel_area' },
      { label: '船质', prop: 'hullMaterial' },
      { label: '建造单位（出厂厂家）', prop: 'buildUnit' },
      { label: '建造年月', prop: 'factoryDate' },
      { label: '档案状态', prop: 'status', dict: 'vessel_archive_status' }
    ]
  },
  {
    title: '主尺度与性能',
    fields: [
      { label: '总长(m)', prop: 'length' },
      { label: '船宽(m)', prop: 'width' },
      { label: '型深(m)', prop: 'depth' },
      { label: '平均吃水(m)', prop: 'draft' },
      { label: '排水量(t)', prop: 'displacement' },
      { label: '总吨位(t)', prop: 'grossTonnage' },
      { label: '航速(kn)', prop: 'speed' },
      { label: '定员(人)', prop: 'crew' }
    ]
  },
  {
    title: '权属、运维与证书',
    fields: [
      { label: '管理单位', prop: 'unitName' },
      { label: '使用单位', prop: 'useUnit' },
      { label: '维护责任主体', prop: 'maintainUnit' },
      { label: '停靠基地', prop: 'berthBase' },
      { label: '证书编号', prop: 'certNo' },
      { label: '证书有效期', prop: 'certExpire' },
      { label: '证书状态', prop: 'certStatus', dict: 'vessel_cert_status' },
      { label: '维保周期', prop: 'maintenanceCycle', dict: 'vessel_cycle' },
      { label: '能耗等级', prop: 'energyLevel', dict: 'vessel_energy' },
      { label: '经度', prop: 'lng' },
      { label: '纬度', prop: 'lat' }
    ]
  },
  {
    title: '作业能力与技术参数',
    fields: [
      { label: '作业能力', prop: 'workCapacity' },
      { label: '主机型号', prop: 'engineModel' },
      { label: '主机台数', prop: 'engineCount' },
      { label: '主机功率(kW)', prop: 'enginePower' },
      { label: '主机转速(r/min)', prop: 'engineSpeed' },
      { label: '主机制造单位', prop: 'engineMaker' },
      { label: '轴带发电机功率(kW)', prop: 'shaftGeneratorPower' },
      { label: '轴带发电机台数', prop: 'shaftGeneratorCount' }
    ]
  }
]

/* 档案状态是 0/1，字典里没有对应项，这里单独给详情页用。 */
const archiveDict = [['0', '有效'], ['1', '已归档']]

function dictOptions(type) {
  if (!type) return []
  const src = type === 'vessel_archive_status' ? archiveDict : dicts[type] || []
  return src.map(([value, label]) => ({ value: String(value), label }))
}
function dictLabel(type, v) {
  if (v === null || v === undefined || v === '') return ''
  const hit = dictOptions(type).find((o) => o.value === String(v))
  return hit ? hit.label : v
}
function fmt(v) {
  if (v === null || v === undefined || v === '') return '—'
  const n = Number(v)
  if (Number.isNaN(n)) return v
  return String(Number(n.toFixed(2)))
}
function showField(f) {
  const v = current.value ? current.value[f.prop] : null
  if (v === null || v === undefined || v === '') return '—'
  return f.dict ? dictLabel(f.dict, v) : v
}
function certTag(v) {
  if (v === '有效') return 'success'
  if (v === '即将到期') return 'warning'
  return 'danger'
}
function lastUpdate(row) {
  const t = row.updateTime || row.createTime || ''
  return t ? String(t).slice(0, 16) : '—'
}

/** 单个输入框同时查船名与编码：编码形态（字母/数字）走 vesselNo_like，其余走 name_like。 */
function keywordParams() {
  const k = (query.keyword || '').trim()
  if (!k) return {}
  const codeLike = /^[A-Za-z0-9_-]+$/.test(k) && /\d/.test(k)
  return codeLike ? { vesselNo_like: k } : { name_like: k }
}
function filterParams() {
  const p = { ...keywordParams() }
  if (query.vesselType) p.vesselType = query.vesselType
  if (query.unitName) p.unitName = query.unitName
  if (query.certStatus) p.certStatus = query.certStatus
  if (query.berthBase) p.berthBase = query.berthBase
  if (query.archiveStatus !== '' && query.archiveStatus !== null) p.status = query.archiveStatus
  return p
}

async function load() {
  loading.value = true
  loadError.value = false
  try {
    const d = await crud.page('base/vessel', { pageNum: pageNum.value, pageSize: pageSize.value, ...filterParams() })
    rows.value = d.records || []
    total.value = Number(d.total || 0)
  } catch (e) {
    rows.value = []
    total.value = 0
    loadError.value = true
  } finally {
    loading.value = false
  }
}
function search() {
  pageNum.value = 1
  load()
  if (mode.value === 'map' && selectedBase.value) loadBaseVessels(selectedBase.value)
}
function reset() {
  query.keyword = ''
  query.vesselType = ''
  query.unitName = ''
  query.archiveStatus = '0'
  query.berthBase = ''
  query.certStatus = ''
  pageNum.value = 1
  load()
  if (mode.value === 'map') selectBase('')
}
function onPageSize() {
  pageNum.value = 1
  load()
}
function openDetail(row) {
  router.push('/biz_vessel/' + row.id)
}
function openRealtime() {
  router.push({ path: '/shp_realtime_status', query: { shipName: current.value?.name || '' } })
}
function openRecordsFromDetail() {
  if (current.value) openRecords(current.value)
}
async function openRecords(row) {
  current.value = row
  records.value = []
  recordsVisible.value = true
  recLoading.value = true
  try {
    const d = await crud.page('base/maintain-record', { pageNum: 1, pageSize: 50, objectType: '船舶', objectId: row.id })
    records.value = d.records || []
  } catch (e) {
    records.value = []
  } finally {
    recLoading.value = false
  }
}

function openCreate() {
  router.push('/biz_vessel/new')
}
function openEdit(row) {
  router.push('/biz_vessel/' + row.id + '/edit')
}

function onMore(cmd, row) {
  if (cmd === 'locate') openLocate(row)
  else if (cmd === 'archive') archiveRow(row)
}
function openLocate(row) {
  if (!row.berthBase) return ElMessage.warning('停靠基地暂无位置')
  const b = getBase(row.berthBase)
  if (!b || b.lng === null || b.lng === undefined || b.lat === null || b.lat === undefined) {
    return ElMessage.warning('停靠基地暂无位置')
  }
  locateBase.value = b
  locateVisible.value = true
  nextTick(() => initLocateMap(b))
}
function archiveRow(row) {
  if (row.status === '1') return
  if (!canArchive.value) return ElMessage.warning('当前角色无归档权限')
  router.push({ path: '/biz_vessel/' + row.id, query: { archive: '1' } })
}

/* ---------- 地图视图 ---------- */
const mapEl = ref(null)
const selectedBase = ref('')
const baseVessels = ref([])
const baseLoading = ref(false)
let archiveMap = null
let baseLayer = null
const markerEls = new Map()

function switchMode(m) {
  if (mode.value === m) return
  const leavingMap = mode.value === 'map'
  mode.value = m
  if (leavingMap) {
    disposeArchiveMap()
    return
  }
  if (m === 'map') {
    if (!selectedBase.value) {
      selectedBase.value = mapBasesList[0]?.name || ''
      if (selectedBase.value) loadBaseVessels(selectedBase.value)
    }
    nextTick(() => {
      initArchiveMap()
      archiveMap.invalidateSize()
    })
  }
}
function disposeArchiveMap() {
  if (archiveMap) {
    archiveMap.remove()
    archiveMap = null
    baseLayer = null
    markerEls.clear()
  }
}

async function loadBaseVessels(name) {
  baseLoading.value = true
  try {
    const p = { pageNum: 1, pageSize: 50, ...filterParams(), berthBase: name }
    const d = await crud.page('base/vessel', p)
    baseVessels.value = d.records || []
  } catch (e) {
    baseVessels.value = []
    ElMessage.error('加载失败，请重试')
  } finally {
    baseLoading.value = false
  }
}
function selectBase(name) {
  selectedBase.value = name || ''
  baseVessels.value = []
  renderMarkers()
  if (selectedBase.value) loadBaseVessels(selectedBase.value)
}

function markerHtml(active) {
  const size = active ? 18 : 14
  const color = active ? '#f56c6c' : '#006fff'
  const ring = active ? 'rgba(245,108,108,.24)' : 'rgba(0,111,255,.18)'
  return (
    '<span style="display:block;width:' + size + 'px;height:' + size + 'px;border-radius:50%;' +
    'background:' + color + ';border:2px solid #fff;box-shadow:0 0 0 3px ' + ring + '"></span>'
  )
}
function renderMarkers() {
  if (!archiveMap || !baseLayer) return
  baseLayer.clearLayers()
  markerEls.clear()
  mapBasesList.forEach((b) => {
    const el = L.marker([b.lat, b.lng], {
      icon: L.divIcon({ className: 'base-pin', html: markerHtml(selectedBase.value === b.name), iconSize: [18, 18], iconAnchor: [9, 9] }),
      zIndexOffset: selectedBase.value === b.name ? 800 : 0
    })
    el.bindTooltip(b.name, { direction: 'top', offset: [0, -10], className: 'base-tip' })
    el.on('click', () => selectBase(b.name))
    el.addTo(baseLayer)
    markerEls.set(b.name, el)
  })
}
function initArchiveMap() {
  if (archiveMap) {
    renderMarkers()
    return
  }
  archiveMap = L.map(mapEl.value, {
    center: [19.95, 110.1],
    zoom: 8,
    zoomControl: false,
    attributionControl: false,
    minZoom: 6,
    maxZoom: 15,
    maxBounds: [[17.6, 105.8], [22.4, 114.6]],
    maxBoundsViscosity: 0.8
  })
  L.control.zoom({ position: 'bottomright' }).addTo(archiveMap)
  L.tileLayer(AMAP_STREET, {
    minZoom: 6,
    maxZoom: 18,
    subdomains: '1234',
    updateWhenZooming: false,
    attribution: '&copy; 高德地图'
  }).addTo(archiveMap)
  baseLayer = L.layerGroup().addTo(archiveMap)
  renderMarkers()
  const pts = mapBasesList.map((b) => [b.lat, b.lng])
  if (pts.length) archiveMap.fitBounds(pts, { padding: [40, 40], maxZoom: 9 })
}

/* ---------- 地图定位弹窗 ---------- */
const locateEl = ref(null)
const locateVisible = ref(false)
const locateBase = ref(null)
let locateMap = null
function initLocateMap(b) {
  if (!locateEl.value) return
  if (!locateMap) {
    locateMap = L.map(locateEl.value, { center: [b.lat, b.lng], zoom: 12, zoomControl: true, attributionControl: false })
    L.tileLayer(AMAP_STREET, { subdomains: '1234', maxZoom: 18, attribution: '&copy; 高德地图' }).addTo(locateMap)
  }
  locateMap.setView([b.lat, b.lng], 12)
  L.marker([b.lat, b.lng]).addTo(locateMap)
  locateMap.invalidateSize()
}
function disposeLocateMap() {
  if (locateMap) {
    locateMap.remove()
    locateMap = null
  }
}

/* ---------- 其他 ---------- */
async function loadUnits() {
  try {
    const list = await crud.list('base/vessel')
    const set = []
    ;(list || []).forEach((c) => {
      if (c.unitName && set.indexOf(c.unitName) < 0) set.push(c.unitName)
    })
    units.value = set
  } catch (e) {
    units.value = []
  }
}

onMounted(() => {
  load()
  loadUnits()
})
onBeforeUnmount(() => {
  disposeArchiveMap()
  disposeLocateMap()
})
</script>

<style scoped>
.toolbar-title { display: flex; align-items: center; gap: 10px; }
.toolbar-title .bar { width: 3px; height: 16px; border-radius: 2px; background: #006fff; }
.toolbar-title h3 { margin: 0; font-size: 17px; color: #1845a0; }
.toolbar-title .sub { font-size: 13px; font-weight: 400; color: #8a9ab3; }
.toolbar-title .head-right { margin-left: auto; display: flex; align-items: center; gap: 10px; }
.toolbar-title + .panel { margin-top: 12px; }

.filter-panel { display: flex; align-items: flex-end; justify-content: space-between; gap: 16px; flex-wrap: nowrap; }
.filter-form { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 10px; }
.filter-row { display: flex; align-items: center; flex-wrap: nowrap; }
.filter-row :deep(.el-form-item) { flex: 0 0 auto; }
.filter-panel :deep(.el-form-item) { margin-bottom: 0; margin-right: 12px; }
.filter-panel :deep(.el-form-item__label) { white-space: nowrap; color: #4a5c78; }
.filter-panel :deep(.el-form-item__content) { flex-wrap: nowrap; }
.filter-panel :deep(.el-select), .filter-panel :deep(.el-input) { --el-input-height: 32px; }
.btn-item { margin-right: 0 !important; }
.btn-item :deep(.el-form-item__content) { gap: 8px; }
.btn-item :deep(.el-button) { padding: 8px 16px; font-weight: 400; }
.view-tools { display: flex; align-items: center; flex: 0 0 auto; padding-bottom: 0; }
.mode-group :deep(.el-button) { padding: 8px 14px; font-weight: 400; }

.table-panel { padding: 0; overflow: hidden; }
.table-panel :deep(.el-table th.el-table__cell) { background: #f7fafe; color: #4a5c78; font-weight: 600; }
.table-panel :deep(.el-table .cell) { line-height: 22px; }
.name-link { padding: 0; font-weight: 500; }
.more-drop { display: inline-block; margin-left: 12px; }
.num { font-variant-numeric: tabular-nums; color: #33445c; }
.no-pos { color: #e6a23c; margin-left: 4px; vertical-align: -2px; }
.pager { display: flex; align-items: center; justify-content: flex-end; gap: 14px; padding: 12px 18px; border-top: 1px solid #eef3fa; }
.pager .total { color: #6b7a90; font-size: 13px; margin-right: auto; }
.empty-block { display: flex; flex-direction: column; align-items: center; gap: 6px; padding: 42px 0; color: #8a9ab3; font-size: 13px; }
.empty-block p { margin: 0; }
.state-block { display: flex; flex-direction: column; align-items: center; gap: 10px; padding: 70px 0 80px; }
.state-block p { margin: 0; color: #6b7a90; font-size: 14px; }

.map-panel { display: flex; padding: 0; overflow: hidden; height: calc(100vh - 320px); min-height: 460px; }
.map-canvas-wrap { position: relative; flex: 1; min-width: 0; }
.map-canvas { position: absolute; inset: 0; }
.map-legend {
  position: absolute; right: 62px; bottom: 16px; z-index: 500;
  display: flex; align-items: center; gap: 8px; padding: 7px 11px;
  background: rgba(255, 255, 255, .95); border: 1px solid #e2ecf9; border-radius: 6px;
  box-shadow: 0 2px 8px rgba(16, 68, 145, .12); font-size: 12px; color: #33445c;
}
.map-legend .lg-pin { width: 12px; height: 12px; border-radius: 50%; background: #006fff; border: 2px solid #fff; box-shadow: 0 0 0 3px rgba(0, 111, 255, .18); }
.map-legend .lg-note { color: #9aabc4; border-left: 1px solid #e6eef9; padding-left: 8px; }
.map-side { width: 342px; flex: 0 0 342px; border-left: 1px solid #eef3fa; display: flex; flex-direction: column; min-height: 0; }
.side-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 8px; padding: 13px 16px; border-bottom: 1px solid #eef3fa; }
.side-title { display: flex; flex-direction: column; gap: 3px; min-width: 0; }
.side-title b { font-size: 14px; color: #1845a0; }
.side-title span { font-size: 12px; color: #8a9ab3; }
.side-cards { flex: 1; overflow-y: auto; padding: 12px 14px; display: flex; flex-direction: column; gap: 10px; }
.base-card { border: 1px solid #e6eef9; border-radius: 8px; padding: 11px 13px 9px; background: #fff; }
.base-card .bc-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 6px; }
.base-card .bc-name { font-size: 14px; font-weight: 600; color: #1f2d3d; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.bc-meta { display: flex; gap: 8px; font-size: 12px; line-height: 21px; color: #33445c; }
.bc-meta span { flex: 0 0 56px; color: #8a9ab3; }
.bc-act { border-top: 1px dashed #eef3fa; margin-top: 6px; padding-top: 5px; text-align: right; }
.side-empty { padding: 18px 16px; color: #8a9ab3; font-size: 12px; line-height: 20px; }
.side-empty p { margin: 0 0 6px; }

.detail-body { display: flex; gap: 18px; align-items: flex-start; }
.detail-left { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 14px; }
.info-block, .image-block { border: 1px solid #e6eef9; border-radius: 6px; background: #fbfdff; }
.block-title { display: flex; align-items: center; height: 38px; padding: 0 14px; font-size: 14px; font-weight: 600; color: #1845a0; border-bottom: 1px solid #e6eef9; }
.block-title .slash { color: #006fff; margin-right: 6px; letter-spacing: -2px; font-weight: 700; }
.kv-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 0 18px; padding: 6px 16px 12px; }
.kv { display: flex; align-items: baseline; gap: 6px; padding: 7px 0; border-bottom: 1px dashed #eaf1fb; font-size: 13px; }
.kv .k { color: #6b7a90; flex: 0 0 auto; }
.kv .k .req { color: #f56c6c; font-style: normal; margin-right: 2px; }
.kv .v { color: #1f2d3d; word-break: break-all; }
.image-block { width: 330px; flex: 0 0 330px; }
.image-empty { height: 335px; margin: 14px; border: 1px dashed #cfdcf0; border-radius: 6px; background: #f7fafe; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; color: #9aabc4; }
.image-empty p { margin: 0; font-size: 13px; }
.rec-head { display: flex; align-items: baseline; gap: 10px; margin-bottom: 10px; }
.rec-head b { color: #1845a0; font-size: 15px; }
.rec-head span { color: #8a9ab3; font-size: 12px; }
.rec-empty { padding: 18px 4px 4px; color: #9aabc4; font-size: 13px; text-align: center; }
.locate-head { display: flex; align-items: baseline; gap: 10px; margin-bottom: 10px; }
.locate-head b { color: #1845a0; font-size: 15px; }
.locate-head span { color: #8a9ab3; font-size: 12px; }
.locate-map { height: 380px; border: 1px solid #e6eef9; border-radius: 6px; overflow: hidden; }

:deep(.base-tip) { background: rgba(24, 69, 160, .92); border: 0; color: #fff; font-size: 12px; padding: 3px 8px; }
:deep(.base-tip::before) { border-top-color: rgba(24, 69, 160, .92) !important; }
</style>

<style>
/* el-dialog 内容 teleport 到 body，scoped 选择器命中不到，这里用全局类名限流。 */
.vessel-detail .el-dialog__body { max-height: calc(100vh - 250px); overflow-y: auto; }
</style>
