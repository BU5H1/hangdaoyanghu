<template>
  <div class="page-wrap">
    <div class="tt-head">
      <span class="bar" />
      <h3>终端设备</h3>
      <span class="sub">一设备一档 · 投用状态与在线状态分离监管</span>
      <span class="sp" />
      <div class="acts">
        <el-button v-if="can('edit')" type="primary" :icon="Plus" @click="openCreate">新增设备</el-button>
        <el-button :icon="Refresh" @click="refreshAll">刷新</el-button>
      </div>
    </div>

    <div class="panel">
      <div class="chip-row">
        <div v-for="c in chips" :key="c.label" class="chip" :class="c.tone">
          <div class="n">{{ c.n }}</div>
          <div class="l">{{ c.label }}</div>
        </div>
      </div>
    </div>

    <div class="panel filter-panel">
      <el-form :inline="true" size="default" @submit.prevent>
        <el-form-item>
          <el-input v-model="query.sn" clearable placeholder="序列号" style="width: 108px" @keyup.enter="search" />
        </el-form-item>
        <el-form-item>
          <el-input v-model="query.model" clearable placeholder="型号" style="width: 86px" @keyup.enter="search" />
        </el-form-item>
        <el-form-item>
          <el-input v-model="query.installPoint" clearable placeholder="安装位置" style="width: 110px" @keyup.enter="search" />
        </el-form-item>
        <el-form-item label="投用状态">
          <el-select v-model="query.useStatus" clearable placeholder="全部" style="width: 90px">
            <el-option v-for="o in DICTS.useStatus" :key="o.value" :label="o.label" :value="o.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="在线状态">
          <el-select v-model="query.commStatus" clearable placeholder="全部" style="width: 100px">
            <el-option v-for="o in DICTS.commStatus" :key="o.value" :label="o.label" :value="o.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="绑定状态">
          <el-select v-model="query.bindState" clearable placeholder="全部" style="width: 88px">
            <el-option v-for="o in DICTS.bindStatus" :key="o.value" :label="o.label" :value="o.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="数据来源">
          <el-select v-model="query.source" clearable placeholder="全部" style="width: 90px">
            <el-option label="自建终端" value="self" />
            <el-option label="南保接入" value="nanbao" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :icon="Search" @click="search">查询</el-button>
          <el-button :icon="RefreshLeft" @click="reset">重置</el-button>
        </el-form-item>
      </el-form>
    </div>

    <div class="panel table-panel">
      <el-table
        v-loading="loading"
        :data="pageRows"
        stripe
        height="calc(100vh - 486px)"
        @row-dblclick="(row) => goDetail(row)"
      >
        <el-table-column label="序列号" width="146">
          <template #default="{ row }">
            <div class="sn-cell">
              <el-link type="primary" :underline="false" class="sn-link mono" @click="goDetail(row)">{{ row.sn }}</el-link>
              <el-tooltip v-if="isNanbao(row)" content="南保接入 · 只读，修改请在南方保障平台办理" placement="top">
                <el-tag size="small" type="info" effect="plain" class="nb-tag">南保</el-tag>
              </el-tooltip>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="model" label="设备型号" width="84" />
        <el-table-column label="固件版本" width="90">
          <template #default="{ row }"><span class="mono">{{ row.firmware || '—' }}</span></template>
        </el-table-column>
        <el-table-column prop="installPoint" label="安装位置" min-width="146" show-overflow-tooltip />
        <el-table-column label="关联航标" min-width="158">
          <template #default="{ row }">
            <div v-if="row.beaconName" class="bind-cell">
              <el-link type="primary" :underline="false" class="beacon-link" @click="goBeacon(row)">
                {{ row.beaconName }}
              </el-link>
              <span class="muted mono">{{ row.beaconNo }}</span>
            </div>
            <span v-else class="muted">未绑定</span>
          </template>
        </el-table-column>
        <el-table-column label="最后上报" width="104">
          <template #default="{ row }">
            <el-tooltip v-if="row.lastSampleAt" :content="row.lastReport" placement="top">
              <span>{{ fmtRel(row.lastSampleAt) }}</span>
            </el-tooltip>
            <span v-else class="muted">—</span>
          </template>
        </el-table-column>
        <el-table-column label="在线状态" width="106">
          <template #default="{ row }">
            <el-tooltip :content="commDesc(row)" placement="top">
              <el-tag size="small" :type="tagType(dictTone('commStatus', row.commStatus))" effect="light">
                {{ dictLabel('commStatus', row.commStatus) }}
              </el-tag>
            </el-tooltip>
          </template>
        </el-table-column>
        <el-table-column label="故障摘要" min-width="158">
          <template #default="{ row }">
            <el-tooltip v-if="faultOf(row).count" placement="top">
              <template #content>
                <div v-for="(it, i) in faultOf(row).items" :key="i" class="fault-tip">
                  {{ it.at }} · {{ it.title }}<br /><span class="fault-tip-d">{{ it.detail }}</span>
                </div>
                <div v-if="!faultOf(row).items.length" class="fault-tip">{{ faultOf(row).text }}</div>
              </template>
              <span class="fault-cell">
                <el-tag size="small" :type="faultTone(row)" effect="plain">{{ faultOf(row).count }} 项</el-tag>
                <span class="fault-text">{{ faultOf(row).text }}</span>
              </span>
            </el-tooltip>
            <span v-else class="muted">无故障</span>
          </template>
        </el-table-column>
        <el-table-column label="投用状态" width="90">
          <template #default="{ row }">
            <el-tag size="small" :type="tagType(dictTone('useStatus', row.useStatus))" effect="light">
              {{ dictLabel('useStatus', row.useStatus) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="186" fixed="right">
          <template #default="{ row }">
            <div class="op-cell">
              <el-button link type="primary" @click="goDetail(row)">详情</el-button>
              <el-button v-if="can('edit') && !isNanbao(row)" link type="primary" @click="openEdit(row)">编辑</el-button>
              <el-button v-if="can('stop') && !isNanbao(row) && row.useStatus !== 'stopped'" link type="danger" @click="openStop(row)">停用</el-button>
              <el-button v-if="controlVisible(row)" link type="primary" @click="openControl(row)">控制</el-button>
            </div>
          </template>
        </el-table-column>
        <template #empty>
          <div class="empty-box">
            暂无终端设备<br />
            <span class="hint">点击右上角「新增设备」登记第一台外场终端</span>
          </div>
        </template>
      </el-table>

      <el-pagination
        v-model:current-page="pageNum"
        v-model:page-size="pageSize"
        :total="rows.length"
        :page-sizes="[10, 20, 50]"
        layout="total, sizes, prev, pager, next, jumper"
        background
        @size-change="() => (pageNum = 1)"
        @current-change="() => {}"
      />
    </div>

    <TerminalFormDrawer v-model="formDrawer" :terminal="editing" @saved="refreshAll" />
    <TerminalStopDialog
      v-model="stopDialog"
      :terminal="stopping"
      @stopped="refreshAll"
      @goto-binding="() => $router.push({ path: '/terminal-bindings', query: { terminalId: stopping.id } })"
    />
    <TerminalControlDrawer v-model="controlDialog" :terminal="controlling" @sent="refreshAll" />
  </div>
</template>

<script setup>
import { computed, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { Plus, Refresh, RefreshLeft, Search } from '@element-plus/icons-vue'
import TerminalFormDrawer from '../components/TerminalFormDrawer.vue'
import TerminalStopDialog from '../components/TerminalStopDialog.vue'
import TerminalControlDrawer from '../components/TerminalControlDrawer.vue'
import {
  DICTS, TERMINALS, dictLabel, dictTone, faultSummaryOf, fmtRel, isNanbao, refreshAll as refreshDerived, tagType, useRole
} from '../mock/terminals'

const router = useRouter()
const { can } = useRole()

const loading = ref(false)
const query = reactive({ sn: '', model: '', installPoint: '', useStatus: '', commStatus: '', bindState: '', source: '' })
const applied = reactive({ ...query })

const pageNum = ref(1)
const pageSize = ref(10)

const rows = computed(() => {
  const has = (v, kw) => String(v || '').toLowerCase().indexOf(kw) >= 0
  const sn = (applied.sn || '').trim().toLowerCase()
  const model = (applied.model || '').trim().toLowerCase()
  const point = (applied.installPoint || '').trim().toLowerCase()
  return TERMINALS.filter((t) => {
    if (applied.useStatus && t.useStatus !== applied.useStatus) return false
    if (applied.commStatus && t.commStatus !== applied.commStatus) return false
    if (applied.bindState && t.bindState !== applied.bindState) return false
    if (applied.source && t.source !== applied.source) return false
    if (sn && !has(t.sn, sn)) return false
    if (model && !has(t.model, model)) return false
    if (point && !has(t.installPoint, point)) return false
    return true
  })
})

const pageRows = computed(() => rows.value.slice((pageNum.value - 1) * pageSize.value, pageNum.value * pageSize.value))

const chips = computed(() => {
  const all = TERMINALS
  const count = (fn) => all.filter(fn).length
  return [
    { label: '在用', n: count((t) => t.useStatus === 'in_service'), tone: 'ok' },
    { label: '待投用', n: count((t) => t.useStatus === 'pending'), tone: 'info' },
    { label: '停用', n: count((t) => t.useStatus === 'stopped'), tone: 'mute' },
    { label: '在线', n: count((t) => t.commStatus === 'online'), tone: 'ok' },
    { label: '数据超期', n: count((t) => t.commStatus === 'overdue'), tone: 'warn' },
    { label: '离线', n: count((t) => t.commStatus === 'offline'), tone: 'bad' },
    { label: '未收到数据', n: count((t) => t.commStatus === 'noData'), tone: 'mute' },
    { label: '有故障摘要', n: count((t) => faultSummaryOf(t.id).count > 0), tone: 'warn' }
  ]
})

function search() {
  Object.assign(applied, query)
  pageNum.value = 1
}
function reset() {
  Object.assign(query, { sn: '', model: '', installPoint: '', useStatus: '', commStatus: '', bindState: '', source: '' })
  search()
}
// 跳到「航标信息」并按编号定位到对应数据行
function goBeacon(row) {
  if (!row || !row.beaconNo) return
  router.push({ path: '/biz_beacon', query: { kw: row.beaconNo } })
}

function refreshAll() {
  refreshDerived()
  loading.value = true
  setTimeout(() => (loading.value = false), 220)
}

/** 故障摘要：条数 + 最近一条摘要；零条表示无未闭环故障 */
function faultOf(row) {
  return faultSummaryOf(row.id)
}
function faultTone(row) {
  if (row.commStatus === 'offline') return 'danger'
  return 'warning'
}
/** 在线状态口径：与详情「通信配置」页签的判定说明一致 */
function commDesc(row) {
  const hit = DICTS.commStatus.find((o) => o.value === row.commStatus)
  const d = hit ? hit.desc : ''
  return row.lastReport ? d + '（最后上报 ' + row.lastReport + '）' : d
}

function controlVisible(t) {
  return can('control') && !!t.controlCapable && !!t.controlAuthorized && !!(t.controlActions || []).length && !!t.lastSampleAt && !isNanbao(t)
}

const formDrawer = ref(false)
const editing = ref(null)
function openCreate() {
  editing.value = null
  formDrawer.value = true
}
function openEdit(row) {
  editing.value = row
  formDrawer.value = true
}

const stopDialog = ref(false)
const stopping = ref(null)
function openStop(row) {
  stopping.value = row
  stopDialog.value = true
}

const controlDialog = ref(false)
const controlling = ref(null)
function openControl(row) {
  controlling.value = row
  controlDialog.value = true
}

function goDetail(row) {
  router.push('/terminal-devices/' + row.id)
}
</script>

<style scoped>
.filter-panel :deep(.el-form) { display: flex; align-items: center; flex-wrap: wrap; gap: 6px; }
.filter-panel :deep(.el-form-item) { margin-right: 0; margin-bottom: 0; }
.filter-panel :deep(.el-form-item__label) { padding-right: 4px; font-size: 12px; }
.filter-panel :deep(.el-input__inner) { padding-left: 8px; }
.filter-panel :deep(.el-form-item:last-child) { margin-left: auto; margin-right: 0; }
.filter-panel :deep(.el-button) { padding: 8px 9px; }
.filter-panel :deep(.el-button .el-icon),
.filter-panel :deep(.el-select .el-icon),
.filter-panel :deep(.el-input__icon) { width: 13px; height: 13px; font-size: 13px; }
.mono { font-family: Consolas, "Courier New", monospace; font-size: 12px; }
.sn-cell { display: flex; align-items: center; gap: 6px; }
.sn-link { font-size: 12px; line-height: 1.3; }
.sn-link:hover { text-decoration: underline; }
.nb-tag { flex: none; transform: scale(0.9); transform-origin: left center; }
.bind-cell { display: flex; flex-direction: column; line-height: 1.4; }
.beacon-link { font-size: 13px; line-height: 1.3; justify-content: flex-start; }
.beacon-link:hover { text-decoration: underline; }
.fault-cell { display: inline-flex; align-items: center; gap: 6px; max-width: 100%; }
.fault-text { font-size: 12px; color: #b45309; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.fault-tip { font-size: 12px; line-height: 1.6; max-width: 320px; }
.fault-tip-d { color: #c9d6e5; }
.op-cell { display: flex; align-items: center; white-space: nowrap; }
.table-panel :deep(.el-pagination) { margin-top: 10px; justify-content: flex-end; }
</style>
