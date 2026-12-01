<template>
  <div class="page-wrap">
    <el-breadcrumb separator="/" class="crumb">
      <el-breadcrumb-item>航道养护尺度动态管理</el-breadcrumb-item>
      <el-breadcrumb-item>养护物资器材管理</el-breadcrumb-item>
      <el-breadcrumb-item>发放出库</el-breadcrumb-item>
    </el-breadcrumb>

    <div class="page-head">
      <div class="ph-main">
        <h3>发放出库</h3>
        <div class="sub">
          按已批准领用单选批次发放，库存余额、批次结余与出库流水同时生效；签收差异可登记并生成反向流水，历史凭证数量不改
          <span v-if="dataError" class="data-warn"> · {{ dataError }}</span>
        </div>
      </div>
      <div class="head-actions">
        <el-button plain @click="reload">
          <el-icon><Refresh /></el-icon>刷新
        </el-button>
      </div>
    </div>

    <div class="panel filter-panel">
      <el-tabs v-model="tab" class="wk-tabs" @tab-change="onTab">
        <el-tab-pane name="pending">
          <template #label>
            {{ TAB_TITLE.pending }}<span class="tab-count">{{ cnt.pending }}</span>
          </template>
        </el-tab-pane>
        <el-tab-pane name="issued">
          <template #label>
            {{ TAB_TITLE.issued }}<span class="tab-count">{{ cnt.issued }}</span>
          </template>
        </el-tab-pane>
        <el-tab-pane name="sign">
          <template #label>
            {{ TAB_TITLE.sign }}<span class="tab-count warn">{{ cnt.sign }}</span>
          </template>
        </el-tab-pane>
      </el-tabs>
      <div class="f-line">
        <el-form :inline="true" class="f-form" @submit.prevent>
          <el-form-item label="仓库">
            <el-select v-model="f.warehouse" placeholder="全部仓库" clearable style="width: 128px" @change="reload">
              <el-option v-for="w in whOpts" :key="w" :label="w" :value="w" />
            </el-select>
          </el-form-item>
          <el-form-item label="领用部门">
            <el-select v-model="f.org" placeholder="全部部门" clearable style="width: 150px" @change="reload">
              <el-option v-for="o in orgOpts" :key="o" :label="o" :value="o" />
            </el-select>
          </el-form-item>
          <el-form-item label="申请号">
            <el-input v-model="f.reqNo" placeholder="申请号或出库单号" clearable style="width: 190px" @keyup.enter="reload" />
          </el-form-item>
          <el-form-item :label="tab === 'pending' ? '需求日期' : '交付日期'" v-if="tab === 'pending'">
            <el-date-picker
              v-model="range"
              type="daterange"
              value-format="YYYY-MM-DD"
              range-separator="至"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              style="width: 240px"
              @change="onRange"
            />
          </el-form-item>
        </el-form>
        <div class="f-actions">
          <el-button @click="resetFilters">重置</el-button>
          <el-button type="primary" @click="reload">查询</el-button>
        </div>
      </div>
    </div>

    <div class="panel list-panel">
      <div class="list-head">
        <span class="toolbar-title">{{ TAB_TITLE[tab] }}</span>
        <span class="muted">共 {{ rows.length }} 张 · {{ TAB_HINT[tab] }}</span>
      </div>

      <template v-if="tab === 'pending'">
        <el-table
          :data="rows"
          v-loading="loading"
          stripe
          border
          class="wk-table"
          @row-click="(row) => openIssue(row.reqNo)"
        >
          <el-table-column prop="reqNo" label="申请号" width="180">
            <template #default="{ row }">
              <el-link type="primary" :underline="false" class="no-link" @click.stop="openIssue(row.reqNo)">
                {{ row.reqNo }}
              </el-link>
              <el-tag v-if="row.emergencyFlag === '是'" type="danger" size="small" effect="plain" class="em-tag">急</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="reqOrg" label="领用部门" min-width="132" show-overflow-tooltip />
          <el-table-column label="申请人 / 领用人" width="150">
            <template #default="{ row }">
              <span>{{ row.requisitioner || '—' }}</span>
              <span class="who-sub" v-if="row.realUser"> / {{ row.realUser }}</span>
            </template>
          </el-table-column>
          <el-table-column label="作业用途" min-width="170" show-overflow-tooltip>
            <template #default="{ row }">
              <el-tag size="small" effect="plain" class="src-tag">{{ row.useType || '常规养护' }}</el-tag>
              <span class="reason-text">{{ row.useDesc || '—' }}</span>
            </template>
          </el-table-column>
          <el-table-column label="明细 / 待发行" width="118" align="right">
            <template #default="{ row }">
              <div class="num-cell">{{ row.openLineCount }} / {{ row.lineCount }} 行</div>
              <div class="num-sub">待发 {{ row.remainingQty }}</div>
            </template>
          </el-table-column>
          <el-table-column label="覆盖仓库" min-width="170">
            <template #default="{ row }">
              <el-tag
                v-for="w in row.warehouses"
                :key="w"
                size="small"
                :type="row.split ? 'warning' : 'info'"
                effect="plain"
                class="wh-tag"
              >{{ w }}</el-tag>
              <div class="split-tip" v-if="row.split">跨仓，需按仓拆单</div>
            </template>
          </el-table-column>
          <el-table-column prop="expectDate" label="需求日期" width="112" />
          <el-table-column label="状态" width="106">
            <template #default="{ row }">
              <span class="node-dot" :class="reqDot(row.status)"></span>
              <span class="node-text">{{ row.status }}</span>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="112" fixed="right">
            <template #default="{ row }">
              <el-button type="primary" link @click.stop="openIssue(row.reqNo)">发放登记</el-button>
            </template>
          </el-table-column>
          <template #empty>
            <div class="empty-block">
              <el-icon class="empty-icon"><Files /></el-icon>
              <p>没有待发放的领用申请</p>
              <span>只有「待出库 / 部分出库 / 已批准」且仍有剩余可发量的申请才会出现在这里</span>
            </div>
          </template>
        </el-table>
      </template>

      <template v-else>
        <el-table
          :data="rows"
          v-loading="loading"
          stripe
          border
          class="wk-table"
          @row-click="(row) => openVoucher(row.outboundNo)"
        >
          <el-table-column prop="outboundNo" label="出库单号" width="180">
            <template #default="{ row }">
              <el-link type="primary" :underline="false" class="no-link" @click.stop="openVoucher(row.outboundNo)">
                {{ row.outboundNo }}
              </el-link>
            </template>
          </el-table-column>
          <el-table-column label="来源申请" width="150">
            <template #default="{ row }">
              <span v-if="row.reqNo" class="mono">{{ row.reqNo }}</span>
              <span v-else class="sec-empty">未关联申请</span>
            </template>
          </el-table-column>
          <el-table-column label="类型" width="94">
            <template #default="{ row }">
              <el-tag size="small" :type="row.outboundType === '应急出库' ? 'danger' : 'primary'" effect="plain">
                {{ row.outboundType }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="warehouse" label="仓库" width="96" />
          <el-table-column prop="reqOrg" label="领用部门" min-width="112" show-overflow-tooltip />
          <el-table-column label="实发数量" width="86" align="right">
            <template #default="{ row }">
              <span class="amt">{{ row.totalQty }}</span>
            </template>
          </el-table-column>
          <el-table-column label="金额" width="98" align="right">
            <template #default="{ row }">
              <span class="amt">{{ money(row.totalAmount) }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="operator" label="经办人" width="80" />
          <el-table-column label="交付时间" width="140">
            <template #default="{ row }">
              <span class="mono small">{{ row.issuedAt || '—' }}</span>
            </template>
          </el-table-column>
          <el-table-column label="签收" width="112">
            <template #default="{ row }">
              <span class="node-dot" :class="row.signStatus === '已签收' ? 'is-ok' : 'is-idle'"></span>
              <span class="node-text">{{ row.signStatus }}</span>
              <div class="who-sub" v-if="row.signer">{{ row.signer }} {{ (row.signAt || '').slice(5, 16) }}</div>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="120" fixed="right">
            <template #default="{ row }">
              <el-button type="primary" link @click.stop="openVoucher(row.outboundNo)">凭证</el-button>
              <el-button
                v-if="row.signStatus !== '已签收'"
                type="warning"
                link
                @click.stop="openSign(row.outboundNo)"
              >签收</el-button>
            </template>
          </el-table-column>
          <template #empty>
            <div class="empty-block">
              <el-icon class="empty-icon"><Tickets /></el-icon>
              <p>{{ tab === 'sign' ? '没有待签收的出库单' : '还没有出库记录' }}</p>
              <span>{{ tab === 'sign' ? '已签收的单据仍可在「已出库」里查看凭证' : '在「待发放」里发放登记后会出现在这里' }}</span>
            </div>
          </template>
        </el-table>
      </template>
    </div>

    <!-- 发放登记 -->
    <el-dialog
      v-model="issueDlg"
      title="发放登记"
      width="1180px"
      top="3vh"
      destroy-on-close
      class="issue-dlg"
    >
      <div v-if="cur" class="is-body">
        <el-descriptions :column="4" border size="small" class="is-desc">
          <el-descriptions-item label="审批单号">
            <span class="mono">{{ cur.reqNo }}</span>
          </el-descriptions-item>
          <el-descriptions-item label="申请人">{{ cur.requisitioner || '—' }}</el-descriptions-item>
          <el-descriptions-item label="领用人">{{ cur.receiver || '—' }}</el-descriptions-item>
          <el-descriptions-item label="领用部门">{{ cur.reqOrg || '—' }}</el-descriptions-item>
          <el-descriptions-item label="作业用途" :span="2">{{ cur.useDesc || '—' }}</el-descriptions-item>
          <el-descriptions-item label="需求日期">{{ cur.expectDate || '—' }}</el-descriptions-item>
          <el-descriptions-item label="申请状态">{{ cur.status }}</el-descriptions-item>
          <el-descriptions-item label="作业地点" :span="2">
            {{ locationText(cur.lines) || '—' }}
          </el-descriptions-item>
          <el-descriptions-item label="关联计划任务">{{ cur.planTaskNo || '—' }}</el-descriptions-item>
          <el-descriptions-item label="应急">
            <el-tag v-if="cur.emergencyFlag === '是'" type="danger" size="small" effect="plain">应急出库</el-tag>
            <span v-else>否</span>
          </el-descriptions-item>
        </el-descriptions>

        <div class="is-wh">
          <span class="lbl">本次出库仓库</span>
          <el-select v-model="plan.warehouse" placeholder="选择仓库" style="width: 168px" @change="onWarehouse">
            <el-option
              v-for="c in cur.covers"
              :key="c.warehouse"
              :label="c.warehouse + '（' + c.lines.length + ' 种物资）'"
              :value="c.warehouse"
            />
          </el-select>
          <span class="wh-hint" v-if="cur.covers.length > 1">
            该申请明细分散在 {{ cur.covers.length }} 个仓库，一张出库单只对应一个仓库，请按仓拆单发放
          </span>
          <span class="wh-hint ok" v-else-if="cur.covers.length === 1">全部明细在该仓都有可用库存</span>
          <span class="wh-hint bad" v-else>该申请明细在演示数据里查不到可用库存</span>
        </div>

        <div class="sec-title">
          <span>明细与实发（核准量 / 累计已发 / 剩余可发）</span>
          <span class="muted">单件管理物资按整件发放，且必须核对实物编号</span>
        </div>
        <el-table :data="plan.lines" size="small" border class="wk-table plan-table">
          <el-table-column type="index" label="#" width="42" />
          <el-table-column label="物资" min-width="200">
            <template #default="{ row }">
              <div class="mi-name">{{ row.materialName }}</div>
              <div class="mi-code">{{ row.materialCode }}<span v-if="row.specModel"> · {{ row.specModel }}</span></div>
            </template>
          </el-table-column>
          <el-table-column label="粒度" width="92">
            <template #default="{ row }">
              <el-tag size="small" :type="row.granularity === '单件管理' ? 'warning' : 'info'" effect="plain">
                {{ row.granularity }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="核准量" width="84" align="right">
            <template #default="{ row }">{{ row.approvedQty }} {{ row.unit }}</template>
          </el-table-column>
          <el-table-column label="累计已发" width="84" align="right">
            <template #default="{ row }">{{ row.issuedQty }}</template>
          </el-table-column>
          <el-table-column label="剩余可发" width="90" align="right">
            <template #default="{ row }">
              <span class="amt">{{ row.remaining }}</span>
            </template>
          </el-table-column>
          <el-table-column label="本次实发" width="96" align="right">
            <template #default="{ row }">
              <span :class="['amt', lineQty(row) > row.remaining ? 'bad' : '']">{{ lineQty(row) }}</span>
            </template>
          </el-table-column>
          <el-table-column label="批次" min-width="210">
            <template #default="{ row }">
              <div v-if="!row.alloc.length" class="sec-empty">未选择批次</div>
              <div v-for="a in row.alloc" :key="a.batchNo" class="alloc-chip">
                <span class="mono">{{ a.batchNo }}</span>
                <span class="ac-loc">{{ a.location }}</span>
                <span class="ac-qty">{{ a.qty }} {{ row.unit }}</span>
                <span v-if="a.instances && a.instances.length" class="ac-inst">实物 {{ a.instances.length }} 件</span>
              </div>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="212" fixed="right">
            <template #default="{ row }">
              <el-button
                type="primary"
                link
                :disabled="!plan.warehouse || !row.coverQty"
                @click="openPick(row)"
              >选择批次</el-button>
              <el-button
                v-if="row.granularity === '单件管理' && row.alloc.length"
                type="warning"
                link
                @click="openInstance(row)"
              >核对实物</el-button>
              <el-button v-if="row.alloc.length" link @click="clearLine(row)">清空</el-button>
            </template>
          </el-table-column>
        </el-table>

        <div class="plan-foot">
          <span class="pf-item">本次实发合计 <b>{{ planTotals.qty }}</b></span>
          <span class="pf-item">预计金额 <b>{{ money(planTotals.amount) }}</b></span>
          <span class="pf-item">领用人 <b>{{ cur.receiver || cur.requisitioner || '—' }}</b></span>
          <span class="pf-item">去向 <b>{{ locationText(plan.lines) || '见明细行' }}</b></span>
        </div>

        <div v-if="showErrors && planErrors.length" class="err-box">
          <div class="eb-title">提交前请先处理：</div>
          <div v-for="(e, i) in planErrors" :key="i" class="eb-line">· {{ e.text }}</div>
        </div>
        <div v-if="planStale.length" class="stale-box">
          <div class="sb-title">可用库存已变化（其他操作先扣减了同批次库存），请确认后重新提交：</div>
          <div v-for="(s, i) in planStale" :key="i" class="sb-line">
            · 第 {{ s.line }} 行 {{ s.materialName }} 批次 {{ s.batchNo }}：选择时 {{ s.before }}{{ s.unit }}，现在 {{ s.now }}{{ s.unit }}
          </div>
          <el-button link type="primary" @click="refreshStock">按最新库存刷新本页填写</el-button>
        </div>
      </div>

      <template #footer>
        <span class="dlg-foot-note">确认后库存、批次结余与出库流水同时生效；同一申请可多次发放，剩余待发量保留</span>
        <el-button @click="issueDlg = false">取消</el-button>
        <el-button type="primary" :loading="issuing" @click="openPreview">提交前预览</el-button>
      </template>
    </el-dialog>

    <!-- 选择批次 -->
    <el-dialog v-model="pickDlg" :title="'选择批次 · ' + picking.materialName" width="900px" top="6vh" destroy-on-close>
      <div class="pick-head">
        <span>仓库 <b>{{ plan.warehouse }}</b></span>
        <span>剩余可发 <b>{{ picking.remaining }} {{ picking.unit }}</b></span>
        <span v-if="picking.granularity === '单件管理'" class="pick-warn">
          单件管理：实发量必须是整数，且每个批次都要核对相应数量的实物编号
        </span>
        <span v-else class="muted">按近效期先出排序，可用量以当前库存为准</span>
      </div>
      <el-table :data="pickRows" size="small" border class="wk-table">
        <el-table-column prop="batchNo" label="批次号" min-width="168">
          <template #default="{ row }"><span class="mono">{{ row.batchNo }}</span></template>
        </el-table-column>
        <el-table-column prop="location" label="库位" width="118" />
        <el-table-column label="可用量" width="92" align="right">
          <template #default="{ row }">{{ row.available }}</template>
        </el-table-column>
        <el-table-column label="有效期" width="112">
          <template #default="{ row }">{{ row.expiryDate || '—' }}</template>
        </el-table-column>
        <el-table-column label="质量状态" width="118">
          <template #default="{ row }">
            <el-tag size="small" :type="qualityType(row.quality.tone)" effect="plain">{{ row.quality.text }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="已登记实物" width="104" align="right">
          <template #default="{ row }">
            <span v-if="picking.granularity === '单件管理'">{{ row.instances }} 件</span>
            <span v-else class="sec-empty">—</span>
          </template>
        </el-table-column>
        <el-table-column label="本批实发" width="150">
          <template #default="{ row }">
            <el-input-number
              v-model="pickQty[row.batchNo]"
              :min="0"
              :max="pickMax(row)"
              :step="picking.granularity === '单件管理' ? 1 : 0.01"
              :precision="picking.granularity === '单件管理' ? 0 : 2"
              size="small"
              controls-position="right"
              style="width: 128px"
            />
          </template>
        </el-table-column>
        <template #empty>
          <div class="empty-block">
            <el-icon class="empty-icon"><Box /></el-icon>
            <p>该仓库没有可用批次</p>
            <span>请换一个仓库，或先由入库 / 盘点把库存补进来</span>
          </div>
        </template>
      </el-table>
      <div v-if="pickError" class="err-box">
        <div class="eb-line">{{ pickError }}</div>
      </div>
      <template #footer>
        <span class="dlg-foot-note">批次合计不能超过该行剩余可发量</span>
        <el-button @click="pickDlg = false">取消</el-button>
        <el-button type="primary" @click="confirmPick">确定</el-button>
      </template>
    </el-dialog>

    <!-- 核对实物编号 -->
    <el-dialog v-model="instDlg" title="核对实物编号" width="720px" top="8vh" destroy-on-close>
      <div class="pick-head">
        <span>物资 <b>{{ instLine ? instLine.materialName : '' }}</b></span>
        <span>批次 <b class="mono">{{ instLine ? instLine.batchNo : '' }}</b></span>
        <span>实发 <b>{{ instLine ? instLine.qty : 0 }}</b> 件</span>
        <span class="pick-warn">已核对 {{ instPicked.length }} / {{ instLine ? instLine.qty : 0 }} 件</span>
      </div>
      <el-checkbox-group v-model="instPicked" class="inst-grid">
        <el-checkbox v-for="x in instRows" :key="x.instanceCode" :label="x.instanceCode" border class="inst-item">
          <span class="mono">{{ x.instanceCode }}</span>
          <span class="ii-loc">{{ x.location || '—' }}</span>
        </el-checkbox>
      </el-checkbox-group>
      <div v-if="!instRows.length" class="sec-empty">该批次没有在库实物编号，无法按件发放</div>
      <div v-else class="dlg-note">
        只列出本批次当前在库的实物编号。演示数据里每个单件物资只登记了少量实物，登记件数少于核准量时只能按已登记件数发放。
      </div>
      <template #footer>
        <el-button @click="instDlg = false">取消</el-button>
        <el-button type="primary" @click="confirmInstance">确定核对</el-button>
      </template>
    </el-dialog>

    <!-- 提交前预览 -->
    <el-dialog v-model="previewDlg" title="提交前预览" width="880px" top="6vh">
      <div v-if="previewData" class="pv-body">
        <el-descriptions :column="3" border size="small">
          <el-descriptions-item label="来源申请"><span class="mono">{{ previewData.reqNo }}</span></el-descriptions-item>
          <el-descriptions-item label="出库仓库">{{ previewData.warehouse }}</el-descriptions-item>
          <el-descriptions-item label="领用人">{{ previewData.receiver || '—' }}</el-descriptions-item>
          <el-descriptions-item label="实发合计">{{ previewData.totals.qty }}</el-descriptions-item>
          <el-descriptions-item label="预计金额">{{ money(previewData.totals.amount) }}</el-descriptions-item>
          <el-descriptions-item label="去向">{{ previewData.locations || '见明细行' }}</el-descriptions-item>
        </el-descriptions>
        <el-table :data="previewData.rows" size="small" border class="wk-table pv-table">
          <el-table-column label="物资" min-width="180">
            <template #default="{ row }">
              <div class="mi-name">{{ row.materialName }}</div>
              <div class="mi-code">{{ row.materialCode }}</div>
            </template>
          </el-table-column>
          <el-table-column prop="batchNo" label="批次号" min-width="160">
            <template #default="{ row }"><span class="mono">{{ row.batchNo }}</span></template>
          </el-table-column>
          <el-table-column prop="location" label="库位" width="112" />
          <el-table-column label="本次实发" width="96" align="right">
            <template #default="{ row }">{{ row.qty }} {{ row.unit }}</template>
          </el-table-column>
          <el-table-column label="扣减前可用" width="100" align="right">
            <template #default="{ row }">{{ row.before }}</template>
          </el-table-column>
          <el-table-column label="预计剩余" width="100" align="right">
            <template #default="{ row }">
              <span class="amt">{{ row.after }}</span>
            </template>
          </el-table-column>
          <el-table-column label="实物" width="82" align="right">
            <template #default="{ row }">
              <span v-if="row.instances.length">{{ row.instances.length }} 件</span>
              <span v-else class="sec-empty">—</span>
            </template>
          </el-table-column>
        </el-table>
        <div class="dlg-note">确认后：库存余额 −{{ previewData.totals.qty }}、对应批次结余同步扣减、生成出库流水与出库单 {{ previewNo }}。</div>
      </div>
      <template #footer>
        <el-button @click="previewDlg = false">返回修改</el-button>
        <el-button type="primary" :loading="issuing" @click="submitIssue">确认发放</el-button>
      </template>
    </el-dialog>

    <!-- 凭证 -->
    <el-dialog v-model="voucherDlg" title="出库凭证" width="960px" top="5vh" class="voucher-dlg">
      <div v-if="voucher" class="vc-body">
        <div class="vc-head">
          <div>
            <div class="vc-no mono">{{ voucher.outboundNo }}</div>
            <div class="vc-sub">
              {{ voucher.outboundType }} · {{ voucher.warehouse }} · 交付 {{ voucher.issuedAt }}
            </div>
          </div>
          <div class="vc-tags">
            <el-tag size="small" :type="voucher.status === '已签收' ? 'success' : 'primary'" effect="plain">{{ voucher.status }}</el-tag>
            <el-tag size="small" :type="voucher.signStatus === '已签收' ? 'success' : 'warning'" effect="plain">
              签收 {{ voucher.signStatus }}
            </el-tag>
            <el-tag v-if="voucher.emergencyFlag === '是'" type="danger" size="small" effect="plain">应急</el-tag>
          </div>
        </div>

        <div class="dw-body">
          <div class="dw-left">
            <div class="dw-sec">
              <div class="ds-title">基本信息</div>
              <el-descriptions :column="2" border size="small">
                <el-descriptions-item label="来源申请">
                  <span v-if="voucher.reqNo" class="mono">{{ voucher.reqNo }}</span>
                  <span v-else class="sec-empty">演示数据未关联申请</span>
                </el-descriptions-item>
                <el-descriptions-item label="领用部门">{{ voucher.reqOrg || '—' }}</el-descriptions-item>
                <el-descriptions-item label="领用人">{{ voucher.requisitioner || '—' }}</el-descriptions-item>
                <el-descriptions-item label="经办人">{{ voucher.operator || '—' }}</el-descriptions-item>
                <el-descriptions-item label="实发数量">{{ voucher.totalQty }}</el-descriptions-item>
                <el-descriptions-item label="金额">{{ money(voucher.totalAmount) }}</el-descriptions-item>
                <el-descriptions-item label="实发批次" :span="2">
                  <span v-if="voucher.batches.length">
                    {{ voucher.batches.map((b) => b.batchNo + '（' + b.qty + '）').join('、') }}
                  </span>
                  <span v-else class="sec-empty">种子出库单只存单头，未存明细批次</span>
                </el-descriptions-item>
                <el-descriptions-item label="领用去向" :span="2">{{ destinationOf(voucher) }}</el-descriptions-item>
              </el-descriptions>
            </div>

            <div class="dw-sec">
              <div class="ds-title">发放明细</div>
              <div v-if="voucher.missingLines" class="dlg-note">
                该单据来自演示种子数据，库里只保存了单头（品项数 {{ voucher.itemCount }}、数量 {{ voucher.totalQty }}），没有出库明细行，因此无法逐批展示与逐行签收；签收按单头合计登记。
              </div>
              <el-table v-else :data="voucher.lines" size="small" border class="wk-table">
                <el-table-column label="物资" min-width="170">
                  <template #default="{ row }">
                    <div class="mi-name">{{ row.materialName }}</div>
                    <div class="mi-code">{{ row.materialCode }}</div>
                  </template>
                </el-table-column>
                <el-table-column prop="batchNo" label="批次号" min-width="158">
                  <template #default="{ row }"><span class="mono">{{ row.batchNo }}</span></template>
                </el-table-column>
                <el-table-column prop="location" label="库位" width="106" />
                <el-table-column label="实发" width="86" align="right">
                  <template #default="{ row }">{{ row.qty }} {{ row.unit }}</template>
                </el-table-column>
                <el-table-column label="金额" width="92" align="right">
                  <template #default="{ row }">{{ money(row.amount) }}</template>
                </el-table-column>
                <el-table-column label="实物编号" min-width="150">
                  <template #default="{ row }">
                    <span v-if="row.instances && row.instances.length" class="mono small">{{ row.instances.join('、') }}</span>
                    <span v-else class="sec-empty">—</span>
                  </template>
                </el-table-column>
              </el-table>
            </div>

            <div class="dw-sec" v-if="voucher.diffRecords.length">
              <div class="ds-title">差异处理记录</div>
              <div v-for="d in voucher.diffRecords" :key="d.diffNo" class="diff-row">
                <div class="dr-top">
                  <span class="mono">{{ d.diffNo }}</span>
                  <el-tag size="small" :type="d.diffType === '退回' ? 'warning' : 'danger'" effect="plain">{{ d.diffType }}</el-tag>
                  <span class="dr-qty">{{ d.qty }}{{ d.unit || '' }}</span>
                  <span class="dr-material">{{ d.materialName }}</span>
                  <el-tag size="small" type="info" effect="plain">{{ d.status }}</el-tag>
                </div>
                <div class="dr-reason">原因：{{ d.reason }}</div>
                <div class="dr-note" v-if="d.reversedNote">{{ d.reversedNote }}</div>
              </div>
            </div>
          </div>

          <div class="dw-right">
            <div class="dw-sec">
              <div class="ds-title">发放轨迹</div>
              <div class="tl">
                <div v-for="(t, i) in voucher.timeline" :key="i" class="tl-item">
                  <div class="tl-dot" :class="tlDot(t.action)"></div>
                  <div class="tl-top">
                    <span class="tl-stage">{{ t.stage }}</span>
                    <span class="tl-action" :class="tlClass(t.action)">{{ t.action }}</span>
                  </div>
                  <div class="tl-meta">{{ t.operator }} · {{ t.at }}</div>
                  <div class="tl-comment" v-if="t.comment">{{ t.comment }}</div>
                </div>
                <div v-if="!voucher.timeline.length" class="sec-empty">种子单据没有发放轨迹；在本页发放的单据会记录登记、落账与签收</div>
              </div>
            </div>
            <div class="dw-sec">
              <div class="ds-title">库存流水</div>
              <div v-if="voucher.flows.length">
                <div v-for="fl in voucher.flows" :key="fl.flowNo" class="flow-row">
                  <div class="fr-line">
                    <span class="fr-name">{{ fl.materialName || fl.materialCode }}</span>
                    <span class="fr-chg" :class="num(fl.changeQty) < 0 ? 'minus' : 'plus'">{{ fl.changeQty }}</span>
                  </div>
                  <div class="fr-line">
                    <span class="mono small">{{ fl.flowNo }}</span>
                    <span class="fr-meta">{{ fl.warehouse }} · {{ fl.opAt }}</span>
                  </div>
                </div>
              </div>
              <div v-else class="sec-empty">没有匹配到库存流水（种子出库单多数未生成流水）</div>
            </div>
            <div class="dw-sec" v-if="voucher.signature">
              <div class="ds-title">签收</div>
              <div class="sign-line">签收人：{{ voucher.signature.signer }}</div>
              <div class="sign-line">签收时间：{{ voucher.signature.signAt }}</div>
              <div class="sign-line">实收：{{ voucher.signature.received }}</div>
              <div class="sign-line" v-if="voucher.signature.note">备注：{{ voucher.signature.note }}</div>
            </div>
          </div>
        </div>
      </div>
      <template #footer>
        <el-button @click="printVoucher">
          <el-icon><Printer /></el-icon>打印凭证
        </el-button>
        <el-button plain @click="noticeDlg = true">发放通知</el-button>
        <el-button
          v-if="voucher && voucher.signStatus !== '已签收'"
          type="warning"
          @click="openSign(voucher.outboundNo)"
        >签收登记</el-button>
        <el-button type="primary" @click="voucherDlg = false">关闭</el-button>
      </template>
    </el-dialog>

    <!-- 发放通知 -->
    <el-dialog v-model="noticeDlg" title="发放通知" width="620px">
      <div v-if="voucher" class="notice">
        <div class="notice-title">养护物资发放通知</div>
        <div class="notice-line">来源申请：{{ voucher.reqNo || '未关联' }}</div>
        <div class="notice-line">领用单位：{{ voucher.reqOrg || '—' }}　领用人：{{ voucher.requisitioner || '—' }}</div>
        <div class="notice-line">出库仓库：{{ voucher.warehouse }}</div>
        <div class="notice-line">实发数量：{{ voucher.totalQty }}　出库单号：{{ voucher.outboundNo }}</div>
        <div class="notice-line">领用去向：{{ destinationOf(voucher) }}</div>
        <div class="notice-line">交付时间：{{ voucher.issuedAt }}　经办人：{{ voucher.operator }}</div>
        <div class="notice-line muted">请领用人核对数量与实物编号后签收；短收、错发或退回请在签收时登记差异原因。</div>
      </div>
      <template #footer>
        <el-button @click="noticeDlg = false">关闭</el-button>
        <el-button type="primary" @click="printVoucher">打印</el-button>
      </template>
    </el-dialog>

    <!-- 签收 -->
    <el-dialog v-model="signDlg" title="签收登记" width="920px" top="6vh" destroy-on-close>
      <div v-if="voucher" class="sign-body">
        <el-descriptions :column="3" border size="small">
          <el-descriptions-item label="出库单号"><span class="mono">{{ voucher.outboundNo }}</span></el-descriptions-item>
          <el-descriptions-item label="仓库">{{ voucher.warehouse }}</el-descriptions-item>
          <el-descriptions-item label="凭证实发">{{ voucher.totalQty }}</el-descriptions-item>
        </el-descriptions>

        <div v-if="voucher.missingLines" class="dlg-note">
          该单是演示种子单，库里没有出库明细，只能按单头合计登记收到数；短收 / 错发 / 退回的差异会单独留处理记录。
        </div>

        <el-table v-if="!voucher.missingLines" :data="signForm.lines" size="small" border class="wk-table sign-table">
          <el-table-column label="物资" min-width="160">
            <template #default="{ row }">
              <div class="mi-name">{{ row.materialName }}</div>
              <div class="mi-code">{{ row.materialCode }}</div>
            </template>
          </el-table-column>
          <el-table-column prop="batchNo" label="批次号" min-width="150">
            <template #default="{ row }"><span class="mono">{{ row.batchNo }}</span></template>
          </el-table-column>
          <el-table-column label="实发" width="86" align="right">
            <template #default="{ row }">{{ row.qty }} {{ row.unit }}</template>
          </el-table-column>
          <el-table-column label="收到数" width="132">
            <template #default="{ row }">
              <el-input-number v-model="row.receivedQty" :min="0" :max="row.qty" :precision="2" size="small" style="width: 112px" />
            </template>
          </el-table-column>
          <el-table-column label="差异" width="112">
            <template #default="{ row }">
              <el-select v-model="row.diffType" placeholder="无差异" clearable size="small" style="width: 96px">
                <el-option v-for="d in DIFF_OPTIONS" :key="d" :label="d" :value="d" />
              </el-select>
            </template>
          </el-table-column>
          <el-table-column label="差异原因" min-width="180">
            <template #default="{ row }">
              <el-input v-model="row.diffReason" size="small" placeholder="有差异必填" :disabled="!row.diffType && row.receivedQty === row.qty" />
            </template>
          </el-table-column>
        </el-table>

        <div v-else class="sign-total">
          <span class="lbl">收到总数</span>
          <el-input-number v-model="signForm.receivedTotal" :min="0" :max="num(voucher.totalQty)" :step="0.1" size="small" style="width: 140px" />
          <el-select v-model="signForm.diffType" placeholder="无差异" clearable size="small" style="width: 112px">
            <el-option v-for="d in DIFF_OPTIONS" :key="d" :label="d" :value="d" />
          </el-select>
          <el-input v-model="signForm.diffReason" size="small" placeholder="有差异必填原因" style="width: 260px" />
        </div>

        <div class="sign-meta">
          <span class="lbl">签收人</span>
          <el-input v-model="signForm.signer" size="small" style="width: 150px" />
          <span class="lbl">备注</span>
          <el-input v-model="signForm.note" size="small" style="width: 300px" placeholder="选填，例如实物已按编号清点" />
        </div>
        <div class="dlg-note">
          差异类型「退回」：填了批次的行在签收后由系统生成反向退库流水并回补库存与批次结余，历史凭证数量不改；种子单没有批次，退回只登记差异，实物需按入库流程另行回补。
        </div>
      </div>
      <template #footer>
        <el-button @click="signDlg = false">取消</el-button>
        <el-button type="primary" :loading="signing" @click="doSign">确认签收</el-button>
      </template>
    </el-dialog>

    <!-- 打印区 -->
    <div class="print-sheet" v-if="voucher">
      <div class="ps-title">养护物资出库凭证</div>
      <div class="ps-no">出库单号：{{ voucher.outboundNo }}</div>
      <div class="ps-row">来源申请：{{ voucher.reqNo || '未关联' }}　出库类型：{{ voucher.outboundType }}</div>
      <div class="ps-row">领用部门：{{ voucher.reqOrg || '—' }}　领用人：{{ voucher.requisitioner || '—' }}</div>
      <div class="ps-row">出库仓库：{{ voucher.warehouse }}　交付时间：{{ voucher.issuedAt }}</div>
      <div class="ps-row">实发数量：{{ voucher.totalQty }}　金额：{{ money(voucher.totalAmount) }}　经办人：{{ voucher.operator }}</div>
      <div class="ps-row">领用去向：{{ destinationOf(voucher) }}</div>
      <table class="ps-table">
        <thead>
          <tr><th>物资</th><th>批次号</th><th>库位</th><th>实发</th><th>实物编号</th></tr>
        </thead>
        <tbody>
          <tr v-if="voucher.missingLines"><td colspan="5">种子出库单未存明细，按单头数量 {{ voucher.totalQty }} 计。</td></tr>
          <tr v-for="l in voucher.lines" :key="l.batchNo + l.materialCode">
            <td>{{ l.materialName }}</td>
            <td>{{ l.batchNo }}</td>
            <td>{{ l.location }}</td>
            <td>{{ l.qty }} {{ l.unit }}</td>
            <td>{{ (l.instances || []).join('、') || '—' }}</td>
          </tr>
        </tbody>
      </table>
      <div class="ps-sign">领用人签收：____________　经办人：____________　日期：____________</div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { useRoute } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import * as M from '../mock/mat-issue'

const { TAB_TITLE, TAB_HINT, DIFF_OPTIONS, num, money } = M

const route = useRoute()
const loading = ref(false)
const dataError = ref('')
const tab = ref('pending')
const rows = ref([])
const cnt = reactive({ pending: 0, issued: 0, sign: 0 })
const f = reactive({ warehouse: '', org: '', reqNo: '', from: '', to: '' })
const range = ref([])
const orgOpts = ref([])
const whOpts = ref([])
const can = ref({ issue: false, sign: false })

/* 发放登记 */
const issueDlg = ref(false)
const cur = ref(null)
const plan = reactive({ warehouse: '', lines: [], remark: '' })
const planErrors = ref([])
const planStale = ref([])
const planTotals = ref({ qty: 0, amount: 0 })
const issuing = ref(false)
const submitKey = ref('')
const previewDlg = ref(false)
const previewData = ref(null)
const previewNo = ref('')

/* 批次 / 实物 */
const pickDlg = ref(false)
const pickLine = ref(null)
const pickRows = ref([])
const pickQty = reactive({})
const pickError = ref('')
const picking = reactive({ materialCode: '', materialName: '', unit: '', granularity: '', remaining: 0 })
const instDlg = ref(false)
const instLine = ref(null)
const instRows = ref([])
const instPicked = ref([])

/* 凭证 / 签收 */
const voucherDlg = ref(false)
const voucher = ref(null)
const noticeDlg = ref(false)
const signDlg = ref(false)
const signing = ref(false)
const signForm = reactive({ signer: '', note: '', receivedTotal: null, diffType: '', diffReason: '', lines: [] })

const showErrors = computed(() =>
  plan.lines.some((l) => (l.alloc || []).some((a) => num(a.qty) > 0)))

function filterPayload() {
  return { warehouse: f.warehouse, org: f.org, reqNo: f.reqNo, from: f.from, to: f.to }
}

async function reload() {
  loading.value = true
  try {
    await M.ensureLoaded()
    dataError.value = M._state.error || ''
    can.value = M.permissions()
    orgOpts.value = M.orgs()
    whOpts.value = M.warehouses()
    const fp = filterPayload()
    rows.value = M.tabRows(tab.value, fp)
    const c = M.counts(fp)
    cnt.pending = c.pending
    cnt.issued = c.issued
    cnt.sign = c.sign
  } finally {
    loading.value = false
  }
}

function onTab() {
  reload()
}

function onRange(v) {
  f.from = (v && v[0]) || ''
  f.to = (v && v[1]) || ''
  reload()
}

function resetFilters() {
  f.warehouse = ''
  f.org = ''
  f.reqNo = ''
  f.from = ''
  f.to = ''
  range.value = []
  reload()
}

/* ------------------------------------------------------------------ 发放 */

function locationText(lines) {
  const list = (lines || []).map((l) => l.useLocation).filter((v, i, arr) => v && arr.indexOf(v) === i)
  return list.join(' / ')
}

function reqDot(status) {
  if (status === '部分出库') return 'is-run'
  if (status === '待出库' || status === '已批准') return 'is-ok'
  return 'is-idle'
}

function lineQty(row) {
  return M.r2((row.alloc || []).reduce((s, a) => s + num(a.qty), 0))
}

function coverQtyOf(code) {
  if (!plan.warehouse) return 0
  return M.stockAvailable(code, plan.warehouse)
}

async function openIssue(reqNo) {
  await M.ensureLoaded()
  const d = M.reqDetail(reqNo)
  if (!d.reqNo) return
  cur.value = d
  plan.warehouse = d.covers.length ? d.covers[0].warehouse : ''
  plan.remark = ''
  plan.lines = d.lines.map((l) => ({
    materialCode: l.materialCode,
    materialName: l.materialName,
    specModel: l.specModel,
    unit: l.unit,
    granularity: l.granularity,
    approvedQty: l.approvedQty,
    issuedQty: l.issuedQty,
    remaining: l.remaining,
    useLocation: l.useLocation,
    alloc: [],
    coverQty: coverQtyOf(l.materialCode)
  }))
  planErrors.value = []
  planStale.value = []
  planTotals.value = { qty: 0, amount: 0 }
  submitKey.value = M.newSubmitKey('ISSUE')
  issueDlg.value = true
  revalidate()
}

function onWarehouse() {
  plan.lines.forEach((l) => {
    const keep = (l.alloc || []).filter((a) => {
      const opt = M.stockOptions(l.materialCode, plan.warehouse).find((o) => o.batchNo === a.batchNo)
      if (!opt) return false
      a.available = opt.available
      a.location = opt.location
      return true
    })
    if (keep.length !== l.alloc.length) ElMessage.warning(l.materialName + ' 有批次不在当前仓库，已从本次发放中移除')
    l.alloc = keep
    l.coverQty = coverQtyOf(l.materialCode)
  })
  revalidate()
}

function payload() {
  return {
    reqNo: cur.value ? cur.value.reqNo : '',
    warehouse: plan.warehouse,
    receiver: cur.value ? (cur.value.receiver || cur.value.requisitioner) : '',
    lines: plan.lines
      .filter((l) => (l.alloc || []).some((a) => num(a.qty) > 0))
      .map((l) => ({
        materialCode: l.materialCode,
        materialName: l.materialName,
        unit: l.unit,
        useLocation: l.useLocation,
        alloc: (l.alloc || []).filter((a) => num(a.qty) > 0).map((a) => ({
          batchNo: a.batchNo,
          location: a.location,
          qty: num(a.qty),
          available: a.available,
          price: a.price,
          quality: a.quality,
          instances: (a.instances || []).slice()
        }))
      }))
  }
}

function revalidate() {
  const c = M.checkIssue(payload())
  planErrors.value = c.errors
  planStale.value = c.stale
  planTotals.value = c.totals
  return c
}

function openPick(row) {
  pickLine.value = row
  picking.materialCode = row.materialCode
  picking.materialName = row.materialName
  picking.unit = row.unit
  picking.granularity = row.granularity
  picking.remaining = row.remaining
  pickRows.value = M.stockOptions(row.materialCode, plan.warehouse)
  Object.keys(pickQty).forEach((k) => delete pickQty[k])
  ;(row.alloc || []).forEach((a) => { pickQty[a.batchNo] = num(a.qty) })
  pickError.value = ''
  pickDlg.value = true
}

function pickMax(row) {
  if (picking.granularity === '单件管理') return Math.min(row.available, row.instances)
  return row.available
}

function confirmPick() {
  const chosen = pickRows.value.filter((r) => num(pickQty[r.batchNo]) > 0)
  if (!chosen.length) {
    pickError.value = '请至少为一个批次填写实发量'
    return
  }
  const total = M.r2(chosen.reduce((s, r) => s + num(pickQty[r.batchNo]), 0))
  if (total > picking.remaining + 0.0001) {
    pickError.value = '本行批次合计 ' + total + picking.unit + '，超过剩余可发 ' + picking.remaining + picking.unit
    return
  }
  if (picking.granularity === '单件管理' && Math.abs(total - Math.round(total)) > 0.0001) {
    pickError.value = '单件管理物资必须按整件填写实发量'
    return
  }
  const row = pickLine.value
  const prev = {}
  ;(row.alloc || []).forEach((a) => { prev[a.batchNo] = a })
  row.alloc = chosen.map((r) => {
    const qty = num(pickQty[r.batchNo])
    const old = prev[r.batchNo]
    return {
      batchNo: r.batchNo,
      location: r.location,
      qty,
      available: r.available,
      price: r.price,
      quality: r.quality,
      instances: old && num(old.qty) === qty ? (old.instances || []).slice() : []
    }
  })
  row.coverQty = coverQtyOf(row.materialCode)
  pickDlg.value = false
  revalidate()
  if (picking.granularity === '单件管理') {
    ElMessage.info('请在明细行点「核对实物」，为每个批次勾选与实发量相同数量的实物编号')
  }
}

function clearLine(row) {
  row.alloc = []
  revalidate()
}

function openInstance(row) {
  instLine.value = null
  instRows.value = []
  instPicked.value = []
  // 单件管理：按批次逐个核对，这里先处理第一个未核对的批次
  const pending = (row.alloc || []).find((a) => (a.instances || []).length !== num(a.qty))
  if (!pending) {
    ElMessage.success('该行实物编号已核对完成')
    return
  }
  instLine.value = pending
  instRows.value = M.inStockInstances(row.materialCode, pending.batchNo, plan.warehouse)
  instPicked.value = (pending.instances || []).slice()
  instDlg.value = true
}

function confirmInstance() {
  const qty = Math.round(num(instLine.value.qty))
  if (instPicked.value.length !== qty) {
    ElMessage.error('实发 ' + qty + ' 件，需要勾选 ' + qty + ' 个实物编号，当前 ' + instPicked.value.length + ' 个')
    return
  }
  instLine.value.instances = instPicked.value.slice()
  instDlg.value = false
  revalidate()
}

function openPreview() {
  const c = revalidate()
  if (c.stale.length) {
    ElMessage.warning('可用库存已变化，请先按最新库存刷新')
    return
  }
  if (!c.ok) {
    ElMessage.warning(c.errors[0] ? c.errors[0].text : '请先补全发放信息')
    return
  }
  previewNo.value = '（提交后生成）'
  previewData.value = {
    reqNo: c.lines.length ? payload().reqNo : '',
    warehouse: plan.warehouse,
    receiver: payload().receiver,
    totals: c.totals,
    locations: locationText(plan.lines) || '见明细行',
    rows: c.lines.flatMap((l) =>
      l.allocs.map((a) => ({
        materialCode: l.materialCode,
        materialName: l.materialName,
        batchNo: a.batchNo,
        location: a.location,
        unit: l.unit,
        qty: a.qty,
        before: a.availableBefore,
        after: a.availableAfter,
        instances: a.instances
      })))
  }
  previewDlg.value = true
}

function submitIssue() {
  issuing.value = true
  const res = M.confirmIssue(payload(), submitKey.value)
  issuing.value = false
  if (!res.ok) {
    if (res.stale && res.stale.length) {
      planStale.value = res.stale
      ElMessage.warning('可用库存已变化，已列出受影响行，请核对后重新提交')
      return
    }
    const first = (res.errors || [])[0]
    ElMessage.error(first ? first.text : '发放失败')
    revalidate()
    return
  }
  previewDlg.value = false
  issueDlg.value = false
  reload()
  voucher.value = res.voucher
  voucherDlg.value = true
  ElMessage.success(res.duplicate ? '本次提交已处理过，显示原出库凭证 ' + res.voucherNo : '发放完成，出库单 ' + res.voucherNo)
}

function refreshStock() {
  plan.lines.forEach((l) => {
    ;(l.alloc || []).forEach((a) => {
      const opt = M.stockOptions(l.materialCode, plan.warehouse).find((o) => o.batchNo === a.batchNo)
      a.available = opt ? opt.available : 0
      a.location = opt ? opt.location : a.location
      a.quality = opt ? opt.quality : a.quality
    })
    l.coverQty = coverQtyOf(l.materialCode)
  })
  revalidate()
  ElMessage.success('已按最新库存刷新可用量，其他填写保留')
}

/* ------------------------------------------------------------------ 凭证 */

function qualityType(tone) {
  if (tone === 'danger') return 'danger'
  if (tone === 'warn') return 'warning'
  return 'success'
}

function destinationOf(v) {
  const fromLines = (v.lines || []).map((l) => l.useLocation).filter(Boolean)
  const list = fromLines.filter((x, i, arr) => arr.indexOf(x) === i)
  if (list.length) return list.join(' / ')
  if (v.reqNo) {
    const d = M.reqDetail(v.reqNo)
    const ls = d.lines.map((l) => l.useLocation).filter(Boolean)
    return ls.filter((x, i, arr) => arr.indexOf(x) === i).join(' / ') || '—'
  }
  return '—'
}

function tlDot(action) {
  if (/退回|终止|差异/.test(action)) return 'is-danger'
  if (/签收|完成|已生效/.test(action)) return 'is-ok'
  if (/登记|出库/.test(action)) return 'is-run'
  return ''
}

function tlClass(action) {
  return tlDot(action)
}

function openVoucher(outboundNo) {
  const v = M.voucherOf(outboundNo)
  if (!v) {
    ElMessage.warning('出库单不存在：' + outboundNo)
    return
  }
  voucher.value = v
  voucherDlg.value = true
}

function printVoucher() {
  window.print()
}

function openSign(outboundNo) {
  const v = M.voucherOf(outboundNo)
  if (!v) return
  if (v.signStatus === '已签收') {
    ElMessage.info('该出库单已签收，历史凭证与签收记录不再改动')
    return
  }
  voucher.value = v
  signForm.signer = M.me().name
  signForm.note = ''
  signForm.diffType = ''
  signForm.diffReason = ''
  signForm.receivedTotal = v.missingLines ? num(v.totalQty) : null
  signForm.lines = v.lines.map((l) => ({
    materialCode: l.materialCode,
    materialName: l.materialName,
    batchNo: l.batchNo,
    unit: l.unit,
    qty: num(l.qty),
    receivedQty: num(l.qty),
    diffType: '',
    diffReason: ''
  }))
  signDlg.value = true
}

function doSign() {
  const v = voucher.value
  if (!v) return
  const p = {
    signer: signForm.signer,
    note: signForm.note,
    receivedTotal: signForm.receivedTotal,
    diffType: signForm.diffType,
    diffReason: signForm.diffReason,
    lines: signForm.lines.map((l) => ({
      receivedQty: l.receivedQty,
      diffType: l.diffType,
      diffReason: l.diffReason
    }))
  }
  signing.value = true
  const res = M.signIn(v.outboundNo, p, M.newSubmitKey('SIGN'))
  signing.value = false
  if (!res.ok) {
    ElMessage.error(res.error || ((res.errors || [])[0] || {}).text || '签收失败')
    return
  }
  signDlg.value = false
  reload()
  voucher.value = res.voucher
  voucherDlg.value = true
  if (res.diffs && res.diffs.length) {
    ElMessage.warning('签收完成，已登记 ' + res.diffs.length + ' 条差异处理记录')
  } else {
    ElMessage.success('签收完成，数量一致')
  }
}

onMounted(async () => {
  await reload()
  const q = route.query || {}
  if (q.req) {
    tab.value = 'pending'
    f.reqNo = String(q.req)
    await reload()
  } else if (q.outbound) {
    tab.value = 'issued'
    f.reqNo = String(q.outbound)
    await reload()
    openVoucher(String(q.outbound))
  }
})
</script>

<style scoped>
.page-wrap { padding: 16px 18px 24px; }
.crumb { margin-bottom: 10px; }
.page-head { display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: 12px; }
.page-head h3 { margin: 0 0 4px; font-size: 20px; color: #1e2b3c; }
.ph-main .sub { font-size: 12px; color: #6b7686; max-width: 900px; line-height: 1.7; }
.data-warn { color: #c4561e; }
.filter-panel { padding: 4px 14px 12px; margin-bottom: 12px; }
.wk-tabs :deep(.el-tabs__header) { margin-bottom: 10px; }
.tab-count { display: inline-block; min-width: 18px; margin-left: 4px; padding: 0 5px; border-radius: 9px; background: #eef2f7; color: #5b6573; font-size: 11px; text-align: center; }
.tab-count.warn { background: #fff2e6; color: #b25f12; }
.f-line { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; flex-wrap: wrap; }
.f-form :deep(.el-form-item) { margin-bottom: 6px; margin-right: 10px; }
.list-panel { padding: 12px 14px 14px; }
.list-head { display: flex; align-items: baseline; gap: 10px; margin-bottom: 8px; }
.toolbar-title { font-size: 14px; font-weight: 600; color: #1e2b3c; }
.muted { font-size: 12px; color: #8a94a3; }
.wk-table :deep(.el-table__row) { cursor: pointer; }
.no-link { font-variant-numeric: tabular-nums; font-weight: 600; }
.em-tag { margin-left: 4px; }
.who-sub { font-size: 11px; color: #8a94a3; }
.src-tag { margin-right: 6px; }
.reason-text { color: #43506b; font-size: 12px; }
.num-cell { font-size: 12px; color: #1f2d3d; }
.num-sub { font-size: 11px; color: #8a94a3; }
.amt { font-variant-numeric: tabular-nums; color: #1f2d3d; font-weight: 600; }
.amt.bad { color: #c0392b; }
.wh-tag { margin: 0 4px 2px 0; }
.split-tip { font-size: 11px; color: #b25f12; }
.mono { font-variant-numeric: tabular-nums; }
.mono.small { font-size: 11px; }
.sec-empty { color: #9aa4b2; font-size: 12px; }
.node-dot { display: inline-block; width: 7px; height: 7px; border-radius: 50%; margin-right: 6px; vertical-align: middle; background: #b6bfcc; }
.node-dot.is-run { background: #2f7ff5; }
.node-dot.is-ok { background: #14a06b; }
.node-dot.is-idle { background: #b6bfcc; }
.node-text { font-size: 12px; color: #43506b; }
.empty-block { padding: 26px 0; text-align: center; color: #8a94a3; }
.empty-icon { font-size: 26px; color: #c2cad6; }

/* 发放登记 */
.is-desc { margin-bottom: 10px; }
.is-wh { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; padding: 8px 10px; background: #f7f9fc; border: 1px solid #eaeff6; border-radius: 4px; margin-bottom: 12px; }
.is-wh .lbl { font-size: 12px; color: #43506b; font-weight: 600; }
.wh-hint { font-size: 12px; color: #8a6100; background: #fff8e6; border: 1px solid #f5e2b3; border-radius: 3px; padding: 3px 8px; }
.wh-hint.ok { color: #0f7f56; background: #eef9f3; border-color: #cfeadf; }
.wh-hint.bad { color: #c0392b; background: #fdeeee; border-color: #f3d2d2; }
.sec-title { display: flex; align-items: baseline; justify-content: space-between; margin-bottom: 6px; font-size: 13px; font-weight: 600; color: #1e2b3c; }
.plan-table { margin-bottom: 8px; }
.mi-name { font-size: 13px; color: #1e2b3c; }
.mi-code { font-size: 11px; color: #8a94a3; }
.alloc-chip { display: flex; align-items: center; gap: 6px; font-size: 11px; color: #43506b; line-height: 1.8; }
.ac-loc { color: #8a94a3; }
.ac-qty { color: #1f2d3d; font-weight: 600; }
.ac-inst { color: #2f6fd0; }
.plan-foot { display: flex; gap: 18px; flex-wrap: wrap; padding: 8px 10px; background: #f7f9fc; border-radius: 4px; font-size: 12px; color: #43506b; }
.pf-item b { color: #1e2b3c; }
.err-box { background: #fff6f6; border: 1px solid #f3d2d2; border-radius: 4px; padding: 8px 12px; margin-top: 8px; }
.eb-title { color: #c0392b; font-size: 12px; font-weight: 600; }
.eb-line { color: #a5453b; font-size: 12px; line-height: 1.9; }
.stale-box { background: #fff8e6; border: 1px solid #f5e2b3; border-radius: 4px; padding: 8px 12px; margin-top: 8px; }
.sb-title { color: #8a6100; font-size: 12px; font-weight: 600; }
.sb-line { color: #8a6100; font-size: 12px; line-height: 1.9; }
.dlg-foot-note { float: left; font-size: 12px; color: #8a94a3; max-width: 560px; text-align: left; line-height: 1.6; }

/* 批次 / 实物 / 预览 */
.pick-head { display: flex; gap: 16px; flex-wrap: wrap; align-items: center; font-size: 12px; color: #43506b; margin-bottom: 8px; }
.pick-head b { color: #1e2b3c; }
.pick-warn { color: #b25f12; background: #fff2e6; border-radius: 3px; padding: 3px 8px; }
.inst-grid { display: flex; flex-wrap: wrap; gap: 8px; max-height: 320px; overflow: auto; }
.inst-item { margin: 0 !important; }
.ii-loc { margin-left: 6px; color: #8a94a3; font-size: 11px; }
.pv-body .el-descriptions { margin-bottom: 10px; }
.pv-table { margin-bottom: 8px; }
.dlg-note { background: #fff8e6; border: 1px solid #f5e2b3; border-radius: 4px; color: #8a6100; font-size: 12px; line-height: 1.7; padding: 7px 10px; margin-top: 8px; }

/* 凭证 */
.vc-head { display: flex; align-items: flex-start; justify-content: space-between; padding-bottom: 10px; border-bottom: 1px dashed #e6eaf0; margin-bottom: 10px; }
.vc-no { font-size: 16px; font-weight: 600; color: #1e2b3c; }
.vc-sub { font-size: 12px; color: #8a94a3; margin-top: 3px; }
.vc-tags { display: flex; gap: 6px; }
.dw-body { display: flex; gap: 14px; align-items: flex-start; }
.dw-left { flex: 1 1 62%; min-width: 0; }
.dw-right { flex: 0 0 300px; border-left: 1px solid #eef1f5; padding-left: 14px; }
.dw-sec { margin-bottom: 14px; }
.ds-title { font-size: 13px; font-weight: 600; color: #1e2b3c; margin-bottom: 7px; }
.diff-row { border: 1px solid #f0e3e3; background: #fffafa; border-radius: 4px; padding: 7px 10px; margin-bottom: 8px; }
.dr-top { display: flex; align-items: center; gap: 8px; font-size: 12px; }
.dr-qty { color: #c0392b; font-weight: 600; }
.dr-material { color: #43506b; }
.dr-reason { font-size: 12px; color: #43506b; margin-top: 4px; }
.dr-note { font-size: 11px; color: #8a6100; margin-top: 3px; }
.tl { position: relative; padding-left: 4px; }
.tl-item { position: relative; padding: 0 0 14px 18px; }
.tl-item::before { content: ''; position: absolute; left: 4px; top: 12px; bottom: 0; width: 1px; background: #e6eaf0; }
.tl-dot { width: 9px; height: 9px; border-radius: 50%; background: #b6bfcc; }
.tl-dot.is-ok { background: #14a06b; }
.tl-dot.is-run { background: #2f7ff5; }
.tl-dot.is-danger { background: #e05252; }
.tl-top { display: flex; align-items: center; gap: 6px; margin-top: 2px; }
.tl-stage { font-size: 12px; font-weight: 600; color: #1e2b3c; }
.tl-action { font-size: 11px; background: #eef2f7; color: #5b6573; border-radius: 3px; padding: 1px 6px; }
.tl-action.is-ok { background: #e8f7f0; color: #0f7f56; }
.tl-action.is-run { background: #eaf2ff; color: #2f6fd0; }
.tl-action.is-danger { background: #fdecec; color: #c0392b; }
.tl-meta { font-size: 11px; color: #8a94a3; margin-top: 3px; }
.tl-comment { font-size: 11px; color: #43506b; background: #f7f9fc; border-radius: 3px; padding: 4px 6px; margin-top: 4px; line-height: 1.7; }
.flow-row { font-size: 11px; color: #43506b; line-height: 1.7; margin-bottom: 5px; }
.fr-line { display: flex; align-items: center; gap: 6px; }
.fr-name { color: #1f2d3d; font-weight: 600; }
.fr-chg.minus { color: #c0392b; font-weight: 600; }
.fr-chg.plus { color: #0f7f56; font-weight: 600; }
.fr-meta { color: #8a94a3; }
.sign-line { font-size: 12px; color: #43506b; line-height: 1.9; }

/* 通知 / 签收 */
.notice { font-size: 13px; color: #1f2d3d; line-height: 2; }
.notice-title { font-size: 16px; font-weight: 600; text-align: center; margin-bottom: 10px; }
.notice-line.muted { color: #8a94a3; font-size: 12px; margin-top: 8px; }
.sign-body .el-descriptions { margin-bottom: 10px; }
.sign-table { margin-top: 10px; }
.sign-total, .sign-meta { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; margin-top: 10px; }
.sign-total .lbl, .sign-meta .lbl { font-size: 12px; color: #43506b; }

/* 打印 */
.print-sheet { display: none; }
@media print {
  body * { visibility: hidden; }
  .print-sheet, .print-sheet * { visibility: visible; }
  .print-sheet { display: block; position: absolute; left: 0; top: 0; width: 100%; padding: 18px; color: #000; font-size: 13px; }
  .ps-title { font-size: 20px; font-weight: 700; text-align: center; margin-bottom: 14px; }
  .ps-no { font-size: 14px; font-weight: 600; margin-bottom: 8px; }
  .ps-row { line-height: 2; }
  .ps-table { width: 100%; border-collapse: collapse; margin-top: 12px; }
  .ps-table th, .ps-table td { border: 1px solid #333; padding: 5px 7px; font-size: 12px; text-align: left; }
  .ps-sign { margin-top: 26px; }
}
</style>
