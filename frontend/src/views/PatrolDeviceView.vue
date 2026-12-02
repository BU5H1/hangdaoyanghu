<template>
  <div class="sw-page">
    <el-breadcrumb class="sw-crumb" separator="/">
      <el-breadcrumb-item>航道养护尺度动态管理</el-breadcrumb-item>
      <el-breadcrumb-item>航道养护巡查信息管理</el-breadcrumb-item>
      <el-breadcrumb-item>巡查设备管理</el-breadcrumb-item>
    </el-breadcrumb>

    <div class="sw-head">
      <div>
        <h1>巡查设备管理</h1>
        <p class="sub">
          无人机、无人船、测量船、手持终端与固定监测设备统一建档；通信状态按「最近采集时间 / 平台接收时间」成对判定，
          列表与地图共用同一份档案，作业占用与维护停用在一处登记。
        </p>
      </div>
      <div class="sp">
        <span class="sw-sample">{{ SAMPLE_TAG }}</span>
        <el-select v-model="role" size="small" style="width: 156px">
          <el-option v-for="r in ROLES" :key="r.value" :label="r.label" :value="r.value" />
        </el-select>
        <el-button size="small" @click="reload">刷新</el-button>
        <el-tooltip :disabled="can('device.edit')" :content="permTip('device.edit')" placement="top">
          <span>
            <el-button size="small" type="primary" :disabled="!can('device.edit')" @click="openCreate">新增设备</el-button>
          </span>
        </el-tooltip>
      </div>
    </div>

    <div class="sw-kpis five">
      <div v-for="k in kpis" :key="k.key" class="sw-kpi" :class="[k.tone, { on: kpiFilter === k.key }]" @click="toggleKpi(k.key)">
        <div class="k">{{ k.label }}</div>
        <div class="v">{{ k.value }}</div>
        <div class="f">{{ k.foot }}</div>
      </div>
    </div>

    <div class="sw-panel sw-filter">
      <el-select v-model="fUnit" size="small" placeholder="所属单位" clearable style="width: 130px">
        <el-option v-for="u in UNITS" :key="u.id" :label="u.name" :value="u.id" />
      </el-select>
      <el-select v-model="fType" size="small" placeholder="设备类型" clearable style="width: 122px">
        <el-option v-for="o in dictOptions('deviceType')" :key="o.value" :label="o.label" :value="o.value" />
      </el-select>
      <el-select v-model="fComm" size="small" placeholder="通信状态" clearable style="width: 122px">
        <el-option v-for="o in dictOptions('commStatus')" :key="o.value" :label="o.label" :value="o.value" />
      </el-select>
      <el-select v-model="fStatus" size="small" placeholder="维护状态" clearable style="width: 122px">
        <el-option v-for="o in dictOptions('deviceStatus')" :key="o.value" :label="o.label" :value="o.value" />
      </el-select>
      <el-input v-model="kw" size="small" placeholder="设备编号 / 名称 / 序列号" clearable style="width: 230px" />
      <el-button size="small" @click="resetFilter">重置</el-button>
      <span class="muted">共 {{ filtered.length }} 台 · 地图可定位 {{ located.length }} 台</span>
      <div class="pi-view-switch">
        <el-button-group>
          <el-button size="small" :type="viewMode === 'list' ? 'primary' : ''" @click="viewMode = 'list'">列表</el-button>
          <el-button size="small" :type="viewMode === 'map' ? 'primary' : ''" @click="viewMode = 'map'">地图</el-button>
        </el-button-group>
      </div>
    </div>

    <!-- 列表视图 -->
    <div v-show="viewMode === 'list'" class="sw-panel">
      <div class="sw-panel-head">
        <div class="t">设备档案</div>
        <div class="sp">
          <span class="muted">通信状态依据最近上报时间判定，超期 24 h 记为异常</span>
        </div>
      </div>
      <el-table :data="paged" height="520" size="small" stripe highlight-current-row @row-click="openDrawer">
        <el-table-column prop="id" label="设备编号" width="126">
          <template #default="{ row }"><span class="sw-mono">{{ row.id }}</span></template>
        </el-table-column>
        <el-table-column label="设备名称" min-width="200">
          <template #default="{ row }">
            <div class="sw-strong">{{ row.name }}</div>
            <div class="muted">{{ unitName(row.unitId) }} · {{ segName(row.segId) }}</div>
          </template>
        </el-table-column>
        <el-table-column label="类型" width="96">
          <template #default="{ row }">
            <el-tag size="small" :type="dictTone('deviceType', row.type)" effect="light">{{ dictLabel('deviceType', row.type) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="最近上报时间" width="180">
          <template #default="{ row }">
            <el-tag size="small" :type="dictTone('commStatus', row.comm)" effect="light">
              {{ dictLabel('commStatus', row.comm) }}
            </el-tag>
            <div class="muted pi-last-report">
              {{ row.lastReportAt ? fmtDateTime(row.lastReportAt) : '未接入' }}
            </div>
          </template>
        </el-table-column>
        <el-table-column label="作业占用" min-width="160">
          <template #default="{ row }">
            <template v-if="row.occupyTaskId">
              <span class="sw-link">{{ row.occupyTaskId }}</span>
              <div class="muted">{{ taskName(row.occupyTaskId) }}</div>
            </template>
            <span v-else class="muted">未占用</span>
          </template>
        </el-table-column>
        <el-table-column label="维护状态" width="148">
          <template #default="{ row }">
            <el-tag size="small" :type="dictTone('deviceStatus', row.status)" effect="plain">
              {{ dictLabel('deviceStatus', row.status) }}
            </el-tag>
            <div v-if="maintHint(row)" class="muted">{{ maintHint(row) }}</div>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="248" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" size="small" @click.stop="openDrawer(row)">档案</el-button>
            <el-button
              v-if="row.status !== 'maintaining'"
              link
              type="warning"
              size="small"
              :disabled="!can('device.maint') || row.status === 'stopped'"
              @click.stop="openMaint(row)"
            >登记维护</el-button>
            <el-button
              v-else
              link
              type="warning"
              size="small"
              :disabled="!can('device.maint')"
              @click.stop="openFinishFromRow(row)"
            >检修结果</el-button>
            <el-button
              v-if="row.status === 'stopped'"
              link
              type="success"
              size="small"
              :disabled="!can('device.stop')"
              @click.stop="resumeDevice(row)"
            >恢复启用</el-button>
            <el-button
              v-else
              link
              type="danger"
              size="small"
              :disabled="!can('device.stop')"
              @click.stop="stopDevice(row)"
            >停用</el-button>
          </template>
        </el-table-column>
        <template #empty>
          <div class="sw-empty">当前筛选条件下没有设备；设备入库后才会出现在这里。</div>
        </template>
      </el-table>
      <div class="pi-pager">
        <el-pagination
          v-model:current-page="page"
          v-model:page-size="pageSize"
          :total="filtered.length"
          :page-sizes="[10, 20, 50]"
          small
          background
          layout="total, sizes, prev, pager, next"
        />
      </div>
    </div>

    <!-- 地图视图 -->
    <div v-show="viewMode === 'map'" class="sw-panel pi-map-panel">
      <div class="sw-panel-head">
        <div class="t">设备分布</div>
        <div class="sp"><span class="muted">点位为设备最近一次上报位置，标记时标即最近上报时间；无有效坐标的设备不落点，列在右侧</span></div>
      </div>
      <div class="sw-split main-right">
        <div class="sw-col wide-left">
          <div ref="mapEl" class="pi-map big"></div>
          <div class="pi-map-legend">
            <span><i style="background: #019c6c"></i>通信在线</span>
            <span><i style="background: #e04a4a"></i>通信异常</span>
            <span><i style="background: #8a99ad"></i>从未接入</span>
            <span><i style="background: #e6a20b"></i>维护中</span>
          </div>
          <div class="muted" style="margin-top: 6px">时标格式 MM-DD HH:mm，取「平台接收时间」；从未接入的设备只显示编号，点位为档案中登记的位置。</div>
          <div v-if="!located.length" class="pi-noloc">当前筛选结果没有可定位设备，地图不显示点位。</div>
        </div>
        <div class="sw-col">
          <div class="sw-panel-head">
            <div class="t">未定位设备</div>
            <div class="sp"><span class="muted">{{ noLoc.length }} 台</span></div>
          </div>
          <div v-if="!noLoc.length" class="sw-empty">全部设备均已定位。</div>
          <div v-for="d in noLoc" :key="d.id" class="pi-route-item">
            <span class="nm">{{ d.name }}</span>
            <span class="meta">{{ dictLabel('deviceType', d.type) }}</span>
            <el-button link type="primary" size="small" @click="openDrawer(d)">档案</el-button>
          </div>
          <div class="sw-note" style="margin-top: 12px">
            手持终端与部分固定监测设备没有北斗定位时，档案里保留「未定位」状态，不参与地图作业排布，但仍保留在列表与筛选结果中。
          </div>
        </div>
      </div>
    </div>

    <!-- 设备档案抽屉 -->
    <el-drawer v-model="drawerOpen" size="880px" :title="current ? current.name + ' · 设备档案' : '设备档案'" @opened="invalidateMap">
      <template v-if="current">
        <div class="pi-hero sw-panel">
          <div class="pi-hero-cell"><div class="k">设备编号</div><div class="v sw-mono">{{ current.id }}</div></div>
          <div class="pi-hero-cell"><div class="k">设备类型</div><div class="v">{{ dictLabel('deviceType', current.type) }}</div></div>
          <div class="pi-hero-cell"><div class="k">所属单位</div><div class="v">{{ unitName(current.unitId) }}</div></div>
          <div class="pi-hero-cell"><div class="k">航道段</div><div class="v">{{ segName(current.segId) }}</div></div>
          <div class="pi-hero-cell"><div class="k">最近采集</div><div class="v">{{ current.lastCollectAt ? shortTime(current.lastCollectAt) : '—' }}</div></div>
          <div class="pi-hero-cell">
            <div class="k">平台接收</div>
            <div class="v">{{ current.lastReportAt ? shortTime(current.lastReportAt) : '未接入' }}</div>
          </div>
        </div>
        <div class="pi-hero-note">
          采集时间与平台接收时间成对展示：两者间隔超过该设备回传周期即视为通信异常，不以「最后一次心跳」单独判定在线。
        </div>

        <el-tabs v-model="tab" class="sw-detail-tabs">
          <el-tab-pane label="设备档案" name="basic">
            <div class="sw-drawer-sec">
              <div class="st">档案字段</div>
              <div class="sw-field-grid three">
                <div class="sw-field"><div class="label">设备编号</div><div class="val sw-mono">{{ current.id }}</div></div>
                <div class="sw-field"><div class="label">设备名称</div><div class="val">{{ current.name }}</div></div>
                <div class="sw-field"><div class="label">序列号</div><div class="val sw-mono">{{ current.serial }}</div></div>
                <div class="sw-field"><div class="label">档案编号（原档）</div><div class="val sw-mono">{{ current.originNo || '—' }}</div></div>
                <div class="sw-field"><div class="label">关联档案</div><div class="val">{{ archiveName(current.archiveId) }}</div></div>
                <div class="sw-field"><div class="label">维护状态</div><div class="val">{{ dictLabel('deviceStatus', current.status) }}</div></div>
                <div class="sw-field"><div class="label">接入方式</div><div class="val">{{ current.mode === 'gateway' ? '网关直连' : '人工导入' }}</div></div>
                <div class="sw-field"><div class="label">维护责任人</div><div class="val">{{ current.maintainer }}</div></div>
                <div class="sw-field"><div class="label">责任人登记时间</div><div class="val">{{ current.maintainerAt ? fmtDateTime(current.maintainerAt) : '—' }}</div></div>
              </div>
            </div>

            <div class="sw-drawer-sec">
              <div class="st">类型专属字段 · {{ dictLabel('deviceType', current.type) }}</div>
              <div class="sw-field-grid three">
                <div v-for="f in typeFields" :key="f.key" class="sw-field">
                  <div class="label">{{ f.label }}<span v-if="f.required" class="req">*</span></div>
                  <div class="val">{{ detail.typeFields[f.key] || '—' }}</div>
                </div>
              </div>
              <div v-if="current.type === 'monitor'" class="sw-note">
                监测设备必须填写监测项目，未填写时不允许保存档案（本次演示数据已补全）。
              </div>
            </div>

            <div class="sw-drawer-sec">
              <div class="st">接入配置</div>
              <div class="sw-field-grid three">
                <div class="sw-field"><div class="label">来源标识</div><div class="val sw-mono">{{ current.sourceId || '未绑定' }}</div></div>
                <div class="sw-field"><div class="label">接入网关</div><div class="val">{{ detail.access.gateway }}</div></div>
                <div class="sw-field"><div class="label">回传周期</div><div class="val">{{ detail.access.period }}</div></div>
                <div class="sw-field">
                  <div class="label">数据状态</div>
                  <div class="val">
                    <el-tag size="small" :type="detail.access.dataState === 'normal' ? 'success' : detail.access.dataState === 'stale' ? 'danger' : 'info'">
                      {{ detail.access.dataState === 'normal' ? '正常接收' : detail.access.dataState === 'stale' ? '超期未更新' : '未接入' }}
                    </el-tag>
                  </div>
                </div>
                <div class="sw-field">
                  <div class="label">最后成功接收</div>
                  <div class="val">{{ detail.access.lastOkAt ? fmtDateTime(detail.access.lastOkAt) : '无记录' }}</div>
                </div>
              </div>
              <div class="sw-tag-row" style="margin-top: 8px">
                <span class="muted">可用字段：</span>
                <el-tag v-for="f in detail.access.fields" :key="f" size="small" effect="plain" type="info">
                  {{ ACCESS_FIELD_LABEL[f] }}
                </el-tag>
                <span v-if="!detail.access.fields.length" class="muted">未登记可用字段</span>
              </div>
            </div>

            <div v-if="manualValues.length" class="sw-drawer-sec">
              <div class="st">人工维护数值</div>
              <el-table :data="manualValues" size="small" border>
                <el-table-column prop="field" label="字段" width="150" />
                <el-table-column prop="value" label="数值" min-width="140" />
                <el-table-column prop="by" label="录入人" width="100" />
                <el-table-column label="录入日期" width="150">
                  <template #default="{ row }">{{ fmtDate(row.at) }} {{ fmtTime(row.at) }}</template>
                </el-table-column>
              </el-table>
              <div class="sw-note">
                人工录入值只作档案补充，不参与「平台接收时间」的自动判定；每条保留录入人与录入日期，重新录入时追加新行，不覆盖历史。
              </div>
            </div>

            <div class="sw-drawer-sec">
              <div class="st">备注</div>
              <div class="sw-note">{{ detail.remark || '无' }}</div>
            </div>

            <div class="sw-actions">
              <el-button size="small" type="primary" @click="openEdit(current)">编辑档案</el-button>
              <el-button v-if="current.status === 'stopped'" size="small" type="success" plain @click="resumeDevice(current)">恢复启用</el-button>
              <el-button v-else size="small" :disabled="!can('device.stop')" @click="stopDevice(current)">停用设备</el-button>
              <span class="muted">停用、恢复都会写入状态记录；停用后设备保留档案与历史数据，仅从可派发列表移除。</span>
            </div>
          </el-tab-pane>

          <el-tab-pane :label="'状态记录(' + stateLogs.length + ')'" name="log">
            <div v-if="!stateLogs.length" class="sw-empty">该设备暂无状态变化记录。</div>
            <div v-else class="sw-timeline">
              <div v-for="(l, i) in stateLogs" :key="i" class="sw-tl-item" :class="{ done: l.comm === 'online' && !l.tag }">
                <div class="h">
                  <span v-if="l.tag" class="sw-strong">{{ l.tag }}</span>
                  <span v-else>{{ dictLabel('commStatus', l.comm) }}</span>
                  · {{ fmtDateTime(l.at) }}
                  <span v-if="l.collectAt || l.reportAt" class="muted" style="margin-left: 8px">
                    采集 {{ l.collectAt ? fmtTime(l.collectAt) : '—' }} / 接收 {{ l.reportAt ? fmtTime(l.reportAt) : '—' }}
                  </span>
                </div>
                <div class="t">{{ l.note }}</div>
              </div>
            </div>
          </el-tab-pane>

          <el-tab-pane :label="'维护记录(' + maintRecords.length + ')'" name="maint">
            <div class="sw-panel-head">
              <div class="t">故障登记与检修</div>
              <div class="sp">
                <el-tooltip :disabled="can('device.maint')" :content="permTip('device.maint')" placement="top">
                  <span>
                    <el-button size="small" type="warning" plain :disabled="!can('device.maint') || current.status === 'maintaining'" @click="openMaint(current)">
                      登记维护
                    </el-button>
                  </span>
                </el-tooltip>
              </div>
            </div>

            <div v-if="affectedTasks.length" class="sw-banner warn">
              <div class="sw-strong">维护期间受影响的待执行任务（{{ affectedTasks.length }} 项），需计划人员改派</div>
              <div v-for="t in affectedTasks" :key="t.id" class="pi-maint-task">
                <span class="sw-mono">{{ t.id }}</span>
                <span>· {{ planName(t.planId) }} · {{ fmtDate(t.workDate) }}</span>
                <el-tag size="small" type="warning" effect="plain">{{ dictLabel('taskStatus', t.status) }}</el-tag>
                <router-link class="sw-link" to="/patrol/plan">去计划台账改派</router-link>
              </div>
            </div>

            <div v-if="!maintRecords.length" class="sw-empty">该设备没有维护记录。</div>
            <div v-for="m in maintRecords" :key="m.id" class="sw-panel" style="margin-bottom: 10px">
              <div class="sw-panel-head">
                <div class="t">{{ m.faultType }}</div>
                <div class="sp">
                  <el-tag size="small" :type="m.status === 'maintaining' ? 'warning' : 'success'" effect="light">
                    {{ m.status === 'maintaining' ? '维护中' : '已修复' }}
                  </el-tag>
                </div>
              </div>
              <div class="sw-field-grid three">
                <div class="sw-field"><div class="label">起始时间</div><div class="val">{{ fmtDateTime(m.startAt) }}</div></div>
                <div class="sw-field"><div class="label">预计恢复</div><div class="val">{{ m.expectAt ? fmtDateTime(m.expectAt) : '—' }}</div></div>
                <div class="sw-field"><div class="label">实际恢复</div><div class="val">{{ m.actualAt ? fmtDateTime(m.actualAt) : '—' }}</div></div>
                <div class="sw-field"><div class="label">登记人</div><div class="val">{{ m.by }}</div></div>
                <div class="sw-field"><div class="label">关联任务</div><div class="val">{{ m.taskIds.length ? m.taskIds.join('、') : '无' }}</div></div>
                <div class="sw-field"><div class="label">附件</div><div class="val">{{ m.attachments.length ? m.attachments.map(a => a.name).join('、') : '无' }}</div></div>
              </div>
              <div class="sw-field" style="margin-top: 6px"><div class="label">故障原因</div><div class="val">{{ m.reason }}</div></div>
              <div v-if="m.status === 'closed'" class="sw-field">
                <div class="label">处理结果 / 检查结果</div><div class="val">{{ m.result }}（{{ m.checkResult }}）</div>
              </div>
              <div v-else class="sw-actions">
                <el-tooltip :disabled="can('device.maint')" :content="permTip('device.maint')" placement="top">
                  <span>
                    <el-button size="small" type="primary" :disabled="!can('device.maint')" @click="openFinish(m)">填写检修结果</el-button>
                  </span>
                </el-tooltip>
                <span class="muted">维护中的设备不可派发新任务，已派任务需在计划里调整设备。</span>
              </div>
            </div>
          </el-tab-pane>

          <el-tab-pane :label="'作业占用(' + deviceTasks.length + ')'" name="task">
            <el-table :data="deviceTasks" size="small" height="330">
              <el-table-column prop="id" label="任务编号" width="150">
                <template #default="{ row }"><span class="sw-mono">{{ row.id }}</span></template>
              </el-table-column>
              <el-table-column label="计划" min-width="170">
                <template #default="{ row }">{{ planName(row.planId) }}</template>
              </el-table-column>
              <el-table-column label="作业日期" width="110">
                <template #default="{ row }">{{ fmtDate(row.workDate) }}</template>
              </el-table-column>
              <el-table-column label="状态" width="90">
                <template #default="{ row }">{{ dictLabel('taskStatus', row.status) }}</template>
              </el-table-column>
              <template #empty><div class="sw-empty">该设备当前没有未完成任务。</div></template>
            </el-table>
            <div class="sw-note">同一台设备在同一作业日只能被一个任务占用；跨日任务按天拆分占用（本页按任务登记）。</div>
          </el-tab-pane>
        </el-tabs>
      </template>
    </el-drawer>

    <!-- 登记维护 -->
    <el-dialog v-model="maintOpen" title="登记维护" width="660px">
      <el-form class="pi-form" :model="maintForm" label-width="104px" size="small">
        <el-form-item label="设备">
          <span class="sw-strong">{{ maintDevice ? maintDevice.name + '（' + maintDevice.id + '）' : '' }}</span>
        </el-form-item>
        <el-form-item label="故障类型" required :error="maintErr.faultType">
          <el-select v-model="maintForm.faultType" style="width: 100%" placeholder="选择故障类型">
            <el-option v-for="f in FAULT_TYPES" :key="f.value" :label="f.label" :value="f.label" />
          </el-select>
        </el-form-item>
        <el-form-item label="起始时间" required :error="maintErr.startAt">
          <el-date-picker v-model="maintForm.startAt" type="datetime" style="width: 100%" placeholder="故障发生 / 停机开始时间" />
        </el-form-item>
        <el-form-item label="预计恢复" :error="maintErr.expectAt">
          <el-date-picker v-model="maintForm.expectAt" type="datetime" style="width: 100%" placeholder="预计恢复可用时间" />
        </el-form-item>
        <el-form-item label="故障原因" required :error="maintErr.reason">
          <el-input v-model="maintForm.reason" type="textarea" :rows="3" placeholder="描述故障现象、判断依据与现场情况" />
        </el-form-item>
        <el-form-item label="关联任务">
          <el-select v-model="maintForm.taskIds" multiple collapse-tags style="width: 100%" placeholder="选择受影响的任务（可多选）">
            <el-option v-for="t in maintTasks" :key="t.id" :label="t.id + ' · ' + planName(t.planId) + ' · ' + fmtDate(t.workDate)" :value="t.id" />
          </el-select>
          <div v-if="!maintTasks.length" class="muted">该设备当前没有未完成任务。</div>
        </el-form-item>
        <el-form-item label="附件">
          <div style="width: 100%">
            <div class="sw-tag-row">
              <el-tag v-for="(a, i) in maintForm.attachments" :key="i" size="small" type="info" closable @close="maintForm.attachments.splice(i, 1)">
                {{ a.name }}
              </el-tag>
              <span v-if="!maintForm.attachments.length" class="muted">未添加附件</span>
            </div>
            <el-button size="small" plain style="margin-top: 6px" @click="addAttachment">添加附件（演示）</el-button>
            <span class="muted" style="margin-left: 8px">故障照片、诊断单；演示环境不上传真实文件</span>
          </div>
        </el-form-item>
        <el-form-item label="影响说明">
          <div class="sw-note warn" style="width: 100%">
            登记后设备状态转为「维护中」，被关联的待执行任务列在维护记录页签，由计划人员改派其他设备；维护中不可派发新任务。
          </div>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button size="small" @click="maintOpen = false">取消</el-button>
        <el-button size="small" type="primary" @click="submitMaint">确认登记</el-button>
      </template>
    </el-dialog>

    <!-- 填写检修结果 -->
    <el-dialog v-model="finishOpen" title="填写检修结果" width="580px">
      <el-form class="pi-form" :model="finishForm" label-width="104px" size="small">
        <el-form-item label="设备 / 故障">
          <span>{{ finishTarget ? (finishDeviceName + ' · ' + finishTarget.faultType) : '' }}</span>
        </el-form-item>
        <el-form-item label="实际恢复时间" required :error="finishErr.actualAt">
          <el-date-picker v-model="finishForm.actualAt" type="datetime" style="width: 100%" placeholder="实际恢复可用的时间" />
        </el-form-item>
        <el-form-item label="处理结果" required :error="finishErr.result">
          <el-input v-model="finishForm.result" type="textarea" :rows="2" placeholder="更换 / 修复的部位与处理方式" />
        </el-form-item>
        <el-form-item label="检查结果" required :error="finishErr.checkResult">
          <el-input v-model="finishForm.checkResult" type="textarea" :rows="2" placeholder="试运行、比对或校准结果" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button size="small" @click="finishOpen = false">取消</el-button>
        <el-button size="small" type="primary" @click="submitFinish">完成检修</el-button>
      </template>
    </el-dialog>

    <!-- 新增 / 编辑档案 -->
    <el-dialog v-model="formOpen" :title="formMode === 'create' ? '新增设备' : '编辑设备档案'" width="700px">
      <el-form class="pi-form" :model="form" label-width="104px" size="small">
        <div class="sw-field-grid two">
          <div data-field="id">
            <el-form-item label="设备编号" required :error="fieldError('id')">
              <el-input v-model="form.id" :disabled="formMode === 'edit'" placeholder="DV-XXX-00" />
            </el-form-item>
          </div>
          <div data-field="name">
            <el-form-item label="设备名称" required :error="fieldError('name')">
              <el-input v-model="form.name" placeholder="如：海口站航拍无人机" />
            </el-form-item>
          </div>
          <div data-field="type">
            <el-form-item label="设备类型" required :error="fieldError('type')">
              <el-select v-model="form.type" style="width: 100%">
                <el-option v-for="o in dictOptions('deviceType')" :key="o.value" :label="o.label" :value="o.value" />
              </el-select>
            </el-form-item>
          </div>
          <el-form-item label="序列号">
            <el-input v-model="form.serial" placeholder="出厂序列号" />
          </el-form-item>
          <div data-field="unitId">
            <el-form-item label="所属单位" required :error="fieldError('unitId')">
              <el-select v-model="form.unitId" style="width: 100%">
                <el-option v-for="u in UNITS" :key="u.id" :label="u.name" :value="u.id" />
              </el-select>
            </el-form-item>
          </div>
          <el-form-item label="航道段">
            <el-select v-model="form.segId" style="width: 100%" clearable>
              <el-option v-for="s in SEGMENTS" :key="s.id" :label="s.name" :value="s.id" />
            </el-select>
          </el-form-item>
          <el-form-item label="维护责任人">
            <el-input v-model="form.maintainer" />
          </el-form-item>
          <div data-field="mode">
            <el-form-item label="接入方式" required :error="fieldError('mode')">
              <el-select v-model="form.mode" style="width: 100%">
                <el-option label="网关直连" value="gateway" />
                <el-option label="人工导入" value="manual" />
              </el-select>
            </el-form-item>
          </div>
          <div data-field="archiveId">
            <el-form-item label="关联已有船舶" :error="fieldError('archiveId')">
              <el-select v-model="form.archiveId" style="width: 100%" clearable placeholder="选择档案带出原档编号" @change="onArchiveChange">
                <el-option v-for="a in VESSEL_ARCHIVES" :key="a.id" :label="a.name + '（' + a.originNo + '）'" :value="a.id" />
              </el-select>
            </el-form-item>
          </div>
          <el-form-item label="档案编号">
            <el-input :model-value="form.originNo || ''" disabled placeholder="选择已有船舶后自动带出" />
          </el-form-item>
          <div data-field="sourceId">
            <el-form-item label="接入标识" :error="fieldError('sourceId')">
              <el-input v-model="form.sourceId" placeholder="如 SRC-HK-01/UAV-350-01" />
            </el-form-item>
          </div>
          <el-form-item label="采集能力">
            <el-select v-model="form.collectTypes" multiple collapse-tags style="width: 100%">
              <el-option v-for="(label, key) in ACCESS_FIELD_LABEL" :key="key" :label="label" :value="key" />
            </el-select>
          </el-form-item>
        </div>
        <div data-field="monitorItem">
          <el-form-item v-if="form.type === 'monitor'" label="监测项目" required :error="fieldError('monitorItem')">
            <el-input v-model="form.monitorItem" placeholder="如：床面高程、回淤厚度" />
          </el-form-item>
        </div>
        <el-form-item label="备注">
          <el-input v-model="form.remark" type="textarea" :rows="2" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button size="small" @click="formOpen = false">取消</el-button>
        <el-button size="small" type="primary" @click="submitForm">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
// 5.2.1.8.1 巡查设备管理
// 骨架：面包屑三段 → 标题与岗位切换（新增设备） → 五格 KPI（可点选过滤） → 筛选面板
// → 列表（7 列 + 分页）/ 地图（时标点位、同源档案）双视图 → 抽屉（设备档案 / 状态记录 / 维护记录 / 作业占用）。
// 档案校验：编号重复、接入标识绑定冲突、既有船舶档案重复接入；命中后高亮字段并滚动定位。
// 数据一律从 mock/patrol-common.js 与 mock/patrol-device.js 取，不在本页复制数据。
import { computed, nextTick, onBeforeUnmount, reactive, ref, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import {
  SAMPLE_TAG,
  ROLES,
  hasPerm,
  permTip,
  dictOptions,
  dictLabel,
  dictTone,
  UNITS,
  unitName,
  SEGMENTS,
  segName,
  DEVICE_ROWS,
  TASK_ROWS,
  planName,
  fmtDate,
  fmtTime,
  fmtDateTime,
  MAP_TILE,
  MAP_TILE_OPT,
  MAP_DEFAULT_CENTER
} from '../mock/patrol-common.js'
import {
  DEVICE_TYPE_FIELDS,
  ACCESS_FIELD_LABEL,
  DEVICE_DETAILS,
  STATE_LOGS,
  DEFAULT_STATE_LOGS,
  MAINT_RECORDS,
  FAULT_TYPES,
  VESSEL_ARCHIVES,
  SOURCE_IDS,
  MANUAL_VALUES
} from '../mock/patrol-device.js'

const role = ref('deviceAdmin')
const can = (perm) => hasPerm(role.value, perm)
const operator = computed(() => {
  const r = ROLES.find((x) => x.value === role.value)
  return (r && r.label) || '管理员'
})

// 预置「关联档案 / 来源标识」：列表行与档案共用同一份数据，避免两处口径不一致
const archiveOf = (originNo) => VESSEL_ARCHIVES.find((a) => a.originNo === originNo) || null

const rows = ref(DEVICE_ROWS.map((d) => ({
  ...d,
  sourceId: SOURCE_IDS[d.id] || '',
  archiveId: (archiveOf(d.originNo) || {}).id || ''
})))

// 状态记录 / 维护记录用可变副本，登记后立即可见，且不改动其他页的初始数据
const stateStore = reactive({ ...STATE_LOGS })
const maintStore = reactive({ ...MAINT_RECORDS })

const viewMode = ref('list')
const kpiFilter = ref('')
const fUnit = ref('')
const fType = ref('')
const fComm = ref('')
const fStatus = ref('')
const kw = ref('')

const matches = (d) => {
  if (fUnit.value && d.unitId !== fUnit.value) return false
  if (fType.value && d.type !== fType.value) return false
  if (fComm.value && d.comm !== fComm.value) return false
  if (fStatus.value && d.status !== fStatus.value) return false
  if (kw.value) {
    const key = kw.value.trim().toLowerCase()
    const hit = (d.id + ' ' + d.name + ' ' + d.serial + ' ' + (d.originNo || '') + ' ' + (d.sourceId || '')).toLowerCase()
    if (!hit.includes(key)) return false
  }
  if (kpiFilter.value === 'online' && d.comm !== 'online') return false
  if (kpiFilter.value === 'abnormal' && d.comm === 'online') return false
  if (kpiFilter.value === 'maintaining' && d.status !== 'maintaining') return false
  if (kpiFilter.value === 'occupied' && !d.occupyTaskId) return false
  return true
}

const filtered = computed(() => rows.value.filter(matches))
const located = computed(() => filtered.value.filter((d) => d.coords))
const noLoc = computed(() => filtered.value.filter((d) => !d.coords))

const page = ref(1)
const pageSize = ref(10)
const paged = computed(() => filtered.value.slice((page.value - 1) * pageSize.value, page.value * pageSize.value))

watch([fUnit, fType, fComm, fStatus, kw, kpiFilter], () => {
  page.value = 1
})
watch(filtered, (list) => {
  const maxPage = Math.max(1, Math.ceil(list.length / pageSize.value))
  if (page.value > maxPage) page.value = maxPage
})

const kpis = computed(() => {
  const all = rows.value
  const online = all.filter((d) => d.comm === 'online').length
  const abnormal = all.filter((d) => d.comm !== 'online').length
  const never = all.filter((d) => d.comm === 'never').length
  const maintaining = all.filter((d) => d.status === 'maintaining').length
  const occupied = all.filter((d) => d.occupyTaskId).length
  return [
    { key: '', label: '设备总数', value: all.length, foot: '无人机 2 · 无人船 1 · 测量船 2 · 终端 3 · 监测 2', tone: 'info' },
    { key: 'online', label: '通信在线', value: online, foot: '最近上报在回传周期内', tone: 'ok' },
    { key: 'abnormal', label: '通信异常', value: abnormal, foot: '超期未上报 ' + (abnormal - never) + ' 台 · 从未接入 ' + never + ' 台', tone: 'bad' },
    { key: 'maintaining', label: '维护中', value: maintaining, foot: '不可派发新任务', tone: 'warn' },
    { key: 'occupied', label: '任务占用', value: occupied, foot: '当前被未完成任务占用', tone: 'info' }
  ]
})

const toggleKpi = (key) => {
  kpiFilter.value = kpiFilter.value === key ? '' : key
}
const resetFilter = () => {
  fUnit.value = ''
  fType.value = ''
  fComm.value = ''
  fStatus.value = ''
  kw.value = ''
  kpiFilter.value = ''
}

const accessNames = (types) => (types && types.length ? types.map((t) => ACCESS_FIELD_LABEL[t] || t).join('、') : '—')
const taskName = (id) => {
  const t = TASK_ROWS.find((x) => x.id === id)
  return t ? planName(t.planId) : '—'
}
const deviceTasks = computed(() => (current.value ? TASK_ROWS.filter((t) => t.deviceId === current.value.id && t.status !== 'done') : []))
// 受影响任务 = 当前占用的未完成任务 ∪ 维护单里登记的关联任务，供计划人员改派
const affectedTasks = computed(() => {
  if (!current.value) return []
  const ids = new Set(deviceTasks.value.map((t) => t.id))
  const rec = openRec(current.value)
  if (rec && rec.taskIds) rec.taskIds.forEach((id) => ids.add(id))
  return TASK_ROWS.filter((t) => ids.has(t.id) && t.status !== 'done')
})

const archiveName = (id) => {
  const a = VESSEL_ARCHIVES.find((x) => x.id === id)
  return a ? a.name + '（' + a.originNo + '）' : '未关联'
}

// 维护状态列的补充说明：维护中给预计恢复，停用给停用时间
const shortTime = (ts) => (ts ? fmtDateTime(ts).slice(5) : '')
const maintHint = (d) => {
  if (d.status === 'stopped') return '已停用，从派发列表移除'
  if (d.status !== 'maintaining') return ''
  const rec = openRec(d)
  return rec && rec.expectAt ? '预计 ' + fmtDate(rec.expectAt).slice(5) + ' 恢复' : '处理中'
}
const openRec = (d) => (maintStore[d.id] || []).find((m) => m.status === 'maintaining') || null

const patchRow = (id, patch) => {
  const target = rows.value.find((d) => d.id === id)
  if (target) Object.assign(target, patch)
  if (current.value && current.value.id === id) current.value = { ...current.value, ...patch }
}

/* ------------------------------------------------------------------ 地图 */
let map = null
let layer = null
const mapEl = ref(null)

const colorOf = (d) => (d.status === 'maintaining' ? '#e6a20b' : d.comm === 'online' ? '#019c6c' : d.comm === 'stale' ? '#e04a4a' : '#8a99ad')
const stampOf = (d) => (d.lastReportAt ? fmtDateTime(d.lastReportAt).slice(5) : '未接入')

const paintMarkers = () => {
  if (!map) return
  if (layer) map.removeLayer(layer)
  layer = L.layerGroup().addTo(map)
  const list = located.value
  list.forEach((d) => {
    const icon = L.divIcon({
      className: 'pi-dev-mark',
      html: '<i style="background:' + colorOf(d) + '"></i><span>' + stampOf(d) + '</span>',
      iconSize: [86, 30],
      iconAnchor: [8, 8]
    })
    const marker = L.marker(d.coords, { icon }).addTo(layer)
    marker.bindTooltip(d.name + '（' + dictLabel('deviceType', d.type) + '）· ' + stampOf(d), { direction: 'top' })
    marker.bindPopup(
      '<div style="font-size:12px;line-height:1.7">' +
        '<b>' + d.name + '</b><br/>' + d.id + '<br/>' +
        '类型：' + dictLabel('deviceType', d.type) + '<br/>' +
        '状态：' + dictLabel('commStatus', d.comm) + '<br/>' +
        '采集：' + (d.lastCollectAt ? fmtDateTime(d.lastCollectAt) : '—') + '<br/>' +
        '接收：' + (d.lastReportAt ? fmtDateTime(d.lastReportAt) : '未接入') +
        '</div>'
    )
    marker.on('click', () => openDrawer(d))
  })
  if (list.length === 1) map.setView(list[0].coords, 13)
  else if (list.length > 1) map.fitBounds(L.latLngBounds(list.map((d) => d.coords)), { padding: [40, 40], maxZoom: 13 })
}

const initMap = () => {
  if (!mapEl.value || map) return
  map = L.map(mapEl.value, { zoomControl: true, attributionControl: false, preferCanvas: true }).setView(MAP_DEFAULT_CENTER, 11)
  L.tileLayer(MAP_TILE, MAP_TILE_OPT).addTo(map)
  paintMarkers()
}
const invalidateMap = () => {
  if (map) setTimeout(() => map.invalidateSize(), 120)
}

watch(viewMode, async (v) => {
  if (v === 'map') {
    await nextTick()
    initMap()
    paintMarkers()
    invalidateMap()
  }
})
watch([fUnit, fType, fComm, fStatus, kw, kpiFilter], () => {
  if (viewMode.value === 'map' && map) paintMarkers()
})

onBeforeUnmount(() => {
  if (map) {
    map.remove()
    map = null
    layer = null
  }
})

/* ------------------------------------------------------------------ 抽屉 */
const drawerOpen = ref(false)
const current = ref(null)
const tab = ref('basic')
const detail = computed(() => DEVICE_DETAILS[current.value ? current.value.id : ''] || { typeFields: {}, access: { fields: [], dataState: 'never', gateway: '—', period: '—', lastOkAt: null }, remark: '' })
const typeFields = computed(() => (current.value ? DEVICE_TYPE_FIELDS[current.value.type] || [] : []))
const stateLogs = computed(() => (current.value && stateStore[current.value.id]) || DEFAULT_STATE_LOGS)
const maintRecords = computed(() => (current.value && maintStore[current.value.id]) || [])
const manualValues = computed(() => (current.value && MANUAL_VALUES[current.value.id]) || [])

const openDrawer = (row) => {
  current.value = row
  tab.value = 'basic'
  drawerOpen.value = true
}

const reload = () => {
  rows.value = DEVICE_ROWS.map((d) => ({
    ...d,
    sourceId: SOURCE_IDS[d.id] || '',
    archiveId: (archiveOf(d.originNo) || {}).id || ''
  }))
  ElMessage.success('设备档案已刷新（示例数据）')
}

/* ------------------------------------------------------------------ 状态留痕 */
const addStateLog = (id, entry) => {
  if (!stateStore[id]) stateStore[id] = DEFAULT_STATE_LOGS.map((l) => ({ ...l }))
  stateStore[id].unshift(entry)
}

/* ------------------------------------------------------------------ 维护登记 */
const maintOpen = ref(false)
const maintDevice = ref(null)
const maintErr = ref({})
const maintForm = ref({ faultType: '', startAt: null, expectAt: null, reason: '', taskIds: [], attachments: [] })
const maintTasks = computed(() => (maintDevice.value ? TASK_ROWS.filter((t) => t.deviceId === maintDevice.value.id && t.status !== 'done') : []))
let maintSeq = 1
const nextMaintNo = () => {
  const d = new Date()
  const stamp = '' + d.getFullYear() + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0')
  return 'MT-' + stamp + '-' + String(maintSeq++).padStart(2, '0')
}

const openMaint = (row) => {
  if (!can('device.maint')) {
    ElMessage.warning(permTip('device.maint'))
    return
  }
  maintDevice.value = row
  maintErr.value = {}
  maintForm.value = { faultType: '', startAt: new Date(), expectAt: null, reason: '', taskIds: [], attachments: [] }
  maintOpen.value = true
}
const addAttachment = () => {
  maintForm.value.attachments.push({ name: '故障现场照片 ' + (maintForm.value.attachments.length + 1) + '.jpg', size: '1.2 MB' })
}
const submitMaint = () => {
  const f = maintForm.value
  const err = {}
  if (!f.faultType) err.faultType = '请选择故障类型'
  if (!f.startAt) err.startAt = '请选择起始时间'
  if (!f.reason) err.reason = '请填写故障原因'
  if (f.startAt && f.expectAt && new Date(f.expectAt) < new Date(f.startAt)) err.expectAt = '预计恢复时间不能早于起始时间'
  maintErr.value = err
  if (Object.keys(err).length) {
    ElMessage.warning(err[Object.keys(err)[0]])
    return
  }
  const id = maintDevice.value.id
  if (!maintStore[id]) maintStore[id] = []
  maintStore[id].unshift({
    id: nextMaintNo(),
    faultType: f.faultType,
    startAt: +new Date(f.startAt),
    expectAt: f.expectAt ? +new Date(f.expectAt) : null,
    actualAt: null,
    reason: f.reason,
    taskIds: f.taskIds.slice(),
    attachments: f.attachments.slice(),
    result: '',
    checkResult: '',
    by: operator.value,
    status: 'maintaining'
  })
  patchRow(id, { status: 'maintaining' })
  addStateLog(id, {
    at: Date.now(),
    comm: maintDevice.value.comm,
    tag: '登记维护',
    note: f.faultType + '；' + (f.taskIds.length ? '关联任务 ' + f.taskIds.join('、') : '无关联任务') + '；经办 ' + operator.value
  })
  maintOpen.value = false
  const target = rows.value.find((d) => d.id === id)
  if (target) {
    current.value = target
    tab.value = 'maint'
    drawerOpen.value = true
  }
  ElMessage.success('已登记维护：设备转为「维护中」，受影响任务已在维护记录页签列出，请计划人员改派')
}

/* ------------------------------------------------------------------ 检修完成 */
const finishOpen = ref(false)
const finishTarget = ref(null)
const finishDeviceId = ref('')
const finishErr = ref({})
const finishForm = ref({ actualAt: null, result: '', checkResult: '' })
const finishDeviceName = computed(() => {
  const d = rows.value.find((x) => x.id === finishDeviceId.value)
  return d ? d.name : '—'
})

const openFinish = (m) => {
  finishTarget.value = m
  finishDeviceId.value = current.value ? current.value.id : ''
  finishErr.value = {}
  finishForm.value = { actualAt: new Date(), result: '', checkResult: '' }
  finishOpen.value = true
}
const openFinishFromRow = (row) => {
  openDrawer(row)
  tab.value = 'maint'
  const rec = openRec(row)
  if (!rec) {
    ElMessage.warning('该设备当前没有待填写的维护单')
    return
  }
  openFinish(rec)
}
const submitFinish = () => {
  const f = finishForm.value
  const err = {}
  if (!f.actualAt) err.actualAt = '请选择实际恢复时间'
  if (!f.result) err.result = '请填写处理结果'
  if (!f.checkResult) err.checkResult = '请填写检查结果'
  finishErr.value = err
  if (Object.keys(err).length) {
    ElMessage.warning(err[Object.keys(err)[0]])
    return
  }
  if (finishTarget.value) {
    finishTarget.value.actualAt = +new Date(f.actualAt)
    finishTarget.value.result = f.result
    finishTarget.value.checkResult = f.checkResult
    finishTarget.value.status = 'closed'
  }
  const id = finishDeviceId.value
  patchRow(id, { status: 'inUse' })
  addStateLog(id, {
    at: Date.now(),
    comm: (rows.value.find((d) => d.id === id) || {}).comm,
    tag: '检修完成',
    note: '处理：' + f.result + '；检查结果：' + f.checkResult + '；设备恢复可用'
  })
  finishOpen.value = false
  ElMessage.success('检修结果已保存，设备恢复「在用」并写入状态记录')
}

/* ------------------------------------------------------------------ 停用 / 恢复 */
const stopDevice = async (row) => {
  if (!can('device.stop')) {
    ElMessage.warning(permTip('device.stop'))
    return
  }
  let reason = ''
  try {
    const res = await ElMessageBox.prompt('停用原因（停用后从可派发列表移除，档案与历史保留）', '停用设备 ' + row.id, {
      inputPlaceholder: '如：待报废 / 送厂大修 / 备用封存',
      inputValidator: (v) => (v && v.trim() ? true : '请填写停用原因')
    })
    reason = res.value
  } catch (e) {
    return
  }
  patchRow(row.id, { status: 'stopped' })
  addStateLog(row.id, { at: Date.now(), comm: row.comm, tag: '停用', note: '停用原因：' + reason + '；经办 ' + operator.value })
  ElMessage.success('设备已停用，停用记录写入状态记录，档案与历史数据保留')
}

const resumeDevice = async (row) => {
  if (!can('device.stop')) {
    ElMessage.warning(permTip('device.stop'))
    return
  }
  try {
    await ElMessageBox.confirm('确认恢复启用 ' + row.id + '？恢复后回到可派发列表。', '恢复启用', { type: 'warning' })
  } catch (e) {
    return
  }
  patchRow(row.id, { status: 'inUse' })
  addStateLog(row.id, { at: Date.now(), comm: row.comm, tag: '恢复启用', note: '停用后恢复启用；经办 ' + operator.value })
  ElMessage.success('设备已恢复「在用」，恢复记录写入状态记录')
}

/* ------------------------------------------------------------------ 新增 / 编辑 */
const formOpen = ref(false)
const formMode = ref('create')
const form = ref({})
const formErr = ref({})
const fieldError = (key) => formErr.value[key] || ''

const emptyForm = () => ({
  id: '', name: '', type: 'uav', serial: '', unitId: 'U-HK', segId: '', maintainer: '',
  mode: 'gateway', sourceId: '', archiveId: '', originNo: '',
  collectTypes: [], monitorItem: '', remark: '', status: 'inUse'
})
const openCreate = () => {
  if (!can('device.edit')) {
    ElMessage.warning(permTip('device.edit'))
    return
  }
  formMode.value = 'create'
  form.value = emptyForm()
  formErr.value = {}
  formOpen.value = true
}
const openEdit = (row) => {
  if (!can('device.edit')) {
    ElMessage.warning(permTip('device.edit'))
    return
  }
  formMode.value = 'edit'
  form.value = {
    ...emptyForm(),
    ...row,
    remark: detail.value.remark || '',
    collectTypes: (row.collectTypes || []).slice()
  }
  formErr.value = {}
  formOpen.value = true
}
const onArchiveChange = (id) => {
  const a = VESSEL_ARCHIVES.find((x) => x.id === id)
  if (a) {
    form.value.originNo = a.originNo
    if (!form.value.name) form.value.name = a.name
  } else {
    form.value.originNo = ''
  }
}
const focusField = async (key) => {
  await nextTick()
  const el = document.querySelector('.el-dialog [data-field="' + key + '"]')
  if (el && el.scrollIntoView) el.scrollIntoView({ block: 'center', behavior: 'smooth' })
}

const submitForm = () => {
  const f = form.value
  const err = {}
  if (!f.id) err.id = '设备编号必填'
  else if (!/^DV-[A-Z]{2,4}-\d{2,3}$/.test(f.id)) err.id = '编号格式应为 DV-XXX-00（大写字母与数字）'
  else if (formMode.value === 'create' && rows.value.some((d) => d.id === f.id)) err.id = '设备编号已存在，不能重复建档'
  if (!f.name) err.name = '设备名称必填'
  if (!f.type) err.type = '请选择设备类型'
  if (!f.unitId) err.unitId = '请选择所属单位'
  if (!f.mode) err.mode = '请选择接入方式'
  if (f.sourceId) {
    const dup = rows.value.find((d) => d.id !== f.id && d.sourceId && d.sourceId === f.sourceId)
    if (dup) err.sourceId = '接入标识已被 ' + dup.id + ' 占用，同一标识只能绑定一台设备'
  }
  if (f.archiveId) {
    const a = VESSEL_ARCHIVES.find((x) => x.id === f.archiveId)
    if (a && a.linkedDevice && a.linkedDevice !== f.id) err.archiveId = '该船舶档案已绑定 ' + a.linkedDevice + '，同一档案不可重复接入'
  }
  if (f.type === 'monitor' && !f.monitorItem) err.monitorItem = '监测设备必须填写监测项目'
  formErr.value = err
  if (Object.keys(err).length) {
    const order = ['id', 'name', 'type', 'unitId', 'mode', 'sourceId', 'archiveId', 'monitorItem']
    const first = order.find((k) => err[k]) || Object.keys(err)[0]
    focusField(first)
    ElMessage.warning(err[first])
    return
  }
  const payload = {
    id: f.id, name: f.name, type: f.type, unitId: f.unitId, segId: f.segId, mode: f.mode,
    serial: f.serial || '—', originNo: f.originNo || '', sourceId: f.sourceId || '', archiveId: f.archiveId || '',
    collectTypes: (f.collectTypes || []).slice(), monitorItem: f.monitorItem || '',
    maintainer: f.maintainer || operator.value
  }
  if (formMode.value === 'create') {
    rows.value.unshift({
      ...payload,
      comm: 'never', status: 'inUse', lastCollectAt: null, lastReportAt: null,
      occupyTaskId: '', coords: null, maintainerAt: Date.now()
    })
    page.value = 1
    ElMessage.success('设备已入库，通信状态为「从未接入」，接入后自动转为在线')
  } else {
    patchRow(f.id, { ...payload, maintainerAt: Date.now() })
    ElMessage.success('档案已保存，编号与接入标识的绑定关系同步更新')
  }
  formOpen.value = false
}
</script>
