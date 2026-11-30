<template>
  <div class="page-wrap repair-page">
    <el-breadcrumb separator="›" class="crumb">
      <el-breadcrumb-item>航道养护尺度动态管理</el-breadcrumb-item>
      <el-breadcrumb-item>船舶智能机务管理</el-breadcrumb-item>
      <el-breadcrumb-item>维修技改预测分析</el-breadcrumb-item>
    </el-breadcrumb>

    <div class="page-head">
      <div>
        <h3>维修技改预测分析</h3>
        <p class="sub">
          按船舶与设备系统生成维修 / 大修 / 更新改造候选方案，比选建议窗口与预算区间；证据与估算随预测版本留痕，采纳后引用至维保计划，后续变更以新版本重新评审。
        </p>
      </div>
      <div class="head-actions">
        <el-button :loading="busy" @click="reload"><el-icon><Refresh /></el-icon>刷新</el-button>
        <el-button type="primary" @click="openCreate"><el-icon><Plus /></el-icon>发起预测</el-button>
      </div>
    </div>

    <div class="panel filter-panel">
      <el-form inline class="filter-form" @submit.prevent>
        <el-form-item label="船舶">
          <el-select v-model="f.shipId" clearable placeholder="全部船舶" style="width: 176px">
            <el-option v-for="s in OPT.ships" :key="s.id" :label="s.name" :value="s.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="设备系统">
          <el-select v-model="f.deviceKey" clearable placeholder="全部设备" style="width: 132px">
            <el-option v-for="d in OPT.devices" :key="d.key" :label="d.label" :value="d.key" />
          </el-select>
        </el-form-item>
        <el-form-item label="预测期间">
          <el-select v-model="f.periodKey" clearable placeholder="全部期间" style="width: 128px">
            <el-option v-for="p in OPT.periods" :key="p.key" :label="p.label" :value="p.key" />
          </el-select>
        </el-form-item>
        <el-form-item label="方案类型">
          <el-select v-model="f.type" clearable placeholder="全部类型" style="width: 128px">
            <el-option v-for="t in OPT.types" :key="t.key" :label="t.label" :value="t.key" />
          </el-select>
        </el-form-item>
        <el-form-item label="优先级">
          <el-select v-model="f.priority" clearable placeholder="全部优先级" style="width: 118px">
            <el-option v-for="p in OPT.priorities" :key="p.key" :label="p.label" :value="p.key" />
          </el-select>
        </el-form-item>
        <el-form-item label="评审状态">
          <el-select v-model="f.status" clearable placeholder="全部状态" style="width: 132px">
            <el-option v-for="s in OPT.statuses" :key="s.key" :label="s.label" :value="s.key" />
          </el-select>
        </el-form-item>
        <div class="filter-meta">
          <span class="meta-item"><span class="meta-label">数据截止</span>{{ CUTOFF_LABEL }}</span>
          <span class="meta-item"><span class="meta-label">规则版本</span>{{ RULE_VERSION }}</span>
          <span class="meta-item"><span class="meta-label">任务</span>{{ rows.length }} 条</span>
        </div>
      </el-form>
      <div class="status-strip">
        <button
          v-for="s in STATUS_TABS"
          :key="s.key"
          class="status-chip"
          :class="{ active: f.status === s.key }"
          @click="pickStatus(s.key)"
        >
          {{ s.label }}<b>{{ countOf(s.key) }}</b>
        </button>
        <span class="strip-hint">默认展示最新生成结果，点击行查看详情</span>
      </div>
    </div>

    <div class="panel list-panel">
      <el-table
        :data="rows"
        size="small"
        row-key="id"
        class="list-table"
        :row-class-name="rowClass"
        @row-click="selectRow"
      >
        <el-table-column label="任务编号" width="140">
          <template #default="{ row }">
            <div class="no-cell">
              <b>{{ row.no }}</b>
              <em>v{{ row.versionNo }}</em>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="船舶 · 设备" min-width="180">
          <template #default="{ row }">
            <div class="ship-cell">
              <span>{{ row.shipName }}</span>
              <em>{{ row.deviceLabel }}</em>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="最近评估" width="118">
          <template #default="{ row }">
            <span class="grade-chip" :class="'g-' + row.grade.key">
              {{ row.grade.label }}<template v-if="row.grade.score !== null"> · {{ row.grade.score }} 分</template>
            </span>
          </template>
        </el-table-column>
        <el-table-column label="建议类型" width="150">
          <template #default="{ row }">
            <el-tag
              v-for="p in row.plans"
              :key="p.id"
              size="small"
              effect="plain"
              class="type-tag"
              :style="{ color: p.typeColor, borderColor: p.typeColor + '55', background: p.typeColor + '0f' }"
            >{{ p.typeLabel }}</el-tag>
            <span v-if="!row.plans.length" class="muted">—</span>
          </template>
        </el-table-column>
        <el-table-column label="建议窗口" width="218">
          <template #default="{ row }">{{ row.windowText }}</template>
        </el-table-column>
        <el-table-column label="估算区间" width="176">
          <template #default="{ row }">
            <div class="budget-cell">
              <span>{{ row.estimate.text }}</span>
              <el-tag size="small" :type="row.budgetMeta.type" effect="plain">{{ row.budgetMeta.label }}</el-tag>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="数据状态" width="104">
          <template #default="{ row }">
            <el-tag size="small" :type="dataMeta(row.dataStatus).type" effect="light">{{ dataMeta(row.dataStatus).label }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="评审状态" width="100">
          <template #default="{ row }">
            <el-tag size="small" :type="row.reviewMeta.type" effect="light">{{ row.reviewMeta.label }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="132" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" size="small" @click.stop="selectRow(row)">详情</el-button>
            <el-button link type="primary" size="small" @click.stop="openEvidence(row)">证据</el-button>
          </template>
        </el-table-column>
      </el-table>
      <div v-if="!rows.length" class="empty-line">当前筛选条件下没有预测任务，可点击右上「发起预测」新建。</div>
    </div>

    <div v-if="cur" class="detail-wrap">
      <div class="panel detail-head">
        <div class="dh-left">
          <div class="dh-title">
            <b>{{ cur.no }}</b>
            <el-tag size="small" :type="cur.reviewMeta.type" effect="light">{{ cur.reviewMeta.label }}</el-tag>
            <el-tag size="small" type="info" effect="plain">v{{ cur.versionNo }}</el-tag>
          </div>
          <div class="dh-sub">{{ cur.shipName }} · {{ cur.shipType }} · {{ cur.deviceLabel }} · {{ periodMeta(cur.periodKey).label }}</div>
        </div>
        <div class="dh-meta">
          <div class="dh-item">
            <span>技术状态</span>
            <b :class="'grade-' + cur.grade.key">
              {{ cur.grade.label }}<em v-if="cur.grade.score !== null">（{{ cur.grade.score }} 分）</em>
            </b>
          </div>
          <div class="dh-item"><span>证据截止</span><b>{{ CUTOFF_LABEL }}</b></div>
          <div class="dh-item"><span>预测版本</span><b>v{{ cur.versionNo }}</b></div>
          <div class="dh-item"><span>评审状态</span><b>{{ cur.reviewMeta.label }}</b></div>
        </div>
      </div>

      <div class="detail-grid">
        <div class="detail-main">
          <div class="tabs-head">
            <button
              v-for="t in DETAIL_TABS"
              :key="t.key"
              class="tab-btn"
              :class="{ active: dtab === t.key }"
              @click="dtab = t.key"
            >{{ t.name }}</button>
            <span class="tabs-hint">{{ dtab === 'plans' ? '选择候选方案后可采纳' : '证据与估算是评审依据，缺项需补齐' }}</span>
          </div>

          <div v-show="dtab === 'plans'" class="panel plan-panel">
            <div class="panel-head">
              <div>
                <h4>候选方案比选</h4>
                <span class="hint">同一任务内的维修 / 大修 / 更新改造方案，按建议时间窗与预算区间比较。</span>
              </div>
              <span class="hint">预算口径：万元</span>
            </div>
            <el-table :data="cur.plans" size="small" class="plan-table" @row-click="pickPlanRow">
              <el-table-column width="42">
                <template #default="{ row }">
                  <el-radio v-model="planPick" :value="row.id" @click.stop><span class="sr-only"></span></el-radio>
                </template>
              </el-table-column>
              <el-table-column label="方案" width="92">
                <template #default="{ row }">
                  <el-tag size="small" effect="plain" :style="{ color: row.typeColor, borderColor: row.typeColor + '55', background: row.typeColor + '0f' }">{{ row.typeLabel }}</el-tag>
                </template>
              </el-table-column>
              <el-table-column label="处理内容" min-width="212">
                <template #default="{ row }">
                  <div class="plan-content">{{ row.content }}</div>
                  <div class="plan-trigger">触发依据：{{ row.trigger }}</div>
                </template>
              </el-table-column>
              <el-table-column label="优先级" width="74">
                <template #default="{ row }">
                  <el-tag size="small" :type="row.priorityType" effect="light">{{ row.priorityLabel }}</el-tag>
                </template>
              </el-table-column>
              <el-table-column label="建议时间窗" width="170">
                <template #default="{ row }">{{ row.window ? row.window.label : '—' }}</template>
              </el-table-column>
              <el-table-column label="预估停用" width="86">
                <template #default="{ row }">{{ row.stopDays }} 天</template>
              </el-table-column>
              <el-table-column label="预算区间" width="150">
                <template #default="{ row }">
                  <div class="budget-cell">
                    <span>{{ row.budget.text }}</span>
                    <el-tag size="small" :type="row.budgetMeta.type" effect="plain">{{ row.budgetMeta.label }}</el-tag>
                  </div>
                </template>
              </el-table-column>
              <el-table-column label="主要影响" min-width="150">
                <template #default="{ row }">{{ row.impact }}</template>
              </el-table-column>
            </el-table>
            <div v-if="!cur.plans.length" class="empty-line">该任务资料未就绪，暂无候选方案，补齐资料后可重试生成。</div>
            <div class="plan-foot">
              <span class="hint">估算区间：{{ cur.estimate.text }}（{{ budgetMeta(cur.estimate.status).label }}）</span>
              <span class="hint">当前选择：{{ pickPlan ? pickPlan.typeLabel + ' · ' + (pickPlan.window ? pickPlan.window.label : '窗口待定') : '未选择' }}</span>
            </div>
          </div>

          <!-- 证据与估算 -->
          <div v-show="dtab === 'evidence'" class="tab-ev">
            <div class="panel ev-summary">
              <div class="panel-head">
                <div>
                  <h4>证据范围</h4>
                  <span class="hint">预测使用的数据期、故障样本与评估结果，缺项需在评审前补齐。</span>
                </div>
                <span class="hint">证据截止 {{ CUTOFF_LABEL }}</span>
              </div>
              <div class="ev-grid">
                <div class="ev-item"><span>数据期</span><b>{{ ev.period.label }}</b></div>
                <div class="ev-item"><span>故障样本</span><b>{{ ev.faultSamples }} 次 / 12 个月</b></div>
                <div class="ev-item">
                  <span>最近设备评估</span>
                  <b :class="'grade-' + cur.grade.key">{{ cur.grade.label }}<template v-if="cur.grade.score !== null"> · {{ cur.grade.score }} 分</template></b>
                </div>
                <div class="ev-item"><span>适用依据</span><b>{{ ruleLabel }}</b></div>
              </div>
              <div class="ev-block">
                <span class="ev-label">适用依据与发现</span>
                <ul class="cond-list">
                  <li v-for="(b, i) in evBasis" :key="i">{{ b }}</li>
                </ul>
              </div>
              <div class="ev-block">
                <span class="ev-label">缺项（待复核证据）</span>
                <template v-if="ev.missing && ev.missing.length">
                  <el-tag v-for="m in ev.missing" :key="m" size="small" type="danger" effect="plain" class="miss-tag">{{ m }}</el-tag>
                </template>
                <span v-else class="muted">无缺项，可按当前证据评审。</span>
              </div>
            </div>

            <div class="panel chart-panel">
              <div class="panel-head">
                <div>
                  <h4>故障频次与评估指标趋势</h4>
                  <span class="hint">柱：月度故障次数；线：技术状态评分（0-100）；灰带：计划与禁航约束窗口。</span>
                </div>
                <div class="legend">
                  <span class="lg lg-fault">故障频次</span>
                  <span class="lg lg-score">评估指标</span>
                  <span class="lg lg-cons">计划约束</span>
                </div>
              </div>
              <div ref="evEl" class="chart-ev"></div>
            </div>

            <div class="panel cost-panel">
              <div class="panel-head">
                <div>
                  <h4>费用估算 · {{ pickPlan ? pickPlan.typeLabel : '未选择方案' }}</h4>
                  <span class="hint">数量 × 单价或区间；缺项标「待补」，补齐后预算才能标「已核实」。</span>
                </div>
                <span class="hint">合计：{{ pickPlan ? pickPlan.budget.text : '—' }} 万元</span>
              </div>
              <el-table v-if="pickPlan" :data="pickPlan.costs" size="small" class="cost-table">
                <el-table-column label="费用类别" width="104" prop="cat" />
                <el-table-column label="费用项" min-width="200">
                  <template #default="{ row }">
                    <span>{{ row.item }}</span>
                    <div v-if="row.missing" class="cost-miss">{{ row.note || '报价未回，待补' }}</div>
                  </template>
                </el-table-column>
                <el-table-column label="数量" width="76">
                  <template #default="{ row }">{{ row.qty }}</template>
                </el-table-column>
                <el-table-column label="单价或区间" width="150">
                  <template #default="{ row }">
                    <span v-if="row.price">{{ row.price.min }} ~ {{ row.price.max }} 万元</span>
                    <el-tag v-else size="small" type="danger" effect="plain">待补</el-tag>
                  </template>
                </el-table-column>
                <el-table-column label="来源" min-width="180" prop="source" />
                <el-table-column label="估算日期" width="106" prop="asOf" />
                <el-table-column label="小计" width="128">
                  <template #default="{ row }">
                    <span v-if="row.subtotal">{{ row.subtotal.min }} ~ {{ row.subtotal.max }}</span>
                    <span v-else class="muted">—</span>
                  </template>
                </el-table-column>
              </el-table>
              <div v-else class="empty-line">请先在「方案比选」选择候选方案。</div>
              <div v-if="pickPlan" class="cost-foot">
                <span>合计 {{ pickPlan.budget.text }} 万元</span>
                <el-tag size="small" :type="pickPlan.budgetMeta.type" effect="plain">{{ pickPlan.budgetMeta.label }}</el-tag>
                <span v-if="pickPlan.budget.hasMissing" class="cost-warn">存在待补费用项，预算区间仅为已报价部分。</span>
              </div>
            </div>
          </div>
        </div>

        <!-- 右侧固定评审栏 -->
        <div class="detail-side">
          <div class="panel rail">
            <div class="rail-head">
              <h4>评审</h4>
              <el-tag size="small" :type="cur.reviewMeta.type" effect="light">{{ cur.reviewMeta.label }}</el-tag>
            </div>
            <div class="rail-meta">
              <div><span>评审人</span><b>{{ cur.review.reviewer || '—' }}</b></div>
              <div><span>评审时间</span><b>{{ cur.review.at || '—' }}</b></div>
            </div>
            <div class="rail-opinion">{{ cur.review.opinion || '暂无评审意见。' }}</div>
            <div class="rail-actions">
              <template v-if="cur.reviewStatus === 'missing'">
                <el-button type="primary" size="small" :disabled="!canReview" @click="doRetry">补齐资料并重试</el-button>
              </template>
              <template v-else-if="cur.reviewStatus === 'generated'">
                <el-button type="primary" size="small" :disabled="!canReview" @click="doSubmit">提交评审</el-button>
              </template>
              <template v-else-if="cur.reviewStatus === 'review'">
                <el-button type="primary" size="small" :disabled="!canReview" @click="doAdopt">采纳</el-button>
                <el-button size="small" :disabled="!canReview" @click="openReason('return')">退回补充</el-button>
                <el-button size="small" type="danger" plain :disabled="!canReview" @click="openReason('reject')">不采纳</el-button>
              </template>
              <template v-else-if="cur.reviewStatus === 'adopted'">
                <el-button type="primary" size="small" :disabled="!canReview" @click="openQuote">引用至计划</el-button>
                <el-button size="small" :disabled="!canReview" @click="openAdjust">调整（新版本）</el-button>
              </template>
              <template v-else-if="cur.reviewStatus === 'returned'">
                <el-button type="primary" size="small" :disabled="!canReview" @click="doRetry">重试生成</el-button>
              </template>
              <span v-if="!canReview" class="rail-note">当前账号无评审权限，仅可查看。</span>
            </div>

            <div class="rail-sub">
              <div class="rail-sub-head"><span>引用记录</span><b>{{ cur.references.length }}</b></div>
              <div v-for="r in cur.references" :key="r.id" class="ref-item">
                <div class="ref-line"><b>{{ r.planNo }}</b><span class="ref-time">{{ r.at }}</span></div>
                <div class="ref-line ref-sub">{{ r.planName }} · 引用 v{{ r.refVersion }}</div>
                <div v-if="r.replacedBy" class="ref-warn">
                  该计划仍引用 v{{ r.refVersion }}，已由 v{{ r.replacedBy }} 替代，需按新版本替换。
                </div>
              </div>
              <div v-if="!cur.references.length" class="muted">尚未引用至计划。</div>
            </div>

            <div class="rail-sub">
              <div class="rail-sub-head"><span>评审时间线</span><b>v{{ cur.versionNo }}</b></div>
              <el-timeline class="timeline">
                <el-timeline-item
                  v-for="(t, i) in cur.review.timeline"
                  :key="i"
                  :timestamp="t.at"
                  placement="top"
                  size="normal"
                >
                  <div class="tl-actor">{{ t.actor }} · {{ t.action }}</div>
                  <div class="tl-opinion">{{ t.opinion }}</div>
                </el-timeline-item>
              </el-timeline>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 发起预测 -->
    <el-dialog v-model="createOpen" title="发起预测" width="640px" :close-on-click-modal="false">
      <el-form label-width="100px" class="create-form">
        <el-form-item label="目标船舶" required>
          <el-select v-model="createForm.shipId" placeholder="请选择船舶" style="width: 240px">
            <el-option v-for="s in OPT.ships" :key="s.id" :label="s.name + '（' + s.type + '）'" :value="s.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="设备系统" required>
          <el-select v-model="createForm.deviceKey" placeholder="请选择设备系统" style="width: 240px">
            <el-option v-for="d in OPT.devices" :key="d.key" :label="d.label" :value="d.key" />
          </el-select>
        </el-form-item>
        <el-form-item label="预测期间" required>
          <el-select v-model="createForm.periodKey" style="width: 240px">
            <el-option v-for="p in OPT.periods" :key="p.key" :label="p.label" :value="p.key" />
          </el-select>
        </el-form-item>
        <el-form-item label="适用规则" required>
          <el-select v-model="createForm.ruleKey" style="width: 100%">
            <el-option v-for="r in ruleOptions" :key="r.key" :label="r.label" :value="r.key" />
          </el-select>
        </el-form-item>
        <el-form-item label="资料就绪">
          <div class="ready-box">
            <div class="ready-head">
              资料就绪 {{ ready.readyCount }} / {{ ready.total }}
              <span class="hint">缺项会阻断生成，仅保存为待补资料任务</span>
            </div>
            <div v-for="it in ready.items" :key="it.key" class="ready-line" :class="{ off: !it.ready }">
              <span class="dot"></span>
              <span class="ready-label">{{ it.label }}</span>
              <span class="ready-detail">{{ it.detail }}</span>
            </div>
          </div>
        </el-form-item>
        <el-form-item label="生成方式">
          <div class="gen-line">
            <el-button type="primary" size="small" :loading="busy" :disabled="!ready.complete" @click="doCreate">生成建议</el-button>
            <span class="hint">生成后进入「已生成」，可提交评审；资料不足时可先保存任务，补齐后重试。</span>
          </div>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="createOpen = false">取消</el-button>
        <el-button :loading="busy" @click="doCreateDraft">仅保存任务（资料不足）</el-button>
      </template>
    </el-dialog>

    <!-- 退回补充 / 不采纳原因 -->
    <el-dialog v-model="reasonOpen" :title="reasonMode === 'return' ? '退回补充' : '不采纳'" width="520px" :close-on-click-modal="false">
      <el-alert
        :title="reasonMode === 'return' ? '退回后任务进入「退回补充」，补齐资料后重新生成并评审。' : '不采纳后任务结束，需说明不采纳原因备查。'"
        type="warning"
        :closable="false"
        class="reason-alert"
      />
      <el-form>
        <el-form-item :label="reasonMode === 'return' ? '退回原因' : '不采纳原因'" required>
          <el-input v-model="reasonText" type="textarea" :rows="4" maxlength="300" show-word-limit placeholder="必填：说明缺什么、为什么退回 / 不采纳" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="reasonOpen = false">取消</el-button>
        <el-button type="primary" :loading="busy" @click="submitReason">确认</el-button>
      </template>
    </el-dialog>

    <!-- 调整生成新版本 -->
    <el-dialog v-model="adjustOpen" title="调整方案并生成新版本" width="620px" :close-on-click-modal="false">
      <el-alert
        title="采纳后的调整会锁定当前版本，保存为新的预测版本并重新进入评审；已引用计划仍显示原引用版本。"
        type="info"
        :closable="false"
        class="reason-alert"
      />
      <el-form label-width="100px">
        <el-form-item label="调整说明" required>
          <el-input v-model="adjustForm.note" maxlength="120" placeholder="例如：按船厂报价调整大修预算与窗口" />
        </el-form-item>
        <el-form-item label="处理内容">
          <el-input v-model="adjustForm.content" maxlength="160" />
        </el-form-item>
        <el-form-item label="优先级">
          <el-radio-group v-model="adjustForm.priority" size="small">
            <el-radio-button v-for="p in OPT.priorities" :key="p.key" :value="p.key">{{ p.label }}</el-radio-button>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="建议时间窗">
          <el-date-picker v-model="adjustForm.dates" type="daterange" value-format="YYYY-MM-DD" start-placeholder="开始" end-placeholder="结束" style="width: 320px" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="adjustOpen = false">取消</el-button>
        <el-button type="primary" :loading="busy" @click="submitAdjust">保存新版本</el-button>
      </template>
    </el-dialog>

    <!-- 引用至计划 -->
    <el-dialog v-model="quoteOpen" title="引用至计划" width="520px" :close-on-click-modal="false">
      <el-form label-width="90px">
        <el-form-item label="当前版本">
          <span class="quote-ver">v{{ cur ? cur.versionNo : '' }}</span>
          <span class="hint">引用记录保留版本号，后续调整不影响已引用版本。</span>
        </el-form-item>
        <el-form-item label="计划编号" required>
          <el-input v-model="quoteForm.planNo" placeholder="例如 MP-2027-014" />
        </el-form-item>
        <el-form-item label="计划名称">
          <el-input v-model="quoteForm.planName" placeholder="例如 2027 年度维保计划" />
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="quoteForm.note" type="textarea" :rows="2" maxlength="120" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="quoteOpen = false">取消</el-button>
        <el-button type="primary" :loading="busy" @click="submitQuote">确认引用</el-button>
      </template>
    </el-dialog>

    <!-- 证据抽屉 -->
    <el-drawer v-model="evOpen" title="证据与缺项" size="480px" :with-header="true">
      <div v-if="evTask">
        <div class="drill-head">
          <b>{{ evTask.no }}</b>
          <el-tag size="small" :type="evTask.reviewMeta.type" effect="light">{{ evTask.reviewMeta.label }}</el-tag>
        </div>
        <el-descriptions :column="1" border size="small" class="drill-desc">
          <el-descriptions-item label="船舶 · 设备">{{ evTask.shipName }} · {{ evTask.deviceLabel }}</el-descriptions-item>
          <el-descriptions-item label="数据期">{{ evTask.evidence.period.label }}</el-descriptions-item>
          <el-descriptions-item label="证据截止">{{ CUTOFF_LABEL }}</el-descriptions-item>
          <el-descriptions-item label="故障样本">{{ evTask.evidence.faultSamples }} 次 / 12 个月</el-descriptions-item>
          <el-descriptions-item label="最近设备评估">
            {{ evTask.grade.label }}<template v-if="evTask.grade.score !== null"> · {{ evTask.grade.score }} 分</template>
          </el-descriptions-item>
          <el-descriptions-item label="预测版本">v{{ evTask.versionNo }}</el-descriptions-item>
        </el-descriptions>
        <div class="drill-block">
          <h5>适用依据</h5>
          <ul class="cond-list">
            <li v-for="(b, i) in evTask.evidence.basis" :key="i">{{ basisText(b) }}</li>
          </ul>
        </div>
        <div class="drill-block">
          <h5>缺项</h5>
          <template v-if="evTask.evidence.missing && evTask.evidence.missing.length">
            <el-tag v-for="m in evTask.evidence.missing" :key="m" size="small" type="danger" effect="plain" class="miss-tag">{{ m }}</el-tag>
          </template>
          <span v-else class="muted">无缺项</span>
        </div>
      </div>
      <div class="drawer-hint">证据抽屉只读；补齐资料需在业务台账上传后再重试生成。</div>
    </el-drawer>
  </div>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Refresh } from '@element-plus/icons-vue'
import * as echarts from 'echarts'
import {
  CUTOFF_LABEL,
  RULE_VERSION,
  RULES,
  REVIEW_STATUS,
  budgetMeta,
  dataMeta,
  periodMeta,
  listTasks,
  getTask,
  defaultTaskId,
  readiness,
  createTask,
  retryGenerate,
  submitReview,
  adoptTask,
  returnTask,
  rejectTask,
  adjustTask,
  quoteToPlan,
  formOptions,
  permissions
} from '../mock/repair-forecast'

const OPT = formOptions()
const perm = permissions()
const canReview = perm.review

const f = reactive({ shipId: '', deviceKey: '', periodKey: '', type: '', priority: '', status: '' })
const rev = ref(0)
const busy = ref(false)
const rows = computed(() => {
  rev.value
  return listTasks({ ...f })
})
const counts = computed(() => {
  rev.value
  const list = listTasks({ shipId: f.shipId, deviceKey: f.deviceKey, periodKey: f.periodKey, type: f.type, priority: f.priority })
  const map = { '': list.length }
  Object.keys(REVIEW_STATUS).forEach((k) => {
    map[k] = list.filter((r) => r.reviewStatus === k).length
  })
  return map
})
const STATUS_TABS = [{ key: '', label: '全部' }].concat(Object.keys(REVIEW_STATUS).map((k) => ({ key: k, label: REVIEW_STATUS[k].label })))
const DETAIL_TABS = [{ key: 'plans', name: '方案比选' }, { key: 'evidence', name: '证据与估算' }]

const selectedId = ref(defaultTaskId())
const dtab = ref('plans')
const cur = computed(() => {
  rev.value
  return selectedId.value ? getTask(selectedId.value) : null
})
const ev = computed(() => (cur.value && cur.value.evidence) || { period: { label: '—' }, faultSamples: 0, basis: [], missing: [], axis: [], faults: [], scores: [], constraints: [] })
const evBasis = computed(() => (ev.value.basis || []).map(basisText))
const ruleLabel = computed(() => {
  if (!cur.value) return '—'
  const r = RULES.find((x) => x.key === cur.value.ruleKey)
  return r ? r.label : '—'
})

const planPick = ref('')
const pickPlan = computed(() => {
  const list = (cur.value && cur.value.plans) || []
  return list.find((p) => p.id === planPick.value) || list[0] || null
})
watch(
  () => (cur.value ? cur.value.id + '#' + cur.value.versionNo + '#' + cur.value.plans.map((p) => p.id + p.updatedAt).join(',') : ''),
  () => {
    const list = (cur.value && cur.value.plans) || []
    const ids = list.map((p) => p.id)
    if (!ids.includes(planPick.value)) planPick.value = ids[0] || ''
    if (dtab.value === 'evidence') nextTick(drawEv)
  },
  { immediate: true }
)

function countOf(k) {
  return counts.value[k] || 0
}
function pickStatus(k) {
  f.status = f.status === k ? '' : k
}
function rowClass({ row }) {
  return row.id === selectedId.value ? 'is-current' : ''
}
function selectRow(row) {
  selectedId.value = row.id
}
function basisText(b) {
  if (!b) return ''
  if (typeof b === 'string') return b
  return (b.label || '') + (b.version ? '（' + b.version + '）' : '')
}
function pickPlanRow(row) {
  planPick.value = row.id
}
function reload() {
  rev.value += 1
}

// ---------------- 评审动作 ----------------

async function doSubmit() {
  const r = submitReview(cur.value.id, '', null)
  if (!r.ok) return ElMessage.warning(r.reason)
  rev.value += 1
  ElMessage.success('已提交评审')
}

async function doAdopt() {
  if (!pickPlan.value) return ElMessage.warning('请先在方案比选里选择候选方案')
  try {
    await ElMessageBox.confirm(
      '采纳「' + pickPlan.value.typeLabel + '」方案后进入已采纳，可引用至计划；后续调整会生成新版本重新评审。',
      '确认采纳',
      { confirmButtonText: '确认', cancelButtonText: '取消' }
    )
  } catch (e) {
    return
  }
  const r = adoptTask(cur.value.id, pickPlan.value.id, '', null)
  if (!r.ok) return ElMessage.warning(r.reason)
  rev.value += 1
  ElMessage.success('已采纳，可引用至计划')
}

async function doRetry() {
  const r = retryGenerate(cur.value.id, null)
  if (!r.ok) return ElMessage.warning(r.reason)
  rev.value += 1
  ElMessage.success('已补齐资料并重新生成，进入待评审')
}

const reasonOpen = ref(false)
const reasonMode = ref('return')
const reasonText = ref('')
function openReason(mode) {
  reasonMode.value = mode
  reasonText.value = ''
  reasonOpen.value = true
}
async function submitReason() {
  if (!reasonText.value.trim()) return ElMessage.warning('必须填写原因')
  const r = reasonMode.value === 'return'
    ? returnTask(cur.value.id, reasonText.value, null)
    : rejectTask(cur.value.id, reasonText.value, null)
  if (!r.ok) return ElMessage.warning(r.reason)
  reasonOpen.value = false
  rev.value += 1
  ElMessage.success(reasonMode.value === 'return' ? '已退回补充' : '已标记不采纳')
}

const adjustOpen = ref(false)
const adjustForm = reactive({ note: '', content: '', priority: 'high', dates: [] })
function openAdjust() {
  const p = pickPlan.value
  adjustForm.note = ''
  adjustForm.content = p ? p.content : ''
  adjustForm.priority = p ? p.priority : 'high'
  adjustForm.dates = p && p.window ? [p.window.from, p.window.to] : []
  adjustOpen.value = true
}
async function submitAdjust() {
  if (!adjustForm.note.trim()) return ElMessage.warning('请填写调整说明')
  const window = adjustForm.dates && adjustForm.dates.length === 2
    ? { from: adjustForm.dates[0], to: adjustForm.dates[1], label: adjustForm.dates[0] + ' ~ ' + adjustForm.dates[1] }
    : null
  const r = adjustTask(cur.value.id, { note: adjustForm.note, content: adjustForm.content, priority: adjustForm.priority, window }, null)
  if (!r.ok) return ElMessage.warning(r.reason)
  adjustOpen.value = false
  rev.value += 1
  ElMessage.success('已保存新版本 v' + r.task.versionNo + '，进入待评审')
}

const quoteOpen = ref(false)
const quoteForm = reactive({ planNo: '', planName: '', note: '' })
function openQuote() {
  quoteForm.planNo = ''
  quoteForm.planName = ''
  quoteForm.note = ''
  quoteOpen.value = true
}
async function submitQuote() {
  if (!quoteForm.planNo.trim()) return ElMessage.warning('请填写计划编号')
  const r = quoteToPlan(cur.value.id, { ...quoteForm }, null)
  if (!r.ok) return ElMessage.warning(r.reason)
  quoteOpen.value = false
  rev.value += 1
  ElMessage.success('已引用至 ' + r.reference.planNo + '（引用 v' + r.reference.refVersion + '）')
}

// ---------------- 发起预测 ----------------

const createOpen = ref(false)
const createForm = reactive({ shipId: '', deviceKey: '', periodKey: '12m', ruleKey: '' })
const ruleOptions = computed(() => RULES.filter((r) => r.devices.includes(createForm.deviceKey)))
const ready = computed(() => {
  if (!createForm.shipId || !createForm.deviceKey) return { items: [], readyCount: 0, total: 5, complete: false }
  return readiness(createForm.shipId, createForm.deviceKey)
})
watch(
  () => createForm.deviceKey,
  (k) => {
    const hit = RULES.find((r) => r.devices.includes(k))
    createForm.ruleKey = hit ? hit.key : ''
  }
)
function openCreate() {
  createForm.shipId = OPT.ships[0].id
  createForm.deviceKey = 'main'
  createForm.periodKey = '12m'
  createForm.ruleKey = 'rl-me'
  createOpen.value = true
}
function submitCreate(saveAny) {
  if (!createForm.shipId || !createForm.deviceKey) return ElMessage.warning('请选择船舶与设备系统')
  if (!saveAny && !ready.value.complete) return ElMessage.warning('资料未就绪，请补齐或仅保存任务')
  const r = createTask({ ...createForm }, null)
  if (!r.ok && saveAny) {
    ElMessage.warning('资料未就绪，已保存为待补资料任务（' + r.task.no + '）')
  } else {
    ElMessage.success('已生成预测任务 ' + r.task.no)
  }
  createOpen.value = false
  selectedId.value = r.task.id
  rev.value += 1
}
function doCreate() {
  submitCreate(false)
}
function doCreateDraft() {
  submitCreate(true)
}

// ---------------- 证据抽屉 ----------------

const evOpen = ref(false)
const evTask = ref(null)
function openEvidence(row) {
  evTask.value = getTask(row.id)
  evOpen.value = true
}

// ---------------- 趋势图 ----------------

const evEl = ref(null)
let evChart = null
function drawEv() {
  if (!evEl.value || !cur.value) return
  if (!evChart) evChart = echarts.init(evEl.value)
  const axis = ev.value.axis || []
  const faults = (ev.value.faults || []).map((n) => (n === null ? null : n))
  const scores = (ev.value.scores || []).map((n) => (n === null ? null : n))
  const areas = []
  ;(ev.value.constraints || []).forEach((c) => {
    if (!c.from || !c.to) return
    const a = c.from.slice(0, 7)
    const b = c.to.slice(0, 7)
    if (axis.indexOf(a) < 0 || axis.indexOf(b) < 0) return
    areas.push([{ name: c.label, xAxis: a }, { xAxis: b }])
  })
  evChart.setOption({
    grid: { left: 52, right: 52, top: 30, bottom: 44 },
    tooltip: {
      trigger: 'axis',
      formatter: (ps) => {
        if (!ps || !ps.length) return ''
        const i = ps[0].dataIndex
        const rows = ['<b>' + axis[i] + '</b>']
        rows.push('故障频次：' + (faults[i] === null ? '—（预测期）' : faults[i] + ' 次'))
        rows.push('技术状态评分：' + (scores[i] === null ? '—（预测期）' : scores[i] + ' 分'))
        const hit = (ev.value.constraints || []).find((c) => c.from.slice(0, 7) <= axis[i] && axis[i] <= c.to.slice(0, 7))
        if (hit) rows.push('约束：' + hit.label + '（' + hit.from + ' ~ ' + hit.to + '）')
        return rows.join('<br/>')
      }
    },
    xAxis: {
      type: 'category',
      data: axis,
      axisLabel: { fontSize: 10, color: '#8a99ad', interval: 0, rotate: 32 },
      axisLine: { lineStyle: { color: '#dbe4f0' } }
    },
    yAxis: [
      { type: 'value', name: '次', minInterval: 1, nameTextStyle: { color: '#8a99ad', fontSize: 11 }, axisLabel: { fontSize: 10, color: '#8a99ad' }, splitLine: { lineStyle: { color: '#eef3fa' } } },
      { type: 'value', name: '分', min: 50, max: 100, nameTextStyle: { color: '#8a99ad', fontSize: 11 }, axisLabel: { fontSize: 10, color: '#8a99ad' }, splitLine: { show: false } }
    ],
    series: [
      {
        name: '故障频次',
        type: 'bar',
        data: faults,
        barWidth: 12,
        itemStyle: { color: '#7aa9e6', borderRadius: [2, 2, 0, 0] },
        markArea: {
          silent: true,
          itemStyle: { color: 'rgba(140,155,175,0.13)' },
          label: { fontSize: 10, color: '#8a99ad' },
          data: areas
        }
      },
      {
        name: '评估指标',
        type: 'line',
        yAxisIndex: 1,
        data: scores,
        connectNulls: false,
        symbol: 'circle',
        symbolSize: 4,
        lineStyle: { width: 2, color: '#e6a23c' },
        itemStyle: { color: '#e6a23c' }
      }
    ]
  }, true)
}

function onResize() {
  if (evChart) evChart.resize()
}
onMounted(() => {
  window.addEventListener('resize', onResize)
  nextTick(drawEv)
})
onBeforeUnmount(() => {
  window.removeEventListener('resize', onResize)
  if (evChart) {
    evChart.dispose()
    evChart = null
  }
})
</script>

<style scoped>
.page-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 16px; margin: 8px 0 12px; }
.page-head h3 { margin: 0 0 4px; font-size: 18px; color: #1f2d3d; }
.page-head .sub { margin: 0; max-width: 940px; font-size: 12px; line-height: 1.7; color: #7b8aa1; }
.head-actions { display: flex; gap: 8px; flex-shrink: 0; }

.panel { background: #fff; border: 1px solid #e8eef7; border-radius: 6px; padding: 12px 14px; }
.panel + .panel { margin-top: 12px; }
.panel-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; margin-bottom: 8px; }
.panel-head h4 { margin: 0 0 3px; font-size: 14px; color: #1f2d3d; }
.hint { font-size: 11px; color: #9aa9bd; line-height: 1.6; }
.muted { color: #9aa9bd; font-size: 12px; }

.filter-panel { padding: 10px 14px 8px; }
.filter-form { display: flex; flex-wrap: wrap; align-items: center; }
.filter-meta { margin-left: auto; display: flex; gap: 16px; font-size: 12px; color: #7b8aa1; padding-bottom: 12px; }
.meta-label { color: #9aa9bd; margin-right: 4px; }

.status-strip { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; border-top: 1px dashed #eef3fa; padding-top: 8px; }
.status-chip { border: 1px solid #e3ebf6; background: #f8fbff; color: #5b6f8a; font-size: 12px; border-radius: 12px; padding: 2px 10px; cursor: pointer; }
.status-chip b { margin-left: 6px; color: #2f7ee6; font-weight: 600; }
.status-chip.active { background: #eaf3ff; border-color: #9dc4f5; color: #1f5fae; }
.strip-hint { margin-left: auto; font-size: 11px; color: #9aa9bd; }

.list-panel { margin-top: 12px; padding: 8px 10px 10px; }
.list-table { width: 100%; }
.list-table :deep(.el-table__row) { cursor: pointer; }
.list-table :deep(.is-current) { background: #f2f8ff !important; }
.no-cell { display: flex; flex-direction: column; line-height: 1.4; }
.no-cell b { font-size: 12px; color: #1f2d3d; font-weight: 600; }
.no-cell em { font-style: normal; font-size: 11px; color: #9aa9bd; }
.ship-cell { display: flex; flex-direction: column; line-height: 1.45; }
.ship-cell em { font-style: normal; font-size: 11px; color: #9aa9bd; }
.grade-chip { font-size: 12px; }
.g-excellent { color: #01b27b; }
.g-normal { color: #2f7dfa; }
.g-watch { color: #e6a23c; }
.g-abnormal { color: #f0854a; }
.g-severe { color: #f56c6c; }
.g-missing { color: #aab6c8; }
.type-tag { margin-right: 4px; }
.budget-cell { display: flex; flex-direction: column; align-items: flex-start; gap: 2px; line-height: 1.4; }
.empty-line { padding: 20px 12px; text-align: center; color: #9aa9bd; font-size: 12px; }

.detail-wrap { margin-top: 14px; }
.detail-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 16px; flex-wrap: wrap; }
.dh-title { display: flex; align-items: center; gap: 8px; }
.dh-title b { font-size: 16px; color: #1f2d3d; }
.dh-sub { margin-top: 4px; font-size: 12px; color: #7b8aa1; }
.dh-meta { display: flex; gap: 26px; flex-wrap: wrap; }
.dh-item { display: flex; flex-direction: column; gap: 2px; }
.dh-item span { font-size: 11px; color: #9aa9bd; }
.dh-item b { font-size: 13px; font-weight: 600; color: #1f2d3d; }
.dh-item b em { font-style: normal; font-size: 11px; font-weight: 400; color: #7b8aa1; }
.grade-excellent { color: #01b27b; }
.grade-normal { color: #2f7dfa; }
.grade-watch { color: #e6a23c; }
.grade-abnormal { color: #f0854a; }
.grade-severe { color: #f56c6c; }
.grade-missing { color: #aab6c8; }

.detail-grid { display: grid; grid-template-columns: minmax(0, 1fr) 336px; gap: 12px; margin-top: 12px; align-items: start; }
.detail-main { min-width: 0; }
.detail-side { position: sticky; top: 12px; }

.tabs-head { display: flex; align-items: center; border-bottom: 1px solid #e8eef7; margin-bottom: 10px; }
.tab-btn { border: 0; background: transparent; padding: 8px 14px; font-size: 13px; color: #5b6f8a; cursor: pointer; border-bottom: 2px solid transparent; }
.tab-btn.active { color: #2f7ee6; font-weight: 600; border-bottom-color: #2f7ee6; }
.tabs-hint { margin-left: auto; font-size: 12px; color: #9aa9bd; padding-bottom: 6px; }

.plan-table { width: 100%; }
.plan-table :deep(.el-table__row) { cursor: pointer; }
.plan-content { font-size: 12px; color: #1f2d3d; line-height: 1.5; }
.plan-trigger { font-size: 11px; color: #9aa9bd; line-height: 1.5; margin-top: 2px; }
.plan-foot { display: flex; justify-content: space-between; border-top: 1px dashed #eef3fa; margin-top: 8px; padding-top: 8px; }

.ev-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px; }
.ev-item { background: #f7faff; border-radius: 5px; padding: 8px 12px; display: flex; flex-direction: column; gap: 3px; }
.ev-item span { font-size: 11px; color: #7b8aa1; }
.ev-item b { font-size: 13px; color: #1f2d3d; font-weight: 600; }
.ev-block { margin-top: 10px; border-top: 1px dashed #eef3fa; padding-top: 8px; }
.ev-label { font-size: 12px; color: #5b6f8a; display: block; margin-bottom: 4px; }
.miss-tag { margin: 0 6px 4px 0; }
.cond-list { margin: 0; padding-left: 16px; font-size: 12px; color: #5b6f8a; line-height: 1.8; }

.chart-ev { height: 300px; width: 100%; }
.legend { display: flex; gap: 12px; font-size: 11px; color: #7b8aa1; align-items: center; flex-shrink: 0; }
.lg { display: inline-flex; align-items: center; gap: 4px; }
.lg::before { content: ''; width: 10px; height: 10px; border-radius: 2px; display: inline-block; }
.lg-fault::before { background: #7aa9e6; }
.lg-score::before { background: #e6a23c; border-radius: 50%; }
.lg-cons::before { background: rgba(140, 155, 175, 0.35); }

.cost-table { width: 100%; }
.cost-miss { font-size: 11px; color: #f56c6c; }
.cost-foot { display: flex; align-items: center; gap: 10px; border-top: 1px dashed #eef3fa; margin-top: 8px; padding-top: 8px; font-size: 12px; color: #1f2d3d; }
.cost-warn { font-size: 11px; color: #e6a23c; }

.rail { padding: 14px; }
.rail-head { display: flex; align-items: center; justify-content: space-between; }
.rail-head h4 { margin: 0; font-size: 14px; color: #1f2d3d; }
.rail-meta { display: flex; flex-direction: column; gap: 4px; margin: 10px 0 8px; font-size: 12px; }
.rail-meta div { display: flex; justify-content: space-between; }
.rail-meta span { color: #9aa9bd; }
.rail-opinion { font-size: 12px; line-height: 1.7; color: #5b6f8a; background: #f7faff; border-radius: 5px; padding: 8px 10px; }
.rail-actions { display: flex; flex-wrap: wrap; gap: 6px; margin: 10px 0 4px; }
.rail-note { font-size: 11px; color: #9aa9bd; }
.rail-sub { border-top: 1px dashed #eef3fa; margin-top: 12px; padding-top: 10px; }
.rail-sub-head { display: flex; align-items: center; justify-content: space-between; font-size: 12px; color: #5b6f8a; }
.rail-sub-head b { color: #1f2d3d; }
.ref-item { border: 1px solid #eef3fa; border-radius: 5px; padding: 6px 8px; margin-top: 8px; background: #fcfdff; }
.ref-line { display: flex; justify-content: space-between; font-size: 12px; color: #1f2d3d; }
.ref-time { font-size: 11px; color: #9aa9bd; }
.ref-sub { font-size: 11px; color: #7b8aa1; margin-top: 2px; }
.ref-warn { margin-top: 4px; font-size: 11px; color: #d9480f; line-height: 1.5; }
.timeline { padding-left: 2px; margin-top: 10px; }
.timeline :deep(.el-timeline-item__timestamp) { font-size: 11px; color: #9aa9bd; }
.tl-actor { font-size: 12px; color: #1f2d3d; }
.tl-opinion { font-size: 11px; color: #7b8aa1; line-height: 1.6; margin-top: 2px; }

.create-form :deep(.el-form-item) { margin-bottom: 14px; }
.ready-box { width: 100%; border: 1px solid #eef3fa; border-radius: 5px; padding: 8px 10px; background: #fcfdff; }
.ready-head { font-size: 12px; color: #5b6f8a; margin-bottom: 6px; }
.ready-head .hint { margin-left: 8px; }
.ready-line { display: flex; align-items: center; gap: 8px; font-size: 12px; color: #4a5c73; line-height: 1.9; }
.ready-line .dot { width: 6px; height: 6px; border-radius: 50%; background: #01b27b; flex-shrink: 0; }
.ready-line.off .dot { background: #f56c6c; }
.ready-line.off .ready-detail { color: #f56c6c; }
.ready-label { width: 132px; flex-shrink: 0; color: #5b6f8a; }
.ready-detail { font-size: 11px; color: #9aa9bd; }
.gen-line { display: flex; align-items: center; gap: 10px; }
.reason-alert { margin-bottom: 12px; }
.quote-ver { font-size: 13px; font-weight: 600; color: #1f2d3d; margin-right: 8px; }

.drill-head { display: flex; align-items: center; gap: 8px; margin-bottom: 10px; }
.drill-head b { font-size: 15px; color: #1f2d3d; }
.drill-desc { margin-bottom: 12px; }
.drill-block { margin-top: 14px; }
.drill-block h5 { margin: 0 0 6px; font-size: 13px; color: #1f2d3d; }
.drawer-hint { font-size: 11px; color: #9aa9bd; line-height: 1.6; margin-top: 16px; }

.sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); }

@media (max-width: 1500px) {
  .detail-grid { grid-template-columns: minmax(0, 1fr) 300px; }
  .ev-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
</style>
