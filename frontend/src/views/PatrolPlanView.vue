<template>
  <div class="sw-page">
    <!-- 面包屑：模块 / 业务域 / 本页 -->
    <el-breadcrumb separator="/">
      <el-breadcrumb-item>航道养护尺度动态管理</el-breadcrumb-item><el-breadcrumb-item>航道养护巡查信息管理</el-breadcrumb-item><el-breadcrumb-item>航道养护巡查计划编制台账</el-breadcrumb-item>
    </el-breadcrumb>
    <!-- 页头：标题 / 说明 / 岗位与操作 -->
    <div class="sw-head">
      <div>
        <h1>航道养护巡查计划编制台账</h1>
        <p class="sub">按年度、周期与普查专项维护巡查计划，管理草稿发布、版本变更、生成频率与任务生成情况；计划状态按草稿、执行中、已变更、暂停、到期流转。</p>
      </div>
      <div class="sp">
        <span class="sw-sample">{{ SAMPLE_TAG }}</span>
        <el-select v-model="role" size="small" style="width:164px"><el-option v-for="r in ROLES" :key="r.value" :label="r.label" :value="r.value" /></el-select>
        <el-button size="small" @click="reload">刷新</el-button>
        <el-tooltip :disabled="can('plan.edit')" :content="permTip('plan.edit')" placement="top"><span><el-button size="small" type="primary" :disabled="!can('plan.edit')" @click="openWizard">新建计划</el-button></span></el-tooltip>
      </div>
    </div>
    <!-- KPI：点击过滤台账 -->
    <div class="sw-kpis five">
      <div v-for="k in kpis" :key="k.key" class="sw-kpi" :class="[k.tone, { on: kpiFilter === k.key }]" @click="toggleKpi(k.key)">
        <div class="k">{{ k.label }}</div><div class="v">{{ k.value }}<span class="u">条</span></div><div class="f">{{ k.foot }}</div>
      </div>
    </div>
    <!-- 筛选面板 -->
    <div class="sw-panel sw-filter">
      <el-button-group><el-button v-for="c in categoryTabs" :key="c.value" size="small" :type="fCategory === c.value ? 'primary' : ''" @click="fCategory = c.value">{{ c.label }}</el-button></el-button-group>
      <el-select v-model="fRange" size="small" style="width:116px"><el-option label="本月台账" value="month" /><el-option label="全部有效期" value="all" /></el-select>
      <el-select v-model="fUnit" size="small" clearable placeholder="责任单位" style="width:120px"><el-option v-for="u in UNITS" :key="u.id" :label="u.name" :value="u.id" /></el-select>
      <el-select v-model="fSeg" size="small" clearable placeholder="适用航段" style="width:152px"><el-option v-for="s in SEGMENTS" :key="s.id" :label="segShort(s.id) + ' ' + s.name" :value="s.id" /></el-select>
      <el-select v-model="fFreq" size="small" clearable placeholder="生成频次" style="width:112px"><el-option v-for="o in dictOptions('frequency')" :key="o.value" :label="o.label" :value="o.value" /></el-select>
      <el-select v-model="fStatus" size="small" clearable placeholder="计划状态" style="width:112px"><el-option v-for="o in dictOptions('planStatus')" :key="o.value" :label="o.label" :value="o.value" /></el-select>
      <el-select v-model="fOwner" size="small" clearable placeholder="责任人" style="width:104px"><el-option v-for="o in OWNER_OPTIONS" :key="o.value" :label="o.value" :value="o.value" /></el-select>
      <el-input v-model="kw" size="small" clearable placeholder="计划号 / 名称 / 任务引用" style="width:188px" />
      <el-button size="small" @click="resetFilter">重置</el-button>
      <span class="muted">共 {{ filtered.length }} 条 · 执行中 {{ activeCount }} 条 · 已生成任务 {{ totalGenerated }} 条</span>
      <div class="pi-view-switch"><el-button-group><el-button size="small" :type="viewMode === 'list' ? 'primary' : ''" @click="viewMode = 'list'">台账</el-button><el-button size="small" :type="viewMode === 'calendar' ? 'primary' : ''" @click="viewMode = 'calendar'">日历</el-button></el-button-group></div>
    </div>
    <div class="sw-note">当前岗位「{{ roleLabel }}」：{{ can('plan.change') ? '可发起计划变更与发布' : '无计划变更权限，相关按钮置灰' }}；无权限操作仅置灰入口，台账、版本与关联任务数据仍可见。</div>
    <!-- 视图一：计划台账 -->
    <div v-show="viewMode === 'list'" class="sw-panel">
      <div class="sw-panel-head"><div class="t">计划台账</div><div class="sp"><span class="muted">编制时间取业务提交时间，平台记录时间取台账落库时间，两者成对保留</span></div></div>
      <el-table :data="filtered" height="600" size="small" stripe highlight-current-row @row-click="openRow">
        <el-table-column label="计划号 / 分类" width="150" fixed><template #default="{ row }"><div class="sw-mono">{{ row.id }}</div><el-tag size="small" effect="plain" :type="catTone(row)">{{ catLabel(row) }}</el-tag></template></el-table-column>
        <el-table-column label="计划名称" min-width="270">
          <template #default="{ row }"><div class="sw-strong">{{ row.name }}</div><div class="muted">{{ dictLabel('planKind', row.kind) }} · {{ row.version }} · 路线 {{ row.routeVersion }} · {{ objectCount(row) }} 个对象</div><div v-if="metaOf(row).parentRef" class="muted">引用 {{ metaOf(row).parentRef }}</div></template>
        </el-table-column>
        <el-table-column label="有效期 / 时段" min-width="188"><template #default="{ row }"><div>{{ fmtDate(row.startDate) }} ~ {{ fmtDate(row.endDate) }}</div><div class="muted">作业时段 {{ row.window }}</div></template></el-table-column>
        <el-table-column label="生成频次 / 下次生成" width="188"><template #default="{ row }"><el-tag size="small" effect="plain">{{ dictLabel('frequency', row.frequency) }}</el-tag><div class="muted">{{ nextRunText(row) }}</div></template></el-table-column>
        <el-table-column label="已生成 / 应生成" width="160"><template #default="{ row }"><div><span class="sw-strong">{{ genInfo(row).generated }}</span> / {{ genInfo(row).planned }} 条</div><div class="muted">已下达 {{ genInfo(row).issued }} · 草稿 {{ genInfo(row).draft }} · 完成 {{ genInfo(row).done }}</div></template></el-table-column>
        <el-table-column label="编制时间 / 平台记录" min-width="190"><template #default="{ row }"><div>编制 {{ fmtDateTime(row.createdAt) }}</div><div class="muted">记录 {{ fmtDateTime(planPlatformAt(row)) }}（相隔 {{ platformGap(row) }} 分钟）</div></template></el-table-column>
        <el-table-column label="责任人 / 单位" width="160"><template #default="{ row }"><div>{{ row.owner }}</div><div class="muted">{{ unitName(row.unitId) }}</div></template></el-table-column>
        <el-table-column label="状态 / 生成判定" width="140"><template #default="{ row }"><el-tag size="small" :type="dictTone('planStatus', row.status)">{{ dictLabel('planStatus', row.status) }}</el-tag><div class="muted">{{ genInfo(row).state.label }}</div></template></el-table-column>
        <el-table-column label="操作" width="176" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" size="small" @click.stop="openDrawer(row, 'basic')">台账</el-button><el-button link type="primary" size="small" @click.stop="openDrawer(row, 'tasks')">任务</el-button>
            <el-tooltip :disabled="can('plan.change') || row.status === 'expired'" :content="row.status === 'expired' ? '已到期计划不可变更' : permTip('plan.change')" placement="top"><span><el-button link type="primary" size="small" :disabled="!can('plan.change') || row.status === 'expired'" @click.stop="openChange(row)">变更</el-button></span></el-tooltip>
          </template>
        </el-table-column>
        <template #empty><div class="sw-empty">当前筛选条件下没有计划，调整分类、状态或关键词后再试。</div></template>
      </el-table>
    </div>
    <!-- 视图二：任务日历 -->
    <div v-show="viewMode === 'calendar'" class="sw-panel">
      <div class="sw-panel-head">
        <div class="t">任务日历 · {{ calTitle }}</div>
        <div class="sp"><el-button-group><el-button size="small" @click="changeMonth(-1)">上月</el-button><el-button size="small" @click="gotoToday">本月</el-button><el-button size="small" @click="changeMonth(1)">下月</el-button></el-button-group></div>
      </div>
      <div class="sw-split main-right">
        <div class="sw-col">
          <div class="pl-dow"><span v-for="w in WEEK" :key="w">{{ w }}</span></div>
          <div class="pl-cal">
            <div v-for="c in calCells" :key="c.key" class="pl-day" :class="{ blank: !c.ts, has: c.items.length, sel: c.ts && isSel(c.ts) }" @click="c.ts && selectDay(c.ts)"><div class="dnum">{{ c.day || '' }}</div><div v-if="c.items.length" class="dcnt">{{ c.items.length }} 项</div><div v-if="c.items.some(i => i.task)" class="dot"></div></div>
          </div>
          <div class="sw-note">日历按有效期与频次逐日展开，同日多条计划分别计数；圆点表示已有平台任务，点击日期查看应生成时间与平台记录。</div>
        </div>
        <div class="sw-col">
          <div class="pl-side-head"><b>{{ calSelText }}</b><span class="muted">生成 {{ calDayItems.length }} 项 · 已下达 {{ calDayIssued }} 项</span></div>
          <div v-if="!calDayItems.length" class="sw-empty">当日没有计划生成任务。</div>
          <div v-for="it in calDayItems" :key="it.planId + it.at" class="pl-day-item">
            <div class="sw-strong">{{ planNameOf(it.planId) }}</div>
            <div class="muted">应生成 {{ fmtDateTime(it.expect) }}</div>
            <div class="muted">平台记录 {{ it.task ? fmtDateTime(it.task.issuedAt) : '无（未生成）' }}</div>
            <div class="sw-tag-row"><el-tag size="small" :type="it.task ? 'success' : 'info'">{{ it.task ? '已生成' : '未生成' }}</el-tag><el-tag size="small" effect="plain">{{ freqOf(it.planId) }}</el-tag></div>
          </div>
          <div class="sw-panel-head" style="margin-top:12px"><div class="t">频次展开</div><div class="sp muted">{{ calFocus ? calFocus.name : '未选择计划' }}</div></div>
          <div class="pi-dates">
            <div v-for="(d, i) in focusDates" :key="d.at" class="pi-date-line"><span class="no">{{ i + 1 }}</span><span class="dt">{{ fmtDate(d.at) }}</span><span class="tm">应生成 {{ fmtTime(d.expect) }}</span><span class="rec">{{ d.task ? '平台 ' + fmtTime(d.task.issuedAt) : '平台无记录' }}</span></div>
          </div>
        </div>
      </div>
    </div>
    <!-- 停用 / 失效与逾期看板 -->
    <div class="sw-panel">
      <div class="sw-panel-head"><div class="t">停用、失效与逾期看板</div><div class="sp"><span class="muted">按「应生成时间 / 平台生成时间」判定，未生成与延迟生成都需处置</span></div></div>
      <div class="pl-board">
        <div v-for="g in healthGroups" :key="g.value" class="pl-health">
          <div class="pl-health-head"><el-tag size="small" :type="tagType(g.tone)">{{ g.label }}</el-tag><span class="muted">{{ g.items.length }} 项 · {{ g.hint }}</span></div>
          <div v-if="!g.items.length" class="sw-empty">当前无记录</div>
          <div v-for="h in g.items" :key="h.id" class="pl-health-item">
            <div class="sw-strong">{{ h.title }}</div>
            <div class="muted">{{ planNameOf(h.planId) }} · 责任人 {{ h.owner }}</div>
            <div class="pl-pair"><span>应生成 {{ fmtDateTime(h.expectAt) }}</span><span>{{ h.platformAt ? '平台记录 ' + fmtDateTime(h.platformAt) : '平台记录 无' }}</span><span v-if="h.kind === 'overdue'" class="pl-over">超期 {{ overdueDays(h.expectAt) }} 天</span></div>
            <div class="muted">{{ h.text }} <el-button link type="primary" size="small" @click="openDrawerById(h.planId, 'version')">查看台账</el-button></div>
          </div>
        </div>
      </div>
      <div class="sw-note">逾期判定：应生成时间已过且平台无生成记录；延迟判定：平台记录晚于应生成时间 30 分钟以上；暂停期间不生成新任务，已下达任务继续执行。</div>
    </div>
    <!-- 计划详情抽屉 -->
    <el-drawer v-model="drawerOpen" size="920px" :title="current ? current.id + ' · ' + current.name : '计划台账'">
      <template v-if="current">
        <div class="pi-hero">
          <div class="pi-hero-cell"><div class="label">计划号</div><div class="val sw-mono">{{ current.id }}</div></div><div class="pi-hero-cell"><div class="label">台账分类</div><div class="val">{{ catLabel(current) }}</div></div><div class="pi-hero-cell"><div class="label">计划状态</div><div class="val">{{ dictLabel('planStatus', current.status) }}</div></div>
          <div class="pi-hero-cell"><div class="label">生成频次</div><div class="val">{{ dictLabel('frequency', current.frequency) }}</div></div><div class="pi-hero-cell"><div class="label">编制时间</div><div class="val">{{ fmtDateTime(current.createdAt) }}</div></div><div class="pi-hero-cell"><div class="label">平台记录时间</div><div class="val">{{ fmtDateTime(planPlatformAt(current)) }}</div></div>
        </div>
        <div class="pi-hero-note">编制时间与平台记录时间成对留存，相隔 {{ platformGap(current) }} 分钟；任务生成以应生成时间与平台生成时间成对判定。</div>
        <el-tabs v-model="tab" class="sw-detail-tabs">
          <el-tab-pane label="基本信息" name="basic">
            <div class="sw-drawer-sec">
              <div class="st">计划字段</div>
              <div class="sw-field-grid three">
                <div class="sw-field"><div class="label">责任单位</div><div class="val">{{ unitName(current.unitId) }}</div></div>
                <div class="sw-field"><div class="label">适用航段</div><div class="val">{{ segName(current.segId) }}</div></div>
                <div class="sw-field"><div class="label">计划类型</div><div class="val">{{ dictLabel('planKind', current.kind) }}</div></div>
                <div class="sw-field"><div class="label">作业时段 / 有效期</div><div class="val">{{ current.window }} · {{ fmtDate(current.startDate) }} ~ {{ fmtDate(current.endDate) }}</div></div>
                <div class="sw-field"><div class="label">下次生成</div><div class="val">{{ nextRunText(current) }}</div></div>
                <div class="sw-field"><div class="label">编制人</div><div class="val">{{ planCompiledBy(current) }}</div></div>
                <div class="sw-field"><div class="label">上级任务引用</div><div class="val">{{ current.refTask || metaOf(current).parentRef || '未引用' }}</div></div>
                <div class="sw-field"><div class="label">巡查内容</div><div class="val">{{ current.content || metaOf(current).content || '—' }}</div></div>
                <div class="sw-field"><div class="label">已生成 / 应生成</div><div class="val">{{ genInfo(current).generated }} / {{ genInfo(current).planned }} 条</div></div>
                <div class="sw-field"><div class="label">路线版本</div><div class="val">{{ current.routeVersion }} · {{ metaOf(current).routeNote || '起终点完整' }}</div></div>
                <div class="sw-field"><div class="label">生成状态判定</div><div class="val">{{ genInfo(current).state.label }}</div></div>
              </div>
              <div class="sw-note">{{ genInfo(current).state.basis }}；状态机 草稿 draft → 执行中 active → 已变更 changed / 暂停 paused / 到期 expired。</div>
            </div>
            <div class="sw-drawer-sec">
              <div class="st">检查项与执行设备（版本快照，只读）</div>
              <div class="sw-tag-row"><el-tag v-for="c in planChecks(current)" :key="c" size="small" effect="plain">{{ checkItemByCode(c) ? checkItemByCode(c).name : c }}</el-tag><span v-if="!planChecks(current).length" class="muted">未绑定检查项</span></div>
              <div class="sw-tag-row" style="margin-top:6px"><el-tag v-for="d in current.deviceIds" :key="d" size="small" type="info">{{ deviceName(d) }}</el-tag><span v-if="!current.deviceIds.length" class="muted">未指定执行设备</span></div>
            </div>
            <div class="sw-actions">
              <el-tooltip :disabled="can('plan.change') || current.status === 'expired'" :content="current.status === 'expired' ? '已到期计划不可变更' : permTip('plan.change')" placement="top"><span><el-button size="small" type="primary" :disabled="!can('plan.change') || current.status === 'expired'" @click="openChange(current)">发起变更</el-button></span></el-tooltip>
              <el-button size="small" @click="tab = 'version'">查看版本</el-button><span class="muted">变更只影响未执行任务；已执行任务保留原版本依据，不追溯改写。</span>
            </div>
          </el-tab-pane>
          <el-tab-pane :label="'频率展开（' + drawerDates.length + '）'" name="dates">
            <div class="sw-note">按「起始日 + 频次 + 窗口」展开到具体作业日，应生成时间取窗口起点；平台记录取该日实际生成任务的下达时间。</div>
            <div class="pi-dates">
              <div v-for="(d, i) in drawerDates" :key="d.at" class="pi-date-line"><span class="no">{{ i + 1 }}</span><span class="dt">{{ fmtDate(d.at) }}</span><span class="tm">应生成 {{ fmtDateTime(d.expect) }}</span><span class="rec">{{ d.task ? '平台 ' + fmtDateTime(d.task.issuedAt) : '平台未生成' }}</span><span class="st"><el-tag size="small" :type="d.task ? 'success' : 'info'">{{ d.task ? '已生成' : '未生成' }}</el-tag></span></div>
            </div>
            <div class="sw-note">单次计划只展开 1 个作业日；月末不足一个周期不额外生成；节假日按业务要求不跳过。</div>
          </el-tab-pane>
          <el-tab-pane :label="'版本与变更（' + versionsOf(current).length + '）'" name="version">
            <div class="sw-timeline">
              <div v-for="(v, i) in versionsDesc" :key="v.version" class="sw-tl-item" :class="{ done: i === 0 }">
                <div class="h"><b>{{ v.version }}</b> · {{ fmtDateTime(v.at) }} · {{ v.by }}<span v-if="i === 0" class="pl-cur">当前版本</span></div>
                <div class="t">{{ v.reason }}</div>
                <div class="sw-field-grid three" style="margin-top:8px">
                  <div class="sw-field"><div class="label">频次 / 时段</div><div class="val">{{ v.snapshot.frequencyText }} · {{ v.snapshot.window }}</div></div><div class="sw-field"><div class="label">责任人 / 设备</div><div class="val">{{ v.snapshot.owner }} · {{ v.snapshot.deviceText }}</div></div>
                  <div class="sw-field"><div class="label">有效期 / 影响任务</div><div class="val">{{ v.snapshot.rangeText }} · {{ v.affected }} 条（{{ v.syncOpen ? '已同步未执行任务' : '仅新任务生效' }}）</div></div>
                </div>
              </div>
            </div>
            <div class="sw-note">版本快照只读；重新启用已失效计划须新建计划，不覆盖历史版本。</div>
          </el-tab-pane>
          <el-tab-pane :label="'关联任务（' + drawerTasks.length + '）'" name="tasks">
            <el-table :data="drawerTasks" height="360" size="small" stripe>
              <el-table-column prop="id" label="任务号" width="158" />
              <el-table-column label="作业日" width="104"><template #default="{ row }">{{ fmtDate(row.workDate) }}</template></el-table-column>
              <el-table-column label="计划/路线" width="108"><template #default="{ row }">{{ row.planVersion }} / {{ row.routeVersion }}</template></el-table-column>
              <el-table-column prop="owner" label="责任人" width="88" />
              <el-table-column label="设备" min-width="140"><template #default="{ row }">{{ deviceName(row.deviceId) }}</template></el-table-column>
              <el-table-column label="状态" width="90"><template #default="{ row }"><el-tag size="small" :type="dictTone('taskStatus', row.status)">{{ dictLabel('taskStatus', row.status) }}</el-tag></template></el-table-column>
              <el-table-column label="应生成 / 平台下达" min-width="196"><template #default="{ row }"><div>{{ fmtDateTime(row.expectedAt || windowStartAt(row.workDate, current.window)) }}</div><div class="muted">{{ fmtDateTime(row.issuedAt) }}</div></template></el-table-column>
              <el-table-column label="签收" width="138"><template #default="{ row }">{{ row.signedAt ? fmtDateTime(row.signedAt) : '未签收' }}</template></el-table-column>
              <template #empty><div class="sw-empty">该计划尚未生成任务。</div></template>
            </el-table>
            <div class="sw-note">已执行任务保留原依据；变更后未执行任务可按新版本重新下达，重复提交沿用既有任务号。</div>
          </el-tab-pane>
        </el-tabs>
      </template>
    </el-drawer>
    <!-- 新建计划三步向导：基本信息 → 路线与检查项 → 任务预览 -->
    <el-dialog v-model="wizardOpen" title="新建航道养护巡查计划（基本信息 → 路线与检查项 → 任务预览）" width="1180px" top="4vh" destroy-on-close>
      <div class="pi-steps pl-steps">
        <template v-for="(s, i) in STEPS" :key="s">
          <div class="pi-step" :class="{ on: step === i + 1, done: step > i + 1 }"><span class="no">{{ i + 1 }}</span><span>{{ s }}</span></div>
          <div v-if="i < STEPS.length - 1" class="pi-step-line" :class="{ done: step > i + 1 }"></div>
        </template>
      </div>

      <!-- 第一步：基本信息（右侧即时试算拟执行日期） -->
      <div v-show="step === 1" class="pl-step-body">
        <div class="pl-basic">
          <div class="pl-basic-form">
            <el-form label-width="92px" size="small">
              <div class="sw-field-grid two">
                <el-form-item label="计划名称" required><el-input v-model="wf.name" placeholder="例如：2026 年 12 月秀英航道巡查计划" /></el-form-item>
                <el-form-item label="台账分类" required><el-select v-model="wf.category" style="width:100%"><el-option v-for="c in PLAN_CATEGORIES" :key="c.value" :label="c.label" :value="c.value" /></el-select></el-form-item>
                <el-form-item label="计划类型" required><el-select v-model="wf.kind" style="width:100%" @change="onKindChange"><el-option v-for="o in dictOptions('planKind')" :key="o.value" :label="o.label" :value="o.value" /></el-select></el-form-item>
                <el-form-item label="有效期" required><div class="pl-range"><el-date-picker v-model="wf.startDate" type="date" placeholder="开始日期" style="width:100%" /><span class="muted">至</span><el-date-picker v-model="wf.endDate" type="date" placeholder="结束日期" style="width:100%" /></div></el-form-item>
                <el-form-item label="生成频次" :required="wf.kind === 'cycle'"><el-select v-model="wf.frequency" :disabled="wf.kind === 'once'" style="width:100%"><el-option v-for="o in frequencyOptions" :key="o.value" :label="o.label" :value="o.value" /></el-select></el-form-item>
                <el-form-item label="作业时段" required><el-select v-model="wf.window" style="width:100%"><el-option v-for="w in WINDOW_OPTIONS" :key="w" :label="w" :value="w" /></el-select></el-form-item>
                <el-form-item label="适用航段" required><el-select v-model="wf.segId" style="width:100%" @change="onSegChange"><el-option v-for="s in SEGMENTS" :key="s.id" :label="segName(s.id)" :value="s.id" /></el-select></el-form-item>
                <el-form-item label="责任单位"><el-select v-model="wf.unitId" style="width:100%"><el-option v-for="u in UNITS" :key="u.id" :label="u.name" :value="u.id" /></el-select></el-form-item>
                <el-form-item label="上级任务引用"><el-select v-model="wf.refTask" clearable style="width:100%"><el-option v-for="o in REF_TASK_OPTIONS" :key="o.value" :label="o.label" :value="o.value" /></el-select></el-form-item>
                <el-form-item label="责任人" required><el-select v-model="wf.owner" style="width:100%"><el-option v-for="o in OWNER_OPTIONS" :key="o.value" :label="o.label" :value="o.value" /></el-select></el-form-item>
                <el-form-item label="责任班组"><div class="pl-static">{{ ownerTeam }} <span class="muted">（随责任人带出，可调整排班）</span></div></el-form-item>
                <el-form-item label="执行设备" required><el-select v-model="wf.deviceIds" multiple collapse-tags style="width:100%"><el-option v-for="d in DEVICE_ROWS" :key="d.id" :label="d.name" :value="d.id" :disabled="d.status !== 'inUse'"><span>{{ d.name }}</span><span class="muted">{{ dictLabel('deviceStatus', d.status) }}</span></el-option></el-select></el-form-item>
              </div>
              <el-form-item label="巡查对象" required><el-select v-model="wf.objectIds" multiple collapse-tags style="width:100%" @change="onObjectsChange"><el-option v-for="o in segObjects" :key="o.id" :label="o.name + '（' + o.mile + '）'" :value="o.id" /></el-select></el-form-item>
              <el-form-item label="巡查内容" required><el-select v-model="wf.content" filterable allow-create default-first-option style="width:100%"><el-option v-for="c in CONTENT_OPTIONS" :key="c" :label="c" :value="c" /></el-select></el-form-item>
              <el-form-item label="检查项" required><el-checkbox-group v-model="wf.checkCodes" class="pl-checks"><el-checkbox v-for="c in CHECK_ITEM_LIB" :key="c.code" :label="c.code">{{ c.name }}</el-checkbox></el-checkbox-group></el-form-item>
            </el-form>
            <div class="sw-note">选择单次或周期后填写作业时段、对象、检查内容与责任人；右侧按「起始日 + 频次 + 时段」即时试算拟执行日期。引用上级养护任务后继承航段与巡查内容，仍可手工调整。</div>
          </div>
          <div class="pl-basic-dates">
            <div class="sw-panel-head"><div class="t">拟执行日期（{{ wDates.length }} 次）</div><div class="sp muted">时段 {{ wf.window }}</div></div>
            <div v-if="!wDates.length" class="sw-empty">先填写有效期，右侧即按频次试算作业日。</div>
            <div v-else class="pi-dates"><div v-for="(d, i) in wDates" :key="d" class="pi-date-line"><span class="no">{{ i + 1 }}</span><span class="dt">{{ fmtDate(d) }}</span><span class="tm">星期{{ WEEK[new Date(d).getDay()] }}</span><span class="rec">{{ wf.window.split('-')[0] }} 生成</span></div></div>
            <div class="sw-note">周期计划按「起始日 + 频次」展开，跨月与跨年连续计算；单次计划只生成 1 个作业日。</div>
          </div>
        </div>
      </div>

      <!-- 第二步：路线与检查项 -->
      <div v-show="step === 2" class="pl-step-body">
        <div class="pl-route">
          <div class="pl-route-side">
            <div class="sw-panel-head"><div class="t">点位顺序（{{ wf.points.length }} 个）</div><div class="sp muted">{{ routeDistanceText }}</div></div>
            <el-select v-model="archivePick" size="small" filterable placeholder="从航标档案选择点位" style="width:100%;margin-bottom:6px" @change="pickArchive">
              <el-option v-for="o in archiveOptions" :key="o.id" :label="o.name + '（' + o.mile + '）'" :value="o.id" />
            </el-select>
            <div class="pl-point-tools">
              <el-button size="small" :type="pickMode ? 'primary' : 'default'" @click="togglePick">{{ pickMode ? '点选中…（再点取消）' : '地图点选' }}</el-button>
              <el-button size="small" @click="genRoute">生成路线</el-button>
              <el-button size="small" :disabled="!wf.points.length" @click="saveRoute">{{ wf.routeSaved ? wf.routeVersion + ' 已保存' : '保存版本' }}</el-button>
            </div>
            <div v-if="!wf.points.length" class="sw-empty">尚未添加点位；可从航标档案选择，或直接在地图上点选。</div>
            <div v-else class="pl-points">
              <div v-for="(p, i) in wf.points" :key="p.key" class="pl-point" :class="{ on: focusKey === p.key }" @click="focusPoint(p)">
                <span class="no">{{ i + 1 }}</span>
                <div class="body">
                  <div class="nm">{{ p.name }}<el-tag v-if="p.keyPoint" size="small" type="warning" effect="plain" style="margin-left:6px">重点</el-tag></div>
                  <div class="muted">{{ p.sourceLabel }} · {{ p.mile || latText(p) }}</div>
                  <div class="sw-tag-row"><el-tag v-for="c in p.checkCodes" :key="c" size="small" effect="plain">{{ checkName(c) }}</el-tag><span v-if="!p.checkCodes.length" class="muted">未绑定检查项</span></div>
                </div>
                <div class="ops">
                  <el-button link size="small" :disabled="i === 0" @click.stop="movePoint(i, -1)">上移</el-button>
                  <el-button link size="small" :disabled="i === wf.points.length - 1" @click.stop="movePoint(i, 1)">下移</el-button>
                  <el-button link size="small" @click.stop="openBind(p)">绑定</el-button>
                  <el-button link size="small" type="danger" @click.stop="removePoint(i)">移除</el-button>
                </div>
              </div>
            </div>
            <div class="sw-note">点位顺序即巡查顺序；重点检查点需绑定至少 1 个检查项；保存版本后才可进入任务预览。</div>
          </div>
          <div class="pl-route-map">
            <div ref="routeMapEl" class="pl-map"></div>
            <div class="pl-map-legend"><span><i class="bd"></i>航段边界</span><span><i class="rt"></i>候选路线</span><span><i class="bad"></i>断开区段</span><span><i class="kp"></i>重点检查点</span></div>
          </div>
        </div>
        <div v-if="wf.routeIssues.length" class="sw-banner warn">
          <div><div>路线校验发现 {{ wf.routeIssues.length }} 处问题，已标出具体区段，调整点位后重新生成：</div><div v-for="is in wf.routeIssues" :key="is.text" class="muted">· {{ is.text }}</div></div>
        </div>
        <div v-else-if="wf.routeDrawn" class="sw-banner ok"><div>候选路线已生成：{{ wf.points.length }} 个点位按序连通，{{ routeDistanceText }}，未发现断开区段。</div></div>
        <div class="sw-note">航段边界、起终点与编号途经点按电子航道图图层绘制；缺少图层或点位不连通时标出具体区段并允许调整后重算。点位顺序与检查项绑定关系随路线版本一并保存。</div>
      </div>

      <!-- 第三步：任务预览与下达 -->
      <div v-show="step === 3" class="pl-step-body">
        <template v-if="!publishResult.length">
          <div class="pl-summary">
            <div class="sw-field"><div class="label">计划名称</div><div class="val">{{ wf.name || '未填写' }}</div></div>
            <div class="sw-field"><div class="label">分类 / 类型</div><div class="val">{{ catText(wf.category) }} · {{ dictLabel('planKind', wf.kind) }}</div></div>
            <div class="sw-field"><div class="label">有效期 / 频次</div><div class="val">{{ fmtDate(tsOf(wf.startDate)) }} ~ {{ fmtDate(tsOf(wf.endDate)) }} · {{ dictLabel('frequency', wDates.length ? (wf.kind === 'once' ? 'once' : wf.frequency) : 'once') }}</div></div>
            <div class="sw-field"><div class="label">责任人 / 班组</div><div class="val">{{ wf.owner }} · {{ ownerTeam }}</div></div>
            <div class="sw-field"><div class="label">执行设备</div><div class="val">{{ deviceText(wf.deviceIds) }}</div></div>
            <div class="sw-field"><div class="label">路线版本</div><div class="val">{{ wf.routeSaved ? wf.routeVersion + '（' + wf.points.length + ' 个点位）' : '未保存' }}</div></div>
            <div class="sw-field"><div class="label">巡查对象 / 检查项</div><div class="val">{{ wf.objectIds.length }} 个对象 · {{ wf.checkCodes.length }} 项检查</div></div>
            <div class="sw-field"><div class="label">任务次数 / 冲突</div><div class="val">{{ wPreview.length }} 次 · {{ wConflicts.length }} 条冲突</div></div>
          </div>
          <div class="sw-panel-head" style="margin:6px 0"><div class="t">任务预生成（{{ wPreview.length }} 次）</div><div class="sp muted">按作业日轮换设备；冲突行显示原因并可逐条调整</div></div>
          <el-table :data="wPreview" size="small" height="270" stripe>
            <el-table-column prop="index" label="#" width="46" />
            <el-table-column label="日期" width="104"><template #default="{ row }">{{ fmtDate(row.workDate) }}</template></el-table-column>
            <el-table-column prop="owner" label="责任人" width="88" />
            <el-table-column label="执行设备" min-width="160"><template #default="{ row }">{{ row.deviceText }}</template></el-table-column>
            <el-table-column label="路线版本" width="104"><template #default="{ row }">{{ row.routeLabel }}</template></el-table-column>
            <el-table-column label="应生成时间" min-width="150"><template #default="{ row }">{{ fmtDateTime(windowStartAt(row.workDate, wf.window)) }}</template></el-table-column>
            <el-table-column label="冲突原因" min-width="150"><template #default="{ row }"><el-tag size="small" :type="row.conflict ? 'warning' : 'success'">{{ row.conflict || '无' }}</el-tag></template></el-table-column>
            <el-table-column label="操作" width="84"><template #default="{ row }"><el-button link type="primary" size="small" :disabled="!row.conflict" @click="openAdjust(row)">调整</el-button></template></el-table-column>
            <template #empty><div class="sw-empty">尚未选择有效期，无法预生成任务。</div></template>
          </el-table>
          <div class="sw-note">设备占用判定：设备维护中或同一作业日已被其他未完成任务占用即冲突；责任人排班按外业排班（5.2.1.7）联动校验；冲突未清零不允许「生成并下达」，可先保存草稿。</div>
        </template>
        <template v-else>
          <div class="sw-banner ok"><div>已生成并下达 {{ publishResult.length }} 条任务（{{ publishResult[0].id }} 等）；任务号、下达与签收状态逐条对应，签收由外业接收后回写。</div></div>
          <el-table :data="publishResult" size="small" height="300" stripe>
            <el-table-column prop="id" label="任务号" width="170" />
            <el-table-column label="作业日" width="108"><template #default="{ row }">{{ fmtDate(row.workDate) }}</template></el-table-column>
            <el-table-column prop="owner" label="责任人" width="88" />
            <el-table-column label="执行设备" min-width="150"><template #default="{ row }">{{ deviceName(row.deviceId) }}</template></el-table-column>
            <el-table-column prop="routeVersion" label="路线版本" width="96" />
            <el-table-column label="下达时间" min-width="160"><template #default="{ row }">{{ fmtDateTime(row.issuedAt) }}</template></el-table-column>
            <el-table-column label="签收状态" width="120"><template #default="{ row }"><el-tag size="small" :type="row.signedAt ? 'success' : 'info'">{{ row.signedAt ? '已签收' : '待签收' }}</el-tag></template></el-table-column>
          </el-table>
          <div class="sw-note">任务号按「作业日 + 计划序号」生成；重复提交沿用既有任务号；草稿保存不生成任务。</div>
        </template>
      </div>

      <template #footer>
        <div class="pl-dialog-foot">
          <span class="muted">「保存草稿」不生成任务；「生成并下达」按频次逐次下发。</span>
          <div class="sw-actions">
            <el-button size="small" @click="closeWizard">{{ publishResult.length ? '关闭' : '取消' }}</el-button>
            <el-button v-if="!publishResult.length && step > 1" size="small" @click="step -= 1">上一步</el-button>
            <el-button v-if="!publishResult.length && step < 3" size="small" type="primary" @click="nextStep">下一步</el-button>
            <template v-if="!publishResult.length && step === 3">
              <el-tooltip :disabled="can('plan.edit')" :content="permTip('plan.edit')" placement="top"><span><el-button size="small" :disabled="!can('plan.edit')" @click="saveDraft">保存草稿</el-button></span></el-tooltip>
              <el-tooltip :disabled="can('plan.publish')" :content="permTip('plan.publish')" placement="top"><span><el-button size="small" type="primary" :disabled="!can('plan.publish')" @click="publishPlan">生成并下达</el-button></span></el-tooltip>
            </template>
            <el-button v-if="publishResult.length" size="small" type="primary" @click="closeWizard">完成</el-button>
          </div>
        </div>
      </template>
    </el-dialog>

    <!-- 调整任务执行资源 -->
    <el-dialog v-model="adjustOpen" title="调整任务执行资源" width="520px" append-to-body>
      <el-form label-width="88px" size="small">
        <el-form-item label="作业日"><span class="sw-strong">{{ adjustTarget ? fmtDate(adjustTarget.workDate) : '' }}</span></el-form-item>
        <el-form-item label="执行设备"><el-select v-model="adjustForm.deviceId" style="width:100%"><el-option v-for="d in DEVICE_ROWS" :key="d.id" :label="d.name + ' · ' + dictLabel('deviceStatus', d.status)" :value="d.id" :disabled="d.status !== 'inUse'" /></el-select></el-form-item>
        <el-form-item label="责任人"><el-select v-model="adjustForm.owner" style="width:100%"><el-option v-for="o in OWNER_OPTIONS" :key="o.value" :label="o.label" :value="o.value" /></el-select></el-form-item>
        <el-form-item label="冲突原因"><span class="muted">{{ adjustTarget ? (adjustTarget.conflict || '无') : '' }}</span></el-form-item>
      </el-form>
      <template #footer><el-button size="small" @click="adjustOpen = false">取消</el-button><el-button size="small" type="primary" @click="applyAdjust">确定调整</el-button></template>
    </el-dialog>

    <!-- 绑定检查项 -->
    <el-dialog v-model="bindOpen" title="绑定检查项" width="520px" append-to-body>
      <div class="muted" style="margin-bottom:8px">{{ bindTarget ? bindTarget.name + (bindTarget.mile ? '（' + bindTarget.mile + '）' : '') : '' }}</div>
      <el-checkbox-group v-model="bindForm.checkCodes" class="pl-checks"><el-checkbox v-for="c in CHECK_ITEM_LIB" :key="c.code" :label="c.code">{{ c.name }}</el-checkbox></el-checkbox-group>
      <template #footer><el-button size="small" @click="bindOpen = false">取消</el-button><el-button size="small" type="primary" @click="applyBind">保存</el-button></template>
    </el-dialog>

    <!-- 计划变更：前后版本对比 -->
    <el-dialog v-model="changeOpen" title="计划变更" width="860px" destroy-on-close>
      <template v-if="changePlan">
        <div class="sw-banner info"><div><div>{{ changePlan.id }} · {{ changePlan.name }}</div><div class="muted">当前版本 {{ changePlan.version }} → 变更后 {{ nextVerPreview }}；影响未执行任务 {{ changeTasks.length }} 条，已执行任务保留原依据。</div></div></div>
        <el-form label-width="92px" size="small" style="margin-top:12px">
          <div class="sw-field-grid three">
            <el-form-item label="频次"><el-select v-model="changeForm.frequency" style="width:100%"><el-option v-for="o in dictOptions('frequency')" :key="o.value" :label="o.label" :value="o.value" /></el-select></el-form-item>
            <el-form-item label="作业时段"><el-select v-model="changeForm.window" style="width:100%"><el-option v-for="w in WINDOW_OPTIONS" :key="w" :label="w" :value="w" /></el-select></el-form-item>
            <el-form-item label="有效期止"><el-date-picker v-model="changeForm.endDate" type="date" style="width:100%" /></el-form-item>
          </div>
          <el-form-item label="责任人"><el-select v-model="changeForm.owner" style="width:100%"><el-option v-for="o in OWNER_OPTIONS" :key="o.value" :label="o.label" :value="o.value" /></el-select></el-form-item>
          <el-form-item label="执行设备"><el-select v-model="changeForm.deviceIds" multiple collapse-tags style="width:100%"><el-option v-for="d in DEVICE_ROWS" :key="d.id" :label="d.name" :value="d.id" :disabled="d.status !== 'inUse'">{{ d.name }} · {{ dictLabel('deviceStatus', d.status) }}</el-option></el-select></el-form-item>
          <el-form-item label="变更说明" required><el-input v-model="changeForm.reason" type="textarea" :rows="2" placeholder="写明变更原因、影响范围与同步方式" /></el-form-item>
        </el-form>
        <div class="sw-panel-head" style="margin-bottom:6px"><div class="t">前后版本对比</div><div class="sp"><span class="muted">高亮为发生变化的字段</span></div></div>
        <div class="pl-diff"><div v-for="d in changeDiff" :key="d.label" class="pl-diff-line" :class="{ changed: d.changed }"><span class="k">{{ d.label }}</span><span class="before">{{ d.before }}</span><span class="arrow">→</span><span class="after">{{ d.after }}</span></div></div>
        <div v-if="!changeDirty" class="sw-note">当前未修改任何字段，提交变更要求至少一项差异。</div>
        <div v-if="changeTasks.length" class="sw-drawer-sec">
          <div class="st">勾选适用的未执行任务（{{ changeForm.taskIds.length }} / {{ changeTasks.length }}）</div>
          <el-checkbox class="pl-pick-all" :model-value="changeAllPicked" :indeterminate="changeForm.taskIds.length > 0 && !changeAllPicked" @change="toggleAllChangeTasks">全选未执行任务</el-checkbox>
          <div v-for="t in changeTasks" :key="t.id" class="pl-affected">
            <el-checkbox v-model="changeForm.taskIds" :label="t.id"><span class="sw-mono">{{ t.id }}</span></el-checkbox>
            <span>{{ fmtDate(t.workDate) }}</span><span class="muted">{{ t.planVersion }} / {{ t.routeVersion }}</span>
            <el-tag size="small" :type="dictTone('taskStatus', t.status)">{{ dictLabel('taskStatus', t.status) }}</el-tag>
          </div>
        </div>
        <div class="sw-note">变更后计划状态转为「已变更」；不改航段与对象时不重算路线，只影响未执行任务的执行资源。</div>
      </template>
      <template #footer>
        <el-button size="small" @click="changeOpen = false">取消</el-button>
        <el-tooltip :disabled="can('plan.change')" :content="permTip('plan.change')" placement="top"><span><el-button size="small" type="primary" :disabled="!can('plan.change')" @click="submitChange">提交变更</el-button></span></el-tooltip>
      </template>
    </el-dialog>
  </div>
</template>


<script setup>
// 航道养护巡查计划编制台账：分类台账、频率展开、三步编制（基本信息 / 路线与检查项 / 任务预览）、版本变更、任务日历与逾期看板
// 分节：基础状态 → 筛选 → KPI → 生成状态 → 抽屉 → 日历 → 看板 → 三步编制 → 路线编辑 → 任务预览 → 变更
import { computed, ref, nextTick, watch, onBeforeUnmount } from 'vue'
import { ElMessage } from 'element-plus'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import {
  SAMPLE_TAG, TODAY, DAY, dayOffset, fmtDate, fmtTime, fmtDateTime, fmtMonth, dueText,
  UNITS, unitName, SEGMENTS, segmentById, segName, segShort, OBJECTS,
  dictOptions, dictLabel, dictTone, ROLES, hasPerm, permTip,
  DEVICE_ROWS, deviceById, deviceName, PLAN_ROWS, planById, planName,
  TASK_ROWS, tasksOfPlan, CHECK_ITEM_LIB, checkItemByCode, MAP_TILE, MAP_TILE_OPT
} from '../mock/patrol-common.js'
import {
  PLAN_CATEGORIES, PLAN_CATEGORY_LABEL, PLAN_CATEGORY_TONE, PLAN_EXTRA_ROWS, PLAN_META, PLAN_VERSIONS,
  PLAN_HEALTH, PLAN_HEALTH_KINDS, OWNER_OPTIONS, WINDOW_OPTIONS, CONTENT_OPTIONS, REF_TASK_OPTIONS,
  expandDates, nextDates, windowStartAt, planPlatformAt, planCategory, planCompiledBy, planChecks
} from '../mock/patrol-plan.js'

// ---------------------------------------------------------------- 基础状态与权限
const role = ref('planAdmin')
const roleLabel = computed(() => (ROLES.find((r) => r.value === role.value) || {}).label || '—')
const can = (perm) => hasPerm(role.value, perm)
const STEPS = ['基本信息', '路线与检查项', '任务预览']
const WEEK = ['日', '一', '二', '三', '四', '五', '六']
const rows = ref([...PLAN_ROWS, ...PLAN_EXTRA_ROWS].map((p) => ({ ...p })))
const localTasks = ref([])
const localVersions = ref({})
const viewMode = ref('list')
const kpiFilter = ref('')
const fCategory = ref('')
const fRange = ref('month')
const fUnit = ref('')
const fSeg = ref('')
const fFreq = ref('')
const fStatus = ref('')
const fOwner = ref('')
const kw = ref('')
const categoryTabs = [{ value: '', label: '全部台账' }, ...PLAN_CATEGORIES]
const catLabel = (p) => PLAN_CATEGORY_LABEL(planCategory(p))
const catTone = (p) => PLAN_CATEGORY_TONE(planCategory(p))
const catText = (v) => PLAN_CATEGORY_LABEL(v)
const metaOf = (p) => PLAN_META[p.id] || {}
const tagType = (tone) => (tone === 'bad' ? 'danger' : tone === 'warn' ? 'warning' : tone === 'ok' ? 'success' : 'info')
const warn = (msg) => { ElMessage.warning(msg); return false }

// ---------------------------------------------------------------- 台账合并与筛选
const monthStart = computed(() => new Date(new Date(TODAY).getFullYear(), new Date(TODAY).getMonth(), 1).getTime())
const monthEnd = computed(() => new Date(new Date(TODAY).getFullYear(), new Date(TODAY).getMonth() + 1, 0, 23, 59, 59).getTime())
const filtered = computed(() => {
  const key = kw.value.trim()
  return rows.value.filter((p) => {
    if (fRange.value === 'month' && !(p.startDate <= monthEnd.value && p.endDate >= monthStart.value)) return false
    if (fCategory.value && planCategory(p) !== fCategory.value) return false
    if (kpiFilter.value === 'active' && !(p.status === 'active' || p.status === 'changed')) return false
    if (kpiFilter.value && kpiFilter.value !== 'active' && p.status !== kpiFilter.value) return false
    if (fUnit.value && p.unitId !== fUnit.value) return false
    if (fSeg.value && p.segId !== fSeg.value) return false
    if (fFreq.value && p.frequency !== fFreq.value) return false
    if (fStatus.value && p.status !== fStatus.value) return false
    if (fOwner.value && p.owner !== fOwner.value) return false
    if (key && (p.id + p.name + (p.refTask || '') + (metaOf(p).parentRef || '')).indexOf(key) < 0) return false
    return true
  })
})
const activeCount = computed(() => rows.value.filter((p) => p.status === 'active' || p.status === 'changed').length)
const totalGenerated = computed(() => rows.value.reduce((n, p) => n + allTasksOfPlan(p.id).length, 0))
const toggleKpi = (key) => { kpiFilter.value = kpiFilter.value === key ? '' : key }
const resetFilter = () => { kpiFilter.value = ''; fCategory.value = ''; fRange.value = 'month'; fUnit.value = ''; fSeg.value = ''; fFreq.value = ''; fStatus.value = ''; fOwner.value = ''; kw.value = '' }
const reload = () => { rows.value = [...PLAN_ROWS, ...PLAN_EXTRA_ROWS].map((p) => ({ ...p })); localTasks.value = []; localVersions.value = {}; ElMessage.success('台账已刷新（样例数据）') }

// ---------------------------------------------------------------- KPI（点击过滤）
const countCat = (v) => rows.value.filter((p) => planCategory(p) === v).length
const kpis = computed(() => [
  { key: '', label: '计划总数', value: rows.value.length, tone: 'info', foot: '年度 ' + countCat('annual') + ' · 周期 ' + countCat('cycle') + ' · 普查 ' + countCat('survey') },
  { key: 'active', label: '执行中', value: activeCount.value, tone: 'ok', foot: '含已变更待核对 ' + rows.value.filter((p) => p.status === 'changed').length + ' 条' },
  { key: 'draft', label: '待发布草稿', value: rows.value.filter((p) => p.status === 'draft').length, tone: 'warn', foot: '草稿不生成任务' },
  { key: 'paused', label: '已暂停生成', value: rows.value.filter((p) => p.status === 'paused').length, tone: 'mute', foot: '已下达任务不受影响' },
  { key: 'expired', label: '已到期失效', value: rows.value.filter((p) => p.status === 'expired').length, tone: 'bad', foot: '历史任务与版本保留' }
])

// ---------------------------------------------------------------- 任务计数与生成状态
const allTasksOfPlan = (planId) => localTasks.value.filter((t) => t.planId === planId).concat(tasksOfPlan(planId))
const genState = (p) => {
  if (p.status === 'draft') return { label: '未生成', tone: 'info', basis: '草稿不产生任务，发布后才按频次生成' }
  if (p.status === 'paused') return { label: '暂停生成', tone: 'warn', basis: '暂停期间不生成新任务，已下达任务继续执行' }
  if (p.status === 'expired') return { label: '已停止生成', tone: 'mute', basis: '有效期已结束，不再生成，历史任务保留' }
  if (p.nextRunAt && p.nextRunAt < Date.now()) return { label: '逾期未生成', tone: 'bad', basis: '应生成时间已过，平台无对应生成记录' }
  return { label: '按期生成', tone: 'ok', basis: '平台记录时间不晚于应生成时间' }
}
const genInfo = (p) => {
  const list = allTasksOfPlan(p.id)
  return { generated: list.length, planned: p.taskCount || 0,
    issued: list.filter((t) => t.status === 'issued' || t.status === 'signed').length,
    draft: list.filter((t) => t.status === 'draft').length,
    done: list.filter((t) => t.status === 'done').length, state: genState(p) }
}
const nextRunText = (p) => {
  if (p.status === 'draft') return '发布后生成'
  if (p.status === 'paused') return '暂停生成中'
  if (p.status === 'expired') return '已停止生成'
  return p.nextRunAt ? fmtDateTime(p.nextRunAt) + '（' + dueText(p.nextRunAt) + '）' : '无后续生成'
}
const platformGap = (p) => { const at = planPlatformAt(p); return at && p.createdAt ? Math.max(1, Math.round((at - p.createdAt) / 60000)) : 0 }
const objectCount = (p) => String(p.objects || '').split(',').filter(Boolean).length
const rowOf = (id) => rows.value.find((p) => p.id === id)
const freqOf = (id) => { const p = rowOf(id); return p ? dictLabel('frequency', p.frequency) : '—' }
const planNameOf = (id) => { const p = rowOf(id); return p ? p.name : (planById(id) ? planName(id) : id) }
const deviceText = (ids) => {
  const arr = (ids || []).map((id) => deviceName(id)).filter(Boolean)
  return arr.length > 2 ? arr.slice(0, 2).join('、') + ' 等 ' + arr.length + ' 台' : (arr.join('、') || '未指定')
}
const overdueDays = (ts) => (ts ? Math.max(1, Math.ceil((TODAY - ts) / DAY)) : 0)

// ---------------------------------------------------------------- 详情抽屉
const drawerOpen = ref(false); const currentId = ref(''); const tab = ref('basic')
const current = computed(() => rowOf(currentId.value) || null)
const openRow = (row) => openDrawer(row, 'basic')
const openDrawer = (row, which) => { currentId.value = row.id; tab.value = which || 'basic'; drawerOpen.value = true }
const openDrawerById = (id, which) => { const p = rowOf(id); if (p) openDrawer(p, which) }
const dateLines = (p, max) => {
  if (!p) return []
  const from = p.status === 'expired' ? new Date(p.startDate).getTime() : TODAY
  return nextDates(p.startDate, p.endDate, p.frequency, from, max).map((at) => {
    const key = fmtDate(at)
    return { at, expect: windowStartAt(at, p.window), task: allTasksOfPlan(p.id).find((t) => fmtDate(t.workDate) === key) }
  })
}
const drawerDates = computed(() => dateLines(current.value, 16))
const drawerTasks = computed(() => (current.value ? allTasksOfPlan(current.value.id) : []))
const versionsOf = (p) => (p ? (PLAN_VERSIONS[p.id] || []).concat(localVersions.value[p.id] || []) : [])
const versionsDesc = computed(() => (current.value ? versionsOf(current.value).slice().reverse() : []))

// ---------------------------------------------------------------- 日历视图
const calCursor = ref(new Date(new Date(TODAY).getFullYear(), new Date(TODAY).getMonth(), 1).getTime())
const calSel = ref(TODAY)
const calFocusId = ref('')
const calTitle = computed(() => fmtMonth(calCursor.value))
const isSel = (ts) => fmtDate(ts) === fmtDate(calSel.value)
const scheduleByDay = computed(() => {
  const map = {}
  const d = new Date(calCursor.value)
  const from = new Date(d.getFullYear(), d.getMonth(), 1).getTime()
  const to = new Date(d.getFullYear(), d.getMonth() + 1, 0, 23, 59, 59).getTime()
  filtered.value.forEach((p) => {
    expandDates(p.startDate, p.endDate, p.frequency, 90).forEach((at) => {
      if (at < from || at > to) return
      const key = fmtDate(at)
      const task = allTasksOfPlan(p.id).find((t) => fmtDate(t.workDate) === key)
      if (!map[key]) map[key] = []
      map[key].push({ planId: p.id, at, expect: windowStartAt(at, p.window), task })
    })
  })
  return map
})
const calCells = computed(() => {
  const d = new Date(calCursor.value)
  const lead = new Date(d.getFullYear(), d.getMonth(), 1).getDay()
  const dim = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate()
  const cells = []
  for (let i = 0; i < lead; i += 1) cells.push({ key: 'b' + i, ts: 0, day: 0, items: [] })
  for (let day = 1; day <= dim; day += 1) {
    const ts = new Date(d.getFullYear(), d.getMonth(), day).getTime()
    cells.push({ key: 'd' + day, ts, day, items: scheduleByDay.value[fmtDate(ts)] || [] })
  }
  while (cells.length % 7 !== 0) cells.push({ key: 'e' + cells.length, ts: 0, day: 0, items: [] })
  return cells
})
const calDayItems = computed(() => scheduleByDay.value[fmtDate(calSel.value)] || [])
const calDayIssued = computed(() => calDayItems.value.filter((i) => i.task).length)
const calSelText = computed(() => fmtDate(calSel.value) + ' 星期' + WEEK[new Date(calSel.value).getDay()])
const calFocus = computed(() => rowOf(calFocusId.value) || filtered.value[0] || null)
const focusDates = computed(() => dateLines(calFocus.value, 12))
const selectDay = (ts) => {
  calSel.value = ts
  const items = scheduleByDay.value[fmtDate(ts)] || []
  if (items.length) calFocusId.value = items[0].planId
}
const changeMonth = (delta) => { const d = new Date(calCursor.value); calCursor.value = new Date(d.getFullYear(), d.getMonth() + delta, 1).getTime() }
const gotoToday = () => { const now = new Date(TODAY); calCursor.value = new Date(now.getFullYear(), now.getMonth(), 1).getTime(); calSel.value = TODAY }
const healthGroups = computed(() => PLAN_HEALTH_KINDS.map((k) => ({ ...k, items: PLAN_HEALTH.filter((h) => h.kind === k.value) })))

// ---------------------------------------------------------------- 三步编制：基础与试算
const tsOf = (v) => (v ? new Date(v).getTime() : 0)
const kmOf = (mile) => {
  const m = /K(\d+)\+(\d+)/.exec(String(mile || ''))
  return m ? Number(m[1]) + Number(m[2]) / 1000 : 0
}
const geoDist = (x, y) => {
  const R = 6371000
  const rad = (v) => (v * Math.PI) / 180
  const dLat = rad(y[0] - x[0])
  const dLng = rad(y[1] - x[1])
  const s = Math.sin(dLat / 2) ** 2 + Math.cos(rad(x[0])) * Math.cos(rad(y[0])) * Math.sin(dLng / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(s))
}
const distToLeg = (pt, a, b) => {
  const kx = Math.cos((pt[0] * Math.PI) / 180) * 111320
  const ky = 110540
  const px = pt[1] * kx
  const py = pt[0] * ky
  const ax = a[1] * kx
  const ay = a[0] * ky
  const bx = b[1] * kx
  const by = b[0] * ky
  const dx = bx - ax
  const dy = by - ay
  const len = dx * dx + dy * dy
  const t = len ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / len)) : 0
  return Math.hypot(px - (ax + dx * t), py - (ay + dy * t))
}
const distToPath = (pt, path) => {
  if (!path || path.length < 2) return Infinity
  let best = Infinity
  for (let i = 1; i < path.length; i += 1) best = Math.min(best, distToLeg(pt, path[i - 1], path[i]))
  return best
}
const latLngAtMile = (seg, mile) => {
  const path = (seg && seg.path) || []
  if (path.length < 2) return (seg && seg.center) || [20.02, 110.28]
  const totalKm = kmOf(seg.kmEnd) || 1
  const frac = Math.max(0, Math.min(1, kmOf(mile) / totalKm))
  const legs = []
  let total = 0
  for (let i = 1; i < path.length; i += 1) {
    const d = geoDist(path[i - 1], path[i])
    legs.push(d)
    total += d
  }
  let remain = total * frac
  for (let i = 0; i < legs.length; i += 1) {
    if (remain <= legs[i]) {
      const t = legs[i] ? remain / legs[i] : 0
      return [path[i][0] + (path[i + 1][0] - path[i][0]) * t, path[i][1] + (path[i + 1][1] - path[i][1]) * t]
    }
    remain -= legs[i]
  }
  return path[path.length - 1]
}
const CHECK_BY_TYPE = { 航标: ['CK-BCN-01'], 断面: ['CK-SEC-01'], 浅点: ['CK-DEP-02'], 碍航物: ['CK-DEP-01'], 设施: ['CK-FAC-01'] }
let pointSeq = 0
const pointOfObject = (o) => {
  const seg = segmentById(o.segId)
  const ll = latLngAtMile(seg, o.mile)
  return {
    key: 'p' + (pointSeq += 1), objectId: o.id, source: 'archive', sourceLabel: '航标档案',
    name: o.name, mile: o.mile, lat: ll[0], lng: ll[1],
    keyPoint: o.type === '浅点' || o.type === '碍航物', checkCodes: (CHECK_BY_TYPE[o.type] || ['CK-BCN-01']).slice()
  }
}
const makeWizard = () => {
  const seg = segmentById('SG-XH-01')
  const seed = OBJECTS.filter((o) => o.segId === seg.id).sort((x, y) => kmOf(x.mile) - kmOf(y.mile)).slice(0, 3).map(pointOfObject)
  return {
    name: '', category: 'cycle', kind: 'cycle', frequency: 'weekly',
    startDate: new Date(dayOffset(1, 0, 0)), endDate: new Date(dayOffset(30, 0, 0)),
    window: '08:30-16:30', segId: seg.id, objectIds: seed.map((pt) => pt.objectId), content: CONTENT_OPTIONS[0],
    owner: '林岸', unitId: 'U-HK', deviceIds: ['DV-UAV-01'], checkCodes: ['CK-BCN-01', 'CK-DEP-01'],
    refTask: '', points: seed, routeSaved: false, routeDrawn: false, routeVersion: 'R1', routeSaves: 0, routeIssues: [],
    deviceOverride: {}, ownerOverride: {}, routeNote: ''
  }
}
const wf = ref(makeWizard())
const wizardOpen = ref(false)
const step = ref(1)
const publishResult = ref([])
const wDates = computed(() => {
  const s = tsOf(wf.value.startDate)
  const e = tsOf(wf.value.endDate)
  if (!s || !e || s > e) return []
  return wf.value.kind === 'once' ? [s] : expandDates(s, e, wf.value.frequency, 60)
})
const frequencyOptions = computed(() => {
  const list = dictOptions('frequency')
  return wf.value.kind === 'once' ? list.filter((o) => o.value === 'once') : list.filter((o) => o.value !== 'once')
})
const segObjects = computed(() => OBJECTS.filter((o) => o.segId === wf.value.segId))
const ownerTeam = computed(() => (OWNER_OPTIONS.find((o) => o.value === wf.value.owner) || {}).team || '未指定班组')
const checkName = (code) => (checkItemByCode(code) || {}).name || code
const latText = (pt) => Number(pt.lat).toFixed(5) + ', ' + Number(pt.lng).toFixed(5)

// ---------------------------------------------------------------- 路线点位
const pickMode = ref(false)
const focusKey = ref('')
const archivePick = ref('')
const archiveOptions = computed(() => segObjects.value.filter((o) => !wf.value.points.some((pt) => pt.objectId === o.id)))
const bindOpen = ref(false)
const bindTarget = ref(null)
const bindForm = ref({ checkCodes: [] })
const routeLegs = computed(() => {
  const pts = wf.value.points
  const out = []
  for (let i = 1; i < pts.length; i += 1) {
    const x = pts[i - 1]
    const y = pts[i]
    out.push({ from: x, to: y, dist: geoDist([x.lat, x.lng], [y.lat, y.lng]) })
  }
  return out
})
const routeDistanceText = computed(() => {
  if (wf.value.points.length < 2) return '点位不足，无法连通'
  const m = routeLegs.value.reduce((n, l) => n + l.dist, 0)
  return '连通 ' + (m / 1000).toFixed(2) + ' km · ' + routeLegs.value.length + ' 段'
})
const pickArchive = (id) => {
  const o = OBJECTS.find((x) => x.id === id)
  if (!o) return
  wf.value.points.push(pointOfObject(o))
  if (wf.value.objectIds.indexOf(o.id) < 0) wf.value.objectIds.push(o.id)
  archivePick.value = ''
  wf.value.routeDrawn = false
  wf.value.routeSaved = false
  focusKey.value = wf.value.points[wf.value.points.length - 1].key
  renderRoute()
}
const togglePick = () => {
  pickMode.value = !pickMode.value
  if (pickMode.value) ElMessage.info('在地图上点击落点；再次点击按钮退出点选')
}
const focusPoint = (pt) => { focusKey.value = pt.key; if (routeMap) routeMap.panTo([pt.lat, pt.lng]) }
const movePoint = (i, delta) => {
  const list = wf.value.points
  const j = i + delta
  if (j < 0 || j >= list.length) return
  const tmp = list[i]
  list[i] = list[j]
  list[j] = tmp
  wf.value.routeDrawn = false
  wf.value.routeSaved = false
  renderRoute()
}
const removePoint = (i) => {
  wf.value.points.splice(i, 1)
  wf.value.routeDrawn = false
  wf.value.routeSaved = false
  renderRoute()
}
const openBind = (pt) => { bindTarget.value = pt; bindForm.value = { checkCodes: (pt.checkCodes || []).slice() }; bindOpen.value = true }
const applyBind = () => {
  if (!bindTarget.value) return
  bindTarget.value.checkCodes = bindForm.value.checkCodes.slice()
  if (bindForm.value.checkCodes.length) bindTarget.value.keyPoint = true
  bindOpen.value = false
  wf.value.routeSaved = false
  renderRoute()
  ElMessage.success('已绑定 ' + bindForm.value.checkCodes.length + ' 项检查内容')
}

// ---------------------------------------------------------------- 地图渲染
const routeMapEl = ref(null)
let routeMap = null
let boundaryLayer = null
let routeGroup = null
let markGroup = null
const markIcon = (n, pt, bad) => L.divIcon({
  className: 'pl-mark-wrap',
  html: '<span class="pl-mark' + (pt.keyPoint ? ' kp' : '') + (bad ? ' bad' : '') + '">' + n + '</span>',
  iconSize: [26, 26], iconAnchor: [13, 13]
})
const renderRoute = () => {
  if (!routeMap) return
  const seg = segmentById(wf.value.segId)
  if (!seg || !seg.path || seg.path.length < 2) return
  if (boundaryLayer) { boundaryLayer.remove(); boundaryLayer = null }
  boundaryLayer = L.featureGroup([
    L.polyline(seg.path, { color: '#2f6fed', weight: 14, opacity: 0.14 }),
    L.polyline(seg.path, { color: '#2f6fed', weight: 2, opacity: 0.5, dashArray: '8 6' })
  ]).addTo(routeMap)
  L.circleMarker(seg.path[0], { radius: 6, color: '#1b7f5f', fillColor: '#1b7f5f', fillOpacity: 1 }).bindTooltip('起点 ' + seg.kmStart).addTo(boundaryLayer)
  L.circleMarker(seg.path[seg.path.length - 1], { radius: 6, color: '#1b7f5f', fillColor: '#1b7f5f', fillOpacity: 1 }).bindTooltip('终点 ' + seg.kmEnd).addTo(boundaryLayer)
  if (!routeGroup) routeGroup = L.featureGroup().addTo(routeMap)
  if (!markGroup) markGroup = L.featureGroup().addTo(routeMap)
  routeGroup.clearLayers()
  markGroup.clearLayers()
  const issues = wf.value.routeIssues
  wf.value.points.forEach((pt, i) => {
    const bad = issues.some((is) => is.pointKey === pt.key)
    const mk = L.marker([pt.lat, pt.lng], { icon: markIcon(i + 1, pt, bad) }).addTo(markGroup)
    mk.bindTooltip((i + 1) + '. ' + pt.name + (pt.mile ? '（' + pt.mile + '）' : ''))
    mk.on('click', () => { focusKey.value = pt.key })
  })
  routeLegs.value.forEach((leg, i) => {
    const bad = issues.some((is) => is.legIndex === i)
    L.polyline([[leg.from.lat, leg.from.lng], [leg.to.lat, leg.to.lng]], {
      color: bad ? '#f56c6c' : '#1f9d55', weight: bad ? 4 : 3, dashArray: bad ? '4 4' : '8 6', opacity: 0.95
    }).bindTooltip('第 ' + (i + 1) + ' 段 ' + (leg.dist / 1000).toFixed(2) + ' km').addTo(routeGroup)
  })
  const bounds = routeGroup.getLayers().length ? routeGroup.getBounds() : boundaryLayer.getBounds()
  if (bounds.isValid()) routeMap.fitBounds(bounds, { padding: [24, 24], maxZoom: 14 })
  setTimeout(() => { if (routeMap) routeMap.invalidateSize() }, 60)
  const pts = wf.value.points
  wf.value.routeNote = pts.length > 1
    ? '起点 ' + pts[0].name + '，终点 ' + pts[pts.length - 1].name + '，途经 ' + Math.max(0, pts.length - 2) + ' 个检查点'
    : ''
}
const initRouteMap = () => {
  if (!routeMapEl.value) return
  if (!routeMap) {
    routeMap = L.map(routeMapEl.value, { zoomControl: true, attributionControl: false, preferCanvas: true })
    L.tileLayer(MAP_TILE, MAP_TILE_OPT).addTo(routeMap)
    routeMap.on('click', (e) => {
      if (!pickMode.value) return
      wf.value.points.push({
        key: 'p' + (pointSeq += 1), objectId: '', source: 'map', sourceLabel: '地图点选',
        name: '地图点选点位 ' + (wf.value.points.length + 1), mile: '',
        lat: e.latlng.lat, lng: e.latlng.lng, keyPoint: false, checkCodes: []
      })
      pickMode.value = false
      wf.value.routeDrawn = false
      wf.value.routeSaved = false
      renderRoute()
      ElMessage.success('已在地图上添加点位，可继续绑定检查项或重新生成路线')
    })
  }
  renderRoute()
  setTimeout(() => { if (routeMap) routeMap.invalidateSize() }, 120)
}
const destroyRouteMap = () => {
  if (routeMap) { routeMap.remove(); routeMap = null; boundaryLayer = null; routeGroup = null; markGroup = null }
}

// ---------------------------------------------------------------- 路线校验与版本保存
const genRoute = () => {
  const pts = wf.value.points
  if (pts.length < 2) return warn('至少保留 2 个点位后再生成路线')
  const seg = segmentById(wf.value.segId)
  const issues = []
  routeLegs.value.forEach((leg, i) => {
    // 沿航道路径图层连通即视为有效区段：只有区段中线明显离开图层覆盖（或连距过大）才判定断开
    const mid = [(leg.from.lat + leg.to.lat) / 2, (leg.from.lng + leg.to.lng) / 2]
    const off = distToPath(mid, seg.path)
    if (leg.dist > 2600 || off > 500) {
      issues.push({
        legIndex: i,
        pointKey: leg.to.key,
        text: '点位 ' + (i + 1) + '→' + (i + 2) + '（' + leg.from.name + ' → ' + leg.to.name + '）直线连距 ' + (leg.dist / 1000).toFixed(2) + ' km、中线偏离图层 ' + Math.round(off) + ' m，超出航道路径图层覆盖范围，判定为断开区段'
      })
    }
  })
  pts.forEach((pt, i) => {
    if (pt.source === 'archive') return // 档案点位由航标档案里程换算，已在图层上，不重复判定
    const d = distToPath([pt.lat, pt.lng], seg.path)
    if (d > 400) issues.push({ pointKey: pt.key, text: '点位 ' + (i + 1) + '（' + pt.name + '）距航段边界 ' + Math.round(d) + ' m，缺少可航路径图层，需移回航道范围后重算' })
  })
  wf.value.routeIssues = issues
  wf.value.routeDrawn = true
  wf.value.routeSaved = false
  renderRoute()
  if (issues.length) ElMessage.warning('路线已生成，但发现 ' + issues.length + ' 处区段问题')
  else ElMessage.success('候选路线已生成：' + pts.length + ' 个点位按序连通')
}
const saveRoute = () => {
  if (!can('plan.edit')) return ElMessage.warning(permTip('plan.edit'))
  if (wf.value.points.length < 2) return warn('至少保留 2 个点位后再保存路线')
  if (!wf.value.routeDrawn) genRoute()
  if (wf.value.routeIssues.length) return warn('仍有 ' + wf.value.routeIssues.length + ' 处区段问题，调整点位并重新生成后再保存')
  wf.value.routeSaves += 1
  wf.value.routeVersion = 'R' + wf.value.routeSaves
  wf.value.routeSaved = true
  ElMessage.success('路线版本 ' + wf.value.routeVersion + ' 已保存（' + wf.value.points.length + ' 个点位）')
}

// ---------------------------------------------------------------- 任务预览与冲突调整
const adjustOpen = ref(false)
const adjustTarget = ref(null)
const adjustForm = ref({ deviceId: '', owner: '' })
const ownerAt = (ts) => wf.value.ownerOverride[fmtDate(ts)] || wf.value.owner
const overrideOf = (ts) => wf.value.deviceOverride[fmtDate(ts)] || ''
const conflictOf = (ts, deviceId, owner) => {
  const d = deviceById(deviceId)
  if (d && d.status === 'maintaining') return '设备维护中'
  if (d && d.status === 'stopped') return '设备已停用'
  if (TASK_ROWS.some((t) => t.deviceId === deviceId && fmtDate(t.workDate) === fmtDate(ts) && t.status !== 'done')) return '设备排班重叠'
  if (TASK_ROWS.some((t) => t.owner === owner && fmtDate(t.workDate) === fmtDate(ts) && t.status !== 'done')) return '责任人排班重叠'
  return ''
}
const routeLabelOf = () => (wf.value.routeSaved ? wf.value.routeVersion : 'R1 待保存')
const wPreview = computed(() => wDates.value.map((ts, i) => {
  const deviceId = overrideOf(ts) || wf.value.deviceIds[i % Math.max(1, wf.value.deviceIds.length)] || ''
  const device = deviceById(deviceId)
  const owner = ownerAt(ts)
  return {
    index: i + 1, workDate: ts, owner, deviceId,
    deviceText: device ? device.name : '未选择', routeLabel: routeLabelOf(),
    conflict: conflictOf(ts, deviceId, owner)
  }
}))
const wConflicts = computed(() => wPreview.value.filter((r) => r.conflict))
const openAdjust = (row) => {
  adjustTarget.value = row
  adjustForm.value = { deviceId: row.deviceId, owner: row.owner }
  adjustOpen.value = true
}
const applyAdjust = () => {
  const row = adjustTarget.value
  if (!row) return
  const key = fmtDate(row.workDate)
  wf.value.deviceOverride[key] = adjustForm.value.deviceId
  wf.value.ownerOverride[key] = adjustForm.value.owner
  adjustOpen.value = false
  const after = wPreview.value.find((r) => fmtDate(r.workDate) === key)
  if (after && after.conflict) ElMessage.warning(fmtDate(row.workDate) + ' 仍有冲突：' + after.conflict)
  else ElMessage.success(fmtDate(row.workDate) + ' 已调整，冲突解除')
}
const validateStep = (n) => {
  if (n === 1) {
    if (!wf.value.name.trim() || !tsOf(wf.value.startDate) || !tsOf(wf.value.endDate)) return warn('请填写计划名称与有效期')
    if (!wf.value.segId || !wf.value.content || !wf.value.window) return warn('请完整填写适用航段、作业时段与巡查内容')
    if (!wf.value.objectIds.length || !wf.value.checkCodes.length) return warn('请至少选择 1 个巡查对象与 1 个检查项')
    if (!wf.value.owner || !wf.value.deviceIds.length) return warn('请选择责任人与执行设备')
    if (tsOf(wf.value.startDate) > tsOf(wf.value.endDate)) return warn('有效期起止倒置，请调整')
    if (!wDates.value.length) return warn('当前频次无法展开作业日，请检查有效期与频次')
  }
  if (n === 2) {
    if (wf.value.points.length < 2) return warn('路线至少需要 2 个点位')
    if (!wf.value.routeDrawn) return warn('请先生成路线并核对覆盖范围')
    if (wf.value.routeIssues.length) return warn('仍有 ' + wf.value.routeIssues.length + ' 处区段问题，调整点位后重新生成')
    if (!wf.value.routeSaved) return warn('请先保存路线版本')
  }
  return true
}
const openWizard = () => {
  if (!can('plan.edit')) return ElMessage.warning(permTip('plan.edit'))
  destroyRouteMap()
  wf.value = makeWizard()
  step.value = 1
  publishResult.value = []
  pickMode.value = false
  archivePick.value = ''
  focusKey.value = ''
  wizardOpen.value = true
}
const closeWizard = () => {
  wizardOpen.value = false
  publishResult.value = []
  step.value = 1
  destroyRouteMap()
}
const nextStep = () => { if (validateStep(step.value)) step.value += 1 }
const onKindChange = () => {
  if (wf.value.kind === 'once') wf.value.frequency = 'once'
  else if (wf.value.frequency === 'once') wf.value.frequency = 'weekly'
}
const onSegChange = () => {
  const seg = segmentById(wf.value.segId)
  const seed = OBJECTS.filter((o) => o.segId === seg.id).sort((x, y) => kmOf(x.mile) - kmOf(y.mile)).slice(0, 3).map(pointOfObject)
  wf.value.objectIds = seed.map((pt) => pt.objectId)
  wf.value.points = seed
  wf.value.routeDrawn = false
  wf.value.routeSaved = false
  wf.value.routeIssues = []
  wf.value.routeSaves = 0
  wf.value.routeVersion = 'R1'
  renderRoute()
}
const onObjectsChange = () => {
  if (wf.value.points.length) return
  wf.value.points = wf.value.objectIds.map((id) => OBJECTS.find((o) => o.id === id)).filter(Boolean).map(pointOfObject)
  renderRoute()
}
const buildPlan = (status) => {
  const next = wDates.value.find((d) => d >= TODAY) || wDates.value[0] || null
  return {
    id: 'PA-2026-' + String(30 + rows.value.length).padStart(3, '0'),
    name: wf.value.name.trim(), unitId: wf.value.unitId, segId: wf.value.segId,
    kind: wf.value.kind, frequency: wf.value.kind === 'once' ? 'once' : wf.value.frequency,
    startDate: tsOf(wf.value.startDate), endDate: tsOf(wf.value.endDate), window: wf.value.window,
    objects: wf.value.objectIds.join(','), owner: wf.value.owner, deviceIds: [...wf.value.deviceIds],
    taskCount: status === 'active' ? wPreview.value.length : 0, status, version: 'V1', routeVersion: wf.value.routeVersion,
    createdAt: Date.now(), nextRunAt: status === 'active' ? next : (wDates.value[0] || null),
    category: wf.value.category, content: wf.value.content, checkCodes: [...wf.value.checkCodes], refTask: wf.value.refTask
  }
}
const saveDraft = () => {
  if (!can('plan.edit')) return ElMessage.warning(permTip('plan.edit'))
  if (!validateStep(1)) return
  rows.value.unshift(buildPlan('draft'))
  closeWizard()
  ElMessage.success('草稿已保存，暂不生成任务')
}
const publishPlan = () => {
  if (!can('plan.publish')) return ElMessage.warning(permTip('plan.publish'))
  if (!validateStep(1) || !validateStep(2)) return
  if (wConflicts.value.length) return ElMessage.warning('仍有 ' + wConflicts.value.length + ' 条冲突，请先在任务预览逐条调整')
  const plan = buildPlan('active')
  const tasks = wPreview.value.map((r, i) => ({
    id: 'TK-' + fmtDate(r.workDate).replace(/-/g, '') + '-P' + (i + 1),
    planId: plan.id, planVersion: 'V1', routeVersion: wf.value.routeVersion, segId: plan.segId, workDate: r.workDate,
    owner: r.owner, deviceId: r.deviceId, status: 'issued', expectedAt: windowStartAt(r.workDate, plan.window),
    issuedAt: windowStartAt(r.workDate, plan.window) + 6 * 60000, signedAt: null
  }))
  localTasks.value = localTasks.value.concat(tasks)
  plan.taskCount = tasks.length
  rows.value.unshift(plan)
  publishResult.value = tasks
  ElMessage.success('已按 ' + tasks.length + ' 个作业日生成并下达任务')
}
watch(step, (v) => {
  if (v === 2 && wizardOpen.value) nextTick(() => setTimeout(initRouteMap, 80))
})
onBeforeUnmount(() => destroyRouteMap())

// ---------------------------------------------------------------- 计划变更
const changeOpen = ref(false)
const changeId = ref('')
const changePlan = computed(() => rowOf(changeId.value) || null)
const makeChange = (p) => ({
  frequency: p ? p.frequency : 'weekly', window: p ? p.window : '08:30-16:30',
  owner: p ? p.owner : '林岸', deviceIds: p ? [...p.deviceIds] : [],
  endDate: p ? new Date(p.endDate) : new Date(TODAY), reason: '', taskIds: []
})
const changeForm = ref(makeChange())
const changeTasks = computed(() => (changePlan.value ? allTasksOfPlan(changePlan.value.id).filter((t) => t.status !== 'done') : []))
const openChange = (row) => {
  if (!can('plan.change')) return ElMessage.warning(permTip('plan.change'))
  if (row.status === 'expired') return ElMessage.warning('已到期计划不可变更，请新建计划')
  changeId.value = row.id
  changeForm.value = makeChange(row)
  changeForm.value.taskIds = changeTasks.value.map((t) => t.id)
  changeOpen.value = true
}
const nextVerPreview = computed(() => (changePlan.value ? 'V' + ((parseInt(String(changePlan.value.version).replace('V', ''), 10) || 1) + 1) : 'V1'))
const changeDiff = computed(() => {
  const p = changePlan.value
  if (!p) return []
  const f = changeForm.value
  return [
    { label: '频次', before: dictLabel('frequency', p.frequency), after: dictLabel('frequency', f.frequency) },
    { label: '作业时段', before: p.window, after: f.window },
    { label: '责任人', before: p.owner, after: f.owner },
    { label: '执行设备', before: deviceText(p.deviceIds), after: deviceText(f.deviceIds) },
    { label: '有效期止', before: fmtDate(p.endDate), after: fmtDate(tsOf(f.endDate)) }
  ].map((d) => ({ ...d, changed: d.before !== d.after }))
})
const changeDirty = computed(() => changeDiff.value.some((d) => d.changed))
const changeAllPicked = computed(() => changeTasks.value.length > 0 && changeForm.value.taskIds.length === changeTasks.value.length)
const toggleAllChangeTasks = (v) => { changeForm.value.taskIds = v ? changeTasks.value.map((t) => t.id) : [] }
const snapshotOf = (o) => ({ frequencyText: dictLabel('frequency', o.frequency), window: o.window, owner: o.owner, deviceText: deviceText(o.deviceIds), rangeText: fmtDate(o.startDate) + ' ~ ' + fmtDate(o.endDate) })
const submitChange = () => {
  const p = changePlan.value
  if (!p) return
  if (!can('plan.change')) return ElMessage.warning(permTip('plan.change'))
  if (!changeForm.value.reason.trim()) return warn('请填写变更说明')
  if (!changeDirty.value) return warn('未检测到字段差异，无需提交变更')
  const nextVersion = nextVerPreview.value
  const picked = changeForm.value.taskIds.slice()
  const next = { ...p, frequency: changeForm.value.frequency, window: changeForm.value.window, owner: changeForm.value.owner, deviceIds: [...changeForm.value.deviceIds], endDate: tsOf(changeForm.value.endDate) }
  const entry = { version: nextVersion, at: Date.now(), by: roleLabel.value, reason: changeForm.value.reason.trim(), affected: picked.length, syncOpen: picked.length > 0, snapshot: snapshotOf(next) }
  localVersions.value = { ...localVersions.value, [p.id]: (localVersions.value[p.id] || []).concat(entry) }
  Object.assign(p, { frequency: next.frequency, window: next.window, owner: next.owner, deviceIds: next.deviceIds, endDate: next.endDate, version: nextVersion, status: 'changed' })
  if (picked.length) {
    localTasks.value = localTasks.value.map((t) => (picked.indexOf(t.id) >= 0 ? { ...t, planVersion: nextVersion } : t))
  }
  changeOpen.value = false
  ElMessage.success('计划已变更为 ' + nextVersion + '，已同步 ' + picked.length + ' 条未执行任务，原版本与变更理由已留存')
}
</script>

<style scoped>
/* 本页专属：日历、版本对比、三步编制与看板布局 */
.sw-kpi { cursor: pointer; }
.sw-kpi .u { margin-left: 2px; font-size: 12px; font-weight: 400; color: var(--el-text-color-secondary); }
.pl-dow { display: grid; grid-template-columns: repeat(7, 1fr); gap: 6px; margin-bottom: 6px; text-align: center; font-size: 12px; color: var(--el-text-color-secondary); }
.pl-cal { display: grid; grid-template-columns: repeat(7, 1fr); gap: 6px; }
.pl-day { position: relative; min-height: 66px; padding: 6px; border: 1px solid var(--el-border-color-lighter); border-radius: 6px; background: #fff; cursor: default; }
.pl-day.has { cursor: pointer; border-color: var(--el-color-primary-light-7); background: var(--el-color-primary-light-9); }
.pl-day.sel { border-color: var(--el-color-primary); box-shadow: 0 0 0 1px var(--el-color-primary) inset; }
.pl-day.blank { background: #fafafa; border-style: dashed; }
.pl-day .dnum { font-size: 12px; font-weight: 600; }
.pl-day .dcnt { margin-top: 6px; font-size: 11px; color: var(--el-color-primary); }
.pl-day .dot { position: absolute; right: 6px; bottom: 6px; width: 6px; height: 6px; border-radius: 50%; background: var(--el-color-success); }
.pl-side-head { display: flex; align-items: baseline; justify-content: space-between; margin-bottom: 8px; font-size: 13px; }
.pl-day-item { padding: 8px 10px; margin-bottom: 8px; border: 1px solid var(--el-border-color-lighter); border-radius: 6px; }
.pi-dates { max-height: 300px; overflow: auto; }
.pi-date-line { display: flex; align-items: center; gap: 10px; padding: 5px 0; font-size: 12px; border-bottom: 1px dashed var(--el-border-color-lighter); }
.pi-date-line .no { width: 20px; color: var(--el-text-color-secondary); }
.pi-date-line .dt { width: 92px; font-weight: 600; }
.pi-date-line .tm, .pi-date-line .rec { flex: 1; }
.pi-date-line .rec { color: var(--el-text-color-secondary); }
.pl-board { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; }
.pl-health { padding: 10px; border: 1px solid var(--el-border-color-lighter); border-radius: 6px; }
.pl-health-head { display: flex; align-items: center; gap: 8px; margin-bottom: 8px; font-size: 12px; }
.pl-health-item { padding: 8px 0; border-top: 1px dashed var(--el-border-color-lighter); font-size: 12px; }
.pl-health-item:first-of-type { border-top: 0; }
.pl-pair { display: flex; flex-wrap: wrap; gap: 4px 10px; margin: 4px 0; color: var(--el-text-color-regular); }
.pl-over { color: var(--el-color-danger); font-weight: 600; }
.pl-steps { margin: 1px 0 14px; }
.pl-step-body { min-height: 360px; }
.pl-range { display: flex; align-items: center; gap: 6px; width: 100%; }
.pl-static { font-size: 13px; line-height: 32px; }
.pl-checks { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0 8px; }
.pl-dialog-foot { display: flex; align-items: center; justify-content: space-between; }
.pl-diff { border: 1px solid var(--el-border-color-lighter); border-radius: 6px; overflow: hidden; }
.pl-diff-line { display: grid; grid-template-columns: 90px 1fr 24px 1fr; gap: 8px; padding: 7px 10px; font-size: 12px; border-top: 1px dashed var(--el-border-color-lighter); }
.pl-diff-line:first-child { border-top: 0; }
.pl-diff-line .k { color: var(--el-text-color-secondary); }
.pl-diff-line .arrow { text-align: center; color: var(--el-text-color-placeholder); }
.pl-diff-line.changed { background: var(--el-color-warning-light-9); }
.pl-diff-line.changed .after { color: var(--el-color-warning-dark-2); font-weight: 600; }
.pl-affected { display: flex; align-items: center; gap: 12px; padding: 5px 0; font-size: 12px; border-bottom: 1px dashed var(--el-border-color-lighter); }
.pl-cur { margin-left: 8px; padding: 0 6px; font-size: 11px; color: var(--el-color-primary); border: 1px solid var(--el-color-primary-light-5); border-radius: 8px; }
.muted { color: var(--el-text-color-secondary); font-size: 12px; }
/* 三步编制 */
.pl-basic { display: grid; grid-template-columns: minmax(0, 1fr) 338px; gap: 14px; }
.pl-basic-form { min-width: 0; }
.pl-basic-dates { min-width: 0; padding-left: 12px; border-left: 1px solid var(--el-border-color-lighter); }
.pl-summary { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px 14px; padding: 10px 12px; border: 1px solid var(--el-border-color-lighter); border-radius: 6px; }
.pl-route { display: grid; grid-template-columns: 396px minmax(0, 1fr); gap: 12px; }
.pl-route-side { min-width: 0; }
.pl-point-tools { display: flex; gap: 6px; margin-bottom: 8px; }
.pl-points { max-height: 392px; overflow: auto; }
.pl-point { display: grid; grid-template-columns: 22px minmax(0, 1fr) auto; gap: 8px; padding: 8px; margin-bottom: 6px; border: 1px solid var(--el-border-color-lighter); border-radius: 6px; cursor: pointer; }
.pl-point.on { border-color: var(--el-color-primary); background: var(--el-color-primary-light-9); }
.pl-point .no { width: 20px; height: 20px; line-height: 20px; text-align: center; font-size: 11px; color: #fff; background: var(--el-color-primary); border-radius: 50%; }
.pl-point .nm { font-size: 13px; font-weight: 600; }
.pl-point .ops { display: flex; flex-direction: column; align-items: flex-end; }
.pl-point .ops .el-button + .el-button { margin-left: 0; }
.pl-route-map { position: relative; min-width: 0; }
.pl-map { height: 470px; border: 1px solid var(--el-border-color-lighter); border-radius: 6px; overflow: hidden; }
.pl-map-legend { position: absolute; left: 10px; bottom: 10px; display: flex; gap: 10px; padding: 4px 8px; font-size: 11px; background: rgba(255, 255, 255, 0.92); border-radius: 4px; box-shadow: 0 1px 4px rgba(0, 0, 0, 0.12); }
.pl-map-legend span { display: inline-flex; align-items: center; }
.pl-map-legend i { display: inline-block; width: 14px; height: 4px; margin-right: 4px; border-radius: 2px; background: #2f6fed; }
.pl-map-legend i.bd { opacity: 0.5; }
.pl-map-legend i.rt { background: #1f9d55; }
.pl-map-legend i.bad { background: #f56c6c; }
.pl-map-legend i.kp { width: 9px; height: 9px; border-radius: 50%; background: #e6a23c; }
@media (max-width: 1280px) {
  .pl-board { grid-template-columns: 1fr; }
  .pl-basic { grid-template-columns: 1fr; }
  .pl-basic-dates { border-left: 0; padding-left: 0; }
  .pl-route { grid-template-columns: 1fr; }
  .pl-summary { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
</style>
