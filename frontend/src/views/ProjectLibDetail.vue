<template>
  <div class="page-wrap lib-detail">
    <div class="panel head-panel">
      <div class="filter-line">
        <el-form :inline="true" size="default" @submit.prevent>
          <el-form-item label="开始年份">
            <el-select v-model="startYear" style="width: 150px">
              <el-option v-for="y in years" :key="y" :label="y" :value="y" />
            </el-select>
          </el-form-item>
          <el-form-item label="结束年份">
            <el-select v-model="endYear" style="width: 150px">
              <el-option v-for="y in years" :key="y" :label="y" :value="y" />
            </el-select>
          </el-form-item>
        </el-form>
      </div>
      <div class="type-row">
        <span class="type-label">项目类型：</span>
        <el-checkbox v-model="allChecked" class="all-check" @change="toggleAll">全选</el-checkbox>
        <el-checkbox-group v-model="selectedTypes">
          <el-checkbox v-for="t in types" :key="t" :label="t" :value="t">{{ t }}</el-checkbox>
        </el-checkbox-group>
      </div>
    </div>

    <div v-loading="loading" class="groups">
      <div v-for="g in groups" :key="g.type" class="panel group-panel">
        <div class="group-head" @click="toggleGroup(g.type)">
          <span class="caret" :class="{ closed: collapsed[g.type] }">▾</span>
          <span class="group-name">{{ g.type }}（{{ g.rows.length }}）</span>
        </div>
        <div v-show="!collapsed[g.type]" class="group-body">
          <el-table :data="g.rows" border size="default">
            <el-table-column prop="year" label="项目年度" width="92" />
            <el-table-column prop="projectName" label="项目名称" min-width="262">
              <template #default="{ row }"><div class="pname">{{ row.projectName }}</div></template>
            </el-table-column>
            <el-table-column prop="budget" label="项目预算(万)" width="104" align="right">
              <template #default="{ row }">{{ money(row.budget) }}</template>
            </el-table-column>
            <el-table-column prop="category" label="项目类别" width="118" />
            <el-table-column label="工程量" align="center">
              <el-table-column label="疏浚(万方)" width="90" align="right">
                <template #default="{ row }">{{ showNum(row.dredgeAmount) }}</template>
              </el-table-column>
              <el-table-column label="护岸(米)" width="88" align="right">
                <template #default="{ row }">{{ showNum(row.revetmentLength) }}</template>
              </el-table-column>
              <el-table-column label="航标(座)" width="82" align="right">
                <template #default="{ row }">{{ showNum(row.beaconCount) }}</template>
              </el-table-column>
              <el-table-column label="其他" width="88">
                <template #default="{ row }">{{ row.otherQuantity || '' }}</template>
              </el-table-column>
            </el-table-column>
            <el-table-column prop="buildUnit" label="建设单位" min-width="150" show-overflow-tooltip />
            <el-table-column label="操作" width="176" fixed="right">
              <template #default="{ row }">
                <el-button link type="primary" @click="openAttachment(row)">附件</el-button>
                <el-button link type="primary" @click="onLocate(row)">位置关联</el-button>
                <el-button link type="primary" @click="openForm(row)">详情</el-button>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </div>
      <div v-if="!loading && !groups.length" class="panel empty-panel">当前年份与项目类型下暂无项目</div>
    </div>

    <el-dialog v-model="formVisible" title="计划填报" width="900px" top="4vh" :close-on-click-modal="false">
      <el-form v-if="current" :model="current" label-width="118px" class="fill-form">
        <el-form-item label="项目名称:" required><el-input v-model="current.projectName" /></el-form-item>
        <div class="two-col">
          <el-form-item label="项目年度:" required>
            <el-select v-model="current.year" style="width: 100%">
              <el-option v-for="y in years" :key="y" :label="y" :value="y" />
            </el-select>
          </el-form-item>
          <el-form-item label="项目预算(万):" required><el-input v-model="current.budget" /></el-form-item>
        </div>
        <div class="two-col">
          <el-form-item label="航道名称:"><el-input v-model="current.channelName" /></el-form-item>
          <el-form-item label="航道编号:"><el-input v-model="current.channelCode" /></el-form-item>
        </div>
        <div class="two-col">
          <el-form-item label="项目起点桩号:"><el-input v-model="current.startStake" /></el-form-item>
          <el-form-item label="项目终点桩号:"><el-input v-model="current.endStake" /></el-form-item>
        </div>
        <div class="two-col">
          <el-form-item label="项目类别:" required>
            <el-select v-model="current.category" style="width: 100%">
              <el-option v-for="o in dictOptions('lib_category')" :key="o.value" :label="o.label" :value="o.value" />
            </el-select>
          </el-form-item>
          <el-form-item label="建设单位:" required><el-input v-model="current.buildUnit" /></el-form-item>
        </div>
        <el-form-item label="作业量:">
          <div class="qty-grid">
            <div class="qty"><span>疏浚(万方)</span><el-input v-model="current.dredgeAmount" placeholder="请输入" /></div>
            <div class="qty"><span>护岸(米)</span><el-input v-model="current.revetmentLength" placeholder="请输入" /></div>
            <div class="qty"><span>航标(座)</span><el-input v-model="current.beaconCount" placeholder="请输入" /></div>
            <div class="qty"><span>其他</span><el-input v-model="current.otherQuantity" placeholder="请输入" /></div>
          </div>
        </el-form-item>
        <el-form-item label="必要性:" required>
          <el-input v-model="current.necessity" type="textarea" :rows="4" />
        </el-form-item>
        <el-form-item label="实施内容:" required>
          <el-input v-model="current.implementContent" type="textarea" :rows="3" />
        </el-form-item>
        <el-form-item label="附件">
          <div class="upload-box" @click="onUpload">
            <span class="up-icon">↑</span>
            <span class="up-text">上传文件</span>
          </div>
          <div class="up-tip">支持多选上传</div>
          <div v-if="current.attachment" class="file-row">
            <span class="pdf">PDF</span>
            <span class="file-name">{{ current.attachment }}</span>
            <el-icon class="eye" @click="previewAttachment"><View /></el-icon>
          </div>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="formVisible = false">取消</el-button>
        <el-button type="primary" @click="saveForm">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import { View } from '@element-plus/icons-vue'
import { dicts } from '../config/modules'
import { crud } from '../api'

const route = useRoute()
const libId = Number(route.params.id)
const lib = ref({})
const itemRows = ref([])
const loading = ref(false)
const years = [2024, 2025, 2026, 2027, 2028, 2029, 2030]
const startYear = ref(2025)
const endYear = ref(2030)
const types = ['航道专项养护', '船闸专项养护', '船闸大修改造', '养护装备更新改造', '应急抢通']
const selectedTypes = ref(['航道专项养护'])
const allChecked = ref(false)
const collapsed = reactive({})
const formVisible = ref(false)
const current = ref(null)

function dictOptions(type) {
  return (dicts[type] || []).map(([value, label]) => ({ value: String(value), label }))
}
function money(v) {
  if (v === null || v === undefined || v === '') return '—'
  return Number(v).toLocaleString('zh-CN', { minimumFractionDigits: 0, maximumFractionDigits: 2 })
}
function showNum(v) {
  if (v === null || v === undefined || v === '') return ''
  return Number(v)
}

const groups = computed(() => {
  const map = {}
  itemRows.value.forEach((it) => {
    const y = Number(it.year)
    if (y < startYear.value || y > endYear.value) return
    if (selectedTypes.value.indexOf(it.maintainType) < 0) return
    if (!map[it.maintainType]) map[it.maintainType] = []
    map[it.maintainType].push(it)
  })
  return types.filter((t) => map[t]).map((t) => ({ type: t, rows: map[t] }))
})

function toggleAll(v) {
  selectedTypes.value = v ? [...types] : []
}
function toggleGroup(t) { collapsed[t] = !collapsed[t] }
function openForm(row) {
  current.value = { ...row }
  formVisible.value = true
}
async function saveForm() {
  try {
    await crud.update('plan/project-lib-item', current.value)
    ElMessage.success('保存成功')
    formVisible.value = false
    load()
  } catch (e) { ElMessage.error('保存失败') }
}
function openAttachment(row) {
  current.value = { ...row }
  if (!row.attachment) return ElMessage.info('该项目暂无附件（可点击上传）')
  previewAttachment()
}
function previewAttachment() {
  ElMessage.success('打开附件：' + (current.value?.attachment || '未命名.pdf') + '（演示）')
}
function onUpload() { ElMessage.info('演示环境暂不支持真实上传') }
function onLocate(row) { ElMessage.success('已定位到：' + (row.channelName || '') + ' ' + (row.startStake || '') + ' - ' + (row.endStake || '')) }

async function load() {
  loading.value = true
  try {
    const d = await crud.detail('plan/project-lib', libId)
    lib.value = d || {}
    if (d && d.yearStart) { startYear.value = d.yearStart; endYear.value = d.yearEnd || d.yearStart + 2 }
    const p = await crud.page('plan/project-lib-item', { pageNum: 1, pageSize: 200, libId })
    itemRows.value = p.records || []
  } catch (e) {
    itemRows.value = []
  } finally {
    loading.value = false
  }
}

onMounted(load)
</script>

<style scoped>
.head-panel { padding: 16px 18px 12px; }
.filter-line { display: flex; align-items: center; justify-content: space-between; gap: 16px; }
.filter-line :deep(.el-form-item) { margin-bottom: 10px; margin-right: 24px; }
.lib-name { color: #1845a0; font-size: 13px; font-weight: 600; }
.type-row { display: flex; align-items: center; flex-wrap: wrap; gap: 6px; padding-top: 4px; }
.type-label { color: #4a5c78; font-size: 13px; margin-right: 2px; }
.all-check { margin-right: 18px; }
.type-row :deep(.el-checkbox) { margin-right: 22px; }
.groups { display: flex; flex-direction: column; gap: 14px; margin-top: 14px; }
.group-panel { padding: 0; overflow: hidden; }
.group-head { display: flex; align-items: center; gap: 8px; height: 48px; padding: 0 16px; background: #f7fafe; border-bottom: 1px solid #e9f1fb; cursor: pointer; user-select: none; }
.group-head .caret { color: #4a5c78; font-size: 13px; transition: transform .2s; }
.group-head .caret.closed { transform: rotate(-90deg); }
.group-name { color: #1845a0; font-weight: 600; font-size: 14px; }
.group-body :deep(.el-table th.el-table__cell) { background: #fbfdff; color: #4a5c78; font-weight: 600; }
.group-body :deep(.el-table td.el-table__cell) { vertical-align: middle; }
.pname { line-height: 20px; }
.group-body :deep(.el-table .cell) { font-size: 13px; }
.group-body :deep(.el-table .el-button.is-link) { padding: 0 4px; margin-left: 0; font-size: 12.5px; }
.empty-panel { padding: 46px; text-align: center; color: #8a9ab3; }
.two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 0 18px; }
.two-col :deep(.el-form-item) { margin-bottom: 16px; }
.fill-form :deep(.el-form-item) { margin-bottom: 16px; }
.qty-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px 14px; width: 100%; }
.qty { display: flex; align-items: center; gap: 8px; }
.qty span { flex: 0 0 84px; color: #4a5c78; font-size: 13px; text-align: right; }
.upload-box { width: 100%; height: 38px; border: 1px solid #dcdfe6; border-radius: 4px; display: flex; align-items: center; justify-content: center; gap: 6px; color: #8a9ab3; cursor: pointer; background: #fff; }
.upload-box:hover { border-color: #006fff; color: #006fff; }
.up-icon { font-size: 14px; }
.up-tip { width: 100%; text-align: center; color: #9aabc4; font-size: 12px; margin-top: 6px; }
.file-row { display: flex; align-items: center; gap: 8px; width: 100%; margin-top: 8px; }
.file-row .pdf { background: #fdecec; color: #f56c6c; font-size: 11px; padding: 1px 4px; border-radius: 2px; }
.file-name { color: #4a5c78; font-size: 13px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.file-row .eye { color: #8a9ab3; cursor: pointer; }
</style>
