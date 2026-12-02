<template>
  <div class="sw-page">
    <el-breadcrumb class="sw-crumb" separator="/">
      <el-breadcrumb-item>航道养护尺度动态管理</el-breadcrumb-item>
      <el-breadcrumb-item>航道养护巡查信息管理</el-breadcrumb-item>
      <el-breadcrumb-item>航道巡查成果资料归档台账</el-breadcrumb-item>
    </el-breadcrumb>

    <!-- 标题区：标题 + 业务说明；右侧示例标签 / 岗位切换 / 刷新 / 补充成果 -->
    <div class="sw-head">
      <div>
        <h1>航道巡查成果资料归档台账</h1>
        <p class="sub">
          以巡查任务为归集单元，自动归集航拍影像、现场照片、水深 / 断面 / 水下地形、流速流量与航标状态成果；每条成果成对标注「采集时间 / 平台接收时间」，
          按元数据完整性、质检结论与归档状态推进，归档后才允许被报告与多期对比按版本号引用。
        </p>
      </div>
      <div class="sp">
        <span class="sw-sample">{{ SAMPLE_TAG }}</span>
        <el-select v-model="role" size="small" style="width: 150px">
          <el-option v-for="r in ROLES" :key="r.value" :label="r.label" :value="r.value" />
        </el-select>
        <el-button size="small" @click="reload">刷新</el-button>
        <el-tooltip :disabled="can('archive.upload')" :content="permTip('archive.upload')" placement="top">
          <span><el-button size="small" type="primary" :disabled="!can('archive.upload')" @click="openSup">补充成果</el-button></span>
        </el-tooltip>
      </div>
    </div>

    <!-- KPI：点选过滤；选中态 .sw-kpi.on 在本页 style 定义 -->
    <div class="sw-kpis five">
      <div v-for="k in kpis" :key="k.key" class="sw-kpi" :class="[k.tone, { on: kpiFilter === k.key }]" @click="toggleKpi(k.key)">
        <div class="k">{{ k.label }}</div>
        <div class="v">{{ k.value }}</div>
        <div class="f">{{ k.foot }}</div>
      </div>
    </div>

    <!-- 筛选：采集期起止 / 成果类型 / 质量状态 / 归档状态 -->
    <div class="sw-panel sw-filter">
      <el-date-picker v-model="dateRange" type="daterange" size="small" unlink-panels value-format="x" start-placeholder="采集期起" end-placeholder="采集期止" style="width: 238px" />
      <el-select v-model="fType" size="small" placeholder="成果类型" clearable style="width: 124px">
        <el-option v-for="o in dictOptions('achType')" :key="o.value" :label="o.label" :value="o.value" />
      </el-select>
      <el-select v-model="fQuality" size="small" placeholder="质量状态" clearable style="width: 124px">
        <el-option v-for="o in dictOptions('quality')" :key="o.value" :label="o.label" :value="o.value" />
      </el-select>
      <el-select v-model="fArchive" size="small" placeholder="归档状态" clearable style="width: 132px">
        <el-option v-for="o in dictOptions('archiveStatus')" :key="o.value" :label="o.label" :value="o.value" />
      </el-select>
      <el-input v-model="kw" size="small" placeholder="成果名 / 编号 / 任务号" clearable style="width: 210px" />
      <el-button size="small" @click="resetFilter">重置</el-button>
      <span class="muted" style="margin-left: auto">共 {{ filtered.length }} 条 · 待补元数据 {{ metaCount }} 条 · 已归档 {{ archivedCount }} 条</span>
    </div>

    <!-- 目录树（航段 → 任务 → 类型）+ 成果列表 -->
    <div class="sw-split wide-left">
      <div class="sw-panel ach-tree-panel">
        <div class="sw-panel-head">
          <div class="t">成果目录</div>
          <div class="sp"><span class="muted">航段 / 任务 / 类型</span></div>
          <el-button link type="primary" size="small" @click="clearTree">全部</el-button>
        </div>
        <el-tree ref="treeRef" class="sw-tree" :data="treeData" node-key="id" highlight-current :expand-on-click-node="false" default-expand-all @node-click="onTreeClick">
          <template #default="{ data }">
            <span class="ach-tree-node"><span class="nm">{{ data.label }}</span><span class="ct">{{ data.count }}</span></span>
          </template>
        </el-tree>
        <div v-if="!treeData.length" class="sw-empty">当前没有可归集的成果。</div>
        <div class="sw-note" style="margin-top: 10px">按巡查任务归集，同一任务下按成果类型分层；点击节点筛选右侧列表，数字为该节点成果条数。</div>
      </div>

      <div class="sw-panel">
        <div class="sw-panel-head">
          <div class="t">成果列表</div>
          <div class="sp"><span class="muted">回传时效 = 平台接收时间 − 采集时间（≤10 min 正常 / ≤60 min 延迟 / 超过 60 min 超时补传）</span></div>
        </div>

        <!-- 批量归档与退回：仅对勾选项生效，不合格项跳过并计数 -->
        <div class="sw-actions ach-batch">
          <span class="muted">已选 {{ selected.length }} 条</span>
          <el-tooltip :disabled="can('archive.confirm')" :content="permTip('archive.confirm')" placement="top">
            <span><el-button size="small" type="primary" plain :disabled="!can('archive.confirm') || !selected.length" @click="batchArchive">批量归档</el-button></span>
          </el-tooltip>
          <el-tooltip :disabled="can('archive.meta')" :content="permTip('archive.meta')" placement="top">
            <span><el-button size="small" type="warning" plain :disabled="!can('archive.meta') || !selected.length" @click="batchReject">批量退回</el-button></span>
          </el-tooltip>
          <span class="muted">仅「元数据齐全 + 质检合格」的成果可归档，其余跳过并计数</span>
        </div>

        <el-table ref="tableRef" :data="filtered" height="600" size="small" stripe :row-class-name="rowClass" @selection-change="onSelect">
          <el-table-column type="selection" width="42" />
          <el-table-column label="成果 / 类型" min-width="252">
            <template #default="{ row }">
              <div class="ach-name">
                <span class="ach-thumb" :class="row.type">{{ typeInfo(row.type).icon }}</span>
                <div>
                  <div><span class="sw-link" @click="openPreview(row)">{{ row.name }}</span></div>
                  <div class="sw-tag-row">
                    <span class="sw-mono">{{ row.id }}</span>
                    <el-tag size="small" :type="dictTone('achType', row.type)" effect="light">{{ dictLabel('achType', row.type) }}</el-tag>
                  </div>
                </div>
              </div>
            </template>
          </el-table-column>
          <el-table-column label="采集 / 平台接收时间" width="196">
            <template #default="{ row }">
              <div>采集 {{ fmtDateTime(row.collectAt) }}</div>
              <div>接收 {{ fmtDateTime(row.receiveAt) }}</div>
              <span class="pi-chip" :class="lagTone(row)">{{ lagText(row) }}</span>
            </template>
          </el-table-column>
          <el-table-column label="归属任务 / 航段" min-width="170">
            <template #default="{ row }">
              <span class="sw-mono">{{ row.taskId }}</span>
              <div class="muted">{{ segShort(row.segId) }} · {{ objectText(row) }}</div>
            </template>
          </el-table-column>
          <el-table-column label="版本" width="62"><template #default="{ row }"><span class="sw-mono">{{ row.version }}</span></template></el-table-column>
          <el-table-column label="元数据完整性" width="130">
            <template #default="{ row }">
              <span class="pi-chip" :class="row.metaMissing.length ? 'warn' : 'ok'">{{ row.metaMissing.length ? '缺 ' + row.metaMissing.length + ' 项' : '齐全' }}</span>
              <div class="muted">{{ row.metaMissing.length ? row.metaMissing.join('、') : '可进入质检' }}</div>
            </template>
          </el-table-column>
          <el-table-column label="质量" width="104">
            <template #default="{ row }">
              <el-tag size="small" :type="dictTone('quality', row.quality)" effect="light">{{ dictLabel('quality', row.quality) }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="归档状态 / 归档人" width="136">
            <template #default="{ row }">
              <el-tag size="small" :type="dictTone('archiveStatus', row.archive)" effect="plain">{{ dictLabel('archiveStatus', row.archive) }}</el-tag>
              <div class="muted">{{ row.archive === 'archived' ? (row.archivist || '—') + (row.archivedAt ? ' · ' + fmtDateTime(row.archivedAt) : '') : '未归档' }}</div>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="112" fixed="right">
            <template #default="{ row }">
              <el-button link type="primary" size="small" @click.stop="openPreview(row)">预览</el-button>
              <el-tooltip :disabled="can('archive.confirm')" :content="permTip('archive.confirm')" placement="top">
                <span>
                  <el-button link type="warning" size="small" :disabled="!can('archive.confirm') || row.archive === 'archived'" @click.stop="openOp('archive', row)">归档</el-button>
                </span>
              </el-tooltip>
            </template>
          </el-table-column>
          <template #empty>
            <div class="sw-empty">当前筛选条件下没有成果；请调整采集期 / 类型 / 归档状态，或从左树切换任务。</div>
          </template>
        </el-table>

        <div class="sw-note" style="margin-top: 8px">
          无「成果管理员」岗位权限时，补充、补录、归档与退回按钮置灰并提示所需岗位；成果条目、采集与接收时间、元数据仍完整可见。质检不通过或待补元数据的成果以浅红行底色标识。
        </div>
      </div>
    </div>

    <!-- 成果预览抽屉：预览属性 / 元数据完整性 / 归档流转 / 引用情况 -->
    <el-drawer v-model="drawerOpen" :size="'960px'" :title="current ? current.name + ' · 成果预览' : '成果预览'">
      <template v-if="current">
        <div class="pi-hero sw-panel">
          <div class="pi-hero-cell"><div class="k">成果编号</div><div class="v sw-mono">{{ current.id }}</div></div>
          <div class="pi-hero-cell"><div class="k">成果类型</div><div class="v">{{ dictLabel('achType', current.type) }}</div></div>
          <div class="pi-hero-cell"><div class="k">版本</div><div class="v">{{ current.version }}</div></div>
          <div class="pi-hero-cell"><div class="k">采集时间</div><div class="v">{{ fmtDateTime(current.collectAt) }}</div></div>
          <div class="pi-hero-cell"><div class="k">平台接收时间</div><div class="v">{{ fmtDateTime(current.receiveAt) }}</div></div>
          <div class="pi-hero-cell"><div class="k">归档状态</div><div class="v">{{ dictLabel('archiveStatus', current.archive) }}</div></div>
        </div>
        <div class="pi-hero-note">
          采集时间与平台接收时间成对展示，缺任一项即判为元数据缺项；回传时效判定依据为两时间差（≤10 min 正常 / ≤60 min 延迟 / 更长为超时补传），不以文件到达时间单列。
        </div>
        <div v-if="archiveResult" class="sw-banner ok">
          <span class="ico">✓</span>
          <span>归档成功 · 版本 {{ archiveResult.version }} · 归档时间 {{ fmtDateTime(archiveResult.at) }} · 归档人 {{ archiveResult.by }}；本条已转只读，报告与多期对比按该版本号引用。</span>
        </div>

        <el-tabs v-model="tab" class="sw-detail-tabs">
          <el-tab-pane label="预览与属性" name="preview">
            <div class="ach-preview-grid">
              <div>
                <!-- 影像：缩略图 + 拍摄点；断面：可解析时给曲线；水深：采样表；其余：文件属性 + 授权下载 -->
                <div v-if="isImageType(current.type)" class="ach-media">
                  <div class="ach-thumb-big" :class="current.type">
                    <span class="ic">{{ typeInfo(current.type).icon }}</span>
                    <span class="fmt">{{ typeInfo(current.type).format }}</span>
                    <span class="shot">拍摄点 {{ shotText(current) }}</span>
                  </div>
                  <div class="sw-sub" style="margin-top: 6px">缩略图为占位预览（演示环境不加载原始影像，避免以空图冒充成果）；拍摄点与覆盖范围取自成果属性。</div>
                </div>
                <div v-else-if="curveOf(current)" class="ach-media">
                  <svg class="ach-curve" viewBox="0 0 320 120" preserveAspectRatio="none">
                    <line x1="0" y1="118" x2="320" y2="118" stroke="#dbe3ec" stroke-width="1" />
                    <polyline :points="curveOf(current)" fill="none" stroke="#006fff" stroke-width="2" />
                  </svg>
                  <div class="sw-sub">断面曲线：按 {{ current.detail.measure ? current.detail.measure.sectionId : '断面' }} 测点抽稀渲染（演示示意，非原文件）。</div>
                </div>
                <div v-else-if="sampleRows(current).length" class="ach-media">
                  <table class="ach-sample">
                    <thead><tr><th>点号</th><th>里程</th><th>水深 (m)</th></tr></thead>
                    <tbody><tr v-for="(p, i) in sampleRows(current)" :key="i"><td>{{ p.no }}</td><td>{{ p.mile }}</td><td>{{ p.depth }}</td></tr></tbody>
                  </table>
                  <div class="sw-sub">采样表为抽稀示意数据，原始 XYZ / CSV 需授权下载。</div>
                </div>
                <div v-else class="ach-media">
                  <div class="ach-fallback">
                    <div class="sw-strong">{{ typeInfo(current.type).format }}</div>
                    <div style="margin-top: 6px">{{ typeInfo(current.type).preview }}</div>
                    <div class="sw-sub" style="margin-top: 6px">格式未支持在线解析，仅展示文件属性；原始文件按授权下载。</div>
                    <div class="sw-tag-row" style="margin-top: 8px">
                      <span class="pi-chip">文件 {{ detail.file.name }}</span>
                      <span class="pi-chip">{{ detail.file.size }}</span>
                      <span class="pi-chip">{{ channelLabel(current) }}</span>
                    </div>
                    <el-button size="small" style="margin-top: 8px" @click="downloadFile(current)">授权下载</el-button>
                  </div>
                </div>
                <div class="sw-tag-row">
                  <span class="pi-chip">{{ channelLabel(current) }}</span>
                  <span class="pi-chip">文件 {{ detail.file.name }} · {{ detail.file.size }}</span>
                  <span class="pi-chip" :class="lagTone(current)">{{ lagText(current) }}</span>
                </div>
              </div>
              <div>
                <div class="sw-detail-kv">
                  <div><div class="k">航道段</div><div class="v">{{ segName(current.segId) }}</div></div>
                  <div><div class="k">归属任务</div><div class="v">{{ current.taskId }} · {{ planName(planOf(current.taskId)) }}</div></div>
                  <div><div class="k">对象 / 里程</div><div class="v">{{ objectText(current) }}</div></div>
                  <div><div class="k">采集设备</div><div class="v">{{ current.detail.deviceId ? deviceName(current.detail.deviceId) : (current.detail.deviceLabel || '—') }}</div></div>
                  <div><div class="k">空间位置</div><div class="v">{{ current.detail.spatial }}</div></div>
                  <div><div class="k">覆盖范围</div><div class="v">{{ current.detail.coverage }}</div></div>
                  <div><div class="k">质量说明</div><div class="v">{{ current.detail.qualityNote || '—' }}</div></div>
                  <div><div class="k">现场记录</div><div class="v"><span class="sw-link" @click="traceRecord(current.taskId)">{{ recordNo(current.taskId) }}</span></div></div>
                  <div><div class="k">关联事件</div><div class="v">
                    <template v-if="eventRefs(current).length"><span v-for="r in eventRefs(current)" :key="r.id" class="sw-link" style="margin-right: 10px" @click="traceRef(r)">{{ r.id }}</span></template>
                    <span v-else class="muted">无关联事件</span>
                  </div></div>
                  <div><div class="k">归档</div><div class="v">{{ current.archive === 'archived' ? (current.archivist || '—') + (current.archivedAt ? ' · ' + fmtDateTime(current.archivedAt) : '') : '未归档' }}</div></div>
                </div>
                <div v-if="current.detail.measure" class="sw-field-grid three" style="margin-top: 10px">
                  <div v-for="mf in MEASURE_FIELDS" :key="mf.key" class="sw-field">
                    <div class="label">{{ mf.label }}</div><div class="val">{{ current.detail.measure[mf.key] || '—' }}</div>
                  </div>
                </div>
                <div class="sw-note" style="margin-top: 8px">断面 / 水深 / 地形 / 流速类成果必须带测次、断面标识、测值单位与基准；缺任一项进入待补元数据，不允许归档。</div>
              </div>
            </div>
          </el-tab-pane>

          <el-tab-pane :label="'元数据完整性(' + current.metaMissing.length + ')'" name="meta">
            <div class="sw-banner" :class="current.metaMissing.length ? 'warn' : 'ok'">
              <span class="ico">!</span>
              <span v-if="current.metaMissing.length">缺 {{ current.metaMissing.length }} 项：{{ current.metaMissing.join('、') }}。按规则缺项成果不允许直接归档，补齐后回到待质检。</span>
              <span v-else>元数据齐全，可登记质检；质检合格后进入已质检，再确认归档。</span>
            </div>
            <div v-for="f in metaChecks" :key="f.label" class="sw-check">
              <span class="nm">{{ f.label }}</span>
              <span class="std">{{ f.value }}</span>
              <span class="st"><span class="pi-chip" :class="f.ok ? 'ok' : 'warn'">{{ f.ok ? '已填' : '缺项' }}</span></span>
            </div>
            <div class="sw-note" style="margin-top: 8px">
              完整性按 {{ META_FIELDS.length }} 项基础元数据{{ current.detail.measure ? ' + ' + MEASURE_FIELDS.length + ' 项测量元数据' : '' }}逐项校验，缺项名称与主档 metaMissing 一一对应。
            </div>
          </el-tab-pane>

          <el-tab-pane label="归档流转" name="flow">
            <div class="pi-steps">
              <template v-for="(s, i) in ARCHIVE_STEPS" :key="s.key">
                <div class="pi-step" :class="{ on: stepIndex === i, done: stepIndex > i }"><span class="no">{{ i + 1 }}</span><span>{{ s.label }}</span></div>
                <span v-if="i < ARCHIVE_STEPS.length - 1" class="pi-step-line"></span>
              </template>
            </div>
            <div class="sw-split two">
              <div class="sw-drawer-sec">
                <div class="st">流转留痕</div>
                <div v-if="!logs.length" class="sw-empty">该成果暂无流转记录。</div>
                <div v-else class="sw-timeline">
                  <div v-for="(l, i) in logs" :key="i" class="sw-tl-item" :class="{ done: l.action.indexOf('归档') >= 0 || l.action.indexOf('质检通过') >= 0 }">
                    <div class="h"><b>{{ l.action }}</b> · {{ fmtDateTime(l.at) }} <span class="muted">{{ l.by }}</span></div>
                    <div class="n">{{ l.note }}</div>
                  </div>
                </div>
              </div>
              <div class="sw-drawer-sec">
                <div class="st">版本记录</div>
                <div v-if="!current.detail.versions.length" class="sw-empty">仅 V1，无替换记录。</div>
                <div v-for="(v, i) in current.detail.versions" :key="i" class="sw-ref-line">
                  <span class="sw-strong">{{ v.version }}</span><span class="sw-sub">{{ fmtDateTime(v.at) }}</span><span class="sw-sub">{{ v.note }}</span>
                </div>
                <div class="sw-note warn" style="margin-top: 6px">替换生成新版本，旧版本与来源文件保留；已归档成果被引用时，引用按版本号锁定，换版需重新确认引用。</div>
              </div>
            </div>
          </el-tab-pane>

          <el-tab-pane :label="'引用情况(' + current.refs.length + ')'" name="refs">
            <div v-if="!current.refs.length" class="sw-empty">该成果尚未被报告或多期对比引用，也未作为事件证据挂接。</div>
            <div v-else>
              <div v-if="affectedRefs.length" class="sw-banner warn" style="margin-bottom: 8px">
                <span class="ico">!</span>
                <span>{{ affectedRefs.length }} 处引用仍锁定旧版本（当前成果 {{ current.version }}）：{{ affectedRefs.map((r) => r.id).join('、') }}；需在报告 / 对比中重新确认引用后才能引用新版本。</span>
              </div>
              <div v-for="(r, i) in current.refs" :key="i" class="sw-ref-line" :class="{ 'ach-ref-warn': refAffected(r) }">
                <span class="sw-link" @click="traceRef(r)">{{ r.id }}</span><span>{{ refKindText(r) }}</span><span class="sw-sub">{{ refMeta(r) }}</span>
                <span v-if="refAffected(r)" class="sw-err-text">引用锁定 {{ r.version }}，当前成果 {{ current.version }}，需重新确认引用</span>
              </div>
              <div class="sw-note" style="margin-top: 8px">报告与多期对比必须引用具体成果版本号；替换版本后需重新确认引用，旧版本继续可追溯。</div>
            </div>
          </el-tab-pane>
        </el-tabs>

        <div class="sw-actions">
          <el-tooltip :disabled="can('archive.meta')" :content="permTip('archive.meta')" placement="top">
            <span><el-button size="small" :disabled="!can('archive.meta') || !current.metaMissing.length" @click="openMeta(current)">补录元数据</el-button></span>
          </el-tooltip>
          <el-tooltip :disabled="can('archive.confirm')" :content="permTip('archive.confirm')" placement="top">
            <span><el-button size="small" :disabled="!can('archive.confirm') || !!current.metaMissing.length" @click="openQC(current)">登记质检</el-button></span>
          </el-tooltip>
          <el-tooltip :disabled="can('archive.confirm')" :content="permTip('archive.confirm')" placement="top">
            <span><el-button size="small" type="primary" :disabled="!can('archive.confirm') || !canArchive(current)" @click="openOp('archive', current)">确认归档</el-button></span>
          </el-tooltip>
          <el-tooltip :disabled="can('archive.meta')" :content="permTip('archive.meta')" placement="top">
            <span><el-button size="small" type="warning" plain :disabled="!can('archive.meta') || current.archive === 'archived'" @click="openOp('reject', current)">退回</el-button></span>
          </el-tooltip>
          <span class="muted">归档后本条只读；修改需生成新版本并保留旧版本与来源文件。</span>
        </div>
      </template>
    </el-drawer>

    <!-- 补录元数据 -->
    <el-dialog v-model="metaOpen" title="补录元数据" width="560px">
      <div v-if="metaRow" class="sw-banner warn">
        <span class="ico">!</span>
        <span>缺项：{{ metaRow.metaMissing.join('、') }}。补录后回到「已接收 / 待质检」，不影响已采集与接收时间。</span>
      </div>
      <el-form label-width="120px" size="small">
        <el-form-item v-for="k in metaKeys" :key="k" :label="k" required>
          <el-input v-model="metaForm[k]" :placeholder="'补充' + k" />
        </el-form-item>
      </el-form>
      <div class="sw-note">采集时间与平台接收时间成对保留，补录只追加属性字段，不改写原始时间戳。</div>
      <template #footer>
        <el-button size="small" @click="metaOpen = false">取消</el-button>
        <el-button size="small" type="primary" @click="submitMeta">保存补录</el-button>
      </template>
    </el-dialog>

    <!-- 登记质检结论 -->
    <el-dialog v-model="qcOpen" title="登记质检结论" width="520px">
      <el-form label-width="96px" size="small">
        <el-form-item label="成果">
          <span class="sw-strong">{{ qcRow ? qcRow.name : '' }}</span>
          <span class="muted" style="margin-left: 8px">{{ qcRow ? qcRow.id + ' · ' + qcRow.version : '' }}</span>
        </el-form-item>
        <el-form-item label="质检结论" required>
          <el-button-group>
            <el-button size="small" :type="qcForm.result === 'pass' ? 'primary' : ''" @click="qcForm.result = 'pass'">质检合格</el-button>
            <el-button size="small" :type="qcForm.result === 'fail' ? 'danger' : ''" @click="qcForm.result = 'fail'">质检不通过</el-button>
          </el-button-group>
        </el-form-item>
        <el-form-item label="结论说明" :required="qcForm.result === 'fail'">
          <el-input v-model="qcForm.note" type="textarea" :rows="3" placeholder="如：抽查测线偏差 0.03 m，满足 0.05 m 要求" />
        </el-form-item>
        <el-form-item label="缺项检查">
          <span v-if="qcRow && qcRow.metaMissing.length" class="sw-note warn">仍缺 {{ qcRow.metaMissing.join('、') }}，不能登记质检。</span>
          <span v-else class="muted">元数据齐全，可登记质检。</span>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button size="small" @click="qcOpen = false">取消</el-button>
        <el-button size="small" type="primary" @click="submitQC">保存结论</el-button>
      </template>
    </el-dialog>

    <!-- 归档 / 退回共用弹窗 -->
    <el-dialog v-model="opOpen" :title="opTitle" width="600px">
      <template v-if="opRows.length">
        <div class="sw-field-grid two">
          <div class="sw-field"><div class="label">成果</div><div class="val">{{ opRows[0].name }}<span v-if="opRows.length > 1" class="muted"> 等 {{ opRows.length }} 条</span></div></div>
          <div class="sw-field"><div class="label">当前版本 / 状态</div><div class="val">{{ opRows[0].version }} · {{ dictLabel('archiveStatus', opRows[0].archive) }}</div></div>
          <div class="sw-field"><div class="label">采集时间</div><div class="val">{{ fmtDateTime(opRows[0].collectAt) }}</div></div>
          <div class="sw-field"><div class="label">平台接收时间</div><div class="val">{{ fmtDateTime(opRows[0].receiveAt) }}</div></div>
        </div>
        <el-form label-width="92px" size="small">
          <el-form-item v-if="opMode === 'reject'" label="退回原因" required>
            <el-select v-model="opForm.reason" style="width: 100%">
              <el-option v-for="r in REJECT_REASONS" :key="r" :label="r" :value="r" />
            </el-select>
          </el-form-item>
          <el-form-item label="备注">
            <el-input v-model="opForm.remark" type="textarea" :rows="2" placeholder="补充说明（选填）" />
          </el-form-item>
          <el-form-item v-if="opMode === 'archive'" label="归档版本">
            <span>{{ opRows[0].version }}（归档后只读，修改需替换版本）</span>
          </el-form-item>
        </el-form>
        <div v-if="opMode === 'archive' && opRows[0].refs.length" class="sw-note warn">
          该成果已被 {{ opRows[0].refs.length }} 处引用，归档后引用关系按版本号锁定。
        </div>
        <div v-if="opMode === 'reject'" class="sw-note warn">
          退回后成果回到「待补元数据」，需补录或重测后重新质检；采集与接收时间、原始文件不删除。
        </div>
      </template>
      <template #footer>
        <el-button size="small" @click="opOpen = false">取消</el-button>
        <el-button size="small" type="primary" @click="submitOp">{{ opMode === 'archive' ? '确认归档' : '确认退回' }}</el-button>
      </template>
    </el-dialog>

    <!-- 补充成果：逐文件填写元数据，失败项可仅重试 -->
    <el-dialog v-model="supOpen" title="补充成果" width="880px" class="ach-sup-dialog">
      <el-form label-width="86px" size="small">
        <div class="sw-field-grid two">
          <el-form-item label="归属任务" required>
            <el-select v-model="supForm.taskId" style="width: 100%">
              <el-option v-for="t in TASK_ROWS" :key="t.id" :label="t.id + ' · ' + planName(t.planId)" :value="t.id" />
            </el-select>
          </el-form-item>
          <el-form-item label="补充说明"><el-input v-model="supForm.note" placeholder="如：无人机自动归集缺失的断面补测成果" /></el-form-item>
        </div>
      </el-form>
      <div class="pi-upload" @dragover.prevent @drop.prevent="onDrop">
        拖入文件到此区域，或 <el-button link type="primary" @click="addSupFile">模拟选择文件</el-button>
        <span class="muted" style="margin-left: 8px">当前 {{ supFiles.length }} 项 · 已上传 {{ supDoneCount }} 项</span>
        <div class="sw-sub">演示环境不实际上传；文件大小、进度与失败原因按示例给出，失败项可单独重试。</div>
      </div>
      <div v-for="(f, i) in supFiles" :key="i" class="ach-file-card" :class="{ fail: f.status === 'fail' }">
        <div class="pi-file-row">
          <span class="nm">{{ f.name }} · {{ f.size }}</span>
          <el-tag size="small" :type="f.status === 'done' ? 'success' : f.status === 'fail' ? 'danger' : 'info'" effect="light">{{ f.status === 'done' ? '已上传' : f.status === 'fail' ? '失败' : '待上传' }}</el-tag>
          <el-button v-if="f.status === 'fail'" link type="warning" size="small" @click="retrySup(i)">重试</el-button>
          <el-button link type="danger" size="small" @click="removeSup(i)">移除</el-button>
        </div>
        <div v-if="f.status === 'fail'" class="sw-err-text">{{ f.reason }}</div>
        <el-progress :percentage="f.progress || 0" :status="f.status === 'fail' ? 'exception' : f.status === 'done' ? 'success' : ''" :stroke-width="4" :show-text="false" style="margin-top: 6px" />
        <div v-if="dupOf(f)" class="sw-note warn" style="margin: 4px 0 0">已存在成果 {{ dupOf(f).id }}（{{ dupOf(f).version }}）来源相同：提交时会提示替换生成新版本，不直接覆盖。</div>
        <div class="sw-field-grid three" style="margin-top: 8px">
          <div class="sw-field">
            <div class="label">成果类型<span class="req">*</span></div>
            <el-select v-model="f.type" size="small" style="width: 100%">
              <el-option v-for="o in dictOptions('achType')" :key="o.value" :label="o.label" :value="o.value" />
            </el-select>
          </div>
          <div class="sw-field">
            <div class="label">对象 / 里程</div>
            <el-select v-model="f.objectId" size="small" clearable style="width: 100%">
              <el-option v-for="o in supObjects" :key="o.id" :label="o.name + ' ' + o.mile" :value="o.id" />
            </el-select>
          </div>
          <div class="sw-field">
            <div class="label">采集时间<span class="req">*</span></div>
            <el-date-picker v-model="f.collectAt" type="datetime" value-format="x" size="small" style="width: 100%" />
          </div>
          <div class="sw-field">
            <div class="label">来源</div>
            <el-select v-model="f.channel" size="small" style="width: 100%">
              <el-option v-for="(label, key) in CHANNEL_LABEL" :key="key" :label="label" :value="key" />
            </el-select>
          </div>
        </div>
        <div v-if="isMeasure(f.type)" class="sw-field-grid three">
          <div v-for="mf in MEASURE_FIELDS" :key="mf.key" class="sw-field">
            <div class="label">{{ mf.label }}</div><el-input v-model="f.measure[mf.key]" size="small" :placeholder="mf.label" />
          </div>
        </div>
      </div>
      <div class="sw-note warn">成果以巡查任务为归集单元自动归集；同一来源再次传输会提示已有成果，不直接覆盖，本次演示按新成果登记。</div>
      <template #footer>
        <el-button size="small" @click="supOpen = false">取消</el-button>
        <span class="muted" style="margin: 0 8px">已上传 {{ supDoneCount }} / {{ supFiles.length }}<template v-if="supDupCount"> · 重复来源 {{ supDupCount }} 项</template></span>
        <el-button size="small" @click="retryAllFail">仅重试失败项</el-button>
        <el-button size="small" type="primary" @click="submitSup">提交</el-button>
      </template>
    </el-dialog>

    <!-- 同一来源重复传输：逐项选择替换生成新版本或跳过 -->
    <el-dialog v-model="dupOpen" title="已有成果 · 选择处理方式" width="720px">
      <div class="sw-banner warn">
        <span class="ico">!</span>
        <span>检测到 {{ dupRows.length }} 个文件与已归集成果来源相同：直接登记会重复，需逐项选择跳过或人工替换生成新版本（旧版本与来源文件保留）。</span>
      </div>
      <div v-for="(d, i) in dupRows" :key="i" class="ach-file-card">
        <div class="pi-file-row">
          <span class="nm">{{ d.file.name }} · {{ d.file.size }}</span>
          <span class="muted">已有 {{ d.target.id }} {{ d.target.version }} · {{ d.target.archive === 'archived' ? '已归档' : '未归档' }}</span>
        </div>
        <div class="sw-sub" style="margin-top: 4px">已有成果名称：{{ d.target.name }} · 采集 {{ fmtDateTime(d.target.collectAt) }}</div>
        <div style="margin-top: 6px">
          <el-button size="small" :type="d.mode === 'replace' ? 'primary' : ''" @click="d.mode = 'replace'">替换并生成新版本</el-button>
          <el-button size="small" :type="d.mode === 'skip' ? 'primary' : ''" @click="d.mode = 'skip'">跳过，保留原成果</el-button>
        </div>
      </div>
      <div class="sw-note">替换后版本号递增、质检状态回到待质检，已引用该成果的报告 / 对比会提示锁定旧版本需重新确认。</div>
      <template #footer>
        <el-button size="small" @click="dupOpen = false">取消</el-button>
        <el-button size="small" type="primary" @click="applyDup">按选择处理</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
// 5.2.1.8.5 航道巡查成果资料归档台账
// 骨架沿用 PatrolDeviceView.vue：面包屑三段 → 标题与岗位切换 → 五格 KPI（可点选过滤）→ 筛选面板
// → 左目录树 + 右成果台账 → 成果预览抽屉（预览属性 / 元数据完整性 / 归档流转 / 引用情况）。
// 本页核心规则：采集时间与平台接收时间必须成对出现；缺元数据不得归档；报告与对比按成果版本号引用。
import { computed, ref } from 'vue'
import { ElMessage } from 'element-plus'
import {
  SAMPLE_TAG, ROLES, hasPerm, permTip, DAY, TODAY, dayOffset,
  fmtDate, fmtDateTime, dictOptions, dictLabel, dictTone,
  SEGMENTS, segName, segShort, OBJECTS, objectById, deviceName, planName, taskById,
  ACHIEVEMENT_ROWS, REPORT_ROWS, eventById
} from '../mock/patrol-common.js'
import {
  CHANNEL_LABEL, ACH_TYPE_INFO, ACH_DETAILS, DEFAULT_ACH_DETAIL,
  META_FIELDS, MEASURE_FIELDS, ARCHIVE_STEPS, REJECT_REASONS, SHOT_POINTS, PREVIEW_SERIES
} from '../mock/patrol-archive.js'

/* ------------------------------------------------------------------ 基础状态 */
const role = ref('archiveAdmin')
const can = (perm) => hasPerm(role.value, perm)
// 演示环境固定由成果管理岗操作，留痕中的操作人与岗位下拉解耦
const OPERATOR = '李粤'

const typeInfo = (type) => ACH_TYPE_INFO[type] || { icon: '件', format: '文件', preview: '未知类型，按文件属性展示。' }
const isMeasure = (type) => ['section', 'depth', 'terrain', 'flow'].indexOf(type) >= 0
const channelLabel = (row) => CHANNEL_LABEL[(row.detail || DEFAULT_ACH_DETAIL).channel] || '—'
const objectText = (row) => {
  const o = objectById(row.objectId)
  return o ? o.name + ' ' + o.mile : '未挂接对象'
}
const planOf = (taskId) => (taskById(taskId) || {}).planId || ''
const recordNo = (taskId) => {
  const t = taskById(taskId)
  return t && t.sourceCollectNo ? t.sourceCollectNo : '—'
}

// 回传时效：平台接收时间 − 采集时间（分钟），阈值与判定说明同时出现在列表表头与抽屉摘要
const lagMin = (row) => (row.collectAt && row.receiveAt ? Math.round((row.receiveAt - row.collectAt) / 60000) : null)
const lagTone = (row) => {
  const m = lagMin(row)
  if (m === null) return 'info'
  if (m < 0) return 'bad'
  return m <= 10 ? 'ok' : m <= 60 ? 'warn' : 'bad'
}
const lagText = (row) => {
  const m = lagMin(row)
  if (m === null) return '待接收'
  if (m < 0) return '时间异常 · 接收早于采集'
  return m + ' min · ' + (m <= 10 ? '正常回传' : m <= 60 ? '回传延迟' : '超时补传')
}

/* ------------------------------------------------------------------ 台账数据 */
const cloneDetail = (row) => {
  const src = ACH_DETAILS[row.id] || DEFAULT_ACH_DETAIL
  return {
    ...src,
    file: { ...src.file },
    measure: src.measure ? { ...src.measure } : null,
    log: (src.log || []).map((l) => ({ ...l })),
    versions: (src.versions || []).map((v) => ({ ...v }))
  }
}
// 主档缺项成果若仍停在「已接收」，按规格 5.3-1 自动归入「待补元数据」，避免出现可归档的缺项条目
const buildRows = () => ACHIEVEMENT_ROWS.map((a) => {
  const detail = cloneDetail(a)
  const metaMissing = [...a.metaMissing]
  // 缺项条目不允许停留在「已接收」；质检不通过且元数据齐全的回到「已接收」，整改后重新质检
  let archive = a.archive
  if (metaMissing.length && archive === 'received') archive = 'toMeta'
  if (a.quality === 'fail' && !metaMissing.length) archive = 'received'
  return { ...a, metaMissing, refs: a.refs.map((r) => ({ ...r })), detail, archive, archivedAt: detail.archivedAt || null }
})

const rows = ref(buildRows())
const selected = ref([])
const treeRef = ref(null)
const tableRef = ref(null)

/* ------------------------------------------------------------------ 筛选与 KPI */
const kpiFilter = ref('')
const dateRange = ref(null)
const fType = ref('')
const fQuality = ref('')
const fArchive = ref('')
const kw = ref('')
const sel = ref(null)

const matches = (row) => {
  if (sel.value) {
    if (sel.value.segId && row.segId !== sel.value.segId) return false
    if (sel.value.taskId && row.taskId !== sel.value.taskId) return false
    if (sel.value.type && row.type !== sel.value.type) return false
  }
  if (fType.value && row.type !== fType.value) return false
  if (fQuality.value && row.quality !== fQuality.value) return false
  if (fArchive.value && row.archive !== fArchive.value) return false
  if (dateRange.value && dateRange.value.length === 2) {
    const start = Number(dateRange.value[0])
    const end = Number(dateRange.value[1])
    if (!row.collectAt || row.collectAt < start || row.collectAt > end + DAY - 1) return false
  }
  if (kw.value) {
    const key = kw.value.trim().toLowerCase()
    const text = (row.id + ' ' + row.name + ' ' + row.taskId + ' ' + (row.objectId || '') + ' ' + (row.archivist || '')).toLowerCase()
    if (text.indexOf(key) < 0) return false
  }
  if (kpiFilter.value === 'toMeta' && row.archive !== 'toMeta') return false
  if (kpiFilter.value === 'pending' && row.quality !== 'pending') return false
  if (kpiFilter.value === 'archived' && row.archive !== 'archived') return false
  if (kpiFilter.value === 'fail' && row.quality !== 'fail') return false
  return true
}

const filtered = computed(() => rows.value.filter(matches))
const metaCount = computed(() => rows.value.filter((r) => r.archive === 'toMeta').length)
const archivedCount = computed(() => rows.value.filter((r) => r.archive === 'archived').length)

const kpis = computed(() => {
  const all = rows.value
  const segs = SEGMENTS.filter((s) => all.some((r) => r.segId === s.id)).length
  const types = new Set(all.map((r) => r.type)).size
  const missing = all.reduce((sum, r) => sum + r.metaMissing.length, 0)
  return [
    { key: '', label: '成果总数', value: all.length, foot: '覆盖 ' + segs + ' 个航段 · ' + types + ' 类成果', tone: 'info' },
    { key: 'toMeta', label: '待补元数据', value: metaCount.value, foot: '缺项合计 ' + missing + ' 项，补齐前不可归档', tone: 'warn' },
    { key: 'pending', label: '待质检', value: all.filter((r) => r.quality === 'pending').length, foot: '质检通过才进入已质检', tone: 'warn' },
    { key: 'archived', label: '已归档', value: archivedCount.value, foot: '按版本留存，可被报告 / 对比引用', tone: 'ok' },
    { key: 'fail', label: '质检不通过', value: all.filter((r) => r.quality === 'fail').length, foot: '需重测或补证后重新提交', tone: 'bad' }
  ]
})

const toggleKpi = (key) => {
  kpiFilter.value = kpiFilter.value === key ? '' : key
}
const resetFilter = () => {
  dateRange.value = null
  fType.value = ''
  fQuality.value = ''
  fArchive.value = ''
  kw.value = ''
  kpiFilter.value = ''
  sel.value = null
  treeRef.value?.setCurrentKey(null)
}
const onSelect = (list) => {
  selected.value = list
}
// 质检不通过 / 待补元数据的行以浅红底色标识（sw-row-bad 在通用样式里已定义）
const rowClass = ({ row }) => (row.quality === 'fail' || row.archive === 'toMeta' ? 'sw-row-bad' : '')

/* ------------------------------------------------------------------ 目录树：航段 → 任务 → 类型 */
const treeData = computed(() => {
  const out = []
  SEGMENTS.forEach((seg) => {
    const segRows = rows.value.filter((r) => r.segId === seg.id)
    if (!segRows.length) return
    const tasks = []
    const taskMap = {}
    segRows.forEach((r) => {
      if (!r.taskId) return
      if (!taskMap[r.taskId]) {
        taskMap[r.taskId] = { id: 'task|' + r.taskId, label: r.taskId, segId: seg.id, taskId: r.taskId, count: 0, children: [] }
        tasks.push(taskMap[r.taskId])
      }
      const taskNode = taskMap[r.taskId]
      taskNode.count += 1
      let typeNode = taskNode.children.find((c) => c.type === r.type)
      if (!typeNode) {
        typeNode = { id: 'type|' + r.taskId + '|' + r.type, label: dictLabel('achType', r.type), segId: seg.id, taskId: r.taskId, type: r.type, count: 0 }
        taskNode.children.push(typeNode)
      }
      typeNode.count += 1
    })
    out.push({ id: 'seg|' + seg.id, label: seg.name, segId: seg.id, count: segRows.length, children: tasks })
  })
  return out
})
const onTreeClick = (data) => {
  sel.value = data
}
const clearTree = () => {
  sel.value = null
  treeRef.value?.setCurrentKey(null)
}

const reload = () => {
  rows.value = buildRows()
  selected.value = []
  sel.value = null
  drawerOpen.value = false
  tableRef.value?.clearSelection()
  treeRef.value?.setCurrentKey(null)
  ElMessage.success('成果台账已刷新（示例数据）')
}

/* ------------------------------------------------------------------ 预览抽屉 */
const drawerOpen = ref(false)
const current = ref(null)
const tab = ref('preview')
const detail = computed(() => (current.value ? current.value.detail : DEFAULT_ACH_DETAIL))
const logs = computed(() => (current.value ? [...current.value.detail.log].reverse() : []))
const stepIndex = computed(() => {
  if (!current.value) return 0
  const i = ARCHIVE_STEPS.findIndex((s) => s.key === current.value.archive)
  return i < 0 ? 0 : i
})
const openPreview = (row) => {
  current.value = row
  tab.value = 'preview'
  archiveResult.value = null
  drawerOpen.value = true
}

// 元数据逐项校验：值取自主档与页内明细，缺项名称与 metaMissing 保持一致
const metaValue = (field) => {
  const row = current.value
  if (!row) return '—'
  const d = row.detail
  const measure = d.measure || {}
  switch (field.key) {
    case 'id': return row.id
    case 'taskId': return row.taskId
    case 'type': return dictLabel('achType', row.type)
    case 'collectAt': return fmtDateTime(row.collectAt)
    case 'deviceId': return d.deviceId ? deviceName(d.deviceId) : (d.deviceLabel || '—')
    case 'spatial': return d.spatial || '—'
    case 'version': return row.version
    case 'qualityNote': return d.qualityNote || '—'
    default: return measure[field.key] || (d.extraMeta || {})[field.key] || '—'
  }
}
const metaChecks = computed(() => {
  const row = current.value
  if (!row) return []
  const fields = row.detail.measure ? META_FIELDS.concat(MEASURE_FIELDS) : META_FIELDS
  const checks = fields.map((f) => {
    const value = metaValue(f)
    return { label: f.label, value, ok: value !== '—' && value !== '' && row.metaMissing.indexOf(f.label) < 0 }
  })
  // 主档缺项若不在标准字段内（如航拍成果缺断面标识），单独补一行，保证与 metaMissing 一致
  row.metaMissing.forEach((label) => {
    if (checks.every((c) => c.label !== label)) checks.push({ label, value: '—', ok: false })
  })
  // 已补录进扩展字段的缺项（如航拍成果的断面标识）也要在完整性清单里可见
  Object.keys(row.detail.extraMeta || {}).forEach((label) => {
    if (checks.some((c) => c.label === label)) return
    const value = row.detail.extraMeta[label]
    if (value) checks.push({ label, value, ok: true })
  })
  return checks
})

const refKindText = (r) => (r.kind === 'report' ? '巡查报告引用' : r.kind === 'compare' ? '多期对比引用' : '事件证据')
const refMeta = (r) => {
  if (r.kind === 'report') {
    const rep = REPORT_ROWS.find((x) => x.id === r.id)
    return rep ? rep.title + ' · ' + rep.version + ' · ' + dictLabel('reportStatus', rep.status) : '报告档案'
  }
  if (r.kind === 'event') {
    const ev = eventById(r.id)
    return ev ? ev.category + ' · ' + ev.mile + ' · ' + dictLabel('eventStatus', ev.status) : '事件单'
  }
  return '断面期次对比 · 引用版本 ' + (current.value ? current.value.version : '—')
}
const traceRef = (r) => {
  ElMessage.info('跨模块跳转：' + refKindText(r) + ' ' + r.id + '（演示环境保留引用关系，不实际跳转）')
}
const traceRecord = (taskId) => {
  ElMessage.info('关联现场记录：' + recordNo(taskId) + '（演示环境不实际跳转）')
}

/* ------------------------------------------------------------------ 预览与引用按版本校验 */
const archiveResult = ref(null)
const isImageType = (type) => ['aerial', 'photo', 'beacon'].indexOf(type) >= 0
const shotText = (row) => SHOT_POINTS[row.id] || (row.detail && row.detail.spatial) || '未登记拍摄点'
const seriesOf = (row) => PREVIEW_SERIES[row.id] || null
const curveOf = (row) => {
  const s = seriesOf(row)
  if (!s || s.length < 2) return ''
  const minD = Math.min.apply(null, s.map((p) => p[1]))
  const maxD = Math.max.apply(null, s.map((p) => p[1]))
  return s.map((p, i) => {
    const x = (i / (s.length - 1)) * 314 + 3
    const y = maxD === minD ? 60 : 10 + ((p[1] - minD) / (maxD - minD)) * 96
    return x.toFixed(1) + ',' + y.toFixed(1)
  }).join(' ')
}
const sampleRows = (row) => {
  const s = seriesOf(row)
  if (!s || !s.length) return []
  return s.map((p, i) => ({ no: i + 1, mile: p[0] + ' m', depth: p[1].toFixed(2) }))
}
const eventRefs = (row) => (row.refs || []).filter((r) => r.kind === 'event')
const refAffected = (r) => !!r.version && !!current.value && r.version !== current.value.version
const affectedRefs = computed(() => (current.value ? current.value.refs.filter(refAffected) : []))
const downloadFile = (row) => ElMessage.info('已提交授权下载：' + row.detail.file.name + '（演示环境不产生真实文件）')

/* ------------------------------------------------------------------ 补录元数据 */
const metaOpen = ref(false)
const metaRow = ref(null)
const metaForm = ref({})
const metaKeys = computed(() => (metaRow.value ? metaRow.value.metaMissing.slice() : []))

const openMeta = (row) => {
  if (!can('archive.meta')) {
    ElMessage.warning(permTip('archive.meta'))
    return
  }
  if (!row.metaMissing.length) {
    ElMessage.info('该成果元数据已齐全，无需补录')
    return
  }
  metaRow.value = row
  // 补录弹窗带出可复用的既有值，避免已填字段被空值覆盖
  const measureKeys = { '测次': 'round', '断面标识': 'sectionId', '测值单位': 'unit', '基准': 'datum', '覆盖区': 'coverage' }
  const prefill = (label) => {
    if (label === '采集设备') return row.detail.deviceLabel || ''
    if (label === '空间位置 / 覆盖范围') return row.detail.spatial && row.detail.spatial !== '—' ? row.detail.spatial : ''
    if (label === '质量说明') return row.detail.qualityNote || ''
    if (row.detail.measure && measureKeys[label]) return row.detail.measure[measureKeys[label]] || ''
    return (row.detail.extraMeta || {})[label] || ''
  }
  const form = {}
  row.metaMissing.forEach((k) => {
    form[k] = prefill(k)
  })
  metaForm.value = form
  metaOpen.value = true
}
const submitMeta = () => {
  const row = metaRow.value
  if (!row) return
  const empty = row.metaMissing.filter((k) => !String(metaForm.value[k] || '').trim())
  if (empty.length) {
    ElMessage.warning('仍有 ' + empty.length + ' 项未填写：' + empty.join('、'))
    return
  }
  // 补录值回写到页内明细，保证「元数据完整性」逐项校验与归档状态同步
  const measureKeys = { '测次': 'round', '断面标识': 'sectionId', '测值单位': 'unit', '基准': 'datum', '覆盖区': 'coverage' }
  Object.keys(metaForm.value).forEach((label) => {
    const value = String(metaForm.value[label]).trim()
    if (label === '采集设备') row.detail.deviceLabel = value
    else if (label === '空间位置 / 覆盖范围') row.detail.spatial = value
    else if (label === '质量说明') row.detail.qualityNote = value
    else if (row.detail.measure && measureKeys[label]) {
      row.detail.measure[measureKeys[label]] = value
      if (measureKeys[label] === 'coverage') row.detail.coverage = value
    } else row.detail.extraMeta = { ...(row.detail.extraMeta || {}), [label]: value }
  })
  row.metaMissing = []
  row.archive = 'received'
  row.detail.log.push({ at: Date.now(), action: '补录元数据', by: OPERATOR, note: '补齐缺项后回到待质检：' + Object.keys(metaForm.value).join('、') })
  metaOpen.value = false
  ElMessage.success('元数据已补齐，成果回到「已接收 / 待质检」，请登记质检结论')
}

/* ------------------------------------------------------------------ 质检 */
const qcOpen = ref(false)
const qcRow = ref(null)
const qcForm = ref({ result: 'pass', note: '' })

const openQC = (row) => {
  if (!can('archive.confirm')) {
    ElMessage.warning(permTip('archive.confirm'))
    return
  }
  if (row.metaMissing.length) {
    ElMessage.warning('元数据仍缺 ' + row.metaMissing.length + ' 项，不能登记质检')
    return
  }
  qcRow.value = row
  qcForm.value = { result: 'pass', note: '' }
  qcOpen.value = true
}
const submitQC = () => {
  const row = qcRow.value
  if (!row) return
  if (qcForm.value.result === 'fail' && !qcForm.value.note.trim()) {
    ElMessage.warning('质检不通过必须填写结论说明')
    return
  }
  if (qcForm.value.result === 'pass') {
    row.quality = 'pass'
    row.archive = 'checked'
    row.detail.log.push({ at: Date.now(), action: '质检通过', by: OPERATOR, note: qcForm.value.note || '元数据与文件校验通过' })
    ElMessage.success('质检合格，进入「已质检」，可确认归档')
  } else {
    row.quality = 'fail'
    // 元数据齐全但不合格：回到「已接收」待整改 / 重测，整改说明写入质量说明
    row.archive = 'received'
    row.detail.qualityNote = qcForm.value.note
    row.archivist = ''
    row.archivedAt = null
    row.detail.log.push({ at: Date.now(), action: '质检不通过', by: OPERATOR, note: qcForm.value.note })
    ElMessage.warning('质检不通过，成果退回「已接收」，需整改或重测后重新登记质检')
  }
  qcOpen.value = false
}

/* ------------------------------------------------------------------ 归档 / 退回 */
const opOpen = ref(false)
const opMode = ref('archive')
const opRows = ref([])
const opForm = ref({ reason: '', remark: '' })
const opTitle = computed(() => {
  const base = opMode.value === 'archive' ? '确认归档' : '退回成果'
  return opRows.value.length > 1 ? base + '（' + opRows.value.length + ' 条）' : base
})
const canArchive = (row) => !row.metaMissing.length && row.quality === 'pass'

const openOp = (mode, row) => {
  if (!can('archive.confirm') && mode === 'archive') {
    ElMessage.warning(permTip('archive.confirm'))
    return
  }
  if (!can('archive.meta') && mode === 'reject') {
    ElMessage.warning(permTip('archive.meta'))
    return
  }
  if (mode === 'archive' && !canArchive(row)) {
    ElMessage.warning('元数据未补齐或质检未通过，不能归档')
    return
  }
  if (row.archive === 'archived') {
    ElMessage.warning('已归档成果只读，修改需生成新版本')
    return
  }
  opMode.value = mode
  opRows.value = [row]
  opForm.value = { reason: '', remark: '' }
  opOpen.value = true
}

const batchArchive = () => {
  if (!can('archive.confirm')) {
    ElMessage.warning(permTip('archive.confirm'))
    return
  }
  const list = selected.value.slice()
  if (!list.length) {
    ElMessage.warning('请先勾选成果')
    return
  }
  const pass = list.filter((r) => r.archive !== 'archived').filter(canArchive)
  const skip = list.length - pass.length
  if (!pass.length) {
    ElMessage.warning('所选成果均不满足归档条件（需元数据齐全且质检合格）')
    return
  }
  pass.forEach((row) => {
    row.archive = 'archived'
    row.archivist = OPERATOR
    row.archivedAt = Date.now()
    row.detail.archivedAt = row.archivedAt
    row.detail.log.push({ at: row.archivedAt, action: '批量归档', by: OPERATOR, note: '批量归档版本 ' + row.version })
  })
  tableRef.value?.clearSelection()
  ElMessage.success('已归档 ' + pass.length + ' 条' + (skip ? '，跳过 ' + skip + ' 条（缺元数据或未质检合格）' : ''))
}

const batchReject = () => {
  if (!can('archive.meta')) {
    ElMessage.warning(permTip('archive.meta'))
    return
  }
  if (!selected.value.length) {
    ElMessage.warning('请先勾选成果')
    return
  }
  const list = selected.value.filter((r) => r.archive !== 'archived')
  if (!list.length) {
    ElMessage.warning('已归档成果只读，所选条目均不可退回')
    return
  }
  opMode.value = 'reject'
  opRows.value = list
  opForm.value = { reason: '', remark: '' }
  opOpen.value = true
}

const submitOp = () => {
  if (!opRows.value.length) return
  if (opMode.value === 'archive') {
    const row = opRows.value[0]
    if (!canArchive(row)) {
      ElMessage.warning('元数据未补齐或质检未通过，不能归档')
      return
    }
    row.archive = 'archived'
    row.archivist = OPERATOR
    row.archivedAt = Date.now()
    row.detail.archivedAt = row.archivedAt
    row.detail.log.push({
      at: row.archivedAt,
      action: '确认归档',
      by: OPERATOR,
      note: '归档版本 ' + row.version + (row.refs.length ? '，已锁定 ' + row.refs.length + ' 处引用' : '')
    })
    archiveResult.value = { version: row.version, at: row.archivedAt, by: OPERATOR }
    ElMessage.success('已归档 ' + row.version + ' · ' + fmtDateTime(row.archivedAt) + '；归档后只读，修改需替换版本')
  } else {
    if (!opForm.value.reason) {
      ElMessage.warning('请选择退回原因')
      return
    }
    const note = opForm.value.reason + (opForm.value.remark ? '：' + opForm.value.remark : '')
    opRows.value.forEach((row) => {
      row.archive = 'toMeta'
      row.archivist = ''
      row.archivedAt = null
      // 退回即视为需要补充材料：元数据齐全的补一条质量说明，补录弹窗会带出已填值
      if (!row.metaMissing.length) {
        row.metaMissing = ['质量说明']
        row.detail.qualityNote = note
      }
      row.detail.log.push({ at: Date.now(), action: '退回补录', by: OPERATOR, note })
    })
    tableRef.value?.clearSelection()
    ElMessage.success('已退回 ' + opRows.value.length + ' 条至「待补元数据」，原始时间与文件保留')
  }
  opOpen.value = false
}

/* ------------------------------------------------------------------ 补充成果 */
const supOpen = ref(false)
const supForm = ref({ taskId: 'TK-20261201-01', note: '' })
const supFiles = ref([])
let supSeq = 0
let supIdSeq = 0

const emptyMeasure = () => ({ round: '', sectionId: '', unit: '', datum: '', coverage: '' })
const demoFiles = () => [
  {
    name: 'RW001_断面测点.csv', size: '18.6 MB', type: 'section', objectId: 'OB-03',
    collectAt: dayOffset(-1, 14, 20), channel: 'manual', status: 'done', progress: 100, reason: '',
    measure: { round: '2026-12 第 1 测次', sectionId: 'DM-XH-04', unit: 'm', datum: '理论最低潮面', coverage: 'K4+550 ~ K4+650' }
  },
  {
    name: 'RW001_航拍原图.zip', size: '2.6 GB', type: 'aerial', objectId: 'OB-03',
    collectAt: dayOffset(-1, 14, 35), channel: 'manual', status: 'fail', progress: 62,
    reason: '单文件超过 2 GB 上限，已上传 62% 后中断，需分卷后重新上传', measure: emptyMeasure()
  },
  {
    name: 'RW001_灯浮补拍.jpg', size: '3.8 MB', type: 'beacon', objectId: 'OB-01',
    collectAt: dayOffset(-1, 14, 50), channel: 'manual', status: 'done', progress: 100, reason: '', measure: emptyMeasure()
  },
  {
    name: 'AC-20261201-001_ortho.tif', size: '412 MB', type: 'aerial', objectId: 'OB-03',
    collectAt: dayOffset(-1, 14, 10), channel: 'device', status: 'done', progress: 100, reason: '', measure: emptyMeasure()
  }
]

const supObjects = computed(() => {
  const t = taskById(supForm.value.taskId)
  return t ? OBJECTS.filter((o) => o.segId === t.segId) : OBJECTS
})
const supDoneCount = computed(() => supFiles.value.filter((f) => f.status === 'done').length)
const supDupCount = computed(() => supFiles.value.filter((f) => dupOf(f)).length)

const openSup = () => {
  if (!can('archive.upload')) {
    ElMessage.warning(permTip('archive.upload'))
    return
  }
  supForm.value = { taskId: 'TK-20261201-01', note: '' }
  supFiles.value = demoFiles()
  supSeq = 0
  supOpen.value = true
}
const addSupFile = () => {
  supSeq += 1
  supFiles.value.push({
    name: '新增成果_' + supSeq + '.jpg',
    size: '4.2 MB',
    type: 'photo',
    objectId: '',
    collectAt: Date.now(),
    channel: 'manual',
    status: 'wait',
    progress: 0,
    reason: '',
    measure: emptyMeasure()
  })
}
const retrySup = (i) => {
  const f = supFiles.value[i]
  if (!f || f.status !== 'fail') return
  f.status = 'done'
  f.progress = 100
  f.reason = ''
  ElMessage.success('已重试成功：' + f.name)
}
const retryAllFail = () => {
  const fails = supFiles.value.filter((f) => f.status === 'fail')
  if (!fails.length) {
    ElMessage.info('当前没有失败项')
    return
  }
  fails.forEach((f) => {
    f.status = 'done'
    f.progress = 100
    f.reason = ''
  })
  ElMessage.success('已重新上传 ' + fails.length + ' 个失败文件')
}
const removeSup = (i) => {
  supFiles.value.splice(i, 1)
}

const submitSup = () => {
  const t = taskById(supForm.value.taskId)
  if (!t) {
    ElMessage.warning('请选择归属任务')
    return
  }
  if (!supFiles.value.length) {
    ElMessage.warning('请先选择文件')
    return
  }
  const pending = supFiles.value.filter((f) => f.status !== 'done')
  if (pending.length) {
    ElMessage.warning('仍有 ' + pending.length + ' 个文件未上传成功，请重试失败项或移除')
    return
  }
  const dups = supFiles.value.filter((f) => dupOf(f))
  if (dups.length) {
    dupRows.value = dups.map((f) => ({ file: f, target: dupOf(f), mode: 'replace' }))
    dupOpen.value = true
    return
  }
  applyFiles(supFiles.value.slice())
}

// 重复来源判定：同一任务下同名文件，或文件名带已有成果编号，或同对象同类型的采集时间相差 10 min 内
const dupOf = (f) => rows.value.find((r) => r.taskId === supForm.value.taskId && r.type === f.type &&
  (r.detail.file.name === f.name || (r.id && f.name.indexOf(r.id) >= 0) ||
    (!!f.objectId && r.objectId === f.objectId && Math.abs((r.collectAt || 0) - (f.collectAt || 0)) <= 10 * 60 * 1000)))
const dupOpen = ref(false)
const dupRows = ref([])

const applyFiles = (files) => {
  const t = taskById(supForm.value.taskId)
  const stamp = fmtDate(TODAY).replace(/-/g, '')
  const count = files.length
  files.forEach((f) => {
    const metaMissing = []
    metaMissing.push('采集设备')
    if (!f.objectId) metaMissing.push('空间位置 / 覆盖范围')
    if (!f.collectAt) metaMissing.push('采集时间')
    if (isMeasure(f.type)) {
      if (!f.measure.round) metaMissing.push('测次')
      if (!f.measure.sectionId) metaMissing.push('断面标识')
      if (!f.measure.unit) metaMissing.push('测值单位')
      if (!f.measure.datum) metaMissing.push('基准')
    }
    const obj = f.objectId ? objectById(f.objectId) : null
    const now = Date.now()
    supIdSeq += 1
    rows.value.unshift({
      id: 'AC-' + stamp + '-S' + String(supIdSeq).padStart(3, '0'),
      name: f.name.replace(/\.[^.]+$/, ''),
      type: f.type,
      segId: t.segId,
      taskId: t.id,
      objectId: f.objectId,
      collectAt: f.collectAt,
      receiveAt: now,
      version: 'V1',
      quality: 'pending',
      archive: metaMissing.length ? 'toMeta' : 'received',
      archivist: '',
      metaMissing,
      refs: [],
      archivedAt: null,
      detail: {
        deviceId: '',
        channel: f.channel,
        file: { name: f.name, size: f.size },
        spatial: obj ? obj.name + ' · ' + obj.mile : '—',
        coverage: f.measure.coverage || '—',
        measure: isMeasure(f.type) ? { ...f.measure } : null,
        qualityNote: '人工补录，待质检',
        archivedAt: null,
        log: [{ at: now, action: '人工补录', by: OPERATOR, note: '按任务 ' + t.id + ' 补充上传，采集 ' + fmtDateTime(f.collectAt) + '，平台接收 ' + fmtDateTime(now) }],
        versions: [{ version: 'V1', at: now, note: '人工补录首次登记' }]
      }
    })
  })
  supOpen.value = false
  ElMessage.success('已补充 ' + count + ' 个成果文件；缺项条目进入「待补元数据」')
}

// 人工替换：版本号递增，原版本与来源文件保留，质检回到待质检
const replaceVersion = (entry) => {
  const row = entry.target
  const f = entry.file
  const prev = row.version
  const no = parseInt(String(prev).replace(/[^0-9]/g, ''), 10) || 1
  const next = 'V' + (no + 1)
  const now = Date.now()
  row.version = next
  row.collectAt = f.collectAt
  row.receiveAt = now
  row.detail.file = { name: f.name, size: f.size }
  if (isMeasure(f.type)) row.detail.measure = { ...f.measure }
  row.quality = 'pending'
  row.archive = row.metaMissing.length ? 'toMeta' : 'received'
  row.archivist = ''
  row.archivedAt = null
  row.detail.archivedAt = null
  row.detail.versions.push({ version: next, at: now, note: '同一来源重复传输，人工替换为 ' + f.name + '，生成新版本（' + prev + ' 保留）' })
  row.detail.log.push({ at: now, action: '人工替换', by: OPERATOR, note: '来源重复，替换为 ' + f.name + '，版本 ' + prev + ' → ' + next + '；已引用该成果的报告 / 对比需重新确认' })
  return next
}

const applyDup = () => {
  let replaced = 0
  dupRows.value.forEach((d) => {
    if (d.mode === 'replace') {
      replaceVersion(d)
      replaced += 1
    }
  })
  const rest = supFiles.value.filter((f) => !dupRows.value.some((d) => d.file === f))
  applyFiles(rest)
  dupOpen.value = false
  ElMessage.success('替换 ' + replaced + ' 项（已生成新版本），新增 ' + rest.length + ' 项；跳过 ' + (dupRows.value.length - replaced) + ' 项')
}

const onDrop = (event) => {
  const files = Array.from((event.dataTransfer && event.dataTransfer.files) || [])
  if (!files.length) {
    addSupFile()
    return
  }
  files.slice(0, 8).forEach((file) => {
    supFiles.value.push({
      name: file.name || '拖入文件',
      size: file.size ? (file.size / 1024 / 1024).toFixed(1) + ' MB' : '—',
      type: 'photo',
      objectId: '',
      collectAt: Date.now(),
      channel: 'manual',
      status: 'done',
      progress: 100,
      reason: '',
      measure: emptyMeasure()
    })
  })
  ElMessage.success('已加入 ' + files.length + ' 个文件，请逐项补填类型 / 对象 / 采集时间')
}
</script>

<style scoped>
/* 本页补充：KPI 选中态、成果缩略图与预览栅格（其余沿用 sw-* / pi-*） */
.sw-kpi { cursor: pointer; }
.sw-kpi.on { box-shadow: 0 0 0 2px #006fff inset; }
.ach-tree-panel { align-self: start; }
.ach-tree-node { display: flex; align-items: center; gap: 6px; width: 100%; min-width: 0; font-size: 12px; }
.ach-tree-node .nm { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ach-tree-node .ct { color: #8a99ad; font-size: 11px; }
.ach-batch { margin-bottom: 8px; align-items: center; }
.ach-name { display: flex; gap: 8px; align-items: flex-start; }
.ach-thumb { flex: 0 0 34px; width: 34px; height: 34px; border-radius: 4px; color: #fff; font-size: 13px; font-weight: 700; display: flex; align-items: center; justify-content: center; background: #5b8fd6; }
.ach-thumb.aerial { background: #3b7ddd; }
.ach-thumb.photo { background: #5aa0a8; }
.ach-thumb.depth { background: #2f9e7a; }
.ach-thumb.section { background: #d9930b; }
.ach-thumb.terrain { background: #8a63c8; }
.ach-thumb.flow { background: #4a90c2; }
.ach-thumb.beacon { background: #d0563f; }
.ach-preview-grid { display: grid; grid-template-columns: minmax(0, 1.25fr) minmax(0, 1fr); gap: 12px; align-items: start; }
.ach-file-card { border: 1px solid #eef2f8; border-radius: 6px; padding: 8px 10px; margin-top: 8px; }
.ach-file-card.fail { border-color: #f6c9c9; background: #fffafa; }
.ach-media { margin-bottom: 8px; }
.ach-thumb-big { position: relative; height: 186px; border-radius: 6px; color: #fff; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; background: linear-gradient(135deg, #3b7ddd, #5b8fd6); }
.ach-thumb-big.photo { background: linear-gradient(135deg, #4f9aa2, #74b7b0); }
.ach-thumb-big.beacon { background: linear-gradient(135deg, #c8553f, #d98263); }
.ach-thumb-big .ic { font-size: 34px; font-weight: 700; }
.ach-thumb-big .fmt { font-size: 12px; opacity: .92; }
.ach-thumb-big .shot { position: absolute; left: 8px; bottom: 8px; font-size: 11px; background: rgba(0, 0, 0, .35); padding: 2px 6px; border-radius: 3px; }
.ach-curve { width: 100%; height: 150px; background: #f7fafd; border: 1px solid #eef2f8; border-radius: 6px; }
.ach-sample { width: 100%; border-collapse: collapse; font-size: 12px; }
.ach-sample th, .ach-sample td { border: 1px solid #eef2f8; padding: 4px 8px; text-align: left; }
.ach-sample th { background: #f7fafd; color: #5a6b80; font-weight: 600; }
.ach-fallback { border: 1px dashed #d6dee9; border-radius: 6px; padding: 12px; background: #fbfcfe; }
.ach-ref-warn { background: #fff8f7; }
.ach-ref-warn .sw-err-text { display: block; margin-top: 2px; }
:deep(.ach-sup-dialog .el-dialog__body) { max-height: 58vh; overflow-y: auto; padding-right: 6px; }
@media (max-width: 1200px) {
  .ach-preview-grid { grid-template-columns: minmax(0, 1fr); }
}
</style>
