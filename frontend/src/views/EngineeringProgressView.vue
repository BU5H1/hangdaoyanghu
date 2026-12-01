<template>
  <div class="page-wrap plan-progress">
    <el-breadcrumb separator="›" class="crumb">
      <el-breadcrumb-item>航道养护尺度动态管理</el-breadcrumb-item>
      <el-breadcrumb-item>航道养护计划尺度管理</el-breadcrumb-item>
      <el-breadcrumb-item>养护工程进度</el-breadcrumb-item>
    </el-breadcrumb>

    <div class="page-head">
      <div>
        <h3>养护工程进度</h3>
        <p class="sub">
          进度以「累计验收量」为正式口径，现场已报量单列不并入；完成比例 = 累计验收 ÷ 当前生效计划量（计划量为 0 显示不适用）；
          甘特图区分计划工期与实际工期，计划调整在图上有标记；无分期计划时不绘制推算的计划曲线。
        </p>
      </div>
      <div class="head-actions">
        <el-select v-model="role" size="small" style="width: 210px" @change="onRole">
          <el-option v-for="r in ROLES" :key="r.value" :label="r.label" :value="r.value" />
        </el-select>
        <el-tag size="small" type="warning" effect="plain">{{ SAMPLE_TAG }}</el-tag>
        <el-button size="small" :disabled="!can('progress.warn')" @click="showWarnings"><el-icon><Warning /></el-icon>查看预警 ({{ openWarnCount }})</el-button>
        <el-button size="small" :disabled="!can('progress.export')" @click="openExport"><el-icon><Download /></el-icon>导出预览</el-button>
        <el-button size="small" @click="reload"><el-icon><Refresh /></el-icon>刷新</el-button>
      </div>
    </div>

    <div class="panel">
      <el-form inline size="small" @submit.prevent>
        <el-form-item label="工程">
          <el-select v-model="filter.project" clearable placeholder="全部工程" style="width: 250px">
            <el-option v-for="p in PROJECTS" :key="p.id" :label="p.name" :value="p.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="责任单位">
          <el-select v-model="filter.unit" clearable placeholder="全部单位" style="width: 140px">
            <el-option v-for="u in UNITS" :key="u.id" :label="u.name" :value="u.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="航段">
          <el-select v-model="filter.seg" clearable placeholder="全部航段" style="width: 160px">
            <el-option v-for="s in SEGMENTS" :key="s.code" :label="s.code + ' ' + s.name" :value="s.code" />
          </el-select>
        </el-form-item>
        <el-form-item label="专业">
          <el-select v-model="filter.profession" clearable placeholder="全部专业" style="width: 120px">
            <el-option v-for="d in DICTS.profession" :key="d.value" :label="d.label" :value="d.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="周期">
          <el-select v-model="filter.cycle" clearable placeholder="全部周期" style="width: 110px">
            <el-option v-for="d in DICTS.cycle" :key="d.value" :label="d.label" :value="d.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="截至日期">
          <el-date-picker v-model="filter.asOf" type="date" value-format="x" placeholder="截至日期" style="width: 140px" />
        </el-form-item>
      </el-form>
      <div class="muted small asof-tip">
        累计值截至 {{ asOfDay }}；明细「基线版本」列并列展示〈当时生效版本〉，超期与进度按该时点判定。示例数据为固定样例，切换截至日期只改变历史时点引用与版本标注，不重算数值。
      </div>
    </div>

    <el-row :gutter="12" class="kpi-cards">
      <el-col :span="6">
        <div class="kpi-card"><span class="muted small">项目数</span><b>{{ filteredProjects.length }}</b><span class="muted small">统计范围：当前筛选命中的养护工程（共 {{ PROJECTS.length }}）</span></div>
      </el-col>
      <el-col :span="6">
        <div class="kpi-card"><span class="muted small">执行中任务</span><b>{{ kpi.running }}</b><span class="muted small">含「执行中」与「待验收」，按任务笔数</span></div>
      </el-col>
      <el-col :span="6">
        <div class="kpi-card"><span class="muted small">逾期任务</span><b :class="{ danger: kpi.overdue }">{{ kpi.overdue }}</b><span class="muted small">期限已过且未归档；期限 + 完成状态判定</span></div>
      </el-col>
      <el-col :span="6">
        <div class="kpi-card"><span class="muted small">待验收量 / 笔数</span><b>{{ kpi.pendingAcceptQty }} 笔 <span class="qty-sub">{{ kpi.pendingAcceptQtyText }}</span></b><span class="muted small">{{ kpi.pendingAcceptNote }}</span></div>
      </el-col>
    </el-row>

    <el-row :gutter="12">
      <el-col :span="15">
        <div class="panel">
          <div class="panel-head">
            <div class="toolbar-title">进度甘特（计划工期 / 实际工期）</div>
            <span class="muted small">红色三角为计划调整，附调整说明</span>
          </div>
          <PlanGantt :rows="ganttRows(filteredProjectIds)" unit-hint="随任务展示（km² / 万方）" />
          <div class="muted small curve-tip">
            计划工期取自计划版本，实际工期取自任务签收与完工记录；未开工任务只画计划条。图例、纵轴行内标注单位，提示框按任务单位显示。
          </div>
        </div>
      </el-col>
      <el-col :span="9">
        <div class="panel">
          <div class="panel-head">
            <div class="toolbar-title">累计曲线（计划 / 已报 / 已验收）</div>
            <div class="head-tags">
              <el-switch v-model="noPhasedPlan" size="small" active-text="模拟无分期计划" inline-prompt />
            </div>
          </div>
          <PlanCurve :data="curveData" height="240px" />
          <div class="muted small curve-tip">
            <span v-if="noPhasedPlan">该工程无批复的分期计划量，按规则不绘制推算的计划曲线，仅展示已报量与已验收量。</span>
            <span v-else-if="filteredProjects.length < PROJECTS.length">当前筛选 {{ filteredProjects.length }} 个工程；曲线为全部工程的示例聚合，不做筛选重算，仅作量级参考。</span>
            <span v-else>计划量按月度分期累计；已报量为现场上报累计，已验收量为经验收确认累计，两者不合并；纵轴与提示框均带单位。</span>
          </div>
        </div>
      </el-col>
    </el-row>

    <div class="panel">
      <div class="panel-head">
        <div class="toolbar-title">统计口径</div>
        <span class="muted small">施工图要求的进度提醒单独归入本页「进度预警」，不另开页面</span>
      </div>
      <el-row :gutter="12">
        <el-col :span="15">
          <ul class="caliber">
            <li><b>正式进度</b> = 累计验收量 ÷ 当前生效计划量；计划量为 0 显示「不适用」。</li>
            <li><b>现场已报量</b>单列，不经验收不并入进度；差异按「待核」列出。</li>
            <li><b>跨工种</b>不直接加总，采用已确认权重折算后再合计。</li>
            <li><b>时间 / 数量 / 尺度目标</b>分别呈现，不用一个百分比覆盖三类目标。</li>
            <li><b>超量</b>保留原上报值并提示核查，不静默截断；历史时点按当时生效版本呈现。</li>
          </ul>
        </el-col>
        <el-col :span="9">
          <div class="sample-box">
            <div class="sub-title">§ 示例（计划 10 / 上报 8 / 验收 6）</div>
            <div class="kv"><span>计划量</span><b>{{ sample.planQty }} {{ sample.unit }}</b></div>
            <div class="kv"><span>累计上报</span><b>{{ sample.reported }} {{ sample.unit }}（其中 2 待核）</b></div>
            <div class="kv"><span>累计验收</span><b>{{ sample.accepted }} {{ sample.unit }}</b></div>
            <div class="kv"><span>正式进度</span><b class="ok">{{ pct(sample.accepted, sample.planQty) }}</b></div>
            <div class="kv"><span>另列待核</span><b class="warn">{{ sample.reported - sample.accepted }} {{ sample.unit }}</b></div>
            <div class="muted small">{{ sample.note }}</div>
          </div>
        </el-col>
      </el-row>
    </div>

    <div class="panel">
      <div class="panel-head">
        <div class="toolbar-title">进度明细（项目 → 计划 → 任务 → 验收批次）</div>
        <div class="head-tags">
          <el-checkbox v-model="onlyWarning" size="small">只看有预警的项目</el-checkbox>
          <el-button size="small" :disabled="!can('progress.view')" @click="openRecalc">重算 / 更正</el-button>
        </div>
      </div>
      <el-table :data="progressRows" size="small" row-key="id" default-expand-all :tree-props="{ children: 'children' }">
        <el-table-column prop="name" label="项目 / 计划 / 任务 / 验收批次" min-width="280">
          <template #default="{ row }">
            <span :class="'lv' + row.level">{{ row.name }}</span>
            <el-tag v-if="row.accepted > row.planQty" size="small" type="danger" effect="plain" style="margin-left: 6px" title="实际超量：保留原上报值，请核查计量与验收口径">超量</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="基线版本" width="152">
          <template #default="{ row }">
            <div>{{ row.baseline || '—' }}</div>
            <div v-if="asOfVersionOf(row)" class="muted small asof-ver">{{ asOfVersionOf(row) }}</div>
          </template>
        </el-table-column>
        <el-table-column label="计划量" width="96">
          <template #default="{ row }">{{ num(row.planQty, 2) }} <span class="muted small">{{ row.unit }}</span></template>
        </el-table-column>
        <el-table-column label="累计上报" width="92">
          <template #default="{ row }">{{ num(row.reported, 2) }}</template>
        </el-table-column>
        <el-table-column label="累计验收" width="92">
          <template #default="{ row }"><b class="ok">{{ num(row.accepted, 2) }}</b></template>
        </el-table-column>
        <el-table-column label="剩余工程量" width="100">
          <template #default="{ row }">{{ num(row.remain, 2) }}</template>
        </el-table-column>
        <el-table-column label="当前进度" width="104">
          <template #default="{ row }">
            <span :class="{ na: row.planQty === 0 }">{{ pct(row.accepted, row.planQty) }}</span>
          </template>
        </el-table-column>
        <el-table-column label="计划完工日" width="110">
          <template #default="{ row }">{{ planEndText(row) }}</template>
        </el-table-column>
        <el-table-column prop="lastFeedback" label="最近反馈" min-width="200" show-overflow-tooltip />
      </el-table>
      <div class="muted small detail-tip">
        上级计划与下级任务量分列，不重复计入；同一验收批次只归属一个任务。
      </div>
    </div>

    <div id="warn-panel" class="panel" :class="{ 'warn-flash': warnFlash }">
      <div class="panel-head">
        <div class="toolbar-title">进度预警</div>
        <div class="head-tags">
          <span class="muted small">超期未完 / 关键节点滞后 / 应报未报 / 施工图进度提醒；每条显示截止时点、规则与责任人</span>
          <el-button size="small" :disabled="!can('progress.warn')" @click="remindAll">批量提醒</el-button>
        </div>
      </div>
      <el-table :data="filteredWarnings" size="small">
        <el-table-column label="类型" width="112">
          <template #default="{ row }">
            <el-tag size="small" :type="row.level === 'overdue' ? 'danger' : row.level === 'lag' ? 'warning' : row.level === 'drawing' ? 'primary' : 'info'" effect="plain">{{ row.type }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="target" label="对象" min-width="170" show-overflow-tooltip />
        <el-table-column prop="text" label="说明" min-width="190" show-overflow-tooltip />
        <el-table-column label="截止时点" width="106">
          <template #default="{ row }">{{ row.deadline ? fmtDate(row.deadline) : '—' }}</template>
        </el-table-column>
        <el-table-column prop="rule" label="规则" min-width="180" show-overflow-tooltip />
        <el-table-column prop="owner" label="责任人" width="128" />
        <el-table-column label="办理结果" min-width="150" show-overflow-tooltip>
          <template #default="{ row }">{{ row.result || '—' }}</template>
        </el-table-column>
        <el-table-column label="状态" width="86">
          <template #default="{ row }">
            <span v-if="row.status === 'open'" class="muted small">未处理</span>
            <el-tag v-else size="small" :type="row.status === 'handled' ? 'success' : 'warning'" effect="plain">{{ row.status === 'reminded' ? '已提醒' : '已办理' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="196" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" size="small" @click="viewTask(row)">查看关联任务</el-button>
            <el-button link type="primary" size="small" @click="remind(row)">发起提醒</el-button>
            <el-button link type="primary" size="small" @click="openHandle(row)">记录办理结果</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <div class="panel">
      <div class="panel-head">
        <div class="toolbar-title">报告与更正记录</div>
        <span class="muted small">重算或更正保留旧报告与变化明细，不覆盖历史</span>
      </div>
      <el-table :data="reportHist" size="small">
        <el-table-column prop="id" label="报告版本" width="170" />
        <el-table-column prop="at" label="生成时间" width="160" />
        <el-table-column prop="caliber" label="计量口径" min-width="220" />
        <el-table-column prop="diff" label="变化明细" min-width="240" />
        <el-table-column label="状态" width="96">
          <template #default="{ row }">
            <el-tag v-if="row.current" size="small" type="primary" effect="plain">当前</el-tag>
            <span v-else class="muted small">历史保留</span>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <el-dialog v-model="exportOpen" title="导出预览" width="760px">
      <div class="kv"><span>报表</span><b>{{ EXPORT_PREVIEW.title }}</b></div>
      <div class="kv"><span>期间</span><b>{{ EXPORT_PREVIEW.period }}</b></div>
      <div class="kv"><span>版本</span><b>{{ EXPORT_PREVIEW.version }}</b></div>
      <div class="kv"><span>计量口径</span><b>{{ EXPORT_PREVIEW.caliber }}</b></div>
      <div class="kv"><span>工程范围</span><b>{{ filteredProjects.length }} 个工程 · {{ asOfDay }} 时点</b></div>
      <el-table :data="exportRows" size="small" style="margin-top: 8px">
        <el-table-column prop="project" label="工程" min-width="200" />
        <el-table-column label="计划量" width="100"><template #default="{ row }">{{ num(row.plan, 2) }}</template></el-table-column>
        <el-table-column label="已报量" width="96"><template #default="{ row }">{{ num(row.reported, 2) }}</template></el-table-column>
        <el-table-column label="已验收量" width="100"><template #default="{ row }">{{ num(row.accepted, 2) }}</template></el-table-column>
        <el-table-column prop="unit" label="单位" width="86" />
        <el-table-column prop="progress" label="进度" width="86" />
      </el-table>
      <div class="sub-title">缺数项</div>
      <ul class="miss-list"><li v-for="m in EXPORT_PREVIEW.missing" :key="m">{{ m }}</li></ul>
      <template #footer>
        <el-button size="small" @click="exportOpen = false">关闭</el-button>
        <el-button size="small" type="primary" :disabled="!can('progress.export')" @click="doExport">导出（演示不产生文件）</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="handleOpen" title="记录办理结果" width="520px">
      <div class="kv"><span>预警</span><b>{{ curWarn && curWarn.type }} · {{ curWarn && curWarn.target }}</b></div>
      <div class="kv"><span>截止时点 / 规则</span><b>{{ curWarn && curWarn.deadline ? fmtDate(curWarn.deadline) : '—' }}</b></div>
      <el-input v-model="handleNote" type="textarea" :rows="3" placeholder="填写办理结果（如：已协调换船、验收批次已建等）" style="margin-top: 8px" />
      <template #footer>
        <el-button size="small" @click="handleOpen = false">取消</el-button>
        <el-button size="small" type="primary" @click="doHandle">保存办理结果</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="recalcOpen" title="重算 / 更正" width="620px">
      <el-form label-width="96px" size="small">
        <el-form-item label="更正范围">
          <el-select v-model="recalcScope" style="width: 100%">
            <el-option label="全部工程（按当前生效计划版本重算）" value="all" />
            <el-option label="仅进度明细中的验收批次" value="batch" />
          </el-select>
        </el-form-item>
        <el-form-item label="更正原因"><el-input v-model="recalcReason" type="textarea" :rows="3" placeholder="更正须说明原因，保留旧报告与变化明细" /></el-form-item>
      </el-form>
      <div class="muted small">重算只读取「当前生效计划版本」的量与验收确认量；已执行任务保留当时依据，不追溯改写。</div>
      <template #footer>
        <el-button size="small" @click="recalcOpen = false">取消</el-button>
        <el-button size="small" type="primary" @click="doRecalc">执行重算</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import PlanGantt from '../components/PlanGantt.vue'
import PlanCurve from '../components/PlanCurve.vue'
import {
  SAMPLE_TAG, TODAY, DICTS, ROLES, permState, can, UNITS, SEGMENTS, TASKS,
  PROJECTS, PROGRESS_ROWS, PROGRESS_SAMPLE, PROGRESS_WARNINGS, progressKpi, ganttRows,
  cumulativeSeries, EXPORT_PREVIEW, effectiveVersion, dictOf, fmtDate, fmtTime, num, pct
} from '../mock/plan-ops'

const router = useRouter()
const role = ref(permState.role)
function onRole(v) { permState.role = v }

const filter = reactive({ project: '', unit: '', seg: '', profession: '', cycle: '', asOf: TODAY })
const noPhasedPlan = ref(false)
const onlyWarning = ref(false)
const exportOpen = ref(false)
const handleOpen = ref(false)
const recalcOpen = ref(false)
const curWarn = ref(null)
const handleNote = ref('')
const recalcScope = ref('all')
const recalcReason = ref('')
const warnings = ref(PROGRESS_WARNINGS.map((w) => reactive({ ...w })))
const warnFlash = ref(false)
const sample = PROGRESS_SAMPLE
const asOfDay = computed(() => fmtDate(filter.asOf || TODAY))

onMounted(() => {
  // 本页是工程统计岗作业面：默认权限不足以查看预警/导出时，演示中自动切到工程统计角色
  if (!can('progress.warn') || !can('progress.export')) {
    permState.role = 'stats'
    role.value = 'stats'
  }
})

// 五个筛选条件同时作用于 KPI、甘特、明细与预警；工期/单位量纲按工程各自口径
const filteredProjects = computed(() => PROJECTS.filter((p) => {
  if (filter.project && p.id !== filter.project) return false
  if (filter.unit && p.unitId !== filter.unit) return false
  if (filter.cycle && p.cycle !== filter.cycle) return false
  if (filter.seg && (p.segments || []).indexOf(filter.seg) < 0) return false
  if (filter.profession && (p.professions || []).indexOf(filter.profession) < 0) return false
  return true
}))
const filteredProjectIds = computed(() => filteredProjects.value.map((p) => p.id))
const kpi = computed(() => progressKpi(filteredProjectIds.value))

const filteredWarnings = computed(() => warnings.value.filter((w) => filteredProjectIds.value.indexOf(w.projectId) >= 0))
const openWarnCount = computed(() => filteredWarnings.value.filter((w) => w.status !== 'handled').length)

const curveData = computed(() => {
  const base = cumulativeSeries()
  if (noPhasedPlan.value) return { ...base, hasPhasedPlan: false, planned: [] }
  return base
})

const progressRows = computed(() => {
  let list = PROGRESS_ROWS.filter((r) => filteredProjectIds.value.indexOf(r.projectId) >= 0)
  if (onlyWarning.value) {
    const ids = new Set(warnings.value.filter((w) => w.status === 'open').map((w) => w.projectId))
    list = list.filter((r) => ids.has(r.projectId))
  }
  return list
})

const exportRows = computed(() => filteredProjects.value.map((p) => ({
  project: p.name.replace(/^\d{4} 年/, ''),
  plan: p.planQty,
  reported: p.reported,
  accepted: p.accepted,
  unit: p.unit,
  progress: pct(p.accepted, p.planQty)
})))

// 历史时点：截至日期回看当时生效的基准版本（仅项目/计划层展示）
function asOfVersionOf(row) {
  if (!row || row.level !== 2) return ''
  const eff = effectiveVersion(row.projectId, asOfDay.value)
  if (!eff) return ''
  const short = eff.version.split(' ').pop()
  return short === row.baseline ? '当时生效 ' + short : '当时生效 ' + short + '（现行 ' + row.baseline + '）'
}

function planEndText(row) {
  if (!row || !row.planEnd) return '—'
  return typeof row.planEnd === 'number' ? fmtDate(row.planEnd) : row.planEnd
}

function showWarnings() {
  const byType = {}
  filteredWarnings.value.filter((w) => w.status !== 'handled').forEach((w) => { byType[w.type] = (byType[w.type] || 0) + 1 })
  const parts = Object.keys(byType).map((k) => k + ' ' + byType[k])
  ElMessage.info('当前筛选下 ' + openWarnCount.value + ' 条预警：' + (parts.length ? parts.join(' / ') : '无未处理项'))
  warnFlash.value = true
  requestAnimationFrame(() => {
    const el = document.getElementById('warn-panel')
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  })
  setTimeout(() => { warnFlash.value = false }, 2600)
}

const reportHist = ref([
  { id: 'RPT-2026-11-30-01', at: '2026-11-30 09:20', caliber: '累计验收量（经验收确认）', diff: '较 11-23 版：已验收 222 → 224 km²，新增 2 项待核', current: true },
  { id: 'RPT-2026-11-23-01', at: '2026-11-23 09:10', caliber: '累计验收量（经验收确认）', diff: '较 11-16 版：已验收 220 → 222 km²', current: false },
  { id: 'RPT-2026-11-16-01', at: '2026-11-16 09:05', caliber: '累计验收量（经验收确认）', diff: '首次生成，含 3 项缺数说明', current: false }
])

function reload() {
  warnings.value = PROGRESS_WARNINGS.map((w) => reactive({ ...w }))
  ElMessage.success('已刷新进度数据（示例数据固定时间锚 2026-11-30）')
}
function openExport() { exportOpen.value = true }
function doExport() {
  exportOpen.value = false
  ElMessage.success('已生成导出预览版本 ' + EXPORT_PREVIEW.version + '；演示环境不写出文件')
}
function viewTask(row) {
  const p = PROJECTS.filter((x) => x.id === row.projectId)[0]
  const plans = p ? p.plans || [] : []
  const hit = TASKS.filter((t) => plans.indexOf(t.planCode) >= 0 && t.status !== 'archived')[0]
  router.push({ path: '/channel-plan/assign', query: { task: hit ? hit.id : 'TK-20261110-01' } })
}
function remind(row) {
  row.status = 'reminded'
  ElMessage.success('已向 ' + row.owner + ' 发起提醒（送达记录写入时间线）')
}
function remindAll() {
  let n = 0
  filteredWarnings.value.forEach((w) => { if (w.status === 'open') { w.status = 'reminded'; n++ } })
  ElMessage.success(n ? '已批量提醒 ' + n + ' 项预警（仅当前筛选范围）' : '当前筛选范围内没有未处理的预警')
}
function openHandle(row) { curWarn.value = row; handleNote.value = ''; handleOpen.value = true }
function doHandle() {
  if (!handleNote.value.trim()) {
    ElMessage.warning('请填写办理结果')
    return
  }
  curWarn.value.status = 'handled'
  curWarn.value.result = handleNote.value
  handleOpen.value = false
  ElMessage.success('办理结果已记录（责任人、时间与结果进入时间线）')
}
function openRecalc() { recalcOpen.value = true; recalcReason.value = '' }
function doRecalc() {
  if (!recalcReason.value.trim()) {
    ElMessage.warning('重算 / 更正须填写原因')
    return
  }
  reportHist.value.forEach((r) => { r.current = false })
  reportHist.value.unshift({
    id: 'RPT-2026-11-30-' + String(reportHist.value.length + 1).padStart(2, '0'),
    at: fmtTime(Date.now()),
    caliber: recalcScope.value === 'all' ? '累计验收量（按当前生效计划版本重算）' : '累计验收量（仅验收批次）',
    diff: '重算原因：' + recalcReason.value + '；旧报告已保留',
    current: true
  })
  recalcOpen.value = false
  ElMessage.success('重算完成，旧报告与变化明细已保留')
}
</script>

<style scoped>
.crumb { margin-bottom: 8px; }
.page-head { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 12px; }
.page-head h3 { margin: 0 0 4px; font-size: 19px; color: #1845a0; }
.page-head .sub { margin: 0; max-width: 940px; font-size: 12px; line-height: 1.7; color: #6b7c93; }
.head-actions { display: flex; gap: 8px; align-items: center; flex: none; }
.small { font-size: 11px; }
.asof-tip { margin-top: 2px; }
.kpi-cards { margin-bottom: 12px; }
.kpi-card { background: #fff; border-radius: 6px; box-shadow: 0 1px 4px rgba(24, 69, 160, 0.08); padding: 10px 12px; display: flex; flex-direction: column; gap: 2px; }
.kpi-card b { font-size: 19px; color: #1845a0; }
.kpi-card b.danger { color: #f56c6c; }
.panel-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; gap: 8px; }
.head-tags { display: flex; gap: 8px; align-items: center; }
.curve-tip { margin-top: 2px; line-height: 1.6; }
.caliber { margin: 0; padding-left: 16px; font-size: 12px; line-height: 1.8; color: #33465c; }
.caliber b { color: #1845a0; }
.sample-box { margin-top: 8px; border: 1px solid #eef3fa; background: #fbfdff; border-radius: 4px; padding: 8px; }
.sub-title { font-size: 13px; font-weight: 600; color: #1845a0; margin: 2px 0 6px; }
.kv { display: flex; justify-content: space-between; gap: 10px; font-size: 12px; padding: 2px 0; }
.kv span { color: #8a99ad; flex: none; }
.kv b { color: #24384f; text-align: right; }
.ok { color: #01b27b; }
.warn { color: #c98a1a; }
.na { color: #8a99ad; }
.lv2 { font-weight: 600; color: #1845a0; }
.lv3 { color: #24384f; }
.lv4 { color: #5b6b80; }
.detail-tip { margin-top: 6px; line-height: 1.6; }
.qty-sub { font-size: 12px; font-weight: 600; color: #33465c; }
.asof-ver { line-height: 1.3; }
.warn-flash { box-shadow: 0 0 0 2px rgba(0, 111, 255, 0.35); transition: box-shadow 0.3s; }
.miss-list { margin: 0; padding-left: 18px; font-size: 12px; color: #c45656; line-height: 1.8; }
</style>
