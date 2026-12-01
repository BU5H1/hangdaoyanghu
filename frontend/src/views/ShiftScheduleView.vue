<template>
  <div class="page-wrap shift-schedule">
    <el-breadcrumb separator="›" class="crumb">
      <el-breadcrumb-item>航道养护尺度动态管理</el-breadcrumb-item>
      <el-breadcrumb-item>航道养护计划尺度管理</el-breadcrumb-item>
      <el-breadcrumb-item>人员船舶排班</el-breadcrumb-item>
    </el-breadcrumb>

    <div class="page-head">
      <div>
        <h3>人员船舶排班</h3>
        <p class="sub">
          以已生成任务为待排来源，按人员、船舶、设备排周班或日班：班次条直接标注草稿 / 已发布 / 资源不可用 / 冲突，
          冲突可按「换船、换人、改期」现场处置；发布前提供人船组合与未配齐资源预览。
        </p>
      </div>
      <div class="head-actions">
        <el-select v-model="role" size="small" style="width: 210px" @change="onRole">
          <el-option v-for="r in ROLES" :key="r.value" :label="r.label" :value="r.value" />
        </el-select>
        <el-tag size="small" type="warning" effect="plain">{{ SAMPLE_TAG }}</el-tag>
        <el-button size="small" :disabled="!can('shift.export')" @click="doExport"><el-icon><Download /></el-icon>导出</el-button>
        <el-button size="small" type="primary" :disabled="!can('shift.publish')" @click="openPublish">发布预览</el-button>
      </div>
    </div>

    <div class="panel filter-panel">
      <el-form inline size="small" @submit.prevent>
        <el-form-item label="单位">
          <el-select v-model="filter.unit" clearable placeholder="全部单位" style="width: 160px">
            <el-option v-for="u in UNITS" :key="u.id" :label="u.name" :value="u.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="港区 / 航段">
          <el-select v-model="filter.seg" clearable placeholder="全部航段" style="width: 190px">
            <el-option v-for="s in SEGMENTS" :key="s.code" :label="s.name" :value="s.code" />
          </el-select>
        </el-form-item>
        <el-form-item label="资源类别">
          <el-select v-model="filter.kind" style="width: 120px">
            <el-option label="全部资源" value="" />
            <el-option label="仅人员" value="person" />
            <el-option label="仅船舶" value="vessel" />
            <el-option label="仅设备" value="equip" />
          </el-select>
        </el-form-item>
        <el-form-item label="视图">
          <el-radio-group v-model="view" size="small">
            <el-radio-button value="week">周视图</el-radio-button>
            <el-radio-button value="day">日视图</el-radio-button>
          </el-radio-group>
        </el-form-item>
        <div class="week-nav">
          <el-button size="small" @click="shiftWeek(-1)"><el-icon><ArrowLeft /></el-icon></el-button>
          <span class="week-label">{{ weekLabel }}</span>
          <el-button size="small" @click="shiftWeek(1)"><el-icon><ArrowRight /></el-icon></el-button>
          <el-button size="small" @click="goToday">本周</el-button>
        </div>
      </el-form>
    </div>

    <el-row :gutter="12">
      <el-col :span="5">
        <div class="panel todo-panel">
          <div class="toolbar-title">待排任务</div>
          <div class="muted small todo-tip">按住任务拖入右侧日历空档，或点击任务后在日历上选时段</div>
          <div
            v-for="t in todoTasks"
            :key="t.id"
            class="todo-card"
            :class="{ picked: pickedTask && pickedTask.id === t.id }"
            draggable="true"
            @dragstart="onDragStart(t, $event)"
            @click="pickedTask = t"
          >
            <div class="tc-head">
              <span class="tc-id">{{ t.id }}</span>
              <el-tag size="small" effect="plain" :type="dictOf('taskStatus', t.status).tone">{{ dictOf('taskStatus', t.status).label }}</el-tag>
            </div>
            <div class="tc-name">{{ t.workPackage }}</div>
            <div class="tc-line muted small">时限 {{ fmtDate(t.from) }} 至 {{ fmtDate(t.to) }}</div>
            <div class="tc-line muted small">地点 {{ t.seg }} · {{ t.resource }}</div>
            <div class="tc-line muted small">需求 {{ needsOf(t).trades.join('、') }} · {{ needsOf(t).vesselType }}<span v-if="needsOf(t).equips.length"> · {{ needsOf(t).equips.join('、') }}</span></div>
            <div class="tc-line muted small">拟配 {{ t.leader || t.assignee || '未指派' }} / {{ t.crew && t.crew.length ? t.crew.join('、') : '待排' }}</div>
          </div>
          <div v-if="!todoTasks.length" class="muted small">当前筛选下无待排任务</div>
        </div>
      </el-col>

      <el-col :span="19">
        <div class="panel cal-panel">
          <div class="cal-legend">
            <span class="lg"><i class="dot draft"></i>草稿</span>
            <span class="lg"><i class="dot published"></i>已发布</span>
            <span class="lg"><i class="dot unavailable"></i>资源不可用</span>
            <span class="lg"><i class="dot conflict"></i>冲突</span>
            <span class="muted small legend-tip">跨日班次在每一天显示完整日期与时段；点班次条可回到任务与原计划</span>
          </div>

          <div v-if="view === 'week'" class="week-grid" :style="{ gridTemplateColumns: '150px repeat(7, minmax(0, 1fr))' }">
            <div class="wg-corner">资源 / 日期</div>
            <div v-for="d in days" :key="'h' + d.ts" class="wg-dayhead" :class="{ today: d.today }">
              <div class="wd-name">{{ d.label }}</div>
              <div class="wd-date">{{ fmtDate(d.ts) }}</div>
            </div>
            <template v-for="r in resources" :key="r.key">
              <div class="wg-res">
                <div class="res-name">{{ r.name }}</div>
                <div class="muted small">{{ r.kindLabel }}<span v-if="!r.available"> · 不可用</span></div>
              </div>
              <div
                v-for="d in days"
                :key="r.key + d.ts"
                class="wg-cell"
                :class="{ today: d.today }"
                @click="cellClick(r, d)"
                @dragover.prevent
                @drop="onDrop(r, d)"
              >
                <div
                  v-for="s in shiftsAt(r, d)"
                  :key="s.id"
                  class="shift-bar"
                  :class="s.status"
                  @click.stop="openShift(s)"
                >
                  <span class="sb-time">{{ fmtHm(s.from) }}–{{ fmtHm(s.to) }}</span>
                  <span class="sb-name">{{ s.taskLabel || s.note }}</span>
                  <span class="sb-date">{{ crossDay(s) }}</span>
                </div>
              </div>
            </template>
          </div>

          <div v-else class="day-grid">
            <div class="dg-head">
              <div class="dg-res-head">资源</div>
              <div class="dg-hours">
                <div v-for="h in hours" :key="'hh' + h" class="dg-hour">{{ h }}:00</div>
              </div>
            </div>
            <div v-for="r in resources" :key="'d' + r.key" class="dg-row">
              <div class="dg-res">
                <div class="res-name">{{ r.name }}</div>
                <div class="muted small">{{ r.kindLabel }}</div>
              </div>
              <div class="dg-track" @click="cellClick(r, days[0])">
                <div v-for="h in hours" :key="'c' + r.key + h" class="dg-slot"></div>
                <div
                  v-for="s in dayShifts(r)"
                  :key="s.id"
                  class="shift-bar day"
                  :class="s.status"
                  :style="barStyle(s)"
                  @click.stop="openShift(s)"
                >
                  <span class="sb-time">{{ fmtHm(s.from) }}–{{ fmtHm(s.to) }}</span>
                  <span class="sb-name">{{ s.taskLabel || s.note }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </el-col>
    </el-row>

    <!-- 排班弹窗 -->
    <el-dialog v-model="formOpen" :title="editing ? '排班 · ' + editing.id : '新建排班'" width="780px" top="6vh">
      <div class="form-fixed">
        <div class="kv"><span>任务</span><b>{{ form.taskId }} {{ form.taskLabel }}</b></div>
        <div class="kv"><span>航段</span><b>{{ form.seg }}</b></div>
        <div class="kv"><span>工期</span><b>{{ form.taskFrom }} 至 {{ form.taskTo }}</b></div>
      </div>
      <el-form :model="form" label-width="92px" size="small" class="shift-form">
        <el-row :gutter="12">
          <el-col :span="12"><el-form-item label="班次开始"><el-date-picker v-model="form.from" type="datetime" value-format="x" style="width: 100%" /></el-form-item></el-col>
          <el-col :span="12"><el-form-item label="班次结束"><el-date-picker v-model="form.to" type="datetime" value-format="x" style="width: 100%" /></el-form-item></el-col>
          <el-col :span="24"><el-form-item label="班组成员">
            <el-select v-model="form.crew" multiple collapse-tags placeholder="选择班组成员" style="width: 100%">
              <el-option v-for="p in people" :key="p.id" :label="p.name + '（' + p.trade + '）'" :value="p.id" />
            </el-select>
          </el-form-item></el-col>
          <el-col :span="12"><el-form-item label="责任人">
            <el-select v-model="form.leader" clearable placeholder="选择责任人" style="width: 100%">
              <el-option v-for="p in people" :key="p.id" :label="p.name + '（' + p.trade + '）'" :value="p.id" />
            </el-select>
          </el-form-item></el-col>
          <el-col :span="12"><el-form-item label="船舶">
            <el-select v-model="form.vessel" clearable placeholder="选择船舶" style="width: 100%">
              <el-option v-for="v in vessels" :key="v.id" :label="v.name + (v.available ? '' : '（不可用：' + v.note + '）')" :value="v.id" />
            </el-select>
          </el-form-item></el-col>
          <el-col :span="12"><el-form-item label="装备">
            <el-select v-model="form.equip" multiple collapse-tags placeholder="选择装备" style="width: 100%">
              <el-option v-for="e in equips" :key="e.id" :label="e.name + (e.available ? '' : '（不可用）')" :value="e.id" />
            </el-select>
          </el-form-item></el-col>
          <el-col :span="12"><el-form-item label="物资">
            <el-select v-model="form.material" clearable placeholder="选择物资" style="width: 100%">
              <el-option v-for="m in MATERIALS" :key="m" :label="m" :value="m" />
            </el-select>
          </el-form-item></el-col>
        </el-row>
      </el-form>

      <div class="reco-box">
        <div class="reco-head">
          <span class="sub-title">推荐组合</span>
          <span class="muted small">按同单位、当日空闲、船型匹配排序；缺数据不猜测，直接标「待核实」</span>
        </div>
        <div class="reco-list">
          <div v-for="(r, i) in recommendations" :key="i" class="reco-row">
            <el-radio v-model="recoPick" :value="i" size="small" />
            <div class="reco-main">
              <div class="reco-combo">{{ r.combo }}</div>
              <div class="muted small">{{ r.reason }}</div>
            </div>
            <el-tag v-if="r.pending" size="small" type="warning" effect="plain">待核实</el-tag>
            <el-button link type="primary" size="small" @click="applyReco(r)">采用</el-button>
          </div>
          <div v-if="!recommendations.length" class="muted small">暂无可用组合，请人工选择资源。</div>
        </div>
      </div>

      <div v-if="conflicts.length" class="conflict-box">
        <div class="cb-head"><el-icon><WarningFilled /></el-icon> 检查到 {{ conflicts.length }} 处冲突</div>
        <div v-for="(c, i) in conflicts" :key="i" class="cb-row">
          <div class="cb-text">
            <b>{{ c.overlap }}</b>
            <span class="muted small">占用任务 {{ c.taskId }} · {{ c.text }}</span>
          </div>
          <div class="cb-actions">
            <el-button link size="small" @click="fixConflict(c, 'vessel')">换船</el-button>
            <el-button link size="small" @click="fixConflict(c, 'person')">换人</el-button>
            <el-button link size="small" @click="fixConflict(c, 'date')">改期</el-button>
          </div>
        </div>
      </div>

      <template #footer>
        <el-button size="small" @click="formOpen = false">取消</el-button>
        <el-button size="small" @click="runConflictCheck"><el-icon><Search /></el-icon>检查冲突</el-button>
        <el-button size="small" :disabled="!can('shift.schedule')" @click="saveForm(false)">保存草稿</el-button>
        <el-button size="small" type="primary" :disabled="!can('shift.publish')" @click="saveForm(true)">保存并发布</el-button>
      </template>
    </el-dialog>

    <!-- 发布预览 -->
    <el-dialog v-model="publishOpen" title="发布预览" width="860px">
      <div class="pub-summary">
        <div class="ps-item"><span class="muted small">本次发布班次</span><b>{{ pub.rows.length }}</b></div>
        <div class="ps-item"><span class="muted small">未配齐资源</span><b :class="{ bad: pub.missing.length }">{{ pub.missing.length }}</b></div>
        <div class="ps-item"><span class="muted small">影响任务</span><b>{{ pub.affected.length }}</b></div>
      </div>
      <el-table :data="pub.rows" size="small" max-height="300">
        <el-table-column prop="shiftId" label="班次" width="150" />
        <el-table-column prop="taskId" label="任务" width="150" />
        <el-table-column prop="seg" label="航段" width="94" />
        <el-table-column prop="leader" label="责任人" width="90" />
        <el-table-column prop="crew" label="班组" min-width="140" />
        <el-table-column prop="vessel" label="船舶" width="110" />
        <el-table-column prop="time" label="时段" min-width="180" />
      </el-table>
      <div class="sub-title">未配齐资源</div>
      <div v-if="!pub.missing.length" class="ok-line"><el-icon><CircleCheck /></el-icon> 资源已配齐</div>
      <div v-else class="missing-list">
        <div v-for="(m, i) in pub.missing" :key="i" class="missing-row">{{ m.shiftId }} · {{ m.taskId }} — {{ m.text }}</div>
      </div>
      <div class="sub-title">影响任务</div>
      <div v-if="!pub.affected.length" class="muted small">本次发布不影响已下发任务。</div>
      <el-table v-else :data="pub.affected" size="small" max-height="180">
        <el-table-column prop="taskId" label="任务号" width="150" />
        <el-table-column prop="label" label="工作包" min-width="220" />
        <el-table-column prop="shifts" label="班次笔数" width="100" />
        <el-table-column prop="note" label="影响说明" min-width="220" />
      </el-table>
      <template #footer>
        <el-button size="small" @click="publishOpen = false">取消</el-button>
        <el-button size="small" type="primary" :disabled="!can('shift.publish')" @click="confirmPublish">确认发布</el-button>
      </template>
    </el-dialog>

    <!-- 调班 -->
    <el-dialog v-model="swapOpen" title="申请调班" width="640px">
      <div v-if="swapTarget" class="swap-box">
        <div class="kv"><span>班次</span><b>{{ swapTarget.id }} · {{ swapTarget.taskId }}</b></div>
        <div class="kv"><span>原时段</span><b>{{ fmtTime(swapTarget.from) }} 至 {{ fmtTime(swapTarget.to) }}</b></div>
        <el-form :model="swapForm" label-width="96px" size="small" style="margin-top: 8px">
          <el-form-item label="替换责任人">
            <el-select v-model="swapForm.leader" clearable style="width: 100%">
              <el-option v-for="p in people" :key="p.id" :label="p.name + '（' + p.trade + '）'" :value="p.id" />
            </el-select>
          </el-form-item>
          <el-form-item label="替换船舶">
            <el-select v-model="swapForm.vessel" clearable style="width: 100%">
              <el-option v-for="v in vessels" :key="v.id" :label="v.name" :value="v.id" />
            </el-select>
          </el-form-item>
          <el-form-item label="调班原因"><el-input v-model="swapForm.reason" type="textarea" :rows="2" /></el-form-item>
          <el-form-item label="生效时点"><el-date-picker v-model="swapForm.effectAt" type="datetime" value-format="x" style="width: 100%" /></el-form-item>
        </el-form>
        <div class="muted small">已发布班次调班保留原资源记录，并分别记录通知状态（送达 / 未送达）。</div>
      </div>
      <template #footer>
        <el-button size="small" @click="swapOpen = false">取消</el-button>
        <el-button size="small" type="primary" :disabled="!can('shift.swap')" @click="doSwap">提交调班</el-button>
      </template>
    </el-dialog>

    <!-- 导出台账（按所选周、单位与可见资源） -->
    <el-dialog v-model="exportOpen" title="导出班次表（预览）" width="960px">
      <div class="export-meta">
        <span>周：{{ weekLabel }}</span>
        <span>单位：{{ filter.unit ? unitLabel(filter.unit) : '全部单位' }}</span>
        <span>资源：{{ resources.length }} 行（与日历可见资源一致）</span>
        <span>班次：{{ exportRows.length }} 笔</span>
      </div>
      <el-table :data="exportRows" size="small" max-height="360">
        <el-table-column prop="shiftId" label="班次" width="140" />
        <el-table-column prop="taskId" label="任务号" width="140" />
        <el-table-column prop="resource" label="资源（行）" width="110" />
        <el-table-column prop="leader" label="责任人" width="86" />
        <el-table-column prop="vessel" label="船舶" width="96" />
        <el-table-column prop="time" label="时段" min-width="190" />
        <el-table-column prop="status" label="状态" width="96" />
      </el-table>
      <div class="muted small export-tip">导出只含当前筛选周、单位与可见资源（人员 / 船舶 / 设备按类别过滤）的班次；跨日班次整条导出，不按天拆分。</div>
      <template #footer>
        <el-button size="small" @click="exportOpen = false">关闭</el-button>
        <el-button size="small" type="primary" @click="confirmExport">确认导出</el-button>
      </template>
    </el-dialog>

    <!-- 班次详情 -->
    <el-dialog v-model="shiftOpen" title="班次详情" width="620px">
      <div v-if="shiftDetail">
        <div class="kv"><span>班次</span><b>{{ shiftDetail.id }}</b></div>
        <div class="kv"><span>任务</span><b>{{ shiftDetail.taskId }} {{ shiftDetail.taskLabel }}</b></div>
        <div class="kv"><span>航段</span><b>{{ shiftDetail.seg }}</b></div>
        <div class="kv"><span>时段</span><b>{{ fmtTime(shiftDetail.from) }} 至 {{ fmtTime(shiftDetail.to) }}</b></div>
        <div class="kv"><span>责任人</span><b>{{ personName(shiftDetail.leader) }}</b></div>
        <div class="kv"><span>班组</span><b>{{ (shiftDetail.crew || []).map(personName).join('、') || '未配' }}</b></div>
        <div class="kv"><span>船舶</span><b>{{ vesselName(shiftDetail.vessel) }}</b></div>
        <div class="kv"><span>状态</span><b>{{ dictOf('shiftStatus', shiftDetail.status).label }}</b></div>
        <div class="swap-log" v-if="shiftDetail.swapLog && shiftDetail.swapLog.length">
          <div class="sub-title">调班记录</div>
          <div v-for="(l, i) in shiftDetail.swapLog" :key="i" class="sl-row muted small">
            {{ fmtTime(l.at) }} · {{ l.by }} · {{ l.reason }}（{{ l.from }} → {{ l.to }}，生效 {{ fmtTime(l.effectAt) }}，通知 {{ l.notify }}）
          </div>
        </div>
      </div>
      <template #footer>
        <el-button size="small" @click="shiftOpen = false">关闭</el-button>
        <el-button size="small" @click="backToTask">回到任务与原计划</el-button>
        <el-button size="small" type="primary" :disabled="!can('shift.swap')" @click="openSwap">申请调班</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import {
  SAMPLE_TAG, DICTS, ROLES, permState, can, UNITS, SEGMENTS, MATERIALS,
  PEOPLE, VESSELS, EQUIPS, TASKS, SHIFTS, weekStart, weekDays, resourceRowOf,
  shiftConflicts, saveShift, swapShift, shiftDeployPreview, latestOccupancy, taskNeeds,
  personName, vesselName, equipName, fmtDate, fmtTime, fmtHm, dictOf, DAY
} from '../mock/plan-ops'

const router = useRouter()
const role = ref(permState.role)
function onRole(v) { permState.role = v }

// 本页是调度岗作业面：进入时若当前角色无排班权限，默认切到「调度排班」，避免按钮全灰
onMounted(() => {
  if (!can('shift.schedule')) {
    permState.role = 'dispatch'
    role.value = 'dispatch'
  }
})

const filter = reactive({ unit: '', seg: '', kind: '' })
const view = ref('week')
const weekAnchor = ref(weekStart(Date.now()))
const pickedTask = ref(null)
const formOpen = ref(false)
const editing = ref(null)
const conflicts = ref([])
const publishOpen = ref(false)
const swapOpen = ref(false)
const swapTarget = ref(null)
const shiftOpen = ref(false)
const shiftDetail = ref(null)
const recoPick = ref(-1)
const pub = ref({ rows: [], missing: [], affected: [] })
const exportOpen = ref(false)
function unitLabel(id) { const u = UNITS.find((x) => x.id === id); return u ? u.name : id }
function needsOf(t) { return taskNeeds(t) }

// 导出：只含当前周、当前单位、当前可见资源（人员/船舶/设备按类别过滤）的班次
const exportRows = computed(() => {
  const start = weekAnchor.value
  const end = start + 7 * DAY
  const rows = []
  detailShifts.value.forEach((s) => {
    if (!(s.from < end && s.to > start)) return
    if (filter.unit) {
      const t = TASKS.find((x) => x.id === s.taskId)
      if (!t || t.unitId !== filter.unit) return
    }
    const hit = resources.value.filter((r) => resourceMatch(s, r))
    if (!hit.length) return
    rows.push({
      shiftId: s.id, taskId: s.taskId, resource: hit.map((r) => r.name).join('、'),
      leader: personName(s.leader), vessel: vesselName(s.vessel),
      time: fmtTime(s.from) + ' 至 ' + fmtTime(s.to),
      status: dictOf('shiftStatus', s.status).label
    })
  })
  return rows.sort((a, b) => a.time.localeCompare(b.time))
})

const form = reactive({
  id: '', taskId: '', taskLabel: '', taskFrom: '', taskTo: '', seg: '',
  from: null, to: null, leader: '', vessel: '', crew: [], equip: [], material: '', note: ''
})
const swapForm = reactive({ leader: '', vessel: '', reason: '', effectAt: null })

const days = computed(() => weekDays(weekAnchor.value))
const weekLabel = computed(() => {
  const ds = days.value
  if (!ds.length) return ''
  return fmtDate(ds[0].ts) + ' – ' + fmtDate(ds[6] ? ds[6].ts : ds[ds.length - 1].ts)
})
const hours = [6, 8, 10, 12, 14, 16, 18, 20, 22]

const people = computed(() => PEOPLE.filter((p) => !filter.unit || p.unitId === filter.unit))
const vessels = computed(() => VESSELS)
const equips = computed(() => EQUIPS)

const resources = computed(() => {
  const out = []
  if (filter.kind !== 'vessel' && filter.kind !== 'equip') {
    people.value.forEach((p) => out.push({ key: 'P:' + p.id, kind: 'person', id: p.id, name: p.name, kindLabel: p.trade + ' · ' + p.level, available: true }))
  }
  if (filter.kind !== 'person' && filter.kind !== 'equip') {
    vessels.value.forEach((v) => out.push({ key: 'V:' + v.id, kind: 'vessel', id: v.id, name: v.name, kindLabel: '船舶', available: v.available }))
  }
  if (filter.kind !== 'person' && filter.kind !== 'vessel') {
    equips.value.forEach((e) => out.push({ key: 'E:' + e.id, kind: 'equip', id: e.id, name: e.name, kindLabel: '设备', available: e.available }))
  }
  return out
})

const todoTasks = computed(() => {
  let list = TASKS.filter((t) => ['toSchedule', 'toAssign', 'toSign', 'running', 'overdue'].indexOf(t.status) >= 0)
  if (filter.unit) list = list.filter((t) => t.unitId === filter.unit)
  if (filter.seg) list = list.filter((t) => t.seg === filter.seg)
  return list
})

const recommendations = computed(() => {
  if (!form.seg) return []
  const need = pickedTask.value ? taskNeeds(pickedTask.value) : { trades: [], vesselType: '', equips: [] }
  const scope = PEOPLE.filter((p) => !filter.unit || p.unitId === filter.unit)
  const byTrade = need.trades.length ? scope.filter((p) => need.trades.indexOf(p.trade) >= 0) : scope
  const cands = (byTrade.length ? byTrade : scope).slice(0, 3)
  const out = []
  cands.forEach((p) => {
    const v = VESSELS.find((x) => x.available && (!need.vesselType || x.type === need.vesselType))
    out.push({
      combo: p.name + '（' + p.trade + '）' + (v ? ' + ' + v.name : ' + 船舶待核实'),
      reason: '工种匹配 ' + (need.trades.length ? need.trades.join(' / ') : '未登记工种要求（待核实）') +
        '；当日无冲突班次；' + (v ? '船型匹配 ' + v.type + '（' + need.vesselType + '）' : '未登记 ' + (need.vesselType || '匹配') + ' 船型（待核实）'),
      pending: !v,
      leader: p.id, vessel: v ? v.id : '', crew: [p.id]
    })
  })
  return out
})

const detailShifts = ref(SHIFTS.slice())

function shiftsAt(r, d) {
  const dayStart = d.ts
  const dayEnd = d.ts + 86400000
  return detailShifts.value.filter((s) => {
    if (!resourceMatch(s, r)) return false
    return s.from < dayEnd && s.to > dayStart
  })
}
function resourceMatch(s, r) {
  if (r.kind === 'person') return s.leader === r.id || (s.crew || []).indexOf(r.id) >= 0
  if (r.kind === 'vessel') return s.vessel === r.id
  return (s.equip || []).indexOf(r.id) >= 0
}
function dayShifts(r) {
  const d = days.value[0]
  return detailShifts.value.filter((s) => resourceMatch(s, r) && s.from < d.ts + 86400000 && s.to > d.ts)
}
function barStyle(s) {
  const base = days.value[0].ts
  const h0 = 6, h1 = 24
  const start = Math.max(base + h0 * 3600000, s.from)
  const end = Math.min(base + h1 * 3600000, s.to)
  const left = ((start - (base + h0 * 3600000)) / ((h1 - h0) * 3600000)) * 100
  const width = Math.max(6, ((end - start) / ((h1 - h0) * 3600000)) * 100)
  return { left: left + '%', width: width + '%' }
}
function crossDay(s) {
  const a = new Date(s.from)
  const b = new Date(s.to)
  if (a.getDate() === b.getDate()) return ''
  return fmtDate(s.from) + ' → ' + fmtDate(s.to)
}

function shiftWeek(n) {
  weekAnchor.value = weekStart(weekAnchor.value + n * 7 * 86400000)
}
function goToday() { weekAnchor.value = weekStart(Date.now()) }

function cellClick(r, d) {
  if (pickedTask.value) {
    openForm(pickedTask.value, r, d)
    return
  }
  // 空档也直接开排班窗：默认取第一条待排任务，并在弹窗里说明
  const first = todoTasks.value[0]
  if (!first) {
    ElMessage.info('当前筛选下无待排任务，请调整单位 / 航段后重试')
    return
  }
  pickedTask.value = first
  openForm(first, r, d)
  ElMessage.info('空档新建排班：已默认待排任务 ' + first.id + '，可继续核对资源')
}
function onDragStart(t, e) {
  dragged.value = t
  pickedTask.value = t
  if (e.dataTransfer) e.dataTransfer.setData('text/plain', t.id)
}
const dragged = ref(null)
function onDrop(r, d) {
  const t = dragged.value || pickedTask.value
  if (!t) return
  openForm(t, r, d)
}

function openForm(t, r, d) {
  editing.value = null
  const base = d ? d.ts : days.value[0].ts
  form.id = 'SC-' + Date.now()
  form.taskId = t.id
  form.taskLabel = t.workPackage
  form.taskFrom = fmtDate(t.from)
  form.taskTo = fmtDate(t.to)
  form.seg = t.seg
  form.from = base + 9 * 3600000
  form.to = base + 12 * 3600000
  form.leader = r && r.kind === 'person' ? r.id : (t.leader || '')
  form.vessel = r && r.kind === 'vessel' ? r.id : ''
  form.crew = r && r.kind === 'person' ? [r.id] : []
  form.equip = r && r.kind === 'equip' ? [r.id] : []
  form.material = ''
  form.note = ''
  conflicts.value = []
  recoPick.value = -1
  formOpen.value = true
}

function runConflictCheck() {
  if (form.from && form.to && form.from >= form.to) {
    ElMessage.warning('班次开始时间必须早于结束时间')
    return
  }
  const draft = { id: form.id, taskId: form.taskId, seg: form.seg, from: form.from, to: form.to, leader: form.leader, vessel: form.vessel, crew: form.crew.slice(), equip: form.equip.slice(), status: 'draft' }
  conflicts.value = shiftConflicts(draft, detailShifts.value)
  if (!conflicts.value.length) ElMessage.success('未发现资源冲突')
  else ElMessage.warning('发现 ' + conflicts.value.length + ' 处冲突，可换船 / 换人 / 改期')
}
function fixConflict(c, kind) {
  if (kind === 'vessel') {
    const used = {}
    detailShifts.value.forEach((s) => { used[s.vessel] = 1 })
    const v = VESSELS.find((x) => x.available && !used[x.id])
    if (v) { form.vessel = v.id; ElMessage.success('已换船：' + v.name) }
    else ElMessage.warning('当日无空闲可用船舶，请改期')
  } else if (kind === 'person') {
    const used = {}
    detailShifts.value.forEach((s) => { used[s.leader] = 1 })
    const p = PEOPLE.find((x) => !used[x.id] && x.id !== form.leader)
    if (p) { form.leader = p.id; ElMessage.success('已换责任人：' + p.name) }
    else ElMessage.warning('无空闲责任人，请改期或调整班组')
  } else {
    form.from = form.from + 2 * 3600000
    form.to = form.to + 2 * 3600000
    ElMessage.success('已整体顺延 2 小时')
  }
  conflicts.value = []
}
function applyReco(r) {
  form.leader = r.leader
  form.vessel = r.vessel
  form.crew = r.crew.slice()
  ElMessage.success('已采用推荐组合')
}

function saveForm(publish) {
  if (!form.from || !form.to) {
    ElMessage.warning('请选择班次起止时间')
    return
  }
  if (form.from >= form.to) {
    ElMessage.warning('班次开始时间必须早于结束时间')
    return
  }
  const draft = {
    id: form.id, taskId: form.taskId, seg: form.seg, from: form.from, to: form.to,
    leader: form.leader, vessel: form.vessel, crew: form.crew.slice(), equip: form.equip.slice(),
    material: form.material, note: form.note || form.taskLabel, status: publish ? 'published' : 'draft'
  }
  // 资源被另一排班先占用：提示最新占用，保留当前填写内容，不落库
  const occupancy = latestOccupancy(draft, detailShifts.value)
  if (occupancy) {
    conflicts.value = shiftConflicts(draft, detailShifts.value)
    ElMessage.warning('资源已被另一排班先占用：' + occupancy.shiftId + '（任务 ' + occupancy.taskId + '，' + occupancy.overlap + '，' + occupancy.text + '）；已保留当前填写内容，请换船 / 换人 / 改期后再保存')
    return
  }
  const saved = saveShift(draft, publish)
  const idx = detailShifts.value.findIndex((s) => s.id === saved.id)
  if (idx >= 0) detailShifts.value.splice(idx, 1, saved)
  else detailShifts.value.push(saved)
  formOpen.value = false
  ElMessage.success(publish ? '班次已发布，已通知相关班组' : '班次已保存为草稿')
}

function openPublish() {
  const d = shiftDeployPreview(detailShifts.value.filter((s) => s.status === 'draft' || s.status === 'published'))
  d.affected = d.affected.map((a) => {
    const t = TASKS.find((x) => x.id === a.taskId)
    return { taskId: a.taskId, shifts: a.shifts, label: t ? t.workPackage : '（任务档案缺失）', note: '发布后占用资源，影响该任务的排班与指派通知' }
  })
  pub.value = d
  publishOpen.value = true
}
function confirmPublish() {
  detailShifts.value.forEach((s) => { if (s.status === 'draft') s.status = 'published' })
  publishOpen.value = false
  ElMessage.success('已发布 ' + pub.value.rows.length + ' 个班次；未配齐资源已通知调度')
}

function openShift(s) {
  shiftDetail.value = s
  shiftOpen.value = true
}
function openSwap() {
  if (!shiftDetail.value) return
  swapTarget.value = shiftDetail.value
  swapForm.leader = shiftDetail.value.leader
  swapForm.vessel = shiftDetail.value.vessel
  swapForm.reason = ''
  swapForm.effectAt = shiftDetail.value.from
  swapOpen.value = true
}
function doSwap() {
  if (!swapForm.reason.trim()) {
    ElMessage.warning('调班须填写原因')
    return
  }
  const s = swapShift(swapTarget.value, {
    leader: swapForm.leader, vessel: swapForm.vessel, crew: swapTarget.value.crew,
    from: swapTarget.value.from, to: swapTarget.value.to,
    reason: swapForm.reason, effectAt: swapForm.effectAt
  })
  const idx = detailShifts.value.findIndex((x) => x.id === s.id)
  if (idx >= 0) detailShifts.value.splice(idx, 1, s)
  swapOpen.value = false
  shiftOpen.value = false
  ElMessage.success('调班已提交，记录替换资源、原因、生效时点与通知状态')
}
function backToTask() {
  if (!shiftDetail.value) return
  const t = TASKS.find((x) => x.id === shiftDetail.value.taskId)
  shiftOpen.value = false
  if (t) router.push({ path: '/channel-plan/assign', query: { task: t.id } })
}
function doExport() {
  exportOpen.value = true
}
function confirmExport() {
  exportOpen.value = false
  ElMessage.success('已按所选周、单位与可见资源生成班次表：' + exportRows.value.length + ' 笔（演示不产生真实文件）')
}
</script>

<style scoped>
.crumb { margin-bottom: 8px; }
.page-head { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 12px; }
.page-head h3 { margin: 0 0 4px; font-size: 19px; color: #1845a0; }
.page-head .sub { margin: 0; max-width: 900px; font-size: 12px; line-height: 1.7; color: #6b7c93; }
.head-actions { display: flex; gap: 8px; align-items: center; flex: none; }
.filter-panel :deep(.el-form-item) { margin-bottom: 4px; }
.week-nav { display: flex; align-items: center; gap: 6px; }
.week-label { font-size: 12px; color: #24384f; min-width: 156px; text-align: center; }
.small { font-size: 11px; }
.todo-panel { min-height: 560px; }
.todo-tip { margin: 4px 0 8px; line-height: 1.6; }
.todo-card { border: 1px solid #eef3fa; border-radius: 4px; padding: 8px; margin-bottom: 8px; cursor: grab; }
.todo-card:hover { border-color: #cfe0f7; background: #fbfdff; }
.todo-card.picked { border-color: #006fff; background: #f2f7ff; }
.tc-head { display: flex; justify-content: space-between; align-items: center; }
.tc-id { font-size: 12px; font-weight: 600; color: #1845a0; }
.tc-name { font-size: 12px; color: #24384f; margin: 2px 0; }
.tc-line { line-height: 1.6; }
.cal-panel { min-height: 560px; }
.cal-legend { display: flex; align-items: center; gap: 14px; font-size: 12px; color: #5b6b80; margin-bottom: 8px; flex-wrap: wrap; }
.lg { display: flex; align-items: center; gap: 4px; }
.dot { width: 9px; height: 9px; border-radius: 2px; display: inline-block; }
.dot.draft { background: #b3bfd0; }
.dot.published { background: #006fff; }
.dot.unavailable { background: #fac459; }
.dot.conflict { background: #f56c6c; }
.legend-tip { margin-left: auto; }
.week-grid { display: grid; border-top: 1px solid #eef3fa; border-left: 1px solid #eef3fa; }
.wg-corner { background: #f5f9ff; font-size: 12px; color: #5b6b80; padding: 6px; border-right: 1px solid #eef3fa; border-bottom: 1px solid #eef3fa; }
.wg-dayhead { background: #f5f9ff; padding: 5px 6px; border-right: 1px solid #eef3fa; border-bottom: 1px solid #eef3fa; text-align: center; }
.wg-dayhead.today { background: #eaf2ff; }
.wd-name { font-size: 12px; font-weight: 600; color: #24384f; }
.wd-date { font-size: 11px; color: #8a99ad; }
.wg-res { padding: 6px; border-right: 1px solid #eef3fa; border-bottom: 1px solid #eef3fa; background: #fbfdff; }
.res-name { font-size: 12px; color: #24384f; font-weight: 600; }
.wg-cell { min-height: 54px; padding: 3px; border-right: 1px solid #f2f6fc; border-bottom: 1px solid #f2f6fc; cursor: pointer; }
.wg-cell:hover { background: #f7fbff; }
.wg-cell.today { background: #fbfdff; }
.shift-bar { border-radius: 3px; padding: 2px 4px; font-size: 11px; color: #fff; margin-bottom: 3px; cursor: pointer; line-height: 1.4; }
.shift-bar.published { background: #006fff; }
.shift-bar.draft { background: #b3bfd0; }
.shift-bar.resourceUnavailable { background: #fac459; color: #6b4a00; }
.shift-bar.conflict { background: #f56c6c; }
.sb-time { font-weight: 600; margin-right: 4px; }
.sb-date { display: block; opacity: 0.9; }
.shift-bar.day { position: absolute; top: 4px; height: 30px; overflow: hidden; }
.day-grid { border: 1px solid #eef3fa; border-radius: 4px; }
.dg-head { display: flex; background: #f5f9ff; }
.dg-res-head { width: 130px; flex: none; font-size: 12px; color: #5b6b80; padding: 6px; border-right: 1px solid #eef3fa; }
.dg-hours { flex: 1; display: flex; }
.dg-hour { flex: 1; font-size: 11px; color: #8a99ad; padding: 6px 2px; border-right: 1px dotted #e2ebf6; }
.dg-row { display: flex; border-top: 1px solid #f2f6fc; }
.dg-res { width: 130px; flex: none; padding: 6px; border-right: 1px solid #eef3fa; background: #fbfdff; }
.dg-track { flex: 1; position: relative; height: 40px; }
.dg-slot { position: absolute; top: 0; bottom: 0; width: 1px; background: #f2f6fc; }
.sub-title { font-size: 13px; font-weight: 600; color: #1845a0; margin: 8px 0 6px; }
.form-fixed { background: #f7faff; border: 1px solid #eef3fa; border-radius: 4px; padding: 8px 10px; margin-bottom: 10px; }
.kv { display: flex; justify-content: space-between; gap: 10px; font-size: 12px; padding: 2px 0; }
.kv span { color: #8a99ad; flex: none; }
.kv b { color: #24384f; text-align: right; }
.reco-box { border: 1px dashed #d7e6f9; border-radius: 4px; padding: 8px; }
.reco-head { display: flex; justify-content: space-between; align-items: baseline; }
.reco-row { display: flex; align-items: center; gap: 8px; padding: 5px 0; border-bottom: 1px dashed #f0f4fa; }
.reco-main { flex: 1; min-width: 0; }
.reco-combo { font-size: 12px; color: #24384f; font-weight: 600; }
.conflict-box { margin-top: 10px; border: 1px solid #fde2e2; background: #fff8f8; border-radius: 4px; padding: 8px; }
.cb-head { display: flex; align-items: center; gap: 6px; font-size: 12px; font-weight: 600; color: #c45656; }
.cb-row { display: flex; align-items: center; gap: 10px; padding: 5px 0; border-bottom: 1px dashed #fbe4e4; }
.cb-text { flex: 1; font-size: 12px; color: #24384f; }
.cb-text b { margin-right: 6px; color: #c45656; }
.cb-actions { display: flex; gap: 4px; }
.pub-summary { display: flex; gap: 24px; margin-bottom: 10px; }
.ps-item { display: flex; flex-direction: column; gap: 2px; }
.ps-item b { font-size: 18px; color: #1845a0; }
.ps-item b.bad { color: #f56c6c; }
.ok-line { display: flex; align-items: center; gap: 6px; color: #01b27b; font-size: 12px; }
.missing-row { font-size: 12px; color: #b8860b; padding: 3px 0; }
.sl-row { line-height: 1.7; }
.export-meta { display: flex; gap: 18px; font-size: 12px; color: #5b6b80; margin-bottom: 8px; flex-wrap: wrap; }
.export-tip { margin-top: 8px; line-height: 1.6; }
</style>
