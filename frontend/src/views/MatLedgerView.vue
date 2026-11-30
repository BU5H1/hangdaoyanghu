<template>
  <div class="page-wrap ledger-page" v-loading="loading">
    <el-breadcrumb separator="/" class="crumb">
      <el-breadcrumb-item>航道养护尺度动态管理</el-breadcrumb-item>
      <el-breadcrumb-item>养护物资器材管理</el-breadcrumb-item>
      <el-breadcrumb-item>物资器材台账</el-breadcrumb-item>
    </el-breadcrumb>

    <div class="page-head">
      <div class="ph-main">
        <h3>物资器材台账</h3>
        <div class="sub">
          品规 {{ stats.total }} 个（在用 {{ stats.active }}，无库存 {{ stats.noStock }}）·
          现存量 {{ stats.qty }} · 账面金额 ¥{{ money(stats.amount) }} ·
          低于阈值 {{ stats.below }} 项
          <span v-if="dataError" class="data-warn">· {{ dataError }}</span>
        </div>
      </div>
      <div class="head-actions">
        <el-button type="primary" :icon="Plus" :disabled="!perms.create" @click="openCreate">新增物资</el-button>
        <el-button :icon="Upload" :disabled="!perms.inbound" @click="openInbound">登记入库</el-button>
        <el-button :icon="DocumentChecked" :disabled="!perms.check" @click="openCheck">发起盘点</el-button>
        <el-dropdown trigger="click" @command="onMore">
          <el-button :icon="MoreFilled">更多</el-button>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item command="opening">期初批量录入</el-dropdown-item>
              <el-dropdown-item command="export" :disabled="!perms.export">导出当前查询结果</el-dropdown-item>
              <el-dropdown-item command="reset" divided>清空本机演示写入</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>
    </div>

    <div class="ledger-body">
      <!-- 左侧分类树 220px -->
      <aside class="panel cat-panel">
        <div class="cat-head">
          <span class="toolbar-title">物资分类</span>
          <span class="muted">{{ rows.length }} 个品规</span>
        </div>
        <el-tree
          ref="treeRef"
          :data="treeData"
          node-key="key"
          :props="{ label: 'name', children: 'children' }"
          default-expand-all
          highlight-current
          :expand-on-click-node="false"
          @node-click="onCatClick"
        >
          <template #default="{ data }">
            <span class="cat-node">
              <span class="cat-name">{{ data.name }}</span>
              <span class="cat-count">{{ data.count }}</span>
            </span>
          </template>
        </el-tree>
      </aside>

      <!-- 右侧主区 -->
      <section class="main-col">
        <div class="panel filter-panel">
          <el-form :inline="true" class="f-form" @submit.prevent>
            <el-form-item label="编码或名称">
              <el-input v-model="filters.keyword" clearable placeholder="编码 / 名称" style="width: 170px" @keyup.enter="applyFilters" />
            </el-form-item>
            <el-form-item label="型号">
              <el-input v-model="filters.spec" clearable placeholder="规格型号" style="width: 140px" @keyup.enter="applyFilters" />
            </el-form-item>
            <el-form-item label="仓库">
              <el-select v-model="filters.warehouse" clearable placeholder="全部" style="width: 130px">
                <el-option v-for="w in warehouseOptions" :key="w" :label="w" :value="w" />
              </el-select>
            </el-form-item>
            <el-form-item label="状态">
              <el-select v-model="filters.status" clearable placeholder="全部" style="width: 100px">
                <el-option label="启用" value="启用" />
                <el-option label="停用" value="停用" />
              </el-select>
            </el-form-item>
            <div class="f-actions">
              <el-button type="primary" :icon="Search" @click="applyFilters">查询</el-button>
              <el-button @click="resetFilters">重置</el-button>
            </div>
          </el-form>
        </div>

        <div class="panel list-panel">
          <div class="list-head">
            <span class="toolbar-title">{{ catTitle }}</span>
            <span class="muted">共 {{ filteredRows.length }} 条 · 点行查看详情，点箭头展开仓库/库位/批次余额</span>
          </div>
          <el-table
            ref="tableRef"
            :data="pageRows"
            row-key="materialCode"
            border
            class="ledger-table"
            @row-click="onRowClick"
          >
            <el-table-column type="expand" width="36">
              <template #default="{ row }">
                <div class="expand-box">
                  <div class="expand-title">
                    库存分布 · {{ row.materialName }}
                    <span class="muted">（{{ row.warehouseCount }} 个库位，点击批次查看来源流水）</span>
                  </div>
                  <el-table :data="M.stockRows(row.materialCode)" size="small" border>
                    <el-table-column prop="warehouse" label="仓库" width="120" />
                    <el-table-column prop="location" label="库位" width="110" />
                    <el-table-column label="批次" min-width="180">
                      <template #default="{ row: s }">
                        <el-link type="primary" :underline="false" class="code-link" @click.stop="openBatchFlow(row, s)">
                          {{ s.batchNo || '—' }}
                        </el-link>
                      </template>
                    </el-table-column>
                    <el-table-column label="现存量" width="92" align="right">
                      <template #default="{ row: s }">{{ s.qtyOnHand }}</template>
                    </el-table-column>
                    <el-table-column label="锁定量" width="88" align="right">
                      <template #default="{ row: s }">{{ s.qtyLocked }}</template>
                    </el-table-column>
                    <el-table-column label="可用量" width="92" align="right">
                      <template #default="{ row: s }">{{ s.qtyAvailable }}</template>
                    </el-table-column>
                    <el-table-column label="有效期至" width="110">
                      <template #default="{ row: s }">{{ s.expiryDate || '—' }}</template>
                    </el-table-column>
                    <el-table-column label="账面金额" width="120" align="right">
                      <template #default="{ row: s }">¥{{ money(s.bookAmount) }}</template>
                    </el-table-column>
                  </el-table>
                  <div v-if="!M.stockRows(row.materialCode).length" class="expand-empty">
                    该品规已建档但暂无库存余额，可通过「登记入库」或「期初批量录入」建立库存。
                  </div>
                </div>
              </template>
            </el-table-column>
            <el-table-column prop="materialCode" label="编码" width="106">
              <template #default="{ row }"><span class="mono-code">{{ row.materialCode }}</span></template>
            </el-table-column>
            <el-table-column label="名称" min-width="180" show-overflow-tooltip>
              <template #default="{ row }">
                <span class="name-cell">{{ row.materialName }}</span>
                <el-tag v-if="row.status === '停用'" size="small" type="info" class="mini-tag">停用</el-tag>
                <el-tag v-else-if="row.shortage.below" size="small" type="danger" class="mini-tag">低于阈值</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="specModel" label="规格" min-width="168" show-overflow-tooltip />
            <el-table-column prop="unit" label="单位" width="64" align="center" />
            <el-table-column label="现存量" width="96" align="right">
              <template #default="{ row }">
                <span :class="{ 'num-zero': row.qtyOnHand <= 0 }">{{ row.qtyOnHand }}</span>
              </template>
            </el-table-column>
            <el-table-column label="可用量" width="96" align="right">
              <template #default="{ row }">
                <span :class="{ 'num-bad': row.shortage.below }">{{ row.qtyAvailable }}</span>
              </template>
            </el-table-column>
            <el-table-column label="主要库位" min-width="196" show-overflow-tooltip>
              <template #default="{ row }">
                <span v-if="row.mainWarehouse">{{ row.mainWarehouse }} / </span>{{ row.locationText }}
              </template>
            </el-table-column>
            <el-table-column label="最近到期日" width="112">
              <template #default="{ row }">
                <span :class="{ 'due-warn': dueSoon(row.nearestExpiry) }">{{ row.nearestExpiry || '—' }}</span>
              </template>
            </el-table-column>
            <template #empty>
              <el-empty description="没有符合条件的物资，试试清除筛选条件" :image-size="70" />
            </template>
          </el-table>
          <div class="pager">
            <el-pagination
              v-model:current-page="page"
              v-model:page-size="pageSize"
              :total="filteredRows.length"
              :page-sizes="[10, 20, 50]"
              layout="total, sizes, prev, pager, next"
              small
            />
          </div>
        </div>
      </section>
    </div>

    <!-- 详情抽屉 -->
    <el-drawer v-model="drawer" :size="720" title="物资器材详情" destroy-on-close>
      <template #header>
        <div class="drawer-head">
          <span class="drawer-title">{{ detail ? detail.materialName : '' }}</span>
          <el-tag v-if="detail" size="small" :type="detail.status === '停用' ? 'info' : 'success'">{{ detail.status }}</el-tag>
          <el-tag v-if="detail && detail.shortage.below" size="small" type="danger">库存低于阈值</el-tag>
        </div>
      </template>
      <div v-if="detail" class="detail">
        <div v-if="detail.status === '停用'" class="alert-box idle">
          <div class="alert-main">该品规已停用</div>
          <div class="alert-line">历史库存、单据与流水保留可查，存量仍可核销；不再允许新建采购、入库、领用等业务。启停用状态与限制条件按管理规则配置。</div>
        </div>
        <section class="d-sec">
          <div class="d-sec-title">物资身份</div>
          <el-descriptions :column="2" size="small" border>
            <el-descriptions-item label="物资编码">{{ detail.materialCode }}</el-descriptions-item>
            <el-descriptions-item label="规格型号">{{ detail.specModel || '—' }}</el-descriptions-item>
            <el-descriptions-item label="分类">{{ detail.cat1 }}{{ detail.cat2 ? ' / ' + detail.cat2 : '' }}</el-descriptions-item>
            <el-descriptions-item label="计量单位">{{ detail.unit }}</el-descriptions-item>
            <el-descriptions-item label="管理粒度">{{ detail.manageGranularity || '—' }}</el-descriptions-item>
            <el-descriptions-item label="有效期管理">{{ detail.expiryManage || '否' }}</el-descriptions-item>
            <el-descriptions-item v-if="detail.manageGranularity === '单件管理'" label="实物编号规则">{{ detail.instanceRule || '自动生成' }}</el-descriptions-item>
            <el-descriptions-item v-if="detail.manageGranularity === '单件管理'" label="标签打印">{{ detail.labelPrint === false ? '不打标签' : '建档后打印' }}</el-descriptions-item>
            <el-descriptions-item label="ABC 分类">{{ detail.abcClass || '—' }}</el-descriptions-item>
            <el-descriptions-item label="安全库存阈值">
              {{ Number(detail.safetyStock) > 0 ? detail.safetyStock : '未配置' }}
            </el-descriptions-item>
            <el-descriptions-item label="默认供应商">{{ detail.defaultSupplier || '—' }}</el-descriptions-item>
            <el-descriptions-item label="生产厂家">{{ detail.manufacturer || '—' }}</el-descriptions-item>
          </el-descriptions>
          <div v-if="detail.status === '停用'" class="d-note">
            停用品种保留全部历史账目：存量仍可查询、既有单据仍可追溯；按管理规则不再允许新建入库 / 出库 / 领用单据。
          </div>
        </section>

        <section class="d-sec">
          <div class="d-sec-title">库存分布</div>
          <el-table :data="detailStock" size="small" border>
            <el-table-column prop="warehouse" label="仓库" width="112" />
            <el-table-column prop="location" label="库位" width="100" />
            <el-table-column label="批次" min-width="190" show-overflow-tooltip>
              <template #default="{ row }">
                <el-link type="primary" :underline="false" class="code-link" @click="openBatchFlow(detail, row)">
                  {{ row.batchNo || '—' }}
                </el-link>
              </template>
            </el-table-column>
            <el-table-column prop="qtyOnHand" label="现存" width="72" align="right" />
            <el-table-column prop="qtyAvailable" label="可用" width="72" align="right" />
            <el-table-column label="到期" width="96">
              <template #default="{ row }">{{ row.expiryDate || '—' }}</template>
            </el-table-column>
          </el-table>
          <div v-if="!detailStock.length" class="d-empty">暂无库存余额（已建档，可通过入库或期初录入建立）。</div>
        </section>

        <section class="d-sec">
          <div class="d-sec-title">阈值提示</div>
          <div v-if="!detail.shortage.configured" class="d-note">
            未配置安全库存阈值。在「新增物资 / 管理方式」里补录阈值后，低于阈值会在此合并提示，补足后标记恢复。
          </div>
          <div v-else-if="detail.shortage.below" class="alert-box bad">
            <div class="alert-main">
              持续短缺：{{ detail.shortage.warehouse }} · {{ detail.location || '—' }}
            </div>
            <div class="alert-line">
              当前可用量 <b>{{ detail.shortage.available }}</b>，阈值 <b>{{ detail.shortage.threshold }}</b>，
              触发时间 <b>{{ detail.shortage.since || '—' }}</b>（已持续 {{ detail.shortage.days }} 天）
            </div>
            <div class="alert-line muted">同一持续短缺合并为一条提示，补足到阈值以上后自动标记恢复。</div>
          </div>
          <div v-else class="alert-box ok">
            <div class="alert-main">当前可用量 {{ detail.shortage.available }}，不低于阈值 {{ detail.shortage.threshold }}</div>
            <div v-if="detail.shortage.recoveredAt" class="alert-line">补足时间：{{ detail.shortage.recoveredAt }}</div>
            <div v-else class="alert-line muted">库存充足，未触发短缺提示。</div>
          </div>
        </section>

        <section class="d-sec">
          <div class="d-sec-title">采购及单据链接</div>
          <div class="doc-block">
            <div class="doc-sub">入库单</div>
            <div v-for="ib in detailInbounds.slice(0, 5)" :key="ib.inboundNo" class="doc-row">
              <el-link type="primary" :underline="false" @click="openDoc('inbound', ib)">
                {{ ib.inboundNo }}
              </el-link>
              <span class="muted">{{ ib.inboundAt }}</span>
              <span>数量 {{ ib.qty }}{{ ib.unit }}</span>
              <el-tag size="small" type="success">{{ ib.status }}</el-tag>
            </div>
            <div v-if="!detailInbounds.length" class="d-empty">暂无入库单</div>
          </div>
          <div class="doc-block">
            <div class="doc-sub">采购申请</div>
            <div v-for="p in detailPurchases" :key="p.applyNo" class="doc-row">
              <el-link type="primary" :underline="false" @click="openDoc('purchase', p)">
                {{ p.applyNo }}
              </el-link>
              <span class="muted">{{ p.applyDate }}</span>
              <span>申请 {{ p.applyQty }} · 到货 {{ p.arriveQty || 0 }}</span>
              <el-tag size="small">{{ p.statusText || '已审批' }}</el-tag>
            </div>
            <div v-if="!detailPurchases.length" class="d-empty">暂无采购申请</div>
          </div>
          <div class="doc-block">
            <div class="doc-sub">领用单</div>
            <div v-for="r in detailReqs" :key="r.reqNo" class="doc-row">
              <el-link type="primary" :underline="false" @click="openDoc('requisition', r)">
                {{ r.reqNo }}
              </el-link>
              <span>申请 {{ r.applyQty }} · 核准 {{ r.approvedQty || 0 }} · 实发 {{ r.issuedQty || 0 }}</span>
            </div>
            <div v-if="!detailReqs.length" class="d-empty">暂无领用单</div>
          </div>
        </section>

        <section class="d-sec">
          <div class="d-sec-title">盘点记录</div>
          <el-table :data="detailChecks" size="small" border>
            <el-table-column label="盘点单号" min-width="140" show-overflow-tooltip>
              <template #default="{ row }"><span class="mono-code">{{ row.checkNo }}</span></template>
            </el-table-column>
            <el-table-column label="盘点日期" width="96">
              <template #default="{ row }">{{ row.checkDate || '—' }}</template>
            </el-table-column>
            <el-table-column prop="bookQty" label="账面数" width="68" align="right" />
            <el-table-column prop="actualQty" label="实盘数" width="68" align="right" />
            <el-table-column label="调整量" width="72" align="right">
              <template #default="{ row }">
                <span :class="Number(row.diffQty) !== 0 ? 'num-bad' : ''">{{ Number(row.diffQty) > 0 ? '+' : '' }}{{ row.diffQty }}</span>
              </template>
            </el-table-column>
            <el-table-column label="差异原因" width="92">
              <template #default="{ row }">{{ row.diffType || '—' }}</template>
            </el-table-column>
            <el-table-column label="依据/说明" min-width="110" show-overflow-tooltip>
              <template #default="{ row }">{{ row.diffReason || '—' }}</template>
            </el-table-column>
          </el-table>
          <div v-if="!detailChecks.length" class="d-empty">暂无盘点记录（差异经授权确认后会在此保留账面值、实盘值、调整量与依据）。</div>
        </section>

        <section class="d-sec">
          <div class="d-sec-title">操作记录</div>
          <div class="log-list">
            <div v-for="(a, i) in detailAudits" :key="'a' + i" class="log-row">
              <span class="log-dot" />
              <span class="log-at">{{ a.at }}</span>
              <span class="log-by">{{ a.by }}</span>
              <span class="log-act">{{ a.action }}</span>
              <span class="log-text">{{ a.text }}</span>
            </div>
            <div v-for="f in detailFlows.slice(0, 12)" :key="f.flowNo" class="log-row">
              <span class="log-dot" :class="Number(f.changeQty) >= 0 ? 'in' : 'out'" />
              <span class="log-at">{{ f.opAt }}</span>
              <span class="log-by">{{ f.operator }}</span>
              <span class="log-act">{{ f.changeType }}</span>
              <span class="log-text">
                {{ Number(f.changeQty) > 0 ? '+' : '' }}{{ f.changeQty }} · 结存 {{ f.qtyAfter }}
                <span class="muted">（{{ f.billNo || '—' }}）{{ f.remark }}</span>
              </span>
            </div>
            <div v-if="!detailAudits.length && !detailFlows.length" class="d-empty">暂无操作记录</div>
          </div>
        </section>
      </div>
    </el-drawer>

    <!-- 新增物资 -->
    <el-dialog v-model="create.visible" title="新增物资" width="760px" destroy-on-close>
      <el-tabs v-model="create.tab">
        <el-tab-pane label="基本资料" name="basic">
          <el-form label-width="96px" class="dlg-form">
            <el-row :gutter="12">
              <el-col :span="12">
                <el-form-item label="唯一编码" required>
                  <el-input v-model="create.form.materialCode" placeholder="如 01010007" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="物资名称" required>
                  <el-input v-model="create.form.materialName" placeholder="按实物名称填写" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="规格型号">
                  <el-input v-model="create.form.specModel" placeholder="名称+规格不可与已有档案重复" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="基本单位" required>
                  <el-select v-model="create.form.unit" filterable allow-create placeholder="选择或输入" style="width: 100%">
                    <el-option v-for="u in M.UNIT_OPTIONS" :key="u" :label="u" :value="u" />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="一级分类" required>
                  <el-select v-model="create.form.cat1" placeholder="选择分类" style="width: 100%">
                    <el-option v-for="c in cat1Options" :key="c" :label="c" :value="c" />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="二级分类">
                  <el-input v-model="create.form.cat2" placeholder="如 灯器 / 浮标" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="ABC 分类">
                  <el-select v-model="create.form.abcClass" style="width: 100%">
                    <el-option v-for="a in M.ABC_OPTIONS" :key="a" :label="a" :value="a" />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="参考单价">
                  <el-input-number v-model="create.form.refPrice" :min="0" :precision="2" :controls="false" style="width: 100%" />
                </el-form-item>
              </el-col>
            </el-row>
          </el-form>
        </el-tab-pane>

        <el-tab-pane label="管理方式" name="manage">
          <el-form label-width="110px" class="dlg-form">
            <el-row :gutter="12">
              <el-col :span="12">
                <el-form-item label="管理粒度">
                  <el-select v-model="create.form.manageGranularity" style="width: 100%">
                    <el-option v-for="g in M.GRANULARITY" :key="g" :label="g" :value="g" />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col v-if="create.form.manageGranularity === '批次管理'" :span="12">
                <el-form-item label="有效期管理">
                  <el-select v-model="create.form.expiryManage" style="width: 100%">
                    <el-option label="是" value="是" />
                    <el-option label="否" value="否" />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col v-if="create.form.manageGranularity === '单件管理'" :span="12">
                <el-form-item label="实物编号规则">
                  <el-select v-model="create.form.instanceRule" style="width: 100%">
                    <el-option label="入库时自动生成" value="自动生成" />
                    <el-option label="按厂家编号手工录入" value="手工录入" />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col v-if="create.form.manageGranularity === '单件管理'" :span="12">
                <el-form-item label="标签打印">
                  <el-checkbox v-model="create.form.labelPrint">建档后打印实物标签</el-checkbox>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="安全库存阈值">
                  <el-input-number v-model="create.form.safetyStock" :min="0" :precision="2" :controls="false" style="width: 100%" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="默认仓库">
                  <el-select v-model="create.form.warehouse" clearable placeholder="选择仓库" style="width: 100%">
                    <el-option v-for="w in warehouseOptions" :key="w" :label="w" :value="w" />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="默认库位">
                  <el-input v-model="create.form.location" placeholder="如 H-03-02" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="默认供应商">
                  <el-input v-model="create.form.defaultSupplier" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="生产厂家">
                  <el-input v-model="create.form.manufacturer" />
                </el-form-item>
              </el-col>
            </el-row>
            <div class="mode-tip">
              <div v-if="create.form.manageGranularity === '单件管理'">
                <b>单件管理：</b>建档后需为每件物资登记实物编号（身份码），可打印标签；入库时必须逐件绑定批次与实物编号。
              </div>
              <div v-else>
                <b>批次管理：</b>按批次汇总管理，入库必须登记批次号<span v-if="create.form.expiryManage === '是'">与有效期</span>；
                有效期开启后，过期批次不允许入库，发放按近效期先出。
              </div>
              <div class="mode-fixed">管理粒度与有效期管理在建档后只读，需变更须走档案变更流程。</div>
            </div>
          </el-form>
        </el-tab-pane>

        <el-tab-pane label="资料附件" name="files">
          <el-form label-width="96px" class="dlg-form">
            <el-form-item label="随档资料">
              <el-upload
                :auto-upload="false"
                :show-file-list="true"
                :on-change="onCreateFile"
                :on-remove="onCreateFileRemove"
                :file-list="create.fileList"
                multiple
              >
                <el-button :icon="UploadFilled">选择文件</el-button>
                <template #tip>
                  <div class="upload-tip">支持合格证、说明书、检定报告等，演示环境仅记录文件名，不上传实体文件。</div>
                </template>
              </el-upload>
            </el-form-item>
            <el-form-item label="备注">
              <el-input v-model="create.form.remark" type="textarea" :rows="3" placeholder="建档依据、存放要求等" />
            </el-form-item>
          </el-form>
        </el-tab-pane>
      </el-tabs>
      <el-alert v-if="create.error" :title="create.error" type="error" show-icon :closable="false" class="dlg-alert" />
      <template #footer>
        <span class="dlg-foot-tip">期初库存请在建档后通过「登记入库」或「期初批量录入」登记。</span>
        <el-button @click="create.visible = false">取消</el-button>
        <el-button type="primary" @click="submitCreate">保存档案</el-button>
      </template>
    </el-dialog>

    <!-- 登记入库 -->
    <el-dialog v-model="inbound.visible" title="登记入库" width="980px" destroy-on-close>
      <el-form :inline="true" label-width="82px" class="dlg-form">
        <el-form-item label="采购来源">
          <el-select v-model="inbound.purchaseNo" clearable filterable placeholder="选择已审批采购申请" style="width: 260px" @change="onPurchaseChange">
            <el-option
              v-for="p in purchaseOptions"
              :key="p.applyNo"
              :label="p.applyNo + ' · ' + (p.applyOrg || '') + ' · ' + (p.status || '')"
              :value="p.applyNo"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="收货仓库" required>
          <el-select v-model="inbound.warehouse" style="width: 150px">
            <el-option v-for="w in warehouseOptions" :key="w" :label="w" :value="w" />
          </el-select>
        </el-form-item>
        <el-form-item label="供应商">
          <el-input v-model="inbound.supplier" placeholder="默认取档案 / 采购单" style="width: 180px" />
        </el-form-item>
        <el-form-item>
          <el-button size="small" :icon="Plus" @click="addInboundLine">添加明细</el-button>
        </el-form-item>
      </el-form>

      <el-table :data="inbound.lines" size="small" border class="dlg-table">
        <el-table-column label="物资" min-width="230">
          <template #default="{ row }">
            <el-select v-model="row.materialCode" filterable placeholder="选择启用中的物资" style="width: 100%" @change="onLineMaterial(row)">
              <el-option
                v-for="m in activeMaterials"
                :key="m.materialCode"
                :label="m.materialCode + ' ' + m.materialName"
                :value="m.materialCode"
              />
            </el-select>
          </template>
        </el-table-column>
        <el-table-column label="单位" width="58" align="center">
          <template #default="{ row }">{{ row.unit || '—' }}</template>
        </el-table-column>
        <el-table-column label="待收" width="96">
          <template #default="{ row }">
            <el-input-number v-model="row.expectQty" :min="0" :precision="2" :controls="false" style="width: 100%" />
          </template>
        </el-table-column>
        <el-table-column label="本次合格实收" width="112">
          <template #default="{ row }">
            <el-input-number v-model="row.qty" :min="0" :precision="2" :controls="false" style="width: 100%" />
          </template>
        </el-table-column>
        <el-table-column label="批次号" width="178">
          <template #default="{ row }">
            <div class="batch-cell">
              <el-input v-model="row.batchNo" placeholder="批次码" />
              <el-button link type="primary" size="small" @click="genBatch(row)">生成</el-button>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="有效期至" width="140">
          <template #default="{ row }">
            <el-date-picker v-model="row.expiry" type="date" value-format="YYYY-MM-DD" placeholder="开启才必填" style="width: 100%" size="small" />
          </template>
        </el-table-column>
        <el-table-column label="库位" width="118">
          <template #default="{ row }"><el-input v-model="row.location" placeholder="库位" /></template>
        </el-table-column>
        <el-table-column width="52" align="center">
          <template #default="{ $index }">
            <el-button link type="danger" @click="inbound.lines.splice($index, 1)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="diff-bar">
        <span>待收合计 <b>{{ inboundPlan }}</b></span>
        <span>本次实收合计 <b>{{ inboundReal }}</b></span>
        <span :class="inboundDiff > 0 ? 'num-bad' : ''">
          差额 <b>{{ inboundDiff }}</b>
          <el-tag v-if="inboundDiff > 0" size="small" type="warning">部分到货，可逐次登记</el-tag>
          <el-tag v-else-if="inbound.lines.length" size="small" type="success">全部到货</el-tag>
        </span>
        <span class="muted">确认后按明细行增加对应库存并生成入库流水。</span>
      </div>
      <el-alert v-if="inbound.error" :title="inbound.error" type="error" show-icon :closable="false" />
      <template #footer>
        <el-button @click="inbound.visible = false">取消</el-button>
        <el-button type="primary" @click="submitInbound">确认入库</el-button>
      </template>
    </el-dialog>

    <!-- 期初批量录入 -->
    <el-dialog v-model="opening.visible" title="期初批量录入" width="980px" destroy-on-close>
      <el-form :inline="true" label-width="82px" class="dlg-form">
        <el-form-item label="盘点日期" required>
          <el-date-picker v-model="opening.checkDate" type="date" value-format="YYYY-MM-DD" style="width: 150px" />
        </el-form-item>
        <el-form-item label="期初仓库" required>
          <el-select v-model="opening.warehouse" style="width: 140px">
            <el-option v-for="w in warehouseOptions" :key="w" :label="w" :value="w" />
          </el-select>
        </el-form-item>
        <el-form-item label="默认单位">
          <el-select v-model="opening.unit" clearable placeholder="未填单位时使用" style="width: 130px">
            <el-option v-for="u in M.UNIT_OPTIONS" :key="u" :label="u" :value="u" />
          </el-select>
        </el-form-item>
        <el-form-item label="来源凭证" required>
          <el-input v-model="opening.source" placeholder="台账文件名 / 凭证号" style="width: 220px" />
        </el-form-item>
      </el-form>

      <div class="opening-grid">
        <div class="opening-left">
          <div class="d-sec-title">粘贴电子台账（CSV / 制表符）</div>
          <el-input v-model="opening.raw" type="textarea" :rows="7" placeholder="第一行为表头，如：编码,名称,数量,单位,批次号,库位,有效期至" />
          <div class="opening-btns">
            <el-button size="small" @click="fillSample">填入示例</el-button>
            <el-button size="small" type="primary" @click="parseOpening">解析并映射列</el-button>
          </div>
          <div class="d-sec-title" style="margin-top: 10px">列映射（预览）</div>
          <div v-if="opening.headers.length" class="map-list">
            <div v-for="(h, i) in opening.headers" :key="'h' + i" class="map-row">
              <span class="map-h">{{ h || '第 ' + (i + 1) + ' 列' }}</span>
              <el-select v-model="opening.mapping[i]" size="small" style="width: 150px" @change="onMapChange(i)">
                <el-option label="忽略此列" value="" />
                <el-option v-for="f in M.OPENING_FIELDS" :key="f.key" :label="f.label" :value="f.key" />
              </el-select>
            </div>
          </div>
          <div v-else class="d-empty">粘贴台账后点「解析并映射列」</div>
        </div>
        <div class="opening-right">
          <div class="d-sec-title">数据预览与校验</div>
          <el-table :data="openingPreview" size="small" border max-height="240">
            <el-table-column prop="code" label="编码" width="90" />
            <el-table-column prop="name" label="名称" min-width="120" />
            <el-table-column prop="qty" label="数量" width="66" align="right" />
            <el-table-column prop="unit" label="单位" width="56" />
            <el-table-column prop="batchNo" label="批次" min-width="130" />
            <el-table-column prop="location" label="库位" width="80" />
          </el-table>
          <div v-if="opening.validation" class="valid-box">
            <el-alert
              :title="opening.validation.ok ? '校验通过，可确认生成期初流水' : '校验未通过 ' + opening.validation.errors.length + ' 处'"
              :type="opening.validation.ok ? 'success' : 'error'"
              show-icon
              :closable="false"
            />
            <div v-if="!opening.validation.ok" class="valid-errors">
              <div v-for="(e, i) in opening.validation.errors.slice(0, 8)" :key="i" class="valid-row">
                第 {{ e.line }} 行 {{ e.code ? '（' + e.code + '）' : '' }}：{{ e.reason }}
              </div>
              <div v-if="opening.validation.errors.length > 8" class="muted">
                另有 {{ opening.validation.errors.length - 8 }} 处未展示
              </div>
            </div>
          </div>
          <div v-if="opening.duplicate" class="alert-box ok" style="margin-top: 8px">
            <div class="alert-main">同一来源已提交过，展示原记录（不重复生成流水）</div>
            <div class="alert-line">
              来源 {{ opening.duplicate.source }} · 提交时间 {{ opening.duplicate.at }} ·
              生成 {{ opening.duplicate.rows.length }} 条流水
            </div>
            <div v-for="r in opening.duplicate.rows" :key="r.flowNo" class="valid-row">
              {{ r.code }} {{ r.name }} · {{ r.qty }}{{ r.unit }} · 批次 {{ r.batchNo }} · 流水 {{ r.flowNo }}
            </div>
          </div>
          <div v-if="opening.result" class="alert-box ok" style="margin-top: 8px">
            <div class="alert-main">期初批次与流水已生成（{{ opening.result.rows.length }} 行）</div>
            <div v-for="r in opening.result.rows" :key="r.flowNo" class="valid-row">
              {{ r.code }} · 批次 {{ r.batchNo }} · 库位 {{ r.location }} · 流水 {{ r.flowNo }}
            </div>
          </div>
        </div>
      </div>
      <el-alert v-if="opening.error" :title="opening.error" type="error" show-icon :closable="false" style="margin-top: 8px" />
      <template #footer>
        <el-button @click="opening.visible = false">取消</el-button>
        <el-button @click="validateOpeningRows">校验</el-button>
        <el-button type="primary" @click="submitOpening">确认生成流水</el-button>
      </template>
    </el-dialog>

    <!-- 发起盘点 -->
    <el-dialog v-model="check.visible" title="发起盘点" width="1080px" destroy-on-close>
      <el-form :inline="true" label-width="78px" class="dlg-form">
        <el-form-item label="盘点仓库" required>
          <el-select v-model="check.warehouse" style="width: 140px" @change="reloadCheckLines">
            <el-option v-for="w in warehouseOptions" :key="w" :label="w" :value="w" />
          </el-select>
        </el-form-item>
        <el-form-item label="盘点方式">
          <el-select v-model="check.checkType" style="width: 140px">
            <el-option label="按仓库盘点" value="按仓库盘点" />
            <el-option label="按库区盘点" value="按库区盘点" />
            <el-option label="按分类盘点" value="按分类盘点" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button size="small" :icon="Refresh" @click="reloadCheckLines">重新生成账面快照</el-button>
        </el-form-item>
      </el-form>

      <el-alert
        v-if="recentMove"
        :title="'该仓库近期存在库存变动（最近 ' + recentMove.opAt + ' · ' + recentMove.changeType + '）' +
          recentMoveCount + ' 条，确认前请重新核对账面快照'"
        type="warning"
        show-icon
        :closable="false"
        class="dlg-alert"
      />

      <el-table :data="check.lines" size="small" border max-height="360" class="dlg-table">
        <el-table-column prop="materialCode" label="编码" width="92" />
        <el-table-column prop="materialName" label="名称" min-width="140" show-overflow-tooltip />
        <el-table-column prop="location" label="库位" width="92" />
        <el-table-column prop="batchNo" label="批次" min-width="150" show-overflow-tooltip />
        <el-table-column label="账面数" width="86" align="right">
          <template #default="{ row }">{{ row.bookQty }}</template>
        </el-table-column>
        <el-table-column label="实盘数" width="104">
          <template #default="{ row }">
            <el-input-number v-model="row.actualQty" :min="0" :precision="2" :controls="false" style="width: 100%" @change="onActualChange(row)" />
          </template>
        </el-table-column>
        <el-table-column label="差异" width="82" align="right">
          <template #default="{ row }">
            <span :class="diffOf(row) !== 0 ? 'num-bad' : ''">{{ diffOf(row) }}</span>
          </template>
        </el-table-column>
        <el-table-column label="差异原因" width="150">
          <template #default="{ row }">
            <el-select v-model="row.diffType" size="small" :placeholder="diffOf(row) === 0 ? '无差异' : '差异必填'" :disabled="diffOf(row) === 0" style="width: 100%">
              <el-option v-for="t in M.DIFF_TYPES" :key="t" :label="t" :value="t" :disabled="diffChoices(row).indexOf(t) < 0" />
            </el-select>
          </template>
        </el-table-column>
        <el-table-column label="差异说明" min-width="140">
          <template #default="{ row }">
            <el-input v-model="row.diffReason" size="small" :disabled="diffOf(row) === 0" placeholder="依据/说明" />
          </template>
        </el-table-column>
      </el-table>

      <div class="diff-bar">
        <span>账面合计 <b>{{ checkBookTotal }}</b></span>
        <span>实盘合计 <b>{{ checkActualTotal }}</b></span>
        <span :class="checkDiffTotal !== 0 ? 'num-bad' : ''">差异合计 <b>{{ checkDiffTotal }}</b></span>
        <span class="muted">{{ checkChanged }} 条差异需说明原因；确认后生成盘盈/盘亏流水，物资详情保留账面值、实盘值、调整量与依据。</span>
      </div>
      <div class="auth-row">
        <el-checkbox v-model="check.authorized">差异调整已获授权确认</el-checkbox>
        <el-input v-model="check.authorizer" placeholder="授权人" size="small" style="width: 140px" />
        <span class="muted">无授权不得生成调整流水（演示环境勾选即视为授权）。</span>
      </div>
      <el-alert v-if="check.error" :title="check.error" type="error" show-icon :closable="false" />
      <template #footer>
        <el-button @click="check.visible = false">取消</el-button>
        <el-button type="primary" @click="submitCheck">确认并生成调整流水</el-button>
      </template>
    </el-dialog>

    <!-- 单据详情（原独立模块页已下线，改为台账内查看） -->
    <el-dialog v-model="docDlg.visible" :title="docDlg.title" width="720px">
      <el-descriptions :column="3" size="small" border>
        <el-descriptions-item v-for="h in docDlg.head" :key="h[0]" :label="h[0]">{{ h[1] == null || h[1] === '' ? '—' : h[1] }}</el-descriptions-item>
      </el-descriptions>
      <el-table v-if="docDlg.lines.length" :data="docDlg.lines" size="small" border class="doc-lines">
        <el-table-column label="编码" width="110">
          <template #default="{ row }"><span class="mono-code">{{ row[0] }}</span></template>
        </el-table-column>
        <el-table-column label="名称" min-width="150">
          <template #default="{ row }">{{ row[1] }}</template>
        </el-table-column>
        <el-table-column label="规格" min-width="120">
          <template #default="{ row }">{{ row[2] }}</template>
        </el-table-column>
        <el-table-column label="申请数量" width="100" align="right">
          <template #default="{ row }">{{ row[3] }}</template>
        </el-table-column>
        <el-table-column label="到货数量" width="100" align="right">
          <template #default="{ row }">{{ row[4] }}</template>
        </el-table-column>
        <el-table-column label="金额" width="110" align="right">
          <template #default="{ row }">{{ row[5] }}</template>
        </el-table-column>
      </el-table>
      <template #footer>
        <el-button @click="docDlg.visible = false">关闭</el-button>
      </template>
    </el-dialog>

    <!-- 批次来源流水 -->
    <el-dialog v-model="flowDlg.visible" title="批次来源流水" width="760px">
      <div class="flow-head">
        <span>{{ flowDlg.name }}</span>
        <span class="muted">批次 {{ flowDlg.batchNo || '—' }}</span>
      </div>
      <div v-if="!flowDlg.exact" class="flow-tip">
        该批次没有带批次号的流水（早期演示流水未登记批次），下列为该物资的批次级来源流水，可对照单据号核对。
      </div>
      <el-table :data="flowDlg.rows" size="small" border max-height="380">
        <el-table-column prop="flowNo" label="流水号" width="130" />
        <el-table-column prop="changeType" label="类型" width="82" />
        <el-table-column label="变动" width="86" align="right">
          <template #default="{ row }">
            <span :class="Number(row.changeQty) >= 0 ? 'num-ok' : 'num-bad'">
              {{ Number(row.changeQty) > 0 ? '+' : '' }}{{ row.changeQty }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="qtyAfter" label="结存" width="80" align="right" />
        <el-table-column prop="billNo" label="单据" min-width="150" show-overflow-tooltip />
        <el-table-column prop="operator" label="操作人" width="88" />
        <el-table-column prop="opAt" label="时间" width="158" />
        <el-table-column prop="remark" label="备注" min-width="140" show-overflow-tooltip />
      </el-table>
      <div v-if="!flowDlg.rows.length" class="d-empty">该批次暂无流水记录</div>
    </el-dialog>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Search, Upload, UploadFilled, Refresh, MoreFilled, DocumentChecked } from '@element-plus/icons-vue'
import * as M from '../mock/mat-ledger'

const money = M.money
const num = M.num

const loading = ref(false)
const dataError = ref('')
const perms = M.permissions()

const rows = ref([])
const treeRef = ref(null)
const tableRef = ref(null)
const page = ref(1)
const pageSize = ref(12)
const filters = reactive({ keyword: '', spec: '', warehouse: '', status: '' })
const applied = reactive({ keyword: '', spec: '', warehouse: '', status: '' })
const catFilter = ref({ code: 'ALL', name: '全部物资', cat1: '', cat2: '' })

const warehouseOptions = ref([])
const cat1Options = ref([])

// 传 rows 进去，让 computed 依赖响应式的行数据（mock 模块内的数组本身不是响应式的）
const stats = computed(() => M.stats(rows.value))

const treeData = computed(() => {
  const root = { key: 'ALL', name: '全部物资', count: rows.value.length, level: 0, children: [] }
  const nodes = M.categoryTree().map((c) => ({
    key: c.code,
    name: c.name,
    count: c.count,
    level: 1,
    cat1: c.name,
    children: c.children.map((x) => ({
      key: x.code,
      name: x.name,
      count: x.count,
      level: 2,
      cat1: c.name,
      cat2: x.name
    }))
  }))
  return [Object.assign(root, { children: nodes })]
})

const catTitle = computed(() => (catFilter.value.code === 'ALL' ? '全部物资' : catFilter.value.name))

const filteredRows = computed(() => {
  const f = applied
  return rows.value.filter((r) => {
    if (catFilter.value.cat1 && r.cat1 !== catFilter.value.cat1) return false
    if (catFilter.value.cat2 && r.cat2 !== catFilter.value.cat2) return false
    if (f.status && r.status !== f.status) return false
    if (f.warehouse) {
      const inWh = M.stockRows(r.materialCode).some((s) => s.warehouse === f.warehouse)
      if (!inWh && r.mainWarehouse !== f.warehouse) return false
    }
    const kw = String(f.keyword || '').trim().toLowerCase()
    if (kw) {
      const text = (r.materialCode + ' ' + r.materialName).toLowerCase()
      if (text.indexOf(kw) < 0) return false
    }
    const spec = String(f.spec || '').trim().toLowerCase()
    if (spec && String(r.specModel || '').toLowerCase().indexOf(spec) < 0) return false
    return true
  })
})

const pageRows = computed(() => {
  const start = (page.value - 1) * pageSize.value
  return filteredRows.value.slice(start, start + pageSize.value)
})

watch([filteredRows, pageSize], () => {
  const max = Math.max(1, Math.ceil(filteredRows.value.length / pageSize.value))
  if (page.value > max) page.value = max
})

function applyFilters() {
  Object.assign(applied, filters)
  page.value = 1
}

function resetFilters() {
  Object.assign(filters, { keyword: '', spec: '', warehouse: '', status: '' })
  Object.assign(applied, filters)
  page.value = 1
}

function onCatClick(data) {
  catFilter.value = data.level === 0
    ? { code: 'ALL', name: '全部物资', cat1: '', cat2: '' }
    : { code: data.key, name: data.name, cat1: data.cat1 || '', cat2: data.cat2 || '' }
  page.value = 1
}

function dueSoon(date) {
  if (!date) return false
  const d = new Date(String(date).replace(/-/g, '/') + ' 00:00:00').getTime()
  return d - Date.now() < 30 * 86400000
}

async function refresh() {
  rows.value = M.materialRows()
  warehouseOptions.value = M.warehouses()
  cat1Options.value = M.CAT1_OPTIONS.concat(
    rows.value.map((r) => r.cat1).filter((v, i, arr) => v && M.CAT1_OPTIONS.indexOf(v) < 0 && arr.indexOf(v) === i)
  )
}

onMounted(async () => {
  loading.value = true
  try {
    await M.ensureLoaded()
    dataError.value = M._state.error || ''
    await refresh()
  } finally {
    loading.value = false
  }
})

/* --------------------------------------------------------------- 详情 */

const drawer = ref(false)
const detailCode = ref('')
const detail = computed(() => rows.value.find((r) => r.materialCode === detailCode.value) || null)
const detailStock = computed(() => (detail.value ? M.stockRows(detail.value.materialCode) : []))
const detailFlows = computed(() => (detail.value ? M.flowsOfMaterial(detail.value.materialCode) : []))
const detailInbounds = computed(() => (detail.value ? M.inboundsOfMaterial(detail.value.materialCode) : []))
const detailReqs = computed(() => (detail.value ? M.reqsOfMaterial(detail.value.materialCode) : []))
// 盘点记录：账面值、实盘值、调整量与依据（种子盘点明细 + 本机确认的盘点）
const detailChecks = computed(() => {
  if (!detail.value) return []
  return M.checkHistory(detail.value.materialCode)
    .map((i) => {
      const h = M.checkHeader(i.checkNo) || {}
      return Object.assign({}, i, { checkDate: h.checkDate || '', checkStatus: h.status || '' })
    })
    .sort((a, b) => String(b.checkDate || '').localeCompare(String(a.checkDate || '')))
})

const detailAudits = computed(() => {
  if (!detail.value) return []
  return M._state.authored.audit.filter((a) => a.materialCode === detail.value.materialCode)
})
const detailPurchases = computed(() => {
  if (!detail.value) return []
  return M._state.purchaseItems
    .filter((i) => i.materialCode === detail.value.materialCode)
    .map((i) => {
      const apply = M.purchaseOptions().find((p) => p.applyNo === i.applyNo)
      return Object.assign({}, i, { applyDate: apply ? apply.applyDate : '', statusText: apply ? apply.status : '' })
    })
})

function onRowClick(row) {
  openDetail(row)
}

function openDetail(row) {
  detailCode.value = row.materialCode
  drawer.value = true
}

/* ----------------------------------------------------------- 单据弹窗
 * 采购申请 / 入库单 / 领用单的独立模块页已随「养护物资管理」精简下线，
 * 单据号仍要可追溯，改为在台账详情内弹窗查看表头与明细。 */
const docDlg = reactive({ visible: false, kind: 'inbound', title: '', head: [], lines: [] })

const DOC_TITLES = { inbound: '入库单', purchase: '采购申请单', requisition: '领用申请单' }

function openDoc(kind, item) {
  docDlg.kind = kind
  docDlg.title = DOC_TITLES[kind] + ' ' + (item.inboundNo || item.applyNo || item.reqNo || '')
  if (kind === 'inbound') {
    docDlg.head = [
      ['入库单号', item.inboundNo], ['入库时间', item.inboundAt], ['入库类型', item.inboundType || '采购入库'],
      ['仓库', item.warehouse], ['库位', item.location || '—'], ['供应商', item.supplier || '—'],
      ['数量', num(item.qty) + (item.unit || '')], ['单价', money(item.unitPrice)], ['金额', money(item.amount)],
      ['批次', item.batchNo || '—'], ['有效期至', item.expiryDate || '—'], ['状态', item.status]
    ]
    docDlg.lines = []
  } else if (kind === 'purchase') {
    const lines = M.purchaseLines(item.applyNo)
    docDlg.head = [
      ['申请单号', item.applyNo], ['申请单位', item.applyOrg], ['申请人', item.applicant],
      ['申请日期', item.applyDate], ['期望到货', item.expectDate || '—'],
      ['申请件数', (item.itemCount != null ? item.itemCount : lines.length) + ' 项'],
      ['申请金额', money(item.totalAmount)], ['核准金额', money(item.approvedAmount)], ['状态', item.statusText || item.status]
    ]
    docDlg.lines = lines.map((l) => [l.materialCode, l.materialName, l.specModel || '—',
      num(l.applyQty) + (l.unit || ''), num(l.arriveQty) + (l.unit || ''), money(l.amount)])
  } else {
    docDlg.head = [
      ['领用单号', item.reqNo], ['申请单位', item.reqOrg || '—'], ['申请人', item.applicant || '—'],
      ['申请日期', item.applyDate || '—'], ['用途', item.purpose || '—'],
      ['申请', num(item.applyQty)], ['核准', num(item.approvedQty)], ['实发', num(item.issuedQty)],
      ['状态', item.statusText || item.status]
    ]
    docDlg.lines = []
  }
  docDlg.visible = true
}

/* ----------------------------------------------------------- 批次流水 */

const flowDlg = reactive({ visible: false, batchNo: '', name: '', rows: [], exact: true })

function openBatchFlow(material, stock) {
  const res = M.flowsOfBatch(material.materialCode, stock.batchNo)
  flowDlg.batchNo = stock.batchNo
  flowDlg.name = material.materialName
  flowDlg.rows = res.rows
  flowDlg.exact = res.exact
  flowDlg.visible = true
}

/* ------------------------------------------------------------- 新增物资 */

const create = reactive({
  visible: false,
  tab: 'basic',
  error: '',
  fileList: [],
  form: emptyCreateForm()
})

function emptyCreateForm() {
  return {
    materialCode: '',
    materialName: '',
    specModel: '',
    unit: '',
    cat1: '',
    cat2: '',
    abcClass: 'C',
    refPrice: 0,
    manageGranularity: '批次管理',
    expiryManage: '否',
    instanceRule: '自动生成',
    labelPrint: true,
    safetyStock: 0,
    warehouse: '',
    location: '',
    defaultSupplier: '',
    manufacturer: '',
    remark: '',
    attachments: []
  }
}

function openCreate() {
  Object.assign(create, { visible: true, tab: 'basic', error: '', fileList: [] })
  create.form = emptyCreateForm()
}

function onCreateFile(file, list) {
  create.fileList = list
  create.form.attachments = list.map((f) => f.name)
}

function onCreateFileRemove(file, list) {
  create.fileList = list
  create.form.attachments = list.map((f) => f.name)
}

function submitCreate() {
  const res = M.createMaterial(create.form)
  if (!res.ok) {
    create.error = res.error
    if (/编码/.test(res.error)) create.tab = 'basic'
    return
  }
  create.error = ''
  create.visible = false
  openDetail(res.row)
  refresh()
  ElMessage.success('物资档案已保存，编码 ' + res.row.materialCode)
}

/* ------------------------------------------------------------- 登记入库 */

const inbound = reactive({ visible: false, error: '', purchaseNo: '', supplier: '', warehouse: '', lines: [] })

const activeMaterials = computed(() => rows.value.filter((r) => r.status !== '停用'))
const purchaseOptions = computed(() => M.purchaseOptions())

const inboundPlan = computed(() => round2(inbound.lines.reduce((s, l) => s + Number(l.expectQty || 0), 0)))
const inboundReal = computed(() => round2(inbound.lines.reduce((s, l) => s + Number(l.qty || 0), 0)))
const inboundDiff = computed(() => round2(inboundPlan.value - inboundReal.value))

function round2(v) {
  return Math.round(Number(v || 0) * 100) / 100
}

function openInbound() {
  Object.assign(inbound, {
    visible: true,
    error: '',
    purchaseNo: '',
    supplier: '',
    warehouse: warehouseOptions.value[0] || '',
    lines: [emptyInboundLine()]
  })
}

function emptyInboundLine() {
  return { materialCode: '', materialName: '', specModel: '', unit: '', expectQty: 0, qty: 0, batchNo: '', expiry: '', location: '' }
}

function addInboundLine() {
  inbound.lines.push(emptyInboundLine())
}

function onLineMaterial(row) {
  const m = rows.value.find((x) => x.materialCode === row.materialCode)
  if (!m) return
  row.materialName = m.materialName
  row.specModel = m.specModel
  row.unit = m.unit
  row.location = row.location || m.mainLocation || m.location || ''
  row.expectQty = row.expectQty || 1
  row.qty = row.qty || row.expectQty
}

function onPurchaseChange(applyNo) {
  if (!applyNo) return
  const p = M.purchaseOptions().find((x) => x.applyNo === applyNo)
  inbound.supplier = p ? (p.supplierSuggest || '') : ''
  const lines = M.purchaseLines(applyNo).map((l) => {
    const m = rows.value.find((x) => x.materialCode === l.materialCode) || {}
    const remain = round2(Number(l.applyQty || 0) - Number(l.arriveQty || 0))
    return {
      materialCode: l.materialCode,
      materialName: l.materialName || m.materialName,
      specModel: l.specModel || m.specModel,
      unit: l.unit || m.unit,
      expectQty: remain > 0 ? remain : Number(l.applyQty || 0),
      qty: remain > 0 ? remain : Number(l.applyQty || 0),
      batchNo: '',
      expiry: '',
      location: m.location || ''
    }
  })
  if (lines.length) inbound.lines = lines
  if (p && p.warehouse) inbound.warehouse = p.warehouse
}

function genBatch(row) {
  const d = new Date()
  const day = '' + d.getFullYear() + pad2(d.getMonth() + 1) + pad2(d.getDate())
  row.batchNo = String(row.materialCode || 'WZ') + day + '001'
}

function pad2(n) {
  return n < 10 ? '0' + n : String(n)
}

function submitInbound() {
  const res = M.submitInbound({
    purchaseNo: inbound.purchaseNo,
    supplier: inbound.supplier,
    warehouse: inbound.warehouse,
    lines: inbound.lines
  })
  if (!res.ok) {
    inbound.error = res.error
    return
  }
  inbound.error = ''
  inbound.visible = false
  refresh()
  ElMessage.success('入库单 ' + res.inboundNo + ' 已登记，' + res.results.length + ' 行增加库存（' + res.status + '）')
}

/* --------------------------------------------------------- 期初批量录入 */

const opening = reactive({
  visible: false,
  error: '',
  checkDate: M.today(),
  warehouse: '',
  unit: '',
  source: '',
  raw: '',
  headers: [],
  mapping: [],
  parsedRows: [],
  validation: null,
  duplicate: null,
  result: null
})

const openingPreview = computed(() => opening.parsedRows.map((r, i) => {
  const out = { code: '', name: '', qty: '', unit: '', batchNo: '', location: '' }
  opening.mapping.forEach((field, col) => {
    if (!field) return
    out[field] = r[col] == null ? '' : r[col]
  })
  const m = rows.value.find((x) => x.materialCode === String(out.code || '').trim())
  if (m) out.name = m.materialName
  return Object.assign({ __line: i + 1 }, out)
}))

function openOpening() {
  Object.assign(opening, {
    visible: true,
    error: '',
    checkDate: M.today(),
    warehouse: warehouseOptions.value[0] || '',
    unit: '',
    source: '',
    raw: '',
    headers: [],
    mapping: [],
    parsedRows: [],
    validation: null,
    duplicate: null,
    result: null
  })
}

function fillSample() {
  const picks = rows.value.filter((r) => r.status !== '停用').slice(0, 3)
  const header = '编码,名称,数量,单位,批次号,库位,有效期至'
  const lines = picks.map((r, i) => {
    const day = M.today().replace(/-/g, '')
    return [r.materialCode, r.materialName, 2 + i, r.unit, r.materialCode + day + '001',
      (r.location || 'H-01-01'), r.nearestExpiry || '2027-09-27'].join(',')
  })
  opening.raw = [header].concat(lines).join('\n')
  opening.source = opening.source || '期初台账_2026.csv'
}

function splitLine(line, delim) {
  return line.split(delim).map((s) => s.trim())
}

// 同一字段只允许映射一列：新选中的生效，之前占用该字段的列自动改回「忽略此列」
function onMapChange(index) {
  const field = opening.mapping[index]
  if (!field) return
  opening.mapping.forEach((f, i) => {
    if (i !== index && f === field) opening.mapping[i] = ''
  })
}

function parseOpening() {
  const text = String(opening.raw || '').trim()
  if (!text) {
    opening.error = '请先粘贴电子台账内容'
    return
  }
  opening.error = ''
  opening.duplicate = null
  opening.result = null
  const rawLines = text.split(/\r?\n/).filter((l) => l.trim())
  const delim = rawLines[0].indexOf('\t') >= 0 ? '\t' : ','
  opening.headers = splitLine(rawLines[0], delim)
  opening.parsedRows = rawLines.slice(1).map((l) => splitLine(l, delim))
  opening.mapping = opening.headers.map((h) => {
    const field = M.OPENING_FIELDS.find((f) => String(h || '').indexOf(f.label) >= 0)
    if (field) return field.key
    if (/编码|料号|code/i.test(h)) return 'code'
    if (/名称|品名|name/i.test(h)) return 'name'
    if (/数量|qty|实盘/i.test(h)) return 'qty'
    if (/单位|unit/i.test(h)) return 'unit'
    if (/批次|batch/i.test(h)) return 'batchNo'
    if (/库位|货位|location/i.test(h)) return 'location'
    if (/有效期|到期|expiry/i.test(h)) return 'expiry'
    return ''
  })
  // 解析后立即按当前映射校验一遍，先给出行级原因（重复编码 / 单位不明 / 缺库位 / 数量非法）
  opening.validation = opening.parsedRows.length ? M.validateOpening(openingPayload()) : null
}

function openingPayload() {
  const mapped = openingPreview.value.map((r) => ({
    code: String(r.code || '').trim(),
    qty: Number(r.qty || 0),
    unit: String(r.unit || '').trim(),
    batchNo: String(r.batchNo || '').trim(),
    location: String(r.location || '').trim(),
    expiry: String(r.expiry || '').trim()
  }))
  return {
    source: opening.source,
    checkDate: opening.checkDate,
    warehouse: opening.warehouse,
    unit: opening.unit,
    rows: mapped
  }
}

function validateOpeningRows() {
  opening.validation = M.validateOpening(openingPayload())
  return opening.validation
}

function submitOpening() {
  const payload = openingPayload()
  const res = M.openingImport(payload)
  if (!res.ok) {
    opening.error = res.error
    if (res.errors) opening.validation = { ok: false, errors: res.errors }
    return
  }
  opening.error = ''
  if (res.duplicate) {
    opening.duplicate = res.record
    opening.result = null
    ElMessage.info('来源「' + res.record.source + '」已提交过，展示原记录，不重复生成流水')
    return
  }
  opening.result = res.record
  opening.duplicate = null
  refresh()
  ElMessage.success('期初录入完成，生成 ' + res.record.rows.length + ' 条期初流水')
}

/* --------------------------------------------------------------- 盘点 */

const check = reactive({
  visible: false,
  error: '',
  warehouse: '',
  checkType: '按仓库盘点',
  lines: [],
  authorized: false,
  authorizer: ''
})

const recentMove = computed(() => M.recentFlows(check.warehouse, 1)[0] || null)
const recentMoveCount = computed(() => M.recentFlows(check.warehouse, 50).length)

function diffOf(row) {
  return round2(Number(row.actualQty || 0) - Number(row.bookQty || 0))
}

// 差异方向与原因必须一致：盘盈只能选「盘盈」，盘亏不能选「盘盈」
function diffChoices(row) {
  const d = diffOf(row)
  if (d > 0) return M.DIFF_TYPES.filter((t) => t === '盘盈' || t === '其他')
  if (d < 0) return M.DIFF_TYPES.filter((t) => t !== '盘盈')
  return M.DIFF_TYPES
}

function onActualChange(row) {
  if (row.diffType && diffChoices(row).indexOf(row.diffType) < 0) row.diffType = ''
}

const checkBookTotal = computed(() => round2(check.lines.reduce((s, r) => s + Number(r.bookQty || 0), 0)))
const checkActualTotal = computed(() => round2(check.lines.reduce((s, r) => s + Number(r.actualQty || 0), 0)))
const checkDiffTotal = computed(() => round2(checkActualTotal.value - checkBookTotal.value))
const checkChanged = computed(() => check.lines.filter((r) => diffOf(r) !== 0).length)

function openCheck() {
  Object.assign(check, {
    visible: true,
    error: '',
    warehouse: warehouseOptions.value[0] || '',
    checkType: '按仓库盘点',
    lines: M.snapshotLines(warehouseOptions.value[0] || ''),
    authorized: false,
    authorizer: perms.adjust ? M.currentUser().name : ''
  })
}

function reloadCheckLines() {
  check.lines = M.snapshotLines(check.warehouse)
  check.error = ''
  ElMessage.info('已按 ' + (check.warehouse || '全部仓库') + ' 重新生成账面快照')
}

function submitCheck() {
  const payload = {
    warehouse: check.warehouse,
    checkType: check.checkType,
    authorized: check.authorized,
    authorizer: check.authorizer,
    lines: check.lines.map((r) => ({
      materialCode: r.materialCode,
      materialName: r.materialName,
      batchNo: r.batchNo,
      warehouse: r.warehouse,
      location: r.location,
      bookQty: r.bookQty,
      actualQty: r.actualQty,
      diffQty: diffOf(r),
      diffType: r.diffType,
      diffReason: r.diffReason
    }))
  }
  const res = M.submitStocktake(payload)
  if (!res.ok) {
    check.error = res.error
    if (res.stale) {
      check.lines = M.snapshotLines(check.warehouse)
      ElMessage.warning('账面数量已变动，已重新生成快照，请核对后再次确认')
    }
    return
  }
  check.error = ''
  check.visible = false
  refresh()
  ElMessage.success('盘点单 ' + res.checkNo + ' 已确认，差异 ' + res.items.length + ' 条已生成调整流水')
}

/* --------------------------------------------------------------- 更多 */

function onMore(cmd) {
  if (cmd === 'opening') openOpening()
  else if (cmd === 'export') exportCsv()
  else if (cmd === 'reset') resetDemo()
}

function exportCsv() {
  const header = ['编码', '名称', '规格', '单位', '现存量', '可用量', '主要库位', '最近到期日', '状态']
  const lines = filteredRows.value.map((r) => [
    r.materialCode, r.materialName, r.specModel, r.unit, r.qtyOnHand, r.qtyAvailable,
    (r.mainWarehouse ? r.mainWarehouse + '/' : '') + r.locationText, r.nearestExpiry, r.status
  ])
  const csv = [header].concat(lines).map((l) => l.map((c) => '"' + String(c == null ? '' : c) + '"').join(',')).join('\n')
  const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = '物资器材台账_' + M.today() + '.csv'
  a.click()
  URL.revokeObjectURL(a.href)
  ElMessage.success('已导出 ' + filteredRows.value.length + ' 条记录')
}

async function resetDemo() {
  try {
    await ElMessageBox.confirm('将清空本机写入的建档、入库、盘点与期初流水，恢复为后端种子数据。确定继续？', '清空本机演示写入', {
      type: 'warning'
    })
  } catch (e) {
    return
  }
  M.resetDemo()
  loading.value = true
  try {
    await M.ensureLoaded(true)
    await refresh()
    ElMessage.success('已恢复种子数据')
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.ledger-page { padding-bottom: 22px; }
.crumb { font-size: 12px; color: #8a99ad; margin-bottom: 10px; }
.crumb :deep(.el-breadcrumb__inner) { color: #8a99ad; font-weight: 400; }
.crumb :deep(.el-breadcrumb__item:last-child .el-breadcrumb__inner) { color: var(--brand); }

.page-head { display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: 12px; }
.page-head h3 { margin: 0; font-size: 18px; color: var(--brand-deep); font-weight: 700; }
.page-head .sub { margin-top: 4px; font-size: 12px; color: #7a8798; }
.head-actions { display: flex; gap: 8px; }
.data-warn { color: #c45656; }

.ledger-body { display: flex; gap: 12px; align-items: flex-start; }
.cat-panel { width: 220px; flex: 0 0 220px; padding: 12px 10px; }
.cat-head { display: flex; align-items: baseline; justify-content: space-between; padding: 0 2px 8px; }
.cat-panel :deep(.el-tree-node__content) { height: 32px; font-size: 13px; }
.cat-panel :deep(.el-tree-node.is-current > .el-tree-node__content) { background: #eef5ff; color: var(--brand); font-weight: 600; border-radius: 4px; }
.cat-node { display: flex; align-items: center; justify-content: space-between; width: 100%; padding-right: 6px; gap: 8px; }
.cat-count { font-size: 11px; color: #8a99ad; background: #f2f6fc; border-radius: 8px; padding: 0 6px; line-height: 16px; }

.main-col { flex: 1; min-width: 0; }
.filter-panel { padding: 12px 14px 2px; margin-bottom: 10px; }
.f-form { display: flex; flex-wrap: wrap; align-items: flex-start; }
.f-form :deep(.el-form-item) { margin-right: 10px; margin-bottom: 10px; }
.f-form :deep(.el-form-item__label) { padding-right: 6px; font-size: 12px; color: #5b6b81; }
.f-actions { margin-left: auto; display: flex; gap: 8px; }

.list-panel { padding: 12px 14px 8px; }
.list-head { display: flex; align-items: baseline; gap: 10px; margin-bottom: 10px; }
.list-head .muted { font-size: 12px; }

.ledger-table :deep(th.el-table__cell) { background: #f5f9ff; color: #3f5670; font-weight: 600; }
.ledger-table :deep(.el-table__cell) { padding: 8px 0; }
.ledger-table :deep(.el-table__row) { cursor: pointer; }
.ledger-table :deep(.el-table__row:hover > td) { background: #f7fbff; }
.mono-code { font-family: Consolas, Monaco, monospace; font-size: 12px; color: #43536b; }
.name-cell { font-weight: 500; }
.mini-tag { margin-left: 6px; transform: scale(0.92); }
.num-bad { color: #c45656; font-weight: 600; }
.num-zero { color: #b0b9c6; }
.num-ok { color: #34a06b; font-weight: 600; }
.due-warn { color: #d9902a; }
.expand-box { padding: 10px 16px 12px 48px; background: #fbfcfe; }
.expand-title { font-size: 12px; color: #43536b; margin-bottom: 8px; font-weight: 600; }
.expand-empty { margin-top: 8px; font-size: 12px; color: #8a99ad; }
.code-link { font-size: 12px; }
.pager { display: flex; justify-content: flex-end; padding: 10px 0 4px; }

.drawer-head { display: flex; align-items: center; gap: 8px; }
.doc-lines { margin-top: 12px; }
.alert-box.idle { background: #f4f5f7; border-color: #dcdfe6; color: #606266; }
.alert-box.idle .alert-main { color: #303133; }
.drawer-title { font-size: 15px; font-weight: 700; color: var(--brand-deep); }
.detail { padding-bottom: 20px; }
.d-sec { margin-bottom: 16px; }
.d-sec-title { font-size: 13px; font-weight: 700; color: #1845a0; margin-bottom: 8px; }
.d-note { margin-top: 8px; font-size: 12px; color: #7a8798; background: #f7f9fc; border-left: 3px solid #dbe4f0; padding: 7px 10px; line-height: 1.6; }
.d-empty { font-size: 12px; color: #9aa7ba; padding: 6px 0; }
.alert-box { border-radius: 5px; padding: 9px 12px; font-size: 12px; line-height: 1.7; border: 1px solid transparent; }
.alert-box.bad { background: #fef0f0; border-color: #f6c6c6; color: #8f3b3b; }
.alert-box.ok { background: #eefaf3; border-color: #c9ecd8; color: #2c6b4c; }
.alert-main { font-weight: 600; margin-bottom: 3px; }
.doc-block { margin-bottom: 8px; }
.doc-sub { font-size: 12px; color: #7a8798; margin-bottom: 4px; }
.doc-row { display: flex; gap: 10px; align-items: center; font-size: 12px; padding: 4px 0; border-bottom: 1px dashed #eef1f6; }
.log-list { font-size: 12px; }
.log-row { display: flex; gap: 8px; align-items: baseline; padding: 5px 0; border-bottom: 1px dashed #eef1f6; }
.log-dot { width: 6px; height: 6px; border-radius: 50%; background: #4b89ff; flex: 0 0 6px; }
.log-dot.in { background: #34a06b; }
.log-dot.out { background: #d9902a; }
.log-at { color: #8a99ad; width: 138px; flex: 0 0 138px; }
.log-by { width: 64px; flex: 0 0 64px; color: #43536b; }
.log-act { width: 56px; flex: 0 0 56px; color: var(--brand); }
.log-text { flex: 1; color: #43536b; }

.dlg-form :deep(.el-form-item) { margin-bottom: 12px; }
.dlg-form :deep(.el-form-item__label) { font-size: 12px; color: #5b6b81; }
.mode-tip { background: #f7f9fc; border: 1px dashed #dbe4f0; border-radius: 5px; padding: 10px 12px; font-size: 12px; line-height: 1.7; color: #43536b; }
.mode-fixed { margin-top: 6px; color: #8a99ad; }
.upload-tip { font-size: 12px; color: #9aa7ba; }
.dlg-alert { margin-top: 8px; }
.dlg-foot-tip { float: left; font-size: 12px; color: #9aa7ba; line-height: 32px; }
.dlg-table { margin-top: 4px; }
.batch-cell { display: flex; align-items: center; gap: 4px; }
.diff-bar { display: flex; gap: 18px; align-items: center; flex-wrap: wrap; padding: 10px 2px 4px; font-size: 12px; color: #43536b; }
.diff-bar b { color: #1f2d3d; font-size: 13px; }
.auth-row { display: flex; gap: 12px; align-items: center; font-size: 12px; padding: 4px 0 8px; }
.opening-grid { display: flex; gap: 14px; align-items: flex-start; }
.opening-left { flex: 0 0 380px; }
.opening-right { flex: 1; min-width: 0; }
.opening-btns { display: flex; gap: 8px; margin: 8px 0; }
.map-list { max-height: 168px; overflow: auto; padding-right: 4px; }
.map-row { display: flex; align-items: center; gap: 8px; padding: 3px 0; }
.map-h { flex: 1; font-size: 12px; color: #43536b; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.valid-box { margin-top: 8px; }
.valid-errors { margin-top: 6px; max-height: 120px; overflow: auto; font-size: 12px; color: #8f3b3b; }
.valid-row { padding: 2px 0; color: #8f3b3b; font-size: 12px; }
.flow-head { display: flex; gap: 12px; align-items: baseline; margin-bottom: 8px; font-weight: 600; color: #1845a0; }
.flow-tip { margin-bottom: 8px; padding: 6px 10px; border-radius: 6px; background: #fff8e6; color: #8a6100; font-size: 12px; line-height: 1.6; }
</style>
