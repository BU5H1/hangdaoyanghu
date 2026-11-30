<template>
  <div class="alm-wrap">
    <div class="panel filter-panel">
      <el-form :inline="true" size="default" @submit.prevent>
        <el-form-item label="时间">
          <el-date-picker v-model="range" type="datetimerange" range-separator="至" start-placeholder="首次异常起" end-placeholder="最近异常止" value-format="YYYY-MM-DD HH:mm" style="width: 330px" />
        </el-form-item>
        <el-form-item label="区域">
          <el-select v-model="q.area" placeholder="全部" clearable style="width: 110px">
            <el-option v-for="a in areaOptions" :key="a" :label="a" :value="a" />
          </el-select>
        </el-form-item>
        <el-form-item label="站点">
          <el-select v-model="q.stationId" placeholder="全部" clearable filterable style="width: 200px">
            <el-option v-for="s in STATIONS" :key="s.id" :label="s.name" :value="s.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="异常类型">
          <el-select v-model="q.type" placeholder="全部" clearable style="width: 140px">
            <el-option v-for="t in DICTS.alarmType" :key="t.value" :label="t.label" :value="t.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="处置状态">
          <el-select v-model="q.handleStatus" placeholder="全部" clearable style="width: 120px">
            <el-option v-for="t in DICTS.handleStatus" :key="t.value" :label="t.label" :value="t.value" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :icon="Search" @click="noop">查询</el-button>
          <el-button :icon="RefreshLeft" @click="reset">重置</el-button>
        </el-form-item>
      </el-form>
      <div class="f-info">
        <span class="muted">同一持续异常归并为同一告警，仅更新「最近异常时间」；通信恢复不代表历史缺口已闭合。</span>
        <span class="sp" />
        <span class="muted">{{ SAMPLE_TAG }}</span>
      </div>
    </div>

    <div class="panel table-panel">
      <el-table :data="filtered" stripe height="calc(100vh - 400px)" @row-click="(r) => open(r.id)">
        <el-table-column label="站点" width="180">
          <template #default="{ row }">
            <div class="st-nm">{{ stationName(row.stationId) }}</div>
            <div class="mono">{{ row.stationId }}</div>
          </template>
        </el-table-column>
        <el-table-column label="设备标识" width="120">
          <template #default="{ row }"><span class="mono">{{ row.deviceId }}</span></template>
        </el-table-column>
        <el-table-column prop="element" label="要素" width="80" />
        <el-table-column label="异常类型" width="110">
          <template #default="{ row }">
            <el-tag size="small" :type="row.type === 'abnormalJump' ? 'danger' : 'warning'" effect="light">{{ dictLabel('alarmType', row.type) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="首次异常" width="150">
          <template #default="{ row }"><span class="mono">{{ fmtTime(row.firstAbnormalAt) }}</span></template>
        </el-table-column>
        <el-table-column label="最近异常" width="150">
          <template #default="{ row }"><span class="mono">{{ fmtTime(row.recentAbnormalAt) }}</span></template>
        </el-table-column>
        <el-table-column label="最后正常时间" width="150">
          <template #default="{ row }"><span class="mono">{{ row.lastNormalAt ? fmtTime(row.lastNormalAt) : '—' }}</span></template>
        </el-table-column>
        <el-table-column label="等级" width="70">
          <template #default="{ row }">
            <el-tag size="small" :type="tagType(dictTone('alarmLevel', row.level))" effect="plain">{{ dictLabel('alarmLevel', row.level) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="当前状态" width="90">
          <template #default="{ row }">
            <span :class="row.activeStatus === 'active' ? 'bad' : 'ok'">{{ dictLabel('activeStatus', row.activeStatus) }}</span>
          </template>
        </el-table-column>
        <el-table-column label="处置状态" width="90">
          <template #default="{ row }">
            <el-tag size="small" :type="tagType(dictTone('handleStatus', row.handleStatus))" effect="light">{{ dictLabel('handleStatus', row.handleStatus) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="170" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" size="small" @click.stop="open(row.id)">查看</el-button>
            <el-button v-if="row.type === 'dataMissing'" link type="primary" size="small" :disabled="!row.gapId" @click.stop="gotoGap(row)">查看缺口</el-button>
          </template>
        </el-table-column>
        <template #empty>
          <div class="empty">未匹配到记录，请调整条件或重置</div>
        </template>
      </el-table>
    </div>

    <el-drawer v-model="detailVisible" :title="cur ? cur.id + ' · ' + dictLabel('alarmType', cur.type) : '告警详情'" size="840px">
      <template v-if="cur">
        <div class="d-head">
          <div>
            <div class="d-name">{{ stationName(cur.stationId) }}</div>
            <div class="mono">{{ cur.stationId }} · {{ cur.deviceId }} · {{ cur.channelId }} · {{ cur.element }}</div>
          </div>
          <span class="sp" />
          <el-tag :type="cur.activeStatus === 'active' ? 'danger' : 'success'" effect="light">{{ dictLabel('activeStatus', cur.activeStatus) }}</el-tag>
          <el-tag :type="tagType(dictTone('handleStatus', cur.handleStatus))" effect="light">{{ dictLabel('handleStatus', cur.handleStatus) }}</el-tag>
        </div>

        <div class="d-cols">
          <div class="d-col panel">
            <h4 class="h4">告警证据</h4>
            <div class="kv"><span>规则版本</span><b>{{ cur.ruleVersion }}</b></div>
            <template v-if="cur.type === 'abnormalJump'">
              <div class="sub-t">触发告警的原始观测（不是当前采用值）</div>
              <el-table :data="cur.rawObservations" size="small" border>
                <el-table-column label="采集时间" width="150">
                  <template #default="{ row }"><span class="mono">{{ fmtTime(row.at) }}</span></template>
                </el-table-column>
                <el-table-column label="原始值" width="100">
                  <template #default="{ row }"><b class="bad">{{ num(row.raw) }}</b></template>
                </el-table-column>
                <el-table-column label="当前采用值">
                  <template #default="{ row }">{{ num(row.adopted) }} {{ row.unit }}</template>
                </el-table-column>
              </el-table>
            </template>
            <template v-else-if="cur.type === 'deviceOffline' || cur.type === 'commAbnormal'">
              <div class="sub-t">心跳记录</div>
              <el-table :data="cur.heartbeatRecords" size="small" border>
                <el-table-column label="时间" width="160">
                  <template #default="{ row }"><span class="mono">{{ fmtTime(row.at) }}</span></template>
                </el-table-column>
                <el-table-column label="结果" width="100">
                  <template #default="{ row }"><span :class="row.ok ? 'ok' : 'bad'">{{ row.ok ? '正常' : '超时' }}</span></template>
                </el-table-column>
                <el-table-column prop="note" label="说明" />
              </el-table>
            </template>
            <template v-else>
              <div class="sub-t">异常时段内未到达的期望时点</div>
              <div class="kv"><span>影响区间</span><b>{{ fmtTime(cur.impactStartAt) }} 至 {{ fmtTime(cur.impactEndAt) }}</b></div>
              <div class="kv"><span>关联缺口</span><b>{{ cur.gapId || '—' }}</b></div>
            </template>
          </div>

          <div class="d-col panel">
            <h4 class="h4">影响与处置</h4>
            <div class="kv"><span>首次异常</span><b>{{ fmtTime(cur.firstAbnormalAt) }}</b></div>
            <div class="kv"><span>最近异常</span><b>{{ fmtTime(cur.recentAbnormalAt) }}</b></div>
            <div class="kv"><span>最后正常</span><b>{{ cur.lastNormalAt ? fmtTime(cur.lastNormalAt) : '—' }}</b></div>
            <div class="kv"><span>影响区间</span><b>{{ fmtTime(cur.impactStartAt) }} 至 {{ fmtTime(cur.impactEndAt) }}</b></div>
            <div class="kv"><span>等级</span><b>{{ dictLabel('alarmLevel', cur.level) }}</b></div>
            <div class="kv" v-if="cur.gapId">
              <span>关联缺口</span>
              <el-button link type="primary" size="small" @click="gotoGap(cur)">{{ cur.gapId }}</el-button>
            </div>
            <h4 class="h4">处置记录</h4>
            <el-timeline v-if="cur.handlingRecords.length">
              <el-timeline-item v-for="(h, i) in cur.handlingRecords" :key="i" :timestamp="fmtTime(h.at)" placement="top">
                <b>{{ h.action }}</b>
                <div class="muted">{{ h.note }}</div>
                <div class="muted">处理人：{{ h.by }}</div>
              </el-timeline-item>
            </el-timeline>
            <p v-else class="muted">暂无处置记录</p>
          </div>
        </div>

        <div class="d-acts">
          <el-button type="primary" :disabled="cur.handleStatus === 'acknowledged' || !can('alarmAck')" @click="acknowledge">确认</el-button>
          <el-button :disabled="!can('alarmAck')" @click="noteVisible = true">登记说明</el-button>
          <span v-if="!can('alarmAck')" class="muted ack-tip">当前角色无告警处置权限，仅可查看与核查</span>
          <el-button v-if="cur.type === 'dataMissing'" :disabled="!cur.gapId" @click="gotoGap(cur)">查看缺口</el-button>
          <span class="sp" />
          <el-alert
            v-if="cur.activeStatus === 'recovered' && cur.gapId"
            class="recover-tip"
            type="warning"
            :closable="false"
            show-icon
            title="通信已恢复，但历史缺口未闭合"
            description="当前状态恢复不代表数据已修复，缺口仍按修复进度在缺口工作台处理。"
          />
        </div>
      </template>
    </el-drawer>

    <el-dialog v-model="noteVisible" title="登记处置说明" width="480px">
      <el-input v-model="noteText" type="textarea" :rows="4" placeholder="填写核查过程、影响判断或后续处理安排" />
      <template #footer>
        <el-button @click="noteVisible = false">取消</el-button>
        <el-button type="primary" @click="saveNote">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { computed, reactive, ref } from 'vue'
import { RefreshLeft, Search } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import {
  ALARMS, DICTS, SAMPLE_TAG, STATIONS, alarmById, can, dictLabel, dictTone, fmtTime, num, stationById, tagType
} from '../../mock/station-ops'

const q = reactive({ area: '', stationId: '', type: '', handleStatus: '' })
const range = ref([])
const detailVisible = ref(false)
const curId = ref('')
const noteVisible = ref(false)
const noteText = ref('')

const areaOptions = computed(() => Array.from(new Set(STATIONS.map((s) => s.area))))
const cur = computed(() => (curId.value ? alarmById(curId.value) : null))
function stationName(id) { const s = stationById(id); return s ? s.name : id }

const filtered = computed(() => ALARMS.filter((a) => {
  const s = stationById(a.stationId)
  if (q.area && (!s || s.area !== q.area)) return false
  if (q.stationId && a.stationId !== q.stationId) return false
  if (q.type && a.type !== q.type) return false
  if (q.handleStatus && a.handleStatus !== q.handleStatus) return false
  if (range.value && range.value[0] && range.value[1]) {
    const from = new Date(range.value[0]).getTime()
    const to = new Date(range.value[1]).getTime()
    if (a.recentAbnormalAt < from || a.firstAbnormalAt > to) return false
  }
  return true
}))

function reset() { q.area = ''; q.stationId = ''; q.type = ''; q.handleStatus = ''; range.value = [] }
function noop() {}
function open(id) { curId.value = id; detailVisible.value = true }
function acknowledge() {
  if (!cur.value) return
  cur.value.handleStatus = 'acknowledged'
  cur.value.handlingRecords.unshift({ action: '确认告警', note: '值守人员已确认该告警，继续跟踪影响时段', by: '值守人员（演示）', at: Date.now() })
  ElMessage.success('已确认，记录人员与时间')
}
function saveNote() {
  if (!noteText.value.trim()) { ElMessage.warning('说明不能为空'); return }
  cur.value.handlingRecords.unshift({ action: '登记说明', note: noteText.value.trim(), by: '值守人员（演示）', at: Date.now() })
  noteText.value = ''
  noteVisible.value = false
  ElMessage.success('已追加到处置记录')
}
const emit = defineEmits(['goto-gap'])
function gotoGap(row) {
  detailVisible.value = false
  emit('goto-gap', { alarmId: row.id, stationId: row.stationId, deviceId: row.deviceId, channelId: row.channelId, element: row.element, from: row.impactStartAt, to: row.impactEndAt, gapId: row.gapId })
}
</script>

<style scoped>
.alm-wrap { display: flex; flex-direction: column; gap: 10px; }
.f-info { display: flex; align-items: center; gap: 8px; font-size: 12px; margin-top: 6px; }
.st-nm { color: #1f3550; font-size: 13px; }
.mono { font-family: ui-monospace, Consolas, monospace; font-size: 12px; color: #7a8aa0; }
.muted { color: #8a99ad; font-size: 12px; }
.sp { flex: 1; }
.empty { padding: 22px 0; color: #8a99ad; }
.bad { color: #c04343; }
.ok { color: #019c6c; }
.d-head { display: flex; align-items: flex-start; gap: 8px; margin-bottom: 10px; }
.d-name { font-size: 15px; font-weight: 600; color: #1f3550; }
.d-cols { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.d-col { padding: 10px 12px; border: 1px solid #e6ecf5; border-radius: 8px; background: #fff; }
.h4 { margin: 4px 0 8px; font-size: 13px; color: #33465e; }
.sub-t { font-size: 12px; color: #7a8aa0; margin: 8px 0 4px; }
.kv { display: flex; justify-content: space-between; gap: 10px; font-size: 12px; padding: 3px 0; color: #5a6b82; }
.kv b { color: #1f3550; font-weight: 500; }
.d-acts { display: flex; align-items: center; gap: 8px; margin-top: 12px; }
.d-acts .ack-tip { font-size: 12px; color: #8a99ad; }
.d-acts :deep(.el-button) { margin-left: 0; }
.recover-tip { max-width: 380px; margin-left: 0; }
</style>
