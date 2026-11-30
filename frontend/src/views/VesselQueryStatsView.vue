<template>
  <div class="page-wrap qs-page" v-loading="bootLoading">
    <div class="toolbar-title">
      <span class="bar" />
      <h3>工作船舶查询统计</h3>
      <span class="sub">档案 · 证书 · 定位统一口径，台账 / 地图 / 图表 / 导出共用同一查询快照</span>
      <div class="head-right">
        <el-button type="primary" :disabled="!snap" :icon="Download" @click="openExport">导出</el-button>
      </div>
    </div>

    <!-- 1. 组合查询工作台 -->
    <div class="panel filter-panel">
      <div class="f-line">
        <el-form :inline="true" class="f-form" @submit.prevent>
          <el-form-item label="编码或船名">
            <el-input v-model="filters.keyword" clearable placeholder="QZCB0001 / 琼港航海口005" style="width: 196px" @keyup.enter="runQuery" />
          </el-form-item>
          <el-form-item label="船舶种类">
            <el-select v-model="filters.vesselType" clearable placeholder="全部" style="width: 132px">
              <el-option v-for="o in dictOptions('vessel_type')" :key="o.value" :label="o.label" :value="o.value" />
            </el-select>
          </el-form-item>
          <el-form-item label="管理单位">
            <el-select v-model="filters.unitName" clearable filterable placeholder="全部" style="width: 190px">
              <el-option v-for="u in unitOptions" :key="u" :label="u" :value="u" />
            </el-select>
          </el-form-item>
          <el-form-item label="作业状态">
            <el-select v-model="filters.workStatus" clearable placeholder="全部" style="width: 128px">
              <el-option v-for="o in dictOptions('vessel_work_status')" :key="o.value" :label="o.label" :value="o.value" />
            </el-select>
          </el-form-item>
          <el-form-item label="航行区域">
            <el-select v-model="filters.sailingArea" clearable placeholder="全部" style="width: 128px">
              <el-option v-for="o in dictOptions('vessel_area')" :key="o.value" :label="o.label" :value="o.value" />
            </el-select>
          </el-form-item>
        </el-form>
        <div class="f-actions">
          <el-button :icon="MapLocation" :class="{ 'area-on': !!pendingArea }" @click="openArea">
            地图选区<span v-if="pendingArea" class="area-dot" />
          </el-button>
          <el-button @click="resetFilters">重置</el-button>
          <el-button type="primary" :icon="Search" @click="runQuery">查询</el-button>
        </div>
      </div>

      <div v-show="advOpen" class="f-line adv-line">
        <el-form :inline="true" class="f-form" @submit.prevent>
          <el-form-item label="停靠基地">
            <el-select v-model="filters.berthBase" clearable filterable placeholder="全部" style="width: 170px">
              <el-option v-for="b in baseOptions" :key="b" :label="b" :value="b" />
            </el-select>
          </el-form-item>
          <el-form-item label="维保周期">
            <el-select v-model="filters.maintenanceCycle" clearable placeholder="全部" style="width: 120px">
              <el-option v-for="o in dictOptions('vessel_cycle')" :key="o.value" :label="o.label" :value="o.value" />
            </el-select>
          </el-form-item>
          <el-form-item label="能耗等级">
            <el-select v-model="filters.energyLevel" clearable placeholder="全部" style="width: 112px">
              <el-option v-for="o in dictOptions('vessel_energy')" :key="o.value" :label="o.label" :value="o.value" />
            </el-select>
          </el-form-item>
          <el-form-item label="证书状态">
            <el-select v-model="filters.certStatus" clearable placeholder="全部" style="width: 122px">
              <el-option v-for="o in certOptions" :key="o.value" :label="o.label" :value="o.value" />
            </el-select>
          </el-form-item>
          <el-form-item label="档案状态">
            <el-select v-model="filters.archiveStatus" clearable placeholder="全部" style="width: 112px">
              <el-option label="有效" value="0" />
              <el-option label="已归档" value="1" />
            </el-select>
          </el-form-item>
          <el-form-item label="统计期间">
            <el-date-picker
              v-model="filters.period"
              type="daterange"
              value-format="YYYY-MM-DD"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              unlink-panels
              style="width: 250px"
            />
          </el-form-item>
        </el-form>
      </div>

      <div class="f-more">
        <el-button link type="primary" @click="advOpen = !advOpen">
          {{ advOpen ? '收起高级筛选' : '展开高级筛选' }}
        </el-button>
        <span v-if="pendingArea" class="f-hint">已选地图范围：{{ pendingAreaLabel }}（点击「查询」后生效）</span>
        <span v-else class="f-hint">未限定地图范围，按可查询范围统计</span>
      </div>
    </div>

    <div v-if="bootError" class="panel state-block">
      <el-icon class="st-icon"><Warning /></el-icon>
      <p>{{ bootError }}</p>
      <el-button type="primary" @click="bootstrap">重新加载</el-button>
    </div>

    <template v-else>
      <!-- 结果区上方：已应用条件 + 统计时间 -->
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
        <span v-if="!appliedTags.length" class="ap-none">全部船舶（未加条件）</span>
        <span class="ap-time">统计时间 {{ snap.at }}</span>
      </div>

      <div v-if="filtersDirty && !loading" class="dirty-tip">
        <el-icon><InfoFilled /></el-icon>
        筛选条件已修改，结果仍是上次查询快照，点击「查询」生效
        <el-button link type="primary" @click="runQuery">立即查询</el-button>
      </div>

      <div v-if="stale" class="stale-alert">
        <el-icon class="sa-icon"><Warning /></el-icon>
        <div class="sa-body">
          <div class="sa-title">数据已更新，当前页面仍是旧查询快照</div>
          <div class="sa-desc">避免同屏混合时点：重新查询后，台账、图表与导出将统一到新口径。</div>
        </div>
        <el-button size="small" type="primary" @click="runQuery">重新查询</el-button>
      </div>

      <!-- 2. 指标卡 -->
      <div v-if="snap && kpi" class="kpi-row">
        <div class="kpi">
          <div class="k-label">匹配船舶</div>
          <div class="k-value">{{ kpi.total }}<span class="k-unit">艘</span></div>
          <div class="k-foot">全量 {{ snap.totalAll }} 艘 · 按船舶编码去重</div>
        </div>
        <div class="kpi k-ok">
          <div class="k-label">存在有效位置</div>
          <div class="k-value">{{ kpi.pos }}<span class="k-unit">艘</span></div>
          <div class="k-foot">占匹配 {{ kpi.posRate }}% · 统计期间内最近有效船位</div>
        </div>
        <div class="kpi k-warn">
          <div class="k-label">证书临近到期</div>
          <div class="k-value">{{ kpi.warn }}<span class="k-unit">艘</span></div>
          <div class="k-foot">到期日 ≤ {{ snap.certWarnDays }} 天 · 阈值待业务确认</div>
        </div>
        <div class="kpi k-danger">
          <div class="k-label">证书已过期</div>
          <div class="k-value">{{ kpi.expired }}<span class="k-unit">艘</span></div>
          <div class="k-foot">已过期优先计入 · 未登记 {{ kpi.unknown }} 艘</div>
        </div>
      </div>

      <!-- 3. 结果台账 / 地图分布 / 分析图表 -->
      <div v-if="!snap" class="panel empty-block">
        <el-icon class="empty-icon"><Files /></el-icon>
        <p>设置条件后点击「查询」，生成统计台账、地图分布与分析图表</p>
        <el-button type="primary" @click="runQuery">查询</el-button>
      </div>

      <div v-else class="panel result-panel">
        <div class="tab-head">
          <el-tabs v-model="tab" @tab-change="onTabChange">
            <el-tab-pane label="统计台账" name="list" />
            <el-tab-pane label="地图分布" name="map" />
            <el-tab-pane label="分析图表" name="chart" />
          </el-tabs>
          <span class="tab-tip">
            数据时点 {{ snap.dataAt }} · 查询快照 {{ snap.at }}
          </span>
        </div>

        <div v-if="loading" class="sk-wrap">
          <el-skeleton :rows="8" animated />
        </div>

        <div v-else-if="queryError" class="state-block">
          <el-icon class="st-icon"><Warning /></el-icon>
          <p>{{ queryError }}</p>
          <span class="st-sub">已保留当前筛选条件，可直接重新查询</span>
          <el-button type="primary" @click="runQuery">重新查询</el-button>
        </div>

        <div v-else-if="!snap.rows.length" class="state-block">
          <el-icon class="st-icon"><Files /></el-icon>
          <p>当前条件下没有匹配船舶</p>
          <span class="st-sub">可移除上方条件标签，或缩小时段/放宽地图选区</span>
        </div>

        <template v-else>
          <!-- 台账 -->
          <div v-show="tab === 'list'" class="list-wrap">
            <el-table :data="snap.rows" stripe border row-key="id" :height="tableHeight" class="qs-table">
              <el-table-column prop="vesselNo" label="船舶编码" width="108" />
              <el-table-column label="船名" min-width="136" show-overflow-tooltip>
                <template #default="{ row }">
                  <span class="link-name" @click="goDetail(row)">{{ row.name }}</span>
                </template>
              </el-table-column>
              <el-table-column label="船型" width="112">
                <template #default="{ row }">{{ row.vesselType || '未知' }}</template>
              </el-table-column>
              <el-table-column label="管理单位" min-width="176" show-overflow-tooltip>
                <template #default="{ row }">{{ row.unitName || '未知' }}</template>
              </el-table-column>
              <el-table-column label="作业状态" width="98">
                <template #default="{ row }">{{ row.workStatus || '未知' }}</template>
              </el-table-column>
              <el-table-column label="最近所在区域" min-width="150">
                <template #default="{ row }">
                  <el-tooltip placement="top" raw-content :content="row.areaTip">
                    <span class="area-cell" :class="{ 'area-empty': !row.pos }">
                      {{ row.pos ? row.areaText : '—' }}
                      <el-icon v-if="!row.pos" class="area-flag"><Warning /></el-icon>
                    </span>
                  </el-tooltip>
                </template>
              </el-table-column>
              <el-table-column label="维保周期" width="96">
                <template #default="{ row }">{{ row.maintenanceCycleText }}</template>
              </el-table-column>
              <el-table-column label="能耗等级" width="96">
                <template #default="{ row }">{{ row.energyLevelText }}</template>
              </el-table-column>
              <el-table-column label="证书状态" width="108">
                <template #default="{ row }">
                  <el-tag :type="certTagType(row.certStatus)" size="small" effect="light">{{ row.certStatus }}</el-tag>
                </template>
              </el-table-column>
              <el-table-column label="操作" width="164" fixed="right">
                <template #default="{ row }">
                  <el-button link type="primary" size="small" @click="goDetail(row)">查看档案</el-button>
                  <el-tooltip
                    :disabled="!!row.pos"
                    content="该船在统计期间内没有符合口径的有效位置，地图定位不可用"
                    placement="top"
                  >
                    <span class="locate-wrap">
                      <el-button link type="primary" size="small" :disabled="!row.pos" @click="locate(row)">地图定位</el-button>
                    </span>
                  </el-tooltip>
                </template>
              </el-table-column>
            </el-table>
            <div class="list-foot">
              共 {{ snap.rows.length }} 艘 · 有有效位置 {{ kpi.pos }} 艘 · 无有效位置 {{ snap.rows.length - kpi.pos }} 艘；
              航行区域数据时点/来源见悬停提示
            </div>
          </div>

          <!-- 地图分布 -->
          <div v-show="tab === 'map'" class="map-layout">
            <div class="map-side">
              <div class="side-head">
                <span>匹配 {{ snap.rows.length }} 艘</span>
                <span class="side-pos">可定位 {{ kpi.pos }} 艘</span>
              </div>
              <div ref="sideListRef" class="side-list">
                <div
                  v-for="r in snap.rows"
                  :key="r.id"
                  class="side-row"
                  :class="{ active: r.id === selectedId, dim: !r.pos }"
                  :data-id="r.id"
                  @click="selectVessel(r)"
                >
                  <span class="dot" :style="{ background: certColor(r.certStatus) }" />
                  <span class="nm">{{ r.name }}</span>
                  <span class="no">{{ r.vesselNo }}</span>
                  <span v-if="!r.pos" class="badge-none">暂无有效位置</span>
                  <span v-else class="tm">{{ shortTime(r.pos.collectAt) }}</span>
                </div>
              </div>
            </div>
            <div class="map-main">
              <div ref="mapRef" class="qs-map" />
              <div class="map-badge">可定位 {{ kpi.pos }} / 匹配 {{ snap.rows.length }}</div>
              <div class="map-legend">
                <span class="lg-item"><i style="background: #01b27b" />有效</span>
                <span class="lg-item"><i style="background: #e6a23c" />临近到期</span>
                <span class="lg-item"><i style="background: #f56c6c" />已过期</span>
                <span class="lg-item"><i style="background: #909399" />待核实</span>
                <span class="lg-item"><i class="lg-area" />选区</span>
                <span class="lg-item"><i class="lg-line" />航道</span>
              </div>
              <div v-if="selectedRow" class="map-pop">
                <div class="mp-head">
                  <b>{{ selectedRow.name }}</b>
                  <span>{{ selectedRow.vesselNo }}</span>
                  <el-button link type="primary" size="small" @click="goDetail(selectedRow)">查看档案</el-button>
                </div>
                <div class="mp-row">区域：{{ selectedRow.pos ? selectedRow.areaText : '—' }}</div>
                <div class="mp-row">采集：{{ selectedRow.pos ? fmtMinute(selectedRow.pos.collectAt) : '—' }} · 来源：{{ selectedRow.pos ? selectedRow.pos.dataSource : '—' }}</div>
                <div v-if="selectedRow.seg" class="mp-row">
                  选区片段：{{ fmtMinute(selectedRow.seg.start) }} ~ {{ fmtMinute(selectedRow.seg.end) }}（{{ selectedRow.seg.points }} 个定位点）
                </div>
                <div v-if="selectedRow.seg" class="mp-row mp-note">时段内经过的有效片段，定位中断未插补</div>
                <div v-if="!selectedRow.pos" class="mp-row mp-note">暂无符合口径的有效位置</div>
              </div>
            </div>
          </div>

          <!-- 分析图表 -->
          <div v-show="tab === 'chart'" class="chart-layout">
            <div class="chart-row">
              <div class="chart-card">
                <div class="ch-head">按船型统计<em>点击条形下钻到同口径船舶</em></div>
                <div ref="chartTypeRef" class="chart" />
              </div>
              <div class="chart-card">
                <div class="ch-head">按管理单位统计<em>点击条形下钻到同口径船舶</em></div>
                <div ref="chartUnitRef" class="chart" />
              </div>
            </div>
            <div class="chart-row">
              <div class="chart-card">
                <div class="ch-head">证书状态分布<em>点击条形下钻</em></div>
                <div ref="chartCertRef" class="chart" />
              </div>
              <div class="chart-card">
                <div class="ch-head">
                  船舶运行趋势
                  <el-radio-group v-model="trendGran" size="small" class="ch-gran" @change="renderTrend">
                    <el-radio-button label="day">日</el-radio-button>
                    <el-radio-button label="week">周</el-radio-button>
                    <el-radio-button label="month">月</el-radio-button>
                  </el-radio-group>
                  <el-select v-model="trendMetric" size="small" class="ch-metric" @change="renderTrend">
                    <el-option label="出勤船数（艘）" value="ships" />
                    <el-option label="合计使用时长（小时）" value="hours" />
                  </el-select>
                </div>
                <div ref="chartTrendRef" class="chart" />
                <div class="ch-note">{{ trendInfo.note }}</div>
                <div v-if="trendInfo.missing.length" class="ch-missing">
                  缺失 {{ trendInfo.missing.length }} 个周期：{{ trendInfo.missing.slice(0, 6).join('、') }}
                  <template v-if="trendInfo.missing.length > 6"> 等</template>
                  <template v-if="trendInfo.missingReason">；原因：{{ trendInfo.missingReason }}</template>
                </div>
              </div>
            </div>
          </div>
        </template>
      </div>

      <div v-if="snap" class="caliber-note">
        <b>统计口径</b>
        <span>去重：同一条船按船舶编码计 1 艘；证书：单证层到期日 + 业务约定，单船取「已过期 &gt; 临近到期 &gt; 待核实 &gt; 有效」，无证书资料标「未登记」；临近到期阈值 {{ snap.certWarnDays }} 天（待业务确认）。</span>
        <span>空间：最近有效船位须在可查询范围内；「时段内经过」只取与选区相交的定位点或连续片段，定位中断不插补为经过。能耗/维保字段缺失显示「未知」。</span>
        <span>趋势：日/周按定位轨迹聚合（出勤=有航行/作业定位点的船，时长按船·日去重）；月按已确认月度快照；缺数周期显示断点并注明原因。待确认：长期有效证书类别、单船状态优先级。</span>
      </div>
    </template>

    <!-- 地图选区对话框 -->
    <el-dialog
      v-model="areaVisible"
      title="地图选区"
      width="1120px"
      top="4vh"
      class="area-dialog"
      :close-on-click-modal="false"
      @opened="initAreaMap"
      @closed="disposeAreaMap"
    >
      <div class="area-top">
        <el-radio-group v-model="areaMode">
          <el-radio-button label="latest">最近有效船位</el-radio-button>
          <el-radio-button label="range">时段内经过</el-radio-button>
        </el-radio-group>
        <div class="area-caliber">{{ areaCaliber }}</div>
      </div>
      <div class="area-body">
        <div class="area-map-wrap">
          <div ref="areaMapRef" class="area-map" />
          <div class="area-msg" :class="{ err: areaMsgErr }">{{ areaMsg || '选择已授权区域，或点「绘制多边形」在地图上圈选' }}</div>
        </div>
        <div class="area-side">
          <div class="as-title">已授权区域</div>
          <div
            v-for="z in AUTH_REGIONS"
            :key="z.code"
            class="zone-row"
            :class="{ active: selZoneCode === z.code }"
            @click="pickZone(z)"
          >
            <div class="z-name">{{ z.name }}<span class="z-code">{{ z.code }}</span></div>
            <div class="z-meta">{{ z.department }} · 有效期 {{ z.validFrom }} ~ {{ z.validTo }}</div>
          </div>
          <div class="as-title">自绘多边形</div>
          <div class="draw-actions">
            <el-button size="small" :disabled="drawing" @click="startDraw">{{ drawing ? '绘制中…' : '绘制多边形' }}</el-button>
            <el-button size="small" :disabled="!drawing" @click="finishDraw">闭合</el-button>
            <el-button size="small" :disabled="!drawing && !draftPts.length" @click="clearDraftPoints">清空顶点</el-button>
          </div>
          <div class="draw-hint">
            {{ draftPts.length ? `已添加 ${draftPts.length} 个顶点，至少 3 个；双击或点「闭合」完成` : '在地图上依次单击添加顶点；多边形须闭合、不自相交且位于可查询范围内' }}
          </div>
          <template v-if="areaMode === 'range'">
            <div class="as-title">时段</div>
            <el-date-picker
              v-model="areaRange"
              type="datetimerange"
              value-format="YYYY-MM-DD HH:mm:ss"
              start-placeholder="开始时间"
              end-placeholder="结束时间"
              style="width: 100%"
            />
            <div class="range-hint">必选；须落在 {{ QUERY_TIME_FROM }} ~ 今日，且与统计期间有交集</div>
          </template>
          <div class="as-title">当前选择</div>
          <div class="sel-info">{{ selInfo }}</div>
        </div>
      </div>
      <template #footer>
        <div class="area-footer">
          <span class="foot-hint">「应用」只写入筛选区，主页面结果需点击「查询」才刷新</span>
          <div>
            <el-button @click="clearArea">清除</el-button>
            <el-button @click="areaVisible = false">取消</el-button>
            <el-button type="primary" @click="applyArea">应用</el-button>
          </div>
        </div>
      </template>
    </el-dialog>

    <!-- 导出对话框 -->
    <el-dialog v-model="exportVisible" title="导出报表" width="660px" class="export-dialog">
      <div class="exp-top">
        <el-radio-group v-model="exportType">
          <el-radio-button label="detail">明细台账</el-radio-button>
          <el-radio-button label="summary">汇总报表</el-radio-button>
        </el-radio-group>
        <span class="exp-snap">沿用当前查询条件与统计快照</span>
      </div>
      <div class="exp-meta">
        <div class="em-row"><label>统计条件</label><span>{{ exportCondText }}</span></div>
        <div class="em-row"><label>数据时点</label><span>{{ snap ? snap.dataAt : '—' }}（统计时间 {{ snap ? snap.at : '—' }}）</span></div>
        <div class="em-row"><label>记录数</label><span>匹配 {{ snap ? snap.rows.length : 0 }} 艘 · 可定位 {{ kpi ? kpi.pos : 0 }} 艘</span></div>
        <div class="em-row"><label>字段范围</label><span>{{ exportType === 'detail' ? DETAIL_FIELDS : SUMMARY_FIELDS }}</span></div>
        <div class="em-row"><label>导出格式</label><span>CSV（有权限） · XLSX（未开通/无权限）</span></div>
        <div class="em-row"><label>导出上限</label><span>{{ EXPORT_LIMIT }} 行，超出需缩小时段或范围</span></div>
      </div>
      <div v-if="exportError" class="exp-error">
        <el-icon><Warning /></el-icon>{{ exportError }}
        <el-button link type="primary" @click="generateExport">重试</el-button>
      </div>
      <div v-if="exportProgress > 0 && exportProgress < 100" class="exp-progress">
        <el-progress :percentage="Math.round(exportProgress)" :status="exportProgress >= 100 ? 'success' : undefined" />
        <span class="ep-hint">正在按快照生成，请稍候…</span>
      </div>
      <div v-if="exportResult" class="exp-result">
        <el-icon class="ok-icon"><CircleCheck /></el-icon>
        <div class="er-main">
          已生成 {{ exportResult.name }}
          <span class="er-meta">{{ exportResult.rows }} 行 · {{ exportResult.size }} KB</span>
        </div>
        <el-button type="primary" size="small" @click="downloadExport">下载</el-button>
      </div>
      <template #footer>
        <span class="exp-foot">报表头附统计条件、数据时点、统计单位与未知/缺测口径</span>
        <el-button @click="exportVisible = false">取消</el-button>
        <el-button type="primary" :disabled="exportProgress > 0 && exportProgress < 100" @click="generateExport">生成报表</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  CircleCheck, Download, Files, InfoFilled, MapLocation, Search, Warning
} from '@element-plus/icons-vue'
import * as echarts from 'echarts'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { dicts } from '../config/modules'
import { crud } from '../api'
import {
  AUTH_REGIONS, CHART_LINES, CHART_MARKS, MONTH_SNAPSHOT, QUERY_BOUNDS, QUERY_TIME_FROM, getMonthFact
} from '../mock/vessel-search'

const router = useRouter()

const AMAP_STREET =
  'https://webrd0{s}.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=1&style=8&x={x}&y={y}&z={z}'

const CERT_WARN_DAYS = 90
const EXPORT_LIMIT = 2000
const UNKNOWN = '__UNKNOWN__'
const CERT_ORDER = ['已过期', '临近到期', '待核实', '有效']
const DETAIL_FIELDS = '船舶编码、船名、船型、管理单位、作业状态、最近所在区域、最近定位时间、定位来源、维保周期、能耗等级、证书编号、证书状态、证书到期日、档案状态（14 列）'
const SUMMARY_FIELDS = '船型 / 管理单位、艘数、占比、在航作业、证书异常、有有效位置（分组汇总 + 合计行）'

/* ---------------- 筛选状态 ---------------- */
function pad(n) {
  return String(n).padStart(2, '0')
}
function fmtDate(d) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}
function fmtMinute(t) {
  if (t instanceof Date) {
    if (isNaN(t.getTime())) return '—'
    const p = (n) => String(n).padStart(2, '0')
    return `${t.getFullYear()}-${p(t.getMonth() + 1)}-${p(t.getDate())} ${p(t.getHours())}:${p(t.getMinutes())}`
  }
  const s = String(t || '')
  if (!s) return '—'
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s
  return s.length >= 16 ? s.slice(0, 16) : s
}
function shortTime(t) {
  const s = fmtMinute(t)
  return s.length >= 16 ? s.slice(5, 16) : s
}
function addDays(d, n) {
  const x = new Date(d)
  x.setDate(x.getDate() + n)
  return x
}
function defaultPeriod() {
  const now = new Date()
  return [fmtDate(addDays(now, -6)), fmtDate(now)]
}
function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}
function dictOptions(type) {
  return (dicts[type] || []).map(([value, label]) => ({ value: String(value), label }))
}
function certTagType(status) {
  if (status === '有效') return 'success'
  if (status === '临近到期') return 'warning'
  if (status === '已过期') return 'danger'
  return 'info'
}
function certColor(status) {
  if (status === '有效') return '#01b27b'
  if (status === '临近到期') return '#e6a23c'
  if (status === '已过期') return '#f56c6c'
  return '#909399'
}

const filters = reactive({
  keyword: '',
  vesselType: '',
  unitName: '',
  workStatus: '',
  sailingArea: '',
  berthBase: '',
  maintenanceCycle: '',
  energyLevel: '',
  certStatus: '',
  archiveStatus: '0',
  period: defaultPeriod()
})
const advOpen = ref(false)
const certOptions = [
  { label: '已过期', value: '已过期' },
  { label: '临近到期', value: '临近到期' },
  { label: '待核实', value: '待核实' },
  { label: '有效', value: '有效' },
  { label: '未登记', value: '未登记' }
]
const tab = ref('list')
const loading = ref(false)
const queryError = ref('')
const snap = ref(null)
const stale = ref(false)
const selectedId = ref(null)

const vessels = ref([])
const bootLoading = ref(false)
const bootError = ref('')
let certIndex = new Map()
let trackIndex = new Map()
let maxUpdate = ''
const trackTotal = ref(0)

const unitOptions = computed(() => {
  const set = new Set()
  vessels.value.forEach((v) => {
    if (v.unitName) set.add(v.unitName)
  })
  return Array.from(set).sort((a, b) => a.localeCompare(b, 'zh-CN'))
})
const baseOptions = computed(() => {
  const set = new Set()
  vessels.value.forEach((v) => {
    if (v.berthBase) set.add(v.berthBase)
  })
  return Array.from(set).sort((a, b) => a.localeCompare(b, 'zh-CN'))
})
const tableHeight = ref(360)
const sideListRef = ref(null)
const mapRef = ref(null)
const chartTypeRef = ref(null)
const chartUnitRef = ref(null)
const chartCertRef = ref(null)
const chartTrendRef = ref(null)

/* ---------------- 数据加载 ---------------- */
async function fetchPaged(api, size = 500) {
  const first = await crud.page(api, { pageNum: 1, pageSize: size })
  const rows = (first.records || []).slice()
  const total = Number(first.total || rows.length)
  if (rows.length < total) {
    const pages = []
    const pageCount = Math.ceil(total / size)
    for (let p = 2; p <= pageCount; p += 1) pages.push(crud.page(api, { pageNum: p, pageSize: size }))
    const rest = await Promise.all(pages)
    rest.forEach((r) => rows.push(...(r.records || [])))
  }
  return { rows, total }
}

async function loadAll() {
  bootLoading.value = true
  bootError.value = ''
  try {
    const [vp, cp, tp] = await Promise.all([
      fetchPaged('base/vessel'),
      fetchPaged('shp/certificate').catch(() => ({ rows: [], total: 0 })),
      fetchPaged('shp/track', 2000)
    ])
    vessels.value = vp.rows
    certIndex = new Map()
    cp.rows.forEach((c) => {
      const k = Number(c.shipId)
      if (!certIndex.has(k)) certIndex.set(k, [])
      certIndex.get(k).push(c)
    })
    trackIndex = new Map()
    tp.rows.forEach((t) => {
      const k = Number(t.shipId)
      if (!trackIndex.has(k)) trackIndex.set(k, [])
      trackIndex.get(k).push(t)
    })
    trackIndex.forEach((list) => list.sort((a, b) => String(a.collectAt).localeCompare(String(b.collectAt))))
    trackTotal.value = tp.total
    maxUpdate = vp.rows.reduce((m, v) => (String(v.updateTime || '') > m ? String(v.updateTime) : m), '')
    if (!vessels.value.length) throw new Error('船舶档案为空')
  } catch (e) {
    bootError.value = '基础数据加载失败：' + (e && e.message ? e.message : '接口无响应')
  } finally {
    bootLoading.value = false
  }
}

function localFingerprint() {
  return `${vessels.value.length}|${maxUpdate}|${trackTotal.value}`
}

async function fetchFingerprint() {
  const [vp, tp] = await Promise.all([
    crud.page('base/vessel', { pageNum: 1, pageSize: 500 }),
    crud.page('shp/track', { pageNum: 1, pageSize: 1 })
  ])
  const rows = vp.records || []
  const maxUp = rows.reduce((m, v) => (String(v.updateTime || '') > m ? String(v.updateTime) : m), '')
  return `${Number(vp.total || rows.length)}|${maxUp}|${Number(tp.total || 0)}`
}

function currentRoles() {
  try {
    const u = JSON.parse(localStorage.getItem('yh_user') || '{}')
    return JSON.stringify({ roles: u.roles || [], perms: u.permissions || [] })
  } catch (e) {
    return '{}'
  }
}

async function checkFresh() {
  if (!snap.value) return true
  try {
    const fp = await fetchFingerprint()
    if (fp !== snap.value.fp) {
      stale.value = true
      return false
    }
  } catch (e) {
    /* 校验接口失败不阻断当前快照，只在下一次成功校验时提示 */
  }
  return true
}

/* ---------------- 证书口径 ---------------- */
function dayKey(t) {
  return String(t || '').slice(0, 10)
}
function daysTo(dateStr) {
  if (!dateStr) return null
  const s = String(dateStr).slice(0, 10)
  const d = new Date(s + 'T00:00:00')
  if (Number.isNaN(d.getTime())) return null
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return Math.round((d - today) / 86400000)
}
function docStatusOf(validTo) {
  const n = daysTo(validTo)
  if (n === null) return '待核实'
  if (n < 0) return '已过期'
  if (n <= CERT_WARN_DAYS) return '临近到期'
  return '有效'
}
function docsFor(v) {
  const raw = certIndex.get(Number(v.id)) || []
  const list = raw
    .filter((c) => c && (c.validTo || c.certNo))
    .map((c) => ({
      certNo: c.certNo || '',
      certType: c.certType || '船舶检验证书',
      validTo: c.validTo || '',
      source: '证书模块',
      issueOrg: c.issueOrg || ''
    }))
  if (!list.length && (v.certNo || v.certExpire)) {
    list.push({
      certNo: v.certNo || '',
      certType: '船舶检验证书',
      validTo: v.certExpire || '',
      source: '船舶档案',
      issueOrg: ''
    })
  }
  return list
}
function certStatusOf(docs) {
  if (!docs.length) return '未登记'
  const set = new Set(docs.map((d) => docStatusOf(d.validTo)))
  for (const s of CERT_ORDER) {
    if (set.has(s)) return s
  }
  return '有效'
}

/* ---------------- 空间口径 ---------------- */
function inBounds(lng, lat) {
  return (
    lat >= QUERY_BOUNDS.south &&
    lat <= QUERY_BOUNDS.north &&
    lng >= QUERY_BOUNDS.west &&
    lng <= QUERY_BOUNDS.east
  )
}
function pointInPolygon(lng, lat, polygon) {
  let inside = false
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i, i += 1) {
    const [xi, yi] = polygon[i]
    const [xj, yj] = polygon[j]
    const intersect = yi > lat !== yj > lat && lng < ((xj - xi) * (lat - yi)) / (yj - yi) + xi
    if (intersect) inside = !inside
  }
  return inside
}
function polygonArea(poly) {
  let s = 0
  for (let i = 0; i < poly.length; i += 1) {
    const [x1, y1] = poly[i]
    const [x2, y2] = poly[(i + 1) % poly.length]
    s += x1 * y2 - x2 * y1
  }
  return Math.abs(s) / 2
}
function cross(p, q, r) {
  return (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])
}
function segmentsCross(a, b, c, d) {
  const d1 = cross(c, d, a)
  const d2 = cross(c, d, b)
  const d3 = cross(a, b, c)
  const d4 = cross(a, b, d)
  return ((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0)) && ((d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0))
}
function polygonSelfIntersects(poly) {
  const n = poly.length
  for (let i = 0; i < n; i += 1) {
    for (let j = i + 1; j < n; j += 1) {
      if (j === i + 1 || (i === 0 && j === n - 1)) continue
      if (segmentsCross(poly[i], poly[(i + 1) % n], poly[j], poly[(j + 1) % n])) return true
    }
  }
  return false
}
function latestInPeriod(vesselId, period) {
  const list = trackIndex.get(Number(vesselId)) || []
  for (let i = list.length - 1; i >= 0; i -= 1) {
    const p = list[i]
    const d = dayKey(p.collectAt)
    if (d < period[0] || d > period[1]) continue
    const lng = Number(p.lon)
    const lat = Number(p.lat)
    if (!Number.isFinite(lng) || !Number.isFinite(lat)) continue
    return {
      lng,
      lat,
      collectAt: p.collectAt,
      area: p.workArea || '',
      dataSource: p.dataSource || '',
      navStatus: p.navStatus || '',
      terminalNo: p.terminalNo || '',
      inBounds: inBounds(lng, lat)
    }
  }
  return null
}
function areaWindow(area, period) {
  if (!area || area.mode !== 'range' || !area.timeRange) return period.slice()
  const ws = String(area.timeRange[0]).slice(0, 10)
  const we = String(area.timeRange[1]).slice(0, 10)
  return [ws > period[0] ? ws : period[0], we < period[1] ? we : period[1]]
}
function segmentHits(vesselId, area, period) {
  const list = trackIndex.get(Number(vesselId)) || []
  const win = areaWindow(area, period)
  const hits = []
  list.forEach((p) => {
    const d = dayKey(p.collectAt)
    if (d < win[0] || d > win[1]) return
    const lng = Number(p.lon)
    const lat = Number(p.lat)
    if (!Number.isFinite(lng) || !Number.isFinite(lat)) return
    if (!inBounds(lng, lat)) return
    if (!pointInPolygon(lng, lat, area.polygon)) return
    hits.push({
      lng,
      lat,
      collectAt: p.collectAt,
      area: p.workArea || '',
      dataSource: p.dataSource || '',
      navStatus: p.navStatus || ''
    })
  })
  return hits
}

/* ---------------- 快照构建 ---------------- */
function cloneArea(a) {
  if (!a) return null
  return {
    mode: a.mode,
    zoneCode: a.zoneCode || '',
    name: a.name || '',
    authorized: !!a.authorized,
    polygon: a.polygon.map((p) => [Number(p[0]), Number(p[1])]),
    timeRange: a.timeRange ? a.timeRange.slice() : null
  }
}
function canon(v) {
  if (v === null || v === undefined) return ''
  if (Array.isArray(v)) return '[' + v.map(canon).join(',') + ']'
  if (typeof v === 'object') {
    return '{' + Object.keys(v).sort().map((k) => k + ':' + canon(v[k])).join(',') + '}'
  }
  return String(v)
}
function matchesField(v, key, val) {
  const raw = String(v[key] == null ? '' : v[key])
  if (val === UNKNOWN) return !raw
  return raw === val
}
function areaTipText(latest, pos, seg) {
  const parts = []
  if (seg) {
    parts.push(`选区经过：${seg.points} 个定位点，${fmtMinute(seg.start)} ~ ${fmtMinute(seg.end)}`)
    parts.push(`来源：${seg.dataSource || '—'} · 区域字段：${seg.area || '未标注'}`)
  } else if (pos) {
    parts.push(`采集：${fmtMinute(pos.collectAt)} · 来源：${pos.dataSource || '—'}`)
    parts.push(`区域字段：${pos.area || '未标注'} · 状态：${pos.navStatus || '—'}`)
  } else if (latest && !latest.inBounds) {
    parts.push(`最近一点超出可查询范围：${latest.lng.toFixed(3)}, ${latest.lat.toFixed(3)}`)
  } else {
    parts.push('统计期间内无有效定位点，未插补')
  }
  return parts.join('<br/>')
}
function latestCollectAt(rows, period) {
  let best = ''
  rows.forEach((r) => {
    const list = trackIndex.get(Number(r.id)) || []
    for (let i = list.length - 1; i >= 0; i -= 1) {
      const c = String(list[i].collectAt || '')
      if (c < period[0] + ' 00:00:00' || c > period[1] + ' 23:59:59') continue
      if (c > best) best = c
      break
    }
  })
  return best
}
function buildSnapshot() {
  const f = { ...filters, period: (filters.period || []).slice() }
  let period = f.period.length === 2 && f.period[0] && f.period[1] ? f.period.slice() : defaultPeriod()
  if (period[0] > period[1]) period.reverse()
  f.period = period.slice()
  const area = cloneArea(pendingArea.value)
  let pool = vessels.value.slice()
  if (f.archiveStatus === '0') pool = pool.filter((v) => String(v.status) === '0')
  if (f.archiveStatus === '1') pool = pool.filter((v) => String(v.status) === '1')
  if (f.keyword && f.keyword.trim()) {
    const k = f.keyword.trim().toLowerCase()
    pool = pool.filter(
      (v) =>
        String(v.name || '').toLowerCase().includes(k) ||
        String(v.vesselNo || '').toLowerCase().includes(k)
    )
  }
  if (f.vesselType) pool = pool.filter((v) => matchesField(v, 'vesselType', f.vesselType))
  if (f.unitName) pool = pool.filter((v) => matchesField(v, 'unitName', f.unitName))
  if (f.workStatus) pool = pool.filter((v) => matchesField(v, 'workStatus', f.workStatus))
  if (f.sailingArea) pool = pool.filter((v) => matchesField(v, 'sailingArea', f.sailingArea))
  if (f.berthBase) pool = pool.filter((v) => matchesField(v, 'berthBase', f.berthBase))
  if (f.maintenanceCycle) pool = pool.filter((v) => matchesField(v, 'maintenanceCycle', f.maintenanceCycle))
  if (f.energyLevel) pool = pool.filter((v) => matchesField(v, 'energyLevel', f.energyLevel))

  const rows = []
  pool.forEach((v) => {
    const docs = docsFor(v)
    const certStatus = certStatusOf(docs)
    if (f.certStatus && certStatus !== f.certStatus) return
    const latest = latestInPeriod(v.id, period)
    let pos = null
    let seg = null
    if (area) {
      if (area.mode === 'range') {
        const hits = segmentHits(v.id, area, period)
        if (!hits.length) return
        const lastHit = hits[hits.length - 1]
        seg = {
          start: hits[0].collectAt,
          end: lastHit.collectAt,
          points: hits.length,
          area: hits[0].area,
          dataSource: lastHit.dataSource
        }
        pos = {
          lng: lastHit.lng,
          lat: lastHit.lat,
          collectAt: lastHit.collectAt,
          area: lastHit.area,
          dataSource: lastHit.dataSource,
          navStatus: lastHit.navStatus,
          inBounds: true
        }
      } else {
        if (!latest || !latest.inBounds) return
        if (!pointInPolygon(latest.lng, latest.lat, area.polygon)) return
        pos = latest
      }
    } else if (latest && latest.inBounds) {
      pos = latest
    }
    const worst = docs
      .slice()
      .sort((a, b) => CERT_ORDER.indexOf(docStatusOf(a.validTo)) - CERT_ORDER.indexOf(docStatusOf(b.validTo)))[0]
    rows.push({
      ...v,
      certDocs: docs,
      certStatus,
      latest,
      pos,
      seg,
      energyLevelText: v.energyLevel || '未知',
      maintenanceCycleText: v.maintenanceCycle || '未知',
      areaText: pos ? pos.area || '未标注' : '',
      certNoText: docs.map((d) => d.certNo).filter(Boolean).join('/') || '—',
      certValidTo: worst ? worst.validTo || '待核实' : '—',
      areaTip: areaTipText(latest, pos, seg)
    })
  })
  rows.sort((a, b) => String(a.vesselNo).localeCompare(String(b.vesselNo)))
  const dataAt = latestCollectAt(rows, period)
  return {
    filters: f,
    period,
    area,
    rows,
    totalAll: vessels.value.length,
    at: fmtMinute(new Date()),
    dataAt: dataAt ? fmtMinute(dataAt) : '—',
    fp: localFingerprint(),
    roles: currentRoles(),
    certWarnDays: CERT_WARN_DAYS
  }
}

/* ---------------- 查询 ---------------- */
const pendingArea = ref(null)
const filtersDirty = computed(() => {
  if (!snap.value) return false
  const cur = { ...filters, period: (filters.period || []).slice() }
  return canon(cur) !== canon(snap.value.filters) || canon(pendingArea.value) !== canon(snap.value.area)
})
const kpi = computed(() => {
  const s = snap.value
  if (!s) return null
  const rows = s.rows
  const pos = rows.filter((r) => r.pos).length
  const warn = rows.filter((r) => r.certStatus === '临近到期').length
  const expired = rows.filter((r) => r.certStatus === '已过期').length
  const unknown = rows.filter((r) => r.certStatus === '未登记').length
  return {
    total: rows.length,
    pos,
    warn,
    expired,
    unknown,
    posRate: rows.length ? Math.round((pos / rows.length) * 100) : 0
  }
})
const selectedRow = computed(() => {
  if (!snap.value || !selectedId.value) return null
  return snap.value.rows.find((r) => r.id === selectedId.value) || null
})
const pendingAreaLabel = computed(() => {
  const a = pendingArea.value
  if (!a) return ''
  const name = a.name || `自绘多边形（${a.polygon.length} 个顶点）`
  return name + (a.mode === 'range' ? ' · 时段内经过' : ' · 最近有效船位')
})

const appliedTags = computed(() => {
  const s = snap.value
  if (!s) return []
  const f = s.filters
  const tags = []
  if (f.keyword) tags.push({ key: 'keyword', label: '编码/船名：' + f.keyword })
  if (f.vesselType) tags.push({ key: 'vesselType', label: '船舶种类：' + (f.vesselType === UNKNOWN ? '未知' : f.vesselType) })
  if (f.unitName) tags.push({ key: 'unitName', label: '管理单位：' + (f.unitName === UNKNOWN ? '未知' : f.unitName) })
  if (f.workStatus) tags.push({ key: 'workStatus', label: '作业状态：' + (f.workStatus === UNKNOWN ? '未知' : f.workStatus) })
  if (f.sailingArea) tags.push({ key: 'sailingArea', label: '航行区域：' + (f.sailingArea === UNKNOWN ? '未知' : f.sailingArea) })
  if (f.berthBase) tags.push({ key: 'berthBase', label: '停靠基地：' + (f.berthBase === UNKNOWN ? '未知' : f.berthBase) })
  if (f.maintenanceCycle) tags.push({ key: 'maintenanceCycle', label: '维保周期：' + f.maintenanceCycle })
  if (f.energyLevel) tags.push({ key: 'energyLevel', label: '能耗等级：' + f.energyLevel })
  if (f.certStatus) tags.push({ key: 'certStatus', label: '证书状态：' + f.certStatus })
  if (f.archiveStatus) tags.push({ key: 'archiveStatus', label: '档案状态：' + (f.archiveStatus === '1' ? '已归档' : '有效') })
  if (s.period) tags.push({ key: 'period', label: `统计期间：${s.period[0]} ~ ${s.period[1]}` })
  if (s.area) {
    tags.push({
      key: 'area',
      label:
        '地图选区：' +
        (s.area.name || `自绘多边形（${s.area.polygon.length} 个顶点）`) +
        (s.area.mode === 'range' ? ' · 时段内经过' : ' · 最近有效船位')
    })
  }
  return tags
})

async function runQuery() {
  if (bootError.value) {
    await loadAll()
    if (bootError.value) return
  }
  loading.value = true
  queryError.value = ''
  stale.value = false
  let ok = false
  try {
    await sleep(220)
    snap.value = buildSnapshot()
    fitPending = true
    ok = true
  } catch (e) {
    queryError.value = '查询失败：' + (e && e.message ? e.message : '未知错误')
  } finally {
    /* 必须先收起骨架屏，等结果区 DOM 重建后再初始化地图/图表，否则 ref 指向骨架屏前的旧节点 */
    loading.value = false
    await nextTick()
  }
  if (!ok) return
  if (tab.value === 'map') {
    initMap()
    drawMainMap()
  }
  if (tab.value === 'chart') {
    renderCharts()
    renderTrend()
  }
}

async function removeTag(key) {
  if (key === 'area') {
    pendingArea.value = null
  } else if (key === 'period') {
    filters.period = defaultPeriod()
  } else if (key === 'archiveStatus') {
    filters.archiveStatus = ''
  } else {
    filters[key] = ''
  }
  await runQuery()
}

async function resetFilters() {
  Object.assign(filters, {
    keyword: '',
    vesselType: '',
    unitName: '',
    workStatus: '',
    sailingArea: '',
    berthBase: '',
    maintenanceCycle: '',
    energyLevel: '',
    certStatus: '',
    archiveStatus: '0',
    period: defaultPeriod()
  })
  pendingArea.value = null
  advOpen.value = false
  await runQuery()
}

async function bootstrap() {
  await loadAll()
  if (!bootError.value) await runQuery()
}

function goDetail(row) {
  if (!row) return
  router.push('/biz_vessel/' + row.id)
}

/* ---------------- 地图分布 ---------------- */
let mainMap = null
let mainGroup = null
function initMap() {
  if (!mapRef.value) return
  if (mainMap) {
    if (mainMap.getContainer() === mapRef.value) {
      mainMap.invalidateSize()
      return
    }
    /* loading 骨架屏会把地图容器卸载重建，旧实例指向已脱离文档的节点，需重建 */
    mainMap.remove()
    mainMap = null
    mainGroup = null
  }
  mainMap = L.map(mapRef.value, { zoomControl: false, attributionControl: false }).setView([19.62, 109.9], 7)
  L.control.zoom({ position: 'bottomright' }).addTo(mainMap)
  L.tileLayer(AMAP_STREET, { minZoom: 5, maxZoom: 18, subdomains: '1234' }).addTo(mainMap)
  mainGroup = L.layerGroup().addTo(mainMap)
  mainMap.on('click', () => {
    /* 点击空白处不取消选中，避免误触 */
  })
  drawMainMap()
}
function drawMainMap() {
  if (!mainMap || !mainGroup) return
  mainGroup.clearLayers()
  CHART_LINES.forEach((line) => {
    L.polyline(
      line.points.map(([lng, lat]) => [lat, lng]),
      { color: 'rgba(47,111,208,.55)', weight: 2, dashArray: '7 6', interactive: false }
    ).addTo(mainGroup)
  })
  if (snap.value && snap.value.area) {
    const poly = snap.value.area.polygon.map(([lng, lat]) => [lat, lng])
    L.polygon(poly, { color: '#006fff', weight: 2, fillColor: '#006fff', fillOpacity: 0.08, interactive: false }).addTo(mainGroup)
  }
  const rows = snap.value ? snap.value.rows : []
  rows.forEach((r) => {
    if (!r.pos) return
    const sel = r.id === selectedId.value
    const icon = L.divIcon({
      className: 'qs-dot-wrap',
      html: `<span class="qs-dot${sel ? ' sel' : ''}" style="background:${certColor(r.certStatus)}"></span>`,
      iconSize: [14, 14],
      iconAnchor: [7, 7]
    })
    const marker = L.marker([r.pos.lat, r.pos.lng], { icon, zIndexOffset: sel ? 500 : 0 }).addTo(mainGroup)
    marker.bindTooltip(`${r.name} · ${r.vesselNo}`, { direction: 'top', offset: [0, -8] })
    marker.on('click', () => selectVessel(r))
    if (sel) {
      if (r.seg && snap.value.area) {
        const win = areaWindow(snap.value.area, snap.value.period)
        const pts = (trackIndex.get(Number(r.id)) || []).filter((p) => {
          const d = dayKey(p.collectAt)
          if (d < win[0] || d > win[1]) return false
          return pointInPolygon(Number(p.lon), Number(p.lat), snap.value.area.polygon)
        })
        if (pts.length > 1) {
          L.polyline(
            pts.map((p) => [Number(p.lat), Number(p.lon)]),
            { color: '#01b27b', weight: 3, dashArray: '6 4', interactive: false }
          ).addTo(mainGroup)
        }
      }
    }
  })
  fitMainView()
}
let fitPending = true
function fitMainView() {
  if (!fitPending || !mainMap || !snap.value) return
  const s = snap.value
  const pts = []
  if (s.area) s.area.polygon.forEach(([lng, lat]) => pts.push([lat, lng]))
  s.rows.forEach((r) => {
    if (r.pos) pts.push([Number(r.pos.lat), Number(r.pos.lng)])
  })
  if (!pts.length) return
  mainMap.fitBounds(pts, { padding: [36, 36], maxZoom: s.area ? 10 : 8.5 })
  fitPending = false
}
function selectVessel(r) {
  if (!r) return
  selectedId.value = r.id
  if (mainMap) {
    drawMainMap()
    if (r.pos) mainMap.panTo([r.pos.lat, r.pos.lng], { animate: true })
  }
  nextTick(() => {
    const el = sideListRef.value && sideListRef.value.querySelector(`[data-id="${r.id}"]`)
    if (el && el.scrollIntoView) el.scrollIntoView({ block: 'nearest' })
  })
}
async function locate(r) {
  if (!r || !r.pos) return
  tab.value = 'map'
  await nextTick()
  initMap()
  selectVessel(r)
  if (mainMap) mainMap.setView([r.pos.lat, r.pos.lng], 12, { animate: true })
}

async function onTabChange(name) {
  if (name === 'map') {
    await nextTick()
    initMap()
    drawMainMap()
  }
  if (name === 'chart') {
    await nextTick()
    renderCharts()
    renderTrend()
  }
  if (snap.value) checkFresh()
}

/* ---------------- 分析图表 ---------------- */
const trendGran = ref('day')
const trendMetric = ref('ships')
const trendInfo = ref({ labels: [], values: [], missing: [], missingReason: '', note: '' })
const charts = {}

function groupRows(field) {
  const s = snap.value
  const map = new Map()
  ;(s ? s.rows : []).forEach((r) => {
    const key = r[field] || '未知'
    map.set(key, (map.get(key) || 0) + 1)
  })
  return Array.from(map.entries())
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)
}

function barOption(items, unit) {
  const ordered = items.slice().reverse()
  return {
    animationDuration: 420,
    grid: { left: 10, right: 44, top: 16, bottom: 10, containLabel: true },
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      formatter: (ps) => `${ps[0].name}<br/>${ps[0].value} ${unit}`
    },
    xAxis: {
      type: 'value',
      name: unit,
      nameTextStyle: { color: '#8a9ab3', padding: [0, 0, 0, -20] },
      axisLabel: { color: '#6b7a90' },
      splitLine: { lineStyle: { color: '#eef3fb' } },
      minInterval: 1
    },
    yAxis: {
      type: 'category',
      data: ordered.map((i) => i.name),
      axisLabel: { color: '#1f2d3d', width: 158, overflow: 'truncate' },
      axisTick: { show: false },
      axisLine: { lineStyle: { color: '#e3ecf9' } }
    },
    series: [
      {
        type: 'bar',
        data: ordered.map((i) => i.value),
        barMaxWidth: 14,
        itemStyle: {
          borderRadius: [0, 4, 4, 0],
          color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [
            { offset: 0, color: '#006fff' },
            { offset: 1, color: '#7fb2ff' }
          ])
        },
        emphasis: { itemStyle: { color: '#1845a0' } }
      }
    ]
  }
}
function certOption(items) {
  const colors = { 有效: '#01b27b', 临近到期: '#e6a23c', 已过期: '#f56c6c', 待核实: '#909399', 未登记: '#c0c4cc' }
  const ordered = items.slice().reverse()
  return {
    animationDuration: 420,
    grid: { left: 10, right: 48, top: 16, bottom: 10, containLabel: true },
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' }, formatter: (ps) => `${ps[0].name}<br/>${ps[0].value} 艘` },
    xAxis: {
      type: 'value',
      name: '艘',
      nameTextStyle: { color: '#8a9ab3', padding: [0, 0, 0, -20] },
      axisLabel: { color: '#6b7a90' },
      splitLine: { lineStyle: { color: '#eef3fb' } },
      minInterval: 1
    },
    yAxis: {
      type: 'category',
      data: ordered.map((i) => i.name),
      axisLabel: { color: '#1f2d3d' },
      axisTick: { show: false },
      axisLine: { lineStyle: { color: '#e3ecf9' } }
    },
    series: [
      {
        type: 'bar',
        data: ordered.map((i) => ({ value: i.value, itemStyle: { color: colors[i.name] || '#7fb2ff', borderRadius: [0, 4, 4, 0] } })),
        barMaxWidth: 18
      }
    ]
  }
}
function trendOption(labels, values, unit, name) {
  return {
    animationDuration: 420,
    grid: { left: 10, right: 22, top: 34, bottom: 10, containLabel: true },
    tooltip: {
      trigger: 'axis',
      formatter: (ps) => {
        const p = ps[0]
        const v = p.value === null || p.value === undefined || p.value === '-' ? '缺失（未插补）' : p.value + ' ' + unit
        return `${p.axisValue}<br/>${p.marker}${name}：${v}`
      }
    },
    xAxis: {
      type: 'category',
      data: labels,
      axisLabel: { color: '#6b7a90', hideOverlap: true },
      axisLine: { lineStyle: { color: '#e3ecf9' } }
    },
    yAxis: {
      type: 'value',
      name: unit,
      minInterval: 1,
      nameTextStyle: { color: '#8a9ab3' },
      axisLabel: { color: '#6b7a90' },
      splitLine: { lineStyle: { color: '#eef3fb' } }
    },
    series: [
      {
        type: 'line',
        name,
        data: values,
        connectNulls: false,
        symbol: 'circle',
        symbolSize: 6,
        lineStyle: { color: '#006fff', width: 2 },
        itemStyle: { color: '#006fff' },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(0,111,255,.22)' },
            { offset: 1, color: 'rgba(0,111,255,0)' }
          ])
        }
      }
    ]
  }
}
function initChart(key, el, option, onClick) {
  if (!el) return
  let chart = charts[key]
  if (chart && chart.getDom() !== el) {
    /* 查询骨架屏会卸载重建图表容器，旧实例需丢弃后重建，否则点击下钻不会生效 */
    chart.dispose()
    chart = null
    delete charts[key]
  }
  if (!chart) {
    chart = echarts.init(el)
    charts[key] = chart
  }
  chart.setOption(option, true)
  chart.resize()
  if (onClick) bindBarDrill(chart, onClick)
  /* 骨架屏切换后容器可能尚未完成布局（宽度 0），等一帧再校正一次尺寸 */
  requestAnimationFrame(() => {
    if (!chart.isDisposed()) chart.resize()
  })
}
/* 横向条形图下钻：zrender click 事件本身不带图形 target，改为按像素换算类目 + 条形长度命中 */
function bindBarDrill(chart, onClick) {
  const zr = chart.getZr()
  if (zr.__qsDrill) return
  zr.__qsDrill = true
  zr.on('click', (e) => {
    if (chart.isDisposed()) return
    const pt = [e.offsetX, e.offsetY]
    if (!chart.containPixel({ gridIndex: 0 }, pt)) return
    const opt = chart.getOption()
    const cats = (opt.yAxis && opt.yAxis[0] && opt.yAxis[0].data) || []
    const series = opt.series && opt.series[0]
    if (!cats.length || !series) return
    const data = series.data || []
    const conv = chart.convertFromPixel({ gridIndex: 0 }, pt)
    const idx = Math.round(conv[1])
    if (idx < 0 || idx >= cats.length) return
    const raw = data[idx]
    const value = Number(raw && typeof raw === 'object' ? raw.value : raw)
    if (!isFinite(value)) return
    /* 点在类目行内但超出条形右端时不算命中，避免空白处误触发 */
    if (conv[0] < 0 || conv[0] > value + 0.15) return
    onClick({ name: String(cats[idx]), value })
  })
}
function renderCharts() {
  if (!snap.value) return
  initChart('type', chartTypeRef.value, barOption(groupRows('vesselType'), '艘'), (p) => drill('vesselType', p.name))
  initChart('unit', chartUnitRef.value, barOption(groupRows('unitName'), '艘'), (p) => drill('unitName', p.name))
  const certItems = ['已过期', '临近到期', '待核实', '有效', '未登记']
    .map((name) => ({ name, value: snap.value.rows.filter((r) => r.certStatus === name).length }))
    .filter((i) => i.value > 0)
  initChart('cert', chartCertRef.value, certOption(certItems), (p) => drill('certStatus', p.name))
}
function drill(field, name) {
  const labelMap = { vesselType: '船舶种类', unitName: '管理单位', certStatus: '证书状态' }
  if (field !== 'certStatus') {
    filters[field] = name === '未知' ? UNKNOWN : name
  } else {
    filters.certStatus = name
  }
  runQuery()
  ElMessage.success(`已按${labelMap[field] || field}下钻：${name}`)
}

function enumerateDays(period) {
  const out = []
  const start = new Date(period[0] + 'T00:00:00')
  const end = new Date(period[1] + 'T00:00:00')
  for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) out.push(fmtDate(d))
  return out
}
function weekKeyOf(dateStr) {
  const d = new Date(dateStr + 'T00:00:00')
  const dow = (d.getDay() + 6) % 7
  const mon = new Date(d)
  mon.setDate(d.getDate() - dow)
  const sun = new Date(mon)
  sun.setDate(mon.getDate() + 6)
  return { key: fmtDate(mon), label: `${fmtDate(mon).slice(5)}~${fmtDate(sun).slice(5)}` }
}
function dailyUsage(s) {
  const map = new Map()
  s.rows.forEach((r) => {
    const list = trackIndex.get(Number(r.id)) || []
    list.forEach((p) => {
      const d = dayKey(p.collectAt)
      if (d < s.period[0] || d > s.period[1]) return
      if (p.navStatus !== 'sailing' && p.navStatus !== 'working') return
      const key = d + '|' + r.id
      const hit = map.get(key)
      if (!hit) {
        map.set(key, { shipId: r.id, date: d, first: p.collectAt, last: p.collectAt })
      } else {
        if (String(p.collectAt) < String(hit.first)) hit.first = p.collectAt
        if (String(p.collectAt) > String(hit.last)) hit.last = p.collectAt
      }
    })
  })
  const out = []
  map.forEach((v) => {
    const ms = new Date(String(v.last).replace(' ', 'T')) - new Date(String(v.first).replace(' ', 'T'))
    out.push({ ...v, hours: Number.isFinite(ms) && ms > 0 ? ms / 3600000 : 0 })
  })
  return out
}
function trackDayCounts(s) {
  const map = new Map()
  s.rows.forEach((r) => {
    const list = trackIndex.get(Number(r.id)) || []
    list.forEach((p) => {
      const d = dayKey(p.collectAt)
      if (d < s.period[0] || d > s.period[1]) return
      map.set(d, (map.get(d) || 0) + 1)
    })
  })
  return map
}
function buildTrendData() {
  const s = snap.value
  if (!s) return { labels: [], values: [], missing: [], missingReason: '', note: '' }
  const metric = trendMetric.value
  const labels = []
  const values = []
  if (trendGran.value === 'month') {
    const confirmed = new Set(MONTH_SNAPSHOT.confirmed)
    const months = MONTH_SNAPSHOT.months.filter((m) => `${m}-28` >= s.period[0] && `${m}-01` <= s.period[1])
    months.forEach((m) => {
      labels.push(m)
      if (!confirmed.has(m)) {
        values.push(null)
        return
      }
      const facts = s.rows.map((r) => getMonthFact(r.id, m)).filter(Boolean)
      if (!facts.length) {
        values.push(null)
        return
      }
      values.push(
        metric === 'ships' ? facts.length : Math.round(facts.reduce((a, f) => a + Number(f.hours || 0), 0) * 10) / 10
      )
    })
    const missing = labels.filter((_, i) => values[i] === null)
    return {
      labels,
      values,
      missing,
      missingReason: missing.length ? MONTH_SNAPSHOT.missingReason : '',
      note: '口径：月度确认快照；按船舶编码去重，使用时长单位小时'
    }
  }
  const days = enumerateDays(s.period)
  const usage = dailyUsage(s)
  const trackDays = trackDayCounts(s)
  let buckets = []
  if (trendGran.value === 'day') {
    days.forEach((d) => {
      labels.push(d.slice(5))
      const hasTrack = (trackDays.get(d) || 0) > 0
      if (!hasTrack) {
        buckets.push(null)
        return
      }
      const list = usage.filter((u) => u.date === d)
      buckets.push(
        metric === 'ships' ? new Set(list.map((u) => u.shipId)).size : Math.round(list.reduce((a, u) => a + u.hours, 0) * 10) / 10
      )
    })
  } else {
    const byWeek = new Map()
    days.forEach((d) => {
      const wk = weekKeyOf(d)
      if (!byWeek.has(wk.key)) byWeek.set(wk.key, { label: wk.label, days: [] })
      byWeek.get(wk.key).days.push(d)
    })
    byWeek.forEach((wk) => {
      labels.push(wk.label)
      const hasTrack = wk.days.some((d) => (trackDays.get(d) || 0) > 0)
      if (!hasTrack) {
        buckets.push(null)
        return
      }
      const list = usage.filter((u) => wk.days.indexOf(u.date) >= 0)
      buckets.push(
        metric === 'ships' ? new Set(list.map((u) => u.shipId)).size : Math.round(list.reduce((a, u) => a + u.hours, 0) * 10) / 10
      )
    })
  }
  const missing = labels.filter((_, i) => buckets[i] === null)
  return {
    labels,
    values: buckets,
    missing,
    missingReason: missing.length ? '无定位轨迹上报（不插补）' : '',
    note: '口径：定位轨迹聚合；出勤=有航行/作业定位点的船，时长按船·日去重（首末定位时间差，单位小时）'
  }
}
function renderTrend() {
  if (!chartTrendRef.value || !snap.value) return
  const data = buildTrendData()
  trendInfo.value = data
  initChart(
    'trend',
    chartTrendRef.value,
    trendOption(data.labels, data.values, trendMetric.value === 'ships' ? '艘' : '小时', trendMetric.value === 'ships' ? '出勤船数' : '合计使用时长')
  )
}

/* ---------------- 地图选区 ---------------- */
const areaVisible = ref(false)
const areaMode = ref('latest')
const areaRange = ref([])
const selZoneCode = ref('')
const draftPts = ref([])
const drawing = ref(false)
const areaMsg = ref('')
const areaMsgErr = ref(false)
const areaMapRef = ref(null)
let areaMap = null
let areaGroup = null

const areaCaliber = computed(() =>
  areaMode.value === 'latest'
    ? '生效口径：取统计期间内每船最新一条有效定位点，落在选区内即命中；不插补定位中断区间。'
    : '生效口径：统计期间与所选时段的交集内，落在选区内的定位点或连续轨迹片段即命中；定位中断不插补为经过。'
)
const selInfo = computed(() => {
  const a = pendingDraftPolygon()
  if (!a) return '未选择地图范围（应用后主页面不限空间范围）'
  const name = selZoneCode.value
    ? AUTH_REGIONS.find((z) => z.code === selZoneCode.value).name
    : `自绘多边形（${draftPts.value.length} 个顶点）`
  const timeText =
    areaMode.value === 'range' && areaRange.value && areaRange.value.length === 2
      ? ` · 时段 ${areaRange.value[0]} ~ ${areaRange.value[1]}`
      : ''
  return `${name}${timeText} · ${areaMode.value === 'range' ? '时段内经过' : '最近有效船位'}`
})
function pendingDraftPolygon() {
  if (selZoneCode.value) {
    const z = AUTH_REGIONS.find((r) => r.code === selZoneCode.value)
    return z ? z.polygon : null
  }
  if (draftPts.value.length >= 3) return draftPts.value.map(([lat, lng]) => [lng, lat])
  return null
}
function openArea() {
  const a = pendingArea.value
  areaMode.value = a ? a.mode : 'latest'
  areaRange.value = a && a.timeRange ? a.timeRange.slice() : []
  selZoneCode.value = a ? a.zoneCode : ''
  draftPts.value = a && !a.zoneCode && a.polygon ? a.polygon.map((p) => [Number(p[1]), Number(p[0])]) : []
  drawing.value = false
  areaMsg.value = ''
  areaMsgErr.value = false
  areaVisible.value = true
}
function disposeAreaMap() {
  if (areaMap) {
    areaMap.remove()
    areaMap = null
    areaGroup = null
  }
}
function initAreaMap() {
  if (!areaMapRef.value) return
  disposeAreaMap()
  areaMap = L.map(areaMapRef.value, {
    zoomControl: true,
    attributionControl: false,
    doubleClickZoom: false
  }).setView([19.6, 109.9], 7)
  L.tileLayer(AMAP_STREET, { minZoom: 5, maxZoom: 18, subdomains: '1234' }).addTo(areaMap)
  areaGroup = L.layerGroup().addTo(areaMap)
  areaMap.on('click', onAreaMapClick)
  areaMap.on('dblclick', () => {
    if (drawing.value) finishDraw()
  })
  drawAreaLayers()
  const poly = pendingDraftPolygon()
  if (poly && poly.length >= 3) {
    areaMap.fitBounds(L.latLngBounds(poly.map(([lng, lat]) => [lat, lng])), { padding: [24, 24] })
  }
  setTimeout(() => areaMap && areaMap.invalidateSize(), 60)
}
function drawAreaLayers() {
  if (!areaGroup) return
  areaGroup.clearLayers()
  CHART_LINES.forEach((line) => {
    L.polyline(line.points.map(([lng, lat]) => [lat, lng]), {
      color: line.color || '#2f6fd0',
      weight: 2,
      opacity: 0.6,
      dashArray: '7 6',
      interactive: false
    }).addTo(areaGroup)
  })
  CHART_MARKS.forEach((m) => {
    L.circleMarker([m.lat, m.lng], { radius: 3, color: '#e6a23c', fillColor: '#e6a23c', fillOpacity: 1, weight: 1 })
      .bindTooltip(m.name, { direction: 'top' })
      .addTo(areaGroup)
  })
  AUTH_REGIONS.forEach((z) => {
    const active = selZoneCode.value === z.code
    L.polygon(z.polygon.map(([lng, lat]) => [lat, lng]), {
      color: active ? '#006fff' : '#e6a23c',
      weight: active ? 2 : 1,
      dashArray: active ? null : '4 4',
      fillColor: active ? '#006fff' : '#e6a23c',
      fillOpacity: active ? 0.12 : 0.04,
      interactive: false
    }).addTo(areaGroup)
  })
  if (draftPts.value.length) {
    const latlngs = draftPts.value.map(([lat, lng]) => [lat, lng])
    if (latlngs.length > 1) {
      L.polyline(latlngs, { color: '#006fff', weight: 2, dashArray: drawing.value ? '5 5' : null, interactive: false }).addTo(areaGroup)
    }
    latlngs.forEach((ll) => {
      L.circleMarker(ll, { radius: 4, color: '#006fff', fillColor: '#fff', fillOpacity: 1, weight: 2 }).addTo(areaGroup)
    })
    if (!drawing.value && latlngs.length >= 3) {
      L.polygon(latlngs, { color: '#006fff', weight: 2, fillColor: '#006fff', fillOpacity: 0.1, interactive: false }).addTo(areaGroup)
    }
  }
}
function onAreaMapClick(e) {
  if (!drawing.value) {
    areaMsg.value = '需要自绘时请先点「绘制多边形」；也可直接选择右侧已授权区域'
    areaMsgErr.value = false
    return
  }
  const { lat, lng } = e.latlng
  if (!inBounds(lng, lat)) {
    areaMsg.value = `点 (${lng.toFixed(3)}, ${lat.toFixed(3)}) 超出可查询范围，未加入`
    areaMsgErr.value = true
    return
  }
  draftPts.value = draftPts.value.concat([[lat, lng]])
  areaMsgErr.value = false
  areaMsg.value = `已添加 ${draftPts.value.length} 个顶点，继续单击或点「闭合」完成`
  drawAreaLayers()
}
function startDraw() {
  selZoneCode.value = ''
  draftPts.value = []
  drawing.value = true
  areaMsgErr.value = false
  areaMsg.value = '绘制中：在电子航道图上依次单击顶点，至少 3 个后点「闭合」或双击完成'
  drawAreaLayers()
}
function finishDraw() {
  if (draftPts.value.length < 3) {
    areaMsg.value = '顶点不足 3 个，无法闭合'
    areaMsgErr.value = true
    return
  }
  const poly = draftPts.value.map(([lat, lng]) => [lng, lat])
  if (polygonSelfIntersects(poly)) {
    areaMsg.value = '多边形存在自相交，请调整顶点后重新闭合'
    areaMsgErr.value = true
    return
  }
  if (polygonArea(poly) <= 1e-6) {
    areaMsg.value = '多边形面积为 0（顶点共线），请重新绘制'
    areaMsgErr.value = true
    return
  }
  drawing.value = false
  areaMsgErr.value = false
  areaMsg.value = `自绘多边形已闭合（${poly.length} 个顶点），点「应用」写入筛选条件`
  drawAreaLayers()
}
function clearDraftPoints() {
  draftPts.value = []
  drawing.value = false
  areaMsg.value = '顶点已清空'
  areaMsgErr.value = false
  drawAreaLayers()
}
function pickZone(z) {
  selZoneCode.value = z.code
  draftPts.value = []
  drawing.value = false
  areaMsgErr.value = false
  areaMsg.value = `已选择授权区域「${z.name}」，点「应用」写入筛选条件`
  drawAreaLayers()
  if (areaMap) areaMap.fitBounds(L.latLngBounds(z.polygon.map(([lng, lat]) => [lat, lng])), { padding: [24, 24] })
}
function clearArea() {
  selZoneCode.value = ''
  draftPts.value = []
  drawing.value = false
  areaMsgErr.value = false
  areaMsg.value = '已清除地图范围' + (areaMode.value === 'range' ? '（时段保留）' : '')
  drawAreaLayers()
}
function applyArea() {
  const poly = pendingDraftPolygon()
  if (!poly || poly.length < 3) {
    areaMsg.value = '请选择已授权区域，或绘制一个闭合多边形（至少 3 个顶点）'
    areaMsgErr.value = true
    return
  }
  if (polygonSelfIntersects(poly) || polygonArea(poly) <= 1e-6) {
    areaMsg.value = '多边形自相交或面积无效，请重新绘制'
    areaMsgErr.value = true
    return
  }
  if (poly.some(([lng, lat]) => !inBounds(lng, lat))) {
    areaMsg.value = '多边形超出可查询范围，请缩小绘制范围'
    areaMsgErr.value = true
    return
  }
  const zone = selZoneCode.value ? AUTH_REGIONS.find((z) => z.code === selZoneCode.value) : null
  const today = fmtDate(new Date())
  if (zone && (today < zone.validFrom || today > zone.validTo)) {
    areaMsg.value = '该授权区域不在有效期内，不能用于本次查询'
    areaMsgErr.value = true
    return
  }
  let timeRange = null
  if (areaMode.value === 'range') {
    if (!areaRange.value || areaRange.value.length !== 2 || !areaRange.value[0] || !areaRange.value[1]) {
      areaMsg.value = '「时段内经过」必须选择起止时间'
      areaMsgErr.value = true
      return
    }
    if (String(areaRange.value[0]) >= String(areaRange.value[1])) {
      areaMsg.value = '起止时间倒置：开始时间必须早于结束时间'
      areaMsgErr.value = true
      return
    }
    if (String(areaRange.value[0]).slice(0, 10) < QUERY_TIME_FROM) {
      areaMsg.value = `开始时间早于可查询范围（${QUERY_TIME_FROM}）`
      areaMsgErr.value = true
      return
    }
    if (String(areaRange.value[1]).slice(0, 10) > today) {
      areaMsg.value = '结束时间超出可查询范围（不得晚于今日）'
      areaMsgErr.value = true
      return
    }
    const period = filters.period && filters.period.length === 2 ? filters.period : defaultPeriod()
    const ws = String(areaRange.value[0]).slice(0, 10)
    const we = String(areaRange.value[1]).slice(0, 10)
    if (we < period[0] || ws > period[1]) {
      areaMsg.value = '选区时段与统计期间没有交集，请调整时段或统计期间'
      areaMsgErr.value = true
      return
    }
    timeRange = areaRange.value.slice()
  }
  pendingArea.value = {
    mode: areaMode.value,
    zoneCode: selZoneCode.value,
    name: zone ? zone.name : '',
    authorized: !!zone,
    polygon: poly,
    timeRange
  }
  areaVisible.value = false
  ElMessage.success('地图选区已应用，点击「查询」刷新主页面结果')
}

/* ---------------- 导出 ---------------- */
const exportVisible = ref(false)
const exportType = ref('detail')
const exportProgress = ref(0)
const exportResult = ref(null)
const exportError = ref('')
let exportTimer = null
const exportCondText = computed(() => appliedTags.value.map((t) => t.label).join('；') || '全部船舶（未加条件）')

function openExport() {
  exportProgress.value = 0
  exportResult.value = null
  exportError.value = ''
  exportVisible.value = true
  checkFresh()
}
function csvCell(v) {
  const s = v === null || v === undefined ? '' : String(v)
  return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s
}
function metaLines(s, kind) {
  return [
    csvCell(`报表类型：${kind === 'detail' ? '明细台账' : '汇总报表'}`),
    csvCell('统计条件：' + exportCondText.value),
    csvCell(`统计时间：${s.at}；数据时点：${s.dataAt}；统计期间：${s.period[0]} ~ ${s.period[1]}`),
    csvCell(
      `统计单位：艘 / 小时；统计口径：按船舶编码去重；证书状态按单证层到期日计算，临近到期阈值 ${s.certWarnDays} 天（待业务确认）；未知=档案字段缺失，—=无有效位置或未登记，缺测不插补`
    )
  ]
}
function buildDetailCsv(s) {
  const lines = metaLines(s, 'detail')
  lines.push('')
  lines.push(
    ['船舶编码', '船名', '船型', '管理单位', '作业状态', '最近所在区域', '最近定位时间', '定位来源', '维保周期', '能耗等级', '证书编号', '证书状态', '证书到期日', '档案状态'].join(',')
  )
  s.rows.forEach((r) => {
    lines.push(
      [
        csvCell(r.vesselNo),
        csvCell(r.name),
        csvCell(r.vesselType || '未知'),
        csvCell(r.unitName || '未知'),
        csvCell(r.workStatus || '未知'),
        csvCell(r.pos ? r.areaText : '—'),
        csvCell(r.pos ? fmtMinute(r.pos.collectAt) : '—'),
        csvCell(r.pos ? r.pos.dataSource : '—'),
        csvCell(r.maintenanceCycleText),
        csvCell(r.energyLevelText),
        csvCell(r.certNoText),
        csvCell(r.certStatus),
        csvCell(r.certValidTo),
        csvCell(String(r.status) === '1' ? '已归档' : '有效')
      ].join(',')
    )
  })
  return '\ufeff' + lines.join('\r\n')
}
function summaryRowsOf(s) {
  const make = (field, title) => {
    const map = new Map()
    s.rows.forEach((r) => {
      const key = r[field] || '未知'
      if (!map.has(key)) map.set(key, { name: key, total: 0, sailing: 0, certBad: 0, pos: 0 })
      const hit = map.get(key)
      hit.total += 1
      if (r.workStatus === '在航作业') hit.sailing += 1
      if (['已过期', '临近到期', '待核实'].indexOf(r.certStatus) >= 0) hit.certBad += 1
      if (r.pos) hit.pos += 1
    })
    const rows = Array.from(map.values()).sort((a, b) => b.total - a.total)
    const sum = rows.reduce(
      (a, r) => ({ total: a.total + r.total, sailing: a.sailing + r.sailing, certBad: a.certBad + r.certBad, pos: a.pos + r.pos }),
      { total: 0, sailing: 0, certBad: 0, pos: 0 }
    )
    return { title, rows, sum }
  }
  return [make('vesselType', '按船型汇总'), make('unitName', '按管理单位汇总')]
}
function buildSummaryCsv(s) {
  const lines = metaLines(s, 'summary')
  summaryRowsOf(s).forEach((block) => {
    lines.push('')
    lines.push(block.title)
    lines.push(['分组', '艘数', '占比', '在航作业', '证书异常', '有有效位置'].join(','))
    block.rows.forEach((r) => {
      lines.push(
        [
          csvCell(r.name),
          r.total,
          ((r.total / (s.rows.length || 1)) * 100).toFixed(1) + '%',
          r.sailing,
          r.certBad,
          r.pos
        ].join(',')
      )
    })
    lines.push(
      ['合计', block.sum.total, '100.0%', block.sum.sailing, block.sum.certBad, block.sum.pos].join(',')
    )
  })
  return '\ufeff' + lines.join('\r\n')
}
async function generateExport() {
  const s = snap.value
  exportError.value = ''
  exportResult.value = null
  if (!s) {
    exportError.value = '没有可导出的查询快照，请先查询'
    return
  }
  if (!s.rows.length) {
    exportError.value = '当前结果为空，没有可导出的数据，请调整条件后重新查询'
    return
  }
  if (s.rows.length > EXPORT_LIMIT) {
    exportError.value = `当前匹配 ${s.rows.length} 艘，超过配置的导出上限 ${EXPORT_LIMIT} 行，请缩小时段或范围后重新查询`
    return
  }
  exportProgress.value = 4
  clearInterval(exportTimer)
  exportTimer = setInterval(() => {
    exportProgress.value = Math.min(96, exportProgress.value + 4 + Math.random() * 7)
  }, 110)
  try {
    await sleep(820)
    const fp = await fetchFingerprint()
    if (fp !== s.fp) {
      stale.value = true
      exportError.value = '数据已更新，导出前需重新查询以统一统计口径（可重试）'
      return
    }
    const csv = exportType.value === 'detail' ? buildDetailCsv(s) : buildSummaryCsv(s)
    const rows = exportType.value === 'detail' ? s.rows.length : summaryRowsOf(s).reduce((a, b) => a + b.rows.length + 1, 0)
    const size = (new Blob([csv]).size / 1024).toFixed(1)
    exportResult.value = {
      name: `工作船舶${exportType.value === 'detail' ? '明细台账' : '汇总报表'}_${s.period[0]}_${s.period[1]}.csv`,
      rows,
      size,
      csv
    }
  } catch (e) {
    exportError.value = '生成失败：' + (e && e.message ? e.message : '未知错误') + '，可点击重试'
  } finally {
    clearInterval(exportTimer)
    exportTimer = null
    if (exportResult.value || exportError.value) exportProgress.value = 100
  }
}
async function downloadExport() {
  const s = snap.value
  const r = exportResult.value
  if (!s || !r) return
  if (canon({ ...filters, period: (filters.period || []).slice() }) !== canon(s.filters) || canon(pendingArea.value) !== canon(s.area)) {
    ElMessageBox.alert('筛选条件已修改，导出内容仍对应当前查询快照；如需新口径，请重新查询后再导出。', '提示', {
      confirmButtonText: '知道了'
    })
    return
  }
  const fp = await fetchFingerprint()
  if (fp !== s.fp) {
    stale.value = true
    await ElMessageBox.alert('数据已更新，下载前需重新查询，避免下载到混合时点的报表。', '数据已更新', {
      confirmButtonText: '重新查询',
      type: 'warning'
    })
    runQuery()
    return
  }
  if (canon(currentRoles()) !== canon(s.roles)) {
    await ElMessageBox.alert('账号权限已变化，导出范围需重新校验，请重新查询后再导出。', '权限变化', {
      confirmButtonText: '重新查询',
      type: 'warning'
    })
    runQuery()
    return
  }
  const blob = new Blob([r.csv], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = r.name
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  setTimeout(() => URL.revokeObjectURL(url), 2000)
  ElMessage.success('报表已下载')
}

/* ---------------- 生命周期 ---------------- */
function onResize() {
  tableHeight.value = Math.max(300, window.innerHeight - 600)
  if (mainMap) mainMap.invalidateSize()
  if (areaMap) areaMap.invalidateSize()
  Object.keys(charts).forEach((k) => charts[k] && charts[k].resize())
}
onMounted(async () => {
  tableHeight.value = Math.max(300, window.innerHeight - 600)
  window.addEventListener('resize', onResize)
  await bootstrap()
})
onBeforeUnmount(() => {
  window.removeEventListener('resize', onResize)
  clearInterval(exportTimer)
  Object.keys(charts).forEach((k) => {
    if (charts[k]) charts[k].dispose()
    delete charts[k]
  })
  disposeAreaMap()
  if (mainMap) {
    mainMap.remove()
    mainMap = null
  }
})
</script>

<style scoped>
.qs-page {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.toolbar-title {
  display: flex;
  align-items: center;
  gap: 10px;
}
.toolbar-title .bar {
  width: 4px;
  height: 18px;
  border-radius: 2px;
  background: #006fff;
}
.toolbar-title h3 {
  margin: 0;
  font-size: 17px;
  color: #1f2d3d;
}
.toolbar-title .sub {
  font-size: 12px;
  color: #8a9ab3;
}
.head-right {
  margin-left: auto;
}

/* 筛选卡 */
.filter-panel {
  padding: 12px 14px 6px;
}
.f-line {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
}
.f-form {
  flex: 1;
  min-width: 0;
}
.f-form :deep(.el-form-item) {
  margin-bottom: 8px;
}
.f-form :deep(.el-form-item__label) {
  color: #6b7a90;
  font-size: 12px;
}
.f-actions {
  display: flex;
  gap: 8px;
  padding-top: 2px;
}
.area-on {
  border-color: #006fff;
  color: #006fff;
}
.area-dot {
  display: inline-block;
  width: 6px;
  height: 6px;
  margin-left: 4px;
  border-radius: 50%;
  background: #006fff;
  vertical-align: middle;
}
.f-more {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 2px 0 4px;
  border-top: 1px dashed #e8f0fb;
}
.f-more :deep(.el-button) {
  padding: 0;
}
.f-hint {
  font-size: 12px;
  color: #8a9ab3;
}

/* 已应用条件 */
.applied-bar {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  padding: 8px 12px;
  background: #f5f9ff;
  border: 1px solid #e3ecf9;
  border-radius: 6px;
}
.ap-label {
  font-size: 12px;
  color: #6b7a90;
}
.ap-none {
  font-size: 12px;
  color: #8a9ab3;
}
.ap-time {
  margin-left: auto;
  font-size: 12px;
  color: #6b7a90;
}
.cond-tag {
  background: #fff;
}
.dirty-tip {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 10px;
  font-size: 12px;
  color: #b88230;
  background: #fdf6ec;
  border: 1px solid #faecd8;
  border-radius: 4px;
}
.stale-alert {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 12px;
  background: #fdf6ec;
  border: 1px solid #faecd8;
  border-radius: 4px;
  color: #b88230;
}
.stale-alert .sa-icon {
  font-size: 16px;
  color: #e6a23c;
}
.stale-alert .sa-body {
  flex: 1;
  min-width: 0;
}
.stale-alert .sa-title {
  font-size: 13px;
  font-weight: 600;
}
.stale-alert .sa-desc {
  margin-top: 2px;
  font-size: 12px;
  color: #b88230;
}

/* KPI */
.kpi-row {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
}
.kpi {
  background: #fff;
  border: 1px solid #e8f0fb;
  border-left: 3px solid #006fff;
  border-radius: 6px;
  padding: 12px 14px;
  box-shadow: 0 1px 2px rgba(24, 69, 160, 0.04);
}
.kpi.k-ok {
  border-left-color: #01b27b;
}
.kpi.k-warn {
  border-left-color: #e6a23c;
}
.kpi.k-danger {
  border-left-color: #f56c6c;
}
.k-label {
  font-size: 12px;
  color: #6b7a90;
}
.k-value {
  margin-top: 4px;
  font-size: 26px;
  font-weight: 600;
  color: #1f2d3d;
  line-height: 1.1;
}
.k-unit {
  margin-left: 4px;
  font-size: 12px;
  font-weight: 400;
  color: #8a9ab3;
}
.k-foot {
  margin-top: 4px;
  font-size: 12px;
  color: #8a9ab3;
}

/* 结果面板 */
.result-panel {
  padding: 8px 14px 14px;
}
.tab-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
.tab-head :deep(.el-tabs__header) {
  margin-bottom: 8px;
}
.tab-head :deep(.el-tabs__item) {
  font-size: 14px;
  color: #6b7a90;
}
.tab-head :deep(.el-tabs__item.is-active) {
  color: #006fff;
  font-weight: 600;
}
.tab-tip {
  font-size: 12px;
  color: #8a9ab3;
}
.sk-wrap {
  padding: 18px 6px;
}
.list-wrap :deep(.el-table th.el-table__cell) {
  background: #f5f9ff;
  color: #1f2d3d;
  font-weight: 600;
}
.qs-table :deep(.el-table__cell) {
  padding: 7px 0;
}
.link-name {
  color: #006fff;
  cursor: pointer;
}
.link-name:hover {
  text-decoration: underline;
}
.area-cell {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  border-bottom: 1px dashed #b9cbe4;
  cursor: help;
}
.area-empty {
  color: #b3bdcc;
  border-bottom-color: transparent;
  cursor: default;
}
.area-flag {
  color: #e6a23c;
  font-size: 13px;
}
.locate-wrap {
  margin-left: 6px;
}
.list-foot {
  margin-top: 8px;
  font-size: 12px;
  color: #8a9ab3;
}

/* 地图分布 */
.map-layout {
  display: flex;
  gap: 12px;
  min-height: 480px;
}
.map-side {
  width: 300px;
  flex: 0 0 300px;
  display: flex;
  flex-direction: column;
  border: 1px solid #e8f0fb;
  border-radius: 6px;
  overflow: hidden;
  background: #fbfdff;
}
.side-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 10px;
  font-size: 12px;
  color: #6b7a90;
  border-bottom: 1px solid #eef3fb;
  background: #f5f9ff;
}
.side-pos {
  color: #01b27b;
}
.side-list {
  flex: 1;
  overflow: auto;
  max-height: 560px;
}
.side-row {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 7px 10px;
  font-size: 12px;
  border-bottom: 1px dashed #f0f5fc;
  cursor: pointer;
}
.side-row:hover {
  background: #f3f8ff;
}
.side-row.active {
  background: #e8f2ff;
  box-shadow: inset 3px 0 0 #006fff;
}
.side-row.dim {
  color: #b3bdcc;
}
.dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  flex: 0 0 8px;
}
.nm {
  color: #1f2d3d;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.no {
  margin-left: auto;
  color: #8a9ab3;
  font-size: 11px;
}
.tm {
  color: #8a9ab3;
  font-size: 11px;
}
.badge-none {
  margin-left: auto;
  padding: 0 5px;
  font-size: 11px;
  color: #e6a23c;
  background: #fdf6ec;
  border: 1px solid #faecd8;
  border-radius: 3px;
  white-space: nowrap;
}
.map-main {
  position: relative;
  flex: 1;
  min-width: 0;
  border: 1px solid #e8f0fb;
  border-radius: 6px;
  overflow: hidden;
}
.qs-map {
  width: 100%;
  height: 100%;
  min-height: 480px;
}
.map-badge {
  position: absolute;
  top: 10px;
  right: 10px;
  z-index: 500;
  padding: 4px 9px;
  font-size: 12px;
  color: #1f2d3d;
  background: rgba(255, 255, 255, 0.94);
  border: 1px solid #e3ecf9;
  border-radius: 4px;
  box-shadow: 0 1px 4px rgba(24, 69, 160, 0.1);
}
.map-legend {
  position: absolute;
  left: 10px;
  bottom: 10px;
  z-index: 500;
  display: flex;
  gap: 10px;
  padding: 5px 9px;
  font-size: 11px;
  color: #6b7a90;
  background: rgba(255, 255, 255, 0.94);
  border: 1px solid #e3ecf9;
  border-radius: 4px;
}
.lg-item {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}
.lg-item i {
  display: inline-block;
  width: 8px;
  height: 8px;
  border-radius: 50%;
}
.lg-item i.lg-area {
  width: 10px;
  height: 10px;
  border-radius: 2px;
  background: rgba(0, 111, 255, 0.15);
  border: 1px solid #006fff;
}
.lg-item i.lg-line {
  width: 14px;
  height: 0;
  border-radius: 0;
  border-top: 2px dashed #2f6fd0;
}
.map-pop {
  position: absolute;
  right: 10px;
  top: 44px;
  z-index: 500;
  width: 320px;
  padding: 8px 10px;
  font-size: 12px;
  color: #6b7a90;
  background: rgba(255, 255, 255, 0.96);
  border: 1px solid #e3ecf9;
  border-radius: 6px;
  box-shadow: 0 2px 10px rgba(24, 69, 160, 0.12);
}
.mp-head {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 4px;
  color: #1f2d3d;
}
.mp-head b {
  font-size: 13px;
}
.mp-head :deep(.el-button) {
  margin-left: auto;
}
.mp-row {
  line-height: 1.6;
}
.mp-note {
  color: #8a9ab3;
}
:deep(.qs-dot-wrap) {
  background: transparent;
  border: 0;
}
:deep(.qs-dot) {
  display: block;
  width: 12px;
  height: 12px;
  border: 2px solid #fff;
  border-radius: 50%;
  box-shadow: 0 0 0 1px rgba(24, 69, 160, 0.35);
}
:deep(.qs-dot.sel) {
  width: 16px;
  height: 16px;
  margin: -2px 0 0 -2px;
  box-shadow: 0 0 0 3px rgba(0, 111, 255, 0.35);
}

/* 图表 */
.chart-layout {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.chart-row {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}
.chart-card {
  border: 1px solid #e8f0fb;
  border-radius: 6px;
  padding: 8px 10px 6px;
  background: #fff;
}
.ch-head {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 13px;
  font-weight: 600;
  color: #1f2d3d;
  padding: 2px 2px 4px;
}
.ch-head em {
  font-style: normal;
  font-weight: 400;
  font-size: 11px;
  color: #a2aec0;
}
.ch-gran {
  margin-left: auto;
}
.ch-metric {
  width: 168px;
}
.chart {
  width: 100%;
  height: 286px;
}
.ch-note {
  padding: 0 2px 2px;
  font-size: 11px;
  color: #8a9ab3;
}
.ch-missing {
  padding: 0 2px 2px;
  font-size: 11px;
  color: #b88230;
}

/* 口径说明 */
.caliber-note {
  display: flex;
  flex-direction: column;
  gap: 3px;
  padding: 9px 12px;
  font-size: 11px;
  color: #8a9ab3;
  background: #f8fbff;
  border: 1px dashed #dde9f8;
  border-radius: 6px;
}
.caliber-note b {
  color: #6b7a90;
  font-weight: 600;
}

/* 空态 / 错误态 */
.empty-block {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  padding: 46px 0;
  color: #8a9ab3;
}
.empty-icon {
  font-size: 26px;
  color: #b9cbe4;
}
.state-block {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 34px 0;
  color: #6b7a90;
}
.st-icon {
  font-size: 24px;
  color: #e6a23c;
}
.st-sub {
  font-size: 12px;
  color: #8a9ab3;
}
.state-block p {
  margin: 0;
}

/* 地图选区对话框 */
.area-top {
  display: flex;
  align-items: center;
  gap: 14px;
  flex-wrap: wrap;
  padding: 0 2px 10px;
}
.area-caliber {
  flex: 1;
  min-width: 280px;
  font-size: 12px;
  color: #6b7a90;
  line-height: 1.6;
}
.area-body {
  display: flex;
  gap: 12px;
}
.area-map-wrap {
  position: relative;
  flex: 1;
  min-width: 0;
  height: 520px;
  border: 1px solid #e8f0fb;
  border-radius: 6px;
  overflow: hidden;
}
.area-map {
  width: 100%;
  height: 100%;
}
.area-msg {
  position: absolute;
  left: 10px;
  right: 10px;
  bottom: 10px;
  z-index: 500;
  padding: 6px 9px;
  font-size: 12px;
  color: #1f2d3d;
  background: rgba(255, 255, 255, 0.95);
  border: 1px solid #e3ecf9;
  border-radius: 4px;
}
.area-msg.err {
  color: #cf3e3e;
  border-color: #f9d0d0;
  background: #fef5f5;
}
.area-side {
  width: 320px;
  flex: 0 0 320px;
  max-height: 520px;
  overflow: auto;
  padding: 0 2px;
}
.as-title {
  margin: 8px 0 6px;
  font-size: 12px;
  font-weight: 600;
  color: #1f2d3d;
}
.as-title:first-child {
  margin-top: 0;
}
.zone-row {
  padding: 6px 8px;
  margin-bottom: 6px;
  border: 1px solid #e8f0fb;
  border-radius: 4px;
  cursor: pointer;
  background: #fbfdff;
}
.zone-row:hover {
  border-color: #b9d4f5;
}
.zone-row.active {
  border-color: #006fff;
  background: #f0f7ff;
}
.z-name {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  color: #1f2d3d;
}
.z-code {
  font-size: 10px;
  color: #8a9ab3;
  font-weight: 400;
}
.z-meta {
  margin-top: 2px;
  font-size: 11px;
  color: #8a9ab3;
}
.draw-actions {
  display: flex;
  gap: 6px;
}
.draw-hint,
.range-hint {
  margin-top: 6px;
  font-size: 11px;
  color: #8a9ab3;
  line-height: 1.6;
}
.sel-info {
  padding: 7px 9px;
  font-size: 12px;
  color: #1f2d3d;
  background: #f5f9ff;
  border: 1px solid #e3ecf9;
  border-radius: 4px;
  line-height: 1.6;
}
.area-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
.foot-hint {
  font-size: 11px;
  color: #8a9ab3;
}

/* 导出对话框 */
.exp-top {
  display: flex;
  align-items: center;
  gap: 12px;
}
.exp-snap {
  font-size: 12px;
  color: #8a9ab3;
}
.exp-meta {
  margin-top: 12px;
  border: 1px solid #e8f0fb;
  border-radius: 6px;
  overflow: hidden;
}
.em-row {
  display: flex;
  gap: 10px;
  padding: 7px 10px;
  font-size: 12px;
  border-bottom: 1px dashed #eef3fb;
}
.em-row:last-child {
  border-bottom: 0;
}
.em-row label {
  flex: 0 0 64px;
  color: #8a9ab3;
}
.em-row span {
  flex: 1;
  color: #1f2d3d;
  line-height: 1.6;
}
.exp-error {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 10px;
  padding: 7px 10px;
  font-size: 12px;
  color: #cf3e3e;
  background: #fef5f5;
  border: 1px solid #f9d0d0;
  border-radius: 4px;
}
.exp-progress {
  margin-top: 12px;
}
.ep-hint {
  font-size: 11px;
  color: #8a9ab3;
}
.exp-result {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 12px;
  padding: 9px 10px;
  border: 1px solid #d9f0e5;
  background: #f3fbf7;
  border-radius: 4px;
}
.ok-icon {
  color: #01b27b;
  font-size: 18px;
}
.er-main {
  flex: 1;
  font-size: 12px;
  color: #1f2d3d;
}
.er-meta {
  margin-left: 8px;
  color: #8a9ab3;
}
.exp-foot {
  float: left;
  font-size: 11px;
  color: #8a9ab3;
  line-height: 32px;
}

@media (max-width: 1440px) {
  .chart-row {
    grid-template-columns: minmax(0, 1fr);
  }
  .kpi-row {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>
