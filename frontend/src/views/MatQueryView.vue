<template>
  <div class="page-wrap mq-page" v-loading="bootLoading">
    <el-breadcrumb separator="/" class="crumb">
      <el-breadcrumb-item>航道养护尺度动态管理</el-breadcrumb-item>
      <el-breadcrumb-item>养护物资器材管理</el-breadcrumb-item>
      <el-breadcrumb-item>物资查询统计</el-breadcrumb-item>
    </el-breadcrumb>

    <div class="page-head">
      <div class="ph-main">
        <h3>物资查询统计</h3>
        <div class="sub">
          库存快照 / 期间收发 / 消耗趋势统一口径 · 查询后条件、统计时点一并固定，指标、图表、明细与导出共用同一快照
          <span v-if="dataError" class="data-warn">· {{ dataError }}</span>
        </div>
      </div>
      <div class="head-actions">
        <el-button type="primary" :icon="Download" :disabled="!snap" @click="openExport">导出</el-button>
      </div>
    </div>

    <!-- 1. 查询条件 -->
    <div class="panel filter-panel">
      <el-tabs v-model="f.mode" class="mode-tabs" @tab-change="onModeChange">
        <el-tab-pane v-for="m in MODES" :key="m.key" :label="m.label" :name="m.key" />
      </el-tabs>

      <div class="mode-line">
        <template v-if="f.mode === 'snapshot'">
          <span class="mode-label">截至时间</span>
          <el-date-picker
            v-model="f.asOf"
            type="date"
            value-format="YYYY-MM-DD"
            :clearable="false"
            placeholder="选择日期"
            style="width: 168px"
          />
          <span class="mode-hint">取该日结束时的库存余额，快照含批次与库位</span>
        </template>
        <template v-else>
          <span class="mode-label">统计期间</span>
          <el-date-picker
            v-model="range"
            type="daterange"
            value-format="YYYY-MM-DD"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            unlink-panels
            :clearable="false"
            style="width: 252px"
          />
          <span class="mode-label">统计粒度</span>
          <el-radio-group v-model="f.gran" size="small">
            <el-radio-button v-for="g in GRANULARITY" :key="g" :label="g">{{ g }}</el-radio-button>
          </el-radio-group>
          <span class="mode-hint">
            {{ f.mode === 'period' ? '期初取窗口内首条流水变动前、期末取末条变动后，逐批次核算' : '只统计已确认的消耗核销，缺资料的时段留空不补零' }}
          </span>
        </template>
      </div>
      <div v-if="errors.date" class="f-err">{{ errors.date }}</div>

      <div class="f-line">
        <el-form :inline="true" class="f-form" @submit.prevent>
          <el-form-item label="品类">
            <el-select v-model="f.cat1" clearable placeholder="全部" style="width: 148px">
              <el-option v-for="c in catOptions" :key="c" :label="c" :value="c" />
            </el-select>
          </el-form-item>
          <el-form-item label="名称/型号">
            <el-input v-model="f.keyword" clearable placeholder="编码 / 名称 / 规格型号" style="width: 196px" @keyup.enter="runQuery" />
          </el-form-item>
          <el-form-item label="仓库">
            <el-select v-model="f.warehouse" clearable placeholder="全部" style="width: 140px">
              <el-option v-for="w in whOptions" :key="w" :label="w" :value="w" />
            </el-select>
          </el-form-item>
          <el-form-item label="库位">
            <el-select v-model="f.location" clearable filterable allow-create placeholder="全部" style="width: 132px">
              <el-option v-for="l in locOptions" :key="l" :label="l" :value="l" />
            </el-select>
          </el-form-item>
        </el-form>
        <div class="f-actions">
          <el-button @click="resetFilters">重置</el-button>
          <el-button type="primary" :icon="Search" @click="runQuery">查询</el-button>
        </div>
      </div>

      <div v-show="advOpen" class="f-line adv-line">
        <el-form :inline="true" class="f-form" @submit.prevent>
          <el-form-item label="状态">
            <el-select v-model="f.status" style="width: 104px">
              <el-option v-for="s in STATUS_OPTIONS" :key="s" :label="s" :value="s" />
            </el-select>
          </el-form-item>
          <el-form-item label="有效期">
            <el-select v-model="f.expiry" style="width: 128px">
              <el-option v-for="e in EXPIRY_OPTIONS" :key="e" :label="e" :value="e" />
            </el-select>
          </el-form-item>
          <el-form-item label="库存下限">
            <el-input-number v-model="f.qtyMin" :min="0" :step="1" controls-position="right" placeholder="不限" style="width: 116px" />
          </el-form-item>
          <el-form-item label="库存上限" :error="errors.qty">
            <el-input-number v-model="f.qtyMax" :min="0" :step="1" controls-position="right" placeholder="不限" style="width: 116px" />
          </el-form-item>
          <el-form-item label="使用部门">
            <el-select v-model="f.dept" clearable filterable placeholder="全部" style="width: 148px">
              <el-option v-for="d in deptOptions" :key="d" :label="d" :value="d" />
            </el-select>
          </el-form-item>
          <el-form-item label="船舶">
            <el-select v-model="f.ship" clearable filterable placeholder="全部" style="width: 168px">
              <el-option v-for="v in shipOptions" :key="v" :label="v" :value="v" />
            </el-select>
          </el-form-item>
          <el-form-item label="航段">
            <el-select v-model="f.segment" clearable filterable placeholder="全部" style="width: 168px">
              <el-option v-for="s in segOptions" :key="s" :label="s" :value="s" />
            </el-select>
          </el-form-item>
        </el-form>
      </div>

      <div class="f-more">
        <el-button link type="primary" @click="advOpen = !advOpen">
          {{ advOpen ? '收起高级条件' : '展开高级条件' }}
        </el-button>
        <span class="f-hint">
          状态与有效期按档案口径过滤；船舶/航段取自主数据，按「作业对象」文本匹配，演示单据未登记时自然为空
        </span>
      </div>
    </div>

    <div v-if="bootError" class="panel state-block">
      <el-icon class="st-icon"><Warning /></el-icon>
      <p>{{ bootError }}</p>
      <el-button type="primary" @click="bootstrap">重新加载</el-button>
    </div>

    <template v-else>
      <!-- 已应用条件 -->
      <div v-if="snap" class="applied-bar">
        <span class="ap-label">已应用条件</span>
        <el-tag
          v-for="t in appliedTags"
          :key="t.key"
          class="cond-tag"
          closable
          effect="plain"
          @close="removeTag(t.key)"
        >{{ t.label }}</el-tag>
        <span v-if="!appliedTags.length" class="ap-none">全部物资（未加条件）</span>
        <span class="ap-time">{{ snap.mode === 'snapshot' ? `快照时间 ${snap.asOf}` : `统计期间 ${snap.f.from} ~ ${snap.f.to}（${snap.f.gran}）` }}</span>
      </div>

      <div v-if="dirty && !loading" class="dirty-tip">
        <el-icon><InfoFilled /></el-icon>
        条件已修改，下方仍是上次查询结果，点击「查询」生效
        <el-button link type="primary" @click="runQuery">立即查询</el-button>
      </div>

      <div v-if="!snap" class="panel empty-block">
        <el-icon class="empty-icon"><Files /></el-icon>
        <p>设置条件后点击「查询」，生成 {{ modeLabel }} 的指标、图表与明细</p>
        <el-button type="primary" @click="runQuery">查询</el-button>
      </div>

      <template v-else>
        <!-- 2. 指标 -->
        <div class="kpi-row">
          <template v-if="snap.mode === 'snapshot'">
            <div class="kpi">
              <div class="k-label">物资品种数</div>
              <div class="k-value">{{ snap.stats.materialCount }}<span class="k-unit">种</span></div>
              <div class="k-foot">截至 {{ snap.asOf }} · 按物资编码去重</div>
            </div>
            <div class="kpi k-warn">
              <div class="k-label">低库存品种数</div>
              <div class="k-value">{{ snap.stats.lowCount }}<span class="k-unit">种</span></div>
              <div class="k-foot">可用量低于安全库存阈值 · 快照时点 {{ snap.asOf }}</div>
            </div>
            <div class="kpi k-danger">
              <div class="k-label">临期批次数</div>
              <div class="k-value">{{ snap.stats.expiringCount }}<span class="k-unit">个</span></div>
              <div class="k-foot">30 天内到期或已过期批次 · 快照时点 {{ snap.asOf }}</div>
            </div>
            <div class="kpi k-ok">
              <div class="k-label">有价格依据的库存金额</div>
              <div class="k-value">¥{{ money(snap.stats.amount) }}</div>
              <div class="k-foot">
                按账面单价计 · 有价格 {{ snap.rows.length - snap.stats.unpricedRows }} 行，无价格 {{ snap.stats.unpricedRows }} 行不计入
              </div>
            </div>
          </template>
          <template v-else>
            <div class="kpi">
              <div class="k-label">物资品种数</div>
              <div class="k-value">{{ activeStats.materialCount }}<span class="k-unit">种</span></div>
              <div class="k-foot">{{ snap.f.from }} ~ {{ snap.f.to }} · 按物资编码去重</div>
            </div>
            <template v-if="detailKind === 'stock'">
              <div class="kpi k-ok">
                <div class="k-label">入库合计</div>
                <div class="k-value">{{ snap.stats.inQty }}<span class="k-unit">（混合单位）</span></div>
                <div class="k-foot">入库类型流水累加 · 期初 {{ snap.stats.opening }}</div>
              </div>
              <div class="kpi k-warn">
                <div class="k-label">出库合计</div>
                <div class="k-value">{{ snap.stats.outQty }}<span class="k-unit">（混合单位）</span></div>
                <div class="k-foot">退回 {{ snap.stats.backQty }} · 调整 {{ snap.stats.adjQty }} · 期末 {{ snap.stats.closing }}</div>
              </div>
              <div class="kpi">
                <div class="k-label">期末结存</div>
                <div class="k-value">{{ snap.stats.closing }}<span class="k-unit">（混合单位）</span></div>
                <div class="k-foot">
                  期初 + 入库 − 出库 + 退回 ± 调整 = 期末 · 共 {{ snap.stats.batchRows }} 个批次行<span
                    v-if="snap.stats.diff"
                  > · 差额 {{ snap.stats.diff }}（演示种子早期流水未登记批次，流水链不连续）</span>
                </div>
              </div>
            </template>
            <template v-else>
              <div class="kpi k-warn">
                <div class="k-label">已确认消耗量</div>
                <div class="k-value">{{ snap.consumeStats.qty }}<span class="k-unit">（混合单位）</span></div>
                <div class="k-foot">只统计已确认且未红冲的核销单</div>
              </div>
              <div class="kpi">
                <div class="k-label">消耗金额</div>
                <div class="k-value">¥{{ money(snap.consumeStats.amount) }}</div>
                <div class="k-foot">核销单金额累加 · 缺价格的单不计入</div>
              </div>
              <div class="kpi">
                <div class="k-label">核销单数</div>
                <div class="k-value">{{ snap.consumeStats.rows }}<span class="k-unit">单</span></div>
                <div class="k-foot">已按当前条件过滤 · {{ snap.f.from }} ~ {{ snap.f.to }}</div>
              </div>
            </template>
          </template>
        </div>

        <!-- 3. 图表 -->
        <div v-if="snap.mode === 'snapshot'" class="chart-row">
          <div class="panel chart-card">
            <div class="ch-head">
              按一级分类的库存金额
              <em>分组依据：物资档案一级分类 · 单位：元（账面金额）</em>
            </div>
            <div ref="catChartRef" class="chart" />
            <div class="ch-foot">点击条形把该分类加入下方明细筛选</div>
          </div>
          <div class="panel chart-card">
            <div class="ch-head">
              库存结构（按仓库）
              <em>分组依据：仓库 · 单位：元（账面金额占比）</em>
            </div>
            <div ref="structChartRef" class="chart" />
            <div class="ch-foot">点击扇区把该仓库加入下方明细筛选</div>
          </div>
        </div>

        <div v-else class="trend-wrap">
          <div v-if="!snap.series.length" class="panel state-block">
            <el-icon class="st-icon"><Files /></el-icon>
            <p>当前条件下没有已确认的消耗记录</p>
            <span class="st-sub">可放宽期间、清掉使用部门/船舶/航段条件，或到「消耗核销」确认后再查询</span>
          </div>
          <template v-else>
            <div class="trend-tip">
              <el-icon><InfoFilled /></el-icon>
              消耗量按<b>计量单位</b>拆图：{{ snap.series.map((s) => s.unit).join(' / ') }} 量纲不同不能同图；缺资料时段留空
            </div>
            <div class="chart-row">
              <div v-for="(s, i) in snap.series" :key="s.unit" class="panel chart-card">
                <div class="ch-head">
                  {{ s.unit }} · 各期已确认消耗量
                  <em>分组依据：{{ snap.f.gran }} · 单位：{{ s.unit }} · 合计 {{ s.total }}</em>
                </div>
                <div :ref="(el) => setTrendRef(el, i)" class="chart" />
                <div class="ch-foot">
                  点击时间点联动下方消耗明细；
                  {{ s.points <= 1
                    ? `该单位在所选期间只有 ${s.points} 个时段有已确认消耗，缺资料时段留空`
                    : '空白表示该时段没有已确认消耗' }}
                </div>
              </div>
            </div>
          </template>

          <div v-if="snap.mode === 'period'" class="panel chart-card io-card">
            <div class="ch-head">
              各期入库 / 出库数量（补充视角）
              <em>分组依据：{{ snap.f.gran }} · 单位：数量（混合单位，只看走势，不能跨物资相加）</em>
            </div>
            <div ref="ioChartRef" class="chart chart-wide" />
            <div class="ch-foot">没有流水的时段留空不连线；点击时间点联动下方收发明细</div>
          </div>
        </div>

        <!-- 4. 明细 -->
        <div class="panel result-panel">
          <div class="result-head">
            <span class="toolbar-title">{{ detailTitle }}</span>
            <span class="muted">
              共 {{ detailRows.length }} 行 · {{ snap.mode === 'snapshot' ? `快照 ${snap.asOf}` : `${snap.f.from} ~ ${snap.f.to}` }}
            </span>
            <div class="rh-right">
              <el-radio-group v-if="snap.mode !== 'snapshot'" v-model="detailKind" size="small">
                <el-radio-button label="stock">收发</el-radio-button>
                <el-radio-button label="consume">消耗</el-radio-button>
              </el-radio-group>
              <el-tag v-if="drill.cat" closable size="small" @close="clearDrill('cat')">分类：{{ drill.cat }}</el-tag>
              <el-tag v-if="drill.bucket" closable size="small" type="success" @close="clearDrill('bucket')">时段：{{ drill.bucket }}</el-tag>
            </div>
          </div>

          <div v-if="!detailRows.length" class="state-block">
            <el-icon class="st-icon"><Files /></el-icon>
            <p>当前条件下没有匹配记录</p>
            <span class="st-sub">条件已保留，可移除上方标签或点击「重置」后再查</span>
            <div class="sb-actions">
              <el-button @click="clearDrill('all')">清除下钻</el-button>
              <el-button type="primary" @click="resetFilters">重置条件</el-button>
            </div>
          </div>

          <template v-else>
            <el-table :data="detailRows" stripe border row-key="key" class="mq-table" max-height="460">
              <el-table-column
                v-for="c in columns"
                :key="c.key"
                :prop="c.key"
                :label="c.label"
                :width="colWidth(c.key)"
                :min-width="c.minWidth || 0"
                :align="isNum(c.key) ? 'right' : 'left'"
                :show-overflow-tooltip="!isNum(c.key)"
              >
                <template #default="{ row }">
                  <template v-if="c.key === 'materialName'">
                    <span class="name-cell">{{ row.materialName }}</span>
                    <span class="code-sub">{{ row.materialCode }}</span>
                  </template>
                  <template v-else-if="c.key === 'amount'">
                    ¥{{ money(row.amount) }}
                  </template>
                  <template v-else-if="c.key === 'expiryDate'">
                    <span v-if="!row.expiryDate">—</span>
                    <el-tag v-else size="small" :type="row.expiryState === '已过期' ? 'danger' : row.expiryState === '30 天内到期' ? 'warning' : 'info'" effect="light">
                      {{ row.expiryDate }}
                    </el-tag>
                  </template>
                  <template v-else-if="c.key === 'reasonType'">
                    <el-tag size="small" effect="plain">{{ row.reasonType }}</el-tag>
                  </template>
                  <template v-else-if="c.key === 'target'">
                    <span class="target-cell">{{ row.target }}</span>
                  </template>
                  <template v-else-if="isNum(c.key)">
                    <span :class="{ 'num-zero': Number(row[c.key]) === 0 }">{{ row[c.key] }}</span>
                  </template>
                  <template v-else>{{ row[c.key] == null || row[c.key] === '' ? '—' : row[c.key] }}</template>
                </template>
              </el-table-column>
              <el-table-column label="操作" width="108" fixed="right">
                <template #default="{ row }">
                  <el-button link type="primary" size="small" @click="openFlows(row)">查看流水</el-button>
                </template>
              </el-table-column>
            </el-table>
            <div class="result-foot">
              {{ detailKind === 'consume'
                ? '消耗明细只含已确认且未红冲的核销单；「作业对象」= 领用单位 · 用途 · 任务号' +
                  (consumeMissing
                    ? `；其中 ${consumeMissing} 条核销单关联的领用单未收录在演示种子中，作业对象回退显示领用单号，使用部门按 — 计`
                    : '')
                : snap.mode === 'snapshot'
                  ? '快照按仓库 + 批次 + 库位逐行；金额按账面单价，无价格的行不计入金额合计'
                  : '期初 = 窗口内首条流水变动前；期末 = 末条流水变动后；退回归入退回列，盘盈亏等归入调整列' }}
            </div>
          </template>
        </div>
      </template>
    </template>

    <!-- 查看流水 -->
    <el-dialog v-model="flowDlg.visible" title="来源流水" width="920px">
      <div class="flow-head">
        <b>{{ flowDlg.title }}</b>
        <span class="muted">{{ flowDlg.sub }}</span>
      </div>
      <div class="flow-cond">
        <span class="fc-label">沿用条件</span>
        <span class="fc-text">{{ flowDlg.cond }}</span>
      </div>
      <div v-if="!flowDlg.exact && !flowDlg.all" class="flow-tip">
        该批次没有带批次号的流水（演示种子早期流水未登记批次），下列为该物资在本条件下的流水，可对照单据号核对。
      </div>
      <div v-if="flowDlg.denied" class="flow-deny">
        <el-icon><Lock /></el-icon>
        当前账号无权查看原始单据，操作人已脱敏；如需核对原单，请向资产管理科申请单据查看权限。
      </div>
      <el-table v-if="flowDlg.rows.length" :data="flowDlg.rows" border size="small" max-height="360">
        <el-table-column prop="flowNo" label="流水号" width="170" />
        <el-table-column prop="changeType" label="类型" width="86" />
        <el-table-column label="变动" width="86" align="right">
          <template #default="{ row }">
            <span :class="Number(row.changeQty) >= 0 ? 'q-in' : 'q-out'">
              {{ Number(row.changeQty) > 0 ? '+' : '' }}{{ row.changeQty }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="qtyAfter" label="结存" width="80" align="right" />
        <el-table-column prop="billNo" label="单据" min-width="180" show-overflow-tooltip />
        <el-table-column prop="warehouse" label="仓库" width="104" />
        <el-table-column prop="batchNo" label="批次" min-width="170" show-overflow-tooltip>
          <template #default="{ row }">{{ row.batchNo || '—' }}</template>
        </el-table-column>
        <el-table-column label="操作人" width="96">
          <template #default="{ row }">{{ flowDlg.operator(row.operator) }}</template>
        </el-table-column>
        <el-table-column prop="opAt" label="时间" width="158" />
      </el-table>
      <div v-else class="state-block">
        <el-icon class="st-icon"><Files /></el-icon>
        <p>没有符合当前条件的流水</p>
        <span class="st-sub">可放宽为「该物资全部流水」查看历史</span>
      </div>
      <template #footer>
        <el-button v-if="!flowDlg.all" @click="widenedFlows">放宽为全部流水</el-button>
        <el-button type="primary" @click="flowDlg.visible = false">关闭</el-button>
      </template>
    </el-dialog>

    <!-- 导出 -->
    <el-dialog v-model="exportDlg.visible" title="导出报表" width="660px">
      <div class="exp-top">
        <el-radio-group v-model="exportDlg.kind">
          <el-radio-button label="detail">明细</el-radio-button>
          <el-radio-button label="summary">汇总</el-radio-button>
        </el-radio-group>
        <span class="exp-snap">沿用当前查询条件与统计快照</span>
      </div>
      <div class="exp-meta">
        <div class="em-row"><label>统计条件</label><span>{{ exportDlg.condText }}</span></div>
        <div class="em-row"><label>统计时点</label><span>{{ exportDlg.timeText }}</span></div>
        <div class="em-row"><label>统计单位</label><span>{{ exportDlg.unitText }}</span></div>
        <div class="em-row"><label>列范围</label><span>{{ exportDlg.fieldText }}</span></div>
        <div class="em-row"><label>记录数</label><span>{{ exportDlg.rows }} 行</span></div>
        <div class="em-row"><label>导出格式</label><span>CSV（UTF-8 BOM，Excel 直接打开）</span></div>
      </div>
      <div class="exp-foot-tip">
        报表首行写条件与统计时点；汇总按「物资 + 单位」合并，数量不做跨单位相加。
      </div>
      <template #footer>
        <el-button @click="exportDlg.visible = false">取消</el-button>
        <el-button type="primary" :icon="Download" :disabled="!exportDlg.rows" @click="doExport">生成并下载</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { Download, Files, InfoFilled, Lock, Search, Warning } from '@element-plus/icons-vue'
import * as echarts from 'echarts'
import * as Q from '../mock/mat-query'
import * as M from '../mock/mat-ledger'

const MODES = Q.MODES
const GRANULARITY = Q.GRANULARITY
const STATUS_OPTIONS = Q.STATUS_OPTIONS
const EXPIRY_OPTIONS = Q.EXPIRY_OPTIONS
const money = Q.money

/* ---------------- 筛选与结果 ---------------- */
const f = reactive(Q.defaultFilters())
const range = ref([f.from, f.to])

const bootLoading = ref(true)
const loading = ref(false)
const bootError = ref('')
const dataError = ref('')
const advOpen = ref(false)
const detailKind = ref('stock')
const drill = reactive({ cat: '', bucket: '' })

const snap = ref(null)
const dirty = ref(false)

const catOptions = ref([])
const whOptions = ref([])
const locOptions = ref([])
const deptOptions = ref([])
const shipOptions = ref([])
const segOptions = ref([])

const modeLabel = computed(() => (MODES.find((m) => m.key === f.mode) || {}).label || '')

/** 对应框下提示：日期倒置 / 下限高于上限 */
const errors = computed(() => {
  const out = { date: '', qty: '' }
  if (f.mode !== 'snapshot') {
    if (!range.value || !range.value[0] || !range.value[1]) out.date = '请选择完整的统计期间'
    else if (range.value[0] > range.value[1]) out.date = '开始日期不能晚于结束日期，请调整后再查询'
  }
  if (f.qtyMin != null && f.qtyMax != null && f.qtyMin !== '' && f.qtyMax !== '') {
    if (Number(f.qtyMin) > Number(f.qtyMax)) out.qty = '库存下限不能高于上限，请调整后再查询'
  }
  return out
})

function cloneFilters() {
  return JSON.parse(JSON.stringify({
    mode: f.mode,
    asOf: f.asOf,
    from: f.mode === 'snapshot' ? (snap.value ? snap.value.f.from : f.from) : range.value[0],
    to: f.mode === 'snapshot' ? (snap.value ? snap.value.f.to : f.to) : range.value[1],
    gran: f.gran,
    cat1: f.cat1,
    keyword: f.keyword,
    warehouse: f.warehouse,
    location: f.location,
    status: f.status,
    expiry: f.expiry,
    qtyMin: f.qtyMin,
    qtyMax: f.qtyMax,
    dept: f.dept,
    ship: f.ship,
    segment: f.segment,
    detailKind: detailKind.value,
    catDrill: '',
    periodDrill: ''
  }))
}

/* ---------------- 图表 ---------------- */
const catChartRef = ref(null)
const structChartRef = ref(null)
const ioChartRef = ref(null)
const trendRefs = ref([])
let insts = []

function setTrendRef(el, i) {
  if (el) trendRefs.value[i] = el
}

function disposeCharts() {
  insts.forEach((c) => { if (c && !c.isDisposed()) c.dispose() })
  insts = []
}

function chartOf(el) {
  if (!el) return null
  const c = echarts.init(el)
  insts.push(c)
  return c
}

const AXIS_LABEL = { color: '#5b6573', fontSize: 11 }

function fmtAxis(v) {
  const n = Number(v) || 0
  if (Math.abs(n) >= 10000) return (n / 10000).toFixed(1) + ' 万'
  return String(n)
}

function renderSnapshotCharts() {
  const byCat = (snap.value.charts && snap.value.charts.byCat) || []
  const byWh = (snap.value.charts && snap.value.charts.byWarehouse) || []

  const cat = chartOf(catChartRef.value)
  if (cat) {
    cat.setOption({
      grid: { left: 12, right: 24, top: 12, bottom: 8, containLabel: true },
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
        formatter: (ps) => {
          const p = ps[0]
          return p.name + '<br/>账面金额：¥' + money(p.value)
        }
      },
      xAxis: { type: 'value', axisLabel: { formatter: fmtAxis, ...AXIS_LABEL }, splitLine: { lineStyle: { color: '#eef1f5' } } },
      yAxis: { type: 'category', data: byCat.map((d) => d.name), axisLabel: AXIS_LABEL, axisTick: { show: false } },
      series: [{
        type: 'bar',
        data: byCat.map((d) => d.value),
        barMaxWidth: 18,
        itemStyle: { color: '#006fff', borderRadius: [0, 3, 3, 0] },
        label: { show: true, position: 'right', formatter: (p) => '¥' + fmtAxis(p.value), color: '#5b6573', fontSize: 11 }
      }]
    })
    cat.on('click', (p) => {
      if (p.name) applyDrill('cat', p.name)
    })
  }

  const st = chartOf(structChartRef.value)
  if (st) {
    st.setOption({
      tooltip: {
        trigger: 'item',
        formatter: (p) => p.name + '<br/>¥' + money(p.value) + '（' + p.percent + '%）'
      },
      legend: { bottom: 0, itemWidth: 10, itemHeight: 10, textStyle: AXIS_LABEL },
      series: [{
        type: 'pie',
        radius: ['42%', '66%'],
        center: ['50%', '44%'],
        avoidLabelOverlap: true,
        itemStyle: { borderColor: '#fff', borderWidth: 2 },
        label: { formatter: '{b}\n{d}%', color: '#5b6573', fontSize: 11 },
        data: byWh
      }]
    })
    st.on('click', (p) => {
      if (p.name) applyDrill('warehouse', p.name)
    })
  }
}

function renderPeriodChart() {
  const s = snap.value.ioSeries
  const el = ioChartRef.value
  const c = chartOf(el)
  if (!c || !s) return
  c.setOption({
    grid: { left: 12, right: 20, top: 24, bottom: 8, containLabel: true },
    tooltip: { trigger: 'axis' },
    legend: { top: 0, itemWidth: 12, itemHeight: 8, textStyle: AXIS_LABEL },
    xAxis: {
      type: 'category',
      data: s.buckets,
      axisLabel: AXIS_LABEL,
      axisTick: { show: false },
      boundaryGap: true
    },
    yAxis: { type: 'value', axisLabel: { formatter: fmtAxis, ...AXIS_LABEL }, splitLine: { lineStyle: { color: '#eef1f5' } } },
    series: [
      { name: '入库', type: 'bar', data: s.inQty, barMaxWidth: 20, itemStyle: { color: '#01b27b' } },
      { name: '出库', type: 'bar', data: s.outQty, barMaxWidth: 20, itemStyle: { color: '#e6a23c' } }
    ]
  })
  c.on('click', (p) => {
    if (p.name) applyDrill('bucket', p.name)
  })
}

function renderTrendCharts() {
  const list = snap.value.series || []
  list.forEach((s, i) => {
    const el = trendRefs.value[i]
    if (!el) return
    const c = chartOf(el)
    c.setOption({
      grid: { left: 12, right: 20, top: 16, bottom: 8, containLabel: true },
      tooltip: {
        trigger: 'axis',
        formatter: (ps) => {
          const p = ps[0]
          const v = p.value == null ? '无记录（留空）' : p.value + ' ' + s.unit
          return p.name + '<br/>已确认消耗：' + v
        }
      },
      xAxis: { type: 'category', data: s.buckets, axisLabel: AXIS_LABEL, axisTick: { show: false } },
      yAxis: {
        type: 'value',
        name: s.unit,
        nameTextStyle: { color: '#5b6573', fontSize: 11 },
        axisLabel: { formatter: fmtAxis, ...AXIS_LABEL },
        splitLine: { lineStyle: { color: '#eef1f5' } }
      },
      series: [{
        type: 'line',
        data: s.values,
        connectNulls: false,
        symbol: 'circle',
        symbolSize: 8,
        smooth: false,
        lineStyle: { color: '#006fff', width: 2 },
        itemStyle: { color: '#006fff' },
        label: {
          show: true,
          position: 'top',
          color: '#3a5b86',
          fontSize: 11,
          formatter: (p) => (p.value == null ? '' : p.value)
        },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(0,111,255,.20)' },
            { offset: 1, color: 'rgba(0,111,255,.02)' }
          ])
        }
      }]
    })
    c.on('click', (p) => {
      if (p.name) applyDrill('bucket', p.name)
    })
  })
}

function renderCharts() {
  nextTick(() => {
    disposeCharts()
    if (!snap.value) return
    if (snap.value.mode === 'snapshot') {
      renderSnapshotCharts()
    } else {
      renderTrendCharts()
      if (snap.value.mode === 'period' && snap.value.ioSeries) renderPeriodChart()
    }
  })
}

function onResize() {
  insts.forEach((c) => { if (c && !c.isDisposed()) c.resize() })
}

/* ---------------- 查询 ---------------- */
async function bootstrap() {
  bootLoading.value = true
  bootError.value = ''
  try {
    await Q.ensureLoaded(true)
    const b = Q.dateBounds()
    if (!f.asOf || f.asOf > b.max) f.asOf = b.max
    f.from = b.min
    f.to = b.max
    range.value = [b.min, b.max]
    catOptions.value = Q.categories()
    whOptions.value = Q.warehouses()
    locOptions.value = Q.locations()
    deptOptions.value = Q.departments()
    shipOptions.value = Q.ships()
    segOptions.value = Q.segments()
    const info = Q.sourceInfo()
    dataError.value = info.error || ''
  } catch (e) {
    bootError.value = '数据加载失败：' + (e && e.message ? e.message : e)
  } finally {
    bootLoading.value = false
  }
}

function applyDrill(kind, value) {
  if (kind === 'cat') drill.cat = drill.cat === value ? '' : value
  else if (kind === 'bucket') drill.bucket = drill.bucket === value ? '' : value
  else if (kind === 'warehouse') {
    f.warehouse = f.warehouse === value ? '' : value
    dirty.value = true
    ElMessage.info(f.warehouse ? `已把仓库「${value}」写入条件，点击「查询」生效` : '已移除仓库条件，点击「查询」生效')
    return
  }
  drill.bucket = drill.bucket
}

function clearDrill(kind) {
  if (kind === 'all' || kind === 'cat') drill.cat = ''
  if (kind === 'all' || kind === 'bucket') drill.bucket = ''
}

function onModeChange() {
  if (f.mode === 'snapshot') detailKind.value = 'stock'
  else if (f.mode === 'trend') detailKind.value = 'consume'
  else detailKind.value = 'stock'
  dirty.value = true
}

async function runQuery() {
  if (errors.value.date) { ElMessage.warning(errors.value.date); return }
  if (errors.value.qty) { ElMessage.warning(errors.value.qty); return }
  if (f.mode === 'snapshot' && !f.asOf) { ElMessage.warning('请选择截至时间'); return }
  if (f.mode !== 'snapshot' && (!range.value || !range.value[0] || !range.value[1])) {
    ElMessage.warning('请选择统计期间')
    return
  }

  loading.value = true
  dirty.value = false
  try {
    const ff = cloneFilters()
    await Q.ensureLoaded()

    const now = new Date()
    const pad = (n) => String(n).padStart(2, '0')
    const at = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}`

    let next = null
    if (ff.mode === 'snapshot') {
      const rows = Q.snapshotRows(ff)
      next = {
        mode: 'snapshot',
        f: ff,
        asOf: ff.asOf,
        at,
        rows,
        consume: [],
        stats: Q.snapshotStats(rows),
        consumeStats: Q.consumeStats([]),
        charts: Q.snapshotCharts(rows),
        series: null,
        ioSeries: null
      }
    } else if (ff.mode === 'period') {
      const rows = Q.periodRows(ff)
      const consume = Q.consumeRows(ff)
      next = {
        mode: 'period',
        f: ff,
        at,
        rows,
        consume,
        stats: Q.periodStats(rows),
        consumeStats: Q.consumeStats(consume),
        charts: Q.snapshotCharts(Q.snapshotRows(ff)),
        series: Q.trendSeries(ff),
        ioSeries: Q.periodSeries(ff)
      }
    } else {
      const rows = Q.periodRows(ff)
      const consume = Q.consumeRows(ff)
      next = {
        mode: 'trend',
        f: ff,
        at,
        rows,
        consume,
        stats: Q.periodStats(rows),
        consumeStats: Q.consumeStats(consume),
        charts: null,
        series: Q.trendSeries(ff),
        ioSeries: null
      }
    }

    snap.value = next
    clearDrill('all')
    renderCharts()
  } catch (e) {
    ElMessage.error('查询失败：' + (e && e.message ? e.message : e))
  } finally {
    loading.value = false
  }
}

function resetFilters() {
  const b = Q.dateBounds()
  Object.assign(f, Q.defaultFilters())
  f.asOf = b.max
  f.from = b.min
  f.to = b.max
  range.value = [b.min, b.max]
  advOpen.value = false
  detailKind.value = f.mode === 'trend' ? 'consume' : 'stock'
  clearDrill('all')
  dirty.value = true
  ElMessage.info('条件已重置，点击「查询」查看结果')
}

/* ---------------- 已应用条件标签 ---------------- */
const appliedTags = computed(() => {
  if (!snap.value) return []
  const s = snap.value.f
  const out = []
  if (s.cat1) out.push({ key: 'cat1', label: '品类：' + s.cat1 })
  if (s.keyword) out.push({ key: 'keyword', label: '名称/型号：' + s.keyword })
  if (s.warehouse) out.push({ key: 'warehouse', label: '仓库：' + s.warehouse })
  if (s.location) out.push({ key: 'location', label: '库位：' + s.location })
  if (s.status && s.status !== '全部') out.push({ key: 'status', label: '状态：' + s.status })
  if (s.expiry && s.expiry !== '全部') out.push({ key: 'expiry', label: '有效期：' + s.expiry })
  if (s.qtyMin != null && s.qtyMin !== '') out.push({ key: 'qtyMin', label: '库存 ≥ ' + s.qtyMin })
  if (s.qtyMax != null && s.qtyMax !== '') out.push({ key: 'qtyMax', label: '库存 ≤ ' + s.qtyMax })
  if (s.dept) out.push({ key: 'dept', label: '使用部门：' + s.dept })
  if (s.ship) out.push({ key: 'ship', label: '船舶：' + s.ship })
  if (s.segment) out.push({ key: 'segment', label: '航段：' + s.segment })
  return out
})

function removeTag(key) {
  const map = {
    cat1: () => { f.cat1 = '' },
    keyword: () => { f.keyword = '' },
    warehouse: () => { f.warehouse = '' },
    location: () => { f.location = '' },
    status: () => { f.status = '全部' },
    expiry: () => { f.expiry = '全部' },
    qtyMin: () => { f.qtyMin = null },
    qtyMax: () => { f.qtyMax = null },
    dept: () => { f.dept = '' },
    ship: () => { f.ship = '' },
    segment: () => { f.segment = '' }
  }
  if (map[key]) map[key]()
  dirty.value = true
  ElMessage.info('条件已移除，点击「查询」刷新结果')
}

/* ---------------- 明细 ---------------- */
const columns = computed(() => {
  if (!snap.value) return []
  if (snap.value.mode === 'snapshot' || detailKind.value === 'stock') {
    return snap.value.mode === 'snapshot' ? Q.SNAPSHOT_COLUMNS : Q.STOCK_COLUMNS
  }
  return Q.CONSUME_COLUMNS
})

const detailTitle = computed(() => {
  if (!snap.value) return '明细'
  if (snap.value.mode === 'snapshot') return '快照明细'
  return detailKind.value === 'stock' ? '期间收发明细' : '消耗明细'
})

const consumeMissing = computed(() => (snap.value && snap.value.consume ? snap.value.consume.filter((r) => r.reqMissing).length : 0))

const detailRows = computed(() => {
  if (!snap.value) return []
  let rows = snap.value.mode === 'snapshot'
    ? snap.value.rows
    : (detailKind.value === 'consume' ? snap.value.consume : snap.value.rows)
  if (drill.cat) {
    rows = rows.filter((r) => r.cat1 === drill.cat)
  }
  if (drill.bucket) {
    const f2 = snap.value.f
    rows = rows.filter((r) => {
      const t = detailKind.value === 'consume' ? r.confirmedAt : (snap.value.mode === 'snapshot' ? r.expiryDate : r.firstAt)
      return Q.bucketOf(t, f2.gran) === drill.bucket
    })
  }
  return rows
})

const activeStats = computed(() => {
  if (!snap.value) return { materialCount: 0 }
  return detailKind.value === 'consume' ? snap.value.consumeStats : snap.value.stats
})

const NUM_KEYS = ['opening', 'inQty', 'outQty', 'backQty', 'adjQty', 'closing', 'onHand', 'available', 'amount', 'qty']
function isNum(key) {
  return NUM_KEYS.indexOf(key) >= 0
}

function colWidth(key) {
  const map = {
    warehouse: 104,
    batchNo: 196,
    unit: 66,
    opening: 84,
    inQty: 80,
    outQty: 80,
    backQty: 80,
    adjQty: 80,
    closing: 84,
    onHand: 88,
    available: 88,
    amount: 118,
    expiryDate: 112,
    qty: 84,
    confirmedAt: 158,
    reasonType: 108
  }
  return map[key] || 0
}

/* ---------------- 查看流水 ---------------- */
const flowDlg = reactive({
  visible: false,
  title: '',
  sub: '',
  cond: '',
  rows: [],
  denied: false,
  exact: true,
  operator: (o) => o || '—',
  row: null,
  all: false
})

function condText(f2) {
  const parts = []
  if (f2.cat1) parts.push('品类 ' + f2.cat1)
  if (f2.keyword) parts.push('名称/型号 ' + f2.keyword)
  if (f2.warehouse) parts.push('仓库 ' + f2.warehouse)
  if (f2.location) parts.push('库位 ' + f2.location)
  if (f2.status && f2.status !== '全部') parts.push('状态 ' + f2.status)
  if (f2.expiry && f2.expiry !== '全部') parts.push('有效期 ' + f2.expiry)
  if (f2.dept) parts.push('使用部门 ' + f2.dept)
  if (f2.ship) parts.push('船舶 ' + f2.ship)
  if (f2.segment) parts.push('航段 ' + f2.segment)
  if (f2.mode === 'snapshot') parts.push('截至 ' + f2.asOf)
  else parts.push(f2.from + ' ~ ' + f2.to + ' · ' + f2.gran)
  return parts.length ? parts.join(' · ') : '全部物资（未加条件）'
}

function openFlows(row) {
  const kind = detailKind.value
  const res = Q.flowsForRow(row, snap.value.f, kind)
  flowDlg.visible = true
  flowDlg.row = row
  flowDlg.all = false
  flowDlg.denied = res.denied
  flowDlg.exact = res.exact
  flowDlg.operator = res.operator
  flowDlg.rows = res.rows
  flowDlg.title = `${row.materialName || ''}${row.materialCode ? '（' + row.materialCode + '）' : ''}${row.batchNo && row.batchNo !== '—' ? ' · 批次 ' + row.batchNo : ''}`
  flowDlg.sub = `${res.rows.length} 条流水${res.denied ? ' · 操作人已脱敏' : ''}`
  flowDlg.cond = condText(snap.value.f)
}

/** 放宽为全部流水：去掉期间/仓库/批次收窄，只按物资 */
function widenedFlows() {
  const row = flowDlg.row
  const all = M._state.flows
    .filter((fl) => !row || fl.materialCode === row.materialCode)
    .slice()
    .sort((a, b) => String(b.opAt).localeCompare(String(a.opAt)))
  flowDlg.all = true
  flowDlg.exact = true
  flowDlg.rows = all
  flowDlg.sub = `${all.length} 条流水（已放宽：不限期间/仓库/批次）`
  flowDlg.cond = '该物资全部流水（不含查询条件）'
}

/* ---------------- 导出 ---------------- */
const exportDlg = reactive({
  visible: false,
  kind: 'detail',
  condText: '',
  timeText: '',
  unitText: '',
  fieldText: '',
  rows: 0
})

function openExport() {
  if (!snap.value) return
  exportDlg.kind = 'detail'
  exportDlg.visible = true
  syncExportMeta()
}

watch(() => exportDlg.kind, () => syncExportMeta())

function syncExportMeta() {
  if (!snap.value) return
  const f2 = snap.value.f
  exportDlg.condText = condText(f2)
  exportDlg.timeText = f2.mode === 'snapshot'
    ? `截至 ${f2.asOf} 的库存余额（查询快照 ${snap.value.at}）`
    : `${f2.from} ~ ${f2.to}（按${f2.gran.slice(1)}汇总，查询快照 ${snap.value.at}）`
  exportDlg.unitText = f2.mode === 'snapshot'
    ? '数量按物资基本单位；金额按账面单价折算为元'
    : detailKind.value === 'consume'
      ? '数量按物资基本单位；金额按核销单金额（元）'
      : '数量按物资基本单位；不同单位不做合计换算'
  const cols = exportDlg.kind === 'detail' ? columns.value : summaryColumns()
  exportDlg.fieldText = cols.map((c) => c.label).join('、') + `（${cols.length} 列）`
  exportDlg.rows = exportDlg.kind === 'detail' ? detailRows.value.length : summaryCount()
}

function summaryColumns() {
  if (!snap.value) return []
  if (detailKind.value === 'consume') {
    return [
      { key: 'materialCode', label: '物资编码' },
      { key: 'materialName', label: '物资' },
      { key: 'unit', label: '单位' },
      { key: 'qty', label: '消耗数量' },
      { key: 'amount', label: '金额' },
      { key: 'rows', label: '单据数' }
    ]
  }
  if (snap.value.mode === 'snapshot') {
    return [
      { key: 'materialCode', label: '物资编码' },
      { key: 'materialName', label: '物资' },
      { key: 'unit', label: '单位' },
      { key: 'onHand', label: '现存量' },
      { key: 'available', label: '可用量' },
      { key: 'amount', label: '账面金额' }
    ]
  }
  return [
    { key: 'warehouse', label: '仓库' },
    { key: 'materialCode', label: '物资编码' },
    { key: 'materialName', label: '物资' },
    { key: 'unit', label: '单位' },
    { key: 'opening', label: '期初' },
    { key: 'inQty', label: '入库' },
    { key: 'outQty', label: '出库' },
    { key: 'closing', label: '期末' }
  ]
}

function summaryCount() {
  if (!snap.value) return 0
  const kind = detailKind.value === 'consume' ? 'consume' : 'stock'
  return Q.summaryRows(snap.value.f, kind).length
}

function doExport() {
  if (!snap.value) return
  const detail = exportDlg.kind === 'detail'
  const cols = detail ? columns.value : summaryColumns()
  const rows = detail
    ? detailRows.value.map((r) => cols.map((c) => r[c.key]))
    : Q.summaryRows(snap.value.f, detailKind.value === 'consume' ? 'consume' : 'stock').map((r) => cols.map((c) => r[c.key]))

  const head = [
    ['报表', exportDlg.kind === 'detail' ? '物资查询统计 · 明细' : '物资查询统计 · 汇总'],
    ['统计条件', exportDlg.condText],
    ['统计时点', exportDlg.timeText],
    ['统计单位', exportDlg.unitText],
    []
  ].map((r) => r.map((v) => v == null ? '' : v).join(','))

  const csv = Q.toCsv(cols.map((c) => c.label), rows)
  const body = head.join('\r\n') + '\r\n' + csv.replace(/^\ufeff/, '')

  const blob = new Blob(['\ufeff' + body], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `物资查询统计_${snap.value.mode}_${exportDlg.kind}_${snap.value.at.replace(/[-: ]/g, '')}.csv`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)

  exportDlg.visible = false
  ElMessage.success(`已导出 ${rows.length} 行${detail ? '明细' : '汇总'}`)
}

/* ---------------- 生命周期 ---------------- */
onMounted(async () => {
  await bootstrap()
  window.addEventListener('resize', onResize)
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', onResize)
  disposeCharts()
})

// 条件改动后提示「需重新查询」
watch(
  () => [f.asOf, f.gran, f.cat1, f.keyword, f.warehouse, f.location, f.status, f.expiry, f.qtyMin, f.qtyMax, f.dept, f.ship, f.segment, range.value[0], range.value[1]],
  () => { if (snap.value) dirty.value = true }
)
</script>

<style scoped>
.mq-page {
  padding-bottom: 24px;
}

.crumb {
  margin-bottom: 10px;
  font-size: 13px;
}

.page-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  margin-bottom: 14px;
}

.page-head h3 {
  margin: 0 0 6px;
  font-size: 20px;
  font-weight: 600;
  color: #1f2733;
}

.page-head .sub {
  font-size: 13px;
  color: #6b7684;
  line-height: 1.6;
}

.data-warn {
  color: #d48806;
}

.head-actions {
  display: flex;
  gap: 8px;
  flex-shrink: 0;
}

/* ---------------- 筛选 ---------------- */
.filter-panel {
  padding: 4px 16px 12px;
  margin-bottom: 12px;
}

.mode-tabs {
  margin-bottom: 4px;
}

.mode-line {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  padding: 6px 0 10px;
}

.mode-label {
  font-size: 13px;
  color: #5b6573;
}

.mode-hint {
  font-size: 12px;
  color: #98a2b3;
}

.f-line {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.adv-line {
  padding-top: 4px;
  border-top: 1px dashed #eceff4;
}

.f-form :deep(.el-form-item) {
  margin-bottom: 8px;
  margin-right: 14px;
}

.f-actions {
  display: flex;
  gap: 8px;
  flex-shrink: 0;
  padding-top: 2px;
}

.f-err {
  margin: -2px 0 8px;
  padding: 5px 10px;
  border-radius: 4px;
  background: #fef0f0;
  color: #f56c6c;
  font-size: 12px;
  line-height: 1.5;
}

.f-more {
  display: flex;
  align-items: center;
  gap: 12px;
  padding-top: 6px;
  border-top: 1px dashed #eceff4;
}

.f-hint {
  font-size: 12px;
  color: #98a2b3;
}

/* ---------------- 已应用条件 ---------------- */
.applied-bar {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  padding: 8px 14px;
  margin-bottom: 10px;
  background: #f7f9fc;
  border: 1px solid #ecf1f8;
  border-radius: 6px;
}

.ap-label {
  font-size: 12px;
  color: #8a94a6;
}

.cond-tag {
  font-size: 12px;
}

.ap-none {
  font-size: 12px;
  color: #98a2b3;
}

.ap-time {
  margin-left: auto;
  font-size: 12px;
  color: #5b6573;
}

.dirty-tip {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 12px;
  margin-bottom: 10px;
  border-radius: 6px;
  background: #fff8e6;
  color: #8a6100;
  font-size: 12px;
}

/* ---------------- KPI ---------------- */
.kpi-row {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
  margin-bottom: 12px;
}

.kpi {
  padding: 12px 14px;
  background: #fff;
  border: 1px solid #eceff4;
  border-radius: 8px;
  border-left: 3px solid #006fff;
}

.kpi.k-ok { border-left-color: #01b27b; }
.kpi.k-warn { border-left-color: #e6a23c; }
.kpi.k-danger { border-left-color: #f56c6c; }

.k-label {
  font-size: 12px;
  color: #8a94a6;
}

.k-value {
  margin: 4px 0 2px;
  font-size: 22px;
  font-weight: 600;
  color: #1f2733;
  line-height: 1.2;
}

.k-unit {
  margin-left: 3px;
  font-size: 12px;
  font-weight: 400;
  color: #8a94a6;
}

.k-foot {
  font-size: 11px;
  color: #a2aab6;
  line-height: 1.5;
}

/* ---------------- 图表 ---------------- */
.chart-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  margin-bottom: 12px;
}

.chart-card {
  padding: 12px 14px 8px;
}

.ch-head {
  font-size: 13px;
  font-weight: 600;
  color: #1f2733;
  margin-bottom: 4px;
}

.ch-head em {
  margin-left: 6px;
  font-style: normal;
  font-weight: 400;
  font-size: 11px;
  color: #a2aab6;
}

.chart {
  width: 100%;
  height: 236px;
}

.chart-wide {
  height: 260px;
}

.ch-foot {
  font-size: 11px;
  color: #a2aab6;
  padding: 2px 0 4px;
}

.trend-wrap {
  margin-bottom: 4px;
}

.trend-tip {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 10px;
  padding: 7px 12px;
  border-radius: 6px;
  background: #f2f7ff;
  color: #3a5b86;
  font-size: 12px;
}

/* ---------------- 明细 ---------------- */
.result-panel {
  padding: 12px 14px 8px;
}

.result-head {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 10px;
  flex-wrap: wrap;
}

.rh-right {
  margin-left: auto;
  display: flex;
  align-items: center;
  gap: 8px;
}

.mq-table :deep(th.el-table__cell) {
  background: #f7f9fc;
  color: #5b6573;
  font-weight: 600;
}

.name-cell {
  color: #1f2733;
}

.code-sub {
  margin-left: 6px;
  font-size: 11px;
  color: #a2aab6;
}

.target-cell {
  font-size: 12px;
  color: #4a5464;
}

.num-zero {
  color: #b8c0cc;
}

.result-foot {
  padding: 8px 2px 4px;
  font-size: 11px;
  color: #a2aab6;
}

.toolbar-title {
  font-size: 14px;
  font-weight: 600;
  color: #1f2733;
}

.muted {
  font-size: 12px;
  color: #98a2b3;
}

/* ---------------- 空态 ---------------- */
.state-block {
  padding: 34px 16px;
  text-align: center;
  color: #6b7684;
}

.empty-block {
  padding: 56px 16px;
  text-align: center;
  color: #6b7684;
}

.empty-icon,
.st-icon {
  font-size: 30px;
  color: #c8d1de;
  margin-bottom: 8px;
}

.state-block p,
.empty-block p {
  margin: 0 0 4px;
  font-size: 14px;
  color: #4a5464;
}

.st-sub {
  display: block;
  font-size: 12px;
  color: #98a2b3;
  margin-bottom: 12px;
}

.sb-actions {
  display: flex;
  justify-content: center;
  gap: 8px;
}

/* ---------------- 弹窗 ---------------- */
.flow-head {
  display: flex;
  align-items: baseline;
  gap: 10px;
  margin-bottom: 8px;
}

.flow-cond {
  display: flex;
  gap: 8px;
  align-items: baseline;
  padding: 7px 10px;
  margin-bottom: 8px;
  background: #f7f9fc;
  border-radius: 4px;
  font-size: 12px;
}

.fc-label {
  color: #8a94a6;
  flex-shrink: 0;
}

.fc-text {
  color: #4a5464;
}

.io-card {
  margin-top: 12px;
}

.flow-tip {
  padding: 7px 10px;
  margin-bottom: 8px;
  background: #fff8e6;
  color: #8a6100;
  font-size: 12px;
  border-radius: 4px;
  line-height: 1.5;
}

.flow-deny {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 7px 10px;
  margin-bottom: 8px;
  background: #fdf6ec;
  color: #a26a08;
  font-size: 12px;
  border-radius: 4px;
}

.q-in {
  color: #01b27b;
}

.q-out {
  color: #e6a23c;
}

.exp-top {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
}

.exp-snap {
  font-size: 12px;
  color: #98a2b3;
}

.exp-meta {
  border: 1px solid #eceff4;
  border-radius: 6px;
  overflow: hidden;
}

.em-row {
  display: flex;
  gap: 10px;
  padding: 7px 12px;
  font-size: 12px;
  border-bottom: 1px solid #f2f5f9;
}

.em-row:last-child {
  border-bottom: none;
}

.em-row label {
  width: 84px;
  flex-shrink: 0;
  color: #8a94a6;
}

.em-row span {
  color: #4a5464;
  line-height: 1.6;
}

.exp-foot-tip {
  margin-top: 10px;
  font-size: 12px;
  color: #98a2b3;
}
</style>
