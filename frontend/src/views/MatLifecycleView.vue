<template>
  <div class="page-wrap lc-page">
    <div class="page-head">
      <div class="crumbs">
        <span>航道养护尺度动态管理</span><span class="sep">/</span>
        <span>养护物资器材管理</span><span class="sep">/</span><span class="cur">生命周期与成本</span>
      </div>
      <div class="head-row">
        <div>
          <h1>生命周期与成本</h1>
          <p class="sub">按成本口径归集采购入库、库存价值、正常耗用与损失废弃；单据链路可追溯，缺价与批次缺口如实标注</p>
        </div>
        <div class="head-actions">
          <el-button plain @click="openCalib">查看口径</el-button>
          <el-button type="primary" @click="openReport">生成报告</el-button>
          <el-button plain :loading="loading" @click="reload">刷新</el-button>
        </div>
      </div>
    </div>

    <div class="filter-panel">
      <div class="f-grid">
        <label class="f-item"><span>期间</span>
          <el-select v-model="f.period" size="default" style="width: 132px" @change="applyFilters">
            <el-option v-for="p in periodOpts" :key="p" :label="p" :value="p" />
          </el-select>
        </label>
        <label class="f-item"><span>物资</span>
          <el-select v-model="f.material" size="default" filterable clearable placeholder="全部物资" style="width: 210px" @change="onMaterial">
            <el-option v-for="m in materials" :key="m.code" :label="m.name + '（' + m.code + '）'" :value="m.code" />
          </el-select>
        </label>
        <label class="f-item"><span>批次</span>
          <el-select v-model="f.batch" size="default" clearable placeholder="全部批次" style="width: 190px" @change="applyFilters">
            <el-option v-for="b in batchOpts" :key="b.batchNo" :label="b.batchNo" :value="b.batchNo" />
          </el-select>
        </label>
        <label class="f-item"><span>仓库</span>
          <el-select v-model="f.warehouse" size="default" clearable placeholder="全部仓库" style="width: 132px" @change="applyFilters">
            <el-option v-for="w in whOpts" :key="w" :label="w" :value="w" />
          </el-select>
        </label>
        <label class="f-item"><span>使用单位</span>
          <el-select v-model="f.org" size="default" clearable placeholder="全部单位" style="width: 156px" @change="applyFilters">
            <el-option v-for="o in orgOpts" :key="o" :label="o" :value="o" />
          </el-select>
        </label>
        <label class="f-item"><span>船舶 / 航段</span>
          <el-select v-model="f.location" size="default" clearable placeholder="全部作业水域" style="width: 176px" @change="applyFilters">
            <el-option v-for="l in locOpts" :key="l" :label="l" :value="l" />
          </el-select>
        </label>
        <div class="f-actions">
          <el-button plain @click="resetFilters">重置</el-button>
          <el-button type="primary" @click="applyFilters">查询</el-button>
        </div>
      </div>
      <div class="scope-line">
        <span class="scope-tag">{{ s.currency }}</span>
        <span class="muted">统计期间 {{ s.period }} · 库存时点 {{ s.stockAt }} · 成本快照口径</span>
        <span class="dot">·</span>
        <span :class="['scope-warn', s.missingPrice ? 'is-warn' : '']">缺价行 {{ s.missingPrice }} 行</span>
        <span class="dot">·</span>
        <span class="muted">排除未确认/红冲单据 {{ s.excludedCount }} 张</span>
        <span class="scope-cond">{{ condLabel }}</span>
      </div>
    </div>

    <el-tabs v-model="tab" class="lc-tabs">
      <el-tab-pane label="成本看板" name="board">
        <div class="kpi-grid">
          <div v-for="c in cards" :key="c.key" class="kpi-card" :class="'kpi-' + c.key" @click="openDrill(c.key)">
            <div class="kpi-head"><span class="kpi-label">{{ c.label }}</span><span class="kpi-go">查看明细 →</span></div>
            <div class="kpi-value"><small>¥</small>{{ money(c.value) }}</div>
            <div class="kpi-foot">{{ c.foot }}</div>
          </div>
        </div>

        <div class="chart-grid">
          <div class="panel chart-panel">
            <div class="panel-head">
              <div>
                <div class="panel-title">月度耗用趋势</div>
                <div class="panel-sub">实线为已确认核销的正常耗用成本，虚线为同期采购入库金额，便于对照消耗与补货节奏</div>
              </div>
              <span class="mini-tag">{{ trend.months.length }} 个月 · CNY</span>
            </div>
            <div class="trend-wrap">
              <svg v-if="chart.w > 0" class="trend-svg" :viewBox="'0 0 ' + chart.w + ' 220'" preserveAspectRatio="none">
                <g v-for="g in chart.grid" :key="g.y">
                  <line :x1="chart.padL" :x2="chart.w - chart.padR" :y1="g.y" :y2="g.y" class="grid-line" />
                  <text :x="chart.padL - 8" :y="g.y + 4" class="axis-label" text-anchor="end">{{ g.label }}</text>
                </g>
                <polyline :points="chart.purchaseLine" class="line-purchase" />
                <polyline :points="chart.consumeLine" class="line-consume" />
                <g v-for="(p, i) in chart.points" :key="'p' + i">
                  <circle :cx="p.x" :cy="p.consumeY" r="3.4" class="dot-consume" />
                  <circle :cx="p.x" :cy="p.purchaseY" r="2.6" class="dot-purchase" />
                  <text :x="p.x" :y="212" class="axis-label" text-anchor="middle">{{ p.month }}</text>
                </g>
              </svg>
              <div v-else class="chart-empty">暂无可绘制的月度数据</div>
              <div class="trend-legend">
                <span><i class="lg lg-consume"></i>正常耗用成本</span>
                <span><i class="lg lg-purchase"></i>采购入库金额</span>
                <span class="muted" v-if="trend.emptyConfirmed.length">{{ trend.emptyConfirmed.join('、') }} 无已确认核销，按 0 计入</span>
              </div>
            </div>
          </div>

          <div class="panel dist-panel">
            <div class="panel-head">
              <div>
                <div class="panel-title">成本分布</div>
                <div class="panel-sub">按成本类别或作业任务拆解本期金额</div>
              </div>
              <el-radio-group v-model="distBy" size="small">
                <el-radio-button label="cat">类别</el-radio-button>
                <el-radio-button label="task">任务</el-radio-button>
              </el-radio-group>
            </div>
            <div class="dist-list">
              <div v-for="d in distRows" :key="d.key" class="dist-item">
                <div class="dist-top"><span>{{ d.label }}</span><b>¥ {{ money(d.amount) }}</b></div>
                <div class="dist-bar"><i :style="{ width: distPct(d) + '%', background: d.color || '#5b6b83' }"></i></div>
                <div class="dist-foot muted">{{ distPct(d) }}% · {{ d.meta || '本期' }}</div>
              </div>
              <div v-if="!distRows.length" class="chart-empty">当前条件没有可分布的成本</div>
            </div>
          </div>
        </div>

        <div class="panel list-panel">
          <div class="panel-head">
            <div>
              <div class="panel-title">生命周期明细</div>
              <div class="panel-sub">按物资汇总入库、发放、核销与库存；点物资查看逐笔单据、批次、单位成本与实物编号</div>
            </div>
            <div class="list-meta muted">共 {{ rows.length }} 种物资 · 缺价 {{ s.missingPrice }} 行 · 批次缺口 {{ batchGapCount }} 行</div>
          </div>
          <el-table :data="rows" class="lc-table" border height="520" @row-click="openDetail">
            <el-table-column label="物资" min-width="220">
              <template #default="{ row }">
                <div class="mat-cell">
                  <div class="mat-name">{{ row.name }}</div>
                  <div class="muted">{{ row.code }} · {{ row.spec || '—' }}</div>
                </div>
              </template>
            </el-table-column>
            <el-table-column label="单位 / 粒度" width="108">
              <template #default="{ row }">
                <div>{{ row.unit || '—' }}</div>
                <div class="muted">{{ row.gran }}</div>
              </template>
            </el-table-column>
            <el-table-column label="入库数量 / 金额" width="150" align="right">
              <template #default="{ row }">
                <div>{{ qty(row.inQty) }}</div>
                <div class="muted">¥ {{ money(row.inAmt) }}</div>
              </template>
            </el-table-column>
            <el-table-column label="发放数量" width="104" align="right">
              <template #default="{ row }">{{ qty(row.issueQty) }}</template>
            </el-table-column>
            <el-table-column label="正常耗用成本" width="132" align="right">
              <template #default="{ row }"><b>¥ {{ money(row.consumeAmt) }}</b></template>
            </el-table-column>
            <el-table-column label="损失 / 废弃" width="118" align="right">
              <template #default="{ row }">
                <span :class="row.lossAmt ? 'is-loss' : 'muted'">¥ {{ money(row.lossAmt) }}</span>
              </template>
            </el-table-column>
            <el-table-column label="库存数量 / 金额" width="146" align="right">
              <template #default="{ row }">
                <div>{{ qty(row.stockQty) }}</div>
                <div class="muted">¥ {{ money(row.stockAmt) }}</div>
              </template>
            </el-table-column>
            <el-table-column label="数据质量" width="110" align="center">
              <template #default="{ row }">
                <el-tag size="small" :type="qualityType(row.quality)" effect="plain">{{ row.quality }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="92" fixed="right" align="center">
              <template #default="{ row }">
                <el-button link type="primary" @click.stop="openDetail(row)">生命周期</el-button>
              </template>
            </el-table-column>
            <template #empty><div class="empty-box">当前条件没有可核算的物资</div></template>
          </el-table>
        </div>
      </el-tab-pane>

      <el-tab-pane label="对账与报告" name="recon">
        <div class="recon-strip">
          <div class="recon-card" :class="{ 'is-ok': !rc.counts.amountMissing }">
            <div class="rc-num">{{ rc.counts.amountMissing }}</div>
            <div class="rc-label">数量有据、金额缺失</div>
            <div class="rc-foot muted">缺单价行保留数量并标「金额待核实」</div>
          </div>
          <div class="recon-card" :class="{ 'is-warn': rc.counts.batchMissing }">
            <div class="rc-num">{{ rc.counts.batchMissing }}</div>
            <div class="rc-label">批次未关联</div>
            <div class="rc-foot muted">入库与核销单未登记批次码，成本无法按批次回溯</div>
          </div>
          <div class="recon-card" :class="{ 'is-ok': !rc.counts.redMismatch }">
            <div class="rc-num">{{ rc.counts.redMismatch }}</div>
            <div class="rc-label">冲销后金额不符</div>
            <div class="rc-foot muted">已核对 {{ rc.counts.redChecked }} 张红冲单的金额与数量×单价</div>
          </div>
          <div class="recon-card">
            <div class="rc-num">{{ rc.counts.headerOnly }}</div>
            <div class="rc-label">出库单缺明细</div>
            <div class="rc-foot muted">出库单仅有单头，明细按领用单还原核价</div>
          </div>
        </div>

        <div class="panel">
          <div class="panel-head">
            <div>
              <div class="panel-title">核对差异明细</div>
              <div class="panel-sub">每条差异标出数据责任岗位；金额缺失行不影响数量核对</div>
            </div>
            <el-button plain size="small" @click="openReport">生成期间报告</el-button>
          </div>
          <el-tabs v-model="reconTab" class="inner-tabs">
            <el-tab-pane :label="'金额缺失 ' + rc.amountMissing.length" name="amount">
              <el-table :data="rc.amountMissing" class="rc-table" border height="320">
                <el-table-column prop="docNo" label="单据号" width="160" />
                <el-table-column prop="date" label="日期" width="108" />
                <el-table-column label="物资" min-width="180">
                  <template #default="{ row }">{{ row.material }}<span class="muted"> · {{ row.code }}</span></template>
                </el-table-column>
                <el-table-column prop="stage" label="阶段" width="80" />
                <el-table-column prop="qty" label="数量" width="90" align="right" />
                <el-table-column prop="amount" label="金额" width="120" align="right" />
                <el-table-column prop="issue" label="问题" min-width="200" />
                <el-table-column prop="duty" label="责任岗位" width="180" />
                <template #empty><div class="empty-box">本期未发现「有数量、无金额」的行：入库单与核销单均已计价</div></template>
              </el-table>
            </el-tab-pane>
            <el-tab-pane :label="'批次未关联 ' + rc.batchMissing.length" name="batch">
              <el-table :data="rc.batchMissing" class="rc-table" border height="360">
                <el-table-column prop="docNo" label="单据号" width="160" />
                <el-table-column prop="date" label="日期" width="108" />
                <el-table-column label="物资" min-width="170">
                  <template #default="{ row }">{{ row.material }}<span class="muted"> · {{ row.code }}</span></template>
                </el-table-column>
                <el-table-column prop="stage" label="阶段" width="76" />
                <el-table-column prop="qty" label="数量" width="86" align="right" />
                <el-table-column prop="amount" label="金额" width="112" align="right" />
                <el-table-column prop="issue" label="问题" min-width="240" />
                <el-table-column prop="duty" label="责任岗位" width="170" />
              </el-table>
            </el-tab-pane>
            <el-tab-pane :label="'冲销核对 ' + rc.counts.redChecked" name="red">
              <el-table :data="rc.redRows" class="rc-table" border height="300">
                <el-table-column prop="docNo" label="冲销单号" width="156" />
                <el-table-column prop="date" label="日期" width="108" />
                <el-table-column label="物资" min-width="160">
                  <template #default="{ row }">{{ row.material }}<span class="muted"> · {{ row.code }}</span></template>
                </el-table-column>
                <el-table-column prop="qty" label="数量" width="80" align="right" />
                <el-table-column prop="amount" label="单据金额" width="112" align="right" />
                <el-table-column prop="expected" label="数量×单价" width="112" align="right" />
                <el-table-column prop="diff" label="差额" width="96" align="right" />
                <el-table-column prop="priceSource" label="价格来源" width="118" />
                <el-table-column label="结论" min-width="176">
                  <template #default="{ row }">
                    <el-tag size="small" :type="row.mismatch ? 'danger' : 'success'" effect="plain">{{ row.mismatch ? '金额不符' : '一致' }}</el-tag>
                    <span class="muted rc-note">{{ row.issue }}</span>
                  </template>
                </el-table-column>
                <el-table-column prop="duty" label="责任岗位" width="160" />
              </el-table>
            </el-tab-pane>
            <el-tab-pane :label="'出库明细缺失 ' + rc.counts.headerOnly" name="header">
              <el-table :data="rc.headerOnly" class="rc-table" border height="300">
                <el-table-column prop="docNo" label="出库单号" width="160" />
                <el-table-column prop="date" label="交付日期" width="108" />
                <el-table-column prop="material" label="领用单位" min-width="150" />
                <el-table-column prop="code" label="来源申请" width="170" />
                <el-table-column prop="qty" label="实发数量" width="92" align="right" />
                <el-table-column prop="amount" label="金额" width="112" align="right" />
                <el-table-column prop="issue" label="问题" min-width="230" />
                <el-table-column prop="duty" label="责任岗位" width="180" />
              </el-table>
            </el-tab-pane>
          </el-tabs>
        </div>

        <div class="panel report-panel">
          <div class="panel-head">
            <div>
              <div class="panel-title">报告与留痕</div>
              <div class="panel-sub">报告预览保留统计条件、计价版本、排除项与原始单据清单；生成记录保存在本机</div>
            </div>
            <el-button type="primary" plain size="small" @click="openReport">预览并生成</el-button>
          </div>
          <el-table :data="reportRows" class="report-table" border>
            <el-table-column prop="reportNo" label="报告编号" width="180" />
            <el-table-column prop="at" label="生成时间" width="164" />
            <el-table-column prop="by" label="生成人" width="112" />
            <el-table-column prop="period" label="期间" width="96" />
            <el-table-column prop="condText" label="统计条件" min-width="300" show-overflow-tooltip />
            <el-table-column label="汇总金额" width="150" align="right">
              <template #default="{ row }">¥ {{ money(row.totals.consume) }}</template>
            </el-table-column>
            <el-table-column prop="docCount" label="单据数" width="88" align="right" />
            <template #empty><div class="empty-box">还没有生成过报告，点「预览并生成」按当前条件出具</div></template>
          </el-table>
        </div>
      </el-tab-pane>
    </el-tabs>

    <el-drawer v-model="detailDlg" size="1080px" :with-header="false" class="lc-drawer">
      <div v-if="cur" class="dw-body">
        <div class="dw-head">
          <div>
            <div class="dw-title">{{ cur.name }} <span class="muted">{{ cur.code }}</span></div>
            <div class="dw-sub">{{ cur.spec || '—' }} · {{ cur.unit }} · {{ cur.cat1 }} · {{ cur.gran }}</div>
          </div>
          <div class="dw-head-right">
            <el-tag size="small" :type="qualityType(cur.quality)" effect="plain">{{ cur.quality }}</el-tag>
            <el-button link @click="detailDlg = false">关闭</el-button>
          </div>
        </div>

        <div class="dw-stats">
          <div class="dw-stat"><span>本期入库金额</span><b>¥ {{ money(cur.inAmt) }}</b></div>
          <div class="dw-stat"><span>本期发放数量</span><b>{{ qty(cur.issueQty) }} {{ cur.unit }}</b></div>
          <div class="dw-stat"><span>本期耗用成本</span><b>¥ {{ money(cur.consumeAmt) }}</b></div>
          <div class="dw-stat"><span>本期损失 / 废弃</span><b>¥ {{ money(cur.lossAmt) }}</b></div>
          <div class="dw-stat"><span>期末库存金额</span><b>¥ {{ money(cur.stockAmt) }}</b></div>
          <div class="dw-stat"><span>参考单价</span><b>¥ {{ money(cur.refPrice) }}</b></div>
        </div>

        <div class="dw-cols">
          <div class="dw-main">
            <div class="dw-sec-title">生命周期链路 <span class="muted">按采购 → 入库 → 发放 → 核销 / 报废排列，点单据号查看原单</span></div>
            <div class="tl">
              <div v-for="(e, i) in events" :key="i" class="tl-row">
                <div class="tl-dot" :class="'st-' + stageKey(e.stage)"></div>
                <div class="tl-body">
                  <div class="tl-top">
                    <span class="tl-stage">{{ e.stage }}</span>
                    <span class="tl-date">{{ e.date ? e.date.slice(0, 16) : '—' }}</span>
                    <el-button v-if="e.docNo && e.docNo !== '未关联采购单'" link type="primary" class="tl-doc" @click="openDoc(e)">{{ e.docNo }}</el-button>
                    <span v-else class="muted">未关联采购单</span>
                    <span v-if="e.batchNo" class="tl-batch">批次 {{ e.batchNo }}</span>
                    <span v-else class="tl-batch is-gap">批次未关联</span>
                    <span v-if="e.instanceCode" class="tl-inst">实物 {{ e.instanceCode }}</span>
                  </div>
                  <div class="tl-meta">
                    <span>数量 <b>{{ qty(e.qty) }} {{ e.unit }}</b></span>
                    <span>单位成本 <b>{{ e.unitCost == null ? '待核实' : '¥ ' + money(e.unitCost) }}</b></span>
                    <span>金额 <b>{{ e.amount == null ? '金额待核实' : '¥ ' + money(e.amount) }}</b></span>
                    <span v-if="e.object">作业对象 {{ e.object }}</span>
                    <span v-if="e.warehouse">仓库 {{ e.warehouse }}</span>
                    <span v-if="e.location">地点 {{ e.location }}</span>
                  </div>
                  <div v-if="e.note" class="tl-note muted">{{ e.note }}</div>
                </div>
              </div>
              <div v-if="!events.length" class="empty-box">该物资还没有入库、发放或核销记录</div>
            </div>

          </div>

          <div class="dw-side">
            <div class="dw-sec-title">实物编号与使用地点</div>
            <div v-if="cur.gran === '单件管理'" class="inst-list">
              <div v-for="it in instances" :key="it.code" class="inst-item">
                <div class="inst-code">{{ it.code }}</div>
                <div class="muted">{{ it.status }}<span v-if="it.holder"> · {{ it.holder }}</span><span v-if="it.org"> / {{ it.org }}</span></div>
                <div class="muted">{{ it.warehouse }} {{ it.location }}<span v-if="it.grantDate"> · 发放 {{ it.grantDate }}</span><span v-if="it.writeoffNo"> · {{ it.writeoffNo }}</span></div>
              </div>
              <div v-if="!instances.length" class="empty-box">该物资没有实物身份码记录</div>
            </div>
            <div v-else class="muted side-note">该物资按批次管理，不生成实物身份码；批次与库位见左侧链路。</div>

            <div class="dw-sec-title">口径与数据质量</div>
            <div class="side-kv">
              <div><span>计价方法</span><b>{{ pricingVersion }}</b></div>
              <div><span>价格顺序</span><b>{{ priceOrder }}</b></div>
              <div><span>缺价行</span><b>{{ cur.missing }} 行</b></div>
              <div><span>批次缺口</span><b>{{ cur.batchGap }} 行</b></div>
              <div><span>库存时点</span><b>{{ s.stockAt }}</b></div>
            </div>
            <div class="example-note">{{ exampleNote }}</div>
          </div>
        </div>

        <div class="dw-sec-title">成本表 <span class="muted">已确认计价方法：{{ pricingVersion }} · 附加费用按数量分摊</span></div>
        <el-table :data="costRows" class="cost-table" border max-height="280">
          <el-table-column prop="docNo" label="单据号" width="150" />
          <el-table-column prop="stage" label="阶段" width="60" />
          <el-table-column prop="date" label="日期" width="96" />
          <el-table-column prop="qty" label="核算数量" width="76" align="right" />
          <el-table-column label="单位成本" width="92" align="right">
            <template #default="{ row }">{{ row.unitCost == null ? '—' : '¥ ' + money(row.unitCost) }}</template>
          </el-table-column>
          <el-table-column prop="priceSource" label="价格来源" width="112" />
          <el-table-column label="附加费用" width="76" align="right">
            <template #default="{ row }">¥ {{ money(row.extra) }}</template>
          </el-table-column>
          <el-table-column prop="alloc" label="分摊依据" min-width="160" show-overflow-tooltip />
          <el-table-column label="金额" width="108" align="right">
            <template #default="{ row }">
              <span v-if="row.amount == null" class="is-loss">金额待核实</span>
              <b v-else>¥ {{ money(row.amount) }}</b>
            </template>
          </el-table-column>
          <el-table-column label="状态" width="84" align="center">
            <template #default="{ row }">
              <el-tag size="small" :type="row.status === '已计价' ? 'success' : 'warning'" effect="plain">{{ row.status }}</el-tag>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </el-drawer>

    <el-dialog v-model="drillDlg" :title="drillTitle" width="880px" class="drill-dialog">
      <div class="dlg-note" v-if="drillNote">{{ drillNote }}</div>
      <el-table :data="drillRows" border max-height="420">
        <el-table-column v-for="c in drillCols" :key="c.prop" :prop="c.prop" :label="c.label" :width="c.width" :align="c.align || 'left'" :min-width="c.minWidth">
          <template #default="{ row }">
            <span v-if="c.prop === 'amount' || c.prop === 'bookAmount'">¥ {{ money(row[c.prop]) }}</span>
            <span v-else-if="c.prop === 'qty' || c.prop === 'qtyOnHand'">{{ qty(row[c.prop]) }}</span>
            <span v-else>{{ row[c.prop] == null || row[c.prop] === '' ? '—' : row[c.prop] }}</span>
          </template>
        </el-table-column>
        <template #empty><div class="empty-box">当前条件下没有行</div></template>
      </el-table>
      <template #footer><el-button @click="drillDlg = false">关闭</el-button></template>
    </el-dialog>

    <el-dialog v-model="calibDlg" title="成本口径与计算规则" width="760px">
      <div class="calib">
        <div class="calib-sec">
          <div class="calib-title">期间与卡片口径</div>
          <ul>
            <li>采购入库金额 = 期间内「已入库」入库单的金额合计；按物资、批次、仓库过滤，采购入库不归属使用单位与船舶/航段。</li>
            <li>期间入库单中含种子标注的「期初入库」导入单（备注为不计入当期采购成本）；页面按入库金额一并列示，耗用与损失成本仍只取已确认核销单。</li>
            <li>期末库存价值 = 当前库存台账的账面金额合计（时点 {{ s.stockAt }}），库存为当前快照，不随历史期间回滚。</li>
            <li>正常耗用成本 = 期间内「已确认」且未红冲的核销单中，类型为使用消耗的金额合计。</li>
            <li>损失/废弃金额 = 同期已确认核销单中，类型为损坏、报废、遗失的金额合计。</li>
            <li>缺价行数 = 期间明细中数量大于 0 但缺少单位成本/金额的行数；这些行保留数量并标「金额待核实」。</li>
          </ul>
        </div>
        <div class="calib-sec">
          <div class="calib-title">计价与分摊</div>
          <ul>
            <li>计价版本：{{ pricingVersion }}</li>
            <li>单位成本优先取批次入库单价，其次取库存账面单价，最后回落到物资参考价；附加费用按数量分摊。</li>
            <li>发放成本按出库单均价（金额/数量）还原；出库单只有单头时，按领用明细的数量与单价核算。</li>
            <li>已红冲、草稿、待审核、待确认的核销单不计入成本，只在对账页列出或说明。</li>
          </ul>
        </div>
        <div class="example-note">{{ exampleNote }}</div>
      </div>
      <template #footer><el-button type="primary" @click="calibDlg = false">知道了</el-button></template>
    </el-dialog>

    <el-dialog v-model="docDlg" :title="docTitle" width="640px">
      <el-descriptions :column="1" border size="small">
        <el-descriptions-item v-for="(r, i) in docFields" :key="i" :label="r.label">{{ r.value }}</el-descriptions-item>
      </el-descriptions>
      <div class="dlg-note">原单数据来自后端只读种子，页面不做改写。</div>
      <template #footer><el-button @click="docDlg = false">关闭</el-button></template>
    </el-dialog>

    <el-dialog v-model="reportDlg" title="期间成本报告 · 预览" width="980px" class="report-dialog">
      <div v-if="rep" class="rp">
        <div class="rp-head">
          <div>
            <div class="rp-title">{{ rep.reportNo }}</div>
            <div class="muted">生成 {{ rep.generatedAt }} · {{ rep.generatedBy }} · {{ rep.currency }}</div>
          </div>
          <el-tag effect="plain">期间 {{ rep.period }}</el-tag>
        </div>
        <div class="rp-grid">
          <div class="rp-item"><span>统计条件</span><b>{{ rep.condText }}</b></div>
          <div class="rp-item"><span>计价版本</span><b>{{ rep.pricingVersion }}</b></div>
          <div class="rp-item"><span>库存时点</span><b>{{ rep.stockAt }}</b></div>
          <div class="rp-item"><span>排除项</span><b>{{ excludedText }}</b></div>
        </div>
        <div class="rp-totals">
          <div><span>采购入库</span><b>¥ {{ money(rep.totals.purchase) }}</b></div>
          <div><span>期末库存</span><b>¥ {{ money(rep.totals.stock) }}</b></div>
          <div><span>正常耗用</span><b>¥ {{ money(rep.totals.consume) }}</b></div>
          <div><span>损失/废弃</span><b>¥ {{ money(rep.totals.loss) }}</b></div>
          <div><span>缺价行</span><b>{{ rep.totals.missing }} 行</b></div>
        </div>
        <div class="rp-sec-title">原始单据清单 · {{ rep.docCount }} 张</div>
        <el-table :data="rep.docs" border max-height="300" class="rp-table">
          <el-table-column prop="type" label="单据类型" width="132" />
          <el-table-column prop="docNo" label="单据号" width="164" />
          <el-table-column prop="date" label="日期" width="108" />
          <el-table-column prop="material" label="物资 / 单位" min-width="170" />
          <el-table-column prop="qty" label="数量" width="90" align="right" />
          <el-table-column prop="amount" label="金额" width="110" align="right" />
          <el-table-column prop="status" label="状态" width="92" />
          <el-table-column prop="link" label="关联单" width="160" />
        </el-table>
      </div>
      <template #footer>
        <el-button @click="reportDlg = false">关闭</el-button>
        <el-button type="primary" @click="doSaveReport">保存报告</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'
import * as L from '../mock/mat-lifecycle'

const loading = ref(false)
const tab = ref('board')
const detailDlg = ref(false)
const drillDlg = ref(false)
const calibDlg = ref(false)
const docDlg = ref(false)
const reportDlg = ref(false)
const reconTab = ref('amount')
const distBy = ref('cat')
const stateNonce = ref(0)

const f = reactive(L.defaultCond())
const applied = reactive(L.defaultCond())
const s = ref(L.stats(applied))
const rows = ref([])
const periodOpts = ref([])
const whOpts = ref([])
const orgOpts = ref([])
const locOpts = ref([])
const materials = ref([])
const batchOpts = ref([])
const dataError = ref('')
const cur = ref(null)
const events = ref([])
const costRows = ref([])
const instances = ref([])
const reportRows = ref([])
const rep = ref(null)
const docTitle = ref('')
const docFields = ref([])
const drillTitle = ref('')
const drillNote = ref('')
const drillRows = ref([])
const drillCols = ref([])

const pricingVersion = L.PRICING_VERSION
const priceOrder = L.PRICING_ORDER.join(' → ')
const exampleNote = L.EXAMPLE_NOTE

const condLabel = computed(() => L.condText(applied))
const trend = computed(() => { void stateNonce.value; return L.trend(applied) })
const distRows = computed(() => {
  void stateNonce.value
  if (distBy.value === 'task') {
    return L.distribution(applied, 'task').map((d) => ({
      key: d.key, label: d.label, amount: L.r2(d.consume + d.loss), color: '#5b6b83',
      meta: '耗用 ¥ ' + L.money(d.consume + d.loss) + ' · ' + d.count + ' 行'
    }))
  }
  return L.distribution(applied, 'cat').map((d) => ({ key: d.key, label: d.label, amount: d.amount, color: d.color, meta: d.key === 'purchase' ? '期间入库单' : d.key === 'consume' ? '已确认核销' : '损坏/报废/遗失' }))
})
const distTotal = computed(() => L.r2(distRows.value.reduce((a, d) => a + L.num(d.amount), 0)) || 1)

const cards = computed(() => [
  { key: 'purchase', label: '期间采购入库金额', value: s.value.purchaseAmt, foot: 'CNY · ' + s.value.purchaseCount + ' 张入库单 · 数量 ' + L.qty(s.value.purchaseQty) },
  { key: 'stock', label: '期末库存价值', value: s.value.stockValue, foot: 'CNY · 时点 ' + s.value.stockAt + ' · ' + s.value.stockCount + ' 条库存' },
  { key: 'consume', label: '期间正常耗用成本', value: s.value.consumeAmt, foot: 'CNY · ' + s.value.consumeCount + ' 张已确认核销单 · 数量 ' + L.qty(s.value.consumeQty) },
  { key: 'loss', label: '损失 / 废弃金额', value: s.value.lossAmt, foot: 'CNY · ' + s.value.lossCount + ' 张损坏/报废/遗失 · 缺价 ' + s.value.missingPrice + ' 行' }
])

const batchGapCount = computed(() => rows.value.reduce((a, r) => a + (r.batchGap || 0), 0))
const rc = computed(() => { void stateNonce.value; return L.reconcile(applied) })
const excludedText = computed(() => {
  if (!rep.value) return '—'
  const o = rep.value.excluded || {}
  const parts = Object.keys(o).map((k) => k + ' ' + o[k] + ' 张')
  return parts.length ? parts.join('、') : '无'
})

const chart = computed(() => {
  const series = trend.value.series
  if (!series.length) return { w: 0, points: [], grid: [], purchaseLine: '', consumeLine: '', padL: 48, padR: 18 }
  const w = 660
  const padL = 54
  const padR = 18
  const top = 18
  const bottom = 34
  const innerW = w - padL - padR
  const innerH = 220 - top - bottom
  const max = Math.max(1, ...series.map((p) => Math.max(p.purchase, p.consume, p.loss)))
  const y = (v) => top + innerH - (L.num(v) / max) * innerH
  const x = (i) => padL + (series.length === 1 ? innerW / 2 : (innerW * i) / (series.length - 1))
  const points = series.map((p, i) => ({ month: p.month, x: x(i), purchaseY: y(p.purchase), consumeY: y(p.consume), ...p }))
  const grid = [0, 0.25, 0.5, 0.75, 1].map((t) => ({ y: top + innerH * t, label: shortMoney(max * (1 - t)) }))
  return {
    w, points, grid, padL, padR,
    purchaseLine: points.map((p) => p.x + ',' + p.purchaseY).join(' '),
    consumeLine: points.map((p) => p.x + ',' + p.consumeY).join(' ')
  }
})

function shortMoney(v) {
  const n = L.num(v)
  if (Math.abs(n) >= 10000) return (n / 10000).toFixed(Math.abs(n) >= 1000000 ? 0 : 1) + '万'
  return L.money(n)
}
function distPct(d) { return Math.max(0, Math.min(100, Math.round((L.num(d.amount) / distTotal.value) * 100))) }
function money(v) { return L.money(v) }
function qty(v) { return L.qty(v) }
function qualityType(q) { return q === '可用' ? 'success' : q === '批次待补' ? 'warning' : q === '金额待核实' ? 'danger' : 'info' }
function stageKey(st) { return st === '采购' ? 'pur' : st === '入库' ? 'in' : st === '发放' ? 'out' : st === '核销' ? 'wo' : 'scrap' }

function snapshot() {
  s.value = L.stats(applied)
  rows.value = L.materialRows(applied)
  reportRows.value = L.reports()
  batchOpts.value = L.batchesOf(applied.material)
  stateNonce.value += 1
}
function applyFilters() {
  Object.assign(applied, f)
  snapshot()
}
function resetFilters() {
  const d = L.defaultCond()
  Object.assign(f, d)
  Object.assign(applied, d)
  batchOpts.value = L.batchesOf('')
  snapshot()
}
function onMaterial() {
  if (f.batch) f.batch = ''
  batchOpts.value = L.batchesOf(f.material)
  applyFilters()
}

async function reload() {
  loading.value = true
  dataError.value = ''
  try {
    await L.ensureLoaded()
    periodOpts.value = L.periods()
    whOpts.value = L.warehouses()
    orgOpts.value = L.orgs()
    locOpts.value = L.locations()
    materials.value = L.materialOptions()
    const d = L.defaultCond()
    Object.assign(f, d)
    Object.assign(applied, d)
    batchOpts.value = L.batchesOf('')
    snapshot()
  } catch (e) {
    dataError.value = e && e.message ? e.message : String(e)
    ElMessage.error('成本数据加载失败：' + dataError.value)
  } finally {
    loading.value = false
  }
}

function openDetail(row) {
  cur.value = row
  events.value = L.lifecycleOf(row.code)
  costRows.value = L.costTableOf(row.code)
  instances.value = L.instancesOf(row.code)
  detailDlg.value = true
}

function openDrill(key) {
  drillDlg.value = true
  if (key === 'purchase') {
    drillTitle.value = '期间采购入库金额 · 下钻'
    drillNote.value = '口径：期间内已入库单据金额合计（含期初存量导入单）；采购入库不归属使用单位与船舶/航段。'
    drillRows.value = L.purchaseRows(applied)
    drillCols.value = [{ prop: 'docNo', label: '入库单号', width: 168 }, { prop: 'date', label: '日期', width: 112 }, { prop: 'materialName', label: '物资', minWidth: 150 }, { prop: 'batchNo', label: '批次', width: 150 }, { prop: 'qty', label: '数量', width: 90, align: 'right' }, { prop: 'amount', label: '金额', width: 120, align: 'right' }]
  } else if (key === 'stock') {
    drillTitle.value = '期末库存价值 · 下钻'
    drillNote.value = '口径：当前库存台账账面金额合计，时点 ' + s.value.stockAt + '；不随历史期间回滚。'
    drillRows.value = L.stockRows(applied)
    drillCols.value = [{ prop: 'materialName', label: '物资', minWidth: 150 }, { prop: 'warehouse', label: '仓库', width: 96 }, { prop: 'batchNo', label: '批次', width: 156 }, { prop: 'qtyOnHand', label: '现存量', width: 92, align: 'right' }, { prop: 'bookPrice', label: '账面单价', width: 108, align: 'right' }, { prop: 'bookAmount', label: '账面金额', width: 120, align: 'right' }]
  } else {
    const loss = key === 'loss'
    drillTitle.value = (loss ? '损失 / 废弃金额' : '期间正常耗用成本') + ' · 下钻'
    drillNote.value = '口径：期间内已确认且未红冲的核销单；' + (loss ? '含损坏、报废、遗失。' : '仅含使用消耗。')
    drillRows.value = L.dueLines(applied).filter((r) => r.kind === 'writeoff' && (loss ? L.LOSS_TYPES.includes(r.type) : L.CONSUME_TYPES.includes(r.type)))
    drillCols.value = [{ prop: 'docNo', label: '核销单号', width: 168 }, { prop: 'date', label: '确认时间', width: 150 }, { prop: 'materialName', label: '物资', minWidth: 140 }, { prop: 'type', label: '类型', width: 92 }, { prop: 'qty', label: '数量', width: 86, align: 'right' }, { prop: 'amount', label: '金额', width: 116, align: 'right' }, { prop: 'reqNo', label: '关联申请', width: 160 }]
  }
}

function openCalib() { calibDlg.value = true }

function openDoc(e) {
  const fields = []
  let title = e.stage + ' · ' + e.docNo
  if (e.stage === '入库') {
    const r = (L._state().inbound || []).find((x) => x.inboundNo === e.docNo)
    if (r) {
      title = '入库单 ' + r.inboundNo
      fields.push({ label: '入库时间', value: r.inboundAt || '—' }, { label: '仓库 / 库位', value: (r.warehouse || '—') + ' ' + (r.location || '') }, { label: '批次号', value: r.batchNo || '未登记' }, { label: '数量 / 单位', value: L.qty(r.qty) + ' ' + (r.unit || '') }, { label: '单价 / 金额', value: '¥ ' + L.money(r.unitPrice) + ' / ¥ ' + L.money(r.amount) }, { label: '采购单 / 供应商', value: (r.purchaseNo || '未关联') + ' / ' + (r.supplier || '—') }, { label: '状态', value: r.status || '—' })
    }
  } else if (e.stage === '采购') {
    fields.push({ label: '采购单号', value: e.linkNo || e.docNo }, { label: '供应商', value: e.object || '—' }, { label: '数量', value: L.qty(e.qty) }, { label: '说明', value: e.note || '—' })
  } else if (e.stage === '发放') {
    const r = (L._state().outbound || []).find((x) => x.outboundNo === e.docNo)
    if (r) {
      title = '出库单 ' + r.outboundNo
      fields.push({ label: '交付时间', value: r.issuedAt || '—' }, { label: '仓库', value: r.warehouse || '—' }, { label: '类型', value: r.outboundType || '—' }, { label: '实发数量 / 金额', value: L.qty(r.totalQty) + ' / ¥ ' + L.money(r.totalAmount) }, { label: '领用单位 / 领用人', value: (r.reqOrg || '—') + ' / ' + (r.requisitioner || '—') }, { label: '签收状态', value: (r.signStatus || '—') + ' ' + (r.signer || '') }, { label: '来源申请', value: r.reqNo || '—' })
    } else {
      fields.push({ label: '出库单', value: e.docNo }, { label: '来源申请', value: e.linkNo || '—' }, { label: '说明', value: e.note || '出库单仅有单头，明细按领用单还原' })
    }
  } else {
    const r = (L._state().writeoff || []).find((x) => x.writeoffNo === e.docNo)
    if (r) {
      title = '消耗核销单 ' + r.writeoffNo
      fields.push({ label: '核销类型', value: r.writeoffType || '—' }, { label: '确认时间', value: r.confirmAt || '—' }, { label: '数量 / 金额', value: L.qty(r.qty) + ' / ¥ ' + L.money(r.amount) }, { label: '批次 / 实物', value: (r.batchNo || '未登记') + ' / ' + (r.instanceCode || '—') }, { label: '原因', value: r.reason || '—' }, { label: '关联申请 / 出库', value: (r.reqNo || '—') + ' / ' + (r.outboundNo || '—') }, { label: '状态 / 红冲', value: (r.status || '—') + ' / ' + (r.redFlag || '否') })
    }
  }
  if (!fields.length) fields.push({ label: '单据号', value: e.docNo }, { label: '说明', value: e.note || '无更多单据字段' })
  docTitle.value = title
  docFields.value = fields
  docDlg.value = true
}

function openReport() {
  rep.value = L.reportInfo(applied)
  reportDlg.value = true
}
function doSaveReport() {
  const res = L.saveReport(applied)
  if (!res.ok) { ElMessage.warning(res.msg || '保存失败'); return }
  reportRows.value = L.reports()
  rep.value = res.info
  ElMessage.success('报告已生成：' + res.report.reportNo)
}

onMounted(reload)
</script>

<style scoped>
.lc-page { padding: 18px 20px 28px; }
.page-head .crumbs { font-size: 12px; color: #6b7a90; margin-bottom: 10px; }
.page-head .crumbs .sep { margin: 0 6px; color: #a9b5c6; }
.page-head .crumbs .cur { color: #1f2d3d; }
.head-row { display: flex; align-items: flex-start; justify-content: space-between; gap: 16px; }
.head-row h1 { margin: 0 0 6px; font-size: 20px; color: #1f2d3d; }
.head-row .sub { margin: 0; font-size: 12px; color: #76859a; }
.head-actions { display: flex; gap: 8px; flex-shrink: 0; }

.filter-panel { margin-top: 14px; padding: 12px 14px 8px; background: #fff; border: 1px solid #e6ebf2; border-radius: 8px; }
.f-grid { display: flex; flex-wrap: wrap; gap: 8px 12px; align-items: center; }
.f-item { display: flex; align-items: center; gap: 6px; font-size: 12px; color: #5b6b83; }
.f-actions { margin-left: auto; display: flex; gap: 6px; }
.scope-line { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; margin-top: 10px; padding-top: 8px; border-top: 1px dashed #eef2f7; font-size: 12px; color: #76859a; }
.scope-tag { padding: 1px 7px; border-radius: 3px; background: #eef4ff; color: #1845a0; font-weight: 600; }
.scope-warn { color: #2f9e6d; }
.scope-warn.is-warn { color: #c0392b; }
.scope-line .dot { color: #c2ccd9; }
.scope-cond { margin-left: auto; color: #5b6b83; }

.lc-tabs { margin-top: 14px; }
.kpi-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px; }
.kpi-card { padding: 14px 16px; background: #fff; border: 1px solid #e6ebf2; border-radius: 10px; cursor: pointer; transition: box-shadow .18s, transform .18s; }
.kpi-card:hover { box-shadow: 0 6px 18px rgba(24, 69, 160, .10); transform: translateY(-1px); }
.kpi-head { display: flex; justify-content: space-between; align-items: center; font-size: 12px; color: #5b6b83; }
.kpi-go { color: #a9b5c6; font-size: 11px; }
.kpi-card:hover .kpi-go { color: #1845a0; }
.kpi-value { margin: 8px 0 6px; font-size: 24px; font-weight: 700; color: #1f2d3d; font-variant-numeric: tabular-nums; }
.kpi-value small { font-size: 13px; color: #76859a; margin-right: 4px; }
.kpi-foot { font-size: 11px; color: #8b9ab0; line-height: 1.6; }
.kpi-purchase { border-top: 3px solid #1845a0; }
.kpi-stock { border-top: 3px solid #5a6f8f; }
.kpi-consume { border-top: 3px solid #2f9e6d; }
.kpi-loss { border-top: 3px solid #d9534f; }

.chart-grid { display: grid; grid-template-columns: minmax(0, 1.6fr) minmax(340px, 1fr); gap: 12px; margin-top: 12px; }
.panel { background: #fff; border: 1px solid #e6ebf2; border-radius: 10px; padding: 14px 16px; }
.panel-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; }
.panel-title { font-size: 14px; font-weight: 600; color: #1f2d3d; }
.panel-sub { margin-top: 3px; font-size: 11px; color: #8b9ab0; line-height: 1.6; }
.mini-tag { padding: 2px 8px; border-radius: 10px; background: #f3f6fb; color: #6b7a90; font-size: 11px; white-space: nowrap; }
.trend-wrap { margin-top: 6px; }
.trend-svg { width: 100%; height: 220px; }
.grid-line { stroke: #eef2f7; stroke-width: 1; }
.axis-label { fill: #9aa8bb; font-size: 10px; }
.line-consume { fill: none; stroke: #2f9e6d; stroke-width: 2.2; }
.line-purchase { fill: none; stroke: #1845a0; stroke-width: 1.8; stroke-dasharray: 5 4; }
.dot-consume { fill: #2f9e6d; }
.dot-purchase { fill: #1845a0; }
.trend-legend { display: flex; gap: 16px; flex-wrap: wrap; align-items: center; font-size: 11px; color: #6b7a90; margin-top: 2px; }
.lg { display: inline-block; width: 14px; height: 0; margin-right: 5px; vertical-align: middle; border-top: 2px solid; }
.lg-consume { border-color: #2f9e6d; }
.lg-purchase { border-color: #1845a0; border-top-style: dashed; }
.chart-empty { padding: 40px 0; text-align: center; color: #9aa8bb; font-size: 12px; }
.dist-list { margin-top: 12px; display: flex; flex-direction: column; gap: 12px; }
.dist-top { display: flex; justify-content: space-between; font-size: 12px; color: #42536b; }
.dist-top b { color: #1f2d3d; font-variant-numeric: tabular-nums; }
.dist-bar { margin-top: 5px; height: 6px; background: #f1f4f9; border-radius: 4px; overflow: hidden; }
.dist-bar i { display: block; height: 100%; border-radius: 4px; }
.dist-foot { margin-top: 4px; font-size: 11px; }

.list-panel { margin-top: 12px; }
.list-meta { font-size: 11px; }
.lc-table { margin-top: 12px; }
.mat-cell { line-height: 1.5; }
.mat-name { font-weight: 600; color: #1f2d3d; }
.is-loss { color: #c0392b; }
.muted { color: #8b9ab0; }
.empty-box { padding: 26px 0; text-align: center; color: #9aa8bb; font-size: 12px; }

.recon-strip { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px; margin-bottom: 12px; }
.recon-card { background: #fff; border: 1px solid #e6ebf2; border-radius: 10px; padding: 14px 16px; }
.recon-card.is-warn { border-color: #f3d6a3; background: #fffdf6; }
.recon-card.is-ok { border-color: #d5ebdf; }
.rc-num { font-size: 24px; font-weight: 700; color: #1f2d3d; }
.rc-label { margin-top: 4px; font-size: 12px; color: #42536b; font-weight: 600; }
.rc-foot { font-size: 11px; line-height: 1.6; margin-top: 4px; }
.inner-tabs { margin-top: 8px; }
.rc-table { margin-top: 8px; }
.rc-note { margin-left: 6px; font-size: 11px; }
.report-panel { margin-top: 12px; }
.report-table { margin-top: 12px; }

.dw-body { padding: 4px 4px 10px; }
.dw-head { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 1px solid #eef2f7; padding-bottom: 10px; }
.dw-title { font-size: 18px; font-weight: 700; color: #1f2d3d; }
.dw-title .muted { font-size: 12px; font-weight: 400; margin-left: 6px; }
.dw-sub { margin-top: 4px; font-size: 12px; color: #76859a; }
.dw-head-right { display: flex; align-items: center; gap: 10px; }
.dw-stats { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 8px; margin: 12px 0; }
.dw-stat { background: #f7f9fc; border-radius: 6px; padding: 8px 10px; }
.dw-stat span { display: block; font-size: 11px; color: #8b9ab0; }
.dw-stat b { display: block; margin-top: 3px; font-size: 13px; color: #1f2d3d; font-variant-numeric: tabular-nums; }
.dw-cols { display: grid; grid-template-columns: minmax(0, 1.55fr) minmax(320px, 1fr); gap: 16px; }
.dw-sec-title { margin: 8px 0 10px; font-size: 13px; font-weight: 600; color: #1f2d3d; }
.dw-sec-title .muted { font-size: 11px; font-weight: 400; margin-left: 6px; }
.tl { border-left: 1px solid #e6ebf2; margin-left: 6px; padding-left: 16px; }
.tl-row { position: relative; padding-bottom: 12px; }
.tl-dot { position: absolute; left: -21px; top: 4px; width: 9px; height: 9px; border-radius: 50%; background: #b9c4d4; box-shadow: 0 0 0 3px #fff; }
.tl-dot.st-pur { background: #1845a0; }
.tl-dot.st-in { background: #5a6f8f; }
.tl-dot.st-out { background: #e6a23c; }
.tl-dot.st-wo { background: #2f9e6d; }
.tl-dot.st-scrap { background: #d9534f; }
.tl-top { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.tl-stage { font-size: 12px; font-weight: 600; color: #1f2d3d; }
.tl-date { font-size: 11px; color: #8b9ab0; }
.tl-doc { font-size: 12px; padding: 0; height: auto; }
.tl-batch { font-size: 10px; padding: 1px 6px; border-radius: 3px; background: #f1f4f9; color: #5b6b83; }
.tl-batch.is-gap { background: #fff7e8; color: #b7791f; }
.tl-inst { font-size: 10px; padding: 1px 6px; border-radius: 3px; background: #eef4ff; color: #1845a0; }
.tl-meta { display: flex; flex-wrap: wrap; gap: 4px 14px; margin-top: 4px; font-size: 11px; color: #6b7a90; }
.tl-meta b { color: #1f2d3d; font-weight: 600; }
.tl-note { margin-top: 3px; font-size: 11px; }
.cost-table { margin-bottom: 8px; }
.inst-list { display: flex; flex-direction: column; gap: 8px; max-height: 280px; overflow: auto; }
.inst-item { border: 1px solid #eef2f7; border-radius: 6px; padding: 7px 9px; }
.inst-code { font-size: 12px; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; color: #1845a0; }
.inst-item .muted { font-size: 11px; line-height: 1.6; }
.side-note { font-size: 12px; line-height: 1.7; }
.side-kv { display: flex; flex-direction: column; gap: 8px; font-size: 12px; }
.side-kv > div { display: flex; justify-content: space-between; gap: 12px; }
.side-kv span { color: #8b9ab0; flex-shrink: 0; }
.side-kv b { color: #1f2d3d; font-weight: 500; text-align: right; }
.example-note { margin-top: 12px; padding: 8px 10px; background: #fffdf3; border: 1px solid #f3e7c0; border-radius: 6px; font-size: 11px; color: #8a6d1f; line-height: 1.7; }
.dlg-note { margin-bottom: 10px; padding: 7px 10px; background: #f7f9fc; border-left: 2px solid #1845a0; font-size: 12px; color: #5b6b83; line-height: 1.6; }
.calib-sec { margin-bottom: 12px; }
.calib-title { font-size: 13px; font-weight: 600; color: #1f2d3d; margin-bottom: 4px; }
.calib ul { margin: 0; padding-left: 18px; font-size: 12px; color: #5b6b83; line-height: 1.9; }
.report-dialog .rp-head { display: flex; justify-content: space-between; align-items: flex-start; }
.rp-title { font-size: 16px; font-weight: 700; color: #1f2d3d; }
.rp-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px 16px; margin: 12px 0; font-size: 12px; }
.rp-item { display: flex; gap: 10px; }
.rp-item span { color: #8b9ab0; flex-shrink: 0; }
.rp-item b { color: #1f2d3d; font-weight: 500; }
.rp-totals { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 8px; margin: 12px 0; }
.rp-totals > div { background: #f7f9fc; border-radius: 6px; padding: 8px 10px; }
.rp-totals span { display: block; font-size: 11px; color: #8b9ab0; }
.rp-totals b { display: block; margin-top: 3px; font-size: 13px; color: #1f2d3d; }
.rp-sec-title { margin: 10px 0 8px; font-size: 13px; font-weight: 600; color: #1f2d3d; }
@media (max-width: 1280px) {
  .kpi-grid, .recon-strip { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .chart-grid { grid-template-columns: minmax(0, 1fr); }
  .dw-cols { grid-template-columns: minmax(0, 1fr); }
  .dw-stats { grid-template-columns: repeat(3, minmax(0, 1fr)); }
}
</style>
