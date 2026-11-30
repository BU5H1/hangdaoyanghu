<template>
  <div class="page-wrap">
    <div class="toolbar-title">
      <span class="bar" />
      <h3>{{ mod.cn }}</h3>
      <span class="sub">共 {{ total }} 条</span>
    </div>

    <div class="panel filter-panel">
      <el-form :inline="true" size="default" @submit.prevent>
        <el-form-item v-for="f in mod.filters" :key="f.prop" :label="f.label">
          <el-select v-if="f.type === 'select'" v-model="query[f.prop]" clearable filterable :placeholder="'请选择' + f.label" style="width: 168px">
            <el-option v-for="o in dictOptions(f.dict)" :key="o.value" :label="o.label" :value="o.value" />
          </el-select>
          <el-date-picker v-else-if="f.type === 'date'" v-model="query[f.prop]" type="date" value-format="YYYY-MM-DD" :placeholder="f.label" style="width: 168px" />
          <el-input v-else v-model="query[f.prop]" clearable :placeholder="'请输入' + f.label" style="width: 168px" @keyup.enter="search" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :icon="Search" @click="search">查询</el-button>
          <el-button :icon="Refresh" @click="reset">重置</el-button>
        </el-form-item>
      </el-form>
    </div>

    <div class="panel table-panel">
      <div class="table-actions">
        <div>
          <el-button type="primary" :icon="Plus" @click="openCreate">新增</el-button>
          <el-button :icon="Delete" :disabled="!selection.length" @click="removeSelected">删除</el-button>
        </div>
        <div>
          <el-button :icon="Download" @click="exportCsv">导出</el-button>
        </div>
      </div>

      <el-table v-loading="loading" :data="rows" stripe height="calc(100vh - 430px)" @selection-change="(v) => (selection = v)">
        <el-table-column type="selection" width="44" />
        <el-table-column type="index" label="序号" width="60" />
        <el-table-column v-for="c in visibleColumns" :key="c.prop" :prop="c.prop" :label="c.label" :min-width="c.width || colWidth(c)" show-overflow-tooltip>
          <template #default="{ row }">
            <span v-if="c.dict">{{ dictLabel(c.dict, row[c.prop]) }}</span>
            <span v-else>{{ row[c.prop] }}</span>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="openEdit(row)">编辑</el-button>
            <el-button v-if="mod.key === 'spec_project'" link type="primary" @click="$router.push('/spec-project/' + row.id)">详情</el-button>
            <el-button link type="danger" @click="removeRow(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <el-pagination
        v-model:current-page="pageNum"
        v-model:page-size="pageSize"
        :total="total"
        :page-sizes="[10, 20, 50, 100]"
        layout="total, sizes, prev, pager, next, jumper"
        background
        @size-change="load"
        @current-change="load"
      />
    </div>

    <el-dialog v-model="dialog" :title="form.id ? '编辑' + mod.cn : '新增' + mod.cn" width="720px" top="6vh">
      <el-form :model="form" label-width="150px" size="default">
        <el-row :gutter="12">
          <el-col v-for="f in mod.form" :key="f.prop" :span="f.type === 'textarea' ? 24 : 12">
            <el-form-item :label="f.label" :required="f.required">
              <el-select v-if="f.type === 'select'" v-model="form[f.prop]" clearable filterable style="width: 100%">
                <el-option v-for="o in dictOptions(f.dict)" :key="o.value" :label="o.label" :value="o.value" />
              </el-select>
              <el-date-picker v-else-if="f.type === 'date'" v-model="form[f.prop]" type="date" value-format="YYYY-MM-DD" style="width: 100%" />
              <el-input-number v-else-if="f.type === 'number'" v-model="form[f.prop]" :controls="false" style="width: 100%" />
              <el-input v-else-if="f.type === 'textarea'" v-model="form[f.prop]" type="textarea" :rows="3" />
              <el-input v-else v-model="form[f.prop]" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <el-button @click="dialog = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="save">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Delete, Download, Plus, Refresh, Search } from '@element-plus/icons-vue'
import { getModule, dicts } from '../config/modules'
import { crud } from '../api'

const route = useRoute()
const mod = computed(() => getModule(route.meta.moduleKey) || { cn: '', api: '', columns: [], filters: [], form: [] })
const rows = ref([])
const total = ref(0)
const pageNum = ref(1)
const pageSize = ref(10)
const loading = ref(false)
const saving = ref(false)
const selection = ref([])
const dialog = ref(false)
const query = reactive({})
const form = reactive({})

const visibleColumns = computed(() => (mod.value.columns || []).slice(0, 9))
const colWidth = (c) => (String(c.label).length > 6 ? 160 : 120)

function dictOptions(type) {
  if (!type) return []
  return (dicts[type] || []).map(([value, label]) => ({ value: String(value), label }))
}
function dictLabel(type, v) {
  if (v === null || v === undefined || v === '') return ''
  const hit = dictOptions(type).find((o) => o.value === String(v))
  return hit ? hit.label : v
}

function params() {
  const p = { pageNum: pageNum.value, pageSize: pageSize.value }
  Object.keys(query).forEach((k) => {
    const f = (mod.value.filters || []).find((x) => x.prop === k)
    const v = query[k]
    if (v === '' || v === null || v === undefined) return
    p[f && f.mode === 'like' ? k + '_like' : k] = v
  })
  return p
}

async function load() {
  if (!mod.value.api) return
  loading.value = true
  try {
    const d = await crud.page(mod.value.api, params())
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
  Object.keys(query).forEach((k) => delete query[k])
  search()
}

function openCreate() {
  Object.keys(form).forEach((k) => delete form[k])
  ;(mod.value.form || []).forEach((f) => (form[f.prop] = null))
  dialog.value = true
}
function openEdit(row) {
  Object.keys(form).forEach((k) => delete form[k])
  ;(mod.value.form || []).forEach((f) => (form[f.prop] = row[f.prop]))
  form.id = row.id
  dialog.value = true
}

async function save() {
  saving.value = true
  try {
    if (form.id) {
      const body = { ...form, id: form.id }
      const row = rows.value.find((r) => r.id === form.id) || {}
      await crud.update(mod.value.api, { ...row, ...body })
    } else {
      const body = { ...form }
      delete body.id
      await crud.create(mod.value.api, body)
    }
    ElMessage.success('保存成功')
    dialog.value = false
    load()
  } finally {
    saving.value = false
  }
}

async function removeRow(row) {
  await ElMessageBox.confirm('确认删除该条记录？', '提示', { type: 'warning' })
  await crud.remove(mod.value.api, row.id)
  ElMessage.success('删除成功')
  load()
}
async function removeSelected() {
  await ElMessageBox.confirm('确认删除选中的 ' + selection.value.length + ' 条记录？', '提示', { type: 'warning' })
  await crud.removeBatch(mod.value.api, selection.value.map((r) => r.id))
  ElMessage.success('删除成功')
  load()
}

function exportCsv() {
  const cols = visibleColumns.value
  const head = cols.map((c) => c.label).join(',')
  const body = rows.value
    .map((r) => cols.map((c) => '"' + String(r[c.prop] ?? '').replace(/"/g, '""') + '"').join(','))
    .join('\n')
  const blob = new Blob(['\ufeff' + head + '\n' + body], { type: 'text/csv;charset=utf-8' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = mod.value.cn + '.csv'
  a.click()
}

watch(
  () => route.meta.moduleKey,
  () => {
    Object.keys(query).forEach((k) => delete query[k])
    applyRouteQuery()
    pageNum.value = 1
    load()
  }
)
/** 支持从其它页面带条件跳转，例如档案详情「查看实时动态」→ /shp_realtime_status?shipName=xxx。 */
function applyRouteQuery() {
  ;(mod.value.filters || []).forEach((f) => {
    const v = route.query[f.prop]
    if (v !== undefined && v !== null && String(v) !== '') query[f.prop] = String(v)
  })
}
onMounted(() => {
  applyRouteQuery()
  load()
})
</script>

<style scoped>
.table-actions {
  display: flex;
  justify-content: space-between;
  margin-bottom: 10px;
}
.page-wrap :deep(.el-pagination) {
  margin-top: 12px;
  justify-content: flex-end;
}
</style>
