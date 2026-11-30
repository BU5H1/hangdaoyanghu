<template>
  <div class="page-wrap" v-if="ev">
    <div class="tt-head" style="flex-wrap: wrap">
      <span class="bar"></span>
      <h3>
        <span class="mono">{{ ev.id }}</span> · {{ ev.type }}
      </h3>
      <el-tag size="small" :type="dTag(dTone('ALARM_LEVEL', ev.level))">{{ dLabel('ALARM_LEVEL', ev.level) }}</el-tag>
      <el-tag size="small" effect="plain" :type="dTag(dTone('ALARM_STATUS', ev.status))">
        {{ dLabel('ALARM_STATUS', ev.status) }}
      </el-tag>
      <span class="sp"></span>
      <el-button text @click="backend"><el-icon><Back /></el-icon> 返回</el-button>
      <el-dropdown trigger="click" style="margin-left: 8px">
        <el-button size="small">更多<el-icon class="el-icon--right"><ArrowDown /></el-icon></el-button>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item @click="copyId">复制事件编号</el-dropdown-item>
            <el-dropdown-item @click="rawPayload">查看原始报文</el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
    </div>

    <div class="panel" style="margin-bottom: 12px">
      <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 14px">
        <div>
          <span class="muted">航标：</span>
          <span class="inline-link" @click="gotoBeacon">{{ ev.beaconName }}（{{ ev.beaconNo }}）</span>
        </div>
        <div v-if="ev.sourceLabel || ev.external">
          <span class="muted">来源：</span>
          <el-tag size="small" :type="ev.external ? 'warning' : 'info'">
            {{ ev.external ? ev.sourceLabel || '外部接入 · 只读' : ev.source }}
          </el-tag>
        </div>
        <div class="muted">责任单位：{{ ev.unit }}</div>
      </div>
      <div style="display: flex; flex-wrap: wrap; gap: 26px; margin-top: 12px; font-size: 13px">
        <div><span class="muted">首发时间</span> <b>{{ ev.firstAt }}</b></div>
        <div><span class="muted">最近发生</span> <b>{{ ev.lastAt }}</b></div>
        <div><span class="muted">累计次数</span> <b>{{ ev.count }}</b></div>
        <div v-if="ev.recoveredAt"><span class="muted">恢复时长</span> <b>{{ fmtDuration(ev.recoveryMinutes * 60000) }}</b></div>
        <div v-else><span class="muted">恢复状态</span> <b>未恢复</b></div>
      </div>
      <div v-if="ev.merged" class="notice warn" style="margin: 12px 0 0">
        <span>该事件为持续事件，已合并 {{ ev.count }} 次触发，可展开查看全部证据</span>
      </div>
      <div v-if="ev.external" class="notice warn" style="margin: 10px 0 0">
        <span>该事件由外部系统接入，证据只读；同步时间 {{ ev.sourceLabel }}</span>
      </div>
    </div>

    <div class="split-2">
      <div>
        <!-- 监测证据 -->
        <div class="panel">
          <div class="panel-head">
            <span class="t">监测证据</span>
            <span class="sp"></span>
            <span class="muted">共 {{ ev.evidence.length }} 条</span>
          </div>
          <el-table :data="showAllEvidence ? ev.evidence : ev.evidence.slice(0, 5)" size="small" class="dense-table" border>
            <el-table-column prop="at" label="采集时间" width="150" />
            <el-table-column prop="metric" label="指标" width="100" />
            <el-table-column label="实测值" width="104">
              <template #default="{ row }">{{ row.value }}{{ row.unit }}</template>
            </el-table-column>
            <el-table-column label="质量" width="80">
              <template #default="{ row }">
                <el-tag size="small" :type="row.quality === 'normal' ? 'success' : row.quality === 'backfill' ? 'warning' : 'info'">
                  {{ row.quality === 'normal' ? '正常' : row.quality === 'backfill' ? '补传' : '异常' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="note" label="说明" />
          </el-table>
          <div v-if="ev.evidence.length > 5" style="margin-top: 6px">
            <el-button text size="small" @click="showAllEvidence = !showAllEvidence">
              {{ showAllEvidence ? '收起' : `查看全部 ${ev.evidence.length} 条证据` }}
            </el-button>
          </div>
        </div>

        <!-- 规则与版本 -->
        <div class="panel">
          <div class="panel-head"><span class="t">规则与版本</span></div>
          <div v-if="!ev.ruleConfirmed" class="notice warn">
            <span>规则未确认，事件仅供人工核查</span>
          </div>
          <div v-if="ev.ruleId" class="kv">
            <span class="k">规则名称</span><span class="v">{{ ev.ruleName }}</span>
            <span class="k">判定条件</span><span class="v">{{ ev.ruleCondition }}</span>
            <span class="k">持续时间</span><span class="v">{{ ev.ruleDuration }}</span>
            <span class="k">规则版本</span><span class="v">{{ ev.ruleVersion }}（{{ ev.ruleId }}）</span>
            <span class="k">更新人</span><span class="v">{{ ev.ruleOwner }}</span>
          </div>
          <div v-else class="hint">该事件由{{ ev.source }}产生，不依赖遥测规则判定。</div>
        </div>

        <!-- 缺测说明 -->
        <div class="panel">
          <div class="panel-head"><span class="t">缺测说明</span></div>
          <div v-if="ev.missingNote" class="hint warn">{{ ev.missingNote }}</div>
          <div v-else class="hint">数据连续：统计时段内未发现缺测时段。</div>
        </div>

        <!-- 关联信息 -->
        <div class="panel">
          <div class="panel-head"><span class="t">关联信息</span></div>
          <div class="kv">
            <span class="k">关联工单</span>
            <span class="v">
              <span v-if="ev.orderId" class="inline-link" @click="gotoOrder">{{ ev.orderId }}</span>
              <span v-else class="muted">—（未派单）</span>
            </span>
            <span class="k">关联更换单</span>
            <span class="v">
              <span v-if="relatedReplacement" class="inline-link" @click="router.push(`/replacement-detail/${relatedReplacement.id}`)">
                {{ relatedReplacement.id }}
              </span>
              <span v-else class="muted">—</span>
            </span>
            <span class="k">同航标其他事件</span>
            <span class="v">
              <template v-if="siblings.length">
                <div v-for="s in siblings" :key="s.id">
                  <span class="inline-link" @click="router.push(`/beacon-event/${s.id}`)">{{ s.id }}</span>
                  <span class="muted"> · {{ s.type }} · {{ dLabel('ALARM_STATUS', s.status) }}</span>
                </div>
              </template>
              <span v-else class="muted">—</span>
            </span>
          </div>
        </div>

        <!-- 送达记录 -->
        <div class="panel">
          <div class="panel-head"><span class="t">送达记录</span></div>
          <el-table :data="ev.deliveries" size="small" class="dense-table" border>
            <el-table-column prop="channel" label="渠道" width="96" />
            <el-table-column prop="target" label="接收对象" min-width="180" />
            <el-table-column prop="at" label="时间" width="150" />
            <el-table-column label="状态" width="120">
              <template #default="{ row }">
                <el-tag v-if="row.status === 'sent'" size="small" type="success">已送达</el-tag>
                <span v-else>
                  <el-tag size="small" type="danger">发送失败</el-tag>
                  <div class="hint" style="color: #e04a4a">{{ row.failReason }}</div>
                </span>
              </template>
            </el-table-column>
            <el-table-column label="" width="76">
              <template #default="{ row }">
                <el-button v-if="row.status === 'failed'" text size="small" @click="resend(row)">重发</el-button>
              </template>
            </el-table-column>
          </el-table>
          <div v-if="hasFailedDelivery" class="hint warn" style="margin-top: 6px">通知失败，可在送达记录中重发</div>
        </div>
      </div>

      <!-- 右列：时间线与动作 -->
      <div>
        <div class="panel">
          <div class="panel-head"><span class="t">处置时间线</span></div>
          <el-timeline class="op-timeline">
            <el-timeline-item
              v-for="(t, i) in ev.timeline"
              :key="i"
              :timestamp="t.at"
              :type="t.action === '复核通过' ? 'success' : t.action === '关闭误报' ? 'info' : 'primary'"
            >
              <div><b>{{ t.action }}</b> · {{ t.actor }}</div>
              <div v-if="t.note" class="muted">{{ t.note }}</div>
            </el-timeline-item>
            <el-timeline-item v-if="ev.recoveredAt" :timestamp="ev.recoveredAt" type="success">
              <div><b>恢复</b> · 系统</div>
              <div class="muted">恢复时长 {{ fmtDuration(ev.recoveryMinutes * 60000) }}</div>
            </el-timeline-item>
            <el-timeline-item v-if="ev.falseAlarm" :timestamp="ev.falseAlarm.at" type="info">
              <div><b>关闭误报</b> · {{ ev.falseAlarm.operator }}</div>
              <div class="muted">{{ ev.falseAlarm.reason }}<span v-if="ev.falseAlarm.note"> · {{ ev.falseAlarm.note }}</span></div>
            </el-timeline-item>
            <el-timeline-item v-if="ev.review" :timestamp="ev.review.at" :type="ev.review.result === 'pass' ? 'success' : 'danger'">
              <div><b>{{ ev.review.result === 'pass' ? '复核通过' : '复核退回' }}</b> · {{ ev.review.operator }}</div>
              <div v-if="ev.review.note" class="muted">{{ ev.review.note }}</div>
            </el-timeline-item>
            <el-timeline-item v-if="pendingNode" :timestamp="''" type="info">
              <div class="muted">待处理：{{ pendingNode }}</div>
            </el-timeline-item>
          </el-timeline>
        </div>

        <div class="panel">
          <div class="panel-head"><span class="t">处置动作</span></div>
          <div class="stage-acts">
            <template v-if="ev.status === 'toConfirm'">
              <el-button v-if="can('confirm')" type="primary" @click="confirmDialog = true">确认异常</el-button>
              <el-button v-if="can('falseAlarm')" @click="falseDialog = true">关闭误报</el-button>
              <span v-if="!can('confirm') && !can('falseAlarm')" class="hint">当前角色无确认 / 关闭误报权限</span>
            </template>
            <template v-else-if="ev.status === 'toHandle'">
              <el-button v-if="can('dispatch')" type="primary" :disabled="!!ev.orderId" @click="dispatchDialog = true">
                {{ ev.orderId ? '已派单（' + ev.orderId + '）' : '派单' }}
              </el-button>
              <el-button v-if="can('feedback')" :disabled="ev.external" @click="feedbackDialog = true">提交现场反馈</el-button>
            </template>
            <template v-else-if="ev.status === 'toReview'">
              <el-button v-if="can('review')" type="primary" @click="reviewDialog = 'pass'">复核通过</el-button>
              <el-button v-if="can('review')" @click="reviewDialog = 'return'">退回</el-button>
              <span v-if="!can('review')" class="hint">复核动作由航道航标科或复核人员执行</span>
            </template>
            <template v-else>
              <span class="hint">事件已销号，无待处理动作。</span>
            </template>
          </div>
          <div v-if="ev.feedback" class="kv" style="margin-top: 12px">
            <span class="k">现场反馈</span><span class="v">{{ ev.feedback.result }}</span>
            <span class="k">反馈说明</span><span class="v">{{ ev.feedback.note || '—' }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- 确认异常 -->
    <el-dialog v-model="confirmDialog" title="确认异常" width="480px">
      <div class="kv">
        <span class="k">事件</span><span class="v"><span class="mono">{{ ev.id }}</span> · {{ ev.type }}</span>
        <span class="k">航标</span><span class="v">{{ ev.beaconName }}（{{ ev.beaconNo }}）</span>
        <span class="k">最近发生</span><span class="v">{{ ev.lastAt }}</span>
      </div>
      <el-form style="margin-top: 14px" label-width="76px">
        <el-form-item label="确认说明"><el-input v-model="confirmNote" type="textarea" :rows="2" placeholder="选填" /></el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="confirmDialog = false">取消</el-button>
        <el-button type="primary" @click="doConfirm">确认</el-button>
      </template>
    </el-dialog>

    <!-- 关闭误报 -->
    <el-dialog v-model="falseDialog" title="关闭误报" width="520px">
      <el-form label-width="96px">
        <el-form-item label="误报原因" required>
          <el-select v-model="falseForm.reason" style="width: 100%" placeholder="请选择误报原因">
            <el-option v-for="r in FAULT_REASONS" :key="r" :label="r" :value="r" />
          </el-select>
        </el-form-item>
        <el-form-item label="补充说明" :required="falseForm.reason === '其他'">
          <el-input v-model="falseForm.note" type="textarea" :rows="2" placeholder="选填，选择「其他」时必填" />
        </el-form-item>
        <el-form-item label="修正规则">
          <el-switch v-model="falseForm.fixRule" :disabled="!can('relocation')" />
          <span class="hint" style="margin-left: 8px">是否同步修正规则（需技术管理权限）</span>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="falseDialog = false">取消</el-button>
        <el-button type="primary" @click="doFalse">提交</el-button>
      </template>
    </el-dialog>

    <!-- 派单 -->
    <el-dialog v-model="dispatchDialog" title="派单" width="620px">
      <el-form label-width="96px">
        <el-form-item label="关联作业号">
          <span class="mono wo-preview">{{ dispatchOrderId || "—" }}</span>
          <span class="hint wo-hint">提交后即在作业台账生成该编号，跳转作业详情可查看</span>
        </el-form-item>
        <el-form-item label="责任单位" required>
          <el-select v-model="dispatchForm.unit" style="width: 100%" placeholder="请选择责任单位">
            <el-option v-for="u in UNITS" :key="u" :label="u" :value="u" />
          </el-select>
        </el-form-item>
        <el-form-item label="责任人" required>
          <el-select v-model="dispatchForm.handler" filterable allow-create style="width: 100%" placeholder="输入姓名搜索">
            <el-option v-for="c in CREW" :key="c" :label="c" :value="c" />
          </el-select>
        </el-form-item>
        <el-form-item label="期限" required>
          <el-date-picker v-model="dispatchForm.deadline" type="date" value-format="YYYY-MM-DD" :disabled-date="pastDate" style="width: 100%" />
          <div class="hint">按等级建议：{{ suggestDeadline }}（不得早于当前）</div>
        </el-form-item>
        <el-form-item label="作业要求">
          <el-input v-model="dispatchForm.requirement" type="textarea" :rows="2" placeholder="现场处置要求" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dispatchDialog = false">取消</el-button>
        <el-button type="primary" @click="doDispatch">提交派单</el-button>
      </template>
    </el-dialog>

    <!-- 现场反馈 -->
    <el-dialog v-model="feedbackDialog" title="提交现场反馈" width="580px">
      <el-form label-width="100px">
        <el-form-item label="处理结果" required>
          <el-input v-model="feedbackForm.result" type="textarea" :rows="2" placeholder="必填" />
        </el-form-item>
        <el-form-item label="处理说明">
          <el-input v-model="feedbackForm.note" type="textarea" :rows="2" placeholder="选填" />
        </el-form-item>
        <el-form-item label="完成时间">
          <el-date-picker v-model="feedbackForm.at" type="datetime" value-format="YYYY-MM-DD HH:mm:ss" style="width: 100%" />
        </el-form-item>
        <el-form-item label="现场照片" required>
          <div style="width: 100%">
            <div v-for="(p, i) in feedbackForm.photos" :key="i" class="upload-item">
              <span class="nm">{{ p }}</span>
              <el-tag size="small" type="success">已上传</el-tag>
              <el-button text size="small" @click="feedbackForm.photos.splice(i, 1)">移除</el-button>
            </div>
            <el-button size="small" @click="feedbackForm.photos.push('现场照片_' + (feedbackForm.photos.length + 1) + '.jpg')">
              添加现场照片
            </el-button>
            <div class="hint">提交前校验处理结果与必要凭证（至少 1 张已上传照片）</div>
          </div>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="feedbackDialog = false">取消</el-button>
        <el-button type="primary" @click="doFeedback">提交反馈</el-button>
      </template>
    </el-dialog>

    <!-- 复核 -->
    <el-dialog v-model="reviewPassDialog" title="复核通过" width="460px">
      <div class="hint" style="margin-bottom: 10px">通过后事件将销号，恢复时长按「首发 → 恢复」计算。</div>
      <el-input v-model="reviewNote" type="textarea" :rows="2" placeholder="复核意见（选填）" />
      <template #footer>
        <el-button @click="reviewPassDialog = false">取消</el-button>
        <el-button type="primary" @click="doReviewPass">通过并销号</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="reviewReturnDialog" title="复核退回" width="460px">
      <el-input v-model="reviewNote" type="textarea" :rows="3" placeholder="退回理由（必填）" />
      <template #footer>
        <el-button @click="reviewReturnDialog = false">取消</el-button>
        <el-button type="primary" @click="doReviewReturn">退回</el-button>
      </template>
    </el-dialog>
  </div>

  <div v-else class="page-wrap">
    <div class="panel empty-box">
      <div>未找到该预警事件</div>
      <div><el-button text @click="backend">返回预警处置</el-button></div>
    </div>
  </div>
</template>

<script setup>
import { computed, reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import {
  ALARM_LEVEL,
  BEACON_EVENTS,
  CREW,
  FAULT_REASONS,
  REPLACEMENTS,
  UNITS,
  closeFalseAlarm,
  confirmAlarm,
  dLabel,
  dTag,
  dTone,
  dispatchAlarm,
  eventById,
  peekOrderId,
  reviewPass,
  reviewReturn,
  submitFeedback,
  useBeaconRole
} from '../mock/beacon-ops'
import { fmtDuration } from '../mock/terminals'

const route = useRoute()
const router = useRouter()
const { can } = useBeaconRole()

const ev = computed(() => BEACON_EVENTS.find((e) => e.id === route.params.id) || eventById(route.params.id) || null)
const showAllEvidence = ref(false)

const relatedReplacement = computed(() =>
  ev.value ? REPLACEMENTS.find((r) => r.sourceId === ev.value.id || r.originalBeaconId === ev.value.beaconId) : null
)
const siblings = computed(() => (ev.value ? BEACON_EVENTS.filter((e) => e.beaconId === ev.value.beaconId && e.id !== ev.value.id).slice(0, 3) : []))
const hasFailedDelivery = computed(() => (ev.value ? ev.value.deliveries.some((x) => x.status === 'failed') : false))

const pendingNode = computed(() => {
  if (!ev.value) return ''
  const acts = ev.value.timeline.map((t) => t.action)
  if (ev.value.status === 'toConfirm') return '确认异常或关闭误报'
  if (ev.value.status === 'toHandle') return acts.indexOf('派单') < 0 ? '派单' : '现场反馈'
  if (ev.value.status === 'toReview') return '复核通过或退回'
  return ''
})

const confirmDialog = ref(false)
const confirmNote = ref('')
const falseDialog = ref(false)
const falseForm = reactive({ reason: '', note: '', fixRule: false })
const dispatchDialog = ref(false)
const dispatchForm = reactive({ unit: '', handler: '', deadline: '', requirement: '', deliverFail: false })

const dispatchOrderId = ref('')
watch(dispatchDialog, (open) => {
  if (open) dispatchOrderId.value = ev.value ? ev.value.orderId || peekOrderId() : ''
})
const feedbackDialog = ref(false)
const feedbackForm = reactive({ result: '', note: '', at: '', photos: [] })
const reviewPassDialog = ref(false)
const reviewReturnDialog = ref(false)
const reviewNote = ref('')

const levelHours = { urgent: 2, high: 24, mid: 72, low: 168 }
const suggestDeadline = computed(() => {
  if (!ev.value) return '—'
  const h = levelHours[ev.value.level] || 24
  const d = new Date(Date.now() + h * 3600e3)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}（${h} 小时内）`
})

function pastDate(d) {
  return d.getTime() < Date.now() - 24 * 3600e3
}

const reviewDialog = computed({
  get: () => (reviewPassDialog.value ? 'pass' : reviewReturnDialog.value ? 'return' : ''),
  set: (v) => {
    reviewPassDialog.value = v === 'pass'
    reviewReturnDialog.value = v === 'return'
    if (v) reviewNote.value = ''
  }
})

function backend() {
  router.push('/beacon-warnings')
}

function gotoBeacon() {
  router.push('/biz_beacon')
}

function gotoOrder() {
  router.push(`/maintenance-detail/${ev.value.orderId}`)
}

function copyId() {
  if (!ev.value) return
  navigator.clipboard?.writeText(ev.value.id)
  ElMessage.success('事件编号已复制')
}

function rawPayload() {
  ElMessage.info('原始报文：' + JSON.stringify({ id: ev.value.id, beaconId: ev.value.beaconId, type: ev.value.type, level: ev.value.level }).slice(0, 80) + '…')
}

function resend(row) {
  row.status = 'sent'
  row.failReason = ''
  row.at = new Date().toLocaleString('zh-CN', { hour12: false })
  ElMessage.success('已重发通知')
}

function doConfirm() {
  confirmAlarm(ev.value.id, confirmNote.value)
  confirmDialog.value = false
  confirmNote.value = ''
  ElMessage.success('异常已确认')
}

function doFalse() {
  if (!falseForm.reason) {
    ElMessage.warning('请选择误报原因')
    return
  }
  if (falseForm.reason === '其他' && !falseForm.note.trim()) {
    ElMessage.warning('选择「其他」时补充说明必填')
    return
  }
  closeFalseAlarm(ev.value.id, falseForm)
  falseDialog.value = false
  ElMessage.success('误报已关闭')
}

function doDispatch() {
  if (!dispatchForm.unit || !dispatchForm.handler || !dispatchForm.deadline) {
    ElMessage.warning('责任单位、责任人与期限均必填')
    return
  }
  dispatchAlarm(ev.value.id, { ...dispatchForm, orderId: dispatchOrderId.value })
  dispatchDialog.value = false
  ElMessage.success('工单已派发')
}

function doFeedback() {
  if (!feedbackForm.result.trim()) {
    ElMessage.warning('请填写处理结果')
    return
  }
  if (!feedbackForm.photos.length) {
    ElMessage.warning('请上传必要凭证后再提交')
    return
  }
  submitFeedback(ev.value.id, { ...feedbackForm })
  feedbackDialog.value = false
  ElMessage.success('反馈已提交')
}

function doReviewPass() {
  reviewPass(ev.value.id, reviewNote.value)
  reviewPassDialog.value = false
  ElMessage.success('复核通过并销号')
}

function doReviewReturn() {
  if (!reviewNote.value.trim()) {
    ElMessage.warning('退回理由必填')
    return
  }
  reviewReturn(ev.value.id, reviewNote.value)
  reviewReturnDialog.value = false
  ElMessage.success('已退回处置')
}
</script>

<style scoped>
.tt-head h3 { display: flex; align-items: center; gap: 6px; }
.wo-preview {
  font-weight: 700;
  color: #1845a0;
  background: #f2f7ff;
  border: 1px solid #d6e5fb;
  border-radius: 4px;
  padding: 1px 8px;
  font-size: 13px;
}
.wo-hint { margin-left: 10px; }
</style>
