<template>
  <div class="sw-page">
    <el-breadcrumb class="sw-crumb" separator="/">
      <el-breadcrumb-item>航道养护尺度动态管理</el-breadcrumb-item>
      <el-breadcrumb-item>航道养护尺度预警管理</el-breadcrumb-item>
      <el-breadcrumb-item>预警联动处置</el-breadcrumb-item>
    </el-breadcrumb>

    <div class="sw-head">
      <div>
        <h1>预警联动处置</h1>
        <p class="sub">严重与较重预警自动生成处置任务，按分派、签收、现场办理、复核销号闭环留痕；复核须有处置后复测且不低于同期基准，子任务、附件与现场反馈缺一不可。</p>
      </div>
      <div class="sp">
        <el-tag size="small" type="info" effect="plain">{{ SAMPLE_TAG }}</el-tag>
        <el-select v-model="role" size="small" style="width: 132px">
          <el-option v-for="r in ROLES" :key="r.value" :label="r.label" :value="r.value" />
        </el-select>
        <el-button size="small" @click="refresh">刷新</el-button>
        <el-button size="small" type="primary" plain @click="exportTasks">导出处置台账</el-button>
      </div>
    </div>

    <div class="sw-kpis five">
      <div v-for="k in kpis" :key="k.k" class="sw-kpi" :class="[k.tone, { on: fStatus === k.status }]" @click="fStatus = fStatus === k.status ? 'all' : k.status">
        <div class="k">{{ k.k }}</div>
        <div class="v">{{ k.v }}</div>
        <div class="f">{{ k.f }}</div>
      </div>
    </div>

    <div class="sw-panel sw-filter">
      <el-select v-model="fStatus" size="small" style="width: 128px">
        <el-option label="全部状态" value="all" />
        <el-option v-for="s in STATUS_OPTIONS" :key="s.value" :label="s.label" :value="s.value" />
      </el-select>
      <el-select v-model="fPriority" size="small" placeholder="全部风险" clearable style="width: 116px">
        <el-option label="风险高" value="high" />
        <el-option label="风险中" value="normal" />
      </el-select>
      <el-select v-model="fSegment" size="small" placeholder="全部航段" clearable filterable style="width: 205px">
        <el-option v-for="s in SEGMENTS" :key="s.id" :label="s.name + '（' + s.code + '）'" :value="s.id" />
      </el-select>
      <el-checkbox v-model="fOverdue" size="small">仅看逾期</el-checkbox>
      <span class="sw-overdue-mark" :class="{ on: fOverdue }" @click="fOverdue = !fOverdue">逾期 {{ overdueCount }} 个 · 独立标记</span>
      <el-input v-model="fKeyword" size="small" placeholder="任务编号 / 预警号 / 责任人" clearable style="width: 205px" />
      <span class="muted">共 {{ filtered.length }} 个处置任务</span>
    </div>

    <div class="sw-disposal-grid">
      <div class="sw-col">
        <div class="sw-panel">
          <div class="sw-panel-head">
            <span class="t">处置任务</span>
            <span class="sp muted">按状态顺序排列，逾期任务置顶并单独标记</span>
          </div>
          <el-table :data="filtered" size="small" height="660" :row-class-name="rowClass" @row-click="pickRow">
            <el-table-column label="任务号" width="124">
              <template #default="{ row }">
                <div class="sw-mono">{{ row.id }}</div>
                <div class="sw-seg-code" :class="row.priority === 'high' ? 'pri-high' : ''">{{ row.priority === 'high' ? '风险高' : '风险中' }}</div>
              </template>
            </el-table-column>
            <el-table-column label="预警号" width="132">
              <template #default="{ row }">
                <div class="sw-mono">{{ row.alarmId }}</div>
                <div class="sw-seg-code">{{ alarmOf(row) ? alarmOf(row).indicator === 'waterDepth' ? '水深' : alarmOf(row).indicator === 'width' ? '有效宽度' : '弯曲半径' : '—' }}</div>
              </template>
            </el-table-column>
            <el-table-column label="航段 / 里程" min-width="170">
              <template #default="{ row }">
                <div class="sw-seg-name">{{ segName(row.segmentId) }}</div>
                <div class="sw-seg-code">{{ alarmOf(row) ? alarmOf(row).mileLabel : '—' }}</div>
              </template>
            </el-table-column>
            <el-table-column label="等级" width="70">
              <template #default="{ row }">
                <el-tag size="small" :type="tagType(levelTone(row))" effect="plain">{{ levelText(row) }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column label="责任单位 / 人" min-width="140">
              <template #default="{ row }">
                <div>{{ row.owner || '未分派' }}</div>
                <div class="sw-seg-code">{{ row.team || '—' }}</div>
              </template>
            </el-table-column>
            <el-table-column label="期限" width="108">
              <template #default="{ row }">
                <div v-if="row.deadline" :class="overdue(row) ? 'over' : ''">{{ fmtDateTime(row.deadline) }}</div>
                <div v-else class="muted">—</div>
                <el-tag v-if="overdue(row)" size="small" type="danger" effect="plain">{{ overdueText(row) }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column label="状态" width="84">
              <template #default="{ row }">
                <el-tag size="small" :type="tagType(dictTone('taskStatus', row.status))" effect="plain">{{ statusText(row.status) }}</el-tag>
                <div v-if="notifyFailed(row)" class="sw-seg-code over">通知待补发</div>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </div>

      <div class="sw-col">
        <div v-if="!selected" class="sw-panel">
          <div class="sw-empty">请选择左侧处置任务</div>
        </div>

        <div v-else class="sw-panel">
          <div class="sw-task-head">
            <div class="sw-task-main">
              <div class="sw-task-title">{{ selected.id }} · {{ segName(selected.segmentId) }}</div>
              <div class="sw-task-sub">{{ alarm ? alarm.mileLabel : '—' }} · 责任单位 {{ selected.team || '未分派' }} · {{ selected.owner || '待指定人员' }}</div>
            </div>
            <div class="sw-task-tags">
              <el-tag size="small" :type="selected.priority === 'high' ? 'danger' : 'warning'" effect="plain">风险等级 {{ selected.priority === 'high' ? '高' : '中' }}</el-tag>
              <el-tag size="small" :type="tagType(levelTone(selected))" effect="plain">{{ levelText(selected) }}</el-tag>
              <el-tag size="small" :type="tagType(dictTone('taskStatus', selected.status))" effect="plain">{{ statusText(selected.status) }}</el-tag>
              <el-tag v-if="overdue(selected)" size="small" type="danger" effect="dark">{{ overdueText(selected) }}</el-tag>
              <el-button link type="primary" @click="goAlarm">关联预警 {{ selected.alarmId }} →</el-button>
            </div>
          </div>

          <div class="sw-concurrent" :class="{ warn: hasNewer }">
            <span>并发办理提示 · 最近更新 {{ latestText }}。{{ hasNewer ? '检测到新的办理记录，请先同步最新状态再操作。' : '多人同时办理时，以刷新后的最新状态为准。' }}</span>
            <el-button link type="primary" @click="syncLatest">同步最新状态</el-button>
          </div>

          <el-tabs v-model="tab" class="sw-detail-tabs">
            <el-tab-pane label="任务概况" name="brief">
              <div class="sw-field-grid three">
                <div class="sw-field"><span class="label">优先级</span><span class="val">{{ selected.priority === 'high' ? '紧急' : '一般' }}</span></div>
                <div class="sw-field"><span class="label">责任人</span><span class="val">{{ selected.owner || '未分派' }}</span></div>
                <div class="sw-field"><span class="label">责任单位</span><span class="val">{{ selected.team || '未分派' }}</span></div>
                <div class="sw-field"><span class="label">分派人</span><span class="val">{{ selected.assigner || '—' }}</span></div>
                <div class="sw-field"><span class="label">分派时间</span><span class="val">{{ selected.assignedAt ? fmtDateTime(selected.assignedAt) : '—' }}</span></div>
                <div class="sw-field"><span class="label">签收时间</span><span class="val">{{ selected.acceptedAt ? fmtDateTime(selected.acceptedAt) : '—' }}</span></div>
                <div class="sw-field"><span class="label">处置时限</span><span class="val" :class="overdue(selected) ? 'over' : ''">{{ selected.deadline ? fmtDateTime(selected.deadline) : '—' }}</span></div>
                <div class="sw-field"><span class="label">销号时间</span><span class="val">{{ selected.closedAt ? fmtDateTime(selected.closedAt) : '—' }}</span></div>
                <div class="sw-field"><span class="label">建议措施</span><span class="val">{{ selected.measures || suggestMeasures(selected) }}</span></div>
              </div>

              <div class="sw-snap-card">
                <div class="sw-panel-head">
                  <span class="t">触发快照</span>
                  <span class="sp muted">分派时自动带入，不接受手工改写</span>
                </div>
                <template v-if="alarm">
                  <div class="sw-field-grid three">
                    <div class="sw-field"><span class="label">预警位置</span><span class="val">{{ alarm.mileLabel }}</span></div>
                    <div class="sw-field"><span class="label">异常指标</span><span class="val">{{ indicatorText(alarm.indicator) }}</span></div>
                    <div class="sw-field"><span class="label">预警等级</span><span class="val"><el-tag size="small" :type="tagType(dictTone('level', alarm.level))" effect="plain">{{ dictLabel('level', alarm.level) }}</el-tag></span></div>
                    <div class="sw-field"><span class="label">触发时实测</span><span class="val">{{ num(alarm.actual, 2) }} {{ alarm.indicator === 'waterDepth' ? 'm' : 'm' }}</span></div>
                    <div class="sw-field"><span class="label">同期基准</span><span class="val">{{ num(alarm.baseline, 2) }} m（维护值）</span></div>
                    <div class="sw-field"><span class="label">差值</span><span class="val" :class="alarm.diff < 0 ? 'over' : ''">{{ alarm.diff > 0 ? '+' : '' }}{{ num(alarm.diff, 2) }} m</span></div>
                    <div class="sw-field"><span class="label">规则版本</span><span class="val">{{ alarm.ruleId }} · {{ alarm.ruleVersion }}</span></div>
                    <div class="sw-field"><span class="label">来源成果</span><span class="val">{{ alarm.sourceText }}</span></div>
                    <div class="sw-field"><span class="label">触发时间</span><span class="val">{{ fmtDateTime(alarm.lastAt) }}</span></div>
                  </div>
                  <div class="sw-note">{{ alarm.summary }}</div>
                </template>
                <div v-else class="sw-note warn">未找到关联预警，任务可能由人工创建，须核对来源。</div>
                <div class="sw-note info">核查要求：{{ selected.requirement || '未填写，须在分派时明确复测断面、资料与影像要求' }}</div>
              </div>

              <div class="sw-panel-head" style="margin-top: 8px">
                <span class="t">子任务</span>
                <span class="sp muted">全部完成后方可提交复核</span>
              </div>
              <div class="sw-check" v-for="(s, i) in selected.subtasks" :key="i">
                <el-checkbox :model-value="s.done" :disabled="!canEdit || selected.status === 'closed'" @change="toggleSub(s)">
                  {{ s.name }}
                </el-checkbox>
                <div class="std">{{ s.done ? '完成于 ' + fmtDateTime(s.at) : '未完成' }}</div>
              </div>
              <div v-if="!selected.subtasks.length" class="sw-empty">该任务未设置子任务</div>
            </el-tab-pane>

            <el-tab-pane label="现场办理" name="field">
              <div class="sw-field-status">
                <el-tag size="small" :type="fieldStatusOf(selected) === 'submitted' ? 'success' : 'warning'" effect="plain">
                  现场反馈：{{ fieldStatusOf(selected) === 'submitted' ? '已提交' : '草稿' }}
                </el-tag>
                <span class="muted">{{ selected.field && selected.field.savedAt ? '保存于 ' + fmtDateTime(selected.field.savedAt) : '尚未填写' }}{{ selected.field && selected.field.submittedAt ? ' · 提交于 ' + fmtDateTime(selected.field.submittedAt) : '' }}</span>
              </div>

              <template v-if="selected.field && selected.field.savedAt">
                <div class="sw-field-grid three">
                  <div class="sw-field"><span class="label">现场发现</span><span class="val">{{ selected.field.found }}</span></div>
                  <div class="sw-field"><span class="label">实际措施</span><span class="val">{{ selected.field.action }}</span></div>
                  <div class="sw-field"><span class="label">现场责任人</span><span class="val">{{ selected.field.person }}</span></div>
                  <div class="sw-field"><span class="label">作业开始</span><span class="val">{{ fmtDateTime(selected.field.workStart) }}</span></div>
                  <div class="sw-field"><span class="label">作业结束</span><span class="val">{{ fmtDateTime(selected.field.workEnd) }}</span></div>
                  <div class="sw-field"><span class="label">判断一致性</span><span class="val">{{ selected.field.inconsistent ? '与预警不一致' : '与预警一致' }}</span></div>
                </div>
                <div v-if="selected.field.inconsistent" class="sw-note warn">
                  <div>差异原因：{{ selected.field.diffReason }}</div>
                  <div>判断依据：{{ selected.field.diffBasis }}</div>
                </div>
                <div class="sw-panel-head"><span class="t">附件（{{ selected.field.attachments.length }}）</span><span class="sp muted">提交前校验可访问性</span></div>
                <div v-for="(f, i) in selected.field.attachments" :key="i" class="sw-attach-line">
                  <span>{{ f.name }} · {{ f.size }}</span>
                  <el-tag v-if="f.accessible === false" size="small" type="danger" effect="plain">不可访问</el-tag>
                </div>
                <div v-if="!selected.field.attachments.length" class="sw-note warn">缺少现场影像或复测成果附件，复核不得通过。</div>
              </template>
              <div v-else class="sw-empty">尚未填写现场办理记录：须包含现场发现、实际措施、作业起止时间、责任人员与附件。</div>

              <div class="sw-note">
                系统原始判定：{{ alarm ? levelText(selected) + '，实测 ' + num(alarm.actual, 2) + ' m，同期基准 ' + num(alarm.baseline, 2) + ' m，差值 ' + (alarm.diff > 0 ? '+' : '') + num(alarm.diff, 2) + ' m' : '—' }}。现场判断不一致时须填写差异原因与依据，系统原始判定不回写。
              </div>

              <div class="sw-actions">
                <el-button v-if="canEdit && selected.status !== 'closed' && selected.status !== 'toAssign'" size="small" type="primary" @click="openField">
                  {{ selected.field && selected.field.savedAt ? '修改现场记录' : '填写现场记录' }}
                </el-button>
              </div>
            </el-tab-pane>

            <el-tab-pane label="复核销号" name="review">
              <div class="sw-evidence-pair">
                <div class="sw-evidence-card">
                  <div class="sw-evidence-head">
                    <span class="t">触发时证据</span>
                    <span class="tag">系统原始记录</span>
                  </div>
                  <div class="sw-kv-line"><span>预警位置</span><b>{{ alarm ? alarm.mileLabel : '—' }}</b></div>
                  <div class="sw-kv-line"><span>异常指标</span><b>{{ alarm ? indicatorText(alarm.indicator) : '—' }}</b></div>
                  <div class="sw-kv-line"><span>触发时实测</span><b>{{ alarm ? num(alarm.actual, 2) + ' m' : '—' }}</b></div>
                  <div class="sw-kv-line"><span>同期基准</span><b>{{ alarm ? num(alarm.baseline, 2) + ' m（维护值）' : '—' }}</b></div>
                  <div class="sw-kv-line"><span>触发时差值</span><b :class="alarm && alarm.diff < 0 ? 'over' : ''">{{ alarm ? (alarm.diff > 0 ? '+' : '') + num(alarm.diff, 2) + ' m' : '—' }}</b></div>
                  <div class="sw-kv-line"><span>规则版本</span><b>{{ alarm ? alarm.ruleId + ' · ' + alarm.ruleVersion : '—' }}</b></div>
                  <div class="sw-kv-line"><span>来源成果</span><b>{{ alarm ? alarm.sourceText : '—' }}</b></div>
                  <div class="sw-kv-line"><span>触发时间</span><b>{{ alarm ? fmtDateTime(alarm.lastAt) : '—' }}</b></div>
                </div>

                <div class="sw-evidence-card" :class="{ bad: sustainedExceed }">
                  <div class="sw-evidence-head">
                    <span class="t">处置后证据</span>
                    <span class="tag">{{ selected.review && selected.review.retestDepth != null ? '已复测' : '缺复测' }}</span>
                  </div>
                  <div class="sw-kv-line"><span>复测时间</span><b>{{ selected.review && selected.review.retestAt ? fmtDateTime(selected.review.retestAt) : '未记录' }}</b></div>
                  <div class="sw-kv-line"><span>复测水深</span><b>{{ selected.review && selected.review.retestDepth != null ? selected.review.retestDepth + ' m' : '未记录' }}</b></div>
                  <div class="sw-kv-line"><span>同期基准</span><b>{{ reviewBase != null ? reviewBase + ' m' : '—' }}</b></div>
                  <div class="sw-kv-line"><span>处置后差值</span><b :class="retestDiff != null && retestDiff <= 0 ? 'over' : 'ok'">{{ retestDiff == null ? '—' : (retestDiff > 0 ? '+' : '') + num(retestDiff, 2) + ' m' }}</b></div>
                  <div class="sw-kv-line"><span>现场措施</span><b>{{ selected.field && selected.field.action ? selected.field.action : '—' }}</b></div>
                  <div class="sw-kv-line"><span>附件</span><b>{{ selected.field ? selected.field.attachments.length : 0 }} 个{{ hasBadAttachment ? '（含不可访问）' : '' }}</b></div>
                  <div class="sw-kv-line"><span>现场意见</span><b>{{ selected.field && selected.field.found ? selected.field.found : '—' }}</b></div>
                  <div class="sw-kv-line"><span>复核提交</span><b>{{ selected.review && selected.review.submittedAt ? fmtDateTime(selected.review.submittedAt) : '未提交' }}</b></div>
                </div>
              </div>

              <div class="sw-review-meta">
                <span>关联任务进度：<b>{{ doneCount(selected) }} / {{ selected.subtasks.length }}</b> 项子任务完成</span>
                <span>现场判断：<b>{{ selected.field && selected.field.inconsistent ? '与预警不一致' : '与预警一致' }}</b></span>
                <span>最新状态：<b>{{ statusText(selected.status) }}</b> · {{ latestText }}</span>
              </div>

              <div v-if="selected.status === 'closed'" class="sw-note ok">已销号，复核证据与通知留痕仅作追溯，不可再次提交。</div>
              <div v-else-if="blocks.length" class="sw-note bad">
                <div class="sw-strong">阻断条件（逐项满足后方可销号）</div>
                <div v-for="(b, i) in blocks" :key="i">· {{ b }}</div>
              </div>
              <div v-else class="sw-note ok">复核前置条件满足，可提交复核结论。</div>

              <div v-if="sustainedExceed" class="sw-exception">
                <div class="sw-strong">待授权例外</div>
                <div>持续超限：复测仍不高于同期基准。须由技术负责人授权例外并记录依据，当前未授权，不得销号。</div>
              </div>

              <div class="sw-actions" v-if="canReview">
                <el-button v-if="selected.status === 'processing'" size="small" @click="openRetest">录入复测结果</el-button>
                <el-button v-if="selected.status === 'processing'" size="small" type="primary" @click="submitReview">提交复核</el-button>
                <el-button v-if="selected.status === 'toReview'" size="small" type="primary" :disabled="blocks.length > 0" @click="passReview">复核通过并销号</el-button>
                <el-button v-if="selected.status === 'toReview'" size="small" type="danger" plain @click="openReturn">退回补充</el-button>
              </div>
              <div v-else class="sw-note">当前角色无复核权限，仅可查看复核证据。</div>
            </el-tab-pane>

            <el-tab-pane label="通知与留痕" name="trace">
              <div class="sw-panel-head">
                <span class="t">通知记录</span>
                <span class="sp">
                  <el-button v-if="canEdit && notifyFailed(selected)" size="small" type="danger" plain @click="resend">补发通知</el-button>
                </span>
              </div>
              <el-table :data="selected.notify" size="small" empty-text="暂无通知记录">
                <el-table-column prop="name" label="接收人" width="86" />
                <el-table-column prop="channel" label="渠道" width="82" />
                <el-table-column label="状态" width="78">
                  <template #default="{ row }">
                    <el-tag size="small" :type="row.status === 'sent' ? 'success' : row.status === 'failed' ? 'danger' : 'warning'" effect="plain">
                      {{ row.status === 'sent' ? '已送达' : row.status === 'failed' ? '失败' : '重试中' }}
                    </el-tag>
                  </template>
                </el-table-column>
                <el-table-column label="回执时间" width="104">
                  <template #default="{ row }">{{ fmtDateTime(row.at) }}</template>
                </el-table-column>
                <el-table-column label="失败原因" min-width="110">
                  <template #default="{ row }">{{ row.error || '—' }}</template>
                </el-table-column>
              </el-table>

              <div class="sw-panel-head" style="margin-top: 10px"><span class="t">办理留痕</span><span class="sp muted">转派、催办、退回、再次提交与销号均可追溯</span></div>
              <div class="sw-timeline">
                <div v-for="(t, i) in selected.timeline" :key="i" class="sw-tl-item" :class="{ done: i === 0 }">
                  <div class="h">{{ t.action }}</div>
                  <div class="n">{{ t.user }}{{ t.note ? ' · ' + t.note : '' }}</div>
                  <div class="t">{{ fmtDateTime(t.at) }}</div>
                </div>
              </div>
            </el-tab-pane>
          </el-tabs>

          <div class="sw-actions">
            <el-button v-if="canPublish && selected.status === 'toAssign'" size="small" type="primary" @click="openAssign">分派任务</el-button>
            <el-button v-if="canEdit && selected.status === 'toAccept'" size="small" type="primary" @click="accept">签收任务</el-button>
            <el-button v-if="canPublish && selected.status !== 'closed'" size="small" @click="openTransfer">转派</el-button>
            <el-button v-if="canPublish && (selected.status === 'toAccept' || selected.status === 'processing')" size="small" @click="urge">催办</el-button>
            <el-button size="small" @click="goAlarm">查看关联预警</el-button>
            <span class="muted" style="margin-left: auto">当前角色：{{ rolePerm.label }}</span>
          </div>
        </div>
      </div>
    </div>

    <el-dialog v-model="assignVisible" title="分派处置任务" width="680px" destroy-on-close>
      <div class="sw-snap-card" v-if="alarm">
        <div class="sw-panel-head"><span class="t">预警位置与异常指标</span><span class="sp muted">分派时默认带入</span></div>
        <div class="sw-field-grid three">
          <div class="sw-field"><span class="label">预警位置</span><span class="val">{{ alarm.mileLabel }}</span></div>
          <div class="sw-field"><span class="label">异常指标</span><span class="val">{{ indicatorText(alarm.indicator) }}</span></div>
          <div class="sw-field"><span class="label">等级</span><span class="val">{{ dictLabel('level', alarm.level) }}</span></div>
          <div class="sw-field"><span class="label">实测 / 基准</span><span class="val">{{ num(alarm.actual, 2) }} / {{ num(alarm.baseline, 2) }} m</span></div>
          <div class="sw-field"><span class="label">差值</span><span class="val over">{{ alarm.diff > 0 ? '+' : '' }}{{ num(alarm.diff, 2) }} m</span></div>
          <div class="sw-field"><span class="label">触发快照</span><span class="val">{{ alarm.ruleId }} · {{ fmtDateTime(alarm.lastAt) }}</span></div>
        </div>
        <div class="sw-note">建议措施：{{ selected ? suggestMeasures(selected) : '—' }} · 来源：{{ alarm.sourceText }}</div>
      </div>
      <el-form label-width="92px" size="small" style="margin-top: 8px">
        <el-form-item label="任务">
          <span class="sw-mono">{{ selected.id }} · {{ segName(selected.segmentId) }}</span>
        </el-form-item>
        <el-form-item label="风险等级">
          <el-radio-group v-model="assign.priority">
            <el-radio value="high">风险高</el-radio>
            <el-radio value="normal">风险中</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="责任人">
          <el-select v-model="assign.owner" placeholder="选择责任人" style="width: 100%">
            <el-option v-for="a in ASSIGNEES" :key="a.value" :label="a.label" :value="a.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="处置时限">
          <el-date-picker v-model="assign.deadlineDate" type="datetime" style="width: 100%" />
        </el-form-item>
        <el-form-item label="建议措施">
          <el-input v-model="assign.measures" type="textarea" :rows="2" placeholder="默认带入建议措施，可调整" />
        </el-form-item>
        <el-form-item label="核查要求">
          <el-input v-model="assign.requirement" type="textarea" :rows="3" placeholder="写清复测断面、资料与影像要求（至少 6 个字）" />
        </el-form-item>
        <el-form-item label="通知渠道">
          <el-select v-model="assign.channel" style="width: 100%">
            <el-option v-for="c in CHANNELS" :key="c.value" :label="c.label" :value="c.value" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button size="small" @click="assignVisible = false">取消</el-button>
        <el-button size="small" type="primary" @click="submitAssign">确认分派</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="fieldVisible" title="现场办理反馈" width="700px" destroy-on-close>
      <div class="sw-note">
        系统原始判定：{{ alarm ? levelText(selected) + '，实测 ' + num(alarm.actual, 2) + ' m，基准 ' + num(alarm.baseline, 2) + ' m，差值 ' + (alarm.diff > 0 ? '+' : '') + num(alarm.diff, 2) + ' m' : '—' }}。现场判断不一致时须说明差异原因与依据，系统判定不被覆盖。
      </div>
      <el-form label-width="104px" size="small" style="margin-top: 8px">
        <el-form-item label="现场发现">
          <el-input v-model="field.found" type="textarea" :rows="2" placeholder="浅点位置、范围、与成果的一致性（至少 6 个字）" />
        </el-form-item>
        <el-form-item label="实际措施">
          <el-input v-model="field.action" type="textarea" :rows="2" placeholder="疏浚方式、方量、扫测等（至少 4 个字）" />
        </el-form-item>
        <el-form-item label="现场责任人">
          <el-input v-model="field.person" placeholder="填写现场负责人" />
        </el-form-item>
        <el-form-item label="作业开始">
          <el-date-picker v-model="field.workStartDate" type="datetime" style="width: 100%" />
        </el-form-item>
        <el-form-item label="作业结束">
          <el-date-picker v-model="field.workEndDate" type="datetime" style="width: 100%" />
        </el-form-item>
        <el-form-item label="判断一致">
          <el-radio-group v-model="field.consistent">
            <el-radio :value="true">与预警一致</el-radio>
            <el-radio :value="false">与预警不一致</el-radio>
          </el-radio-group>
        </el-form-item>
        <template v-if="!field.consistent">
          <el-form-item label="差异原因">
            <el-input v-model="field.diffReason" type="textarea" :rows="2" placeholder="说明现场判断与预警不一致的原因（至少 6 个字）" />
          </el-form-item>
          <el-form-item label="判断依据">
            <el-input v-model="field.diffBasis" type="textarea" :rows="2" placeholder="复测、巡查、影像等依据（至少 6 个字）" />
          </el-form-item>
        </template>
        <el-form-item label="附件">
          <div style="width: 100%">
            <div v-for="(f, i) in field.attachments" :key="i" class="sw-attach-line">
              <span>{{ f.name }} · {{ f.size }}</span>
              <el-tag v-if="f.accessible === false" size="small" type="danger" effect="plain">不可访问</el-tag>
              <el-button link type="danger" @click="removeAttachment(i)">移除</el-button>
            </div>
            <el-button size="small" @click="addAttachment">添加现场附件</el-button>
            <el-button size="small" @click="addRetestFile">添加复测成果（演示）</el-button>
            <el-button size="small" @click="addBadAttachment">添加不可访问附件（演示）</el-button>
          </div>
        </el-form-item>
      </el-form>
      <div v-if="fieldErrs.length" class="sw-note bad">
        <div class="sw-strong">提交前须修正</div>
        <div v-for="(e, i) in fieldErrs" :key="i">· {{ e }}</div>
      </div>
      <template #footer>
        <el-button size="small" @click="fieldVisible = false">取消</el-button>
        <el-button size="small" @click="saveField('draft')">保存草稿</el-button>
        <el-button size="small" type="primary" @click="saveField('submit')">提交反馈</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="retestVisible" title="录入处置后复测" width="520px" destroy-on-close>
      <el-form label-width="92px" size="small">
        <el-form-item label="复测时间">
          <el-date-picker v-model="retest.at" type="datetime" style="width: 100%" />
        </el-form-item>
        <el-form-item label="复测水深">
          <el-input-number v-model="retest.depth" :min="0" :step="0.01" :precision="2" style="width: 160px" />
          <span class="muted" style="margin-left: 8px">m，须与同期基准比较</span>
        </el-form-item>
      </el-form>
      <div class="sw-note warn">复测成果须为已采用的正式成果，不得引用待核查测次；复测报告须作为附件上传。</div>
      <template #footer>
        <el-button size="small" @click="retestVisible = false">取消</el-button>
        <el-button size="small" type="primary" @click="submitRetest">保存复测</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="returnVisible" title="退回补充" width="560px" destroy-on-close>
      <div class="sw-note bad">退回后任务回到处置中，须重新提交现场反馈与复核材料；系统保留本次退回记录。</div>
      <el-form label-width="92px" size="small" style="margin-top: 8px">
        <el-form-item label="存在问题">
          <el-input v-model="returnProblem" type="textarea" :rows="3" placeholder="写清证据不足、数据异常或整改不到位的问题（至少 6 个字）" />
        </el-form-item>
        <el-form-item label="补充要求">
          <el-input v-model="returnRequirement" type="textarea" :rows="3" placeholder="写清需补充的材料、复测断面与完成时限（至少 6 个字）" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button size="small" @click="returnVisible = false">取消</el-button>
        <el-button size="small" type="danger" @click="submitReturn">确认退回</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="transferVisible" title="转派处置任务" width="520px" destroy-on-close>
      <el-form label-width="92px" size="small">
        <el-form-item label="转派给">
          <el-select v-model="transfer.owner" placeholder="选择接收人" style="width: 100%">
            <el-option v-for="a in ASSIGNEES" :key="a.value" :label="a.label" :value="a.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="转派原因">
          <el-input v-model="transfer.reason" type="textarea" :rows="3" placeholder="说明转派原因与交接事项（至少 6 个字）" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button size="small" @click="transferVisible = false">取消</el-button>
        <el-button size="small" type="primary" @click="submitTransfer">确认转派</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import {
  TASKS, ASSIGNEES, CHANNELS, SAMPLE_TAG, overdue, overdueText, reviewBlocks,
  validateDispatch, validateField, validateReturn, addTimeline, pushNotify
} from '../mock/scale-disposal.js'
import { alarmById } from '../mock/scale-alarm.js'
import { SEGMENTS, ROLES, segmentById, fmtDateTime, num, dictLabel, dictTone, tagType } from '../mock/scale-common.js'

const route = useRoute()
const router = useRouter()

const role = ref('admin')
const rolePerm = computed(() => ROLES.find((r) => r.value === role.value) || ROLES[3])
const canEdit = computed(() => !!rolePerm.value.canEdit)
const canPublish = computed(() => !!rolePerm.value.canPublish)
const canReview = computed(() => !!rolePerm.value.canReview)

const STATUS_OPTIONS = [
  { value: 'toAssign', label: '待分派' },
  { value: 'toAccept', label: '待签收' },
  { value: 'processing', label: '处置中' },
  { value: 'toReview', label: '待复核' },
  { value: 'closed', label: '已销号' }
]
const STATUS_TEXT = { toAssign: '待分派', toAccept: '待签收', processing: '处置中', toReview: '待复核', closed: '已销号' }
const STEPS = ['待分派', '待签收', '处置中', '待复核', '已销号']
const STEP_INDEX = { toAssign: 0, toAccept: 1, processing: 2, toReview: 3, closed: 4 }

const tasks = ref(JSON.parse(JSON.stringify(TASKS)))
const fStatus = ref('all')
const fPriority = ref('')
const fSegment = ref('')
const fOverdue = ref(false)
const fKeyword = ref('')
const pickedId = ref('')
const lastSync = ref(Date.now())

function segName(id) {
  const s = segmentById(id)
  return s ? s.name : id
}
function statusText(s) { return STATUS_TEXT[s] || dictLabel('taskStatus', s) }
function indicatorText(k) { return k === 'waterDepth' ? '水深' : k === 'width' ? '有效宽度' : '弯曲半径' }
function alarmOf(t) { return t ? alarmById(t.alarmId) : null }
function levelText(t) { const a = alarmOf(t); return a ? dictLabel('level', a.level) : '—' }
function levelTone(t) { const a = alarmOf(t); return a ? dictTone('level', a.level) : 'mute' }
function doneCount(t) { return (t.subtasks || []).filter((s) => s.done).length }
function notifyFailed(t) { return (t.notify || []).some((n) => n.status === 'failed') }
function fieldStatusOf(t) {
  if (!t || !t.field || !t.field.savedAt) return 'none'
  return t.field.status || 'submitted'
}
function suggestMeasures(t) {
  const a = alarmOf(t)
  if (!a) return t.measures || '现场核查 + 复测'
  if (a.level === 'severe') return '限制通航 + 维护性疏浚 + 复测'
  if (a.level === 'serious') return '限制吃水 + 局部清淤 + 复测'
  return '加密监测 + 视复测结果处置'
}
function latestTime(t) {
  if (!t || !t.timeline || !t.timeline.length) return 0
  return t.timeline[0].at || 0
}
function markSync() { lastSync.value = Date.now() }

const filtered = computed(() => {
  const kw = fKeyword.value.trim()
  const list = tasks.value.filter((t) => {
    if (fStatus.value !== 'all' && t.status !== fStatus.value) return false
    if (fPriority.value && t.priority !== fPriority.value) return false
    if (fSegment.value && t.segmentId !== fSegment.value) return false
    if (fOverdue.value && !overdue(t)) return false
    if (kw) {
      const a = alarmOf(t)
      const hay = [t.id, t.alarmId, t.owner, t.team, t.measures, t.requirement, segName(t.segmentId), a ? a.mileLabel : ''].join(' ')
      if (hay.indexOf(kw) < 0) return false
    }
    return true
  })
  list.sort((a, b) => {
    const oa = overdue(a) ? 0 : 1
    const ob = overdue(b) ? 0 : 1
    if (oa !== ob) return oa - ob
    const ra = STEP_INDEX[a.status] == null ? 9 : STEP_INDEX[a.status]
    const rb = STEP_INDEX[b.status] == null ? 9 : STEP_INDEX[b.status]
    if (ra !== rb) return ra - rb
    return latestTime(b) - latestTime(a)
  })
  return list
})

const selected = computed(() => {
  const hit = filtered.value.find((t) => t.id === pickedId.value)
  return hit || filtered.value[0] || null
})
const alarm = computed(() => (selected.value ? alarmOf(selected.value) : null))
const stepIndex = computed(() => (selected.value ? (STEP_INDEX[selected.value.status] == null ? 0 : STEP_INDEX[selected.value.status]) : 0))
const blocks = computed(() => (selected.value ? reviewBlocks(selected.value) : []))
const latestText = computed(() => (selected.value && latestTime(selected.value) ? fmtDateTime(latestTime(selected.value)) : '—'))
const hasNewer = computed(() => !!(selected.value && latestTime(selected.value) > lastSync.value))
const overdueCount = computed(() => tasks.value.filter((t) => overdue(t)).length)
const hasBadAttachment = computed(() => !!(selected.value && selected.value.field && (selected.value.field.attachments || []).some((a) => a.accessible === false)))
const reviewBase = computed(() => {
  const t = selected.value
  if (!t) return null
  const r = t.review || {}
  if (r.baseline) return r.baseline
  const a = alarmOf(t)
  if (a && a.baseline) return a.baseline
  const s = segmentById(t.segmentId)
  return s ? s.maintain.waterDepth : null
})
const retestDiff = computed(() => {
  const t = selected.value
  if (!t || !t.review || t.review.retestDepth == null || reviewBase.value == null) return null
  return t.review.retestDepth - reviewBase.value
})
const sustainedExceed = computed(() => retestDiff.value != null && retestDiff.value <= 0)

const kpis = computed(() => {
  const act = tasks.value
  return [
    { k: '待分派', v: act.filter((t) => t.status === 'toAssign').length, f: '须尽快指定人员与时限', tone: 'bad', status: 'toAssign' },
    { k: '待签收', v: act.filter((t) => t.status === 'toAccept').length, f: '通知失败保留任务待补发', tone: 'warn', status: 'toAccept' },
    { k: '处置中', v: act.filter((t) => t.status === 'processing').length, f: '现场作业与证据补充', tone: 'info', status: 'processing' },
    { k: '待复核', v: act.filter((t) => t.status === 'toReview').length, f: '复核前须有复测与附件', tone: 'warn', status: 'toReview' },
    { k: '已销号', v: act.filter((t) => t.status === 'closed').length, f: '闭环留痕，可追溯', tone: 'ok', status: 'closed' }
  ]
})

const tab = ref('brief')
function pickRow(row) {
  pickedId.value = row.id
  tab.value = 'brief'
  markSync()
}
function rowClass({ row }) {
  const cls = []
  if (row.id === (selected.value || {}).id) cls.push('is-picked')
  if (overdue(row)) cls.push('is-over')
  return cls.join(' ')
}
function toggleSub(s) {
  if (!canEdit.value || !selected.value || selected.value.status === 'closed') return
  s.done = !s.done
  s.at = s.done ? Date.now() : null
  markSync()
  ElMessage.success(s.done ? '演示：子任务已完成' : '演示：已取消完成标记')
}

const assignVisible = ref(false)
const assign = ref({ priority: 'high', owner: '', deadlineDate: new Date(Date.now() + 2 * 86400000), measures: '', requirement: '', channel: 'app' })
function openAssign() {
  const a = alarm.value
  assign.value = {
    priority: selected.value.priority || 'high',
    owner: '',
    deadlineDate: new Date(Date.now() + 2 * 86400000),
    measures: selected.value.measures || suggestMeasures(selected.value),
    requirement: selected.value.requirement || (a ? '处置后复测 ' + a.mileLabel + ' 不少于 2 个断面，附复测报告与现场影像，不得引用待核查成果' : ''),
    channel: 'app'
  }
  assignVisible.value = true
}
function submitAssign() {
  const deadline = assign.value.deadlineDate ? new Date(assign.value.deadlineDate).getTime() : 0
  const errs = validateDispatch({ owner: assign.value.owner, deadline: deadline, requirement: assign.value.requirement })
  if (!assign.value.channel) errs.push('须选择通知渠道')
  if (errs.length) {
    ElMessage.warning(errs[0])
    return
  }
  const t = selected.value
  const who = ASSIGNEES.find((a) => a.value === assign.value.owner)
  const ch = CHANNELS.find((c) => c.value === assign.value.channel)
  t.owner = who ? who.label.split(' · ')[0] : ''
  t.team = who ? who.team : ''
  t.assigner = '王海'
  t.priority = assign.value.priority
  t.assignedAt = Date.now()
  t.deadline = deadline
  t.measures = assign.value.measures.trim() || suggestMeasures(t)
  t.requirement = assign.value.requirement.trim()
  t.status = 'toAccept'
  addTimeline(t, '王海', '分派任务', '限 ' + fmtDateTime(deadline) + ' 前完成；核查要求：' + t.requirement + '；通知渠道：' + (ch ? ch.label : 'APP 推送'))
  pushNotify(t, t.owner, ch ? ch.label : 'APP 推送')
  assignVisible.value = false
  markSync()
  ElMessage.success('演示：已分派给 ' + t.owner + '，通知已发送并记录回执')
}
function accept() {
  const t = selected.value
  t.status = 'processing'
  t.acceptedAt = Date.now()
  addTimeline(t, t.owner || '责任人', '签收', '')
  markSync()
  ElMessage.success('演示：任务已签收，进入处置中')
}

const transferVisible = ref(false)
const transfer = ref({ owner: '', reason: '' })
function openTransfer() {
  transfer.value = { owner: '', reason: '' }
  transferVisible.value = true
}
function submitTransfer() {
  if (!transfer.value.owner) { ElMessage.warning('请选择接收人'); return }
  if (transfer.value.reason.trim().length < 6) { ElMessage.warning('请填写不少于 6 个字的转派原因'); return }
  const t = selected.value
  const who = ASSIGNEES.find((a) => a.value === transfer.value.owner)
  const from = t.owner || '未分派'
  t.owner = who ? who.label.split(' · ')[0] : ''
  t.team = who ? who.team : ''
  addTimeline(t, '王海', '转派', from + ' → ' + t.owner + '；原因：' + transfer.value.reason.trim())
  pushNotify(t, t.owner, 'APP 推送')
  transferVisible.value = false
  markSync()
  ElMessage.success('演示：任务已转派给 ' + t.owner + '，原办理记录保留')
}
function urge() {
  const t = selected.value
  addTimeline(t, '王海', '催办', '已通过短信催办，请按期反馈处置进展')
  pushNotify(t, t.owner || '责任人', '短信')
  markSync()
  ElMessage.success('演示：已催办并记录回执')
}

const fieldVisible = ref(false)
const fieldErrs = ref([])
const field = ref({ found: '', action: '', person: '', workStartDate: null, workEndDate: null, attachments: [], consistent: true, diffReason: '', diffBasis: '' })
function openField() {
  const f = selected.value.field || {}
  field.value = {
    found: f.found || '',
    action: f.action || '',
    person: f.person || '',
    workStartDate: f.workStart ? new Date(f.workStart) : new Date(Date.now() - 86400000),
    workEndDate: f.workEnd ? new Date(f.workEnd) : new Date(),
    attachments: (f.attachments || []).slice(),
    consistent: !f.inconsistent,
    diffReason: f.diffReason || '',
    diffBasis: f.diffBasis || ''
  }
  fieldErrs.value = []
  fieldVisible.value = true
}
function addAttachment() {
  const d = new Date()
  const pad = (n) => String(n).padStart(2, '0')
  field.value.attachments.push({ name: '现场影像_' + d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()) + '_' + (field.value.attachments.length + 1) + '.jpg', size: '1.6 MB', accessible: true })
}
function addRetestFile() {
  field.value.attachments.push({ name: '复测报告_演示.pdf', size: '1.2 MB', accessible: true })
}
function addBadAttachment() {
  field.value.attachments.push({ name: '现场影像_损坏文件.jpg', size: '0 B', accessible: false })
}
function removeAttachment(i) {
  field.value.attachments.splice(i, 1)
}
function checkField(forSubmit) {
  const workStart = field.value.workStartDate ? new Date(field.value.workStartDate).getTime() : 0
  const workEnd = field.value.workEndDate ? new Date(field.value.workEndDate).getTime() : 0
  const errs = validateField({
    found: field.value.found,
    action: field.value.action,
    person: field.value.person,
    workStart,
    workEnd,
    inconsistent: !field.value.consistent,
    diffReason: field.value.diffReason,
    diffBasis: field.value.diffBasis
  })
  if (forSubmit) {
    if (!field.value.attachments.length) errs.push('提交前须至少上传 1 个现场影像或复测成果附件')
    const bad = field.value.attachments.filter((a) => a.accessible === false)
    if (bad.length) errs.push('附件不可访问：' + bad.map((a) => a.name).join('、') + '，请移除后重新上传')
  } else if (!field.value.found.trim() && !field.value.action.trim()) {
    errs.push('草稿至少填写现场发现或实际措施')
  }
  fieldErrs.value = errs
  return errs
}
function saveField(mode) {
  const errs = checkField(mode === 'submit')
  if (errs.length) {
    ElMessage.warning('有 ' + errs.length + ' 项待修正')
    return
  }
  const t = selected.value
  const workStart = new Date(field.value.workStartDate).getTime()
  const workEnd = new Date(field.value.workEndDate).getTime()
  t.field = {
    found: field.value.found.trim(),
    action: field.value.action.trim(),
    person: field.value.person,
    workStart,
    workEnd,
    attachments: field.value.attachments,
    inconsistent: !field.value.consistent,
    diffReason: field.value.consistent ? '' : field.value.diffReason.trim(),
    diffBasis: field.value.consistent ? '' : field.value.diffBasis.trim(),
    status: mode === 'submit' ? 'submitted' : 'draft',
    submittedAt: mode === 'submit' ? Date.now() : (t.field && t.field.submittedAt) || null,
    savedAt: Date.now()
  }
  addTimeline(t, t.owner || '责任人', mode === 'submit' ? '提交现场反馈' : '保存现场草稿', mode === 'submit' ? '附件 ' + t.field.attachments.length + ' 个，已校验可访问性' : '可继续补充后提交')
  fieldVisible.value = false
  markSync()
  ElMessage.success(mode === 'submit' ? '演示：现场反馈已提交，进入复核准备' : '演示：现场草稿已保存')
}

const retestVisible = ref(false)
const retest = ref({ at: new Date(), depth: null })
function openRetest() {
  const r = (selected.value && selected.value.review) || {}
  retest.value = { at: r.retestAt ? new Date(r.retestAt) : new Date(), depth: r.retestDepth == null ? null : r.retestDepth }
  retestVisible.value = true
}
function submitRetest() {
  if (!retest.value.depth) { ElMessage.warning('请填写复测水深'); return }
  const t = selected.value
  const seg = segmentById(t.segmentId)
  t.review = Object.assign({}, t.review || {}, {
    submittedAt: (t.review && t.review.submittedAt) || null,
    retestAt: new Date(retest.value.at).getTime(),
    retestDepth: retest.value.depth,
    baseline: (t.review && t.review.baseline) || (seg ? seg.maintain.waterDepth : 0),
    result: retest.value.depth > ((t.review && t.review.baseline) || (seg ? seg.maintain.waterDepth : 0)) ? 'pass' : 'fail'
  })
  addTimeline(t, t.owner || '责任人', '录入复测', '复测 ' + retest.value.depth + ' m，同期基准 ' + t.review.baseline + ' m')
  retestVisible.value = false
  markSync()
  ElMessage.success('演示：复测结果已记录，复核证据已更新')
}

function submitReview() {
  const t = selected.value
  const missing = []
  if (fieldStatusOf(t) !== 'submitted') missing.push('现场反馈未提交')
  if (!t.review || t.review.retestDepth == null) missing.push('缺少处置后复测成果')
  const undone = (t.subtasks || []).filter((s) => !s.done)
  if (undone.length) missing.push('子任务未完成：' + undone.map((s) => s.name).join('、'))
  if (missing.length) {
    ElMessage.warning(missing.join('；'))
    return
  }
  t.review.submittedAt = Date.now()
  t.status = 'toReview'
  addTimeline(t, t.owner || '责任人', '提交复核', '复测 ' + t.review.retestDepth + ' m')
  markSync()
  tab.value = 'review'
  ElMessage.success('演示：已提交复核，等待复核结论')
}

function passReview() {
  const t = selected.value
  if (blocks.value.length) {
    ElMessage.warning('存在阻断条件，不得销号')
    return
  }
  t.review.reviewer = '王海'
  t.review.reviewedAt = Date.now()
  t.review.result = 'pass'
  t.review.opinion = '复测 ' + t.review.retestDepth + ' m，高于同期基准 ' + t.review.baseline + ' m，证据齐全，同意销号'
  t.status = 'closed'
  t.closedAt = Date.now()
  addTimeline(t, '王海', '复核通过并销号', t.review.opinion)
  markSync()
  ElMessage.success('演示：复核通过，任务已销号')
}

const returnVisible = ref(false)
const returnProblem = ref('')
const returnRequirement = ref('')
function openReturn() {
  returnProblem.value = ''
  returnRequirement.value = ''
  returnVisible.value = true
}
function submitReturn() {
  const errs = validateReturn({ problem: returnProblem.value, requirement: returnRequirement.value })
  if (errs.length) { ElMessage.warning(errs[0]); return }
  const t = selected.value
  t.review = Object.assign({}, t.review || {}, {
    result: 'fail',
    reviewer: '王海',
    reviewedAt: Date.now(),
    returnProblem: returnProblem.value.trim(),
    returnRequirement: returnRequirement.value.trim()
  })
  t.status = 'processing'
  addTimeline(t, '王海', '退回补充', '问题：' + returnProblem.value.trim() + '；补充要求：' + returnRequirement.value.trim())
  returnVisible.value = false
  markSync()
  tab.value = 'field'
  ElMessage.success('演示：已退回补充，任务回到处置中')
}

function resend() {
  const t = selected.value
  pushNotify(t, t.owner || '责任人', '短信')
  addTimeline(t, '系统', '补发通知', '保留原失败记录，重试关联原任务')
  markSync()
  ElMessage.success('演示：已补发通知，回执重试中')
}

function syncLatest() {
  lastSync.value = Date.now()
  ElMessage.success('演示：已同步最新状态')
}
function goAlarm() { router.push({ path: '/scale/alarm' }) }

function csvCell(v) {
  return '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"'
}
function exportTasks() {
  const head = ['任务号', '预警号', '状态', '风险等级', '航段', '里程', '预警等级', '责任单位', '责任人', '时限', '逾期', '子任务', '现场反馈', '复核结果', '通知状态']
  const rows = filtered.value.map((t) => {
    const a = alarmOf(t)
    return [
      t.id, t.alarmId, statusText(t.status), t.priority === 'high' ? '高' : '中', segName(t.segmentId), a ? a.mileLabel : '',
      levelText(t), t.team || '', t.owner || '未分派', t.deadline ? fmtDateTime(t.deadline) : '', overdue(t) ? overdueText(t) : '',
      doneCount(t) + '/' + (t.subtasks || []).length, fieldStatusOf(t) === 'submitted' ? '已提交' : fieldStatusOf(t) === 'draft' ? '草稿' : '未填写',
      t.review ? (t.review.result === 'pass' ? '通过' : t.review.result === 'fail' ? '未通过/退回' : '待复核') : '—',
      notifyFailed(t) ? '待补发' : '正常'
    ]
  })
  const text = [head].concat(rows).map((r) => r.map(csvCell).join(',')).join('\r\n')
  const blob = new Blob(['\ufeff' + text], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const el = document.createElement('a')
  el.href = url
  el.download = '预警处置台账.csv'
  el.click()
  URL.revokeObjectURL(url)
  ElMessage.success('已导出 ' + rows.length + ' 个处置任务')
}
function refresh() {
  markSync()
  ElMessage.success('演示：已刷新处置任务与通知状态')
}

watch(() => route.query.task, (v) => {
  if (v) pickedId.value = String(v)
}, { immediate: true })
watch(selected, (t) => { if (t) markSync() })
</script>

<style scoped>
.pri-high { color: #e04a4a; font-weight: 600; }
.over { color: #e04a4a; }
.ok { color: #019c6c; }
.sw-disposal-grid { display: grid; grid-template-columns: minmax(0, 1fr) 500px; gap: 12px; align-items: start; }
.sw-task-head { position: sticky; top: 0; z-index: 6; display: block; padding: 10px 12px; margin: -14px -14px 10px; background: #fff; border-bottom: 1px solid #e6ebf2; }
.sw-task-title { font-size: 15px; font-weight: 600; color: #1f2d3d; }
.sw-task-sub { margin-top: 3px; font-size: 12px; color: #7a8899; }
.sw-task-tags { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; justify-content: flex-start; margin-top: 6px; }
.sw-disposal-grid .sw-field-grid.three { grid-template-columns: repeat(2, minmax(0, 1fr)); }
.sw-concurrent { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 7px 10px; margin-bottom: 10px; font-size: 12px; color: #5a6b80; background: #f5f8fc; border: 1px solid #e3eaf3; border-radius: 4px; }
.sw-concurrent.warn { color: #8a5b00; background: #fff8e8; border-color: #f3dca8; }
.sw-snap-card { margin: 10px 0; padding: 10px; background: #f8fafc; border: 1px solid #e6ebf2; border-radius: 4px; }
.sw-evidence-pair { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 10px; }
.sw-evidence-card { padding: 9px 10px; border: 1px solid #e6ebf2; border-radius: 4px; background: #fbfcfe; }
.sw-evidence-card :deep(.sw-kv-line) { gap: 6px; }
.sw-evidence-card.bad { border-color: #f0b7b7; background: #fff7f7; }
.sw-evidence-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 6px; }
.sw-evidence-head .t { font-weight: 600; color: #1f2d3d; }
.sw-evidence-head .tag { font-size: 11px; color: #7a8899; }
.sw-review-meta { display: flex; flex-wrap: wrap; gap: 18px; margin: 10px 0; padding: 8px 10px; background: #f5f8fc; border-radius: 4px; font-size: 12px; color: #5a6b80; }
.sw-field-status { display: flex; align-items: center; gap: 10px; margin-bottom: 8px; }
.sw-attach-line { display: flex; align-items: center; gap: 8px; padding: 3px 0; font-size: 12px; }
.sw-exception { margin-top: 8px; padding: 8px 10px; border: 1px dashed #e6a20b; background: #fffaf0; border-radius: 4px; color: #8a5b00; font-size: 12px; }
.sw-overdue-mark { display: inline-flex; align-items: center; padding: 2px 10px; font-size: 12px; color: #e04a4a; background: #fff2f0; border: 1px solid #f5c2c0; border-radius: 12px; cursor: pointer; }
.sw-overdue-mark.on { color: #fff; background: #e04a4a; border-color: #e04a4a; }
.sw-kpi { cursor: pointer; }
.sw-kpi.on { box-shadow: inset 0 0 0 1px #006fff; }
:deep(.el-table__row) { cursor: pointer; }
:deep(.el-table__row.is-picked) { background: #eef5ff; }
:deep(.el-table__row.is-picked td) { background: #eef5ff; }
:deep(.el-table__row.is-over td:first-child) { box-shadow: inset 3px 0 0 #e04a4a; }
@media (max-width: 1520px) {
  .sw-disposal-grid { grid-template-columns: minmax(0, 1fr); }
  .sw-evidence-pair { grid-template-columns: minmax(0, 1fr); }
}
</style>