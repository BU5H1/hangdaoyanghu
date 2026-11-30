<template>
  <div class="vd-page">
    <div v-if="loading" class="vd-loading">加载中…</div>
    <div v-else-if="loadError" class="vd-error">
      <el-icon :size="34"><WarningFilled /></el-icon>
      <p>加载失败，请重试</p>
      <el-button @click="loadAll">重试</el-button>
    </div>

    <template v-else-if="vessel">
      <div class="vd-back">
        <el-button link :icon="ArrowLeft" @click="goBack">返回列表</el-button>
      </div>

      <section class="vd-head">
        <div class="vd-photo">
          <img v-if="vessel.imageUrl" :src="vessel.imageUrl" :alt="vessel.name" />
          <div v-else class="photo-empty">
            <el-icon :size="30"><Picture /></el-icon>
            <span>暂无船舶照片</span>
          </div>
        </div>
        <div class="vd-ident">
          <div class="ident-top">
            <h2>{{ vessel.name }}</h2>
            <el-tag :type="archived ? 'info' : 'success'" effect="light">{{ statusLabel(vessel.status) }}</el-tag>
          </div>
          <div class="ident-meta">
            <span><em>编码</em>{{ vessel.vesselNo }}</span>
            <span><em>类型</em>{{ dictLabel('vessel_type', vessel.vesselType) || '—' }}</span>
            <span><em>单位</em>{{ vessel.unitName || '—' }}</span>
          </div>
          <div class="ident-sub">
            建档 {{ shortDate(vessel.createTime) }} · 最近更新 {{ shortTime(vessel.updateTime) }} · 停靠 {{ vessel.berthBase || '未登记基地' }}
          </div>
        </div>
        <div class="vd-ops">
          <el-tooltip :disabled="!archived" content="已归档档案不可编辑" placement="top">
            <span>
              <el-button :disabled="archived" @click="goEdit">编辑</el-button>
            </span>
          </el-tooltip>
          <el-button type="primary" :icon="VideoCamera" @click="openRealtime">查看实时动态</el-button>
          <el-dropdown trigger="click" @command="onMore">
            <el-button>更多<el-icon class="el-icon--right"><ArrowDown /></el-icon></el-button>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="records">维护记录</el-dropdown-item>
                <el-dropdown-item command="locate">地图定位</el-dropdown-item>
                <el-dropdown-item command="archive" :disabled="archived || !canArchive" divided>
                  {{ archived ? '已归档' : '归档' }}
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </section>

      <el-alert
        v-if="archived"
        type="info"
        :closable="false"
        show-icon
        class="vd-archived-tip"
        title="该档案已归档"
        description="默认列表已隐藏该船，详情保留历史使用记录、证书与附件只读查看；统计与回放仍可按查询时段与授权范围追溯历史使用与关联事件。"
      />

      <el-tabs v-model="tab" class="vd-tabs" @tab-change="onTabChange">
        <el-tab-pane label="基本信息" name="basic">
          <div class="tab-grid">
            <div class="tab-main">
              <section v-for="g in fieldGroups" :key="g.title" class="panel">
                <div class="panel-head"><span class="bar"></span>{{ g.title }}<em>{{ g.desc }}</em></div>
                <div class="kv-grid">
                  <div v-for="f in g.fields" :key="f.prop" class="kv">
                    <span class="k">{{ f.label }}</span>
                    <span class="v">{{ fieldText(f) }}</span>
                  </div>
                </div>
              </section>
            </div>
            <aside class="tab-side">
              <section class="panel">
                <div class="panel-head"><span class="bar"></span>停靠基地<em>只读位置</em></div>
                <div v-if="baseHasPosition" ref="mapEl" class="base-map"></div>
                <div v-else class="map-empty">
                  <el-icon :size="22"><Location /></el-icon>
                  <p>{{ vessel.berthBase ? '停靠基地暂无位置（未登记坐标）' : '未登记停靠基地' }}</p>
                  <span>档案信息仍可正常查看</span>
                </div>
                <div v-if="baseHasPosition" class="map-cap">
                  {{ vessel.berthBase }} · 经度 {{ baseInfo.lng }} · 纬度 {{ baseInfo.lat }}
                </div>
              </section>
              <section class="panel">
                <div class="panel-head"><span class="bar"></span>档案概况</div>
                <ul class="mini-list">
                  <li><span>证书</span><b>{{ certs.length }} 张</b></li>
                  <li><span>资料来源</span><b>{{ materials.length }} 条</b></li>
                  <li><span>使用记录</span><b>{{ allUsage.length }} 条</b></li>
                  <li><span>变更记录</span><b>{{ changeRows.length }} 条</b></li>
                  <li><span>最近维护</span><b>{{ lastMaintain }}</b></li>
                </ul>
              </section>
            </aside>
          </div>
        </el-tab-pane>

        <el-tab-pane label="证书与资料" name="cert">
          <section class="panel">
            <div class="panel-head">
              <span class="bar"></span>船舶证书
              <em>共 {{ certs.length }} 张，长期有效证书单独标识</em>
            </div>
            <el-table :data="certs" stripe class="vd-table">
              <el-table-column prop="certType" label="类别" min-width="130" />
              <el-table-column prop="certNo" label="证号" min-width="150" />
              <el-table-column prop="issueOrg" label="签发单位" min-width="160" />
              <el-table-column prop="validFrom" label="生效日期" width="112" />
              <el-table-column label="到期日期" width="132">
                <template #default="{ row }">
                  <el-tag v-if="row.longTerm" type="success" effect="plain" size="small">长期有效</el-tag>
                  <span v-else>{{ row.validTo || '—' }}</span>
                </template>
              </el-table-column>
              <el-table-column label="附件" width="92">
                <template #default="{ row }">
                  <el-button
                    link
                    type="primary"
                    :disabled="!certFilesOf(row).length"
                    @click="openFiles('证书附件 · ' + (row.certType || '证书'), certFilesOf(row))"
                  >
                    {{ certFilesOf(row).length ? certFilesOf(row).length + ' 个' : '—' }}
                  </el-button>
                </template>
              </el-table-column>
              <el-table-column label="当前版本" width="112">
                <template #default="{ row }">
                  <span class="ver">{{ row.versionText }}</span>
                </template>
              </el-table-column>
            </el-table>
            <div v-if="!certs.length" class="empty-line">暂无证书，{{ archived ? '归档档案不支持新增，如需补录请先恢复档案。' : '可在编辑页「证书与资料」中新增。' }}</div>
          </section>

          <section class="panel">
            <div class="panel-head"><span class="bar"></span>资料来源<em>来源资料名称 / 文号、核实日期与附件</em></div>
            <el-table :data="materials" stripe class="vd-table">
              <el-table-column label="资料来源名称 / 文号" min-width="300">
                <template #default="{ row }">{{ row.name }}<span v-if="row.docNo && !row.name.includes(row.docNo)" class="doc-no">（{{ row.docNo }}）</span></template>
              </el-table-column>
              <el-table-column prop="verifiedAt" label="核实日期" width="130" />
              <el-table-column label="附件" width="110">
                <template #default="{ row }">
                  <el-button link type="primary" :disabled="!row.files.length" @click="openFiles('资料来源附件', row.files)">
                    {{ row.files.length ? row.files.length + ' 个' : '—' }}
                  </el-button>
                </template>
              </el-table-column>
            </el-table>
            <div v-if="!materials.length" class="empty-line">暂无来源资料记录。</div>
          </section>
        </el-tab-pane>

        <el-tab-pane label="使用记录" name="usage">
          <section class="panel">
            <div class="usage-bar">
              <span class="bar"></span>
              <b>使用记录</b>
              <em>按定位轨迹与养护日志关联，缺失字段注明原因</em>
              <div class="usage-filter">
                <el-date-picker
                  v-model="usageQuery.range"
                  type="daterange"
                  value-format="YYYY-MM-DD"
                  range-separator="至"
                  start-placeholder="开始日期"
                  end-placeholder="结束日期"
                  style="width: 240px"
                />
                <el-button type="primary" @click="applyUsageFilter">查询</el-button>
                <el-button @click="resetUsageFilter">重置</el-button>
              </div>
            </div>
            <el-table :data="usageRows" stripe class="vd-table">
              <el-table-column label="使用起止" min-width="150">
                <template #default="{ row }">
                  <div class="cell-strong">{{ row.date }}</div>
                  <div class="cell-sub">{{ row.startText }} → {{ row.endText }}</div>
                </template>
              </el-table-column>
              <el-table-column label="时长" width="100">
                <template #default="{ row }">
                  <span v-if="row.duration !== null">{{ row.duration.toFixed(1) }} h</span>
                  <span v-else class="missing" >—<el-tooltip :content="reasonOf(row, '时长')" placement="top"><el-icon><WarningFilled /></el-icon></el-tooltip></span>
                </template>
              </el-table-column>
              <el-table-column label="里程" width="110">
                <template #default="{ row }">
                  <span v-if="row.mileage !== null">{{ row.mileage.toFixed(1) }} km</span>
                  <span v-else class="missing">—<el-tooltip :content="reasonOf(row, '里程')" placement="top"><el-icon><WarningFilled /></el-icon></el-tooltip></span>
                </template>
              </el-table-column>
              <el-table-column label="负责人" width="120">
                <template #default="{ row }">
                  <span v-if="row.principal">{{ row.principal }}</span>
                  <span v-else class="missing">—<el-tooltip :content="reasonOf(row, '负责人')" placement="top"><el-icon><WarningFilled /></el-icon></el-tooltip></span>
                </template>
              </el-table-column>
              <el-table-column prop="purpose" label="用途" min-width="140" />
              <el-table-column label="使用人" width="120">
                <template #default="{ row }">
                  <span v-if="row.operator">{{ row.operator }}</span>
                  <span v-else class="missing">—<el-tooltip :content="reasonOf(row, '使用人')" placement="top"><el-icon><WarningFilled /></el-icon></el-tooltip></span>
                </template>
              </el-table-column>
              <el-table-column label="来源" width="110">
                <template #default="{ row }">
                  <el-tag size="small" effect="plain" :type="row.source === '定位轨迹' ? 'success' : 'info'">{{ row.source }}</el-tag>
                </template>
              </el-table-column>
              <el-table-column label="轨迹" width="100" fixed="right">
                <template #default="{ row }">
                  <el-button v-if="row.link" link type="primary" @click="openTrack(row)">查看轨迹</el-button>
                  <el-tooltip v-else :content="reasonOf(row, '轨迹')" placement="top">
                    <span class="missing">—</span>
                  </el-tooltip>
                </template>
              </el-table-column>
            </el-table>
            <div v-if="!usageRows.length" class="usage-empty">
              <el-icon :size="26"><Tickets /></el-icon>
              <p>所选时段内没有使用记录</p>
              <span>{{ usageEmptyReason }}</span>
              <el-button link type="primary" @click="resetUsageFilter">重置筛选</el-button>
            </div>
            <div v-else class="usage-note">
              共 {{ usageRows.length }} 条 · 数据来源：定位轨迹按天聚合、养护日志兜底；里程按轨迹点球面距离累加。
            </div>
          </section>
        </el-tab-pane>

        <el-tab-pane label="变更记录" name="changes">
          <section class="panel">
            <div class="panel-head"><span class="bar"></span>变更记录<em>按变更时间倒序，记录操作者、变更项与前后值</em></div>
            <el-table :data="changeRows" stripe class="vd-table">
              <el-table-column prop="at" label="变更时间" width="180" />
              <el-table-column prop="operator" label="操作者" width="140" />
              <el-table-column prop="field" label="变更项" width="150" />
              <el-table-column prop="before" label="变更前" min-width="220" show-overflow-tooltip />
              <el-table-column prop="after" label="变更后" min-width="220" show-overflow-tooltip />
            </el-table>
            <div v-if="!changeRows.length" class="empty-line">暂无变更记录。</div>
          </section>
        </el-tab-pane>
      </el-tabs>

      <el-dialog v-model="archiveVisible" title="归档船舶档案" width="560px" :close-on-click-modal="false">
        <div class="arch-ship">
          <b>{{ vessel.name }}</b>
          <span>{{ vessel.vesselNo }} · {{ dictLabel('vessel_type', vessel.vesselType) }}</span>
        </div>
        <div class="arch-section">
          <div class="arch-label">归档影响</div>
          <ul class="arch-list">
            <li>归档后该船将从默认的有效档案列表中隐藏，仅可在「档案状态 = 已归档」中查看；</li>
            <li>详情保留历史使用记录、证书与附件，可继续只读查看；</li>
            <li>统计、回放按查询时段和授权范围仍可追溯其历史使用与关联事件。</li>
          </ul>
        </div>
        <div class="arch-section">
          <div class="arch-label">系统检查</div>
          <ul class="arch-check">
            <li :class="{ bad: blockers.length }">
              <el-icon><component :is="blockers.length ? WarningFilled : CircleCheck" /></el-icon>
              未结束作业与生效中的关联规则：{{ blockers.length ? '存在阻断项' : '检查通过' }}
            </li>
          </ul>
          <div v-if="blockers.length" class="blockers">
            <div v-for="b in blockers" :key="b.ref" class="blocker">
              <b>{{ b.title }}</b>
              <span>{{ b.detail }}</span>
            </div>
          </div>
        </div>
        <div class="arch-section">
          <div class="arch-label">归档原因<em>必填，最多 200 字</em></div>
          <el-input
            v-model="archiveReason"
            type="textarea"
            :rows="3"
            maxlength="200"
            show-word-limit
            :disabled="blockers.length > 0"
            placeholder="例如：船舶已达报废年限，经资产处置审批后归档"
          />
        </div>
        <template #footer>
          <el-button @click="archiveVisible = false">取消</el-button>
          <el-button type="danger" :disabled="blockers.length > 0 || !archiveReason.trim() || archiving" :loading="archiving" @click="confirmArchive">
            确认归档
          </el-button>
        </template>
      </el-dialog>

      <el-dialog v-model="filesVisible" :title="filesTitle" width="520px">
        <el-table :data="files" size="small">
          <el-table-column prop="name" label="文件" min-width="240" />
          <el-table-column label="大小" width="120">
            <template #default="{ row }">{{ sizeText(row.size) }}</template>
          </el-table-column>
        </el-table>
        <div v-if="!files.length" class="empty-line">暂无附件</div>
        <template #footer><el-button @click="filesVisible = false">关闭</el-button></template>
      </el-dialog>

      <el-dialog v-model="recordsVisible" title="维护记录" width="1000px" top="8vh">
        <div class="rec-head">
          <b>{{ vessel.name }}</b>
          <span>{{ dictLabel('vessel_type', vessel.vesselType) }} · {{ vessel.unitName }}</span>
        </div>
        <el-table v-loading="recLoading" :data="records" stripe max-height="380">
          <el-table-column type="index" label="序号" width="64" />
          <el-table-column prop="maintainDate" label="维护日期" width="120" />
          <el-table-column prop="recordName" label="记录名称" min-width="190" show-overflow-tooltip />
          <el-table-column prop="unitName" label="维护单位" min-width="220" show-overflow-tooltip />
          <el-table-column prop="content" label="维护内容" min-width="260" show-overflow-tooltip />
        </el-table>
        <div v-if="!recLoading && !records.length" class="empty-line">暂无维护记录</div>
        <template #footer><el-button @click="recordsVisible = false">关闭</el-button></template>
      </el-dialog>

      <el-dialog v-model="locateVisible" title="地图定位" width="760px" top="8vh" @closed="disposeLocateMap">
        <div class="locate-head">
          <b>{{ vessel.berthBase }}</b>
          <span v-if="baseInfo">经度 {{ baseInfo.lng }} · 纬度 {{ baseInfo.lat }}</span>
        </div>
        <div ref="locateEl" class="locate-map"></div>
        <template #footer><el-button @click="locateVisible = false">关闭</el-button></template>
      </el-dialog>
    </template>
  </div>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import {
  ArrowDown, ArrowLeft, CircleCheck, Location, Picture, Tickets, VideoCamera, WarningFilled
} from '@element-plus/icons-vue'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { crud } from '../api'
import { dicts } from '../config/modules'
import { useUserStore } from '../stores/user'
import { getBase } from '../mock/vessel-bases'
import { buildUsage, defaultUsageRange } from '../mock/vessel-usage'
import { archiveBlockers } from '../mock/vessel-blocks'
import { appendChange, changesOf } from '../mock/vessel-changes'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()

const AMAP_STREET =
  'https://webrd0{s}.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=1&style=8&x={x}&y={y}&z={z}'

const loading = ref(true)
const loadError = ref(false)
const vessel = ref(null)
const certs = ref([])
const materials = ref([])
const extra = ref({})
const tracks = ref([])
const maintainRecs = ref([])
const records = ref([])
const tab = ref('basic')

const archiveVisible = ref(false)
const archiveReason = ref('')
const archiving = ref(false)
const filesVisible = ref(false)
const filesTitle = ref('')
const files = ref([])
const recordsVisible = ref(false)
const recLoading = ref(false)
const locateVisible = ref(false)

const usageQuery = reactive({ range: defaultUsageRange() })
const appliedRange = ref(defaultUsageRange())

const mapEl = ref(null)
const locateEl = ref(null)
let baseMap = null
let locateMap = null

const archived = computed(() => vessel.value && String(vessel.value.status) === '1')
const canArchive = computed(() => !userStore.roles.length || userStore.roles.indexOf('admin') >= 0)
const baseInfo = computed(() => (vessel.value ? getBase(vessel.value.berthBase) : null))
const baseHasPosition = computed(() => !!(baseInfo.value && baseInfo.value.lng !== null && baseInfo.value.lat !== null))
const blockers = computed(() => (vessel.value ? archiveBlockers(vessel.value) : []))

const lastMaintain = computed(() => {
  const first = maintainRecs.value[0]
  return first && first.maintainDate ? String(first.maintainDate).slice(0, 10) : '暂无'
})

const fieldGroups = computed(() => {
  const v = vessel.value || {}
  const ability = (extra.value && extra.value.ability) || {}
  const abilityFields = Object.keys(ability).map((k) => ({ prop: 'ability.' + k, label: k, value: ability[k] }))
  return [
    {
      title: '技术与性能',
      desc: '主尺度、动力与证书编号',
      fields: [
        { prop: 'length', label: '总长(m)' },
        { prop: 'width', label: '船宽(m)' },
        { prop: 'depth', label: '型深(m)' },
        { prop: 'draft', label: '吃水(m)' },
        { prop: 'displacement', label: '排水量(t)' },
        { prop: 'grossTonnage', label: '总吨位(t)' },
        { prop: 'speed', label: '航速(kn)' },
        { prop: 'crew', label: '定员(人)' },
        { prop: 'enginePower', label: '主机功率(kW)' },
        { prop: 'engineCount', label: '主机台数' },
        { prop: 'engineModel', label: '主机型号' },
        { prop: 'engineSpeed', label: '主机转速(r/min)' },
        { prop: 'shaftGeneratorPower', label: '轴带发电机(kW)' },
        { prop: 'workCapacity', label: '作业能力' }
      ].concat(abilityFields)
    },
    {
      title: '管理与使用',
      desc: '权属、责任人与停靠',
      fields: [
        { prop: 'unitName', label: '管理单位' },
        { prop: 'ownerUnitLabel', label: '权属单位', value: extra.value.ownerUnit || '—' },
        { prop: 'maintainUnit', label: '维护责任主体' },
        { prop: 'principalLabel', label: '负责人', value: extra.value.principal || '—' },
        { prop: 'useUnit', label: '使用单位' },
        { prop: 'berthBase', label: '停靠基地' },
        { prop: 'statusLabel', label: '档案状态', value: statusLabel(v.status) },
        { prop: 'registryMark', label: '船籍/登记标识', value: extra.value.registryMark || '—' },
        { prop: 'nature', label: '性质', value: extra.value.nature || '—' },
        { prop: 'purpose', label: '用途', value: extra.value.purpose || '—' },
        { prop: 'maintenanceCycle', label: '维保周期', dict: 'vessel_cycle' },
        { prop: 'energyLevel', label: '能耗等级', dict: 'vessel_energy' }
      ]
    },
    {
      title: '建造与证书',
      desc: '建造信息与证书有效性',
      fields: [
        { prop: 'buildUnit', label: '出厂厂家' },
        { prop: 'factoryDate', label: '建造年月', value: factoryText(v) },
        { prop: 'hullMaterial', label: '船质' },
        { prop: 'certNo', label: '证书编号' },
        { prop: 'certExpire', label: '证书有效期' },
        { prop: 'certStatus', label: '证书状态', dict: 'vessel_cert_status' },
        { prop: 'workStatus', label: '作业状态', dict: 'vessel_work_status' },
        { prop: 'sailingArea', label: '航行区域', dict: 'vessel_area' }
      ]
    }
  ]
})

const allUsage = computed(() => buildUsage(vessel.value || {}, tracks.value, maintainRecs.value, null))
const usageRows = computed(() => buildUsage(vessel.value || {}, tracks.value, maintainRecs.value, appliedRange.value))
const usageEmptyReason = computed(() => {
  if (!tracks.value.length) {
    return maintainRecs.value.length
      ? '该船没有定位轨迹，未检索到所选时段的养护日志；可扩大时间范围后再查。'
      : '该船未接入定位终端，也没有养护日志记录。'
  }
  return '所选时段内没有轨迹点，可扩大时间范围后再查。'
})
const changeRows = computed(() => changesOf(vessel.value || null))

function pad(n) {
  return String(n).padStart(2, '0')
}
function shortDate(t) {
  return t ? String(t).slice(0, 10) : '—'
}
function shortTime(t) {
  return t ? String(t).slice(0, 16) : '—'
}
function factoryText(v) {
  if (!v.factoryDate) return '—'
  const precision = extra.value && extra.value.factoryDatePrecision
  return precision === 'month' ? String(v.factoryDate).slice(0, 7) : String(v.factoryDate).slice(0, 10)
}
function statusLabel(status) {
  return String(status) === '1' ? '已归档' : '有效'
}
function dictLabel(type, v) {
  if (v === null || v === undefined || v === '') return ''
  const hit = (dicts[type] || []).find(([value]) => String(value) === String(v))
  return hit ? hit[1] : v
}
function fieldText(f) {
  if (f.value !== undefined) return f.value || '—'
  const v = vessel.value ? vessel.value[f.prop] : null
  if (v === null || v === undefined || v === '') return '—'
  if (f.dict) return dictLabel(f.dict, v) || '—'
  const n = Number(v)
  if (typeof v === 'number' || (!Number.isNaN(n) && String(v).trim() !== '' && /^[0-9.]+$/.test(String(v)))) {
    return Number.isNaN(n) ? String(v) : String(Number(n.toFixed(2)))
  }
  return v
}
function reasonOf(row, field) {
  const hit = (row.missing || []).find((m) => m.field === field)
  return hit ? hit.reason : '暂无该字段数据'
}
function certFilesOf(cert) {
  const box = (extra.value.certFiles || {})[String(cert.id)] || []
  return Array.isArray(box) ? box : []
}
function certVersion(cert) {
  const box = (extra.value.certVersions || {})[String(cert.id)]
  if (box && box > 1) return 'v' + box + ' · 历史'
  return cert.status === '历史' ? 'v1 · 历史' : 'v' + (box || 1)
}
function sizeText(size) {
  if (!size) return '—'
  if (size < 1024) return size + ' B'
  if (size < 1024 * 1024) return (size / 1024).toFixed(0) + ' KB'
  return (size / 1024 / 1024).toFixed(1) + ' MB'
}
function parseRemark(remark) {
  const out = { registryMark: '', nature: '', purpose: '', ownerUnit: '', principal: '', ability: {}, materials: [], certFiles: {}, certVersions: {}, factoryDatePrecision: 'day' }
  if (!remark) return out
  try {
    const obj = JSON.parse(remark)
    if (!obj || typeof obj !== 'object') return out
    Object.keys(out).forEach((k) => {
      if (obj[k] !== undefined && obj[k] !== null) out[k] = obj[k]
    })
  } catch (e) {
    /* 旧备注是纯文本，忽略 */
  }
  if (!Array.isArray(out.materials)) out.materials = []
  if (!out.ability || typeof out.ability !== 'object') out.ability = {}
  if (!out.certFiles || typeof out.certFiles !== 'object') out.certFiles = {}
  if (!out.certVersions || typeof out.certVersions !== 'object') out.certVersions = {}
  return out
}

function normaliseCert(rows) {
  return (rows || []).map((c) => ({
    ...c,
    longTerm: !c.validTo,
    versionText: certVersion(c)
  }))
}

async function loadAll() {
  loading.value = true
  loadError.value = false
  try {
    const id = route.params.id
    const detail = await crud.detail('base/vessel', id)
    vessel.value = detail
    extra.value = parseRemark(detail.remark)
    materials.value = (extra.value.materials || []).map((m, i) => ({
      key: 'mat-' + i,
      name: m.name || '未命名资料',
      docNo: m.docNo || '',
      verifiedAt: m.verifiedAt || '—',
      files: Array.isArray(m.files) ? m.files : []
    }))
    const [certPage, trackPage, recPage] = await Promise.all([
      crud.page('shp/certificate', { pageNum: 1, pageSize: 100, shipId: id }).catch(() => ({ records: [] })),
      crud.page('shp/track', { pageNum: 1, pageSize: 500, shipId: id }).catch(() => ({ records: [] })),
      crud.page('base/maintain-record', { pageNum: 1, pageSize: 50, objectType: '船舶', objectId: id }).catch(() => ({ records: [] }))
    ])
    certs.value = normaliseCert(certPage.records)
    tracks.value = trackPage.records || []
    maintainRecs.value = recPage.records || []
    if (route.query.archive === '1' && !archived.value && canArchive.value) {
      archiveReason.value = ''
      archiveVisible.value = true
    }
  } catch (e) {
    loadError.value = true
  } finally {
    loading.value = false
  }
  await nextTick()
  renderBaseMap()
}

function renderBaseMap() {
  if (!baseHasPosition.value || !mapEl.value || baseMap) return
  const b = baseInfo.value
  baseMap = L.map(mapEl.value, { zoomControl: false, attributionControl: false }).setView([b.lat, b.lng], 11)
  L.tileLayer(AMAP_STREET, { subdomains: '1234', maxZoom: 18, attribution: '&copy; 高德地图' }).addTo(baseMap)
  L.circleMarker([b.lat, b.lng], { radius: 7, color: '#2f7df6', weight: 2, fillColor: '#2f7df6', fillOpacity: 0.9 })
    .addTo(baseMap)
    .bindTooltip(b.name, { permanent: false })
  setTimeout(() => baseMap && baseMap.invalidateSize(), 80)
}
function disposeBaseMap() {
  if (baseMap) {
    baseMap.remove()
    baseMap = null
  }
}

function onTabChange(name) {
  if (name === 'basic') nextTick(() => renderBaseMap())
}

function goBack() {
  router.push('/biz_vessel')
}
function goEdit() {
  router.push('/biz_vessel/' + vessel.value.id + '/edit')
}
function openRealtime() {
  router.push({ path: '/shp_realtime_status', query: { shipName: vessel.value.name } })
}
function openTrack(row) {
  if (row.link) router.push(row.link)
}
function openFiles(title, list) {
  filesTitle.value = title
  files.value = list || []
  filesVisible.value = true
}
function onMore(cmd) {
  if (cmd === 'records') openRecords()
  else if (cmd === 'locate') openLocate()
  else if (cmd === 'archive') openArchive()
}
async function openRecords() {
  records.value = []
  recordsVisible.value = true
  recLoading.value = true
  try {
    const d = await crud.page('base/maintain-record', { pageNum: 1, pageSize: 50, objectType: '船舶', objectId: vessel.value.id })
    records.value = d.records || []
  } finally {
    recLoading.value = false
  }
}
function openLocate() {
  if (!vessel.value.berthBase) return ElMessage.warning('停靠基地暂无位置')
  if (!baseHasPosition.value) return ElMessage.warning('停靠基地暂无位置')
  locateVisible.value = true
  nextTick(() => {
    const b = baseInfo.value
    locateMap = L.map(locateEl.value, { zoomControl: true, attributionControl: false }).setView([b.lat, b.lng], 14)
    L.tileLayer(AMAP_STREET, { subdomains: '1234', maxZoom: 18, attribution: '&copy; 高德地图' }).addTo(locateMap)
    L.marker([b.lat, b.lng]).addTo(locateMap).bindPopup(b.name)
    setTimeout(() => locateMap && locateMap.invalidateSize(), 80)
  })
}
function disposeLocateMap() {
  if (locateMap) {
    locateMap.remove()
    locateMap = null
  }
}
function openArchive() {
  if (archived.value) return
  if (!canArchive.value) return ElMessage.warning('当前角色无归档权限')
  archiveReason.value = ''
  archiveVisible.value = true
}
async function confirmArchive() {
  if (blockers.value.length) return
  const reason = archiveReason.value.trim()
  if (!reason) return ElMessage.warning('请填写归档原因')
  archiving.value = true
  try {
    await crud.update('base/vessel', { ...vessel.value, status: '1' })
    appendChange(vessel.value.id, '档案状态', '有效', '已归档（' + reason + '）')
    vessel.value = { ...vessel.value, status: '1' }
    archiveVisible.value = false
    ElMessage.success('已归档，已从默认列表隐藏')
  } catch (e) {
    ElMessage.error('保存失败，请重试')
  } finally {
    archiving.value = false
  }
}

function applyUsageFilter() {
  appliedRange.value = usageQuery.range && usageQuery.range.length === 2 ? [usageQuery.range[0], usageQuery.range[1]] : [null, null]
}
function resetUsageFilter() {
  usageQuery.range = defaultUsageRange()
  appliedRange.value = defaultUsageRange()
}

onMounted(loadAll)
onBeforeUnmount(() => {
  disposeBaseMap()
  disposeLocateMap()
})
</script>

<style scoped>
.vd-page { padding: 0 0 24px; }
.vd-loading, .vd-error { padding: 80px 0; text-align: center; color: #7b8aa3; }
.vd-error p { margin: 10px 0 14px; }
.vd-back { margin: -4px 0 10px; }
.vd-head { display: flex; gap: 18px; align-items: flex-start; background: #fff; border: 1px solid #e6eef9; border-radius: 10px; padding: 18px 20px; }
.vd-photo { width: 132px; height: 96px; border-radius: 8px; overflow: hidden; background: #f4f8ff; border: 1px solid #e6eef9; flex: 0 0 auto; }
.vd-photo img { width: 100%; height: 100%; object-fit: cover; }
.photo-empty { width: 100%; height: 100%; display: flex; flex-direction: column; gap: 6px; align-items: center; justify-content: center; color: #9fb0c9; font-size: 12px; }
.vd-ident { flex: 1 1 auto; min-width: 0; }
.ident-top { display: flex; align-items: center; gap: 10px; }
.ident-top h2 { margin: 0; font-size: 20px; color: #1f2d3d; }
.ident-meta { display: flex; flex-wrap: wrap; gap: 6px 22px; margin-top: 8px; color: #31415a; font-size: 13px; }
.ident-meta em { font-style: normal; color: #8a99b0; margin-right: 6px; }
.ident-sub { margin-top: 8px; color: #8a99b0; font-size: 12px; }
.vd-ops { display: flex; gap: 8px; align-items: center; flex: 0 0 auto; }
.vd-archived-tip { margin-top: 12px; }
.vd-tabs { margin-top: 14px; }
.tab-grid { display: grid; grid-template-columns: minmax(0, 1fr) 336px; gap: 14px; align-items: start; }
.panel { background: #fff; border: 1px solid #e6eef9; border-radius: 10px; padding: 14px 16px; margin-bottom: 14px; }
.panel-head { display: flex; align-items: center; gap: 8px; font-weight: 600; color: #1f2d3d; margin-bottom: 12px; }
.panel-head .bar { width: 3px; height: 14px; border-radius: 2px; background: #2f7df6; }
.panel-head em { font-style: normal; font-weight: 400; font-size: 12px; color: #8a99b0; margin-left: 4px; }
.kv-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px 22px; }
.kv { display: flex; gap: 10px; font-size: 13px; min-width: 0; }
.kv .k { color: #8a99b0; flex: 0 0 118px; }
.kv .v { color: #1f2d3d; flex: 1 1 auto; min-width: 0; word-break: break-all; }
.base-map { height: 220px; border-radius: 8px; overflow: hidden; background: #eef4fb; }
.map-empty { height: 180px; border: 1px dashed #d6e2f3; border-radius: 8px; display: flex; flex-direction: column; gap: 4px; align-items: center; justify-content: center; color: #8a99b0; font-size: 12px; background: #fbfdff; }
.map-empty p { margin: 0; color: #55657f; font-size: 13px; }
.map-cap { margin-top: 8px; color: #8a99b0; font-size: 12px; }
.mini-list { list-style: none; margin: 0; padding: 0; }
.mini-list li { display: flex; justify-content: space-between; padding: 7px 0; border-bottom: 1px dashed #eef3fa; font-size: 13px; color: #55657f; }
.mini-list li:last-child { border-bottom: none; }
.mini-list b { color: #1f2d3d; font-weight: 600; }
.vd-table { width: 100%; }
.empty-line { padding: 14px 0 4px; color: #9fb0c9; font-size: 12px; }
.doc-no { color: #8a99b0; }
.ver { color: #2f7df6; font-weight: 600; }
.usage-bar { display: flex; align-items: center; gap: 8px; margin-bottom: 12px; flex-wrap: wrap; }
.usage-bar .bar { width: 3px; height: 14px; border-radius: 2px; background: #2f7df6; }
.usage-bar b { color: #1f2d3d; }
.usage-bar em { font-style: normal; font-size: 12px; color: #8a99b0; }
.usage-filter { margin-left: auto; display: flex; gap: 8px; align-items: center; }
.cell-strong { color: #1f2d3d; font-size: 13px; }
.cell-sub { color: #8a99b0; font-size: 12px; margin-top: 2px; }
.missing { color: #b0bccd; display: inline-flex; align-items: center; gap: 2px; }
.missing .el-icon { color: #e6a23c; font-size: 12px; cursor: help; }
.usage-empty { padding: 26px 0; text-align: center; color: #9fb0c9; }
.usage-empty p { color: #55657f; margin: 8px 0 4px; }
.usage-empty span { font-size: 12px; }
.usage-note { margin-top: 10px; color: #8a99b0; font-size: 12px; }
.arch-ship { background: #f7faff; border: 1px solid #e6eef9; border-radius: 8px; padding: 10px 12px; display: flex; flex-direction: column; gap: 4px; }
.arch-ship b { color: #1f2d3d; }
.arch-ship span { color: #7b8aa3; font-size: 12px; }
.arch-section { margin-top: 14px; }
.arch-label { font-weight: 600; color: #1f2d3d; margin-bottom: 8px; }
.arch-label em { font-style: normal; font-weight: 400; font-size: 12px; color: #8a99b0; margin-left: 6px; }
.arch-list { margin: 0; padding-left: 18px; color: #55657f; font-size: 13px; line-height: 1.8; }
.arch-check { list-style: none; margin: 0; padding: 8px 10px; background: #f6fbf7; border: 1px solid #d9f0df; border-radius: 6px; color: #2f9e5b; font-size: 13px; display: flex; align-items: center; gap: 6px; }
.arch-check.bad { background: #fff7f5; border-color: #f6d7cf; color: #d9534f; }
.blockers { margin-top: 8px; display: flex; flex-direction: column; gap: 8px; }
.blocker { border: 1px solid #f0d3cc; background: #fff8f6; border-radius: 6px; padding: 8px 10px; display: flex; flex-direction: column; gap: 3px; }
.blocker b { color: #c0392b; font-size: 13px; }
.blocker span { color: #7b5a53; font-size: 12px; line-height: 1.6; }
.rec-head { display: flex; align-items: baseline; gap: 12px; margin-bottom: 10px; }
.locate-head { display: flex; align-items: baseline; gap: 12px; margin-bottom: 10px; color: #7b8aa3; }
.locate-map { height: 380px; border-radius: 8px; overflow: hidden; }
</style>
