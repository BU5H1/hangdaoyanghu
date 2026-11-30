<template>
  <div class="page-wrap spec-detail">
    <div class="panel head-panel">
      <div class="head-left">
        <el-button link :icon="Back" class="back-btn" @click="goBack">返回</el-button>
        <span class="divider"></span>
        <span class="head-title">{{ detail.name || '工程详情' }}</span>
      </div>
      <div class="head-right">
        <el-button type="primary" @click="onMap">关联地图</el-button>
      </div>
    </div>

    <div class="panel body-panel">
      <el-tabs v-model="activeTab" class="detail-tabs">
        <el-tab-pane label="项目信息" name="info">
          <div class="sec-title">基本信息</div>
          <el-form class="info-form" label-width="172px" label-position="left">
            <el-row :gutter="18">
              <el-col :span="6">
                <el-form-item label="计划名称">
                  <el-input v-model="detail.planName" readonly placeholder="请输入计划名称" />
                </el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="项目名称">
                  <el-input v-model="detail.name" readonly placeholder="请输入项目名称" />
                </el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="是否省专项">
                  <el-select v-model="detail.isProvince" disabled placeholder="请选择">
                    <el-option v-for="o in dictOptions('yes_no')" :key="o.value" :label="o.label" :value="o.value" />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="工程年度">
                  <el-date-picker :model-value="detail.year ? String(detail.year) : ''" type="year" value-format="YYYY" disabled placeholder="请选择工程年度" style="width: 100%" />
                </el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="项目类型">
                  <el-select v-model="detail.projectType" disabled placeholder="请选择项目类型">
                    <el-option v-for="o in dictOptions('maintain_type')" :key="o.value" :label="o.label" :value="o.value" />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="项目类别">
                  <el-select v-model="detail.projectCategory" disabled placeholder="请选择项目类别">
                    <el-option v-for="o in dictOptions('spec_category')" :key="o.value" :label="o.label" :value="o.value" />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="建设单位">
                  <el-select v-model="detail.buildUnit" disabled filterable placeholder="请选择建设单位">
                    <el-option v-for="u in buildUnits" :key="u" :label="u" :value="u" />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="立项时间">
                  <el-date-picker v-model="detail.establishDate" type="date" value-format="YYYY-MM-DD" disabled placeholder="请选择立项时间" style="width: 100%" />
                </el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="招标时间">
                  <el-date-picker v-model="detail.tenderDate" type="date" value-format="YYYY-MM-DD" disabled placeholder="请选择招标时间" style="width: 100%" />
                </el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="施工单位">
                  <el-input v-model="detail.constructUnit" readonly placeholder="请输入施工单位" />
                </el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="监理单位">
                  <el-input v-model="detail.superviseUnit" readonly placeholder="请输入监理单位" />
                </el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="开工时间">
                  <el-date-picker v-model="detail.startDate" type="date" value-format="YYYY-MM-DD" disabled placeholder="请选择开工时间" style="width: 100%" />
                </el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="完工时间">
                  <el-date-picker v-model="detail.endDate" type="date" value-format="YYYY-MM-DD" disabled placeholder="请选择完工时间" style="width: 100%" />
                </el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="核验（竣工验收）时间">
                  <el-date-picker v-model="detail.acceptDate" type="date" value-format="YYYY-MM-DD" disabled placeholder="请选择核验时间" style="width: 100%" />
                </el-form-item>
              </el-col>
              <el-col :span="24">
                <el-form-item label="工程概况">
                  <el-input v-model="detail.overview" type="textarea" :rows="3" readonly placeholder="请输入工程概况" />
                </el-form-item>
              </el-col>
            </el-row>
          </el-form>

          <div class="sec-title">经费信息</div>
          <el-form class="info-form" label-width="172px" label-position="left">
            <el-row :gutter="18">
              <el-col :span="6">
                <el-form-item label="项目预算(万元)">
                  <el-input :model-value="money(detail.budget)" readonly />
                </el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="合同金额(万元)">
                  <el-input :model-value="money(detail.contractAmount)" readonly />
                </el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="决算金额(万元)">
                  <el-input :model-value="detail.settleAmount === null || detail.settleAmount === undefined ? '' : money(detail.settleAmount)" readonly placeholder="请输入决算金额" />
                </el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="结余金额(万元)">
                  <el-input :model-value="money(detail.balanceAmount)" readonly />
                </el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="累计支付(万元)">
                  <el-input :model-value="money(detail.paidAmount)" readonly />
                </el-form-item>
              </el-col>
            </el-row>
          </el-form>

          <div class="sec-title">项目附件</div>
          <div v-if="attachFiles.length" class="attach-list">
            <div v-for="(f, i) in attachFiles" :key="i" class="attach-row">
              <span class="pdf">PDF</span><span class="fname">{{ f }}</span>
            </div>
          </div>
          <div v-else class="attach-empty">暂无附件</div>
        </el-tab-pane>

        <el-tab-pane label="项目节点" name="node">
          <el-steps :active="phaseIndex" align-center class="node-steps" @click="noop">
            <el-step v-for="(p, i) in phases" :key="p" :title="p" class="node-step" @click="activePhase = p" />
          </el-steps>
          <div class="node-body">
            <div class="node-list">
              <div v-for="(n, i) in phaseNodes" :key="n.id || i" class="node-card" :class="{ on: i === activeNode }" @click="activeNode = i">
                <span class="dot" :class="nodeDot(n)"></span>
                <span class="node-name">{{ n.nodeName }}</span>
              </div>
            </div>
            <div class="node-content">
              <div class="node-field">
                <label>立项时间</label>
                <el-date-picker v-model="curNode.nodeDate" type="date" value-format="YYYY-MM-DD" placeholder="请选择日期" style="width: 220px" />
              </div>
              <div class="upload-grid">
                <div class="upload-col">
                  <div class="upload-label">项目建议书</div>
                  <el-upload class="upload-box" action="#" :auto-upload="false" :show-file-list="false" multiple :on-change="(f) => onPick(f, 'suggestion')">
                    <div class="upload-inner">
                      <el-icon class="cloud"><UploadFilled /></el-icon>
                      <div class="upload-tip">将文件拖到此处，或点击上传</div>
                    </div>
                  </el-upload>
                  <div class="upload-hint">支持 jpg/png/gif/jpeg/pdf/doc/docx/xls/xlsx，可多选上传</div>
                  <div class="file-tags">
                    <span v-for="(f, i) in suggestionFiles" :key="i" class="tag">{{ f }}</span>
                  </div>
                </div>
                <div class="upload-col">
                  <div class="upload-label"><i class="req">*</i>立项依据文件</div>
                  <el-upload class="upload-box" action="#" :auto-upload="false" :show-file-list="false" multiple :on-change="(f) => onPick(f, 'basis')">
                    <div class="upload-inner">
                      <el-icon class="cloud"><UploadFilled /></el-icon>
                      <div class="upload-tip">将文件拖到此处，或点击上传</div>
                    </div>
                  </el-upload>
                  <div class="upload-hint">支持 jpg/png/gif/jpeg/pdf/doc/docx/xls/xlsx，可多选上传</div>
                  <div class="file-tags">
                    <span v-for="(f, i) in basisFiles" :key="i" class="tag">{{ f }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </el-tab-pane>

        <el-tab-pane label="项目进度与资金管理" name="month">
          <div class="month-top">
            <div class="stat-cards">
              <div class="stat-card">
                <div class="sc-label">累计完成工程量</div>
                <div class="sc-value">{{ finishRate }}</div>
              </div>
              <div class="stat-card">
                <div class="sc-label">累计支付（万元）</div>
                <div class="sc-value">{{ detail.paidAmount === null || detail.paidAmount === undefined ? '--' : money(detail.paidAmount) }}</div>
              </div>
              <div class="stat-card">
                <div class="sc-label">支付比例</div>
                <div class="sc-value">{{ payRate }}</div>
              </div>
            </div>
            <div class="progress-card">
              <div class="pc-head">
                <span class="pc-title">项目进度</span>
                <span class="pc-num">{{ finishRate }}</span>
              </div>
              <el-progress :percentage="progressNum" :show-text="false" :stroke-width="10" color="#006fff" />
            </div>
          </div>

          <div class="table-block">
            <div class="sec-title">月度填报记录</div>
            <el-table :data="months" size="default" class="month-table">
              <el-table-column prop="month" label="填报月份" width="160" />
              <el-table-column prop="finishRate" label="当月完成率" width="160">
                <template #default="{ row }">{{ row.finishRate === null || row.finishRate === undefined ? '—' : row.finishRate + '%' }}</template>
              </el-table-column>
              <el-table-column prop="progress" label="最新进展" />
              <template #empty><span class="tb-empty">暂无数据</span></template>
            </el-table>
          </div>

          <div class="table-block">
            <div class="sec-title">资金管理</div>
            <el-table :data="months" size="default" class="month-table">
              <el-table-column prop="month" label="填报月份" width="160" />
              <el-table-column label="支付金额" width="200">
                <template #default="{ row }">
                  <span v-if="row.payAmount === null || row.payAmount === undefined">—</span>
                  <span v-else>{{ money(row.payAmount) }} 万</span>
                </template>
              </el-table-column>
              <el-table-column prop="payItem" label="支付款项" />
              <template #empty><span class="tb-empty">暂无数据</span></template>
            </el-table>
          </div>
        </el-tab-pane>
      </el-tabs>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Back, UploadFilled } from '@element-plus/icons-vue'
import { dicts } from '../config/modules'
import { crud } from '../api'

const route = useRoute()
const router = useRouter()
const detail = ref({})
const nodes = ref([])
const months = ref([])
const buildUnits = ref([])
const activeTab = ref('info')
const phases = ['前期工作', '实施阶段', '后期工作']
const activePhase = ref('前期工作')
const activeNode = ref(0)
const suggestionFiles = ref([])
const basisFiles = ref([])

function dictOptions(type) {
  return (dicts[type] || []).map(([value, label]) => ({ value: String(value), label }))
}
function money(v) {
  if (v === null || v === undefined || v === '') return '—'
  return Number(v).toLocaleString('zh-CN', { minimumFractionDigits: 0, maximumFractionDigits: 2 })
}
function nodeDot(n) {
  if (n.status === '2') return 'ok'
  if (n.status === '1') return 'on'
  return 'off'
}
const phaseIndex = computed(() => {
  const i = phases.indexOf(activePhase.value)
  return i < 0 ? 0 : i
})
const phaseNodes = computed(() => nodes.value.filter((n) => (n.phase || '前期工作') === activePhase.value))
const curNode = computed(() => phaseNodes.value[activeNode.value] || {})
const attachFiles = computed(() => String(detail.value.attachment || '').split(/[,，;；]/).map((s) => s.trim()).filter(Boolean))
const finishRate = computed(() => {
  const list = months.value.filter((m) => m.finishRate !== null && m.finishRate !== undefined)
  if (!list.length) return '--'
  const v = Number(list[list.length - 1].finishRate)
  return Number.isFinite(v) ? v + '%' : '--'
})
const progressNum = computed(() => {
  const t = String(finishRate.value).replace('%', '')
  const v = Number(t)
  return Number.isFinite(v) && v > 0 ? Math.min(100, v) : 0
})
const payRate = computed(() => {
  const c = Number(detail.value.contractAmount || 0)
  const p = Number(detail.value.paidAmount || 0)
  if (!c || !p) return '--'
  return ((p / c) * 100).toFixed(1) + '%'
})

watch(phaseNodes, (list) => { if (activeNode.value >= list.length) activeNode.value = 0 })

function goBack() { router.push('/spec_project') }
function onMap() { ElMessage.success('正在加载关联地图（演示）') }
function noop() {}
function onPick(file, kind) {
  const name = file && file.name ? file.name : ''
  if (!name) return
  const box = kind === 'suggestion' ? suggestionFiles : basisFiles
  if (box.value.indexOf(name) < 0) box.value.push(name)
}

async function load() {
  const id = route.params.id
  try {
    detail.value = await crud.detail('spec/project', id)
  } catch (e) { detail.value = {} }
  try {
    nodes.value = await crud.list('spec/project-node', { projectId: id })
  } catch (e) { nodes.value = [] }
  try {
    months.value = await crud.list('spec/project-month', { projectId: id })
  } catch (e) { months.value = [] }
  const first = nodes.value.find((n) => (n.phase || '前期工作') === '前期工作' && n.status !== '2')
  if (first) activePhase.value = first.phase || '前期工作'
  const idx = phaseNodes.value.findIndex((n) => n.status !== '2')
  activeNode.value = idx < 0 ? 0 : idx
  if (curNode.value && curNode.value.nodeName) {
    suggestionFiles.value = curNode.value.suggestionFile ? [curNode.value.suggestionFile] : []
    basisFiles.value = curNode.value.basisFile ? [curNode.value.basisFile] : []
  }
}
async function loadUnits() {
  try {
    const list = await crud.list('spec/project')
    const set = []
    ;(list || []).forEach((c) => { if (c.buildUnit && set.indexOf(c.buildUnit) < 0) set.push(c.buildUnit) })
    buildUnits.value = set
  } catch (e) { buildUnits.value = [] }
}
watch([activePhase, activeNode], () => {
  const n = curNode.value || {}
  suggestionFiles.value = n.suggestionFile ? [n.suggestionFile] : []
  basisFiles.value = n.basisFile ? [n.basisFile] : []
})
onMounted(() => { load(); loadUnits() })
</script>

<style scoped>
.head-panel { display: flex; align-items: center; justify-content: space-between; padding: 14px 18px; }
.head-left { display: flex; align-items: center; gap: 12px; }
.back-btn { font-size: 14px; color: #4a5c78; }
.divider { width: 1px; height: 16px; background: #e3ebf6; }
.head-title { font-size: 16px; font-weight: 600; color: #1f2d3d; }
.body-panel { padding: 6px 20px 22px; }
.detail-tabs :deep(.el-tabs__header) { margin-bottom: 18px; }
.detail-tabs :deep(.el-tabs__item) { font-size: 15px; height: 46px; }
.detail-tabs :deep(.el-tabs__item.is-active) { color: #006fff; font-weight: 600; }
.detail-tabs :deep(.el-tabs__active-bar) { background: #006fff; height: 2.5px; }
.sec-title { position: relative; padding: 8px 14px; margin: 6px 0 16px; background: #f2f7ff; color: #1f2d3d; font-size: 14px; font-weight: 600; border-radius: 4px; }
.sec-title::before { content: '//'; position: absolute; left: 4px; color: #006fff; opacity: .45; }
.info-form :deep(.el-form-item) { margin-bottom: 16px; }
.info-form :deep(.el-form-item__label) { color: #5b6b82; }
.info-form :deep(.el-input.is-disabled .el-input__wrapper),
.info-form :deep(.el-textarea.is-disabled .el-textarea__inner) { background: #fff; box-shadow: 0 0 0 1px #e6edf7 inset; color: #1f2d3d; }
.info-form :deep(.el-input.is-disabled .el-input__inner) { color: #1f2d3d; -webkit-text-fill-color: #1f2d3d; }
.attach-empty { padding: 26px 0; text-align: center; color: #9aa8bd; font-size: 13px; border: 1px dashed #e6edf7; border-radius: 6px; }
.attach-list { display: flex; flex-direction: column; gap: 8px; }
.attach-row { display: flex; align-items: center; gap: 10px; padding: 8px 10px; background: #f8fbff; border: 1px solid #eaf1fb; border-radius: 6px; }
.attach-row .pdf, .file-row .pdf { padding: 2px 8px; border-radius: 4px; background: #fdecec; color: #f56c6c; font-size: 12px; }
.fname { color: #1f2d3d; font-size: 13px; }
.node-steps { margin: 4px 0 22px; }
.node-steps :deep(.el-step__title) { font-size: 14px; }
.node-steps :deep(.el-step__head.is-process) { color: #006fff; border-color: #006fff; }
.node-steps :deep(.el-step__title.is-process) { color: #006fff; font-weight: 600; }
.node-body { display: flex; gap: 22px; align-items: flex-start; }
.node-list { width: 250px; flex: 0 0 250px; border-right: 1px solid #eef3fa; padding-right: 12px; }
.node-card { display: flex; align-items: center; gap: 10px; padding: 13px 14px; border-radius: 6px; cursor: pointer; color: #4a5c78; font-size: 14px; }
.node-card:hover { background: #f6faff; }
.node-card.on { background: #eef5ff; color: #006fff; font-weight: 600; }
.dot { width: 8px; height: 8px; border-radius: 50%; background: #c8d4e6; flex: 0 0 8px; }
.dot.ok { background: #01b27b; }
.dot.on { background: #006fff; }
.dot.off { background: #c8d4e6; }
.node-content { flex: 1; min-width: 0; }
.node-field { display: flex; align-items: center; gap: 16px; margin-bottom: 20px; }
.node-field label { width: 92px; color: #5b6b82; font-size: 14px; text-align: right; }
.upload-grid { display: flex; gap: 26px; }
.upload-col { flex: 1; min-width: 0; }
.upload-label { font-size: 14px; color: #1f2d3d; margin-bottom: 10px; }
.upload-label .req { color: #f56c6c; font-style: normal; margin-right: 3px; }
.upload-box { width: 100%; }
.upload-box :deep(.el-upload) { display: block; width: 100%; }
.upload-inner { width: 100%; box-sizing: border-box; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; height: 150px; border: 1px dashed #d8e2f0; border-radius: 8px; background: #fcfdff; transition: all .2s; }
.upload-inner:hover { border-color: #006fff; background: #f7fbff; }
.cloud { font-size: 30px; color: #8ea6c4; }
.upload-tip { color: #6b7a90; font-size: 13px; }
.upload-hint { margin-top: 8px; color: #9aa8bd; font-size: 12px; }
.file-tags { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px; }
.file-tags .tag { padding: 2px 8px; border-radius: 4px; background: #eef5ff; color: #006fff; font-size: 12px; }
.month-top { display: flex; gap: 18px; align-items: stretch; margin-bottom: 20px; }
.stat-cards { display: flex; gap: 16px; flex: 0 0 auto; }
.stat-card { width: 210px; padding: 18px 20px; border: 1px solid #eaf1fb; border-radius: 8px; background: #fbfdff; }
.sc-label { color: #6b7a90; font-size: 13px; }
.sc-value { margin-top: 10px; font-size: 24px; font-weight: 600; color: #1f2d3d; }
.progress-card { flex: 1; min-width: 0; padding: 18px 20px; border: 1px solid #eaf1fb; border-radius: 8px; background: #fbfdff; }
.pc-head { display: flex; align-items: baseline; justify-content: space-between; margin-bottom: 16px; }
.pc-title { font-size: 16px; font-weight: 600; color: #1f2d3d; }
.pc-num { color: #006fff; font-size: 20px; font-weight: 600; }
.table-block { margin-bottom: 18px; }
.month-table :deep(th.el-table__cell) { background: #f7fafe; color: #4a5c78; font-weight: 600; }
.tb-empty { display: block; padding: 26px 0; color: #9aa8bd; font-size: 13px; }
</style>
