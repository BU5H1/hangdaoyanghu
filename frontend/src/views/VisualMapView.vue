<template>
  <div class="vs-page fill">
    <div class="vs-head">
      <div>
        <h1>综合信息地图展示</h1>
        <div class="sub">
          在一张图上叠加有效电子航道图、航道要素与业务图层，支持点选查属性、框选列表与临时量算；
          量算结果只作图面参考，不回写任何台账。
        </div>
      </div>
      <span class="vs-sample">{{ SAMPLE_TAG }}</span>
      <span class="sp"></span>
      <div class="acts">
        <span class="vs-badge info" title="有效电子航道图版本"><span class="sym">▤</span>图源 {{ ECDIS_VERSION }}</span>
        <span class="vs-badge info" title="坐标基准">{{ DATUM }}</span>
        <el-select v-model="role" size="small" style="width: 132px" @change="onRole">
          <el-option v-for="r in ROLES" :key="r.value" :label="r.label" :value="r.value" />
        </el-select>
        <el-button size="small" @click="exportOpen = true">导出</el-button>
      </div>
    </div>

    <div class="vs-workspace">
      <MapViewport
        ref="vp"
        class="vs-map"
        :features="visibleFeatures"
        :lines="visibleLines"
        :polygons="visiblePolys"
        :failed-tiles="failedTiles"
        :mode="tool"
        :selected="selectedId"
        :interactive="canMeasure"
        :datum="DATUM"
        :ecdis="ECDIS_VERSION"
        :center="[20.02, 110.28]"
        :zoom="12"
        @pick="onPick"
        @measure="onMeasure"
        @region="onRegion"
        @retry-tile="onRetryTile"
        @scale="onScale"
      />

      <!-- 左上：图层树 -->
      <div class="vs-float lt">
        <LayerTree
          :groups="layerState"
          :collapsed="treeCollapsed"
          @toggle-collapse="treeCollapsed = !treeCollapsed"
          @toggle-group="toggleGroup"
          @toggle-row="toggleRow"
        />
      </div>

      <!-- 右上：工具条（互斥，默认点选） -->
      <div class="vs-float rt">
        <MapToolBar :tools="tools" :model-value="tool" @update:model-value="setTool" @action="onToolAction" />
      </div>

      <!-- 右下：鹰眼 -->
      <div class="vs-float rb">
        <OverviewMap :center="[20.02, 110.26]" :zoom="10" :bounds="overviewBounds" :lines="SEGMENT_LINES" @move="onOverviewMove" />
      </div>

      <!-- 覆盖范围注记 -->
      <div v-if="ecdisOn" class="cover-note">{{ ECDIS_COVERAGE.uncovered }}</div>

      <!-- 右侧上下文面板：候选 → 属性卡 → 量算结果 -->
      <div class="ctx" :class="{ wide: attrOpen }">
        <!-- 同位置多对象候选 -->
        <div v-if="candidates.length > 1" class="vs-panel">
          <div class="vs-panel-head">
            <span class="t">该位置有 {{ candidates.length }} 个对象</span>
            <span class="sp"></span>
            <span class="x" @click="candidates = []">关闭</span>
          </div>
          <div class="vs-cand">
            <div v-for="(c, i) in candidates" :key="c.feature.id" class="vs-cand-item" @click="chooseCandidate(c)">
              <span class="idx">{{ i + 1 }}</span>
              <span class="nm">{{ c.feature.name }}</span>
              <span class="sp"></span>
              <span class="ty">{{ c.feature.code || c.feature.id }} · {{ c.feature.typeText }}</span>
            </div>
          </div>
          <div class="vs-note">同一位置存在多个对象，请选定后再查看属性。</div>
        </div>

        <!-- 点选属性卡 -->
        <div v-else-if="picked" class="vs-panel">
          <div class="vs-panel-head">
            <span class="t">对象属性</span>
            <span class="sp"></span>
            <span class="x" @click="picked = null">关闭</span>
          </div>
          <div class="vs-field-grid">
            <div v-for="f in cardFields(picked)" :key="f.k" class="vs-field">
              <div class="label">{{ f.k }}</div>
              <div class="val">{{ f.v }}</div>
            </div>
          </div>
          <div class="card-acts">
            <el-button size="small" @click="openAttr(picked)">属性</el-button>
            <el-button size="small" @click="locate(picked)">定位</el-button>
            <span class="vs-muted">量算图形为临时图形，不写回台账</span>
          </div>
        </div>

        <!-- 量算结果卡 -->
        <div v-else-if="measureResult" class="vs-panel">
          <div class="vs-panel-head">
            <span class="t">量算结果</span>
            <span class="sp"></span>
            <span class="x" @click="measureResult = null">关闭</span>
          </div>
          <div v-if="measureResult.valid" class="vs-field-grid">
            <div class="vs-field">
              <div class="label">几何类型</div>
              <div class="val">{{ measureResult.kind === 'distance' ? '线（测距）' : '面（测面）' }}</div>
            </div>
            <div class="vs-field">
              <div class="label">顶点数</div>
              <div class="val">{{ measureResult.points.length }} 个</div>
            </div>
            <div class="vs-field">
              <div class="label">结果</div>
              <div class="val vs-strong">{{ measureText }}</div>
            </div>
            <div class="vs-field">
              <div class="label">显示单位</div>
              <div class="val">
                <el-select v-if="measureResult.kind === 'distance'" v-model="unitDist" size="small" style="width: 108px">
                  <el-option v-for="u in DIST_UNITS" :key="u.value" :label="u.label" :value="u.value" />
                </el-select>
                <el-select v-else v-model="unitArea" size="small" style="width: 128px">
                  <el-option v-for="u in AREA_UNITS" :key="u.value" :label="u.label" :value="u.value" />
                </el-select>
              </div>
            </div>
            <div class="vs-field" style="grid-column: span 2">
              <div class="label">测算方法</div>
              <div class="val vs-muted">{{ measureResult.kind === 'distance' ? MEASURE_METHODS.distance : MEASURE_METHODS.area }}</div>
            </div>
            <div class="vs-field">
              <div class="label">坐标参考</div>
              <div class="val">{{ DATUM }}</div>
            </div>
            <div class="vs-field">
              <div class="label">附加结果</div>
              <div class="val">{{ measureExtra }}</div>
            </div>
          </div>
          <div v-else class="vs-banner bad">
            <span class="ico">!</span><span>{{ measureResult.reason }}（图形未生成，请重新取点）</span>
          </div>

          <div v-if="measureResult.valid && measureResult.kind === 'distance'" class="segs">
            <div v-for="(s, i) in measureResult.segs" :key="i" class="seg-row">
              <span class="vs-muted">第 {{ i + 1 }} 段</span>
              <span class="vs-strong">{{ fmtDistance(s, unitDist) }}</span>
            </div>
          </div>

          <div class="vs-note">单位切换只改显示，不改变测算结果数值。</div>
          <div class="card-acts">
            <el-button size="small" :disabled="!canMeasure" @click="undoPoint">撤销上一点</el-button>
            <el-button size="small" @click="clearMeasure">清除图形</el-button>
            <el-button v-if="tool !== 'select'" size="small" @click="finishHint">完成</el-button>
          </div>
        </div>

        <!-- 空态提示：默认点选 -->
        <div v-else class="vs-panel hint-panel">
          <div class="vs-panel-head"><span class="t">操作提示</span></div>
          <div class="vs-note">
            默认「点选」：点击要素查看属性，同位置多对象会先列候选。<br />
            测距：点击加点、双击完成；测面：至少 3 个不共线点；框选：点起点与对角点。<br />
            所有量算图形为临时图形，不写回台账；导出仅作演示。
          </div>
        </div>
      </div>

      <!-- 属性侧栏（360px）：关闭后保留视口 / 图层 / 结果栏 / 选中行 -->
      <div v-if="attrOpen" class="attr">
        <div class="attr-head">
          <span class="t">属性</span>
          <span class="vs-muted">{{ attrOpen.name }} · {{ attrOpen.code }}</span>
          <span class="sp"></span>
          <el-button size="small" text @click="attrOpen = null">关闭</el-button>
        </div>
        <div class="attr-body">
          <div v-for="f in allFields(attrOpen)" :key="f.k" class="attr-row">
            <span class="k">{{ f.k }}</span>
            <span class="v">{{ f.v }}</span>
          </div>
          <div class="vs-source">
            <div class="h"><span class="id">来源追溯</span></div>
            <div class="vs-note">
              {{ sourceOf(attrOpen.sourceKey).name }} · {{ sourceOf(attrOpen.sourceKey).version }} ·
              只读原单可从这里打开（演示系统不落库，仅示意入口）
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 框选结果栏 -->
    <div v-if="boxRows.length" class="vs-resultbar">
      <div class="vs-resultbar-head">
        <span>框选结果</span>
        <span class="vs-badge info">{{ boxRows.length }} 个对象</span>
        <span class="vs-muted">范围 {{ boxText }}</span>
        <span class="sp"></span>
        <span class="vs-muted">点行在地图居中高亮；「属性」开右侧栏</span>
        <el-button size="small" text @click="closeBox">关闭</el-button>
      </div>
      <div class="vs-resultbar-body">
        <table class="vs-table">
          <thead>
            <tr>
              <th style="width: 52px">序号</th>
              <th style="width: 100px">对象编码</th>
              <th>名称</th>
              <th style="width: 130px">类型</th>
              <th style="width: 210px">航段</th>
              <th style="width: 130px">来源</th>
              <th style="width: 78px">操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="r in boxRows" :key="r.id" :class="{ pick: r.id === selectedId }" @click="locateRow(r)">
              <td>{{ r.no }}</td>
              <td class="vs-mono">{{ r.code }}</td>
              <td>{{ r.name }}</td>
              <td>{{ r.typeText }}</td>
              <td>{{ r.segName }}</td>
              <td>{{ r.sourceName }}</td>
              <td><el-button size="small" text @click.stop="openAttr(r.feature)">属性</el-button></td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- 导出说明（演示：列出口径，不生成文件） -->
    <el-dialog v-model="exportOpen" title="导出当前视图（演示）" width="560px">
      <div class="vs-banner info">
        <span class="ico">i</span>
        <span>演示系统不生成真实文件；导出必须随附以下口径，正式版将按此生成 PDF / 图片。</span>
      </div>
      <div v-for="f in exportRows" :key="f.k" class="attr-row">
        <span class="k">{{ f.k }}</span><span class="v">{{ f.v }}</span>
      </div>
      <template #footer>
        <el-button size="small" @click="copyMeta">复制口径</el-button>
        <el-button size="small" type="primary" @click="exportOpen = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
// 5.2.2.1.1 综合信息地图展示（/visual/map）
// 需求来源与页面依据见 mock/visual-map.js 文件头。数据全部来自 mock，接口 /visual/map 就绪后替换。
import { computed, reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'
import MapViewport from '../components/visual/MapViewport.vue'
import MapToolBar from '../components/visual/MapToolBar.vue'
import LayerTree from '../components/visual/LayerTree.vue'
import OverviewMap from '../components/visual/OverviewMap.vue'
import {
  SAMPLE_TAG, DATUM, ECDIS_VERSION, ECDIS_COVERAGE, LAYER_GROUPS, TILES,
  DIST_UNITS, AREA_UNITS, MEASURE_METHODS, ROLES, sourceOf,
  authBounds, fmtDistance, fmtArea
} from '../mock/visual-common'
import {
  FEATURES, SEGMENT_LINES, SURVEY_LINES, WORK_AREAS, candidatesAt, cardFields, allFields,
  boxQuery, exportMeta
} from '../mock/visual-map'

const vp = ref(null)
const role = ref('admin')
const canMeasure = computed(function () { return role.value === 'admin' })

// ---------------------------------------------------------------- 图层
const layerState = reactive(JSON.parse(JSON.stringify(LAYER_GROUPS)))
const treeCollapsed = ref(false)
function ecdisRow() { return layerState[0].rows.filter(function (r) { return r.id === 'ecdis' })[0] }
const ecdisOn = computed(function () { return !!(ecdisRow() && ecdisRow().checked) })
function rowOn(id) {
  let hit = null
  layerState.forEach(function (g) {
    g.rows.forEach(function (r) { if (r.id === id) hit = r })
  })
  return !!(hit && hit.checked)
}
function toggleGroup(gid) {
  const g = layerState.filter(function (x) { return x.id === gid })[0]
  if (g) g.closed = !g.closed
}
function toggleRow(payload) {
  let row = null
  layerState.forEach(function (g) {
    g.rows.forEach(function (r) { if (r.id === payload.rowId) row = r })
  })
  if (!row) return
  if (row.notStackable) {
    ElMessage.warning('该图层缺少' + (row.missing || []).join('、') + '，暂不可叠加')
    return
  }
  if (row.fixed) {
    ElMessage.info('底图固定显示，不能关闭')
    return
  }
  row.checked = !row.checked
}

// 渲染顺序：业务面 → 业务线 → 点符号（MapViewport 内部按此固定顺序建层）
const visibleFeatures = computed(function () {
  return FEATURES.filter(function (f) {
    if (f.kind === 'workarea') return false
    return rowOn(f.kind)
  })
})
const visibleLines = computed(function () {
  const out = []
  if (rowOn('segment')) SEGMENT_LINES.forEach(function (l) { out.push(l) })
  if (rowOn('survey')) SURVEY_LINES.forEach(function (l) { out.push(l) })
  return out
})
const visiblePolys = computed(function () {
  const out = []
  if (ecdisOn.value) {
    out.push({
      id: 'coverage', name: '电子航道图覆盖边界', path: ECDIS_COVERAGE.polygon,
      color: '#006fff', weight: 1.5, dash: '8 6', fillOpacity: 0.02, label: ECDIS_COVERAGE.note
    })
  }
  if (rowOn('workarea')) {
    WORK_AREAS.forEach(function (a) { out.push(a) })
  }
  return out
})
const failedTiles = ref(TILES.filter(function (t) { return t.status === 'failed' }))

function onRetryTile(t) {
  failedTiles.value = failedTiles.value.filter(function (x) { return x.id !== t.id })
  ElMessage.success(t.name + ' 已重试加载成功')
}

// ---------------------------------------------------------------- 工具条（互斥，默认点选）
const tool = ref('select')
const tools = computed(function () {
  return [
    { key: 'select', glyph: '⬉', label: '点选', tip: '点选：查看要素属性（默认）' },
    { key: 'zoom-in', glyph: '＋', label: '放大', tip: '放大一级', action: true },
    { key: 'zoom-out', glyph: '－', label: '缩小', tip: '缩小一级', action: true },
    { key: 'fit', glyph: '⛶', label: '全域', tip: '回到授权航段全域', action: true },
    { key: 'measure-line', glyph: '／', label: '测距', tip: '测距：点击加点，双击完成', disabled: !canMeasure.value },
    { key: 'measure-area', glyph: '◻', label: '测面', tip: '测面：至少 3 个不共线点', disabled: !canMeasure.value },
    { key: 'rect', glyph: '▣', label: '框选', tip: '框选：点起点与对角点，结果列在下方' }
  ]
})
function setTool(k) {
  if (k === 'zoom-in' || k === 'zoom-out' || k === 'fit') return
  tool.value = k
  candidates.value = []
  if (k !== 'select') picked.value = null
}
function onToolAction(k) {
  if (k === 'zoom-in' && vp.value) vp.value.zoomIn()
  else if (k === 'zoom-out' && vp.value) vp.value.zoomOut()
  else if (k === 'fit' && vp.value) vp.value.fitBounds(authBounds())
}
// 动作型工具（放大/缩小/全域）由 MapToolBar 的 action 事件触发，不改变当前工具

// ---------------------------------------------------------------- 视口 / 鹰眼
const overviewBounds = ref(null)
const viewInfo = ref({ zoom: 12, denom: '—' })
function onScale(s) {
  overviewBounds.value = s.bounds
  viewInfo.value = s
}
function onOverviewMove(p) {
  if (vp.value) vp.value.focusPoint(p.lng, p.lat)
}

// ---------------------------------------------------------------- 点选 / 候选 / 属性侧栏
const candidates = ref([])
const picked = ref(null)
const selectedId = ref('')
const attrOpen = ref(null)

function onPick(f) {
  if (!f) {
    if (tool.value === 'select') { picked.value = null; candidates.value = [] }
    return
  }
  const full = FEATURES.filter(function (x) { return x.id === f.id })[0] || f
  if (!Number.isFinite(full.lng) || !Number.isFinite(full.lat)) {
    picked.value = full
    candidates.value = []
    selectedId.value = full.id
    return
  }
  const cs = candidatesAt(full.lng, full.lat)
  selectedId.value = full.id
  if (cs.length > 1) {
    candidates.value = cs
    picked.value = null
  } else {
    candidates.value = []
    picked.value = full
  }
}
function chooseCandidate(c) {
  picked.value = c.feature
  candidates.value = []
  selectedId.value = c.feature.id
  if (Number.isFinite(c.feature.lng)) locate(c.feature)
}
function openAttr(f) {
  attrOpen.value = f
}
function locate(f) {
  if (vp.value && Number.isFinite(f.lng) && Number.isFinite(f.lat)) {
    vp.value.focusPoint(f.lng, f.lat, Math.max(viewInfo.value.zoom || 12, 13))
  }
}

// ---------------------------------------------------------------- 量算
const measureResult = ref(null)
const unitDist = ref('m')
const unitArea = ref('m2')
const measureText = computed(function () {
  const r = measureResult.value
  if (!r || !r.valid) return '—'
  return r.kind === 'distance' ? fmtDistance(r.total, unitDist.value) : fmtArea(r.area, unitArea.value)
})
const measureExtra = computed(function () {
  const r = measureResult.value
  if (!r || !r.valid) return '—'
  return r.kind === 'distance' ? '分段 ' + r.segs.length + ' 段' : '周长 ' + fmtDistance(r.perimeter, unitDist.value)
})
function onMeasure(r) {
  measureResult.value = r
}
function undoPoint() {
  if (vp.value) vp.value.undoPoint()
}
function clearMeasure() {
  if (vp.value) vp.value.clearDraw()
  measureResult.value = null
}
function finishHint() {
  ElMessage.info('量算在图上完成：点击加点，双击结束')
}

// ---------------------------------------------------------------- 框选
const boxRows = ref([])
const boxBounds = ref(null)
const boxText = computed(function () {
  const b = boxBounds.value
  if (!b) return '—'
  return '北 ' + b[1][0].toFixed(4) + ' / 南 ' + b[0][0].toFixed(4) + '，东 ' + b[1][1].toFixed(4) + ' / 西 ' + b[0][1].toFixed(4)
})
function onRegion(r) {
  if (!r || r.kind !== 'rect') return
  boxBounds.value = r.bounds
  boxRows.value = boxQuery(r.bounds)
  selectedId.value = ''
  if (!boxRows.value.length) ElMessage.info('框选范围内没有对象，请调整范围')
}
function locateRow(r) {
  selectedId.value = r.id
  if (Number.isFinite(r.feature.lng) && r.feature.lng !== null) locate(r.feature)
  else ElMessage.info('该对象为线要素，已高亮，无单点可定位')
}
function closeBox() {
  boxRows.value = []
  boxBounds.value = null
  selectedId.value = ''
}

// ---------------------------------------------------------------- 角色 / 导出
function onRole() {
  if (!canMeasure.value) {
    tool.value = 'select'
    ElMessage.info('只读角色下量算与绘制不可用')
  }
}
const exportOpen = ref(false)
const exportRows = ref(exportMeta('授权航段（新海港、秀英港、马村港）+ 当前视口图层'))
function copyMeta() {
  const text = exportRows.value.map(function (r) { return r.k + '：' + r.v }).join('\n')
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(function () {
      ElMessage.success('导出口径已复制')
    }, function () {
      ElMessage.warning('浏览器未授权剪贴板，请手动记录')
    })
  } else {
    ElMessage.info('当前环境不支持剪贴板')
  }
}
</script>

<style scoped>
/* 右侧上下文面板：与工具条错开，宽度固定 */
.ctx { position: absolute; right: 62px; top: 10px; width: 316px; z-index: 550; }
.ctx .vs-panel { box-shadow: 0 2px 12px rgba(9, 40, 88, .18); }
.hint-panel { opacity: .96; }
.ctx .x { cursor: pointer; font-size: 12px; color: #8a99ad; }
.ctx .x:hover { color: #e04a4a; }
.card-acts { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; margin-top: 4px; }
.card-acts .vs-muted { font-size: 11px; }
.segs { max-height: 132px; overflow: auto; border-top: 1px dashed #e6edf6; margin-top: 6px; padding-top: 6px; }
.seg-row { display: flex; justify-content: space-between; font-size: 12px; padding: 2px 0; }

/* 覆盖注记 */
.cover-note {
  position: absolute; left: 50%; bottom: 10px; transform: translateX(-50%); z-index: 520;
  background: rgba(255, 255, 255, .94); border: 1px dashed #b9c6d8; color: #5b6b80;
  font-size: 11px; padding: 3px 10px; border-radius: 4px; max-width: 62%;
}

/* 属性侧栏 */
.attr {
  position: absolute; right: 0; top: 0; bottom: 0; width: 360px; z-index: 700;
  background: #fff; box-shadow: -4px 0 16px rgba(9, 40, 88, .16); display: flex; flex-direction: column;
}
.attr-head { display: flex; align-items: center; gap: 8px; padding: 10px 14px; border-bottom: 1px solid #eef2f8; }
.attr-head .t { font-size: 14px; font-weight: 700; color: #1845a0; }
.attr-head .sp { flex: 1; }
.attr-body { flex: 1; overflow: auto; padding: 10px 14px 16px; }
.attr-row { display: flex; gap: 10px; font-size: 12px; padding: 5px 0; border-bottom: 1px dashed #eef2f8; }
.attr-row .k { width: 116px; flex: none; color: #7a8aa0; }
.attr-row .v { flex: 1; color: #1f2d3d; word-break: break-all; }
.attr-body .vs-source { margin-top: 12px; }
</style>
