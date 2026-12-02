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
        <el-tooltip v-else :content="controlStateText.text + '（' + controlStateText.hint + '）'" placement="bottom">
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
      <div class="hint">绑定后遥测数据方可归属到具体航标。
        <span v-if="can('bind')" class="inline-link" @click="goBind">去绑定</span>
        <span v-else class="muted">当前账号无绑定权限，请联系设备运维人员在「绑定配置」办理。</span>
      </div>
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
            <div class="k">关联航标</div>
            <div class="v">
              <template v-if="term.beaconName">
                <el-link type="primary" :underline="false" class="beacon-link" @click="goBeacon(term)">
                  {{ term.beaconName }}
                </el-link>
                <span class="muted mono">{{ term.beaconNo }}</span>
                <span class="muted">· 关系号 {{ term.bindingId }}</span>
              </template>
              <span v-else class="muted">未绑定</span>
            </div>
            <div class="k">数据来源</div><div class="v">{{ isNanbao(term) ? '南保平台接入（只读）' : '本系统自建' }}</div>
            <div class="k">故障摘要</div>
            <div class="v">
              <template v-if="faults.count">
                <el-tag size="small" :type="term.commStatus === 'offline' ? 'danger' : 'warning'" effect="plain">{{ faults.count }} 项</el-tag>
                <span class="fault-text">{{ faults.text }}</span>
              </template>
              <span v-else class="muted">无故障</span>
            </div>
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
              <el-table-column label="航标" min-width="180">
                <template #default="{ row }">
                  <el-link type="primary" :underline="false" class="beacon-link" @click="goBeacon(row)">{{ row.beaconName }}</el-link>
                  <span class="muted mono">{{ row.beaconNo }}</span>
                </template>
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
          <div v-else class="bind-empty">
            <div class="be-title">尚未绑定航标</div>
            <div class="hint">无有效绑定关系，遥测数据暂不归属任何航标。</div>
            <div class="be-ops">
              <el-button v-if="can('bind')" type="primary" size="small" @click="goBind">绑定航标</el-button>
              <span v-else class="muted">当前账号无绑定权限，请联系设备运维人员办理。</span>
            </div>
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

          <div class="section-title" style="margin-top: 16px">
            遥控能力
            <span class="sp" />
            <el-tag size="small" :type="tagType(controlStateTone)" effect="plain">{{ controlStateText.title }}</el-tag>
          </div>
          <div class="ctrl-panel" :class="controlStateTone">
            <div class="cp-title">{{ controlStateText.title }}</div>
            <div class="cp-text">{{ controlStateText.text }}</div>
            <div v-if="controlStateText.hint" class="cp-hint">{{ controlStateText.hint }}</div>
            <div v-if="controlState" class="cp-ops">
              <el-button v-if="controlState === 'noTelemetry'" size="small" plain @click="$router.push('/terminal-status/' + term.id)">查看遥测状态</el-button>
              <el-button v-if="controlState === 'auth' && can('bind')" size="small" plain @click="goBind">去绑定配置核验授权</el-button>
            </div>
          </div>

          <div class="section-title" style="margin-top: 18px">
            操作记录
            <span class="muted">共 {{ controlLogs.length }} 条</span>
          </div>
          <div v-if="controlLogs.length" class="ctl-cards">
            <div v-for="row in controlLogs" :key="row.id" class="ctl-card">
              <div class="cc-head">
                <span class="cc-action">{{ row.action }}</span>
                <el-tag size="small" :type="tagType(dictTone('receipt', row.receiptStatus))" effect="light">
                  {{ dictLabel('receipt', row.receiptStatus) }}
                </el-tag>
                <span class="sp" />
                <span class="cc-id mono">{{ row.id }}</span>
              </div>
              <div class="cc-grid">
                <div><span class="k">目标设备</span><span class="v mono">{{ term.sn }}</span></div>
                <div><span class="k">对应航标</span><span class="v">{{ row.beaconName || '未绑定' }}</span></div>
                <div><span class="k">发起时间</span><span class="v">{{ row.requestedAt }}</span></div>
                <div><span class="k">回执时间</span><span class="v">{{ row.receiptAt || '等待回执' }}</span></div>
              </div>
              <div class="cc-verify">核验说明：{{ row.verifyResult || '—' }}</div>
              <div class="cc-foot">
                <span v-if="row.receiptStatus === 'submitted'" class="muted">超时未回执可查看后续回执与核验结果</span>
                <span v-else class="muted">已结束</span>
                <span class="sp" />
                <el-button
                  v-if="row.receiptStatus === 'submitted' || row.receiptStatus === 'verifying'"
                  link type="primary" size="small"
                  @click="checkReceipt(row)"
                >查看后续回执</el-button>
              </div>
            </div>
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
  CHANNELS, CONTROL_STATE_TEXT, MODELS, advanceReceipt,
  bindingsOf, controlLogsOf, controlStateOf, dictLabel, dictTone, faultSummaryOf, fmtNum,
  isNanbao, logsOf, metricJudgement, simText, tagType, terminalById, useRole
} from '../mock/terminals'

const route = useRoute()
const router = useRouter()
const { can } = useRole()

const tab = ref('base')
const formDrawer = ref(false)
const stopDialog = ref(false)
const controlDialog = ref(false)
const term = computed(() => terminalById(route.params.id))

const bindings = computed(() => (term.value ? bindingsOf(term.value.id) : []))
const logs = computed(() => (term.value ? logsOf(term.value.id) : []))
const controlLogs = computed(() => (term.value ? controlLogsOf(term.value.id) : []))
const faults = computed(() => (term.value ? faultSummaryOf(term.value.id) : { count: 0, text: '', items: [] }))

const judgements = computed(() => {
  if (!term.value) return []
  return ['signal', 'voltage', 'interval', 'drift'].map((m) => metricJudgement(term.value, m))
})

const channelOnline = computed(() => {
  const c = CHANNELS.find((x) => x.value === (term.value && term.value.channel))
  return !!(c && c.online)
})

/** 遥控入口状态：'' 可用；role / capable / auth / noTelemetry / actions 分别对应状态页 */
const controlState = computed(() => (term.value ? controlStateOf(term.value, can('control')) : 'role'))
const showControl = computed(() => controlState.value === '')
const controlStateText = computed(() => CONTROL_STATE_TEXT[controlState.value] || CONTROL_STATE_TEXT.role)
const controlStateTone = computed(() => ({
  '': 'ok',
  role: 'bad',
  capable: 'mute',
  auth: 'warn',
  noTelemetry: 'warn',
  actions: 'mute'
}[controlState.value] || 'mute'))

function modelLabel(v) {
  const hit = MODELS.find((m) => m.value === v)
  return hit ? hit.label : v
}

function checkReceipt(row) {
  const log = advanceReceipt(row.id)
  if (log) ElMessage.success('已请求后续回执，回执状态已更新')
}

/** 关联航标 → 航标档案页（5.2.1.1.3），按编码定位到列表行 */
function goBeacon(row) {
  const no = row && (row.beaconNo || '')
  if (!no) return
  router.push({ path: '/biz_beacon', query: { kw: no } })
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
.beacon-link { font-size: 13px; line-height: 1.3; }
.beacon-link:hover { text-decoration: underline; }
.fault-text { margin-left: 6px; font-size: 12px; color: #b45309; }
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
.bind-empty { margin: 0 0 16px; padding: 18px 16px; border: 1px dashed #dfe6f0; border-radius: 6px; background: #fbfdff; text-align: center; }
.be-title { font-size: 14px; color: #1f2d3d; }
.be-ops { margin-top: 10px; }
.ctrl-panel { border-radius: 6px; padding: 12px 14px; border: 1px solid #e9eef7; background: #f7faff; }
.ctrl-panel.ok { border-color: #c6f0d6; background: #f3fbf6; }
.ctrl-panel.warn { border-color: #ffe3b3; background: #fffaf0; }
.ctrl-panel.bad { border-color: #ffd3d3; background: #fff6f6; }
.ctrl-panel.mute { border-color: #e3e9f2; background: #fafbfd; }
.cp-title { font-size: 13px; color: #1f2d3d; font-weight: 600; margin-bottom: 4px; }
.cp-text { font-size: 12px; color: #5b7ba3; line-height: 1.7; }
.cp-hint { font-size: 12px; color: #8a99ad; margin-top: 4px; }
.cp-ops { margin-top: 8px; }
.ctl-cards { display: grid; grid-template-columns: repeat(auto-fill, minmax(360px, 1fr)); gap: 12px; padding-bottom: 18px; }
.ctl-card { border: 1px solid #e9eef7; border-radius: 6px; padding: 12px 14px; background: #fff; }
.cc-head { display: flex; align-items: center; gap: 8px; }
.cc-action { font-size: 13px; font-weight: 600; color: #1f2d3d; }
.cc-id { color: #8a99ad; }
.cc-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 4px 12px; margin-top: 8px; font-size: 12px; }
.cc-grid .k { color: #8a99ad; margin-right: 6px; }
.cc-grid .v { color: #1f2d3d; }
.cc-verify { margin-top: 8px; font-size: 12px; color: #5b7ba3; line-height: 1.6; }
.cc-foot { display: flex; align-items: center; margin-top: 6px; font-size: 12px; }
</style>
