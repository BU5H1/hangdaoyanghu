<template>
  <div class="page-wrap regulation-page">
    <div class="panel filter-panel">
      <el-form class="filter-form" :inline="true" size="default" @submit.prevent>
        <el-form-item label="单位">
          <el-select v-model="query.unitName" clearable filterable placeholder="全部" style="width: 178px">
            <el-option v-for="u in units" :key="u" :label="u" :value="u" />
          </el-select>
        </el-form-item>
        <el-form-item label="整治建筑物类型">
          <el-select v-model="query.buildType" clearable placeholder="全部" style="width: 126px">
            <el-option v-for="o in dictOptions('regulation_type')" :key="o.value" :label="o.label" :value="o.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="航道类型">
          <el-select v-model="query.channelType" clearable placeholder="全部" style="width: 118px">
            <el-option v-for="o in dictOptions('channel_type')" :key="o.value" :label="o.label" :value="o.value" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-input v-model="query.name_like" clearable placeholder="请输入整治建筑物名称" style="width: 200px" @keyup.enter="search" />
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
        <el-table-column prop="buildType" label="整治建筑物类型" width="150" />
        <el-table-column prop="name" label="整治建筑物名称" min-width="150" show-overflow-tooltip>
          <template #default="{ row }"><span class="name-cell">{{ row.name }}</span></template>
        </el-table-column>
        <el-table-column prop="channelName" label="所属航道名称" min-width="200" show-overflow-tooltip />
        <el-table-column prop="techLevel" label="航段现状技术等级" width="140" />
        <el-table-column prop="sectionName" label="所属航段名称" min-width="330" show-overflow-tooltip />
        <el-table-column label="岸别" width="90">
          <template #default="{ row }">{{ row.bank || '—' }}</template>
        </el-table-column>
        <el-table-column label="岸线长度" width="110" align="right">
          <template #default="{ row }"><span class="num">{{ fmt(row.shorelineLength) }}</span></template>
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
      <div v-loading="loading" class="card-grid">
        <div v-for="row in rows" :key="row.id" class="reg-card">
          <div class="top">
            <span class="name">{{ row.name }}</span>
            <el-tag size="small" effect="plain">{{ row.buildType || '—' }}</el-tag>
          </div>
          <div class="metric"><b>{{ fmt(row.shorelineLength) }}</b><span>m 岸线长度</span></div>
          <div class="meta"><span>所属航道</span>{{ row.channelName || '—' }}</div>
          <div class="meta"><span>技术等级</span>{{ row.techLevel || '—' }}</div>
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

    <el-dialog v-model="detailVisible" title="详情" width="1080px" top="8vh" :close-on-click-modal="false">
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
          <img v-if="current && current.imageUrl" class="image-real" :src="current.imageUrl" alt="" />
          <div v-else class="image-empty">
            <el-icon :size="34"><Picture /></el-icon>
            <p>暂无图片</p>
          </div>
        </div>
      </div>
      <template #footer><el-button @click="detailVisible = false">取消</el-button></template>
    </el-dialog>

    <el-dialog v-model="mapVisible" title="整治建筑物定位" width="980px" top="9vh">
      <div class="map-head">
        <b>{{ current?.name }}</b>
        <span>{{ current?.channelName }} · {{ current?.sectionName }}</span>
      </div>
      <svg class="map-svg" viewBox="0 0 900 320" preserveAspectRatio="xMidYMid meet">
        <defs>
          <linearGradient id="riverBg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#eaf4ff" /><stop offset="100%" stop-color="#dcebff" />
          </linearGradient>
        </defs>
        <rect x="0" y="0" width="900" height="320" fill="url(#riverBg)" />
        <path d="M40 210 C 160 170, 260 250, 380 215 S 600 150, 720 185 S 820 205, 862 175"
              fill="none" stroke="#8fc1ff" stroke-width="34" stroke-linecap="round" opacity=".55" />
        <path d="M40 210 C 160 170, 260 250, 380 215 S 600 150, 720 185 S 820 205, 862 175"
              fill="none" stroke="#2f7bf6" stroke-width="3" stroke-dasharray="9 7" />
        <text x="56" y="252" class="map-label">{{ current?.channelName }}</text>
        <circle cx="470" cy="200" r="22" fill="#006fff" opacity=".16" />
        <circle cx="470" cy="200" r="10" fill="#fff" stroke="#006fff" stroke-width="4" />
        <text x="492" y="196" class="map-point">{{ current?.name }}</text>
      </svg>
      <div class="map-meta">
        <span>所属航道：{{ current?.channelName || '—' }}</span>
        <span>所属航段：{{ current?.sectionName || '—' }}</span>
        <span>岸线长度：{{ fmt(current?.shorelineLength) }} m</span>
      </div>
      <template #footer><el-button @click="mapVisible = false">关闭</el-button></template>
    </el-dialog>
  </div>
</template>

<script setup>
import { onMounted, reactive, ref } from 'vue'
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
const query = reactive({ unitName: '', buildType: '', channelType: '', name_like: '' })
const detailVisible = ref(false)
const mapVisible = ref(false)
const current = ref(null)

const blocks = [
  {
    title: '基本信息',
    fields: [
      { label: '整治建筑物名称', prop: 'name', req: true },
      { label: '整治建筑物类型', prop: 'buildType', dict: 'regulation_type', req: true },
      { label: '标志岸别', prop: 'bank', dict: 'bank_side' },
      { label: '技术状况分类', prop: 'techCategory' }
    ]
  },
  {
    title: '权属信息',
    fields: [
      { label: '管理单位', prop: 'unitName' },
      { label: '所在行政区划', prop: 'district' },
      { label: '所属航道名称', prop: 'channelName', req: true },
      { label: '所属航段名称', prop: 'sectionName', req: true }
    ]
  },
  {
    title: '建设信息',
    fields: [
      { label: '建成时间', prop: 'buildDate' },
      { label: '状态', prop: 'status', dict: 'common_status' },
      { label: '设计顶标高', prop: 'designTopElevation' },
      { label: '设计底标高', prop: 'designBottomElevation' },
      { label: '建筑结构性质', prop: 'structureNature' },
      { label: '建筑结构形式', prop: 'structureForm' }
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
  return f.dict ? dictLabel(f.dict, v) : v
}

async function load() {
  loading.value = true
  try {
    const p = { pageNum: pageNum.value, pageSize: pageSize.value }
    if (query.unitName) p.unitName = query.unitName
    if (query.buildType) p.buildType = query.buildType
    if (query.channelType) p.channelType = query.channelType
    if (query.name_like && query.name_like.trim()) p.name_like = query.name_like.trim()
    const d = await crud.page('base/regulation', p)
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
  query.buildType = ''
  query.channelType = ''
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

function exportCsv() {
  if (!rows.value.length) return ElMessage.warning('当前没有可导出的数据')
  const head = ['整治建筑物类型', '整治建筑物名称', '所属航道名称', '航段现状技术等级', '所属航段名称', '岸别', '岸线长度(m)', '管理单位', '所在行政区划']
  const body = rows.value.map((r) => [r.buildType, r.name, r.channelName, r.techLevel, r.sectionName, r.bank, r.shorelineLength, r.unitName, r.district])
  const csv = [head, ...body].map((line) => line.map((c) => '"' + (c === null || c === undefined ? '' : String(c)) + '"').join(',')).join('\n')
  const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = '整治建筑物.csv'
  a.click()
  URL.revokeObjectURL(a.href)
  ElMessage.success('导出成功')
}

async function loadUnits() {
  try {
    const list = await crud.list('base/regulation')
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
.filter-panel :deep(.el-form-item) { margin-bottom: 0; margin-right: 12px; }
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
.card-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 16px; margin-bottom: 14px; min-height: 120px; }
.reg-card { border: 1px solid #e6eef9; border-radius: 8px; background: #fff; padding: 14px 16px 12px; transition: box-shadow .2s, transform .2s; }
.reg-card:hover { box-shadow: 0 8px 20px rgba(0, 74, 173, .12); transform: translateY(-2px); }
.reg-card .top { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.reg-card .name { font-size: 15px; font-weight: 600; color: #1f2d3d; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.reg-card .metric { display: flex; align-items: baseline; gap: 6px; color: #1845a0; margin: 10px 0 8px; }
.reg-card .metric b { font-size: 20px; font-variant-numeric: tabular-nums; }
.reg-card .metric span { color: #8a9ab3; font-size: 12px; }
.reg-card .meta { display: flex; gap: 8px; color: #33445c; font-size: 12px; line-height: 22px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.reg-card .meta span { color: #8a9ab3; flex: 0 0 56px; }
.reg-card .acts { display: flex; justify-content: flex-end; gap: 4px; border-top: 1px dashed #eef3fa; padding-top: 8px; margin-top: 8px; }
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
.image-real { display: block; width: 100%; margin: 14px 0; border-radius: 6px; }
.map-head { display: flex; align-items: baseline; gap: 10px; margin-bottom: 10px; }
.map-head b { color: #1845a0; font-size: 15px; }
.map-head span { color: #8a9ab3; font-size: 12px; }
.map-svg { width: 100%; height: auto; border-radius: 6px; display: block; }
.map-label { font-size: 12px; fill: #4a6a96; }
.map-point { font-size: 13px; font-weight: 600; fill: #0b3a78; }
.map-meta { display: flex; gap: 26px; color: #4a5c78; font-size: 13px; padding: 12px 2px 2px; flex-wrap: wrap; }
</style>
