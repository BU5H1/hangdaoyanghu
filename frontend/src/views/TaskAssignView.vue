<template>
  <div class="page-wrap task-assign">
    <el-breadcrumb separator="›" class="crumb">
      <el-breadcrumb-item>航道养护尺度动态管理</el-breadcrumb-item>
      <el-breadcrumb-item>航道养护计划尺度管理</el-breadcrumb-item>
      <el-breadcrumb-item>任务指派与执行</el-breadcrumb-item>
    </el-breadcrumb>

    <div class="page-head">
      <div>
        <h3>任务指派与执行</h3>
        <p class="sub">
          指派带出已发布班次核对承办人与资源，通知送达与班组签收分开记录、失败可重发；执行中按任务版本接收移动端反馈（同任务重复回执去重）；
          验收并列任务要求、执行反馈与实际完成量，按数量/成果/质量/附件四项核验后归档；已确认数据更正另建关联记录，不重复累加。
        </p>
      </div>
      <div class="head-actions">
        <el-select v-model="role" size="small" style="width: 210px" @change="onRole">
          <el-option v-for="r in ROLES" :key="r.value" :label="r.label" :value="r.value" />
        </el-select>
        <el-tag size="small" type="warning" effect="plain">{{ SAMPLE_TAG }}</el-tag>
        <el-button size="small" @click="reload"><el-icon><Refresh /></el-icon>刷新</el-button>
      </div>
    </div>

    <el-row :gutter="12">
      <el-col :span="17">
        <div class="panel">
          <div class="filter-row">
            <el-form inline size="small" @submit.prevent>
              <el-form-item label="单位">
                <el-select v-model="filter.unit" clearable placeholder="全部单位" style="width: 150px">
                  <el-option v-for="u in UNITS" :key="u.id" :label="u.name" :value="u.id" />
                </el-select>
              </el-form-item>
              <el-form-item label="航段">
                <el-select v-model="filter.seg" clearable placeholder="全部航段" style="width: 170px">
                  <el-option v-for="s in SEGMENTS" :key="s.code" :label="s.name" :value="s.code" />
                </el-select>
              </el-form-item>
              <el-form-item>
                <span class="overdue-switch">
                  <el-switch v-model="filter.overdueOnly" size="small" />
                  <span>只看逾期</span>
                  <el-tag size="small" type="danger" effect="plain">{{ overdueCount }}</el-tag>
                </span>
              </el-form-item>
            </el-form>
            <div class="muted small filter-note">逾期按「期限 + 完成状态」单独筛选，未归档且期限已过即为逾期，与页签状态互不影响</div>
          </div>

          <el-tabs v-model="tab" type="card">
            <el-tab-pane v-for="t in tabs" :key="t.value" :name="t.value">
              <template #label>
                {{ t.label }}
                <span class="tab-count">{{ countOf(t.value) }}</span>
              </template>
            </el-tab-pane>
          </el-tabs>

          <el-table :data="rows" size="small" row-key="id" highlight-current-row :current-row-key="active && active.id" @row-click="pick">
            <el-table-column prop="id" label="任务号" width="112" />
            <el-table-column label="来源计划" width="94">
              <template #default="{ row }">
                <div>{{ row.planCode }}</div>
                <div class="muted small">{{ row.planVersion }} · {{ professionLabel(row.profession) }}</div>
              </template>
            </el-table-column>
            <el-table-column label="航段" width="58">
              <template #default="{ row }">{{ row.seg }}</template>
            </el-table-column>
            <el-table-column label="工作包" min-width="128" show-overflow-tooltip>
              <template #default="{ row }">
                <div>{{ row.workPackage }}</div>
                <div class="muted small">{{ num(row.qty, 2) }} {{ row.unit }}</div>
              </template>
            </el-table-column>
            <el-table-column label="责任单位" width="100" show-overflow-tooltip>
              <template #default="{ row }">{{ unitName(row.unitId) }}</template>
            </el-table-column>
            <el-table-column label="船舶 / 班组" width="92">
              <template #default="{ row }">
                <div>{{ vesselOf(row) }}</div>
                <div class="muted small">{{ (row.crew || []).length ? row.crew.join('、') : '未配班组' }}</div>
              </template>
            </el-table-column>
            <el-table-column label="期限" width="94">
              <template #default="{ row }">
                <span :class="{ late: isOverdue(row) }">{{ fmtDate(row.to) }}</span>
                <el-tag v-if="isOverdue(row)" size="small" type="danger" effect="plain" class="late-tag">逾期</el-tag>
              </template>
            </el-table-column>
            <el-table-column label="状态" width="68">
              <template #default="{ row }">
                <el-tag size="small" effect="plain" :type="dictOf('taskStatus', row.status).tone">{{ dictOf('taskStatus', row.status).label }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column label="最近反馈" min-width="108" show-overflow-tooltip>
              <template #default="{ row }">{{ row.lastFeedback || '暂无反馈' }}</template>
            </el-table-column>
            <el-table-column label="操作" width="72" fixed="right">
              <template #default="{ row }">
                <el-button v-if="row.status === 'toAssign'" link type="primary" size="small" @click.stop="openAssign(row)">指派</el-button>
                <el-button v-else-if="row.status === 'toAccept'" link type="primary" size="small" @click.stop="openAccept(row)">验收</el-button>
                <el-button v-else link size="small" @click.stop="pick(row)">详情</el-button>
              </template>
            </el-table-column>
          </el-table>

          <div v-if="issueList.length" class="issue-strip">
            <div v-for="(i, idx) in issueList" :key="idx" class="is-row" :class="i.level">
              <el-tag size="small" :type="i.level === 'block' ? 'danger' : 'warning'" effect="plain">{{ i.level === 'block' ? '阻断' : '提示' }}</el-tag>
              <span>{{ i.taskId }} · {{ i.text }}</span>
            </div>
          </div>
        </div>

        <div v-if="active" class="panel detail-panel">
          <div class="panel-head">
            <div class="toolbar-title">{{ active.id }} {{ active.workPackage }}</div>
            <div class="head-tags">
              <el-tag size="small" effect="plain" :type="dictOf('taskStatus', active.status).tone">{{ dictOf('taskStatus', active.status).label }}</el-tag>
              <el-tag size="small" effect="plain">{{ active.planCode }} {{ active.planVersion }}</el-tag>
              <el-button v-if="active.status === 'toAssign'" size="small" type="primary" :disabled="!can('task.assign')" @click="openAssign(active)">指派</el-button>
              <el-button v-if="active.status === 'toAccept'" size="small" type="primary" :disabled="!can('task.accept')" @click="openAccept(active)">验收</el-button>
              <el-button v-if="active.status === 'archived'" size="small" @click="openArchive">归档包</el-button>
            </div>
          </div>

          <el-row :gutter="12">
            <el-col :span="15">
              <el-row :gutter="10" class="triple">
                <el-col :span="8">
                  <div class="mini-card">
                    <div class="mini-title">任务要求</div>
                    <div class="kv"><span>作业内容</span><b>{{ active.workPackage }}</b></div>
                    <div class="kv"><span>目标量</span><b>{{ num(active.qty, 2) }} {{ active.unit }}</b></div>
                    <div class="kv"><span>工期</span><b>{{ fmtDate(active.from) }} 至 {{ fmtDate(active.to) }}</b></div>
                    <div class="kv"><span>验收成果</span><b>{{ active.deliverable }}</b></div>
                    <div class="kv"><span>注意事项</span><b>按航段作业窗口施工；船舶进出须报调度</b></div>
                  </div>
                </el-col>
                <el-col :span="8">
                  <div class="mini-card">
                    <div class="mini-title">执行反馈</div>
                    <div v-if="!feedbackRows.length" class="muted small">暂无反馈记录；移动端提交后按记录去重展示。</div>
                    <div v-else class="mini-scroll">
                      <div v-for="(f, i) in feedbackRows" :key="i" class="fb-row">
                        <div class="fb-head">
                          <span class="fb-at">{{ fmtTime(f.at) }}</span>
                          <el-tag size="small" effect="plain" :type="f.dup ? 'info' : 'success'">{{ f.dup ? '重复回执（已去重）' : '已接收' }}</el-tag>
                        </div>
                        <div class="muted small">上报 {{ f.qty }} {{ active.unit }} · {{ f.period }}</div>
                        <div class="muted small">{{ f.scene }}</div>
                      </div>
                    </div>
                  </div>
                </el-col>
                <el-col :span="8">
                  <div class="mini-card">
                    <div class="mini-title">实际完成量</div>
                    <div class="kv"><span>已上报量</span><b>{{ num(active.reportedQty, 2) }} {{ active.unit }}</b></div>
                    <div class="kv"><span>已验收量</span><b>{{ num(active.acceptedQty, 2) }} {{ active.unit }}</b></div>
                    <div class="kv"><span>当前进度</span><b>{{ progressText(active) }}</b></div>
                    <div v-if="(active.corrections || []).length" class="corr-line">
                      更正记录 {{ active.corrections.length }} 条，最新 {{ num(lastCorr(active).after, 2) }} {{ active.unit }}（关联原验收，不累加）
                    </div>
                    <div class="mini-actions">
                      <el-button size="small" link type="primary" :disabled="active.status !== 'archived' || !can('task.accept')" @click="openCorrection">更正已确认量</el-button>
                      <el-button v-if="active.status === 'archived'" size="small" link @click="openArchive">归档包</el-button>
                    </div>
                  </div>
                </el-col>
              </el-row>

              <div class="mini-card mt8">
                <div class="mini-title">指派与流转</div>
                <div class="flow-grid">
                  <div class="kv"><span>承办人</span><b>{{ active.assignee || '未指派' }}</b></div>
                  <div class="kv"><span>承办单位</span><b>{{ unitName(active.assigneeUnit || active.unitId) }}</b></div>
                  <div class="kv"><span>通知批次</span><b>{{ active.noticeBatch || '未发送' }}</b></div>
                  <div class="kv"><span>通知送达</span><b>{{ active.noticeAt ? fmtTime(active.noticeAt) : '未发送' }}</b></div>
                  <div class="kv"><span>班组签收</span><b>{{ active.signAt ? fmtTime(active.signAt) : '未签收' }}</b></div>
                  <div class="kv"><span>开工时间</span><b>{{ active.startAt ? fmtTime(active.startAt) : '未开工' }}</b></div>
                  <div class="kv" v-if="active.prevAssignee"><span>转派前承办人</span><b>{{ active.prevAssignee }}</b></div>
                  <div class="kv" v-if="active.transferredAt"><span>转派生效</span><b>{{ fmtTime(active.transferredAt) }}</b></div>
                </div>
                <div class="muted small mt4">通知送达与签收、开工分别记录；重复推送关联同一任务版本与批次，不新建记录。</div>
              </div>
            </el-col>
            <el-col :span="9">
              <div class="sub-title">时间线（指派 → 签收 → 开工 → 提交 → 退回 / 验收）</div>
              <div class="tl-wrap">
                <el-timeline class="tl">
                  <el-timeline-item v-for="(t, i) in active.timeline" :key="i" :timestamp="fmtTime(t.at)" placement="top">
                    <div class="tl-act">{{ t.action }}</div>
                    <div class="muted small">{{ t.actor }}<template v-if="t.note"> · {{ t.note }}</template></div>
                  </el-timeline-item>
                </el-timeline>
              </div>
            </el-col>
          </el-row>
        </div>
      </el-col>

      <el-col :span="7">
        <div class="panel phone-panel">
          <div class="toolbar-title">移动端签收与回填（390 × 844）</div>
          <div class="muted small phone-tip">卡片按截止时间排列；无网络时存本地草稿，提交成功回执后刷新状态；任务版本已变须先核对差异</div>
          <div class="phone">
            <div class="phone-bar">
              <span class="pb-time">9:41</span>
              <span class="pb-title">我的任务</span>
              <span class="pb-dot">···</span>
            </div>

            <div v-if="phoneScreen === 'list'" class="phone-body">
              <div v-for="t in mobileTasks" :key="t.id" class="m-card" @click="openMobile(t)">
                <div class="mc-top">
                  <span class="mc-id">{{ t.id }}</span>
                  <el-tag size="small" effect="plain" :type="dictOf('taskStatus', t.status).tone">{{ dictOf('taskStatus', t.status).label }}</el-tag>
                </div>
                <div class="mc-name">{{ t.workPackage }}</div>
                <div class="mc-line">截止 {{ fmtDate(t.to) }}</div>
                <div class="mc-line muted">{{ t.seg }} · {{ vesselOf(t) }}</div>
                <div v-if="draftOf(t.id)" class="mc-draft">本地草稿待提交（{{ num(draftOf(t.id).qty, 2) }} {{ t.unit }}）</div>
              </div>
            </div>

            <div v-else-if="phoneScreen === 'detail'" class="phone-body">
              <div class="m-back" @click="phoneScreen = 'list'">← 我的任务</div>
              <div class="m-title">{{ mobileActive.workPackage }}</div>
              <div class="m-kv"><span>任务号</span><b>{{ mobileActive.id }}</b></div>
              <div class="m-kv"><span>位置</span><b>{{ mobileActive.seg }} · {{ segNameOf(mobileActive.seg) }}</b></div>
              <div class="m-kv"><span>作业时间</span><b>{{ fmtDate(mobileActive.from) }} 至 {{ fmtDate(mobileActive.to) }}</b></div>
              <div class="m-kv"><span>船舶</span><b>{{ vesselOf(mobileActive) }}</b></div>
              <div class="m-kv"><span>负责人</span><b>{{ mobileActive.leader || mobileActive.assignee || '待指派' }}</b></div>
              <div class="m-note">注意事项：按作业窗口施工，进出港报调度；{{ mobileActive.deliverable }}按测次提交。</div>
              <div v-if="verDiff" class="m-diff" @click="diffOpen = true">
                <el-icon><Warning /></el-icon>
                <span>任务版本已变（{{ verDiff.taskVersion }} → {{ verDiff.planVersion }}），点击核对差异</span>
              </div>
              <div v-if="mobileActive.status !== 'archived'" class="m-progress">
                已上报 {{ num(mobileActive.reportedQty, 2) }} / 目标 {{ num(mobileActive.qty, 2) }} {{ mobileActive.unit }}
              </div>
              <div class="m-actions">
                <el-button v-if="mobileActive.status === 'toSign'" size="small" type="primary" :disabled="!canMobile('mobile.sign')" @click="doSign">签收</el-button>
                <el-button v-else-if="!mobileActive.startAt" size="small" type="primary" :disabled="!canMobile('mobile.report')" @click="startWork">开始作业</el-button>
                <el-button v-else size="small" type="primary" :disabled="!canMobile('mobile.report')" @click="startFeedback">提交反馈</el-button>
              </div>
              <div class="m-hint">
                {{ mobileActive.status === 'toSign' ? '签收与通知送达分开记录，签收后仍需点击「开始作业」。' : (mobileActive.startAt ? '开工时间 ' + fmtTime(mobileActive.startAt) : '已签收，等待开工。') }}
              </div>
            </div>

            <div v-else class="phone-body">
              <div class="m-back" @click="phoneScreen = 'detail'">← 返回</div>
              <div class="m-title">提交作业反馈</div>
              <div class="m-field"><span>实际数量</span><el-input v-model="fbForm.qty" size="small" style="width: 96px" /><span>{{ mobileActive.unit }}</span></div>
              <div class="m-field-col"><span>作业时段</span><el-input v-model="fbForm.period" size="small" placeholder="如 08:00–12:00" /></div>
              <div class="m-field-col"><span>现场情况</span><el-input v-model="fbForm.scene" type="textarea" :rows="2" size="small" /></div>
              <div class="m-field-col">
                <span>附件（照片 / 测量成果 / 作业记录）</span>
                <el-checkbox-group v-model="fbForm.attachments" size="small" class="m-files">
                  <el-checkbox label="现场照片" />
                  <el-checkbox label="测量成果" />
                  <el-checkbox label="作业记录" />
                </el-checkbox-group>
                <span class="muted small">演示环境不上传真实文件，仅记录附件类型</span>
              </div>
              <div class="m-offline">
                <el-checkbox v-model="fbForm.offline" size="small">无网络，保存为待提交草稿</el-checkbox>
              </div>
              <div class="m-actions">
                <el-button size="small" type="primary" @click="submitFb">{{ fbForm.offline ? '保存草稿' : '提交' }}</el-button>
              </div>
              <div v-if="fbReceipt" class="m-receipt">
                <el-icon><CircleCheck /></el-icon>
                <div>
                  <div>{{ fbReceipt.text }}</div>
                  <div class="muted small">{{ fbReceipt.at }}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </el-col>
    </el-row>

    <!-- 指派弹窗 -->
    <el-dialog v-model="assignOpen" title="任务指派" width="760px">
      <div v-if="assignTarget">
        <div class="sub-title">已发布班次（带出资源，可核对后确认）</div>
        <el-table :data="shiftOf(assignTarget)" size="small" empty-text="该任务暂无已发布班次，请先到排班页发布后再指派">
          <el-table-column prop="id" label="班次" width="150" />
          <el-table-column prop="time" label="时段" min-width="180" />
          <el-table-column prop="leader" label="责任人" width="90" />
          <el-table-column prop="vessel" label="船舶" width="100" />
          <el-table-column prop="status" label="状态" width="92" />
        </el-table>
        <div class="sub-title">核对与确认</div>
        <el-form :model="assignForm" label-width="96px" size="small">
          <el-form-item label="承办人"><el-input v-model="assignForm.assignee" /></el-form-item>
          <el-form-item label="承办单位">
            <el-select v-model="assignForm.unitId" style="width: 100%">
              <el-option v-for="u in UNITS" :key="u.id" :label="u.name" :value="u.id" />
            </el-select>
          </el-form-item>
          <el-form-item label="作业内容"><el-input v-model="assignTarget.workPackage" disabled /></el-form-item>
          <el-form-item label="目标量"><el-input :model-value="num(assignTarget.qty, 2) + ' ' + assignTarget.unit" disabled /></el-form-item>
          <el-form-item label="时限"><el-input :model-value="fmtDate(assignTarget.from) + ' 至 ' + fmtDate(assignTarget.to)" disabled /></el-form-item>
          <el-form-item label="附件"><span class="muted small">{{ assignTarget.deliverable }}（演示不提供真实附件下载）</span></el-form-item>
          <el-form-item label="指派备注"><el-input v-model="assignForm.note" type="textarea" :rows="2" /></el-form-item>
        </el-form>
        <div v-if="assignReceivers.length" class="notice-box">
          <div class="nb-head">
            <el-icon><Bell /></el-icon> 指派通知已生成
            <span class="muted small">批次 {{ assignTarget.noticeBatch }} · 任务版本 {{ assignTarget.planVersion }}</span>
          </div>
          <div v-for="(r, idx) in assignReceivers" :key="idx" class="nb-row">
            <span class="nb-to">{{ r.to }}</span>
            <span class="muted small">{{ r.role }} · {{ r.channel }}</span>
            <el-tag size="small" :type="r.status === 'sent' ? 'success' : 'danger'" effect="plain">{{ r.status === 'sent' ? '已送达' : '发送失败' }}</el-tag>
            <el-button v-if="r.status !== 'sent'" link type="primary" size="small" @click="retryNotice(idx)">重发</el-button>
          </div>
          <div class="muted small">重复推送沿用同一批次与任务版本，不新建通知记录；送达与签收分别记录。</div>
        </div>
      </div>
      <template #footer>
        <el-button size="small" @click="assignOpen = false">关闭</el-button>
        <el-button size="small" :disabled="!can('task.transfer')" @click="doTransfer">转派</el-button>
        <el-button size="small" type="primary" :disabled="!can('task.assign')" @click="doAssign">确认指派并通知</el-button>
      </template>
    </el-dialog>

    <!-- 验收弹窗 -->
    <el-dialog v-model="acceptOpen" title="任务验收" width="820px">
      <div v-if="acceptTarget">
        <el-row :gutter="14">
          <el-col :span="12">
            <div class="sub-title">任务要求</div>
            <div class="kv"><span>工作包</span><b>{{ acceptTarget.workPackage }}</b></div>
            <div class="kv"><span>目标量</span><b>{{ num(acceptTarget.qty, 2) }} {{ acceptTarget.unit }}</b></div>
            <div class="kv"><span>期限</span><b>{{ fmtDate(acceptTarget.to) }}</b></div>
            <div class="sub-title">执行反馈</div>
            <div class="muted small">{{ acceptTarget.lastFeedback || '暂无反馈' }}</div>
            <div class="sub-title">实际完成量</div>
            <div class="check-line"><span>上报量</span><b>{{ num(acceptTarget.reportedQty, 2) }} {{ acceptTarget.unit }}</b></div>
            <div class="check-line"><span>本期确认量</span><el-input v-model="acceptQtyInput" size="small" style="width: 150px" /></div>
            <div class="muted small" style="margin-top: 4px">
              验收台账：确认 {{ num(acceptQtyInput, 2) }} · 未确认 {{ num(Math.max(0, acceptTarget.reportedQty - (parseFloat(acceptQtyInput) || 0)), 2) }} {{ acceptTarget.unit }}
            </div>
            <div v-if="overReport" class="muted small over-tip">确认量超过已上报量，保留原值并提示核查，不自动截断。</div>
          </el-col>
          <el-col :span="12">
            <div class="sub-title">核验清单（按明细逐项）</div>
            <div class="check-row"><el-checkbox v-model="checks.qty" size="small" /><span>数量：完工量 {{ num(acceptQtyInput, 2) }} {{ acceptTarget.unit }} 与成果一致</span></div>
            <div class="check-row"><el-checkbox v-model="checks.result" size="small" /><span>成果：{{ acceptTarget.deliverable }}</span></div>
            <div class="check-row"><el-checkbox v-model="checks.quality" size="small" /><span>质量：满足尺度与精度要求</span></div>
            <div class="check-row"><el-checkbox v-model="checks.file" size="small" /><span>附件：验收凭证齐全（照片 / 测量成果 / 作业记录）</span></div>
            <div class="sub-title">验收意见</div>
            <el-input v-model="acceptNote" type="textarea" :rows="4" placeholder="退回补充必须写明需补齐项" />
          </el-col>
        </el-row>
      </div>
      <template #footer>
        <el-button size="small" @click="acceptOpen = false">关闭</el-button>
        <el-button size="small" :disabled="!can('task.accept')" @click="doReturn">退回补充</el-button>
        <el-button size="small" type="primary" :disabled="!can('task.accept')" @click="doAccept">验收通过</el-button>
      </template>
    </el-dialog>

    <!-- 归档包 -->
    <el-dialog v-model="archiveOpen" title="归档包" width="700px">
      <div v-if="active && active.archive">
        <div class="kv"><span>计划版本</span><b>{{ active.archive.planVersion }}</b></div>
        <div class="kv"><span>任务单</span><b>{{ active.archive.taskSheet }}</b></div>
        <div class="kv"><span>班次</span><b>{{ active.archive.shift }}</b></div>
        <div class="kv"><span>回填</span><b>{{ active.archive.feedback }}</b></div>
        <div class="kv"><span>验收凭证</span><b>{{ active.archive.voucher }}</b></div>
        <div class="kv"><span>验收量与意见</span><b>{{ num(active.acceptQty != null ? active.acceptQty : active.acceptedQty, 2) }} {{ active.unit }} · {{ active.acceptNote || '—' }}</b></div>
        <div class="sub-title">已确认数据更正记录（关联原验收，不重复累加）</div>
        <el-table :data="active.corrections || []" size="small" empty-text="暂无更正记录">
          <el-table-column prop="id" label="更正单" width="170" />
          <el-table-column label="原值 → 新值" width="150">
            <template #default="{ row }">{{ num(row.before, 2) }} → {{ num(row.after, 2) }}</template>
          </el-table-column>
          <el-table-column prop="note" label="原因" min-width="150" show-overflow-tooltip />
          <el-table-column label="处理" width="150">
            <template #default="{ row }">
              <div>{{ row.by }}</div>
              <div class="muted small">{{ fmtTime(row.at) }}</div>
            </template>
          </el-table-column>
        </el-table>
        <div class="muted small mt4">更正不改写原验收记录，归档包同时保留原值与更正单，进度按最新有效值计算。</div>
      </div>
      <template #footer><el-button size="small" @click="archiveOpen = false">关闭</el-button></template>
    </el-dialog>

    <!-- 更正已确认量 -->
    <el-dialog v-model="corrOpen" title="更正已确认量" width="560px">
      <div v-if="active">
        <div class="kv"><span>原确认量</span><b>{{ num(active.acceptedQty, 2) }} {{ active.unit }}</b></div>
        <div class="kv"><span>原验收时间</span><b>{{ active.acceptAt ? fmtTime(active.acceptAt) : '—' }}</b></div>
        <el-form label-width="96px" size="small" style="margin-top: 8px">
          <el-form-item label="更正后量"><el-input v-model="corrForm.qty" placeholder="请输入更正后的确认量" /></el-form-item>
          <el-form-item label="更正原因"><el-input v-model="corrForm.note" type="textarea" :rows="3" placeholder="如复核补录、成果复测、计量口径调整" /></el-form-item>
        </el-form>
        <div class="muted small">更正将以关联记录写入（保留原值与本单），进度按最新有效值计算，不把两次确认量相加。</div>
      </div>
      <template #footer>
        <el-button size="small" @click="corrOpen = false">取消</el-button>
        <el-button size="small" type="primary" :disabled="!can('task.accept')" @click="doCorrection">提交更正</el-button>
      </template>
    </el-dialog>

    <!-- 版本差异核对 -->
    <el-dialog v-model="diffOpen" title="任务版本已变，请核对差异" width="560px">
      <div v-if="verDiff">
        <div class="kv"><span>任务号</span><b>{{ verDiff.taskId }}</b></div>
        <div class="kv"><span>任务来源版本</span><b>{{ verDiff.taskVersion }}</b></div>
        <div class="kv"><span>计划现行版本</span><b>{{ verDiff.planVersion }}</b></div>
        <div class="muted small" style="margin: 8px 0">{{ verDiff.text }}</div>
        <div class="notice-box">
          <div class="nb-head"><el-icon><Warning /></el-icon> 需核对的差异项</div>
          <div class="nb-row"><span>工程量</span><span class="muted small">按现行版本核算，差异量需在反馈中说明</span></div>
          <div class="nb-row"><span>期限</span><span class="muted small">到期日以现行版本为准，逾期按新期限判定</span></div>
          <div class="nb-row"><span>验收成果</span><span class="muted small">成果清单可能增减，提交前对照任务单</span></div>
        </div>
        <div class="muted small" style="margin-top: 6px">已开工的按原版本记录现场作业；反馈提交时以现行版本登记，差异写入任务办理记录。</div>
      </div>
      <template #footer>
        <el-button size="small" @click="diffOpen = false">稍后核对</el-button>
        <el-button size="small" type="primary" @click="ackDiff">已核对，按现行版本执行</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { computed, reactive, ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  SAMPLE_TAG, ROLES, permState, can, UNITS, SEGMENTS, TASKS, SHIFTS, SEGMENTS as SEGLIST,
  taskById, isOverdue, taskIssues, assignTask, acceptTask, returnTask, transferTask, resendNotice,
  MOBILE_TASKS, MOBILE_DRAFTS, signTask, startTask, submitFeedback, addCorrection,
  dictOf, fmtDate, fmtTime, num, personName, vesselName, taskVersionDiff, unitName
} from '../mock/plan-ops'

const route = useRoute()
const role = ref(permState.role)
function onRole(v) { permState.role = v }
// 本页是生产/指派岗作业面：默认角色若两者都无权限，进入时切到生产管理
onMounted(() => {
  if (!can('task.assign') && !can('task.accept')) {
    permState.role = 'production'
    role.value = 'production'
  }
})
// 演示环境同一账号可操作移动端：PC 指派权限同样可用于移动端动作，真实环境由班组账号控制
function canMobile(p) { return can(p) || can('task.assign') }

const filter = reactive({ unit: '', seg: '', overdueOnly: false })
const tab = ref('toAssign')
const active = ref(null)
const assignOpen = ref(false)
const acceptOpen = ref(false)
const archiveOpen = ref(false)
const corrOpen = ref(false)
const diffOpen = ref(false)
const assignTarget = ref(null)
const acceptTarget = ref(null)
const assignReceivers = ref([])
const acceptNote = ref('')
const acceptQtyInput = ref('')
const verDiff = ref(null)
const checks = reactive({ qty: false, result: false, quality: false, file: false })
const assignForm = reactive({ assignee: '', unitId: '', note: '' })
const corrForm = reactive({ qty: '', note: '' })
const phoneScreen = ref('list')
const mobileActive = ref(MOBILE_TASKS[0])
const fbForm = reactive({ qty: '', period: '', scene: '', attachments: [], offline: false })
const fbReceipt = ref(null)
const taskRows = ref(TASKS.slice())

const tabs = [
  { value: 'toAssign', label: '待指派' },
  { value: 'toSign', label: '待签收' },
  { value: 'running', label: '执行中' },
  { value: 'toAccept', label: '待验收' },
  { value: 'archived', label: '已归档' }
]

const rows = computed(() => {
  let list = taskRows.value.filter((t) => t.status === tab.value || (tab.value === 'running' && t.status === 'overdue'))
  if (filter.unit) list = list.filter((t) => t.unitId === filter.unit)
  if (filter.seg) list = list.filter((t) => t.seg === filter.seg)
  if (filter.overdueOnly) list = list.filter((t) => isOverdue(t))
  return list
})
const overdueCount = computed(() => taskRows.value.filter((t) => isOverdue(t)).length)
const issueList = computed(() => taskIssues(taskRows.value.filter((t) => ['running', 'overdue', 'toAccept'].indexOf(t.status) >= 0)))
const mobileTasks = computed(() => MOBILE_TASKS.map((m) => taskById(m.taskId)).filter(Boolean).slice().sort((a, b) => a.to - b.to))
const overReport = computed(() => {
  if (!acceptTarget.value) return false
  const v = parseFloat(acceptQtyInput.value)
  return !isNaN(v) && v > acceptTarget.value.reportedQty
})
const feedbackRows = computed(() => {
  if (!active.value || !active.value.lastFeedback || !Number(active.value.reportedQty)) return []
  const at = active.value.feedbackAt || Date.now() - 3600000
  return [
    { at: at, qty: active.value.reportedQty, period: '08:00–12:00', scene: active.value.lastFeedback, dup: false },
    { at: at + 600000, qty: active.value.reportedQty, period: '08:00–12:00', scene: '移动端重复回执（已去重，不重复计量）', dup: true }
  ]
})

function countOf(v) {
  if (v === 'running') return taskRows.value.filter((t) => t.status === 'running' || t.status === 'overdue').length
  return taskRows.value.filter((t) => t.status === v).length
}
function professionLabel(p) {
  const d = dictOf('profession', p)
  return d && d.label ? d.label : p
}
function segNameOf(code) {
  const s = SEGLIST.find((x) => x.code === code)
  return s ? s.name : code
}
function vesselOf(t) {
  const s = SHIFTS.find((x) => x.taskId === t.id)
  return s && s.vessel ? vesselName(s.vessel) : '未排船'
}
function shiftOf(t) {
  return SHIFTS.filter((x) => x.taskId === t.id && x.status === 'published').map((s) => ({
    id: s.id, time: fmtTime(s.from) + ' 至 ' + fmtTime(s.to), leader: personName(s.leader),
    vessel: vesselName(s.vessel), status: dictOf('shiftStatus', s.status).label
  }))
}
function progressText(t) {
  if (!Number(t.qty)) return '不适用：目标量为 0'
  const base = Number(t.acceptedQty) || 0
  return (base > 0 ? ((base / Number(t.qty)) * 100).toFixed(1) : '0.0') + '%（按已验收 ÷ 目标量）'
}
function lastCorr(t) {
  const list = t.corrections || []
  return list[list.length - 1]
}
function pick(row) {
  active.value = row
}
function reload() {
  taskRows.value = TASKS.slice()
  ElMessage.success('已刷新任务（示例数据固定时间锚 2026-11-30）')
}
function openAssign(row) {
  active.value = row
  assignTarget.value = row
  assignForm.assignee = row.assignee || row.leader || (row.crew && row.crew[0]) || '陈志远'
  assignForm.unitId = row.assigneeUnit || row.unitId
  assignForm.note = ''
  assignReceivers.value = (row.noticeReceivers || []).slice()
  assignOpen.value = true
}
function doAssign() {
  if (!assignForm.assignee.trim()) {
    ElMessage.warning('请填写承办人')
    return
  }
  const t = assignTask(assignTarget.value, {
    assignee: assignForm.assignee, unitId: assignForm.unitId, leader: assignForm.assignee, crew: [assignForm.assignee], note: assignForm.note
  })
  active.value = t
  assignReceivers.value = t.noticeReceivers.slice()
  ElMessage.success('已确认指派，通知批次 ' + t.noticeBatch + ' 已生成；失败项可重发')
}
function retryNotice(idx) {
  const r = resendNotice(assignTarget.value, idx)
  if (!r) return
  assignReceivers.value = assignTarget.value.noticeReceivers.slice()
  ElMessage.success('已重发至 ' + r.to + '（沿用批次 ' + assignTarget.value.noticeBatch + '）')
}
function doTransfer() {
  ElMessageBox.prompt('填写新承办人', '转派', { inputValue: assignForm.assignee })
    .then(({ value }) => {
      if (!value || !value.trim()) { ElMessage.warning('承办人不能为空'); return }
      const t = transferTask(assignTarget.value, { assignee: value })
      active.value = t
      assignForm.assignee = value
      assignReceivers.value = (t.noticeReceivers || []).slice()
      ElMessage.success('已转派；原承办人 ' + (t.prevAssignee || '—') + ' 与生效时间已保存')
    })
    .catch(() => {})
}
function openAccept(row) {
  active.value = row
  acceptTarget.value = row
  acceptQtyInput.value = String(row.reportedQty)
  acceptNote.value = ''
  checks.qty = false
  checks.result = false
  checks.quality = false
  checks.file = false
  acceptOpen.value = true
}
function doAccept() {
  if (!(checks.qty && checks.result && checks.quality && checks.file)) {
    ElMessage.warning('数量、成果、质量、附件四项核验须全部通过才能验收')
    return
  }
  const qty = parseFloat(acceptQtyInput.value)
  const t = acceptTask(acceptTarget.value, { qty: isNaN(qty) ? acceptTarget.value.reportedQty : qty, note: acceptNote.value || '核验通过', by: roleLabelSafe() })
  active.value = t
  acceptOpen.value = false
  ElMessage.success('验收通过，任务已归档；确认完工量已回写工程进度')
}
function doReturn() {
  if (!acceptNote.value.trim()) {
    ElMessage.warning('退回补充必须填写意见（写明需补齐项）')
    return
  }
  const t = returnTask(acceptTarget.value, acceptNote.value)
  active.value = t
  acceptOpen.value = false
  ElMessage.success('已退回补充，任务回到执行中')
}
function roleLabelSafe() {
  const r = ROLES.find((x) => x.value === permState.role)
  return r ? r.label : '当前用户'
}
function openArchive() { archiveOpen.value = true }
function openCorrection() {
  if (!active.value) return
  corrForm.qty = String(active.value.acceptedQty || '')
  corrForm.note = ''
  corrOpen.value = true
}
function doCorrection() {
  const v = parseFloat(corrForm.qty)
  if (isNaN(v) || v < 0) { ElMessage.warning('请填写有效的更正后量'); return }
  if (!corrForm.note.trim()) { ElMessage.warning('更正必须填写原因'); return }
  const before = active.value.acceptedQty
  const rec = addCorrection(active.value, { qty: v, note: corrForm.note, by: roleLabelSafe() })
  corrOpen.value = false
  ElMessage.success('已生成更正单 ' + rec.id + '：' + before + ' → ' + v + '（原验收记录保留，不重复累加）')
}
function openMobile(t) {
  mobileActive.value = t
  fbReceipt.value = null
  verDiff.value = taskVersionDiff(t)
  phoneScreen.value = 'detail'
  if (verDiff.value) diffOpen.value = true
}
function ackDiff() {
  diffOpen.value = false
  ElMessage.success('已记录核对结果，反馈将按现行版本 ' + (verDiff.value ? verDiff.value.planVersion : '') + ' 登记')
}
function draftOf(id) { return MOBILE_DRAFTS.find((d) => d.taskId === id) }
function doSign() {
  signTask(mobileActive.value)
  ElMessage.success('已签收；签收时间已记录（与通知送达分开）')
}
function startWork() {
  const t = startTask(mobileActive.value)
  if (!t) { ElMessage.warning('请先签收后再开始作业'); return }
  ElMessage.success('已开始作业，开工时间 ' + fmtTime(t.startAt))
}
function startFeedback() {
  const d = draftOf(mobileActive.value.id)
  fbForm.qty = d ? String(d.qty) : String(mobileActive.value.qty)
  fbForm.period = d ? d.period : '08:00–12:00'
  fbForm.scene = d ? d.scene : ''
  fbForm.attachments = d ? (d.attachments || []).slice() : []
  fbForm.offline = false
  fbReceipt.value = null
  phoneScreen.value = 'feedback'
}
function submitFb() {
  const qty = parseFloat(fbForm.qty)
  if (isNaN(qty) || qty <= 0) { ElMessage.warning('请填写本次实际数量'); return }
  const payload = {
    qty: qty,
    period: fbForm.period || '08:00–12:00',
    scene: fbForm.scene || '现场作业正常',
    attachments: fbForm.attachments,
    offline: fbForm.offline
  }
  const r = submitFeedback(mobileActive.value, payload)
  if (r.offline) {
    fbReceipt.value = { text: '已保存本地草稿 ' + r.receipt + '，联网后可提交流程', at: fmtTime(Date.now()) }
    ElMessage.success('已保存待提交草稿（未计入上报量）')
    return
  }
  if (r.dup) {
    fbReceipt.value = { text: '回执 ' + r.receipt + '：与已提交记录重复，已去重不重复计量', at: fmtTime(Date.now()) }
    ElMessage.info('重复提交已去重，不重复计量')
    phoneScreen.value = 'detail'
    return
  }
  fbReceipt.value = { text: '回执 ' + r.receipt + '：上报 ' + qty + ' ' + mobileActive.value.unit + '，状态已刷新', at: fmtTime(Date.now()) }
  ElMessage.success('反馈已提交')
  phoneScreen.value = 'detail'
}

if (route.query.task) {
  const t = taskById(route.query.task)
  if (t) { active.value = t; tab.value = t.status === 'overdue' ? 'running' : t.status }
} else {
  active.value = taskRows.value.find((t) => t.status === 'toAssign') || taskRows.value[0]
}
</script>

<style scoped>
.crumb { margin-bottom: 8px; }
.page-head { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 12px; }
.page-head h3 { margin: 0 0 4px; font-size: 19px; color: #1845a0; }
.page-head .sub { margin: 0; max-width: 940px; font-size: 12px; line-height: 1.7; color: #6b7c93; }
.head-actions { display: flex; gap: 8px; align-items: center; flex: none; }
.filter-row { display: flex; justify-content: space-between; align-items: center; gap: 10px; }
.filter-row :deep(.el-form-item) { margin-bottom: 4px; }
.filter-note { max-width: 520px; line-height: 1.6; text-align: right; }
.overdue-switch { display: inline-flex; align-items: center; gap: 6px; font-size: 12px; color: #5b6b80; }
.tab-count { font-size: 11px; color: #8a99ad; margin-left: 3px; }
.small { font-size: 11px; }
.late { color: #f56c6c; font-weight: 600; }
.late-tag { transform: scale(0.84); margin-left: 4px; }
.issue-strip { margin-top: 8px; border-top: 1px dashed #eef3fa; padding-top: 6px; }
.is-row { display: flex; align-items: center; gap: 8px; font-size: 12px; padding: 4px 0; }
.detail-panel { margin-top: 12px; }
.panel-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; gap: 8px; }
.head-tags { display: flex; gap: 6px; align-items: center; }
.sub-title { font-size: 13px; font-weight: 600; color: #1845a0; margin: 8px 0 6px; }
.kv { display: flex; justify-content: space-between; gap: 10px; padding: 4px 0; font-size: 12px; border-bottom: 1px dashed #f4f7fc; }
.kv span { color: #8a99ad; flex: none; }
.kv b { color: #24384f; text-align: right; word-break: break-all; }
.mini-card { background: #fbfdff; border: 1px solid #eef3fa; border-radius: 6px; padding: 8px 10px; height: 100%; }
.mini-card.mt8 { height: auto; }
.mini-title { font-size: 12px; font-weight: 700; color: #1845a0; margin-bottom: 4px; }
.mini-scroll { max-height: 168px; overflow-y: auto; }
.mini-actions { margin-top: 6px; display: flex; gap: 4px; }
.corr-line { font-size: 11px; color: #b8860b; line-height: 1.6; margin-top: 4px; }
.flow-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); column-gap: 18px; }
.mt4 { margin-top: 4px; }
.mt8 { margin-top: 8px; }
.tl-wrap { max-height: 320px; overflow-y: auto; padding-right: 4px; }
.tl { padding-left: 2px; }
.tl-act { font-size: 12px; font-weight: 600; color: #24384f; }
.fb-row { border-bottom: 1px dashed #f0f4fa; padding: 4px 0; }
.fb-head { display: flex; align-items: center; gap: 6px; margin-bottom: 2px; }
.fb-at { font-size: 12px; font-weight: 600; color: #24384f; }
.phone-tip { margin: 4px 0 8px; line-height: 1.6; }
.phone { width: 390px; height: 844px; margin: 0 auto; border: 9px solid #22334a; border-radius: 30px; overflow: hidden; background: #f7f9fc; display: flex; flex-direction: column; zoom: 0.78; }
.phone-bar { background: #1845a0; color: #fff; display: flex; justify-content: space-between; padding: 10px 14px; font-size: 13px; flex: none; }
.phone-body { flex: 1; overflow-y: auto; padding: 12px; }
.m-card { background: #fff; border-radius: 8px; padding: 10px; margin-bottom: 9px; box-shadow: 0 1px 3px rgba(24, 69, 160, 0.08); cursor: pointer; }
.mc-top { display: flex; justify-content: space-between; align-items: center; }
.mc-id { font-size: 13px; font-weight: 600; color: #1845a0; }
.mc-name { font-size: 13px; color: #24384f; margin: 4px 0; }
.mc-line { font-size: 12px; color: #5b6b80; line-height: 1.7; }
.mc-draft { font-size: 11px; color: #b8860b; margin-top: 4px; }
.m-back { font-size: 13px; color: #006fff; margin-bottom: 8px; cursor: pointer; }
.m-title { font-size: 15px; font-weight: 600; color: #1845a0; margin-bottom: 8px; line-height: 1.5; }
.m-kv { display: flex; justify-content: space-between; gap: 8px; font-size: 13px; padding: 5px 0; border-bottom: 1px dashed #eef3fa; }
.m-kv span { color: #8a99ad; flex: none; }
.m-kv b { color: #24384f; text-align: right; font-weight: 600; }
.m-note { font-size: 12px; color: #5b6b80; background: #fffdf6; border: 1px solid #fdf1d2; border-radius: 6px; padding: 8px; margin: 8px 0; line-height: 1.7; }
.m-diff { display: flex; align-items: center; gap: 6px; font-size: 12px; color: #b8860b; background: #fff8ec; border: 1px solid #f7dfae; border-radius: 6px; padding: 8px; margin-bottom: 8px; cursor: pointer; }
.m-progress { font-size: 12px; color: #24384f; margin: 8px 0; }
.m-actions { display: flex; gap: 8px; margin-top: 12px; }
.m-hint { font-size: 11px; color: #8a99ad; margin-top: 8px; line-height: 1.6; }
.m-field { display: flex; align-items: center; gap: 8px; font-size: 13px; color: #5b6b80; margin-bottom: 8px; }
.m-field-col { font-size: 13px; color: #5b6b80; margin-bottom: 10px; display: flex; flex-direction: column; gap: 4px; }
.m-files { margin: 2px 0; }
.m-offline { margin: 8px 0; }
.m-receipt { display: flex; gap: 6px; align-items: flex-start; background: #f0fbf6; border: 1px solid #cdeede; border-radius: 6px; padding: 8px; font-size: 12px; color: #01b27b; margin-top: 8px; }
.notice-box { border: 1px solid #eef3fa; border-radius: 6px; padding: 8px; margin-top: 6px; }
.nb-head { display: flex; align-items: center; gap: 6px; font-size: 12px; font-weight: 600; color: #1845a0; margin-bottom: 4px; }
.nb-row { display: flex; align-items: center; gap: 8px; font-size: 12px; padding: 3px 0; }
.nb-to { flex: 1; }
.check-row { display: flex; align-items: center; gap: 6px; font-size: 12px; color: #24384f; padding: 4px 0; }
.check-line { display: flex; align-items: center; gap: 8px; font-size: 12px; color: #5b6b80; padding: 3px 0; }
.check-line b { color: #24384f; }
.over-tip { margin-top: 6px; color: #b8860b; }
</style>
