<template>
  <div class="sw-page">
    <el-breadcrumb class="sw-crumb" separator="/">
      <el-breadcrumb-item>航道养护尺度动态管理</el-breadcrumb-item>
      <el-breadcrumb-item>航道养护巡查信息管理</el-breadcrumb-item>
      <el-breadcrumb-item>巡查报告自动生成</el-breadcrumb-item>
    </el-breadcrumb>

    <!-- 标题区：标题 + 业务说明；右侧依次为示例标签、岗位、刷新、主操作 -->
    <div class="sw-head">
      <div>
        <h1>巡查报告自动生成</h1>
        <p class="sub">
          按模板从任务、记录、事件与成果台账自动归集报告正文；出具时固定报告版次、数据快照与引用成果版本，
          每一条源数据都成对标注「采集时间 / 平台接收时间」，缺数据章节保留缺口说明，不删除、不置零。
        </p>
      </div>
      <div class="sp">
        <span class="sw-sample">{{ SAMPLE_TAG }}</span>
        <el-select v-model="role" size="small" style="width: 150px">
          <el-option v-for="r in ROLES" :key="r.value" :label="r.label" :value="r.value" />
        </el-select>
        <el-button size="small" @click="reload">刷新</el-button>
        <el-tooltip :disabled="can('report.generate')" :content="permTip('report.generate')" placement="top">
          <span>
            <el-button size="small" type="primary" :disabled="!can('report.generate')" @click="startNew">新建报告</el-button>
          </span>
        </el-tooltip>
      </div>
    </div>

    <!-- KPI：五格，点击按状态过滤 -->
    <div class="sw-kpis five">
      <div
        v-for="k in kpis"
        :key="k.key || 'all'"
        class="sw-kpi"
        :class="[k.tone, { on: kpiFilter === k.key }]"
        @click="toggleKpi(k.key)"
      >
        <div class="k">{{ k.label }}</div>
        <div class="v">{{ k.value }}</div>
        <div class="f">{{ k.foot }}</div>
      </div>
    </div>

    <!-- 筛选面板 -->
    <div class="sw-panel sw-filter">
      <el-select v-model="fStatus" size="small" placeholder="报告状态" clearable style="width: 124px">
        <el-option v-for="o in dictOptions('reportStatus')" :key="o.value" :label="o.label" :value="o.value" />
      </el-select>
      <el-select v-model="fSeg" size="small" placeholder="航道段" clearable style="width: 160px">
        <el-option v-for="s in SEGMENTS" :key="s.id" :label="s.name" :value="s.id" />
      </el-select>
      <el-select v-model="fPeriod" size="small" placeholder="报告周期" clearable style="width: 150px">
        <el-option v-for="o in REPORT_PERIODS" :key="o.value" :label="o.label" :value="o.value" />
      </el-select>
      <el-input v-model="kw" size="small" placeholder="报告号 / 标题 / 编制人" clearable style="width: 220px" />
      <el-button size="small" @click="resetFilter">重置</el-button>
      <span class="muted">共 {{ filtered.length }} 份 · 已出具 {{ issuedCount }} 份 · 待编制 {{ Math.max(0, rows.length - issuedCount) }} 份</span>
      <div class="pi-view-switch">
        <el-button-group>
          <el-button size="small" :type="view === 'ledger' ? 'primary' : ''" @click="view = 'ledger'">报告台账</el-button>
          <el-button size="small" :type="view === 'studio' ? 'primary' : ''" @click="view = 'studio'">生成工作台</el-button>
        </el-button-group>
      </div>
    </div>

    <!-- 台账视图 -->
    <div v-show="view === 'ledger'" class="sw-panel">
      <div class="sw-panel-head">
        <div class="t">报告台账</div>
        <div class="sp"></div>
        <span class="muted">「数据截止」取快照固定的最晚采集时间，「生成时间」为平台归集写入时刻；两者成对呈现</span>
      </div>
      <el-table :data="filtered" height="560" size="small" stripe highlight-current-row @row-click="openReport">
        <el-table-column label="报告号 / 版次" width="150">
          <template #default="{ row }">
            <div class="sw-mono">{{ row.id }}</div>
            <div class="sw-tag-row">
              <el-tag size="small" effect="plain">{{ row.version }}</el-tag>
              <span class="muted">{{ row.period }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="报告标题 / 模板" min-width="226">
          <template #default="{ row }">
            <div class="sw-strong">{{ row.title }}</div>
            <div class="muted">{{ tplLabel(fixOf(row.id).template) }}</div>
          </template>
        </el-table-column>
        <el-table-column label="航道段 / 纳入任务" min-width="150">
          <template #default="{ row }">
            <div>{{ segName(row.segId) }}</div>
            <div class="muted">{{ row.taskIds.length }} 项任务 · 快照 {{ fixOf(row.id).snapshotNo }}</div>
          </template>
        </el-table-column>
        <el-table-column label="数据截止（采集）/ 生成（平台）" width="214">
          <template #default="{ row }">
            <div>截止 {{ fmtDateTime(cutoffOf(row)) }}</div>
            <div class="muted">{{ row.generatedAt ? '生成 ' + fmtDateTime(row.generatedAt) : '尚未生成' }}</div>
          </template>
        </el-table-column>
        <el-table-column label="纳入范围" width="146">
          <template #default="{ row }">
            <div class="sw-sub">任务 {{ row.taskIds.length }} · 事件 {{ countEvents(row) }} · 成果 {{ countAchs(row) }}</div>
            <div class="muted">{{ row.editor ? '编制 ' + row.editor : '未指派编制人' }}</div>
          </template>
        </el-table-column>
        <el-table-column label="快照同步判定（依据）" min-width="242">
          <template #default="{ row }">
            <el-tag
              v-if="syncOf(row).status"
              size="small"
              :type="dictTone('syncStatus', syncOf(row).status)"
              effect="light"
            >{{ dictLabel('syncStatus', syncOf(row).status) }}</el-tag>
            <span v-else class="muted">未生成，无快照</span>
            <div class="muted">{{ syncOf(row).basis }}</div>
          </template>
        </el-table-column>
        <el-table-column label="状态 / 接收单位" width="146">
          <template #default="{ row }">
            <el-tag size="small" :type="dictTone('reportStatus', row.status)" effect="light">
              {{ dictLabel('reportStatus', row.status) }}
            </el-tag>
            <div class="muted">{{ row.receiver || '未指定接收单位' }}</div>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="120" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" size="small" @click.stop="openReport(row)">打开</el-button>
            <el-tooltip :disabled="can('report.export')" :content="permTip('report.export')" placement="top">
              <span>
                <el-button link type="success" size="small" :disabled="!can('report.export') || row.status === 'draft'" @click.stop="exportRow(row)">导出</el-button>
              </span>
            </el-tooltip>
          </template>
        </el-table-column>
        <template #empty>
          <div class="sw-empty">当前筛选条件下没有报告；调整状态、周期或航道段，或清空关键词后再看。</div>
        </template>
      </el-table>
      <div class="sw-note" style="margin-top: 8px">
        报告列表按「报告号 + 版次」唯一；补正生成新稿时旧稿仍在此保留，已盖章、已报送版本只读。
      </div>
    </div>

    <!-- 生成工作台 -->
    <div v-show="view === 'studio'">
      <!-- 参数区 + 归集摘要 -->
      <div class="sw-panel">
        <div class="sw-panel-head">
          <div class="t">{{ current ? '报告工作台 · ' + current.id : '新建报告' }}</div>
          <div class="sp"></div>
          <el-button size="small" text @click="view = 'ledger'">返回台账</el-button>
        </div>
        <div class="pi-steps">
          <template v-for="(s, i) in GEN_STEPS" :key="s">
            <div class="pi-step" :class="{ on: stepIdx === i, done: stepIdx > i }">
              <span class="no">{{ i + 1 }}</span>{{ s }}
            </div>
            <div v-if="i < GEN_STEPS.length - 1" class="pi-step-line"></div>
          </template>
        </div>

        <!-- 工具栏：报告号 / 版本 / 生成时间 / 状态 + 导出、登记盖章、报送 -->
        <div class="pi-report-bar">
          <div class="pb-item"><span class="k">报告号</span><b class="sw-mono">{{ reportNo }}</b></div>
          <div class="pb-item"><span class="k">版本</span><b>{{ versionText }}</b></div>
          <div class="pb-item"><span class="k">生成时间</span><b>{{ generatedText }}</b></div>
          <div class="pb-item">
            <span class="k">状态</span>
            <el-tag size="small" :type="statusTone" effect="plain">{{ dictLabel('reportStatus', statusRef) }}</el-tag>
          </div>
          <div class="sp"></div>
          <el-tooltip :disabled="can('report.export')" :content="permTip('report.export')" placement="top">
            <span>
              <el-button size="small" :disabled="!can('report.export') || statusRef === 'draft'" @click="doExport">导出</el-button>
            </span>
          </el-tooltip>
          <el-select v-model="exportFmt" size="small" style="width: 88px">
            <el-option label="PDF" value="pdf" />
            <el-option label="DOCX" value="docx" />
          </el-select>
          <el-tooltip :disabled="can('report.seal')" :content="permTip('report.seal')" placement="top">
            <span>
              <el-button size="small" type="warning" plain :disabled="!can('report.seal') || statusRef !== 'generated' || !reviewed" @click="openSeal">登记盖章</el-button>
            </span>
          </el-tooltip>
          <el-tooltip :disabled="can('report.submit')" :content="permTip('report.submit')" placement="top">
            <span>
              <el-button size="small" type="success" plain :disabled="!can('report.submit') || statusRef !== 'sealed'" @click="openSubmit">报送</el-button>
            </span>
          </el-tooltip>
        </div>

        <div class="sw-split main-right">
          <div>
            <div class="sw-field-grid two">
              <div class="sw-field">
                <div class="label">报告模板<span class="req">*</span></div>
                <el-select v-model="p.tpl" :disabled="locked" style="width: 100%">
                  <el-option v-for="t in REPORT_TEMPLATES" :key="t.value" :label="t.label" :value="t.value" />
                </el-select>
                <div class="sw-sub">章节顺序与取数台账由模板固定，见下方「模板与数据源配置」</div>
              </div>
              <div class="sw-field">
                <div class="label">报告周期<span class="req">*</span></div>
                <el-select v-model="p.period" :disabled="locked" style="width: 100%">
                  <el-option v-for="o in REPORT_PERIODS" :key="o.value" :label="o.label" :value="o.value" />
                </el-select>
              </div>
              <div class="sw-field">
                <div class="label">数据截止时间</div>
                <el-date-picker v-model="p.cutoffAt" type="datetime" :disabled="locked" style="width: 100%" placeholder="选择数据截止时间" />
                <div class="sw-sub">截止后平台接收的成果不计入本期；当前 {{ dtText(p.cutoffAt) }}</div>
              </div>
              <div class="sw-field">
                <div class="label">航道段</div>
                <el-select v-model="p.segId" :disabled="locked" style="width: 100%">
                  <el-option v-for="s in SEGMENTS" :key="s.id" :label="s.name" :value="s.id" />
                </el-select>
              </div>
              <div class="sw-field" style="grid-column: 1 / -1">
                <div class="label">任务范围（多选）<span class="req">*</span></div>
                <el-select v-model="p.taskIds" multiple filterable collapse-tags :disabled="locked" style="width: 100%" placeholder="选择纳入本期报告的任务">
                  <el-option
                    v-for="t in taskOptions"
                    :key="t.id"
                    :label="t.id + ' · ' + planName(t.planId) + ' · ' + fmtDate(t.workDate)"
                    :value="t.id"
                  />
                </el-select>
                <div class="sw-sub">仅列出已下达 / 已签收 / 已完成且工作日期不晚于今天的任务；草稿任务不能纳入报告</div>
              </div>
            </div>
            <div v-if="foreignTasks.length" class="sw-note warn">
              任务范围中有 {{ foreignTasks.length }} 项不属于所选航道段（{{ foreignTasks.map(t => t.id).join('、') }}），跨航段报告需在正文说明中注明口径。
            </div>
            <div v-if="locked" class="sw-note">
              本报告已{{ dictLabel('reportStatus', statusRef) }}，参数与正文只读；如需更正须新建版次（补正稿），旧版保留可追溯。
            </div>
          </div>

          <div class="sw-col">
            <div class="sw-panel" style="padding: 10px 12px">
              <div class="sw-panel-head"><div class="t">归集摘要</div></div>
              <div class="gen-num" @click="openDetail('task')"><span>纳入任务</span><span><b>{{ scopeTasks.length }}</b><span class="u">项</span></span></div>
              <div class="gen-num" @click="openDetail('task')"><span>现场记录</span><span><b>{{ recordRows.length }}</b><span class="u">条</span></span></div>
              <div class="gen-num" @click="openDetail('event')"><span>异常事件</span><span><b>{{ scopeEvents.length }}</b><span class="u">个</span></span></div>
              <div class="gen-num" @click="openDetail('ach')"><span>归集成果</span><span><b>{{ scopeAchs.length }}</b><span class="u">件</span></span></div>
              <div class="gen-num" @click="openDetail('pending')"><span>待补材料</span><span><b>{{ pendingItems.length }}</b><span class="u">项</span></span></div>
              <div class="sw-note" style="margin-top: 6px">数字可点击核对明细；现场记录按「已回传来源采集编号的任务」计数，事件按唯一编号计数，销号以数据截止时点判定。</div>
            </div>

            <div v-if="scopeEmpty" class="sw-banner warn">
              <span class="ico">!</span>
              <span>报告范围为空：所选航道段在本周期没有可用任务，请调整航道段、周期或任务范围后再生成。</span>
            </div>

            <el-tooltip :disabled="can('report.generate')" :content="permTip('report.generate')" placement="top">
              <span style="display: block">
                <el-button
                  type="primary"
                  style="width: 100%"
                  :disabled="!can('report.generate') || scopeEmpty || generating || locked"
                  :loading="generating"
                  @click="startGenerate"
                >一键生成报告</el-button>
              </span>
            </el-tooltip>

            <div v-if="generating || genDone">
              <el-progress :percentage="pct" :status="genDone ? 'success' : undefined" :stroke-width="6" style="margin-top: 10px" />
              <div class="sw-sub">
                {{ genDone ? '已固定数据快照 ' + snapshotNo : '正在按模板归集台账数据（' + scopeTasks.length + ' 项任务 / ' + scopeEvents.length + ' 个事件 / ' + scopeAchs.length + ' 件成果）' }}
              </div>
            </div>
            <div v-if="genDone" class="sw-banner ok">
              <span class="ico">✓</span>
              <span>本次引用任务 {{ scopeTasks.length }} 项 · 异常事件 {{ scopeEvents.length }} 个 · 成果 {{ scopeAchs.length }} 件，引用成果版本 {{ achVersions }} 个。</span>
            </div>
          </div>
        </div>
      </div>

      <!-- 模板与数据源配置 -->
      <div class="sw-panel">
        <div class="sw-panel-head">
          <div class="t">模板与数据源配置</div>
          <div class="sp"></div>
          <span class="muted">章节 ← 取数台账 + 本期条数，条数随任务范围实时变化</span>
        </div>
        <div class="sw-split two">
          <div>
            <div class="sw-strong">{{ tplInfo.label }}</div>
            <div class="sw-note">{{ tplInfo.desc }}</div>
            <div class="sw-tag-row">
              <el-tag v-for="c in chapters" :key="'tg-' + c.key" size="small" effect="plain" type="info">{{ c.no }} {{ c.title }}</el-tag>
            </div>
            <div class="pi-report-src" style="margin-top: 10px">
              <div v-for="s in sourceLines" :key="'cfg-' + s.key" class="line">
                <b>{{ s.no }} {{ s.title }}</b> ← {{ s.source }}（{{ s.count }} {{ s.unit }}）
                <span v-if="s.gap" class="src-gap">本期无数据，正文标黄占位</span>
              </div>
            </div>
          </div>
          <div>
            <div class="sw-field">
              <div class="label">统计口径</div>
              <div class="val">
                执行任务数 {{ executedCount }} 项（任务状态为已完成）；发现事件数 {{ foundCount }} 个（按事件编号去重）；
                已销号数 {{ closedCount }} 个（以数据截止 {{ dtText(p.cutoffAt) }} 时的状态判定，之后销号的不回写本期）。
              </div>
            </div>
            <div class="sw-field">
              <div class="label">缺数据处理</div>
              <div class="val">缺测项、待补材料与截止后接收的成果在正文中标黄列出缺口及影响，不删除、不置零；缺口未补齐时报告可生成但不得报送。</div>
            </div>
            <div class="sw-field">
              <div class="label">引用固定项</div>
              <div class="val">
                报告号 {{ reportNo }} · 版次 {{ versionText }} · 数据快照 {{ snapshotNo }} · 引用成果版本 {{ achVersions }} 个；
                出具后版次、快照与引用版本不可变更。
              </div>
            </div>
            <div class="sw-note">修订源记录（记录核查、成果元数据、事件销号）后重新生成，系统生成补正稿并保留旧稿。</div>
          </div>
        </div>
      </div>

      <!-- 预览与校核：目录 / 正式版式 / 数据来源 -->
      <div class="sw-panel">
        <div class="sw-panel-head">
          <div class="t">预览与校核</div>
          <div class="sp"></div>
          <span class="muted">左：章节目录 · 中：正式版式 · 右：对应数据来源；采集时间与平台接收时间成对标注</span>
        </div>
        <div v-if="dirty" class="sw-banner warn">
          <span class="ico">!</span>
          <span>生成参数已调整，当前正文仍是上次生成结果；请重新生成后再出具，旧稿按版次保留。</span>
        </div>
        <div class="studio-grid">
          <div>
            <div class="pi-route-list">
              <div
                v-for="c in chapters"
                :key="'toc-' + c.key"
                class="pi-route-item"
                :class="{ on: activeChapter === c.key }"
                @click="activeChapter = c.key"
              >
                <span class="no">{{ c.no }}</span>
                <span class="nm">{{ c.title }}</span>
                <span class="meta">{{ c.count }} {{ c.unit }}</span>
              </div>
            </div>
            <div class="sw-note" style="margin-top: 8px">目录顺序由模板固定；点击章节高亮对应段落，无数据章节在正文标黄。</div>
          </div>

          <div class="pi-paper">
            <h2>{{ paperTitle }}</h2>
            <div class="sub">{{ paperSub }}</div>

            <div v-for="c in chapters" :key="'sec-' + c.key" class="chapter" :class="{ on: activeChapter === c.key }">
              <h3>{{ c.no }}、{{ c.title }}</h3>

              <template v-if="c.key === 'overview'">
                <p>
                  本期报告依据 {{ periodLabel }} 的巡查计划与任务台账归集，纳入任务 {{ scopeTasks.length }} 项，覆盖 {{ segNamesText }}；
                  作业日期 {{ dateRangeText }}，责任班组 {{ teamText }}。执行任务 {{ executedCount }} 项，
                  <span class="stat-link" @click="expandFound = !expandFound">
                    发现事件 {{ foundCount }} 个<em>{{ expandFound ? '收起编号' : '展开编号' }}</em>
                  </span>，
                  <span class="stat-link" @click="expandClosed = !expandClosed">
                    已销号 {{ closedCount }} 个<em>{{ expandClosed ? '收起编号' : '展开编号' }}</em>
                  </span>
                  （销号判定时点 {{ dtText(p.cutoffAt) }}）。
                </p>
                <p v-if="expandFound" class="ev-ids">
                  计入事件编号（{{ scopeEvents.length }} 个）：
                  <span v-for="e in scopeEvents" :key="'ef-' + e.id" class="ev-id sw-mono">{{ e.id }}</span>
                </p>
                <p v-if="expandClosed" class="ev-ids">
                  已销号事件编号（{{ closedEvents.length }} 个）：
                  <span v-if="!closedEvents.length">本期无已销号事件</span>
                  <span v-for="e in closedEvents" :key="'ec-' + e.id" class="ev-id sw-mono">{{ e.id }}</span>
                </p>
                <p v-if="conclusion"><b>编制结论：</b>{{ conclusion }}</p>
              </template>

              <template v-if="c.key === 'route'">
                <table v-if="routeTasks.length">
                  <tr><th>任务号</th><th>实巡起止（采集时间）</th><th>打卡点</th><th>轨迹来源编号</th></tr>
                  <tr v-for="t in routeTasks" :key="'rt-' + t.id">
                    <td class="sw-mono">{{ t.id }}</td>
                    <td>{{ t.actualStart ? fmtDateTime(t.actualStart) + ' 至 ' + (t.actualEnd ? fmtDateTime(t.actualEnd) : '进行中') : '未回传' }}</td>
                    <td>{{ t.checkedCount }}/{{ t.itemCount }}</td>
                    <td class="sw-mono">{{ t.sourceCollectNo || '—' }}</td>
                  </tr>
                </table>
                <div v-if="!routeTasks.length" class="gap">
                  数据缺口：所选任务均无实巡轨迹回传。影响：无法核对实巡路线与打卡点，需在移动端补传后重新生成。
                </div>
                <p class="sw-sub">轨迹坐标基准为 CGCS2000，定位精度按回传记录逐条保留；未回传任务不绘制虚线示意。</p>
              </template>

              <template v-if="c.key === 'inspect'">
                <table v-if="scopeAchs.length">
                  <tr><th>成果编号</th><th>名称 / 版本</th><th>采集时间</th><th>平台接收时间</th><th>质检</th></tr>
                  <tr v-for="a in scopeAchs" :key="'ia-' + a.id">
                    <td class="sw-mono">{{ a.id }}</td>
                    <td>{{ a.name }}（{{ a.version }}）</td>
                    <td>{{ fmtDateTime(a.collectAt) }}</td>
                    <td>{{ fmtDateTime(a.receiveAt) }}</td>
                    <td>{{ dictLabel('quality', a.quality) }}</td>
                  </tr>
                </table>
                <div v-if="!scopeAchs.length" class="gap">
                  数据缺口：所选任务暂无已接收成果。影响：检查成果章节无影像与测量数据支撑，需补采后再出具。
                </div>
                <div v-if="pendingItems.length" class="gap">
                  数据缺口：{{ pendingItems.length }} 件成果待补材料或质检不通过（{{ pendingItems.map(a => a.id).join('、') }}）。
                  影响：附件索引无法完整引用，报告保留缺口说明，补齐后重新生成。
                </div>
              </template>

              <template v-if="c.key === 'event'">
                <table v-if="scopeEvents.length">
                  <tr><th>事件编号</th><th>对象 / 里程</th><th>等级</th><th>发现（采集）</th><th>平台接收</th><th>状态</th><th>证据照片</th></tr>
                  <tr v-for="e in scopeEvents" :key="'ev-' + e.id">
                    <td class="sw-mono">{{ e.id }}</td>
                    <td>{{ objectLabel(e) }}</td>
                    <td>{{ dictLabel('level', e.level) }}</td>
                    <td>{{ fmtDateTime(e.foundAt) }}</td>
                    <td>{{ fmtDateTime(e.receivedAt) }}</td>
                    <td>{{ dictLabel('eventStatus', e.status) }}</td>
                    <td>{{ photoCountOf(e.id) ? photoCountOf(e.id) + ' 张 · 合并 1 行' : '无照片' }}</td>
                  </tr>
                </table>
                <p class="sw-sub">事件按唯一编号计数；同一事件的多张照片合并在该事件行内，不重复计入附件数。</p>
                <div v-if="!scopeEvents.length" class="gap">
                  数据缺口：本期未发现异常事件。影响：无，属正常零事件情形，按「发现事件数 0」如实出具（不退化为空章节）。
                </div>
                <div v-else-if="unclosedEvents.length" class="gap">
                  数据缺口：{{ unclosedEvents.length }} 个事件在数据截止时尚未销号（{{ unclosedEvents.map(e => e.id).join('、') }}）。
                  影响：处置结论待补，报告注明「处置中」，销号后出补正稿。
                </div>
              </template>

              <template v-if="c.key === 'attach'">
                <p v-for="a in scopeAchs" :key="'at-' + a.id">
                  附件 {{ a.id }}（{{ a.version }}）{{ a.name }}：质量 {{ dictLabel('quality', a.quality) }}，归档状态
                  {{ dictLabel('archiveStatus', a.archive) }}；采集 {{ fmtDateTime(a.collectAt) }}，平台接收 {{ fmtDateTime(a.receiveAt) }}。
                </p>
                <div v-if="!scopeAchs.length" class="gap">
                  数据缺口：附件索引为空。影响：报告无法附具证据文件，须补齐成果后再出具。
                </div>
                <p v-if="remark" class="sw-sub">说明：{{ remark }}</p>
              </template>
            </div>
          </div>

          <div class="pi-report-src">
            <div class="sw-strong" style="margin-bottom: 6px">对应数据来源</div>
            <div v-for="s in sourceLines" :key="'src-' + s.key" class="line">
              <b>{{ s.no }} {{ s.title }}</b> ← {{ s.count }} {{ s.unit }}
              <div class="muted">
                {{ s.ids.length ? s.ids.slice(0, 3).join('、') + (s.ids.length > 3 ? ' 等 ' + s.ids.length + ' 条' : '') : '本期无数据' }}
              </div>
            </div>
            <div class="sw-note" style="margin-top: 8px">来源编号可逐条追溯任务、事件与成果版本；同一事件多张照片合并为一行，不重复计数。</div>
          </div>
        </div>
      </div>

      <!-- 版本与用章 -->
      <div class="sw-panel">
        <div class="sw-panel-head">
          <div class="t">版本与用章</div>
          <div class="sp"></div>
          <span class="muted">草稿 → 已生成 → 已盖章 → 已报送；编辑 / 审核 / 用章 / 报送按岗位分别控制</span>
        </div>
        <div class="sw-split two">
          <div class="sw-timeline">
            <div v-for="(v, i) in flow" :key="'fl-' + i" class="sw-tl-item" :class="{ done: v.status !== 'draft' }">
              <div class="h">
                <b>{{ dictLabel('reportStatus', v.status) }}</b> · {{ v.version }} · {{ fmtDateTime(v.at) }}
                <span class="muted" style="margin-left: 6px">{{ v.by }}</span>
              </div>
              <div class="n">{{ v.note }}</div>
            </div>
            <div v-if="!flow.length" class="sw-empty">尚未生成版本：先核对参数并一键生成，系统固定版次与数据快照。</div>
          </div>
          <div>
            <div class="sw-field-grid two">
              <div class="sw-field"><div class="label">报告号</div><div class="val sw-mono">{{ reportNo }}</div></div>
              <div class="sw-field"><div class="label">版次</div><div class="val">{{ versionText }}</div></div>
              <div class="sw-field"><div class="label">数据快照</div><div class="val sw-mono">{{ snapshotNo }}</div></div>
              <div class="sw-field"><div class="label">生成时间（平台）</div><div class="val">{{ generatedText }}</div></div>
              <div class="sw-field">
                <div class="label">用章登记</div>
                <div class="val">{{ sealInfo ? sealInfo.file : '未登记' }}</div>
              </div>
              <div class="sw-field">
                <div class="label">报送记录</div>
                <div class="val">
                  <div v-if="!submitLog.length">未报送</div>
                  <div v-for="(s, i) in submitLog" :key="'sb-' + i" class="rep-log">
                    <span>
                      {{ s.unit }} · {{ channelLabel(s.channel) }} · {{ fmtDateTime(s.at) }} ·
                      <b :class="{ 'rep-fail': s.status === 'fail' }">{{ s.result }}</b>
                      <template v-if="s.receipt"> · 回执 {{ s.receipt }}</template>
                    </span>
                    <el-button v-if="s.status === 'fail'" link type="primary" size="small" @click="retrySubmit(s)">对原版重试</el-button>
                  </div>
                </div>
              </div>
            </div>
            <div class="sw-actions">
              <el-tooltip :disabled="can('report.edit')" :content="permTip('report.edit')" placement="top">
                <span>
                  <el-button size="small" :disabled="!can('report.edit') || !canEdit" @click="openEdit">编辑结论</el-button>
                </span>
              </el-tooltip>
              <el-tooltip :disabled="can('report.review')" :content="permTip('report.review')" placement="top">
                <span>
                  <el-button size="small" type="primary" plain :disabled="!can('report.review') || statusRef !== 'generated' || reviewed" @click="reviewReport">审核通过</el-button>
                </span>
              </el-tooltip>
              <el-tooltip :disabled="can('report.seal')" :content="permTip('report.seal')" placement="top">
                <span>
                  <el-button size="small" type="warning" plain :disabled="!can('report.seal') || statusRef !== 'generated' || !reviewed" @click="openSeal">登记盖章</el-button>
                </span>
              </el-tooltip>
              <el-tooltip :disabled="can('report.submit')" :content="permTip('report.submit')" placement="top">
                <span>
                  <el-button size="small" type="success" plain :disabled="!can('report.submit') || statusRef !== 'sealed'" @click="openSubmit">报送</el-button>
                </span>
              </el-tooltip>
              <el-tooltip :disabled="can('report.export')" :content="permTip('report.export')" placement="top">
                <span>
                  <el-button size="small" :disabled="!can('report.export') || statusRef === 'draft'" @click="doExport">导出</el-button>
                </span>
              </el-tooltip>
              <el-select v-model="exportFmt" size="small" style="width: 96px">
                <el-option label="PDF" value="pdf" />
                <el-option label="DOCX" value="docx" />
              </el-select>
            </div>
            <div class="sw-note" style="margin-top: 8px">
              当前岗位「{{ roleName }}」无对应权限时按钮置灰并提示所需岗位，报告全文、数据快照与源记录仍可见，不隐藏数据本身。
            </div>
            <div v-if="sealInfo" class="sw-note">
              用章单位 {{ sealInfo.unit }} · {{ fmtDateTime(sealInfo.at) }} · 签章回执 {{ sealInfo.receipt }}。
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 数据快照与源记录抽屉 -->
    <el-drawer v-model="detailOpen" :size="'1000px'" :title="(current ? current.id : reportNo) + ' · 数据快照与源记录'">
      <div class="pi-hero sw-panel">
        <div class="pi-hero-cell"><div class="k">报告号</div><div class="v sw-mono">{{ reportNo }}</div></div>
        <div class="pi-hero-cell"><div class="k">版次</div><div class="v">{{ versionText }}</div></div>
        <div class="pi-hero-cell"><div class="k">数据快照</div><div class="v sw-mono">{{ snapshotNo }}</div></div>
        <div class="pi-hero-cell"><div class="k">数据截止（采集）</div><div class="v">{{ dtText(p.cutoffAt) }}</div></div>
        <div class="pi-hero-cell"><div class="k">生成时间（平台）</div><div class="v">{{ generatedText }}</div></div>
        <div class="pi-hero-cell"><div class="k">引用成果版本</div><div class="v">{{ achVersions }} 个</div></div>
      </div>
      <div class="pi-hero-note">
        数据截止取出具时固定的快照时间；下表逐条列出采集时间与平台接收时间，接收晚于截止时间的不计入本期。
      </div>
      <el-tabs v-model="detailTab" class="sw-detail-tabs">
        <el-tab-pane :label="'纳入任务(' + scopeTasks.length + ')'" name="task">
          <el-table :data="scopeTasks" size="small" height="320">
            <el-table-column prop="id" label="任务号" width="150">
              <template #default="{ row }"><span class="sw-mono">{{ row.id }}</span></template>
            </el-table-column>
            <el-table-column label="来源计划" min-width="190">
              <template #default="{ row }">{{ planName(row.planId) }}（{{ row.planVersion }}）</template>
            </el-table-column>
            <el-table-column label="作业日期" width="104">
              <template #default="{ row }">{{ fmtDate(row.workDate) }}</template>
            </el-table-column>
            <el-table-column label="责任人" width="90" prop="owner" />
            <el-table-column label="状态" width="88">
              <template #default="{ row }">{{ dictLabel('taskStatus', row.status) }}</template>
            </el-table-column>
            <template #empty><div class="sw-empty">尚未选择任务范围。</div></template>
          </el-table>
        </el-tab-pane>
        <el-tab-pane :label="'异常事件(' + scopeEvents.length + ')'" name="event">
          <el-table :data="scopeEvents" size="small" height="320">
            <el-table-column prop="id" label="事件编号" width="146">
              <template #default="{ row }"><span class="sw-mono">{{ row.id }}</span></template>
            </el-table-column>
            <el-table-column label="对象 / 里程" min-width="180">
              <template #default="{ row }">{{ objectLabel(row) }}</template>
            </el-table-column>
            <el-table-column label="发现（采集）" width="146">
              <template #default="{ row }">{{ fmtDateTime(row.foundAt) }}</template>
            </el-table-column>
            <el-table-column label="平台接收" width="146">
              <template #default="{ row }">{{ fmtDateTime(row.receivedAt) }}</template>
            </el-table-column>
            <el-table-column label="状态" width="92">
              <template #default="{ row }">{{ dictLabel('eventStatus', row.status) }}</template>
            </el-table-column>
            <template #empty><div class="sw-empty">本期未发现异常事件。</div></template>
          </el-table>
        </el-tab-pane>
        <el-tab-pane :label="'成果(' + scopeAchs.length + ')'" name="ach">
          <el-table :data="scopeAchs" size="small" height="320">
            <el-table-column prop="id" label="成果编号" width="146">
              <template #default="{ row }"><span class="sw-mono">{{ row.id }}</span></template>
            </el-table-column>
            <el-table-column label="名称 / 版本" min-width="200">
              <template #default="{ row }">{{ row.name }}（{{ row.version }}）</template>
            </el-table-column>
            <el-table-column label="采集时间" width="146">
              <template #default="{ row }">{{ fmtDateTime(row.collectAt) }}</template>
            </el-table-column>
            <el-table-column label="平台接收" width="146">
              <template #default="{ row }">{{ fmtDateTime(row.receiveAt) }}</template>
            </el-table-column>
            <el-table-column label="接收滞后 / 是否纳入" width="160">
              <template #default="{ row }">
                <div>{{ lagText(row) }}</div>
                <div class="muted">{{ isIncluded(row) ? '已纳入本期' : '截止后接收，未纳入' }}</div>
              </template>
            </el-table-column>
            <template #empty><div class="sw-empty">本期暂无已接收成果。</div></template>
          </el-table>
        </el-tab-pane>
        <el-tab-pane :label="'待补材料(' + pendingItems.length + ')'" name="pending">
          <div v-if="!pendingItems.length" class="sw-empty">没有待补材料。</div>
          <div v-for="a in pendingItems" :key="'pd-' + a.id" class="pi-file-row">
            <span class="nm">{{ a.id }} · {{ a.name }}（{{ a.version }}）</span>
            <el-tag size="small" type="warning" effect="light">{{ a.metaMissing.length ? '缺 ' + a.metaMissing.join('、') : dictLabel('quality', a.quality) }}</el-tag>
          </div>
          <div class="sw-note">待补材料不计入附件索引，也不从报告中删除；补齐后重新生成补正稿。</div>
        </el-tab-pane>
      </el-tabs>
    </el-drawer>

    <!-- 编辑结论 -->
    <el-dialog v-model="editOpen" title="编辑结论与说明" width="620px">
      <el-form label-width="92px" size="small">
        <el-form-item label="编制结论">
          <el-input v-model="conclusion" type="textarea" :rows="4" placeholder="对本期巡查总体情况、主要问题与建议的结论" />
        </el-form-item>
        <el-form-item label="补充说明">
          <el-input v-model="remark" type="textarea" :rows="3" placeholder="口径说明、跨航段说明、待补材料影响等" />
        </el-form-item>
      </el-form>
      <div class="sw-note">系统汇总项（任务数、事件数、成果版本）不可直接改写；如需更正，修订源记录后重新生成，旧稿按版次保留。</div>
      <template #footer>
        <el-button size="small" @click="editOpen = false">取消</el-button>
        <el-button size="small" type="primary" @click="saveEdit">保存</el-button>
      </template>
    </el-dialog>

    <!-- 登记用章 -->
    <el-dialog v-model="sealOpen" title="登记盖章" width="560px">
      <el-form label-width="96px" size="small">
        <el-form-item label="报告">
          <span class="sw-strong">{{ reportNo }} · {{ versionText }}</span>
        </el-form-item>
        <el-form-item label="已签章文件" required>
          <el-input v-model="sealForm.file" placeholder="如：RPT-2026-12-002-V1-盖章件.pdf" />
        </el-form-item>
        <el-form-item label="用章单位" required>
          <el-select v-model="sealForm.unit" style="width: 100%">
            <el-option v-for="u in RECEIVERS" :key="'su-' + u" :label="u" :value="u" />
          </el-select>
        </el-form-item>
        <el-form-item label="用章时间">
          <el-date-picker v-model="sealForm.at" type="datetime" style="width: 100%" />
        </el-form-item>
      </el-form>
      <div class="sw-note">线上签章按已确认接口接入，回执号自动登记；未拿到签章回执时不得转为「已盖章」。</div>
      <template #footer>
        <el-button size="small" @click="sealOpen = false">取消</el-button>
        <el-button size="small" type="primary" @click="submitSeal">确认登记</el-button>
      </template>
    </el-dialog>

    <!-- 报送 -->
    <el-dialog v-model="submitOpen" title="报送报告" width="560px">
      <el-form label-width="96px" size="small">
        <el-form-item label="正式文件">
          <span>{{ sealInfo ? sealInfo.file : '未登记盖章文件' }}</span>
        </el-form-item>
        <el-form-item label="接收单位" required>
          <el-select v-model="submitForm.unit" style="width: 100%">
            <el-option v-for="u in RECEIVERS" :key="'ru-' + u" :label="u" :value="u" />
          </el-select>
        </el-form-item>
        <el-form-item label="报送渠道" required>
          <el-select v-model="submitForm.channel" style="width: 100%">
            <el-option v-for="c in SUBMIT_CHANNELS" :key="c.value" :label="c.label" :value="c.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="发送结果">
          <el-select v-model="submitForm.result" style="width: 100%">
            <el-option label="发送成功" value="ok" />
            <el-option label="发送失败（演示，可对原版重试）" value="fail" />
          </el-select>
        </el-form-item>
        <el-form-item v-if="submitForm.channel === 'manual' || submitForm.result === 'ok'" label="回执编号">
          <el-input
            v-model="submitForm.receipt"
            :placeholder="submitForm.channel === 'manual' ? '线下渠道必填人工回执号' : '接口回执号，留空自动登记'"
          />
        </el-form-item>
        <el-form-item v-if="submitForm.retryOf" label="重试说明">
          <span class="sw-note" style="margin: 0">对原版 {{ versionText }} 重试：版次、数据快照与正式文件不变，不生成新版本。</span>
        </el-form-item>
      </el-form>
      <div class="sw-note">仅报送已盖章版本；发送失败即记录失败结果，可对原版重试；线下渠道需登记人工回执号后方可记为已送达。</div>
      <template #footer>
        <el-button size="small" @click="submitOpen = false">取消</el-button>
        <el-button size="small" type="primary" @click="submitReport">确认报送</el-button>
      </template>
    </el-dialog>
  </div>
</template>
<script setup>
// ===== 依赖：公共数据层 + 本页私有的模板/出具记录 =====
import { computed, onBeforeUnmount, ref } from 'vue'
import { ElMessage } from 'element-plus'
import {
  SAMPLE_TAG, fmtDate, fmtDateTime, ROLES, hasPerm, permTip,
  dictOptions, dictLabel, dictTone, SEGMENTS, segName, segShort, objectById, planName,
  TASK_ROWS, EVENT_ROWS, ACHIEVEMENT_ROWS, REPORT_ROWS
} from '../mock/patrol-common.js'
import {
  CHAPTER_LIB, REPORT_TEMPLATES, REPORT_PERIODS, RECEIVERS, SUBMIT_CHANNELS,
  GEN_STEPS, REPORT_FIXES, DEFAULT_FIX, EVENT_EVIDENCE
} from '../mock/patrol-report.js'

// ===== 岗位与权限：无权限只置灰，数据不隐藏 =====
const role = ref('reportEditor')
const roleName = computed(() => (ROLES.find((r) => r.value === role.value) || {}).label || '')
const can = (perm) => hasPerm(role.value, perm)

// ===== 报告台账 =====
const rows = ref(REPORT_ROWS.map((r) => ({ ...r, taskIds: [...r.taskIds] })))
const view = ref('ledger')
const fStatus = ref('')
const fSeg = ref('')
const fPeriod = ref('')
const kw = ref('')
const kpiFilter = ref('')

const fixOf = (id) => REPORT_FIXES[id] || DEFAULT_FIX
const tplLabel = (tpl) => (REPORT_TEMPLATES.find((t) => t.value === tpl) || {}).label || tpl
const cutoffOf = (row) => fixOf(row.id).cutoffAt

// 口径归集：任务 → 事件 / 成果，均按任务号关联（事件按唯一编号计数）
const scopeOf = (taskIds) => {
  const tasks = TASK_ROWS.filter((t) => taskIds.includes(t.id))
  return {
    tasks,
    events: EVENT_ROWS.filter((e) => taskIds.includes(e.taskId)),
    achs: ACHIEVEMENT_ROWS.filter((a) => taskIds.includes(a.taskId))
  }
}
const countEvents = (row) => scopeOf(row.taskIds).events.length
const countAchs = (row) => scopeOf(row.taskIds).achs.length

const ts = (v) => (v == null ? 0 : v instanceof Date ? v.getTime() : Number(v))
const dtText = (v) => (ts(v) ? fmtDateTime(ts(v)) : '—')
const lagMin = (a) => Math.max(0, Math.round((a.receiveAt - a.collectAt) / 60000))
const lagText = (a) => {
  const m = lagMin(a)
  return m >= 60 ? Math.floor(m / 60) + ' 小时 ' + (m % 60) + ' 分钟' : m + ' 分钟'
}

// 快照同步判定：写明依据（截止前后接收、接收滞后），不停留在状态词
const syncOf = (row) => {
  if (!row.generatedAt) return { status: '', basis: '尚未生成，无数据快照可判定' }
  const achs = scopeOf(row.taskIds).achs
  const cutoff = cutoffOf(row)
  if (!achs.length) return { status: 'partial', basis: '本期无已接收成果，快照仅含任务与事件台账' }
  const late = achs.filter((a) => a.receiveAt > cutoff)
  const slow = achs.filter((a) => lagMin(a) > 30)
  if (late.length) {
    return {
      status: 'partial',
      basis: '成果 ' + achs.length + ' 件中 ' + late.length + ' 件晚于数据截止接收（最晚 '
        + fmtDateTime(Math.max(...late.map((a) => a.receiveAt))) + '），未纳入本期快照'
    }
  }
  if (slow.length) {
    return { status: 'weak', basis: '均在截止前接收，但 ' + slow.length + ' 件从采集到接收超过 30 分钟' }
  }
  return {
    status: 'synced',
    basis: achs.length + ' 件成果均早于截止接收，采集到接收最长 ' + Math.max(...achs.map(lagMin)) + ' 分钟'
  }
}

const kpis = computed(() => {
  const by = (s) => rows.value.filter((r) => r.status === s).length
  return [
    { key: '', label: '报告总数', value: rows.value.length, foot: '覆盖 ' + new Set(rows.value.map((r) => r.segId)).size + ' 个航段 · 含历史版次', tone: 'info' },
    { key: 'draft', label: '草稿待编制', value: by('draft'), foot: '未固定快照，可调整范围', tone: 'mute' },
    { key: 'generated', label: '已生成待审核', value: by('generated'), foot: '结论可编辑，汇总项只读', tone: 'warn' },
    { key: 'sealed', label: '已盖章待报送', value: by('sealed'), foot: '用章文件与回执已登记', tone: 'ok' },
    { key: 'submitted', label: '已报送', value: by('submitted'), foot: '含已收回执的报告', tone: 'info' }
  ]
})
const toggleKpi = (key) => { kpiFilter.value = kpiFilter.value === key ? '' : key }
const resetFilter = () => {
  fStatus.value = ''
  fSeg.value = ''
  fPeriod.value = ''
  kw.value = ''
  kpiFilter.value = ''
}
const issuedCount = computed(() => rows.value.filter((r) => r.status !== 'draft').length)
const filtered = computed(() => rows.value.filter((r) => {
  if (fStatus.value && r.status !== fStatus.value) return false
  if (fSeg.value && r.segId !== fSeg.value) return false
  if (fPeriod.value && r.period !== fPeriod.value) return false
  if (kpiFilter.value && r.status !== kpiFilter.value) return false
  if (kw.value) {
    const key = kw.value.trim().toLowerCase()
    if (!((r.id + ' ' + r.title + ' ' + r.editor + ' ' + r.receiver).toLowerCase().includes(key))) return false
  }
  return true
}))

const reload = () => {
  rows.value = REPORT_ROWS.map((r) => ({ ...r, taskIds: [...r.taskIds] }))
  ElMessage.success('报告台账已刷新（示例数据，未发起网络请求）')
}

// ===== 生成工作台：参数、范围、版本 =====
const current = ref(null)
const statusRef = ref('draft')
const reviewed = ref(false)
const sealInfo = ref(null)
const submitLog = ref([])
const liveFlow = ref([])
const snapRef = ref('')
const localGeneratedAt = ref(null)
const baseline = ref('')
const conclusion = ref('')
const remark = ref('')
const activeChapter = ref('overview')
const exportFmt = ref('pdf')

const defaultCutoff = () => new Date(fixOf('RPT-2026-12-001').cutoffAt)
const defaultTasks = (segId) => TASK_ROWS.filter((t) => t.segId === segId && t.status !== 'draft').map((t) => t.id)
const p = ref({ tpl: 'monthly', period: '2026-12', cutoffAt: defaultCutoff(), segId: 'SG-XH-01', taskIds: defaultTasks('SG-XH-01') })

const locked = computed(() => statusRef.value === 'sealed' || statusRef.value === 'submitted')
const canEdit = computed(() => statusRef.value === 'draft' || statusRef.value === 'generated')
const tplInfo = computed(() => REPORT_TEMPLATES.find((t) => t.value === p.value.tpl) || REPORT_TEMPLATES[0])
const periodLabel = computed(() => (REPORT_PERIODS.find((o) => o.value === p.value.period) || {}).label || p.value.period)

const scope = computed(() => scopeOf(p.value.taskIds))
const scopeTasks = computed(() => scope.value.tasks)
const scopeEvents = computed(() => scope.value.events)
const scopeAchs = computed(() => scope.value.achs)
const scopeEmpty = computed(() => scopeTasks.value.length === 0)
const recordCount = computed(() => scopeTasks.value.reduce((s, t) => s + t.checkedCount, 0))
const pendingItems = computed(() => scopeAchs.value.filter((a) => (a.metaMissing && a.metaMissing.length) || a.quality === 'fail'))
const cutoffTs = computed(() => ts(p.value.cutoffAt))
const isIncluded = (a) => a.receiveAt <= cutoffTs.value
const achVersions = computed(() => scopeAchs.value.length)
const executedCount = computed(() => scopeTasks.value.filter((t) => t.status === 'done').length)
const foundCount = computed(() => scopeEvents.value.length)
const closedCount = computed(() => scopeEvents.value.filter((e) => e.status === 'closed').length)
const unclosedEvents = computed(() => scopeEvents.value.filter((e) => e.status !== 'closed'))
const closedEvents = computed(() => scopeEvents.value.filter((e) => e.status === 'closed'))
// 现场记录：已回传来源采集编号（移动端有记录回传）的任务条数
const recordRows = computed(() => scopeTasks.value.filter((t) => t.sourceCollectNo))
const expandFound = ref(false)
const expandClosed = ref(false)
const statusTone = computed(() => dictTone('reportStatus', statusRef.value))
const photoCountOf = (id) => EVENT_EVIDENCE[id] || 0
const channelLabel = (v) => (SUBMIT_CHANNELS.find((c) => c.value === v) || {}).label || v
const routeTasks = computed(() => scopeTasks.value.filter((t) => t.actualStart))
const foreignTasks = computed(() => scopeTasks.value.filter((t) => t.segId !== p.value.segId))
const objectLabel = (e) => {
  const o = objectById(e.objectId)
  return (o ? o.name : '未登记对象') + ' · ' + e.mile
}
const taskOptions = computed(() => TASK_ROWS.filter((t) => t.status !== 'draft'
  && (!p.value.segId || t.segId === p.value.segId || p.value.taskIds.includes(t.id))))

const reportNo = computed(() => (current.value ? current.value.id
  : 'RPT-' + p.value.period + '-' + String(rows.value.length + 1).padStart(3, '0')))
const versionText = computed(() => {
  if (current.value) return current.value.version
  return statusRef.value === 'draft' ? 'V0（草稿）' : 'V1'
})
const snapshotNo = computed(() => snapRef.value || (current.value ? fixOf(current.value.id).snapshotNo : '—'))
const generatedAt = computed(() => (current.value ? current.value.generatedAt : localGeneratedAt.value))
const generatedText = computed(() => (generatedAt.value ? fmtDateTime(generatedAt.value) : '未生成'))
const flow = computed(() => {
  const base = current.value ? fixOf(current.value.id).versions : []
  return [...base, ...liveFlow.value]
})
const sig = computed(() => JSON.stringify([
  p.value.tpl, p.value.period, p.value.segId, [...p.value.taskIds].sort(), ts(p.value.cutoffAt)
]))
const dirty = computed(() => genDone.value && baseline.value !== '' && baseline.value !== sig.value)

// 章节取数：模板决定章节集合，条数随任务范围实时变化
const chapters = computed(() => CHAPTER_LIB.filter((c) => tplInfo.value.sections.includes(c.key)).map((c) => {
  let count = 0
  let unit = '条'
  if (c.key === 'overview') { count = scopeTasks.value.length; unit = '项任务' }
  else if (c.key === 'route') { count = routeTasks.value.length; unit = '条轨迹' }
  else if (c.key === 'inspect') { count = recordCount.value; unit = '条记录' }
  else if (c.key === 'event') { count = scopeEvents.value.length; unit = '个事件' }
  else { count = scopeAchs.value.length; unit = '件附件' }
  return { ...c, count, unit, gap: count === 0 }
}))
const sourceLines = computed(() => chapters.value.map((c) => {
  let ids = []
  if (c.key === 'overview') ids = scopeTasks.value.map((t) => t.id)
  else if (c.key === 'route') ids = routeTasks.value.map((t) => t.id + ' 轨迹')
  else if (c.key === 'inspect') ids = scopeAchs.value.map((a) => a.id + ' ' + a.version)
  else if (c.key === 'event') ids = scopeEvents.value.map((e) => e.id)
  else ids = scopeAchs.value.map((a) => a.id + ' ' + a.version)
  return { ...c, ids }
}))

const segNamesText = computed(() => [...new Set(scopeTasks.value.map((t) => segName(t.segId)))].join('、') || '—')
const dateRangeText = computed(() => {
  const days = scopeTasks.value.map((t) => t.workDate)
  return days.length ? fmtDate(Math.min(...days)) + ' 至 ' + fmtDate(Math.max(...days)) : '—'
})
const teamText = computed(() => [...new Set(scopeTasks.value.map((t) => t.team))].join('、') || '—')
const paperTitle = computed(() => (current.value ? current.value.title
  : p.value.period.replace('-', ' 年 ') + ' 月 ' + segShort(p.value.segId) + '巡查报告'))
const paperSub = computed(() => '报告号 ' + reportNo.value + ' · 版次 ' + versionText.value
  + ' · 数据截止 ' + dtText(p.value.cutoffAt) + ' · 生成 ' + generatedText.value)

// ===== 一键生成：分步进度 + 固定快照与引用版本 =====
const pct = ref(0)
const generating = ref(false)
const genDone = ref(false)
const stepIdx = ref(0)
let timer = null
const clearTimer = () => { if (timer) { clearInterval(timer); timer = null } }

const pushFlow = (status, note) => {
  const v = versionText.value
  liveFlow.value.push({ version: v, status, at: Date.now(), by: roleName.value, note })
}
const syncRow = () => {
  if (!current.value) return
  const row = rows.value.find((r) => r.id === current.value.id)
  if (!row) return
  row.status = statusRef.value
  row.sealedAt = statusRef.value === 'sealed' ? Date.now() : row.sealedAt
  row.submittedAt = statusRef.value === 'submitted' ? Date.now() : row.submittedAt
  if (statusRef.value !== 'draft') row.generatedAt = row.generatedAt || Date.now()
  current.value = { ...row, taskIds: [...row.taskIds] }
}

const finishGenerate = () => {
  const at = Date.now()
  const genId = reportNo.value
  if (!current.value) {
    // 工作台新建的报告在生成时落到台账，版次从 V0 升为 V1，保留草稿阶段的可追溯性
    rows.value.push({
      id: genId, title: paperTitle.value, period: p.value.period, segId: p.value.segId,
      version: 'V1', status: 'generated', generatedAt: at, sealedAt: null, submittedAt: null,
      taskIds: [...p.value.taskIds], editor: roleName.value, reviewer: '', sealer: '', receiver: ''
    })
    current.value = { ...rows.value[rows.value.length - 1], taskIds: [...p.value.taskIds] }
    localGeneratedAt.value = at
  }
  if (current.value.version === 'V0') {
    current.value.version = 'V1'
    const v0row = rows.value.find((r) => r.id === current.value.id)
    if (v0row) v0row.version = 'V1'
  }
  const fixSnap = current.value ? fixOf(current.value.id).snapshotNo : '—'
  if (fixSnap === '—') snapRef.value = 'SN-' + p.value.period.replace('-', '') + '-' + String(scopeTasks.value.length + scopeAchs.value.length).padStart(2, '0')
  statusRef.value = 'generated'
  reviewed.value = false
  baseline.value = sig.value
  pushFlow('generated', '固定数据快照 ' + snapshotNo.value + '，引用任务 ' + scopeTasks.value.length
    + ' 项、事件 ' + scopeEvents.value.length + ' 个、成果 ' + scopeAchs.value.length + ' 件')
  syncRow()
  ElMessage.success('报告已生成：引用任务 ' + scopeTasks.value.length + ' 项 · 事件 ' + scopeEvents.value.length
    + ' 个 · 成果 ' + scopeAchs.value.length + ' 件，快照 ' + snapshotNo.value)
}

const startGenerate = () => {
  if (!can('report.generate')) return ElMessage.warning(permTip('report.generate'))
  if (scopeEmpty.value) return ElMessage.warning('报告范围为空：请先选择航道段与任务范围')
  clearTimer()
  generating.value = true
  genDone.value = false
  pct.value = 0
  stepIdx.value = 1
  timer = setInterval(() => {
    const next = Math.min(100, pct.value + 7 + Math.round(Math.random() * 6))
    pct.value = next
    stepIdx.value = next < 45 ? 1 : next < 85 ? 2 : 3
    if (next >= 100) {
      clearTimer()
      generating.value = false
      genDone.value = true
      finishGenerate()
    }
  }, 240)
}

// ===== 打开 / 新建 / 导出 =====
const openReport = (row) => {
  clearTimer()
  const fix = fixOf(row.id)
  current.value = { ...row, taskIds: [...row.taskIds] }
  statusRef.value = row.status
  reviewed.value = row.status === 'sealed' || row.status === 'submitted'
  sealInfo.value = fix.seal ? { ...fix.seal } : null
  submitLog.value = (fix.submits || []).map((s) => ({ ...s }))
  liveFlow.value = []
  snapRef.value = fix.snapshotNo !== '—' ? fix.snapshotNo : ''
  localGeneratedAt.value = row.generatedAt
  p.value = { tpl: fix.template, period: row.period, cutoffAt: new Date(fix.cutoffAt), segId: row.segId, taskIds: [...row.taskIds] }
  baseline.value = sig.value
  genDone.value = !!row.generatedAt
  pct.value = row.generatedAt ? 100 : 0
  stepIdx.value = row.generatedAt ? 3 : 0
  conclusion.value = ''
  remark.value = ''
  expandFound.value = false
  expandClosed.value = false
  activeChapter.value = 'overview'
  view.value = 'studio'
}
const startNew = () => {
  clearTimer()
  current.value = null
  statusRef.value = 'draft'
  reviewed.value = false
  sealInfo.value = null
  submitLog.value = []
  liveFlow.value = []
  snapRef.value = ''
  localGeneratedAt.value = null
  genDone.value = false
  generating.value = false
  pct.value = 0
  stepIdx.value = 0
  baseline.value = ''
  conclusion.value = ''
  remark.value = ''
  p.value = { tpl: 'monthly', period: '2026-12', cutoffAt: defaultCutoff(), segId: 'SG-XH-01', taskIds: defaultTasks('SG-XH-01') }
  expandFound.value = false
  expandClosed.value = false
  view.value = 'studio'
  ElMessage.success('已新建报告草稿：核对参数后一键生成')
}
const exportRow = (row) => {
  if (!can('report.export')) return ElMessage.warning(permTip('report.export'))
  if (row.status === 'draft') return ElMessage.warning('草稿尚未生成正文，不能导出正式文件')
  ElMessage.success('已导出 ' + row.id + ' · ' + row.version + '（' + exportFmt.value.toUpperCase() + '，演示环境不产生真实文件）')
}

// ===== 编辑结论 / 审核 / 用章 / 报送 =====
const editOpen = ref(false)
const sealOpen = ref(false)
const submitOpen = ref(false)
const sealForm = ref({ file: '', unit: RECEIVERS[0], at: new Date() })
const submitForm = ref({ unit: RECEIVERS[0], channel: 'exchange', result: 'ok', receipt: '', retryOf: null })

const openEdit = () => {
  if (!can('report.edit')) return ElMessage.warning(permTip('report.edit'))
  if (!canEdit.value) return ElMessage.warning('报告已盖章或已报送，正文只读；更正须出补正稿')
  editOpen.value = true
}
const saveEdit = () => {
  editOpen.value = false
  ElMessage.success('编制结论与说明已保存；系统汇总项仍按台账归集，不可直接改写')
}
const reviewReport = () => {
  if (!can('report.review')) return ElMessage.warning(permTip('report.review'))
  if (statusRef.value !== 'generated') return ElMessage.warning('仅「已生成」报告可审核')
  if (reviewed.value) return ElMessage.warning('本版次已审核通过，可直接登记用章')
  reviewed.value = true
  ElMessage.success('审核通过：可登记用章；审核意见不改变系统汇总数据')
}
const openSeal = () => {
  if (!can('report.seal')) return ElMessage.warning(permTip('report.seal'))
  if (statusRef.value !== 'generated') return ElMessage.warning('仅「已生成」报告可登记用章')
  if (!reviewed.value) return ElMessage.warning('须审核通过后登记用章')
  sealForm.value = { file: reportNo.value + '-' + versionText.value + '-盖章件.pdf', unit: RECEIVERS[0], at: new Date() }
  sealOpen.value = true
}
const submitSeal = () => {
  if (!sealForm.value.file.trim()) return ElMessage.warning('请填写已签章文件名')
  if (!sealForm.value.unit) return ElMessage.warning('请选择用章单位')
  sealInfo.value = {
    file: sealForm.value.file.trim(),
    unit: sealForm.value.unit,
    by: roleName.value,
    at: ts(sealForm.value.at) || Date.now(),
    receipt: 'YZ-DEMO-' + String(Date.now()).slice(-4)
  }
  statusRef.value = 'sealed'
  sealOpen.value = false
  pushFlow('sealed', '用章登记完成，签章回执 ' + sealInfo.value.receipt + '，用章单位 ' + sealInfo.value.unit)
  syncRow()
  ElMessage.success('用章登记完成，报告已盖章并固定版次')
}
const fillSubmit = (retryOf) => {
  if (!can('report.submit')) return ElMessage.warning(permTip('report.submit'))
  if (statusRef.value !== 'sealed') return ElMessage.warning('仅「已盖章」报告可报送；发送失败不改变盖章状态，可直接对原版重试')
  submitForm.value = {
    unit: retryOf ? retryOf.unit : ((current.value && current.value.receiver) || tplInfo.value.receiverHint || RECEIVERS[0]),
    channel: retryOf ? retryOf.channel : 'exchange',
    result: 'ok',
    receipt: '',
    retryOf: retryOf || null
  }
  submitOpen.value = true
}
const openSubmit = () => fillSubmit(null)
const retrySubmit = (rec) => fillSubmit(rec)
const submitReport = () => {
  if (!submitForm.value.unit) return ElMessage.warning('请选择接收单位')
  if (!submitForm.value.channel) return ElMessage.warning('请选择报送渠道')
  const manual = submitForm.value.channel === 'manual'
  if (submitForm.value.result === 'ok' && manual && !submitForm.value.receipt.trim())
    return ElMessage.warning('线下渠道须登记人工回执号，方可记为已送达')
  const at = Date.now()
  const label = channelLabel(submitForm.value.channel)
  const base = { unit: submitForm.value.unit, channel: submitForm.value.channel, at, by: roleName.value }
  if (submitForm.value.result === 'fail') {
    submitLog.value.unshift({ ...base, result: '发送失败（未送达）', status: 'fail', receipt: '' })
    submitOpen.value = false
    return ElMessage.error('已记录发送失败：版次、数据快照与正式文件不变，可对原版重试')
  }
  const result = manual ? '已人工送达' : submitForm.value.channel === 'online' ? '接口已接收' : '已发送，待收回执'
  const receipt = submitForm.value.receipt.trim() || 'HZ-DEMO-' + String(at).slice(-4)
  submitLog.value.unshift({ ...base, result, status: 'ok', receipt })
  statusRef.value = 'submitted'
  submitOpen.value = false
  pushFlow('submitted', '报送 ' + submitForm.value.unit + '（' + label + '），' + result
    + (submitForm.value.retryOf ? '（对原版重试，未生成新版本）' : ''))
  syncRow()
  ElMessage.success('已报送：' + submitForm.value.unit + '，' + label + '，' + result)
}
const doExport = () => {
  if (!can('report.export')) return ElMessage.warning(permTip('report.export'))
  if (statusRef.value === 'draft') return ElMessage.warning('草稿未生成正文，不能导出正式文件')
  ElMessage.success('已按 ' + exportFmt.value.toUpperCase() + ' 导出「' + paperTitle.value + '」（版式与模板一致，演示环境不产生真实文件）')
}

// ===== 明细抽屉 =====
const detailOpen = ref(false)
const detailTab = ref('ach')
const openDetail = (tab) => {
  detailTab.value = tab
  detailOpen.value = true
}

onBeforeUnmount(clearTimer)
</script>

<style scoped>
.sw-kpi { cursor: pointer; }
.sw-kpi.on { background: #f2f8ff; box-shadow: 0 0 0 2px #006fff inset; }
.pi-report-src .line { cursor: default; }
.pi-route-item { cursor: pointer; }
.pi-route-item.on { background: #eff6ff; border-radius: 3px; }
.pi-route-item.on .nm { color: #1845a0; font-weight: 700; }
.studio-grid { display: grid; grid-template-columns: 190px minmax(0, 1fr) 268px; gap: 12px; align-items: start; margin-top: 8px; }
.studio-grid .pi-paper { max-height: 660px; overflow: auto; }
.pi-paper .chapter.on h3 { background: #eef5ff; }
.gen-num { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 5px 2px; font-size: 12px; color: #5b6b80; border-bottom: 1px dashed #eef2f8; cursor: pointer; }
.gen-num:hover { color: #006fff; }
.gen-num b { font-size: 17px; color: #163a6b; font-variant-numeric: tabular-nums; margin-right: 2px; }
.gen-num .u { font-size: 11px; color: #8a99ad; }
.src-gap { color: #b07a00; margin-left: 4px; font-size: 12px; }
.gap { cursor: default; }
.sw-field .val { line-height: 1.7; }
.pi-report-bar { display: flex; align-items: center; flex-wrap: wrap; gap: 10px; margin: 8px 0 2px; padding: 8px 12px; background: #f7faff; border: 1px solid #e3ecfa; border-radius: 4px; }
.pi-report-bar .pb-item { display: inline-flex; align-items: center; gap: 6px; font-size: 12px; color: #5b6b80; }
.pi-report-bar .pb-item b { font-size: 13px; color: #163a6b; }
.pi-report-bar .sp { flex: 1 1 auto; }
.stat-link { color: #1845a0; cursor: pointer; border-bottom: 1px dashed #9db8e4; }
.stat-link em { font-style: normal; font-size: 11px; margin-left: 3px; color: #006fff; }
.stat-link:hover { color: #006fff; }
.ev-ids { margin: 4px 0 0; padding: 6px 10px; background: #f5f9ff; border-left: 3px solid #9db8e4; font-size: 12px; color: #33507a; line-height: 1.9; }
.ev-id { display: inline-block; margin-right: 10px; }
.rep-log { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 4px 0; border-bottom: 1px dashed #eef2f8; font-size: 12px; }
.rep-log .rep-fail { color: #c0382b; }
</style>

