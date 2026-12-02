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
      <template #actions>
        <el-button size="small" @click="doTrial">试算</el-button>
        <el-tooltip :disabled="!blockConfirm" :content="blockReason" placement="top">
          <el-button size="small" type="primary" :disabled="blockConfirm" @click="confirmDialog = true">确认结果</el-button>
        </el-tooltip>
      </template>
      <template #filters>
        <el-select v-model="f.period" style="width: 130px">
          <el-option v-for="p in EVAL_PERIODS" :key="p.value" :label="p.label" :value="p.value" />
        </el-select>
        <el-select v-model="f.group" style="width: 150px">
          <el-option label="全部考评组" value="all" />
          <el-option :label="EVAL_SCHEME_META.owner" :value="EVAL_SCHEME_META.owner" />
        </el-select>
        <el-select v-model="f.type" style="width: 130px">
          <el-option label="全部对象类型" value="all" />
          <el-option v-for="t in EVAL_OBJECT_TYPES" :key="t.value" :label="t.label" :value="t.value" />
        </el-select>
        <el-select v-model="f.schemeVer" style="width: 140px">
          <el-option :label="'方案 ' + EVAL_SCHEME_META.ver" :value="EVAL_SCHEME_META.ver" />
        </el-select>
        <el-date-picker v-model="f.cutoff" type="datetime" style="width: 190px" :clearable="false" value-format="YYYY-MM-DD HH:mm" />
      </template>

      <div class="sw-panel">
        <div class="sw-panel-head">
          <span class="t">方案摘要</span>
          <span class="sp"></span>
          <span class="hint">{{ EVAL_SCHEME_META.name }} · {{ EVAL_SCHEME_META.ver }} · {{ EVAL_SCHEME_META.status }}（{{ EVAL_SCHEME_META.effect }} 起）</span>
        </div>
        <div class="rpt-scheme">
          <div v-for="s in EVAL_SCHEME" :key="s.key" class="rpt-scheme-item">
            <div class="n">{{ s.name }}</div>
            <div class="w">{{ s.weight }}%</div>
            <div class="t">目标 {{ s.target }} · {{ s.dir === 'up' ? '越高越好' : '越低越好' }}</div>
          </div>
          <div class="rpt-scheme-item total">
            <div class="n">权重合计</div>
            <div class="w">{{ weightSum }}%</div>
            <div class="t">{{ weightSum === 100 ? '校验通过' : '不等于 100%，禁止确认' }}</div>
          </div>
        </div>
        <div class="rpt-issues">
          <div v-for="(it, i) in EVAL_ISSUES" :key="i" class="rpt-issue" :class="it.level">
            <span class="ico">{{ it.level === 'ok' ? '✓' : it.level === 'warn' ? '!' : '×' }}</span>
            <span>{{ it.text }}</span>
          </div>
        </div>
        <div class="rpt-hint">{{ EVAL_SCHEME_META.note }}</div>
      </div>

      <div class="sw-split main-right" style="margin-top: 12px">
        <div class="sw-panel">
          <div class="sw-panel-head">
            <span class="t">总分排名</span>
            <span class="sp"></span>
            <span class="hint">仅已核算对象参与排名，缺项对象进待核算区</span>
          </div>
          <EChart :option="rankOption" height="300px" />
          <div class="rpt-hint">显著标注：当前考评方案为「示例方案」，名次仅用于演示；点击表格行切换右侧贡献分解。</div>
        </div>
        <div class="sw-panel">
          <div class="sw-panel-head"><span class="t">所选对象贡献分解</span></div>
          <div v-if="selectedRow" class="rpt-contrib">
            <div class="rpt-contrib-head">
              <b>{{ selectedRow.name }}</b>
              <span>总分 {{ scoreOf(selectedRow) ?? '—' }}</span>
            </div>
            <div v-for="c in calcOf(selectedRow.key)" :key="c.item" class="rpt-contrib-row">
              <span class="i">{{ c.item }}</span>
              <span class="v">{{ c.raw }}</span>
              <span class="s">{{ c.score.toFixed(2) }}</span>
            </div>
            <div class="rpt-formula">加权总分 = Σ(分项折算分 × 权重)；当前 {{ selectedRow.name }} = {{ contribSum(selectedRow.key) }} 分</div>
          </div>
          <div v-else class="rpt-hint">点击左图或下表任意对象查看四项贡献。</div>
        </div>
      </div>

      <div class="sw-panel" style="margin-top: 12px">
        <div class="sw-panel-head"><span class="t">考评结果</span><span class="sp"></span><span class="hint">状态：{{ resultStatus }}</span></div>
        <el-table :data="rows" size="small" border highlight-current-row row-class-name="rpt-row-click" @row-click="selectRow">
          <el-table-column prop="name" label="对象" min-width="170" />
          <el-table-column prop="type" label="类型" width="80" />
          <el-table-column v-for="s in EVAL_SCHEME" :key="s.key" :label="s.name" width="108" align="right">
            <template #default="{ row }">{{ row[s.key] === null ? '—' : row[s.key] + '%' }}</template>
          </el-table-column>
          <el-table-column label="总分" width="86" align="right">
            <template #default="{ row }">
              <span v-if="scoreOf(row) !== null">{{ scoreOf(row) }}</span>
              <el-tag v-else size="small" type="info" effect="plain">待核算</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="排名" width="70" align="center">
            <template #default="{ row }">{{ rankOf(row) || '—' }}</template>
          </el-table-column>
          <el-table-column prop="integrity" label="数据完整性" width="104" align="center" />
          <el-table-column label="状态" width="100" align="center">
            <template #default="{ row }">
              <el-tag size="small" :type="row.status === '已核算' ? 'success' : 'info'" effect="plain">{{ row.status }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="计算明细" width="100" align="center">
            <template #default="{ row }"><span class="rpt-cell-link" @click.stop="openCalc(row)">查看</span></template>
          </el-table-column>
        </el-table>
        <div v-if="pendingRows.length" class="rpt-sec">
          <div class="sw-panel-head"><span class="t">待核算区</span><span class="sp"></span><span class="hint">缺项对象不参与排名，补齐后重新试算</span></div>
          <div v-for="r in pendingRows" :key="r.key" class="rpt-pending">
            <b>{{ r.name }}</b>
            <span>{{ r.missing ? r.missing.join('；') : '存在缺项' }}</span>
          </div>
        </div>
      </div>
    </RptShell>

    <el-dialog v-model="confirmDialog" title="确认考评结果" width="520px">
      <el-form label-width="96px">
        <el-form-item label="考评方案">
          <span>{{ EVAL_SCHEME_META.name }}（{{ EVAL_SCHEME_META.ver }}）</span>
        </el-form-item>
        <el-form-item label="截止时间">
          <span>{{ f.cutoff }}</span>
        </el-form-item>
        <el-form-item label="确认说明" required>
          <el-input v-model="confirmNote" type="textarea" :rows="3" placeholder="必填：结果确认依据与说明" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button size="small" @click="confirmDialog = false">取消</el-button>
        <el-button size="small" type="primary" @click="doConfirm">确认并固化为 V1</el-button>
      </template>
    </el-dialog>

    <DrillDrawer v-model="calcOpen" :title="calcRow ? calcRow.name + ' · 计算明细' : '计算明细'" :sub="'考评期 ' + f.period + ' · 方案 ' + EVAL_SCHEME_META.ver" :snapshot="cur" width="760px" @export="exportCalc">
      <template v-if="calcRow">
        <el-table :data="calcOf(calcRow.key)" size="small" border>
          <el-table-column prop="item" label="指标" width="110" />
          <el-table-column prop="src" label="来源" width="140" />
          <el-table-column prop="num" label="分子" width="110" />
          <el-table-column prop="den" label="分母" width="110" />
          <el-table-column prop="raw" label="原始值" width="90" align="right" />
          <el-table-column prop="target" label="目标" width="90" />
          <el-table-column prop="std" label="标准分" width="80" align="right" />
          <el-table-column prop="weight" label="权重" width="70" align="right" />
          <el-table-column label="贡献分" width="86" align="right">
            <template #default="{ row }">{{ row.score.toFixed(2) }}</template>
          </el-table-column>
        </el-table>
        <div class="rpt-formula">加权总分：{{ contribSum(calcRow.key) }} 分 = Σ(分项折算分 × 权重)（示例方案，标准分上限 100）</div>
      </template>
    </DrillDrawer>
  </div>
</template>

<script setup>
import { computed, reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'
import RptShell from '../../components/report/RptShell.vue'
import EChart from '../../components/report/EChart.vue'
import DrillDrawer from '../../components/report/DrillDrawer.vue'
import { REPORT_MAP, snapshotsOf, downloadCsv } from '../../mock/report-suite'
import {
  EVAL_SCHEME, EVAL_SCHEME_META, EVAL_PERIODS, EVAL_OBJECT_TYPES,
  EVAL_ROWS, EVAL_ISSUES, EVAL_CALC, evalScore
} from '../../mock/report-perf-data'

const meta = REPORT_MAP['plan-evaluation']
const snaps = snapshotsOf('plan-evaluation')
const curId = ref(snaps[0].id)
const cur = computed(() => snaps.find((s) => s.id === curId.value) || snaps[0])

const f = reactive({ period: '2026', group: 'all', type: 'all', schemeVer: EVAL_SCHEME_META.ver, cutoff: '2026-12-31 23:59' })
const applied = reactive({ ...f })
const selectedKey = ref(EVAL_ROWS[0].key)
const resultStatus = ref('试算（未固化）')
const confirmNote = ref('')

const exportMeta = computed(() => ({
  scope: '考评范围：' + (applied.type === 'all' ? '全部对象类型' : applied.type) + ' · 考评期 ' + applied.period + ' · 截止 ' + applied.cutoff,
  bookLabel: '养护计划执行考评报告（方案 + 排名 + 分项贡献）'
}))

const weightSum = computed(() => EVAL_SCHEME.reduce((s, x) => s + x.weight, 0))
const blockConfirm = computed(() => weightSum.value !== 100 || EVAL_SCHEME_META.status !== '已生效' || EVAL_ISSUES.some((i) => i.level === 'bad'))
const blockReason = computed(() => {
  if (weightSum.value !== 100) return '指标权重合计不等于 100%，禁止确认'
  if (EVAL_SCHEME_META.status !== '已生效') return '考评方案未生效，禁止确认'
  return '必需指标缺失，禁止确认'
})

const rows = computed(() => EVAL_ROWS.filter((r) => applied.type === 'all' || r.type === (applied.type === 'unit' ? '单位' : '航段')))

function calcOf(key) { return EVAL_CALC[key] || [] }
function scoreOf(row) {
  const calc = calcOf(row.key)
  if (calc.length) return Number(calc.reduce((s, c) => s + c.score, 0).toFixed(2))
  return evalScore(row)
}
function contribSum(key) {
  return calcOf(key).reduce((s, c) => s + c.score, 0).toFixed(2)
}
const ranked = computed(() => rows.value.filter((r) => scoreOf(r) !== null).slice().sort((a, b) => scoreOf(b) - scoreOf(a)))
function rankOf(row) {
  const i = ranked.value.findIndex((r) => r.key === row.key)
  return i < 0 ? null : i + 1
}
const pendingRows = computed(() => rows.value.filter((r) => scoreOf(r) === null))
const selectedRow = computed(() => EVAL_ROWS.find((r) => r.key === selectedKey.value) || null)

const rankOption = computed(() => {
  const list = ranked.value.slice().reverse()
  return {
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
    grid: { left: 8, right: 46, top: 10, bottom: 20, containLabel: true },
    xAxis: { type: 'value', max: 100, splitLine: { lineStyle: { color: '#eef2f7' } }, axisLabel: { color: '#8a99ad' } },
    yAxis: {
      type: 'category',
      data: list.map((r) => r.name),
      axisTick: { show: false },
      axisLine: { lineStyle: { color: '#d5ddea' } },
      axisLabel: { color: '#43536b', fontSize: 11 }
    },
    series: [{
      type: 'bar', barWidth: 14,
      data: list.map((r) => ({ value: scoreOf(r), itemStyle: { color: r.key === selectedKey.value ? '#2f6fd0' : '#9fc0ea' } })),
      label: { show: true, position: 'right', formatter: '{c}', color: '#43536b', fontSize: 11 }
    }]
  }
})

function selectRow(row) { selectedKey.value = row.key }

const calcOpen = ref(false)
const calcRow = ref(null)
function openCalc(row) { calcRow.value = row; calcOpen.value = true }

function doTrial() {
  resultStatus.value = '试算（未固化）'
  ElMessage.success('试算完成：结果未落正式版本；调整方案后比较名次与分差再确认')
}
function doConfirm() {
  if (!confirmNote.value) { ElMessage.warning('请填写确认说明'); return }
  confirmDialog.value = false
  resultStatus.value = '已确认 ' + EVAL_SCHEME_META.ver + '（2026-12-02 固化）'
  ElMessage.success('考评结果已确认并固化版本，后续方案调整需重新试算后再确认新版')
}
const confirmDialog = ref(false)

function onQuery() {
  Object.assign(applied, f)
  ElMessage.success('已按当前条件重新取数（版次 ' + cur.value.ver + '）')
}
function onReset() {
  Object.assign(f, { period: '2026', group: 'all', type: 'all', schemeVer: EVAL_SCHEME_META.ver, cutoff: '2026-12-31 23:59' })
  Object.assign(applied, f)
}
function onSnap(id) { curId.value = id }

function exportCalc() {
  const r = calcRow.value
  if (!r) return
  downloadCsv('考评计算明细_' + r.key + '_' + cur.value.id + '.csv',
    ['指标', '来源', '分子', '分母', '原始值', '目标', '标准分', '权重', '贡献分'],
    calcOf(r.key).map((c) => [c.item, c.src, c.num, c.den, c.raw, c.target, c.std, c.weight, c.score]))
  ElMessage.success('已导出当前钻取结果，并记入导出留痕')
}

function onExport(mode) {
  const head = ['对象', '类型', '计划执行率', '任务完成率', '尺度保证率', '隐患整改率', '总分', '排名', '数据完整性', '状态']
  const body = rows.value.map((r) => [r.name, r.type,
    r.plan === null ? '—' : r.plan + '%', r.task + '%', r.scale + '%', r.hazard + '%',
    scoreOf(r) ?? '待核算', rankOf(r) || '—', r.integrity, r.status])
  if (mode === 'book') {
    downloadCsv('养护计划执行考评合册_' + cur.value.id + '.csv',
      ['表', ...head],
      [
        ...body.map((r) => ['考评结果', ...r]),
        ...EVAL_SCHEME.map((s) => ['方案摘要', s.name, '权重 ' + s.weight + '%', '目标 ' + s.target, '', '', '', '', '', ''])
      ])
  } else {
    downloadCsv('养护计划执行考评_' + cur.value.id + '.csv', head, body)
  }
  ElMessage.success('导出完成：表头已带业务截止时间、统计范围与版次（' + cur.value.id + '），并记入审计留痕')
}
</script>

<style scoped>
.rpt-scheme { display: grid; grid-template-columns: repeat(5, 1fr); gap: 10px; }
.rpt-scheme-item { border: 1px solid #e3e9f2; border-radius: 6px; padding: 10px 12px; background: #fbfcff; }
.rpt-scheme-item .n { font-size: 12px; color: #43536b; }
.rpt-scheme-item .w { font-size: 22px; font-weight: 600; color: #163a6b; margin: 2px 0; }
.rpt-scheme-item .t { font-size: 11px; color: #8a99ad; }
.rpt-scheme-item.total { background: #f3f7ff; }
.rpt-issues { margin-top: 10px; display: flex; flex-direction: column; gap: 4px; }
.rpt-issue { font-size: 12px; display: flex; gap: 6px; align-items: center; }
.rpt-issue .ico { width: 16px; height: 16px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; font-size: 11px; color: #fff; }
.rpt-issue.ok .ico { background: #01b27b; }
.rpt-issue.warn .ico { background: #e9a23b; }
.rpt-issue.bad .ico { background: #f56c6c; }
.rpt-contrib-head { display: flex; justify-content: space-between; font-size: 13px; padding-bottom: 6px; border-bottom: 1px solid #eef2f7; }
.rpt-contrib-row { display: grid; grid-template-columns: 1fr auto auto; gap: 8px; padding: 6px 0; font-size: 12px; border-bottom: 1px dashed #f0f3f8; }
.rpt-contrib-row .s { font-weight: 600; color: #1845a0; }
.rpt-pending { display: flex; gap: 10px; font-size: 12px; padding: 6px 0; color: #43536b; border-bottom: 1px dashed #eef2f7; }
</style>
