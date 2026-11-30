<template>
  <div class="page-wrap sfo-page">
    <el-breadcrumb separator="›" class="crumb">
      <el-breadcrumb-item>航道养护尺度动态管理</el-breadcrumb-item>
      <el-breadcrumb-item>船舶智能机务管理</el-breadcrumb-item>
      <el-breadcrumb-item>备件消耗预测</el-breadcrumb-item>
    </el-breadcrumb>

    <div class="page-head">
      <div>
        <h3>备件消耗预测</h3>
        <p class="sub">按历史领用与运行工时推导备件消耗，给出预测量与区间；确认后生成物资需求参考，缺口按确认时点的可用库存核算。</p>
      </div>
      <div class="head-actions">
        <el-button :loading="running" @click="doForecast">
          <el-icon><DataAnalysis /></el-icon>生成预测
        </el-button>
        <el-button @click="historyVisible = true">
          <el-icon><Clock /></el-icon>历史结果
        </el-button>
      </div>
    </div>

    <div class="panel filter-panel">
      <el-form inline class="filter-form" @submit.prevent>
        <el-form-item label="单位">
          <el-select v-model="filters.unitId" style="width: 210px" @change="onUnitChange">
            <el-option v-for="u in UNITS" :key="u.id" :label="u.name" :value="u.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="船舶">
          <el-select v-model="filters.shipId" clearable placeholder="全部船舶" style="width: 176px" @change="onShipChange">
            <el-option v-for="s in ships" :key="s.id" :label="s.name" :value="s.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="设备">
          <el-select v-model="filters.deviceId" clearable placeholder="全部设备" style="width: 178px">
            <el-option v-for="d in devices" :key="d.deviceId" :label="d.name" :value="d.deviceId" />
          </el-select>
        </el-form-item>
        <el-form-item label="备件类别">
          <el-select v-model="filters.category" clearable placeholder="全部类别" style="width: 130px">
            <el-option v-for="c in CATEGORIES" :key="c.key" :label="c.label" :value="c.key" />
          </el-select>
        </el-form-item>
        <el-form-item label="预测期间">
          <el-select v-model="filters.period" style="width: 140px">
            <el-option v-for="p in PERIODS" :key="p.key" :label="p.label" :value="p.key" />
          </el-select>
        </el-form-item>
        <el-form-item label="粒度">
          <el-radio-group v-model="filters.granularity" size="small">
            <el-radio-button v-for="g in GRANULARITY" :key="g.key" :label="g.key">{{ g.label }}</el-radio-button>
          </el-radio-group>
        </el-form-item>
        <div class="meta-line">
          <span class="meta-item"><span class="meta-label">数据截止</span>{{ TODAY_LABEL }}</span>
          <span class="meta-item"><span class="meta-label">模型版本</span>{{ MODEL_VERSION }}</span>
          <span class="meta-item"><span class="meta-label">口径</span>{{ unitName }} · 最近有效结果 {{ latestRun }}</span>
        </div>
      </el-form>
    </div>

    <div class="kpi-row">
      <div class="kpi-card" :class="{ active: kpiFilter === 'all' }" @click="kpiFilter = 'all'">
        <span class="kpi-label">预测覆盖备件数</span>
        <span class="kpi-num c-ok">{{ kpi.covered }}</span>
        <span class="kpi-sub">按备件编码统计 · 当前筛选范围</span>
      </div>
      <div class="kpi-card" :class="{ active: kpiFilter === 'need' }" @click="toggleKpi('need')">
        <span class="kpi-label">需核查备件数</span>
        <span class="kpi-num c-warn">{{ kpi.needCheck }}</span>
        <span class="kpi-sub">缺数 / 样本不足 / 计算失败</span>
      </div>
      <div class="kpi-card" :class="{ active: kpiFilter === 'gap' }" @click="toggleKpi('gap')">
        <span class="kpi-label">可能存在库存缺口</span>
        <span class="kpi-num c-danger">{{ kpi.gap }}</span>
        <span class="kpi-sub">预测量 &gt; 可用库存（按编码）</span>
      </div>
    </div>

    <div class="panel main-panel">
      <el-table :data="rows" stripe height="calc(100vh - 470px)" class="sfo-table" empty-text="当前筛选条件下暂无预测结果">
        <el-table-column prop="code" label="备件编码" width="116" fixed>
          <template #default="{ row }">
            <span class="code">{{ row.code }}</span>
          </template>
        </el-table-column>
        <el-table-column label="名称规格" min-width="172">
          <template #default="{ row }">
            <div class="name">{{ row.name }}</div>
            <div class="spec">{{ row.spec }}</div>
          </template>
        </el-table-column>
        <el-table-column prop="unit" label="单位" width="54" />
        <el-table-column label="适配设备" min-width="150">
          <template #default="{ row }">
            <div class="dev" v-for="d in row.devices.slice(0, 2)" :key="d.shipId + d.deviceId">{{ d.name }}</div>
            <span v-if="row.devices.length > 2" class="more">+{{ row.devices.length - 2 }} 台</span>
          </template>
        </el-table-column>
        <el-table-column label="历史用量" width="80" align="right">
          <template #default="{ row }">{{ row.historyQty }} {{ row.unit }}</template>
        </el-table-column>
        <el-table-column label="预测量" width="84" align="right">
          <template #default="{ row }">
            <b class="fore">{{ row.forecastQty }}</b> {{ row.unit }}
          </template>
        </el-table-column>
        <el-table-column label="预测区间" width="112" align="right">
          <template #default="{ row }">
            <span v-if="row.range">{{ row.rangeText }}</span>
            <span v-else class="muted">方法不支持区间</span>
          </template>
        </el-table-column>
        <el-table-column label="建议更换时间" width="112">
          <template #default="{ row }">
            <span :class="{ 'due-empty': row.replaceBy === '—' }">{{ row.replaceBy }}</span>
          </template>
        </el-table-column>
        <el-table-column label="可用库存 / 库存时点" width="160">
          <template #default="{ row }">
            <div>
              <span v-if="row.stock === null" class="stock-none">待核实</span>
              <span v-else class="stock-val">{{ row.stock }} {{ row.unit }}</span>
              <span v-if="row.stock !== null && !row.stockComparable" class="stock-tag">仅参考</span>
            </div>
            <div class="stock-at">{{ row.stockAt }}</div>
          </template>
        </el-table-column>
        <el-table-column label="质量状态" width="106">
          <template #default="{ row }">
            <el-tag size="small" :type="QUALITY[row.quality].type" effect="light">{{ QUALITY[row.quality].label }}</el-tag>
            <div v-if="row.quality === 'confirmed'" class="tag-sub">已确认备货 {{ confirmedQtyOf(row) }}</div>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="152" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="openDetail(row.id)">查看依据</el-button>
            <el-button
              v-if="canReview && row.quality !== 'confirmed'"
              link
              type="primary"
              :disabled="row.quality === 'running' || row.quality === 'failed'"
              @click="openConfirm(row.id)"
            >
              提交确认
            </el-button>
          </template>
        </el-table-column>
      </el-table>
      <div class="table-foot">
        <span>共 {{ rows.length }} 条 · 已确认 {{ confirmedCount }} 条 · 生成物资需求参考 {{ quoteCount }} 条</span>
        <span class="muted">预测量为{{ periodLabel }}口径；区间仅回归方法提供</span>
      </div>
    </div>

    <!-- 详情抽屉：查看依据 -->
    <el-drawer v-model="detailVisible" :size="'64%'" :with-header="false" class="sfo-drawer" @close="closeDetail">
      <div v-if="detail" class="drawer-inner">
        <div class="d-head">
          <div>
            <div class="d-title">{{ detail.name }} <span class="d-code">{{ detail.code }}</span></div>
            <div class="d-sub">{{ detail.spec }} · {{ detail.unitName }} · {{ periodLabel }} · 模型 {{ MODEL_VERSION }}</div>
          </div>
          <div class="d-head-right">
            <el-tag size="small" :type="QUALITY[detail.quality].type" effect="light">{{ QUALITY[detail.quality].label }}</el-tag>
            <el-button link type="primary" @click="closeDetail">关闭</el-button>
          </div>
        </div>

        <div class="d-metrics">
          <div class="dm" :class="{ strong: true }">
            <span class="dm-label">预计消耗量</span>
            <span class="dm-val">{{ detail.forecastQty }} {{ detail.unit }}</span>
            <span class="dm-sub">{{ detail.hasRange && detail.range ? '区间 ' + detail.rangeText : '该预测方法不提供区间' }}</span>
          </div>
          <div class="dm">
            <span class="dm-label">经确认备货量</span>
            <span class="dm-val">{{ detail.confirmedQty ?? '—' }}{{ detail.confirmedQty !== null ? ' ' + detail.unit : '' }}</span>
            <span class="dm-sub">{{ detail.confirmedQty !== null ? '确认人 ' + detail.confirmedBy + ' · ' + detail.confirmedAt : '尚未确认，按预测草稿计' }}</span>
          </div>
          <div class="dm">
            <span class="dm-label">库存缺口</span>
            <span class="dm-val" :class="gapClass">{{ gapText }}</span>
            <span class="dm-sub">口径：{{ gapBasis }}</span>
          </div>
        </div>

        <div class="d-alert" v-if="detail.missing">
          <div class="da-title"><el-icon><Warning /></el-icon>缺数：{{ detail.missing.reason }}</div>
          <div class="da-line">影响月份：{{ detail.missing.months.join('、') }} · 缺少字段：{{ detail.missing.fields.join('、') }} · 记录时间：{{ detail.missing.at }}</div>
          <div class="da-actions">
            <el-button size="small" type="primary" @click="doRecompute">补充资料后重算</el-button>
            <el-button size="small" @click="showSource">查看来源记录</el-button>
          </div>
        </div>

        <div class="d-alert" v-if="detail.sparse">
          <div class="da-title"><el-icon><Warning /></el-icon>历史不足：{{ detail.sparse.reason }}</div>
          <div class="da-line">实际覆盖 {{ detail.sparse.coveredMonths }} 个月 · 缺失月份：{{ detail.sparse.missingMonths.join('、') }}</div>
          <div class="da-actions">
            <el-button size="small" type="primary" @click="doRecompute">补充资料后重算</el-button>
            <el-button size="small" @click="showSource">查看来源记录</el-button>
          </div>
        </div>

        <div class="d-alert" v-if="detail.failed">
          <div class="da-title"><el-icon><CircleClose /></el-icon>计算失败：{{ detail.failed.reason }}</div>
          <div class="da-line">失败时间：{{ detail.failed.at }} · 既有确认结果不受影响，可继续查看</div>
          <div class="da-actions">
            <el-button size="small" type="primary" @click="doRetry">重试预测</el-button>
            <el-button size="small" @click="showSource">查看来源记录</el-button>
          </div>
        </div>

        <div class="d-alert" v-if="detail.run">
          <div class="da-title"><el-icon><Loading /></el-icon>模型运行中 · 批次 {{ detail.run.batchNo }}</div>
          <el-progress :percentage="detail.run.progress" :stroke-width="8" style="margin: 8px 0 4px" />
          <div class="da-line">{{ detail.run.step }}</div>
        </div>

        <div class="d-alert manual" v-if="detail.manual">
          <div class="da-title"><el-icon><EditPen /></el-icon>人工估算</div>
          <div class="da-line">估算依据：{{ detail.manual.basis }}</div>
          <div class="da-line">编制人：{{ detail.manual.by }} · 确认时间：{{ detail.manual.at }}</div>
        </div>

        <div class="d-sec">
          <div class="d-sec-head">
            <h4>消耗趋势</h4>
            <div class="d-sec-actions">
              <el-radio-group v-model="detailGranularity" size="small" @change="renderChart">
                <el-radio-button v-for="g in GRANULARITY" :key="g.key" :label="g.key">{{ g.label }}</el-radio-button>
              </el-radio-group>
              <el-button link type="primary" @click="showSource"><el-icon><Document /></el-icon>来源记录</el-button>
            </div>
          </div>
          <div ref="chartEl" class="d-chart"></div>
          <div class="d-legend">
            <span><i class="lg lg-his"></i>历史实耗</span>
            <span><i class="lg lg-fore"></i>预测量（虚线）</span>
            <span v-if="detail.hasRange"><i class="lg lg-band"></i>预测区间</span>
          </div>
          <div class="muted small" v-if="!detail.hasRange">该预测方法不提供区间，图中仅展示预测虚线。</div>
        </div>

        <div class="d-sec">
          <div class="d-sec-head">
            <h4>按月明细</h4>
            <span class="muted small">领用 / 退库 / 实际耗用 / 相关维保 / 运行小时</span>
          </div>
          <el-table :data="monthly" size="small" border max-height="260">
            <el-table-column prop="label" label="月份" width="96" />
            <el-table-column prop="issued" label="领用" width="78" align="right">
              <template #default="{ row }">{{ row.issued === null ? '—' : row.issued }}</template>
            </el-table-column>
            <el-table-column prop="returned" label="退库" width="78" align="right">
              <template #default="{ row }">{{ row.returned === null ? '—' : row.returned }}</template>
            </el-table-column>
            <el-table-column label="实际耗用" width="96" align="right">
              <template #default="{ row }">
                <b :class="{ fore: row.forecast }">{{ row.used === null ? '—' : row.used }}</b>
                <span v-if="row.forecast" class="tag-sub">预测</span>
              </template>
            </el-table-column>
            <el-table-column prop="maint" label="相关维保" width="96" align="right" />
            <el-table-column prop="hours" label="运行小时" width="96" align="right" />
          </el-table>
        </div>

        <div class="d-sec">
          <el-tabs v-model="detailTab">
            <el-tab-pane label="适配设备" name="devices">
              <div class="dev-list">
                <div class="dev-item" v-for="d in detail.devices" :key="d.shipId + d.deviceId">
                  <span class="dev-dot" />
                  <span class="dev-name">{{ d.name }}</span>
                  <span class="muted small">{{ d.shipName }} · {{ d.deviceId }}</span>
                </div>
              </div>
            </el-tab-pane>
            <el-tab-pane label="历史结果" name="history">
              <el-table :data="detailHistory" size="small" border max-height="220">
                <el-table-column prop="batchNo" label="批次号" width="196" />
                <el-table-column prop="at" label="生成时间" width="150" />
                <el-table-column prop="model" label="模型版本" width="128" />
                <el-table-column prop="count" label="备件数" width="82" align="right" />
                <el-table-column prop="operator" label="发起人" width="96" />
                <el-table-column prop="status" label="状态" min-width="80" />
              </el-table>
            </el-tab-pane>
          </el-tabs>
        </div>

        <div class="d-foot">
          <div class="df-left">
            <span v-if="detail.quote" class="quote-ok">
              <el-icon><Link /></el-icon>已引用：物资需求 {{ detail.quote.no }} · {{ detail.quote.qty }} {{ detail.unit }} · {{ detail.quote.at }}
            </span>
            <span v-else-if="detail.quality !== 'confirmed'" class="muted small">未确认前不进入物资需求参考；当前为「预测草稿」口径</span>
          </div>
          <div class="df-right">
            <el-button v-if="canReview && detail.quality !== 'confirmed'" type="primary" @click="openConfirm(detail.id)">提交确认</el-button>
            <el-button v-if="canReview && detail.quality === 'confirmed' && !detail.quote" @click="openRequirement">提交物资需求参考</el-button>
            <el-button v-if="detail.quote" disabled>已引用物资需求</el-button>
          </div>
        </div>
      </div>
    </el-drawer>

    <!-- 确认弹窗 -->
    <el-dialog v-model="confirmVisible" title="提交预测确认" width="620px" append-to-body>
      <div v-if="confirmTarget" class="cf-body">
        <div class="cf-head">
          <b>{{ confirmTarget.name }}</b>
          <span class="muted">{{ confirmTarget.code }} · {{ confirmTarget.spec }}</span>
        </div>
        <el-form label-width="104px" class="cf-form">
          <el-form-item label="适配设备">
            <el-select v-model="confirmForm.deviceKey" multiple style="width: 100%">
              <el-option v-for="d in confirmTarget.devices" :key="d.shipId + d.deviceId" :label="d.name" :value="d.shipId + '|' + d.deviceId" />
            </el-select>
          </el-form-item>
          <el-form-item label="预测量">
            <el-input-number v-model="confirmForm.qty" :min="0" :step="1" />
            <span class="unit">{{ confirmTarget.unit }}</span>
            <span class="muted small" style="margin-left: 10px">预测区间 {{ confirmTarget.rangeText }}</span>
          </el-form-item>
          <el-form-item label="优先级">
            <el-radio-group v-model="confirmForm.priority" size="small">
              <el-radio-button v-for="p in PRIORITIES" :key="p.key" :label="p.key">{{ p.label }}</el-radio-button>
            </el-radio-group>
          </el-form-item>
          <el-form-item label="库存快照">
            <span>{{ confirmTarget.stock === null ? '待核实（无有效库存来源）' : confirmTarget.stock + ' ' + confirmTarget.unit }}</span>
            <span class="muted small" style="margin-left: 8px">{{ confirmTarget.stockAt }} · {{ confirmTarget.stockSource || '无来源' }}</span>
          </el-form-item>
          <el-form-item label="确认意见">
            <el-input v-model="confirmForm.note" type="textarea" :rows="3" maxlength="120" show-word-limit placeholder="可填写备货口径、替代件等说明" />
          </el-form-item>
        </el-form>
      </div>
      <template #footer>
        <el-button @click="confirmVisible = false">取消</el-button>
        <el-button type="primary" @click="doConfirm">确认预测</el-button>
      </template>
    </el-dialog>

    <!-- 物资需求参考弹窗 -->
    <el-dialog v-model="reqVisible" title="提交物资需求参考" width="560px" append-to-body>
      <div v-if="detail" class="req-body">
        <el-alert type="info" :closable="false" show-icon
          title="物资需求参考会携带预测来源编号提交，采购侧据此可回溯到本次预测确认版本。" />
        <div class="req-row"><span>备件</span><b>{{ detail.name }}（{{ detail.code }}）</b></div>
        <div class="req-row"><span>经确认备货量</span><b>{{ detail.confirmedQty }} {{ detail.unit }}</b></div>
        <div class="req-row"><span>来源编号</span><b>SPF-{{ detail.code }}-{{ TODAY.replace(/-/g, '') }}</b></div>
        <div class="req-row"><span>库存快照</span><span>{{ detail.stock === null ? '待核实' : detail.stock + ' ' + detail.unit }} · {{ detail.stockAt }}</span></div>
      </div>
      <template #footer>
        <el-button @click="reqVisible = false">取消</el-button>
        <el-button type="primary" @click="doSubmitRequirement">提交</el-button>
      </template>
    </el-dialog>

    <!-- 历史结果 -->
    <el-dialog v-model="historyVisible" title="历史预测结果" width="860px" append-to-body>
      <el-table :data="runs" size="small" border max-height="420">
        <el-table-column prop="batchNo" label="批次号" width="208" />
        <el-table-column prop="at" label="生成时间" width="152" />
        <el-table-column prop="scope" label="范围" min-width="220" show-overflow-tooltip />
        <el-table-column prop="model" label="模型版本" width="130" />
        <el-table-column prop="count" label="备件数" width="84" align="right" />
        <el-table-column prop="operator" label="发起人" width="96" />
        <el-table-column prop="status" label="状态" width="84" />
      </el-table>
    </el-dialog>

    <!-- 来源记录 -->
    <el-dialog v-model="sourceVisible" title="来源记录" width="640px" append-to-body>
      <el-table :data="sources" size="small" border>
        <el-table-column prop="label" label="来源" width="150" />
        <el-table-column prop="value" label="说明" min-width="320" />
      </el-table>
      <div class="rule-box">
        <div class="rb-title">口径与规则</div>
        <div class="rb-row" v-for="r in rules" :key="r.label"><span>{{ r.label }}</span><span>{{ r.value }}</span></div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'
import * as echarts from 'echarts'
import {
  CATEGORIES, GRANULARITY, METHODS, MODEL_VERSION, PERIODS, PRIORITIES, QUALITY, SHIPS, TODAY, TODAY_LABEL, UNITS,
  confirmPart, deviceOptions, historyResults, kpis, listRows, monthlyRows, partDetail, quotesOf, recomputePart,
  resetMock, retryPart, ruleCatalog, runForecast, seriesOf, sourcesOf, submitRequirement, tickRun
} from '../mock/spare-forecast'
import { currentUser, permissions } from '../mock/tech-status-eval'

const perm = permissions()
const canReview = computed(() => perm.review)

const filters = reactive({
  unitId: 'u-main',
  shipId: '',
  deviceId: '',
  category: '',
  period: '3m',
  granularity: 'month'
})
const kpiFilter = ref('all')
const rev = ref(0)
const detailVisible = ref(false)
const detailGranularity = ref('month')
const detailTab = ref('devices')
const openId = ref('')
const chartEl = ref(null)
let chart = null
const running = ref(false)
const historyVisible = ref(false)
const sourceVisible = ref(false)
const confirmVisible = ref(false)
const reqVisible = ref(false)
const confirmTarget = ref(null)
const confirmForm = reactive({ deviceKey: [], qty: 0, priority: 'normal', note: '' })
let runTimer = null

// 模型运行进度：不依赖抽屉是否打开，页面上持续推进到完成
function watchRun(id) {
  clearTimeout(runTimer)
  const step = () => {
    const p = tickRun(id)
    rev.value += 1
    if (p && p.run) runTimer = setTimeout(step, 700)
  }
  runTimer = setTimeout(step, 700)
}

const ships = computed(() => SHIPS.filter((s) => !filters.unitId || s.unit === unitName.value || s.id === 's-measure'))
const devices = computed(() => deviceOptions(filters.shipId))
const unitName = computed(() => (UNITS.find((u) => u.id === filters.unitId) || UNITS[0]).name)
const periodLabel = computed(() => (PERIODS.find((p) => p.key === filters.period) || PERIODS[0]).label)

const rowList = computed(() => {
  rev.value
  return listRows({ ...filters })
})
const rows = computed(() => {
  const list = rowList.value
  if (kpiFilter.value === 'need') return list.filter((r) => ['need', 'insufficient', 'failed'].includes(r.quality))
  if (kpiFilter.value === 'gap') return list.filter((r) => r.stock !== null && r.forecastQty > 0 && r.stock < r.forecastQty)
  return list
})
const kpi = computed(() => {
  rev.value
  return kpis(listRows({ ...filters }))
})
const confirmedCount = computed(() => listRows({ ...filters }).filter((r) => r.quality === 'confirmed').length)
const quoteCount = computed(() => quotesOf().length)
const runs = computed(() => {
  rev.value
  return historyResults()
})
const latestRun = computed(() => (runs.value[0] ? runs.value[0].at : '—'))
const rules = computed(() => ruleCatalog())

const detail = computed(() => {
  rev.value
  return openId.value ? partDetail(openId.value) : null
})
const monthly = computed(() => {
  rev.value
  return openId.value ? monthlyRows(openId.value, detailGranularity.value) : []
})
const detailHistory = computed(() => {
  rev.value
  return detail.value ? historyResults(detail.value.id) : []
})
const sources = computed(() => {
  rev.value
  return detail.value ? sourcesOf(detail.value.id) : []
})

const gapValue = computed(() => {
  if (!detail.value) return null
  const baseQty = detail.value.confirmedQty !== null ? detail.value.confirmedQty : detail.value.forecastQty
  if (detail.value.stock === null) return null
  return baseQty - detail.value.stock
})
const gapText = computed(() => {
  if (!detail.value) return '—'
  if (detail.value.stock === null) return '待核实'
  const v = gapValue.value
  if (v > 0) return '缺 ' + v + ' ' + detail.value.unit
  return '可覆盖'
})
const gapClass = computed(() => {
  if (!detail.value || detail.value.stock === null) return 'muted'
  return gapValue.value > 0 ? 'c-danger' : 'c-ok'
})
const gapBasis = computed(() => {
  if (!detail.value) return ''
  if (detail.value.stock === null) return '可用库存无有效来源，按「待核实」处理，不计缺口'
  const who = detail.value.confirmedQty !== null ? '经确认备货量' : '预测量（未确认，按草稿计）'
  return who + ' − 可用库存（' + detail.value.stockAt + (detail.value.stockComparable ? '' : '，非当日快照') + '）'
})

function confirmedQtyOf(row) {
  const d = partDetail(row.id)
  return d && d.confirmedQty !== null ? d.confirmedQty + ' ' + d.unit : '—'
}

function onUnitChange() {
  filters.shipId = ''
  filters.deviceId = ''
}
function onShipChange() {
  filters.deviceId = ''
}
function toggleKpi(k) {
  kpiFilter.value = kpiFilter.value === k ? 'all' : k
}

function doForecast() {
  if (running.value) return
  running.value = true
  const scope = unitName.value + ' · ' + (filters.shipId ? shipNameOf(filters.shipId) : '全部船舶') + ' · ' + periodLabel.value
  setTimeout(() => {
    const run = runForecast(scope)
    rev.value += 1
    running.value = false
    ElMessage.success('已生成预测 · 批次 ' + run.batchNo)
    if (openId.value && detailVisible.value) refreshOpen()
  }, 700)
}
function shipNameOf(id) {
  const s = SHIPS.find((x) => x.id === id)
  return s ? s.name : ''
}

function openDetail(id) {
  openId.value = id
  detailVisible.value = true
  detailTab.value = 'devices'
  refreshOpen()
}
function refreshOpen() {
  rev.value += 1
  nextTick(() => {
    renderChart()
    const d = detail.value
    if (d && d.run) watchRun(d.id)
  })
}
function closeDetail() {
  detailVisible.value = false
  openId.value = ''
  if (chart) {
    chart.dispose()
    chart = null
  }
}

function renderChart() {
  if (!chartEl.value || !detail.value) return
  const s = seriesOf(detail.value.id, detailGranularity.value)
  if (chart && chart.getDom() !== chartEl.value) {
    chart.dispose()
    chart = null
  }
  if (!chart) chart = echarts.init(chartEl.value)
  const bandLo = s.band.map((v, i) => (v === null || s.forecast[i] === null ? null : Math.max(0, s.forecast[i] - Math.round(v / 2))))
  const bandDiff = s.band.map((v, i) => (v === null || s.forecast[i] === null ? null : Math.round(v)))
  chart.setOption(
    {
      grid: { left: 8, right: 16, top: 24, bottom: 8, containLabel: true },
      tooltip: { trigger: 'axis' },
      xAxis: { type: 'category', data: s.labels, axisLabel: { fontSize: 10, color: '#8a99ad', hideOverlap: true }, axisLine: { lineStyle: { color: '#e3eaf5' } } },
      yAxis: { type: 'value', name: detail.value.unit, nameTextStyle: { color: '#8a99ad', fontSize: 11 }, axisLabel: { fontSize: 11, color: '#8a99ad' }, splitLine: { lineStyle: { color: '#eef2f8' } } },
      series: [
        { name: '区间下限', type: 'line', stack: 'band', data: bandLo, symbol: 'none', lineStyle: { opacity: 0 }, areaStyle: { opacity: 0 }, silent: true },
        { name: '预测区间', type: 'line', stack: 'band', data: bandDiff, symbol: 'none', lineStyle: { opacity: 0 }, areaStyle: { color: 'rgba(0,111,255,0.18)' }, silent: true },
        { name: '历史实耗', type: 'line', data: s.history, symbol: 'circle', symbolSize: 5, connectNulls: false, lineStyle: { color: '#006fff', width: 2 }, itemStyle: { color: '#006fff' } },
        { name: '预测量', type: 'line', data: s.forecast, symbol: 'circle', symbolSize: 5, connectNulls: false, lineStyle: { color: '#01b27b', width: 2, type: 'dashed' }, itemStyle: { color: '#01b27b' } }
      ]
    },
    true
  )
  chart.resize()
}

function showSource() {
  sourceVisible.value = true
}

function openConfirm(id) {
  const d = partDetail(id)
  if (!d) return
  confirmTarget.value = d
  confirmForm.deviceKey = d.devices.map((x) => x.shipId + '|' + x.deviceId)
  confirmForm.qty = d.forecastQty
  confirmForm.priority = d.priority || 'normal'
  confirmForm.note = ''
  confirmVisible.value = true
}
function doConfirm() {
  const t = confirmTarget.value
  if (!t) return
  confirmPart(t.id, {
    qty: confirmForm.qty,
    priority: confirmForm.priority,
    note: confirmForm.note,
    by: currentUser().name
  })
  confirmVisible.value = false
  rev.value += 1
  refreshOpen()
  ElMessage.success('预测已确认 · 经确认备货量 ' + confirmForm.qty + ' ' + t.unit)
}
function openRequirement() {
  reqVisible.value = true
}
function doSubmitRequirement() {
  if (!detail.value) return
  const q = submitRequirement(detail.value.id, { qty: detail.value.confirmedQty, by: currentUser().name })
  reqVisible.value = false
  rev.value += 1
  refreshOpen()
  ElMessage.success('已生成物资需求参考 ' + q.no + '（来源 SPF-' + detail.value.code + '）')
}
function doRecompute() {
  if (!detail.value) return
  recomputePart(detail.value.id)
  rev.value += 1
  watchRun(detail.value.id)
  refreshOpen()
  ElMessage.success('已提交重算，补齐资料后重新生成预测')
}
function doRetry() {
  if (!detail.value) return
  retryPart(detail.value.id)
  rev.value += 1
  watchRun(detail.value.id)
  refreshOpen()
  ElMessage.success('已重新提交模型运行')
}

onMounted(() => {
  rev.value += 1
  rowList.value.forEach((r) => {
    if (r.quality === 'running') watchRun(r.id)
  })
})

onBeforeUnmount(() => {
  clearTimeout(runTimer)
  if (chart) {
    chart.dispose()
    chart = null
  }
})

// 便于原型演示时重置种子
if (typeof window !== 'undefined') {
  window.__spareForecastReset = resetMock
}
</script>

<style scoped>
.sfo-page { display: flex; flex-direction: column; gap: 12px; }
.crumb { margin-bottom: 2px; }
.crumb :deep(.el-breadcrumb__inner) { color: #6b7f99; font-size: 12px; }
.page-head { display: flex; align-items: flex-start; gap: 16px; }
.page-head h3 { margin: 0 0 4px; font-size: 20px; color: #1845a0; }
.page-head .sub { margin: 0; color: #7c8da6; font-size: 12px; }
.head-actions { margin-left: auto; display: flex; gap: 8px; }

.filter-panel { padding: 12px 16px 4px; }
.filter-form :deep(.el-form-item) { margin-bottom: 8px; margin-right: 12px; }
.filter-form :deep(.el-form-item__label) { font-size: 12px; color: #5b6f8a; }
.meta-line { display: flex; flex-wrap: wrap; gap: 16px; padding: 2px 0 8px; font-size: 12px; color: #6b7f99; }
.meta-label { color: #96a6bb; margin-right: 6px; }

.kpi-row { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; }
.kpi-card { text-align: left; background: #fff; border: 1px solid #e8eef7; border-radius: 6px; padding: 12px 16px; cursor: pointer; display: flex; flex-direction: column; gap: 2px; transition: border-color .15s; }
.kpi-card:hover { border-color: #b9d3ff; }
.kpi-card.active { border-color: #006fff; box-shadow: 0 0 0 1px #006fff inset; }
.kpi-label { font-size: 12px; color: #5b6f8a; }
.kpi-num { font-size: 24px; font-weight: 700; line-height: 1.1; }
.kpi-sub { font-size: 11px; color: #9aa9bd; }
.c-ok { color: #01b27b; }
.c-warn { color: #e6a23c; }
.c-danger { color: #f56c6c; }

.main-panel { padding: 8px 16px 12px; }
.code { font-family: Consolas, monospace; font-size: 12px; color: #1845a0; }
.name { color: #1f2d3d; }
.spec { font-size: 11px; color: #8a99ad; }
.dev { font-size: 12px; color: #33475e; line-height: 1.5; }
.more { font-size: 11px; color: #8a99ad; }
.fore { color: #01b27b; }
.muted { color: #9aa9bd; }
.small { font-size: 11px; }
.due-empty { color: #9aa9bd; }
.stock-none { color: #e6a23c; font-weight: 600; }
.stock-val { color: #1f2d3d; }
.stock-tag { margin-left: 6px; font-size: 10px; color: #b07b12; background: #fdf6e3; border-radius: 8px; padding: 0 5px; }
.stock-at { font-size: 11px; color: #9aa9bd; }
.tag-sub { font-size: 10px; color: #8a99ad; }
.table-foot { display: flex; justify-content: space-between; padding-top: 8px; font-size: 12px; color: #5b6f8a; }

.drawer-inner { padding: 18px 22px 8px; display: flex; flex-direction: column; gap: 14px; }
.d-head { display: flex; align-items: flex-start; gap: 12px; }
.d-title { font-size: 18px; color: #1845a0; font-weight: 700; }
.d-code { font-size: 12px; color: #8a99ad; font-weight: 400; margin-left: 6px; font-family: Consolas, monospace; }
.d-sub { font-size: 12px; color: #7c8da6; margin-top: 4px; }
.d-head-right { margin-left: auto; display: flex; align-items: center; gap: 10px; }
.d-metrics { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
.dm { background: #f7faff; border: 1px solid #e8eef7; border-radius: 6px; padding: 10px 12px; display: flex; flex-direction: column; gap: 3px; }
.dm.strong { background: #f0f7ff; border-color: #cfe2ff; }
.dm-label { font-size: 12px; color: #5b6f8a; }
.dm-val { font-size: 20px; font-weight: 700; color: #1f2d3d; }
.dm-sub { font-size: 11px; color: #8a99ad; }
.d-alert { border: 1px solid #f6e3c2; background: #fffaf1; border-radius: 6px; padding: 10px 12px; }
.d-alert.manual { border-color: #dbe6f7; background: #f7faff; }
.da-title { display: flex; align-items: center; gap: 6px; color: #8a5b00; font-size: 13px; font-weight: 600; }
.da-line { color: #6b7f99; font-size: 12px; margin-top: 4px; }
.da-actions { margin-top: 8px; display: flex; gap: 8px; }
.d-sec { border-top: 1px dashed #e8eef7; padding-top: 12px; }
.d-sec-head { display: flex; align-items: center; gap: 12px; }
.d-sec-head h4 { margin: 0; font-size: 14px; color: #1845a0; }
.d-sec-actions { margin-left: auto; display: flex; align-items: center; gap: 12px; }
.d-chart { width: 100%; height: 240px; margin-top: 8px; }
.d-legend { display: flex; gap: 16px; font-size: 12px; color: #6b7f99; }
.lg { display: inline-block; width: 14px; height: 3px; border-radius: 2px; margin-right: 5px; vertical-align: 2px; }
.lg-his { background: #006fff; }
.lg-fore { background: repeating-linear-gradient(90deg, #01b27b 0 4px, transparent 4px 8px); }
.lg-band { background: rgba(0,111,255,0.18); height: 10px; vertical-align: -1px; }
.dev-list { display: flex; flex-direction: column; gap: 8px; padding: 4px 0; }
.dev-item { display: flex; align-items: center; gap: 8px; }
.dev-dot { width: 6px; height: 6px; border-radius: 50%; background: #006fff; }
.dev-name { font-size: 13px; color: #1f2d3d; }
.d-foot { display: flex; align-items: center; gap: 12px; border-top: 1px solid #e8eef7; padding: 12px 0 16px; }
.df-left { flex: 1; }
.df-right { display: flex; gap: 8px; }
.quote-ok { display: inline-flex; align-items: center; gap: 6px; color: #01b27b; font-size: 12px; }

.cf-body { display: flex; flex-direction: column; gap: 8px; }
.cf-head { display: flex; align-items: baseline; gap: 8px; }
.cf-head b { font-size: 15px; color: #1845a0; }
.cf-form { margin-top: 6px; }
.cf-form .unit { margin-left: 6px; color: #5b6f8a; }
.req-body { display: flex; flex-direction: column; gap: 10px; }
.req-row { display: flex; gap: 12px; font-size: 13px; }
.req-row > span:first-child { width: 110px; color: #6b7f99; }
.rule-box { margin-top: 12px; border-top: 1px dashed #e8eef7; padding-top: 10px; }
.rb-title { font-weight: 600; color: #1845a0; font-size: 13px; margin-bottom: 6px; }
.rb-row { display: flex; gap: 12px; font-size: 12px; color: #5b6f8a; padding: 3px 0; }
.rb-row > span:first-child { width: 120px; color: #8a99ad; }
</style>
