<template>
  <RptShell
    :title="meta.title" :sub="meta.sub" :code="meta.code"
    :snapshots="snaps" :current="curId"
    :export-meta="{ scope: scopeText, bookLabel: '四表合册' }"
    @query="doQuery" @reset="doReset" @export="doExport" @snapshot-change="onSnap"
  >
    <template #actions>
      <el-button size="small" @click="genOpen = true">生成报表</el-button>
    </template>
    <template #filters>
      <el-select v-model="f.cycle" size="small" style="width: 112px">
        <el-option v-for="c in PLAN_CYCLES" :key="c.value" :value="c.value" :label="c.label" />
      </el-select>
      <el-date-picker v-model="f.range" type="daterange" size="small" value-format="YYYY-MM-DD"
        start-placeholder="统计期间起" end-placeholder="统计期间止" style="width: 250px" />
      <el-select v-model="f.seg" size="small" placeholder="全部航段" clearable style="width: 190px">
        <el-option v-for="s in segOptions" :key="s.value" :value="s.value" :label="s.label" />
      </el-select>
      <el-select v-model="f.unit" size="small" placeholder="全部责任单位" clearable style="width: 140px">
        <el-option v-for="u in unitOptions" :key="u.value" :value="u.value" :label="u.label" />
      </el-select>
      <el-select v-model="f.trade" size="small" placeholder="全部作业专业" clearable style="width: 130px">
        <el-option v-for="t in PLAN_TRADES" :key="t.value" :value="t.value" :label="t.label" />
      </el-select>
      <el-select v-model="f.level" size="small" style="width: 116px">
        <el-option v-for="l in PLAN_LEVELS" :key="l.value" :value="l.value" :label="l.label" />
      </el-select>
    </template>

    <div class="sw-panel">
      <el-tabs v-model="tab">
        <el-tab-pane label="汇总表" name="summary">
          <div class="sw-note">汇总按「责任单位 × 航段 × 作业专业」一行；点「计划数」下钻到明细表，父子计划只取一个统计层级（当前：{{ levelLabel }}）。</div>
          <el-table :data="summaryRows" size="small" border style="width: 100%">
            <el-table-column label="责任单位" width="150">
              <template #default="{ row }">{{ unitLabel(row.unitId) }}</template>
            </el-table-column>
            <el-table-column label="航段" min-width="170">
              <template #default="{ row }">{{ segmentLabel(row.segId) }}</template>
            </el-table-column>
            <el-table-column label="作业专业" width="110">
              <template #default="{ row }">{{ TRADE_LABEL[row.trade] }}</template>
            </el-table-column>
            <el-table-column label="计划数" width="100" align="right">
              <template #default="{ row }">
                <el-button link type="primary" @click="drillSummary(row)">{{ row.count }}</el-button>
              </template>
            </el-table-column>
            <el-table-column label="主要计划号" width="150" prop="planCode" />
          </el-table>
        </el-tab-pane>

        <el-tab-pane label="明细表" name="detail">
          <div v-if="drill" class="sw-banner info" style="margin-bottom: 8px">
            <span class="ico">i</span>
            <div>已按汇总单元格筛选：{{ drillText }}
              <el-button link type="primary" size="small" @click="clearDrill">清除钻取</el-button>
            </div>
          </div>
          <el-table :data="detailRows" size="small" border style="width: 100%">
            <el-table-column label="计划号" width="150">
              <template #default="{ row }">
                <el-button link type="primary" @click="openSource(row.code)">{{ row.code }}</el-button>
              </template>
            </el-table-column>
            <el-table-column label="版本" width="66" prop="ver" />
            <el-table-column label="项目名称" min-width="210" prop="name" />
            <el-table-column label="航段" min-width="150">
              <template #default="{ row }">{{ segmentLabel(row.segId) }}</template>
            </el-table-column>
            <el-table-column label="作业专业" width="100">
              <template #default="{ row }">{{ TRADE_LABEL[row.trade] }}</template>
            </el-table-column>
            <el-table-column label="工期" width="176">
              <template #default="{ row }">{{ row.start }} ~ {{ row.end }}</template>
            </el-table-column>
            <el-table-column label="责任单位" width="130">
              <template #default="{ row }">{{ unitLabel(row.unitId) }}</template>
            </el-table-column>
            <el-table-column label="计划量" width="110" align="right">
              <template #default="{ row }">{{ fmtNum(row.qty) }} {{ row.qtyUnit }}</template>
            </el-table-column>
            <el-table-column label="批复依据" width="150" prop="approved" />
            <el-table-column label="父计划" width="140" prop="parent" />
          </el-table>
        </el-tab-pane>

        <el-tab-pane label="工程量表" name="qty">
          <div class="sw-note">按责任单位分组、组内按作业项列示；不同计量单位分别小计，<b>禁止跨单位合计</b>。</div>
          <div v-for="g in PLAN_QTY_GROUPS" :key="g.unitId" class="rpt-sec" style="margin-top: 12px">
            {{ unitLabel(g.unitId) }}
          </div>
          <el-table v-for="g in PLAN_QTY_GROUPS" :key="'t' + g.unitId" :data="g.items" size="small" border style="width: 100%; margin-bottom: 6px">
            <el-table-column label="作业项" width="160" prop="item" />
            <el-table-column label="计量单位" width="110" prop="unit" />
            <el-table-column label="期间计划量" min-width="140" align="right">
              <template #default="{ row }">{{ fmtNum(row.plan) }}</template>
            </el-table-column>
            <el-table-column label="小计说明" min-width="300">
              <template #default="{ row }">
                <span class="sw-sub">{{ row.unit }} 计量行，仅在本单位内小计</span>
              </template>
            </el-table-column>
          </el-table>
          <div v-for="g in PLAN_QTY_GROUPS" :key="'n' + g.unitId" class="rpt-hint">{{ unitLabel(g.unitId) }}：{{ g.note }}</div>
        </el-tab-pane>

        <el-tab-pane label="资源配置表" name="resource">
          <div class="sw-note">资源配置按计划号列示船型船名、人员工日与设备占用时段；同一船舶跨计划占用时段重叠时，资源表按计划分别列示，不做去重合并。</div>
          <el-table :data="PLAN_RESOURCE_ROWS" size="small" border style="width: 100%">
            <el-table-column label="计划号" width="150" prop="code" />
            <el-table-column label="版本" width="66" prop="ver" />
            <el-table-column label="船型船名" min-width="210" prop="vessel" />
            <el-table-column label="人员工日" width="110" align="right" prop="crewDays" />
            <el-table-column label="设备及占用时段" min-width="300" prop="equip" />
          </el-table>
        </el-tab-pane>
      </el-tabs>
    </div>

    <DrillDrawer v-model="drawerOpen" :title="source ? source.code + ' 来源与批复' : '来源'" :sub="source ? source.name : ''" :snapshot="cur">
      <template v-if="source">
        <div class="rpt-sec">计划关系</div>
        <table class="sw-compare" style="width: 100%">
          <tbody>
            <tr><th>当前计划</th><td>{{ source.code }} · {{ source.ver }} · {{ source.status }}</td></tr>
            <tr><th>父计划</th><td>{{ source.parent ? source.parent : '无（顶层计划）' }}</td></tr>
            <tr><th>子计划</th><td>
              <span v-if="!source.children.length">无</span>
              <span v-for="c in source.children" :key="c.code" style="margin-right: 12px">
                {{ c.code }} {{ c.ver }}（{{ c.qty }}，{{ c.effect }} 生效）
              </span>
            </td></tr>
          </tbody>
        </table>
        <div class="sw-note" style="margin-top: 6px">父子计划同时存在时，按统计层级只计一层，避免计划数重复。</div>

        <div class="rpt-sec" style="margin-top: 14px">批复依据</div>
        <div class="sw-field-grid three">
          <div class="sw-field"><div class="label">批复文号</div><div class="val">{{ source.approval.basis }}</div></div>
          <div class="sw-field"><div class="label">批复时间</div><div class="val">{{ source.approval.time }}</div></div>
          <div class="sw-field"><div class="label">生效日期</div><div class="val">{{ source.approval.effect }}</div></div>
          <div class="sw-field"><div class="label">报送层级</div><div class="val">{{ source.approval.level }}</div></div>
        </div>

        <div class="rpt-sec" style="margin-top: 14px">版本历史</div>
        <div class="sw-timeline">
          <div v-for="v in source.versions" :key="v.ver" class="sw-tl-item" :class="{ done: v.ver === source.ver }">
            <div class="h">{{ v.ver }} · {{ v.time }}</div>
            <div class="t">{{ v.note }}</div>
          </div>
        </div>
      </template>
      <template #footer>
        <el-button size="small" @click="mockOpen('计划管理')">打开原计划</el-button>
        <el-button size="small" type="primary" @click="mockOpen('该版本明细')">查看该版本明细</el-button>
      </template>
    </DrillDrawer>

    <el-dialog v-model="genOpen" title="生成报表" width="620px">
      <div class="sw-field-grid three">
        <div class="sw-field"><div class="label">报表周期</div><div class="val">{{ cycleLabel }}</div></div>
        <div class="sw-field"><div class="label">统计期间</div><div class="val">{{ f.range ? f.range.join(' ~ ') : '—' }}</div></div>
        <div class="sw-field"><div class="label">统计层级</div><div class="val">{{ levelLabel }}</div></div>
        <div class="sw-field"><div class="label">报表模板</div><div class="val">生产计划报表（四表）</div></div>
        <div class="sw-field"><div class="label">纳入条数</div><div class="val">{{ summaryRows.length }} 汇总行 / {{ detailRows.length }} 明细行</div></div>
        <div class="sw-field"><div class="label">规则版本</div><div class="val">{{ cur.rule }}</div></div>
      </div>
      <div class="sw-banner warn" style="margin-top: 12px">
        <span class="ico">!</span>
        <div>相同筛选条件与业务截止已存在快照（{{ cur.ver }} · {{ cur.cutoff }}），生成将直接打开该版次，不重复落快照。</div>
      </div>
      <template #footer>
        <el-button size="small" @click="genOpen = false">取消</el-button>
        <el-button size="small" type="primary" @click="doGenerate">生成并打开</el-button>
      </template>
    </el-dialog>
  </RptShell>
</template>

<script setup>
import { computed, reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'
import RptShell from '../../components/report/RptShell.vue'
import DrillDrawer from '../../components/report/DrillDrawer.vue'
import {
  REPORT_MAP, snapshotsOf, fmtNum, downloadCsv, segOptions, unitOptions, segmentLabel, unitLabel
} from '../../mock/report-suite'
import {
  PLAN_CYCLES, PLAN_TRADES, PLAN_LEVELS, TRADE_LABEL,
  PLAN_SUMMARY_ROWS, PLAN_DETAIL_ROWS, PLAN_QTY_GROUPS, PLAN_RESOURCE_ROWS, PLAN_SOURCES
} from '../../mock/report-plan-data'

const meta = REPORT_MAP['production-plan']
const snaps = snapshotsOf('production-plan')
const curId = ref(snaps[0].id)
const cur = computed(() => snaps.find((s) => s.id === curId.value) || snaps[0])

const f = reactive({ cycle: 'month', range: ['2026-11-01', '2026-11-30'], seg: '', unit: '', trade: '', level: 'project' })
const tab = ref('summary')
const drill = ref(null)
const drawerOpen = ref(false)
const sourceCode = ref('')
const genOpen = ref(false)

const source = computed(() => PLAN_SOURCES[sourceCode.value] || null)
const levelLabel = computed(() => (PLAN_LEVELS.find((l) => l.value === f.level) || {}).label || '项目级')
const cycleLabel = computed(() => (PLAN_CYCLES.find((c) => c.value === f.cycle) || {}).label || '月报')
const scopeText = computed(() => (f.range ? f.range.join(' 至 ') : '本月') + ' · ' + levelLabel.value + ' · 权限内航段')

function matchSeg(row) { return !f.seg || row.segId === f.seg }
function matchUnit(row) { return !f.unit || row.unitId === f.unit }
function matchTrade(row) { return !f.trade || row.trade === f.trade }

const summaryRows = computed(() => PLAN_SUMMARY_ROWS.filter((r) => matchSeg(r) && matchUnit(r) && matchTrade(r)))
const detailRows = computed(() => PLAN_DETAIL_ROWS.filter((r) => matchSeg(r) && matchUnit(r) && matchTrade(r))
  .filter((r) => !drill.value || (r.unitId === drill.value.unitId && r.segId === drill.value.segId && r.trade === drill.value.trade)))

const drillText = computed(() => {
  if (!drill.value) return ''
  return unitLabel(drill.value.unitId) + ' / ' + segmentLabel(drill.value.segId) + ' / ' + TRADE_LABEL[drill.value.trade]
})

function drillSummary(row) {
  drill.value = { unitId: row.unitId, segId: row.segId, trade: row.trade }
  tab.value = 'detail'
}
function clearDrill() { drill.value = null }
function openSource(code) { sourceCode.value = code; drawerOpen.value = true }
function onSnap(id) { curId.value = id }
function doQuery() { ElMessage.success('已按当前条件查询（业务截止 ' + cur.value.cutoff + '）') }
function doReset() {
  Object.assign(f, { cycle: 'month', range: ['2026-11-01', '2026-11-30'], seg: '', unit: '', trade: '', level: 'project' })
  drill.value = null
  ElMessage.info('已重置筛选条件')
}
function doGenerate() {
  genOpen.value = false
  ElMessage.success('已打开快照 ' + cur.value.id + '（' + cur.value.ver + '）')
}
function mockOpen(what) { ElMessage.info('演示环境：' + what + '跳转已省略，报表页不改业务数据') }

function doExport(mode) {
  if (mode === 'book') {
    downloadCsv('生产计划报表_四表合册_' + cur.value.id + '.csv',
      ['表', '责任单位', '航段/计划号', '作业专业/版本', '数量'],
      [
        ...summaryRows.value.map((r) => ['汇总表', unitLabel(r.unitId), segmentLabel(r.segId), TRADE_LABEL[r.trade], r.count]),
        ...detailRows.value.map((r) => ['明细表', unitLabel(r.unitId), r.code, r.ver + ' ' + TRADE_LABEL[r.trade], r.qty + r.qtyUnit]),
        ...PLAN_QTY_GROUPS.flatMap((g) => g.items.map((i) => ['工程量表', unitLabel(g.unitId), i.item, i.unit, i.plan])),
        ...PLAN_RESOURCE_ROWS.map((r) => ['资源配置表', '', r.code + ' ' + r.ver, r.vessel, r.crewDays])
      ])
  } else if (tab.value === 'summary') {
    downloadCsv('生产计划报表_汇总_' + cur.value.id + '.csv',
      ['责任单位', '航段', '作业专业', '计划数', '主要计划号', '业务截止', '版次'],
      summaryRows.value.map((r) => [unitLabel(r.unitId), segmentLabel(r.segId), TRADE_LABEL[r.trade], r.count, r.planCode, cur.value.cutoff, cur.value.ver]))
  } else if (tab.value === 'detail') {
    downloadCsv('生产计划报表_明细_' + cur.value.id + '.csv',
      ['计划号', '版本', '项目', '航段', '专业', '工期起', '工期止', '责任单位', '计划量', '单位', '批复依据', '业务截止'],
      detailRows.value.map((r) => [r.code, r.ver, r.name, segmentLabel(r.segId), TRADE_LABEL[r.trade], r.start, r.end, unitLabel(r.unitId), r.qty, r.qtyUnit, r.approved, cur.value.cutoff]))
  } else if (tab.value === 'qty') {
    downloadCsv('生产计划报表_工程量_' + cur.value.id + '.csv',
      ['责任单位', '作业项', '计量单位', '期间计划量'],
      PLAN_QTY_GROUPS.flatMap((g) => g.items.map((i) => [unitLabel(g.unitId), i.item, i.unit, i.plan])))
  } else {
    downloadCsv('生产计划报表_资源_' + cur.value.id + '.csv',
      ['计划号', '版本', '船型船名', '人员工日', '设备及占用时段'],
      PLAN_RESOURCE_ROWS.map((r) => [r.code, r.ver, r.vessel, r.crewDays, r.equip]))
  }
  ElMessage.success('已导出 CSV（表头带业务截止与版次），并记录导出留痕')
}
</script>
