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
        <el-select v-model="f.period" style="width: 128px">
          <el-option label="2026-11 月" value="2026-11" />
          <el-option label="2026-12 月" value="2026-12" />
        </el-select>
        <el-select v-model="f.store" style="width: 120px">
          <el-option label="全部库房" value="all" />
          <el-option label="海口库" value="海口库" />
          <el-option label="洋浦库" value="洋浦库" />
        </el-select>
        <el-select v-model="f.cat" style="width: 130px">
          <el-option label="全部类别" value="all" />
          <el-option v-for="c in KIT_CATEGORIES" :key="c.value" :label="c.label" :value="c.value" />
        </el-select>
        <el-select v-model="f.spec" style="width: 150px" clearable placeholder="规格">
          <el-option v-for="s in specOptions" :key="s" :label="s" :value="s" />
        </el-select>
        <el-input v-model="f.keyword" style="width: 150px" clearable placeholder="航标 / 料号" />
        <el-input v-model="f.unit" style="width: 140px" clearable placeholder="使用单位" />
      </template>

      <div class="rpt-sec">
        <div class="rpt-hint">
          口径：期初 + 入库 + 退库 + 调入 + 调整 − 领用出库 − 调出 = 期末；不同计量单位不做合计，同单位才合计。
          出入库符号约定：领用出库为负，退库为正。
        </div>
        <div class="rpt-toolbar">
          <span>料号 <b>{{ rows.length }}</b> 项</span>
          <span>入库 <b>{{ countIn }}</b> 笔</span>
          <span>领用出库 <b>{{ countOut }}</b> 笔</span>
          <span>待核对流水 <b>{{ LEDGER_PENDING.length }}</b> 笔</span>
          <span class="sp"></span>
          <el-tag size="small" type="info" effect="plain">演示环境 · 库存与流水为本地种子数据</el-tag>
        </div>
      </div>

      <el-tabs v-model="tab" class="rpt-tabs">
        <el-tab-pane label="库存收支" name="stock">
          <el-table :data="rows" size="small" border row-class-name="rpt-row-click" @row-click="openLedger">
            <el-table-column prop="code" label="料号" width="118" />
            <el-table-column prop="name" label="器材名称" min-width="130" />
            <el-table-column prop="spec" label="规格" min-width="120" />
            <el-table-column prop="unit" label="单位" width="64" align="center" />
            <el-table-column prop="open" label="期初" width="76" align="right" />
            <el-table-column label="入库" width="76" align="right">
              <template #default="{ row }"><span :class="{ 'rpt-cell-link': row.in > 0 }">{{ row.in || '—' }}</span></template>
            </el-table-column>
            <el-table-column label="领用出库" width="90" align="right">
              <template #default="{ row }">
                <span :class="row.out ? 'rpt-diff' : ''">{{ row.out || '—' }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="back" label="退库" width="70" align="right" />
            <el-table-column prop="moveIn" label="调入" width="70" align="right" />
            <el-table-column prop="moveOut" label="调出" width="70" align="right" />
            <el-table-column prop="adjust" label="调整" width="70" align="right" />
            <el-table-column prop="close" label="期末" width="80" align="right" />
            <el-table-column label="校验" width="96" align="center">
              <template #default="{ row }">
                <el-tag v-if="balanced(row)" size="small" type="success" effect="plain">平</el-tag>
                <el-tag v-else size="small" type="danger" effect="plain">不平 {{ diffOf(row) }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="store" label="库房" width="96" />
          </el-table>
          <div class="rpt-hint">点击任意行查看该料号的逐笔对账明细（期初 → 收发 → 期末）。</div>
        </el-tab-pane>

        <el-tab-pane label="耗用与更换" name="usage">
          <div class="rpt-compare-grid">
            <div class="sw-panel">
              <div class="sw-panel-head"><span class="t">净领用 vs 实耗（件）</span></div>
              <EChart :option="usageOption" height="260px" />
              <div class="rpt-hint">净领用 = 领用出库 − 退库；实耗 = 已装用 + 更换确认。差额需在期末核对。</div>
            </div>
            <div class="sw-panel">
              <div class="sw-panel-head"><span class="t">更换次数（按器材类别）</span><span class="sp"></span><span class="hint">点击柱体查看更换工单</span></div>
              <EChart :option="replaceOption" height="260px" @click="onReplaceClick" />
              <div class="rpt-hint">更换次数按工单去重，同一工单更换多件时逐件计。</div>
            </div>
          </div>
          <div class="sw-panel" style="margin-top: 12px">
            <div class="sw-panel-head"><span class="t">更换工单</span><span class="sp"></span><span class="hint">共 {{ REPLACE_ORDERS.length }} 张</span></div>
            <el-table :data="REPLACE_ORDERS" size="small" border>
              <el-table-column prop="no" label="工单号" width="130" />
              <el-table-column prop="beacon" label="航标" min-width="130" />
              <el-table-column prop="part" label="部位 / 器材" width="140" />
              <el-table-column prop="oldCode" label="旧器材号" width="120" />
              <el-table-column prop="newCode" label="新器材号" width="120" />
              <el-table-column prop="date" label="更换日期" width="110" />
            </el-table>
          </div>
        </el-tab-pane>

        <el-tab-pane label="使用效率" name="efficiency">
          <div class="rpt-hint">
            服役天数 = 拆卸日 − 装用日（按自然日）；比值 = 实际服役天数 ÷ 参考寿命，保留 2 位。
            在用器材显示「截至期末」；缺安装期或寿命未核定的不给正式比值，标「待核定」。
          </div>
          <el-table :data="EFFICIENCY_ROWS" size="small" border>
            <el-table-column prop="code" label="器材号" width="120" />
            <el-table-column prop="beacon" label="航标" min-width="130" />
            <el-table-column prop="part" label="部位" width="120" />
            <el-table-column prop="install" label="装用日" width="110" />
            <el-table-column label="拆卸日" width="120">
              <template #default="{ row }">
                <span v-if="row.remove">{{ row.remove }}</span>
                <el-tag v-else size="small" effect="plain">在用 · 截至期末</el-tag>
              </template>
            </el-table-column>
            <el-table-column label="实际服役天数" width="120" align="right">
              <template #default="{ row }">{{ row.days ?? '—' }}</template>
            </el-table-column>
            <el-table-column label="参考寿命（天）" width="120" align="right">
              <template #default="{ row }">
                <span v-if="row.life">{{ row.life }}</span>
                <el-tag v-else size="small" type="warning" effect="plain">待核定</el-tag>
              </template>
            </el-table-column>
            <el-table-column label="比值" width="120" align="right">
              <template #default="{ row }">
                <span v-if="ratio(row) !== null">{{ ratio(row) }}×</span>
                <el-tag v-else size="small" type="warning" effect="plain">待核定</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="note" label="说明" min-width="180" />
          </el-table>
          <div class="rpt-hint">比值 &lt; 1 表示提前更换，需在说明中给出原因；比值缺失不参与效率排名。</div>
        </el-tab-pane>
      </el-tabs>
    </RptShell>

    <DrillDrawer
      v-model="ledgerOpen"
      :title="ledgerRow ? ledgerRow.name : '对账明细'"
      :sub="ledgerRow ? '料号 ' + ledgerRow.code + ' · 期间 ' + f.period : ''"
      :snapshot="cur"
      width="720px"
      @export="exportLedger"
    >
      <template v-if="ledgerRow">
        <div class="rpt-sec">
          <div class="sw-field-grid three">
            <div class="sw-field"><div class="label">期初余额</div><div class="val">{{ ledgerRow.open }} {{ ledgerRow.unit }}</div></div>
            <div class="sw-field"><div class="label">期末余额</div><div class="val">{{ ledgerRow.store }} {{ ledgerRow.unit }}</div></div>
            <div class="sw-field"><div class="label">校验</div><div class="val">{{ balanced(ledgerRow) ? '期初 + 收发 = 期末' : '差额 ' + diffOf(ledgerRow) }}</div></div>
          </div>
        </div>
        <div class="rpt-sec">
          <div class="sw-panel-head"><span class="t">逐笔单据与余额</span><span class="sp"></span><span class="hint">按业务日期排序</span></div>
          <el-table :data="STOCK_LEDGER" size="small" border>
            <el-table-column prop="date" label="日期" width="100" />
            <el-table-column prop="doc" label="单据号" width="120" />
            <el-table-column prop="type" label="业务类型" width="120" />
            <el-table-column label="数量" width="90" align="right">
              <template #default="{ row }"><span :class="row.qty < 0 ? 'rpt-diff' : ''">{{ row.qty > 0 ? '+' + row.qty : row.qty }}</span></template>
            </el-table-column>
            <el-table-column prop="bal" label="余额" width="80" align="right" />
            <el-table-column prop="note" label="说明" min-width="160" />
          </el-table>
        </div>
        <div class="rpt-sec">
          <div class="sw-panel-head"><span class="t">待匹配流水</span><span class="sp"></span><span class="hint">未匹配前不并入余额</span></div>
          <el-table :data="LEDGER_PENDING" size="small" border>
            <el-table-column prop="doc" label="单据号" width="110" />
            <el-table-column prop="date" label="日期" width="110" />
            <el-table-column prop="qty" label="数量" width="80" align="right" />
            <el-table-column prop="note" label="说明" min-width="180" />
          </el-table>
        </div>
      </template>
      <template #footer>
        <span class="rpt-hint">跨库调拨只在调入库与调出库各记一端，不做重复合计。</span>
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
  KIT_CATEGORIES, STOCK_ROWS, USAGE_MONTHS, USAGE_SERIES,
  REPLACE_SERIES, REPLACE_ORDERS, EFFICIENCY_ROWS, STOCK_LEDGER, LEDGER_PENDING
} from '../../mock/report-beacon-data'

const meta = REPORT_MAP['equipment-usage']
const snaps = snapshotsOf('equipment-usage')
const curId = ref(snaps[0].id)
const cur = computed(() => snaps.find((s) => s.id === curId.value) || snaps[0])
const tab = ref('stock')

const f = reactive({ period: '2026-11', store: 'all', cat: 'all', spec: '', keyword: '', unit: '' })
const applied = reactive({ ...f })

const exportMeta = computed(() => ({
  scope: '器材使用范围：海口 / 徐闻器材库 · 期间 ' + applied.period,
  bookLabel: '航标器材使用报表（库存收支 + 耗用与更换 + 使用效率）'
}))

const specOptions = computed(() => Array.from(new Set(STOCK_ROWS.map((r) => r.spec))))
const rows = computed(() => STOCK_ROWS.filter((r) => {
  if (applied.cat !== 'all' && r.cat !== applied.cat) return false
  if (applied.spec && r.spec !== applied.spec) return false
  if (applied.store !== 'all' && r.store !== applied.store) return false
  if (applied.keyword && !(r.code + r.name + (r.spec || '')).includes(applied.keyword)) return false
  return true
}))
const countIn = computed(() => rows.value.filter((r) => r.in > 0).length)
const countOut = computed(() => rows.value.filter((r) => r.out < 0).length)

function diffOf(row) {
  const v = row.open + row.in + row.back + row.moveIn + row.adjust + row.out + row.moveOut - row.close
  return Number(v.toFixed(2))
}
function balanced(row) { return diffOf(row) === 0 }

const usageOption = computed(() => ({
  tooltip: { trigger: 'axis' },
  legend: { data: ['净领用', '实耗'], right: 8, top: 0, itemWidth: 12, itemHeight: 8 },
  grid: { left: 42, right: 16, top: 34, bottom: 28 },
  xAxis: { type: 'category', data: USAGE_MONTHS, axisLine: { lineStyle: { color: '#d5ddea' } }, axisLabel: { color: '#6b7a90' } },
  yAxis: { type: 'value', name: '件', nameTextStyle: { color: '#8a99ad' }, splitLine: { lineStyle: { color: '#eef2f7' } } },
  series: [
    { name: '净领用', type: 'bar', barWidth: 12, data: USAGE_SERIES.net, itemStyle: { color: '#2f6fd0' } },
    { name: '实耗', type: 'bar', barWidth: 12, data: USAGE_SERIES.actual, itemStyle: { color: '#22a06b' } }
  ]
}))

const replaceOption = computed(() => ({
  tooltip: { trigger: 'axis' },
  legend: { right: 8, top: 0, itemWidth: 12, itemHeight: 8 },
  grid: { left: 42, right: 16, top: 34, bottom: 28 },
  xAxis: { type: 'category', data: USAGE_MONTHS, axisLine: { lineStyle: { color: '#d5ddea' } }, axisLabel: { color: '#6b7a90' } },
  yAxis: { type: 'value', name: '次', nameTextStyle: { color: '#8a99ad' }, splitLine: { lineStyle: { color: '#eef2f7' } } },
  series: REPLACE_SERIES.map((s, i) => ({
    name: s.name, type: 'bar', barWidth: 9, data: s.data,
    itemStyle: { color: ['#e9a23b', '#7a6ff0', '#3aa8c1'][i % 3] }
  }))
}))

function onReplaceClick() {
  ElMessage.info('演示环境：更换工单已按器材类别汇总，明细见下方更换工单表')
}

const ledgerOpen = ref(false)
const ledgerRow = ref(null)
function openLedger(row) {
  ledgerRow.value = row
  ledgerOpen.value = true
}

function ratio(row) {
  if (!row.days || !row.life) return null
  return (row.days / row.life).toFixed(2)
}

function onQuery() {
  Object.assign(applied, f)
  ElMessage.success('已按当前条件重新取数（版次 ' + cur.value.ver + '）')
}
function onReset() {
  Object.assign(f, { period: '2026-11', store: 'all', cat: 'all', spec: '', keyword: '', unit: '' })
  Object.assign(applied, f)
}
function onSnap(id) { curId.value = id }

function exportLedger() {
  downloadCsv('器材对账明细_' + cur.value.id + '.csv',
    ['日期', '单据号', '业务类型', '数量', '余额', '说明'],
    STOCK_LEDGER.map((r) => [r.date, r.doc, r.type, r.qty, r.bal, r.note || '']))
  ElMessage.success('已导出当前钻取结果，并记入导出留痕')
}

function onExport(mode) {
  if (mode === 'book') {
    downloadCsv('器材使用报表合册_' + cur.value.id + '.csv',
      ['表', '料号 / 项目', '规格 / 部位', '单位', '数值'],
      [
        ...STOCK_ROWS.map((r) => ['库存收支', r.code + ' ' + r.name, r.spec, r.unit, '期初 ' + r.open + ' · 期末 ' + r.store]),
        ...EFFICIENCY_ROWS.map((r) => ['使用效率', r.code, r.part, '天', (r.days ?? '待核定') + ' / ' + (r.life ?? '待核定')])
      ])
  } else {
    downloadCsv('航标器材使用_' + cur.value.id + '.csv',
      ['料号', '器材名称', '规格', '单位', '期初', '入库', '领用出库', '退库', '调入', '调出', '调整', '期末', '库房'],
      rows.value.map((r) => [r.code, r.name, r.spec, r.unit, r.open, r.in, r.out, r.back, r.moveIn, r.moveOut, r.adjust, r.store, r.store]))
  }
  ElMessage.success('导出完成：表头已带业务截止时间、统计范围与版次（' + cur.value.id + '），并记入审计留痕')
}
</script>

<style scoped>
.rpt-tabs { margin-top: 4px; }
</style>
