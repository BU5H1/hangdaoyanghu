<template>
  <RptShell
    :title="meta.title" :sub="meta.sub" :code="meta.code"
    :snapshots="snaps" :current="curId"
    :export-meta="{ scope: scopeText, bookLabel: '建议清单' }"
    @query="doQuery" @reset="doReset" @export="doExport" @snapshot-change="onSnap"
  >
    <template #actions>
      <el-tooltip :disabled="canGenerate" :content="genHint" placement="top">
        <span>
          <el-button size="small" type="primary" :disabled="!canGenerate || searching" @click="generate">
            {{ searching ? '生成中…' : '生成建议' }}
          </el-button>
        </span>
      </el-tooltip>
    </template>
    <template #filters>
      <el-select v-model="f.period" size="small" placeholder="目标期间" style="width: 118px">
        <el-option v-for="p in ADVICE_PERIODS" :key="p" :value="p" :label="p" />
      </el-select>
      <el-select v-model="f.seg" size="small" placeholder="全部目标航段" clearable style="width: 190px">
        <el-option v-for="s in segOptions" :key="s.value" :value="s.value" :label="s.label" />
      </el-select>
      <el-select v-model="f.trade" size="small" placeholder="全部作业专业" clearable style="width: 132px">
        <el-option v-for="t in PLAN_TRADES" :key="t.value" :value="t.value" :label="t.label" />
      </el-select>
      <el-select v-model="f.refPeriod" size="small" style="width: 220px">
        <el-option v-for="r in ADVICE_REF_PERIODS" :key="r.value" :value="r.value" :label="r.label" />
      </el-select>
      <el-select v-model="f.season" size="small" style="width: 150px">
        <el-option v-for="s in ADVICE_SEASONS" :key="s.value" :value="s.value" :label="s.label" />
      </el-select>
    </template>

    <div class="sw-split wide-left">
      <div class="sw-col sw-panel">
        <div class="rpt-sec">航段（建议数）</div>
        <div class="rpt-seg-list">
          <div class="rpt-seg" :class="{ active: !f.seg }" @click="f.seg = ''">
            全部航段 <span class="n">{{ cards.length }}</span>
          </div>
          <div v-for="s in SEGMENTS_OF_REPORT" :key="s.id" class="rpt-seg" :class="{ active: f.seg === s.id }" @click="f.seg = s.id">
            {{ s.name }} <span class="n">{{ countOf(s.id) }}</span>
          </div>
        </div>
        <div class="sw-note" style="margin-top: 10px">0 条建议的航段显示「暂无建议」，不隐藏航段行。</div>
        <div class="sw-note" style="margin-top: 6px">建议按「依据完整度低者优先」排序。</div>
      </div>

      <div class="sw-col">
        <div v-if="searching" class="sw-banner info">
          <span class="ico">i</span>
          <div>正在按 {{ f.refPeriod === '3y' ? '近 3 年同期' : '所选历史期间' }} 生成建议，完成后按完整度排序…</div>
        </div>
        <div v-if="!visibleCards.length" class="sw-panel">
          <div class="sw-empty">当前条件下暂无建议（该航段历史依据不足或未纳入本期试算）</div>
        </div>

        <div v-for="c in visibleCards" :key="c.id" class="rpt-advice" :class="{ low: c.completeness < 60, searching: c.searching }">
          <div class="rpt-advice-head">
            <span class="seg">{{ segmentLabel(c.segId) }}</span>
            <span class="sw-sub">拟安排 {{ TRADE_LABEL[c.trade] }} · {{ c.title }}</span>
            <div class="sp"></div>
            <el-tag size="small" :type="c.status === '待补项' ? 'warning' : c.status === '已采纳' || c.status === '调整后采纳' ? 'success' : 'info'">{{ c.status }}</el-tag>
            <span class="sw-sub">依据完整度</span>
            <b :class="c.completeness < 60 ? 'rpt-diff' : ''">{{ c.completeness }}%</b>
          </div>
          <div class="rpt-advice-meta">
            <span>建议量 <b>{{ c.suggest }}</b> {{ c.unit }}</span>
            <span>建议周期 <b>{{ c.period }}</b></span>
            <span>参考期 {{ c.refPeriod }}</span>
            <span>建议号 <span class="sw-mono">{{ c.id }}</span></span>
          </div>
          <div v-if="c.missing.length" style="margin-bottom: 8px">
            <el-tag v-for="m in c.missing" :key="m" size="small" type="warning" effect="plain" style="margin-right: 6px">缺项：{{ m }}</el-tag>
            <span class="sw-sub">依据不足，建议量标注「待核实」，不给出正式数值。</span>
          </div>

          <div class="rpt-toolbar">
            <el-button size="small" text @click="toggle(c.id)">{{ opened[c.id] ? '收起依据' : '展开依据（' + c.evidence.length + ' 条）' }}</el-button>
            <div class="sp"></div>
            <el-button size="small" :disabled="!!c.draft" @click="adopt(c, false)">采纳至计划草稿</el-button>
            <el-button size="small" :disabled="!!c.draft" @click="adopt(c, true)">调整后采纳</el-button>
            <el-button size="small" :disabled="!!c.draft" @click="decline(c)">暂不采用</el-button>
          </div>

          <div v-if="opened[c.id]" style="border-top: 1px dashed #e6edf6; padding-top: 10px">
            <div class="sw-split two" style="gap: 12px">
              <div>
                <div class="rpt-sec">历年同期作业量</div>
                <EChart :option="historyOption(c)" height="150px" />
              </div>
              <div>
                <div class="rpt-sec">尺度保证率 / 回淤折线</div>
                <EChart :option="guaranteeOption(c)" height="150px" />
              </div>
            </div>
            <div class="rpt-sec" style="margin-top: 10px">证据表</div>
            <el-table :data="c.evidence" size="small" border :row-class-name="evRowClass" style="width: 100%">
              <el-table-column label="来源编号" width="110" prop="no" />
              <el-table-column label="测次" min-width="150" prop="survey" />
              <el-table-column label="航段" min-width="150" prop="seg" />
              <el-table-column label="样本数" width="84" align="right" prop="samples" />
              <el-table-column label="实际量" width="110" align="right" prop="qty" />
              <el-table-column label="适用说明" min-width="230" prop="note" />
              <el-table-column label="适用" width="80">
                <template #default="{ row }">
                  <el-tag size="small" :type="row.disabled ? 'info' : 'success'" effect="plain">{{ row.disabled ? '不可比' : '可比' }}</el-tag>
                </template>
              </el-table-column>
            </el-table>
          </div>

          <div v-if="c.draft" class="sw-banner" style="margin: 10px 0 0; background: #f4fbf6; border-color: #cfe9d8">
            <span class="ico" style="color: #2e7d4f">✓</span>
            <div>已关联计划草稿 <b>{{ c.draft }}</b>（不可重复采纳）
              <el-button link type="primary" size="small" @click="gotoDraft(c)">前往计划草稿</el-button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <el-dialog v-model="adjustOpen" title="调整后采纳" width="560px">
      <div class="sw-field-grid three">
        <div class="sw-field"><div class="label">建议量</div><div class="val">{{ adjusting.suggest }} {{ adjusting.unit }}</div></div>
        <div class="sw-field"><div class="label">拟采用量</div><div class="val"><el-input v-model="adjustForm.qty" size="small" style="width: 110px" /> {{ adjusting.unit }}</div></div>
        <div class="sw-field"><div class="label">拟采用周期</div><div class="val"><el-input v-model="adjustForm.period" size="small" style="width: 170px" /></div></div>
      </div>
      <div class="sw-field" style="margin-top: 10px">
        <div class="label">修改理由（与建议不同时必填）</div>
        <el-input v-model="adjustForm.reason" type="textarea" :rows="3" placeholder="填写与建议值不同的原因，例如：现场回淤速率高于历史均值" />
      </div>
      <div class="sw-note" style="margin-top: 6px">采纳后生成计划草稿并写入留痕（操作人 / 时间 / 原因 / 建议版次）。</div>
      <template #footer>
        <el-button size="small" @click="adjustOpen = false">取消</el-button>
        <el-button size="small" type="primary" @click="confirmAdjust">确认采纳</el-button>
      </template>
    </el-dialog>
  </RptShell>
</template>

<script setup>
import { computed, reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'
import RptShell from '../../components/report/RptShell.vue'
import EChart from '../../components/report/EChart.vue'
import { REPORT_MAP, snapshotsOf, segOptions, segmentLabel } from '../../mock/report-suite'
import {
  PLAN_TRADES, TRADE_LABEL, ADVICE_PERIODS, ADVICE_REF_PERIODS, ADVICE_SEASONS, ADVICE_CARDS, ADVICE_DRAFTS
} from '../../mock/report-plan-data'
import { SEGMENTS_OF_REPORT } from '../../mock/report-suite'

const meta = REPORT_MAP['plan-advice']
const snaps = snapshotsOf('plan-advice')
const curId = ref(snaps[0].id)
const cur = computed(() => snaps.find((s) => s.id === curId.value) || snaps[0])

const f = reactive({ period: '2027-03', seg: '', trade: '', refPeriod: '3y', season: 'normal' })
const cards = reactive(ADVICE_CARDS.map((c) => ({ ...c })))
const opened = reactive({ 'AD-2027-001': true })
const searching = ref(false)
const adjustOpen = ref(false)
const adjusting = ref(null)
const adjustForm = reactive({ qty: '', period: '', reason: '' })

const canGenerate = computed(() => !!f.period && !!f.refPeriod && !!f.season)
const genHint = computed(() => {
  if (!f.period) return '请先选择目标期间（必需项）'
  if (!f.refPeriod) return '请选择可比历史期间（必需项）'
  return '请选择季节条件（必需项）'
})
const scopeText = computed(() => '目标期间 ' + f.period + ' · ' + (ADVICE_REF_PERIODS.find((r) => r.value === f.refPeriod) || {}).label)

function countOf(segId) { return cards.filter((c) => c.segId === segId).length }
const visibleCards = computed(() => cards
  .filter((c) => (!f.seg || c.segId === f.seg) && (!f.trade || c.trade === f.trade))
  .slice()
  .sort((a, b) => a.completeness - b.completeness))

function toggle(id) { opened[id] = !opened[id] }
function evRowClass({ row }) { return row.disabled ? 'rpt-evidence-disabled' : '' }

function historyOption(c) {
  return {
    grid: { left: 40, right: 12, top: 18, bottom: 24 },
    tooltip: { trigger: 'axis' },
    xAxis: { type: 'category', data: c.history.map((h) => h.y), axisLabel: { fontSize: 11 } },
    yAxis: { type: 'value', axisLabel: { fontSize: 11 } },
    series: [{ type: 'bar', barWidth: 26, data: c.history.map((h) => h.v), itemStyle: { color: '#4d94ff', borderRadius: [3, 3, 0, 0] } }]
  }
}
function guaranteeOption(c) {
  return {
    grid: { left: 44, right: 12, top: 18, bottom: 24 },
    tooltip: { trigger: 'axis' },
    xAxis: { type: 'category', data: c.guarantee.map((g) => g.m + '月'), axisLabel: { fontSize: 11 } },
    yAxis: { type: 'value', min: 60, max: 100, axisLabel: { fontSize: 11, formatter: '{value}%' } },
    series: [{
      type: 'line', smooth: true, symbolSize: 4, data: c.guarantee.map((g) => g.v),
      lineStyle: { color: '#e6a23c', width: 2 }, itemStyle: { color: '#e6a23c' },
      markLine: { silent: true, symbol: 'none', data: [{ yAxis: 90, label: { formatter: '保证率 90%', fontSize: 10 }, lineStyle: { color: '#f56c6c', type: 'dashed' } }] }
    }]
  }
}

function generate() {
  searching.value = true
  setTimeout(() => {
    searching.value = false
    ElMessage.success('已生成 ' + cards.length + ' 条建议，按依据完整度从低到高排序')
  }, 700)
}
function adopt(c, adjusted) {
  if (c.suggest === '待核实') { ElMessage.warning('该建议量待核实（缺项：' + c.missing.join('、') + '），请先补依据或选「调整后采纳」并填理由'); return }
  if (adjusted) {
    adjusting.value = c
    Object.assign(adjustForm, { qty: c.suggest, period: c.period, reason: '' })
    adjustOpen.value = true
    return
  }
  c.status = '已采纳'
  c.draft = ADVICE_DRAFTS[c.segId] || 'CG-2027-000'
  ElMessage.success('已采纳并生成计划草稿 ' + c.draft)
}
function confirmAdjust() {
  if (!adjustForm.reason.trim()) { ElMessage.error('拟采用值与建议不同，修改理由必填'); return }
  const c = adjusting.value
  c.status = '调整后采纳'
  c.draft = ADVICE_DRAFTS[c.segId] || 'CG-2027-000'
  c.suggest = adjustForm.qty
  c.period = adjustForm.period
  adjustOpen.value = false
  ElMessage.success('已调整后采纳，草稿 ' + c.draft + '，修改理由已留痕')
}
function decline(c) { c.status = '暂不采用'; ElMessage.info(segmentLabel(c.segId) + ' 建议已标记暂不采用') }
function gotoDraft(c) { ElMessage.info('演示环境：跳转计划草稿 ' + c.draft + '（略）') }

function onSnap(id) { curId.value = id }
function doQuery() { ElMessage.success('已按当前条件查询（建议规则 ' + cur.value.rule + '）') }
function doReset() {
  Object.assign(f, { period: '2027-03', seg: '', trade: '', refPeriod: '3y', season: 'normal' })
  ElMessage.info('已重置筛选条件')
}
function doExport() {
  const header = ['建议号', '航段', '作业专业', '拟安排作业', '完整度%', '建议量', '单位', '建议周期', '参考期', '状态', '草稿号', '版次']
  const rows = visibleCards.value.map((c) => [c.id, segmentLabel(c.segId), TRADE_LABEL[c.trade], c.title, c.completeness, c.suggest, c.unit, c.period, c.refPeriod, c.status, c.draft, cur.value.ver])
  const blob = '\ufeff' + [header, ...rows].map((r) => r.map((x) => '"' + String(x == null ? '' : x).replace(/"/g, '""') + '"').join(',')).join('\r\n')
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([blob], { type: 'text/csv;charset=utf-8' }))
  a.download = '计划编制建议_' + cur.value.id + '.csv'
  document.body.appendChild(a); a.click(); document.body.removeChild(a)
  ElMessage.success('已导出建议清单并记录留痕')
}
</script>
