<template>
  <div class="dir-wrap">
    <div class="panel filter-panel dir-filters">
      <el-form :inline="true" size="default" @submit.prevent>
        <el-form-item label="站点">
          <el-input v-model="q.keyword" placeholder="名称 / 编号" clearable style="width: 180px" />
        </el-form-item>
        <el-form-item label="类型">
          <el-select v-model="q.type" placeholder="全部" clearable style="width: 150px">
            <el-option v-for="t in DICTS.stationType" :key="t.value" :label="t.label" :value="t.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="区域">
          <el-select v-model="q.area" placeholder="全部" clearable style="width: 120px">
            <el-option v-for="a in areaOptions" :key="a" :label="a" :value="a" />
          </el-select>
        </el-form-item>
        <el-form-item label="启用状态">
          <el-select v-model="q.enableStatus" placeholder="全部" clearable style="width: 120px">
            <el-option v-for="t in DICTS.enableStatus" :key="t.value" :label="t.label" :value="t.value" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :icon="Search" @click="noop">查询</el-button>
          <el-button :icon="RefreshLeft" @click="reset">重置</el-button>
        </el-form-item>
      </el-form>
      <div class="f-right">
        <span class="muted">{{ SAMPLE_TAG }}</span>
        <el-button type="primary" :icon="Plus" :disabled="!can('createStation')" @click="openCreate">新增站点</el-button>
      </div>
    </div>

    <div class="panel table-panel">
      <el-table :data="filtered" stripe height="calc(100vh - 400px)" :row-class-name="rowClass" @row-click="(r) => openView(r.id)">
        <el-table-column label="站码" width="130" fixed>
          <template #default="{ row }"><span class="mono">{{ row.id }}</span></template>
        </el-table-column>
        <el-table-column label="站名" min-width="200">
          <template #default="{ row }">
            <span class="nm">{{ row.name }}</span>
            <el-tag v-if="row.pendingLocation" size="small" type="warning" effect="plain" class="ml6">待定位</el-tag>
            <el-tag v-if="row.enableStatus === 'disabled'" size="small" type="info" effect="plain" class="ml6">停用</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="类型" width="130">
          <template #default="{ row }">
            <el-tag size="small" :type="tagType(dictTone('stationType', row.type))" effect="plain">{{ dictLabel('stationType', row.type) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="航道 · 里程" min-width="170">
          <template #default="{ row }">{{ row.channelName }} · {{ row.mileage }}</template>
        </el-table-column>
        <el-table-column prop="maintenanceOrg" label="维护单位" min-width="140" />
        <el-table-column label="启用状态" width="100">
          <template #default="{ row }">
            <el-tag size="small" :type="tagType(dictTone('enableStatus', row.enableStatus))" effect="light">
              {{ dictLabel('enableStatus', row.enableStatus) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="设备在线情况" width="140">
          <template #default="{ row }">
            <span :class="'t-' + stationSummary(row).deviceTone">{{ stationSummary(row).deviceText }}</span>
          </template>
        </el-table-column>
        <el-table-column label="最新观测时间" width="160">
          <template #default="{ row }">
            <span v-if="stationSummary(row).latest">{{ fmtTime(stationSummary(row).latest.at) }}</span>
            <span v-else class="muted">—</span>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" size="small" @click.stop="openView(row.id)">查看</el-button>
            <el-button link type="primary" size="small" :disabled="row.pendingLocation" @click.stop="locate(row.id)">地图定位</el-button>
            <el-button link type="primary" size="small" :disabled="!canEdit(row)" @click.stop="openEdit(row.id)">编辑</el-button>
          </template>
        </el-table-column>
        <template #empty>
          <div class="empty">
            <p>未匹配到记录，请调整条件或重置</p>
            <el-button size="small" text type="primary" @click="reset">重置条件</el-button>
          </div>
        </template>
      </el-table>
    </div>

    <el-drawer v-model="formVisible" :title="formTitle" :size="formMode === 'create' ? '980px' : '900px'" @closed="onClosed">
      <div v-if="form.readonly" class="ro-tip">
        <el-tag type="info" effect="plain">平台提供 · 只读</el-tag>
        <span>该站点档案来自 {{ form.sourceName }}，最近同步 {{ form.sourceSyncedAt }}。平台提供的字段在本系统不可编辑，如需变更请联系平台方。</span>
      </div>
      <el-alert v-if="errors.length" class="err-box" type="error" :closable="false" show-icon :title="'校验未通过，共 ' + errors.length + ' 项，请修正后再保存'">
        <ul class="err-ul">
          <li v-for="(e, i) in errors" :key="i">{{ e.msg }}</li>
        </ul>
      </el-alert>

      <h4 class="sec">A 基本资料</h4>
      <el-form label-width="96px" size="small">
        <div class="g2">
          <el-form-item label="站点编号" :error="errOf('id')">
            <el-input v-model="form.id" :disabled="form.readonly || formMode === 'edit'" placeholder="例如 ST-HK-013" />
          </el-form-item>
          <el-form-item label="站点名称" :error="errOf('name')">
            <el-input v-model="form.name" :disabled="form.readonly" placeholder="例如 海口湾水位站" />
          </el-form-item>
          <el-form-item label="站点类型" :error="errOf('type')">
            <el-select v-model="form.type" :disabled="form.readonly" style="width: 100%">
              <el-option v-for="t in DICTS.stationType" :key="t.value" :label="t.label" :value="t.value" />
            </el-select>
          </el-form-item>
          <el-form-item label="所属区域" :error="errOf('area')">
            <el-select v-model="form.area" :disabled="form.readonly" style="width: 100%">
              <el-option v-for="a in areaOptions" :key="a" :label="a" :value="a" />
            </el-select>
          </el-form-item>
          <el-form-item label="航道名称" :error="errOf('channelName')">
            <el-input v-model="form.channelName" :disabled="form.readonly" />
          </el-form-item>
          <el-form-item label="里程" :error="errOf('mileage')">
            <el-input v-model="form.mileage" :disabled="form.readonly" placeholder="例如 K3+200" />
          </el-form-item>
          <el-form-item label="维护单位" :error="errOf('maintenanceOrg')">
            <el-input v-model="form.maintenanceOrg" :disabled="form.readonly" />
          </el-form-item>
          <el-form-item label="投用时间" :error="errOf('commissionedAt')">
            <el-date-picker v-model="form.commissionedAt" type="date" value-format="YYYY-MM-DD" :disabled="form.readonly" style="width: 100%" />
          </el-form-item>
          <el-form-item label="启用状态" :error="errOf('enableStatus')">
            <el-select v-model="form.enableStatus" :disabled="form.readonly" style="width: 100%">
              <el-option v-for="t in DICTS.enableStatus" :key="t.value" :label="t.label" :value="t.value" />
            </el-select>
          </el-form-item>
          <el-form-item label="覆盖范围">
            <el-input v-model="form.coverageText" :disabled="form.readonly" />
          </el-form-item>
        </div>
        <el-form-item v-if="enableChanged" label="启停原因" :error="errOf('stopReason')" required>
          <el-input v-model="form.stopReason" :disabled="form.readonly" placeholder="改启用状态必须填写原因" />
        </el-form-item>
        <el-form-item v-if="enableChanged" label="生效时间" :error="errOf('enableEffectiveAt')" required>
          <el-date-picker v-model="form.enableEffectiveAt" type="datetime" value-format="YYYY-MM-DD HH:mm" :disabled="form.readonly" style="width: 260px" />
        </el-form-item>
      </el-form>

      <h4 class="sec">B 空间位置</h4>
      <el-form label-width="96px" size="small">
        <div class="g2">
          <el-form-item label="经度" :error="errOf('longitude')">
            <el-input v-model="form.longitude" :disabled="form.readonly" placeholder="留空则存为待定位，例如 110.2963" />
          </el-form-item>
          <el-form-item label="纬度" :error="errOf('latitude')">
            <el-input v-model="form.latitude" :disabled="form.readonly" placeholder="留空则存为待定位，例如 20.0312" />
          </el-form-item>
          <el-form-item label="坐标基准">
            <el-select v-model="form.coordDatum" :disabled="form.readonly" style="width: 100%">
              <el-option label="CGCS2000" value="CGCS2000" />
              <el-option label="WGS84" value="WGS84" />
            </el-select>
          </el-form-item>
          <el-form-item label="待定位">
            <el-checkbox v-model="form.pendingLocation" :disabled="form.readonly" @change="onPendingToggle">该站点暂无有效坐标，标记为待定位</el-checkbox>
          </el-form-item>
        </div>
        <p class="hint">经纬度可同时留空表示待定位；只填一项将无法保存。地图只绘制已登记坐标的站点。</p>
      </el-form>

      <h4 class="sec">C 设备与通道</h4>
      <el-table :data="form.devices" size="small" border class="dev-table">
        <el-table-column type="expand">
          <template #default="{ row }">
            <div class="ch-block">
              <div class="ch-head">
                <b>通道（{{ formChannels(row.id).length }}）</b>
                <span class="sp" />
                <el-button size="small" text type="primary" :disabled="form.readonly" @click="addChannel(row.id)">新增通道</el-button>
              </div>
              <el-table :data="formChannels(row.id)" size="small" border>
                <el-table-column label="通道标识" width="140">
                  <template #default="{ row: c }"><span class="mono">{{ c.id }}</span></template>
                </el-table-column>
                <el-table-column label="要素" width="110">
                  <template #default="{ row: c }"><el-input v-model="c.element" size="small" :disabled="form.readonly" /></template>
                </el-table-column>
                <el-table-column label="单位" width="80">
                  <template #default="{ row: c }"><el-input v-model="c.unit" size="small" :disabled="form.readonly" /></template>
                </el-table-column>
                <el-table-column label="采样周期(分钟)" width="130">
                  <template #default="{ row: c }"><el-input v-model.number="c.samplingPeriodMin" size="small" type="number" :disabled="form.readonly" /></template>
                </el-table-column>
                <el-table-column label="默认基准" width="110">
                  <template #default="{ row: c }"><el-input v-model="c.defaultDatum" size="small" :disabled="form.readonly" /></template>
                </el-table-column>
                <el-table-column label="水位基准" width="110">
                  <template #default="{ row: c }"><el-input v-model="c.waterLevelDatum" size="small" :disabled="form.readonly" placeholder="水位通道必显" /></template>
                </el-table-column>
                <el-table-column label="层位" width="90">
                  <template #default="{ row: c }"><el-input v-model="c.layer" size="small" :disabled="form.readonly" /></template>
                </el-table-column>
                <el-table-column label="有效期起" width="150">
                  <template #default="{ row: c }"><el-date-picker v-model="c.effectiveFrom" type="datetime" value-format="YYYY-MM-DD HH:mm" size="small" :disabled="form.readonly" style="width: 100%" /></template>
                </el-table-column>
                <el-table-column label="有效期止" width="150">
                  <template #default="{ row: c }"><el-date-picker v-model="c.effectiveTo" type="datetime" value-format="YYYY-MM-DD HH:mm" size="small" :disabled="form.readonly" style="width: 100%" placeholder="长期" /></template>
                </el-table-column>
                <el-table-column label="同源映射键" width="140">
                  <template #default="{ row: c }"><el-input v-model="c.sourceMappingKey" size="small" :disabled="form.readonly" /></template>
                </el-table-column>
                <el-table-column label="操作" width="80" fixed="right">
                  <template #default="{ row: c }">
                    <el-button link type="danger" size="small" :disabled="form.readonly" @click="removeChannel(row.id, c.id)">删除</el-button>
                  </template>
                </el-table-column>
              </el-table>
              <p class="hint">同一「同源映射键」的通道有效期不得重叠；水位通道必须显示水位基准；流速/流向按层位成组。</p>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="id" label="设备标识" width="150" />
        <el-table-column prop="model" label="型号" width="140" />
        <el-table-column prop="commType" label="通信方式" width="120" />
        <el-table-column prop="maintenanceOrg" label="维护单位" min-width="160" />
        <el-table-column prop="commissionedAt" label="投用时间" width="120" />
        <el-table-column label="心跳时间" width="170">
          <template #default="{ row }">{{ fmtTime(row.heartbeatAt) }}</template>
        </el-table-column>
        <el-table-column label="在线状态" width="110">
          <template #default="{ row }">
            <el-tag size="small" :type="tagType(dictTone('onlineStatus', row.onlineStatus))" effect="light">{{ dictLabel('onlineStatus', row.onlineStatus) }}</el-tag>
          </template>
        </el-table-column>
      </el-table>
      <el-form v-if="channelsChanged" label-width="96px" size="small" class="ch-reason">
        <el-form-item label="变更原因" :error="errOf('changeReason')" required>
          <el-input v-model="form.changeReason" placeholder="更换/调整通道必须填写原因" />
        </el-form-item>
        <el-form-item label="生效时间" :error="errOf('changeEffectiveAt')" required>
          <el-date-picker v-model="form.changeEffectiveAt" type="datetime" value-format="YYYY-MM-DD HH:mm" style="width: 260px" />
        </el-form-item>
      </el-form>

      <template #footer>
        <div class="dr-foot">
          <el-button @click="formVisible = false">取消</el-button>
          <el-button type="primary" :disabled="form.readonly" :loading="saving" @click="save">保存</el-button>
        </div>
      </template>
    </el-drawer>
  </div>
</template>

<script setup>
import { computed, reactive, ref } from 'vue'
import { Plus, RefreshLeft, Search } from '@element-plus/icons-vue'
import {
  CHANNELS, DICTS, SAMPLE_TAG, STATIONS, can, channelById, channelsOf, dictLabel, dictTone, devicesOf,
  fmtTime, stationSummary, tagType
} from '../../mock/station-ops'

const props = defineProps({ highlightId: { type: String, default: '' } })
const emit = defineEmits(['view', 'locate', 'saved'])

const q = reactive({ keyword: '', type: '', area: '', enableStatus: '' })
const areaOptions = computed(() => Array.from(new Set(STATIONS.map((s) => s.area))))
const filtered = computed(() => STATIONS.filter((s) => {
  const kw = q.keyword.trim().toLowerCase()
  if (kw && !(s.name.toLowerCase().includes(kw) || s.id.toLowerCase().includes(kw))) return false
  if (q.type && s.type !== q.type) return false
  if (q.area && s.area !== q.area) return false
  if (q.enableStatus && s.enableStatus !== q.enableStatus) return false
  return true
}))

function reset() { q.keyword = ''; q.type = ''; q.area = ''; q.enableStatus = '' }
function noop() {}
function canEdit(row) { return can('archiveEdit') && row.sourceType !== 'platform' }
function rowClass({ row }) { return row.id === props.highlightId ? 'hl-row' : '' }
function openView(id) { emit('view', id) }
function locate(id) { emit('locate', id) }

const formVisible = ref(false)
const formMode = ref('create')
const saving = ref(false)
const errors = ref([])
const form = reactive(blank())
const channelsDraft = ref([])
const orig = ref(null)

function blank() {
  return {
    id: '', name: '', type: 'waterLevel', area: '海口', channelName: '', mileage: '',
    maintenanceOrg: '', commissionedAt: '', enableStatus: 'enabled', coverageText: '—',
    longitude: '', latitude: '', coordDatum: 'CGCS2000', pendingLocation: false,
    readonly: false, sourceType: 'self', sourceName: '本站自管', sourceSyncedAt: '—',
    stopReason: '', enableEffectiveAt: '', changeReason: '', changeEffectiveAt: '',
    devices: []
  }
}
const formTitle = computed(() => (formMode.value === 'create' ? '新增站点档案' : '编辑站点档案 · ' + form.name))
const errMap = computed(() => {
  const m = {}
  errors.value.forEach((e) => { if (!m[e.field]) m[e.field] = e.msg })
  return m
})
const errOf = (f) => errMap.value[f] || ''
const enableChanged = computed(() => formMode.value === 'edit' && orig.value && orig.value.enableStatus !== form.enableStatus)
const channelsChanged = computed(() => {
  if (formMode.value !== 'edit' || !orig.value) return channelsDraft.value.some((c) => c._new || c._dirty || c._deleted)
  return channelsDraft.value.some((c) => c._new || c._dirty || c._deleted)
})

function formChannels(deviceId) { return channelsDraft.value.filter((c) => c.deviceId === deviceId && !c._deleted) }

function openCreate() {
  formMode.value = 'create'
  Object.assign(form, blank())
  form.id = 'ST-XX-' + String(STATIONS.length + 1).padStart(3, '0')
  channelsDraft.value = []
  errors.value = []
  orig.value = null
  formVisible.value = true
}

function openEdit(id, silent) {
  const s = STATIONS.find((x) => x.id === id)
  if (!s) return
  formMode.value = 'edit'
  Object.assign(form, {
    id: s.id, name: s.name, type: s.type, area: s.area, channelName: s.channelName, mileage: s.mileage,
    maintenanceOrg: s.maintenanceOrg, commissionedAt: s.commissionedAt, enableStatus: s.enableStatus,
    coverageText: s.coverageText, longitude: s.longitude == null ? '' : String(s.longitude),
    latitude: s.latitude == null ? '' : String(s.latitude), coordDatum: s.coordDatum,
    pendingLocation: !!s.pendingLocation, readonly: s.sourceType === 'platform', sourceType: s.sourceType,
    sourceName: s.sourceName, sourceSyncedAt: s.sourceSyncedAt,
    stopReason: '', enableEffectiveAt: '', changeReason: '', changeEffectiveAt: '',
    devices: devicesOf(s.id)
  })
  channelsDraft.value = channelsOf(s.id).map((c) => Object.assign({}, c, { _dirty: false, _new: false, _deleted: false, _orig: JSON.stringify(c) }))
  orig.value = { enableStatus: s.enableStatus }
  errors.value = []
  formVisible.value = true
}

function onPendingToggle(v) {
  if (v) { form.longitude = ''; form.latitude = '' }
}
function addChannel(deviceId) {
  const num = channelsDraft.value.length + 1
  channelsDraft.value.push({
    id: form.id + '-CH-N' + num, deviceId: deviceId, stationId: form.id, element: '', unit: '', samplingPeriodMin: 5,
    defaultDatum: '', waterLevelDatum: '', layer: '', effectiveFrom: '2026-11-30 00:00', effectiveTo: '',
    sourceMappingKey: '', circular: false, resource: '', history: [], _new: true, _dirty: false, _deleted: false
  })
}
function removeChannel(deviceId, chId) {
  const c = channelsDraft.value.find((x) => x.id === chId)
  if (!c) return
  if (c._new) channelsDraft.value = channelsDraft.value.filter((x) => x.id !== chId)
  else c._deleted = true
}
function onClosed() { errors.value = [] }

function validRange(v) { return v === '' || v === null || v === undefined ? null : String(v) }

function validate() {
  const out = []
  const nums = STATIONS.filter((s) => s.id !== form.id || formMode.value === 'create')
  if (!form.id.trim()) out.push({ field: 'id', msg: '站点编号不能为空' })
  else if (nums.some((s) => s.id === form.id.trim())) out.push({ field: 'id', msg: '站点编号 ' + form.id + ' 已存在，请更换' })
  if (!form.name.trim()) out.push({ field: 'name', msg: '站点名称不能为空' })
  if (!form.channelName.trim()) out.push({ field: 'channelName', msg: '航道名称不能为空' })
  if (!form.maintenanceOrg.trim()) out.push({ field: 'maintenanceOrg', msg: '维护单位不能为空' })

  const lonRaw = String(form.longitude).trim()
  const latRaw = String(form.latitude).trim()
  const lon = lonRaw === '' ? null : Number(lonRaw)
  const lat = latRaw === '' ? null : Number(latRaw)
  if (form.pendingLocation && (lonRaw !== '' || latRaw !== '')) {
    out.push({ field: 'longitude', msg: '已标记待定位，请清空经纬度，或取消待定位后再填写' })
  } else if (lonRaw === '' && latRaw !== '') {
    out.push({ field: 'longitude', msg: '只填写了纬度：经纬度必须同时填写，或都留空存为待定位' })
  } else if (lonRaw !== '' && latRaw === '') {
    out.push({ field: 'latitude', msg: '只填写了经度：经纬度必须同时填写，或都留空存为待定位' })
  } else if (lon !== null && lat !== null) {
    if (Number.isNaN(lon) || Number.isNaN(lat)) out.push({ field: 'longitude', msg: '经纬度必须是数字' })
    else if (lat > 90 || lon > 180) out.push({ field: 'latitude', msg: '经度与纬度疑似填写颠倒（纬度不能大于 90）' })
    else if (lon < 107 || lon > 113.5 || lat < 17.5 || lat > 21.5) {
      out.push({ field: 'longitude', msg: '坐标超出本省范围（经度 107–113.5，纬度 17.5–21.5），请核对' })
    }
  }

  const live = channelsDraft.value.filter((c) => !c._deleted)
  live.forEach((c) => {
    if (!c.element) out.push({ field: 'changeReason', msg: '通道 ' + c.id + ' 的要素不能为空' })
    if (!c.samplingPeriodMin || Number(c.samplingPeriodMin) <= 0) out.push({ field: 'changeReason', msg: '通道 ' + c.id + ' 的采样周期必须大于 0' })
    if (!c.unit) out.push({ field: 'changeReason', msg: '通道 ' + c.id + ' 的单位不能为空' })
    if (c.element && c.element.indexOf('水位') >= 0 && !c.waterLevelDatum) {
      out.push({ field: 'changeReason', msg: '水位通道 ' + c.id + ' 必须填写水位基准' })
    }
    if (c.effectiveFrom && c.effectiveTo && String(c.effectiveFrom) >= String(c.effectiveTo)) {
      out.push({ field: 'changeReason', msg: '通道 ' + c.id + ' 的有效期止必须晚于有效期起' })
    }
  })
  for (let i = 0; i < live.length; i++) {
    for (let j = i + 1; j < live.length; j++) {
      const a = live[i]; const b = live[j]
      if (!a.sourceMappingKey || a.sourceMappingKey !== b.sourceMappingKey) continue
      const aFrom = a.effectiveFrom || ''; const aTo = a.effectiveTo || '9999'
      const bFrom = b.effectiveFrom || ''; const bTo = b.effectiveTo || '9999'
      if (aFrom < bTo && bFrom < aTo) {
        out.push({ field: 'changeReason', msg: '同源通道有效期冲突：' + a.id + ' 与 ' + b.id + '（映射键 ' + a.sourceMappingKey + '）有效期重叠' })
      }
    }
  }

  const channelTouched = channelsDraft.value.some((c) => c._new || c._dirty || c._deleted)
  if (formMode.value === 'edit' && enableChanged.value) {
    if (!form.stopReason.trim()) out.push({ field: 'stopReason', msg: '改启用状态必须填写原因' })
    if (!form.enableEffectiveAt) out.push({ field: 'enableEffectiveAt', msg: '改启用状态必须填写生效时间' })
  }
  if (formMode.value === 'edit' && channelTouched) {
    if (!form.changeReason.trim()) out.push({ field: 'changeReason', msg: '更换或调整通道必须填写原因' })
    if (!form.changeEffectiveAt) out.push({ field: 'changeEffectiveAt', msg: '更换或调整通道必须填写生效时间' })
  }
  if (form.readonly) out.push({ field: 'readonly', msg: '平台提供的档案字段在本系统只读，不能保存修改' })
  return out
}

async function save() {
  saving.value = true
  try {
    errors.value = validate()
    if (errors.value.length) return
    const id = form.id.trim()
    let st = STATIONS.find((x) => x.id === id)
    if (formMode.value === 'create') {
      st = {
        id: id, name: form.name.trim(), type: form.type, area: form.area, longitude: form.pendingLocation ? null : Number(form.longitude),
        latitude: form.pendingLocation ? null : Number(form.latitude), coordDatum: form.coordDatum, channelName: form.channelName,
        mileage: form.mileage || '—', coverageText: form.coverageText || '—', coverageGeometry: null, coverageConfirmed: false,
        maintenanceOrg: form.maintenanceOrg, commissionedAt: form.commissionedAt || '2026-11-30', enableStatus: form.enableStatus,
        sourceType: 'self', sourceName: '本站自管', sourceSyncedAt: '—', commStatus: 'notConnected', qualitySummary: '尚未接入数据',
        latestObservedAt: 0, pendingLocation: !!form.pendingLocation, stopRecords: [], channelHistory: [], opRecords: []
      }
      STATIONS.push(st)
    } else {
      Object.assign(st, {
        name: form.name.trim(), type: form.type, area: form.area,
        longitude: form.pendingLocation ? null : Number(form.longitude),
        latitude: form.pendingLocation ? null : Number(form.latitude),
        coordDatum: form.coordDatum, channelName: form.channelName, mileage: form.mileage,
        coverageText: form.coverageText, maintenanceOrg: form.maintenanceOrg,
        commissionedAt: form.commissionedAt, enableStatus: form.enableStatus, pendingLocation: !!form.pendingLocation
      })
      st.opRecords = st.opRecords || []
      st.opRecords.unshift({ action: '编辑档案', by: '数据经办人员（演示）', at: fmtTime(Date.now()), note: '更新基本资料与空间位置' })
      if (enableChanged.value) {
        st.stopRecords.unshift({ action: form.enableStatus === 'enabled' ? '启用' : '停用', reason: form.stopReason, effectiveAt: form.enableEffectiveAt, at: fmtTime(Date.now()), by: '数据经办人员（演示）' })
      }
      if (channelsChanged.value) {
        st.channelHistory.unshift({ at: fmtTime(Date.now()), change: '通道调整（新增/修改/删除）', reason: form.changeReason, effectiveAt: form.changeEffectiveAt, by: '数据经办人员（演示）' })
        channelsDraft.value.forEach((c) => {
          if (c._deleted) {
            const idx = CHANNELS.findIndex((x) => x.id === c.id)
            if (idx >= 0) CHANNELS.splice(idx, 1)
          } else if (c._new) {
            CHANNELS.push(Object.assign({}, c, { stationId: st.id }))
          } else if (c._dirty) {
            const t = channelById(c.id)
            if (t) Object.assign(t, {
              element: c.element, unit: c.unit, samplingPeriodMin: c.samplingPeriodMin, defaultDatum: c.defaultDatum,
              waterLevelDatum: c.waterLevelDatum, layer: c.layer, effectiveFrom: c.effectiveFrom, effectiveTo: c.effectiveTo,
              sourceMappingKey: c.sourceMappingKey
            })
          }
        })
      }
    }
    formVisible.value = false
    emit('saved', id)
  } finally {
    saving.value = false
  }
}
defineExpose({ openEdit, openCreate })
</script>

<style scoped>
.dir-wrap { display: flex; flex-direction: column; gap: 10px; }
.dir-filters { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; flex-wrap: wrap; }
.dir-filters :deep(.el-form-item) { margin-bottom: 0; }
.f-right { display: flex; align-items: center; gap: 10px; }
.mono { font-family: ui-monospace, Consolas, monospace; color: #5a6b82; font-size: 12px; }
.nm { color: #1f3550; }
.ml6 { margin-left: 6px; }
.muted { color: #8a99ad; }
.empty { padding: 26px 0; color: #8a99ad; }
.t-ok { color: #019c6c; } .t-warn { color: #b57400; } .t-bad { color: #c04343; } .t-mute { color: #8a99ad; } .t-info { color: #006fff; }
.ro-tip { display: flex; align-items: center; gap: 8px; font-size: 12px; color: #5a6b82; background: #f5f8fd; border: 1px solid #e2ebf8; border-radius: 6px; padding: 8px 10px; margin-bottom: 10px; }
.err-box { margin-bottom: 10px; }
.err-ul { margin: 4px 0 0; padding-left: 18px; font-size: 12px; line-height: 20px; }
.sec { margin: 12px 0 8px; font-size: 13px; color: #33465e; border-left: 3px solid #2f6fd0; padding-left: 8px; }
.g2 { display: grid; grid-template-columns: 1fr 1fr; gap: 0 14px; }
.hint { font-size: 12px; color: #8a99ad; margin: 2px 0 10px; }
.dev-table { margin-bottom: 8px; }
.ch-block { padding: 8px 12px; background: #fafbfd; }
.ch-head { display: flex; align-items: center; margin-bottom: 6px; font-size: 12px; }
.sp { flex: 1; }
.ch-reason { margin-top: 10px; }
.dr-foot { display: flex; justify-content: flex-end; gap: 8px; }
:deep(.hl-row) { background: #eef8f2 !important; }
</style>
