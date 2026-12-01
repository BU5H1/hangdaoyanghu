<template>
  <div class="sw-page">
    <el-breadcrumb separator="›" class="sw-crumb">
      <el-breadcrumb-item>航道养护尺度动态管理</el-breadcrumb-item>
      <el-breadcrumb-item>航道养护尺度预警管理</el-breadcrumb-item>
      <el-breadcrumb-item>航道基础属性库</el-breadcrumb-item>
    </el-breadcrumb>

    <div class="sw-head">
      <div>
        <h1>航道基础属性库</h1>
        <div class="sub">按区域—航道—航段登记基础属性、尺度与来源资料；现行记录只读，修改须复制为草稿，确认发布后才参与预警与统计，支持按日期回看历史状态</div>
      </div>
      <div class="sp"></div>
      <div class="sw-actions">
        <el-select v-model="role" size="default" style="width: 150px" @change="onRole">
          <el-option v-for="r in ROLES" :key="r.value" :label="r.label" :value="r.value" />
        </el-select>
        <el-tag type="info" effect="plain">{{ SAMPLE_TAG }}</el-tag>
        <el-button size="default" :icon="Download" @click="exportCsv">导出台账</el-button>
        <el-button size="default" :icon="EditPen" :disabled="!selectedRow || !selectedRow.draft || !roleCfg.canEdit" @click="openEditDraft">编辑草稿</el-button>
        <el-button size="default" type="primary" :icon="Plus" :disabled="!roleCfg.canEdit" @click="openCreate">新增航段</el-button>
      </div>
    </div>

    <div class="sw-kpis">
      <div class="sw-kpi info">
        <div class="k">航段记录</div>
        <div class="v">{{ kpi.total }}<small>个</small></div>
        <div class="f">覆盖 {{ kpi.channels }} 条航道 · {{ kpi.areas }} 个区域</div>
      </div>
      <div class="sw-kpi ok">
        <div class="k">现行版本</div>
        <div class="v">{{ kpi.effective }}<small>个</small></div>
        <div class="f">参与预警与统计计算</div>
      </div>
      <div class="sw-kpi warn">
        <div class="k">草稿 / 待发布</div>
        <div class="v">{{ kpi.draft }}<small>个</small></div>
        <div class="f">草稿不参与计算</div>
      </div>
      <div class="sw-kpi warn">
        <div class="k">60 天内到期</div>
        <div class="v">{{ kpi.expiring }}<small>个</small></div>
        <div class="f">到期前须完成复核发布</div>
      </div>
      <div class="sw-kpi bad">
        <div class="k">缺少几何</div>
        <div class="v">{{ kpi.noGeo }}<small>个</small></div>
        <div class="f">仅保留台账与资料链接</div>
      </div>
      <div class="sw-kpi info">
        <div class="k">属性完整率</div>
        <div class="v">{{ kpi.completeness }}<small>%</small></div>
        <div class="f">现行版本 + 几何 + 来源资料齐全</div>
      </div>
    </div>

    <div class="sw-filter">
      <el-select v-model="fArea" placeholder="区域" clearable size="default" style="width: 140px">
        <el-option v-for="a in AREAS" :key="a.id" :label="a.name" :value="a.id" />
      </el-select>
      <el-select v-model="fUnit" placeholder="管理单位" clearable size="default" style="width: 180px">
        <el-option v-for="u in UNITS" :key="u.id" :label="u.name" :value="u.id" />
      </el-select>
      <el-select v-model="fLevel" placeholder="等级" clearable size="default" style="width: 100px">
        <el-option label="Ⅰ级" value="Ⅰ级" />
        <el-option label="Ⅱ级" value="Ⅱ级" />
      </el-select>
      <el-select v-model="fStatus" placeholder="版本状态" clearable size="default" style="width: 130px">
        <el-option label="现行记录" value="effective" />
        <el-option label="有草稿" value="draft" />
        <el-option label="已停用" value="disabled" />
        <el-option label="全部状态" value="all" />
      </el-select>
      <el-input v-model="fKeyword" placeholder="编码或名称" clearable size="default" style="width: 180px" />
      <el-checkbox v-model="fExpiring">仅看到期</el-checkbox>
      <el-checkbox v-model="fNoGeo">仅看缺几何</el-checkbox>
      <el-button size="default" text @click="resetFilter">重置</el-button>
      <div class="grow"></div>
      <span class="sw-sub">本辖区共 {{ rows.length }} 个航段</span>
    </div>

    <div class="sw-attr-grid">
      <div class="sw-panel">
        <div class="sw-panel-head">
          <span class="t">航道 / 航段</span>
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
          @node-click="onNodeClick"
        >
          <template #default="{ data }">
            <span class="sw-seg-name">{{ data.name }}<span v-if="data.code" class="sw-seg-code">{{ data.code }}</span></span>
          </template>
        </el-tree>
        <div class="sw-note" style="margin-top: 8px">
          区域 / 航道节点只做筛选；点击航段在中间台账定位，并在右侧预览起终点与范围。
        </div>
      </div>

      <div class="sw-panel">
        <div class="sw-panel-head">
          <span class="t">属性台账</span>
          <el-tag v-if="scopeName" size="small" closable @close="clearScope">已筛选：{{ scopeName }}</el-tag>
          <span class="sp"></span>
          <span class="hint">默认显示现行记录，点击行定位航段</span>
        </div>
        <el-table
          :data="rows"
          border
          size="default"
          highlight-current-row
          :current-row-key="selectedId"
          row-key="id"
          style="width: 100%"
          @row-click="onRowClick"
        >
          <el-table-column prop="name" label="航段" min-width="185">
            <template #default="{ row }">
              <div class="sw-strong">{{ row.name }}</div>
              <div class="sw-sub">{{ row.code }} · {{ channelName(row.channelId) }}</div>
            </template>
          </el-table-column>
          <el-table-column label="起止里程" width="150">
            <template #default="{ row }">
              <div class="sw-num">K{{ row.startKm.toFixed(3) }}–K{{ row.endKm.toFixed(3) }}</div>
              <div class="sw-sub">{{ (row.endKm - row.startKm).toFixed(1) }} km · {{ row.level }}</div>
            </template>
          </el-table-column>
          <el-table-column label="设计 / 维护尺度摘要" min-width="200">
            <template #default="{ row }">
              <div class="sw-sub">设计：水深 {{ num(row.designBrief.waterDepth, 1) }} m · 宽 {{ num(row.designBrief.width, 0) }} m</div>
              <div class="sw-num">维护：水深 {{ num(row.maintainBrief.waterDepth, 1) }} m · 宽 {{ num(row.maintainBrief.width, 0) }} m</div>
            </template>
          </el-table-column>
          <el-table-column label="版本与有效期" min-width="170">
            <template #default="{ row }">
              <div>
                <el-tag size="small" :type="tagType(dictTone('versionStatus', row.current ? 'effective' : 'draft'))" effect="plain">
                  {{ row.current ? '现行' : '待发布' }}
                </el-tag>
                <span class="sw-num" style="margin-left: 4px">{{ row.current ? row.current.version : (row.draft ? row.draft.version : '无') }}</span>
              </div>
              <div class="sw-sub" style="font-size: 11px">至 {{ row.validTo }}</div>
              <el-tag v-if="row.expired" size="small" type="danger" effect="plain">已过期</el-tag>
              <el-tag v-else-if="row.expiring" size="small" type="warning" effect="plain">剩 {{ row.daysLeft }} 天</el-tag>
              <span v-else-if="!row.hasGeo" class="sw-sub">缺几何</span>
              <div v-if="row.draft && row.current" class="sw-sub" style="font-size: 11px">草稿 {{ row.draft.version }}</div>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="86" align="right">
            <template #default="{ row }">
              <el-button link type="primary" size="small" @click.stop="openDetail(row)">详情</el-button>
            </template>
          </el-table-column>
        </el-table>
        <div v-if="!rows.length" class="sw-empty">没有匹配的航段，请调整筛选条件或切换版本状态</div>
        <div class="sw-note" style="margin-top: 8px">
          数据口径：设计值来自设计文件，维护值为现行养护尺度标准；两者不得在预警判定中互相替代。
        </div>
      </div>

      <div class="sw-panel sw-map-side">
        <div class="sw-panel-head">
          <span class="t">航段位置预览</span>
          <span class="sp"></span>
          <el-tag v-if="selectedSeg" size="small" type="info" effect="plain">已选</el-tag>
        </div>
        <div v-if="selectedSeg && selectedSeg.geoPath" class="sw-map" style="height: 280px">
          <SurveyMap
            :areas="previewAreas"
            :markers="previewMarkers"
            height="280px"
            :fit="true"
            :zoom="12"
            :legend="previewLegend"
          />
        </div>
        <div v-else class="sw-map empty" style="height: 280px">
          <div>
            <div class="sw-strong">缺少可用几何</div>
            <div class="sw-note" style="margin-top: 4px">该航段未登记中心线，无法在地图定位；列表、版本与资料链接不受影响。</div>
            <a class="sw-link" href="#/onemap">到「航道一张图」维护几何</a>
          </div>
        </div>
        <template v-if="selectedSeg">
          <div class="sw-preview-info">
            <div class="sw-strong">{{ selectedSeg.name }}</div>
            <div class="sw-sub">{{ selectedSeg.code }} · {{ channelName(selectedSeg.channelId) }}</div>
            <div class="sw-kv-line"><span>起止里程</span><b>K{{ selectedSeg.startKm.toFixed(3) }}–K{{ selectedSeg.endKm.toFixed(3) }}</b></div>
            <div class="sw-kv-line"><span>范围长度</span><b>{{ (selectedSeg.endKm - selectedSeg.startKm).toFixed(2) }} km</b></div>
            <div class="sw-kv-line"><span>现行版本</span><b>{{ selectedCurrent ? selectedCurrent.version : '无' }}</b></div>
            <div class="sw-kv-line"><span>依据文号</span><b>{{ selectedSeg.basisNo || '—' }}</b></div>
            <div class="sw-kv-line"><span>有效期</span><b>{{ selectedSeg.validFrom }} 至 {{ selectedSeg.validTo }}</b></div>
            <div class="sw-kv-line"><span>资料维护</span><b>{{ selectedExtras.sourceUnit || '—' }}</b></div>
          </div>
          <div class="sw-actions" style="margin-top: 8px">
            <el-button size="small" @click="openDetail(selectedSeg)">查看详情</el-button>
            <el-button size="small" @click="openDetail(selectedSeg, 'files')">资料链接</el-button>
            <a class="sw-link" href="#/onemap" style="margin-left: auto">航道一张图</a>
          </div>
        </template>
      </div>
    </div>

    <!-- 航段详情 -->
    <el-drawer v-model="detailVisible" :size="'980px'" :with-header="false" destroy-on-close>
      <div v-if="detailSeg" style="padding: 4px 6px 20px">
        <div class="sw-head" style="margin-bottom: 8px">
          <div>
            <h1 style="font-size: 18px">{{ detailSeg.name }}</h1>
            <div class="sub">{{ detailSeg.code }} · {{ areaName(detailSeg.areaId) }} · {{ channelName(detailSeg.channelId) }} · {{ unitName(detailSeg.unitId) }}</div>
            <div class="sw-tag-row">
              <el-tag size="small" :type="tagType(dictTone('versionStatus', detailStatus))" effect="plain">{{ dictLabel('versionStatus', detailStatus) }}</el-tag>
              <el-tag size="small" type="info" effect="plain">版本 {{ detailViewVersion ? detailViewVersion.version : '无现行版本' }}</el-tag>
              <el-tag size="small" type="info" effect="plain">来源 {{ detailExtras.sourceKind }} · {{ detailExtras.sourceUnit }}</el-tag>
            </div>
          </div>
          <div class="sp"></div>
          <div class="sw-review">
            <span class="sw-sub">按日期回看</span>
            <el-date-picker v-model="reviewDate" type="date" value-format="YYYY-MM-DD" placeholder="选择日期" size="small" clearable style="width: 140px" />
            <el-tag v-if="reviewDate" size="small" type="warning" effect="plain">回看模式</el-tag>
          </div>
        </div>

        <div v-if="detailDraft" class="sw-banner warn">
          <span class="ico">草稿</span>
          <div>
            存在草稿版本 {{ detailDraft.version }}（{{ fmtDateTime(detailDraft.updatedAt) }} 由 {{ detailDraft.updatedBy }} 修改），
            草稿不参与预警计算；确认前请完成依据核对与审核。
          </div>
        </div>
        <div v-if="!detailSeg.geoPath" class="sw-banner warn">
          <span class="ico">降级</span>
          <div>该航段缺少几何数据，地图与断面定位不可用；仅保留台账、版本与资料链接，几何以「航道一张图」为准。</div>
        </div>
        <div v-if="reviewDate" class="sw-banner info">
          <span class="ico">回看</span>
          <div v-if="detailViewVersion">
            按 {{ reviewDate }} 回看：采用 {{ detailViewVersion.version }}（{{ detailViewVersion.effectiveFrom }} 至 {{ detailViewVersion.effectiveTo }}），属性与尺度按该版本展示；历史判定仍按当时版本追溯。
          </div>
          <div v-else>按 {{ reviewDate }} 回看：该航段当时没有生效版本，展示为空；历史判定不受影响。</div>
        </div>

        <el-tabs v-model="detailTab" class="sw-detail-tabs">
          <el-tab-pane label="属性" name="attr">
            <div class="sw-drawer-sec">
              <div class="st">基础属性</div>
              <el-descriptions :column="3" border size="small">
                <el-descriptions-item label="航段编码">{{ detailSeg.code }}</el-descriptions-item>
                <el-descriptions-item label="名称">{{ detailSeg.name }}</el-descriptions-item>
                <el-descriptions-item label="等级">{{ detailSeg.level }}</el-descriptions-item>
                <el-descriptions-item label="管理单位">{{ unitName(detailSeg.unitId) }}</el-descriptions-item>
                <el-descriptions-item label="区域 / 航道">{{ areaName(detailSeg.areaId) }} / {{ channelName(detailSeg.channelId) }}</el-descriptions-item>
                <el-descriptions-item label="起止里程">K{{ detailSeg.startKm.toFixed(3) }}–K{{ detailSeg.endKm.toFixed(3) }}</el-descriptions-item>
                <el-descriptions-item label="水位基准">{{ detailExtras.waterDatum }}</el-descriptions-item>
                <el-descriptions-item label="深度基准">{{ detailViewVersion ? detailViewVersion.datum : '—' }}</el-descriptions-item>
                <el-descriptions-item label="坐标系">{{ detailExtras.coordSystem }}</el-descriptions-item>
                <el-descriptions-item label="来源类型">{{ detailExtras.sourceKind }}</el-descriptions-item>
                <el-descriptions-item label="资料维护单位">{{ detailExtras.sourceUnit }}</el-descriptions-item>
                <el-descriptions-item label="来源说明">{{ detailExtras.sourceRef }}</el-descriptions-item>
                <el-descriptions-item label="依据文号">{{ detailViewVersion ? detailViewVersion.basisNo : (detailSeg.basisNo || '—') }}</el-descriptions-item>
                <el-descriptions-item label="依据名称" :span="2">{{ detailViewVersion ? detailViewVersion.basisTitle : '—' }}</el-descriptions-item>
                <el-descriptions-item label="版本状态">{{ detailViewVersion ? dictLabel('versionStatus', detailViewVersion.status) : '无' }}</el-descriptions-item>
                <el-descriptions-item label="生效日期">{{ detailViewVersion ? detailViewVersion.effectiveFrom : '—' }}</el-descriptions-item>
                <el-descriptions-item label="失效日期">{{ detailViewVersion ? detailViewVersion.effectiveTo : '—' }}</el-descriptions-item>
              </el-descriptions>
              <div class="sw-note" style="margin-top: 6px">
                来源字段按确认的权属维护：{{ canEditSource ? '当前角色可修改来源资料' : '当前角色无修改权限，资料维护单位为 ' + detailExtras.sourceUnit }}。
              </div>
            </div>

            <div class="sw-drawer-sec">
              <div class="st">尺度与条件（{{ detailViewVersion ? detailViewVersion.version : '无版本' }}）</div>
              <el-table :data="detailScaleRows" border size="small" v-if="detailViewVersion">
                <el-table-column prop="typeLabel" label="尺度类型" width="110" />
                <el-table-column label="维护值" width="100" align="right">
                  <template #default="{ row }">{{ row.value }} {{ row.unit }}</template>
                </el-table-column>
                <el-table-column label="设计值" width="100" align="right">
                  <template #default="{ row }">{{ row.design }} {{ row.unit }}</template>
                </el-table-column>
                <el-table-column prop="unit" label="单位" width="70" />
                <el-table-column prop="datum" label="基准" width="130" />
                <el-table-column label="有效时段" min-width="170">
                  <template #default="{ row }">{{ row.periodFrom }} 至 {{ row.periodTo }}</template>
                </el-table-column>
                <el-table-column prop="basisNo" label="依据" min-width="140" />
              </el-table>
              <div v-else class="sw-note">该航段在此日期没有生效版本，预警计算将标记为待判定。</div>
            </div>

            <div class="sw-drawer-sec">
              <div class="st">版本历史</div>
              <el-table :data="detailVersions" border size="small" @row-click="openCompare">
                <el-table-column prop="version" label="版本" width="90" />
                <el-table-column label="状态" width="90">
                  <template #default="{ row }">
                    <el-tag size="small" :type="tagType(dictTone('versionStatus', row.status))" effect="plain">{{ dictLabel('versionStatus', row.status) }}</el-tag>
                  </template>
                </el-table-column>
                <el-table-column label="有效期" min-width="170">
                  <template #default="{ row }">{{ row.effectiveFrom }} 至 {{ row.effectiveTo }}</template>
                </el-table-column>
                <el-table-column prop="basisNo" label="依据文号" min-width="150" />
                <el-table-column label="最后更新" min-width="140">
                  <template #default="{ row }">{{ fmtDateTime(row.updatedAt) }} {{ row.updatedBy }}</template>
                </el-table-column>
                <el-table-column label="操作" width="100" align="right">
                  <template #default="{ row }">
                    <el-button link type="primary" size="small" @click.stop="openCompare(row)">对比</el-button>
                  </template>
                </el-table-column>
              </el-table>
              <div class="sw-note" style="margin-top: 6px">点击任一行进入「版本对比」；现行版本内容只读，修改请复制为草稿。</div>
            </div>

            <div class="sw-drawer-sec">
              <div class="st">航段位置</div>
              <div v-if="detailSeg.geoPath" class="sw-map" style="height: 230px">
                <SurveyMap :areas="detailAreas" :markers="detailMarkers" height="230px" :fit="false" :zoom="12" :center="detailCenter" />
              </div>
              <div v-else class="sw-banner warn" style="margin-bottom: 0">
                <span class="ico">缺几何</span>
                <div>该航段尚未登记中心线坐标，地图不可用；列表、版本与资料不受影响。</div>
              </div>
            </div>

            <div class="sw-drawer-sec">
              <div class="st">操作记录（只追加，不可编辑）</div>
              <div class="sw-timeline">
                <div v-for="l in detailLogs" :key="l.id" class="sw-tl-item done">
                  <div class="h"><b>{{ l.user }}</b> {{ l.action }} · {{ l.target }}</div>
                  <div class="n">{{ l.detail }}</div>
                  <div class="t">{{ fmtDateTime(l.at) }}</div>
                </div>
                <div v-if="!detailLogs.length" class="sw-note">暂无操作记录</div>
              </div>
            </div>
          </el-tab-pane>

          <el-tab-pane label="依据附件" name="files">
            <div class="sw-drawer-sec">
              <div class="st">依据资料</div>
              <div v-if="detailFiles.length">
                <div v-for="f in detailFiles" :key="f.id" class="sw-check">
                  <span class="nm" style="width: 70px">{{ f.type }}</span>
                  <span class="std">
                    <a href="#" @click.prevent="onDownload(f)" style="color: #006fff">{{ f.name }}</a>
                    <span class="sw-sub"> · {{ f.size }} · {{ fmtDate(f.at) }} · {{ f.by }}</span>
                  </span>
                  <span class="st"><el-tag size="small" type="info" effect="plain">已归档</el-tag></span>
                </div>
              </div>
              <div v-else class="sw-note">尚未上传依据资料；发布版本前须至少上传批复文件或测量报告。</div>
              <div class="sw-actions" style="margin-top: 8px">
                <el-button size="small" :disabled="!roleCfg.canEdit" @click="openUpload">上传资料</el-button>
                <span class="sw-note">演示环境只登记条目，不保存真实文件。</span>
              </div>
            </div>
            <div class="sw-drawer-sec">
              <div class="st">外部引用（按权属在来源系统维护）</div>
              <div v-for="r in EXTERNAL_REFS" :key="r.id" class="sw-check">
                <span class="nm" style="width: 70px">{{ r.kind }}</span>
                <span class="std">{{ r.name }}<span class="sw-sub"> · {{ r.target }} · {{ r.note }}</span></span>
                <span class="st"><el-tag size="small" type="info" effect="plain">只读</el-tag></span>
              </div>
            </div>
          </el-tab-pane>

          <el-tab-pane label="版本对比" name="compare">
            <div class="sw-drawer-sec">
              <div class="sw-filter" style="box-shadow: none; padding: 0 0 8px; margin-bottom: 8px">
                <span class="sw-sub">基准版本</span>
                <el-select v-model="compareA" size="small" style="width: 130px">
                  <el-option v-for="v in detailVersions" :key="v.id" :label="v.version" :value="v.id" />
                </el-select>
                <span class="sw-sub">对比版本</span>
                <el-select v-model="compareB" size="small" style="width: 130px">
                  <el-option v-for="v in detailVersions" :key="v.id" :label="v.version" :value="v.id" />
                </el-select>
                <span class="sp" style="flex: 1"></span>
                <el-tag v-if="diffRows.length" size="small" type="warning" effect="plain">{{ diffRows.length }} 处差异</el-tag>
                <el-tag v-else-if="compareA && compareB" size="small" type="success" effect="plain">内容一致</el-tag>
              </div>
              <el-descriptions :column="2" border size="small" style="margin-bottom: 8px">
                <el-descriptions-item label="空间范围">K{{ detailSeg.startKm.toFixed(3) }}–K{{ detailSeg.endKm.toFixed(3) }}（{{ (detailSeg.endKm - detailSeg.startKm).toFixed(2) }} km）</el-descriptions-item>
                <el-descriptions-item label="差异范围">{{ diffSpaceText }}</el-descriptions-item>
                <el-descriptions-item label="生效日">{{ compareAFrom }} 至 {{ compareATo }}</el-descriptions-item>
                <el-descriptions-item label="对比生效日">{{ compareBFrom }} 至 {{ compareBTo }}</el-descriptions-item>
              </el-descriptions>
              <el-table :data="diffRows" border size="small" max-height="380">
                <el-table-column prop="group" label="分组" width="100" />
                <el-table-column prop="field" label="字段" width="130" />
                <el-table-column label="基准值" min-width="170">
                  <template #default="{ row }">{{ row.from }}</template>
                </el-table-column>
                <el-table-column label="对比值" min-width="170">
                  <template #default="{ row }">
                    <span :style="{ color: row.changed ? '#c0392b' : '#1f2d3d', fontWeight: row.changed ? 700 : 400 }">{{ row.to }}</span>
                  </template>
                </el-table-column>
              </el-table>
              <div class="sw-note">差异展示字段级前后值、空间范围与生效日；发布后旧版本自动失效，历史判定仍按当时版本追溯。</div>
            </div>
          </el-tab-pane>

          <el-tab-pane label="被引用记录" name="refs">
            <div class="sw-drawer-sec">
              <div class="st">被引用记录（停用或替换前须核对）</div>
              <el-table :data="detailRefs" border size="small">
                <el-table-column prop="type" label="类型" width="110" />
                <el-table-column prop="id" label="编号" width="150" />
                <el-table-column prop="name" label="名称 / 摘要" min-width="200" />
                <el-table-column prop="impact" label="影响说明" min-width="220" />
              </el-table>
              <div v-if="!detailRefs.length" class="sw-note">暂无引用记录。</div>
              <div class="sw-note" style="margin-top: 6px">停用或替换前须确认受影响预警规则、统计与计划；历史预警与统计结果不回溯改写。</div>
            </div>
          </el-tab-pane>
        </el-tabs>

        <div class="sw-actions" style="margin-top: 6px">
          <el-button v-if="!detailDraft" type="primary" :disabled="!detailCur || !roleCfg.canEdit || !!reviewDate" @click="copyDraft(detailSeg)">复制为新版本</el-button>
          <el-button v-else type="primary" :disabled="!roleCfg.canEdit" @click="openEditDraft">编辑草稿</el-button>
          <el-button :disabled="!detailDraft || !roleCfg.canPublish" @click="openPublish">发布草稿</el-button>
          <el-button :disabled="!roleCfg.canEdit" @click="openUpload">上传资料</el-button>
          <el-button type="danger" plain :disabled="!detailCur || !roleCfg.canEdit || !!reviewDate" @click="openStop">停用航段</el-button>
          <div class="sp" style="flex: 1"></div>
          <span class="sw-note">草稿与发布均记录操作人、时间与前后值。</span>
        </div>
      </div>
    </el-drawer>

    <!-- 新增 / 编辑草稿 -->
    <el-dialog v-model="formVisible" :title="formMode === 'create' ? '新增航段' : '编辑草稿'" width="1000px" destroy-on-close top="4vh">
      <div v-if="formErrs.length" class="sw-banner bad" style="margin-bottom: 10px">
        <span class="ico">校验</span>
        <div>
          <div><b>{{ formErrs.length }} 处问题待修正</b>，修正后可保存草稿。</div>
          <div v-for="(e, i) in formErrs.slice(0, 5)" :key="i">{{ e.message }}</div>
          <div v-if="formErrs.length > 5" class="sw-sub">另有 {{ formErrs.length - 5 }} 处问题</div>
        </div>
      </div>
      <el-form label-width="108px" size="default">
        <div class="sw-drawer-sec" style="margin-top: 0">
          <div class="st">基本信息</div>
          <div class="sw-field-grid three">
            <el-form-item label="航段名称" required>
              <el-input v-model="form.name" placeholder="例如：新海港航道北段" />
            </el-form-item>
            <el-form-item label="航段编码" required>
              <el-input v-model="form.code" placeholder="HD-XH-001" />
            </el-form-item>
            <el-form-item label="管养单位" required>
              <el-select v-model="form.unitId" style="width: 100%">
                <el-option v-for="u in UNITS" :key="u.id" :label="u.name" :value="u.id" />
              </el-select>
            </el-form-item>
            <el-form-item label="所属航道">
              <el-select v-model="form.channelId" style="width: 100%">
                <el-option v-for="c in CHANNELS" :key="c.id" :label="c.name" :value="c.id" />
              </el-select>
            </el-form-item>
            <el-form-item label="区域">
              <el-select v-model="form.areaId" style="width: 100%">
                <el-option v-for="a in AREAS" :key="a.id" :label="a.name" :value="a.id" />
              </el-select>
            </el-form-item>
            <el-form-item label="航道等级">
              <el-select v-model="form.level" style="width: 100%">
                <el-option label="Ⅰ级" value="Ⅰ级" />
                <el-option label="Ⅱ级" value="Ⅱ级" />
              </el-select>
            </el-form-item>
          </div>
        </div>

        <div class="sw-drawer-sec">
          <div class="st">边界与里程</div>
          <div class="sw-field-grid three">
            <el-form-item label="起始里程" required>
              <el-input-number v-model="form.startKm" :min="0" :precision="3" :step="0.1" style="width: 100%" controls-position="right" />
            </el-form-item>
            <el-form-item label="终止里程" required>
              <el-input-number v-model="form.endKm" :min="0" :precision="3" :step="0.1" style="width: 100%" controls-position="right" />
            </el-form-item>
            <el-form-item label="水位基准" required>
              <el-select v-model="form.waterDatum" style="width: 100%">
                <el-option v-for="d in DATUMS" :key="d" :label="d" :value="d" />
              </el-select>
            </el-form-item>
            <el-form-item label="深度基准">
              <el-select v-model="form.datum" style="width: 100%">
                <el-option v-for="d in DATUMS" :key="d" :label="d" :value="d" />
              </el-select>
            </el-form-item>
            <el-form-item label="坐标系" required>
              <el-select v-model="form.coordSystem" style="width: 100%">
                <el-option v-for="c in COORDS" :key="c" :label="c" :value="c" />
              </el-select>
            </el-form-item>
            <el-form-item label="范围长度">
              <el-input :model-value="(form.endKm - form.startKm).toFixed(2) + ' km'" disabled />
            </el-form-item>
          </div>
        </div>

        <div class="sw-drawer-sec">
          <div class="st">尺度与条件</div>
          <el-table :data="formRows" border size="small" :row-class-name="scaleRowClass">
            <el-table-column label="尺度类型" width="130">
              <template #default="{ row }">
                <el-select v-model="row.key" size="small" style="width: 100%" @change="onScaleType(row)">
                  <el-option v-for="ind in INDICATORS" :key="ind.key" :label="ind.label" :value="ind.key" />
                </el-select>
              </template>
            </el-table-column>
            <el-table-column label="数值" width="120">
              <template #default="{ row }">
                <el-input-number v-model="row.value" :min="0" :precision="row.precision" :step="row.step" size="small" controls-position="right" style="width: 100%" />
              </template>
            </el-table-column>
            <el-table-column label="单位" width="85">
              <template #default="{ row }">
                <el-input v-model="row.unit" size="small" />
              </template>
            </el-table-column>
            <el-table-column label="基准" width="135">
              <template #default="{ row }">
                <el-select v-model="row.datum" size="small" style="width: 100%">
                  <el-option v-for="d in DATUMS" :key="d" :label="d" :value="d" />
                </el-select>
              </template>
            </el-table-column>
            <el-table-column label="有效时段" width="230">
              <template #default="{ row }">
                <div style="display: flex; gap: 4px">
                  <el-date-picker v-model="row.periodFrom" type="date" value-format="YYYY-MM-DD" size="small" style="width: 108px" />
                  <el-date-picker v-model="row.periodTo" type="date" value-format="YYYY-MM-DD" size="small" style="width: 108px" />
                </div>
              </template>
            </el-table-column>
            <el-table-column label="依据" min-width="130">
              <template #default="{ row }">
                <el-input v-model="row.basisNo" size="small" />
              </template>
            </el-table-column>
            <el-table-column label="校验" width="140">
              <template #default="{ $index }">
                <div v-if="scaleErr($index)" class="sw-err-text">{{ scaleErr($index) }}</div>
                <span v-else class="sw-sub">通过</span>
              </template>
            </el-table-column>
          </el-table>
          <div class="sw-note">合法尺度的类型可逐行选择；同类记录有效期不得重叠，单位须与尺度类型一致。维护值不得高于设计值。</div>
        </div>

        <div class="sw-drawer-sec">
          <div class="st">来源文件</div>
          <div class="sw-field-grid three">
            <el-form-item label="来源类型" required>
              <el-select v-model="form.sourceKind" style="width: 100%" :disabled="!canEditSource">
                <el-option v-for="k in SOURCE_KINDS" :key="k" :label="k" :value="k" />
              </el-select>
            </el-form-item>
            <el-form-item label="资料维护单位" required>
              <el-input v-model="form.sourceUnit" :disabled="!canEditSource" />
            </el-form-item>
            <el-form-item label="版本号" required>
              <el-input v-model="form.version" placeholder="V2027.1" />
            </el-form-item>
            <el-form-item label="依据文号" required>
              <el-input v-model="form.basisNo" placeholder="琼航养〔2027〕xx号" />
            </el-form-item>
            <el-form-item label="依据名称">
              <el-input v-model="form.basisTitle" />
            </el-form-item>
            <el-form-item label="生效日期" required>
              <el-date-picker v-model="form.effectiveFrom" type="date" value-format="YYYY-MM-DD" style="width: 100%" />
            </el-form-item>
            <el-form-item label="失效日期" required>
              <el-date-picker v-model="form.effectiveTo" type="date" value-format="YYYY-MM-DD" style="width: 100%" />
            </el-form-item>
            <el-form-item label="来源说明" required style="grid-column: span 2">
              <el-input v-model="form.sourceRef" placeholder="例如：设计文件总平面图（HD-XH-001）" />
            </el-form-item>
          </div>
          <el-form-item label="变更说明" required>
            <el-input v-model="form.changeLog" type="textarea" :rows="2" maxlength="200" show-word-limit placeholder="说明本次调整内容与依据，便于追溯" />
          </el-form-item>
          <div v-if="!canEditSource" class="sw-banner warn" style="margin-bottom: 0">
            <span class="ico">只读</span>
            <div>来源字段按确认的权属维护：当前角色无修改权限，资料维护单位为「{{ form.sourceUnit }}」。</div>
          </div>
        </div>
      </el-form>
      <template #footer>
        <el-button @click="formVisible = false">取消</el-button>
        <el-button type="primary" @click="saveForm">保存草稿</el-button>
      </template>
    </el-dialog>

    <!-- 发布草稿 -->
    <el-dialog v-model="publishVisible" title="发布尺度版本" width="620px">
      <div v-if="detailDraft">
        <div class="sw-banner warn">
          <span class="ico">影响</span>
          <div>发布后该航段预警判定立即改用 {{ detailDraft.version }} 的维护值；旧版本自动失效，历史预警仍按当时版本追溯。</div>
        </div>
        <el-descriptions :column="1" border size="small">
          <el-descriptions-item label="发布版本">{{ detailDraft.version }}</el-descriptions-item>
          <el-descriptions-item label="生效日期">{{ detailDraft.effectiveFrom }} 至 {{ detailDraft.effectiveTo }}</el-descriptions-item>
          <el-descriptions-item label="替换版本">{{ detailCur ? detailCur.version : '无（首次登记）' }}</el-descriptions-item>
          <el-descriptions-item label="维护水深">{{ num(detailDraft.values.waterDepth.maintain, 1) }} m</el-descriptions-item>
          <el-descriptions-item label="维护宽度">{{ num(detailDraft.values.width.maintain, 0) }} m</el-descriptions-item>
        </el-descriptions>
        <div class="sw-drawer-sec">
          <div class="st">受影响的引用（{{ detailRefs.length }}）</div>
          <div v-for="r in detailRefs.slice(0, 5)" :key="r.type + r.id" class="sw-ref-line">
            <el-tag size="small" type="info" effect="plain">{{ r.type }}</el-tag>
            <span>{{ r.name }}</span>
            <span class="sw-sub">{{ r.impact }}</span>
          </div>
          <div v-if="!detailRefs.length" class="sw-note">暂无引用。</div>
        </div>
        <el-checkbox v-model="publishAck" style="margin-top: 10px">已核对依据文件、引用影响与审核意见，确认发布</el-checkbox>
      </div>
      <template #footer>
        <el-button @click="publishVisible = false">取消</el-button>
        <el-button type="primary" :disabled="!publishAck" @click="doPublish">确认发布</el-button>
      </template>
    </el-dialog>

    <!-- 停用 -->
    <el-dialog v-model="stopVisible" title="停用航段" width="620px">
      <div class="sw-banner bad">
        <span class="ico">注意</span>
        <div>停用后该航段不再参与预警计算与保证率统计；若没有替代版本，相关测次将标记为「缺少适用规则」。</div>
      </div>
      <div class="sw-drawer-sec">
        <div class="st">受影响的引用（{{ detailRefs.length }}）</div>
        <div v-for="r in detailRefs.slice(0, 5)" :key="r.type + r.id" class="sw-ref-line">
          <el-tag size="small" type="info" effect="plain">{{ r.type }}</el-tag>
          <span>{{ r.name }}</span>
          <span class="sw-sub">{{ r.impact }}</span>
        </div>
        <div v-if="!detailRefs.length" class="sw-note">暂无引用。</div>
      </div>
      <el-input v-model="stopReason" type="textarea" :rows="3" maxlength="120" show-word-limit placeholder="填写停用原因（不少于 6 个字）" />
      <template #footer>
        <el-button @click="stopVisible = false">取消</el-button>
        <el-button type="danger" @click="doStop">确认停用</el-button>
      </template>
    </el-dialog>

    <!-- 上传资料 -->
    <el-dialog v-model="uploadVisible" title="上传依据资料" width="520px">
      <el-form label-width="90px" size="default">
        <el-form-item label="资料类型">
          <el-select v-model="uploadForm.type" style="width: 100%">
            <el-option v-for="t in ['测量报告', '批复文件', '设计图纸', '验收资料', '复核说明', '示意图']" :key="t" :label="t" :value="t" />
          </el-select>
        </el-form-item>
        <el-form-item label="文件名" required>
          <el-input v-model="uploadForm.name" placeholder="例如：2026年度多波束测量报告.pdf" />
        </el-form-item>
        <el-form-item label="上传人">
          <el-input v-model="uploadForm.by" />
        </el-form-item>
      </el-form>
      <div class="sw-note">演示环境不保存真实文件，仅登记资料条目；正式环境以对象存储地址为准。</div>
      <template #footer>
        <el-button @click="uploadVisible = false">取消</el-button>
        <el-button type="primary" @click="doUpload">登记资料</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { computed, reactive, ref } from 'vue'
import { Download, Plus, EditPen } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import SurveyMap from '../components/SurveyMap.vue'
import {
  SAMPLE_TAG, AREAS, UNITS, CHANNELS, SEGMENTS, SEGMENT_MAP, ROLES, TODAY, DAY,
  areaName, channelName, unitName, fmtDate, fmtDateTime, num, dictLabel, dictTone, tagType
} from '../mock/scale-common'
import {
  INDICATORS, INDICATOR_MAP, VERSIONS, FILES, BASE_LOGS, EXTERNAL_REFS,
  currentVersion, draftOf, versionsOf, diffVersions, validateDraft, blankDraft, filesOf, extrasOf, SEG_EXTRAS
} from '../mock/scale-base'
import { rulesOfSegment } from '../mock/scale-threshold'
import { alarmsOf, levelLabel } from '../mock/scale-alarm'
import { STATS } from '../mock/scale-guarantee'

const DATUMS = ['理论最低潮面', '1985 国家高程基准', '吴淞零点']
const COORDS = ['CGCS2000 国家大地坐标系', 'WGS-84 坐标系', '当地独立坐标系']
const SOURCE_KINDS = ['设计文件', '批复文件', '验收资料', '测量报告', '示意图', '其他']

const role = ref('admin')
const roleCfg = computed(() => ROLES.find((r) => r.value === role.value) || ROLES[3])
const canEditSource = computed(() => role.value === 'admin')

const tick = ref(0)
const fArea = ref('')
const fUnit = ref('')
const fLevel = ref('')
const fStatus = ref('effective')
const fKeyword = ref('')
const fExpiring = ref(false)
const fNoGeo = ref(false)
const scope = ref({ type: 'all', id: '' })
const selectedId = ref('SG-XH-01')

function onRole(v) {
  tick.value += 1
  const r = ROLES.find((x) => x.value === v)
  ElMessage.info('已切换为「' + (r ? r.label : v) + '」演示权限')
}

function dateMs(s) { return new Date(String(s) + 'T00:00:00').getTime() }

const rows = computed(() => {
  tick.value
  return SEGMENTS.map((s) => {
    const cur = currentVersion(s.id)
    const draft = draftOf(s.id)
    const ex = extrasOf(s.id)
    const to = dateMs(s.validTo)
    const daysLeft = Math.round((to - TODAY) / DAY)
    const designBrief = cur ? {
      waterDepth: cur.values.waterDepth.design,
      width: cur.values.width.design
    } : s.design
    const maintainBrief = cur ? {
      waterDepth: cur.values.waterDepth.maintain,
      width: cur.values.width.maintain
    } : s.maintain
    return {
      ...s,
      current: cur,
      draft,
      extras: ex,
      basisNo: cur ? cur.basisNo : s.basisNo,
      basisTitle: cur ? cur.basisTitle : '',
      daysLeft,
      expiring: !!cur && daysLeft >= 0 && daysLeft <= 60,
      expired: !!cur && daysLeft < 0,
      hasGeo: !!s.geoPath,
      designBrief,
      maintainBrief,
      displayStatus: s.status === 'disabled' ? 'disabled' : draft ? 'draft' : cur ? 'effective' : 'draft'
    }
  }).filter((r) => {
    if (fArea.value && r.areaId !== fArea.value) return false
    if (fUnit.value && r.unitId !== fUnit.value) return false
    if (fLevel.value && r.level !== fLevel.value) return false
    if (fKeyword.value) {
      const k = fKeyword.value.trim()
      if (k && r.name.indexOf(k) < 0 && r.code.indexOf(k) < 0) return false
    }
    if (fExpiring.value && !r.expiring && !r.expired) return false
    if (fNoGeo.value && r.hasGeo) return false
    if (fStatus.value === 'effective' && !r.current) return false
    if (fStatus.value === 'draft' && !r.draft) return false
    if (fStatus.value === 'disabled' && r.status !== 'disabled') return false
    if (scope.value.type === 'area' && r.areaId !== scope.value.id) return false
    if (scope.value.type === 'channel' && r.channelId !== scope.value.id) return false
    if (scope.value.type === 'segment' && r.id !== scope.value.id) return false
    return true
  })
})

const kpi = computed(() => {
  tick.value
  const list = SEGMENTS
  const withEff = list.filter((s) => !!currentVersion(s.id))
  const drafts = list.filter((s) => !!draftOf(s.id))
  const expiring = rows.value.filter((r) => r.expiring || r.expired)
  const noGeo = list.filter((s) => !s.geoPath)
  const full = withEff.filter((s) => s.geoPath && filesOf(s.id).length > 0 && extrasOf(s.id).sourceRef)
  return {
    total: list.length,
    channels: new Set(list.map((s) => s.channelId)).size,
    areas: new Set(list.map((s) => s.areaId)).size,
    effective: withEff.length,
    draft: drafts.length,
    expiring: expiring.length,
    noGeo: noGeo.length,
    completeness: list.length ? ((full.length / list.length) * 100).toFixed(0) : '0'
  }
})

const treeData = computed(() => {
  tick.value
  return AREAS.map((a) => {
    const chs = CHANNELS.filter((c) => c.areaId === a.id).map((c) => ({
      id: c.id,
      name: c.name,
      level: 'channel',
      children: SEGMENTS.filter((s) => s.channelId === c.id).map((s) => ({
        id: s.id, name: s.name, code: s.code, level: 'segment'
      }))
    })).filter((c) => c.children.length)
    return { id: a.id, name: a.name, level: 'area', children: chs }
  }).filter((a) => a.children.length)
})

const scopeName = computed(() => {
  if (scope.value.type === 'area') return areaName(scope.value.id)
  if (scope.value.type === 'channel') return channelName(scope.value.id)
  if (scope.value.type === 'segment') {
    const s = SEGMENTS.find((x) => x.id === scope.value.id)
    return s ? s.name : ''
  }
  return ''
})

function onNodeClick(data) {
  scope.value = { type: data.level, id: data.id }
  if (data.level === 'segment') {
    selectedId.value = data.id
  }
}
function clearScope() { scope.value = { type: 'all', id: '' } }
function resetFilter() {
  fArea.value = ''; fUnit.value = ''; fLevel.value = ''; fStatus.value = 'effective'
  fKeyword.value = ''; fExpiring.value = false; fNoGeo.value = false
  clearScope()
}

// ---------- 选中与地图预览 ----------
const selectedSeg = computed(() => SEGMENTS.find((s) => s.id === selectedId.value) || null)
const selectedRow = computed(() => rows.value.find((r) => r.id === selectedId.value) || null)
const selectedCurrent = computed(() => (selectedSeg.value ? currentVersion(selectedSeg.value.id) : null))
const selectedExtras = computed(() => (selectedSeg.value ? extrasOf(selectedSeg.value.id) : {}))

function onRowClick(row) {
  selectedId.value = row.id
}
function locate(row) {
  selectedId.value = row.id
  if (!row.hasGeo) ElMessage.info('该航段缺少几何，右侧仅显示属性与资料链接')
}
function openDetail(row, tab) {
  detailId.value = row.id
  selectedId.value = row.id
  detailTab.value = tab || 'attr'
  reviewDate.value = ''
  const cur = currentVersion(row.id)
  const draft = draftOf(row.id)
  const list = versionsOf(row.id)
  compareA.value = cur ? cur.id : (list[0] ? list[0].id : '')
  compareB.value = draft ? draft.id : (list[1] ? list[1].id : (list[0] ? list[0].id : ''))
  detailVisible.value = true
}

const previewAreas = computed(() => {
  const s = selectedSeg.value
  if (!s || !s.geoPath) return []
  return [{ type: 'line', path: s.geoPath, color: '#006fff', weight: 5, dash: '1 0', label: s.name }]
})
const previewMarkers = computed(() => {
  const s = selectedSeg.value
  if (!s || !s.geoPath) return []
  const p0 = s.geoPath[0]
  const p1 = s.geoPath[s.geoPath.length - 1]
  return [
    { lng: p0[0], lat: p0[1], tone: 'info', shape: 'circle', label: 'K' + s.startKm.toFixed(3), tip: s.name + ' 起点' },
    { lng: p1[0], lat: p1[1], tone: 'ok', shape: 'circle', label: 'K' + s.endKm.toFixed(3), tip: s.name + ' 终点' }
  ]
})
const previewLegend = [{ label: '航段中心线', color: '#006fff' }]

// ---------- 详情 ----------
const detailVisible = ref(false)
const detailId = ref('')
const detailTab = ref('attr')
const reviewDate = ref('')
const detailSeg = computed(() => SEGMENTS.find((s) => s.id === detailId.value) || null)
const detailCur = computed(() => (detailSeg.value ? currentVersion(detailSeg.value.id) : null))
const detailDraft = computed(() => (detailSeg.value ? draftOf(detailSeg.value.id) : null))
const detailExtras = computed(() => (detailSeg.value ? extrasOf(detailSeg.value.id) : {}))
const detailVersions = computed(() => {
  tick.value
  return detailSeg.value ? versionsOf(detailSeg.value.id) : []
})
const detailViewVersion = computed(() => {
  if (!detailSeg.value) return null
  if (reviewDate.value) {
    const d = reviewDate.value
    return VERSIONS.find((v) => v.segmentId === detailSeg.value.id && v.effectiveFrom <= d && v.effectiveTo >= d) || null
  }
  return detailCur.value
})
const detailStatus = computed(() => {
  const s = detailSeg.value
  if (!s) return 'draft'
  if (reviewDate.value) return detailViewVersion.value ? detailViewVersion.value.status : 'disabled'
  if (s.status === 'disabled') return 'disabled'
  if (detailCur.value) return 'effective'
  return detailDraft.value && detailDraft.value.status === 'inReview' ? 'inReview' : 'draft'
})
const detailFiles = computed(() => {
  tick.value
  return detailSeg.value ? filesOf(detailSeg.value.id) : []
})
const detailLogs = computed(() => {
  tick.value
  if (!detailSeg.value) return []
  const key = detailSeg.value.id
  return BASE_LOGS.filter((l) => l.target.indexOf(key) >= 0).slice(0, 8)
})
const detailScaleRows = computed(() => {
  const v = detailViewVersion.value
  if (!v) return []
  return INDICATORS.map((ind) => ({
    typeLabel: ind.label,
    unit: ind.unit,
    value: v.values[ind.key].maintain,
    design: v.values[ind.key].design,
    datum: v.datum,
    periodFrom: v.effectiveFrom,
    periodTo: v.effectiveTo,
    basisNo: v.basisNo
  }))
})

const detailRefs = computed(() => {
  tick.value
  const seg = detailSeg.value
  if (!seg) return []
  const out = []
  rulesOfSegment(seg.id).forEach((r) => {
    out.push({
      type: '预警规则', id: r.id, name: r.name,
      impact: (r.status === 'effective' ? '发布后按新维护值重算等级' : '规则未生效，仅需核对版本') + ' · ' + r.version
    })
  })
  const alarms = alarmsOf(seg.id)
  if (alarms.length) {
    alarms.slice(0, 2).forEach((a) => {
      out.push({ type: '预警记录', id: a.id, name: levelLabel(a) + ' · ' + (a.mileLabel || ''), impact: '历史记录保留原版本，不回溯回算' })
    })
    if (alarms.length > 2) out.push({ type: '预警记录', id: '共 ' + alarms.length + ' 条', name: '其余预警记录', impact: '停用后不再新增，历史保留' })
  }
  const stats = STATS.filter((s) => s.segmentId === seg.id).slice(0, 2)
  stats.forEach((s) => {
    out.push({ type: '保证率统计', id: s.period, name: s.period + ' 保证率', impact: '已生成统计不回溯，下一周期按新状态计算' })
  })
  if (!out.length) out.push({ type: '台账引用', id: seg.id, name: '暂无外部引用', impact: '可安全复制或调整' })
  return out
})

const detailAreas = computed(() => {
  const s = detailSeg.value
  if (!s || !s.geoPath) return []
  return [{ type: 'line', path: s.geoPath, color: '#006fff', weight: 5, dash: '1 0', label: s.name }]
})
const detailMarkers = computed(() => {
  const s = detailSeg.value
  if (!s || !s.geoPath) return []
  const p0 = s.geoPath[0]
  const p1 = s.geoPath[s.geoPath.length - 1]
  return [
    { lng: p0[0], lat: p0[1], tone: 'info', shape: 'circle', label: 'K' + s.startKm.toFixed(3), tip: s.name + ' 起点' },
    { lng: p1[0], lat: p1[1], tone: 'ok', shape: 'circle', label: 'K' + s.endKm.toFixed(3), tip: s.name + ' 终点' }
  ]
})
const detailCenter = computed(() => {
  const s = detailSeg.value
  if (!s || !s.geoPath) return [19.9, 109.9]
  const p = s.geoPath[Math.floor(s.geoPath.length / 2)]
  return [p[1], p[0]]
})

// ---------- 版本对比 ----------
const compareA = ref('')
const compareB = ref('')
const compareVersionA = computed(() => VERSIONS.find((v) => v.id === compareA.value) || null)
const compareVersionB = computed(() => VERSIONS.find((v) => v.id === compareB.value) || null)
const compareAFrom = computed(() => (compareVersionA.value ? compareVersionA.value.effectiveFrom : '—'))
const compareATo = computed(() => (compareVersionA.value ? compareVersionA.value.effectiveTo : '—'))
const compareBFrom = computed(() => (compareVersionB.value ? compareVersionB.value.effectiveFrom : '—'))
const compareBTo = computed(() => (compareVersionB.value ? compareVersionB.value.effectiveTo : '—'))
const diffRows = computed(() => diffVersions(compareVersionA.value, compareVersionB.value))
const diffSpaceText = computed(() => {
  if (!compareVersionA.value || !compareVersionB.value) return '—'
  return '同航段，起止里程未变（几何以一张图为准）'
})
function openCompare(row) {
  const list = detailVersions.value
  if (!list.length) return
  const cur = detailCur.value || list[0]
  compareA.value = cur.id
  compareB.value = row.id || list[0].id
  detailTab.value = 'compare'
}

// ---------- 表单 ----------
const formVisible = ref(false)
const formMode = ref('edit')
const formErrs = ref([])
const formRows = reactive([])
const form = reactive({
  segmentId: '', versionId: '', name: '', code: '', channelId: '', areaId: '', unitId: '', level: '',
  startKm: 0, endKm: 0, waterDatum: '理论最低潮面', datum: '理论最低潮面', coordSystem: COORDS[0],
  sourceKind: '设计文件', sourceUnit: '', sourceRef: '',
  version: '', effectiveFrom: '', effectiveTo: '', basisNo: '', basisTitle: '', changeLog: '',
  values: { waterDepth: { plan: 0, design: 0, maintain: 0 }, width: { plan: 0, design: 0, maintain: 0 }, radius: { plan: 0, design: 0, maintain: 0 } },
  files: []
})

function fillRows(values, datum, periodFrom, periodTo, basisNo) {
  formRows.splice(0, formRows.length)
  INDICATORS.forEach((ind) => {
    const v = (values && values[ind.key]) || { plan: 0, design: 0, maintain: 0 }
    formRows.push({
      key: ind.key, precision: ind.precision, step: ind.step, unit: ind.unit,
      value: v.maintain, design: v.design, plan: v.plan,
      datum: datum || '理论最低潮面',
      periodFrom: periodFrom || '', periodTo: periodTo || '',
      basisNo: basisNo || ''
    })
  })
}

function fillForm(seg, version, mode) {
  const ex = extrasOf(seg.id)
  formMode.value = mode
  form.segmentId = seg.id
  form.versionId = version ? version.id : ''
  form.name = seg.name
  form.code = seg.code
  form.channelId = seg.channelId
  form.areaId = seg.areaId
  form.unitId = seg.unitId
  form.level = seg.level
  form.startKm = seg.startKm
  form.endKm = seg.endKm
  form.waterDatum = ex.waterDatum
  form.coordSystem = ex.coordSystem
  form.sourceKind = ex.sourceKind
  form.sourceUnit = ex.sourceUnit
  form.sourceRef = ex.sourceRef
  form.datum = version ? version.datum : (seg.datum || '理论最低潮面')
  form.version = version ? version.version : 'V2027.1'
  form.effectiveFrom = version ? version.effectiveFrom : '2027-01-01'
  form.effectiveTo = version ? version.effectiveTo : '2027-12-31'
  form.basisNo = version ? version.basisNo : ''
  form.basisTitle = version ? version.basisTitle : ''
  form.changeLog = version ? version.changeLog : ''
  form.values = JSON.parse(JSON.stringify((version || { values: { waterDepth: { plan: seg.design.waterDepth, design: seg.design.waterDepth, maintain: seg.maintain.waterDepth }, width: { plan: seg.design.width, design: seg.design.width, maintain: seg.maintain.width }, radius: { plan: seg.design.radius, design: seg.design.radius, maintain: seg.maintain.radius } } }).values))
  fillRows(form.values, form.datum, form.effectiveFrom, form.effectiveTo, form.basisNo)
  formErrs.value = []
}

function openCreate() {
  const ch = CHANNELS[0]
  const area = AREAS.find((a) => a.id === ch.areaId) || AREAS[0]
  const unit = UNITS.find((u) => u.areaId === area.id) || UNITS[0]
  const seg = {
    id: '', name: '', code: '', channelId: ch.id, areaId: area.id, unitId: unit.id, level: 'Ⅱ级',
    startKm: 0, endKm: 1, design: { waterDepth: 10.2, width: 180, radius: 0 },
    maintain: { waterDepth: 9.8, width: 170, radius: 0 }, datum: '理论最低潮面'
  }
  fillForm(seg, null, 'create')
  form.sourceUnit = unit.name
  form.sourceRef = ''
  formVisible.value = true
}

function openEditDraft() {
  if (!role.value || !roleCfg.value.canEdit) {
    ElMessage.warning('当前角色无编辑权限')
    return
  }
  const row = selectedRow.value
  if (!row || !row.draft) {
    ElMessage.warning('请选择有草稿的航段；修改现行内容须先复制为草稿')
    return
  }
  const seg = SEGMENTS.find((s) => s.id === row.id)
  fillForm(seg, JSON.parse(JSON.stringify(row.draft)), 'edit')
  formVisible.value = true
}

function onScaleType(row) {
  const ind = INDICATOR_MAP[row.key]
  if (!ind) return
  row.unit = ind.unit
  row.precision = ind.precision
  row.step = ind.step
}

function scaleErr(index) {
  const list = formErrs.value.filter((e) => e.field === 'scale:' + index)
  return list.length ? list[0].message : ''
}
function scaleRowClass({ rowIndex }) {
  return formErrs.value.some((e) => e.field === 'scale:' + rowIndex) ? 'sw-row-bad' : ''
}

function rangesOverlap(aFrom, aTo, bFrom, bTo) {
  return !!aFrom && !!aTo && !!bFrom && !!bTo && aFrom <= bTo && aTo >= bFrom
}

function validateForm() {
  const errs = []
  const push = (field, message) => errs.push({ field, message })
  if (!form.name.trim()) push('name', '航段名称必填')
  if (!form.code.trim()) push('code', '航段编码必填')
  else {
    const dup = SEGMENTS.find((s) => s.id !== form.segmentId && s.code === form.code.trim())
    if (dup) push('code', '编码重复：' + dup.code + ' 已被「' + dup.name + '」使用')
  }
  if (!form.unitId) push('unitId', '管养单位必填')
  if (!(form.endKm > form.startKm)) push('endKm', '起止里程倒置：终止里程须大于起始里程')
  if (!form.effectiveFrom || !form.effectiveTo) push('effectiveFrom', '生效与失效日期必填')
  else if (form.effectiveFrom >= form.effectiveTo) push('effectiveTo', '失效日期须晚于生效日期')
  const overlap = VERSIONS.find((v) => v.segmentId === form.segmentId && v.id !== form.versionId && (v.status === 'effective' || v.status === 'draft') && rangesOverlap(form.effectiveFrom, form.effectiveTo, v.effectiveFrom, v.effectiveTo))
  if (overlap) push('effectiveFrom', '同类记录有效期重叠：与版本 ' + overlap.version + '（' + overlap.effectiveFrom + ' 至 ' + overlap.effectiveTo + '）重叠')
  if (!form.version || !/^V\d{4}\.\d+$/.test(form.version)) push('version', '版本号格式应为 V2027.1')
  if (!form.basisNo.trim()) push('basisNo', '依据文号必填')
  if (!form.changeLog || form.changeLog.trim().length < 6) push('changeLog', '变更说明至少 6 个字')
  if (!form.sourceUnit.trim()) push('sourceUnit', '资料维护单位必填')
  if (!form.sourceRef.trim()) push('sourceRef', '来源说明必填')
  const seen = {}
  formRows.forEach((row, i) => {
    const ind = INDICATOR_MAP[row.key]
    if (!ind) { push('scale:' + i, '尺度类型无效'); return }
    if (row.unit !== ind.unit) push('scale:' + i, '单位不符：' + ind.label + '应为 ' + ind.unit)
    if (ind.required && (row.value === null || row.value === undefined || row.value <= 0)) push('scale:' + i, ind.label + '数值必须大于 0')
    if (row.design !== undefined && row.value > row.design) push('scale:' + i, ind.label + '维护值不得高于设计值')
    if (!row.periodFrom || !row.periodTo) push('scale:' + i, '有效时段必填')
    else if (row.periodFrom >= row.periodTo) push('scale:' + i, '有效时段起止倒置')
    const other = seen[row.key]
    if (other !== undefined) {
      const o = formRows[other]
      if (rangesOverlap(row.periodFrom, row.periodTo, o.periodFrom, o.periodTo)) {
        push('scale:' + i, '同类尺度记录有效期重叠')
        push('scale:' + other, '同类尺度记录有效期重叠')
      }
    } else {
      seen[row.key] = i
    }
  })
  formErrs.value = errs
  return errs
}

function saveForm() {
  const errs = validateForm()
  if (errs.length) {
    ElMessage.error('校验未通过：' + errs[0].message)
    return
  }
  const values = JSON.parse(JSON.stringify(form.values))
  const designDefaults = formMode.value === 'create'
  formRows.forEach((row) => {
    if (!values[row.key]) values[row.key] = { plan: row.value, design: row.design || row.value, maintain: row.value }
    values[row.key].maintain = row.value
    if (designDefaults) values[row.key].design = row.design || row.value
  })
  let seg = SEGMENTS.find((s) => s.id === form.segmentId)
  const created = !seg
  if (!seg) {
    const ch = CHANNELS.find((c) => c.id === form.channelId) || CHANNELS[0]
    const area = AREAS.find((a) => a.id === form.areaId) || AREAS[0]
    let n = SEGMENTS.length + 1
    let id = 'SG-' + ch.id.replace('CH-', '') + '-N' + n
    while (SEGMENTS.some((s) => s.id === id)) { n += 1; id = 'SG-' + ch.id.replace('CH-', '') + '-N' + n }
    seg = {
      id, name: form.name, code: form.code, channelId: ch.id, areaId: area.id, unitId: form.unitId,
      startKm: form.startKm, endKm: form.endKm, level: form.level,
      design: { waterDepth: 0, width: 0, radius: 0 }, maintain: { waterDepth: 0, width: 0, radius: 0 },
      basisNo: form.basisNo, validFrom: form.effectiveFrom, validTo: form.effectiveTo,
      status: 'draft', version: form.version, geoPath: null
    }
  }
  seg.name = form.name
  seg.code = form.code
  seg.channelId = form.channelId
  seg.areaId = form.areaId
  seg.unitId = form.unitId
  seg.level = form.level
  seg.startKm = form.startKm
  seg.endKm = form.endKm
  seg.design = {
    waterDepth: values.waterDepth.design,
    width: values.width.design,
    radius: values.radius ? values.radius.design : 0
  }
  seg.maintain = {
    waterDepth: values.waterDepth.maintain,
    width: values.width.maintain,
    radius: values.radius ? values.radius.maintain : 0
  }
  SEG_EXTRAS[seg.id] = {
    coordSystem: form.coordSystem,
    waterDatum: form.waterDatum,
    sourceKind: form.sourceKind,
    sourceUnit: form.sourceUnit,
    sourceRef: form.sourceRef
  }
  const existing = form.versionId ? VERSIONS.find((v) => v.id === form.versionId) : null
  const payload = Object.assign({}, existing || {}, {
    id: existing ? existing.id : 'BV-' + seg.id + '-N' + Date.now(),
    segmentId: seg.id,
    version: form.version,
    status: existing ? existing.status : 'draft',
    effectiveFrom: form.effectiveFrom,
    effectiveTo: form.effectiveTo,
    basisNo: form.basisNo,
    basisTitle: form.basisTitle,
    approvedAt: existing ? existing.approvedAt : null,
    approvedBy: existing ? existing.approvedBy : '',
    updatedAt: Date.now(),
    updatedBy: '当前用户',
    changeLog: form.changeLog,
    datum: form.datum,
    waterDatum: form.waterDatum,
    coordSystem: form.coordSystem,
    sourceUnit: form.sourceUnit,
    sourceKind: form.sourceKind,
    sourceRef: form.sourceRef,
    values,
    files: existing ? existing.files : []
  })
  const draftErrs = validateDraft(payload)
  if (draftErrs.length) {
    formErrs.value = draftErrs
    ElMessage.error('校验未通过：' + draftErrs[0].message)
    return
  }
  if (created) {
    SEGMENTS.push(seg)
    SEGMENT_MAP[seg.id] = seg
  }
  if (existing) Object.assign(existing, payload)
  else VERSIONS.push(payload)
  seg.basisNo = form.basisNo
  seg.validFrom = form.effectiveFrom
  seg.validTo = form.effectiveTo
  BASE_LOGS.unshift({
    id: 'L-' + Date.now(), at: Date.now(), user: '当前用户',
    action: formMode.value === 'create' ? '新增航段' : '保存草稿',
    target: seg.id + ' · ' + payload.version,
    detail: form.changeLog
  })
  tick.value += 1
  selectedId.value = seg.id
  formVisible.value = false
  if (fStatus.value && fStatus.value !== 'all') fStatus.value = 'all'
  ElMessage.success(formMode.value === 'create' ? '航段已登记为草稿，请补充依据后发布' : '草稿已保存；发布前不参与预警计算')
}

// ---------- 复制 / 发布 / 停用 ----------
function copyDraft(seg) {
  if (!seg) return
  if (draftOf(seg.id)) {
    ElMessage.warning('该航段已有草稿或待审核版本，请先处理')
    return
  }
  const d = blankDraft(seg)
  const cur = currentVersion(seg.id)
  const ex = extrasOf(seg.id)
  if (cur) {
    d.effectiveFrom = String(Number(cur.effectiveTo.slice(0, 4)) + 1) + '-01-01'
    d.effectiveTo = String(Number(cur.effectiveTo.slice(0, 4)) + 1) + '-12-31'
    d.basisNo = ''
    d.basisTitle = ''
    d.changeLog = '复制 ' + cur.version + ' 后调整'
  }
  d.sourceUnit = ex.sourceUnit
  d.sourceKind = ex.sourceKind
  d.sourceRef = ex.sourceRef
  VERSIONS.push(d)
  BASE_LOGS.unshift({ id: 'L-' + Date.now(), at: Date.now(), user: '当前用户', action: '创建草稿', target: seg.id + ' · ' + d.version, detail: '由 ' + (cur ? cur.version : '空白') + ' 复制' })
  tick.value += 1
  selectedId.value = seg.id
  fillForm(seg, JSON.parse(JSON.stringify(d)), 'edit')
  formVisible.value = true
}

const publishVisible = ref(false)
const publishAck = ref(false)
function openPublish() {
  publishAck.value = false
  publishVisible.value = true
}
function doPublish() {
  const d = detailDraft.value
  const seg = detailSeg.value
  if (!d || !seg) return
  if (validateDraft(d).length) {
    ElMessage.error('草稿校验未通过，请先编辑修正')
    return
  }
  const old = currentVersion(seg.id)
  if (old) {
    old.status = 'superseded'
    old.updatedAt = Date.now()
  }
  d.status = 'effective'
  d.updatedAt = Date.now()
  d.updatedBy = '当前用户'
  seg.status = 'effective'
  seg.version = d.version
  seg.validFrom = d.effectiveFrom
  seg.validTo = d.effectiveTo
  seg.basisNo = d.basisNo
  seg.design = { waterDepth: d.values.waterDepth.design, width: d.values.width.design, radius: d.values.radius.design }
  seg.maintain = { waterDepth: d.values.waterDepth.maintain, width: d.values.width.maintain, radius: d.values.radius.maintain }
  BASE_LOGS.unshift({ id: 'L-' + Date.now(), at: Date.now(), user: '当前用户', action: '发布版本', target: seg.id + ' · ' + d.version, detail: '替换 ' + (old ? old.version : '无') + '，生效 ' + d.effectiveFrom })
  publishVisible.value = false
  detailVisible.value = false
  tick.value += 1
  ElMessage.success('已发布 ' + d.version + '，该航段预警按新维护值计算')
}

const stopVisible = ref(false)
const stopReason = ref('')
function openStop() {
  stopReason.value = ''
  stopVisible.value = true
}
function doStop() {
  if (stopReason.value.trim().length < 6) {
    ElMessage.error('停用原因至少 6 个字')
    return
  }
  const seg = detailSeg.value
  const cur = detailCur.value
  if (!seg) return
  const before = cur ? cur.status : 'none'
  if (cur) cur.status = 'disabled'
  seg.status = 'disabled'
  BASE_LOGS.unshift({ id: 'L-' + Date.now(), at: Date.now(), user: '当前用户', action: '停用航段', target: seg.id, detail: stopReason.value + '（原状态 ' + before + '）' })
  stopVisible.value = false
  detailVisible.value = false
  tick.value += 1
  ElMessage.success('航段已停用，不再参与预警计算')
}

// ---------- 资料 ----------
const uploadVisible = ref(false)
const uploadForm = reactive({ name: '', type: '测量报告', by: '当前用户' })
function openUpload() { uploadVisible.value = true }
function doUpload() {
  if (!uploadForm.name.trim()) {
    ElMessage.error('请填写文件名')
    return
  }
  const seg = detailSeg.value
  if (!seg) return
  const rec = {
    id: 'F-' + Date.now(), segmentId: seg.id, name: uploadForm.name,
    type: uploadForm.type, size: '—', at: Date.now(), by: uploadForm.by, url: ''
  }
  FILES.push(rec)
  const cur = currentVersion(seg.id)
  if (cur) cur.files.push(rec.id)
  BASE_LOGS.unshift({ id: 'L-' + Date.now(), at: Date.now(), user: uploadForm.by, action: '上传资料', target: rec.id, detail: rec.name })
  uploadVisible.value = false
  uploadForm.name = ''
  tick.value += 1
  ElMessage.success('资料已登记')
}

function onDownload(f) {
  ElMessage.info('演示环境不提供文件下载：' + f.name)
}

// ---------- 导出 ----------
function exportCsv() {
  const head = ['航段名称', '航段编码', '航道', '管理单位', '等级', '起始里程', '终止里程', '设计水深(m)', '设计宽度(m)', '维护水深(m)', '维护宽度(m)', '依据文号', '有效期', '状态']
  const lines = [head.join(',')]
  rows.value.forEach((r) => {
    lines.push([
      r.name, r.code, channelName(r.channelId), unitName(r.unitId), r.level,
      r.startKm, r.endKm,
      r.designBrief.waterDepth, r.designBrief.width,
      r.maintainBrief.waterDepth, r.maintainBrief.width,
      r.basisNo || '', r.validFrom + ' 至 ' + r.validTo,
      dictLabel('versionStatus', r.displayStatus)
    ].join(','))
  })
  const blob = new Blob([String.fromCharCode(0xfeff) + lines.join('\n')], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = '航道基础属性库_20261130.csv'
  a.click()
  URL.revokeObjectURL(url)
  ElMessage.success('已导出 ' + rows.value.length + ' 条属性记录')
}

function refresh() { tick.value += 1 }
</script>
