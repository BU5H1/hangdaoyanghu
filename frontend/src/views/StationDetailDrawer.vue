<template>
  <el-drawer
    :model-value="visible"
    :title="st ? st.name + ' · 站点档案' : '站点档案'"
    size="680px"
    @update:model-value="(v) => emit('update:visible', v)"
  >
    <template v-if="st">
      <div class="dr-head">
        <span class="sc">{{ st.id }}</span>
        <el-tag :type="tagType(dictTone('stationType', st.type))" effect="plain">{{ dictLabel('stationType', st.type) }}</el-tag>
        <el-tag :type="tagType(dictTone('enableStatus', st.enableStatus))" effect="light">{{ dictLabel('enableStatus', st.enableStatus) }}</el-tag>
        <el-tag v-if="st.sourceType === 'platform'" type="info" effect="plain">平台提供 · 只读</el-tag>
        <span class="sp" />
        <span class="muted">{{ SAMPLE_TAG }}</span>
      </div>

      <el-tabs v-model="tab" class="dr-tabs">
        <el-tab-pane label="基本资料" name="base">
          <el-descriptions :column="2" border size="small">
            <el-descriptions-item label="站点名称" :span="2">{{ st.name }}</el-descriptions-item>
            <el-descriptions-item label="站点编号">{{ st.id }}</el-descriptions-item>
            <el-descriptions-item label="站点类型">{{ dictLabel('stationType', st.type) }}</el-descriptions-item>
            <el-descriptions-item label="所属区域">{{ st.area }}</el-descriptions-item>
            <el-descriptions-item label="航道 · 里程">{{ st.channelName }} · {{ st.mileage }}</el-descriptions-item>
            <el-descriptions-item label="维护单位">{{ st.maintenanceOrg }}</el-descriptions-item>
            <el-descriptions-item label="投用时间">{{ st.commissionedAt }}</el-descriptions-item>
            <el-descriptions-item label="启用状态">{{ dictLabel('enableStatus', st.enableStatus) }}</el-descriptions-item>
            <el-descriptions-item label="覆盖范围">{{ st.coverageText }}</el-descriptions-item>
            <el-descriptions-item label="档案来源">{{ st.sourceType === 'self' ? '自管' : '平台提供' }}</el-descriptions-item>
            <el-descriptions-item label="来源名称">{{ st.sourceName }}</el-descriptions-item>
            <el-descriptions-item label="同步时间">{{ st.sourceSyncedAt }}</el-descriptions-item>
          </el-descriptions>
          <el-alert
            v-if="st.sourceType === 'platform'"
            class="tip"
            type="info"
            :closable="false"
            show-icon
            title="平台提供的档案在本系统只读"
            :description="'来源：' + st.sourceName + '；最近同步：' + st.sourceSyncedAt + '。如需修改请联系平台方。'"
          />
        </el-tab-pane>

        <el-tab-pane label="空间位置" name="geo">
          <el-descriptions :column="2" border size="small">
            <el-descriptions-item label="经度">{{ st.pendingLocation ? '—' : st.longitude }}</el-descriptions-item>
            <el-descriptions-item label="纬度">{{ st.pendingLocation ? '—' : st.latitude }}</el-descriptions-item>
            <el-descriptions-item label="坐标基准">{{ st.pendingLocation ? '—' : st.coordDatum }}</el-descriptions-item>
            <el-descriptions-item label="定位状态">
              <el-tag v-if="st.pendingLocation" type="warning" effect="light" size="small">待定位</el-tag>
              <el-tag v-else type="success" effect="light" size="small">已定位</el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="覆盖几何" :span="2">
              <template v-if="st.type === 'radar'">
                <span v-if="!st.coverageGeometry">未登记覆盖几何，地图不绘制覆盖区</span>
                <span v-else-if="!st.coverageConfirmed">覆盖几何已登记，尚未确认，地图不绘制覆盖区</span>
                <span v-else>覆盖几何已确认，地图按已确认范围绘制（{{ st.coverageText }}）</span>
              </template>
              <span v-else>{{ st.coverageText }}</span>
            </el-descriptions-item>
          </el-descriptions>
          <p v-if="st.pendingLocation" class="warn-line">该站点尚未登记有效坐标，无法地图定位。</p>
        </el-tab-pane>

        <el-tab-pane label="实时状态与最新观测" name="live">
          <div class="mini-cards">
            <div class="mc panel">
              <div class="mc-t">通信状态</div>
              <el-tag :type="tagType(sm.comm.tone)" effect="light">{{ sm.comm.label }}</el-tag>
              <div class="mc-sub">最近心跳 {{ st.latestObservedAt ? fmtTime(st.latestObservedAt) : '—' }}</div>
            </div>
            <div class="mc panel">
              <div class="mc-t">设备在线</div>
              <el-tag :type="tagType(sm.deviceTone)" effect="light">{{ sm.deviceText }}</el-tag>
              <div class="mc-sub">{{ sm.onlineCount }}/{{ sm.devices.length }} 在线 · {{ sm.notConnectedCount }} 未接入</div>
            </div>
            <div class="mc panel">
              <div class="mc-t">数据质量</div>
              <el-tag :type="tagType(sm.quality.tone)" effect="light">{{ sm.quality.label }}</el-tag>
              <div class="mc-sub">{{ st.qualitySummary }}</div>
            </div>
          </div>

          <div class="latest panel">
            <div class="lt">
              最新观测
              <span class="muted">（{{ sm.latestChannel ? sm.latestChannel.element : '—' }}）</span>
            </div>
            <template v-if="sm.observationKind === 'notConnected'">
              <p class="empty-line">暂无数据：该通道未接入</p>
            </template>
            <template v-else-if="sm.observationKind === 'offline'">
              <p class="warn-line">设备离线，以下为最后有效值</p>
              <div class="val" v-if="sm.latest">
                <b>{{ num(sm.latest.adoptedValue) }}</b><span class="unit">{{ sm.latest.unit }}</span>
              </div>
              <div class="muted">采集时间 {{ fmtTime(sm.latest.at) }} · 接收时间 {{ fmtTime(sm.latest.receivedAt) }} · 来源 {{ dictLabel('sourceType', sm.latest.sourceType) }}</div>
            </template>
            <template v-else-if="sm.latest">
              <div class="val">
                <b>{{ num(sm.latest.adoptedValue) }}</b><span class="unit">{{ sm.latest.unit }}</span>
              </div>
              <div class="muted">
                采集时间 {{ fmtTime(sm.latest.at) }} · 接收时间 {{ fmtTime(sm.latest.receivedAt) }}
                · 来源 {{ dictLabel('sourceType', sm.latest.sourceType) }}
              </div>
              <div v-if="sm.quality.value === 'late'" class="warn-line">迟报 {{ fmtDur(NOW - sm.latest.receivedAt) }}</div>
            </template>
          </div>

          <div class="dev" v-for="d in sm.devices" :key="d.id">
            <div class="dev-h">
              <b>{{ d.id }}</b>
              <el-tag :type="tagType(dictTone('onlineStatus', d.onlineStatus))" size="small" effect="light">
                {{ dictLabel('onlineStatus', d.onlineStatus) }}
              </el-tag>
              <span class="muted">{{ d.model }} · {{ d.commType }}</span>
              <span class="sp" />
              <span class="muted">心跳 {{ fmtTime(d.heartbeatAt) }}</span>
            </div>
            <div class="chs">
              <el-tag v-for="c in channelsOfStation(d.stationId).filter((x) => x.deviceId === d.id)" :key="c.id" size="small" effect="plain" class="ch">
                {{ c.element }} <span class="unit">{{ c.unit }}</span>
              </el-tag>
              <span v-if="!channelsOfStation(d.stationId).filter((x) => x.deviceId === d.id).length" class="muted">无通道</span>
            </div>
          </div>
        </el-tab-pane>

        <el-tab-pane label="设备与通道" name="dev">
          <el-table :data="sm.devices" size="small" stripe>
            <el-table-column type="expand">
              <template #default="{ row }">
                <div class="exp">
                  <template v-for="g in layerGroups(row.stationId, row.id)" :key="g.key || 'none'">
                    <div v-if="g.label" class="grp">
                      层位 {{ g.label }}<span class="muted">同一层位的流速与流向成组展示，单位仍按各自通道</span>
                    </div>
                    <el-table :data="g.rows" size="small" border>
                      <el-table-column prop="id" label="通道标识" width="150" />
                      <el-table-column prop="element" label="要素" width="100" />
                      <el-table-column prop="unit" label="单位" width="80" />
                      <el-table-column label="采样周期" width="100">
                        <template #default="{ row: c }">{{ c.samplingPeriodMin }} 分钟</template>
                      </el-table-column>
                      <el-table-column label="默认基准" width="120">
                        <template #default="{ row: c }">{{ c.waterLevelDatum || c.defaultDatum }}</template>
                      </el-table-column>
                      <el-table-column label="授权资源" min-width="150">
                        <template #default="{ row: c }">{{ c.resource || '—' }}</template>
                      </el-table-column>
                      <el-table-column label="有效期" min-width="180">
                        <template #default="{ row: c }">{{ c.effectiveFrom }} 起<span v-if="c.effectiveTo"> 至 {{ c.effectiveTo }}</span><span v-else> 长期</span></template>
                      </el-table-column>
                    </el-table>
                  </template>
                  <div v-if="!channelsOfStation(row.stationId).some((x) => x.deviceId === row.id)" class="muted">该设备暂无通道</div>
                </div>
              </template>
            </el-table-column>
            <el-table-column prop="id" label="设备标识" width="140" />
            <el-table-column prop="model" label="型号" width="120" />
            <el-table-column prop="commType" label="通信方式" width="110" />
            <el-table-column prop="maintenanceOrg" label="维护单位" min-width="140" />
            <el-table-column prop="commissionedAt" label="投用时间" width="110" />
            <el-table-column label="心跳时间" width="160">
              <template #default="{ row }">{{ fmtTime(row.heartbeatAt) }}</template>
            </el-table-column>
            <el-table-column label="在线状态" width="100">
              <template #default="{ row }">
                <el-tag :type="tagType(dictTone('onlineStatus', row.onlineStatus))" size="small" effect="light">
                  {{ dictLabel('onlineStatus', row.onlineStatus) }}
                </el-tag>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>

        <el-tab-pane label="历史记录" name="his">
          <h4 class="h4">启停记录</h4>
          <el-empty v-if="!st.stopRecords.length" description="暂无启停记录" :image-size="56" />
          <el-timeline v-else>
            <el-timeline-item v-for="(r, i) in st.stopRecords" :key="'s' + i" :timestamp="r.at" placement="top">
              <b>{{ r.action }}</b> · {{ r.by }}
              <div class="muted">{{ r.reason }}</div>
            </el-timeline-item>
          </el-timeline>

          <h4 class="h4">通道更换历史</h4>
          <el-empty v-if="!st.channelHistory.length" description="暂无通道更换记录" :image-size="56" />
          <el-timeline v-else>
            <el-timeline-item v-for="(r, i) in st.channelHistory" :key="'c' + i" :timestamp="r.at" placement="top">
              <b>{{ r.change }}</b>
              <div class="muted">原因：{{ r.reason }} · 生效时间：{{ r.effectiveAt }} · 操作人：{{ r.by }}</div>
            </el-timeline-item>
          </el-timeline>

          <h4 class="h4">档案操作记录</h4>
          <el-empty v-if="!st.opRecords.length" description="暂无档案操作记录" :image-size="56" />
          <el-timeline v-else>
            <el-timeline-item v-for="(r, i) in st.opRecords" :key="'o' + i" :timestamp="r.at" placement="top">
              <b>{{ r.action }}</b> · {{ r.by }}
              <div class="muted">{{ r.note }}</div>
            </el-timeline-item>
          </el-timeline>
        </el-tab-pane>
      </el-tabs>
    </template>
    <template #footer>
      <el-button @click="emit('update:visible', false)">关闭</el-button>
      <el-button type="primary" :disabled="!can('archiveEdit') || st?.sourceType === 'platform'" @click="emit('edit', st.id)">
        编辑档案
      </el-button>
    </template>
  </el-drawer>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import {
  SAMPLE_TAG, NOW, can, channelById, channelsOf, dictLabel, dictTone, fmtDur, fmtTime,
  num, stationById, stationSummary, tagType
} from '../mock/station-ops'

const props = defineProps({
  visible: { type: Boolean, default: false },
  stationId: { type: String, default: '' }
})
const emit = defineEmits(['update:visible', 'edit'])
const tab = ref('base')

const st = computed(() => (props.stationId ? stationById(props.stationId) : null))
const sm = computed(() => (st.value ? stationSummary(st.value) : null))
const channelsOfStation = (stationId) => channelsOf(stationId)
// 按层位分组：把同一层位的流速、流向归到一组，单位与基准仍按各自通道展示
const layerDepth = (label) => {
  const m = String(label || '').match(/([0-9]+(?:\.[0-9]+)?)\s*H/i)
  return m ? Number(m[1]) : 999
}
const layerGroups = (stationId, deviceId) => {
  const rows = channelsOf(stationId).filter((c) => c.deviceId === deviceId)
  const grouped = new Map()
  rows.forEach((c) => {
    const key = c.layer || ''
    if (!grouped.has(key)) grouped.set(key, [])
    grouped.get(key).push(c)
  })
  return [...grouped.entries()]
    .sort((a, b) => {
      if (!a[0] || !b[0]) return a[0] ? -1 : b[0] ? 1 : 0
      return layerDepth(a[0]) - layerDepth(b[0]) || a[0].localeCompare(b[0])
    })
    .map(([key, list]) => ({ key, label: key, rows: list }))
}

watch(() => props.stationId, () => { tab.value = 'base' })
</script>

<style scoped>
.dr-head { display: flex; align-items: center; gap: 8px; margin-bottom: 6px; }
.dr-head .sc { font-family: ui-monospace, Consolas, monospace; color: #5a6b82; }
.sp { flex: 1; }
.muted { color: #8a99ad; font-size: 12px; }
.tip { margin-top: 10px; }
.warn-line { color: #b57400; font-size: 12px; margin: 6px 0; }
.empty-line { color: #8a99ad; font-size: 13px; }
.mini-cards { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin-bottom: 10px; }
.mc { padding: 10px; border: 1px solid #e6ecf5; border-radius: 8px; background: #fbfcfe; }
.mc-t { font-size: 12px; color: #7a8aa0; margin-bottom: 6px; }
.mc-sub { font-size: 12px; color: #8a99ad; margin-top: 6px; }
.latest { padding: 12px; border: 1px solid #e6ecf5; border-radius: 8px; margin-bottom: 12px; }
.latest .lt { font-size: 13px; color: #33465e; margin-bottom: 6px; }
.latest .val b { font-size: 26px; color: #1f3550; }
.latest .val .unit { margin-left: 4px; color: #7a8aa0; }
.dev { border: 1px solid #eef1f6; border-radius: 8px; padding: 10px; margin-bottom: 8px; }
.dev-h { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.chs { margin-top: 6px; display: flex; flex-wrap: wrap; gap: 6px; }
.ch .unit { color: #8a99ad; }
.exp { padding: 6px 12px 10px; background: #fafbfd; }
.exp .grp { font-size: 12px; color: #33465e; margin: 8px 0 6px; padding-left: 8px; border-left: 3px solid #006fff; line-height: 16px; }
.exp .grp .muted { margin-left: 8px; font-weight: 400; }
.h4 { margin: 14px 0 8px; font-size: 13px; color: #33465e; }
</style>
