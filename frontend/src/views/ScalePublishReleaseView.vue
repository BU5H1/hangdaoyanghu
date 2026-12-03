<template>
  <div class="page-wrap spr-page">
    <el-breadcrumb separator="›" class="crumb">
      <el-breadcrumb-item>航道养护尺度动态发布</el-breadcrumb-item>
      <el-breadcrumb-item>养护尺度动态发布</el-breadcrumb-item>
      <el-breadcrumb-item>养护尺度数据发布</el-breadcrumb-item>
    </el-breadcrumb>

    <div class="page-head">
      <div class="head-main">
        <h3>养护尺度数据发布</h3>
        <p class="sub">
          按「选取内容 → 选择渠道 → 确认发布」三步生成发布批次。批次引用已确认版本；渠道结果逐条记录请求、
          回执与更新时间，只有回执明确「已接收 / 展示成功」才算成功；超时须先核验原请求，确认失败才能重试该渠道。
        </p>
      </div>
      <div class="head-actions">
        <el-select v-model="role" size="small" style="width: 150px">
          <el-option v-for="r in RELEASE_ROLES" :key="r.value" :label="r.label" :value="r.value" />
        </el-select>
        <el-tag size="small" type="warning" effect="plain">{{ SAMPLE_TAG }}</el-tag>
        <el-button size="small" :disabled="!perms.canCreate" @click="openWizard('normal')">
          <el-icon><Plus /></el-icon>新建常态发布
        </el-button>
        <el-button size="small" type="danger" plain :disabled="!perms.canCreate" @click="openWizard('emergency')">
          <el-icon><Warning /></el-icon>新建应急发布
        </el-button>
      </div>
    </div>

    <div class="stat-strip">
      <div class="ss-item"><span class="ss-value">{{ stats.batches }}</span><span class="ss-unit">批</span><span class="ss-label">发布批次</span></div>
      <div class="ss-divider">｜</div>
      <div class="ss-item"><span class="ss-value">{{ stats.channels }}</span><span class="ss-unit">条</span><span class="ss-label">渠道投递</span></div>
      <div class="ss-note muted small">
        批次数与投递条数分开统计，不合并为「条」；渠道结果按渠道逐条计数。
      </div>
    </div>

    <div class="panel filter-panel">
      <el-form inline size="small" @submit.prevent>
        <el-form-item label="航段">
          <el-select v-model="filter.segmentId" clearable placeholder="全部航段" style="width: 172px">
            <el-option v-for="s in SEGMENTS" :key="s.id" :label="s.name" :value="s.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="批次类型">
          <el-select v-model="filter.type" clearable placeholder="全部类型" style="width: 118px">
            <el-option v-for="d in DICTS.batchType" :key="d.value" :label="d.label" :value="d.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="发布期间">
          <el-date-picker v-model="filter.range" type="daterange" value-format="x" size="small" start-placeholder="开始" end-placeholder="结束" unlink-panels style="width: 226px" />
        </el-form-item>
        <el-form-item label="渠道">
          <el-select v-model="filter.channel" clearable placeholder="全部渠道" style="width: 138px">
            <el-option v-for="c in PUBLISH_CHANNELS" :key="c.code" :label="c.name" :value="c.code" />
          </el-select>
        </el-form-item>
        <el-form-item label="投递状态">
          <el-select v-model="filter.delivery" clearable placeholder="全部" style="width: 122px">
            <el-option label="全部成功" value="ok" />
            <el-option label="有待核验" value="pending" />
            <el-option label="有失败" value="failed" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button size="small" @click="resetFilter">重置</el-button>
        </el-form-item>
      </el-form>
    </div>

    <div class="panel">
      <div class="panel-head">
        <div class="toolbar-title">发布批次</div>
        <span class="muted small">点击「渠道结果」展开逐渠道投递状态；重试与更正均关联原批次，不新建批次</span>
      </div>
      <el-table ref="batchTable" :data="filtered" size="small" row-key="id" style="width: 100%">
        <el-table-column type="expand">
          <template #default="{ row }">
            <div class="expand-box">
              <el-table :data="selectedChannels(row)" size="small" style="width: 100%">
                <el-table-column label="渠道" width="130">
                  <template #default="s">
                    <span>{{ channelName(s.row.code) }}</span>
                    <el-tag v-if="CHANNEL_MAP[s.row.code] && CHANNEL_MAP[s.row.code].kind === 'manual'" size="small" type="info" effect="plain" class="ml4">人工</el-tag>
                  </template>
                </el-table-column>
                <el-table-column label="发送状态" width="104">
                  <template #default="s">
                    <el-tag size="small" effect="plain" :type="tagType(dictTone('deliveryStatus', s.row.sendStatus))">
                      {{ dictLabel('deliveryStatus', s.row.sendStatus) }}
                    </el-tag>
                  </template>
                </el-table-column>
                <el-table-column label="回执号" width="132">
                  <template #default="s"><span class="small">{{ s.row.receiptNo || '—' }}</span></template>
                </el-table-column>
                <el-table-column label="回执含义" min-width="230">
                  <template #default="s"><span class="small">{{ s.row.meaning || '—' }}</span></template>
                </el-table-column>
                <el-table-column label="更新时间" width="140">
                  <template #default="s"><span class="small">{{ fmtDateTime(s.row.updateAt) }}</span></template>
                </el-table-column>
                <el-table-column label="操作" width="96">
                  <template #default="s">
                    <el-button link type="primary" size="small" @click="openDetail(row, s.row)">处理</el-button>
                  </template>
                </el-table-column>
              </el-table>
              <div class="expand-note muted small">
                渠道能力：{{ channelCapability(row) }}
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="id" label="批次号" width="142" />
        <el-table-column label="标题 / 版本" min-width="240">
          <template #default="{ row }">
            <div class="cell-title">{{ row.title }}</div>
            <div class="muted small">{{ resourceLabel(row.resourceCode) }} · {{ row.scaleVersion }} · {{ segmentName(row.segmentId) }}</div>
          </template>
        </el-table-column>
        <el-table-column label="类型" width="104">
          <template #default="{ row }">
            <el-tag size="small" effect="plain" :type="row.type === 'emergency' ? 'danger' : 'info'">
              {{ dictLabel('batchType', row.type) }}
            </el-tag>
            <div v-if="row.correctionOf" class="muted small">更正 {{ row.correctionOf }}</div>
            <div v-if="row.replacedBy" class="warn-text small">已被 {{ row.replacedBy }} 替代</div>
          </template>
        </el-table-column>
        <el-table-column label="适用期" width="188">
          <template #default="{ row }">
            <span class="small">{{ fmtDate(row.periodFrom) }} 至 {{ fmtDate(row.periodTo) }}</span>
            <div v-if="isExpired(row)" class="muted small">已到期（本系统已标失效）</div>
          </template>
        </el-table-column>
        <el-table-column label="渠道结果" width="140">
          <template #default="{ row }">
            <el-button link type="primary" size="small" @click="toggleExpand(row)">
              成功 {{ deliverySummary(row).ok }} ／ 待核验 {{ deliverySummary(row).pending }}
            </el-button>
            <div v-if="deliverySummary(row).failed" class="bad-text small">失败 {{ deliverySummary(row).failed }}</div>
          </template>
        </el-table-column>
        <el-table-column prop="operator" label="经办人" width="80" />
        <el-table-column label="操作" width="182" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" size="small" @click="openDetail(row)">详情</el-button>
            <el-button link size="small" :disabled="!perms.canCorrect || isExpired(row)" @click="openCorrection(row)">发起更正</el-button>
            <el-button link size="small" @click="openReport(row)">报告</el-button>
          </template>
        </el-table-column>
      </el-table>
      <div v-if="!filtered.length" class="muted small empty-hint">当前筛选条件下没有批次</div>
    </div>

    <!-- 三步向导 -->
    <el-dialog v-model="wizardVisible" :title="wiz.type === 'emergency' ? '新建应急发布' : '新建常态发布'" width="1080px" :close-on-click-modal="false">
      <el-steps :active="wizardStep" align-center class="wiz-steps">
        <el-step title="选取内容" description="引用已确认版本" />
        <el-step title="选择渠道与预览" description="按渠道校验必传字段" />
        <el-step title="确认发布" description="固定版本与生效时间" />
      </el-steps>

      <div v-show="wizardStep === 0" class="wiz-body">
        <el-form label-width="104px" size="small">
          <el-form-item label="尺度版本" required>
            <el-select v-model="wiz.versionId" filterable placeholder="只能引用已确认（现行）版本" style="width: 100%" @change="onPickVersion">
              <el-option v-for="v in effectiveVersions" :key="v.id" :label="resourceLabel(v.resourceCode) + ' · ' + v.version + ' · ' + typeLabel(v.type)" :value="v.id" />
            </el-select>
          </el-form-item>
        </el-form>
        <div v-if="wiz.scale" class="content-preview">
          <div class="cp-title">已带出的发布内容（只读，来自已确认版本）</div>
          <div class="cp-grid">
            <div><span class="k">航段</span><span class="v">{{ segmentName(wiz.scale.segmentId) }}</span></div>
            <div><span class="k">尺度类型</span><span class="v">{{ typeLabel(wiz.scale.type) }}</span></div>
            <div><span class="k">数值</span><span class="v">{{ scaleValueText(wiz.scale) }}</span></div>
            <div><span class="k">单位 / 基准</span><span class="v">{{ wiz.scale.indicators[0] ? wiz.scale.indicators[0].unit + ' / ' + wiz.scale.indicators[0].datum : '—' }}</span></div>
            <div><span class="k">有效期</span><span class="v">{{ fmtDate(wiz.scale.validFrom) }} 至 {{ fmtDate(wiz.scale.validTo) }}</span></div>
            <div><span class="k">通航限制</span><span class="v">{{ limitText(wiz.scale) }}</span></div>
          </div>
        </div>

        <template v-if="wiz.type === 'emergency'">
          <el-alert type="warning" :closable="false" show-icon class="wiz-alert" title="应急发布须补充发布原因并关联异常记录" />
          <el-form label-width="104px" size="small">
            <el-form-item label="关联异常" required>
              <el-select v-model="wiz.anomalyId" filterable placeholder="选择异常记录" style="width: 100%">
                <el-option v-for="a in ANOMALIES" :key="a.id" :label="a.id + ' · ' + segmentName(a.segmentId) + ' · ' + a.indicator" :value="a.id" />
              </el-select>
            </el-form-item>
            <el-form-item label="发布原因" required>
              <el-input v-model="wiz.reason" type="textarea" :rows="3" placeholder="写明触发原因、现场核实结论与影响范围" />
            </el-form-item>
          </el-form>
        </template>
      </div>

      <div v-show="wizardStep === 1" class="wiz-body">
        <div class="channel-pick">
          <el-checkbox-group v-model="wiz.channels">
            <div v-for="c in PUBLISH_CHANNELS" :key="c.code" class="channel-card">
              <el-checkbox :value="c.code">
                <span class="cc-name">{{ c.name }}</span>
              </el-checkbox>
              <div class="cc-meta muted small">
                受众：{{ c.audience }}<span v-if="c.kind === 'manual'"> · 人工投放</span><span v-if="!c.autoOffline"> · 不支持自动下线</span>
              </div>
              <div class="cc-desc muted small">{{ c.desc }}</div>
            </div>
          </el-checkbox-group>
        </div>

        <div v-if="wiz.channels.length && wiz.scale" class="preview-panel">
          <div class="pp-title">渠道预览</div>
          <div v-for="code in wiz.channels" :key="code" class="pv-box">
            <div class="pv-head">
              <span class="pv-name">{{ channelName(code) }}</span>
              <el-tag v-if="channelOverflow(code)" size="small" type="warning" effect="plain">内容超出渠道限制</el-tag>
              <el-tag v-else size="small" type="success" effect="plain">格式校验通过</el-tag>
            </div>

            <div v-if="code === 'haieban'" class="pv-haieban">
              <div class="pv-sub">服务事项字段映射结果</div>
              <table class="mini-table">
                <thead><tr><th>源字段</th><th>目标字段</th><th>值</th></tr></thead>
                <tbody>
                  <tr><td>航段</td><td>segment_name</td><td>{{ segmentName(wiz.scale.segmentId) }}</td></tr>
                  <tr><td>尺度类型</td><td>scale_type</td><td>{{ typeLabel(wiz.scale.type) }}</td></tr>
                  <tr><td>数值</td><td>scale_value</td><td>{{ wiz.scale.indicators[0] ? wiz.scale.indicators[0].value : '—' }}</td></tr>
                  <tr><td>基准</td><td>vertical_datum</td><td>{{ wiz.scale.indicators[0] ? wiz.scale.indicators[0].datum : '—' }}</td></tr>
                  <tr><td>有效期</td><td>effective_period</td><td>{{ fmtDate(wiz.scale.validFrom) }} 至 {{ fmtDate(wiz.scale.validTo) }}</td></tr>
                </tbody>
              </table>
            </div>

            <div v-else-if="code === 'website'">
              <div class="pv-sub">网站公告预览</div>
              <div class="web-preview">{{ officialText() }}</div>
            </div>

            <div v-else-if="code === 'board'">
              <div class="pv-sub">公告牌分屏预览（每行 {{ BOARD_LINE_CHARS }} 个汉字，最多 {{ BOARD_MAX_LINES }} 行）</div>
              <div class="board-preview">
                <div v-for="(l, i) in boardPreview" :key="i" class="board-line" :class="{ over: l.over }">
                  <span class="bl-text">{{ l.text }}</span>
                  <span class="bl-count">{{ l.chars }} 字</span>
                </div>
              </div>
              <div v-if="boardOverflow" class="warn-text small">
                第 {{ boardOverflowLines }} 行超出 {{ BOARD_LINE_CHARS }} 字，现场屏会截断；请精简文案后再投放。
              </div>
            </div>

            <div v-else-if="code === 'shipnav'">
              <div class="pv-sub">船端结构化字段</div>
              <table class="mini-table">
                <tbody>
                  <tr><th>segment_code</th><td>{{ segmentCode(wiz.scale.segmentId) }}</td></tr>
                  <tr><th>scale_value</th><td>{{ wiz.scale.indicators[0] ? wiz.scale.indicators[0].value + ' ' + wiz.scale.indicators[0].unit : '—' }}</td></tr>
                  <tr><th>effective_from / to</th><td>{{ fmtDate(wiz.scale.validFrom) }} / {{ fmtDate(wiz.scale.validTo) }}</td></tr>
                  <tr><th>geometry</th><td>{{ coordsText() }}</td></tr>
                </tbody>
              </table>
            </div>

            <div v-else-if="code === 'miniapp'">
              <div class="pv-sub">小程序推送卡片</div>
              <div class="app-card">
                <div class="ac-title">{{ segmentName(wiz.scale.segmentId) }} {{ typeLabel(wiz.scale.type) }}</div>
                <div class="ac-body">{{ shortText(officialText(), 300) }}</div>
              </div>
            </div>

            <div v-else>
              <div class="pv-sub">社交媒体文案</div>
              <div class="social-preview">{{ shortText(officialText(), 240) }}</div>
            </div>
          </div>
        </div>

        <div v-if="issues.length" class="issue-box">
          <div class="ib-title">渠道必传缺失（{{ issues.length }} 项）</div>
          <div v-for="(it, i) in issues" :key="i" class="issue-row">
            <el-tag size="small" type="danger" effect="plain">{{ it.channelName }}</el-tag>
            <span class="issue-field">缺少必传字段：{{ it.fieldLabel }}</span>
            <el-button v-if="it.field === 'limitText'" link type="primary" size="small" @click="supplementVisible = true">补充限制说明</el-button>
            <el-button v-if="it.field === 'coords'" link type="primary" size="small" @click="removeChannel(it.channel)">移出该渠道</el-button>
            <span v-if="it.field !== 'limitText' && it.field !== 'coords'" class="muted small">请在页面1资源目录补正字段后重新引用</span>
          </div>
          <div v-if="wiz.limitSupplement" class="muted small">已补充限制说明：{{ wiz.limitSupplement }}</div>
        </div>
      </div>

      <div v-show="wizardStep === 2" class="wiz-body">
        <div class="cp-title">发布确认</div>
        <table class="confirm-table">
          <thead><tr><th>渠道</th><th>受众</th><th>引用版本</th><th>生效时间</th><th>校验状态</th></tr></thead>
          <tbody>
            <tr v-for="code in wiz.channels" :key="code">
              <td>{{ channelName(code) }}</td>
              <td>{{ CHANNEL_MAP[code].audience }}</td>
              <td>{{ wiz.scale ? wiz.scale.version : '—' }}</td>
              <td>{{ fmtDateTime(wiz.effectiveAt) }}</td>
              <td>
                <span v-if="channelIssueOf(code).length" class="bad-text small">{{ channelIssueOf(code).map((x) => x.fieldLabel).join('、') }} 缺失</span>
                <span v-else class="ok-text small">通过</span>
              </td>
            </tr>
          </tbody>
        </table>
        <div class="confirm-meta">
          <div><span class="k">航段 / 类型</span><span class="v">{{ wiz.scale ? segmentName(wiz.scale.segmentId) + ' · ' + typeLabel(wiz.scale.type) : '—' }}</span></div>
          <div><span class="k">发布类型</span><span class="v">{{ dictLabel('batchType', wiz.type) }}</span></div>
          <div><span class="k">生效时间</span><span class="v">{{ fmtDateTime(wiz.effectiveAt) }}</span></div>
          <div v-if="wiz.type === 'emergency'"><span class="k">关联异常</span><span class="v">{{ wiz.anomalyId }}</span></div>
          <div v-if="wiz.type === 'emergency'" class="span2"><span class="k">发布原因</span><span class="v">{{ wiz.reason }}</span></div>
        </div>
        <el-alert v-if="issues.length" type="error" :closable="false" show-icon :title="'仍有 ' + issues.length + ' 项必传字段缺失，处理后才能发布'" />
        <el-alert v-else type="success" :closable="false" show-icon title="渠道必传字段校验通过，可以发布" />
      </div>

      <template #footer>
        <span class="muted small wiz-hint">发布后生成批次与逐渠道请求，不在此处填写结果</span>
        <div class="grow"></div>
        <el-button size="small" @click="wizardVisible = false">取消</el-button>
        <el-button v-if="wizardStep > 0" size="small" @click="wizardStep -= 1">上一步</el-button>
        <el-button v-if="wizardStep < 2" size="small" type="primary" @click="nextStep">下一步</el-button>
        <el-button v-else size="small" type="primary" :disabled="!!issues.length || !wiz.channels.length" @click="submitPublish">发布</el-button>
      </template>
    </el-dialog>

    <!-- 补正限制说明 -->
    <el-dialog v-model="supplementVisible" title="补充通航限制说明" width="440px">
      <el-form label-width="104px" size="small">
        <el-form-item label="限制说明">
          <el-input v-model="wiz.limitSupplement" placeholder="如：限制吃水 9.2 m，夜间单行" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button size="small" @click="supplementVisible = false">取消</el-button>
        <el-button size="small" type="primary" @click="supplementVisible = false">确定</el-button>
      </template>
    </el-dialog>

    <!-- 批次详情 -->
    <el-drawer v-model="detailVisible" title="发布批次详情" size="900px">
      <template v-if="batch">
        <div class="detail-head">
          <div class="dh-top">
            <span class="dh-id">{{ batch.id }}</span>
            <el-tag size="small" effect="plain" :type="batch.type === 'emergency' ? 'danger' : 'info'">{{ dictLabel('batchType', batch.type) }}</el-tag>
            <el-tag v-if="isExpired(batch)" size="small" type="info" effect="plain">已失效</el-tag>
            <el-tag v-if="batch.replacedBy" size="small" type="warning" effect="plain">已被 {{ batch.replacedBy }} 替代</el-tag>
          </div>
          <div class="dh-title">{{ batch.title }}</div>
          <div class="dh-grid">
            <div><span class="k">引用版本</span><span class="v">{{ batch.scaleVersion }}</span></div>
            <div><span class="k">适用期</span><span class="v">{{ fmtDate(batch.periodFrom) }} 至 {{ fmtDate(batch.periodTo) }}</span></div>
            <div><span class="k">生效时间</span><span class="v">{{ fmtDateTime(batch.effectiveAt) }}</span></div>
            <div><span class="k">发布人</span><span class="v">{{ batch.operator }}</span></div>
            <div v-if="batch.correctionOf"><span class="k">关联原批次</span><span class="v">{{ batch.correctionOf }}</span></div>
            <div v-if="batch.replacedBy"><span class="k">替代版本</span><span class="v">{{ batch.replacedBy }}</span></div>
            <div v-if="batch.anomalyId"><span class="k">关联异常</span><span class="v">{{ batch.anomalyId }}</span></div>
            <div v-if="batch.reason" class="span2"><span class="k">发布原因</span><span class="v">{{ batch.reason }}</span></div>
          </div>
        </div>

        <div class="sec-title">渠道投递明细（逐渠道留痕）</div>
        <el-table :data="selectedChannels(batch)" size="small" style="width: 100%">
          <el-table-column label="渠道" width="118">
            <template #default="{ row }">
              <span>{{ channelName(row.code) }}</span>
              <div class="muted small">{{ CHANNEL_MAP[row.code] && CHANNEL_MAP[row.code].kind === 'manual' ? '人工渠道' : '系统渠道' }}</div>
            </template>
          </el-table-column>
          <el-table-column label="请求时间" width="140">
            <template #default="{ row }"><span class="small">{{ fmtDateTime(row.requestAt) }}</span></template>
          </el-table-column>
          <el-table-column label="发送状态" width="96">
            <template #default="{ row }">
              <el-tag size="small" effect="plain" :type="tagType(dictTone('deliveryStatus', row.sendStatus))">
                {{ dictLabel('deliveryStatus', row.sendStatus) }}
              </el-tag>
              <div v-if="row.attempts > 1" class="muted small">第 {{ row.attempts }} 次</div>
            </template>
          </el-table-column>
          <el-table-column label="回执号" width="126">
            <template #default="{ row }"><span class="small">{{ row.receiptNo || '—' }}</span></template>
          </el-table-column>
          <el-table-column label="回执含义" min-width="196">
            <template #default="{ row }">
              <span class="small">{{ row.meaning || '—' }}</span>
              <div v-if="row.verified && row.verified !== 'pending'" class="muted small">核验结论：{{ row.verified === 'failed' ? '确认失败' : '已接收' }}{{ row.verifyNo ? '（' + row.verifyNo + '）' : '' }}</div>
            </template>
          </el-table-column>
          <el-table-column label="更新时间" width="138">
            <template #default="{ row }"><span class="small">{{ fmtDateTime(row.updateAt) }}</span></template>
          </el-table-column>
          <el-table-column label="下一步" width="196" fixed="right">
            <template #default="{ row }">
              <el-button v-if="canVerify(row)" link type="primary" size="small" @click="openVerify(row)">核验结果</el-button>
              <el-button v-if="canRetry(row)" link type="danger" size="small" :disabled="!perms.canRetry" @click="openRetry(row)">重试该渠道</el-button>
              <el-button v-if="canEvidence(row)" link size="small" :disabled="!perms.canRetry" @click="openEvidence(row)">登记投放凭证</el-button>
              <span v-if="!canVerify(row) && !canRetry(row) && !canEvidence(row)" class="muted small">—</span>
            </template>
          </el-table-column>
        </el-table>

        <div class="sec-title">到期与渠道下线跟踪</div>
        <div class="offline-box">
          <div v-for="o in offlineTracking(batch)" :key="o.code" class="offline-row">
            <span class="or-name">{{ o.name }}</span>
            <span class="small" :class="o.auto ? 'ok-text' : 'warn-text'">{{ o.text }}</span>
          </div>
          <div v-if="isExpired(batch)" class="muted small offline-note">
            批次适用期已结束：本系统已标记失效；不支持自动下线的渠道仍显示「人工处理 / 待跟踪」，须线下确认后登记。
          </div>
        </div>

        <div class="sec-title">留痕与补办记录</div>
        <el-timeline class="mini-timeline">
          <el-timeline-item v-for="(l, i) in batchLog" :key="i" :timestamp="fmtDateTime(l.at) + ' · ' + l.by">
            <span class="small">{{ l.text }}</span>
          </el-timeline-item>
        </el-timeline>
      </template>
    </el-drawer>

    <!-- 核验结果 -->
    <el-dialog v-model="verifyVisible" title="核验渠道结果" width="520px">
      <el-form v-if="verifyTarget" label-width="96px" size="small">
        <el-form-item label="渠道">{{ channelName(verifyTarget.code) }}</el-form-item>
        <el-form-item label="原请求">{{ fmtDateTime(verifyTarget.requestAt) }} · {{ verifyTarget.attempts || 1 }} 次</el-form-item>
        <el-form-item label="核验方式">
          <span class="muted small">按原请求回执号向渠道查询，不使用本地状态推断</span>
        </el-form-item>
        <el-form-item label="核验结论" required>
          <el-radio-group v-model="verifyForm.result">
            <el-radio value="received">已接收 / 已展示</el-radio>
            <el-radio value="pending">仍待确认</el-radio>
            <el-radio value="failed">确认失败</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="回执号">
          <el-input v-model="verifyForm.no" placeholder="核验返回的回执号（可空）" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button size="small" @click="verifyVisible = false">取消</el-button>
        <el-button size="small" type="primary" @click="submitVerify">保存核验</el-button>
      </template>
    </el-dialog>

    <!-- 重试确认 -->
    <el-dialog v-model="retryVisible" title="确认重试该渠道" width="520px">
      <div v-if="retryTarget" class="retry-box">
        <div class="rb-line">渠道：{{ channelName(retryTarget.code) }}</div>
        <div class="rb-line">原批次：{{ batch.id }}（不新建批次）</div>
        <div class="rb-line">数据包版本：{{ batch.scaleVersion }}</div>
        <div class="rb-line">原请求时间：{{ fmtDateTime(retryTarget.requestAt) }}</div>
        <div class="rb-line">已核验回执号：{{ retryTarget.verifyNo || retryTarget.receiptNo || '—' }}</div>
        <div class="rb-line">目标：仅重试该渠道，其他渠道结果不变</div>
      </div>
      <template #footer>
        <el-button size="small" @click="retryVisible = false">取消</el-button>
        <el-button size="small" type="primary" @click="submitRetry">确认重试</el-button>
      </template>
    </el-dialog>

    <!-- 投放凭证 -->
    <el-dialog v-model="evidenceVisible" title="登记投放凭证（人工渠道）" width="500px">
      <el-form label-width="96px" size="small">
        <el-form-item label="渠道">{{ evidenceTarget ? channelName(evidenceTarget.code) : '' }}</el-form-item>
        <el-form-item label="凭证编号" required><el-input v-model="evidenceForm.no" placeholder="如 PZ-20261203-01" /></el-form-item>
        <el-form-item label="投放时间" required><el-date-picker v-model="evidenceForm.at" type="datetime" value-format="x" style="width: 100%" /></el-form-item>
        <el-form-item label="现场说明"><el-input v-model="evidenceForm.note" type="textarea" :rows="2" placeholder="如：已投放 2 块屏，现场照片 2 张" /></el-form-item>
      </el-form>
      <template #footer>
        <el-button size="small" @click="evidenceVisible = false">取消</el-button>
        <el-button size="small" type="primary" @click="submitEvidence">保存凭证</el-button>
      </template>
    </el-dialog>

    <!-- 发起更正 -->
    <el-dialog v-model="correctionVisible" title="发起更正发布" width="720px">
      <el-form v-if="correctionOf" label-width="104px" size="small">
        <el-form-item label="原批次">{{ correctionOf.id }} · {{ correctionOf.title }}</el-form-item>
        <el-form-item label="新版本" required>
          <el-select v-model="correctionForm.versionId" placeholder="选择已确认的新版本" style="width: 100%" @change="onCorrectionVersion">
            <el-option v-for="v in correctionVersions" :key="v.id" :label="v.version + '（' + fmtDate(v.validFrom) + ' 起）'" :value="v.id" />
          </el-select>
        </el-form-item>
        <el-form-item v-if="correctionScale" label="新旧差异">
          <table class="mini-table diff-table">
            <thead><tr><th>指标</th><th>原值</th><th>新值</th></tr></thead>
            <tbody>
              <tr v-for="r in correctionDiff" :key="r.name">
                <td>{{ r.name }}</td>
                <td>{{ r.before ? r.before.value + ' ' + r.before.unit : '—' }}</td>
                <td :class="{ 'diff-new': r.kind === 'changed' || r.kind === 'added' }">{{ r.after ? r.after.value + ' ' + r.after.unit : '删除' }}</td>
              </tr>
            </tbody>
          </table>
        </el-form-item>
        <el-form-item label="生效时间" required><el-date-picker v-model="correctionForm.effectiveAt" type="datetime" value-format="x" style="width: 100%" /></el-form-item>
        <el-form-item label="受影响渠道">
          <el-checkbox-group v-model="correctionForm.channels">
            <el-checkbox v-for="c in selectedChannels(correctionOf)" :key="c.code" :value="c.code" :label="channelName(c.code)" />
          </el-checkbox-group>
        </el-form-item>
        <el-form-item label="更正说明" required><el-input v-model="correctionForm.note" type="textarea" :rows="2" placeholder="写明更正原因与影响范围" /></el-form-item>
      </el-form>
      <el-alert type="warning" :closable="false" show-icon class="wiz-alert" title="更正批次生成后须在页面1完成版本审核，审核通过才能发布" />
      <template #footer>
        <el-button size="small" @click="correctionVisible = false">取消</el-button>
        <el-button size="small" type="primary" @click="submitCorrection">生成更正批次</el-button>
      </template>
    </el-dialog>

    <!-- 发布报告 -->
    <el-dialog v-model="reportVisible" title="发布报告（当时快照）" width="760px">
      <template v-if="report">
        <div class="rp-head">
          <div class="rp-title">{{ report.title }}</div>
          <div class="muted small">{{ report.batchId }} · {{ report.type }} · {{ report.version }} · 固化于 {{ fmtDateTime(report.frozenAt) }}</div>
          <div class="rp-summary">{{ report.summary }}</div>
        </div>
        <el-table :data="report.rows" size="small" style="width: 100%">
          <el-table-column prop="channel" label="渠道" width="120" />
          <el-table-column prop="status" label="结果" width="110" />
          <el-table-column prop="receiptNo" label="回执号" width="130" />
          <el-table-column prop="meaning" label="回执含义" min-width="200" />
          <el-table-column label="时间" width="140">
            <template #default="{ row }"><span class="small">{{ fmtDateTime(row.at) }}</span></template>
          </el-table-column>
        </el-table>
        <div class="rp-note muted small">{{ report.note }}</div>
      </template>
      <template #footer>
        <el-button size="small" @click="reportVisible = false">关闭</el-button>
        <el-button size="small" type="primary" @click="exportReport">导出报告</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import {
  SAMPLE_TAG, SEGMENTS, SEGMENT_MAP, PUBLISH_CHANNELS, CHANNEL_MAP, ANOMALIES, DICTS, RELEASE_ROLES,
  SCALE_VERSIONS, PUBLISH_BATCHES, RESOURCES, resourceLabel, resourceOf, segmentName, segmentCode,
  typeLabel, dictLabel, dictTone, fmtDate, fmtDateTime, deliverySummary, deliveryTotals, selectedChannels,
  channelIssues, boardLines, releaseReport, offlineTracking, channelName, publishStats,
  BOARD_LINE_CHARS, BOARD_MAX_LINES, compareRows
} from '../mock/scale-publish'

const route = useRoute()
const role = ref('publisher')
const perms = computed(() => RELEASE_ROLES.find((r) => r.value === role.value) || RELEASE_ROLES[0])
const tagType = (tone) => ({ success: 'success', warning: 'warning', danger: 'danger', primary: 'primary', info: 'info', mute: 'info' }[tone] || 'info')

const batches = ref(PUBLISH_BATCHES)
const versions = ref(SCALE_VERSIONS)
const effectiveVersions = computed(() => versions.value.filter((v) => v.status === 'effective'))

const filter = ref({ segmentId: '', type: '', range: [], channel: '', delivery: '' })
const today = new Date().setHours(0, 0, 0, 0)
function isExpired(b) { return b.periodTo < today }
function batchStatusKey(b) {
  const s = deliverySummary(b)
  if (s.failed) return 'failed'
  if (s.pending) return 'pending'
  return 'ok'
}
const filtered = computed(() => batches.value.filter((b) => {
  const f = filter.value
  if (f.segmentId && b.segmentId !== f.segmentId) return false
  if (f.type && b.type !== f.type) return false
  if (f.range && f.range.length === 2 && (b.createdAt < Number(f.range[0]) || b.createdAt > Number(f.range[1]) + 86399999)) return false
  if (f.channel && !selectedChannels(b).some((c) => c.code === f.channel)) return false
  if (f.delivery && batchStatusKey(b) !== f.delivery) return false
  return true
}))
const stats = computed(() => deliveryTotals(filtered.value))
function resetFilter() { filter.value = { segmentId: '', type: '', range: [], channel: '', delivery: '' } }

const batchTable = ref(null)
function toggleExpand(row) { if (batchTable.value) batchTable.value.toggleRowExpansion(row) }
function channelCapability(b) {
  return selectedChannels(b).map((c) => channelName(c.code) + (CHANNEL_MAP[c.code] && CHANNEL_MAP[c.code].autoOffline ? '（可自动下线）' : '（人工下线）')).join('；')
}
function limitText(scale) {
  if (!scale) return '无'
  if (scale.limit && scale.limit.maxDraft) return '限制吃水 ' + scale.limit.maxDraft + ' m，限制航宽 ' + scale.limit.maxWidth + ' m'
  return '无'
}
function scaleValueText(scale) {
  if (!scale || !scale.indicators.length) return '—'
  return scale.indicators.map((r) => r.indicator + ' ' + r.value + ' ' + r.unit).join('；')
}

// ---------- 向导 ----------
const wizardVisible = ref(false)
const wizardStep = ref(0)
const wiz = ref({ type: 'normal', versionId: '', scale: null, channels: [], reason: '', anomalyId: '', effectiveAt: Date.now() + 86400000, limitSupplement: '' })
const supplementVisible = ref(false)

function openWizard(type) {
  wiz.value = { type: type, versionId: '', scale: null, channels: ['haieban', 'website'], reason: '', anomalyId: '', effectiveAt: Date.now() + 86400000, limitSupplement: '' }
  wizardStep.value = 0
  wizardVisible.value = true
  // 默认带出第一个可发布版本，避免首屏空白、用户以为弹窗没加载出来。
  if (effectiveVersions.value.length) {
    wiz.value.versionId = effectiveVersions.value[0].id
    onPickVersion(effectiveVersions.value[0].id)
  }
}
function onPickVersion(id) {
  const v = versions.value.find((x) => x.id === id) || null
  wiz.value.scale = v
  if (v) {
    const start = new Date(v.validFrom)
    start.setHours(0, 0, 0, 0)
    wiz.value.effectiveAt = Math.max(Date.now(), start.getTime())
  }
}
const issues = computed(() => {
  if (!wiz.value.scale) return []
  return channelIssues(wiz.value.scale, resourceOf(wiz.value.scale.resourceCode), wiz.value.channels)
    .filter((it) => !(it.field === 'limitText' && wiz.value.limitSupplement.trim()))
})
function channelIssueOf(code) { return issues.value.filter((i) => i.channel === code) }
function removeChannel(code) {
  wiz.value.channels = wiz.value.channels.filter((c) => c !== code)
  ElMessage.info('已移出该渠道，其他渠道保留')
}
function boardPreview() { return wiz.value.scale ? boardLines(wiz.value.scale, resourceOf(wiz.value.scale.resourceCode)) : [] }
const boardOverflow = computed(() => boardPreview().some((l) => l.over))
const boardOverflowLines = computed(() => boardPreview().filter((l) => l.over).map((l, i) => i + 1).join('、'))
function channelOverflow(code) { return code === 'board' && boardOverflow.value }
function officialText() {
  const s = wiz.value.scale
  if (!s) return ''
  const ind = s.indicators[0] || {}
  return '【航道通告】' + segmentName(s.segmentId) + ' ' + typeLabel(s.type) + '：' + (ind.indicator || '水深') + ' ' + ind.value + ' ' + ind.unit +
    '（基准：' + ind.datum + '），有效期 ' + fmtDate(s.validFrom) + ' 至 ' + fmtDate(s.validTo) + '。请过往船舶注意航行安全，按现场航标指示通行。'
}
function coordsText() {
  const res = wiz.value.scale ? resourceOf(wiz.value.scale.resourceCode) : null
  if (!res || !res.spacePath) return '未配置（船舶导航渠道不可选）'
  return '折线 ' + res.spacePath.length + ' 点（WGS-84）'
}
function shortText(t, n) { return Array.from(t).length > n ? Array.from(t).slice(0, n).join('') + '…' : t }
function nextStep() {
  if (wizardStep.value === 0) {
    if (!wiz.value.scale) { ElMessage.warning('请选择已确认的尺度版本'); return }
    if (wiz.value.type === 'emergency') {
      if (!wiz.value.anomalyId) { ElMessage.warning('应急发布须关联异常记录'); return }
      if (wiz.value.reason.trim().length < 6) { ElMessage.warning('请填写不少于 6 个字的发布原因'); return }
    }
  }
  if (wizardStep.value === 1 && !wiz.value.channels.length) { ElMessage.warning('至少选择一个发布渠道'); return }
  wizardStep.value += 1
}
function submitPublish() {
  if (!wiz.value.scale || issues.value.length) return
  const s = wiz.value.scale
  const d = new Date()
  const seq = String(batches.value.length + 1).padStart(3, '0')
  const id = 'PB-' + d.getFullYear() + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0') + '-' + seq
  const rows = PUBLISH_CHANNELS.map((c) => {
    if (wiz.value.channels.indexOf(c.code) < 0) return { code: c.code, requestAt: 0, sendStatus: 'queued', receiptNo: '', meaning: '未选择该渠道', updateAt: 0, attempts: 1 }
    const base = { code: c.code, requestAt: Date.now(), attempts: 1, receiptNo: '', updateAt: Date.now() }
    if (c.code === 'haieban') return Object.assign(base, { sendStatus: 'received', receiptNo: 'HYB-R-' + Math.floor(90000 + Math.random() * 9999), meaning: '已接收并发布', applicationNo: 'HYB-' + id })
    if (c.code === 'website') return Object.assign(base, { sendStatus: 'shown', receiptNo: 'WEB-R-' + Math.floor(55000 + Math.random() * 9999), meaning: '页面已展示' })
    if (c.code === 'shipnav') return Object.assign(base, { sendStatus: 'accepted', receiptNo: 'NAV-R-' + Math.floor(30000 + Math.random() * 9999), meaning: '已受理，待船端拉取' })
    if (c.code === 'miniapp') return Object.assign(base, { sendStatus: 'shown', receiptNo: 'WX-R-' + Math.floor(77000 + Math.random() * 999), meaning: '推送卡片已展示' })
    return Object.assign(base, { sendStatus: 'manual', meaning: '待登记投放凭证' })
  })
  const batch = {
    id: id, title: wiz.value.title || (segmentName(s.segmentId) + typeLabel(s.type) + (wiz.value.limitSupplement ? '（含限制说明）' : '')),
    type: wiz.value.type, resourceCode: s.resourceCode, scaleVersion: s.version, segmentId: s.segmentId,
    periodFrom: s.validFrom, periodTo: s.validTo, effectiveAt: wiz.value.effectiveAt,
    operator: perms.value.label, reviewer: '周文彬', createdAt: Date.now(), status: 'published',
    reason: wiz.value.reason, anomalyId: wiz.value.anomalyId, correctionOf: '', replacedBy: '', autoOffline: true,
    channels: rows, limitSupplement: wiz.value.limitSupplement, logs: []
  }
  batch.logs = [{ at: Date.now(), by: batch.operator, text: '批次生成并发布至 ' + wiz.value.channels.length + ' 个渠道（引用版本 ' + s.version + '）' }]
  batches.value.unshift(batch)
  wizardVisible.value = false
  ElMessage.success('已发布批次 ' + id + '，投递 ' + rows.filter((r) => r.sendStatus !== 'queued').length + ' 个渠道')
  openDetail(batch)
}

// ---------- 详情 ----------
const detailVisible = ref(false)
const batch = ref(null)
function openDetail(b, channel) {
  batch.value = b
  detailVisible.value = true
  if (channel) ElMessage.info('已定位到渠道：' + channelName(channel.code))
}
const batchLog = computed(() => {
  const b = batch.value
  if (!b) return []
  const rows = (b.logs || []).slice()
  selectedChannels(b).forEach((c) => {
    if (c.attempts > 1 || c.receiptNo) {
      rows.push({ at: c.updateAt, by: c.code, text: channelName(c.code) + '：' + dictLabel('deliveryStatus', c.sendStatus) + (c.receiptNo ? '，回执 ' + c.receiptNo : '') + (c.meaning ? '（' + c.meaning + '）' : '') })
    }
  })
  if (b.replacedBy) rows.push({ at: Date.now(), by: b.operator, text: '已被更正批次 ' + b.replacedBy + ' 替代，原记录保留' })
  return rows.sort((a, z) => z.at - a.at)
})

function canVerify(row) { return ['sent', 'accepted', 'timeout', 'received'].indexOf(row.sendStatus) >= 0 && CHANNEL_MAP[row.code] && CHANNEL_MAP[row.code].kind !== 'manual' }
function canRetry(row) { return row.sendStatus === 'failed' || row.verified === 'failed' }
function canEvidence(row) { return CHANNEL_MAP[row.code] && CHANNEL_MAP[row.code].kind === 'manual' && !row.receiptNo }

const verifyVisible = ref(false)
const verifyTarget = ref(null)
const verifyForm = ref({ result: 'received', no: '' })
function openVerify(row) { verifyTarget.value = row; verifyForm.value = { result: 'received', no: '' }; verifyVisible.value = true }
function submitVerify() {
  const row = verifyTarget.value
  if (!row) return
  row.verified = verifyForm.value.result
  row.verifyNo = verifyForm.value.no
  row.updateAt = Date.now()
  if (verifyForm.value.result === 'received') { row.sendStatus = 'received'; row.meaning = '核验确认已接收' + (verifyForm.value.no ? '（' + verifyForm.value.no + '）' : '') }
  else if (verifyForm.value.result === 'failed') { row.sendStatus = 'failed'; row.meaning = '核验确认失败，可重试该渠道' }
  else { row.sendStatus = 'timeout'; row.meaning = '核验仍无结果，保持待确认' }
  verifyVisible.value = false
  ElMessage.success('已保存核验结论：' + (verifyForm.value.result === 'received' ? '已接收' : verifyForm.value.result === 'failed' ? '确认失败' : '仍待确认'))
}

const retryVisible = ref(false)
const retryTarget = ref(null)
function openRetry(row) { retryTarget.value = row; retryVisible.value = true }
function submitRetry() {
  const row = retryTarget.value
  row.attempts = (row.attempts || 1) + 1
  row.sendStatus = 'sent'
  row.verified = ''
  row.verifyNo = ''
  row.requestAt = Date.now()
  row.updateAt = Date.now()
  row.receiptNo = ''
  row.meaning = '重试已发出（第 ' + row.attempts + ' 次），等待回执'
  batch.value.logs = batch.value.logs || []
  batch.value.logs.push({ at: Date.now(), by: batch.value.operator, text: '重试渠道 ' + channelName(row.code) + '（第 ' + row.attempts + ' 次），沿用原批次' })
  retryVisible.value = false
  ElMessage.success('已重试该渠道，沿用原批次，不新建批次')
}

const evidenceVisible = ref(false)
const evidenceTarget = ref(null)
const evidenceForm = ref({ no: '', at: Date.now(), note: '' })
function openEvidence(row) { evidenceTarget.value = row; evidenceForm.value = { no: '', at: Date.now(), note: '' }; evidenceVisible.value = true }
function submitEvidence() {
  if (!evidenceForm.value.no) { ElMessage.warning('请填写凭证编号'); return }
  const row = evidenceTarget.value
  row.receiptNo = evidenceForm.value.no
  row.meaning = '人工登记投放凭证' + (evidenceForm.value.note ? '：' + evidenceForm.value.note : '') + '（不替代电子回执）'
  row.updateAt = evidenceForm.value.at
  row.verified = 'pending'
  evidenceVisible.value = false
  ElMessage.success('已登记投放凭证，标注为人工登记')
}

// ---------- 更正 ----------
const correctionVisible = ref(false)
const correctionOf = ref(null)
const correctionForm = ref({ versionId: '', effectiveAt: Date.now() + 86400000, channels: [], note: '' })
const correctionScale = ref(null)
const correctionVersions = computed(() => correctionOf.value ? versions.value.filter((v) => v.resourceCode === correctionOf.value.resourceCode && v.status === 'effective') : [])
const correctionDiff = computed(() => {
  if (!correctionScale.value || !correctionOf.value) return []
  const old = versions.value.filter((v) => v.resourceCode === correctionOf.value.resourceCode && v.version === correctionOf.value.scaleVersion)[0]
  return compareRows(old, correctionScale.value)
})
function openCorrection(b) {
  correctionOf.value = b
  correctionForm.value = { versionId: '', effectiveAt: Date.now() + 86400000, channels: selectedChannels(b).map((c) => c.code), note: '' }
  correctionScale.value = null
  correctionVisible.value = true
}
function onCorrectionVersion(id) { correctionScale.value = versions.value.find((v) => v.id === id) || null }
function submitCorrection() {
  const b = correctionOf.value
  if (!correctionScale.value) { ElMessage.warning('请选择已确认的新版本'); return }
  if (correctionForm.value.note.trim().length < 6) { ElMessage.warning('请填写不少于 6 个字的更正说明'); return }
  const d = new Date()
  const id = 'PB-' + d.getFullYear() + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0') + '-C' + String(batches.value.length + 1).padStart(2, '0')
  const rows = PUBLISH_CHANNELS.map((c) => {
    const picked = correctionForm.value.channels.indexOf(c.code) >= 0
    return { code: c.code, requestAt: 0, sendStatus: picked ? 'queued' : 'queued', receiptNo: '', meaning: picked ? '待审核通过后发布' : '未选择该渠道', updateAt: 0, attempts: 1 }
  })
  const nb = {
    id: id, title: b.title + '（更正）', type: 'normal', resourceCode: correctionScale.value.resourceCode,
    scaleVersion: correctionScale.value.version, segmentId: b.segmentId,
    periodFrom: correctionScale.value.validFrom, periodTo: correctionScale.value.validTo,
    effectiveAt: correctionForm.value.effectiveAt, operator: perms.value.label, reviewer: '',
    createdAt: Date.now(), status: 'reviewing', reason: '', anomalyId: '', correctionOf: b.id, replacedBy: '',
    autoOffline: true, channels: rows, logs: [{ at: Date.now(), by: perms.value.label, text: '更正批次生成，关联原批次 ' + b.id + '；待版本审核后发布' }]
  }
  batches.value.unshift(nb)
  b.replacedBy = id
  correctionVisible.value = false
  ElMessage.success('已生成更正批次 ' + id + '，请返回页面1完成版本审核后再发布')
}

// ---------- 报告 ----------
const reportVisible = ref(false)
const report = ref(null)
function openReport(b) { report.value = releaseReport(b); reportVisible.value = true }
function exportReport() {
  if (!report.value) return
  const head = ['渠道', '结果', '回执号', '回执含义', '时间']
  const lines = report.value.rows.map((r) => [r.channel, r.status, r.receiptNo, r.meaning, fmtDateTime(r.at)].map((x) => '"' + String(x == null ? '' : x).replace(/"/g, '""') + '"').join(','))
  const text = [head.join(',')].concat(lines).join(String.fromCharCode(10))
  const blob = new Blob(['\ufeff' + text], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = report.value.batchId + '_发布报告.csv'
  a.click()
  URL.revokeObjectURL(url)
  ElMessage.success('已导出发布报告（当时快照）')
}

onMounted(() => {
  if (route.query.action === 'emergency') {
    openWizard('emergency')
    wiz.value.anomalyId = route.query.anomalyId || ''
    const resCode = route.query.resourceCode
    const v = versions.value.filter((x) => x.status === 'effective' && (!resCode || x.resourceCode === resCode))[0]
    if (v) { wiz.value.versionId = v.id; onPickVersion(v.id) }
    wiz.value.reason = '经现场核查确认回淤，低潮时段水深不足，按异常 ' + (route.query.anomalyId || '') + ' 发起应急发布'
    if (!wiz.value.channels.length) wiz.value.channels = ['haieban', 'website', 'board', 'shipnav']
  }
})
</script>

<style scoped>
.spr-page { padding-bottom: 26px; }
.crumb { margin-bottom: 10px; }
.crumb :deep(.el-breadcrumb__inner) { color: #8a99ad; font-weight: 400; }
.crumb :deep(.el-breadcrumb__item:last-child .el-breadcrumb__inner) { color: #1845a0; font-weight: 600; }
.page-head { display: flex; align-items: flex-start; gap: 16px; margin-bottom: 10px; }
.head-main { flex: 1; min-width: 0; }
.page-head h3 { margin: 0 0 4px; font-size: 18px; color: #163a6b; }
.page-head .sub { margin: 0; color: #6b7f9c; font-size: 12px; line-height: 1.7; max-width: 980px; }
.head-actions { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; justify-content: flex-end; }
.stat-strip { display: flex; align-items: center; gap: 10px; background: #fff; border-radius: 6px; padding: 10px 16px; margin-bottom: 12px; box-shadow: 0 1px 4px rgba(16,68,145,.06); }
.ss-item { display: flex; align-items: baseline; gap: 4px; }
.ss-value { font-size: 22px; font-weight: 700; color: #163a6b; }
.ss-unit { font-size: 12px; color: #6b7f9c; }
.ss-label { margin-left: 4px; font-size: 12px; color: #8a99ad; }
.ss-divider { color: #c9d6e8; font-size: 16px; }
.ss-note { margin-left: auto; }
.filter-panel :deep(.el-form-item) { margin-bottom: 0; }
.panel-head { display: flex; align-items: baseline; gap: 10px; margin-bottom: 8px; flex-wrap: wrap; }
.small { font-size: 12px; }
.ml4 { margin-left: 4px; }
.cell-title { color: #1f3350; font-weight: 600; }
.ok-text { color: #0d6b4c; }
.bad-text { color: #c0392b; }
.warn-text { color: #b06a00; }
.empty-hint { padding: 10px 0; }
.expand-box { padding: 4px 12px 10px 42px; background: #fbfdff; }
.expand-note { margin-top: 6px; }
.wiz-steps { margin: 4px 0 16px; }
.wiz-body { min-height: 250px; }
.content-preview { background: #f7fbff; border: 1px solid #e6effb; border-radius: 6px; padding: 10px 12px; margin-top: 10px; }
.cp-title { font-size: 12px; color: #1845a0; font-weight: 600; margin-bottom: 8px; }
.cp-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 6px 16px; font-size: 12px; }
.cp-grid .k { color: #8a99ad; margin-right: 6px; }
.cp-grid .v { color: #2c4a73; }
.wiz-alert { margin: 10px 0; }
.channel-pick { border: 1px solid #e6edf6; border-radius: 6px; padding: 6px 12px; max-height: 210px; overflow-y: auto; }
/* el-checkbox-group 会把 line-height 置 0，卡片内说明文字必须自己撑开，否则两行叠在一起 */
.channel-card { padding: 6px 0; border-bottom: 1px dashed #eef3fa; line-height: 1.6; }
.channel-card:last-child { border-bottom: 0; }
.cc-name { font-weight: 600; color: #1f3350; }
.cc-meta { margin-left: 24px; line-height: 1.6; }
.cc-desc { margin-left: 24px; }
.preview-panel { margin-top: 12px; }
.pp-title { font-size: 12px; color: #1845a0; font-weight: 600; margin-bottom: 6px; }
.pv-box { border: 1px solid #e6edf6; border-radius: 6px; padding: 8px 12px; margin-bottom: 8px; background: #fcfdff; }
.pv-head { display: flex; align-items: center; gap: 8px; margin-bottom: 4px; }
.pv-name { font-weight: 600; color: #163a6b; }
.pv-sub { font-size: 11px; color: #8a99ad; margin-bottom: 4px; }
.mini-table { width: 100%; border-collapse: collapse; font-size: 12px; }
.mini-table th, .mini-table td { border: 1px solid #e6edf6; padding: 4px 8px; text-align: left; }
.mini-table th { background: #f5f9ff; color: #1845a0; font-weight: 600; }
.web-preview { font-size: 12px; line-height: 1.8; color: #2c4a73; background: #fff; border: 1px solid #eef3fa; padding: 8px 10px; border-radius: 4px; }
.board-preview { background: #0d2138; border-radius: 4px; padding: 8px 10px; }
.board-line { display: flex; align-items: center; justify-content: space-between; color: #ffd76e; font-size: 13px; letter-spacing: 1px; line-height: 26px; border-bottom: 1px dashed rgba(255,255,255,.12); }
.board-line.over { color: #ff8a80; }
.board-line .bl-count { font-size: 10px; color: #7f9ab8; letter-spacing: 0; }
.app-card { max-width: 360px; border: 1px solid #e6edf6; border-radius: 8px; padding: 10px 12px; background: #fff; }
.ac-title { font-weight: 600; color: #163a6b; margin-bottom: 4px; }
.ac-body { font-size: 12px; color: #5b6f8c; line-height: 1.7; }
.social-preview { font-size: 12px; line-height: 1.8; color: #2c4a73; background: #fff; border: 1px solid #eef3fa; padding: 8px 10px; border-radius: 4px; }
.issue-box { margin-top: 10px; border: 1px solid #f5c7c7; background: #fff8f8; border-radius: 6px; padding: 8px 12px; }
.ib-title { font-size: 12px; color: #c0392b; font-weight: 600; margin-bottom: 4px; }
.issue-row { display: flex; align-items: center; gap: 8px; padding: 3px 0; font-size: 12px; }
.issue-field { color: #8a4b4b; }
.confirm-table { width: 100%; border-collapse: collapse; font-size: 12px; margin-bottom: 10px; }
.confirm-table th, .confirm-table td { border: 1px solid #e6edf6; padding: 7px 8px; text-align: left; }
.confirm-table th { background: #f5f9ff; color: #1845a0; }
.confirm-meta { display: grid; grid-template-columns: 1fr 1fr; gap: 5px 14px; font-size: 12px; margin-bottom: 10px; }
.confirm-meta .k { color: #8a99ad; margin-right: 6px; }
.confirm-meta .v { color: #2c4a73; }
.confirm-meta .span2 { grid-column: span 2; }
.wiz-hint { margin-right: 10px; }
.grow { flex: 1; }
.detail-head { border-bottom: 1px dashed #e3eaf4; padding-bottom: 10px; }
.dh-top { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.dh-id { font-size: 16px; font-weight: 700; color: #163a6b; }
.dh-title { margin-top: 4px; font-size: 14px; color: #23406b; }
.dh-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 5px 16px; margin-top: 8px; font-size: 12px; }
.dh-grid .k { color: #8a99ad; margin-right: 6px; }
.dh-grid .v { color: #2c4a73; }
.dh-grid .span2 { grid-column: span 2; }
.sec-title { margin: 14px 0 6px; font-size: 12px; color: #1845a0; font-weight: 600; }
.offline-box { border: 1px solid #e6edf6; border-radius: 5px; padding: 8px 12px; background: #fbfdff; font-size: 12px; }
.offline-row { display: flex; gap: 10px; padding: 3px 0; }
.or-name { min-width: 120px; color: #33507a; }
.offline-note { margin-top: 6px; padding-top: 6px; border-top: 1px dashed #e3eaf4; }
.mini-timeline :deep(.el-timeline-item) { padding-bottom: 8px; }
.retry-box { font-size: 13px; line-height: 1.9; color: #2c4a73; }
.diff-new { color: #c0392b; font-weight: 700; }
.rp-head { margin-bottom: 10px; }
.rp-title { font-size: 15px; font-weight: 700; color: #163a6b; }
.rp-summary { margin-top: 4px; font-size: 12px; color: #41587a; }
.rp-note { margin-top: 8px; }
</style>
