<template>
  <div class="page-wrap">
    <el-breadcrumb separator="/" class="crumb">
      <el-breadcrumb-item>航道养护尺度动态管理</el-breadcrumb-item>
      <el-breadcrumb-item>养护物资器材管理</el-breadcrumb-item>
      <el-breadcrumb-item>异常领用核查</el-breadcrumb-item>
    </el-breadcrumb>

    <div class="page-head">
      <div class="ph-main">
        <h3>异常领用核查</h3>
        <div class="sub">
          按规则扫描领用数据并逐步留痕：命中规则、证据与关联单据可回看；核查结论登记后按渠道办理并记录去向，规则发布前可预览历史样本
          <span v-if="dataError" class="data-warn"> · {{ dataError }}</span>
        </div>
      </div>
      <div class="head-actions">
        <el-button plain @click="switchTab('rules')">
          <el-icon><SetUp /></el-icon>规则与反馈
        </el-button>
        <el-button plain @click="reload">
          <el-icon><Refresh /></el-icon>刷新
        </el-button>
      </div>
    </div>

    <div class="stat-strip">
      <div class="stat-card is-warn" @click="quickStatus('待核查')">
        <div class="sc-num">{{ kpi.pending }}</div>
        <div class="sc-label">待核查</div>
        <div class="sc-hint">命中规则后等待责任人认领</div>
      </div>
      <div class="stat-card is-primary" @click="quickStatus('核查中')">
        <div class="sc-num">{{ kpi.doing }}</div>
        <div class="sc-label">核查中</div>
        <div class="sc-hint">已开始核查、尚待登记结论</div>
      </div>
      <div class="stat-card is-info" @click="quickStatus('已关闭')">
        <div class="sc-num">{{ kpi.closed }}</div>
        <div class="sc-label">已关闭</div>
        <div class="sc-hint">保留关闭时规则版本与处理时间</div>
      </div>
      <div class="stat-meta">
        <div><b>{{ ruleRows.length }}</b> 条规则在运行 · 当前范围 <b>{{ scopedRows.length }}</b> 个事件</div>
        <div class="muted">事件编号与规则、物资、领用人绑定，重复运行落到同一事件（去重）</div>
      </div>
    </div>

    <div class="panel list-panel" v-loading="loading">
      <el-tabs v-model="tab" class="an-tabs" @tab-change="onTab">
        <el-tab-pane :label="'异常事件 (' + allRows.length + ')'" name="events">
          <div class="scope-bar">
            <el-radio-group v-model="scope" size="small" @change="onScope">
              <el-radio-button value="all">辖区记录</el-radio-button>
              <el-radio-button value="mine">本人待办</el-radio-button>
            </el-radio-group>
            <span class="muted">本人待办 = 责任人或关联领用人是当前账号；辖区记录按权限查看全部</span>
          </div>

          <el-form :inline="true" class="f-form" @submit.prevent>
            <el-form-item label="事件时间">
              <el-date-picker
                v-model="f.range"
                type="daterange"
                value-format="YYYY-MM-DD"
                start-placeholder="开始日期"
                end-placeholder="结束日期"
                unlink-panels
                style="width: 240px"
              />
            </el-form-item>
            <el-form-item label="仓库">
              <el-select v-model="f.warehouse" placeholder="全部仓库" clearable style="width: 124px">
                <el-option v-for="w in whOpts" :key="w" :label="w" :value="w" />
              </el-select>
            </el-form-item>
            <el-form-item label="部门">
              <el-select v-model="f.org" placeholder="全部部门" clearable style="width: 136px">
                <el-option v-for="o in orgOpts" :key="o" :label="o" :value="o" />
              </el-select>
            </el-form-item>
            <el-form-item label="物资">
              <el-select v-model="f.materialCode" placeholder="全部物资" clearable filterable style="width: 176px">
                <el-option
                  v-for="m in matOpts"
                  :key="m.code"
                  :label="m.name + ' ' + m.code"
                  :value="m.code"
                />
              </el-select>
            </el-form-item>
            <el-form-item label="规则">
              <el-select v-model="f.ruleId" placeholder="全部规则" clearable style="width: 150px">
                <el-option v-for="r in ruleRows" :key="r.id" :label="r.id + ' ' + r.name" :value="r.id" />
              </el-select>
            </el-form-item>
            <el-form-item label="等级">
              <el-select v-model="f.level" placeholder="全部等级" clearable style="width: 108px">
                <el-option v-for="l in LEVELS" :key="l" :label="l" :value="l" />
              </el-select>
            </el-form-item>
            <el-form-item label="处理状态">
              <el-select v-model="f.status" placeholder="全部状态" clearable style="width: 118px">
                <el-option v-for="s in STATUS" :key="s" :label="s" :value="s" />
              </el-select>
            </el-form-item>
            <el-form-item label="关键词">
              <el-input v-model="f.kw" placeholder="事件编号 / 物资 / 人员" clearable style="width: 170px" />
            </el-form-item>
            <el-form-item>
              <el-button @click="resetFilters">重置</el-button>
              <el-button type="primary" @click="applyFilters">查询</el-button>
            </el-form-item>
          </el-form>

          <div class="list-head">
            <div class="lh-left">
              <div class="toolbar-title">异常事件</div>
              <span class="muted">共 {{ filtered.length }} 个事件 · 点事件编号或「详情」查看证据、时间线与处理记录</span>
            </div>
            <div class="lh-right muted">
              待核查 <b class="warn-t">{{ kpi.pending }}</b> · 核查中 <b class="pri-t">{{ kpi.doing }}</b> · 已关闭 <b>{{ kpi.closed }}</b>
            </div>
          </div>

          <el-table :data="filtered" class="an-table" border stripe @row-click="openDetail">
            <el-table-column label="事件编号" width="160" fixed="left">
              <template #default="{ row }">
                <button class="link-btn mono" @click.stop="openDetail(row)">{{ row.eventNo }}</button>
              </template>
            </el-table-column>
            <el-table-column label="异常类型" width="146">
              <template #default="{ row }">
                <div class="type-cell">
                  <el-tag size="small" :type="levelType(row.level)" effect="plain">{{ row.level }}</el-tag>
                  <span class="type-name">{{ row.ruleName }}</span>
                  <span class="type-rule mono">{{ row.ruleId }} · {{ row.ruleVersion }}</span>
                </div>
              </template>
            </el-table-column>
            <el-table-column label="关联领用人 / 班组" width="146">
              <template #default="{ row }">
                <div class="user-cell">
                  <b>{{ row.user }}</b>
                  <span class="muted">{{ row.userOrg }}</span>
                </div>
              </template>
            </el-table-column>
            <el-table-column label="物资" min-width="176">
              <template #default="{ row }">
                <div class="mat-cell">
                  <b>{{ row.materialName }}</b>
                  <span class="muted mono">{{ row.materialCode }} · {{ row.warehouse }}</span>
                </div>
              </template>
            </el-table-column>
            <el-table-column label="命中次数" width="84" align="center">
              <template #default="{ row }">
                <span class="hit-num">{{ row.hitCount }}</span>
              </template>
            </el-table-column>
            <el-table-column label="首次时间" width="144">
              <template #default="{ row }"><span class="mono">{{ row.firstAt }}</span></template>
            </el-table-column>
            <el-table-column label="最近时间" width="144">
              <template #default="{ row }"><span class="mono">{{ row.lastAt }}</span></template>
            </el-table-column>
            <el-table-column label="处理状态" width="104">
              <template #default="{ row }">
                <span class="node-dot" :class="dotClass(row.status)"></span>
                <span class="node-text">{{ row.status }}</span>
              </template>
            </el-table-column>
            <el-table-column label="责任人" width="108">
              <template #default="{ row }">{{ row.owner }}</template>
            </el-table-column>
            <el-table-column label="操作" width="90" fixed="right">
              <template #default="{ row }">
                <el-button link type="primary" @click.stop="openDetail(row)">详情</el-button>
              </template>
            </el-table-column>
            <template #empty>
              <div class="empty">当前筛选条件下没有异常事件</div>
            </template>
          </el-table>
        </el-tab-pane>

        <el-tab-pane label="规则与反馈" name="rules">
          <div class="rule-note">
            <el-icon><InfoFilled /></el-icon>
            <span>
              规则命中按种子领用数据实时计算；发布新版本前用「预览命中」查看历史样本与命中明细。可比样本少于 3 次的物资标「基准不足」，只观察不生成事件。
              紧急抢修领用可在事件详情登记作业依据，核查人确认后事件转入「核查中」，可据此登记结论。
            </span>
          </div>

          <div class="list-head">
            <div class="lh-left">
              <div class="toolbar-title">规则清单</div>
              <span class="muted">共 {{ ruleRows.length }} 条 · 当前命中 {{ allRows.length }} 个事件</span>
            </div>
          </div>

          <el-table :data="ruleRows" class="rule-table" border>
            <el-table-column label="规则" width="176">
              <template #default="{ row }">
                <div class="mat-cell">
                  <b>{{ row.id }} {{ row.name }}</b>
                  <span class="muted">{{ row.scope }}</span>
                </div>
              </template>
            </el-table-column>
            <el-table-column label="判定条件" min-width="260">
              <template #default="{ row }">
                <div class="rule-cond">{{ row.condition }}</div>
                <div class="muted rule-cond-sub">当前参数：{{ describe(row) }}</div>
              </template>
            </el-table-column>
            <el-table-column label="例外条件" min-width="200">
              <template #default="{ row }"><span class="rule-exc">{{ row.exception }}</span></template>
            </el-table-column>
            <el-table-column label="等级" width="70" align="center">
              <template #default="{ row }"><el-tag size="small" :type="levelType(row.level)" effect="plain">{{ row.level }}</el-tag></template>
            </el-table-column>
            <el-table-column label="版本 / 有效期" width="150">
              <template #default="{ row }">
                <div class="mono">{{ row.version }}</div>
                <div class="muted ver-date">{{ row.effectiveFrom }} 起</div>
              </template>
            </el-table-column>
            <el-table-column label="样本 / 命中" width="176">
              <template #default="{ row }">
                <div class="muted">{{ sampleText(row.id) }}</div>
                <div class="rule-hit">
                  命中 <b>{{ ruleHit(row.id) }}</b>
                  <el-tag v-if="ruleInsufficient(row.id)" size="small" type="warning" effect="plain" class="base-tag">基准不足</el-tag>
                </div>
              </template>
            </el-table-column>
            <el-table-column label="状态" width="86" align="center">
              <template #default="{ row }">
                <el-switch
                  :model-value="row.enabled !== false"
                  size="small"
                  inline-prompt
                  active-text="启"
                  inactive-text="停"
                  @change="(v) => toggleRule(row, v)"
                />
              </template>
            </el-table-column>
            <el-table-column label="操作" width="150" fixed="right">
              <template #default="{ row }">
                <el-button link type="primary" @click="openPreview(row)">预览命中</el-button>
                <el-button link type="primary" @click="openPublish(row)">调整发布</el-button>
              </template>
            </el-table-column>
          </el-table>

          <div class="rule-foot muted">
            发布记录与已关闭事件的历史规则版本保存在本机（localStorage: yh_mat_anomaly_v1）；关闭事件时锁定当时的规则版本，后续发布不改写历史。
          </div>
        </el-tab-pane>
      </el-tabs>
    </div>

    <!-- 事件详情抽屉 -->
    <el-drawer v-model="drawer" :with-header="false" size="1120px" class="an-drawer" destroy-on-close>
      <div class="dw" v-if="cur">
        <div class="dw-head">
          <div class="dwh-left">
            <span class="mono dw-no">{{ cur.event.eventNo }}</span>
            <el-tag size="small" :type="levelType(cur.event.level)" effect="plain">{{ cur.event.level }}风险</el-tag>
            <el-tag size="small" effect="plain" type="warning">{{ cur.event.ruleName }}</el-tag>
            <el-tag size="small" :type="statusTag(cur.event.status)">{{ cur.event.status }}</el-tag>
            <span class="muted">规则 {{ cur.event.ruleId }} · 当时版本 {{ cur.event.ruleVersion }}</span>
            <el-tag v-if="cur.event.detached" size="small" type="info" effect="plain">历史事件 · 当前规则不再命中</el-tag>
          </div>
          <el-button link @click="drawer = false">关闭</el-button>
        </div>

        <div class="dw-body">
          <aside class="dw-col dw-left">
            <div class="dc-title">命中规则与证据</div>
            <div class="ev-rule">
              <div class="ev-rule-name">{{ cur.rule.name }}</div>
              <div class="muted">{{ cur.rule.id }} · {{ cur.rule.version }} · 生效 {{ cur.rule.effectiveFrom }}</div>
            </div>
            <dl class="ev-list">
              <dt>实际值</dt><dd class="strong">{{ cur.evidence.actual }}</dd>
              <dt>比较值</dt><dd>{{ cur.evidence.compare }}</dd>
              <dt>比较窗口</dt>
              <dd>
                <template v-if="cur.evidence.windowStart">{{ cur.evidence.windowStart }} ~ {{ cur.evidence.windowEnd }}</template>
                <template v-else>单次事件（无比较窗口）</template>
              </dd>
              <dt>样本数量</dt>
              <dd>
                {{ cur.evidence.sampleCount }} 行
                <el-tag v-if="cur.evidence.sampleCount < 3" size="small" type="warning" effect="plain" class="mini-tag">基准不足</el-tag>
              </dd>
              <dt>任务用途</dt><dd>{{ cur.evidence.useType || '—' }} · {{ cur.evidence.useDesc || '—' }}</dd>
              <dt>应急标识</dt><dd>{{ cur.evidence.emergency ? '是' : '否' }}<span v-if="cur.evidence.planTaskNo"> · 计划任务 {{ cur.evidence.planTaskNo }}</span><span v-else class="warn-t"> · 无计划任务号</span></dd>
              <dt>关联单据</dt>
              <dd>申请 {{ cur.relatedCount.reqs }} · 审批 {{ cur.relatedCount.audits }} · 出库 {{ cur.relatedCount.outbounds }}</dd>
            </dl>
            <div class="ev-req">
              <div class="dc-sub">关联申请</div>
              <div v-for="r in cur.reqs" :key="r.reqNo" class="req-line">
                <span class="mono">{{ r.reqNo }}</span>
                <span class="muted">{{ r.applyDate }} · {{ r.status }} · {{ r.totalQty }}</span>
              </div>
            </div>
            <div class="ev-note muted">
              口径：实际领用人取领用单 realUser，缺省回落到申请人；仓库取该物资在库量最大的仓库。
            </div>
          </aside>

          <section class="dw-col dw-mid">
            <div class="dc-title">
              连续领用与关联单据
              <span class="muted">按时间排列；跨周 / 跨月已标出</span>
            </div>
            <div class="tl">
              <div v-for="(t, i) in cur.timeline" :key="i" class="tl-item" :class="'is-' + kindClass(t.kind)">
                <span class="tl-dot"></span>
                <div class="tl-body">
                  <div class="tl-top">
                    <span class="tl-kind">{{ t.kind }}</span>
                    <b class="tl-title">{{ t.title }}</b>
                    <el-tag v-for="flag in t.flags" :key="flag" size="small" type="warning" effect="plain" class="flag-tag">{{ flag }}</el-tag>
                    <span class="tl-at mono">{{ t.at }}</span>
                  </div>
                  <div class="tl-sub">{{ t.who }} · {{ t.text }}</div>
                </div>
              </div>
              <div v-if="!cur.outbounds.length" class="tl-absent">
                种子数据中没有该申请的出库单，出库环节按「无关联出库」处理
              </div>
            </div>
          </section>

          <aside class="dw-col dw-right">
            <div class="dc-title">核查处理</div>
            <div class="handle-status">
              <div class="hs-line">
                <span class="muted">处理状态</span>
                <span class="node-dot" :class="dotClass(cur.event.status)"></span>
                <b>{{ cur.event.status }}</b>
              </div>
              <div class="hs-line"><span class="muted">责任人</span><b>{{ cur.event.owner }}</b></div>
              <div class="hs-line" v-if="cur.event.handledAt"><span class="muted">处理时间</span><span class="mono">{{ cur.event.handledAt }}</span></div>
            </div>

            <div class="btn-row" v-if="can.inspect && cur.event.status !== '已关闭'">
              <el-button size="small" :disabled="cur.event.status === '核查中'" @click="doStart">开始核查</el-button>
              <el-button size="small" plain @click="openNote">补充说明</el-button>
              <el-button size="small" type="primary" @click="openClose">登记结论</el-button>
            </div>
            <div class="btn-row" v-else-if="!can.inspect">
              <span class="muted">当前账号只读：核查动作需物资管理员权限</span>
            </div>
            <div class="btn-row" v-else>
              <span class="muted">事件已关闭，结论与依据只读；如需补充请联系物资管理员</span>
            </div>

            <div class="blk">
              <div class="dc-sub">补充说明 <span class="muted">{{ cur.event.notes.length }} 条</span></div>
              <div v-if="!cur.event.notes.length" class="muted small">暂无补充说明</div>
              <div v-for="(n, i) in cur.event.notes" :key="i" class="note-item">
                <div class="ni-top"><b>{{ n.by }}</b><span class="mono muted">{{ n.at }}</span></div>
                <div class="ni-text">{{ n.text }}</div>
              </div>
            </div>

            <div class="blk" v-if="cur.event.conclusion">
              <div class="dc-sub">核查结论</div>
              <div class="concl">
                <div class="concl-top">
                  <el-tag size="small" :type="conclusionTag(cur.event.conclusion.type)" effect="plain">{{ cur.event.conclusion.type }}</el-tag>
                  <span class="muted mono">{{ cur.event.conclusion.at }}</span>
                </div>
                <div class="concl-op">{{ cur.event.conclusion.opinion }}</div>
                <div v-if="cur.event.conclusion.type === '确认异常'" class="concl-route">
                  <div><span class="muted">处置渠道</span>{{ cur.event.conclusion.channel || '—' }}</div>
                  <div><span class="muted">去向说明</span>{{ cur.event.conclusion.destination || '—' }}</div>
                </div>
                <div class="concl-foot muted">处理人 {{ cur.event.conclusion.by }} · 规则版本 {{ cur.event.ruleVersion }}（锁定关闭时版本）</div>
              </div>
            </div>

            <div class="blk" v-if="cur.event.emergency">
              <div class="dc-sub">应急作业依据 <span class="muted">{{ cur.event.attachments.length }} 份</span></div>
              <div v-for="(a, i) in cur.event.attachments" :key="i" class="att-item">
                <div class="att-top">
                  <b>{{ a.name }}</b>
                  <el-tag v-if="a.confirmed" size="small" type="success" effect="plain">已确认</el-tag>
                  <el-tag v-else size="small" type="warning" effect="plain">待确认</el-tag>
                </div>
                <div class="muted small">{{ a.desc || '—' }}</div>
                <div class="att-foot">
                  <span class="muted small">{{ a.by }} · {{ a.at }}</span>
                  <el-button v-if="!a.confirmed && can.inspect && cur.event.status !== '已关闭'" link type="primary" size="small" @click="doConfirmAtt(i)">核查人确认</el-button>
                </div>
              </div>
              <div v-if="can.inspect && cur.event.status !== '已关闭' && cur.event.ruleId === 'R04'" class="att-form">
                <el-input v-model="attForm.name" size="small" placeholder="作业依据名称（如抢修工单）" />
                <el-input v-model="attForm.desc" size="small" placeholder="说明（可选）" />
                <el-button size="small" plain @click="doAddAtt">登记依据</el-button>
              </div>
              <div class="muted small att-hint">紧急抢修领用可上传作业依据，核查人确认后事件转入「核查中」。</div>
            </div>
          </aside>
        </div>
      </div>
    </el-drawer>

    <!-- 补充说明 -->
    <el-dialog v-model="noteDlg" title="补充说明" width="520px">
      <el-input v-model="noteText" type="textarea" :rows="4" placeholder="记录联系情况、核对过程或待补材料" maxlength="300" show-word-limit />
      <template #footer>
        <el-button @click="noteDlg = false">取消</el-button>
        <el-button type="primary" @click="doNote">保存说明</el-button>
      </template>
    </el-dialog>

    <!-- 登记结论 -->
    <el-dialog v-model="closeDlg" title="登记核查结论" width="620px">
      <el-form label-width="92px" class="close-form">
        <el-form-item label="结论类型" required>
          <el-radio-group v-model="closeForm.type">
            <el-radio-button v-for="t in CONCLUSION_TYPES" :key="t" :value="t">{{ t }}</el-radio-button>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="处理意见" required>
          <el-input v-model="closeForm.opinion" type="textarea" :rows="3" placeholder="写明核对依据、判断与后续要求" maxlength="300" show-word-limit />
        </el-form-item>
        <el-form-item label="责任人">
          <el-input v-model="closeForm.owner" style="width: 200px" />
        </el-form-item>
        <template v-if="closeForm.type === '确认异常'">
          <el-form-item label="处置渠道" required>
            <el-select v-model="closeForm.channel" placeholder="选择既定业务渠道" style="width: 220px">
              <el-option v-for="c in CHANNELS" :key="c" :label="c" :value="c" />
            </el-select>
          </el-form-item>
          <el-form-item label="去向说明" required>
            <el-input v-model="closeForm.destination" type="textarea" :rows="2" placeholder="记录转办对象、单号或后续处理要求" maxlength="200" show-word-limit />
          </el-form-item>
        </template>
        <el-form-item>
          <div class="muted small">登记后事件关闭，保留当前规则版本（{{ cur ? cur.event.ruleVersion : '—' }}）与处理时间。</div>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="closeDlg = false">取消</el-button>
        <el-button type="primary" @click="doClose">确认登记</el-button>
      </template>
    </el-dialog>

    <!-- 规则预览 -->
    <el-dialog v-model="previewDlg" title="预览命中 · 历史样本" width="900px">
      <div v-if="preview">
        <div class="pv-head">
          <div>
            <b>{{ preview.rule.id }} {{ preview.rule.name }}</b>
            <span class="muted"> · {{ preview.rule.version }} · 生效 {{ preview.rule.effectiveFrom }}</span>
          </div>
          <div class="muted">{{ describe(preview.rule) }}</div>
        </div>
        <div class="pv-stats">
          <span>历史样本 <b>{{ preview.samples }}</b> 行</span>
          <span>命中 <b>{{ preview.hitCount }}</b> 个事件</span>
          <span v-if="preview.rule.id === 'R01'">基准不足 <b class="warn-t">{{ preview.insufficient }}</b> 种物资</span>
        </div>
        <el-alert
          v-if="preview.rule.id === 'R01' && preview.insufficient"
          type="warning"
          :closable="false"
          show-icon
          class="pv-alert"
          :title="'有 ' + preview.insufficient + ' 种物资可比样本少于 3 次，标「基准不足」后不生成事件，只保留观察'"
        />
        <el-table :data="preview.hits" border size="small" max-height="360">
          <el-table-column label="物资" min-width="130">
            <template #default="{ row }">
              <div class="mat-cell"><b>{{ row.materialName }}</b><span class="muted mono">{{ row.materialCode }}</span></div>
            </template>
          </el-table-column>
          <el-table-column label="领用人 / 单位" width="130">
            <template #default="{ row }">{{ row.user }}<span class="muted"> · {{ row.userOrg }}</span></template>
          </el-table-column>
          <el-table-column label="申请号" width="170">
            <template #default="{ row }"><span class="mono">{{ row.reqNos.join(' / ') }}</span></template>
          </el-table-column>
          <el-table-column label="实际值" min-width="160">
            <template #default="{ row }">{{ row.actual }}</template>
          </el-table-column>
          <el-table-column label="比较值" min-width="150">
            <template #default="{ row }">{{ row.compare }}</template>
          </el-table-column>
          <el-table-column label="最近时间" width="112">
            <template #default="{ row }"><span class="mono">{{ row.lastAt }}</span></template>
          </el-table-column>
        </el-table>
        <div class="muted small pv-note">发布前先核对命中明细；样本不足的规则不产生事件，只作为观察项。</div>
      </div>
      <template #footer>
        <el-button @click="previewDlg = false">关闭</el-button>
        <el-button type="primary" plain @click="openPublish(preview.rule)">调整条件并发布</el-button>
      </template>
    </el-dialog>

    <!-- 规则调整与发布 -->
    <el-dialog v-model="pubDlg" title="调整条件并发布" width="600px">
      <div v-if="pub.id" class="pub-form">
        <div class="pub-rule">
          <b>{{ pub.id }} {{ ruleName(pub.id) }}</b>
          <span class="muted">当前版本 {{ pub.baseVersion }}</span>
        </div>
        <el-form label-width="104px">
          <template v-if="pub.id === 'R01'">
            <el-form-item label="最小申请量"><el-input-number v-model="pub.params.minQty" :min="1" :step="1" /></el-form-item>
            <el-form-item label="中位数倍数"><el-input-number v-model="pub.params.factor" :min="1" :step="0.5" /></el-form-item>
            <el-form-item label="比较窗口(天)"><el-input-number v-model="pub.params.windowDays" :min="7" :step="7" /></el-form-item>
          </template>
          <template v-else-if="pub.id === 'R02'">
            <el-form-item label="最小申请量"><el-input-number v-model="pub.params.minQty" :min="1" :step="1" /></el-form-item>
            <el-form-item label="占比阈值(%)"><el-input-number v-model="pub.params.sharePct" :min="1" :max="100" :step="5" /></el-form-item>
            <el-form-item label="比较窗口(天)"><el-input-number v-model="pub.params.windowDays" :min="7" :step="7" /></el-form-item>
          </template>
          <template v-else-if="pub.id === 'R03'">
            <el-form-item label="窗口(天)"><el-input-number v-model="pub.params.days" :min="1" :step="1" /></el-form-item>
            <el-form-item label="重复次数"><el-input-number v-model="pub.params.times" :min="2" :step="1" /></el-form-item>
          </template>
          <el-form-item label="生效日期">
            <el-date-picker v-model="pub.effectiveFrom" type="date" value-format="YYYY-MM-DD" style="width: 200px" />
          </el-form-item>
          <el-form-item label="例外条件">
            <el-input v-model="pub.exception" type="textarea" :rows="3" maxlength="200" show-word-limit />
          </el-form-item>
          <el-form-item>
            <div class="pub-preview">
              <span>按草稿条件：</span>
              <span v-if="pubPreview">命中 <b>{{ pubPreview.hitCount }}</b> 个事件 · 样本 {{ pubPreview.samples }} 行</span>
              <span v-else class="muted">点击「按草稿重算」查看命中</span>
              <el-button size="small" link type="primary" @click="recalcPub">按草稿重算</el-button>
            </div>
          </el-form-item>
        </el-form>
        <div class="muted small">发布后生成新版本，已关闭事件仍引用关闭时的版本，不随本次发布改写。</div>
      </div>
      <template #footer>
        <el-button @click="pubDlg = false">取消</el-button>
        <el-button type="primary" @click="doPublish">发布新版本</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'
import * as A from '../mock/mat-anomaly'

const loading = ref(false)
const dataError = ref('')
const tab = ref('events')
const scope = ref('all')

const allRows = ref([])
const rules = ref([])
const stats = ref({})
const can = A.permissions()
const LEVELS = A.LEVELS
const STATUS = A.STATUS
const CONCLUSION_TYPES = A.CONCLUSION_TYPES
const CHANNELS = A.CHANNELS
const levelType = A.levelType

const emptyFilter = () => ({
  range: [],
  warehouse: '',
  org: '',
  materialCode: '',
  ruleId: '',
  level: '',
  status: '',
  kw: ''
})
const f = reactive(emptyFilter())
const applied = reactive(emptyFilter())

const whOpts = ref([])
const orgOpts = ref([])
const matOpts = ref([])

const ruleRows = computed(() => rules.value)
const scopedRows = computed(() => allRows.value.filter((e) => A.inScope(e, scope.value)))
const kpi = computed(() => ({
  pending: scopedRows.value.filter((e) => e.status === '待核查').length,
  doing: scopedRows.value.filter((e) => e.status === '核查中').length,
  closed: scopedRows.value.filter((e) => e.status === '已关闭').length
}))

const filtered = computed(() => scopedRows.value.filter((e) => {
  const p = applied
  if (p.warehouse && e.warehouse !== p.warehouse) return false
  if (p.org && e.userOrg !== p.org) return false
  if (p.materialCode && e.materialCode !== p.materialCode) return false
  if (p.ruleId && e.ruleId !== p.ruleId) return false
  if (p.level && e.level !== p.level) return false
  if (p.status && e.status !== p.status) return false
  if (p.range && p.range.length === 2) {
    if (p.range[0] && e.lastAt < p.range[0]) return false
    if (p.range[1] && e.firstAt > p.range[1]) return false
  }
  if (p.kw) {
    const hay = [e.eventNo, e.materialName, e.materialCode, e.user, e.userOrg, (e.reqNos || []).join(' ')].join(' ')
    if (hay.indexOf(p.kw) < 0) return false
  }
  return true
}))

function rebuildOptions() {
  const whs = []
  const orgs = []
  const mats = {}
  allRows.value.forEach((e) => {
    if (e.warehouse && whs.indexOf(e.warehouse) < 0) whs.push(e.warehouse)
    if (e.userOrg && orgs.indexOf(e.userOrg) < 0) orgs.push(e.userOrg)
    if (e.materialCode) mats[e.materialCode] = e.materialName
  })
  whOpts.value = whs
  orgOpts.value = orgs
  matOpts.value = Object.keys(mats).map((code) => ({ code, name: mats[code] }))
}

function refresh() {
  allRows.value = A.eventRows()
  rules.value = A.ruleRows()
  stats.value = A.ruleStats()
  rebuildOptions()
  if (cur.value) cur.value = A.detailOf(cur.value.event.key)
}

async function boot() {
  loading.value = true
  dataError.value = ''
  try {
    await A.ensureLoaded()
    refresh()
  } catch (e) {
    dataError.value = '数据加载失败：' + (e && e.message ? e.message : String(e))
  } finally {
    loading.value = false
  }
}

function reload() { boot() }
function onTab() { if (tab.value === 'rules') rules.value = A.ruleRows() }
function switchTab(t) { tab.value = t; onTab() }
function onScope() { /* computed */ }
function quickStatus(s) {
  f.status = s
  applied.status = s
  tab.value = 'events'
}
function applyFilters() {
  Object.assign(applied, {
    range: f.range ? f.range.slice() : [],
    warehouse: f.warehouse,
    org: f.org,
    materialCode: f.materialCode,
    ruleId: f.ruleId,
    level: f.level,
    status: f.status,
    kw: f.kw
  })
}
function resetFilters() {
  Object.assign(f, emptyFilter())
  Object.assign(applied, emptyFilter())
}

/* ---------------------------------------------------------- 详情与处理 */
const drawer = ref(false)
const cur = ref(null)

function openDetail(row) {
  const d = A.detailOf(row.key)
  if (!d) { ElMessage.warning('事件不存在或已被清理'); return }
  cur.value = d
  drawer.value = true
}

function afterAction(res) {
  if (!res || !res.ok) { ElMessage.warning((res && res.msg) || '操作未完成'); return false }
  refresh()
  if (cur.value) cur.value = A.detailOf(cur.value.event.key)
  return true
}

function doStart() {
  const res = A.startInspect(cur.value.event.key)
  if (afterAction(res)) ElMessage.success('已开始核查')
}

const noteDlg = ref(false)
const noteText = ref('')
function openNote() { noteText.value = ''; noteDlg.value = true }
function doNote() {
  const res = A.addNote(cur.value.event.key, noteText.value)
  if (!afterAction(res)) return
  noteDlg.value = false
  ElMessage.success('补充说明已保存')
}

const closeDlg = ref(false)
const closeForm = reactive({ type: '合理领用', opinion: '', owner: '', channel: '补办审批', destination: '' })
function openClose() {
  closeForm.type = '合理领用'
  closeForm.opinion = ''
  closeForm.owner = cur.value.event.owner || ''
  closeForm.channel = '补办审批'
  closeForm.destination = ''
  closeDlg.value = true
}
function doClose() {
  const res = A.closeEvent(cur.value.event.key, closeForm)
  if (!afterAction(res)) return
  closeDlg.value = false
  ElMessage.success('核查结论已登记')
}

const attForm = reactive({ name: '', desc: '' })
function doAddAtt() {
  const res = A.addAttachment(cur.value.event.key, { name: attForm.name, desc: attForm.desc })
  if (!afterAction(res)) return
  attForm.name = ''
  attForm.desc = ''
  ElMessage.success('作业依据已登记，待核查人确认')
}
function doConfirmAtt(i) {
  const res = A.confirmAttachment(cur.value.event.key, i)
  if (afterAction(res)) ElMessage.success('作业依据已确认')
}

/* ---------------------------------------------------------- 规则 */
function toggleRule(row, v) {
  const res = A.setRuleEnabled(row.id, v)
  if (!res.ok) { ElMessage.warning(res.msg || '操作未完成'); return }
  rules.value = A.ruleRows()
  ElMessage.success(row.id + ' 已' + (v ? '启用' : '停用'))
}
function describe(row) { return A.describeParams(row.id, row.params) }
function sampleText(id) { return A.ruleSampleText(id, stats.value) }
function ruleHit(id) { return allRows.value.filter((e) => e.ruleId === id && !e.detached).length }
function ruleInsufficient(id) {
  const s = stats.value[id]
  return !!(s && s.insufficient)
}
function ruleName(id) {
  const r = rules.value.find((x) => x.id === id)
  return r ? r.name : id
}

const previewDlg = ref(false)
const preview = ref(null)
function openPreview(row) {
  preview.value = A.previewRule(row.id)
  previewDlg.value = true
}

const pubDlg = ref(false)
const pub = reactive({
  id: '',
  baseVersion: '',
  params: {},
  effectiveFrom: '',
  exception: ''
})
const pubPreview = ref(null)
function openPublish(row) {
  if (!row) return
  previewDlg.value = false
  pub.id = row.id
  pub.baseVersion = row.version
  pub.params = { ...row.params }
  pub.effectiveFrom = row.effectiveFrom || A.today()
  pub.exception = row.exception || ''
  pubPreview.value = A.previewRule(row.id, { ...pub.params })
  pubDlg.value = true
}
function recalcPub() {
  pubPreview.value = A.previewRule(pub.id, { ...pub.params })
}
function doPublish() {
  const res = A.publishRule(pub.id, {
    params: { ...pub.params },
    effectiveFrom: pub.effectiveFrom,
    exception: pub.exception
  })
  if (!res.ok) { ElMessage.warning(res.msg || '发布未完成'); return }
  pubDlg.value = false
  refresh()
  ElMessage.success('已发布 ' + res.version + '，已关闭事件仍保留原版本')
}

/* ---------------------------------------------------------- 展示辅助 */
function dotClass(status) {
  if (status === '待核查') return 'is-warn'
  if (status === '核查中') return 'is-primary'
  return 'is-ok'
}
function statusTag(status) {
  if (status === '待核查') return 'warning'
  if (status === '核查中') return 'primary'
  return 'info'
}
function conclusionTag(type) {
  if (type === '确认异常') return 'danger'
  if (type === '数据错误') return 'warning'
  if (type === '待补证据') return 'info'
  return 'success'
}
function kindClass(kind) {
  if (kind === '申请') return 'req'
  if (kind === '审批') return 'audit'
  if (kind === '出库') return 'out'
  return 'emg'
}

onMounted(boot)
</script>

<style scoped>
.page-wrap { padding: 16px 20px 24px; }
.crumb { margin-bottom: 10px; }
.page-head { display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: 12px; }
.ph-main h3 { margin: 0 0 4px; font-size: 20px; font-weight: 700; color: #1f2d3d; }
.ph-main .sub { font-size: 12px; color: #7a8699; line-height: 1.6; max-width: 1080px; }
.data-warn { color: #c45656; }
.head-actions { display: flex; gap: 8px; flex: none; }

.stat-strip { display: grid; grid-template-columns: repeat(3, 176px) 1fr; gap: 12px; margin-bottom: 12px; }
.stat-card { background: #fff; border: 1px solid #e6eaf0; border-radius: 6px; padding: 10px 14px; cursor: pointer; transition: border-color .15s; }
.stat-card:hover { border-color: #b9c6da; }
.stat-card.is-warn { border-left: 3px solid #e6a23c; }
.stat-card.is-primary { border-left: 3px solid #1845a0; }
.stat-card.is-info { border-left: 3px solid #9aa7bd; }
.sc-num { font-size: 24px; font-weight: 700; color: #1f2d3d; line-height: 1.2; }
.sc-label { font-size: 13px; color: #3d4d63; margin-top: 2px; }
.sc-hint { font-size: 11px; color: #93a0b4; margin-top: 2px; }
.stat-meta { display: flex; flex-direction: column; justify-content: center; font-size: 12px; color: #5b6b83; padding-left: 6px; }

.list-panel { padding: 8px 14px 14px; }
.an-tabs :deep(.el-tabs__header) { margin-bottom: 10px; }
.scope-bar { display: flex; align-items: center; gap: 12px; margin-bottom: 6px; }
.f-form { padding-top: 2px; }
.f-form :deep(.el-form-item) { margin-bottom: 8px; margin-right: 14px; }
.list-head { display: flex; align-items: center; justify-content: space-between; margin: 4px 0 8px; }
.lh-left { display: flex; align-items: baseline; gap: 10px; }
.lh-right { font-size: 12px; }
.toolbar-title { font-size: 14px; font-weight: 600; color: #1f2d3d; }
.muted { color: #8a97ab; font-size: 12px; }
.warn-t { color: #d48806; }
.pri-t { color: #1845a0; }

.an-table :deep(.el-table__row) { cursor: pointer; }
.type-cell { display: flex; flex-direction: column; gap: 2px; align-items: flex-start; }
.type-name { font-size: 12px; color: #2f3d52; }
.type-rule { font-size: 11px; color: #93a0b4; }
.user-cell { display: flex; flex-direction: column; line-height: 1.5; }
.user-cell b { font-size: 12px; color: #2f3d52; }
.mat-cell { display: flex; flex-direction: column; line-height: 1.5; }
.mat-cell b { font-size: 12px; color: #2f3d52; }
.mono { font-family: Consolas, 'Courier New', monospace; font-size: 12px; }
.hit-num { font-weight: 700; color: #1f2d3d; }
.link-btn { background: none; border: none; padding: 0; color: #1845a0; cursor: pointer; font-size: 12px; }
.link-btn:hover { text-decoration: underline; }
.node-dot { display: inline-block; width: 6px; height: 6px; border-radius: 50%; margin-right: 5px; vertical-align: middle; }
.node-dot.is-warn { background: #e6a23c; }
.node-dot.is-primary { background: #1845a0; }
.node-dot.is-ok { background: #67c23a; }
.node-text { font-size: 12px; color: #3d4d63; }
.empty { padding: 28px 0; color: #93a0b4; font-size: 12px; }

.rule-note { display: flex; gap: 8px; align-items: flex-start; background: #f4f8ff; border: 1px solid #dbe6f7; border-radius: 4px; padding: 8px 12px; font-size: 12px; color: #4a5a72; line-height: 1.7; margin-bottom: 10px; }
.rule-note .el-icon { color: #1845a0; margin-top: 3px; flex: none; }
.rule-table :deep(td) { vertical-align: top; }
.rule-cond { font-size: 12px; color: #2f3d52; line-height: 1.6; }
.rule-cond-sub { margin-top: 2px; }
.rule-exc { font-size: 12px; color: #5b6b83; line-height: 1.6; }
.ver-date { font-size: 11px; }
.rule-hit { font-size: 12px; color: #5b6b83; margin-top: 2px; }
.base-tag { margin-left: 4px; }
.rule-foot { margin-top: 8px; font-size: 11px; }

:deep(.an-drawer .el-drawer__body) { padding: 0; }
.dw { display: flex; flex-direction: column; height: 100%; }
.dw-head { display: flex; align-items: center; justify-content: space-between; padding: 12px 18px; border-bottom: 1px solid #e6eaf0; flex: none; }
.dwh-left { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.dw-no { font-size: 15px; font-weight: 700; color: #1f2d3d; }
.dw-body { flex: 1; display: grid; grid-template-columns: 300px minmax(0, 1fr) 330px; min-height: 0; }
.dw-col { padding: 12px 14px; overflow: auto; }
.dw-left { background: #fafbfd; border-right: 1px solid #eef1f6; }
.dw-right { background: #fafbfd; border-left: 1px solid #eef1f6; }
.dc-title { font-size: 13px; font-weight: 600; color: #1f2d3d; margin-bottom: 8px; display: flex; justify-content: space-between; align-items: baseline; }
.dc-title .muted { font-weight: 400; }
.dc-sub { font-size: 12px; font-weight: 600; color: #3d4d63; margin: 10px 0 6px; }
.ev-rule { background: #fff; border: 1px solid #e6eaf0; border-radius: 4px; padding: 8px 10px; margin-bottom: 8px; }
.ev-rule-name { font-size: 13px; font-weight: 600; color: #1f2d3d; }
.ev-list { margin: 0; font-size: 12px; }
.ev-list dt { color: #8a97ab; font-size: 11px; margin-top: 7px; }
.ev-list dd { margin: 2px 0 0; color: #3d4d63; line-height: 1.6; }
.ev-list dd.strong { font-weight: 600; color: #1f2d3d; }
.mini-tag { margin-left: 4px; transform: scale(.9); }
.ev-req { margin-top: 8px; }
.req-line { display: flex; justify-content: space-between; gap: 8px; font-size: 12px; padding: 3px 0; border-bottom: 1px dashed #eef1f6; }
.ev-note { margin-top: 10px; font-size: 11px; line-height: 1.6; }

.tl { position: relative; padding-left: 16px; }
.tl:before { content: ''; position: absolute; left: 4px; top: 6px; bottom: 6px; width: 1px; background: #e3e9f2; }
.tl-item { position: relative; padding: 0 0 14px; }
.tl-dot { position: absolute; left: -16px; top: 5px; width: 8px; height: 8px; border-radius: 50%; background: #9aa7bd; border: 1px solid #fff; }
.tl-item.is-req .tl-dot { background: #1845a0; }
.tl-item.is-audit .tl-dot { background: #67c23a; }
.tl-item.is-out .tl-dot { background: #e6a23c; }
.tl-item.is-emg .tl-dot { background: #c45656; }
.tl-top { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
.tl-kind { font-size: 11px; color: #fff; background: #b3bfd2; border-radius: 3px; padding: 0 5px; line-height: 16px; }
.tl-item.is-req .tl-kind { background: #1845a0; }
.tl-item.is-audit .tl-kind { background: #67c23a; }
.tl-item.is-out .tl-kind { background: #e6a23c; }
.tl-item.is-emg .tl-kind { background: #c45656; }
.tl-title { font-size: 12px; color: #1f2d3d; }
.flag-tag { transform: scale(.85); }
.tl-at { margin-left: auto; font-size: 11px; color: #93a0b4; }
.tl-sub { font-size: 12px; color: #5b6b83; line-height: 1.6; margin-top: 3px; }
.tl-absent { font-size: 12px; color: #b0b9c8; background: #f7f9fc; border: 1px dashed #e3e9f2; border-radius: 4px; padding: 8px 10px; }

.handle-status { background: #fff; border: 1px solid #e6eaf0; border-radius: 4px; padding: 8px 10px; margin-bottom: 8px; }
.hs-line { display: flex; align-items: center; gap: 6px; font-size: 12px; line-height: 1.9; }
.hs-line .muted { min-width: 56px; }
.btn-row { display: flex; gap: 6px; flex-wrap: wrap; margin-bottom: 8px; }
.blk { border-top: 1px dashed #e3e9f2; padding-top: 4px; }
.note-item { background: #fff; border: 1px solid #eef1f6; border-radius: 4px; padding: 6px 8px; margin-bottom: 6px; }
.ni-top { display: flex; justify-content: space-between; font-size: 12px; }
.ni-text { font-size: 12px; color: #4a5a72; line-height: 1.6; margin-top: 2px; }
.small { font-size: 11px; }
.concl { background: #fff; border: 1px solid #e6eaf0; border-radius: 4px; padding: 8px 10px; }
.concl-top { display: flex; justify-content: space-between; align-items: center; }
.concl-op { font-size: 12px; color: #3d4d63; line-height: 1.7; margin-top: 4px; }
.concl-route { font-size: 12px; color: #3d4d63; line-height: 1.7; margin-top: 4px; padding-top: 4px; border-top: 1px dashed #eef1f6; }
.concl-route .muted { margin-right: 6px; }
.concl-foot { font-size: 11px; margin-top: 6px; }
.att-item { background: #fff; border: 1px solid #eef1f6; border-radius: 4px; padding: 6px 8px; margin-bottom: 6px; }
.att-top { display: flex; justify-content: space-between; align-items: center; font-size: 12px; }
.att-foot { display: flex; justify-content: space-between; align-items: center; margin-top: 2px; }
.att-form { display: flex; flex-direction: column; gap: 6px; margin-top: 6px; }
.att-hint { margin-top: 6px; line-height: 1.6; }

.close-form :deep(.el-radio-button__inner) { padding: 7px 12px; }
.pub-form { font-size: 12px; }
.pub-rule { display: flex; justify-content: space-between; align-items: baseline; background: #f4f8ff; border: 1px solid #dbe6f7; border-radius: 4px; padding: 7px 10px; margin-bottom: 10px; }
.pub-preview { display: flex; align-items: center; gap: 6px; font-size: 12px; }
.pv-head { display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 6px; font-size: 13px; }
.pv-stats { display: flex; gap: 18px; font-size: 12px; color: #5b6b83; margin-bottom: 8px; }
.pv-alert { margin-bottom: 8px; }
.pv-note { margin-top: 8px; }
</style>
