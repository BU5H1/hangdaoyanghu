<template>
  <div class="rpt-page">
    <RptShell
      :title="meta.title"
      :sub="meta.sub"
      :code="meta.code"
      :snapshots="snaps"
      :current="cur"
      :export-meta="exportMeta"
      @query="onQuery"
      @reset="onReset"
      @export="onExport"
      @snapshot-change="onSnap"
    >
      <template #filters>
        <el-select v-model="f.topic" style="width: 150px">
          <el-option label="全部主题" value="all" />
          <el-option v-for="t in ANOMALY_TOPICS" :key="t.value" :label="t.label" :value="t.value" />
        </el-select>
        <el-date-picker v-model="f.period" type="month" value-format="YYYY-MM" style="width: 120px" :clearable="false" />
        <el-select v-model="f.rule" style="width: 130px">
          <el-option label="全部规则类型" value="all" />
          <el-option v-for="t in ANOMALY_RULE_TYPES" :key="t.value" :label="t.label" :value="t.value" />
        </el-select>
        <el-input v-model="f.keyword" style="width: 150px" clearable placeholder="对象 / 指标" />
        <el-select v-model="f.state" style="width: 150px">
          <el-option label="全部复核状态" value="all" />
          <el-option v-for="s in ANOMALY_STATES" :key="s.value" :label="s.label" :value="s.value" />
        </el-select>
      </template>

      <div class="sw-panel">
        <div class="sw-panel-head">
          <span class="t">原报表异常单元格</span>
          <span class="sp"></span>
          <span class="hint">文字标记，不依赖颜色；点击查看解读</span>
        </div>
        <div class="rpt-mark-list">
          <span v-for="c in ANOMALY_CELLS" :key="c.ref" class="rpt-mark-cell" @click="openByRef(c.ref)">
            <b>{{ c.cell }}</b>
            <em>{{ c.topic }}</em>
          </span>
        </div>
      </div>

      <div class="sw-panel" style="margin-top: 12px">
        <div class="sw-panel-head">
          <span class="t">异常指标清单</span>
          <span class="sp"></span>
          <span class="hint">默认「待核实」优先、影响范围大优先；共 {{ rows.length }} 条</span>
        </div>
        <el-table :data="rows" size="small" border row-class-name="rpt-row-click" @row-click="openRow">
          <el-table-column label="指标" min-width="150">
            <template #default="{ row }">
              <span class="rpt-cell-link">{{ row.metric }}</span>
              <span class="rpt-mark" :class="row.rule">{{ ANOMALY_RULE_LABEL[row.rule] }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="current" label="本期值" width="120" align="right" />
          <el-table-column prop="ref" label="参照值" width="150" />
          <el-table-column label="差额" width="100" align="right">
            <template #default="{ row }"><span class="rpt-diff">{{ row.diff }}</span></template>
          </el-table-column>
          <el-table-column prop="impact" label="影响范围" min-width="240" />
          <el-table-column label="复核状态" width="130">
            <template #default="{ row }">
              <el-tag size="small" :type="stateTone(row.state)" effect="plain">{{ ANOMALY_STATE_LABEL[row.state] }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="90" align="center">
            <template #default="{ row }"><span class="rpt-cell-link" @click.stop="openRow(row)">解读</span></template>
          </el-table-column>
        </el-table>
        <div class="rpt-hint">未复核项在专题报告中带「待核实」水印；系统推断与人工结论分栏标识。</div>
      </div>
    </RptShell>

    <DrillDrawer
      v-model="drawerOpen"
      :title="current ? current.metric : '异常解读'"
      :sub="current ? current.topicLabel + ' · ' + current.id : ''"
      :snapshot="cur"
      width="760px"
      @export="exportAnomaly"
    >
      <template v-if="current">
        <div class="rpt-sec">
          <EChart :option="chartOption" height="240px" />
        </div>
        <div class="rpt-sec">
          <div class="sw-panel-head"><span class="t">① 触发规则</span></div>
          <div class="sw-field-grid three">
            <div class="sw-field"><div class="label">规则</div><div class="val">{{ current.ruleDetail }}</div></div>
            <div class="sw-field"><div class="label">规则版本</div><div class="val">{{ current.ruleVer }}</div></div>
            <div class="sw-field"><div class="label">判定</div><div class="val">{{ current.threshold }}</div></div>
          </div>
        </div>
        <div class="rpt-sec">
          <div class="sw-panel-head"><span class="t">② 可能原因及证据</span><span class="sp"></span><span class="hint">缺佐证的条目不作为确认依据</span></div>
          <div v-for="(c, i) in current.causes" :key="i" class="rpt-cause">
            <div>
              <span>{{ c.text }}</span>
              <div class="rpt-hint">证据链：{{ c.chain }}</div>
            </div>
            <el-tag size="small" :type="c.enough ? 'success' : 'warning'" effect="plain">{{ c.enough ? '佐证充分' : '待核实' }}</el-tag>
          </div>
        </div>
        <div class="rpt-sec">
          <div class="sw-panel-head"><span class="t">③ 关联影响</span></div>
          <ul class="rpt-affects">
            <li v-for="(a, i) in current.affects" :key="i">{{ a }}</li>
          </ul>
        </div>
        <div class="rpt-sec" v-if="current.review">
          <div class="sw-banner info">
            复核记录：{{ current.review.by }} · {{ current.review.time }} · {{ current.review.conclusion }}（依据 {{ current.review.basis }}）
          </div>
        </div>
        <div class="rpt-sec" v-if="recalc">
          <div class="sw-banner ok">复算结果：原值 {{ recalc.old }} → 修订值 {{ recalc.new }}，{{ recalc.trigger ? '仍触发' : '不再触发' }}。</div>
        </div>
      </template>
      <template #footer>
        <el-button size="small" type="primary" @click="confirmDialog = true">确认解读</el-button>
        <el-button size="small" @click="noteDialog = true">补充说明</el-button>
        <el-button size="small" type="danger" plain @click="dataDialog = true">标记数据问题</el-button>
      </template>
    </DrillDrawer>

    <el-dialog v-model="confirmDialog" title="确认解读" width="520px">
      <el-form label-width="90px">
        <el-form-item label="复核结论" required>
          <el-input v-model="confirmForm.conclusion" type="textarea" :rows="3" placeholder="必填：结论与判断依据" />
        </el-form-item>
        <el-form-item label="关联依据" required>
          <el-input v-model="confirmForm.basis" placeholder="单据号 / 记录号" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button size="small" @click="confirmDialog = false">取消</el-button>
        <el-button size="small" type="primary" @click="doConfirm">提交</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="noteDialog" title="补充说明" width="480px">
      <el-input v-model="confirmForm.note" type="textarea" :rows="3" placeholder="补充说明不改复核状态" />
      <template #footer>
        <el-button size="small" @click="noteDialog = false">取消</el-button>
        <el-button size="small" type="primary" @click="doNote">提交</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="dataDialog" title="标记数据问题" width="480px">
      <el-input v-model="confirmForm.dataNote" type="textarea" :rows="3" placeholder="必填：问题描述，将转来源岗位生成待办" />
      <template #footer>
        <el-button size="small" @click="dataDialog = false">取消</el-button>
        <el-button size="small" type="danger" @click="doMarkData">标记并生成待办</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { computed, reactive, ref, watch } from 'vue'
import { ElMessage } from 'element-plus'
import RptShell from '../../components/report/RptShell.vue'
import EChart from '../../components/report/EChart.vue'
import DrillDrawer from '../../components/report/DrillDrawer.vue'
import { REPORT_MAP, snapshotsOf, downloadCsv } from '../../mock/report-suite'
import {
  ANOMALY_TOPICS, ANOMALY_RULE_TYPES, ANOMALY_STATES, ANOMALY_ROWS,
  ANOMALY_RULE_LABEL, ANOMALY_STATE_LABEL, ANOMALY_CELLS
} from '../../mock/report-perf-data'

const meta = REPORT_MAP['anomaly']
const snaps = snapshotsOf('anomaly')
const curId = ref(snaps[0].id)
const cur = computed(() => snaps.find((s) => s.id === curId.value) || snaps[0])

const data = ref(ANOMALY_ROWS.map((r) => ({ ...r, causes: [...r.causes], affects: [...r.affects] })))

const f = reactive({ topic: 'all', period: '2026-11', rule: 'all', keyword: '', state: 'all' })
const applied = reactive({ ...f })

const exportMeta = computed(() => ({
  scope: '统计范围：' + (applied.topic === 'all' ? '全部主题' : topicLabelOf(applied.topic)) + ' · 期间 ' + applied.period,
  bookLabel: '异常指标解读报表（清单 + 解读 + 复核记录）'
}))

const stateOrder = { pending: 0, data: 1, confirmed: 2, reviewed: 3 }
const rows = computed(() => data.value
  .filter((r) => {
    if (applied.topic !== 'all' && r.topic !== applied.topic) return false
    if (applied.rule !== 'all' && r.rule !== applied.rule) return false
    if (applied.state !== 'all' && r.state !== applied.state) return false
    if (applied.keyword && !(r.metric + r.impact).includes(applied.keyword)) return false
    return true
  })
  .slice()
  .sort((a, b) => (stateOrder[a.state] - stateOrder[b.state]) || b.impact.length - a.impact.length)
  .map((r) => ({ ...r, topicLabel: topicLabelOf(r.topic) })))

function topicLabelOf(t) {
  const hit = ANOMALY_TOPICS.find((x) => x.value === t)
  return hit ? hit.label : t
}
function stateTone(s) {
  return { pending: 'warning', confirmed: 'success', data: 'danger', reviewed: 'info' }[s] || 'info'
}

const drawerOpen = ref(false)
const currentId = ref(ANOMALY_ROWS[0].id)
const current = computed(() => data.value.find((r) => r.id === currentId.value) || null)
const recalc = ref(null)

function openRow(row) {
  currentId.value = row.id
  recalc.value = null
  drawerOpen.value = true
}
function openByRef(refId) {
  const hit = data.value.find((r) => r.id === refId)
  if (hit) openRow(hit)
}

const chartOption = computed(() => {
  const c = current.value
  if (!c) return {}
  return {
    tooltip: { trigger: 'axis' },
    grid: { left: 48, right: 20, top: 20, bottom: 28 },
    xAxis: { type: 'category', data: c.labels, axisLabel: { color: '#6b7a90' }, axisLine: { lineStyle: { color: '#d5ddea' } } },
    yAxis: { type: 'value', splitLine: { lineStyle: { color: '#eef2f7' } }, axisLabel: { color: '#8a99ad' } },
    series: [{
      name: c.metric, type: 'line', smooth: true, symbol: 'circle', symbolSize: 6,
      data: c.series, itemStyle: { color: '#2f6fd0' },
      markPoint: {
        symbol: 'pin', symbolSize: 34,
        data: [{ coord: [c.labels.length - 1, c.series[c.series.length - 1]], value: '触发' }],
        itemStyle: { color: '#f56c6c' }
      }
    }]
  }
})

const confirmDialog = ref(false)
const noteDialog = ref(false)
const dataDialog = ref(false)
const confirmForm = reactive({ conclusion: '', basis: '', note: '', dataNote: '' })

watch(currentId, () => {
  confirmForm.conclusion = ''
  confirmForm.basis = ''
  confirmForm.note = ''
  confirmForm.dataNote = ''
})

function doConfirm() {
  if (!confirmForm.conclusion || !confirmForm.basis) {
    ElMessage.warning('复核结论与关联依据均为必填')
    return
  }
  const row = data.value.find((r) => r.id === currentId.value)
  row.state = 'confirmed'
  row.review = { by: '管理员', time: '2026-12-02 10:20', conclusion: confirmForm.conclusion, basis: confirmForm.basis }
  confirmDialog.value = false
  ElMessage.success('已确认解读：留存复核人、时间与依据')
}
function doNote() {
  if (!confirmForm.note) { ElMessage.warning('请填写补充说明'); return }
  noteDialog.value = false
  ElMessage.success('已保存补充说明（不改复核状态）')
}
function doMarkData() {
  if (!confirmForm.dataNote) { ElMessage.warning('请填写问题描述'); return }
  const row = data.value.find((r) => r.id === currentId.value)
  row.state = 'data'
  row.review = { by: '管理员', time: '2026-12-02 10:22', conclusion: confirmForm.dataNote, basis: '转来源岗位待办' }
  dataDialog.value = false
  recalc.value = { old: row.current, new: row.current.replace('62%', '88%').replace('2.85', '2.61').replace('14', '7'), trigger: false }
  ElMessage.success('已标记数据问题并生成来源岗位待办；修订复算后保留履历')
}

function onQuery() {
  Object.assign(applied, f)
  ElMessage.success('已按当前条件重新取数（版次 ' + cur.value.ver + '）')
}
function onReset() {
  Object.assign(f, { topic: 'all', period: '2026-11', rule: 'all', keyword: '', state: 'all' })
  Object.assign(applied, f)
}
function onSnap(id) { curId.value = id }

function exportAnomaly() {
  const c = current.value
  if (!c) return
  downloadCsv('异常解读_' + c.id + '_' + cur.value.id + '.csv',
    ['项目', '内容'],
    [
      ['异常编号', c.id], ['主题', c.topicLabel], ['指标', c.metric], ['规则类型', ANOMALY_RULE_LABEL[c.rule]],
      ['本期值', c.current], ['参照值', c.ref], ['差额', c.diff], ['影响范围', c.impact],
      ['触发规则', c.ruleDetail], ['规则版本', c.ruleVer], ['复核状态', ANOMALY_STATE_LABEL[c.state]],
      ['复核结论', c.review ? c.review.conclusion : '未复核（待核实）']
    ])
  ElMessage.success('已导出当前钻取结果，并记入导出留痕')
}

function onExport(mode) {
  const head = ['编号', '主题', '指标', '规则类型', '本期值', '参照值', '差额', '影响范围', '复核状态']
  const body = rows.value.map((r) => [r.id, r.topicLabel, r.metric, ANOMALY_RULE_LABEL[r.rule], r.current, r.ref, r.diff, r.impact, ANOMALY_STATE_LABEL[r.state]])
  if (mode === 'book') {
    downloadCsv('异常指标解读合册_' + cur.value.id + '.csv',
      ['表', ...head],
      [
        ...body.map((r) => ['异常清单', ...r]),
        ...data.value.filter((r) => r.state === 'pending').map((r) => ['待核实水印项', r.id, r.topicLabel, r.metric, r.rule, r.current, r.ref, r.diff, r.impact, '未复核'])
      ])
  } else {
    downloadCsv('异常指标解读_' + cur.value.id + '.csv', head, body)
  }
  ElMessage.success('导出完成：表头已带业务截止时间、统计范围与版次（' + cur.value.id + '），并记入审计留痕')
}
</script>

<style scoped>
.rpt-mark-list { display: flex; flex-wrap: wrap; gap: 8px; }
.rpt-mark-cell { display: inline-flex; flex-direction: column; gap: 2px; padding: 6px 10px; border: 1px dashed #f0c36d; border-radius: 4px; background: #fffaf0; cursor: pointer; font-size: 12px; }
.rpt-mark-cell em { font-style: normal; color: #8a99ad; font-size: 11px; }
.rpt-cause { display: flex; gap: 10px; align-items: flex-start; padding: 8px 0; border-bottom: 1px dashed #eef2f7; }
.rpt-cause > div { flex: 1; }
.rpt-affects { margin: 0; padding-left: 18px; color: #43536b; font-size: 12px; line-height: 22px; }
</style>
