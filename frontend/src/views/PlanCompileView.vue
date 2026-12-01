<template>
  <div class="page-wrap plan-compile">
    <el-breadcrumb separator="›" class="crumb">
      <el-breadcrumb-item>航道养护尺度动态管理</el-breadcrumb-item>
      <el-breadcrumb-item>航道养护计划尺度管理</el-breadcrumb-item>
      <el-breadcrumb-item>养护计划编制</el-breadcrumb-item>
    </el-breadcrumb>

    <div class="page-head">
      <div>
        <h3>养护计划编制</h3>
        <p class="sub">
          按年度 / 季度 / 月 / 专项编制养护计划，维护航段尺度目标与分月水深；提交前须通过「检查计划」五项规则，
          提交后固定快照并进入审批流程。尺度目标同时标注单位与水位基准，避免与实测值比对时口径混乱。
        </p>
      </div>
      <div class="head-actions">
        <el-select v-model="role" size="small" style="width: 210px" @change="onRole">
          <el-option v-for="r in ROLES" :key="r.value" :label="r.label" :value="r.value" />
        </el-select>
        <el-tag size="small" type="warning" effect="plain">{{ SAMPLE_TAG }}</el-tag>
        <el-button size="small" :disabled="!can('plan.create')" @click="newPlan"><el-icon><Plus /></el-icon>新建计划</el-button>
        <el-button size="small" @click="reload"><el-icon><Refresh /></el-icon>刷新</el-button>
      </div>
    </div>

    <div class="panel filter-panel">
      <el-form inline size="small" @submit.prevent>
        <el-form-item label="计划类型">
          <el-select v-model="filter.cycle" clearable placeholder="全部类型" style="width: 122px">
            <el-option v-for="d in DICTS.cycle" :key="d.value" :label="d.label" :value="d.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="航段">
          <el-select v-model="filter.seg" clearable placeholder="全部航段" style="width: 190px">
            <el-option v-for="s in SEGMENTS" :key="s.code" :label="s.name + '（' + s.code + '）'" :value="s.code" />
          </el-select>
        </el-form-item>
        <el-form-item label="责任单位">
          <el-select v-model="filter.unit" clearable placeholder="全部单位" style="width: 178px">
            <el-option v-for="u in UNITS" :key="u.id" :label="u.name" :value="u.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="filter.status" clearable placeholder="全部状态" style="width: 118px">
            <el-option v-for="d in DICTS.planStatus" :key="d.value" :label="d.label" :value="d.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="关键字">
          <el-input v-model="filter.kw" clearable placeholder="计划编号 / 名称" style="width: 180px" />
        </el-form-item>
        <div class="filter-meta">
          <span>共 {{ visiblePlans.length }} 条计划</span>
          <span class="muted">当前版本口径：审批中的计划按上报快照展示</span>
        </div>
      </el-form>
    </div>

    <el-row :gutter="12">
      <el-col :span="5">
        <div class="panel tree-panel">
          <div class="toolbar-title">计划目录树</div>
          <div class="tree-hint muted">年度 → 季度 → 月份；专项计划单列并标注关联周期</div>
          <el-tree
            :data="tree"
            node-key="key"
            :props="{ label: 'label', children: 'children' }"
            :expand-on-click-node="false"
            :default-expanded-keys="['Y2026', 'Y2026Q4', 'SPECIAL']"
            highlight-current
            @node-click="onTreeNode"
          >
            <template #default="{ data }">
              <span class="tree-node">
                <span class="tree-label">{{ data.label }}</span>
                <el-tag v-if="data.plans && data.plans.length" size="small" effect="plain" class="tree-count">{{ data.plans.length }}</el-tag>
                <span v-if="data.kind === 'special'" class="muted small">关联周期：所属计划周期</span>
              </span>
            </template>
          </el-tree>
        </div>
      </el-col>

      <el-col :span="19">
        <div class="panel list-panel">
          <div class="panel-head">
            <div class="toolbar-title">计划列表</div>
            <span class="muted small">点击行进入编辑；已下达 / 已失效的计划只读，可复制为新计划</span>
          </div>
          <el-table :data="visiblePlans" size="small" highlight-current-row :current-row-key="current && current.id" row-key="id" @row-click="pickPlan" style="width: 100%">
            <el-table-column prop="code" label="计划编号" width="136" />
            <el-table-column prop="name" label="计划名称" min-width="168" show-overflow-tooltip />
            <el-table-column label="周期" width="78">
              <template #default="{ row }">
                <el-tag size="small" effect="plain" :type="dictOf('cycle', row.cycle).tone">{{ dictOf('cycle', row.cycle).label }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column label="起止日期" width="176">
              <template #default="{ row }">
                <span class="small">{{ fmtDate(row.from) }} 至 {{ fmtDate(row.to) }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="version" label="版本" width="56" />
            <el-table-column label="责任单位" width="146">
              <template #default="{ row }">{{ unitName(row.unitId) }}</template>
            </el-table-column>
            <el-table-column label="状态" width="76">
              <template #default="{ row }">
                <el-tag size="small" effect="plain" :type="dictOf('planStatus', row.status).tone">{{ dictOf('planStatus', row.status).label }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="124" fixed="right">
              <template #default="{ row }">
                <el-button link type="primary" size="small" @click.stop="pickPlan(row)">编辑</el-button>
                <el-button link size="small" @click.stop="copyAsNew(row)">复制</el-button>
              </template>
            </el-table-column>
          </el-table>
        </div>

        <div v-if="current" class="panel editor-panel">
          <div class="panel-head">
            <div class="toolbar-title">{{ current.code }} {{ current.name }}</div>
            <div class="head-tags">
              <el-tag size="small" :type="dictOf('planStatus', current.status).tone" effect="plain">{{ dictOf('planStatus', current.status).label }}</el-tag>
              <el-tag size="small" effect="plain">{{ current.version }}</el-tag>
              <el-tag v-if="readonly" size="small" type="info" effect="plain">只读（已下达 / 已失效）</el-tag>
              <el-tag v-else-if="current.copiedFrom" size="small" type="warning" effect="plain">复制自 {{ current.copiedFrom }}，需复核日期与工程量</el-tag>
            </div>
          </div>

          <el-tabs v-model="tab" type="card" class="edit-tabs">
            <el-tab-pane label="基本信息" name="basic">
              <el-form :model="current" label-width="104px" size="small" :disabled="readonly" class="basic-form">
                <el-row :gutter="14">
                  <el-col :span="8"><el-form-item label="计划名称"><el-input v-model="current.name" /></el-form-item></el-col>
                  <el-col :span="8"><el-form-item label="计划类型">
                    <el-select v-model="current.cycle"><el-option v-for="d in DICTS.cycle" :key="d.value" :label="d.label" :value="d.value" /></el-select>
                  </el-form-item></el-col>
                  <el-col :span="8"><el-form-item label="责任单位">
                    <el-select v-model="current.unitId"><el-option v-for="u in UNITS" :key="u.id" :label="u.name" :value="u.id" /></el-select>
                  </el-form-item></el-col>
                  <el-col :span="8"><el-form-item label="计划开始"><el-date-picker v-model="current.from" type="date" value-format="x" style="width: 100%" /></el-form-item></el-col>
                  <el-col :span="8"><el-form-item label="计划结束"><el-date-picker v-model="current.to" type="date" value-format="x" style="width: 100%" /></el-form-item></el-col>
                  <el-col :span="8"><el-form-item label="计划版本"><el-input v-model="current.version" disabled /></el-form-item></el-col>
                  <el-col :span="12"><el-form-item label="编制依据"><el-input v-model="current.basis" /></el-form-item></el-col>
                  <el-col :span="12"><el-form-item label="上级计划"><el-input v-model="current.parentCode" placeholder="引用的上级计划编号" /></el-form-item></el-col>
                  <el-col :span="12"><el-form-item label="上级版本"><el-input v-model="current.parentVersion" placeholder="引用的上级计划版本" /></el-form-item></el-col>
                  <el-col :span="12"><el-form-item label="养护范围"><el-input v-model="current.scope" /></el-form-item></el-col>
                  <el-col :span="24"><el-form-item label="备注"><el-input v-model="current.remark" type="textarea" :rows="2" /></el-form-item></el-col>
                </el-row>
              </el-form>
              <div class="version-strip">
                <div class="muted small">版本记录（每条操作记责任人、时间、结果）</div>
                <el-timeline class="mini-timeline">
                  <el-timeline-item v-for="(v, i) in current.versionHistory" :key="i" :timestamp="fmtTime(v.at)" placement="top">
                    <span class="v-tag">{{ v.version }}</span>
                    <span class="muted small">{{ v.by }} · {{ v.note }}</span>
                  </el-timeline-item>
                </el-timeline>
              </div>
            </el-tab-pane>

            <el-tab-pane label="计划明细" name="detail">
              <div class="detail-grid">
                <div class="detail-main">
                  <div class="sub-title">航道尺度明细（单位 {{ current.details[0] ? current.details[0].unit : 'm' }}；水位基准随值展示）</div>
                  <div class="detail-table-scroll">
                  <el-table :data="current.details" size="small" :row-class-name="rowClass" @row-click="focusDetail" style="min-width: 722px">
                    <el-table-column prop="seg" label="航段编码" width="70" />
                    <el-table-column label="航段 / 里程" min-width="116">
                      <template #default="{ row }">
                        <div>{{ row.segName }}</div>
                        <div class="muted small">{{ row.mileage }}</div>
                      </template>
                    </el-table-column>
                    <el-table-column label="航道长度 (km)" width="78">
                      <template #default="{ row }">{{ num(row.length, 1) }}</template>
                    </el-table-column>
                    <el-table-column label="水深目标 (m)" width="92">
                      <template #default="{ row }"><el-input-number v-model="row.depth" :step="0.1" :precision="2" size="small" :disabled="readonly" controls-position="right" style="width: 92px" /></template>
                    </el-table-column>
                    <el-table-column label="航宽 (m)" width="78">
                      <template #default="{ row }"><el-input-number v-model="row.width" :step="10" size="small" :disabled="readonly" controls-position="right" style="width: 82px" /></template>
                    </el-table-column>
                    <el-table-column label="弯曲半径 (m)" width="88">
                      <template #default="{ row }"><el-input-number v-model="row.radius" :step="100" size="small" :disabled="readonly" controls-position="right" style="width: 96px" /></template>
                    </el-table-column>
                    <el-table-column label="保证率目标 (%)" width="90">
                      <template #default="{ row }"><el-input-number v-model="row.ensure" :min="0" :max="100" size="small" :disabled="readonly" controls-position="right" style="width: 92px" /></template>
                    </el-table-column>
                    <el-table-column label="水位基准" width="110">
                      <template #default="{ row }">
                        <el-select v-model="row.datum" size="small" :disabled="readonly" placeholder="缺失" :class="{ 'is-missing': !row.datum }">
                          <el-option label="理论最低潮面" value="理论最低潮面" />
                          <el-option label="1985 国家高程基准" value="1985 国家高程基准" />
                          <el-option label="当地理论最低潮面" value="当地理论最低潮面" />
                        </el-select>
                      </template>
                    </el-table-column>
                  </el-table>
                  </div>

                  <div class="sub-title month-title">
                    分月水深目标（米）
                    <span class="muted small">一行一航段 × 12 个月；空值填「待填」或「不适用原因」，横向滚动</span>
                  </div>
                  <div class="month-scroll">
                    <div class="month-grid">
                      <div class="mh cell-name">航段</div>
                      <div v-for="m in 12" :key="'h' + m" class="mh">{{ m }} 月</div>
                      <template v-for="d in current.details" :key="'r' + d.seg">
                        <div class="cell-name" :class="{ hl: hlSeg === d.seg }">{{ d.seg }}</div>
                        <div v-for="(c, i) in d.months" :key="'c' + i" class="mcell" :class="{ hl: hlSeg === d.seg && hlMonth === i, empty: c.v === null }">
                          <el-input-number
                            v-if="c.v !== null"
                            v-model="d.months[i].v"
                            :step="0.05"
                            :precision="2"
                            size="small"
                            :disabled="readonly"
                            controls-position="right"
                            style="width: 74px"
                          />
                          <el-tooltip v-else :content="c.note || '待填'" placement="top">
                            <span class="note">{{ c.note || '待填' }}</span>
                          </el-tooltip>
                        </div>
                      </template>
                    </div>
                  </div>

                  <div class="sub-title">专业明细</div>
                  <el-tabs v-model="profTab" class="prof-tabs">
                    <el-tab-pane label="航道测绘" name="survey">
                      <el-table :data="current.survey" size="small" empty-text="本计划无测绘明细">
                        <el-table-column prop="content" label="测绘内容" min-width="200" />
                        <el-table-column prop="scale" label="比例尺" width="90" />
                        <el-table-column prop="times" label="测次" width="70" />
                        <el-table-column prop="when" label="施测时间" width="200" />
                        <el-table-column prop="workload" label="工作量" width="110" />
                      </el-table>
                    </el-tab-pane>
                    <el-tab-pane label="航道疏浚" name="dredge">
                      <el-table :data="current.dredge" size="small" empty-text="本计划无疏浚明细">
                        <el-table-column prop="part" label="施工部位" min-width="220" />
                        <el-table-column prop="bed" label="河床性质" width="120" />
                        <el-table-column label="预计方量（万方）" width="150">
                          <template #default="{ row }">{{ num(row.volume, 2) }}</template>
                        </el-table-column>
                        <el-table-column prop="vessel" label="船舶" width="110" />
                        <el-table-column prop="duration" label="工期" width="100" />
                      </el-table>
                    </el-tab-pane>
                    <el-tab-pane label="航标养护" name="beacon">
                      <el-table :data="current.beacon" size="small" empty-text="本计划无航标养护明细">
                        <el-table-column prop="beacon" label="关联航标" min-width="180" />
                        <el-table-column prop="work" label="作业内容" min-width="220" />
                        <el-table-column prop="at" label="计划时间" width="200" />
                      </el-table>
                    </el-tab-pane>
                  </el-tabs>
                </div>

                <div class="detail-map">
                  <div class="sub-title">航段定位</div>
                  <SurveyMap :areas="mapAreas" :markers="mapMarkers" :focus="focusPoint" height="300px" :zoom="10" />
                  <div class="map-tip muted small">
                    点击明细行可定位航段起止里程；地图仅示意航段走向与作业范围，不表示实际测量精度。
                  </div>
                </div>
              </div>
            </el-tab-pane>

            <el-tab-pane label="资源与附件" name="res">
              <div class="sub-title">资源需求</div>
              <el-table :data="current.resources" size="small" empty-text="未填写资源需求">
                <el-table-column prop="name" label="资源" min-width="220" />
                <el-table-column prop="qty" label="数量" width="110" />
                <el-table-column prop="note" label="说明" min-width="220" />
              </el-table>
              <div class="sub-title">附件</div>
              <el-table :data="current.attachments" size="small" empty-text="暂无附件">
                <el-table-column prop="name" label="文件名" min-width="260" />
                <el-table-column prop="size" label="大小" width="100" />
                <el-table-column label="上传时间" width="170">
                  <template #default="{ row }">{{ fmtTime(row.at) }}</template>
                </el-table-column>
                <el-table-column label="操作" width="100">
                  <template #default><el-button link size="small" disabled>下载</el-button></template>
                </el-table-column>
              </el-table>
              <div class="muted small attach-tip">演示环境不提供真实上传；附件仅展示元数据，接入后端后按 /plan/attachment 上传与鉴权。</div>
            </el-tab-pane>
          </el-tabs>

          <div class="editor-foot">
            <div class="foot-left muted small">
              上次保存 {{ fmtTime(lastSavedAt) }} · 检查结果：{{ checkSummary }}
            </div>
            <div class="foot-actions">
              <el-button size="small" :disabled="readonly || !can('plan.create')" @click="saveDraft">保存草稿</el-button>
              <el-button size="small" @click="runCheck"><el-icon><Search /></el-icon>检查计划</el-button>
              <el-button size="small" type="primary" :disabled="readonly || !can('plan.submit')" @click="submitPlanNow">提交上报</el-button>
            </div>
          </div>
        </div>

        <div v-else class="panel empty-panel">
          <el-empty description="从左侧目录或上方列表选择一条计划开始编制" />
        </div>
      </el-col>
    </el-row>

    <el-dialog v-model="newOpen" title="新建养护计划" width="720px">
      <el-form :model="newForm" label-width="104px" size="small">
        <el-row :gutter="12">
          <el-col :span="12">
            <el-form-item label="计划周期">
              <el-select v-model="newForm.cycle" style="width: 100%" @change="onCycleChange">
                <el-option v-for="c in DICTS.cycle" :key="c.value" :label="c.label" :value="c.value" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="责任单位">
              <el-select v-model="newForm.unitId" style="width: 100%">
                <el-option v-for="u in UNITS" :key="u.id" :label="u.name" :value="u.id" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="计划名称"><el-input v-model="newForm.name" /></el-form-item>
        <el-row :gutter="12">
          <el-col :span="12">
            <el-form-item label="起止日期">
              <el-date-picker v-model="newForm.from" type="date" value-format="x" size="small" style="width: 47%" />
              <span class="muted small"> 至 </span>
              <el-date-picker v-model="newForm.to" type="date" value-format="x" size="small" style="width: 47%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="专业范围">
              <el-checkbox-group v-model="newForm.professions" class="prof-check">
                <el-checkbox v-for="p in PROF_OPTIONS" :key="p.value" :label="p.value">{{ p.label }}</el-checkbox>
              </el-checkbox-group>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="12">
          <el-col :span="12">
            <el-form-item label="上级计划">
              <el-select v-model="newForm.parentCode" clearable placeholder="可引用已批复 / 已下达计划（可空）" style="width: 100%">
                <el-option v-for="p in parentOptions" :key="p.code" :label="p.code + ' ' + p.name" :value="p.code" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="专项依据" :required="newForm.cycle === 'special'">
              <el-input v-model="newForm.specialBasis" placeholder="专项计划必填：批复文号 / 任务来源" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="涉及航段">
          <el-select v-model="newForm.segs" multiple style="width: 100%">
            <el-option v-for="s in SEGMENTS" :key="s.code" :label="s.code + ' ' + s.name" :value="s.code" />
          </el-select>
        </el-form-item>
        <el-form-item label="编制依据"><el-input v-model="newForm.basis" placeholder="年度计划批复文号、技术标准等" /></el-form-item>
      </el-form>
      <div class="muted small">
        默认本年度、当前权限单位（{{ roleLabel() }} → {{ unitName(newForm.unitId) }}）；专项计划须填专项依据；创建后进入草稿，不影响已批复版本。
      </div>
      <template #footer>
        <el-button size="small" @click="newOpen = false">取消</el-button>
        <el-button size="small" type="primary" :disabled="!can('plan.create')" @click="confirmNew">创建草稿</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="checkOpen" title="检查计划结果" width="720px">
      <div class="check-items">
        <div v-for="it in CHECK_ITEMS" :key="it.key" class="check-item" :class="itemState(it.key)">
          <div class="ci-name">{{ it.label }}</div>
          <div class="muted small">{{ it.desc }}</div>
          <div class="ci-state">{{ itemText(it.key) }}</div>
        </div>
      </div>
      <el-divider content-position="left">逐行问题</el-divider>
      <div v-if="!checkResult.findings.length" class="ok-box">
        <el-icon><CircleCheck /></el-icon> 五项规则全部通过，可以提交上报。
      </div>
      <div v-else class="finding-list">
        <div v-for="(f, i) in checkResult.findings" :key="i" class="finding" :class="f.level" @click="locate(f)">
          <el-tag size="small" :type="f.level === 'block' ? 'danger' : 'warning'" effect="plain">{{ f.level === 'block' ? '阻断' : '提示' }}</el-tag>
          <span class="f-text">{{ f.text }}</span>
          <span class="f-locate">定位</span>
        </div>
      </div>
      <el-divider content-position="left">调整上级目标（需填报依据）</el-divider>
      <div class="adjust-box">
        <div class="muted small">需要突破或调整上级计划目标时，填写依据后按权限提交；本操作只登记申请与依据，不直接改动上级计划与已批复版本。</div>
        <el-input v-model="adjustBasis" type="textarea" :rows="2" placeholder="填写调整原因、依据文件与拟调整幅度" />
        <div class="adjust-row">
          <el-button size="small" :disabled="!adjustBasis.trim()" @click="applyAdjust">按权限提交调整依据</el-button>
          <span v-if="current && current.adjustApply" class="muted small">已登记：{{ current.adjustApply.by }} · {{ fmtTime(current.adjustApply.at) }} · {{ current.adjustApply.basis }}</span>
          <span v-else class="muted small">当前角色：{{ roleLabel() }}（{{ can('plan.adjust') ? '可提交调整申请' : '无调整权限，仅可提请上级处理' }}）</span>
        </div>
      </div>
      <template #footer>
        <el-button size="small" @click="checkOpen = false">关闭</el-button>
        <el-button size="small" type="primary" :disabled="!!checkResult.counts.block" @click="afterCheckSubmit">通过并提交</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { computed, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import SurveyMap from '../components/SurveyMap.vue'
import {
  SAMPLE_TAG, DICTS, ROLES, permState, can, roleLabel, unitName, UNITS, SEGMENTS, NOW, TODAY,
  PLANS, planTree, checkPlan, CHECK_ITEMS, savePlan, submitPlan, copyPlan,
  dictOf, fmtDate, fmtTime, num, segmentMapAreas, segmentMapMarkers, planById
} from '../mock/plan-ops'

const router = useRouter()
const role = ref(permState.role)
function onRole(v) { permState.role = v }

const filter = reactive({ cycle: '', seg: '', unit: '', status: '', kw: '' })
const treeFilter = ref(null)
const tab = ref('basic')
const profTab = ref('survey')
const current = ref(PLANS.find((p) => p.id === 'PL-2026-016') || null)
const tab2 = ref('')
const checkOpen = ref(false)
const checkResult = ref({ ok: true, findings: [], counts: { block: 0, warn: 0 } })
const lastSavedAt = ref(Date.now() - 2 * 3600000)
const hlSeg = ref('')
const hlMonth = ref(-1)
const focusPoint = ref(null)
const tree = ref(planTree())

const readonly = computed(() => {
  if (!current.value) return true
  return current.value.status === 'issued' || current.value.status === 'expired'
})

const visiblePlans = computed(() => {
  const f = filter
  let list = PLANS.slice()
  if (treeFilter.value && treeFilter.value.plans) {
    const ids = treeFilter.value.plans.map((p) => p.id)
    list = list.filter((p) => ids.indexOf(p.id) >= 0)
  }
  if (f.cycle) list = list.filter((p) => p.cycle === f.cycle)
  if (f.unit) list = list.filter((p) => p.unitId === f.unit)
  if (f.status) list = list.filter((p) => p.status === f.status)
  if (f.seg) list = list.filter((p) => p.segCodes.indexOf(f.seg) >= 0)
  if (f.kw) {
    const kw = f.kw.trim()
    list = list.filter((p) => p.code.indexOf(kw) >= 0 || p.name.indexOf(kw) >= 0)
  }
  return list
})

const mapAreas = computed(() => {
  if (!current.value) return []
  const codes = hlSeg.value ? [hlSeg.value] : current.value.segCodes
  return segmentMapAreas(codes, { color: '#006fff', weight: 5 })
})
const mapMarkers = computed(() => {
  if (!current.value) return []
  return segmentMapMarkers(hlSeg.value ? [hlSeg.value] : current.value.segCodes)
})
const checkSummary = computed(() => {
  if (!current.value) return '—'
  const r = checkPlan(current.value)
  if (r.ok) return '五项通过'
  return '阻断 ' + r.counts.block + ' 项 / 提示 ' + r.counts.warn + ' 项'
})

function reload() {
  tree.value = planTree()
  ElMessage.success('已按当前数据刷新（示例数据固定时间锚 2026-11-30）')
}
function onTreeNode(data) {
  treeFilter.value = data.plans && data.plans.length ? data : null
  if (data.plans && data.plans.length) {
    const hit = data.plans.find((p) => p.id === (current.value && current.value.id)) || data.plans[0]
    current.value = hit
  }
}
function pickPlan(row) {
  current.value = row
  hlSeg.value = ''
  hlMonth.value = -1
  checkOpen.value = false
}
function focusDetail(row) {
  hlSeg.value = row.seg
  hlMonth.value = -1
  const seg = SEGMENTS.find((s) => s.code === row.seg)
  if (seg) focusPoint.value = { lat: seg.path[0][1], lng: seg.path[0][0], zoom: 12, nonce: Date.now() }
}
function rowClass({ row }) { return hlSeg.value === row.seg ? 'row-hl' : '' }

// 新建：默认本年度、当前权限单位；周期 / 专业 / 上级计划 / 专项依据在弹窗内选择
const newOpen = ref(false)
const adjustBasis = ref('')
const PROF_OPTIONS = [
  { value: 'survey', label: '航道测绘' },
  { value: 'dredge', label: '航道疏浚' },
  { value: 'beacon', label: '航标养护' }
]
const ROLE_UNIT = { authority: 'HQ', branch: 'QZ', planner: 'QZ', dispatch: 'QZ', production: 'QZ', stats: 'HQ', crew: 'QZ' }
const newForm = reactive({
  cycle: 'year', name: '', unitId: 'QZ', from: null, to: null,
  parentCode: '', specialBasis: '', basis: '', professions: ['survey'], segs: ['HN-A01']
})
const parentOptions = computed(() => PLANS.filter((p) => p.status === 'approved' || p.status === 'issued'))

function cycleRange(cycle) {
  const y = new Date(TODAY).getFullYear()
  if (cycle === 'quarter') {
    const q = Math.floor(new Date(NOW).getMonth() / 3)
    return [new Date(y, q * 3, 1).getTime(), new Date(y, q * 3 + 3, 0).getTime()]
  }
  if (cycle === 'month') {
    const m = new Date(NOW).getMonth()
    return [new Date(y, m, 1).getTime(), new Date(y, m + 1, 0).getTime()]
  }
  return [new Date(y, 0, 1).getTime(), new Date(y, 11, 31).getTime()]
}
function suggestName(cycle) {
  const y = new Date(TODAY).getFullYear()
  if (cycle === 'quarter') return y + ' 年第 ' + (Math.floor(new Date(NOW).getMonth() / 3) + 1) + ' 季度航道养护计划'
  if (cycle === 'month') return y + ' 年 ' + (new Date(NOW).getMonth() + 1) + ' 月航道养护计划'
  if (cycle === 'special') return y + ' 年航道养护专项计划'
  return y + ' 年度航道养护计划'
}
function onCycleChange(v) {
  const r = cycleRange(v)
  newForm.from = r[0]
  newForm.to = r[1]
  if (!newForm.name || newForm.name === suggestName('year') || newForm.name.indexOf('养护计划') > 0) newForm.name = suggestName(v)
}
function newPlan() {
  if (!can('plan.create')) { ElMessage.warning('当前角色无新建计划权限（需港航管理局·航道业务技术）'); return }
  newForm.unitId = ROLE_UNIT[permState.role] || 'QZ'
  newForm.professions = ['survey']
  newForm.segs = ['HN-A01']
  newForm.parentCode = ''
  newForm.specialBasis = ''
  newForm.basis = ''
  newForm.cycle = 'year'
  const r = cycleRange('year')
  newForm.from = r[0]
  newForm.to = r[1]
  newForm.name = suggestName('year')
  newOpen.value = true
}
function confirmNew() {
  const f = newForm
  if (!f.name.trim()) { ElMessage.warning('请填写计划名称'); return }
  if (!f.from || !f.to) { ElMessage.warning('请填写起止日期'); return }
  if (f.cycle === 'special' && !f.specialBasis.trim()) { ElMessage.warning('专项计划必须填写专项依据（批复文号 / 任务来源）'); return }
  if (!f.segs.length) { ElMessage.warning('至少选择一个涉及航段'); return }
  const now = Date.now()
  const parent = f.parentCode ? PLANS.find((p) => p.code === f.parentCode) : null
  const details = f.segs.map((code) => {
    const s = SEGMENTS.find((x) => x.code === code) || SEGMENTS[0]
    return {
      seg: s.code, segName: s.name, mileage: s.from + '–' + s.to, length: s.length,
      depth: s.depth, width: s.width, radius: s.radius, ensure: s.ensure, datum: s.datum,
      unit: 'm', start: f.from, end: f.to,
      months: Array.from({ length: 12 }, () => ({ v: null, note: '待填' }))
    }
  })
  const plan = reactive({
    id: 'PL-DRAFT-' + now, code: 'HN-YH-2026-D' + String(PLANS.length + 1).padStart(3, '0'),
    name: f.name.trim(), cycle: f.cycle, version: 'v0.1', status: 'draft', unitId: f.unitId,
    from: f.from, to: f.to, createdAt: now, createdBy: roleLabel(),
    submittedAt: null, approvedAt: null, issuedAt: null,
    parentCode: parent ? parent.code : '', parentVersion: parent ? parent.version : '',
    basis: f.cycle === 'special' ? f.specialBasis : (f.basis || (parent ? '依据 ' + parent.code + ' v' + parent.version : '')),
    scope: f.cycle === 'special' ? f.specialBasis : '',
    remark: '新建草稿：请补齐分月水深、专业明细与水位基准后再提交。',
    segCodes: f.segs.slice(),
    details,
    survey: f.professions.indexOf('survey') >= 0 ? [{
      content: '航道多波束全覆盖测深', scale: '1:2000', times: 1,
      when: fmtDate(f.from) + ' 至 ' + fmtDate(f.to), workload: 0
    }] : [],
    dredge: f.professions.indexOf('dredge') >= 0 ? [{ part: '（待填施工部位）', bed: '淤泥', volume: 0, vessel: '', duration: '' }] : [],
    beacon: f.professions.indexOf('beacon') >= 0 ? [{ beacon: '', work: '', at: '' }] : [],
    resources: [], attachments: [],
    versionHistory: [{ version: 'v0.1', at: now, by: roleLabel(), note: '新建草稿（' + dictOf('cycle', f.cycle).label + '）' }]
  })
  savePlan(plan)
  tree.value = planTree()
  current.value = plan
  tab.value = 'basic'
  newOpen.value = false
  ElMessage.success('已创建草稿 ' + plan.code + '（周期 ' + dictOf('cycle', plan.cycle).label + '，责任单位 ' + unitName(plan.unitId) + '）')
}

// 调整上级目标：只登记依据与申请人，不改上级计划本身；按权限区分「可提交」与「提请上级」
function applyAdjust() {
  if (!current.value) return
  if (!adjustBasis.value.trim()) { ElMessage.warning('请先填写调整依据'); return }
  if (!can('plan.adjust')) {
    ElMessage.warning('当前角色无调整上级目标权限，已提示提请上级计划管理人员处理')
    return
  }
  current.value.adjustApply = {
    at: Date.now(),
    by: roleLabel(),
    basis: adjustBasis.value.trim(),
    status: '待上级批复',
    affects: (current.value.details || []).map((d) => d.seg).join('、')
  }
  ElMessage.success('已登记调整依据，状态：待上级批复（上级计划当前值未被修改）')
}

function copyAsNew(row) {
  const copy = copyPlan(row)
  if (!copy) return
  savePlan(copy)
  tree.value = planTree()
  current.value = planById(copy.id)
  ElMessageBox.alert('已复制为 ' + copy.code + '（v0.1）。审批与执行记录已清空，请复核计划日期、工程量与水位基准后再提交。', '复制历史计划', { confirmButtonText: '知道了' })
}

function saveDraft() {
  if (!current.value) return
  current.value.updatedAt = Date.now()
  lastSavedAt.value = Date.now()
  savePlan(current.value)
  tree.value = planTree()
  ElMessage.success('草稿已保存（仅本地演示数据）')
}

function runCheck() {
  if (!current.value) return
  checkResult.value = checkPlan(current.value)
  checkOpen.value = true
}
function itemState(key) {
  const hit = checkResult.value.findings.filter((f) => f.key === key)
  if (!hit.length) return 'pass'
  return hit.some((f) => f.level === 'block') ? 'block' : 'warn'
}
function itemText(key) {
  const hit = checkResult.value.findings.filter((f) => f.key === key)
  if (!hit.length) return '通过'
  return hit.length + ' 条问题'
}
function locate(f) {
  const t = f.targets && f.targets[0]
  if (!t) return
  hlSeg.value = t.seg
  if (t.month !== null && t.month !== undefined) hlMonth.value = t.month
  checkOpen.value = false
  tab.value = 'detail'
  const seg = SEGMENTS.find((s) => s.code === t.seg)
  if (seg) focusPoint.value = { lat: seg.path[0][1], lng: seg.path[0][0], zoom: 12, nonce: Date.now() }
}
function afterCheckSubmit() {
  if (checkResult.value.counts.block) return
  checkOpen.value = false
  doSubmit()
}
function submitPlanNow() {
  if (!current.value) return
  const r = checkPlan(current.value)
  if (!r.ok) {
    checkResult.value = r
    checkOpen.value = true
    ElMessage.warning('检查计划未通过，请先处理阻断项（提示项可确认后提交）')
    return
  }
  ElMessageBox.confirm('提交后将固定当前版本快照并进入审批流程，期间不可再改明细。是否提交？', '提交上报', { type: 'warning' })
    .then(doSubmit)
    .catch(() => {})
}
function doSubmit() {
  const plan = submitPlan(current.value)
  savePlan(plan)
  tree.value = planTree()
  ElMessage.success('已提交上报：' + plan.code + ' ' + plan.version + '，快照已固定')
  router.push({ path: '/channel-plan/approval', query: { plan: plan.code, scope: 'todo' } })
}
</script>

<style scoped>
.crumb { margin-bottom: 8px; }
.page-head { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 12px; }
.page-head h3 { margin: 0 0 4px; font-size: 19px; color: #1845a0; }
.page-head .sub { margin: 0; max-width: 900px; font-size: 12px; line-height: 1.7; color: #6b7c93; }
.head-actions { display: flex; gap: 8px; align-items: center; flex: none; }
.filter-panel :deep(.el-form-item) { margin-bottom: 6px; }
.filter-meta { display: flex; gap: 14px; font-size: 12px; color: #5b6b80; padding-top: 2px; }
.panel-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; }
.head-tags { display: flex; gap: 6px; align-items: center; }
.small { font-size: 11px; }
.tree-panel { min-height: 520px; }
.tree-hint { font-size: 11px; margin: 4px 0 8px; line-height: 1.6; }
.tree-node { display: flex; align-items: center; gap: 6px; }
.tree-count { transform: scale(0.86); }
.list-panel { margin-bottom: 12px; }
.editor-panel { padding-bottom: 0; }
.basic-form { margin-top: 4px; }
.version-strip { border-top: 1px dashed #e8eef7; margin-top: 6px; padding-top: 8px; }
.mini-timeline { padding-left: 4px; margin-top: 6px; }
.v-tag { font-weight: 600; color: #1845a0; margin-right: 6px; }
.detail-grid { display: flex; gap: 14px; }
.detail-main { flex: 1; min-width: 0; }
.detail-table-scroll { width: 100%; overflow-x: auto; }
.detail-map { width: 280px; flex: none; }
.sub-title { font-size: 13px; font-weight: 600; color: #1845a0; margin: 10px 0 6px; }
.month-title { display: flex; justify-content: space-between; align-items: baseline; }
.month-scroll { overflow-x: auto; border: 1px solid #e8eef7; border-radius: 4px; }
.month-grid { display: grid; grid-template-columns: 92px repeat(12, 86px); min-width: 1124px; }
.month-grid .mh { background: #f5f9ff; font-size: 12px; color: #5b6b80; padding: 6px 8px; border-bottom: 1px solid #e8eef7; text-align: center; }
.month-grid .cell-name { background: #fbfdff; font-size: 12px; color: #24384f; padding: 6px 8px; border-bottom: 1px solid #f2f6fc; border-right: 1px solid #f2f6fc; }
.mcell { padding: 5px 4px; border-bottom: 1px solid #f2f6fc; border-right: 1px solid #f7f9fd; text-align: center; }
.mcell .note { font-size: 11px; color: #a5b2c5; border-bottom: 1px dashed #d7e0ec; cursor: help; }
.mcell.empty { background: #fcfdff; }
.mcell.hl { background: #eaf2ff; }
.cell-name.hl { background: #eaf2ff; color: #006fff; font-weight: 600; }
.is-missing :deep(.el-input__inner) { border-color: #f56c6c; }
.prof-tabs { margin-top: -4px; }
.map-tip { line-height: 1.6; margin-top: 6px; }
.edit-tabs :deep(.el-tabs__content) { padding-bottom: 62px; }
.editor-foot { position: sticky; bottom: 0; z-index: 5; display: flex; justify-content: space-between; align-items: center; gap: 10px; padding: 10px 0; background: #fff; border-top: 1px solid #e8eef7; }
.foot-actions { display: flex; gap: 8px; }
.empty-panel { min-height: 320px; display: flex; align-items: center; justify-content: center; }
.check-items { display: grid; grid-template-columns: repeat(5, 1fr); gap: 8px; }
.check-item { border: 1px solid #e8eef7; border-radius: 4px; padding: 8px; font-size: 12px; }
.check-item .ci-name { font-weight: 600; color: #24384f; margin-bottom: 2px; }
.check-item .ci-state { margin-top: 6px; font-weight: 600; }
.check-item.pass .ci-state { color: #01b27b; }
.check-item.warn { border-color: #fdf1d2; background: #fffdf6; }
.check-item.warn .ci-state { color: #d79a12; }
.check-item.block { border-color: #fde2e2; background: #fff8f8; }
.check-item.block .ci-state { color: #f56c6c; }
.prof-check :deep(.el-checkbox) { margin-right: 12px; }
.adjust-box { display: flex; flex-direction: column; gap: 8px; }
.adjust-row { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.finding-list { max-height: 300px; overflow-y: auto; }
.finding { display: flex; align-items: center; gap: 8px; padding: 7px 8px; border-bottom: 1px dashed #f0f4fa; font-size: 12px; cursor: pointer; }
.finding:hover { background: #f7faff; }
.finding .f-text { flex: 1; color: #24384f; }
.finding .f-locate { color: #006fff; }
.ok-box { display: flex; align-items: center; gap: 6px; color: #01b27b; font-size: 13px; padding: 10px 0; }
:deep(.row-hl) { background: #eaf2ff !important; }
</style>
