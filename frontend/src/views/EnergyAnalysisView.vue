<template>
  <div class="page-wrap energy-page">
    <el-breadcrumb separator="›" class="crumb">
      <el-breadcrumb-item>航道养护尺度动态管理</el-breadcrumb-item>
      <el-breadcrumb-item>船舶智能机务管理</el-breadcrumb-item>
      <el-breadcrumb-item>船舶能耗分析与对标</el-breadcrumb-item>
    </el-breadcrumb>

    <div class="page-head">
      <div>
        <h3>船舶能耗分析与对标</h3>
        <p class="sub">
          按单船口径汇总燃油与用电，区分实际值、缺测与需复核点；同类对标给出基准与偏差，节能建议交授权人员确认；计量记录与报告全程留痕。
        </p>
      </div>
      <div class="head-actions">
        <el-button :loading="busy" @click="doQuery"><el-icon><Search /></el-icon>查询</el-button>
        <el-button type="primary" :loading="busy" @click="makeReport"><el-icon><Document /></el-icon>生成报告</el-button>
      </div>
    </div>

    <div class="tabs-head">
      <button
        v-for="t in TABS"
        :key="t.key"
        class="tab-btn"
        :class="{ active: tab === t.key }"
        @click="switchTab(t.key)"
      >{{ t.name }}</button>
      <span class="tabs-hint">当前：{{ currentTabName }} · {{ a.period.name }}</span>
    </div>

    <div class="panel filter-panel">
      <el-form inline class="filter-form" @submit.prevent>
        <el-form-item label="船舶">
          <el-select v-model="filters.shipId" clearable placeholder="全部船舶" style="width: 178px">
            <el-option v-for="s in ships" :key="s.id" :label="s.name" :value="s.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="能源种类">
          <el-select v-model="filters.energy" style="width: 130px">
            <el-option label="全部能源" value="" />
            <el-option v-for="e in ENERGY_TYPES" :key="e.key" :label="e.name" :value="e.key" />
          </el-select>
        </el-form-item>
        <el-form-item label="统计期">
          <el-select v-model="filters.period" style="width: 210px">
            <el-option v-for="p in PERIODS" :key="p.key" :label="p.name" :value="p.key" />
          </el-select>
        </el-form-item>
        <el-form-item label="航线/作业区">
          <el-select v-model="filters.route" clearable placeholder="全部" style="width: 186px">
            <el-option v-for="r in ROUTES" :key="r" :label="r" :value="r" />
          </el-select>
        </el-form-item>
        <el-form-item label="工况">
          <el-select v-model="filters.workType" clearable placeholder="全部" style="width: 118px">
            <el-option v-for="w in WORK_TYPES" :key="w" :label="w" :value="w" />
          </el-select>
        </el-form-item>
        <el-form-item label="统计粒度">
          <el-radio-group v-model="filters.granularity" size="small">
            <el-radio-button v-for="g in GRANULARITY" :key="g.key" :value="g.key">{{ g.name }}</el-radio-button>
          </el-radio-group>
        </el-form-item>
        <div class="filter-meta">
          <span class="meta-item"><span class="meta-label">数据截止</span>{{ a.notes.cutoff }}</span>
          <span class="meta-item"><span class="meta-label">有效记录</span>{{ a.kpis.validRecords }} 条</span>
          <span class="meta-item"><span class="meta-label">能源</span>{{ filters.energy ? ENERGY_NAME[filters.energy] : '全部' }}</span>
        </div>
      </el-form>
    </div>

    <!-- 单船分析 -->
    <div v-show="tab === 'single'" class="tab-body">
      <div class="kpi-row">
        <div class="kpi-card">
          <span class="kpi-label">燃油总量</span>
          <div class="kpi-val"><b>{{ fmt(a.kpis.fuelTotal) }}</b><em>L</em></div>
          <span class="kpi-sub">计量范围：{{ a.notes.scope }}</span>
          <span class="kpi-sub">数据截止 {{ a.notes.cutoff }} · {{ a.kpis.validRecords }} 条有效记录</span>
        </div>
        <div class="kpi-card">
          <span class="kpi-label">用电总量</span>
          <div class="kpi-val"><b>{{ fmt(a.kpis.powerTotal) }}</b><em>kWh</em></div>
          <span class="kpi-sub">计量范围：{{ a.notes.scope }}</span>
          <span class="kpi-sub">数据截止 {{ a.notes.cutoff }} · 需复核与待核验记录未计入</span>
        </div>
        <div class="kpi-card">
          <span class="kpi-label">所选强度值</span>
          <div class="kpi-val">
            <b>{{ a.kpis.intensity === null ? '—' : fmt(a.kpis.intensity, 3) }}</b>
            <em>{{ a.kpis.intensityUnit }}</em>
          </div>
          <span class="kpi-sub">{{ a.kpis.intensityLabel }} · 作业量 {{ fmt(a.kpis.workVolume) }} m³ / 航程 {{ fmt(a.kpis.distance, 1) }} n mile</span>
          <span class="kpi-sub">有效记录 {{ a.kpis.validRecords }} 条（需复核 {{ a.kpis.reviewCount }} 条）</span>
        </div>
        <div class="kpi-card" :class="{ warn: a.kpis.coverage < 0.9 }">
          <span class="kpi-label">数据覆盖率</span>
          <div class="kpi-val"><b>{{ pct(a.kpis.coverage) }}</b><em>%</em></div>
          <span class="kpi-sub">已覆盖 {{ a.kpis.covered }} / {{ a.kpis.expected }} 个{{ granName }}分桶</span>
          <span class="kpi-sub">缺测分桶不计入强度，需复核 {{ a.kpis.reviewCount }} 条</span>
        </div>
      </div>

      <div class="panel main-panel">
        <div class="panel-head">
          <div>
            <h4>能耗趋势（{{ a.trend.unit }}）</h4>
            <span class="hint">按{{ granName }}分桶；悬停查看时间、数值、单位与计量来源</span>
          </div>
          <div class="legend">
            <span class="lg lg-actual">实际值</span>
            <span class="lg lg-missing">缺测区间</span>
            <span class="lg lg-review">需复核点</span>
          </div>
        </div>
        <div ref="trendEl" class="chart chart-trend"></div>
        <div class="chart-foot">
          <span>缺测：该分桶无有效计量记录（不计入总量，覆盖率为 0 的部分）。</span>
          <span>需复核：存在读数回零、时间重叠或单位不明记录，已排除出总量。</span>
        </div>
      </div>
    </div>

    <!-- 同类对标 -->
    <div v-show="tab === 'bench'" class="tab-body">
      <div class="bench-grid">
        <aside class="panel bench-side">
          <h4>比较条件</h4>
          <el-form label-position="top" size="small" class="bench-form">
            <el-form-item label="比较组">
              <el-select v-model="benchFilters.group">
                <el-option v-for="g in BENCH_GROUPS" :key="g.key" :label="g.name" :value="g.key" />
              </el-select>
            </el-form-item>
            <el-form-item label="统计期">
              <el-select v-model="filters.period">
                <el-option v-for="p in PERIODS" :key="p.key" :label="p.name" :value="p.key" />
              </el-select>
            </el-form-item>
            <el-form-item label="基准方法">
              <el-select v-model="benchFilters.method">
                <el-option v-for="m in BENCH_METHODS" :key="m.key" :label="m.name" :value="m.key" />
              </el-select>
            </el-form-item>
            <el-form-item label="归一化指标">
              <el-select v-model="benchFilters.metric">
                <el-option v-for="m in NORM_METRICS" :key="m.key" :label="m.name" :value="m.key" />
              </el-select>
            </el-form-item>
          </el-form>
          <div class="side-target">
            <span class="side-label">目标船</span>
            <b>{{ b.target.name }}</b>
            <span class="side-sub">{{ b.target.type }} · {{ b.target.tonnage }} t</span>
            <span class="side-sub">{{ b.groupLabel }}</span>
          </div>
          <p class="side-note">基准样本不含目标船自身；样本不足时只保留单船结果，不出对标结论。</p>
        </aside>

        <section class="bench-main">
          <div class="panel bench-summary">
            <div class="sum-item">
              <span class="sum-label">样本数量</span>
              <b class="sum-val">{{ b.usable }} / {{ b.sampleCount }}</b>
              <em class="sum-note">可用 {{ b.usable }} 艘 · 统计口径要求 ≥ {{ b.minSamples }} 艘</em>
            </div>
            <div class="sum-item">
              <span class="sum-label">基准</span>
              <b class="sum-val">{{ b.baseline === null ? '未确定' : fmt(b.baseline, 3) + ' ' + b.unit }}</b>
              <em class="sum-note">{{ b.methodLabel }} · 不含目标船</em>
            </div>
            <div class="sum-item">
              <span class="sum-label">目标船偏差</span>
              <b class="sum-val" :class="b.deviation > 0 ? 'c-danger' : 'c-ok'">
                {{ b.deviation === null ? '—' : (b.deviation > 0 ? '+' : '') + pct(b.deviation) + '%' }}
              </b>
              <em class="sum-note">{{ b.sufficient ? '按基准比较，正值为偏高' : '样本不足，仅供参考' }}</em>
            </div>
            <div class="sum-item wide">
              <span class="sum-label">适用条件</span>
              <ul class="cond-list">
                <li v-for="(c, i) in b.applicable" :key="i">{{ c }}</li>
              </ul>
            </div>
          </div>

          <el-alert
            v-if="!b.sufficient"
            class="bench-alert"
            type="warning"
            :closable="false"
            show-icon
            title="样本不足，未生成对标结论"
          >
            <div v-for="(m, i) in b.missing" :key="i" class="alert-line">{{ m }}</div>
            <div class="alert-single">
              已保留单船结果：{{ b.single.shipName }} ·
              {{ b.single.value === null ? '单位指标不适用' : fmt(b.single.value, 3) + ' ' + b.single.unit }}
              （{{ b.single.note }}）
            </div>
          </el-alert>

          <div v-if="b.usable > 0" class="panel chart-panel">
            <div class="panel-head">
              <div>
                <h4>同组能耗强度对比（{{ b.unit }}）</h4>
                <span class="hint">按强度升序排列；红色为目标船，虚线为基准线。点击样本查看统计期间、船型、工况与作业量。</span>
              </div>
            </div>
            <div ref="benchEl" class="chart chart-bench"></div>
          </div>
          <div v-else class="panel chart-panel chart-empty">
            <el-empty description="当前比较条件下没有可用样本（有样本但作业量/航程为 0 时指标不适用），未生成对标图" :image-size="64" />
          </div>

          <div v-if="b.suggestions.length" class="panel sug-panel">
            <div class="panel-head">
              <div>
                <h4>节能建议</h4>
                <span class="hint">按偏高工况列出差异证据与建议动作；节能潜力为估算值，须由授权人员确认后方可作为核算依据。</span>
              </div>
              <span class="sug-perm">{{ canReview ? '当前账号可确认建议' : '当前账号无确认权限，仅可查看' }}</span>
            </div>
            <div v-for="s in b.suggestions" :key="s.id" class="sug-card">
              <div class="sug-top">
                <span class="sug-work">偏高工况：{{ s.workType }}</span>
                <el-tag v-if="s.state === 'confirmed'" type="success" size="small" effect="plain">已确认</el-tag>
                <el-tag v-else type="warning" size="small" effect="plain">待确认</el-tag>
                <span v-if="s.state === 'confirmed'" class="sug-by">{{ s.confirmedBy }} · {{ s.confirmedAt }}</span>
              </div>
              <div class="sug-row">
                <span class="sug-key">差异证据</span>
                <span class="sug-val">{{ s.evidence }}</span>
              </div>
              <div class="sug-row">
                <span class="sug-key">建议动作</span>
                <span class="sug-val">{{ s.action }}</span>
              </div>
              <div class="sug-row">
                <span class="sug-key">节能潜力</span>
                <span class="sug-val">
                  <b class="sug-save">{{ fmt(s.saving.value) }} {{ s.saving.unit }}</b>
                  <span class="sug-basis">{{ s.saving.basis }}</span>
                  <span class="sug-limit">限制：{{ s.saving.limit }}</span>
                </span>
              </div>
              <div class="sug-foot">
                <el-button
                  v-if="canReview && s.state !== 'confirmed'"
                  size="small"
                  type="primary"
                  plain
                  @click="onConfirmSuggestion(s)"
                >确认节能潜力</el-button>
                <span v-else-if="s.state === 'confirmed'" class="muted">已由授权人员确认，可作为节能核算依据</span>
                <span v-else class="muted">需授权人员确认</span>
              </div>
            </div>
          </div>
          <div v-else class="panel empty-panel">
            当前比较条件下未生成节能建议：样本不足或本船强度未高于基准。
          </div>
        </section>
      </div>
    </div>

    <!-- 能耗明细 -->
    <div v-show="tab === 'ledger'" class="tab-body">
      <div class="panel ledger-tools">
        <div class="tools-left">
          <el-button v-if="canReview" type="primary" @click="openRegister">
            <el-icon><Plus /></el-icon>登记计量记录
          </el-button>
          <el-button @click="doRecalc"><el-icon><Refresh /></el-icon>重新计算</el-button>
          <span class="muted">共 {{ led.total }} 条 · 需复核 {{ led.reviewCount }} 条 · 待核验 {{ led.pendingCount }} 条</span>
        </div>
        <div class="tools-right muted">
          报告草稿：{{ draft ? draft.at + ' 更新' : '未生成' }}
        </div>
      </div>

      <div class="panel main-panel">
        <el-table
          :data="pagedRows"
          size="small"
          height="calc(100vh - 500px)"
          class="ledger-table"
          empty-text="当前筛选条件下暂无计量记录"
          @row-click="openDetail"
        >
          <el-table-column prop="shipName" label="船舶" width="150" fixed />
          <el-table-column prop="range" label="时间区间" width="190" />
          <el-table-column prop="energy" label="能源类型" width="96" />
          <el-table-column label="计量值" width="130" align="right">
            <template #default="{ row }">
              <b>{{ fmt(row.qty) }}</b> <span class="unit">{{ row.unit || '单位不明' }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="source" label="来源" width="124" />
          <el-table-column prop="caliber" label="计量口径" min-width="180" show-overflow-tooltip />
          <el-table-column prop="workVolumeText" label="作业量" width="120" align="right" />
          <el-table-column label="核验状态" width="104">
            <template #default="{ row }">
              <el-tag size="small" :type="STATUS[row.status].type" effect="plain">{{ row.statusText }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="76">
            <template #default="{ row }">
              <el-button link type="primary" size="small" @click.stop="openDetail(row)">下钻</el-button>
            </template>
          </el-table-column>
        </el-table>
        <div class="pager">
          <el-pagination
            v-model:current-page="page"
            :page-size="pageSize"
            :total="led.rows.length"
            layout="total, prev, pager, next"
            small
          />
        </div>
      </div>

      <div class="panel">
        <div class="panel-head">
          <div>
            <h4>档案化报告</h4>
            <span class="hint">记录筛选条件、比较条件、基准版本与排除原因，报告结论可回溯到当次数据口径。</span>
          </div>
        </div>
        <el-table :data="led.reports" size="small" empty-text="暂无归档报告">
          <el-table-column prop="no" label="报告编号" width="150" />
          <el-table-column prop="at" label="生成时间" width="140" />
          <el-table-column prop="by" label="生成人" width="100" />
          <el-table-column prop="scope" label="筛选条件" min-width="240" show-overflow-tooltip />
          <el-table-column prop="compare" label="比较条件" min-width="220" show-overflow-tooltip />
          <el-table-column prop="baselineVer" label="基准版本" min-width="200" show-overflow-tooltip />
          <el-table-column prop="excluded" label="排除原因" min-width="220" show-overflow-tooltip />
          <el-table-column label="操作" width="76">
            <template #default="{ row }">
              <el-button link type="primary" size="small" @click="openReport(row)">查看</el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <div class="panel demo-panel">
        <div class="panel-head">
          <div>
            <h4>出图样例</h4>
            <span class="hint">用于说明强度计算与对标偏差的取数方式。</span>
          </div>
          <el-tag type="info" effect="plain" size="small">{{ sample.label }}</el-tag>
        </div>
        <div class="demo-body">
          <div class="demo-item"><span>船舶</span><b>{{ sample.shipName }}</b><em>{{ sample.note }}</em></div>
          <div class="demo-item"><span>燃油消耗</span><b>{{ sample.fuel }} {{ sample.unit }}</b><em>期间用量</em></div>
          <div class="demo-item"><span>有效挖方</span><b>{{ fmt(sample.workVolume) }} {{ sample.volumeUnit }}</b><em>作业量口径</em></div>
          <div class="demo-item"><span>耗油强度</span><b>{{ sample.intensity.toFixed(2) }} {{ sample.unitIntensity }}</b><em>{{ sample.fuel }} ÷ {{ fmt(sample.workVolume) }} = {{ sample.intensity.toFixed(2) }}</em></div>
          <div class="demo-item"><span>对比基准</span><b>{{ sample.baseline.toFixed(2) }} {{ sample.unitIntensity }}</b><em>偏差 +{{ (sample.deviation * 100).toFixed(0) }}%</em></div>
        </div>
      </div>
    </div>

    <!-- 计量登记 -->
    <el-dialog v-model="regOpen" title="登记计量记录" width="680px" top="6vh" @closed="resetForm">
      <el-form label-width="112px" class="reg-form">
        <el-form-item label="船舶" required>
          <el-select v-model="form.shipId" style="width: 260px">
            <el-option v-for="s in ships" :key="s.id" :label="s.name + '（' + s.type + '）'" :value="s.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="能源类型" required>
          <el-select v-model="form.energy" style="width: 180px" @change="onEnergyChange">
            <el-option v-for="e in ENERGY_TYPES" :key="e.key" :label="e.name" :value="e.key" />
          </el-select>
        </el-form-item>
        <el-form-item label="计量区间" required>
          <el-date-picker
            v-model="form.range"
            type="daterange"
            value-format="YYYY-MM-DD"
            start-placeholder="起始日期"
            end-placeholder="结束日期"
            style="width: 300px"
          />
        </el-form-item>
        <el-form-item label="数据来源" required>
          <el-select v-model="form.source" style="width: 200px">
            <el-option v-for="s in SOURCES" :key="s" :label="s" :value="s" />
          </el-select>
        </el-form-item>
        <el-form-item label="计量方式" required>
          <el-radio-group v-model="form.method">
            <el-radio v-for="m in METHODS" :key="m.key" :value="m.key">{{ m.name }}</el-radio>
          </el-radio-group>
        </el-form-item>
        <template v-if="form.method === 'reading'">
          <el-form-item label="计量表标识" required>
            <el-input v-model="form.meterId" style="width: 240px" placeholder="例如 FT-SY501-01" />
          </el-form-item>
          <el-form-item label="起止读数" required>
            <div class="reading-row">
              <el-input-number v-model="form.startReading" :min="0" :controls="false" placeholder="起始读数" style="width: 150px" />
              <span class="reading-sep">→</span>
              <el-input-number v-model="form.endReading" :min="0" :controls="false" placeholder="终止读数" style="width: 150px" />
              <span class="reading-sum" :class="{ 'c-danger': readingReset }">
              {{ readingReset ? '终止读数小于起始读数，按回零处理' : '计量值 ' + fmt(formQty) + ' ' + form.unit }}
            </span>
            </div>
          </el-form-item>
        </template>
        <el-form-item label="单位" required>
          <el-select v-model="form.unit" style="width: 150px">
            <el-option v-for="u in UNITS" :key="u" :label="u" :value="u" />
          </el-select>
        </el-form-item>
        <el-form-item v-if="form.method === 'period'" label="计量值" required>
          <el-input-number v-model="form.qtyInput" :min="0" :controls="false" style="width: 160px" />
          <span class="unit">{{ form.unit }}</span>
        </el-form-item>
        <el-form-item label="来源编号" required>
          <el-input v-model="form.sourceNo" style="width: 240px" placeholder="加油单 / 抄表单 / 结算单编号" />
        </el-form-item>
        <el-form-item label="关联航次/作业">
          <div class="voyage-row">
            <el-input v-model="form.voyageNo" style="width: 170px" placeholder="航次号" />
            <el-select v-model="form.workType" style="width: 128px">
              <el-option v-for="w in WORK_TYPES" :key="w" :label="w" :value="w" />
            </el-select>
            <el-select v-model="form.route" clearable placeholder="航线/作业区" style="width: 180px">
              <el-option v-for="r in ROUTES" :key="r" :label="r" :value="r" />
            </el-select>
          </div>
        </el-form-item>
        <el-form-item label="附件">
          <el-input v-model="form.attachments" placeholder="例如 fuel-slip-20261124.pdf（逗号分隔）" />
        </el-form-item>
        <el-form-item label="核验提示">
          <div class="check-box" :class="{ empty: !formChecks.length }">
            <template v-if="formChecks.length">
              <div v-for="(c, i) in formChecks" :key="i" class="check-line" :class="c.level">
                <el-tag size="small" :type="c.level === 'review' ? 'danger' : 'warning'" effect="plain">
                  {{ c.level === 'review' ? '需复核' : '待核验' }}
                </el-tag>
                <span>{{ c.text }}</span>
              </div>
            </template>
            <span v-else class="muted">填写计量区间后自动做回零、时间重叠、单位与来源编号校核；提示项会随记录留痕。</span>
          </div>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-foot">原始字段与采集时间 {{ collectedNow }} 会一并留存，台账可追溯。</span>
        <el-button @click="regOpen = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="submitRecord">提交登记</el-button>
      </template>
    </el-dialog>

    <!-- 明细下钻 -->
    <el-drawer v-model="detailOpen" title="计量记录下钻" size="520px">
      <template v-if="detail">
        <div class="drill-head">
          <b>{{ detail.shipName }}</b>
          <el-tag size="small" :type="STATUS[detail.status].type" effect="plain">{{ detail.statusName }}</el-tag>
        </div>
        <el-descriptions :column="1" border size="small" class="drill-desc">
          <el-descriptions-item label="计量区间">{{ detail.from }}{{ detail.to !== detail.from ? ' ~ ' + detail.to : '' }}</el-descriptions-item>
          <el-descriptions-item label="能源类型">{{ detail.energyName }}</el-descriptions-item>
          <el-descriptions-item label="计量值">{{ fmt(detail.qty) }} {{ detail.unit || '单位不明' }}</el-descriptions-item>
          <el-descriptions-item label="数据来源">{{ detail.source }}</el-descriptions-item>
          <el-descriptions-item label="计量方式">{{ detail.methodName }}</el-descriptions-item>
          <el-descriptions-item v-for="r in detail.reads" :key="r.label" :label="r.label">{{ r.value }}</el-descriptions-item>
          <el-descriptions-item label="来源编号">{{ detail.sourceNo || '未填' }}</el-descriptions-item>
          <el-descriptions-item label="关联航次/作业">
            {{ detail.voyageNo || '—' }} · {{ detail.workType }} · {{ detail.route }}
          </el-descriptions-item>
          <el-descriptions-item label="作业量 / 航程">
            {{ detail.workVolume ? fmt(detail.workVolume) + ' m³' : '—' }} / {{ detail.distance ? fmt(detail.distance, 1) + ' n mile' : '—' }}
          </el-descriptions-item>
          <el-descriptions-item label="采集时间">{{ detail.collectedAt }}</el-descriptions-item>
          <el-descriptions-item label="附件">{{ detail.attachments || '无' }}</el-descriptions-item>
        </el-descriptions>
        <div class="drill-block">
          <h5>质控意见</h5>
          <div v-if="detail.checks.length" class="check-box">
            <div v-for="(c, i) in detail.checks" :key="i" class="check-line" :class="c.level">
              <el-tag size="small" :type="c.level === 'review' ? 'danger' : 'warning'" effect="plain">
                {{ c.level === 'review' ? '需复核' : '待核验' }}
              </el-tag>
              <span>{{ c.text }}</span>
            </div>
          </div>
          <p v-else class="muted">无异常，已纳入统计。</p>
          <p v-if="detail.note" class="drill-note">备注：{{ detail.note }}</p>
        </div>
        <div class="drill-block">
          <h5>原始字段（接口留存）</h5>
          <el-table :data="rawFields" size="small" border>
            <el-table-column prop="key" label="字段" width="150" />
            <el-table-column prop="value" label="值" />
          </el-table>
        </div>
      </template>
    </el-drawer>

    <!-- 对标样本 -->
    <el-drawer v-model="sampleOpen" title="对标样本" size="440px">
      <template v-if="sampleDetail">
        <el-descriptions :column="1" border size="small">
          <el-descriptions-item label="船舶">{{ sampleDetail.name }}</el-descriptions-item>
          <el-descriptions-item label="船型 / 吨位">{{ sampleDetail.type }} · {{ sampleDetail.tonnage }} t</el-descriptions-item>
          <el-descriptions-item label="统计期间">{{ sampleDetail.periodLabel }}</el-descriptions-item>
          <el-descriptions-item label="航线 / 作业区">{{ sampleDetail.route }}</el-descriptions-item>
          <el-descriptions-item label="强度">{{ fmt(sampleDetail.value, 3) }} {{ b.unit }}</el-descriptions-item>
          <el-descriptions-item label="燃油">{{ fmt(sampleDetail.fuel) }} L</el-descriptions-item>
          <el-descriptions-item label="用电">{{ fmt(sampleDetail.power) }} kWh</el-descriptions-item>
          <el-descriptions-item label="有效挖方">{{ sampleDetail.workVolume ? fmt(sampleDetail.workVolume) + ' m³' : '—' }}</el-descriptions-item>
          <el-descriptions-item label="行驶里程">{{ sampleDetail.distance ? fmt(sampleDetail.distance, 1) + ' n mile' : '—' }}</el-descriptions-item>
          <el-descriptions-item label="样本性质">{{ sampleDetail.ref ? '参考样本（非在册船）' : '本中心在册船' }}</el-descriptions-item>
          <el-descriptions-item label="工况">{{ filters.workType || '全部（按统计期汇总）' }}</el-descriptions-item>
        </el-descriptions>
        <p class="drawer-hint">样本工况为统计期内汇总口径，未按单工况拆分；需要按工况比较时请在筛选中指定工况后重新查询。</p>
      </template>
    </el-drawer>

    <!-- 报告 -->
    <el-drawer v-model="reportOpen" title="能耗分析报告" size="560px">
      <template v-if="reportView">
        <div class="report-head">
          <b>{{ reportView.no }}</b>
          <span class="muted">{{ reportView.at }} · {{ reportView.by }}</span>
        </div>
        <el-descriptions :column="1" border size="small">
          <el-descriptions-item label="筛选条件">{{ reportView.scope }}</el-descriptions-item>
          <el-descriptions-item label="比较条件">{{ reportView.compare }}</el-descriptions-item>
          <el-descriptions-item label="基准版本">{{ reportView.baselineVer }}</el-descriptions-item>
          <el-descriptions-item label="排除原因">{{ reportView.excluded }}</el-descriptions-item>
          <el-descriptions-item label="燃油总量">{{ fmt(reportView.kpis.fuel) }} L</el-descriptions-item>
          <el-descriptions-item label="用电总量">{{ fmt(reportView.kpis.power) }} kWh</el-descriptions-item>
          <el-descriptions-item label="所选强度">{{ fmt(reportView.kpis.intensity, 3) }}</el-descriptions-item>
          <el-descriptions-item label="数据覆盖率">{{ pct(reportView.kpis.coverage) }}%</el-descriptions-item>
        </el-descriptions>
      </template>
    </el-drawer>
  </div>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import * as echarts from 'echarts'
import { currentUser, permissions } from '../mock/tech-status-eval'
import {
  analysis, benchmark, BENCH_GROUPS, BENCH_METHODS, confirmSuggestion, defaultGran, draftOf,
  ENERGY_NAME, ENERGY_TYPES, formOptions, generateReport, GRANULARITY, ledger, listShips, METHODS,
  NORM_METRICS, PERIODS, qualityCheck, recalc, recordDetail, registerRecord, ROUTES, sampleCase,
  STATUS, WORK_TYPES
} from '../mock/energy-analysis'

const user = currentUser()
const perm = permissions()
const canReview = perm.review

const ships = listShips()
const options = formOptions()
const SOURCES = options.sources
const UNITS = options.units

const TABS = [
  { key: 'single', name: '单船分析' },
  { key: 'bench', name: '同类对标' },
  { key: 'ledger', name: '能耗明细' }
]
const tab = ref('single')
const busy = ref(false)
const rev = ref(0)
const page = ref(1)
const pageSize = 20

const filters = reactive({ shipId: 's-sanya', energy: '', period: 'm11', route: '', workType: '', granularity: 'day' })
const benchFilters = reactive({ group: 'fleet', method: 'median', metric: 'L_per_m3' })

const a = computed(() => {
  rev.value
  return analysis({ ...filters })
})
const b = computed(() => {
  rev.value
  return benchmark({
    shipId: filters.shipId || 's-sanya',
    period: filters.period,
    group: benchFilters.group,
    method: benchFilters.method,
    metric: benchFilters.metric
  })
})
const led = computed(() => {
  rev.value
  return ledger({ ...filters })
})
const draft = computed(() => {
  rev.value
  return draftOf()
})
const sample = sampleCase()

const currentTabName = computed(() => (TABS.find((t) => t.key === tab.value) || TABS[0]).name)
const granName = computed(() => (GRANULARITY.find((g) => g.key === a.value.gran) || GRANULARITY[0]).name)
const pagedRows = computed(() => {
  const start = (page.value - 1) * pageSize
  return led.value.rows.slice(start, start + pageSize)
})
watch(() => led.value.total, () => { page.value = 1 })

function fmt(n, d = 0) {
  if (n === null || n === undefined || Number.isNaN(Number(n))) return '—'
  return Number(n).toLocaleString('zh-CN', { minimumFractionDigits: d, maximumFractionDigits: d })
}
function pct(v) {
  if (v === null || v === undefined || Number.isNaN(Number(v))) return '—'
  return (Number(v) * 100).toFixed(1)
}

watch(() => filters.period, (v) => { filters.granularity = defaultGran(v) })

function doQuery() {
  busy.value = true
  rev.value += 1
  nextTick(() => {
    busy.value = false
    ElMessage.success('已按当前筛选刷新：' + a.value.period.name)
  })
}

function switchTab(key) {
  tab.value = key
  nextTick(() => {
    if (key === 'single') drawTrend()
    if (key === 'bench') drawBench()
  })
}

// ---------------- 趋势图 ----------------
const trendEl = ref(null)
let trendChart = null

function drawTrend() {
  if (!trendEl.value) return
  if (!trendChart) trendChart = echarts.init(trendEl.value)
  const t = a.value.trend
  const points = t.points
  const labels = points.map((p) => p.label)
  const values = points.map((p) => (p.value === null ? null : p.value))
  const reviewPairs = []
  points.forEach((p) => {
    if (p.status === 'review') reviewPairs.push([p.label, p.reviewValue === null ? p.value : p.reviewValue])
  })
  const areas = []
  let startIdx = -1
  points.forEach((p, i) => {
    if (p.status === 'missing' && startIdx < 0) startIdx = i
    const last = i === points.length - 1
    if (p.status !== 'missing' && startIdx >= 0) {
      areas.push([{ xAxis: points[startIdx].label }, { xAxis: points[i - 1].label }])
      startIdx = -1
    }
    if (last && startIdx >= 0) areas.push([{ xAxis: points[startIdx].label }, { xAxis: points[points.length - 1].label }])
  })
  trendChart.setOption({
    grid: { left: 64, right: 28, top: 28, bottom: 58 },
    tooltip: {
      trigger: 'axis',
      formatter: (ps) => {
        if (!ps || !ps.length) return ''
        const pt = points[ps[0].dataIndex]
        if (!pt) return ''
        const rows = ['<b>' + (pt.from === pt.to ? pt.from : pt.from + ' ~ ' + pt.to) + '</b>']
        if (pt.value === null && pt.reviewValue === null) {
          rows.push('状态：缺测（无有效计量记录）')
        } else {
          if (pt.value !== null) rows.push('有效计量：' + fmt(pt.value) + ' ' + pt.unit)
          else rows.push('有效计量：无（仅存需复核记录）')
          rows.push('计量来源：' + (pt.sources.length ? pt.sources.join('、') : '—'))
          if (pt.reviewValue !== null) rows.push('需复核记录：' + fmt(pt.reviewValue) + ' ' + pt.unit + '（已排除出总量与强度）')
          if (pt.status === 'pending') rows.push('状态：待核验（未计入报告）')
        }
        rows.push('分桶：' + pt.label + '（' + pt.records + ' 条记录）')
        return rows.join('<br/>')
      }
    },
    xAxis: {
      type: 'category',
      data: labels,
      axisLabel: { fontSize: 10, color: '#8a99ad', interval: labels.length > 20 ? 'auto' : 0, rotate: labels.length > 12 ? 40 : 0 },
      axisLine: { lineStyle: { color: '#dbe4f0' } }
    },
    yAxis: {
      type: 'value',
      name: t.unit,
      nameTextStyle: { color: '#8a99ad', fontSize: 11 },
      axisLabel: { fontSize: 11, color: '#8a99ad' },
      splitLine: { lineStyle: { color: '#eef3fa' } }
    },
    series: [
      {
        name: '实际值',
        type: 'line',
        data: values,
        connectNulls: false,
        smooth: false,
        symbol: 'circle',
        symbolSize: 5,
        lineStyle: { width: 2, color: '#2f7ee6' },
        itemStyle: { color: '#2f7ee6' },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(47,126,230,0.20)' },
            { offset: 1, color: 'rgba(47,126,230,0.02)' }
          ])
        },
        markArea: {
          silent: true,
          itemStyle: { color: 'rgba(140,155,175,0.13)' },
          data: areas
        }
      },
      {
        name: '需复核',
        type: 'scatter',
        data: reviewPairs,
        symbol: 'diamond',
        symbolSize: 11,
        itemStyle: { color: '#e6a23c' }
      }
    ]
  }, true)
}

// ---------------- 对标图 ----------------
const benchEl = ref(null)
let benchChart = null
const sampleOpen = ref(false)
const sampleDetail = ref(null)
let benchSeries = []

function drawBench() {
  if (!benchEl.value) return
  if (!benchChart) {
    benchChart = echarts.init(benchEl.value)
    benchChart.on('click', (params) => {
      const item = benchSeries[params.dataIndex]
      if (item) {
        sampleDetail.value = item
        sampleOpen.value = true
      }
    })
  }
  const d = b.value
  const list = d.samples.filter((s) => !s.excluded).sort((x, y) => x.value - y.value)
  benchSeries = list
  benchChart.setOption({
    grid: { left: 154, right: 96, top: 24, bottom: 34 },
    tooltip: {
      trigger: 'item',
      formatter: (p) => {
        const s = list[p.dataIndex]
        return '<b>' + s.name + '</b><br/>' + s.type + ' · ' + s.tonnage + ' t<br/>强度：' + fmt(s.value, 3) + ' ' + d.unit +
          '<br/>燃油：' + fmt(s.fuel) + ' L' + '<br/>有效挖方：' + (s.workVolume ? fmt(s.workVolume) + ' m³' : '—') +
          '<br/>点击查看统计期间与工况'
      }
    },
    xAxis: {
      type: 'value',
      name: d.unit,
      nameTextStyle: { color: '#8a99ad', fontSize: 11 },
      axisLabel: { fontSize: 11, color: '#8a99ad' },
      splitLine: { lineStyle: { color: '#eef3fa' } }
    },
    yAxis: {
      type: 'category',
      data: list.map((s) => s.name),
      axisLabel: {
        fontSize: 11,
        color: '#5b6f8a',
        formatter: (v) => v
      },
      axisLine: { lineStyle: { color: '#dbe4f0' } }
    },
    series: [
      {
        type: 'bar',
        barMaxWidth: 20,
        data: list.map((s) => ({
          value: Number(s.value.toFixed(3)),
          itemStyle: { color: s.isTarget ? '#f56c6c' : '#7aa9e6', borderRadius: [0, 3, 3, 0] }
        })),
        label: {
          show: true,
          position: 'right',
          fontSize: 11,
          color: '#5b6f8a',
          formatter: (p) => {
            const s = list[p.dataIndex]
            if (s.isTarget && d.deviation !== null) {
              return s.value.toFixed(3) + '（' + (d.deviation > 0 ? '+' : '') + (d.deviation * 100).toFixed(1) + '%）'
            }
            return s.value.toFixed(3)
          }
        },
        markLine: d.baseline === null ? { data: [] } : {
          silent: true,
          symbol: 'none',
          lineStyle: { type: 'dashed', color: '#909399', width: 1 },
          label: { formatter: '基准 ' + d.baseline.toFixed(3), fontSize: 11, color: '#606266', position: 'end' },
          data: [{ xAxis: d.baseline }]
        }
      }
    ]
  }, true)
}

// ---------------- 节能建议确认 ----------------
async function onConfirmSuggestion(s) {
  try {
    await ElMessageBox.confirm(
      '确认后记录确认人与时间，作为节能量核算依据；确认不可撤销。\n估算依据：' + s.saving.basis + '\n限制：' + s.saving.limit,
      '确认节能潜力',
      { type: 'warning', confirmButtonText: '确认', cancelButtonText: '取消', customStyle: { whiteSpace: 'pre-line', maxWidth: '480px' } }
    )
  } catch (e) {
    return
  }
  confirmSuggestion(s.id, user)
  rev.value += 1
  ElMessage.success('已确认，确认人 ' + (user.name || user.account))
}

// ---------------- 明细与下钻 ----------------
const detailOpen = ref(false)
const detail = ref(null)
const rawFields = computed(() => {
  if (!detail.value) return []
  const raw = detail.value.meta && detail.value.meta.rawFields ? detail.value.meta.rawFields : {}
  return Object.keys(raw).map((k) => ({ key: k, value: raw[k] === null || raw[k] === undefined || raw[k] === '' ? '—' : String(raw[k]) }))
})
function openDetail(row) {
  detail.value = recordDetail(row.id)
  detailOpen.value = true
}

// ---------------- 报告 ----------------
const reportOpen = ref(false)
const reportView = ref(null)
function makeReport() {
  busy.value = true
  const rep = generateReport({ ...filters }, b.value)
  busy.value = false
  rev.value += 1
  reportView.value = rep
  reportOpen.value = true
  ElMessage.success('已生成报告 ' + rep.no + ' 并归档')
}
function openReport(row) {
  reportView.value = row
  reportOpen.value = true
}
function doRecalc() {
  const d = recalc({ ...filters })
  rev.value += 1
  ElMessage.success('报告草稿已更新：燃油 ' + fmt(d.kpis.fuel) + ' L、用电 ' + fmt(d.kpis.power) + ' kWh、强度 ' + fmt(d.kpis.intensity, 3))
}

// ---------------- 计量登记 ----------------
const regOpen = ref(false)
const saving = ref(false)
const collectedNow = ref('')
const form = reactive({
  shipId: 's-sanya',
  energy: 'fuel',
  range: [],
  source: '燃油舱计量表',
  method: 'reading',
  meterId: '',
  startReading: null,
  endReading: null,
  unit: 'L',
  qtyInput: 0,
  sourceNo: '',
  route: '',
  workType: '疏浚作业',
  voyageNo: '',
  attachments: ''
})

function openRegister() {
  regOpen.value = true
  collectedNow.value = new Date().toISOString().slice(0, 16).replace('T', ' ')
}
function resetForm() {
  form.range = []
  form.meterId = ''
  form.startReading = null
  form.endReading = null
  form.sourceNo = ''
  form.voyageNo = ''
  form.attachments = ''
  form.qtyInput = 0
}
function onEnergyChange(v) {
  form.unit = v === 'power' ? 'kWh' : 'L'
  form.source = v === 'power' ? '电能表' : '燃油舱计量表'
}

const readingReset = computed(() => {
  if (form.method !== 'reading') return false
  const s = Number(form.startReading)
  const e = Number(form.endReading)
  return Number.isFinite(s) && Number.isFinite(e) && e < s
})

const formQty = computed(() => {
  if (form.method === 'reading') {
    const s = Number(form.startReading)
    const e = Number(form.endReading)
    if (!Number.isFinite(s) || !Number.isFinite(e)) return 0
    return Math.max(0, e - s)
  }
  return Number(form.qtyInput) || 0
})

const formChecks = computed(() => {
  if (!form.range || form.range.length !== 2) return []
  return qualityCheck({
    shipId: form.shipId,
    energy: form.energy,
    from: form.range[0],
    to: form.range[1],
    source: form.source,
    method: form.method,
    unit: form.unit,
    meterId: form.meterId,
    startReading: form.startReading,
    endReading: form.endReading,
    sourceNo: form.sourceNo
  })
})

async function submitRecord() {
  if (!form.range || form.range.length !== 2) {
    ElMessage.warning('请选择计量区间')
    return
  }
  if (!form.sourceNo.trim()) {
    ElMessage.warning('请填写来源编号，便于回溯单据')
    return
  }
  const checks = formChecks.value
  if (checks.length) {
    const lines = checks.map((c) => (c.level === 'review' ? '【需复核】' : '【待核验】') + c.text)
    try {
      await ElMessageBox.confirm(
        '提交后将登记为' + (checks.some((c) => c.level === 'review') ? '「需复核」' : '「待核验」') + '，并在台账留痕：\n' + lines.join('\n'),
        '质量校核提示',
        { type: 'warning', confirmButtonText: '仍然登记', cancelButtonText: '返回修改', customStyle: { whiteSpace: 'pre-line' } }
      )
    } catch (e) {
      return
    }
  }
  saving.value = true
  try {
    const res = registerRecord({
      shipId: form.shipId,
      energy: form.energy,
      from: form.range[0],
      to: form.range[1],
      qty: formQty.value,
      unit: form.unit,
      source: form.source,
      method: form.method,
      meterId: form.meterId,
      startReading: form.startReading,
      endReading: form.endReading,
      sourceNo: form.sourceNo,
      route: form.route,
      workType: form.workType,
      voyageNo: form.voyageNo,
      workVolume: 0,
      distance: 0,
      attachments: form.attachments
    }, user)
    rev.value += 1
    page.value = 1
    regOpen.value = false
    if (res.level === 'verified') {
      ElMessage.success('登记完成，已纳入统计。可点「重新计算」更新当前报告草稿。')
    } else {
      ElMessage.warning('登记完成，状态为' + STATUS[res.level].name + '，需按质控意见补正后再计入报告。')
    }
  } finally {
    saving.value = false
  }
}

// ---------------- 生命周期 ----------------
function onResize() {
  if (trendChart) trendChart.resize()
  if (benchChart) benchChart.resize()
}
onMounted(() => {
  nextTick(drawTrend)
  window.addEventListener('resize', onResize)
})
watch(a, () => { if (tab.value === 'single') nextTick(drawTrend) })
watch(b, () => { if (tab.value === 'bench') nextTick(drawBench) })
watch(tab, (v) => {
  if (v === 'single') nextTick(drawTrend)
  if (v === 'bench') nextTick(drawBench)
})
onBeforeUnmount(() => {
  window.removeEventListener('resize', onResize)
  if (trendChart) { trendChart.dispose(); trendChart = null }
  if (benchChart) { benchChart.dispose(); benchChart = null }
})
</script>

<style scoped>
.energy-page { padding-bottom: 26px; }
.page-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 16px; margin: 10px 0 12px; }
.page-head h3 { margin: 0 0 4px; font-size: 18px; color: #1f2d3d; }
.page-head .sub { margin: 0; font-size: 12px; color: #7b8aa1; line-height: 1.6; max-width: 900px; }
.head-actions { display: flex; gap: 8px; flex-shrink: 0; }

.tabs-head { display: flex; align-items: center; gap: 6px; border-bottom: 1px solid #e8eef7; margin-bottom: 12px; }
.tab-btn { border: 0; background: transparent; padding: 9px 16px; font-size: 14px; color: #5b6f8a; cursor: pointer; border-bottom: 2px solid transparent; }
.tab-btn:hover { color: #2f7ee6; }
.tab-btn.active { color: #2f7ee6; font-weight: 600; border-bottom-color: #2f7ee6; }
.tabs-hint { margin-left: auto; font-size: 12px; color: #9aa9bd; padding-bottom: 5px; }

.filter-panel { padding: 10px 14px 4px; }
.filter-form { display: flex; flex-wrap: wrap; align-items: center; }
.filter-meta { margin-left: auto; display: flex; gap: 16px; font-size: 12px; color: #7b8aa1; padding-bottom: 12px; }
.meta-label { color: #9aa9bd; margin-right: 4px; }

.kpi-row { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-bottom: 12px; }
.kpi-card { background: #fff; border: 1px solid #e8eef7; border-radius: 6px; padding: 12px 16px; display: flex; flex-direction: column; gap: 4px; }
.kpi-card.warn { border-color: #f3d19e; background: #fffcf5; }
.kpi-label { font-size: 12px; color: #5b6f8a; }
.kpi-val { display: flex; align-items: baseline; gap: 6px; }
.kpi-val b { font-size: 24px; font-weight: 700; color: #1f2d3d; line-height: 1.1; }
.kpi-val em { font-style: normal; font-size: 12px; color: #9aa9bd; }
.kpi-sub { font-size: 11px; color: #9aa9bd; line-height: 1.5; }

.panel { background: #fff; border: 1px solid #e8eef7; border-radius: 6px; padding: 12px 14px; }
.panel + .panel { margin-top: 12px; }
.panel-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; margin-bottom: 8px; }
.panel-head h4 { margin: 0 0 3px; font-size: 14px; color: #1f2d3d; }
.hint { font-size: 11px; color: #9aa9bd; }
.legend { display: flex; gap: 12px; font-size: 11px; color: #7b8aa1; align-items: center; flex-shrink: 0; }
.lg { display: inline-flex; align-items: center; gap: 4px; }
.lg::before { content: ''; width: 10px; height: 10px; border-radius: 2px; display: inline-block; }
.lg-actual::before { background: #2f7ee6; }
.lg-missing::before { background: rgba(140, 155, 175, 0.35); }
.lg-review::before { background: #e6a23c; transform: rotate(45deg); }

.chart-trend { height: 330px; width: 100%; }
.chart-bench { height: 340px; width: 100%; }
.chart-foot { display: flex; gap: 24px; flex-wrap: wrap; font-size: 11px; color: #9aa9bd; border-top: 1px dashed #eef3fa; padding-top: 8px; margin-top: 4px; }

.bench-grid { display: grid; grid-template-columns: 260px minmax(0, 1fr); gap: 12px; align-items: start; }
.bench-side { padding: 14px; }
.bench-side h4 { margin: 0 0 10px; font-size: 14px; color: #1f2d3d; }
.bench-form :deep(.el-form-item) { margin-bottom: 10px; }
.bench-form :deep(.el-form-item__label) { padding-bottom: 2px; font-size: 12px; color: #5b6f8a; }
.bench-form :deep(.el-select) { width: 100%; }
.side-target { border-top: 1px dashed #eef3fa; padding-top: 10px; display: flex; flex-direction: column; gap: 2px; }
.side-label { font-size: 11px; color: #9aa9bd; }
.side-target b { font-size: 14px; color: #1f2d3d; }
.side-sub { font-size: 12px; color: #7b8aa1; }
.side-note { font-size: 11px; color: #9aa9bd; line-height: 1.6; margin: 10px 0 0; }

.bench-summary { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px 16px; }
.sum-item { display: flex; flex-direction: column; gap: 3px; padding: 8px 12px; background: #f7faff; border-radius: 5px; }
.sum-item.wide { grid-column: 1 / -1; background: #fbfdff; }
.sum-label { font-size: 11px; color: #7b8aa1; }
.sum-val { font-size: 17px; color: #1f2d3d; }
.sum-note { font-style: normal; font-size: 11px; color: #9aa9bd; }
.cond-list { margin: 4px 0 0; padding-left: 16px; font-size: 12px; color: #5b6f8a; line-height: 1.7; }
.c-danger { color: #f56c6c; }
.c-ok { color: #3ba272; }

.bench-alert { margin-top: 12px; }
.alert-line { font-size: 12px; line-height: 1.7; }
.alert-single { margin-top: 6px; font-size: 12px; color: #7b5b1f; }

.chart-panel { margin-top: 12px; }
.sug-panel { margin-top: 12px; }
.sug-perm { font-size: 11px; color: #9aa9bd; flex-shrink: 0; }
.sug-card { border: 1px solid #eef3fa; border-radius: 6px; padding: 10px 12px; margin-bottom: 8px; background: #fcfdff; }
.sug-card:last-child { margin-bottom: 0; }
.sug-top { display: flex; align-items: center; gap: 8px; margin-bottom: 6px; }
.sug-work { font-weight: 600; font-size: 13px; color: #1f2d3d; }
.sug-by { font-size: 11px; color: #9aa9bd; }
.sug-row { display: flex; gap: 10px; font-size: 12px; line-height: 1.7; }
.sug-key { width: 62px; flex-shrink: 0; color: #9aa9bd; }
.sug-val { color: #4a5c73; }
.sug-save { color: #d9480f; margin-right: 6px; }
.sug-basis { color: #7b8aa1; margin-right: 8px; }
.sug-limit { color: #9aa9bd; display: block; }
.sug-foot { margin-top: 8px; display: flex; justify-content: flex-end; align-items: center; }
.empty-panel { margin-top: 12px; color: #9aa9bd; font-size: 12px; padding: 18px 14px; }

.ledger-tools { display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px; padding: 10px 14px; }
.tools-left { display: flex; align-items: center; gap: 10px; }
.tools-right { font-size: 12px; }
.ledger-table { width: 100%; }
.ledger-table :deep(.el-table__row) { cursor: pointer; }
.unit { color: #9aa9bd; font-size: 11px; }
.pager { display: flex; justify-content: flex-end; padding-top: 8px; }

.demo-panel { margin-top: 12px; }
.demo-body { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 10px; }
.demo-item { background: #f7faff; border-radius: 5px; padding: 8px 12px; display: flex; flex-direction: column; gap: 2px; }
.demo-item span { font-size: 11px; color: #7b8aa1; }
.demo-item b { font-size: 16px; color: #1f2d3d; }
.demo-item em { font-style: normal; font-size: 11px; color: #9aa9bd; }

.reg-form :deep(.el-form-item) { margin-bottom: 14px; }
.reading-row { display: flex; align-items: center; gap: 8px; }
.reading-sep { color: #9aa9bd; }
.reading-sum { font-size: 12px; color: #5b6f8a; margin-left: 6px; }
.voyage-row { display: flex; gap: 8px; align-items: center; }
.check-box { width: 100%; border-radius: 5px; background: #fffaf0; border: 1px solid #f7e6c8; padding: 8px 10px; }
.check-box.empty { background: #f7faff; border-color: #e8eef7; }
.check-line { display: flex; gap: 8px; align-items: flex-start; font-size: 12px; line-height: 1.7; color: #6b5a3a; }
.check-line + .check-line { margin-top: 4px; }
.dialog-foot { float: left; font-size: 11px; color: #9aa9bd; line-height: 32px; }

.drill-head { display: flex; align-items: center; gap: 8px; margin-bottom: 10px; }
.drill-head b { font-size: 15px; color: #1f2d3d; }
.drill-desc { margin-bottom: 14px; }
.drill-block { margin-bottom: 16px; }
.drill-block h5 { margin: 0 0 8px; font-size: 13px; color: #1f2d3d; }
.drill-note { font-size: 12px; color: #7b8aa1; margin: 8px 0 0; }
.drawer-hint { font-size: 11px; color: #9aa9bd; line-height: 1.6; margin-top: 12px; }

.report-head { display: flex; align-items: baseline; justify-content: space-between; margin-bottom: 10px; }
.report-head b { font-size: 15px; color: #1f2d3d; }

.muted { color: #9aa9bd; font-size: 12px; }

@media (max-width: 1400px) {
  .kpi-row { grid-template-columns: repeat(2, 1fr); }
  .demo-body { grid-template-columns: repeat(3, 1fr); }
  .bench-grid { grid-template-columns: 236px minmax(0, 1fr); }
}
</style>
