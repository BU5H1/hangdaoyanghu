<template>
  <div class="page-wrap dr-page">
    <el-breadcrumb separator="›" class="crumb">
      <el-breadcrumb-item>航道养护尺度动态管理</el-breadcrumb-item>
      <el-breadcrumb-item>船舶智能机务管理</el-breadcrumb-item>
      <el-breadcrumb-item>挖泥船作业效率分析</el-breadcrumb-item>
    </el-breadcrumb>

    <div class="page-head">
      <div>
        <h3>挖泥船舶作业效率分析</h3>
        <div class="sub">
          统计时点 {{ statAt }} · 计算版本 {{ CALC_VERSION }} · 数据时点 {{ asOf }} 日终
          <span class="dot">·</span>疏浚类船舶 {{ opts.ships.length }} 艘 / {{ rows.length }} 条班次记录
        </div>
      </div>
      <div class="head-actions">
        <el-button @click="openVerify">
          <el-icon><Tickets /></el-icon>查看数据来源
        </el-button>
        <el-button type="primary" @click="reportOpen = true">
          <el-icon><Document /></el-icon>生成报告
        </el-button>
      </div>
    </div>

    <div class="panel filter-panel">
      <el-form inline class="f-form" @submit.prevent>
        <el-form-item label="工程">
          <el-select v-model="draft.project" clearable placeholder="全部工程" style="width: 210px">
            <el-option v-for="p in opts.projects" :key="p" :label="p" :value="p" />
          </el-select>
        </el-form-item>
        <el-form-item label="船舶">
          <el-select v-model="draft.ship" clearable filterable placeholder="全部疏浚船" style="width: 170px">
            <el-option v-for="s in opts.ships" :key="s" :label="s" :value="s" />
          </el-select>
        </el-form-item>
        <el-form-item label="作业区">
          <el-select v-model="draft.area" clearable placeholder="全部作业区" style="width: 200px">
            <el-option v-for="a in opts.areas" :key="a" :label="a" :value="a" />
          </el-select>
        </el-form-item>
        <el-form-item label="工法">
          <el-select v-model="draft.method" clearable placeholder="全部工法" style="width: 120px">
            <el-option v-for="m in opts.methods" :key="m" :label="m" :value="m" />
          </el-select>
        </el-form-item>
        <el-form-item label="日期区间">
          <el-date-picker
            v-model="draft.dateRange"
            type="daterange"
            value-format="YYYY-MM-DD"
            range-separator="~"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            :clearable="false"
            style="width: 250px"
          />
        </el-form-item>
        <el-form-item label="粒度">
          <el-select v-model="draft.granularity" style="width: 92px">
            <el-option v-for="g in GRANULARITIES" :key="g.key" :label="g.label" :value="g.key" />
          </el-select>
        </el-form-item>
        <div class="f-actions">
          <el-button type="primary" @click="applyFilters">
            <el-icon><Search /></el-icon>分析
          </el-button>
          <el-button @click="resetFilters">
            <el-icon><Refresh /></el-icon>重置
          </el-button>
        </div>
      </el-form>
      <div class="filter-tip">
        <span class="tag-default">默认</span>
        当前授权范围内有数据的最近统计周期 {{ applied.dateRange[0] }} ~ {{ applied.dateRange[1] }}（近 7 天）
        <span v-if="dirty" class="dirty">筛选条件已修改，点「分析」刷新</span>
        <span v-else class="muted">已应用：{{ appliedSummary }}</span>
      </div>
    </div>

    <div class="cards">
      <div
        v-for="card in cards"
        :key="card.key"
        class="mcard"
        :class="[card.tone, { on: openCard === card.key }]"
        @click="openCard = openCard === card.key ? '' : card.key"
      >
        <div class="mcard-head">
          <span class="mcard-label">{{ card.label }}</span>
          <span class="mcard-i">i</span>
        </div>
        <div class="mcard-value">
          {{ fmtCard(card) }}
          <small>{{ card.unit }}</small>
        </div>
        <div class="mcard-sub">参与记录 {{ card.count }} 条<br />数据时点 {{ card.at }}</div>
        <div class="mcard-detail" v-if="openCard === card.key">
          <div><b>分子</b><span>{{ card.num }}</span></div>
          <div><b>分母</b><span>{{ card.den }}</span></div>
          <div><b>数据时点</b><span>{{ card.at }}</span></div>
          <div><b>参与记录</b><span>{{ card.count }} 条（{{ applied.granularity === 'shift' ? '班次' : applied.granularity === 'day' ? '按船·日聚合' : '按船·月聚合' }}）</span></div>
          <div class="mcard-note">{{ card.note }}</div>
        </div>
      </div>
    </div>

    <div class="mid">
      <div class="panel chart-panel">
        <div class="chart-head">
          <div>
            <b>产量与小时生产率</b>
            <span class="muted">按{{ granularityLabel }}统计 · 点击图形可下钻明细</span>
          </div>
          <div class="seg-mini">
            <button :class="{ on: chartMode === 'volume' }" @click="chartMode = 'volume'">产量</button>
            <button :class="{ on: chartMode === 'hourly' }" @click="chartMode = 'hourly'">小时生产率</button>
          </div>
        </div>
        <div ref="trendEl" class="chart"></div>
      </div>
      <div class="panel dur-panel">
        <div class="chart-head">
          <div>
            <b>运转与等待时长结构</b>
            <span class="muted">施工 {{ fmt(dur.total, 1) }} h</span>
          </div>
        </div>
        <div ref="durEl" class="chart"></div>
        <div class="dur-foot">
          <span><i class="dot-run"></i>有效运转 {{ fmt(dur.running, 1) }} h · {{ dur.runRate }}%</span>
          <span><i class="dot-wait"></i>停工等待 {{ fmt(dur.standby, 1) }} h · {{ dur.waitRate }}%</span>
        </div>
      </div>
    </div>

    <div class="panel tabs-panel">
      <div class="seg-row">
        <button class="seg" :class="{ on: tab === 'analysis' }" @click="tab = 'analysis'">效率分析</button>
        <button class="seg" :class="{ on: tab === 'compare' }" @click="tab = 'compare'">同类对比</button>
        <button class="seg" :class="{ on: tab === 'energy' }" @click="tab = 'energy'">能耗与成本</button>
        <span class="tab-note">
          同类对比按「工法 + 船型 + 工况」限定可比样本；能耗成本仅计入已确认单价
        </span>
      </div>

      <div v-show="tab === 'analysis'" class="tab-body">
        <div class="insight-row">
          <div class="insight">
            <span class="insight-k">有效运转率</span>
            <b>{{ runRate }}%</b>
            <span class="muted">有效运转 {{ fmt(dur.running, 1) }} h ÷ 施工 {{ fmt(dur.total, 1) }} h</span>
          </div>
          <div class="insight">
            <span class="insight-k">等待占比</span>
            <b>{{ dur.waitRate }}%</b>
            <span class="muted">等待 {{ fmt(dur.standby, 1) }} h，主要发生在待潮与避让时段</span>
          </div>
          <div class="insight">
            <span class="insight-k">最高小时生产率</span>
            <b>{{ topShip.name || '—' }}</b>
            <span class="muted">{{ topShip.rate ? fmt(topShip.rate, 1) + ' m³/h' : '暂无数据' }}</span>
          </div>
        </div>
        <div class="example-panel">
          <span class="ex-badge">示例数字</span>
          出图样例：施工 {{ EXAMPLE.workHours }} h、有效运转 {{ EXAMPLE.runningHours }} h、等待 {{ EXAMPLE.standbyHours }} h、
          有效挖方 {{ num(EXAMPLE.volume) }} m³ → 小时生产率 {{ EXAMPLE.rate }} m³/h。
          <span class="muted">示例仅用于说明口径，不参与当前统计。</span>
        </div>
      </div>

      <div v-show="tab === 'compare'" class="tab-body">
        <div class="compare-wrap">
          <div class="compare-chart-wrap">
            <div ref="benchEl" class="chart bench"></div>
          </div>
          <div class="group-notes">
            <div class="gn-title">可比样本分组</div>
            <div v-for="g in bench.groupNotes" :key="g.key" class="gn-item" :class="{ warn: g.reason.indexOf('样本满足') < 0 }">
              <div class="gn-head">{{ g.method }} · {{ g.shipType }} · {{ g.condition }}</div>
              <div class="gn-meta">船舶 {{ g.ships }} 艘 · 记录 {{ g.records }} 条 · 基准 {{ fmt(g.benchmark, 1) }} m³/h</div>
              <div class="gn-reason">{{ g.reason }}</div>
            </div>
          </div>
        </div>
        <div class="bench-list">
          <div class="bench-list-head">
            <span>船名</span><span>统计周期</span><span>工法 / 工况</span><span>实际</span><span>基准值</span><span>样本数</span><span>差异</span>
          </div>
          <div v-for="b in benchRows" :key="b.shipName + b.groupKey" class="bench-line" @click="drillShip(b.shipName)">
            <span>{{ b.shipName }}</span>
            <span>{{ b.period }}</span>
            <span>{{ b.method }} / {{ b.condition }}</span>
            <span class="strong">{{ fmt(b.actual, 1) }}</span>
            <span>{{ fmt(b.benchmark, 1) }}</span>
            <span>{{ b.sampleCount }}</span>
            <span :class="b.gap >= 0 ? 'up' : 'down'">{{ b.gap >= 0 ? '+' : '' }}{{ fmt(b.gap, 1) }}</span>
          </div>
          <div v-if="!bench.bars.length" class="empty">当前筛选下没有可比较的样本</div>
        </div>
      </div>

      <div v-show="tab === 'energy'" class="tab-body">
        <div class="energy-grid">
          <div class="etile">
            <div class="etile-k">燃油消耗</div>
            <div class="etile-v">{{ num(energy.fuel) }} <small>L</small></div>
            <div class="etile-m">计量：油表累计读数 + 加油单</div>
            <div class="etile-s">来源：{{ energy.fuelSource || '—' }}</div>
          </div>
          <div class="etile">
            <div class="etile-k">电耗</div>
            <div class="etile-v">{{ num(energy.power) }} <small>kWh</small></div>
            <div class="etile-m">计量：岸电计量表</div>
            <div class="etile-s">来源：{{ energy.powerSource || '—' }}</div>
          </div>
          <div class="etile">
            <div class="etile-k">单位挖方消耗</div>
            <div class="etile-v small">{{ energy.unitFuel }} <small>L/m³</small></div>
            <div class="etile-v small">{{ energy.unitPower }} <small>kWh/m³</small></div>
            <div class="etile-m">分母：有效挖方量 {{ num(energy.volume) }} m³</div>
          </div>
          <div class="etile" :class="{ warn: !energy.costOk }">
            <div class="etile-k">确认后成本</div>
            <div class="etile-v">
              <template v-if="energy.pricedCount">¥ {{ num(energy.cost, 2) }}</template>
              <template v-else>暂无可核验成本</template>
            </div>
            <div class="etile-m">
              单价：{{ energy.fuelPrice !== null ? energy.fuelPrice + ' 元/L' : '燃油单价不唯一' }} ·
              {{ energy.powerPrice !== null ? energy.powerPrice + ' 元/kWh' : '电价不唯一' }}
            </div>
            <div class="etile-s">
              已计价 {{ energy.pricedCount }} 条 / 缺单价 {{ energy.unpriced }} 条
              <span v-if="energy.unpriced" class="cost-warn">缺单价记录暂无可核验成本</span>
            </div>
          </div>
        </div>
        <div class="energy-note">
          <b>口径说明</b>
          燃油按 L、电耗按 kWh 计量；单位挖方消耗 = 消耗量 ÷ 有效挖方量；成本 = 燃油量 × 燃油单价 + 电耗 × 电价。
          缺任一项单价的记录不参与成本合计，仅保留在明细与缺数说明中。
        </div>
      </div>
    </div>

    <div class="panel list-panel">
      <div class="list-head">
        <div class="list-title">
          <b>作业明细</b>
          <span class="muted">点击趋势点 / 船舶条形可下钻；点击行查看原始数据</span>
        </div>
        <div class="drill-bar" v-if="drill">
          <span class="drill-chip">
            下钻：{{ drill.text }}
            <i @click="clearDrill">×</i>
          </span>
          <span class="muted">{{ tableRows.length }} 条</span>
        </div>
      </div>
      <el-table
        :data="pagedRows"
        class="dr-table"
        size="default"
        empty-text="当前筛选条件下没有记录"
        @row-click="openRaw"
      >
        <el-table-column label="船舶" width="148" fixed>
          <template #default="{ row }">
            <div class="ship-cell">{{ row.shipName }}</div>
            <div class="tiny">{{ row.vesselNo }}</div>
          </template>
        </el-table-column>
        <el-table-column label="作业日期" width="118">
          <template #default="{ row }">
            <div>{{ row.statDate }}</div>
            <div class="tiny">{{ row.shift }}</div>
          </template>
        </el-table-column>
        <el-table-column prop="projectName" label="工程" min-width="180" show-overflow-tooltip />
        <el-table-column prop="method" label="工法" width="82" />
        <el-table-column label="施工 / 运转 / 等待 (h)" width="168">
          <template #default="{ row }">
            <span>{{ fmt(row.workHours, 1) }}</span>
            <span class="slash">/</span>
            <span class="run">{{ fmt(row.runningHours, 1) }}</span>
            <span class="slash">/</span>
            <span class="wait">{{ fmt(row.standbyHours, 1) }}</span>
          </template>
        </el-table-column>
        <el-table-column label="有效挖方 (m³)" width="126" align="right">
          <template #default="{ row }">{{ num(row.volume) }}</template>
        </el-table-column>
        <el-table-column label="燃油 (L)" width="104" align="right">
          <template #default="{ row }">{{ num(row.fuelQty) }}</template>
        </el-table-column>
        <el-table-column label="电耗 (kWh)" width="110" align="right">
          <template #default="{ row }">{{ num(row.powerQty) }}</template>
        </el-table-column>
        <el-table-column label="来源" min-width="150">
          <template #default="{ row }">
            <div>{{ row.volumeMethod }}</div>
            <div class="tiny">{{ row.fuelSource }}</div>
          </template>
        </el-table-column>
        <el-table-column label="质量标识" width="98">
          <template #default="{ row }">
            <span class="qtag" :class="qClass(row.quality)">{{ row.quality }}</span>
          </template>
        </el-table-column>
        <el-table-column label="核验" width="84">
          <template #default="{ row }">
            <span class="vtag" :class="row.verify === '已核验' ? 'ok' : row.verify === '存疑' ? 'bad' : 'wait'">{{ row.verify }}</span>
          </template>
        </el-table-column>
      </el-table>
      <div class="pager">
        <span class="muted">共 {{ tableRows.length }} 条 · 数据时点 {{ asOf }}</span>
        <el-pagination
          v-model:current-page="page"
          :page-size="pageSize"
          :total="tableRows.length"
          layout="prev, pager, next"
          size="small"
          background
        />
      </div>
    </div>

    <!-- 报告预览 -->
    <el-dialog v-model="reportOpen" title="效率分析报告预览" width="800px" top="6vh">
      <div class="rep" v-if="report">
        <div class="rep-banner">
          <div class="rep-title">挖泥船舶作业效率分析</div>
          <div class="rep-meta">计算版本 {{ report.version }} · 生成时间 {{ report.generatedAt }} · 粒度 {{ report.granularity }}</div>
        </div>
        <div class="rep-grid">
          <div><b>统计区间</b><span>{{ report.range }}</span></div>
          <div><b>筛选条件</b><span>{{ report.filterText }}</span></div>
          <div><b>参与记录</b><span>{{ report.records }} 条</span></div>
          <div><b>有效样本</b><span>{{ report.verified }} 条已核验</span></div>
          <div><b>待核验</b><span>{{ report.pending }} 条</span></div>
          <div><b>质量异常</b><span>{{ report.anomalies }} 条</span></div>
        </div>
        <div class="rep-sec">
          <div class="rep-sec-t">指标摘要</div>
          <div class="rep-cards">
            <div v-for="c in report.cards" :key="c.key" class="rep-card">
              <span>{{ c.label }}</span>
              <b>{{ fmtCard(c) }} <small>{{ c.unit }}</small></b>
            </div>
          </div>
        </div>
        <div class="rep-sec">
          <div class="rep-sec-t">缺数说明</div>
          <ul v-if="report.missing.length" class="rep-missing">
            <li v-for="(m, i) in report.missing" :key="i">{{ m }}</li>
          </ul>
          <div v-else class="ok-line">未发现缺数，全部记录可核验。</div>
        </div>
        <div class="rep-sec">
          <div class="rep-sec-t">出图样例（示例数字）</div>
          <div class="rep-example">
            施工 {{ report.example.workHours }} h、有效运转 {{ report.example.runningHours }} h、等待 {{ report.example.standbyHours }} h、
            有效挖方 {{ num(report.example.volume) }} m³ → 小时生产率 {{ report.example.rate }} m³/h。
          </div>
        </div>
        <div class="rep-sec" v-if="!perms.report">
          <div class="readonly-tip">当前账号仅可查看报告预览，导出与核验需中心管理员权限。</div>
        </div>
      </div>
      <template #footer>
        <el-button @click="reportOpen = false">关闭</el-button>
        <el-button :disabled="!perms.report" @click="exportCsv">
          <el-icon><Download /></el-icon>导出明细 CSV
        </el-button>
      </template>
    </el-dialog>

    <!-- 施工数据核对 -->
    <el-drawer v-model="verifyOpen" size="920px" title="施工数据核对" :with-header="true">
      <div class="v-wrap">
        <div class="v-intro">
          <div>
            <b>按船舶 / 工程 / 作业班次分组核对</b>
            <div class="muted">
              重点核对断档、时段重叠、重复来源；确认后记录纳入报告有效样本，未确认记录保留在原明细。
            </div>
          </div>
          <div class="v-stat">
            <span>待核验 <b>{{ pendingRows.length }}</b></span>
            <span>已核验 <b>{{ verifiedCount }}</b></span>
            <span>异常 <b class="bad">{{ anomalyCount }}</b></span>
          </div>
        </div>
        <div class="v-filter-note">
          已保留当前筛选：{{ appliedSummary }} · {{ applied.dateRange[0] }} ~ {{ applied.dateRange[1] }}
        </div>
        <div class="v-tools">
          <el-checkbox :model-value="allPicked" :indeterminate="pickedCount > 0 && !allPicked" @change="toggleAll">勾选全部待核验</el-checkbox>
          <span class="muted">已选 {{ pickedCount }} 条</span>
          <el-input v-model="note" size="small" placeholder="核验说明（选填，写入核验记录）" style="width: 280px" />
          <el-button type="primary" size="small" :disabled="!perms.verify || !pickedCount" @click="doConfirm('已核验')">
            确认纳入报告
          </el-button>
          <el-button size="small" :disabled="!perms.verify || !pickedCount" @click="doConfirm('存疑')">标记存疑</el-button>
        </div>
        <div v-if="!perms.verify" class="readonly-tip">当前账号无核验权限，仅可查看数据来源与核验结果。</div>

        <div class="v-groups">
          <div v-for="g in verifyGroups" :key="g.key" class="v-group">
            <div class="v-g-head">
              <span class="v-g-ship">{{ g.shipName }}</span>
              <span class="v-g-proj">{{ g.projectName }}</span>
              <span class="v-g-period">{{ g.period }}</span>
              <span class="v-g-count">{{ g.records.length }} 条</span>
            </div>
            <div
              v-for="r in g.records"
              :key="r.statNo"
              class="v-rec"
              :class="qClass(r.quality)"
            >
              <div class="v-check">
                <el-checkbox v-model="picked[r.statNo]" :disabled="!perms.verify" />
              </div>
              <div class="v-main">
                <div class="v-line1">
                  <b>{{ r.statDate }} {{ r.shift }}</b>
                  <span class="v-time">{{ r.startTime }} – {{ r.endTime }}<template v-if="r.endDate !== r.statDate">（次日）</template></span>
                  <span class="v-no">{{ r.statNo }}</span>
                </div>
                <div class="v-line2">
                  等待原因：<b>{{ r.waitReason }}</b>（{{ fmt(r.waitHours, 1) }} h） ·
                  有效挖方 <b>{{ num(r.volume) }} m³</b> ·
                  计量：{{ r.volumeMethod }} · 凭证：{{ r.volumeVoucher }}
                </div>
                <div class="v-line3">
                  油电来源：{{ r.fuelSource }} / {{ r.powerSource }}
                  <span v-if="r.qualityNote" class="v-qnote">异常说明：{{ r.qualityNote }}</span>
                </div>
              </div>
              <div class="v-side">
                <span class="qtag" :class="qClass(r.quality)">{{ r.quality }}</span>
                <span class="vtag" :class="r.verify === '已核验' ? 'ok' : r.verify === '存疑' ? 'bad' : 'wait'">{{ r.verify }}</span>
                <div class="v-by" v-if="r.verifyBy">{{ r.verifyBy }} · {{ r.verifyAt }}</div>
              </div>
            </div>
          </div>
          <div v-if="!verifyGroups.length" class="empty">当前筛选下没有施工数据</div>
        </div>
      </div>
      <template #footer>
        <el-button @click="verifyOpen = false">返回分析</el-button>
      </template>
    </el-drawer>

    <!-- 原始数据详情 -->
    <el-drawer v-model="rawOpen" size="540px" title="原始记录详情">
      <div class="raw" v-if="rawRow">
        <div class="raw-head">
          <b>{{ rawRow.shipName }}</b>
          <span>{{ rawRow.statNo }}</span>
          <span class="qtag" :class="qClass(rawRow.quality)">{{ rawRow.quality }}</span>
        </div>
        <div class="raw-sec">作业信息</div>
        <div class="raw-row"><b>日期 / 班次</b><span>{{ rawRow.statDate }} {{ rawRow.shift }}（{{ rawRow.startTime }} – {{ rawRow.endTime }}<template v-if="rawRow.endDate !== rawRow.statDate"> 次日</template>）</span></div>
        <div class="raw-row"><b>工程 / 作业区</b><span>{{ rawRow.projectName }} / {{ rawRow.workArea }}</span></div>
        <div class="raw-row"><b>工法 / 船型 / 工况</b><span>{{ rawRow.method }} / {{ rawRow.shipType }} / {{ rawRow.condition }}</span></div>
        <div class="raw-row"><b>管理单位</b><span>{{ rawRow.unitName }}</span></div>
        <div class="raw-sec">工时与产量</div>
        <div class="raw-row"><b>施工 / 运转 / 等待</b><span>{{ fmt(rawRow.workHours, 1) }} / {{ fmt(rawRow.runningHours, 1) }} / {{ fmt(rawRow.standbyHours, 1) }} h</span></div>
        <div class="raw-row"><b>等待原因</b><span>{{ rawRow.waitReason }}</span></div>
        <div class="raw-row"><b>有效挖方</b><span>{{ num(rawRow.volume) }} m³（{{ rawRow.volumeMethod }}，凭证 {{ rawRow.volumeVoucher }}）</span></div>
        <div class="raw-row"><b>小时生产率</b><span>{{ rawRow.runningHours ? fmt(rawRow.volume / rawRow.runningHours, 1) : 0 }} m³/h</span></div>
        <div class="raw-sec">油电与成本</div>
        <div class="raw-row"><b>燃油</b><span>{{ num(rawRow.fuelQty) }} L · 单价 {{ rawRow.fuelPrice === null ? '缺失' : rawRow.fuelPrice + ' 元/L' }} · {{ rawRow.fuelSource }}</span></div>
        <div class="raw-row"><b>电耗</b><span>{{ num(rawRow.powerQty) }} kWh · 单价 {{ rawRow.powerPrice === null ? '缺失' : rawRow.powerPrice + ' 元/kWh' }} · {{ rawRow.powerSource }}</span></div>
        <div class="raw-row"><b>成本</b><span>{{ rawRow.cost === null ? '暂无可核验成本（缺单价）' : '¥ ' + num(rawRow.cost, 2) }}</span></div>
        <div class="raw-sec">质量与核验</div>
        <div class="raw-row"><b>质量标识</b><span>{{ rawRow.quality }}<template v-if="rawRow.qualityNote"> · {{ rawRow.qualityNote }}</template></span></div>
        <div class="raw-row"><b>核验结果</b><span>{{ rawRow.verify }}<template v-if="rawRow.verifyBy"> · {{ rawRow.verifyBy }} {{ rawRow.verifyAt }}</template></span></div>
        <div class="raw-row"><b>核验说明</b><span>{{ rawRow.verifyNote || '—' }}</span></div>
        <div class="raw-row"><b>结论</b><span>{{ rawRow.verify === '已核验' ? '已纳入报告有效样本' : '未纳入报告有效样本' }}</span></div>
      </div>
    </el-drawer>
  </div>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import * as echarts from 'echarts'
import { ElMessage } from 'element-plus'
import { Document, Download, Refresh, Search, Tickets } from '@element-plus/icons-vue'
import {
  CALC_VERSION, EXAMPLE, GRANULARITIES,
  allRows, benchmarkOf, computeCards, confirmRecords,
  dataAsOf, dateBounds, durationOf, energyOf, ensureLoaded, filterRows,
  nowStamp, optionsOf, periodLabel, permissions, reportOf, trendOf
} from '../mock/dredge-efficiency'

const loading = ref(true)
const rows = ref([])
const opts = ref({ projects: [], ships: [], areas: [], methods: [] })
const statAt = ref(nowStamp())
const asOf = ref('—')
const perms = permissions()

const draft = reactive({ project: '', ship: '', area: '', method: '', granularity: 'day', dateRange: ['', ''] })
const applied = reactive({ project: '', ship: '', area: '', method: '', granularity: 'day', dateRange: ['', ''] })

const chartMode = ref('volume')
const tab = ref('analysis')
const openCard = ref('')
const drill = ref(null)
const page = ref(1)
const pageSize = ref(10)

const trendEl = ref(null)
const durEl = ref(null)
const benchEl = ref(null)
const insts = {}
const axis = {
  axisLine: { lineStyle: { color: '#dfe9f8' } },
  axisLabel: { color: '#8aa0bf', fontSize: 11 },
  splitLine: { lineStyle: { color: '#f0f5fd' } }
}

const scoped = computed(() => filterRows(rows.value, applied))
const cards = computed(() => computeCards(scoped.value))
const trend = computed(() => trendOf(scoped.value, applied.granularity))
const dur = computed(() => durationOf(scoped.value))
const bench = computed(() => benchmarkOf(scoped.value))
const benchRows = computed(() => {
  const a = applied.dateRange[0]
  const b = applied.dateRange[1]
  const period = a && b ? a + ' ~ ' + b : '当前统计周期'
  return bench.value.bars.map((x) => ({ ...x, period }))
})
const energy = computed(() => energyOf(scoped.value))
const report = computed(() => reportOf(scoped.value, applied, applied.granularity, cards.value))

const granularityLabel = computed(() => (GRANULARITIES.find((g) => g.key === applied.granularity) || {}).label || '')
const runRate = computed(() => (dur.value.total > 0 ? Math.round((dur.value.running / dur.value.total) * 1000) / 10 : 0))
const topShip = computed(() => {
  const m = new Map()
  scoped.value.forEach((r) => {
    if (!m.has(r.shipName)) m.set(r.shipName, { volume: 0, running: 0 })
    const x = m.get(r.shipName)
    x.volume += r.volume
    x.running += r.runningHours
  })
  let best = { name: '', rate: 0 }
  m.forEach((v, k) => {
    const rate = v.running > 0 ? v.volume / v.running : 0
    if (rate > best.rate) best = { name: k, rate: Math.round(rate * 10) / 10 }
  })
  return best
})

const appliedSummary = computed(() => {
  const parts = [
    applied.project || '全部工程',
    applied.ship || '全部船舶',
    applied.area || '全部作业区',
    applied.method || '全部工法'
  ]
  return parts.join(' / ') + ' · ' + granularityLabel.value + '粒度'
})

const dirty = computed(() => {
  return draft.project !== applied.project || draft.ship !== applied.ship ||
    draft.area !== applied.area || draft.method !== applied.method ||
    draft.granularity !== applied.granularity ||
    draft.dateRange[0] !== applied.dateRange[0] || draft.dateRange[1] !== applied.dateRange[1]
})

const tableRows = computed(() => {
  let out = scoped.value
  if (drill.value && drill.value.kind === 'period') {
    out = out.filter((r) => periodLabel(r, applied.granularity) === drill.value.label)
  } else if (drill.value && drill.value.kind === 'ship') {
    out = out.filter((r) => r.shipName === drill.value.label)
  }
  return out
})
const pagedRows = computed(() => {
  const start = (page.value - 1) * pageSize.value
  return tableRows.value.slice(start, start + pageSize.value)
})

/* --------------------------------------------------------------- 图表绘制 */

function ensureChart(key, el) {
  if (!el || !el.clientWidth) return null
  if (!insts[key] || insts[key].isDisposed()) insts[key] = echarts.init(el)
  return insts[key]
}

function drawTrend() {
  const c = ensureChart('trend', trendEl.value)
  if (!c) return
  const labels = trend.value.map((t) => t.label)
  const volume = trend.value.map((t) => t.volume)
  const hourly = trend.value.map((t) => t.hourly)
  const isVol = chartMode.value === 'volume'
  c.setOption({
    grid: { left: 62, right: 24, top: 46, bottom: 42 },
    tooltip: {
      trigger: 'axis',
      formatter: (ps) => {
        const i = ps[0].dataIndex
        const t = trend.value[i] || {}
        return '<b>' + t.label + '</b><br/>有效挖方：' + num(t.volume) + ' m³<br/>运转：' +
          fmt(t.running, 1) + ' h<br/>小时生产率：' + fmt(t.hourly, 1) + ' m³/h<br/>记录：' + t.records + ' 条'
      }
    },
    xAxis: { type: 'category', data: labels, ...axis, axisLabel: { ...axis.axisLabel, rotate: labels.length > 8 ? 26 : 0 } },
    yAxis: {
      type: 'value',
      name: isVol ? 'm³' : 'm³/h',
      nameTextStyle: { color: '#8aa0bf', fontSize: 11 },
      ...axis
    },
    series: [isVol
      ? {
          type: 'bar',
          data: volume,
          barMaxWidth: 26,
          itemStyle: { color: '#006fff', borderRadius: [3, 3, 0, 0] },
          emphasis: { itemStyle: { color: '#1845a0' } }
        }
      : {
          type: 'line',
          data: hourly,
          smooth: true,
          symbolSize: 7,
          itemStyle: { color: '#006fff' },
          lineStyle: { width: 2.4, color: '#006fff' },
          areaStyle: { color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [{ offset: 0, color: 'rgba(0,111,255,.22)' }, { offset: 1, color: 'rgba(0,111,255,.02)' }]) }
        }]
  }, true)
  if (!c.__bound) {
    c.on('click', (p) => {
      const t = trend.value.find((x) => x.label === p.name)
      if (!t) return
      drill.value = { kind: 'period', label: t.label, text: '统计周期 ' + t.label + '（' + t.records + ' 条）' }
      page.value = 1
    })
    c.__bound = true
  }
}

function drawDur() {
  const c = ensureChart('dur', durEl.value)
  if (!c) return
  const d = dur.value
  c.setOption({
    tooltip: { trigger: 'item', formatter: '{b}：{c} h（{d}%）' },
    legend: { bottom: 0, itemWidth: 10, itemHeight: 10, textStyle: { fontSize: 11, color: '#5b6f8c' } },
    series: [{
      type: 'pie',
      radius: ['48%', '70%'],
      center: ['50%', '44%'],
      avoidLabelOverlap: true,
      itemStyle: { borderColor: '#fff', borderWidth: 2 },
      label: { formatter: '{b}\n{d}%', fontSize: 11, color: '#43536b' },
      data: [
        { value: d.running, name: '有效运转', itemStyle: { color: '#006fff' } },
        { value: d.standby, name: '停工等待', itemStyle: { color: '#fac459' } },
        { value: d.other, name: '其他', itemStyle: { color: '#c9d6e8' } }
      ].filter((x) => x.value > 0)
    }]
  }, true)
}

function drawBench() {
  const c = ensureChart('bench', benchEl.value)
  if (!c) return
  c.resize()
  const names = benchRows.value.map((b) => b.shipName)
  c.setOption({
    grid: { left: 108, right: 30, top: 48, bottom: 30 },
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      formatter: (ps) => {
        const b = benchRows.value[ps[0].dataIndex] || {}
        return '<b>' + b.shipName + '</b><br/>实际：' + fmt(b.actual, 1) + ' m³/h<br/>基准：' +
          fmt(b.benchmark, 1) + ' m³/h<br/>样本数：' + b.sampleCount + ' 条<br/>差异：' +
          (b.gap >= 0 ? '+' : '') + fmt(b.gap, 1) + '<br/><span style="color:#8a99ad">' + b.reason + '</span>'
      }
    },
    legend: { top: 6, right: 10, itemWidth: 10, itemHeight: 10, textStyle: { fontSize: 11, color: '#5b6f8c' } },
    xAxis: { type: 'value', name: 'm³/h', nameTextStyle: { color: '#8aa0bf', fontSize: 11 }, ...axis },
    yAxis: {
      type: 'category',
      data: names,
      axisLine: { lineStyle: { color: '#dfe9f8' } },
      axisLabel: { color: '#43536b', fontSize: 11 },
      axisTick: { show: false }
    },
    series: [
      { name: '实际', type: 'bar', data: benchRows.value.map((b) => b.actual), barWidth: 12, itemStyle: { color: '#006fff', borderRadius: [0, 3, 3, 0] } },
      { name: '基准', type: 'bar', data: benchRows.value.map((b) => b.benchmark), barWidth: 12, itemStyle: { color: '#fac459', borderRadius: [0, 3, 3, 0] } }
    ]
  }, true)
  if (!c.__bound) {
    c.on('click', (p) => {
      const b = benchRows.value[p.dataIndex]
      if (b) drillShip(b.shipName)
    })
    c.__bound = true
  }
}

function drillShip(name) {
  drill.value = { kind: 'ship', label: name, text: '船舶 ' + name }
  page.value = 1
}

function clearDrill() {
  drill.value = null
  page.value = 1
}

function redrawAll() {
  drawTrend()
  drawDur()
  if (tab.value === 'compare') drawBench()
}

/* --------------------------------------------------------------- 筛选动作 */

function minusDays(dateStr, n) {
  const d = new Date(String(dateStr).replace(/-/g, '/') + ' 00:00:00')
  d.setDate(d.getDate() - n)
  const p = (x) => (x < 10 ? '0' + x : String(x))
  return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate())
}

function defaults(list) {
  const b = dateBounds(list)
  return { range: [b.max ? minusDays(b.max, 6) : '', b.max] }
}

function applyFilters() {
  if (draft.dateRange[0] && draft.dateRange[1] && draft.dateRange[0] > draft.dateRange[1]) {
    ElMessage.warning('开始日期不能晚于结束日期')
    return
  }
  Object.assign(applied, {
    project: draft.project,
    ship: draft.ship,
    area: draft.area,
    method: draft.method,
    granularity: draft.granularity,
    dateRange: [draft.dateRange[0], draft.dateRange[1]]
  })
  drill.value = null
  page.value = 1
  if (!scoped.value.length) ElMessage.warning('当前条件下没有记录，请调整筛选')
  nextTick(redrawAll)
}

function resetFilters() {
  const d = defaults(rows.value)
  Object.assign(draft, { project: '', ship: '', area: '', method: '', granularity: 'day', dateRange: d.range })
  applyFilters()
}

/* ---------------------------------------------------------------- 报告/导出 */

function fmt(v, d) {
  const n = Number(v) || 0
  return n.toLocaleString('zh-CN', { minimumFractionDigits: d === undefined ? 1 : d, maximumFractionDigits: d === undefined ? 1 : d })
}
function num(v, d) {
  const n = Number(v) || 0
  return n.toLocaleString('zh-CN', { minimumFractionDigits: d === undefined ? 0 : d, maximumFractionDigits: d === undefined ? 0 : d })
}
function fmtCard(c) {
  return c.key === 'volume' ? num(c.value) : fmt(c.value, 1)
}
function qClass(q) {
  return { 正常: 'ok', 断档: 'warn', 时段重叠: 'warn', 重复来源: 'bad' }[q] || 'ok'
}

function csvCell(v) {
  const s = v === null || v === undefined ? '' : String(v)
  return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s
}

function exportCsv() {
  if (!perms.report) {
    ElMessage.warning('当前账号没有导出权限')
    return
  }
  const data = scoped.value
  const cols = [
    ['船舶', (r) => r.shipName], ['作业日期', (r) => r.statDate], ['班次', (r) => r.shift],
    ['工程', (r) => r.projectName], ['作业区', (r) => r.workArea], ['工法', (r) => r.method],
    ['施工(h)', (r) => r.workHours], ['运转(h)', (r) => r.runningHours], ['等待(h)', (r) => r.standbyHours],
    ['有效挖方(m³)', (r) => r.volume], ['燃油(L)', (r) => r.fuelQty], ['电耗(kWh)', (r) => r.powerQty],
    ['计量方法', (r) => r.volumeMethod], ['量方凭证', (r) => r.volumeVoucher],
    ['油来源', (r) => r.fuelSource], ['电来源', (r) => r.powerSource],
    ['质量标识', (r) => r.quality], ['核验结果', (r) => r.verify], ['核验人', (r) => r.verifyBy], ['核验时间', (r) => r.verifyAt]
  ]
  const head = [
    ['报表', '挖泥船作业效率分析明细'],
    ['统计区间', applied.dateRange[0] + ' ~ ' + applied.dateRange[1]],
    ['筛选条件', report.value.filterText],
    ['计算版本', CALC_VERSION],
    ['生成时间', nowStamp()],
    ['记录数', String(data.length)]
  ]
  const csv = [].concat(
    head.map((r) => r.map(csvCell).join(',')),
    [],
    [cols.map((c) => c[0]).join(',')],
    data.map((row) => cols.map((c) => csvCell(c[1](row))).join(','))
  ).join('\r\n')
  const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = '挖泥船作业效率明细_' + applied.dateRange[1] + '.csv'
  a.click()
  URL.revokeObjectURL(a.href)
  ElMessage.success('已生成 CSV（' + data.length + ' 行）')
}

/* ---------------------------------------------------------------- 核对抽屉 */

const verifyOpen = ref(false)
const reportOpen = ref(false)
const rawOpen = ref(false)
const rawRow = ref(null)
const note = ref('')
const picked = reactive({})

const pendingRows = computed(() => scoped.value.filter((r) => r.verify !== '已核验'))
const verifiedCount = computed(() => scoped.value.length - pendingRows.value.length)
const anomalyCount = computed(() => scoped.value.filter((r) => r.quality !== '正常').length)
const pickedCount = computed(() => Object.keys(picked).filter((k) => picked[k]).length)
const allPicked = computed(() => pendingRows.value.length > 0 && pendingRows.value.every((r) => picked[r.statNo]))

const verifyGroups = computed(() => {
  const map = new Map()
  scoped.value.forEach((r) => {
    const key = r.shipName + '__' + r.projectName
    if (!map.has(key)) {
      map.set(key, { key, shipName: r.shipName, projectName: r.projectName, period: '', records: [] })
    }
    map.get(key).records.push(r)
  })
  const arr = Array.from(map.values())
  arr.forEach((g) => {
    g.records.sort((a, b) => (a.statDate + a.startTime).localeCompare(b.statDate + b.startTime))
    const first = g.records[0]
    const last = g.records[g.records.length - 1]
    g.period = g.records.length + ' 个班次 · ' + first.statDate + ' ~ ' + last.statDate
  })
  return arr
})

function openVerify() {
  Object.keys(picked).forEach((k) => delete picked[k])
  note.value = ''
  pendingRows.value.forEach((r) => {
    if (r.quality === '正常') picked[r.statNo] = true
  })
  verifyOpen.value = true
}

function toggleAll(v) {
  pendingRows.value.forEach((r) => { picked[r.statNo] = !!v })
}

function doConfirm(status) {
  if (!perms.verify) {
    ElMessage.warning('当前账号没有核验权限')
    return
  }
  const codes = Object.keys(picked).filter((k) => picked[k])
  if (!codes.length) {
    ElMessage.warning('请先勾选要处理的记录')
    return
  }
  confirmRecords(codes, status, note.value)
  rows.value = allRows().slice()
  Object.keys(picked).forEach((k) => delete picked[k])
  note.value = ''
  if (status === '已核验') ElMessage.success('已核验 ' + codes.length + ' 条，纳入报告有效样本')
  else ElMessage.warning('已标记 ' + codes.length + ' 条为存疑，未纳入报告')
}

function openRaw(row) {
  rawRow.value = row
  rawOpen.value = true
}

/* ------------------------------------------------------------------ 生命周期 */

async function load() {
  try {
    await ensureLoaded()
  } catch (e) { /* 无后端时留空态 */ }
  rows.value = allRows().slice()
  opts.value = optionsOf(rows.value)
  const d = defaults(rows.value)
  Object.assign(draft, { project: '', ship: '', area: '', method: '', granularity: 'day', dateRange: d.range })
  Object.assign(applied, {
    project: '', ship: '', area: '', method: '', granularity: 'day', dateRange: [d.range[0], d.range[1]]
  })
  asOf.value = dataAsOf(rows.value)
  loading.value = false
  await nextTick()
  redrawAll()
}

function onResize() {
  Object.keys(insts).forEach((k) => { if (insts[k] && !insts[k].isDisposed()) insts[k].resize() })
}

watch([trend, chartMode], async () => { await nextTick(); drawTrend() })
watch(dur, async () => { await nextTick(); drawDur() })
watch(bench, async () => { if (tab.value === 'compare') { await nextTick(); drawBench() } })
watch(tab, async () => { await nextTick(); if (tab.value === 'compare') drawBench() })
watch(tableRows, () => {
  const maxPage = Math.max(1, Math.ceil(tableRows.value.length / pageSize.value))
  if (page.value > maxPage) page.value = maxPage
})

onMounted(() => {
  load()
  window.addEventListener('resize', onResize)
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', onResize)
  Object.keys(insts).forEach((k) => { if (insts[k] && !insts[k].isDisposed()) insts[k].dispose() })
})
</script>

<style scoped>
.dr-page { padding-bottom: 24px; }
.crumb { font-size: 12px; color: #8a99ad; margin-bottom: 10px; }
.crumb :deep(.el-breadcrumb__inner) { color: #8a99ad; font-weight: 400; }
.crumb :deep(.el-breadcrumb__item:last-child .el-breadcrumb__inner) { color: var(--brand); }

.page-head { display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: 12px; }
.page-head h3 { margin: 0; font-size: 18px; color: var(--brand-deep); font-weight: 700; }
.page-head .sub { margin-top: 5px; font-size: 12px; color: #7a8798; }
.page-head .sub .dot { margin: 0 6px; color: #c3cfdf; }
.head-actions { display: flex; gap: 8px; }

.filter-panel { padding: 12px 14px 8px; margin-bottom: 10px; }
.f-form { display: flex; flex-wrap: wrap; align-items: flex-start; }
.f-form :deep(.el-form-item) { margin-right: 10px; margin-bottom: 8px; }
.f-form :deep(.el-form-item__label) { padding-right: 6px; font-size: 12px; color: #5b6b81; }
.f-actions { margin-left: auto; display: flex; gap: 8px; }
.filter-tip { font-size: 12px; color: #7a8798; padding: 2px 0 4px; display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
.tag-default { font-size: 10px; color: #3f7ad6; background: #eef5ff; border: 1px solid #c5daf7; border-radius: 3px; padding: 0 5px; line-height: 16px; }
.filter-tip .dirty { color: #b88230; }
.filter-tip .muted { margin-left: auto; color: #9aa7ba; }

.cards { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 10px; margin-bottom: 12px; }
.mcard {
  background: #fff; border-radius: 6px; padding: 12px 14px 10px; cursor: pointer;
  box-shadow: 0 1px 4px rgba(16, 68, 145, .06); border-top: 3px solid #006fff;
  transition: box-shadow .15s, transform .15s; position: relative;
}
.mcard:hover { box-shadow: 0 4px 14px rgba(16, 68, 145, .13); }
.mcard.on { box-shadow: 0 0 0 1px rgba(0, 111, 255, .35), 0 4px 14px rgba(16, 68, 145, .13); }
.mcard.blue { border-top-color: #4b89ff; }
.mcard.green { border-top-color: #01b27b; }
.mcard.warn { border-top-color: #fac459; }
.mcard.violet { border-top-color: #7c6cf0; }
.mcard.cyan { border-top-color: #17b3c9; }
.mcard-head { display: flex; align-items: center; justify-content: space-between; }
.mcard-label { font-size: 12px; color: #5b6b81; }
.mcard-i {
  width: 15px; height: 15px; border-radius: 50%; border: 1px solid #c3d2e6; color: #8aa0bf;
  font-size: 10px; font-style: italic; line-height: 13px; text-align: center; font-family: Georgia, serif;
}
.mcard-value { margin-top: 6px; font-size: 24px; font-weight: 700; color: #1845a0; line-height: 1.15; }
.mcard-value small { font-size: 11px; font-weight: 400; color: #8aa0bf; margin-left: 3px; }
.mcard-sub { margin-top: 4px; font-size: 11px; color: #9aa7ba; line-height: 1.55; white-space: nowrap; }
.mcard-detail {
  margin-top: 8px; border-top: 1px dashed #e6edf7; padding-top: 7px; font-size: 11px; color: #5b6b81;
}
.mcard-detail > div { display: flex; gap: 8px; padding: 2px 0; }
.mcard-detail b { flex: 0 0 52px; color: #8a99ad; font-weight: 500; }
.mcard-detail span { color: #43536b; word-break: break-all; }
.mcard-note { color: #9aa7ba !important; border-top: 1px dotted #eef1f6; padding-top: 4px; margin-top: 2px; }
.mcard-detail .mcard-note { display: block; }

.mid { display: flex; gap: 12px; margin-bottom: 12px; }
.chart-panel { flex: 1 1 60%; min-width: 0; }
.dur-panel { flex: 0 0 35%; min-width: 320px; }
.chart-head { display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: 2px; }
.chart-head b { font-size: 13px; color: var(--brand-deep); }
.chart-head .muted { font-size: 11px; margin-left: 8px; color: #9aa7ba; }
.chart { height: 256px; width: 100%; }
.chart.bench { height: 250px; }
.seg-mini { display: inline-flex; border: 1px solid #dbe4f0; border-radius: 4px; overflow: hidden; }
.seg-mini button {
  border: 0; background: #fff; color: #43536b; font-size: 12px; padding: 5px 12px; cursor: pointer;
}
.seg-mini button.on { background: var(--brand); color: #fff; }
.dur-foot { display: flex; gap: 14px; font-size: 11px; color: #5b6b81; padding: 0 2px 4px; flex-wrap: wrap; }
.dur-foot i { display: inline-block; width: 8px; height: 8px; border-radius: 2px; margin-right: 4px; }
.dot-run { background: #006fff; }
.dot-wait { background: #fac459; }

.tabs-panel { padding: 10px 14px 12px; margin-bottom: 12px; }
.seg-row { display: flex; align-items: center; gap: 8px; border-bottom: 1px solid #eef1f6; padding-bottom: 9px; }
.seg {
  border: 1px solid #dbe4f0; background: #fff; color: #43536b; border-radius: 4px;
  padding: 6px 16px; font-size: 13px; cursor: pointer;
}
.seg.on { background: var(--brand); border-color: var(--brand); color: #fff; }
.tab-note { margin-left: auto; font-size: 11px; color: #9aa7ba; text-align: right; }
.tab-body { padding-top: 10px; }
.insight-row { display: flex; gap: 10px; }
.insight {
  flex: 1; background: #f8fbff; border: 1px solid #e6eefb; border-radius: 5px; padding: 9px 12px;
  display: flex; flex-direction: column; gap: 3px;
}
.insight-k { font-size: 11px; color: #7a8798; }
.insight b { font-size: 17px; color: var(--brand-deep); }
.insight .muted { font-size: 11px; color: #9aa7ba; }
.example-panel {
  margin-top: 10px; border: 1px dashed #c5daf7; background: #fbfdff; border-radius: 5px;
  padding: 8px 12px; font-size: 12px; color: #5b6b81; line-height: 1.7;
}
.ex-badge {
  display: inline-block; font-size: 10px; color: #b88230; background: #fdf6ec; border: 1px solid #f3d19e;
  border-radius: 3px; padding: 0 5px; margin-right: 6px; line-height: 16px;
}

.compare-wrap { display: flex; gap: 14px; }
.compare-chart-wrap { flex: 1; min-width: 0; }
.group-notes { flex: 0 0 300px; }
.gn-title { font-size: 12px; font-weight: 700; color: var(--brand-deep); margin-bottom: 6px; }
.gn-item { border-left: 3px solid #01b27b; background: #f9fbfe; padding: 6px 9px; margin-bottom: 7px; border-radius: 0 4px 4px 0; }
.gn-item.warn { border-left-color: #fac459; background: #fffdf7; }
.gn-head { font-size: 12px; color: #43536b; font-weight: 600; }
.gn-meta { font-size: 11px; color: #7a8798; margin-top: 2px; }
.gn-reason { font-size: 11px; color: #9aa7ba; margin-top: 3px; line-height: 1.5; }
.bench-list { margin-top: 10px; border-top: 1px solid #eef1f6; }
.bench-list-head, .bench-line {
  display: grid; grid-template-columns: 1.3fr 1fr 1.6fr .8fr .8fr .7fr .8fr;
  gap: 8px; padding: 7px 6px; font-size: 12px; align-items: center;
}
.bench-list-head { color: #7a8798; font-size: 11px; background: #f8fbff; }
.bench-line { border-top: 1px dashed #eef1f6; cursor: pointer; color: #43536b; }
.bench-line:hover { background: #f7faff; }
.bench-line .strong { color: #1845a0; font-weight: 700; }
.bench-line .up { color: #34a06b; }
.bench-line .down { color: #c45656; }

.energy-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; }
.etile { border: 1px solid #e6eefb; border-radius: 6px; padding: 12px 14px; background: #fbfdff; }
.etile.warn { border-color: #f3d19e; background: #fffdf7; }
.etile-k { font-size: 12px; color: #5b6b81; }
.etile-v { margin-top: 5px; font-size: 23px; font-weight: 700; color: #1845a0; }
.etile-v.small { font-size: 19px; margin-top: 2px; }
.etile-v small { font-size: 11px; color: #8aa0bf; font-weight: 400; }
.etile-m { margin-top: 6px; font-size: 11px; color: #7a8798; }
.etile-s { margin-top: 3px; font-size: 11px; color: #9aa7ba; }
.cost-warn { display: block; color: #b88230; margin-top: 3px; }
.energy-note { margin-top: 10px; font-size: 12px; color: #7a8798; line-height: 1.7; background: #f8fbff; padding: 8px 12px; border-radius: 5px; }
.energy-note b { color: #43536b; margin-right: 8px; }

.list-panel { padding: 10px 14px 8px; }
.list-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px; gap: 8px; }
.list-title { display: flex; align-items: baseline; gap: 10px; }
.list-title b { font-size: 13px; color: var(--brand-deep); }
.list-title .muted { font-size: 11px; color: #9aa7ba; }
.drill-bar { display: flex; align-items: center; gap: 8px; }
.drill-chip { font-size: 12px; color: #3f7ad6; background: #eef5ff; border: 1px solid #c5daf7; border-radius: 3px; padding: 2px 7px; }
.drill-chip i { font-style: normal; cursor: pointer; margin-left: 5px; color: #7a8798; }
.dr-table :deep(th.el-table__cell) { background: #f5f9ff; color: #3f5670; font-weight: 600; }
.dr-table :deep(.el-table__cell) { padding: 7px 0; }
.dr-table :deep(.el-table__row) { cursor: pointer; }
.ship-cell { font-size: 12px; color: #1f2d3d; }
.tiny { font-size: 10px; color: #9aa7ba; margin-top: 1px; }
.slash { color: #c3cfdf; margin: 0 4px; }
.run { color: #006fff; font-weight: 600; }
.wait { color: #b88230; }
.qtag { font-size: 11px; line-height: 18px; padding: 0 6px; border-radius: 3px; border: 1px solid transparent; white-space: nowrap; }
.qtag.ok { color: #34a06b; background: #eefaf3; border-color: #c9ecd8; }
.qtag.warn { color: #b88230; background: #fdf6ec; border-color: #f3d19e; }
.qtag.bad { color: #c45656; background: #fef0f0; border-color: #f6c6c6; }
.vtag { font-size: 11px; line-height: 18px; padding: 0 5px; border-radius: 3px; }
.vtag.ok { color: #34a06b; background: #eefaf3; }
.vtag.wait { color: #b88230; background: #fdf6ec; }
.vtag.bad { color: #c45656; background: #fef0f0; }
.pager { display: flex; align-items: center; justify-content: space-between; padding: 10px 0 4px; }
.pager .muted { font-size: 11px; }

.readonly-tip { font-size: 12px; color: #b88230; background: #fdf6ec; border: 1px solid #f3d19e; border-radius: 4px; padding: 6px 10px; margin: 6px 0; }
.empty { text-align: center; color: #9aa7ba; font-size: 12px; padding: 26px 0; }

/* 报告 */
.rep-banner { border-left: 4px solid var(--brand); padding: 4px 0 4px 10px; margin-bottom: 10px; }
.rep-title { font-size: 16px; font-weight: 700; color: var(--brand-deep); }
.rep-meta { font-size: 11px; color: #8a99ad; margin-top: 3px; }
.rep-grid { display: grid; grid-template-columns: .9fr 1.5fr .8fr; gap: 8px 12px; background: #f8fbff; border-radius: 5px; padding: 10px 12px; }
.rep-grid > div { display: flex; gap: 6px; font-size: 12px; color: #43536b; }
.rep-grid b { flex: 0 0 60px; color: #8a99ad; font-weight: 500; }
.rep-sec { margin-top: 12px; }
.rep-sec-t { font-size: 12px; font-weight: 700; color: var(--brand-deep); border-left: 3px solid var(--brand); padding-left: 7px; margin-bottom: 7px; }
.rep-cards { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
.rep-card { border: 1px solid #e6eefb; border-radius: 5px; padding: 7px 10px; display: flex; flex-direction: column; gap: 2px; }
.rep-card span { font-size: 11px; color: #7a8798; }
.rep-card b { font-size: 16px; color: #1845a0; }
.rep-card small { font-size: 10px; color: #8aa0bf; font-weight: 400; }
.rep-missing { margin: 0; padding-left: 18px; font-size: 12px; color: #b88230; line-height: 1.8; }
.ok-line { font-size: 12px; color: #34a06b; }
.rep-example { font-size: 12px; color: #5b6b81; background: #fbfdff; border: 1px dashed #c5daf7; border-radius: 5px; padding: 8px 12px; line-height: 1.7; }

/* 核对抽屉 */
.v-wrap { display: flex; flex-direction: column; height: 100%; }
.v-intro { display: flex; justify-content: space-between; gap: 12px; }
.v-intro b { font-size: 13px; color: var(--brand-deep); }
.v-intro .muted { font-size: 11px; color: #9aa7ba; margin-top: 3px; max-width: 600px; }
.v-stat { display: flex; gap: 12px; font-size: 12px; color: #5b6b81; white-space: nowrap; }
.v-stat b { color: #1845a0; font-size: 14px; }
.v-stat b.bad { color: #c45656; }
.v-filter-note { margin-top: 8px; font-size: 11px; color: #7a8798; background: #f8fbff; border-radius: 4px; padding: 5px 9px; }
.v-tools { display: flex; align-items: center; gap: 10px; margin: 9px 0; flex-wrap: wrap; }
.v-tools .muted { font-size: 11px; }
.v-groups { flex: 1; overflow: auto; padding-right: 2px; }
.v-group { margin-bottom: 10px; border: 1px solid #e6eefb; border-radius: 6px; overflow: hidden; }
.v-g-head { display: flex; align-items: center; gap: 10px; background: #f5f9ff; padding: 7px 10px; font-size: 12px; }
.v-g-ship { font-weight: 700; color: #1845a0; }
.v-g-proj { color: #43536b; }
.v-g-period { color: #7a8798; }
.v-g-count { margin-left: auto; color: #8aa0ad; font-size: 11px; }
.v-rec { display: grid; grid-template-columns: 30px 1fr 150px; gap: 8px; padding: 8px 10px; border-top: 1px dashed #eef1f6; background: #fff; }
.v-rec.bad { background: #fffafa; }
.v-check { padding-top: 2px; }
.v-line1 { font-size: 12px; color: #1f2d3d; }
.v-line1 b { color: #1845a0; }
.v-time { color: #5b6b81; margin-left: 8px; }
.v-line1 .next-day { font-size: 10px; color: #b88230; background: #fdf6ec; border-radius: 2px; padding: 0 4px; margin-left: 4px; }
.v-no { float: right; font-size: 10px; color: #9aa7ba; }
.v-line2 { font-size: 11px; color: #5b6b81; margin-top: 3px; }
.v-line2 b { color: #1f2d3d; }
.v-line3 { font-size: 11px; color: #8a99ad; margin-top: 2px; }
.v-qnote { color: #b88230; margin-left: 8px; }
.v-side { display: flex; flex-direction: column; align-items: flex-end; gap: 4px; }
.v-by { font-size: 10px; color: #9aa7ba; }

/* 原始记录 */
.raw-head { display: flex; align-items: center; gap: 10px; padding-bottom: 8px; border-bottom: 1px solid #eef1f6; }
.raw-head b { font-size: 15px; color: var(--brand-deep); }
.raw-head span { font-size: 11px; color: #9aa7ba; }
.raw-sec { margin: 12px 0 4px; font-size: 12px; font-weight: 700; color: var(--brand-deep); border-left: 3px solid var(--brand); padding-left: 7px; }
.raw-row { display: flex; gap: 10px; padding: 6px 0; border-bottom: 1px dashed #eef1f6; font-size: 12px; line-height: 1.55; }
.raw-row b { flex: 0 0 108px; color: #7a8798; font-weight: 500; }
.raw-row span { color: #1f2d3d; }

@media (max-width: 1440px) {
  .cards { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .energy-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
</style>
