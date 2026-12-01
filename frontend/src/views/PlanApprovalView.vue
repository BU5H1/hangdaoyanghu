<template>
  <div class="page-wrap plan-approval">
    <el-breadcrumb separator="›" class="crumb">
      <el-breadcrumb-item>航道养护尺度动态管理</el-breadcrumb-item>
      <el-breadcrumb-item>航道养护计划尺度管理</el-breadcrumb-item>
      <el-breadcrumb-item>计划审批与调整</el-breadcrumb-item>
    </el-breadcrumb>

    <div class="page-head">
      <div>
        <h3>计划审批与调整</h3>
        <p class="sub">
          上报、审核、批复、下达与调整放在同一条链上：办理意见与节点时间留在时间线，批复固定正式版本，
          下达按接收单位记录送达状态；调整按明细对比原值与拟改值，并列出对排班、任务与预警基线的影响。
        </p>
      </div>
      <div class="head-actions">
        <el-select v-model="role" size="small" style="width: 210px" @change="onRole">
          <el-option v-for="r in ROLES" :key="r.value" :label="r.label" :value="r.value" />
        </el-select>
        <el-tag size="small" type="warning" effect="plain">{{ SAMPLE_TAG }}</el-tag>
        <el-button size="small" @click="openArchive()"><el-icon><FolderOpened /></el-icon>归档视图</el-button>
        <el-button size="small" @click="reload"><el-icon><Refresh /></el-icon>刷新</el-button>
      </div>
    </div>

    <div class="panel">
      <div class="filter-row">
        <el-form inline size="small" @submit.prevent>
          <el-form-item label="计划周期">
            <el-select v-model="filter.cycle" clearable placeholder="全部周期" style="width: 120px">
              <el-option v-for="d in DICTS.cycle" :key="d.value" :label="d.label" :value="d.value" />
            </el-select>
          </el-form-item>
          <el-form-item label="单位">
            <el-select v-model="filter.unit" clearable placeholder="全部单位" style="width: 170px">
              <el-option v-for="u in UNITS" :key="u.id" :label="u.name" :value="u.id" />
            </el-select>
          </el-form-item>
          <el-form-item label="航段">
            <el-select v-model="filter.seg" clearable placeholder="全部航段" style="width: 180px">
              <el-option v-for="s in SEGMENTS" :key="s.code" :label="s.name" :value="s.code" />
            </el-select>
          </el-form-item>
          <el-form-item label="审批状态">
            <el-select v-model="filter.status" clearable placeholder="全部状态" style="width: 120px">
              <el-option label="待审核" value="pending" />
              <el-option label="已批复" value="approved" />
              <el-option label="已下达" value="issued" />
              <el-option label="退回补充" value="returned" />
            </el-select>
          </el-form-item>
        </el-form>
      </div>

      <el-tabs v-model="scope" type="card">
        <el-tab-pane label="我的上报" name="mine" />
        <el-tab-pane name="todo">
          <template #label>待我审核 <el-badge :value="todoCount" :hidden="!todoCount" type="danger" class="tab-badge" /></template>
        </el-tab-pane>
        <el-tab-pane label="已批复" name="approved" />
        <el-tab-pane label="调整记录" name="adjust" />
      </el-tabs>

      <el-table v-if="scope !== 'adjust'" :data="rows" size="small" row-key="id" highlight-current-row :current-row-key="activeAp && activeAp.id" @row-click="pick">
        <el-table-column prop="planCode" label="计划号" width="150" />
        <el-table-column label="计划名称" min-width="220" show-overflow-tooltip>
          <template #default="{ row }">{{ row.planName }}</template>
        </el-table-column>
        <el-table-column prop="version" label="版本" width="66" />
        <el-table-column prop="batch" label="上报批次" width="132" />
        <el-table-column prop="node" label="当前节点" width="150" />
        <el-table-column label="提交时间" width="150">
          <template #default="{ row }">{{ fmtTime(row.submittedAt) }}</template>
        </el-table-column>
        <el-table-column prop="handler" label="处理人" width="86" />
        <el-table-column label="状态" width="90">
          <template #default="{ row }">
            <el-tag size="small" effect="plain" :type="apTone(row.status)">{{ apLabel(row.status) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="232" fixed="right">
          <template #default="{ row }">
            <el-button v-if="row.status === 'pending'" link type="primary" size="small" @click.stop="pick(row)">办理</el-button>
            <el-button v-if="row.status === 'approved' || row.status === 'issued'" link type="primary" size="small" @click.stop="openDispatch(row)">查看下达</el-button>
            <el-button link size="small" :disabled="row.status !== 'approved' && row.status !== 'issued'" @click.stop="openAdjustOf(row)">申请调整</el-button>
          </template>
        </el-table-column>
      </el-table>

      <el-table v-else :data="adjustRows" size="small" row-key="id" @row-click="pickAdjust">
        <el-table-column prop="id" label="调整单号" width="132" />
        <el-table-column label="计划" min-width="230" show-overflow-tooltip>
          <template #default="{ row }">{{ row.planCode }} {{ row.planName }}</template>
        </el-table-column>
        <el-table-column label="版本变化" width="130">
          <template #default="{ row }">{{ row.fromVersion }} → {{ row.toVersion }}</template>
        </el-table-column>
        <el-table-column label="变更项" width="86">
          <template #default="{ row }">{{ row.items.length }} 项</template>
        </el-table-column>
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag size="small" effect="plain" :type="row.status === 'applied' ? 'success' : row.status === 'pending' ? 'warning' : 'info'">
              {{ row.status === 'applied' ? '已生效' : row.status === 'pending' ? '待审批' : row.status }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="120" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" size="small" @click.stop="pickAdjust(row)">查看对比</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <div v-if="scope !== 'adjust' && activeAp" class="panel handle-panel">
      <div class="panel-head">
        <div class="toolbar-title">办理详情 · {{ activeAp.planCode }} {{ activeAp.version }}</div>
        <div class="head-tags">
          <el-tag size="small" effect="plain" :type="apTone(activeAp.status)">{{ apLabel(activeAp.status) }}</el-tag>
          <el-tag size="small" effect="plain">{{ activeAp.batch }}</el-tag>
          <el-tag v-if="!can('plan.approve')" size="small" type="info" effect="plain">当前角色无审批权限</el-tag>
        </div>
      </div>

      <el-row :gutter="14">
        <el-col :span="6">
          <div class="col-box">
            <div class="sub-title">纳入汇总的子计划</div>
            <div class="muted small unit-path">{{ unitPath(activeAp.children[0] && activeAp.children[0].unitId) }}</div>
            <el-tree :data="childTree" node-key="key" :props="{ label: 'label', children: 'children' }" :default-expand-all="true" :expand-on-click-node="false" />
            <el-divider content-position="left">纳入范围</el-divider>
            <div v-for="c in activeAp.children" :key="c.code" class="child-row">
              <el-checkbox v-model="c.included" size="small" :disabled="activeAp.status !== 'pending' || !can('plan.approve')" />
              <div class="child-main">
                <div class="child-code">{{ c.code }} <span class="muted">{{ c.version }}</span></div>
                <div class="muted small">{{ c.name }}</div>
                <div class="muted small">{{ unitName(c.unitId) }} · {{ num(c.qty, 2) }}</div>
              </div>
            </div>
            <div class="muted small incl-tip">取消勾选即不纳入本次汇总，子计划本身状态不变。</div>
          </div>
        </el-col>

        <el-col :span="12">
          <div class="col-box">
            <div class="sub-title">尺度目标对比（单位与水位基准随值展示）</div>
            <el-table :data="activeAp.targets" size="small" border>
              <el-table-column prop="seg" label="航段" width="92" />
              <el-table-column prop="metric" label="指标" width="110" />
              <el-table-column prop="plan" label="本次计划" width="110" />
              <el-table-column prop="basis" label="上级/上期" width="110" />
              <el-table-column prop="compare" label="差异" min-width="120" />
            </el-table>

            <div class="sub-title">工程量与上报</div>
            <el-table :data="activeAp.quantities" size="small">
              <el-table-column prop="item" label="项目" min-width="200" />
              <el-table-column prop="plan" label="计划量" width="120" />
              <el-table-column prop="reported" label="上报量" width="120" />
            </el-table>

            <div class="sub-title">冲突检查结果</div>
            <div v-if="!activeAp.conflicts.length" class="ok-line"><el-icon><CircleCheck /></el-icon> 未发现冲突</div>
            <div v-else class="conflict-list">
              <div v-for="(c, i) in activeAp.conflicts" :key="i" class="conflict-row" :class="c.level">
                <el-tag size="small" :type="c.level === 'block' ? 'danger' : 'warning'" effect="plain">{{ c.level === 'block' ? '阻断' : '提示' }}</el-tag>
                <span>{{ c.text }}</span>
              </div>
            </div>

            <div class="sub-title">附件</div>
            <div class="attach-row">
              <template v-if="activeAp.attachments && activeAp.attachments.length">
                <span v-for="(f, fi) in activeAp.attachments" :key="fi" class="attach-item">
                  <el-icon><Paperclip /></el-icon> {{ f.name }} <span class="muted small">{{ f.size }}</span>
                </span>
              </template>
              <span v-else class="muted small">无附件</span>
              <span class="muted small">（演示仅展示清单，不提供下载）</span>
            </div>

            <div class="sub-title">办理意见</div>
            <el-input v-model="note" type="textarea" :rows="3" :disabled="activeAp.status !== 'pending' || !can('plan.approve')" placeholder="填写审核意见；退回补充时必须写明需补齐的材料" />
            <div class="op-row">
              <el-button size="small" :disabled="activeAp.status !== 'pending' || !can('plan.approve')" @click="markIssue">标记问题明细</el-button>
              <el-button size="small" :disabled="activeAp.status !== 'pending' || !can('plan.approve')" @click="saveNote">保存意见</el-button>
              <div class="spacer"></div>
              <el-button size="small" :disabled="activeAp.status !== 'pending' || !can('plan.approve')" @click="doReturn">退回补充</el-button>
              <el-button size="small" type="primary" :disabled="activeAp.status !== 'pending' || !can('plan.approve') || hasBlock" @click="doApprove">审核通过</el-button>
            </div>
            <div v-if="hasBlock" class="muted small block-tip">存在阻断级冲突，须先处理后再审核通过。</div>
          </div>
        </el-col>

        <el-col :span="6">
          <div class="col-box">
            <div class="sub-title">办理时间线</div>
            <el-timeline class="tl">
              <el-timeline-item v-for="(t, i) in activeAp.timeline" :key="i" :timestamp="fmtTime(t.at)" placement="top" :type="i === activeAp.timeline.length - 1 ? 'primary' : ''">
                <div class="tl-act">{{ t.action }}</div>
                <div class="muted small">{{ t.actor }} · {{ t.note }}</div>
              </el-timeline-item>
            </el-timeline>
            <el-divider content-position="left">批复 / 下达</el-divider>
            <div v-if="activeAp.reply" class="reply-box">
              <div class="kv"><span>批复文号</span><b>{{ activeAp.reply.no }}</b></div>
              <div class="kv"><span>批复依据</span><b>{{ activeAp.reply.basis }}</b></div>
              <div class="kv"><span>生效日期</span><b>{{ fmtDate(activeAp.reply.effectAt) }}</b></div>
              <div class="kv"><span>正式版本</span><b>{{ activeAp.reply.version }}</b></div>
              <el-button size="small" type="primary" plain style="width: 100%; margin-top: 6px" @click="openIssue">下达预览</el-button>
            </div>
            <div v-else class="muted small">审批通过后生成批复预览与正式版本。</div>
            <div v-if="activeAp.dispatch && activeAp.dispatch.status !== 'none'" class="dispatch-mini" @click="openDispatch(activeAp)">
              <div class="dm-head">
                <el-tag size="small" :type="activeAp.dispatch.status === 'received' ? 'success' : activeAp.dispatch.status === 'resent' ? 'warning' : 'info'" effect="plain">
                  {{ dispatchLabel(activeAp.dispatch.status) }}
                </el-tag>
                <span class="muted small">{{ activeAp.dispatch.batch }}</span>
              </div>
              <div class="muted small">接收单位 {{ activeAp.dispatch.receivers.length }} 家 · 点击查看送达明细</div>
            </div>
          </div>
        </el-col>
      </el-row>
    </div>

    <div v-if="scope === 'adjust' && activeAdj" class="panel adjust-panel">
      <div class="panel-head">
        <div class="toolbar-title">调整单 {{ activeAdj.id }} · {{ activeAdj.planCode }}</div>
        <div class="head-tags">
          <el-tag size="small" effect="plain" :type="activeAdj.status === 'applied' ? 'success' : 'warning'">
            {{ activeAdj.status === 'applied' ? '已生效' : '待审批' }}
          </el-tag>
          <span class="muted small">{{ activeAdj.fromVersion }} → {{ activeAdj.toVersion }}</span>
        </div>
      </div>

      <div class="adj-meta">
        <div class="kv"><span>申请人</span><b>{{ activeAdj.applicant }}</b></div>
        <div class="kv"><span>申请时间</span><b>{{ fmtTime(activeAdj.applyAt) }}</b></div>
        <div class="kv"><span>生效时间</span><b>{{ activeAdj.effectAt ? fmtTime(activeAdj.effectAt) : '待批准' }}</b></div>
        <div class="kv"><span>批准人</span><b>{{ activeAdj.approver || '—' }}</b></div>
      </div>
      <div class="sub-title">原值 ↔ 拟改值（按明细逐项对比，变更须写明原因与依据）</div>
      <el-table :data="activeAdj.items" size="small" border>
        <el-table-column prop="seg" label="航段" width="92" />
        <el-table-column prop="field" label="变更项" width="120" />
        <el-table-column label="原值" width="150">
          <template #default="{ row }"><span class="old-val">{{ row.old }}</span></template>
        </el-table-column>
        <el-table-column label="拟改值" width="150">
          <template #default="{ row }"><span class="new-val">{{ row.next }}</span></template>
        </el-table-column>
        <el-table-column label="调整原因" min-width="180">
          <template #default="{ row }">{{ row.reason || activeAdj.reason }}</template>
        </el-table-column>
        <el-table-column label="变更依据" min-width="180">
          <template #default="{ row }">{{ row.basis || activeAdj.basis }}</template>
        </el-table-column>
      </el-table>

      <el-row :gutter="14" class="impact-row">
        <el-col :span="10">
          <div class="col-box">
            <div class="sub-title">影响评估</div>
            <div class="kv"><span>排班</span><b>{{ activeAdj.impact.schedule }}</b></div>
            <div class="kv"><span>任务</span><b>{{ activeAdj.impact.task }}</b></div>
            <div class="kv"><span>预警基线</span><b>{{ activeAdj.impact.warning }}</b></div>
            <div class="muted small" style="margin-top: 6px">未勾选的受影响对象不进入本次处置，仍按原值执行。</div>
          </div>
        </el-col>
        <el-col :span="14">
          <div class="col-box">
            <div class="sub-title">受影响对象（勾选后可查看原单）</div>
            <div v-for="a in activeAdj.affected" :key="a.type + a.id" class="affected-row">
              <el-checkbox v-model="a.checked" size="small" />
              <el-tag size="small" effect="plain" type="info">{{ a.type }}</el-tag>
              <span class="af-label">{{ a.id }} {{ a.label }}</span>
              <el-button link type="primary" size="small" :disabled="!a.checked || !a.canView" @click="viewOrder(a)">查看原单</el-button>
            </div>
          </div>
        </el-col>
      </el-row>

      <div v-if="activeAdj.notice" class="notice-box">
        <div class="sub-title">生效与推送（生效 {{ fmtTime(activeAdj.effectAt) }}）</div>
        <div class="kv"><span>推送对象</span><b>{{ activeAdj.notice.to }}</b></div>
        <div class="kv"><span>推送时间</span><b>{{ fmtTime(activeAdj.notice.at) }}</b></div>
        <div class="kv"><span>送达 / 回执</span><b>{{ activeAdj.notice.status }} / {{ activeAdj.notice.receipt }}</b></div>
        <div class="muted small">{{ activeAdj.notice.text }}</div>
        <div class="sub-title">未完成任务核对（责任岗位逐条反馈）</div>
        <el-table :data="activeAdj.checkTasks" size="small" empty-text="无未完成任务">
          <el-table-column prop="id" label="任务号" width="140" />
          <el-table-column prop="name" label="工作包" min-width="220" />
          <el-table-column label="期限" width="120">
            <template #default="{ row }">{{ fmtDate(row.due) }}</template>
          </el-table-column>
          <el-table-column label="核对结果" width="170">
            <template #default="{ row }">
              <el-select v-model="row.check" size="small" style="width: 100%">
                <el-option label="待核对" value="待核对" />
                <el-option label="无影响" value="无影响" />
                <el-option label="需重编" value="需重编" />
              </el-select>
            </template>
          </el-table-column>
        </el-table>
        <div class="op-row"><el-button size="small" @click="saveChecks">保存核对结果</el-button></div>
      </div>

      <div v-if="activeAdj.cancelled" class="sub-title">撤销申请时的处置预案（已执行 / 未执行分开列示）</div>
      <div v-if="activeAdj.cancelNote" class="muted small" style="margin-bottom: 6px">撤销说明：{{ activeAdj.cancelNote }}</div>
      <el-row v-if="activeAdj.cancelled" :gutter="14">
        <el-col :span="12">
          <div class="col-box">
            <div class="mini-title">已执行项</div>
            <el-table :data="activeAdj.cancelled.executed" size="small" empty-text="无已执行项">
              <el-table-column prop="label" label="对象" min-width="200" />
              <el-table-column prop="action" label="处置方式" width="130" />
            </el-table>
          </div>
        </el-col>
        <el-col :span="12">
          <div class="col-box">
            <div class="mini-title">未执行项</div>
            <el-table :data="activeAdj.cancelled.unexecuted" size="small" empty-text="无未执行项">
              <el-table-column prop="label" label="对象" min-width="200" />
              <el-table-column prop="action" label="处置方式" width="130" />
            </el-table>
          </div>
        </el-col>
      </el-row>

      <div class="adj-foot">
        <span class="muted small">生效后建立新版本，已执行记录保留当时依据，不做追溯覆盖。</span>
        <div class="spacer"></div>
        <el-button size="small" :disabled="activeAdj.status !== 'pending' || !can('plan.adjust')" @click="cancelAdjustNow">撤销申请</el-button>
        <el-button size="small" type="primary" :disabled="activeAdj.status !== 'pending' || !can('plan.approve')" @click="applyAdjust">批准生效</el-button>
      </div>
    </div>

    <!-- 下达预览 -->
    <el-dialog v-model="issueOpen" title="批复预览与下达" width="780px">
      <div v-if="activeAp" class="issue-top">
        <div class="kv"><span>批复范围</span><b>{{ issueScope }}</b></div>
        <div class="kv"><span>批复文号</span><b>{{ activeAp.reply ? activeAp.reply.no : '—' }}</b></div>
        <div class="kv"><span>批复依据</span><b>{{ activeAp.reply ? activeAp.reply.basis : '—' }}</b></div>
        <div class="kv"><span>生效日期</span><b>{{ activeAp.reply ? fmtDate(activeAp.reply.effectAt) : '—' }}</b></div>
        <div class="kv"><span>正式版本</span><b>{{ activeAp.reply ? activeAp.reply.version : '—' }}</b></div>
        <div class="kv"><span>接收单位</span><b>{{ activeAp.reply && activeAp.reply.receivers ? activeAp.reply.receivers.length + ' 家' : '—' }}</b></div>
      </div>
      <el-table v-if="activeAp && activeAp.reply" :data="activeAp.reply.receivers" size="small" border>
        <el-table-column prop="unit" label="接收单位" min-width="220" />
        <el-table-column label="接收角色" width="110">
          <template #default="{ row }">{{ row.role || '主办' }}</template>
        </el-table-column>
        <el-table-column label="送达状态" width="120">
          <template #default="{ row }">{{ dispatchStatusOf(row.unitId) }}</template>
        </el-table-column>
      </el-table>
      <div class="muted small" style="margin-top: 8px">
        下达后按接收单位分别记录「已发送 / 已接收 / 待重发」；重复发送沿用原批次号，不新建批次。
      </div>
      <template #footer>
        <el-button size="small" @click="issueOpen = false">关闭</el-button>
        <el-button size="small" type="primary" :disabled="!activeAp || activeAp.status === 'issued' || !can('plan.issue')" @click="doIssue">正式下达</el-button>
      </template>
    </el-dialog>

    <!-- 下达结果 -->
    <el-dialog v-model="dispatchOpen" title="下达结果" width="680px">
      <div v-if="activeAp" class="dispatch-box">
        <div class="dispatch-head">
          <el-tag size="small" effect="plain" :type="activeAp.dispatch.status === 'received' ? 'success' : activeAp.dispatch.status === 'resent' ? 'warning' : 'info'">
            {{ dispatchLabel(activeAp.dispatch.status) }}
          </el-tag>
          <span class="muted">批次 {{ activeAp.dispatch.batch }} · {{ fmtTime(activeAp.dispatch.at) }}</span>
        </div>
        <el-table v-if="activeAp.dispatch && activeAp.dispatch.receivers.length" :data="activeAp.dispatch.receivers" size="small" border>
          <el-table-column prop="unit" label="接收单位" min-width="240" />
          <el-table-column label="状态" width="140">
            <template #default="{ row }">
              <el-tag size="small" :type="row.status === '已接收' ? 'success' : row.status === '待重发' ? 'warning' : 'info'" effect="plain">{{ row.status }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="100">
            <template #default="{ row }">
              <el-button v-if="row.status === '待重发'" link type="primary" size="small" @click="doResend">重发</el-button>
              <span v-else class="muted small">—</span>
            </template>
          </el-table-column>
        </el-table>
        <div v-else class="muted small" style="line-height:1.9">
          该计划尚未下达：审核通过后生成批复预览，点右栏「下达预览 → 正式下达」后，按接收单位分别记录已发送 / 已接收 / 待重发。
        </div>
      </div>
      <template #footer><el-button size="small" @click="dispatchOpen = false">关闭</el-button></template>
    </el-dialog>

    <!-- 申请调整 -->
    <el-dialog v-model="adjOpen" title="申请调整（原值 ↔ 拟改值）" width="900px">
      <div v-if="adjPlan" class="adj-form">
        <div class="kv"><span>计划</span><b>{{ adjPlan.code }} {{ adjPlan.name }}</b></div>
        <div class="kv"><span>版本变化</span><b>{{ adjPlan.version }} → {{ nextVersion }}</b></div>

        <div class="sub-title">按明细对比原值与拟改值</div>
        <el-table :data="adjDraft.items" size="small" border>
          <el-table-column label="航段" width="120">
            <template #default="{ row }">
              <el-select v-model="row.seg" size="small" style="width: 100%" @change="onAdjSeg(row)">
                <el-option v-for="s in adjSegOptions" :key="s" :label="s" :value="s" />
              </el-select>
            </template>
          </el-table-column>
          <el-table-column label="变更项" width="150">
            <template #default="{ row }">
              <el-select v-model="row.field" size="small" style="width: 100%" @change="onAdjField(row)">
                <el-option v-for="f in FIELD_OPTIONS" :key="f" :label="f" :value="f" />
              </el-select>
            </template>
          </el-table-column>
          <el-table-column label="原值" width="110">
            <template #default="{ row }"><span class="old-val">{{ row.old || '—' }}</span></template>
          </el-table-column>
          <el-table-column label="拟改值" width="140">
            <template #default="{ row }"><el-input v-model="row.next" size="small" placeholder="新值" /></template>
          </el-table-column>
          <el-table-column label="明细原因" min-width="150">
            <template #default="{ row }"><el-input v-model="row.reason" size="small" placeholder="留空用总原因" /></template>
          </el-table-column>
          <el-table-column label="明细依据" min-width="150">
            <template #default="{ row }"><el-input v-model="row.basis" size="small" placeholder="留空用总依据" /></template>
          </el-table-column>
          <el-table-column width="52">
            <template #default="{ $index }">
              <el-button link type="danger" size="small" :disabled="adjDraft.items.length <= 1" @click="adjDraft.items.splice($index, 1)">删</el-button>
            </template>
          </el-table-column>
        </el-table>
        <el-button size="small" style="margin-top: 6px" @click="addAdjItem">+ 增加明细</el-button>

        <el-row :gutter="12" style="margin-top: 8px">
          <el-col :span="12">
            <div class="mini-title">调整原因（必填）</div>
            <el-input v-model="adjDraft.reason" type="textarea" :rows="2" placeholder="说明为什么调整" />
          </el-col>
          <el-col :span="12">
            <div class="mini-title">变更依据（必填）</div>
            <el-input v-model="adjDraft.basis" type="textarea" :rows="2" placeholder="复核报告、技术联系单、冲突处理建议等" />
          </el-col>
        </el-row>

        <div class="sub-title">影响评估（按当前计划的班次、任务与预警基线自动统计）</div>
        <div class="kv"><span>排班</span><b>{{ adjImpact.schedule }}</b></div>
        <div class="kv"><span>任务</span><b>{{ adjImpact.task }}</b></div>
        <div class="kv"><span>预警基线</span><b>{{ adjImpact.warning }}</b></div>

        <div class="sub-title">受影响对象（勾选纳入本次处置，可勾选后查看原单）</div>
        <div v-for="a in adjDraft.affected" :key="a.type + a.id" class="affected-row">
          <el-checkbox v-model="a.checked" size="small" />
          <el-tag size="small" effect="plain" type="info">{{ a.type }}</el-tag>
          <span class="af-label">{{ a.id }} {{ a.label }}</span>
          <el-button link type="primary" size="small" :disabled="!a.checked || !a.canView" @click="viewOrder(a)">查看原单</el-button>
        </div>
      </div>
      <template #footer>
        <el-button size="small" @click="adjOpen = false">取消</el-button>
        <el-button size="small" type="primary" :disabled="!can('plan.adjust')" @click="submitAdjustment">提交调整申请</el-button>
      </template>
    </el-dialog>

    <!-- 归档视图 -->
    <el-dialog v-model="archiveOpen" title="归档视图（旧版本 / 退回意见 / 交接回执）" width="820px">
      <div class="arch-bar">
        <span class="muted small">归档对象：{{ archivePlanCode || '全部计划' }}</span>
        <el-date-picker v-model="archiveRange" type="daterange" size="small" value-format="x" start-placeholder="开始日期" end-placeholder="截止日期" style="width: 250px" />
        <el-button size="small" @click="showAllArchive">全部计划</el-button>
      </div>
      <el-timeline class="tl archive-tl">
        <el-timeline-item v-for="(h, i) in archiveList" :key="i" :timestamp="fmtTime(h.at)" placement="top">
          <div class="tl-act">
            <el-tag size="small" effect="plain" :type="archTone(h.kind)">{{ h.kind }}</el-tag>
            {{ h.title }}
          </div>
          <div class="muted small">{{ h.body }}</div>
        </el-timeline-item>
      </el-timeline>
      <div v-if="!archiveList.length" class="muted small">所选日期范围内无归档记录。</div>
      <template #footer><el-button size="small" @click="archiveOpen = false">关闭</el-button></template>
    </el-dialog>
  </div>
</template>

<script setup>
import { computed, reactive, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  SAMPLE_TAG, DICTS, ROLES, permState, can, unitName, unitPath, UNITS, SEGMENTS,
  APPROVALS, approvalsOf, approvalById, approveStep, returnStep, issueStep, resendDispatch,
  ADJUSTMENTS, adjustOf, cancelAdjust, createAdjustment, applyAdjustment,
  planTasks, planShifts, bumpVersion, archiveEntries, fmtDate, fmtTime, num, planByCode,
  NOW, DAY
} from '../mock/plan-ops'

const route = useRoute()
const role = ref(permState.role)
function onRole(v) { permState.role = v }

const scope = ref('todo')
const filter = reactive({ cycle: '', unit: '', seg: '', status: '' })
const activeAp = ref(null)
const activeAdj = ref(null)
const note = ref('')
const issueOpen = ref(false)
const dispatchOpen = ref(false)
const archiveOpen = ref(false)
const archivePlanCode = ref('')
const archiveRange = ref([])

const FIELD_OPTIONS = ['维护水深目标', '维护水深保证率', '疏浚方量', '测绘测次', '测绘时段', '航标养护内容']
const adjOpen = ref(false)
const adjPlan = ref(null)
const adjDraft = reactive({ items: [], reason: '', basis: '', affected: [] })
const adjSegOptions = computed(() => (adjPlan.value ? adjPlan.value.segCodes.slice() : []))
const nextVersion = computed(() => (adjPlan.value ? bumpVersion(adjPlan.value.version) : '—'))
const adjImpact = computed(() => {
  if (!adjPlan.value) return { schedule: '—', task: '—', warning: '—' }
  const tasks = planTasks(adjPlan.value.id).filter((t) => t.status !== 'archived')
  const shifts = planShifts(adjPlan.value.id)
  return {
    schedule: shifts.length ? shifts.length + ' 条班次需顺延或换资源（' + shifts.map((s) => s.id).join('、') + '）' : '无已发布班次受影响',
    task: tasks.length ? tasks.length + ' 条未归档任务需核对（' + tasks.map((t) => t.id).join('、') + '）' : '无未完成任务受影响',
    warning: '水深 / 保证率基线按新值重算，历史预警记录不追溯'
  }
})
const issueScope = computed(() => {
  const ap = activeAp.value
  if (!ap) return '—'
  const incl = (ap.children || []).filter((c) => c.included)
  return ap.planCode + ' ' + ap.version + '（纳入 ' + incl.length + ' 个子计划：' + (incl.map((c) => c.code).join('、') || '—') + '）'
})
function dispatchStatusOf(unitId) {
  const d = activeAp.value && activeAp.value.dispatch
  if (!d || !d.receivers) return '未发送'
  const hit = d.receivers.find((r) => r.unitId === unitId)
  return hit ? hit.status : '未发送'
}

const rows = computed(() => {
  let list = approvalsOf(scope.value)
  if (filter.unit) list = list.filter((a) => (a.children || []).some((c) => c.unitId === filter.unit) || a.handlerUnit === filter.unit)
  if (filter.status) list = list.filter((a) => a.status === filter.status)
  if (filter.seg) {
    list = list.filter((a) => (a.targets || []).some((t) => t.seg === filter.seg))
  }
  if (filter.cycle) {
    list = list.filter((a) => {
      const p = planByCode(a.planCode)
      return p && p.cycle === filter.cycle
    })
  }
  return list
})
const adjustRows = computed(() => {
  let list = ADJUSTMENTS.slice()
  if (filter.unit) list = list.filter((a) => (a.affected || []).some((x) => x.label.indexOf(unitName(filter.unit)) >= 0))
  if (filter.status) list = list.filter((a) => a.status === filter.status)
  return list
})
const todoCount = computed(() => approvalsOf('todo').length)
const includedCount = computed(() => (activeAp.value ? activeAp.value.children.filter((c) => c.included).length : 0))
const hasBlock = computed(() => !!(activeAp.value && activeAp.value.conflicts.some((c) => c.level === 'block')))

const childTree = computed(() => {
  const ap = activeAp.value
  if (!ap) return []
  const map = {}
  ap.children.forEach((c) => {
    const u = UNITS.find((x) => x.id === c.unitId)
    const key = u ? u.parent : 'HQ'
    if (!map[key]) map[key] = { key, label: unitName(key) + ' 汇总', children: [] }
    map[key].children.push({ key: c.code, label: c.code + ' ' + c.name })
  })
  return Object.keys(map).map((k) => map[k])
})

function apLabel(s) {
  return { pending: '待审核', approved: '已批复', issued: '已下达', returned: '退回补充' }[s] || s
}
function apTone(s) {
  return { pending: 'warning', approved: 'success', issued: 'primary', returned: 'danger' }[s] || 'info'
}
function dispatchLabel(s) {
  return { none: '未下达', sent: '已发送', received: '已接收', resent: '待重发' }[s] || s
}

function pick(row) {
  activeAp.value = row
  note.value = ''
  issueOpen.value = false
  dispatchOpen.value = false
}
function pickAdjust(row) {
  row.affected.forEach((a) => { if (a.checked === undefined) a.checked = false })
  activeAdj.value = row
}
function openDispatch(row) {
  activeAp.value = row
  dispatchOpen.value = true
}
function oldValueOf(plan, seg, field) {
  const d = (plan.details || []).find((x) => x.seg === seg)
  if (field === '维护水深目标') return d ? num(d.depth, 2) + ' m' : '—'
  if (field === '维护水深保证率') return d ? d.ensure + '%' : '—'
  if (field === '疏浚方量') {
    const t = (plan.dredge || []).reduce((s, r) => s + (Number(r.volume) || 0), 0)
    return t ? num(t, 2) + ' 万方' : '—'
  }
  if (field === '测绘测次' || field === '测绘时段') {
    const r = (plan.survey || [])[0]
    if (!r) return '—'
    return field === '测绘测次' ? (r.times || 0) + ' 次' : r.when
  }
  if (field === '航标养护内容') {
    const r = (plan.beacon || [])[0]
    return r ? r.work : '—'
  }
  return '—'
}
function addAdjItem() {
  const seg = adjSegOptions.value[0] || ''
  adjDraft.items.push({ seg: seg, field: '维护水深目标', old: oldValueOf(adjPlan.value, seg, '维护水深目标'), next: '', reason: '', basis: '' })
}
function onAdjSeg(row) { row.old = oldValueOf(adjPlan.value, row.seg, row.field) }
function onAdjField(row) { row.old = oldValueOf(adjPlan.value, row.seg, row.field) }
function openAdjustOf(row) {
  const pending = ADJUSTMENTS.find((a) => a.planCode === row.planCode && a.status === 'pending')
  if (pending) {
    scope.value = 'adjust'
    pickAdjust(pending)
    ElMessage.info('该计划已有待审批调整单 ' + pending.id + '，已为你打开对比视图')
    return
  }
  const plan = planByCode(row.planCode)
  if (!plan) { ElMessage.warning('未找到计划数据'); return }
  adjPlan.value = plan
  const seg = (plan.segCodes && plan.segCodes[0]) || (plan.details[0] && plan.details[0].seg) || ''
  adjDraft.items = [{ seg: seg, field: '维护水深目标', old: oldValueOf(plan, seg, '维护水深目标'), next: '', reason: '', basis: '' }]
  adjDraft.reason = ''
  adjDraft.basis = ''
  const affected = []
  planShifts(plan.id).forEach((s) => affected.push({ type: '班次', id: s.id, label: (s.note || s.seg), impact: '已发布班次，调整后需申请调班', canView: true, checked: true }))
  planTasks(plan.id).filter((t) => t.status !== 'archived').forEach((t) => affected.push({ type: '任务', id: t.id, label: t.workPackage, impact: '未归档任务，需核对是否重编', canView: true, checked: true }))
  affected.push({ type: '预警基线', id: 'WL-' + (seg || ''), label: '水深预警基线', impact: '调整后按新目标重算', canView: false, checked: false })
  adjDraft.affected = affected
  adjOpen.value = true
}
function submitAdjustment() {
  if (!adjPlan.value) return
  const items = adjDraft.items.filter((x) => x.seg && x.field && String(x.next).trim())
  if (!items.length) { ElMessage.warning('至少填写一条明细的拟改值'); return }
  if (!adjDraft.reason.trim() || !adjDraft.basis.trim()) { ElMessage.warning('调整原因与变更依据均必填'); return }
  const ad = createAdjustment(adjPlan.value, {
    items: items.map((x) => ({ seg: x.seg, field: x.field, old: x.old, next: x.next, reason: x.reason || adjDraft.reason, basis: x.basis || adjDraft.basis })),
    reason: adjDraft.reason,
    basis: adjDraft.basis,
    warning: adjImpact.value.warning,
    affected: adjDraft.affected.filter((a) => a.checked).map((a) => ({ type: a.type, id: a.id, label: a.label, canView: a.canView }))
  })
  adjOpen.value = false
  scope.value = 'adjust'
  pickAdjust(ad)
  ElMessage.success('已提交调整申请 ' + ad.id + '（' + ad.fromVersion + ' → ' + ad.toVersion + '），待审批')
}
function saveNote() {
  if (!activeAp.value) return
  activeAp.value.timeline.push({ at: Date.now(), actor: roleLabelSafe(), action: '保存办理意见', note: note.value || '（未填写内容）' })
  ElMessage.success('意见已保存到时间线')
}
function roleLabelSafe() {
  const r = ROLES.find((x) => x.value === permState.role)
  return r ? r.label : '当前用户'
}
function markIssue() {
  if (!activeAp.value) return
  activeAp.value.timeline.push({ at: Date.now(), actor: roleLabelSafe(), action: '标记问题明细', note: '已标记：尺度目标与上级计划版本不一致，待补充依据' })
  if (!activeAp.value.conflicts.some((c) => c.text.indexOf('标记') >= 0)) {
    activeAp.value.conflicts.push({ level: 'notice', text: '尺度目标与上级计划版本不一致（标记后需补充依据）' })
  }
  ElMessage.success('已标记问题明细（提示级，不阻断审批）')
}
function doReturn() {
  if (!note.value.trim()) {
    ElMessage.warning('退回补充必须填写意见，说明需补齐的材料')
    return
  }
  ElMessageBox.confirm('退回后计划回到编制人处，需重新提交形成新批次。是否退回？', '退回补充', { type: 'warning' })
    .then(() => {
      const ap = returnStep(activeAp.value, note.value)
      activeAp.value = ap
      note.value = ''
      ElMessage.success('已退回补充，时间线已记录')
    })
    .catch(() => {})
}
function doApprove() {
  if (hasBlock.value) return
  ElMessageBox.confirm('审核通过后生成批复预览与正式版本，计划进入待下达。是否通过？', '审核通过', { type: 'info' })
    .then(() => {
      const ap = approveStep(activeAp.value, note.value || '同意上报内容，进入批复')
      activeAp.value = ap
      note.value = ''
      ElMessage.success('审核通过，已生成批复预览（' + (ap.reply ? ap.reply.no : '—') + '）')
    })
    .catch(() => {})
}
function openIssue() {
  if (!activeAp.value || !activeAp.value.reply) {
    ElMessage.warning('尚未生成批复，无法下达')
    return
  }
  issueOpen.value = true
}
function doIssue() {
  const ap = issueStep(activeAp.value, activeAp.value.reply.receivers)
  activeAp.value = ap
  issueOpen.value = false
  ElMessage.success('已正式下达，批次 ' + (ap.dispatch ? ap.dispatch.batch : '—'))
}
function doResend() {
  const ap = resendDispatch(activeAp.value)
  activeAp.value = ap
  ElMessage.success('已重发，沿用原批次 ' + (ap.dispatch ? ap.dispatch.batch : '—') + '（不新建批次）')
}
function viewOrder(a) {
  ElMessageBox.alert('原单 ' + a.id + '：' + a.label + '（演示环境不跳转原单页面，接入后端后按 ' + a.type + ' 路由到详情）', '查看原单', { confirmButtonText: '知道了' })
}
function cancelAdjustNow() {
  ElMessageBox.prompt('撤销后本次调整作废：已执行项保留当时依据，未执行项恢复原值。请填写撤销说明。', '撤销申请', { inputPlaceholder: '撤销说明（可留空）', confirmButtonText: '确认撤销', cancelButtonText: '取消' })
    .then(({ value }) => {
      const ad = cancelAdjust(activeAdj.value, value)
      ElMessage.success('已撤销 ' + ad.id + '，已执行 / 未执行处置意见已分别写入')
    })
    .catch(() => {})
}
function applyAdjust() {
  const ad = activeAdj.value
  ElMessageBox.confirm('批准后建立新版本 ' + ad.toVersion + '，按勾选处置受影响对象，并推送责任岗位核对未完成任务。是否生效？', '批准生效', { type: 'info' })
    .then(() => {
      const next = applyAdjustment(ad)
      activeAdj.value = next
      ElMessage.success('调整已生效（' + fmtTime(next.effectAt) + '），已推送 ' + next.notice.to)
    })
    .catch(() => {})
}
function saveChecks() {
  const ad = activeAdj.value
  if (!ad || !ad.checkTasks) return
  ad.notice.receipt = '已回执'
  const done = ad.checkTasks.filter((t) => t.check !== '待核对').length
  ElMessage.success('核对结果已保存：' + done + ' / ' + ad.checkTasks.length + ' 条已反馈责任岗位')
}
const archiveList = computed(() => {
  let list = archiveEntries(archivePlanCode.value || '')
  const r = archiveRange.value || []
  if (r.length === 2 && r[0] && r[1]) {
    const lo = Number(r[0])
    const hi = Number(r[1]) + DAY
    list = list.filter((x) => x.at >= lo && x.at < hi)
  }
  return list
})
function archTone(kind) {
  return { '旧版本': 'info', '退回意见': 'danger', '交接回执': 'success', '下达记录': 'primary', '版本记录': 'warning' }[kind] || 'info'
}
function openArchive(row) {
  if (row && row.planCode) archivePlanCode.value = row.planCode
  if (!archiveRange.value || !archiveRange.value.length) archiveRange.value = [NOW - 420 * DAY, NOW + 3 * DAY]
  archiveOpen.value = true
}
function showAllArchive() {
  archivePlanCode.value = ''
  archiveRange.value = [NOW - 420 * DAY, NOW + 3 * DAY]
}
function reload() {
  if (route.query.plan) {
    const ap = APPROVALS.find((a) => a.planCode === route.query.plan)
    if (ap) pick(ap)
  }
  ElMessage.success('已刷新审批数据（示例数据固定时间锚 2026-11-30）')
}

watch(() => route.query, (q) => {
  if (q.plan) {
    const ap = APPROVALS.find((a) => a.planCode === q.plan)
    if (ap) { pick(ap); scope.value = q.scope || 'todo' }
  }
})

if (route.query.plan) {
  const ap = APPROVALS.find((a) => a.planCode === route.query.plan)
  if (ap) { pick(ap); scope.value = route.query.scope || 'todo' }
} else {
  pick(APPROVALS.find((a) => a.status === 'pending') || APPROVALS[0])
}
</script>

<style scoped>
.crumb { margin-bottom: 8px; }
.page-head { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 12px; }
.page-head h3 { margin: 0 0 4px; font-size: 19px; color: #1845a0; }
.page-head .sub { margin: 0; max-width: 900px; font-size: 12px; line-height: 1.7; color: #6b7c93; }
.head-actions { display: flex; gap: 8px; align-items: center; flex: none; }
.filter-row :deep(.el-form-item) { margin-bottom: 4px; }
.panel-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; }
.head-tags { display: flex; gap: 6px; align-items: center; }
.tab-badge { margin-left: 2px; }
.small { font-size: 11px; }
.col-box { border: 1px solid #eef3fa; border-radius: 4px; padding: 10px; height: 100%; }
.sub-title { font-size: 13px; font-weight: 600; color: #1845a0; margin: 8px 0 6px; }
.unit-path { margin-bottom: 4px; }
.child-row { display: flex; gap: 8px; padding: 6px 0; border-bottom: 1px dashed #f0f4fa; }
.child-main { flex: 1; min-width: 0; }
.child-code { font-size: 12px; color: #24384f; font-weight: 600; }
.incl-tip { margin-top: 6px; line-height: 1.6; }
.ok-line { display: flex; align-items: center; gap: 6px; color: #01b27b; font-size: 12px; }
.conflict-list { display: flex; flex-direction: column; gap: 4px; }
.conflict-row { display: flex; gap: 8px; align-items: center; font-size: 12px; padding: 6px 8px; border-radius: 4px; }
.conflict-row.block { background: #fff8f8; border: 1px solid #fde2e2; }
.conflict-row.notice { background: #fffdf6; border: 1px solid #fdf1d2; }
.attach-row { display: flex; align-items: center; flex-wrap: wrap; gap: 10px; font-size: 12px; color: #24384f; }
.attach-item { display: inline-flex; align-items: center; gap: 4px; }
.op-row { display: flex; gap: 8px; margin-top: 8px; align-items: center; }
.spacer { flex: 1; }
.block-tip { margin-top: 6px; color: #f56c6c; }
.tl { padding-left: 2px; max-height: 360px; overflow-y: auto; }
.tl-act { font-size: 12px; font-weight: 600; color: #24384f; }
.reply-box { font-size: 12px; }
.kv { display: flex; justify-content: space-between; gap: 8px; padding: 3px 0; font-size: 12px; }
.kv span { color: #8a99ad; flex: none; }
.kv b { color: #24384f; font-weight: 600; text-align: right; }
.dispatch-mini { margin-top: 10px; border: 1px solid #eef3fa; border-radius: 4px; padding: 8px; cursor: pointer; background: #fbfdff; }
.dm-head { display: flex; gap: 6px; align-items: center; margin-bottom: 4px; }
.adjust-panel { }
.old-val { color: #8a99ad; text-decoration: line-through; }
.new-val { color: #006fff; font-weight: 600; }
.impact-row { margin-top: 4px; }
.affected-row { display: flex; align-items: center; gap: 8px; padding: 6px 0; border-bottom: 1px dashed #f0f4fa; font-size: 12px; }
.af-label { flex: 1; color: #24384f; }
.mini-title { font-size: 12px; font-weight: 600; color: #5b6b80; margin-bottom: 6px; }
.adj-foot { display: flex; align-items: center; gap: 8px; margin-top: 12px; padding-top: 10px; border-top: 1px solid #eef3fa; }
.issue-top { display: flex; flex-direction: column; gap: 2px; margin-bottom: 8px; }
.dispatch-box .dispatch-head { display: flex; gap: 10px; align-items: center; margin-bottom: 8px; }
.archive-tl { padding-left: 4px; }
.adj-meta { display: flex; gap: 20px; flex-wrap: wrap; margin: 2px 0 2px; }
.adj-meta .kv { gap: 6px; }
.notice-box { margin-top: 8px; border: 1px solid #e6f4ee; background: #f7fdfa; border-radius: 4px; padding: 8px 10px; }
.arch-bar { display: flex; gap: 10px; align-items: center; margin-bottom: 10px; }
</style>
