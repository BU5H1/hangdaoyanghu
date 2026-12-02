<template>
  <div class="sw-page">
    <el-breadcrumb class="sw-crumb" separator="/">
      <el-breadcrumb-item>航道养护尺度动态管理</el-breadcrumb-item>
      <el-breadcrumb-item>航道养护巡查信息管理</el-breadcrumb-item>
      <el-breadcrumb-item>巡查问题库建设</el-breadcrumb-item>
    </el-breadcrumb>

    <!-- 标题：业务说明 + 岗位 / 刷新 / 新增条目 -->
    <div class="sw-head pi-lib-head">
      <div>
        <h1>巡查问题库建设</h1>
        <p class="sub">按浅点 / 碍航物 / 航标异常 / 设施损坏四类维护条目：左树筛分类，右侧按关键词、等级、航段与状态过滤；抽屉分「问题定义 / 处置与责任 / 版本」，可试配校验命中单位与冲突项，授权岗位发布或停用。发布仅对新事件生效，历史事件保留命中版本。</p>
      </div>
      <div class="sp">
        <span class="sw-sample">{{ SAMPLE_TAG }}</span>
        <el-select v-model="role" size="small" style="width: 150px">
          <el-option v-for="r in ROLES" :key="r.value" :label="r.label" :value="r.value" />
        </el-select>
        <el-button size="small" @click="reload">刷新</el-button>
        <el-tooltip :disabled="can('standard.edit')" :content="permTip('standard.edit')" placement="top">
          <span><el-button size="small" type="primary" :disabled="!can('standard.edit')" @click="openCreate">新增条目</el-button></span>
        </el-tooltip>
      </div>
    </div>

    <!-- KPI：可点选过滤 -->
    <div class="sw-kpis five">
      <div v-for="k in kpis" :key="k.key" class="sw-kpi" :class="[k.tone, { on: kpiFilter === k.key }]" @click="toggleKpi(k.key)">
        <div class="k">{{ k.label }}</div>
        <div class="v">{{ k.value }}</div>
        <div class="f">{{ k.foot }}</div>
      </div>
    </div>

    <!-- 筛选面板 -->
    <div class="sw-panel sw-filter">
      <el-input v-model="kw" size="small" placeholder="问题编码 / 标准名称 / 适用范围" clearable style="width: 230px" />
      <el-select v-model="fLevel" size="small" placeholder="等级" clearable style="width: 110px">
        <el-option v-for="o in dictOptions('level')" :key="o.value" :label="o.label" :value="o.value" />
      </el-select>
      <el-select v-model="fSeg" size="small" placeholder="适用航段" clearable style="width: 160px">
        <el-option v-for="s in SEGMENTS" :key="s.id" :label="s.name" :value="s.id" />
      </el-select>
      <el-select v-model="fStatus" size="small" placeholder="状态" clearable style="width: 118px">
        <el-option v-for="o in dictOptions('standardStatus')" :key="o.value" :label="o.label" :value="o.value" />
      </el-select>
      <el-button size="small" @click="resetFilter">重置</el-button>
      <span class="grow"></span>
      <span class="muted">共 {{ filtered.length }} 条 · 已发布 {{ publishedCount }} 条 · 累计引用 {{ refTotal }} 次</span>
    </div>

    <!-- 左树右清单 -->
    <div class="sw-split wide-left">
      <div class="sw-col">
        <div class="sw-panel">
          <div class="sw-panel-head">
            <div class="t">问题分类</div>
            <div class="sp"></div>
            <el-tooltip :disabled="can('standard.edit')" :content="permTip('standard.edit')" placement="top">
              <span><el-button size="small" text type="primary" :disabled="!can('standard.edit')" @click="addCategory">新增分类</el-button></span>
            </el-tooltip>
          </div>
          <el-tree ref="treeRef" class="sw-tree" :data="treeData" node-key="id" :props="{ label: 'label', children: 'children' }"
            default-expand-all highlight-current :expand-on-click-node="false" @node-click="onNode">
            <template #default="{ data }">
              <span class="sw-tree-node"><span class="sw-seg-name">{{ data.label }}</span><span class="sw-seg-code">{{ data.count }}</span></span>
            </template>
          </el-tree>
          <div class="sw-note" style="margin-top: 8px">
            分类仅影响筛选与统计；问题编码（PRB-*）与判定标准编号（IS-*）创建后不可修改。{{ CATEGORY_NOTES[activeCat] || '选择二级分类可查看该类取证重点。' }}
          </div>
        </div>
      </div>

      <div class="sw-col">
        <div class="sw-panel">
          <div class="sw-panel-head"><div class="t">问题条目清单</div><div class="sp"></div><span class="muted">{{ rangeText }}</span></div>
          <div class="sw-note" style="margin-bottom: 8px">
            状态口径：草稿未提交确认；待发布已提交确认、等授权岗位发布；已发布为当前时间在生效区间内，参与新事件匹配；已停用为人工停用或区间届满，历史引用保留命中版本。
          </div>
          <el-table :data="filtered" height="560" size="small" stripe highlight-current-row @row-click="openDrawer">
            <el-table-column label="问题编码" width="140">
              <template #default="{ row }"><div class="sw-strong sw-mono">{{ row.code }}</div><div class="muted sw-mono">{{ row.id }}</div></template>
            </el-table-column>
            <el-table-column label="标准名称" min-width="188">
              <template #default="{ row }"><div class="sw-strong">{{ row.name }}</div><div class="muted">{{ row.category }} · {{ row.objectType }}类对象</div></template>
            </el-table-column>
            <el-table-column label="等级" width="76">
              <template #default="{ row }"><span class="sw-level" :class="levelCls(row.level)">{{ dictLabel('level', row.level) }}</span></template>
            </el-table-column>
            <el-table-column label="责任单位" width="112">
              <template #default="{ row }">{{ unitName(row.unitId) }}</template>
            </el-table-column>
            <el-table-column label="适用范围" width="152">
              <template #default="{ row }"><div>{{ scopeText(row) }}</div><div class="muted">{{ row.status === 'published' ? dueText(row.effectTo) : '未生效' }}</div></template>
            </el-table-column>
            <el-table-column label="版本" width="64">
              <template #default="{ row }"><span class="sw-mono">{{ row.version }}</span></template>
            </el-table-column>
            <el-table-column label="生效时间" width="108">
              <template #default="{ row }">{{ fmtDate(row.effectFrom) }}</template>
            </el-table-column>
            <el-table-column label="状态" width="84">
              <template #default="{ row }"><el-tag size="small" :type="statusTone(row.status)">{{ dictLabel('standardStatus', row.status) }}</el-tag></template>
            </el-table-column>
            <el-table-column label="引用" width="96">
              <template #default="{ row }">
                <el-button link type="primary" size="small" @click.stop="openRefs(row)">{{ row.refCount }} 次 · 反查</el-button>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="72" fixed="right">
              <template #default="{ row }">
                <el-button link type="primary" size="small" @click.stop="openDrawer(row)">详情</el-button>
              </template>
            </el-table-column>
            <template #empty>
              <div class="sw-empty">当前分类与筛选条件下没有问题条目；新增条目后才会出现在这里。</div>
            </template>
          </el-table>
        </div>

        <div class="sw-panel">
          <div class="sw-panel-head"><div class="t">判定标准（IS-*）</div><div class="sp"></div><span class="muted">共 {{ rows.length }} 条 · 每条问题条目对应一份版本化标准</span></div>
          <div class="sw-tag-row">
            <span v-for="s in rows" :key="s.id" class="pi-chip" :class="s.status === 'published' ? 'ok' : s.status === 'stopped' ? 'bad' : 'warn'" @click="openDrawer(s)">
              {{ s.id }} · {{ s.version }} · {{ dictLabel('standardStatus', s.status) }}
            </span>
          </div>
          <div class="sw-note" style="margin-top: 6px">PRB-* 为问题条目编码（创建后不可改），IS-2026-* 为对应判定标准版本；发布后仅对新事件生效。</div>
        </div>
      </div>
    </div>

    <!-- 条目维护抽屉：问题定义 / 处置与责任 / 版本 -->
    <el-drawer v-model="drawerOpen" size="900px" :title="draft ? draft.code + ' · ' + (draft.name || '新建问题条目') : '问题条目'">
      <template v-if="draft">
        <div class="pi-hero sw-panel">
          <div v-for="c in heroCells" :key="c.k" class="pi-hero-cell">
            <div class="k">{{ c.k }}</div><div class="v" :class="{ 'sw-mono': c.mono }">{{ c.v }}</div>
          </div>
        </div>
        <div class="pi-hero-note">问题编码与判定标准编号创建后不可修改；引用次数为累计值，反查仅展示示例事件。{{ isCreate ? '当前为新建条目，保存草稿后进入清单。' : '' }}</div>

        <el-tabs v-model="tab" class="sw-detail-tabs">
          <el-tab-pane label="问题定义" name="def">
            <el-form :model="draft" label-width="92px" size="small" class="lib-form">
              <el-form-item label="标准名称" required><el-input v-model="draft.name" placeholder="如：航道浅点（水深不足）" /></el-form-item>
              <div class="sw-field-grid two">
                <el-form-item label="类别" required>
                  <el-select v-model="draft.category" style="width: 100%" @change="onCategoryChange">
                    <el-option v-for="c in CATEGORY_TREE" :key="c.id" :label="c.name" :value="c.name" />
                  </el-select>
                </el-form-item>
                <el-form-item label="等级" required>
                  <el-select v-model="draft.level" style="width: 100%"><el-option v-for="o in dictOptions('level')" :key="o.value" :label="o.label" :value="o.value" /></el-select>
                </el-form-item>
                <el-form-item label="适用对象"><el-input v-model="draft.objectType" placeholder="断面 / 航标 / 设施 / 碍航物" /></el-form-item>
                <el-form-item label="问题编码"><el-input :model-value="draft.code" disabled /></el-form-item>
              </div>
              <el-form-item label="标准描述" required>
                <el-input v-model="draft.definition" type="textarea" :rows="3" placeholder="写清现象与判定对象，作为移动端提示语" />
              </el-form-item>
              <el-form-item label="描述模板">
                <el-input v-model="draft.template" type="textarea" :rows="2" placeholder="使用 {字段} 占位，保存后原样下发移动端" />
                <div class="sw-note">模板占位须与「现场必填要素」一致；发布时缺占位字段会提示。</div>
              </el-form-item>
              <el-form-item label="必填要素">
                <el-select v-model="draft.requiredFields" multiple collapse-tags style="width: 100%" placeholder="选择现场采集必填项">
                  <el-option v-for="f in REQUIRED_FIELD_OPTIONS" :key="f" :label="f" :value="f" />
                </el-select>
              </el-form-item>
              <el-form-item label="等级依据">
                <el-input v-model="draft.levelBasis" type="textarea" :rows="2" placeholder="按阈值或范围写明一般 / 较重 / 严重" />
              </el-form-item>
              <el-form-item label="判定要点">
                <el-input v-model="pointsText" type="textarea" :rows="3" placeholder="一行一条，如：以本航次实测水深为准" />
                <div class="sw-note">一行一条；发布前至少一条，移动端按顺序展示。</div>
              </el-form-item>
            </el-form>
            <div class="sw-drawer-sec"><div class="st">典型照片占位</div>
              <div class="pi-photo-grid">
                <div v-for="p in detail.photos" :key="p.label" class="pi-photo" :class="{ missing: p.missing }">
                  <span class="mark">{{ p.missing ? '待补' : '示例' }}</span>{{ p.label }}<br />{{ p.note }}
                </div>
                <div v-if="!detail.photos.length" class="pi-photo missing">尚未挂接典型案例照片</div>
              </div>
              <div class="sw-note">照片为演示占位；发布前至少两张可复用照片，缺失的在现场记录中提示补拍。</div>
            </div>
          </el-tab-pane>

          <el-tab-pane label="处置与责任" name="duty">
            <el-form :model="draft" label-width="92px" size="small" class="lib-form">
              <div class="sw-field-grid two">
                <el-form-item label="责任单位" required>
                  <el-select v-model="draft.unitId" style="width: 100%"><el-option v-for="u in UNITS" :key="u.id" :label="u.name" :value="u.id" /></el-select>
                </el-form-item>
                <el-form-item label="适用航段">
                  <el-select v-model="draft.segIds" multiple collapse-tags clearable style="width: 100%" placeholder="不选表示全域">
                    <el-option v-for="s in SEGMENTS" :key="s.id" :label="s.name" :value="s.id" />
                  </el-select>
                </el-form-item>
                <el-form-item label="生效开始" required><el-date-picker v-model="draft.effectFrom" type="date" style="width: 100%" /></el-form-item>
                <el-form-item label="生效结束" required><el-date-picker v-model="draft.effectTo" type="date" style="width: 100%" /></el-form-item>
              </div>
              <el-form-item label="建议措施">
                <el-input v-model="draft.measures" type="textarea" :rows="3" placeholder="发布通告、设置标志、疏浚或维修建议" />
              </el-form-item>
            </el-form>

            <div class="sw-drawer-sec"><div class="st">规则试配</div>
              <div class="pi-trial">
                <div class="sw-tag-row" style="margin-top: 0">
                  <el-select v-model="trialSeg" size="small" style="width: 168px"><el-option v-for="s in SEGMENTS" :key="s.id" :label="s.name" :value="s.id" /></el-select>
                  <el-select v-model="trialCat" size="small" style="width: 122px"><el-option v-for="c in CATEGORY_TREE" :key="c.id" :label="c.name" :value="c.name" /></el-select>
                  <el-select v-model="trialLevel" size="small" style="width: 104px"><el-option v-for="o in dictOptions('level')" :key="o.value" :label="o.label" :value="o.value" /></el-select>
                  <el-button size="small" type="primary" plain @click="runTrial">试配</el-button>
                </div>
                <div v-if="trial" class="lib-trial-res">
                  <template v-if="trial.hit">
                    <div>示例 {{ segName(trial.seg) }} · {{ trial.cat }} · {{ dictLabel('level', trial.lv) }} → 命中 <b>{{ unitName(trial.hit.unitId) }}</b> · 规则 <b>{{ trial.hit.id }} {{ trial.hit.version }}</b> · 冲突项 无</div>
                    <div class="muted">命中原因：类别、等级一致，航段在适用范围内，且当前时间在生效区间内。</div>
                  </template>
                  <template v-else-if="trial.list.length > 1">
                    <div>冲突项 {{ trial.list.map((r) => r.code).join('、') }}（同类别同等级、范围与有效期重叠）→ <b>待人工分派</b></div>
                    <div class="muted">命中单位：{{ trial.list.map((r) => unitName(r.unitId)).join(' / ') }}；需先合并或调整有效期后再发布。</div>
                  </template>
                  <template v-else>
                    <div>无唯一结果 → <b>待人工分派</b></div>
                    <div class="muted">同范围已发布「{{ trial.cat }}」条目 {{ trial.sameCat }} 条，但等级不匹配或范围不覆盖；派单复核岗按现场记录指定承办单位。</div>
                  </template>
                </div>
                <div v-else class="muted">选择示例航段、类别与等级后点击「试配」，只读校验命中单位、规则版本与冲突项。</div>
              </div>
              <div class="sw-note">试配不写回；无唯一结果按「待人工分派」交派单复核岗指定承办单位。</div>
              <div v-if="draftConflicts.length" class="sw-banner bad">
                与 {{ draftConflicts.map((c) => c.code).join('、') }} 类别、等级、适用范围与有效期重叠，保存/发布前需调整，否则派单有歧义。
              </div>
              <div v-else class="sw-note">冲突检查：同类别 + 同等级 + 航段重叠 + 有效期重叠，当前与已发布条目无歧义。</div>
            </div>
          </el-tab-pane>

          <el-tab-pane label="版本" name="ver">
            <div class="sw-drawer-sec"><div class="st">版本信息</div>
              <div class="sw-field-grid three">
                <div class="sw-field"><div class="label">版本号</div><div class="val sw-mono">{{ draft.version }}</div></div>
                <div class="sw-field"><div class="label">当前状态</div><div class="val">{{ dictLabel('standardStatus', draft.status) }}</div></div>
                <div class="sw-field"><div class="label">生效区间</div><div class="val">{{ fmtDate(draft.effectFrom) }} 至 {{ fmtDate(draft.effectTo) }}</div></div>
                <div class="sw-field"><div class="label">生效时间</div><div class="val">{{ fmtDate(draft.effectFrom) }}</div></div>
                <div class="sw-field"><div class="label">停用时间</div><div class="val">{{ draft.status === 'stopped' ? fmtDate(draft.effectTo) : '未停用' }}</div></div>
                <div class="sw-field"><div class="label">最后下发</div><div class="val">{{ detail.sync ? fmtDateTime(detail.sync.at) : '未下发' }}</div></div>
              </div>
            </div>

            <div class="sw-drawer-sec"><div class="st">变更对比（旧值 / 新值 / 修改理由）</div>
              <el-table v-if="changedFields.length" :data="changedFields" size="small" class="lib-change">
                <el-table-column prop="label" label="字段" width="104" />
                <el-table-column label="旧值" min-width="200"><template #default="{ row }"><span class="muted">{{ row.oldText || '—' }}</span></template></el-table-column>
                <el-table-column label="新值" min-width="200"><template #default="{ row }"><b>{{ row.newText || '—' }}</b></template></el-table-column>
              </el-table>
              <div v-else class="sw-empty">当前编辑未改动字段；修改任意字段后会在此并列旧值与新值。</div>
              <el-form label-width="92px" size="small" class="lib-form" style="margin-top: 8px">
                <el-form-item label="修改理由">
                  <el-input v-model="changeReason" type="textarea" :rows="2" :placeholder="needReason ? '已发布 / 待发布条目变更必填，写入变更记录后仅对新事件生效' : '选填，写入变更记录'" />
                  <div class="sw-note">{{ needReason ? '该条目已发布或已提交，提交确认前必须填写修改理由。' : '草稿变更可不填理由；提交确认后按岗位权限发布。' }}</div>
                </el-form-item>
              </el-form>
            </div>

            <div class="sw-drawer-sec"><div class="st">变更记录</div>
              <div v-if="detail.history.length" class="sw-timeline">
                <div v-for="(h, i) in detail.history" :key="i" class="sw-tl-item" :class="{ done: i === 0 }">
                  <div class="h">{{ h.version }} · {{ fmtDateTime(h.at) }} <b>{{ h.field }}</b></div>
                  <div class="n">旧：{{ h.oldVal }}</div>
                  <div class="n">新：{{ h.newVal }}</div>
                  <div class="t">{{ h.reason }}（{{ h.by }}）</div>
                </div>
              </div>
              <div v-else class="sw-empty">该条目尚无变更记录。</div>
            </div>

            <div class="sw-drawer-sec"><div class="st">移动端下发与同步结果</div>
              <div v-if="detail.sync" class="pi-trial lib-sync">
                <div>下发 {{ fmtDateTime(detail.sync.at) }} · 终端 {{ detail.sync.clients }} 台 · {{ detail.sync.result }}</div>
                <div class="muted">{{ detail.sync.note }}</div>
                <el-button size="small" text type="primary" @click="openSync">查看同步结果</el-button>
              </div>
              <div v-else class="sw-empty">草稿尚未下发；发布后由移动端拉取有效条目，此处显示同步结果。</div>
              <div class="sw-note">同步判定依据：全部终端在一个回传周期内拉取成功记「已同步」；有离线终端记「部分同步」，恢复联网后自动补拉。</div>
            </div>

            <div class="sw-drawer-sec"><div class="st">引用事件（反查）</div>
              <el-table :data="refEvents" size="small" height="204" @row-click="openEventRef">
                <el-table-column prop="id" label="事件号" width="140" />
                <el-table-column label="对象 / 里程" min-width="140"><template #default="{ row }">{{ row.mile }} · {{ row.category }}</template></el-table-column>
                <el-table-column label="采集（发现）" width="140"><template #default="{ row }">{{ fmtDateTime(row.foundAt) }}</template></el-table-column>
                <el-table-column label="平台接收" width="140"><template #default="{ row }">{{ fmtDateTime(row.receivedAt) }}</template></el-table-column>
                <el-table-column label="原用版本" width="92"><template #default="{ row }">{{ row.snap.version || '未命中' }}</template></el-table-column>
                <el-table-column label="当时责任单位" width="104"><template #default="{ row }">{{ row.snap.unitId ? unitName(row.snap.unitId) : '待分派' }}</template></el-table-column>
                <el-table-column label="操作" width="86">
                  <template #default="{ row }">
                    <el-tooltip :disabled="canEventDetail" content="查看事件明细需派单复核岗" placement="top">
                      <span><el-button link type="primary" size="small" :disabled="!canEventDetail" @click.stop="openEventRef(row)">明细</el-button></span>
                    </el-tooltip>
                  </template>
                </el-table-column>
                <template #empty><div class="sw-empty">暂无引用事件：该条目尚未被事件单命中，或命中记录仍在移动端待同步。</div></template>
              </el-table>
              <div class="sw-note">命中版本为事件发生时的规则版本，发布新版本不回写历史；点击行可回看当时责任单位与处置建议。</div>
            </div>

            <div class="sw-drawer-sec"><div class="st">引用成果（取证）</div>
              <el-table :data="refAchs" size="small" height="176">
                <el-table-column prop="id" label="成果编号" width="146" />
                <el-table-column label="成果名称 / 类型" min-width="186">
                  <template #default="{ row }"><div>{{ row.name }}</div><div class="muted">{{ dictLabel('achType', row.type) }} · {{ row.version }}</div></template>
                </el-table-column>
                <el-table-column label="采集时间" width="148"><template #default="{ row }">{{ fmtDateTime(row.collectAt) }}</template></el-table-column>
                <el-table-column label="平台接收" width="148"><template #default="{ row }">{{ fmtDateTime(row.receiveAt) }}</template></el-table-column>
                <el-table-column label="关联方式" width="94">
                  <template #default="{ row }"><span class="pi-chip" :class="isMarked(row) ? 'ok' : ''">{{ isMarked(row) ? '已标注' : '按范围' }}</span></template>
                </el-table-column>
                <template #empty><div class="sw-empty">暂无引用成果；成果归档时标注该问题编码后会出现在这里。</div></template>
              </el-table>
              <div class="sw-note">「按范围」成果不计入引用统计，仅按航段与对象类型作为取证线索。</div>
            </div>
          </el-tab-pane>
        </el-tabs>

        <div class="sw-actions">
          <el-tooltip :disabled="can('standard.edit')" :content="permTip('standard.edit')" placement="top">
            <span><el-button size="small" :disabled="!can('standard.edit')" @click="saveDraft">保存草稿</el-button></span>
          </el-tooltip>
          <el-tooltip :disabled="can('standard.edit')" :content="permTip('standard.edit')" placement="top">
            <span><el-button size="small" type="primary" :disabled="!can('standard.edit')" @click="submitConfirm">提交确认</el-button></span>
          </el-tooltip>
          <el-tooltip :disabled="can('standard.publish')" :content="permTip('standard.publish')" placement="top">
            <span><el-button size="small" type="success" plain :disabled="!can('standard.publish') || draft.status === 'published' || draft.status === 'stopped'" @click="publishEntry">发布</el-button></span>
          </el-tooltip>
          <el-tooltip :disabled="can('standard.publish')" :content="permTip('standard.publish')" placement="top">
            <span><el-button size="small" type="danger" plain :disabled="!can('standard.publish') || draft.status !== 'published'" @click="stopEntry">停用</el-button></span>
          </el-tooltip>
          <el-tooltip :disabled="can('standard.publish')" :content="permTip('standard.publish')" placement="top">
            <span><el-button size="small" :disabled="!can('standard.publish')" @click="openMerge">合并条目</el-button></span>
          </el-tooltip>
          <span class="muted lib-foot-note">发布 / 停用仅业务管理员可操作；无该岗位时按钮置灰，条目与引用数据仍可见。</span>
        </div>
      </template>
    </el-drawer>

    <!-- 历史事件回看 -->
    <el-dialog v-model="eventOpen" :title="eventRef ? '历史事件回看 · ' + eventRef.id : '历史事件回看'" width="900px">
      <template v-if="eventRef">
        <div class="pi-hero sw-panel lib-ev-hero">
          <div v-for="c in eventCells" :key="c.k" class="pi-hero-cell">
            <div class="k">{{ c.k }}</div><div class="v" :class="{ 'sw-mono': c.mono }">{{ c.v }}</div>
          </div>
        </div>
        <div class="sw-drawer-sec"><div class="st">命中时的规则与责任单位</div>
          <div class="sw-field-grid three">
            <div class="sw-field"><div class="label">规则版本</div><div class="val sw-mono">{{ eventRef.snap.stdId ? eventRef.snap.stdId + ' ' + eventRef.snap.version : '未命中标准' }}</div></div>
            <div class="sw-field"><div class="label">当时责任单位</div><div class="val">{{ eventRef.snap.unitId ? unitName(eventRef.snap.unitId) : '待人工分派' }}</div></div>
            <div class="sw-field"><div class="label">命中时间</div><div class="val">{{ fmtDateTime(eventRef.snap.at) }}</div></div>
          </div>
          <div class="sw-note">{{ eventRef.snap.note || '事件保存命中时的规则版本与责任单位，后续发布不回写。' }}</div>
        </div>
        <div class="sw-drawer-sec"><div class="st">当时的处置建议</div>
          <div class="sw-note" style="margin-top: 0">{{ eventRef.snap.measures || '未命中标准，按未登记问题先处置并补建条目。' }}</div>
        </div>
        <div class="sw-drawer-sec"><div class="st">该条目后续变更</div>
          <div v-if="laterChanges.length" class="sw-timeline">
            <div v-for="(h, i) in laterChanges" :key="i" class="sw-tl-item" :class="{ done: i === 0 }">
              <div class="h">{{ h.version }} · {{ fmtDateTime(h.at) }} <b>{{ h.field }}</b></div>
              <div class="n">旧：{{ h.oldVal }} → 新：{{ h.newVal }}</div>
              <div class="t">{{ h.reason }}（{{ h.by }}）</div>
            </div>
          </div>
          <div v-else class="sw-empty">事件命中后该条目尚无后续变更。</div>
          <div class="sw-note">当前有效建议措施：{{ detail.measures || '—' }}</div>
        </div>
      </template>
      <template #footer><el-button size="small" @click="eventOpen = false">关闭</el-button></template>
    </el-dialog>

    <!-- 同步结果 -->
    <el-dialog v-model="syncOpen" :title="current ? '移动端同步结果 · ' + current.code : '移动端同步结果'" width="760px">
      <el-table :data="syncRows" size="small" height="300">
        <el-table-column prop="name" label="终端" min-width="210" />
        <el-table-column prop="version" label="版本" width="76" />
        <el-table-column label="拉取时间" width="150"><template #default="{ row }">{{ row.at ? fmtDateTime(row.at) : '—' }}</template></el-table-column>
        <el-table-column label="结果" width="130"><template #default="{ row }"><el-tag size="small" :type="row.result === '成功' ? 'success' : row.result.indexOf('成功') >= 0 ? 'warning' : 'info'">{{ row.result }}</el-tag></template></el-table-column>
        <el-table-column prop="note" label="说明" min-width="180"><template #default="{ row }">{{ row.note || '—' }}</template></el-table-column>
      </el-table>
      <div class="sw-note">移动端只拉取当前生效条目；离线终端恢复联网后自动补拉，管理端以本表结果为准。</div>
      <template #footer><el-button size="small" @click="syncOpen = false">关闭</el-button></template>
    </el-dialog>

    <!-- 合并条目 -->
    <el-dialog v-model="mergeOpen" title="合并问题条目" width="580px">
      <el-form label-width="96px" size="small">
        <el-form-item label="被合并条目"><span class="sw-strong">{{ mergeSource ? mergeSource.code + ' · ' + mergeSource.name : '' }}</span></el-form-item>
        <el-form-item label="合并到" required>
          <el-select v-model="mergeTargetId" filterable style="width: 100%" placeholder="选择保留的条目">
            <el-option v-for="r in mergeOptions" :key="r.id" :label="r.code + ' · ' + r.name + '（' + r.category + '）'" :value="r.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="处理方式">
          <div class="sw-note">引用次数累加到保留条目；被合并条目转为「已停用」并保留编码与历史引用，不回写已发生的事件单。</div>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button size="small" @click="mergeOpen = false">取消</el-button>
        <el-button size="small" type="primary" @click="doMerge">确认合并</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
// 5.2.1.8.8 巡查问题库建设：分类树 + 条目清单 + 条目维护抽屉（问题定义 / 处置与责任 / 版本）。
// 主表（STANDARD_ROWS）、事件单（EVENT_ROWS）、成果与分类树来自 mock/patrol-common.js；
// 本页私有的定义、判定要点、变更记录、引用快照与同步结果来自 mock/patrol-library.js。
import { computed, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  SAMPLE_TAG, TODAY, dayOffset, fmtDate, fmtDateTime, dueText,
  UNITS, unitName, SEGMENTS, segName,
  dictOptions, dictLabel,
  ROLES, hasPerm, permTip,
  STANDARD_ROWS, EVENT_ROWS, ACHIEVEMENT_ROWS, CATEGORY_TREE
} from '../mock/patrol-common.js'
import {
  PROBLEM_DETAILS, REQUIRED_FIELD_OPTIONS, CATEGORY_NOTES, OBJECT_ACH_TYPES,
  REF_SNAPSHOTS, syncClientsOf
} from '../mock/patrol-library.js'

const clone = (v) => JSON.parse(JSON.stringify(v))

/* ------------------------------------------------------------------ 岗位与基础数据 */
const role = ref('bizAdmin')
const can = (perm) => hasPerm(role.value, perm)
const canEventDetail = computed(() => can('event.review') || can('event.dispatch'))
const roleLabel = computed(() => (ROLES.find((r) => r.value === role.value) || {}).label || '业务管理员')
const CATEGORY_OBJECT = { 浅点: '断面', 碍航物: '碍航物', 航标异常: '航标', 设施损坏: '设施' }
const EMPTY_DETAIL = {
  definition: '', template: '', requiredFields: [], levelBasis: '', keyPoints: [], measures: '',
  segIds: [], photos: [], history: [], evidenceAchIds: [], sync: null
}
const details = reactive({})
const rows = ref([])
const loadRows = () => { rows.value = clone(STANDARD_ROWS) }
const loadDetails = () => {
  Object.keys(details).forEach((key) => delete details[key])
  Object.assign(details, clone(PROBLEM_DETAILS))
}
loadRows()
loadDetails()
const detailOf = (row) => (row && details[row.id]) || EMPTY_DETAIL

/* ------------------------------------------------------------------ 左树：分类 → 编码 */
const treeRef = ref(null)
const extraCats = ref([])
const activeCat = ref('')
const activeCodes = ref(null)
const catCount = (name) => rows.value.filter((r) => r.category === name).length
const codeCount = (codes) => rows.value.filter((r) => codes.indexOf(r.code) >= 0).length
const treeData = computed(() => [
  {
    id: 'ALL', label: '全部问题条目', count: rows.value.length,
    children: CATEGORY_TREE.map((c) => ({
      id: c.id, label: c.name, count: catCount(c.name), cat: c.name,
      children: c.children
        .map((s) => ({ id: s.id, label: s.name, count: codeCount(s.problems), codes: s.problems, cat: c.name }))
        .concat(extraCats.value.filter((e) => e.parentCat === c.name).map((e) => ({ id: e.id, label: e.label, count: 0, codes: [], cat: c.name })))
    }))
  }
])
const onNode = (node) => {
  activeCat.value = node.cat || ''
  activeCodes.value = Array.isArray(node.codes) ? node.codes : null
}
const addCategory = async () => {
  if (!can('standard.edit')) return ElMessage.warning(permTip('standard.edit'))
  try {
    const { value } = await ElMessageBox.prompt('新增在「' + (activeCat.value || '全部类别') + '」下；分类仅用于筛选统计，不影响已发布条目编码。', '新增分类', { confirmButtonText: '创建', cancelButtonText: '取消', inputPlaceholder: '如：沉船沉物' })
    if (!value || !value.trim()) return ElMessage.warning('分类名称不能为空')
    extraCats.value.push({ id: 'CT-X-' + (extraCats.value.length + 1), label: value.trim(), parentCat: activeCat.value })
    ElMessage.success('分类已创建，可继续登记该分类下的问题条目')
  } catch {
    /* 取消不处理 */
  }
}

/* ------------------------------------------------------------------ 筛选与 KPI */
const kw = ref('')
const fLevel = ref('')
const fSeg = ref('')
const fStatus = ref('')
const kpiFilter = ref('')
const segOf = (row) => (detailOf(row).segIds || [])
const segCovered = (segs, segId) => !segs || !segs.length || segs.indexOf(segId) >= 0
const segText = (ids) => (ids && ids.length ? ids.map((id) => segName(id)).join(' / ') : '全域（未限定航段）')
const scopeText = (row) => (segOf(row).length ? segOf(row).map((id) => segName(id)).join(' / ') : '全域')
const matches = (row) => {
  if (activeCat.value && row.category !== activeCat.value) return false
  if (activeCodes.value && activeCodes.value.indexOf(row.code) < 0) return false
  if (fLevel.value && row.level !== fLevel.value) return false
  if (fStatus.value && row.status !== fStatus.value) return false
  if (fSeg.value && !segCovered(segOf(row), fSeg.value)) return false
  if (kw.value) {
    const key = kw.value.trim().toLowerCase()
    if ((row.code + ' ' + row.id + ' ' + row.name + ' ' + row.scope + ' ' + row.category).toLowerCase().indexOf(key) < 0) return false
  }
  if (kpiFilter.value && kpiFilter.value !== 'refs' && row.status !== kpiFilter.value) return false
  if (kpiFilter.value === 'refs' && !row.refCount) return false
  return true
}
const filtered = computed(() => rows.value.filter(matches))
const publishedCount = computed(() => rows.value.filter((r) => r.status === 'published').length)
const refTotal = computed(() => rows.value.reduce((sum, r) => sum + (r.refCount || 0), 0))
const rangeText = computed(() => (activeCodes.value ? '已按分类节点筛选 ' + activeCodes.value.length + ' 条编码' : activeCat.value ? '已按「' + activeCat.value + '」筛选' : '全部类别'))
const kpis = computed(() => {
  const all = rows.value
  const submitted = all.filter((r) => r.status === 'submitted').length
  return [
    { key: 'all', label: '条目总数', value: all.length, foot: '四个一级分类 · ' + CATEGORY_TREE.length + ' 个业务类别', tone: 'info' },
    { key: 'published', label: '已发布', value: publishedCount.value, foot: '生效区间内可被派单引用', tone: 'ok' },
    { key: 'draft', label: '草稿待发布', value: all.filter((r) => r.status === 'draft').length, foot: '待发布 ' + submitted + ' 条已提交确认', tone: 'warn' },
    { key: 'stopped', label: '已停用', value: all.filter((r) => r.status === 'stopped').length, foot: '历史引用保留命中版本', tone: 'mute' },
    { key: 'refs', label: '累计引用', value: refTotal.value, foot: '事件单命中次数合计', tone: 'info' }
  ]
})
const toggleKpi = (key) => {
  if (key === 'all') return (kpiFilter.value = '')
  kpiFilter.value = kpiFilter.value === key ? '' : key
}
const resetFilter = () => {
  kw.value = ''
  fLevel.value = ''
  fSeg.value = ''
  fStatus.value = ''
  kpiFilter.value = ''
  activeCat.value = ''
  activeCodes.value = null
  if (treeRef.value) treeRef.value.setCurrentKey(null)
}
const levelCls = (level) => (level === 'minor' ? 'general' : level === 'serious' ? 'serious' : 'severe')
const statusTone = (status) => (status === 'published' ? 'success' : status === 'submitted' ? 'warning' : status === 'draft' ? 'info' : 'info')

/* ------------------------------------------------------------------ 抽屉：草稿与变更对比 */
const drawerOpen = ref(false)
const currentId = ref('')
const current = computed(() => rows.value.find((r) => r.id === currentId.value) || null)
const detail = computed(() => (current.value ? detailOf(current.value) : EMPTY_DETAIL))
const draft = ref(null)
const base = ref(null)
const isCreate = ref(false)
const pointsText = ref('')
const changeReason = ref('')
const tab = ref('def')

const heroCells = computed(() => {
  const d = draft.value
  if (!d) return []
  return [
    { k: '问题编码', v: d.code, mono: true },
    { k: '判定标准', v: d.stdId, mono: true },
    { k: '类别', v: d.category },
    { k: '等级', v: dictLabel('level', d.level) },
    { k: '版本 / 状态', v: d.version + ' · ' + dictLabel('standardStatus', d.status) },
    { k: '引用次数', v: (d.refCount || 0) + ' 次' }
  ]
})

const fillDraft = (row, det) => {
  draft.value = {
    code: row.code, stdId: row.id, name: row.name || '', category: row.category || '浅点', level: row.level || 'minor',
    unitId: row.unitId || 'U-HK', objectType: row.objectType || '断面', status: row.status || 'draft', version: row.version || 'V0',
    effectFrom: row.effectFrom || TODAY, effectTo: row.effectTo || dayOffset(365, 23, 59), refCount: row.refCount || 0,
    segIds: (det.segIds || []).slice(), requiredFields: (det.requiredFields || []).slice(),
    definition: det.definition || '', template: det.template || '', levelBasis: det.levelBasis || '', measures: det.measures || ''
  }
  pointsText.value = (det.keyPoints || []).join('\n')
  changeReason.value = ''
  tab.value = 'def'
  trial.value = null
  trialSeg.value = (det.segIds && det.segIds[0]) || 'SG-XH-01'
  trialCat.value = row.category || '浅点'
  trialLevel.value = row.level || 'minor'
}
const openDrawer = (row) => {
  if (!row) return
  isCreate.value = false
  base.value = { row: clone(row), detail: clone(detailOf(row)) }
  currentId.value = row.id
  fillDraft(row, detailOf(row))
  drawerOpen.value = true
}
const openRefs = (row) => {
  openDrawer(row)
  tab.value = 'ver'
}
const pad3 = (n) => String(n).padStart(3, '0')
const nextCode = () => 'PRB-' + pad3(Math.max(0, ...rows.value.map((r) => Number(String(r.code).replace('PRB-', '')) || 0)) + 1)
const nextStd = () => 'IS-2026-' + pad3(Math.max(0, ...rows.value.map((r) => Number(String(r.id).replace('IS-2026-', '')) || 0)) + 1)
const tsOf = (v) => (v == null || v === '' ? 0 : typeof v === 'number' ? v : new Date(v).getTime())
const bumpVersion = (v) => 'V' + (Number(String(v).replace('V', '')) + 1)
const openCreate = () => {
  if (!can('standard.edit')) return ElMessage.warning(permTip('standard.edit'))
  isCreate.value = true
  base.value = null
  const stdId = nextStd()
  currentId.value = stdId
  fillDraft({ id: stdId, code: nextCode(), name: '', category: '浅点', level: 'minor', unitId: 'U-HK', objectType: '断面', status: 'draft', version: 'V0', effectFrom: TODAY, effectTo: dayOffset(365, 23, 59), refCount: 0 }, EMPTY_DETAIL)
  changeReason.value = ''
  drawerOpen.value = true
}
const onCategoryChange = (name) => {
  if (draft.value && CATEGORY_OBJECT[name]) draft.value.objectType = CATEGORY_OBJECT[name]
}

const FIELD_SPECS = [
  { key: 'name', label: '标准名称' },
  { key: 'category', label: '类别' },
  { key: 'level', label: '等级', fmt: (v) => dictLabel('level', v) },
  { key: 'unitId', label: '责任单位', fmt: (v) => unitName(v) },
  { key: 'objectType', label: '适用对象' },
  { key: 'definition', label: '问题定义' },
  { key: 'template', label: '描述模板' },
  { key: 'requiredFields', label: '现场必填要素', fmt: (v) => (v && v.length ? v.join('、') : '—') },
  { key: 'levelBasis', label: '等级依据' },
  { key: 'keyPoints', label: '判定要点', fmt: (v) => (v && v.length ? v.join('；') : '—') },
  { key: 'measures', label: '建议措施' },
  { key: 'segIds', label: '适用航段', fmt: (v) => (v && v.length ? v.map((id) => segName(id)).join(' / ') : '全域') },
  { key: 'effectFrom', label: '生效开始', fmt: fmtDate },
  { key: 'effectTo', label: '生效结束', fmt: fmtDate }
]
const plainText = (v) => (v == null || v === '' ? '—' : String(v))
const draftKeyPoints = computed(() => String(pointsText.value || '').split(/\n/).map((s) => s.trim()).filter(Boolean))
const draftValueOf = (key) => (key === 'keyPoints' ? draftKeyPoints.value : draft.value ? draft.value[key] : '')
const baseValueOf = (key) => {
  if (!base.value) return ''
  if (['name', 'category', 'level', 'unitId', 'objectType', 'effectFrom', 'effectTo', 'version'].indexOf(key) >= 0) return base.value.row[key]
  return base.value.detail[key]
}
const changedFields = computed(() => {
  if (!draft.value) return []
  const list = []
  FIELD_SPECS.forEach((spec) => {
    const fmt = spec.fmt || plainText
    const oldText = fmt(baseValueOf(spec.key))
    const newText = fmt(draftValueOf(spec.key))
    if (String(oldText) !== String(newText)) list.push({ key: spec.key, label: spec.label, oldText, newText })
  })
  return list
})
const needReason = computed(() => !!base.value && ['published', 'submitted'].indexOf(base.value.row.status) >= 0 && changedFields.value.length > 0)

const validateDraft = () => {
  const d = draft.value
  if (!d.name || !String(d.name).trim()) return '标准名称必填'
  if (!d.definition) return '问题定义（标准描述）必填'
  if (!d.unitId) return '责任单位必填'
  if (!d.effectFrom || !d.effectTo) return '生效起止时间必填'
  if (tsOf(d.effectTo) <= tsOf(d.effectFrom)) return '生效结束须晚于开始时间（起止倒置）'
  return ''
}

const writeBack = (status, reason, opts = {}) => {
  const d = draft.value
  const prev = isCreate.value ? EMPTY_DETAIL : detailOf({ id: d.stdId })
  const prevStatus = base.value ? base.value.row.status : 'draft'
  let version = d.version
  if (isCreate.value && status === 'published') version = 'V1'
  if (opts.bump && !isCreate.value && base.value) version = bumpVersion(base.value.row.version)
  const changed = changedFields.value
  const entry = {
    version, at: Date.now(), field: opts.field || '草稿修订',
    oldVal: opts.oldVal || (changed.length ? changed.map((f) => f.label + '：' + f.oldText).join('；') : '—'),
    newVal: opts.newVal || (changed.length ? changed.map((f) => f.label + '：' + f.newText).join('；') : dictLabel('standardStatus', status)),
    reason: reason || '草稿修订', by: roleLabel.value
  }
  d.effectFrom = tsOf(d.effectFrom)
  d.effectTo = tsOf(d.effectTo)
  const det = {
    definition: d.definition, template: d.template, requiredFields: (d.requiredFields || []).slice(), levelBasis: d.levelBasis,
    keyPoints: draftKeyPoints.value, measures: d.measures, segIds: (d.segIds || []).slice(),
    photos: prev.photos || [], history: [entry].concat(prev.history || []),
    evidenceAchIds: prev.evidenceAchIds || [],
    sync: opts.sync !== undefined ? opts.sync : prev.sync || null
  }
  details[d.stdId] = det
  const fields = {
    name: d.name, category: d.category, level: d.level, unitId: d.unitId, objectType: d.objectType,
    scope: segText(d.segIds), version, effectFrom: tsOf(d.effectFrom), effectTo: tsOf(d.effectTo), status
  }
  let row = rows.value.find((r) => r.id === d.stdId)
  if (!row) {
    rows.value.unshift({ id: d.stdId, code: d.code, refCount: d.refCount || 0, ...fields })
  } else {
    Object.assign(row, fields)
  }
  const fresh = rows.value.find((r) => r.id === d.stdId)
  base.value = { row: clone(fresh), detail: clone(det) }
  isCreate.value = false
  d.status = status
  d.version = version
  d.refCount = fresh.refCount
  changeReason.value = ''
  return { version, status }
}
const saveDraft = () => {
  if (!can('standard.edit')) return ElMessage.warning(permTip('standard.edit'))
  const err = validateDraft()
  if (err) return ElMessage.warning(err)
  if (!isCreate.value && !changedFields.value.length) {
    if (draft.value.status === 'draft') return ElMessage.info('内容未变化，无需保存')
  }
  const reason = changeReason.value || '草稿修订'
  writeBack('draft', reason, { field: '草稿修订' })
  ElMessage.success('已保存草稿，尚未下发移动端；提交确认后按岗位权限发布')
}
const submitConfirm = () => {
  if (!can('standard.edit')) return ElMessage.warning(permTip('standard.edit'))
  const err = validateDraft()
  if (err) return ElMessage.warning(err)
  if (needReason.value && !String(changeReason.value || '').trim()) return ElMessage.warning('已发布条目的变更需填写修改理由')
  if (!isCreate.value && base.value && base.value.row.status === 'published' && !changedFields.value.length) {
    return ElMessage.info('该条目已发布且内容未变更，无需提交确认')
  }
  const conflicts = draftConflicts.value
  if (conflicts.length) return ElMessage.warning('与 ' + conflicts.map((c) => c.code).join('、') + ' 存在派单歧义，请先调整适用范围或有效期')
  const bump = !isCreate.value && changedFields.value.length > 0
  writeBack('submitted', changeReason.value || '提交确认', { field: '提交确认', oldVal: dictLabel('standardStatus', (base.value && base.value.row.status) || 'draft'), newVal: '待发布', bump })
  ElMessage.success('已提交确认；待业务管理员发布后仅对新事件生效')
}
const publishEntry = () => {
  if (!can('standard.publish')) return ElMessage.warning(permTip('standard.publish'))
  if (!draft.value) return
  const err = validateDraft()
  if (err) return ElMessage.warning(err)
  const conflicts = draftConflicts.value
  if (conflicts.length) return ElMessage.warning('与 ' + conflicts.map((c) => c.code).join('、') + ' 存在派单歧义，请先调整适用范围或有效期')
  const sync = { at: Date.now(), clients: 6, result: '已同步', note: '6 台终端已完成拉取；1 台弱网延迟已补拉完整版本' }
  const res = writeBack('published', changeReason.value || '发布', { field: '发布', newVal: '已发布', sync })
  ElMessage.success(draft.value.code + ' 已发布为 ' + res.version + '，仅对新事件生效；历史事件保留命中版本')
}
const stopEntry = async () => {
  if (!can('standard.publish')) return ElMessage.warning(permTip('standard.publish'))
  const row = current.value
  if (!row) return
  try {
    const { value } = await ElMessageBox.prompt('停用后不再参与新的派单匹配，历史事件保留命中版本与责任单位。请填写停用原因。', '停用问题条目', {
      confirmButtonText: '停用', cancelButtonText: '取消', inputPlaceholder: '如：判定并入 PRB-001，本条停止对新事件生效', inputValidator: (v) => (v && v.trim() ? true : '停用原因必填')
    })
    const det = detailOf(row)
    const entry = { version: row.version, at: Date.now(), field: '状态', oldVal: '已发布', newVal: '已停用', reason: value.trim(), by: roleLabel.value }
    details[row.id] = { ...det, history: [entry].concat(det.history || []), sync: { at: Date.now(), clients: 6, result: '已同步', note: '停用指令已下发；历史引用不回写' } }
    row.status = 'stopped'
    if (base.value) base.value.row.status = 'stopped'
    if (draft.value && draft.value.stdId === row.id) draft.value.status = 'stopped'
    ElMessage.success(row.code + ' 已停用，历史引用仍可回看')
  } catch {
    /* 取消不处理 */
  }
}

/* ------------------------------------------------------------------ 规则试配与冲突 */
const trialSeg = ref('SG-XH-01')
const trialCat = ref('浅点')
const trialLevel = ref('serious')
const trial = ref(null)
const runTrial = () => {
  const now = Date.now()
  const candidates = rows.value.filter((r) =>
    r.status === 'published' && r.category === trialCat.value && r.level === trialLevel.value &&
    segCovered(segOf(r), trialSeg.value) && tsOf(r.effectFrom) <= now && (!r.effectTo || tsOf(r.effectTo) >= now))
  trial.value = {
    seg: trialSeg.value, cat: trialCat.value, lv: trialLevel.value, list: candidates,
    hit: candidates.length === 1 ? candidates[0] : null,
    sameCat: rows.value.filter((r) => r.status === 'published' && r.category === trialCat.value && segCovered(segOf(r), trialSeg.value)).length
  }
}
const overlaps = (a, b) => {
  const sa = segOf(a)
  const sb = segOf(b)
  if (sa.length && sb.length && !sa.some((x) => sb.indexOf(x) >= 0)) return false
  return tsOf(a.effectFrom) <= (b.effectTo ? tsOf(b.effectTo) : Number.MAX_SAFE_INTEGER) && tsOf(b.effectFrom) <= (a.effectTo ? tsOf(a.effectTo) : Number.MAX_SAFE_INTEGER)
}
const conflictsWith = (row) => rows.value.filter((r) => r.id !== row.id && r.status === 'published' && r.category === row.category && r.level === row.level && overlaps(r, row))
const draftConflicts = computed(() => {
  if (!draft.value) return []
  const probe = { id: draft.value.stdId, category: draft.value.category, level: draft.value.level, effectFrom: tsOf(draft.value.effectFrom), effectTo: tsOf(draft.value.effectTo) }
  const probeSegs = draft.value.segIds || []
  return rows.value.filter((r) => r.id !== probe.id && r.status === 'published' && r.category === probe.category && r.level === probe.level &&
    segsOverlap(probeSegs, segOf(r)) && overlaps(probe, r))
})
function segsOverlap(a, b) {
  if (!a.length || !b.length) return true
  return a.some((x) => b.indexOf(x) >= 0)
}

/* ------------------------------------------------------------------ 引用反查与历史回看 */
const refEvents = computed(() => {
  if (!current.value) return []
  return EVENT_ROWS.filter((e) => (REF_SNAPSHOTS[e.id] || {}).stdId === current.value.id)
    .map((e) => ({ ...e, snap: REF_SNAPSHOTS[e.id] }))
})
const refAchs = computed(() => {
  if (!current.value) return []
  const segs = segOf(current.value)
  const types = OBJECT_ACH_TYPES[current.value.objectType] || []
  const marked = detailOf(current.value).evidenceAchIds || []
  return ACHIEVEMENT_ROWS.filter((a) => marked.indexOf(a.id) >= 0 || (segCovered(segs, a.segId) && types.indexOf(a.type) >= 0))
})
const isMarked = (ach) => (detailOf(current.value).evidenceAchIds || []).indexOf(ach.id) >= 0
const eventOpen = ref(false)
const eventRef = ref(null)
const eventRow = computed(() => (eventRef.value ? EVENT_ROWS.find((e) => e.id === eventRef.value.id) || eventRef.value : null))
const eventCells = computed(() => {
  const e = eventRow.value
  if (!e) return []
  return [
    { k: '事件号', v: e.id, mono: true },
    { k: '对象 / 里程', v: e.mile + ' · ' + e.category },
    { k: '采集（发现）', v: fmtDateTime(e.foundAt) },
    { k: '平台接收', v: fmtDateTime(e.receivedAt) },
    { k: '当前状态', v: dictLabel('eventStatus', e.status) },
    { k: '当前责任单位', v: unitName(e.unitId) }
  ]
})
const laterChanges = computed(() => {
  if (!eventRef.value) return []
  const cutoff = eventRef.value.snap.at || 0
  return (detail.value.history || []).filter((h) => h.at >= cutoff)
})
const openEventRef = (row) => {
  if (!canEventDetail.value) return ElMessage.warning('查看事件明细需派单复核岗')
  eventRef.value = row
  eventOpen.value = true
}

/* ------------------------------------------------------------------ 同步结果 */
const syncOpen = ref(false)
const syncRows = computed(() => (current.value ? syncClientsOf(current.value.id, current.value.version) : []))
const openSync = () => {
  if (!current.value) return
  syncOpen.value = true
}

/* ------------------------------------------------------------------ 合并与刷新 */
const mergeOpen = ref(false)
const mergeSource = ref(null)
const mergeTargetId = ref('')
const mergeOptions = computed(() => rows.value.filter((r) => r.status !== 'stopped' && mergeSource.value && r.id !== mergeSource.value.id))
const openMerge = () => {
  if (!can('standard.edit')) return ElMessage.warning(permTip('standard.edit'))
  if (!current.value) return ElMessage.warning('请先选择要合并的问题条目')
  if (current.value.status === 'stopped') return ElMessage.warning('已停用条目不能作为合并来源')
  mergeSource.value = { ...current.value }
  mergeTargetId.value = ''
  mergeOpen.value = true
}
const doMerge = () => {
  const src = rows.value.find((r) => r.id === mergeSource.value.id)
  const target = rows.value.find((r) => r.id === mergeTargetId.value)
  if (!target) return ElMessage.warning('请选择合并到哪条条目')
  target.refCount = (target.refCount || 0) + (src.refCount || 0)
  src.status = 'stopped'
  mergeOpen.value = false
  currentId.value = target.id
  base.value = { row: clone(target), detail: clone(detailOf(target)) }
  fillDraft(target, detailOf(target))
  ElMessage.success(src.code + ' 已并入 ' + target.code + '；被合并条目停用，编码与历史引用保留')
}
const reload = () => {
  loadRows()
  loadDetails()
  drawerOpen.value = false
  draft.value = null
  currentId.value = ''
  ElMessage.success('问题库已刷新（示例数据）')
}
</script>

<style scoped>
.sw-kpi { cursor: pointer; }
.sw-tree-node { display: flex; align-items: center; width: 100%; padding-right: 6px; }
.sw-tree-node .sw-seg-code { margin-left: auto; }
.pi-chip { cursor: pointer; }
.lib-form :deep(.el-form-item) { margin-bottom: 13px; }
.lib-form :deep(.el-form-item__label) { font-size: 12px; color: #5b6b80; }
.lib-trial-res { margin-top: 8px; font-size: 12px; line-height: 1.7; }
.lib-change { margin-bottom: 6px; }
.lib-sync { font-size: 12px; line-height: 1.8; }
.lib-sync .el-button { padding: 0; margin-top: 2px; }
.lib-foot-note { flex: 1; min-width: 220px; font-size: 12px; }
.lib-ev-hero { grid-template-columns: repeat(3, minmax(0, 1fr)); row-gap: 8px; }
.lib-ev-hero .pi-hero-cell { border-left: 0; padding: 0 10px 0 0; }
.lib-ev-hero .pi-hero-cell .v { white-space: nowrap; font-size: 12px; }
</style>
