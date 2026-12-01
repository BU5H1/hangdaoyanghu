<template>
  <div class="page-wrap">
    <el-breadcrumb separator="/" class="crumb">
      <el-breadcrumb-item>航道养护尺度动态管理</el-breadcrumb-item>
      <el-breadcrumb-item>养护物资器材管理</el-breadcrumb-item>
      <el-breadcrumb-item>采购申请审批</el-breadcrumb-item>
    </el-breadcrumb>

    <div class="page-head">
      <div class="ph-main">
        <h3>采购申请审批</h3>
        <div class="sub">
          从申请到到货一条线：编制 → 初审 → 复核 → 终审 → 采购执行 → 到货验收
          <span v-if="dataError" class="data-warn">· {{ dataError }}</span>
        </div>
      </div>
      <div class="head-actions">
        <el-button type="primary" :icon="Plus" @click="openCreate()">新建采购申请</el-button>
      </div>
    </div>

    <div class="panel filter-panel">
      <el-tabs v-model="tab" class="wk-tabs" @tab-change="reload">
        <el-tab-pane name="mine">
          <template #label>我的申请 <span class="tab-count">{{ counts.mine }}</span></template>
        </el-tab-pane>
        <el-tab-pane name="pending">
          <template #label>待我审批 <span class="tab-count warn">{{ counts.pending }}</span></template>
        </el-tab-pane>
        <el-tab-pane name="all">
          <template #label>全部记录 <span class="tab-count">{{ counts.all }}</span></template>
        </el-tab-pane>
      </el-tabs>

      <div class="f-line">
        <el-form :inline="true" class="f-form" @submit.prevent>
          <el-form-item label="申请部门">
            <el-select v-model="f.org" clearable placeholder="全部" style="width: 148px">
              <el-option v-for="o in orgOptions" :key="o" :label="o" :value="o" />
            </el-select>
          </el-form-item>
          <el-form-item label="需求日期">
            <el-date-picker
              v-model="range"
              type="daterange"
              value-format="YYYY-MM-DD"
              start-placeholder="起始"
              end-placeholder="截止"
              unlink-panels
              :clearable="false"
              style="width: 236px"
            />
          </el-form-item>
          <el-form-item label="状态">
            <el-select v-model="f.status" clearable placeholder="全部" style="width: 124px">
              <el-option v-for="s in STATUS_OPTIONS" :key="s" :label="s" :value="s" />
            </el-select>
          </el-form-item>
          <el-form-item label="来源">
            <el-select v-model="f.source" clearable placeholder="全部" style="width: 124px">
              <el-option v-for="s in SOURCES" :key="s" :label="s" :value="s" />
            </el-select>
          </el-form-item>
          <el-form-item label="关键词">
            <el-input v-model="f.keyword" clearable placeholder="申请号 / 用途 / 经办人" style="width: 200px" @keyup.enter="reload" />
          </el-form-item>
        </el-form>
        <div class="f-actions">
          <el-button @click="resetFilters">重置</el-button>
          <el-button type="primary" :icon="Search" @click="reload">查询</el-button>
        </div>
      </div>
    </div>

    <div class="panel list-panel">
      <div class="list-head">
        <span class="toolbar-title">{{ tabTitle }}</span>
        <span class="muted">共 {{ rows.length }} 张 · 点申请号查看详情与审批时间线</span>
      </div>

      <el-table :data="rows" stripe border class="wk-table" @row-click="(r) => openDetail(r.applyNo)">
        <el-table-column label="申请号" width="184">
          <template #default="{ row }">
            <el-link type="primary" :underline="false" class="no-link" @click.stop="openDetail(row.applyNo)">{{ row.applyNo }}</el-link>
          </template>
        </el-table-column>
        <el-table-column prop="applyOrg" label="申请部门" width="128" show-overflow-tooltip />
        <el-table-column label="用途" min-width="230" show-overflow-tooltip>
          <template #default="{ row }">
            <el-tag size="small" effect="plain" class="src-tag">{{ row.reasonType }}</el-tag>
            <span class="reason-text">{{ row.reason }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="expectDate" label="期望到货" width="112" />
        <el-table-column label="估算金额" width="132" align="right">
          <template #default="{ row }">
            <span class="amt">¥{{ money(row.totalAmount) }}</span>
            <div v-if="row.unpriced" class="unpriced">{{ row.unpriced }} 行待询价</div>
          </template>
        </el-table-column>
        <el-table-column label="当前节点" width="188">
          <template #default="{ row }">
            <span class="node-dot" :class="nodeClass(row.status)" />
            <span class="node-text">{{ row.node }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="applicant" label="经办人" width="130" show-overflow-tooltip />
        <el-table-column prop="updatedAt" label="更新时间" width="172" />
        <template #empty>
          <div class="empty-block">
            <el-icon class="empty-icon"><Files /></el-icon>
            <p>当前条件下没有采购申请</p>
            <span>可切到「全部记录」或清空筛选后再看</span>
          </div>
        </template>
      </el-table>
    </div>

    <!-- 新建 / 编辑 -->
    <el-dialog v-model="editor.visible" :title="editor.applyNo ? '编辑采购申请 · ' + editor.applyNo : '新建采购申请'" width="1120px" top="4vh" destroy-on-close>
      <div class="ed-head">
        <el-form :inline="true" class="ed-form" label-width="86px">
          <el-form-item label="申请部门" required :error="editor.fieldErrors.applyOrg">
            <el-select v-model="editor.form.applyOrg" placeholder="选择部门" style="width: 168px">
              <el-option v-for="o in orgOptions" :key="o" :label="o" :value="o" />
            </el-select>
          </el-form-item>
          <el-form-item label="计划/任务">
            <el-select v-model="editor.form.planTaskNo" clearable filterable allow-create placeholder="可选" style="width: 168px">
              <el-option v-for="p in planOptions" :key="p" :label="p" :value="p" />
            </el-select>
          </el-form-item>
          <el-form-item label="来源">
            <el-select v-model="editor.form.reasonType" style="width: 140px">
              <el-option v-for="s in SOURCES" :key="s" :label="s" :value="s" />
            </el-select>
          </el-form-item>
          <el-form-item label="需要日期" required :error="editor.fieldErrors.expectDate">
            <el-date-picker v-model="editor.form.expectDate" type="date" value-format="YYYY-MM-DD" placeholder="选择日期" style="width: 150px" />
          </el-form-item>
          <el-form-item label="收货仓库" required :error="editor.fieldErrors.warehouse">
            <el-select v-model="editor.form.warehouse" style="width: 150px">
              <el-option v-for="w in whOptions" :key="w" :label="w" :value="w" />
            </el-select>
          </el-form-item>
          <el-form-item label="建议供应商">
            <el-input v-model="editor.form.supplierSuggest" placeholder="可选，多家用；分隔" style="width: 210px" />
          </el-form-item>
        </el-form>

        <el-form label-width="86px" class="ed-reason">
          <el-form-item label="申请理由" required :error="editor.fieldErrors.reason">
            <el-input
              v-model="editor.form.reason"
              type="textarea"
              :rows="2"
              maxlength="300"
              show-word-limit
              placeholder="写清库存现状、消耗测算与本次采购的用途，审批人按这段判断必要性"
            />
          </el-form-item>
        </el-form>

        <div class="ed-files">
          <span class="ef-label">计划 / 询价资料</span>
          <el-upload :auto-upload="false" :show-file-list="false" multiple :on-change="onPickFile">
            <el-button size="small" :icon="Upload">选择文件</el-button>
          </el-upload>
          <span v-if="!editor.form.files.length" class="ef-none">未上传（支持计划单、询价单，演示环境只记录文件名）</span>
          <el-tag v-for="(fl, i) in editor.form.files" :key="fl + i" closable size="small" class="ef-tag" @close="editor.form.files.splice(i, 1)">
            {{ fl }}
          </el-tag>
        </div>
      </div>

      <div class="ed-items">
        <div class="ei-head">
          <span class="toolbar-title">物资明细</span>
          <span class="muted">从物资目录选取，自动带出规格、单位与库存快照；缺参考价的行标「待询价」</span>
          <el-button size="small" type="primary" plain :icon="Plus" @click="addLine">添加物资</el-button>
        </div>

        <el-table :data="editor.items" border size="small" class="ei-table" :row-class-name="lineRowClass">
          <el-table-column label="#" width="46" align="center">
            <template #default="{ $index }"><span class="line-no">{{ $index + 1 }}</span></template>
          </el-table-column>
          <el-table-column label="物资" min-width="240">
            <template #default="{ row }">
              <el-select
                v-model="row.materialCode"
                filterable
                placeholder="按编码 / 名称搜索"
                style="width: 100%"
                @change="(v) => onPickMaterial(row, v)"
              >
                <el-option v-for="m in materialOptions" :key="m.code" :label="m.code + ' ' + m.name" :value="m.code">
                  <span class="opt-code">{{ m.code }}</span>
                  <span class="opt-name">{{ m.name }}</span>
                  <span class="opt-stock">现存 {{ m.onHand }} {{ m.unit }}</span>
                </el-option>
              </el-select>
              <div v-if="row.materialCode" class="mi-meta">
                <span>{{ row.specModel || '无规格' }}</span>
                <span>· 单位 {{ row.unit || '—' }}</span>
                <span>· 库存快照 {{ row.onHand }}（可用 {{ row.available }}）</span>
              </div>
            </template>
          </el-table-column>
          <el-table-column label="申请量" width="112">
            <template #default="{ row }">
              <el-input-number v-model="row.applyQty" :min="0" :step="1" controls-position="right" style="width: 100%" />
            </template>
          </el-table-column>
          <el-table-column label="参考单价" width="126">
            <template #default="{ row }">
              <el-input-number v-model="row.refPrice" :min="0" :step="10" :precision="2" controls-position="right" style="width: 100%" />
              <div v-if="!num(row.refPrice)" class="wait-price">待询价</div>
            </template>
          </el-table-column>
          <el-table-column label="来源" width="126">
            <template #default="{ row }">
              <el-select v-model="row.source" size="small" style="width: 100%">
                <el-option v-for="s in LINE_SOURCES" :key="s" :label="s" :value="s" />
              </el-select>
            </template>
          </el-table-column>
          <el-table-column label="小计" width="112" align="right">
            <template #default="{ row }">
              <span v-if="num(row.refPrice)">¥{{ money(num(row.applyQty) * num(row.refPrice)) }}</span>
              <span v-else class="wait-price">—</span>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="66" align="center">
            <template #default="{ $index }">
              <el-button link type="danger" size="small" @click="editor.items.splice($index, 1)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>

        <div class="ei-foot">
          <span>明细 {{ editor.items.length }} 行 · 估算合计 ¥{{ money(editorTotal) }}</span>
          <span v-if="unpricedLines" class="wait-price">{{ unpricedLines }} 行待询价，未计入合计</span>
        </div>

        <div v-if="editor.errors.length" class="err-box">
          <div class="eb-title"><el-icon><Warning /></el-icon>有 {{ editor.errors.length }} 处需要先处理</div>
          <div v-for="(e, i) in editor.errors" :key="i" class="eb-line">{{ e }}</div>
          <div v-if="editor.dup.length" class="eb-dup">
            疑似重复：
            <el-link v-for="d in editor.dup" :key="d" type="primary" :underline="false" @click="openDup(d)">{{ d }}</el-link>
          </div>
        </div>
      </div>

      <template #footer>
        <span class="dlg-foot-note">保存草稿不校验流程节点；提交后进入「待初审」，由申请部门负责人处理</span>
        <el-button @click="editor.visible = false">取消</el-button>
        <el-button :loading="saving" @click="doSave(false)">保存草稿</el-button>
        <el-button type="primary" :loading="saving" @click="doSave(true)">提交审批</el-button>
      </template>
    </el-dialog>

    <!-- 详情 -->
    <el-drawer v-model="detail.visible" :size="960" :with-header="false" class="pd-drawer">
      <template v-if="detail.row">
        <div class="dw-head">
          <div>
            <span class="dw-title">{{ detail.row.applyNo }}</span>
            <el-tag size="small" :type="statusTag(detail.row.status)" class="dw-status">{{ detail.row.status }}</el-tag>
          </div>
          <div class="dw-actions">
            <el-button v-if="detail.row.status === '草稿'" size="small" :icon="Edit" @click="openCreate(detail.row.applyNo)">编辑草稿</el-button>
            <el-button size="small" @click="detail.visible = false">关闭</el-button>
          </div>
        </div>

        <div class="dw-body">
          <div class="dw-left">
            <section class="dw-sec">
              <div class="ds-title">申请信息</div>
              <el-descriptions :column="2" border size="small" label-width="92px">
                <el-descriptions-item label="申请部门">{{ detail.row.applyOrg }}</el-descriptions-item>
                <el-descriptions-item label="经办人">{{ detail.row.applicant }}</el-descriptions-item>
                <el-descriptions-item label="来源">{{ detail.row.reasonType }}</el-descriptions-item>
                <el-descriptions-item label="计划/任务">{{ detail.row.planTaskNo || '—' }}</el-descriptions-item>
                <el-descriptions-item label="申请日期">{{ detail.row.applyDate || '—' }}</el-descriptions-item>
                <el-descriptions-item label="需要日期">{{ detail.row.expectDate || '—' }}</el-descriptions-item>
                <el-descriptions-item label="收货仓库">{{ detail.row.warehouse }}</el-descriptions-item>
                <el-descriptions-item label="当前节点">{{ detail.row.node }}</el-descriptions-item>
                <el-descriptions-item label="估算金额">¥{{ money(detail.row.totalAmount) }}</el-descriptions-item>
                <el-descriptions-item label="批准金额">¥{{ money(detail.row.approvedAmount) }}</el-descriptions-item>
                <el-descriptions-item label="申请理由" :span="2">{{ detail.row.reason || '—' }}</el-descriptions-item>
                <el-descriptions-item label="建议供应商" :span="2">{{ detail.row.supplierSuggest || '—' }}</el-descriptions-item>
              </el-descriptions>
            </section>

            <section class="dw-sec">
              <div class="ds-title">附件</div>
              <div v-if="!detail.row.files.length" class="sec-empty">未上传计划或询价资料</div>
              <div v-else class="file-list">
                <span v-for="(fl, i) in detail.row.files" :key="fl + i" class="file-chip"><el-icon><Document /></el-icon>{{ fl }}</span>
              </div>
            </section>

            <section class="dw-sec">
              <div class="ds-title">物资明细</div>
              <el-table :data="detail.items" border size="small" class="dw-table">
                <el-table-column label="物资" min-width="200">
                  <template #default="{ row }">
                    <div class="mi-name">{{ row.materialName }}</div>
                    <div class="mi-code">{{ row.materialCode }} · {{ row.specModel || '无规格' }}</div>
                  </template>
                </el-table-column>
                <el-table-column prop="unit" label="单位" width="66" />
                <el-table-column prop="applyQty" label="申请量" width="86" align="right" />
                <el-table-column label="参考单价" width="104" align="right">
                  <template #default="{ row }">
                    <span v-if="num(row.refPrice)">¥{{ money(row.refPrice) }}</span>
                    <el-tag v-else size="small" type="warning" effect="light">待询价</el-tag>
                  </template>
                </el-table-column>
                <el-table-column label="金额" width="108" align="right">
                  <template #default="{ row }">
                    <span v-if="row.amount != null">¥{{ money(row.amount) }}</span>
                    <span v-else>—</span>
                  </template>
                </el-table-column>
                <el-table-column label="核准量" width="86" align="right">
                  <template #default="{ row }">
                    <span :class="{ 'q-cut': num(row.approvedQty) && num(row.approvedQty) !== num(row.applyQty) }">
                      {{ num(row.approvedQty) || num(row.applyQty) }}
                    </span>
                  </template>
                </el-table-column>
              </el-table>
            </section>

            <section v-if="detail.versions.length" class="dw-sec">
              <div class="ds-title">版本与差异</div>
              <div class="ver-tip">已退回 {{ detail.versions.length }} 次，保留退回前版本；下表对比「上一版 → 当前」</div>
              <el-table :data="detail.diff" border size="small" class="dw-table">
                <el-table-column label="物资" min-width="190">
                  <template #default="{ row }">
                    <span>{{ row.materialName }}</span>
                    <span class="mi-code">{{ row.materialCode }}</span>
                  </template>
                </el-table-column>
                <el-table-column label="申请量（原 → 现）" width="170">
                  <template #default="{ row }">
                    <span :class="{ 'v-chg': row.changed }">{{ row.qty[0] == null ? '—' : row.qty[0] }} → {{ row.qty[1] == null ? '—' : row.qty[1] }}</span>
                  </template>
                </el-table-column>
                <el-table-column label="参考单价（原 → 现）" width="180">
                  <template #default="{ row }">
                    <span :class="{ 'v-chg': row.changed }">{{ row.price[0] == null ? '待询价' : '¥' + money(row.price[0]) }} → {{ row.price[1] == null ? '待询价' : '¥' + money(row.price[1]) }}</span>
                  </template>
                </el-table-column>
              </el-table>
            </section>

            <section v-if="detail.showTracking" class="dw-sec">
              <div class="ds-title">
                到货跟踪
                <el-button link type="primary" size="small" @click="openInbounds">查看关联入库单</el-button>
              </div>
              <el-table :data="detail.tracking" border size="small" class="dw-table">
                <el-table-column label="物资" min-width="190">
                  <template #default="{ row }">
                    <span>{{ row.materialName }}</span>
                    <span class="mi-code">{{ row.materialCode }}</span>
                  </template>
                </el-table-column>
                <el-table-column prop="unit" label="单位" width="66" />
                <el-table-column prop="approvedQty" label="核准量" width="92" align="right" />
                <el-table-column prop="receivedQty" label="已实收" width="92" align="right" />
                <el-table-column label="待到货" width="98" align="right">
                  <template #default="{ row }">
                    <span :class="{ 'q-cut': num(row.pendingQty) > 0 }">{{ row.pendingQty }}</span>
                  </template>
                </el-table-column>
              </el-table>
              <div v-if="!detail.inbounds.length" class="sec-empty">该申请暂无可关联的入库单（演示种子只录入了部分采购入库单）</div>
            </section>

            <section v-if="detail.canApprove.ok" class="dw-sec approve-box">
              <div class="ds-title">审批处理</div>
              <div class="ap-tip">可逐行调整核准量并填写调整理由；调整后须说明原因，通过后按核准量执行</div>
              <el-table :data="approve.lines" border size="small" class="dw-table">
                <el-table-column label="物资" min-width="180">
                  <template #default="{ row }">
                    <span>{{ row.materialName }}</span>
                    <span class="mi-code">{{ row.materialCode }}</span>
                  </template>
                </el-table-column>
                <el-table-column prop="applyQty" label="申请量" width="82" align="right" />
                <el-table-column label="核准量" width="120">
                  <template #default="{ row }">
                    <el-input-number v-model="row.approvedQty" :min="0" :step="1" size="small" controls-position="right" style="width: 100%" />
                  </template>
                </el-table-column>
                <el-table-column label="调整理由" min-width="170">
                  <template #default="{ row }">
                    <el-input v-model="row.reason" size="small" :disabled="!adjusted(row)" placeholder="调整了核准量才需要填" />
                  </template>
                </el-table-column>
              </el-table>
              <el-form label-width="70px" class="ap-comment">
                <el-form-item label="审批意见">
                  <el-input v-model="approve.comment" type="textarea" :rows="2" maxlength="200" show-word-limit placeholder="通过可写简要意见；退回修改必须写明原因" />
                </el-form-item>
              </el-form>
              <div v-if="approve.error" class="ap-error">{{ approve.error }}</div>
              <div v-if="approve.done" class="ap-done">
                {{ approve.done }}
              </div>
              <div class="ap-btns">
                <el-button type="primary" :loading="approve.busy" @click="doApprove('pass')">通过</el-button>
                <el-button :loading="approve.busy" @click="doApprove('return')">退回修改</el-button>
                <el-tooltip content="演示配置：仅分管领导可终止申请" placement="top">
                  <span>
                    <el-button type="danger" plain :disabled="!canTerminate" :loading="approve.busy" @click="doApprove('terminate')">终止申请</el-button>
                  </span>
                </el-tooltip>
              </div>
            </section>
          </div>

          <aside class="dw-right">
            <div class="ds-title">审批时间线</div>
            <div class="tl">
              <div v-for="(n, i) in detail.timeline" :key="i" class="tl-item" :class="{ last: i === detail.timeline.length - 1 }">
                <span class="tl-dot" :class="tlClass(n.action)" />
                <div class="tl-body">
                  <div class="tl-top">
                    <span class="tl-stage">{{ n.stage }}</span>
                    <span class="tl-action" :class="tlClass(n.action)">{{ n.action }}</span>
                  </div>
                  <div class="tl-meta">{{ n.role }} · {{ n.operator }}</div>
                  <div class="tl-time">{{ n.at }}</div>
                  <div v-if="n.comment" class="tl-comment">{{ n.comment }}</div>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </template>
    </el-drawer>

    <!-- 关联入库单 -->
    <el-dialog v-model="inboundDlg.visible" :title="'关联入库单 · ' + inboundDlg.applyNo" width="900px">
      <el-table v-if="inboundDlg.rows.length" :data="inboundDlg.rows" border size="small" max-height="420">
        <el-table-column prop="inboundNo" label="入库单号" width="190" />
        <el-table-column prop="inboundType" label="类型" width="96" />
        <el-table-column label="物资" min-width="180">
          <template #default="{ row }">{{ row.materialName }} <span class="mi-code">{{ row.materialCode }}</span></template>
        </el-table-column>
        <el-table-column prop="batchNo" label="批次" width="196" show-overflow-tooltip />
        <el-table-column label="数量" width="96" align="right">
          <template #default="{ row }">{{ row.qty }} {{ row.unit }}</template>
        </el-table-column>
        <el-table-column prop="warehouse" label="仓库" width="104" />
        <el-table-column prop="inboundAt" label="入库时间" width="160" />
        <el-table-column prop="operator" label="经办" width="96" />
      </el-table>
      <div v-else class="sec-empty">该申请暂无可关联的入库单（演示种子只录入了部分采购入库单）</div>
      <div v-if="inboundDlg.rows.length" class="dlg-note">
        按入库单的采购单号匹配；演示种子只录入了部分采购入库单，物料行可能与申请明细不完全对应，可按入库单号到台账页核对。
      </div>
      <template #footer><el-button @click="inboundDlg.visible = false">关闭</el-button></template>
    </el-dialog>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Document, Edit, Files, Plus, Search, Upload, Warning } from '@element-plus/icons-vue'
import * as M from '../mock/mat-purchase'

const {
  SOURCES, LINE_SOURCES, STATUS_OPTIONS, num, money
} = M

const loading = ref(true)
const saving = ref(false)
const dataError = ref('')
const tab = ref('all')
const rows = ref([])
const counts = reactive({ mine: 0, pending: 0, all: 0 })
const orgOptions = ref([])
const whOptions = ref([])
const planOptions = ref([])
const materialOptions = ref([])

const f = reactive({ org: '', status: '', source: '', keyword: '' })
const range = ref([])

watch(range, (v) => {
  f.from = (v && v[0]) || ''
  f.to = (v && v[1]) || ''
})

const tabTitle = computed(() => (tab.value === 'mine' ? '我的申请' : tab.value === 'pending' ? '待我审批' : '全部记录'))

const editor = reactive({
  visible: false,
  applyNo: '',
  fieldErrors: {},
  errors: [],
  dup: [],
  items: [],
  form: emptyForm()
})

const detail = reactive({
  visible: false,
  applyNo: '',
  row: null,
  items: [],
  timeline: [],
  versions: [],
  diff: [],
  tracking: [],
  showTracking: false,
  inbounds: [],
  canApprove: { ok: false, why: '' }
})

const approve = reactive({ lines: [], comment: '', error: '', done: '', busy: false })
const inboundDlg = reactive({ visible: false, applyNo: '', rows: [] })

const editorTotal = computed(() => editor.items.reduce((s, i) => s + (num(i.refPrice) ? num(i.applyQty) * num(i.refPrice) : 0), 0))
const unpricedLines = computed(() => editor.items.filter((i) => !num(i.refPrice)).length)
const adjusted = (line) => num(line.approvedQty) !== num(line.applyQty)
const canTerminate = computed(() => M.permissions().terminate && detail.row && detail.row.status === '待终审')

function emptyForm() {
  return { applyOrg: '', planTaskNo: '', reasonType: '补库', reason: '', expectDate: '', warehouse: '海口仓库', supplierSuggest: '', files: [] }
}

function statusTag(s) {
  if (s === '草稿') return 'info'
  if (s === '已驳回') return 'danger'
  if (['待初审', '待复核', '待终审'].indexOf(s) >= 0) return 'warning'
  if (s === '已完成') return 'success'
  return 'primary'
}

function nodeClass(s) {
  if (s === '已驳回') return 'is-danger'
  if (s === '草稿') return 'is-idle'
  if (s === '已完成') return 'is-ok'
  return 'is-run'
}

function tlClass(action) {
  if (action === '退回修改' || action === '终止') return 'is-danger'
  if (action === '通过' || action === '全部入库') return 'is-ok'
  if (action === '处理中') return 'is-run'
  return 'is-idle'
}

function lineRowClass({ rowIndex }) {
  return editor.errors.length && editor.items[rowIndex] && !num(editor.items[rowIndex].applyQty) ? 'is-bad-row' : ''
}

async function reload() {
  loading.value = true
  try {
    await M.ensureLoaded()
    dataError.value = M._state.error || ''
    orgOptions.value = M.orgs()
    whOptions.value = M.warehouses()
    planOptions.value = M.planTasks()
    materialOptions.value = M.materialOptions()
    rows.value = M.tabRows(tab.value, f)
    counts.mine = M.tabRows('mine', f).length
    counts.pending = M.tabRows('pending', f).length
    counts.all = M.tabRows('all', f).length
  } catch (e) {
    dataError.value = '加载失败：' + (e && e.message ? e.message : e)
  } finally {
    loading.value = false
  }
}

function resetFilters() {
  f.org = ''
  f.status = ''
  f.source = ''
  f.keyword = ''
  range.value = []
  f.from = ''
  f.to = ''
  reload()
}

onMounted(reload)

/* ------------------------------------------------------------ 新建 / 编辑 */

function openCreate(applyNo) {
  editor.applyNo = applyNo || ''
  editor.fieldErrors = {}
  editor.errors = []
  editor.dup = []
  const row = applyNo ? M.applyOf(applyNo) : null
  editor.form = row
    ? {
        applyOrg: row.applyOrg,
        planTaskNo: row.planTaskNo || '',
        reasonType: row.reasonType,
        reason: row.reason,
        expectDate: row.expectDate,
        warehouse: row.warehouse,
        supplierSuggest: row.supplierSuggest || '',
        files: (row.files || []).slice()
      }
    : emptyForm()
  editor.items = row
    ? row.items.map((i) => ({
        key: i.key,
        materialCode: i.materialCode,
        materialName: i.materialName,
        specModel: i.specModel,
        unit: i.unit,
        onHand: stockOf(i.materialCode).onHand,
        available: stockOf(i.materialCode).available,
        applyQty: num(i.applyQty),
        refPrice: num(i.refPrice),
        source: i.source || '库存补库'
      }))
    : []
  if (!editor.items.length) addLine()
  editor.visible = true
  detail.visible = false
}

function stockOf(code) {
  const m = materialOptions.value.filter((x) => x.code === code)[0]
  return { onHand: m ? m.onHand : '—', available: m ? m.available : '—' }
}

function addLine() {
  editor.items.push({
    key: '',
    materialCode: '',
    materialName: '',
    specModel: '',
    unit: '',
    onHand: '—',
    available: '—',
    applyQty: 1,
    refPrice: 0,
    source: '库存补库'
  })
}

function onPickMaterial(row, code) {
  const m = materialOptions.value.filter((x) => x.code === code)[0]
  if (!m) return
  row.materialName = m.name
  row.specModel = m.spec
  row.unit = m.unit
  row.onHand = m.onHand
  row.available = m.available
  if (!row.refPrice) row.refPrice = m.price || 0
}

function onPickFile(file) {
  if (file && file.name && editor.form.files.indexOf(file.name) < 0) editor.form.files.push(file.name)
}

function payload() {
  return {
    applyNo: editor.applyNo,
    applyOrg: editor.form.applyOrg,
    planTaskNo: editor.form.planTaskNo,
    reasonType: editor.form.reasonType,
    reason: editor.form.reason,
    expectDate: editor.form.expectDate,
    warehouse: editor.form.warehouse,
    supplierSuggest: editor.form.supplierSuggest,
    files: editor.form.files,
    items: editor.items.filter((i) => i.materialCode)
  }
}

async function doSave(submit) {
  const p = payload()
  const v = M.validate(p)
  editor.fieldErrors = v.fieldErrors || {}
  editor.errors = v.errors || []
  editor.dup = v.dup || []
  if (!v.ok) {
    const firstLine = Object.keys(v.lineErrors || {})[0]
    if (firstLine != null) {
      editor.errors = editor.errors.concat('第 ' + (Number(firstLine) + 1) + ' 行：' + v.lineErrors[firstLine])
    }
    if (v.dup && v.dup.length) ElMessage.warning('疑似重复申请，请先核对已有申请')
    return
  }
  saving.value = true
  try {
    const res = M.save(p, submit)
    if (!res.ok) {
      editor.errors = res.errors || ['保存失败']
      editor.fieldErrors = res.fieldErrors || {}
      return
    }
    ElMessage.success(submit ? '已提交审批，等待初审：' + res.applyNo : '草稿已保存：' + res.applyNo + '（刷新不丢）')
    editor.visible = false
    await reload()
    openDetail(res.applyNo)
  } finally {
    saving.value = false
  }
}

function openDup(label) {
  const no = String(label).split(' ')[0]
  openDetail(no)
}

/* ------------------------------------------------------------ 详情 */

function openDetail(applyNo) {
  const row = M.applyOf(applyNo)
  if (!row) return
  detail.applyNo = applyNo
  detail.row = row
  detail.items = M.itemsOf(applyNo)
  detail.timeline = M.timelineOf(applyNo)
  detail.versions = M.versionsOf(applyNo)
  detail.diff = M.diffOf(applyNo)
  detail.tracking = M.trackingOf(applyNo)
  // 「通过后展示核准量、已实收、待到货」：审批通过及之后的环节才显示跟踪
  detail.showTracking = ['已批准', '采购执行中', '部分到货', '已完成'].indexOf(row.status) >= 0
  detail.inbounds = M.inboundsOf(applyNo)
  detail.canApprove = M.canApprove(row)
  approve.lines = detail.items.map((i) => ({
    key: i.key || M.rowKey(i),
    materialCode: i.materialCode,
    materialName: i.materialName,
    applyQty: num(i.applyQty),
    refPrice: num(i.refPrice),
    approvedQty: num(i.approvedQty) || num(i.applyQty),
    reason: ''
  }))
  approve.comment = ''
  approve.error = ''
  approve.done = ''
  detail.visible = true
}

function openInbounds() {
  inboundDlg.applyNo = detail.applyNo
  inboundDlg.rows = M.inboundsOf(detail.applyNo)
  inboundDlg.visible = true
}

async function doApprove(action) {
  if (action === 'terminate') {
    try {
      await ElMessageBox.confirm('终止后申请不再流转，是否继续？', '终止申请', { type: 'warning' })
    } catch (e) {
      return
    }
  }
  approve.busy = true
  approve.error = ''
  try {
    const res = M.approve(detail.applyNo, action, { lines: approve.lines, comment: approve.comment, expectedStatus: detail.row.status })
    if (!res.ok) {
      approve.error = res.error
      return
    }
    if (res.duplicate) {
      const msg = res.stale
        ? '该申请已流转到「' + res.result.status + '」（' + res.result.at + '，' + res.result.by + '），本次动作未重复执行'
        : '该节点已提交过相同动作，返回已有结果：' + res.result.status + '（' + res.result.at + '，' + res.result.by + '）'
      ElMessage.info(res.stale ? '状态已变化，未重复执行，已刷新为最新结果' : '重复提交：已是相同结果，未重复记录')
      await reload()
      openDetail(detail.applyNo)
      approve.done = msg
      return
    }
    ElMessage.success(action === 'pass' ? '已通过，流转到：' + res.result.status : action === 'return' ? '已退回修改' : '已终止申请')
    await reload()
    openDetail(detail.applyNo)
  } finally {
    approve.busy = false
  }
}
</script>

<style scoped>
.page-wrap { padding: 16px 18px 24px; }
.crumb { margin-bottom: 10px; }
.page-head { display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: 12px; }
.page-head h3 { margin: 0 0 4px; font-size: 20px; color: #1e2b3c; }
.page-head .sub { font-size: 12px; color: #6b7686; }
.data-warn { color: #c4561e; }
.filter-panel { padding: 4px 14px 12px; margin-bottom: 12px; }
.wk-tabs :deep(.el-tabs__header) { margin-bottom: 10px; }
.tab-count { display: inline-block; min-width: 18px; margin-left: 4px; padding: 0 5px; border-radius: 9px; background: #eef2f7; color: #5b6573; font-size: 11px; text-align: center; }
.tab-count.warn { background: #fff2e6; color: #b25f12; }
.f-line { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; flex-wrap: wrap; }
.f-form :deep(.el-form-item) { margin-bottom: 6px; margin-right: 10px; }
.f-actions { padding-top: 2px; }
.list-panel { padding: 12px 14px 14px; }
.list-head { display: flex; align-items: baseline; gap: 10px; margin-bottom: 8px; }
.toolbar-title { font-size: 14px; font-weight: 600; color: #1e2b3c; }
.muted { font-size: 12px; color: #8a94a3; }
.wk-table :deep(.el-table__row) { cursor: pointer; }
.no-link { font-variant-numeric: tabular-nums; font-weight: 600; }
.src-tag { margin-right: 6px; }
.reason-text { color: #43506b; font-size: 12px; }
.amt { font-variant-numeric: tabular-nums; color: #1f2d3d; }
.unpriced { font-size: 11px; color: #c27d0e; }
.node-dot { display: inline-block; width: 7px; height: 7px; border-radius: 50%; margin-right: 6px; vertical-align: middle; }
.node-dot.is-run { background: #2f7ff5; }
.node-dot.is-idle { background: #b6bfcc; }
.node-dot.is-ok { background: #14a06b; }
.node-dot.is-danger { background: #e05252; }
.node-text { font-size: 12px; color: #43506b; }
.empty-block { padding: 26px 0; text-align: center; color: #8a94a3; }
.empty-icon { font-size: 26px; color: #c2cad6; }
.empty-block p { margin: 8px 0 2px; color: #5b6573; }
.empty-block span { font-size: 12px; }

/* 编辑器 */
.ed-head { border-bottom: 1px dashed #e6eaf0; padding-bottom: 6px; }
.ed-form :deep(.el-form-item) { margin-bottom: 10px; margin-right: 8px; }
.ed-reason :deep(.el-form-item) { margin-bottom: 8px; }
.ed-files { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; margin: 2px 0 8px 8px; font-size: 12px; color: #6b7686; }
.ef-label { color: #43506b; }
.ef-none { color: #9aa4b2; }
.ef-tag { margin-right: 4px; }
.ed-items { margin-top: 10px; }
.ei-head { display: flex; align-items: center; gap: 10px; margin-bottom: 8px; }
.ei-head .toolbar-title { margin-right: auto; }
.mi-meta { margin-top: 2px; font-size: 11px; color: #8a94a3; }
.opt-code { color: #8a94a3; font-size: 12px; margin-right: 6px; }
.opt-name { color: #1f2d3d; }
.opt-stock { float: right; color: #8a94a3; font-size: 12px; }
.wait-price { color: #c27d0e; font-size: 11px; }
.ei-foot { display: flex; justify-content: space-between; margin-top: 8px; font-size: 12px; color: #5b6573; }
.line-no { color: #8a94a3; font-size: 12px; }
:deep(.is-bad-row) td { background: #fff6f6 !important; }
.err-box { margin-top: 10px; padding: 8px 12px; background: #fff6f6; border: 1px solid #f3d2d2; border-radius: 4px; }
.eb-title { display: flex; align-items: center; gap: 6px; color: #c0392b; font-size: 12px; margin-bottom: 4px; }
.eb-line { color: #a5453b; font-size: 12px; line-height: 1.9; }
.eb-dup { margin-top: 4px; font-size: 12px; color: #a5453b; }
.eb-dup .el-link { margin-right: 10px; }
.dlg-foot-note { float: left; font-size: 12px; color: #8a94a3; }

/* 详情 */
.dw-head { display: flex; align-items: center; justify-content: space-between; padding: 12px 18px; border-bottom: 1px solid #eef1f5; }
.dw-title { font-size: 16px; font-weight: 600; color: #1e2b3c; margin-right: 8px; }
.dw-body { display: flex; gap: 14px; padding: 12px 16px 20px; align-items: flex-start; }
.dw-left { flex: 1 1 62%; min-width: 0; }
.dw-right { flex: 0 0 300px; border-left: 1px solid #eef1f5; padding-left: 14px; }
.dw-sec { margin-bottom: 14px; }
.ds-title { display: flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 600; color: #1e2b3c; margin-bottom: 7px; }
.file-list { display: flex; gap: 8px; flex-wrap: wrap; }
.file-chip { display: inline-flex; align-items: center; gap: 4px; padding: 3px 8px; background: #f4f7fb; border: 1px solid #e4eaf2; border-radius: 4px; font-size: 12px; color: #43506b; }
.sec-empty { font-size: 12px; color: #9aa4b2; padding: 6px 0; }
.dlg-note { margin-top: 10px; padding: 8px 10px; font-size: 12px; line-height: 1.6; color: #8a6100; background: #fff8e6; border: 1px solid #f5e2b3; border-radius: 6px; }
.mi-name { color: #1f2d3d; }
.mi-code { margin-left: 6px; color: #8a94a3; font-size: 11px; }
.q-cut { color: #c27d0e; font-weight: 600; }
.ver-tip { font-size: 12px; color: #8a94a3; margin-bottom: 6px; }
.v-chg { color: #c27d0e; font-weight: 600; }

/* 时间线 */
.tl { position: relative; padding-left: 4px; }
.tl-item { position: relative; padding: 0 0 14px 18px; }
.tl-item::before { content: ''; position: absolute; left: 4px; top: 12px; bottom: 0; width: 1px; background: #e6eaf0; }
.tl-item.last::before { display: none; }
.tl-dot { position: absolute; left: 0; top: 4px; width: 9px; height: 9px; border-radius: 50%; background: #b6bfcc; }
.tl-dot.is-ok { background: #14a06b; }
.tl-dot.is-run { background: #2f7ff5; }
.tl-dot.is-danger { background: #e05252; }
.tl-top { display: flex; align-items: center; gap: 6px; }
.tl-stage { font-size: 12px; font-weight: 600; color: #1f2d3d; }
.tl-action { font-size: 11px; padding: 0 5px; border-radius: 8px; background: #eef2f7; color: #5b6573; }
.tl-action.is-ok { background: #e8f7f0; color: #0f7f56; }
.tl-action.is-run { background: #eaf2ff; color: #2f6fd0; }
.tl-action.is-danger { background: #fdecec; color: #c0392b; }
.tl-meta { font-size: 11px; color: #6b7686; margin-top: 1px; }
.tl-time { font-size: 11px; color: #9aa4b2; }
.tl-comment { margin-top: 3px; font-size: 12px; color: #43506b; background: #f7f9fc; border-radius: 3px; padding: 4px 6px; }

/* 审批 */
.approve-box { border-top: 1px dashed #e6eaf0; padding-top: 10px; }
.ap-tip { font-size: 12px; color: #8a94a3; margin-bottom: 6px; }
.ap-comment { margin-top: 8px; }
.ap-error { color: #c0392b; font-size: 12px; margin-bottom: 6px; }
.ap-done { color: #0f7f56; font-size: 12px; background: #e8f7f0; padding: 5px 8px; border-radius: 4px; margin-bottom: 6px; }
.ap-btns { display: flex; gap: 8px; }
</style>
