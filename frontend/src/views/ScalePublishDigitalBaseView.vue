<template>
  <div class="page-wrap sdb-page">
    <el-breadcrumb separator="›" class="crumb">
      <el-breadcrumb-item>航道养护尺度动态发布</el-breadcrumb-item>
      <el-breadcrumb-item>养护尺度动态发布</el-breadcrumb-item>
      <el-breadcrumb-item>与数字底座对接</el-breadcrumb-item>
    </el-breadcrumb>

    <div class="page-head">
      <div class="head-main">
        <h3>与数字底座对接</h3>
        <p class="sub">
          将已确认、可共享的尺度资源按协议封装为数据包，报送省级数字底座并跟踪部级汇聚结果。
          链路固定为「本系统 → 省级底座 → 部级平台」；省级已接收不等于部级成功，整批回执不拆成逐条结果。
        </p>
      </div>
      <div class="head-actions">
        <el-select v-model="role" size="small" style="width: 150px">
          <el-option v-for="r in SHARE_ROLES" :key="r.value" :label="r.label" :value="r.value" />
        </el-select>
        <el-tag size="small" type="warning" effect="plain">{{ SAMPLE_TAG }}</el-tag>
        <el-button size="small" type="primary" :disabled="!perms.canCreate" @click="openWizard">
          <el-icon><Plus /></el-icon>生成报送批次
        </el-button>
      </div>
    </div>

    <div class="status-cards">
      <div v-for="c in cards" :key="c.key" class="status-card" :class="[c.key, { active: filter.status === c.key }]" @click="toggleStatus(c.key)">
        <div class="sc-top"><span class="sc-label">{{ c.label }}</span><span class="sc-value">{{ c.count }}<span class="sc-unit">批</span></span></div>
        <div class="sc-desc">{{ c.desc }}</div>
      </div>
      <div class="sc-tip muted small">
        状态卡按批次数统计，不按明细条数累加；同一批次只归入一个状态，避免重复计数。
      </div>
    </div>

    <div class="panel filter-panel">
      <el-form inline size="small" @submit.prevent>
        <el-form-item label="共享目录">
          <el-select v-model="filter.catalog" clearable placeholder="全部目录" style="width: 180px">
            <el-option v-for="c in SHARE_CATALOGS" :key="c.value" :label="c.label" :value="c.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="航段">
          <el-select v-model="filter.segmentId" clearable placeholder="全部航段" style="width: 172px">
            <el-option v-for="s in SEGMENTS" :key="s.id" :label="s.name" :value="s.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="报送时间">
          <el-date-picker v-model="filter.range" type="daterange" value-format="x" size="small" start-placeholder="开始" end-placeholder="结束" unlink-panels style="width: 226px" />
        </el-form-item>
        <el-form-item label="省级状态">
          <el-select v-model="filter.province" clearable placeholder="全部" style="width: 130px">
            <el-option label="已接收" value="received" />
            <el-option label="部分接收" value="partial" />
            <el-option label="未接收" value="failed" />
            <el-option label="未发出" value="none" />
          </el-select>
        </el-form-item>
        <el-form-item label="部级状态">
          <el-select v-model="filter.ministry" clearable placeholder="全部" style="width: 130px">
            <el-option v-for="d in DICTS.ministryStatus" :key="d.value" :label="d.label" :value="d.value" />
            <el-option label="待回执" value="pending" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button size="small" type="primary" @click="noop">查询</el-button>
          <el-button size="small" @click="resetFilter">重置</el-button>
        </el-form-item>
      </el-form>
    </div>

    <div class="panel">
      <div class="panel-head">
        <div class="toolbar-title">共享批次台账</div>
        <span class="muted small">部级状态与省级状态分列，均为对方实际返回；未返回明细粒度的批次标注「整批回执」</span>
      </div>
      <el-table :data="filtered" size="small" row-key="id" style="width: 100%">
        <el-table-column label="批次号" width="160">
          <template #default="{ row }">
            <el-button link type="primary" size="small" class="mono" @click="openDetail(row)">{{ row.id }}</el-button>
            <div class="muted small">{{ catalogLabel(row.catalog) }}</div>
          </template>
        </el-table-column>
        <el-table-column label="数据版本" width="150">
          <template #default="{ row }">
            <span>{{ row.version }}</span>
            <div class="muted small">{{ row.packageVersion }}</div>
          </template>
        </el-table-column>
        <el-table-column label="报送范围" min-width="170">
          <template #default="{ row }">
            <span class="small">{{ row.scope }}</span>
            <div class="muted small">{{ row.resourceCodes.length }} 个资源</div>
          </template>
        </el-table-column>
        <el-table-column prop="shouldCount" label="应报条数" width="84" align="right" />
        <el-table-column label="省级已接收数" width="126" align="right">
          <template #default="{ row }">
            <span>{{ row.provinceReceived }} / {{ row.shouldCount }}</span>
            <div v-if="!row.granularity && row.provinceReceived" class="muted small">
              <el-tooltip content="省级仅返回批次级结果，未提供逐条明细；不得拆成逐条已接收" placement="top">
                <el-tag size="small" type="info" effect="plain">整批回执</el-tag>
              </el-tooltip>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="部级回执状态" width="126">
          <template #default="{ row }">
            <el-tag size="small" effect="plain" :type="ministryView(row).tone">{{ ministryView(row).label }}</el-tag>
            <div v-if="!row.granularity" class="muted small">逐条结果未提供</div>
          </template>
        </el-table-column>
        <el-table-column label="最近更新" width="116">
          <template #default="{ row }"><span class="small">{{ fmtMinute(row.updatedAt) }}</span></template>
        </el-table-column>
        <el-table-column label="操作" width="120" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" size="small" @click="openDetail(row)">详情</el-button>
            <el-button v-if="row.status === 'toSend'" link size="small" :disabled="!perms.canSubmit" @click="openDetail(row, 'submit')">提交</el-button>
          </template>
        </el-table-column>
      </el-table>
      <div v-if="!filtered.length" class="muted small empty-hint">当前筛选条件下没有共享批次</div>
    </div>

    <!-- 新建报送批次 -->
    <el-dialog v-model="wizardVisible" title="生成报送批次" width="1200px" :close-on-click-modal="false" top="5vh">
      <div class="wiz-grid">
        <div class="wiz-left">
          <div class="wt">资源版本及报送范围</div>
          <el-form label-width="86px" size="small">
            <el-form-item label="共享目录">
              <el-select v-model="wiz.catalog" style="width: 100%" @change="onCatalogChange">
                <el-option v-for="c in SHARE_CATALOGS" :key="c.value" :label="c.label" :value="c.value" />
              </el-select>
            </el-form-item>
          </el-form>
          <div class="catalog-desc muted small">{{ catalogDesc }}</div>

          <div class="range-head">
            <span class="small">选择资源版本（仅已确认且允许共享）</span>
            <el-button link type="primary" size="small" @click="selectAll">全选本目录</el-button>
          </div>
          <div class="res-list">
            <label v-for="opt in candidates" :key="opt.code" class="res-item" :class="{ checked: wiz.resourceCodes.indexOf(opt.code) >= 0 }">
              <el-checkbox :model-value="wiz.resourceCodes.indexOf(opt.code) >= 0" @change="toggleRes(opt.code)" />
              <div class="ri-main">
                <div class="ri-name">{{ opt.name }}</div>
                <div class="muted small">{{ opt.code }} · {{ opt.version }} · {{ segmentName(opt.segmentId) }} · {{ opt.itemCount }} 条明细</div>
                <div class="ri-tags">
                  <el-tag size="small" effect="plain" :type="scopeTone(opt.publicScope)">公开范围：{{ dictLabel('publicScope', opt.publicScope) }}</el-tag>
                  <el-tag size="small" type="success" effect="plain">{{ typeLabel(opt.type) }}</el-tag>
                  <el-tag v-if="opt.spacePath === null" size="small" type="warning" effect="plain">空间范围未配置</el-tag>
                </div>
              </div>
            </label>
            <div v-if="!candidates.length" class="muted small empty-hint">该共享目录下暂无「已确认版本 + 允许共享」的资源</div>
          </div>

          <div class="scope-check">
            <div class="sc-title">公开范围校验</div>
            <div v-for="opt in selectedOpts" :key="opt.code" class="scope-row">
              <span class="small">{{ opt.code }}</span>
              <span class="small" :class="opt.publicScope === 'none' ? 'bad-text' : 'ok-text'">
                {{ dictLabel('publicScope', opt.publicScope) }} · {{ opt.publicScope === 'none' ? '不可共享' : '允许共享' }}
              </span>
            </div>
            <div v-if="!selectedOpts.length" class="muted small">尚未选择资源</div>
          </div>
        </div>

        <div class="wiz-right">
          <div class="wt">映射表（源字段 → 数字底座字段）</div>
          <div class="muted small map-hint">错误行可点击定位；来源字段错误与映射配置错误分开标注。</div>
          <el-table :data="mappingRows" size="small" style="width: 100%" :row-class-name="mapRowClass" @row-click="onMapRowClick">
            <el-table-column label="源字段" width="96">
              <template #default="{ row }">
                <span class="mono small">{{ row.source }}</span>
                <div v-if="row.focusField" class="muted small">已定位</div>
              </template>
            </el-table-column>
            <el-table-column label="目标字段" width="168">
              <template #default="{ row }"><span class="mono small nowrap">{{ row.target }}</span></template>
            </el-table-column>
            <el-table-column label="转换规则" min-width="150">
              <template #default="{ row }"><span class="small">{{ row.rule }}</span></template>
            </el-table-column>
            <el-table-column label="样例值" width="124">
              <template #default="{ row }"><span class="small">{{ row.sample }}</span></template>
            </el-table-column>
            <el-table-column label="必填" width="54" align="center">
              <template #default="{ row }"><span class="small">{{ row.required ? '是' : '否' }}</span></template>
            </el-table-column>
            <el-table-column label="校验结果" min-width="150">
              <template #default="{ row }">
                <el-tag size="small" effect="plain" :type="tagType(mapTone(row))">{{ mapStatusLabel(row) }}</el-tag>
                <div v-if="row.message" class="small" :class="row.status === 'error' ? 'bad-text' : 'warn-text'">{{ row.message }}</div>
              </template>
            </el-table-column>
          </el-table>

          <div v-if="mapFocus" class="map-focus">
            <el-icon><Aim /></el-icon>
            <span class="small">{{ mapFocusTip }}</span>
            <el-button v-if="mapFocus.field === 'datum' && hasDatumIssue" link type="primary" size="small" @click="fixDatum">按现行基准补正并重新预校验</el-button>
            <el-button v-if="mapFocus.field === 'publicScope'" link type="primary" size="small" @click="removeNoneScope">移出不可共享资源</el-button>
          </div>

          <div v-if="itemIssues.length" class="issue-list">
            <div class="il-title">明细校验问题（{{ itemIssues.length }} 条）</div>
            <div v-for="(it, i) in itemIssues" :key="i" class="issue-line">
              <span class="mono small">{{ it.bizCode }}</span>
              <span class="small bad-text">{{ it.label }}</span>
              <el-button v-if="it.field === 'datum'" link type="primary" size="small" @click="fixDatumItem(it)">补正</el-button>
              <el-button v-if="it.field === 'space'" link type="primary" size="small" @click="gotoMaintain(it.resourceCode)">去维护空间范围</el-button>
            </div>
          </div>

          <div class="pack-summary">
            <div class="ps-title">数据包摘要</div>
            <div class="ps-row">
              <span>总条数 <b>{{ packetSummary.total }}</b></span>
              <span>通过 <b class="ok-text">{{ packetSummary.pass }}</b></span>
              <span>问题 <b :class="packetSummary.problem ? 'bad-text' : 'ok-text'">{{ packetSummary.problem }}</b></span>
              <span>协议版本 <b>{{ packetSummary.protocol }}</b></span>
            </div>
            <div v-if="wiz.packet" class="ps-note small">
              已生成数据包 {{ wiz.packet.version }}（{{ fmtDateTime(wiz.packet.at) }}，{{ wiz.packet.total }} 条）；选择范围或映射变更后该数据包失效，须重新预校验。
            </div>
            <div v-else class="ps-note muted small">尚未生成数据包；预校验通过后才能生成可提交的数据包。</div>
          </div>

          <div class="wiz-actions">
            <el-button size="small" :disabled="!wiz.resourceCodes.length" @click="runValidate">预校验</el-button>
            <el-button size="small" :disabled="!canGenerate" @click="generatePacket">生成数据包</el-button>
            <el-button size="small" type="primary" :disabled="!canSubmit || !perms.canSubmit" @click="submitPacket">提交至数字底座</el-button>
          </div>
          <div class="muted small wiz-order">操作顺序固定：预校验 → 生成数据包 → 提交；未预校验时只有预校验可用。</div>
        </div>
      </div>
    </el-dialog>

    <!-- 批次详情 -->
    <el-drawer v-model="detailVisible" title="共享批次详情" size="1020px">
      <template v-if="batch">
        <div class="detail-head">
          <div class="dh-top">
            <span class="dh-id mono">{{ batch.id }}</span>
            <el-tag size="small" effect="plain">{{ catalogLabel(batch.catalog) }}</el-tag>
            <el-tag size="small" effect="plain" type="info">{{ batch.version }} · {{ batch.packageVersion }}</el-tag>
            <el-tag v-if="!batch.granularity" size="small" type="info" effect="plain">批次级回执</el-tag>
            <el-tag v-else size="small" type="warning" effect="plain">逐条回执</el-tag>
          </div>
          <div class="dh-grid">
            <div><span class="k">报送范围</span><span class="v">{{ batch.scope }}</span></div>
            <div><span class="k">应报 / 省级已接收</span><span class="v">{{ batch.shouldCount }} / {{ batch.provinceReceived }}</span></div>
            <div><span class="k">最近更新</span><span class="v">{{ fmtDateTime(batch.updatedAt) }}</span></div>
            <div><span class="k">回执粒度说明</span><span class="v">{{ batch.granularityNote }}</span></div>
          </div>
        </div>

        <div class="stage-line">
          <div v-for="(st, i) in batch.stages" :key="st.key" class="stage-node">
            <div class="sn-top">
              <span class="sn-dot" :class="stageTone(st)"></span>
              <span class="sn-label">{{ st.label }}</span>
              <el-tag size="small" effect="plain" :type="tagType(stageTone(st))">{{ stageStatusLabel(st) }}</el-tag>
            </div>
            <div class="sn-meta">
              <div><span class="k">时间</span><span class="v">{{ st.at ? fmtDateTime(st.at) : '—' }}</span></div>
              <div><span class="k">返回编号</span><span class="v mono">{{ st.no || '—' }}</span></div>
              <div class="sn-basis"><span class="k">依据</span><span class="v">{{ st.basis }}</span></div>
            </div>
            <div v-if="i < 2" class="sn-arrow">→</div>
          </div>
        </div>

        <div class="sec-title">逐条结果（仅展示对方实际返回的明细粒度）</div>
        <el-table :data="batch.items" size="small" style="width: 100%" empty-text="该批次未返回逐条明细（整批回执）">
          <el-table-column label="业务编码" min-width="196">
            <template #default="{ row }">
              <span class="mono small">{{ row.bizCode }}</span>
              <div v-if="row.replacementOf" class="muted small">替代 {{ row.replacementOf }}</div>
              <div v-if="row.replacedBy" class="warn-text small">已被 {{ row.replacedBy }} 替代</div>
            </template>
          </el-table-column>
          <el-table-column label="适用航段" width="150">
            <template #default="{ row }"><span class="small">{{ segmentName(row.segmentId) }}</span></template>
          </el-table-column>
          <el-table-column label="内容" min-width="150">
            <template #default="{ row }"><span class="small">{{ row.value }}</span></template>
          </el-table-column>
          <el-table-column label="省级结果" width="104">
            <template #default="{ row }">
              <el-tag size="small" effect="plain" :type="itemResultTone(row.province)">{{ row.province }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="部级结果" width="104">
            <template #default="{ row }">
              <el-tag size="small" effect="plain" :type="itemResultTone(row.ministry)">{{ row.ministry }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="错误说明" min-width="200">
            <template #default="{ row }"><span class="small" :class="row.error ? 'bad-text' : 'muted'">{{ row.error || '—' }}</span></template>
          </el-table-column>
          <el-table-column label="可用操作" width="154" fixed="right">
            <template #default="{ row }">
              <el-button v-if="needVerifyItem(row)" link type="primary" size="small" @click="openVerify(batch, row)">核验结果</el-button>
              <el-button v-if="needReplace(row)" link type="danger" size="small" :disabled="!perms.canRetry" @click="openReplace(row)">生成替代明细</el-button>
              <span v-if="!needVerifyItem(row) && !needReplace(row)" class="muted small">—</span>
            </template>
          </el-table-column>
        </el-table>

        <div class="sec-title">回执归集与核验</div>
        <div class="log-box">
          <div class="log-sub">原始回执摘要（按批次 + 数据包版本 + 阶段归集）</div>
          <el-timeline class="mini-timeline">
            <el-timeline-item v-for="(l, i) in batch.receiptLog" :key="'r' + i" :timestamp="fmtDateTime(l.at) + ' · ' + l.source + ' · ' + l.kind">
              <span class="small">{{ l.digest }}</span>
              <el-tag size="small" effect="plain" type="info" class="ml6">{{ l.result }}</el-tag>
            </el-timeline-item>
            <el-timeline-item v-for="(l, i) in (batch.verifyLog || [])" :key="'v' + i" :timestamp="fmtDateTime(l.at) + ' · 核验 · ' + l.by">
              <span class="small">按原批次 {{ batch.id }} 核验回执 {{ l.no }}，结论：{{ l.result }}{{ l.basis ? '（' + l.basis + '）' : '' }}</span>
            </el-timeline-item>
            <el-timeline-item v-for="(l, i) in (batch.reconciliation || [])" :key="'c' + i" :timestamp="fmtDateTime(l.at) + ' · 人工登记'">
              <span class="small">对账凭证 {{ l.no }}（{{ l.level }}{{ l.phase ? ' · ' + l.phase : '' }}{{ l.bizCode ? ' · ' + l.bizCode : '' }}）：{{ l.note || '已登记' }}</span>
              <el-tag size="small" type="warning" effect="plain" class="ml6">人工登记，不替代电子回执</el-tag>
            </el-timeline-item>
            <el-timeline-item v-for="(l, i) in (batch.attempts || [])" :key="'a' + i" :timestamp="fmtDateTime(l.at) + ' · 第 ' + l.seq + ' 次尝试'">
              <span class="small">{{ l.text }}</span>
            </el-timeline-item>
          </el-timeline>
          <div v-if="!batch.receiptLog.length && !(batch.verifyLog || []).length && !(batch.reconciliation || []).length && !(batch.attempts || []).length" class="muted small">
            暂无回执与核验记录
          </div>
        </div>

        <div class="detail-actions">
          <div class="da-left">
            <el-button size="small" :disabled="!perms.canReconcile" @click="openReconcile">登记对账凭证</el-button>
            <el-dropdown size="small" @command="exportList">
              <el-button size="small">导出对账清单<el-icon class="el-icon--right"><ArrowDown /></el-icon></el-button>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item command="all">四类清单（应报/已接收/待确认/退回）</el-dropdown-item>
                  <el-dropdown-item command="should">应报清单</el-dropdown-item>
                  <el-dropdown-item command="received">已接收清单</el-dropdown-item>
                  <el-dropdown-item command="pending">待确认清单</el-dropdown-item>
                  <el-dropdown-item command="rejected">退回清单</el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </div>
          <div class="da-right">
            <el-button v-if="batch.status === 'toSend'" size="small" type="primary" :disabled="!perms.canSubmit" @click="submitExisting">提交至数字底座</el-button>
            <el-button size="small" :disabled="!perms.canReconcile" @click="openVerify(batch)">核验结果</el-button>
            <el-button v-if="canRetry" size="small" type="danger" plain :disabled="!perms.canRetry || !verifiedOnce" :title="verifiedOnce ? '' : '未核验前不得直接重试'" @click="openRetry">
              重试{{ verifiedOnce ? '' : '（先核验）' }}
            </el-button>
          </div>
        </div>
      </template>
    </el-drawer>

    <!-- 核验结果 -->
    <el-dialog v-model="verifyVisible" title="核验回执结果" width="540px">
      <el-form label-width="96px" size="small">
        <el-form-item label="核验对象">
          <span>{{ batch ? batch.id : '' }}{{ verifyItem ? ' · ' + verifyItem.bizCode : ' · 批次级' }}</span>
        </el-form-item>
        <el-form-item label="原请求"><span class="small">{{ batch && batch.stages[0] ? batch.stages[0].no : '—' }}</span></el-form-item>
        <el-form-item label="查询返回号" required><el-input v-model="verifyForm.no" placeholder="按原批次查询得到的返回编号" /></el-form-item>
        <el-form-item label="核验结论" required>
          <el-radio-group v-model="verifyForm.result">
            <el-radio value="received">已接收 / 已回执</el-radio>
            <el-radio value="pending">仍待确认</el-radio>
            <el-radio value="rejected">退回</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="依据"><el-input v-model="verifyForm.basis" placeholder="如：省级返回批次级接收凭证，未含逐条明细" /></el-form-item>
      </el-form>
      <el-alert type="info" :closable="false" show-icon title="核验只记录查询事实，不改变历史回执；重试须在核验之后进行" />
      <template #footer>
        <el-button size="small" @click="verifyVisible = false">取消</el-button>
        <el-button size="small" type="primary" @click="submitVerify">保存核验</el-button>
      </template>
    </el-dialog>

    <!-- 重试确认 -->
    <el-dialog v-model="retryVisible" title="重试确认" width="560px">
      <div v-if="batch" class="retry-box">
        <div class="rb-row"><span class="k">受理模式</span><span class="v">{{ batch.granularity ? '逐条受理' : '整批受理' }}</span></div>
        <div class="rb-row"><span class="k">原批次</span><span class="v mono">{{ batch.id }}</span></div>
        <div class="rb-row"><span class="k">数据包版本</span><span class="v">{{ batch.packageVersion }}</span></div>
        <div class="rb-row"><span class="k">目标条数</span><span class="v">{{ retryMode === 'batch' ? '整批 ' + batch.shouldCount + ' 条' : '仅未成功 ' + retryTargetCount + ' 条' }}</span></div>
        <div class="rb-row"><span class="k">已核验回执</span><span class="v mono">{{ lastVerifyNo }}</span></div>
        <div class="rb-row"><span class="k">幂等要求</span><span class="v small">沿用原请求标识与原数据包版本，不生成新业务批次</span></div>
      </div>
      <template #footer>
        <el-button size="small" @click="retryVisible = false">取消</el-button>
        <el-button size="small" type="primary" @click="submitRetry">确认重试</el-button>
      </template>
    </el-dialog>

    <!-- 对账凭证 -->
    <el-dialog v-model="reconcileVisible" title="登记对账凭证" width="540px">
      <el-form label-width="100px" size="small">
        <el-form-item label="关联层级">
          <el-radio-group v-model="reconcileForm.level">
            <el-radio value="批次">批次</el-radio>
            <el-radio value="阶段">阶段</el-radio>
            <el-radio value="明细">明细</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item v-if="reconcileForm.level === '阶段'" label="阶段">
          <el-select v-model="reconcileForm.phase" style="width: 100%">
            <el-option label="省级底座接收" value="省级底座接收" />
            <el-option label="部级平台回执" value="部级平台回执" />
          </el-select>
        </el-form-item>
        <el-form-item v-if="reconcileForm.level === '明细'" label="业务编码">
          <el-select v-model="reconcileForm.bizCode" filterable style="width: 100%">
            <el-option v-for="it in (batch ? batch.items : [])" :key="it.bizCode" :label="it.bizCode" :value="it.bizCode" />
          </el-select>
        </el-form-item>
        <el-form-item label="凭证编号" required><el-input v-model="reconcileForm.no" placeholder="如 DZ-20261203-01" /></el-form-item>
        <el-form-item label="对账时间" required><el-date-picker v-model="reconcileForm.at" type="datetime" value-format="x" style="width: 100%" /></el-form-item>
        <el-form-item label="说明"><el-input v-model="reconcileForm.note" type="textarea" :rows="2" placeholder="如：部级未提供逐条粒度，按省级整批回执人工对账" /></el-form-item>
      </el-form>
      <el-alert type="warning" :closable="false" show-icon title="人工对账凭证与电子回执分开显示，不能替代实际回执" />
      <template #footer>
        <el-button size="small" @click="reconcileVisible = false">取消</el-button>
        <el-button size="small" type="primary" @click="submitReconcile">保存凭证</el-button>
      </template>
    </el-dialog>

    <!-- 替代明细 -->
    <el-dialog v-model="replaceVisible" title="修正并生成替代明细" width="620px">
      <div v-if="replaceItem" class="rep-box">
        <div class="rep-row"><span class="k">原明细</span><span class="v mono">{{ replaceItem.bizCode }}</span></div>
        <div class="rep-row"><span class="k">错误说明</span><span class="v bad-text">{{ replaceItem.error || '共享校验不通过' }}</span></div>
        <div class="rep-row"><span class="k">原值</span><span class="v">{{ replaceItem.value }}</span></div>
      </div>
      <el-form label-width="104px" size="small" class="rep-form">
        <el-form-item label="新确认版本" required>
          <el-select v-model="replaceForm.versionId" style="width: 100%" placeholder="选择该资源新的已确认版本">
            <el-option v-for="v in replaceVersions" :key="v.id" :label="v.version + '（' + typeLabel(v.type) + '，' + fmtDate(v.validFrom) + ' 起）'" :value="v.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="修正说明" required><el-input v-model="replaceForm.note" type="textarea" :rows="2" placeholder="写明修正内容与关联原失败记录" /></el-form-item>
      </el-form>
      <el-alert v-if="!replaceVersions.length" type="warning" :closable="false" show-icon title="该资源暂无新的已确认版本：请先在「养护尺度数据发布管理」完成版本确认，再生成替代明细" />
      <div v-if="!replaceVersions.length" class="rep-link">
        <el-button link type="primary" size="small" @click="gotoManage">去页面1确认新版本</el-button>
      </div>
      <template #footer>
        <el-button size="small" @click="replaceVisible = false">取消</el-button>
        <el-button size="small" type="primary" :disabled="!replaceVersions.length" @click="submitReplace">生成替代明细</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import {
  SAMPLE_TAG, SEGMENTS, SEGMENT_MAP, DICTS, SHARE_CATALOGS, SHARE_BATCHES, SHARE_ROLES, MAPPING_ROWS,
  RESOURCES, resourceOf, resourceLabel, segmentName, typeLabel, dictLabel, dictTone, fmtDate, fmtDateTime,
  fmtMinute, shareStatusCards, ministryLabel, currentVersionOf, versionsOf
} from '../mock/scale-publish'

const router = useRouter()
const role = ref('operator')
const perms = computed(() => SHARE_ROLES.find((r) => r.value === role.value) || SHARE_ROLES[0])
const tagType = (tone) => ({ success: 'success', warning: 'warning', danger: 'danger', primary: 'primary', info: 'info', mute: 'info' }[tone] || 'info')

const batches = ref(SHARE_BATCHES.map((b) => Object.assign({ verifyLog: [], reconciliation: [], attempts: [] }, b)))
const cards = computed(() => shareStatusCards(batches.value))

const filter = ref({ status: '', catalog: '', segmentId: '', range: [], province: '', ministry: '' })
function toggleStatus(key) { filter.value.status = filter.value.status === key ? '' : key }
function resetFilter() { filter.value = { status: '', catalog: '', segmentId: '', range: [], province: '', ministry: '' } }
function noop() { ElMessage.success('已按当前条件查询') }

function catalogLabel(v) { const c = SHARE_CATALOGS.find((x) => x.value === v); return c ? c.label : (v || '—') }
function provinceView(b) {
  const st = (b.stages.find((s) => s.key === 'province') || {}).status
  if (st === 'received') return b.provinceReceived < b.shouldCount ? 'partial' : 'received'
  if (st === 'failed') return 'failed'
  return 'none'
}
function ministryView(b) {
  const st = (b.stages.find((s) => s.key === 'ministry') || {}).status
  if (st === 'batch') return { label: '整批已回执', tone: 'success' }
  if (st === 'partial') return { label: '部分回执', tone: 'warning' }
  if (st === 'rejected') return { label: '整批退回', tone: 'danger' }
  if (provinceView(b) !== 'none') return { label: b.granularity ? '待回执' : '待回执', tone: 'warning' }
  return { label: '暂无回执', tone: 'mute' }
}
const filtered = computed(() => batches.value.filter((b) => {
  const f = filter.value
  if (f.status) {
    const key = b.status === 'toSend' ? 'toSend' : b.status === 'received' ? 'done' : b.status === 'needFix' ? 'needFix' : 'toCheck'
    if (key !== f.status) return false
  }
  if (f.catalog && b.catalog !== f.catalog) return false
  if (f.segmentId && !b.resourceCodes.some((code) => { const r = resourceOf(code); return r && r.segmentId === f.segmentId })) return false
  if (f.range && f.range.length === 2 && (b.createdAt < Number(f.range[0]) || b.createdAt > Number(f.range[1]) + 86399999)) return false
  if (f.province && provinceView(b) !== f.province) return false
  if (f.ministry) {
    const st = (b.stages.find((s) => s.key === 'ministry') || {}).status
    const key = st === 'none' && provinceView(b) !== 'none' ? 'pending' : st
    if (key !== f.ministry) return false
  }
  return true
}))

// ---------- 新建批次 ----------
const wizardVisible = ref(false)
const wiz = ref({ catalog: 'scale', resourceCodes: [], validated: false, items: [], itemIssues: [], mapping: [], packet: null, fixedDatum: false })
const catalogDesc = computed(() => { const c = SHARE_CATALOGS.find((x) => x.value === wiz.value.catalog); return c ? c.desc : '' })
const catalogLabelOf = computed(() => catalogLabel(wiz.value.catalog))

function buildOptions() {
  return RESOURCES.filter((r) => r.shareCatalog === catalogLabelOf.value).map((r) => {
    const v = currentVersionOf(r.code)
    return {
      code: r.code, name: r.name, segmentId: r.segmentId, type: r.type, publicScope: r.publicScope,
      spacePath: r.spacePath === undefined ? null : r.spacePath, version: v ? v.version : '无已确认版本',
      versionId: v ? v.id : '', itemCount: v ? v.indicators.length : 0, confirmable: !!v
    }
  }).filter((o) => o.confirmable)
}
const candidates = computed(() => { wiz.value.catalog; return buildOptions() })
const selectedOpts = computed(() => candidates.value.filter((o) => wiz.value.resourceCodes.indexOf(o.code) >= 0))

function openWizard() {
  wiz.value = { catalog: 'scale', resourceCodes: [], validated: false, items: [], itemIssues: [], mapping: [], packet: null, fixedDatum: false }
  mapFocus.value = null
  wizardVisible.value = true
}
function onCatalogChange() {
  wiz.value.resourceCodes = []
  invalidate()
}
function toggleRes(code) {
  const arr = wiz.value.resourceCodes.slice()
  const i = arr.indexOf(code)
  if (i >= 0) arr.splice(i, 1); else arr.push(code)
  wiz.value.resourceCodes = arr
  invalidate()
}
function selectAll() { wiz.value.resourceCodes = candidates.value.map((o) => o.code); invalidate() }
function invalidate() {
  wiz.value.validated = false
  wiz.value.packet = null
  wiz.value.items = []
  wiz.value.itemIssues = []
  wiz.value.mapping = []
  mapFocus.value = null
}
function scopeTone(scope) { return scope === 'none' ? 'danger' : scope === 'full' ? 'success' : 'warning' }

function buildItems() {
  const rows = []
  selectedOpts.value.forEach((opt) => {
    const v = currentVersionOf(opt.code)
    if (!v) return
    v.indicators.forEach((ind, i) => {
      rows.push({
        bizCode: opt.code + '-' + String(i + 1).padStart(3, '0'),
        resourceCode: opt.code, segmentId: opt.segmentId, type: opt.type,
        value: ind.indicator + ' ' + ind.value + ' ' + ind.unit,
        datum: ind.datum, validTo: v.validTo, version: v.version,
        province: '待发送', ministry: '—', error: ''
      })
    })
  })
  return rows
}

const hasDatumIssue = computed(() => wiz.value.itemIssues.some((i) => i.field === 'datum'))
const mapFocus = ref(null)
const mapFocusTip = computed(() => {
  if (!mapFocus.value) return ''
  const r = mapFocus.value
  if (r.field === 'datum') return '已定位到来源字段「基准」：2 条明细基准为空，可补齐后重新预校验'
  if (r.field === 'publicScope') return '已定位到来源字段「公开范围」：存在不可共享资源，需移出后才能报送'
  return '已定位到映射项：' + r.target
})

function computedMapping() {
  const itemIssues = wiz.value.itemIssues
  return MAPPING_ROWS.map((row) => {
    const out = Object.assign({}, row, { status: 'ok', message: '', focusField: '' })
    if (row.source === 'datum' && itemIssues.some((i) => i.field === 'datum')) {
      out.status = 'error'; out.message = '存在基准为空的明细，须补正后再生成数据包'; out.focusField = 'datum'
    }
    if (row.source === 'publicScope') {
      const bad = selectedOpts.value.filter((o) => o.publicScope === 'none')
      if (bad.length) { out.status = 'error'; out.message = bad[0].code + ' 公开范围为「不公开」，与本目录要求冲突'; out.focusField = 'publicScope' }
      else if (selectedOpts.value.some((o) => o.publicScope === 'summary')) { out.status = 'warn'; out.message = '公开摘要资源仅报送公开字段，超出范围字段不会进入数据包' }
    }
    if (row.source === 'spacePath' && selectedOpts.value.some((o) => o.spacePath === null)) {
      out.status = 'warn'; out.message = '部分资源未配置空间范围，geometry 将为空'
    }
    if (!row.required && out.status === 'error') out.status = 'warn'
    return out
  })
}
const mappingRows = computed(() => wiz.value.mapping.length ? wiz.value.mapping : computedMapping())
function mapTone(row) { return row.status === 'error' ? 'danger' : row.status === 'warn' ? 'warning' : 'success' }
function mapStatusLabel(row) { return row.status === 'error' ? '不通过' : row.status === 'warn' ? '提示' : '通过' }
function mapRowClass({ row }) { return row.status === 'error' ? 'map-row-error' : row.status === 'warn' ? 'map-row-warn' : '' }
function onMapRowClick(row) { mapFocus.value = row; if (row.message) ElMessage.info(row.message) }

const itemIssues = computed(() => wiz.value.itemIssues)
const packetSummary = computed(() => {
  const total = wiz.value.validated ? wiz.value.items.length : buildItems().length
  const problems = wiz.value.validated ? wiz.value.itemIssues.filter((i) => i.blocking !== false).length : 0
  return { total: total, pass: Math.max(0, total - problems), problem: problems, protocol: 'DP-2.1' }
})
const canGenerate = computed(() => wiz.value.validated && packetSummary.value.problem === 0 && wiz.value.items.length > 0 && !wiz.value.packet)
const canSubmit = computed(() => !!wiz.value.packet && wiz.value.validated)

function runValidate() {
  if (!wiz.value.resourceCodes.length) { ElMessage.warning('请选择至少一个资源版本'); return }
  const items = buildItems()
  const issues = []
  items.forEach((it) => {
    if (!it.datum || it.datum === '—' || it.datum === '-') issues.push({ bizCode: it.bizCode, resourceCode: it.resourceCode, field: 'datum', label: '基准缺失（' + it.value + '）' })
    if (it.validTo < Date.now()) issues.push({ bizCode: it.bizCode, resourceCode: it.resourceCode, field: 'expired', label: '业务版本已过有效期' })
    const res = resourceOf(it.resourceCode)
    if (res && res.type === 'obstacle' && res.spacePath === null) issues.push({ bizCode: it.bizCode, resourceCode: it.resourceCode, field: 'space', label: '障碍物未配置空间范围' })
  })
  selectedOpts.value.forEach((o) => {
    if (o.publicScope === 'none') issues.push({ bizCode: o.code, resourceCode: o.code, field: 'publicScope', label: '公开范围为「不公开」，不可共享' })
  })
  wiz.value.items = items
  wiz.value.itemIssues = issues
  wiz.value.validated = true
  wiz.value.packet = null
  wiz.value.mapping = []
  ElMessage[issues.length ? 'warning' : 'success'](issues.length ? '预校验完成：' + issues.length + ' 项问题，修正后可重新预校验' : '预校验通过，可生成数据包')
}
function fixDatumItem(it) {
  const target = wiz.value.items.find((x) => x.bizCode === it.bizCode)
  if (target) target.datum = '理论最低潮面'
  wiz.value.itemIssues = wiz.value.itemIssues.filter((x) => x.bizCode !== it.bizCode || x.field !== 'datum')
  wiz.value.packet = null
  wiz.value.mapping = []
  ElMessage.success('已按航段现行基准补正该明细，请重新预校验')
}
function fixDatum() { wiz.value.items.forEach((it) => { if (!it.datum || it.datum === '—') it.datum = '理论最低潮面' }); runValidate() }
function removeNoneScope() {
  wiz.value.resourceCodes = wiz.value.resourceCodes.filter((code) => { const r = resourceOf(code); return !r || r.publicScope !== 'none' })
  invalidate()
  ElMessage.info('已移出公开范围为「不公开」的资源')
}
function generatePacket() {
  if (!canGenerate.value) return
  wiz.value.packet = { version: 'DP-' + (wiz.value.items.length + 2), at: Date.now(), total: wiz.value.items.length, protocol: 'DP-2.1' }
  ElMessage.success('数据包已生成（' + wiz.value.items.length + ' 条，协议 DP-2.1）')
}
function submitPacket() {
  if (!canSubmit.value) { ElMessage.warning('请先完成预校验并生成数据包'); return }
  const items = wiz.value.items.map((it) => Object.assign({}, it, { province: '待接收', ministry: '—', error: '' }))
  const d = new Date()
  const id = 'SB-' + d.getFullYear() + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0') + '-' + String(batches.value.length + 1).padStart(3, '0')
  const versions = Array.from(new Set(selectedOpts.value.map((o) => o.version)))
  const segs = Array.from(new Set(selectedOpts.value.map((o) => segmentName(o.segmentId))))
  const batch = {
    id: id, catalog: wiz.value.catalog, version: versions.join(' / '), scope: segs.join('、'),
    resourceCodes: wiz.value.resourceCodes.slice(), shouldCount: items.length, provinceReceived: 0,
    ministryStatus: 'none', granularity: wiz.value.catalog === 'restriction', packageVersion: wiz.value.packet.version,
    createdAt: Date.now(), updatedAt: Date.now(), status: 'sent',
    stages: [
      { key: 'sent', label: '本系统已发出', status: 'sent', at: Date.now(), no: 'SEND-' + id, basis: '报送请求已生成（协议 DP-2.1）' },
      { key: 'province', label: '省级底座接收', status: 'none', at: 0, no: '', basis: '等待省级接收' },
      { key: 'ministry', label: '部级平台回执', status: 'none', at: 0, no: '', basis: '等待省级上报' }
    ],
    items: items, granularityNote: wiz.value.catalog === 'restriction' ? '按协议请求逐条结果' : '部级/省级可能仅返回整批回执',
    retry: null, receiptLog: [], verifyLog: [], reconciliation: [], attempts: []
  }
  batches.value.unshift(batch)
  wizardVisible.value = false
  ElMessage.success('已提交至省级数字底座，等待回执（批次 ' + id + '，' + items.length + ' 条）')
  openDetail(batch)
}

// ---------- 详情 ----------
const detailVisible = ref(false)
const batch = ref(null)
function openDetail(b, action) {
  batch.value = b
  detailVisible.value = true
  if (action === 'submit') ElMessage.info('该批次数据包已生成，可在详情页底部提交')
}
function stageTone(st) {
  if (st.key === 'ministry') return st.status === 'batch' ? 'success' : st.status === 'partial' ? 'warning' : st.status === 'rejected' ? 'danger' : 'mute'
  if (st.status === 'received') return 'success'
  if (st.status === 'sent') return 'info'
  if (st.status === 'failed') return 'danger'
  return 'mute'
}
function stageStatusLabel(st) {
  if (st.key === 'ministry') return dictLabel('ministryStatus', st.status)
  return dictLabel('shareStage', st.status)
}
function itemResultTone(v) {
  if (v === '已接收') return 'success'
  if (v === '退回' || v === '校验不通过') return 'danger'
  if (v === '待回执' || v === '待接收') return 'warning'
  return 'info'
}
function needVerifyItem(row) { return row.ministry === '待回执' || row.ministry === '暂无回执' }
function needReplace(row) { return row.province === '退回' || row.province === '校验不通过' }
const verifiedOnce = computed(() => !!(batch.value && (batch.value.verifyLog || []).length))
const canRetry = computed(() => !!(batch.value && batch.value.status !== 'toSend' && batch.value.retry))
const retryMode = computed(() => batch.value && batch.value.granularity ? 'item' : 'batch')
const retryTargetCount = computed(() => {
  if (!batch.value) return 0
  return batch.value.items.filter((it) => it.province === '退回' || it.province === '校验不通过').length
})
const lastVerifyNo = computed(() => {
  if (!batch.value || !(batch.value.verifyLog || []).length) return '—'
  return batch.value.verifyLog[batch.value.verifyLog.length - 1].no
})

const verifyVisible = ref(false)
const verifyItem = ref(null)
const verifyForm = ref({ no: '', result: 'received', basis: '' })
function openVerify(b, item) {
  batch.value = b
  verifyItem.value = item || null
  verifyForm.value = { no: '', result: 'received', basis: '' }
  verifyVisible.value = true
}
function submitVerify() {
  const b = batch.value
  if (!b) return
  if (!verifyForm.value.no) { ElMessage.warning('请填写查询返回编号'); return }
  b.verifyLog = b.verifyLog || []
  b.verifyLog.push({ at: Date.now(), no: verifyForm.value.no, result: verifyForm.value.result, basis: verifyForm.value.basis, by: perms.value.label })
  if (verifyItem.value) {
    if (verifyForm.value.result === 'received') verifyItem.value.ministry = '已接收'
    else if (verifyForm.value.result === 'rejected') verifyItem.value.ministry = '退回'
    else verifyItem.value.ministry = '待回执'
  }
  b.updatedAt = Date.now()
  verifyVisible.value = false
  ElMessage.success('已记录核验结果，未改动历史回执')
}

const retryVisible = ref(false)
function openRetry() {
  if (!verifiedOnce.value) { ElMessage.warning('请先核验原批次回执，再执行重试'); return }
  retryVisible.value = true
}
function submitRetry() {
  const b = batch.value
  if (!b) return
  b.attempts = b.attempts || []
  b.attempts.push({
    at: Date.now(), seq: b.attempts.length + 1,
    text: (b.granularity ? '逐条受理：仅重试未成功 ' + retryTargetCount.value + ' 条' : '整批受理：按协议重试原批次 ' + b.shouldCount + ' 条') + '，沿用 ' + b.packageVersion
  })
  const sent = b.stages.find((s) => s.key === 'sent')
  if (sent) { sent.at = Date.now(); sent.basis = '重试请求已发出（沿用原批次与原数据包版本）' }
  b.status = 'sent'
  b.provinceReceived = 0
  b.updatedAt = Date.now()
  retryVisible.value = false
  ElMessage.success('已按协议重试原批次，不新建业务批次')
}

const reconcileVisible = ref(false)
const reconcileForm = ref({ level: '批次', phase: '', bizCode: '', no: '', at: Date.now(), note: '' })
function openReconcile() { reconcileForm.value = { level: '批次', phase: '', bizCode: '', no: '', at: Date.now(), note: '' }; reconcileVisible.value = true }
function submitReconcile() {
  const b = batch.value
  if (!b) return
  if (!reconcileForm.value.no) { ElMessage.warning('请填写凭证编号'); return }
  b.reconciliation = b.reconciliation || []
  b.reconciliation.push(Object.assign({ by: perms.value.label }, reconcileForm.value))
  b.receiptLog = b.receiptLog || []
  b.receiptLog.push({ at: Date.now(), source: '人工', kind: '对账凭证', digest: '凭证 ' + reconcileForm.value.no + ' 关联' + reconcileForm.value.level + (reconcileForm.value.bizCode ? '（' + reconcileForm.value.bizCode + '）' : ''), result: '已登记（人工）' })
  reconcileVisible.value = false
  ElMessage.success('已登记人工对账凭证，与电子回执分开展示')
}

const replaceVisible = ref(false)
const replaceItem = ref(null)
const replaceForm = ref({ versionId: '', note: '' })
function itemResourceCode(item) {
  const b = batch.value
  if (!b) return ''
  if (item.resourceCode) return item.resourceCode
  return b.resourceCodes.find((code) => item.bizCode.indexOf(code) === 0) || b.resourceCodes[0] || ''
}
const replaceVersions = computed(() => {
  if (!replaceItem.value) return []
  const code = itemResourceCode(replaceItem.value)
  return versionsOf(code).filter((v) => v.status === 'effective' && (!replaceItem.value.version || v.version !== replaceItem.value.version))
})
function openReplace(item) {
  replaceItem.value = item
  replaceForm.value = { versionId: '', note: '' }
  replaceVisible.value = true
}
function submitReplace() {
  const b = batch.value
  const it = replaceItem.value
  if (!b || !it) return
  const v = versionsOf(itemResourceCode(it)).find((x) => x.id === replaceForm.value.versionId)
  if (!v) { ElMessage.warning('请选择新的已确认版本'); return }
  if (replaceForm.value.note.trim().length < 6) { ElMessage.warning('请填写不少于 6 个字的修正说明'); return }
  const ind = v.indicators[0]
  const oldValue = it.value
  it.replacedBy = it.bizCode + '-R'
  const newItem = {
    bizCode: it.bizCode + '-R', resourceCode: it.resourceCode || itemResourceCode(it), segmentId: it.segmentId, type: v.type,
    value: ind.indicator + ' ' + ind.value + ' ' + ind.unit, datum: ind.datum, validTo: v.validTo, version: v.version,
    province: '待发送', ministry: '—', error: '', replacementOf: it.bizCode
  }
  b.items.push(newItem)
  b.shouldCount = b.items.length
  b.receiptLog = b.receiptLog || []
  b.receiptLog.push({ at: Date.now(), source: '本系统', kind: '替代明细', digest: '原明细 ' + it.bizCode + '（' + oldValue + '）→ 新明细 ' + newItem.bizCode + '（' + newItem.value + '，版本 ' + v.version + '）；原明细保留', result: '已生成' })
  b.updatedAt = Date.now()
  replaceVisible.value = false
  ElMessage.success('已生成替代明细，原明细保留可追溯')
}
function gotoManage() { router.push('/publish/manage') }
function gotoMaintain(code) { router.push({ path: '/publish/manage', query: { focus: code, tab: 'resource' } }) }

function submitExisting() {
  const b = batch.value
  if (!b) return
  const sent = b.stages.find((s) => s.key === 'sent')
  sent.status = 'sent'; sent.at = Date.now(); sent.no = 'SEND-' + b.id; sent.basis = '报送请求已生成（协议 ' + b.packageVersion + '）'
  b.status = 'sent'
  b.updatedAt = Date.now()
  ElMessage.success('已提交至省级数字底座，等待回执')
}

// 四类清单导出：批次号/业务明细号/数据包版本/返回标识/阶段结果/替代关系
function exportList(kind) {
  const b = batch.value
  if (!b) return
  const all = b.items.length ? b.items.map((it) => {
    let type = '应报'
    if (it.province === '退回' || it.province === '校验不通过') type = '退回'
    else if (it.ministry === '待回执' || it.ministry === '暂无回执' || it.ministry === '—') type = '待确认'
    else if (it.province === '已接收') type = '已接收'
    return { type: type, it: it }
  }) : [{ type: '应报', it: null }]
  const picked = kind === 'all' ? all : all.filter((r) => r.type === kind)
  const head = ['清单类型', '批次号', '业务明细号', '数据包版本', '有效时段', '省级结果', '部级结果', '失败原因', '替代关系', '返回标识', '操作人']
  const lines = picked.map((r) => {
    const it = r.it || {}
    const cells = [r.type, b.id, it.bizCode || '—', b.packageVersion, fmtDate(b.stages[0].at) || '—', it.province || '—', it.ministry || '—', it.error || '', it.replacementOf ? '替代 ' + it.replacementOf : (it.replacedBy ? '被 ' + it.replacedBy + ' 替代' : ''), b.stages[0].no || '', perms.value.label]
    return cells.map((x) => '"' + String(x).replace(/"/g, '""') + '"').join(',')
  })
  const text = [head.join(',')].concat(lines).join(String.fromCharCode(10))
  const blob = new Blob(['\ufeff' + text], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = b.id + '_' + (kind === 'all' ? '四类清单' : kind) + '.csv'
  a.click()
  URL.revokeObjectURL(url)
  ElMessage.success('已导出' + (kind === 'all' ? '四类清单' : '清单') + '（含批次、版本、回执阶段与替代关系）')
}
</script>

<style scoped>
.sdb-page { padding-bottom: 26px; }
.crumb { margin-bottom: 10px; }
.crumb :deep(.el-breadcrumb__inner) { color: #8a99ad; font-weight: 400; }
.crumb :deep(.el-breadcrumb__item:last-child .el-breadcrumb__inner) { color: #1845a0; font-weight: 600; }
.page-head { display: flex; align-items: flex-start; gap: 16px; margin-bottom: 10px; }
.head-main { flex: 1; min-width: 0; }
.page-head h3 { margin: 0 0 4px; font-size: 18px; color: #163a6b; }
.page-head .sub { margin: 0; color: #6b7f9c; font-size: 12px; line-height: 1.7; max-width: 1000px; }
.head-actions { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; justify-content: flex-end; }
.status-cards { display: flex; align-items: stretch; gap: 12px; margin-bottom: 12px; flex-wrap: wrap; }
.status-card { width: 190px; background: #fff; border: 1px solid #e6edf6; border-left: 3px solid #c9d6e8; border-radius: 6px; padding: 10px 14px; cursor: pointer; transition: all .15s; }
.status-card:hover { box-shadow: 0 2px 10px rgba(16,68,145,.1); }
.status-card.active { border-color: #1845a0; background: #f5f9ff; }
.status-card.toSend { border-left-color: #8a99ad; }
.status-card.toCheck { border-left-color: #e0a020; }
.status-card.needFix { border-left-color: #c0392b; }
.sc-top { display: flex; align-items: baseline; justify-content: space-between; }
.sc-label { font-size: 12px; color: #5b6f8c; }
.sc-value { font-size: 22px; font-weight: 700; color: #163a6b; }
.sc-unit { font-size: 11px; color: #8a99ad; margin-left: 2px; font-weight: 400; }
.sc-desc { margin-top: 3px; font-size: 11px; color: #8a99ad; }
.sc-tip { flex: 1; min-width: 220px; display: flex; align-items: flex-end; line-height: 1.6; }
.filter-panel :deep(.el-form-item) { margin-bottom: 0; }
.panel-head { display: flex; align-items: baseline; gap: 10px; margin-bottom: 8px; flex-wrap: wrap; }
.small { font-size: 12px; }
.mono { font-family: Consolas, Monaco, monospace; }
.ml6 { margin-left: 6px; }
.ok-text { color: #0d6b4c; }
.bad-text { color: #c0392b; }
.warn-text { color: #b06a00; }
.empty-hint { padding: 10px 0; }
.wiz-grid { display: flex; gap: 16px; align-items: flex-start; }
.wiz-left { width: 356px; flex: none; }
.wiz-right { flex: 1; min-width: 0; }
.wt { font-size: 12px; color: #1845a0; font-weight: 600; margin-bottom: 6px; }
.catalog-desc { margin-bottom: 8px; line-height: 1.6; }
.range-head { display: flex; align-items: center; justify-content: space-between; margin: 4px 0 6px; }
.res-list { max-height: 268px; overflow-y: auto; border: 1px solid #e6edf6; border-radius: 6px; padding: 4px 8px; }
.res-item { display: flex; gap: 8px; padding: 7px 4px; border-bottom: 1px dashed #eef3fa; cursor: pointer; }
.res-item:last-child { border-bottom: 0; }
.res-item.checked { background: #f5f9ff; }
.ri-main { flex: 1; min-width: 0; }
.ri-name { font-size: 12px; font-weight: 600; color: #1f3350; }
.ri-tags { display: flex; gap: 4px; margin-top: 3px; flex-wrap: wrap; }
.scope-check { margin-top: 10px; border: 1px solid #e6edf6; border-radius: 6px; padding: 8px 10px; background: #fbfdff; }
.sc-title { font-size: 12px; color: #1845a0; font-weight: 600; margin-bottom: 4px; }
.scope-row { display: flex; justify-content: space-between; padding: 2px 0; }
.map-hint { margin-bottom: 4px; }
.nowrap { white-space: nowrap; }
.map-row-error { cursor: pointer; background: #fff5f5; }
.map-row-warn { cursor: pointer; background: #fffbf0; }
.map-focus { display: flex; align-items: center; gap: 6px; margin-top: 6px; padding: 6px 10px; background: #f5f9ff; border: 1px solid #dbe7f7; border-radius: 4px; flex-wrap: wrap; }
.issue-list { margin-top: 8px; border: 1px solid #f5c7c7; background: #fff8f8; border-radius: 5px; padding: 6px 10px; }
.il-title { font-size: 12px; color: #c0392b; font-weight: 600; }
.issue-line { display: flex; align-items: center; gap: 8px; padding: 2px 0; }
.pack-summary { margin-top: 10px; background: #f7fbff; border: 1px solid #e6effb; border-radius: 6px; padding: 8px 12px; }
.ps-title { font-size: 12px; color: #1845a0; font-weight: 600; }
.ps-row { display: flex; gap: 18px; font-size: 12px; color: #41587a; margin-top: 4px; flex-wrap: wrap; }
.ps-row b { color: #163a6b; }
.ps-note { margin-top: 5px; }
.wiz-actions { display: flex; justify-content: flex-end; gap: 8px; margin-top: 10px; }
.wiz-order { text-align: right; margin-top: 2px; }
.detail-head { border-bottom: 1px dashed #e3eaf4; padding-bottom: 10px; }
.dh-top { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.dh-id { font-size: 16px; font-weight: 700; color: #163a6b; }
.dh-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 5px 16px; margin-top: 8px; font-size: 12px; }
.dh-grid .k { color: #8a99ad; margin-right: 6px; }
.dh-grid .v { color: #2c4a73; }
.stage-line { display: flex; gap: 8px; margin: 14px 0 4px; }
.stage-node { flex: 1; position: relative; border: 1px solid #e6edf6; border-radius: 6px; padding: 8px 12px; background: #fbfdff; }
.sn-top { display: flex; align-items: center; gap: 6px; }
.sn-dot { width: 8px; height: 8px; border-radius: 50%; background: #c9d6e8; }
.sn-dot.info { background: #3b82f6; }
.sn-dot.success { background: #12b76a; }
.sn-dot.warning { background: #e0a020; }
.sn-dot.danger { background: #c0392b; }
.sn-label { font-size: 12px; font-weight: 600; color: #1f3350; }
.sn-meta { margin-top: 5px; font-size: 11px; line-height: 1.7; color: #41587a; }
.sn-meta .k { color: #8a99ad; margin-right: 5px; }
.sn-basis { color: #6b7f9c; }
.sn-arrow { position: absolute; right: -12px; top: 50%; color: #b9c8dd; z-index: 2; }
.sec-title { margin: 14px 0 6px; font-size: 12px; color: #1845a0; font-weight: 600; }
.log-box { border: 1px solid #e6edf6; border-radius: 6px; padding: 8px 12px; background: #fbfdff; }
.log-sub { font-size: 11px; color: #8a99ad; margin-bottom: 6px; }
.mini-timeline :deep(.el-timeline-item) { padding-bottom: 6px; }
.detail-actions { display: flex; justify-content: space-between; align-items: center; margin-top: 14px; padding-top: 10px; border-top: 1px dashed #e3eaf4; flex-wrap: wrap; gap: 8px; }
.da-right { display: flex; gap: 8px; }
.retry-box { font-size: 13px; }
.rb-row { display: flex; padding: 5px 0; border-bottom: 1px dashed #eef3fa; }
.rb-row .k { width: 110px; color: #8a99ad; }
.rb-row .v { color: #2c4a73; }
.rep-box { font-size: 13px; margin-bottom: 8px; }
.rep-row { display: flex; gap: 8px; padding: 4px 0; }
.rep-row .k { width: 84px; color: #8a99ad; }
.rep-link { text-align: right; margin-top: -4px; }
</style>
