<template>
  <div class="page-wrap rp-page">
    <el-breadcrumb separator="›" class="crumb">
      <el-breadcrumb-item>航道养护尺度动态管理</el-breadcrumb-item>
      <el-breadcrumb-item>监测站点管理</el-breadcrumb-item>
      <el-breadcrumb-item>监测数据断线补录</el-breadcrumb-item>
      <el-breadcrumb-item>{{ gap ? gap.id : '修复工作区' }}</el-breadcrumb-item>
    </el-breadcrumb>

    <div class="page-head">
      <div>
        <h3>修复工作区</h3>
        <div class="sub">固定三步「选择方式 → 预览校验 → 提交复核」；单位与基准从通道带入，不可在行内改口径</div>
      </div>
      <div class="head-actions">
        <el-select v-model="permState.role" size="default" style="width: 160px">
          <el-option v-for="r in ROLES" :key="r.value" :label="r.label" :value="r.value" />
        </el-select>
        <el-tag type="info" effect="plain">{{ SAMPLE_TAG }}</el-tag>
        <el-button :icon="ArrowLeft" @click="backToGap">返回缺口工作台</el-button>
        <el-button type="primary" plain :icon="Warning" @click="gotoAlarm">查看原告警</el-button>
      </div>
    </div>

    <div v-if="!gap" class="panel empty-state">
      <el-empty description="未找到该缺口，请从缺口工作台重新进入" />
      <el-button type="primary" @click="backToGap">返回缺口工作台</el-button>
    </div>

    <template v-else>
      <div class="panel ctx-head">
        <div class="ctx-row">
          <span class="ctx-k">站点</span>
          <span class="ctx-v">{{ station ? station.name : '—' }}<span class="mono muted"> {{ gap.stationId }}</span></span>
          <span class="ctx-k">通道</span>
          <span class="ctx-v">{{ channelLabel }}<span class="mono muted"> {{ gap.channelId }}</span></span>
          <span class="ctx-k">要素</span>
          <span class="ctx-v">{{ gap.element }}</span>
          <span class="ctx-k">单位</span>
          <span class="ctx-v mono">{{ gap.unit }}</span>
          <span class="ctx-k">基准</span>
          <span class="ctx-v">{{ gap.datum }}</span>
        </div>
        <div class="ctx-row">
          <span class="ctx-k">缺口时段</span>
          <span class="ctx-v mono">{{ fmtTime(gap.startAt) }} 至 {{ fmtTime(gap.endAt) }}<span class="muted"> （区间 [起, 止)，不含止点）</span></span>
          <span class="ctx-k">采样周期</span>
          <span class="ctx-v">{{ gap.samplingPeriodMin }} 分钟</span>
          <span class="ctx-k">应采点数</span>
          <span class="ctx-v">{{ expectedSlots(gap).length }}</span>
          <span class="ctx-k">仍缺</span>
          <span class="ctx-v bad-text">{{ rateStats(gap).missing }} 个时点</span>
          <span class="sp" />
          <el-tag :type="tagType(dictTone('gapStatus', gap.status))" effect="light">{{ dictLabel('gapStatus', gap.status) }}</el-tag>
        </div>
      </div>

      <div class="panel steps-panel">
        <el-steps :active="stepIndex" finish-status="success" simple>
          <el-step title="1 选择方式" />
          <el-step title="2 预览校验" />
          <el-step title="3 提交复核" />
        </el-steps>
      </div>

      <div v-if="existingBatch" class="panel notice">
        <el-icon><InfoFilled /></el-icon>
        <span>
          该缺口已有待复核批次 <b class="mono">{{ existingBatch.id }}</b>（{{ dictLabel('repairMethod', existingBatch.method) }}），本页展示该批次候选记录，不再新建批次。
        </span>
        <span class="sp" />
        <el-button size="small" type="primary" @click="openBatch(existingBatch.id)">打开批次结果</el-button>
      </div>

      <div v-if="draftInfo" class="panel notice">
        <el-icon><Document /></el-icon>
        <span>
          已恢复草稿：{{ dictLabel('repairMethod', draftInfo.method || 'manual') }}，保存于 {{ fmtTime(draftInfo.savedAt) }}，保存人 {{ draftInfo.savedBy }}。
        </span>
        <span class="sp" />
        <el-button link size="small" @click="clearDraft">放弃草稿</el-button>
      </div>

      <div v-if="netError" class="panel notice bad">
        <el-icon><CircleClose /></el-icon>
        <span>网络异常，批次和草稿已保留。可先查询结果，或沿用原批次重试（幂等键 <b class="mono">{{ netError.key }}</b>）。</span>
        <span class="sp" />
        <el-button size="small" @click="queryResult">查询结果</el-button>
        <el-button size="small" type="primary" @click="retrySubmit">沿用原批次重试</el-button>
      </div>

      <div class="panel">
        <div class="sec-title">缺口区间与候选记录（{{ gap.element }} / {{ gap.unit }}，缺口红色阴影为缺测区间，缺测不连线）</div>
        <StationTrend
          :points="trendPoints"
          :candidates="trendCandidates"
          :gap="{ startAt: gap.startAt, endAt: gap.endAt }"
          :element="gap.element"
          :unit="gap.unit"
          :height="240"
        />
        <div class="muted legend-tip">实心圆点＝原有实测；方点＝补回实测；虚线空心点＝已批准估算；金色菱形＝本次候选（未批准）。图例与点位均为示例数据。</div>
        <div class="pd-toggle">
          <el-button link type="primary" size="small" @click="pointDetailOpen = !pointDetailOpen">
            {{ pointDetailOpen ? '收起逐时点明细' : '展开逐时点明细' }}
          </el-button>
          <span class="muted">应采 {{ expectedSlots(gap).length }} 个时点，按采集时刻列出当前采用值与来源；缺口内缺测时点标「缺测」</span>
        </div>
        <el-table v-if="pointDetailOpen" :data="gapPointRows(gap)" size="small" border height="230" class="mt8">
          <el-table-column label="采集时刻" width="180">
            <template #default="{ row }"><span class="mono">{{ fmtTime(row.at) }}</span></template>
          </el-table-column>
          <el-table-column label="当前采用值" width="120" align="right">
            <template #default="{ row }">{{ row.current && row.current.adoptedValue !== null ? num(row.current.adoptedValue) : '—' }}</template>
          </el-table-column>
          <el-table-column label="原始值" width="110" align="right">
            <template #default="{ row }">{{ row.current && row.current.rawValue !== null && row.current.rawValue !== undefined ? row.current.rawValue : '—' }}</template>
          </el-table-column>
          <el-table-column label="来源" width="130">
            <template #default="{ row }">{{ row.current ? dictLabel('sourceType', row.current.sourceType) : '—' }}</template>
          </el-table-column>
          <el-table-column label="质量" width="110">
            <template #default="{ row }">
              <el-tag :type="tagType(dictTone('quality', row.quality))" size="small" effect="light">{{ dictLabel('quality', row.quality) }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="说明" min-width="260">
            <template #default="{ row }">
              <span :class="row.current ? 'muted' : 'bad-text'">{{ row.current ? '已有采用记录' : '缺口内缺测时点，需本次修复' }}</span>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <template v-if="step === 1">
        <div class="panel">
          <div class="sec-title">选择修复方式（单选）</div>
          <div class="method-grid">
            <div
              v-for="m in methodList"
              :key="m.value"
              class="mcard"
              :class="[m.value, { on: method === m.value, disabled: m.disabled }]"
              @click="pickMethod(m)"
            >
              <div class="mcard-h">
                <el-radio :model-value="method" :value="m.value" :disabled="m.disabled">{{ m.label }}</el-radio>
              </div>
              <div class="mcard-d">{{ m.desc }}</div>
              <div v-if="m.disabled" class="mcard-r">不可用：{{ m.reason }}</div>
              <div v-else-if="m.value === 'backfill' && backfillSources.length" class="mcard-r ok">
                可用来源 {{ backfillSources.length }} 个（文件或授权历史批次）
              </div>
              <div v-else-if="m.value === 'interpolation'" class="mcard-r ok">
                规则版本 {{ interp.ruleVersion }} · 允许最大缺口 {{ interp.maxGap }} 个应采点
              </div>
            </div>
          </div>
        </div>

        <div v-if="!method" class="panel empty-state">
          <el-empty description="请选择一种修复方式后继续；不可用的方式会显示具体原因" />
        </div>

        <div v-else-if="method === 'manual'" class="panel">
          <div class="sec-title">人工补录 · 逐行登记实测值</div>
          <el-alert type="info" :closable="false" class="mb8"
            title="采集时刻必须落在本次缺口处理范围内；来源凭证可上传或选择，缺少凭证的行可保存为该行的错误行，不可提交。" />
          <el-table :data="manualRows" size="small" border :row-class-name="manualRowClass">
            <el-table-column label="采集时刻" width="190">
              <template #default="{ row }">
                <el-select v-model="row.at" placeholder="选择时点" size="small" style="width: 100%">
                  <el-option
                    v-for="t in slotOptions"
                    :key="t.value"
                    :label="t.label"
                    :value="t.value"
                    :disabled="t.disabled"
                  />
                </el-select>
                <div v-if="manualError(row)" class="cell-err">{{ manualError(row) }}</div>
              </template>
            </el-table-column>
            <el-table-column label="实测值（{{ gap.unit }}）" width="150">
              <template #default="{ row }">
                <el-input v-model="row.value" size="small" placeholder="如 1.24" />
              </template>
            </el-table-column>
            <el-table-column label="来源凭证" width="220">
              <template #default="{ row }">
                <el-select v-model="row.evidence" size="small" filterable allow-create clearable placeholder="选择或填写凭证" style="width: 100%">
                  <el-option v-for="e in EVIDENCES" :key="e" :label="e" :value="e" />
                </el-select>
                <div v-if="!row.evidence" class="cell-err">缺少来源凭证，可保存草稿但不可提交</div>
              </template>
            </el-table-column>
            <el-table-column label="原因" min-width="150">
              <template #default="{ row }"><el-input v-model="row.reason" size="small" placeholder="如 设备重启后补记" /></template>
            </el-table-column>
            <el-table-column label="备注" min-width="140">
              <template #default="{ row }"><el-input v-model="row.note" size="small" placeholder="选填" /></template>
            </el-table-column>
            <el-table-column label="操作" width="90" align="center">
              <template #default="{ $index }">
                <el-button link type="danger" size="small" :disabled="manualRows.length <= 1" @click="removeRow($index)">删除</el-button>
              </template>
            </el-table-column>
            <template #empty><span class="muted">尚未登记任何实测行</span></template>
          </el-table>
          <div class="row-actions">
            <el-button size="small" :icon="Plus" @click="addRow">新增行</el-button>
            <span class="muted">处理范围内待补时点 {{ slotOptions.length }} 个；已登记 {{ manualRows.length }} 行</span>
          </div>
        </div>

        <div v-else-if="method === 'resume'" class="panel">
          <div class="sec-title">断点续传 · 从已确认断点重取报文</div>
          <div class="kv-grid">
            <div class="kv"><span class="k">来源</span><span class="v">{{ resumeSource }}</span></div>
            <div class="kv"><span class="k">最近已确认断点</span><span class="v mono">{{ fmtTime(gap.startAt) }}</span></div>
            <div class="kv"><span class="k">拟重取区间</span><span class="v mono">{{ fmtTime(gap.startAt) }} 至 {{ fmtTime(gap.endAt) }}</span></div>
            <div class="kv"><span class="k">断点口径</span><span class="v">按已确认入库的连续位置推进，不是已下载位置</span></div>
          </div>
          <div class="prog-line">
            <span class="k">批次进度</span>
            <el-progress :percentage="resumeRun.progress" :status="resumeRun.progress === 100 ? 'success' : (resumeRun.state === '失败可重试' ? 'exception' : '')" style="flex: 1" />
            <el-tag size="small" :type="resumeRun.state === '失败可重试' ? 'danger' : (resumeRun.progress === 100 ? 'success' : 'warning')" effect="light">{{ resumeRun.state }}</el-tag>
            <el-button size="small" type="primary" :loading="resumeRun.running" @click="runResume">发起续传</el-button>
          </div>
          <el-alert v-if="resumeRun.failAt" type="error" :closable="false" class="mt8"
            :title="'中断位置：' + fmtTime(resumeRun.failAt) + '；迟到、乱序、重复报文按采集时刻归位。可从可确认位置重试。'" />
          <el-alert v-else type="info" :closable="false" class="mt8"
            title="同值重复报文进跳过统计，异值报文进冲突处理；进度状态至少包含 等待 / 重取中 / 部分入库 / 已完成 / 失败可重试。" />
        </div>

        <div v-else-if="method === 'backfill'" class="panel">
          <div class="sec-title">历史回填 · 来源文件与字段映射</div>
          <div class="bf-head">
            <el-radio-group v-model="backfillKind" size="small" class="bf-kind">
              <el-radio-button value="file">来源文件</el-radio-button>
              <el-radio-button value="batch">授权历史批次</el-radio-button>
            </el-radio-group>
            <el-select v-model="backfillSource" size="small" style="width: 360px" :placeholder="backfillKind === 'batch' ? '选择授权历史批次' : '选择授权来源文件'">
              <el-option v-for="s in backfillOptions" :key="s.id" :label="s.name" :value="s.id" />
            </el-select>
            <el-tag v-if="backfillAuthorized" type="success" size="small" effect="plain">已授权</el-tag>
            <el-tag v-else type="warning" size="small" effect="plain">未授权，不可回填</el-tag>
            <span class="sp" />
            <span class="muted">只读引用，不改原文件或原批次</span>
          </div>
          <div class="map-preview">
            <div class="mp-title">映射预览（必须明确哪一列是采集时刻、哪一列是实测值）</div>
            <table class="mp-table">
              <thead>
                <tr><th>目标字段</th><th>来源列</th><th>说明</th></tr>
              </thead>
              <tbody>
                <tr><td>站码 / 通道</td><td class="mono">{{ gap.stationId }} / {{ gap.channelId }}</td><td>按通道 sourceMappingKey 匹配，不一致标错误</td></tr>
                <tr><td>采集时刻</td><td class="mono">collected_at</td><td>原时标列，按通道时区解析</td></tr>
                <tr><td>实测值</td><td class="mono">value</td><td>单位 {{ gap.unit }}、基准 {{ gap.datum }}；单位或基准不一致标错误不自动换算</td></tr>
                <tr><td>原始行号</td><td class="mono">row_no</td><td>每行保留原始文件标识与原始行号，供追溯与质量报告</td></tr>
              </tbody>
            </table>
          </div>
          <div class="bf-rows">
            <div class="mp-title">逐行结果（格式错误行不计入可提交数量）</div>
            <el-table :data="backfillPreview" size="small" border height="260" @row-click="showRowDetail">
              <el-table-column label="原始时标" width="170">
                <template #default="{ row }"><span class="mono">{{ fmtTime(row.collectedAt) }}</span></template>
              </el-table-column>
              <el-table-column label="原始值" width="90" align="right">
                <template #default="{ row }">{{ row.rawValue === null ? '—' : row.rawValue }}</template>
              </el-table-column>
              <el-table-column label="候选值" width="100" align="right">
                <template #default="{ row }"><span class="mono">{{ row.candidateValue }}</span></template>
              </el-table-column>
              <el-table-column label="文件 / 行号" min-width="230">
                <template #default="{ row }"><span class="mono">{{ row.sourceFileId }} 第 {{ row.sourceRowNo }} 行</span></template>
              </el-table-column>
              <el-table-column label="校验结果" width="120">
                <template #default="{ row }">
                  <el-tag :type="tagType(dictTone('checkStatus', row.checkStatus))" size="small" effect="light">{{ dictLabel('checkStatus', row.checkStatus) }}</el-tag>
                </template>
              </el-table-column>
              <el-table-column label="原因" min-width="240">
                <template #default="{ row }"><span :class="row.checkStatus === 'valid' ? 'muted' : 'warn-text'">{{ row.checkReason || '—' }}</span></template>
              </el-table-column>
            </el-table>
            <div v-if="rowDetail" class="row-detail">
              <el-alert :type="rowDetail.checkStatus === 'error' ? 'error' : (rowDetail.checkStatus === 'conflict' ? 'warning' : 'info')" :closable="true" @close="rowDetail = null"
                :title="dictLabel('checkStatus', rowDetail.checkStatus) + '：' + (rowDetail.checkReason || '校验通过')"
                :description="'凭证：' + (rowDetail.sourceEvidence || '—')" />
            </div>
          </div>
        </div>

        <div v-else-if="method === 'interpolation'" class="panel">
          <div class="sec-title">插值补齐 · 候选估算（复核批准后才计入含估算覆盖率）</div>
          <div class="kv-grid">
            <div class="kv"><span class="k">适用要素</span><span class="v">{{ gap.element }}（{{ gap.unit }}）</span></div>
            <div class="kv"><span class="k">规则版本</span><span class="v mono">{{ interp.ruleVersion || 'RULE-INT-1.0' }}</span></div>
            <div class="kv"><span class="k">允许最大缺口</span><span class="v">{{ interp.maxGap }} 个应采点（本次 {{ expectedSlots(gap).length }} 个）</span></div>
            <div class="kv"><span class="k">前侧边界实测点</span><span class="v mono">{{ interp.prev ? fmtTime(interp.prev.at) + ' = ' + num(interp.prev.adoptedValue) + ' ' + gap.unit : '缺少前侧边界实测点' }}</span></div>
            <div class="kv"><span class="k">后侧边界实测点</span><span class="v mono">{{ interp.next ? fmtTime(interp.next.at) + ' = ' + num(interp.next.adoptedValue) + ' ' + gap.unit : '缺少后侧边界实测点' }}</span></div>
            <div class="kv"><span class="k">适用范围</span><span class="v">仅缺口区间内逐时点生成候选估算，不外推到缺口之外</span></div>
          </div>
          <el-alert v-if="!interp.ok" type="error" :closable="false" class="mt8"
            :title="interp.reason" :description="'判定依据：' + (interp.detail || '—') + '；禁止生成估算的六类条件：前后边界实测点不足、单位不一致、基准不一致、跨设备变更、超出规则允许最大缺口、环形量未配置适配规则。'" />
          <template v-else>
            <div class="mp-title mt8">预估值（候选，未批准）</div>
            <el-table :data="interpPreview" size="small" border height="220">
              <el-table-column label="时点" width="180"><template #default="{ row }"><span class="mono">{{ fmtTime(row.collectedAt) }}</span></template></el-table-column>
              <el-table-column label="预估值" width="110" align="right"><template #default="{ row }"><span class="mono">{{ row.candidateValue }}</span></template></el-table-column>
              <el-table-column label="单位" width="80"><template #default>{{ gap.unit }}</template></el-table-column>
              <el-table-column label="质量标识" width="110"><template #default><el-tag size="small" type="info" effect="light">估算</el-tag></template></el-table-column>
              <el-table-column label="规则与边界" min-width="320"><template #default="{ row }"><span class="muted">{{ row.sourceEvidence }}</span></template></el-table-column>
              <template #empty><span class="muted">该缺口无可插值空档（可能已有记录）</span></template>
            </el-table>
            <el-alert type="warning" :closable="false" class="mt8" title="以下为示例数据：预估值按 RULE-INT-1.0 线性插值生成，仅作候选估算；未经复核批准前不得计入含估算覆盖率。" />
          </template>
        </div>

        <div class="panel rp-actions">
          <span class="muted">当前角色：{{ currentRole().label }} · 修复权限：{{ can('repair') ? '有' : '无' }}</span>
          <span class="sp" />
          <el-button @click="saveDraftNow">保存草稿</el-button>
          <el-button type="primary" @click="toPreview">下一步：预览校验</el-button>
        </div>
      </template>

      <template v-else-if="step === 2">
        <div class="panel chip-row">
          <div class="chip ok" :class="{ active: true }"><span class="cn">{{ counts.valid }}</span><span class="cl">可提交（行）</span></div>
          <div class="chip mute"><span class="cn">{{ counts.duplicate }}</span><span class="cl">同值重复（行）</span></div>
          <div class="chip warn"><span class="cn">{{ counts.conflict }}</span><span class="cl">冲突（行）</span></div>
          <div class="chip bad"><span class="cn">{{ counts.error }}</span><span class="cl">错误（行）</span></div>
          <span class="sp" />
          <span class="muted">修复方式：{{ dictLabel('repairMethod', method) }} · 候选 {{ rows.length }} 行</span>
        </div>

        <div v-if="hasVersionChanged" class="panel notice bad">
          <el-icon><Warning /></el-icon>
          <span>复核期间已有新实测到达，请重新比对受影响记录。对比：复核开始版本 {{ firstVersionStart }}、当前版本 {{ firstVersionNow }}、候选版本 {{ firstCandidateVersion }}。</span>
        </div>

        <div class="panel table-panel">
          <el-table :data="inRangeRows" size="small" border stripe height="calc(100vh - 470px)" :row-class-name="rowClass" class="check-table" @row-click="showCheckReason">
            <el-table-column label="时间" width="170">
              <template #default="{ row }"><span class="mono">{{ fmtTime(row.collectedAt) }}</span></template>
            </el-table-column>
            <el-table-column label="原始值" width="90" align="right">
              <template #default="{ row }">{{ row.rawValue === null || row.rawValue === undefined ? '—' : row.rawValue }}</template>
            </el-table-column>
            <el-table-column label="当前采用值" width="110" align="right">
              <template #default="{ row }">{{ row.currentAdoptedValue === null || row.currentAdoptedValue === undefined ? '—' : num(row.currentAdoptedValue) }}</template>
            </el-table-column>
            <el-table-column label="候选值" width="100" align="right">
              <template #default="{ row }"><span class="mono">{{ row.candidateValue }}</span></template>
            </el-table-column>
            <el-table-column label="单位" width="80"><template #default>{{ gap.unit }}</template></el-table-column>
            <el-table-column label="生成方式" width="120">
              <template #default="{ row }">{{ dictLabel('repairMethod', row.method) }}</template>
            </el-table-column>
            <el-table-column label="质量标识" width="120">
              <template #default="{ row }">
                <el-tag :type="tagType(dictTone('quality', row.quality))" size="small" effect="light">{{ dictLabel('quality', row.quality) }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column label="校验结果" width="130">
              <template #default="{ row }">
                <el-tag :type="tagType(dictTone('checkStatus', row.checkStatus))" size="small" effect="light">{{ dictLabel('checkStatus', row.checkStatus) }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column label="复核状态" min-width="170">
              <template #default="{ row }">
                <el-tag :type="tagType(dictTone('reviewStatus', row.reviewStatus))" size="small" effect="light">{{ dictLabel('reviewStatus', row.reviewStatus) }}</el-tag>
                <el-tag v-if="row.versionChanged" type="danger" size="small" effect="dark" class="ml6">版本已变化</el-tag>
                <el-tag v-if="row.conflictResolved" type="success" size="small" effect="plain" class="ml6">冲突已处理</el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="120" align="center" fixed="right">
              <template #default="{ row }">
                <el-button v-if="row.checkStatus === 'conflict'" link type="primary" size="small" @click="openConflict(row)">
                  {{ can('resolveConflict') ? '处理' : '只看差异' }}
                </el-button>
                <span v-else class="muted">—</span>
              </template>
            </el-table-column>
            <template #empty><span class="muted">没有可提交的候选记录</span></template>
          </el-table>
          <div v-if="checkDetail" class="row-detail">
            <el-alert
              :type="checkDetail.checkStatus === 'error' ? 'error' : (checkDetail.checkStatus === 'conflict' ? 'warning' : 'info')"
              :closable="true" @close="checkDetail = null"
              :title="fmtTime(checkDetail.collectedAt) + ' · ' + dictLabel('checkStatus', checkDetail.checkStatus) + '：' + (checkDetail.checkReason || '校验通过，无问题原因')"
              :description="'生成方式 ' + dictLabel('repairMethod', checkDetail.method) + '；原始值 ' + (checkDetail.rawValue === null || checkDetail.rawValue === undefined ? '—' : checkDetail.rawValue) + '；当前采用值 ' + (checkDetail.currentAdoptedValue === null || checkDetail.currentAdoptedValue === undefined ? '—' : num(checkDetail.currentAdoptedValue)) + '；候选值 ' + checkDetail.candidateValue + ' ' + gap.unit + '；凭证 ' + (checkDetail.sourceEvidence || '—')"
            />
          </div>
          <div class="row-detail">
            <span class="muted">点任意行查看该行的具体校验原因；同值重复行可跳过、不生成重复采用版本；错误行不计入可提交数量；未解决冲突的行不能提交复核通过。</span>
          </div>
        </div>

        <div v-if="outRows.length" class="panel">
          <div class="sec-title warn-text">以下记录超出当前缺口范围，不会纳入本批次</div>
          <el-table :data="outRows" size="small" border>
            <el-table-column label="时间" width="180"><template #default="{ row }"><span class="mono">{{ fmtTime(row.collectedAt) }}</span></template></el-table-column>
            <el-table-column label="候选值" width="100"><template #default="{ row }">{{ row.candidateValue }}</template></el-table-column>
            <el-table-column label="原因" min-width="240"><template #default="{ row }"><span class="muted">{{ row.outReason }}</span></template></el-table-column>
          </el-table>
        </div>

        <div class="panel rp-actions">
          <span class="muted">
            提交后进入逐行复核；可提交 {{ counts.valid }} 行，冲突 {{ counts.conflict }} 行，错误 {{ counts.error }} 行
          </span>
          <span class="sp" />
          <el-checkbox v-model="demoNetFail" class="mr8">演示：提交时模拟网络异常</el-checkbox>
          <el-button @click="step = 1">上一步</el-button>
          <el-button @click="saveDraftNow">保存草稿</el-button>
          <el-button v-if="existingBatch" type="primary" @click="openBatch(existingBatch.id)">前往复核</el-button>
          <el-button v-else type="primary" :disabled="!can('repair')" @click="submit">提交复核</el-button>
        </div>
      </template>

      <div v-else class="panel empty-state">
        <el-empty description="批次已提交，正在前往修复结果" />
      </div>
    </template>

    <el-dialog v-model="conflict.visible" title="异值冲突处理" width="720px" :close-on-click-modal="false">
      <template v-if="conflict.row">
        <el-alert type="warning" :closable="false" class="mb8"
          title="当前采用值与候选值不一致，请核对来源凭证后处理" />
        <div class="cf-grid">
          <div class="cf-col">
            <div class="cf-t">当前采用值</div>
            <div class="cf-v">{{ conflict.row.currentAdoptedValue === null ? '—' : num(conflict.row.currentAdoptedValue) }} {{ gap.unit }}</div>
            <div class="cf-l">版本 V{{ conflict.row.version }} · 来源 {{ conflict.row.currentAdoptedValue === null ? '—' : '迟到实测' }}</div>
          </div>
          <div class="cf-col cand">
            <div class="cf-t">候选值</div>
            <div class="cf-v">{{ conflict.row.candidateValue }} {{ gap.unit }}</div>
            <div class="cf-l">生成方式 {{ dictLabel('repairMethod', conflict.row.method) }} · 版本 V{{ conflict.row.candidateVersion }}</div>
          </div>
        </div>
        <div class="cf-meta">
          采集时间 <span class="mono">{{ fmtTime(conflict.row.collectedAt) }}</span> · 单位 {{ gap.unit }} · 基准 {{ gap.datum }}
        </div>
        <div class="cf-ev">
          <div>凭证：{{ conflict.row.sourceEvidence || '—' }}</div>
          <div v-if="conflict.row.versionChanged" class="warn-text">复核期间已有新实测到达，请重新比对受影响记录（开始 V{{ conflict.row.versionStart }} → 当前 V{{ conflict.row.versionNow }}）。</div>
        </div>
        <el-form label-width="80px" class="mt8">
          <el-form-item label="处理方式">
            <el-radio-group v-model="conflict.action" :disabled="!can('resolveConflict')">
              <el-radio value="keep">保留现值（候选行跳过并记理由）</el-radio>
              <el-radio value="adopt">采用新版本（保留旧版本）</el-radio>
            </el-radio-group>
          </el-form-item>
          <el-form-item label="理由" required>
            <el-input v-model="conflict.reason" type="textarea" :rows="3" :disabled="!can('resolveConflict')" placeholder="填写核对依据；无理由不得确认" />
          </el-form-item>
        </el-form>
        <el-alert v-if="!can('resolveConflict')" type="info" :closable="false"
          title="当前角色无冲突处理权限，仅可查看差异；请联系授权人员处理。" />
      </template>
      <template #footer>
        <el-button @click="conflict.visible = false">取消</el-button>
        <el-button type="primary" :disabled="!can('resolveConflict')" @click="confirmConflict">确认处理</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { computed, nextTick, onMounted, reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  ArrowLeft, CircleClose, Document, InfoFilled, Plus, Warning
} from '@element-plus/icons-vue'
import StationTrend from '../components/StationTrend.vue'
import {
  SAMPLE_TAG, fmtTime, fmtHm, num, fmtRate, DICTS, dictLabel, dictTone, tagType,
  ROLES, permState, currentRole, can,
  stationById, channelById, deviceById, alarmById,
  gapById, expectedSlots, rateStats, methodOptions, interpolationCheck,
  buildManualRows, buildBackfillRows, buildResumeRows, buildInterpolationRows,
  submitBatch, batchesOf, candidatesOf, saveDraft, draftOf,
  pointsBetween, pointAt, gapPointRows
} from '../mock/station-ops'

const route = useRoute()
const router = useRouter()

const gapId = computed(() => String(route.params.gapId || ''))
const gap = computed(() => gapById(gapId.value))
const station = computed(() => (gap.value ? stationById(gap.value.stationId) : null))
const channel = computed(() => (gap.value ? channelById(gap.value.channelId) : null))
const device = computed(() => (gap.value ? deviceById(gap.value.deviceId) : null))
const alarm = computed(() => (gap.value ? alarmById(gap.value.alarmId) : null))
const channelLabel = computed(() => {
  const ch = channel.value
  if (!ch) return '—'
  return ch.element + (ch.layer ? ' · ' + ch.layer : '')
})

const step = ref(1)
const stepIndex = computed(() => (step.value >= 3 ? 2 : step.value - 1))
const method = ref('')
const rows = ref([])
const rowDetail = ref(null)
const existingBatch = ref(null)
const draftInfo = ref(null)
const demoNetFail = ref(false)
const netError = ref(null)
const pendingKey = ref('')
const backfillSource = ref('')
const backfillPreview = ref([])
const interpPreview = ref([])
const manualRows = ref([])
const pointDetailOpen = ref(false)
const manualBadIndex = ref(-1)
const checkDetail = ref(null)
const resumeRun = reactive({ running: false, progress: 0, state: '等待', failAt: 0 })

const EVIDENCES = ['现场水尺读数照片 EVD-0001.jpg', '现场记录表 EVD-0002.jpg', '实验室采样记录 EVD-0003.jpg']

let uid = 0
function blankRow(at) {
  uid += 1
  return { key: uid, at: at || 0, value: '', evidence: '', reason: '', note: '' }
}

const methodList = computed(() => (gap.value ? methodOptions(gap.value) : []))
const interp = computed(() => (gap.value ? interpolationCheck(gap.value) : { ok: false, maxGap: 12 }))
const backfillSources = computed(() => (gap.value && gap.value.backfillSources ? gap.value.backfillSources : []))
const backfillKind = ref('file')
const backfillOptions = computed(() => backfillSources.value.filter((s) => (s.kind || 'file') === backfillKind.value))
watch(backfillKind, () => {
  const first = backfillOptions.value[0]
  backfillSource.value = first ? first.id : ''
})
watch(backfillSource, (id) => {
  if (method.value === 'backfill' && gap.value && id) {
    backfillPreview.value = buildBackfillRows(gap.value, id)
  }
})
watch(method, (m) => {
  if (m === 'backfill' && gap.value && backfillSource.value) {
    backfillPreview.value = buildBackfillRows(gap.value, backfillSource.value)
  }
})
const backfillAuthorized = computed(() => {
  const s = backfillSources.value.find((x) => x.id === backfillSource.value)
  return !!(s && s.authorized)
})
const resumeSource = computed(() => {
  const d = device.value
  if (!d) return '—'
  return d.id + ' · ' + (d.model || '—') + ' · ' + (d.commType || '—') + '（断点续传）'
})
const slotOptions = computed(() => {
  if (!gap.value) return []
  const g = gap.value
  return expectedSlots(g).map((t) => {
    const exists = !!pointAt(g.channelId, t)
    return { value: t, label: fmtHm(t) + (exists ? '（已有记录）' : ''), disabled: exists }
  })
})

const counts = computed(() => {
  const c = { valid: 0, duplicate: 0, conflict: 0, error: 0 }
  rows.value.forEach((r) => { if (c[r.checkStatus] !== undefined) c[r.checkStatus] += 1 })
  return c
})
const inRangeRows = computed(() => {
  const g = gap.value
  if (!g) return []
  return rows.value.filter((r) => r.collectedAt >= g.startAt && r.collectedAt < g.endAt)
})
const outRows = computed(() => {
  const g = gap.value
  if (!g) return []
  return rows.value
    .filter((r) => r.collectedAt < g.startAt || r.collectedAt >= g.endAt)
    .map((r) => Object.assign({}, r, { outReason: '超出缺口区间 [' + fmtTime(g.startAt) + ', ' + fmtTime(g.endAt) + ')' }))
})
const versionRow = computed(() => rows.value.find((r) => r.versionChanged) || null)
const hasVersionChanged = computed(() => !!versionRow.value)
const firstVersionStart = computed(() => (versionRow.value ? versionRow.value.versionStart : '—'))
const firstVersionNow = computed(() => (versionRow.value ? versionRow.value.versionNow : '—'))
const firstCandidateVersion = computed(() => (versionRow.value ? versionRow.value.candidateVersion : '—'))

const trendPoints = computed(() => {
  const g = gap.value
  if (!g) return []
  return pointsBetween(g.channelId, g.startAt - 60 * 60000, g.endAt + 60 * 60000)
})
// 校验错误行（单位/格式不符）不进入趋势，避免把 cm 之类的错误值混进 Y 轴
const trendCandidates = computed(() => rows.value
  .filter((r) => r.checkStatus !== 'error')
  .map((r) => ({ collectedAt: r.collectedAt, candidateValue: r.candidateValue, method: r.method })))

function manualRowClass({ rowIndex }) {
  return rowIndex === manualBadIndex.value ? 'manual-bad-row' : ''
}

function showCheckReason(row) { checkDetail.value = row }

// 缺依据时定位到第一处问题行，而不是只弹一条提示
function locateManualProblem() {
  const idx = manualRows.value.findIndex((r) => {
    const e = manualError(r)
    return e && e !== '缺少来源凭证，可保存草稿但不可提交'
  })
  if (idx < 0) return -1
  manualBadIndex.value = idx
  nextTick(() => {
    const el = document.querySelector('.manual-bad-row')
    if (el && el.scrollIntoView) el.scrollIntoView({ block: 'center', behavior: 'smooth' })
  })
  return idx
}

function manualError(row) {
  const g = gap.value
  if (!g) return ''
  if (!row.at) return '请选择采集时刻'
  if (row.at < g.startAt || row.at >= g.endAt) return '采集时刻必须落在处理范围内'
  if (row.value === '' || row.value === null) return '请输入实测值'
  const n = Number(row.value)
  if (!isFinite(n)) return '实测值必须为数字'
  if (n <= 0 || n > 1000) return '实测值超出合理范围'
  const dup = manualRows.value.some((x) => x !== row && x.at === row.at)
  if (dup) return '同一采集时刻重复登记'
  return ''
}

function addRow() {
  const used = manualRows.value.map((r) => r.at)
  const next = expectedSlots(gap.value).find((t) => used.indexOf(t) < 0)
  manualRows.value.push(blankRow(next || 0))
}
function removeRow(i) { manualRows.value.splice(i, 1) }

function hasWork() {
  return !!(manualRows.value.some((r) => r.at || r.value || r.evidence) || rows.value.length || backfillPreview.value.length || interpPreview.value.length)
}

function pickMethod(m) {
  if (!m) return
  if (m.disabled) { if (m.reason) ElMessage.warning(m.reason); return }
  if (m.value === method.value) return
  if (hasWork()) { askSwitch(m.value); return }
  applyMethod(m.value)
}

function askSwitch(next) {
  ElMessageBox.confirm(
    '切换修复方式将保留或放弃当前草稿，请选择处理方式',
    '切换修复方式',
    { confirmButtonText: '保留草稿', cancelButtonText: '放弃草稿', type: 'warning', distinguishCancelAndClose: true }
  ).then(() => {
    saveDraftNow(true)
    applyMethod(next)
    ElMessage.success('已保留原草稿，切换到 ' + dictLabel('repairMethod', next))
  }).catch((action) => {
    if (action === 'cancel') {
      applyMethod(next)
      ElMessage.info('已放弃原草稿并切换方式')
    }
  })
}

function applyMethod(v) {
  method.value = v
  rows.value = []
  netError.value = null
  rowDetail.value = null
  backfillPreview.value = []
  interpPreview.value = []
  if (v === 'manual') {
    if (!manualRows.value.length) addRow()
  } else if (v === 'backfill') {
    backfillSource.value = (backfillSources.value[0] || {}).id || ''
    backfillPreview.value = buildBackfillRows(gap.value, backfillSource.value)
  } else if (v === 'interpolation') {
    interpPreview.value = interp.value.ok ? buildInterpolationRows(gap.value) : []
  } else if (v === 'resume') {
    resumeRun.progress = 0
    resumeRun.state = '等待'
    resumeRun.failAt = 0
    resumeRun.running = false
  }
  if (step.value !== 1) step.value = 1
}

function runResume() {
  if (resumeRun.running) return
  resumeRun.running = true
  resumeRun.failAt = 0
  resumeRun.progress = 0
  resumeRun.state = '等待'
  const timer = setInterval(() => {
    resumeRun.progress = Math.min(100, resumeRun.progress + 12)
    if (resumeRun.progress >= 30 && resumeRun.progress < 75) resumeRun.state = '重取中'
    if (resumeRun.progress >= 75 && resumeRun.progress < 100) resumeRun.state = '部分入库'
    if (resumeRun.progress >= 100) {
      resumeRun.state = '已完成'
      resumeRun.running = false
      clearInterval(timer)
      ElMessage.success('续传完成：可提交行已生成，同值重复报文已跳过')
    }
  }, 130)
}

function showRowDetail(row) { rowDetail.value = row }

function toPreview() {
  if (!gap.value) return
  if (!method.value) { ElMessage.warning('请选择修复方式'); return }
  if (!can('repair')) { ElMessage.warning('当前角色无补录 / 续传 / 回填 / 插值权限'); return }
  let built = []
  if (method.value === 'manual') {
    if (!manualRows.value.length) { ElMessage.warning('请至少登记一行实测记录'); return }
    const badIdx = locateManualProblem()
    if (badIdx >= 0) {
      const bad = manualRows.value[badIdx]
      ElMessage.warning('第 ' + (badIdx + 1) + ' 行：' + manualError(bad) + '（已定位到该行）')
      return
    }
    const payload = manualRows.value.map((r) => ({ at: r.at, value: Number(r.value), evidence: r.evidence }))
    built = buildManualRows(gap.value, payload)
    built.forEach((c, i) => {
      c.reason = manualRows.value[i] ? manualRows.value[i].reason : ''
      c.note = manualRows.value[i] ? manualRows.value[i].note : ''
    })
  } else if (method.value === 'resume') {
    if (resumeRun.progress < 100) { ElMessage.warning('请先发起续传并等待重取完成'); return }
    built = buildResumeRows(gap.value)
  } else if (method.value === 'backfill') {
    if (!backfillAuthorized.value) { ElMessage.warning('来源文件未授权，不可回填'); return }
    built = buildBackfillRows(gap.value, backfillSource.value)
  } else if (method.value === 'interpolation') {
    if (!interp.value.ok) { ElMessage.warning(interp.value.reason); return }
    built = buildInterpolationRows(gap.value)
  }
  if (!built.length) { ElMessage.warning('当前没有可提交的候选记录（该时段可能已有记录）'); return }
  rows.value = built
  step.value = 2
  ElMessage.success('已生成 ' + built.length + ' 行候选记录，请校验后提交复核')
}

function rowClass({ row }) { return row.checkStatus === 'error' ? 'row-error' : (row.checkStatus === 'conflict' ? 'row-conflict' : '') }

const conflict = reactive({ visible: false, row: null, action: '', reason: '' })
function openConflict(row) {
  conflict.row = row
  conflict.action = row.conflictAction || ''
  conflict.reason = row.conflictReason || ''
  conflict.visible = true
}
function confirmConflict() {
  if (!can('resolveConflict')) { ElMessage.warning('无冲突处理权限'); return }
  if (!conflict.action) { ElMessage.warning('请选择处理方式'); return }
  if (!conflict.reason.trim()) { ElMessage.warning('无理由不得确认，请填写处理理由'); return }
  import('../mock/station-ops').then((mod) => {
    mod.resolveConflict(conflict.row.id, conflict.action, conflict.reason.trim())
    conflict.visible = false
    ElMessage.success(conflict.action === 'keep' ? '已保留现值，候选行将跳过' : '已选择采用新版本，复核通过时更新采用值')
  })
}

function submit() {
  if (!gap.value) return
  if (!can('repair')) { ElMessage.warning('当前角色无提交复核权限'); return }
  if (!rows.value.some((r) => r.checkStatus === 'valid' || r.checkStatus === 'conflict')) {
    ElMessage.warning('没有可提交的候选记录（错误行与同值重复行不计入）'); return
  }
  const key = pendingKey.value || ('IDEM-' + gap.value.id + '-' + Date.now())
  pendingKey.value = key
  saveDraftNow(true)
  if (demoNetFail.value) {
    netError.value = { key: key }
    ElMessage.error('网络异常，批次和草稿已保留。可先查询结果，或沿用原批次重试')
    return
  }
  doSubmit(key)
}

function doSubmit(key) {
  try {
    const b = submitBatch(gap.value, method.value, rows.value, {
      sourceName: sourceNameText(), evidence: evidenceText(), breakpoint: breakpointText(), idempotencyKey: key
    })
    netError.value = null
    step.value = 3
    ElMessage.success('已提交复核，批次号 ' + b.id)
    router.push('/station-repair-result/' + b.id)
  } catch (e) {
    netError.value = { key: key }
    ElMessage.error('网络异常，批次和草稿已保留')
  }
}

function sourceNameText() {
  if (method.value === 'manual') return '人工补录（现场登记）'
  if (method.value === 'resume') return resumeSource.value
  if (method.value === 'backfill') {
    const s = backfillSources.value.find((x) => x.id === backfillSource.value)
    return s ? s.name : '历史回填'
  }
  return '线性插值规则 ' + (interp.value.ruleVersion || 'RULE-INT-1.0')
}
function evidenceText() {
  if (method.value === 'manual') return manualRows.value.map((r) => r.evidence).filter(Boolean).join('；')
  if (method.value === 'backfill') return backfillSource.value ? (backfillKind.value === 'batch' ? '授权历史批次 ' : '来源文件 ') + backfillSource.value : ''
  if (method.value === 'resume') return '报文重放 · 断点 ' + fmtTime(gap.value.startAt)
  const p = interp.value.prev
  const n = interp.value.next
  return p && n ? '前后边界实测 ' + fmtTime(p.at) + ' 与 ' + fmtTime(n.at) : ''
}
function breakpointText() {
  return method.value === 'resume' ? fmtTime(gap.value.startAt) : null
}

function queryResult() {
  if (!pendingKey.value) { ElMessage.info('暂无可查询的提交'); return }
  const hit = batchesOf(gap.value.id).find((b) => b.idempotencyKey === pendingKey.value)
  if (hit) { ElMessage.success('已查询到批次 ' + hit.id); router.push('/station-repair-result/' + hit.id); return }
  ElMessage.info('未查询到该批次结果，可能是网络尚未恢复；可继续沿用原批次重试')
}
function retrySubmit() {
  if (!pendingKey.value) return
  const hit = batchesOf(gap.value.id).find((b) => b.idempotencyKey === pendingKey.value)
  if (hit) { router.push('/station-repair-result/' + hit.id); return }
  demoNetFail.value = false
  doSubmit(pendingKey.value)
}

function saveDraftNow(silent) {
  if (!gap.value || !method.value) return
  const payload = {
    method: method.value,
    manualRows: manualRows.value.map((r) => ({ at: r.at, value: r.value, evidence: r.evidence, reason: r.reason, note: r.note })),
    backfillSource: backfillSource.value,
    idempotencyKey: pendingKey.value
  }
  saveDraft(gap.value, payload)
  draftInfo.value = draftOf(gap.value)
  if (!silent) ElMessage.success('草稿已保存（' + dictLabel('repairMethod', method.value) + '）')
}
function clearDraft() {
  if (!gap.value) return
  gap.value.draft = null
  draftInfo.value = null
  ElMessage.info('已放弃草稿')
}

function openBatch(id) { router.push('/station-repair-result/' + id) }
function backToGap() { router.push('/station-gap') }
function gotoAlarm() {
  router.push({ path: '/station-manage', query: { tab: 'alarms', station: gap.value.stationId, alarm: gap.value.alarmId } })
}

function init() {
  step.value = 1
  rows.value = []
  manualRows.value = []
  netError.value = null
  pendingKey.value = ''
  existingBatch.value = null
  draftInfo.value = null
  const g = gap.value
  if (!g) return
  const pending = batchesOf(g.id).find((b) => b.status === 'pendingReview' && candidatesOf(b.id).some((c) => c.reviewStatus === 'pending'))
  const draft = draftOf(g)
  if (pending) {
    existingBatch.value = pending
    method.value = pending.method
    rows.value = candidatesOf(pending.id)
    step.value = 2
    if (draft) draftInfo.value = draft
    return
  }
  if (draft) {
    draftInfo.value = draft
    method.value = draft.method || 'manual'
    if (method.value === 'manual' && draft.manualRows && draft.manualRows.length) {
      manualRows.value = draft.manualRows.map((r) => {
        uid += 1
        return { key: uid, at: r.at, value: r.value, evidence: r.evidence, reason: r.reason, note: r.note }
      })
    }
    if (draft.backfillSource) backfillSource.value = draft.backfillSource
    pendingKey.value = draft.idempotencyKey || ''
    if (method.value === 'backfill') backfillPreview.value = buildBackfillRows(g, backfillSource.value)
    if (method.value === 'interpolation') interpPreview.value = interp.value.ok ? buildInterpolationRows(g) : []
  }
}

onMounted(() => { init() })
</script>

<style scoped>
.rp-page { padding-bottom: 90px; }
.crumb { margin-bottom: 10px; }
.ctx-head { padding: 12px 16px; }
.ctx-row { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; padding: 3px 0; }
.ctx-k { color: #6b7a90; font-size: 12px; }
.ctx-v { font-size: 13px; color: #1f2d3d; margin-right: 12px; }
.bad-text { color: #e04a4a; font-weight: 600; }
.warn-text { color: #d9930b; }
.steps-panel { padding: 10px 16px; }
.notice { display: flex; align-items: center; gap: 8px; padding: 10px 16px; font-size: 13px; background: #f4f8ff; }
.notice.bad { background: #fff4f4; color: #a4262c; }
.sec-title { font-weight: 600; font-size: 14px; margin-bottom: 10px; }
.method-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px; }
.mcard { border: 1px solid #dfe5ee; border-radius: 8px; padding: 12px; cursor: pointer; transition: border-color .15s, box-shadow .15s; background: #fff; }
.mcard:hover { border-color: #7ea6e0; }
.mcard.on { border-color: #2f6fdd; box-shadow: 0 0 0 2px rgba(47, 111, 221, .12); background: #f7faff; }
.mcard.disabled { cursor: not-allowed; background: #f7f8fa; color: #9aa4b2; }
.mcard-h { font-weight: 600; }
.mcard-d { font-size: 12px; color: #6b7a90; margin: 6px 0; line-height: 1.6; }
.mcard-r { font-size: 12px; color: #d9930b; }
.mcard-r.ok { color: #019c6c; }
.cell-err { color: #e04a4a; font-size: 12px; margin-top: 2px; }
.row-actions { display: flex; align-items: center; gap: 10px; margin-top: 10px; }
.kv-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px 24px; }
.kv { display: flex; gap: 10px; font-size: 13px; }
.kv .k { color: #6b7a90; min-width: 96px; }
.kv .v { color: #1f2d3d; }
.prog-line { display: flex; align-items: center; gap: 12px; margin-top: 12px; }
.bf-kind { margin-right: 4px; }
.bf-head { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; margin-bottom: 12px; font-size: 13px; }
.bf-head .k { color: #6b7a90; }
.map-preview { margin-bottom: 12px; }
.mp-title { font-size: 13px; color: #334; margin-bottom: 6px; font-weight: 600; }
.mp-table { width: 100%; border-collapse: collapse; font-size: 12px; }
.mp-table th, .mp-table td { border: 1px solid #e6ebf2; padding: 6px 8px; text-align: left; }
.mp-table th { background: #f6f8fb; color: #556; }
.row-detail { margin-top: 8px; }
.chip-row { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.chip { border-radius: 10px; padding: 6px 14px; background: #fff; border: 1px solid #e3e8f0; display: flex; align-items: baseline; gap: 6px; }
.chip .cn { font-size: 18px; font-weight: 700; }
.chip .cl { font-size: 12px; color: #6b7a90; }
.chip.ok { border-color: #bfe3d3; } .chip.ok .cn { color: #019c6c; }
.chip.mute .cn { color: #8a99ad; }
.chip.warn { border-color: #f2dcae; } .chip.warn .cn { color: #d9930b; }
.chip.bad { border-color: #f3c2c2; } .chip.bad .cn { color: #e04a4a; }
.rp-actions { position: sticky; bottom: 0; display: flex; align-items: center; gap: 8px; padding: 10px 16px; background: #fff; box-shadow: 0 -2px 8px rgba(20, 40, 80, .06); z-index: 5; }
.cf-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.cf-col { border: 1px solid #e6ebf2; border-radius: 8px; padding: 10px 12px; }
.cf-col.cand { border-color: #f0d7a8; background: #fffdf6; }
.cf-t { font-size: 12px; color: #6b7a90; }
.cf-v { font-size: 20px; font-weight: 700; margin: 4px 0; }
.cf-l { font-size: 12px; color: #6b7a90; }
.cf-meta { margin-top: 10px; font-size: 12px; color: #556; }
.cf-ev { margin-top: 6px; font-size: 12px; color: #556; line-height: 1.7; }
.empty-state { padding: 40px 16px; text-align: center; }
.legend-tip { font-size: 12px; margin-top: 6px; }
.pd-toggle { display: flex; align-items: center; gap: 10px; margin-top: 8px; }
.pd-toggle .muted { font-size: 12px; }
.check-table :deep(.el-table__row) { cursor: pointer; }
:deep(.manual-bad-row) { background: #fff4f4; }
:deep(.manual-bad-row td) { background: #fff4f4 !important; }
.mb8 { margin-bottom: 8px; }
.mt8 { margin-top: 8px; }
.ml6 { margin-left: 6px; }
.mr8 { margin-right: 8px; }
:deep(.row-error) { background: #fff5f5 !important; }
:deep(.row-conflict) { background: #fffaf0 !important; }
</style>
