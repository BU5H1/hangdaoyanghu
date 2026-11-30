<template>
  <div class="page-wrap">
    <div class="tt-head">
      <span class="bar"></span>
      <h3>养护作业</h3>
      <span class="sub">设标 · 巡检 · 保养 · 维修 · 移位 · 恢复 · 抢修 · 撤除</span>
      <span class="sp"></span>
    </div>


    <div class="panel filter-panel">
      <div class="filter-bar">
        <div class="fb-item">
          <span class="fb-label">航标</span>
          <el-input v-model="q.beacon" class="fb-ctrl" placeholder="编码或名称" clearable />
        </div>
        <div class="fb-item">
          <span class="fb-label">来源</span>
          <el-select v-model="q.source" class="fb-ctrl" placeholder="全部" clearable>
            <el-option v-for="s in WORK_SOURCE" :key="s" :label="s" :value="s" />
          </el-select>
        </div>
        <div class="fb-item">
          <span class="fb-label">作业类型</span>
          <el-select v-model="q.type" class="fb-ctrl" placeholder="全部" clearable>
            <el-option v-for="t in WORK_TYPE" :key="t" :label="t" :value="t" />
          </el-select>
        </div>
        <div class="fb-item">
          <span class="fb-label">责任单位</span>
          <el-select v-model="q.unit" class="fb-ctrl" placeholder="全部" clearable>
            <el-option v-for="u in UNITS" :key="u" :label="u" :value="u" />
          </el-select>
        </div>
        <div class="fb-item">
          <span class="fb-label">计划日期</span>
          <el-date-picker v-model="q.planRange" class="fb-ctrl" type="daterange" value-format="YYYY-MM-DD" start-placeholder="起" end-placeholder="止" />
        </div>
        <div class="fb-item">
          <span class="fb-label">实际日期</span>
          <el-date-picker v-model="q.actualRange" class="fb-ctrl" type="daterange" value-format="YYYY-MM-DD" start-placeholder="起" end-placeholder="止" />
        </div>
        <div class="fb-item">
          <span class="fb-label">状态</span>
          <el-select v-model="q.status" class="fb-ctrl" placeholder="全部" clearable>
            <el-option v-for="s in WORK_STATUS" :key="s.value" :label="s.label" :value="s.value" />
          </el-select>
        </div>
        <div class="fb-actions">
          <el-button type="primary" @click="page = 1"><el-icon><Search /></el-icon> 查询</el-button>
          <el-button @click="reset"><el-icon><Refresh /></el-icon> 重置</el-button>
        </div>
      </div>
    </div>

    <div class="panel table-panel">
      <div class="panel-head">
        <span class="t">工单列表</span>
        <el-button v-if="can('orderCreate')" type="primary" size="small" style="margin-left: 6px" @click="createDialog = true">
          <el-icon><Plus /></el-icon> 新建工单
        </el-button>
        <el-button size="small" @click="refresh"><el-icon><Refresh /></el-icon> 刷新</el-button>
        <span class="sp"></span>
        <span class="muted">共 {{ filtered.length }} 条</span>
      </div>
      <el-table :data="paged" size="small" border class="dense-table" height="calc(100vh - 470px)" @row-dblclick="openDetail">
        <el-table-column label="工单号" width="152">
          <template #default="{ row }">
            <span class="mono inline-link" @click="openDetail(row)">{{ row.id }}</span>
            <el-tag v-if="row.source === '预警派单' || row.source === '巡查转单'" size="small" type="warning" style="margin-left: 4px">
              {{ row.source === '预警派单' ? '预警' : '巡查' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="航标" min-width="168">
          <template #default="{ row }">
            <div>{{ row.beaconName }}</div>
            <div class="muted mono" style="font-size: 12px">{{ row.beaconNo }}</div>
          </template>
        </el-table-column>
        <el-table-column prop="type" label="作业类型" width="104" />
        <el-table-column label="计划 / 实际" width="152">
          <template #default="{ row }">
            <div :class="{ late: isLate(row) }">{{ row.planStart ? row.planStart.slice(0, 10) : '—' }}</div>
            <div class="muted">{{ row.actualStart ? row.actualStart.slice(0, 10) : '—' }}</div>
          </template>
        </el-table-column>
        <el-table-column label="人员 / 船舶" width="150">
          <template #default="{ row }">
            <div>{{ row.crew && row.crew.length ? row.crew.join('、') : '—' }}</div>
            <div class="muted">{{ row.vessel || '—' }}</div>
          </template>
        </el-table-column>
        <el-table-column label="关联预警" width="152">
          <template #default="{ row }">
            <span v-if="row.warningId" class="inline-link mono" style="font-size: 12px" @click="gotoWarning(row.warningId)">
              {{ row.warningId }}
            </span>
            <span v-else class="muted">—</span>
          </template>
        </el-table-column>
        <el-table-column label="进度" width="126">
          <template #default="{ row }">
            <el-progress :percentage="orderProgress(row)" :stroke-width="10" :status="row.status === 'voided' ? 'exception' : undefined" />
          </template>
        </el-table-column>
        <el-table-column label="状态" width="96">
          <template #default="{ row }">
            <el-tag size="small" :type="dTag(dTone('WORK_STATUS', row.status))">{{ dLabel('WORK_STATUS', row.status) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="验收" width="102">
          <template #default="{ row }">
            <el-tag v-if="row.acceptance && row.acceptance.status === 'passed'" size="small" type="success">已验收</el-tag>
            <el-tag v-else-if="row.acceptance && row.acceptance.status === 'returned'" size="small" type="danger">已退回</el-tag>
            <span v-else class="muted">—</span>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="192" fixed="right">
          <template #default="{ row }">
            <el-button text size="small" @click="openDetail(row)">查看</el-button>
            <el-button v-if="row.status === 'draft' && can('orderCreate')" text size="small" @click="openDetail(row)">编辑</el-button>
            <el-button v-if="row.status === 'draft' && can('orderCreate')" text size="small" @click="doSubmit(row)">提交</el-button>
            <el-button v-if="row.status === 'executing' && can('feedback')" text size="small" @click="openDetail(row)">填报</el-button>
            <el-button v-if="row.status === 'toAccept' && can('orderAccept')" text size="small" @click="openAccept(row)">验收</el-button>
            <el-button v-if="(row.status === 'draft' || row.status === 'dispatched') && can('orderCreate')" text size="small" type="danger" @click="openVoid(row)">
              作废
            </el-button>
          </template>
        </el-table-column>
      </el-table>
      <el-pagination
        v-model:current-page="page"
        v-model:page-size="size"
        :total="filtered.length"
        :page-sizes="[10, 20, 50]"
        layout="total, sizes, prev, pager, next"
        style="margin-top: 10px; justify-content: flex-end"
      />
    </div>

    <!-- 新建工单 -->
    <el-dialog v-model="createDialog" title="新建养护工单" width="620px">
      <el-form label-width="96px">
        <el-form-item label="航标" required>
          <el-select v-model="createForm.beaconId" filterable style="width: 100%" placeholder="选择航标">
            <el-option v-for="b in BEACONS" :key="b.id" :label="`${b.name}（${b.code}）`" :value="b.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="作业类型" required>
          <el-select v-model="createForm.type" style="width: 100%" placeholder="选择作业类型">
            <el-option v-for="t in WORK_TYPE" :key="t" :label="t" :value="t" />
          </el-select>
        </el-form-item>
        <el-form-item label="来源">
          <el-select v-model="createForm.source" style="width: 100%">
            <el-option v-for="s in WORK_SOURCE" :key="s" :label="s" :value="s" />
          </el-select>
        </el-form-item>
        <el-form-item label="计划时间" required>
          <el-date-picker v-model="createForm.planRange" type="daterange" value-format="YYYY-MM-DD" start-placeholder="开始" end-placeholder="结束" style="width: 100%" />
        </el-form-item>
        <el-form-item label="执行单位" required>
          <el-select v-model="createForm.unit" style="width: 100%" placeholder="选择执行单位">
            <el-option v-for="u in UNITS" :key="u" :label="u" :value="u" />
          </el-select>
        </el-form-item>
        <el-form-item label="班组人员">
          <el-select v-model="createForm.crew" multiple filterable style="width: 100%" placeholder="选择人员">
            <el-option v-for="c in CREW" :key="c" :label="c" :value="c" />
          </el-select>
        </el-form-item>
        <el-form-item label="作业内容">
          <el-input v-model="createForm.content" type="textarea" :rows="2" placeholder="作业要求" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="createDialog = false">取消</el-button>
        <el-button type="primary" @click="doCreate">创建草稿</el-button>
      </template>
    </el-dialog>

    <!-- 验收 -->
    <el-dialog v-model="acceptDialog" title="工单验收" width="520px">
      <div v-if="current" class="kv">
        <span class="k">工单</span><span class="v"><span class="mono">{{ current.id }}</span> · {{ current.type }}</span>
        <span class="k">航标</span><span class="v">{{ current.beaconName }}（{{ current.beaconNo }}）</span>
        <span class="k">作业结果</span><span class="v">{{ current.result || '—' }}</span>
      </div>
      <el-form style="margin-top: 12px" label-width="86px">
        <el-form-item label="验收意见"><el-input v-model="acceptNote" type="textarea" :rows="2" placeholder="选填" /></el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="acceptDialog = false">取消</el-button>
        <el-button @click="doAccept(false)">退回</el-button>
        <el-button type="primary" @click="doAccept(true)">通过并归档</el-button>
      </template>
    </el-dialog>

    <!-- 作废 -->
    <el-dialog v-model="voidDialog" title="作废工单" width="480px">
      <el-form label-width="86px">
        <el-form-item label="作废原因" required>
          <el-input v-model="voidReason" type="textarea" :rows="2" placeholder="必填" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="voidDialog = false">取消</el-button>
        <el-button type="primary" @click="doVoid">确认作废</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { computed, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import {
  BEACONS,
  CREW,
  MAINT_ORDERS,
  UNITS,
  WORK_SOURCE,
  WORK_STATUS,
  WORK_TYPE,
  acceptOrder,
  createOrder,
  dLabel,
  dTag,
  dTone,
  orderProgress,
  submitOrder,
  useBeaconRole,
  voidOrder
} from '../mock/beacon-ops'

const router = useRouter()
const { can } = useBeaconRole()

const q = reactive({ beacon: '', source: '', type: '', unit: '', planRange: [], actualRange: [], status: '' })
const page = ref(1)
const size = ref(10)
const tick = ref(0)

const filtered = computed(() => {
  void tick.value
  return MAINT_ORDERS.filter((o) => {
    if (q.beacon && !(o.beaconName.includes(q.beacon) || o.beaconNo.includes(q.beacon))) return false
    if (q.source && o.source !== q.source) return false
    if (q.type && o.type !== q.type) return false
    if (q.unit && o.unit !== q.unit) return false
    if (q.status && o.status !== q.status) return false
    if (q.planRange && q.planRange.length === 2 && o.planStart) {
      const d = o.planStart.slice(0, 10)
      if (d < q.planRange[0] || d > q.planRange[1]) return false
    }
    if (q.actualRange && q.actualRange.length === 2) {
      const d = (o.actualStart || '').slice(0, 10)
      if (!d || d < q.actualRange[0] || d > q.actualRange[1]) return false
    }
    return true
  })
})

const paged = computed(() => filtered.value.slice((page.value - 1) * size.value, page.value * size.value))

function refresh() {
  tick.value++
  ElMessage.success('已刷新')
}

function reset() {
  q.beacon = ''
  q.source = ''
  q.type = ''
  q.unit = ''
  q.planRange = []
  q.actualRange = []
  q.status = ''
  page.value = 1
}

function isLate(o) {
  if (!o.planEnd || o.status === 'archived' || o.status === 'voided') return false
  const end = new Date(o.planEnd.replace(/-/g, '/')).getTime()
  return end < Date.now()
}

function openDetail(row) {
  router.push(`/maintenance-detail/${row.id}`)
}

function gotoWarning(id) {
  router.push(`/beacon-event/${id}`)
}

const createDialog = ref(false)
const createForm = reactive({ beaconId: '', type: '', source: '主动发起', planRange: [], unit: '', crew: [], content: '' })

function doCreate() {
  if (!createForm.beaconId || !createForm.type || !createForm.unit) {
    ElMessage.warning('航标、作业类型与执行单位必填')
    return
  }
  if (!createForm.planRange || createForm.planRange.length !== 2) {
    ElMessage.warning('计划时间必填')
    return
  }
  const o = createOrder({
    beaconId: createForm.beaconId,
    type: createForm.type,
    source: createForm.source,
    planStart: createForm.planRange[0] + ' 00:00:00',
    planEnd: createForm.planRange[1] + ' 23:59:59',
    unit: createForm.unit,
    crew: [...createForm.crew],
    content: createForm.content
  })
  createDialog.value = false
  ElMessage.success(`工单 ${o.id} 已创建（草稿）`)
  router.push(`/maintenance-detail/${o.id}`)
}

const current = ref(null)
const acceptDialog = ref(false)
const acceptNote = ref('')
const voidDialog = ref(false)
const voidReason = ref('')

function openAccept(row) {
  current.value = row
  acceptNote.value = ''
  acceptDialog.value = true
}

function doAccept(pass) {
  acceptOrder(current.value.id, pass, acceptNote.value)
  acceptDialog.value = false
  ElMessage.success(pass ? '工单已验收并归档' : '已退回执行')
}

function doSubmit(row) {
  submitOrder(row.id)
  ElMessage.success('工单已提交，进入待执行')
}

function openVoid(row) {
  current.value = row
  voidReason.value = ''
  voidDialog.value = true
}

function doVoid() {
  if (!voidReason.value.trim()) {
    ElMessage.warning('作废原因必填')
    return
  }
  voidOrder(current.value.id, voidReason.value)
  voidDialog.value = false
  ElMessage.success('工单已作废')
}
</script>

<style scoped>
.late { color: #e04a4a; font-weight: 600; }

.filter-bar { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px 16px; align-items: center; }
.fb-item { display: flex; align-items: center; gap: 8px; min-width: 0; }
.fb-label { flex: 0 0 56px; text-align: right; font-size: 13px; color: #4a5c73; white-space: nowrap; }
.fb-ctrl { flex: 1 1 auto; min-width: 0; width: 100%; }
.fb-actions { display: flex; align-items: center; justify-content: flex-end; gap: 8px; }
.filter-bar :deep(.el-select__wrapper),
.filter-bar :deep(.el-input__wrapper) { min-height: 32px; }
.filter-bar :deep(.el-date-editor.el-input__wrapper) { padding: 0 8px; }
/* 窄屏（<1520px）四列排不下完整日期区间，退两列 */
@media (max-width: 1519px) {
  .filter-bar { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
</style>
