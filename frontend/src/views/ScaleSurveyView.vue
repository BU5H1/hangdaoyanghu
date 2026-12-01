<template>
  <div class="sw-page">
    <el-breadcrumb separator="›" class="sw-crumb">
      <el-breadcrumb-item>航道养护尺度动态管理</el-breadcrumb-item>
      <el-breadcrumb-item>航道养护尺度预警管理</el-breadcrumb-item>
      <el-breadcrumb-item>尺度探测成果</el-breadcrumb-item>
    </el-breadcrumb>

    <div class="sw-head">
      <div>
        <h1>尺度探测成果</h1>
        <div class="sub">按批次接入测量成果：登记测次、导入解析、图层核对、断面与浅点明细、质量核查与采用；核查通过前不参与预警计算</div>
      </div>
      <div class="sp"></div>
      <div class="sw-actions">
        <el-select v-model="role" size="default" style="width: 140px">
          <el-option v-for="r in ROLES" :key="r.value" :label="r.label" :value="r.value" />
        </el-select>
        <el-tag type="info" effect="plain">{{ SAMPLE_TAG }}</el-tag>
        <el-button size="default" :icon="Plus" :disabled="!roleCfg.canEdit" @click="openRegister">登记测次</el-button>
        <el-button size="default" type="primary" :icon="Upload" :disabled="!roleCfg.canEdit" @click="openImport">导入成果</el-button>
      </div>
    </div>

    <div class="sw-panel">
      <div class="sw-panel-head">
        <span class="t">批次接入与预览</span>
        <el-tag size="small" type="info" effect="plain">最近批次 {{ IMPORT_PREVIEW.fileName }}</el-tag>
        <span class="sp"></span>
        <span class="hint">解析后先计数再入库；纸质资料须关联名称、页码或附件</span>
        <el-button text size="small" @click="batchOpen = !batchOpen">{{ batchOpen ? '收起' : '展开' }}</el-button>
      </div>
      <div v-show="batchOpen">
      <div class="sw-kpis four" style="margin-bottom: 4px">
        <div class="sw-kpi ok">
          <div class="k">有效记录</div>
          <div class="v">{{ IMPORT_COUNTS.valid.toLocaleString() }}<small>条</small></div>
          <div class="f">通过解析、可进入核查</div>
        </div>
        <div class="sw-kpi warn">
          <div class="k">重复记录</div>
          <div class="v">{{ IMPORT_COUNTS.duplicate }}<small>条</small></div>
          <div class="f">相同源记录跳过，不覆盖既有成果</div>
        </div>
        <div class="sw-kpi bad">
          <div class="k">冲突记录</div>
          <div class="v">{{ IMPORT_COUNTS.conflict }}<small>条</small></div>
          <div class="f">同坐标异值，须逐条确认</div>
        </div>
        <div class="sw-kpi bad">
          <div class="k">缺项记录</div>
          <div class="v">{{ IMPORT_COUNTS.missing }}<small>条</small></div>
          <div class="f">缺基准、断面或里程，暂不入库</div>
        </div>
      </div>
      <el-tabs v-model="inspectTab" class="sw-detail-tabs">
        <el-tab-pane label="字段映射" name="fields">
          <el-table :data="IMPORT_FIELDS" border size="small">
            <el-table-column prop="raw" label="源字段" width="96" />
            <el-table-column prop="target" label="系统字段" width="130" />
            <el-table-column prop="group" label="类别" width="80" />
            <el-table-column label="必填" width="60" align="center">
              <template #default="{ row }">{{ row.required ? '是' : '否' }}</template>
            </el-table-column>
            <el-table-column prop="sample" label="示例值" min-width="150" />
            <el-table-column prop="unit" label="单位" width="70" />
            <el-table-column label="映射" width="80" align="center">
              <template #default="{ row }">
                <el-tag size="small" :type="row.matched ? 'success' : 'info'" effect="plain">{{ row.matched ? '已匹配' : '未使用' }}</el-tag>
              </template>
            </el-table-column>
          </el-table>
          <div class="sw-note">坐标、时间、要素值、单位与垂直基准为必填；断面编号与里程用于断面归属，缺失时列入缺项。</div>
        </el-tab-pane>
        <el-tab-pane label="问题行与原因" name="issues">
          <el-table :data="IMPORT_ISSUES" border size="small" max-height="300">
            <el-table-column prop="row" label="行号" width="88" />
            <el-table-column label="位置" width="150">
              <template #default="{ row }">{{ row.km }} {{ row.offset }}</template>
            </el-table-column>
            <el-table-column prop="raw" label="原值" width="76" align="right" />
            <el-table-column label="类别" width="92">
              <template #default="{ row }">
                <el-tag size="small" :type="row.kind === 'conflict' ? 'danger' : row.kind === 'duplicate' ? 'warning' : 'info'" effect="plain">
                  {{ issueLabel(row.kind) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="reason" label="原因与处理" min-width="260" />
          </el-table>
        </el-tab-pane>
        <el-tab-pane label="纸质资料" name="paper">
          <div class="sw-field-grid three">
            <div class="sw-field">
              <span class="label">资料名称</span>
              <span class="val">{{ IMPORT_PAPER.title }}</span>
            </div>
            <div class="sw-field">
              <span class="label">页码 / 图幅</span>
              <span class="val">{{ IMPORT_PAPER.pages }}</span>
            </div>
            <div class="sw-field">
              <span class="label">附件</span>
              <span class="val">{{ IMPORT_PAPER.attachment }}</span>
            </div>
            <div class="sw-field">
              <span class="label">归档位置</span>
              <span class="val">{{ IMPORT_PAPER.archive }}</span>
            </div>
            <div class="sw-field">
              <span class="label">关联测次</span>
              <span class="val">{{ IMPORT_PREVIEW.fileName }}</span>
            </div>
            <div class="sw-field">
              <span class="label">核对状态</span>
              <span class="val">页码与扫描件一致，可追溯</span>
            </div>
          </div>
          <div class="sw-banner info" style="margin-top: 8px; margin-bottom: 0">
            <span class="ico">纸质</span>
            <div>纸质资料数字化成果必须同时登记资料名称、页码或附件，并与测次编号关联；未关联的资料不得作为判定凭证。</div>
          </div>
        </el-tab-pane>
      </el-tabs>
      </div>
    </div>

    <div class="sw-filter">
      <el-select v-model="fSegment" placeholder="航段" clearable size="default" filterable style="width: 200px">
        <el-option v-for="s in SEGMENTS" :key="s.id" :label="s.name" :value="s.id" />
      </el-select>
      <el-select v-model="fSurveyId" placeholder="测次" clearable size="default" filterable style="width: 160px">
        <el-option v-for="s in SURVEYS" :key="s.id" :label="s.id" :value="s.id" />
      </el-select>
      <el-date-picker v-model="fDates" type="daterange" value-format="YYYY-MM-DD" start-placeholder="测量开始" end-placeholder="测量结束" size="default" style="width: 260px" />
      <el-select v-model="fType" placeholder="成果类型" clearable size="default" style="width: 120px">
        <el-option v-for="t in SURVEY_TYPES" :key="t" :label="t" :value="t" />
      </el-select>
      <el-select v-model="fStatus" placeholder="质量状态" clearable size="default" style="width: 130px">
        <el-option v-for="v in dictOptions('surveyStatus')" :key="v.value" :label="v.label" :value="v.value" />
      </el-select>
      <el-input v-model="fKeyword" placeholder="测次 / 文件 / 断面" clearable size="default" style="width: 170px" />
      <div class="grow"></div>
      <span class="sw-sub">共 {{ list.length }} 个成果</span>
    </div>

    <div class="sw-survey-grid">
      <div class="sw-panel">
        <div class="sw-panel-head">
          <span class="t">成果列表</span>
          <span class="sp"></span>
          <span class="hint">点击切换</span>
        </div>
        <el-table :data="list" border size="small" highlight-current-row height="540" @row-click="selectSurvey">
          <el-table-column label="成果 / 测次" min-width="0">
            <template #default="{ row }">
              <div class="sw-strong">{{ row.id }}</div>
              <div class="sw-sub">{{ segmentName(row.segmentId) }}</div>
              <div class="sw-sub">{{ row.type }} · {{ fmtDate(row.periodStart) }} 测</div>
            </template>
          </el-table-column>
          <el-table-column label="状态" width="88">
            <template #default="{ row }">
              <el-tag size="small" :type="tagType(dictTone('surveyStatus', row.status))" effect="plain">{{ dictLabel('surveyStatus', row.status) }}</el-tag>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <div class="sw-col">
        <div class="sw-panel">
          <div class="sw-panel-head">
            <span class="t">{{ selected ? selected.id : '未选择成果' }}</span>
            <el-tag v-if="selected" size="small" :type="tagType(dictTone('surveyStatus', selected.status))" effect="plain">{{ dictLabel('surveyStatus', selected.status) }}</el-tag>
            <span class="sp"></span>
            <span class="hint" v-if="selected">{{ segmentName(selected.segmentId) }} · {{ fmtDateTime(selected.receivedAt) }} 接收</span>
          </div>
          <div v-if="selected">
            <div class="sw-layer-row">
              <span class="lb">图层</span>
              <el-checkbox-group v-model="layers" size="small">
                <el-checkbox-button v-for="l in LAYER_OPTIONS" :key="l.key" :label="l.key">{{ l.label }}</el-checkbox-button>
              </el-checkbox-group>
            </div>
            <div class="sw-map" style="height: 340px">
              <SurveyMap v-if="mapReady" :areas="mapAreas" :markers="mapMarkers" :legend="mapLegend" height="340px" :fit="true" @pick="onMapPick" />
              <div v-else class="empty">该航段缺少几何数据，测点、断面与覆盖边界无法定位</div>
            </div>
            <div class="sw-legend">
              <span><i style="background: #006fff"></i>航道中心线</span>
              <span v-if="hasLayer('lines')"><i style="background: #6aa9ff"></i>测线</span>
              <span v-if="hasLayer('section')"><i style="background: #7a5af8"></i>断面位置</span>
              <span v-if="hasLayer('boundary')"><i style="background: #9bb8dd"></i>覆盖边界</span>
              <span v-if="hasLayer('shallow')"><i style="background: #e04a4a"></i>浅点</span>
            </div>
          </div>
          <div v-else class="sw-empty">从左侧选择成果查看图层与明细</div>
        </div>

        <div class="sw-panel" v-if="selected">
          <div class="sw-panel-head">
            <span class="t">断面剖面</span>
            <el-select v-model="sectionId" size="small" style="width: 150px">
              <el-option v-for="s in sections" :key="s.id" :label="s.id" :value="s.id" />
            </el-select>
            <span class="sp"></span>
            <span class="hint">基准 {{ cross ? cross.datum : '—' }} · 单位 {{ cross ? cross.unit : 'm' }}</span>
          </div>
          <div ref="chartEl" class="sw-chart" style="height: 240px"></div>
          <div class="sw-legend">
            <span><i style="background: #006fff"></i>实测水深</span>
            <span><i style="background: #e6a20b"></i>维护水深</span>
            <span><i style="background: #a9b6c6"></i>设计水深</span>
          </div>
          <div class="sw-note">横轴为断面横距（相对中心线，左负右正，单位 m）；纵轴为水深（m），向下为深，基准随断面标注；缺测点不插值。</div>
        </div>
      </div>

      <div class="sw-panel sw-map-side">
        <div class="sw-panel-head">
          <span class="t">成果详情</span>
          <span class="sp"></span>
          <span class="hint" v-if="selected">{{ selected.type }} · {{ selected.voucher ? selected.voucher.page : '—' }}</span>
        </div>
        <div v-if="selected" class="sw-detail-kv">
          <div><span class="k">设备 / 方法</span><span class="v">{{ selected.method }}<br /><span class="sw-sub">{{ selected.device }}</span></span></div>
          <div><span class="k">采集时间</span><span class="v">{{ fmtDateTime(selected.periodStart) }} 至 {{ fmtDateTime(selected.periodEnd) }}</span></div>
          <div><span class="k">接收时间</span><span class="v">{{ fmtDateTime(selected.receivedAt) }}</span></div>
          <div><span class="k">原始值</span><span class="v">{{ selected.original && selected.original.depth ? num(selected.original.depth, 2) + ' m' : '—' }}<br /><span class="sw-sub">{{ selected.original ? selected.original.datum : '—' }}</span></span></div>
          <div><span class="k">标准化值</span><span class="v">{{ selected.standardized && selected.standardized.depth ? num(selected.standardized.depth, 2) + ' m' : '—' }}<br /><span class="sw-sub">{{ selected.conversion }}</span></span></div>
          <div><span class="k">凭证</span><span class="v">{{ selected.voucher.file }}<br /><span class="sw-sub">{{ selected.voucher.page }} · {{ selected.voucher.attachment }}<br />{{ selected.voucher.hash }}</span></span></div>
          <div><span class="k">覆盖 / 点数</span><span class="v">{{ selected.coverage ? (selected.coverage * 100).toFixed(0) + '%' : '—' }} · {{ selected.points ? selected.points.toLocaleString() + ' 点' : selected.lines + ' 条测线' }}</span></div>
        </div>
        <div v-if="pickedPoint" class="sw-banner info" style="margin-top: 10px; margin-bottom: 0">
          <span class="ico">选中{{ pickedPoint.kind === 'shallow' ? '浅点' : '测点' }}</span>
          <div>
            {{ pickedPoint.location }} · 原值 {{ pickedPoint.raw }} m，标准化 {{ pickedPoint.std }} m<br />
            采集时间 {{ pickedPoint.time }}<span v-if="pickedPoint.level"> · {{ dictLabel('level', pickedPoint.level) }}</span>
          </div>
        </div>
        <div v-else class="sw-note" style="margin-top: 10px">在图上点选浅点或测点，联动显示原值、标准化值与采集时间。</div>
      </div>
    </div>

    <div class="sw-panel" v-if="selected">
      <div class="sw-panel-head">
        <span class="t">质量核查与采用</span>
        <span class="sp"></span>
        <el-radio-group v-model="detailTab" size="small">
          <el-radio-button label="check">核查清单</el-radio-button>
          <el-radio-button label="compare">两期对比</el-radio-button>
          <el-radio-button label="history">版本留痕</el-radio-button>
        </el-radio-group>
      </div>

      <div v-if="detailTab === 'check'">
        <div class="sw-check" v-for="q in qualityRows" :key="q.key">
          <span class="nm">{{ q.label }}</span>
          <span class="std">{{ q.standard }}<br /><span class="sw-sub">{{ q.note }}</span></span>
          <span class="st">
            <el-tag v-if="q.ok" size="small" type="success" effect="plain">通过</el-tag>
            <el-tag v-else size="small" :type="q.blocking ? 'danger' : 'warning'" effect="plain">{{ q.blocking ? '阻塞 ' + q.count : '提示 ' + q.count }}</el-tag>
          </span>
        </div>
        <div v-if="blockingRows.length" class="sw-banner bad" style="margin-top: 10px; margin-bottom: 0">
          <span class="ico">阻塞项</span>
          <div>仍有 {{ blockingRows.length }} 项阻塞问题（{{ blockingRows.map((x) => x.label).join('、') }}）。采用时须确认处理结果，或将参与范围限定为已核查通过的里程。</div>
        </div>
        <div v-else class="sw-banner ok" style="margin-top: 10px; margin-bottom: 0">
          <span class="ico">通过</span>
          <div>核查项全部通过，可采用并参与预警计算。</div>
        </div>
        <el-table :data="shallowRows" border size="small" style="margin-top: 10px" max-height="220">
          <el-table-column label="浅点位置" width="150">
            <template #default="{ row }">K{{ row.km.toFixed(3) }} {{ row.offset }}</template>
          </el-table-column>
          <el-table-column label="原始值" width="90" align="right">
            <template #default="{ row }">{{ num(row.depth + 0.42, 2) }} m</template>
          </el-table-column>
          <el-table-column label="标准化值" width="100" align="right">
            <template #default="{ row }">{{ num(row.depth, 2) }} m</template>
          </el-table-column>
          <el-table-column label="与维护值" width="96" align="right">
            <template #default="{ row }">
              <span :class="row.diff < 0 ? 'diff-bad' : 'diff-ok'">{{ (row.diff > 0 ? '+' : '') + num(row.diff, 2) }}</span>
            </template>
          </el-table-column>
          <el-table-column label="等级" width="80">
            <template #default="{ row }"><span class="sw-level" :class="row.level">{{ dictLabel('level', row.level) }}</span></template>
          </el-table-column>
          <el-table-column label="采集时间" width="150">
            <template #default>{{ fmtDateTime(selected.periodStart) }}</template>
          </el-table-column>
          <el-table-column prop="note" label="说明" min-width="130" />
        </el-table>
        <div class="sw-note" v-if="!shallowRows.length">本次成果未发现低于维护水深的浅点。</div>
      </div>

      <div v-else-if="detailTab === 'compare'">
        <div class="sw-filter" style="border: 0; padding: 0 0 10px">
          <span class="sw-sub">前期成果</span>
          <el-select v-model="compareA" size="default" filterable style="width: 190px">
            <el-option v-for="s in compareOptions" :key="s.id" :label="s.id + ' · ' + fmtDate(s.periodStart)" :value="s.id" />
          </el-select>
          <span class="sw-sub">后期成果</span>
          <el-select v-model="compareB" size="default" filterable style="width: 190px">
            <el-option v-for="s in compareOptions" :key="s.id" :label="s.id + ' · ' + fmtDate(s.periodStart)" :value="s.id" />
          </el-select>
          <div class="grow"></div>
          <span class="sw-sub">仅共同覆盖且基准可比的范围参与对比</span>
        </div>
        <template v-if="compareResult && compareResult.ok">
          <el-descriptions :column="4" border size="small">
            <el-descriptions-item label="共同覆盖范围">{{ compareResult.range }}</el-descriptions-item>
            <el-descriptions-item label="共同覆盖长度">{{ compareResult.lengthKm }} km</el-descriptions-item>
            <el-descriptions-item label="基准">{{ compareResult.datumA }} / {{ compareResult.datumB }}</el-descriptions-item>
            <el-descriptions-item label="可比性">
              <el-tag size="small" :type="compareResult.datumComparable ? 'success' : 'danger'" effect="plain">{{ compareResult.datumComparable ? '基准可比' : '基准不可比' }}</el-tag>
            </el-descriptions-item>
          </el-descriptions>
          <div v-if="!compareResult.datumComparable" class="sw-banner bad" style="margin-top: 10px; margin-bottom: 0">
            <span class="ico">不可比</span>
            <div>两期垂直基准不一致（{{ compareResult.datumA }} / {{ compareResult.datumB }}），仅展示范围信息，差值不得用于判定；须先统一基准。</div>
          </div>
          <table class="sw-compare" style="margin-top: 10px">
            <thead>
              <tr><th>对比项</th><th>前期</th><th>后期</th><th>差值</th></tr>
            </thead>
            <tbody>
              <tr v-for="row in compareResult.rows" :key="row.item">
                <td>{{ row.item }}</td>
                <td class="num">{{ row.a }}</td>
                <td class="num">{{ row.b }}</td>
                <td class="num" :class="row.diff < 0 ? 'diff-bad' : 'diff-ok'">{{ (row.diff > 0 ? '+' : '') + row.diff }}</td>
              </tr>
            </tbody>
          </table>
          <div class="sw-note">差值 = 后期 − 前期；负值表示后期变浅。仅共同覆盖里程参与，范围外不做推断。</div>
        </template>
        <div v-else-if="compareResult" class="sw-banner warn" style="margin-bottom: 0">
          <span class="ico">无法对比</span>
          <div>{{ compareResult.reason }}</div>
        </div>
      </div>

      <div v-else>
        <div class="sw-timeline">
          <div class="sw-tl-item" v-for="(r, i) in revisions" :key="i" :class="i === revisions.length - 1 ? 'current' : 'done'">
            <div class="h">{{ r.version }} · {{ dictLabel('surveyStatus', r.status) }}<span class="sw-sub" style="margin-left: 8px">{{ fmtDateTime(r.at) }} · {{ r.by }}</span></div>
            <div class="t">{{ r.reason }}</div>
          </div>
        </div>
        <div class="sw-note">状态变更与理由随版本保存；补正后重新入库生成新版本，历史核查与判定仍按旧版本追溯。</div>
      </div>

      <div v-if="lastImpact" class="sw-banner warn" style="margin-top: 10px; margin-bottom: 0">
        <span class="ico">影响提示</span>
        <div>{{ lastImpact }}</div>
      </div>

      <div class="sw-actions" style="margin-top: 14px; border-top: 1px solid #eef2f7; padding-top: 12px">
        <el-button type="primary" :disabled="!roleCfg.canEdit || selected.status === 'adopted'" @click="openAdopt">确认采用</el-button>
        <el-button :disabled="!roleCfg.canEdit" @click="openLimit">限定可用范围</el-button>
        <el-button :disabled="!roleCfg.canEdit" @click="openReturn">退回补充</el-button>
        <el-button :disabled="selected.status === 'pending'" @click="recheck">重新核查</el-button>
        <div class="sp" style="flex: 1"></div>
        <el-button text @click="exportCheck">导出核查记录</el-button>
      </div>
    </div>

    <el-dialog v-model="registerVisible" title="登记测次" width="760px" destroy-on-close>
      <div class="sw-banner info">
        <span class="ico">登记</span>
        <div>登记只建立测次台账，不生成测点；成果文件解析后再进入核查。纸质资料须填写资料名称与页码。</div>
      </div>
      <el-form label-width="110px" size="default">
        <div class="sw-field-grid">
          <el-form-item label="成果来源" required>
            <el-select v-model="regForm.source" style="width: 100%">
              <el-option v-for="v in dictOptions('surveySource')" :key="v.value" :label="v.label" :value="v.value" />
            </el-select>
          </el-form-item>
          <el-form-item label="所属航段" required>
            <el-select v-model="regForm.segmentId" filterable style="width: 100%">
              <el-option v-for="s in SEGMENTS" :key="s.id" :label="s.name" :value="s.id" />
            </el-select>
          </el-form-item>
          <el-form-item label="成果类型">
            <el-select v-model="regForm.type" style="width: 100%">
              <el-option v-for="t in SURVEY_TYPES" :key="t" :label="t" :value="t" />
            </el-select>
          </el-form-item>
          <el-form-item label="测量时段" required>
            <el-date-picker v-model="regRange" type="daterange" value-format="YYYY-MM-DD" start-placeholder="开始" end-placeholder="结束" style="width: 100%" />
          </el-form-item>
          <el-form-item label="设备 / 方法">
            <el-input v-model="regForm.method" placeholder="如：多波束测深（全覆盖）" />
          </el-form-item>
          <el-form-item label="实施单位">
            <el-input v-model="regForm.operator" placeholder="测绘单位或班组" />
          </el-form-item>
        </div>
        <div v-if="regForm.source === 'historical'">
          <div class="sw-field-grid three">
            <el-form-item label="资料名称" required>
              <el-input v-model="regForm.paperTitle" placeholder="纸质图件或报告名称" />
            </el-form-item>
            <el-form-item label="页码 / 图幅" required>
              <el-input v-model="regForm.paperPage" placeholder="如：第 12–14 页" />
            </el-form-item>
            <el-form-item label="附件">
              <el-input v-model="regForm.paperAttachment" placeholder="扫描件文件名" />
            </el-form-item>
          </div>
        </div>
        <el-form-item label="备注">
          <el-input v-model="regForm.notes" type="textarea" :rows="2" placeholder="登记说明、缺项与联系单位" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="registerVisible = false">取消</el-button>
        <el-button type="primary" @click="doRegister">登记测次</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="importVisible" title="导入探测成果" width="860px" destroy-on-close>
      <el-steps :active="importStep" align-center finish-status="success" style="margin-bottom: 18px">
        <el-step title="选择成果" />
        <el-step title="字段映射与计数" />
        <el-step title="问题确认与入库" />
      </el-steps>

      <div v-if="importStep === 0">
        <el-form label-width="100px" size="default">
          <div class="sw-field-grid">
            <el-form-item label="成果来源" required>
              <el-select v-model="importForm.source" style="width: 100%">
                <el-option v-for="v in dictOptions('surveySource')" :key="v.value" :label="v.label" :value="v.value" />
              </el-select>
            </el-form-item>
            <el-form-item label="所属航段" required>
              <el-select v-model="importForm.segmentId" filterable style="width: 100%">
                <el-option v-for="s in SEGMENTS" :key="s.id" :label="s.name" :value="s.id" />
              </el-select>
            </el-form-item>
            <el-form-item label="成果文件" required>
              <el-input v-model="importForm.fileName" placeholder="选择或拖入 .xyz / .csv / .pdf" />
            </el-form-item>
            <el-form-item label="数据类型">
              <el-select v-model="importForm.type" style="width: 100%">
                <el-option v-for="t in SURVEY_TYPES" :key="t" :label="t" :value="t" />
              </el-select>
            </el-form-item>
          </div>
        </el-form>
        <div class="sw-banner info" style="margin-bottom: 0">
          <span class="ico">提示</span>
          <div>导入只做解析与核查，不直接改判预警；采用后才进入判定队列。相同源记录自动跳过，同坐标异值列入冲突。</div>
        </div>
      </div>

      <div v-else-if="importStep === 1">
        <div class="sw-banner info">
          <span class="ico">解析</span>
          <div>{{ importForm.fileName }} · {{ importForm.type }} · 共 {{ IMPORT_COUNTS.valid + IMPORT_COUNTS.duplicate + IMPORT_COUNTS.conflict + IMPORT_COUNTS.missing }} 条记录，等待确认后入库。</div>
        </div>
        <div class="sw-kpis four" style="margin-bottom: 10px">
          <div class="sw-kpi ok"><div class="k">有效</div><div class="v">{{ IMPORT_COUNTS.valid.toLocaleString() }}</div></div>
          <div class="sw-kpi warn"><div class="k">重复</div><div class="v">{{ IMPORT_COUNTS.duplicate }}</div></div>
          <div class="sw-kpi bad"><div class="k">冲突</div><div class="v">{{ IMPORT_COUNTS.conflict }}</div></div>
          <div class="sw-kpi bad"><div class="k">缺项</div><div class="v">{{ IMPORT_COUNTS.missing }}</div></div>
        </div>
        <div class="sw-split two">
          <div>
            <div class="sw-panel-head"><span class="t">字段映射</span></div>
            <el-table :data="IMPORT_FIELDS" border size="small" max-height="240">
              <el-table-column prop="raw" label="源字段" width="86" />
              <el-table-column prop="target" label="系统字段" min-width="120" />
              <el-table-column label="必填" width="56" align="center">
                <template #default="{ row }">{{ row.required ? '是' : '否' }}</template>
              </el-table-column>
              <el-table-column label="映射" width="74" align="center">
                <template #default="{ row }">
                  <el-tag size="small" :type="row.matched ? 'success' : 'info'" effect="plain">{{ row.matched ? '已匹配' : '未用' }}</el-tag>
                </template>
              </el-table-column>
            </el-table>
          </div>
          <div>
            <div class="sw-panel-head"><span class="t">问题行（{{ IMPORT_ISSUES.length }}）</span></div>
            <el-table :data="IMPORT_ISSUES" border size="small" max-height="240">
              <el-table-column prop="row" label="行号" width="76" />
              <el-table-column label="类别" width="80">
                <template #default="{ row }">
                  <el-tag size="small" :type="row.kind === 'conflict' ? 'danger' : row.kind === 'duplicate' ? 'warning' : 'info'" effect="plain">{{ issueLabel(row.kind) }}</el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="reason" label="原因" min-width="160" />
            </el-table>
          </div>
        </div>
        <div v-if="hasPaper" class="sw-note" style="margin-top: 8px">纸质资料：{{ importForm.paperTitle || IMPORT_PAPER.title }} · {{ importForm.paperPage || IMPORT_PAPER.pages }} · {{ importForm.paperAttachment || IMPORT_PAPER.attachment }}</div>
      </div>

      <div v-else>
        <div v-if="duplicateHit" class="sw-banner bad">
          <span class="ico">重复导入</span>
          <div>{{ duplicateHit.note }}。确认后本次导入将跳过，既有成果与版本不变。</div>
        </div>
        <div v-else class="sw-banner ok">
          <span class="ico">可入库</span>
          <div>未发现相同源记录；冲突与缺项行按问题清单处理，成果按待核查入库。</div>
        </div>
        <el-table :data="IMPORT_ISSUES.filter((x) => x.kind === 'conflict')" border size="small" max-height="200">
          <el-table-column prop="row" label="冲突行" width="90" />
          <el-table-column label="位置" width="140">
            <template #default="{ row }">{{ row.km }} {{ row.offset }}</template>
          </el-table-column>
          <el-table-column prop="reason" label="冲突说明" min-width="260" />
        </el-table>
        <el-checkbox v-model="importAck" style="margin-top: 10px">已确认问题行处理方式与资料关联</el-checkbox>
      </div>

      <template #footer>
        <el-button @click="importVisible = false">取消</el-button>
        <el-button v-if="importStep > 0" @click="importStep -= 1">上一步</el-button>
        <el-button v-if="importStep < 2" type="primary" @click="nextImport">下一步</el-button>
        <el-button v-else type="primary" :disabled="!importAck" @click="doImport">{{ duplicateHit ? '确认跳过' : '确认入库' }}</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="adoptVisible" title="确认采用成果" width="560px">
      <div class="sw-banner" :class="blockingRows.length ? 'warn' : 'ok'">
        <span class="ico">{{ blockingRows.length ? '注意' : '通过' }}</span>
        <div v-if="blockingRows.length">仍有阻塞项：{{ blockingRows.map((x) => x.label).join('、') }}。采用后这些位置须标注处理结果，且不得据此扩大判定范围。</div>
        <div v-else>核查项全部通过，采用后该成果参与预警判定。</div>
      </div>
      <div class="sw-banner info" style="margin-bottom: 12px">
        <span class="ico">影响</span>
        <div>{{ impactText }}</div>
      </div>
      <el-form label-width="110px" size="default">
        <el-form-item label="参与计算范围">
          <el-input v-model="adoptForm.range" placeholder="如：全部里程 / K0+000–K4+600" />
        </el-form-item>
        <el-form-item label="采用理由">
          <el-input v-model="adoptForm.note" type="textarea" :rows="2" placeholder="记录核查结论与限定条件，随版本保存" />
        </el-form-item>
      </el-form>
      <el-checkbox v-model="adoptForm.acknowledge">已确认处理阻塞项，并核对垂直基准与覆盖范围</el-checkbox>
      <template #footer>
        <el-button @click="adoptVisible = false">取消</el-button>
        <el-button type="primary" @click="doAdopt">确认采用</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="limitVisible" title="限定可用范围" width="520px">
      <div class="sw-banner warn"><span class="ico">规则</span><div>限定后仅该里程范围参与判定，范围外视为缺测，须在保证率统计中单独披露。</div></div>
      <div class="sw-banner info" style="margin-bottom: 12px"><span class="ico">影响</span><div>{{ impactText }}</div></div>
      <el-form label-width="100px" size="default">
        <el-form-item label="可用里程"><el-input v-model="limitForm.range" placeholder="如：K0+000–K4+600" /></el-form-item>
        <el-form-item label="限定原因"><el-input v-model="limitForm.reason" type="textarea" :rows="3" placeholder="不少于 6 个字，随版本保存" /></el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="limitVisible = false">取消</el-button>
        <el-button type="primary" @click="doLimit">确认限定</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="returnVisible" title="退回补充" width="520px">
      <div class="sw-banner bad"><span class="ico">退回</span><div>退回后该成果不参与计算，须补测或补充基准说明后重新导入；旧版本保留可追溯。</div></div>
      <div class="sw-banner info" style="margin-bottom: 12px"><span class="ico">影响</span><div>{{ impactText }}</div></div>
      <el-input v-model="returnForm.reason" type="textarea" :rows="3" placeholder="填写退回原因（不少于 6 个字），将通知报送单位" />
      <template #footer>
        <el-button @click="returnVisible = false">取消</el-button>
        <el-button type="danger" @click="doReturn">确认退回</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import { Plus, Upload } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import * as echarts from 'echarts'
import SurveyMap from '../components/SurveyMap.vue'
import {
  SAMPLE_TAG, SEGMENTS, ROLES, DAY, segmentName, segmentById,
  dictLabel, dictTone, tagType, dictOptions, fmtDate, fmtDateTime, num
} from '../mock/scale-common'
import {
  SURVEYS, SURVEY_LOGS, QUALITY_ITEMS, SHALLOW_POINTS, IMPORT_PREVIEW, IMPORT_FIELDS,
  IMPORT_COUNTS, IMPORT_PAPER, IMPORT_ISSUES, SURVEY_TYPES,
  surveyById, shallowOfSurvey, blockingFailures, validateAction,
  buildImportSurvey, buildRegisteredSurvey, compareSurveys, findImportDuplicate, addRevision, sectionsOf
} from '../mock/scale-survey'

const role = ref('admin')
const roleCfg = computed(() => ROLES.find((r) => r.value === role.value) || ROLES[3])
const tick = ref(0)
const inspectTab = ref('fields')
const detailTab = ref('check')
const lastImpact = ref('')

const LAYER_OPTIONS = [
  { key: 'points', label: '测点' },
  { key: 'lines', label: '测线' },
  { key: 'shallow', label: '浅点' },
  { key: 'section', label: '断面' },
  { key: 'boundary', label: '覆盖边界' }
]
const layers = ref(['shallow', 'section', 'boundary'])
function hasLayer(k) { return layers.value.indexOf(k) >= 0 }

const fSegment = ref('')
const fSurveyId = ref('')
const fDates = ref([])
const fType = ref('')
const fStatus = ref('')
const fKeyword = ref('')

const list = computed(() => {
  tick.value
  return SURVEYS.filter((s) => {
    if (fSegment.value && s.segmentId !== fSegment.value) return false
    if (fSurveyId.value && s.id !== fSurveyId.value) return false
    if (fType.value && s.type !== fType.value) return false
    if (fStatus.value && s.status !== fStatus.value) return false
    if (fDates.value && fDates.value.length === 2) {
      const d = fmtDate(s.periodStart)
      if (d < fDates.value[0] || d > fDates.value[1]) return false
    }
    if (fKeyword.value) {
      const k = fKeyword.value.trim()
      if (k && s.id.indexOf(k) < 0 && (s.fileName || '').indexOf(k) < 0) return false
    }
    return true
  }).slice().sort((a, b) => b.receivedAt - a.receivedAt)
})

const selectedId = ref('')
const selected = computed(() => {
  tick.value
  return surveyById(selectedId.value) || null
})
watch(list, (v) => {
  if (!selectedId.value && v.length) selectedId.value = v[0].id
}, { immediate: true })

function selectSurvey(row) { selectedId.value = row.id }
const seg = computed(() => (selected.value ? segmentById(selected.value.segmentId) : null))
const mapReady = computed(() => !!(seg.value && seg.value.geoPath))

function pointAt(s, km, offsetMeters) {
  if (!s || !s.geoPath) return null
  const total = s.endKm - s.startKm
  const ratio = Math.max(0, Math.min(1, (km - s.startKm) / total))
  const pos = ratio * (s.geoPath.length - 1)
  const i0 = Math.floor(pos)
  const i1 = Math.min(s.geoPath.length - 1, i0 + 1)
  const f = pos - i0
  const lng = s.geoPath[i0][0] + (s.geoPath[i1][0] - s.geoPath[i0][0]) * f
  const lat = s.geoPath[i0][1] + (s.geoPath[i1][1] - s.geoPath[i0][1]) * f
  const dx = s.geoPath[i1][0] - s.geoPath[i0][0]
  const dy = s.geoPath[i1][1] - s.geoPath[i0][1]
  const len = Math.sqrt(dx * dx + dy * dy) || 1
  const m = (offsetMeters || 0) / 111320
  return { lng: lng + (-dy / len) * m, lat: lat + (dx / len) * m }
}

const pickedKey = ref('')
const sections = computed(() => {
  tick.value
  return selected.value && selected.value.crossSections ? selected.value.crossSections : []
})
const sectionId = ref('')
watch(selectedId, () => {
  const arr = sections.value
  sectionId.value = arr.length ? arr[0].id : ''
  pickedKey.value = ''
  detailTab.value = 'check'
  lastImpact.value = ''
}, { immediate: true })
const cross = computed(() => sections.value.find((s) => s.id === sectionId.value) || sections.value[0] || null)

const mapAreas = computed(() => {
  if (!selected.value || !seg.value) return []
  const out = []
  if (seg.value.geoPath) out.push({ type: 'line', path: seg.value.geoPath, color: '#006fff', weight: 3, dash: '1 0', label: seg.value.name })
  if (hasLayer('lines') && seg.value.geoPath) {
    ;[-70, 70].forEach((off) => {
      const path = []
      for (let i = 0; i <= 12; i++) {
        const km = seg.value.startKm + ((seg.value.endKm - seg.value.startKm) * i) / 12
        const p = pointAt(seg.value, km, off)
        if (p) path.push([p.lng, p.lat])
      }
      out.push({ type: 'line', path: path, color: '#6aa9ff', weight: 1.5, dash: '6 5', label: '测线（偏移 ' + off + ' m）' })
    })
  }
  if (hasLayer('section') && cross.value && seg.value.geoPath) {
    const path = []
    const half = cross.value.width / 2
    for (let i = 0; i <= 10; i++) {
      const p = pointAt(seg.value, cross.value.km, -half + (cross.value.width * i) / 10)
      if (p) path.push([p.lng, p.lat])
    }
    out.push({ type: 'line', path: path, color: '#7a5af8', weight: 2.5, dash: '1 0', label: '断面 ' + cross.value.id })
  }
  if (hasLayer('boundary') && selected.value.boundary) {
    out.push({ type: 'polygon', path: selected.value.boundary, color: '#6aa9ff', weight: 1, fillOpacity: 0.12, label: '成果覆盖边界' })
  }
  return out
})

const mapMarkers = computed(() => {
  if (!selected.value) return []
  const s = seg.value
  const out = []
  if (hasLayer('shallow')) {
    shallowOfSurvey(selected.value.id).forEach((p) => {
      const left = p.offset.indexOf('左') >= 0 ? -1 : p.offset.indexOf('右') >= 0 ? 1 : 0
      const m2 = String(p.offset).match(/([0-9]+)/)
      const off = left * (m2 ? Number(m2[1]) : 0)
      const pt = pointAt(s, p.km, off)
      if (!pt) return
      const key = p.km + '|' + p.offset
      out.push({
        lng: pt.lng, lat: pt.lat, tone: p.level === 'severe' ? 'bad' : p.level === 'serious' ? 'warn' : 'info',
        shape: 'circle', size: 12, pid: key, kind: 'shallow', selected: pickedKey.value === key,
        label: pickedKey.value === key || p.level === 'severe' ? num(p.depth, 2) + ' m' : '',
        tip: 'K' + p.km.toFixed(3) + ' ' + p.offset + ' · 标准化 ' + num(p.depth, 2) + ' m · ' + dictLabel('level', p.level)
      })
    })
  }
  if (hasLayer('points') && cross.value) {
    cross.value.points.forEach((pt, i) => {
      if (i % 2) return
      const pos = pointAt(s, cross.value.km, pt.offset)
      if (!pos) return
      const key = 'P' + pt.offset
      out.push({
        lng: pos.lng, lat: pos.lat, tone: 'info', shape: 'circle', size: 7, pid: key, kind: 'point',
        selected: pickedKey.value === key,
        tip: '横距 ' + pt.offset + ' m · 水深 ' + num(pt.depth, 2) + ' m'
      })
    })
  }
  return out
})

const mapLegend = computed(() => {
  const out = [{ text: '航道中心线', tone: 'info' }]
  if (hasLayer('lines')) out.push({ text: '测线', tone: 'info' })
  if (hasLayer('section')) out.push({ text: '断面位置', tone: 'info' })
  if (hasLayer('boundary')) out.push({ text: '覆盖边界', tone: 'info' })
  if (hasLayer('shallow')) out.push({ text: '浅点', tone: 'bad' })
  return out
})

function onMapPick(m) {
  if (!m) return
  pickedKey.value = m.pid || ''
}

const shallowRows = computed(() => (selected.value ? shallowOfSurvey(selected.value.id) : []))
const pickedPoint = computed(() => {
  if (!selected.value || !pickedKey.value) return null
  const row = shallowRows.value.find((p) => String(p.km) + '|' + p.offset === pickedKey.value)
  if (row) {
    return {
      kind: 'shallow',
      location: 'K' + row.km.toFixed(3) + ' ' + row.offset,
      raw: num(row.depth + 0.42, 2),
      std: num(row.depth, 2),
      time: fmtDateTime(selected.value.periodStart),
      level: row.level
    }
  }
  if (cross.value && pickedKey.value.indexOf('P') === 0) {
    const off = Number(pickedKey.value.slice(1))
    const pt = cross.value.points.find((x) => x.offset === off)
    if (pt) {
      return {
        kind: 'point',
        location: '断面 ' + cross.value.id + ' · 横距 ' + pt.offset + ' m',
        raw: num(pt.depth + 0.42, 2),
        std: num(pt.depth, 2),
        time: fmtDateTime(selected.value.periodStart),
        level: ''
      }
    }
  }
  return null
})

const qualityRows = computed(() => {
  if (!selected.value) return []
  return (selected.value.quality || []).map((q) => {
    const def = QUALITY_ITEMS.find((x) => x.key === q.key) || {}
    return Object.assign({}, q, { label: def.label, standard: def.standard, blocking: !!def.blocking })
  })
})
const blockingRows = computed(() => qualityRows.value.filter((q) => !q.ok && q.blocking))
const revisions = computed(() => (selected.value && selected.value.revisions ? selected.value.revisions.slice().reverse() : []))

const impactText = computed(() => {
  if (!selected.value) return ''
  const s = selected.value
  const range = fmtDate(s.periodStart) + ' 至 ' + fmtDate(s.periodEnd)
  return '关联航段 ' + segmentName(s.segmentId) + '；状态变更后需重新计算 ' + range + ' 时段的保证率与预警等级，历史预警与统计不回溯改写。'
})

const compareA = ref('')
const compareB = ref('')
const compareOptions = computed(() => (selected.value ? SURVEYS.filter((s) => s.segmentId === selected.value.segmentId) : []))
watch(selectedId, () => {
  const opts = compareOptions.value
  compareA.value = opts.length ? opts[0].id : ''
  compareB.value = opts.length > 1 ? opts[1].id : (opts.length ? opts[0].id : '')
}, { immediate: true })
const compareResult = computed(() => compareSurveys(surveyById(compareA.value), surveyById(compareB.value)))

function issueLabel(kind) {
  return kind === 'duplicate' ? '重复' : kind === 'conflict' ? '冲突' : '缺项'
}

const chartEl = ref(null)
let chart = null
function renderChart() {
  if (!chartEl.value || !cross.value) return
  if (!chart) chart = echarts.init(chartEl.value)
  const data = cross.value.points.map((p) => [p.offset, p.depth])
  const segCur = seg.value
  const maintain = segCur ? segCur.maintain.waterDepth : 0
  const design = segCur ? segCur.design.waterDepth : 0
  chart.setOption({
    grid: { left: 52, right: 18, top: 24, bottom: 40 },
    tooltip: {
      trigger: 'axis',
      formatter: function (params) {
        const p = params[0]
        return '横距 ' + Number(p.value[0]).toFixed(1) + ' m<br/>水深 ' + Number(p.value[1]).toFixed(2) + ' m'
      }
    },
    xAxis: { type: 'value', name: '断面横距 (m)', nameLocation: 'middle', nameGap: 30, min: 'dataMin', max: 'dataMax' },
    yAxis: { type: 'value', name: '水深 (m)', nameLocation: 'middle', nameGap: 42, nameRotate: 90, inverse: true, scale: true },
    series: [
      {
        name: '实测水深', type: 'line', data: data, showSymbol: false, smooth: false,
        lineStyle: { color: '#006fff', width: 2 },
        areaStyle: { color: 'rgba(0,111,255,.06)' },
        markPoint: { symbolSize: 42, label: { fontSize: 10 }, data: [{ type: 'min', name: '最低点' }] },
        markLine: {
          silent: true, symbol: 'none',
          label: { formatter: '维护 ' + maintain + ' m', position: 'insideStartTop', color: '#e6a20b' },
          lineStyle: { color: '#e6a20b', type: 'dashed' },
          data: [{ yAxis: maintain }]
        }
      },
      {
        name: '设计水深', type: 'line', data: [],
        markLine: {
          silent: true, symbol: 'none',
          label: { show: false, formatter: '设计 ' + design + ' m' },
          lineStyle: { color: '#a9b6c6', type: 'dotted' },
          data: [{ yAxis: design }]
        }
      }
    ]
  }, true)
}
function onResize() { if (chart) chart.resize() }
watch([selectedId, sectionId, detailTab], () => {
  if (selected.value) nextTick(renderChart)
})
onMounted(() => {
  window.addEventListener('resize', onResize)
  nextTick(renderChart)
})
onBeforeUnmount(() => {
  window.removeEventListener('resize', onResize)
  if (chart) { chart.dispose(); chart = null }
})

function refresh() { tick.value += 1; ElMessage.success('已刷新成果台账') }

// ---------- 登记测次 ----------
const registerVisible = ref(false)
const regRange = ref([])
const regForm = reactive({
  source: 'multibeam', segmentId: 'SG-XH-01', type: '面', method: '', operator: '',
  paperTitle: '', paperPage: '', paperAttachment: '', notes: ''
})
function openRegister() {
  regRange.value = []
  regForm.method = ''
  regForm.operator = ''
  regForm.paperTitle = ''
  regForm.paperPage = ''
  regForm.paperAttachment = ''
  regForm.notes = ''
  registerVisible.value = true
}
function doRegister() {
  if (!regRange.value || regRange.value.length !== 2) { ElMessage.error('请选择测量时段'); return }
  if (regRange.value[0] >= regRange.value[1]) { ElMessage.error('测量结束须晚于开始'); return }
  if (regForm.source === 'historical' && (!regForm.paperTitle || !regForm.paperPage)) {
    ElMessage.error('纸质资料须填写资料名称与页码')
    return
  }
  const rec = buildRegisteredSurvey({
    source: regForm.source, segmentId: regForm.segmentId, type: regForm.type,
    method: regForm.method, operator: regForm.operator, notes: regForm.notes,
    periodStart: new Date(regRange.value[0] + 'T08:00:00').getTime(),
    periodEnd: new Date(regRange.value[1] + 'T17:00:00').getTime(),
    paper: regForm.source === 'historical' ? { title: regForm.paperTitle, page: regForm.paperPage, attachment: regForm.paperAttachment } : null
  })
  SURVEYS.unshift(rec)
  SURVEY_LOGS.unshift({ at: Date.now(), user: '当前用户', action: '登记测次', target: rec.id, detail: segmentName(rec.segmentId) + ' · ' + regRange.value[0] + ' 至 ' + regRange.value[1] })
  selectedId.value = rec.id
  registerVisible.value = false
  tick.value += 1
  ElMessage.success('测次已登记，等待导入或补录测点后核查')
}

// ---------- 导入 ----------
const batchOpen = ref(false)
const importVisible = ref(false)
const importStep = ref(0)
const importAck = ref(false)
const importForm = reactive({
  source: 'multibeam', segmentId: 'SG-XH-01', fileName: 'XH01_20261201_multibeam.xyz', type: '面',
  paperTitle: '', paperPage: '', paperAttachment: ''
})
const hasPaper = computed(() => importForm.source === 'historical')
const duplicateHit = computed(() => findImportDuplicate(importForm, SURVEYS))
function openImport() {
  importStep.value = 0
  importAck.value = false
  importVisible.value = true
}
function nextImport() {
  if (importStep.value === 0) {
    if (!importForm.fileName || !importForm.fileName.trim()) { ElMessage.error('请填写成果文件名'); return }
    if (hasPaper.value && (!importForm.paperTitle || !importForm.paperPage)) {
      ElMessage.error('纸质资料须关联资料名称与页码')
      return
    }
  }
  importStep.value += 1
}
function doImport() {
  if (duplicateHit.value) {
    ElMessage.warning('相同源记录已存在，本次导入已跳过')
    importVisible.value = false
    return
  }
  const rec = buildImportSurvey(importForm)
  if (hasPaper.value) {
    rec.paper = { title: importForm.paperTitle, page: importForm.paperPage, attachment: importForm.paperAttachment }
    rec.voucher.page = importForm.paperPage
    rec.voucher.attachment = importForm.paperAttachment || rec.voucher.attachment
  }
  SURVEYS.unshift(rec)
  SURVEY_LOGS.unshift({ at: Date.now(), user: '当前用户', action: '导入成果', target: rec.id, detail: '有效 ' + IMPORT_COUNTS.valid.toLocaleString() + ' 条，冲突 ' + IMPORT_COUNTS.conflict + ' 条，缺项 ' + IMPORT_COUNTS.missing + ' 条' })
  importVisible.value = false
  selectedId.value = rec.id
  tick.value += 1
  ElMessage.success('成果已入库为待核查，请完成质量核查后再采用')
}

// ---------- 采用 / 限定 / 退回 ----------
const adoptVisible = ref(false)
const adoptForm = reactive({ range: '全部里程', note: '', acknowledge: false })
function openAdopt() {
  adoptForm.range = selected.value && selected.value.status === 'limited' ? selected.value.limitRange : '全部里程'
  adoptForm.note = ''
  adoptForm.acknowledge = false
  adoptVisible.value = true
}
function doAdopt() {
  const s = selected.value
  if (!s) return
  const errs = validateAction(s, 'adopt', { acknowledge: adoptForm.acknowledge, rangeConfirmed: !!adoptForm.range })
  if (blockingRows.value.length && !adoptForm.acknowledge) { ElMessage.error('仍有阻塞项，须勾选确认'); return }
  if (errs.length) { ElMessage.error(errs[0]); return }
  const reason = adoptForm.note || ('核查通过，采用范围 ' + adoptForm.range)
  s.status = 'adopted'
  s.calc = true
  s.adoptedAt = Date.now()
  s.adoptedBy = '当前用户'
  addRevision(s, 'adopted', reason, '当前用户')
  SURVEY_LOGS.unshift({ at: Date.now(), user: '当前用户', action: '确认采用', target: s.id, detail: adoptForm.range + ' · ' + reason })
  adoptVisible.value = false
  lastImpact.value = '已采用并更新版本：' + impactText.value
  tick.value += 1
  ElMessage.success('已采用，该成果参与下一次预警判定')
}

const limitVisible = ref(false)
const limitForm = reactive({ range: '', reason: '' })
function openLimit() {
  limitForm.range = selected.value && selected.value.limitRange ? selected.value.limitRange : ''
  limitForm.reason = ''
  limitVisible.value = true
}
function doLimit() {
  const errs = validateAction(selected.value, 'limit', limitForm)
  if (errs.length) { ElMessage.error(errs[0]); return }
  const s = selected.value
  s.status = 'limited'
  s.limitRange = limitForm.range
  s.calc = true
  s.limitReason = limitForm.reason
  addRevision(s, 'limited', '限定 ' + limitForm.range + '：' + limitForm.reason, '当前用户')
  SURVEY_LOGS.unshift({ at: Date.now(), user: '当前用户', action: '限定范围', target: s.id, detail: limitForm.range + ' · ' + limitForm.reason })
  limitVisible.value = false
  lastImpact.value = '已限定范围并更新版本：' + impactText.value
  tick.value += 1
  ElMessage.success('已限定可用范围，范围外按缺测处理')
}

const returnVisible = ref(false)
const returnForm = reactive({ reason: '' })
function openReturn() {
  returnForm.reason = ''
  returnVisible.value = true
}
function doReturn() {
  const errs = validateAction(selected.value, 'return', returnForm)
  if (errs.length) { ElMessage.error(errs[0]); return }
  const s = selected.value
  s.status = 'returned'
  s.calc = false
  s.rejectReason = returnForm.reason
  addRevision(s, 'returned', returnForm.reason, '当前用户')
  SURVEY_LOGS.unshift({ at: Date.now(), user: '当前用户', action: '退回补充', target: s.id, detail: returnForm.reason })
  returnVisible.value = false
  lastImpact.value = '已退回并更新版本：' + impactText.value
  tick.value += 1
  ElMessage.success('已退回，报送单位将收到补充要求')
}

function recheck() {
  ElMessage.success('已按最新规则重新核查，结果见核查清单')
  tick.value += 1
}

function exportCheck() {
  const s = selected.value
  if (!s) return
  const lines = ['测次编号,' + s.id, '航段,' + segmentName(s.segmentId), '类型,' + s.type, '来源,' + dictLabel('surveySource', s.source), '质量状态,' + dictLabel('surveyStatus', s.status), '垂直基准,' + (s.datum || '未说明')]
  qualityRows.value.forEach((q) => lines.push(q.label + ',' + (q.ok ? '通过' : '不通过') + ',' + q.count + ',' + q.note))
  shallowRows.value.forEach((p) => lines.push('浅点 K' + p.km.toFixed(3) + ',' + p.offset + ',原始值 ' + num(p.depth + 0.42, 2) + ',标准化值 ' + num(p.depth, 2) + ',采集时间 ' + fmtDate(s.periodStart)))
  const blob = new Blob([String.fromCharCode(0xfeff) + lines.join(String.fromCharCode(10))], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = s.id + '_质量核查记录.csv'
  a.click()
  URL.revokeObjectURL(url)
  ElMessage.success('核查记录已导出')
}
</script>
