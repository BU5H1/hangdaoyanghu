<template>
  <div class="page-wrap swp-page">
    <el-breadcrumb separator="›" class="crumb">
      <el-breadcrumb-item>航道养护尺度动态发布</el-breadcrumb-item>
      <el-breadcrumb-item>养护尺度动态发布</el-breadcrumb-item>
      <el-breadcrumb-item>养护尺度数据发布管理</el-breadcrumb-item>
    </el-breadcrumb>

    <div class="page-head">
      <div class="head-main">
        <h3>养护尺度数据发布管理</h3>
        <p class="sub">
          统一维护尺度资源目录、更新策略、版本审核与尺度异常。目录中只有「现行」版本可被发布批次引用；
          自动同步成果只进待确认队列，不直接改写目录；源成果更新后须先核对差异再确认版本。
        </p>
      </div>
      <div class="head-actions">
        <el-select v-model="role" size="small" style="width: 176px" @change="onRole">
          <el-option v-for="r in MANAGE_ROLES" :key="r.value" :label="r.label" :value="r.value" />
        </el-select>
        <el-tag size="small" type="warning" effect="plain">{{ SAMPLE_TAG }}</el-tag>
        <el-button size="small" :disabled="!perms.canEdit" @click="openResource">
          <el-icon><Plus /></el-icon>新增资源
        </el-button>
        <el-button size="small" type="primary" :disabled="!perms.canSubmit" @click="openScale()">
          <el-icon><EditPen /></el-icon>录入尺度
        </el-button>
      </div>
    </div>

    <el-tabs v-model="tab" class="swp-tabs" type="card">
      <el-tab-pane name="catalog">
        <template #label>资源目录 <span class="tab-count">{{ resources.length }}</span></template>
        <div class="catalog-body">
          <div class="panel tree-panel">
            <div class="toolbar-title">尺度资源目录</div>
            <div class="tree-hint muted small">尺度类型 → 航段，节点后为资源数；点击筛选右侧目录</div>
            <el-tree
              :data="tree"
              node-key="key"
              :props="{ label: 'label', children: 'children' }"
              :expand-on-click-node="false"
              :default-expanded-keys="['T-actual', 'T-plan']"
              highlight-current
              @node-click="pickNode"
            >
              <template #default="{ data }">
                <span class="tree-node">
                  <span class="tree-label">{{ data.label }}</span>
                  <el-tag size="small" effect="plain" class="tree-count">{{ data.count }}</el-tag>
                </span>
              </template>
            </el-tree>
            <div class="tree-foot muted small">
              目录外或候选版本不进入发布选择；障碍物类资源未配置空间范围时不能选择船舶导航渠道。
            </div>
          </div>

          <div class="catalog-main">
            <div class="panel filter-panel">
              <el-form inline size="small" @submit.prevent>
                <el-form-item label="机构">
                  <el-select v-model="filter.org" clearable placeholder="全部机构" style="width: 176px">
                    <el-option v-for="u in UNITS" :key="u.id" :label="u.name" :value="u.id" />
                  </el-select>
                </el-form-item>
                <el-form-item label="有效日期">
                  <el-date-picker
                    v-model="filter.range" type="daterange" value-format="x" size="small"
                    start-placeholder="开始" end-placeholder="结束" unlink-panels style="width: 226px"
                  />
                </el-form-item>
                <el-form-item label="状态">
                  <el-select v-model="filter.status" clearable placeholder="全部状态" style="width: 112px">
                    <el-option v-for="d in DICTS.reviewStatus" :key="d.value" :label="d.label" :value="d.value" />
                  </el-select>
                </el-form-item>
                <el-form-item label="关键词 / 编码">
                  <el-autocomplete
                    v-model="filter.kw" size="small" :fetch-suggestions="kwSuggestions"
                    clearable placeholder="名称 / 机构 / 编码" style="width: 216px" @select="onSuggest"
                  />
                </el-form-item>
                <el-form-item label="地图选区">
                  <el-select v-model="filter.area" size="small" style="width: 136px" @change="onArea">
                    <el-option label="全部区域" value="" />
                    <el-option v-for="a in AREAS" :key="a.id" :label="a.name" :value="a.id" />
                    <el-option label="框选范围" value="custom" />
                  </el-select>
                </el-form-item>
                <el-form-item>
                  <el-button size="small" type="primary" @click="applyFilter">查询</el-button>
                  <el-button size="small" @click="resetFilter">重置</el-button>
                </el-form-item>
              </el-form>
              <div class="filter-meta">
                <span>共 {{ filtered.length }} 条资源</span>
                <span class="muted small">地图所见范围与表格筛选口径一致；未配置空间范围的资源在列表中单独标注</span>
              </div>
            </div>

            <div class="split">
              <div class="panel table-panel">
                <div class="panel-head">
                  <div class="toolbar-title">资源列表</div>
                  <span class="muted small">点击行在地图高亮空间范围，右侧显示版本与最近更新时间</span>
                </div>
                <el-table
                  :data="paged" size="small" highlight-current-row row-key="code" :current-row-key="pickedCode"
                  @row-click="pickResource" @current-change="onCurrent" style="width: 100%"
                >
                  <el-table-column prop="code" label="资源编码" width="110" />
                  <el-table-column label="航段 / 名称" min-width="160">
                    <template #default="{ row }">
                      <div class="cell-name">{{ row.name }}</div>
                      <div class="muted small">{{ segmentName(row.segmentId) }}</div>
                    </template>
                  </el-table-column>
                  <el-table-column label="类型" width="78">
                    <template #default="{ row }">
                      <el-tag size="small" effect="plain" :type="typeTone(row.type)">{{ typeLabel(row.type) }}</el-tag>
                    </template>
                  </el-table-column>
                  <el-table-column label="有效期" width="104">
                    <template #default="{ row }">
                      <div class="small">{{ fmtDate(row.validFrom) }}</div>
                      <div class="small muted">至 {{ fmtDate(row.validTo) }}</div>
                    </template>
                  </el-table-column>
                  <el-table-column label="来源" width="78">
                    <template #default="{ row }">{{ dictLabel('sourceType', row.source) }}</template>
                  </el-table-column>
                  <el-table-column prop="version" label="版本" width="72" />
                  <el-table-column label="审核状态" width="78">
                    <template #default="{ row }">
                      <el-tag size="small" effect="plain" :type="tagType(dictTone('reviewStatus', row.reviewStatus))">
                        {{ statusLabel(row.reviewStatus) }}
                      </el-tag>
                    </template>
                  </el-table-column>
                  <el-table-column label="空间范围" width="74">
                    <template #default="{ row }">
                      <span v-if="row.spacePath" class="ok-text">已配置</span>
                      <span v-else class="bad-text">未配置</span>
                    </template>
                  </el-table-column>
                  <el-table-column label="操作" width="104" fixed="right">
                    <template #default="{ row }">
                      <el-button link type="primary" size="small" @click.stop="openScale(row)">录入</el-button>
                      <el-button link size="small" @click.stop="reviewFromRow(row)">版本</el-button>
                    </template>
                  </el-table-column>
                </el-table>
                <div class="pager">
                  <el-pagination
                    v-model:current-page="page" :page-size="pageSize" :total="filtered.length"
                    layout="total, prev, pager, next" small
                  />
                </div>
              </div>

              <div class="panel map-panel">
                <div class="panel-head">
                  <div class="toolbar-title">空间范围</div>
                  <span class="muted small" v-if="picked">{{ segmentName(picked.segmentId) }}</span>
                </div>
                <template v-if="picked">
                  <SurveyMap
                    v-if="picked.spacePath" :areas="mapAreas" :focus="mapFocus" height="316px"
                    :legend="mapLegend" @pick="onMapPick"
                  />
                  <div v-else class="map-empty">
                    <el-icon class="empty-icon"><LocationInformation /></el-icon>
                    <div class="empty-title">未配置空间范围</div>
                    <p class="muted small">
                      {{ picked.name }} 尚未登记空间范围。船舶导航渠道要求坐标；未配置时该渠道不可选，
                      资源仍可人工发布到其他渠道。
                    </p>
                    <el-button size="small" :disabled="!perms.canEdit" @click="editSpace">维护空间范围</el-button>
                  </div>
                  <div class="picked-meta">
                    <div><span class="k">资源编码</span><span class="v">{{ picked.code }}</span></div>
                    <div><span class="k">版本</span><span class="v">{{ picked.version }}（{{ statusLabel(picked.reviewStatus) }}）</span></div>
                    <div><span class="k">公开范围</span><span class="v">{{ dictLabel('publicScope', picked.publicScope) }}</span></div>
                    <div><span class="k">更新方式</span><span class="v">{{ dictLabel('updateMode', picked.updateMode) }}</span></div>
                    <div><span class="k">最近更新</span><span class="v">{{ fmtDateTime(picked.updatedAt) }}</span></div>
                  </div>
                </template>
                <el-empty v-else description="请选择左侧资源查看空间范围" :image-size="70" />
              </div>
            </div>
          </div>
        </div>
      </el-tab-pane>

      <el-tab-pane name="policy">
        <template #label>更新策略 <span class="tab-count">{{ policies.length }}</span></template>
        <div class="panel">
          <div class="panel-head">
            <div class="toolbar-title">按资源类别的更新策略</div>
            <span class="muted small">自动同步只生成待确认记录；停用只停止后续同步，已发布与现行内容不受影响</span>
          </div>
          <el-table :data="policies" size="small" style="width: 100%">
            <el-table-column prop="categoryName" label="资源类别" width="96" />
            <el-table-column label="更新方式" width="96">
              <template #default="{ row }">
                <el-tag size="small" effect="plain" :type="row.mode === 'auto' ? 'primary' : 'info'">
                  {{ dictLabel('updateMode', row.mode) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="frequency" label="更新频率" min-width="168" />
            <el-table-column label="适用来源" min-width="150">
              <template #default="{ row }">
                <span class="small">{{ row.sources.map((s) => dictLabel('sourceType', s)).join(' / ') }}</span>
              </template>
            </el-table-column>
            <el-table-column label="启用状态" width="94">
              <template #default="{ row }">
                <el-switch v-model="row.enabled" size="small" :disabled="!perms.canEdit" @change="onTogglePolicy(row)" />
              </template>
            </el-table-column>
            <el-table-column label="最近成功时间" width="140">
              <template #default="{ row }"><span class="small">{{ fmtDateTime(row.lastSuccessAt) }}</span></template>
            </el-table-column>
            <el-table-column label="失败原因 / 影响" min-width="196">
              <template #default="{ row }">
                <span v-if="row.failReason" class="bad-text small">{{ row.failReason }}（影响 {{ row.affected }} 条记录）</span>
                <span v-else class="muted small">无</span>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="80">
              <template #default="{ row }">
                <el-button link type="primary" size="small" :disabled="!perms.canEdit" @click="editPolicy(row)">编辑</el-button>
              </template>
            </el-table-column>
          </el-table>
        </div>

        <div class="panel">
          <div class="panel-head">
            <div class="toolbar-title">自动成果待确认队列</div>
            <span class="muted small">来源成果到达后只进队列；确认后才生成候选版本并进入版本审核</span>
          </div>
          <el-table :data="queue" size="small" empty-text="暂无待确认成果" style="width: 100%">
            <el-table-column prop="resourceCode" label="资源编码" width="132" />
            <el-table-column label="航段" min-width="150">
              <template #default="{ row }">{{ segmentName(row.segmentId) }}</template>
            </el-table-column>
            <el-table-column label="来源" width="100">
              <template #default="{ row }">{{ dictLabel('sourceType', row.source) }}</template>
            </el-table-column>
            <el-table-column prop="value" label="成果摘要" min-width="170" />
            <el-table-column label="到达时间" width="140">
              <template #default="{ row }"><span class="small">{{ fmtDateTime(row.at) }}</span></template>
            </el-table-column>
            <el-table-column prop="note" label="比对说明" min-width="230" show-overflow-tooltip />
            <el-table-column label="操作" width="150" fixed="right">
              <template #default="{ row }">
                <el-button link type="primary" size="small" :disabled="!perms.canEdit" @click="confirmQueue(row)">确认入目录</el-button>
                <el-button link size="small" :disabled="!perms.canEdit" @click="ignoreQueue(row)">忽略</el-button>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </el-tab-pane>

      <el-tab-pane name="review">
        <template #label>版本审核 <span class="tab-count">{{ candidates.length }}</span></template>
        <div class="review-body">
          <div class="panel candidate-panel">
            <div class="panel-head">
              <div class="toolbar-title">待审核候选版本</div>
              <span class="muted small">{{ candidates.length }} 个</span>
            </div>
            <div v-if="!candidates.length" class="muted small empty-hint">暂无待审核版本</div>
            <div
              v-for="v in candidates" :key="v.id" class="cand-item"
              :class="{ picked: reviewSelected === v.id }" @click="pickCandidate(v.id)"
            >
              <div class="ci-top">
                <span class="ci-ver">{{ v.version }}</span>
                <el-tag size="small" effect="plain" :type="tagType(dictTone('reviewStatus', v.status))">{{ statusLabel(v.status) }}</el-tag>
              </div>
              <div class="ci-name">{{ resourceLabel(v.resourceCode) }}</div>
              <div class="ci-meta muted small">{{ typeLabel(v.type) }} · {{ fmtDateTime(v.submittedAt) }} 提交</div>
              <div v-if="v.sourceUpdated" class="ci-warn">源成果包已更新，须复核</div>
            </div>
          </div>

          <div class="panel compare-panel" v-if="candidate">
            <div class="panel-head">
              <div>
                <span class="toolbar-title">{{ resourceLabel(candidate.resourceCode) }} · {{ candidate.version }}</span>
                <span class="muted small cmp-sub">候选版本与现行版本逐指标比对</span>
              </div>
              <div class="head-tags">
                <el-tag size="small" effect="plain">{{ typeLabel(candidate.type) }}</el-tag>
                <el-tag size="small" effect="plain" type="info">{{ resourceOf(candidate.resourceCode).version }} 现行</el-tag>
              </div>
            </div>

            <el-alert
              v-if="candidate.sourceUpdated" type="warning" :closable="false" show-icon class="src-alert"
              title="候选源版本已更新"
              description="提交后源成果包又有更新，确认版本前须先核对差异，否则会把过期成果确认为现行版本。"
            >
              <template #default>
                <div class="alert-line">候选源：{{ candidate.basis[0] ? candidate.basis[0].name : '—' }}</div>
                <el-button link type="primary" size="small" @click="checkSource">核对源差异</el-button>
              </template>
            </el-alert>

            <el-table :data="compare" size="small" :row-class-name="compareRowClass" style="width: 100%">
              <el-table-column prop="name" label="指标" width="120" />
              <el-table-column label="现行版本" min-width="150">
                <template #default="{ row }">
                  <span v-if="row.before">{{ row.before.value }} {{ row.before.unit }}</span>
                  <span v-else class="muted">无</span>
                  <div v-if="row.before" class="muted small">{{ row.before.datum }} · {{ row.before.source }}</div>
                </template>
              </el-table-column>
              <el-table-column label="候选版本" min-width="150">
                <template #default="{ row }">
                  <span v-if="row.after" :class="{ 'diff-new': row.kind === 'changed' || row.kind === 'added' }">
                    {{ row.after.value }} {{ row.after.unit }}
                  </span>
                  <span v-else class="muted">删除</span>
                  <div v-if="row.after" class="muted small">{{ row.after.datum }} · {{ row.after.source }}</div>
                </template>
              </el-table-column>
              <el-table-column label="变化" width="92">
                <template #default="{ row }">
                  <el-tag v-if="row.kind === 'changed'" size="small" type="warning" effect="plain">有变化</el-tag>
                  <el-tag v-else-if="row.kind === 'added'" size="small" type="success" effect="plain">新增</el-tag>
                  <el-tag v-else-if="row.kind === 'removed'" size="small" type="danger" effect="plain">删除</el-tag>
                  <el-tag v-else size="small" type="info" effect="plain">未变</el-tag>
                </template>
              </el-table-column>
              <el-table-column label="差异说明" min-width="150">
                <template #default="{ row }">
                  <span v-if="row.kind === 'changed'" class="small">
                    {{ deltaText(row) }}
                  </span>
                  <span v-else class="muted small">—</span>
                </template>
              </el-table-column>
            </el-table>

            <div class="meta-compare">
              <div class="mc-title">版本信息比对</div>
              <div class="mc-grid">
                <div><span class="k">有效期</span><span class="v">{{ fmtDate(candidate.validFrom) }} 至 {{ fmtDate(candidate.validTo) }}</span></div>
                <div><span class="k">责任机构</span><span class="v">{{ orgName(candidate.orgId) }}</span></div>
                <div><span class="k">变更说明</span><span class="v">{{ candidate.changeNote }}</span></div>
                <div><span class="k">提交人</span><span class="v">{{ candidate.operator }} · {{ fmtDateTime(candidate.submittedAt) }}</span></div>
                <div v-if="candidate.status === 'returned'" class="mc-return">
                  <span class="k">退回意见</span><span class="v">{{ candidate.returnNote }}</span>
                </div>
              </div>
            </div>

            <div class="review-log" v-if="candidate.reviewLog && candidate.reviewLog.length">
              <div class="mc-title">审核留痕</div>
              <el-timeline class="mini-timeline">
                <el-timeline-item v-for="(l, i) in candidate.reviewLog" :key="i" :timestamp="fmtDateTime(l.at) + ' · ' + l.by">
                  <span class="small">{{ l.action }}：{{ l.note }}</span>
                </el-timeline-item>
              </el-timeline>
            </div>

            <div class="review-actions">
              <span class="muted small">确认后将生成新版本号 {{ newVersionNo }}，原现行版本转为「已替代」</span>
              <div class="grow"></div>
              <el-button size="small" :disabled="!perms.canReview" @click="openReturn">退回补正</el-button>
              <el-button size="small" type="primary" :disabled="!perms.canReview" @click="openConfirm">确认版本</el-button>
            </div>
          </div>
          <div v-else class="panel compare-panel empty-compare">
            <el-empty description="从左侧选择候选版本进行比对" :image-size="80" />
          </div>
        </div>
      </el-tab-pane>

      <el-tab-pane name="anomaly">
        <template #label>尺度异常 <span class="tab-count">{{ anomalies.length }}</span></template>
        <div class="anomaly-cards">
          <div
            v-for="c in anomalyCards" :key="c.key" class="anom-card" :class="[c.tone, { on: anomFilter.status === c.key }]"
            @click="setAnomStatus(c.key)"
          >
            <div class="ac-label">{{ c.label }}</div>
            <div class="ac-value">{{ c.count }}</div>
            <div class="ac-desc">{{ c.desc }}</div>
          </div>
        </div>

        <div class="panel">
          <div class="panel-head">
            <div class="toolbar-title">尺度异常列表</div>
            <span class="muted small">缺测或基准不一致的记录标「待核实」，不得直接判定超限</span>
          </div>
          <el-form inline size="small" class="anom-filter" @submit.prevent>
            <el-form-item label="航段">
              <el-select v-model="anomFilter.segmentId" clearable placeholder="全部航段" style="width: 168px">
                <el-option v-for="s in SEGMENTS" :key="s.id" :label="s.name" :value="s.id" />
              </el-select>
            </el-form-item>
            <el-form-item label="等级">
              <el-select v-model="anomFilter.level" clearable placeholder="全部等级" style="width: 110px">
                <el-option v-for="d in DICTS.anomalyLevel" :key="d.value" :label="d.label" :value="d.value" />
              </el-select>
            </el-form-item>
            <el-form-item label="核查状态">
              <el-select v-model="anomFilter.status" clearable placeholder="全部" style="width: 118px">
                <el-option v-for="d in DICTS.checkStatus" :key="d.value" :label="d.label" :value="d.value" />
              </el-select>
            </el-form-item>
            <el-form-item>
              <el-button size="small" @click="resetAnom">重置</el-button>
            </el-form-item>
          </el-form>
          <el-table :data="filteredAnomalies" size="small" style="width: 100%">
            <el-table-column prop="id" label="异常编号" width="142" />
            <el-table-column label="航段 / 指标" min-width="168">
              <template #default="{ row }">
                <div>{{ segmentName(row.segmentId) }}</div>
                <div class="muted small">{{ typeLabel(row.type) }} · {{ row.indicator }}</div>
              </template>
            </el-table-column>
            <el-table-column label="观测值 / 判定" width="128">
              <template #default="{ row }">
                <div :class="{ 'bad-text': !row.missing && !row.datumMismatch }">
                  {{ row.missing ? '缺测' : row.observed + ' ' + row.unit }}
                </div>
                <div class="muted small">{{ row.direction }} {{ row.lower }} {{ row.unit }}</div>
              </template>
            </el-table-column>
            <el-table-column label="基准" width="132">
              <template #default="{ row }">
                <span class="small">{{ row.datum }}</span>
                <div v-if="row.datumMismatch" class="bad-text small">基准与航段不一致</div>
              </template>
            </el-table-column>
            <el-table-column label="触发时刻" width="140">
              <template #default="{ row }"><span class="small">{{ fmtDateTime(row.at) }}</span></template>
            </el-table-column>
            <el-table-column label="通知" width="120">
              <template #default="{ row }">
                <span class="small">{{ notifySummary(row).ok }} 成功</span>
                <div v-if="notifySummary(row).bad" class="bad-text small">{{ notifySummary(row).bad }} 失败</div>
                <div v-else class="muted small">无失败</div>
              </template>
            </el-table-column>
            <el-table-column label="核查状态" width="94">
              <template #default="{ row }">
                <el-tag size="small" effect="plain" :type="tagType(dictTone('checkStatus', row.checkStatus))">
                  {{ dictLabel('checkStatus', row.checkStatus) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="132" fixed="right">
              <template #default="{ row }">
                <el-button link type="primary" size="small" @click="openAnomaly(row)">详情</el-button>
                <el-button link size="small" :disabled="!perms.canEdit" @click="openCheck(row)">登记结论</el-button>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </el-tab-pane>
    </el-tabs>

    <!-- 新增资源 -->
    <el-dialog v-model="resourceVisible" title="新增资源" width="620px">
      <el-form :model="resForm" label-width="96px" size="small">
        <el-row :gutter="12">
          <el-col :span="12"><el-form-item label="资源编码" required><el-input v-model="resForm.code" placeholder="如 HD-XH-003-WD" /></el-form-item></el-col>
          <el-col :span="12"><el-form-item label="资源名称" required><el-input v-model="resForm.name" /></el-form-item></el-col>
          <el-col :span="12"><el-form-item label="航段" required>
            <el-select v-model="resForm.segmentId" style="width: 100%">
              <el-option v-for="s in SEGMENTS" :key="s.id" :label="s.name" :value="s.id" />
            </el-select>
          </el-form-item></el-col>
          <el-col :span="12"><el-form-item label="尺度类型" required>
            <el-select v-model="resForm.type" style="width: 100%">
              <el-option v-for="t in SCALE_TYPES" :key="t.value" :label="t.label" :value="t.value" />
            </el-select>
          </el-form-item></el-col>
          <el-col :span="12"><el-form-item label="有效期起" required><el-date-picker v-model="resForm.validFrom" type="date" value-format="x" style="width: 100%" /></el-form-item></el-col>
          <el-col :span="12"><el-form-item label="有效期止" required><el-date-picker v-model="resForm.validTo" type="date" value-format="x" style="width: 100%" /></el-form-item></el-col>
          <el-col :span="12"><el-form-item label="责任机构" required>
            <el-select v-model="resForm.orgId" style="width: 100%">
              <el-option v-for="u in UNITS" :key="u.id" :label="u.name" :value="u.id" />
            </el-select>
          </el-form-item></el-col>
          <el-col :span="12"><el-form-item label="更新方式">
            <el-select v-model="resForm.updateMode" style="width: 100%">
              <el-option v-for="d in DICTS.updateMode" :key="d.value" :label="d.label" :value="d.value" />
            </el-select>
          </el-form-item></el-col>
          <el-col :span="12"><el-form-item label="公开范围">
            <el-select v-model="resForm.publicScope" style="width: 100%">
              <el-option v-for="d in DICTS.publicScope" :key="d.value" :label="d.label" :value="d.value" />
            </el-select>
          </el-form-item></el-col>
          <el-col :span="12"><el-form-item label="空间范围">
            <el-radio-group v-model="resForm.spaceMode" size="small">
              <el-radio value="segment">沿用航段几何</el-radio>
              <el-radio value="none">暂不配置</el-radio>
            </el-radio-group>
          </el-form-item></el-col>
        </el-row>
      </el-form>
      <template #footer>
        <el-button size="small" @click="resourceVisible = false">取消</el-button>
        <el-button size="small" type="primary" @click="saveResource">保存</el-button>
      </template>
    </el-dialog>

    <!-- 录入尺度 -->
    <el-drawer v-model="scaleVisible" title="录入尺度" size="760px" :close-on-click-modal="false">
      <div class="drawer-head">
        <div class="dh-title">{{ draft.resourceCode || '新资源尺度' }} · {{ typeLabel(draft.type) }}</div>
        <div class="muted small">必填：航段、类型、有效时间、责任机构；类型化字段缺失时不允许送审</div>
      </div>
      <el-tabs v-model="scaleTab" class="scale-tabs">
        <el-tab-pane label="基本信息" name="basic">
          <el-form :model="draft" label-width="100px" size="small" class="scale-form">
            <el-row :gutter="14">
              <el-col :span="12">
                <el-form-item label="资源编码" :error="err('resourceCode')">
                  <el-input v-model="draft.resourceCode" placeholder="选择上方资源或手工填写" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="航段" :error="err('segmentId')">
                  <el-select v-model="draft.segmentId" style="width: 100%">
                    <el-option v-for="s in SEGMENTS" :key="s.id" :label="s.name" :value="s.id" />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="尺度类型" :error="err('type')">
                  <el-select v-model="draft.type" style="width: 100%">
                    <el-option v-for="t in SCALE_TYPES" :key="t.value" :label="t.label" :value="t.value" />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="责任机构" :error="err('orgId')">
                  <el-select v-model="draft.orgId" style="width: 100%">
                    <el-option v-for="u in UNITS" :key="u.id" :label="u.name" :value="u.id" />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="有效期起" :error="err('validFrom')">
                  <el-date-picker v-model="draft.validFrom" type="date" value-format="x" style="width: 100%" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="有效期止" :error="err('validTo')">
                  <el-date-picker v-model="draft.validTo" type="date" value-format="x" style="width: 100%" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="公开范围">
                  <el-select v-model="draft.publicScope" style="width: 100%">
                    <el-option v-for="d in DICTS.publicScope" :key="d.value" :label="d.label" :value="d.value" />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="12"><el-form-item label="公开字段">
                <el-select v-model="draft.publicFields" multiple collapse-tags style="width: 100%">
                  <el-option v-for="f in PUBLIC_FIELDS" :key="f" :label="f" :value="f" />
                </el-select>
              </el-form-item></el-col>

              <el-col :span="24" v-if="draft.type === 'actual'">
                <div class="type-block">
                  <div class="tb-title">实测专项字段</div>
                  <el-row :gutter="14">
                    <el-col :span="12"><el-form-item label="测次" :error="err('surveyRound')">
                      <el-input v-model="draft.extra.surveyRound" placeholder="如 2026 年第 5 测次" />
                    </el-form-item></el-col>
                    <el-col :span="12"><el-form-item label="测量时间" :error="err('measuredAt')">
                      <el-date-picker v-model="draft.extra.measuredAt" type="datetime" value-format="x" style="width: 100%" />
                    </el-form-item></el-col>
                  </el-row>
                </div>
              </el-col>
              <el-col :span="24" v-if="draft.type === 'plan'">
                <div class="type-block">
                  <div class="tb-title">计划专项字段</div>
                  <el-row :gutter="14">
                    <el-col :span="12"><el-form-item label="关联计划" :error="err('planCode')">
                      <el-input v-model="draft.extra.planCode" placeholder="计划编号" />
                    </el-form-item></el-col>
                    <el-col :span="12"><el-form-item label="计划版本" :error="err('planVersion')">
                      <el-input v-model="draft.extra.planVersion" placeholder="如 V3" />
                    </el-form-item></el-col>
                  </el-row>
                </div>
              </el-col>
              <el-col :span="24" v-if="draft.type === 'forecast'">
                <div class="type-block">
                  <div class="tb-title">预报专项字段</div>
                  <el-row :gutter="14">
                    <el-col :span="12"><el-form-item label="起报时间" :error="err('issuedAt')">
                      <el-date-picker v-model="draft.extra.issuedAt" type="datetime" value-format="x" style="width: 100%" />
                    </el-form-item></el-col>
                    <el-col :span="12"><el-form-item label="预报时段" :error="err('forecastFrom')">
                      <el-date-picker v-model="draft.extra.forecastFrom" type="date" value-format="x" placeholder="开始" style="width: 48%" />
                      <el-date-picker v-model="draft.extra.forecastTo" type="date" value-format="x" placeholder="结束" style="width: 48%; margin-left: 4%" />
                    </el-form-item></el-col>
                  </el-row>
                </div>
              </el-col>
              <el-col :span="24" v-if="draft.type === 'restriction'">
                <div class="type-block">
                  <div class="tb-title">通航限制专项字段</div>
                  <el-row :gutter="14">
                    <el-col :span="8"><el-form-item label="限制吃水" :error="err('maxDraft')">
                      <el-input-number v-model="draft.limit.maxDraft" :step="0.1" :precision="1" style="width: 100%" />
                    </el-form-item></el-col>
                    <el-col :span="8"><el-form-item label="限制航宽">
                      <el-input-number v-model="draft.limit.maxWidth" :step="10" style="width: 100%" />
                    </el-form-item></el-col>
                    <el-col :span="8"><el-form-item label="单行时段">
                      <el-input v-model="draft.limit.oneWay" placeholder="22:00-05:00" />
                    </el-form-item></el-col>
                  </el-row>
                </div>
              </el-col>
              <el-col :span="24" v-if="draft.type === 'obstacle'">
                <div class="type-block">
                  <div class="tb-title">障碍物专项字段</div>
                  <el-row :gutter="14">
                    <el-col :span="8"><el-form-item label="名称" :error="err('obstacleName')">
                      <el-input v-model="draft.extra.obstacleName" />
                    </el-form-item></el-col>
                    <el-col :span="8"><el-form-item label="位置" :error="err('position')">
                      <el-input v-model="draft.extra.position" placeholder="如 K3+050 航道左侧" />
                    </el-form-item></el-col>
                    <el-col :span="8"><el-form-item label="尺寸">
                      <el-input v-model="draft.extra.size" placeholder="12 m × 4 m" />
                    </el-form-item></el-col>
                  </el-row>
                </div>
              </el-col>
              <el-col :span="24"><el-form-item label="变更说明">
                <el-input v-model="draft.changeNote" type="textarea" :rows="2" />
              </el-form-item></el-col>
            </el-row>
          </el-form>
        </el-tab-pane>

        <el-tab-pane label="尺度明细" name="detail">
          <el-table :data="draft.indicators" size="small" style="width: 100%">
            <el-table-column label="指标" width="118">
              <template #default="{ row }">
                <el-select v-model="row.indicator" size="small">
                  <el-option v-for="n in INDICATOR_NAMES" :key="n" :label="n" :value="n" />
                </el-select>
              </template>
            </el-table-column>
            <el-table-column label="数值" width="132">
              <template #default="{ row, $index }">
                <el-input-number v-model="row.value" :controls="false" size="small" style="width: 100%" :class="{ 'field-error': err('ind-' + $index + '-value') }" />
                <div v-if="err('ind-' + $index + '-value')" class="field-err">{{ err('ind-' + $index + '-value') }}</div>
              </template>
            </el-table-column>
            <el-table-column label="单位" width="86">
              <template #default="{ row }">
                <el-select v-model="row.unit" size="small">
                  <el-option v-for="u in UNITS_OPTS" :key="u" :label="u" :value="u" />
                </el-select>
              </template>
            </el-table-column>
            <el-table-column label="基准" width="160">
              <template #default="{ row }">
                <el-select v-model="row.datum" size="small">
                  <el-option v-for="d in DATUM_OPTS" :key="d" :label="d" :value="d" />
                </el-select>
              </template>
            </el-table-column>
            <el-table-column label="来源" min-width="150">
              <template #default="{ row }">
                <el-input v-model="row.source" size="small" />
              </template>
            </el-table-column>
            <el-table-column label="" width="52">
              <template #default="{ $index }">
                <el-button link type="danger" size="small" @click="removeIndicator($index)">删</el-button>
              </template>
            </el-table-column>
          </el-table>
          <el-button size="small" class="add-row" @click="addIndicator">+ 增加指标行</el-button>
          <div class="muted small hint">
            数值、单位、基准逐行必填；实测成果须逐行标注基准，基准与航段不一致会在联动时被标「待核实」。
          </div>
        </el-tab-pane>

        <el-tab-pane label="依据" name="basis">
          <el-table :data="draft.basis" size="small" style="width: 100%">
            <el-table-column label="依据名称" min-width="240">
              <template #default="{ row }"><el-input v-model="row.name" size="small" /></template>
            </el-table-column>
            <el-table-column label="页码 / 位置" width="130">
              <template #default="{ row }"><el-input v-model="row.page" size="small" /></template>
            </el-table-column>
            <el-table-column label="资料路径" min-width="210">
              <template #default="{ row }"><el-input v-model="row.path" size="small" /></template>
            </el-table-column>
            <el-table-column label="" width="52">
              <template #default="{ $index }">
                <el-button link type="danger" size="small" @click="removeBasis($index)">删</el-button>
              </template>
            </el-table-column>
          </el-table>
          <el-button size="small" class="add-row" @click="addBasis">+ 增加依据</el-button>
          <div class="muted small hint">送审至少登记一条依据；实测须可追溯到测次成果包，计划须引用生效计划版本。</div>
        </el-tab-pane>
      </el-tabs>

      <div class="drawer-foot">
        <span v-if="errors.length" class="bad-text small">共 {{ errors.length }} 项待补正：{{ errors[0].label }} — {{ errors[0].msg }}</span>
        <span v-else class="muted small">校验通过后方可送审；存草稿不进入发布选择</span>
        <div class="grow"></div>
        <el-button size="small" @click="scaleVisible = false">取消</el-button>
        <el-button size="small" @click="saveDraft">存草稿</el-button>
        <el-button size="small" type="primary" @click="submitScale">校验并送审</el-button>
      </div>
    </el-drawer>

    <!-- 空间范围维护 -->
    <el-dialog v-model="spaceVisible" title="维护空间范围" width="460px">
      <el-form label-width="86px" size="small">
        <el-form-item label="资源">{{ picked ? picked.name : '' }}</el-form-item>
        <el-form-item label="处理方式">
          <el-radio-group v-model="spaceMode">
            <el-radio value="segment">沿用航段几何（WGS-84 折线）</el-radio>
            <el-radio value="none">暂不配置，仅内部使用</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="说明">
          <span class="muted small">演示环境不提供在线绘制；取消配置后船舶导航渠道不可选，其他渠道不受影响。</span>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button size="small" @click="spaceVisible = false">取消</el-button>
        <el-button size="small" type="primary" @click="saveSpace">保存</el-button>
      </template>
    </el-dialog>

    <!-- 策略编辑 -->
    <el-dialog v-model="policyVisible" title="编辑更新策略" width="540px">
      <el-form v-if="policyForm" label-width="104px" size="small">
        <el-form-item label="资源类别">{{ policyForm.categoryName }}</el-form-item>
        <el-form-item label="更新方式">
          <el-radio-group v-model="policyForm.mode">
            <el-radio value="auto">自动同步</el-radio>
            <el-radio value="manual">人工维护</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="更新频率"><el-input v-model="policyForm.frequency" /></el-form-item>
        <el-form-item label="适用来源">
          <el-checkbox-group v-model="policyForm.sources">
            <el-checkbox v-for="s in DICTS.sourceType" :key="s.value" :value="s.value" :label="s.label" />
          </el-checkbox-group>
        </el-form-item>
        <el-form-item label="说明">
          <span class="muted small">自动同步仅进入待确认队列；关闭策略只停止后续同步，不回溯已发布内容。</span>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button size="small" @click="policyVisible = false">取消</el-button>
        <el-button size="small" type="primary" @click="savePolicy">保存</el-button>
      </template>
    </el-dialog>

    <!-- 退回补正 -->
    <el-dialog v-model="returnVisible" title="退回补正" width="480px">
      <el-form label-width="76px" size="small">
        <el-form-item label="版本">{{ candidate ? candidate.version : '' }}</el-form-item>
        <el-form-item label="补正意见" required>
          <el-input v-model="returnNote" type="textarea" :rows="4" placeholder="写明问题行、字段与补正要求（不少于 6 个字）" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button size="small" @click="returnVisible = false">取消</el-button>
        <el-button size="small" type="primary" @click="submitReturn">退回</el-button>
      </template>
    </el-dialog>

    <!-- 确认版本 -->
    <el-dialog v-model="confirmVisible" title="确认版本" width="520px">
      <div class="confirm-box" v-if="candidate">
        <div class="cb-line">资源：{{ resourceLabel(candidate.resourceCode) }}</div>
        <div class="cb-line">新版本号：<b>{{ newVersionNo }}</b>（原现行版本 {{ currentVersion ? currentVersion.version : '无' }} 转为已替代）</div>
        <div class="cb-line">有效期：{{ fmtDate(candidate.validFrom) }} 至 {{ fmtDate(candidate.validTo) }}</div>
        <el-checkbox v-model="confirmForm.diffChecked" class="cb-check">已逐项核对候选与现行版本的差异（{{ changedCount }} 处变化）</el-checkbox>
        <el-checkbox v-if="candidate.sourceUpdated" v-model="confirmForm.sourceChecked" class="cb-check">
          已核对更新后的源成果包，确认候选值未过期
        </el-checkbox>
        <el-alert v-if="candidate.sourceUpdated && !confirmForm.sourceChecked" type="warning" :closable="false" show-icon
          title="源版本已更新" description="未勾选核对源差异前不能确认版本。" class="cb-alert" />
      </div>
      <template #footer>
        <el-button size="small" @click="confirmVisible = false">取消</el-button>
        <el-button size="small" type="primary" @click="submitConfirm">确认</el-button>
      </template>
    </el-dialog>

    <!-- 异常详情 -->
    <el-drawer v-model="anomalyVisible" title="尺度异常详情" size="760px">
      <template v-if="anomaly">
        <div class="anom-head">
          <div class="ah-top">
            <span class="ah-id">{{ anomaly.id }}</span>
            <el-tag size="small" :type="tagType(dictTone('anomalyLevel', anomaly.level))" effect="plain">
              {{ dictLabel('anomalyLevel', anomaly.level) }}
            </el-tag>
            <el-tag size="small" effect="plain" :type="tagType(dictTone('checkStatus', anomaly.checkStatus))">
              {{ dictLabel('checkStatus', anomaly.checkStatus) }}
            </el-tag>
          </div>
          <div class="ah-meta">
            <span><b>{{ segmentName(anomaly.segmentId) }}</b></span>
            <span>{{ typeLabel(anomaly.type) }} · {{ anomaly.indicator }}</span>
            <span>触发 {{ fmtDateTime(anomaly.at) }}</span>
          </div>
        </div>

        <el-alert
          v-if="anomaly.missing || anomaly.datumMismatch" type="warning" :closable="false" show-icon
          :title="anomaly.missing ? '存在缺测时段，按规则标「待核实」' : '观测基准与航段基准不一致，不得直接判超限'"
          :description="anomaly.datumMismatch ? ('观测基准：' + anomaly.datum + '；请换算或退回成果更正基准字段') : '缺测时段未取得有效值，须现场核实后再登记结论'"
        />

        <div class="rule-grid">
          <div><span class="k">下限</span><span class="v">{{ anomaly.lower }} {{ anomaly.unit }}</span></div>
          <div><span class="k">上限</span><span class="v">{{ anomaly.upper === null ? '未设' : anomaly.upper + ' ' + anomaly.unit }}</span></div>
          <div><span class="k">比较方向</span><span class="v">{{ anomaly.direction }}</span></div>
          <div><span class="k">基准</span><span class="v">{{ anomaly.datum }}</span></div>
          <div><span class="k">规则版本</span><span class="v">{{ anomaly.ruleVersion }}</span></div>
          <div><span class="k">观测值</span><span class="v">{{ anomaly.missing ? '缺测' : anomaly.observed + ' ' + anomaly.unit }}</span></div>
          <div class="span2"><span class="k">来源</span><span class="v">{{ anomaly.source }}</span></div>
        </div>

        <div class="chart-title">观测曲线与阈值线</div>
        <EChart :option="anomalyChart" height="240px" />

        <div class="chart-title">通知记录</div>
        <el-table :data="anomaly.notify" size="small" style="width: 100%">
          <el-table-column prop="name" label="通知对象" min-width="190" />
          <el-table-column prop="channel" label="方式" width="90" />
          <el-table-column label="状态" width="96">
            <template #default="{ row }">
              <el-tag size="small" effect="plain" :type="tagType(dictTone('notifyStatus', row.status))">
                {{ dictLabel('notifyStatus', row.status) }}
              </el-tag>
              <div v-if="row.status === 'failed'" class="muted small">第 {{ row.attempt }} 次</div>
            </template>
          </el-table-column>
          <el-table-column label="时间" width="140">
            <template #default="{ row }"><span class="small">{{ fmtDateTime(row.at) }}</span></template>
          </el-table-column>
          <el-table-column label="说明" min-width="150">
            <template #default="{ row }"><span class="small">{{ row.reason || row.meaning || '—' }}</span></template>
          </el-table-column>
          <el-table-column label="操作" width="96">
            <template #default="{ row }">
              <el-button v-if="row.status === 'failed'" link type="primary" size="small" :disabled="!perms.canEdit" @click="resendNotify(row)">重发</el-button>
              <span v-else class="muted small">—</span>
            </template>
          </el-table-column>
        </el-table>

        <div class="anom-actions">
          <el-button size="small" :disabled="!perms.canEdit" @click="openCheck(anomaly)">登记核查结论</el-button>
          <el-button size="small" type="primary" @click="startEmergency">引用本记录发起应急发布</el-button>
        </div>
      </template>
    </el-drawer>

    <!-- 登记核查结论 -->
    <el-dialog v-model="checkVisible" title="登记核查结论" width="500px">
      <el-form v-if="checkTarget" label-width="88px" size="small">
        <el-form-item label="异常">{{ checkTarget.id }} · {{ segmentName(checkTarget.segmentId) }}</el-form-item>
        <el-form-item label="核查结论">
          <el-radio-group v-model="checkForm.result">
            <el-radio value="confirmed" :disabled="checkTarget.missing || checkTarget.datumMismatch">确认超限</el-radio>
            <el-radio value="falseAlarm">误报</el-radio>
            <el-radio value="pending">仍待核实</el-radio>
          </el-radio-group>
          <div v-if="checkTarget.missing || checkTarget.datumMismatch" class="muted small">
            该记录缺测或基准不一致，只能登记为误报或待核实，待换算 / 补测后再判定。
          </div>
        </el-form-item>
        <el-form-item label="说明" required>
          <el-input v-model="checkForm.note" type="textarea" :rows="3" placeholder="写明核查方式、换算过程或补测结论（不少于 6 个字）" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button size="small" @click="checkVisible = false">取消</el-button>
        <el-button size="small" type="primary" @click="submitCheck">保存结论</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import SurveyMap from '../components/SurveyMap.vue'
import EChart from '../components/report/EChart.vue'
import {
  SAMPLE_TAG, SEGMENTS, SEGMENT_MAP, UNITS, AREAS, RESOURCES, SCALE_VERSIONS, UPDATE_POLICIES, SYNC_QUEUE,
  ANOMALIES, SCALE_TYPES, DICTS, MANAGE_ROLES, PUBLISH_CHANNELS, resourceTree, resourceOf, resourceLabel,
  segmentName, segmentCode, orgName, typeLabel, statusLabel, dictLabel, dictTone, fmtDate, fmtDateTime,
  validateScale, bumpVersion, currentVersionOf, candidateOf, compareRows, notifySummary, versionsOf
} from '../mock/scale-publish'

const route = useRouter()
const tab = ref('catalog')
const role = ref('admin')
const perms = computed(() => MANAGE_ROLES.find((r) => r.value === role.value) || MANAGE_ROLES[0])
function onRole() { ElMessage.success('已切换演示角色：' + perms.value.label) }

const tagType = (tone) => ({ success: 'success', warning: 'warning', danger: 'danger', primary: 'primary', info: 'info', mute: 'info' }[tone] || 'info')
const typeTone = (v) => {
  const t = SCALE_TYPES.find((x) => x.value === v)
  return t ? tagType(t.tone) : 'info'
}

const resources = ref(RESOURCES)
const versions = ref(SCALE_VERSIONS)
const policies = ref(UPDATE_POLICIES)
const queue = ref(SYNC_QUEUE.map((q) => Object.assign({}, q)))
const anomalies = ref(ANOMALIES)

// ---------- 资源目录 ----------
const tree = ref(resourceTree())
const filter = ref({ org: '', range: [], status: '', kw: '', area: '', type: '', segmentId: '' })
const page = ref(1)
const pageSize = 8
const pickedCode = ref('')
const picked = computed(() => resources.value.find((r) => r.code === pickedCode.value) || null)

// 首屏默认选中第一条资源，右侧空间范围面板直接有内容可看（未配置空间范围的资源会显示空态说明）。
onMounted(() => {
  if (!pickedCode.value && filtered.value.length) pickResource(filtered.value[0])
  // 版本审核页签默认选中第一个候选版本，右侧比对区不至于空着等操作。
  if (!reviewSelected.value && candidates.value.length) reviewSelected.value = candidates.value[0].id
})

const filtered = computed(() => {
  const f = filter.value
  return resources.value.filter((r) => {
    if (f.type && r.type !== f.type) return false
    if (f.segmentId && r.segmentId !== f.segmentId) return false
    if (f.org && r.orgId !== f.org) return false
    if (f.status && r.reviewStatus !== f.status) return false
    if (f.range && f.range.length === 2) {
      if (r.validTo < Number(f.range[0]) || r.validFrom > Number(f.range[1])) return false
    }
    if (f.area && f.area !== 'custom') {
      const seg = SEGMENT_MAP[r.segmentId]
      if (!seg || seg.areaId !== f.area) return false
    }
    if (f.kw) {
      const kw = String(f.kw).toLowerCase()
      const hay = (r.code + ' ' + r.name + ' ' + segmentName(r.segmentId) + ' ' + segmentCode(r.segmentId) + ' ' + orgName(r.orgId)).toLowerCase()
      if (hay.indexOf(kw) < 0) return false
    }
    return true
  })
})
const paged = computed(() => filtered.value.slice((page.value - 1) * pageSize, page.value * pageSize))

function kwSuggestions(q, cb) {
  const kw = String(q || '').toLowerCase()
  const rows = resources.value.filter((r) => !kw || (r.name + r.code + segmentName(r.segmentId)).toLowerCase().indexOf(kw) >= 0)
  cb(rows.slice(0, 8).map((r) => ({ value: r.name + ' ｜ ' + orgName(r.orgId) + ' ｜ ' + r.code, code: r.code })))
}
function onSuggest(item) { filter.value.kw = item.code; page.value = 1 }
function onArea(v) {
  if (v === 'custom') {
    ElMessage.info('演示环境按全部区域范围演示：实际项目在此进入地图框选，框选结果会写入筛选条件')
    filter.value.area = 'all-custom'
  }
  page.value = 1
}
function applyFilter() { page.value = 1; ElMessage.success('已按当前条件筛选 ' + filtered.value.length + ' 条资源') }
function resetFilter() {
  filter.value = { org: '', range: [], status: '', kw: '', area: '', type: '', segmentId: '' }
  page.value = 1
}
function pickNode(node) {
  filter.value.type = node.type || ''
  filter.value.segmentId = node.segmentId || ''
  page.value = 1
}
function pickResource(row) {
  pickedCode.value = row.code
  page.value = Math.max(1, page.value)
}
function onCurrent(row) { if (row && row.code) pickedCode.value = row.code }

const mapAreas = computed(() => {
  if (!picked.value) return []
  const rows = filtered.value.filter((r) => r.spacePath)
  return rows.map((r) => ({
    type: 'line',
    path: r.spacePath,
    color: r.code === picked.value.code ? '#006fff' : '#8ab4f8',
    weight: r.code === picked.value.code ? 5 : 2,
    fillOpacity: 0,
    label: r.code === picked.value.code ? segmentName(r.segmentId) : ''
  }))
})
const mapFocus = computed(() => {
  if (!picked.value || !picked.value.spacePath || !picked.value.spacePath.length) return null
  const p = picked.value.spacePath[Math.floor(picked.value.spacePath.length / 2)]
  return { lat: p[1], lng: p[0], zoom: 12 }
})
const mapLegend = [
  { text: '选中资源范围', tone: 'info', round: false },
  { text: '同筛选范围其他资源', tone: 'ok', round: false }
]
function onMapPick() { ElMessage.info('演示：地图点选用于定位资源，不改变筛选条件') }

const spaceVisible = ref(false)
const spaceMode = ref('segment')
function editSpace() { spaceMode.value = picked.value && picked.value.spacePath ? 'segment' : 'segment'; spaceVisible.value = true }
function saveSpace() {
  if (!picked.value) return
  picked.value.spacePath = spaceMode.value === 'segment' ? (SEGMENT_MAP[picked.value.segmentId] || {}).geoPath || null : null
  picked.value.updatedAt = Date.now()
  spaceVisible.value = false
  ElMessage.success(spaceMode.value === 'segment' ? '已沿用航段几何登记空间范围' : '已取消空间范围配置，船舶导航渠道对该资源关闭')
}

// ---------- 新增资源 ----------
const resourceVisible = ref(false)
const resForm = ref({})
function openResource() {
  resForm.value = { code: '', name: '', segmentId: '', type: 'actual', validFrom: Date.now(), validTo: Date.now() + 90 * 86400000, orgId: 'U-HK', updateMode: 'manual', publicScope: 'summary', spaceMode: 'segment' }
  resourceVisible.value = true
}
function saveResource() {
  const f = resForm.value
  if (!f.code || !f.name || !f.segmentId || !f.type || !f.validFrom || !f.validTo || !f.orgId) {
    ElMessage.warning('请填写资源编码、名称、航段、类型、有效期与责任机构')
    return
  }
  if (resources.value.some((r) => r.code === f.code)) { ElMessage.warning('资源编码已存在'); return }
  resources.value.push({
    code: f.code, name: f.name, segmentId: f.segmentId, type: f.type,
    validFrom: f.validFrom, validTo: f.validTo, source: 'manual', version: 'V2026.1', reviewStatus: 'draft',
    orgId: f.orgId, publicScope: f.publicScope, publicFields: ['航段', '尺度类型', '数值', '单位', '有效期'],
    updateMode: f.updateMode, shareCatalog: '航道尺度资源目录',
    spacePath: f.spaceMode === 'segment' ? (SEGMENT_MAP[f.segmentId] || {}).geoPath || null : null,
    createdAt: Date.now(), updatedAt: Date.now()
  })
  tree.value = resourceTree()
  resourceVisible.value = false
  pickedCode.value = f.code
  ElMessage.success('已新增资源 ' + f.code + '，录入尺度后进入版本审核')
}

// ---------- 录入尺度 ----------
const scaleVisible = ref(false)
const scaleTab = ref('basic')
const errors = ref([])
const PUBLIC_FIELDS = ['航段', '尺度类型', '水深', '有效宽度', '弯曲半径', '数值', '单位', '水深基准', '有效期', '限制吃水', '限制航宽', '单行时段', '障碍物名称', '最浅点水深', '位置', '保证率']
const INDICATOR_NAMES = ['水深', '有效宽度', '弯曲半径', '限制吃水', '限制航宽', '保证率', '最浅点水深', '基准面名称']
const UNITS_OPTS = ['m', 'km', '%', '—']
const DATUM_OPTS = ['理论最低潮面', '1985 国家高程基准', '当地理论最低潮面', '—']

function blankScale(res) {
  const seg = res ? SEGMENT_MAP[res.segmentId] : null
  return {
    id: 'NEW-' + Date.now(),
    resourceCode: res ? res.code : '',
    segmentId: res ? res.segmentId : '',
    type: res ? res.type : 'actual',
    orgId: res ? res.orgId : 'U-HK',
    validFrom: res ? res.validFrom : Date.now(),
    validTo: res ? res.validTo : Date.now() + 90 * 86400000,
    publicScope: res ? res.publicScope : 'summary',
    publicFields: ['航段', '尺度类型', '数值', '单位', '有效期'],
    indicators: [{ indicator: '水深', value: null, unit: 'm', datum: seg ? '理论最低潮面' : '理论最低潮面', source: '多波束测深' }],
    extra: {},
    limit: { maxDraft: null, maxWidth: null, oneWay: '' },
    basis: [{ name: '', page: '', path: '' }],
    changeNote: '',
    status: 'draft'
  }
}
const draft = ref(blankScale(null))
function openScale(res) {
  draft.value = blankScale(res || null)
  errors.value = []
  scaleTab.value = 'basic'
  scaleVisible.value = true
}
const err = (field) => { const e = errors.value.find((x) => x.field === field); return e ? e.msg : '' }
function addIndicator() { draft.value.indicators.push({ indicator: '有效宽度', value: null, unit: 'm', datum: '—', source: '人工登记' }) }
function removeIndicator(i) { if (draft.value.indicators.length > 1) draft.value.indicators.splice(i, 1) }
function addBasis() { draft.value.basis.push({ name: '', page: '', path: '' }) }
function removeBasis(i) { if (draft.value.basis.length > 1) draft.value.basis.splice(i, 1) }
function runValidate() {
  errors.value = validateScale(draft.value)
  if (errors.value.length) {
    scaleTab.value = errors.value[0].tab
    ElMessage.warning(errors.value[0].label + '：' + errors.value[0].msg)
    return false
  }
  ElMessage.success('校验通过')
  return true
}
function makeVersion(status) {
  const res = resourceOf(draft.value.resourceCode)
  const cur = res ? currentVersionOf(res.code) : null
  const version = {
    id: 'SV-' + Date.now(),
    resourceCode: draft.value.resourceCode,
    version: cur ? bumpVersion(cur.version) : 'V2026.1',
    type: draft.value.type, segmentId: draft.value.segmentId,
    validFrom: draft.value.validFrom, validTo: draft.value.validTo, orgId: draft.value.orgId,
    indicators: draft.value.indicators.map((r) => Object.assign({}, r)),
    extra: Object.assign({}, draft.value.extra),
    limit: Object.assign({}, draft.value.limit),
    basis: draft.value.basis.filter((b) => b.name).map((b) => Object.assign({}, b)),
    changeNote: draft.value.changeNote,
    status: status,
    submittedAt: status === 'pending' ? Date.now() : null,
    reviewedAt: null, operator: perms.value.label, reviewer: '',
    reviewLog: []
  }
  versions.value.push(version)
  if (res) {
    res.version = version.version
    res.reviewStatus = status
    res.updatedAt = Date.now()
  }
  return version
}
function saveDraft() {
  if (!draft.value.resourceCode) { ElMessage.warning('请选择已有资源或先新增资源'); return }
  makeVersion('draft')
  scaleVisible.value = false
  ElMessage.success('已存为草稿，草稿不进入发布选择')
}
function submitScale() {
  if (!runValidate()) return
  const v = makeVersion('pending')
  scaleVisible.value = false
  ElMessage.success('已提交候选版本 ' + v.version + '，等待技术复核与授权确认')
  tab.value = 'review'
  reviewSelected.value = v.id
}

// ---------- 更新策略 ----------
const policyVisible = ref(false)
const policyForm = ref(null)
const policyEditing = ref(null)
function editPolicy(row) {
  policyEditing.value = row
  policyForm.value = { categoryName: row.categoryName, mode: row.mode, frequency: row.frequency, sources: row.sources.slice() }
  policyVisible.value = true
}
function savePolicy() {
  const row = policyEditing.value
  if (!row || !policyForm.value.frequency) { ElMessage.warning('请填写更新频率'); return }
  row.mode = policyForm.value.mode
  row.frequency = policyForm.value.frequency
  row.sources = policyForm.value.sources.slice()
  policyVisible.value = false
  ElMessage.success('已更新「' + row.categoryName + '」的更新策略')
}
async function onTogglePolicy(row) {
  if (!row.enabled) {
    try {
      await ElMessageBox.confirm('停用后仅停止后续同步，已发布内容与现行版本不受影响。确定停用吗？', '停用更新策略', { type: 'warning' })
      row.failReason = '人工停用，后续同步已暂停'
      row.affected = 0
      ElMessage.success('已停用「' + row.categoryName + '」的后续同步')
    } catch (e) {
      row.enabled = true
    }
  } else {
    row.failReason = ''
    row.lastSuccessAt = Date.now()
    ElMessage.success('已启用「' + row.categoryName + '」')
  }
}
function confirmQueue(row) {
  const idx = queue.value.findIndex((q) => q.id === row.id)
  if (idx >= 0) queue.value.splice(idx, 1)
  const res = resourceOf(row.resourceCode)
  if (res) { res.reviewStatus = 'pending'; res.updatedAt = Date.now() }
  ElMessage.success('已确认成果并入目录：' + row.resourceCode + '，生成候选版本待审核')
}
function ignoreQueue(row) {
  const idx = queue.value.findIndex((q) => q.id === row.id)
  if (idx >= 0) queue.value.splice(idx, 1)
  ElMessage.info('已忽略该条自动成果，原记录保留在来源成果包')
}

// ---------- 版本审核 ----------
const reviewSelected = ref('')
const candidates = computed(() => versions.value.filter((v) => ['pending', 'returned', 'draft'].indexOf(v.status) >= 0))
const candidate = computed(() => versions.value.find((v) => v.id === reviewSelected.value) || null)
const currentVersion = computed(() => (candidate.value ? versions.value.filter((v) => v.resourceCode === candidate.value.resourceCode && v.status === 'effective').slice(-1)[0] || null : null))
const compare = computed(() => compareRows(currentVersion.value, candidate.value))
const changedCount = computed(() => compare.value.filter((r) => r.kind !== 'same').length)
const newVersionNo = computed(() => {
  if (!candidate.value) return '—'
  if (!currentVersion.value) return candidate.value.version
  return candidate.value.version <= currentVersion.value.version ? bumpVersion(currentVersion.value.version) : candidate.value.version
})
function pickCandidate(id) { reviewSelected.value = id }
function reviewFromRow(row) {
  const c = versions.value.find((v) => v.resourceCode === row.code && ['pending', 'returned', 'draft'].indexOf(v.status) >= 0)
  if (c) { reviewSelected.value = c.id; tab.value = 'review' } else { ElMessage.info('该资源当前没有待审核候选版本') }
}
function compareRowClass({ row }) { return row.kind === 'changed' || row.kind === 'added' ? 'diff-row' : '' }
function deltaText(row) {
  if (!row.before || !row.after) return '—'
  // 浮点差值保留两位，避免出现 -0.20000000000000107 这种演示噪音。
  const d = Number((Number(row.after.value) - Number(row.before.value)).toFixed(2))
  const sign = d > 0 ? '+' : ''
  return '数值 ' + sign + d + row.after.unit + (row.before.datum !== row.after.datum ? '，基准变更为 ' + row.after.datum : '')
}
function checkSource() {
  if (!candidate.value) return
  ElMessage.success('已加载源成果包最新差异：水深 12.1 m、有效宽度 205 m 共 2 处变更，与候选版本一致')
  confirmForm.value.sourceChecked = true
}

const returnVisible = ref(false)
const returnNote = ref('')
function openReturn() { returnNote.value = ''; returnVisible.value = true }
function submitReturn() {
  if (returnNote.value.trim().length < 6) { ElMessage.warning('请填写不少于 6 个字的补正意见'); return }
  const v = candidate.value
  v.status = 'returned'
  v.reviewedAt = Date.now()
  v.reviewer = perms.value.label
  v.returnNote = returnNote.value.trim()
  v.reviewLog = v.reviewLog || []
  v.reviewLog.push({ at: Date.now(), by: v.reviewer, action: '退回补正', note: v.returnNote })
  const res = resourceOf(v.resourceCode)
  if (res) res.reviewStatus = 'returned'
  returnVisible.value = false
  ElMessage.success('已退回 ' + v.version + '，补正意见已通知提交人')
}

const confirmVisible = ref(false)
const confirmForm = ref({ diffChecked: false, sourceChecked: false })
function openConfirm() {
  confirmForm.value = { diffChecked: false, sourceChecked: !candidate.value.sourceUpdated }
  confirmVisible.value = true
}
function submitConfirm() {
  const v = candidate.value
  if (!confirmForm.value.diffChecked) { ElMessage.warning('请先勾选已核对版本差异'); return }
  if (v.sourceUpdated && !confirmForm.value.sourceChecked) { ElMessage.warning('源版本已更新，须先核对源差异'); return }
  const res = resourceOf(v.resourceCode)
  const cur = currentVersion.value
  if (cur) { cur.status = 'superseded'; cur.reviewLog = cur.reviewLog || []; cur.reviewLog.push({ at: Date.now(), by: perms.value.label, action: '被替代', note: '由 ' + newVersionNo.value + ' 替代' }) }
  v.version = newVersionNo.value
  v.status = 'effective'
  v.reviewedAt = Date.now()
  v.reviewer = perms.value.label
  v.sourceUpdated = false
  v.reviewLog = v.reviewLog || []
  v.reviewLog.push({ at: Date.now(), by: v.reviewer, action: '确认版本', note: '新版本 ' + v.version + ' 生效' })
  if (res) { res.version = v.version; res.reviewStatus = 'effective'; res.updatedAt = Date.now() }
  confirmVisible.value = false
  reviewSelected.value = ''
  ElMessage.success('已确认 ' + v.version + ' 为现行版本，原版本转为已替代，可被发布批次引用')
}

// ---------- 尺度异常 ----------
const anomFilter = ref({ status: '', segmentId: '', level: '' })
const anomalyVisible = ref(false)
const anomaly = ref(null)
const anomaliesRef = anomalies
const anomalyCards = computed(() => {
  const counts = { unchecked: 0, pending: 0, confirmed: 0, falseAlarm: 0 }
  anomalies.value.forEach((a) => { if (counts[a.checkStatus] !== undefined) counts[a.checkStatus] += 1 })
  return [
    { key: 'unchecked', label: '未核查', count: counts.unchecked, tone: 'warning', desc: '有观测值，待登记结论' },
    { key: 'pending', label: '待核实', count: counts.pending, tone: 'mute', desc: '缺测或基准不一致' },
    { key: 'confirmed', label: '确认超限', count: counts.confirmed, tone: 'danger', desc: '已进入处置 / 应急发布' },
    { key: 'falseAlarm', label: '误报', count: counts.falseAlarm, tone: 'ok', desc: '数据或阈值问题已留痕' }
  ]
})
function setAnomStatus(key) { anomFilter.value.status = anomFilter.value.status === key ? '' : key }
function resetAnom() { anomFilter.value = { status: '', segmentId: '', level: '' } }
const filteredAnomalies = computed(() => anomalies.value.filter((a) => {
  const f = anomFilter.value
  if (f.status && a.checkStatus !== f.status) return false
  if (f.segmentId && a.segmentId !== f.segmentId) return false
  if (f.level && a.level !== f.level) return false
  return true
}))
function openAnomaly(row) { anomaly.value = row; anomalyVisible.value = true }
const anomalyChart = computed(() => {
  const a = anomaly.value
  if (!a) return {}
  const pts = a.curve || []
  const values = pts.map((p) => p.value).filter((v) => v !== null)
  const lo = Math.floor(Math.min.apply(null, values.concat([a.lower])) * 10) / 10 - 0.2
  const hi = Math.ceil(Math.max.apply(null, values) * 10) / 10 + 0.2
  return {
    grid: { left: 52, right: 18, top: 26, bottom: 34 },
    tooltip: { trigger: 'axis' },
    xAxis: {
      type: 'category',
      data: pts.map((p) => fmtDate(p.t).slice(5) + ' ' + String(new Date(p.t).getHours()).padStart(2, '0') + ':00'),
      axisLabel: { fontSize: 10, color: '#8a99ad', interval: Math.ceil(pts.length / 6) },
      axisTick: { show: false }
    },
    yAxis: { type: 'value', min: lo, max: hi, name: a.unit, axisLabel: { fontSize: 10, color: '#8a99ad' }, splitLine: { lineStyle: { color: '#eef2f8' } } },
    series: [{
      type: 'line', data: pts.map((p) => p.value), connectNulls: false, symbolSize: 5,
      lineStyle: { color: '#e04a4a', width: 2 }, itemStyle: { color: '#e04a4a' },
      areaStyle: { color: 'rgba(224,74,74,.10)' },
      markLine: {
        symbol: 'none', silent: true, label: { fontSize: 10 },
        data: [{ yAxis: a.lower, name: '下限', lineStyle: { color: '#d9930b', type: 'dashed' }, label: { formatter: '下限 ' + a.lower } }]
      }
    }]
  }
})
function resendNotify(row) {
  row.status = 'sent'
  row.attempt = (row.attempt || 1) + 1
  row.at = Date.now()
  row.reason = ''
  ElMessage.success('已重发通知（第 ' + row.attempt + ' 次），结果待回执')
}
const checkVisible = ref(false)
const checkTarget = ref(null)
const checkForm = ref({ result: 'pending', note: '' })
function openCheck(row) {
  checkTarget.value = row
  checkForm.value = { result: row.missing || row.datumMismatch ? 'pending' : 'confirmed', note: '' }
  checkVisible.value = true
}
function submitCheck() {
  if (checkForm.value.note.trim().length < 6) { ElMessage.warning('请填写不少于 6 个字的核查说明'); return }
  const row = checkTarget.value
  row.checkStatus = checkForm.value.result
  row.checkNote = checkForm.value.note.trim()
  checkVisible.value = false
  ElMessage.success('已登记核查结论：' + dictLabel('checkStatus', row.checkStatus) + '，修改留痕')
}
function startEmergency() {
  const a = anomaly.value
  anomalyVisible.value = false
  route.push({ path: '/publish/release', query: { action: 'emergency', anomalyId: a.id, resourceCode: a.resourceCode } })
}
</script>

<style scoped>
.swp-page { padding-bottom: 26px; }
.crumb { margin-bottom: 10px; }
.crumb :deep(.el-breadcrumb__inner) { color: #8a99ad; font-weight: 400; }
.crumb :deep(.el-breadcrumb__item:last-child .el-breadcrumb__inner) { color: #1845a0; font-weight: 600; }
.page-head { display: flex; align-items: flex-start; gap: 16px; margin-bottom: 12px; }
.page-head h3 { margin: 0 0 4px; font-size: 18px; color: #163a6b; }
.page-head .sub { margin: 0; color: #6b7f9c; font-size: 12px; line-height: 1.7; max-width: 1020px; }
.head-main { flex: 1; min-width: 0; }
.head-actions { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; justify-content: flex-end; padding-top: 2px; }
.swp-tabs :deep(.el-tabs__header) { margin-bottom: 10px; }
.tab-count { display: inline-block; min-width: 16px; padding: 0 4px; margin-left: 4px; border-radius: 8px; background: #eef4ff; color: #1845a0; font-size: 11px; line-height: 16px; text-align: center; }
.panel-head { display: flex; align-items: baseline; gap: 10px; margin-bottom: 8px; flex-wrap: wrap; }
.panel-head .toolbar-title { margin-right: 2px; }
.catalog-body { display: flex; gap: 12px; align-items: flex-start; }
.tree-panel { width: 210px; flex: none; }
.tree-hint { margin: 4px 0 8px; line-height: 1.6; }
.tree-node { display: flex; align-items: center; gap: 6px; font-size: 12.5px; }
.tree-label { max-width: 124px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.tree-count { height: 17px; line-height: 15px; padding: 0 5px; }
.tree-foot { margin-top: 10px; padding-top: 8px; border-top: 1px dashed #e3eaf4; line-height: 1.6; }
.catalog-main { flex: 1; min-width: 0; }
.filter-panel { padding-bottom: 10px; }
.filter-panel :deep(.el-form-item) { margin-bottom: 8px; }
.filter-meta { display: flex; gap: 14px; align-items: center; font-size: 12px; color: #41587a; border-top: 1px dashed #e9eff8; padding-top: 8px; }
.split { display: flex; gap: 12px; align-items: stretch; }
.table-panel { flex: 1; min-width: 0; }
.table-panel .panel-head { margin-bottom: 6px; }
.map-panel { width: 282px; flex: none; }
.cell-name { color: #1f3350; font-weight: 600; }
.small { font-size: 12px; }
.ok-text { color: #0d6b4c; }
.bad-text { color: #c0392b; }
.pager { display: flex; justify-content: flex-end; margin-top: 8px; }
.map-empty { height: 316px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; background: repeating-linear-gradient(45deg, #f7faff 0 10px, #f2f7ff 10px 20px); border: 1px dashed #cfe0f7; border-radius: 6px; text-align: center; padding: 0 26px; }
.map-empty .empty-icon { font-size: 30px; color: #9fb6d6; }
.map-empty .empty-title { font-weight: 600; color: #33507a; }
.picked-meta { display: grid; grid-template-columns: 1fr 1fr; gap: 4px 10px; margin-top: 8px; font-size: 12px; }
.picked-meta .k { color: #8a99ad; margin-right: 6px; }
.picked-meta .v { color: #2c4a73; }
.review-body { display: flex; gap: 12px; align-items: flex-start; }
.candidate-panel { width: 300px; flex: none; }
.empty-hint { padding: 8px 0; }
.cand-item { border: 1px solid #e6edf6; border-radius: 5px; padding: 8px 10px; margin-bottom: 8px; cursor: pointer; background: #fff; }
.cand-item:hover { border-color: #bcd3f2; }
.cand-item.picked { border-color: #006fff; background: #f4f9ff; box-shadow: 0 0 0 1px #cfe2ff inset; }
.cand-item .ci-top { display: flex; align-items: center; gap: 8px; }
.cand-item .ci-ver { font-weight: 700; color: #163a6b; }
.cand-item .ci-name { margin-top: 3px; font-size: 13px; color: #23406b; }
.cand-item .ci-meta { margin-top: 2px; }
.cand-item .ci-warn { margin-top: 3px; font-size: 11px; color: #b06a00; }
.compare-panel { flex: 1; min-width: 0; }
.cmp-sub { margin-left: 8px; }
.head-tags { display: flex; gap: 6px; margin-left: auto; }
.src-alert { margin-bottom: 10px; }
.alert-line { font-size: 12px; color: #8a6a1f; margin-bottom: 2px; }
.diff-new { color: #c0392b; font-weight: 700; }
.diff-row :deep(td) { background: #fffbf2 !important; }
.meta-compare { margin-top: 10px; border-top: 1px dashed #e3eaf4; padding-top: 8px; }
.mc-title { font-size: 12px; color: #1845a0; font-weight: 600; margin-bottom: 6px; }
.mc-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 5px 14px; font-size: 12px; }
.mc-grid .k { color: #8a99ad; margin-right: 6px; }
.mc-grid .v { color: #2c4a73; }
.mc-return { grid-column: span 2; color: #c0392b; }
.review-log { margin-top: 10px; }
.mini-timeline :deep(.el-timeline-item) { padding-bottom: 6px; }
.review-actions { display: flex; align-items: center; gap: 8px; margin-top: 12px; padding-top: 10px; border-top: 1px dashed #e3eaf4; }
.grow { flex: 1; }
.empty-compare { display: flex; align-items: center; justify-content: center; min-height: 320px; }
.anomaly-cards { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px; margin-bottom: 12px; }
.anom-card { background: #fff; border-radius: 6px; padding: 10px 12px; box-shadow: 0 1px 4px rgba(16,68,145,.06); border-left: 3px solid #cfdcee; cursor: pointer; }
.anom-card.warning { border-left-color: #d9930b; }
.anom-card.danger { border-left-color: #e04a4a; }
.anom-card.ok { border-left-color: #019c6c; }
.anom-card.mute { border-left-color: #9fb0c8; }
.anom-card.on { outline: 2px solid #006fff; outline-offset: 1px; }
.anom-card .ac-label { font-size: 12px; color: #6b7f9c; }
.anom-card .ac-value { font-size: 24px; font-weight: 700; color: #163a6b; line-height: 1.2; }
.anom-card .ac-desc { font-size: 11px; color: #8a99ad; }
.anom-filter { margin-bottom: 2px; }
.anom-filter :deep(.el-form-item) { margin-bottom: 8px; }
.anom-head { padding-bottom: 8px; border-bottom: 1px dashed #e3eaf4; margin-bottom: 10px; }
.ah-top { display: flex; align-items: center; gap: 8px; }
.ah-id { font-size: 16px; font-weight: 700; color: #163a6b; }
.ah-meta { display: flex; gap: 16px; margin-top: 4px; font-size: 12px; color: #5b6f8c; flex-wrap: wrap; }
.rule-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 6px 12px; margin: 10px 0; font-size: 12px; }
.rule-grid .k { color: #8a99ad; margin-right: 5px; }
.rule-grid .v { color: #2c4a73; }
.rule-grid .span2 { grid-column: span 2; }
.chart-title { margin: 14px 0 6px; font-size: 12px; color: #1845a0; font-weight: 600; }
.anom-actions { display: flex; gap: 8px; margin-top: 14px; padding-top: 10px; border-top: 1px dashed #e3eaf4; }
.drawer-head { padding-bottom: 8px; border-bottom: 1px dashed #e3eaf4; }
.dh-title { font-size: 14px; font-weight: 700; color: #163a6b; }
.scale-tabs { margin-top: 6px; }
.type-block { background: #f7fbff; border: 1px solid #e6effb; border-radius: 5px; padding: 10px 10px 0; margin-bottom: 10px; }
.tb-title { font-size: 12px; color: #1845a0; font-weight: 600; margin-bottom: 8px; }
.add-row { margin-top: 8px; }
.hint { margin-top: 8px; line-height: 1.6; }
.field-error :deep(.el-input__wrapper) { box-shadow: 0 0 0 1px #e04a4a inset; }
.field-err { font-size: 11px; color: #e04a4a; line-height: 1.4; margin-top: 2px; }
.drawer-foot { display: flex; align-items: center; gap: 8px; padding-top: 10px; border-top: 1px solid #e9eef7; margin-top: 4px; }
.confirm-box { font-size: 13px; line-height: 1.8; color: #2c4a73; }
.cb-line b { color: #163a6b; }
.cb-check { display: block; margin-top: 8px; white-space: normal; }
.cb-alert { margin-top: 8px; }
</style>
