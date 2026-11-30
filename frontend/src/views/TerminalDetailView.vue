<template>
  <div v-if="term" class="page-wrap">
    <div class="tt-head">
      <span class="back" @click="goBack">← 返回</span>
      <h3>{{ term.sn }}<span class="h3-model">/{{ term.model }}</span></h3>
      <el-tag size="small" :type="tagType(dictTone('useStatus', term.useStatus))" effect="light">
        {{ dictLabel('useStatus', term.useStatus) }}
      </el-tag>
      <el-tag size="small" :type="tagType(dictTone('commStatus', term.commStatus))" effect="light">
        {{ dictLabel('commStatus', term.commStatus) }}
      </el-tag>
      <el-tag v-if="isNanbao(term)" size="small" type="info" effect="plain">南保接入 · 只读</el-tag>
      <span class="sp" />
      <div class="acts">
        <el-button v-if="showControl" type="primary" @click="controlDialog = true">控制操作</el-button>
        <el-tooltip v-else-if="controlBlockedText" :content="controlBlockedText" placement="bottom">
          <span class="ctrl-disabled">控制操作</span>
        </el-tooltip>
        <el-button v-if="!term.beaconName && can('bind')" type="primary" plain @click="goBind">绑定航标</el-button>
        <el-button v-if="can('edit') && !isNanbao(term)" @click="formDrawer = true">编辑</el-button>
        <el-button v-if="can('stop') && !isNanbao(term) && term.useStatus !== 'stopped'" type="danger" plain @click="stopDialog = true">停用</el-button>
      </div>
    </div>

    <el-alert
      v-if="!term.beaconName"
      type="info"
      :closable="false"
      show-icon
      style="margin-top: 12px"
      title="尚未绑定航标"
    >
      <div class="hint">绑定后遥测数据方可归属到具体航标。 <span class="inline-link" @click="goBind">去绑定</span></div>
    </el-alert>

    <div class="panel" style="margin-top: 12px; padding-bottom: 6px">
      <el-tabs v-model="tab">
        <el-tab-pane label="基本档案" name="base">
          <div class="kv" style="max-width: 900px; padding: 6px 0 14px">
            <div class="k">设备编号</div><div class="v mono">{{ term.productNo }}</div>
            <div class="k">序列号</div><div class="v mono">{{ term.sn }}</div>
            <div class="k">设备型号</div><div class="v">{{ modelLabel(term.model) }}</div>
            <div class="k">固件版本</div><div class="v">{{ term.firmware || '—' }}</div>
            <div class="k">安装位置</div><div class="v">{{ term.installPoint || '—' }}</div>
            <div class="k">安装坐标</div><div class="v mono">{{ term.installCoord || '—' }}</div>
            <div class="k">安装方式</div><div class="v">{{ term.installMode || '—' }}</div>
            <div class="k">投用状态</div>
            <div class="v">
              {{ dictLabel('useStatus', term.useStatus) }}
              <span v-if="term.stopReason" class="muted">（{{ term.stopReason }}{{ term.stopNote ? '：' + term.stopNote : '' }}）</span>
            </div>
            <div class="k">绑定关系</div>
            <div class="v">
              <template v-if="term.beaconName">
                {{ term.beaconName }} <span class="muted mono">{{ term.beaconNo }}</span>
                <span class="muted">· 关系号 {{ term.bindingId }}</span>
              </template>
              <span v-else class="muted">未绑定</span>
            </div>
            <div class="k">数据来源</div><div class="v">{{ isNanbao(term) ? '南保平台接入（只读）' : '本系统自建' }}</div>
            <div class="k">故障摘要</div><div class="v">{{ term.faultSummary || '—' }}</div>
            <div class="k">登记时间</div><div class="v">{{ term.createdAt }}</div>
            <div class="k">最近更新</div><div class="v">{{ term.updatedAt }}</div>
          </div>
        </el-tab-pane>

        <el-tab-pane label="通信配置" name="comm">
          <div class="kv" style="max-width: 900px; padding: 6px 0 14px">
            <div class="k">通信类型</div><div class="v">{{ term.commType || '—' }}</div>
            <div class="k">接收通道</div>
            <div class="v">
              {{ term.channel || '—' }}
              <el-tag v-if="term.channel" size="small" :type="channelOnline ? 'success' : 'danger'" effect="plain" style="margin-left: 6px">
                {{ channelOnline ? '通道在线' : '通道离线' }}
              </el-tag>
              <span v-else class="muted">未配置接入通道</span>
            </div>
            <div class="k">SIM 卡号</div>
            <div class="v mono">
              {{ simText(term.simNo, can('sim')) }}
              <span v-if="term.simNo && !can('sim')" class="muted">（仅设备运维可见完整值）</span>
            </div>
            <div class="k">上报间隔</div><div class="v">{{ term.reportInterval }} 秒</div>
            <div class="k">电压阈值</div><div class="v">{{ fmtNum(term.voltageThreshold, 1) }} V</div>
            <div class="k">最后上报</div><div class="v">{{ term.lastReport || '—' }}</div>
            <div class="k">最后接收</div><div class="v">{{ term.lastReceive || '—' }}</div>
          </div>
          <p class="hint" style="padding-bottom: 14px">
            通信判定：最近数据在 2 个上报间隔内为在线；2~3 倍为数据超期；超过 3 倍为离线；有通道但从未收到有效记录为未收到数据；无通道为未接入。
          </p>
        </el-tab-pane>

        <el-tab-pane label="绑定历史" name="binding">
          <div class="section-title" style="padding-top: 6px">
            关系记录 <span class="muted">共 {{ bindings.length }} 条</span>
            <span class="sp" />
            <el-button v-if="can('bind')" type="primary" size="small" plain @click="goBind">绑定配置</el-button>
          </div>
          <div v-if="bindings.length" class="mini-table" style="padding-bottom: 14px">
            <el-table :data="bindings" size="small" stripe>
              <el-table-column prop="id" label="关系号" width="90" />
              <el-table-column label="航标" min-width="170">
                <template #default="{ row }">{{ row.beaconName }} <span class="muted mono">{{ row.beaconNo }}</span></template>
              </el-table-column>
              <el-table-column label="变更类型" width="96">
                <template #default="{ row }">
                  <el-tag size="small" :type="tagType(dictTone('changeType', row.changeType))" effect="plain">
                    {{ dictLabel('changeType', row.changeType) }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="effectiveFrom" label="生效时间" width="150" />
              <el-table-column label="结束时间" width="150">
                <template #default="{ row }">{{ row.effectiveTo || '—' }}</template>
              </el-table-column>
              <el-table-column label="核验" width="104">
                <template #default="{ row }">
                  <el-tag size="small" :type="tagType(dictTone('verifyStatus', row.verifyStatus))" effect="plain">
                    {{ dictLabel('verifyStatus', row.verifyStatus) }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="operator" label="操作人" width="130" />
              <el-table-column prop="reason" label="原因" min-width="140" show-overflow-tooltip />
            </el-table>
          </div>
          <div v-else class="empty-box" style="padding-bottom: 26px">
            尚未绑定航标<br />
            <span class="hint">绑定后遥测数据方可归属到具体航标</span>
          </div>
        </el-tab-pane>

        <el-tab-pane label="运行状态" name="status">
          <div class="metric-grid" style="padding: 8px 0 14px">
            <div v-for="m in judgements" :key="m.metric" class="metric" :class="m.state">
              <div class="top">
                <span class="name">{{ m.label }}</span>
                <el-tag size="small" :type="tagType(dictTone('metricState', m.state))" effect="plain">
                  {{ dictLabel('metricState', m.state) }}
                </el-tag>
              </div>
              <div class="val">{{ m.valueText }}<small v-if="m.metric !== 'interval' && m.unit">{{ m.unit }}</small></div>
              <div class="meta">{{ m.reason }}</div>
            </div>
          </div>
          <div class="section-title">
            规则与趋势
            <span class="sp" />
            <el-button type="primary" size="small" plain @click="$router.push('/terminal-status/' + term.id)">查看状态详情</el-button>
          </div>
          <p class="hint" style="padding-bottom: 6px">
            状态详情页提供 4 项指标分面趋势、阈值线与异常时段，可与规则表联动核对。
          </p>

          <div class="section-title" style="margin-top: 16px">最近控制记录</div>
          <div v-if="controlLogs.length" style="padding-bottom: 16px">
            <el-table :data="controlLogs" size="small" stripe>
              <el-table-column prop="id" label="记录号" width="90" />
              <el-table-column prop="action" label="动作" width="150" />
              <el-table-column prop="requestedAt" label="下发时间" width="150" />
              <el-table-column label="回执" width="104">
                <template #default="{ row }">
                  <el-tag size="small" :type="tagType(dictTone('receipt', row.receiptStatus))" effect="plain">
                    {{ dictLabel('receipt', row.receiptStatus) }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="verifyResult" label="核验说明" min-width="200" show-overflow-tooltip />
              <el-table-column label="操作" width="120">
                <template #default="{ row }">
                  <el-button v-if="row.receiptStatus === 'submitted'" link type="primary" @click="checkReceipt(row)">查看后续回执</el-button>
                  <span v-else class="muted">—</span>
                </template>
              </el-table-column>
            </el-table>
          </div>
          <div v-else class="empty-box" style="padding-bottom: 24px">暂无控制记录</div>
        </el-tab-pane>

        <el-tab-pane label="故障与操作日志" name="log">
          <div v-if="logs.length" style="padding: 10px 0 18px">
            <el-timeline>
              <el-timeline-item
                v-for="l in logs"
                :key="l.id"
                :timestamp="l.at + ' · ' + l.operator"
                :type="l.type === 'fault' ? 'danger' : 'primary'"
                placement="top"
              >
                <div class="log-title">
                  <el-tag size="small" :type="l.type === 'fault' ? 'danger' : 'primary'" effect="plain">
                    {{ l.type === 'fault' ? '故障' : '操作' }}
                  </el-tag>
                  <span>{{ l.title }}</span>
                  <span v-if="l.relatedEvent" class="muted mono">{{ l.relatedEvent }}</span>
                </div>
                <div class="hint">{{ l.detail }}</div>
              </el-timeline-item>
            </el-timeline>
          </div>
          <div v-else class="empty-box" style="padding-bottom: 24px">暂无日志记录</div>
        </el-tab-pane>
      </el-tabs>
    </div>

    <TerminalFormDrawer v-model="formDrawer" :terminal="term" />
    <TerminalStopDialog v-model="stopDialog" :terminal="term" @goto-binding="goBind" />
    <TerminalControlDrawer v-model="controlDialog" :terminal="term" />
  </div>

  <div v-else class="page-wrap">
    <div class="panel empty-box">
      设备不存在或已被删除<br />
      <span class="inline-link" @click="goBack">返回终端设备列表</span>
    </div>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import TerminalFormDrawer from '../components/TerminalFormDrawer.vue'
import TerminalStopDialog from '../components/TerminalStopDialog.vue'
import TerminalControlDrawer from '../components/TerminalControlDrawer.vue'
import {
  CHANNELS, MODELS, advanceReceipt,
  bindingsOf, controlLogsOf, dictLabel, dictTone, fmtNum, isNanbao, logsOf,
  metricJudgement, simText, tagType, terminalById, useRole
} from '../mock/terminals'

const route = useRoute()
const router = useRouter()
const { can } = useRole()

const tab = ref('base')
const term = computed(() => terminalById(route.params.id))

const bindings = computed(() => (term.value ? bindingsOf(term.value.id) : []))
const logs = computed(() => (term.value ? logsOf(term.value.id) : []))
const controlLogs = computed(() => (term.value ? controlLogsOf(term.value.id) : []))

const judgements = computed(() => {
  if (!term.value) return []
  return ['signal', 'voltage', 'interval', 'drift'].map((m) => metricJudgement(term.value, m))
})

const channelOnline = computed(() => {
  const c = CHANNELS.find((x) => x.value === (term.value && term.value.channel))
  return !!(c && c.online)
})

const controlBlocked = computed(() => {
  const t = term.value
  if (!t) return ''
  if (isNanbao(t) || !toolControlPerm()) return 'role'
  if (!t.controlCapable) return 'capable'
  if (!t.controlAuthorized) return 'auth'
  if (!(t.controlActions || []).length) return 'actions'
  return ''
})
const showControl = computed(() => !controlBlocked.value)
const controlBlockedText = computed(() => {
  if (controlBlocked.value === 'capable') return '该设备不支持远程控制'
  if (controlBlocked.value === 'auth') return '该设备未取得遥控授权'
  if (controlBlocked.value === 'role') return '当前账号无遥控操作授权，请联系管理员'
  return ''
})
function toolControlPerm() {
  return can('control')
}

function modelLabel(v) {
  const hit = MODELS.find((m) => m.value === v)
  return hit ? hit.label : v
}

function checkReceipt(row) {
  const log = advanceReceipt(row.id)
  if (log) ElMessage.success('已请求后续回执，回执状态已更新')
}

function goBind() {
  router.push({ path: '/terminal-bindings', query: { terminalId: term.value.id } })
}
function goBack() {
  router.push('/terminal-devices')
}
</script>

<style scoped>
.back { font-size: 13px; color: #006fff; cursor: pointer; }
.h3-model { font-weight: 400; font-size: 14px; color: #5b7ba3; }
.mono { font-family: Consolas, "Courier New", monospace; font-size: 12px; }
.log-title { display: flex; align-items: center; gap: 8px; font-size: 13px; color: #1f2d3d; }
.ctrl-disabled {
  display: inline-flex;
  align-items: center;
  height: 32px;
  padding: 0 15px;
  font-size: 13px;
  line-height: 1;
  color: #b7c2d2;
  background: #f7fafd;
  border: 1px solid #dfe6f0;
  border-radius: 4px;
  cursor: not-allowed;
  user-select: none;
}
</style>
