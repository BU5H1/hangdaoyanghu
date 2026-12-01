<template>
  <div class="page-wrap">
    <el-breadcrumb separator="/" class="crumb">
      <el-breadcrumb-item>航道养护尺度动态管理</el-breadcrumb-item>
      <el-breadcrumb-item>养护物资器材管理</el-breadcrumb-item>
      <el-breadcrumb-item>物资需求预测</el-breadcrumb-item>
    </el-breadcrumb>

    <div class="page-head">
      <div class="ph-main">
        <h3>物资需求预测</h3>
        <div class="sub">
          按类别 / 仓库 / 历史区间测算未来用量：预计用量 = 历史月均 × 季节因子 × 情景系数 + 计划工程量折算，再结合储备目标、可用库存与在途给出建议补充量；结果可留痕调整并引用至采购申请
          <span v-if="dataError" class="data-warn"> · {{ dataError }}</span>
        </div>
      </div>
      <div class="head-actions">
        <el-button type="primary" @click="openPrecheck">
          <el-icon><TrendCharts /></el-icon>生成预测
        </el-button>
        <el-button plain @click="openVersions">
          <el-icon><Clock /></el-icon>历史版本
        </el-button>
        <el-button plain @click="reloadRows">
          <el-icon><Refresh /></el-icon>刷新
        </el-button>
      </div>
    </div>

    <div class="panel filter-panel">
      <el-form :inline="true" class="f-form" @submit.prevent>
        <el-form-item label="物资类别">
          <el-select v-model="cond.cat1" placeholder="全部类别" clearable style="width: 140px">
            <el-option v-for="c in catOpts" :key="c" :label="c" :value="c" />
          </el-select>
        </el-form-item>
        <el-form-item label="仓库">
          <el-select v-model="cond.warehouse" placeholder="全部仓库" clearable style="width: 132px">
            <el-option v-for="w in whOpts" :key="w" :label="w" :value="w" />
          </el-select>
        </el-form-item>
        <el-form-item label="历史区间">
          <el-select v-model="cond.historyMonths" style="width: 118px">
            <el-option v-for="h in HIST" :key="h.value" :label="h.label" :value="h.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="预测区间">
          <el-select v-model="cond.forecastMonths" style="width: 128px">
            <el-option v-for="p in PERIODS" :key="p.value" :label="p.label" :value="p.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="期间粒度">
          <el-radio-group v-model="cond.grain" size="small">
            <el-radio-button v-for="g in GRAINS" :key="g.value" :value="g.value">{{ g.label }}</el-radio-button>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="适用情景">
          <el-radio-group v-model="cond.scene" size="small">
            <el-radio-button v-for="s in SCENES" :key="s.value" :value="s.value">{{ s.label }}</el-radio-button>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <div class="basis" :class="{ warn: cond.scene === 'typhoon' }">
        <div class="basis-t">{{ sceneInfo.label }} · 参数依据</div>
        <div class="basis-d">{{ sceneInfo.desc }}</div>
        <div class="basis-n">{{ sceneInfo.note }}</div>
      </div>
    </div>

    <div class="panel task-strip" v-if="lastTask">
      <div class="ts-left">
        <el-tag size="small" :type="taskType(lastTask.status)">{{ lastTask.status }}</el-tag>
        <span class="mono">{{ lastTask.taskNo }}</span>
        <span class="muted">{{ condLabel(lastTask.cond) }}</span>
        <span class="muted">· {{ lastTask.createdAt }} · 用时 {{ lastTask.duration }}s</span>
        <span v-if="lastTask.status === '失败'" class="ts-fail">{{ lastTask.failReason }}</span>
      </div>
      <div class="ts-actions">
        <el-button size="small" plain v-if="lastTask.status === '失败'" @click="retryTask">按原条件重试</el-button>
        <el-button size="small" plain v-if="lastTask.versionNo" @click="openVersion(lastTask.versionNo)">查看结果</el-button>
      </div>
    </div>

    <div class="panel list-panel" v-loading="loading">
      <div class="list-head">
        <div class="lh-left">
          <div class="toolbar-title">预测结果</div>
          <el-tag v-if="curVersion" size="small" effect="dark" class="ver-tag">{{ curVersion.label }}</el-tag>
          <el-tag v-if="readOnly" size="small" type="info" effect="plain">历史版本只读</el-tag>
          <span class="muted" v-if="curVersion">
            {{ curVersion.generatedAt }} · {{ curVersion.generatedBy }} · {{ condLabel(curVersion.cond) }}
          </span>
        </div>
        <div class="lh-right">
          <span class="muted">
            覆盖 <b>{{ rows.length }}</b> 项 · 建议补充合计 <b class="amt">{{ fmt(totalSuggest) }}</b>
            <span v-if="dirty" class="dirty">· 条件已修改，需重新生成</span>
          </span>
        </div>
      </div>

      <div class="example-bar">
        <el-icon><InfoFilled /></el-icon>
        <span>
          示例口径（示例数据）：预计耗用 30 件 + 期末储备 10 件 − 可用 18 件 − 期内到货 8 件 = 建议补充 14 件；实际结果按逐行依据计算，历史区间不足时只展示可支持的估计
        </span>
      </div>

      <div class="batch-bar">
        <span class="muted">
          已选 {{ selection.length }} 行<span v-if="selection.length"> · 引用合计 {{ fmt(selectedQty) }}</span>
          <span v-if="readOnly" class="hint"> · 历史版本不可引用，请先重新计算</span>
        </span>
        <div class="bb-actions">
          <el-button size="small" type="primary" plain :disabled="!canReferSelection" @click="openRefer(selection.map((r) => r.materialCode))">
            <el-icon><ShoppingCart /></el-icon>引用至采购申请
          </el-button>
        </div>
      </div>

      <el-table
        :data="rows"
        class="wk-table"
        size="small"
        border
        row-key="materialCode"
        @selection-change="onSelect"
        @row-click="openDrawer"
      >
        <el-table-column type="selection" width="42" />
        <el-table-column label="物资" min-width="196">
          <template #default="{ row }">
            <div class="mat-name">{{ row.materialName }}</div>
            <div class="who-sub">{{ row.specModel }}</div>
            <div class="who-sub mono">{{ row.materialCode }}</div>
          </template>
        </el-table-column>
        <el-table-column prop="unit" label="单位" width="62" />
        <el-table-column label="预计用量" width="120" align="right">
          <template #default="{ row }">
            <div class="mono">{{ fmt(row.forecastQty) }}</div>
            <div class="num-sub" v-if="row.quality !== 'est'">区间 {{ fmt(row.lowerQty) }} ~ {{ fmt(row.upperQty) }}</div>
            <div class="num-sub" v-else>无可支持区间 · 仅按计划估算</div>
          </template>
        </el-table-column>
        <el-table-column label="储备目标" width="88" align="right">
          <template #default="{ row }"><span class="mono">{{ fmt(row.safetyStock) }}</span></template>
        </el-table-column>
        <el-table-column label="可用库存" width="90" align="right">
          <template #default="{ row }"><span class="mono">{{ fmt(row.availableQty) }}</span></template>
        </el-table-column>
        <el-table-column label="可用在途" width="90" align="right">
          <template #default="{ row }"><span class="mono">{{ fmt(row.onwayQty) }}</span></template>
        </el-table-column>
        <el-table-column label="建议补充量" width="126" align="right">
          <template #default="{ row }">
            <div class="mono amt">{{ fmt(row.effectiveQty) }}</div>
            <div class="num-sub">
              <span v-if="row.manualQty !== null">人工调整，系统 {{ fmt(row.suggestQty) }}</span>
              <span v-else>系统建议</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="需求日期" width="104">
          <template #default="{ row }"><span class="mono">{{ row.demandDate }}</span></template>
        </el-table-column>
        <el-table-column label="数据质量" width="96">
          <template #default="{ row }">
            <el-tag size="small" :type="qualityType(row.quality)" effect="plain">{{ row.dataStatus }}</el-tag>
            <div class="num-sub" v-if="row.sampleMonths">样本 {{ row.sampleMonths }} 月</div>
          </template>
        </el-table-column>
        <el-table-column label="申请单号" width="132">
          <template #default="{ row }">
            <el-link v-if="row.refApplyNo" type="primary" :underline="false" class="mono small" @click.stop="openDrawer(row)">{{ row.refApplyNo }}</el-link>
            <span v-else class="muted">—</span>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="78" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" size="small" @click.stop="openDrawer(row)">依据</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <el-dialog v-model="preDlg" title="生成预测 · 计算前确认" width="740px">
      <template v-if="pre">
        <div class="pre-cond">{{ condLabel(pre.cond) }}</div>
        <div class="pre-grid">
          <div class="pre-block">
            <div class="pre-t">可用月份</div>
            <div class="month-chips">
              <el-tag
                v-for="m in pre.histMonths"
                :key="m"
                size="small"
                :type="pre.availableMonths.indexOf(m) >= 0 ? 'success' : 'info'"
                :effect="pre.availableMonths.indexOf(m) >= 0 ? 'light' : 'plain'"
              >{{ m }}{{ pre.availableMonths.indexOf(m) >= 0 ? '' : ' 无数据' }}</el-tag>
            </div>
            <div class="muted small-note">统计口径：出库流水按核销月汇总，不做插值、不补造历史</div>
          </div>
          <div class="pre-block">
            <div class="pre-t">计划覆盖</div>
            <div class="pre-kv">物资 <b>{{ pre.coverage.materials }}</b> 项 · 有历史核销 <b>{{ pre.coverage.withHistory }}</b> 项</div>
            <div class="pre-kv">仓库 <b>{{ pre.coverage.warehouses }}</b> 个 · 类别 <b>{{ pre.coverage.categories }}</b> 个</div>
            <div class="pre-kv">预测区间 <b>{{ pre.window.forecastStart }} ~ {{ pre.window.forecastEnd }}</b></div>
          </div>
        </div>
        <div class="pre-block">
          <div class="pre-t">缺失输入</div>
          <div v-if="!pre.missing.length && !pre.blocked" class="ok-line">无缺失，可直接计算</div>
          <div v-else-if="!pre.missing.length" class="miss-list">
            <div class="miss">
              <el-icon><Warning /></el-icon>
              <b>缺少历史核销</b>
              <span>历史区间内没有出库核销记录，无法建立月度消耗序列</span>
            </div>
          </div>
          <div v-else class="miss-list">
            <div class="miss" v-for="(m, i) in pre.missing" :key="i">
              <el-icon><Warning /></el-icon>
              <b>{{ m.name }}</b>
              <span>{{ m.reason }}</span>
            </div>
          </div>
        </div>
        <div class="pre-foot muted">截止时点 {{ pre.deadline }} · 结果写入新版本，原版本与已引用的采购申请保持不变</div>
        <el-alert v-if="pre.sceneWarn" :title="pre.sceneWarn" type="warning" :closable="false" show-icon class="pre-alert" />
        <el-alert v-else-if="!pre.availableMonths.length" title="历史区间内没有出库核销记录，按当前条件计算会失败；可放宽类别、仓库或历史区间后重试" type="warning" :closable="false" show-icon class="pre-alert" />
      </template>
      <template #footer>
        <el-button @click="preDlg = false">取消</el-button>
        <el-button type="primary" @click="confirmRun">开始计算</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="taskDlg" title="预测计算任务" width="470px" :close-on-click-modal="false" :show-close="false">
      <div class="task-line" v-if="task">
        <span class="mono">{{ task.taskNo }}</span>
        <el-tag size="small" type="warning">计算中</el-tag>
      </div>
      <el-progress :percentage="progress" :stroke-width="8" class="task-progress" />
      <div class="steps">
        <div class="step" v-for="(s, i) in STEPS" :key="i" :class="{ done: i < stepIdx, cur: i === stepIdx }">
          <span class="step-dot">{{ i < stepIdx ? '✓' : i + 1 }}</span>{{ s }}
        </div>
      </div>
      <div class="muted small-note">条件：{{ task ? condLabel(task.cond) : '' }}</div>
    </el-dialog>

    <el-dialog v-model="versionDlg" title="历史版本" width="960px">
      <div class="ver-hint">
        每次「生成预测」产生一个新版本；采购申请引用的是当时的版本，重新计算不会改写已引用审批单采用的建议量。
      </div>
      <el-table :data="versionList" size="small" border>
        <el-table-column label="版本" width="196">
          <template #default="{ row }">
            <el-tag size="small" effect="dark" class="ver-tag">{{ row.label }}</el-tag>
            <el-tag v-if="row.versionNo === curVersionNo" size="small" type="success" effect="plain" class="ml4">当前</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="generatedAt" label="生成时间" width="152" />
        <el-table-column prop="generatedBy" label="生成人" width="96" />
        <el-table-column label="条件" min-width="230">
          <template #default="{ row }"><span class="small">{{ condLabel(row.cond) }}</span></template>
        </el-table-column>
        <el-table-column label="覆盖" width="72" align="right">
          <template #default="{ row }">{{ row.rowCount }} 项</template>
        </el-table-column>
        <el-table-column label="已引用" width="86" align="right">
          <template #default="{ row }">{{ refCount(row.versionNo) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="96">
          <template #default="{ row }">
            <el-button link type="primary" size="small" @click="openVersion(row.versionNo)">查看</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-dialog>

    <el-dialog v-model="referDlg" title="引用至采购申请" width="760px">
      <div class="refer-hint">
        按选中行生成采购申请草稿并带入物资、数量、需求时间与预测版本；已引用行不可重复引用。
      </div>
      <el-form :inline="true" class="refer-form" @submit.prevent>
        <el-form-item label="申请部门">
          <el-select v-model="referForm.applyOrg" style="width: 168px">
            <el-option v-for="o in orgOpts" :key="o" :label="o" :value="o" />
          </el-select>
        </el-form-item>
        <el-form-item label="收货仓库">
          <el-select v-model="referForm.warehouse" style="width: 140px">
            <el-option v-for="w in whOpts" :key="w" :label="w" :value="w" />
          </el-select>
        </el-form-item>
      </el-form>
      <el-table :data="referRows" size="small" border>
        <el-table-column prop="materialName" label="物资" min-width="170" />
        <el-table-column prop="unit" label="单位" width="60" />
        <el-table-column label="引用数量" width="100" align="right">
          <template #default="{ row }"><span class="mono">{{ fmt(row.effectiveQty) }}</span></template>
        </el-table-column>
        <el-table-column prop="demandDate" label="需求日期" width="110" />
        <el-table-column prop="dataStatus" label="数据质量" width="100" />
      </el-table>
      <div class="refer-sum">合计 {{ referRows.length }} 项 · {{ fmt(referQty) }}</div>
      <div class="err" v-if="referError">{{ referError }}</div>
      <template #footer>
        <el-button @click="referDlg = false">取消</el-button>
        <el-button type="primary" :loading="referBusy" @click="confirmRefer">生成采购申请</el-button>
      </template>
    </el-dialog>

    <el-drawer v-model="drawer" size="1064px" :with-header="false" class="fc-drawer">
      <div class="dr-head" v-if="curRow">
        <div class="dr-title">
          <b>{{ curRow.materialName }}</b>
          <span class="mono">{{ curRow.materialCode }}</span>
          <span class="muted">{{ curRow.specModel }} · {{ curRow.unit }}</span>
          <el-tag v-if="curVersion" size="small" effect="dark" class="ver-tag">{{ curVersion.label }}</el-tag>
          <el-tag size="small" :type="qualityType(curRow.quality)">{{ curRow.dataStatus }}</el-tag>
          <el-tag v-if="curRow.refApplyNo" size="small" type="success" effect="plain">已引用 {{ curRow.refApplyNo }}</el-tag>
        </div>
        <el-button text @click="drawer = false">关闭</el-button>
      </div>

      <div class="dr-body" v-if="curRow">
        <div class="dr-top">
          <div class="dr-chart">
            <div class="dr-sec-t">消耗趋势与预测 <span class="muted">实线历史核销，虚线预测</span></div>
            <div class="legend">
              <span class="lg"><i class="lg-line hist"></i>历史核销</span>
              <span class="lg"><i class="lg-line fc"></i>预测</span>
              <span class="muted">{{ curRow.sampleMonths ? '样本 ' + curRow.sampleMonths + ' 个月有核销' : '无历史核销' }}</span>
            </div>
            <svg v-if="chart" :viewBox="'0 0 ' + chart.W + ' ' + chart.H" class="trend-svg" preserveAspectRatio="xMidYMid meet">
              <g v-for="(g, i) in chart.grid" :key="'g' + i">
                <line :x1="46" :x2="chart.W - 16" :y1="g.y" :y2="g.y" class="grid-line" />
                <text :x="38" :y="g.y + 4" class="axis-y">{{ g.label }}</text>
              </g>
              <polyline v-if="chart.hasHist" :points="chart.histPts" class="line-hist" />
              <polyline :points="chart.fcPts" class="line-fc" />
              <g v-for="(d, i) in chart.dots" :key="'d' + i">
                <circle :cx="d.x" :cy="d.y" r="3.4" :class="'dot-' + d.kind" />
                <text :x="d.x" :y="d.y - 8" class="dot-v">{{ d.v }}</text>
              </g>
              <text v-for="(l, i) in chart.labelsOut" :key="'l' + i" :x="l.x" :y="l.y" class="axis-x">{{ l.text }}</text>
            </svg>
            <div class="chart-note">{{ chartNote }}</div>
          </div>

          <div class="dr-break">
            <div class="dr-sec-t">用量分解</div>
            <div class="br-grid">
              <div class="br-card">
                <div class="br-k">计划工程量</div>
                <div class="br-v">{{ fmt(curRow.planQty) }}<span class="u">{{ curRow.unit }}</span></div>
                <div class="br-s">按关联养护计划任务工程量折算</div>
              </div>
              <div class="br-card">
                <div class="br-k">消耗定额</div>
                <div class="br-v">{{ fmt(curRow.historyAvg) }}<span class="u">{{ curRow.unit }}/月</span></div>
                <div class="br-s">{{ curRow.sampleMonths }} 个有效月份，历史合计 {{ fmt(histTotal) }}</div>
              </div>
              <div class="br-card">
                <div class="br-k">季节修正</div>
                <div class="br-v">× {{ fmt(curRow.seasonFactor) }}</div>
                <div class="br-s">季节因子 × 情景系数 {{ curRow.sceneFactor }}</div>
              </div>
              <div class="br-card">
                <div class="br-k">储备依据</div>
                <div class="br-v">{{ fmt(curRow.safetyStock) }}<span class="u">{{ curRow.unit }}</span></div>
                <div class="br-s">安全库存 × 情景储备系数 {{ curRow.reserveFactor }}</div>
              </div>
            </div>
            <div class="formula">
              <div>
                <b>预计用量</b> = 消耗定额 {{ fmt(curRow.historyAvg) }} × 季节修正 {{ fmt(curRow.seasonFactor) }} × 情景 {{ curRow.sceneFactor }}
                + 计划工程量 {{ fmt(curRow.planQty) }} = <b class="amt">{{ fmt(curRow.forecastQty) }}</b>
              </div>
              <div>
                <b>建议补充</b> = 预计 {{ fmt(curRow.forecastQty) }} + 储备 {{ fmt(curRow.safetyStock) }} − 可用 {{ fmt(curRow.availableQty) }}
                − 在途 {{ fmt(curRow.onwayQty) }} = <b class="amt">{{ fmt(curRow.suggestQty) }}</b>
              </div>
            </div>
          </div>
        </div>

        <div class="dr-lower">
          <div class="dr-src">
            <div class="dr-sec-t">原始依据与算法版本</div>
            <div class="kv">
              <div class="kv-row"><span>条件</span><b>{{ curVersion ? condLabel(curVersion.cond) : '' }}</b></div>
              <div class="kv-row"><span>历史区间</span><b>{{ curVersion ? curVersion.cond.historyMonths : '' }} 个月（{{ histRangeText }}）</b></div>
              <div class="kv-row"><span>可用月份</span><b>{{ availableMonthsText }}</b></div>
              <div class="kv-row"><span>核销合计 / 月均</span><b>{{ fmt(histTotal) }} / {{ fmt(curRow.historyAvg) }} {{ curRow.unit }}</b></div>
              <div class="kv-row"><span>计划工程量</span><b>{{ fmt(curRow.planQty) }} {{ curRow.unit }}</b></div>
              <div class="kv-row"><span>季节因子</span><b>{{ fmt(curRow.seasonFactor) }}</b></div>
              <div class="kv-row"><span>可用库存 / 可用在途</span><b>{{ fmt(curRow.availableQty) }} / {{ fmt(curRow.onwayQty) }} {{ curRow.unit }}</b></div>
              <div class="kv-row"><span>需求日期</span><b>{{ curRow.demandDate }}</b></div>
              <div class="kv-row"><span>算法版本</span><b>{{ curRow.modelVersion }}</b></div>
              <div class="kv-row"><span>生成</span><b>{{ curVersion ? curVersion.generatedAt + ' · ' + curVersion.generatedBy : '' }}</b></div>
            </div>
            <div class="example-note" v-if="curRow.quality !== 'ok'">
              <b>示例数据（仅说明计算关系）</b>：预计耗用 30 件 + 期末储备 10 件 − 可用 18 件 − 期内到货 8 件 = 建议补充 14 件。
              本行缺少完整历史区间，只按可支持的估计给出，不做插值。
            </div>
          </div>

          <div class="dr-check">
            <div class="dr-sec-t">复核与调整 <span class="muted">调整必须填理由，系统初值保留</span></div>
            <div class="sys-line">
              系统建议 <b class="amt">{{ fmt(curRow.suggestQty) }}</b> {{ curRow.unit }}
              <span class="muted">（初始值，不可覆盖）</span>
            </div>
            <div class="adj-line">
              <el-input-number v-model="adjustQty" :min="0" :step="0.1" size="small" style="width: 134px" :disabled="readOnly || !perms.adjust || !!curRow.refApplyNo" />
              <el-input v-model="adjustReason" placeholder="调整理由（留痕必需）" size="small" style="width: 238px" :disabled="readOnly || !perms.adjust || !!curRow.refApplyNo" />
              <el-button size="small" type="primary" :disabled="readOnly || !perms.adjust || !!curRow.refApplyNo" @click="saveAdjust">保存调整</el-button>
            </div>
            <div class="err" v-if="adjustError">{{ adjustError }}</div>
            <div class="no-perm" v-if="readOnly">历史版本只读：重新计算生成新版本后可复核调整。</div>
            <div class="no-perm" v-else-if="curRow.refApplyNo">本行已引用采购申请 {{ curRow.refApplyNo }}：引用数量按当时结果固化，如需调整请重新计算生成新版本。</div>
            <div class="no-perm" v-else-if="!perms.adjust">当前账号无复核授权（需中心管理员 / 物资管理员 / 资产管理科）。</div>
            <div class="adj-list" v-if="adjHistory.length">
              <div class="adj-item" v-for="(a, i) in adjHistory" :key="i">
                <span class="mono">{{ a.at }}</span> {{ a.by }}：{{ fmt(a.systemQty) }} → {{ fmt(a.manualQty) }}
                <span class="muted">（{{ a.reason }}）</span>
              </div>
            </div>
            <div class="ref-line" v-if="curRow.refApplyNo">
              已引用采购申请 <b class="mono">{{ curRow.refApplyNo }}</b>，数量 {{ fmt(curRow.refQty) }}，需求日期 {{ curRow.demandDate }}；
              重新计算会生成新版本，原审批单仍可追溯本版本结果。
            </div>
          </div>
        </div>

        <div class="dr-foot">
          <el-button size="small" plain @click="drawer = false">关闭</el-button>
          <el-button size="small" type="primary" :disabled="readOnly || !perms.refer || !!curRow.refApplyNo || !(curRow.effectiveQty > 0)" @click="openRefer([curRow.materialCode])">
            <el-icon><ShoppingCart /></el-icon>{{ curRow.refApplyNo ? '已引用 ' + curRow.refApplyNo : '引用至采购申请（' + fmt(curRow.effectiveQty) + ' ' + curRow.unit + '）' }}
          </el-button>
        </div>
      </div>
    </el-drawer>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { ElMessage } from 'element-plus'
import * as F from '../mock/mat-forecast'

const HIST = F.HISTORY_WINDOWS
const PERIODS = F.PERIODS
const GRAINS = F.GRAINS
const SCENES = F.SCENES
const STEPS = ['校验条件与输入', '拉取历史核销与库存快照', '拟合月度消耗与季节因子', '生成建议补充量并写入版本']

const loading = ref(false)
const dataError = ref('')
const cond = ref(F.defaultCond())
const catOpts = ref([])
const whOpts = ref([])
const orgOpts = ref([])
const rows = ref([])
const curVersionNo = ref('WZPF-V1.2')
const versionDlg = ref(false)
const versionList = ref([])
const preDlg = ref(false)
const pre = ref(null)
const taskDlg = ref(false)
const task = ref(null)
const progress = ref(0)
const stepIdx = ref(0)
const drawer = ref(false)
const curRow = ref(null)
const adjustQty = ref(0)
const adjustReason = ref('')
const adjustError = ref('')
const selection = ref([])
const referDlg = ref(false)
const referForm = ref({ applyOrg: '', warehouse: '' })
const referCodes = ref([])
const referError = ref('')
const referBusy = ref(false)
const perms = F.permissions()

let timer = null

const condLabel = F.condLabel
const fmt = (v) => {
  const n = F.num(v)
  return Number.isInteger(n) ? String(n) : n.toFixed(2)
}

const curVersion = computed(() => F.versionOf(curVersionNo.value))
const readOnly = computed(() => !curVersion.value || curVersion.value.source === 'seed')
const sceneInfo = computed(() => F.sceneOf(cond.value.scene))
const taskNonce = ref(0)
const lastTask = computed(() => {
  // taskNonce 让最近任务随本次生成/失败刷新（任务存在非响应式的 mock 状态里）
  void taskNonce.value
  return F.tasks()[0] || null
})
const totalSuggest = computed(() => F.r2(rows.value.reduce((s, r) => s + F.num(r.effectiveQty), 0)))
const dirty = computed(() => !!curVersion.value && JSON.stringify(curVersion.value.cond) !== JSON.stringify(cond.value))
const selectedQty = computed(() => F.r2(selection.value.reduce((s, r) => s + F.num(r.effectiveQty), 0)))
const canReferSelection = computed(() => !readOnly.value && perms.refer && selection.value.length > 0 &&
  selection.value.every((r) => F.num(r.effectiveQty) > 0 && !r.refApplyNo))
const referRows = computed(() => rows.value.filter((r) => referCodes.value.indexOf(r.materialCode) >= 0))
const referQty = computed(() => F.r2(referRows.value.reduce((s, r) => s + F.num(r.effectiveQty), 0)))
const adjHistory = computed(() => (curRow.value ? F.adjustmentsOf(curVersionNo.value, curRow.value.materialCode) : []))
const histTotal = computed(() => (curRow.value
  ? F.r2((curRow.value.history || []).reduce((s, h) => s + F.num(h.qty), 0))
  : 0))
const histRangeText = computed(() => {
  const c = curVersion.value && curVersion.value.cond
  if (!c) return ''
  const w = F.windowOf(c)
  return w.histStart + ' ~ ' + w.histEnd
})
const availableMonthsText = computed(() => {
  const r = curRow.value
  if (!r) return ''
  const hit = (r.history || []).filter((h) => F.num(h.qty) > 0).map((h) => h.m)
  return hit.length ? hit.join('、') : '无（按估算处理）'
})

const chartNote = computed(() => {
  const r = curRow.value
  if (!r) return ''
  if (!r.sampleMonths) return '历史区间没有核销样本，本次只按计划工程量与储备给出可支持的估算，不插值。'
  if (r.sampleMonths < 3) return '历史区间内仅 ' + r.sampleMonths + ' 个月有核销，预测按单点估计，数据质量标注为「' + r.dataStatus + '」。'
  return '历史样本 ' + r.sampleMonths + ' 个月，趋势按月度核销拟合，预测值按月均 × 季节因子给出。'
})

const chart = computed(() => {
  const r = curRow.value
  if (!r) return null
  const hist = (r.history || []).map((h) => ({ m: h.m, q: F.num(h.qty) }))
  const fc = (r.forecast || []).map((f) => ({ m: f.m, q: F.num(f.qty) }))
  const labels = hist.map((h) => h.m).concat(fc.map((f) => f.m))
  const values = hist.map((h) => h.q).concat(fc.map((f) => f.q))
  if (!labels.length) return null
  const W = 560
  const H = 250
  const padL = 46
  const padR = 16
  const padT = 18
  const padB = 36
  const iw = W - padL - padR
  const ih = H - padT - padB
  const ymax = Math.max(1, Math.ceil(Math.max.apply(null, values.concat([0.5])) * 1.2))
  const n = labels.length
  const x = (i) => padL + (n === 1 ? iw / 2 : i * (iw / (n - 1)))
  const y = (v) => padT + ih * (1 - v / ymax)
  const grid = [0, 0.25, 0.5, 0.75, 1].map((p) => ({ y: padT + ih * p, label: fmt(ymax * (1 - p)) }))
  const dots = []
  hist.forEach((h, i) => dots.push({ x: x(i), y: y(h.q), v: fmt(h.q), kind: 'hist' }))
  fc.forEach((f, j) => dots.push({ x: x(hist.length + j), y: y(f.q), v: fmt(f.q), kind: 'fc' }))
  const histPts = hist.map((h, i) => x(i) + ',' + y(h.q)).join(' ')
  const start = hist.length ? { x: x(hist.length - 1), y: y(hist[hist.length - 1].q) } : { x: x(0), y: y(0) }
  const fcPts = [start.x + ',' + start.y].concat(fc.map((f, j) => x(hist.length + j) + ',' + y(f.q))).join(' ')
  const labelsOut = labels.map((l, i) => ({ x: x(i), y: H - 14, text: l }))
  return { W, H, grid, dots, histPts, fcPts, labelsOut, hasHist: hist.some((h) => h.q > 0), n }
})

const qualityType = (q) => (q === 'ok' ? 'success' : q === 'low' ? 'warning' : 'info')
const taskType = (s) => (s === '成功' ? 'success' : s === '失败' ? 'danger' : 'warning')

function reloadRows() {
  rows.value = F.rowsOf(curVersionNo.value)
  selection.value = []
}

function onSelect(list) {
  selection.value = list
}

function openVersion(versionNo) {
  if (!versionNo || !F.versionOf(versionNo)) return
  curVersionNo.value = versionNo
  const v = F.versionOf(versionNo)
  if (v) cond.value = JSON.parse(JSON.stringify(v.cond))
  reloadRows()
  versionDlg.value = false
}

function openVersions() {
  versionList.value = F.versions()
  versionDlg.value = true
}

function refCount(versionNo) {
  return F.refsOf(versionNo).length
}

function openPrecheck() {
  pre.value = F.precheck(cond.value)
  preDlg.value = true
}

function confirmRun() {
  preDlg.value = false
  runTask(JSON.parse(JSON.stringify(cond.value)))
}

function retryTask() {
  if (!lastTask.value) return
  runTask(JSON.parse(JSON.stringify(lastTask.value.cond)))
}

function runTask(nextCond) {
  task.value = F.startTask(nextCond)
  progress.value = 4
  stepIdx.value = 0
  taskDlg.value = true
  if (timer) clearInterval(timer)
  timer = setInterval(() => {
    progress.value = Math.min(96, progress.value + 4)
    stepIdx.value = Math.min(STEPS.length - 1, Math.floor(progress.value / 25))
    if (progress.value >= 96) {
      clearInterval(timer)
      timer = null
      finishRun()
    }
  }, 110)
}

function finishRun() {
  const res = F.finishTask(task.value.taskNo)
  progress.value = 100
  setTimeout(() => {
    taskDlg.value = false
    if (res.ok) {
      curVersionNo.value = res.version.versionNo
      cond.value = JSON.parse(JSON.stringify(res.task.cond))
      reloadRows()
      taskNonce.value++
      ElMessage.success('生成预测 ' + res.version.versionNo + '，覆盖 ' + res.version.rowCount + ' 项物资')
    } else {
      taskNonce.value++
      ElMessage.warning(res.failReason || '计算失败，可按原条件重试')
    }
  }, 320)
}

function openDrawer(row) {
  const hit = rows.value.find((r) => r.materialCode === row.materialCode) || row
  curRow.value = hit
  adjustQty.value = F.num(hit.effectiveQty)
  adjustReason.value = ''
  adjustError.value = ''
  drawer.value = true
}

function saveAdjust() {
  const r = curRow.value
  if (!r) return
  const res = F.adjust(curVersionNo.value, r.materialCode, adjustQty.value, adjustReason.value)
  if (!res.ok) {
    adjustError.value = res.error
    return
  }
  adjustError.value = ''
  reloadRows()
  curRow.value = rows.value.find((x) => x.materialCode === r.materialCode) || r
  adjustReason.value = ''
  ElMessage.success('调整已保存，系统初值保留在调整记录中')
}

function openRefer(codes) {
  const list = (codes || []).filter(Boolean)
  if (!list.length) return
  referCodes.value = list
  referForm.value.applyOrg = F.orgOptions()[0] || ''
  referForm.value.warehouse = cond.value.warehouse || whOpts.value[0] || '海口仓库'
  referError.value = ''
  referDlg.value = true
}

function confirmRefer() {
  referBusy.value = true
  const res = F.referToPurchase({
    versionNo: curVersionNo.value,
    codes: referCodes.value,
    applyOrg: referForm.value.applyOrg,
    warehouse: referForm.value.warehouse
  })
  referBusy.value = false
  if (!res.ok) {
    referError.value = res.error
    return
  }
  referDlg.value = false
  reloadRows()
  if (curRow.value) curRow.value = rows.value.find((x) => x.materialCode === curRow.value.materialCode) || curRow.value
  ElMessage.success('已生成采购申请 ' + res.applyNo + '（' + res.count + ' 项，合计 ' + res.qty + '）')
}

async function boot() {
  loading.value = true
  try {
    await F.ensureLoaded()
    catOpts.value = F.categories()
    whOpts.value = F.uniqueWarehouses()
    orgOpts.value = F.orgOptions()
    const local = F._state.authored.versions[0]
    curVersionNo.value = local ? local.versionNo : 'WZPF-V1.2'
    reloadRows()
    // 最近任务存在 mock 状态里，载入完成后刷新一次，任务条才会显示上次结果
    taskNonce.value++
  } catch (e) {
    dataError.value = (e && e.message) || '数据加载失败'
  } finally {
    loading.value = false
  }
}

onMounted(boot)
onBeforeUnmount(() => {
  if (timer) clearInterval(timer)
})
</script>

<style scoped>
.crumb { margin-bottom: 8px; }
.page-head { display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: 10px; }
.page-head h3 { margin: 0; font-size: 18px; color: var(--brand-deep); font-weight: 700; }
.page-head .sub { margin-top: 5px; font-size: 12px; color: #7a8798; max-width: 1080px; line-height: 1.6; }
.data-warn { color: #e6a23c; }
.head-actions { display: flex; gap: 8px; flex-shrink: 0; }
.filter-panel { padding: 12px 14px 10px; margin-bottom: 10px; }
.f-form :deep(.el-form-item) { margin-bottom: 8px; margin-right: 16px; }
.basis { margin-top: 2px; padding: 8px 10px; background: #f6f9ff; border: 1px solid #e3edff; border-radius: 4px; }
.basis.warn { background: #fff8f0; border-color: #fbe2c4; }
.basis-t { font-size: 12px; font-weight: 700; color: #1845a0; margin-bottom: 3px; }
.basis-d { font-size: 12px; color: #3f4d63; line-height: 1.6; }
.basis-n { font-size: 11px; color: #8a99ad; margin-top: 3px; }
.task-strip { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 9px 14px; margin-bottom: 10px; }
.ts-left { display: flex; align-items: center; gap: 8px; font-size: 12px; flex-wrap: wrap; }
.ts-fail { color: #f56c6c; max-width: 620px; }
.ts-actions { display: flex; gap: 6px; }
.list-panel { padding: 10px 14px 12px; }
.list-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 8px; }
.lh-left { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.lh-right { font-size: 12px; }
.ver-tag { background: #1845a0; border-color: #1845a0; }
.ml4 { margin-left: 4px; }
.example-bar { display: flex; align-items: flex-start; gap: 6px; padding: 7px 10px; margin-bottom: 8px; background: #f7f9fc; border: 1px dashed #dbe4f0; border-radius: 4px; font-size: 12px; color: #5b6b80; line-height: 1.6; }
.example-bar .el-icon { color: #e6a23c; margin-top: 2px; }
.batch-bar { display: flex; align-items: center; justify-content: space-between; padding: 2px 2px 8px; font-size: 12px; }
.bb-actions { display: flex; gap: 6px; }
.hint { color: #c78b2a; }
.dirty { color: #e6a23c; }
.mat-name { font-weight: 600; color: #1f2d3d; }
.who-sub { font-size: 11px; color: #8a99ad; line-height: 1.5; }
.num-sub { font-size: 11px; color: #8a99ad; line-height: 1.5; }
.mono { font-family: Consolas, "Courier New", monospace; }
.small { font-size: 12px; }
.amt { color: #1845a0; font-weight: 700; }
.wk-table :deep(.el-table__row) { cursor: pointer; }
.pre-cond { font-size: 12px; color: #1845a0; background: #f5f9ff; border-radius: 4px; padding: 6px 10px; margin-bottom: 10px; }
.pre-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.pre-block { border: 1px solid #eaf0f8; border-radius: 4px; padding: 8px 10px; margin-bottom: 10px; }
.pre-t { font-size: 12px; font-weight: 700; color: #1845a0; margin-bottom: 6px; }
.month-chips { display: flex; flex-wrap: wrap; gap: 6px; }
.pre-kv { font-size: 12px; color: #3f4d63; line-height: 1.9; }
.small-note { font-size: 11px; margin-top: 6px; }
.ok-line { color: #01b27b; font-size: 12px; }
.miss-list { display: flex; flex-direction: column; gap: 4px; }
.miss { display: flex; align-items: center; gap: 6px; font-size: 12px; color: #6b7a90; }
.miss .el-icon { color: #e6a23c; }
.miss b { color: #1f2d3d; font-weight: 600; }
.pre-foot { font-size: 11px; margin: 2px 0 8px; }
.pre-alert { margin-top: 4px; }
.task-line { display: flex; align-items: center; gap: 8px; font-size: 12px; margin-bottom: 10px; }
.task-progress { margin-bottom: 14px; }
.steps { display: flex; flex-direction: column; gap: 6px; margin-bottom: 10px; }
.step { display: flex; align-items: center; gap: 8px; font-size: 12px; color: #8a99ad; }
.step.cur { color: #1845a0; font-weight: 600; }
.step.done { color: #01b27b; }
.step-dot { width: 18px; height: 18px; line-height: 18px; text-align: center; border-radius: 50%; background: #eef3fa; font-size: 11px; }
.step.cur .step-dot { background: #1845a0; color: #fff; }
.step.done .step-dot { background: #01b27b; color: #fff; }
.ver-hint, .refer-hint { font-size: 12px; color: #6b7a90; background: #f7f9fc; border-radius: 4px; padding: 7px 10px; margin-bottom: 10px; line-height: 1.6; }
.refer-form :deep(.el-form-item) { margin-bottom: 10px; }
.refer-sum { margin-top: 8px; font-size: 12px; color: #1845a0; font-weight: 600; }
.err { color: #f56c6c; font-size: 12px; margin-top: 6px; }

/* drawer */
.dr-head { display: flex; align-items: center; justify-content: space-between; padding: 14px 18px 10px; border-bottom: 1px solid #eef2f8; }
.dr-title { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; font-size: 13px; }
.dr-title b { font-size: 16px; color: #1845a0; }
.dr-body { padding: 12px 18px 16px; }
.dr-top { display: grid; grid-template-columns: 1.15fr 1fr; gap: 16px; }
.dr-sec-t { font-size: 13px; font-weight: 700; color: #1845a0; margin-bottom: 8px; }
.dr-sec-t .muted { font-weight: 400; font-size: 11px; margin-left: 6px; }
.dr-chart { border: 1px solid #eef2f8; border-radius: 6px; padding: 10px 10px 6px; background: #fcfdff; }
.legend { display: flex; align-items: center; gap: 14px; font-size: 11px; color: #6b7a90; margin-bottom: 4px; }
.lg { display: flex; align-items: center; gap: 5px; }
.lg-line { display: inline-block; width: 18px; height: 0; border-top: 2px solid #1845a0; }
.lg-line.fc { border-top: 2px dashed #e6a23c; }
.trend-svg { width: 100%; height: 236px; }
.grid-line { stroke: #e8eef7; stroke-width: 1; }
.axis-y, .axis-x { font-size: 10px; fill: #93a3b8; }
.axis-y { text-anchor: end; }
.axis-x { text-anchor: middle; }
.line-hist { fill: none; stroke: #1845a0; stroke-width: 2.2; stroke-linejoin: round; }
.line-fc { fill: none; stroke: #e6a23c; stroke-width: 2.2; stroke-dasharray: 5 4; }
.dot-hist { fill: #1845a0; }
.dot-fc { fill: #e6a23c; }
.dot-v { font-size: 10px; fill: #4b5a70; text-anchor: middle; }
.chart-note { font-size: 11px; color: #8a99ad; line-height: 1.6; margin-top: 4px; }
.br-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
.br-card { border: 1px solid #eef2f8; border-radius: 5px; padding: 8px 10px; background: #fcfdff; }
.br-k { font-size: 11px; color: #7a8798; }
.br-v { font-size: 18px; color: #1845a0; font-weight: 700; margin: 2px 0; }
.br-v .u { font-size: 11px; color: #8a99ad; font-weight: 400; margin-left: 4px; }
.br-s { font-size: 11px; color: #9aa7b8; line-height: 1.5; }
.formula { margin-top: 10px; font-size: 12px; color: #3f4d63; line-height: 1.9; background: #f6f9ff; border-radius: 5px; padding: 8px 10px; }
.dr-lower { display: grid; grid-template-columns: 1.05fr 1fr; gap: 16px; margin-top: 14px; }
.dr-src, .dr-check { border: 1px solid #eef2f8; border-radius: 6px; padding: 10px 12px; }
.kv-row { display: flex; align-items: baseline; justify-content: space-between; gap: 10px; padding: 4px 0; border-bottom: 1px dashed #f0f4fa; font-size: 12px; }
.kv-row span { color: #7a8798; flex-shrink: 0; }
.kv-row b { color: #1f2d3d; font-weight: 600; text-align: right; }
.example-note { margin-top: 10px; font-size: 11px; color: #8a6d3b; background: #fffaf0; border: 1px dashed #f5dab1; border-radius: 4px; padding: 7px 9px; line-height: 1.7; }
.sys-line { font-size: 12px; color: #3f4d63; margin-bottom: 8px; }
.adj-line { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
.no-perm { margin-top: 8px; font-size: 11px; color: #c78b2a; }
.adj-list { margin-top: 10px; border-top: 1px dashed #eef2f8; padding-top: 8px; display: flex; flex-direction: column; gap: 5px; }
.adj-item { font-size: 11px; color: #5b6b80; line-height: 1.6; }
.ref-line { margin-top: 10px; font-size: 12px; color: #01b27b; background: #f2fbf8; border-radius: 4px; padding: 7px 9px; line-height: 1.7; }
.dr-foot { display: flex; align-items: center; justify-content: flex-end; gap: 8px; margin-top: 16px; padding-top: 12px; border-top: 1px solid #eef2f8; }
</style>
