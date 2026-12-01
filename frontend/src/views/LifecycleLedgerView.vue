<template>
  <div class="page-wrap ll-page">
    <div class="crumb">航道养护尺度动态管理 <span>›</span> 船舶智能机务管理 <span>›</span> 船舶机务生命周期台账</div>

    <div class="head">
      <div class="head-l">
        <h3>船舶机务生命周期台账</h3>
        <p class="sub">按业务单据原始编号归集履历，支持时间轴 / 事件台账切换、复核归档与按权更正。</p>
      </div>
      <div class="head-r">
        <el-button :icon="Plus" @click="openCreate">新增履历</el-button>
        <el-button :icon="Download" @click="openExport">导出</el-button>
      </div>
    </div>

    <div class="panel filter-panel">
      <el-form :inline="true" size="default" @submit.prevent>
        <el-form-item label="船名或编码">
          <el-input v-model="filters.keyword" clearable placeholder="船名 / 船舶编码" style="width: 168px" @keyup.enter="onFilter" />
        </el-form-item>
        <el-form-item label="单位">
          <el-select v-model="filters.unit" clearable placeholder="全部单位" style="width: 176px">
            <el-option v-for="u in UNITS" :key="u" :label="u" :value="u" />
          </el-select>
        </el-form-item>
        <el-form-item label="事件类型">
          <el-select v-model="filters.type" clearable placeholder="全部类型" style="width: 136px">
            <el-option v-for="t in EVENT_TYPES" :key="t.key" :label="t.label" :value="t.key" />
          </el-select>
        </el-form-item>
        <el-form-item label="发生日期">
          <el-date-picker
            v-model="filters.range"
            type="daterange"
            value-format="YYYY-MM-DD"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            style="width: 248px"
          />
        </el-form-item>
        <el-form-item label="来源">
          <el-select v-model="filters.source" clearable placeholder="全部来源" style="width: 124px">
            <el-option v-for="s in SOURCES" :key="s.key" :label="s.label" :value="s.key" />
          </el-select>
        </el-form-item>
        <el-form-item label="归档状态">
          <el-select v-model="filters.archive" style="width: 112px">
            <el-option v-for="a in ARCHIVE_STATUS" :key="a.key" :label="a.label" :value="a.key" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :icon="Search" @click="onFilter">查询</el-button>
          <el-button :icon="Refresh" @click="resetFilter">重置</el-button>
        </el-form-item>
      </el-form>
    </div>

    <div class="ll-body">
      <aside class="panel ship-pane">
        <div class="pane-title">
          <span>船舶列表</span>
          <span class="pane-count">{{ shipRows.length }} 艘</span>
        </div>
        <el-input v-model="shipKeyword" :prefix-icon="Search" clearable placeholder="搜索船名 / 编码" size="default" class="ship-search" />
        <div class="ship-list">
          <div
            v-for="s in shipRows"
            :key="s.id"
            class="ship-item"
            :class="{ active: s.id === shipId }"
            @click="pickShip(s.id)"
          >
            <div class="si-top">
              <span class="si-name">{{ s.name }}</span>
              <el-tag size="small" :type="s.archiveState === 'archived' ? 'success' : 'warning'" effect="light">
                {{ s.archiveState === 'archived' ? '已归档' : '待处理' }}
              </el-tag>
            </div>
            <div class="si-meta">{{ s.vesselNo }} · {{ s.type }}</div>
            <div class="si-foot">
              <span>{{ s.eventCount }} 条履历</span>
              <span v-if="s.pendingCount" class="warn">{{ s.pendingCount }} 条待处理</span>
            </div>
          </div>
          <div v-if="!shipRows.length" class="empty-tip">没有匹配的船舶</div>
        </div>
      </aside>

      <section class="main-pane">
        <div class="panel ship-head">
          <div class="sh-l">
            <div class="sh-title">
              <h4>{{ ship.name }}</h4>
              <el-tag size="small" effect="plain">{{ ship.vesselNo }}</el-tag>
              <el-tag size="small" effect="plain" type="info">{{ ship.type }}</el-tag>
            </div>
            <div class="sh-meta">
              <span>管理单位：{{ ship.unit }}</span>
              <span>建造日期：{{ ship.builtAt }}</span>
              <span>累计运行：{{ ship.runningHours }} h</span>
              <span>履历 {{ kpi.total }} 条 · 已归档 {{ kpi.archived }} · 待处理 {{ kpi.waiting }}</span>
            </div>
          </div>
          <div class="sh-r">
            <div class="sh-state" :class="ship.archiveState">
              <span class="dot" />
              档案状态：{{ ship.archiveState === 'archived' ? '已归档' : '存在待处理记录' }}
            </div>
            <el-button link type="primary" :icon="Link" @click="openShipArchive">船舶档案</el-button>
          </div>
        </div>

        <div class="panel list-panel">
          <el-tabs v-model="tab" class="ll-tabs">
            <el-tab-pane label="履历时间轴" name="timeline" />
            <el-tab-pane label="事件台账" name="ledger" />
          </el-tabs>
          <div class="tabs-extra">
            <span class="cnt">共 {{ events.length }} 条</span>
            <span class="legend">
              <i class="lg biz" />业务关联
              <i class="lg retro" />历史补录
              <i class="lg wait" />来源待确认
            </span>
          </div>

          <div v-if="tab === 'timeline'" class="timeline">
            <div v-for="e in events" :key="e.id" class="tl-row">
              <div class="tl-date">
                <strong>{{ e.bizDate }}</strong>
                <span v-if="e.datePrecision !== 'day'" class="prec" :title="e.precision.hint">精度：{{ e.precision.label }}</span>
              </div>
              <div class="tl-axis">
                <span class="dot" :style="{ background: e.typeColor }" />
                <span class="line" />
              </div>
              <div class="tl-card" @click="openDetail(e.id)">
                <div class="tc-top">
                  <span class="tc-type" :style="{ color: e.typeColor, borderColor: e.typeColor + '55', background: e.typeColor + '12' }">{{ e.typeLabel }}</span>
                  <span class="tc-title">{{ e.title }}</span>
                  <span class="tc-ver">{{ e.versionBadge }}</span>
                  <el-tag v-if="e.source === 'biz'" size="small" type="primary" effect="plain">业务关联</el-tag>
                  <el-tag v-else size="small" type="info" effect="plain">历史补录</el-tag>
                  <el-tag v-if="e.waitingConfirm" size="small" type="warning" effect="plain">来源待确认</el-tag>
                  <el-tag size="small" :type="e.statusType" effect="light">{{ e.statusLabel }}</el-tag>
                </div>
                <div class="tc-meta">
                  <span>业务时间 {{ e.bizDate }}<template v-if="e.dateRange">（{{ e.dateRange }}）</template></span>
                  <span>来源 {{ e.sourceLabel }} · {{ e.sourceNo || '—' }}</span>
                  <span>责任单位 {{ e.unitName }}</span>
                  <span>经办 {{ e.handler }}</span>
                </div>
              </div>
            </div>
            <div v-if="!events.length" class="empty-tip">当前筛选下没有履历记录</div>
          </div>

          <el-table v-else :data="events" class="ledger-table" height="520" @row-dblclick="(row) => openDetail(row.id)">
            <el-table-column prop="eventNo" label="事件号" width="132" />
            <el-table-column label="类型" width="104">
              <template #default="{ row }">
                <span class="type-chip" :style="{ color: row.typeColor }">{{ row.typeLabel }}</span>
              </template>
            </el-table-column>
            <el-table-column label="船舶 / 设备" min-width="200">
              <template #default="{ row }">
                <div class="cell-main">{{ ship.name }}</div>
                <div class="cell-sub">{{ row.deviceName || '整船' }}</div>
              </template>
            </el-table-column>
            <el-table-column label="发生日期" width="132">
              <template #default="{ row }">
                {{ row.bizDate }}
                <el-tag v-if="row.datePrecision !== 'day'" size="small" type="info" effect="plain">精度{{ row.precision.label }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="sourceNo" label="来源记录号" min-width="150" show-overflow-tooltip />
            <el-table-column prop="handler" label="经办人" width="96" />
            <el-table-column label="版本" width="72">
              <template #default="{ row }">V{{ row.version }}</template>
            </el-table-column>
            <el-table-column label="状态" width="112">
              <template #default="{ row }">
                <el-tag size="small" :type="row.statusType" effect="light">{{ row.statusLabel }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="88" fixed="right">
              <template #default="{ row }">
                <el-button link type="primary" @click="openDetail(row.id)">查看</el-button>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </section>
    </div>

    <!-- 详情抽屉 -->
    <el-drawer v-model="detailOpen" size="58%" :with-header="false" class="ll-drawer">
      <div v-if="detail" class="d-wrap">
        <div class="d-head">
          <div>
            <div class="dh-top">
              <span class="dh-no">{{ detail.eventNo }}</span>
              <span class="tc-type" :style="{ color: detail.typeColor, borderColor: detail.typeColor + '55', background: detail.typeColor + '12' }">{{ detail.typeLabel }}</span>
              <el-tag size="small" :type="detail.statusType" effect="light">{{ detail.statusLabel }}</el-tag>
              <el-tag size="small" effect="plain">V{{ detail.version }}</el-tag>
              <el-tag v-if="detail.archived" size="small" type="success" effect="plain">已归档</el-tag>
              <el-tag v-if="detail.waitingConfirm" size="small" type="warning" effect="plain">来源待确认</el-tag>
            </div>
            <h3>{{ detail.title }}</h3>
            <div class="dh-meta">
              {{ detail.shipName }} · {{ detail.vesselNo }} · {{ detail.deviceName || '整船' }} · 业务时间 {{ detail.bizDate }}
            </div>
          </div>
          <el-button link :icon="Close" @click="detailOpen = false">关闭</el-button>
        </div>

        <div v-if="detail.status === 'returned'" class="d-alert danger">
          <strong>复核退回</strong>
          退回依据：{{ detail.returnNote || '—' }}（{{ detail.returnedAt }}）。填写内容已保留，可修改后重新提交复核。
        </div>
        <div v-if="detail.waitingConfirm" class="d-alert warn">
          <strong>来源待确认</strong>
          {{ detail.summaryNote || '来源文号与已有履历重复或资料不完整，等待复核确认后归档。' }}
        </div>
        <div v-if="detail.status === 'correcting'" class="d-alert warn">
          <strong>更正待复核</strong>
          {{ (detail.corrections.find((c) => c.status === 'pending') || {}).reason || '更正申请待复核' }}（提交人 {{ (detail.corrections.find((c) => c.status === 'pending') || {}).by }}）。复核通过后生成 V{{ detail.version + 1 }}，旧版本保留可查。
        </div>
        <div v-if="detail.dupReason" class="d-alert warn">
          <strong>疑似重复来源</strong>{{ detail.dupReason }}
        </div>

        <div class="d-grid">
          <div class="d-sec">
            <h5>事实字段</h5>
            <div class="fact-grid">
              <div v-for="f in detail.facts" :key="f.label" class="fact">
                <span class="fk">{{ f.label }}</span>
                <span class="fv">{{ f.value }}</span>
              </div>
              <div class="fact">
                <span class="fk">时间精度</span>
                <span class="fv">{{ detail.precision.label }}（{{ detail.precision.hint }}）</span>
              </div>
              <div class="fact">
                <span class="fk">来源文号</span>
                <span class="fv">{{ detail.regNo || detail.sourceNo || '—' }}</span>
              </div>
            </div>
            <p class="d-summary">{{ detail.summary }}</p>
          </div>

          <div class="d-sec">
            <h5>原始记录</h5>
            <div v-if="detail.sourceAccessible" class="src-row">
              <div>
                <div class="src-no">{{ detail.sourceNo || '—' }}</div>
                <div class="src-path">{{ detail.sourceRecordId || '未关联业务单据' }}</div>
              </div>
              <el-button link type="primary" :icon="TopRight" @click="jumpSource">跳转原单</el-button>
            </div>
            <div v-else class="src-row muted">
              <div>
                <div class="src-no">{{ detail.sourceNo || '—' }}</div>
                <div class="src-path">无权访问原始单据，仅展示来源编号，不暴露原单内容</div>
              </div>
              <el-tag size="small" type="info" effect="plain">无权限</el-tag>
            </div>
          </div>

          <div class="d-sec">
            <h5>附件</h5>
            <div v-if="detail.attachments.length" class="att-list">
              <div v-for="a in detail.attachments" :key="a.name" class="att">
                <el-icon><Document /></el-icon>
                <span class="att-name">{{ a.name }}</span>
                <span class="att-size">{{ a.size }}</span>
                <el-tag size="small" effect="plain" type="info">{{ a.kind }}</el-tag>
              </div>
            </div>
            <div v-else class="empty-tip sm">暂无附件</div>
          </div>

          <div class="d-sec">
            <h5>版本与更正时间线</h5>
            <div class="ver-list">
              <div v-for="v in versionTimeline" :key="v.key" class="ver-row">
                <span class="ver-tag" :class="v.kind">{{ v.tag }}</span>
                <div class="ver-body">
                  <div class="ver-text">{{ v.text }}</div>
                  <div class="ver-meta">{{ v.at }} · {{ v.by }}</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="d-foot">
          <div class="df-left">
            <span>经办人 {{ detail.handler }} · 来源 {{ detail.sourceLabel }} · 责任单位 {{ detail.unitName }}</span>
          </div>
          <div class="df-right">
            <el-button v-if="detail.status === 'draft'" type="primary" @click="submitCurrent">提交复核</el-button>
            <template v-if="detail.status === 'pending'">
              <el-button @click="openReturn">退回补充</el-button>
              <el-button type="primary" @click="approveCurrent">复核通过</el-button>
            </template>
            <template v-if="detail.status === 'returned'">
              <el-button @click="openReturn">重新填写依据</el-button>
              <el-button type="primary" @click="submitCurrent">修改后重新提交</el-button>
            </template>
            <template v-if="detail.status === 'correcting'">
              <el-button @click="rejectCorr">驳回更正</el-button>
              <el-button type="primary" @click="approveCorr">通过更正</el-button>
            </template>
            <el-button v-if="detail.canCorrect" :icon="EditPen" @click="openCorrect">申请更正</el-button>
            <el-button v-if="detail.status === 'confirmed' && !detail.archived" type="primary" @click="archiveCurrent">确认归档</el-button>
            <el-button v-if="detail.archived" :icon="Download" @click="exportOne">导出本条</el-button>
          </div>
        </div>
      </div>
    </el-drawer>

    <!-- 新增履历 -->
    <el-dialog v-model="createOpen" title="新增履历" width="680px" :close-on-click-modal="false">
      <el-form :model="form" label-width="96px" size="default">
        <el-form-item label="船舶" required>
          <el-select v-model="form.shipId" style="width: 100%" @change="onFormShip">
            <el-option v-for="s in shipOptions" :key="s.id" :label="`${s.name}（${s.vesselNo}）`" :value="s.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="设备">
          <el-select v-model="form.deviceId" clearable placeholder="可选，整船事件可不填" style="width: 100%">
            <el-option v-for="d in formDevices" :key="d.id" :label="d.name" :value="d.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="类型" required>
          <el-select v-model="form.type" style="width: 100%">
            <el-option v-for="t in EVENT_TYPES" :key="t.key" :label="t.label" :value="t.key" />
          </el-select>
        </el-form-item>
        <el-form-item label="发生日期" required>
          <el-date-picker v-model="form.dateRange" type="daterange" value-format="YYYY-MM-DD" start-placeholder="开始" end-placeholder="结束（可选区间）" style="width: 100%" />
        </el-form-item>
        <el-form-item label="来源文号">
          <el-input v-model="form.regNo" placeholder="业务单据编号 / 档案号" />
        </el-form-item>
        <el-form-item label="责任单位">
          <el-input v-model="form.unitName" />
        </el-form-item>
        <el-form-item label="摘要">
          <el-input v-model="form.summary" type="textarea" :rows="3" maxlength="200" show-word-limit placeholder="发生了什么、处理结果、与已有记录的关系" />
        </el-form-item>
        <el-form-item label="证据附件">
          <el-upload :auto-upload="false" :show-file-list="true" multiple :on-change="onFile" :file-list="fileList">
            <el-button :icon="Upload">添加附件</el-button>
          </el-upload>
        </el-form-item>
        <el-form-item label="来源">
          <el-radio-group v-model="form.source">
            <el-radio-button label="biz">业务单据</el-radio-button>
            <el-radio-button label="retro">历史补录</el-radio-button>
            <el-radio-button label="manual">人工录入</el-radio-button>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="createOpen = false">取消</el-button>
        <el-button @click="saveDraftOnly">保存草稿</el-button>
        <el-button type="primary" @click="saveAndSubmit">提交复核</el-button>
      </template>
    </el-dialog>

    <!-- 来源重复 -->
    <el-dialog v-model="dupOpen" title="来源重复" width="520px">
      <div v-if="dup" class="dup-box">
        <p class="dup-title">已存在同来源文号的履历</p>
        <div class="dup-card">
          <div><strong>{{ dup.eventNo }}</strong> · {{ dup.title }}</div>
          <div class="dup-meta">{{ dup.bizDate }} · {{ dup.sourceNo }} · {{ dup.statusLabel }}</div>
        </div>
        <p class="dup-reason">待核验原因：{{ dup.reason }}</p>
      </div>
      <template #footer>
        <el-button @click="dupOpen = false">取消</el-button>
        <el-button @click="viewDup">查看已有履历</el-button>
        <el-button type="primary" @click="saveAsDup">登记为待核验</el-button>
      </template>
    </el-dialog>

    <!-- 更正 -->
    <el-dialog v-model="corrOpen" title="申请更正" width="640px">
      <p class="corr-tip">已归档记录修改需对比原值、填写理由，通过后生成新版本；时间轴默认显示最新确认版本。</p>
      <div class="corr-table">
        <div class="corr-head"><span>字段</span><span>原值</span><span>更正值</span></div>
        <div v-for="c in corrForm" :key="c.key" class="corr-row">
          <span class="ck">{{ c.label }}</span>
          <span class="cv">{{ c.from }}</span>
          <el-input v-model="c.to" size="default" />
        </div>
      </div>
      <el-form-item label="更正理由" required class="corr-reason">
        <el-input v-model="corrReason" type="textarea" :rows="2" maxlength="120" show-word-limit placeholder="必填：说明原值为何有误、依据哪份记录更正" />
      </el-form-item>
      <template #footer>
        <el-button @click="corrOpen = false">取消</el-button>
        <el-button type="primary" @click="submitCorr">提交更正</el-button>
      </template>
    </el-dialog>

    <!-- 退回 -->
    <el-dialog v-model="returnOpen" title="退回补充" width="480px">
      <el-input v-model="returnNote" type="textarea" :rows="3" maxlength="120" show-word-limit placeholder="必填：缺少哪些证据或信息" />
      <template #footer>
        <el-button @click="returnOpen = false">取消</el-button>
        <el-button type="primary" @click="doReturn">确认退回</el-button>
      </template>
    </el-dialog>

    <!-- 导出 -->
    <el-dialog v-model="exportOpen" title="批量导出" width="560px">
      <el-form label-width="104px">
        <el-form-item label="船舶">
          <el-select v-model="exp.shipId" style="width: 100%">
            <el-option label="全部船舶" value="" />
            <el-option v-for="s in shipOptions" :key="s.id" :label="s.name" :value="s.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="时间范围">
          <el-date-picker v-model="exp.range" type="daterange" value-format="YYYY-MM-DD" start-placeholder="开始" end-placeholder="结束" style="width: 100%" />
        </el-form-item>
        <el-form-item label="事件类别">
          <el-select v-model="exp.types" multiple collapse-tags style="width: 100%" placeholder="全部类别">
            <el-option v-for="t in EVENT_TYPES" :key="t.key" :label="t.label" :value="t.key" />
          </el-select>
        </el-form-item>
        <el-form-item label="附件授权">
          <el-checkbox v-model="exp.withAttachment">包含附件并按授权范围导出</el-checkbox>
        </el-form-item>
        <div class="exp-sum">
          <div>将导出 {{ expSummary.events }} 条履历（已归档 {{ expSummary.archived }} 条），附件 {{ expSummary.attachments }} 个。</div>
          <div class="exp-meta">船舶：{{ expSummary.shipping }} · 时间：{{ expSummary.range }} · 类别：{{ expSummary.types }}</div>
          <div class="exp-file">文件名：{{ expSummary.fileName }}</div>
        </div>
      </el-form>
      <template #footer>
        <el-button @click="exportOpen = false">取消</el-button>
        <el-button type="primary" @click="doExport">确认导出</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import {
  Close, Document, Download, EditPen, Link, Plus, Refresh, Search, TopRight, Upload
} from '@element-plus/icons-vue'
import {
  ARCHIVE_STATUS, EVENT_TYPES, SOURCES, UNITS, approveCorrection, archiveEvent, checkDuplicate,
  currentUser, defaultShipId, deviceOptions, eventOf, exportSummary, kpis, listShips,
  rejectCorrection, requestCorrection, reviewEvent, saveDraft, shipInfo,
  submitEvent, timelineOf
} from '../mock/lifecycle-ledger'

const route = useRoute()

const filters = reactive({ keyword: '', unit: '', type: '', range: null, source: '', archive: 'all' })
const shipKeyword = ref('')
const shipId = ref(defaultShipId())
const tab = ref('timeline')
const rev = ref(0)

const ships = computed(() => { rev.value; return listShips({}) })
const shipRows = computed(() => {
  rev.value
  return listShips({ keyword: shipKeyword.value })
})
const ship = computed(() => { rev.value; return shipInfo(shipId.value) })
const shipOptions = computed(() => ships.value.map((s) => ({ id: s.id, name: s.name, vesselNo: s.vesselNo })))

function query() {
  return {
    shipId: shipId.value,
    keyword: filters.keyword,
    unit: filters.unit,
    type: filters.type,
    from: filters.range ? filters.range[0] : '',
    to: filters.range ? filters.range[1] : '',
    source: filters.source,
    archive: filters.archive
  }
}

const events = computed(() => { rev.value; return timelineOf(shipId.value, query()) })
const kpi = computed(() => { rev.value; return kpis(shipId.value) })

function reload() {
  rev.value += 1
}

function onFilter() {
  reload()
}

function resetFilter() {
  filters.keyword = ''
  filters.unit = ''
  filters.type = ''
  filters.range = null
  filters.source = ''
  filters.archive = 'all'
  reload()
}

function pickShip(id) {
  shipId.value = id
  reload()
}

function openShipArchive() {
  ElMessage.success(`已打开「${ship.value.name}」船舶档案（工作船舶管理 · 船舶信息）`)
}

// ---------------- 详情 ----------------

const detailOpen = ref(false)
const detailId = ref('')
const detail = computed(() => { rev.value; return detailId.value ? eventOf(detailId.value) : null })

function openDetail(id) {
  detailId.value = id
  detailOpen.value = true
}

const versionTimeline = computed(() => {
  if (!detail.value) return []
  const rows = []
  const merged = []
  ;(detail.value.versions || []).forEach((v) => {
    const hit = merged.find((m) => m.version === v.version)
    if (hit) {
      hit.notes.push(v.note)
      hit.at = v.at
    } else {
      merged.push({ version: v.version, notes: [v.note], at: v.at, by: v.by })
    }
  })
  merged.forEach((m) => rows.push({
    key: 'v' + m.version, kind: 'v', tag: 'V' + m.version, text: m.notes.filter(Boolean).join(' → ') || '版本记录', at: m.at, by: m.by
  }))
  ;(detail.value.corrections || []).forEach((c, i) => rows.push({
    key: 'c' + i,
    kind: c.status === 'pending' ? 'pending' : c.status === 'applied' ? 'applied' : 'rejected',
    tag: c.status === 'pending' ? '更正待复核' : c.status === 'applied' ? '更正已生效' : '更正被驳回',
    text: `更正理由：${c.reason}；${c.fields.map((f) => `${f.label} ${f.from} → ${f.to}`).join('；')}` +
      (c.rejectNote ? `；驳回说明：${c.rejectNote}` : ''),
    at: c.at,
    by: c.by
  }))
  return rows.reverse()
})

function jumpSource() {
  if (!detail.value) return
  if (!detail.value.sourceAccessible) {
    ElMessage.warning('无权访问原始单据，不展示原单内容')
    return
  }
  ElMessage.success(`已跳转原始单据 ${detail.value.sourceNo}（${detail.value.sourceRecordId}）`)
}

function submitCurrent() {
  const d = detail.value
  if (!d) return
  submitEvent(d.id, { dupReason: d.dupReason || '' })
  ElMessage.success('已提交复核，等待机务主管确认')
  reload()
}

async function approveCurrent() {
  const d = detail.value
  if (!d) return
  reviewEvent(d.id, true)
  ElMessage.success('复核通过，可继续确认归档')
  reload()
}

function archiveCurrent() {
  const d = detail.value
  if (!d) return
  archiveEvent(d.id)
  ElMessage.success('已确认归档，旧版本仍可查')
  reload()
}

const returnOpen = ref(false)
const returnNote = ref('')

function openReturn() {
  returnNote.value = ''
  returnOpen.value = true
}

function doReturn() {
  if (!returnNote.value.trim()) {
    ElMessage.warning('请填写退回依据')
    return
  }
  reviewEvent(detail.value.id, false, returnNote.value.trim())
  returnOpen.value = false
  ElMessage.success('已退回补充，填写内容保留')
  reload()
}

// ---------------- 更正 ----------------

const corrOpen = ref(false)
const corrReason = ref('')
const corrForm = ref([])

function openCorrect() {
  const d = detail.value
  if (!d) return
  corrForm.value = [
    { key: 'title', label: '事件标题', from: d.title, to: d.title },
    { key: 'bizDate', label: '发生日期', from: d.bizDate, to: d.bizDate },
    { key: 'regNo', label: '来源文号', from: d.regNo || '', to: d.regNo || '' }
  ]
  corrReason.value = ''
  corrOpen.value = true
}

function submitCorr() {
  const res = requestCorrection(detail.value.id, corrForm.value, corrReason.value)
  if (res && res.error) {
    ElMessage.warning(res.error)
    return
  }
  corrOpen.value = false
  ElMessage.success('更正已提交，等待复核')
  reload()
}

function approveCorr() {
  approveCorrection(detail.value.id)
  ElMessage.success(`更正通过，已生成 V${detail.value.version}`)
  reload()
}

function rejectCorr() {
  rejectCorrection(detail.value.id, '更正值与原始档案不符')
  ElMessage.success('已驳回更正，保留原版本')
  reload()
}

function exportOne() {
  ElMessage.success(`已导出 ${detail.value.eventNo} 履历（含附件 ${detail.value.attachments.length} 个）`)
}

// ---------------- 新增履历 ----------------

const createOpen = ref(false)
const fileList = ref([])
const form = reactive({
  shipId: '', deviceId: '', type: 'maint', dateRange: null, regNo: '', unitName: '', summary: '',
  source: 'biz', handler: currentUser().name
})
const formDevices = computed(() => deviceOptions(form.shipId))

function openCreate() {
  form.shipId = shipId.value
  form.deviceId = ''
  form.type = 'maint'
  form.dateRange = null
  form.regNo = ''
  form.unitName = ship.value.unit
  form.summary = ''
  form.source = 'biz'
  fileList.value = []
  createOpen.value = true
}

function onFormShip(id) {
  form.unitName = (ships.value.find((s) => s.id === id) || {}).unit || ''
  form.deviceId = ''
}

function onFile(file, files) {
  fileList.value = files
}

function buildPayload(extra = {}) {
  if (!form.dateRange || !form.dateRange[0]) {
    ElMessage.warning('请选择发生日期')
    return null
  }
  const device = formDevices.value.find((d) => d.id === form.deviceId)
  const attachments = fileList.value.map((f) => ({ name: f.name, size: '本地文件', kind: '上传附件' }))
  return {
    shipId: form.shipId,
    deviceId: form.deviceId,
    deviceName: device ? device.name : '',
    type: form.type,
    title: form.summary.trim() ? (form.summary.trim().slice(0, 22) + (form.summary.trim().length > 22 ? '…' : '')) : `${typeLabel()} · ${device ? device.name : '整船'}`,
    bizDate: form.dateRange[0],
    dateRange: form.dateRange[1] ? `${form.dateRange[0]} ~ ${form.dateRange[1]}` : '',
    regNo: form.regNo,
    sourceNo: form.regNo,
    unitName: form.unitName || ship.value.unit,
    summary: form.summary,
    source: form.source,
    attachments,
    ...extra
  }
}

function typeLabel() {
  const t = EVENT_TYPES.find((x) => x.key === form.type)
  return t ? t.label : ''
}

const dupOpen = ref(false)
const dup = ref(null)
let pendingPayload = null

function saveDraftOnly() {
  const payload = buildPayload()
  if (!payload) return
  saveDraft(payload)
  createOpen.value = false
  ElMessage.success('已保存草稿，可稍后提交复核')
  reload()
}

function saveAndSubmit() {
  const payload = buildPayload()
  if (!payload) return
  const hit = checkDuplicate({ shipId: payload.shipId, regNo: form.regNo, sourceNo: form.regNo })
  if (hit) {
    pendingPayload = payload
    dup.value = hit
    dupOpen.value = true
    return
  }
  const ev = saveDraft(payload)
  submitEvent(ev.id)
  createOpen.value = false
  ElMessage.success('已提交复核，登记后可在时间轴查看')
  reload()
}

function viewDup() {
  dupOpen.value = false
  createOpen.value = false
  openDetail(dup.value.id)
}

function saveAsDup() {
  const payload = { ...pendingPayload, dupReason: dup.value.reason }
  const ev = saveDraft(payload)
  submitEvent(ev.id, { dupReason: dup.value.reason })
  dupOpen.value = false
  createOpen.value = false
  ElMessage.warning('已登记为「来源待确认」，等待复核')
  reload()
}

// ---------------- 导出 ----------------

const exportOpen = ref(false)
const exp = reactive({ shipId: '', range: null, types: [], withAttachment: true })
const expSummary = computed(() => exportSummary({
  shipId: exp.shipId,
  from: exp.range ? exp.range[0] : '',
  to: exp.range ? exp.range[1] : '',
  types: exp.types,
  withAttachment: exp.withAttachment
}))

function openExport() {
  exp.shipId = shipId.value
  exp.range = null
  exp.types = []
  exp.withAttachment = true
  exportOpen.value = true
}

function doExport() {
  ElMessage.success(`已开始导出 ${expSummary.value.fileName}`)
  exportOpen.value = false
}

onMounted(() => {
  const q = route.query.shipId
  if (q && ships.value.some((s) => s.id === q)) shipId.value = String(q)
  reload()
})
</script>

<style scoped>
.ll-page { padding-bottom: 20px; }
.crumb { font-size: 12px; color: #8a99ad; margin-bottom: 10px; }
.crumb span { margin: 0 4px; color: #c0c9d8; }
.head { display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: 12px; }
.head h3 { margin: 0; font-size: 20px; color: #1f2d3d; }
.head .sub { margin: 6px 0 0; font-size: 12px; color: #8a99ad; }
.filter-panel { padding: 14px 16px 2px; margin-bottom: 12px; }
.filter-panel :deep(.el-form-item) { margin-bottom: 12px; }

.ll-body { display: flex; gap: 12px; align-items: flex-start; }
.ship-pane { width: 250px; flex: 0 0 250px; padding: 12px 10px; }
.pane-title { display: flex; justify-content: space-between; font-size: 13px; font-weight: 600; color: #1f2d3d; margin-bottom: 10px; }
.pane-count { font-weight: 400; color: #8a99ad; font-size: 12px; }
.ship-search { margin-bottom: 8px; }
.ship-list { max-height: 560px; overflow: auto; }
.ship-item { padding: 9px 10px; border-radius: 8px; cursor: pointer; border: 1px solid transparent; }
.ship-item + .ship-item { margin-top: 4px; }
.ship-item:hover { background: #f5f8ff; }
.ship-item.active { background: #eef4ff; border-color: #b9d2ff; }
.si-top { display: flex; align-items: center; justify-content: space-between; gap: 6px; }
.si-name { font-size: 13px; color: #1f2d3d; font-weight: 600; }
.si-meta { font-size: 12px; color: #8a99ad; margin-top: 3px; }
.si-foot { display: flex; justify-content: space-between; font-size: 11px; color: #8a99ad; margin-top: 4px; }
.si-foot .warn { color: #e6a23c; }

.main-pane { flex: 1; min-width: 0; }
.ship-head { display: flex; justify-content: space-between; align-items: center; padding: 12px 16px; margin-bottom: 12px; }
.sh-title { display: flex; align-items: center; gap: 8px; }
.sh-title h4 { margin: 0; font-size: 16px; color: #1f2d3d; }
.sh-meta { display: flex; gap: 16px; font-size: 12px; color: #8a99ad; margin-top: 6px; }
.sh-r { display: flex; align-items: center; gap: 12px; }
.sh-state { font-size: 12px; display: flex; align-items: center; gap: 6px; color: #01b27b; }
.sh-state .dot { width: 7px; height: 7px; border-radius: 50%; background: #01b27b; }
.sh-state.open { color: #e6a23c; }
.sh-state.open .dot { background: #e6a23c; }

.list-panel { padding: 8px 16px 14px; }
.ll-tabs :deep(.el-tabs__header) { margin-bottom: 0; }
.tabs-extra { display: flex; justify-content: space-between; align-items: center; font-size: 12px; color: #8a99ad; padding: 8px 0 10px; border-bottom: 1px solid #eef2f8; }
.legend { display: flex; align-items: center; gap: 12px; }
.legend .lg { width: 8px; height: 8px; border-radius: 2px; display: inline-block; margin-right: 4px; }
.lg.biz { background: #2f7dfa; }
.lg.retro { background: #8a99ad; }
.lg.wait { background: #e6a23c; }

.timeline { padding: 12px 0 4px; }
.tl-row { display: flex; gap: 10px; }
.tl-date { width: 96px; flex: 0 0 96px; text-align: right; padding-top: 12px; }
.tl-date strong { display: block; font-size: 12px; color: #1f2d3d; font-variant-numeric: tabular-nums; }
.tl-date .prec { font-size: 11px; color: #e6a23c; }
.tl-axis { width: 16px; display: flex; flex-direction: column; align-items: center; padding-top: 14px; }
.tl-axis .dot { width: 9px; height: 9px; border-radius: 50%; }
.tl-axis .line { flex: 1; width: 1px; background: #e6ecf5; margin-top: 4px; min-height: 30px; }
.tl-card { flex: 1; border: 1px solid #eef2f8; border-radius: 8px; padding: 10px 12px 8px; margin-bottom: 10px; cursor: pointer; transition: box-shadow .15s, border-color .15s; }
.tl-card:hover { border-color: #b9d2ff; box-shadow: 0 4px 14px rgba(47, 125, 250, .08); }
.tc-top { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.tc-type { font-size: 11px; padding: 1px 7px; border-radius: 10px; border: 1px solid; }
.tc-title { font-size: 14px; font-weight: 600; color: #1f2d3d; }
.tc-ver { font-size: 11px; color: #8a99ad; }
.tc-meta { display: flex; flex-wrap: wrap; gap: 14px; font-size: 12px; color: #8a99ad; margin-top: 6px; }

.ledger-table :deep(.el-table__cell) { font-size: 12px; }
.cell-main { color: #1f2d3d; }
.cell-sub { color: #8a99ad; font-size: 11px; }
.type-chip { font-size: 12px; font-weight: 600; }

.empty-tip { text-align: center; color: #aab6c8; font-size: 12px; padding: 26px 0; }
.empty-tip.sm { padding: 10px 0; }

.d-wrap { padding: 4px 6px 6px; }
.d-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; }
.dh-top { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.dh-no { font-size: 12px; color: #8a99ad; }
.d-head h3 { margin: 8px 0 4px; font-size: 18px; color: #1f2d3d; }
.dh-meta { font-size: 12px; color: #8a99ad; }
.d-alert { margin-top: 12px; border-radius: 8px; padding: 10px 12px; font-size: 12px; line-height: 1.7; }
.d-alert strong { margin-right: 6px; }
.d-alert.warn { background: #fdf6ec; border: 1px solid #f8e3c0; color: #b88230; }
.d-alert.danger { background: #fef0f0; border: 1px solid #fbd2d2; color: #c45656; }
.d-grid { margin-top: 8px; }
.d-sec { border-top: 1px solid #eef2f8; padding: 14px 0 6px; }
.d-sec h5 { margin: 0 0 10px; font-size: 13px; color: #1f2d3d; }
.fact-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px 18px; }
.fact { display: flex; gap: 8px; font-size: 12px; }
.fact .fk { color: #8a99ad; flex: 0 0 84px; }
.fact .fv { color: #1f2d3d; }
.d-summary { font-size: 12px; color: #5a6b82; line-height: 1.8; margin: 12px 0 0; }
.src-row { display: flex; justify-content: space-between; align-items: center; border: 1px solid #eef2f8; border-radius: 8px; padding: 10px 12px; }
.src-row.muted { background: #fafbfd; }
.src-no { font-size: 13px; color: #1f2d3d; }
.src-path { font-size: 12px; color: #8a99ad; margin-top: 4px; }
.att-list { display: flex; flex-direction: column; gap: 6px; }
.att { display: flex; align-items: center; gap: 8px; font-size: 12px; color: #1f2d3d; }
.att-name { flex: 1; }
.att-size { color: #8a99ad; }
.ver-list { display: flex; flex-direction: column; gap: 8px; }
.ver-row { display: flex; gap: 10px; font-size: 12px; }
.ver-tag { flex: 0 0 84px; text-align: center; font-size: 11px; border-radius: 10px; padding: 1px 0; height: 20px; line-height: 18px; border: 1px solid; }
.ver-tag.v { color: #2f7dfa; border-color: #b9d2ff; background: #eef4ff; }
.ver-tag.applied { color: #01b27b; border-color: #b6e6d5; background: #edf9f4; }
.ver-tag.pending { color: #b88230; border-color: #f8e3c0; background: #fdf6ec; }
.ver-tag.rejected { color: #c45656; border-color: #fbd2d2; background: #fef0f0; }
.ver-text { color: #1f2d3d; }
.ver-meta { color: #8a99ad; margin-top: 2px; }
.d-foot { display: flex; justify-content: space-between; align-items: center; border-top: 1px solid #eef2f8; padding-top: 12px; margin-top: 6px; }
.df-left { font-size: 12px; color: #8a99ad; }

.dup-box .dup-title { margin: 0 0 8px; font-size: 13px; color: #1f2d3d; }
.dup-card { border: 1px solid #eef2f8; border-radius: 8px; padding: 10px 12px; font-size: 13px; color: #1f2d3d; }
.dup-meta { font-size: 12px; color: #8a99ad; margin-top: 4px; }
.dup-reason { font-size: 12px; color: #b88230; background: #fdf6ec; border-radius: 6px; padding: 8px 10px; margin-top: 10px; }

.corr-tip { font-size: 12px; color: #8a99ad; margin: 0 0 12px; }
.corr-table { border: 1px solid #eef2f8; border-radius: 8px; overflow: hidden; }
.corr-head, .corr-row { display: grid; grid-template-columns: 120px 1fr 1.2fr; gap: 10px; align-items: center; padding: 8px 12px; font-size: 12px; }
.corr-head { background: #f7f9fd; color: #8a99ad; }
.corr-row + .corr-row, .corr-head + .corr-row { border-top: 1px solid #eef2f8; }
.ck { color: #5a6b82; }
.cv { color: #1f2d3d; }
.corr-reason { margin-top: 14px; }

.exp-sum { margin-top: 6px; border: 1px solid #eef2f8; border-radius: 8px; padding: 12px; font-size: 12px; color: #1f2d3d; line-height: 1.8; }
.exp-meta { color: #8a99ad; }
.exp-file { color: #8a99ad; }
</style>
