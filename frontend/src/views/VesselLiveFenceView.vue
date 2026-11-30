<template>
  <div class="page-wrap live-page">
    <div class="toolbar-title">
      <div class="bar"></div>
      <h3>实时动态与围栏</h3>
      <span class="sub">实时监控 · 轨迹回放 · 围栏管理 · 告警记录</span>
      <span class="sample-tag">示例数据</span>
      <div class="head-right">
        <span v-if="lastOkAt" class="ok-at">上次成功更新 {{ lastOkAt }}</span>
        <el-button v-if="tab === 'monitor'" size="default" @click="verifyOpen = true">定位接入核验</el-button>
        <el-button v-if="tab === 'monitor'" size="default" :loading="loading" @click="refreshLive">刷新船位</el-button>
      </div>
    </div>

    <div v-if="linkFailed" class="link-banner">
      <span class="lb-icon">!</span>
      <div class="lb-body">
        <b>定位链路异常，实时位置可能不完整</b>
        <span>最近一次成功更新时间 {{ lastOkAt }}；已超时船舶仍显示最后有效位置，恢复后自动补算。</span>
      </div>
      <el-button size="small" @click="refreshLive">重试</el-button>
    </div>

    <el-tabs v-model="tab" class="main-tabs" @tab-change="onTabChange">
      <!-- ============================ 实时监控 ============================ -->
      <el-tab-pane label="实时监控" name="monitor">
        <div class="monitor-grid">
          <div class="mon-left panel">
            <el-input v-model="keyword" size="small" placeholder="按编码或船名搜索" clearable class="mon-search" />
            <div class="mon-filters">
              <el-select v-model="filters.type" size="small" placeholder="船型" clearable>
                <el-option v-for="o in typeOptions" :key="o.value" :label="o.label" :value="o.value" />
              </el-select>
              <el-select v-model="filters.unit" size="small" placeholder="单位" clearable filterable>
                <el-option v-for="u in unitOptions" :key="u" :label="u" :value="u" />
              </el-select>
              <el-select v-model="filters.live" size="small" placeholder="定位状态" clearable>
                <el-option v-for="s in liveOptions" :key="s" :label="s" :value="s" />
              </el-select>
              <el-select v-model="filters.work" size="small" placeholder="作业状态" clearable>
                <el-option v-for="o in workOptions" :key="o.value" :label="o.label" :value="o.value" />
              </el-select>
            </div>
            <div class="mon-count">
              匹配 <b>{{ monRows.length }}</b> / {{ vessels.length }} 艘 · 有效 {{ liveCount('有效') }} · 待核查 {{ liveCount('待核验') }}
            </div>
            <div class="mon-list">
              <div
                v-for="v in monRows"
                :key="v.id"
                class="v-card"
                :class="{ active: selId === v.id }"
                @click="pickVessel(v.id)"
              >
                <div class="vc-head">
                  <span class="vc-dot" :style="{ background: liveColor(v.live.status) }"></span>
                  <span class="vc-name">{{ v.name }}</span>
                  <span class="vc-badge">{{ sourceShort(v.live.source) }}</span>
                </div>
                <div class="vc-meta">
                  <span class="vc-code">{{ v.vesselNo }}</span>
                  <span class="vc-time">{{ v.live.collectAt ? timeAgo(v.live.collectAt) : '无采集' }}</span>
                </div>
                <div class="vc-foot">
                  <span class="vc-status" :style="{ color: liveColor(v.live.status) }">{{ v.live.status }}</span>
                  <span v-if="v.alarmCount" class="vc-alarm">{{ v.alarmCount }} 条告警</span>
                  <span v-else class="vc-alarm none">无告警</span>
                </div>
              </div>
              <div v-if="!monRows.length" class="empty-block">没有符合条件的船舶</div>
            </div>
          </div>

          <div class="mon-map">
            <div id="live-map" ref="mainEl" class="map-box"></div>
            <div class="map-tools">
              <div class="mt-group">
                <button class="mt-btn" title="放大" @click="zoomBy(1)">+</button>
                <button class="mt-btn" title="缩小" @click="zoomBy(-1)">−</button>
              </div>
              <button class="mt-btn wide" @click="backToRegion">回到辖区</button>
            </div>
            <div class="map-layers">
              <el-popover placement="bottom-end" width="176" trigger="click">
                <template #reference>
                  <button class="mt-btn wide">图层</button>
                </template>
                <div class="layer-box">
                  <el-checkbox v-model="layerOn.vessel" @change="drawMonitor">船位</el-checkbox>
                  <el-checkbox v-model="layerOn.trail" @change="drawMonitor">最近航迹</el-checkbox>
                  <el-checkbox v-model="layerOn.fence" @change="drawMonitor">围栏</el-checkbox>
                  <el-checkbox v-model="layerOn.base" @change="drawMonitor">底图要素</el-checkbox>
                  <div class="layer-tip">经授权底图要素：航道、锚地与作业区边界</div>
                </div>
              </el-popover>
            </div>
            <div class="map-track" :class="{ off: !autoTrack }">
              <el-switch v-model="autoTrack" size="small" />
              <span>自动跟踪</span>
              <span class="mt-hint">{{ autoTrack ? '选中船舶后地图跟随' : '地图由用户控制' }}</span>
            </div>
            <div class="map-legend">
              <div class="lg-title">定位状态</div>
              <div v-for="(m, k) in LIVE_STATUS_META" :key="k" class="lg-row">
                <i class="lg-dot" :style="{ background: m.color }"></i>{{ k }}
              </div>
              <div class="lg-row"><i class="lg-ring"></i>最后有效位置</div>
              <div class="lg-sample">示例数据</div>
            </div>
          </div>

          <div class="mon-right panel">
            <template v-if="sel">
              <div class="mr-head">
                <div>
                  <div class="mr-name">{{ sel.name }}</div>
                  <div class="mr-code">{{ sel.vesselNo }}</div>
                </div>
                <el-tag size="small" :type="liveTagType(sel.live.status)">{{ sel.live.status }}</el-tag>
              </div>
              <div class="mr-rows">
                <div class="mr-row"><label>作业状态</label><span>{{ workLabel(sel.workStatus) }}</span></div>
                <div class="mr-row"><label>实时位置</label><span>{{ posText(sel) }}</span></div>
                <div class="mr-row"><label>航速（节）</label><span>{{ sel.live.speed != null ? sel.live.speed : '—' }}</span></div>
                <div class="mr-row"><label>航向（°）</label><span>{{ sel.live.heading != null ? sel.live.heading : '—' }}</span></div>
                <div class="mr-row"><label>定位源</label><span>{{ sel.live.source }}</span></div>
                <div class="mr-row"><label>采集时间</label><span>{{ sel.live.collectAt || '—' }}</span></div>
                <div class="mr-row" v-if="sel.live.status === '已超时'"><label>最后有效</label><span>{{ sel.live.lastFixAt }} · {{ coordText(sel.live.lastFixLon, sel.live.lastFixLat) }}</span></div>
                <div class="mr-row" v-if="sel.live.status === '暂无定位'"><label>最后有效</label><span>{{ sel.live.lastFixAt }}</span></div>
                <div class="mr-row"><label>管理单位</label><span>{{ sel.unitName }}</span></div>
              </div>
              <div class="mr-note" v-if="sel.live.status !== '有效'">
                {{ sel.live.status === '待核验' ? '该船报文未通过归属核验，暂不作为围栏判定依据。' : '定位已超时，围栏判定暂停，恢复后从首个有效位置重新收集证据。' }}
              </div>
              <div class="mr-actions">
                <el-button size="small" @click="gotoArchive">船舶档案</el-button>
                <el-button size="small" type="primary" @click="startReplayFor(sel)">轨迹回放</el-button>
              </div>
            </template>
            <template v-else>
              <div class="mr-empty-head">
                <span>待核查告警（{{ pendingAlarms.length }}）</span>
                <el-button link type="primary" size="small" @click="tab = 'alarm'">全部</el-button>
              </div>
              <div class="mr-summary" v-for="a in pendingAlarms.slice(0, 6)" :key="a.id" @click="openAlarm(a)">
                <div class="ms-top">
                  <span class="ms-level" :style="{ background: levelColor(a.alarmLevel) }">{{ ALARM_LEVEL_LABEL[a.alarmLevel] }}</span>
                  <span class="ms-name">{{ a.shipName }}</span>
                </div>
                <div class="ms-ev">{{ alarmTypeLabel(a.alarmType) }} · {{ a.fenceName }}</div>
                <div class="ms-time">{{ a.alarmTime }} · 共 {{ a.count || 1 }} 次</div>
              </div>
              <div v-if="!pendingAlarms.length" class="empty-block small">暂无待核查告警</div>
              <div class="mr-hint">选择左侧船舶可查看实时位置、来源与采集时间</div>
            </template>
          </div>
        </div>
      </el-tab-pane>

      <!-- ============================ 轨迹回放 ============================ -->
      <el-tab-pane label="轨迹回放" name="replay">
        <div class="replay-wrap">
          <div class="replay-bar panel">
            <el-select v-model="replay.shipId" size="small" filterable placeholder="选择船舶" style="width: 200px" @change="queryReplay">
              <el-option v-for="v in vessels" :key="v.id" :label="v.name + ' · ' + v.vesselNo" :value="v.id" />
            </el-select>
            <el-date-picker
              v-model="replay.range"
              type="datetimerange"
              size="small"
              value-format="YYYY-MM-DD HH:mm:ss"
              start-placeholder="开始时间"
              end-placeholder="结束时间"
              style="width: 330px"
            />
            <el-select v-model="replay.source" size="small" clearable placeholder="定位源" style="width: 130px">
              <el-option v-for="s in sources" :key="s" :label="s" :value="s" />
            </el-select>
            <el-button size="small" type="primary" @click="queryReplay">查询</el-button>
            <span class="rb-hint">按采集时间排序，连续段实线、中断处断开，不做插补</span>
          </div>

          <div class="replay-body">
            <div class="replay-main">
              <div id="replay-map" ref="replayEl" class="map-box replay-map"></div>
              <div v-if="replay.loading" class="map-mask">轨迹加载中…</div>
              <div v-if="!replay.loading && !replay.list.length" class="map-empty">
                <div>该时段暂无可回放轨迹</div>
                <el-button size="small" @click="resetReplayRange">调整时段</el-button>
              </div>
              <div class="timeline panel">
                <button class="tl-btn" @click="togglePlay">{{ replay.playing ? '暂停' : '播放' }}</button>
                <el-select v-model="replay.speed" size="small" style="width: 86px">
                  <el-option :value="1" label="1×" />
                  <el-option :value="2" label="2×" />
                  <el-option :value="4" label="4×" />
                </el-select>
                <el-slider
                  v-model="replay.idx"
                  class="tl-slider"
                  :max="Math.max(0, replay.list.length - 1)"
                  :show-tooltip="false"
                  :disabled="!replay.list.length"
                  @input="onScrub"
                />
                <span class="tl-time">{{ replay.list.length ? replay.list[replay.idx].collectAt : '—' }}</span>
                <span class="tl-count">{{ replay.list.length ? replay.idx + 1 : 0 }} / {{ replay.list.length }} 点</span>
              </div>
            </div>
            <div class="replay-side panel">
              <div class="rs-head">当前点</div>
              <template v-if="replayPoint">
                <div class="rs-row"><label>经纬度</label><span>{{ coordText(replayPoint.lon, replayPoint.lat) }}</span></div>
                <div class="rs-row"><label>采集时间</label><span>{{ replayPoint.collectAt }}</span></div>
                <div class="rs-row"><label>来源</label><span>{{ replayPoint.dataSource }}</span></div>
                <div class="rs-row"><label>航速（节）</label><span>{{ replayPoint.speed != null ? replayPoint.speed : '—' }}</span></div>
                <div class="rs-row"><label>航向（°）</label><span>{{ replayPoint.heading != null ? replayPoint.heading : replayPoint.course != null ? replayPoint.course : '—' }}</span></div>
                <div class="rs-row"><label>导航状态</label><span>{{ navLabel(replayPoint.navStatus) }}</span></div>
                <div class="rs-alarm" v-if="replayAlarm">
                  <div>该时段存在告警</div>
                  <el-button link type="primary" size="small" @click="openAlarm(replayAlarm)">查看告警记录</el-button>
                </div>
              </template>
              <div v-else class="empty-block small">拖动时轴查看最近有效点</div>
              <div class="rs-head second">数据缺口（{{ replay.gaps.length }}）</div>
              <div class="rs-gap" v-for="(g, i) in replay.gaps" :key="i">
                中断 {{ g.from.slice(5, 16) }} → {{ g.to.slice(5, 16) }}（{{ g.min }} 分钟）
              </div>
              <div v-if="!replay.gaps.length" class="rs-muted">该时段定位连续，无缺口</div>
              <div class="rs-muted" v-if="replay.list.length">起点 {{ replay.list[0].collectAt.slice(5, 16) }} · 终点 {{ replay.list[replay.list.length - 1].collectAt.slice(5, 16) }}</div>
            </div>
          </div>
        </div>
      </el-tab-pane>

      <!-- ============================ 围栏管理 ============================ -->
      <el-tab-pane label="围栏管理" name="fence">
        <div class="fence-wrap">
          <div class="fence-bar panel">
            <el-button size="small" type="primary" @click="openEditor('create')">新建围栏</el-button>
            <el-input v-model="fenceFilter.keyword" size="small" placeholder="围栏名称" clearable style="width: 160px" />
            <el-select v-model="fenceFilter.type" size="small" placeholder="类型" clearable style="width: 130px">
              <el-option v-for="o in fenceTypes" :key="o.value" :label="o.label" :value="o.value" />
            </el-select>
            <el-select v-model="fenceFilter.stage" size="small" placeholder="状态" clearable style="width: 140px">
              <el-option v-for="s in stages" :key="s" :label="s" :value="s" />
            </el-select>
            <el-date-picker v-model="fenceFilter.date" type="date" size="small" value-format="YYYY-MM-DD" placeholder="生效日期" style="width: 148px" />
            <el-select v-model="fenceFilter.vessel" size="small" clearable filterable placeholder="适用船舶" style="width: 170px">
              <el-option v-for="v in vessels" :key="v.id" :label="v.name" :value="v.id" />
            </el-select>
            <span class="fb-hint">草稿、待生效、生效、停用、过期分状态管理；历史版本可查</span>
          </div>
          <div class="fence-body">
            <div class="fence-table panel">
              <el-table :data="fenceRows" size="small" height="calc(100vh - 330px)" @row-click="previewFence">
                <el-table-column label="围栏名称" min-width="140">
                  <template #default="{ row }">
                    <div class="ft-name" :title="row.name">{{ row.name }}</div>
                    <div class="ft-code">{{ row.fenceNo }}</div>
                  </template>
                </el-table-column>
                <el-table-column label="类型" width="80">
                  <template #default="{ row }">{{ fenceTypeLabel(row.fenceType) }}</template>
                </el-table-column>
                <el-table-column label="关联船舶 / 船组" prop="objects" min-width="108" show-overflow-tooltip />
                <el-table-column label="生效时段" width="146">
                  <template #default="{ row }">{{ row.validFrom }} ~ {{ row.validTo }}</template>
                </el-table-column>
                <el-table-column label="规则摘要" prop="policy" min-width="145" show-overflow-tooltip />
                <el-table-column label="版本" width="56">
                  <template #default="{ row }">{{ row.version }}</template>
                </el-table-column>
                <el-table-column label="状态" width="88">
                  <template #default="{ row }">
                    <el-tag size="small" :type="stageTag(row.stage)">{{ row.stage }}</el-tag>
                  </template>
                </el-table-column>
                <el-table-column label="操作" width="176" fixed="right">
                  <template #default="{ row }">
                    <el-button link type="primary" size="small" @click.stop="openFenceDetail(row)">详情</el-button>
                    <el-button v-if="canEditFence(row)" link type="primary" size="small" @click.stop="openEditor('edit', row)">编辑草稿</el-button>
                    <el-button v-if="canPublishFence(row)" link type="primary" size="small" @click.stop="askPublish(row)">发布</el-button>
                    <el-button v-if="canStopFence(row)" link type="danger" size="small" @click.stop="askStop(row)">停用</el-button>
                  </template>
                </el-table-column>
              </el-table>
            </div>
            <div class="fence-map-panel panel">
              <div class="fmp-head">
                <span>地图预览</span>
                <span class="fmp-hint">{{ previewFenceName || '点击表格行预览围栏与关联船舶' }}</span>
              </div>
              <div id="fence-map" ref="fenceEl" class="map-box fence-map"></div>
              <div class="fence-legend">
                <span><i class="fl-poly danger"></i>作业禁区</span>
                <span><i class="fl-poly safe"></i>安全作业区</span>
                <span><i class="fl-poly route"></i>偏航走廊</span>
                <span class="fl-sample">示例数据</span>
              </div>
            </div>
          </div>
        </div>
      </el-tab-pane>

      <!-- ============================ 告警记录 ============================ -->
      <el-tab-pane label="告警记录" name="alarm">
        <div class="alarm-wrap">
          <div class="alarm-stats panel">
            <div class="as-item pending" :class="{ on: alarmFilter.status === 'pending' }" @click="setAlarmStatus('pending')">
              <b>{{ alarmCount('pending') + alarmCount('checking') }}</b><span>待确认</span>
            </div>
            <div class="as-item checking" :class="{ on: alarmFilter.status === 'checking' }" @click="setAlarmStatus('checking')">
              <b>{{ alarmCount('checking') }}</b><span>核查中</span>
            </div>
            <div class="as-item closed" :class="{ on: alarmFilter.status === 'closed' }" @click="setAlarmStatus('closed')">
              <b>{{ alarmCount('handled') + alarmCount('ignored') }}</b><span>已关闭</span>
            </div>
            <div class="as-hint">同一船、同规则版本、同类型持续越界合并为一条事件并记录次数；恢复后再次触发才建新事件</div>
          </div>
          <div class="alarm-bar panel">
            <el-date-picker v-model="alarmFilter.range" type="datetimerange" size="small" value-format="YYYY-MM-DD HH:mm:ss" start-placeholder="开始时间" end-placeholder="结束时间" style="width: 320px" />
            <el-select v-model="alarmFilter.ship" size="small" clearable filterable placeholder="船舶" style="width: 150px">
              <el-option v-for="v in vessels" :key="v.id" :label="v.name" :value="v.id" />
            </el-select>
            <el-select v-model="alarmFilter.type" size="small" clearable placeholder="事件类型" style="width: 140px">
              <el-option v-for="(l, k) in ALARM_TYPE_LABEL" :key="k" :label="l" :value="k" />
            </el-select>
            <el-select v-model="alarmFilter.fence" size="small" clearable placeholder="围栏" style="width: 170px">
              <el-option v-for="f in fences" :key="f.id" :label="f.name" :value="f.id" />
            </el-select>
            <el-select v-model="alarmFilter.level" size="small" clearable placeholder="等级" style="width: 110px">
              <el-option v-for="(l, k) in ALARM_LEVEL_LABEL" :key="k" :label="l" :value="k" />
            </el-select>
            <el-select v-model="alarmFilter.status" size="small" clearable placeholder="处理状态" style="width: 120px">
              <el-option label="待确认" value="pending" />
              <el-option label="核查中" value="checking" />
              <el-option label="已关闭" value="closed" />
            </el-select>
            <el-button size="small" type="primary" @click="queryAlarms">查询</el-button>
            <el-button size="small" @click="resetAlarmFilter">重置</el-button>
          </div>
          <div class="alarm-table panel">
            <el-table :data="alarmRows" size="small" height="calc(100vh - 330px)" @row-click="openAlarm">
              <el-table-column label="事件编号" prop="alarmNo" width="128" />
              <el-table-column label="船舶" min-width="130">
                <template #default="{ row }">{{ row.shipName }}<span class="at-code">{{ row.vesselNo }}</span></template>
              </el-table-column>
              <el-table-column label="事件类型" width="140">
                <template #default="{ row }">{{ alarmTypeLabel(row.alarmType) }}</template>
              </el-table-column>
              <el-table-column label="首次触发" width="150">
                <template #default="{ row }">{{ row.firstTime }}</template>
              </el-table-column>
              <el-table-column label="最近触发" width="150">
                <template #default="{ row }">{{ row.lastTime }}</template>
              </el-table-column>
              <el-table-column label="等级" width="82">
                <template #default="{ row }">
                  <el-tag size="small" :type="levelTag(row.alarmLevel)">{{ ALARM_LEVEL_LABEL[row.alarmLevel] }}</el-tag>
                </template>
              </el-table-column>
              <el-table-column label="状态" width="88">
                <template #default="{ row }">
                  <el-tag size="small" :type="statusTag(row.status)">{{ ALARM_STATUS_LABEL[row.status] }}</el-tag>
                </template>
              </el-table-column>
              <el-table-column label="负责人" width="96">
                <template #default="{ row }">{{ row.handler || '—' }}</template>
              </el-table-column>
            </el-table>
          </div>
        </div>
      </el-tab-pane>
    </el-tabs>

    <!-- ============================ 围栏编辑 ============================ -->
    <el-dialog v-model="editor.open" :title="editor.mode === 'create' ? '新建围栏' : '编辑围栏（草稿）'" width="92%" top="4vh" class="fence-editor" :close-on-click-modal="false">
      <div class="fe-wrap">
        <div class="fe-map-side">
          <div class="fe-tools">
            <button class="fe-tool" :class="{ on: editor.drawMode === 'draw' }" @click="setDraw('draw')">画多边形</button>
            <button class="fe-tool" :class="{ on: editor.drawMode === 'edit' }" @click="setDraw('edit')">编辑顶点</button>
            <button class="fe-tool" @click="undoPoint">撤销</button>
            <button class="fe-tool" @click="clearPoints">清除</button>
            <span class="fe-sep"></span>
            <button class="fe-tool" @click="zoomEditor(1)">+</button>
            <button class="fe-tool" @click="zoomEditor(-1)">−</button>
            <button class="fe-tool" :class="{ on: editor.showBoundary }" @click="toggleBoundary">边界预览</button>
            <span class="fe-tip">{{ drawTip }}</span>
          </div>
          <div id="editor-map" ref="editorEl" class="map-box editor-map"></div>
          <div class="fe-legend">
            <span><i class="fl-poly danger"></i>作业禁区（红色斜线）</span>
            <span><i class="fl-poly safe"></i>安全作业区（蓝色半透明）</span>
            <span class="fl-sample">示例数据</span>
          </div>
        </div>
        <div class="fe-panel">
          <div class="fe-row"><label>名称 <i>*</i></label><el-input v-model="editor.form.name" size="small" placeholder="如：秀英港施工水域（作业禁区）" /></div>
          <div class="fe-row"><label>类型</label>
            <el-select v-model="editor.form.fenceType" size="small">
              <el-option v-for="o in fenceTypes" :key="o.value" :label="o.label" :value="o.value" />
            </el-select>
          </div>
          <div class="fe-row"><label>适用船舶 / 船组</label>
            <el-select v-model="editor.form.vesselIds" size="small" multiple filterable collapse-tags placeholder="选择船舶">
              <el-option v-for="v in vessels" :key="v.id" :label="v.name" :value="v.id" />
            </el-select>
          </div>
          <div class="fe-row"><label>生效起止</label>
            <el-date-picker v-model="editor.form.validRange" type="daterange" size="small" value-format="YYYY-MM-DD" start-placeholder="生效日" end-placeholder="结束日" style="width: 100%" />
          </div>
          <div class="fe-row"><label>触发方式</label>
            <el-select v-model="editor.form.trigger" size="small">
              <el-option label="进入即触发" value="进入即触发" />
              <el-option label="离开即触发" value="离开即触发" />
              <el-option label="偏航触发" value="偏航触发" :disabled="editor.form.fenceType !== 'custom'" />
            </el-select>
          </div>
          <div class="fe-row"><label>严重等级</label>
            <el-select v-model="editor.form.level" size="small">
              <el-option label="严重" value="serious" />
              <el-option label="警告" value="warn" />
              <el-option label="提示" value="normal" />
            </el-select>
          </div>
          <div class="fe-row"><label>判定确认条件</label><el-input v-model="editor.form.confirmRule" size="small" placeholder="如：连续 2 个定位点（≈60 s）" /></div>
          <div class="fe-row"><label>告警恢复条件</label><el-input v-model="editor.form.recoverRule" size="small" placeholder="如：离开边界 200 m 且持续 120 s" /></div>
          <div class="fe-row" v-if="editor.form.fenceType === 'custom'"><label>参考航线</label>
            <el-select v-model="editor.form.routeId" size="small" clearable placeholder="选择已确认参考航线">
              <el-option v-for="r in REF_ROUTES" :key="r.id" :label="r.name" :value="r.id" />
            </el-select>
          </div>
          <div class="fe-row" v-if="editor.form.fenceType === 'custom'"><label>偏离容差（m）</label><el-input-number v-model="editor.form.tolerance" :min="100" :step="50" size="small" controls-position="right" style="width: 100%" /></div>
          <div class="fe-row"><label>通知对象</label><el-input v-model="editor.form.notify" size="small" placeholder="如：通航值班室短信 · 平台弹窗" /></div>
          <div class="fe-row"><label>备注</label><el-input v-model="editor.form.remark" type="textarea" :rows="2" size="small" /></div>
          <div class="fe-msg" v-if="editor.issue">{{ editor.issue }}</div>
          <div class="fe-checks" v-if="editor.checked">
            <div v-for="(c, i) in editor.checks" :key="i" :class="c.ok ? 'ok' : 'bad'">
              <span>{{ c.ok ? '✓' : '!' }}</span>{{ c.text }}
            </div>
          </div>
        </div>
      </div>
      <template #footer>
        <el-button size="small" @click="editor.open = false">取消</el-button>
        <el-button size="small" @click="saveDraft">保存草稿</el-button>
        <el-button size="small" @click="validateFence">校验</el-button>
        <el-button size="small" type="primary" @click="submitFence">提交发布</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="publish.open" title="发布确认" width="520px">
      <div class="pub-body">
        <div class="pub-row"><label>围栏</label><span>{{ publish.row.name }}</span></div>
        <div class="pub-row"><label>对象</label><span>{{ publish.row.objects }}</span></div>
        <div class="pub-row"><label>生效时间</label><span>{{ publish.row.validFrom }} ~ {{ publish.row.validTo }}</span></div>
        <div class="pub-row"><label>规则</label><span>{{ publish.row.policy }}</span></div>
        <div class="pub-row"><label>版本</label><span>{{ publish.nextVersion }}</span></div>
        <div class="pub-tip">发布后按生效时间切换判定；已生效内容再次编辑将另存草稿，不直接覆盖在用版本。</div>
      </div>
      <template #footer>
        <el-button size="small" @click="publish.open = false">取消</el-button>
        <el-button size="small" type="primary" @click="confirmPublish">确认发布</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="fenceDetail.open" :title="fenceDetail.row ? fenceDetail.row.name : '围栏详情'" width="640px">
      <template v-if="fenceDetail.row">
        <div class="fd-rows">
          <div class="fd-row"><label>围栏编号</label><span>{{ fenceDetail.row.fenceNo }}</span></div>
          <div class="fd-row"><label>类型 / 形状</label><span>{{ fenceTypeLabel(fenceDetail.row.fenceType) }} · {{ fenceDetail.row.shape === 'route' ? '走廊' : '多边形' }}</span></div>
          <div class="fd-row"><label>关联对象</label><span>{{ fenceDetail.row.objects }}</span></div>
          <div class="fd-row"><label>生效时段</label><span>{{ fenceDetail.row.validFrom }} ~ {{ fenceDetail.row.validTo }}</span></div>
          <div class="fd-row"><label>规则摘要</label><span>{{ fenceDetail.row.policy }}</span></div>
          <div class="fd-row"><label>通知</label><span>{{ fenceDetail.row.notify }}</span></div>
          <div class="fd-row"><label>责任单位</label><span>{{ fenceDetail.row.owner }} · 更新 {{ fenceDetail.row.updatedAt }}</span></div>
        </div>
        <div class="fd-head">版本历史</div>
        <el-table :data="fenceDetail.versions" size="small" border>
          <el-table-column prop="version" label="版本" width="80" />
          <el-table-column prop="stage" label="状态" width="110" />
          <el-table-column prop="validFrom" label="生效时间" width="150" />
          <el-table-column prop="updatedAt" label="操作时间" width="150" />
          <el-table-column prop="by" label="操作人" />
        </el-table>
      </template>
    </el-dialog>

    <!-- ============================ 告警详情抽屉 ============================ -->
    <el-drawer v-model="alarmDrawer.open" size="72%" :title="alarmDrawer.row ? '告警详情 · ' + alarmDrawer.row.alarmNo : '告警详情'" class="alarm-drawer">
      <template v-if="alarmDrawer.row">
        <div class="ad-wrap">
          <div class="ad-map-side">
            <div id="alarm-map" ref="alarmMapEl" class="map-box ad-map"></div>
            <div class="ad-legend">
              <span><i class="lg-dot" style="background:#f56c6c"></i>触发船位</span>
              <span><i class="lg-dot" style="background:#006fff"></i>前后轨迹</span>
              <span class="fl-sample">示例数据</span>
            </div>
          </div>
          <div class="ad-info">
            <div class="ad-head">
              <div>
                <div class="ad-name">{{ alarmDrawer.row.shipName }}</div>
                <div class="ad-code">{{ alarmDrawer.row.vesselNo }} · {{ alarmDrawer.row.fenceName }}</div>
              </div>
              <el-tag size="small" :type="statusTag(alarmDrawer.row.status)">{{ ALARM_STATUS_LABEL[alarmDrawer.row.status] }}</el-tag>
            </div>
            <div class="ad-rows">
              <div class="ad-row"><label>事件类型</label><span>{{ alarmTypeLabel(alarmDrawer.row.alarmType) }}</span></div>
              <div class="ad-row"><label>来源 / 定位质量</label><span>{{ alarmDrawer.row.quality }}</span></div>
              <div class="ad-row"><label>规则版本</label><span>{{ alarmDrawer.row.fenceName }} · {{ alarmDrawer.row.ruleVersion }}</span></div>
              <div class="ad-row"><label>首次触发</label><span>{{ alarmDrawer.row.firstTime }}</span></div>
              <div class="ad-row"><label>最近触发</label><span>{{ alarmDrawer.row.lastTime }}（共 {{ alarmDrawer.row.count }} 次）</span></div>
              <div class="ad-row"><label>触发船位</label><span>{{ coordText(alarmDrawer.row.lon, alarmDrawer.row.lat) }}</span></div>
              <div class="ad-row"><label>负责人</label><span>{{ alarmDrawer.row.handler || '未签收' }}</span></div>
            </div>

            <div class="ad-sec">通知记录</div>
            <div class="ad-notice" v-for="(n, i) in alarmDrawer.row.notifications" :key="i">
              <span>{{ n.target }}</span>
              <span :class="n.status.indexOf('失败') >= 0 ? 'nt-fail' : 'nt-ok'">{{ n.status }}</span>
              <span class="nt-time">{{ n.time }}</span>
            </div>

            <div class="ad-sec">处置时间线</div>
            <div class="ad-timeline">
              <div class="at-item" v-for="(t, i) in alarmDrawer.timeline" :key="i">
                <i class="at-dot"></i>
                <div class="at-body">
                  <div class="at-text">{{ t.text }}</div>
                  <div class="at-meta">{{ t.time }} · {{ t.by }}</div>
                </div>
              </div>
            </div>

            <div class="ad-actions">
              <el-button size="small" :disabled="alarmDrawer.row.status !== 'pending'" @click="claimAlarm">签收</el-button>
              <el-button size="small" :disabled="isClosed(alarmDrawer.row)" @click="openCheck">记录核查结果</el-button>
              <el-button size="small" type="danger" :disabled="isClosed(alarmDrawer.row)" @click="closeAlarm">关闭</el-button>
              <el-button size="small" type="primary" plain @click="replayFromAlarm">回放相关轨迹</el-button>
            </div>
            <div class="ad-note" v-if="alarmDrawer.row.checkNote">核查结果：{{ alarmDrawer.row.checkNote }}</div>
          </div>
        </div>
      </template>
    </el-drawer>

    <el-dialog v-model="checkDialog.open" title="记录核查结果" width="520px">
      <el-form label-width="92px">
        <el-form-item label="现场核实">
          <el-input v-model="checkDialog.form.scene" type="textarea" :rows="3" placeholder="填写现场核实情况" />
        </el-form-item>
        <el-form-item label="处置意见">
          <el-select v-model="checkDialog.form.result" style="width: 100%">
            <el-option label="已确认为真实告警，进入处置" value="real" />
            <el-option label="误报（说明原因）" value="false" />
            <el-option label="需上级复核" value="review" />
          </el-select>
        </el-form-item>
        <el-form-item label="误报原因" v-if="checkDialog.form.result === 'false'">
          <el-input v-model="checkDialog.form.reason" placeholder="如：设备定位漂移" />
        </el-form-item>
        <el-form-item label="附件">
          <el-button size="small" @click="checkDialog.form.attach = '现场照片_演示.jpg'">添加附件</el-button>
          <span class="cd-attach">{{ checkDialog.form.attach || '未添加' }}</span>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button size="small" @click="checkDialog.open = false">取消</el-button>
        <el-button size="small" type="primary" @click="saveCheck">保存</el-button>
      </template>
    </el-dialog>

    <!-- ============================ 定位接入核验抽屉 ============================ -->
    <el-drawer v-model="verifyOpen" size="760px" title="定位接入核验" class="verify-drawer">
      <el-tabs v-model="verifyTab">
        <el-tab-pane label="标识关联" name="bind">
          <div class="vf-bar">
            <el-input v-model="bindFilter.keyword" size="small" placeholder="来源 / 外部标识 / 船舶" clearable style="width: 200px" />
            <el-button size="small" type="primary" @click="openAddBinding">新增关联</el-button>
            <span class="vf-hint">按数据源 + 来源标识映射船舶编码，保留绑定有效期与变更记录</span>
          </div>
          <el-table :data="bindingRows" size="small" height="calc(100vh - 260px)">
            <el-table-column prop="source" label="来源" width="96" />
            <el-table-column prop="extId" label="外部标识" width="140" />
            <el-table-column label="归属船舶" min-width="150">
              <template #default="{ row }">{{ row.vesselName }}<span class="at-code">{{ row.vesselNo }}</span></template>
            </el-table-column>
            <el-table-column label="有效起止" width="190">
              <template #default="{ row }">{{ row.validFrom }} ~ {{ row.validTo }}</template>
            </el-table-column>
            <el-table-column prop="lastRecv" label="最近收到" width="152" />
            <el-table-column label="操作" width="110">
              <template #default="{ row }">
                <el-button link type="danger" size="small" :disabled="row.status.indexOf('失效') >= 0" @click="releaseBinding(row)">解除关联</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>
        <el-tab-pane label="待核验报文" name="raw">
          <div class="vf-bar">
            <el-select v-model="rawFilter.source" size="small" clearable placeholder="来源" style="width: 120px">
              <el-option v-for="s in sources" :key="s" :label="s" :value="s" />
            </el-select>
            <el-input v-model="rawFilter.extId" size="small" placeholder="外部标识" clearable style="width: 150px" />
            <el-select v-model="rawFilter.reason" size="small" clearable placeholder="原因" style="width: 130px">
              <el-option label="未匹配" value="未匹配" />
              <el-option label="重复关联" value="重复关联" />
              <el-option label="质量异常" value="质量异常" />
            </el-select>
            <el-date-picker v-model="rawFilter.range" type="datetimerange" size="small" value-format="YYYY-MM-DD HH:mm:ss" start-placeholder="接收起" end-placeholder="接收止" style="width: 300px" />
            <span class="vf-hint">未匹配或冲突报文须确认后才能归属船舶</span>
          </div>
          <el-table :data="rawRows" size="small" height="calc(100vh - 260px)">
            <el-table-column prop="source" label="来源" width="96" />
            <el-table-column prop="extId" label="外部标识" width="140" />
            <el-table-column label="原因" width="96">
              <template #default="{ row }"><el-tag size="small" type="warning">{{ row.reason }}</el-tag></template>
            </el-table-column>
            <el-table-column prop="recvAt" label="接收时间" width="152" />
            <el-table-column prop="sample" label="样例字段" min-width="240" show-overflow-tooltip />
            <el-table-column label="操作" width="96">
              <template #default="{ row }">
                <el-button link type="primary" size="small" @click="row.action === '关联' ? linkRaw(row) : ElMessage.info('查看报文详情（示例）')">{{ row.action }}</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>
      </el-tabs>
    </el-drawer>

    <el-dialog v-model="addBinding.open" title="新增标识关联" width="480px">
      <el-form label-width="96px">
        <el-form-item label="船舶"><el-select v-model="addBinding.form.vesselId" filterable style="width: 100%"><el-option v-for="v in vessels" :key="v.id" :label="v.name + ' · ' + v.vesselNo" :value="v.id" /></el-select></el-form-item>
        <el-form-item label="来源"><el-select v-model="addBinding.form.source" style="width: 100%"><el-option v-for="s in sources" :key="s" :label="s" :value="s" /></el-select></el-form-item>
        <el-form-item label="外部标识"><el-input v-model="addBinding.form.extId" placeholder="如 MMSI / 北斗终端号 / 设备号" /></el-form-item>
        <el-form-item label="生效时间"><el-date-picker v-model="addBinding.form.from" type="datetime" value-format="YYYY-MM-DD HH:mm:ss" style="width: 100%" /></el-form-item>
      </el-form>
      <div class="ab-msg" v-if="addBinding.error">{{ addBinding.error }}</div>
      <template #footer>
        <el-button size="small" @click="addBinding.open = false">取消</el-button>
        <el-button size="small" type="primary" @click="saveBinding">确认</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { crud } from '../api'
import { dicts } from '../config/modules'
import {
  ALARM_EXTRA, ALARM_LEVEL_LABEL, ALARM_STATUS_LABEL, ALARM_TYPE_LABEL,
  AUTH_REGION, BINDINGS, FENCE_EXTRA, FENCE_MOCK_EXTRA, FENCE_MOCK_ROWS,
  LINK_STATE, LIVE_STATUS_META, RAW_MESSAGES, REF_ROUTES, SAMPLE,
  liveFor, trackNear
} from '../mock/vessel-live'

const router = useRouter()
const AMAP = 'https://webrd0{s}.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=1&style=8&x={x}&y={y}&z={z}'
const dictMap = (type) => (dicts[type] || []).map(([value, label]) => ({ value: String(value), label }))
const dictLabel = (type, v) => {
  const hit = (dicts[type] || []).find(([value]) => String(value) === String(v))
  return hit ? hit[1] : v || '—'
}

/* ---------------------------------- 公共状态 ---------------------------------- */
const tab = ref('monitor')
const loading = ref(false)
const linkFailed = ref(!!LINK_STATE.failed)
const lastOkAt = ref(LINK_STATE.lastOkAt)
const vessels = ref([])
const fences = ref([])
const alarms = ref([])
const tracksAll = ref([])
const now = ref(Date.now())

/* ---------------------------------- 实时监控 ---------------------------------- */
const mainEl = ref(null)
const selId = ref(null)
const autoTrack = ref(true)
const keyword = ref('')
const filters = reactive({ type: '', unit: '', live: '', work: '' })
const layerOn = reactive({ vessel: true, trail: true, fence: true, base: true })
const monitorView = ref(null)

let mainMap = null
const mainGroups = {}
let selTrail = []
const markerMap = new Map()

const typeOptions = dictMap('vessel_type')
const workOptions = dictMap('vessel_work_status')
const liveOptions = Object.keys(LIVE_STATUS_META)
const unitOptions = computed(() => Array.from(new Set(vessels.value.map((v) => v.unitName).filter(Boolean))).sort())
const sources = ['AIS', '北斗', '定位终端']

const sel = computed(() => vessels.value.find((v) => v.id === selId.value) || null)
const monRows = computed(() => vessels.value.filter((v) => {
  if (filters.type && v.vesselType !== filters.type) return false
  if (filters.unit && v.unitName !== filters.unit) return false
  if (filters.live && v.live.status !== filters.live) return false
  if (filters.work && v.workStatus !== filters.work) return false
  const k = keyword.value.trim().toLowerCase()
  if (k && !(String(v.name || '').toLowerCase().includes(k) || String(v.vesselNo || '').toLowerCase().includes(k))) return false
  return true
}))

function liveCount(status) {
  return monRows.value.filter((v) => v.live.status === status).length
}
function liveColor(s) {
  return (LIVE_STATUS_META[s] || {}).color || '#909399'
}
function liveTagType(s) {
  return s === '有效' ? 'success' : s === '已超时' ? 'warning' : s === '待核验' ? 'danger' : 'info'
}
function sourceShort(s) {
  return s === '定位终端' ? '终端' : s
}
function workLabel(v) {
  return dictLabel('vessel_work_status', v)
}
function posText(v) {
  if (v.live.lon == null) return '暂无定位'
  return coordText(v.live.lon, v.live.lat)
}
function coordText(lng, lat) {
  if (lng == null || lat == null) return '—'
  return `${Number(lng).toFixed(5)}, ${Number(lat).toFixed(5)}`
}
function timeAgo(t) {
  if (!t) return '—'
  const d = new Date(String(t).replace(' ', 'T')).getTime()
  const diff = Math.max(0, (Date.now() - d) / 1000)
  if (Number.isNaN(d)) return t
  if (diff < 90) return '刚刚'
  if (diff < 3600) return `${Math.round(diff / 60)} 分钟前`
  if (diff < 86400) return `${Math.round(diff / 3600)} 小时前`
  return `${Math.round(diff / 86400)} 天前`
}
function navLabel(s) {
  return dictLabel('ship_nav_status', s)
}
function gotoArchive() {
  if (sel.value) router.push('/biz_vessel/' + sel.value.id)
}

/* ---------------------------------- 轨迹回放 ---------------------------------- */
const replayEl = ref(null)
const replay = reactive({
  shipId: null, range: ['2026-11-25 00:00:00', '2026-11-26 23:59:59'], source: '',
  list: [], idx: 0, playing: false, speed: 1, loading: false, segments: [], gaps: []
})
let replayMap = null
let replayLayer = null
let playTimer = null
let replayView = null

const replayPoint = computed(() => replay.list.length ? replay.list[Math.min(replay.idx, replay.list.length - 1)] : null)
const replayAlarm = computed(() => {
  if (!replayPoint.value) return null
  return alarms.value.find((a) => Number(a.shipId) === Number(replay.shipId)) || null
})

/* ---------------------------------- 围栏 ---------------------------------- */
const fenceEl = ref(null)
const fenceTypes = [
  { value: 'forbidden', label: '作业禁区' },
  { value: 'safety', label: '安全作业区' },
  { value: 'custom', label: '自定义 / 偏航走廊' }
]
const stages = ['草稿', '已发布待生效', '生效', '已停用', '已过期']
const fenceFilter = reactive({ keyword: '', type: '', stage: '', date: '', vessel: '' })
const previewFenceName = ref('')
let fenceMap = null
let fencePreviewLayer = null

const fenceRows = computed(() => fences.value.filter((f) => {
  if (fenceFilter.keyword && !String(f.name).includes(fenceFilter.keyword.trim())) return false
  if (fenceFilter.type && f.fenceType !== fenceFilter.type) return false
  if (fenceFilter.stage && f.stage !== fenceFilter.stage) return false
  if (fenceFilter.date && !(f.validFrom <= fenceFilter.date && f.validTo >= fenceFilter.date)) return false
  if (fenceFilter.vessel) {
    const v = vessels.value.find((x) => x.id === fenceFilter.vessel)
    if (v && f.vesselIds && f.vesselIds.indexOf(v.id) < 0) return false
  }
  return true
}))

const editor = reactive({
  open: false, mode: 'create', row: null, draw: false,
  drawMode: 'draw', pts: [], showBoundary: true, checked: false, checks: [], issue: '', editing: null,
  form: {
    name: '', fenceType: 'forbidden', vesselIds: [], validRange: ['2026-12-01', '2027-06-30'],
    trigger: '进入即触发', level: 'warn', confirmRule: '连续 2 个定位点（≈60 s）',
    recoverRule: '离开边界 200 m 且持续 120 s', routeId: '', tolerance: 500,
    notify: '通航值班室短信 · 平台弹窗', remark: ''
  }
})
const editorEl = ref(null)
let editorMap = null
let editorLayer = null
let editorPtsLayer = null

const publish = reactive({ open: false, row: null, nextVersion: '' })
const fenceDetail = reactive({ open: false, row: null, versions: [] })

function fencePolicy(f) {
  if (f.ruleMode === 'deviate') return `偏离参考航线 > ${f.corridorM || 500} m · 持续 60 s`
  if (f.fenceType === 'safety' || f.ruleMode === 'keepin') return '离开即触发 · 持续 120 s 确认'
  if (f.ruleMode === 'intrude') return '进入即触发 · 连续 2 个定位点确认'
  return '自定义规则'
}
function fenceTypeLabel(t) {
  if (t === 'forbidden') return '作业禁区'
  if (t === 'safety') return '安全作业区'
  return '自定义围栏'
}
function stageTag(s) {
  return s === '生效' ? 'success' : s === '草稿' ? 'info' : s === '已发布待生效' ? 'warning' : s === '已停用' ? 'danger' : 'info'
}
function canManageFence() {
  try {
    const u = JSON.parse(localStorage.getItem('yh_user') || '{}')
    const roles = Array.isArray(u.roles) ? u.roles : []
    if (!roles.length) return true
    return roles.some((r) => /admin|manage|ops|operator/i.test(String(r)))
  } catch (e) { return true }
}
function canEditFence() {
  return true
}
function canPublishFence(row) {
  return row.stage === '草稿' || row.stage === '已发布待生效'
}
function canStopFence(row) {
  return row.stage === '生效' || row.stage === '已发布待生效'
}

/* ---------------------------------- 告警 ---------------------------------- */
const alarmFilter = reactive({ range: [], ship: '', type: '', fence: '', level: '', status: '' })
const alarmDrawer = reactive({ open: false, row: null, timeline: [] })
const alarmMapEl = ref(null)
let alarmMap = null
let alarmLayer = null
const checkDialog = reactive({ open: false, form: { scene: '', result: 'real', reason: '', attach: '' } })
const alarmView = ref('all')

const pendingAlarms = computed(() => alarms.value.filter((a) => a.status === 'pending'))
const alarmRows = computed(() => alarms.value.filter((a) => {
  if (alarmFilter.status === 'closed') { if (a.status !== 'handled' && a.status !== 'ignored') return false } else if (alarmFilter.status && a.status !== alarmFilter.status) return false
  if (alarmFilter.ship && Number(a.shipId) !== Number(alarmFilter.ship)) return false
  if (alarmFilter.type && a.alarmType !== alarmFilter.type) return false
  if (alarmFilter.fence && Number(a.fenceId) !== Number(alarmFilter.fence)) return false
  if (alarmFilter.level && a.alarmLevel !== alarmFilter.level) return false
  if (alarmFilter.range && alarmFilter.range.length === 2) {
    if (a.alarmTime < alarmFilter.range[0] || a.alarmTime > alarmFilter.range[1]) return false
  }
  return true
}).sort((a, b) => String(b.alarmTime).localeCompare(String(a.alarmTime))))
function alarmCount(s) {
  if (s === 'pending') return alarms.value.filter((a) => a.status === 'pending').length
  if (s === 'checking') return alarms.value.filter((a) => a.status === 'checking').length
  return alarms.value.filter((a) => a.status === 'handled' || a.status === 'ignored').length
}
function setAlarmStatus(s) {
  alarmFilter.status = alarmFilter.status === s ? '' : s
}
function resetAlarmFilter() {
  Object.assign(alarmFilter, { range: [], ship: '', type: '', fence: '', level: '', status: '' })
}
function queryAlarms() {
  ElMessage.success(`已按条件查询，共 ${alarmRows.value.length} 条告警`)
}
function alarmTypeLabel(t) {
  return ALARM_TYPE_LABEL[t] || t
}
function levelColor(l) {
  return l === 'serious' ? '#f56c6c' : l === 'warn' ? '#e6a23c' : '#909399'
}
function levelTag(l) {
  return l === 'serious' ? 'danger' : l === 'warn' ? 'warning' : 'info'
}
function statusTag(s) {
  return s === 'pending' ? 'danger' : s === 'checking' ? 'warning' : 'success'
}
function isClosed(row) {
  return row.status === 'handled' || row.status === 'ignored'
}
function openAlarm(row) {
  if (!row) return
  alarmDrawer.row = row
  alarmDrawer.timeline = row.timeline || []
  alarmDrawer.open = true
  nextTick(() => initAlarmMap())
}

/* ---------------------------------- 定位接入核验 ---------------------------------- */
const verifyOpen = ref(false)
const verifyTab = ref('bind')
const bindings = ref(BINDINGS.map((b) => ({ ...b })))
const rawMessages = ref(RAW_MESSAGES.map((m) => ({ ...m })))
const bindFilter = reactive({ keyword: '' })
const rawFilter = reactive({ source: '', extId: '', reason: '', range: [] })
const bindingRows = computed(() => bindings.value.filter((b) => {
  const k = bindFilter.keyword.trim()
  if (!k) return true
  return [b.source, b.extId, b.vesselName, b.vesselNo].some((x) => String(x).includes(k))
}))
const rawRows = computed(() => rawMessages.value.filter((m) => {
  if (rawFilter.source && m.source !== rawFilter.source) return false
  if (rawFilter.extId && !m.extId.includes(rawFilter.extId.trim())) return false
  if (rawFilter.reason && m.reason !== rawFilter.reason) return false
  return true
}))
const addBinding = reactive({ open: false, form: { vesselId: null, source: 'AIS', extId: '', from: '' }, error: '' })

/* ---------------------------------- 数据加载 ---------------------------------- */
async function loadAll() {
  loading.value = true
  now.value = Date.now()
  try {
    const [vRes, fRes, aRes] = await Promise.all([
      crud.page('base/vessel', { pageNum: 1, pageSize: 100 }),
      crud.page('shp/geofence', { pageNum: 1, pageSize: 100 }),
      crud.page('shp/geofence-alarm', { pageNum: 1, pageSize: 100 })
    ])
    const vesselRows = vRes.records || []
    const alarmCountByShip = {}
    ;(aRes.records || []).forEach((a) => {
      alarmCountByShip[a.shipId] = (alarmCountByShip[a.shipId] || 0) + 1
    })
    vessels.value = vesselRows
      .filter((v) => String(v.status) === '0')
      .map((v) => ({
        ...v,
        live: liveFor(v, now.value),
        alarmCount: alarmCountByShip[v.id] || 0
      }))

    const dbFences = (fRes.records || []).map((f) => {
      const extra = FENCE_EXTRA[f.id] || {}
      return {
        ...f,
        ...extra,
        stage: extra.stage || (f.status === 'enabled' ? '生效' : '已停用'),
        policy: fencePolicy(f),
        pointsArr: safePoints(f.points),
        vesselIds: []
      }
    })
    const mockFences = FENCE_MOCK_ROWS.map((f) => {
      const extra = FENCE_MOCK_EXTRA[f.id] || {}
      return { ...f, ...extra, policy: fencePolicy(f), pointsArr: safePoints(f.points), vesselIds: [] }
    })
    fences.value = [...dbFences, ...mockFences]

    const dbAlarms = (aRes.records || []).map((a) => {
      const extra = ALARM_EXTRA[a.id] || {}
      const row = {
        ...a,
        firstTime: extra.firstTime || a.alarmTime,
        lastTime: extra.lastTime || a.alarmTime,
        count: extra.count || 1,
        quality: extra.quality || 'AIS · 精度 ±10 m',
        ruleVersion: extra.ruleVersion || 'v1',
        notifications: extra.notifications || [],
        timeline: (extra.timeline || [{ time: a.alarmTime, text: '规则命中', by: '系统' }]).slice(),
        checkNote: a.handleRemark || ''
      }
      if (a.status === 'handled' || a.status === 'ignored') row.status = 'handled'
      return row
    })
    /* 原型补充：示例测量船进入作业禁区（待确认） */
    const survey = vessels.value.find((v) => v.vesselType === '测量船')
    if (survey) {
      const fence = fences.value.find((f) => f.id === 1)
      const pts = fence && fence.pointsArr.length ? fence.pointsArr : [[110.3, 20.03], [110.33, 20.03], [110.33, 20.06]]
      const cx = pts.reduce((s, p) => s + p[0], 0) / pts.length
      const cy = pts.reduce((s, p) => s + p[1], 0) / pts.length
      dbAlarms.push({
        id: 'M1', alarmNo: 'GJA20261126001', fenceId: fence ? fence.id : 1, fenceName: fence ? fence.name : '秀英港施工水域（作业禁区）',
        fenceType: 'forbidden', alarmType: 'intrude', alarmLevel: 'serious',
        shipId: survey.id, shipName: survey.name, vesselNo: survey.vesselNo,
        alarmTime: '2026-11-26 16:18:00', lon: +(cx + 0.002).toFixed(5), lat: +(cy + 0.001).toFixed(5),
        distanceM: 0, speed: 3, workArea: survey.sailingArea, status: 'pending', handler: '',
        firstTime: '2026-11-26 16:18:00', lastTime: '2026-11-26 16:24:00', count: 2,
        quality: '北斗 · 精度 ±11 m · 采集间隔 60 s', ruleVersion: 'v3', checkNote: '',
        notifications: [{ target: '通航值班室短信', status: '已送达', time: '2026-11-26 16:18:12' }, { target: '平台弹窗', status: '已送达', time: '2026-11-26 16:18:05' }],
        timeline: [{ time: '2026-11-26 16:18:00', text: '规则命中：示例测量船进入作业禁区（示例事件）', by: '系统' }],
        sample: true
      })
    }
    alarms.value = dbAlarms
    lastOkAt.value = new Date().toLocaleString('zh-CN', { hour12: false }).replace(/\//g, '-')
  } catch (e) {
    linkFailed.value = true
    ElMessage.error('实时数据加载失败，页面保留已配置条件')
  } finally {
    loading.value = false
    await nextTick()
    if (tab.value === 'monitor') initMainMap()
  }
}

function safePoints(str) {
  try {
    const arr = typeof str === 'string' ? JSON.parse(str) : str
    return Array.isArray(arr) ? arr.map((p) => [Number(p[0]), Number(p[1])]) : []
  } catch (e) {
    return []
  }
}

async function refreshLive() {
  await loadAll()
  lastOkAt.value = new Date().toLocaleString('zh-CN', { hour12: false }).replace(/\//g, '-')
  ElMessage.success('船位已刷新，视窗与选船保持不变')
  if (tab.value === 'monitor') drawMonitor()
}

/* ---------------------------------- 地图：实时监控 ---------------------------------- */
function tileLayer() {
  return L.tileLayer(AMAP, { minZoom: 5, maxZoom: 18, subdomains: '1234' })
}
/* 业务坐标统一为 [lng, lat]，leaflet 需要 [lat, lng] */
function ll(p) { return [Number(p[1]), Number(p[0])] }
function llList(list) { return (list || []).map(ll) }
function latLng(lng, lat) { return [Number(lat), Number(lng)] }
function initMainMap() {
  if (!mainEl.value) return
  if (mainMap && mainMap.getContainer() === mainEl.value) {
    mainMap.invalidateSize()
    drawMonitor()
    return
  }
  if (mainMap) { mainMap.remove(); mainMap = null }
  mainMap = L.map(mainEl.value, {
    zoomControl: false, attributionControl: false, center: [20.05, 110.35], zoom: 8,
    maxBounds: [[17.2, 105.4], [22.8, 115.0]], preferCanvas: true
  })
  L.control.zoom({ position: 'bottomright' }).addTo(mainMap)
  tileLayer().addTo(mainMap)
  mainGroups.base = L.layerGroup().addTo(mainMap)
  mainGroups.fence = L.layerGroup().addTo(mainMap)
  mainGroups.trail = L.layerGroup().addTo(mainMap)
  mainGroups.vessel = L.layerGroup().addTo(mainMap)
  L.polygon(llList(AUTH_REGION.polygon), { color: '#7c8fa6', weight: 1, dashArray: '6 5', fill: false }).addTo(mainGroups.base)
  fitRegion()
  drawMonitor()
  mainMap.on('dragstart zoomstart', () => { if (autoTrack.value) autoTrack.value = false })
}
function fitRegion() {
  if (!mainMap) return
  mainMap.fitBounds(L.polygon(llList(AUTH_REGION.polygon)).getBounds(), { padding: [24, 24] })
}
function backToRegion() {
  fitRegion()
  ElMessage.success('已回到授权管养范围')
}
function zoomBy(d) {
  if (mainMap) mainMap.setZoom(mainMap.getZoom() + d)
}
function vesselIcon(v) {
  const st = v.live.status
  const color = liveColor(st)
  if (st === '已超时') {
    return L.divIcon({
      className: 'lv-stale',
      html: `<i class="lv-stale-ring"></i><i class="lv-dot" style="background:#9aa7b2"></i>`,
      iconSize: [22, 22], iconAnchor: [11, 11]
    })
  }
  if (st === '暂无定位') return null
  if (v.live.heading == null) {
    return L.divIcon({ className: 'lv-dot-wrap', html: `<i class="lv-dot" style="background:${color}"></i>`, iconSize: [14, 14], iconAnchor: [7, 7] })
  }
  return L.divIcon({
    className: 'lv-arrow', html: `<i style="border-bottom-color:${color};transform:rotate(${v.live.heading}deg)"></i>`,
    iconSize: [18, 18], iconAnchor: [9, 9]
  })
}
function drawMonitor() {
  if (!mainMap) return
  mainGroups.fence.clearLayers()
  mainGroups.vessel.clearLayers()
  mainGroups.trail.clearLayers()
  markerMap.clear()
  if (layerOn.fence) {
    fences.value.filter((f) => f.stage === '生效' || f.stage === '已发布待生效').forEach((f) => {
      if (!f.pointsArr || f.pointsArr.length < 3) return
      const color = f.fenceType === 'forbidden' ? '#f56c6c' : f.fenceType === 'safety' ? '#006fff' : '#e6a23c'
      const poly = L.polygon(llList(f.pointsArr), { color, weight: 1.4, fillColor: color, fillOpacity: 0.1, dashArray: f.stage === '生效' ? '' : '5 4' })
      poly.bindTooltip(f.name, { sticky: true })
      poly.addTo(mainGroups.fence)
    })
  }
  if (layerOn.vessel) monRows.value.forEach((v) => {
    const pos = v.live.status === '已超时' ? latLng(v.live.lastFixLon, v.live.lastFixLat) : latLng(v.live.lon, v.live.lat)
    if (pos[0] == null) return
    const icon = vesselIcon(v)
    if (!icon) return
    const m = L.marker(pos, { icon, zIndexOffset: v.id === selId.value ? 800 : 0 })
    m.bindTooltip(`${v.name} · ${v.live.status}`, { direction: 'top', offset: [0, -8] })
    if (v.live.status === '已超时') m.bindTooltip(`${v.name} · 最后有效位置 ${v.live.lastFixAt}`, { direction: 'top', offset: [0, -8] })
    m.on('click', () => pickVessel(v.id))
    m.addTo(mainGroups.vessel)
    markerMap.set(v.id, m)
  })
  if (layerOn.trail && selId.value && selTrail.length > 1) {
    L.polyline(selTrail, { color: '#006fff', weight: 2, opacity: 0.75, dashArray: '1 0' }).addTo(mainGroups.trail)
    const last = selTrail[selTrail.length - 1]
    L.circleMarker(last, { radius: 3, color: '#006fff', fillColor: '#fff', fillOpacity: 1, weight: 2 }).addTo(mainGroups.trail)
  }
  markLayerVisibility()
}
function markLayerVisibility() {
  const on = layerOn.base ? 1 : 0
  if (mainMap && mainMap.getPane('tilePane')) mainMap.getPane('tilePane').style.opacity = on ? '' : '0'
}
/* 筛选 / 搜索结果变化时同步地图点位 */
watch(monRows, () => {
  if (tab.value === 'monitor') nextTick(() => drawMonitor())
})
async function pickVessel(id) {
  selId.value = id
  const v = vessels.value.find((x) => x.id === id)
  if (!v) return
  selTrail = []
  try {
    const d = await crud.page('shp/track', { shipId: id, pageNum: 1, pageSize: 200 })
    selTrail = (d.records || []).slice(-40).sort((a, b) => String(a.collectAt).localeCompare(String(b.collectAt))).map((p) => [Number(p.lat), Number(p.lon)])
  } catch (e) { /* 示例数据缺失时只画点位 */ }
  drawMonitor()
  if (autoTrack.value && mainMap) {
    const pos = v.live.status === '已超时' ? latLng(v.live.lastFixLon, v.live.lastFixLat) : latLng(v.live.lon, v.live.lat)
    if (pos[0] != null) mainMap.panTo(pos, { animate: true })
  }
}

/* ---------------------------------- 轨迹回放 ---------------------------------- */
function initReplayMap() {
  if (!replayEl.value) return
  if (replayMap && replayMap.getContainer() === replayEl.value) { replayMap.invalidateSize(); drawReplay(); return }
  if (replayMap) { replayMap.remove(); replayMap = null }
  replayMap = L.map(replayEl.value, {
    zoomControl: false, attributionControl: false, center: [20.05, 110.35], zoom: 8,
    maxBounds: [[17.2, 105.4], [22.8, 115.0]], preferCanvas: true
  })
  L.control.zoom({ position: 'bottomright' }).addTo(replayMap)
  tileLayer().addTo(replayMap)
  replayLayer = L.layerGroup().addTo(replayMap)
  L.polygon(llList(AUTH_REGION.polygon), { color: '#7c8fa6', weight: 1, dashArray: '6 5', fill: false }).addTo(replayMap)
  drawReplay()
}
function parseTs(s) {
  return new Date(String(s).replace(' ', 'T')).getTime()
}
async function queryReplay() {
  if (!replay.shipId) { ElMessage.warning('请先选择船舶'); return }
  if (!replay.range || replay.range.length !== 2) { ElMessage.warning('请选择回放时段'); return }
  const span = (parseTs(replay.range[1]) - parseTs(replay.range[0])) / 86400000
  if (span > 31) { ElMessage.warning('时段超出可回放范围（31 天），请缩小时段'); return }
  if (span < 0) { ElMessage.warning('起止时间倒置，请调整时段'); return }
  replay.loading = true
  stopPlay()
  await nextTick()
  initReplayMap()
  try {
    const d = await crud.page('shp/track', { shipId: replay.shipId, pageNum: 1, pageSize: 2000 })
    let rows = (d.records || []).filter((p) => {
      const t = String(p.collectAt)
      if (t < replay.range[0] || t > replay.range[1]) return false
      if (replay.source && p.dataSource !== replay.source) return false
      return true
    }).sort((a, b) => String(a.collectAt).localeCompare(String(b.collectAt)))
    replay.list = rows
    replay.idx = 0
    buildReplaySegments()
    drawReplay()
  } catch (e) {
    replay.list = []
    ElMessage.error('轨迹加载失败，请稍后重试')
  } finally {
    replay.loading = false
  }
}
function buildReplaySegments() {
  const pts = replay.list
  replay.segments = []
  replay.gaps = []
  if (!pts.length) return
  const deltas = []
  for (let i = 1; i < pts.length; i += 1) deltas.push(parseTs(pts[i].collectAt) - parseTs(pts[i - 1].collectAt))
  const sorted = [...deltas].sort((a, b) => a - b)
  const median = sorted.length ? sorted[Math.floor(sorted.length / 2)] : 60000
  const limit = Math.max(30 * 60000, median * 3)
  let cur = [pts[0]]
  for (let i = 1; i < pts.length; i += 1) {
    const dt = parseTs(pts[i].collectAt) - parseTs(pts[i - 1].collectAt)
    if (dt > limit) {
      replay.segments.push(cur)
      replay.gaps.push({ from: pts[i - 1].collectAt, to: pts[i].collectAt, min: Math.round(dt / 60000) })
      cur = [pts[i]]
    } else {
      cur.push(pts[i])
    }
  }
  replay.segments.push(cur)
}
function drawReplay() {
  if (!replayMap || !replayLayer) return
  replayLayer.clearLayers()
  if (!replay.list.length) return
  replay.segments.forEach((seg) => {
    if (seg.length > 1) {
      L.polyline(seg.map((p) => [Number(p.lat), Number(p.lon)]), { color: '#006fff', weight: 3, opacity: 0.9 }).addTo(replayLayer)
    }
  })
  const first = replay.list[0]
  const last = replay.list[replay.list.length - 1]
  L.marker([Number(first.lat), Number(first.lon)], { icon: startEndIcon('起点', '#01b27b') }).addTo(replayLayer)
  L.marker([Number(last.lat), Number(last.lon)], { icon: startEndIcon('终点', '#f56c6c') }).addTo(replayLayer)
  const alarm = replayAlarm.value
  if (alarm) {
    L.marker([Number(alarm.lat), Number(alarm.lon)], { icon: startEndIcon('事件', '#e6a23c') }).addTo(replayLayer)
  }
  const cur = replayPoint.value
  if (cur) L.marker([Number(cur.lat), Number(cur.lon)], { icon: playIcon() }).addTo(replayLayer)
  replayMap.fitBounds(L.polyline(replay.list.map((p) => [Number(p.lat), Number(p.lon)])).getBounds(), { padding: [30, 30], maxZoom: 13 })
}
function startEndIcon(text, color) {
  return L.divIcon({
    className: 're-icon', html: `<span style="background:${color}">${text}</span>`,
    iconSize: [40, 20], iconAnchor: [20, 10]
  })
}
function playIcon() {
  return L.divIcon({
    className: 're-play', html: '<span></span>', iconSize: [16, 16], iconAnchor: [8, 8]
  })
}
function onScrub() {
  if (!replayMap) return
  const cur = replayPoint.value
  if (!cur) return
  drawReplay()
}
function togglePlay() {
  if (replay.playing) { stopPlay(); return }
  if (!replay.list.length) { ElMessage.warning('该时段暂无可回放轨迹'); return }
  replay.playing = true
  playTimer = setInterval(() => {
    if (replay.idx >= replay.list.length - 1) { stopPlay(); return }
    replay.idx += 1
    drawReplay()
  }, Math.round(700 / replay.speed))
}
function stopPlay() {
  replay.playing = false
  if (playTimer) { clearInterval(playTimer); playTimer = null }
}
function resetReplayRange() {
  replay.range = ['2026-11-25 00:00:00', '2026-11-26 23:59:59']
  ElMessage.info('已恢复为接口数据覆盖的时段，可直接重新查询')
}
function startReplayFor(v) {
  monitorView.value = mainMap ? { center: mainMap.getCenter(), zoom: mainMap.getZoom(), selId: selId.value } : null
  stopPlay()
  replay.shipId = v.id
  replay.range = ['2026-11-25 00:00:00', '2026-11-26 23:59:59']
  tab.value = 'replay'
  nextTick(() => { initReplayMap(); queryReplay() })
}

/* ---------------------------------- 围栏：表格 / 预览 ---------------------------------- */
function previewFence(row) {
  previewFenceName.value = row.name
  fences.value.forEach((f) => { f.preview = f.id === row.id })
  if (!fenceMap) return
  fencePreviewLayer.clearLayers()
  if (row.pointsArr && row.pointsArr.length >= 3) {
    const color = row.fenceType === 'forbidden' ? '#f56c6c' : row.fenceType === 'safety' ? '#006fff' : '#e6a23c'
    L.polygon(llList(row.pointsArr), { color, weight: 2, fillColor: color, fillOpacity: 0.16 }).addTo(fencePreviewLayer)
    fenceMap.fitBounds(L.polygon(llList(row.pointsArr)).getBounds(), { padding: [24, 24], maxZoom: 13 })
  }
  const uname = String(row.objects || '')
  vessels.value.slice(0, 12).forEach((v) => {
    if (!uname.includes(v.name)) return
    const pos = v.live.status === '已超时' ? [v.live.lastFixLat, v.live.lastFixLon] : [v.live.lat, v.live.lon]
    if (pos[0] == null) return
    L.marker(pos, { icon: vesselIcon(v) }).addTo(fencePreviewLayer)
  })
}
function initFenceMap() {
  if (!fenceEl.value) return
  const ready = fenceMap && fenceMap.getContainer() === fenceEl.value
  if (ready) { fenceMap.invalidateSize(); return }
  if (fenceMap) { fenceMap.remove(); fenceMap = null }
  fenceMap = L.map(fenceEl.value, {
    zoomControl: false, attributionControl: false, center: [20.05, 110.35], zoom: 8,
    maxBounds: [[17.2, 105.4], [22.8, 115.0]], preferCanvas: true
  })
  L.control.zoom({ position: 'bottomright' }).addTo(fenceMap)
  tileLayer().addTo(fenceMap)
  fencePreviewLayer = L.layerGroup().addTo(fenceMap)
  L.polygon(llList(AUTH_REGION.polygon), { color: '#7c8fa6', weight: 1, dashArray: '6 5', fill: false }).addTo(fenceMap)
  fenceMap.fitBounds(L.polygon(llList(AUTH_REGION.polygon)).getBounds(), { padding: [20, 20] })
  const sel = fenceRows.value[0]
  if (sel) requestAnimationFrame(() => { fenceMap && fenceMap.invalidateSize(); previewFence(sel) })
}

/* ---------------------------------- 围栏：编辑器 ---------------------------------- */
const drawTip = computed(() => {
  if (editor.drawMode === 'draw') return '在地图上依次单击添加顶点，至少 3 个；拖动顶点可微调'
  return '拖动顶点调整形状，双击地图可追加顶点'
})
function openEditor(mode, row) {
  editor.mode = mode
  editor.row = row || null
  editor.checked = false
  editor.checks = []
  editor.issue = ''
  editor.drawMode = 'draw'
  editor.showBoundary = true
  if (mode === 'edit' && row) {
    editor.pts = (row.pointsArr || []).map((p) => [p[0], p[1]])
    editor.form = {
      name: row.name, fenceType: row.fenceType === 'custom' ? 'custom' : row.fenceType,
      vesselIds: [], validRange: [row.validFrom, row.validTo],
      trigger: row.ruleMode === 'keepin' ? '离开即触发' : row.ruleMode === 'deviate' ? '偏航触发' : '进入即触发',
      level: row.alertLevel, confirmRule: row.confirmRule || '连续 2 个定位点（≈60 s）',
      recoverRule: row.recoverRule || '离开边界 200 m 且持续 120 s',
      routeId: '', tolerance: row.corridorM || 500,
      notify: row.notify || '通航值班室短信 · 平台弹窗', remark: row.remark || ''
    }
  } else {
    editor.pts = []
    editor.form = {
      name: '', fenceType: 'forbidden', vesselIds: [], validRange: ['2026-12-05', '2027-06-30'],
      trigger: '进入即触发', level: 'warn', confirmRule: '连续 2 个定位点（≈60 s）',
      recoverRule: '离开边界 200 m 且持续 120 s', routeId: '', tolerance: 500,
      notify: '通航值班室短信 · 平台弹窗', remark: ''
    }
  }
  editor.open = true
  nextTick(() => initEditorMap())
  /* 对话框展开动画结束后再校正一次地图尺寸，避免地图只渲染在左上角 */
  setTimeout(() => { if (editorMap) editorMap.invalidateSize() }, 360)
}
function initEditorMap() {
  if (!editorEl.value) return
  if (editorMap && editorMap.getContainer() === editorEl.value) { editorMap.invalidateSize(); return }
  if (editorMap) { editorMap.remove(); editorMap = null }
  editorMap = L.map(editorEl.value, {
    zoomControl: false, attributionControl: false, center: [20.05, 110.35], zoom: 9,
    maxBounds: [[17.2, 105.4], [22.8, 115.0]], preferCanvas: true
  })
  L.control.zoom({ position: 'bottomright' }).addTo(editorMap)
  tileLayer().addTo(editorMap)
  editorPtsLayer = L.layerGroup().addTo(editorMap)
  editorLayer = L.layerGroup().addTo(editorMap)
  L.polygon(llList(AUTH_REGION.polygon), { color: '#7c8fa6', weight: 1, dashArray: '6 5', fill: false }).addTo(editorMap)
  editorMap.on('click', (e) => {
    if (editor.drawMode !== 'draw') return
    const p = [Number(e.latlng.lng.toFixed(5)), Number(e.latlng.lat.toFixed(5))]
    if (!inBounds(p)) { ElMessage.warning('顶点超出可绘制范围'); return }
    editor.pts.push(p)
    drawEditor()
  })
  editorMap.fitBounds(L.polygon(llList(AUTH_REGION.polygon)).getBounds(), { padding: [20, 20] })
  drawEditor()
}
function inBounds(p) {
  return p[0] > 108.2 && p[0] < 111.4 && p[1] > 17.6 && p[1] < 20.95
}
function setDraw(mode) {
  editor.drawMode = mode
  if (mode === 'edit') drawEditor()
}
function drawEditor() {
  if (!editorMap) return
  editorLayer.clearLayers()
  editorPtsLayer.clearLayers()
  editor.pts.forEach((p, i) => {
    const mk = L.circleMarker([p[1], p[0]], { radius: 6, color: '#fff', weight: 2, fillColor: editor.form.fenceType === 'forbidden' ? '#f56c6c' : '#006fff', fillOpacity: 1 })
    if (editor.drawMode === 'edit') {
      mk.draggable ? null : null
      const drag = L.marker([p[1], p[0]], { draggable: true, icon: L.divIcon({ className: 'fe-pt', html: '<span></span>', iconSize: [12, 12], iconAnchor: [6, 6] }) })
      drag.on('dragend', (e) => {
        const ll = e.target.getLatLng()
        editor.pts[i] = [Number(ll.lng.toFixed(5)), Number(ll.lat.toFixed(5))]
        drawEditor()
      })
      drag.addTo(editorPtsLayer)
    } else {
      mk.addTo(editorPtsLayer)
    }
  })
  if (editor.pts.length >= 2) {
    const color = editor.form.fenceType === 'forbidden' ? '#f56c6c' : editor.form.fenceType === 'safety' ? '#006fff' : '#e6a23c'
    const line = L.polyline(editor.pts.map((p) => [p[1], p[0]]), { color, weight: 2 })
    line.addTo(editorLayer)
    if (editor.pts.length >= 3) {
      L.polygon(editor.pts.map((p) => [p[1], p[0]]), {
        color, weight: 1.5, fillColor: color, fillOpacity: editor.showBoundary ? 0.18 : 0,
        dashArray: editor.showBoundary ? '' : '5 4'
      }).addTo(editorLayer)
    }
  }
  if (editor.drawMode === 'edit' && editor.form.fenceType === 'custom' && editor.form.routeId) {
    const r = REF_ROUTES.find((x) => x.id === editor.form.routeId)
    if (r) L.polyline(r.points.map((p) => [p[1], p[0]]), { color: '#006fff', weight: 2, dashArray: '6 5' }).addTo(editorLayer)
  }
}
function undoPoint() {
  editor.pts.pop()
  drawEditor()
}
function clearPoints() {
  editor.pts = []
  editor.checked = false
  editor.checks = []
  editor.issue = ''
  drawEditor()
}
function toggleBoundary() {
  editor.showBoundary = !editor.showBoundary
  drawEditor()
}
function zoomEditor(d) {
  if (editorMap) editorMap.setZoom(editorMap.getZoom() + d)
}
function selfIntersect(pts) {
  const n = pts.length
  if (n < 4) return false
  const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])
  const segHit = (p1, p2, p3, p4) => {
    const d1 = cross(p3, p4, p1); const d2 = cross(p3, p4, p2)
    const d3 = cross(p1, p2, p3); const d4 = cross(p1, p2, p4)
    return ((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0)) && ((d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0))
  }
  for (let i = 0; i < n; i += 1) {
    for (let j = i + 2; j < n; j += 1) {
      if (i === 0 && j === n - 1) continue
      if (segHit(pts[i], pts[(i + 1) % n], pts[j], pts[(j + 1) % n])) return true
    }
  }
  return false
}
function validateFence(silent) {
  const checks = []
  const pts = editor.pts
  checks.push({ ok: pts.length >= 3, text: `闭合顶点：${pts.length} 个（至少 3 个）` })
  checks.push({ ok: !selfIntersect(pts), text: '多边形不自相交' })
  checks.push({ ok: pts.every(inBounds), text: '坐标基准与可绘制范围校验' })
  checks.push({ ok: canManageFence(), text: canManageFence() ? '发布权限：当前角色可发布' : '发布权限不足，请联系管理员' })
  const overlap = fences.value.filter((f) => f.id !== (editor.row && editor.row.id) && (f.stage === '生效' || f.stage === '已发布待生效') && f.pointsArr.length >= 3)
    .filter((f) => polysOverlap(pts, f.pointsArr))
  checks.push({ ok: !overlap.length, text: overlap.length ? `与「${overlap[0].name}」范围重叠` : '无重叠围栏冲突' })
  const objConflict = editor.form.vesselIds.length && fences.value.some((f) => (f.stage === '生效') && f.pointsArr.length >= 3 && f.fenceType === editor.form.fenceType && editor.pts.length >= 3 && polysOverlap(editor.pts, f.pointsArr))
  checks.push({ ok: !objConflict, text: objConflict ? '适用对象已在同类围栏中生效，请确认' : '对象与生效规则无冲突' })
  if (editor.form.fenceType === 'custom') {
    checks.push({ ok: !!editor.form.routeId, text: editor.form.routeId ? '已选择经确认的参考航线' : '偏航规则需选择参考航线' })
    checks.push({ ok: Number(editor.form.tolerance) > 0, text: '偏离容差已填写（m）' })
  }
  checks.push({ ok: !!editor.form.name.trim(), text: editor.form.name.trim() ? '名称已填写' : '名称必填' })
  checks.push({ ok: !!editor.form.confirmRule.trim() && !!editor.form.recoverRule.trim(), text: '判定确认 / 告警恢复条件已填写' })
  checks.push({ ok: !!(editor.form.validRange && editor.form.validRange[0] && editor.form.validRange[1]), text: '生效起止已填写' })
  editor.checks = checks
  editor.checked = true
  editor.issue = checks.every((c) => c.ok) ? '' : '校验未通过：请按右侧提示修正后再提交发布'
  if (!silent) ElMessage[checks.every((c) => c.ok) ? 'success' : 'warning'](checks.every((c) => c.ok) ? '校验通过，可提交发布' : '校验发现问题，已在地图与右侧标出')
  return checks.every((c) => c.ok)
}
function polysOverlap(a, b) {
  const bbox = (pts) => [Math.min(...pts.map((p) => p[0])), Math.min(...pts.map((p) => p[1])), Math.max(...pts.map((p) => p[0])), Math.max(...pts.map((p) => p[1]))]
  const A = bbox(a); const B = bbox(b)
  if (A[2] < B[0] || B[2] < A[0] || A[3] < B[1] || B[3] < A[1]) return false
  return true
}
function formRow() {
  return {
    id: editor.row ? editor.row.id : 'M' + (90 + fences.value.length),
    name: editor.form.name || '未命名围栏',
    fenceNo: editor.row ? editor.row.fenceNo : 'WL' + String(Date.now()).slice(-8),
    fenceType: editor.form.fenceType,
    ruleMode: editor.form.trigger === '离开即触发' ? 'keepin' : editor.form.trigger === '偏航触发' ? 'deviate' : 'intrude',
    validFrom: editor.form.validRange[0], validTo: editor.form.validRange[1],
    alertLevel: editor.form.level, pointsArr: editor.pts.map((p) => [p[0], p[1]]),
    objects: editor.form.vesselIds.length ? vessels.value.filter((v) => editor.form.vesselIds.indexOf(v.id) >= 0).map((v) => v.name).join(' 等 ') + ` ${editor.form.vesselIds.length} 艘` : '未指定（按船组）',
    vesselIds: editor.form.vesselIds.slice(),
    version: 'v1', stage: '草稿', policy: editor.form.trigger + ' · ' + editor.form.confirmRule,
    confirmRule: editor.form.confirmRule, recoverRule: editor.form.recoverRule,
    notify: editor.form.notify, owner: currentUser(), updatedAt: new Date().toLocaleString('zh-CN', { hour12: false }).replace(/\//g, '-').slice(0, 16),
    corridorM: editor.form.tolerance, remark: editor.form.remark, versions: 0
  }
}
function saveDraft() {
  if (!editor.form.name.trim()) { editor.issue = '名称必填'; ElMessage.warning('名称必填'); return }
  const row = formRow()
  if (editor.mode === 'edit' && editor.row) {
    Object.assign(editor.row, row, { stage: editor.row.stage === '生效' ? '生效' : '草稿' })
    ElMessage.success('已保存草稿；已生效内容将另存草稿，不会覆盖在用版本')
  } else {
    fences.value.unshift(row)
    ElMessage.success('已保存草稿')
  }
  editor.open = false
  nextTick(() => { if (fenceMap) previewFence(row) })
}
function submitFence() {
  if (!validateFence(true)) return
  const row = editor.mode === 'edit' && editor.row ? Object.assign(editor.row, formRow()) : formRow()
  publish.row = row
  publish.nextVersion = editor.mode === 'create' ? 'v1' : 'v' + ((Number(String(row.version).replace(/\D/g, '')) || 0) + 1)
  publish.open = true
}
function askPublish(row) {
  publish.row = row
  publish.nextVersion = editor.mode === 'create' ? 'v1' : 'v' + ((Number(String(row.version).replace(/\D/g, '')) || 0) + 1)
  publish.open = true
}
function confirmPublish() {
  const row = publish.row
  if (!row) return
  const today = new Date().toISOString().slice(0, 10)
  if (!fences.value.some((f) => f.id === row.id)) fences.value.unshift(row)
  row.version = publish.nextVersion
  row.versions = (row.versions || 0) + 1
  row.stage = row.validFrom > today ? '已发布待生效' : '生效'
  row.status = 'enabled'
  row.updatedAt = new Date().toLocaleString('zh-CN', { hour12: false }).replace(/\//g, '-').slice(0, 16)
  editor.open = false
  publish.open = false
  ElMessage.success(`已发布 ${row.name}（${row.version}，${row.stage}）；历史版本保留可查`)
}
async function askStop(row) {
  try {
    const { value } = await ElMessageBox.prompt(`停用「${row.name}」将结束其未来判定，历史告警仍可查。请填写停用原因：`, '停用围栏', {
      confirmButtonText: '确认停用', cancelButtonText: '取消', inputPlaceholder: '如：施工结束，现场恢复通航'
    })
    if (!value || !value.trim()) { ElMessage.warning('停用需填写原因'); return }
    row.stage = '已停用'
    row.status = 'disabled'
    row.versions = (row.versions || 0) + 1
    row.version = 'v' + ((Number(String(row.version).replace(/\D/g, '')) || 1))
    ElMessage.success('已停用，规则不再产生新的判定')
  } catch (e) { /* 取消 */ }
}
function openFenceDetail(row) {
  fenceDetail.row = row
  const base = Number(String(row.version).replace(/\D/g, '')) || 1
  const list = []
  for (let i = base; i >= 1; i -= 1) {
    list.push({
      version: 'v' + i,
      stage: i === base ? row.stage : i === 1 ? '已过期' : '已停用（被替换）',
      validFrom: row.validFrom,
      updatedAt: i === base ? row.updatedAt : '2026-0' + ((i % 9) + 1) + '-1' + (i % 9) + ' 10:00',
      by: row.owner
    })
  }
  fenceDetail.versions = list
  fenceDetail.open = true
}

/* ---------------------------------- 告警：抽屉 ---------------------------------- */
function initAlarmMap() {
  if (!alarmMapEl.value || !alarmDrawer.row) return
  if (alarmMap && alarmMap.getContainer() !== alarmMapEl.value) { alarmMap.remove(); alarmMap = null }
  if (!alarmMap) {
    alarmMap = L.map(alarmMapEl.value, { zoomControl: false, attributionControl: false, center: [20.05, 110.3], zoom: 11, preferCanvas: true })
    L.control.zoom({ position: 'bottomright' }).addTo(alarmMap)
    tileLayer().addTo(alarmMap)
    alarmLayer = L.layerGroup().addTo(alarmMap)
  }
  alarmLayer.clearLayers()
  const row = alarmDrawer.row
  const fence = fences.value.find((f) => Number(f.id) === Number(row.fenceId))
  const color = row.alarmLevel === 'serious' ? '#f56c6c' : '#e6a23c'
  if (fence && fence.pointsArr.length >= 3) {
    L.polygon(llList(fence.pointsArr), { color, weight: 1.6, fillColor: color, fillOpacity: 0.1 }).addTo(alarmLayer)
  }
  const before = trackNear(Number(row.lon), Number(row.lat), 8, -1, 0.0016)
  const after = trackNear(Number(row.lon), Number(row.lat), 6, 1, 0.0016)
  L.polyline(before.concat([before[before.length - 1], [Number(row.lon), Number(row.lat)]]).map((p) => [p[1], p[0]]), { color: '#006fff', weight: 2, opacity: 0.8, dashArray: '4 3' }).addTo(alarmLayer)
  L.polyline([[Number(row.lon), Number(row.lat)]].concat(after).map((p) => [p[1], p[0]]), { color: '#006fff', weight: 2, opacity: 0.8 }).addTo(alarmLayer)
  L.marker([Number(row.lat), Number(row.lon)], { icon: startEndIcon('触发', '#f56c6c') }).addTo(alarmLayer)
  const pts = before.concat(after).map((p) => [p[1], p[0]])
  alarmMap.fitBounds(L.polyline(pts).getBounds().pad(0.4))
  alarmMap.invalidateSize()
}
function claimAlarm() {
  const row = alarmDrawer.row
  const user = currentUser()
  row.handler = user
  row.status = 'checking'
  row.timeline.push({ time: nowText(), text: '签收', by: user })
  ElMessage.success(`已签收，值守人 ${user}`)
}
function openCheck() {
  checkDialog.form = { scene: '', result: 'real', reason: '', attach: '' }
  checkDialog.open = true
}
function saveCheck() {
  const f = checkDialog.form
  if (!f.scene.trim()) { ElMessage.warning('请填写现场核实情况'); return }
  if (f.result === 'false' && !f.reason.trim()) { ElMessage.warning('误报需填写原因'); return }
  const row = alarmDrawer.row
  const text = f.result === 'false' ? `误报：${f.reason}` : f.result === 'real' ? '确认真实告警，进入处置' : '转上级复核'
  row.checkNote = `${f.scene}（${text}）${f.attach ? ' · 附件 ' + f.attach : ''}`
  row.status = row.status === 'pending' ? 'checking' : row.status
  row.timeline.push({ time: nowText(), text: `记录核查结果：${text}`, by: currentUser() })
  checkDialog.open = false
  ElMessage.success('核查结果已保存')
}
function closeAlarm() {
  const row = alarmDrawer.row
  if (!row.checkNote) { ElMessage.warning('关闭前需先记录核查结果'); return }
  ElMessageBox.confirm('关闭后事件与证据保留，且不再重复生成事件；确认关闭？', '关闭告警', { type: 'warning' })
    .then(() => {
      row.status = 'handled'
      row.handler = row.handler || currentUser()
      row.timeline.push({ time: nowText(), text: '关闭事件：核查完成，证据归档', by: currentUser() })
      if (alarmMap) alarmMap.invalidateSize()
      ElMessage.success('已关闭，事件与证据保留')
    })
    .catch(() => {})
}
function replayFromAlarm() {
  const row = alarmDrawer.row
  alarmDrawer.open = false
  monitorView.value = mainMap ? { center: mainMap.getCenter(), zoom: mainMap.getZoom(), selId: selId.value } : null
  stopPlay()
  replay.shipId = row.shipId
  /* 继承异常时间窗：前留 10 分钟上下文，后延至最后触发后 10 分钟 */
  const st = jumpHour(row.firstTime, -1 / 6)
  const ed = jumpHour(row.lastTime, 1 / 6)
  replay.range = [st, ed > st ? ed : jumpHour(st, 1)]
  tab.value = 'replay'
  nextTick(() => { initReplayMap(); queryReplay() })
}
function jumpHour(t, h) {
  const d = new Date(String(t || '').replace(' ', 'T'))
  if (isNaN(d.getTime())) return String(t || '')
  d.setMinutes(d.getMinutes() + Math.round(h * 60))
  const p = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`
}
function currentUser() {
  try {
    const u = JSON.parse(localStorage.getItem('yh_user') || '{}')
    return u.name || u.username || '中心管理员'
  } catch (e) { return '中心管理员' }
}
function nowText() {
  return new Date().toLocaleString('zh-CN', { hour12: false }).replace(/\//g, '-').slice(0, 19)
}

/* ---------------------------------- 定位接入核验 ---------------------------------- */
function openAddBinding() {
  addBinding.error = ''
  addBinding.form = { vesselId: null, source: 'AIS', extId: '', from: nowText() }
  addBinding.open = true
}
function saveBinding() {
  const f = addBinding.form
  if (!f.vesselId) { addBinding.error = '请选择已建档船舶'; return }
  if (!f.extId.trim()) { addBinding.error = '请填写外部标识'; return }
  const dup = bindings.value.filter((b) => b.source === f.source && b.extId === f.extId.trim() && b.status.indexOf('失效') < 0)
  if (dup.length) {
    addBinding.error = `该来源标识在同一时段已关联「${dup[0].vesselName}」（${dup[0].validFrom} 起），请先解除或调整生效时间`
    return
  }
  const vessel = vessels.value.find((v) => v.id === f.vesselId)
  bindings.value.unshift({
    id: 'BD-' + String(bindings.value.length + 1).padStart(2, '0'),
    source: f.source, extId: f.extId.trim(), vesselName: vessel.name, vesselNo: vessel.vesselNo,
    validFrom: f.from, validTo: '长期有效', lastRecv: nowText(), status: '有效'
  })
  addBinding.open = false
  ElMessage.success('已新增关联，历史有效期保留')
}
async function releaseBinding(row) {
  try {
    await ElMessageBox.confirm(`解除「${row.vesselName}」与 ${row.source} 标识 ${row.extId} 的关联？解除后报文将进入待核验。`, '解除关联', { type: 'warning' })
    row.status = '已失效（历史）'
    row.validTo = nowText()
    ElMessage.success('已解除关联，变更记录保留')
  } catch (e) { /* 取消 */ }
}
function linkRaw(row) {
  verifyTab.value = 'bind'
  openAddBinding()
  addBinding.form.source = row.source
  addBinding.form.extId = row.extId
  ElMessage.info('已带入来源与外部标识，请选择归属船舶并确认生效时间')
}

/* ---------------------------------- 标签页切换 ---------------------------------- */
async function onTabChange(name) {
  await nextTick()
  if (name === 'monitor') {
    initMainMap()
    const mv = monitorView.value
    if (mv && mainMap) {
      mainMap.setView(mv.center, mv.zoom)
      if (mv.selId) { selId.value = mv.selId; pickVessel(mv.selId) }
      monitorView.value = mv
    } else {
      drawMonitor()
    }
  }
  if (name === 'replay') initReplayMap()
  if (name === 'fence') initFenceMap()
}

function onResize() {
  ;[mainMap, replayMap, fenceMap, editorMap, alarmMap].forEach((m) => { if (m) m.invalidateSize() })
}

onMounted(async () => {
  await loadAll()
  window.addEventListener('resize', onResize)
})
onBeforeUnmount(() => {
  stopPlay()
  window.removeEventListener('resize', onResize)
  ;[mainMap, replayMap, fenceMap, editorMap, alarmMap].forEach((m) => { if (m) { m.remove(); m = null } })
  mainMap = null; replayMap = null; fenceMap = null; editorMap = null; alarmMap = null
})
</script>

<style scoped>
.live-page { display: flex; flex-direction: column; gap: 10px; }
.toolbar-title { display: flex; align-items: center; gap: 10px; }
.toolbar-title .bar { width: 4px; height: 18px; background: var(--brand); border-radius: 2px; }
.toolbar-title h3 { margin: 0; font-size: 18px; color: #1f2d3d; }
.toolbar-title .sub { color: #6b7a90; font-size: 12px; }
.sample-tag { font-size: 11px; color: #b88230; background: #fdf6ec; border: 1px solid #faecd8; border-radius: 3px; padding: 1px 6px; }
.head-right { margin-left: auto; display: flex; align-items: center; gap: 8px; }
.ok-at { color: #8a9ab3; font-size: 12px; }
.link-banner { display: flex; align-items: center; gap: 10px; padding: 8px 12px; background: #fef0f0; border: 1px solid #fde2e2; border-radius: 4px; color: #c45656; }
.link-banner .lb-icon { width: 18px; height: 18px; border-radius: 50%; background: #f56c6c; color: #fff; display: flex; align-items: center; justify-content: center; font-size: 12px; }
.link-banner .lb-body { display: flex; flex-direction: column; gap: 2px; flex: 1; font-size: 12px; }
.link-banner .lb-body b { color: #b93a3a; }

.main-tabs :deep(.el-tabs__header) { margin-bottom: 8px; }
.main-tabs :deep(.el-tabs__item) { font-size: 14px; }

.monitor-grid { display: grid; grid-template-columns: 280px minmax(0, 1fr) 320px; gap: 10px; height: calc(100vh - 226px); }
.panel { background: #fff; border-radius: 6px; }
.mon-left { display: flex; flex-direction: column; gap: 8px; padding: 10px; min-height: 0; }
.mon-filters { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }
.mon-count { font-size: 12px; color: #6b7a90; }
.mon-count b { color: #006fff; }
.mon-list { flex: 1; overflow: auto; display: flex; flex-direction: column; gap: 6px; padding-right: 2px; }
.v-card { border: 1px solid #e6edf7; border-radius: 6px; padding: 7px 9px; cursor: pointer; transition: all .15s; background: #fbfdff; }
.v-card:hover { border-color: #9cc4ff; }
.v-card.active { border-color: #006fff; background: #f0f7ff; box-shadow: 0 0 0 1px #006fff inset; }
.vc-head { display: flex; align-items: center; gap: 6px; }
.vc-dot { width: 7px; height: 7px; border-radius: 50%; flex: none; }
.vc-name { font-size: 13px; color: #1f2d3d; font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.vc-badge { margin-left: auto; font-size: 10px; color: #6b7a90; background: #f2f6fc; border-radius: 3px; padding: 0 4px; }
.vc-meta { display: flex; justify-content: space-between; font-size: 11px; color: #8a9ab3; margin-top: 2px; }
.vc-foot { display: flex; justify-content: space-between; font-size: 11px; margin-top: 3px; }
.vc-alarm { color: #f56c6c; }
.vc-alarm.none { color: #b9c4d4; }

.mon-map { position: relative; border-radius: 6px; overflow: hidden; background: #eaf1f9; min-height: 360px; }
.map-box { width: 100%; height: 100%; }
.map-tools { position: absolute; left: 10px; top: 10px; z-index: 500; display: flex; flex-direction: column; gap: 6px; }
.mt-group { display: flex; flex-direction: column; background: #fff; border-radius: 4px; overflow: hidden; box-shadow: 0 1px 4px rgba(15,42,80,.15); }
.mt-btn { border: 0; background: #fff; height: 28px; min-width: 30px; cursor: pointer; color: #1f2d3d; font-size: 14px; box-shadow: 0 1px 4px rgba(15,42,80,.15); }
.mt-group .mt-btn { box-shadow: none; border-bottom: 1px solid #eef3fa; }
.mt-btn.wide { padding: 0 10px; border-radius: 4px; font-size: 12px; height: 30px; }
.mt-btn:hover { color: #006fff; }
.map-layers { position: absolute; right: 10px; top: 10px; z-index: 500; }
.layer-box { display: flex; flex-direction: column; gap: 2px; }
.layer-tip { font-size: 11px; color: #8a9ab3; line-height: 1.4; margin-top: 4px; }
.map-track { position: absolute; left: 10px; bottom: 40px; z-index: 500; background: #fff; border-radius: 4px; padding: 5px 9px; display: flex; align-items: center; gap: 6px; font-size: 12px; color: #1f2d3d; box-shadow: 0 1px 4px rgba(15,42,80,.15); }
.map-track.off { color: #8a9ab3; }
.mt-hint { color: #8a9ab3; font-size: 11px; }
.map-legend { position: absolute; right: 10px; bottom: 78px; z-index: 500; background: rgba(255,255,255,.94); border-radius: 4px; padding: 7px 9px; font-size: 11px; color: #1f2d3d; box-shadow: 0 1px 4px rgba(15,42,80,.15); }
.lg-title { color: #6b7a90; margin-bottom: 3px; }
.lg-row { display: flex; align-items: center; gap: 5px; line-height: 17px; white-space: nowrap; }
.lg-dot { width: 8px; height: 8px; border-radius: 50%; display: inline-block; }
.lg-ring { width: 10px; height: 10px; border-radius: 50%; border: 1px dashed #9aa7b2; display: inline-block; }
.lg-sample { margin-top: 3px; color: #b88230; font-size: 10px; }

.mon-right { padding: 12px; overflow: auto; }
.mr-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 8px; }
.mr-name { font-size: 15px; font-weight: 600; color: #1f2d3d; }
.mr-code { font-size: 12px; color: #8a9ab3; margin-top: 2px; }
.mr-rows { margin-top: 10px; display: flex; flex-direction: column; }
.mr-row { display: grid; grid-template-columns: 88px 1fr; gap: 8px; padding: 6px 0; border-bottom: 1px dashed #eef3fa; font-size: 12px; }
.mr-row label { color: #8a9ab3; }
.mr-row span { color: #1f2d3d; word-break: break-all; }
.mr-note { margin-top: 10px; font-size: 12px; color: #b88230; background: #fdf6ec; border-radius: 4px; padding: 6px 8px; line-height: 1.5; }
.mr-actions { margin-top: 12px; display: flex; gap: 8px; }
.mr-empty-head { display: flex; justify-content: space-between; align-items: center; font-size: 13px; color: #1f2d3d; font-weight: 600; }
.mr-summary { border: 1px solid #fde2e2; background: #fff8f8; border-radius: 6px; padding: 8px 10px; margin-top: 8px; cursor: pointer; }
.mr-summary:hover { border-color: #f56c6c; }
.ms-top { display: flex; align-items: center; gap: 6px; }
.ms-level { color: #fff; font-size: 10px; border-radius: 3px; padding: 0 5px; }
.ms-name { font-size: 13px; color: #1f2d3d; }
.ms-ev { font-size: 12px; color: #6b7a90; margin-top: 4px; }
.ms-time { font-size: 11px; color: #9aa7b2; margin-top: 2px; }
.mr-hint { margin-top: auto; padding-top: 12px; font-size: 12px; color: #9aa7b2; }
.empty-block { color: #9aa7b2; text-align: center; padding: 24px 0; font-size: 12px; }
.empty-block.small { padding: 14px 0; }

/* 回放 */
.replay-wrap { display: flex; flex-direction: column; gap: 10px; height: calc(100vh - 226px); }
.replay-bar { display: flex; align-items: center; gap: 8px; padding: 10px; flex-wrap: wrap; }
.rb-hint { margin-left: auto; color: #8a9ab3; font-size: 12px; }
.replay-body { display: grid; grid-template-columns: minmax(0, 1fr) 320px; gap: 10px; flex: 1; min-height: 0; }
.replay-main { position: relative; display: flex; flex-direction: column; gap: 8px; min-height: 0; }
.replay-map { flex: 1; border-radius: 6px; background: #eaf1f9; }
.map-mask { position: absolute; inset: 0 320px 64px 0; display: flex; align-items: center; justify-content: center; color: #6b7a90; font-size: 13px; background: rgba(255,255,255,.5); border-radius: 6px; }
.map-empty { position: absolute; left: 50%; top: 40%; transform: translate(-50%, -50%); text-align: center; background: #fff; border-radius: 6px; padding: 16px 22px; color: #6b7a90; font-size: 13px; box-shadow: 0 2px 10px rgba(15,42,80,.12); }
.timeline { display: flex; align-items: center; gap: 10px; padding: 8px 12px; }
.tl-btn { border: 1px solid #006fff; color: #006fff; background: #fff; border-radius: 4px; height: 28px; padding: 0 12px; cursor: pointer; font-size: 12px; }
.tl-btn:hover { background: #f0f7ff; }
.tl-slider { flex: 1; }
.tl-time { font-size: 12px; color: #1f2d3d; font-variant-numeric: tabular-nums; }
.tl-count { font-size: 12px; color: #8a9ab3; }
.replay-side { padding: 12px; overflow: auto; }
.rs-head { font-size: 13px; color: #1f2d3d; font-weight: 600; padding-bottom: 6px; border-bottom: 1px solid #eef3fa; }
.rs-head.second { margin-top: 14px; }
.rs-row { display: grid; grid-template-columns: 82px 1fr; gap: 8px; font-size: 12px; padding: 5px 0; border-bottom: 1px dashed #eef3fa; }
.rs-row label { color: #8a9ab3; }
.rs-alarm { margin-top: 10px; font-size: 12px; color: #f56c6c; display: flex; justify-content: space-between; align-items: center; background: #fff8f8; border: 1px solid #fde2e2; border-radius: 4px; padding: 6px 8px; }
.rs-gap { font-size: 12px; color: #e6a23c; padding: 3px 0; }
.rs-muted { font-size: 12px; color: #9aa7b2; margin-top: 6px; }

/* 围栏 */
.fence-wrap { display: flex; flex-direction: column; gap: 10px; height: calc(100vh - 226px); }
.fence-bar { display: flex; align-items: center; gap: 8px; padding: 10px; flex-wrap: wrap; }
.fb-hint { margin-left: auto; color: #8a9ab3; font-size: 12px; }
.fence-body { display: grid; grid-template-columns: minmax(0, 1fr) 380px; gap: 10px; flex: 1; min-height: 0; }
.fence-table { padding: 4px 6px; overflow: hidden; }
.ft-name { font-size: 12px; color: #1f2d3d; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.ft-code { font-size: 11px; color: #9aa7b2; }
.fence-map-panel { display: flex; flex-direction: column; overflow: hidden; }
.fmp-head { display: flex; justify-content: space-between; align-items: center; padding: 8px 10px; font-size: 13px; color: #1f2d3d; }
.fmp-hint { font-size: 11px; color: #8a9ab3; }
.fence-map { flex: 1; background: #eaf1f9; }
.fence-legend { display: flex; gap: 10px; align-items: center; padding: 7px 10px; font-size: 11px; color: #6b7a90; flex-wrap: wrap; }
.fl-poly { width: 12px; height: 10px; display: inline-block; margin-right: 4px; vertical-align: -1px; border-radius: 2px; }
.fl-poly.danger { background: repeating-linear-gradient(45deg, #f56c6c 0 3px, #fbd5d5 3px 6px); }
.fl-poly.safe { background: rgba(0,111,255,.35); border: 1px solid #006fff; }
.fl-poly.route { background: rgba(230,162,60,.35); border: 1px solid #e6a23c; }
.fl-sample { color: #b88230; }
.timeline, .tl-slider { min-width: 0; }

/* 编辑器 */
.fe-wrap { display: grid; grid-template-columns: minmax(0, 7fr) minmax(320px, 3fr); gap: 12px; height: 62vh; }
.fe-map-side { display: flex; flex-direction: column; gap: 8px; min-height: 0; }
.fe-tools { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
.fe-tool { border: 1px solid #d8e3f2; background: #fff; border-radius: 4px; height: 28px; padding: 0 10px; cursor: pointer; font-size: 12px; color: #1f2d3d; }
.fe-tool:hover { border-color: #006fff; color: #006fff; }
.fe-tool.on { border-color: #006fff; color: #006fff; background: #f0f7ff; }
.fe-sep { width: 1px; height: 18px; background: #e6edf7; }
.fe-tip { margin-left: auto; font-size: 11px; color: #8a9ab3; }
.editor-map { flex: 1; border-radius: 6px; background: #eaf1f9; }
.fe-legend { display: flex; gap: 12px; align-items: center; font-size: 11px; color: #6b7a90; }
.fe-panel { overflow: auto; padding-right: 4px; }
.fe-row { display: grid; grid-template-columns: 96px 1fr; gap: 8px; align-items: center; margin-bottom: 8px; }
.fe-row label { font-size: 12px; color: #6b7a90; }
.fe-row label i { color: #f56c6c; font-style: normal; }
.fe-msg { color: #c45656; font-size: 12px; background: #fef0f0; border-radius: 4px; padding: 6px 8px; margin-top: 4px; }
.fe-checks { margin-top: 8px; display: flex; flex-direction: column; gap: 3px; font-size: 12px; }
.fe-checks .ok { color: #01b27b; }
.fe-checks .bad { color: #f56c6c; }
.pub-body { display: flex; flex-direction: column; gap: 8px; }
.pub-row { display: grid; grid-template-columns: 80px 1fr; font-size: 13px; color: #1f2d3d; }
.pub-row label { color: #8a9ab3; }
.pub-tip { font-size: 12px; color: #b88230; background: #fdf6ec; border-radius: 4px; padding: 6px 8px; }
.fd-rows { display: flex; flex-direction: column; }
.fd-row { display: grid; grid-template-columns: 96px 1fr; font-size: 13px; padding: 5px 0; border-bottom: 1px dashed #eef3fa; }
.fd-row label { color: #8a9ab3; }
.fd-head { margin: 12px 0 8px; font-size: 13px; color: #1f2d3d; font-weight: 600; }

/* 告警 */
.alarm-wrap { display: flex; flex-direction: column; gap: 10px; height: calc(100vh - 226px); }
.alarm-stats { display: flex; align-items: center; gap: 12px; padding: 10px 12px; }
.as-item { display: flex; align-items: baseline; gap: 6px; cursor: pointer; border-radius: 4px; padding: 4px 10px; border: 1px solid transparent; }
.as-item b { font-size: 18px; }
.as-item span { font-size: 12px; color: #6b7a90; }
.as-item.pending b { color: #f56c6c; }
.as-item.checking b { color: #e6a23c; }
.as-item.closed b { color: #01b27b; }
.as-item.on { border-color: #006fff; background: #f0f7ff; }
.as-hint { margin-left: auto; font-size: 12px; color: #8a9ab3; max-width: 520px; line-height: 1.5; }
.alarm-bar { display: flex; align-items: center; gap: 8px; padding: 10px; flex-wrap: wrap; }
.alarm-table { flex: 1; padding: 4px 6px; overflow: hidden; }
.at-code { display: block; font-size: 11px; color: #9aa7b2; }
.ad-wrap { display: grid; grid-template-columns: 46% minmax(0, 1fr); gap: 14px; height: calc(100vh - 130px); }
.ad-map-side { display: flex; flex-direction: column; gap: 8px; min-height: 0; }
.ad-map { flex: 1; border-radius: 6px; background: #eaf1f9; }
.ad-legend { display: flex; gap: 12px; align-items: center; font-size: 11px; color: #6b7a90; }
.ad-info { overflow: auto; padding-right: 4px; }
.ad-head { display: flex; justify-content: space-between; align-items: flex-start; }
.ad-name { font-size: 15px; font-weight: 600; color: #1f2d3d; }
.ad-code { font-size: 12px; color: #8a9ab3; margin-top: 2px; }
.ad-rows { margin-top: 8px; }
.ad-row { display: grid; grid-template-columns: 104px 1fr; gap: 8px; font-size: 12px; padding: 5px 0; border-bottom: 1px dashed #eef3fa; }
.ad-row label { color: #8a9ab3; }
.ad-sec { margin: 12px 0 6px; font-size: 13px; color: #1f2d3d; font-weight: 600; }
.ad-notice { display: flex; gap: 10px; font-size: 12px; padding: 4px 0; align-items: center; }
.nt-ok { color: #01b27b; }
.nt-fail { color: #f56c6c; }
.nt-time { margin-left: auto; color: #9aa7b2; font-size: 11px; }
.ad-timeline { display: flex; flex-direction: column; gap: 8px; padding-left: 4px; }
.at-item { display: flex; gap: 8px; position: relative; }
.at-dot { width: 8px; height: 8px; border-radius: 50%; background: #006fff; margin-top: 5px; flex: none; }
.at-text { font-size: 12px; color: #1f2d3d; }
.at-meta { font-size: 11px; color: #9aa7b2; margin-top: 2px; }
.ad-actions { margin-top: 14px; display: flex; gap: 8px; flex-wrap: wrap; }
.ad-note { margin-top: 10px; font-size: 12px; color: #6b7a90; background: #f5f9ff; border-radius: 4px; padding: 6px 8px; }
.cd-attach { margin-left: 8px; font-size: 12px; color: #8a9ab3; }

/* 核验 */
.vf-bar { display: flex; align-items: center; gap: 8px; padding: 4px 0 10px; flex-wrap: wrap; }
.vf-hint { margin-left: auto; font-size: 12px; color: #8a9ab3; }
.ab-msg { color: #c45656; font-size: 12px; background: #fef0f0; border-radius: 4px; padding: 6px 8px; }

/* leaflet 内元素（scoped 需要 :deep） */
:deep(.lv-arrow i) { display: block; width: 0; height: 0; border-left: 7px solid transparent; border-right: 7px solid transparent; border-bottom: 16px solid #006fff; transform-origin: 50% 60%; filter: drop-shadow(0 1px 2px rgba(15,42,80,.35)); }
:deep(.lv-dot-wrap i.lv-dot), :deep(.lv-dot) { display: block; width: 11px; height: 11px; border-radius: 50%; border: 2px solid #fff; box-shadow: 0 1px 4px rgba(15,42,80,.35); }
:deep(.lv-stale) { position: relative; }
:deep(.lv-stale-ring) { position: absolute; inset: 0; border: 1px dashed #9aa7b2; border-radius: 50%; }
:deep(.lv-stale .lv-dot) { position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); background: #9aa7b2; }
:deep(.re-icon span) { display: inline-block; color: #fff; font-size: 11px; border-radius: 10px; padding: 2px 8px; white-space: nowrap; }
:deep(.re-play span) { display: block; width: 14px; height: 14px; border-radius: 50%; background: #fff; border: 3px solid #006fff; box-shadow: 0 1px 5px rgba(15,42,80,.4); }
:deep(.leaflet-container) { font: inherit; }
:deep(.leaflet-tooltip) { font-size: 12px; }
:deep(.fe-pt span) { display: block; width: 10px; height: 10px; border-radius: 50%; background: #006fff; border: 2px solid #fff; box-shadow: 0 1px 3px rgba(15,42,80,.4); cursor: move; }
:deep(.el-tabs__content) { overflow: visible; }
</style>
