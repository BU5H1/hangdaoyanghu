<template>
  <div class="page-wrap spec-page">
    <div class="panel filter-panel">
      <el-form class="filter-form" :inline="true" size="default" @submit.prevent>
        <el-form-item label="年份">
          <el-date-picker v-model="query.year" type="year" value-format="YYYY" placeholder="选择年份"
                          style="width: 120px" :clearable="false" />
        </el-form-item>
        <el-form-item label="单位">
          <el-select v-model="query.unitName" clearable filterable placeholder="全部" style="width: 180px">
            <el-option v-for="u in units" :key="u" :label="u" :value="u" />
          </el-select>
        </el-form-item>
        <el-form-item label="工程节点">
          <el-select v-model="query.nodeStatus" clearable placeholder="全部" style="width: 180px">
            <el-option v-for="o in dictOptions('spec_node')" :key="o.value" :label="o.label" :value="o.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="项目名称">
          <el-input v-model="query.name_like" clearable placeholder="请输入项目名称" style="width: 180px" @keyup.enter="search" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :icon="Search" @click="search">查询</el-button>
          <el-button :icon="Refresh" @click="reset">重置</el-button>
        </el-form-item>
      </el-form>
      <div class="view-tools">
        <el-button type="primary" @click="onReport">报表</el-button>
      </div>
    </div>

    <div class="panel table-panel">
      <el-table v-loading="loading" :data="rows" row-key="id" height="calc(100vh - 300px)">
        <el-table-column type="index" label="序号" width="60" :index="(i) => (pageNum - 1) * pageSize + i + 1" />
        <el-table-column prop="name" label="项目名称" min-width="320" sortable show-overflow-tooltip>
          <template #default="{ row }"><span class="name-cell">{{ row.name }}</span></template>
        </el-table-column>
        <el-table-column prop="year" label="年份" width="88" sortable />
        <el-table-column prop="projectType" label="项目类型" width="140" />
        <el-table-column prop="buildUnit" label="建设单位" min-width="190" show-overflow-tooltip />
        <el-table-column prop="contractAmount" label="合同金额(万)" width="120" align="right">
          <template #default="{ row }">{{ money(row.contractAmount) }}</template>
        </el-table-column>
        <el-table-column prop="nodeStatus" label="工程节点" width="132" />
        <el-table-column prop="updateTime" label="更新时间" width="170" sortable>
          <template #default="{ row }">{{ fmtTime(row.updateTime) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="170" class-name="op-col">
          <template #default="{ row }">
            <el-button link type="primary" @click="openFiles(row)">附件</el-button>
            <el-button link type="primary" @click="openEdit(row)">更新</el-button>
            <el-button link type="primary" @click="openDetail(row)">详情</el-button>
          </template>
        </el-table-column>
      </el-table>
      <div class="pager">
        <span class="total">共 {{ total }} 条</span>
        <el-select v-model="pageSize" style="width: 104px" @change="search">
          <el-option :value="10" label="10条/页" /><el-option :value="20" label="20条/页" />
          <el-option :value="50" label="50条/页" />
        </el-select>
        <el-pagination v-model:current-page="pageNum" background layout="prev, pager, next, jumper"
                       :page-size="pageSize" :total="total" @current-change="load" />
      </div>
    </div>

    <el-dialog v-model="filesVisible" title="项目附件" width="520px">
      <div v-if="files.length" class="file-list">
        <div v-for="(f, i) in files" :key="i" class="file-row">
          <span class="pdf">PDF</span><span class="fname">{{ f }}</span>
        </div>
      </div>
      <div v-else class="empty-tip">暂无附件</div>
      <template #footer><el-button @click="filesVisible = false">关闭</el-button></template>
    </el-dialog>

    <el-dialog v-model="editVisible" title="更新项目节点" width="560px" :close-on-click-modal="false">
      <el-form :model="form" label-width="110px">
        <el-form-item label="项目类别">
          <el-select v-model="form.projectCategory" clearable style="width: 220px">
            <el-option v-for="o in dictOptions('spec_category')" :key="o.value" :label="o.label" :value="o.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="工程节点">
          <el-select v-model="form.nodeStatus" style="width: 220px">
            <el-option v-for="o in dictOptions('spec_node')" :key="o.value" :label="o.label" :value="o.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="合同金额(万)">
          <el-input-number v-model="form.contractAmount" :min="0" :precision="2" :controls="false" style="width: 220px" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="editVisible = false">取消</el-button>
        <el-button type="primary" @click="saveForm">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Refresh, Search } from '@element-plus/icons-vue'
import { dicts } from '../config/modules'
import { crud } from '../api'

const router = useRouter()
const rows = ref([])
const total = ref(0)
const pageNum = ref(1)
const pageSize = ref(20)
const loading = ref(false)
const units = ref([])
const query = reactive({ year: '2026', unitName: '', nodeStatus: '', name_like: '' })
const filesVisible = ref(false)
const files = ref([])
const editVisible = ref(false)
const form = reactive({ id: null, projectCategory: '', nodeStatus: '', contractAmount: 0, raw: null })

function dictOptions(type) {
  return (dicts[type] || []).map(([value, label]) => ({ value: String(value), label }))
}
function money(v) {
  if (v === null || v === undefined || v === '') return '—'
  return Number(v).toLocaleString('zh-CN', { minimumFractionDigits: 0, maximumFractionDigits: 2 })
}
function fmtTime(v) {
  if (!v) return '—'
  return String(v).replace('T', ' ').slice(0, 19)
}

async function load() {
  loading.value = true
  try {
    const p = { pageNum: pageNum.value, pageSize: pageSize.value }
    if (query.year) p.year = Number(query.year)
    if (query.unitName) p.unitName = query.unitName
    if (query.nodeStatus) p.nodeStatus = query.nodeStatus
    if (query.name_like && query.name_like.trim()) p.name_like = query.name_like.trim()
    const d = await crud.page('spec/project', p)
    rows.value = d.records || []
    total.value = Number(d.total || 0)
  } catch (e) {
    rows.value = []
    total.value = 0
  } finally {
    loading.value = false
  }
}
function search() { pageNum.value = 1; load() }
function reset() {
  query.year = String(new Date().getFullYear())
  query.unitName = ''
  query.nodeStatus = ''
  query.name_like = ''
  search()
}
function openDetail(row) { router.push('/spec-project/' + row.id) }
function openFiles(row) {
  files.value = String(row.attachment || '').split(/[,，;；]/).map((s) => s.trim()).filter(Boolean)
  filesVisible.value = true
}
function openEdit(row) {
  Object.assign(form, {
    id: row.id,
    projectCategory: row.projectCategory || '',
    nodeStatus: row.nodeStatus || '',
    contractAmount: row.contractAmount === null || row.contractAmount === undefined ? 0 : Number(row.contractAmount),
    raw: row,
  })
  editVisible.value = true
}
async function saveForm() {
  const body = { ...form.raw, projectCategory: form.projectCategory, nodeStatus: form.nodeStatus, contractAmount: form.contractAmount }
  delete body.updateTime2
  try {
    await crud.update('spec/project', body)
    ElMessage.success('更新成功')
    editVisible.value = false
    load()
  } catch (e) {
    ElMessage.error('更新失败')
  }
}
function onReport() { ElMessage.success('报表生成任务已提交（演示）') }

async function loadUnits() {
  try {
    const list = await crud.list('spec/project')
    const set = []
    ;(list || []).forEach((c) => { if (c.unitName && set.indexOf(c.unitName) < 0) set.push(c.unitName) })
    units.value = set
  } catch (e) { units.value = [] }
}

onMounted(() => { load(); loadUnits() })
</script>

<style scoped>
.filter-panel { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: nowrap; }
.filter-form { flex: 1; min-width: 0; }
.filter-panel :deep(.el-form-item) { margin-bottom: 0; margin-right: 14px; }
.view-tools { display: flex; align-items: center; gap: 10px; flex: 0 0 auto; margin-left: auto; }
.table-panel { padding: 0; overflow: hidden; }
.table-panel :deep(.el-table) { --el-table-header-bg-color: #f7fafe; }
.table-panel :deep(.el-table th.el-table__cell) { background: #f7fafe; color: #4a5c78; font-weight: 600; }
.name-cell { color: #1f2d3d; }
.table-panel :deep(.op-col .cell) { white-space: nowrap; padding-left: 8px; padding-right: 8px; }
.table-panel :deep(.op-col .el-button.is-link) { padding: 0 4px; margin-left: 0; font-size: 13px; }
.pager { display: flex; align-items: center; justify-content: flex-end; gap: 14px; padding: 12px 18px; border-top: 1px solid #eef3fa; }
.pager .total { color: #6b7a90; font-size: 13px; margin-right: auto; }
.file-list { display: flex; flex-direction: column; gap: 8px; }
.file-row { display: flex; align-items: center; gap: 10px; padding: 8px 10px; background: #f8fbff; border: 1px solid #eaf1fb; border-radius: 6px; }
.file-row .pdf { padding: 2px 8px; border-radius: 4px; background: #fdecec; color: #f56c6c; font-size: 12px; }
.file-row .fname { color: #1f2d3d; font-size: 13px; }
.empty-tip { padding: 28px 0; text-align: center; color: #9aa8bd; font-size: 13px; }
</style>
