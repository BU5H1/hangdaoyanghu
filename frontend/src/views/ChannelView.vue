<template>
  <div class="page-wrap channel-page">
    <div class="panel filter-panel">
      <el-form class="filter-form" :inline="true" size="default" @submit.prevent>
        <el-form-item label="单位">
          <el-select v-model="query.unitName" clearable filterable placeholder="全部" style="width: 200px">
            <el-option v-for="u in units" :key="u" :label="u" :value="u" />
          </el-select>
        </el-form-item>
        <el-form-item label="航道类型">
          <el-select v-model="query.channelType" clearable placeholder="全部" style="width: 130px">
            <el-option v-for="o in dictOptions('channel_type')" :key="o.value" :label="o.label" :value="o.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="航道等级">
          <el-select v-model="query.levelNow" clearable placeholder="全部" style="width: 130px">
            <el-option v-for="o in dictOptions('channel_level')" :key="o.value" :label="o.label" :value="o.value" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-input v-model="query.name_like" clearable placeholder="请输入航道名称" style="width: 200px" @keyup.enter="search" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :icon="Search" @click="search">查询</el-button>
          <el-button :icon="Refresh" @click="reset">重置</el-button>
        </el-form-item>
      </el-form>
      <div class="view-tools">
        <el-button :icon="Download" @click="exportCsv">导出</el-button>
        <el-button-group class="mode-group">
          <el-button :type="mode === 'table' ? 'primary' : 'default'" :icon="Grid" @click="mode = 'table'" />
          <el-button :type="mode === 'card' ? 'primary' : 'default'" :icon="Tickets" @click="mode = 'card'" />
        </el-button-group>
      </div>
    </div>

    <div v-if="mode === 'table'" class="panel table-panel">
      <el-table v-loading="loading" :data="rows" stripe height="calc(100vh - 375px)">
        <el-table-column type="index" label="序号" width="64" :index="(i) => (pageNum - 1) * pageSize + i + 1" />
        <el-table-column prop="name" label="航道名称" min-width="200" show-overflow-tooltip>
          <template #default="{ row }"><span class="name-cell">{{ row.name }}</span></template>
        </el-table-column>
        <el-table-column prop="levelNow" label="航道现状等级" width="130" />
        <el-table-column prop="levelPlan" label="航道规划等级" width="130" />
        <el-table-column label="航道总里程(km)" width="150" align="right">
          <template #default="{ row }"><span class="num">{{ fmt(row.totalMileage) }}</span></template>
        </el-table-column>
        <el-table-column label="航道面宽(m)" width="130" align="right">
          <template #default="{ row }"><span class="num">{{ fmt(row.surfaceWidth) }}</span></template>
        </el-table-column>
        <el-table-column label="航道底宽(m)" width="130" align="right">
          <template #default="{ row }"><span class="num">{{ fmt(row.bottomWidth) }}</span></template>
        </el-table-column>
        <el-table-column label="最低通航水位(m)" width="160" align="right">
          <template #default="{ row }"><span class="num">{{ fmt(row.minNavWaterLevel) }}</span></template>
        </el-table-column>
        <el-table-column label="操作" width="130">
          <template #default="{ row }">
            <el-button link type="primary" @click="openDetail(row)">详情</el-button>
            <el-button link type="primary" @click="openMap(row)">定位</el-button>
          </template>
        </el-table-column>
      </el-table>
      <div class="pager">
        <span class="total">共 {{ total }} 条</span>
        <el-select v-model="pageSize" style="width: 104px" @change="search">
          <el-option :value="10" label="10条/页" /><el-option :value="20" label="20条/页" />
          <el-option :value="50" label="50条/页" />
        </el-select>
        <el-pagination v-model:current-page="pageNum" background layout="prev, pager, next, jumper" :page-size="pageSize" :total="total" @current-change="load" />
      </div>
    </div>

    <div v-else class="panel card-panel">
      <div class="card-grid">
        <div v-for="row in rows" :key="row.id" class="channel-card">
          <div class="top"><span class="name">{{ row.name }}</span></div>
          <div class="code">{{ row.code }}</div>
          <div class="metric"><b>{{ fmt(row.totalMileage) }}</b><span>km 总里程</span></div>
          <div class="tags">
            <el-tag size="small" type="info">{{ row.levelNow }}</el-tag>
            <el-tag size="small" effect="plain">规划 {{ row.levelPlan }}</el-tag>
          </div>
          <div class="acts">
            <el-button link type="primary" @click="openDetail(row)">详情</el-button>
            <el-button link type="primary" @click="openMap(row)">定位</el-button>
          </div>
        </div>
      </div>
      <div class="pager">
        <span class="total">共 {{ total }} 条</span>
        <el-pagination v-model:current-page="pageNum" background layout="prev, pager, next" :page-size="pageSize" :total="total" @current-change="load" />
      </div>
    </div>

    <el-dialog v-model="detailVisible" title="详情" width="1120px" top="7vh" :close-on-click-modal="false">
      <div class="detail-body">
        <div class="detail-left">
          <div v-for="b in blocks" :key="b.title" class="info-block">
            <div class="block-title"><span class="slash">//</span>{{ b.title }}</div>
            <div class="kv-grid">
              <div v-for="f in b.fields" :key="f.prop" class="kv">
                <span class="k"><i v-if="f.req" class="req">*</i>{{ f.label }}：</span>
                <span class="v">{{ showField(f) }}</span>
              </div>
            </div>
          </div>
        </div>
        <div class="image-block">
          <div class="block-title"><span class="slash">//</span>图片</div>
          <div class="image-empty">
            <el-icon :size="34"><Picture /></el-icon>
            <p>暂无图片</p>
          </div>
        </div>
      </div>
      <template #footer><el-button @click="detailVisible = false">取消</el-button></template>
    </el-dialog>

    <el-dialog v-model="mapVisible" title="航道定位" width="980px" top="8vh">
      <div class="map-head"><b>{{ current?.name }}</b><span>航道编码 {{ current?.code }}</span></div>
      <svg viewBox="0 0 900 330" class="map-svg" preserveAspectRatio="none">
        <defs>
          <linearGradient id="chWater" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#dcecff" /><stop offset="100%" stop-color="#bcdcff" />
          </linearGradient>
        </defs>
        <rect x="0" y="0" width="900" height="330" fill="url(#chWater)" />
        <path d="M0 120 C 120 96, 220 132, 340 112 S 560 78, 700 104 S 840 132, 900 116 L900 200 C 800 216, 700 190, 590 208 S 360 238, 240 216 S 80 200, 0 224 Z" fill="#a9cdf6" opacity="0.55" />
        <path :d="routePath" fill="none" stroke="#7fb3ef" stroke-width="18" stroke-linecap="round" opacity="0.5" />
        <path :d="routePath" fill="none" stroke="#006fff" stroke-width="3" stroke-dasharray="9 7" />
        <g v-for="(m, i) in markers" :key="i">
          <circle :cx="m.x" :cy="m.y" r="9" fill="#fff" stroke="#006fff" stroke-width="3" />
          <circle :cx="m.x" :cy="m.y" r="3.4" fill="#006fff" />
          <text :x="m.x" :y="m.y - 16" text-anchor="middle" font-size="12" fill="#1845a0">{{ m.label }}</text>
        </g>
        <text x="24" y="30" font-size="13" fill="#4a7cb8">航道走向示意图</text>
        <text x="876" y="306" text-anchor="end" font-size="12" fill="#7d97bb">示意图，仅用于位置演示</text>
      </svg>
      <div class="map-meta">
        <span>航道起点：<b>{{ current?.startPoint || "—" }}</b></span>
        <span>航道终点：<b>{{ current?.endPoint || "—" }}</b></span>
        <span>总里程：<b>{{ fmt(current?.totalMileage) }} km</b></span>
        <span>所属城市：<b>{{ current?.throughCities || "—" }}</b></span>
      </div>
      <template #footer><el-button @click="mapVisible = false">关闭</el-button></template>
    </el-dialog>
  </div>
</template>


<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { Download, Grid, Picture, Refresh, Search, Tickets } from '@element-plus/icons-vue'
import { dicts } from '../config/modules'
import { crud } from '../api'

const mode = ref('table')
const rows = ref([])
const total = ref(0)
const pageNum = ref(1)
const pageSize = ref(20)
const loading = ref(false)
const units = ref([])
const query = reactive({ unitName: '', channelType: '', levelNow: '', name_like: '' })
const detailVisible = ref(false)
const mapVisible = ref(false)
const current = ref(null)

const blocks = [
  {
    title: '基本信息',
    fields: [
      { label: '航道名称', prop: 'name', req: true },
      { label: '航道编码', prop: 'code', req: true },
      { label: '航道现状等级', prop: 'levelNow', req: true },
      { label: '航道规划等级', prop: 'levelPlan', req: true }
    ]
  },
  {
    title: '权属信息',
    fields: [
      { label: '市级单位', prop: 'cityUnit', req: true },
      { label: '县级单位', prop: 'countyUnit', req: true }
    ]
  },
  {
    title: '建设信息',
    fields: [
      { label: '航道起点', prop: 'startPoint', req: true },
      { label: '航道终点', prop: 'endPoint', req: true },
      { label: '是否跨省', prop: 'crossProvince', dict: 'yes_no', req: true },
      { label: '航道总里程', prop: 'totalMileage', req: true },
      { label: '航道底宽', prop: 'bottomWidth', req: true },
      { label: '航道面宽', prop: 'surfaceWidth', req: true },
      { label: '最低通航水位', prop: 'minNavWaterLevel', req: true },
      { label: '最高通航水位', prop: 'maxNavWaterLevel', req: true }
    ]
  }
]

function dictOptions(type) {
  if (!type) return []
  return (dicts[type] || []).map(([value, label]) => ({ value: String(value), label }))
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
  if (f.dict === 'yes_no') return String(v) === 'Y' ? '是' : '否'
  return f.dict ? dictLabel(f.dict, v) : v
}

async function load() {
  loading.value = true
  try {
    const p = { pageNum: pageNum.value, pageSize: pageSize.value }
    if (query.unitName) p.unitName = query.unitName
    if (query.channelType) p.channelType = query.channelType
    if (query.levelNow) p.levelNow = query.levelNow
    if (query.name_like && query.name_like.trim()) p.name_like = query.name_like.trim()
    const d = await crud.page('base/channel', p)
    rows.value = d.records || []
    total.value = Number(d.total || 0)
  } catch (e) {
    rows.value = []
    total.value = 0
  } finally {
    loading.value = false
  }
}
function search() {
  pageNum.value = 1
  load()
}
function reset() {
  query.unitName = ''
  query.channelType = ''
  query.levelNow = ''
  query.name_like = ''
  search()
}
function openDetail(row) {
  current.value = row
  detailVisible.value = true
}
function openMap(row) {
  current.value = row
  mapVisible.value = true
}

const ROUTE = [[60, 250], [150, 232], [240, 206], [330, 182], [420, 170], [510, 188], [600, 180], [690, 150], [800, 118]]
const routePath = computed(() => ROUTE.map((p, i) => (i ? 'L' : 'M') + p[0] + ' ' + p[1]).join(' '))
function pointAt(f) {
  const t = Math.min(0.98, Math.max(0.02, f)) * (ROUTE.length - 1)
  const i = Math.min(ROUTE.length - 2, Math.floor(t))
  const k = t - i
  return {
    x: Math.round(ROUTE[i][0] + (ROUTE[i + 1][0] - ROUTE[i][0]) * k),
    y: Math.round(ROUTE[i][1] + (ROUTE[i + 1][1] - ROUTE[i][1]) * k)
  }
}
const markers = computed(() => {
  const a = pointAt(0.05)
  const b = pointAt(0.95)
  return [
    { ...a, label: '起点 ' + (current.value?.startPoint || '') },
    { ...b, label: '终点 ' + (current.value?.endPoint || '') }
  ]
})

function exportCsv() {
  if (!rows.value.length) return ElMessage.warning('当前没有可导出的数据')
  const head = ['航道名称', '航道编码', '航道现状等级', '航道规划等级', '航道总里程', '航道面宽', '航道底宽', '最低通航水位', '最高通航水位', '市级单位', '县级单位']
  const body = rows.value.map((r) => [r.name, r.code, r.levelNow, r.levelPlan, r.totalMileage, r.surfaceWidth, r.bottomWidth, r.minNavWaterLevel, r.maxNavWaterLevel, r.cityUnit, r.countyUnit])
  const csv = [head, ...body].map((line) => line.map((c) => '"' + (c === null || c === undefined ? '' : String(c)) + '"').join(',')).join('\n')
  const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = '航道信息.csv'
  a.click()
  URL.revokeObjectURL(a.href)
  ElMessage.success('导出成功')
}

async function loadUnits() {
  try {
    const list = await crud.list('base/channel')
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
</script>

<style scoped>
.filter-panel { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: nowrap; }
.filter-form { flex: 1; min-width: 0; }
.filter-panel :deep(.el-form-item) { margin-bottom: 0; margin-right: 14px; }
.view-tools { display: flex; align-items: center; gap: 10px; flex: 0 0 auto; margin-left: auto; }
.mode-group :deep(.el-button) { padding: 8px 10px; }
.table-panel { padding: 0; overflow: hidden; }
.table-panel :deep(.el-table) { --el-table-header-bg-color: #f7fafe; }
.table-panel :deep(.el-table th.el-table__cell) { background: #f7fafe; color: #4a5c78; font-weight: 600; }
.table-panel :deep(.el-table .cell) { line-height: 22px; }
.name-cell { color: #1f2d3d; }
.num { font-variant-numeric: tabular-nums; color: #33445c; }
.pager { display: flex; align-items: center; justify-content: flex-end; gap: 14px; padding: 12px 18px; border-top: 1px solid #eef3fa; }
.pager .total { color: #6b7a90; font-size: 13px; margin-right: auto; }
.card-panel { padding: 18px 20px 8px; }
.card-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 16px; margin-bottom: 14px; }
.channel-card { border: 1px solid #e6eef9; border-radius: 8px; background: #fff; padding: 14px 16px 12px; transition: box-shadow .2s, transform .2s; }
.channel-card:hover { box-shadow: 0 8px 20px rgba(0, 74, 173, .12); transform: translateY(-2px); }
.channel-card .top { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.channel-card .name { font-size: 15px; font-weight: 600; color: #1f2d3d; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.channel-card .code { color: #8a9ab3; font-size: 12px; margin: 4px 0 10px; }
.channel-card .metric { display: flex; align-items: baseline; gap: 6px; color: #1845a0; margin-bottom: 8px; }
.channel-card .metric b { font-size: 20px; font-variant-numeric: tabular-nums; }
.channel-card .metric span { color: #8a9ab3; font-size: 12px; }
.channel-card .tags { display: flex; gap: 6px; margin-bottom: 10px; }
.channel-card .acts { display: flex; justify-content: flex-end; gap: 4px; border-top: 1px dashed #eef3fa; padding-top: 8px; }
.detail-body { display: flex; gap: 18px; align-items: flex-start; }
.detail-left { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 14px; }
.info-block, .image-block { border: 1px solid #e6eef9; border-radius: 6px; background: #fbfdff; }
.block-title { display: flex; align-items: center; height: 38px; padding: 0 14px; font-size: 14px; font-weight: 600; color: #1845a0; border-bottom: 1px solid #e6eef9; }
.block-title .slash { color: #006fff; margin-right: 6px; letter-spacing: -2px; font-weight: 700; }
.kv-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 0 18px; padding: 6px 16px 12px; }
.kv { display: flex; align-items: baseline; gap: 6px; padding: 10px 0; border-bottom: 1px dashed #eaf1fb; font-size: 13px; }
.kv .k { color: #6b7a90; flex: 0 0 auto; }
.kv .k .req { color: #f56c6c; font-style: normal; margin-right: 2px; }
.kv .v { color: #1f2d3d; word-break: break-all; }
.image-block { width: 330px; flex: 0 0 330px; }
.image-empty { height: 335px; margin: 14px; border: 1px dashed #cfdcf0; border-radius: 6px; background: #f7fafe; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; color: #9aabc4; }
.image-empty p { margin: 0; font-size: 13px; }
.map-head { display: flex; align-items: baseline; gap: 10px; margin-bottom: 10px; }
.map-head b { color: #1845a0; font-size: 15px; }
.map-head span { color: #8a9ab3; font-size: 12px; }
.map-svg { width: 100%; height: 330px; display: block; border: 1px solid #e6eef9; border-radius: 6px; background: linear-gradient(180deg, #f5faff, #eaf4ff); }
.map-meta { display: flex; gap: 26px; flex-wrap: wrap; margin-top: 12px; color: #4a5c78; font-size: 13px; }
.map-meta b { color: #1f2d3d; font-weight: 600; }
</style>
