<template>
  <div class="vs-page maint-page">
    <div class="vs-head">
      <div class="head-main">
        <h1>航道养护信息综合展示</h1>
        <div class="sub">
          按区域与统计期间汇总六个主题：尺度、生产计划、生产执行、物资器材、工作船舶、测绘。
          只有点击「查询」才同时刷新六个主题；条件变化未查询时保留上次结果。
        </div>
      </div>
      <span class="vs-sample">{{ SAMPLE_TAG }}</span>
      <span class="sp"></span>
      <div class="acts">
        <span class="vs-badge info">坐标基准 {{ DATUM }}</span>
        <span class="vs-badge info">图源 {{ ECDIS_VERSION }}</span>
        <el-button size="small" @click="exportOpen = true">导出口径</el-button>
      </div>
    </div>

    <!-- 组件 A：查询条件。改条件只改草稿，点查询才刷新 -->
    <div class="vs-filter">
      <span class="lbl">区域</span>
      <el-radio-group v-model="draft.mode" size="small">
        <el-radio-button value="segment">航段</el-radio-button>
        <el-radio-button value="polygon">地图多边形</el-radio-button>
      </el-radio-group>
      <el-select
        v-if="draft.mode === 'segment'"
        v-model="draft.segId"
        size="small"
        filterable
        style="width: 250px"
      >
        <el-option v-for="s in segOptions" :key="s.value" :label="s.label" :value="s.value" />
      </el-select>
      <span v-else class="poly-state">
        <span class="vs-badge" :class="draft.polygon.length >= 3 ? 'ok' : 'warn'">
          <span class="sym">{{ draft.polygon.length >= 3 ? '●' : '◐' }}</span>
          {{ draft.polygon.length >= 3 ? '已绘制 ' + draft.polygon.length + ' 个顶点' : '未绘制范围' }}
        </span>
        <el-button size="small" text @click="startDraw">在地图上绘制</el-button>
      </span>
      <span class="sep"></span>
      <span class="lbl">统计期间</span>
      <el-date-picker
        v-model="draft.period"
        type="daterange"
        size="small"
        value-format="YYYY-MM-DD"
        range-separator="至"
        start-placeholder="开始日期"
        end-placeholder="结束日期"
        style="width: 250px"
      />
      <span class="lbl">截止时点</span>
      <el-date-picker
        v-model="draft.cutoff"
        type="datetime"
        size="small"
        value-format="YYYY-MM-DD HH:mm:ss"
        placeholder="截止时点"
        style="width: 190px"
      />
      <el-button type="primary" size="small" @click="doQuery">查询</el-button>
      <el-button size="small" text @click="resetDraft">重置</el-button>
      <span v-if="dirty" class="dirty"><span class="sym">!</span>条件已变化，请重新查询</span>
      <span class="grow"></span>
      <span class="vs-note">六主题同时刷新</span>
    </div>

    <!-- 标题下常显一行：区域 / 范围 / 期间 / 快照 -->
    <div class="meta-bar">
      <div class="m"><em>区域名称</em><b>{{ region.name }}</b></div>
      <div class="m wide"><em>范围摘要</em><span>{{ region.summary }}</span></div>
      <div class="m"><em>统计期间</em><span>{{ periodLabel }}</span></div>
      <div class="m"><em>快照时刻</em><span class="vs-mono">{{ applied.cutoff }}</span></div>
      <div class="m"><em>查询时刻</em><span class="vs-mono">{{ queriedAt }}</span></div>
      <span class="sp"></span>
      <span class="vs-badge info">{{ curTheme.sourceName }} · {{ curTheme.version }}</span>
    </div>

    <!-- 六个主题，顺序固定 -->
    <div class="theme-tabs">
      <button
        v-for="t in THEMES"
        :key="t.key"
        type="button"
        class="ttab"
        :class="{ on: tab === t.key }"
        @click="tab = t.key"
      >
        <span class="mk">{{ t.mark }}</span>{{ t.name }}
        <em>{{ themeCount(t.key) }}</em>
      </button>
    </div>

    <!-- 组件 J：跨区待分摊常显入口，数量与原因可见 -->
    <div class="vs-banner warn cross-bar">
      <span class="ico">◐</span>
      <span>
        跨区待分摊 <b>{{ CROSS_REGION.length }}</b> 笔（{{ crossSegText }}）：航段未授权，记录仅空间相交、无已确认分配量，
        <b>未计入当前区域</b>，也不重复计入多区。
      </span>
      <span class="sp"></span>
      <el-button size="small" text @click="crossOpen = true">查看与入口</el-button>
    </div>

    <div class="maint-grid">
      <!-- 左：选区小地图（约 30%） -->
      <div class="vs-col">
        <div class="vs-panel">
          <div class="vs-panel-head">
            <span class="t">选区小地图</span>
            <span class="vs-badge info">{{ applied.mode === 'polygon' ? '多边形' : '航段' }}</span>
            <span class="sp"></span>
            <span class="hint">约 30%</span>
          </div>
          <div class="mini-map vs-map">
            <MapViewport
              ref="miniMap"
              :features="mapFeatures"
              :lines="mapLines"
              :polygons="mapPolygons"
              :mode="mapMode"
              :center="miniCenter"
              :zoom="12"
              :selected="mapSelectedId"
              :datum="DATUM"
              :ecdis="ECDIS_VERSION"
              @region="onRegionDrawn"
              @pick="onMapPick"
              @ready="onMiniReady"
            />
          </div>
          <div class="vs-legend">
            <span><i style="background: #006fff"></i>当前航段</span>
            <span><i style="background: #019c6c"></i>范围内其他航段</span>
            <span><i style="background: #e04a4a"></i>未授权</span>
            <span><i style="background: #e6a20b"></i>测绘覆盖</span>
          </div>
          <div class="map-acts">
            <el-button size="small" @click="rangeOpen = true">查看范围</el-button>
            <el-button size="small" :type="drawing ? 'primary' : ''" @click="startDraw">
              {{ drawing ? '绘制中…' : '重绘范围' }}
            </el-button>
            <el-button v-if="drawing" size="small" text @click="cancelDraw">取消绘制</el-button>
          </div>
          <div v-if="drawing" class="vs-note warn">依次点击顶点，双击闭合；绘制完成后点「查询」生效。</div>
          <div class="vs-field-grid map-fields">
            <div class="vs-field">
              <div class="label">覆盖航段</div>
              <div class="val">{{ regionSegLabel }}</div>
            </div>
            <div class="vs-field">
              <div class="label">工作船舶</div>
              <div class="val">{{ shipRows.length }} 艘</div>
            </div>
            <div class="vs-field">
              <div class="label">测绘成果</div>
              <div class="val">{{ surveyResults.length }} 件</div>
            </div>
            <div class="vs-field">
              <div class="label">坐标基准</div>
              <div class="val">{{ DATUM }}</div>
            </div>
          </div>
          <div class="vs-note">地图点击航段或船舶可直接带入条件；选中的测绘成果会在小地图描边。</div>
        </div>
      </div>

      <!-- 右上：主题图 -->
      <div class="vs-col">
        <div class="vs-panel">
          <div class="vs-panel-head">
            <span class="t">{{ curTheme.mark }} {{ curTheme.name }}</span>
            <span class="vs-badge info">{{ curTheme.unit }}</span>
            <span class="vs-badge mute">{{ curTheme.sourceName }} {{ curTheme.version }}</span>
            <span class="sp"></span>
            <span class="hint">{{ curTheme.note }}</span>
          </div>

          <div v-if="region.unauthorized" class="vs-banner bad">
            <span class="ico">⊘</span>
            <span>
              当前范围含 {{ region.unauthorized }} 条未授权航段：业务记录不纳入统计；已确认分配量的跨区记录按分配计入，
              仅空间相交的记录见上方「跨区待分摊」。
            </span>
          </div>

          <!-- 尺度 -->
          <template v-if="tab === 'scale'">
            <div class="chart-tools">
              <el-radio-group v-model="scaleMetric" size="small">
                <el-radio-button v-for="m in SCALE_METRICS" :key="m.key" :value="m.key">{{ m.name }}</el-radio-button>
              </el-radio-group>
              <el-select v-model="scaleSeg" size="small" placeholder="聚焦航段" style="width: 210px">
                <el-option v-for="s in scaleSegOptions" :key="s.id" :label="s.name" :value="s.id" />
              </el-select>
              <span class="vs-note">纵轴一次只用一个指标；计划 / 实测 / 预报分列，不共轴</span>
            </div>
            <div class="kpi-row">
              <span>最新实测 <b>{{ latestScale ? qtyText(latestScale.actual, latestScale.unit) : '—' }}</b></span>
              <span>计划尺度 <b>{{ latestScale ? qtyText(latestScale.plan, latestScale.unit) : '—' }}</b></span>
              <span v-if="latestScale && latestScale.forecast != null">可用预报 <b>{{ qtyText(latestScale.forecast, latestScale.unit) }}</b></span>
              <span v-else class="vs-badge unknown"><span class="sym">–</span>可用预报未发布</span>
              <span>覆盖测次 <b>{{ scaleFocusRows.length }}</b></span>
            </div>
            <div v-if="!scaleFocusRows.length" class="vs-empty">
              <div class="t">当前范围无尺度记录（0 条）</div>
              <div>{{ emptyReason }}</div>
            </div>
            <template v-else>
              <EChart ref="scaleChart" :option="scaleOption" height="300px" />
              <div class="vs-legend">
                <span><i style="background: #9fc4ff"></i>计划尺度 · {{ latestScale ? latestScale.planVersion : 'PLN-SCL-2026.1' }}</span>
                <span><i style="background: #006fff"></i>实测维护尺度 · {{ latestScale ? latestScale.version : '—' }}</span>
                <span><i style="background: #e6a20b"></i>可用预报 · {{ latestScale && latestScale.forecast != null ? latestScale.forecastVersion : '未发布（暂无观测）' }}</span>
              </div>
              <div class="vs-note">纵轴为「{{ metricDef.name }}（{{ metricDef.unit }}）」；有效期至 {{ latestScale ? latestScale.validTo : '—' }}，坐标基准 {{ DATUM }}。</div>
            </template>
          </template>

          <!-- 生产计划 -->
          <template v-else-if="tab === 'plan'">
            <div v-if="!planViews.length" class="vs-empty">
              <div class="t">当前范围无生产计划记录（0 条）</div>
              <div>{{ emptyReason }}</div>
            </div>
            <template v-else>
              <div v-for="g in planViews" :key="g.unit" class="unit-block">
                <div class="unit-head">
                  <span class="u">单位：{{ g.unit }}（{{ g.unitLabel }}）</span>
                  <span>{{ g.count }} 条计划</span>
                  <span>按期间分组，不与其它量纲累加</span>
                </div>
                <EChart :ref="el => setPlanRef(g.unit, el)" :option="g.option" height="220px" />
              </div>
              <div class="vs-note">不同量纲单独成组、各有纵轴；柱形点击可按专业筛选下方明细，计划号可查看只读原单。</div>
            </template>
          </template>

          <!-- 生产执行 -->
          <template v-else-if="tab === 'exec'">
            <div v-if="!execViews.length" class="vs-empty">
              <div class="t">当前范围无生产执行记录（0 条）</div>
              <div>{{ emptyReason }}</div>
            </div>
            <template v-else>
              <div v-for="g in execViews" :key="g.unit" class="unit-block">
                <div class="unit-head">
                  <span class="u">单位：{{ g.unit }}（{{ g.unitLabel }}）</span>
                  <span class="vs-badge" :class="g.totals.tone">
                    <span class="sym">{{ g.totals.sym }}</span>完成率 {{ g.totals.rateText }}
                  </span>
                  <span>有效计划 {{ qtyText(g.totals.plan, g.unit) }}</span>
                  <span>已验收 {{ qtyText(g.totals.accepted, g.unit) }}</span>
                  <span>待验收 {{ qtyText(g.totals.pending, g.unit) }}（不计入已验收）</span>
                  <span v-if="g.totals.unplannedAccepted > 0">
                    另有 {{ g.totals.unplannedCount }} 笔无计划验收 {{ qtyText(g.totals.unplannedAccepted, g.unit) }}（不计入分母/分子）
                  </span>
                </div>
                <EChart :ref="el => setExecRef(g.unit, el)" :option="g.option" height="220px" />
                <div v-if="g.totals.reason" class="vs-note warn">
                  完成率显示「—」：{{ g.totals.reason }}，该组无可计入的有效计划量。
                </div>
              </div>
              <div class="vs-note">
                完成率 = 已确认验收量 ÷ 有效计划量；待验收量单列，不计入已验收；无有效计划量的记录显示「—」且不进入分母。
              </div>
            </template>
          </template>

          <!-- 物资器材 -->
          <template v-else-if="tab === 'material'">
            <div v-for="g in matViews" :key="g.unit" class="unit-block">
              <div class="unit-head">
                <span class="u">单位：{{ g.unit }}（{{ g.label }}）</span>
                <template v-if="g.connected">
                  <span>领出 {{ qtyText(g.totalOut, g.unit) }}</span>
                  <span>退回 {{ qtyText(g.totalReturn, g.unit) }}</span>
                  <span>净领用 {{ qtyText(g.net, g.unit) }}</span>
                </template>
                <span v-else class="vs-badge warn"><span class="sym">⊘</span>资料未接入</span>
              </div>
              <div v-if="!g.connected" class="vs-banner warn">
                <span class="ico">⊘</span>
                <span><b>资料未接入：</b>{{ g.note }}</span>
              </div>
              <div v-else-if="!g.rows.length" class="vs-empty">
                <div class="t">当前范围无物资记录（0 条）</div>
                <div>{{ emptyReason }}</div>
              </div>
              <template v-else>
                <EChart :ref="el => setMatRef(g.unit, el)" :option="g.option" height="200px" />
                <div class="vs-legend">
                  <span><i style="background: #006fff"></i>领出</span>
                  <span><i style="background: #e6a20b"></i>退回</span>
                  <span>净领用 = 领出 − 退回</span>
                </div>
              </template>
            </div>
            <div class="vs-note">不同单位分组，不跨单位累加；点击柱形可按品类筛选明细，凭证号可查看只读原单。</div>
          </template>

          <!-- 工作船舶 -->
          <template v-else-if="tab === 'vessel'">
            <div v-if="!shipRows.length" class="vs-empty">
              <div class="t">当前范围无船舶作业记录（0 条）</div>
              <div>{{ emptyReason }}</div>
            </div>
            <template v-else>
              <EChart ref="shipChart" :option="shipOption" height="300px" />
              <div class="vs-note">按船名汇总有效作业小时；点击横向条形打开班次 / 作业航段 / 任务明细。</div>
            </template>
          </template>

          <!-- 测绘 -->
          <template v-else>
            <div v-if="!surveyBatches.length" class="vs-empty">
              <div class="t">当前范围无测绘成果（0 条）</div>
              <div>{{ emptyReason }}</div>
            </div>
            <template v-else>
              <EChart ref="surveyChart" :option="surveyOption" height="250px" />
              <div class="vs-note">
                共 {{ surveyBatches.length }} 个批次 / {{ surveyResults.length }} 件成果；点击柱形按批次筛选明细，
                在明细表点「描边」查看成果覆盖范围。
              </div>
            </template>
          </template>
        </div>
      </div>
    </div>

    <!-- 右下：明细表 + 筛选标签 -->
    <div class="vs-panel table-panel">
      <div class="vs-panel-head">
        <span class="t">明细表</span>
        <span class="vs-badge info">{{ currentTableCount }} 条</span>
        <span class="chips">
          <span v-for="(c, i) in chips" :key="c.key + '|' + c.value" class="vs-chip">
            {{ c.label }}：{{ c.value }}<span class="x" title="移除筛选" @click="removeChip(i)">×</span>
          </span>
        </span>
        <span class="sp"></span>
        <span class="hint">{{ tableHint }}</span>
        <el-button v-if="chips.length" size="small" text @click="clearChips">清除筛选</el-button>
      </div>

      <div v-if="!currentTableCount" class="vs-empty">
        <div class="t">当前范围无记录（0 条）</div>
        <div>{{ emptyReason }}</div>
      </div>
      <template v-else>
        <!-- 尺度明细 -->
        <div v-if="tab === 'scale'" class="tbl-wrap">
          <table class="vs-table">
            <thead>
              <tr>
                <th style="width: 92px">测次日期</th>
                <th style="width: 150px">航段</th>
                <th style="width: 72px">指标</th>
                <th class="num" style="width: 92px">计划尺度</th>
                <th class="num" style="width: 100px">实测维护</th>
                <th class="num" style="width: 100px">可用预报</th>
                <th class="num" style="width: 100px">实测−计划</th>
                <th style="width: 92px">有效期至</th>
                <th style="width: 96px">成果版本</th>
                <th style="width: 150px">来源号</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="r in scaleTableRows" :key="r.id" :class="{ pick: r.date === chipValue('measure') }">
                <td>{{ r.date }}</td>
                <td>{{ segmentName(r.segId) }}</td>
                <td>{{ r.metricName }}</td>
                <td class="num">{{ qtyText(r.plan, r.unit) }}</td>
                <td class="num"><b>{{ qtyText(r.actual, r.unit) }}</b></td>
                <td class="num">
                  <span v-if="r.forecast != null">{{ qtyText(r.forecast, r.unit) }}</span>
                  <span v-else class="vs-badge mute"><span class="sym">–</span>未发布</span>
                </td>
                <td class="num" :class="diffClass(r)">{{ signedQty(r.diff, r.unit) }}</td>
                <td>{{ r.validTo }}</td>
                <td class="vs-mono">{{ r.version }}</td>
                <td><a class="src" @click="openScaleSource(r)">{{ r.surveyNo }}</a></td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- 生产计划明细 -->
        <div v-else-if="tab === 'plan'" class="tbl-wrap">
          <table class="vs-table">
            <thead>
              <tr>
                <th style="width: 86px">期间</th>
                <th style="width: 64px">专业</th>
                <th>作业项</th>
                <th class="num" style="width: 110px">计划量</th>
                <th style="width: 52px">单位</th>
                <th style="width: 160px">计划号（来源）</th>
                <th style="width: 96px">版本</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="r in planTableRows" :key="r.id" :class="{ pick: r.specialty === chipValue('specialty') }">
                <td>{{ r.period }}</td>
                <td>{{ r.specialty }}</td>
                <td>{{ r.item }}</td>
                <td class="num">{{ qtyText(r.qty, r.unit) }}</td>
                <td>{{ r.unit }}</td>
                <td><a class="src" @click="openPlanSource(r)">{{ r.planNo }}</a></td>
                <td class="vs-mono">{{ r.version }}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- 生产执行明细 -->
        <div v-else-if="tab === 'exec'" class="tbl-wrap">
          <table class="vs-table">
            <thead>
              <tr>
                <th style="width: 132px">计划明细号</th>
                <th style="width: 52px">专业</th>
                <th>作业项</th>
                <th class="num" style="width: 100px">计划量</th>
                <th class="num" style="width: 100px">已验收量</th>
                <th class="num" style="width: 100px">待验收量</th>
                <th style="width: 140px">完成率</th>
                <th style="width: 92px">工作日期</th>
                <th style="width: 132px">验收单</th>
                <th style="width: 150px">状态</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="r in execTableRows" :key="r.id" :class="{ pick: r.specialty === chipValue('specialty') }">
                <td><a class="src" @click="openExecSource(r, 'plan')">{{ r.planDetailNo }}</a></td>
                <td>{{ r.specialty }}</td>
                <td>{{ r.item }}</td>
                <td class="num">{{ qtyText(r.planQty, r.unit) }}</td>
                <td class="num">{{ qtyText(r.acceptedQty, r.unit) }}</td>
                <td class="num">{{ qtyText(r.pendingQty, r.unit) }}</td>
                <td>
                  <span class="rate" :class="completionOf(r).tone">{{ completionOf(r).text }}</span>
                  <div v-if="completionOf(r).reason" class="vs-note">（{{ completionOf(r).reason }}）</div>
                </td>
                <td>{{ r.workDay }}</td>
                <td><a class="src" @click="openExecSource(r, 'accept')">{{ r.acceptNo }}</a></td>
                <td>
                  <span v-if="!(r.planQty > 0)" class="vs-badge unknown"><span class="sym">?</span>无有效计划量</span>
                  <span v-else-if="r.pendingQty > 0" class="vs-badge warn">
                    <span class="sym">◐</span>待验收 {{ qtyText(r.pendingQty, r.unit) }}
                  </span>
                  <span v-else class="vs-badge ok"><span class="sym">●</span>已验收</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- 物资明细 -->
        <div v-else-if="tab === 'material'" class="tbl-wrap">
          <table class="vs-table">
            <thead>
              <tr>
                <th style="width: 100px">料号</th>
                <th>规格</th>
                <th class="num" style="width: 110px">净领用量</th>
                <th style="width: 150px">凭证号</th>
                <th style="width: 90px">品类</th>
                <th class="num" style="width: 90px">领出</th>
                <th class="num" style="width: 80px">退回</th>
                <th style="width: 92px">日期</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="r in matTableRows" :key="r.id" :class="{ pick: r.category === chipValue('category') }">
                <td class="vs-mono">{{ r.matNo }}</td>
                <td>{{ r.spec }}</td>
                <td class="num"><b>{{ qtyText(r.net, r.unit) }}</b></td>
                <td><a class="src" @click="openMaterialSource(r)">{{ r.voucherNo }}</a></td>
                <td>{{ r.category }}</td>
                <td class="num">{{ qtyText(r.outQty, r.unit) }}</td>
                <td class="num">{{ qtyText(r.returnQty, r.unit) }}</td>
                <td>{{ r.date }}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- 船舶明细 -->
        <div v-else-if="tab === 'vessel'" class="tbl-wrap">
          <table class="vs-table">
            <thead>
              <tr>
                <th style="width: 120px">船名</th>
                <th class="num" style="width: 110px">有效作业小时</th>
                <th class="num" style="width: 64px">班次</th>
                <th>作业航段</th>
                <th>任务</th>
                <th style="width: 96px">最近作业</th>
                <th style="width: 100px">状态</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="v in shipTableRows"
                :key="v.vessel"
                class="rowlink"
                :class="{ pick: v.vessel === chipValue('vessel') }"
                @click="openShip(v.vessel)"
              >
                <td><b>{{ v.vessel }}</b></td>
                <td class="num">{{ v.hours.toFixed(1) }} h</td>
                <td class="num">{{ v.shiftCount }}</td>
                <td>{{ v.segNames.join('、') }}</td>
                <td>{{ v.tasks.join('、') }}</td>
                <td>{{ fmtRel(v.lastAt) }}</td>
                <td>
                  <span class="vs-badge" :class="statusOf(v.status).tone">
                    <span class="sym">{{ statusOf(v.status).sym }}</span>{{ statusOf(v.status).text }}
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- 测绘明细 -->
        <div v-else class="tbl-wrap">
          <table class="vs-table">
            <thead>
              <tr>
                <th style="width: 140px">成果编号</th>
                <th style="width: 150px">时间</th>
                <th style="width: 84px">类型</th>
                <th>覆盖航段</th>
                <th style="width: 96px">版本</th>
                <th style="width: 130px">来源号</th>
                <th style="width: 84px">描边</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="r in surveyTableRows" :key="r.id" :class="{ pick: selectedSurveyId === r.id }">
                <td><b>{{ r.resultNo }}</b></td>
                <td>{{ r.timeText }}</td>
                <td>{{ r.type }}</td>
                <td>{{ r.segIds.map(id => segmentName(id)).join('、') }}</td>
                <td class="vs-mono">{{ r.version }}</td>
                <td><a class="src" @click="openSurveySource(r)">{{ r.resultNo }}</a></td>
                <td>
                  <el-button size="small" :type="selectedSurveyId === r.id ? 'primary' : ''" text @click="toggleSurvey(r)">
                    {{ selectedSurveyId === r.id ? '取消描边' : '描边' }}
                  </el-button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </template>

      <div class="table-note">
        <span v-if="tab === 'scale'">口径：实测−计划为负表示淤积 / 缩窄（红色），为正表示改善；可用预报仅作参考。</span>
        <span v-else-if="tab === 'plan'">口径：按期间分组、按量纲独立成图，m³ / km / 座 / 次不累加；计划号可点开只读原单。</span>
        <span v-else-if="tab === 'exec'">口径：完成率 = 已确认验收量 ÷ 有效计划量；待验收量单列，不计入已验收；无有效计划量显示「—」且不进入分母。</span>
        <span v-else-if="tab === 'material'">口径：净领用 = 领出 − 退回；不同单位分组，不跨单位累加。</span>
        <span v-else-if="tab === 'vessel'">口径：有效作业小时按班次汇总；超过 10 天无新班次标记「数据过期」。</span>
        <span v-else>口径：覆盖范围按成果测线法向偏移生成，仅供示意；版本与时间以来源系统为准。</span>
      </div>
    </div>

    <!-- 查看范围大地图 -->
    <el-dialog v-model="rangeOpen" title="查看范围 · 选区校核" width="1000px" top="5vh" append-to-body>
      <div class="range-map vs-map">
        <MapViewport
          ref="bigMap"
          :features="mapFeatures"
          :lines="mapLines"
          :polygons="mapPolygons"
          :mode="mapMode"
          :center="miniCenter"
          :zoom="12"
          :selected="mapSelectedId"
          :datum="DATUM"
          :ecdis="ECDIS_VERSION"
          @region="onRegionDrawn"
          @pick="onMapPick"
          @ready="onBigReady"
        />
      </div>
      <div class="range-meta">
        <div><em>区域</em>{{ region.name }}</div>
        <div><em>范围</em>{{ region.summary }}</div>
        <div><em>航段</em>{{ regionSegLabel }}</div>
        <div><em>基准</em>{{ DATUM }} · {{ ECDIS_VERSION }}</div>
      </div>
      <template #footer>
        <el-button size="small" @click="rangeOpen = false">关闭</el-button>
      </template>
    </el-dialog>

    <!-- 生产执行明细 -->
    <el-dialog v-model="execOpen" title="生产执行明细" width="640px" append-to-body>
      <template v-if="execDetail">
        <div class="vs-field-grid three">
          <div class="vs-field">
            <div class="label">计划明细号</div>
            <div class="val"><a class="src" @click="openExecSource(execDetail, 'plan')">{{ execDetail.planDetailNo }}</a></div>
          </div>
          <div class="vs-field">
            <div class="label">验收单</div>
            <div class="val"><a class="src" @click="openExecSource(execDetail, 'accept')">{{ execDetail.acceptNo }}</a></div>
          </div>
          <div class="vs-field">
            <div class="label">工作日期</div>
            <div class="val">{{ execDetail.workDay }}</div>
          </div>
          <div class="vs-field">
            <div class="label">专业 / 作业项</div>
            <div class="val">{{ execDetail.specialty }} · {{ execDetail.item }}</div>
          </div>
          <div class="vs-field">
            <div class="label">已确认量</div>
            <div class="val">{{ qtyText(execDetail.acceptedQty, execDetail.unit) }}</div>
          </div>
          <div class="vs-field">
            <div class="label">待验收量</div>
            <div class="val">{{ qtyText(execDetail.pendingQty, execDetail.unit) }}</div>
          </div>
        </div>
        <div class="vs-banner info">
          <span class="ico">◐</span>
          <span>
            完成率 <b>{{ completionOf(execDetail).text }}</b>：已确认验收
            {{ qtyText(execDetail.acceptedQty, execDetail.unit) }} ÷ 有效计划
            {{ qtyText(execDetail.planQty, execDetail.unit) }}；待验收
            {{ qtyText(execDetail.pendingQty, execDetail.unit) }} 单列、不计入已验收。
          </span>
        </div>
        <div v-if="completionOf(execDetail).reason" class="vs-banner warn">
          <span class="ico">!</span>
          <span>完成率显示「—」：{{ completionOf(execDetail).reason }}。</span>
        </div>
        <div class="vs-note">{{ execDetail.note }}</div>
      </template>
      <template #footer>
        <template v-if="execDetail">
          <el-button size="small" @click="openExecSource(execDetail, 'accept')">查看验收单</el-button>
          <el-button size="small" type="primary" @click="execOpen = false">关闭</el-button>
        </template>
      </template>
    </el-dialog>

    <!-- 船舶作业明细 -->
    <el-drawer v-model="shipOpen" direction="rtl" size="620px" :with-header="false" append-to-body>
      <div v-if="shipSel" class="drawer-body">
        <div class="drawer-head">
          <div>
            <div class="t">{{ shipSel.vessel }} · 作业明细</div>
            <div class="vs-mono">有效作业 {{ shipSel.hours.toFixed(1) }} h / {{ shipSel.shiftCount }} 班</div>
          </div>
          <el-button text size="small" @click="shipOpen = false">关闭</el-button>
        </div>
        <div class="vs-banner info">
          <span class="ico">{{ statusOf(shipSel.status).sym }}</span>
          <span>状态：{{ statusOf(shipSel.status).text }} · 最近作业 {{ fmtRel(shipSel.lastAt) }}</span>
        </div>
        <div class="tbl-wrap">
          <table class="vs-table">
            <thead>
              <tr>
                <th style="width: 56px">班次</th>
                <th style="width: 92px">日期</th>
                <th style="width: 108px">时段</th>
                <th>作业航段</th>
                <th>任务</th>
                <th class="num" style="width: 84px">有效小时</th>
                <th style="width: 140px">来源号</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="s in shipShifts" :key="s.id">
                <td>{{ s.shiftName }}</td>
                <td>{{ s.date }}</td>
                <td>{{ fmtTime(s.start) }}–{{ fmtTime(s.end) }}</td>
                <td>{{ segmentName(s.segId) }}</td>
                <td>{{ s.task }}</td>
                <td class="num">{{ s.hours.toFixed(1) }}</td>
                <td><a class="src" @click="openVesselShiftSource(s)">{{ s.recordNo }}</a></td>
              </tr>
            </tbody>
          </table>
        </div>
        <div class="vs-note">口径：有效作业小时按班次记录汇总；点来源号查看船舶作业原单。</div>
      </div>
    </el-drawer>

    <!-- 只读原单抽屉 -->
    <el-drawer v-model="sourceOpen" direction="rtl" size="480px" :with-header="false" append-to-body>
      <div v-if="sourceDoc" class="drawer-body">
        <div class="drawer-head">
          <div>
            <div class="t">{{ sourceDoc.title }}</div>
            <div class="vs-mono">{{ sourceDoc.no }}</div>
          </div>
          <el-button text size="small" @click="sourceOpen = false">关闭</el-button>
        </div>
        <div class="vs-banner info">
          <span class="ico">◉</span>
          <span>只读原单：内容与版本以来源系统为准，本页不回写。</span>
        </div>
        <table class="vs-table src-table">
          <tbody>
            <tr v-for="r in sourceDoc.rows" :key="r.k">
              <th style="width: 116px">{{ r.k }}</th>
              <td>{{ r.v }}</td>
            </tr>
          </tbody>
        </table>
        <div class="vs-source">
          <div class="h"><span class="id">来源与版本</span></div>
          <div>来源系统：{{ sourceDoc.sourceName }}</div>
          <div>来源版本：{{ sourceDoc.version }}</div>
          <div>形成时间：{{ sourceDoc.time }}</div>
          <div>坐标基准：{{ DATUM }}</div>
          <div class="vs-note">关闭抽屉后保留当前主题、筛选标签、图表与表格状态。</div>
        </div>
      </div>
    </el-drawer>

    <!-- 跨区待分摊入口 -->
    <el-dialog v-model="crossOpen" title="跨区待分摊记录" width="760px" append-to-body>
      <div class="vs-banner warn">
        <span class="ico">◐</span>
        <span>
          洋浦港 2 段航段未授权：以下记录仅与当前范围空间相交、无已确认分配量，<b>不整单计入当前区域</b>，
          也不重复计入其他区域；需在分配规则中确认份额后再落账。
        </span>
      </div>
      <table class="vs-table">
        <thead>
          <tr>
            <th style="width: 132px">记录号</th>
            <th style="width: 90px">主题</th>
            <th>对象</th>
            <th style="width: 140px">涉及航段</th>
            <th class="num" style="width: 84px">数量</th>
            <th style="width: 92px">入口</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="c in CROSS_REGION" :key="c.id">
            <td>{{ c.no }}</td>
            <td>{{ c.kind }}</td>
            <td>{{ c.title }}<div class="vs-note">{{ c.reason }}</div></td>
            <td>{{ segmentName(c.segId) }}</td>
            <td class="num">{{ c.qtyText }}</td>
            <td><a class="src" @click="openCrossSource(c)">查看原单</a></td>
          </tr>
        </tbody>
      </table>
      <div class="vs-note">未授权航段：{{ unauthListText }}。资料未接入：物资器材 · 油料（L），见物资主题占位说明。</div>
      <template #footer>
        <el-button size="small" @click="crossOpen = false">关闭</el-button>
      </template>
    </el-dialog>

    <!-- 导出口径 -->
    <el-dialog v-model="exportOpen" title="导出（演示）" width="760px" append-to-body>
      <div class="chart-tools">
        <el-radio-group v-model="exportScope" size="small">
          <el-radio-button value="all">六个主题</el-radio-button>
          <el-radio-button value="current">当前主题</el-radio-button>
        </el-radio-group>
        <span class="vs-note">导出内容随附口径字段，不含原始明细。</span>
      </div>
      <table class="vs-table">
        <tbody>
          <tr v-for="r in exportRowsList" :key="r.k">
            <th style="width: 130px">{{ r.k }}</th>
            <td>{{ r.v }}</td>
          </tr>
        </tbody>
      </table>
      <template #footer>
        <el-button size="small" @click="copyExport">复制口径</el-button>
        <el-button size="small" type="primary" @click="exportOpen = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { computed, nextTick, onMounted, reactive, ref, watch } from 'vue'
import { ElMessage } from 'element-plus'
import * as echarts from 'echarts'
import EChart from '../components/report/EChart.vue'
import MapViewport from '../components/visual/MapViewport.vue'
import {
  SAMPLE_TAG, DATUM, ECDIS_VERSION, segmentOptions, segmentName,
  fmtDateTime, fmtTime, fmtRel, statusOf, sourceOf, unauthorizedSegments
} from '../mock/visual-common'
import {
  THEMES, SCALE_METRICS, CROSS_REGION, defaultQuery, resolveRegion,
  scaleRows, planGroups, completionOf, execGroups, materialGroups,
  vesselSummary, shiftsOfVessel, surveysOf, surveyPolygon,
  regionLines, regionBounds, vesselFeatures, surveyFeatures,
  qtyText, signedQty, themeMeta, exportRows, periodText
} from '../mock/visual-maintenance'

// ---------------------------------------------------------------- 查询状态
const tab = ref('scale')
const initQuery = defaultQuery()
const draft = reactive(initQuery)
const applied = ref(defaultQuery())
const queriedAt = ref(fmtDateTime(Date.now()))
const segOptions = segmentOptions()
const dirty = computed(function () {
  return querySig(draft) !== querySig(applied.value)
})
function querySig(q) {
  return [q.mode, q.segId, (q.period || []).join('~'), q.cutoff, JSON.stringify(q.polygon || [])].join('|')
}

const region = computed(function () { return resolveRegion(applied.value) })
const segIds = computed(function () { return region.value.segIds })
const currentSegId = computed(function () {
  return applied.value.mode === 'segment' ? applied.value.segId : (segIds.value[0] || '')
})
const periodLabel = computed(function () { return periodText(applied.value.period) })
const curTheme = computed(function () { return themeMeta(tab.value) })
const allUnauthorized = computed(function () {
  return segIds.value.length > 0 && region.value.unauthorized === segIds.value.length
})
const regionSegLabel = computed(function () {
  if (!region.value.segs.length) return '—'
  return region.value.segs.map(function (s) { return s.code + ' ' + s.name }).join('、')
})
const unauthListText = computed(function () {
  return unauthorizedSegments().map(function (s) { return s.name + '（' + s.code + '）' }).join('、')
})
const crossSegText = computed(function () {
  const names = []
  CROSS_REGION.forEach(function (c) {
    const n = segmentName(c.segId)
    if (names.indexOf(n) < 0) names.push(n)
  })
  return names.join('、')
})

function doQuery() {
  if (draft.mode === 'polygon' && (!draft.polygon || draft.polygon.length < 3)) {
    ElMessage.warning('请先在地图上绘制至少 3 个顶点的多边形范围')
    return
  }
  if (!draft.period || !draft.period[0] || !draft.period[1]) {
    ElMessage.warning('请选择统计期间')
    return
  }
  applied.value = {
    mode: draft.mode,
    segId: draft.segId,
    polygon: (draft.polygon || []).slice(),
    period: draft.period.slice(),
    cutoff: draft.cutoff
  }
  queriedAt.value = fmtDateTime(Date.now())
  scaleSeg.value = ''
  chips.value = []
  selectedSurveyId.value = ''
  drawing.value = false
  ElMessage.success('已按当前条件同时刷新六个主题（快照 ' + applied.value.cutoff + '）')
  nextTick(function () { fitMini(); fitBig() })
}

function resetDraft() {
  const q = defaultQuery()
  draft.mode = q.mode
  draft.segId = q.segId
  draft.polygon = q.polygon
  draft.period = q.period
  draft.cutoff = q.cutoff
  drawing.value = false
  if (miniMap.value) miniMap.value.clearDraw()
  if (bigMap.value) bigMap.value.clearDraw()
  ElMessage.info('已重置查询条件，点「查询」生效')
}

// ---------------------------------------------------------------- 筛选标签
const chips = ref([])
function chipValue(key) {
  const hit = chips.value.filter(function (c) { return c.key === key })[0]
  return hit ? hit.value : ''
}
function addChip(key, label, value) {
  if (value === null || value === undefined || value === '') return
  const rest = chips.value.filter(function (c) { return c.key !== key })
  if (rest.some(function (c) { return c.value === value })) return
  chips.value = rest.concat([{ key: key, label: label, value: value }])
}
function removeChip(i) {
  chips.value = chips.value.filter(function (c, idx) { return idx !== i })
}
function clearChips() { chips.value = [] }

// ---------------------------------------------------------------- 地图
const miniMap = ref(null)
const bigMap = ref(null)
const miniReady = ref(false)
const bigReady = ref(false)
const drawing = ref(false)
const selectedSurveyId = ref('')

function bboxOf(points) {
  let minLng = Infinity, minLat = Infinity, maxLng = -Infinity, maxLat = -Infinity
  ;(points || []).forEach(function (p) {
    if (!p || p.length < 2) return
    const lng = Number(p[0]), lat = Number(p[1])
    if (!isFinite(lng) || !isFinite(lat)) return
    minLng = Math.min(minLng, lng); maxLng = Math.max(maxLng, lng)
    minLat = Math.min(minLat, lat); maxLat = Math.max(maxLat, lat)
  })
  if (!isFinite(minLng) || !isFinite(minLat) || !isFinite(maxLng) || !isFinite(maxLat)) return null
  const pad = 0.006
  return [[minLat - pad, minLng - pad], [maxLat + pad, maxLng + pad]]
}
// 视口范围：优先草稿多边形，其次已查询多边形，最后按航段 bbox；
// 否则「多边形与航段无空间相交」时小地图会退回默认航段，误导选区。
const viewBounds = computed(function () {
  if (draft.mode === 'polygon' && (draft.polygon || []).length >= 3) {
    const b = bboxOf(draft.polygon)
    if (b) return b
  }
  if (applied.value.mode === 'polygon' && (applied.value.polygon || []).length >= 3) {
    const b = bboxOf(applied.value.polygon)
    if (b) return b
  }
  return regionBounds(segIds.value)
})
const miniCenter = computed(function () {
  const b = viewBounds.value
  return [(b[0][0] + b[1][0]) / 2, (b[0][1] + b[1][1]) / 2]
})
const mapMode = computed(function () { return drawing.value ? 'polygon' : 'select' })
const mapLines = computed(function () { return regionLines(segIds.value, currentSegId.value) })
const mapFeatures = computed(function () {
  if (tab.value === 'vessel') return vesselFeatures(shipRows.value)
  if (tab.value === 'survey') return surveyFeatures(surveyResults.value)
  return []
})
const mapSelectedId = computed(function () {
  return tab.value === 'survey' && selectedSurvey.value ? 'SF-' + selectedSurvey.value.id : ''
})
const mapPolygons = computed(function () {
  const list = []
  if (draft.mode === 'polygon' && (draft.polygon || []).length >= 3) {
    list.push({
      id: 'DRAFT-RANGE', name: '草稿范围（未查询）', path: draft.polygon,
      color: '#006fff', weight: 2, dash: '6 4', fillOpacity: 0.08, label: '草稿范围 · 未查询'
    })
  }
  if (applied.value.mode === 'polygon' && (applied.value.polygon || []).length >= 3) {
    list.push({
      id: 'APPLIED-RANGE', name: '当前查询范围', path: applied.value.polygon,
      color: '#006fff', weight: 1, dash: null, fillOpacity: 0.06, label: '当前查询范围'
    })
  }
  if (tab.value === 'survey' && selectedSurvey.value) {
    const pg = surveyPolygon(selectedSurvey.value)
    if (pg) list.push(pg)
  }
  return list
})

function fitMini() {
  if (!miniMap.value) return
  const b = viewBounds.value
  if (b) miniMap.value.fitBounds(b)
}
function fitBig() {
  if (!bigMap.value) return
  const b = viewBounds.value
  if (b) bigMap.value.fitBounds(b)
}
function onMiniReady() { miniReady.value = true; nextTick(fitMini) }
function onBigReady() { bigReady.value = true; nextTick(fitBig) }

function startDraw() {
  draft.mode = 'polygon'
  drawing.value = true
  ElMessage.info('在地图上依次点击顶点，双击闭合；绘制完成后点「查询」生效')
}
function cancelDraw() {
  drawing.value = false
  if (miniMap.value) miniMap.value.clearDraw()
  if (bigMap.value) bigMap.value.clearDraw()
}
function onRegionDrawn(r) {
  if (!r || !r.points || r.points.length < 3) return
  draft.mode = 'polygon'
  draft.polygon = r.points.slice()
  drawing.value = false
  ElMessage.success('已绘制 ' + r.points.length + ' 个顶点的范围，点「查询」刷新六个主题')
  nextTick(function () { fitMini() })
  if (rangeOpen.value) nextTick(function () { fitBig() })
}
function onMapPick(f) {
  if (!f) return
  if (f.kind === 'vessel') { openShip(f.name); return }
  if (f.kind === 'survey') {
    const hit = surveyResults.value.filter(function (r) { return 'SF-' + r.id === f.id })[0]
    if (hit) {
      selectedSurveyId.value = hit.id
      ElMessage.success('已选成果 ' + hit.resultNo + '，小地图已描边')
    }
    return
  }
  if (f.id && String(f.id).indexOf('SG-') === 0) {
    draft.mode = 'segment'
    draft.segId = f.id
    ElMessage.info('已选择航段「' + segmentName(f.id) + '」，点「查询」生效')
  }
}
watch(function () { return draft.mode }, function (m) {
  if (m === 'polygon') {
    if (!draft.polygon || draft.polygon.length < 3) startDraw()
  } else {
    drawing.value = false
    if (miniMap.value) miniMap.value.clearDraw()
    if (bigMap.value) bigMap.value.clearDraw()
  }
})

// ---------------------------------------------------------------- 尺度
const scaleMetric = ref('depth')
const scaleSeg = ref('')
const metricDef = computed(function () {
  return SCALE_METRICS.filter(function (m) { return m.key === scaleMetric.value })[0] || SCALE_METRICS[0]
})
const scaleFocusSeg = computed(function () {
  const list = segIds.value
  if (!list.length) return ''
  return list.indexOf(scaleSeg.value) >= 0 ? scaleSeg.value : list[0]
})
const scaleSegOptions = computed(function () {
  return region.value.segs.map(function (s) { return { id: s.id, name: s.name + '（' + s.code + '）' } })
})
const scaleAllRows = computed(function () {
  return scaleRows(segIds.value, scaleMetric.value, applied.value.period, applied.value.cutoff)
})
const scaleFocusRows = computed(function () {
  if (!scaleFocusSeg.value) return []
  return scaleRows([scaleFocusSeg.value], scaleMetric.value, applied.value.period, applied.value.cutoff)
})
const scaleTableRows = computed(function () {
  const d = chipValue('measure')
  return scaleAllRows.value.filter(function (r) { return !d || r.date === d })
})
const latestScale = computed(function () {
  const rows = scaleFocusRows.value
  return rows.length ? rows[rows.length - 1] : null
})
function diffClass(r) { return r.diff < 0 ? 'diff-up' : 'diff-down' }

const scaleOption = computed(function () {
  const rows = scaleFocusRows.value
  const def = metricDef.value
  return {
    animationDuration: 260,
    grid: { left: 56, right: 20, top: 44, bottom: 32 },
    legend: {
      top: 0, right: 0, itemWidth: 14, itemHeight: 8, textStyle: { fontSize: 11 },
      data: ['计划尺度', '实测维护尺度', '可用预报']
    },
    tooltip: {
      trigger: 'axis',
      formatter: function (ps) {
        const r = rows[ps[0].dataIndex]
        if (!r) return ''
        let s = '<b>' + r.date + ' · ' + segmentName(r.segId) + '</b><br/>'
        s += '计划尺度：' + qtyText(r.plan, r.unit) + '（' + r.planVersion + '）<br/>'
        s += '实测维护：' + qtyText(r.actual, r.unit) + '（' + r.version + '）<br/>'
        s += '可用预报：' + (r.forecast == null ? '未发布（暂无观测）' : qtyText(r.forecast, r.unit) + '（' + r.forecastVersion + '）') + '<br/>'
        s += '基准：' + DATUM + ' · 有效期至 ' + r.validTo
        return s
      }
    },
    xAxis: {
      type: 'category', data: rows.map(function (r) { return r.date }),
      axisLabel: { fontSize: 10, formatter: function (v) { return String(v).slice(5) } },
      axisTick: { alignWithLabel: true }
    },
    yAxis: {
      type: 'value', scale: true,
      name: def.name + '（' + def.unit + '）',
      nameTextStyle: { fontSize: 11 },
      axisLabel: { fontSize: 11 }
    },
    series: [
      {
        name: '计划尺度', type: 'line', data: rows.map(function (r) { return r.plan }),
        symbol: 'none', lineStyle: { width: 2, color: '#9fc4ff' }, itemStyle: { color: '#9fc4ff' }
      },
      {
        name: '实测维护尺度', type: 'line', data: rows.map(function (r) { return r.actual }),
        symbolSize: 5, lineStyle: { width: 2.5, color: '#006fff' }, itemStyle: { color: '#006fff' }
      },
      {
        name: '可用预报', type: 'line', data: rows.map(function (r) { return r.forecast }),
        symbol: 'emptyCircle', symbolSize: 5, connectNulls: false,
        lineStyle: { width: 2, type: 'dashed', color: '#e6a20b' }, itemStyle: { color: '#e6a20b' }
      }
    ]
  }
})

// ---------------------------------------------------------------- 生产计划
const planGroupRows = computed(function () {
  return planGroups(segIds.value, applied.value.period, applied.value.cutoff)
})
const planAllRows = computed(function () {
  return planGroupRows.value.reduce(function (a, g) { return a.concat(g.rows) }, [])
})
const planTableRows = computed(function () {
  const sp = chipValue('specialty')
  return planAllRows.value.filter(function (r) { return !sp || r.specialty === sp })
})
const planViews = computed(function () {
  return planGroupRows.value.map(function (g) {
    return Object.assign({}, g, { option: buildPlanOption(g) })
  })
})
function buildPlanOption(g) {
  return {
    animationDuration: 220,
    grid: { left: 48, right: 18, top: 38, bottom: 28 },
    legend: { top: 0, right: 0, itemWidth: 12, itemHeight: 8, textStyle: { fontSize: 11 } },
    tooltip: {
      trigger: 'axis', axisPointer: { type: 'shadow' },
      formatter: function (ps) {
        let s = '<b>' + ps[0].axisValue + '</b><br/>'
        ps.forEach(function (p) {
          const nos = g.rows.filter(function (r) {
            return r.period === ps[0].axisValue && r.item === p.seriesName
          }).map(function (r) { return r.planNo })
          s += p.marker + p.seriesName + '：' + qtyText(p.value, g.unit) +
            (nos.length ? '（来源计划号 ' + nos.join('、') + '）' : '') + '<br/>'
        })
        return s + '<span style="color:#8a99ad">仅同单位并列，不与其他量纲累加</span>'
      }
    },
    xAxis: { type: 'category', data: g.months, axisLabel: { fontSize: 11 } },
    yAxis: {
      type: 'value', name: g.unit, nameTextStyle: { fontSize: 11 },
      axisLabel: { fontSize: 11 }, minInterval: g.unit === '座' || g.unit === '次' ? 1 : 0
    },
    series: g.items.map(function (it, i) {
      return {
        name: it.name, type: 'bar', barMaxWidth: 22, data: it.data,
        itemStyle: { color: ['#006fff', '#019c6c', '#e6a20b', '#9b59b6'][i % 4], borderRadius: [2, 2, 0, 0] }
      }
    })
  }
}

// ---------------------------------------------------------------- 生产执行
const execGroupRows = computed(function () {
  return execGroups(segIds.value, applied.value.period, applied.value.cutoff)
})
const execAllRows = computed(function () {
  return execGroupRows.value.reduce(function (a, g) { return a.concat(g.rows) }, [])
})
const execTableRows = computed(function () {
  const sp = chipValue('specialty')
  return execAllRows.value.filter(function (r) { return !sp || r.specialty === sp })
})
const execViews = computed(function () {
  return execGroupRows.value.map(function (g) {
    return Object.assign({}, g, { option: buildExecOption(g) })
  })
})
const execOpen = ref(false)
const execDetail = ref(null)
function openExec(row) {
  if (!row) return
  execDetail.value = row
  execOpen.value = true
}
function buildExecOption(g) {
  return {
    animationDuration: 220,
    grid: { left: 52, right: 18, top: 38, bottom: 28 },
    legend: { top: 0, right: 0, itemWidth: 12, itemHeight: 8, textStyle: { fontSize: 11 } },
    tooltip: {
      trigger: 'axis', axisPointer: { type: 'shadow' },
      formatter: function (ps) {
        const it = g.items.filter(function (x) { return x.name === ps[0].axisValue })[0]
        let s = '<b>' + ps[0].axisValue + '</b><br/>'
        ps.forEach(function (p) { s += p.marker + p.seriesName + '：' + qtyText(p.value, g.unit) + '<br/>' })
        if (it) {
          const c = completionOf({
            planQty: it.plan, acceptedQty: it.accepted,
            noPlanReason: (it.rows[0] && it.rows[0].noPlanReason) || ''
          })
          s += '完成率：' + c.text + (c.reason ? '（' + c.reason + '）' : '') + '<br/>'
          if (it.pending > 0) s += '待验收：' + qtyText(it.pending, g.unit) + '（不计入已验收）'
        }
        return s
      }
    },
    xAxis: {
      type: 'category', data: g.items.map(function (it) { return it.name }),
      axisLabel: { fontSize: 10, interval: 0, rotate: g.items.length > 3 ? 16 : 0 }
    },
    yAxis: { type: 'value', name: g.unit, nameTextStyle: { fontSize: 11 }, axisLabel: { fontSize: 11 } },
    series: [
      {
        name: '计划量', type: 'bar', barMaxWidth: 20,
        data: g.items.map(function (it) { return it.plan }),
        itemStyle: { color: '#9fc4ff', borderRadius: [2, 2, 0, 0] }
      },
      {
        name: '已验收量', type: 'bar', barMaxWidth: 20,
        data: g.items.map(function (it) { return it.accepted }),
        itemStyle: { color: '#006fff', borderRadius: [2, 2, 0, 0] }
      }
    ]
  }
}

// ---------------------------------------------------------------- 物资器材
const matGroups = computed(function () {
  return materialGroups(segIds.value, applied.value.period, applied.value.cutoff)
})
const matAllRows = computed(function () {
  return matGroups.value.filter(function (g) { return g.connected }).reduce(function (a, g) { return a.concat(g.rows) }, [])
})
const matTableRows = computed(function () {
  const cat = chipValue('category')
  return matAllRows.value.filter(function (r) { return !cat || r.category === cat })
})
const matViews = computed(function () {
  return matGroups.value.map(function (g) {
    return Object.assign({}, g, { option: g.connected && g.rows.length ? buildMatOption(g) : null })
  })
})
function buildMatOption(g) {
  return {
    animationDuration: 220,
    grid: { left: 52, right: 18, top: 36, bottom: 28 },
    legend: { top: 0, right: 0, itemWidth: 12, itemHeight: 8, textStyle: { fontSize: 11 } },
    tooltip: {
      trigger: 'axis', axisPointer: { type: 'shadow' },
      formatter: function (ps) {
        const idx = ps[0].dataIndex
        const net = g.out[idx] - g.ret[idx]
        let s = '<b>' + ps[0].axisValue + '</b><br/>'
        ps.forEach(function (p) { s += p.marker + p.seriesName + '：' + qtyText(p.value, g.unit) + '<br/>' })
        return s + '净领用：' + qtyText(net, g.unit)
      }
    },
    xAxis: {
      type: 'category', data: g.categories,
      axisLabel: { fontSize: 10, interval: 0, rotate: g.categories.length > 4 ? 18 : 0 }
    },
    yAxis: { type: 'value', name: g.unit, nameTextStyle: { fontSize: 11 }, axisLabel: { fontSize: 11 } },
    series: [
      { name: '领出', type: 'bar', barMaxWidth: 20, data: g.out, itemStyle: { color: '#006fff', borderRadius: [2, 2, 0, 0] } },
      { name: '退回', type: 'bar', barMaxWidth: 20, data: g.ret, itemStyle: { color: '#e6a20b', borderRadius: [2, 2, 0, 0] } }
    ]
  }
}

// ---------------------------------------------------------------- 工作船舶
const shipRows = computed(function () {
  return vesselSummary(segIds.value, applied.value.period, applied.value.cutoff)
})
const shipTableRows = computed(function () {
  const v = chipValue('vessel')
  return shipRows.value.filter(function (x) { return !v || x.vessel === v })
})
const shipOption = computed(function () {
  const rows = shipRows.value
  return {
    animationDuration: 220,
    grid: { left: 92, right: 58, top: 14, bottom: 26 },
    tooltip: {
      trigger: 'axis', axisPointer: { type: 'shadow' },
      formatter: function (ps) {
        const r = rows[ps[0].dataIndex]
        if (!r) return ''
        const st = statusOf(r.status)
        return '<b>' + r.vessel + '</b><br/>有效作业小时：' + r.hours.toFixed(1) + ' h<br/>班次：' + r.shiftCount +
          ' 班<br/>作业航段：' + r.segNames.join('、') + '<br/>任务：' + r.tasks.join('、') +
          '<br/>最近作业：' + fmtRel(r.lastAt) + '<br/>状态：' + st.text
      }
    },
    xAxis: {
      type: 'value', name: '有效作业小时（h）', nameLocation: 'end',
      nameTextStyle: { fontSize: 10 }, axisLabel: { fontSize: 11 }
    },
    yAxis: {
      type: 'category', inverse: true,
      data: rows.map(function (r) { return r.vessel }),
      axisLabel: { fontSize: 11 }
    },
    series: [{
      name: '有效作业小时', type: 'bar', barMaxWidth: 16,
      data: rows.map(function (r) { return Number(r.hours.toFixed(1)) }),
      itemStyle: { color: '#019c6c', borderRadius: [0, 3, 3, 0] },
      label: { show: true, position: 'right', fontSize: 10, formatter: '{c} h' }
    }]
  }
})
const shipOpen = ref(false)
const shipSel = ref(null)
const shipShifts = computed(function () {
  if (!shipSel.value) return []
  return shiftsOfVessel(shipSel.value.vessel, segIds.value, applied.value.period, applied.value.cutoff)
})
function openShip(vessel) {
  const hit = shipRows.value.filter(function (v) { return v.vessel === vessel })[0]
  if (!hit) {
    ElMessage.warning('当前范围内未找到该船的作业记录')
    return
  }
  shipSel.value = hit
  addChip('vessel', '船名', vessel)
  shipOpen.value = true
}

// ---------------------------------------------------------------- 测绘
const surveyData = computed(function () {
  return surveysOf(segIds.value, applied.value.period, applied.value.cutoff)
})
const surveyBatches = computed(function () { return surveyData.value.batches })
const surveyResults = computed(function () { return surveyData.value.results })
const surveyTableRows = computed(function () {
  const b = chipValue('batch')
  return surveyResults.value.filter(function (r) { return !b || r.batchNo === b })
})
const selectedSurvey = computed(function () {
  return surveyResults.value.filter(function (r) { return r.id === selectedSurveyId.value })[0] || null
})
const surveyOption = computed(function () {
  const bs = surveyBatches.value
  return {
    animationDuration: 220,
    grid: { left: 52, right: 20, top: 30, bottom: 40 },
    tooltip: {
      trigger: 'axis', axisPointer: { type: 'shadow' },
      formatter: function (ps) {
        const b = bs[ps[0].dataIndex]
        if (!b) return ''
        return '<b>' + b.batchNo + ' ' + b.name + '</b><br/>成果数：' + b.count + ' 件<br/>类型：' + b.type +
          '<br/>精度标准：' + b.standard + '<br/>版本：' + b.version + '<br/>时间：' + b.date
      }
    },
    xAxis: {
      type: 'category', data: bs.map(function (b) { return b.batchNo }),
      axisLabel: { fontSize: 10, interval: 0, formatter: function (v) { return String(v).replace('SV-', '') } }
    },
    yAxis: { type: 'value', name: '成果数（件）', minInterval: 1, nameTextStyle: { fontSize: 11 }, axisLabel: { fontSize: 11 } },
    series: [{
      name: '成果数', type: 'bar', barMaxWidth: 34,
      data: bs.map(function (b) { return b.count }),
      itemStyle: { color: '#4b89ff', borderRadius: [3, 3, 0, 0] },
      label: { show: true, position: 'top', fontSize: 10 }
    }]
  }
})
function toggleSurvey(r) {
  selectedSurveyId.value = selectedSurveyId.value === r.id ? '' : r.id
}

// ---------------------------------------------------------------- 表格计数与空态
const tableHint = computed(function () {
  if (tab.value === 'scale') return '点击曲线数据点可按测次筛选；来源号可查看原单'
  if (tab.value === 'plan') return '点击柱形可按专业筛选；计划号可查看原单'
  if (tab.value === 'exec') return '点击柱形可按专业筛选；点柱可打开明细'
  if (tab.value === 'material') return '点击柱形可按品类筛选；凭证号可查看原单'
  if (tab.value === 'vessel') return '点击表格行或地图船舶查看班次明细'
  return '点「描边」在小地图显示覆盖范围；成果号可查看原单'
})
const currentTableCount = computed(function () {
  if (tab.value === 'scale') return scaleTableRows.value.length
  if (tab.value === 'plan') return planTableRows.value.length
  if (tab.value === 'exec') return execTableRows.value.length
  if (tab.value === 'material') return matTableRows.value.length
  if (tab.value === 'vessel') return shipTableRows.value.length
  return surveyTableRows.value.length
})
const emptyReason = computed(function () {
  if (!segIds.value.length) return '尚未形成有效范围：请切换到航段，或在地图上绘制至少 3 个顶点的多边形后重新查询。'
  if (allUnauthorized.value) return '当前范围仅含未授权航段：来源系统未授权，业务记录不纳入统计；跨区待分摊记录见上方入口。'
  if (chips.value.length) return '当前筛选标签下没有记录（0 条），可移除标签恢复全量明细。'
  return '当前区域与统计期间内没有记录（0 条）；可调整统计期间、截止时点或切换航段后重新查询。'
})
function themeCount(key) {
  if (key === 'scale') return scaleAllRows.value.length
  if (key === 'plan') return planAllRows.value.length
  if (key === 'exec') return execAllRows.value.length
  if (key === 'material') return matAllRows.value.length
  if (key === 'vessel') return shipRows.value.length
  return surveyResults.value.length
}

// ---------------------------------------------------------------- 图表点击绑定
const scaleChart = ref(null)
const shipChart = ref(null)
const surveyChart = ref(null)
const planRefs = {}
const execRefs = {}
const matRefs = {}
function setPlanRef(unit, el) { if (el) planRefs[unit] = el; else delete planRefs[unit] }
function setExecRef(unit, el) { if (el) execRefs[unit] = el; else delete execRefs[unit] }
function setMatRef(unit, el) { if (el) matRefs[unit] = el; else delete matRefs[unit] }

function instOf(comp) {
  if (!comp || !comp.$el) return null
  try { return echarts.getInstanceByDom(comp.$el) } catch (e) { return null }
}

function bindCharts() {
  bindScaleClick()
  bindPlanClicks()
  bindExecClicks()
  bindMatClicks()
  bindShipClick()
  bindSurveyClick()
}

function bindScaleClick() {
  const inst = instOf(scaleChart.value)
  if (!inst || inst.__bindScale) return
  inst.__bindScale = true
  inst.on('click', function (p) {
    if (p.componentType !== 'series') return
    addChip('measure', '测次', p.name)
  })
}
function bindPlanClicks() {
  Object.keys(planRefs).forEach(function (unit) {
    const inst = instOf(planRefs[unit])
    if (!inst || inst.__bindPlan) return
    inst.__bindPlan = true
    inst.on('click', function (p) {
      if (p.componentType !== 'series') return
      const g = planViews.value.filter(function (x) { return x.unit === unit })[0]
      if (!g) return
      const it = g.items.filter(function (x) { return x.name === p.seriesName })[0]
      if (it) addChip('specialty', '专业', it.specialty)
    })
  })
}
function bindExecClicks() {
  Object.keys(execRefs).forEach(function (unit) {
    const inst = instOf(execRefs[unit])
    if (!inst || inst.__bindExec) return
    inst.__bindExec = true
    inst.on('click', function (p) {
      if (p.componentType !== 'series') return
      const g = execViews.value.filter(function (x) { return x.unit === unit })[0]
      if (!g) return
      const it = g.items.filter(function (x) { return x.name === p.name })[0]
      if (!it) return
      addChip('specialty', '专业', it.specialty)
      openExec(it.rows[0])
    })
  })
}
function bindMatClicks() {
  Object.keys(matRefs).forEach(function (unit) {
    const inst = instOf(matRefs[unit])
    if (!inst || inst.__bindMat) return
    inst.__bindMat = true
    inst.on('click', function (p) {
      if (p.componentType !== 'series') return
      addChip('category', '品类', p.name)
    })
  })
}
function bindShipClick() {
  const inst = instOf(shipChart.value)
  if (!inst || inst.__bindShip) return
  inst.__bindShip = true
  const zr = inst.getZr()
  // 已知坑：横向条形 chart.on('click') 不触发，改用 zr + convertFromPixel
  zr.on('click', function (e) {
    const pt = [e.offsetX, e.offsetY]
    if (!inst.containPixel({ gridIndex: 0 }, pt)) return
    const rows = shipRows.value
    const conv = inst.convertFromPixel({ gridIndex: 0 }, pt)
    if (!conv) return
    const idx = Math.round(conv[1])
    if (!rows[idx]) return
    const val = Number(rows[idx].hours)
    if (conv[0] < 0 || conv[0] > val + 0.6) return
    openShip(rows[idx].vessel)
  })
}
function bindSurveyClick() {
  const inst = instOf(surveyChart.value)
  if (!inst || inst.__bindSurvey) return
  inst.__bindSurvey = true
  inst.on('click', function (p) {
    if (p.componentType !== 'series') return
    addChip('batch', '批次', p.name)
  })
}

watch([tab, applied, chips, scaleMetric, scaleSeg], function () {
  nextTick(bindCharts)
}, { deep: true })

onMounted(function () {
  nextTick(function () {
    bindCharts()
    fitMini()
    fitBig()
  })
  setTimeout(bindCharts, 240)
})

// ---------------------------------------------------------------- 来源原单
const sourceOpen = ref(false)
const sourceDoc = ref(null)
function openSource(doc) {
  sourceDoc.value = doc
  sourceOpen.value = true
}
function openScaleSource(r) {
  openSource({
    title: '尺度探测成果原单', no: r.surveyNo, sourceKey: 'survey', version: r.version, time: fmtDateTime(r.at),
    sourceName: sourceOf('survey').name,
    rows: [
      { k: '测次 / 来源号', v: r.surveyNo },
      { k: '航段', v: segmentName(r.segId) },
      { k: '指标', v: r.metricName + '（' + r.unit + '）' },
      { k: '计划尺度', v: qtyText(r.plan, r.unit) + ' · ' + r.planVersion },
      { k: '实测维护尺度', v: qtyText(r.actual, r.unit) },
      { k: '实测−计划', v: signedQty(r.diff, r.unit) },
      { k: '可用预报', v: r.forecast == null ? '未发布（暂无观测）' : qtyText(r.forecast, r.unit) + ' · ' + r.forecastVersion },
      { k: '成果版本', v: r.version },
      { k: '有效期', v: '至 ' + r.validTo },
      { k: '坐标基准', v: DATUM }
    ]
  })
}
function openPlanSource(r) {
  openSource({
    title: '养护计划原单', no: r.planNo, sourceKey: 'plan', version: r.version, time: r.date,
    sourceName: sourceOf('plan').name,
    rows: [
      { k: '计划号', v: r.planNo },
      { k: '航段', v: segmentName(r.segId) },
      { k: '专业', v: r.specialty },
      { k: '作业项', v: r.item },
      { k: '计划量', v: qtyText(r.qty, r.unit) },
      { k: '期间', v: r.period },
      { k: '版本', v: r.version },
      { k: '坐标基准', v: DATUM }
    ]
  })
}
function openExecSource(r, kind) {
  if (!r) return
  if (kind === 'plan') {
    openSource({
      title: '计划明细原单', no: r.planDetailNo, sourceKey: 'plan', version: r.version, time: r.workDay,
      sourceName: sourceOf('plan').name,
      rows: [
        { k: '计划明细号', v: r.planDetailNo },
        { k: '来源计划号', v: r.planNo },
        { k: '航段', v: segmentName(r.segId) },
        { k: '专业 / 作业项', v: r.specialty + ' · ' + r.item },
        { k: '计划量', v: qtyText(r.planQty, r.unit) },
        { k: '工作日期', v: r.workDay },
        { k: '版本', v: r.version }
      ]
    })
    return
  }
  openSource({
    title: '验收单', no: r.acceptNo, sourceKey: 'exec', version: r.version, time: fmtDateTime(r.confirmedAt),
    sourceName: sourceOf('exec').name,
    rows: [
      { k: '验收单号', v: r.acceptNo },
      { k: '计划明细号', v: r.planDetailNo },
      { k: '航段', v: segmentName(r.segId) },
      { k: '专业 / 作业项', v: r.specialty + ' · ' + r.item },
      { k: '有效计划量', v: qtyText(r.planQty, r.unit) },
      { k: '已确认验收量', v: qtyText(r.acceptedQty, r.unit) },
      { k: '待验收量', v: qtyText(r.pendingQty, r.unit) + '（不计入已验收）' },
      { k: '完成率', v: completionOf(r).text },
      { k: '工作日期', v: r.workDay },
      { k: '版本', v: r.version }
    ]
  })
}
function openMaterialSource(r) {
  openSource({
    title: '物资领用凭证', no: r.voucherNo, sourceKey: 'material', version: r.version, time: r.date,
    sourceName: sourceOf('material').name,
    rows: [
      { k: '凭证号', v: r.voucherNo },
      { k: '料号', v: r.matNo },
      { k: '品类', v: r.category },
      { k: '规格', v: r.spec },
      { k: '领出', v: qtyText(r.outQty, r.unit) },
      { k: '退回', v: qtyText(r.returnQty, r.unit) },
      { k: '净领用', v: qtyText(r.net, r.unit) },
      { k: '航段', v: segmentName(r.segId) },
      { k: '版本', v: r.version }
    ]
  })
}
function openVesselShiftSource(s) {
  openSource({
    title: '船舶作业班次原单', no: s.recordNo, sourceKey: 'vessel', version: s.version, time: fmtDateTime(s.start),
    sourceName: sourceOf('vessel').name,
    rows: [
      { k: '来源号', v: s.recordNo },
      { k: '船名', v: s.vessel },
      { k: '班次', v: s.shiftName },
      { k: '作业航段', v: segmentName(s.segId) },
      { k: '任务', v: s.task },
      { k: '日期', v: s.date },
      { k: '时段', v: fmtTime(s.start) + '–' + fmtTime(s.end) },
      { k: '有效作业小时', v: s.hours.toFixed(1) + ' h' },
      { k: '版本', v: s.version }
    ]
  })
}
function openSurveySource(r) {
  openSource({
    title: '测绘成果原单', no: r.resultNo, sourceKey: 'survey', version: r.version, time: r.timeText,
    sourceName: sourceOf('survey').name,
    rows: [
      { k: '成果编号', v: r.resultNo },
      { k: '批次', v: r.batchNo },
      { k: '类型', v: r.type },
      { k: '覆盖航段', v: r.segIds.map(function (id) { return segmentName(id) }).join('、') },
      { k: '成果时间', v: r.timeText },
      { k: '版本', v: r.version },
      { k: '状态', v: r.status === 'final' ? '正式成果' : '草稿成果' },
      { k: '坐标基准', v: DATUM }
    ]
  })
}
function openCrossSource(c) {
  openSource({
    title: c.kind + ' · 跨区待分摊原单', no: c.no, sourceKey: c.sourceKey, version: c.version, time: fmtDateTime(c.at),
    sourceName: sourceOf(c.sourceKey).name,
    rows: [
      { k: '记录号', v: c.no },
      { k: '主题', v: c.kind },
      { k: '对象', v: c.title },
      { k: '涉及航段', v: segmentName(c.segId) },
      { k: '数量', v: qtyText(c.qty, c.unit) },
      { k: '分摊状态', v: '仅空间相交，无已确认分配量' },
      { k: '计入区域', v: '未计入当前区域（不重复计入多区）' },
      { k: '版本', v: c.version }
    ]
  })
}

// ---------------------------------------------------------------- 导出
const exportOpen = ref(false)
const exportScope = ref('all')
const exportRowsList = computed(function () {
  return exportRows({
    allThemes: exportScope.value === 'all',
    themeName: curTheme.value.name,
    region: region.value,
    period: applied.value.period,
    cutoff: applied.value.cutoff,
    queriedAt: queriedAt.value
  })
})
function copyExport() {
  const text = exportRowsList.value.map(function (r) { return r.k + '：' + r.v }).join('\n')
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(function () {
      ElMessage.success('口径已复制到剪贴板')
    }).catch(function () {
      ElMessage.warning('浏览器未允许剪贴板，请手动选择文本')
    })
  } else {
    ElMessage.warning('当前浏览器不支持剪贴板，请手动选择文本')
  }
}
const crossOpen = ref(false)
const rangeOpen = ref(false)
</script>

<style scoped>
.maint-page {
  padding-bottom: 30px;
}
.head-main {
  min-width: 0;
}
.meta-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px 18px;
  background: #f7fbff;
  border: 1px solid #e2ecf9;
  border-radius: 6px;
  padding: 8px 12px;
  margin-bottom: 10px;
  font-size: 12px;
  color: #33475f;
  line-height: 1.6;
}
.meta-bar .m em {
  font-style: normal;
  color: #7a8aa0;
  margin-right: 6px;
}
.meta-bar .m b {
  color: #163a6b;
}
.meta-bar .m.wide {
  max-width: 56%;
}
.meta-bar .sp {
  flex: 1;
}
.vs-filter .lbl {
  font-size: 12px;
  color: #5b6b80;
}
.vs-filter .sep {
  width: 1px;
  height: 18px;
  background: #e6edf6;
}
.vs-filter .poly-state {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}
.vs-filter .dirty {
  color: #8a5b00;
  background: #fff8e6;
  border: 1px solid #f3dcae;
  border-radius: 4px;
  padding: 2px 8px;
  font-size: 12px;
}
.theme-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 10px;
}
.ttab {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  border: 1px solid #dbe6f5;
  background: #fff;
  color: #33475f;
  border-radius: 16px;
  padding: 5px 12px;
  font-size: 13px;
  cursor: pointer;
  transition: all 0.15s;
}
.ttab:hover {
  border-color: #9fc4ff;
  color: #1845a0;
}
.ttab.on {
  background: #006fff;
  border-color: #006fff;
  color: #fff;
}
.ttab .mk {
  font-size: 13px;
  opacity: 0.9;
}
.ttab em {
  font-style: normal;
  font-size: 11px;
  background: rgba(16, 68, 145, 0.08);
  border-radius: 9px;
  padding: 0 5px;
}
.ttab.on em {
  background: rgba(255, 255, 255, 0.24);
}
.cross-bar {
  align-items: center;
}
.cross-bar .sp {
  flex: 1;
}
.maint-grid {
  display: grid;
  grid-template-columns: minmax(280px, 30%) minmax(0, 1fr);
  gap: 12px;
  align-items: start;
  margin-bottom: 12px;
}
.mini-map {
  height: 320px;
}
.map-acts {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 8px;
}
.map-fields {
  margin-top: 8px;
}
.chart-tools {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}
.kpi-row {
  display: flex;
  flex-wrap: wrap;
  gap: 6px 18px;
  font-size: 12px;
  color: #5b6b80;
  margin-bottom: 6px;
}
.kpi-row b {
  color: #1845a0;
}
.unit-block + .unit-block {
  margin-top: 12px;
  border-top: 1px dashed #e6edf6;
  padding-top: 10px;
}
.unit-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px 14px;
  font-size: 12px;
  color: #5b6b80;
  margin-bottom: 6px;
}
.unit-head .u {
  font-weight: 700;
  color: #1845a0;
}
.table-panel {
  margin-top: 0;
}
.chips {
  display: inline-flex;
  flex-wrap: wrap;
  gap: 4px;
}
.tbl-wrap {
  max-height: 480px;
  overflow: auto;
}
.tbl-wrap :deep(.vs-table th) {
  position: sticky;
  top: 0;
  z-index: 1;
}
.rate {
  font-weight: 700;
}
.rate.ok {
  color: #0d6b4c;
}
.rate.warn {
  color: #a06a00;
}
.rate.bad {
  color: #b3261e;
}
.rate.unknown {
  color: #6b7a8d;
}
.src {
  color: #006fff;
  cursor: pointer;
  text-decoration: underline;
  text-underline-offset: 2px;
}
.src:hover {
  color: #004fc4;
}
.rowlink {
  cursor: pointer;
}
.table-note {
  margin-top: 8px;
  padding-top: 8px;
  border-top: 1px dashed #edf1f7;
  font-size: 12px;
  color: #7a8aa0;
  line-height: 1.7;
}
.range-map {
  height: 560px;
}
.range-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 18px;
  margin-top: 8px;
  font-size: 12px;
  color: #33475f;
}
.range-meta em {
  font-style: normal;
  color: #7a8aa0;
  margin-right: 5px;
}
.drawer-body {
  padding: 4px 2px 12px;
}
.drawer-head {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  margin-bottom: 10px;
}
.drawer-head .t {
  font-size: 15px;
  font-weight: 700;
  color: #1845a0;
}
.drawer-head > div {
  flex: 1;
  min-width: 0;
}
.src-table {
  margin-bottom: 12px;
}
@media (max-width: 1100px) {
  .maint-grid {
    grid-template-columns: 1fr;
  }
  .mini-map {
    height: 260px;
  }
  .meta-bar .m.wide {
    max-width: 100%;
  }
}
</style>
