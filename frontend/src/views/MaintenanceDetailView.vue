<template>
  <div class="page-wrap" v-if="order">
    <div class="tt-head" style="flex-wrap: wrap">
      <span class="bar"></span>
      <h3><span class="mono">{{ order.id }}</span> · {{ order.beaconNo }} {{ order.type }}</h3>
      <el-tag size="small" :type="dTag(dTone('WORK_STATUS', order.status))">{{ dLabel('WORK_STATUS', order.status) }}</el-tag>
      <span class="sp"></span>
      <el-button text @click="router.push('/maintenance')"><el-icon><Back /></el-icon> 返回</el-button>
      <el-dropdown trigger="click" style="margin-left: 8px">
        <el-button size="small">更多<el-icon class="el-icon--right"><ArrowDown /></el-icon></el-button>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item :disabled="order.status !== 'draft' && order.status !== 'dispatched'" @click="openVoid">作废</el-dropdown-item>
            <el-dropdown-item :disabled="order.status !== 'archived'" @click="correct">更正（生成新版本）</el-dropdown-item>
            <el-dropdown-item @click="print">打印</el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
    </div>

    <div class="panel" style="margin-bottom: 12px">
      <div style="display: flex; flex-wrap: wrap; gap: 22px; font-size: 13px; align-items: center">
        <div>
          <span class="muted">航标：</span>
          <span class="inline-link" @click="router.push('/biz_beacon')">{{ order.beaconName }}（{{ order.beaconNo }}）</span>
        </div>
        <div>
          <span class="muted">来源：</span>
          <template v-if="order.sourceId">
            <span class="inline-link" @click="router.push(`/beacon-event/${order.sourceId}`)">{{ order.source }} · {{ order.sourceId }}</span>
          </template>
          <template v-else>{{ order.source }}</template>
        </div>
        <div class="muted">责任单位：{{ order.unit }}</div>
        <div v-if="order.voidInfo" style="color: #e04a4a">已作废：{{ order.voidInfo.reason }}</div>
      </div>
    </div>

    <div v-if="missing.length || missingBasis.length" class="notice bad" style="margin-bottom: 12px">
      <span>
        提交前请补齐：{{ missing.length ? '凭证 ' + missing.join('、') : '' }}{{ missing.length && missingBasis.length ? '；' : '' }}{{ missingBasis.length ? '变更依据 ' + missingBasis.map((c) => c.field).join('、') : '' }}
      </span>
    </div>

    <!-- ① 任务信息 -->
    <div class="panel">
      <div class="panel-head">
        <span class="t">任务信息</span>
        <span class="sp"></span>
        <span class="muted">{{ editable ? '草稿可编辑' : '非草稿状态只读' }}</span>
      </div>
      <el-form :model="form" label-width="96px" :disabled="!editable">
        <div class="duo">
          <el-form-item label="作业类型">
            <el-select v-model="form.type" style="width: 100%">
              <el-option v-for="t in WORK_TYPE" :key="t" :label="t" :value="t" />
            </el-select>
          </el-form-item>
          <el-form-item label="执行单位">
            <el-select v-model="form.unit" style="width: 100%">
              <el-option v-for="u in UNITS" :key="u" :label="u" :value="u" />
            </el-select>
          </el-form-item>
          <el-form-item label="班组人员">
            <el-select v-model="form.crew" multiple style="width: 100%">
              <el-option v-for="c in CREW" :key="c" :label="c" :value="c" />
            </el-select>
          </el-form-item>
          <el-form-item label="船舶">
            <el-select v-model="form.vessel" clearable style="width: 100%">
              <el-option v-for="v in VESSELS" :key="v" :label="v" :value="v" />
            </el-select>
          </el-form-item>
          <el-form-item label="计划时间">
            <div>{{ order.planStart }} ~ {{ order.planEnd }}</div>
          </el-form-item>
          <el-form-item label="期限">
            <el-date-picker v-model="form.deadline" type="date" value-format="YYYY-MM-DD" style="width: 100%" />
          </el-form-item>
        </div>
      </el-form>
    </div>

    <!-- ② 现场执行 -->
    <div class="panel">
      <div class="panel-head">
        <span class="t">现场执行</span>
        <span class="sp"></span>
        <span v-if="needExecutionTime" class="muted">执行时间必填</span>
      </div>
      <el-form :model="form" label-width="96px">
        <div class="duo">
          <el-form-item label="开始时间" required>
            <el-date-picker v-model="form.actualStart" type="datetime" value-format="YYYY-MM-DD HH:mm:ss" :disabled="!canFill" style="width: 100%" />
          </el-form-item>
          <el-form-item label="结束时间">
            <el-date-picker v-model="form.actualEnd" type="datetime" value-format="YYYY-MM-DD HH:mm:ss" :disabled="!canFill" style="width: 100%" />
          </el-form-item>
        </div>
        <el-form-item label="作业内容">
          <el-input v-model="form.content" type="textarea" :rows="2" :disabled="!canFill" placeholder="现场作业内容" />
        </el-form-item>
        <el-form-item label="作业结果">
          <el-input v-model="form.result" type="textarea" :rows="2" :disabled="!canFill" placeholder="作业结果" />
        </el-form-item>
        <el-form-item label="附件">
          <div style="width: 100%">
            <div v-for="(a, i) in order.attachments" :key="i" class="upload-item" :class="a.status">
              <span class="nm">{{ a.name }}</span>
              <span class="muted">{{ a.kind }} · {{ a.size }}</span>
              <el-tag size="small" :type="dTag(dTone('UPLOAD_STATUS', a.status))">{{ dLabel('UPLOAD_STATUS', a.status) }}</el-tag>
              <span class="sp"></span>
              <el-button v-if="a.status === 'failed'" text size="small" @click="retry(a)">重传</el-button>
              <el-button v-if="canFill && a.status !== 'deleted'" text size="small" @click="a.status = 'deleted'">删除</el-button>
            </div>
            <div v-if="!order.attachments || !order.attachments.length" class="hint">暂无附件</div>
            <el-button v-if="canFill" size="small" style="margin-top: 6px" @click="addAttachment">
              <el-icon><Upload /></el-icon> 添加附件
            </el-button>
            <div class="hint">按作业类型校验必要凭证：{{ (SUBMIT_REQUIREMENTS[order.type] || []).join('、') || '无强制要求' }}</div>
          </div>
        </el-form-item>
      </el-form>
    </div>

    <!-- ③ 器材明细 -->
    <div class="panel">
      <div class="panel-head">
        <span class="t">器材明细</span>
        <span class="sp"></span>
        <el-button v-if="canFill" size="small" @click="addMaterial">新增器材</el-button>
      </div>
      <el-table :data="order.materials || []" size="small" border class="dense-table">
        <el-table-column label="编码" width="120">
          <template #default="{ row }">
            <el-select v-model="row.code" size="small" filterable :disabled="!canFill" @change="(v) => onMaterialPick(row, v)">
              <el-option v-for="m in MATERIALS" :key="m.code" :label="m.code" :value="m.code" />
            </el-select>
          </template>
        </el-table-column>
        <el-table-column label="名称" min-width="150">
          <template #default="{ row }">
            <el-input v-model="row.name" size="small" :disabled="!canFill" />
          </template>
        </el-table-column>
        <el-table-column label="规格" width="128">
          <template #default="{ row }">
            <el-input v-model="row.spec" size="small" :disabled="!canFill" />
          </template>
        </el-table-column>
        <el-table-column label="数量" width="104">
          <template #default="{ row }">
            <el-input-number v-model="row.qty" size="small" :min="1" :disabled="!canFill" :controls="false" style="width: 88px" />
          </template>
        </el-table-column>
        <el-table-column prop="unit" label="单位" width="70" />
        <el-table-column label="关联凭证" min-width="150">
          <template #default="{ row }">
            <el-input v-model="row.voucher" size="small" :disabled="!canFill" placeholder="领用单号 / 凭证" />
          </template>
        </el-table-column>
        <el-table-column v-if="canFill" label="" width="66">
          <template #default="{ $index }">
            <el-button text size="small" type="danger" @click="order.materials.splice($index, 1)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
      <div v-if="stockHint" class="hint warn">{{ stockHint }}</div>
    </div>

    <!-- ④ 变更记录 -->
    <div class="panel">
      <div class="panel-head">
        <span class="t">变更记录</span>
        <span class="sp"></span>
        <el-button v-if="canFill" size="small" @click="addChange">新增变更</el-button>
      </div>
      <el-table :data="order.changes || []" size="small" border class="dense-table">
        <el-table-column label="变更字段" width="126">
          <template #default="{ row }">
            <el-select v-model="row.field" size="small" :disabled="!canFill">
              <el-option label="位置" value="position" />
              <el-option label="灯质灯色" value="light" />
              <el-option label="器材" value="material" />
            </el-select>
          </template>
        </el-table-column>
        <el-table-column label="变更前" min-width="140">
          <template #default="{ row }"><el-input v-model="row.before" size="small" :disabled="!canFill" /></template>
        </el-table-column>
        <el-table-column label="变更后" min-width="140">
          <template #default="{ row }"><el-input v-model="row.after" size="small" :disabled="!canFill" /></template>
        </el-table-column>
        <el-table-column label="生效依据" min-width="170">
          <template #default="{ row }">
            <el-input v-model="row.basis" size="small" :disabled="!canFill" :class="{ 'basis-missing': !row.basis }" placeholder="必填" />
          </template>
        </el-table-column>
        <el-table-column v-if="canFill" label="" width="66">
          <template #default="{ $index }">
            <el-button text size="small" type="danger" @click="order.changes.splice($index, 1)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
      <div v-if="!order.changes || !order.changes.length" class="hint">本次作业无属性变更</div>
    </div>

    <!-- 履历 -->
    <div v-if="order.history && order.history.length" class="panel">
      <div class="panel-head"><span class="t">版本履历</span></div>
      <el-timeline>
        <el-timeline-item v-for="(h, i) in order.history" :key="i" :timestamp="`v${h.version} · ${h.at}`">
          <div>{{ h.summary }} · {{ h.operator }}</div>
        </el-timeline-item>
      </el-timeline>
    </div>

    <div class="panel stage-acts">
      <template v-if="order.status === 'draft'">
        <el-button v-if="can('orderCreate')" type="primary" @click="save">保存草稿</el-button>
        <el-button v-if="can('orderCreate')" @click="doSubmit">提交</el-button>
      </template>
      <template v-else-if="order.status === 'dispatched'">
        <el-button v-if="can('orderCreate') || can('feedback')" type="primary" @click="doStart">开始执行</el-button>
        <el-button v-if="can('orderCreate')" @click="openVoid">作废</el-button>
      </template>
      <template v-else-if="order.status === 'executing'">
        <el-button v-if="can('feedback')" type="primary" @click="save">保存填报</el-button>
        <el-button v-if="can('feedback')" @click="doSubmitAccept">提交验收</el-button>
      </template>
      <template v-else-if="order.status === 'toAccept'">
        <el-button v-if="can('orderAccept')" type="primary" @click="acceptPass">通过</el-button>
        <el-button v-if="can('orderAccept')" @click="acceptDialog = true">退回</el-button>
      </template>
      <template v-else-if="order.status === 'archived'">
        <span class="hint">工单已归档，生效属性已写入航标履历。</span>
        <el-button v-if="can('replaceApply')" @click="router.push('/replacements')">发起更换</el-button>
      </template>
      <template v-else>
        <span class="hint">工单已作废：{{ order.voidInfo && order.voidInfo.reason }}</span>
      </template>
    </div>

    <!-- 退回 -->
    <el-dialog v-model="acceptDialog" title="退回工单" width="480px">
      <el-input v-model="returnNote" type="textarea" :rows="3" placeholder="退回理由（必填）" />
      <template #footer>
        <el-button @click="acceptDialog = false">取消</el-button>
        <el-button type="primary" @click="acceptReturn">退回</el-button>
      </template>
    </el-dialog>

    <!-- 作废 -->
    <el-dialog v-model="voidDialog" title="作废工单" width="480px">
      <el-input v-model="voidReason" type="textarea" :rows="3" placeholder="作废原因（必填）" />
      <template #footer>
        <el-button @click="voidDialog = false">取消</el-button>
        <el-button type="primary" @click="doVoid">确认作废</el-button>
      </template>
    </el-dialog>
  </div>

  <div v-else class="page-wrap">
    <div class="panel empty-box">
      <div>未找到该养护工单</div>
      <div><el-button text @click="router.push('/maintenance')">返回养护作业</el-button></div>
    </div>
  </div>
</template>

<script setup>
import { computed, reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  CREW,
  MAINT_ORDERS,
  MATERIALS,
  SUBMIT_REQUIREMENTS,
  UNITS,
  VESSELS,
  WORK_TYPE,
  acceptOrder,
  dLabel,
  dTag,
  dTone,
  missingAttachments,
  missingChangesBasis,
  orderById,
  saveOrderFill,
  startOrder,
  submitAccept,
  submitOrder,
  useBeaconRole,
  voidOrder
} from '../mock/beacon-ops'

const route = useRoute()
const router = useRouter()
const { can } = useBeaconRole()

const order = computed(() => MAINT_ORDERS.find((o) => o.id === route.params.id) || orderById(route.params.id) || null)
const editable = computed(() => order.value && order.value.status === 'draft')
const canFill = computed(() => order.value && (order.value.status === 'draft' || order.value.status === 'executing' || order.value.status === 'dispatched'))
const needExecutionTime = computed(() => !!order.value && ['设标', '移位调整', '撤除', '失常恢复', '应急抢修'].indexOf(order.value.type) >= 0)

const form = reactive({
  type: '',
  unit: '',
  crew: [],
  vessel: '',
  deadline: '',
  actualStart: '',
  actualEnd: '',
  content: '',
  result: ''
})

watch(
  order,
  (o) => {
    if (!o) return
    form.type = o.type
    form.unit = o.unit
    form.crew = [...(o.crew || [])]
    form.vessel = o.vessel || ''
    form.deadline = o.deadline || ''
    form.actualStart = o.actualStart || ''
    form.actualEnd = o.actualEnd || ''
    form.content = o.content || ''
    form.result = o.result || ''
  },
  { immediate: true }
)

const missing = computed(() => (order.value ? missingAttachments(order.value) : []))
const missingBasis = computed(() => (order.value ? missingChangesBasis(order.value) : []))

const stockHint = computed(() => {
  if (!order.value || !order.value.materials) return ''
  const over = order.value.materials.filter((m) => {
    const s = MATERIALS.find((x) => x.code === m.code)
    return s && m.qty > s.stock
  })
  return over.length ? '以下器材超出库存（不阻断提交）：' + over.map((m) => m.name + '×' + m.qty).join('、') : ''
})

const acceptDialog = ref(false)
const returnNote = ref('')
const voidDialog = ref(false)
const voidReason = ref('')

function patchFields() {
  return {
    type: form.type,
    unit: form.unit,
    crew: [...form.crew],
    vessel: form.vessel,
    deadline: form.deadline,
    actualStart: form.actualStart,
    actualEnd: form.actualEnd,
    content: form.content,
    result: form.result
  }
}

function save() {
  saveOrderFill(order.value.id, patchFields())
  ElMessage.success('已保存')
}

function validateSubmit() {
  const o = order.value
  const errs = []
  if (!o.type) errs.push('作业类型')
  if (!o.unit) errs.push('执行单位')
  if (!o.planStart) errs.push('计划时间')
  if (!o.beaconId) errs.push('航标')
  if (!o.materials || !o.materials.length) errs.push('器材明细')
  if (o.materials && o.materials.some((m) => !m.qty || m.qty <= 0)) errs.push('器材数量需为正数')
  if (missing.value.length) errs.push('必要凭证（' + missing.value.join('、') + '）')
  if (missingBasis.value.length) errs.push('变更依据')
  if (needExecutionTime.value && !form.actualStart) errs.push('执行开始时间')
  if (form.actualStart && form.actualEnd && form.actualStart > form.actualEnd) errs.push('开始时间不得晚于结束时间')
  return errs
}

function doSubmit() {
  const errs = validateSubmit()
  if (errs.length) {
    ElMessage.error('请补齐：' + errs.join('、') + `（共 ${errs.length} 项）`)
    return
  }
  saveOrderFill(order.value.id, patchFields())
  submitOrder(order.value.id)
  ElMessage.success('工单已提交，进入待执行')
}

function doStart() {
  if (needExecutionTime.value && !form.actualStart) {
    ElMessage.warning('请先填写执行开始时间')
    return
  }
  saveOrderFill(order.value.id, patchFields())
  startOrder(order.value.id)
  ElMessage.success('已开始执行')
}

function doSubmitAccept() {
  const errs = validateSubmit()
  if (errs.length) {
    ElMessage.error('提交验收前请补齐：' + errs.join('、'))
    return
  }
  saveOrderFill(order.value.id, patchFields())
  submitAccept(order.value.id, { actualEnd: form.actualEnd })
  ElMessage.success('工单已提交验收')
}

function acceptPass() {
  acceptOrder(order.value.id, true, '验收通过')
  ElMessage.success('工单已通过验收并归档')
}

function acceptReturn() {
  if (!returnNote.value.trim()) {
    ElMessage.warning('退回理由必填')
    return
  }
  acceptOrder(order.value.id, false, returnNote.value)
  acceptDialog.value = false
  ElMessage.success('已退回执行')
}

function openVoid() {
  voidReason.value = ''
  voidDialog.value = true
}

function doVoid() {
  if (!voidReason.value.trim()) {
    ElMessage.warning('作废原因必填')
    return
  }
  voidOrder(order.value.id, voidReason.value)
  voidDialog.value = false
  ElMessage.success('工单已作废')
}

function correct() {
  ElMessageBox.alert('更正将生成新版本，原单标记为已更正（replacedBy），历史记录保留。', '更正工单', { confirmButtonText: '知道了' })
}

function print() {
  ElMessage.info('打印任务已发送（演示）')
}

function retry(a) {
  a.status = 'uploaded'
  ElMessage.success('已重传：' + a.name)
}

function addAttachment() {
  order.value.attachments = order.value.attachments || []
  order.value.attachments.push({ name: `现场记录_${order.value.attachments.length + 1}.jpg`, kind: '现场照片', status: 'uploaded', size: '1.2 MB' })
}

function addMaterial() {
  order.value.materials = order.value.materials || []
  order.value.materials.push({ code: '', name: '', spec: '', qty: 1, unit: '件', voucher: '' })
}

function onMaterialPick(row, code) {
  const m = MATERIALS.find((x) => x.code === code)
  if (m) {
    row.name = m.name
    row.spec = m.spec
    row.unit = m.unit
  }
}

function addChange() {
  order.value.changes = order.value.changes || []
  order.value.changes.push({ field: 'position', before: '', after: '', basis: '' })
}
</script>

<style scoped>
.basis-missing :deep(.el-input__inner) { border-color: #f56c6c; }
</style>
