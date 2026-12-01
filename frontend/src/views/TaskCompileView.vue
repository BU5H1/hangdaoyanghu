<template>
  <div class="page-wrap task-compile">
    <el-breadcrumb separator="›" class="crumb">
      <el-breadcrumb-item>航道养护尺度动态管理</el-breadcrumb-item>
      <el-breadcrumb-item>航道养护计划尺度管理</el-breadcrumb-item>
      <el-breadcrumb-item>生产任务编制</el-breadcrumb-item>
    </el-breadcrumb>

    <div class="page-head">
      <div>
        <h3>生产任务编制</h3>
        <p class="sub">
          以已批复计划及明细为来源，把养护工程量分解为可执行任务：候选任务逐行可编辑、拆分与合并，
          每行即时校验超分、超期与重复工作包；确认后生成唯一任务编号，再进入排班与指派。
        </p>
      </div>
      <div class="head-actions">
        <el-select v-model="role" size="small" style="width: 210px" @change="onRole">
          <el-option v-for="r in ROLES" :key="r.value" :label="r.label" :value="r.value" />
        </el-select>
        <el-tag size="small" type="warning" effect="plain">{{ SAMPLE_TAG }}</el-tag>
        <el-button size="small" @click="reload"><el-icon><Refresh /></el-icon>刷新</el-button>
      </div>
    </div>

    <div class="panel filter-panel">
      <el-form inline size="small" @submit.prevent>
        <el-form-item label="周期">
          <el-select v-model="filter.cycle" clearable placeholder="全部周期" style="width: 118px">
            <el-option v-for="d in DICTS.cycle" :key="d.value" :label="d.label" :value="d.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="单位">
          <el-select v-model="filter.unit" clearable placeholder="全部单位" style="width: 168px">
            <el-option v-for="u in UNITS" :key="u.id" :label="u.name" :value="u.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="航段">
          <el-select v-model="filter.seg" clearable placeholder="全部航段" style="width: 178px">
            <el-option v-for="s in SEGMENTS" :key="s.code" :label="s.name" :value="s.code" />
          </el-select>
        </el-form-item>
        <el-form-item label="专业">
          <el-select v-model="filter.profession" clearable placeholder="全部专业" style="width: 118px">
            <el-option v-for="d in DICTS.profession" :key="d.value" :label="d.label" :value="d.value" />
          </el-select>
        </el-form-item>
        <div class="filter-meta"><span class="muted">计划来源版本随候选任务固定，计划改版后旧候选显示「来源已变化」</span></div>
      </el-form>
    </div>

    <el-row :gutter="12">
      <el-col :span="8">
        <div class="panel">
          <div class="panel-head">
            <div class="toolbar-title">批复计划及明细</div>
            <el-button size="small" type="primary" :disabled="!can('task.decompose') || !activeDetail" :title="activeDetail ? '按所选明细生成候选任务' : '请先选择左侧一条明细'" @click="genCandidates">
              <el-icon><DocumentAdd /></el-icon>生成候选任务
            </el-button>
          </div>
          <div class="plan-pick-list">
            <div v-for="p in plans" :key="p.id" class="plan-pick" :class="{ active: activePlan && activePlan.id === p.id }" @click="pickPlan(p)">
              <div class="pp-head">
                <span class="pp-code">{{ p.code }}</span>
                <el-tag size="small" effect="plain" :type="dictOf('planStatus', p.status).tone">{{ dictOf('planStatus', p.status).label }}</el-tag>
                <span class="muted small">{{ p.version }}</span>
              </div>
              <div class="pp-name">{{ p.name }}</div>
              <div class="pp-meta muted small">{{ unitName(p.unitId) }} · {{ fmtDate(p.from) }} 至 {{ fmtDate(p.to) }}</div>
            </div>
            <div v-if="!plans.length" class="muted small empty-line">当前筛选下无已批复计划</div>
          </div>

          <template v-if="activePlan">
            <el-divider content-position="left">明细与待分解量（{{ activePlan.version }}）</el-divider>
            <el-table :data="planDetails" size="small" highlight-current-row :row-class-name="detailClass" empty-text="该计划无专业明细" @row-click="pickDetail">
              <el-table-column label="明细" min-width="150">
                <template #default="{ row }">
                  <div>
                    {{ row.label }}
                    <el-tag v-if="activeDetail && activeDetail.key === row.key" size="small" type="primary" effect="plain">已选</el-tag>
                  </div>
                  <div class="muted small">{{ row.seg }} · {{ row.professionLabel }} · 来源 {{ activePlan.version }}</div>
                </template>
              </el-table-column>
              <el-table-column label="计划量" width="92">
                <template #default="{ row }">{{ num(row.total, 2) }} {{ row.unit }}</template>
              </el-table-column>
              <el-table-column label="已分解" width="72">
                <template #default="{ row }">{{ num(row.allocated, 2) }}</template>
              </el-table-column>
              <el-table-column label="待分解" width="72">
                <template #default="{ row }"><b :class="{ zero: row.remain <= 0 }">{{ num(row.remain, 2) }}</b></template>
              </el-table-column>
            </el-table>
            <div class="version-warn" v-if="versionDrift">
              <div class="vw-head"><el-icon><WarningFilled /></el-icon>上级计划版本已更新（{{ activePlan.parentVersion }} → {{ currentParentVersion }}）</div>
              <div class="muted small">受影响任务 {{ affected.length }} 个（未归档），请选择处置方式；处置痕迹写入原任务办理记录。</div>
              <el-table :data="affected" size="small" style="margin-top: 6px">
                <el-table-column prop="id" label="任务号" width="140" />
                <el-table-column prop="workPackage" label="工作包" min-width="140" show-overflow-tooltip />
                <el-table-column label="状态 / 处置" width="104">
                  <template #default="{ row }">
                    <div>{{ dictOf('taskStatus', row.status).label }}</div>
                    <div class="drift-done">{{ row.drift ? row.drift.status : '待决定' }}</div>
                  </template>
                </el-table-column>
              </el-table>
              <div class="vw-actions">
                <el-radio-group v-model="driftAction" size="small">
                  <el-radio-button value="recompile">重新编制（保留编号）</el-radio-button>
                  <el-radio-button value="change">对已下发发起变更</el-radio-button>
                </el-radio-group>
                <el-button size="small" :disabled="!can('task.confirm')" @click="applyDrift">确定处置</el-button>
              </div>
            </div>
          </template>
        </div>
      </el-col>

      <el-col :span="16">
        <div class="panel">
          <div class="panel-head">
            <div class="toolbar-title">候选任务</div>
            <div class="head-tools">
              <span class="muted small">选中多行可合并；拆分按份数生成子任务，尾差并入最后一份</span>
              <el-button size="small" :disabled="!selected.length" @click="openMerge">合并</el-button>
              <el-button size="small" :disabled="!selected.length" @click="batchSplit">拆分</el-button>
            </div>
          </div>

          <el-table ref="candTableRef" :data="cands" size="small" @selection-change="onSel" :row-class-name="candRowClass" empty-text="选择左侧明细后点击「生成候选任务」">
            <el-table-column type="selection" width="38" />
            <el-table-column label="工作包" min-width="140">
              <template #default="{ row }">
                <el-input v-model="row.workPackage" size="small" />
                <el-tag v-if="row.isNew" size="small" type="success" effect="plain" class="new-tag">新拆分</el-tag>
                <el-tag v-if="issueShort(row, 'package')" size="small" type="warning" effect="plain" class="rh-tag" :title="issueText(row, 'package')">重复</el-tag>
              </template>
            </el-table-column>
            <el-table-column label="航段" width="72">
              <template #default="{ row }">{{ row.seg }}</template>
            </el-table-column>
            <el-table-column label="工程量 / 单位" width="118">
              <template #default="{ row }">
                <div class="qty-cell">
                  <el-input-number v-model="row.qty" :step="row.unit === '次' ? 1 : 0.5" :precision="row.unit === '次' ? 0 : 2" size="small" controls-position="right" style="width: 88px" />
                  <span class="muted small unit-text">{{ row.unit }}</span>
                </div>
                <el-tag v-if="issueShort(row, 'qty')" size="small" type="danger" effect="plain" class="rh-tag" :title="issueText(row, 'qty')">超分</el-tag>
              </template>
            </el-table-column>
            <el-table-column label="起止日期" width="212">
              <template #default="{ row }">
                <el-date-picker v-model="row.from" type="date" value-format="x" size="small" style="width: 104px" />
                <span class="muted small"> 至 </span>
                <el-date-picker v-model="row.to" type="date" value-format="x" size="small" style="width: 104px" />
                <el-tag v-if="issueShort(row, 'date')" size="small" type="danger" effect="plain" class="rh-tag" :title="issueText(row, 'date')">超期</el-tag>
              </template>
            </el-table-column>
            <el-table-column label="责任单位" width="112">
              <template #default="{ row }">
                <el-select v-model="row.unitId" size="small">
                  <el-option v-for="u in responsibleUnits" :key="u.id" :label="u.name" :value="u.id" />
                </el-select>
              </template>
            </el-table-column>
            <el-table-column label="资源需求" min-width="100">
              <template #default="{ row }"><el-input v-model="row.resource" size="small" /></template>
            </el-table-column>
            <el-table-column label="验收成果" min-width="100">
              <template #default="{ row }"><el-input v-model="row.deliverable" size="small" /></template>
            </el-table-column>
            <el-table-column label="操作" width="136" fixed="right">
              <template #default="{ row }">
                <el-button link type="primary" size="small" @click.stop="splitOne(row)">拆分</el-button>
                <el-button link size="small" @click.stop="mergeFromRow(row)">合并</el-button>
                <el-button link size="small" @click.stop="viewSource(row)">查看来源</el-button>
              </template>
            </el-table-column>
          </el-table>

          <div v-if="candIssueList.length" class="issue-box">
            <div v-for="(t, i) in candIssueList" :key="i" class="issue-row" :class="t.level">
              <el-tag size="small" :type="t.level === 'block' ? 'danger' : 'warning'" effect="plain">{{ t.level === 'block' ? '阻断' : '提示' }}</el-tag>
              <span>{{ t.text }}</span>
              <el-button link size="small" type="primary" @click="locateCandidate(t.candId)">定位</el-button>
            </div>
          </div>

          <div class="sub-title">同单位分解汇总</div>
          <el-table :data="totals" size="small" border>
            <el-table-column label="责任单位 / 专业" min-width="180">
              <template #default="{ row }">{{ unitName(row.unitId) }} · {{ dictOf('profession', row.profession).label }}</template>
            </el-table-column>
            <el-table-column label="单位" width="64">
              <template #default="{ row }">{{ row.unit }}</template>
            </el-table-column>
            <el-table-column label="计划量" width="110">
              <template #default="{ row }">{{ num(row.planTotal, 2) }}</template>
            </el-table-column>
            <el-table-column label="已分解" width="110">
              <template #default="{ row }">{{ num(row.allocated, 2) }}</template>
            </el-table-column>
            <el-table-column label="本次分解" width="110">
              <template #default="{ row }">{{ num(row.current, 2) }}</template>
            </el-table-column>
            <el-table-column label="剩余" width="110">
              <template #default="{ row }">
                <b :class="{ over: row.remain < 0, zero: row.remain === 0 }">{{ num(row.remain, 2) }}</b>
              </template>
            </el-table-column>
          </el-table>

          <div class="foot-row">
            <span class="muted small">确认后生成唯一任务编号（TK-日期-序号），任务进入「待排班」。</span>
            <span v-if="draftTip" class="draft-tip">草稿：{{ draftTip }}</span>
            <div class="spacer"></div>
            <el-button size="small" :disabled="!cands.length" @click="saveDraftNow">保存草稿</el-button>
            <el-button size="small" @click="resetCands">清空候选</el-button>
            <el-button size="small" type="primary" :disabled="!cands.length || !can('task.confirm') || hasBlock" :title="hasBlock ? '存在阻断问题，请先处理' : '确认后生成任务编号'" @click="confirmNow">确认生成任务</el-button>
          </div>
        </div>
      </el-col>
    </el-row>

    <div class="panel">
      <div class="panel-head">
        <div class="toolbar-title">已生成任务</div>
        <span class="muted small">状态链 待排班 → 待指派 → 执行 → 归档；点任务行查看任务单详情</span>
      </div>
      <el-table :data="taskList" size="small" row-key="id" @row-click="openTask">
        <el-table-column prop="id" label="任务号" width="140" />
        <el-table-column prop="workPackage" label="工作包" min-width="180" show-overflow-tooltip />
        <el-table-column label="来源计划" width="150">
          <template #default="{ row }">
            <div>{{ row.planCode }}</div>
            <div class="muted small">{{ row.planVersion }}</div>
          </template>
        </el-table-column>
        <el-table-column prop="seg" label="航段" width="70" />
        <el-table-column label="工程量" width="104">
          <template #default="{ row }">{{ num(row.qty, 2) }} {{ row.unit }}</template>
        </el-table-column>
        <el-table-column label="起止" width="168">
          <template #default="{ row }">{{ fmtDate(row.from) }} 至 {{ fmtDate(row.to) }}</template>
        </el-table-column>
        <el-table-column label="责任单位" width="118">
          <template #default="{ row }">{{ unitName(row.unitId) }}</template>
        </el-table-column>
        <el-table-column label="状态" width="88">
          <template #default="{ row }">
            <el-tag size="small" effect="plain" :type="dictOf('taskStatus', row.status).tone">{{ dictOf('taskStatus', row.status).label }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="132" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" size="small" @click.stop="gotoShift(row)">安排班次</el-button>
            <el-button link size="small" @click.stop="gotoAssign(row)">查看指派</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <el-drawer v-model="taskOpen" :title="task ? task.id + ' 任务单' : '任务单'" size="620px">
      <template v-if="task">
        <div class="drawer-status">
          <el-tag size="small" effect="plain" :type="dictOf('taskStatus', task.status).tone">{{ dictOf('taskStatus', task.status).label }}</el-tag>
          <span class="muted small">{{ task.planCode }} {{ task.planVersion }}</span>
          <span class="spacer"></span>
          <el-button size="small" @click="gotoShift(task)">安排班次</el-button>
          <el-button size="small" type="primary" @click="gotoAssign(task)">查看指派</el-button>
        </div>
        <el-tabs v-model="taskTab" type="card">
          <el-tab-pane label="任务要求" name="req">
            <div class="kv"><span>工作包</span><b>{{ task.workPackage }}</b></div>
            <div class="kv"><span>航段</span><b>{{ task.seg }}</b></div>
            <div class="kv"><span>工程量</span><b>{{ num(task.qty, 2) }} {{ task.unit }}</b></div>
            <div class="kv"><span>工期</span><b>{{ fmtDate(task.from) }} 至 {{ fmtDate(task.to) }}</b></div>
            <div class="kv"><span>责任单位</span><b>{{ unitName(task.unitId) }}</b></div>
            <div class="kv"><span>验收成果</span><b>{{ task.deliverable }}</b></div>
            <div class="kv"><span>当前反馈</span><b>{{ task.lastFeedback }}</b></div>
          </el-tab-pane>
          <el-tab-pane label="资源需求" name="res">
            <div class="kv"><span>资源</span><b>{{ task.resource }}</b></div>
            <div class="kv"><span>负责人</span><b>{{ task.leader || '未指派' }}</b></div>
            <div class="kv"><span>班组成员</span><b>{{ task.crew && task.crew.length ? task.crew.join('、') : '未排班' }}</b></div>
            <div class="muted small" style="margin-top: 6px">资源不足时在排班页显示「待核实」，不以此处文字为准。</div>
          </el-tab-pane>
          <el-tab-pane label="计划来源" name="src">
            <div class="kv"><span>计划</span><b>{{ task.planCode }}</b></div>
            <div class="kv">
              <span>版本</span>
              <b>{{ task.planVersion }}
                <el-tag v-if="task.drift" size="small" type="warning" effect="plain" style="margin-left: 4px">来源已变化</el-tag>
              </b>
            </div>
            <div class="kv" v-if="task.drift"><span>版本处置</span><b>{{ task.drift.status }}（{{ task.drift.fromVersion }} → {{ task.drift.toVersion }}）</b></div>
            <div class="kv"><span>分解口径</span><b>按明细工程量拆分，跨专业不合并且各单位分列</b></div>
            <el-button size="small" style="margin-top: 8px" @click="viewSource({ source: task.planCode, planVersion: task.planVersion })">查看批复明细</el-button>
          </el-tab-pane>
          <el-tab-pane label="办理记录" name="log">
            <el-timeline class="tl">
              <el-timeline-item v-for="(t, i) in task.timeline" :key="i" :timestamp="fmtTime(t.at)" placement="top">
                <div class="tl-act">{{ t.action }}</div>
                <div class="muted small">{{ t.actor }} · {{ t.note }}</div>
              </el-timeline-item>
            </el-timeline>
          </el-tab-pane>
        </el-tabs>
      </template>
    </el-drawer>

    <el-dialog v-model="sourceOpen" title="查看来源" width="660px">
      <template v-if="sourceRow">
        <div class="kv"><span>计划</span><b>{{ sourceRow.planCode || sourceRow.source }}</b></div>
        <div class="kv"><span>版本</span><b>{{ sourceRow.planVersion || currentParentVersion }}</b></div>
        <div class="kv"><span>明细口径</span><b>{{ sourceRow.source || '—' }}</b></div>
        <template v-if="sourceRow.sources && sourceRow.sources.length">
          <div class="sub-title">合并来源（各自单位与量纲分列，未跨专业加总）</div>
          <el-table :data="sourceRow.sources" size="small" border>
            <el-table-column label="来源工作包" min-width="200" prop="workPackage" show-overflow-tooltip />
            <el-table-column prop="seg" label="航段" width="86" />
            <el-table-column prop="professionLabel" label="专业" width="92" />
            <el-table-column label="工程量" width="116">
              <template #default="{ row }">{{ num(row.qty, 2) }} {{ row.unit }}</template>
            </el-table-column>
            <el-table-column label="责任单位" width="150">
              <template #default="{ row }">{{ unitName(row.unitId) }}</template>
            </el-table-column>
          </el-table>
        </template>
        <div class="muted small" style="margin-top: 8px">
          计划明细版本随候选任务固定；计划改版后该任务标记「来源已变化」，重新编制或发起变更的办理痕迹都写入原任务。
        </div>
      </template>
      <template #footer>
        <el-button size="small" @click="sourceOpen = false">关闭</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="splitOpen" title="拆分候选任务" width="480px">
      <div v-if="splitTarget" class="split-box">
        <div class="kv"><span>工作包</span><b>{{ splitTarget.workPackage }}</b></div>
        <div class="kv"><span>原工程量</span><b>{{ num(splitTarget.qty, 2) }} {{ splitTarget.unit }}</b></div>
        <div class="split-line">
          <span>拆分为</span>
          <el-input-number v-model="splitCount" :min="2" :max="12" size="small" />
          <span>份</span>
        </div>
        <div class="muted small">按份数均分，最后一份吸收尾差；每份保持同一航段、责任单位与验收成果。</div>
      </div>
      <template #footer>
        <el-button size="small" @click="splitOpen = false">取消</el-button>
        <el-button size="small" type="primary" @click="doSplit">确定拆分</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="mergeOpen" title="合并候选任务" width="520px">
      <div class="merge-box">
        <div class="kv"><span>合并行数</span><b>{{ selected.length }}</b></div>
        <div v-for="s in selected" :key="s.id" class="merge-line muted small">· {{ s.workPackage }}（{{ s.seg }} · {{ s.professionLabel }} · {{ num(s.qty, 2) }} {{ s.unit }} · {{ unitName(s.unitId) }}）</div>
        <div class="merge-form">
          <el-input v-model="mergeName" size="small" placeholder="合并后的工作包名称" />
        </div>
        <div v-if="crossProfession" class="muted small cross-tip">
          跨专业合并：须列明各自来源与单位，不可把不同量纲的工程量相加。
        </div>
      </div>
      <template #footer>
        <el-button size="small" @click="mergeOpen = false">取消</el-button>
        <el-button size="small" type="primary" @click="doMerge">确定合并</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  SAMPLE_TAG, DICTS, ROLES, permState, can, unitName, UNITS, SEGMENTS, PLANS,
  CANDIDATES, candidateIssues, candidateTotals, splitCandidate, confirmCandidates,
  planTotal, sumAllocated, TASKS, dictOf, fmtDate, fmtTime, num,
  draftOfPlan, saveTaskDraft, dropTaskDraft, affectedTasks, recompileTasks, changeTasks
} from '../mock/plan-ops'

const router = useRouter()
const role = ref(permState.role)
function onRole(v) { permState.role = v }

const filter = reactive({ cycle: '', unit: '', seg: '', profession: '' })
const activePlan = ref(null)
const cands = ref([])
const selected = ref([])
const taskList = ref(TASKS.slice())
const taskOpen = ref(false)
const task = ref(null)
const taskTab = ref('req')
const splitOpen = ref(false)
const splitTarget = ref(null)
const splitCount = ref(3)
const mergeOpen = ref(false)
const mergeName = ref('')
const driftAction = ref('recompile')
const currentParentVersion = ref('v1.1')
const activeDetail = ref(null)
const candTableRef = ref(null)
const sourceOpen = ref(false)
const sourceRow = ref(null)

// 首屏自动选中有候选任务的批复计划并生成候选，避免默认空表看不出交互
onMounted(() => {
  // 本页是编制岗作业面：当前角色无分解权限时切到「计划管理人员」，避免整页按钮全灰看不出交互
  if (!can('task.decompose')) {
    permState.role = 'planner'
    role.value = 'planner'
  }
  const p = plans.value.find((x) => CANDIDATES.some((c) => c.planId === x.id))
  if (!p) return
  const d = draftOfPlan(p.id)
  if (d) {
    activePlan.value = p
    cands.value = d.rows.map((r) => reactive({ ...r }))
    return
  }
  pickPlan(p)
  // 首屏自动选中第一条明细，并按权限决定是否预生成候选（无分解权限时保持空表并提示）
  const d0 = planDetails.value[0] || null
  if (d0) {
    activeDetail.value = d0
    if (can('task.decompose')) {
      cands.value = CANDIDATES
        .filter((c) => c.planId === p.id && c.seg === d0.seg && c.profession === d0.profession)
        .map((c) => reactive({ ...c }))
    } else {
      cands.value = []
    }
  }
})

const plans = computed(() => {
  let list = PLANS.filter((p) => p.status === 'approved' || p.status === 'issued')
  const f = filter
  if (f.cycle) list = list.filter((p) => p.cycle === f.cycle)
  if (f.unit) list = list.filter((p) => p.unitId === f.unit)
  if (f.seg) list = list.filter((p) => p.segCodes.indexOf(f.seg) >= 0)
  return list
})
const responsibleUnits = computed(() => UNITS.filter((u) => u.level >= 3))

const planDetails = computed(() => {
  const p = activePlan.value
  if (!p) return []
  const out = []
  p.details.forEach((d) => {
    const profs = []
    if (p.survey.length) profs.push('survey')
    if (p.dredge.length) profs.push('dredge')
    if (p.beacon.length) profs.push('beacon')
    const useProfs = profs.length ? profs : ['survey']
    useProfs.forEach((prof) => {
      if (filter.profession && filter.profession !== prof) return
      const total = planTotal(p, prof, d.seg)
      if (total <= 0) return
      out.push({
        key: d.seg + '-' + prof, seg: d.seg, profession: prof,
        professionLabel: dictOf('profession', prof).label,
        label: d.segName + ' · ' + dictOf('profession', prof).label,
        total, allocated: sumAllocated(p.id, d.seg, prof), remain: total - sumAllocated(p.id, d.seg, prof),
        unit: prof === 'dredge' ? '万方' : prof === 'survey' ? 'km²' : '次'
      })
    })
  })
  if (filter.seg) return out.filter((x) => x.seg === filter.seg)
  return out
})

const versionDrift = computed(() => {
  const p = activePlan.value
  if (!p) return false
  return p.parentVersion && p.parentVersion !== currentParentVersion.value
})
const affected = computed(() => (activePlan.value ? affectedTasks(activePlan.value.id) : []))
const draftTip = computed(() => {
  const p = activePlan.value
  if (!p) return ''
  const d = draftOfPlan(p.id)
  if (!d) return ''
  return fmtTime(d.savedAt) + ' 保存 ' + d.rows.length + ' 行' + (d.detail ? '（' + d.detail + '）' : '') + '，可续编'
})

// 本次分解量按「航段 + 专业」合计后再与计划量比较，拆分后的子行也要一起算
function currentTotalOf(seg, profession, list) {
  return (list || cands.value).filter((c) => c.seg === seg && c.profession === profession).reduce((s, c) => s + (Number(c.qty) || 0), 0)
}
const candIssueList = computed(() => {
  const out = []
  cands.value.forEach((c) => {
    const total = currentTotalOf(c.seg, c.profession, cands.value)
    candidateIssues(c, { currentTotal: total }).forEach((x) => out.push({ ...x, candId: c.id, workPackage: c.workPackage }))
  })
  return out
})
function issueText(row, field) {
  const total = currentTotalOf(row.seg, row.profession)
  const hit = candidateIssues(row, { currentTotal: total }).find((x) => (field === 'date' ? x.field === 'from' || x.field === 'to' : x.field === field))
  return hit ? hit.text : ''
}
// 行内只显示短标签（超分 / 超期 / 重复），完整原因在下方问题清单与悬浮提示里，避免挤压表格行高
function issueShort(row, field) {
  const total = currentTotalOf(row.seg, row.profession)
  const hit = candidateIssues(row, { currentTotal: total }).find((x) => (field === 'date' ? x.field === 'from' || x.field === 'to' : x.field === field))
  if (!hit) return ''
  if (field === 'qty') return '超分'
  if (field === 'date') return '超期'
  return '重复'
}
const hasBlock = computed(() => candIssueList.value.some((x) => x.level === 'block'))
const totals = computed(() => candidateTotals(cands.value))
const crossProfession = computed(() => {
  const set = {}
  selected.value.forEach((s) => { set[s.profession] = 1 })
  return Object.keys(set).length > 1
})

function reload() {
  taskList.value = TASKS.slice()
  ElMessage.success('已刷新任务数据（示例数据固定时间锚 2026-11-30）')
}
function pickPlan(p) {
  activePlan.value = p
  activeDetail.value = null
  selected.value = []
  const d = draftOfPlan(p.id)
  if (d) {
    cands.value = d.rows.map((r) => reactive({ ...r }))
    ElMessage.info('已载入 ' + fmtTime(d.savedAt) + ' 的草稿（' + d.rows.length + ' 行），可继续编制')
    return
  }
  cands.value = []
}
function pickDetail(row) {
  activeDetail.value = row
}
function detailClass({ row }) {
  return activeDetail.value && activeDetail.value.key === row.key ? 'detail-active' : ''
}
function genCandidates() {
  const p = activePlan.value
  const d = activeDetail.value
  if (!p) return
  if (!d) {
    ElMessage.warning('请先在左侧选择一条计划明细，再生成候选任务')
    return
  }
  const pool = CANDIDATES.filter((c) => c.planId === p.id && c.seg === d.seg && c.profession === d.profession)
  if (!pool.length) {
    ElMessage.info('该明细在示例数据中没有候选模板：可切换 HN-B02 的测绘 / 疏浚明细查看生成与校验效果。')
    return
  }
  const exist = {}
  cands.value.forEach((c) => { exist[c.id] = 1 })
  let added = 0
  pool.forEach((c) => {
    if (exist[c.id]) return
    cands.value.push(reactive({ ...c, checked: false, professionLabel: c.professionLabel || dictOf('profession', c.profession).label }))
    added++
  })
  if (!added) {
    ElMessage.info('该明细的候选任务已全部生成')
    return
  }
  ElMessage.success('按明细「' + d.label + '」生成 ' + added + ' 条候选任务（可继续拆分 / 合并）')
}
function saveDraftNow() {
  const p = activePlan.value
  if (!p || !cands.value.length) return
  const d = saveTaskDraft({
    planId: p.id, planCode: p.code, by: '当前用户',
    detail: activeDetail.value ? activeDetail.value.label : '',
    rows: cands.value.map((c) => {
      const { checked, ...rest } = c
      return rest
    })
  })
  ElMessage.success('草稿已保存（' + d.rows.length + ' 行）；下次进入该计划可继续编制')
}
function mergeFromRow(row) {
  if (candTableRef.value) candTableRef.value.toggleRowSelection(row, true)
  if (selected.value.length < 2) {
    ElMessage.info('已选中「' + row.workPackage + '」，请再勾选其他候选行后点「合并」')
    return
  }
  openMerge()
}
function onSel(list) { selected.value = list }
function candRowClass({ row }) {
  return candidateIssues(row).length ? 'cand-warn' : ''
}
function splitOne(row) {
  splitTarget.value = row
  splitCount.value = 2
  splitOpen.value = true
}
function batchSplit() {
  if (!selected.value.length) return
  splitTarget.value = selected.value[0]
  splitCount.value = selected.value.length + 1
  splitOpen.value = true
}
function doSplit() {
  const t = splitTarget.value
  if (!t) return
  const idx = cands.value.indexOf(t)
  const parts = splitCandidate(t, splitCount.value)
  const next = cands.value.slice()
  if (idx >= 0) next.splice(idx, 1, ...parts.map((p) => reactive(p)))
  else next.push(...parts.map((p) => reactive(p)))
  cands.value = next
  splitOpen.value = false
  ElMessage.success('已拆分为 ' + splitCount.value + ' 条候选任务')
}
function openMerge() {
  mergeName.value = selected.value[0].workPackage + '（合并）'
  mergeOpen.value = true
}
function doMerge() {
  const list = selected.value.slice()
  if (list.length < 2) {
    ElMessage.warning('至少选择两行才能合并')
    return
  }
  const prots = {}
  list.forEach((s) => { prots[s.profession] = 1 })
  const units = {}
  list.forEach((s) => { units[s.unit] = 1 })
  if (Object.keys(units).length > 1) {
    ElMessage.warning('量纲不一致（' + Object.keys(units).join(' / ') + '）不可直接相加，请先统一单位或保留分列')
    return
  }
  const base = list[0]
  // 跨专业合并：各自来源与单位写入 sources，页面「查看来源」逐行列示，不做跨量纲相加
  const merged = reactive({
    ...base, id: 'CD-M-' + Date.now(), workPackage: mergeName.value || base.workPackage,
    qty: +list.reduce((s, x) => s + (Number(x.qty) || 0), 0).toFixed(2),
    isNew: true,
    source: list.map((x) => x.workPackage + '（' + x.professionLabel + ' · ' + num(x.qty, 2) + x.unit + ' · ' + unitName(x.unitId) + '）').join(' + '),
    sources: list.map((x) => ({ workPackage: x.workPackage, seg: x.seg, profession: x.profession, professionLabel: x.professionLabel, qty: x.qty, unit: x.unit, unitId: x.unitId })),
    professionLabel: Object.keys(prots).length > 1 ? '跨专业（分列来源）' : base.professionLabel
  })
  const idx = cands.value.indexOf(base)
  const next = cands.value.filter((x) => list.indexOf(x) < 0)
  next.splice(Math.max(0, idx), 0, merged)
  cands.value = next
  selected.value = []
  mergeOpen.value = false
  ElMessage.success('已合并；跨专业来源与单位已写回「查看来源」')
}
function resetCands() {
  cands.value = []
  selected.value = []
}
function locateCandidate(id) {
  const row = cands.value.find((c) => c.id === id)
  if (row) ElMessage.info('问题行：' + row.workPackage + '，请按提示调整数量或日期')
}
function viewSource(row) {
  sourceRow.value = row
  sourceOpen.value = true
}
function confirmNow() {
  const blockers = candIssueList.value.filter((x) => x.level === 'block')
  if (blockers.length) {
    ElMessage.warning('存在阻断问题，请先处理（数量超分 / 量纲不一致 / 重复工作包）')
    return
  }
  ElMessageBox.confirm('确认后生成唯一任务编号并进入「待排班」，候选行不可再改。是否确认？', '确认生成任务', { type: 'info' })
    .then(() => {
      const planId = activePlan.value ? activePlan.value.id : ''
      const created = confirmCandidates(cands.value.map((c) => c))
      if (planId) dropTaskDraft(planId)
      taskList.value = TASKS.slice()
      cands.value = []
      selected.value = []
      ElMessage.success('已生成 ' + created.length + ' 个任务：' + created.map((t) => t.id).join('、'))
    })
    .catch(() => {})
}
function openTask(row) {
  task.value = row
  taskTab.value = 'req'
  taskOpen.value = true
}
function gotoShift(row) {
  router.push({ path: '/channel-plan/shift', query: { task: row.id } })
}
function gotoAssign(row) {
  router.push({ path: '/channel-plan/assign', query: { task: row.id } })
}
function applyDrift() {
  const p = activePlan.value
  if (!p) return
  const ids = affected.value.map((t) => t.id)
  if (!ids.length) {
    ElMessage.info('没有需要处置的未归档任务')
    return
  }
  const info = { by: '当前用户', fromVersion: p.parentVersion, toVersion: currentParentVersion.value }
  if (driftAction.value === 'recompile') {
    const list = recompileTasks(p.id, ids, info)
    ElMessage.success('已按新版本重新编制 ' + list.length + ' 个任务（编号保留，痕迹写入原任务）')
  } else {
    const list = changeTasks(p.id, ids, info)
    ElMessage.success('已对 ' + list.length + ' 个任务发起变更（原任务版本保留）')
  }
  taskList.value = TASKS.slice()
  if (task.value && ids.indexOf(task.value.id) >= 0) task.value = TASKS.find((t) => t.id === task.value.id) || task.value
}
</script>

<style scoped>
.crumb { margin-bottom: 8px; }
.page-head { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 12px; }
.page-head h3 { margin: 0 0 4px; font-size: 19px; color: #1845a0; }
.page-head .sub { margin: 0; max-width: 900px; font-size: 12px; line-height: 1.7; color: #6b7c93; }
.head-actions { display: flex; gap: 8px; align-items: center; flex: none; }
.filter-panel :deep(.el-form-item) { margin-bottom: 4px; }
.filter-meta { font-size: 12px; padding-top: 2px; }
.panel-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; gap: 10px; }
.head-tools { display: flex; align-items: center; gap: 6px; }
.small { font-size: 11px; }
.spacer { flex: 1; }
.plan-pick-list { max-height: 300px; overflow-y: auto; }
.plan-pick { border: 1px solid #eef3fa; border-radius: 4px; padding: 8px; margin-bottom: 6px; cursor: pointer; }
.plan-pick:hover { border-color: #cfe0f7; background: #fbfdff; }
.plan-pick.active { border-color: #006fff; background: #f2f7ff; }
.pp-head { display: flex; align-items: center; gap: 6px; margin-bottom: 2px; }
.pp-code { font-size: 12px; font-weight: 600; color: #1845a0; }
.pp-name { font-size: 12px; color: #24384f; }
.pp-meta { margin-top: 2px; }
.empty-line { padding: 10px 0; }
.zero { color: #01b27b; }
.over { color: #f56c6c; }
.version-warn { margin-top: 8px; border: 1px solid #fdf1d2; background: #fffdf6; border-radius: 4px; padding: 8px; }
.vw-head { display: flex; align-items: center; gap: 6px; font-size: 12px; font-weight: 600; color: #b8860b; }
.vw-actions { display: flex; align-items: center; gap: 8px; margin-top: 8px; }
.task-note { }
.issue-box { margin-top: 8px; border-top: 1px dashed #eef3fa; padding-top: 6px; }
.issue-row { display: flex; align-items: center; gap: 8px; font-size: 12px; padding: 4px 0; }
.issue-row.block { color: #c45656; }
.issue-row.notice { color: #b8860b; }
.sub-title { font-size: 13px; font-weight: 600; color: #1845a0; margin: 10px 0 6px; }
.foot-row { display: flex; align-items: center; gap: 8px; margin-top: 10px; padding-top: 10px; border-top: 1px solid #eef3fa; }
:deep(.cand-warn) { background: #fffdf6; }
.new-tag { transform: scale(0.84); margin-left: 4px; }
.drawer-status { display: flex; align-items: center; gap: 8px; margin-bottom: 10px; }
.kv { display: flex; justify-content: space-between; gap: 10px; padding: 4px 0; font-size: 12px; border-bottom: 1px dashed #f4f7fc; }
.kv span { color: #8a99ad; flex: none; }
.kv b { color: #24384f; text-align: right; }
.tl { padding-left: 2px; }
.tl-act { font-size: 12px; font-weight: 600; color: #24384f; }
.split-box .split-line { display: flex; align-items: center; gap: 8px; font-size: 12px; margin: 10px 0 6px; }
.merge-line { padding: 2px 0; line-height: 1.6; }
.merge-form { margin-top: 8px; }
.cross-tip { margin-top: 6px; color: #b8860b; }
.row-hint { font-size: 11px; line-height: 1.4; color: #c45656; margin-top: 2px; }
.rh-tag { margin-top: 2px; transform: scale(0.86); transform-origin: left center; }
.qty-cell { display: flex; align-items: center; gap: 4px; }
.unit-text { flex: none; }
.draft-tip { font-size: 11px; color: #b8860b; margin-left: 10px; }
.drift-done { color: #b8860b; font-weight: 600; }
:deep(.detail-active) { background: #f2f7ff; }
</style>
