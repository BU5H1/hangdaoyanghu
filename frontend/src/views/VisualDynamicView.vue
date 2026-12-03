<template>
  <div class="vs-page">
    <div class="vs-head">
      <div>
        <h1>航道动态信息综合展示</h1>
        <div class="sub">
          按航段综合展示有效航标、水文站、气象站与工作船的当前监测状态：同一快照下区分「当前 / 数据过期 / 暂无观测 / 连接异常 / 待核实」，
          当前记录按「采集时刻 + 有效版本」选定，迟到样本只进入历史序列，过期对象保留最后有效值与测时。
        </div>
      </div>
      <span class="vs-sample">{{ SAMPLE_TAG }}</span>
      <span class="sp"></span>
      <div class="acts">
        <el-switch v-model="autoRefresh" size="small" @change="onAuto" />
        <span class="vs-muted">自动刷新（30 秒重新读取一次快照）</span>
        <span class="vs-badge info" :title="'最近一次数据到达时刻（数据快照），不随刷新按钮或定时器变化'">
          <span class="sym">↻</span>最近数据 {{ fmtClock(lastRefreshAt) }}
        </span>
        <span class="vs-badge mute" :title="'本次会话重新读取快照的次数；刷新不会改变数据到达时刻'">
          <span class="sym">#</span>已读取 {{ refreshTimes }} 次
        </span>
        <el-button size="small" type="primary" @click="doRefresh(false)">手动刷新</el-button>
      </div>
    </div>

    <div class="vs-filter">
      <el-select v-model="seg" size="small" style="width: 228px" placeholder="航段">
        <el-option v-for="s in SEG_OPTIONS" :key="s.value" :label="s.label" :value="s.value" />
      </el-select>
      <el-select v-model="topic" size="small" style="width: 132px">
        <el-option label="全部主题" value="ALL" />
        <el-option v-for="t in TOPICS" :key="t.key" :label="t.label" :value="t.key" />
      </el-select>
      <el-select v-model="stateFilter" size="small" style="width: 140px">
        <el-option v-for="s in STATE_FILTERS" :key="s.value" :label="s.label" :value="s.value" />
      </el-select>
      <el-checkbox v-model="pendingOnly" size="small">仅看待核实</el-checkbox>
      <span class="sp"></span>
      <span class="vs-muted">刷新保留选中对象、地图视口与列表筛选</span>
      <el-button size="small" @click="resetFilters">重置筛选</el-button>
      <el-button size="small" @click="exportOpen = true">导出</el-button>
    </div>

    <div class="vs-kpis">
      <div
        v-for="c in CARD_STATS"
        :key="c.topic"
        class="vs-kpi clickable"
        :class="[{ on: topic === c.topic }, c.stale > 0 ? 'warn' : 'ok']"
        :title="'点击等价切换主题筛选：' + c.label"
        @click="pickCard(c.topic)"
      >
        <div class="k">{{ c.label }}<span class="hint">全量接入</span></div>
        <div class="v">
          <span class="num">{{ c.total }}</span>
          <span class="u">{{ c.unit }}</span>
        </div>
        <div class="f">
          <span class="vs-badge stale"><span class="sym">○</span>过期 {{ c.stale }}</span>
          <span v-if="c.offline > 0" class="vs-badge bad"><span class="sym">⚡</span>连接异常 {{ c.offline }}</span>
          <span v-if="c.noobs > 0" class="vs-badge mute"><span class="sym">–</span>暂无观测 {{ c.noobs }}</span>
          <span v-if="c.pending > 0" class="vs-badge warn"><span class="sym">◐</span>待核实 {{ c.pending }}</span>
          <span class="scope">本页加载 {{ c.shown }}</span>
        </div>
      </div>
    </div>
    <div class="dyn-scope">
      {{ CARD_SCOPE_NOTE }}　{{ TTL_NOTE }}
    </div>

    <div class="vs-banner info">
      <span class="ico">ⓘ</span>
      <div>
        <b>迟到样本已按口径处理：</b>{{ LATE_CASE.name }}（{{ LATE_CASE.code }}）最新采集时刻
        {{ fmtClock(LATE_CASE.currentAt) }}，当前值仍为潮位 {{ num(LATE_CASE.currentValue, 2) }} m（v{{ LATE_CASE.version }}）；
        {{ fmtClock(LATE_CASE.lateReceivedAt) }} 收到采集于 {{ fmtClock(LATE_CASE.lateAt) }} 的补报
        {{ num(LATE_CASE.lateValue, 2) }} m（v4，重复接收 {{ LATE_CASE.receivedCount }} 次已去重），该样本只进入历史序列，不覆盖当前值 →
        右下「近期趋势」可见补报标记。
        <button class="dyn-link" @click="locateLate">定位该对象</button>
      </div>
    </div>

    <div class="vs-split main-right dyn-main">
      <div class="vs-panel dyn-map">
        <div class="vs-panel-head">
          <span class="t">监测对象分布</span>
          <span class="vs-badge info"><span class="sym">▤</span>{{ DATUM }}</span>
          <span class="sp"></span>
          <span class="hint">实心＝当前；空心＝数据过期 / 暂无观测 / 未知；⚡＝连接异常</span>
        </div>
        <MapViewport
          ref="vpRef"
          class="dyn-vp"
          style="height: 430px"
          :features="mapFeatures"
          mode="select"
          :selected="selectedCode"
          :center="mapCenter"
          :zoom="11"
          :datum="DATUM"
          :interactive="true"
          @pick="onPick"
        />
        <div class="vs-legend dyn-legend">
          <span><i class="lg solid"></i>当前</span>
          <span><i class="lg hollow"></i>数据过期（空心 + 文字）</span>
          <span><i class="lg hollow muted"></i>暂无观测</span>
          <span><i class="lg bolt">⚡</i>连接异常</span>
          <span><i class="lg tri"></i>水文站</span>
          <span><i class="lg dia"></i>气象站</span>
          <span><i class="lg sq"></i>工作船</span>
          <span class="vs-muted">选中对象加圆环高亮</span>
        </div>
        <div class="vs-note" v-if="!mapFeatures.length">
          当前筛选条件下无监测对象，地图为空属正常结果；请调整航段、主题或数据状态筛选。
        </div>
      </div>

      <div class="vs-panel dyn-list">
        <div class="vs-panel-head">
          <span class="t">对象列表</span>
          <span class="vs-badge info"><span class="sym">Σ</span>{{ listTopic === 'ALL' ? '四类对象' : topicLabel(listTopic) }}</span>
          <span class="sp"></span>
          <span class="hint">点击表头可排序：编码 / 名称 / 状态 / 测时</span>
        </div>
        <div v-if="!rows.length" class="vs-empty">
          <div class="t">当前筛选条件下无对象</div>
          <div>已应用：{{ segLabel }} · {{ topicLabelAll }} · {{ stateLabel }}{{ pendingOnly ? ' · 仅看待核实' : '' }}。</div>
        </div>
        <div v-else class="dyn-rows">
          <table class="vs-table">
            <thead>
              <tr>
                <th
                  v-for="col in cols"
                  :key="col.key"
                  :style="{ width: col.w + 'px' }"
                  :class="{ sortable: sortable(col.key) }"
                  @click="toggleSort(col.key)"
                >
                  {{ col.label }}<em v-if="sortKey === col.key">{{ sortDir === 'asc' ? ' ▲' : ' ▼' }}</em>
                </th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="row in rows"
                :id="'dyn-row-' + row.code"
                :key="row.id"
                class="dyn-tr"
                :class="{ pick: row.code === selectedCode }"
                @click="selectByRow(row)"
              >
                <td v-for="col in cols" :key="col.key" :title="row.titles[col.key] || ''">
                  <template v-if="col.key === 'state'">
                    <span class="vs-badge" :class="toneOf(row.state)">
                      <span class="sym">{{ symOf(row.state) }}</span>{{ row.cells.state }}
                    </span>
                  </template>
                  <span v-else-if="col.mono" class="vs-mono">{{ row.cells[col.key] }}</span>
                  <span v-else>{{ row.cells[col.key] }}</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <div class="dyn-list-foot">
          <span>命中 <b>{{ rows.length }}</b> 个（已加载 {{ OBJECTS.length }} 个，卡片为全量接入口径）</span>
          <span class="sp"></span>
          <span class="vs-muted">船舶运行状态仅取业务上报，不按 GPS / AIS 位置推断</span>
        </div>
      </div>
    </div>

    <div class="vs-panel dyn-detail">
      <div class="vs-panel-head">
        <span class="t">对象详情{{ selectedObj ? ' · ' + selectedObj.code + ' ' + selectedObj.name : '' }}</span>
        <span v-if="selectedObj" class="vs-badge" :class="toneOf(stateOfSelected)">
          <span class="sym">{{ symOf(stateOfSelected) }}</span>{{ statusOf(stateOfSelected).text }}
        </span>
        <span class="sp"></span>
        <span v-if="selectedObj" class="vs-source">
          <span class="h">来源</span>
          <span class="id" title="打开只读原单" @click="openSource">{{ selectedSrc.id }} · {{ selectedSrc.name }} {{ selectedSrc.version }}</span>
        </span>
        <el-button size="small" :disabled="!selectedObj" @click="goHistory">历史分析</el-button>
      </div>

      <div v-if="!selectedObj" class="vs-empty">
        <div class="t">请在地图或对象列表中选择一个监测对象</div>
        <div>选中后可查看当前值、单位与基准、来源与质量、最近采集时刻与数据状态；地图圆环与列表行同步高亮。</div>
      </div>
      <div v-else class="dyn-detail-body">
        <div class="dyn-detail-left">
          <div class="vs-field-grid three">
            <div v-for="(f, i) in fields" :key="i" class="vs-field">
              <span class="label">{{ f.k }}</span>
              <span
                class="val"
                :class="{ 'vs-mono': f.mono, 'vs-strong': f.strong, 'vs-muted': f.muted, 'dyn-linkval': f.link === 'source' }"
                @click="f.link === 'source' ? openSource() : null"
              >{{ f.v }}</span>
            </div>
          </div>
        </div>
        <div class="dyn-detail-right">
          <div class="vs-tabs dyn-tabs">
            <span
              v-for="t in selectedTabs"
              :key="t.key"
              class="dyn-tab"
              :class="{ on: activeTab === t.key }"
              @click="activeTab = t.key"
            >{{ t.label }}</span>
          </div>

          <!-- 航标：业务 / 通信双轨状态时间带 -->
          <div v-if="selectedObj.topic === 'beacon' && activeTab === 'band'" class="dyn-band">
            <div v-if="band" class="dyn-band-inner">
              <div v-for="row in band.rows" :key="row.key" class="band-row">
                <span class="band-lb">{{ row.label }}</span>
                <div class="band-bar">
                  <span
                    v-for="(s, i) in row.segments"
                    :key="i"
                    class="band-seg"
                    :class="'tone-' + s.code"
                    :style="{ width: ((s.to - s.from) / (band.end - band.start) * 100).toFixed(2) + '%' }"
                    :title="fmtTime(s.from) + '–' + fmtTime(s.to) + ' · ' + s.text + ' · 来源 ' + selectedSrc.id + ' · 质量 ' + selectedObj.quality"
                  >
                    <em v-if="s.to - s.from >= 2 * 3600000">{{ s.text }}</em>
                  </span>
                </div>
              </div>
              <div class="band-axis">
                <span>{{ fmtTime(band.start) }}</span>
                <span>{{ fmtTime(band.start + (band.end - band.start) / 2) }}</span>
                <span>{{ fmtTime(band.end) }}</span>
              </div>
              <div class="vs-legend dyn-band-legend">
                <span><i class="lg tone-ok"></i>正常</span>
                <span><i class="lg tone-warn"></i>告警 / 待核实</span>
                <span><i class="lg tone-unknown"></i>未知（中断后不推断）</span>
                <span><i class="lg tone-bad"></i>中断</span>
              </div>
              <div class="vs-note">业务状态取航标遥测业务报文，通信状态取链路心跳，两轨分别记录；中断时段业务状态显示「未知」，不按历史值或位置推断。悬停色块可查看时间段与状态。</div>
            </div>
            <div v-else class="vs-empty"><div class="t">该航标暂无状态时间带记录</div></div>
          </div>

          <!-- 航标：状态变更记录 -->
          <div v-else-if="selectedObj.topic === 'beacon' && activeTab === 'notes'" class="dyn-notes">
            <div v-if="!bandNotes(selectedObj).length" class="vs-empty"><div class="t">近 24 小时无状态变更</div></div>
            <table v-else class="vs-table">
              <thead><tr><th>时间段</th><th>变更说明</th></tr></thead>
              <tbody>
                <tr v-for="(n, i) in bandNotes(selectedObj)" :key="i">
                  <td class="vs-mono">{{ n.time }}</td>
                  <td>{{ n.note }}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <!-- 水文：一次一个要素一个单位 -->
          <div v-else-if="selectedObj.topic === 'hydro' && activeTab === 'trend'" class="dyn-chart">
            <div class="dyn-chart-bar">
              <span class="vs-muted">要素（一次只看一个要素、一个单位）</span>
              <el-select v-model="hydroElement" size="small" style="width: 138px">
                <el-option v-for="e in elementsFor('hydro')" :key="e.key" :label="e.label + '（' + e.unit + '）'" :value="e.key" />
              </el-select>
              <span class="sp"></span>
              <span class="vs-muted">横轴北京时间 · 悬停查看采集时刻 / 原值 / 来源 / 质量</span>
            </div>
            <EChart v-if="trendOpt" :option="trendOpt" height="240px" />
            <div v-else class="vs-empty"><div class="t">暂无观测，无趋势序列</div><div>站点未收到有效样本，不做补 0 或插值。</div></div>
            <div v-if="selectedObj.lateSample" class="vs-banner warn">
              <span class="ico">◐</span>
              <div>
                该站点存在迟到补报：{{ fmtClock(selectedObj.lateSample.at) }} 采集的潮位 {{ num(selectedObj.lateSample.tide, 2) }} m 于
                {{ fmtClock(selectedObj.lateSample.receivedAt) }} 到达（v{{ selectedObj.lateSample.version }}）。图中补报点已按采集时刻归位，当前值仍取 {{ fmtClock(selectedObj.current.collectAt) }} 的 v{{ selectedObj.current.version }}。
              </div>
            </div>
          </div>

          <!-- 气象：不同量纲分图 -->
          <div v-else-if="selectedObj.topic === 'meteo' && activeTab === 'trend'" class="dyn-charts">
            <div v-if="stateOfSelected === 'offline'" class="vs-banner warn">
              <span class="ico">⚡</span>
              <div>
                站点连接异常（{{ fmtClock(selectedObj.linkDownAt) }} 起）：不计入过期数，当前值显示「—」并标注原因，不做补 0 或插值；
                最后有效观测 {{ selectedObj.lastValid ? fmtDateTimeSec(selectedObj.lastValid.collectAt) : '—（无历史有效观测）' }}。
              </div>
            </div>
            <div class="dyn-chart">
              <div class="dyn-chart-title">风速（m/s）</div>
              <EChart v-if="windOpt" :option="windOpt" height="200px" />
              <div v-else class="vs-empty"><div class="t">暂无观测，无趋势序列</div></div>
            </div>
            <div class="dyn-chart">
              <div class="dyn-chart-title">能见度（km）</div>
              <EChart v-if="visOpt" :option="visOpt" height="200px" />
              <div v-else class="vs-empty"><div class="t">暂无观测，无趋势序列</div></div>
            </div>
            <div class="vs-note">风速与能见度量纲不同，按要素分图展示，一张图只有一个单位；悬停查看采集时刻、原值、来源与质量。</div>
          </div>

          <!-- 工作船：最近位置序列 -->
          <div v-else-if="selectedObj.topic === 'vessel' && activeTab === 'track'" class="dyn-chart">
            <EChart v-if="trackOpt" :option="trackOpt" height="240px" />
            <div v-else class="vs-empty"><div class="t">暂无定位记录</div></div>
            <div v-if="trackInfo.gapNote" class="vs-note warn">{{ trackInfo.gapNote }}</div>
            <div v-if="trackInfo.note" class="vs-note warn">{{ trackInfo.note }}</div>
            <div class="dyn-track-meta">
              <span>定位点数 <b>{{ trackInfo.count }}</b></span>
              <span>起点 <b class="vs-mono">{{ trackInfo.startText }}</b></span>
              <span>终点 <b class="vs-mono">{{ trackInfo.endText }}</b></span>
              <span class="vs-muted">中断处不连线；位置来源逐点标注</span>
            </div>
            <div v-if="trackInfo.rows.length" class="dyn-track-table">
              <table class="vs-table">
                <thead>
                  <tr><th>#</th><th>时刻</th><th>经度</th><th>纬度</th><th>航速</th><th>航向</th><th>位置来源</th><th>质量</th></tr>
                </thead>
                <tbody>
                  <template v-for="(r, i) in trackInfo.rows" :key="i">
                    <tr v-if="r.gap" class="dyn-gap-row"><td colspan="8">— {{ r.text }} —</td></tr>
                    <tr v-else>
                      <td class="num">{{ r.no }}</td>
                      <td class="vs-mono">{{ r.t }}</td>
                      <td class="vs-mono">{{ r.lng }}</td>
                      <td class="vs-mono">{{ r.lat }}</td>
                      <td class="num">{{ r.sog }} kn</td>
                      <td class="num">{{ r.cog }}</td>
                      <td>{{ r.source }}</td>
                      <td>{{ r.quality }}</td>
                    </tr>
                  </template>
                </tbody>
              </table>
            </div>
          </div>

          <!-- 工作船：航速趋势 -->
          <div v-else-if="selectedObj.topic === 'vessel' && activeTab === 'sog'" class="dyn-chart">
            <div class="dyn-chart-title">航速（kn）</div>
            <EChart v-if="sogOpt" :option="sogOpt" height="230px" />
            <div v-else class="vs-empty"><div class="t">暂无观测，无趋势序列</div></div>
            <div class="vs-note">航速来自定位报文；运行状态与航速分别取业务上报与定位数据，不用定位推断业务状态。</div>
          </div>
        </div>
      </div>
    </div>

    <el-dialog v-model="exportOpen" title="导出当前查询结果" width="880px">
      <div class="vs-panel">
        <div class="vs-panel-head">
          <span class="t">导出随附口径</span>
          <span class="sp"></span>
          <span class="hint">主题 / 范围 / 时间 / 坐标基准 / 单位 / 来源版本</span>
        </div>
        <div class="vs-field-grid three">
          <div v-for="(m, i) in exportMetaRows" :key="i" class="vs-field">
            <span class="label">{{ m.k }}</span>
            <span class="val">{{ m.v }}</span>
          </div>
        </div>
      </div>
      <div class="vs-panel dyn-export-table">
        <div class="vs-panel-head"><span class="t">对象清单（{{ exportRows.length }} 条）</span></div>
        <table class="vs-table">
          <thead>
            <tr><th>编码</th><th>主题</th><th>对象采集时刻</th><th>数据状态</th><th>来源</th><th>质量</th></tr>
          </thead>
          <tbody>
            <tr v-for="r in exportRows" :key="r.code">
              <td class="vs-mono">{{ r.code }}</td>
              <td>{{ r.topicText }}</td>
              <td class="vs-mono">{{ r.at }}</td>
              <td>{{ r.stateText }}</td>
              <td>{{ r.source }}</td>
              <td>{{ r.quality }}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <template #footer>
        <span class="vs-muted">导出内容与页面当前筛选一致；迟到样本仅出现在历史说明中，不改变当前值。</span>
        <el-button size="small" @click="exportOpen = false">关闭</el-button>
        <el-button size="small" type="primary" @click="downloadCsv">下载 CSV</el-button>
      </template>
    </el-dialog>

    <el-drawer v-model="sourceOpen" title="来源原单（只读）" size="420px">
      <div v-if="!selectedObj" class="vs-empty"><div class="t">未选择对象</div></div>
      <table v-else class="vs-table">
        <tbody>
          <tr v-for="(r, i) in sourceRows" :key="i">
            <th style="width: 132px">{{ r.k }}</th>
            <td>{{ r.v }}</td>
          </tr>
        </tbody>
      </table>
      <div class="vs-note">只读原单，关闭后保留当前选中对象、列表筛选与地图视口，不做任何回写。</div>
    </el-drawer>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, nextTick, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import EChart from '../components/report/EChart.vue'
import MapViewport from '../components/visual/MapViewport.vue'
import {
  SAMPLE_TAG, DATUM, statusOf, sourceOf, fmtTime, fmtDateTimeSec, num
} from '../mock/visual-common'
import {
  SNAPSHOT_AT, TTL_NOTE, TOPICS, topicLabel, CARD_STATS, SEG_OPTIONS, STATE_FILTERS,
  OBJECTS, dataState, needsReview, beaconBand, bandNotes, fmtClock,
  listColumns, listRows, detailFields, tabsFor, sourceRecord,
  exportMeta, exportObjectRows, elementsFor, trendOption, trackOption, trackRows,
  LATE_CASE
} from '../mock/visual-dynamic'

const router = useRouter()

// 头部刷新：lastRefreshAt 是「数据到达时刻」，刷新只重新读取快照，不改变它（不得用定时器时间冒充数据到达时间）
const autoRefresh = ref(true)
const lastRefreshAt = ref(LATE_CASE.lateReceivedAt)
const refreshTimes = ref(0)
const refreshTimer = ref(null)

function markRead() {
  refreshTimes.value += 1
}

function doRefresh(silent) {
  markRead()
  // 刷新不重建选中对象与筛选：只重新读取同一快照
  if (!silent) {
    ElMessage.success('已重新读取快照：数据到达时刻仍为 ' + fmtClock(lastRefreshAt.value) + '，未收到新样本；选中对象与筛选保持不变')
  }
}
function onAuto(v) {
  if (v) {
    ElMessage.info('已开启自动刷新：每 30 秒重新读取一次快照（不改变数据到达时刻）')
  } else {
    ElMessage.info('已关闭自动刷新，可手动刷新')
  }
}

onMounted(() => {
  markRead()
  refreshTimer.value = window.setInterval(() => {
    if (autoRefresh.value) markRead()
  }, 30000)
})
onBeforeUnmount(() => {
  if (refreshTimer.value) window.clearInterval(refreshTimer.value)
})

// ---------------- 筛选
const seg = ref('ALL')
const topic = ref('ALL')
const stateFilter = ref('all')
const pendingOnly = ref(false)

const CARD_SCOPE_NOTE = '卡片数字为全量接入口径（不随筛选变化），「本页加载」为当前航段演示对象数；连接异常、暂无观测、待核实单独计入各卡状态区，不混入过期数。'

const segLabel = computed(() => {
  const hit = SEG_OPTIONS.filter((s) => s.value === seg.value)[0]
  return hit ? hit.label : '全部授权航段'
})
const topicLabelAll = computed(() => (topic.value === 'ALL' ? '全部主题' : topicLabel(topic.value)))
const stateLabel = computed(() => {
  const hit = STATE_FILTERS.filter((s) => s.value === stateFilter.value)[0]
  return hit ? hit.label : '全部状态'
})
const listTopic = computed(() => (topic.value === 'ALL' ? 'ALL' : topic.value))

const filteredObjects = computed(() =>
  OBJECTS.filter((o) => {
    if (seg.value !== 'ALL' && o.segId !== seg.value) return false
    if (topic.value !== 'ALL' && o.topic !== topic.value) return false
    if (stateFilter.value !== 'all' && dataState(o) !== stateFilter.value) return false
    if (pendingOnly.value && !needsReview(o)) return false
    return true
  })
)

function pickCard(t) {
  topic.value = topic.value === t ? 'ALL' : t
}
function resetFilters() {
  seg.value = 'ALL'
  topic.value = 'ALL'
  stateFilter.value = 'all'
  pendingOnly.value = false
  ElMessage.info('已重置筛选条件；选中对象保持不变')
}

// ---------------- 列表排序（刷新与筛选均保留）
const sortKey = ref('')
const sortDir = ref('asc')
const SORTABLE = ['code', 'name', 'state', 'at']
const STATE_RANK = { ok: 0, pending: 1, stale: 2, offline: 3, noobs: 4, unknown: 5 }

function sortable(key) {
  return SORTABLE.indexOf(key) >= 0
}
function toggleSort(key) {
  if (!sortable(key)) return
  if (sortKey.value === key) {
    sortDir.value = sortDir.value === 'asc' ? 'desc' : 'asc'
  } else {
    sortKey.value = key
    sortDir.value = 'asc'
  }
}
function accessor(o, key) {
  if (key === 'at') return o.current && o.current.collectAt ? o.current.collectAt : 0
  if (key === 'state') {
    const r = STATE_RANK[dataState(o)]
    return r === undefined ? 9 : r
  }
  return String(o[key] || '')
}
const sortedObjects = computed(() => {
  const arr = filteredObjects.value.slice()
  if (!sortKey.value) return arr
  arr.sort((a, b) => {
    const va = accessor(a, sortKey.value)
    const vb = accessor(b, sortKey.value)
    if (va === vb) return 0
    const r = va > vb ? 1 : -1
    return sortDir.value === 'asc' ? r : -r
  })
  return arr
})
const rows = computed(() => listRows(sortedObjects.value))
const cols = computed(() => listColumns(listTopic.value))

// ---------------- 选中对象
const selectedCode = ref(LATE_CASE.code)
const vpRef = ref(null)
const selectedObj = computed(() => sortedObjects.value.concat(OBJECTS).filter((o) => o.code === selectedCode.value)[0] || null)
const stateOfSelected = computed(() => (selectedObj.value ? dataState(selectedObj.value) : 'unknown'))
const selectedSrc = computed(() => (selectedObj.value ? sourceOf(selectedObj.value.sourceKey) : { id: '—', name: '—', version: '—' }))
const fields = computed(() => (selectedObj.value ? detailFields(selectedObj.value) : []))
const selectedTabs = computed(() => (selectedObj.value ? tabsFor(selectedObj.value.topic) : []))
const activeTab = ref('')

function syncTab() {
  const list = selectedTabs.value
  activeTab.value = list.length ? list[0].key : ''
}
watch(() => selectedCode.value, syncTab, { immediate: true })

function selectObject(o, fromMap) {
  if (!o) return
  selectedCode.value = o.code
  nextTick(() => {
    const el = document.getElementById('dyn-row-' + o.code)
    if (el) el.scrollIntoView({ block: 'nearest' })
  })
  if (!fromMap && vpRef.value) {
    vpRef.value.focusPoint(o.lng, o.lat, 12.5)
  }
}
function selectByRow(row) {
  const hit = OBJECTS.filter((o) => o.code === row.code)[0]
  selectObject(hit, false)
}
function onPick(f) {
  if (!f) return
  const hit = OBJECTS.filter((o) => o.code === f.code)[0]
  if (hit) selectObject(hit, true)
}
function locateLate() {
  seg.value = 'ALL'
  topic.value = 'ALL'
  stateFilter.value = 'all'
  pendingOnly.value = false
  const hit = OBJECTS.filter((o) => o.code === LATE_CASE.code)[0]
  if (hit) {
    selectObject(hit, false)
    ElMessage.info('已定位 ' + LATE_CASE.code + '：详情内「近期趋势」可见 ' + fmtClock(LATE_CASE.lateAt) + ' 补报标记')
  }
}

// ---------------- 地图
const mapFeatures = computed(() =>
  filteredObjects.value.map((o) => {
    const st = dataState(o)
    const extra = st === 'stale' ? ' 数据过期' : st === 'offline' ? ' 连接异常' : st === 'noobs' ? ' 暂无观测' : ''
    return {
      id: o.id,
      name: o.name,
      code: o.code,
      type: o.topic,
      typeText: topicLabel(o.topic),
      segId: o.segId,
      lng: o.lng,
      lat: o.lat,
      shape: o.shape,
      color: o.color,
      status: st,
      label: o.code + extra
    }
  })
)
const mapCenter = computed(() => {
  const list = filteredObjects.value.length ? filteredObjects.value : OBJECTS
  const lat = list.reduce((s, o) => s + o.lat, 0) / list.length
  const lng = list.reduce((s, o) => s + o.lng, 0) / list.length
  return [Number(lat.toFixed(4)), Number(lng.toFixed(4))]
})

// ---------------- 趋势 / 轨迹
const hydroElement = ref('tide')
const band = computed(() => (selectedObj.value ? beaconBand(selectedObj.value) : null))
const trendOpt = computed(() => {
  if (!selectedObj.value) return null
  return trendOption(selectedObj.value, hydroElement.value)
})
const windOpt = computed(() => (selectedObj.value ? trendOption(selectedObj.value, 'wind') : null))
const visOpt = computed(() => (selectedObj.value ? trendOption(selectedObj.value, 'vis') : null))
const sogOpt = computed(() => (selectedObj.value ? trendOption(selectedObj.value, 'sog') : null))
const trackOpt = computed(() => (selectedObj.value ? trackOption(selectedObj.value) : null))
const trackInfo = computed(() => (selectedObj.value ? trackRows(selectedObj.value) : { rows: [], count: 0, startText: '—', endText: '—', gapNote: '', note: '' }))

// ---------------- 来源原单
const sourceOpen = ref(false)
const sourceRows = computed(() => (selectedObj.value ? sourceRecord(selectedObj.value) : []))
function openSource() {
  if (!selectedObj.value) return
  sourceOpen.value = true
}

// ---------------- 历史分析跳转（页面4）
function goHistory() {
  if (!selectedObj.value) return
  router.push({
    path: '/visual/spatial',
    query: { object: selectedObj.value.code, seg: selectedObj.value.segId, mode: 'space' }
  })
}

// ---------------- 导出
const exportOpen = ref(false)
const exportMetaRows = computed(() =>
  exportMeta({
    topicLabel: topicLabelAll.value,
    segLabel: segLabel.value,
    stateLabel: stateLabel.value,
    pendingOnly: pendingOnly.value,
    queriedAt: SNAPSHOT_AT,
    lastRefreshAt: lastRefreshAt.value,
    count: sortedObjects.value.length
  })
)
const exportRows = computed(() => exportObjectRows(sortedObjects.value))

function csvCell(v) {
  const s = v === null || v === undefined ? '' : String(v)
  return '"' + s.replace(/"/g, '""') + '"'
}
function downloadCsv() {
  const segMap = {}
  SEG_OPTIONS.forEach((s) => {
    segMap[s.value] = s.label
  })
  const head = ['编码', '名称', '主题', '航段', '数据状态', '对象采集时刻', '质量', '来源编号', '来源版本', '坐标基准', '导出说明']
  const lines = [head.map(csvCell).join(',')]
  sortedObjects.value.forEach((o) => {
    const c = o.current
    const src = sourceOf(o.sourceKey)
    lines.push([
      o.code, o.name, topicLabel(o.topic), segMap[o.segId] || o.segId,
      statusOf(dataState(o)).text,
      c ? fmtDateTimeSec(c.collectAt) : '—（' + (dataState(o) === 'noobs' ? '暂无观测' : '站点离线，无观测') + '）',
      o.quality, src.id, src.version, DATUM,
      '当前记录按采集时刻 + 有效版本选定；迟到样本只进历史；过期保留最后有效值与测时'
    ].map(csvCell).join(','))
  })
  const text = '\ufeff' + lines.join('\r\n')
  const blob = new Blob([text], { type: 'text/csv;charset=utf-8' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = '航道动态信息_' + fmtClock(SNAPSHOT_AT).replace(/:/g, '') + '.csv'
  a.click()
  URL.revokeObjectURL(a.href)
  ElMessage.success('已导出 ' + sortedObjects.value.length + ' 条对象记录（含口径与来源版本）')
}

// ---------------- 状态双编码
function toneOf(code) {
  return statusOf(code).tone
}
function symOf(code) {
  return statusOf(code).sym
}
</script>

<style scoped>
.dyn-scope {
  margin: 6px 0 10px;
  font-size: 12px;
  color: #6b7c93;
  line-height: 1.7;
}
.dyn-link {
  border: none;
  background: none;
  padding: 0 0 0 6px;
  color: #006fff;
  cursor: pointer;
  font-size: 12px;
}
.dyn-link:hover {
  text-decoration: underline;
}
.vs-filter .sp {
  flex: 1;
}
.dyn-main {
  margin-top: 10px;
  align-items: start;
}
.dyn-map {
  padding: 10px 12px 8px;
}
.dyn-vp {
  position: relative;
  width: 100%;
  height: 420px;
  border-radius: 6px;
  overflow: hidden;
}
.dyn-legend {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 16px;
  margin-top: 8px;
  font-size: 12px;
}
.dyn-legend .lg {
  display: inline-block;
  width: 12px;
  height: 12px;
  margin-right: 5px;
  vertical-align: -2px;
  border-radius: 50%;
  background: #019c6c;
}
.dyn-legend .lg.hollow {
  background: #fff;
  border: 2px solid #d9930b;
}
.dyn-legend .lg.hollow.muted {
  border-color: #8a99ad;
}
.dyn-legend .lg.bolt {
  background: none;
  border: none;
  color: #e04a4a;
  font-style: normal;
  font-size: 13px;
  line-height: 12px;
}
.dyn-legend .lg.tri {
  background: #d9930b;
  border-radius: 2px;
  clip-path: polygon(50% 0, 100% 100%, 0 100%);
}
.dyn-legend .lg.dia {
  background: #0f8b8d;
  border-radius: 2px;
  transform: rotate(45deg) scale(0.8);
}
.dyn-legend .lg.sq {
  background: #0d6b4c;
  border-radius: 2px;
}
.dyn-list {
  display: flex;
  flex-direction: column;
  min-width: 0;
}
.dyn-rows {
  max-height: 392px;
  overflow: auto;
}
.dyn-rows .vs-table th {
  position: sticky;
  top: 0;
  background: #f6f9fd;
  z-index: 1;
  font-weight: 600;
  white-space: nowrap;
}
.dyn-rows .vs-table th.sortable {
  cursor: pointer;
}
.dyn-rows .vs-table th em {
  font-style: normal;
  color: #006fff;
  font-size: 10px;
}
.dyn-rows .vs-table td {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 130px;
}
.dyn-tr {
  cursor: pointer;
}
.dyn-list-foot {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 6px 2px 0;
  font-size: 12px;
  color: #4a5a70;
  border-top: 1px dashed #e3ebf5;
  margin-top: 4px;
}
.dyn-list-foot .sp {
  flex: 1;
}
.dyn-detail {
  margin-top: 12px;
  padding-bottom: 12px;
}
.dyn-detail-body {
  display: grid;
  grid-template-columns: minmax(340px, 0.86fr) 1.14fr;
  gap: 16px;
  padding: 8px 4px 0;
}
.dyn-detail-left {
  min-width: 0;
}
.dyn-detail-right {
  min-width: 0;
  border-left: 1px solid #eef2f8;
  padding-left: 14px;
}
.dyn-linkval {
  color: #006fff;
  cursor: pointer;
}
.dyn-tabs {
  display: flex;
  gap: 6px;
  border-bottom: 1px solid #e8eef7;
  margin-bottom: 8px;
}
.dyn-tab {
  padding: 5px 12px;
  font-size: 12px;
  color: #5a6b82;
  cursor: pointer;
  border: 1px solid transparent;
  border-bottom: none;
  border-radius: 4px 4px 0 0;
}
.dyn-tab.on {
  color: #006fff;
  background: #f2f7ff;
  border-color: #dbe7fa;
  font-weight: 600;
}
.dyn-band-inner {
  padding: 2px 0 0;
}
.band-row {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 6px;
}
.band-lb {
  width: 64px;
  flex: none;
  font-size: 12px;
  color: #4a5a70;
}
.band-bar {
  flex: 1;
  display: flex;
  height: 20px;
  border-radius: 3px;
  overflow: hidden;
  background: #f2f5fa;
  border: 1px solid #e6edf6;
}
.band-seg {
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 2px;
  height: 100%;
  font-size: 10px;
  color: #fff;
  overflow: hidden;
  border-right: 1px solid rgba(255, 255, 255, 0.6);
}
.band-seg em {
  font-style: normal;
  white-space: nowrap;
}
.band-seg.tone-ok {
  background: #019c6c;
}
.band-seg.tone-warn {
  background: #e6a20b;
}
.band-seg.tone-unknown {
  background: #8a99ad;
}
.band-seg.tone-bad {
  background: #e04a4a;
}
.dyn-band-legend .lg.tone-ok {
  background: #019c6c;
}
.dyn-band-legend .lg.tone-warn {
  background: #e6a20b;
}
.dyn-band-legend .lg.tone-unknown {
  background: #8a99ad;
}
.dyn-band-legend .lg.tone-bad {
  background: #e04a4a;
}
.band-axis {
  display: flex;
  justify-content: space-between;
  margin: 2px 0 8px 72px;
  font-size: 11px;
  color: #8a99ad;
}
.dyn-notes table {
  width: 100%;
}
.dyn-chart {
  min-width: 0;
}
.dyn-chart-bar {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 4px;
  flex-wrap: wrap;
}
.dyn-chart-bar .sp {
  flex: 1;
}
.dyn-chart-title {
  font-size: 12px;
  font-weight: 600;
  color: #33455c;
  margin: 4px 0 2px;
}
.dyn-charts {
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.dyn-track-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 18px;
  font-size: 12px;
  color: #33455c;
  margin: 4px 0;
}
.dyn-track-table {
  max-height: 210px;
  overflow: auto;
  border: 1px solid #eef2f8;
  border-radius: 4px;
}
.dyn-track-table .vs-table th {
  position: sticky;
  top: 0;
  background: #f6f9fd;
  z-index: 1;
}
.dyn-gap-row td {
  text-align: center;
  color: #c0392b;
  background: #fff8f6;
  font-size: 11px;
}
.dyn-export-table {
  margin-top: 10px;
  max-height: 300px;
  overflow: auto;
}
.dyn-export-table .vs-table th {
  position: sticky;
  top: 0;
  background: #f6f9fd;
  z-index: 1;
}
</style>
