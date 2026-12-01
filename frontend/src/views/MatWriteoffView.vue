<template>
  <div class="page-wrap wo-page">
    <div class="page-head">
      <div class="crumbs">
        <span>航道养护尺度动态管理</span><span class="sep">/</span>
        <span>养护物资器材管理</span><span class="sep">/</span><span class="cur">消耗核销</span>
      </div>
      <div class="head-row">
        <div>
          <h1>消耗核查</h1>
          <p class="sub">按领用来源行登记核销，核对原始凭证与退回流水；在库直接报废同步扣减仓库与批次结余</p>
        </div>
        <div class="head-actions">
          <el-button plain @click="openCalib">查看口径</el-button>
          <el-button plain :loading="loading" @click="reload">刷新</el-button>
        </div>
      </div>
    </div>

    <div class="filter-panel">
      <div class="f-grid">
        <label class="f-item"><span>物资</span>
          <el-select v-model="f.material" size="default" filterable clearable placeholder="全部物资" style="width: 196px" @change="applyFilters">
            <el-option v-for="m in matOpts" :key="m.code" :label="m.name + '（' + m.code + '）'" :value="m.code" />
          </el-select>
        </label>
        <label class="f-item"><span>部门</span>
          <el-select v-model="f.org" size="default" clearable placeholder="全部部门" style="width: 162px" @change="applyFilters">
            <el-option v-for="o in orgOpts" :key="o" :label="o" :value="o" />
          </el-select>
        </label>
        <label class="f-item"><span>船舶 / 航段</span>
          <el-select v-model="f.location" size="default" clearable placeholder="全部" style="width: 176px" @change="applyFilters">
            <el-option v-for="o in locOpts" :key="o" :label="o" :value="o" />
          </el-select>
        </label>
        <label class="f-item"><span>作业单</span>
          <el-select v-model="f.task" size="default" clearable filterable placeholder="全部作业单" style="width: 150px" @change="applyFilters">
            <el-option v-for="o in taskOpts" :key="o" :label="o" :value="o" />
          </el-select>
        </label>
        <label class="f-item"><span>发生期间</span>
          <el-date-picker v-model="f.range" type="daterange" value-format="YYYY-MM-DD" start-placeholder="开始" end-placeholder="结束" size="default" style="width: 240px" @change="applyFilters" />
        </label>
        <label class="f-item"><span>原因</span>
          <el-select v-model="f.cause" size="default" clearable placeholder="全部原因" style="width: 126px" @change="applyFilters">
            <el-option v-for="o in causes" :key="o" :label="o" :value="o" />
          </el-select>
        </label>
        <label class="f-item"><span>审批状态</span>
          <el-select v-model="f.status" size="default" clearable placeholder="全部状态" style="width: 126px" @change="applyFilters">
            <el-option v-for="o in statusOpts" :key="o" :label="o" :value="o" />
          </el-select>
        </label>
        <div class="f-actions">
          <el-button plain @click="resetFilters">重置</el-button>
          <el-button type="primary" @click="applyFilters">查询</el-button>
        </div>
      </div>
      <div class="scope-line">
        <span class="scope-tag">WZHX</span>
        <span class="muted">已领 {{ stats.issued }} · 已核销 {{ stats.done }} · 待核销来源行 {{ stats.pending }} 行</span>
        <span class="dot">·</span>
        <span class="scope-warn">待审核 {{ stats.audit }} 张</span>
        <span class="dot">·</span>
        <span class="muted">成本待核 {{ stats.costPending }} 张</span>
        <span class="scope-cond">{{ condLabel }}</span>
      </div>
    </div>

    <div class="list-panel">
      <el-tabs v-model="tab" class="wo-tabs" @tab-change="onTab">
        <el-tab-pane name="pending">
          <template #label>待核销领用记录 <span class="tab-count">{{ counts.pending }}</span></template>
          <div class="tab-hint">{{ hints.pending }}</div>
          <el-table :data="pendingRows" border size="small" class="wo-table" @row-click="openIssue">
            <el-table-column label="原单号" width="166">
              <template #default="{ row }"><span class="mono link" @click.stop="openIssue(row)">{{ row.reqNo }}</span></template>
            </el-table-column>
            <el-table-column label="领用人 / 部门" width="150">
              <template #default="{ row }">
                <div class="cell-main">{{ row.requisitioner || '—' }}</div>
                <div class="cell-sub">{{ row.reqOrg || '—' }}</div>
              </template>
            </el-table-column>
            <el-table-column label="物资" min-width="180">
              <template #default="{ row }">
                <div class="cell-main">{{ row.materialName }}</div>
                <div class="cell-sub">{{ row.materialCode }} · {{ row.specModel }}</div>
              </template>
            </el-table-column>
            <el-table-column label="批次" width="160">
              <template #default="{ row }"><span class="mono muted">{{ row.batchNo || '未登记批次' }}</span></template>
            </el-table-column>
            <el-table-column label="已领数" width="88" align="right">
              <template #default="{ row }">{{ fmt(row.issued) }} {{ row.unit }}</template>
            </el-table-column>
            <el-table-column label="已退回" width="80" align="right">
              <template #default="{ row }">{{ fmt(row.returned) }}</template>
            </el-table-column>
            <el-table-column label="已核销" width="86" align="right">
              <template #default="{ row }">{{ fmt(row.written) }}</template>
            </el-table-column>
            <el-table-column label="剩余可核销" width="104" align="right">
              <template #default="{ row }"><b class="qty-left">{{ fmt(row.left) }}</b></template>
            </el-table-column>
            <el-table-column label="审批" width="90">
              <template #default="{ row }"><span class="status-dot" :class="row.reqStatus === '已完成' ? 'is-ok' : 'is-mid'"></span>{{ row.reqStatus || '—' }}</template>
            </el-table-column>
            <el-table-column label="操作" width="92" fixed="right">
              <template #default="{ row }"><el-button link type="primary" @click.stop="openIssue(row)">登记核销</el-button></template>
            </el-table-column>
          </el-table>
          <div class="table-foot">共 {{ pendingRows.length }} 个来源行 · 点行或「登记核销」带出物资、单位、批次与余额，避免重复手工录入</div>
        </el-tab-pane>

        <el-tab-pane name="stock">
          <template #label>在库损失 <span class="tab-count">{{ counts.stock }}</span></template>
          <div class="tab-hint">{{ hints.stock }}</div>
          <el-table :data="stockRows" border size="small" class="wo-table" @row-click="openStock">
            <el-table-column label="物资" min-width="200">
              <template #default="{ row }">
                <div class="cell-main">{{ row.materialName }}</div>
                <div class="cell-sub">{{ row.materialCode }} · {{ row.specModel }}</div>
              </template>
            </el-table-column>
            <el-table-column label="批次" width="176">
              <template #default="{ row }"><span class="mono">{{ row.batchNo }}</span></template>
            </el-table-column>
            <el-table-column label="仓库 / 库位" width="130">
              <template #default="{ row }">{{ row.warehouse }}<span class="cell-sub">{{ row.location }}</span></template>
            </el-table-column>
            <el-table-column label="在库数量" width="94" align="right">
              <template #default="{ row }">{{ fmt(row.qtyOnHand) }} {{ row.unit }}</template>
            </el-table-column>
            <el-table-column label="已核销损失" width="96" align="right">
              <template #default="{ row }">{{ fmt(row.lost) }}</template>
            </el-table-column>
            <el-table-column label="可报废" width="88" align="right">
              <template #default="{ row }"><b class="qty-left">{{ fmt(row.left) }}</b></template>
            </el-table-column>
            <el-table-column label="有效期" width="104">
              <template #default="{ row }">{{ row.expiryDate || '长期' }}</template>
            </el-table-column>
            <el-table-column label="操作" width="100" fixed="right">
              <template #default="{ row }"><el-button link type="primary" @click.stop="openStock(row)">登记报废</el-button></template>
            </el-table-column>
          </el-table>
          <div class="table-foot">共 {{ stockRows.length }} 个批次 · 在库报废确认后走台账扣减，仓库与批次结余同步减量</div>
        </el-tab-pane>

        <el-tab-pane name="records">
          <template #label>核销记录 <span class="tab-count">{{ counts.confirmed + counts.audit + counts.draft + counts.rejected + counts.voided }}</span></template>
          <div class="tab-hint">{{ hints.records }}</div>
          <el-table :data="recordRows" border size="small" class="wo-table">
            <el-table-column label="核销单号" width="164">
              <template #default="{ row }"><span class="mono link" @click="openDetail(row)">{{ row.voucherNo }}</span></template>
            </el-table-column>
            <el-table-column label="来源" width="104">
              <template #default="{ row }">{{ row.sourceType }}<div class="cell-sub mono">{{ row.reqNo || row.batchNo || '—' }}</div></template>
            </el-table-column>
            <el-table-column label="物资" min-width="160">
              <template #default="{ row }"><div class="cell-main">{{ row.materialName }}</div><div class="cell-sub">{{ row.materialCode }}</div></template>
            </el-table-column>
            <el-table-column label="数量" width="92" align="right">
              <template #default="{ row }">{{ fmt(row.qty) }} {{ unitOf(row.materialCode) }}</template>
            </el-table-column>
            <el-table-column label="原因" width="86">
              <template #default="{ row }"><el-tag size="small" effect="plain" :type="causeType(row.cause)">{{ row.cause }}</el-tag></template>
            </el-table-column>
            <el-table-column label="责任单位 / 保管人" width="150">
              <template #default="{ row }"><div class="cell-main">{{ row.org || '—' }}</div><div class="cell-sub">{{ row.keeper || '—' }}</div></template>
            </el-table-column>
            <el-table-column label="发生日期" width="106">
              <template #default="{ row }">{{ row.occurDate || '—' }}</template>
            </el-table-column>
            <el-table-column label="状态" width="94">
              <template #default="{ row }"><span class="status-dot" :class="statusDot(row.status)"></span>{{ row.status }}</template>
            </el-table-column>
            <el-table-column label="成本" width="94">
              <template #default="{ row }"><span :class="row.costStatus === '已核成本' ? 'cost-ok' : 'cost-pending'">{{ row.costStatus }}</span></template>
            </el-table-column>
            <el-table-column label="操作" width="128" fixed="right">
              <template #default="{ row }">
                <el-button link type="primary" @click="openDetail(row)">详情</el-button>
                <el-button v-if="row.status === '待审核' && perms.audit && !row.seed" link type="primary" @click="openAudit(row)">审核</el-button>
                <span v-else-if="row.status === '待审核' && row.seed" class="muted seed-note">历史单</span>
                <el-button v-else-if="!row.seed && (row.status === '草稿' || row.status === '已退回')" link type="primary" @click="openEdit(row)">修改</el-button>
              </template>
            </el-table-column>
          </el-table>
          <div class="table-foot">共 {{ recordRows.length }} 张 · 种子单只读；本机新增与本地草稿可在「核销记录」里继续处理</div>
        </el-tab-pane>
      </el-tabs>
    </div>

    <el-dialog v-model="dlg" :title="form.voucherNo ? '修改核销单 ' + form.voucherNo : '登记核销'" width="1180px" top="5vh" destroy-on-close class="wo-dlg">
      <div class="v-from">
        <div class="from-line"><span class="from-tag">{{ form.sourceType }}</span>
          <span class="mono">{{ form.sourceType === '领用核销' ? form.reqNo : form.batchNo }}</span>
          <span class="muted">{{ form.sourceType === '领用核销' ? (curRow.reqOrg || '') + ' · ' + (curRow.requisitioner || '') : form.warehouse }}</span>
        </div>
        <div class="from-sub">核销来源随原单带出，物资、单位、批次与可核销量不用重复录入</div>
      </div>
      <div class="dlg-cols">
        <div class="dlg-main">
          <el-form label-width="86px" label-position="left" size="default">
            <div class="form-grid">
              <el-form-item label="保管人"><el-input v-model="form.keeper" placeholder="实物保管人" /></el-form-item>
              <el-form-item label="发生日期"><el-date-picker v-model="form.occurDate" type="date" value-format="YYYY-MM-DD" style="width: 100%" /></el-form-item>
              <el-form-item label="任务"><el-input v-model="form.taskNo" placeholder="作业任务号" /></el-form-item>
              <el-form-item label="责任单位"><el-input v-model="form.org" placeholder="责任单位" /></el-form-item>
            </div>
            <el-form-item label="物资">
              <div class="pick-mat">
                <b>{{ form.materialName }}</b>
                <span class="mono muted">{{ form.materialCode }}</span>
                <span class="muted">{{ form.specModel || '' }} · {{ form.unit }}</span>
                <span v-if="curRow.granularity" class="mini-tag">{{ curRow.granularity }}</span>
              </div>
            </el-form-item>
            <el-form-item v-if="form.sourceType === '在库损失'" label="批次">
              <el-select v-model="form.batchNo" filterable style="width: 100%" @change="onBatch">
                <el-option v-for="b in batchOpts" :key="b.batchNo" :label="b.batchNo + ' · ' + b.warehouse + ' · 可用 ' + fmt(b.qtyLeft)" :value="b.batchNo" />
              </el-select>
            </el-form-item>
            <el-form-item label="原因">
              <el-select v-model="form.cause" style="width: 100%">
                <el-option v-for="c in causes" :key="c" :label="c" :value="c" />
              </el-select>
            </el-form-item>
            <el-form-item label="核销数量" :class="{ 'is-err': hasError('qty') }">
              <el-input-number v-model="form.qty" :min="0" :step="form.granularity === '单件管理' ? 1 : 0.1" :precision="form.granularity === '单件管理' ? 0 : 2" style="width: 160px" />
              <span class="muted qty-hint">可核销 {{ fmt(maxQty) }} {{ form.unit }}</span>
            </el-form-item>
            <el-form-item label="实际用途"><el-input v-model="form.useNote" type="textarea" :rows="2" placeholder="实际用途 / 现场情况" /></el-form-item>

            <div v-if="form.granularity === '单件管理'" class="inst-block" :class="{ 'is-err': hasError('instances') }">
              <div class="inst-head">逐件实物编号 <span class="muted">已选 {{ (form.instances || []).length }} / 应选 {{ form.qty }}</span></div>
              <el-checkbox-group v-model="form.instances">
                <el-checkbox v-for="i in instOpts" :key="i.instanceCode" :label="i.instanceCode" :disabled="!instOpts.length">{{ i.instanceCode }} · {{ i.holder || '—' }}</el-checkbox>
              </el-checkbox-group>
              <div v-if="!instOpts.length" class="muted inst-empty">当前物资没有「已发放」状态的实物编号，无法按件核销；先在发放出库确认实物已领用。</div>
            </div>

            <div v-if="needEvidence" class="ev-block">
              <div class="ev-head">情况说明与证明材料 <span class="muted">选择「{{ form.cause }}」必须填写</span></div>
              <el-form-item label="情况说明" :class="{ 'is-err': hasError('reason') }"><el-input v-model="form.reason" type="textarea" :rows="2" placeholder="损坏 / 报废 / 遗失的经过与责任判断" /></el-form-item>
              <el-form-item label="实际用途" :class="{ 'is-err': hasError('useNote') }"><el-input v-model="form.useNote" placeholder="该批物资原本用于哪项作业" /></el-form-item>
              <el-form-item label="证明材料" :class="{ 'is-err': hasError('evidence') }">
                <div class="att-list">
                  <span v-for="(a, i) in form.attachments" :key="i" class="att-chip">{{ a.name }}<i class="att-x" @click="form.attachments.splice(i, 1)">×</i></span>
                  <el-input v-model="attName" size="small" placeholder="材料名称，如 现场照片.jpg" style="width: 220px" @keyup.enter="addAtt" />
                  <el-button size="small" plain @click="addAtt">添加附件</el-button>
                </div>
              </el-form-item>
            </div>
            <el-form-item label="退回说明" v-if="form.voucherNo && form.status === '已退回'">
              <span class="reject-text">上次退回：{{ form.rejectReason || '—' }}（{{ form.rejectBy }} {{ form.rejectAt }}）</span>
            </el-form-item>
          </el-form>
          <div v-if="errors.length" class="err-box">
            <div class="err-title">提交前请修正以下问题</div>
            <div v-for="(e, i) in errors" :key="i" class="err-line" @click="focusField(e.field)">· {{ e.text }}</div>
          </div>
        </div>

        <div class="dlg-side">
          <div class="side-title">余额预览 <span class="muted">提交前实时重算</span></div>
          <div v-if="form.sourceType === '领用核销'" class="bal-card">
            <div class="bal-row"><span>已领数量</span><b>{{ fmt(curRow.issued) }} {{ form.unit }}</b></div>
            <div class="bal-row"><span>已退回</span><b>{{ fmt(curRow.returned) }}</b></div>
            <div class="bal-row"><span>已核销（含在审）</span><b>{{ fmt(curRow.written + (curRow.inAudit || 0)) }}</b></div>
            <div class="bal-row is-now"><span>本次核销</span><b>{{ fmt(form.qty) }}</b></div>
            <div class="bal-row is-after"><span>领用方剩余</span><b>{{ fmt(preview.holderAfter) }}</b></div>
            <div class="bal-bar"><i :style="{ width: barPct(preview.holderBefore, preview.holderAfter) + '%' }"></i></div>
            <div class="muted side-note">示例口径：已领 4 件中核销 3 件，领用方剩余 1 件；仓库在发放时已减量，不再重复扣减。</div>
          </div>
          <div v-else class="bal-card">
            <div class="bal-row"><span>批次在库</span><b>{{ fmt(preview.stockBefore) }} {{ form.unit }}</b></div>
            <div class="bal-row is-now"><span>本次报废</span><b>{{ fmt(form.qty) }}</b></div>
            <div class="bal-row is-after"><span>仓库剩余</span><b>{{ fmt(preview.stockAfter) }}</b></div>
            <div class="bal-bar is-stock"><i :style="{ width: barPct(preview.stockBefore, preview.stockAfter) + '%' }"></i></div>
            <div class="muted side-note">在库直接报废：审核通过后仓库与批次结余同步减量，领用方余额不变。</div>
          </div>
          <div class="side-title">审批流</div>
          <div class="flow-mini">
            <div class="fm-step is-done"><i></i>登记核销<span class="muted">发起人</span></div>
            <div class="fm-step" :class="{ 'is-done': form.status === '待审核' || form.status === '已确认' }"><i></i>待审核<span class="muted">物资管理员</span></div>
            <div class="fm-step" :class="{ 'is-done': form.status === '已确认' }"><i></i>核销确认<span class="muted">生成核销编号与时间</span></div>
          </div>
        </div>
      </div>
      <template #footer>
        <el-button plain @click="dlg = false">取消</el-button>
        <el-button plain :loading="saving" @click="save(false)">保存草稿</el-button>
        <el-button type="primary" :loading="saving" @click="save(true)">提交审核</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="auditDlg" title="核销审核" width="680px" destroy-on-close>
      <div v-if="auditTarget" class="audit-body">
        <div class="audit-head">
          <span class="mono">{{ auditTarget.voucherNo }}</span>
          <el-tag size="small" effect="plain">{{ auditTarget.sourceType }}</el-tag>
          <span class="muted">{{ auditTarget.reqNo || auditTarget.batchNo }}</span>
        </div>
        <div class="kv-grid">
          <div><span>物资</span><b>{{ auditTarget.materialName }}（{{ auditTarget.materialCode }}）</b></div>
          <div><span>数量</span><b>{{ fmt(auditTarget.qty) }} {{ unitOf(auditTarget.materialCode) }}</b></div>
          <div><span>原因</span><b>{{ auditTarget.cause }}</b></div>
          <div><span>发生日期</span><b>{{ auditTarget.occurDate }}</b></div>
          <div><span>责任人 / 单位</span><b>{{ auditTarget.keeper }} · {{ auditTarget.org || '—' }}</b></div>
          <div><span>实际用途</span><b>{{ auditTarget.useNote || '—' }}</b></div>
        </div>
        <div class="audit-ev" v-if="auditTarget.reason || (auditTarget.attachments || []).length">
          <div class="side-title">原始凭证与说明</div>
          <p>{{ auditTarget.reason || '—' }}</p>
          <span v-for="(a, i) in auditTarget.attachments" :key="i" class="att-chip">{{ a.name }}</span>
        </div>
        <div class="audit-recheck">
          <span>并发校验：</span>
          <b :class="auditLeft >= auditTarget.qty ? 'ok-text' : 'bad-text'">
            {{ auditTarget.sourceType === '在库损失' ? '批次可用 ' + fmt(auditBatchLeft) : '剩余可核销 ' + fmt(auditLeft) }}
          </b>
          <span class="muted">（审核前按最新台余额重新检查，不足会被拦下并保留输入）</span>
        </div>
        <el-input v-model="auditNote" type="textarea" :rows="3" :placeholder="auditPass ? '审核意见（可选）' : '退回必须填写原因'" />
        <div class="audit-actions">
          <el-button plain :loading="auditing" @click="doAudit(false)">退回修改</el-button>
          <el-button type="primary" :loading="auditing" @click="doAudit(true)">确认核销</el-button>
        </div>
      </div>
    </el-dialog>

    <el-drawer v-model="detailDlg" size="940px" :with-header="false" class="wo-drawer">
      <div v-if="detail" class="dw">
        <div class="dw-head">
          <div>
            <div class="dw-title">{{ detail.voucher.materialName }} <span class="mono muted">{{ detail.voucher.materialCode }}</span></div>
            <div class="muted">{{ detail.voucher.voucherNo }} · {{ detail.voucher.sourceType }} · v{{ detail.voucher.version }}</div>
          </div>
          <div class="dw-head-right">
            <span class="status-dot" :class="statusDot(detail.voucher.status)"></span>{{ detail.voucher.status }}
            <span :class="detail.voucher.costStatus === '已核成本' ? 'cost-ok' : 'cost-pending'">{{ detail.voucher.costStatus }}</span>
            <el-button link @click="detailDlg = false">关闭</el-button>
          </div>
        </div>
        <div class="dw-kpis">
          <div class="dw-kpi"><span>核销数量</span><b>{{ fmt(detail.voucher.qty) }} {{ unitOf(detail.voucher.materialCode) }}</b></div>
          <div class="dw-kpi"><span>原因</span><b>{{ detail.voucher.cause }}</b></div>
          <div class="dw-kpi"><span>发生日期</span><b>{{ detail.voucher.occurDate }}</b></div>
          <div class="dw-kpi"><span>保管人 / 单位</span><b>{{ detail.voucher.keeper }} · {{ detail.voucher.org || '—' }}</b></div>
          <div class="dw-kpi"><span>核销时间</span><b>{{ detail.voucher.confirmAt || '待审核' }}</b></div>
        </div>
        <div class="dw-cols">
          <div class="dw-main">
            <div class="side-title">余额变化</div>
            <div class="bal-compare">
              <div><span>{{ detail.balNote || (detail.voucher.sourceType === '在库损失' ? '仓库批次数量' : '领用方持有') }}</span>
                <b>{{ fmt(detail.beforeQty) }} → {{ fmt(detail.afterQty) }}</b>
                <small class="muted">核销前 / 核销后</small>
              </div>
              <div><span>仓库减量</span><b>{{ detail.voucher.sourceType === '在库损失' ? fmt(detail.voucher.qty) + ' ' + unitOf(detail.voucher.materialCode) : '0（发放时已减）' }}</b></div>
              <div><span>责任单位</span><b>{{ detail.voucher.org || '—' }}</b></div>
            </div>
            <div class="side-title">来源与原单</div>
            <div class="kv-list">
              <div><span>领用单</span><b class="mono link" @click="gotoReq(detail.voucher.reqNo)">{{ detail.voucher.reqNo || '—' }}</b></div>
              <div><span>出库单</span><b class="mono">{{ detail.voucher.outboundNo || '—' }}</b></div>
              <div><span>批次 / 仓库</span><b class="mono">{{ detail.voucher.batchNo || '—' }}{{ detail.voucher.warehouse ? ' · ' + detail.voucher.warehouse : '' }}</b></div>
              <div><span>作业单</span><b>{{ detail.voucher.taskNo || '—' }}</b></div>
              <div><span>实际用途</span><b>{{ detail.voucher.useNote || '—' }}</b></div>
              <div v-if="detail.voucher.reason"><span>情况说明</span><b>{{ detail.voucher.reason }}</b></div>
              <div v-if="(detail.voucher.attachments || []).length"><span>证明材料</span><b><span v-for="(a, i) in detail.voucher.attachments" :key="i" class="att-chip">{{ a.name }}</span></b></div>
            </div>
          </div>
          <div class="dw-side">
            <div class="side-title">全程留痕</div>
            <div class="tl">
              <div v-for="(t, i) in detail.timeline" :key="i" class="tl-item">
                <i class="tl-dot"></i>
                <div class="tl-at mono">{{ t.at }}</div>
                <div class="tl-text">{{ t.text }} <span class="muted">{{ t.who }}</span></div>
              </div>
              <div v-if="!detail.timeline.length" class="muted">暂无处理记录</div>
            </div>
            <div class="side-title" v-if="detail.voucher.status === '待审核' && perms.audit" style="margin-top:14px">
              <el-button type="primary" size="small" @click="openAudit(detail.voucher); detailDlg = false">进入审核</el-button>
            </div>
          </div>
        </div>
      </div>
    </el-drawer>

    <el-dialog v-model="calibDlg" title="核查口径" width="640px">
      <div class="calib">
        <p><b>来源行</b>：按「领用单 + 物资」聚合 mat_requisition_item.issued_qty；剩余可核销 = 已领 − 已退回 − 已核销 − 在审占用。</p>
        <p><b>已退回</b>：取台账中该物资的「退库」流水（签收差异核实后回补），种子期没有退回记录时显示 0。</p>
        <p><b>在库损失</b>：直接取 mat_batch.qty_left；确认后调用台账扣减库存行与批次结余，写一条「报废」流水。</p>
        <p><b>成本待核</b>：核销只确认实物数量与责任，金额要等财务按账面单价复核，所以确认后状态仍是「成本待核」。</p>
        <p><b>示例口径</b>：10 件按 20 元入库、领用 4 件后实际耗用 3 件 —— 领用方剩 1 件、已耗成本 60 元；在库直接报废才会出现仓库减量。</p>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import * as W from '../mock/mat-writeoff'

const router = useRouter()
const loading = ref(false)
const saving = ref(false)
const auditing = ref(false)
const tab = ref('pending')
const dataError = ref('')
const dlg = ref(false)
const auditDlg = ref(false)
const detailDlg = ref(false)
const calibDlg = ref(false)
const errors = ref([])
const attName = ref('')
const auditNote = ref('')
const auditPass = ref(true)
const auditTarget = ref(null)
const detail = ref(null)
const curRow = ref({})
const nonce = ref(0)
const form = reactive(blankForm())
const f = reactive({ material: '', org: '', location: '', task: '', range: [], cause: '', status: '' })
const applied = reactive({ material: '', org: '', location: '', task: '', start: '', end: '', cause: '', status: '' })

const causes = W.CAUSES
const statusOpts = W.STATUS
const hints = W.TAB_HINT
const perms = W.permissions()

function blankForm() {
  return {
    voucherNo: '', sourceType: '领用核销', reqNo: '', outboundNo: '', materialCode: '', materialName: '', specModel: '',
    unit: '', granularity: '批次管理', batchNo: '', warehouse: '', keeper: '', occurDate: W.today(), taskNo: '', org: '',
    cause: '使用消耗', qty: 0, useNote: '', reason: '', evidence: '', attachments: [], instances: [], status: '草稿'
  }
}

function resetForm() { Object.assign(form, blankForm()) }

const matOpts = computed(() => { void nonce.value; return W._state().materials.map((m) => ({ code: m.materialCode, name: m.materialName })) })
const orgOpts = computed(() => { void nonce.value; return W.orgs() })
const locOpts = computed(() => { void nonce.value; return W.useLocations() })
const taskOpts = computed(() => { void nonce.value; return W.tasks() })
const batchOpts = computed(() => { void nonce.value; return form.materialCode ? W.batchOptions(form.materialCode, form.warehouse || '') : [] })
const instOpts = computed(() => { void nonce.value; return form.materialCode ? W.instancesOf(form.materialCode) : [] })
const needEvidence = computed(() => W.NEED_EVIDENCE.includes(form.cause))

const pendingAll = computed(() => { void nonce.value; return W.pendingRows() })
const stockAll = computed(() => { void nonce.value; return W.stockLossRows() })
const recordAll = computed(() => { void nonce.value; return W.recordRows() })
const counts = computed(() => { void nonce.value; return W.counts() })

function inRange(d) {
  if (!applied.start) return true
  const s = String(d || '').slice(0, 10)
  return s >= applied.start && s <= applied.end
}

const pendingRows = computed(() => pendingAll.value.filter((r) => {
  if (applied.material && r.materialCode !== applied.material) return false
  if (applied.org && r.reqOrg !== applied.org) return false
  if (applied.location && r.useLocation !== applied.location) return false
  if (applied.task && r.planTaskNo !== applied.task) return false
  if ((applied.start || applied.end) && !inRange(r.expectDate || '')) return false
  return true
}))

const stockRows = computed(() => stockAll.value.filter((r) => {
  if (applied.material && r.materialCode !== applied.material) return false
  return true
}))

const recordRows = computed(() => recordAll.value.filter((r) => {
  if (applied.material && r.materialCode !== applied.material) return false
  if (applied.org && r.org !== applied.org) return false
  if (applied.cause && r.cause !== applied.cause) return false
  if (applied.status && r.status !== applied.status) return false
  if ((applied.start || applied.end) && !inRange(r.occurDate)) return false
  return true
}))

const stats = computed(() => {
  const done = recordAll.value.filter((r) => r.status === '已确认').reduce((n, r) => n + W.num(r.qty), 0)
  return {
    issued: W.r2(pendingAll.value.reduce((n, r) => n + r.issued, 0)),
    done: W.r2(done),
    pending: pendingAll.value.length,
    audit: recordAll.value.filter((r) => r.status === '待审核').length,
    costPending: recordAll.value.filter((r) => r.status === '已确认' && r.costStatus === '成本待核').length
  }
})

const condLabel = computed(() => {
  const parts = [applied.material ? '物资 ' + applied.material : '全部物资', applied.org || '全部部门', applied.location || '全部船舶/航段', applied.task || '全部作业单']
  if (applied.start) parts.push(applied.start + ' ~ ' + applied.end)
  return parts.join(' · ')
})

const maxQty = computed(() => {
  if (form.sourceType === '在库损失') return W.r2(W.preview(form).stockBefore)
  return curRow.value.left || 0
})
const preview = computed(() => { void nonce.value; return W.preview(form) })
const auditLeft = computed(() => {
  if (!auditTarget.value) return 0
  const b = W.balanceOf(auditTarget.value)
  return b.before == null ? 0 : b.before
})
const auditBatchLeft = computed(() => {
  if (!auditTarget.value) return 0
  const b = W.balanceOf(auditTarget.value)
  return b.before == null ? 0 : b.before
})

const detailBefore = computed(() => null)

function fmt(v) { return v == null || v === '' ? '0' : String(W.r2(v)).replace(/\.00$/, '') }
function unitOf(code) { return W.unitOf(code) }
function statusDot(s) { return s === '已确认' ? 'is-ok' : s === '待审核' ? 'is-warn' : s === '已退回' ? 'is-bad' : 'is-idle' }
function causeType(c) { return c === '遗失' ? 'danger' : c === '报废' ? 'warning' : c === '损坏' ? 'warning' : 'info' }
function hasError(field) { return errors.value.some((e) => e.field === field) }
function focusField(field) {
  const el = document.querySelector('.wo-dlg .is-err')
  if (el) el.scrollIntoView({ block: 'center', behavior: 'smooth' })
  if (field === 'instances') document.querySelector('.inst-block')?.scrollIntoView({ block: 'center' })
}
function barPct(before, after) {
  const b = W.num(before) || 1
  return Math.max(0, Math.min(100, Math.round((W.num(after) / b) * 100)))
}

function onTab() { errors.value = [] }

function applyFilters() {
  applied.material = f.material
  applied.org = f.org
  applied.location = f.location
  applied.task = f.task
  applied.start = (f.range && f.range[0]) || ''
  applied.end = (f.range && f.range[1]) || ''
  applied.cause = f.cause
  applied.status = f.status
}

function resetFilters() {
  Object.assign(f, { material: '', org: '', location: '', task: '', range: [], cause: '', status: '' })
  applyFilters()
}

async function reload() {
  loading.value = true
  dataError.value = ''
  await W.ensureLoaded()
  const st = W._state()
  if (st.error) dataError.value = st.error
  nonce.value += 1
  loading.value = false
}

function fillCommon(row, sourceType) {
  resetForm()
  curRow.value = row || {}
  errors.value = []
  form.sourceType = sourceType
  form.materialCode = row.materialCode
  form.materialName = row.materialName
  form.specModel = row.specModel
  form.unit = row.unit
  form.granularity = row.granularity
  form.reqNo = row.reqNo || ''
  form.batchNo = row.batchNo || ''
  form.warehouse = row.warehouse || ''
  form.org = row.reqOrg || ''
  form.taskNo = row.planTaskNo || ''
  form.keeper = row.requisitioner || W.me().name
  form.qty = sourceType === '在库损失' ? 0 : W.r2(row.left)
}

function openIssue(row) {
  fillCommon(row, '领用核销')
  form.qty = W.r2(row.left)
  form.cause = '使用消耗'
  dlg.value = true
}

function openStock(row) {
  fillCommon(row, '在库损失')
  form.cause = '报废'
  form.batchNo = row.batchNo
  form.warehouse = row.warehouse
  if (batchOpts.value.length) form.batchNo = row.batchNo
  openBatchDefaults()
  dlg.value = true
}

function onBatch() {
  const b = batchOpts.value.find((x) => x.batchNo === form.batchNo)
  if (b) form.warehouse = b.warehouse
}

function openBatchDefaults() {
  const b = batchOpts.value.find((x) => x.batchNo === form.batchNo)
  if (b) form.warehouse = b.warehouse
}

function openEdit(row) {
  resetForm()
  Object.assign(form, {
    voucherNo: row.voucherNo, sourceType: row.sourceType, reqNo: row.reqNo, outboundNo: row.outboundNo,
    materialCode: row.materialCode, materialName: row.materialName, unit: W.unitOf(row.materialCode),
    granularity: W.granularityOf(row.materialCode), batchNo: row.batchNo, warehouse: row.warehouse || '',
    keeper: row.keeper, occurDate: row.occurDate, taskNo: row.taskNo, org: row.org, cause: row.cause,
    qty: row.qty, useNote: row.useNote, reason: row.reason, evidence: row.evidence,
    attachments: (row.attachments || []).slice(), instances: (row.instances || []), status: row.status
  })
  const src = W.pendingRows().find((x) => x.reqNo === row.reqNo && x.materialCode === row.materialCode)
  curRow.value = { left: W.r2((src ? src.left : 0) + W.num(row.qty)), issued: W.num(row.qty), returned: 0, written: 0, inAudit: 0, granularity: W.granularityOf(row.materialCode), requester: row.keeper }
  errors.value = []
  dlg.value = true
}

function addAtt() {
  const n = String(attName.value || '').trim()
  if (!n) return
  form.attachments.push({ name: n, at: W.nowStamp() })
  attName.value = ''
}

function payload() {
  return {
    voucherNo: form.voucherNo, sourceType: form.sourceType, reqNo: form.reqNo, outboundNo: form.outboundNo,
    materialCode: form.materialCode, materialName: form.materialName, batchNo: form.batchNo, warehouse: form.warehouse,
    keeper: form.keeper, occurDate: form.occurDate, taskNo: form.taskNo, org: form.org, cause: form.cause,
    qty: form.qty, useNote: form.useNote, reason: form.reason, evidence: form.evidence,
    attachments: form.attachments, instances: form.instances
  }
}

async function save(submit) {
  errors.value = W.validate(payload(), { draft: !submit })
  if (submit && errors.value.length) return
  saving.value = true
  const r = W.saveVoucher(payload(), submit)
  saving.value = false
  if (!r.ok) { errors.value = r.errors || [{ field: 'source', text: r.error || '保存失败' }]; return }
  dlg.value = false
  nonce.value += 1
  if (r.voucher && r.voucher.voucherNo) {
    tab.value = 'records'
    openDetail(r.voucher)
  }
}

function openAudit(row) {
  auditTarget.value = row
  auditNote.value = ''
  auditPass.value = true
  auditDlg.value = true
}

async function doAudit(pass) {
  if (!auditTarget.value) return
  if (!pass && !String(auditNote.value || '').trim()) { auditNote.value = ''; return }
  auditing.value = true
  const r = W.auditVoucher(auditTarget.value.voucherNo, pass, auditNote.value)
  auditing.value = false
  if (!r.ok) {
    errors.value = r.errors || []
    if (r.error) alert(r.error)
    if (r.errors && r.errors.length) auditDlg.value = false
    return
  }
  auditDlg.value = false
  nonce.value += 1
  openDetail(r.voucher)
}

function openDetail(row) {
  const d = W.detailOf(row.voucherNo)
  if (!d) return
  const bal = d.balance || { before: null, after: null, note: '' }
  detail.value = Object.assign({}, d, {
    beforeQty: bal.before,
    afterQty: bal.after,
    balNote: bal.note
  })
  detailDlg.value = true
}

function gotoReq(no) {
  if (!no) return
  detailDlg.value = false
  router.push({ path: '/mat_requisition', query: { req: no } })
}

onMounted(reload)
</script>

<style scoped>
.wo-page { padding: 18px 22px 26px; background: #f4f6fa; min-height: calc(100vh - 56px); }
.page-head .crumbs { font-size: 12px; color: #7a879c; display: flex; align-items: center; gap: 6px; }
.page-head .crumbs .cur { color: #1f2d3d; font-weight: 600; }
.page-head .head-row { display: flex; justify-content: space-between; align-items: flex-start; margin-top: 6px; }
.page-head h1 { font-size: 22px; margin: 0; color: #16233a; letter-spacing: .5px; }
.page-head .sub { margin: 6px 0 0; color: #78849a; font-size: 12.5px; }
.head-actions { display: flex; gap: 8px; }
.filter-panel { background: #fff; border: 1px solid #e6eaf2; border-radius: 8px; padding: 14px 16px 10px; margin-top: 14px; }
.f-grid { display: flex; flex-wrap: wrap; gap: 10px 18px; align-items: center; }
.f-item { display: inline-flex; align-items: center; gap: 6px; }
.f-item > span { font-size: 12.5px; color: #66738a; white-space: nowrap; }
.f-actions { margin-left: auto; display: flex; gap: 8px; }
.scope-line { margin-top: 10px; padding-top: 9px; border-top: 1px dashed #edf0f6; font-size: 12px; color: #6d7a90; display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.scope-tag { background: #eef3ff; color: #2c5bd6; border-radius: 3px; padding: 1px 6px; font-size: 11px; font-weight: 600; }
.scope-warn { color: #b26a00; }
.scope-cond { margin-left: auto; color: #93a0b5; }
.list-panel { background: #fff; border: 1px solid #e6eaf2; border-radius: 8px; padding: 6px 16px 12px; margin-top: 14px; }
.tab-count { display: inline-block; min-width: 20px; height: 18px; line-height: 18px; text-align: center; background: #eef2fb; color: #4a5b75; border-radius: 9px; font-size: 11px; padding: 0 5px; margin-left: 4px; }
.tab-hint { color: #93a0b5; font-size: 12px; margin: 2px 0 8px; }
.wo-table { width: 100%; }
.cell-main { color: #1f2d3d; font-size: 12.5px; }
.cell-sub { color: #93a0b5; font-size: 11px; margin-top: 2px; }
.mono { font-family: Consolas, Menlo, monospace; font-size: 12px; }
.link { color: #2c5bd6; cursor: pointer; }
.muted { color: #93a0b5; }
.qty-left { color: #b26a00; }
.status-dot { display: inline-block; width: 6px; height: 6px; border-radius: 50%; margin-right: 5px; vertical-align: middle; }
.status-dot.is-ok { background: #2f9e6b; }
.status-dot.is-warn { background: #e39a2d; }
.status-dot.is-bad { background: #d25555; }
.status-dot.is-idle { background: #b9c2d0; }
.cost-ok { color: #2f9e6b; }
.cost-pending { color: #b26a00; }
.table-foot { color: #93a0b5; font-size: 12px; margin-top: 8px; }
.seed-note { font-size: 11.5px; }
.v-from { border: 1px solid #e7ecf5; background: #f8faff; border-radius: 6px; padding: 10px 12px; margin-bottom: 12px; }
.from-line { display: flex; align-items: center; gap: 10px; font-size: 13px; color: #1f2d3d; }
.from-tag { background: #eef3ff; color: #2c5bd6; border-radius: 3px; padding: 1px 7px; font-size: 11.5px; }
.from-sub { color: #93a0b5; font-size: 12px; margin-top: 4px; }
.dlg-cols { display: flex; gap: 18px; }
.dlg-main { flex: 1; min-width: 0; }
.dlg-side { width: 286px; flex: none; border-left: 1px solid #eef1f7; padding-left: 16px; }
.form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 0 14px; }
.pick-mat { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.mini-tag { background: #f0f4fb; color: #5b6b83; border-radius: 3px; padding: 0 5px; font-size: 11px; }
.qty-hint { margin-left: 10px; font-size: 12px; }
.inst-block, .ev-block { border: 1px solid #e7ecf5; border-radius: 6px; padding: 10px 12px; margin: 4px 0 12px; }
.inst-block.is-err, .is-err .el-input__wrapper { border-color: #d25555; }
.inst-head, .ev-head { font-size: 12.5px; color: #1f2d3d; font-weight: 600; margin-bottom: 6px; }
.inst-empty { font-size: 12px; }
.ev-block { border-color: #f3e2c6; background: #fffdf8; }
.att-list { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
.att-chip { display: inline-flex; align-items: center; gap: 4px; background: #f2f5fb; border: 1px solid #e2e8f3; border-radius: 3px; padding: 1px 7px; font-size: 12px; color: #4a5b75; margin-right: 4px; }
.att-x { cursor: pointer; color: #9aa6b8; font-style: normal; }
.reject-text { color: #d25555; font-size: 12.5px; }
.err-box { border: 1px solid #f1c6c6; background: #fff7f7; border-radius: 6px; padding: 8px 12px; }
.err-title { color: #b23b3b; font-size: 12.5px; font-weight: 600; margin-bottom: 4px; }
.err-line { color: #b23b3b; font-size: 12px; cursor: pointer; line-height: 1.7; }
.side-title { font-size: 12.5px; font-weight: 600; color: #33415a; margin: 6px 0 8px; display: flex; justify-content: space-between; align-items: baseline; }
.bal-card { border: 1px solid #e7ecf5; border-radius: 6px; padding: 10px 12px; background: #fbfcff; }
.bal-row { display: flex; justify-content: space-between; font-size: 12.5px; padding: 4px 0; color: #5b6b83; }
.bal-row b { color: #1f2d3d; }
.bal-row.is-now { border-top: 1px dashed #e7ecf5; margin-top: 4px; padding-top: 7px; }
.bal-row.is-after b { color: #2c5bd6; font-size: 15px; }
.bal-row.is-after { background: #eef3ff; margin: 6px -12px 0; padding: 8px 12px; }
.bal-bar { height: 6px; border-radius: 3px; background: #e8edf6; margin-top: 8px; overflow: hidden; }
.bal-bar i { display: block; height: 100%; background: linear-gradient(90deg, #2c5bd6, #6f94ee); }
.bal-bar.is-stock i { background: linear-gradient(90deg, #d25555, #e89a6b); }
.side-note { font-size: 11.5px; line-height: 1.6; margin-top: 8px; }
.flow-mini { border-left: 2px solid #e3e9f4; padding-left: 12px; }
.fm-step { position: relative; font-size: 12.5px; color: #93a0b5; padding: 3px 0 9px; }
.fm-step i { position: absolute; left: -17px; top: 7px; width: 7px; height: 7px; border-radius: 50%; background: #cfd7e3; }
.fm-step.is-done { color: #1f2d3d; }
.fm-step.is-done i { background: #2f9e6b; }
.fm-step .muted { margin-left: 6px; font-size: 11.5px; }
.audit-head { display: flex; align-items: center; gap: 8px; font-size: 13px; }
.kv-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 7px 16px; margin: 12px 0; }
.kv-grid > div { font-size: 12.5px; display: flex; gap: 8px; }
.kv-grid span { color: #7a879c; min-width: 76px; }
.kv-grid b { color: #1f2d3d; font-weight: 500; }
.audit-ev { border: 1px solid #eef1f7; border-radius: 6px; padding: 8px 12px; background: #fbfcff; }
.audit-ev p { margin: 4px 0 8px; font-size: 12.5px; color: #33415a; }
.audit-recheck { margin: 12px 0; font-size: 12.5px; color: #5b6b83; }
.ok-text { color: #2f9e6b; }
.bad-text { color: #d25555; }
.audit-actions { display: flex; justify-content: flex-end; gap: 8px; margin-top: 12px; }
.dw-head { display: flex; justify-content: space-between; align-items: flex-start; padding-bottom: 10px; border-bottom: 1px solid #eef1f7; }
.dw-title { font-size: 17px; color: #16233a; font-weight: 600; }
.dw-head-right { display: flex; align-items: center; gap: 10px; font-size: 12.5px; }
.dw-kpis { display: grid; grid-template-columns: repeat(5, 1fr); gap: 10px; margin: 12px 0; }
.dw-kpi { background: #f8faff; border: 1px solid #eef1f7; border-radius: 6px; padding: 8px 10px; }
.dw-kpi span { display: block; color: #7a879c; font-size: 11.5px; }
.dw-kpi b { color: #1f2d3d; font-size: 13px; display: block; margin-top: 4px; }
.dw-cols { display: flex; gap: 18px; }
.dw-main { flex: 1; min-width: 0; }
.dw-side { width: 320px; flex: none; border-left: 1px solid #eef1f7; padding-left: 16px; }
.bal-compare { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin-bottom: 14px; }
.bal-compare > div { border: 1px solid #e7ecf5; border-radius: 6px; padding: 8px 10px; background: #fbfcff; }
.bal-compare span { display: block; font-size: 11.5px; color: #7a879c; }
.bal-compare b { display: block; font-size: 14px; color: #1f2d3d; margin-top: 4px; }
.kv-list > div { display: flex; gap: 10px; padding: 5px 0; border-bottom: 1px dashed #f0f3f8; font-size: 12.5px; }
.kv-list span { color: #7a879c; width: 86px; flex: none; }
.kv-list b { color: #1f2d3d; font-weight: 500; }
.tl { border-left: 2px solid #e3e9f4; padding-left: 12px; }
.tl-item { position: relative; padding-bottom: 10px; }
.tl-dot { position: absolute; left: -17px; top: 4px; width: 7px; height: 7px; border-radius: 50%; background: #2c5bd6; }
.tl-at { font-size: 11px; color: #93a0b5; }
.tl-text { font-size: 12.5px; color: #33415a; line-height: 1.5; }
.calib p { font-size: 13px; line-height: 1.8; color: #33415a; margin: 6px 0; }
</style>