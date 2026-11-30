<template>
  <div class="page-wrap mpo-page">
    <el-breadcrumb separator="›" class="crumb">
      <el-breadcrumb-item>航道养护尺度动态管理</el-breadcrumb-item>
      <el-breadcrumb-item>船舶智能机务管理</el-breadcrumb-item>
      <el-breadcrumb-item>维保计划优化</el-breadcrumb-item>
    </el-breadcrumb>

    <div class="page-head">
      <div>
        <h3>船舶维保计划优化</h3>
        <p class="sub">按小时 / 日历双周期推导到期约束，给出周期建议与可选时间窗，冲突与刚性期限在下达前校验。</p>
      </div>
      <div class="head-actions">
        <el-button @click="openSuggestion()">
          <el-icon><MagicStick /></el-icon>生成优化建议
        </el-button>
        <el-button type="primary" @click="openSuggestion('new')">
          <el-icon><Plus /></el-icon>新增计划
        </el-button>
      </div>
    </div>

    <div class="panel filter-panel">
      <el-form inline class="filter-form" @submit.prevent>
        <el-form-item label="船舶">
          <el-select v-model="filters.shipId" clearable placeholder="全部船舶" style="width: 168px" @change="onShipFilter">
            <el-option v-for="s in ships" :key="s.id" :label="s.name" :value="s.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="设备">
          <el-select v-model="filters.deviceId" clearable placeholder="全部设备" style="width: 150px">
            <el-option v-for="d in devices" :key="d.id" :label="d.name" :value="d.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="维保类型">
          <el-select v-model="filters.maintType" clearable placeholder="全部" style="width: 122px">
            <el-option v-for="t in MAINT_TYPES" :key="t.key" :label="t.label" :value="t.key" />
          </el-select>
        </el-form-item>
        <el-form-item label="到期区间">
          <el-select v-model="filters.dueWindow" style="width: 134px">
            <el-option v-for="w in DUE_WINDOWS" :key="w.key" :label="w.label" :value="w.key" />
          </el-select>
        </el-form-item>
        <el-form-item label="责任人">
          <el-select v-model="filters.owner" clearable placeholder="全部" style="width: 112px">
            <el-option v-for="o in OWNERS" :key="o" :label="o" :value="o" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="filters.status" clearable placeholder="全部" style="width: 122px">
            <el-option v-for="(v, k) in STATUS" :key="k" :label="v.label" :value="k" />
          </el-select>
        </el-form-item>
        <div class="meta-line">
          <span class="meta-item"><span class="meta-label">数据截止</span>{{ TODAY_LABEL }}</span>
          <span class="meta-item"><span class="meta-label">规则版本</span>{{ RULE_VERSION }}</span>
          <span class="meta-item">
            <span class="meta-label">口径</span>选定时期内、按当前权限（{{ canApprove ? '机务主管' : '只读' }}）
          </span>
        </div>
      </el-form>
    </div>

    <div class="kpi-row">
      <button class="kpi-card" :class="{ active: filters.dueWindow === '7d' }" @click="quickFilter('near')">
        <span class="kpi-label">临近到期</span>
        <span class="kpi-num c-near">{{ kpi.near }}</span>
        <span class="kpi-sub">7 天内到期且未完成</span>
      </button>
      <button class="kpi-card" :class="{ active: filters.dueWindow === 'overdue' }" @click="quickFilter('overdue')">
        <span class="kpi-label">已逾期</span>
        <span class="kpi-num c-over">{{ kpi.overdue }}</span>
        <span class="kpi-sub">超过最晚完成时间</span>
      </button>
      <button class="kpi-card" :class="{ active: conflictOnly }" @click="quickFilter('conflict')">
        <span class="kpi-label">存在冲突</span>
        <span class="kpi-num c-conf">{{ kpi.conflict }}</span>
        <span class="kpi-sub">作业或备件冲突未消除</span>
      </button>
      <button class="kpi-card" :class="{ active: filters.status === 'done' }" @click="quickFilter('done')">
        <span class="kpi-label">已完成</span>
        <span class="kpi-num c-done">{{ kpi.done }}</span>
        <span class="kpi-sub">验收通过并回写基准</span>
      </button>
    </div>

    <div class="panel main-panel">
      <el-tabs v-model="tab" class="plan-tabs">
        <el-tab-pane label="计划列表" name="list">
          <el-table :data="rows" size="small" class="plan-table" :row-class-name="rowClass" @row-dblclick="openDetail">
            <el-table-column label="船舶" min-width="150">
              <template #default="{ row }">{{ shipMeta(row.shipId).name }}</template>
            </el-table-column>
            <el-table-column label="设备" width="118">
              <template #default="{ row }">{{ deviceOf(row.shipId, row.deviceId).name }}</template>
            </el-table-column>
            <el-table-column label="项目" min-width="168">
              <template #default="{ row }">
                <span class="item-name">{{ itemMeta(row.itemId).name }}</span>
                <el-tag size="small" effect="plain" class="type-tag">{{ maintTypeMeta(row.maintType).label }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column label="原周期" width="104">
              <template #default="{ row }">{{ row.cycleOrigin.label }}</template>
            </el-table-column>
            <el-table-column label="建议周期" width="112">
              <template #default="{ row }">
                <span :class="{ 'cycle-change': row.cycleSuggested.label !== row.cycleOrigin.label }">{{ row.cycleSuggested.label }}</span>
              </template>
            </el-table-column>
            <el-table-column label="最晚完成时间" width="150">
              <template #default="{ row }">
                <span :class="{ 'due-over': isOverdue(row) }">{{ row.dueAt }}</span>
              </template>
            </el-table-column>
            <el-table-column label="计划时间" width="184">
              <template #default="{ row }"><span class="nowrap">{{ row.plannedAt }}<span class="muted"> ~ {{ (row.windowTo || '').slice(11) }}</span></span></template>
            </el-table-column>
            <el-table-column label="责任人" width="86" prop="owner" />
            <el-table-column label="状态" width="112">
              <template #default="{ row }">
                <el-tag :type="statusMeta(row.status).type" effect="light" size="small">{{ statusMeta(row.status).label }}</el-tag>
                <el-tag v-if="(row.conflicts || []).length" type="danger" effect="plain" size="small" class="conflict-flag">冲突 {{ row.conflicts.length }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="86" fixed="right">
              <template #default="{ row }">
                <el-button link type="primary" size="small" @click="openDetail(row)">详情</el-button>
              </template>
            </el-table-column>
            <template #empty>
              <div class="empty-line">当前筛选条件下没有计划，调整筛选或生成优化建议。</div>
            </template>
          </el-table>
        </el-tab-pane>

        <el-tab-pane label="日历" name="calendar">
          <div class="cal-head">
            <div class="cal-title">
              <el-button link @click="shiftMonth(-1)"><el-icon><ArrowLeft /></el-icon></el-button>
              <span class="mon">{{ monthKey }}</span>
              <el-button link @click="shiftMonth(1)"><el-icon><ArrowRight /></el-icon></el-button>
            </div>
            <div class="cal-legend">
              <span><i class="lg lg-occupy"></i>养护作业占用</span>
              <span><i class="lg lg-plan"></i>计划维保</span>
              <span><i class="lg lg-due"></i>最晚完成时点</span>
              <span><i class="lg lg-over"></i>已逾期时点</span>
            </div>
          </div>
          <div class="cal-grid">
            <div class="cal-dow" v-for="w in WEEKDAYS" :key="w">{{ w }}</div>
            <div v-for="d in calendar.days" :key="d" class="cal-cell" :class="{ out: d.slice(0, 7) !== monthKey, today: d === TODAY }">
              <div class="cal-day">
                {{ Number(d.slice(8, 10)) }}
                <span v-if="d === TODAY" class="today-tag">今天</span>
              </div>
              <div class="cal-events">
                <div v-for="(e, i) in (calendar.byDate[d] || []).slice(0, 3)" :key="i" class="cal-ev" :class="'ev-' + e.type + (e.overdue ? ' ev-overdue' : '')" :title="e.label" @click="e.planId && openDetailById(e.planId)">
                  <i class="dot"></i>{{ e.label }}
                </div>
                <div v-if="(calendar.byDate[d] || []).length > 3" class="cal-more">+{{ calendar.byDate[d].length - 3 }}</div>
              </div>
            </div>
          </div>
        </el-tab-pane>
      </el-tabs>
    </div>

    <!-- 生成优化建议抽屉 -->
    <el-drawer v-model="sugDrawer" :title="sugMode === 'new' ? '新增计划 · 优化建议' : '生成优化建议'" size="620px" class="sug-drawer">
      <div class="sug-body" v-if="sug">
        <div class="sug-pick">
          <el-select v-model="sugForm.shipId" style="width: 160px">
            <el-option v-for="s in ships" :key="s.id" :label="s.name" :value="s.id" />
          </el-select>
          <el-select v-model="sugForm.deviceId" style="width: 148px">
            <el-option v-for="d in sugDevices" :key="d.id" :label="d.name" :value="d.id" />
          </el-select>
          <el-select v-model="sugForm.itemId" style="width: 176px">
            <el-option v-for="i in sugItems" :key="i.id" :label="i.name" :value="i.id" />
          </el-select>
        </div>

        <section class="sug-sec">
          <h4><i class="bar"></i>周期建议</h4>
          <div class="cycle-cols">
            <div class="cycle-box">
              <div class="cb-title">厂家 / 现行周期</div>
              <div class="cb-value">{{ sug.cycleOrigin.label }}</div>
              <div class="cb-note">{{ sug.baseline.vendorDoc }}</div>
            </div>
            <div class="cycle-box sug">
              <div class="cb-title">建议周期</div>
              <div class="cb-value">{{ sug.cycleSuggested.label }}</div>
              <div class="cb-note">{{ sug.cycleSuggested.why }}</div>
            </div>
          </div>
          <div class="latest-line">
            <span>最新计时 <b>{{ sug.latest.hours }}</b> h</span>
            <span>读数时点 {{ sug.latest.at }}</span>
            <span v-if="sug.latest.remaining !== null">剩余阈值 <b class="c-near">{{ sug.latest.remaining }}</b> h</span>
            <span class="muted">{{ sug.latest.source }}</span>
          </div>
        </section>

        <section class="sug-sec">
          <h4><i class="bar"></i>时间安排</h4>
          <div class="win-list">
            <div v-for="w in sugWindows" :key="w.from" class="win-row">
              <el-tag size="small" :type="w.label === '首选' ? 'primary' : 'info'" effect="light">{{ w.label }}</el-tag>
              <span class="win-time">{{ w.from }} ~ {{ w.to }}</span>
              <span class="muted">可用</span>
            </div>
            <div v-if="!sugWindows.length" class="empty-line">所选排期区间内没有可用窗口，请放宽区间。</div>
          </div>
          <div class="conflict-box" v-if="sug.conflicts.length">
            <div class="cf-head"><el-icon><Warning /></el-icon>发现 {{ sug.conflicts.length }} 项冲突，需处理后再确认</div>
            <div v-for="(c, i) in sug.conflicts" :key="i" class="cf-row" :class="{ hot: conflictHot === i }">
              <el-tag size="small" type="danger" effect="plain">{{ c.type }}</el-tag>
              <span class="cf-ref">{{ c.ref }}</span>
              <span class="muted">{{ c.at }} · {{ c.source }}</span>
              <el-button link type="primary" size="small" @click="locateConflict(i)">定位</el-button>
            </div>
          </div>
          <div class="sched-row">
            <span class="lbl">排期区间</span>
            <el-date-picker v-model="sugForm.range" type="daterange" size="small" value-format="YYYY-MM-DD" start-placeholder="开始" end-placeholder="结束" style="width: 230px" />
            <span class="lbl">责任人</span>
            <el-select v-model="sugForm.owner" size="small" style="width: 110px">
              <el-option v-for="o in OWNERS" :key="o" :label="o" :value="o" />
            </el-select>
          </div>
          <div class="rigid-line" v-if="sug.rigid">
            <el-icon><Clock /></el-icon>刚性项目：最晚完成时间 {{ sug.dueAt }} 不得超出
          </div>
        </section>

        <section class="sug-sec">
          <h4><i class="bar"></i>依据</h4>
          <div class="basis-grid">
            <div class="basis-item"><span class="bl">故障记录</span><span>{{ sug.evidence.faults.length ? sug.evidence.faults.join('；') : '近 3 个月无故障记录' }}</span></div>
            <div class="basis-item"><span class="bl">负荷情况</span><span>{{ sug.evidence.load }}</span></div>
            <div class="basis-item"><span class="bl">上次完成</span><span>{{ sug.evidence.lastDone }}</span></div>
            <div class="basis-item"><span class="bl">评估报告</span><span>{{ sug.evidence.report }}</span></div>
          </div>
        </section>

        <div class="sug-footer">
          <span class="draft-tip" v-if="sug.conflicts.length">存在冲突时「提交确认」会保留草稿并定位冲突</span>
          <div class="sp"></div>
          <el-button @click="saveSuggestion('draft')">保存建议</el-button>
          <el-button type="primary" @click="saveSuggestion('pending')">提交确认</el-button>
        </div>
      </div>
    </el-drawer>

    <!-- 计划详情 -->
    <el-dialog v-model="detailOpen" :title="detail ? '维保计划详情 · ' + detail.planNo : '维保计划详情'" width="960px" top="5vh" class="plan-detail">
      <div v-if="detail" class="detail-body">
        <div class="d-head">
          <div class="d-title">
            <b>{{ shipMeta(detail.shipId).name }}</b>
            <span class="muted">·</span>
            <span>{{ deviceOf(detail.shipId, detail.deviceId).name }}</span>
            <span class="muted">·</span>
            <span>{{ itemMeta(detail.itemId).name }}</span>
            <el-tag size="small" effect="light" :type="statusMeta(detail.status).type">{{ statusMeta(detail.status).label }}</el-tag>
            <el-tag v-if="isOverdue(detail)" size="small" type="danger" effect="plain">已逾期</el-tag>
          </div>
          <div class="d-actions">
            <el-button v-if="can('dispatch', detail)" size="small" type="primary" @click="onDispatch">下达</el-button>
            <el-button v-if="can('adjust', detail)" size="small" @click="adjustOpen = true">申请调整</el-button>
            <el-button v-if="can('complete', detail)" size="small" @click="openFeedback">登记完成</el-button>
            <el-button v-if="can('accept', detail)" size="small" type="success" @click="openAccept">验收</el-button>
          </div>
        </div>

        <div class="d-meta">
          <span>最晚完成 <b :class="{ 'due-over': isOverdue(detail) }">{{ detail.dueAt }}</b></span>
          <span>计划时间 {{ detail.plannedAt }} ~ {{ (detail.windowTo || '').slice(11) }}</span>
          <span>责任人 {{ detail.owner }}</span>
          <span>依据 {{ detail.basis }}</span>
        </div>

        <div class="d-grid">
          <section class="d-sec">
            <h4>维保内容</h4>
            <p class="d-text">{{ detail.content }}</p>
            <h4>需用物资</h4>
            <div class="mat-list">
              <span v-for="m in detail.materials" :key="m.name" class="mat-chip">{{ m.name }} × {{ m.qty }}</span>
              <span v-if="!detail.materials.length" class="muted">无专用物资</span>
            </div>
            <h4>提醒时间</h4>
            <div class="remind-line">
              <span>{{ detail.remind.at }} · {{ detail.remind.label }}</span>
              <el-tag size="small" effect="plain">版本 {{ detail.remind.version }}</el-tag>
              <el-tag v-if="detail.remind.failed" size="small" type="danger" effect="plain">发送失败</el-tag>
              <el-button link type="primary" size="small" @click="remindOpen = true">提醒记录</el-button>
            </div>
          </section>

          <section class="d-sec">
            <h4>周期依据</h4>
            <div class="basis-tbl">
              <div class="bt-row"><span>计时来源</span><b>{{ detail.baseline.timerSource }}</b></div>
              <div class="bt-row"><span>读数时点</span><b>{{ detail.baseline.readingAt }}</b></div>
              <div class="bt-row"><span>上次验收</span><b>{{ detail.baseline.lastAccept }}</b></div>
              <div class="bt-row"><span>厂商资料号</span><b>{{ detail.baseline.vendorDoc }}</b></div>
              <div class="bt-row"><span>到期依据</span><b>{{ dueBasisText(detail) }}</b></div>
              <div class="bt-row"><span>预计日期</span><b>{{ dueKindText(detail) }}</b></div>
            </div>
            <div class="manual-tip" v-if="detail.baseline.manual">
              <el-icon><Warning /></el-icon>无可信计时读数，当前按约定基线推算，请人工核查计时来源后再下达
            </div>
          </section>
        </div>

        <section class="d-sec">
          <h4>执行反馈</h4>
          <div v-if="detail.feedback" class="fb-grid">
            <span>实际时间 <b>{{ detail.feedback.actualAt }}</b></span>
            <span>计时读数 <b>{{ detail.feedback.hourReading || '—' }}</b></span>
            <span>结果 {{ detail.feedback.result }}</span>
            <span>零件变更 {{ detail.feedback.parts || '无' }}</span>
            <span>附件 {{ (detail.feedback.files || []).join('、') || '无' }}</span>
          </div>
          <div v-else class="empty-line">尚未登记执行反馈。</div>
          <div v-if="detail.acceptance" class="accept-line" :class="{ fail: !detail.acceptance.pass }">
            验收{{ detail.acceptance.pass ? '通过' : '退回' }}（{{ detail.acceptance.by }} · {{ detail.acceptance.at }}）：{{ detail.acceptance.note }}
          </div>
        </section>

        <div class="d-grid">
          <section class="d-sec">
            <h4>进度</h4>
            <el-timeline class="d-timeline">
              <el-timeline-item v-for="(p, i) in detail.progress.slice().reverse()" :key="i" :timestamp="p.at" size="small">
                {{ p.label }}
              </el-timeline-item>
            </el-timeline>
          </section>
          <section class="d-sec">
            <h4>调整记录</h4>
            <div v-if="detail.adjustments.length" class="adj-list">
              <div v-for="(a, i) in detail.adjustments" :key="i" class="adj-row">
                <div class="adj-top"><b>{{ a.at }}</b><span class="muted">{{ a.by }}</span><el-tag size="small" effect="plain">{{ a.status }}</el-tag></div>
                <div class="adj-reason">{{ a.reason }}</div>
                <div class="muted">{{ a.from }} → {{ a.to }}</div>
              </div>
            </div>
            <div v-else class="empty-line">无调整记录。</div>
          </section>
        </div>
      </div>
    </el-dialog>

    <!-- 下达前冲突 -->
    <el-dialog v-model="conflictOpen" title="下达前校验：发现冲突" width="620px">
      <div v-if="detail">
        <p class="cf-intro">计划下达前重新校验当前作业与资源，以下冲突涉及船舶、时段及来源：</p>
        <div class="cf-table">
          <div class="cf-trow cf-thead"><span>类型</span><span>涉及船舶</span><span>时段</span><span>来源</span></div>
          <div v-for="(c, i) in dispatchConflicts" :key="i" class="cf-trow">
            <span><el-tag size="small" type="danger" effect="plain">{{ c.type }}</el-tag></span>
            <span>{{ shipMeta(detail.shipId).name }}</span>
            <span>{{ c.at }}</span>
            <span>{{ c.source }}</span>
          </div>
        </div>
      </div>
      <template #footer>
        <el-button @click="openOrigin">查看原记录</el-button>
        <el-button @click="conflictToReschedule">调整时间</el-button>
        <el-button type="primary" @click="forceDispatch">记录并下达</el-button>
      </template>
    </el-dialog>

    <!-- 改期 -->
    <el-dialog v-model="reschedOpen" title="调整排期时间" width="560px">
      <div class="resched-body" v-if="detail">
        <div class="lbl-line">可用窗口</div>
        <div class="win-list">
          <div v-for="w in detail.windows" :key="w.from" class="win-row pick" :class="{ on: reschedForm.window === w.from }" @click="pickWindow(w)">
            <el-tag size="small" effect="light" :type="w.label === '首选' ? 'primary' : 'info'">{{ w.label }}</el-tag>
            <span class="win-time">{{ w.from }} ~ {{ w.to }}</span>
            <el-icon v-if="reschedForm.window === w.from" class="pick-ok"><Select /></el-icon>
          </div>
        </div>
        <div class="lbl-line">或自定义</div>
        <el-date-picker v-model="reschedForm.window" type="datetime" value-format="YYYY-MM-DD HH:mm" size="small" placeholder="选择开始时间" style="width: 220px" />
        <div class="lbl-line">调整原因</div>
        <el-input v-model="reschedForm.reason" type="textarea" :rows="2" maxlength="80" show-word-limit placeholder="例如：锚地测量作业占用，改到可用窗口" />
      </div>
      <template #footer>
        <el-button @click="reschedOpen = false">取消</el-button>
        <el-button type="primary" @click="doReschedule">确定改期</el-button>
      </template>
    </el-dialog>

    <!-- 原记录 -->
    <el-dialog v-model="originOpen" title="冲突来源原记录" width="560px">
      <div class="origin-body">
        <div v-for="(c, i) in dispatchConflicts" :key="i" class="origin-row">
          <div class="or-top"><el-tag size="small" type="danger" effect="plain">{{ c.type }}</el-tag><b>{{ c.source }}</b></div>
          <div class="or-text">{{ c.ref }} · {{ c.at }}</div>
          <div class="muted">来自{{ c.type === '作业' ? '作业计划台账' : c.type === '备件' ? '备件申领台账' : '外部预约台账' }}</div>
        </div>
        <div v-if="!dispatchConflicts.length" class="empty-line">无冲突记录。</div>
      </div>
      <template #footer><el-button @click="originOpen = false">关闭</el-button></template>
    </el-dialog>

    <!-- 申请调整 -->
    <el-dialog v-model="adjustOpen" title="申请调整" width="520px">
      <p class="cf-intro">申请调整需说明原因，审批前计划保持原排期。</p>
      <el-input v-model="adjustReason" type="textarea" :rows="3" maxlength="100" show-word-limit placeholder="例如：机油滤芯未到货，申请改期至 12-05" />
      <template #footer>
        <el-button @click="adjustOpen = false">取消</el-button>
        <el-button type="primary" @click="doAdjust">提交申请</el-button>
      </template>
    </el-dialog>

    <!-- 登记完成 -->
    <el-dialog v-model="fbOpen" title="登记完成" width="600px">
      <el-form label-width="92px" class="fb-form">
        <el-form-item label="实际时间"><el-date-picker v-model="fbForm.actualAt" type="datetime" value-format="YYYY-MM-DD HH:mm" size="small" style="width: 200px" /></el-form-item>
        <el-form-item label="计时读数"><el-input-number v-model="fbForm.hourReading" :min="0" size="small" :controls="false" style="width: 130px" /><span class="unit">h</span></el-form-item>
        <el-form-item label="执行结果"><el-input v-model="fbForm.result" type="textarea" :rows="2" maxlength="120" show-word-limit placeholder="实际完成内容与结果" /></el-form-item>
        <el-form-item label="零件变更"><el-input v-model="fbForm.parts" size="small" placeholder="例如：更换滑油滤芯 2 件" /></el-form-item>
        <el-form-item label="附件"><el-input v-model="fbForm.files" size="small" placeholder="例如：feedback-20261202.pdf（逗号分隔）" /></el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="fbOpen = false">取消</el-button>
        <el-button type="primary" @click="doComplete">提交反馈</el-button>
      </template>
    </el-dialog>

    <!-- 验收 -->
    <el-dialog v-model="acceptOpen" title="验收" width="560px">
      <el-radio-group v-model="acceptForm.pass" class="accept-radio">
        <el-radio :value="true">验收通过</el-radio>
        <el-radio :value="false">退回补充</el-radio>
      </el-radio-group>
      <p class="cf-intro">{{ acceptForm.pass ? '通过后更新下次周期基准（上次验收日期、计时读数）。' : '退回需说明缺少的证据，执行人补正后可再次登记。' }}</p>
      <el-input v-model="acceptForm.note" type="textarea" :rows="3" maxlength="120" show-word-limit :placeholder="acceptForm.pass ? '验收意见（可空）' : '退回依据（必填）：缺少哪些证据'" />
      <template #footer>
        <el-button @click="acceptOpen = false">取消</el-button>
        <el-button type="primary" @click="doAccept">确认</el-button>
      </template>
    </el-dialog>

    <!-- 提醒记录 -->
    <el-dialog v-model="remindOpen" title="提醒记录（全部计划）" width="680px">
      <div class="muted" style="margin-bottom:8px">提醒按计划版本留痕，发送失败可在状态列核对后重新下发。</div>
      <el-table :data="allReminders" size="small" max-height="360">
        <el-table-column prop="planNo" label="计划" width="140" />
        <el-table-column prop="label" label="提醒对象" min-width="140" />
        <el-table-column prop="at" label="提醒时间" width="150" />
        <el-table-column prop="version" label="版本" width="80" />
        <el-table-column label="状态" width="110">
          <template #default="{ row }">
            <el-tag size="small" :type="row.failed ? 'danger' : 'success'" effect="plain">{{ row.failed ? '发送失败' : '已发送' }}</el-tag>
          </template>
        </el-table-column>
      </el-table>
      <template #footer><el-button @click="remindOpen = false">关闭</el-button></template>
    </el-dialog>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { ElMessage } from 'element-plus'
import {
  DUE_WINDOWS, ITEMS, MAINT_TYPES, OWNERS, RULE_VERSION, STATUS, TODAY, TODAY_LABEL,
  acceptPlan, buildSuggestion, calendarOf, deviceOf, dispatchPlan, getPlan, itemMeta, kpis,
  listDevices, listItems, listPlans, listShips, maintTypeMeta, planFromSuggestion, registerComplete,
  remainingHours, reminders, requestAdjust, reschedulePlan, shipMeta, statusMeta
} from '../mock/maint-plan-opt'
import { currentUser } from '../mock/tech-status-eval'

const WEEKDAYS = ['周一', '周二', '周三', '周四', '周五', '周六', '周日']
const user = currentUser()
const canApprove = user.account === 'admin' || user.name === '中心管理员'

const ships = listShips()
const devices = listDevices()
const filters = reactive({ shipId: '', deviceId: '', maintType: '', dueWindow: 'all', owner: '', status: '' })
const conflictOnly = ref(false)
const tab = ref('list')
const monthKey = ref('2026-12')
const rowsAll = ref([])
const rev = ref(0)

function reload() {
  rowsAll.value = listPlans(filters)
  rev.value += 1
}
watch(() => ({ ...filters }), reload, { deep: true })
onMounted(reload)

const rows = computed(() => (conflictOnly.value ? rowsAll.value.filter((p) => (p.conflicts || []).length > 0 && p.status !== 'done') : rowsAll.value))
const kpi = computed(() => { rev.value; return kpis(listPlans({ shipId: filters.shipId, dueWindow: filters.dueWindow })) })
const calendar = computed(() => { rev.value; return calendarOf(monthKey.value, { ...filters }) })

function onShipFilter() {
  filters.deviceId = ''
}

function quickFilter(kind) {
  conflictOnly.value = false
  if (kind === 'near') { filters.dueWindow = '7d'; filters.status = '' }
  if (kind === 'overdue') { filters.dueWindow = 'overdue'; filters.status = '' }
  if (kind === 'conflict') conflictOnly.value = true
  if (kind === 'done') { filters.status = 'done'; filters.dueWindow = 'all' }
}

function isOverdue(plan) {
  return plan.status !== 'done' && String(plan.dueAt).slice(0, 10) < TODAY
}

function rowClass({ row }) {
  return isOverdue(row) ? 'row-overdue' : ''
}

function shiftMonth(n) {
  const [y, m] = monthKey.value.split('-').map(Number)
  const d = new Date(y, m - 1 + n, 1)
  monthKey.value = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0')
}

// ---------------- 优化建议 ----------------
const sugDrawer = ref(false)
const sugMode = ref('suggest')
const sugForm = reactive({ shipId: 's-measure', deviceId: 'main-1', itemId: 'it-main-routine', owner: OWNERS[0], range: [] })
const conflictHot = ref(-1)

const sugDevices = computed(() => listDevices(sugForm.shipId))
const sugItems = computed(() => listItems(sugForm.shipId, sugForm.deviceId))
const sug = computed(() => (sugDrawer.value
  ? buildSuggestion({ shipId: sugForm.shipId, deviceId: sugForm.deviceId, itemId: sugForm.itemId, owner: sugForm.owner })
  : null))

const sugWindows = computed(() => {
  const s = sug.value
  if (!s) return []
  const [from, to] = sugForm.range && sugForm.range.length === 2 ? sugForm.range : [null, null]
  return s.windows.filter((w) => {
    if (!from) return true
    return w.from.slice(0, 10) >= from && w.to.slice(0, 10) <= to
  })
})

const rigidExceeded = computed(() => {
  const s = sug.value
  if (!s || !s.rigid) return false
  const w = sugWindows.value[0]
  return !!w && w.from.slice(0, 10) > s.dueAt.slice(0, 10)
})

watch(() => sugForm.deviceId, () => {
  const list = listItems(sugForm.shipId, sugForm.deviceId)
  if (!list.some((i) => i.id === sugForm.itemId)) sugForm.itemId = list[0] ? list[0].id : ''
})
watch(() => sugForm.shipId, () => {
  sugForm.deviceId = listDevices(sugForm.shipId)[0].id
})

function openSuggestion(mode) {
  sugMode.value = mode || 'suggest'
  if (mode === 'new') {
    sugForm.shipId = filters.shipId || 's-measure'
    sugForm.deviceId = filters.deviceId || listDevices(sugForm.shipId)[0].id
    sugForm.itemId = listItems(sugForm.shipId, sugForm.deviceId)[0].id
    sugForm.owner = filters.owner || OWNERS[0]
  }
  conflictHot.value = -1
  sugDrawer.value = true
}

function locateConflict(i) {
  conflictHot.value = i
  ElMessage.warning('已定位冲突：' + sug.value.conflicts[i].ref + '（' + sug.value.conflicts[i].source + '）')
}

function saveSuggestion(status) {
  const s = sug.value
  if (!s) return
  if (!sugWindows.value.length) {
    ElMessage.warning('所选排期区间内没有可用窗口，请放宽区间后再保存')
    return
  }
  const payload = { ...s, windows: sugWindows.value }
  const dup = listPlans({ shipId: s.shipId, deviceId: s.deviceId }).find((p) => p.itemId === s.itemId && p.status === 'draft')
  if (dup) {
    ElMessage.warning('相同船舶/设备/项目已有草稿计划 ' + dup.planNo + '，请先处理该草稿')
    return
  }
  if (status === 'pending' && (s.conflicts.length || rigidExceeded.value)) {
    if (s.conflicts.length) conflictHot.value = 0
    planFromSuggestion(payload, 'draft')
    reload()
    ElMessage.warning((rigidExceeded.value ? '排期超出刚性期限 ' + s.dueAt.slice(0, 10) + '，' : '')
      + (s.conflicts.length ? '存在 ' + s.conflicts.length + ' 项冲突，' : '')
      + '已保留草稿并定位冲突，处理后再提交确认')
    return
  }
  const plan = planFromSuggestion(payload, status)
  sugDrawer.value = false
  reload()
  if (status === 'draft') ElMessage.success('已保存建议草稿')
  else ElMessage.success('已提交确认，生成计划 ' + plan.planNo)
}

// ---------------- 详情 ----------------
const detailOpen = ref(false)
const detailId = ref('')
const detail = computed(() => { rev.value; return detailId.value ? getPlan(detailId.value) : null })

function openDetail(row) {
  detailId.value = row.id
  detailOpen.value = true
}

function openDetailById(id) {
  detailId.value = id
  detailOpen.value = true
}

function can(action, plan) {
  if (!plan) return false
  const st = plan.status
  if (action === 'dispatch') return canApprove && ['draft', 'pending', 'conflict'].indexOf(st) >= 0
  if (action === 'adjust') return ['dispatched', 'conflict', 'executing'].indexOf(st) >= 0
  if (action === 'complete') return ['dispatched', 'executing', 'conflict', 'overdue', 'adjusting'].indexOf(st) >= 0
  if (action === 'accept') return canApprove && ['executing', 'returned'].indexOf(st) >= 0
  return false
}

function refreshDetail() {
  reload()
}

function dueBasisText(plan) {
  const r = remainingHours(plan)
  const item = itemMeta(plan.itemId)
  const dual = item.hourCycle && item.dayCycle
  if (r !== null) return (dual ? '小时/日历双周期，先触发者为准：' : '') + '小时周期剩余 ' + Math.max(r, 0) + ' h（读数 ' + plan.readHours + ' h）'
  return '日历周期：按上次验收 ' + plan.baseline.readingAt + ' 推算'
}

function dueKindText(plan) {
  return remainingHours(plan) !== null ? '实测到期（' + plan.dueAt.slice(0, 10) + '）' : '预计到期（按基准日期推算）'
}

// ---------------- 下达 / 冲突 ----------------
const conflictOpen = ref(false)
const originOpen = ref(false)
const reschedOpen = ref(false)
const reschedForm = reactive({ window: '', reason: '' })
const dispatchConflicts = ref([])

function onDispatch() {
  const plan = detail.value
  if (!plan) return
  // 下达时再校验：作业占用 + 既有冲突
  const occ = occupancyForPlan(plan)
  dispatchConflicts.value = [...(plan.conflicts || []), ...occ]
  if (dispatchConflicts.value.length) {
    conflictOpen.value = true
    return
  }
  dispatchPlan(plan.id, [])
  refreshDetail()
  ElMessage.success('已下达，计划进入执行队列')
}

function forceDispatch() {
  const plan = detail.value
  if (!plan) return
  const n = dispatchConflicts.value.length
  dispatchPlan(plan.id, dispatchConflicts.value, true)
  conflictOpen.value = false
  refreshDetail()
  ElMessage.success('已记录 ' + n + ' 项冲突并下达，冲突来源保留在计划中')
}

function occupancyForPlan(plan) {
  const from = String(plan.plannedAt).slice(0, 10)
  const to = String(plan.windowTo || plan.plannedAt).slice(0, 10)
  return listPlans({ shipId: plan.shipId })
    .filter((p) => p.id !== plan.id && ['dispatched', 'executing', 'conflict', 'adjusting'].indexOf(p.status) >= 0)
    .filter((p) => String(p.plannedAt).slice(0, 10) <= to && String(p.windowTo || p.plannedAt).slice(0, 10) >= from)
    .map((p) => ({ type: '作业', ref: itemMeta(p.itemId).name + '（' + p.planNo + '）', at: from + ' ~ ' + to, source: '同一船舶同期已有维保计划' }))
}

function openOrigin() {
  originOpen.value = true
}

function conflictToReschedule() {
  conflictOpen.value = false
  reschedForm.window = ''
  reschedForm.reason = ''
  reschedOpen.value = true
}

function pickWindow(w) {
  reschedForm.window = w.from
}

function doReschedule() {
  if (!detail.value || !reschedForm.window) {
    ElMessage.warning('请选择调整后的开始时间')
    return
  }
  const w = reschedForm.window
  reschedulePlan(detail.value.id, { from: w, to: w.slice(0, 10) + ' 17:00' }, reschedForm.reason)
  reschedOpen.value = false
  refreshDetail()
  ElMessage.success('已调整排期至 ' + w)
}

// ---------------- 申请调整 ----------------
const adjustOpen = ref(false)
const adjustReason = ref('')

function doAdjust() {
  if (!adjustReason.value.trim()) {
    ElMessage.warning('请填写申请调整的原因')
    return
  }
  requestAdjust(detail.value.id, adjustReason.value.trim())
  adjustOpen.value = false
  adjustReason.value = ''
  refreshDetail()
  ElMessage.success('已提交调整申请，审批前保留原排期')
}

// ---------------- 登记完成 ----------------
const fbOpen = ref(false)
const fbForm = reactive({ actualAt: TODAY_LABEL, hourReading: null, result: '', parts: '', files: '' })

function openFeedback() {
  fbForm.actualAt = TODAY_LABEL
  fbForm.hourReading = detail.value && detail.value.readHours ? detail.value.readHours : null
  fbForm.result = ''
  fbForm.parts = ''
  fbForm.files = ''
  fbOpen.value = true
}

function doComplete() {
  if (!fbForm.result.trim()) {
    ElMessage.warning('请填写执行结果')
    return
  }
  registerComplete(detail.value.id, {
    actualAt: fbForm.actualAt,
    hourReading: fbForm.hourReading,
    result: fbForm.result.trim(),
    parts: fbForm.parts.trim(),
    files: fbForm.files.split(/[,，\s]+/).filter(Boolean)
  })
  fbOpen.value = false
  refreshDetail()
  ElMessage.success('已登记完成，等待验收')
}

// ---------------- 验收 ----------------
const acceptOpen = ref(false)
const acceptForm = reactive({ pass: true, note: '' })

function openAccept() {
  acceptForm.pass = true
  acceptForm.note = ''
  acceptOpen.value = true
}

function doAccept() {
  if (!acceptForm.pass && !acceptForm.note.trim()) {
    ElMessage.warning('退回需说明缺少的证据')
    return
  }
  acceptPlan(detail.value.id, acceptForm.pass, acceptForm.note.trim() || '证据齐全，验收通过')
  acceptOpen.value = false
  refreshDetail()
  ElMessage.success(acceptForm.pass ? '验收通过，下次周期基准已更新' : '已退回补充')
}

// ---------------- 提醒 ----------------
const remindOpen = ref(false)
const allReminders = computed(() => { rev.value; return reminders() })
</script>

<style scoped>
.mpo-page { display: flex; flex-direction: column; gap: 12px; }
.crumb { margin-bottom: 2px; }
.crumb :deep(.el-breadcrumb__inner) { color: #6b7f99; font-size: 12px; }
.page-head { display: flex; align-items: flex-start; gap: 16px; }
.page-head h3 { margin: 0 0 4px; font-size: 20px; color: #1845a0; }
.page-head .sub { margin: 0; color: #7c8da6; font-size: 12px; }
.head-actions { margin-left: auto; display: flex; gap: 8px; }

.filter-panel { padding: 12px 16px 4px; }
.filter-form :deep(.el-form-item) { margin-bottom: 8px; margin-right: 12px; }
.filter-form :deep(.el-form-item__label) { font-size: 12px; color: #5b6f8a; }
.meta-line { display: flex; flex-wrap: wrap; gap: 16px; padding: 2px 0 8px; font-size: 12px; color: #6b7f99; }
.meta-label { color: #96a6bb; margin-right: 6px; }

.kpi-row { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; }
.kpi-card { text-align: left; background: #fff; border: 1px solid #e8eef7; border-radius: 6px; padding: 12px 16px; cursor: pointer; display: flex; flex-direction: column; gap: 2px; transition: border-color .15s; }
.kpi-card:hover { border-color: #b9d3ff; }
.kpi-card.active { border-color: #006fff; box-shadow: 0 0 0 1px #006fff inset; }
.kpi-label { font-size: 12px; color: #5b6f8a; }
.kpi-num { font-size: 24px; font-weight: 700; line-height: 1.1; }
.kpi-sub { font-size: 11px; color: #9aa9bd; }
.c-near { color: #e6a23c; }
.c-over { color: #f56c6c; }
.c-conf { color: #f0854a; }
.c-done { color: #01b27b; }

.main-panel { padding: 6px 16px 12px; }
.plan-tabs :deep(.el-tabs__header) { margin-bottom: 8px; }
.item-name { color: #1f2d3d; }
.type-tag { margin-left: 6px; }
.cycle-change { color: #e6a23c; font-weight: 600; }
.due-over { color: #f56c6c; font-weight: 600; }
.nowrap { white-space: nowrap; }
.conflict-flag { margin-left: 4px; }
.plan-table :deep(.row-overdue) { background: #fff7f7; }
.empty-line { color: #9aa9bd; font-size: 12px; padding: 10px 0; }

.cal-head { display: flex; align-items: center; gap: 12px; padding: 2px 0 8px; }
.cal-title { display: flex; align-items: center; gap: 6px; }
.cal-title .mon { font-weight: 700; color: #1845a0; font-size: 14px; }
.cal-legend { margin-left: auto; display: flex; gap: 14px; font-size: 12px; color: #6b7f99; }
.lg { display: inline-block; width: 10px; height: 10px; border-radius: 2px; margin-right: 5px; vertical-align: -1px; }
.lg-occupy { background: #b9d3ff; }
.lg-plan { background: #01b27b; }
.lg-due { background: #e6a23c; }
.lg-over { background: #f56c6c; }
.cal-grid { display: grid; grid-template-columns: repeat(7, 1fr); gap: 1px; background: #e8eef7; border: 1px solid #e8eef7; border-radius: 4px; overflow: hidden; }
.cal-dow { background: #f5f9ff; color: #1845a0; font-size: 12px; text-align: center; padding: 6px 0; }
.cal-cell { background: #fff; min-height: 92px; padding: 4px 6px; display: flex; flex-direction: column; gap: 3px; }
.cal-cell.out { background: #fafcff; }
.cal-cell.today { background: #f0f7ff; box-shadow: inset 0 0 0 1px #b9d3ff; }
.cal-day { font-size: 12px; color: #5b6f8a; display: flex; align-items: center; gap: 6px; }
.cal-cell.out .cal-day { color: #bcc9d9; }
.today-tag { font-size: 10px; color: #006fff; background: #e6f0ff; border-radius: 8px; padding: 0 5px; }
.cal-events { display: flex; flex-direction: column; gap: 2px; }
.cal-ev { font-size: 11px; color: #33475e; background: #f4f8fd; border-radius: 3px; padding: 1px 4px; cursor: pointer; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.cal-ev .dot { display: inline-block; width: 6px; height: 6px; border-radius: 50%; margin-right: 4px; }
.ev-occupy .dot { background: #7faeff; }
.ev-plan .dot { background: #01b27b; }
.ev-due .dot { background: #e6a23c; }
.ev-overdue { color: #f56c6c; background: #fef1f1; }
.ev-overdue .dot { background: #f56c6c; }
.cal-more { font-size: 11px; color: #96a6bb; }

.sug-body { display: flex; flex-direction: column; gap: 14px; padding-bottom: 8px; }
.sug-pick { display: flex; gap: 8px; flex-wrap: wrap; }
.sug-sec { border: 1px solid #e8eef7; border-radius: 6px; padding: 12px 14px; }
.sug-sec h4 { margin: 0 0 10px; font-size: 13px; color: #1845a0; display: flex; align-items: center; gap: 6px; }
.sug-sec h4 .bar { display: inline-block; width: 3px; height: 12px; background: #006fff; border-radius: 2px; }
.cycle-cols { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.cycle-box { background: #f7faff; border-radius: 6px; padding: 10px 12px; }
.cycle-box.sug { background: #f2fbf8; }
.cb-title { font-size: 12px; color: #6b7f99; }
.cb-value { font-size: 20px; font-weight: 700; color: #1845a0; margin: 2px 0; }
.cycle-box.sug .cb-value { color: #01b27b; }
.cb-note { font-size: 11px; color: #8a99ad; line-height: 1.5; }
.latest-line { display: flex; flex-wrap: wrap; gap: 14px; margin-top: 10px; font-size: 12px; color: #5b6f8a; }
.win-list { display: flex; flex-direction: column; gap: 6px; }
.win-row { display: flex; align-items: center; gap: 10px; font-size: 12px; color: #33475e; }
.win-row.pick { cursor: pointer; padding: 4px 6px; border-radius: 4px; }
.win-row.pick:hover { background: #f4f8fd; }
.win-row.pick.on { background: #eef5ff; }
.pick-ok { color: #006fff; }
.win-time { font-variant-numeric: tabular-nums; }
.conflict-box { margin-top: 10px; border: 1px solid #ffe0e0; background: #fffafa; border-radius: 6px; padding: 8px 10px; }
.cf-head { display: flex; align-items: center; gap: 6px; color: #f56c6c; font-size: 12px; margin-bottom: 6px; }
.cf-row { display: flex; align-items: center; gap: 8px; font-size: 12px; padding: 3px 4px; border-radius: 4px; color: #33475e; }
.cf-row.hot { background: #fde8e8; box-shadow: inset 0 0 0 1px #f5a3a3; }
.cf-ref { max-width: 210px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.sched-row { display: flex; align-items: center; gap: 8px; margin-top: 12px; font-size: 12px; color: #5b6f8a; }
.sched-row .lbl { color: #96a6bb; }
.rigid-line { margin-top: 10px; font-size: 12px; color: #e6a23c; display: flex; align-items: center; gap: 6px; }
.basis-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px 16px; font-size: 12px; }
.basis-item { display: flex; gap: 8px; color: #33475e; }
.basis-item .bl { color: #96a6bb; flex: 0 0 60px; }
.sug-footer { display: flex; align-items: center; gap: 8px; padding-top: 4px; }
.sug-footer .sp { flex: 1; }
.draft-tip { font-size: 11px; color: #e6a23c; }

.detail-body { display: flex; flex-direction: column; gap: 12px; }
.d-head { display: flex; align-items: center; gap: 8px; }
.d-title { display: flex; align-items: center; gap: 6px; font-size: 15px; color: #1845a0; }
.d-actions { margin-left: auto; display: flex; gap: 6px; }
.d-meta { display: flex; flex-wrap: wrap; gap: 16px; font-size: 12px; color: #5b6f8a; background: #f7faff; border-radius: 6px; padding: 8px 12px; }
.d-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.d-sec { border: 1px solid #e8eef7; border-radius: 6px; padding: 10px 14px; }
.d-sec h4 { margin: 0 0 8px; font-size: 13px; color: #1845a0; }
.d-sec h4:not(:first-child) { margin-top: 12px; }
.d-text { margin: 0; font-size: 12px; color: #33475e; line-height: 1.6; }
.mat-list { display: flex; flex-wrap: wrap; gap: 6px; }
.mat-chip { font-size: 12px; background: #f4f8fd; border-radius: 10px; padding: 1px 8px; color: #33475e; }
.remind-line { display: flex; align-items: center; gap: 8px; font-size: 12px; color: #33475e; flex-wrap: wrap; }
.basis-tbl { display: flex; flex-direction: column; gap: 4px; font-size: 12px; }
.bt-row { display: flex; gap: 8px; }
.bt-row span { color: #96a6bb; flex: 0 0 72px; }
.bt-row b { color: #33475e; font-weight: 500; }
.manual-tip { margin-top: 8px; font-size: 12px; color: #e6a23c; display: flex; gap: 6px; align-items: flex-start; }
.fb-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 6px 16px; font-size: 12px; color: #33475e; }
.accept-line { margin-top: 8px; font-size: 12px; color: #01b27b; background: #f2fbf8; border-radius: 4px; padding: 6px 10px; }
.accept-line.fail { color: #f56c6c; background: #fef1f1; }
.d-timeline { padding-left: 4px; font-size: 12px; }
.adj-list { display: flex; flex-direction: column; gap: 8px; }
.adj-row { font-size: 12px; color: #33475e; border-left: 2px solid #e8eef7; padding-left: 8px; }
.adj-top { display: flex; gap: 8px; align-items: center; }
.adj-reason { margin: 2px 0; }

.cf-intro { font-size: 12px; color: #5b6f8a; margin: 0 0 10px; }
.cf-table { display: flex; flex-direction: column; gap: 4px; }
.cf-trow { display: grid; grid-template-columns: 70px 130px 150px 1fr; gap: 8px; font-size: 12px; color: #33475e; padding: 4px 0; border-bottom: 1px dashed #eef2f8; }
.cf-thead { color: #96a6bb; }
.resched-body { display: flex; flex-direction: column; gap: 8px; }
.lbl-line { font-size: 12px; color: #96a6bb; }
.origin-body { display: flex; flex-direction: column; gap: 10px; }
.origin-row { border: 1px solid #e8eef7; border-radius: 6px; padding: 8px 10px; font-size: 12px; }
.or-top { display: flex; align-items: center; gap: 8px; color: #1845a0; }
.or-text { margin: 4px 0 2px; color: #33475e; }
.fb-form :deep(.el-form-item) { margin-bottom: 10px; }
.accept-radio { margin-bottom: 8px; }
.unit { margin-left: 6px; color: #96a6bb; font-size: 12px; }
</style>
