<template>
  <div class="page-wrap vd-page">
    <el-breadcrumb separator="›" class="crumb">
      <el-breadcrumb-item>航道养护尺度动态管理</el-breadcrumb-item>
      <el-breadcrumb-item>监测站点管理</el-breadcrumb-item>
      <el-breadcrumb-item>监测站点综合管理</el-breadcrumb-item>
      <el-breadcrumb-item>{{ tab === 'replay' ? '录像回放' : '实时视频' }}</el-breadcrumb-item>
    </el-breadcrumb>

    <div class="page-head">
      <div>
        <h3>{{ station ? station.name : '视频监控点' }}</h3>
        <div class="sub">
          <span class="mono">{{ stationId }}</span>
          <span class="sep">·</span>
          <span>{{ stationTypeText }}</span>
          <span class="sep">·</span>
          <span>{{ station ? station.channelName : '—' }}</span>
          <span class="sep">·</span>
          <span>维护单位 {{ station ? station.maintenanceOrg : '—' }}</span>
          <el-tag size="small" effect="plain" class="sample-tag">{{ SAMPLE_TAG }}</el-tag>
          <span class="muted">演示数据，非真实视频流</span>
        </div>
      </div>
      <div class="head-actions">
        <div class="role-pick">
          <span class="role-label">演示权限</span>
          <el-select v-model="permState.role" size="small" style="width: 138px">
            <el-option v-for="r in ROLES" :key="r.value" :label="r.label" :value="r.value">
              <span class="opt-role"><span>{{ r.label }}</span><span class="muted">{{ r.perms.replay ? '可回放' : '无回放' }}</span></span>
            </el-option>
          </el-select>
        </div>
        <el-button :icon="ArrowLeft" @click="goBack">返回站点详情</el-button>
      </div>
    </div>

    <div v-if="!station" class="panel notice-panel">
      未找到站点 <span class="mono">{{ stationId }}</span>，请从「监测站点综合管理」进入。
    </div>
    <div v-else-if="!isVideoStation" class="panel notice-panel">
      当前站点不是视频监控点，不提供视频页签。
      <el-button link type="primary" @click="goBack">返回站点详情</el-button>
    </div>

    <template v-else>
      <div class="tab-strip">
        <button class="vd-tab" :class="{ active: tab === 'realtime' }" @click="tab = 'realtime'">实时视频</button>
        <button class="vd-tab" :class="{ active: tab === 'replay' }" @click="tab = 'replay'">录像回放</button>
        <span class="tab-note">「实时视频」页签演示实时可用 / 离线 / 未授权三态；录像回放为本页主体</span>
      </div>

      <!-- 实时视频页签：只表达实时可用 / 离线 / 未授权三态，历史索引不受影响 -->
      <div v-if="tab === 'realtime'" class="panel rt-panel">
        <div class="rt-head">
          <span class="panel-title">实时视频</span>
          <el-tag size="small" effect="plain">视频播放演示</el-tag>
          <span class="sp" />
          <span class="muted">实时画面不可用时不影响历史录像索引，可切到「录像回放」继续检索</span>
        </div>
        <div class="rt-grid">
          <div class="rt-cams">
            <div class="sec-label"><span><el-icon><VideoCamera /></el-icon> 摄像机</span><span class="muted">{{ cameras.length }}</span></div>
            <div
              v-for="c in cameras"
              :key="c.id"
              class="cam-row"
              :class="{ active: rtCamera && c.id === rtCamera.id, blocked: !c.authorized }"
              @click="rtCameraId = c.id"
            >
              <span class="dot" :style="{ background: camDot(c) }" />
              <div class="cam-main">
                <div class="cam-name">{{ camShort(c) }}</div>
                <div class="cam-state">
                  <el-tag size="small" :type="camTagType(c)" effect="plain">{{ camStateText(c) }}</el-tag>
                  <span class="mono">{{ c.channelId }}</span>
                </div>
              </div>
            </div>
            <div v-if="!cameras.length" class="empty-hint">该站点尚未配置摄像机</div>
          </div>
          <div class="rt-stage-wrap">
            <div class="stage rt-stage">
              <template v-if="rtState.key === 'live'">
                <div class="stage-grid" />
                <div class="stage-tl">
                  <span class="rec on">● 实时</span>
                  <span class="mono">{{ fmtTime(rtNow) }}</span>
                </div>
                <div class="stage-watermark">视频播放演示<small>实时画面为演示占位，非真实视频流</small></div>
                <div class="stage-bl">
                  <span>{{ rtCamera ? rtCamera.name : '' }}</span>
                  <span class="muted">{{ rtDevice ? rtDevice.model + ' · 心跳 ' + fmtTime(rtDevice.heartbeatAt) : '' }}</span>
                </div>
              </template>
              <div v-else class="stage-state">
                <el-icon class="big" :class="{ warn: rtState.key === 'offline' }">
                  <WarningFilled v-if="rtState.key === 'offline'" />
                  <Lock v-else />
                </el-icon>
                <div class="st-title">{{ rtState.text }}</div>
                <div v-if="rtState.key === 'offline'" class="st-desc">
                  最后心跳 {{ rtCamera ? fmtTime(rtCamera.lastHeartbeatAt) : '—' }}，历史录像索引保留，可继续在「录像回放」检索。
                </div>
                <div v-else class="st-desc">当前账号（{{ roleName }}）未获该通道实时画面授权，不发起取流。</div>
              </div>
            </div>
            <div class="rt-foot">
              <el-button type="primary" size="small" @click="tab = 'replay'">进入录像回放</el-button>
              <span class="muted">实时视频与录像回放的授权、可用状态相互独立。</span>
            </div>
          </div>
        </div>
      </div>

      <!-- 录像回放页签：左检索 / 中播放器 + 时间轴 / 右片段与标签命中 -->
      <div v-else class="vd-grid">
        <aside class="panel side-left">
          <div class="side-sec">
            <div class="sec-label">站点</div>
            <el-select :model-value="stationId" size="small" style="width: 100%" @change="switchStation">
              <el-option v-for="s in videoStations" :key="s.id" :label="s.name" :value="s.id">
                <span>{{ s.name }}</span>
                <span class="opt-id mono">{{ s.id }}</span>
              </el-option>
            </el-select>
            <div class="st-meta mono">{{ station.id }} · {{ station.mileage }}</div>
            <div class="st-meta">{{ station.channelName }}</div>
            <div class="st-meta">维护单位 {{ station.maintenanceOrg }}</div>
            <div class="st-meta">视频通道 {{ videoChannels.length }} 个 · 摄像机 {{ cameras.length }} 台</div>
          </div>

          <div class="side-sec">
            <div class="sec-label"><span><el-icon><VideoCamera /></el-icon> 摄像机</span><span class="muted">{{ cameras.length }}</span></div>
            <div
              v-for="c in cameras"
              :key="c.id"
              class="cam-row"
              :class="{ active: c.id === selectedCameraId, blocked: !c.authorized }"
              @click="pickCamera(c)"
            >
              <span class="dot" :style="{ background: camDot(c) }" />
              <div class="cam-main">
                <div class="cam-name">{{ camShort(c) }}</div>
                <div class="cam-state">
                  <el-tag size="small" :type="camTagType(c)" effect="plain">{{ camStateText(c) }}</el-tag>
                  <span class="mono">{{ c.channelId }}</span>
                </div>
              </div>
            </div>
            <div v-if="!cameras.length" class="empty-hint">该站点尚未配置摄像机</div>
            <div class="cam-note">未授权摄像机不可检索；服务不可用的摄像机只能查看已缓存片段。</div>
          </div>

          <div class="side-sec">
            <div class="sec-label"><span>日期时间范围</span><span class="muted">最近 {{ RECENT_DAYS }} 天</span></div>
            <div class="date-wrap" :class="{ 'has-err': !!rangeError, flash: dateFlash }">
              <el-date-picker
                v-model="draft.range"
                type="datetimerange"
                size="small"
                range-separator="至"
                start-placeholder="开始时间"
                end-placeholder="结束时间"
                :disabled-date="disabledDate"
                :clearable="false"
                style="width: 100%"
              />
              <div v-if="rangeError" class="field-err">{{ rangeError }}</div>
              <div v-else-if="rangeInvalid" class="field-err">{{ rangeInvalid }}</div>
            </div>
          </div>

          <div class="side-sec">
            <div class="sec-label">标签类别</div>
            <el-select
              v-model="draft.tags"
              multiple
              collapse-tags
              collapse-tags-tooltip
              size="small"
              placeholder="全部标签类别"
              style="width: 100%"
            >
              <el-option v-for="t in TAG_CATEGORIES" :key="t.value" :label="t.label" :value="t.value">
                <span class="opt-tag"><i class="tag-dot" :style="{ background: TONE[t.tone] }" />{{ t.label }}</span>
              </el-option>
            </el-select>
          </div>

          <div class="side-actions">
            <el-button type="primary" size="small" :icon="Search" style="flex: 1" @click="runSearch()">查询</el-button>
            <el-button size="small" :icon="RefreshLeft" @click="resetSearch">重置</el-button>
          </div>

          <div class="range-hint">
            <el-icon><InfoFilled /></el-icon>
            <div class="rh-body">
              <div>可检索最近 {{ RECENT_DAYS }} 天，最早可检索 <span class="mono">{{ bounds.earliest }}</span></div>
              <div class="muted">最晚 <span class="mono">{{ bounds.latest }}</span>，空白段只表示本次未检索到录像</div>
              <div class="muted">演示：时段改为昨天 20:00–21:30 可验证「该时段暂无录像」</div>
            </div>
          </div>
        </aside>

        <section class="panel side-center">
          <div class="play-head">
            <span class="badge-demo">视频播放演示</span>
            <span class="cam-title">{{ selectedCamera ? selectedCamera.name : '未选择摄像机' }}</span>
            <span class="sp" />
            <span class="mono muted">{{ selectedCamera ? selectedCamera.channelId : '—' }}</span>
          </div>

          <div class="stage">
            <div v-if="noPermission" class="stage-state">
              <el-icon class="big"><Lock /></el-icon>
              <div class="st-title">{{ TEXT_NO_PERMISSION }}</div>
              <div class="st-desc">当前账号（{{ roleName }}）无该摄像机回放权限，未加载片段，也未发起取流。</div>
              <div class="st-desc muted">可在页头「演示权限」切换为值守人员或数据经办人员后重新查询。</div>
            </div>
            <div v-else-if="serviceDown" class="stage-state">
              <el-icon class="big warn"><WarningFilled /></el-icon>
              <div class="st-title">{{ TEXT_SERVICE_DOWN }}</div>
              <div class="st-desc">{{ selectedCamera.streamNote }}</div>
              <div class="st-desc muted">检索条件与已缓存片段已保留，取流恢复后可继续播放。</div>
              <el-button type="primary" size="small" :icon="Refresh" :loading="retrying" @click.stop="retryService">重试</el-button>
            </div>
            <div v-else class="stage-inner" @click="togglePlay">
              <div class="stage-grid" />
              <div class="stage-tl">
                <span class="rec" :class="{ on: playing }">● {{ playing ? '回放中' : '已暂停' }}</span>
                <span class="mono">{{ fmtTime(currentAt) }}</span>
              </div>
              <div class="stage-watermark">视频播放演示<small>时间轴与片段为演示数据，非真实视频流</small></div>
              <div v-if="!playing" class="stage-play"><el-icon :size="30"><VideoPlay /></el-icon></div>
              <div class="stage-bl">
                <span>{{ inClip ? '片段 ' + fmtClock(inClip.startAt) + ' – ' + fmtClock(inClip.endAt) : '当前位置未检索到录像' }}</span>
                <span class="muted">{{ selectedCamera ? selectedCamera.shortName : '' }}</span>
              </div>
            </div>
          </div>

          <div class="ctrl-bar">
            <el-button
              type="primary"
              size="small"
              :disabled="!canPlay"
              :icon="playing ? VideoPause : VideoPlay"
              @click="togglePlay"
            >{{ playing ? '暂停' : '播放' }}</el-button>
            <span class="pos"><span class="pos-label">当前位置</span><span class="mono">{{ fmtTime(currentAt) }}</span></span>
            <span class="sp" />
            <el-button link size="small" :disabled="!canPlay" @click="stepClip(-1)">上一段</el-button>
            <el-button link size="small" :disabled="!canPlay" @click="stepClip(1)">下一段</el-button>
          </div>

          <div class="timeline-wrap">
            <div class="tl-head">
              <span class="panel-title small">时间轴</span>
              <span class="legend"><i class="lg-solid" />实线段 = 有录像<i class="lg-blank" />空白段 = 未检索到</span>
              <span class="sp" />
              <span class="mono muted">{{ hasSearched ? spanText : '尚未检索' }}</span>
            </div>
            <div v-if="hasSearched" class="tl-track" @click="onTrackClick">
              <div
                v-for="seg in segments"
                :key="seg.clip.id"
                class="tl-seg"
                :class="{ active: seg.clip.id === activeClipId, off: seg.filtered }"
                :style="{ left: seg.left + '%', width: seg.width + '%' }"
                :title="segTitle(seg)"
                @click.stop="pickClip(seg.clip)"
              >
                <span v-if="seg.width >= 9" class="tl-seg-text">{{ fmtClock(seg.startAt) }}</span>
              </div>
              <div
                v-for="h in timelineHits"
                :key="h.id"
                class="tl-hit"
                :class="{ active: h.id === activeHitId }"
                :style="{ left: hitPct(h) + '%' }"
                :title="hitTagLabel(h) + ' · ' + fmtClock(h.hitAt) + ' · ' + h.summary"
                @click.stop="pickHit(h)"
              >
                <i class="hit-dot" :style="{ background: TONE[tagOf(h.tag).tone] }" />
              </div>
              <div class="tl-now" :style="{ left: pctOf(currentAt) + '%' }"><i /></div>
              <div v-if="!segments.length" class="tl-empty">
                {{ noPermission ? TEXT_NO_PERMISSION + '，未加载录像索引' : TEXT_NO_FOOTAGE }}
              </div>
            </div>
            <div v-else class="tl-track placeholder">
              <span class="muted">选择摄像机与检索时段后点「查询」，时间轴按本次检索时段等比例展开</span>
            </div>
            <div v-if="hasSearched" class="tl-axis">
              <span
                v-for="(t, i) in axisTicks"
                :key="t.ts"
                :class="{ last: i === axisTicks.length - 1 }"
                :style="{ left: t.left + '%' }"
              >{{ t.text }}</span>
            </div>
          </div>

          <div class="tl-foot">
            <span class="muted">{{ blankHint || '空白段只表示本次未检索到录像，不代表该时段没有录像文件' }}</span>
            <span class="sp" />
            <span v-if="activeHit" class="muted">已定位标签命中：{{ hitTagLabel(activeHit) }} {{ fmtClock(activeHit.hitAt) }}</span>
          </div>
        </section>

        <aside class="panel side-right">
          <div class="side-head">
            <span class="panel-title">片段结果</span>
            <span class="sp" />
            <span class="count">{{ tagMatchedClips.length }}<span v-if="applied.tags.length" class="muted"> / {{ clips.length }}</span></span>
          </div>
          <div v-if="hasSearched" class="res-range mono">{{ spanText }}</div>

          <div v-if="!hasSearched" class="empty-hint">选择摄像机与检索时段后点「查询」</div>
          <div v-else-if="noPermission" class="empty-hint bad">
            <el-icon><Lock /></el-icon>
            <span>{{ TEXT_NO_PERMISSION }}，未加载片段</span>
          </div>
          <div v-else-if="!clips.length" class="empty-hint">
            <el-icon><InfoFilled /></el-icon>
            <span>{{ TEXT_NO_FOOTAGE }}</span>
            <small>时间轴保留本次检索时段，空白表示未检索到录像。</small>
          </div>
          <div v-else class="clip-list">
            <div v-if="serviceDown" class="cache-note">视频服务暂不可用，以下为本地缓存的录像索引（仅可查看）</div>
            <div
              v-for="c in tagMatchedClips"
              :key="c.id"
              class="clip-card"
              :class="{ active: c.id === activeClipId, cached: serviceDown }"
              @click="pickClip(c)"
            >
              <div class="clip-top">
                <span class="clip-time mono">{{ clipWhen(c) }}</span>
                <span class="clip-dur">{{ durText(c) }}</span>
              </div>
              <div class="clip-meta">通道 {{ c.channelId }} · {{ camName(c.cameraId) }}</div>
              <div class="clip-tags">
                <el-tag
                  v-for="t in tagsForClip(c.id)"
                  :key="t.value"
                  size="small"
                  effect="light"
                  :type="tagType(t.tone)"
                  :class="{ 'tag-hit': activeHit && activeHit.clipId === c.id && activeHit.tag === t.value }"
                >{{ t.label }}</el-tag>
              </div>
              <div class="clip-sum">{{ c.summary }}</div>
            </div>
            <div v-if="!tagMatchedClips.length" class="empty-hint">当前标签类别下无匹配片段，可调整标签类别后重新查询</div>
          </div>

          <div class="side-sub-head">
            <span class="panel-title small">标签命中</span>
            <span class="sp" />
            <span class="count">{{ displayHits.length }}</span>
          </div>
          <div v-if="hasSearched && !noPermission" class="hit-list">
            <div
              v-for="h in displayHits"
              :key="h.id"
              class="hit-row"
              :class="{ active: h.id === activeHitId }"
              @click="pickHit(h)"
            >
              <div class="hit-top">
                <span class="hit-tag" :style="{ color: TONE[tagOf(h.tag).tone], borderColor: TONE[tagOf(h.tag).tone] }">{{ hitTagLabel(h) }}</span>
                <span class="mono">{{ fmtClock(h.hitAt) }}</span>
              </div>
              <div class="hit-sum">{{ h.summary }}</div>
            </div>
            <div v-if="!displayHits.length" class="empty-hint">本次检索时段内未命中标签</div>
          </div>
          <div v-else class="empty-hint">未加载标签命中</div>
        </aside>
      </div>

      <div class="panel log-panel">
        <div class="side-head">
          <span class="panel-title">最近访问日志</span>
          <span class="muted">检索与播放均记录用户、通道、检索时段、播放起点与访问结果</span>
          <span class="sp" />
          <span class="count">共 {{ ACCESS_LOGS.length }} 条 · 展示最近 {{ logRows.length }} 条</span>
        </div>
        <el-table :data="logRows" stripe size="small" class="log-table" max-height="230">
          <el-table-column prop="user" label="用户" width="96" />
          <el-table-column prop="channelId" label="通道" min-width="220" show-overflow-tooltip />
          <el-table-column label="检索时段" min-width="238">
            <template #default="{ row }">
              <span class="mono">{{ fmtMinute(row.searchStartAt) }} ~ {{ fmtMinute(row.searchEndAt) }}</span>
            </template>
          </el-table-column>
          <el-table-column label="播放起点" width="176">
            <template #default="{ row }">
              <span class="mono">{{ row.playStartAt ? fmtTime(row.playStartAt) : '—' }}</span>
            </template>
          </el-table-column>
          <el-table-column label="结果" width="146">
            <template #default="{ row }">
              <el-tag size="small" effect="light" :type="tagType(dictTone('videoAccess', row.result))">
                {{ dictLabel('videoAccess', row.result) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="时间" width="168">
            <template #default="{ row }">
              <span class="mono">{{ fmtTime(row.accessedAt) }}</span>
              <span class="muted"> · {{ fmtRel(row.accessedAt) }}</span>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </template>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import {
  ArrowLeft, InfoFilled, Lock, Refresh, RefreshLeft, Search,
  VideoCamera, VideoPause, VideoPlay, WarningFilled
} from '@element-plus/icons-vue'
import {
  DAY, MIN, ROLES, SAMPLE_TAG, TONE, TODAY, at, can, channelsOf, devicesOf,
  STATIONS, dictLabel, dictTone, fmtRel, fmtTime, permState, stationById, tagType
} from '../mock/station-ops'
import {
  ACCESS_LOGS, CAMERAS, RECENT_DAYS, SEARCH_BOUNDS, TAG_CATEGORIES, addAccessLog,
  cameraById, clipsInRange, fmtClock, hitsInRange, tagOf, tagsForClip
} from '../mock/station-video'

// §17 统一文案：逐字照用，不做改写
const TEXT_NO_FOOTAGE = '该时段暂无录像'
const TEXT_SERVICE_DOWN = '视频服务暂不可用，请稍后重试'
const TEXT_NO_PERMISSION = '无回放权限'
const TEXT_OUT_OF_RANGE = '所选时间超出可检索范围，请选择在最近 15 天内的时间'

const route = useRoute()
const router = useRouter()

const stationId = computed(() => String(route.params.stationId || 'ST-HK-007'))
const station = computed(() => stationById(stationId.value))
const isVideoStation = computed(() => !!station.value && station.value.type === 'video')
// §6 回放页左侧可选站点：只在视频监控点之间切换
const videoStations = computed(() => STATIONS.filter((s) => s.type === 'video'))
function switchStation(id) {
  if (!id || id === stationId.value) return
  router.replace({ path: '/station-video/' + id, query: tab.value === 'replay' ? { tab: 'replay' } : {} })
}
const stationTypeText = computed(() => {
  if (!station.value) return '—'
  return station.value.type === 'video' ? '视频监控点' : '非视频监控点'
})

// 设计 §7.1：进入视频工作区默认「实时视频」，点「录像回放」才切到回放工作区
// ?tab=replay 可直接落到回放页签；面包屑末级跟随当前页签
const tab = ref(route.query.tab === 'replay' ? 'replay' : 'realtime')

const roleName = computed(() => {
  const r = ROLES.find((x) => x.value === permState.role)
  return r ? r.label : '演示用户'
})
const replayAllowed = computed(() => can('replay'))

const cameras = computed(() => CAMERAS.filter((c) => c.stationId === stationId.value))
const selectedCameraId = ref('')
const selectedCamera = computed(() => cameraById(selectedCameraId.value))
const rtCameraId = ref('')
const rtCamera = computed(() => cameraById(rtCameraId.value) || cameras.value[0] || null)
const videoChannels = computed(() => channelsOf(stationId.value).filter((c) => c.element === '视频通道'))
const stationDevices = computed(() => devicesOf(stationId.value))
const rtDevice = computed(() => stationDevices.value[0] || null)
const rtState = computed(() => {
  const c = rtCamera.value
  if (!c) return { key: 'none', text: '该站点尚未配置摄像机' }
  if (!c.authorized) return { key: 'perm', text: TEXT_NO_PERMISSION }
  if (!c.realtimeAvailable) return { key: 'offline', text: '设备离线' }
  return { key: 'live', text: '实时视频演示' }
})

// ---------- 检索条件与已生效条件 ----------
const qFrom = Number(route.query.from)
const qTo = Number(route.query.to)
function initRange() {
  if (isFinite(qFrom) && isFinite(qTo) && qTo > qFrom) return [new Date(qFrom), new Date(qTo)]
  return [new Date(at(9, 0)), new Date(at(11, 30))]
}
const draft = reactive({ range: initRange(), tags: [] })
const applied = reactive({ cameraId: '', from: 0, to: 0, tags: [], at: 0 })

// ---------- 结果与播放状态 ----------
const hasSearched = ref(false)
const clips = ref([])
const hits = ref([])
const activeClipId = ref('')
const activeHitId = ref('')
const currentAt = ref(0)
const playing = ref(false)
const currentLog = ref(null)
const retrying = ref(false)
const rangeError = ref('')
const rangeInvalid = ref('')
const dateFlash = ref(false)
const blankHint = ref('')
const rtNow = ref(Date.now())

let ticker = null
let retryTimer = null
let flashTimer = null
let blankTimer = null

const noPermission = computed(
  () => !replayAllowed.value || (!!selectedCamera.value && !selectedCamera.value.authorized)
)
const serviceDown = computed(() => !!selectedCamera.value && selectedCamera.value.available === false)
const canPlay = computed(
  () => hasSearched.value && !noPermission.value && !serviceDown.value && clips.value.length > 0
)
const spanDays = computed(() => (applied.from && applied.to ? (applied.to - applied.from) / DAY : 0))
const spanText = computed(() =>
  applied.from && applied.to ? fmtMinute(applied.from) + ' ~ ' + fmtMinute(applied.to) : '未选择'
)
const bounds = { earliest: fmtMinute(SEARCH_BOUNDS.from), latest: fmtMinute(SEARCH_BOUNDS.to) }

const tagMatchedClips = computed(() => {
  if (!applied.tags.length) return clips.value
  return clips.value.filter((c) => c.tags.some((t) => applied.tags.indexOf(t) >= 0))
})
const displayHits = computed(() => {
  if (!applied.tags.length) return hits.value
  return hits.value.filter((h) => applied.tags.indexOf(h.tag) >= 0)
})
const activeHit = computed(() => hits.value.find((h) => h.id === activeHitId.value) || null)
const inClip = computed(() => clipAt(currentAt.value))
const segments = computed(() => toSegments())
const axisTicks = computed(() => {
  if (!applied.from || !applied.to || applied.to <= applied.from) return []
  const out = []
  const span = applied.to - applied.from
  for (let i = 0; i <= 4; i += 1) {
    const ts = applied.from + (span * i) / 4
    out.push({ ts: ts, left: i * 25, text: fmtAxis(ts) })
  }
  return out
})
const timelineHits = computed(() =>
  displayHits.value.filter((h) => h.hitAt >= applied.from && h.hitAt <= applied.to)
)
const logRows = computed(() => ACCESS_LOGS.slice(0, 20))

function pad2(n) {
  return n < 10 ? '0' + n : '' + n
}
function fmtMinute(ts) {
  return ts ? fmtTime(ts).slice(0, 16) : '—'
}
function fmtAxis(ts) {
  const d = new Date(ts)
  const hm = pad2(d.getHours()) + ':' + pad2(d.getMinutes())
  if (spanDays.value > 0.5) return pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()) + ' ' + hm
  return hm
}
function pctOf(ts) {
  const span = applied.to - applied.from
  if (!span || span <= 0) return 0
  return Math.min(100, Math.max(0, ((ts - applied.from) / span) * 100))
}
function clipAt(ts) {
  return clips.value.find((c) => ts >= c.startAt && ts < c.endAt) || null
}
function nextClipAfter(ts) {
  return clips.value.find((c) => c.startAt > ts) || null
}
function toSegments() {
  if (!applied.from || !applied.to || applied.to <= applied.from) return []
  const span = applied.to - applied.from
  return clips.value
    .map((c) => {
      const from = Math.max(c.startAt, applied.from)
      const to = Math.min(c.endAt, applied.to)
      if (to <= from) return null
      const filtered = applied.tags.length > 0 && !c.tags.some((t) => applied.tags.indexOf(t) >= 0)
      return {
        clip: c,
        startAt: from,
        endAt: to,
        left: pctOf(from),
        width: pctOf(to) - pctOf(from),
        filtered: filtered
      }
    })
    .filter(Boolean)
}
function segTitle(seg) {
  const tags = tagsForClip(seg.clip.id).map((t) => t.label).join(' / ')
  return fmtClock(seg.startAt) + '–' + fmtClock(seg.endAt) + ' · ' + seg.clip.channelId + (tags ? ' · ' + tags : '')
}
function durText(c) {
  const m = Math.max(1, Math.round((c.endAt - c.startAt) / MIN))
  if (m < 60) return m + ' 分钟'
  return Math.floor(m / 60) + ' 小时 ' + (m % 60) + ' 分'
}
function clipWhen(c) {
  const d = new Date(c.startAt)
  const prefix = spanDays.value > 0.5 ? pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()) + ' ' : ''
  return prefix + fmtClock(c.startAt) + '–' + fmtClock(c.endAt)
}
function hitPct(h) {
  return pctOf(h.hitAt)
}
function hitTagLabel(h) {
  return tagOf(h.tag).label
}
function camName(cameraId) {
  const c = cameraById(cameraId)
  return c ? c.shortName || c.name : '—'
}
function camShort(c) {
  return c.shortName || c.name
}
function camStateText(c) {
  if (!c.authorized) return '未授权'
  if (!c.available) return '服务不可用'
  if (!c.realtimeAvailable) return '实时离线'
  return '可用'
}
function camTagType(c) {
  if (!c.authorized) return 'info'
  if (!c.available || !c.realtimeAvailable) return 'warning'
  return 'success'
}
function camDot(c) {
  if (!c.authorized) return TONE.mute
  if (!c.available || !c.realtimeAvailable) return TONE.warn
  return TONE.ok
}
function disabledDate(d) {
  return d.getTime() > TODAY + DAY - 1
}

// ---------- 初始化与查询 ----------
function initSelection() {
  const qc = String(route.query.camera || '')
  const matched = cameras.value.find((c) => c.id === qc)
  const first = cameras.value.find((c) => c.authorized && c.available) || cameras.value[0] || null
  selectedCameraId.value = matched ? matched.id : first ? first.id : ''
  rtCameraId.value = cameras.value[0] ? cameras.value[0].id : ''
}

function readSpan() {
  const r = draft.range
  if (!Array.isArray(r) || r.length !== 2 || !r[0] || !r[1]) return null
  const from = new Date(r[0]).getTime()
  const to = new Date(r[1]).getTime()
  if (!isFinite(from) || !isFinite(to) || to <= from) return null
  return { from: from, to: to }
}

function flashDateField() {
  dateFlash.value = true
  if (flashTimer) clearTimeout(flashTimer)
  flashTimer = setTimeout(() => {
    dateFlash.value = false
    flashTimer = null
  }, 1800)
  const el = document.querySelector('.vd-page .date-wrap')
  if (el && el.scrollIntoView) el.scrollIntoView({ block: 'center', behavior: 'smooth' })
}

function writeLog(cam, span, result) {
  const log = addAccessLog({
    user: roleName.value,
    channelId: cam.name,
    searchStartAt: span.from,
    searchEndAt: span.to,
    playStartAt: null,
    result: result
  })
  currentLog.value = log
  return log
}

function recordPlayStart(ts) {
  if (currentLog.value && ts) currentLog.value.playStartAt = ts
}

// 统一校验：空的 / 倒置的时段与超出最近 15 天的时段分别给出提示（越界不写日志、不发起伪播放）
function validateRange() {
  rangeError.value = ''
  rangeInvalid.value = ''
  const span = readSpan()
  if (!span) {
    rangeInvalid.value = '请选择检索时段，且结束时间需晚于开始时间'
    return null
  }
  if (span.from < SEARCH_BOUNDS.from || span.to > SEARCH_BOUNDS.to) {
    rangeError.value = TEXT_OUT_OF_RANGE
    return null
  }
  return span
}

function rejectRange() {
  if (rangeError.value) ElMessage.warning(TEXT_OUT_OF_RANGE)
  flashDateField()
}

function runSearch(options) {
  const o = options || {}
  const cam = selectedCamera.value
  blankHint.value = ''
  if (!cam) {
    ElMessage.warning('该站点尚未配置摄像机，无法检索')
    return
  }
  const span = validateRange()
  if (!span) {
    rejectRange()
    return
  }
  playing.value = false
  applied.cameraId = cam.id
  applied.from = span.from
  applied.to = span.to
  applied.tags = draft.tags.slice()
  applied.at = Date.now()
  hasSearched.value = true
  activeHitId.value = ''

  // 无回放权限：不加载片段、不发起取流，但要按 §2.3 记录访问结果
  if (noPermission.value) {
    clips.value = []
    hits.value = []
    activeClipId.value = ''
    currentAt.value = applied.from
    writeLog(cam, span, 'noPermission')
    if (!o.silent) ElMessage.warning(TEXT_NO_PERMISSION)
    return
  }

  // 片段与命中来自本地录像索引；服务不可用时只标注为缓存，不冒充检索成功
  const found = clipsInRange(cam.id, span.from, span.to)
  const foundHits = hitsInRange(cam.id, span.from, span.to)
  clips.value = found
  hits.value = foundHits
  activeClipId.value = found.length ? found[0].id : ''
  currentAt.value = found.length ? found[0].startAt : applied.from

  if (!cam.available) {
    writeLog(cam, span, 'serviceUnavailable')
    if (!o.silent) ElMessage.warning(TEXT_SERVICE_DOWN)
    return
  }

  writeLog(cam, span, found.length ? 'success' : 'noFootage')
  if (!found.length && !o.silent) ElMessage.info(TEXT_NO_FOOTAGE)
}

// 600ms 的模拟重连：仍按真实结果写日志，不伪造恢复
function retryService() {
  if (retrying.value) return
  retrying.value = true
  if (retryTimer) clearTimeout(retryTimer)
  retryTimer = setTimeout(() => {
    retrying.value = false
    retryTimer = null
    runSearch({ silent: true })
    if (selectedCamera.value && !selectedCamera.value.available) {
      ElMessage.warning(TEXT_SERVICE_DOWN + '（本次重试已记录访问日志）')
    } else {
      ElMessage.success('视频服务已恢复，可继续检索播放')
    }
  }, 600)
}

function resetSearch() {
  draft.range = [new Date(at(9, 0)), new Date(at(11, 30))]
  draft.tags = []
  rangeError.value = ''
  rangeInvalid.value = ''
  initSelection()
  runSearch({ silent: true })
  ElMessage.info('已恢复默认检索条件')
}

function pickCamera(c) {
  if (!c.authorized) {
    ElMessage.warning('当前账号未获该摄像机回放授权，不能检索')
    return
  }
  if (c.id === selectedCameraId.value) return
  if (!validateRange()) {
    rejectRange()
    return
  }
  selectedCameraId.value = c.id
  activeHitId.value = ''
  blankHint.value = ''
  runSearch({ silent: true })
}

// ---------- 播放与定位 ----------
function togglePlay() {
  if (noPermission.value) {
    ElMessage.warning(TEXT_NO_PERMISSION)
    return
  }
  if (serviceDown.value) {
    ElMessage.warning(TEXT_SERVICE_DOWN)
    return
  }
  if (!hasSearched.value) {
    ElMessage.info('请先选择摄像机与检索时段后点「查询」')
    return
  }
  if (!clips.value.length) {
    ElMessage.info(TEXT_NO_FOOTAGE)
    return
  }
  if (playing.value) {
    playing.value = false
    return
  }
  let target = currentAt.value
  const inside = clipAt(target)
  if (inside) {
    activeClipId.value = inside.id
  } else {
    const next = nextClipAfter(target) || clips.value[0]
    target = next.startAt
    currentAt.value = target
    activeClipId.value = next.id
  }
  playing.value = true
  recordPlayStart(target)
}

function advancePlayback() {
  const cur = currentAt.value
  if (cur >= applied.to) {
    playing.value = false
    return
  }
  const next = cur + 1000
  const clip = clipAt(next)
  if (clip) {
    currentAt.value = next
    if (clip.id !== activeClipId.value) activeClipId.value = clip.id
    return
  }
  const after = nextClipAfter(cur)
  if (!after || after.startAt >= applied.to) {
    playing.value = false
    return
  }
  currentAt.value = after.startAt
  activeClipId.value = after.id
}

function seekTo(ts, options) {
  const o = options || {}
  if (!hasSearched.value) return false
  if (noPermission.value) {
    ElMessage.warning(TEXT_NO_PERMISSION)
    return false
  }
  if (serviceDown.value) {
    ElMessage.warning(TEXT_SERVICE_DOWN)
    return false
  }
  const target = Math.min(Math.max(ts, applied.from), applied.to)
  playing.value = false
  currentAt.value = target
  const c = clipAt(target)
  if (c) activeClipId.value = c.id
  if (o.clearHit !== false) activeHitId.value = ''
  recordPlayStart(target)
  return true
}

function pickClip(c) {
  if (noPermission.value) {
    ElMessage.warning(TEXT_NO_PERMISSION)
    return
  }
  if (serviceDown.value) {
    ElMessage.warning(TEXT_SERVICE_DOWN)
    return
  }
  blankHint.value = ''
  if (seekTo(c.startAt, { clearHit: true })) activeClipId.value = c.id
}

function pickHit(h) {
  if (noPermission.value) {
    ElMessage.warning(TEXT_NO_PERMISSION)
    return
  }
  if (serviceDown.value) {
    ElMessage.warning(TEXT_SERVICE_DOWN)
    return
  }
  blankHint.value = ''
  if (!seekTo(h.hitAt, { clearHit: false })) {
    ElMessage.warning('该命中位置不在本次检索到的片段内，无法定位播放')
    return
  }
  activeHitId.value = h.id
  activeClipId.value = h.clipId
}

function onTrackClick(e) {
  if (!hasSearched.value) return
  if (noPermission.value) {
    ElMessage.warning(TEXT_NO_PERMISSION)
    return
  }
  if (serviceDown.value) {
    ElMessage.warning(TEXT_SERVICE_DOWN)
    return
  }
  const el = e.currentTarget
  const rect = el.getBoundingClientRect()
  if (!rect.width) return
  const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width))
  const ts = applied.from + ratio * (applied.to - applied.from)
  if (!clipAt(ts)) {
    blankHint.value = fmtClock(ts) + ' 位置未检索到录像（空白段只表示本次未检索到）'
    if (blankTimer) clearTimeout(blankTimer)
    blankTimer = setTimeout(() => {
      blankHint.value = ''
      blankTimer = null
    }, 6000)
    return
  }
  blankHint.value = ''
  seekTo(ts, { clearHit: true })
}

function stepClip(dir) {
  if (!clips.value.length) return
  const cur = clipAt(currentAt.value)
  let idx = cur ? clips.value.indexOf(cur) : -1
  if (idx < 0) {
    const afterIdx = clips.value.findIndex((c) => c.startAt > currentAt.value)
    idx = afterIdx >= 0 ? afterIdx - 1 : clips.value.length - 1
  }
  const target = clips.value[idx + dir]
  if (!target) {
    ElMessage.info(dir > 0 ? '已经是最后一段录像' : '已经是第一段录像')
    return
  }
  pickClip(target)
}

function goBack() {
  const query = { station: stationId.value, tab: 'video' }
  if (selectedCameraId.value) query.camera = selectedCameraId.value
  if (applied.from && applied.to) {
    query.from = String(applied.from)
    query.to = String(applied.to)
  }
  router.push({ path: '/station-manage', query: query })
}

// 权限切换：无回放权限立即生效；恢复权限时按已生效条件重新加载片段（不追加检索日志）
watch(
  () => permState.role,
  () => {
    if (!hasSearched.value) return
    playing.value = false
    blankHint.value = ''
    if (noPermission.value) {
      const cam = selectedCamera.value
      clips.value = []
      hits.value = []
      activeClipId.value = ''
      activeHitId.value = ''
      if (cam) writeLog(cam, { from: applied.from, to: applied.to }, 'noPermission')
      ElMessage.warning(TEXT_NO_PERMISSION)
      return
    }
    const cam = selectedCamera.value
    if (!cam || !cam.authorized) return
    // 权限恢复后按当前条件重新检索：结果按实际情况重新记一条访问日志，playStartAt 不会落到旧的 noPermission 记录上
    runSearch({ silent: true })
    ElMessage.success('已切换为' + roleName.value + '，可检索与回放')
  }
)

watch(stationId, () => {
  playing.value = false
  hasSearched.value = false
  clips.value = []
  hits.value = []
  activeClipId.value = ''
  activeHitId.value = ''
  currentLog.value = null
  rangeError.value = ''
  rangeInvalid.value = ''
  initSelection()
  if (isVideoStation.value && cameras.value.length) runSearch({ silent: true })
})

onMounted(() => {
  initSelection()
  if (ticker) clearInterval(ticker)
  ticker = setInterval(() => {
    rtNow.value = Date.now()
    if (playing.value) advancePlayback()
  }, 1000)
  if (isVideoStation.value && cameras.value.length) runSearch({ silent: true })
})

onBeforeUnmount(() => {
  if (ticker) {
    clearInterval(ticker)
    ticker = null
  }
  if (retryTimer) {
    clearTimeout(retryTimer)
    retryTimer = null
  }
  if (flashTimer) {
    clearTimeout(flashTimer)
    flashTimer = null
  }
  if (blankTimer) {
    clearTimeout(blankTimer)
    blankTimer = null
  }
})
</script>

<style scoped>
.vd-page { padding-bottom: 26px; }
.crumb { margin-bottom: 10px; font-size: 12px; }
.page-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; margin-bottom: 12px; }
.page-head h3 { margin: 0; font-size: 18px; font-weight: 700; color: var(--brand-deep); }
.page-head .sub { display: flex; align-items: center; flex-wrap: wrap; gap: 6px; margin-top: 5px; font-size: 12px; color: #7a8798; }
.sub .sep { color: #c3cede; }
.mono { font-family: Consolas, "Courier New", monospace; font-size: 12px; font-variant-numeric: tabular-nums; }
.head-actions { display: flex; align-items: center; gap: 10px; flex: none; }
.role-pick { display: flex; align-items: center; gap: 6px; }
.role-label { font-size: 12px; color: #7a8798; }
.opt-role { display: flex; align-items: center; justify-content: space-between; gap: 18px; }
.opt-tag { display: inline-flex; align-items: center; gap: 6px; }
.tag-dot { display: inline-block; width: 7px; height: 7px; border-radius: 50%; }
.sp { flex: 1; }
.sample-tag { margin-left: 2px; }
.notice-panel { color: #4a5b70; font-size: 13px; line-height: 1.9; }

.tab-strip { display: flex; align-items: center; gap: 4px; margin-bottom: 10px; padding: 4px 6px; background: #fff; border: 1px solid #e6edf6; border-radius: 6px; box-shadow: 0 1px 2px rgba(20, 50, 90, .04); }
.vd-tab { border: 0; background: transparent; padding: 6px 14px; font-size: 13px; color: #5b6b80; cursor: pointer; border-radius: 4px; }
.vd-tab:hover { background: #f2f7fd; color: #0b5fd0; }
.vd-tab.active { background: #eaf3ff; color: #0b5fd0; font-weight: 600; }
.tab-note { margin-left: 6px; font-size: 12px; color: #8a99ad; }

.vd-grid { display: grid; grid-template-columns: 268px minmax(0, 1fr) 300px; gap: 12px; align-items: start; }
.vd-grid > .panel + .panel { margin-top: 0; }

.side-left, .side-center, .side-right { padding: 12px 12px 14px; }
.side-sec { padding-bottom: 10px; margin-bottom: 10px; border-bottom: 1px dashed #edf2f9; }
.side-sec:last-of-type { border-bottom: 0; }
.sec-label { display: flex; align-items: center; justify-content: space-between; gap: 6px; margin-bottom: 6px; font-size: 12px; color: #7a8798; }
.sec-label .el-icon { vertical-align: -2px; margin-right: 3px; }
.st-name { font-size: 13px; font-weight: 600; color: #22324a; line-height: 1.4; }
.opt-id { float: right; color: #8a99ad; font-size: 11px; }
.st-meta { margin-top: 3px; font-size: 12px; color: #6b7c92; line-height: 1.5; }

.cam-row { display: flex; align-items: flex-start; gap: 8px; margin-bottom: 6px; padding: 7px 8px; background: #fbfdff; border: 1px solid #edf2f9; border-radius: 5px; cursor: pointer; }
.cam-row:hover { border-color: #cfe1f8; }
.cam-row.active { border-color: #0b5fd0; background: #f2f8ff; box-shadow: 0 0 0 1px rgba(11, 95, 208, .12) inset; }
.cam-row.blocked { background: #f7f8fa; cursor: not-allowed; opacity: .74; }
.cam-row .dot { flex: none; width: 7px; height: 7px; margin-top: 5px; border-radius: 50%; }
.cam-main { flex: 1; min-width: 0; }
.cam-name { font-size: 12px; color: #22324a; line-height: 1.35; }
.cam-state { display: flex; align-items: center; gap: 6px; margin-top: 4px; font-size: 11px; }
.cam-note { margin-top: 4px; font-size: 11px; color: #8a99ad; line-height: 1.5; }

.date-wrap { border-radius: 5px; }
.date-wrap :deep(.el-range-input) { font-size: 11px; }
.date-wrap :deep(.el-range-separator) { width: 14px; padding: 0 2px; font-size: 11px; }
.date-wrap :deep(.el-range-editor.el-input__wrapper) { padding-left: 6px; padding-right: 6px; }
.date-wrap.has-err :deep(.el-range-editor) { box-shadow: 0 0 0 1px #e04a4a inset; }
.date-wrap.flash { animation: field-flash 1.5s ease; }
@keyframes field-flash {
  0%, 100% { background: transparent; }
  30% { background: #fdecec; }
}
.field-err { margin-top: 5px; font-size: 11px; color: #e04a4a; line-height: 1.45; }
.side-actions { display: flex; gap: 8px; margin-top: 4px; }

.range-hint { display: flex; gap: 6px; margin-top: 10px; padding: 8px; background: #f6f9fd; border: 1px solid #e8f0fa; border-radius: 5px; font-size: 11px; color: #5b6b80; line-height: 1.6; }
.range-hint .el-icon { flex: none; margin-top: 2px; color: #0b5fd0; }
.rh-body { min-width: 0; }

.play-head { display: flex; align-items: center; gap: 8px; margin-bottom: 8px; }
.badge-demo { flex: none; padding: 1px 6px; font-size: 11px; color: #b25c00; background: #fff5e6; border: 1px solid #ffd8a8; border-radius: 3px; }
.cam-title { overflow: hidden; font-size: 13px; font-weight: 600; color: #22324a; text-overflow: ellipsis; white-space: nowrap; }

.stage { position: relative; min-height: 220px; aspect-ratio: 16 / 9; overflow: hidden; border-radius: 5px; background: linear-gradient(160deg, #101b2d 0%, #16233a 55%, #0d1626 100%); }
.stage-inner { position: absolute; inset: 0; cursor: pointer; }
.stage-grid { position: absolute; inset: 0; background-image: linear-gradient(rgba(120, 170, 255, .08) 1px, transparent 1px), linear-gradient(90deg, rgba(120, 170, 255, .08) 1px, transparent 1px); background-size: 44px 44px; }
.stage-tl { position: absolute; top: 8px; left: 10px; right: 10px; display: flex; align-items: center; justify-content: space-between; font-size: 11px; color: #cfe0f5; }
.rec { color: #9fb3cc; letter-spacing: .5px; }
.rec.on { color: #ff6b6b; }
.stage-watermark { position: absolute; left: 50%; top: 44%; transform: translate(-50%, -50%); text-align: center; color: rgba(214, 232, 255, .5); font-size: 20px; letter-spacing: 4px; white-space: nowrap; }
.stage-watermark small { display: block; margin-top: 6px; font-size: 11px; letter-spacing: 0; color: rgba(190, 214, 240, .42); }
.stage-play { position: absolute; left: 50%; top: 50%; display: flex; align-items: center; justify-content: center; width: 54px; height: 54px; transform: translate(-50%, -50%); border-radius: 50%; background: rgba(11, 95, 208, .72); color: #fff; }
.stage-bl { position: absolute; left: 10px; right: 10px; bottom: 8px; display: flex; align-items: center; justify-content: space-between; gap: 10px; font-size: 11px; color: #d8e6f8; }
.stage-bl .muted { color: #93a8c2; }
.stage-state { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 7px; padding: 18px; text-align: center; color: #dfeaf8; }
.stage-state .big { font-size: 30px; color: #8fb6e8; }
.stage-state .big.warn { color: #f0b34a; }
.st-title { font-size: 15px; font-weight: 600; color: #fff; }
.st-desc { max-width: 540px; font-size: 12px; line-height: 1.6; color: #b9cbe2; }
.st-desc.muted { color: #8fa3bd; }

.ctrl-bar { display: flex; align-items: center; gap: 10px; margin: 10px 0 8px; }
.pos { display: flex; align-items: baseline; gap: 6px; }
.pos-label { font-size: 12px; color: #7a8798; }
.pos .mono { font-size: 13px; font-weight: 600; color: #22324a; }

.timeline-wrap { padding: 8px 10px 4px; background: #fbfdff; border: 1px solid #e6edf6; border-radius: 5px; }
.panel-title { font-size: 13px; font-weight: 600; color: #22324a; }
.panel-title.small { font-size: 12px; }
.tl-head { display: flex; align-items: center; gap: 10px; margin-bottom: 8px; }
.legend { display: flex; align-items: center; gap: 5px; font-size: 11px; color: #7a8798; white-space: nowrap; }
.lg-solid { display: inline-block; width: 14px; height: 8px; margin-left: 4px; border-radius: 2px; background: #0b5fd0; }
.lg-blank { display: inline-block; width: 14px; height: 8px; margin-left: 4px; border: 1px dashed #c6d4e6; border-radius: 2px; background: #e8eef6; }
.tl-track { position: relative; height: 34px; overflow: hidden; background: #eef3f9; border-radius: 4px; cursor: crosshair; }
.tl-track.placeholder { display: flex; align-items: center; justify-content: center; font-size: 12px; cursor: default; }
.tl-seg { position: absolute; top: 6px; height: 22px; overflow: hidden; cursor: pointer; border: 1px solid #0b5fd0; border-radius: 3px; background: linear-gradient(180deg, #2c7ef0, #0b5fd0); box-sizing: border-box; }
.tl-seg:hover { filter: brightness(1.08); }
.tl-seg.off { border-color: #a6bdd9; background: #b9cde6; }
.tl-seg.active { z-index: 3; border-color: #e0a300; box-shadow: 0 0 0 2px #ffd166; }
.tl-seg-text { display: block; padding: 3px 0 0 5px; font-family: Consolas, monospace; font-size: 10px; color: #eaf3ff; }
.tl-hit { position: absolute; top: 0; z-index: 4; display: flex; align-items: center; justify-content: center; width: 12px; height: 34px; margin-left: -6px; cursor: pointer; }
.hit-dot { width: 7px; height: 7px; border: 1px solid #fff; border-radius: 50%; box-shadow: 0 0 0 1px rgba(0, 0, 0, .15); }
.tl-hit.active .hit-dot { width: 10px; height: 10px; box-shadow: 0 0 0 2px #ffd166; }
.tl-now { position: absolute; top: 0; bottom: 0; z-index: 5; width: 0; margin-left: -1px; border-left: 2px solid #ff6b6b; pointer-events: none; }
.tl-now i { position: absolute; top: -1px; left: -4px; width: 8px; height: 8px; border-radius: 50%; background: #ff6b6b; }
.tl-empty { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; font-size: 12px; color: #8a99ad; }
.tl-axis { position: relative; height: 18px; margin-top: 2px; }
.tl-axis span { position: absolute; transform: translateX(-50%); font-family: Consolas, monospace; font-size: 10px; color: #8a99ad; white-space: nowrap; }
.tl-axis span:first-child { transform: translateX(0); }
.tl-axis span.last { transform: translateX(-100%); }
.tl-foot { display: flex; align-items: center; gap: 8px; margin-top: 8px; font-size: 11px; }

.side-head { display: flex; align-items: center; gap: 8px; margin-bottom: 6px; }
.count { font-size: 12px; font-weight: 600; color: #0b5fd0; }
.res-range { margin-bottom: 8px; font-size: 11px; color: #7a8798; }
.empty-hint { display: flex; flex-direction: column; align-items: center; gap: 5px; padding: 18px 10px; font-size: 12px; line-height: 1.6; color: #7a8798; text-align: center; background: #fbfdff; border: 1px dashed #e2eaf4; border-radius: 5px; }
.empty-hint.bad { color: #b14a4a; }
.empty-hint small { font-size: 11px; color: #96a4b6; }
.clip-list { max-height: 430px; overflow: auto; padding-right: 2px; }
.cache-note { margin-bottom: 6px; padding: 5px 7px; font-size: 11px; color: #8a6a1f; background: #fff8e6; border: 1px solid #ffe2a8; border-radius: 4px; }
.clip-card { margin-bottom: 6px; padding: 7px 8px; background: #fff; border: 1px solid #e8eff8; border-radius: 5px; cursor: pointer; }
.clip-card:hover { border-color: #c6dcf7; }
.clip-card.active { border-color: #0b5fd0; background: #f3f9ff; box-shadow: 0 0 0 1px rgba(11, 95, 208, .14) inset; }
.clip-card.cached { background: #fffdf6; }
.clip-top { display: flex; align-items: baseline; justify-content: space-between; gap: 6px; }
.clip-time { font-size: 12px; font-weight: 600; color: #22324a; }
.clip-dur { font-size: 11px; color: #8a99ad; }
.clip-meta { margin-top: 3px; font-size: 11px; color: #7a8798; }
.clip-tags { display: flex; flex-wrap: wrap; gap: 4px; margin-top: 5px; }
.clip-tags .tag-hit { box-shadow: 0 0 0 2px #ffd166; }
.clip-sum { margin-top: 5px; font-size: 11px; line-height: 1.5; color: #5b6b80; }
.side-sub-head { display: flex; align-items: center; gap: 8px; margin: 12px 0 6px; padding-top: 10px; border-top: 1px dashed #edf2f9; }
.hit-list { max-height: 260px; overflow: auto; }
.hit-row { margin-bottom: 5px; padding: 6px 7px; background: #fcfdff; border: 1px solid #eef3fa; border-left: 3px solid #d9e5f4; border-radius: 4px; cursor: pointer; }
.hit-row:hover { border-color: #cfe1f8; }
.hit-row.active { border-color: #bcd8f8; border-left-color: #0b5fd0; background: #f3f9ff; }
.hit-top { display: flex; align-items: center; justify-content: space-between; gap: 6px; }
.hit-tag { padding: 0 5px; font-size: 10px; line-height: 16px; border: 1px solid; border-radius: 3px; }
.hit-sum { margin-top: 3px; font-size: 11px; line-height: 1.45; color: #6b7c92; }

.rt-panel { padding: 12px 14px 14px; }
.rt-head { display: flex; align-items: center; gap: 8px; margin-bottom: 10px; }
.rt-grid { display: grid; grid-template-columns: 260px minmax(0, 1fr); gap: 12px; }
.rt-cams { padding-right: 10px; border-right: 1px dashed #edf2f9; }
.rt-foot { display: flex; align-items: center; gap: 10px; margin-top: 10px; font-size: 12px; }

.log-panel { margin-top: 12px; padding: 12px 14px 14px; }
.log-table { font-size: 12px; }
</style>
