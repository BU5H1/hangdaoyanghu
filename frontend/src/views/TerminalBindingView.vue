<template>
  <div class="page-wrap">
    <div class="tt-head">
      <span class="bar" />
      <h3>绑定配置</h3>
      <span class="sub">任一时刻同一航标、同一终端各仅一条有效关系</span>
      <span class="sp" />
      <div class="acts">
        <el-button v-if="can('bind')" type="primary" :icon="Plus" @click="openWizard()">新建绑定</el-button>
        <el-button :icon="Refresh" @click="refreshAll">刷新</el-button>
      </div>
    </div>


    <div class="panel">
      <div class="chip-row">
        <div class="chip ok"><div class="n">{{ activeList.length }}</div><div class="l">有效关系</div></div>
        <div class="chip info"><div class="n">{{ boundBeacons }}</div><div class="l">已绑定航标</div></div>
        <div class="chip mute"><div class="n">{{ unboundTerminals.length }}</div><div class="l">未绑定终端</div></div>
        <div class="chip warn"><div class="n">{{ pendingVerify }}</div><div class="l">待核验关系</div></div>
        <div class="chip mute"><div class="n">{{ historyList.length }}</div><div class="l">历史关系</div></div>
      </div>
    </div>

    <div class="panel filter-panel">
      <el-form :inline="true" size="default" @submit.prevent>
        <el-form-item label="航标编码">
          <el-input v-model="q.beaconNo" clearable placeholder="QZHB0001" style="width: 140px" @keyup.enter="doSearch" />
        </el-form-item>
        <el-form-item label="终端序列号">
          <el-input v-model="q.terminalSn" clearable placeholder="SN-2025-0451" style="width: 168px" @keyup.enter="doSearch" />
        </el-form-item>
        <el-form-item label="点位">
          <el-input v-model="q.point" clearable placeholder="设标位置" style="width: 150px" @keyup.enter="doSearch" />
        </el-form-item>
        <el-form-item label="生效时段">
          <el-date-picker
            v-model="q.range"
            type="daterange"
            unlink-panels
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="YYYY-MM-DD"
            :shortcuts="rangeShortcuts"
            style="width: 248px"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :icon="Search" @click="doSearch">查询</el-button>
          <el-button :icon="RefreshRight" @click="doReset">重置</el-button>
        </el-form-item>
      </el-form>
    </div>

    <div class="panel" style="padding-bottom: 6px">
      <el-tabs v-model="tab">
        <el-tab-pane label="当前有效关系" name="active">
          <div style="padding-bottom: 12px">
            <el-table :data="filteredActive" size="default" stripe>
              <el-table-column prop="id" label="关系号" width="92" />
              <el-table-column label="航标" min-width="180">
                <template #default="{ row }">
                  {{ row.beaconName }} <span class="muted mono">{{ row.beaconNo }}</span>
                </template>
              </el-table-column>
              <el-table-column label="终端" min-width="180">
                <template #default="{ row }">
                  <span class="mono">{{ row.terminalSn }}</span>
                  <span class="muted"> · {{ termModel(row.terminalId) }}</span>
                </template>
              </el-table-column>
              <el-table-column label="变更类型" width="96">
                <template #default="{ row }">
                  <el-tag size="small" :type="tagType(dictTone('changeType', row.changeType))" effect="plain">
                    {{ dictLabel('changeType', row.changeType) }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="effectiveFrom" label="生效时间" width="172" />
              <el-table-column label="失效时间" width="176">
                <template #default="{ row }">
                  <span
                    v-if="row.effectiveTo"
                    class="mono planned"
                    :title="'预定失效时间：' + row.effectiveTo + '，到期自动失效并转入历史关系'"
                  >{{ row.effectiveTo }}</span>
                  <span v-else class="muted">长期有效</span>
                </template>
              </el-table-column>
              <el-table-column label="核验结果" min-width="212">
                <template #default="{ row }">
                  <div class="verify-cell">
                    <span>接收通道：{{ row.channel || '—' }} <em class="ok">核验通过</em></span>
                    <span>控制能力：{{ row.controlCapability }}</span>
                  </div>
                </template>
              </el-table-column>
              <el-table-column label="操作" width="196" fixed="right">
                <template #default="{ row }">
                  <el-button link type="primary" @click="$router.push('/terminal-devices/' + row.terminalId)">终端详情</el-button>
                  <el-button v-if="can('bind') && !isNanbao(terminalById(row.terminalId))" link type="primary" @click="openReplace(row)">换绑</el-button>
                  <el-button v-if="can('bind')" link type="danger" @click="openUnbind(row)">解绑</el-button>
                </template>
              </el-table-column>
              <template #empty>
                <div class="empty-box">{{ emptyTextActive }}</div>
              </template>
            </el-table>
          </div>
        </el-tab-pane>

        <el-tab-pane label="历史关系" name="history">
          <div style="padding-bottom: 12px">
            <el-table :data="filteredHistory" size="default" stripe>
              <el-table-column prop="id" label="关系号" width="92" />
              <el-table-column label="航标" min-width="180">
                <template #default="{ row }">
                  {{ row.beaconName }} <span class="muted mono">{{ row.beaconNo }}</span>
                </template>
              </el-table-column>
              <el-table-column label="终端" min-width="170">
                <template #default="{ row }"><span class="mono">{{ row.terminalSn }}</span></template>
              </el-table-column>
              <el-table-column label="变更类型" width="96">
                <template #default="{ row }">{{ dictLabel('changeType', row.changeType) }}</template>
              </el-table-column>
              <el-table-column prop="effectiveFrom" label="生效时间" width="172" />
              <el-table-column label="失效时间" width="176">
                <template #default="{ row }">{{ row.effectiveTo || '—' }}</template>
              </el-table-column>
              <el-table-column prop="reason" label="失效原因" min-width="200" show-overflow-tooltip />
              <template #empty>
                <div class="empty-box">{{ emptyTextHistory }}</div>
              </template>
            </el-table>
          </div>
        </el-tab-pane>
      </el-tabs>
    </div>

    <!-- P-07 三步绑定向导 -->
    <el-dialog v-model="wizard" :title="mode === 'replace' ? '更换绑定关系' : '新建绑定关系'" width="780px" top="7vh" :close-on-click-modal="false">
      <el-steps :active="step" align-center finish-status="success" style="margin-bottom: 20px">
        <el-step title="选择对象" description="终端与航标" />
        <el-step title="核对信息" description="候选与核验" />
        <el-step title="完成" description="关系生效" />
      </el-steps>

      <div v-if="step === 0" class="wz-body">
        <div class="wz-col">
          <div class="section-title">1. 选择终端</div>
          <el-select
            v-model="picked.terminalId"
            filterable
            :disabled="mode === 'replace'"
            placeholder="请选择未绑定的在用终端（可搜序列号 / 安装点）"
            popper-class="bind-select-popper"
            style="width: 100%"
          >
            <el-option
              v-for="t in terminalOptions"
              :key="t.id"
              :label="t.sn + ' · ' + t.model + ' · ' + (t.installPoint || '')"
              :value="t.id"
            >
              <div class="opt">
                <div class="opt-line">
                  <span class="opt-key mono">{{ t.sn }}</span>
                  <span class="opt-sub">{{ t.model }}</span>
                  <el-tag size="small" :type="tagType(dictTone('commStatus', t.commStatus))" effect="light">
                    {{ dictLabel('commStatus', t.commStatus) }}
                  </el-tag>
                </div>
                <div class="opt-meta">
                  <span class="opt-point">{{ t.installPoint || '未填安装位置' }}</span>
                  <span class="opt-time">最后上报 {{ t.lastReport || '—' }}</span>
                </div>
              </div>
            </el-option>
          </el-select>
          <p class="hint" style="margin-top: 8px">
            <template v-if="mode === 'replace'">更换绑定沿用原终端，只替换航标；原关系同时失效，历史关系保留。</template>
            <template v-else>仅列出自建、在用（或待投用）且当前无有效关系的终端；南保接入与停用设备不允许参与绑定。检索框支持按序列号或安装位置搜索。</template>
          </p>
        </div>
        <div class="wz-col">
          <div class="section-title">{{ mode === 'replace' ? '2. 选择新航标' : '2. 选择航标' }}</div>
          <el-select
            v-model="picked.beaconId"
            filterable
            placeholder="请选择候选航标（可搜名称 / 编码）"
            popper-class="bind-select-popper"
            style="width: 100%"
          >
            <el-option
              v-for="b in candidateBeacons"
              :key="b.id"
              :label="b.name + '（' + b.no + '）· ' + (b.point || '')"
              :value="b.id"
            >
              <div class="opt">
                <div class="opt-line">
                  <span class="opt-key">{{ b.name }}</span>
                  <span class="opt-sub mono">{{ b.no }}</span>
                </div>
                <div class="opt-meta">
                  <span class="opt-point">{{ b.point || '未填设标位置' }}</span>
                </div>
              </div>
            </el-option>
          </el-select>
          <p class="hint" style="margin-top: 8px">
            已绑定其他终端的航标、已归档航标与外部只读对象不出现在候选列表。检索框支持按航标名称或编码搜索。
          </p>
        </div>
      </div>

      <div v-else-if="step === 1" class="wz-body">
        <div class="wz-col">
          <div class="section-title">终端信息</div>
          <div class="kv">
            <div class="k">序列号</div><div class="v mono">{{ pickedTerminal && pickedTerminal.sn }}</div>
            <div class="k">型号 / 固件</div><div class="v">{{ pickedTerminal && pickedTerminal.model }} / {{ pickedTerminal && pickedTerminal.firmware }}</div>
            <div class="k">安装位置</div><div class="v">{{ (pickedTerminal && pickedTerminal.installPoint) || '—' }}</div>
            <div class="k">投用状态</div><div class="v">{{ dictLabel('useStatus', pickedTerminal && pickedTerminal.useStatus) }}</div>
          </div>
        </div>
        <div class="wz-col">
          <div class="section-title">航标信息</div>
          <div class="kv">
            <div class="k">航标名称</div><div class="v">{{ pickedBeacon && pickedBeacon.name }}</div>
            <div class="k">航标编码</div><div class="v mono">{{ pickedBeacon && pickedBeacon.no }}</div>
            <div class="k">设标位置</div><div class="v">{{ pickedBeacon && pickedBeacon.point }}</div>
            <div class="k">管理单位</div><div class="v">{{ pickedBeacon && pickedBeacon.unit }}</div>
          </div>
        </div>

        <div v-if="mode === 'replace'" class="wz-full">
          <div class="section-title">变更关系</div>
          <div class="kv">
            <div class="k">原航标</div>
            <div class="v">{{ replaceFrom.beaconName }} <span class="muted mono">{{ replaceFrom.beaconNo }}</span> · 关系号 {{ replaceFrom.id }}</div>
            <div class="k">新航标</div>
            <div class="v">{{ pickedBeacon && pickedBeacon.name }} <span class="muted mono">{{ pickedBeacon && pickedBeacon.no }}</span></div>
            <div class="k">原关系处理</div>
            <div class="v">提交后原关系同时失效，历史关系与遥测归属记录保留</div>
          </div>
        </div>

        <div class="wz-full">
          <div class="section-title">绑定前核验（分项呈现，不合并为「核验通过」）</div>
          <div class="verify-row">
            <div class="vk">
              <span class="vk-name">接收通道核验</span>
              <span class="vk-val">
                <el-tag size="small" type="success" effect="plain">通过</el-tag>
                {{ (pickedTerminal && pickedTerminal.channel) || '未配置通道' }}
              </span>
              <span class="vk-note">确认终端上报将落到本航标对应的遥测归属</span>
            </div>
            <div class="vk">
              <span class="vk-name">控制能力核验</span>
              <span class="vk-val">
                <el-tag size="small" :type="pickedTerminal && pickedTerminal.controlCapable ? 'success' : 'info'" effect="plain">
                  {{ pickedTerminal && pickedTerminal.controlCapable ? '支持' : '不支持' }}
                </el-tag>
                {{ pickedTerminal && pickedTerminal.controlCapable ? '可下发远程控制' : '仅接收遥测，无控制入口' }}
              </span>
              <span class="vk-note">控制能力与通道核验分开记录，避免以「核验通过」掩盖控制不可用</span>
            </div>
          </div>
          <el-form label-width="82px" size="default" style="margin-top: 10px">
            <el-form-item :label="mode === 'replace' ? '换绑原因' : '绑定原因'" :required="mode === 'replace'">
              <el-input
                v-model="picked.reason"
                type="textarea"
                :rows="2"
                :placeholder="mode === 'replace' ? '如：原航标调整，终端改绑至新航标' : '如：新增终端投用，首次绑定'"
                maxlength="120"
              />
            </el-form-item>
            <el-form-item label="失效时间">
              <el-date-picker
                v-model="picked.effectiveTo"
                type="datetime"
                value-format="YYYY-MM-DD HH:mm:ss"
                placeholder="留空表示长期有效"
                :disabled-date="(d) => d.getTime() < Date.now()"
                style="width: 240px"
                clearable
              />
              <span class="hint" style="margin-left: 10px">预定失效时间到期后关系自动失效并转入历史关系</span>
            </el-form-item>
          </el-form>
          <el-checkbox v-model="picked.confirmed">我已核对以上候选与核验信息</el-checkbox>
        </div>
      </div>

      <div v-else class="wz-result">
        <el-icon class="ok-icon"><CircleCheckFilled /></el-icon>
        <div class="ok-title">{{ mode === 'replace' ? '换绑已生效' : '绑定关系已生效' }}</div>
        <div class="hint" style="margin-top: 6px">
          关系号 {{ result && result.id }} · 生效时间 {{ result && result.effectiveFrom }} · 失效时间 {{ (result && result.effectiveTo) || '长期有效' }}
        </div>
        <div class="snapshot">
          <div class="section-title" style="margin-bottom: 8px">本次关系快照</div>
          <div class="kv">
            <div class="k">航标</div><div class="v">{{ snap.beacon.name }} <span class="muted mono">{{ snap.beacon.no }}</span></div>
            <div class="k">终端</div><div class="v mono">{{ snap.terminal.sn }} · {{ snap.terminal.model }}</div>
            <div class="k">接收通道</div><div class="v">{{ (result && result.channel) || '—' }}</div>
            <div class="k">控制能力</div><div class="v">{{ result && result.controlCapability }}</div>
          </div>
        </div>
      </div>

      <template #footer>
        <el-button v-if="step < 2" @click="wizard = false">取消</el-button>
        <el-button v-if="step === 0" type="primary" :disabled="!picked.terminalId || !picked.beaconId" @click="step = 1">下一步</el-button>
        <el-button v-if="step === 1" @click="step = 0">上一步</el-button>
        <el-button v-if="step === 1" type="primary" :disabled="!picked.confirmed || (mode === 'replace' && !picked.reason.trim())" @click="commit">
          {{ mode === 'replace' ? '确认换绑' : '确认绑定' }}
        </el-button>
        <el-button v-if="step === 2" @click="resetWizard">再绑一台</el-button>
        <el-button v-if="step === 2" type="primary" @click="wizard = false">完成</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="unbindDlg" title="解绑确认" width="460px">
      <template v-if="unbinding">
        <div class="hint" style="margin-bottom: 10px">
          将解除 <b>{{ unbinding.beaconName }}</b>（{{ unbinding.beaconNo }}）与终端
          <span class="mono">{{ unbinding.terminalSn }}</span> 的绑定关系，历史关系与记录保留。
        </div>
        <div class="expiry-callout">
          <div class="expiry-head">
            <span class="expiry-label">关系失效时间</span>
            <span class="expiry-badge">确认后立即失效</span>
          </div>
          <div class="expiry-time">{{ unbindAt }}</div>
          <div class="expiry-sub">
            生效时间 {{ unbinding.effectiveFrom }}<span class="dot">·</span>关系号 {{ unbinding.id }}
          </div>
          <div v-if="unbinding.effectiveTo" class="expiry-sub warn">
            原预定失效 {{ unbinding.effectiveTo }}，解绑后提前至当前时刻
          </div>
          <div v-else class="expiry-sub">原为长期有效</div>
        </div>
        <el-form label-width="92px" size="default">
          <el-form-item label="解绑原因" required>
            <el-input v-model="unbindReason" type="textarea" :rows="3" placeholder="必填，如：设备更换 / 点位撤销 / 航标拆除" maxlength="120" show-word-limit />
          </el-form-item>
        </el-form>
      </template>
      <template #footer>
        <el-button @click="unbindDlg = false">取消</el-button>
        <el-button type="danger" :disabled="!unbindReason.trim()" @click="commitUnbind">确认解绑</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, reactive, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Plus, Refresh, RefreshRight, Search } from '@element-plus/icons-vue'
import {
  BEACONS, BINDINGS, TERMINALS, activeBindingOf, addBinding, dictLabel, dictTone, fmtTime,
  isNanbao, refreshAll as refreshDerived, snapshotOf, sweepExpiredBindings, tagType, terminalById, unbind, useRole
} from '../mock/terminals'

const route = useRoute()
const { can } = useRole()

const tab = ref('active')
const activeList = computed(() => BINDINGS.filter((b) => b.status === 'active'))
const historyList = computed(() =>
  BINDINGS.filter((b) => b.status !== 'active').sort((a, b) => String(b.effectiveTo).localeCompare(String(a.effectiveTo)))
)
const boundBeacons = computed(() => new Set(activeList.value.map((b) => b.beaconId)).size)
const unboundTerminals = computed(() =>
  TERMINALS.filter((t) => !isNanbao(t) && t.useStatus !== 'stopped' && !activeBindingOf(t.id))
)
const pendingVerify = computed(() => activeList.value.filter((b) => b.verifyStatus !== 'verified').length)

/* 预定失效时间到期→自动失效并转入历史（页面进入时先扫一次） */
sweepExpiredBindings()

/* 刷新：先按当前时间结算预定失效，再同步终端绑定状态 */
function refreshAll() {
  const expired = sweepExpiredBindings()
  refreshDerived()
  if (expired) ElMessage.warning(expired + ' 条关系已到预定失效时间，已自动失效并转入历史关系')
  else ElMessage.success('已刷新')
}

/* ---------- 检索 ---------- */
const q = reactive({ beaconNo: '', terminalSn: '', point: '', range: [] })
const applied = ref({ beaconNo: '', terminalSn: '', point: '', from: '', to: '' })

function doSearch() {
  const r = Array.isArray(q.range) ? q.range : []
  applied.value = {
    beaconNo: String(q.beaconNo || '').trim(),
    terminalSn: String(q.terminalSn || '').trim(),
    point: String(q.point || '').trim(),
    from: r[0] || '',
    to: r[1] || ''
  }
}
function doReset() {
  Object.assign(q, { beaconNo: '', terminalSn: '', point: '', range: [] })
  doSearch()
}
function beaconById(id) {
  return BEACONS.find((b) => b.id === id) || null
}
function matchRow(b) {
  const a = applied.value
  if (a.beaconNo && !String(b.beaconNo || '').toLowerCase().includes(a.beaconNo.toLowerCase())) return false
  if (a.terminalSn && !String(b.terminalSn || '').toLowerCase().includes(a.terminalSn.toLowerCase())) return false
  if (a.point) {
    const bn = beaconById(b.beaconId)
    const p = bn ? String(bn.point || '') : ''
    if (!p.toLowerCase().includes(a.point.toLowerCase())) return false
  }
  if (a.from || a.to) {
    const start = String(b.effectiveFrom || '').slice(0, 10)
    if (a.from && start < a.from) return false
    if (a.to && start > a.to) return false
  }
  return true
}
function fmtYmd(d) {
  const p = (n) => String(n).padStart(2, '0')
  return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate())
}
const rangeShortcuts = [
  { text: '近 30 天', value: () => { const e = new Date(); const s = new Date(); s.setDate(s.getDate() - 29); return [fmtYmd(s), fmtYmd(e)] } },
  { text: '近 90 天', value: () => { const e = new Date(); const s = new Date(); s.setDate(s.getDate() - 89); return [fmtYmd(s), fmtYmd(e)] } },
  { text: '近一年', value: () => { const e = new Date(); const s = new Date(); s.setFullYear(s.getFullYear() - 1); return [fmtYmd(s), fmtYmd(e)] } },
  { text: '今年', value: () => [fmtYmd(new Date(new Date().getFullYear(), 0, 1)), fmtYmd(new Date())] }
]

const hasFilter = computed(() => {
  const a = applied.value
  return !!(a.beaconNo || a.terminalSn || a.point || a.from || a.to)
})
const emptyTextActive = computed(() => (hasFilter.value ? '没有符合条件的有效关系' : '暂无有效绑定关系'))
const emptyTextHistory = computed(() => (hasFilter.value ? '没有符合条件的历史关系' : '暂无历史关系'))
const filteredActive = computed(() => activeList.value.filter(matchRow))
const filteredHistory = computed(() => historyList.value.filter(matchRow))

function termModel(id) {
  const t = terminalById(id)
  return t ? t.model : '—'
}

/* ---------- 向导 ---------- */
const wizard = ref(false)
const step = ref(0)
const mode = ref('first')
const replaceFrom = ref(null)
const result = ref(null)
const snap = ref({ beacon: {}, terminal: {} })
const picked = reactive({ terminalId: '', beaconId: '', reason: '', confirmed: false, effectiveTo: '' })

const pickedTerminal = computed(() => terminalById(picked.terminalId))
const pickedBeacon = computed(() => BEACONS.find((b) => b.id === picked.beaconId) || null)
const terminalOptions = computed(() => {
  if (mode.value === 'replace') {
    const t = pickedTerminal.value
    return t ? [t] : []
  }
  return unboundTerminals.value
})
const candidateBeacons = computed(() => {
  const taken = new Set(BINDINGS.filter((b) => b.status === 'active').map((b) => b.beaconId))
  return BEACONS.filter((b) => !b.archived && !taken.has(b.id))
})

function openWizard() {
  resetWizard()
  mode.value = 'first'
  wizard.value = true
  const preset = route.query.terminalId
  if (preset) {
    const t = terminalById(preset)
    if (t && !activeBindingOf(t.id) && !isNanbao(t) && t.useStatus !== 'stopped') picked.terminalId = t.id
  }
}
function openReplace(row) {
  resetWizard()
  mode.value = 'replace'
  replaceFrom.value = row
  picked.terminalId = row.terminalId
  wizard.value = true
}
function resetWizard() {
  step.value = 0
  result.value = null
  mode.value = 'first'
  replaceFrom.value = null
  Object.assign(picked, { terminalId: '', beaconId: '', reason: '', confirmed: false, effectiveTo: '' })
}

function commit() {
  const isReplace = mode.value === 'replace'
  const b = addBinding({
    terminalId: picked.terminalId,
    beaconId: picked.beaconId,
    changeType: isReplace ? 'replace' : 'first',
    reason: picked.reason || (isReplace ? '更换绑定' : '首次绑定'),
    operator: can('bind') ? '设备运维 · 陈工' : '系统',
    effectiveTo: picked.effectiveTo || ''
  })
  if (!b) {
    ElMessage.error('关系已被其他操作变更，请刷新后重试')
    return
  }
  result.value = b
  snap.value = snapshotOf(b)
  step.value = 2
  ElMessage.success(mode.value === 'replace' ? '换绑已生效' : '绑定关系已生效')
}

/* ---------- 解绑 ---------- */
const unbindDlg = ref(false)
const unbinding = ref(null)
const unbindReason = ref('')
const unbindAt = ref('')
let unbindClock = null
function stopUnbindClock() {
  if (unbindClock) { clearInterval(unbindClock); unbindClock = null }
}

function openUnbind(row) {
  unbinding.value = row
  unbindReason.value = ''
  unbindAt.value = fmtTime(Date.now())
  unbindDlg.value = true
  stopUnbindClock()
  unbindClock = setInterval(() => { unbindAt.value = fmtTime(Date.now()) }, 1000)
}
function commitUnbind() {
  if (!unbinding.value || !unbindReason.value.trim()) return
  unbind(unbinding.value.terminalId, unbindReason.value.trim(), '设备运维 · 陈工')
  ElMessage.success('解绑完成')
  stopUnbindClock()
  unbindDlg.value = false
  refreshDerived()
}
watch(unbindDlg, (open) => { if (!open) stopUnbindClock() })
onBeforeUnmount(stopUnbindClock)
</script>

<style scoped>
.filter-panel :deep(.el-form) { display: flex; align-items: center; flex-wrap: wrap; gap: 6px; }
.filter-panel :deep(.el-form-item) { margin-right: 0; margin-bottom: 0; }
.filter-panel :deep(.el-form-item__label) { padding-right: 4px; font-size: 12px; }
.filter-panel :deep(.el-input__inner) { padding-left: 8px; }
.filter-panel :deep(.el-form-item:last-child) { margin-left: auto; margin-right: 0; }
.filter-panel :deep(.el-button) { padding: 8px 9px; }
.planned { color: #b88230; }
.filter-panel :deep(.el-button .el-icon),
.filter-panel :deep(.el-input__icon) { width: 13px; height: 13px; font-size: 13px; }
.mono { font-family: Consolas, "Courier New", monospace; font-size: 12px; }
.verify-cell { display: flex; flex-direction: column; font-size: 12px; line-height: 1.6; color: #4a5c73; }
.verify-cell .ok { color: #019c6c; font-style: normal; }
.wz-body { display: grid; grid-template-columns: 1fr 1fr; gap: 18px 24px; min-height: 190px; }
.wz-full { grid-column: 1 / -1; border-top: 1px dashed #e9eef7; padding-top: 14px; }
.wz-col .kv { grid-template-columns: 92px minmax(0, 1fr); }
.verify-row { display: flex; flex-direction: column; gap: 8px; }
.vk { display: grid; grid-template-columns: 110px 210px minmax(0, 1fr); align-items: center; gap: 10px; font-size: 13px; }
.vk-name { color: #4a5c73; font-weight: 600; }
.vk-note { color: #8a99ad; font-size: 12px; }
.wz-result { text-align: center; padding: 8px 0 4px; }
.ok-icon { font-size: 44px; color: #01b27b; }
.ok-title { font-size: 16px; font-weight: 700; color: #1845a0; margin-top: 8px; }
.snapshot { margin: 16px auto 0; max-width: 520px; text-align: left; background: #f7faff; border: 1px solid #e9eef7; border-radius: 6px; padding: 12px 14px; }
.snapshot .kv { grid-template-columns: 76px minmax(0, 1fr); }

/* 解绑确认：关系失效时间 */
.expiry-callout {
  background: #fffaf1; border: 1px solid #f3e0bd; border-left: 3px solid #e6a23c;
  border-radius: 6px; padding: 10px 14px 11px; margin-bottom: 14px;
}
.expiry-head { display: flex; align-items: center; gap: 10px; }
.expiry-label { font-size: 12px; color: #9a7a44; letter-spacing: .02em; }
.expiry-badge {
  font-size: 11px; line-height: 18px; padding: 0 7px; border-radius: 9px;
  color: #a86400; background: #fdf0d6; border: 1px solid #f2ddb6;
}
.expiry-time {
  font-family: Consolas, "Courier New", monospace; font-size: 22px; font-weight: 700;
  line-height: 1.35; color: #a86400; letter-spacing: .01em;
}
.expiry-sub { font-size: 12px; color: #8a99ad; line-height: 1.7; }
.expiry-sub .dot { margin: 0 5px; color: #c6d1df; }
.expiry-sub.warn { color: #b88230; }
</style>
<style>
.bind-select-popper {
  min-width: 440px;
}
.bind-select-popper .el-select-dropdown__item {
  height: auto;
  line-height: 1.45;
  padding: 7px 12px;
}
.bind-select-popper .opt .opt-line {
  display: flex;
  align-items: center;
  gap: 8px;
}
.bind-select-popper .opt .opt-key {
  font-weight: 600;
  color: #1f2d3d;
}
.bind-select-popper .opt .opt-sub {
  color: #5b7ba3;
}
.bind-select-popper .opt .opt-meta {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-top: 2px;
  font-size: 12px;
  color: #7b8a9c;
  white-space: nowrap;
}
.bind-select-popper .opt .opt-point {
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 240px;
}
.bind-select-popper .opt .opt-time {
  margin-left: auto;
  color: #93a1b2;
}
</style>
