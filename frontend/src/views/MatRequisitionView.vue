<template>
  <div class="page-wrap">
    <el-breadcrumb separator="/" class="crumb">
      <el-breadcrumb-item>航道养护尺度动态管理</el-breadcrumb-item>
      <el-breadcrumb-item>养护物资器材管理</el-breadcrumb-item>
      <el-breadcrumb-item>领用申请与审核</el-breadcrumb-item>
    </el-breadcrumb>

    <div class="page-head">
      <div class="ph-main">
        <h3>领用申请与审核</h3>
        <div class="sub">
          填单、三级审核、核准、待发放全程留痕：逐行比较申请量 / 参考用量 / 已领量 / 可用量后写入核准量，退回要指定问题行，核准后单据直接进入「发放出库」待发放池
          <span v-if="dataError" class="data-warn"> · {{ dataError }}</span>
        </div>
      </div>
      <div class="head-actions">
        <el-button type="primary" @click="openCreate">
          <el-icon><Plus /></el-icon>新增领用
        </el-button>
        <el-button plain @click="reload">
          <el-icon><Refresh /></el-icon>刷新
        </el-button>
      </div>
    </div>

    <div class="panel filter-panel">
      <el-tabs v-model="tab" class="wk-tabs" @tab-change="onTab">
        <el-tab-pane name="mine">
          <template #label>我的领用<span class="tab-count">{{ cnt.mine }}</span></template>
        </el-tab-pane>
        <el-tab-pane name="pending">
          <template #label>待审核<span class="tab-count warn">{{ cnt.pending }}</span></template>
        </el-tab-pane>
        <el-tab-pane name="log">
          <template #label>审核记录<span class="tab-count">{{ cnt.log }}</span></template>
        </el-tab-pane>
      </el-tabs>
      <div class="f-line">
        <el-form :inline="true" class="f-form" @submit.prevent>
          <el-form-item label="领用单位">
            <el-select v-model="f.org" placeholder="全部单位" clearable style="width: 148px" @change="reload">
              <el-option v-for="o in orgOpts" :key="o" :label="o" :value="o" />
            </el-select>
          </el-form-item>
          <el-form-item label="状态">
            <el-select v-model="f.status" placeholder="全部状态" clearable style="width: 112px" @change="reload">
              <el-option v-for="s in statusOpts" :key="s" :label="s" :value="s" />
            </el-select>
          </el-form-item>
          <el-form-item label="关键词">
            <el-input v-model="f.keyword" placeholder="申请号 / 申请人 / 用途" clearable style="width: 200px" @keyup.enter="reload" />
          </el-form-item>
          <el-form-item :label="tab === 'log' ? '处理时间' : '需求时间'">
            <el-date-picker
              v-model="range"
              type="daterange"
              value-format="YYYY-MM-DD"
              range-separator="至"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              style="width: 236px"
              @change="onRange"
            />
          </el-form-item>
        </el-form>
        <div class="f-actions">
          <el-button plain @click="resetFilters">重置</el-button>
          <el-button type="primary" @click="reload">查询</el-button>
        </div>
      </div>
    </div>

    <div class="panel list-panel" v-loading="loading">
      <div class="list-head">
        <div class="toolbar-title">{{ tabTitle }}</div>
        <div class="muted">{{ tabHint }}</div>
      </div>

      <el-table
        v-if="tab !== 'log'"
        :data="rows"
        class="wk-table"
        size="small"
        border
        row-key="reqNo"
        @row-click="(row) => openDetail(row.reqNo)"
      >
        <el-table-column label="申请号" width="178">
          <template #default="{ row }">
            <el-link type="primary" :underline="false" class="no-link" @click.stop="openDetail(row.reqNo)">{{ row.reqNo }}</el-link>
            <el-tag v-if="row.emergencyFlag === '是'" type="danger" size="small" effect="plain" class="em-tag">急</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="reqOrg" label="领用单位" width="122" show-overflow-tooltip />
        <el-table-column label="申请人 / 领用人" width="132">
          <template #default="{ row }">
            <div>{{ row.requisitioner }}</div>
            <div class="who-sub" v-if="row.realUser && row.realUser !== row.requisitioner">领用 {{ row.realUser }}</div>
          </template>
        </el-table-column>
        <el-table-column label="用途 / 作业任务" min-width="210">
          <template #default="{ row }">
            <el-tag size="small" effect="plain" class="src-tag">{{ row.useType }}</el-tag>
            <span class="reason-text">{{ row.useDesc }}</span>
            <div class="who-sub" v-if="row.planTaskNo">任务 {{ row.planTaskNo }}<span v-if="row.shipSection"> · {{ row.shipSection }}</span></div>
          </template>
        </el-table-column>
        <el-table-column label="明细" width="96" align="right">
          <template #default="{ row }">
            <div class="num-cell mono">{{ row.itemCount }} 行</div>
            <div class="num-sub">申请 {{ row.totalQty }}</div>
          </template>
        </el-table-column>
        <el-table-column label="核准量" width="92" align="right">
          <template #default="{ row }">
            <span class="mono" :class="{ 'amt-bad': row.approvedQty < row.totalQty && row.approvedQty > 0 }">{{ row.approvedQty || '—' }}</span>
            <div class="num-sub" v-if="row.issuedQty > 0">已发 {{ row.issuedQty }}</div>
          </template>
        </el-table-column>
        <el-table-column prop="expectDate" label="需求日期" width="108" />
        <el-table-column label="状态" width="104">
          <template #default="{ row }">
            <span class="node-dot" :class="dotClass(row)"></span>
            <span class="node-text">{{ row.ui }}</span>
            <el-tag v-if="row.signStatus" size="small" effect="plain" :type="row.signStatus === '已签收' ? 'success' : 'warning'" class="sign-tag">
              {{ row.signStatus === '已签收' ? '已签收' : '未签收' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="当前节点" width="130">
          <template #default="{ row }">
            <div class="node-text">{{ row.node || '—' }}</div>
            <div class="who-sub" v-if="row.nextPost">下一环 {{ row.nextPost }}</div>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="176" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link @click.stop="openDetail(row.reqNo)">详情</el-button>
            <el-button v-if="canAuditRow(row).ok" type="primary" link @click.stop="openDetail(row.reqNo, true)">审核</el-button>
            <el-button
              v-if="['已核准', '部分发放'].indexOf(row.ui) >= 0"
              type="primary"
              link
              @click.stop="toIssue(row.reqNo)"
            >出库登记</el-button>
          </template>
        </el-table-column>
      </el-table>

      <el-table v-else :data="rows" class="wk-table" size="small" border>
        <el-table-column label="处理时间" width="146">
          <template #default="{ row }"><span class="mono small">{{ row.at || '—' }}</span></template>
        </el-table-column>
        <el-table-column label="申请号" width="172">
          <template #default="{ row }">
            <el-link type="primary" :underline="false" class="no-link" @click="openDetail(row.reqNo)">{{ row.reqNo }}</el-link>
          </template>
        </el-table-column>
        <el-table-column prop="reqOrg" label="领用单位" width="112" show-overflow-tooltip />
        <el-table-column label="节点" width="132">
          <template #default="{ row }">
            <el-tag v-if="nodeSeq(row.node)" size="small" effect="plain" class="seq-tag">{{ nodeSeq(row.node) }}</el-tag>
            <span class="node-text">{{ row.node || row.stage }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="operator" label="处理人" width="118" show-overflow-tooltip />
        <el-table-column label="动作" width="80">
          <template #default="{ row }">
            <el-tag size="small" :type="actionType(row.action)" effect="light">{{ row.action }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="意见 / 说明" min-width="176" show-overflow-tooltip>
          <template #default="{ row }"><span class="reason-text">{{ row.opinion || '—' }}</span></template>
        </el-table-column>
        <el-table-column label="修改前后" width="104" align="right">
          <template #default="{ row }">
            <span v-if="row.before !== '' || row.after !== ''" class="mono small">{{ row.before === '' ? '—' : row.before }} → {{ row.after === '' ? '—' : row.after }}</span>
            <span v-else class="muted">—</span>
          </template>
        </el-table-column>
        <el-table-column label="凭证" width="108" show-overflow-tooltip>
          <template #default="{ row }">
            <el-link v-if="row.voucherNo" type="primary" :underline="false" class="mono small" @click="toIssueVoucher(row.voucherNo)">{{ row.voucherNo }}</el-link>
            <span v-else class="muted">—</span>
          </template>
        </el-table-column>
        <el-table-column label="单据状态" width="92">
          <template #default="{ row }">
            <span class="node-dot" :class="statusDot(row.status)"></span><span class="node-text">{{ row.status }}</span>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <!-- ---------------------------------------------------------- 新单 / 改单 -->
    <el-dialog v-model="formDlg" :title="form.reqNo ? '修改领用申请 ' + form.reqNo : '新增领用'" width="1180px" top="4vh" destroy-on-close>
      <div class="err-box" v-if="formErrors.length">
        <div class="eb-title">还有 {{ formErrors.length }} 处需要处理</div>
        <div class="eb-line" v-for="(e, i) in formErrors" :key="i">{{ e }}</div>
      </div>

      <el-form label-width="88px" class="req-form" @submit.prevent>
        <div class="fr-row">
          <el-form-item label="领用单位" :error="fieldErrors.reqOrg" class="fr-3">
            <el-select v-model="form.reqOrg" placeholder="选择领用单位" style="width: 100%">
              <el-option v-for="o in orgOpts" :key="o" :label="o" :value="o" />
            </el-select>
          </el-form-item>
          <el-form-item label="申请人" :error="fieldErrors.requisitioner" class="fr-3">
            <el-input v-model="form.requisitioner" placeholder="填单申请人" />
          </el-form-item>
          <el-form-item label="领用人" class="fr-3">
            <el-input v-model="form.realUser" placeholder="实际领用的人（可空）" />
          </el-form-item>
        </div>
        <div class="fr-row">
          <el-form-item label="需求时间" :error="fieldErrors.expectDate" class="fr-3">
            <el-date-picker v-model="form.expectDate" type="date" value-format="YYYY-MM-DD" placeholder="选择需求日期" style="width: 100%" />
          </el-form-item>
          <el-form-item label="领取仓库" :error="fieldErrors.warehouse" class="fr-3">
            <el-select v-model="form.warehouse" placeholder="选择领取仓库" style="width: 100%">
              <el-option v-for="w in whOpts" :key="w" :label="w" :value="w" />
            </el-select>
          </el-form-item>
          <el-form-item label="应急领用" class="fr-3">
            <el-switch v-model="form.emergency" active-text="应急" inactive-text="常规" />
          </el-form-item>
        </div>
        <div class="fr-row">
          <el-form-item label="作业任务" class="fr-2">
            <el-input v-model="form.planTaskNo" placeholder="关联养护任务号（可空）" />
          </el-form-item>
          <el-form-item label="船舶或航段" class="fr-2">
            <el-input v-model="form.shipSection" placeholder="如 海巡1702 / 海口航段（表里没有该字段，按本机扩展登记）" />
          </el-form-item>
        </div>
        <div class="fr-row">
          <el-form-item label="用途类型" class="fr-3">
            <el-select v-model="form.useType" style="width: 100%">
              <el-option v-for="t in typeOpts" :key="t" :label="t" :value="t" />
            </el-select>
          </el-form-item>
          <el-form-item label="用途说明" :error="fieldErrors.useDesc" class="fr-9">
            <el-input v-model="form.useDesc" placeholder="写清作业内容与用量依据，审核按此核量" />
          </el-form-item>
        </div>
        <el-form-item label="备注">
          <el-input v-model="form.remark" type="textarea" :rows="2" placeholder="补充说明（可空）" />
        </el-form-item>
      </el-form>

      <div class="sec-title">
        <span>物资明细</span>
        <span class="muted">同规格、同用途的重复行会自动提示合并；可用量按当前库存实时取</span>
      </div>
      <el-table :data="form.lines" size="small" border class="line-table">
        <el-table-column label="#" width="42" align="center">
          <template #default="{ $index }">{{ $index + 1 }}</template>
        </el-table-column>
        <el-table-column label="物资" min-width="220">
          <template #default="{ row, $index }">
            <el-select
              v-model="row.materialCode"
              filterable
              placeholder="按名称或编码选择"
              style="width: 100%"
              @change="onPickMaterial($index)"
            >
              <el-option v-for="m in matOpts" :key="m.code" :label="m.name + ' · ' + m.code" :value="m.code">
                <span class="opt-name">{{ m.name }}</span>
                <span class="opt-code">{{ m.code }} · {{ m.spec }}</span>
              </el-option>
            </el-select>
            <div class="line-err" v-if="lineErrors[$index]">{{ lineErrors[$index] }}</div>
          </template>
        </el-table-column>
        <el-table-column label="规格 / 单位" width="150">
          <template #default="{ row }">
            <div class="mi-code">{{ row.specModel || '—' }}</div>
            <el-input v-model="row.unit" size="small" placeholder="单位" style="width: 66px; margin-top: 3px" />
          </template>
        </el-table-column>
        <el-table-column label="申请数量" width="118">
          <template #default="{ row }">
            <el-input-number v-model="row.applyQty" :min="0" :step="0.5" :precision="2" size="small" controls-position="right" style="width: 100%" />
          </template>
        </el-table-column>
        <el-table-column label="使用地点" width="150">
          <template #default="{ row }">
            <el-input v-model="row.useLocation" size="small" placeholder="如 海口航段" />
          </template>
        </el-table-column>
        <el-table-column label="备注 / 用途行说明" min-width="150">
          <template #default="{ row }">
            <el-input v-model="row.remark" size="small" placeholder="同用途行请写同样的说明" />
          </template>
        </el-table-column>
        <el-table-column label="操作" width="70" align="center">
          <template #default="{ $index }">
            <el-button type="danger" link @click="removeLine($index)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
      <div class="line-foot">
        <el-button plain size="small" @click="addLine">+ 添加明细行</el-button>
        <span class="muted">合计申请 {{ formTotal }} {{ form.lines[0] ? form.lines[0].unit : '' }}</span>
      </div>

      <div class="hint-list" v-if="form.lines.some((l) => l.materialCode)">
        <div class="hint-row" v-for="(h, i) in formHints" :key="i">
          <span class="hi-no">第 {{ i + 1 }} 行</span>
          <span class="hi-name">{{ h.name }}</span>
          <span class="hi-sep">|</span>
          <span>可用量 {{ h.available }}</span>
          <span class="hi-sep">|</span>
          <span :class="{ 'hi-warn': h.ref.count === 0 }">同类近期领用 {{ h.ref.text }}</span>
          <span class="hi-sep">|</span>
          <span>已有待发量 {{ h.pipe.qty }}{{ h.unit }}</span>
          <span v-if="h.dups.length" class="hi-dup">
            与第 {{ h.dups.map((n) => n + 1).join('、') }} 行重复
            <el-button type="warning" link size="small" @click="mergeLines(i, h.dups[0])">合并到本行</el-button>
          </span>
        </div>
      </div>
      <div class="dlg-note">
        保存草稿后可退出继续补充依据；提交后进入「部门负责人初审」，审核期间不能再改单。表里没有领取仓库 / 船舶航段 / 附件字段，这几项按本机扩展保存。
      </div>

      <template #footer>
        <el-button @click="formDlg = false">取消</el-button>
        <el-button :loading="saving" @click="submitForm(false)">保存草稿</el-button>
        <el-button type="primary" :loading="saving" @click="submitForm(true)">提交审核</el-button>
      </template>
    </el-dialog>

    <!-- ---------------------------------------------------------- 详情 / 审核 -->
    <el-dialog v-model="detailDlg" width="96%" top="2vh" destroy-on-close class="req-detail">
      <template #header>
        <div class="dh" v-if="detail">
          <div class="dh-main">
            <span class="dh-no">{{ detail.row.reqNo }}</span>
            <el-tag size="small" :type="statusType(detail.row.ui)" effect="dark">{{ detail.row.ui }}</el-tag>
            <el-tag v-if="detail.row.emergencyFlag === '是'" type="danger" size="small" effect="plain">应急</el-tag>
            <el-tag v-if="detail.row.backAudit" type="warning" size="small" effect="plain">应急先出库 · 待补审</el-tag>
            <el-tag v-if="detail.row.signStatus" size="small" effect="plain" :type="detail.row.signStatus === '已签收' ? 'success' : 'warning'">
              签收 {{ detail.row.signStatus }}<template v-if="detail.row.signer"> · {{ detail.row.signer }}</template>
            </el-tag>
            <span class="dh-ver">版本 v{{ detail.row.version }}</span>
          </div>
          <div class="dh-sub">
            {{ detail.row.reqOrg }} · 申请人 {{ detail.row.requisitioner }}<template v-if="detail.row.realUser && detail.row.realUser !== detail.row.requisitioner"> · 领用人 {{ detail.row.realUser }}</template>
            · 申请 {{ detail.row.applyDate || '—' }} · 需求 {{ detail.row.expectDate || '—' }}
            <template v-if="detail.row.warehouse"> · 领取仓库 {{ detail.row.warehouse }}</template>
          </div>
        </div>
      </template>

      <div class="dx" v-if="detail">
        <!-- 左：原单 -->
        <div class="dx-left">
          <div class="dx-sec">
            <div class="ds-title">原单信息</div>
            <el-descriptions :column="1" size="small" border>
              <el-descriptions-item label="用途类型">{{ detail.row.useType || '—' }}</el-descriptions-item>
              <el-descriptions-item label="用途说明">{{ detail.row.useDesc || '—' }}</el-descriptions-item>
              <el-descriptions-item label="作业任务">{{ detail.row.planTaskNo || '—' }}</el-descriptions-item>
              <el-descriptions-item label="船舶 / 航段">{{ detail.row.shipSection || '—' }}</el-descriptions-item>
              <el-descriptions-item label="领取仓库">{{ detail.row.warehouse || '—' }}</el-descriptions-item>
              <el-descriptions-item label="需求时间">{{ detail.row.expectDate || '—' }}</el-descriptions-item>
              <el-descriptions-item label="应急">{{ detail.row.emergencyFlag }}</el-descriptions-item>
              <el-descriptions-item label="申请量 / 核准量">
                <span class="mono">{{ detail.row.totalQty }}</span> / <span class="mono">{{ detail.row.approvedQty || '—' }}</span>
                <span class="muted">（已发 {{ detail.row.issuedQty }}）</span>
              </el-descriptions-item>
              <el-descriptions-item label="备注">{{ detail.row.remark || '—' }}</el-descriptions-item>
            </el-descriptions>
          </div>

          <div class="dx-sec">
            <div class="ds-title">申请附件 <span class="muted">演示种子无附件</span></div>
            <div v-if="!detail.files.length" class="sec-empty">没有附件；可在下方登记附件名称与说明（仅登记，不上传文件）</div>
            <div v-for="(f, i) in detail.files" :key="i" class="file-row">
              <span class="fr-name">{{ f.name }}</span>
              <span class="muted">{{ f.note || '' }}</span>
            </div>
            <div class="file-add">
              <el-input v-model="fileForm.name" size="small" placeholder="附件名称" style="width: 130px" />
              <el-input v-model="fileForm.note" size="small" placeholder="说明" style="width: 130px" />
              <el-button size="small" plain @click="saveFile">登记</el-button>
            </div>
          </div>

          <div class="dx-sec">
            <div class="ds-title">补充依据</div>
            <div v-if="!basisDraft.length" class="sec-empty">暂无依据；草稿与退回件可补，审核通过后只读</div>
            <div v-for="(b, i) in basisDraft" :key="i" class="basis-row">
              <span class="fr-name">{{ b.name }}</span>
              <span class="muted">{{ b.note }}</span>
              <el-button v-if="canEditBasis" type="danger" link size="small" @click="removeBasis(i)">移除</el-button>
            </div>
            <div v-if="canEditBasis" class="file-add">
              <el-input v-model="basisForm.name" size="small" placeholder="依据名称，如月度用量表" style="width: 130px" />
              <el-input v-model="basisForm.note" size="small" placeholder="出处 / 说明" style="width: 130px" />
              <el-button size="small" plain @click="appendBasis">加入</el-button>
            </div>
            <div v-if="canEditBasis" class="basis-save">
              <el-button size="small" type="primary" plain @click="saveBasis">保存依据</el-button>
            </div>
          </div>
        </div>

        <!-- 中：逐行比较 -->
        <div class="dx-mid">
          <div class="sec-title">
            <span>逐行核量</span>
            <span class="muted">参考用量取近 180 天同物资已核准/已发放单；可用量含各仓合计</span>
          </div>
          <el-table :data="editLines" size="small" border class="cmp-table">
            <el-table-column label="物资" min-width="150">
              <template #default="{ row }">
                <div class="mi-name">{{ row.materialName }}</div>
                <div class="mi-code">{{ row.materialCode }} · {{ row.specModel || '—' }}</div>
              </template>
            </el-table-column>
            <el-table-column label="单位" width="52">
              <template #default="{ row }">{{ row.unit }}</template>
            </el-table-column>
            <el-table-column label="申请量" width="74" align="right">
              <template #default="{ row }"><span class="mono">{{ row.applyQty }}</span></template>
            </el-table-column>
            <el-table-column label="参考用量" width="132">
              <template #default="{ row }">
                <div v-if="row.ref.count" class="ref-cell">
                  <div class="mono">平均 {{ row.ref.avg }}</div>
                  <div class="muted">近 180 天 {{ row.ref.count }} 次 · {{ row.ref.samples[0].org }}</div>
                </div>
                <span v-else class="ref-none">暂无参考</span>
              </template>
            </el-table-column>
            <el-table-column label="已领量" width="70" align="right">
              <template #default="{ row }"><span class="mono">{{ row.issuedQty }}</span></template>
            </el-table-column>
            <el-table-column label="可用量" width="128">
              <template #default="{ row }">
                <span class="mono">{{ row.available }}</span>
                <div class="muted">{{ row.availableText }}</div>
              </template>
            </el-table-column>
            <el-table-column label="拟核准量" width="104">
              <template #default="{ row }">
                <el-input-number
                  v-if="detail.can.ok"
                  v-model="row.proposed"
                  :min="0"
                  :step="0.5"
                  :precision="2"
                  size="small"
                  controls-position="right"
                  style="width: 100%"
                />
                <span v-else class="mono">{{ row.proposed }}</span>
              </template>
            </el-table-column>
            <el-table-column label="用量判断" width="106">
              <template #default="{ row }">
                <el-select v-if="detail.can.ok && detail.row.status === '待用量校核'" v-model="row.judgement" size="small" placeholder="判断">
                  <el-option v-for="j in judgements" :key="j" :label="j" :value="j" />
                </el-select>
                <span v-else class="node-text">{{ row.judgement || '—' }}</span>
              </template>
            </el-table-column>
            <el-table-column label="问题行" width="60" align="center">
              <template #default="{ row }">
                <el-checkbox v-if="detail.can.ok" v-model="row.problem" />
                <span v-else class="muted">—</span>
              </template>
            </el-table-column>
          </el-table>
          <div class="cmp-foot">
            <span>申请合计 <b>{{ detail.row.totalQty }}</b></span>
            <span>拟核准合计 <b>{{ proposedTotal }}</b></span>
            <span v-if="reducedLines.length" class="cmp-warn">{{ reducedLines.length }} 行核减，需填核准说明</span>
            <span class="muted">逐行核准结果在终审通过时固化，此后不可改</span>
          </div>

          <div class="dx-sec">
            <div class="ds-title">历史版本 <span class="muted">退回 / 重新提交时保留前 5 版</span></div>
            <div v-if="!detail.versions.length" class="sec-empty">没有历史版本</div>
            <div v-for="(v, i) in detail.versions" :key="i" class="ver-row">
              <span class="mono">v{{ v.v }}</span>
              <span class="muted">{{ v.at }} · {{ v.status }} · 合计 {{ v.totalQty }}</span>
              <span class="muted">{{ v.lines.map((l) => l.materialName + ' ' + l.applyQty).join('，') }}</span>
            </div>
          </div>
        </div>

        <!-- 右：节点与动作 -->
        <div class="dx-right">
          <div class="node-card" :class="{ 'is-done': !detail.can.ok }">
            <div class="nc-label">当前节点</div>
            <div class="nc-name">{{ detail.row.node || (detail.row.backAudit ? '补审中' : '流程结束') }}</div>
            <div class="nc-meta">处理岗位：{{ detail.row.post || '—' }}</div>
            <div class="nc-meta" v-if="detail.row.handler">演示处理人：{{ detail.row.handler }}</div>
            <div class="nc-next">下一处理岗位：{{ detail.row.nextPost }}</div>
            <div class="nc-line"></div>
            <div class="nc-steps">
              <div v-for="(n, i) in nodes" :key="n.key" class="nc-step" :class="stepClass(i)">
                <span class="st-dot"></span>
                <span>{{ i + 1 }}. {{ n.name }}</span>
              </div>
            </div>
          </div>

          <div class="audit-box" v-if="detail.can.ok">
            <div class="ds-title">{{ detail.row.node }} · 处理</div>
            <el-input
              v-model="auditForm.opinion"
              type="textarea"
              :rows="3"
              placeholder="审核意见：通过写核量说明，退回写问题与整改要求"
            />
            <div class="audit-tip">
              提交时会再次校验岗位、单据状态与版本 v{{ detail.row.version }}；退回须先在上表勾选问题行。
            </div>
            <div class="audit-btns">
              <el-button type="primary" :loading="auditing" @click="doPass">通过并流转</el-button>
              <el-button type="danger" plain :loading="auditing" @click="doReturn">退回修改</el-button>
            </div>
            <div class="audit-note" v-if="detail.row.status === '待用量校核'">校核节点：每行都要选用量判断，无适用定额选「暂无参考」。</div>
          </div>
          <div class="audit-box" v-else>
            <div class="ds-title">{{ detail.can.why || '当前不可审批' }}</div>
            <div class="sec-empty" v-if="!detail.can.why">该单不在审核节点；核准后可在「发放出库」继续登记发放。</div>
          </div>

          <div class="side-acts">
            <el-button
              v-if="['已核准', '部分发放'].indexOf(detail.row.ui) >= 0"
              type="primary"
              plain
              @click="toIssue(detail.row.reqNo)"
            >进入发放出库</el-button>
            <el-button v-if="detail.outbounds.length" plain @click="toIssueVoucher(detail.outbounds[0].outboundNo)">看出库凭证</el-button>
            <el-button v-if="canEditRow" plain @click="editFromDetail">修改单据</el-button>
            <el-button plain @click="detailDlg = false">关闭</el-button>
          </div>
          <div class="side-note" v-if="detail.outbounds.length">
            关联出库单 {{ detail.outbounds.length }} 张：{{ detail.outbounds.map((o) => o.outboundNo).join('、') }}
          </div>
        </div>
      </div>

      <div class="dx-tl" v-if="detail">
        <div class="sec-title">
          <span>全程留痕</span>
          <span class="muted">按时间列示；节点序号只表示审批链位置，种子审批记录的时间与流程顺序不一致，不重排</span>
        </div>
        <el-table :data="detail.timeline" size="small" border class="tl-table" max-height="260">
          <el-table-column label="时间" width="146">
            <template #default="{ row }"><span class="mono small">{{ row.at || '—' }}</span></template>
          </el-table-column>
          <el-table-column label="阶段" width="128">
            <template #default="{ row }">
              <el-tag v-if="nodeSeq(row.node)" size="small" effect="plain" class="seq-tag">{{ nodeSeq(row.node) }}</el-tag>
              <span class="node-text">{{ row.stage || '—' }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="post" label="岗位" width="118" show-overflow-tooltip />
          <el-table-column prop="operator" label="人员" width="132" show-overflow-tooltip />
          <el-table-column label="动作" width="80">
            <template #default="{ row }">
              <el-tag size="small" :type="actionType(row.action)" effect="light">{{ row.action }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="意见 / 说明" min-width="220" show-overflow-tooltip>
            <template #default="{ row }"><span class="reason-text">{{ row.opinion || '—' }}</span></template>
          </el-table-column>
          <el-table-column label="修改前后" width="120" align="right">
            <template #default="{ row }">
              <span v-if="row.before !== '' || row.after !== ''" class="mono small">{{ row.before === '' ? '—' : row.before }} → {{ row.after === '' ? '—' : row.after }}</span>
              <span v-else class="muted">—</span>
            </template>
          </el-table-column>
          <el-table-column label="凭证链接" width="150">
            <template #default="{ row }">
              <el-link v-if="row.voucherNo" type="primary" :underline="false" class="mono small" @click="toIssueVoucher(row.voucherNo)">{{ row.voucherNo }}</el-link>
              <span v-else class="muted">—</span>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useRouter } from 'vue-router'
import * as M from '../mock/mat-requisition'

const { num } = M
const router = useRouter()

const loading = ref(false)
const dataError = ref('')
const tab = ref('mine')
const rows = ref([])
const cnt = reactive({ mine: 0, pending: 0, log: 0 })
const f = reactive({ org: '', status: '', keyword: '', from: '', to: '' })
const range = ref([])
const orgOpts = ref([])
const whOpts = ref([])
const typeOpts = ref([])
const statusOpts = M.UI_STATUS
const nodes = M.NODES
const judgements = M.JUDGEMENTS

const tabTitle = computed(() => ({ mine: '我的领用', pending: '待审核', log: '审核记录' }[tab.value] || ''))
const tabHint = computed(() => ({
  mine: '点申请号看原单、逐行核量与全程留痕；草稿与退回件可继续补依据后提交',
  pending: '点「审核」进入三栏核量视图，通过时固化逐行核准结果',
  log: '一次审批动作一行，含提交、各级审批、发放与签收的凭证链接'
}[tab.value] || ''))

function filterPayload() {
  return { org: f.org, status: f.status, keyword: f.keyword, from: f.from, to: f.to }
}

async function reload() {
  loading.value = true
  try {
    await M.ensureLoaded()
    M.invalidate()
    dataError.value = M._state.error || ''
    orgOpts.value = M.orgs()
    whOpts.value = M.warehouses()
    typeOpts.value = M.useTypes()
    const fp = filterPayload()
    rows.value = tab.value === 'mine' ? M.mineRows(fp) : tab.value === 'pending' ? M.pendingRows(fp) : M.logRows(fp)
    const c = M.counts(fp)
    cnt.mine = c.mine
    cnt.pending = c.pending
    cnt.log = c.log
  } finally {
    loading.value = false
  }
}

function onTab(name) {
  tab.value = name
  reload()
}

function onRange(v) {
  f.from = (v && v[0]) || ''
  f.to = (v && v[1]) || ''
  reload()
}

function resetFilters() {
  f.org = ''
  f.status = ''
  f.keyword = ''
  f.from = ''
  f.to = ''
  range.value = []
  reload()
}

function canAuditRow(row) {
  return M.canAudit(row)
}

function nodeSeq(node) {
  const i = M.NODES.findIndex((n) => n.name === node)
  return i >= 0 ? String(i + 1) : ''
}

function stepClass(i) {
  const d = detail.value
  const idx = d && d.node && typeof d.node.index === 'number' ? d.node.index : -1
  return { 'is-done': idx >= 0 && i < idx, 'is-cur': i === idx }
}

function statusType(ui) {
  return { 草稿: 'info', 审核中: 'warning', 退回: 'danger', 已核准: 'primary', 部分发放: 'primary', 已发放: 'success', 已取消: 'info' }[ui] || 'info'
}

function statusDot(ui) {
  return { 草稿: 'is-idle', 审核中: 'is-run', 退回: 'is-danger', 已核准: 'is-run', 部分发放: 'is-run', 已发放: 'is-ok', 已取消: 'is-idle' }[ui] || 'is-idle'
}

function dotClass(row) {
  return statusDot(row.ui)
}

function actionType(action) {
  return { 通过: 'success', 核准发放: 'success', 签收: 'success', 退回: 'danger', 取消: 'info', 提交: 'info', 出库: 'primary', 补充依据: 'info' }[action] || 'info'
}

function datePlus(n) {
  const d = new Date()
  d.setDate(d.getDate() + n)
  const p = (x) => String(x).padStart(2, '0')
  return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate())
}

function nextNodeName(status) {
  const n = M.NODES.filter((x) => x.status === status)[0]
  return n ? n.name : status
}

/* ------------------------------------------------------------ 新单 / 改单 */

const formDlg = ref(false)
const saving = ref(false)
const matOpts = ref([])
const formErrors = ref([])
const fieldErrors = ref({})
const lineErrors = ref({})
const form = reactive(emptyForm())

function emptyLine() {
  return { materialCode: '', materialName: '', specModel: '', unit: '', applyQty: 1, useLocation: '', remark: '' }
}

function emptyForm() {
  return {
    reqNo: '',
    reqOrg: '',
    requisitioner: '',
    realUser: '',
    expectDate: '',
    warehouse: '',
    planTaskNo: '',
    shipSection: '',
    useType: '其他',
    useDesc: '',
    emergency: false,
    remark: '',
    lines: [emptyLine()],
    basis: []
  }
}

async function openCreate() {
  await M.ensureLoaded()
  Object.assign(form, emptyForm(), {
    reqOrg: orgOpts.value[0] || '',
    requisitioner: M.me().name,
    realUser: M.me().name,
    warehouse: whOpts.value[0] || '',
    expectDate: datePlus(7)
  })
  matOpts.value = M.materialOptions()
  formErrors.value = []
  fieldErrors.value = {}
  lineErrors.value = {}
  formDlg.value = true
}

function openEdit(row) {
  matOpts.value = M.materialOptions()
  Object.assign(form, emptyForm(), {
    reqNo: row.reqNo,
    reqOrg: row.reqOrg,
    requisitioner: row.requisitioner,
    realUser: row.realUser || row.requisitioner,
    expectDate: row.expectDate,
    warehouse: row.warehouse || whOpts.value[0] || '',
    planTaskNo: row.planTaskNo,
    shipSection: row.shipSection || '',
    useType: row.useType || '其他',
    useDesc: row.useDesc,
    emergency: row.emergencyFlag === '是',
    remark: row.remark,
    lines: row.lines.length
      ? row.lines.map((l) => ({
        materialCode: l.materialCode,
        materialName: l.materialName,
        specModel: l.specModel || '',
        unit: l.unit || '',
        applyQty: num(l.applyQty),
        useLocation: l.useLocation || '',
        remark: l.remark || ''
      }))
      : [emptyLine()],
    basis: row.basis || []
  })
  formErrors.value = []
  fieldErrors.value = {}
  lineErrors.value = {}
  formDlg.value = true
}

function onPickMaterial(i) {
  const line = form.lines[i]
  const hit = matOpts.value.filter((m) => m.code === line.materialCode)[0]
  if (!hit) return
  line.materialName = hit.name
  line.specModel = hit.spec
  line.unit = hit.unit
  if (!(num(line.applyQty) > 0)) line.applyQty = 1
}

function addLine() {
  form.lines.push(emptyLine())
}

function removeLine(i) {
  form.lines.splice(i, 1)
  if (!form.lines.length) form.lines.push(emptyLine())
}

function mergeLines(i, j) {
  if (i === j) return
  const keep = num(form.lines[i].applyQty) + num(form.lines[j].applyQty)
  form.lines.splice(j, 1)
  const idx = j < i ? i - 1 : i
  form.lines[idx].applyQty = keep
  ElMessage.success('已合并到第 ' + (idx + 1) + ' 行，共 ' + keep)
}

const formTotal = computed(() => num(form.lines.reduce((s, l) => s + num(l.applyQty), 0)))

const formHints = computed(() => {
  const pairs = M.duplicatePairs(form.lines)
  return form.lines
    .map((l, i) => ({ l, i }))
    .filter((x) => x.l.materialCode)
    .map(({ l, i }) => {
      const dups = []
      pairs.forEach((pr) => {
        if (pr[0] === i) dups.push(pr[1])
        if (pr[1] === i) dups.push(pr[0])
      })
      return {
        name: l.materialName,
        unit: l.unit,
        available: M.availabilityText(l.materialCode),
        ref: M.refUsage(l.materialCode, form.reqNo),
        pipe: M.pipelineOf(l.materialCode, form.reqNo),
        dups
      }
    })
})

async function submitForm(submit) {
  if (saving.value) return
  saving.value = true
  try {
    const payload = {
      reqNo: form.reqNo,
      reqOrg: form.reqOrg,
      requisitioner: form.requisitioner,
      realUser: form.realUser,
      expectDate: form.expectDate,
      warehouse: form.warehouse,
      planTaskNo: form.planTaskNo,
      shipSection: form.shipSection,
      useType: form.useType,
      useDesc: form.useDesc,
      emergencyFlag: form.emergency,
      remark: form.remark,
      lines: form.lines,
      basis: form.basis
    }
    const r = M.save(payload, submit)
    if (!r.ok) {
      formErrors.value = r.errors || []
      fieldErrors.value = r.fieldErrors || {}
      lineErrors.value = r.lineErrors || {}
      ElMessage.warning((r.errors && r.errors[0]) || '请检查表单')
      return
    }
    ElMessage.success(submit ? '已提交，进入「部门负责人初审」' : '已保存草稿')
    formDlg.value = false
    await reload()
    await openDetail(r.reqNo)
  } finally {
    saving.value = false
  }
}

/* ------------------------------------------------------------ 详情 */

const detailDlg = ref(false)
const detail = ref(null)
const detailNo = ref('')
const editLines = ref([])
const auditing = ref(false)
const auditForm = reactive({ opinion: '' })
const basisDraft = ref([])
const basisForm = reactive({ name: '', note: '' })
const fileForm = reactive({ name: '', note: '' })

const canEditRow = computed(() => !!detail.value && ['草稿', '退回'].indexOf(detail.value.row.ui) >= 0)
const canEditBasis = computed(() => canEditRow.value)

const proposedTotal = computed(() => M.r2(editLines.value.reduce((s, l) => s + num(l.proposed), 0)))
const reducedLines = computed(() => editLines.value.filter((l) => Math.abs(num(l.proposed) - num(l.applyQty)) > 0.0001))

async function openDetail(reqNo) {
  await M.ensureLoaded()
  M.invalidate()
  const d = M.detailOf(reqNo)
  if (!d) {
    ElMessage.error('单据不存在：' + reqNo)
    return
  }
  detailNo.value = reqNo
  detail.value = d
  editLines.value = d.lines.map((l) => Object.assign({}, l, {
    proposed: num(l.proposed),
    judgement: l.judgement || '',
    problem: false
  }))
  auditForm.opinion = ''
  basisDraft.value = (d.basis || []).map((b) => Object.assign({}, b))
  basisForm.name = ''
  basisForm.note = ''
  fileForm.name = ''
  fileForm.note = ''
  detailDlg.value = true
}

async function refreshDetail() {
  if (!detailNo.value) return
  const d = M.detailOf(detailNo.value)
  if (!d) return
  detail.value = d
  editLines.value = d.lines.map((l) => Object.assign({}, l, {
    proposed: num(l.proposed),
    judgement: l.judgement || '',
    problem: false
  }))
  basisDraft.value = (d.basis || []).map((b) => Object.assign({}, b))
}

async function doPass() {
  if (auditing.value) return
  auditing.value = true
  try {
    const r = M.audit(detailNo.value, {
      action: 'pass',
      node: detail.value.row.node,
      status: detail.value.row.status,
      version: detail.value.row.version,
      opinion: auditForm.opinion,
      lines: editLines.value.map((l) => ({
        materialCode: l.materialCode,
        approvedQty: num(l.proposed),
        judgement: l.judgement,
        note: l.note || ''
      })),
      submitKey: M.newSubmitKey('PASS')
    })
    if (!r.ok) {
      if (r.stale) {
        await ElMessageBox.alert(r.errors[0], '单据已被处理', { type: 'warning', confirmButtonText: '刷新查看' })
        await refreshDetail()
        await reload()
      } else {
        ElMessage.error((r.errors && r.errors[0]) || '审批失败')
      }
      return
    }
    ElMessage.success(r.result.status === '已批准' ? '已核准，单据进入「发放出库」待发放' : '已通过，流转到「' + nextNodeName(r.result.status) + '」')
    await refreshDetail()
    await reload()
  } finally {
    auditing.value = false
  }
}

async function doReturn() {
  if (auditing.value) return
  const codes = editLines.value.filter((l) => l.problem).map((l) => l.materialCode)
  if (!codes.length) {
    ElMessage.warning('退回前请在上表勾选问题行')
    return
  }
  if (!String(auditForm.opinion || '').trim()) {
    ElMessage.warning('退回需要填写审核意见（问题与整改要求）')
    return
  }
  auditing.value = true
  try {
    const r = M.audit(detailNo.value, {
      action: 'return',
      node: detail.value.row.node,
      status: detail.value.row.status,
      version: detail.value.row.version,
      opinion: auditForm.opinion,
      problemCodes: codes,
      lines: [],
      submitKey: M.newSubmitKey('RET')
    })
    if (!r.ok) {
      if (r.stale) {
        await ElMessageBox.alert(r.errors[0], '单据已被处理', { type: 'warning', confirmButtonText: '刷新查看' })
        await refreshDetail()
        await reload()
      } else {
        ElMessage.error((r.errors && r.errors[0]) || '退回失败')
      }
      return
    }
    ElMessage.success('已退回申请人修改，问题行与意见已记入留痕')
    await refreshDetail()
    await reload()
  } finally {
    auditing.value = false
  }
}

function editFromDetail() {
  const row = detail.value.row
  detailDlg.value = false
  openEdit(row)
}

function appendBasis() {
  if (!basisForm.name.trim()) {
    ElMessage.warning('请填写依据名称')
    return
  }
  basisDraft.value.push({ name: basisForm.name.trim(), note: basisForm.note.trim() })
  basisForm.name = ''
  basisForm.note = ''
}

function removeBasis(i) {
  basisDraft.value.splice(i, 1)
}

async function saveBasis() {
  const r = M.setBasis(detailNo.value, basisDraft.value)
  if (!r.ok) {
    ElMessage.error((r.errors && r.errors[0]) || '保存失败')
    return
  }
  ElMessage.success('依据已补充')
  await refreshDetail()
  await reload()
}

function saveFile() {
  if (!fileForm.name.trim()) {
    ElMessage.warning('请填写附件名称')
    return
  }
  const list = M.addFile(detailNo.value, { name: fileForm.name.trim(), note: fileForm.note.trim() })
  detail.value.files = list
  fileForm.name = ''
  fileForm.note = ''
  ElMessage.success('已登记附件清单（仅记录名称与说明）')
}

function toIssue(reqNo) {
  router.push({ path: '/mat_outbound', query: { req: reqNo } })
}

function toIssueVoucher(outboundNo) {
  router.push({ path: '/mat_outbound', query: { outbound: outboundNo } })
}

onMounted(reload)
</script>

<style scoped>
.page-wrap { padding: 16px 18px 24px; }
.crumb { margin-bottom: 10px; }
.page-head { display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: 12px; }
.page-head h3 { margin: 0 0 4px; font-size: 20px; color: #1e2b3c; }
.ph-main .sub { font-size: 12px; color: #6b7686; max-width: 940px; line-height: 1.7; }
.data-warn { color: #c4561e; }
.head-actions { display: flex; gap: 8px; flex-shrink: 0; }
.filter-panel { padding: 4px 14px 12px; margin-bottom: 12px; }
.wk-tabs :deep(.el-tabs__header) { margin-bottom: 10px; }
.tab-count { display: inline-block; min-width: 18px; margin-left: 4px; padding: 0 5px; border-radius: 9px; background: #eef2f7; color: #5b6573; font-size: 11px; text-align: center; }
.tab-count.warn { background: #fff2e6; color: #b25f12; }
.f-line { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; flex-wrap: wrap; }
.f-form :deep(.el-form-item) { margin-bottom: 6px; margin-right: 10px; }
.f-actions { display: flex; gap: 8px; }
.list-panel { padding: 12px 14px 14px; }
.list-head { display: flex; align-items: baseline; gap: 10px; margin-bottom: 8px; }
.toolbar-title { font-size: 14px; font-weight: 600; color: #1e2b3c; }
.muted { font-size: 12px; color: #8a94a3; }
.wk-table :deep(.el-table__row) { cursor: pointer; }
.no-link { font-variant-numeric: tabular-nums; font-weight: 600; }
.em-tag { margin-left: 4px; }
.sign-tag { margin-left: 6px; transform: scale(0.92); }
.seq-tag { margin-right: 4px; }
.who-sub { font-size: 11px; color: #8a94a3; line-height: 1.5; }
.src-tag { margin-right: 6px; }
.reason-text { color: #43506b; font-size: 12px; }
.num-cell { font-size: 12px; color: #1f2d3d; }
.num-sub { font-size: 11px; color: #8a94a3; }
.amt-bad { color: #c4561e; font-weight: 600; }
.mono { font-variant-numeric: tabular-nums; }
.mono.small { font-size: 11px; }
.node-dot { display: inline-block; width: 7px; height: 7px; border-radius: 50%; margin-right: 6px; vertical-align: middle; background: #b6bfcc; }
.node-dot.is-run { background: #2f7ff5; }
.node-dot.is-ok { background: #14a06b; }
.node-dot.is-idle { background: #b6bfcc; }
.node-dot.is-danger { background: #e05252; }
.node-text { font-size: 12px; color: #43506b; }
.sec-empty { color: #9aa4b2; font-size: 12px; line-height: 1.8; }
.sec-title { display: flex; align-items: baseline; justify-content: space-between; margin: 2px 0 8px; font-size: 13px; font-weight: 600; color: #1e2b3c; }

/* 表单 */
.req-form { margin-bottom: 6px; }
.fr-row { display: flex; gap: 10px; }
.fr-row .el-form-item { flex: 1 1 0; }
.fr-2 { flex: 2 1 0 !important; }
.fr-3 { flex: 3 1 0 !important; }
.fr-9 { flex: 9 1 0 !important; }
.line-table :deep(.el-select) { width: 100%; }
.line-err { color: #c0392b; font-size: 11px; margin-top: 2px; }
.line-foot { display: flex; align-items: center; gap: 14px; margin: 8px 0 2px; }
.opt-name { color: #1f2d3d; }
.opt-code { float: right; color: #9aa4b2; font-size: 11px; margin-left: 10px; }
.mi-name { font-size: 12px; color: #1e2b3c; }
.mi-code { font-size: 11px; color: #8a94a3; }
.hint-list { margin-top: 8px; background: #f7f9fc; border: 1px solid #eef1f5; border-radius: 4px; padding: 7px 10px; }
.hint-row { font-size: 12px; color: #43506b; line-height: 2; display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
.hi-no { color: #8a94a3; }
.hi-name { color: #1e2b3c; font-weight: 600; }
.hi-sep { color: #d5dbe5; }
.hi-warn { color: #b25f12; }
.hi-dup { color: #b25f12; background: #fff8e6; border: 1px solid #f5e2b3; border-radius: 3px; padding: 1px 6px; }
.dlg-note { background: #fff8e6; border: 1px solid #f5e2b3; border-radius: 4px; color: #8a6100; font-size: 12px; line-height: 1.7; padding: 7px 10px; margin-top: 10px; }
.err-box { background: #fff6f6; border: 1px solid #f3d2d2; border-radius: 4px; padding: 8px 12px; margin-bottom: 10px; }
.eb-title { color: #c0392b; font-size: 12px; font-weight: 600; }
.eb-line { color: #a5453b; font-size: 12px; line-height: 1.9; }

/* 详情 */
.dh-main { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.dh-no { font-size: 16px; font-weight: 600; color: #1e2b3c; }
.dh-ver { font-size: 12px; color: #8a94a3; margin-left: 2px; }
.dh-sub { font-size: 12px; color: #8a94a3; margin-top: 4px; }
.dx { display: grid; grid-template-columns: 306px minmax(0, 1fr) 296px; gap: 12px; align-items: start; }
.dx-left, .dx-right { border: 1px solid #eef1f5; border-radius: 4px; padding: 10px; background: #fbfcfe; }
.dx-mid { min-width: 0; }
.dx-sec { margin-bottom: 14px; }
.dx-sec:last-child { margin-bottom: 0; }
.ds-title { font-size: 13px; font-weight: 600; color: #1e2b3c; margin-bottom: 7px; }
.dx-left :deep(.el-descriptions__label) { width: 88px; color: #6b7686; }
.dx-left :deep(.el-descriptions__content) { font-size: 12px; word-break: break-all; }
.file-row, .basis-row { font-size: 12px; color: #43506b; line-height: 1.9; display: flex; gap: 6px; align-items: baseline; flex-wrap: wrap; }
.fr-name { color: #1f2d3d; font-weight: 600; }
.file-add { display: flex; gap: 6px; margin-top: 6px; flex-wrap: wrap; align-items: center; }
.file-add .el-input { width: 116px; }
.file-add .el-input:first-child { width: 142px; }
.file-add .el-button { margin-left: 0; }
.basis-save { margin-top: 6px; }
.ver-row { font-size: 12px; color: #43506b; line-height: 1.9; display: flex; gap: 8px; flex-wrap: wrap; }
.cmp-table { font-size: 12px; }
.ref-cell { line-height: 1.4; }
.ref-none { color: #b25f12; background: #fff8e6; border-radius: 3px; padding: 1px 5px; font-size: 11px; }
.cmp-foot { display: flex; gap: 16px; flex-wrap: wrap; align-items: center; padding: 8px 10px; background: #f7f9fc; border-radius: 4px; font-size: 12px; color: #43506b; margin: 8px 0 12px; }
.cmp-foot b { color: #1e2b3c; }
.cmp-warn { color: #b25f12; }

.node-card { border: 1px solid #e3ebf6; background: #f5f9ff; border-radius: 4px; padding: 10px; margin-bottom: 10px; }
.node-card.is-done { background: #f7f9fc; border-color: #eaeff6; }
.nc-label { font-size: 11px; color: #8a94a3; }
.nc-name { font-size: 15px; font-weight: 600; color: #1e3a6b; margin: 2px 0 4px; }
.nc-meta { font-size: 12px; color: #43506b; line-height: 1.8; }
.nc-next { font-size: 12px; color: #2f6fd0; margin-top: 4px; }
.nc-line { height: 1px; background: #e3ebf6; margin: 8px 0; }
.nc-steps { display: flex; flex-direction: column; gap: 4px; }
.nc-step { display: flex; align-items: center; gap: 6px; font-size: 12px; color: #8a94a3; }
.nc-step .st-dot { width: 6px; height: 6px; border-radius: 50%; background: #cdd5e0; }
.nc-step.is-done { color: #0f7f56; }
.nc-step.is-done .st-dot { background: #14a06b; }
.nc-step.is-cur { color: #2f6fd0; font-weight: 600; }
.nc-step.is-cur .st-dot { background: #2f7ff5; }
.audit-box { border: 1px solid #eef1f5; border-radius: 4px; padding: 10px; background: #fff; }
.audit-tip { font-size: 11px; color: #b25f12; line-height: 1.7; margin-top: 6px; }
.audit-btns { display: flex; gap: 8px; margin-top: 10px; }
.audit-btns .el-button { flex: 1; }
.audit-note { font-size: 11px; color: #8a94a3; line-height: 1.7; margin-top: 6px; }
.side-acts { display: flex; flex-direction: column; gap: 8px; margin-top: 10px; }
.side-acts .el-button { margin-left: 0 !important; }
.side-note { font-size: 11px; color: #8a94a3; line-height: 1.7; margin-top: 8px; }
.dx-tl { margin-top: 14px; border-top: 1px dashed #e6eaf0; padding-top: 10px; }
.tl-table { font-size: 12px; }
.req-detail :deep(.el-dialog__body) { max-height: 76vh; overflow: auto; }
</style>
