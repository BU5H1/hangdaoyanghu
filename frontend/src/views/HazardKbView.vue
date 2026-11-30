<template>
  <div class="page-wrap hk-page" v-loading="loading">
    <div class="hk-toolbar">
      <span class="bar" />
      <h3>安全隐患知识库</h3>
      <span class="sub">共 {{ rows.length }} 条 · 当前 {{ applied.status || '全部状态' }}版本 · 分类：{{ applied.category }}</span>
      <div class="head-right">
        <el-button :icon="DocumentChecked" @click="openPicker">检查端取用</el-button>
        <el-button v-if="perms.create" type="primary" :icon="Plus" @click="goCreate">新增条目</el-button>
      </div>
    </div>

    <div class="hk-body">
      <!-- 左：隐患分类树（224px） -->
      <aside class="hk-tree panel">
        <div class="tree-title">隐患分类</div>
        <div
          class="tree-item root"
          :class="{ active: applied.category === '全部分类' }"
          @click="pickCategory('全部分类')"
        >
          <el-icon><Files /></el-icon>
          <span class="label">全部分类</span>
          <span class="count">{{ counts['全部分类'] || 0 }}</span>
        </div>
        <div
          v-for="c in CATEGORIES"
          :key="c"
          class="tree-item"
          :class="{ active: applied.category === c }"
          @click="pickCategory(c)"
        >
          <span class="dot" :class="'dot-' + CATEGORIES.indexOf(c)" />
          <span class="label">{{ c }}</span>
          <span class="count">{{ counts[c] || 0 }}</span>
        </div>
        <div class="tree-foot">
          分类树按条目登记时的「隐患分类」自动汇总；新增条目后计数即时更新。
        </div>
      </aside>

      <!-- 右：筛选 + 列表 -->
      <section class="hk-main">
        <div class="panel filter-panel">
          <el-form :inline="true" class="f-form" @submit.prevent>
            <el-form-item label="关键词">
              <el-input
                v-model="draft.keyword"
                clearable
                placeholder="编号 / 名称"
                style="width: 152px"
                @keyup.enter="search"
              />
            </el-form-item>
            <el-form-item label="适用船型">
              <el-select v-model="draft.shipType" clearable filterable placeholder="全部" style="width: 120px">
                <el-option v-for="s in SHIP_TYPES" :key="s" :label="s" :value="s" />
              </el-select>
            </el-form-item>
            <el-form-item label="设备类别">
              <el-select v-model="draft.deviceCategory" clearable placeholder="全部" style="width: 112px">
                <el-option v-for="d in DEVICE_CATEGORIES" :key="d" :label="d" :value="d" />
              </el-select>
            </el-form-item>
            <el-form-item label="风险等级">
              <el-select v-model="draft.riskLevel" clearable placeholder="全部" style="width: 96px">
                <el-option v-for="r in RISK_LEVELS" :key="r" :label="r" :value="r" />
              </el-select>
            </el-form-item>
            <el-form-item label="状态">
              <el-select v-model="draft.status" clearable placeholder="全部" style="width: 102px">
                <el-option v-for="s in AUDIT_STATUS" :key="s" :label="s" :value="s" />
              </el-select>
            </el-form-item>
          </el-form>
          <div class="f-actions">
            <el-button type="primary" :icon="Search" @click="search">查询</el-button>
            <el-button :icon="Refresh" @click="reset">重置</el-button>
          </div>
        </div>

        <div class="panel list-panel">
          <div class="list-meta">
            <span>筛选结果 <b>{{ filtered.length }}</b> 条</span>
            <span class="sep">|</span>
            <span class="muted">{{ metaText }}</span>
            <div class="meta-right">
              <el-radio-group v-model="pageSize" size="small" @change="pageNum = 1">
                <el-radio-button :value="10">10 条/页</el-radio-button>
                <el-radio-button :value="20">20 条/页</el-radio-button>
              </el-radio-group>
            </div>
          </div>

          <el-table
            v-if="pageRows.length"
            :data="pageRows"
            stripe
            size="small"
            :max-height="tableHeight"
            row-key="id"
          >
            <el-table-column prop="hazardCode" label="编号" width="140">
              <template #default="{ row }">
                <el-button link type="primary" class="code-link" @click="goDetail(row)">{{ row.hazardCode }}</el-button>
                <span v-if="row.sample" class="sample-tag">示例数据</span>
              </template>
            </el-table-column>
            <el-table-column prop="hazardName" label="名称" min-width="176" show-overflow-tooltip>
              <template #default="{ row }">
                <span class="name-cell" @click="goDetail(row)">{{ row.hazardName }}</span>
                <el-tag v-if="row.local" size="small" type="warning" effect="plain" class="local-tag">新增</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="hazardCategory" label="分类" width="90" />
            <el-table-column label="适用对象" min-width="176" show-overflow-tooltip>
              <template #default="{ row }">{{ targetText(row) }}</template>
            </el-table-column>
            <el-table-column label="风险等级" width="80" align="center">
              <template #default="{ row }">
                <el-tag size="small" :type="riskType(row.riskLevel)" effect="plain">{{ row.riskLevel }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="version" label="版本" width="68" align="center" />
            <el-table-column label="状态" width="82" align="center">
              <template #default="{ row }">
                <el-tag size="small" :type="statusType(row.status)" effect="plain">{{ row.status }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column label="生效时间" width="150">
              <template #default="{ row }">
                <div class="period-cell">
                  <span class="period">{{ row.effectiveFrom || '—' }}</span>
                  <span class="period-end">{{ row.effectiveTo ? '至 ' + row.effectiveTo : '长期有效' }}</span>
                </div>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="104" fixed="right">
              <template #default="{ row }">
                <el-button link type="primary" @click="goDetail(row)">查看</el-button>
                <el-button v-if="canEdit(row)" link type="primary" @click="goEdit(row)">修订</el-button>
              </template>
            </el-table-column>
          </el-table>

          <div v-else class="empty-block">
            <el-icon class="empty-icon"><DocumentDelete /></el-icon>
            <p class="t">暂无适用条目</p>
            <p class="d">
              当前条件（{{ applied.category }} / {{ applied.status || '全部状态' }} / {{ conditionText }}）下没有匹配条目。<br />
              可清空筛选条件重新查找；也可返回检查记录，按现场情况独立登记隐患。
            </p>
            <div class="empty-actions">
              <el-button size="small" @click="clearAll">清空条件</el-button>
              <el-button size="small" @click="backToCheck">返回检查</el-button>
              <el-button v-if="perms.create" size="small" type="primary" @click="goCreate">登记新条目</el-button>
            </div>
          </div>

          <el-pagination
            v-if="filtered.length > pageSize"
            v-model:current-page="pageNum"
            v-model:page-size="pageSize"
            :total="filtered.length"
            :page-sizes="[10, 20, 50]"
            layout="total, sizes, prev, pager, next"
            background
            small
          />
        </div>
      </section>
    </div>

    <HazardKbPicker v-model="pickerOpen" :context="pickerContext" @picked="onPicked" />

    <el-dialog v-model="fillDialog" title="已回填检查项" width="560px">
      <div class="fill-preview">
        <div class="fp-row"><span class="k">条目</span><span class="v">{{ fillData.hazardCode }} {{ fillData.hazardName }}</span></div>
        <div class="fp-row"><span class="k">建议等级</span><span class="v"><el-tag size="small" :type="riskType(fillData.riskLevel)" effect="plain">{{ fillData.riskLevel }}</el-tag></span></div>
        <div class="fp-row"><span class="k">引用版本</span><span class="v">{{ fillData.version }}</span></div>
        <div class="fp-row"><span class="k">判定依据</span><span class="v">{{ fillData.judgeCriteria || '—' }}</span></div>
        <div class="fp-row"><span class="k">整改要求</span><span class="v">{{ fillData.rectifyRequirement || '—' }}</span></div>
      </div>
      <p class="fp-note">
        检查记录页接入后，以上字段直接写入检查项并保存版本快照；本页为取用流程演示，不改动后端检查记录。
      </p>
      <template #footer>
        <el-button type="primary" @click="fillDialog = false">知道了</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import {
  DocumentChecked, DocumentDelete, Files, Plus, Refresh, Search
} from '@element-plus/icons-vue'
import {
  ALL_SHIPS, AUDIT_STATUS, CATEGORIES, DEVICE_CATEGORIES, RISK_LEVELS, SHIP_TYPES,
  allRows, categoryCounts, ensureLoaded, permissions, riskType, statusType, usedCount
} from '../mock/hazard-kb'
import HazardKbPicker from '../components/HazardKbPicker.vue'

const router = useRouter()
const perms = permissions()
const loading = ref(true)
const rows = ref([])
const counts = reactive({})
const pageNum = ref(1)
const pageSize = ref(10)
const pickerOpen = ref(false)
const fillDialog = ref(false)
const fillData = ref({})

const pickerContext = reactive({ shipType: '', deviceCategory: '', at: '' })

const draft = reactive({ keyword: '', shipType: '', deviceCategory: '', riskLevel: '', status: '有效' })
const applied = reactive({ category: '全部分类', keyword: '', shipType: '', deviceCategory: '', riskLevel: '', status: '有效' })

const tableHeight = 'calc(100vh - 372px)'

const filtered = computed(() => {
  const kw = String(applied.keyword || '').trim().toLowerCase()
  return rows.value.filter((r) => {
    if (applied.category !== '全部分类' && r.hazardCategory !== applied.category) return false
    if (applied.status && r.status !== applied.status) return false
    if (applied.riskLevel && r.riskLevel !== applied.riskLevel) return false
    if (kw && String(r.hazardCode).toLowerCase().indexOf(kw) < 0 && String(r.hazardName).toLowerCase().indexOf(kw) < 0) return false
    if (applied.shipType && !(r.targets || []).some((t) => t.shipType === applied.shipType || t.shipType === ALL_SHIPS)) return false
    if (applied.deviceCategory && !(r.targets || []).some((t) => t.deviceCategory === applied.deviceCategory)) return false
    return true
  })
})

const pageRows = computed(() => {
  const start = (pageNum.value - 1) * pageSize.value
  return filtered.value.slice(start, start + pageSize.value)
})

const metaText = computed(() => {
  const eff = rows.value.filter((r) => r.status === '有效').length
  return '正式生效 ' + eff + ' 条 · 草稿 ' + rows.value.filter((r) => r.status === '草稿').length +
    ' · 待审核 ' + rows.value.filter((r) => r.status === '待审核').length
})

const conditionText = computed(() => {
  const parts = []
  if (applied.keyword) parts.push('关键词 ' + applied.keyword)
  if (applied.shipType) parts.push('船型 ' + applied.shipType)
  if (applied.deviceCategory) parts.push('设备 ' + applied.deviceCategory)
  if (applied.riskLevel) parts.push('风险 ' + applied.riskLevel)
  return parts.length ? parts.join(' / ') : '未加筛选'
})

function targetText(row) {
  const ships = []
  const devices = []
  ;(row.targets || []).forEach((t) => {
    if (ships.indexOf(t.shipType) < 0) ships.push(t.shipType)
    if (devices.indexOf(t.deviceCategory) < 0) devices.push(t.deviceCategory)
  })
  const ship = ships.indexOf(ALL_SHIPS) >= 0 ? '全部船型' : ships.slice(0, 2).join('/') + (ships.length > 2 ? ' 等' : '')
  return ship + ' · ' + devices.slice(0, 2).join('/')
}

function canEdit(row) {
  if (!perms.edit) return false
  return row.status !== '待审核'
}

function pickCategory(c) {
  applied.category = c
  pageNum.value = 1
}

function search() {
  Object.assign(applied, {
    keyword: draft.keyword,
    shipType: draft.shipType,
    deviceCategory: draft.deviceCategory,
    riskLevel: draft.riskLevel,
    status: draft.status
  })
  pageNum.value = 1
}

function reset() {
  draft.status = '有效'
  Object.assign(applied, { category: '全部分类', keyword: '', shipType: '', deviceCategory: '', riskLevel: '', status: '有效' })
  pageNum.value = 1
}

function clearAll() {
  Object.assign(draft, { keyword: '', shipType: '', deviceCategory: '', riskLevel: '', status: '' })
  Object.assign(applied, { category: '全部分类', keyword: '', shipType: '', deviceCategory: '', riskLevel: '', status: '' })
  pageNum.value = 1
}

function backToCheck() {
  router.push('/mro_safety_check')
}

function goCreate() {
  router.push('/mro_hazard_kb/new')
}

function goDetail(row) {
  router.push('/mro_hazard_kb/' + row.id)
}

function goEdit(row) {
  router.push('/mro_hazard_kb/' + row.id + '/edit')
}

function openPicker() {
  pickerContext.shipType = applied.shipType || ''
  pickerContext.deviceCategory = applied.deviceCategory || ''
  pickerContext.at = ''
  pickerOpen.value = true
}

function onPicked(payload) {
  fillData.value = payload
  fillDialog.value = true
}

async function load() {
  loading.value = true
  try {
    await ensureLoaded()
    rows.value = allRows().slice()
    Object.assign(counts, categoryCounts())
    rows.value.forEach((r) => { r.useCount = usedCount(r) })
  } finally {
    loading.value = false
  }
}

onMounted(load)
</script>

<style scoped>
.hk-page { padding-bottom: 18px; }
.hk-toolbar { display: flex; align-items: center; gap: 10px; margin-bottom: 12px; }
.hk-toolbar .bar { width: 3px; height: 16px; background: var(--brand); border-radius: 2px; }
.hk-toolbar h3 { margin: 0; font-size: 16px; color: var(--brand-deep); font-weight: 700; }
.hk-toolbar .sub { font-size: 12px; color: #8a99ad; }
.hk-toolbar .head-right { margin-left: auto; display: flex; gap: 8px; }

.hk-body { display: flex; align-items: flex-start; gap: 12px; }
.hk-tree {
  flex: 0 0 224px;
  width: 224px;
  padding: 12px 10px;
  position: sticky;
  top: 12px;
}
.tree-title { font-size: 13px; font-weight: 700; color: var(--brand-deep); padding: 0 6px 8px; }
.tree-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 10px;
  border-radius: 5px;
  font-size: 13px;
  color: #34495e;
  cursor: pointer;
  margin-bottom: 2px;
}
.tree-item:hover { background: #f3f7fd; }
.tree-item.active { background: #eaf3ff; color: var(--brand-deep); font-weight: 600; }
.tree-item .label { flex: 1; }
.tree-item .count {
  font-size: 12px;
  color: #8a99ad;
  background: #f2f5fa;
  border-radius: 9px;
  padding: 0 7px;
  line-height: 18px;
}
.tree-item.active .count { background: #d8e8ff; color: var(--brand-deep); }
.tree-item .dot { width: 7px; height: 7px; border-radius: 50%; background: #b6c4d8; }
.tree-item .dot-0 { background: #f56c6c; }
.tree-item .dot-1 { background: #fac459; }
.tree-item .dot-2 { background: #4b89ff; }
.tree-item .dot-3 { background: #01b27b; }
.tree-foot { margin-top: 10px; padding: 8px 6px 0; border-top: 1px dashed #eef2f8; font-size: 11px; color: #a3b1c6; line-height: 1.7; }

.hk-main { flex: 1; min-width: 0; }
.filter-panel { display: flex; align-items: flex-start; gap: 10px; }
.f-form { flex: 1; }
.f-form :deep(.el-form-item) { margin-bottom: 0; margin-right: 10px; }
.f-form :deep(.el-form-item__label) { padding-right: 6px; }
.f-actions { display: flex; gap: 8px; padding-top: 1px; }

.list-meta {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  color: #6b7c93;
  margin-bottom: 8px;
}
.list-meta b { color: var(--brand-deep); }
.list-meta .sep { color: #dfe6f0; }
.meta-right { margin-left: auto; }
.code-link { font-size: 12px; }
.sample-tag {
  margin-left: 4px;
  font-size: 10px;
  line-height: 16px;
  padding: 0 4px;
  color: #8a99ad;
  background: #f4f6fa;
  border: 1px dashed #cfd8e6;
  border-radius: 3px;
  white-space: nowrap;
}
.name-cell { cursor: pointer; color: #1f2d3d; }
.name-cell:hover { color: var(--brand); }
.local-tag { margin-left: 6px; transform: scale(0.9); }
.period-cell { display: flex; flex-direction: column; line-height: 1.5; font-size: 12px; }
.period { color: #1f2d3d; }
.period-end { color: #98a6ba; font-size: 11px; }
.list-panel :deep(.el-pagination) { margin-top: 10px; justify-content: flex-end; }

.empty-block { text-align: center; padding: 64px 20px; }
.empty-icon { font-size: 42px; color: #c3cede; }
.empty-block .t { margin: 10px 0 6px; font-size: 15px; font-weight: 600; color: #34495e; }
.empty-block .d { font-size: 12px; color: #8a99ad; line-height: 1.9; }
.empty-actions { margin-top: 16px; display: flex; gap: 8px; justify-content: center; }

.fill-preview { font-size: 13px; }
.fp-row { display: flex; gap: 12px; padding: 6px 0; border-bottom: 1px dashed #eef2f8; }
.fp-row .k { width: 72px; color: #8a99ad; flex: 0 0 72px; }
.fp-row .v { color: #1f2d3d; line-height: 1.7; }
.fp-note { margin: 12px 0 0; font-size: 12px; color: #8a99ad; line-height: 1.7; }
</style>
