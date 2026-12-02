<template>
  <div class="sw-page">
    <el-breadcrumb class="sw-crumb" separator="/">
      <el-breadcrumb-item>航道养护尺度动态管理</el-breadcrumb-item>
      <el-breadcrumb-item>航道养护巡查信息管理</el-breadcrumb-item>
      <el-breadcrumb-item>巡查异常发现自动关联处置流程</el-breadcrumb-item>
    </el-breadcrumb>

    <div class="sw-head">
      <div>
        <h1>巡查异常发现自动关联处置流程</h1>
        <p class="sub">
          现场记录确认的问题按「有效问题标准 + 辖区 + 等级」自动匹配责任单位并派单，未命中或多重命中的转人工分派；
          事件时间成对保留「现场发现（采集）」与「平台接收」，派单、接收、处置、复核、销号全程留痕，逾期自动升级。
        </p>
      </div>
      <div class="sp">
        <span class="sw-sample">{{ SAMPLE_TAG }}</span>
        <el-select v-model="role" size="small" style="width: 156px">
          <el-option v-for="r in ROLES" :key="r.value" :label="r.label" :value="r.value" />
        </el-select>
        <el-button size="small" @click="reload">刷新</el-button>
        <el-tooltip :disabled="can('event.dispatch')" :content="permTip('event.dispatch')" placement="top">
          <span><el-button size="small" type="primary" :disabled="!can('event.dispatch')" @click="rematchAll">重新匹配派单</el-button></span>
        </el-tooltip>
      </div>
    </div>

    <div class="sw-panel pe-queue">
      <div class="pe-qtab" v-for="q in QUEUE" :key="q.key" :class="[q.tone, { on: statusFilter === q.key }]" @click="statusFilter = q.key">
        <span class="nm">{{ q.label }}</span>
        <span class="badge">{{ queueCount(q.key) }}</span>
      </div>
      <div class="pe-queue-foot muted">
        待分派含「待接收」{{ countStatus('toAccept') }} 件 · 超期 {{ overdueCount }} 件 · 未匹配 {{ unmatchedCount }} 件（固定落在待分派，可点入规则与原始记录）
      </div>
    </div>

    <div class="sw-panel sw-filter">
      <el-select v-model="fSeg" size="small" placeholder="航道段" clearable style="width: 150px">
        <el-option v-for="s in SEGMENTS" :key="s.id" :label="s.name" :value="s.id" />
      </el-select>
      <el-select v-model="fCat" size="small" placeholder="问题分类" clearable style="width: 128px">
        <el-option v-for="c in categories" :key="c" :label="c" :value="c" />
      </el-select>
      <el-select v-model="fLevel" size="small" placeholder="等级" clearable style="width: 108px">
        <el-option v-for="o in dictOptions('level')" :key="o.value" :label="o.label" :value="o.value" />
      </el-select>
      <el-select v-model="fUnit" size="small" placeholder="责任单位" clearable style="width: 138px">
        <el-option v-for="u in UNITS" :key="u.id" :label="u.name" :value="u.id" />
      </el-select>
      <el-input v-model="kw" size="small" placeholder="事件号 / 上报编号 / 里程" clearable style="width: 214px" />
      <el-button size="small" :type="overdueOnly ? 'danger' : ''" plain @click="overdueOnly = !overdueOnly">只看超期</el-button>
      <el-button size="small" @click="resetFilter">重置</el-button>
      <span class="muted">共 {{ filtered.length }} 件</span>
    </div>

    <div class="sw-panel">
      <div class="sw-panel-head">
        <div class="t">事件队列</div>
        <div class="sp"><span class="muted">发现时间＝现场发现（采集），接收＝上报入库；超期按办理期限与当前时间判定，已销号不计超期</span></div>
      </div>
      <el-table :data="filtered" height="420" size="small" stripe highlight-current-row :row-class-name="rowClass" @row-click="openRow">
        <el-table-column label="事件号" width="182"><template #default="{ row }">
          <div class="sw-strong sw-mono">{{ row.id }}</div>
          <div class="muted sw-mono">上报 {{ row.reportNo }}</div>
        </template></el-table-column>
        <el-table-column label="发现时间" width="172"><template #default="{ row }">
          <div class="sw-kv-line"><span>采集</span><b>{{ fmtDateTime(row.foundAt) }}</b></div>
          <div class="sw-kv-line"><span>接收</span><b>{{ fmtDateTime(row.receivedAt) }}</b></div>
        </template></el-table-column>
        <el-table-column label="对象 / 里程" min-width="200"><template #default="{ row }">
          <div>{{ objName(row.objectId) }}</div>
          <div class="muted">{{ segName(row.segId) }} · {{ row.mile }} · {{ row.category }}</div>
          <el-tag size="small" :type="dictTone('level', row.level)" effect="light">{{ dictLabel('level', row.level) }}</el-tag>
        </template></el-table-column>
        <el-table-column label="当前责任单位" min-width="220"><template #default="{ row }">
          <div>{{ row.unitId ? unitName(row.unitId) : '—（未匹配）' }}</div>
          <div class="muted">{{ ruleText(row) }}</div>
          <div v-if="!row.assignRule.matched" class="pe-unmatched">
            <span>{{ row.assignRule.reason }}</span>
            <el-button link type="primary" size="small" @click.stop="openSource(row)">规则与原始记录</el-button>
          </div>
        </template></el-table-column>
        <el-table-column label="状态" width="92"><template #default="{ row }">
          <el-tag size="small" :type="dictTone('eventStatus', row.status)" effect="plain">{{ dictLabel('eventStatus', row.status) }}</el-tag>
        </template></el-table-column>
        <el-table-column label="办理期限" width="166"><template #default="{ row }">
          <div>{{ fmtDate(row.deadline) }}</div>
          <div :class="isOverdue(row) ? 'sw-err-text' : 'muted'">{{ row.status === 'closed' ? '已销号' : dueText(row.deadline) }}</div>
        </template></el-table-column>
        <el-table-column label="操作" width="76" fixed="right"><template #default="{ row }">
          <el-button link type="primary" size="small" @click.stop="openRow(row)">处置</el-button>
        </template></el-table-column>
        <template #empty>
          <div class="sw-empty">当前分组与筛选条件下没有异常事件；现场记录中确认的问题才会生成事件单。</div>
        </template>
      </el-table>
    </div>

    <div v-if="current" class="pe-grid">
      <div class="sw-panel pe-col">
        <div class="sw-panel-head">
          <div class="t">{{ current.id }} · 现场与关联任务</div>
          <div class="sp"><el-tag size="small" :type="dictTone('eventStatus', current.status)" effect="light">{{ dictLabel('eventStatus', current.status) }}</el-tag></div>
        </div>
        <div class="sw-drawer-sec">
          <div class="st">发现点地图</div>
          <div ref="mapEl" class="pi-map sm"></div>
          <div class="pi-map-legend">
            <span><i style="background: #006fff"></i>航道段边界</span><span><i style="background: #e04a4a"></i>事件发现点</span>
          </div>
          <div class="sw-field" style="margin-top: 8px"><div class="label">发现位置</div><div class="val">{{ segName(current.segId) }} · {{ current.mile }} · {{ current.objectId ? objName(current.objectId) : '—' }}</div></div>
        </div>
        <div class="sw-drawer-sec">
          <div class="st">现场照片 / 视频（{{ detail.evidence.length }}）</div>
          <div class="pi-photo-grid">
            <div v-for="e in detail.evidence" :key="e.name" class="pi-photo pe-evi" :class="{ missing: !e.receiveAt }">
              <span class="nm">{{ e.name }}</span>
              <span class="tm">采集 {{ fmtTime(e.collectAt) }} / 接收 {{ fmtTime(e.receiveAt) }}</span>
              <span class="tm">{{ e.note }}</span>
            </div>
          </div>
          <div class="sw-note">证据按「采集时间 / 平台接收时间」成对登记；只有采集时间、没有接收时间的视为未入库，不参与复核。</div>
        </div>
        <div class="sw-drawer-sec">
          <div class="st">关联巡查任务与原始记录</div>
          <div class="sw-field"><div class="label">关联巡查任务</div><div class="val"><span class="sw-link" @click="openSource(current)">{{ current.taskId }}</span> · {{ taskPlan(current.taskId) }}</div></div>
          <div class="sw-field"><div class="label">来源采集编号</div><div class="val sw-mono">{{ sourceNo(current.taskId) }}</div></div>
          <div class="sw-field"><div class="label">原始问题卡片</div><div class="val">
            {{ detail.standardCode }} · {{ stdName(detail.standardCode) }}
            <el-tag size="small" :type="problemCardClosed ? 'success' : 'info'" effect="plain">{{ problemCardClosed ? '已销号' : '待处置' }}</el-tag>
          </div></div>
          <div class="sw-actions"><el-button size="small" @click="openSource(current)">查看匹配规则与原始记录</el-button></div>
        </div>
      </div>

      <div class="sw-panel pe-col">
        <div class="sw-panel-head">
          <div class="t">事件信息与派单</div>
          <div class="sp"><span class="muted">规则版本按事件保留</span></div>
        </div>
        <div class="pi-hero pe-hero">
          <div class="pi-hero-cell"><div class="k">事件号 / 上报编号</div><div class="v sw-mono">{{ current.id }} / {{ current.reportNo }}</div></div>
          <div class="pi-hero-cell"><div class="k">等级</div><div class="v">{{ dictLabel('level', current.level) }}</div></div>
          <div class="pi-hero-cell"><div class="k">现场发现（采集）</div><div class="v">{{ fmtDateTime(current.foundAt) }}</div></div>
          <div class="pi-hero-cell"><div class="k">平台接收</div><div class="v">{{ fmtDateTime(current.receivedAt) }}</div></div>
          <div class="pi-hero-cell"><div class="k">办理期限</div><div class="v">{{ fmtDateTime(current.deadline) }}</div></div>
          <div class="pi-hero-cell"><div class="k">剩余 / 逾期</div><div class="v" :class="isOverdue(current) ? 'sw-err-text' : ''">{{ current.status === 'closed' ? '已销号' : dueText(current.deadline) }}</div></div>
        </div>
        <div class="pi-hero-note">采集与接收成对展示：两者间隔即上报入库时延；事件单不把两者合并为单一时间。</div>

        <div v-if="isOverdue(current)" class="sw-banner bad">
          <span class="ico">!</span>
          <span>已逾期：办理期限 {{ fmtDateTime(current.deadline) }}，{{ dueText(current.deadline) }}；系统已升级提醒至 {{ current.unitId ? unitName(current.unitId) : '待分派单位' }} 负责人，处置进展需在督办记录中说明。</span>
        </div>
        <div v-else-if="!current.assignRule.matched" class="sw-banner warn">
          <span class="ico">!</span>
          <span>自动派单未命中：{{ current.assignRule.reason }}；本事件固定落在「待分派」，请人工指定责任单位与承办岗位。</span>
        </div>

        <div class="sw-drawer-sec">
          <div class="st">描述、等级与分类依据</div>
          <div class="sw-field-grid two">
            <div class="sw-field"><div class="label">问题描述</div><div class="val">{{ detail.desc }}</div></div>
            <div class="sw-field"><div class="label">等级与分类依据</div><div class="val">{{ detail.basis }}</div></div>
            <div class="sw-field"><div class="label">引用标准</div><div class="val"><span class="sw-mono">{{ detail.standardCode }}</span> · {{ stdName(detail.standardCode) }}</div></div>
            <div class="sw-field"><div class="label">对象 / 里程 / 分类</div><div class="val">{{ objName(current.objectId) }} · {{ current.mile }} · {{ current.category }}</div></div>
          </div>
        </div>

        <div class="sw-drawer-sec">
          <div class="st">自动派单与接收结果</div>
          <div class="sw-field-grid three">
            <div class="sw-field"><div class="label">匹配规则</div><div class="val sw-mono">{{ current.assignRule.id }}</div></div>
            <div class="sw-field"><div class="label">规则版本</div><div class="val">{{ current.assignRule.version }}</div></div>
            <div class="sw-field"><div class="label">匹配结果</div><div class="val"><el-tag size="small" :type="current.assignRule.matched ? 'success' : 'danger'" effect="light">{{ current.assignRule.matched ? '命中' : '未命中' }}</el-tag></div></div>
            <div class="sw-field"><div class="label">建议责任单位</div><div class="val">{{ current.assignRule.unitId ? unitName(current.assignRule.unitId) : '—（无建议）' }}</div></div>
            <div class="sw-field"><div class="label">当前责任单位</div><div class="val">{{ current.unitId ? unitName(current.unitId) : '待分派' }}</div></div>
            <div class="sw-field"><div class="label">自动派单接收结果</div><div class="val">{{ autoResult(current) }}</div></div>
          </div>
          <div class="sw-note">匹配依据：{{ current.assignRule.reason }}</div>
          <div v-if="cands.length" class="sw-note warn">多规则命中需人工确认：{{ cands.map(c => c.id + ' ' + c.version + ' → ' + unitName(c.unitId)).join('；') }}</div>
          <div class="sw-actions">
            <el-tooltip :disabled="can('event.dispatch')" :content="permTip('event.dispatch')" placement="top">
              <span><el-button size="small" :disabled="!can('event.dispatch')" @click="runMatch(current)">重新匹配</el-button></span>
            </el-tooltip>
            <el-button size="small" @click="openSource(current)">规则与原始记录</el-button>
          </div>
        </div>

        <div class="sw-drawer-sec">
          <div class="st">人工指派 / 改派</div>
          <div class="sw-field-grid two">
            <div class="sw-field">
              <div class="label">责任单位<span class="req">*</span></div>
              <el-tooltip :disabled="can('event.dispatch')" :content="permTip('event.dispatch')" placement="top">
                <span style="display: block; width: 100%"><el-select v-model="assign.unitId" size="small" style="width: 100%" :disabled="!can('event.dispatch')" placeholder="选择接收单位">
                  <el-option v-for="u in UNITS" :key="u.id" :label="u.name" :value="u.id" />
                </el-select></span>
              </el-tooltip>
            </div>
            <div class="sw-field">
              <div class="label">承办岗位<span class="req">*</span></div>
              <el-tooltip :disabled="can('event.dispatch')" :content="permTip('event.dispatch')" placement="top">
                <span style="display: block; width: 100%"><el-select v-model="assign.post" size="small" style="width: 100%" :disabled="!can('event.dispatch')" placeholder="选择班组">
                  <el-option v-for="o in POST_OPTIONS" :key="o.value" :label="o.label" :value="o.value" />
                </el-select></span>
              </el-tooltip>
            </div>
          </div>
          <div class="sw-field">
            <div class="label">办理要求<span class="req">*</span></div>
            <el-tooltip :disabled="can('event.dispatch')" :content="permTip('event.dispatch')" placement="top">
              <span style="display: block"><el-input v-model="assign.require" size="small" type="textarea" :rows="2" :disabled="!can('event.dispatch')" placeholder="如：48 小时内完成清障，回传处置前后照片各 2 张" /></span>
            </el-tooltip>
          </div>
          <div class="sw-actions">
            <el-tooltip :disabled="can('event.dispatch')" :content="permTip('event.dispatch')" placement="top">
              <span><el-button size="small" type="primary" :disabled="!can('event.dispatch') || !canAssign" @click="submitAssign">提交指派</el-button></span>
            </el-tooltip>
            <el-tooltip :disabled="can('event.dispatch')" :content="permTip('event.dispatch')" placement="top">
              <span><el-button size="small" :disabled="!can('event.dispatch') || current.status !== 'toAccept'" @click="acceptEvent">接收并开始处置</el-button></span>
            </el-tooltip>
            <el-tooltip :disabled="can('event.reassign')" :content="permTip('event.reassign')" placement="top">
              <span><el-button size="small" :disabled="!can('event.reassign') || current.status === 'closed'" @click="openDialog('reassign')">改派</el-button></span>
            </el-tooltip>
          </div>
          <div class="sw-note">规则唯一命中时自动派单并回显接收结果；无匹配或多重匹配转人工分派。改派必须填写原因，原单位与接收时间保留在右侧改派记录中。</div>
        </div>
      </div>

      <div class="sw-panel pe-col pe-side">
        <div class="sw-panel-head">
          <div class="t">办理时间线</div>
          <div class="sp"><span class="muted">{{ detail.timeline.length }} 个节点</span></div>
        </div>
        <div class="sw-timeline">
          <div v-for="(t, i) in detail.timeline" :key="i" class="sw-tl-item" :class="{ done: t.done }">
            <div class="h"><b>{{ t.step }}</b> · {{ fmtDateTime(t.at) }}<span class="muted" style="margin-left: 8px">{{ t.by }}</span></div>
            <div class="n">{{ t.note }}</div>
          </div>
        </div>
        <div v-if="detail.dispatchLog.length" class="sw-drawer-sec">
          <div class="st">改派记录</div>
          <div v-for="(h, i) in detail.dispatchLog" :key="i" class="sw-ref-line">
            <span>{{ unitName(h.fromUnitId) }} → {{ unitName(h.toUnitId) }}</span>
            <span class="sw-sub">改派 {{ fmtDateTime(h.at) }} · 原因：{{ h.reason }}</span>
            <span class="sw-sub">原单位接收时间：{{ h.fromAcceptedAt ? fmtDateTime(h.fromAcceptedAt) : '原单位未接收' }}</span>
          </div>
          <div class="sw-note">原单位与接收时间保留可查，改派不改动历史时间线与已提交证据。</div>
        </div>
      </div>
    </div>

    <div v-if="current" class="sw-panel pe-block">
      <div class="sw-panel-head">
        <div class="t">处置反馈（承办人）</div>
        <div class="sp"><span class="muted">实际措施 · 完成时间 · 结果 · 处置前后对照证据；提交后状态置「待复核」</span></div>
      </div>
      <template v-if="detail.disposal">
        <div class="sw-field-grid three">
          <div class="sw-field"><div class="label">实际措施</div><div class="val">{{ detail.disposal.measures }}</div></div>
          <div class="sw-field"><div class="label">完成时间</div><div class="val">{{ fmtDateTime(detail.disposal.doneAt) }}</div></div>
          <div class="sw-field"><div class="label">处置结果</div><div class="val">{{ resultLabel(detail.disposal.result) }}</div></div>
          <div class="sw-field"><div class="label">承办人 / 单位</div><div class="val">{{ detail.disposal.by }}</div></div>
          <div class="sw-field"><div class="label">前后对照证据</div><div class="val">{{ detail.disposal.beforeAfter }}</div></div>
          <div class="sw-field"><div class="label">当前状态</div><div class="val">{{ dictLabel('eventStatus', current.status) }}</div></div>
        </div>
      </template>
      <div v-else class="sw-empty">承办岗位尚未提交处置反馈；{{ current.status === 'toAccept' ? '请先「接收并开始处置」。' : '' }}</div>
      <div class="sw-actions">
        <el-tooltip :disabled="can('event.dispatch')" :content="permTip('event.dispatch')" placement="top">
          <span><el-button size="small" type="primary" :disabled="!can('event.dispatch') || current.status !== 'processing'" @click="openDialog('disposal')">反馈处置</el-button></span>
        </el-tooltip>
        <span class="muted">处置反馈提交后由派单复核岗复核，通过后才可销号。</span>
      </div>
    </div>

    <div v-if="current && (current.status === 'toReview' || current.status === 'closed')" class="sw-panel pe-block">
      <div class="sw-panel-head">
        <div class="t">复核与销号</div>
        <div class="sp"><span class="muted">现场证据 ↔ 处置结果左右对照；退回必须指定缺项，销号必须填写结论</span></div>
      </div>
      <div class="pe-review">
        <div class="pe-review-col">
          <div class="st">现场证据（采集 / 接收）</div>
          <div v-for="e in detail.evidence" :key="'r-' + e.name" class="sw-ref-line">
            <span>{{ e.name }} <el-tag v-if="!e.receiveAt" size="small" type="danger" effect="plain">未入库</el-tag></span>
            <span class="sw-sub">采集 {{ fmtTime(e.collectAt) }} · 接收 {{ fmtTime(e.receiveAt) || '—' }} · {{ e.note }}</span>
          </div>
        </div>
        <div class="pe-review-col">
          <div class="st">处置结果</div>
          <template v-if="detail.disposal">
            <div class="sw-field"><div class="label">实际措施</div><div class="val">{{ detail.disposal.measures }}</div></div>
            <div class="sw-field-grid two">
              <div class="sw-field"><div class="label">完成时间</div><div class="val">{{ fmtDateTime(detail.disposal.doneAt) }}</div></div>
              <div class="sw-field"><div class="label">处置结果</div><div class="val">{{ resultLabel(detail.disposal.result) }}</div></div>
              <div class="sw-field"><div class="label">承办人 / 单位</div><div class="val">{{ detail.disposal.by }}</div></div>
              <div class="sw-field"><div class="label">前后对照证据</div><div class="val">{{ detail.disposal.beforeAfter }}</div></div>
            </div>
          </template>
          <div v-else class="sw-empty">承办岗位尚未提交处置反馈。</div>
        </div>
      </div>
      <div class="sw-field-grid three pe-compare">
        <div class="sw-field"><div class="label">问题对象 / 等级</div><div class="val">{{ objName(current.objectId) }} · {{ current.mile }} · {{ dictLabel('level', current.level) }}</div></div>
        <div class="sw-field"><div class="label">处置部位 / 措施</div><div class="val">{{ detail.disposal ? detail.disposal.measures : '—' }}</div></div>
        <div class="sw-field"><div class="label">对照结论</div><div class="val">{{ detail.review ? (detail.review.gaps.length ? '退回补证' : '通过复核') : '尚未复核' }}</div></div>
      </div>
      <div class="sw-review">
        <el-tooltip :disabled="can('event.review')" :content="permTip('event.review')" placement="top">
          <span><el-button size="small" type="warning" plain :disabled="!can('event.review') || current.status !== 'toReview'" @click="openDialog('reject')">退回补证</el-button></span>
        </el-tooltip>
        <el-tooltip :disabled="can('event.close')" :content="permTip('event.close')" placement="top">
          <span><el-button size="small" type="primary" :disabled="!can('event.close') || current.status !== 'toReview'" @click="openDialog('close')">确认销号</el-button></span>
        </el-tooltip>
        <span class="muted">销号后回写现场记录 {{ current.taskId }} 的问题卡片；已销号事件只读，重新处理需另开事件单。</span>
      </div>
      <div v-if="detail.close" class="sw-banner ok">
        <span class="ico">✓</span>
        <span>已销号 · 销号人 {{ detail.close.by }} · 销号时间 {{ fmtDateTime(detail.close.at) }} · 结论：{{ detail.close.conclusion }}；现场记录 {{ current.taskId }} 的问题卡片已同步为「已销号」。</span>
      </div>
      <div v-if="detail.review && detail.review.gaps.length" class="sw-note bad">复核退回缺项：{{ detail.review.gaps.join('、') }}{{ detail.review.conclusion ? ' · ' + detail.review.conclusion : '' }}</div>
    </div>

    <div class="sw-panel pe-block">
      <div class="sw-panel-head">
        <div class="t">派单规则库</div>
        <div class="sp"><span class="muted">{{ ASSIGN_RULES.length }} 条 · 仅已发布参与匹配</span></div>
      </div>
      <div v-for="r in ASSIGN_RULES" :key="r.id" class="sw-ref-line">
        <span><span class="sw-mono">{{ r.id }} · {{ r.version }}</span>　{{ r.name }} → {{ ruleUnit(r) }}</span>
        <span class="sw-sub">{{ ruleState(r) }}</span>
      </div>
      <div class="sw-note">规则按「适用航段 + 问题分类 + 等级」登记责任单位与承办岗位；发布后仅对新事件生效，历史事件保留命中时的版本。</div>
    </div>

    <el-dialog v-model="sourceOpen" title="匹配规则与原始记录" width="760px">
      <template v-if="srcRow">
        <div class="sw-drawer-sec">
          <div class="st">未匹配原因</div>
          <div class="sw-banner warn"><span class="ico">!</span><span>{{ srcRow.assignRule.reason }}</span></div>
          <div class="sw-note">未匹配的事件固定落在「待分派」，需人工选择责任单位与承办岗位后才能进入待接收。</div>
        </div>
        <div class="sw-drawer-sec">
          <div class="st">相关规则与未命中原因</div>
          <div v-for="r in nearRules" :key="r.id" class="sw-ref-line">
            <span><span class="sw-mono">{{ r.id }} · {{ r.version }}</span>　{{ r.name }} → {{ r.unitId ? unitName(r.unitId) : '按航段责任单位' }}</span>
            <span class="sw-sub">{{ r.miss || '可命中' }} · 依据 {{ r.basis }}</span>
          </div>
          <div v-if="!nearRules.length" class="sw-empty">规则库没有该航段 / 分类的规则。</div>
        </div>
        <div class="sw-drawer-sec">
          <div class="st">原始记录</div>
          <div class="sw-field-grid two">
            <div class="sw-field"><div class="label">事件号 / 上报编号</div><div class="val sw-mono">{{ srcRow.id }} / {{ srcRow.reportNo }}</div></div>
            <div class="sw-field"><div class="label">关联巡查任务</div><div class="val">{{ srcRow.taskId }} · {{ taskPlan(srcRow.taskId) }}</div></div>
            <div class="sw-field"><div class="label">来源采集编号</div><div class="val sw-mono">{{ sourceNo(srcRow.taskId) }}</div></div>
            <div class="sw-field"><div class="label">对象 / 里程 / 分类</div><div class="val">{{ objName(srcRow.objectId) }} · {{ srcRow.mile }} · {{ srcRow.category }}</div></div>
            <div class="sw-field"><div class="label">引用标准</div><div class="val">{{ srcStandardCode }} · {{ stdName(srcStandardCode) }}</div></div>
            <div class="sw-field"><div class="label">现场发现 / 平台接收</div><div class="val">{{ fmtDateTime(srcRow.foundAt) }} / {{ fmtDateTime(srcRow.receivedAt) }}</div></div>
          </div>
        </div>
      </template>
      <template #footer><el-button size="small" @click="sourceOpen = false">关闭</el-button></template>
    </el-dialog>

    <el-dialog v-model="disposalOpen" title="反馈处置" width="660px">
      <el-form :model="disposalForm" label-width="110px" size="small">
        <el-form-item label="实际措施" required><el-input v-model="disposalForm.measures" type="textarea" :rows="3" placeholder="写清部位、数量、工艺与复测结果" /></el-form-item>
        <el-form-item label="完成时间" required><el-date-picker v-model="disposalForm.doneAt" type="datetime" style="width: 100%" placeholder="现场完成时间" /></el-form-item>
        <el-form-item label="处置结果" required>
          <el-select v-model="disposalForm.result" style="width: 100%"><el-option v-for="o in RESULT_OPTIONS" :key="o.value" :label="o.label" :value="o.value" /></el-select>
        </el-form-item>
        <el-form-item label="处置前证据" required><el-input-number v-model="disposalForm.beforeCount" :min="1" :max="9" size="small" /><span class="muted" style="margin-left: 8px">张 · 需带采集时间水印（演示不实际上传）</span></el-form-item>
        <el-form-item label="处置后证据" required><el-input-number v-model="disposalForm.afterCount" :min="1" :max="9" size="small" /><span class="muted" style="margin-left: 8px">张 · 与处置前同机位、同对象</span></el-form-item>
        <el-form-item label="证据说明"><el-input v-model="disposalForm.evidenceNote" placeholder="如：含复测断面图、第三方签认单" /></el-form-item>
      </el-form>
      <template #footer><el-button size="small" @click="disposalOpen = false">取消</el-button><el-button size="small" type="primary" @click="submitDisposal">提交并转待复核</el-button></template>
    </el-dialog>

    <el-dialog v-model="reassignOpen" title="改派责任单位" width="580px">
      <el-form :model="reassignForm" label-width="104px" size="small">
        <el-form-item label="事件"><span class="sw-strong">{{ current ? current.id + ' · ' + current.category : '' }}</span></el-form-item>
        <el-form-item label="原责任单位"><span>{{ current && current.unitId ? unitName(current.unitId) : '未派单' }}</span></el-form-item>
        <el-form-item label="原接收时间"><span>{{ current && current.acceptedAt ? fmtDateTime(current.acceptedAt) : '原单位未接收' }}</span></el-form-item>
        <el-form-item label="新责任单位" required>
          <el-select v-model="reassignForm.unitId" style="width: 100%" placeholder="选择接收单位"><el-option v-for="u in UNITS" :key="u.id" :label="u.name" :value="u.id" /></el-select>
        </el-form-item>
        <el-form-item label="改派原因" required><el-input v-model="reassignForm.reason" type="textarea" :rows="3" placeholder="如：原单位无清障船，按辖区改派儋州站" /></el-form-item>
      </el-form>
      <template #footer><el-button size="small" @click="reassignOpen = false">取消</el-button><el-button size="small" type="primary" @click="submitReassign">确认改派</el-button></template>
    </el-dialog>

    <el-dialog v-model="rejectOpen" title="退回补证" width="560px">
      <el-form :model="rejectForm" label-width="96px" size="small">
        <el-form-item label="缺项" required>
          <el-select v-model="rejectForm.gaps" multiple style="width: 100%" placeholder="必须至少指定一项缺项"><el-option v-for="g in REVIEW_GAPS" :key="g" :label="g" :value="g" /></el-select>
        </el-form-item>
        <el-form-item label="退回说明"><el-input v-model="rejectForm.note" type="textarea" :rows="3" placeholder="说明需要补正的内容与时限" /></el-form-item>
      </el-form>
      <template #footer><el-button size="small" @click="rejectOpen = false">取消</el-button><el-button size="small" type="warning" @click="submitReject">退回补证</el-button></template>
    </el-dialog>

    <el-dialog v-model="closeOpen" title="确认销号" width="560px">
      <el-form :model="closeForm" label-width="96px" size="small">
        <el-form-item label="复核结论" required><el-input v-model="closeForm.conclusion" type="textarea" :rows="3" placeholder="写明对照证据的判断结论，作为销号依据" /></el-form-item>
        <el-form-item label="销号影响"><div class="sw-note">记录销号人与时间，并回写现场记录 {{ current ? current.taskId : '' }} 的问题卡片为「已销号」；事件单转为只读。</div></el-form-item>
      </el-form>
      <template #footer><el-button size="small" @click="closeOpen = false">取消</el-button><el-button size="small" type="primary" @click="submitClose">确认销号</el-button></template>
    </el-dialog>
  </div>
</template>
<script setup>
// 5.2.1.8.4 巡查异常发现自动关联处置流程
// 分区：事件队列（状态分组 + 筛选 + 台账）→ 详情三栏（现场/事件与派单/时间线）→ 处置反馈 → 复核与销号 → 规则库。
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { ElMessage } from 'element-plus'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import {
  SAMPLE_TAG, ROLES, roleByValue, hasPerm, permTip,
  dictOptions, dictLabel, dictTone,
  UNITS, unitName, SEGMENTS, segmentById, segName, objectById, STANDARD_ROWS,
  EVENT_ROWS, taskById, planName,
  fmtDate, fmtTime, fmtDateTime, dueText,
  MAP_TILE, MAP_TILE_OPT, MAP_DEFAULT_CENTER
} from '../mock/patrol-common.js'
import { ASSIGN_RULES, ruleCandidates, EVENT_DETAILS, POST_OPTIONS, REVIEW_GAPS } from '../mock/patrol-event.js'

/* 岗位与权限 */
const role = ref('dispatchReview')
const can = (perm) => hasPerm(role.value, perm)
const roleName = () => roleByValue(role.value).label
const EMPTY_DETAIL = { coords: null, evidence: [], timeline: [], disposal: null, review: null, close: null, dispatchLog: [], desc: '—', basis: '—', standardCode: '' }

/* 台账、详情与筛选 */
const rows = ref([])
const details = ref({})
const selectedId = ref('')
const statusFilter = ref('')
const fSeg = ref('')
const fCat = ref('')
const fLevel = ref('')
const fUnit = ref('')
const kw = ref('')
const overdueOnly = ref(false)
const assign = ref({ unitId: '', post: '', require: '' })
const sourceOpen = ref(false)
const sourceRow = ref(null)
const QUEUE = [
  { key: '', label: '全部', tone: 'mute' },
  { key: 'toAssign', label: '待分派', tone: 'bad' },
  { key: 'processing', label: '处置中', tone: 'info' },
  { key: 'toReview', label: '待复核', tone: 'warn' },
  { key: 'closed', label: '已销号', tone: 'ok' }
]

const clone = (v) => JSON.parse(JSON.stringify(v))
function loadRows() {
  rows.value = EVENT_ROWS.map((e) => {
    const d = EVENT_DETAILS[e.id] || {}
    return { ...e, assignRule: { ...e.assignRule }, post: d.post || '', acceptedAt: d.acceptedAt || null }
  })
  const map = {}
  Object.keys(EVENT_DETAILS).forEach((k) => { map[k] = clone(EVENT_DETAILS[k]) })
  details.value = map
  const first = rows.value[0]
  selectedId.value = first ? first.id : ''
  assign.value = { unitId: first ? first.unitId || '' : '', post: first ? first.post || '' : '', require: '' }
}

/* 通用取值 */
const isOverdue = (row) => !!row && row.status !== 'closed' && row.deadline < Date.now()
const objName = (id) => { const o = objectById(id); return o ? o.name + '（' + o.type + '）' : '—' }
const stdName = (code) => {
  const s = STANDARD_ROWS.find((x) => x.code === code)
  return s ? s.name + ' ' + s.version : '未关联标准'
}
const taskPlan = (id) => { const t = taskById(id); return t ? planName(t.planId) + ' · ' + fmtDate(t.workDate) + ' 作业' : '—' }
const sourceNo = (id) => { const t = taskById(id); return t && t.sourceCollectNo ? t.sourceCollectNo : '暂无采集编号' }
const ruleText = (row) => (row.assignRule.id === 'MANUAL' ? '人工分派' : row.assignRule.matched ? '规则 ' + row.assignRule.id + ' ' + row.assignRule.version : '待人工分派')
const ruleUnit = (r) => (r.bySeg ? '按航段责任单位' : unitName(r.unitId))
const ruleState = (r) => (r.status === 'published' ? '已发布 ' + fmtDate(r.effectFrom) : r.status === 'draft' ? '草稿' : '已停用')
const RESULT_OPTIONS = [{ value: 'cleared', label: '已消除' }, { value: 'partial', label: '部分消除，留观' }, { value: 'escalate', label: '需上级协调' }]
const resultLabel = (v) => { const hit = RESULT_OPTIONS.find((o) => o.value === v); return hit ? hit.label : v || '—' }
const countStatus = (s) => rows.value.filter((r) => r.status === s).length
const queueCount = (key) => {
  if (!key) return rows.value.length
  if (key === 'toAssign') return rows.value.filter((r) => r.status === 'toAssign' || r.status === 'toAccept').length
  return countStatus(key)
}
const inQueue = (row, key) => !key || (key === 'toAssign' ? (row.status === 'toAssign' || row.status === 'toAccept') : row.status === key)
const autoResult = (row) => {
  if (!row) return '—'
  if (!row.assignRule || !row.assignRule.matched) return '未命中规则，转人工分派'
  if (row.acceptedAt) return '接收成功 · ' + fmtDateTime(row.acceptedAt)
  if (row.status === 'toAccept') return '已推送 · 待 ' + (row.unitId ? unitName(row.unitId) : '责任单位') + ' 接收'
  return '规则唯一命中，已自动派单'
}

/* 队列与筛选 */
const categories = computed(() => Array.from(new Set(rows.value.map((r) => r.category))))
const filtered = computed(() => rows.value.filter((r) => {
  if (!inQueue(r, statusFilter.value)) return false
  if (fSeg.value && r.segId !== fSeg.value) return false
  if (fCat.value && r.category !== fCat.value) return false
  if (fLevel.value && r.level !== fLevel.value) return false
  if (fUnit.value && r.unitId !== fUnit.value) return false
  if (overdueOnly.value && !isOverdue(r)) return false
  if (kw.value) {
    const key = kw.value.trim().toLowerCase()
    const hit = (r.id + ' ' + r.reportNo + ' ' + r.category + ' ' + r.mile + ' ' + objName(r.objectId)).toLowerCase()
    if (!hit.includes(key)) return false
  }
  return true
}))
const overdueCount = computed(() => rows.value.filter((r) => isOverdue(r)).length)
const unmatchedCount = computed(() => rows.value.filter((r) => !r.assignRule.matched).length)
const resetFilter = () => {
  statusFilter.value = ''
  fSeg.value = ''
  fCat.value = ''
  fLevel.value = ''
  fUnit.value = ''
  kw.value = ''
  overdueOnly.value = false
}
const current = computed(() => filtered.value.find((r) => r.id === selectedId.value) || filtered.value[0] || null)
const detail = computed(() => (current.value && details.value[current.value.id]) || EMPTY_DETAIL)
const cands = computed(() => (current.value ? ruleCandidates(current.value) : []))
const problemCardClosed = computed(() => !!current.value && current.value.status === 'closed')
const srcRow = computed(() => sourceRow.value || current.value)
const srcStandardCode = computed(() => {
  const r = srcRow.value
  return (r && details.value[r.id] && details.value[r.id].standardCode) || ''
})
const nearRules = computed(() => {
  const r0 = srcRow.value
  if (!r0) return []
  const seg = segmentById(r0.segId)
  return ASSIGN_RULES.filter((r) => r.categories.indexOf(r0.category) >= 0 && r.segIds.indexOf(r0.segId) >= 0).map((r) => {
    let miss = ''
    if (r.status !== 'published') miss = '规则未发布（当前 ' + (r.status === 'draft' ? '草稿' : '已停用') + '）'
    else if (r.levels.indexOf(r0.level) < 0) miss = '等级「' + dictLabel('level', r0.level) + '」不在规则适用范围'
    else if (r.miles && r.miles.indexOf(r0.mile) < 0) miss = '里程 ' + r0.mile + ' 未划入该规则的维护责任里程段'
    return { ...r, unitId: r.bySeg && seg ? seg.unitId : r.unitId, miss }
  })
})
const openSource = (row) => { sourceRow.value = row || current.value; sourceOpen.value = true }
const rowClass = ({ row }) => (isOverdue(row) ? 'sw-row-bad' : '')
const openRow = (row) => {
  selectedId.value = row.id
  assign.value = { unitId: row.unitId || '', post: row.post || '', require: '' }
}

/* 发现点地图 */
let map = null
let layer = null
const mapEl = ref(null)
const paintMap = () => {
  if (!map || !current.value) return
  if (layer) map.removeLayer(layer)
  layer = L.layerGroup().addTo(map)
  const seg = segmentById(current.value.segId)
  if (seg) L.polyline(seg.path, { color: '#006fff', weight: 3, opacity: 0.5, dashArray: '6 6' }).addTo(layer)
  const coords = detail.value.coords
  if (coords) {
    L.circleMarker(coords, { radius: 7, color: '#e04a4a', fillColor: '#e04a4a', fillOpacity: 0.85, weight: 2 })
      .addTo(layer)
      .bindTooltip(current.value.id + ' · ' + current.value.mile, { direction: 'top' })
    map.setView(coords, 13)
  } else if (seg) {
    map.setView(seg.center, 11)
  }
}
const initMap = () => {
  if (!mapEl.value || map) return
  map = L.map(mapEl.value, { zoomControl: true, attributionControl: false, preferCanvas: true }).setView(MAP_DEFAULT_CENTER, 11)
  L.tileLayer(MAP_TILE, MAP_TILE_OPT).addTo(map)
  paintMap()
}

/* 派单：自动匹配 / 人工指派 / 改派 / 接收 */
const canAssign = computed(() => !!(assign.value.unitId && assign.value.post && assign.value.require.trim()))
const appendTl = (row, step, note, by, done = true) => {
  const d = details.value[row.id]
  if (!d) return
  d.timeline.push({ step, at: Date.now(), by, note, done })
}
const guard = (perm) => {
  if (can(perm)) return true
  ElMessage.warning(permTip(perm))
  return false
}
const autoMatch = (row) => {
  if (!row || row.status !== 'toAssign') return 'skip'
  const list = ruleCandidates(row)
  if (!list.length) {
    appendTl(row, '自动匹配', '未命中已发布规则：' + row.assignRule.reason + '，转人工分派', '派单引擎', false)
    return 'none'
  }
  if (list.length > 1) {
    appendTl(row, '自动匹配', '命中 ' + list.length + ' 条规则，存在派单歧义，转人工分派', '派单引擎', false)
    return 'multi'
  }
  const r = list[0]
  row.assignRule = { id: r.id, version: r.version, unitId: r.unitId, matched: true, reason: r.basis }
  row.unitId = r.unitId
  row.post = r.post
  row.acceptedAt = null
  row.status = 'toAccept'
  appendTl(row, '自动派单', '命中 ' + r.id + ' ' + r.version + ' → ' + unitName(r.unitId) + ' · ' + r.post + '；接收结果：已推送待接收', '派单引擎')
  return 'ok'
}
const runMatch = (row) => {
  if (!row) return
  if (row.status !== 'toAssign') {
    ElMessage.info('仅「待分派」事件需要重新执行自动匹配')
    return
  }
  const res = autoMatch(row)
  if (res === 'ok') ElMessage.success('自动派单成功：' + unitName(row.unitId) + ' · ' + row.post)
  else if (res === 'multi') ElMessage.warning('多重匹配，需人工指定责任单位与承办岗位')
  else if (res === 'none') ElMessage.warning('未命中派单规则，请人工分派')
}
const rematchAll = () => {
  const list = rows.value.filter((r) => r.status === 'toAssign')
  if (!list.length) {
    ElMessage.info('当前没有待分派事件')
    return
  }
  const stat = { ok: 0, none: 0, multi: 0 }
  list.forEach((r) => { const s = autoMatch(r); if (stat[s] !== undefined) stat[s] += 1 })
  ElMessage.success('重新匹配完成：自动派单 ' + stat.ok + ' 件，未命中 ' + stat.none + ' 件，多重匹配 ' + stat.multi + ' 件')
}
const submitAssign = () => {
  const c = current.value
  if (!c) return
  if (!canAssign.value) {
    ElMessage.warning('责任单位、承办岗位与办理要求必填')
    return
  }
  c.unitId = assign.value.unitId
  c.post = assign.value.post
  c.acceptedAt = null
  c.assignRule = { id: 'MANUAL', version: '人工', unitId: assign.value.unitId, matched: false, reason: '人工分派：' + assign.value.require }
  c.status = 'toAccept'
  appendTl(c, '人工派单', '派至 ' + unitName(c.unitId) + ' · ' + c.post + '；办理要求：' + assign.value.require, roleName())
  ElMessage.success('已派单至 ' + unitName(c.unitId) + '，等待接收')
}
const acceptEvent = () => {
  const c = current.value
  if (!c || c.status !== 'toAccept') return
  c.status = 'processing'
  c.acceptedAt = Date.now()
  appendTl(c, '承办接收', (c.post || '承办岗位') + ' 已接收，进入处置', unitName(c.unitId))
  ElMessage.success('已接收，事件转入「处置中」')
}

/* 弹窗 */
const reassignOpen = ref(false)
const disposalOpen = ref(false)
const rejectOpen = ref(false)
const closeOpen = ref(false)
const reassignForm = ref({ unitId: '', reason: '' })
const disposalForm = ref({ measures: '', doneAt: null, result: 'cleared', beforeCount: 2, afterCount: 2, evidenceNote: '' })
const rejectForm = ref({ gaps: [], note: '' })
const closeForm = ref({ conclusion: '' })
const DIALOG_PERM = { reassign: 'event.reassign', disposal: 'event.dispatch', reject: 'event.review', close: 'event.close' }
const openDialog = (kind) => {
  if (!guard(DIALOG_PERM[kind])) return
  const c = current.value
  if (!c) return
  if (kind === 'disposal' && c.status !== 'processing') {
    ElMessage.info('只有「处置中」事件可以提交处置反馈')
    return
  }
  if ((kind === 'reject' || kind === 'close') && c.status !== 'toReview') {
    ElMessage.info('只有「待复核」事件可以复核销号')
    return
  }
  if (kind === 'reassign') { reassignForm.value = { unitId: '', reason: '' }; reassignOpen.value = true }
  if (kind === 'disposal') { disposalForm.value = { measures: '', doneAt: new Date(), result: 'cleared', beforeCount: 2, afterCount: 2, evidenceNote: '' }; disposalOpen.value = true }
  if (kind === 'reject') { rejectForm.value = { gaps: [], note: '' }; rejectOpen.value = true }
  if (kind === 'close') { closeForm.value = { conclusion: '' }; closeOpen.value = true }
}
const submitReassign = () => {
  const c = current.value
  if (!c) return
  if (!reassignForm.value.unitId || !reassignForm.value.reason.trim()) {
    ElMessage.warning('改派必须选择新责任单位并填写原因')
    return
  }
  const from = c.unitId
  const fromAcceptedAt = c.acceptedAt
  details.value[c.id].dispatchLog.push({ fromUnitId: from, toUnitId: reassignForm.value.unitId, at: Date.now(), reason: reassignForm.value.reason, by: roleName(), fromAcceptedAt })
  appendTl(c, '改派', '由 ' + unitName(from) + ' 改派至 ' + unitName(reassignForm.value.unitId) + '；原因：' + reassignForm.value.reason + '（原单位与接收时间保留可查）', roleName())
  c.unitId = reassignForm.value.unitId
  c.post = ''
  c.acceptedAt = null
  c.status = 'toAccept'
  reassignOpen.value = false
  ElMessage.success('已改派，原单位与接收时间保留在改派记录中')
}
const submitDisposal = () => {
  const c = current.value
  const f = disposalForm.value
  if (!c || !f.measures.trim() || !f.doneAt) {
    ElMessage.warning('实际措施与完成时间必填')
    return
  }
  if (!f.beforeCount || !f.afterCount) {
    ElMessage.warning('处置前后对照证据必须分别登记张数')
    return
  }
  const d = details.value[c.id]
  d.disposal = {
    measures: f.measures, doneAt: new Date(f.doneAt).getTime(), result: f.result,
    by: unitName(c.unitId) + ' · ' + (c.post || '承办岗位'),
    beforeAfter: '处置前 ' + f.beforeCount + ' 张 / 处置后 ' + f.afterCount + ' 张' + (f.evidenceNote ? '（' + f.evidenceNote + '）' : '')
  }
  c.status = 'toReview'
  appendTl(c, '处置反馈', '提交实际措施、完成时间、结果与处置前后对照证据，转入待复核', unitName(c.unitId))
  disposalOpen.value = false
  ElMessage.success('处置反馈已提交，状态转为「待复核」')
}
const submitReject = () => {
  const c = current.value
  if (!c) return
  if (!rejectForm.value.gaps.length) {
    ElMessage.warning('退回补证必须指定缺项')
    return
  }
  const d = details.value[c.id]
  d.review = { reviewer: roleName(), at: Date.now(), conclusion: rejectForm.value.note || '退回补证', gaps: rejectForm.value.gaps.slice() }
  c.status = 'processing'
  appendTl(c, '复核退回', '退回补证：' + d.review.gaps.join('、'), roleName())
  rejectOpen.value = false
  ElMessage.success('已退回补证，事件回到「处置中」')
}
const submitClose = () => {
  const c = current.value
  if (!c) return
  if (!closeForm.value.conclusion.trim()) {
    ElMessage.warning('确认销号必须填写复核结论')
    return
  }
  const d = details.value[c.id]
  d.review = { reviewer: roleName(), at: Date.now(), conclusion: closeForm.value.conclusion, gaps: [] }
  d.close = { by: roleName(), at: Date.now(), conclusion: closeForm.value.conclusion }
  c.status = 'closed'
  appendTl(c, '复核通过 · 销号', '结论：' + closeForm.value.conclusion + '；已回写现场记录问题卡片', roleName())
  closeOpen.value = false
  ElMessage.success('已销号，现场记录问题卡片同步为「已销号」')
}
const reload = () => {
  loadRows()
  ElMessage.success('事件台账已刷新（示例数据）')
}

/* 生命周期 */
watch(() => (current.value ? current.value.id : ''), () => {
  if (!current.value) return
  assign.value = { unitId: current.value.unitId || '', post: current.value.post || '', require: '' }
  if (!map) initMap()
  paintMap()
}, { flush: 'post' })
onMounted(async () => {
  loadRows()
  await nextTick()
  initMap()
})
onBeforeUnmount(() => {
  if (map) {
    map.remove()
    map = null
    layer = null
  }
})
</script>

<style scoped>
.pe-queue { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; padding: 10px 14px; }
.pe-qtab { display: inline-flex; align-items: center; gap: 8px; padding: 6px 14px; border-radius: 16px; border: 1px solid #d8e0ea; background: #fff; cursor: pointer; font-size: 13px; color: #33475f; }
.pe-qtab .badge { min-width: 20px; padding: 0 6px; border-radius: 10px; background: #eef2f7; color: #33475f; font-weight: 600; text-align: center; font-size: 12px; }
.pe-qtab.on { border-color: #006fff; background: #eaf3ff; color: #006fff; }
.pe-qtab.on .badge { background: #006fff; color: #fff; }
.pe-qtab.bad.on { border-color: #e04a4a; background: #fdeeee; color: #c0392b; }
.pe-qtab.bad.on .badge { background: #e04a4a; color: #fff; }
.pe-qtab.warn.on { border-color: #d99100; background: #fff7e6; color: #b97900; }
.pe-qtab.warn.on .badge { background: #d99100; color: #fff; }
.pe-qtab.ok.on { border-color: #12a150; background: #eaf7ef; color: #0f8a45; }
.pe-qtab.ok.on .badge { background: #12a150; color: #fff; }
.pe-queue-foot { flex-basis: 100%; font-size: 12px; }
.pe-grid { display: grid; grid-template-columns: 330px minmax(0, 1fr) 340px; gap: 12px; margin-top: 12px; align-items: start; }
.pe-col { align-self: start; }
.pe-side { position: sticky; top: 12px; }
.pe-block { margin-top: 12px; }
.pe-hero { grid-template-columns: repeat(3, minmax(0, 1fr)); row-gap: 8px; }
.pe-hero .pi-hero-cell { border-left: 0; padding: 0 10px 0 0; }
.pe-hero .pi-hero-cell .v { white-space: normal; overflow: visible; font-size: 12px; line-height: 1.5; }
.pe-unmatched { font-size: 11px; color: #c0392b; line-height: 1.6; margin-top: 2px; }
.pe-review { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; }
.pe-review-col .st { font-size: 13px; font-weight: 600; color: #1f2d3d; margin-bottom: 8px; padding-left: 8px; border-left: 3px solid #006fff; }
.pe-compare { margin-top: 10px; padding-top: 10px; border-top: 1px dashed #dbe3ec; }
@media (max-width: 1560px) {
  .pe-grid { grid-template-columns: 300px minmax(0, 1fr); }
  .pe-side { grid-column: 1 / -1; position: static; }
}
@media (max-width: 1200px) {
  .pe-grid { grid-template-columns: 1fr; }
  .pe-review { grid-template-columns: 1fr; }
}
</style>
