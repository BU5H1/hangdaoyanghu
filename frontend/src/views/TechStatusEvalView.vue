<template>
  <div class="page-wrap tse-page">
    <el-breadcrumb separator="›" class="crumb">
      <el-breadcrumb-item>航道养护尺度动态管理</el-breadcrumb-item>
      <el-breadcrumb-item>船舶智能机务管理</el-breadcrumb-item>
      <el-breadcrumb-item>船舶技术状态评估</el-breadcrumb-item>
    </el-breadcrumb>

    <div class="page-head">
      <div>
        <h3>船舶技术状态评估</h3>
        <p class="sub">依据设备运行、检修与现场检查记录，按评估期输出船舶及设备技术状态等级、风险证据与维修建议。</p>
      </div>
      <div class="head-actions">
        <el-button @click="openReportList">
          <el-icon><Document /></el-icon>报告列表
        </el-button>
        <el-button type="primary" :disabled="!canEvaluate" @click="openCreate">
          <el-icon><Plus /></el-icon>发起评估
        </el-button>
      </div>
    </div>

    <div class="panel filter-panel">
      <el-form inline class="filter-form" @submit.prevent>
        <el-form-item label="船舶">
          <el-select v-model="shipId" style="width: 210px" @change="onShipChange">
            <el-option v-for="s in ships" :key="s.id" :label="`${s.name} · ${s.type}`" :value="s.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="评估期">
          <el-select v-model="periodKey" style="width: 140px" @change="onPeriodChange">
            <el-option v-for="p in EVAL_PERIODS" :key="p.key" :label="p.label" :value="p.key" />
          </el-select>
        </el-form-item>
        <el-form-item label="设备专业">
          <el-radio-group v-model="profession" size="small">
            <el-radio-button v-for="p in PROFESSIONS" :key="p.key" :value="p.key">{{ p.label }}</el-radio-button>
          </el-radio-group>
        </el-form-item>
        <div class="meta-line">
          <span class="meta-item">
            <span class="meta-label">评估状态</span>
            <el-tag :type="statusInfo.type" effect="light" size="small">{{ statusInfo.label }}</el-tag>
          </span>
          <span class="meta-item"><span class="meta-label">数据截止</span>{{ CUTOFF_LABEL }}</span>
          <span class="meta-item"><span class="meta-label">规则版本</span>{{ RULE_VERSION }}</span>
          <span class="meta-item"><span class="meta-label">覆盖</span>设备 {{ coverage.devices }}/{{ coverage.totalDevices }} · 指标 {{ coverage.metrics }}/{{ coverage.totalMetrics }}</span>
          <span class="meta-item" v-if="currentEval"><span class="meta-label">评估单</span>{{ currentEval.evalNo }} · V{{ currentEval.versionNo }}</span>
        </div>
      </el-form>
    </div>

    <div class="panel history-banner" v-if="viewingHistory">
      <el-icon><Clock /></el-icon>
      <span>正在查看历史版本 {{ currentEval.evalNo }} · V{{ currentEval.versionNo }}（{{ currentEval.periodLabel }}，{{ currentEval.at }}），最新评估为 {{ evals[0].evalNo }} · V{{ evals[0].versionNo }}。</span>
      <el-button link type="primary" @click="backToLatest">返回最新评估</el-button>
    </div>

    <div class="panel computing-panel" v-if="isComputing">
      <div class="cp-icon"><el-icon class="is-loading"><Loading /></el-icon></div>
      <div class="cp-body">
        <h4>正在计算船舶技术状态…</h4>
        <p class="muted">评估单 {{ currentEval.evalNo }} · {{ currentEval.periodLabel }} · {{ currentEval.ruleVersion }} · 数据截止 {{ CUTOFF_LABEL }}</p>
        <el-progress :percentage="computingPct" :stroke-width="8" :show-text="false" />
        <div class="cp-steps">
          <span class="done">① 汇总设备运行、检修与检查记录</span>
          <span class="done">② 校验阈值版本与适用工况</span>
          <span :class="{ done: computingPct > 55 }">③ 计算设备 / 分组等级并生成报告</span>
        </div>
      </div>
    </div>

    <div class="panel failed-panel" v-else-if="isFailed">
      <el-icon class="fp-icon"><WarningFilled /></el-icon>
      <div class="fp-body">
        <h4>本次评估计算失败</h4>
        <p class="fp-reason">{{ currentEval.failReason }}</p>
        <p class="muted">已保留评估条件：{{ currentEval.shipName }} · {{ currentEval.periodLabel }} · {{ currentEval.ruleVersion }}。修复数据接入后可重试，评估单号与版本号保持连续。</p>
        <div class="fp-actions">
          <el-button type="primary" @click="retryCurrent">重试评估</el-button>
          <el-button @click="openReportList">查看历史报告</el-button>
        </div>
      </div>
    </div>

    <template v-else-if="currentEval">
      <div class="panel state-banner warn" v-if="currentStatus === 'insufficient'">
        <el-icon><Warning /></el-icon>
        <span>本次评估关键证据不足，未形成综合结论；右侧列出缺少的字段、期间与来源记录，补齐后可重新计算。</span>
        <el-button link type="primary" @click="openMissing(missingList[0])" v-if="missingList.length">查看缺测明细</el-button>
      </div>
      <div class="panel state-banner danger" v-else-if="currentStatus === 'returned'">
        <el-icon><Back /></el-icon>
        <span>复核退回（{{ currentEval.returnedBy }} · {{ currentEval.returnedAt }}）：{{ currentEval.returnReason }}</span>
        <el-button type="primary" size="small" @click="recompute">按退回意见重新计算</el-button>
      </div>

      <div class="workbench">
        <!-- 左栏：设备树 -->
        <div class="panel tree-panel">
          <div class="panel-head">
            <span>设备树</span>
            <span class="muted">{{ treeDeviceCount }} 台</span>
          </div>
          <div class="tree-scroll">
            <div class="tree-group" v-for="g in visibleGroups" :key="g.key">
              <div class="tree-group-head">
                <span class="tg-name">{{ g.label }}</span>
                <span class="grade-chip sm" :style="gradeChipStyle(g.grade)">{{ gradeMeta(g.grade).label }}</span>
              </div>
              <div
                v-for="d in g.devices"
                :key="d.id"
                class="tree-node"
                :class="{ active: d.id === deviceId }"
                @click="selectDevice(d.id)"
              >
                <span class="tn-dot" :style="{ background: gradeMeta(d.grade).color }"></span>
                <span class="tn-name">{{ d.name }}</span>
                <span class="tn-replaced" v-if="d.replaced">更换</span>
                <span class="tn-grade tn-grade-none" v-if="d.score === null">证据不足</span>
                <template v-else>
                  <span class="tn-grade" :style="{ color: gradeMeta(d.grade).color }">{{ gradeMeta(d.grade).label }}</span>
                  <span class="tn-score">{{ d.score }}</span>
                </template>
                <el-icon class="tn-archive" title="设备档案" @click.stop="openArchive(d.id)"><FolderOpened /></el-icon>
              </div>
            </div>
            <el-empty v-if="!visibleGroups.length" description="该专业暂无设备" :image-size="48" />
          </div>
        </div>

        <!-- 中栏：综合状态 / 趋势 / 证据 -->
        <div class="center-col">
          <div class="panel overview-panel">
            <div class="panel-head">
              <span>综合状态</span>
              <span class="muted">评估期 {{ currentEval.start }} ~ {{ currentEval.end }}</span>
            </div>
            <div class="overview-body">
              <div class="ov-grade" :style="{ color: gradeMeta(currentEval.overall && currentEval.overall.grade).color }">
                <span class="ov-grade-label">{{ currentEval.overall ? gradeMeta(currentEval.overall.grade).label : '证据不足' }}</span>
                <span class="ov-score" v-if="currentEval.overall && currentEval.overall.score !== null">综合得分 {{ currentEval.overall.score }}</span>
                <span class="ov-score" v-else>不形成综合得分（证据不足）</span>
              </div>
              <div class="ov-coverage">
                <div>设备覆盖 {{ coverage.devices }} / {{ coverage.totalDevices }} 台</div>
                <div>指标覆盖 {{ coverage.metrics }} / {{ coverage.totalMetrics }} 项</div>
                <div class="muted">{{ coverage.missingDevices }} 台设备证据不足，不计 0 分</div>
              </div>
            </div>
            <div class="group-dist">
              <div class="gd-row" v-for="g in groupRows" :key="g.key">
                <span class="gd-name">{{ g.label }}</span>
                <div class="gd-bar">
                  <template v-if="g.total && g.missingCount !== g.total">
                    <i
                      v-for="c in g.counts.filter((x) => x.n)"
                      :key="c.key"
                      :style="{ width: (c.n / g.total) * 100 + '%', background: c.color }"
                      :title="`${c.label} ${c.n}`"
                    ></i>
                    <i
                      v-if="g.missingCount"
                      class="gd-none"
                      :style="{ width: (g.missingCount / g.total) * 100 + '%' }"
                    ></i>
                  </template>
                  <i v-else class="gd-empty"></i>
                </div>
                <span class="gd-text">{{ groupSummary(g) }}</span>
              </div>
            </div>
            <div class="legend">
              <span v-for="g in ALL_GRADES" :key="g.key" class="legend-item">
                <i :style="{ background: g.color }"></i>{{ g.label }}
              </span>
              <span class="legend-item"><i class="none"></i>证据不足</span>
            </div>
          </div>

          <div class="panel trend-panel">
            <div class="panel-head">
              <div class="th-left">
                <span class="th-title">{{ detail.name }}</span>
                <span class="th-code">{{ detail.code }} · {{ detail.model }}</span>
                <span class="grade-chip sm" :style="gradeChipStyle(deviceResult && deviceResult.grade)">{{ gradeMeta(deviceResult && deviceResult.grade).label }}</span>
              </div>
              <div class="th-actions">
                <el-button link type="primary" @click="openArchive(deviceId)"><el-icon><FolderOpened /></el-icon>设备档案</el-button>
                <el-button link type="primary" @click="openRule"><el-icon><Reading /></el-icon>评估依据</el-button>
              </div>
            </div>

            <div class="metric-tabs">
              <span
                v-for="m in detail.metrics"
                :key="m.key"
                class="metric-tab"
                :class="{ active: m.key === metricKey }"
                @click="metricKey = m.key"
              >
                {{ m.label }}
                <i class="mt-state" :class="m.judgement.key"></i>
              </span>
              <span class="trend-range">横轴：时间 · 纵轴：{{ selectedMetric ? selectedMetric.unit : '' }}</span>
            </div>

            <div class="missing-hint" v-if="detail.missing">
              <el-icon><Warning /></el-icon>
              该设备在评估期内缺少：{{ detail.missing.fields.join('、') }}
              <el-button link type="primary" @click="openMissing({ deviceId: detail.id, name: detail.name, group: detail.group, ...detail.missing })">查看缺测</el-button>
            </div>

            <div class="segment-cards" v-if="segmentResults.length">
              <div class="seg-card" v-for="s in segmentResults" :key="s.segmentKey">
                <div class="seg-top">
                  <span class="seg-name">{{ s.name }}</span>
                  <span class="grade-chip sm" :style="gradeChipStyle(s.grade)">{{ gradeMeta(s.grade).label }}</span>
                </div>
                <div class="seg-meta">{{ s.ownedFrom }} ~ {{ s.ownedTo || '至今' }} · 得分 {{ s.score === null ? '—' : s.score }}</div>
                <div class="seg-note">按归属时段关联指标与检查记录</div>
              </div>
              <div class="seg-tip">评估期内更换设备，新旧设备分别计算、分别列示。</div>
            </div>

            <div class="chart" ref="trendEl" v-show="!detail.missing"></div>
            <div class="chart-empty" v-if="detail.missing">
              <el-icon><DocumentDelete /></el-icon>
              <p>评估期内无可用的量化测量记录，趋势与证据表按「证据不足」展示，不填充 0 值。</p>
            </div>

            <div class="chart-legend">
              <span><i class="line-main"></i>实测值</span>
              <span><i class="line-threshold"></i>规则阈值</span>
              <span><i class="dot-fault"></i>故障</span>
              <span><i class="dot-repair"></i>检修</span>
              <span><i class="dot-maint"></i>保养</span>
              <span><i class="dot-check"></i>检查</span>
              <span class="rule-text" v-if="selectedMetric">{{ selectedMetric.ruleNo }} · {{ selectedMetric.appliesTo }} · 阈值 {{ selectedMetric.thresholdText }}</span>
            </div>
          </div>

          <div class="panel evidence-panel">
            <div class="panel-head">
              <span>设备证据表</span>
              <span class="muted">指标值、工况、采集时间、来源与阈值判定</span>
            </div>
            <el-table
              :data="evidence"
              size="small"
              border
              class="evidence-table"
              max-height="340"
              :row-class-name="evidenceRowClass"
            >
              <el-table-column v-if="detail.replaced" prop="segmentLabel" label="设备归属" width="108" />
              <el-table-column prop="metricLabel" label="指标" width="84" />
              <el-table-column prop="actualText" label="指标值" width="78" />
              <el-table-column prop="cond" label="工况" width="54" />
              <el-table-column prop="collectedAt" label="采集时间" width="92" />
              <el-table-column prop="source" label="数据来源" width="84" />
              <el-table-column label="规则阈值" width="102">
                <template #default="{ row }">
                  <div class="cell-rule">{{ row.thresholdText }}</div>
                  <div class="cell-rule-no">{{ row.ruleNo }}</div>
                </template>
              </el-table-column>
              <el-table-column label="判定" width="54">
                <template #default="{ row }">
                  <span class="judge" :class="row.judgement.key">{{ row.judgement.label }}</span>
                </template>
              </el-table-column>
              <el-table-column prop="remark" label="说明" min-width="90" show-overflow-tooltip />
              <el-table-column label="操作" width="66" fixed="right">
                <template #default="{ row }">
                  <el-dropdown trigger="click" @command="(c) => evidenceAction(c, row)">
                    <el-button link type="primary" size="small">
                      操作<el-icon class="el-icon--right"><ArrowDown /></el-icon>
                    </el-button>
                    <template #dropdown>
                      <el-dropdown-menu>
                        <el-dropdown-item command="source">查看来源</el-dropdown-item>
                        <el-dropdown-item command="history">查看历史评估</el-dropdown-item>
                        <el-dropdown-item v-if="canReview" command="review">提交复核</el-dropdown-item>
                      </el-dropdown-menu>
                    </template>
                  </el-dropdown>
                </template>
              </el-table-column>
            </el-table>
          </div>
        </div>

        <!-- 右栏：风险 / 建议 / 缺测 -->
        <div class="right-col">
          <div class="panel risk-panel">
            <div class="panel-head">
              <span>主要风险证据</span>
              <span class="muted">{{ risks.length }} 项</span>
            </div>
            <div class="risk-list" v-if="risks.length">
              <div class="risk-item" v-for="r in risks" :key="r.id" @click="selectDevice(r.deviceId)">
                <div class="risk-top">
                  <span class="grade-chip sm" :style="gradeChipStyle(r.grade)">{{ gradeMeta(r.grade).label }}</span>
                  <span class="risk-name">{{ r.name }}</span>
                  <el-icon class="risk-go"><ArrowRight /></el-icon>
                </div>
                <div class="risk-title">{{ r.title }}</div>
                <div class="risk-evidence">{{ r.evidence }}</div>
              </div>
            </div>
            <el-empty v-else description="未识别主要风险" :image-size="52" />
          </div>

          <div class="panel advice-panel">
            <div class="panel-head"><span>维修建议</span></div>
            <ul class="advice-list">
              <li v-for="(a, i) in advices" :key="i">{{ a }}</li>
            </ul>
            <div class="empty-line" v-if="!advices.length">暂无维修建议</div>
          </div>

          <div class="panel missing-panel">
            <div class="panel-head">
              <span>缺测项</span>
              <span class="muted">{{ missingList.length }} 项</span>
            </div>
            <div class="missing-list" v-if="missingList.length">
              <div class="missing-item" v-for="m in missingList" :key="m.deviceId" @click="openMissing(m)">
                <div class="mi-top">
                  <span class="mi-name">{{ m.name }}</span>
                  <span class="mi-group">{{ groupMeta(m.group).label }}</span>
                  <el-icon><ArrowRight /></el-icon>
                </div>
                <div class="mi-fields">{{ m.fields.join('、') }}</div>
                <div class="mi-period">期间：{{ m.period }}</div>
              </div>
            </div>
            <div class="empty-line" v-else>评估期内无缺测项</div>
          </div>

          <div class="panel rule-link-panel">
            <div class="rl-title">评估依据</div>
            <div class="rl-text">参数阈值、规则版本与适用工况可追溯至《船舶技术状态评估规则（{{ RULE_VERSION }}）》。</div>
            <el-button link type="primary" @click="openRule">查看阈值与适用工况<el-icon><ArrowRight /></el-icon></el-button>
          </div>
        </div>
      </div>

      <!-- 报告预览 -->
      <div class="panel report-panel">
        <div class="report-head">
          <div class="rp-title-wrap">
            <span class="rp-title">评估报告预览</span>
            <span class="grade-chip sm" :style="gradeChipStyle(currentEval.overall && currentEval.overall.grade)">{{ currentEval.overall ? gradeMeta(currentEval.overall.grade).label : '证据不足' }}</span>
            <span class="rp-no">{{ currentEval.evalNo }} · V{{ currentEval.versionNo }} · {{ currentEval.periodLabel }}</span>
          </div>
          <div class="rp-actions" v-if="currentStatus === 'pending' && canReview">
            <el-button @click="openReturn">退回补充</el-button>
            <el-button type="primary" @click="confirmReport">确认报告</el-button>
          </div>
          <div class="rp-actions" v-else-if="currentStatus === 'returned' && canReview">
            <el-button type="primary" @click="recompute">重新计算</el-button>
          </div>
          <div class="rp-actions" v-else-if="currentStatus === 'pending' && !canReview">
            <span class="muted">待复核，当前账号无复核权限</span>
          </div>
        </div>
        <div class="rp-note" v-if="reportNote">{{ reportNote }}</div>

        <div class="report-grid">
          <section class="rp-sec">
            <h4>评估范围</h4>
            <div class="kv"><span>船舶</span><b>{{ currentEval.shipName }}（{{ currentEval.vesselNo }}）</b></div>
            <div class="kv"><span>船舶类型</span><b>{{ currentEval.type }}</b></div>
            <div class="kv"><span>所属单位</span><b>{{ currentEval.unit }}</b></div>
            <div class="kv"><span>评估期</span><b>{{ currentEval.start }} ~ {{ currentEval.end }}</b></div>
            <div class="kv"><span>设备范围</span><b>{{ currentEval.coverage.devices }}/{{ currentEval.coverage.totalDevices }} 台 · {{ currentEval.coverage.metrics }}/{{ currentEval.coverage.totalMetrics }} 项指标</b></div>
          </section>

          <section class="rp-sec">
            <h4>数据快照</h4>
            <div class="kv"><span>数据截止</span><b>{{ CUTOFF_LABEL }}</b></div>
            <div class="kv"><span>数据来源</span><b>机务监测系统 / 航行数据平台 / 船体检查台账 / 设备档案</b></div>
            <div class="kv"><span>规则版本</span><b>{{ currentEval.ruleVersion }}</b></div>
            <div class="kv"><span>评估人</span><b>{{ currentEval.evalUser }} · {{ currentEval.at }}</b></div>
            <div class="kv"><span>证据状态</span><b>{{ currentEval.coverage.missingDevices }} 台设备缺测，按「证据不足」列示</b></div>
          </section>

          <section class="rp-sec span2">
            <h4>设备等级</h4>
            <el-table :data="reportRows" size="small" border>
              <el-table-column prop="name" label="设备" min-width="150" />
              <el-table-column prop="code" label="设备编码" width="120" />
              <el-table-column label="分组" width="92">
                <template #default="{ row }">{{ groupMeta(row.group).label }}</template>
              </el-table-column>
              <el-table-column label="归属时段" width="188">
                <template #default="{ row }">{{ row.ownedFrom }} ~ {{ row.ownedTo || '至今' }}</template>
              </el-table-column>
              <el-table-column label="等级" width="92">
                <template #default="{ row }">
                  <span class="grade-chip sm" :style="gradeChipStyle(row.grade)">{{ gradeMeta(row.grade).label }}</span>
                </template>
              </el-table-column>
              <el-table-column label="得分" width="76">
                <template #default="{ row }">{{ row.score === null ? '—' : row.score }}</template>
              </el-table-column>
              <el-table-column prop="segmentLabel" label="备注" min-width="120">
                <template #default="{ row }">
                  <span class="muted" v-if="row.segmentKey === 'old'">评估期内已更换，旧设备按归属时段留档</span>
                  <span class="muted" v-else-if="row.grade === 'missing'">证据不足，不计分</span>
                </template>
              </el-table-column>
            </el-table>
          </section>

          <section class="rp-sec">
            <h4>老化依据</h4>
            <div class="aging-row" v-for="a in currentEval.aging" :key="a.item">
              <span class="aging-item">{{ a.item }}</span>
              <span>{{ a.text }}</span>
              <span class="aging-basis">{{ a.basis }}</span>
            </div>
          </section>

          <section class="rp-sec">
            <h4>维修建议</h4>
            <ul class="advice-list compact">
              <li v-for="(a, i) in advices" :key="i">{{ a }}</li>
            </ul>
            <div class="empty-line" v-if="!advices.length">暂无维修建议</div>
          </section>

          <section class="rp-sec span2">
            <h4>缺测项</h4>
            <div class="missing-inline" v-for="m in missingList" :key="m.deviceId">
              <span class="mi-name">{{ m.name }}</span>
              <span class="muted">{{ m.fields.join('、') }} · {{ m.period }}</span>
            </div>
            <div class="empty-line" v-if="!missingList.length">本次评估无缺测项，全部设备均有有效证据</div>
          </section>

          <section class="rp-sec span2">
            <h4>报告流转</h4>
            <div class="timeline">
              <div class="tl-item" v-for="(t, i) in currentEval.timeline" :key="i">
                <i class="tl-dot"></i>
                <span class="tl-at">{{ t.at }}</span>
                <span class="tl-text">{{ t.text }}</span>
              </div>
            </div>
          </section>
        </div>
      </div>
    </template>

    <!-- 发起评估 -->
    <el-dialog v-model="createVisible" title="发起技术状态评估" width="580px" append-to-body>
      <el-form label-width="92px" class="create-form">
        <el-form-item label="评估船舶">
          <el-select v-model="createForm.shipId" style="width: 100%">
            <el-option v-for="s in ships" :key="s.id" :label="`${s.name} · ${s.type}`" :value="s.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="评估期">
          <el-select v-model="createForm.periodKey" style="width: 100%">
            <el-option v-for="p in EVAL_PERIODS" :key="p.key" :label="p.label" :value="p.key" />
          </el-select>
        </el-form-item>
        <el-form-item label="设备专业">
          <el-radio-group v-model="createForm.profession">
            <el-radio v-for="p in PROFESSIONS" :key="p.key" :value="p.key">{{ p.label }}</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="前置校验">
          <div class="precheck">
            <div class="precheck-ok" v-if="!createPrecheck.length">
              <el-icon><CircleCheck /></el-icon>设备档案、测量记录与阈值版本校验通过
            </div>
            <template v-else>
              <div class="precheck-warn">
                <el-icon><Warning /></el-icon>
                以下 {{ createPrecheck.length }} 台设备缺少评估期内证据，不阻断发起，将按「证据不足」列示、不填 0 分：
              </div>
              <div class="precheck-item" v-for="m in createPrecheck" :key="m.deviceId">
                <b>{{ m.name }}</b>
                <span>{{ m.fields.join('、') }}</span>
              </div>
            </template>
            <div class="precheck-note">发起后将按数据截止 {{ CUTOFF_LABEL }} 与规则版本 {{ RULE_VERSION }} 计算，完成后进入「待复核」。</div>
          </div>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="createVisible = false">取消</el-button>
        <el-button type="primary" @click="submitCreate">发起评估</el-button>
      </template>
    </el-dialog>

    <!-- 报告列表 -->
    <el-dialog v-model="reportVisible" title="评估报告列表" width="960px" append-to-body>
      <div class="dialog-sub">{{ ship.name }} · 已确认报告单独留存，历史版本可追溯查看</div>
      <el-table :data="evals" size="small" border max-height="440" @row-click="onReportRow">
        <el-table-column prop="evalNo" label="评估单号" width="180" />
        <el-table-column prop="periodLabel" label="评估期" width="100" />
        <el-table-column label="版本" width="66">
          <template #default="{ row }">V{{ row.versionNo }}</template>
        </el-table-column>
        <el-table-column label="状态" width="96">
          <template #default="{ row }">
            <el-tag :type="statusMeta(row.status).type" effect="light" size="small">{{ statusMeta(row.status).label }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="综合等级" width="104">
          <template #default="{ row }">
            <span class="grade-chip sm" :style="gradeChipStyle(row.overall && row.overall.grade)">{{ row.overall ? gradeMeta(row.overall.grade).label : '证据不足' }}</span>
          </template>
        </el-table-column>
        <el-table-column label="得分" width="70">
          <template #default="{ row }">{{ row.overall ? row.overall.score : '—' }}</template>
        </el-table-column>
        <el-table-column label="覆盖" width="100">
          <template #default="{ row }">{{ row.coverage.devices }}/{{ row.coverage.totalDevices }} 台</template>
        </el-table-column>
        <el-table-column prop="evalUser" label="评估人" width="84" />
        <el-table-column prop="at" label="评估时间" width="132" />
        <el-table-column label="操作" width="80" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" size="small" @click.stop="viewEval(row.id)">查看</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-dialog>

    <!-- 设备档案 -->
    <el-drawer v-model="archiveVisible" title="设备档案" size="560px" append-to-body>
      <div v-if="archiveData" class="archive">
        <div class="archive-head">
          <div>
            <div class="archive-name">{{ archiveData.name }}</div>
            <div class="muted">{{ archiveData.code }} · {{ archiveData.model }}</div>
          </div>
          <span class="grade-chip" :style="gradeChipStyle(deviceResult && deviceResult.grade)">{{ gradeMeta(deviceResult && deviceResult.grade).label }}</span>
        </div>
        <el-descriptions :column="2" border size="small" class="archive-desc">
          <el-descriptions-item label="设备编码">{{ archiveData.code }}</el-descriptions-item>
          <el-descriptions-item label="型号">{{ archiveData.model }}</el-descriptions-item>
          <el-descriptions-item label="所属船舶">{{ ship.name }}</el-descriptions-item>
          <el-descriptions-item label="投用时间">{{ archiveData.commissionedAt }}</el-descriptions-item>
          <el-descriptions-item label="厂家">{{ archiveData.maker }}</el-descriptions-item>
          <el-descriptions-item label="归属有效期">{{ archiveData.ownedFrom }} ~ {{ archiveData.ownedTo || '至今' }}</el-descriptions-item>
        </el-descriptions>

        <div class="archive-segments" v-if="archiveData.segments.length">
          <div class="as-title">评估期内更换记录</div>
          <div class="as-row" v-for="s in archiveData.segments" :key="s.key">
            <span class="as-name">{{ s.name }}</span>
            <span class="muted">{{ s.code }} · {{ s.ownedFrom }} ~ {{ s.ownedTo || '至今' }}</span>
            <span class="grade-chip sm" :style="gradeChipStyle(segmentGrade(s.key))">{{ gradeMeta(segmentGrade(s.key)).label }}</span>
          </div>
        </div>

        <el-tabs v-model="archiveTab" class="archive-tabs">
          <el-tab-pane label="最近工况" name="working">
            <div class="rec-list">
              <div class="rec-item" v-for="(r, i) in archiveData.records.working" :key="i">
                <span class="rec-at">{{ r.at }}</span>
                <span>{{ r.text }}</span>
              </div>
            </div>
          </el-tab-pane>
          <el-tab-pane label="故障记录" name="faults">
            <div class="rec-list">
              <div class="rec-item" v-for="(r, i) in archiveData.records.faults" :key="i">
                <span class="rec-at">{{ r.at }}</span>
                <span><b>{{ r.title }}</b> <em class="rec-level">{{ r.level }}</em><br /><span class="muted">{{ r.remark }}</span></span>
              </div>
            </div>
          </el-tab-pane>
          <el-tab-pane label="检修记录" name="repairs">
            <div class="rec-list">
              <div class="rec-item" v-for="(r, i) in archiveData.records.repairs" :key="i">
                <span class="rec-at">{{ r.at }}</span>
                <span><b>{{ r.title }}</b><br /><span class="muted">{{ r.by }} · {{ r.remark }}</span></span>
              </div>
            </div>
          </el-tab-pane>
          <el-tab-pane label="现场检查" name="inspections">
            <div class="rec-list">
              <div class="rec-item" v-for="(r, i) in archiveData.records.inspections" :key="i">
                <span class="rec-at">{{ r.at }}</span>
                <span><b>{{ r.title }}</b><br /><span class="muted">{{ r.by }} · {{ r.result }}</span></span>
              </div>
            </div>
          </el-tab-pane>
        </el-tabs>
      </div>
    </el-drawer>

    <!-- 评估依据 -->
    <el-dialog v-model="ruleVisible" title="评估依据 · 参数阈值与适用工况" width="900px" append-to-body>
      <div class="dialog-sub">规则版本 {{ RULE_VERSION }} · 阈值变更需同步版本号；工况不满足时该指标不参与判定。</div>
      <el-table :data="ruleRows" size="small" border max-height="440">
        <el-table-column prop="device" label="设备" width="150" />
        <el-table-column prop="label" label="指标" width="130" />
        <el-table-column prop="thresholdText" label="判定阈值" width="120" />
        <el-table-column prop="appliesTo" label="适用工况" min-width="190" />
        <el-table-column prop="ruleNo" label="规则编号" width="130" />
        <el-table-column prop="version" label="版本" width="130" />
      </el-table>
    </el-dialog>

    <!-- 查看来源 -->
    <el-dialog v-model="sourceVisible" title="证据来源" width="560px" append-to-body>
      <template v-if="sourceRow">
        <el-descriptions :column="2" border size="small">
          <el-descriptions-item label="指标">{{ sourceRow.metricLabel }}</el-descriptions-item>
          <el-descriptions-item label="指标值">{{ sourceRow.actualText }}</el-descriptions-item>
          <el-descriptions-item label="工况">{{ sourceRow.cond }}</el-descriptions-item>
          <el-descriptions-item label="采集时间">{{ sourceRow.collectedAt }}</el-descriptions-item>
          <el-descriptions-item label="来源系统">{{ sourceRow.source }}</el-descriptions-item>
          <el-descriptions-item label="数据表">{{ sourceTable(sourceRow) }}</el-descriptions-item>
          <el-descriptions-item label="规则阈值">{{ sourceRow.thresholdText }}（{{ sourceRow.ruleNo }}）</el-descriptions-item>
          <el-descriptions-item label="判定">{{ sourceRow.judgement.label }}</el-descriptions-item>
        </el-descriptions>
        <div class="raw-title">原始记录</div>
        <pre class="raw">{{ sourceRaw(sourceRow) }}</pre>
      </template>
    </el-dialog>

    <!-- 历史评估 -->
    <el-dialog v-model="historyVisible" title="历史评估 · 当前设备" width="820px" append-to-body>
      <div class="dialog-sub">{{ detail.name }} 在各版本评估中的等级与得分，点击行可查看对应报告。</div>
      <el-table :data="historyRows" size="small" border max-height="380" @row-click="onHistoryRow">
        <el-table-column prop="evalNo" label="评估单号" width="180" />
        <el-table-column prop="periodLabel" label="评估期" width="100" />
        <el-table-column label="版本" width="66">
          <template #default="{ row }">V{{ row.versionNo }}</template>
        </el-table-column>
        <el-table-column prop="at" label="评估时间" width="130" />
        <el-table-column label="状态" width="96">
          <template #default="{ row }">
            <el-tag :type="statusMeta(row.status).type" effect="light" size="small">{{ statusMeta(row.status).label }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="设备等级" width="108">
          <template #default="{ row }">
            <span class="grade-chip sm" :style="gradeChipStyle(row.grade)">{{ gradeMeta(row.grade).label }}</span>
          </template>
        </el-table-column>
        <el-table-column label="得分" width="80">
          <template #default="{ row }">{{ row.score === null ? '—' : row.score }}</template>
        </el-table-column>
        <el-table-column label="操作" width="80">
          <template #default="{ row }">
            <el-button link type="primary" size="small" @click.stop="viewEval(row.id)">查看</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-dialog>

    <!-- 缺测明细 -->
    <el-dialog v-model="missingVisible" title="缺测明细" width="600px" append-to-body>
      <template v-if="missingDetail">
        <el-descriptions :column="2" border size="small">
          <el-descriptions-item label="设备">{{ missingDetail.name }}</el-descriptions-item>
          <el-descriptions-item label="设备分组">{{ groupMeta(missingDetail.group).label }}</el-descriptions-item>
          <el-descriptions-item label="缺少字段" :span="2">{{ missingDetail.fields.join('、') }}</el-descriptions-item>
          <el-descriptions-item label="缺测期间" :span="2">{{ missingDetail.period }}</el-descriptions-item>
          <el-descriptions-item label="来源记录" :span="2">
            <div v-for="(s, i) in missingDetail.sources" :key="i" class="source-line">{{ s }}</div>
          </el-descriptions-item>
        </el-descriptions>
        <p class="muted missing-note">缺测设备按「证据不足」列示，不填 0 分，也不参与分组平均分计算；补齐记录后可重新发起评估。</p>
      </template>
    </el-dialog>

    <!-- 退回补充 -->
    <el-dialog v-model="returnVisible" title="退回补充" width="520px" append-to-body>
      <p class="dialog-sub">退回后评估单记为「已退回」，需补充证据并重新计算，生成新版本结果。</p>
      <el-input
        v-model="returnReason"
        type="textarea"
        :rows="4"
        maxlength="200"
        show-word-limit
        placeholder="请填写退回依据，例如：1# 主机 10-20 清洗空冷器后的检修记录未上传；AIS 定位偏差原始报文缺失。"
      />
      <template #footer>
        <el-button @click="returnVisible = false">取消</el-button>
        <el-button type="primary" @click="submitReturn">确认退回</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import * as echarts from 'echarts'
import { ElMessage } from 'element-plus'
import {
  CUTOFF_LABEL,
  RULE_VERSION,
  GRADES,
  PROFESSIONS,
  EVAL_PERIODS,
  gradeMeta,
  groupMeta,
  statusMeta,
  periodMeta,
  listShips,
  getShip,
  listEvals,
  getEval,
  deviceTree,
  deviceDetail,
  evidenceRows,
  evalDeviceResult,
  createEval,
  retryEval,
  confirmEval,
  returnEval,
  recomputeReturned,
  submitEvidenceReview,
  missingDevicesOf,
  ruleCatalog,
  currentUser,
  permissions,
  tickComputing
} from '../mock/tech-status-eval'

const ships = listShips()
const perms = permissions()
const user = currentUser()

const shipId = ref(ships[0].id)
const profession = ref('all')
const periodKey = ref('3m')
const evalId = ref('')
const deviceId = ref('main-1')
const metricKey = ref('exh-temp')
const revision = ref(0)
const evals = ref([])
const computingPct = ref(0)

const ALL_GRADES = GRADES

const currentEval = computed(() => evals.value.find((e) => e.id === evalId.value) || evals.value[0] || null)
const currentStatus = computed(() => (currentEval.value ? currentEval.value.status : 'none'))
const statusInfo = computed(() => statusMeta(currentStatus.value))
const isComputing = computed(() => currentStatus.value === 'computing')
const isFailed = computed(() => currentStatus.value === 'failed')
const viewingHistory = computed(() => !!(currentEval.value && evals.value.length && evals.value[0].id !== currentEval.value.id))
const canEvaluate = computed(() => perms.evaluate)
const canReview = computed(() => perms.review)

const ship = computed(() => getShip(shipId.value))
const tree = computed(() => {
  revision.value
  return deviceTree(shipId.value, currentEval.value)
})
const treeDeviceCount = computed(() => visibleGroups.value.reduce((n, g) => n + g.devices.length, 0))
const visibleGroups = computed(() =>
  tree.value
    .filter((g) => profession.value === 'all' || g.profession === profession.value)
    .map((g) => ({ ...g }))
)
const groupRows = computed(() =>
  tree.value.map((g) => {
    const counts = GRADES.map((gd) => ({ ...gd, n: g.devices.filter((d) => d.grade === gd.key).length }))
    const missingCount = g.devices.filter((d) => d.grade === 'missing').length
    return { ...g, counts, missingCount, total: g.devices.length, meta: gradeMeta(g.grade) }
  })
)
const detail = computed(() => {
  revision.value
  return deviceDetail(shipId.value, deviceId.value)
})
const selectedMetric = computed(() => {
  const d = detail.value
  if (!d) return null
  return d.metrics.find((m) => m.key === metricKey.value) || d.metrics[0]
})
const deviceResult = computed(() => (currentEval.value ? evalDeviceResult(currentEval.value, deviceId.value, null) : null))
const segmentResults = computed(() => {
  if (!currentEval.value || !detail.value || !detail.value.replaced) return []
  return currentEval.value.deviceGrades.filter((e) => e.deviceId === deviceId.value && e.segmentKey)
})
const evidence = computed(() => {
  revision.value
  return evidenceRows(shipId.value, deviceId.value)
})
const coverage = computed(
  () =>
    (currentEval.value && currentEval.value.coverage) || {
      devices: 0,
      totalDevices: 14,
      metrics: 0,
      totalMetrics: 28,
      missingDevices: 14,
      missingMetrics: 28
    }
)
const risks = computed(() => (currentEval.value && currentEval.value.risks) || [])
const advices = computed(() => (currentEval.value && currentEval.value.advice) || [])
const missingList = computed(() => (currentEval.value && currentEval.value.missing) || [])
const reportRows = computed(() =>
  currentEval.value
    ? currentEval.value.deviceGrades.map((e) => ({ ...e, groupLabel: groupMeta(e.group).label }))
    : []
)
const reportNote = computed(() => {
  const ev = currentEval.value
  if (!ev) return ''
  if (ev.status === 'superseded') {
    const newer = evals.value.find((e) => e.id === ev.supersededBy)
    return `本版已被 ${newer ? newer.evalNo : '新版报告'} 替代，仅留档查看；已确认报告不覆盖、不删除。`
  }
  if (ev.status === 'confirmed') return `已于 ${ev.confirmedAt} 由 ${ev.confirmUser} 确认，报告单独留存为历史版本。`
  if (ev.status === 'returned') return `复核人 ${ev.returnedBy} 于 ${ev.returnedAt} 退回，依据：${ev.returnReason}`
  return ''
})

// ---------------- 刷新与选择 ----------------

function refreshEvals() {
  // mock 状态非响应式：浅拷贝一层，保证 computed 的引用变化能触发下游刷新
  evals.value = listEvals(shipId.value).map((e) => ({ ...e }))
  revision.value += 1
}

function ensureMetric() {
  const d = detail.value
  if (!d) return
  if (!d.metrics.some((m) => m.key === metricKey.value)) {
    metricKey.value = d.metrics.length ? d.metrics[0].key : ''
  }
}

function ensureDevice() {
  const ids = visibleGroups.value.reduce((acc, g) => acc.concat(g.devices.map((d) => d.id)), [])
  if (!ids.length) return
  if (ids.indexOf(deviceId.value) < 0) deviceId.value = ids[0]
  ensureMetric()
}

function defaultEvalId() {
  // 默认展示所选船舶「最新已确认」的评估；尚无已确认版本时退回最新一条
  const confirmed = evals.value.find((e) => e.status === 'confirmed')
  const pick = confirmed || evals.value[0]
  return pick ? pick.id : ''
}

function refresh() {
  refreshEvals()
  if (!evals.value.some((e) => e.id === evalId.value)) {
    evalId.value = defaultEvalId()
  }
  if (currentEval.value) periodKey.value = currentEval.value.periodKey
  ensureDevice()
}

function onShipChange() {
  evalId.value = ''
  refresh()
  nextTick(renderChart)
}

function onPeriodChange() {
  const hit = evals.value.find((e) => e.periodKey === periodKey.value)
  if (hit) {
    evalId.value = hit.id
    ensureDevice()
    nextTick(renderChart)
  } else {
    ElMessage.info(`该船舶在「${periodMeta(periodKey.value).label}」暂无评估记录，可发起评估`)
    if (currentEval.value) periodKey.value = currentEval.value.periodKey
  }
}

function selectDevice(id) {
  deviceId.value = id
}

// ---------------- 弹窗状态 ----------------

const createVisible = ref(false)
const createForm = ref({ shipId: shipId.value, periodKey: periodKey.value, profession: 'all' })
const createPrecheck = computed(() => missingDevicesOf(createForm.value.shipId))

function openCreate() {
  createForm.value = {
    shipId: shipId.value,
    periodKey: periodKey.value,
    profession: profession.value,
    user
  }
  createVisible.value = true
}

function submitCreate() {
  const created = createEval({
    shipId: createForm.value.shipId,
    periodKey: createForm.value.periodKey,
    profession: createForm.value.profession,
    user
  })
  if (!created) return
  shipId.value = createForm.value.shipId
  profession.value = createForm.value.profession
  evalId.value = created.id
  computingPct.value = 8
  createVisible.value = false
  refresh()
  ElMessage.success('评估任务已提交，正在计算…')
}

const reportVisible = ref(false)
function openReportList() {
  reportVisible.value = true
}
function onReportRow(row) {
  viewEval(row.id)
}
function viewEval(id) {
  const ev = evals.value.find((e) => e.id === id)
  if (!ev) return
  evalId.value = id
  periodKey.value = ev.periodKey
  reportVisible.value = false
  historyVisible.value = false
  ensureDevice()
  nextTick(renderChart)
}
function backToLatest() {
  if (!evals.value.length) return
  evalId.value = evals.value[0].id
  periodKey.value = evals.value[0].periodKey
  ensureDevice()
  nextTick(renderChart)
}

function confirmReport() {
  confirmEval(currentEval.value.id, { name: user.name })
  refresh()
  ElMessage.success('报告已确认，报告列表已单独留存该版本')
}

const returnVisible = ref(false)
const returnReason = ref('')
function openReturn() {
  returnReason.value = ''
  returnVisible.value = true
}
function submitReturn() {
  if (!returnReason.value.trim()) {
    ElMessage.warning('请填写退回依据')
    return
  }
  returnEval(currentEval.value.id, returnReason.value.trim(), { name: user.name })
  returnVisible.value = false
  refresh()
  ElMessage.success('已退回补充，可重新发起计算')
}

function retryCurrent() {
  const created = retryEval(currentEval.value.id, { name: user.name })
  if (!created) return
  evalId.value = created.id
  computingPct.value = 8
  refresh()
  ElMessage.success('已重新发起计算')
}

function recompute() {
  const created = recomputeReturned(currentEval.value.id, { name: user.name })
  if (!created) return
  evalId.value = created.id
  computingPct.value = 8
  refresh()
  ElMessage.success('已按退回意见重新计算')
}

function submitEvidence(row) {
  if (!canReview.value) {
    ElMessage.warning('当前账号无复核权限')
    return
  }
  submitEvidenceReview(currentEval.value.id, row, { name: user.name })
  refresh()
  ElMessage.success('已将指标证据提交复核')
}

const archiveVisible = ref(false)
const archiveData = ref(null)
const archiveTab = ref('working')
function openArchive(id) {
  if (id && id !== deviceId.value) deviceId.value = id
  archiveData.value = deviceDetail(shipId.value, id || deviceId.value)
  archiveVisible.value = true
}

function segmentGrade(segmentKey) {
  if (!currentEval.value) return 'missing'
  const hit = currentEval.value.deviceGrades.find((e) => e.deviceId === deviceId.value && e.segmentKey === segmentKey)
  return hit ? hit.grade : 'missing'
}

const ruleVisible = ref(false)
const rules = ruleCatalog()
const ruleRows = computed(() => {
  const out = []
  rules.forEach((r) => {
    r.metrics.forEach((m) => {
      out.push({ ...m, device: r.name, group: groupMeta(r.group).label })
    })
  })
  return out
})
function openRule() {
  ruleVisible.value = true
}

const sourceVisible = ref(false)
const sourceRow = ref(null)
function openSource(row) {
  sourceRow.value = row
  sourceVisible.value = true
}
function evidenceAction(command, row) {
  if (command === 'source') openSource(row)
  else if (command === 'history') openHistory()
  else if (command === 'review') submitEvidence(row)
}
function sourceTable(row) {
  const map = {
    机务监测系统: 'mro_device_metric',
    航行数据平台: 'nav_sensor_record',
    船体检查台账: 'hull_inspection',
    现场检查: 'inspection_record',
    设备台账: 'mro_device'
  }
  return map[row.source] || 'mro_eval_evidence'
}
function sourceRaw(row) {
  return [
    `record_id: ${row.id.toUpperCase()}`,
    `metric_key: ${row.metricKey}`,
    `metric_value: ${row.value === null ? 'NULL' : row.value}${row.unit}`,
    `condition: ${row.cond}`,
    `collected_at: ${row.collectedAt}`,
    `source: ${row.source} / ${sourceTable(row)}`,
    `rule: ${row.ruleNo} ${row.ruleVersion} (${row.thresholdText})`,
    `judgement: ${row.judgement.label}`,
    `remark: ${row.remark}`
  ].join('\n')
}

const historyVisible = ref(false)
const historyRows = computed(() =>
  evals.value
    .map((e) => {
      const hit = e.deviceGrades.find((g) => g.deviceId === deviceId.value && g.segmentKey !== 'old')
      if (!hit) return null
      return {
        id: e.id,
        evalNo: e.evalNo,
        periodLabel: e.periodLabel,
        versionNo: e.versionNo,
        at: e.at,
        status: e.status,
        grade: hit.grade,
        score: hit.score
      }
    })
    .filter(Boolean)
)
function openHistory() {
  historyVisible.value = true
}
function onHistoryRow(row) {
  viewEval(row.id)
}

const missingVisible = ref(false)
const missingDetail = ref(null)
function openMissing(m) {
  if (!m) return
  missingDetail.value = { group: detail.value.group, ...m }
  missingVisible.value = true
}

// ---------------- 图表 ----------------

const trendEl = ref(null)
let chart = null
let timer = null

function dayValue(s) {
  return new Date(String(s).slice(0, 10) + 'T00:00:00').getTime()
}
function nearestIndex(dates, date) {
  const target = dayValue(date)
  let best = -1
  let diff = Infinity
  dates.forEach((d, i) => {
    const delta = Math.abs(dayValue(d) - target)
    if (delta < diff) {
      diff = delta
      best = i
    }
  })
  return best
}

function renderChart() {
  if (!trendEl.value || !selectedMetric.value || !currentEval.value) return
  // 容器可能被「计算中」面板替换后重建，旧实例绑在已移除的 DOM 上会画不出来
  if (chart && chart.getDom() !== trendEl.value) {
    chart.dispose()
    chart = null
  }
  if (!trendEl.value.clientWidth) {
    window.setTimeout(renderChart, 120)
    return
  }
  const ev = currentEval.value
  const m = selectedMetric.value
  const points = m.series.filter((p) => p.t >= ev.start && p.t <= ev.end)
  const dates = points.map((p) => p.t)
  const values = points.map((p) => p.v)
  if (!chart) chart = echarts.init(trendEl.value)

  const markLines = [
    {
      yAxis: m.threshold.value,
      lineStyle: { color: '#f56c6c', type: 'dashed', width: 1.2 },
      label: {
        formatter: `阈值 ${m.thresholdText}`,
        position: 'insideEndTop',
        color: '#f56c6c',
        fontSize: 11
      }
    }
  ]
  if (detail.value && detail.value.replaced && detail.value.replacementAt) {
    markLines.push({
      xAxis: detail.value.replacementAt,
      lineStyle: { color: '#8a99ad', type: 'dotted', width: 1.2 },
      label: { formatter: '设备更换', position: 'insideEndTop', color: '#8a99ad', fontSize: 11 }
    })
  }

  const EVT_ORDER = { 故障: 0, 检修: 1, 保养: 2, 检查: 3 }
  const EVT_COLOR = { 故障: '#f56c6c', 检修: '#01b27b', 保养: '#8a99ad', 检查: '#e6a23c' }
  const evtByDate = new Map()
  const markEvents = (list, label) => {
    ;(list || []).forEach((r) => {
      const date = String(r.at).slice(0, 10)
      if (date < ev.start || date > ev.end) return
      const idx = nearestIndex(dates, date)
      if (idx < 0) return
      const key = dates[idx]
      const cur = evtByDate.get(key)
      if (!cur) evtByDate.set(key, [label])
      else if (cur.indexOf(label) < 0) cur.push(label)
    })
  }
  const rec = (detail.value && detail.value.records) || { faults: [], repairs: [], inspections: [] }
  markEvents(rec.faults, '故障')
  const repairList = rec.repairs || []
  markEvents(repairList.filter((r) => !/保养/.test(r.title || '')), '检修')
  markEvents(repairList.filter((r) => /保养/.test(r.title || '')), '保养')
  markEvents(rec.inspections, '检查')
  // 同一横轴点只画一个标记，标签合并（如「故障·检修」），避免同日事件互相遮挡
  const marks = Array.from(evtByDate.entries()).map(([date, labels]) => {
    labels.sort((a, b) => EVT_ORDER[a] - EVT_ORDER[b])
    const text = labels.join('·')
    const color = EVT_COLOR[labels[0]]
    return {
      name: text,
      coord: [date, values[dates.indexOf(date)]],
      value: text,
      itemStyle: { color },
      label: { formatter: text, position: 'top', color, fontSize: 10 }
    }
  })

  // 纵轴把阈值纳入，避免指标正常时阈值线跑到坐标区外看不见
  const nums = values.length ? values : [m.threshold.value]
  const lo = Math.min(...nums, m.threshold.value)
  const hi = Math.max(...nums, m.threshold.value)
  // nice 刻度：步长取 1/2/2.5/5×10^n，避免「0.19~0.25」被拉成 0~1、曲线贴底
  const span = hi - lo || Math.abs(hi) * 0.1 || 1
  const rawStep = span / 4
  const mag = Math.pow(10, Math.floor(Math.log10(rawStep)))
  const norm = rawStep / mag
  const stepMult = norm <= 1 ? 1 : norm <= 2 ? 2 : norm <= 2.5 ? 2.5 : norm <= 5 ? 5 : 10
  const step = stepMult * mag
  const axisMin = Math.floor((lo - step * 0.4) / step) * step
  let axisMax = Math.ceil((hi + step * 0.4) / step) * step
  if (axisMax - axisMin < step * 2) axisMax = axisMin + step * 2

  chart.setOption(
    {
      grid: { left: 48, right: 26, top: 34, bottom: 30 },
      tooltip: {
        trigger: 'axis',
        formatter: (p) => (p && p.length ? `${p[0].axisValue}<br/>实测值 ${p[0].data} ${m.unit}` : '')
      },
      xAxis: {
        type: 'category',
        data: dates,
        boundaryGap: false,
        axisTick: { show: false },
        axisLine: { lineStyle: { color: '#dfe6f0' } },
        axisLabel: { color: '#8a99ad', fontSize: 11, formatter: (v) => String(v).slice(5) }
      },
      yAxis: {
        type: 'value',
        name: m.unit,
        min: axisMin,
        max: axisMax,
        interval: step,
        nameTextStyle: { color: '#8a99ad', fontSize: 11 },
        axisLabel: {
          color: '#8a99ad',
          fontSize: 11,
          formatter: (v) => String(Math.round(v * 1e6) / 1e6)
        },
        splitLine: { lineStyle: { color: '#eef2f8' } }
      },
      series: [
        {
          name: '实测值',
          type: 'line',
          data: values,
          smooth: 0.2,
          symbol: 'none',
          lineStyle: { width: 2, color: '#006fff' },
          areaStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: 'rgba(0,111,255,.18)' },
              { offset: 1, color: 'rgba(0,111,255,.01)' }
            ])
          },
          markLine: { symbol: 'none', silent: true, data: markLines },
          markPoint: {
            symbol: 'circle',
            symbolSize: 7,
            data: marks,
            label: { show: true, fontSize: 10 }
          }
        }
      ]
    },
    true
  )
}

function onResize() {
  if (chart) chart.resize()
}

function onTick() {
  const ev = currentEval.value
  if (!ev || ev.status !== 'computing') return
  computingPct.value = Math.min(94, computingPct.value + 13)
  const before = ev.status
  tickComputing()
  const updated = getEval(ev.id)
  if (updated && updated.status !== before) {
    refresh()
    computingPct.value = 100
    if (updated.status === 'failed') ElMessage.error(`评估计算失败：${updated.failReason || '数据未接入'}`)
    else if (updated.status === 'insufficient') ElMessage.warning('计算完成：关键证据不足，未形成综合结论')
    else ElMessage.success(`计算完成：${statusMeta(updated.status).label}`)
    nextTick(renderChart)
  }
}

// ---------------- 联动 ----------------

function gradeChipStyle(grade) {
  const m = gradeMeta(grade)
  return { color: m.color, background: `${m.color}14`, borderColor: `${m.color}66` }
}
function groupSummary(g) {
  if (!g.total) return '—'
  if (g.missingCount === g.total) return '证据不足'
  const parts = g.counts.filter((c) => c.n).map((c) => `${c.label} ${c.n}`)
  if (g.missingCount) parts.push(`证据不足 ${g.missingCount}`)
  return parts.join(' · ')
}
function evidenceRowClass({ row }) {
  return row.segmentKey === 'old' ? 'row-old' : ''
}

watch(deviceId, () => {
  ensureMetric()
  nextTick(renderChart)
})
watch(metricKey, () => nextTick(renderChart))
watch(profession, () => {
  ensureDevice()
  nextTick(renderChart)
})
watch(
  () => (currentEval.value ? `${currentEval.value.id}:${currentEval.value.status}` : ''),
  () => nextTick(renderChart)
)

onMounted(() => {
  refresh()
  window.addEventListener('resize', onResize)
  timer = window.setInterval(onTick, 400)
  nextTick(renderChart)
})

onBeforeUnmount(() => {
  window.clearInterval(timer)
  window.removeEventListener('resize', onResize)
  if (chart) {
    chart.dispose()
    chart = null
  }
})
</script>

<style scoped>
.tse-page {
  padding-bottom: 28px;
}
.crumb {
  margin-bottom: 10px;
}
.page-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 12px;
}
.page-head h3 {
  margin: 0;
  font-size: 18px;
  color: #12335f;
  font-weight: 700;
}
.page-head .sub {
  margin: 6px 0 0;
  font-size: 12px;
  color: #8a99ad;
  line-height: 1.6;
}
.head-actions {
  display: flex;
  gap: 8px;
  flex-shrink: 0;
}
.filter-panel {
  padding: 12px 16px 10px;
}
.filter-form {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
}
.filter-form :deep(.el-form-item) {
  margin-bottom: 6px;
  margin-right: 18px;
}
.meta-line {
  display: flex;
  flex-wrap: wrap;
  gap: 6px 18px;
  align-items: center;
  margin-left: auto;
  font-size: 12px;
  color: #51637a;
}
.meta-item {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  white-space: nowrap;
}
.meta-label {
  color: #8a99ad;
}
.history-banner,
.state-banner {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  margin-top: 12px;
  padding: 10px 14px;
  line-height: 1.6;
}
.history-banner {
  background: #f3f7ff;
  border: 1px solid #d7e6ff;
  color: #255aa8;
}
.state-banner.warn {
  background: #fff8ec;
  border: 1px solid #f7e3bb;
  color: #8a5b12;
}
.state-banner.danger {
  background: #fff3f3;
  border: 1px solid #ffd6d6;
  color: #a33a3a;
}
.computing-panel {
  display: flex;
  gap: 18px;
  align-items: flex-start;
  margin-top: 12px;
}
.cp-icon {
  width: 52px;
  height: 52px;
  border-radius: 50%;
  background: #eef5ff;
  color: #006fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 26px;
  flex-shrink: 0;
}
.cp-body {
  flex: 1;
}
.cp-body h4 {
  margin: 0 0 4px;
  font-size: 15px;
  color: #12335f;
}
.cp-body p {
  margin: 0 0 10px;
}
.cp-steps {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 22px;
  margin-top: 12px;
  font-size: 12px;
  color: #9aa8bb;
}
.cp-steps .done {
  color: #255aa8;
}
.failed-panel {
  display: flex;
  gap: 16px;
  margin-top: 12px;
}
.fp-icon {
  font-size: 34px;
  color: #f56c6c;
  margin-top: 2px;
}
.fp-body h4 {
  margin: 0 0 6px;
  font-size: 15px;
  color: #a33a3a;
}
.fp-reason {
  margin: 0 0 6px;
  color: #51637a;
  font-size: 13px;
  line-height: 1.7;
}
.fp-actions {
  margin-top: 10px;
  display: flex;
  gap: 8px;
}
.workbench {
  display: grid;
  grid-template-columns: 240px minmax(0, 1fr) 310px;
  gap: 12px;
  align-items: start;
  margin-top: 12px;
}
.panel-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  font-size: 13px;
  font-weight: 600;
  color: #12335f;
  margin-bottom: 10px;
}
.panel-head .muted {
  font-weight: 400;
}
.tree-panel {
  padding-bottom: 8px;
}
.tree-scroll {
  max-height: 640px;
  overflow: auto;
  padding-right: 2px;
}
.tree-group {
  margin-bottom: 8px;
}
.tree-group-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 6px 8px;
  background: #f5f8fd;
  border-radius: 4px;
  margin-bottom: 2px;
}
.tg-name {
  font-size: 12px;
  font-weight: 600;
  color: #3a5270;
}
.tree-node {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 7px 8px;
  border-radius: 4px;
  cursor: pointer;
  font-size: 12px;
  color: #3a5270;
  transition: background 0.15s;
}
.tree-node:hover {
  background: #f2f7ff;
}
.tree-node.active {
  background: #e8f2ff;
  color: #1450b8;
  font-weight: 600;
}
.tn-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  flex-shrink: 0;
}
.tn-name {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.tn-grade {
  font-size: 11px;
  font-weight: 600;
  flex-shrink: 0;
}
.tn-grade-none {
  color: #aab6c8;
  font-weight: 400;
}
.tn-replaced {
  font-size: 10px;
  color: #8a6d2f;
  background: #fff7e6;
  border-radius: 3px;
  padding: 0 4px;
  flex-shrink: 0;
}
.tn-score {
  font-size: 11px;
  color: #8a99ad;
  font-variant-numeric: tabular-nums;
}
.tn-archive {
  font-size: 13px;
  color: #9aa8bb;
  opacity: 0;
  transition: opacity 0.15s;
}
.tree-node:hover .tn-archive {
  opacity: 1;
}
.tree-node.active .tn-archive {
  color: #4b89ff;
}
.grade-chip {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 20px;
  padding: 0 7px;
  border-radius: 10px;
  border: 1px solid;
  font-size: 11px;
  line-height: 1;
  font-weight: 600;
  white-space: nowrap;
}
.grade-chip.sm {
  height: 18px;
  padding: 0 6px;
  font-size: 10px;
}
.center-col {
  min-width: 0;
}
.right-col {
  min-width: 0;
}
.overview-body {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 2px 0 12px;
}
.ov-grade {
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.ov-grade-label {
  font-size: 30px;
  font-weight: 700;
  line-height: 1.1;
}
.ov-score {
  font-size: 12px;
  color: #51637a;
}
.ov-coverage {
  text-align: right;
  font-size: 12px;
  color: #51637a;
  line-height: 1.9;
}
.group-dist {
  border-top: 1px dashed #e6edf7;
  padding-top: 10px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.gd-row {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 12px;
}
.gd-name {
  width: 62px;
  color: #51637a;
  flex-shrink: 0;
}
.gd-bar {
  flex: 1;
  height: 9px;
  border-radius: 5px;
  background: #f0f4fa;
  display: flex;
  overflow: hidden;
}
.gd-bar i {
  display: block;
  height: 100%;
}
.gd-bar .gd-none {
  background: repeating-linear-gradient(45deg, #dde3ec, #dde3ec 4px, #f2f5fa 4px, #f2f5fa 8px);
}
.gd-bar .gd-empty {
  width: 100%;
  background: repeating-linear-gradient(45deg, #e6ebf3, #e6ebf3 4px, #f7f9fc 4px, #f7f9fc 8px);
}
.gd-text {
  width: 158px;
  color: #8a99ad;
  text-align: right;
  flex-shrink: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.legend {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 14px;
  margin-top: 10px;
  padding-top: 8px;
  border-top: 1px dashed #eef2f8;
  font-size: 11px;
  color: #8a99ad;
}
.legend-item {
  display: inline-flex;
  align-items: center;
  gap: 5px;
}
.legend-item i {
  width: 8px;
  height: 8px;
  border-radius: 2px;
  display: inline-block;
}
.legend-item i.none {
  background: repeating-linear-gradient(45deg, #dde3ec, #dde3ec 2px, #f5f7fa 2px, #f5f7fa 4px);
}
.th-left {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}
.th-title {
  font-size: 14px;
  color: #12335f;
}
.th-code {
  font-size: 11px;
  color: #9aa8bb;
}
.th-actions {
  display: flex;
  gap: 2px;
  flex-shrink: 0;
}
.th-actions :deep(.el-button) {
  font-size: 12px;
}
.metric-tabs {
  display: flex;
  align-items: center;
  gap: 4px;
  flex-wrap: wrap;
  margin-bottom: 6px;
}
.metric-tab {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 4px 10px;
  border-radius: 4px;
  font-size: 12px;
  color: #51637a;
  cursor: pointer;
  background: #f5f8fd;
}
.metric-tab.active {
  background: #e8f2ff;
  color: #1450b8;
  font-weight: 600;
}
.mt-state {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  display: inline-block;
}
.mt-state.normal {
  background: #01b27b;
}
.mt-state.over {
  background: #f56c6c;
}
.mt-state.missing {
  background: #b8c4d6;
}
.trend-range {
  margin-left: auto;
  font-size: 11px;
  color: #9aa8bb;
}
.missing-hint {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 7px 10px;
  margin-bottom: 8px;
  background: #f8fafd;
  border: 1px dashed #dbe4f0;
  border-radius: 4px;
  font-size: 12px;
  color: #6b7c93;
}
.segment-cards {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  margin-bottom: 8px;
}
.seg-card {
  flex: 1;
  min-width: 210px;
  border: 1px solid #e6edf7;
  border-radius: 5px;
  padding: 8px 10px;
  background: #fbfcff;
}
.seg-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 4px;
}
.seg-name {
  font-size: 12px;
  font-weight: 600;
  color: #3a5270;
}
.seg-meta {
  font-size: 11px;
  color: #8a99ad;
}
.seg-note {
  font-size: 11px;
  color: #a9b4c4;
  margin-top: 3px;
}
.seg-tip {
  font-size: 11px;
  color: #9aa8bb;
  align-self: center;
}
.chart {
  width: 100%;
  height: 252px;
}
.chart-empty {
  height: 252px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  color: #9aa8bb;
  background: #fafcff;
  border: 1px dashed #e2e9f3;
  border-radius: 5px;
  font-size: 12px;
}
.chart-empty p {
  margin: 0;
  max-width: 460px;
  text-align: center;
  line-height: 1.7;
}
.chart-legend {
  display: flex;
  flex-wrap: wrap;
  gap: 6px 16px;
  margin-top: 4px;
  font-size: 11px;
  color: #8a99ad;
  align-items: center;
}
.chart-legend span {
  display: inline-flex;
  align-items: center;
  gap: 5px;
}
.chart-legend i {
  display: inline-block;
  width: 14px;
  height: 0;
  border-top: 2px solid;
}
.line-main {
  border-color: #006fff;
}
.line-threshold {
  border-color: #f56c6c;
  border-top-style: dashed !important;
}
.dot-fault,
.dot-repair,
.dot-maint,
.dot-check {
  width: 6px !important;
  height: 6px !important;
  border: 0 !important;
  border-radius: 50%;
}
.dot-fault {
  background: #f56c6c;
}
.dot-repair {
  background: #01b27b;
}
.dot-maint {
  background: #8a99ad;
}
.dot-check {
  background: #e6a23c;
}
.rule-text {
  margin-left: auto;
  color: #a9b4c4;
}
.evidence-table {
  width: 100%;
}
.evidence-table :deep(.cell) {
  padding: 4px 6px;
  font-size: 11px;
}
.evidence-table :deep(.row-old) {
  color: #9aa8bb;
}
.cell-rule {
  font-size: 11px;
}
.cell-rule-no {
  font-size: 10px;
  color: #9aa8bb;
}
.judge {
  font-size: 11px;
  font-weight: 600;
  padding: 1px 6px;
  border-radius: 3px;
}
.judge.normal {
  color: #018a5f;
  background: #e8faf3;
}
.judge.over {
  color: #c23b3b;
  background: #fff0f0;
}
.judge.missing {
  color: #7c8ca3;
  background: #f1f4f9;
}
.risk-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  max-height: 360px;
  overflow: auto;
}
.risk-item {
  border: 1px solid #eef2f8;
  border-left: 3px solid #f0a04a;
  border-radius: 4px;
  padding: 7px 9px;
  cursor: pointer;
  transition: background 0.15s;
}
.risk-item:hover {
  background: #f8fbff;
}
.risk-top {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 3px;
}
.risk-name {
  font-size: 12px;
  color: #3a5270;
  font-weight: 600;
}
.risk-go {
  margin-left: auto;
  color: #b8c4d6;
  font-size: 12px;
}
.risk-title {
  font-size: 12px;
  color: #51637a;
  margin-bottom: 2px;
}
.risk-evidence {
  font-size: 11px;
  color: #8a99ad;
  line-height: 1.6;
}
.advice-list {
  margin: 0;
  padding-left: 16px;
  font-size: 12px;
  color: #51637a;
  line-height: 1.8;
}
.advice-list li {
  margin-bottom: 5px;
}
.advice-list.compact {
  padding-left: 16px;
}
.missing-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.missing-item {
  border: 1px dashed #e2e9f3;
  border-radius: 4px;
  padding: 7px 9px;
  cursor: pointer;
  background: #fbfcff;
}
.missing-item:hover {
  background: #f5f9ff;
}
.mi-top {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: #3a5270;
  font-weight: 600;
}
.mi-group {
  font-size: 10px;
  font-weight: 400;
  color: #9aa8bb;
  background: #f1f4f9;
  border-radius: 3px;
  padding: 0 5px;
}
.mi-top .el-icon {
  margin-left: auto;
  color: #b8c4d6;
}
.mi-fields {
  font-size: 11px;
  color: #8a99ad;
  margin: 3px 0;
  line-height: 1.5;
}
.mi-period {
  font-size: 11px;
  color: #a9b4c4;
}
.empty-line {
  font-size: 12px;
  color: #a9b4c4;
  padding: 4px 0;
}
.rule-link-panel {
  font-size: 12px;
  color: #51637a;
  line-height: 1.7;
}
.rl-title {
  font-size: 13px;
  font-weight: 600;
  color: #12335f;
  margin-bottom: 4px;
}
.rl-text {
  color: #8a99ad;
  margin-bottom: 6px;
}
.report-panel {
  margin-top: 12px;
}
.report-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  margin-bottom: 8px;
}
.rp-title-wrap {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}
.rp-title {
  font-size: 14px;
  font-weight: 700;
  color: #12335f;
}
.rp-no {
  font-size: 11px;
  color: #9aa8bb;
}
.rp-actions {
  display: flex;
  gap: 8px;
}
.rp-note {
  font-size: 12px;
  color: #6b7c93;
  background: #f7faff;
  border: 1px solid #e4edfa;
  border-radius: 4px;
  padding: 7px 10px;
  margin-bottom: 10px;
  line-height: 1.6;
}
.report-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}
.rp-sec {
  border: 1px solid #eef2f8;
  border-radius: 5px;
  padding: 10px 12px;
  background: #fcfdff;
}
.rp-sec.span2 {
  grid-column: 1 / -1;
}
.rp-sec h4 {
  margin: 0 0 8px;
  font-size: 13px;
  color: #12335f;
  font-weight: 600;
}
.kv {
  display: flex;
  gap: 10px;
  font-size: 12px;
  color: #51637a;
  line-height: 1.9;
}
.kv span {
  width: 74px;
  color: #8a99ad;
  flex-shrink: 0;
}
.kv b {
  font-weight: 500;
  color: #3a5270;
  word-break: break-all;
}
.aging-row {
  display: flex;
  gap: 8px;
  font-size: 12px;
  color: #51637a;
  line-height: 1.9;
  flex-wrap: wrap;
}
.aging-item {
  color: #12335f;
  font-weight: 600;
  width: 74px;
  flex-shrink: 0;
}
.aging-basis {
  color: #a9b4c4;
  font-size: 11px;
}
.missing-inline {
  display: flex;
  gap: 8px;
  font-size: 12px;
  line-height: 1.9;
  flex-wrap: wrap;
}
.missing-inline .mi-name {
  color: #3a5270;
  font-weight: 600;
}
.timeline {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.tl-item {
  display: flex;
  align-items: baseline;
  gap: 8px;
  font-size: 12px;
  color: #51637a;
  position: relative;
  padding-left: 14px;
}
.tl-dot {
  position: absolute;
  left: 2px;
  top: 7px;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #4b89ff;
}
.tl-at {
  color: #8a99ad;
  font-size: 11px;
  flex-shrink: 0;
  font-variant-numeric: tabular-nums;
}
.dialog-sub {
  font-size: 12px;
  color: #8a99ad;
  margin-bottom: 10px;
  line-height: 1.6;
}
.precheck {
  width: 100%;
  font-size: 12px;
  line-height: 1.7;
}
.precheck-ok {
  display: flex;
  align-items: center;
  gap: 6px;
  color: #018a5f;
  background: #f2fbf7;
  border: 1px solid #d6f2e6;
  border-radius: 4px;
  padding: 8px 10px;
}
.precheck-warn {
  display: flex;
  align-items: flex-start;
  gap: 6px;
  color: #8a5b12;
  background: #fff9ed;
  border: 1px solid #f6e5c2;
  border-radius: 4px;
  padding: 8px 10px;
  margin-bottom: 6px;
}
.precheck-item {
  display: flex;
  gap: 8px;
  padding: 5px 8px;
  border-bottom: 1px dashed #eef2f8;
}
.precheck-item b {
  width: 130px;
  flex-shrink: 0;
  color: #3a5270;
}
.precheck-item span {
  color: #8a99ad;
}
.precheck-note {
  color: #a9b4c4;
  margin-top: 6px;
}
.archive-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  margin-bottom: 10px;
}
.archive-name {
  font-size: 16px;
  font-weight: 700;
  color: #12335f;
}
.archive-desc {
  margin-bottom: 12px;
}
.archive-segments {
  border: 1px solid #eef2f8;
  border-radius: 5px;
  padding: 8px 10px;
  margin-bottom: 10px;
  background: #fcfdff;
}
.as-title {
  font-size: 12px;
  font-weight: 600;
  color: #12335f;
  margin-bottom: 6px;
}
.as-row {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  padding: 3px 0;
}
.as-name {
  color: #3a5270;
  font-weight: 600;
}
.archive-tabs :deep(.el-tabs__header) {
  margin-bottom: 8px;
}
.rec-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.rec-item {
  display: flex;
  gap: 10px;
  font-size: 12px;
  color: #51637a;
  line-height: 1.7;
  border-bottom: 1px dashed #eef2f8;
  padding-bottom: 7px;
}
.rec-at {
  width: 118px;
  flex-shrink: 0;
  color: #8a99ad;
  font-size: 11px;
  font-variant-numeric: tabular-nums;
}
.rec-level {
  font-style: normal;
  font-size: 10px;
  color: #a06a1a;
  background: #fff6e6;
  border-radius: 3px;
  padding: 0 4px;
  margin-left: 4px;
}
.raw-title {
  margin: 12px 0 6px;
  font-size: 12px;
  font-weight: 600;
  color: #12335f;
}
.raw {
  margin: 0;
  background: #f7f9fc;
  border: 1px solid #eef2f8;
  border-radius: 4px;
  padding: 10px 12px;
  font-size: 11px;
  line-height: 1.8;
  color: #4a5b70;
  white-space: pre-wrap;
  font-family: 'Consolas', 'Courier New', monospace;
}
.source-line {
  line-height: 1.8;
}
.missing-note {
  margin: 10px 0 0;
  font-size: 12px;
  color: #8a99ad;
  line-height: 1.7;
}
@media (max-width: 1360px) {
  .workbench {
    grid-template-columns: 220px minmax(0, 1fr) 286px;
  }
  .gd-text {
    width: 120px;
  }
}
</style>
