<template>
  <div class="sw-page">
    <el-breadcrumb class="sw-crumb" separator="/">
      <el-breadcrumb-item>航道养护尺度动态管理</el-breadcrumb-item>
      <el-breadcrumb-item>航道养护尺度预警管理</el-breadcrumb-item>
      <el-breadcrumb-item>预警阈值配置</el-breadcrumb-item>
    </el-breadcrumb>

    <div class="sw-head">
      <div>
        <h1>预警阈值配置</h1>
        <p class="sub">按区域、航道、航段维护阈值规则；等级区间、持续条件与恢复条件共同定义预警口径，发布前须通过区间、边界与生效期校验。</p>
      </div>
      <div class="sp">
        <el-tag size="small" type="info" effect="plain">{{ SAMPLE_TAG }}</el-tag>
        <el-select v-model="role" size="small" style="width: 128px">
          <el-option v-for="r in ROLES" :key="r.value" :label="r.label" :value="r.value" />
        </el-select>
        <el-button size="small" @click="refresh">刷新</el-button>
        <el-button v-if="canPublish" size="small" type="primary" @click="openCreate">新建规则</el-button>
      </div>
    </div>

    <div class="sw-kpis five">
      <div v-for="k in kpis" :key="k.k" class="sw-kpi" :class="k.tone">
        <div class="k">{{ k.k }}</div>
        <div class="v">{{ k.v }}</div>
        <div class="f">{{ k.f }}</div>
      </div>
    </div>

    <div v-if="disableResult" class="sw-banner" :class="disableResult.hasReplacement ? 'info' : 'bad'">
      <span class="ico">!</span>
      <div>
        <div class="sw-strong">{{ disableResult.hasReplacement ? '规则已停用，替代版本已承接' : '缺少适用规则' }}</div>
        <div v-if="disableResult.hasReplacement">
          {{ disableResult.rule.id }} 已停用，{{ disableResult.replacement.id }} · {{ disableResult.replacement.version }} 继续覆盖 {{ disableResult.segments.map(s => s.name).join('、') }}。
        </div>
        <div v-else>
          {{ disableResult.segments.map(s => s.name).join('、') }} 当前无其他生效规则，相关预警只能标记「待判定」；请配置替代规则或恢复原规则。
        </div>
      </div>
      <el-button link size="small" @click="disableResult = null">关闭</el-button>
    </div>

    <div class="sw-panel sw-filter">
      <el-select v-model="fIndicator" size="small" placeholder="全部指标" clearable style="width: 126px">
        <el-option v-for="(m, k) in INDICATOR_META" :key="k" :label="m.label" :value="k" />
      </el-select>
      <el-select v-model="fLevel" size="small" placeholder="全部等级" clearable style="width: 118px">
        <el-option label="一般" value="general" />
        <el-option label="较重" value="serious" />
        <el-option label="严重" value="severe" />
      </el-select>
      <el-select v-model="fSeason" size="small" clearable placeholder="适用季节" style="width: 118px">
        <el-option v-for="s in SEASON_LIST" :key="s.value" :label="s.label" :value="s.value" />
      </el-select>
      <el-select v-model="fVersion" size="small" placeholder="全部版本" clearable style="width: 126px">
        <el-option v-for="v in VERSION_LIST" :key="v" :label="v" :value="v" />
      </el-select>
      <el-select v-model="fStatus" size="small" style="width: 148px">
        <el-option v-for="s in STATUS_SCOPE" :key="s.value" :label="s.label" :value="s.value" />
      </el-select>
      <el-input v-model="fKeyword" size="small" placeholder="规则编号 / 名称 / 航段" clearable style="width: 220px" />
      <el-button size="small" text @click="resetFilter">重置</el-button>
      <span class="muted">共 {{ filtered.length }} 条规则</span>
    </div>

    <div class="sw-threshold-grid">
      <div class="sw-panel sw-scope-panel">
        <div class="sw-panel-head">
          <span class="t">规则目录</span>
          <span class="sp"></span>
          <el-button link size="small" @click="clearScope">全部</el-button>
        </div>
        <el-tree
          class="sw-tree"
          :data="treeData"
          node-key="id"
          :props="{ label: 'name', children: 'children' }"
          default-expand-all
          highlight-current
          :expand-on-click-node="false"
          @node-click="onScopeClick"
        >
          <template #default="{ data }">
            <span class="sw-seg-name">{{ data.name }}<span v-if="data.startKm !== undefined" class="sw-seg-code">K{{ data.startKm.toFixed(1) }}–{{ data.endKm.toFixed(1) }}</span></span>
          </template>
        </el-tree>
        <div v-if="scopeFilter" class="sw-note" style="margin-top: 8px">
          已按「{{ scopeFilter.name }}」筛选；点击「全部」查看完整目录。
        </div>
        <div v-else class="sw-note" style="margin-top: 8px">
          左侧按区域 / 航道 / 航段展开；选择节点后仅显示适用该范围的规则。
        </div>
      </div>

      <div class="sw-panel">
        <div class="sw-panel-head">
          <span class="t">阈值规则</span>
          <span class="sp"></span>
          <span class="hint">默认显示生效及待生效版本；同范围按优先级判定</span>
        </div>
        <el-table :data="filtered" size="small" height="560" :row-class-name="rowClass" @row-click="openView">
          <el-table-column label="规则名" min-width="190">
            <template #default="{ row }">
              <div class="sw-rule-name">{{ row.name }}</div>
              <div class="sw-seg-code">{{ row.id }}</div>
            </template>
          </el-table-column>
          <el-table-column label="指标 / 单位" width="96">
            <template #default="{ row }">{{ indLabel(row.indicator) }}（{{ row.unit }}）</template>
          </el-table-column>
          <el-table-column label="适用对象" min-width="130">
            <template #default="{ row }">
              <span class="sw-scope-text">{{ scopeText(row) }}</span>
            </template>
          </el-table-column>
          <el-table-column label="基线类型" width="80">
            <template #default="{ row }">
              <div>{{ baseLabel(row.baselineType) }}</div>
              <div class="sw-seg-code">{{ measureLabel(row.measure) }}</div>
            </template>
          </el-table-column>
          <el-table-column label="优先级" width="54" align="center">
            <template #default="{ row }">{{ row.priority }}</template>
          </el-table-column>
          <el-table-column label="生效起止" width="165">
            <template #default="{ row }">
              <span class="sw-mono">{{ row.effectiveFrom }}</span>
              <span class="muted"> ~ </span>
              <span class="sw-mono">{{ row.effectiveTo || '长期' }}</span>
            </template>
          </el-table-column>
          <el-table-column label="版本" width="64">
            <template #default="{ row }"><span class="sw-mono">{{ row.version }}</span></template>
          </el-table-column>
          <el-table-column label="状态" width="72">
            <template #default="{ row }">
              <el-tag size="small" :type="tagType(dictTone('ruleStatus', row.status))" effect="plain">{{ dictLabel('ruleStatus', row.status) }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="172" fixed="right">
            <template #default="{ row }">
              <el-button link size="small" type="primary" @click.stop="openView(row)">查看</el-button>
              <el-button v-if="canEdit && (row.status === 'draft' || row.status === 'inReview')" link size="small" @click.stop="openEdit(row)">编辑</el-button>
              <el-button v-if="canPublish && row.status === 'effective'" link size="small" @click.stop="openCopy(row)">复制为草稿</el-button>
              <el-button v-if="canPublish && row.status === 'inReview'" link size="small" type="success" @click.stop="openPublish(row)">发布</el-button>
              <el-button v-if="canPublish && (row.status === 'effective' || row.status === 'pending')" link size="small" type="danger" @click.stop="openDisable(row)">停用</el-button>
            </template>
          </el-table-column>
          <template #empty>
            <div class="sw-empty">当前筛选条件下没有规则；可切换状态为「全部状态」或调整目录。</div>
          </template>
        </el-table>
      </div>
    </div>

    <div class="sw-panel" style="margin-top: 12px">
      <div class="sw-panel-head">
        <span class="t">航段覆盖检查</span>
        <span class="sp muted">按现行生效规则判定；未覆盖航段不得判定等级</span>
      </div>
      <el-table :data="coverageRows" size="small" max-height="260">
        <el-table-column prop="name" label="航段" min-width="180" />
        <el-table-column prop="code" label="编号" width="120" />
        <el-table-column label="现行规则">
          <template #default="{ row }">
            <span v-if="row.rule">{{ row.rule.id }} · {{ row.rule.name }}</span>
            <el-tag v-else size="small" type="warning" effect="plain">未覆盖 / 缺少适用规则</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="版本 / 有效期" width="230">
          <template #default="{ row }">
            <span v-if="row.rule" class="sw-mono">{{ row.rule.version }} · {{ row.rule.effectiveFrom }} ~ {{ row.rule.effectiveTo || '长期' }}</span>
            <span v-else class="muted">—</span>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <el-drawer v-model="editorVisible" :title="editorTitle" size="1180px" destroy-on-close>
      <div v-if="edit" class="sw-rule-editor">
        <div class="sw-editor-head">
          <div>
            <span class="sw-strong">{{ edit.id }} · {{ edit.name || '未命名规则' }}</span>
            <span class="sw-mono" style="margin-left: 8px">{{ edit.version }}</span>
          </div>
          <div class="sw-tag-row">
            <el-tag size="small" :type="tagType(dictTone('ruleStatus', edit.status))" effect="plain">{{ dictLabel('ruleStatus', edit.status) }}</el-tag>
            <el-tag size="small" type="info" effect="plain">{{ indLabel(edit.indicator) }} · {{ edit.unit }}</el-tag>
            <span class="muted">最近更新 {{ fmtDate(edit.updatedAt) }}</span>
          </div>
        </div>

        <div class="sw-editor-body">
          <div class="sw-editor-main">
            <el-tabs v-model="activeTab">
              <el-tab-pane label="适用范围" name="scope">
                <el-form label-width="106px" size="small" :disabled="isView">
                  <el-row :gutter="14">
                    <el-col :span="12">
                      <el-form-item label="规则编号">
                        <el-input v-model="edit.id" :disabled="isView || editorMode === 'edit'" placeholder="例如 RL-D-08" />
                      </el-form-item>
                    </el-col>
                    <el-col :span="12">
                      <el-form-item label="版本">
                        <el-input v-model="edit.version" placeholder="例如 V2027.1" />
                      </el-form-item>
                    </el-col>
                  </el-row>
                  <el-form-item label="规则名称">
                    <el-input v-model="edit.name" placeholder="例如 水深低于维护值分级预警（Ⅲ级航道）" />
                  </el-form-item>
                  <el-row :gutter="14">
                    <el-col :span="8">
                      <el-form-item label="预警指标">
                        <el-select v-model="edit.indicator" style="width: 100%" @change="onIndicatorChange">
                          <el-option v-for="(m, k) in INDICATOR_META" :key="k" :label="m.label" :value="k" />
                        </el-select>
                      </el-form-item>
                    </el-col>
                    <el-col :span="8">
                      <el-form-item label="单位">
                        <el-input :model-value="edit.unit" disabled />
                      </el-form-item>
                    </el-col>
                    <el-col :span="8">
                      <el-form-item label="优先级">
                        <el-input-number v-model="edit.priority" :min="1" :max="99" style="width: 100%" />
                      </el-form-item>
                    </el-col>
                  </el-row>
                  <el-form-item label="比较基线">
                    <el-select v-model="edit.baselineType" style="width: 100%">
                      <el-option v-for="b in baselineOptions" :key="b.value" :label="b.label" :value="b.value" />
                    </el-select>
                    <div class="sw-note">{{ indicatorHint }}</div>
                  </el-form-item>
                  <el-form-item label="比较方式">
                    <el-radio-group v-model="edit.measure">
                      <el-radio v-for="(label, k) in MEASURE_META" :key="k" :label="k">{{ label }}</el-radio>
                    </el-radio-group>
                    <div class="sw-note">{{ measureHint }}</div>
                  </el-form-item>
                  <el-row :gutter="14">
                    <el-col :span="8">
                      <el-form-item label="适用季节">
                        <el-select v-model="edit.season" style="width: 100%">
                          <el-option v-for="s in SEASON_LIST" :key="s.value" :label="s.label" :value="s.value" />
                        </el-select>
                      </el-form-item>
                    </el-col>
                    <el-col :span="8">
                      <el-form-item label="生效时间">
                        <el-date-picker v-model="edit.effectiveFrom" type="date" value-format="YYYY-MM-DD" style="width: 100%" />
                      </el-form-item>
                    </el-col>
                    <el-col :span="8">
                      <el-form-item label="失效时间">
                        <el-date-picker v-model="edit.effectiveTo" type="date" value-format="YYYY-MM-DD" style="width: 100%" />
                      </el-form-item>
                    </el-col>
                  </el-row>
                  <el-form-item label="适用范围">
                    <div class="sw-scope-select">
                      <el-select v-model="edit.scope.areaIds" multiple collapse-tags placeholder="区域" style="width: 100%">
                        <el-option v-for="a in AREAS" :key="a.id" :label="a.name" :value="a.id" />
                      </el-select>
                      <el-select v-model="edit.scope.channelIds" multiple collapse-tags placeholder="航道（选择后覆盖该航道全部航段）" style="width: 100%">
                        <el-option v-for="c in CHANNELS" :key="c.id" :label="c.name" :value="c.id" />
                      </el-select>
                      <el-select v-model="edit.scope.segmentIds" multiple filterable collapse-tags placeholder="航段" style="width: 100%" @change="syncScopeFromSegments">
                        <el-option v-for="s in SEGMENTS" :key="s.id" :label="s.name + '（' + s.code + '）'" :value="s.id" />
                      </el-select>
                    </div>
                    <div class="sw-note">区域 / 航道不选航段时覆盖其全部航段；选择具体航段后按航段判定。当前覆盖 {{ affectedSegments.length }} 个航段。</div>
                  </el-form-item>
                </el-form>
                <div v-if="scopeErrors.length" class="sw-note bad">
                  <div v-for="e in scopeErrors" :key="e.message">· {{ e.message }}</div>
                </div>
              </el-tab-pane>

              <el-tab-pane label="等级条件" name="levels">
                <div class="sw-panel-head" style="margin-top: 0">
                  <span class="t">等级区间</span>
                  <span class="sp muted">上下限留空表示该方向无穷；相邻区间须连续，等值只能归属一侧</span>
                </div>
                <table class="sw-compare sw-level-table">
                  <thead>
                    <tr>
                      <th style="width: 92px">等级</th>
                      <th style="width: 88px">下限</th>
                      <th style="width: 88px">上限</th>
                      <th style="width: 128px">包含等号</th>
                      <th style="width: 82px">持续测次</th>
                      <th style="width: 88px">恢复阈值</th>
                      <th style="width: 76px">恢复次数</th>
                      <th v-if="!isView" style="width: 56px">操作</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="(l, i) in edit.levels" :key="i" :id="'level-row-' + i" :class="{ 'sw-row-bad': badLevelIndex === i }">
                      <td>
                        <el-select v-model="l.level" size="small" :disabled="isView" style="width: 100%">
                          <el-option label="一般" value="general" />
                          <el-option label="较重" value="serious" />
                          <el-option label="严重" value="severe" />
                        </el-select>
                      </td>
                      <td><el-input v-model="l.min" size="small" :disabled="isView" placeholder="留空为 -∞" /></td>
                      <td><el-input v-model="l.max" size="small" :disabled="isView" placeholder="留空为 +∞" /></td>
                      <td>
                        <el-select :model-value="l.includeLower" size="small" :disabled="isView" style="width: 100%" @change="(v) => (l.includeLower = v)">
                          <el-option :value="true" label="[min, max)" />
                          <el-option :value="false" label="(min, max]" />
                        </el-select>
                      </td>
                      <td><el-input-number v-model="l.duration" :min="1" :max="10" size="small" :disabled="isView" :controls="false" style="width: 100%" /></td>
                      <td><el-input-number v-model="l.recovery" :precision="2" size="small" :disabled="isView" :controls="false" style="width: 100%" /></td>
                      <td><el-input-number v-model="l.recoveryCount" :min="1" :max="10" size="small" :disabled="isView" :controls="false" style="width: 100%" /></td>
                      <td v-if="!isView"><el-button link size="small" type="danger" @click="removeLevel(i)">删除</el-button></td>
                    </tr>
                  </tbody>
                </table>
                <div class="sw-actions" style="margin-top: 8px">
                  <el-button v-if="!isView" size="small" plain @click="addLevel">添加等级</el-button>
                  <span class="muted">缺少阈值时仍可保存草稿，但不会参与判定，也不能提交审核。</span>
                </div>
                <div v-if="levelErrors.length" class="sw-error-list">
                  <div class="sw-error-title">校验发现 {{ levelErrors.length }} 项问题，点击定位到行</div>
                  <div v-for="e in levelErrors" :key="e.message" class="sw-error-item" @click="focusError(e)">· {{ e.message }}</div>
                </div>
                <div v-else-if="edit.levels.length" class="sw-note ok" style="margin-top: 10px">区间连续、边界归属明确；发布前仍须检查生效期与同优先级范围。</div>
              </el-tab-pane>

              <el-tab-pane label="触发与恢复" name="trigger">
                <el-form label-width="106px" size="small" :disabled="isView">
                  <el-form-item label="触发说明">
                    <el-input v-model="edit.trigger" type="textarea" :rows="2" placeholder="由等级条件自动生成，可补充业务说明" />
                  </el-form-item>
                  <el-form-item label="恢复说明">
                    <el-input v-model="edit.recovery" type="textarea" :rows="2" placeholder="例如 差值 > -0.1 m 且连续 2 个测次" />
                  </el-form-item>
                </el-form>
                <div class="sw-formula">
                  <b>触发预览：</b>{{ triggerPreview }}<br />
                  <b>恢复预览：</b>{{ recoveryPreview }}
                </div>

                <div class="sw-panel-head" style="margin-top: 14px">
                  <span class="t">试算</span>
                  <span class="sp muted">覆盖边界等值、连续命中、恢复与缺测四类场景</span>
                </div>
                <div class="sw-trial-grid">
                  <div>
                    <div class="sw-field" style="margin-bottom: 8px">
                      <span class="label">载入历史测次 / 边界样例</span>
                      <el-select v-model="trialSampleId" size="small" style="width: 100%" placeholder="选择样例" @change="onSamplePick">
                        <el-option v-for="s in scenarioSamplesList" :key="s.id" :label="s.label" :value="s.id" />
                      </el-select>
                    </div>
                    <table class="sw-compare sw-scenario-table">
                      <thead>
                        <tr><th>场景</th><th>输入</th><th>基线</th><th>计算量</th><th>期望</th><th>实际</th><th>结果</th></tr>
                      </thead>
                      <tbody>
                        <tr v-for="s in scenarioRows" :key="s.id">
                          <td>{{ s.kindLabel }}</td>
                          <td class="sw-mono">{{ s.value === null ? '缺测' : num(s.value, 2) }}</td>
                          <td class="sw-mono">{{ num(s.baseline, 2) }}</td>
                          <td class="sw-mono">{{ s.amountText }}</td>
                          <td>{{ s.expect }}</td>
                          <td><span :class="s.pass ? 'diff-ok' : 'diff-bad'">{{ levelLabel(s.res.level) }}</span></td>
                          <td><span :class="s.pass ? 'diff-ok' : 'diff-bad'">{{ s.pass ? '通过' : '不通过' }}</span></td>
                        </tr>
                      </tbody>
                    </table>
                    <div class="sw-note" style="margin-top: 6px">当前规则：{{ edit.id }} · {{ edit.version }}；计算量按「{{ measureLabel(edit.measure) }}」口径。</div>
                  </div>
                  <div class="sw-trial-side">
                    <div class="sw-field"><span class="label">实测值 / 样例值</span><el-input-number v-model="trialValue" :precision="2" :controls="false" size="small" style="width: 100%" /></div>
                    <div class="sw-field"><span class="label">比较基线</span><el-input-number v-model="trialBaseline" :precision="2" :controls="false" size="small" style="width: 100%" /></div>
                    <el-button size="small" type="primary" plain style="width: 100%; margin-top: 8px" @click="runCustomTrial">执行自定义试算</el-button>
                    <div v-if="customTrial" class="sw-trial-result">
                      <div><span>适用规则</span><b>{{ customTrial.ruleId || '—' }} · {{ customTrial.ruleVersion || '—' }}</b></div>
                      <div><span>计算量</span><b>{{ customTrial.amount === null ? '—' : num(customTrial.amount, 2) }}</b></div>
                      <div><span>实际等级</span><b>{{ levelLabel(customTrial.level) }}</b></div>
                      <div class="sw-note">{{ customTrial.reason }}</div>
                    </div>
                  </div>
                </div>

                <div class="sw-panel-head" style="margin-top: 14px">
                  <span class="t">发布与历史</span>
                  <span class="sp muted">已发事件沿用发布时版本；重算保留批次差异</span>
                </div>
                <div class="sw-history-list">
                  <div v-for="h in historyOfRule" :key="h.id" class="sw-history-item">
                    <div class="h"><span class="sw-mono">{{ h.id }}</span> · {{ h.type }} · {{ h.version }}</div>
                    <div class="n">{{ h.note }}</div>
                    <div class="t">{{ fmtDateTime(h.at) }} · 涉及事件 {{ h.events }} 起 · 差异 {{ h.diff }} 起</div>
                  </div>
                  <div v-if="!historyOfRule.length" class="sw-empty">该规则暂无试算或重算批次记录</div>
                </div>
                <div class="sw-actions" style="margin-top: 8px">
                  <el-button size="small" plain @click="addRecalc">新增重算批次</el-button>
                  <span class="muted">发布前须先提交审核；缺少阈值时不能提交审核。</span>
                </div>
              </el-tab-pane>
            </el-tabs>
          </div>

          <div class="sw-preview-panel">
            <div class="sw-panel-head" style="margin-top: 0">
              <span class="t">区间预览</span>
              <span class="sp muted">正常与三级边界</span>
            </div>
            <div v-if="preview.empty" class="sw-empty">尚未配置阈值，暂无法预览区间。</div>
            <div v-else>
              <div class="sw-band-bar">
                <div v-for="b in preview.bands" :key="b.key" class="sw-band" :class="b.level" :style="{ left: b.left + '%', width: b.width + '%' }" :title="b.title">{{ b.label }}</div>
                <span v-for="a in preview.axis" :key="a.v" class="sw-band-axis" :style="{ left: a.left + '%' }">{{ a.label }}</span>
              </div>
              <div class="sw-legend" style="margin-top: 12px">
                <span class="sw-dot normal"></span>正常
                <span class="sw-dot general"></span>一般
                <span class="sw-dot serious"></span>较重
                <span class="sw-dot severe"></span>严重
              </div>
              <div class="sw-formula" style="margin-top: 10px">{{ preview.normalText }}</div>
              <div class="sw-note" style="margin-top: 8px">区间条按当前「{{ measureLabel(edit.measure) }}」计算量绘制；上下限留空的一侧延伸至边界。</div>
            </div>
            <div class="sw-editor-checks">
              <div class="sw-check"><span class="nm">阻断问题</span><span class="std">区间倒置、重叠、空档、边界冲突、生效期</span><span class="st" :class="blockingCount ? 'diff-bad' : 'diff-ok'">{{ blockingCount }}</span></div>
              <div class="sw-check"><span class="nm">提示问题</span><span class="std">同优先级范围、替代关系</span><span class="st" :class="warnCount ? 'diff-bad' : 'diff-ok'">{{ warnCount }}</span></div>
              <div class="sw-check"><span class="nm">影响航段</span><span class="std">发布后参与判定的航段</span><span class="st">{{ affectedSegments.length }}</span></div>
              <div class="sw-check"><span class="nm">已发事件</span><span class="std">沿用当前发布版本，不回写</span><span class="st">4</span></div>
            </div>
            <div v-if="blockingCount" class="sw-note bad" style="margin-top: 8px">存在 {{ blockingCount }} 项阻断问题，不能提交审核。</div>
            <div v-else-if="warnCount" class="sw-note warn" style="margin-top: 8px">存在 {{ warnCount }} 项提示问题，发布前须确认替代关系。</div>
            <div v-else class="sw-note ok" style="margin-top: 8px">结构与区间校验通过。</div>
          </div>
        </div>

        <div class="sw-drawer-actions">
          <span class="muted">当前角色：{{ rolePerm.label }} · 操作按权限显示</span>
          <div class="grow"></div>
          <el-button size="small" @click="editorVisible = false">关闭</el-button>
          <template v-if="!isView">
            <el-button size="small" @click="runValidate">校验</el-button>
            <el-button size="small" @click="saveDraft">保存草稿</el-button>
            <el-button v-if="edit.status === 'draft'" size="small" type="primary" @click="submitReview">提交审核</el-button>
            <el-button v-if="edit.status === 'inReview' || edit.status === 'pending'" size="small" type="primary" @click="openPublish(edit)">发布规则</el-button>
          </template>
          <template v-else>
            <el-button v-if="canPublish && edit.status === 'effective'" size="small" @click="openCopy(edit)">复制为草稿</el-button>
            <el-button v-if="canPublish && edit.status === 'effective'" size="small" type="danger" plain @click="openDisable(edit)">停用规则</el-button>
            <el-button v-if="canPublish && edit.status === 'pending'" size="small" type="primary" @click="openPublish(edit)">发布规则</el-button>
          </template>
        </div>
      </div>
    </el-drawer>

    <el-dialog v-model="publishVisible" title="发布规则确认" width="640px" destroy-on-close>
      <div v-if="publishTarget && publishImpact">
        <div class="sw-publish-row"><span class="k">生效时点</span><span class="v">{{ publishImpact.effectiveAt }} 起参与等级判定</span></div>
        <div class="sw-publish-row"><span class="k">影响航段</span><span class="v">{{ publishImpact.segments.map(s => s.name).join('、') || '—' }}</span></div>
        <div class="sw-publish-row">
          <span class="k">被替代版本</span>
          <span class="v">
            <template v-if="publishImpact.replaced.length">
              <div v-for="r in publishImpact.replaced" :key="r.id">{{ r.id }} · {{ r.version }}（{{ dictLabel('ruleStatus', r.status) }}）</div>
            </template>
            <span v-else class="muted">无，新增覆盖</span>
          </span>
        </div>
        <div class="sw-publish-row"><span class="k">已发事件</span><span class="v">沿用发布时版本，不自动回写；如需历史重算，另建试算或重算批次并保留差异。</span></div>
        <div class="sw-note warn" style="margin-top: 10px">发布后，被替代版本转为「已废止」；同一优先级范围只保留一个现行判定版本。</div>
      </div>
      <template #footer>
        <el-button size="small" @click="publishVisible = false">取消</el-button>
        <el-button size="small" type="primary" @click="confirmPublish">确认发布</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="disableVisible" title="停用规则" width="540px" destroy-on-close>
      <div v-if="disableTarget">
        <div class="sw-note warn">停用后该规则不再参与判定；若该范围无其他生效规则，相关预警只能标记「待判定」，历史预警留痕不变。</div>
        <div class="sw-field" style="margin-top: 10px"><span class="label">规则</span><span class="val">{{ disableTarget.id }} · {{ disableTarget.name }}</span></div>
        <div class="sw-field"><span class="label">覆盖航段</span><span class="val">{{ scopeText(disableTarget) }}</span></div>
        <el-input v-model="disableNote" type="textarea" :rows="3" placeholder="填写停用原因（至少 6 个字）" style="margin-top: 8px" />
      </div>
      <template #footer>
        <el-button size="small" @click="disableVisible = false">取消</el-button>
        <el-button size="small" type="danger" @click="confirmDisable">确认停用</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { computed, nextTick, ref } from 'vue'
import { ElMessage } from 'element-plus'
import {
  RULES, SAMPLE_TAG, INDICATOR_META, BASELINE_META, MEASURE_META, SEASON_LIST, VERSION_LIST,
  scopeText, scopeSegments, appliesToSegment, levelRows, levelText, validateRule, blockingErrors,
  trialSamples, trialRun, publishedImpact, RULE_HISTORY, normLevel, ruleSeason
} from '../mock/scale-threshold.js'
import {
  AREAS, CHANNELS, SEGMENTS, SEGMENT_MAP, buildTree, ROLES, fmtDate, fmtDateTime,
  dictLabel, dictTone, tagType, num, dayOffset
} from '../mock/scale-common.js'

const role = ref('admin')
const rolePerm = computed(() => ROLES.find((r) => r.value === role.value) || ROLES[3])
const canEdit = computed(() => !!rolePerm.value.canEdit)
const canPublish = computed(() => !!rolePerm.value.canPublish)

const STATUS_SCOPE = [
  { value: 'active', label: '生效及待生效' },
  { value: 'all', label: '全部状态' },
  { value: 'draft', label: '草稿' },
  { value: 'inReview', label: '审核中' },
  { value: 'effective', label: '现行' },
  { value: 'pending', label: '待生效' },
  { value: 'superseded', label: '已废止' },
  { value: 'disabled', label: '已停用' }
]

const rules = ref(JSON.parse(JSON.stringify(RULES)))
const treeData = buildTree(SEGMENTS)
const scopeFilter = ref(null)
const fIndicator = ref('')
const fLevel = ref('')
const fSeason = ref('')
const fVersion = ref('')
const fStatus = ref('active')
const fKeyword = ref('')
const pickedId = ref('')
const disableResult = ref(null)
const history = ref(JSON.parse(JSON.stringify(RULE_HISTORY)))

const todayStr = fmtDate(Date.now())

function indLabel(k) {
  return (INDICATOR_META[k] || {}).label || k
}
function baseLabel(k) {
  return BASELINE_META[k] || k
}
function measureLabel(k) {
  return MEASURE_META[k] || k
}
function seasonLabel(k) {
  const hit = SEASON_LIST.find((s) => s.value === k)
  return hit ? hit.label : '全年'
}
function levelLabel(k) {
  return levelText(k)
}
function statusOk(row) {
  if (fStatus.value === 'active') return row.status === 'effective' || row.status === 'pending'
  if (fStatus.value === 'all') return true
  return row.status === fStatus.value
}
function scopeMatches(row) {
  const f = scopeFilter.value
  if (!f) return true
  const segs = scopeSegments(row)
  if (f.type === 'segment') return appliesToSegment(row, f.id)
  if (f.type === 'channel') return segs.some((s) => s.channelId === f.id)
  if (f.type === 'area') return segs.some((s) => s.areaId === f.id)
  return true
}

const filtered = computed(() => {
  const kw = fKeyword.value.trim()
  return rules.value
    .filter((r) => {
      if (fIndicator.value && r.indicator !== fIndicator.value) return false
      if (fLevel.value && !(r.levels || []).some((l) => l.level === fLevel.value)) return false
      if (fSeason.value && ruleSeason(r) !== fSeason.value) return false
      if (fVersion.value && r.version !== fVersion.value) return false
      if (!statusOk(r)) return false
      if (!scopeMatches(r)) return false
      if (kw) {
        const hay = [r.id, r.name, scopeText(r), r.version].join(' ')
        if (hay.indexOf(kw) < 0) return false
      }
      return true
    })
    .sort((a, b) => a.priority - b.priority || a.id.localeCompare(b.id))
})

const coverageRows = computed(() => SEGMENTS.map((s) => {
  const rule = rules.value
    .filter((r) => r.status === 'effective' && appliesToSegment(r, s.id))
    .sort((a, b) => a.priority - b.priority)[0] || null
  return { ...s, rule }
}))
const uncovered = computed(() => coverageRows.value.filter((r) => !r.rule))

const kpis = computed(() => [
  { k: '现行规则', v: rules.value.filter((r) => r.status === 'effective').length, f: '参与等级判定', tone: 'ok' },
  { k: '待生效', v: rules.value.filter((r) => r.status === 'pending').length, f: '生效日期在未来', tone: 'info' },
  { k: '草稿 / 审核中', v: rules.value.filter((r) => r.status === 'draft' || r.status === 'inReview').length, f: '未发布，不参与判定', tone: 'warn' },
  { k: '已废止', v: rules.value.filter((r) => r.status === 'superseded').length, f: '仅留痕，不参与判定', tone: 'mute' },
  { k: '未覆盖航段', v: uncovered.value.length, f: '缺少适用规则，只能待判定', tone: 'bad' }
])

function rowClass({ row }) {
  return row.id === pickedId.value ? 'is-picked' : ''
}
function onScopeClick(data) {
  const seg = SEGMENT_MAP[data.id]
  const channel = CHANNELS.find((c) => c.id === data.id)
  const area = AREAS.find((a) => a.id === data.id)
  scopeFilter.value = { type: seg ? 'segment' : channel ? 'channel' : area ? 'area' : 'area', id: data.id, name: data.name }
  pickedId.value = ''
}
function clearScope() {
  scopeFilter.value = null
}
function resetFilter() {
  fIndicator.value = ''
  fLevel.value = ''
  fSeason.value = ''
  fVersion.value = ''
  fStatus.value = 'active'
  fKeyword.value = ''
  scopeFilter.value = null
}

// ---------- 编辑 / 预览 ----------
const editorVisible = ref(false)
const editorMode = ref('view')
const activeTab = ref('scope')
const edit = ref(null)
const badLevelIndex = ref(-1)
const trialSampleId = ref('S1')
const trialValue = ref(null)
const trialBaseline = ref(null)
const customTrial = ref(null)

const isView = computed(() => editorMode.value === 'view')
const editorTitle = computed(() => (editorMode.value === 'view' ? '查看阈值规则' : editorMode.value === 'create' ? '新建阈值规则' : '编辑阈值规则'))
const indicatorHint = computed(() => (edit.value ? (INDICATOR_META[edit.value.indicator] || {}).hint || '' : ''))
const measureHint = computed(() => {
  if (!edit.value) return ''
  const m = edit.value.measure
  if (m === 'ratio') return '比例 = 实测值 ÷ 比较基线；阈值以比例表达。'
  if (m === 'actual') return '实际值 = 实测值本身；阈值直接以指标值表达。'
  return '差值 = 实测值 − 比较基线；负值表示低于基线。'
})
const baselineOptions = computed(() => {
  const keys = (INDICATOR_META[edit.value ? edit.value.indicator : 'waterDepth'] || {}).baselines || []
  return keys.map((k) => ({ value: k, label: BASELINE_META[k] || k }))
})
const affectedSegments = computed(() => (edit.value ? scopeSegments(edit.value) : []))
const errors = computed(() => (edit.value ? validateRule(edit.value, rules.value) : []))
const blockingCount = computed(() => blockingErrors(errors.value).length)
const warnCount = computed(() => errors.value.filter((e) => e.severity === 'warn').length)
const scopeErrors = computed(() => errors.value.filter((e) => e.tab === 'scope'))
const levelErrors = computed(() => errors.value.filter((e) => e.tab === 'levels'))

function clone(obj) {
  return JSON.parse(JSON.stringify(obj))
}
function normalizeRule(src) {
  const r = clone(src)
  r.scope = r.scope || { areaIds: [], channelIds: [], segmentIds: [] }
  r.scope.areaIds = r.scope.areaIds || []
  r.scope.channelIds = r.scope.channelIds || []
  r.scope.segmentIds = r.scope.segmentIds || []
  r.season = r.season || 'all'
  r.levels = (r.levels || []).map(normLevel)
  return r
}
function nextId() {
  let n = 1
  while (rules.value.some((r) => r.id === 'RL-N-' + String(n).padStart(3, '0'))) n += 1
  return 'RL-N-' + String(n).padStart(3, '0')
}
function blankRule() {
  return {
    id: nextId(),
    name: '',
    indicator: 'waterDepth',
    unit: 'm',
    baselineType: 'maintain',
    measure: 'diff',
    priority: 10,
    season: 'all',
    scope: { areaIds: [], channelIds: [], segmentIds: [] },
    version: 'V2027.2',
    status: 'draft',
    effectiveFrom: '2027-01-01',
    effectiveTo: '2027-12-31',
    levels: [
      { level: 'general', min: '-0.5', max: '-0.2', includeLower: false, duration: 1, recovery: -0.1, recoveryCount: 2 },
      { level: 'serious', min: '-1.0', max: '-0.5', includeLower: false, duration: 1, recovery: -0.1, recoveryCount: 2 },
      { level: 'severe', min: '', max: '-1.0', includeLower: false, duration: 1, recovery: -0.1, recoveryCount: 2 }
    ],
    trigger: '',
    recovery: '',
    createdBy: rolePerm.value.label,
    updatedAt: Date.now(),
    publishedAt: null
  }
}
function openView(row) {
  pickedId.value = row.id
  edit.value = normalizeRule(row)
  editorMode.value = 'view'
  activeTab.value = 'scope'
  badLevelIndex.value = -1
  initTrial()
  editorVisible.value = true
}
function openEdit(row) {
  pickedId.value = row.id
  edit.value = normalizeRule(row)
  editorMode.value = 'edit'
  activeTab.value = 'scope'
  badLevelIndex.value = -1
  initTrial()
  editorVisible.value = true
}
function openCreate() {
  edit.value = blankRule()
  editorMode.value = 'create'
  activeTab.value = 'scope'
  badLevelIndex.value = -1
  initTrial()
  editorVisible.value = true
}
function openCopy(row) {
  const copy = normalizeRule(row)
  copy.id = nextId()
  copy.name = row.name + '（副本）'
  copy.version = 'V2027.2'
  copy.status = 'draft'
  copy.publishedAt = null
  copy.updatedAt = Date.now()
  edit.value = copy
  editorMode.value = 'create'
  activeTab.value = 'scope'
  badLevelIndex.value = -1
  initTrial()
  editorVisible.value = true
  ElMessage.success('演示：已复制为草稿 ' + copy.id + '，请修改后校验发布')
}

function onIndicatorChange() {
  if (!edit.value) return
  const meta = INDICATOR_META[edit.value.indicator] || {}
  edit.value.unit = meta.unit || 'm'
  if (meta.baselines && meta.baselines.indexOf(edit.value.baselineType) < 0) {
    edit.value.baselineType = meta.baselines[0]
  }
  initTrial()
}
function syncScopeFromSegments() {
  if (!edit.value) return
  const segs = (edit.value.scope.segmentIds || []).map((id) => SEGMENT_MAP[id]).filter(Boolean)
  const areas = edit.value.scope.areaIds || []
  const channels = edit.value.scope.channelIds || []
  segs.forEach((s) => {
    if (areas.indexOf(s.areaId) < 0) areas.push(s.areaId)
    if (channels.indexOf(s.channelId) < 0) channels.push(s.channelId)
  })
  edit.value.scope.areaIds = areas
  edit.value.scope.channelIds = channels
}
function addLevel() {
  if (!edit.value) return
  edit.value.levels.push({ level: 'general', min: '', max: '', includeLower: false, duration: 1, recovery: -0.1, recoveryCount: 1 })
}
function removeLevel(i) {
  edit.value.levels.splice(i, 1)
  if (badLevelIndex.value === i) badLevelIndex.value = -1
}
function focusError(e, silent) {
  if (e.tab) activeTab.value = e.tab
  if (e.levelIndex !== undefined && e.levelIndex >= 0) {
    badLevelIndex.value = e.levelIndex
    nextTick(() => {
      const el = document.getElementById('level-row-' + e.levelIndex)
      if (el) el.scrollIntoView({ block: 'center', behavior: 'smooth' })
    })
  }
  if (!silent) ElMessage.warning(e.message)
}
function runValidate() {
  const list = errors.value
  if (!list.length) {
    ElMessage.success('校验通过：区间、边界与生效期均可发布')
    return
  }
  focusError(list[0], true)
  ElMessage.warning('共 ' + list.length + ' 项问题，已定位到第一条')
}

function baseValueFor(rule) {
  const seg = scopeSegments(rule)[0] || SEGMENTS[0]
  const src = rule.baselineType === 'design' ? seg.design : seg.maintain
  if (rule.indicator === 'width') return Number(src.width)
  if (rule.indicator === 'radius') return Number(src.radius)
  return Number(src.waterDepth)
}
function scenarioSamples(rule) {
  if (!rule || !rule.levels || !rule.levels.length) return trialSamples()
  const levels = levelRows(rule)
  const general = levels.find((l) => l.level === 'general') || levels[0]
  const base = baseValueFor(rule)
  const boundaryAmt = general.includeLower ? Number(general.min) : Number(general.max)
  const midAmt = general.min !== null && general.max !== null ? (Number(general.min) + Number(general.max)) / 2 : boundaryAmt
  const recAmt = Number(rule.recovery || 0) + (rule.measure === 'ratio' ? 0.005 : 0.01)
  const toValue = (amount) => {
    if (rule.measure === 'ratio') return Number((base * amount).toFixed(3))
    if (rule.measure === 'actual') return amount
    return Number((base + amount).toFixed(3))
  }
  const dur = Math.max(2, Number(general.duration) || 1)
  const samples = [
    { id: 'S1', kind: 'boundary', label: '边界等值（' + general.rangeText + '）', value: toValue(boundaryAmt), baseline: base, consecutive: 1, hasSurvey: true, expect: levelText(general.level), expectedLevel: general.level },
    { id: 'S2', kind: 'consecutive', label: '连续命中（连续 ' + dur + ' 个测次）', value: toValue(midAmt), baseline: base, consecutive: dur, hasSurvey: true, expect: levelText(general.level), expectedLevel: general.level },
    { id: 'S3', kind: 'recovery', label: '恢复（回到恢复阈值以上）', value: toValue(recAmt), baseline: base, consecutive: 2, hasSurvey: true, expect: '正常', expectedLevel: 'normal' },
    { id: 'S4', kind: 'missing', label: '缺测（无有效成果）', value: null, baseline: base, consecutive: 0, hasSurvey: false, expect: '待判定', expectedLevel: 'pending' }
  ]
  if (rule.indicator === 'waterDepth') {
    const hist = { id: 'H1', kind: 'historical', label: '历史测次 SC-2026-016 · K1+420 · 10.71 m', value: 10.71, baseline: 11.8, consecutive: 1, hasSurvey: true }
    const hr = trialRun(rule, hist, { baseline: hist.baseline })
    samples.push({ ...hist, expect: levelText(hr.level), expectedLevel: hr.level })
  }
  return samples
}
const scenarioSamplesList = computed(() => (edit.value ? scenarioSamples(edit.value) : []))
const scenarioRows = computed(() => scenarioSamplesList.value.map((s) => {
  const res = trialRun(edit.value, s, { baseline: s.baseline })
  const amountText = res.amount === null || res.amount === undefined ? '—' : num(res.amount, 2)
  return { ...s, kindLabel: { boundary: '边界等值', consecutive: '连续命中', recovery: '恢复', missing: '缺测', historical: '历史测次' }[s.kind], res, amountText, pass: res.level === s.expectedLevel }
}))
function onSamplePick(id) {
  const s = scenarioSamplesList.value.find((x) => x.id === id)
  if (!s) return
  trialValue.value = s.value
  trialBaseline.value = s.baseline
  customTrial.value = null
}
function initTrial() {
  trialSampleId.value = 'S1'
  customTrial.value = null
  const first = edit.value ? scenarioSamples(edit.value)[0] : null
  trialValue.value = first ? first.value : null
  trialBaseline.value = first ? first.baseline : null
}
function runCustomTrial() {
  if (!edit.value) return
  const sample = { id: 'CUSTOM', kind: 'custom', value: trialValue.value, baseline: trialBaseline.value, consecutive: 2, hasSurvey: true }
  customTrial.value = trialRun(edit.value, sample, { baseline: trialBaseline.value })
}
const historyOfRule = computed(() => (edit.value ? history.value.filter((h) => h.ruleId === edit.value.id) : []))
function addRecalc() {
  if (!edit.value) return
  history.value.unshift({
    id: 'RC-' + fmtDate(Date.now()).replace(/-/g, '') + '-' + String(history.value.length + 1).padStart(2, '0'),
    ruleId: edit.value.id, version: edit.value.version, type: '重算批次', at: Date.now(),
    events: 4, diff: 0, note: '已发事件沿用 ' + edit.value.version + '，本次重算差异 0 起'
  })
  ElMessage.success('演示：已新增重算批次，差异与操作人已留痕')
}

function applyToRules(rule) {
  const idx = rules.value.findIndex((r) => r.id === rule.id)
  const copy = clone(rule)
  if (idx >= 0) rules.value[idx] = copy
  else rules.value.unshift(copy)
  pickedId.value = rule.id
}
function basicErrors() {
  return errors.value.filter((e) => ['name', 'version', 'id'].indexOf(e.field) >= 0)
}
function saveDraft() {
  if (!edit.value || isView.value) return
  if (editorMode.value === 'create' && rules.value.some((r) => r.id === edit.value.id)) {
    ElMessage.warning('规则编号 ' + edit.value.id + ' 已存在，请更换编号')
    return
  }
  const basic = basicErrors()
  if (basic.length) {
    focusError(basic[0])
    ElMessage.warning('保存草稿前须补齐：' + basic[0].message)
    return
  }
  if (!edit.value.trigger) edit.value.trigger = triggerPreview.value
  if (!edit.value.recovery) edit.value.recovery = recoveryPreview.value
  edit.value.status = 'draft'
  edit.value.updatedAt = Date.now()
  edit.value.publishedAt = null
  applyToRules(edit.value)
  editorMode.value = 'edit'
  editorVisible.value = false
  ElMessage.success('演示：草稿 ' + edit.value.id + ' 已保存；缺少阈值不参与判定')
}
function submitReview() {
  if (!edit.value) return
  const blocking = blockingErrors(errors.value)
  if (blocking.length) {
    focusError(blocking[0])
    ElMessage.warning('有 ' + blocking.length + ' 项阻断问题，不能提交审核')
    return
  }
  edit.value.status = 'inReview'
  edit.value.updatedAt = Date.now()
  applyToRules(edit.value)
  editorMode.value = 'edit'
  activeTab.value = 'scope'
  ElMessage.success('演示：规则已提交审核，待发布确认')
}

// ---------- 发布 ----------
const publishVisible = ref(false)
const publishTarget = ref(null)
const publishImpact = computed(() => (publishTarget.value ? publishedImpact(publishTarget.value, rules.value) : null))
function openPublish(row) {
  if (!row) return
  if (row.status === 'draft') {
    ElMessage.warning('草稿须先提交审核')
    return
  }
  publishTarget.value = normalizeRule(row)
  publishVisible.value = true
}
function confirmPublish() {
  const target = publishTarget.value
  if (!target) return
  const live = rules.value.find((r) => r.id === target.id)
  if (!live) return
  const impact = publishedImpact(live, rules.value)
  impact.replaced.forEach((r) => {
    r.status = 'superseded'
    r.supersededBy = live.id
    r.updatedAt = Date.now()
  })
  live.status = live.effectiveFrom > todayStr ? 'pending' : 'effective'
  live.publishedAt = Date.now()
  live.updatedAt = Date.now()
  history.value.unshift({
    id: 'PB-' + fmtDate(Date.now()).replace(/-/g, '') + '-' + String(history.value.length + 1).padStart(2, '0'),
    ruleId: live.id, version: live.version, type: '发布', at: Date.now(),
    events: 4, diff: 0, note: '生效 ' + live.effectiveFrom + '；替代 ' + (impact.replaced.length ? impact.replaced.map((r) => r.id).join('、') : '无')
  })
  if (edit.value && edit.value.id === live.id) edit.value.status = live.status
  publishVisible.value = false
  ElMessage.success('演示：已发布 ' + live.id + '，' + (live.status === 'pending' ? '待 ' + live.effectiveFrom + ' 生效' : '即日起参与判定'))
}

// ---------- 停用 ----------
const disableVisible = ref(false)
const disableTarget = ref(null)
const disableNote = ref('')
function openDisable(row) {
  disableTarget.value = normalizeRule(row)
  disableNote.value = ''
  disableVisible.value = true
}
function confirmDisable() {
  if (!disableTarget.value) return
  if (disableNote.value.trim().length < 6) {
    ElMessage.warning('请填写不少于 6 个字的停用原因')
    return
  }
  const live = rules.value.find((r) => r.id === disableTarget.value.id)
  if (!live) return
  const wasEffective = live.status === 'effective'
  const segs = scopeSegments(live)
  live.status = 'disabled'
  live.updatedAt = Date.now()
  const replacement = rules.value.find((r) => r.id !== live.id && r.status === 'effective' && r.indicator === live.indicator && segs.every((s) => appliesToSegment(r, s.id))) || null
  disableResult.value = { rule: live, segments: segs, hasReplacement: !!replacement, replacement }
  history.value.unshift({
    id: 'DS-' + fmtDate(Date.now()).replace(/-/g, '') + '-' + String(history.value.length + 1).padStart(2, '0'),
    ruleId: live.id, version: live.version, type: '停用', at: Date.now(),
    events: 0, diff: 0, note: disableNote.value.trim()
  })
  if (edit.value && edit.value.id === live.id) edit.value.status = 'disabled'
  disableVisible.value = false
  if (wasEffective && !replacement) ElMessage.warning('规则已停用，相关航段缺少适用规则')
  else ElMessage.success('规则已停用')
}
function refresh() {
  rules.value = JSON.parse(JSON.stringify(RULES))
  history.value = JSON.parse(JSON.stringify(RULE_HISTORY))
  disableResult.value = null
  resetFilter()
  ElMessage.success('演示：已刷新规则目录与覆盖检查')
}

// ---------- 区间预览 ----------
const triggerPreview = computed(() => {
  if (!edit.value) return ''
  const rows = levelRows(edit.value)
  const measure = edit.value.measure === 'ratio' ? '比例' : edit.value.measure === 'actual' ? '实际值' : '差值'
  const list = rows.map((l) => l.rangeText + ' → ' + levelText(l.level))
  const normal = rows.slice().sort((a, b) => (a.max === null ? Infinity : Number(a.max)) - (b.max === null ? Infinity : Number(b.max))).pop()
  const normalText = normal && normal.max !== null ? measure + ' > ' + num(normal.max, 2) + ' 为正常' : ''
  return list.join('；') + (normalText ? '；' + normalText : '')
})
const recoveryPreview = computed(() => {
  if (!edit.value) return ''
  const first = (edit.value.levels || [])[0]
  const measure = edit.value.measure === 'ratio' ? '比例' : '差值'
  return measure + ' > ' + num(edit.value.recovery, 2) + ' 且连续 ' + ((first && first.recoveryCount) || 1) + ' 个测次'
})
const preview = computed(() => {
  if (!edit.value || !edit.value.levels.length) return { empty: true, bands: [], axis: [] }
  const rows = levelRows(edit.value)
  const vals = []
  rows.forEach((l) => {
    if (l.min !== null) vals.push(Number(l.min))
    if (l.max !== null) vals.push(Number(l.max))
  })
  if (!vals.length) return { empty: true, bands: [], axis: [] }
  const min = Math.min(...vals)
  const max = Math.max(...vals)
  const span = max - min || 1
  const lo = min - span * 0.18
  const hi = max + span * 0.18
  const pct = (v) => ((v - lo) / (hi - lo)) * 100
  const precision = (INDICATOR_META[edit.value.indicator] || {}).precision || 2
  const bands = rows.map((l) => {
    const left = l.min === null ? 0 : pct(Number(l.min))
    const right = l.max === null ? 100 : pct(Number(l.max))
    return { key: l.level + l.rangeText, level: l.level, label: levelText(l.level), left, width: Math.max(1, right - left), title: l.rangeText }
  })
  const best = rows.slice().sort((a, b) => (a.max === null ? -Infinity : Number(a.max)) - (b.max === null ? -Infinity : Number(b.max))).pop()
  let normalText = ''
  if (best && best.max !== null) {
    const left = pct(Number(best.max))
    if (left < 100) {
      bands.push({ key: 'normal', level: 'normal', label: '正常', left, width: 100 - left, title: '高于 ' + num(best.max, precision) })
      normalText = (edit.value.measure === 'ratio' ? '比例' : '差值') + ' > ' + num(best.max, precision) + ' 为正常区间'
    }
  }
  const axisVals = vals.filter((v, i) => vals.indexOf(v) === i).sort((a, b) => a - b)
  const axis = axisVals.map((v) => ({ v, left: pct(v), label: num(v, precision) }))
  return { empty: false, bands, axis, normalText }
})
</script>

<style scoped>
.sw-threshold-grid { display: grid; grid-template-columns: 236px minmax(0, 1fr); gap: 12px; align-items: start; }
.sw-scope-panel { position: sticky; top: 12px; }
.sw-rule-name { font-weight: 600; color: #1c2b3a; line-height: 1.45; }
.sw-scope-text { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.sw-scope-select { display: grid; gap: 6px; width: 100%; }
.sw-editor-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; padding: 0 0 10px; border-bottom: 1px solid #edf1f7; }
.sw-editor-body { display: grid; grid-template-columns: minmax(0, 1fr) 300px; gap: 18px; align-items: start; padding-top: 10px; }
.sw-editor-main { min-width: 0; }
.sw-preview-panel { position: sticky; top: 0; border-left: 1px solid #edf1f7; padding-left: 14px; }
.sw-level-table td { padding: 4px 6px; }
.sw-level-table th { padding: 6px; }
.sw-row-bad td { background: #fff2f0; }
.sw-error-list { margin-top: 10px; border: 1px solid #f6c9c9; background: #fff7f6; border-radius: 4px; padding: 8px 10px; }
.sw-error-title { color: #b3261e; font-size: 12px; font-weight: 700; margin-bottom: 4px; }
.sw-error-item { color: #c0392b; font-size: 12px; line-height: 1.8; cursor: pointer; }
.sw-error-item:hover { text-decoration: underline; }
.sw-band-bar { position: relative; height: 58px; background: #f6f9fe; border: 1px solid #e6edf6; border-radius: 4px; margin: 10px 0 22px; overflow: visible; }
.sw-band { position: absolute; top: 0; bottom: 0; display: flex; align-items: center; justify-content: center; font-size: 10px; color: #fff; font-weight: 700; overflow: hidden; white-space: nowrap; }
.sw-band.general { background: #e6b400; }
.sw-band.serious { background: #e8890b; }
.sw-band.severe { background: #e04a4a; }
.sw-band.normal { background: #6fbf9a; }
.sw-band-axis { position: absolute; bottom: -18px; transform: translateX(-50%); font-size: 10px; color: #8a99ad; white-space: nowrap; }
.sw-trial-grid { display: grid; grid-template-columns: minmax(0, 1fr) 250px; gap: 14px; align-items: start; }
.sw-trial-side { border-left: 1px solid #edf1f7; padding-left: 12px; }
.sw-trial-result { margin-top: 10px; font-size: 12px; line-height: 1.9; }
.sw-trial-result > div { display: flex; justify-content: space-between; gap: 10px; }
.sw-trial-result span { color: #7a8aa0; }
.sw-trial-result b { color: #1845a0; }
.sw-scenario-table td, .sw-scenario-table th { padding: 5px 6px; font-size: 11px; }
.sw-history-list { border: 1px solid #edf1f7; border-radius: 4px; padding: 4px 10px; }
.sw-history-item { padding: 7px 0; border-bottom: 1px dashed #edf1f7; }
.sw-history-item:last-child { border-bottom: 0; }
.sw-history-item .h { font-size: 12px; font-weight: 600; color: #33475f; }
.sw-history-item .n { font-size: 12px; color: #33475f; margin-top: 2px; }
.sw-history-item .t { font-size: 11px; color: #8a99ad; margin-top: 2px; }
.sw-editor-checks { margin-top: 12px; border-top: 1px solid #edf1f7; padding-top: 8px; }
.sw-editor-checks .sw-check .nm { width: 70px; font-size: 12px; }
.sw-editor-checks .sw-check .std { font-size: 11px; }
.sw-drawer-actions { display: flex; align-items: center; gap: 8px; border-top: 1px solid #edf1f7; padding: 10px 0 0; margin-top: 14px; position: sticky; bottom: 0; background: #fff; }
.sw-publish-row { display: flex; gap: 12px; padding: 8px 0; border-bottom: 1px dashed #edf1f7; font-size: 13px; }
.sw-publish-row .k { width: 86px; flex: 0 0 auto; color: #7a8aa0; }
.sw-publish-row .v { color: #33475f; line-height: 1.7; }
@media (max-width: 1180px) {
  .sw-threshold-grid { grid-template-columns: minmax(0, 1fr); }
  .sw-scope-panel { position: static; }
  .sw-editor-body { grid-template-columns: minmax(0, 1fr); }
  .sw-preview-panel { position: static; border-left: 0; padding-left: 0; border-top: 1px solid #edf1f7; padding-top: 10px; }
  .sw-trial-grid { grid-template-columns: minmax(0, 1fr); }
  .sw-trial-side { border-left: 0; padding-left: 0; border-top: 1px solid #edf1f7; padding-top: 10px; }
}
</style>
