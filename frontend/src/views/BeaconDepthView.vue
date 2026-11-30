<template>
  <div class="page-wrap" v-if="beacon">
    <div class="tt-head" style="flex-wrap: wrap">
      <span class="bar"></span>
      <h3>周边水深</h3>
      <span class="sub">{{ beacon.name }}（{{ beacon.no }}）· {{ beacon.point }}</span>
      <el-tag size="small" effect="plain">{{ comparabilityLabel }}</el-tag>
      <span class="sp"></span>
      <el-button text @click="router.push('/biz_beacon')"><el-icon><Back /></el-icon> 返回航标信息</el-button>
    </div>

    <div class="panel top-bar">
      <div class="tb-line">
        <span class="tb-key">设标点</span>
        <span class="mono">{{ beacon.coord }}</span>
        <span class="tb-sep"></span>
        <span class="tb-key">分析范围</span>
        <el-select v-model="scope" size="small" style="width: 176px">
          <el-option label="按周边范围（500 m）" value="around" />
          <el-option label="按航道里程段" value="reach" />
        </el-select>
        <span class="tb-key">基准期</span>
        <el-select v-model="baseId" size="small" style="width: 124px">
          <el-option v-for="b in batches" :key="b.id" :label="b.date" :value="b.id" :disabled="b.id === cmpId" />
        </el-select>
        <span class="tb-key">对比期</span>
        <el-select v-model="cmpId" size="small" style="width: 124px">
          <el-option v-for="b in batches" :key="b.id" :label="b.date" :value="b.id" :disabled="b.id === baseId" />
        </el-select>
        <span class="sp"></span>
        <el-button type="primary" :disabled="cmp.level !== 'comparable'" @click="genSuggestion">
          <el-icon><Promotion /></el-icon> 生成建议
        </el-button>
      </div>
      <div class="tb-line">
        <span class="tb-key">图层</span>
        <el-checkbox-group v-model="layers" size="small" class="layer-group">
          <el-checkbox value="channel">航道</el-checkbox>
          <el-checkbox value="beacon">航标</el-checkbox>
          <el-checkbox value="shallow">浅点</el-checkbox>
          <el-checkbox value="coverage">测深覆盖</el-checkbox>
          <el-checkbox value="silt">冲淤</el-checkbox>
        </el-checkbox-group>
        <span class="sp"></span>
        <span class="layer-note">取消勾选即从地图、图例与证据列表中同步移除；地图左上角 ＋/－ 缩放</span>
      </div>
      <div class="tb-line">
        <span class="tb-key">条件核对</span>
        <span v-for="c in conditionTags" :key="c.text" class="cond" :class="c.tone">{{ c.text }}</span>
        <span class="tb-sep"></span>
        <span class="tb-key">对照视图</span>
        <el-radio-group v-model="periodFocus" size="small">
          <el-radio-button value="both">两期</el-radio-button>
          <el-radio-button value="base">仅基准期</el-radio-button>
          <el-radio-button value="cmp">仅对比期</el-radio-button>
        </el-radio-group>
        <span class="sp"></span>
        <span class="tb-key">计算状态</span>
        <el-tag size="small" :type="calcTag.type" effect="plain">{{ calcTag.text }}</el-tag>
      </div>
      <div v-if="cmp.level !== 'comparable'" class="cmp-banner">
        <div class="cmp-h">
          <b>⚠ {{ periodFocus === 'both' ? '两期不可比，差异结论已停用' : '单期查看中，不做差异计算' }}</b>
          <span class="sp"></span>
          <el-button text size="small" @click="feedbackDialog = true">反馈比对问题</el-button>
        </div>
        <div v-for="(r, i) in cmp.reasons" :key="i" class="cmp-r">· {{ r }}</div>
        <div class="cmp-f">仍可单期查看：左栏两张测次卡的属性、右栏图例与证据列表照常核对；「生成建议」入口已停用。</div>
      </div>
    </div>

    <div class="split-3">
      <!-- 左：测次卡 -->
      <div>
        <div class="batch-card panel" :class="{ base: true }">
          <div class="panel-head">
            <span class="t">基准期</span>
            <span class="sp"></span>
            <el-tag v-if="base" size="small" effect="plain">{{ base.at }}</el-tag>
          </div>
          <div v-if="base">
            <div class="bn">{{ base.name }}</div>
            <div class="kv">
              <span class="k">测次日期</span><span class="v">{{ base && base.at }}</span>
              <span class="k">覆盖范围</span><span class="v">{{ base.cover }}</span>
              <span class="k">来源单位</span><span class="v">{{ base.org }}</span>
              <span class="k">平面坐标系</span><span class="v">{{ base.planeDatum }}</span>
              <span class="k">深度基准</span><span class="v">{{ base.depthDatum }}</span>
              <span class="k">质检结论</span>
              <span class="v">
                <el-tag size="small" :type="dTag(dTone('SURVEY_QUALITY', base.quality))">{{ dLabel('SURVEY_QUALITY', base.quality) }}</el-tag>
              </span>
              <span class="k">比例尺</span><span class="v">{{ base.scale }}</span>
              <span class="k">版本</span><span class="v">{{ base.version }}</span>
            </div>
            <div v-if="baseDiffTags.length" class="chip-row" style="margin-top: 8px">
              <span v-for="t in baseDiffTags" :key="t" class="chip warn">{{ t }}</span>
            </div>
          </div>
        </div>

        <div class="batch-card panel">
          <div class="panel-head">
            <span class="t">对比期</span>
            <span class="sp"></span>
            <el-tag v-if="cmpBatch" size="small" effect="plain">{{ cmpBatch.at }}</el-tag>
          </div>
          <div v-if="cmpBatch">
            <div class="bn">{{ cmpBatch.name }}</div>
            <div class="kv">
              <span class="k">测次日期</span><span class="v">{{ cmpBatch && cmpBatch.at }}</span>
              <span class="k">覆盖范围</span><span class="v">{{ cmpBatch.cover }}</span>
              <span class="k">来源单位</span><span class="v">{{ cmpBatch.org }}</span>
              <span class="k">平面坐标系</span><span class="v">{{ cmpBatch.planeDatum }}</span>
              <span class="k">深度基准</span><span class="v">{{ cmpBatch.depthDatum }}</span>
              <span class="k">质检结论</span>
              <span class="v">
                <el-tag size="small" :type="dTag(dTone('SURVEY_QUALITY', cmpBatch.quality))">{{ dLabel('SURVEY_QUALITY', cmpBatch.quality) }}</el-tag>
              </span>
              <span class="k">比例尺</span><span class="v">{{ cmpBatch.scale }}</span>
              <span class="k">版本</span><span class="v">{{ cmpBatch.version }}</span>
            </div>
            <div v-if="cmpDiffTags.length" class="chip-row" style="margin-top: 8px">
              <span v-for="t in cmpDiffTags" :key="t" class="chip bad">{{ t }}</span>
            </div>
          </div>
        </div>

        <div v-if="cmp.level !== 'comparable'" class="notice warn">
          <div>
            <b>不可比原因</b>
            <div v-for="(r, i) in cmp.reasons" :key="i">{{ r }}</div>
          </div>
          <el-button text size="small" @click="feedbackDialog = true">反馈比对问题</el-button>
        </div>
        <div v-else class="notice info">
          <span>两期测次的平面坐标系与深度基准一致、覆盖范围有效重叠，可生成差异评估。</span>
        </div>
      </div>

      <!-- 中：地图 -->
      <div class="map-wrap">
        <SurveyMap
          :key="mapKey"
          :markers="markers"
          :areas="areas"
          :height="'calc(100vh - 300px)'"
          :legend="mapLegend"
          :center="mapCenter"
          :zoom="mapZoom"
          @pick="onPick"
          @tilefail="onTileFail"
          @tileok="baseOffline = false"
        />
        <div v-if="baseOffline" class="map-offline">
          <div class="mo-h">底图瓦片不可用</div>
          <div class="mo-b">网络或瓦片服务不可达，地图只保留已保存的测次要素与图例；左栏测次属性、右栏图例与证据列表仍可核对。</div>
          <el-button text size="small" @click="retryBase">重试加载底图</el-button>
        </div>
        <div v-if="located" class="locate-card">
          <div class="lc-h">
            <span class="lc-t">已定位</span>
            <span class="sp"></span>
            <el-button text size="small" @click="clearLocate">退出定位</el-button>
          </div>
          <div class="lc-l">{{ layerNameOf(located.type) }} · {{ located.label }}</div>
          <div class="lc-m">测次 {{ batchName(located.batchId) }}</div>
          <div class="lc-m">版本 {{ located.version }} · {{ located.at }}</div>
          <div class="lc-m">深度 {{ located.depth.toFixed(2) }} m（{{ dLabel('EVIDENCE_TYPE', located.type) }}）</div>
        </div>
      </div>

      <!-- 右：摘要 / 图例 / 证据 -->
      <div>
        <div class="panel">
          <div class="panel-head">
            <span class="t">变化摘要</span>
            <span class="sp"></span>
            <span class="muted" style="font-size: 12px">{{ calcDetail }}</span>
          </div>
          <div class="digest-grid">
            <div class="digest">
              <div class="lb">水深变化<span class="dg-type">{{ digest.depthType }}</span></div>
              <div class="vl" :class="digest.depthChangeTone">{{ digest.depthChange }}</div>
              <div class="src">来源：{{ digest.depthSrc }}</div>
            </div>
            <div class="digest">
              <div class="lb">淤积厚度<span class="dg-type">{{ digest.siltType }}</span></div>
              <div class="vl" :class="digest.siltTone">{{ digest.silt }}</div>
              <div class="src">来源：{{ digest.siltSrc }}</div>
            </div>
            <div class="digest">
              <div class="lb">浅点扩大面积<span class="dg-type">{{ digest.areaType }}</span></div>
              <div class="vl">{{ digest.area }}</div>
              <div class="src">来源：{{ digest.areaSrc }}</div>
            </div>
            <div class="digest">
              <div class="lb">航槽变化<span class="dg-type">{{ digest.channelType }}</span></div>
              <div class="vl sm">{{ digest.channel }}</div>
              <div class="src">来源：{{ digest.channelSrc }}</div>
            </div>
          </div>
          <div v-if="periodFocus !== 'both'" class="hint" style="margin-top: 8px">当前为单期查看，差异结论暂停计算</div>
          <div v-else-if="cmp.level !== 'comparable'" class="hint warn" style="margin-top: 8px">暂不可比，不给结论</div>
        </div>

        <div class="panel">
          <div class="panel-head">
            <span class="t">图例</span>
            <span class="sp"></span>
            <span class="muted">{{ layerLegend.length }} / 5 图层</span>
          </div>
          <div v-for="l in layerLegend" :key="l.key" class="lg-row">
            <span class="lg-dot" :style="{ background: l.color, opacity: l.opacity }"></span>
            <span class="lg-name">{{ l.name }}</span>
            <span class="lg-type" :class="l.cls">{{ l.type }}</span>
            <span class="lg-note">{{ l.note }}</span>
          </div>
          <div class="lg-foot">
            成果口径：实测 <b>100%</b>、推算 <b>75%</b>、模型成果 <b>45%</b> 不透明度；未勾选图层不再绘制
          </div>
        </div>

        <div class="panel">
          <div class="panel-head">
            <span class="t">证据列表</span>
            <span class="sp"></span>
            <span class="muted">{{ evidence.length }} 条</span>
          </div>
          <div v-for="e in evidence" :key="e.id" class="ev-row" :class="{ hot: picked === e.id }" @click="pick(e)">
            <div>
              <span class="ev-layer">{{ layerNameOf(e.type) }}</span>
              <el-tag size="small" :type="e.type === 'measured' ? 'success' : e.type === 'derived' ? 'warning' : 'info'">
                {{ dLabel('EVIDENCE_TYPE', e.type) }}
              </el-tag>
              <span style="margin-left: 6px">{{ e.label }}</span>
            </div>
            <div class="muted" style="font-size: 12px">
              {{ batchName(e.batchId) }} · {{ e.version }} · {{ e.at }}
            </div>
            <div class="hint">{{ e.note }}</div>
          </div>
          <div v-if="!evidence.length" class="hint">暂无该航标的测深证据</div>
        </div>
      </div>
    </div>

    <el-dialog v-model="feedbackDialog" title="反馈比对问题" width="500px">
      <el-form label-width="88px">
        <el-form-item label="问题类型">
          <el-select v-model="feedbackType" style="width: 100%">
            <el-option label="基准期深度基准不同" value="datum" />
            <el-option label="测次覆盖范围不足" value="coverage" />
            <el-option label="质检结论未确认" value="quality" />
            <el-option label="其他" value="other" />
          </el-select>
        </el-form-item>
        <el-form-item label="说明">
          <el-input v-model="feedbackNote" type="textarea" :rows="2" placeholder="补充说明" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="feedbackDialog = false">取消</el-button>
        <el-button type="primary" @click="sendFeedback">提交</el-button>
      </template>
    </el-dialog>
  </div>

  <div v-else class="page-wrap">
    <div class="panel empty-box"><div>未找到该航标</div></div>
  </div>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import SurveyMap from '../components/SurveyMap.vue'
import {
  BEACONS,
  COMPARABILITY,
  DEPTH_EVIDENCE,
  SURVEY_BATCHES,
  batchById,
  compareBatches,
  dLabel,
  dTag,
  dTone,
  evidenceOf,
  generateRelocation
} from '../mock/beacon-ops'

const route = useRoute()
const router = useRouter()

const beacon = computed(() => BEACONS.find((b) => b.id === route.params.beaconId) || null)
const batches = computed(() =>
  SURVEY_BATCHES.filter((b) => (b.beaconIds || []).includes(route.params.beaconId)).map((b) => ({
    ...b,
    date: b.at || b.date
  }))
)
const baseId = ref('')
const cmpId = ref('')
const scope = ref('around')
const layers = ref(['channel', 'beacon', 'shallow', 'coverage', 'silt'])
const picked = ref('')
const periodFocus = ref('both')
const mapFocus = ref(null)
const baseOffline = ref(false)
const mapKey = ref(0)
const feedbackDialog = ref(false)
const feedbackType = ref('datum')
const feedbackNote = ref('')

watch(
  batches,
  (list) => {
    if (!list.length) return
    const sorted = [...list].sort((a, b) => (a.date < b.date ? 1 : -1))
    cmpId.value = sorted[0].id
    const older = sorted.find((b) => b.date < sorted[0].date && b.quality !== 'fail')
    baseId.value = older ? older.id : sorted[sorted.length - 1].id
  },
  { immediate: true }
)

const base = computed(() => batchById(baseId.value))
const cmpBatch = computed(() => batchById(cmpId.value))
const cmp = computed(() => (baseId.value && cmpId.value ? compareBatches(baseId.value, cmpId.value) : { level: 'incomparable', reasons: ['请选择两期测次'] }))
const comparabilityLabel = computed(() => dLabel('COMPARABILITY', cmp.value.level === 'comparable' ? 'comparable' : cmp.value.level === 'partial' ? 'partial' : 'incomparable'))

const baseDiffTags = computed(() => (base.value && base.value.quality !== 'pass' ? ['质检' + dLabel('SURVEY_QUALITY', base.value.quality)] : []))
const cmpDiffTags = computed(() => {
  if (!cmpBatch.value) return []
  const tags = []
  if (cmpBatch.value.quality !== 'pass') tags.push('质检' + dLabel('SURVEY_QUALITY', cmpBatch.value.quality))
  if (base.value && cmpBatch.value.depthDatum !== base.value.depthDatum) tags.push('深度基准不同')
  if (base.value && cmpBatch.value.planeDatum !== base.value.planeDatum) tags.push('平面坐标系不同')
  return tags
})

const LAYER_OF_TYPE = { measured: 'coverage', derived: 'shallow', model: 'silt' }
const evidenceAll = computed(() => evidenceOf(route.params.beaconId))
const evidence = computed(() =>
  evidenceAll.value.filter((e) => {
    if (layers.value.indexOf(LAYER_OF_TYPE[e.type]) < 0) return false
    if (periodFocus.value === 'both') return true
    return e.batchId === (periodFocus.value === 'base' ? baseId.value : cmpId.value)
  })
)

const batchOf = (which) => (which === 'base' ? base.value : cmpBatch.value)

const calcTag = computed(() => {
  if (periodFocus.value !== 'both') return { text: '单期查看', type: 'info' }
  const lv = cmp.value.level
  if (lv === 'comparable') return { text: '已计算', type: 'success' }
  if (lv === 'partial') return { text: '部分可比', type: 'warning' }
  return { text: '不可计算', type: 'danger' }
})

const calcDetail = computed(() => {
  if (periodFocus.value !== 'both') {
    const b = batchOf(periodFocus.value)
    return '单期 · ' + (b ? b.at : '')
  }
  if (cmp.value.level === 'comparable') return base.value && cmpBatch.value ? base.value.at + ' → ' + cmpBatch.value.at : ''
  return '条件不一致'
})

const conditionTags = computed(() => {
  const b = base.value
  const c = cmpBatch.value
  if (!b || !c) return [{ text: '待选择两期测次', tone: 'warn' }]
  const out = []
  out.push(
    b.depthDatum === c.depthDatum
      ? { text: '深度基准一致 · ' + b.depthDatum, tone: 'ok' }
      : { text: '深度基准不同：' + b.depthDatum + ' → ' + c.depthDatum, tone: 'warn' }
  )
  out.push(
    b.planeDatum === c.planeDatum
      ? { text: '平面坐标系一致 · ' + b.planeDatum, tone: 'ok' }
      : { text: '平面坐标系不同：' + b.planeDatum + ' → ' + c.planeDatum, tone: 'warn' }
  )
  const days = Math.round((new Date(c.at) - new Date(b.at)) / 86400000)
  if (days <= 0) out.push({ text: '时序条件：对比期早于基准期', tone: 'warn' })
  else if (days > 180) out.push({ text: '时序间隔 ' + days + ' 天（>180 天，季节影响须说明）', tone: 'warn' })
  else out.push({ text: '时序间隔 ' + days + ' 天', tone: 'ok' })
  if (b.quality !== 'pass' || c.quality !== 'pass') out.push({ text: '质检未通过 · ' + (c.quality !== 'pass' ? '对比期' : '基准期'), tone: 'warn' })
  else out.push({ text: '两期质检均合格', tone: 'ok' })
  return out
})

const mapCenter = computed(() => {
  if (mapFocus.value) return [mapFocus.value.lat, mapFocus.value.lng]
  const bc = parseCoord(beacon.value && beacon.value.coord)
  return bc ? [bc[1], bc[0]] : [19.9, 109.9]
})
const mapZoom = computed(() => (mapFocus.value ? 15 : 12))
const located = computed(() => (mapFocus.value ? evidenceAll.value.filter((e) => e.id === mapFocus.value.id)[0] || null : null))

watch(periodFocus, () => {
  mapFocus.value = null
  picked.value = ''
})

watch(
  () => route.params.beaconId,
  () => {
    mapFocus.value = null
    picked.value = ''
    baseOffline.value = false
    periodFocus.value = 'both'
  }
)

const digest = computed(() => {
  const measured = evidenceAll.value.filter((e) => e.type === 'measured')
  const baseM = measured.filter((e) => e.batchId === baseId.value)[0]
  const cmpM = measured.filter((e) => e.batchId === cmpId.value)[0]
  const derived = evidenceAll.value.filter((e) => e.type === 'derived')[0]
  const model = evidenceAll.value.filter((e) => e.type === 'model')[0]
  if (periodFocus.value !== 'both' || cmp.value.level !== 'comparable' || !baseM || !cmpM) {
    const why = periodFocus.value !== 'both' ? '单期查看' : '暂不可比'
    return {
      depthChange: '—',
      depthSrc: why,
      depthType: '实测',
      depthChangeTone: '',
      silt: '—',
      siltSrc: why,
      siltType: '模型成果',
      siltTone: '',
      area: '—',
      areaSrc: why,
      areaType: '推算',
      channel: periodFocus.value !== 'both' ? '单期查看' : '暂不可比',
      channelSrc: why,
      channelType: '综合判定'
    }
  }
  const diff = cmpM.depth - baseM.depth
  return {
    depthChange: (diff > 0 ? '+' : '') + diff.toFixed(2) + ' m',
    depthSrc: `${base.value.at} → ${cmpBatch.value.at}`,
    depthType: '实测',
    depthChangeTone: diff < 0 ? 'bad' : 'ok',
    silt: model ? Math.abs(model.depth).toFixed(2) + ' m' : '—',
    siltSrc: model ? `${dLabel('EVIDENCE_TYPE', model.type)} · ${model.version}` : '—',
    siltType: '模型成果',
    siltTone: model && model.depth < 0 ? 'bad' : '',
    area: derived ? '1 800 m²' : '—',
    areaSrc: derived ? `${dLabel('EVIDENCE_TYPE', derived.type)} · 浅点包络比对` : '—',
    areaType: '推算',
    channel: diff < -0.3 ? '航道边缘水深下降，建议复核标位' : '航槽总体稳定',
    channelSrc: '两期设标点水深与浅点包络',
    channelType: '综合判定'
  }
})

const LAYER_META = [
  { key: 'channel', name: '航道边界', type: '底图要素', cls: 'base', color: '#006fff', opacity: 0.16, note: '航道里程段范围' },
  { key: 'beacon', name: '当前设标点', type: '实测', cls: 'measured', color: '#006fff', opacity: 1, note: '设标坐标，来自航标台账' },
  { key: 'coverage', name: '测深覆盖', type: '实测', cls: 'measured', color: '#1b6299', opacity: 1, note: '两期测线覆盖点位' },
  { key: 'shallow', name: '浅点', type: '推算', cls: 'derived', color: '#f08a24', opacity: 0.75, note: '浅点包络推算位置' },
  { key: 'silt', name: '冲淤', type: '模型成果', cls: 'model', color: '#e0663c', opacity: 0.45, note: '冲淤量模型散点与范围' }
]

const layerLegend = computed(() =>
  LAYER_META.filter((l) => layers.value.indexOf(l.key) >= 0).map((l) =>
    l.key === 'channel' ? { ...l, note: scope.value === 'reach' ? '按航道里程段裁剪' : '按设标点周边 500 m 裁剪' } : l
  )
)

const mapLegend = computed(() =>
  layerLegend.value.map((l) => ({
    text: `${l.name} · ${l.type}`,
    tone: l.key === 'silt' ? 'bad' : l.key === 'shallow' ? 'warn' : l.key === 'coverage' ? 'ok' : 'info',
    round: l.key !== 'channel'
  }))
)

function layerNameOf(type) {
  return type === 'measured' ? '测深覆盖' : type === 'derived' ? '浅点' : '冲淤'
}

function parseCoord(c) {
  const p = String(c || '').split(',')
  if (p.length < 2) return null
  return [Number(p[0]), Number(p[1])]
}

const markers = computed(() => {
  const list = []
  const bc = parseCoord(beacon.value && beacon.value.coord)
  if (bc && layers.value.indexOf('beacon') >= 0) {
    list.push({ id: 'current', lng: bc[0], lat: bc[1], tone: '#006fff', shape: 'circle', label: beacon.value.no, tip: '当前设标点' })
  }
  if (layers.value.indexOf('shallow') >= 0) {
    evidence.value
      .filter((e) => e.type === 'derived')
      .forEach((e) => list.push({ id: e.id, lng: e.lng, lat: e.lat, tone: '#f08a24', shape: 'triangle', label: `${e.depth.toFixed(2)} m`, tip: e.label }))
  }
  if (layers.value.indexOf('coverage') >= 0) {
    evidence.value
      .filter((e) => e.type === 'measured')
      .forEach((e) => list.push({ id: e.id, lng: e.lng, lat: e.lat, tone: '#1b6299', shape: 'hollow', tip: `${e.label} · ${e.depth.toFixed(2)} m · ${batchName(e.batchId)}` }))
  }
  return list
})

const areas = computed(() => {
  const list = []
  const bc = parseCoord(beacon.value && beacon.value.coord)
  if (!bc) return list
  if (layers.value.indexOf('channel') >= 0) {
    const reach = scope.value === 'reach'
    const dx = reach ? 0.032 : 0.0048
    const dy = reach ? 0.006 : 0.0048
    list.push({
      type: 'polygon',
      color: '#006fff',
      fillOpacity: 0.1,
      label: reach ? '航道里程段范围' : '周边范围 500 m',
      path: [
        [bc[0] - dx, bc[1] - dy],
        [bc[0] + dx, bc[1] - dy],
        [bc[0] + dx, bc[1] + dy],
        [bc[0] - dx, bc[1] + dy]
      ]
    })
  }
  if (layers.value.indexOf('silt') >= 0) {
    evidence.value
      .filter((e) => e.type === 'model')
      .forEach((e) => {
        list.push({
          type: 'circle',
          lng: e.lng,
          lat: e.lat,
          radius: 420,
          color: e.depth < 0 ? '#e0663c' : '#2f7fd0',
          fillOpacity: 0.18,
          label: `冲淤 ${e.depth.toFixed(2)} m`
        })
      })
  }
  return list
})

function batchName(id) {
  const b = batchById(id)
  return b ? b.name : '—'
}

function pick(e) {
  picked.value = e.id
  mapFocus.value = { id: e.id, lng: e.lng, lat: e.lat }
  baseOffline.value = false
}

function clearLocate() {
  mapFocus.value = null
  picked.value = ''
}

function onTileFail() {
  baseOffline.value = true
}

function retryBase() {
  baseOffline.value = false
  mapKey.value += 1
}

function onPick(p) {
  picked.value = p.id
}

function genSuggestion() {
  const sug = generateRelocation(route.params.beaconId, baseId.value, cmpId.value)
  ElMessage.success('移标建议已生成：' + sug.id)
  router.push(`/relocation/${sug.id}`)
}

function sendFeedback() {
  feedbackDialog.value = false
  ElMessage.success('已提交比对问题反馈（演示）')
}
</script>

<style scoped>
.top-bar { margin-bottom: 12px; }
.tb-line { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; }
.tb-line + .tb-line { margin-top: 10px; }
.tb-key { font-size: 12px; color: #8a99ad; }
.tb-sep { width: 1px; height: 16px; background: #e3ebf7; margin: 0 2px; }
.layer-group { display: flex; gap: 4px; }
.layer-group :deep(.el-checkbox) { margin-right: 10px; }
.layer-note { font-size: 12px; color: #a6b3c4; }
.lg-row { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; padding: 6px 0; font-size: 12px; border-bottom: 1px dashed #eef3fa; }
.lg-dot { width: 10px; height: 10px; border-radius: 3px; flex: none; }
.lg-name { color: #1f2d3d; min-width: 72px; }
.lg-type { font-size: 11px; padding: 0 6px; border-radius: 8px; line-height: 17px; white-space: nowrap; flex: none; }
.lg-type.measured { background: #eaf7f1; color: #0a8f63; }
.lg-type.derived { background: #fdf3e3; color: #b4760c; }
.lg-type.model { background: #f7edf9; color: #8c4aa0; }
.lg-type.base { background: #eef3fb; color: #3d5d8f; }
.lg-note { color: #a6b3c4; flex-basis: 100%; padding-left: 18px; }
.lg-foot { margin-top: 6px; font-size: 11px; color: #a6b3c4; line-height: 1.5; }
.cond { font-size: 12px; padding: 1px 8px; border-radius: 9px; line-height: 18px; white-space: nowrap; }
.cond.ok { background: #eaf7f1; color: #0a8f63; }
.cond.warn { background: #fdf3e3; color: #b4760c; }
.panel-head .t { white-space: nowrap; }
.cmp-banner { margin-top: 10px; padding: 10px 12px; border: 1px solid #f3d6a8; background: #fffaf1; border-radius: 6px; }
.cmp-h { display: flex; align-items: center; gap: 8px; color: #a86400; font-size: 13px; }
.cmp-r { font-size: 12px; color: #8a6a33; margin-top: 4px; }
.cmp-f { font-size: 12px; color: #8a99ad; margin-top: 6px; }
.map-wrap { position: relative; }
.map-offline {
  position: absolute; left: 52px; top: 12px; right: 12px; z-index: 600;
  background: rgba(255, 250, 241, .97); border: 1px solid #f3d6a8; border-radius: 6px;
  padding: 10px 12px; box-shadow: 0 2px 10px rgba(16, 68, 145, .12);
}
.mo-h { font-size: 13px; font-weight: 600; color: #a86400; }
.mo-b { font-size: 12px; color: #8a99ad; margin-top: 4px; line-height: 1.6; }
.locate-card {
  position: absolute; right: 12px; top: 12px; z-index: 600; width: 236px;
  background: rgba(255, 255, 255, .97); border: 1px solid #d6e5fb; border-radius: 6px;
  padding: 8px 10px; box-shadow: 0 2px 10px rgba(16, 68, 145, .14);
}
.lc-h { display: flex; align-items: center; }
.lc-t { font-size: 11px; padding: 0 6px; border-radius: 8px; background: #eef5ff; color: #1845a0; line-height: 17px; }
.lc-l { font-size: 13px; font-weight: 600; color: #1f2d3d; margin-top: 6px; }
.lc-m { font-size: 12px; color: #8a99ad; margin-top: 2px; }
.digest .lb { display: flex; align-items: center; flex-wrap: wrap; gap: 6px; }
.dg-type { white-space: nowrap; flex: none; margin-left: 0; font-size: 11px; padding: 0 5px; border-radius: 8px; background: #eef3fb; color: #3d5d8f; }
.ev-layer { font-size: 11px; color: #8a99ad; margin-right: 6px; }
.batch-card .bn { font-size: 13px; font-weight: 600; color: #1845a0; margin-bottom: 8px; }
.ev-row {
  padding: 8px 10px;
  border-bottom: 1px solid #eef3fa;
  cursor: pointer;
}
.ev-row:hover { background: #f7fafd; }
.ev-row.hot { background: #eef5ff; }
.digest-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.digest .lb { font-size: 12px; color: #8a99ad; }
.digest .vl { font-size: 18px; font-weight: 700; color: #1f2d3d; }
.digest .vl.sm { font-size: 13px; font-weight: 600; }
.digest .vl.ok { color: #01b27b; }
.digest .vl.bad { color: #e04a4a; }
.digest .src { font-size: 11px; color: #a6b3c4; }
</style>
