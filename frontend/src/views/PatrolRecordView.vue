<template>
  <div class="sw-page">
    <el-breadcrumb class="sw-crumb" separator="/">
      <el-breadcrumb-item>航道养护尺度动态管理</el-breadcrumb-item>
      <el-breadcrumb-item>航道养护巡查信息管理</el-breadcrumb-item>
      <el-breadcrumb-item>航道现场巡查记录登记台账</el-breadcrumb-item>
    </el-breadcrumb>

    <!-- 标题区：示例标签、岗位、刷新、主操作（补录按 record.supplement 置灰） -->
    <div class="sw-head">
      <div>
        <h1>航道现场巡查记录登记台账</h1>
        <p class="sub">任务台账按「已下达 → 已签收 → 已完成」跟踪；每条现场记录同时保留「采集时间」与「平台接收时间」，弱网缺项、补录人与补录时间随记录留痕，核查确认归档后原记录锁定。</p>
      </div>
      <div class="sp">
        <span class="sw-sample">{{ SAMPLE_TAG }}</span>
        <el-select v-model="role" size="small" style="width: 150px">
          <el-option v-for="r in ROLES" :key="r.value" :label="r.label" :value="r.value" />
        </el-select>
        <el-button size="small" @click="reload">刷新</el-button>
        <el-tooltip :disabled="can('record.supplement')" :content="permTip('record.supplement')" placement="top">
          <span><el-button size="small" type="primary" :disabled="!can('record.supplement')" @click="openSupplement(null)">手工补录</el-button></span>
        </el-tooltip>
      </div>
    </div>

    <!-- KPI：任务状态分布 + 待核查/弱网，点击过滤 -->
    <div class="sw-kpis five">
      <div v-for="k in kpis" :key="k.key" class="sw-kpi" :class="[k.tone, { on: kpiFilter === k.key }]" @click="toggleKpi(k.key)">
        <div class="k">{{ k.label }}</div>
        <div class="v">{{ k.value }}</div>
        <div class="f">{{ k.foot }}</div>
      </div>
    </div>

    <!-- 筛选：任务日期 / 航段 / 巡查人 / 同步 / 核查 -->
    <div class="sw-panel sw-filter">
      <el-date-picker v-model="draft.date" type="date" size="small" placeholder="任务日期" style="width: 134px" />
      <el-select v-model="draft.seg" size="small" placeholder="航段" clearable style="width: 148px">
        <el-option v-for="s in SEGMENTS" :key="s.id" :label="s.name" :value="s.id" />
      </el-select>
      <el-select v-model="draft.owner" size="small" placeholder="巡查人" clearable filterable style="width: 114px">
        <el-option v-for="o in owners" :key="o" :label="o" :value="o" />
      </el-select>
      <el-select v-model="draft.sync" size="small" placeholder="同步状态" clearable style="width: 120px">
        <el-option v-for="o in dictOptions('syncStatus')" :key="o.value" :label="o.label" :value="o.value" />
      </el-select>
      <el-select v-model="draft.check" size="small" placeholder="核查状态" clearable style="width: 124px">
        <el-option v-for="o in dictOptions('checkStatus')" :key="o.value" :label="o.label" :value="o.value" />
      </el-select>
      <el-button size="small" type="primary" @click="applyQuery">查询</el-button>
      <el-button size="small" @click="resetFilter">重置</el-button>
      <span class="muted">共 {{ filtered.length }} 条 · 待核查/弱网 {{ pendingRows }} 条 · 待补项 {{ pendingItems }} 项</span>
    </div>

    <!-- 任务台账：行点击进右侧记录详情 -->
    <div class="sw-panel">
      <div class="sw-panel-head">
        <div class="t">巡查任务台账</div>
        <div class="sp"><span class="muted">采集时间与平台接收时间分列；同步状态按「应传 / 已收文件 + 缺项数」判定，不只看最后一次心跳</span></div>
      </div>
      <el-table :data="filtered" height="600" size="small" stripe highlight-current-row :row-class-name="rowClass" @row-click="openDrawer">
        <el-table-column label="任务号" width="196">
          <template #default="{ row }">
            <div class="sw-mono">{{ row.id }}</div>
            <div class="sw-tag-row">
              <el-tag size="small" :type="dictTone('taskStatus', row.status)" effect="light">{{ dictLabel('taskStatus', row.status) }}</el-tag>
              <el-tag v-if="recOf(row) && recOf(row).supplement" size="small" type="warning" effect="plain">人工补录</el-tag>
            </div>
            <div class="muted">来源 {{ row.sourceCollectNo || '尚未生成' }}</div>
          </template>
        </el-table-column>
        <el-table-column label="实巡起止" width="156">
          <template #default="{ row }">
            <div>{{ fmtDate(row.workDate) }}</div>
            <div>{{ row.actualStart ? fmtTime(row.actualStart) : '未开始' }} ~ {{ row.actualEnd ? fmtTime(row.actualEnd) : '进行中' }}</div>
            <div class="muted">{{ row.team }}</div>
          </template>
        </el-table-column>
        <el-table-column label="人员" width="104">
          <template #default="{ row }"><div class="sw-strong">{{ row.owner }}</div><div class="muted">{{ segShort(row.segId) }}</div></template>
        </el-table-column>
        <el-table-column label="完成检查点" width="108">
          <template #default="{ row }"><div class="sw-num">{{ row.checkedCount }} / {{ row.itemCount }}</div><div class="muted">完成率 {{ pct(row.checkedCount, row.itemCount) }}</div></template>
        </el-table-column>
        <el-table-column label="问题 / 待补" width="102">
          <template #default="{ row }"><el-tag size="small" :type="row.problemCount ? 'danger' : 'info'" effect="plain">{{ row.problemCount }} 问题</el-tag><div class="muted">待补 {{ row.pendingCount }} 项</div></template>
        </el-table-column>
        <el-table-column label="采集时间" width="150">
          <template #default="{ row }"><div :class="{ muted: !recOf(row) }">{{ recOf(row) ? fmtDateTime(recOf(row).collectAt) : '尚未回传' }}</div><div class="muted">{{ recOf(row) ? '点位 ' + recOf(row).points.length + ' 个' : '现场未采集' }}</div></template>
        </el-table-column>
        <el-table-column label="平台接收时间" width="156">
          <template #default="{ row }"><div :class="{ muted: !recOf(row) }">{{ recOf(row) ? fmtDateTime(recOf(row).receiveAt) : '尚未接收' }}</div><div class="muted">{{ recOf(row) ? delayText(recOf(row)) : '等待现场回传' }}</div></template>
        </el-table-column>
        <el-table-column label="同步状态" width="192">
          <template #default="{ row }">
            <el-tag v-if="!recOf(row)" size="small" type="info" effect="plain">未回传</el-tag>
            <el-tag v-else size="small" :type="dictTone('syncStatus', row.syncStatus)" effect="light">{{ dictLabel('syncStatus', row.syncStatus) }}</el-tag>
            <div class="muted">{{ syncBasis(row) }}</div>
          </template>
        </el-table-column>
        <el-table-column label="核查状态" width="116">
          <template #default="{ row }"><el-tag size="small" :type="dictTone('checkStatus', row.checkStatus)" effect="plain">{{ dictLabel('checkStatus', row.checkStatus) }}</el-tag></template>
        </el-table-column>
        <el-table-column label="操作" width="92" fixed="right">
          <template #default="{ row }"><el-button link type="primary" size="small" @click.stop="openDrawer(row)">记录详情</el-button></template>
        </el-table-column>
        <template #empty><div class="sw-empty">当前筛选条件下没有巡查任务；调整任务日期、航段或同步状态后再查。</div></template>
      </el-table>
    </div>

    <!-- 记录详情抽屉：摘要吸顶 + 轨迹与打卡 / 检查项 / 问题与附件 / 更正与同步 -->
    <el-drawer v-model="drawerOpen" size="840px" :title="current ? current.id + ' · 现场巡查记录' : '现场巡查记录'" destroy-on-close @opened="onDrawerOpened" @closed="destroyMap">
      <template v-if="current">
        <div class="pi-hero pi-hero-sticky sw-panel rec-hero">
          <div class="pi-hero-cell"><div class="k">任务号</div><div class="v sw-mono">{{ current.id }}</div></div>
          <div class="pi-hero-cell"><div class="k">来源计划 / 版本</div><div class="v">{{ planName(current.planId) }} {{ current.planVersion }}</div></div>
          <div class="pi-hero-cell"><div class="k">作业日期</div><div class="v">{{ fmtDate(current.workDate) }}</div></div>
          <div class="pi-hero-cell"><div class="k">航段</div><div class="v">{{ segShort(current.segId) }}</div></div>
          <div class="pi-hero-cell"><div class="k">责任人</div><div class="v">{{ current.owner }}</div></div>
          <div class="pi-hero-cell"><div class="k">任务状态</div><div class="v">{{ dictLabel('taskStatus', current.status) }}</div></div>
        </div>
        <div class="pi-hero-note">检查项快照 {{ current.itemCount }} 项 · 已检 {{ current.checkedCount }} 项 · 轨迹版本 {{ current.routeVersion }}；去重键为来源采集编号 {{ current.sourceCollectNo || '（尚未生成）' }}，重复回传只更新接收时间与附件。</div>

        <div v-if="syncBanner" class="sw-banner" :class="syncBanner.tone">
          <span class="ico">!</span>
          <div><b>{{ syncBanner.title }}</b> · {{ syncBanner.text }}</div>
        </div>

        <template v-if="detail">
          <el-tabs v-model="tab" class="sw-detail-tabs">
            <!-- Tab1 轨迹与打卡：计划虚线 + 实际轨迹 + 缺段留白，时间轴点击同步定位 -->
            <el-tab-pane label="轨迹与打卡" name="track">
              <div class="sw-split wide-left">
                <div class="sw-col">
                  <div ref="mapEl" class="pi-map rec-map"></div>
                  <div class="pi-map-legend">
                    <span><i class="rec-ln dash"></i>计划路线</span>
                    <span><i class="rec-ln solid"></i>实际轨迹</span>
                    <span><i class="rec-ln dev"></i>偏航段</span>
                    <span><i class="rec-ln dot"></i>打卡点</span>
                    <span><i class="rec-ln flag"></i>问题位置</span>
                    <span><i class="rec-ln gap"></i>数据中断</span>
                  </div>
                  <div class="sw-note">轨迹按回传点位分段绘制，缺段留白标「数据中断」，不用直线连接；点击右侧时间轴点位，地图同步定位。</div>
                  <div class="sw-note">采集设备 {{ deviceName(current.deviceId) }} · 坐标基准 {{ detail.datum }}</div>
                </div>
                <div class="sw-col">
                  <div class="sw-panel-head"><div class="t">打卡时间轴</div><div class="sp"><span class="muted">{{ detail.points.length }} 个点位 · 中断 {{ detail.gaps.length }} 处</span></div></div>
                  <div class="sw-timeline rec-timeline">
                    <template v-for="(e, i) in timeline" :key="i">
                      <div v-if="e.kind === 'gap'" class="sw-tl-item gap">
                        <div class="h">数据中断 · {{ fmtTime(e.g.from) }}–{{ fmtTime(e.g.to) }}</div>
                        <div class="n">{{ e.g.text }}</div>
                      </div>
                      <div v-else class="sw-tl-item" :class="{ done: focusNo === e.p.no }" @click="focusPoint(e.p)">
                        <div class="h"><b>点位 {{ e.p.no }}</b> {{ e.p.name }} <span class="muted">定位精度 {{ e.p.accuracy }}</span></div>
                        <div class="n">人员 {{ current.owner }} · 采集 {{ fmtDateTime(e.p.collectAt) }} / 平台接收 {{ fmtDateTime(e.p.receiveAt) }} <span class="muted">（{{ e.p.lagMin }} 分钟）</span></div>
                        <div class="n">{{ e.p.note }}</div>
                        <div class="sw-tag-row">
                          <el-tag v-for="ph in e.p.photos" :key="ph.label" size="small" type="info" effect="plain">{{ ph.label }} · {{ fmtTime(ph.at) }}</el-tag>
                          <el-tag v-if="!e.p.photos.length" size="small" type="warning" effect="plain">无照片</el-tag>
                          <el-tag v-if="e.p.issue" size="small" type="danger" effect="plain">{{ e.p.issue }}</el-tag>
                        </div>
                      </div>
                    </template>
                  </div>
                </div>
              </div>
            </el-tab-pane>

            <!-- Tab2 检查项与照片：逐条结论、未检原因、应拍未拍占位 -->
            <el-tab-pane :label="'检查项(' + detail.items.length + ')'" name="items">
              <div v-if="detail.missing.length" class="sw-banner warn">
                <span class="ico">!</span>
                <div>有 {{ detail.missing.length }} 个应拍检查项缺照片（{{ detail.missing.join('、') }}），照片位以「应拍未拍」占位，补拍后重新同步才转入已补正。</div>
              </div>
              <el-table :data="detail.items" size="small" height="350">
                <el-table-column label="检查项" min-width="186">
                  <template #default="{ row }"><div class="sw-strong">{{ row.name }}</div><div class="muted">{{ row.code }} · {{ row.type }}</div></template>
                </el-table-column>
                <el-table-column prop="point" label="检查点" min-width="144" />
                <el-table-column label="结果" width="94">
                  <template #default="{ row }"><el-tag size="small" :type="checkResultTone(row.result)" effect="light">{{ checkResultLabel(row.result) }}</el-tag></template>
                </el-table-column>
                <el-table-column label="备注" min-width="206">
                  <template #default="{ row }"><span :class="{ muted: !row.note }">{{ row.note || '—' }}</span></template>
                </el-table-column>
                <el-table-column label="未检原因" min-width="190">
                  <template #default="{ row }"><span v-if="row.skipReason" class="sw-note bad">{{ row.skipReason }}</span><span v-else class="muted">未检时必填</span></template>
                </el-table-column>
                <el-table-column label="证据附件" width="132">
                  <template #default="{ row }">
                    <el-tag v-if="row.photos" size="small" type="info" effect="plain">照片 {{ row.photos }} 张</el-tag>
                    <el-tag v-else-if="row.requirePhoto" size="small" type="warning" effect="plain">应拍未拍</el-tag>
                    <span v-else class="muted">无需照片</span>
                  </template>
                </el-table-column>
                <template #empty><div class="sw-empty">该记录还没有检查项结论。</div></template>
              </el-table>
              <div class="sw-drawer-sec" style="margin-top: 12px">
                <div class="st">现场照片（{{ photos.length }} 张，占位图标注拍摄时间与坐标）</div>
                <div v-if="photos.length || missingPhotoItems.length" class="pi-photo-grid">
                  <div v-for="(ph, i) in photos" :key="'p' + i" class="pi-photo rec-photo">
                    <span class="mark">{{ ph.mark }}</span>
                    <div>{{ ph.label }}<br /><span class="muted">{{ fmtDateTime(ph.at) }}</span><br /><span class="muted">{{ coordText(ph.coords) }}</span></div>
                  </div>
                  <div v-for="(it, i) in missingPhotoItems" :key="'m' + i" class="pi-photo missing rec-photo">
                    <span class="mark">应拍未拍</span>
                    <div>{{ it.name }}<br /><span class="muted">{{ it.point }}</span><br /><span class="muted">补拍后重新同步</span></div>
                  </div>
                </div>
                <div v-else class="sw-empty">该记录没有现场照片，也没有应拍未拍的检查项。</div>
              </div>
            </el-tab-pane>

            <!-- Tab3 问题与附件：问题卡片链接事件单，成果清单来自 ACHIEVEMENT_ROWS -->
            <el-tab-pane :label="'问题与附件(' + taskEvents.length + ')'" name="issue">
              <div class="sw-drawer-sec">
                <div class="st">问题卡片（与事件单双向链接）</div>
                <div v-if="!taskEvents.length" class="sw-empty">本次巡查未登记问题。</div>
                <div v-for="e in taskEvents" :key="e.id" class="sw-panel" style="margin-bottom: 10px">
                  <div class="sw-panel-head">
                    <div class="t">{{ e.id }}</div>
                    <div class="sp"><span class="muted">上报编号 {{ e.reportNo }}</span></div>
                    <el-tag size="small" :type="dictTone('level', e.level)" effect="light">{{ dictLabel('level', e.level) }}</el-tag>
                    <el-tag size="small" :type="dictTone('eventStatus', e.status)" effect="plain">{{ dictLabel('eventStatus', e.status) }}</el-tag>
                  </div>
                  <div class="sw-field-grid three">
                    <div class="sw-field"><div class="label">问题分类</div><div class="val">{{ e.category }}</div></div>
                    <div class="sw-field"><div class="label">对象 / 里程</div><div class="val">{{ objectName(e.objectId) }} · {{ e.mile }}</div></div>
                    <div class="sw-field"><div class="label">发现 / 接收时间</div><div class="val">{{ fmtDateTime(e.foundAt) }} / {{ fmtDateTime(e.receivedAt) }}</div></div>
                  </div>
                  <div class="sw-note">事件单 {{ e.id }} · 匹配规则 {{ e.assignRule.id }} {{ e.assignRule.version }}</div>
                </div>
              </div>
              <div class="sw-drawer-sec">
                <div class="st">关联成果（{{ taskAch.length }} 项）</div>
                <el-table :data="taskAch" size="small" height="240">
                  <el-table-column label="成果编号" width="150"><template #default="{ row }"><span class="sw-mono">{{ row.id }}</span></template></el-table-column>
                  <el-table-column prop="name" label="成果名称" min-width="180" />
                  <el-table-column label="类型" width="100">
                    <template #default="{ row }"><el-tag size="small" :type="dictTone('achType', row.type)" effect="light">{{ dictLabel('achType', row.type) }}</el-tag></template>
                  </el-table-column>
                  <el-table-column label="采集 / 接收" min-width="192">
                    <template #default="{ row }"><div>{{ fmtDateTime(row.collectAt) }}</div><div class="muted">{{ fmtDateTime(row.receiveAt) }}</div></template>
                  </el-table-column>
                  <el-table-column label="质量" width="100">
                    <template #default="{ row }"><el-tag size="small" :type="dictTone('quality', row.quality)" effect="plain">{{ dictLabel('quality', row.quality) }}</el-tag></template>
                  </el-table-column>
                  <el-table-column label="归档" width="108">
                    <template #default="{ row }"><el-tag size="small" :type="dictTone('archiveStatus', row.archive)" effect="plain">{{ dictLabel('archiveStatus', row.archive) }}</el-tag></template>
                  </el-table-column>
                  <template #empty><div class="sw-empty">本次任务还没有登记成果，可到航道巡查成果资料归档台账补充。</div></template>
                </el-table>
              </div>
              <div class="sw-drawer-sec">
                <div class="st">附件与回传文件</div>
                <div v-for="a in detail.attachments" :key="a.name" class="pi-file-row" :class="{ fail: !a.ok }">
                  <span class="nm">{{ a.name }}</span><span class="muted">{{ a.kind }} · {{ a.size }}</span>
                  <el-tag size="small" :type="a.ok ? 'success' : 'danger'" effect="plain">{{ a.ok ? '已接收' : '未接收' }}</el-tag>
                </div>
              </div>
            </el-tab-pane>

            <!-- Tab4 更正与同步：同步依据、待核查来源、版本留痕、核查记录 -->
            <el-tab-pane label="更正记录" name="log">
              <div class="sw-drawer-sec">
                <div class="st">同步依据（缺项数 / 已收文件 / 最后同步）</div>
                <div class="sw-field-grid three">
                  <div class="sw-field"><div class="label">同步状态</div><div class="val"><el-tag size="small" :type="dictTone('syncStatus', current.syncStatus)" effect="light">{{ dictLabel('syncStatus', current.syncStatus) }}</el-tag></div></div>
                  <div class="sw-field"><div class="label">应传 / 已收文件</div><div class="val">{{ detail.files.total }} / {{ detail.files.received }}</div></div>
                  <div class="sw-field"><div class="label">缺项数</div><div class="val">{{ detail.pending.length }} 项</div></div>
                  <div class="sw-field"><div class="label">采集 / 平台接收时间</div><div class="val">{{ fmtDateTime(detail.collectAt) }} / {{ fmtDateTime(detail.receiveAt) }}</div></div>
                  <div class="sw-field"><div class="label">最后同步时间</div><div class="val">{{ fmtDateTime(detail.lastSyncAt) }}</div></div>
                  <div class="sw-field"><div class="label">来源类型</div><div class="val">{{ detail.supplement ? '人工补录' : '自动回传' }}</div></div>
                </div>
                <div class="sw-field"><div class="label">来源采集编号（去重键）</div><div class="val sw-mono">{{ detail.sourceCollectNo || '—' }}</div></div>
                <div v-if="detail.supplement" class="sw-banner info" style="margin-top: 8px">
                  <span class="ico">i</span>
                  <div>补录人 {{ detail.supplement.by }} · 补录时间 {{ fmtDateTime(detail.supplement.at) }}<br />原因：{{ detail.supplement.reason }} · 现场状况：{{ detail.supplement.situation || '—' }} · 现场处理：{{ detail.supplement.handling || '—' }}</div>
                </div>
              </div>
              <div class="sw-drawer-sec">
                <div class="st">待核查项来源</div>
                <div v-if="checkSources.length" class="sw-tag-row">
                  <el-tag v-for="s in checkSources" :key="s" size="small" type="warning" effect="plain">{{ s }}</el-tag>
                </div>
                <div v-else class="sw-note">轨迹、定位、附件与检查项均无异常项。</div>
                <div v-if="detail.pending.length" class="sw-tag-row" style="margin-top: 8px">
                  <el-tag v-for="p in detail.pending" :key="p" size="small" type="danger" effect="plain">{{ p }}</el-tag>
                </div>
              </div>
              <div class="sw-drawer-sec">
                <div class="st">版本与更正（旧版只读留痕）</div>
                <div class="sw-timeline">
                  <div v-for="(c, i) in detail.corrections" :key="i" class="sw-tl-item" :class="{ done: c.kind === 'auto' }">
                    <div class="h"><b>{{ c.version }}</b> · {{ fmtDateTime(c.at) }} · {{ c.by }} <el-tag size="small" :type="c.kind === 'auto' ? 'info' : 'warning'" effect="plain">{{ c.kind === 'auto' ? '自动回传' : '更正版' }}</el-tag></div>
                    <div class="n">{{ c.reason }}</div>
                    <div v-if="c.eventId" class="sw-ref-line"><el-button link type="primary" size="small" @click="tab = 'issue'">关联事件单 {{ c.eventId }}</el-button></div>
                  </div>
                </div>
              </div>
              <div class="sw-drawer-sec">
                <div class="st">核查留痕</div>
                <div v-if="detail.verifiedBy" class="sw-note">核查人 {{ detail.verifiedBy }} · {{ fmtDateTime(detail.verifiedAt) }} 确认归档，原记录锁定。</div>
                <div v-for="(r, i) in taskReturns" :key="i" class="sw-ref-line">
                  <span>{{ fmtDateTime(r.at) }} · {{ r.by }} 退回</span>
                  <span class="sw-sub">{{ r.items.join('、') }} · {{ r.reason }}</span>
                </div>
                <div v-if="!detail.verifiedBy && !taskReturns.length" class="sw-note">尚无核查留痕；核查通过后记录锁定，修改需新建版本。</div>
              </div>
            </el-tab-pane>
          </el-tabs>

          <!-- 底部操作：无权限置灰并给所需岗位提示，数据仍完整可见 -->
          <div class="sw-actions" style="margin-top: 12px">
            <el-tooltip :disabled="can('record.sync')" :content="permTip('record.sync')" placement="top">
              <span><el-button size="small" :disabled="!can('record.sync') || current.syncStatus === 'synced'" @click="resync">重新同步</el-button></span>
            </el-tooltip>
            <el-tooltip :disabled="can('record.supplement')" :content="permTip('record.supplement')" placement="top">
              <span><el-button size="small" :disabled="!can('record.supplement')" @click="openSupplement(current)">补录说明</el-button></span>
            </el-tooltip>
            <el-tooltip :disabled="can('record.verify')" :content="permTip('record.verify')" placement="top">
              <span><el-button size="small" type="warning" plain :disabled="!can('record.verify')" @click="openBack">退回指定项</el-button></span>
            </el-tooltip>
            <el-tooltip :disabled="can('record.verify')" :content="permTip('record.verify')" placement="top">
              <span><el-button size="small" type="primary" :disabled="!can('record.verify') || current.checkStatus === 'archived'" @click="confirmArchive">确认归档</el-button></span>
            </el-tooltip>
          </div>
          <div class="sw-note" style="margin-top: 8px">无权操作时按钮置灰并提示所需岗位，台账与记录详情数据仍完整可见；已确认归档的记录锁定，修改须走更正流程生成新版本。</div>
        </template>

        <div v-else class="sw-panel" style="margin-top: 12px">
          <div class="sw-empty">该任务已下达，但现场还没有回传记录；任务状态为「{{ dictLabel('taskStatus', current.status) }}」，采集时间与平台接收时间均显示为未回传，可登记手工补录。</div>
          <div class="sw-actions" style="justify-content: center">
            <el-tooltip :disabled="can('record.supplement')" :content="permTip('record.supplement')" placement="top">
              <span><el-button size="small" type="primary" :disabled="!can('record.supplement')" @click="openSupplement(current)">手工补录</el-button></span>
            </el-tooltip>
          </div>
        </div>
      </template>
    </el-drawer>

    <!-- 手工补录：必须选任务 + 补录原因，记录标记「人工补录」 -->
    <el-dialog v-model="supOpen" title="手工补录 / 补录说明" width="640px">
      <el-form :model="supForm" label-width="96px" size="small">
        <el-form-item label="选择任务" required>
          <el-select v-model="supForm.taskId" filterable style="width: 100%" placeholder="选择需要补录的巡查任务">
            <el-option v-for="t in rows" :key="t.id" :label="t.id + ' · ' + segShort(t.segId) + ' · ' + fmtDate(t.workDate)" :value="t.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="补录原因" required>
          <el-select v-model="supForm.reason" style="width: 100%" placeholder="补录必须选择原因">
            <el-option v-for="r in SUPPLEMENT_REASONS" :key="r" :label="r" :value="r" />
          </el-select>
        </el-form-item>
        <el-form-item label="现场状况"><el-input v-model="supForm.situation" type="textarea" :rows="2" placeholder="天气、水况、通信与设备状态" /></el-form-item>
        <el-form-item label="检查结果">
          <el-select v-model="supForm.result" style="width: 100%">
            <el-option v-for="r in CHECK_RESULTS" :key="r.value" :label="r.label" :value="r.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="现场处理"><el-input v-model="supForm.handling" type="textarea" :rows="2" placeholder="现场处置措施与告知对象" /></el-form-item>
        <el-form-item label="问题类别">
          <el-select v-model="supForm.category" clearable style="width: 100%">
            <el-option v-for="c in CATEGORY_TREE" :key="c.id" :label="c.name" :value="c.name" />
          </el-select>
        </el-form-item>
        <el-form-item label="附件"><div class="pi-upload" style="width: 100%">补录照片、纸质记录扫描件（演示不实际上传，仅登记）</div></el-form-item>
      </el-form>
      <div class="sw-note warn">补录记录标记「人工补录」，与自动回传记录区分；采集时间按登记时间回填，平台接收时间与补录同一次同步。</div>
      <template #footer>
        <el-button size="small" @click="supOpen = false">取消</el-button>
        <el-button size="small" type="primary" @click="submitSupplement">确认补录</el-button>
      </template>
    </el-dialog>

    <!-- 退回指定项：只退列明项，记录转待核查，采集/接收时间保留 -->
    <el-dialog v-model="backOpen" title="退回指定项" width="560px">
      <el-form :model="backForm" label-width="90px" size="small">
        <el-form-item label="退回项" required>
          <el-select v-model="backForm.items" multiple collapse-tags style="width: 100%" placeholder="选择需要补正的检查项">
            <el-option v-for="p in detail ? detail.pending : []" :key="p" :label="p" :value="p" />
          </el-select>
        </el-form-item>
        <el-form-item label="退回原因" required><el-input v-model="backForm.reason" type="textarea" :rows="3" placeholder="指出依据不足、需补拍或需补测的内容" /></el-form-item>
      </el-form>
      <div class="sw-note">退回不删除记录：采集时间与平台接收时间保留，记录转为「待核查」，外业补正后重新回传。</div>
      <template #footer>
        <el-button size="small" @click="backOpen = false">取消</el-button>
        <el-button size="small" type="primary" @click="submitBack">确认退回</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
// 5.2.1.8.3 航道现场巡查记录登记台账：任务台账 → 记录详情（摘要吸顶 + 轨迹/检查项/问题/更正记录）
// 采集时间与平台接收时间成对保留；同步状态按「应传/已收文件 + 缺项数」判定；补录标记「人工补录」；归档后锁定。
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { ElMessage } from 'element-plus'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { SAMPLE_TAG, fmtDate, fmtTime, fmtDateTime, SEGMENTS, segShort, objectById, dictOptions, dictLabel, dictTone, ROLES, roleByValue, hasPerm, permTip, TASK_ROWS, planName, deviceName, EVENT_ROWS, ACHIEVEMENT_ROWS, CATEGORY_TREE, MAP_TILE, MAP_TILE_OPT, MAP_DEFAULT_CENTER } from '../mock/patrol-common.js'
import { recordOf, buildRecord, SYNC_GUIDE, CHECK_RESULTS, checkResultLabel, checkResultTone, SUPPLEMENT_REASONS } from '../mock/patrol-record.js'

const MIN = 60000
const role = ref('patrolAdmin')
const roleLabel = computed(() => roleByValue(role.value).label)
const can = (perm) => hasPerm(role.value, perm)

/* 台账与筛选 */
const rows = ref(TASK_ROWS.map((t) => ({ ...t })))
const emptyFilter = () => ({ date: null, seg: '', owner: '', sync: '', check: '' })
const draft = ref(emptyFilter())
const query = ref(emptyFilter())
const kpiFilter = ref('')
const owners = computed(() => Array.from(new Set(rows.value.map((t) => t.owner))))

const filtered = computed(() => rows.value.filter((t) => {
  if (query.value.seg && t.segId !== query.value.seg) return false
  if (query.value.owner && t.owner !== query.value.owner) return false
  if (query.value.sync && t.syncStatus !== query.value.sync) return false
  if (query.value.check && t.checkStatus !== query.value.check) return false
  if (query.value.date && fmtDate(t.workDate) !== fmtDate(query.value.date.getTime())) return false
  if (kpiFilter.value === 'issued' && t.status !== 'issued') return false
  if (kpiFilter.value === 'signed' && t.status !== 'signed') return false
  if (kpiFilter.value === 'done' && t.status !== 'done') return false
  if (kpiFilter.value === 'toCheck' && !(t.checkStatus === 'toCheck' || t.syncStatus === 'weak')) return false
  return true
}))

const pendingRows = computed(() => filtered.value.filter((t) => t.checkStatus === 'toCheck' || t.syncStatus !== 'synced').length)
const pendingItems = computed(() => filtered.value.reduce((s, t) => s + t.pendingCount, 0))
const pct = (a, b) => (b ? Math.round((a / b) * 100) + '%' : '—')
const rowClass = ({ row }) => (row.syncStatus === 'weak' ? 'sw-row-bad' : '')
const toggleKpi = (key) => { kpiFilter.value = kpiFilter.value === key ? '' : key }
const applyQuery = () => { query.value = { ...draft.value }; ElMessage.success('已按条件查询，共 ' + filtered.value.length + ' 条任务') }
const resetFilter = () => { draft.value = emptyFilter(); query.value = emptyFilter(); kpiFilter.value = '' }

/* KPI：按任务状态与核查/弱网分布，点击过滤 */
const kpis = computed(() => {
  const all = rows.value
  const count = (fn) => all.filter(fn).length
  const issued = count((t) => t.status === 'issued')
  const signed = count((t) => t.status === 'signed')
  const done = count((t) => t.status === 'done')
  const draftCount = count((t) => t.status === 'draft')
  const archived = count((t) => t.checkStatus === 'archived')
  const supplemented = count((t) => t.checkStatus === 'supplemented')
  const weak = count((t) => t.syncStatus === 'weak')
  const need = count((t) => t.checkStatus === 'toCheck' || t.syncStatus === 'weak')
  const pending = all.reduce((s, t) => s + t.pendingCount, 0)
  return [
    { key: '', label: '任务总数', value: all.length, tone: 'info', foot: '草稿 ' + draftCount + ' 条尚未下达，不计入回传统计' },
    { key: 'issued', label: '已下达待签收', value: issued, tone: 'info', foot: '下达后 24 h 未签收需外业负责人催办' },
    { key: 'signed', label: '已签收执行中', value: signed, tone: 'warn', foot: '现场回传中，接收时间随回传实时更新' },
    { key: 'done', label: '已完成', value: done, tone: 'ok', foot: '已确认归档 ' + archived + ' 条 · 已补正 ' + supplemented + ' 条' },
    { key: 'toCheck', label: '待核查 / 弱网', value: need, tone: 'bad', foot: '待补项 ' + pending + ' 项 · 弱网缺项 ' + weak + ' 条' }
  ]
})

/* 记录出口：补录记录叠加人工补录信息与回填时间 */
const supplements = ref({})
const resyncAt = ref({})
const recOf = (task) => {
  if (!task) return null
  const sup = supplements.value[task.id]
  let base = recordOf(task)
  if (!base && sup) base = buildRecord(task, { start: sup.at - 75 * MIN })
  if (!base) return null
  const merged = { ...base }
  if (sup) {
    merged.sourceType = 'manual'
    merged.supplement = sup
    merged.collectAt = sup.at
    merged.receiveAt = sup.at + 5 * MIN
    merged.lastSyncAt = sup.at + 6 * MIN
  }
  if (resyncAt.value[task.id]) merged.lastSyncAt = resyncAt.value[task.id]
  return merged
}
const delayText = (rec) => (rec && rec.collectAt && rec.receiveAt ? '采集后 ' + Math.round((rec.receiveAt - rec.collectAt) / MIN) + ' 分钟接收' : '—')
const syncBasis = (row) => {
  const rec = recOf(row)
  if (!rec) return row.status === 'issued' || row.status === 'draft' ? '任务未开始，尚未回传' : '尚无回传记录'
  const lack = Math.max(rec.files.total - rec.files.received, 0)
  if (row.syncStatus === 'synced') return '收文件 ' + rec.files.received + '/' + rec.files.total + ' · 最后同步 ' + fmtTime(rec.lastSyncAt)
  return '收文件 ' + rec.files.received + '/' + rec.files.total + ' · 缺 ' + lack + ' 份' + (rec.supplement ? ' · 已补录' : '')
}

/* 抽屉与明细 */
const drawerOpen = ref(false)
const current = ref(null)
const tab = ref('track')
const focusNo = ref(1)
const detail = computed(() => (current.value ? recOf(current.value) : null))
const taskEvents = computed(() => (current.value ? EVENT_ROWS.filter((e) => e.taskId === current.value.id) : []))
const taskAch = computed(() => (current.value ? ACHIEVEMENT_ROWS.filter((a) => a.taskId === current.value.id) : []))
const photos = computed(() => {
  if (!detail.value) return []
  const out = []
  detail.value.points.forEach((p) => p.photos.forEach((ph) => out.push({ ...ph, mark: '点位 ' + p.no })))
  return out
})
const missingPhotoItems = computed(() => (detail.value ? detail.value.items.filter((it) => it.requirePhoto && !it.photos) : []))
// 点位与数据中断按时间合并，缺段在时间轴上同样留白
const timeline = computed(() => {
  if (!detail.value) return []
  const list = detail.value.points.map((p) => ({ kind: 'point', at: p.collectAt, p }))
  detail.value.gaps.forEach((g) => list.push({ kind: 'gap', at: g.from, g }))
  return list.sort((a, b) => a.at - b.at)
})
const accuracyNum = (p) => Number(String(p.accuracy).replace(/[^0-9.]/g, ''))
const checkSources = computed(() => {
  if (!detail.value) return []
  const out = []
  if (detail.value.gaps.length) out.push('轨迹中断 ' + detail.value.gaps.length + ' 处')
  const low = detail.value.points.filter((p) => accuracyNum(p) > 10).length
  if (low) out.push('定位精度不足 ' + low + ' 点')
  const lack = detail.value.files.total - detail.value.files.received
  if (lack > 0) out.push('附件未传 ' + lack + ' 份')
  if (detail.value.deviation) out.push('偏航 1 段')
  const skip = detail.value.items.filter((it) => it.result === 'skip').length
  if (skip) out.push('漏检点 ' + skip + ' 个')
  return out
})
const syncBanner = computed(() => {
  if (!current.value) return null
  const rec = detail.value
  if (!rec) return { tone: 'info', title: '尚未回传', text: '任务已下达，现场还没有回传记录；可登记手工补录，补录记录会标记「人工补录」。' }
  const guide = SYNC_GUIDE[current.value.syncStatus] || SYNC_GUIDE.partial
  const lack = Math.max(rec.files.total - rec.files.received, 0)
  let text = guide.text
  if (current.value.syncStatus !== 'synced') {
    text = '同步依据：缺项 ' + rec.pending.length + ' 项 · 已收文件 ' + rec.files.received + '/' + rec.files.total + '（缺 ' + lack + ' 份）· 最后同步 ' + fmtDateTime(rec.lastSyncAt)
  }
  if (rec.supplement) text += ' · 补录人 ' + rec.supplement.by + '，补录时间 ' + fmtDateTime(rec.supplement.at)
  return { tone: guide.tone, title: guide.title, text }
})
const returns = ref([])
const taskReturns = computed(() => (current.value ? returns.value.filter((r) => r.taskId === current.value.id) : []))
const objectName = (id) => { const o = objectById(id); return o ? o.name : '—' }
const coordText = (c) => (c && c.length === 2 ? c[0].toFixed(5) + ', ' + c[1].toFixed(5) : '坐标缺失')
const openDrawer = (row) => { current.value = row; tab.value = 'track'; focusNo.value = 1; drawerOpen.value = true }

/* 地图：计划路线虚线 / 实际轨迹分段实线 / 打卡点 / 中断留白 */
let map = null
let baseLayer = null
let pointLayer = null
const mapEl = ref(null)
const pinColor = (p) => (p.issue ? 'red' : accuracyNum(p) > 10 ? 'amber' : 'green')

const paintBase = () => {
  if (!map || !detail.value || !current.value) return
  if (baseLayer) map.removeLayer(baseLayer)
  baseLayer = L.layerGroup().addTo(map)
  const seg = SEGMENTS.find((s) => s.id === current.value.segId)
  if (seg) L.polyline(seg.path, { color: '#1845a0', weight: 2, dashArray: '8 6', opacity: 0.75 }).addTo(baseLayer)
  detail.value.track.forEach((part) => L.polyline(part, { color: '#01b27c', weight: 4, opacity: 0.9 }).addTo(baseLayer))
  ;(detail.value.deviationLegs || []).forEach((leg) => L.polyline(leg, { color: '#f0a020', weight: 5, opacity: 0.95 }).addTo(baseLayer))
  detail.value.gaps.forEach((g) => {
    L.circleMarker(g.coords, { radius: 5, color: '#8a99ad', weight: 1, fillColor: '#fff', fillOpacity: 1 }).addTo(baseLayer)
    L.marker(g.coords, { icon: L.divIcon({ className: 'rec-gap-wrap', html: '<i class="pin-label gray">数据中断</i>', iconSize: [64, 18], iconAnchor: [32, 24] }) }).addTo(baseLayer)
  })
  const all = detail.value.track.flat()
  if (all.length) map.fitBounds(L.latLngBounds(all), { padding: [26, 26], maxZoom: 14 })
}

const paintPoints = () => {
  if (!map || !detail.value) return
  if (pointLayer) map.removeLayer(pointLayer)
  pointLayer = L.layerGroup().addTo(map)
  detail.value.points.forEach((p) => {
    const mk = L.marker(p.coords, { icon: L.divIcon({ className: 'rec-dot', html: '<i class="pin-label ' + pinColor(p) + '">' + p.no + '</i>', iconSize: [22, 22], iconAnchor: [11, 11] }) }).addTo(pointLayer)
    mk.bindTooltip('点位 ' + p.no + ' · ' + p.name, { direction: 'top' })
    mk.on('click', () => focusPoint(p))
    if (focusNo.value === p.no) L.circleMarker(p.coords, { radius: 12, color: '#006fff', weight: 2, fill: false }).addTo(pointLayer)
    if (p.issue) L.marker(p.coords, { icon: L.divIcon({ className: 'rec-dot', html: '<i class="pi-flag"></i>', iconSize: [16, 20], iconAnchor: [8, 20] }) }).addTo(pointLayer)
  })
}

const ensureMap = () => {
  if (!mapEl.value || map) return
  map = L.map(mapEl.value, { zoomControl: true, attributionControl: false }).setView(MAP_DEFAULT_CENTER, 12)
  L.tileLayer(MAP_TILE, MAP_TILE_OPT).addTo(map)
  paintBase()
  paintPoints()
}
const focusPoint = (p) => { focusNo.value = p.no; if (!map) return; map.setView(p.coords, 15); paintPoints() }
const onDrawerOpened = () => {
  if (tab.value !== 'track' || !detail.value) return
  ensureMap()
  setTimeout(() => { if (map) { map.invalidateSize(); paintBase(); paintPoints() } }, 120)
}
const destroyMap = () => { if (!map) return; map.remove(); map = null; baseLayer = null; pointLayer = null }

watch(tab, async (v) => {
  if (v !== 'track' || !drawerOpen.value || !detail.value) return
  await nextTick()
  ensureMap()
  setTimeout(() => { if (map) { map.invalidateSize(); paintBase(); paintPoints() } }, 120)
})
onBeforeUnmount(destroyMap)

/* 补录 / 退回 / 同步 / 归档 */
const supOpen = ref(false)
const supForm = ref({ taskId: '', reason: '', situation: '', result: 'ok', handling: '', category: '' })
const openSupplement = (task) => {
  if (!can('record.supplement')) { ElMessage.warning(permTip('record.supplement')); return }
  supForm.value = { taskId: task ? task.id : '', reason: '', situation: '', result: 'ok', handling: '', category: '' }
  supOpen.value = true
}
const submitSupplement = () => {
  const f = supForm.value
  if (!f.taskId || !f.reason) { ElMessage.warning('手工补录必须选择任务并填写补录原因'); return }
  const at = Date.now()
  supplements.value = { ...supplements.value, [f.taskId]: { by: roleLabel.value, at, reason: f.reason, situation: f.situation, result: f.result, handling: f.handling, category: f.category } }
  const row = rows.value.find((r) => r.id === f.taskId)
  if (row && row.checkStatus === 'archived') row.checkStatus = 'toCheck'
  supOpen.value = false
  ElMessage.success('补录已登记，记录标记「人工补录」；采集时间按登记时间回填，接收时间同一次同步')
}

const backOpen = ref(false)
const backForm = ref({ items: [], reason: '' })
const openBack = () => {
  if (!can('record.verify')) { ElMessage.warning(permTip('record.verify')); return }
  backForm.value = { items: [], reason: '' }
  backOpen.value = true
}
const submitBack = () => {
  if (!backForm.value.items.length || !backForm.value.reason) { ElMessage.warning('请选择退回项并填写退回原因'); return }
  if (!current.value) return
  current.value.checkStatus = 'toCheck'
  returns.value = [{ taskId: current.value.id, items: backForm.value.items, reason: backForm.value.reason, by: roleLabel.value, at: Date.now() }, ...returns.value]
  backOpen.value = false
  ElMessage.success('已退回 ' + backForm.value.items.length + ' 项，记录转为「待核查」')
}

const resync = () => {
  if (!can('record.sync')) { ElMessage.warning(permTip('record.sync')); return }
  if (!current.value || !detail.value) return
  const at = Date.now()
  resyncAt.value = { ...resyncAt.value, [current.value.id]: at }
  ElMessage.success('已发起重新同步；最后同步时间更新为 ' + fmtDateTime(at) + '，采集时间与首次接收时间保留')
}

const confirmArchive = () => {
  if (!can('record.verify')) { ElMessage.warning(permTip('record.verify')); return }
  if (!current.value || !detail.value) { ElMessage.warning('没有现场记录可归档'); return }
  if (detail.value.pending.length || detail.value.missing.length) {
    ElMessage.warning('仍有 ' + detail.value.pending.length + ' 项待补、' + detail.value.missing.length + ' 项缺照片，补正后才能确认归档')
    return
  }
  current.value.checkStatus = 'archived'
  ElMessage.success('已确认归档，原记录锁定；后续修改需走更正流程生成新版本')
}

const reload = () => {
  rows.value = TASK_ROWS.map((t) => ({ ...t }))
  supplements.value = {}
  resyncAt.value = {}
  returns.value = []
  drawerOpen.value = false
  ElMessage.success('现场记录台账已刷新（示例数据）')
}
</script>

<style scoped>
/* 抽屉摘要吸顶、地图与时间轴（KPI 选中态由 patrol-inspection.css 的 .sw-kpi.on 提供） */
.rec-hero { margin-bottom: 6px; padding-bottom: 8px; }
.rec-map { height: 420px; }
.rec-timeline { max-height: 508px; overflow: auto; padding-right: 4px; }
.rec-timeline .sw-tl-item { cursor: pointer; padding-top: 4px; padding-bottom: 10px; }
.rec-timeline .sw-tl-item:hover { background: #f7fbff; }
.sw-tl-item.gap { border-left-style: dashed; }
.sw-tl-item.gap::before { background: #c3cfdd; box-shadow: 0 0 0 1px #dde5ee; }

/* 照片占位：底部标注拍摄时间与坐标 */
.rec-photo { height: 116px; align-items: flex-start; padding-top: 24px; }

/* 地图图例 */
.rec-ln { display: inline-block; width: 16px; height: 0; border-top: 2px solid #01b27c; vertical-align: middle; margin-right: 5px; }
.rec-ln.dash { border-top-style: dashed; border-color: #1845a0; }
.rec-ln.dot { width: 9px; height: 9px; border: 0; border-radius: 50%; background: #006fff; }
.rec-ln.flag { width: 9px; height: 9px; border: 0; background: #e04a4a; transform: rotate(45deg); }
.rec-ln.gap { border-top-style: dashed; border-color: #8a99ad; }
.rec-ln.dev { border-top-width: 3px; border-color: #f0a020; }
</style>

