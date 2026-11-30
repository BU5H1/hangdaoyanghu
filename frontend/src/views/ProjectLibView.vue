<template>
  <div class="page-wrap lib-page">
    <div class="panel filter-panel">
      <el-form class="filter-form" :inline="true" size="default" @submit.prevent>
        <el-form-item label="行政区划">
          <el-select v-model="query.unitName" clearable filterable placeholder="全部" style="width: 178px">
            <el-option v-for="u in units" :key="u" :label="u" :value="u" />
          </el-select>
        </el-form-item>
        <el-form-item label="项目库状态">
          <el-select v-model="query.status" clearable placeholder="全部" style="width: 140px">
            <el-option v-for="o in dictOptions('lib_status')" :key="o.value" :label="o.label" :value="o.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="项目库名称">
          <el-input v-model="query.name_like" clearable placeholder="请输入项目库名称" style="width: 230px" @keyup.enter="search" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :icon="Search" @click="search">查询</el-button>
          <el-button :icon="Refresh" @click="reset">重置</el-button>
        </el-form-item>
      </el-form>
      <div class="view-tools">
        <el-button type="primary" @click="onSummary">汇总计划</el-button>
        <el-button :icon="Download" @click="exportCsv">导出</el-button>
        <el-button type="primary" :icon="Plus" @click="openCreate">新增</el-button>
      </div>
    </div>

    <div class="panel table-panel">
      <el-table v-loading="loading" :data="rows" stripe row-key="id" height="calc(100vh - 340px)">
        <el-table-column type="expand" width="42">
          <template #default="{ row }">
            <div class="expand-box">
              <div class="expand-title">项目清单（{{ (items[row.id] || []).length }} 项）</div>
              <el-table :data="items[row.id] || []" size="small" border>
                <el-table-column prop="year" label="项目年度" width="100" />
                <el-table-column prop="projectName" label="项目名称" min-width="320" show-overflow-tooltip />
                <el-table-column prop="budget" label="项目预算(万)" width="120" />
                <el-table-column prop="category" label="项目类别" width="150" />
                <el-table-column prop="maintainType" label="项目类型" width="150" />
                <el-table-column prop="buildUnit" label="建设单位" min-width="180" show-overflow-tooltip />
              </el-table>
            </div>
          </template>
        </el-table-column>
        <el-table-column type="index" label="序号" width="60" :index="(i) => (pageNum - 1) * pageSize + i + 1" />
        <el-table-column prop="name" label="项目库名称" min-width="250" sortable show-overflow-tooltip>
          <template #default="{ row }"><span class="name-cell">{{ row.name }}</span></template>
        </el-table-column>
        <el-table-column prop="orgName" label="立项单位" min-width="130" show-overflow-tooltip />
        <el-table-column prop="itemCount" label="数量" width="64" align="right" />
        <el-table-column prop="budget" label="经费(万)" width="92" align="right">
          <template #default="{ row }">{{ money(row.budget) }}</template>
        </el-table-column>
        <el-table-column label="项目库状态" width="102">
          <template #default="{ row }">
            <span class="dot" :class="row.status === '已上报' ? 'ok' : 'muted'"></span>{{ row.status || '—' }}
          </template>
        </el-table-column>
        <el-table-column label="汇总状态" width="92">
          <template #default="{ row }">
            <span class="dot" :class="row.summaryStatus === '已汇总' ? 'ok' : 'red'"></span>{{ row.summaryStatus || '—' }}
          </template>
        </el-table-column>
        <el-table-column prop="reportTime" label="时间" width="164" sortable />
        <el-table-column label="操作" width="322" class-name="op-col">
          <template #default="{ row }">
            <el-button link type="primary" :disabled="row.status !== '已上报'" @click="openDetail(row)">清清单</el-button>
            <el-button link type="primary" @click="onReport(row)">上报</el-button>
            <el-button link type="primary" @click="onStat(row)">统计</el-button>
            <el-button link type="primary" @click="openDetail(row)">详情</el-button>
            <el-button link type="primary" @click="openEdit(row)">编辑</el-button>
            <el-button link type="danger" @click="onRemove(row)">删除</el-button>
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

    <el-dialog v-model="formVisible" :title="form.id ? '编辑项目库' : '新增项目库'" width="620px" :close-on-click-modal="false">
      <el-form :model="form" label-width="110px">
        <el-form-item label="项目库名称" required><el-input v-model="form.name" /></el-form-item>
        <el-form-item label="立项单位"><el-input v-model="form.orgName" /></el-form-item>
        <el-form-item label="开始年份"><el-input-number v-model="form.yearStart" :min="2000" :max="2100" controls-position="right" /></el-form-item>
        <el-form-item label="结束年份"><el-input-number v-model="form.yearEnd" :min="2000" :max="2100" controls-position="right" /></el-form-item>
        <el-form-item label="经费(万)"><el-input-number v-model="form.budget" :min="0" :precision="2" controls-position="right" style="width: 180px" /></el-form-item>
        <el-form-item label="项目库状态">
          <el-select v-model="form.status" style="width: 180px">
            <el-option v-for="o in dictOptions('lib_status')" :key="o.value" :label="o.label" :value="o.value" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="formVisible = false">取消</el-button>
        <el-button type="primary" @click="saveForm">确定</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="statVisible" title="项目库统计" width="560px">
      <div v-if="statRow" class="stat-list">
        <div class="stat-row"><span>项目库名称</span><b>{{ statRow.name }}</b></div>
        <div class="stat-row"><span>立项单位</span><b>{{ statRow.orgName }}</b></div>
        <div class="stat-row"><span>项目数量</span><b>{{ statRow.itemCount }} 项</b></div>
        <div class="stat-row"><span>经费合计</span><b>{{ money(statRow.budget) }} 万元</b></div>
        <div class="stat-row"><span>平均单项经费</span><b>{{ money(statRow.budget / (statRow.itemCount || 1)) }} 万元</b></div>
        <div class="stat-row"><span>上报状态</span><b>{{ statRow.status }}</b></div>
      </div>
      <template #footer><el-button @click="statVisible = false">关闭</el-button></template>
    </el-dialog>
  </div>
</template>

<script setup>
import { onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Download, Plus, Refresh, Search } from '@element-plus/icons-vue'
import { dicts } from '../config/modules'
import { crud } from '../api'

const router = useRouter()
const rows = ref([])
const total = ref(0)
const pageNum = ref(1)
const pageSize = ref(20)
const loading = ref(false)
const units = ref([])
const query = reactive({ unitName: '', status: '', name_like: '' })
const items = reactive({})
const formVisible = ref(false)
const statVisible = ref(false)
const statRow = ref(null)
const form = reactive({ id: null, name: '', orgName: '', yearStart: 2025, yearEnd: 2027, budget: 0, status: '未上报', summaryStatus: '未汇总' })

function dictOptions(type) {
  return (dicts[type] || []).map(([value, label]) => ({ value: String(value), label }))
}
function money(v) {
  if (v === null || v === undefined || v === '') return '—'
  return Number(v).toLocaleString('zh-CN', { minimumFractionDigits: 0, maximumFractionDigits: 2 })
}

async function load() {
  loading.value = true
  try {
    const p = { pageNum: pageNum.value, pageSize: pageSize.value }
    if (query.unitName) p.unitName = query.unitName
    if (query.status) p.status = query.status
    if (query.name_like && query.name_like.trim()) p.name_like = query.name_like.trim()
    const d = await crud.page('plan/project-lib', p)
    rows.value = d.records || []
    total.value = Number(d.total || 0)
    rows.value.forEach((r) => loadItems(r))
  } catch (e) {
    rows.value = []
    total.value = 0
  } finally {
    loading.value = false
  }
}
async function loadItems(row) {
  if (items[row.id]) return
  try {
    const d = await crud.page('plan/project-lib-item', { pageNum: 1, pageSize: 100, libId: row.id })
    items[row.id] = d.records || []
  } catch (e) {
    items[row.id] = []
  }
}
function search() { pageNum.value = 1; load() }
function reset() { query.unitName = ''; query.status = ''; query.name_like = ''; search() }
function openDetail(row) { router.push('/plan-lib/' + row.id) }

function openCreate() {
  Object.assign(form, { id: null, name: '', orgName: '', yearStart: 2025, yearEnd: 2027, budget: 0, status: '未上报', summaryStatus: '未汇总' })
  formVisible.value = true
}
function openEdit(row) {
  Object.assign(form, row)
  formVisible.value = true
}
async function saveForm() {
  if (!form.name) return ElMessage.warning('请填写项目库名称')
  try {
    if (form.id) await crud.update('plan/project-lib', form)
    else await crud.create('plan/project-lib', form)
    ElMessage.success('保存成功')
    formVisible.value = false
    load()
  } catch (e) { ElMessage.error('保存失败') }
}
async function onReport(row) {
  try {
    await crud.update('plan/project-lib', { ...row, status: '已上报' })
    ElMessage.success('上报成功')
    load()
  } catch (e) { ElMessage.error('上报失败') }
}
function onStat(row) { statRow.value = row; statVisible.value = true }
async function onRemove(row) {
  await ElMessageBox.confirm('确定删除项目库「' + row.name + '」？', '提示', { type: 'warning' })
  try {
    await crud.remove('plan/project-lib', row.id)
    ElMessage.success('删除成功')
    load()
  } catch (e) { ElMessage.error('删除失败') }
}
function onSummary() { ElMessage.success('已提交汇总计划（演示）') }

function exportCsv() {
  if (!rows.value.length) return ElMessage.warning('当前没有可导出的数据')
  const head = ['项目库名称', '立项单位', '数量', '经费(万)', '项目库状态', '汇总状态', '时间']
  const body = rows.value.map((r) => [r.name, r.orgName, r.itemCount, r.budget, r.status, r.summaryStatus, r.reportTime])
  const csv = [head, ...body].map((line) => line.map((c) => '"' + (c === null || c === undefined ? '' : String(c)) + '"').join(',')).join('\n')
  const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = '重点项目库.csv'
  a.click()
  URL.revokeObjectURL(a.href)
  ElMessage.success('导出成功')
}

async function loadUnits() {
  try {
    const list = await crud.list('plan/project-lib')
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
.table-panel :deep(.op-col .el-button.is-link) { padding: 0 3px; margin-left: 0; font-size: 12.5px; }
.dot { display: inline-block; width: 6px; height: 6px; border-radius: 50%; margin-right: 6px; vertical-align: middle; background: #01b27b; }
.dot.muted { background: #b6c2d4; }
.dot.red { background: #f56c6c; }
.pager { display: flex; align-items: center; justify-content: flex-end; gap: 14px; padding: 12px 18px; border-top: 1px solid #eef3fa; }
.pager .total { color: #6b7a90; font-size: 13px; margin-right: auto; }
.expand-box { padding: 12px 24px 18px; background: #fbfdff; }
.expand-title { font-size: 13px; color: #4a5c78; font-weight: 600; margin-bottom: 10px; }
.stat-list { display: flex; flex-direction: column; gap: 2px; }
.stat-row { display: flex; justify-content: space-between; gap: 20px; padding: 10px 4px; border-bottom: 1px dashed #eaf1fb; font-size: 13px; color: #6b7a90; }
.stat-row b { color: #1f2d3d; font-weight: 600; text-align: right; }
</style>
