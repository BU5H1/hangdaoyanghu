<template>
  <div class="page-wrap plan-summary">
    <el-breadcrumb separator="›" class="crumb">
      <el-breadcrumb-item>航道养护尺度动态管理</el-breadcrumb-item>
      <el-breadcrumb-item>航道养护计划尺度管理</el-breadcrumb-item>
      <el-breadcrumb-item>计划汇总与冲突</el-breadcrumb-item>
    </el-breadcrumb>

    <div class="page-head">
      <div>
        <h3>计划汇总与冲突</h3>
        <p class="sub">
          汇总前先记录来源版本与纳入范围：单位—航段—专业逐级展开，数量只在量纲一致时加总，上下级量分列并按唯一明细去重；
          冲突按任务、资源、时间、区域分组，可解释冲突须记录理由与批准权限，重检保留前后对比与关闭原因。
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
      <div class="filter-grid">
        <div class="unit-tree">
          <div class="toolbar-title">单位树</div>
          <el-tree
            :data="unitTree"
            node-key="key"
            :props="{ label: 'label', children: 'children' }"
            :expand-on-click-node="false"
            default-expand-all
            highlight-current
            @node-click="onUnitNode"
          />
        </div>
        <div class="filter-main">
          <el-form inline size="small" @submit.prevent>
            <el-form-item label="周期">
              <el-select v-model="filter.cycle" clearable placeholder="全部周期" style="width: 118px">
                <el-option v-for="d in DICTS.cycle" :key="d.value" :label="d.label" :value="d.value" />
              </el-select>
            </el-form-item>
            <el-form-item label="计划类型">
              <el-select v-model="filter.type" clearable placeholder="全部类型" style="width: 118px">
                <el-option label="常规计划" value="normal" />
                <el-option label="专项计划" value="special" />
              </el-select>
            </el-form-item>
            <el-form-item label="状态">
              <el-select v-model="filter.status" clearable placeholder="全部状态" style="width: 118px">
                <el-option v-for="d in DICTS.planStatus" :key="d.value" :label="d.label" :value="d.value" />
              </el-select>
            </el-form-item>
            <el-form-item label="批次">
              <span class="muted small">{{ batch.id }} {{ batch.at ? '· ' + fmtTime(batch.at) : '· 未保存' }}</span>
            </el-form-item>
          </el-form>
          <div class="op-row">
            <el-button size="small" :disabled="!can('summary.run')" @click="doTrial">试汇总</el-button>
            <el-button size="small" :disabled="!can('conflict.check')" @click="checkConflicts"><el-icon><Search /></el-icon>检查冲突</el-button>
            <el-button size="small" type="primary" :disabled="!can('summary.run')" @click="saveBatch">保存批次</el-button>
            <el-button size="small" :disabled="!can('summary.run')" @click="drillAll">汇总明细</el-button>
            <span class="spacer"></span>
            <span class="muted small warn" v-if="condDirty">查询条件已变更，请重新「试汇总」后再保存批次</span>
            <span class="muted small" v-else-if="batchTouched">来源版本已变化，旧批次标记「数据已变化」，需重新汇总</span>
          </div>
          <el-row :gutter="10" class="kpi-row">
            <el-col :span="6"><div class="kpi"><span class="muted small">纳入来源</span><b>{{ includedSources.length }} / {{ sources.length }}</b></div></el-col>
            <el-col :span="6"><div class="kpi"><span class="muted small">汇总行</span><b>{{ rows.length }}</b></div></el-col>
            <el-col :span="6"><div class="kpi"><span class="muted small">未分解量（按量纲分列）</span><b>{{ remainText }}</b></div></el-col>
            <el-col :span="6"><div class="kpi"><span class="muted small">冲突（阻断 / 提示）</span><b :class="{ bad: blockCount }">{{ blockCount }} / {{ noticeCount }}</b></div></el-col>
          </el-row>
        </div>
      </div>
    </div>

    <el-row :gutter="12">
      <el-col :span="9">
        <div class="panel">
          <div class="panel-head">
            <div class="toolbar-title">来源清单</div>
            <span class="muted small">勾选即纳入本次汇总范围</span>
          </div>
          <el-table :data="sources" size="small">
            <el-table-column label="来源" min-width="150">
              <template #default="{ row }">
                <div class="src-code">{{ row.id }}</div>
                <div class="muted small">{{ row.code || row.planCode }} {{ row.version }}</div>
              </template>
            </el-table-column>
            <el-table-column label="上报时间" width="140">
              <template #default="{ row }">{{ fmtTime(row.submittedAt) }}</template>
            </el-table-column>
            <el-table-column label="纳入" width="66">
              <template #default="{ row }"><el-checkbox v-model="row.included" size="small" @change="onSourceChange" /></template>
            </el-table-column>
            <el-table-column label="状态" width="104">
              <template #default="{ row }">
                <el-tag v-if="row.changed" size="small" type="warning" effect="plain">数据已变化</el-tag>
                <span v-else class="muted small">—</span>
              </template>
            </el-table-column>
          </el-table>
          <div class="muted small src-tip">每条来源记录版本、上报时间与纳入结果；来源版本修改后旧批次不自动更新。</div>
        </div>
      </el-col>

      <el-col :span="15">
        <div class="panel">
          <div class="panel-head">
            <div class="toolbar-title">汇总表（单位 → 航段 → 专业）</div>
            <span class="muted small">点数值可钻取到来源明细；不同单位分列，量纲一致才合计</span>
          </div>
          <el-table :data="summaryTree" size="small" row-key="key" default-expand-all :tree-props="{ children: 'children' }">
            <el-table-column prop="label" label="单位 / 航段 / 专业" min-width="230" />
            <el-table-column label="计划量" width="106">
              <template #default="{ row }">
                <el-button link type="primary" size="small" @click="drill(row)">{{ num(row.plan, 2) }}</el-button>
              </template>
            </el-table-column>
            <el-table-column label="分解量" width="100">
              <template #default="{ row }"><el-button link type="primary" size="small" @click="drill(row, 'allocated')">{{ num(row.allocated, 2) }}</el-button></template>
            </el-table-column>
            <el-table-column label="未分解量" width="100">
              <template #default="{ row }"><b v-if="row.mixed" class="muted">—</b><el-button v-else link type="primary" size="small" :class="{ zero: row.remain <= 0, over: row.remain < 0 }" @click="drill(row, 'remain')">{{ num(row.remain, 2) }}</el-button></template>
            </el-table-column>
            <el-table-column label="单位" width="66">
              <template #default="{ row }">{{ row.unit || '—' }}</template>
            </el-table-column>
            <el-table-column label="来源数" width="76">
              <template #default="{ row }">{{ row.sourceCount || 0 }}</template>
            </el-table-column>
          </el-table>
          <div class="muted small sum-tip">
            量纲不一致（km² / 万方 / 次）不跨专业加总；上下级量分列展示，合计数按唯一明细去重；尺度目标按航段时段展示范围与差异。
          </div>
        </div>
      </el-col>
    </el-row>

    <div class="panel">
      <div class="panel-head">
        <div class="toolbar-title">冲突清单</div>
        <div class="head-tags">
          <el-radio-group v-model="group" size="small">
            <el-radio-button value="">全部（{{ conflicts.length }}）</el-radio-button>
            <el-radio-button v-for="g in groups" :key="g" :value="g">{{ g }}</el-radio-button>
          </el-radio-group>
        </div>
      </div>
      <el-table :data="groupConflicts" size="small" row-key="id" highlight-current-row :current-row-key="activeC && activeC.id" @row-click="pickConflict">
        <el-table-column label="严重程度" width="86">
          <template #default="{ row }">
            <el-tag size="small" :type="row.level === 'block' ? 'danger' : 'warning'" effect="plain">{{ row.level === 'block' ? '阻断' : '提示' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="title" label="冲突" min-width="210" show-overflow-tooltip />
        <el-table-column label="涉及计划 / 任务" min-width="160">
          <template #default="{ row }"><span class="cell-ellipsis">{{ (row.plans || []).join('、') || '—' }}</span><span class="muted small cell-ellipsis"> {{ (row.tasks || []).join('、') }}</span></template>
        </el-table-column>
        <el-table-column prop="resource" label="资源" width="118" show-overflow-tooltip />
        <el-table-column prop="overlap" label="重叠时段 / 里程" width="168" show-overflow-tooltip />
        <el-table-column label="规则版本" width="96">
          <template #default="{ row }"><el-tooltip :content="row.rule" placement="top"><span class="rule-code">{{ shortRule(row.rule) }}</span></el-tooltip></template>
        </el-table-column>
        <el-table-column prop="handler" label="处理人" width="82" show-overflow-tooltip />
        <el-table-column label="处置状态" width="84">
          <template #default="{ row }">
            <el-tag size="small" :type="row.resolution ? 'success' : 'info'" effect="plain">{{ row.resolution ? '已处理' : '待处理' }}</el-tag>
          </template>
        </el-table-column>
      </el-table>
      <div class="muted small src-tip">示例数据：冲突条目与「同一测量船 10:00–11:00 被两条任务占用」样例均为演示数据，规则与处置动作按设计说明构造。</div>
    </div>

    <div v-if="activeC" class="panel locate-panel">
      <div class="panel-head">
        <div class="toolbar-title">冲突定位 · {{ activeC.id }} {{ activeC.title }}</div>
        <div class="head-tags">
          <el-tag size="small" :type="activeC.level === 'block' ? 'danger' : 'warning'" effect="plain">{{ activeC.level === 'block' ? '阻断' : '提示' }}</el-tag>
          <el-tag size="small" effect="plain">{{ activeC.rule }}</el-tag>
          <el-tag size="small" type="info" effect="plain">演示数据</el-tag>
          <el-tag v-if="activeC.resolution" size="small" type="success" effect="plain">已处理</el-tag>
        </div>
      </div>

      <el-row :gutter="14">
        <el-col :span="14">
          <template v-if="activeC.timeline">
            <div class="sub-title">{{ multiDay ? '时间冲突双轨对齐（跨天，按日期展开）' : '时间冲突双轨对齐（重叠时段高亮）' }}</div>
            <div class="time-axis">
              <div class="ta-scale">
                <span v-for="t in axis.ticks" :key="'sh' + t.v" class="ta-tick" :style="{ left: t.pct + '%' }">{{ t.label }}</span>
              </div>
              <div class="ta-row">
                <span class="ta-label">{{ activeC.timeline.a.label }}</span>
                <div class="ta-track">
                  <div class="ta-bar a" :style="bar({ from: activeC.timeline.a.from, to: activeC.timeline.a.to })">
                    {{ spanLabel(activeC.timeline.a) }}
                  </div>
                </div>
              </div>
              <div class="ta-row">
                <span class="ta-label">{{ activeC.timeline.b.label }}</span>
                <div class="ta-track">
                  <div class="ta-bar b" :style="bar({ from: activeC.timeline.b.from, to: activeC.timeline.b.to })">
                    {{ spanLabel(activeC.timeline.b) }}
                  </div>
                </div>
              </div>
              <div class="ta-overtrack">
                <div class="ta-overlap" :style="overlapStyle">
                  <span>重叠 {{ overlapText }} · {{ activeC.overlap }}</span>
                </div>
              </div>
            </div>
          </template>
          <template v-else-if="activeC.areas">
            <div class="sub-title">区域冲突地图叠加</div>
            <SurveyMap :areas="areaLayers" height="300px" :zoom="11" />
            <div class="area-legend">
              <span v-for="a in activeC.areas" :key="a.name" class="al-item">
                <i class="al-dot" :style="{ background: a.color }"></i>{{ a.name }}
              </span>
              <span class="muted small">红/黄两色分别为两条任务登记的作业范围，重叠处加深</span>
            </div>
            <div class="muted small map-note">两个作业范围重叠 {{ activeC.overlap }}；地图仅示意范围，不表示实际测量精度。</div>
          </template>
          <template v-else>
            <div class="sub-title">冲突说明</div>
            <div class="kv"><span>冲突类型</span><b>{{ activeC.group }}</b></div>
            <div class="kv"><span>涉及对象</span><b>{{ (activeC.plans || []).join('、') }} {{ (activeC.tasks || []).join('、') }}</b></div>
            <div class="kv"><span>重叠</span><b>{{ activeC.overlap }}</b></div>
          </template>
        </el-col>

        <el-col :span="10">
          <div class="sub-title">规则依据与建议动作</div>
          <div class="rule-box">
            <div class="rule-line"><b>{{ activeC.rule }}</b> · {{ activeC.title }}</div>
            <div class="muted small">可解释冲突须记录理由与批准权限；阻断级须按确认规则处理后方可继续汇总。</div>
          </div>
          <div class="sugg-row">
            <span class="muted small">建议动作</span>
            <b>{{ activeC.suggestion }}</b>
          </div>
          <div class="act-row">
            <el-button size="small" @click="backToPlan">返回原计划调整</el-button>
            <el-button size="small" type="primary" :disabled="!can('conflict.handle')" @click="openResolve">处理冲突</el-button>
          </div>
          <div v-if="activeC.resolution" class="resolved-box">
            <div class="kv"><span>处置动作</span><b>{{ activeC.resolution.action }}</b></div>
            <div class="kv"><span>理由</span><b>{{ activeC.resolution.reason }}</b></div>
            <div class="kv"><span>批准人 / 权限</span><b>{{ activeC.resolution.approver }} · {{ activeC.resolution.permission }}</b></div>
            <div class="kv"><span>结果</span><b>{{ activeC.resolution.result }}</b></div>
          </div>
        </el-col>
      </el-row>
    </div>

    <div class="panel">
      <div class="panel-head">
        <div class="toolbar-title">重检前后对比</div>
        <div class="head-tags">
          <span class="muted small">重检保留关闭原因与前后差异，不覆盖旧批次</span>
          <el-button size="small" :disabled="!can('conflict.check')" @click="recheck">重新检查</el-button>
        </div>
      </div>
      <el-table :data="recheckRows" size="small">
        <el-table-column prop="at" label="检查时间" width="160" />
        <el-table-column prop="scope" label="范围" min-width="180" />
        <el-table-column label="阻断" width="82"><template #default="{ row }">{{ row.block }}</template></el-table-column>
        <el-table-column label="提示" width="82"><template #default="{ row }">{{ row.notice }}</template></el-table-column>
        <el-table-column prop="closed" label="关闭原因" min-width="200" />
        <el-table-column prop="diff" label="与上次对比" min-width="160" />
      </el-table>
    </div>

    <el-dialog v-model="resolveOpen" title="处理冲突" width="560px">
      <el-form :model="resolveForm" label-width="104px" size="small">
        <el-form-item label="处置动作">
          <el-select v-model="resolveForm.action" style="width: 100%">
            <el-option label="错峰（调整时段）" value="错峰" />
            <el-option label="替换资源" value="替换资源" />
            <el-option label="合并重复任务" value="合并重复任务" />
            <el-option label="确认保留（记录理由）" value="确认保留" />
          </el-select>
        </el-form-item>
        <el-form-item label="理由"><el-input v-model="resolveForm.reason" type="textarea" :rows="3" placeholder="可解释冲突必须记录理由" /></el-form-item>
        <el-form-item label="批准人"><el-input v-model="resolveForm.approver" /></el-form-item>
        <el-form-item label="批准权限">
          <el-select v-model="resolveForm.permission" style="width: 100%">
            <el-option label="计划管理人员" value="计划管理人员" />
            <el-option label="港航管理局 · 航道业务技术" value="航道业务技术" />
            <el-option label="单位负责人" value="单位负责人" />
          </el-select>
        </el-form-item>
        <el-form-item v-if="activeC && activeC.level === 'block'" label="确认规则">
          <el-checkbox v-model="resolveForm.ruleConfirmed" style="margin-right: 12px">已确认按该规则处置</el-checkbox>
          <div class="muted small">阻断级冲突须局级批准权限（航道业务技术）方可关闭，未确认不能保存批次。</div>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button size="small" @click="resolveOpen = false">取消</el-button>
        <el-button size="small" type="primary" @click="doResolve">确认处理</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="drillOpen" :title="drillAllMode ? '本次汇总明细（全部行）' : '来源明细钻取'" width="680px">
      <template v-if="!drillAllMode">
        <div class="kv"><span>汇总行</span><b>{{ drillRow && drillRow.label }}</b></div>
        <div class="kv"><span>行值</span><b>计划 {{ num(drillRow && drillRow.plan, 2) }} · 分解 {{ num(drillRow && drillRow.allocated, 2) }} · 未分解 {{ num(drillRow && drillRow.remain, 2) }} {{ (drillRow && drillRow.unit) || '' }}</b></div>
      </template>
      <template v-else>
        <div class="kv"><span>纳入来源</span><b>{{ includedSources.length }} / {{ sources.length }} · 汇总行 {{ rows.length }}</b></div>
      </template>
      <el-table :data="drillList" size="small">
        <el-table-column v-if="drillAllMode" prop="rowLabel" label="汇总行" min-width="150" />
        <el-table-column prop="code" label="来源" width="170" />
        <el-table-column prop="version" label="版本" width="80" />
        <el-table-column v-if="drillAllMode" prop="unit" label="单位" width="72" />
        <el-table-column label="计划量" width="110"><template #default="{ row }">{{ num(row.qty, 2) }}</template></el-table-column>
        <el-table-column label="纳入" width="80"><template #default="{ row }">{{ row.included ? '是' : '否' }}</template></el-table-column>
      </el-table>
      <div class="muted small" style="margin-top: 8px">合计按唯一明细去重，不重复计入上下级计划中的同一明细。</div>
      <template #footer><el-button size="small" @click="drillOpen = false">关闭</el-button></template>
    </el-dialog>
  </div>
</template>

<script setup>
import { computed, reactive, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import SurveyMap from '../components/SurveyMap.vue'
import {
  SAMPLE_TAG, DICTS, ROLES, permState, can, UNITS, UNIT_TREE, unitName,
  SOURCES, summaryRows, summaryTreeOf, CONFLICTS, conflictsOf, resolveConflict, planByCode,
  dictOf, fmtDate, fmtTime, fmtHm, num
} from '../mock/plan-ops'

const router = useRouter()
const role = ref(permState.role)
function onRole(v) { permState.role = v }

const filter = reactive({ cycle: '', type: '', status: '' })
const condDirty = ref(false)
const group = ref('')
const unitFilter = ref(null)
const sources = ref(SOURCES.map((s) => reactive({ ...s })))
const conflicts = ref(CONFLICTS.map((c) => reactive({ ...c })))
const activeC = ref(null)
const resolveOpen = ref(false)
const drillOpen = ref(false)
const drillRow = ref(null)
const resolveForm = reactive({ action: '错峰', reason: '', approver: '当前用户', permission: '计划管理人员', ruleConfirmed: false })
const batch = reactive({ id: 'BT-2026-1130', at: Date.now() - 3600000 })
const batchTouched = ref(false)
const recheckRows = ref([
  { at: fmtTime(Date.now() - 7200000), scope: '全部纳入来源（5 条）', block: 2, notice: 3, closed: '—', diff: '首次检查' },
  { at: fmtTime(Date.now() - 3600000), scope: '排除数据已变化的 PL-016 后', block: 1, notice: 3, closed: 'PL-016 版本变化，暂不纳入', diff: '阻断 −1（来源版本变化）' }
])

const includedSources = computed(() => sources.value.filter((s) => s.included))
function unitIds(id) {
  const out = [id]
  const queue = [id]
  while (queue.length) {
    const cur = queue.shift()
    UNITS.filter((u) => u.parent === cur).forEach((u) => { out.push(u.id); queue.push(u.id) })
  }
  return out
}
function rowPlanCodes(r) { return (r.sources || []).map((s) => String(s).split(' ')[0]) }
function rowPlan(r) { return rowPlanCodes(r).map((code) => planByCode(code)).filter(Boolean) }
function rowMatchFilter(r) {
  if (!filter.cycle && !filter.type && !filter.status) return true
  return rowPlan(r).some((p) => {
    if (filter.cycle && p.cycle !== filter.cycle) return false
    if (filter.type === 'special' && p.cycle !== 'special') return false
    if (filter.type === 'normal' && p.cycle === 'special') return false
    if (filter.status && p.status !== filter.status) return false
    return true
  })
}
const incSet = computed(() => new Set(includedSources.value.map((s) => s.code || s.planCode)))
const rows = computed(() => {
  let list = summaryRows().filter((r) => rowPlanCodes(r).every((c) => incSet.value.has(c)))
  if (unitFilter.value) {
    const ids = unitIds(unitFilter.value)
    list = list.filter((r) => ids.indexOf(r.unitId) >= 0)
  }
  if (filter.cycle || filter.type || filter.status) list = list.filter((r) => rowMatchFilter(r))
  return list
})
watch([() => filter.cycle, () => filter.type, () => filter.status, () => unitFilter.value], () => { condDirty.value = true })
function detailOfRow(r) { return r.detail || [] }
const summaryTree = computed(() => summaryTreeOf(rows.value).map((g) => ({
  key: 'U:' + g.unitId, label: g.unitName + ' 汇总' + (g.mixed ? '（多量纲，不合计）' : ''), plan: g.plan, allocated: g.allocated, remain: g.remain, unit: g.unit || '—', sourceCount: 0, mixed: !!g.mixed,
  detail: (g.children || []).reduce((a, r) => a.concat(detailOfRow(r)), []),
  seg: g.unitName, professionLabel: '单位汇总', profession: '',
  children: (g.children || []).map((c, i) => ({
    key: 'U:' + g.unitId + ':' + i, label: c.seg + ' · ' + (c.professionLabel || c.profession), plan: c.plan,
    allocated: c.allocated, remain: c.remain, unit: c.unit, sourceCount: c.sourceCount || 0,
    detail: detailOfRow(c), seg: c.seg, professionLabel: c.professionLabel, profession: c.profession,
    children: (c.children || []).map((x, j) => ({
      key: 'U:' + g.unitId + ':' + i + ':' + j, label: (x.label || x.profession || '明细') + '（' + (x.sources ? x.sources.length : 0) + ' 个来源）',
      plan: x.plan, allocated: x.allocated || 0, remain: x.remain || 0, unit: x.unit || c.unit, sourceCount: x.sources ? x.sources.length : 0,
      detail: detailOfRow(x), seg: x.seg, professionLabel: x.professionLabel, profession: x.profession
    }))
  }))
})))
// 量纲不同不相加：按单位分别合计后再分列展示
const remainText = computed(() => {
  const by = {}
  rows.value.forEach((r) => { by[r.unit] = +((by[r.unit] || 0) + (r.remain || 0)).toFixed(2) })
  return Object.keys(by).map((u) => num(by[u], 2) + ' ' + u).join(' / ')
})
const blockCount = computed(() => conflicts.value.filter((c) => c.level === 'block' && !c.resolution).length)
const noticeCount = computed(() => conflicts.value.filter((c) => c.level !== 'block' && !c.resolution).length)
const groups = ['任务', '资源', '时间', '区域']
const groupConflicts = computed(() => (group.value ? conflicts.value.filter((c) => c.group === group.value) : conflicts.value))
const DAY = 86400000
// 跨天冲突（如 12-12 至 12-18）不能按 0–24 小时铺，改用日期轴
const multiDay = computed(() => {
  const c = activeC.value
  if (!c || !c.timeline) return false
  const t = c.timeline
  const days = [t.a.from, t.a.to, t.b.from, t.b.to].map((ts) => Math.floor(ts / DAY))
  return Math.max(...days) !== Math.min(...days)
})
const axis = computed(() => {
  const c = activeC.value
  if (!c || !c.timeline) return { multi: false, from: 8, to: 12, ticks: [] }
  const t = c.timeline
  if (multiDay.value) {
    const ds = [t.a.from, t.a.to, t.b.from, t.b.to].map((ts) => Math.floor(ts / DAY))
    const from = Math.min(...ds)
    const to = Math.max(...ds)
    const span = Math.max(1, to - from)
    const ticks = []
    for (let d = from; d <= to; d += 1) ticks.push({ v: d, label: mdLabel(d * DAY), pct: ((d - from) / span) * 100 })
    return { multi: true, from, to, ticks }
  }
  const hs = [t.a.from, t.a.to, t.b.from, t.b.to].map(hourOf)
  let from = Math.floor(Math.min(...hs))
  let to = Math.ceil(Math.max(...hs))
  if (to - from < 4) { const mid = (from + to) / 2; from = Math.floor(mid - 2); to = from + 4 }
  if (to - from > 12) to = from + 12
  const span = to - from
  const step = span <= 5 ? 1 : span <= 8 ? 2 : Math.ceil(span / 6)
  const ticks = []
  for (let h = from; h <= to; h += step) ticks.push({ v: h, label: padHour(h), pct: ((h - from) / span) * 100 })
  if (ticks.length && ticks[ticks.length - 1].v !== to) ticks.push({ v: to, label: padHour(to), pct: 100 })
  return { multi: false, from, to, ticks }
})
function hourOf(ts) {
  const d = new Date(ts)
  return d.getHours() + d.getMinutes() / 60
}
function padHour(h) { return String(h).padStart(2, '0') + ':00' }
function mdLabel(ts) {
  const d = new Date(ts)
  return (d.getMonth() + 1) + '/' + d.getDate()
}
// 统一按轴换算百分比：日期轴按天，小时轴按小时
function pctOfTs(ts) {
  const a = axis.value
  const sp = a.to - a.from || 1
  const v = a.multi ? Math.floor(ts / DAY) : hourOf(ts)
  return Math.max(0, Math.min(100, ((v - a.from) / sp) * 100))
}
function spanLabel(o) {
  if (multiDay.value) return mdLabel(o.from) + ' – ' + mdLabel(o.to)
  return fmtHm(o.from) + '–' + fmtHm(o.to)
}
const overlapText = computed(() => {
  const c = activeC.value
  if (!c || !c.timeline) return ''
  const a = Math.max(c.timeline.a.from, c.timeline.b.from)
  const b = Math.min(c.timeline.a.to, c.timeline.b.to)
  if (b <= a) return '0'
  if (multiDay.value) return Math.round(((b - a) / DAY) * 10) / 10 + ' 天'
  return Math.round(((b - a) / 3600000) * 10) / 10 + ' 小时'
})
function toNode(u) {
  return { key: u.id, label: u.name, children: (u.children || []).map(toNode) }
}
const unitTree = computed(() => UNIT_TREE.map(toNode))

function bar(o) {
  const a = pctOfTs(o.from)
  const b = pctOfTs(o.to)
  return { left: a + '%', width: Math.max(4, b - a) + '%' }
}
const overlapStyle = computed(() => {
  const c = activeC.value
  if (!c || !c.timeline) return {}
  const a = Math.max(c.timeline.a.from, c.timeline.b.from)
  const b = Math.min(c.timeline.a.to, c.timeline.b.to)
  const left = pctOfTs(a)
  const width = Math.max(2, pctOfTs(b) - left)
  return { left: left + '%', width: width + '%' }
})
const areaLayers = computed(() => {
  const c = activeC.value
  if (!c || !c.areas) return []
  return c.areas.map((a) => ({ type: 'polygon', path: a.path, color: a.color, weight: 3, fillOpacity: 0.22, label: a.name }))
})

function onUnitNode(d) { unitFilter.value = d.key }
function onSourceChange() { batchTouched.value = true }
function reload() {
  sources.value = SOURCES.map((s) => reactive({ ...s }))
  conflicts.value = CONFLICTS.map((c) => reactive({ ...c }))
  ElMessage.success('已刷新汇总与冲突数据（示例数据固定时间锚 2026-11-30）')
}
function doTrial() {
  batchTouched.value = true
  condDirty.value = false
  ElMessage.success('试汇总完成：' + includedSources.value.length + ' 条来源，' + rows.value.length + ' 个汇总行（未保存批次）')
}
function checkConflicts() {
  ElMessage.success('冲突检查完成：阻断 ' + blockCount.value + ' 项 / 提示 ' + noticeCount.value + ' 项')
}
function saveBatch() {
  if (!includedSources.value.length) {
    ElMessage.warning('至少纳入一条来源才能保存批次')
    return
  }
  if (condDirty.value) {
    ElMessage.warning('查询条件已变更：请先重新「试汇总」，确认结果后再保存批次')
    return
  }
  const pending = conflicts.value.filter((c) => c.level === 'block' && !c.resolution)
  if (pending.length) {
    ElMessage.warning('存在 ' + pending.length + ' 项未处理阻断冲突（' + pending.map((c) => c.id).join('、') + '），须按确认规则处置后方可保存批次')
    return
  }
  batch.id = 'BT-2026-' + String(Math.floor(Math.random() * 900) + 100)
  batch.at = Date.now()
  batchTouched.value = false
  ElMessage.success('批次 ' + batch.id + ' 已保存；来源版本与纳入范围已固定')
}
function shortRule(rule) { const m = String(rule || '').match(/^[A-Z]+-\d{4}-\d+/); return m ? m[0] : rule }
function pickConflict(row) { activeC.value = row }
function backToPlan() {
  if (!activeC.value) return
  const code = (activeC.value.plans || [])[0]
  if (!code) { ElMessage.info('该冲突未关联计划明细，可在任务编制页调整'); return }
  const p = planByCode(code)
  const approved = p && (p.status === 'approved' || p.status === 'issued')
  if (approved) {
    ElMessage.success('已批复计划须走调整流程：已带入原单 ' + code + '（' + p.version + '）')
    router.push({ path: '/channel-plan/approval', query: { plan: code, scope: 'adjust', from: 'conflict', cid: activeC.value.id } })
  } else {
    router.push({ path: '/channel-plan/compile', query: { plan: code, from: 'conflict', cid: activeC.value.id } })
  }
}
function openResolve() {
  resolveForm.action = activeC.value.suggestion && activeC.value.suggestion.indexOf('错峰') >= 0 ? '错峰' : '替换资源'
  resolveForm.reason = ''
  resolveForm.ruleConfirmed = false
  resolveForm.permission = activeC.value.level === 'block' ? '航道业务技术' : '计划管理人员'
  resolveOpen.value = true
}
function doResolve() {
  const c0 = activeC.value
  if (!resolveForm.reason.trim()) {
    ElMessage.warning('须记录理由（可解释冲突的要求）')
    return
  }
  if (c0 && c0.level === 'block') {
    if (!resolveForm.ruleConfirmed) {
      ElMessage.warning('阻断级冲突须先确认为按规则 ' + c0.rule + ' 处置（确认规则后才能关闭）')
      return
    }
    if (String(resolveForm.permission).indexOf('航道业务技术') < 0) {
      ElMessage.warning('阻断级冲突须由局级批准权限处置，请将批准权限切换为「港航管理局·航道业务技术」')
      return
    }
  }
  const c = resolveConflict(activeC.value, {
    action: resolveForm.action, reason: resolveForm.reason,
    approver: resolveForm.approver, permission: resolveForm.permission
  })
  activeC.value = c
  resolveOpen.value = false
  ElMessage.success('冲突已登记处置（' + resolveForm.action + '），保留规则版本与批准权限')
}
function recheck() {
  const last = recheckRows.value[0]
  const closedList = conflicts.value.filter((c) => c.resolution).map((c) => c.id + '：' + c.resolution.action)
  const diff = []
  if (last) {
    if (last.block !== blockCount.value) diff.push('阻断 ' + last.block + ' → ' + blockCount.value)
    if (last.notice !== noticeCount.value) diff.push('提示 ' + last.notice + ' → ' + noticeCount.value)
  }
  recheckRows.value.unshift({
    at: fmtTime(Date.now()),
    scope: '全部纳入来源（' + includedSources.value.length + ' 条）' + (filter.cycle || filter.type || filter.status ? ' · 已按筛选条件' : ''),
    block: blockCount.value, notice: noticeCount.value,
    closed: closedList.length ? closedList.join('；') : '—',
    diff: diff.length ? diff.join('；') : (last ? '与上次一致' : '首次检查')
  })
  ElMessage.success('已重新检查：保留前后对比与关闭原因')
}
function drill(row) {
  drillAllMode.value = false
  drillRow.value = row
  const inc = {}
  includedSources.value.forEach((s) => { inc[s.code || s.planCode] = true })
  drillList.value = (row.detail || []).map((d) => ({
    code: d.code, version: d.version, qty: d.qty, included: !!inc[d.code]
  }))
  drillOpen.value = true
}
function drillAll() {
  drillAllMode.value = true
  drillRow.value = null
  const inc = {}
  includedSources.value.forEach((s) => { inc[s.code || s.planCode] = true })
  const out = []
  rows.value.forEach((r) => {
    ;(r.detail || []).forEach((d) => out.push({
      code: d.code, version: d.version, qty: d.qty, included: !!inc[d.code],
      rowLabel: r.seg + ' · ' + (r.professionLabel || r.profession), unit: r.unit
    }))
  })
  drillList.value = out
  drillOpen.value = true
}
const drillList = ref([])
const drillAllMode = ref(false)

activeC.value = conflicts.value.find((c) => c.group === '时间') || conflicts.value[0]
</script>

<style scoped>
.crumb { margin-bottom: 8px; }
.page-head { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 12px; }
.page-head h3 { margin: 0 0 4px; font-size: 19px; color: #1845a0; }
.page-head .sub { margin: 0; max-width: 900px; font-size: 12px; line-height: 1.7; color: #6b7c93; }
.head-actions { display: flex; gap: 8px; align-items: center; flex: none; }
.filter-grid { display: flex; gap: 14px; }
.unit-tree { width: 210px; flex: none; border-right: 1px solid #eef3fa; padding-right: 12px; }
.filter-main { flex: 1; min-width: 0; }
.filter-main :deep(.el-form-item) { margin-bottom: 4px; }
.op-row { display: flex; align-items: center; gap: 8px; margin: 2px 0 8px; }
.spacer { flex: 1; }
.kpi-row { margin-top: 2px; }
.kpi { background: #f7faff; border: 1px solid #eef3fa; border-radius: 4px; padding: 6px 8px; display: flex; flex-direction: column; gap: 2px; }
.kpi b { font-size: 15px; color: #1845a0; }
.kpi b.bad { color: #f56c6c; }
.small { font-size: 11px; }
.panel-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; gap: 8px; }
.head-tags { display: flex; gap: 6px; align-items: center; }
.src-code { font-size: 12px; font-weight: 600; color: #1845a0; }
.src-tip { margin-top: 6px; line-height: 1.6; }
.sum-tip { margin-top: 6px; line-height: 1.6; }
.warn { color: #c45656; }
.cell-ellipsis { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.rule-code { font-variant-numeric: tabular-nums; color: #1845a0; }
.zero { color: #01b27b; }
.over { color: #f56c6c; }
.sub-title { font-size: 13px; font-weight: 600; color: #1845a0; margin: 8px 0 6px; }
.time-axis { position: relative; padding: 18px 0 6px 0; }
.ta-scale { position: relative; height: 16px; margin-left: 116px; }
.ta-tick { position: absolute; font-size: 11px; color: #8a99ad; transform: translateX(-50%); }
.ta-row { display: flex; align-items: center; margin-top: 8px; }
.ta-label { width: 110px; flex: none; font-size: 12px; color: #24384f; }
.ta-track { flex: 1; position: relative; height: 26px; background: #f7faff; border-radius: 3px; }
.ta-bar { position: absolute; top: 3px; height: 20px; border-radius: 3px; color: #fff; font-size: 11px; line-height: 20px; text-align: center; padding: 0 4px; overflow: hidden; white-space: nowrap; }
.ta-bar.a { background: #006fff; }
.ta-bar.b { background: #f56c6c; }
.ta-overtrack { position: relative; margin-left: 116px; height: 52px; }
.ta-overlap { position: absolute; top: 0; height: 44px; border: 1px dashed #c45656; background: rgba(245, 108, 108, 0.12); border-radius: 3px; }
.ta-overlap span { position: absolute; bottom: -16px; left: 50%; transform: translateX(-50%); font-size: 11px; color: #c45656; white-space: nowrap; }
.map-note { margin-top: 4px; }
.area-legend { margin-top: 8px; display: flex; align-items: center; flex-wrap: wrap; gap: 6px 16px; font-size: 12px; }
.al-item { display: inline-flex; align-items: center; gap: 6px; color: #1845a0; }
.al-dot { width: 10px; height: 10px; border-radius: 2px; opacity: .85; }
.rule-box { border: 1px solid #eef3fa; background: #fbfdff; border-radius: 4px; padding: 8px; }
.rule-line { font-size: 12px; color: #24384f; margin-bottom: 4px; }
.sugg-row { display: flex; align-items: center; gap: 8px; font-size: 12px; margin-top: 8px; }
.sugg-row b { color: #1845a0; }
.act-row { display: flex; gap: 8px; margin-top: 10px; }
.resolved-box { margin-top: 10px; border: 1px solid #cdeede; background: #f6fdfa; border-radius: 4px; padding: 8px; }
.kv { display: flex; justify-content: space-between; gap: 10px; font-size: 12px; padding: 3px 0; }
.kv span { color: #8a99ad; flex: none; }
.kv b { color: #24384f; text-align: right; }
</style>
