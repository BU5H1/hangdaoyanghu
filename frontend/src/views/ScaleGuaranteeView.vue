<template>
  <div class="sw-page">
    <el-breadcrumb class="sw-crumb" separator="/">
      <el-breadcrumb-item>航道养护尺度动态管理</el-breadcrumb-item>
      <el-breadcrumb-item>航道养护尺度预警管理</el-breadcrumb-item>
      <el-breadcrumb-item>保证率统计与排名</el-breadcrumb-item>
    </el-breadcrumb>

    <div class="sw-head">
      <div>
        <h1>保证率统计与排名</h1>
        <p class="sub">按周期、口径与标准版本汇算保证率、达标率、优良率与有效覆盖率；仅同周期同口径且覆盖达到确认条件的对象参与排名，缺测与未覆盖单列披露。</p>
      </div>
      <div class="sp">
        <span class="muted" style="font-size: 12px">历史批次</span>
        <el-select v-model="batchId" size="small" style="width: 208px">
          <el-option v-for="b in BATCHES" :key="b.id" :label="b.label" :value="b.id" />
        </el-select>
        <el-select v-model="role" size="small" style="width: 108px">
          <el-option v-for="r in ROLES" :key="r.value" :label="r.label" :value="r.value" />
        </el-select>
        <el-button size="small" @click="openFormula">查看口径</el-button>
        <el-button size="small" :disabled="!caliberConfigured" @click="openTrial">试算</el-button>
        <el-button size="small" type="primary" :disabled="!caliberConfigured" @click="openExport">生成报表</el-button>
      </div>
    </div>

    <div v-if="batch && batch.status !== 'confirmed'" class="sw-banner warn">
      <span class="ico">!</span>
      <div>
        <div class="sw-strong">{{ batch.status === 'unconfigured' ? '该周期尚未配置统计口径' : '当前为未确认批次' }}</div>
        <div>{{ batch.status === 'unconfigured' ? '可选择已确认周期查看结果，或先预览数据覆盖情况；预览不生成统计结果。' : '草稿批次仅供预览，正式报表须使用已确认批次并留存统计时点。' }}</div>
      </div>
    </div>

    <div v-if="caliberConfigured" class="sw-gr-kpis">
      <div v-for="c in metricCards" :key="c.key" class="sw-gr-card" :class="c.tone">
        <div class="k">
          <span>{{ c.name }}</span>
          <el-tag v-if="c.blocked" size="small" type="info" effect="plain">暂不可计算</el-tag>
          <span class="unit">{{ c.unit }}</span>
        </div>
        <div class="v">{{ c.rateText }}<span v-if="!c.blocked && c.rate != null" class="pct">%</span></div>
        <div class="frac">{{ c.fraction }}</div>
        <div class="exc">{{ c.blocked || ('被排除：' + c.excludedText) }}</div>
      </div>
    </div>

    <div class="sw-panel sw-filter">
      <el-select v-model="period" size="small" style="width: 154px">
        <el-option v-for="p in PERIODS" :key="p.value" :label="p.label" :value="p.value" />
      </el-select>
      <el-select v-model="fArea" size="small" placeholder="全部区域" clearable style="width: 124px">
        <el-option v-for="a in AREAS" :key="a.id" :label="a.name" :value="a.id" />
      </el-select>
      <el-select v-model="fUnit" size="small" placeholder="全部单位" clearable style="width: 140px">
        <el-option v-for="u in unitOptions" :key="u.id" :label="u.name" :value="u.id" />
      </el-select>
      <el-select v-model="fSegment" size="small" placeholder="全部航段" clearable style="width: 184px">
        <el-option v-for="s in segmentOptions" :key="s.id" :label="s.name + '（' + s.code + '）'" :value="s.id" />
      </el-select>
      <el-select v-model="caliber" size="small" style="width: 126px">
        <el-option v-for="c in CALIBERS" :key="c.value" :label="c.label" :value="c.value" />
      </el-select>
      <el-select v-model="std" size="small" style="width: 174px">
        <el-option v-for="s in STD_VERSIONS" :key="s.value" :label="s.label" :value="s.value" />
      </el-select>
      <el-select v-model="granularity" size="small" style="width: 106px">
        <el-option label="按航段" value="segment" />
        <el-option label="按单位" value="unit" />
        <el-option label="按区域" value="area" />
      </el-select>
      <span class="muted">默认显示最近已确认周期 · {{ batchLabel }}</span>
    </div>

    <div v-if="!caliberConfigured" class="sw-panel sw-preview">
      <div class="sw-panel-head">
        <span class="t">未配置口径的数据覆盖预览</span>
        <span class="sp muted">仅预览覆盖，不生成统计结果</span>
      </div>
      <div class="sw-preview-grid">
        <div><span class="label">覆盖航段</span><span class="val">{{ COVERAGE_PREVIEW.segments }} 个</span></div>
        <div><span class="label">计划里程</span><span class="val">{{ COVERAGE_PREVIEW.plannedKm }} km</span></div>
        <div><span class="label">有效覆盖</span><span class="val">{{ COVERAGE_PREVIEW.validKm }} km · {{ COVERAGE_PREVIEW.ratio }}%</span></div>
        <div><span class="label">可用测次</span><span class="val">{{ COVERAGE_PREVIEW.surveys }} 个</span></div>
        <div><span class="label">未覆盖</span><span class="val">{{ COVERAGE_PREVIEW.missingKm }} km</span></div>
      </div>
      <ul class="sw-preview-notes">
        <li v-for="(n, i) in COVERAGE_PREVIEW.notes" :key="i">{{ n }}</li>
      </ul>
    </div>

    <div v-if="!hasData" class="sw-panel">
      <div class="sw-empty">当前周期（{{ periodLabel }}）暂无已确认汇总数据：请选择 2026 年 10 月或 11 月，或先完成该周期的口径配置与确认。</div>
    </div>

    <template v-else-if="caliberConfigured">
      <div class="sw-split main-right">
        <div class="sw-col">
          <div class="sw-panel">
            <div class="sw-panel-head">
              <span class="t">周期趋势</span>
              <span class="sp muted">数据截止 {{ batch ? batch.cutoff : '—' }} · 规则 V2026.1</span>
            </div>
            <div class="sw-chart" ref="trendEl"></div>
            <div class="sw-sub">横轴为已汇算周期；断点表示该周期尚无已确认结果，不插值。</div>
          </div>

          <div class="sw-panel">
            <div class="sw-panel-head">
              <span class="t">排名</span>
              <div class="sp" style="display: flex; align-items: center; gap: 8px">
                <span class="muted">参与条件：有效观测 ≥ {{ MIN_OBS }} 次且覆盖率 ≥ {{ COVER_CONFIRM }}%</span>
                <el-select v-model="rankMetric" size="small" style="width: 106px">
                  <el-option v-for="m in rankMetricOptions" :key="m.key" :label="m.name" :value="m.key" />
                </el-select>
              </div>
            </div>
            <el-table :data="rankedRows" size="small" empty-text="当前口径下没有满足参与条件的对象" @row-click="openDrill">
              <el-table-column label="对象" min-width="200">
                <template #default="{ row }">
                  <div class="sw-seg-name">{{ row.name }}</div>
                  <div class="sw-seg-code">{{ row.sub }}</div>
                </template>
              </el-table-column>
              <el-table-column label="指标" width="92">
                <template #default>{{ rankMetricName }} · {{ caliberLabel }}</template>
              </el-table-column>
              <el-table-column label="分子 / 分母" width="126">
                <template #default="{ row }">
                  <span class="sw-mono">{{ row.n }} / {{ row.d }}</span>
                  <span class="muted"> {{ rankMetricUnit }}</span>
                </template>
              </el-table-column>
              <el-table-column label="覆盖率" width="98">
                <template #default="{ row }">
                  <span class="sw-mono" :class="{ 'sw-diff-bad': row.coverage < COVER_CONFIRM }">{{ row.coverage == null ? '—' : row.coverage + '%' }}</span>
                  <div class="sw-seg-code">{{ row.coveredKm }} / {{ row.planKm }} km</div>
                </template>
              </el-table-column>
              <el-table-column label="名次" width="62">
                <template #default="{ row }">
                  <span class="sw-rank" :class="'top' + (row.rank <= 3 ? row.rank : '')">{{ row.rank }}</span>
                </template>
              </el-table-column>
              <el-table-column label="变动" width="120">
                <template #default="{ row }">
                  <div v-if="row.rankChange != null" class="sw-mono" :class="row.rankChange > 0 ? 'sw-up' : row.rankChange < 0 ? 'sw-down' : 'muted'">
                    {{ row.rankChange > 0 ? '↑' + row.rankChange : row.rankChange < 0 ? '↓' + Math.abs(row.rankChange) : '—' }}
                    <span v-if="row.rateChange != null"> · {{ row.rateChange > 0 ? '+' : '' }}{{ row.rateChange }} pt</span>
                  </div>
                  <span v-else class="muted">新入榜</span>
                </template>
              </el-table-column>
            </el-table>
            <div class="sw-sub">同值按确认规则并列，名次取相同值；并列对象按编号稳定排序，金/银/铜仅作显示标记。</div>
          </div>

          <div class="sw-panel">
            <div class="sw-panel-head">
              <span class="t">不足条件对象（单列，不参与排名）</span>
              <span class="sp muted">{{ insufficientRows.length }} 个</span>
            </div>
            <el-table :data="insufficientRows" size="small" empty-text="无不足条件对象">
              <el-table-column prop="name" label="对象" min-width="180" />
              <el-table-column label="原因" min-width="220">
                <template #default="{ row }">{{ row.reasons.join('；') }}</template>
              </el-table-column>
              <el-table-column label="分子 / 分母" width="116">
                <template #default="{ row }"><span class="sw-mono">{{ row.n }} / {{ row.d }}</span></template>
              </el-table-column>
              <el-table-column label="覆盖率" width="96">
                <template #default="{ row }">{{ row.coverage == null ? '—' : row.coverage + '%' }}</template>
              </el-table-column>
              <el-table-column label="说明" min-width="150">
                <template #default="{ row }"><span class="muted">{{ row.total === 0 ? '本期无有效成果，暂不可计算' : '比率代表性不足，仅供核对' }}</span></template>
              </el-table-column>
            </el-table>
          </div>

          <div class="sw-panel">
            <div class="sw-panel-head">
              <span class="t">计算版本</span>
              <span class="sp muted">复算须新存版本并保留前后差异</span>
            </div>
            <div class="sw-version-list">
              <div v-for="(v, i) in versions" :key="v.id" class="sw-version" :class="{ latest: i === versions.length - 1 }">
                <div class="vt">
                  <span class="sw-strong">{{ v.id }}</span>
                  <span>{{ v.label }}</span>
                  <el-tag v-if="i === versions.length - 1" size="small" type="success" effect="plain">当前版本</el-tag>
                </div>
                <div class="vm">{{ fmtDateTime(v.at) }} · {{ v.by }} · {{ v.note }}</div>
                <div v-if="v.delta" class="vd">{{ v.delta }}</div>
              </div>
            </div>
            <div class="sw-actions">
              <el-button size="small" :disabled="!canEdit" @click="openRecompute">发起复算</el-button>
              <span class="muted">补测成果采用后可复算，确认后新存版本，不覆盖历史版本。</span>
            </div>
          </div>
        </div>

        <div class="sw-col">
          <div class="sw-panel">
            <div class="sw-panel-head">
              <span class="t">口径与例值</span>
              <el-tag size="small" type="warning" effect="plain">{{ FORMULA_EXAMPLE.status }}</el-tag>
            </div>
            <div class="sw-check" v-for="m in METRICS" :key="m.key">
              <div class="nm">{{ m.name }}<span class="sw-unit-tag">{{ m.unit }}</span></div>
              <div class="std">{{ m.formula }}</div>
            </div>
            <div class="sw-formula-box">
              <div class="fb-title">例值（{{ FORMULA_EXAMPLE.status }}）</div>
              <div class="fb-row"><span>应评</span><b>{{ FORMULA_EXAMPLE.dueHours }} h</b><span>有效</span><b>{{ FORMULA_EXAMPLE.validHours }} h</b><span>其中达标</span><b>{{ FORMULA_EXAMPLE.passHours }} h</b></div>
              <div class="fb-row"><span>保证率</span><b>{{ FORMULA_EXAMPLE.guarantee }}%</b><span>覆盖率</span><b>{{ FORMULA_EXAMPLE.coverage }}%</b><span>缺测</span><b>{{ FORMULA_EXAMPLE.missingHours }} h</b></div>
            </div>
            <div class="sw-note">优良条件未定义或分母为零时显示「暂不可计算」；例值与算法均为{{ FORMULA_EXAMPLE.status }}。</div>
            <el-button size="small" text type="primary" @click="openFormula">查看完整口径说明</el-button>
          </div>

          <div class="sw-panel">
            <div class="sw-panel-head">
              <span class="t">缺失与未覆盖披露</span>
              <span class="sp muted">{{ gaps.length }} 项</span>
            </div>
            <div v-if="!gaps.length" class="sw-empty">本期无缺失航段</div>
            <table v-else class="sw-compare">
              <thead><tr><th>航段</th><th>缺测 / 覆盖</th><th>原因</th></tr></thead>
              <tbody>
                <tr v-for="g in gaps" :key="g.segmentId">
                  <td>{{ g.name }}<div class="sw-seg-code">{{ g.unitName }}</div></td>
                  <td class="sw-mono">{{ g.missing }} 次<div class="sw-seg-code">{{ g.coveredKm }} / {{ g.planKm }} km</div></td>
                  <td class="muted">{{ g.reason }}</td>
                </tr>
              </tbody>
            </table>
            <div class="sw-sub">缺测不计入分母，但必须在报表与本页同时披露，避免保证率虚高。</div>
          </div>

          <div class="sw-panel">
            <div class="sw-panel-head"><span class="t">统计与排名规则</span></div>
            <ul class="sw-rule-list">
              <li>仅同周期、同口径、同标准版本的对象互相比较；跨周期只作趋势观察。</li>
              <li>覆盖率低于 {{ COVER_CONFIRM }}% 或有效观测不足 {{ MIN_OBS }} 次的对象单列，不参与名次。</li>
              <li>同值对象名次并列，排序按对象编号稳定处理；并列规则须在报表中注明。</li>
              <li>补数复算后生成新版本，前后差异与统计时点随版本留存。</li>
            </ul>
            <div class="sw-sub">浅点提示：当前明细对象在册浅点以成果核查页采用结果为准。</div>
          </div>
        </div>
      </div>
    </template>

    <el-dialog v-model="formulaVisible" title="统计口径与例值" width="720px" destroy-on-close>
      <el-tag size="small" type="warning" effect="plain" style="margin-bottom: 8px">{{ FORMULA_EXAMPLE.status }}</el-tag>
      <div class="sw-check" v-for="m in METRICS" :key="m.key">
        <div class="nm">{{ m.name }}<span class="sw-unit-tag">{{ m.unit }}</span></div>
        <div class="std">{{ m.formula }}</div>
        <div class="sw-sub">{{ m.desc }}</div>
      </div>
      <div class="sw-formula-box" style="margin-top: 10px">
        <div class="fb-title">例值计算</div>
        <div class="fb-row"><span>应评</span><b>{{ FORMULA_EXAMPLE.dueHours }} h</b><span>有效评价</span><b>{{ FORMULA_EXAMPLE.validHours }} h</b><span>其中达标</span><b>{{ FORMULA_EXAMPLE.passHours }} h</b><span>缺测</span><b>{{ FORMULA_EXAMPLE.missingHours }} h</b></div>
        <div class="fb-row"><span>保证率</span><b>{{ FORMULA_EXAMPLE.guarantee }}%</b><span>覆盖率</span><b>{{ FORMULA_EXAMPLE.coverage }}%</b></div>
      </div>
      <div class="sw-note">{{ FORMULA_EXAMPLE.note }}</div>
      <ul class="sw-rule-list">
        <li v-for="(n, i) in FORMULA_NOTES" :key="i">{{ n }}</li>
      </ul>
      <template #footer>
        <el-button size="small" @click="formulaVisible = false">关闭</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="trialVisible" title="试算" width="640px" destroy-on-close>
      <div class="sw-note info">试算按当前筛选与口径即时汇算，不生成统计版本；确认无误后再生成报表。</div>
      <table class="sw-compare">
        <thead><tr><th>指标</th><th>分子 / 分母</th><th>结果</th><th>公式代入</th></tr></thead>
        <tbody>
          <tr v-for="t in trialRows" :key="t.key">
            <td>{{ t.name }}</td>
            <td class="sw-mono">{{ t.n }} / {{ t.d }} {{ t.unit }}</td>
            <td class="sw-mono">{{ t.rateText }}</td>
            <td class="muted">{{ t.sub }}</td>
          </tr>
        </tbody>
      </table>
      <div class="sw-field-grid three">
        <div class="sw-field"><span class="label">周期</span><span class="val">{{ periodLabel }}</span></div>
        <div class="sw-field"><span class="label">口径</span><span class="val">{{ caliberLabel }}</span></div>
        <div class="sw-field"><span class="label">批次 / 时点</span><span class="val">{{ batchLabel }} · {{ batch ? batch.cutoff : '—' }}</span></div>
      </div>
      <template #footer>
        <el-button size="small" @click="trialVisible = false">关闭</el-button>
        <el-button size="small" type="primary" @click="trialVisible = false; openExport()">生成报表</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="recomputeVisible" title="发起复算" width="660px" destroy-on-close>
      <div class="sw-note info">复算只使用已采用的补测成果；确认后新存计算版本，历史版本不覆盖。</div>
      <div v-if="preview.applied" class="sw-banner warn">
        <span class="ico">!</span>
        <div>当前周期已完成补测复算，如需再次复算请先补入新的成果。</div>
      </div>
      <table class="sw-compare">
        <thead><tr><th>补测内容</th><th>航段</th><th>补入观测</th><th>其中达标</th><th>新增覆盖</th></tr></thead>
        <tbody>
          <tr v-for="d in preview.deltas" :key="d.segmentId">
            <td>{{ d.name }}</td>
            <td class="sw-mono">{{ d.segmentId }}</td>
            <td class="sw-mono">+{{ d.total }} 次</td>
            <td class="sw-mono">+{{ d.guarantee }} 次</td>
            <td class="sw-mono">{{ d.coverageKm ? '+' + d.coverageKm + ' km' : '—' }}</td>
          </tr>
        </tbody>
      </table>
      <table class="sw-compare" style="margin-top: 8px">
        <thead><tr><th>指标</th><th>复算前</th><th>复算后</th><th>变化</th></tr></thead>
        <tbody>
          <tr v-for="r in recomputeRows" :key="r.key">
            <td>{{ r.name }}</td>
            <td class="sw-mono">{{ r.beforeText }}</td>
            <td class="sw-mono">{{ r.afterText }}</td>
            <td class="sw-mono">{{ r.deltaText }}</td>
          </tr>
        </tbody>
      </table>
      <div class="sw-note">确认后生成 {{ nextVersionId }} 版本，并记录补测内容、操作人与统计时点。</div>
      <template #footer>
        <el-button size="small" @click="recomputeVisible = false">取消</el-button>
        <el-button size="small" type="primary" :disabled="preview.applied || !canEdit" @click="confirmRecompute">确认复算并保存版本</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="exportVisible" title="生成统计报表" width="640px" destroy-on-close>
      <div class="sw-field-grid three">
        <div class="sw-field"><span class="label">统计周期</span><span class="val">{{ meta.period }}</span></div>
        <div class="sw-field"><span class="label">口径</span><span class="val">{{ meta.caliber }}</span></div>
        <div class="sw-field"><span class="label">评价粒度</span><span class="val">{{ meta.granularity }}</span></div>
        <div class="sw-field"><span class="label">历史批次</span><span class="val">{{ meta.batch }}</span></div>
        <div class="sw-field"><span class="label">标准版本</span><span class="val">{{ meta.std }}</span></div>
        <div class="sw-field"><span class="label">统计时点</span><span class="val">{{ meta.cutoff }}</span></div>
        <div class="sw-field"><span class="label">区域 / 单位</span><span class="val">{{ meta.area }} / {{ meta.unit }}</span></div>
        <div class="sw-field"><span class="label">规则版本</span><span class="val">{{ meta.rule }}</span></div>
        <div class="sw-field"><span class="label">计算版本</span><span class="val">{{ meta.versions }}</span></div>
      </div>
      <div class="sw-note info">{{ meta.coverageNote }}</div>
      <div class="sw-sub">{{ meta.note }}</div>
      <template #footer>
        <el-button size="small" @click="exportVisible = false">取消</el-button>
        <el-button size="small" type="primary" @click="doExport">下载 CSV</el-button>
      </template>
    </el-dialog>

    <el-drawer v-model="drillVisible" :title="drillTitle" size="760px" destroy-on-close>
      <template v-if="drillData">
        <div class="sw-drill-path">
          <span v-for="(p, i) in drillData.path" :key="i" class="path-item">
            <span class="lv">{{ p.level }}</span>{{ p.name }}<span v-if="i < drillData.path.length - 1" class="sep">›</span>
          </span>
        </div>
        <div class="sw-panel-head"><span class="t">层级汇总</span><span class="sp muted">同一周期同一口径</span></div>
        <el-table :data="drillData.rows" size="small">
          <el-table-column prop="level" label="级别" width="72" />
          <el-table-column prop="name" label="对象" min-width="180" />
          <el-table-column label="分子 / 分母" width="120">
            <template #default="{ row }"><span class="sw-mono">{{ row.guarantee }} / {{ row.total }}</span></template>
          </el-table-column>
          <el-table-column label="保证率" width="88">
            <template #default="{ row }">{{ row.rate == null ? '暂不可计算' : row.rate + '%' }}</template>
          </el-table-column>
          <el-table-column label="覆盖率" width="96">
            <template #default="{ row }">{{ row.coverage == null ? '—' : row.coverage + '%' }}</template>
          </el-table-column>
          <el-table-column label="缺测" width="72">
            <template #default="{ row }">{{ row.missing }} 次</template>
          </el-table-column>
        </el-table>

        <div class="sw-panel-head" style="margin-top: 12px"><span class="t">原始判定</span><span class="sp muted">可追溯到测次与测点</span></div>
        <el-table :data="drillData.judgments" size="small" empty-text="无可展示判定">
          <el-table-column prop="segment" label="航段" min-width="140" />
          <el-table-column label="日期" width="118"><template #default="{ row }">{{ fmtDate(row.at) }}</template></el-table-column>
          <el-table-column prop="surveyId" label="测次" width="116" />
          <el-table-column label="实测 / 基线" width="126"><template #default="{ row }">{{ row.actual }} / {{ row.baseline }} m</template></el-table-column>
          <el-table-column label="判定" width="80"><template #default="{ row }"><el-tag size="small" :type="row.pass ? 'success' : 'danger'" effect="plain">{{ row.pass ? '达标' : '未达标' }}</el-tag></template></el-table-column>
          <el-table-column prop="note" label="说明" />
        </el-table>

        <div class="sw-panel-head" style="margin-top: 12px"><span class="t">缺测清单</span><span class="sp muted">{{ drillData.gaps.length }} 项</span></div>
        <el-table :data="drillData.gaps" size="small" empty-text="该对象无缺测">
          <el-table-column prop="name" label="航段" min-width="160" />
          <el-table-column label="缺测" width="80"><template #default="{ row }">{{ row.missing }} 次</template></el-table-column>
          <el-table-column label="覆盖" width="130"><template #default="{ row }">{{ row.coveredKm }} / {{ row.planKm }} km</template></el-table-column>
          <el-table-column prop="reason" label="原因" />
        </el-table>
        <div class="sw-sub">下钻数据仅用于核对当前批次；补数后须复算并新存版本，历史版本判定不回写。</div>
      </template>
    </el-drawer>
  </div>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { ElMessage } from 'element-plus'
import * as echarts from 'echarts'
import {
  PERIODS, METRICS, CALIBERS, STD_VERSIONS, BATCHES, COVERAGE_PREVIEW, FORMULA_EXAMPLE, FORMULA_NOTES,
  MIN_OBS, COVER_CONFIRM, summary, rankRows, trendOf, drillOf, gapRows, recomputePreview, applySupplement,
  exportMeta, RECOMPUTE_VERSIONS, SAMPLE_TAG
} from '../mock/scale-guarantee.js'
import { AREAS, UNITS, SEGMENTS, ROLES, fmtDate, fmtDateTime } from '../mock/scale-common.js'

const role = ref('admin')
const rolePerm = computed(() => ROLES.find((r) => r.value === role.value) || ROLES[3])
const canEdit = computed(() => !!rolePerm.value.canEdit)

const batchId = ref('BT-2026-11-02')
const period = ref('2026-11')
const fArea = ref('')
const fUnit = ref('')
const fSegment = ref('')
const caliber = ref('depth')
const std = ref('plan-2026.1')
const granularity = ref('segment')
const rankMetric = ref('guarantee')
const dataVersion = ref(0)
let syncing = false

const batch = computed(() => BATCHES.find((b) => b.id === batchId.value) || null)
const batchLabel = computed(() => (batch.value ? batch.value.label : '—'))
const batchStatus = computed(() => (batch.value ? (batch.value.status === 'confirmed' ? '已确认' : batch.value.status === 'draft' ? '草稿' : '未配置口径') : ''))
const periodLabel = computed(() => (PERIODS.find((p) => p.value === period.value) || {}).label || period.value)
const caliberLabel = computed(() => (CALIBERS.find((c) => c.value === caliber.value) || {}).label || caliber.value)
const caliberDesc = computed(() => (CALIBERS.find((c) => c.value === caliber.value) || {}).desc || '')
const caliberConfigured = computed(() => (CALIBERS.find((c) => c.value === caliber.value) || {}).configured !== false)
const stdLabel = computed(() => (STD_VERSIONS.find((s) => s.value === std.value) || {}).label || std.value)

const unitOptions = computed(() => (fArea.value ? UNITS.filter((u) => u.areaId === fArea.value) : UNITS))
const segmentOptions = computed(() => {
  let list = SEGMENTS
  if (fArea.value) list = list.filter((s) => s.areaId === fArea.value)
  if (fUnit.value) list = list.filter((s) => s.unitId === fUnit.value)
  return list
})
watch(fArea, () => {
  if (fUnit.value && !unitOptions.value.some((u) => u.id === fUnit.value)) fUnit.value = ''
  if (fSegment.value && !segmentOptions.value.some((s) => s.id === fSegment.value)) fSegment.value = ''
})
watch(fUnit, () => {
  if (fSegment.value && !segmentOptions.value.some((s) => s.id === fSegment.value)) fSegment.value = ''
})
watch(batchId, () => {
  const b = batch.value
  if (!b) return
  syncing = true
  period.value = b.period
  if (b.std) std.value = b.std
  nextTick(() => { syncing = false })
})
watch(period, () => {
  if (syncing) return
  const hit = BATCHES.find((b) => b.period === period.value && b.status === 'confirmed') || BATCHES.find((b) => b.period === period.value)
  if (hit && hit.id !== batchId.value) batchId.value = hit.id
})

const sum = computed(() => {
  dataVersion.value
  return summary(period.value, caliber.value)
})
const hasData = computed(() => sum.value.guarantee.d > 0)

const metricCards = computed(() => METRICS.map((m) => {
  const s = sum.value[m.key] || { n: null, d: null, rate: null, unit: m.unit, excludedText: '' }
  const blocked = !!s.blocked
  return {
    key: m.key,
    name: m.name,
    tone: m.tone,
    unit: s.unit || m.unit,
    n: s.n,
    d: s.d,
    rate: s.rate,
    blocked: s.blocked,
    rateText: blocked || s.rate == null ? '暂不可计算' : Number(s.rate).toFixed(1),
    fraction: blocked || s.n == null ? '分母缺失，暂不出数' : s.n + ' / ' + s.d + ' ' + (s.unit || m.unit),
    excludedText: blocked ? s.blocked : (s.excludedText || '—')
  }
}))

const rankData = computed(() => {
  dataVersion.value
  return rankRows(period.value, granularity.value, rankMetric.value, caliber.value)
})
function filterRows(rows) {
  let list = rows
  if (fArea.value) list = list.filter((r) => r.areaId === fArea.value)
  if (fUnit.value) list = list.filter((r) => r.unitId === fUnit.value)
  if (fSegment.value && granularity.value === 'segment') list = list.filter((r) => r.id === fSegment.value)
  return list
}
const rankedRows = computed(() => filterRows(rankData.value.ranked))
const insufficientRows = computed(() => filterRows(rankData.value.insufficient))
const rankMetricName = computed(() => (METRICS.find((m) => m.key === rankMetric.value) || {}).name || '保证率')
const rankMetricUnit = computed(() => (METRICS.find((m) => m.key === rankMetric.value) || {}).unit || '次')
const rankMetricOptions = computed(() => METRICS.filter((m) => m.key !== 'coverage'))
const gaps = computed(() => gapRows(period.value))
const versions = computed(() => {
  dataVersion.value
  return RECOMPUTE_VERSIONS.slice()
})

const trend = computed(() => { dataVersion.value; return trendOf(caliber.value) })
const trendEl = ref(null)
let chart = null
function renderChart() {
  if (!trendEl.value) return
  const rows = trend.value
  if (!rows.length) return
  if (!chart) chart = echarts.init(trendEl.value)
  const label = (v) => (v == null ? '—' : v)
  chart.setOption({
    grid: { left: 44, right: 26, top: 34, bottom: 34 },
    tooltip: {
      trigger: 'axis',
      formatter: (ps) => {
        const first = ps[0] || {}
        const lines = [first.name]
        ps.forEach((p) => lines.push(p.marker + p.seriesName + '：' + label(p.value) + (p.value == null ? '' : '%')))
        return lines.join('<br/>')
      }
    },
    legend: { data: ['保证率', '达标率', '优良率', '覆盖率'], right: 6, top: 0, itemWidth: 12, itemHeight: 8, textStyle: { fontSize: 11 } },
    xAxis: { type: 'category', data: rows.map((r) => r.label), axisLabel: { fontSize: 11, color: '#5b6f8c' }, axisTick: { show: false } },
    yAxis: { type: 'value', max: 100, min: 0, axisLabel: { formatter: '{value}%', fontSize: 10, color: '#8a99ad' }, splitLine: { lineStyle: { color: '#eef2f8' } } },
    series: [
      { name: '保证率', type: 'line', data: rows.map((r) => r.guarantee), symbolSize: 7, lineStyle: { color: '#006fff', width: 2 }, itemStyle: { color: '#006fff' }, label: { show: true, formatter: (p) => (p.value == null ? '' : p.value + '%'), fontSize: 10, color: '#006fff' } },
      { name: '达标率', type: 'line', data: rows.map((r) => r.compliance), symbolSize: 5, lineStyle: { color: '#019c6c', width: 1.6 }, itemStyle: { color: '#019c6c' } },
      { name: '优良率', type: 'line', data: rows.map((r) => r.excellent), symbolSize: 5, lineStyle: { color: '#8b6bd6', width: 1.4, type: 'dashed' }, itemStyle: { color: '#8b6bd6' }, connectNulls: false },
      { name: '覆盖率', type: 'line', data: rows.map((r) => r.coverage), symbolSize: 5, lineStyle: { color: '#d9930b', width: 1.4, type: 'dotted' }, itemStyle: { color: '#d9930b' } }
    ]
  }, true)
  chart.resize()
}
function onResize() { if (chart) chart.resize() }

const drillVisible = ref(false)
const drillRow = ref(null)
const drillTitle = computed(() => (drillRow.value ? '下钻 · ' + drillRow.value.name : '下钻'))
const drillData = computed(() => {
  if (!drillRow.value) return null
  return drillOf(period.value, granularity.value, drillRow.value.id, caliber.value)
})
function openDrill(row) {
  drillRow.value = row
  drillVisible.value = true
}

const formulaVisible = ref(false)
function openFormula() { formulaVisible.value = true }

const trialVisible = ref(false)
const trialRows = computed(() => METRICS.map((m) => {
  const s = sum.value[m.key]
  const blocked = !!s.blocked || s.rate == null
  return {
    key: m.key,
    name: m.name,
    n: s.n == null ? '—' : s.n,
    d: s.d == null ? '—' : s.d,
    unit: s.unit || m.unit,
    rateText: blocked ? '暂不可计算' : s.rate + '%',
    sub: blocked ? (s.blocked || '分母为零') : s.n + ' ÷ ' + s.d + ' = ' + s.rate + '%'
  }
}))
function openTrial() { trialVisible.value = true }

const recomputeVisible = ref(false)
const preview = computed(() => {
  dataVersion.value
  return recomputePreview(period.value, caliber.value)
})
const recomputeRows = computed(() => METRICS.map((m) => {
  const b = preview.value.before[m.key]
  const a = preview.value.after[m.key]
  const blocked = !!(b.blocked || a.blocked)
  const beforeText = blocked ? '暂不可计算' : (b.rate + '%（' + b.n + '/' + b.d + '）')
  const afterText = blocked ? '暂不可计算' : (a.rate + '%（' + a.n + '/' + a.d + '）')
  const delta = blocked ? '—' : ((a.rate - b.rate) > 0 ? '+' : '') + Number((a.rate - b.rate).toFixed(1)) + ' pt'
  return { key: m.key, name: m.name, beforeText, afterText, deltaText: delta }
}))
const nextVersionId = computed(() => 'V' + (RECOMPUTE_VERSIONS.length + 1))
function openRecompute() { recomputeVisible.value = true }
function confirmRecompute() {
  if (!canEdit.value) return
  const ok = applySupplement(period.value, caliber.value)
  if (!ok) return
  dataVersion.value += 1
  recomputeVisible.value = false
  ElMessage.success('演示：已按补测成果复算，并新存版本 ' + RECOMPUTE_VERSIONS[RECOMPUTE_VERSIONS.length - 1].id)
}

const exportVisible = ref(false)
const meta = computed(() => exportMeta({
  period: period.value, caliber: caliber.value, area: fArea.value, unit: fUnit.value,
  granularity: granularity.value, batch: batchId.value, std: std.value
}))
function openExport() { exportVisible.value = true }
function csvCell(v) { return '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"' }
function doExport() {
  const NL = String.fromCharCode(10)
  const BOM = String.fromCharCode(65279)
  const head = ['统计周期', '口径', '粒度', '对象', '指标', '分子', '分母', '单位', '比率%', '覆盖率%', '名次', '变动', '缺测']
  const rows = rankedRows.value.map((r) => [meta.value.period, meta.value.caliber, meta.value.granularity, r.name, rankMetricName.value,
    r.n, r.d, rankMetricUnit.value, r.rate, r.coverage, r.rank, r.rankChange == null ? '新入榜' : r.rankChange, r.missing])
  const extra = insufficientRows.value.map((r) => [meta.value.period, meta.value.caliber, meta.value.granularity, r.name, rankMetricName.value,
    r.n, r.d, rankMetricUnit.value, r.rate, r.coverage, '不参与排名', r.reasons.join('；'), r.missing])
  const ver = RECOMPUTE_VERSIONS.map((v) => ['计算版本', v.id, v.label, v.by, fmtDateTime(v.at), v.note, v.delta])
  const header = [
    ['# 统计周期', meta.value.period, '口径', meta.value.caliber, '粒度', meta.value.granularity],
    ['# 历史批次', meta.value.batch, '标准版本', meta.value.std],
    ['# 统计时点', meta.value.cutoff, '规则', meta.value.rule],
    ['# 范围', meta.value.area, meta.value.unit, '计算版本', meta.value.versions],
    ['# 覆盖说明', meta.value.coverageNote],
    ['# 说明', meta.value.note]
  ]
  const lines = header.concat([head]).concat(rows).concat(extra).concat(ver).map((r) => r.map(csvCell).join(','))
  const blob = new Blob([BOM + lines.join(NL)], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const el = document.createElement('a')
  el.href = url
  el.download = '保证率统计和排名_' + period.value + '.csv'
  el.click()
  URL.revokeObjectURL(url)
  exportVisible.value = false
  ElMessage.success('已导出 ' + rows.length + ' 行排名、' + extra.length + ' 行不足条件对象与版本记录')
}

watch([period, caliber, granularity, rankMetric, dataVersion], () => {
  if (hasData.value) nextTick(renderChart)
})
watch(caliber, () => {
  if (rankMetric.value === 'excellent') rankMetric.value = 'guarantee'
})
onMounted(() => {
  window.addEventListener('resize', onResize)
  if (hasData.value) nextTick(renderChart)
})
onBeforeUnmount(() => {
  window.removeEventListener('resize', onResize)
  if (chart) { chart.dispose(); chart = null }
})
</script>

<style scoped>
.sw-head .sp { display: flex; align-items: center; justify-content: flex-end; gap: 8px; flex-wrap: nowrap; }
.sw-head .sp .muted { white-space: nowrap; }
.sw-up { color: #019c6c; }
.sw-down { color: #e04a4a; }
.sw-gr-card .pct { font-size: 16px; margin-left: 1px; }
.sw-formula-box { border: 1px dashed #cfe2ff; border-radius: 5px; padding: 9px 11px; background: #f7fbff; margin: 8px 0; }
.sw-formula-box .fb-title { font-size: 12px; color: #1845a0; font-weight: 600; margin-bottom: 6px; }
.sw-formula-box .fb-row { display: flex; gap: 6px; flex-wrap: wrap; align-items: center; font-size: 12px; line-height: 1.9; }
.sw-formula-box .fb-row span { color: #7a8aa0; }
.sw-formula-box .fb-row b { color: #163a6b; margin-right: 10px; }
.sw-unit-tag { margin-left: 6px; font-size: 10px; color: #6b7f9c; background: #f1f5fb; border-radius: 3px; padding: 0 4px; }
.sw-preview-grid { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 8px; }
.sw-preview-grid .label { display: block; font-size: 11px; color: #8a99ad; }
.sw-preview-grid .val { font-size: 14px; color: #163a6b; font-weight: 600; }
.sw-preview-notes { margin: 8px 0 0; padding-left: 18px; font-size: 12px; color: #5b6f8c; line-height: 1.8; }
.sw-rule-list { margin: 0; padding-left: 18px; font-size: 12px; color: #5b6f8c; line-height: 1.9; }
.sw-version-list { display: flex; flex-direction: column; gap: 6px; }
.sw-version { border: 1px solid #e6edf6; border-radius: 4px; padding: 7px 10px; background: #fbfdff; }
.sw-version.latest { border-color: #bcd3f2; background: #f4f9ff; }
.sw-version .vt { display: flex; align-items: center; gap: 8px; font-size: 12px; color: #163a6b; }
.sw-version .vm { font-size: 11px; color: #7a8aa0; margin-top: 2px; }
.sw-version .vd { font-size: 11px; color: #019c6c; margin-top: 2px; }
.sw-drill-path { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; margin-bottom: 10px; font-size: 12px; }
.sw-drill-path .path-item { background: #f4f8ff; border: 1px solid #dbe8fb; border-radius: 12px; padding: 2px 10px; color: #163a6b; }
.sw-drill-path .path-item .lv { color: #8a99ad; margin-right: 4px; }
.sw-drill-path .sep { color: #8a99ad; margin-left: 6px; }
:deep(.el-table__row) { cursor: pointer; }
</style>