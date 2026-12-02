<template>
  <div class="sw-page">
    <el-breadcrumb class="sw-crumb" separator="/">
      <el-breadcrumb-item>航道养护尺度动态管理</el-breadcrumb-item>
      <el-breadcrumb-item>航道养护巡查信息管理</el-breadcrumb-item>
      <el-breadcrumb-item>多期巡查对比分析</el-breadcrumb-item>
    </el-breadcrumb>

    <!-- 标题区：样例标签、岗位、刷新与主操作 -->
    <div class="sw-head">
      <div>
        <h1>多期巡查对比分析</h1>
        <p class="sub">
          在选定航段内对齐基期与一至两个对比期，先核对位置、覆盖范围、单位、测深基准与质量标识是否可比，
          再计算「对比期 − 基期」的水深与隐患差异；每一期原值都成对标注采集时间与平台接收时间，
          缺测期次趋势线断开、不按零变化处理。
        </p>
      </div>
      <div class="sp">
        <span class="sw-sample">{{ SAMPLE_TAG }}</span>
        <el-select v-model="role" size="small" style="width: 156px">
          <el-option v-for="r in ROLES" :key="r.value" :label="r.label" :value="r.value" />
        </el-select>
        <el-button size="small" @click="reload">刷新</el-button>
        <el-tooltip :disabled="can('compare.save')" :content="permTip('compare.save')" placement="top">
          <span>
            <el-button size="small" type="primary" :disabled="!can('compare.save')" @click="openSave">保存分析</el-button>
          </span>
        </el-tooltip>
      </div>
    </div>

    <!-- KPI：可点击过滤，选中态由本页 style 的 .on 定义 -->
    <div class="sw-kpis five">
      <div
        v-for="k in kpis"
        :key="k.key"
        class="sw-kpi"
        :class="[k.tone, { on: kpiFilter === k.key || (k.key === 'all' && !kpiFilter) }]"
        @click="toggleKpi(k.key)"
      >
        <div class="k">{{ k.label }}</div>
        <div class="v">{{ k.value }}</div>
        <div class="f">{{ k.foot }}</div>
      </div>
    </div>

    <!-- 条件区 -->
    <div class="sw-panel sw-filter">
      <el-select v-model="theme" size="small" placeholder="分析主题" style="width: 226px">
        <el-option v-for="t in THEMES" :key="t.value" :label="t.label" :value="t.value" />
      </el-select>
      <el-select v-model="fVersion" size="small" placeholder="成果版本" style="width: 130px">
        <el-option label="全部版本" value="all" />
        <el-option label="仅 V1" value="V1" />
        <el-option label="仅 V2" value="V2" />
      </el-select>
      <el-select v-model="basePeriodId" size="small" placeholder="基期" style="width: 146px">
        <el-option v-for="p in periods" :key="p.id" :label="p.label" :value="p.id" />
      </el-select>
      <el-select
        v-model="cmpPeriodIds"
        size="small"
        multiple
        collapse-tags
        :multiple-limit="cmpMode === 'three' ? 2 : 1"
        placeholder="对比期（可多选）"
        style="width: 226px"
      >
        <el-option v-for="p in periods" :key="p.id" :label="p.label" :value="p.id" :disabled="p.id === basePeriodId" />
      </el-select>
      <el-button-group>
        <el-button size="small" :type="cmpMode === 'two' ? 'primary' : ''" @click="cmpMode = 'two'">两期</el-button>
        <el-button size="small" :type="cmpMode === 'three' ? 'primary' : ''" @click="cmpMode = 'three'">三期</el-button>
      </el-button-group>
      <el-select v-model="segId" size="small" clearable placeholder="航段" style="width: 156px">
        <el-option v-for="s in SEGMENTS" :key="s.id" :label="s.name" :value="s.id" />
      </el-select>
      <el-select v-model="objectId" size="small" clearable placeholder="对比对象" style="width: 196px">
        <el-option v-for="o in objects" :key="o.objectId" :label="objectLabel(o.objectId)" :value="o.objectId" />
      </el-select>
      <el-select v-if="theme === 'scale'" v-model="fMetric" size="small" clearable placeholder="指标" style="width: 118px">
        <el-option v-for="k in METRIC_KEYS" :key="k" :label="METRIC_META[k].label" :value="k" />
      </el-select>
      <el-select v-model="fQuality" size="small" clearable placeholder="质量标识" style="width: 138px">
        <el-option label="仅质检合格" value="pass" />
        <el-option label="含质检问题" value="issue" />
      </el-select>
      <el-tooltip :disabled="can('compare.run')" :content="permTip('compare.run')" placement="top">
        <span>
          <el-button size="small" type="primary" :disabled="!can('compare.run')" @click="checkComparability">检查可比性</el-button>
        </span>
      </el-tooltip>
      <el-button size="small" @click="resetFilter">重置</el-button>
      <span class="muted">共 {{ pairRowsAll.length }} 组对象 × 对比期 · 差异行 {{ diffRows.length }} 条 · 期次即成果版本</span>
    </div>

    <!-- 期次变更提示 -->
    <div v-if="needRecalc" class="sw-banner warn">
      <span class="ico">!</span>
      <span>期次或对象已变更，差值已按新期次重算；请重新核对可比性结论后再保存分析。</span>
      <el-tooltip :disabled="can('compare.run')" :content="permTip('compare.run')" placement="top">
        <span>
          <el-button link type="primary" size="small" :disabled="!can('compare.run')" @click="checkComparability">重新计算</el-button>
        </span>
      </el-tooltip>
    </div>

    <!-- 期次与测次：采集时间 / 平台接收时间成对展示 -->
    <div class="sw-panel">
      <div class="sw-panel-head">
        <div class="t">期次与测次</div>
        <div class="sp"></div>
        <span class="muted">点击卡片加入 / 移出对比期 · 一期即一个成果版本 · 采集与平台接收时间成对展示</span>
      </div>
      <div class="pi-period-strip">
        <div
          v-for="p in periods"
          :key="p.id"
          class="pi-period"
          :class="{ base: p.id === basePeriodId, on: cmpPeriodIds.includes(p.id) }"
          @click="toggleCmp(p.id)"
        >
          <div class="t">
            {{ p.label }}
            <el-tag v-if="p.id === basePeriodId" size="small" type="primary" effect="dark">基期</el-tag>
            <el-tag v-else-if="cmpPeriodIds.includes(p.id)" size="small" type="success" effect="light">对比期</el-tag>
            <el-tag v-else size="small" type="info" effect="plain">未选</el-tag>
          </div>
          <div class="row">
            成果<b>{{ p.achId }}</b>
            <el-tag size="small" effect="plain" :type="p.version === 'V2' ? 'warning' : 'info'" style="margin-left: 6px">{{ p.version }}</el-tag>
          </div>
          <div class="row">测次<b>{{ p.surveyNo }}</b></div>
          <div class="row">设备<b>{{ deviceName(p.deviceId) }}</b></div>
          <div class="row">采集<b>{{ fmtDateTime(p.collectAt) }}</b></div>
          <div class="row">接收<b>{{ fmtDateTime(p.receiveAt) }}</b></div>
        </div>
      </div>
    </div>

    <!-- 左：可比性 / 图表 / 明细 / 差异清单；右：结论 320px -->
    <div class="pi-compare-grid">
      <div class="pi-left">
        <!-- 可比性检查 -->
        <div class="sw-panel">
          <div class="sw-panel-head">
            <div class="t">可比性检查</div>
            <div class="sp"></div>
            <span class="muted">{{ checkedAt ? '上次核对 ' + fmtDateTime(checkedAt) : '尚未核对' }}</span>
          </div>
          <el-table :data="pairRows" height="300" size="small" stripe highlight-current-row @row-click="onPairRowClick">
            <el-table-column label="对象" min-width="186">
              <template #default="{ row }">
                <div class="sw-strong">{{ row.objectName }}</div>
                <div class="muted">{{ segShort(row.segId) }} · {{ row.mile }} · {{ row.type }}</div>
              </template>
            </el-table-column>
            <el-table-column label="对比期" width="96">
              <template #default="{ row }"><span class="sw-mono">{{ row.cmpLabel }}</span></template>
            </el-table-column>
            <el-table-column label="位置匹配" width="140">
              <template #default="{ row }">
                <el-tag size="small" :type="row.positionMatch ? 'success' : 'warning'" effect="plain">
                  {{ row.positionMatch ? '匹配' : '偏移' }}
                </el-tag>
                <div class="pi-scope">{{ row.offsetText }}</div>
              </template>
            </el-table-column>
            <el-table-column label="覆盖范围" width="124">
              <template #default="{ row }">
                <div>{{ row.coverageText }}</div>
                <div class="muted">共同区段 {{ row.commonRange }}</div>
              </template>
            </el-table-column>
            <el-table-column label="单位" width="62">
              <template #default="{ row }">{{ row.unit }}</template>
            </el-table-column>
            <el-table-column label="基准" min-width="128">
              <template #default="{ row }"><span class="pi-scope">{{ row.benchText }}</span></template>
            </el-table-column>
            <el-table-column label="质量标识" width="104">
              <template #default="{ row }"><span class="pi-scope">{{ row.qualityText }}</span></template>
            </el-table-column>
            <el-table-column label="结论" width="88">
              <template #default="{ row }">
                <el-tag size="small" :type="dictTone('comparable', row.conclusion)" effect="light">
                  {{ dictLabel('comparable', row.conclusion) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="原因 / 判定依据" min-width="132">
              <template #default="{ row }">
                <div v-if="!row.reasons.length" class="muted">各要素一致</div>
                <el-popover v-else trigger="click" placement="top" :width="330">
                  <template #reference>
                    <span class="sw-link">原因（{{ row.reasons.length }}）</span>
                  </template>
                  <div class="cmp-reasons">
                    <div class="hd">{{ row.objectName }} · {{ row.cmpLabel }} · {{ dictLabel('comparable', row.conclusion) }}</div>
                    <div v-for="(r, i) in row.reasons" :key="i" class="pi-reason">{{ r }}</div>
                    <div class="sw-actions">
                      <el-button size="small" @click="openPeriodDrawer(row)">查看单期资料</el-button>
                      <el-button size="small" type="primary" @click="askChangePeriod(row)">更换测次</el-button>
                    </div>
                  </div>
                </el-popover>
              </template>
            </el-table-column>
            <template #empty>
              <div class="sw-empty">当前航段与对象下没有可检查的期次组合；请更换航段或对比期后重试。</div>
            </template>
          </el-table>
          <div class="sw-note" style="margin-top: 8px">
            结论口径：基准面、单位或测次缺测任一不一致记为「不可比」，此时只保留单期资料；位置偏移、覆盖部分重叠、设备更换或质量未达合格记为「部分可比」，仅在共同区段内下结论。
          </div>
        </div>

        <!-- 主题视图：尺度曲线 / 航标设施 / 隐患清单 -->
        <div class="sw-panel">
          <div class="sw-panel-head">
            <div class="t">{{ themeLabel }} · {{ focusObject ? objName(focusObject.objectId) : '—' }}</div>
            <div class="sp"></div>
            <span class="muted">{{ themeHint }}</span>
          </div>

          <template v-if="theme === 'scale'">
            <div ref="secEl" class="pi-chart"></div>
            <div class="sw-note" style="margin-top: 6px">
              断面曲线：同一坐标轴叠加 {{ periodSummary }} 实测水深；图例含期次、单位 m 与测深基准（{{ benchSummary }}）。缺测点断线并标「本期无有效测值」。
            </div>
            <div class="sw-panel-head" style="margin-top: 10px">
              <div class="t">逐点原值与差值</div>
              <div class="sp"></div>
              <span class="muted">差值 = 对比期 − 基期；同时列出两期原值与测次</span>
            </div>
            <table class="sw-compare cmp-points">
              <thead>
                <tr>
                  <th>点位</th>
                  <th>基期原值（{{ basePeriod ? basePeriod.label : '—' }}）</th>
                  <th>对比期原值</th>
                  <th>差值</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="r in pointRows" :key="r.key" @click="onPointRowClick(r)">
                  <td>
                    <div class="sw-strong">{{ r.offset }}</div>
                    <div class="muted sw-mono">{{ r.code }}</div>
                  </td>
                  <td class="num">
                    {{ r.baseValue == null ? '本期无有效测值' : num(r.baseValue, 2) + ' m' }}
                    <div class="pi-cell-time">采集 {{ fmtDateTime(r.baseCollectAt) }} · 测次 {{ r.baseSurveyNo }}</div>
                  </td>
                  <td class="num">
                    {{ r.cmpValue == null ? '本期无有效测值' : num(r.cmpValue, 2) + ' m' }}
                    <div class="pi-cell-time">采集 {{ fmtDateTime(r.cmpCollectAt) }} · 测次 {{ r.cmpSurveyNo }}</div>
                  </td>
                  <td class="num" :class="r.verdict === 'bad' ? 'diff-bad' : r.verdict === 'ok' ? 'diff-ok' : 'diff-flat'">
                    {{ r.diffText }} m
                  </td>
                </tr>
              </tbody>
            </table>
            <div class="sw-panel-head" style="margin-top: 10px">
              <div class="t">多期趋势（库内 {{ COMPARE_PERIODS.length }} 期）</div>
              <div class="sp"></div>
              <span class="muted">缺测期次线断并标注「本期无有效测值」，不按零变化处理</span>
            </div>
            <div ref="lineEl" class="pi-chart"></div>
          </template>

          <template v-else-if="theme === 'facility'">
            <div class="cmp-fac-grid">
              <div
                v-for="f in facilityRows"
                :key="f.objectId"
                class="cmp-fac"
                :class="{ on: focusObject && focusObject.objectId === f.objectId }"
                @click="onFacilityRowClick(f)"
              >
                <div class="hd">
                  <b>{{ f.objectName }}</b>
                  <span class="muted">{{ f.mile }} · {{ f.type }}</span>
                  <el-tag size="small" effect="light" :type="f.tone">{{ f.stateText }}</el-tag>
                </div>
                <div class="pair">
                  <div class="ph">
                    <div class="cap">基期 {{ f.baseLabel }}</div>
                    <div class="img" :class="f.basePhotoTone">{{ f.basePhotoText }}</div>
                    <div class="meta">{{ f.baseCollectText }}</div>
                  </div>
                  <div class="ph">
                    <div class="cap">对比期 {{ f.cmpLabel }}</div>
                    <div class="img" :class="f.cmpPhotoTone">{{ f.cmpPhotoText }}</div>
                    <div class="meta">{{ f.cmpCollectText }}</div>
                  </div>
                </div>
                <div class="note">{{ f.note }}</div>
              </div>
            </div>
            <div class="sw-note">航标及设施主题只对照同一对象的数量、状态与前后照片；照片未回传时标「未回传」，不以位置推断已恢复。</div>
          </template>

          <template v-else>
            <div class="cmp-haz-kpis">
              <div v-for="b in hazardBuckets" :key="b.key" class="cmp-haz" :class="b.tone">
                <div class="k">{{ b.label }}</div>
                <div class="v">{{ b.value }}</div>
                <div class="f">{{ b.foot }}</div>
              </div>
            </div>
            <el-table :data="hazardRows" height="320" size="small" stripe highlight-current-row @row-click="onHazardRowClick">
              <el-table-column label="分类 / 对象" min-width="190">
                <template #default="{ row }">
                  <div class="sw-strong">{{ row.category }}</div>
                  <div class="muted">{{ row.segShort }} · {{ row.mile }} · {{ row.objectName }}</div>
                </template>
              </el-table-column>
              <el-table-column label="状态" width="92">
                <template #default="{ row }">
                  <el-tag size="small" effect="light" :type="row.tone">{{ row.stateText }}</el-tag>
                </template>
              </el-table-column>
              <el-table-column label="事件编号" width="146">
                <template #default="{ row }">
                  <div v-if="!row.eventIds.length" class="muted">无关联事件（人工确认）</div>
                  <div v-for="e in row.eventIds" :key="e" class="sw-mono">{{ e }}</div>
                </template>
              </el-table-column>
              <el-table-column label="成果编号" min-width="176">
                <template #default="{ row }">
                  <div v-for="a in row.achIds" :key="a" class="sw-mono">{{ a }}</div>
                </template>
              </el-table-column>
              <el-table-column label="判定与说明" min-width="240">
                <template #default="{ row }"><span class="pi-scope">{{ row.note }}</span></template>
              </el-table-column>
            </el-table>
          </template>
        </div>

        <!-- 联动定位：点击任一行定位到航段里程，并显示事件与成果编号 -->
        <div class="sw-panel">
          <div class="sw-panel-head">
            <div class="t">联动定位</div>
            <div class="sp"></div>
            <span class="muted">{{ locator ? locator.title : '点击上方表格任一行，地图与编号联动' }}</span>
          </div>
          <div class="cmp-loc">
            <div ref="mapEl" class="cmp-map"></div>
            <div class="cmp-loc-side">
              <div class="sw-field-grid three">
                <div class="sw-field"><div class="label">对象</div><div class="val">{{ locator ? locator.objectName : '—' }}</div></div>
                <div class="sw-field"><div class="label">航段 / 里程</div><div class="val">{{ locator ? locator.segText : '—' }}</div></div>
                <div class="sw-field"><div class="label">定位来源</div><div class="val">{{ locator ? locator.source : '—' }}</div></div>
              </div>
              <div class="sw-drawer-sec">
                <div class="st">关联事件</div>
                <div v-if="!locator" class="sw-note">点击上方任一行定位到地图与编号。</div>
            <div v-else-if="!locator.eventIds.length" class="sw-note">该行没有关联事件单；隐患判定依据成果与人工确认。</div>
                <div v-for="e in (locator ? locator.eventIds : [])" :key="e" class="sw-link">{{ e }}</div>
              </div>
              <div class="sw-drawer-sec">
                <div class="st">关联成果编号</div>
                <div v-if="locator && !locator.achIds.length" class="sw-note">—</div>
                <div v-for="a in (locator ? locator.achIds : [])" :key="a" class="sw-link">{{ a }}</div>
              </div>
            </div>
          </div>
        </div>

        <!-- 对比结果明细 -->
        <div class="sw-panel">
          <div class="sw-panel-head">
            <div class="t">对比结果明细</div>
            <div class="sp"></div>
            <span class="muted">
              基期 {{ basePeriod ? basePeriod.label : '—' }} · 差值 = 对比期 − 基期 · 每格含原值、采集时间、平台接收时间与测次
            </span>
          </div>
          <el-table :data="diffRows" height="560" size="small" stripe @row-click="onDiffRowClick">
            <el-table-column label="对象 / 点位" min-width="196">
              <template #default="{ row }">
                <div class="sw-strong">{{ row.objectName }}</div>
                <div class="muted">{{ row.segShort }} · {{ row.mile }} · {{ row.scope }}</div>
              </template>
            </el-table-column>
            <el-table-column label="对比期" width="100">
              <template #default="{ row }"><span class="sw-mono">{{ row.cmpLabel }}</span></template>
            </el-table-column>
            <el-table-column label="指标" width="86">
              <template #default="{ row }">
                <el-tag size="small" effect="plain" type="info">{{ row.metricLabel }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column label="基期原值" width="154" align="right">
              <template #default="{ row }">
                <div class="pi-cell-val">{{ row.baseValue == null ? '缺测' : num(row.baseValue, row.digits) + ' ' + row.unit }}</div>
                <div class="pi-cell-time">采集 {{ fmtDateTime(row.baseCollectAt) }}</div>
                <div class="pi-cell-time">接收 {{ fmtDateTime(row.baseReceiveAt) }}</div>
                <div class="pi-cell-time">测次 {{ row.baseSurveyNo }}</div>
              </template>
            </el-table-column>
            <el-table-column label="对比期原值" width="154" align="right">
              <template #default="{ row }">
                <div class="pi-cell-val">{{ row.cmpValue == null ? '缺测' : num(row.cmpValue, row.digits) + ' ' + row.unit }}</div>
                <div class="pi-cell-time">采集 {{ fmtDateTime(row.cmpCollectAt) }}</div>
                <div class="pi-cell-time">接收 {{ fmtDateTime(row.cmpReceiveAt) }}</div>
                <div class="pi-cell-time">测次 {{ row.cmpSurveyNo }}</div>
              </template>
            </el-table-column>
            <el-table-column label="差值" width="102" align="right">
              <template #default="{ row }">
                <span :class="row.verdict === 'bad' ? 'diff-bad' : row.verdict === 'ok' ? 'diff-ok' : 'diff-flat'">
                  {{ row.diffText }}
                </span>
                <div class="pi-cell-time">{{ row.unit }}</div>
              </template>
            </el-table-column>
            <el-table-column label="判定" width="96">
              <template #default="{ row }">
                <el-tag size="small" effect="light" :type="row.verdict === 'bad' ? 'danger' : row.verdict === 'ok' ? 'success' : 'info'">
                  {{ row.verdictText }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="依据" min-width="188">
              <template #default="{ row }"><span class="pi-scope">{{ row.basis }}</span></template>
            </el-table-column>
            <template #empty>
              <div class="sw-empty">当前条件下没有可对比的差异行；请确认基期与对比期不同，且所选对象存在该指标测值。</div>
            </template>
          </el-table>
        </div>

        <!-- 差异清单与导出 -->
        <div class="sw-panel">
          <div class="sw-panel-head">
            <div class="t">差异清单</div>
            <div class="sp"></div>
            <span class="muted">按差值绝对值排序，展示前 {{ gapRows.length > 10 ? 10 : gapRows.length }} 条 / 共 {{ gapRows.length }} 条</span>
            <el-tooltip :disabled="can('compare.export')" :content="permTip('compare.export')" placement="top">
              <span>
                <el-button size="small" :disabled="!can('compare.export')" @click="openExport">导出差异清单</el-button>
              </span>
            </el-tooltip>
          </div>
          <table v-if="gapRows.length" class="sw-compare">
            <thead>
              <tr>
                <th>对象</th>
                <th>指标</th>
                <th>基期原值</th>
                <th>对比期原值</th>
                <th>差值</th>
                <th>说明</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="r in gapRows.slice(0, 10)" :key="r.key">
                <td>{{ r.objectName }}（{{ r.mile }}）</td>
                <td>{{ r.metricLabel }}</td>
                <td class="num">
                  {{ num(r.baseValue, r.digits) }} {{ r.unit }}
                  <div class="pi-cell-time">
                    采集 {{ fmtDateTime(r.baseCollectAt) }}<br />接收 {{ fmtDateTime(r.baseReceiveAt) }}
                  </div>
                </td>
                <td class="num">
                  {{ num(r.cmpValue, r.digits) }} {{ r.unit }}
                  <div class="pi-cell-time">
                    采集 {{ fmtDateTime(r.cmpCollectAt) }}<br />接收 {{ fmtDateTime(r.cmpReceiveAt) }}
                  </div>
                </td>
                <td class="num" :class="r.verdict === 'bad' ? 'diff-bad' : 'diff-ok'">{{ r.diffText }} {{ r.unit }}</td>
                <td>
                  {{ r.cmpLabel }} 对比基期，{{ r.verdictText }}；测次 {{ r.baseSurveyNo }} → {{ r.cmpSurveyNo }}；{{ r.basis }}
                </td>
              </tr>
            </tbody>
          </table>
          <div v-else class="sw-empty">当前条件下没有差异超限的行，说明各对象在阈值内基本稳定。</div>
          <div class="sw-note" style="margin-top: 8px">
            导出内容包含两期原值、单位、测次、采集/接收时间与判定依据；不可比对象只导出单期资料与限制说明，不写差值。
          </div>
        </div>
      </div>

      <!-- 左表的右侧结论区 -->
      <div class="pi-side">
        <div class="sw-panel">
          <div class="sw-panel-head">
            <div class="t">对比结论</div>
            <div class="sp"></div>
            <el-tag size="small" :type="dictTone('comparable', overallConclusion)" effect="light">
              {{ dictLabel('comparable', overallConclusion) }}
            </el-tag>
          </div>
          <div class="sw-kv-line"><span>分析主题</span><b>{{ themeLabel }}</b></div>
          <div class="sw-kv-line"><span>成果版本</span><b>{{ fVersion === 'all' ? '全部版本' : '仅 ' + fVersion }}</b></div>
          <div class="sw-kv-line"><span>参与对象</span><b>{{ objects.length }} 个 · {{ pairRowsAll.length }} 组</b></div>
          <div class="sw-kv-line"><span>共同覆盖范围</span><b>{{ focusMeta ? focusMeta.commonRange : '—' }}</b></div>
          <div class="sw-kv-line"><span>不可比组数</span><b>{{ incomparableCount }} 组</b></div>
          <div class="sw-kv-line"><span>差异超限</span><b>{{ gapRows.length }} 条</b></div>
          <div class="sw-kv-line"><span>基期 / 对比期</span><b>{{ periodSummary }}</b></div>
          <div class="sw-note" style="margin-top: 6px">
            结论只在可比组内成立：不可比组仅保留单期资料，不参与差值与趋势统计。
          </div>

          <div class="sw-drawer-sec" style="margin-top: 12px">
            <div class="st">限制说明</div>
            <div v-if="!limitNotes.length" class="sw-note">本期对比未发现位置、覆盖、基准与质量方面的限制。</div>
            <div v-for="(n, i) in limitNotes" :key="i" class="pi-reason">{{ n }}</div>
          </div>

          <div class="sw-drawer-sec">
            <div class="st">人工解释</div>
            <el-input
              v-model="manualNote"
              type="textarea"
              :rows="3"
              size="small"
              placeholder="记录回淤原因、施工影响、下次观测安排等人工判断，随分析结论一并保存"
            />
          </div>

          <div class="sw-drawer-sec">
            <div class="st">建议复查点</div>
            <div v-if="!suggestions.length" class="sw-note">无差异超限点，按常规周期继续观测。</div>
            <div v-for="(s, i) in suggestions" :key="i" class="pi-reason">{{ s }}</div>
          </div>

          <div class="sw-actions" style="margin-top: 10px">
            <el-tooltip :disabled="can('compare.save')" :content="permTip('compare.save')" placement="top">
              <span>
                <el-button size="small" type="primary" :disabled="!can('compare.save')" @click="openSave">保存分析</el-button>
              </span>
            </el-tooltip>
            <el-tooltip :disabled="can('compare.run')" :content="permTip('compare.run')" placement="top">
              <span>
                <el-button size="small" :disabled="!can('compare.run')" @click="checkComparability">核对可比性</el-button>
              </span>
            </el-tooltip>
          </div>
          <div class="sw-note" style="margin-top: 8px">
            无「保存分析」「检查可比性」权限时按钮置灰，期次、图表与差异数据仍全部可见，可先查看单期资料。
          </div>
        </div>

        <div class="sw-panel">
          <div class="sw-panel-head">
            <div class="t">图例与口径</div>
          </div>
          <div class="sw-note" style="margin-top: 0">单位 m · 图例含期次与测深基准</div>
          <div class="sw-legend">
            <span v-for="p in chartPeriods" :key="p.id"><i :style="{ background: periodColor(p.id) }"></i>{{ p.label }}</span>
          </div>
          <div class="sw-note" style="margin-top: 6px">测深基准：{{ benchSummary }}</div>
          <div class="sw-note" style="margin-top: 8px">
            差值 = 对比期值 − 基期值；水深为负表示变浅，绝对值超过 0.10 m 记为差异超限，浅点与碍航物增加、航标数量减少同为退化。
          </div>
          <div class="sw-note">缺测期次在折线图中断开并显示「本期无有效测值」，不按零变化参与统计。</div>
          <div class="sw-note">柱状图纵轴按数据范围缩放，仅用于期次间相对比较，不作为绝对埋深判读。</div>
        </div>

        <div class="sw-panel">
          <div class="sw-panel-head">
            <div class="t">已保存分析</div>
            <div class="sp"></div>
            <span class="muted">{{ saved.length }} 条</span>
          </div>
          <div v-if="!saved.length" class="sw-empty">尚未保存分析结论。</div>
          <div v-for="s in saved" :key="s.id" class="pi-saved">
            <div class="nm">{{ s.title }}</div>
            <div class="meta">{{ s.themeLabel || '尺度主题' }} · {{ s.objectText || '全部对象' }}</div>
            <div class="meta">{{ s.periods }} · {{ s.version }}</div>
            <div class="meta">保存 {{ fmtDateTime(s.savedAt) }} · {{ s.by }}</div>
            <div class="meta">{{ s.note }}</div>
          </div>
        </div>
      </div>
    </div>

    <!-- 单期资料抽屉：允许先看单期原始资料再决定是否对比 -->
    <el-drawer v-model="drawerOpen" :size="'780px'" :title="drawerMeta ? objName(drawerMeta.objectId) + ' · 单期资料' : '单期资料'">
      <template v-if="drawerMeta">
        <div class="pi-hero sw-panel">
          <div class="pi-hero-cell"><div class="k">对象</div><div class="v">{{ objName(drawerMeta.objectId) }}</div></div>
          <div class="pi-hero-cell"><div class="k">航段</div><div class="v">{{ segName((objectById(drawerMeta.objectId) || {}).segId || '') }}</div></div>
          <div class="pi-hero-cell"><div class="k">里程</div><div class="v">{{ objMile(drawerMeta.objectId) }}</div></div>
          <div class="pi-hero-cell"><div class="k">对象类型</div><div class="v">{{ objType(drawerMeta.objectId) }}</div></div>
          <div class="pi-hero-cell"><div class="k">位置匹配</div><div class="v">{{ drawerMeta.positionMatch ? '匹配' : '偏移' }}</div></div>
          <div class="pi-hero-cell"><div class="k">共同区段</div><div class="v">{{ drawerMeta.commonRange }}</div></div>
        </div>
        <div class="pi-hero-note">{{ drawerMeta.offsetText }}；单期资料仅展示该期原始成果，跨期差值需先通过可比性判定。</div>

        <div class="sw-drawer-sec" style="margin-top: 14px">
          <div class="st">各期成果与采集 / 接收时间</div>
          <table class="sw-compare">
            <thead>
              <tr>
                <th>期次</th>
                <th>成果编号</th>
                <th>测次</th>
                <th>采集时间</th>
                <th>平台接收时间</th>
                <th>质检</th>
                <th>基准面</th>
                <th>覆盖</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="p in COMPARE_PERIODS" :key="p.id">
                <td>{{ p.label }}</td>
                <td class="sw-mono">{{ p.achId }}</td>
                <td class="sw-mono">{{ p.surveyNo }}</td>
                <td>{{ fmtDateTime(p.collectAt) }}</td>
                <td>{{ fmtDateTime(p.receiveAt) }}</td>
                <td>
                  <el-tag size="small" :type="qualityTone(statOr(drawerMeta.objectId, p.id).quality)" effect="light">
                    {{ qualityLabel(statOr(drawerMeta.objectId, p.id).quality) }}
                  </el-tag>
                </td>
                <td>{{ statOr(drawerMeta.objectId, p.id).bench }}</td>
                <td>{{ coverageLabel(statOr(drawerMeta.objectId, p.id).coverage) }}</td>
              </tr>
            </tbody>
          </table>
          <div class="sw-note" style="margin-top: 6px">
            采集时间来自外业设备，平台接收时间为成果入库时间；两者间隔超过回传周期时，质检结论按不通过处理。
          </div>
        </div>

        <div class="sw-drawer-sec">
          <div class="st">逐期统计</div>
          <table class="sw-compare">
            <thead>
              <tr><th>期次</th><th>最浅水深</th><th>平均水深</th><th>浅点</th><th>碍航物</th><th>航标数量</th><th>备注</th></tr>
            </thead>
            <tbody>
              <tr v-for="p in COMPARE_PERIODS" :key="p.id">
                <td>{{ p.label }}</td>
                <td class="num">{{ statMin(drawerMeta.objectId, p.id) == null ? '缺测' : num(statMin(drawerMeta.objectId, p.id), 2) + ' m' }}</td>
                <td class="num">{{ statAvg(drawerMeta.objectId, p.id) == null ? '缺测' : num(statAvg(drawerMeta.objectId, p.id), 2) + ' m' }}</td>
                <td class="num">{{ statOr(drawerMeta.objectId, p.id).shoal }} 处</td>
                <td class="num">{{ statOr(drawerMeta.objectId, p.id).obstacle }} 处</td>
                <td class="num">{{ statOr(drawerMeta.objectId, p.id).beacon }} 座</td>
                <td>{{ statOr(drawerMeta.objectId, p.id).note || '—' }}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="sw-drawer-sec">
          <div class="st">与当前基期的可比性依据</div>
          <div v-if="!drawerPairs.length" class="sw-empty">该对象在当前期次组合下没有可比性记录。</div>
          <div v-for="r in drawerPairs" :key="r.key" class="sw-panel" style="margin-bottom: 8px">
            <div class="sw-panel-head">
              <div class="t">对比期 {{ r.cmpLabel }}</div>
              <div class="sp"></div>
              <el-tag size="small" :type="dictTone('comparable', r.conclusion)" effect="light">
                {{ dictLabel('comparable', r.conclusion) }}
              </el-tag>
            </div>
            <div v-for="(n, i) in r.reasons" :key="i" class="pi-reason">{{ n }}</div>
            <div v-if="!r.reasons.length" class="sw-note">位置、覆盖、单位、基准与质量标识均一致，可直接比对。</div>
          </div>
        </div>

        <div class="sw-actions">
          <el-button size="small" @click="drawerOpen = false">关闭</el-button>
          <el-button size="small" type="primary" @click="askChangePeriodFromDrawer">在期次区更换测次</el-button>
        </div>
      </template>
    </el-drawer>

    <!-- 保存分析结论 -->
    <el-dialog v-model="saveOpen" title="保存分析" width="600px">
      <el-form :model="saveForm" label-width="92px" size="small">
        <el-form-item label="分析主题" required>
          <el-input v-model="saveForm.title" placeholder="如：秀英航道段 K2+400 断面回淤趋势" />
        </el-form-item>
        <el-form-item label="分析主题">
          <div class="sw-note">{{ saveForm.themeLabel }} · {{ saveForm.objectText }} · {{ periodSummary }}</div>
        </el-form-item>
        <el-form-item label="固定版本">
          <div class="sw-note">图表 {{ chartPeriods.map((p) => p.label + ' ' + p.version).join(' / ') }}；差值明细 {{ diffRows.length }} 行、差异超限 {{ gapRows.length }} 条随结论一并留痕，版本号自动递增。</div>
        </el-form-item>
        <el-form-item label="结论说明">
          <el-input v-model="saveForm.note" type="textarea" :rows="3" placeholder="填写对比结论、限制条件与建议复查安排" />
        </el-form-item>
        <el-form-item label="人工解释">
          <el-input v-model="manualNote" type="textarea" :rows="2" placeholder="随结论保存的人工判断" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button size="small" @click="saveOpen = false">取消</el-button>
        <el-button size="small" type="primary" @click="submitSave">保存</el-button>
      </template>
    </el-dialog>

    <!-- 导出差异清单 -->
    <el-dialog v-model="exportOpen" title="导出差异清单" width="480px">
      <el-form :model="exportForm" label-width="88px" size="small">
        <el-form-item label="导出范围">
          <el-select v-model="exportForm.scope" style="width: 100%">
            <el-option label="全部差异行（含缺测行）" value="all" />
            <el-option label="仅差异超限行" value="gap" />
            <el-option label="仅不可比对象的限制说明" value="incomparable" />
          </el-select>
        </el-form-item>
        <el-form-item label="文件格式">
          <el-select v-model="exportForm.format" style="width: 100%">
            <el-option label="CSV（带表头与单位）" value="csv" />
            <el-option label="XLSX（含两期原值分列）" value="xlsx" />
          </el-select>
        </el-form-item>
        <el-form-item label="导出内容">
          <div class="sw-note">两期原值、单位、测次、采集时间、平台接收时间、差值、判定与依据；不含未巡及对象的差值。</div>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button size="small" @click="exportOpen = false">取消</el-button>
        <el-button size="small" type="primary" @click="submitExport">生成文件</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
// 5.2.1.8.7 多期对比分析
// 骨架沿用巡查模块范本：面包屑 → 标题与岗位 → 五格 KPI（可点选过滤）→ 条件区 → 期次条
// → .pi-compare-grid（左：可比性 / 柱状与趋势图 / 明细 / 差异清单；右：320px 结论）→ 抽屉与弹窗。
// 数据全部来自 mock/patrol-common.js 与 mock/patrol-compare.js，不发请求、不新增依赖。
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { ElMessage } from 'element-plus'
import * as echarts from 'echarts'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import {
  SAMPLE_TAG,
  ROLES,
  hasPerm,
  permTip,
  SEGMENTS,
  segName,
  segShort,
  objectById,
  dictLabel,
  dictTone,
  fmtDateTime,
  num,
  deviceName,
  MAP_TILE,
  MAP_TILE_OPT,
  MAP_DEFAULT_CENTER,
  EVENT_ROWS
} from '../mock/patrol-common.js'
import {
  COMPARE_OBJECTS,
  COMPARE_PERIODS,
  HAZARD_ROWS,
  METRIC_KEYS,
  METRIC_META,
  SAVED_ANALYSES,
  compareObjectById,
  periodById,
  pointsOf,
  statOf
} from '../mock/patrol-compare.js'

/* ------------------------------------------------------------------ 岗位与筛选 */
const role = ref('analyst')
const can = (perm) => hasPerm(role.value, perm)

const basePeriodId = ref('P-2609')
const cmpPeriodIds = ref(['P-2611'])
const cmpMode = ref('two')
const segId = ref('')
const objectId = ref('')
// 联动焦点：点击可比性表或明细行只切换图表焦点，不隐藏其它对象，避免行点击后表格突然塌成一行
const focusId = ref('')
const fMetric = ref('')
const fQuality = ref('')
const kpiFilter = ref('')
// 分析主题：尺度（水深） / 航标及设施 / 隐患；成果版本过滤期次
const THEMES = [
  { value: 'scale', label: '尺度主题 · 水深断面' },
  { value: 'facility', label: '航标及设施主题' },
  { value: 'hazard', label: '隐患主题 · 新增/持续/销号' }
]
const theme = ref('scale')
const fVersion = ref('all')
const periods = computed(() => COMPARE_PERIODS.filter((p) => fVersion.value === 'all' || p.version === fVersion.value))
const themeLabel = computed(() => (THEMES.find((t) => t.value === theme.value) || THEMES[0]).label)
const themeHint = computed(() =>
  theme.value === 'scale'
    ? '同一坐标轴叠加两期断面曲线 + 多期趋势；缺测处断线，不按零变化'
    : theme.value === 'facility'
      ? '同一对象的数量、状态与前后照片对照；照片未回传时明确标注'
      : '新增 / 持续 / 已销号 / 待核实四类清单，逐条关联事件与成果编号'
)

const basePeriod = computed(() => periodById(basePeriodId.value))
const chartPeriods = computed(() => {
  const list = []
  if (basePeriod.value) list.push(basePeriod.value)
  for (const id of cmpPeriodIds.value) {
    const p = periodById(id)
    if (p && p.id !== basePeriodId.value && !list.some((x) => x.id === p.id)) list.push(p)
  }
  return list
})

const objects = computed(() =>
  COMPARE_OBJECTS.filter((o) => {
    const ob = objectById(o.objectId)
    if (!ob || (segId.value && ob.segId !== segId.value)) return false
    if (theme.value === 'scale') return !!o.points
    if (theme.value === 'facility') return !o.points
    return true
  })
)

const objName = (id) => (objectById(id) || {}).name || id
const objMile = (id) => (objectById(id) || {}).mile || '—'
const objType = (id) => (objectById(id) || {}).type || '—'
const objectLabel = (id) => objName(id) + '（' + objMile(id) + '）'
const objectNameWithMile = (id) => objName(id) + '（' + objMile(id) + '）'
// 期次配色：随 COMPARE_PERIODS 顺序固定，图例与曲线序列一致
const PERIOD_COLORS = ['#006fff', '#01b27b', '#e6a20b', '#8a99ad']
const periodColor = (id) => {
  const i = COMPARE_PERIODS.findIndex((p) => p.id === id)
  return PERIOD_COLORS[(i < 0 ? 0 : i) % PERIOD_COLORS.length]
}

const focusObject = computed(() => {
  const list = objects.value
  const want = objectId.value || focusId.value
  if (want) {
    const hit = list.find((o) => o.objectId === want)
    if (hit) return hit
  }
  return list.find((o) => o.points) || list[0] || null
})
const focusPoints = computed(() => (focusObject.value ? pointsOf(focusObject.value.objectId) : []))
const focusMeta = computed(() => (focusObject.value ? compareObjectById(focusObject.value.objectId) : null))
const focusSeg = computed(() => {
  if (!focusObject.value) return null
  const ob = objectById(focusObject.value.objectId)
  return ob ? SEGMENTS.find((s) => s.id === ob.segId) || null : null
})
const maintainDepth = computed(() => (focusSeg.value ? focusSeg.value.maintainDepth : null))
// 图例必须交代测深基准：各期基准不一致时明确提示未换算不得比较
const benchSummary = computed(() => {
  if (!focusObject.value) return '—'
  const list = []
  for (const p of chartPeriods.value) {
    const b = statOr(focusObject.value.objectId, p.id).bench
    if (list.indexOf(b) < 0) list.push(b)
  }
  return list.length === 1 ? list[0] : '各期不一致（' + list.join(' / ') + '），未换算前不得直接比较'
})

/* ------------------------------------------------------------------ 统计口径 */
const coverageLabel = (v) => (v === 'part' ? '部分重叠' : v === 'none' ? '无覆盖' : '完整')
const qualityLabel = (v) => (v === 'missing' ? '缺测' : dictLabel('quality', v))
const qualityTone = (v) => (v === 'missing' ? 'info' : dictTone('quality', v))
// 单期资料不假设对象与期次一定有统计：缺测时给可显示的占位，避免模板取空
const EMPTY_STAT = { shoal: '缺测', obstacle: '缺测', beacon: '缺测', coverage: 'none', quality: 'missing', bench: '—', unit: 'm', note: '本期无该对象成果' }
const statOr = (oid, pid) => statOf(oid, pid) || EMPTY_STAT

const statMin = (oid, pid) => {
  const vals = pointsOf(oid)
    .map((p) => p.values[pid])
    .filter((v) => typeof v === 'number')
  return vals.length ? Math.min(...vals) : null
}
const statAvg = (oid, pid) => {
  const vals = pointsOf(oid)
    .map((p) => p.values[pid])
    .filter((v) => typeof v === 'number')
  if (!vals.length) return null
  return Number((vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(2))
}

/* ------------------------------------------------------------------ 可比性判定 */
const buildPair = (meta, base, cmp) => {
  const oid = meta.objectId
  const b = statOf(oid, base.id)
  const c = statOf(oid, cmp.id)
  const reasons = []
  let hard = false
  let soft = false

  if (!b || !c) {
    hard = true
    reasons.push('缺期次成果：' + (b ? cmp.label : base.label) + ' 未包含该对象，无法配对')
  } else {
    if (b.coverage === 'none' || c.coverage === 'none') {
      hard = true
      reasons.push('覆盖范围无有效区段：本期该对象未扫测，无法配对计算')
    } else if (b.coverage === 'part' || c.coverage === 'part') {
      soft = true
      reasons.push('覆盖范围部分重叠：共同区段 ' + meta.commonRange + '，仅在该区段内判定')
    }
    if (b.unit !== c.unit) {
      hard = true
      reasons.push('单位不一致：基期 ' + b.unit + ' / 对比期 ' + c.unit)
    }
    if (b.bench !== c.bench) {
      hard = true
      reasons.push('测深基准不一致：基期 ' + b.bench + ' / 对比期 ' + c.bench + '，未换算前不得直接相减')
    }
    if (b.quality === 'missing' || c.quality === 'missing') {
      hard = true
      reasons.push('测次缺测：' + (b.quality === 'missing' ? base.label : cmp.label) + ' 无有效测值，仅保留单期资料')
    } else if (b.quality !== 'pass' || c.quality !== 'pass') {
      soft = true
      reasons.push('质量标识未达合格：' + qualityLabel(b.quality) + ' / ' + qualityLabel(c.quality))
    }
  }

  if (!meta.positionMatch) {
    soft = true
    reasons.push('位置匹配：' + meta.offsetText)
  }
  if (base.deviceId !== cmp.deviceId) {
    soft = true
    reasons.push('采集设备更换：' + deviceName(base.deviceId) + ' → ' + deviceName(cmp.deviceId) + '，需有比测记录')
  }
  if (meta.points) {
    const bv = statMin(oid, base.id)
    const cv = statMin(oid, cmp.id)
    if (bv == null || cv == null) {
      hard = true
      reasons.push('本期无有效测值：趋势线断开，未按零变化处理')
    }
  }

  const conclusion = hard ? 'no' : soft ? 'part' : 'ok'
  return {
    key: oid + '-' + cmp.id,
    objectId: oid,
    objectName: objName(oid),
    mile: objMile(oid),
    segId: (objectById(oid) || {}).segId,
    type: (objectById(oid) || {}).type || '—',
    commonRange: meta.commonRange,
    cmpPeriodId: cmp.id,
    cmpLabel: cmp.label,
    positionMatch: meta.positionMatch,
    offsetText: meta.offsetText,
    coverageText: b && c ? coverageLabel(b.coverage) + ' / ' + coverageLabel(c.coverage) : '—',
    unit: b ? b.unit : 'm',
    benchText: b && c ? (b.bench === c.bench ? b.bench : b.bench + ' → ' + c.bench) : '—',
    qualityText: b && c ? qualityLabel(b.quality) + ' / ' + qualityLabel(c.quality) : '—',
    conclusion,
    reasons
  }
}

const pairRowsAll = computed(() => {
  const base = basePeriod.value
  if (!base) return []
  const rows = []
  for (const meta of objects.value) {
    for (const pid of cmpPeriodIds.value) {
      const cmp = periodById(pid)
      if (!cmp || cmp.id === base.id) continue
      rows.push(buildPair(meta, base, cmp))
    }
  }
  return rows
})

const pairRows = computed(() => {
  if (kpiFilter.value === 'ok' || kpiFilter.value === 'part' || kpiFilter.value === 'no') {
    return pairRowsAll.value.filter((r) => r.conclusion === kpiFilter.value)
  }
  return pairRowsAll.value
})

const conclusionOf = (oid, pid) => {
  const hit = pairRowsAll.value.find((r) => r.objectId === oid && r.cmpPeriodId === pid)
  return hit ? hit.conclusion : 'ok'
}

/* ------------------------------------------------------------------ 差异行 */
const makeDiff = (pair, metricKey, scope, bv, cv, base, cmp, bStat, cStat) => {
  const mm = METRIC_META[metricKey]
  const both = typeof bv === 'number' && typeof cv === 'number'
  const diff = both ? Number((cv - bv).toFixed(3)) : null
  let verdict = 'mute'
  if (both) {
    const t = mm.threshold
    if (mm.worse === 'down') verdict = diff < -t ? 'bad' : diff > t ? 'ok' : 'flat'
    else verdict = diff > t ? 'bad' : diff < -t ? 'ok' : 'flat'
  }
  return {
    key: pair.key + '-' + metricKey + '-' + scope,
    objectId: pair.objectId,
    objectName: pair.objectName,
    segId: pair.segId,
    segShort: segShort(pair.segId),
    mile: pair.mile,
    metric: metricKey,
    metricLabel: mm.label,
    unit: mm.unit,
    digits: mm.digits,
    scope,
    baseValue: both ? bv : null,
    cmpValue: both ? cv : null,
    diff,
    diffText: both ? (diff > 0 ? '+' : diff < 0 ? '-' : '') + num(Math.abs(diff), mm.digits) : '—',
    verdict,
    verdictText: both ? (verdict === 'bad' ? mm.bad : verdict === 'ok' ? mm.ok : mm.flat) : '缺测',
    baseCollectAt: base.collectAt,
    baseReceiveAt: base.receiveAt,
    baseSurveyNo: base.surveyNo,
    cmpCollectAt: cmp.collectAt,
    cmpReceiveAt: cmp.receiveAt,
    cmpSurveyNo: cmp.surveyNo,
    cmpPeriodId: cmp.id,
    cmpLabel: cmp.label,
    baseQuality: bStat ? bStat.quality : 'missing',
    cmpQuality: cStat ? cStat.quality : 'missing',
    basis: both ? mm.desc : '本期无有效测值，不按零变化处理，仅导出单期资料'
  }
}

const diffRowsBase = computed(() => {
  const base = basePeriod.value
  if (!base) return []
  const out = []
  for (const pair of pairRowsAll.value) {
    const meta = compareObjectById(pair.objectId)
    const cmp = periodById(pair.cmpPeriodId)
    if (!meta || !cmp) continue
    const b = statOf(pair.objectId, base.id)
    const c = statOf(pair.objectId, cmp.id)
    if (meta.points) {
      for (const p of pointsOf(pair.objectId)) {
        out.push(makeDiff(pair, 'depth', p.offset + ' · ' + p.code, p.values[base.id], p.values[cmp.id], base, cmp, b, c))
      }
    }
    const scope = meta.points ? '断面范围' : '对象范围'
    for (const mk of ['shoal', 'obstacle', 'beacon']) {
      out.push(makeDiff(pair, mk, scope, b ? b[mk] : null, c ? c[mk] : null, base, cmp, b, c))
    }
  }
  return out
})

const diffRows = computed(() => {
  let list = diffRowsBase.value
  if (objectId.value) list = list.filter((r) => r.objectId === objectId.value)
  if (fMetric.value) list = list.filter((r) => r.metric === fMetric.value)
  if (fQuality.value === 'pass') list = list.filter((r) => r.baseQuality === 'pass' && r.cmpQuality === 'pass')
  if (fQuality.value === 'issue') list = list.filter((r) => r.baseQuality !== 'pass' || r.cmpQuality !== 'pass')
  if (kpiFilter.value === 'gap') list = list.filter((r) => r.verdict === 'bad')
  else if (kpiFilter.value === 'ok' || kpiFilter.value === 'part' || kpiFilter.value === 'no') {
    list = list.filter((r) => conclusionOf(r.objectId, r.cmpPeriodId) === kpiFilter.value)
  }
  return list
})

const gapRows = computed(() =>
  diffRowsBase.value.filter((r) => r.verdict === 'bad').sort((a, b) => Math.abs(b.diff) - Math.abs(a.diff))
)

/* ------------------------------------------------------------------ 主题数据 */
// 逐点：同一坐标轴下同时给出两期原值与带符号差值，缺测不按零处理
const pointRows = computed(() => {
  if (!focusObject.value || !focusObject.value.points) return []
  const base = basePeriod.value
  const cmp = periodById(cmpPeriodIds.value[0] || '')
  if (!base || !cmp) return []
  return pointsOf(focusObject.value.objectId).map((p) => {
    const bv = p.values[base.id]
    const cv = p.values[cmp.id]
    const both = typeof bv === 'number' && typeof cv === 'number'
    const diff = both ? Number((cv - bv).toFixed(3)) : null
    let verdict = 'mute'
    if (both) verdict = diff < -0.1 ? 'bad' : diff > 0.02 ? 'ok' : 'flat'
    return {
      key: p.code,
      objectId: focusObject.value.objectId,
      code: p.code,
      offset: p.offset,
      baseValue: typeof bv === 'number' ? bv : null,
      cmpValue: typeof cv === 'number' ? cv : null,
      diff,
      diffText: both ? (diff > 0 ? '+' : diff < 0 ? '-' : '') + num(Math.abs(diff), 2) : '—',
      verdict,
      baseCollectAt: base.collectAt,
      baseSurveyNo: base.surveyNo,
      cmpCollectAt: cmp.collectAt,
      cmpSurveyNo: cmp.surveyNo
    }
  })
})

const FACILITY_STATE = {
  ok: { text: '正常', tone: 'success' },
  moved: { text: '移位', tone: 'warning' },
  missing: { text: '缺测', tone: 'danger' },
  pending: { text: '待核实', tone: 'info' }
}
const facilityRows = computed(() => {
  const base = basePeriod.value
  const cmp = periodById(cmpPeriodIds.value[0] || '')
  if (!base || !cmp) return []
  return objects.value
    .filter((o) => !o.points)
    .map((o) => {
      const b = statOr(o.objectId, base.id)
      const c = statOr(o.objectId, cmp.id)
      const stOf = (s) => (s.quality === 'missing' ? 'missing' : s.quality === 'pending' ? 'pending' : s.beacon ? 'ok' : 'moved')
      const bs = stOf(b)
      const cs = stOf(c)
      const ob = objectById(o.objectId) || {}
      return {
        objectId: o.objectId,
        objectName: objName(o.objectId),
        mile: ob.mile || '—',
        type: ob.type || '航标',
        stateText: bs === cs ? FACILITY_STATE[cs].text : FACILITY_STATE[bs].text + ' → ' + FACILITY_STATE[cs].text,
        tone: cs === 'ok' && bs === 'ok' ? 'success' : cs === 'missing' ? 'danger' : 'warning',
        baseLabel: base.label,
        cmpLabel: cmp.label,
        basePhotoText: b.quality === 'missing' ? '照片未回传' : '照片已回传 · ' + (b.beacon ? 2 : 1) + ' 张',
        basePhotoTone: b.quality === 'missing' ? 'miss' : 'ok',
        cmpPhotoText: c.quality === 'missing' ? '照片未回传' : '照片已回传 · ' + (c.beacon ? 2 : 1) + ' 张',
        cmpPhotoTone: c.quality === 'missing' ? 'miss' : 'ok',
        baseCollectText: '采集 ' + fmtDateTime(base.collectAt) + ' · 接收 ' + fmtDateTime(base.receiveAt),
        cmpCollectText: '采集 ' + fmtDateTime(cmp.collectAt) + ' · 接收 ' + fmtDateTime(cmp.receiveAt),
        note: c.note || b.note || (c.beacon ? '数量与状态一致，未发现位移' : '数量按 0 计，需人工确认后判定')
      }
    })
})

const HAZARD_STATE = {
  new: { text: '新增', tone: 'danger' },
  ongoing: { text: '持续', tone: 'warning' },
  closed: { text: '已销号', tone: 'success' },
  verify: { text: '待核实', tone: 'info' }
}
const hazardRows = computed(() =>
  HAZARD_ROWS.filter((h) => !segId.value || (objectById(h.objectId) || {}).segId === segId.value).map((h) => {
    const ob = objectById(h.objectId) || {}
    return {
      ...h,
      objectName: ob.name || h.objectId,
      segShort: segShort(ob.segId),
      mile: ob.mile || '—',
      stateText: HAZARD_STATE[h.state].text,
      tone: HAZARD_STATE[h.state].tone
    }
  })
)
const hazardBuckets = computed(() => {
  const list = hazardRows.value
  const count = (s) => list.filter((h) => h.state === s).length
  return [
    { key: 'new', label: '新增隐患', value: count('new'), foot: '本期新发现，须关联事件或成果', tone: 'bad' },
    { key: 'ongoing', label: '持续隐患', value: count('ongoing'), foot: '跨期仍存在，事件未销号', tone: 'warn' },
    { key: 'closed', label: '已销号', value: count('closed'), foot: '事件已销号且复测合格', tone: 'ok' },
    { key: 'verify', label: '待核实', value: count('verify'), foot: '缺测或编号未确认，不判已恢复', tone: 'info' }
  ]
})

/* ------------------------------------------------------------------ 联动定位 */
const locator = ref(null)
const kmOf = (mile) => {
  const m = /K(\d+)\+(\d+)/.exec(mile || '')
  return m ? Number(m[1]) + Number(m[2]) / 1000 : 0
}
const latLngAtMile = (seg, mile) => {
  if (!seg || !seg.path || seg.path.length < 2) return null
  const total = kmOf(seg.kmEnd) - kmOf(seg.kmStart)
  const t = total > 0 ? Math.max(0, Math.min(1, (kmOf(mile) - kmOf(seg.kmStart)) / total)) : 0
  const pos = t * (seg.path.length - 1)
  const i = Math.min(seg.path.length - 2, Math.floor(pos))
  const f = pos - i
  const a = seg.path[i]
  const b = seg.path[i + 1]
  return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]
}
const mapEl = ref(null)
let map = null
let marker = null
const focusMap = () => {
  if (!map || !locator.value) return
  const ob = objectById(locator.value.objectId)
  const seg = ob ? SEGMENTS.find((s) => s.id === ob.segId) : null
  const ll = seg ? latLngAtMile(seg, ob.mile) : null
  if (!ll) return
  if (marker) map.removeLayer(marker)
  marker = L.marker(ll, {
    icon: L.divIcon({
      className: 'cmp-mark-wrap',
      html: '<i></i><span>' + (ob.name || '') + '</span>',
      iconSize: [168, 30]
    })
  }).addTo(map)
  map.setView(ll, 13)
}
const initMap = () => {
  if (!mapEl.value || map) return
  map = L.map(mapEl.value, { zoomControl: true, attributionControl: false, preferCanvas: true })
  L.tileLayer(MAP_TILE, MAP_TILE_OPT).addTo(map)
  map.setView(MAP_DEFAULT_CENTER, 10)
  focusMap()
}
const setLocator = (payload) => {
  const ob = objectById(payload.objectId) || {}
  const seg = SEGMENTS.find((s) => s.id === ob.segId) || null
  const eventIds =
    payload.eventIds && payload.eventIds.length
      ? payload.eventIds
      : EVENT_ROWS.filter((e) => e.objectId === payload.objectId)
          .map((e) => e.id)
          .slice(0, 2)
  locator.value = {
    objectId: payload.objectId,
    objectName: ob.name || payload.objectId,
    segText: (seg ? seg.name : '—') + ' · ' + (ob.mile || '—'),
    source: payload.source,
    eventIds,
    achIds: payload.achIds && payload.achIds.length ? payload.achIds : chartPeriods.value.map((p) => p.achId),
    title: (payload.title ? payload.title + ' · ' : '') + (ob.name || payload.objectId)
  }
  focusId.value = payload.objectId
  nextTick(() => focusMap())
}

/* ------------------------------------------------------------------ KPI */
const kpis = computed(() => {
  const rows = pairRowsAll.value
  const ok = rows.filter((r) => r.conclusion === 'ok').length
  const part = rows.filter((r) => r.conclusion === 'part').length
  const no = rows.filter((r) => r.conclusion === 'no').length
  const depthDiffs = diffRowsBase.value.filter((r) => r.metric === 'depth' && typeof r.diff === 'number')
  const maxShoal = depthDiffs.length ? Math.min(...depthDiffs.map((r) => r.diff)) : null
  return [
    {
      key: 'all',
      label: '参与对比对象',
      value: objects.value.length,
      foot: '断面 ' + objects.value.filter((o) => o.points).length + ' 个 · 航标 ' + objects.value.filter((o) => !o.points).length + ' 座',
      tone: 'info'
    },
    { key: 'ok', label: '可比组数', value: ok, foot: '位置、覆盖、单位与基准一致', tone: 'ok' },
    { key: 'part', label: '部分可比', value: part, foot: '共同区段内判定，超出区段不下结论', tone: 'warn' },
    { key: 'no', label: '不可比', value: no, foot: '缺测或基准不一致，仅保留单期资料', tone: 'bad' },
    {
      key: 'gap',
      label: '差异超限',
      value: gapRows.value.length,
      foot: maxShoal == null ? '无水深差异' : '最大变浅 ' + num(Math.abs(maxShoal), 2) + ' m',
      tone: 'warn'
    }
  ]
})

// 第一张卡片代表「全部」，点击即清除过滤；其余卡片再次点击也清除
const toggleKpi = (key) => {
  if (key === 'all') {
    kpiFilter.value = ''
    return
  }
  kpiFilter.value = kpiFilter.value === key ? '' : key
}

/* ------------------------------------------------------------------ 结论区 */
// 整体结论：全部可比→可比；全部不可比→不可比；混合时记「部分可比」，
// 不可比组数在下方单独计数，避免用个别不可比对象否定整段结论
const overallConclusion = computed(() => {
  const rows = pairRowsAll.value
  if (!rows.length) return 'no'
  if (rows.every((r) => r.conclusion === 'ok')) return 'ok'
  if (rows.every((r) => r.conclusion === 'no')) return 'no'
  return 'part'
})
const incomparableCount = computed(() => pairRowsAll.value.filter((r) => r.conclusion === 'no').length)
const limitNotes = computed(() => {
  const seen = []
  for (const r of pairRowsAll.value) {
    for (const reason of r.reasons) {
      if (seen.indexOf(reason) < 0) seen.push(reason)
    }
  }
  return seen.slice(0, 4)
})
const suggestions = computed(() =>
  gapRows.value.slice(0, 4).map((r) => {
    const delta = r.diff == null ? '' : num(Math.abs(r.diff), r.digits) + ' ' + r.unit
    return r.objectName + ' · ' + r.metricLabel + r.verdictText + ' ' + delta + '（' + r.cmpLabel + ' 对比 ' + (basePeriod.value ? basePeriod.value.label : '基期') + '），建议安排复测'
  })
)
const periodSummary = computed(() => {
  const base = basePeriod.value ? basePeriod.value.label : '—'
  const cmps = chartPeriods.value
    .filter((p) => p.id !== basePeriodId.value)
    .map((p) => p.label)
    .join('、')
  return base + ' → ' + (cmps || '—')
})

/* ------------------------------------------------------------------ 图表 */
const secEl = ref(null)
const lineEl = ref(null)
let secChart = null
let lineChart = null

const chartEmptyOption = (text, sub) => ({
  animation: false,
  title: {
    text,
    subtext: sub,
    left: 'center',
    top: '40%',
    textStyle: { fontSize: 13, color: '#8a99ad', fontWeight: 'normal' },
    subtextStyle: { fontSize: 11, color: '#a9b6c6' }
  },
  xAxis: { show: false },
  yAxis: { show: false },
  series: []
})

const sectionOption = computed(() => {
  const pts = focusPoints.value
  const list = chartPeriods.value
  if (!pts.length) return chartEmptyOption('该对象为航标设施，没有水深测点', '切到「航标及设施」主题可对照状态与前后照片')
  const gapCount = pts.reduce((n, pt) => n + list.filter((p) => typeof pt.values[p.id] !== 'number').length, 0)
  return {
    animationDuration: 260,
    grid: { left: 52, right: 24, top: 46, bottom: 38 },
    tooltip: {
      trigger: 'axis',
      valueFormatter: (v) => (v === null || v === undefined ? '本期无有效测值' : num(v, 2) + ' m')
    },
    legend: { top: 4, itemWidth: 12, itemHeight: 8, textStyle: { fontSize: 11, color: '#5b6b80' } },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: pts.map((p) => p.offset),
      name: '断面点距',
      nameTextStyle: { fontSize: 11, color: '#8a99ad' },
      axisTick: { show: false },
      axisLine: { lineStyle: { color: '#dbe6f3' } },
      axisLabel: { fontSize: 11, color: '#7a8aa0' }
    },
    yAxis: {
      type: 'value',
      scale: true,
      name: '水深 (m)',
      nameTextStyle: { fontSize: 11, color: '#8a99ad' },
      axisLabel: { fontSize: 11, color: '#7a8aa0' },
      splitLine: { lineStyle: { color: '#f0f4fa' } }
    },
    series: list.map((p) => ({
      name: p.label + ' · ' + p.version,
      type: 'line',
      connectNulls: false,
      symbolSize: 6,
      lineStyle: { width: 2, color: periodColor(p.id) },
      itemStyle: { color: periodColor(p.id) },
      data: pts.map((pt) => (typeof pt.values[p.id] === 'number' ? pt.values[p.id] : null)),
      markLine:
        maintainDepth.value != null
          ? {
              silent: true,
              symbol: 'none',
              lineStyle: { color: '#e04a4a', type: 'dashed', width: 1 },
              label: {
                formatter: '维护 ' + num(maintainDepth.value, 1) + ' m',
                position: 'insideEndTop',
                fontSize: 10,
                color: '#c0392b'
              },
              data: [{ yAxis: maintainDepth.value }]
            }
          : undefined
    })),
    graphic: gapCount
      ? [
          {
            type: 'text',
            right: 22,
            bottom: 8,
            style: { text: '缺测 ' + gapCount + ' 点 · 断线处「本期无有效测值」', fill: '#c98a12', fontSize: 11 }
          }
        ]
      : []
  }
})

const lineOption = computed(() => {
  const oid = focusObject.value ? focusObject.value.objectId : ''
  const labels = COMPARE_PERIODS.map((p) => p.month)
  const minSeries = COMPARE_PERIODS.map((p) => statMin(oid, p.id))
  const avgSeries = COMPARE_PERIODS.map((p) => statAvg(oid, p.id))
  if (!minSeries.some((v) => v !== null)) {
    return chartEmptyOption('该对象没有水深测次，趋势无法绘制', '请选择断面或浅点带对象')
  }
  return {
    animationDuration: 260,
    grid: { left: 48, right: 20, top: 46, bottom: 32 },
    tooltip: {
      trigger: 'axis',
      valueFormatter: (v) => (v === null || v === undefined ? '本期无有效测值' : num(v, 2) + ' m')
    },
    legend: { top: 4, itemWidth: 12, itemHeight: 8, textStyle: { fontSize: 11, color: '#5b6b80' } },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: labels,
      axisTick: { show: false },
      axisLine: { lineStyle: { color: '#dbe6f3' } },
      axisLabel: { fontSize: 11, color: '#7a8aa0' }
    },
    yAxis: {
      type: 'value',
      scale: true,
      name: '水深 (m)',
      nameTextStyle: { fontSize: 11, color: '#8a99ad' },
      axisLabel: { fontSize: 11, color: '#7a8aa0' },
      splitLine: { lineStyle: { color: '#f0f4fa' } }
    },
    series: [
      {
        name: '最浅水深',
        type: 'line',
        connectNulls: false,
        data: minSeries,
        symbolSize: 6,
        lineStyle: { width: 2, color: '#006fff' },
        itemStyle: { color: '#006fff' },
        areaStyle: { color: 'rgba(0,111,255,.07)' },
        markLine:
          maintainDepth.value != null
            ? {
                silent: true,
                symbol: 'none',
                lineStyle: { color: '#e04a4a', type: 'dashed', width: 1 },
                label: {
                  formatter: '维护 ' + num(maintainDepth.value, 1) + ' m',
                  position: 'insideEndTop',
                  fontSize: 10,
                  color: '#c0392b'
                },
                data: [{ yAxis: maintainDepth.value }]
              }
            : undefined
      },
      {
        name: '平均水深',
        type: 'line',
        connectNulls: false,
        data: avgSeries,
        symbolSize: 5,
        lineStyle: { width: 1.5, color: '#01b27b', type: 'dashed' },
        itemStyle: { color: '#01b27b' }
      }
    ]
  }
})

const renderCharts = () => {
  if (secEl.value) {
    if (!secChart || secChart.isDisposed()) secChart = echarts.init(secEl.value)
    secChart.setOption(sectionOption.value, true)
  }
  if (lineEl.value) {
    if (!lineChart || lineChart.isDisposed()) lineChart = echarts.init(lineEl.value)
    lineChart.setOption(lineOption.value, true)
  }
}
const resizeCharts = () => {
  if (secChart) secChart.resize()
  if (lineChart) lineChart.resize()
}

/* ------------------------------------------------------------------ 交互 */
const checkedAt = ref(null)
const needRecalc = ref(false)

const toggleCmp = (id) => {
  if (id === basePeriodId.value) {
    ElMessage.info('该期次已作为基期，如需对比请先切换基期')
    return
  }
  const list = cmpPeriodIds.value.slice()
  const idx = list.indexOf(id)
  if (idx >= 0) list.splice(idx, 1)
  else {
    const max = cmpMode.value === 'three' ? 2 : 1
    if (list.length >= max) {
      ElMessage.warning(cmpMode.value === 'three' ? '三期对比最多选择 2 个对比期' : '两期对比只选 1 个对比期，可切换为三期')
      return
    }
    list.push(id)
  }
  if (!list.length) {
    ElMessage.warning('至少保留 1 个对比期')
    return
  }
  cmpPeriodIds.value = list
}

const checkComparability = () => {
  if (!can('compare.run')) {
    ElMessage.warning(permTip('compare.run'))
    return
  }
  checkedAt.value = Date.now()
  needRecalc.value = false
  const rows = pairRowsAll.value
  const ok = rows.filter((r) => r.conclusion === 'ok').length
  const no = rows.filter((r) => r.conclusion === 'no').length
  ElMessage.success('已核对 ' + rows.length + ' 组对象 × 期次：可比 ' + ok + ' 组，不可比 ' + no + ' 组；不可比对象仅保留单期资料')
}

const resetFilter = () => {
  segId.value = ''
  objectId.value = ''
  focusId.value = ''
  fMetric.value = ''
  fQuality.value = ''
  kpiFilter.value = ''
}

const reload = () => {
  role.value = role.value || 'analyst'
  basePeriodId.value = 'P-2609'
  cmpPeriodIds.value = ['P-2611']
  cmpMode.value = 'two'
  theme.value = 'scale'
  fVersion.value = 'all'
  locator.value = null
  segId.value = ''
  objectId.value = ''
  focusId.value = ''
  fMetric.value = ''
  fQuality.value = ''
  kpiFilter.value = ''
  checkedAt.value = null
  needRecalc.value = false
  manualNote.value = ''
  saved.value = SAVED_ANALYSES.map((s) => ({ ...s }))
  ElMessage.success('已按示例数据重置期次与筛选')
}

const onPairRowClick = (row) => {
  setLocator({ objectId: row.objectId, source: '可比性检查 · ' + row.cmpLabel, title: '可比性行' })
}
const onDiffRowClick = (row) => {
  const meta = compareObjectById(row.objectId)
  setLocator({
    objectId: row.objectId,
    source: '差异明细 · ' + row.metricLabel + ' · ' + row.scope,
    achIds: chartPeriods.value.map((p) => p.achId),
    title: meta && meta.points ? '差异行' : '数量差异行'
  })
}
const onPointRowClick = (row) => {
  setLocator({ objectId: row.objectId, source: '逐点原值 · ' + row.offset, title: '断面测点 ' + row.code })
}
const onFacilityRowClick = (row) => {
  setLocator({ objectId: row.objectId, source: '航标设施对照 · ' + row.baseLabel + ' → ' + row.cmpLabel, title: '航标设施' })
}
const onHazardRowClick = (row) => {
  setLocator({
    objectId: row.objectId,
    source: '隐患主题 · ' + row.stateText,
    eventIds: row.eventIds,
    achIds: row.achIds,
    title: row.category
  })
}

/* ------------------------------------------------------------------ 单期资料 */
const drawerOpen = ref(false)
const drawerObjectId = ref('')
const drawerMeta = computed(() => (drawerObjectId.value ? compareObjectById(drawerObjectId.value) : null))
const drawerPairs = computed(() => pairRowsAll.value.filter((r) => r.objectId === drawerObjectId.value))
const openPeriodDrawer = (row) => {
  drawerObjectId.value = row.objectId
  drawerOpen.value = true
}
const askChangePeriod = (row) => {
  focusId.value = row.objectId
  ElMessage.info('已定位到该对象；请在上方「对比期」中更换测次后重新检查可比性')
}
const askChangePeriodFromDrawer = () => {
  drawerOpen.value = false
  ElMessage.info('请在期次条或对比期下拉中更换测次后重新检查可比性')
}

/* ------------------------------------------------------------------ 保存与导出 */
const saved = ref(SAVED_ANALYSES.map((s) => ({ ...s })))
const manualNote = ref('')
const saveOpen = ref(false)
const saveForm = ref({ title: '', note: '', themeLabel: '', objectText: '' })

const openSave = () => {
  if (!can('compare.save')) {
    ElMessage.warning(permTip('compare.save'))
    return
  }
  saveForm.value = {
    title: (focusObject.value ? objName(focusObject.value.objectId) : '多期对比') + ' · 对比分析结论',
    note: '',
    themeLabel: themeLabel.value,
    objectText: focusObject.value ? objectNameWithMile(focusObject.value.objectId) : '全部对象（' + objects.value.length + ' 个）'
  }
  saveOpen.value = true
}
const submitSave = () => {
  if (!saveForm.value.title.trim()) {
    ElMessage.warning('分析主题必填')
    return
  }
  saved.value.unshift({
    id: 'CP-LOCAL-' + String(saved.value.length + 1).padStart(2, '0'),
    title: saveForm.value.title.trim(),
    periods: periodSummary.value,
    themeLabel: saveForm.value.themeLabel || themeLabel.value,
    objectText: saveForm.value.objectText || '全部对象',
    version: chartPeriods.value.map((p) => p.version).join(' / ') || fVersion.value,
    savedAt: Date.now(),
    by: '技术分析组',
    note: saveForm.value.note || manualNote.value || '未填写结论说明'
  })
  saveOpen.value = false
  ElMessage.success('分析结论已保存：对象、期次、成果版本与图表随结论留痕')
}

const exportOpen = ref(false)
const exportForm = ref({ scope: 'all', format: 'csv' })
const openExport = () => {
  if (!can('compare.export')) {
    ElMessage.warning(permTip('compare.export'))
    return
  }
  exportOpen.value = true
}
const submitExport = () => {
  const scope = exportForm.value.scope
  const count =
    scope === 'gap'
      ? gapRows.value.length
      : scope === 'incomparable'
        ? pairRowsAll.value.filter((r) => r.conclusion !== 'ok').length
        : diffRowsBase.value.length
  exportOpen.value = false
  ElMessage.success('已生成差异清单 ' + count + ' 行（' + (exportForm.value.format === 'csv' ? 'CSV' : 'XLSX') + '），含两期原值、测次与采集/接收时间')
}

/* ------------------------------------------------------------------ 监听与生命周期 */
const onBaseChange = () => {
  const list = cmpPeriodIds.value.filter((id) => id !== basePeriodId.value)
  if (!list.length) {
    const alt = COMPARE_PERIODS.find((p) => p.id !== basePeriodId.value)
    if (alt) list.push(alt.id)
  }
  cmpPeriodIds.value = list
  needRecalc.value = true
}

watch(basePeriodId, onBaseChange)
watch(cmpPeriodIds, () => { needRecalc.value = true }, { deep: true })
watch(cmpMode, () => {
  const max = cmpMode.value === 'three' ? 2 : 1
  if (cmpPeriodIds.value.length > max) cmpPeriodIds.value = cmpPeriodIds.value.slice(0, max)
})
watch(segId, () => {
  if (objectId.value) {
    const ob = objectById(objectId.value)
    if (ob && segId.value && ob.segId !== segId.value) objectId.value = ''
  }
})

// 切换成果版本：只保留版本范围内的期次；基期/对比期失效时自动回落到有效期次
watch(fVersion, () => {
  const list = periods.value
  if (!list.length) {
    fVersion.value = 'all'
    return
  }
  if (!list.some((p) => p.id === basePeriodId.value)) basePeriodId.value = list[list.length - 1].id
  const valid = cmpPeriodIds.value.filter((id) => list.some((p) => p.id === id) && id !== basePeriodId.value)
  cmpPeriodIds.value = valid.length ? valid : [list.find((p) => p.id !== basePeriodId.value).id]
  needRecalc.value = true
})

// 切换主题：对象集合变化，自动回到该主题下的首个可分析对象
watch(theme, async () => {
  const list = objects.value
  if (objectId.value && !list.some((o) => o.objectId === objectId.value)) objectId.value = ''
  if (focusId.value && !list.some((o) => o.objectId === focusId.value)) focusId.value = ''
  locator.value = null
  needRecalc.value = true
  await nextTick()
  renderCharts()
  initMap()
})

watch([basePeriodId, cmpPeriodIds, objectId, focusId, segId, cmpMode, fVersion], async () => {
  await nextTick()
  renderCharts()
  focusMap()
}, { deep: true })

onMounted(async () => {
  await nextTick()
  renderCharts()
  initMap()
  window.addEventListener('resize', resizeCharts)
})
onBeforeUnmount(() => {
  window.removeEventListener('resize', resizeCharts)
  if (map) {
    map.remove()
    map = null
    marker = null
  }
  if (secChart) {
    secChart.dispose()
    secChart = null
  }
  if (lineChart) {
    lineChart.dispose()
    lineChart = null
  }
})
</script>

<style scoped>
.pi-side .sw-panel-head .t {
  white-space: nowrap;
}
/* 标题区右侧控件靠右对齐 */
.sw-head .sp { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; justify-content: flex-end; }

/* KPI 可点击过滤 */
.sw-kpi { cursor: pointer; transition: box-shadow 0.15s; }
.sw-kpi.on { box-shadow: 0 0 0 2px #006fff inset; }

/* 期次条 */
.pi-period-strip { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 10px; }
.pi-period { border: 1px solid #eef2f8; border-radius: 5px; padding: 8px 10px; font-size: 12px; line-height: 1.75; cursor: pointer; background: #fff; }
.pi-period:hover { border-color: #b7d2f5; }
.pi-period.base { border-color: #006fff; background: #f4f9ff; }
.pi-period.on { border-color: #01b27b; background: #f3fdf8; }
.pi-period .t { display: flex; align-items: center; gap: 6px; font-weight: 700; color: #1845a0; margin-bottom: 2px; }
.pi-period .row { display: flex; gap: 6px; color: #7a8aa0; }
.pi-period .row b { color: #1f2d3d; font-weight: 600; }

/* 对比结果栅格内左右两列 */
.pi-left { display: flex; flex-direction: column; gap: 12px; min-width: 0; }
.pi-left > .sw-panel + .sw-panel { margin-top: 0; }
.pi-side { position: sticky; top: 12px; display: flex; flex-direction: column; gap: 12px; }
.pi-side > .sw-panel + .sw-panel { margin-top: 0; }

/* 图表容器固定高度 */
.pi-chart { width: 100%; height: 300px; }

/* 明细表单元格 */
.pi-cell-val { font-weight: 700; color: #163a6b; font-variant-numeric: tabular-nums; }
.pi-cell-time { font-size: 11px; color: #8a99ad; line-height: 1.5; }
.pi-scope { font-size: 12px; color: #5b6b80; }
.diff-bad { color: #c0392b; font-weight: 700; }
.diff-ok { color: #0d6b4c; }
.diff-flat { color: #7a8aa0; }

/* 依据条目 */
.pi-reason { position: relative; padding-left: 12px; font-size: 12px; color: #7a8aa0; line-height: 1.7; }
.pi-reason::before { content: "·"; position: absolute; left: 4px; }

/* 已保存分析 */
.pi-saved { padding: 7px 0; border-bottom: 1px dashed #eef2f8; font-size: 12px; }
.pi-saved:last-child { border-bottom: 0; }
.pi-saved .nm { color: #1f2d3d; font-weight: 600; }
.pi-saved .meta { color: #8a99ad; font-size: 11px; line-height: 1.6; }

@media (max-width: 1280px) {
  .pi-period-strip { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}

/* 逐点表 */
.cmp-points { margin-top: 6px; }
.cmp-points tbody tr { cursor: pointer; }
.cmp-points tbody tr:hover td { background: #f5f9ff; }

/* 航标及设施主题 */
.cmp-fac-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(420px, 1fr)); gap: 12px; }
.cmp-fac { border: 1px solid #eef2f8; border-radius: 6px; padding: 10px 12px; cursor: pointer; background: #fff; }
.cmp-fac:hover { border-color: #b7d2f5; }
.cmp-fac.on { box-shadow: 0 0 0 2px #006fff inset; }
.cmp-fac .hd { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; margin-bottom: 8px; }
.cmp-fac .hd b { font-size: 13px; color: #1f2a3a; }
.cmp-fac .pair { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.cmp-fac .ph .cap { font-size: 12px; color: #5b6b80; margin-bottom: 4px; }
.cmp-fac .ph .img { height: 118px; border-radius: 4px; display: flex; align-items: center; justify-content: center; font-size: 12px; letter-spacing: 1px; }
.cmp-fac .ph .img.ok { background: linear-gradient(135deg, #6aa9f4, #3672d6); color: #fff; }
.cmp-fac .ph .img.miss { background: repeating-linear-gradient(45deg, #f4f7fb, #f4f7fb 8px, #e9eff7 8px, #e9eff7 16px); color: #9aa8bb; border: 1px dashed #cdd8e6; }
.cmp-fac .ph .meta { font-size: 11px; color: #8a99ad; margin-top: 4px; line-height: 1.6; }
.cmp-fac .note { font-size: 12px; color: #5b6b80; margin-top: 8px; line-height: 1.65; }

/* 隐患主题 */
.cmp-haz-kpis { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px; margin-bottom: 10px; }
.cmp-haz { border: 1px solid #eef2f8; border-left-width: 3px; border-radius: 5px; padding: 8px 12px; background: #fff; }
.cmp-haz .k { font-size: 12px; color: #5b6b80; }
.cmp-haz .v { font-size: 22px; font-weight: 600; color: #1f2a3a; line-height: 1.3; }
.cmp-haz .f { font-size: 11px; color: #8a99ad; line-height: 1.5; }
.cmp-haz.bad { border-left-color: #e04a4a; }
.cmp-haz.warn { border-left-color: #e6a20b; }
.cmp-haz.ok { border-left-color: #01b27b; }
.cmp-haz.info { border-left-color: #8a99ad; }

/* 联动定位 */
.cmp-loc { display: grid; grid-template-columns: minmax(0, 1fr) 360px; gap: 12px; }
.cmp-map { height: 260px; border-radius: 5px; border: 1px solid #e6eef8; overflow: hidden; }
.cmp-loc-side { min-width: 0; }
.cmp-reasons .hd { font-size: 12px; color: #1f2a3a; font-weight: 600; margin-bottom: 6px; }
@media (max-width: 1400px) {
  .cmp-loc { grid-template-columns: 1fr; }
  .cmp-haz-kpis { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
</style>
