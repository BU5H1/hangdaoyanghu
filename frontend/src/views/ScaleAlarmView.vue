<template>
  <div class="sw-page">
    <el-breadcrumb class="sw-crumb" separator="/">
      <el-breadcrumb-item>航道养护尺度动态管理</el-breadcrumb-item>
      <el-breadcrumb-item>航道养护尺度预警管理</el-breadcrumb-item>
      <el-breadcrumb-item>尺度预警监控</el-breadcrumb-item>
    </el-breadcrumb>

    <div class="sw-head">
      <div>
        <h1>尺度预警监控</h1>
        <p class="sub">按区域、航段、等级、指标、状态与发生时间监控预警；等级与比较结论由现行规则和已采用成果决定，页面不自行判定，适航结论仅展示航务部门确认记录。</p>
      </div>
      <div class="sp">
        <el-tag size="small" type="info" effect="plain">{{ SAMPLE_TAG }}</el-tag>
        <el-select v-model="role" size="small" style="width: 132px">
          <el-option v-for="r in ROLES" :key="r.value" :label="r.label" :value="r.value" />
        </el-select>
        <el-button size="small" @click="refresh">刷新</el-button>
        <el-button size="small" type="primary" plain @click="exportLedger">导出预警台账</el-button>
      </div>
    </div>

    <div class="sw-alarm-kpis">
      <div
        v-for="k in kpiCards"
        :key="k.key"
        class="sw-kpi sw-alarm-kpi"
        :class="[k.tone, { on: kpiOn(k.key) }]"
        @click="toggleKpi(k.key)"
      >
        <div class="k">{{ k.label }}<span class="hint">点击联动筛选</span></div>
        <div class="v">{{ k.value }}<span class="u">{{ k.unit }}</span></div>
        <div class="f">{{ k.foot }}</div>
      </div>
    </div>

    <div class="sw-panel sw-filter">
      <el-select v-model="fArea" size="small" placeholder="全部区域" clearable style="width: 130px">
        <el-option v-for="a in AREAS" :key="a.id" :label="a.name" :value="a.id" />
      </el-select>
      <el-select v-model="fChannel" size="small" placeholder="全部航道" clearable style="width: 158px">
        <el-option v-for="c in channelOptions" :key="c.id" :label="c.name" :value="c.id" />
      </el-select>
      <el-select v-model="fSegment" size="small" placeholder="全部航段" clearable style="width: 198px">
        <el-option v-for="s in segmentOptions" :key="s.id" :label="s.name + '（' + s.code + '）'" :value="s.id" />
      </el-select>
      <el-select v-model="fLevel" size="small" placeholder="全部等级" clearable style="width: 112px">
        <el-option v-for="o in levelOptions" :key="o.value" :label="o.label" :value="o.value" />
      </el-select>
      <el-select v-model="fIndicator" size="small" placeholder="全部指标" clearable style="width: 118px">
        <el-option v-for="o in indicatorOptions" :key="o.value" :label="o.label" :value="o.value" />
      </el-select>
      <el-select v-model="fStatus" size="small" style="width: 108px">
        <el-option label="活动预警" value="active" />
        <el-option label="已关闭" value="closed" />
        <el-option label="全部状态" value="all" />
      </el-select>
      <el-select v-model="fRange" size="small" style="width: 118px">
        <el-option label="发生时间不限" :value="0" />
        <el-option label="近 3 天" :value="3" />
        <el-option label="近 7 天" :value="7" />
        <el-option label="近 30 天" :value="30" />
      </el-select>
      <el-input v-model="fKeyword" size="small" placeholder="预警编号 / 航段 / 说明" clearable style="width: 190px" />
      <span class="muted">共 {{ filtered.length }} 条，{{ filteredActive }} 条活动中</span>
    </div>

    <div class="sw-alarm-grid">
      <div class="sw-panel">
        <div class="sw-panel-head">
          <span class="t">受影响里程与断面</span>
          <span class="sp muted">选中事件同步定位；红严重，橙较重，蓝一般，灰待判定</span>
        </div>
        <div class="sw-map">
          <SurveyMap
            v-if="mapReady"
            :markers="mapMarkers"
            :areas="mapAreas"
            height="380px"
            :legend="mapLegend"
            :center="mapView.center"
            :zoom="mapView.zoom"
            :fit="false"
            @pick="onMapPick"
            @tilefail="tilesOk = false"
            @tileok="tilesOk = true"
          />
          <div v-else class="empty">该航段缺少空间几何（演示降级），以里程范围代替地图定位</div>
        </div>
        <div class="sw-sub">
          {{ mapReady ? '点击图上标记或右侧预警卡片可切换选中事件。' : '缺少几何不影响里程、指标与证据展示。' }}
          <span v-if="!tilesOk">底图瓦片暂不可用，仅显示航段几何与标记。</span>
        </div>
      </div>

      <div class="sw-panel sw-alarm-list-panel">
        <div class="sw-panel-head">
          <span class="t">预警清单</span>
          <span class="sp muted">按最新发生时间排序</span>
        </div>
        <div v-if="filtered.length" class="sw-alarm-list">
          <div
            v-for="a in filtered"
            :key="a.id"
            class="sw-alarm-item"
            :class="{ picked: selected && a.id === selected.id, closed: a.status === 'closed' }"
            @click="pickRow(a)"
          >
            <div class="li-top">
              <span class="sw-level" :class="a.level">
                <span class="sw-dot" :class="toneOf(a.level)"></span>{{ levelLabel(a) }}
              </span>
              <span class="sw-mono li-id">{{ a.id }}</span>
              <span class="li-time">{{ fmtDateTime(a.updatedAt) }}</span>
            </div>
            <div class="li-seg">{{ segName(a.segmentId) }} · {{ a.mileLabel }}</div>
            <div class="li-meta">
              <span>{{ indicatorText(a.indicator) }}</span>
              <span class="sw-mono">{{ a.actual }} / {{ a.baseline }} m</span>
              <span>差值 {{ diffText(a.diff) }} m</span>
              <span>{{ unitName(a.unitId) }}</span>
            </div>
            <div class="li-foot">
              <el-tag v-if="a.taskId" size="small" type="success" effect="plain">已派单</el-tag>
              <el-tag v-else-if="a.status === 'active'" size="small" type="warning" effect="plain">未派单</el-tag>
              <el-tag v-if="a.status === 'closed'" size="small" type="info" effect="plain">已关闭</el-tag>
              <span class="muted">首次 {{ fmtDateTime(a.firstAt) }}</span>
            </div>
          </div>
        </div>
        <div v-else class="sw-empty">没有符合当前筛选条件的预警</div>
      </div>
    </div>

    <div v-if="!selected" class="sw-panel">
      <div class="sw-empty">请选择预警查看指标比对、事件通知与适航信息</div>
    </div>

    <div v-else class="sw-panel sw-alarm-detail">
      <div class="sw-alarm-detail-head">
        <div class="dh-top">
          <span class="sw-level" :class="selected.level">
            <span class="sw-dot" :class="toneOf(selected.level)"></span>{{ levelLabel(selected) }}
          </span>
          <span class="sw-strong dh-id">{{ selected.id }}</span>
          <span class="dh-seg">{{ segName(selected.segmentId) }} · {{ selected.mileLabel }}</span>
          <el-tag v-if="selected.status === 'closed'" size="small" type="info" effect="plain">已关闭</el-tag>
          <el-tag v-if="selected.taskId" size="small" type="success" effect="plain">处置任务 {{ selected.taskId }}</el-tag>
          <el-tag v-else-if="selected.status === 'active'" size="small" type="warning" effect="plain">未派单</el-tag>
        </div>
        <div class="dh-fields">
          <span><span class="label">时间</span>首次 {{ fmtDateTime(selected.firstAt) }} · 最近 {{ fmtDateTime(selected.updatedAt) }}</span>
          <span><span class="label">影响范围</span>{{ selected.mileLabel }}</span>
          <span><span class="label">责任单位</span>{{ unitName(selected.unitId) }}</span>
          <span><span class="label">监测指标</span>{{ indicatorText(selected.indicator) }}</span>
        </div>
      </div>

      <div v-if="selected.pendingReason" class="sw-banner warn">
        <span class="ico">!</span>
        <div>
          <div class="sw-strong">待判定原因</div>
          <div>{{ selected.pendingReason }}</div>
          <div class="sw-sub">页面不得据未判定的实测值推断等级，须先补齐规则或台账；待判定事件不输出通航结论。</div>
        </div>
      </div>

      <el-tabs v-model="detailTab" class="sw-detail-tabs" @tab-change="onTabChange">
        <el-tab-pane label="指标比对与证据" name="compare">
          <div class="sw-panel-head">
            <span class="t">指标比对</span>
            <span class="sp muted">差值 = 实际值 − 当前比较基线，负值表示低于基线；点击指标行展开证据</span>
          </div>
          <table class="sw-ind-table">
            <thead>
              <tr>
                <th style="width: 108px">指标</th>
                <th>实际值</th>
                <th>计划目标</th>
                <th>设计值</th>
                <th>维护值</th>
                <th>比较基线</th>
                <th>差值</th>
                <th style="width: 104px">等级</th>
                <th style="width: 30px"></th>
              </tr>
            </thead>
            <tbody>
              <template v-for="r in evidenceRows" :key="r.indicator">
                <tr class="sw-ind-row" :class="{ open: expanded === r.indicator, main: r.indicator === selected.indicator }" @click="toggleExpand(r.indicator)">
                  <td>
                    <span class="sw-strong">{{ evidenceRowLabel(r.indicator) }}</span>
                    <span v-if="r.indicator === selected.indicator" class="sw-mini-tag">命中指标</span>
                  </td>
                  <td class="sw-mono">{{ valueText(r.actual, r.unit) }}</td>
                  <td class="sw-mono" :class="{ 'sw-value-missing': r.plan == null }">{{ valueText(r.plan, r.unit) }}</td>
                  <td class="sw-mono" :class="{ 'sw-value-missing': r.design == null }">{{ valueText(r.design, r.unit) }}</td>
                  <td class="sw-mono">{{ valueText(r.maintain, r.unit) }}</td>
                  <td>
                    <span class="sw-mono">{{ valueText(r.baseline, r.unit) }}</span>
                    <div class="sw-sub">{{ baselineText(r.baselineType) }}</div>
                  </td>
                  <td class="sw-mono" :class="r.diff < 0 ? 'sw-diff-bad' : 'sw-diff-ok'">{{ diffText(r.diff) }} {{ r.unit }}</td>
                  <td><span class="sw-level" :class="rowLevel(r)"><span class="sw-dot" :class="rowTone(r)"></span>{{ rowLevelText(r) }}</span></td>
                  <td class="sw-expand">{{ expanded === r.indicator ? '−' : '+' }}</td>
                </tr>
                <tr v-if="expanded === r.indicator" class="sw-ind-detail">
                  <td colspan="9">
                    <div class="sw-evidence-grid">
                      <div><span class="label">控制断面</span><span class="val">{{ r.section || '—' }}</span></div>
                      <div><span class="label">浅点</span><span class="val">{{ r.shallow || '—' }}</span></div>
                      <div><span class="label">测次</span><span class="val">{{ r.surveyId ? r.surveyId + ' · ' + r.surveyText : (r.surveyText || '—') }}</span></div>
                      <div><span class="label">水位来源</span><span class="val">{{ r.waterSource || '—' }}</span></div>
                      <div><span class="label">规则版本</span><span class="val">{{ r.rule || '无适用规则' }}<span v-if="!r.effective && r.rule" class="sw-mini-tag">不参与定级</span></span></div>
                    </div>
                    <div v-if="r.missing" class="sw-note warn">缺项：{{ r.missing }}。可用结论：{{ r.conclusion || '仅保留实测依据，不判定等级。' }}</div>
                    <div v-else-if="r.conclusion" class="sw-note">{{ r.conclusion }}</div>
                  </td>
                </tr>
              </template>
            </tbody>
          </table>

          <div class="sw-banner info" style="margin-top: 10px">
            <span class="ico">i</span>
            <div>
              <div class="sw-strong">多指标依据与综合显示策略</div>
              <div>{{ evidence.composite }}</div>
              <div class="sw-sub">各指标保留自身规则与证据；综合等级不由页面自动取最高级，需技术确认后对外使用。</div>
            </div>
          </div>

          <div class="sw-panel-head" style="margin-top: 10px">
            <span class="t">趋势与数据截止</span>
            <span class="sp muted">横轴为时间，纵轴为实测值；断点表示缺测，不插值</span>
          </div>
          <div class="sw-chart" ref="trendEl"></div>
          <div class="sw-sub trend-note">
            数据截止 {{ fmtDateTime(selected.updatedAt) }} · 规则有效期 {{ ruleText(selected) }}
            <span v-if="selected.level === 'pending'"> · 等级未判定，趋势仅用于观察实测序列</span>
          </div>
          <div class="sw-field-grid three">
            <div class="sw-field"><span class="label">序列点数</span><span class="val">{{ trend.length }} 个测次</span></div>
            <div class="sw-field"><span class="label">最低实测</span><span class="val">{{ selected.actual }} m</span></div>
            <div class="sw-field"><span class="label">基线 / 设计</span><span class="val">{{ selected.baseline }} / {{ selected.design }} m</span></div>
          </div>
        </el-tab-pane>

        <el-tab-pane label="事件与通知" name="event">
          <div class="sw-panel-head">
            <span class="t">持续命中事件</span>
            <span class="sp muted">同航段、同指标、同规则版本归并为同一事件</span>
          </div>
          <div class="sw-event-grid">
            <div class="sw-event-cell"><div class="k">事件编号</div><div class="v sw-mono">{{ event.id }}</div></div>
            <div class="sw-event-cell"><div class="k">首次发生</div><div class="v">{{ fmtDateTime(event.firstAt) }}</div></div>
            <div class="sw-event-cell"><div class="k">最近发生</div><div class="v">{{ fmtDateTime(event.lastAt) }}</div></div>
            <div class="sw-event-cell"><div class="k">峰值</div><div class="v">{{ event.peak.actual }} m · {{ fmtDateTime(event.peak.at) }}</div></div>
          </div>
          <div class="sw-field-grid three" style="margin-top: 8px">
            <div class="sw-field"><span class="label">等级变化</span><span class="val">{{ levelChangesText(event.changes) }}</span></div>
            <div class="sw-field"><span class="label">规则版本</span><span class="val">{{ selected.ruleId ? selected.ruleId + ' · ' + selected.ruleVersion : '无适用规则' }}</span></div>
            <div class="sw-field"><span class="label">事件状态</span><span class="val">{{ selected.status === 'active' ? '持续中' : '已关闭（恢复留痕）' }}</span></div>
          </div>

          <div class="sw-panel-head" style="margin-top: 10px">
            <span class="t">多指标命中依据</span>
            <span class="sp muted">各指标保留自身规则与证据，不合并改写</span>
          </div>
          <div class="sw-event-ind-list">
            <div v-for="r in evidenceRows" :key="r.indicator" class="sw-event-ind">
              <div class="ei-top">
                <span class="sw-strong">{{ evidenceRowLabel(r.indicator) }}</span>
                <span class="sw-level" :class="rowLevel(r)"><span class="sw-dot" :class="rowTone(r)"></span>{{ rowLevelText(r) }}</span>
                <el-tag v-if="r.effective" size="small" type="success" effect="plain">参与定级</el-tag>
                <el-tag v-else-if="r.rule" size="small" type="info" effect="plain">依据保留 · 不参与定级</el-tag>
                <el-tag v-else size="small" type="warning" effect="plain">无适用规则</el-tag>
              </div>
              <div class="sw-sub">{{ r.rule || '无适用规则' }} · 实际 {{ valueText(r.actual, r.unit) }} / 基线 {{ valueText(r.baseline, r.unit) }} · 差值 {{ diffText(r.diff) }} {{ r.unit }}</div>
            </div>
          </div>
          <div class="sw-banner warn">
            <span class="ico">!</span>
            <div>
              <div class="sw-strong">综合显示策略待技术确认</div>
              <div>{{ evidence.composite }}</div>
              <div class="sw-sub">未确认前，事件卡片按各指标依据并列展示，不生成综合等级与综合通航结论。</div>
            </div>
          </div>

          <div class="sw-actions" style="margin-bottom: 4px">
            <el-button v-if="selected.taskId" size="small" @click="gotoTask">处置任务</el-button>
            <el-button v-else-if="selected.status === 'active' && canEdit" type="primary" size="small" @click="openDispatch">派发处置</el-button>
            <el-button size="small" @click="viewNotify">查看通知</el-button>
            <el-button size="small" @click="viewSnapshots">历史快照</el-button>
            <span class="muted" style="margin-left: auto">通知失败可重试，重试关联原事件</span>
          </div>

          <div ref="notifyEl" class="sw-panel-head" style="margin-top: 10px">
            <span class="t">通知与回执</span>
            <span class="sp muted">失败或重试中须补发并保留原事件关联</span>
          </div>
          <el-table :data="receipts" size="small" empty-text="暂无通知记录">
            <el-table-column prop="name" label="接收人" width="86" />
            <el-table-column prop="role" label="岗位" min-width="150" />
            <el-table-column prop="channel" label="渠道" width="92" />
            <el-table-column label="状态" width="112">
              <template #default="{ row }">
                <el-tag size="small" :type="receiptType(row.status)" effect="plain">{{ receiptLabel(row.status) }}</el-tag>
                <div v-if="row.retryOf" class="sw-sub">重试 #{{ row.attempt }} · 关联 {{ row.retryOf }}</div>
              </template>
            </el-table-column>
            <el-table-column label="时间" width="150">
              <template #default="{ row }">{{ fmtDateTime(row.at) }}</template>
            </el-table-column>
            <el-table-column label="操作" width="92">
              <template #default="{ row }">
                <el-button v-if="row.status === 'failed' && canEdit" link type="primary" size="small" @click="retryNotify(row)">重试</el-button>
                <span v-else class="muted">—</span>
              </template>
            </el-table-column>
          </el-table>

          <div class="sw-panel-head" style="margin-top: 12px">
            <span class="t">规则恢复与现场复核</span>
            <span class="sp muted">规则恢复单独记录恢复时刻；现场任务仍需复核结案</span>
          </div>
          <div v-if="recovery" class="sw-recovery">
            <div class="sw-strong">{{ recovery.at ? '恢复时刻 ' + fmtDateTime(recovery.at) : '尚未记录恢复' }}</div>
            <div>{{ recovery.note }}</div>
            <div class="sw-sub">
              现场任务 {{ recovery.taskId || '—' }} · 状态 {{ taskStatusText(recovery.taskStatus) }} ·
              {{ recovery.reviewAt ? '复核结案 ' + fmtDateTime(recovery.reviewAt) : '尚未复核结案' }}
              <span v-if="recovery.reviewNote"> · {{ recovery.reviewNote }}</span>
            </div>
          </div>
          <div v-else class="sw-note">未记录恢复时刻；现场处置任务须复核通过后才能结案，监控页不自动销号。</div>

          <div ref="snapEl" class="sw-panel-head" style="margin-top: 12px">
            <span class="t">历史快照</span>
            <span class="sp muted">规则版本、成果或等级变化均留痕</span>
          </div>
          <div v-if="snapshots.length" class="sw-timeline">
            <div v-for="(s, i) in snapshots" :key="i" class="sw-tl-item" :class="{ done: i === 0 }">
              <div class="h">{{ s.note }}</div>
              <div class="n">等级 {{ levelText(s.level) }} · 实测 {{ s.actual }} m · 规则 {{ s.ruleVersion }}</div>
              <div class="t">{{ fmtDateTime(s.at) }}</div>
            </div>
          </div>
          <div v-else class="sw-empty">暂无变更记录</div>
        </el-tab-pane>

        <el-tab-pane label="适航信息与下游" name="nav">
          <div v-if="nav" class="sw-nav-card">
            <div class="nav-head">
              <span class="sw-strong">航段适航等级</span>
              <el-tag size="small" type="danger" effect="plain">{{ nav.level }}</el-tag>
              <el-tag size="small" :type="nav.reviewStatus === '已核实' ? 'success' : 'warning'" effect="plain">{{ nav.reviewStatus }}</el-tag>
              <span class="muted">由航务部门确认，不由预警等级换算</span>
            </div>
            <div class="sw-field-grid three">
              <div class="sw-field"><span class="label">适用范围</span><span class="val">{{ nav.scope }}</span></div>
              <div class="sw-field"><span class="label">确认时点</span><span class="val">{{ fmtDateTime(nav.confirmedAt) }}</span></div>
              <div class="sw-field"><span class="label">确认单位</span><span class="val">{{ nav.by }}</span></div>
              <div class="sw-field"><span class="label">适用条件</span><span class="val">{{ nav.condition }}</span></div>
              <div class="sw-field"><span class="label">依据</span><span class="val">{{ nav.basis }}</span></div>
              <div class="sw-field"><span class="label">数据版本</span><span class="val sw-mono">{{ nav.dataVersion }}</span></div>
            </div>
            <div class="sw-note">养护处置建议：{{ nav.advice }}</div>
          </div>
          <div v-else class="sw-banner warn">
            <span class="ico">!</span>
            <div>
              <div class="sw-strong">待技术确认</div>
              <div>该航段尚无经确认的适航分级映射，页面不输出适航等级与适用条件。</div>
              <div class="sw-sub">预警等级不直接换算为适航等级；请由航务部门确认后登记。</div>
            </div>
          </div>

          <div class="sw-banner info">
            <span class="ico">i</span>
            <div>
              <div class="sw-strong">预警等级 ≠ 适航等级</div>
              <div>本页仅展示航务部门确认的适航记录；缺少映射时显示待技术确认，不以预警等级替代。</div>
            </div>
          </div>

          <div class="sw-panel-head">
            <span class="t">对外发布信息</span>
            <span class="sp muted">仅提供已核实范围、数据版本与审核状态</span>
          </div>
          <div class="sw-publish">
            <div class="sw-field-grid three">
              <div class="sw-field"><span class="label">发布范围</span><span class="val">{{ publishPack.scope }}</span></div>
              <div class="sw-field"><span class="label">数据版本</span><span class="val sw-mono">{{ publishPack.dataVersion }}</span></div>
              <div class="sw-field"><span class="label">审核状态</span><span class="val">{{ publishPack.reviewStatus }}</span></div>
            </div>
            <div class="publish-actions">
              <el-button size="small" type="primary" :disabled="!canPublish || !publishPack.ready" @click="openPublish">
                {{ publishedAt ? '重新生成发布包' : '生成对外发布包' }}
              </el-button>
              <el-tag v-if="publishedAt" size="small" type="success" effect="plain">已生成 {{ fmtDateTime(publishedAt) }}</el-tag>
              <span class="muted">{{ publishHint }}</span>
            </div>
          </div>

          <div class="sw-note role-hint">当前角色：{{ roleLabel }}。监控页仅呈现当前业务办理权限内的操作：派发与通知需编辑权限，关闭与对外发布需发布权限，只读角色仅可查看。</div>
        </el-tab-pane>
      </el-tabs>

      <div class="sw-actions">
        <el-button v-if="!selected.taskId && selected.status === 'active' && canEdit" type="primary" size="small" @click="openDispatch">派发处置</el-button>
        <el-button v-if="selected.taskId" size="small" @click="gotoTask">查看处置任务</el-button>
        <el-button v-if="selected.status === 'active' && canEdit" size="small" @click="resendNotify">补发通知</el-button>
        <el-button v-if="selected.status === 'active' && canPublish" size="small" type="danger" plain @click="openClose">关闭预警</el-button>
        <span class="muted" style="margin-left: auto">当前角色：{{ roleLabel }} · 操作按权限显示</span>
      </div>
    </div>

    <el-dialog v-model="dispatchVisible" title="派发处置任务" width="560px" destroy-on-close>
      <el-form label-width="92px" size="small">
        <el-form-item label="预警">
          <span class="sw-mono">{{ selected.id }} · {{ segName(selected.segmentId) }} · {{ selected.mileLabel }}</span>
        </el-form-item>
        <el-form-item label="优先级">
          <el-radio-group v-model="dispatch.priority">
            <el-radio value="high">紧急</el-radio>
            <el-radio value="normal">一般</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="责任人">
          <el-select v-model="dispatch.owner" placeholder="选择处置责任人" style="width: 100%">
            <el-option v-for="a in ASSIGNEES" :key="a.value" :label="a.label" :value="a.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="处置时限">
          <el-date-picker v-model="dispatch.deadlineDate" type="datetime" placeholder="选择时限" style="width: 100%" />
        </el-form-item>
        <el-form-item label="处置要求">
          <el-input v-model="dispatch.requirement" type="textarea" :rows="3" placeholder="至少 6 个字，写清复测与恢复要求" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button size="small" @click="dispatchVisible = false">取消</el-button>
        <el-button size="small" type="primary" @click="submitDispatch">确认派发</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="closeVisible" title="关闭预警" width="520px" destroy-on-close>
      <div class="sw-note warn">关闭须说明处置结果与复测依据；规则恢复与现场复核分别留痕，关闭后不再计入活动预警。</div>
      <el-input v-model="closeNote" type="textarea" :rows="3" placeholder="例如：复测恢复至维护水深以上，复核通过" />
      <template #footer>
        <el-button size="small" @click="closeVisible = false">取消</el-button>
        <el-button size="small" type="danger" @click="submitClose">确认关闭</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="publishVisible" title="生成对外发布包" width="560px" destroy-on-close>
      <div class="sw-note">对外发布仅提供已核实的范围、数据版本与审核状态，不包含未确认的综合等级。</div>
      <el-form label-width="92px" size="small">
        <el-form-item label="发布范围">{{ publishPack.scope }}</el-form-item>
        <el-form-item label="数据版本"><span class="sw-mono">{{ publishPack.dataVersion }}</span></el-form-item>
        <el-form-item label="审核状态">{{ publishPack.reviewStatus }}</el-form-item>
        <el-form-item label="备注">
          <el-input v-model="publishNote" type="textarea" :rows="2" placeholder="发布说明或接收单位" />
        </el-form-item>
        <el-form-item label="确认">
          <el-checkbox v-model="publishAck">已核对发布范围、数据版本与审核状态</el-checkbox>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button size="small" @click="publishVisible = false">取消</el-button>
        <el-button size="small" type="primary" :disabled="!publishAck" @click="submitPublish">确认生成</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import * as echarts from 'echarts'
import SurveyMap from '../components/SurveyMap.vue'
import {
  ALARMS, SAMPLE_TAG, RECEIPTS, levelLabel, geoSlice,
  evidenceOf, evidenceRowLabel, eventOf, recoveryOf, navigabilityOf, publishPackOf,
  snapshotsOf, trendOf
} from '../mock/scale-alarm.js'
import {
  AREAS, CHANNELS, SEGMENTS, ROLES, segmentById, unitName, fmtDate, fmtDateTime, num, dictLabel, dictTone
} from '../mock/scale-common.js'
import { ASSIGNEES, validateDispatch } from '../mock/scale-disposal.js'
import { ruleById } from '../mock/scale-threshold.js'

const router = useRouter()

const role = ref('admin')
const rolePerm = computed(() => ROLES.find((r) => r.value === role.value) || ROLES[3])
const canEdit = computed(() => !!rolePerm.value.canEdit)
const canPublish = computed(() => !!rolePerm.value.canPublish)
const roleLabel = computed(() => rolePerm.value.label)

const fArea = ref('')
const fChannel = ref('')
const fSegment = ref('')
const fLevel = ref('')
const fIndicator = ref('')
const fStatus = ref('active')
const fRange = ref(0)
const fKeyword = ref('')

const levelOptions = [
  { value: 'severe', label: '严重' },
  { value: 'serious', label: '较重' },
  { value: 'general', label: '一般' },
  { value: 'pending', label: '待判定' }
]
const indicatorOptions = [
  { value: 'waterDepth', label: '水深' },
  { value: 'width', label: '有效宽度' },
  { value: 'radius', label: '弯曲半径' }
]

const channelOptions = computed(() => (fArea.value ? CHANNELS.filter((c) => c.areaId === fArea.value) : CHANNELS))
const segmentOptions = computed(() => {
  let list = SEGMENTS
  if (fArea.value) list = list.filter((s) => s.areaId === fArea.value)
  if (fChannel.value) list = list.filter((s) => s.channelId === fChannel.value)
  return list
})

watch(fArea, () => {
  if (fChannel.value && !channelOptions.value.some((c) => c.id === fChannel.value)) fChannel.value = ''
})
watch(fChannel, () => {
  if (fSegment.value && !segmentOptions.value.some((s) => s.id === fSegment.value)) fSegment.value = ''
})

const alarms = ref(ALARMS.map((a) => Object.assign({}, a)))
const selectedId = ref('')

const extraReceipts = ref([])
const recoveryOverride = ref({})
const publishedMap = ref({})

function segName(id) {
  const s = segmentById(id)
  return s ? s.name : id
}
function indicatorText(k) {
  return { waterDepth: '水深', width: '有效宽度', radius: '弯曲半径' }[k] || k
}
function baselineText(k) {
  return { maintain: '维护值', design: '设计值', plan: '计划目标' }[k] || k
}
function levelText(k) {
  return dictLabel('level', k) || k
}
function toneOf(k) {
  return dictTone('level', k) || 'mute'
}
function diffText(v) {
  if (v == null) return '—'
  return (v > 0 ? '+' : '') + num(v, 2)
}
function valueText(v, unit) {
  if (v == null) return '—'
  return v + ' ' + (unit || 'm')
}
function rowLevel(r) {
  if (r.level === 'normal') return 'normal'
  return r.level || 'pending'
}
function rowTone(r) {
  return { severe: 'bad', serious: 'warn', general: 'info', pending: 'mute', normal: 'ok' }[rowLevel(r)] || 'mute'
}
function rowLevelText(r) {
  if (r.level === 'normal') return '未触发'
  return levelText(r.level)
}
function ruleText(a) {
  if (!a.ruleId) return '无生效规则'
  const r = ruleById(a.ruleId)
  const from = r && r.effectiveFrom ? fmtDate(r.effectiveFrom) : '—'
  const to = r && r.effectiveTo ? fmtDate(r.effectiveTo) : '—'
  return a.ruleId + ' ' + a.ruleVersion + '（' + from + ' 至 ' + to + '）'
}
function taskStatusText(k) {
  return dictLabel('taskStatus', k) || k || '—'
}

const kpiCards = computed(() => {
  const act = alarms.value.filter((a) => a.status === 'active')
  const severe = act.filter((a) => a.level === 'severe').length
  const pendingSegs = new Set(act.filter((a) => a.level === 'pending').map((a) => a.segmentId)).size
  return [
    { key: 'active', label: '活动预警', value: act.length, unit: '条', foot: '全部航段在案预警', tone: 'info' },
    { key: 'severe', label: '严重预警', value: severe, unit: '条', foot: '须限制通航并即时处置', tone: 'bad' },
    { key: 'pending', label: '待判定航段', value: pendingSegs, unit: '个', foot: '缺规则或缺生效台账', tone: 'warn' }
  ]
})
function kpiOn(key) {
  if (key === 'active') return fStatus.value === 'active' && !fLevel.value
  if (key === 'severe') return fStatus.value === 'active' && fLevel.value === 'severe'
  if (key === 'pending') return fStatus.value === 'active' && fLevel.value === 'pending'
  return false
}
function toggleKpi(key) {
  if (kpiOn(key)) {
    fLevel.value = ''
    fStatus.value = 'active'
    return
  }
  fStatus.value = 'active'
  fLevel.value = key === 'active' ? '' : key
}

const filtered = computed(() => {
  const kw = fKeyword.value.trim()
  const now = Date.now()
  const list = alarms.value.filter((a) => {
    if (fArea.value && (segmentById(a.segmentId) || {}).areaId !== fArea.value) return false
    if (fChannel.value && (segmentById(a.segmentId) || {}).channelId !== fChannel.value) return false
    if (fSegment.value && a.segmentId !== fSegment.value) return false
    if (fLevel.value && a.level !== fLevel.value) return false
    if (fIndicator.value && a.indicator !== fIndicator.value) return false
    if (fStatus.value !== 'all' && a.status !== fStatus.value) return false
    if (fRange.value && now - a.updatedAt > fRange.value * 86400000) return false
    if (kw) {
      const hay = [a.id, a.mileLabel, a.summary, segName(a.segmentId), a.segmentId, a.taskId].join(' ')
      if (hay.indexOf(kw) < 0) return false
    }
    return true
  })
  list.sort((x, y) => y.updatedAt - x.updatedAt)
  return list
})
const filteredActive = computed(() => filtered.value.filter((a) => a.status === 'active').length)

const selected = computed(() => {
  const hit = filtered.value.find((a) => a.id === selectedId.value)
  return hit || filtered.value[0] || null
})
const evidence = computed(() => (selected.value ? evidenceOf(selected.value.id) : { rows: [], composite: '' }))
const evidenceRows = computed(() => evidence.value.rows)
const expanded = ref('waterDepth')
const detailTab = ref('compare')

const event = computed(() => (selected.value ? eventOf(selected.value) : null))
const recovery = computed(() => {
  if (!selected.value) return null
  return recoveryOverride.value[selected.value.id] || recoveryOf(selected.value.id)
})
const nav = computed(() => (selected.value ? navigabilityOf(selected.value.segmentId) : null))
const publishPack = computed(() => (selected.value ? publishPackOf(selected.value) : { scope: '—', dataVersion: '—', reviewStatus: '—', ready: false }))
const publishedAt = computed(() => (selected.value ? publishedMap.value[selected.value.id] || 0 : 0))
const publishHint = computed(() => {
  if (!canPublish.value) return '当前角色无对外发布权限'
  if (!publishPack.value.ready) return '适航信息未核实，暂不可发布'
  return '生成后供发布模块使用，不直接对外发布'
})

const receiptStore = ref(RECEIPTS.map((r) => Object.assign({}, r)))
const receipts = computed(() => {
  if (!selected.value) return []
  return receiptStore.value.filter((r) => r.alarmId === selected.value.id).concat(extraReceipts.value.filter((r) => r.alarmId === selected.value.id))
})
function receiptType(s) {
  if (s === 'sent') return 'success'
  if (s === 'failed') return 'danger'
  if (s === 'retried') return 'info'
  return 'warning'
}
function receiptLabel(s) {
  if (s === 'sent') return '已送达'
  if (s === 'failed') return '发送失败'
  if (s === 'retried') return '已重试'
  return '重试中'
}
const snapshots = computed(() => (selected.value ? snapshotsOf(selected.value.id).slice().sort((a, b) => b.at - a.at) : []))
const trend = computed(() => (selected.value ? trendOf(selected.value) : []))

const mapReady = computed(() => !!selected.value && !!segmentById(selected.value.segmentId) && !!segmentById(selected.value.segmentId).geoPath)
const mapView = computed(() => {
  const a = selected.value
  const s = a ? segmentById(a.segmentId) : null
  const path = s && s.geoPath ? geoSlice(s, a.mileStart, a.mileEnd) : null
  if (!path || !path.length) return { center: [19.9, 109.9], zoom: 11 }
  const mid = path[Math.floor(path.length / 2)]
  return { center: [mid[1], mid[0]], zoom: 13 }
})
const LEVEL_TONE = { severe: 'bad', serious: 'warn', general: 'info', pending: 'mute' }
function lineColor(level, status) {
  if (status === 'closed') return '#b8c4d6'
  return { severe: '#e04a4a', serious: '#d9930b', general: '#006fff', pending: '#8a99ad' }[level] || '#8a99ad'
}
const mapAreas = computed(() => {
  const out = []
  const seg = selected.value ? segmentById(selected.value.segmentId) : null
  if (seg && seg.geoPath) out.push({ type: 'line', path: seg.geoPath, color: '#a9b6c6', weight: 1, dash: '4 6', label: seg.name })
  filtered.value.forEach((a) => {
    const s = segmentById(a.segmentId)
    if (!s || !s.geoPath) return
    const path = geoSlice(s, a.mileStart, a.mileEnd)
    if (!path) return
    out.push({ type: 'line', path: path, color: lineColor(a.level, a.status), weight: a.id === (selected.value || {}).id ? 7 : 4, dash: null })
  })
  return out
})
const mapMarkers = computed(() => filtered.value.map((a) => {
  const s = segmentById(a.segmentId)
  const path = s && s.geoPath ? geoSlice(s, a.mileStart, a.mileEnd) : null
  if (!path) return null
  const mid = path[Math.floor(path.length / 2)]
  const cur = selected.value && a.id === selected.value.id
  return {
    alarmId: a.id,
    lng: mid[0], lat: mid[1],
    tone: LEVEL_TONE[a.level] || 'mute',
    shape: a.level === 'pending' ? 'hollow' : 'circle',
    label: cur ? levelLabel(a) : '',
    selected: cur,
    tip: a.id + ' · ' + segName(a.segmentId) + ' ' + a.mileLabel
  }
}).filter((m) => !!m))
const mapLegend = [
  { text: '一般', tone: 'info', round: true },
  { text: '较重', tone: 'warn', round: true },
  { text: '严重', tone: 'bad', round: true },
  { text: '待判定', tone: 'mute', round: true },
  { text: '已关闭', tone: 'mute' }
]
const tilesOk = ref(true)

function pickRow(a) {
  selectedId.value = a.id
}
function onMapPick(m) {
  if (m && m.alarmId) selectedId.value = m.alarmId
}
function toggleExpand(key) {
  expanded.value = expanded.value === key ? '' : key
}
function levelChangesText(changes) {
  if (!changes || !changes.length) return '未发生等级变化'
  return changes.map((c) => fmtDateTime(c.at) + ' ' + levelText(c.from) + ' → ' + levelText(c.to)).join('；')
}

const trendEl = ref(null)
const notifyEl = ref(null)
const snapEl = ref(null)
let trendChart = null
function renderTrend() {
  if (!trendEl.value) return
  const pts = trend.value
  if (!pts.length) return
  if (!trendChart) trendChart = echarts.init(trendEl.value)
  const x = pts.map((p) => fmtDate(p.t).slice(5))
  const vals = pts.map((p) => p.value)
  const baseVal = pts[0].baseline
  const designVal = pts[0].design
  const yLo = Math.floor(Math.min.apply(null, vals.concat([baseVal])) * 10) / 10
  const yHi = Math.ceil(Math.max.apply(null, vals.concat([designVal])) * 10) / 10 + 0.1
  trendChart.setOption({
    grid: { left: 46, right: 66, top: 30, bottom: 30 },
    tooltip: { trigger: 'axis' },
    legend: { data: ['实测值'], right: 8, top: 0, itemWidth: 14, itemHeight: 8, textStyle: { fontSize: 11 } },
    xAxis: { type: 'category', data: x, name: '时间', nameTextStyle: { fontSize: 10, color: '#8a99ad' }, axisLabel: { fontSize: 10, color: '#8a99ad' }, axisTick: { show: false } },
    yAxis: { type: 'value', inverse: true, min: yLo, max: yHi, name: 'm', nameTextStyle: { fontSize: 10, color: '#8a99ad' }, axisLabel: { fontSize: 10, color: '#8a99ad' }, splitLine: { lineStyle: { color: '#eef2f8' } } },
    series: [{
      name: '实测值', type: 'line', data: vals, connectNulls: false, smooth: false, symbolSize: 5,
      lineStyle: { color: '#e04a4a', width: 2 }, itemStyle: { color: '#e04a4a' },
      areaStyle: { color: 'rgba(224,74,74,.10)' },
      markLine: {
        symbol: 'none', silent: true, label: { fontSize: 10 },
        data: [
          { yAxis: pts[0].baseline, name: '维护基线', lineStyle: { color: '#d9930b', type: 'dashed' }, label: { formatter: '维护 ' + pts[0].baseline } },
          { yAxis: pts[0].design, name: '设计值', lineStyle: { color: '#a9b6c6', type: 'dotted' }, label: { formatter: '设计 ' + pts[0].design } }
        ]
      }
    }]
  }, true)
  trendChart.resize()
}
function onTabChange() {
  if (detailTab.value === 'compare') nextTick(renderTrend)
}
watch(selected, () => {
  if (detailTab.value === 'compare') nextTick(renderTrend)
})
function viewNotify() {
  if (notifyEl.value) notifyEl.value.scrollIntoView({ behavior: 'smooth', block: 'center' })
}
function viewSnapshots() {
  if (snapEl.value) snapEl.value.scrollIntoView({ behavior: 'smooth', block: 'center' })
}

const dispatchVisible = ref(false)
const dispatch = ref({ priority: 'high', owner: '', deadlineDate: new Date(Date.now() + 2 * 86400000), requirement: '' })
function openDispatch() {
  dispatch.value = { priority: selected.value && selected.value.level === 'severe' ? 'high' : 'normal', owner: '', deadlineDate: new Date(Date.now() + 2 * 86400000), requirement: '' }
  dispatchVisible.value = true
}
function submitDispatch() {
  const deadline = dispatch.value.deadlineDate ? new Date(dispatch.value.deadlineDate).getTime() : 0
  const errs = validateDispatch({ owner: dispatch.value.owner, deadline: deadline, requirement: dispatch.value.requirement })
  if (errs.length) {
    ElMessage.warning(errs[0])
    return
  }
  const a = selected.value
  const d = new Date()
  const pad = (n) => String(n).padStart(2, '0')
  a.taskId = 'TK-' + d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()) + '-' + pad(d.getHours()) + pad(d.getMinutes())
  a.notified = true
  const who = ASSIGNEES.find((x) => x.value === dispatch.value.owner)
  a.ackBy = who ? who.team : ''
  dispatchVisible.value = false
  ElMessage.success('演示：已生成处置任务 ' + a.taskId + '，通知已推送')
}
function gotoTask() {
  router.push({ path: '/scale/disposal', query: { task: selected.value.taskId } })
}
function retryNotify(row) {
  if (!canEdit.value) return
  row.status = 'retried'
  const attempt = (row.attempt || 1) + 1
  extraReceipts.value.push({
    alarmId: selected.value.id,
    name: row.name, role: row.role, channel: row.channel,
    status: 'retrying', at: Date.now(), retryOf: selected.value.id, attempt: attempt
  })
  ElMessage.success('演示：已重试通知，第 ' + attempt + ' 次重试关联原事件 ' + selected.value.id)
}
function resendNotify() {
  ElMessage.success('演示：已向 ' + (selected.value.ackBy || '责任单位') + ' 补发预警通知，回执待到达')
}

const closeVisible = ref(false)
const closeNote = ref('')
function openClose() {
  closeNote.value = ''
  closeVisible.value = true
}
function submitClose() {
  if (closeNote.value.trim().length < 6) {
    ElMessage.warning('请填写不少于 6 个字的关闭说明')
    return
  }
  const a = selected.value
  const at = Date.now()
  a.status = 'closed'
  a.closedAt = at
  a.closeNote = closeNote.value.trim()
  recoveryOverride.value[a.id] = {
    alarmId: a.id, at: at, note: '人工关闭：' + a.closeNote,
    taskId: a.taskId || '', taskStatus: a.taskId ? 'closed' : '',
    reviewAt: at, reviewNote: '关闭操作留痕，现场复核记录见处置任务'
  }
  closeVisible.value = false
  ElMessage.success('演示：预警 ' + a.id + ' 已关闭，恢复时刻与现场复核分别留痕')
}

const publishVisible = ref(false)
const publishAck = ref(false)
const publishNote = ref('')
function openPublish() {
  if (!canPublish.value || !publishPack.value.ready) return
  publishAck.value = false
  publishNote.value = ''
  publishVisible.value = true
}
function submitPublish() {
  if (!publishAck.value) return
  publishedMap.value[selected.value.id] = Date.now()
  publishVisible.value = false
  ElMessage.success('演示：已生成对外发布包（范围与数据版本已固定，审核状态已核实）')
}

function refresh() {
  ElMessage.success('演示：已按最新成果与规则重算预警')
}
function csvCell(v) {
  return '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"'
}
function exportLedger() {
  const nl = String.fromCharCode(10)
  const head = ['预警编号', '等级', '状态', '航段', '里程', '指标', '实际值', '计划目标', '设计值', '维护值', '比较基线', '差值', '命中规则', '来源成果', '责任单位', '首次生成', '最近更新', '处置任务', '适航等级']
  const rows = filtered.value.map((a) => {
    const nv = navigabilityOf(a.segmentId)
    return [
      a.id, levelLabel(a), a.status === 'active' ? '活动' : '已关闭', segName(a.segmentId), a.mileLabel,
      indicatorText(a.indicator), a.actual, a.plan, a.design, a.maintain, a.baseline, a.diff,
      a.ruleId ? a.ruleId + ' ' + a.ruleVersion : '无适用规则', a.sourceText,
      unitName(a.unitId), fmtDateTime(a.firstAt), fmtDateTime(a.updatedAt), a.taskId || '未派单',
      nv ? nv.level : '待技术确认'
    ]
  })
  const text = [head].concat(rows).map((r) => r.map(csvCell).join(',')).join(nl)
  const blob = new Blob(['\ufeff' + text], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const el = document.createElement('a')
  el.href = url
  el.download = '尺度预警台账.csv'
  el.click()
  URL.revokeObjectURL(url)
  ElMessage.success('已导出 ' + rows.length + ' 条预警记录')
}

function onResize() {
  if (trendChart) trendChart.resize()
}
onMounted(() => {
  const first = alarms.value.filter((a) => a.status === 'active').slice().sort((x, y) => y.updatedAt - x.updatedAt)[0]
  selectedId.value = first ? first.id : (alarms.value[0] || {}).id
  window.addEventListener('resize', onResize)
  nextTick(renderTrend)
})
onBeforeUnmount(() => {
  window.removeEventListener('resize', onResize)
  if (trendChart) {
    trendChart.dispose()
    trendChart = null
  }
})
</script>

<style scoped>
.sw-detail-tabs { margin-top: 4px; }
.sw-alarm-kpi { cursor: pointer; transition: box-shadow .15s, transform .15s; }
.sw-alarm-kpi:hover { box-shadow: 0 3px 10px rgba(16,68,145,.12); }
.sw-alarm-kpi.on { outline: 2px solid #006fff; outline-offset: 1px; }
.sw-alarm-kpi .hint { margin-left: auto; font-size: 10px; color: #9aabc2; }
.sw-alarm-kpi.bad { border-left-color: #e04a4a; }
.sw-alarm-kpi.warn { border-left-color: #d9930b; }
.sw-alarm-kpi.info { border-left-color: #006fff; }
.sw-alarm-detail-head { padding: 2px 0 10px; border-bottom: 1px dashed #e3eaf4; }
.sw-alarm-detail-head .dh-top { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.sw-alarm-detail-head .dh-id { font-size: 16px; }
.sw-alarm-detail-head .dh-seg { color: #41587a; }
.sw-alarm-detail-head .dh-fields { display: flex; gap: 18px; flex-wrap: wrap; margin-top: 6px; font-size: 12px; color: #5b6f8c; }
.sw-alarm-detail-head .dh-fields .label { color: #8a99ad; margin-right: 4px; }
.sw-alarm-item { border: 1px solid #e6edf6; border-radius: 5px; padding: 8px 10px; margin-bottom: 8px; cursor: pointer; background: #fff; }
.sw-alarm-item:hover { border-color: #bcd3f2; }
.sw-alarm-item.picked { border-color: #006fff; background: #f4f9ff; box-shadow: 0 0 0 1px #cfe2ff inset; }
.sw-alarm-item.closed { opacity: .72; }
.sw-alarm-item .li-top { display: flex; align-items: center; gap: 8px; }
.sw-alarm-item .li-id { font-size: 11px; color: #6b7f9c; }
.sw-alarm-item .li-time { margin-left: auto; font-size: 11px; color: #8a99ad; }
.sw-alarm-item .li-seg { margin-top: 3px; font-weight: 600; color: #163a6b; font-size: 13px; }
.sw-alarm-item .li-meta { display: flex; gap: 10px; flex-wrap: wrap; margin-top: 2px; font-size: 11px; color: #5b6f8c; }
.sw-alarm-item .li-foot { display: flex; align-items: center; gap: 6px; margin-top: 4px; font-size: 11px; }
.sw-ind-table { width: 100%; border-collapse: collapse; font-size: 12px; }
.sw-ind-table th, .sw-ind-table td { border: 1px solid #e6edf6; padding: 7px 8px; text-align: left; }
.sw-ind-table th { background: #f5f9ff; color: #1845a0; font-weight: 600; }
.sw-ind-row { cursor: pointer; }
.sw-ind-row.main td { background: #f7fbff; }
.sw-ind-row.open td { background: #eef5ff; }
.sw-ind-row .sw-mini-tag { margin-left: 4px; }
.sw-ind-detail td { background: #f9fcff; }
.sw-ind-detail .sw-note { margin: 6px 0 0; }
.sw-evidence-grid { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 6px 12px; font-size: 11px; }
.sw-evidence-grid .label { color: #8a99ad; margin-right: 4px; }
.sw-evidence-grid .val { color: #2c4a73; }
.sw-expand { color: #006fff; text-align: center; font-weight: 700; }
.sw-mini-tag { display: inline-block; font-size: 10px; color: #6b7f9c; background: #f1f5fb; border-radius: 3px; padding: 0 4px; margin-left: 4px; }
.sw-value-missing { color: #b6c2d2; }
.sw-diff-bad { color: #c0392b; font-weight: 600; }
.sw-diff-ok { color: #0d6b4c; }
.trend-note { margin: 4px 0 8px; }
.sw-event-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; }
.sw-event-cell { border: 1px solid #e6edf6; border-radius: 4px; padding: 7px 9px; background: #fbfdff; }
.sw-event-cell .k { font-size: 11px; color: #8a99ad; }
.sw-event-cell .v { font-size: 13px; color: #163a6b; font-weight: 600; margin-top: 2px; }
.sw-event-ind-list { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
.sw-event-ind { border: 1px solid #e6edf6; border-radius: 4px; padding: 7px 9px; }
.sw-event-ind .ei-top { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
.sw-recovery { border: 1px solid #e6edf6; border-left: 3px solid #0d6b4c; border-radius: 4px; padding: 8px 10px; font-size: 12px; line-height: 1.7; background: #fbfffd; }
.sw-nav-card { border: 1px solid #e6edf6; border-radius: 5px; padding: 10px 12px; background: #fbfdff; }
.sw-nav-card .nav-head { display: flex; align-items: center; gap: 8px; margin-bottom: 8px; flex-wrap: wrap; }
.sw-publish { border: 1px dashed #cfe2ff; border-radius: 5px; padding: 10px 12px; background: #f7fbff; }
.sw-publish .publish-actions { display: flex; align-items: center; gap: 10px; margin-top: 8px; flex-wrap: wrap; }
.role-hint { margin-top: 10px; }
.sw-actions { display: flex; align-items: center; gap: 8px; margin-top: 12px; padding-top: 10px; border-top: 1px dashed #e3eaf4; }
:deep(.el-table__row) { cursor: default; }
</style>