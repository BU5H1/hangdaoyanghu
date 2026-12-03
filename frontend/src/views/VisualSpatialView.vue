<template>
  <div class="vs-page fill sp-page">
    <div class="vs-head">
      <h1>航道地理空间信息展示</h1>
      <span class="sub">5.2.2.1.4 · 时空查询与历年对比</span>
      <span class="vs-sample">{{ SAMPLE_TAG }}</span>
      <span class="sp"></span>
      <div class="vs-acts">
        <div class="mode-switch">
          <button type="button" :class="{ on: mode === 'query' }" @click="setMode('query')">时空查询</button>
          <button type="button" :class="{ on: mode === 'compare' }" @click="setMode('compare')">历年对比</button>
        </div>
        <el-select v-model="role" size="small" class="role-sel">
          <el-option v-for="r in SPATIAL_ROLES" :key="r.value" :value="r.value" :label="r.label" />
        </el-select>
        <span class="vs-badge mute" :title="roleInfo.note">
          <span class="sym">⚿</span>{{ canSave ? '可保存' : '不可保存' }} · {{ canExport ? '可导出' : '不可导出' }}
        </span>
        <span class="vs-badge info" :title="SPATIAL_DATA_NOTE"><span class="sym">▤</span>{{ SPATIAL_DATA_VERSION }}</span>
      </div>
    </div>

    <div v-if="entryTip" class="vs-banner info entry-tip">
      <span class="ico">i</span>
      <span class="txt">{{ entryTip }}</span>
      <button type="button" class="link" @click="entryTip = ''">知道了</button>
    </div>
    <div v-if="mode === 'query' && queryDirty" class="vs-banner warn entry-tip">
      <span class="ico">○</span>
      <span class="txt">条件已变化，请重新查询：主题、选区、时间或筛选已修改；下方仍显示上次查询结果并标记为过期，不会自动替换。</span>
      <button type="button" class="link" @click="runQuery()">立即重新查询</button>
    </div>
    <div v-if="mode === 'compare' && compareDirty" class="vs-banner warn entry-tip">
      <span class="ico">○</span>
      <span class="txt">对比条件已变化，请重新执行对比；当前结果保持上次快照并标记为过期。</span>
      <button type="button" class="link" @click="runCompare()">重新对比</button>
    </div>

    <div class="sp-body">
      <aside class="cond">
        <div class="vs-panel cond-panel">
          <div class="vs-panel-head">
            <span class="t">{{ mode === 'query' ? '查询条件' : '对比条件' }}</span>
            <span class="sp"></span>
            <span class="hint">同一查询仅一个有效选区</span>
          </div>
          <div class="cond-scroll">
            <div class="sec">
              <div class="sec-t">主题</div>
              <el-select v-model="theme" size="small" class="w100">
                <el-option v-for="t in THEME_OPTIONS" :key="t.value" :value="t.value" :label="t.label" />
              </el-select>
            </div>

            <div class="sec">
              <div class="sec-t">航段 / 自绘范围</div>
              <el-select v-model="regionId" size="small" class="w100" placeholder="自绘范围（当前选区）" @change="onRegionSelect">
                <el-option-group v-for="g in REGION_GROUPS" :key="g.label" :label="g.label">
                  <el-option v-for="o in g.options" :key="o.value" :value="o.value" :label="o.label" />
                </el-option-group>
              </el-select>
              <template v-if="mode === 'query'">
                <div class="draw-row">
                  <button type="button" class="draw-btn" :class="{ on: regionMode === 'segment' }" @click="setRegionMode('segment')">航段边界</button>
                  <button type="button" class="draw-btn" :class="{ on: regionMode === 'rect' }" @click="setRegionMode('rect')">矩形</button>
                  <button type="button" class="draw-btn" :class="{ on: regionMode === 'polygon' }" @click="setRegionMode('polygon')">多边形</button>
                </div>
                <div v-if="mapMode !== 'select'" class="vs-muted draw-hint">
                  {{ mapMode === 'rect' ? '在地图上两次点击确定矩形对角；绘制后按几何重算面积。' : '在地图上依次点击顶点、双击闭合；至少 3 点且非共线。' }}
                </div>
                <el-input v-model="rangeName" size="small" maxlength="30" class="range-name" placeholder="范围名称，可修改" />
              </template>
              <div class="area-box">
                <div><span class="vs-strong">{{ fmtArea(rangeAreaOf, 'm2') }}</span><span class="vs-muted"> / {{ fmtArea(rangeAreaOf, 'km2') }}</span></div>
                <div class="vs-muted">顶点 {{ rangePath.length }} 个 · {{ boundsText }}</div>
                <div class="vs-muted">坐标基准 {{ DATUM }}；面积按投影几何重算</div>
              </div>
              <div v-if="mode === 'compare'" class="vs-muted draw-hint">对比沿用当前选区；如需重新绘制，请切到「时空查询」。</div>
            </div>

            <template v-if="mode === 'query'">
              <div class="sec">
                <div class="sec-t">起止时间</div>
                <el-date-picker v-model="from" type="datetime" size="small" format="YYYY-MM-DD HH:mm" :clearable="false" class="w100" />
                <div class="time-sep">至</div>
                <el-date-picker v-model="to" type="datetime" size="small" format="YYYY-MM-DD HH:mm" :clearable="false" class="w100" />
                <div class="vs-muted draw-hint">查询窗口 {{ windowText }}；滑块按 1 小时逐时展示。</div>
              </div>

              <div class="sec">
                <div class="sec-t">属性筛选</div>
                <el-checkbox-group v-model="statusFilter" size="small" class="status-group">
                  <el-checkbox v-for="s in FILTER_STATUSES" :key="s.value" :label="s.value">{{ s.label }}</el-checkbox>
                </el-checkbox-group>
                <el-select v-model="sourceKey" size="small" class="w100 source-sel">
                  <el-option v-for="s in SOURCE_OPTIONS" :key="s.value" :value="s.value" :label="s.label" />
                </el-select>
                <div class="track-row">
                  <span class="vs-muted">仅看有轨迹对象</span>
                  <el-switch v-model="onlyTrack" size="small" />
                </div>
              </div>

              <div class="cond-acts">
                <el-button type="primary" size="small" class="grow" @click="runQuery()">执行查询</el-button>
                <el-button size="small" @click="resetQuery">重置</el-button>
              </div>
            </template>

            <template v-else>
              <div class="sec">
                <div class="sec-t">对比指标</div>
                <el-select v-model="metricId" size="small" class="w100">
                  <el-option v-for="m in compareMetricOptions" :key="m.value" :value="m.value" :label="m.label" />
                </el-select>
                <div v-if="theme === 'video'" class="vs-note warn">视频监控主题无对比指标，已回退到全部指标。</div>
                <div class="vs-muted draw-hint">指标随主题过滤；图例范围两期一致。</div>
              </div>
              <div class="sec">
                <div class="sec-t">基期 A</div>
                <el-select v-model="periodA" size="small" class="w100">
                  <el-option v-for="p in PERIOD_OPTIONS" :key="p.value" :value="p.value" :label="p.label" />
                </el-select>
                <div class="sec-t period-b">对比期 B</div>
                <el-select v-model="periodB" size="small" class="w100">
                  <el-option v-for="p in PERIOD_OPTIONS" :key="p.value" :value="p.value" :label="p.label" />
                </el-select>
                <div v-if="periodA === periodB" class="vs-muted draw-hint">基期与对比期需为不同测次。</div>
              </div>
              <div class="sec">
                <div class="sec-t">地图联动</div>
                <div class="track-row">
                  <span class="vs-muted">同步两期中心与缩放</span>
                  <el-switch :model-value="syncLock" size="small" @change="toggleSync" />
                </div>
                <div class="track-row">
                  <span class="vs-muted">显示共同覆盖范围</span>
                  <el-switch v-model="showCommon" size="small" />
                </div>
                <div class="vs-muted draw-hint">差值统一为对比期 B − 基期 A；表格排序或选中不改变两期联动。</div>
              </div>
              <div class="cond-acts">
                <el-button type="primary" size="small" class="grow" @click="runCompare()">执行对比</el-button>
                <el-button size="small" :disabled="!cResult" @click="openReport">对比报告</el-button>
              </div>
              <div v-if="savedReports.length" class="saved-box">
                <div class="sec-t">已保存报告（{{ savedReports.length }}）</div>
                <button v-for="s in savedReports" :key="s.no" type="button" class="link saved-item" @click="openSaved(s)">
                  {{ s.no }} · {{ s.metric.name }} · {{ s.periodA.short }} / {{ s.periodB.short }}
                </button>
                <div class="vs-muted">仅本次会话内存保留；源数据更新不改写已保存快照。</div>
              </div>
            </template>

            <div class="sec source-sec">
              <div class="vs-source">
                <span class="h">数据版本</span>
                <span class="id">{{ SPATIAL_DATA_VERSION }} · {{ ECDIS_VERSION }}</span>
              </div>
              <div class="vs-muted">{{ SPATIAL_DATA_NOTE }}</div>
              <div class="vs-muted">{{ DATUM_NOTE }}</div>
              <div class="vs-muted">当前角色：{{ roleInfo.note }}</div>
            </div>
          </div>
        </div>
      </aside>

      <section class="main">
        <div class="vs-panel map-stage">
          <template v-if="mode === 'query'">
            <div class="mv-wrap">
              <MapViewport ref="vp" :features="qFeatures" :lines="qLines" :polygons="qPolygons" :mode="mapMode" :selected="selectedId" :datum="DATUM" :ecdis="ECDIS_VERSION" @pick="onPick" @region="onRegion" />
            </div>
            <div class="vs-float lt map-chip">
              <div class="chip-line"><span class="vs-strong">选区</span> {{ rangeName || '—' }}</div>
              <div class="chip-line vs-muted">{{ fmtArea(rangeAreaOf, 'm2') }} · {{ rangePath.length }} 顶点</div>
            </div>
            <div class="vs-float rt map-legend">
              <div class="lg-t">图例（主题）</div>
              <div v-for="t in SPATIAL_THEMES" :key="t.id" class="lg-row">
                <span class="dot" :style="{ background: t.color }"></span>
                <span>{{ t.sym }} {{ t.name }}</span>
                <span class="vs-muted">{{ themeCountOf(t.id) }}</span>
              </div>
              <div class="lg-row"><span class="vs-muted">{{ statusLegendText }}</span></div>
              <button type="button" class="link" @click="fitActive">居中选区</button>
            </div>
            <div v-if="mapMode !== 'select'" class="vs-float rb draw-tip">
              {{ mapMode === 'rect' ? '绘制矩形：两次点击确定对角，Esc 取消' : '绘制多边形：依次点击顶点，双击闭合，Esc 取消' }}
            </div>
          </template>

          <template v-else>
            <div class="dual">
              <div class="cell">
                <div class="map-tag">基期 A · {{ cResult ? cResult.periodA.run : '未执行对比' }}</div>
                <div class="cell-map">
                  <MapViewport ref="vpA" :features="cFeaturesA" :polygons="cPolygons" mode="select" :selected="cSelectedId" :center="cmpCenter" :zoom="cmpZoom" :datum="DATUM" :ecdis="ECDIS_VERSION" @pick="onComparePick" @scale="onScaleA" />
                </div>
              </div>
              <div class="cell">
                <div class="map-tag">对比期 B · {{ cResult ? cResult.periodB.run : '未执行对比' }}</div>
                <div class="cell-map">
                  <MapViewport ref="vpB" :features="cFeaturesB" :polygons="cPolygons" mode="select" :selected="cSelectedId" :center="cmpCenter" :zoom="cmpZoom" :datum="DATUM" :ecdis="ECDIS_VERSION" @pick="onComparePick" @scale="onScaleB" />
                </div>
              </div>
            </div>
            <div class="vs-float lt map-legend compare-legend">
              <div class="lg-t">{{ cMetric ? cMetric.name : '指标' }}（{{ cMetric ? cMetric.unit : '' }}）· 两期图例一致</div>
              <div v-for="b in (cMetric ? cMetric.legend : [])" :key="b.label" class="lg-row">
                <span class="dot" :style="{ background: b.color }"></span><span>{{ b.label }}</span>
              </div>
              <div class="lg-row"><span class="dot dash"></span><span>选区边界</span></div>
              <div class="lg-row"><span class="dot dash blue"></span><span>共同覆盖 {{ fmtArea(commonArea, 'km2') }}</span></div>
            </div>
            <div class="vs-float rt sync-chip">
              <span class="vs-badge" :class="syncLock ? 'ok' : 'mute'">
                <span class="sym">{{ syncLock ? '🔒' : '🔓' }}</span>{{ syncLock ? '中心/缩放已同步' : '已解除同步' }}
              </span>
              <button type="button" class="link" @click="toggleSync">{{ syncLock ? '解除' : '锁定' }}</button>
            </div>
            <div class="vs-float rb map-chip">
              <div class="chip-line vs-muted">差值方向：B − A；部分重叠只算共同覆盖。</div>
            </div>
          </template>
        </div>

        <div v-if="mode === 'query'" class="vs-panel res" :class="{ collapsed: !resOpen }">
          <div class="res-head">
            <span class="t">查询状态</span>
            <span v-if="qResult" class="vs-badge" :class="queryDirty ? 'stale' : 'ok'">
              <span class="sym">{{ queryDirty ? '○' : '●' }}</span>{{ queryDirty ? '结果已过期（条件已变化）' : '查询快照' }}
            </span>
            <span v-if="qResult" class="res-stat">命中对象 <strong>{{ qResult.objectCount }}</strong> 个 ｜ 记录 <strong>{{ num(qResult.recordCount, 0) }}</strong> 条</span>
            <span v-else class="vs-muted">尚未查询</span>
            <span class="sp"></span>
            <button type="button" class="rtab" :class="{ on: tab === 'objects' }" @click="tab = 'objects'">对象明细</button>
            <button type="button" class="rtab" :class="{ on: tab === 'video' }" @click="tab = 'video'">视频监测（{{ videoCount }}）</button>
            <button type="button" class="link" :disabled="!qResult" @click="openQueryExport">导出结果</button>
            <button type="button" class="link" @click="resOpen = !resOpen">{{ resOpen ? '收起' : '展开' }}</button>
          </div>
          <div v-show="resOpen" class="res-body">
            <div v-if="!qResult" class="vs-empty">
              <div class="t">尚未执行查询</div>
              <p>选择主题、选区与时间后点「执行查询」；条件变化时保留旧结果并提示重新查询。</p>
            </div>
            <template v-else-if="tab === 'objects'">
              <div v-if="!qResult.objects.length" class="vs-empty">
                <div class="t">选区内无命中对象（0 个）</div>
                <p>可扩大选区、放宽时间范围或取消属性筛选；无有效点位、无轨迹的对象不会出现在明细中。</p>
              </div>
              <template v-else>
                <table class="vs-table">
                  <thead>
                    <tr>
                      <th>对象编号</th>
                      <th>名称</th>
                      <th>主题</th>
                      <th>观测时刻 / 轨迹时段</th>
                      <th>位置</th>
                      <th>值</th>
                      <th>来源</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="r in qResult.objects" :key="r.id" :class="{ pick: selectedId === r.id }" @click="selectRow(r)">
                      <td>
                        <span class="vs-mono vs-strong">{{ r.code }}</span>
                        <div><span class="vs-badge" :class="r.statusTone"><span class="sym">{{ r.statusSym }}</span>{{ r.statusText }}</span></div>
                      </td>
                      <td>{{ r.name }}<div class="vs-muted">{{ r.segName }}</div></td>
                      <td><span class="dot" :style="{ background: themeColor(r.theme) }"></span>{{ r.themeName }}</td>
                      <td>{{ r.timeText }}<div class="vs-muted">{{ r.recordCount }} 条记录<span v-if="r.track"> · 轨迹 {{ r.trackPoints }} 点</span></div></td>
                      <td>{{ r.locText }}<div><button type="button" class="link" @click.stop="focusRow(r)">定位</button></div></td>
                      <td class="num"><span class="vs-strong">{{ r.valueText }}</span><div class="vs-muted">{{ r.valueLabel }}</div></td>
                      <td>
                        <button type="button" class="link" @click.stop="openSource(r)">{{ r.sourceId }}</button>
                        <div class="vs-muted">{{ r.sourceName }}</div>
                      </td>
                    </tr>
                  </tbody>
                </table>

                <div class="slider-box">
                  <template v-if="selectedRow">
                    <div class="slider-head">
                      <span class="vs-strong">{{ selectedRow.code }} · {{ selectedRow.name }}</span>
                      <span v-if="hourState" class="vs-badge" :class="hourState.tone"><span class="sym">{{ hourState.sym }}</span>{{ hourState.text }}</span>
                      <span class="vs-muted">{{ hourTickText }}</span>
                      <span class="sp"></span>
                      <button type="button" class="link" @click="selectedId = ''">取消选中</button>
                    </div>
                    <el-slider v-if="hourTicks.length" v-model="hourIdx" :min="0" :max="hourTicks.length - 1" :step="1" :marks="sliderMarks" />
                    <div v-if="hourTicks.length" class="vs-slider-wrap">
                      <span>{{ fmtDateTime(hourTicks[0]) }}</span>
                      <span>{{ fmtDateTime(hourTicks[hourTicks.length - 1]) }}</span>
                    </div>
                    <div v-if="hourState" class="hour-state">
                      <span>值：<strong>{{ hourState.valueText }}</strong></span>
                      <span v-if="hourState.lng != null">位置：{{ hourState.lng.toFixed(4) }}, {{ hourState.lat.toFixed(4) }}</span>
                      <span class="vs-muted">{{ hourState.note }}</span>
                    </div>
                    <div v-if="hourCapped" class="vs-note warn">查询窗口超过 168 小时，滑块仅展示前 168 个整点；缩小时间范围可查看完整逐时状态。</div>
                    <div v-if="selectedClips.length > 1" class="vs-note warn">轨迹分为 {{ selectedClips.length }} 段（轨迹中断或离开选区）：地图按片段断开，不跨缺口连线，也不插值。</div>
                    <div v-if="!hourTicks.length" class="vs-muted">当前窗口不足 1 个整点，无法生成逐时滑块。</div>
                  </template>
                  <div v-else class="vs-muted slider-empty">未选择对象：点击任意明细行后，时间滑块按小时展示该对象的位置或状态。</div>
                </div>
              </template>
            </template>

            <template v-else>
              <div v-if="!qResult.videoRows.length" class="vs-empty">
                <div class="t">选区内无视频点位</div>
                <p>仅列出登记在册且落在选区内的摄像点；未登记点位不会以「无法播放」掩盖。</p>
              </div>
              <template v-else>
                <table class="vs-table">
                  <thead>
                    <tr><th>摄像点</th><th>覆盖说明</th><th>片段起止</th><th>授权状态</th><th>操作</th></tr>
                  </thead>
                  <tbody>
                    <tr v-for="v in qResult.videoRows" :key="v.id">
                      <td><span class="vs-mono vs-strong">{{ v.code }}</span><div class="vs-muted">{{ v.name }}</div></td>
                      <td>{{ v.coverage }}<div class="vs-muted">{{ v.note }}</div></td>
                      <td>{{ v.clipText }}</td>
                      <td>
                        <span class="vs-badge" :class="v.tone"><span class="sym">{{ v.sym }}</span>{{ v.statusText }}</span>
                        <div class="vs-muted">{{ v.auth }}</div>
                      </td>
                      <td>
                        <button v-if="v.canView" type="button" class="link" @click.stop="openVideo(v)">查看片段</button>
                        <span v-else class="vs-muted">{{ v.status === 'noperm' ? '无权限，不提供片段' : '无录像，无片段' }}</span>
                        <button type="button" class="link" @click.stop="focusVideo(v)">定位</button>
                      </td>
                    </tr>
                  </tbody>
                </table>
                <div class="vs-note">「无录像」与「无调阅权限」分开标记；无权限时不返回索引、片段与画面。</div>
              </template>
            </template>
          </div>
        </div>

        <div v-else class="vs-panel res" :class="{ collapsed: !resOpen }">
          <div class="res-head">
            <span class="t">对比状态</span>
            <span v-if="cResult" class="vs-badge" :class="compareDirty ? 'stale' : 'ok'">
              <span class="sym">{{ compareDirty ? '○' : '●' }}</span>{{ compareDirty ? '结果已过期（条件已变化）' : '对比快照' }}
            </span>
            <span v-if="cResult" class="res-stat">
              可比 {{ cResult.comparableCount }} ｜ 不可比 {{ cResult.incomparableCount }} ｜ 新增 {{ cResult.added.length }} ｜ 撤除 {{ cResult.removed.length }} ｜ 共同覆盖 {{ cResult.coveragePct }}%
            </span>
            <span v-else class="vs-muted">尚未对比</span>
            <span class="sp"></span>
            <button type="button" class="rtab" :class="{ on: cTab === 'diff' }" @click="cTab = 'diff'">差异表</button>
            <button type="button" class="rtab" :class="{ on: cTab === 'trend' }" @click="cTab = 'trend'">多期趋势</button>
            <button type="button" class="rtab" :class="{ on: cTab === 'common' }" @click="cTab = 'common'">共同覆盖</button>
            <button type="button" class="rtab" :class="{ on: cTab === 'checks' }" @click="cTab = 'checks'">可比性检查</button>
            <button type="button" class="link" :disabled="!cResult" @click="openCompareExport">导出</button>
            <button type="button" class="link" @click="resOpen = !resOpen">{{ resOpen ? '收起' : '展开' }}</button>
          </div>
          <div v-show="resOpen" class="res-body">
            <div v-if="!cResult" class="vs-empty">
              <div class="t">尚未执行对比</div>
              <p>选择指标与基期 A / 对比期 B 后点「执行对比」；差值统一为 B − A，新增与撤除对象单列。</p>
            </div>
            <template v-else>
              <div v-if="badChecks.length" class="vs-banner warn in-res">
                <span class="ico">△</span>
                <span class="txt">可比性检查 {{ badChecks.length }} 项不满足：{{ badCheckNames }}；相关对象差值显示「不可比」并保留两期原始值。</span>
                <button type="button" class="link" @click="cTab = 'checks'">查看检查项</button>
              </div>

              <template v-if="cTab === 'diff'">
                <div class="cmp-meta">
                  <span>基期 A：<strong>{{ cResult.periodA.label }}</strong> · {{ cResult.periodA.run }} · 来源 {{ cMetric ? cMetric.srcA : '—' }}</span>
                  <span>对比期 B：<strong>{{ cResult.periodB.label }}</strong> · {{ cResult.periodB.run }} · 来源 {{ cMetric ? cMetric.srcB : '—' }}</span>
                  <span class="vs-muted">匹配方法：{{ cMetric ? cMetric.match : '—' }}</span>
                </div>
                <table class="vs-table">
                  <thead>
                    <tr>
                      <th>对象</th>
                      <th class="num">A 值</th>
                      <th class="num">B 值</th>
                      <th class="num">差值（B − A）</th>
                      <th>单位</th>
                      <th>覆盖</th>
                      <th>可比结论</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="r in cResult.rows" :key="r.id" :class="{ pick: cSelectedId === r.id }" @click="selectCompareRow(r)">
                      <td><span class="vs-mono vs-strong">{{ r.code }}</span><div class="vs-muted">{{ r.name }} · {{ r.segId }}</div></td>
                      <td class="num">{{ r.a.text }}</td>
                      <td class="num">{{ r.b.text }}</td>
                      <td class="num" :class="r.diffClass">
                        {{ r.verdict.code === 'incomparable' ? '不可比' : (r.verdict.code === 'missing' ? '缺测' : r.diffText) }}
                      </td>
                      <td>{{ cMetric ? cMetric.unit : '' }}</td>
                      <td>{{ r.coverageText }}</td>
                      <td>
                        <span class="vs-badge" :class="r.verdict.tone"><span class="sym">{{ r.verdict.sym }}</span>{{ r.verdict.text }}</span>
                        <div v-if="r.missing && r.missing.length" class="vs-muted">缺项：{{ r.missing.join('、') }}</div>
                        <div v-if="r.note" class="vs-muted">{{ r.note }}</div>
                      </td>
                    </tr>
                  </tbody>
                </table>
                <div class="diff-dir vs-muted">差值方向统一为对比期 B − 基期 A；↑ 表示 B 高于 A，↓ 表示 B 低于 A；不可比与缺测不按 0 计算。</div>

                <div class="unmatched">
                  <div class="sec-t">未匹配 / 单列对象（不按 0 参与差值）</div>
                  <div v-if="!cResult.added.length && !cResult.removed.length" class="vs-muted">本次对比无新增、无撤除对象。</div>
                  <table v-if="cResult.added.length" class="vs-table">
                    <thead><tr><th>新增对象（仅 B 期有值）</th><th class="num">A 值</th><th class="num">B 值</th><th>结论</th></tr></thead>
                    <tbody>
                      <tr v-for="r in cResult.added" :key="'add-' + r.id">
                        <td>{{ r.code }} {{ r.name }}</td>
                        <td class="num">—</td>
                        <td class="num">{{ r.b.text }}</td>
                        <td><span class="vs-badge info"><span class="sym">＋</span>新增</span></td>
                      </tr>
                    </tbody>
                  </table>
                  <table v-if="cResult.removed.length" class="vs-table">
                    <thead><tr><th>撤除对象（仅 A 期有值）</th><th class="num">A 值</th><th class="num">B 值</th><th>结论</th></tr></thead>
                    <tbody>
                      <tr v-for="r in cResult.removed" :key="'rem-' + r.id">
                        <td>{{ r.code }} {{ r.name }}</td>
                        <td class="num">{{ r.a.text }}</td>
                        <td class="num">—</td>
                        <td><span class="vs-badge mute"><span class="sym">－</span>撤除</span></td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </template>

              <template v-else-if="cTab === 'trend'">
                <div class="trend-head">
                  <span>多期趋势：{{ cMetric ? cMetric.name : '' }}（{{ cMetric ? cMetric.unit : '' }}）</span>
                  <span class="vs-muted">横轴为测次；缺期留空，不插值；新增对象缺期为空，不从 0 起算。</span>
                </div>
                <EChart :option="trendOption" height="270px" />
                <div class="vs-muted trend-note">趋势序列与差异表使用同一指标口径；同一对象跨期按稳定编号或确认断面映射。</div>
              </template>

              <template v-else-if="cTab === 'common'">
                <div class="vs-kpis">
                  <div class="vs-kpi info"><div class="k">共同覆盖面积</div><div class="v">{{ fmtArea(commonArea, 'km2') }}</div><div class="f">占选区 {{ cResult.coveragePct }}%</div></div>
                  <div class="vs-kpi mute"><div class="k">覆盖外对象</div><div class="v">{{ cResult.outOfCoverage.length }}</div><div class="f">不参与差值</div></div>
                  <div class="vs-kpi"><div class="k">选区面积</div><div class="v">{{ fmtArea(cResult.region.area, 'km2') }}</div><div class="f">{{ cResult.region.path.length }} 顶点</div></div>
                </div>
                <div class="vs-note info">共同覆盖：{{ COMMON_COVERAGE.name }}；{{ COMMON_COVERAGE.note }} 面积 {{ fmtArea(commonArea, 'm2') }}。</div>
                <table class="vs-table cov-table">
                  <thead><tr><th>共同覆盖范围</th><th>面积</th><th>顶点</th><th>相对选区</th></tr></thead>
                  <tbody><tr><td>{{ COMMON_COVERAGE.name }}</td><td>{{ fmtArea(commonArea, 'm2') }} / {{ fmtArea(commonArea, 'km2') }}</td><td>{{ COMMON_COVERAGE.path.length }}</td><td>{{ cResult.coveragePct }}%</td></tr></tbody>
                </table>
                <table v-if="cResult.outOfCoverage.length" class="vs-table">
                  <thead><tr><th>覆盖外对象</th><th class="num">A 值</th><th class="num">B 值</th><th>覆盖</th><th>结论</th></tr></thead>
                  <tbody>
                    <tr v-for="r in cResult.outOfCoverage" :key="'out-' + r.id">
                      <td>{{ r.code }} {{ r.name }}</td>
                      <td class="num">{{ r.a.text }}</td>
                      <td class="num">{{ r.b.text }}</td>
                      <td>{{ r.coverageText }}</td>
                      <td><span class="vs-badge stale"><span class="sym">○</span>覆盖外，不计算差值</span></td>
                    </tr>
                  </tbody>
                </table>
                <div v-else class="vs-muted">全部命中对象均在共同覆盖范围内。</div>
              </template>

              <template v-else>
                <div class="check-list">
                  <div v-for="c in cResult.checks" :key="c.key" class="vs-check">
                    <span class="nm"><span class="vs-badge" :class="c.state.tone"><span class="sym">{{ c.state.sym }}</span>{{ c.state.text }}</span> {{ c.name }}</span>
                    <span class="std">{{ c.std }}<span v-if="c.note">；{{ c.note }}</span></span>
                  </div>
                </div>
                <div class="vs-note">缺基准时保留两期原始值，差值显示「不可比」并列出缺项；可转换时记录方法与版本，不可安全转换不自动计算差值。</div>
                <div class="vs-source"><span class="h">引用版本</span><span class="id">{{ cMetric ? cMetric.srcA : '—' }} / {{ cMetric ? cMetric.srcB : '—' }}</span></div>
              </template>
            </template>
          </div>
        </div>
      </section>
    </div>

    <el-dialog v-model="sourceDlg" title="来源原单（只读）" width="580px">
      <div v-if="srcRow">
        <div class="vs-field-grid three">
          <div class="vs-field"><span class="label">对象编号</span><span class="val">{{ srcRow.code }}</span></div>
          <div class="vs-field"><span class="label">名称</span><span class="val">{{ srcRow.name }}</span></div>
          <div class="vs-field"><span class="label">主题</span><span class="val">{{ srcRow.themeName }}</span></div>
          <div class="vs-field"><span class="label">观测时刻</span><span class="val">{{ srcRow.timeText }}</span></div>
          <div class="vs-field"><span class="label">位置</span><span class="val">{{ srcRow.locText }}</span></div>
          <div class="vs-field"><span class="label">值</span><span class="val">{{ srcRow.valueText }}</span></div>
        </div>
        <table v-if="srcRow.attrs && srcRow.attrs.length" class="vs-table attr-table">
          <thead><tr><th>对象属性</th><th>值</th></tr></thead>
          <tbody><tr v-for="(a, i) in srcRow.attrs" :key="i"><td>{{ a.k }}</td><td>{{ a.v }}</td></tr></tbody>
        </table>
        <div class="vs-source"><span class="h">来源版本</span><span class="id">{{ srcRow.sourceName }} · {{ srcRow.sourceId }}</span></div>
        <div class="vs-muted">坐标基准 {{ DATUM }}（{{ DATUM_NOTE }}）；ECDIS 图源 {{ ECDIS_VERSION }}。关闭后保留查询条件与选中状态。</div>
      </div>
      <template #footer><el-button size="small" @click="sourceDlg = false">关闭</el-button></template>
    </el-dialog>

    <el-dialog v-model="videoDlg" title="视频片段索引" width="580px">
      <div v-if="videoRow">
        <div class="vs-field-grid three">
          <div class="vs-field"><span class="label">摄像点</span><span class="val">{{ videoRow.code }} {{ videoRow.name }}</span></div>
          <div class="vs-field"><span class="label">覆盖说明</span><span class="val">{{ videoRow.coverage }}</span></div>
          <div class="vs-field"><span class="label">授权状态</span><span class="val">{{ videoRow.auth }}</span></div>
          <div class="vs-field"><span class="label">片段起止</span><span class="val">{{ videoRow.clipText }}</span></div>
          <div class="vs-field"><span class="label">索引</span><span class="val">{{ videoRow.clipIndex || '—' }}</span></div>
          <div class="vs-field"><span class="label">来源</span><span class="val">{{ sourceOf(videoRow.sourceKey).name }}</span></div>
        </div>
        <div v-if="videoRow.status === 'norec'" class="vs-note warn">无录像：{{ videoRow.note }}</div>
        <div v-else-if="videoRow.status === 'noperm'" class="vs-note bad">无调阅权限：{{ videoRow.note }}</div>
        <div v-else class="vs-note info">{{ videoRow.note }}</div>
        <div class="vs-muted">视频点位不产生逐时观测值；地图定位仅定位摄像点，不表示画面覆盖证明。</div>
      </div>
      <template #footer><el-button size="small" @click="videoDlg = false">关闭</el-button></template>
    </el-dialog>

    <el-dialog v-model="exportDlg" :title="exportTitle + ' · 导出预览'" width="640px">
      <div class="vs-muted exp-head">导出件包含主题 / 范围 / 时间 / 坐标基准 {{ DATUM }} / 单位 / 来源版本 / 生成时间；分析人意见随报告快照保存。</div>
      <div class="vs-scroll exp-list">
        <table class="vs-table">
          <tbody><tr v-for="(r, i) in exportRows" :key="i"><td class="exp-k">{{ r.k }}</td><td>{{ r.v }}</td></tr></tbody>
        </table>
      </div>
      <template #footer>
        <el-button size="small" @click="exportDlg = false">取消</el-button>
        <el-button type="primary" size="small" :disabled="!canExport" @click="downloadExport">下载 .txt</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="reportDlg" title="对比报告预览" width="960px" top="4vh">
      <div v-if="reportSnapshot" class="rep-body">
        <div class="rep-head">
          <span class="vs-strong">{{ reportSnapshot.no }}</span>
          <span class="vs-badge info"><span class="sym">▤</span>{{ reportSnapshot.dataVersion }}</span>
          <span class="vs-muted">生成 {{ reportSnapshot.createdAt }}</span>
          <span v-if="reportSnapshot.savedAt" class="vs-badge ok"><span class="sym">●</span>已保存 {{ reportSnapshot.savedAt }}</span>
        </div>
        <div class="vs-banner info"><span class="ico">i</span><span class="txt">报告快照固定查询条件、两期实际测次与引用版本；源数据更新不改写已保存报告。</span></div>

        <div class="rep-sec">
          <div class="rep-t">基本信息</div>
          <table class="vs-table"><tbody><tr v-for="(m, i) in reportSnapshot.metaRows" :key="i"><td class="exp-k">{{ m.k }}</td><td>{{ m.v }}</td></tr></tbody></table>
        </div>

        <div class="rep-sec">
          <div class="rep-t">选区图</div>
          <SurveyMap :areas="reportAreas" :markers="reportMarkers" height="210px" :fit="true" />
          <div class="vs-muted">底图为演示示意图；选区与共同覆盖按 {{ DATUM }} 几何绘制。</div>
        </div>

        <div class="rep-sec">
          <div class="rep-t">匹配方法与可比性</div>
          <div class="vs-muted">{{ reportSnapshot.match }}</div>
          <div class="rep-checks">
            <span v-for="c in reportSnapshot.checks" :key="c.key" class="vs-badge" :class="c.state.tone">
              <span class="sym">{{ c.state.sym }}</span>{{ c.name }}·{{ c.state.text }}
            </span>
          </div>
        </div>

        <div class="rep-sec">
          <div class="rep-t">差异表（B − A）</div>
          <table class="vs-table">
            <thead><tr><th>对象</th><th class="num">A 值</th><th class="num">B 值</th><th class="num">差值</th><th>结论</th></tr></thead>
            <tbody>
              <tr v-for="r in reportSnapshot.rows" :key="r.id">
                <td>{{ r.code }} {{ r.name }}</td>
                <td class="num">{{ r.a.text }}</td>
                <td class="num">{{ r.b.text }}</td>
                <td class="num" :class="r.diffClass">{{ r.verdict.code === 'incomparable' ? '不可比' : (r.verdict.code === 'missing' ? '缺测' : r.diffText) }}</td>
                <td>{{ r.verdict.sym }} {{ r.verdict.text }}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="rep-sec">
          <div class="rep-t">未匹配 / 单列对象</div>
          <div v-if="!reportSnapshot.added.length && !reportSnapshot.removed.length" class="vs-muted">无新增或撤除对象。</div>
          <div v-for="r in reportSnapshot.added" :key="'ra-' + r.id" class="rep-line"><span class="vs-badge info"><span class="sym">＋</span>新增</span>{{ r.code }} {{ r.name }} · B 期 {{ r.b.text }}</div>
          <div v-for="r in reportSnapshot.removed" :key="'rr-' + r.id" class="rep-line"><span class="vs-badge mute"><span class="sym">－</span>撤除</span>{{ r.code }} {{ r.name }} · A 期 {{ r.a.text }}</div>
        </div>

        <div v-if="reportSnapshot.outOfCoverage.length" class="rep-sec">
          <div class="rep-t">覆盖外对象（不计算差值）</div>
          <table class="vs-table">
            <thead><tr><th>对象</th><th>覆盖</th><th>结论</th></tr></thead>
            <tbody>
              <tr v-for="r in reportSnapshot.outOfCoverage" :key="'ro-' + r.id">
                <td>{{ r.code }} {{ r.name }}</td><td>{{ r.coverageText }}</td><td>{{ r.verdict.text }}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="rep-sec">
          <div class="rep-t">共同覆盖</div>
          <div>{{ COMMON_COVERAGE.name }}；面积 {{ fmtArea(commonArea, 'm2') }}，占选区 {{ reportSnapshot.coveragePct }}%。{{ COMMON_COVERAGE.note }}</div>
        </div>

        <div class="rep-sec">
          <div class="rep-t">限制说明</div>
          <ul class="rep-limits"><li v-for="(l, i) in reportSnapshot.limits" :key="i">{{ l }}</li></ul>
        </div>

        <div class="rep-sec">
          <div class="rep-t">分析人意见</div>
          <el-input v-model="reportOpinion" type="textarea" :rows="3" maxlength="300" show-word-limit placeholder="填写分析结论、复核意见或后续处置建议；保存后随快照固定。" />
        </div>
      </div>
      <template #footer>
        <el-button size="small" @click="reportDlg = false">取消</el-button>
        <span class="vs-muted foot-note">{{ canSave ? '保存固定查询条件与引用版本' : '当前角色不可保存报告快照' }}</span>
        <el-button size="small" :disabled="!canSave || isSaved" @click="saveReport">{{ isSaved ? '已保存' : '保存快照' }}</el-button>
        <el-button type="primary" size="small" :disabled="!canExport" @click="exportReport">授权导出</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import EChart from '../components/report/EChart.vue'
import MapViewport from '../components/visual/MapViewport.vue'
import SurveyMap from '../components/SurveyMap.vue'
import {
  SPATIAL_THEMES, themeName, themeColor, THEME_OPTIONS, SPATIAL_ROLES, roleOf,
  FILTER_STATUSES, regionArea, pathBounds, REGION_GROUPS, DEFAULT_REGION, regionOf,
  COMMON_COVERAGE, SPATIAL_OBJECTS, objectById, SOURCE_OPTIONS, DEFAULT_WINDOW,
  querySpatial, hourlyState, PERIOD_OPTIONS, COMPARE_METRICS, metricById, metricsOfTheme,
  valueClass, compareRows, TREND_PERIODS, trendItems, REPORT_LIMITS, reportMetaRows,
  queryExportRows, compareExportRows, nextReportNo, SPATIAL_DATA_VERSION, SPATIAL_DATA_NOTE
} from '../mock/visual-spatial'
import {
  SAMPLE_TAG, DATUM, DATUM_NOTE, ECDIS_VERSION, NOW, STATUS, SEGMENTS, fmtDate, fmtDateTime,
  fmtTime, num, fmtArea, sourceOf
} from '../mock/visual-common'

const route = useRoute()

// ---------------------------------------------------------------- 页面状态
const mode = ref('query')
const role = ref('admin')
const theme = ref('all')
const regionId = ref(DEFAULT_REGION.id)
const regionMode = ref('segment')
const mapMode = ref('select')
const rangeName = ref(DEFAULT_REGION.name)
const activeRegion = ref(DEFAULT_REGION)
const from = ref(new Date(DEFAULT_WINDOW.from))
const to = ref(new Date(DEFAULT_WINDOW.to))
const statusFilter = ref([])
const sourceKey = ref('all')
const onlyTrack = ref(false)
const qResult = ref(null)
const qSig = ref('')
const selectedId = ref('')
const hourIdx = ref(0)
const tab = ref('objects')
const resOpen = ref(true)
const entryTip = ref('')
const presetCode = ref('')

const metricId = ref('M-BEACON-OFF')
const periodA = ref('P2025-12')
const periodB = ref('P2026-12')
const cResult = ref(null)
const cSig = ref('')
const cSelectedId = ref('')
const cTab = ref('diff')
const showCommon = ref(true)
const syncLock = ref(true)
const cmpCenter = ref([20.03, 110.30])
const cmpZoom = ref(12)
const lastScaleA = ref(null)
const lastScaleB = ref(null)
const cmpFittedKey = ref('')

const savedReports = ref([])
const reportDlg = ref(false)
const reportSnapshot = ref(null)
const reportOpinion = ref('')
const exportDlg = ref(false)
const exportTitle = ref('')
const exportRows = ref([])
const sourceDlg = ref(false)
const srcRow = ref(null)
const videoDlg = ref(false)
const videoRow = ref(null)

const vp = ref(null)
const vpA = ref(null)
const vpB = ref(null)

// ---------------------------------------------------------------- 角色 / 权限
const roleInfo = computed(function () { return roleOf(role.value) })
const canSave = computed(function () { return !!roleInfo.value.canSave })
const canExport = computed(function () { return !!roleInfo.value.canExport })

// ---------------------------------------------------------------- 选区
const queryRegion = computed(function () {
  if (!activeRegion.value) return null
  return Object.assign({}, activeRegion.value, { name: rangeName.value || activeRegion.value.name })
})
const rangePath = computed(function () { return queryRegion.value ? queryRegion.value.path : [] })
const rangeAreaOf = computed(function () { return queryRegion.value ? queryRegion.value.area : 0 })
const boundsText = computed(function () {
  const path = rangePath.value
  if (!path.length) return '无有效边界'
  const b = pathBounds(path)
  return b[0][1].toFixed(4) + ', ' + b[0][0].toFixed(4) + ' ~ ' + b[1][1].toFixed(4) + ', ' + b[1][0].toFixed(4)
})
const windowText = computed(function () {
  const f = from.value ? new Date(from.value).getTime() : 0
  const t = to.value ? new Date(to.value).getTime() : 0
  if (!f || !t || t <= f) return '时间范围无效'
  return fmtDateTime(f) + ' ~ ' + fmtDateTime(t) + '（' + Math.round((t - f) / 3600000) + ' 小时）'
})

function regionSig(r) {
  if (!r || !r.path || !r.path.length) return ''
  const b = pathBounds(r.path)
  return [r.id, r.path.length, Math.round(r.area || 0), b[0][0].toFixed(5), b[0][1].toFixed(5), b[1][0].toFixed(5), b[1][1].toFixed(5)].join('|')
}

const qSignature = computed(function () {
  const f = from.value ? new Date(from.value).getTime() : 0
  const t = to.value ? new Date(to.value).getTime() : 0
  return JSON.stringify({
    theme: theme.value, region: regionSig(queryRegion.value), from: f, to: t,
    statuses: statusFilter.value.slice().sort(), sourceKey: sourceKey.value, onlyTrack: onlyTrack.value
  })
})
const queryDirty = computed(function () { return !!qResult.value && qSig.value !== qSignature.value })

const cSignature = computed(function () {
  return JSON.stringify({
    metric: metricId.value, a: periodA.value, b: periodB.value,
    region: regionSig(queryRegion.value), theme: theme.value
  })
})
const compareDirty = computed(function () { return !!cResult.value && cSig.value !== cSignature.value })

const statusLegendText = computed(function () {
  return ['ok', 'stale', 'unknown', 'noobs', 'offline'].map(function (k) { return STATUS[k].sym + STATUS[k].text }).join(' · ')
})

const compareMetricOptions = computed(function () {
  const list = theme.value === 'all' ? COMPARE_METRICS : metricsOfTheme(theme.value)
  const use = list.length ? list : COMPARE_METRICS
  return use.map(function (m) { return { value: m.id, label: m.name + '（' + m.unit + '）' } })
})
const metric = computed(function () { return metricById(metricId.value) || COMPARE_METRICS[0] })
// 结果区一律使用快照里的指标与测次，避免「条件已变化但旧结果仍在」时单位/来源错位
const cMetric = computed(function () { return (cResult.value && cResult.value.metric) || metric.value })
const badChecks = computed(function () {
  return ((cResult.value && cResult.value.checks) || []).filter(function (c) { return c.state.code === 'bad' })
})
const badCheckNames = computed(function () { return badChecks.value.map(function (c) { return c.name }).join('、') })

function themeCountOf(id) {
  if (!qResult.value || !qResult.value.themeCounts) return 0
  return qResult.value.themeCounts[id] || 0
}
const videoCount = computed(function () { return qResult.value ? qResult.value.videoRows.length : 0 })

// ---------------------------------------------------------------- 逐时滑块
const hourTicks = computed(function () {
  if (!qResult.value) return []
  const f = qResult.value.from
  const t = qResult.value.to
  if (!f || !t || t <= f) return []
  const list = []
  const start = Math.ceil(f / 3600000) * 3600000
  for (let ts = start; ts <= t && list.length < 168; ts += 3600000) list.push(ts)
  return list
})
const hourCapped = computed(function () {
  if (!qResult.value) return false
  const f = qResult.value.from
  const t = qResult.value.to
  if (!f || !t || t <= f) return false
  return Math.floor((t - f) / 3600000) + 1 > 168
})
const sliderMarks = computed(function () {
  const list = hourTicks.value
  const marks = {}
  if (!list.length) return marks
  const step = Math.max(1, Math.ceil(list.length / 5))
  for (let i = 0; i < list.length; i += step) marks[i] = fmtDateTime(list[i]).slice(5, 16)
  return marks
})
const selectedRow = computed(function () {
  if (!qResult.value || !selectedId.value) return null
  return qResult.value.objects.filter(function (o) { return o.id === selectedId.value })[0] || null
})
const selectedClips = computed(function () {
  if (!qResult.value || !selectedId.value) return []
  return (qResult.value.trackClips || []).filter(function (c) { return c.objectId === selectedId.value })
})
const hourState = computed(function () {
  const list = hourTicks.value
  if (!selectedRow.value || !list.length) return null
  const idx = Math.min(hourIdx.value, list.length - 1)
  return hourlyState(objectById(selectedId.value), list[idx], qResult.value.region)
})
const hourTickText = computed(function () {
  const list = hourTicks.value
  if (!list.length) return '—'
  const idx = Math.min(hourIdx.value, list.length - 1)
  return fmtDateTime(list[idx]) + ' ~ ' + fmtTime(list[idx] + 3600000)
})

// ---------------------------------------------------------------- 地图要素
const qFeatures = computed(function () {
  const list = ((qResult.value && qResult.value.objects) || []).filter(function (r) {
    return r.lng != null && r.lat != null
  }).map(function (r) {
    return {
      id: r.id, name: r.name, code: r.code, type: r.theme, segId: r.segId,
      lng: r.lng, lat: r.lat, color: themeColor(r.theme), status: r.status, label: ''
    }
  })
  const state = hourState.value
  if (state && state.hasData && state.lng != null && state.lat != null) {
    list.push({
      id: '__now', name: '当前时刻位置', code: 'NOW', type: 'vessel', segId: '',
      lng: state.lng, lat: state.lat, color: '#ff5a1f', status: 'ok', label: '时刻位置'
    })
  }
  return list
})
const qLines = computed(function () {
  const sel = selectedId.value
  return ((qResult.value && qResult.value.trackClips) || []).map(function (c, i) {
    const on = c.objectId === sel
    return {
      id: c.objectId + '-' + i, name: c.name, path: c.path,
      color: on ? '#ff5a1f' : themeColor('vessel'), weight: on ? 5 : 2, dash: on ? null : '5 4', label: ''
    }
  })
})
// 地图边界跟随查询/对比快照；条件变化后另画灰色虚线「待查询范围」，避免旧结果配新边界
const qPolygons = computed(function () {
  const arr = []
  const snap = qResult.value && qResult.value.region
  if (snap) {
    arr.push({ id: 'result-region', name: snap.name, path: snap.path, color: '#e6a20b', fillOpacity: 0.06, dash: '6 4', label: '', weight: 2 })
  }
  const cur = queryRegion.value
  if (queryDirty.value && cur && (!snap || regionSig(cur) !== regionSig(snap))) {
    arr.push({ id: 'pending-region', name: '待查询范围', path: cur.path, color: '#7a8794', fillOpacity: 0.02, dash: '2 4', label: '', weight: 1 })
  }
  return arr
})
const cPolygons = computed(function () {
  const arr = []
  const snap = cResult.value && cResult.value.region
  if (snap) {
    arr.push({ id: 'compare-region', name: snap.name, path: snap.path, color: '#e6a20b', fillOpacity: 0.05, dash: '6 4', label: '', weight: 2 })
    if (showCommon.value) {
      arr.push({ id: 'common', name: COMMON_COVERAGE.name, path: COMMON_COVERAGE.path, color: '#006fff', fillOpacity: 0.05, dash: '4 4', label: '', weight: 2 })
    }
  }
  const cur = queryRegion.value
  if (compareDirty.value && cur && (!snap || regionSig(cur) !== regionSig(snap))) {
    arr.push({ id: 'compare-pending', name: '待对比范围', path: cur.path, color: '#7a8794', fillOpacity: 0.02, dash: '2 4', label: '', weight: 1 })
  }
  return arr
})
const commonArea = computed(function () { return COMMON_COVERAGE.area })

function compareFeatures(side) {
  const res = cResult.value
  if (!res) return []
  const m = cMetric.value
  const list = res.rows.concat(res.added, res.removed, res.outOfCoverage)
  return list.map(function (r) {
    const v = side === 'a' ? r.a.value : r.b.value
    const band = valueClass(m, v)
    const outside = !r.inCommon
    return {
      id: r.id, name: r.name, code: r.code, type: m ? m.theme : 'beacon',
      lng: r.lng, lat: r.lat,
      color: outside ? '#98a2ad' : (band ? band.color : '#98a2ad'),
      status: v == null ? 'noobs' : (outside ? 'stale' : 'ok'), label: ''
    }
  })
}
const cFeaturesA = computed(function () { return compareFeatures('a') })
const cFeaturesB = computed(function () { return compareFeatures('b') })

// ---------------------------------------------------------------- 多期趋势
const trendOption = computed(function () {
  const m = cMetric.value
  const items = trendItems(m ? m.id : metricId.value)
  return {
    animation: false,
    tooltip: { trigger: 'axis' },
    legend: { type: 'scroll', top: 0, textStyle: { fontSize: 11 } },
    grid: { left: 48, right: 18, top: 44, bottom: 26 },
    xAxis: { type: 'category', data: TREND_PERIODS, boundaryGap: false, axisLabel: { fontSize: 11 } },
    yAxis: { type: 'value', name: m ? m.unit : '', scale: true, axisLabel: { fontSize: 11 } },
    series: items.map(function (it) {
      return {
        name: it.name, type: 'line', data: it.values, connectNulls: false,
        showSymbol: true, symbolSize: 5, lineStyle: { width: 2 }, emphasis: { focus: 'series' }
      }
    })
  }
})

// ---------------------------------------------------------------- 查询行为
function pickHour(ts) {
  const list = hourTicks.value
  if (!list.length) return 0
  const target = ts || list[0]
  let best = 0
  for (let i = 0; i < list.length; i++) {
    if (Math.abs(list[i] - target) < Math.abs(list[best] - target)) best = i
  }
  return best
}

function runQuery(silent) {
  if (!queryRegion.value || !queryRegion.value.path.length) {
    ElMessage.warning('请先选择航段边界或在地图上绘制范围')
    return
  }
  const f = from.value ? new Date(from.value).getTime() : 0
  const t = to.value ? new Date(to.value).getTime() : 0
  if (!f || !t || t <= f) {
    ElMessage.warning('开始时间需早于结束时间')
    return
  }
  const region = queryRegion.value
  const res = querySpatial({
    theme: theme.value, region: region, from: f, to: t,
    statuses: statusFilter.value, sourceKey: sourceKey.value, onlyTrack: onlyTrack.value
  })
  qResult.value = Object.assign({}, res, {
    theme: theme.value, region: region, from: f, to: t,
    statuses: statusFilter.value.slice(), sourceKey: sourceKey.value, onlyTrack: onlyTrack.value
  })
  qSig.value = qSignature.value
  selectedId.value = ''
  hourIdx.value = 0
  tab.value = 'objects'
  if (presetCode.value) {
    const hit = qResult.value.objects.filter(function (o) { return o.code === presetCode.value || o.id === presetCode.value })[0]
    if (hit) selectRow(hit)
  }
  nextTick(function () { fitActive() })
  if (!silent) {
    ElMessage.success('查询完成：命中对象 ' + res.objectCount + ' 个，记录 ' + res.recordCount + ' 条')
  }
}

function resetQuery() {
  theme.value = 'all'
  statusFilter.value = []
  sourceKey.value = 'all'
  onlyTrack.value = false
  from.value = new Date(DEFAULT_WINDOW.from)
  to.value = new Date(DEFAULT_WINDOW.to)
  activeRegion.value = DEFAULT_REGION
  regionId.value = DEFAULT_REGION.id
  rangeName.value = DEFAULT_REGION.name
  regionMode.value = 'segment'
  mapMode.value = 'select'
  selectedId.value = ''
  presetCode.value = ''
  entryTip.value = ''
  fitActive()
}

function onRegionSelect(id) {
  const r = id ? regionOf(id) : null
  if (!r) return
  activeRegion.value = r
  rangeName.value = r.name
  regionMode.value = 'segment'
  mapMode.value = 'select'
  fitActive()
}

function setRegionMode(v) {
  regionMode.value = v
  if (v === 'segment') {
    mapMode.value = 'select'
    if (activeRegion.value && activeRegion.value.id.indexOf('RG-DRAW-') === 0) {
      activeRegion.value = DEFAULT_REGION
      regionId.value = DEFAULT_REGION.id
      rangeName.value = DEFAULT_REGION.name
      fitActive()
    }
    ElMessage.info('已切换到既有航段边界；可从上方列表选择具体航段或航道。')
    return
  }
  mapMode.value = v
  ElMessage.info(v === 'rect' ? '矩形选区：在地图上两次点击确定对角。' : '多边形选区：依次点击顶点，双击闭合。')
}

function onRegion(r) {
  if (!r || !r.points || r.points.length < 3) return
  const path = r.points.map(function (p) { return [p[0], p[1]] })
  const area = regionArea(path)
  const b = pathBounds(path)
  const name = r.kind === 'rect' ? '自绘矩形选区' : '自绘多边形选区'
  rangeName.value = name
  activeRegion.value = {
    id: 'RG-DRAW-' + Date.now(), kind: r.kind, name: name, path: path, area: area, bounds: b,
    note: '地图自绘范围；面积按 ' + DATUM + ' 投影几何重算'
  }
  regionId.value = ''
  mapMode.value = 'select'
  nextTick(function () {
    if (vp.value) vp.value.clearDraw()
    fitActive()
  })
  ElMessage.success('选区已更新：' + fmtArea(area, 'm2') + '（' + fmtArea(area, 'km2') + '）')
}

function selectRow(r) {
  if (!r) return
  selectedId.value = r.id
  hourIdx.value = pickHour(r.observedAt || r.firstAt)
  focusRow(r)
}

function focusRow(r) {
  if (!r || !vp.value) return
  if (r.lng != null && r.lat != null) {
    vp.value.focusPoint(r.lng, r.lat, 14)
    return
  }
  const clip = ((qResult.value && qResult.value.trackClips) || []).filter(function (c) { return c.objectId === r.id })[0]
  if (clip && clip.path.length) {
    const p = clip.path[0]
    vp.value.focusPoint(p[0], p[1], 14)
  }
}

function onPick(f) {
  if (!f || !qResult.value) return
  const row = qResult.value.objects.filter(function (o) { return o.id === f.id })[0]
  if (row) selectRow(row)
}

function fitActive() {
  if (!vp.value || !queryRegion.value) return
  const path = queryRegion.value.path
  if (!path || !path.length) return
  vp.value.fitBounds(pathBounds(path))
}

function focusVideo(v) {
  if (vp.value && v && v.lng != null) vp.value.focusPoint(v.lng, v.lat, 15)
}

function openSource(r) {
  srcRow.value = r
  sourceDlg.value = true
}

function openVideo(v) {
  videoRow.value = v
  videoDlg.value = true
}

// ---------------------------------------------------------------- 对比行为
function ensureMetric() {
  const list = compareMetricOptions.value
  const ok = list.filter(function (o) { return o.value === metricId.value })[0]
  if (!ok && list.length) metricId.value = list[0].value
}

function initCompareCenter() {
  const r = queryRegion.value
  if (!r) return
  const b = pathBounds(r.path)
  cmpCenter.value = [(b[0][0] + b[1][0]) / 2, (b[0][1] + b[1][1]) / 2]
  cmpZoom.value = 12
}

function fitCompare() {
  initCompareCenter()
  cmpFittedKey.value = regionSig(queryRegion.value)
}

function runCompare(silent) {
  if (!queryRegion.value) {
    ElMessage.warning('请先选择或绘制对比选区')
    return
  }
  if (periodA.value === periodB.value) {
    ElMessage.warning('基期 A 与对比期 B 不能是同一测次')
    return
  }
  ensureMetric()
  const res = compareRows(metricId.value, queryRegion.value, periodA.value, periodB.value)
  res.region = queryRegion.value
  cResult.value = res
  cSig.value = cSignature.value
  cSelectedId.value = ''
  cTab.value = 'diff'
  if (!silent) {
    ElMessage.success('对比完成：可比 ' + res.comparableCount + ' 个，不可比 ' + res.incomparableCount + ' 个')
  }
  if (cmpFittedKey.value !== regionSig(queryRegion.value)) {
    cmpFittedKey.value = regionSig(queryRegion.value)
    nextTick(function () { fitCompare() })
  }
}

function applyScale(payload) {
  if (!syncLock.value || !payload || !payload.center) return
  const lat = payload.center.lat
  const lng = payload.center.lng
  if (cmpCenter.value[0] === lat && cmpCenter.value[1] === lng && cmpZoom.value === payload.zoom) return
  cmpCenter.value = [lat, lng]
  cmpZoom.value = payload.zoom
}
function onScaleA(p) {
  lastScaleA.value = p
  applyScale(p)
}
function onScaleB(p) {
  lastScaleB.value = p
  applyScale(p)
}
function onComparePick(f) {
  cSelectedId.value = f ? f.id : ''
}
function selectCompareRow(r) {
  if (!r) return
  cSelectedId.value = r.id
  if (r.lng == null || r.lat == null) return
  if (vpA.value) vpA.value.focusPoint(r.lng, r.lat, 14)
  if (vpB.value) vpB.value.focusPoint(r.lng, r.lat, 14)
}
function toggleSync() {
  syncLock.value = !syncLock.value
  if (syncLock.value) {
    const p = lastScaleA.value || lastScaleB.value
    if (p && p.center) {
      cmpCenter.value = [p.center.lat, p.center.lng]
      cmpZoom.value = p.zoom
    }
    ElMessage.success('已锁定两期地图中心与缩放')
  } else {
    ElMessage.info('已解除同步：两期地图可独立平移与缩放')
  }
}

function setMode(m) {
  if (m === mode.value) return
  mode.value = m
  mapMode.value = 'select'
  if (m === 'compare') {
    ensureMetric()
    if (!cResult.value) runCompare(true)
    else if (cmpFittedKey.value !== regionSig(queryRegion.value)) nextTick(function () { fitCompare() })
  }
}

// ---------------------------------------------------------------- 导出与报告
function ensureExport() {
  if (!canExport.value) {
    ElMessage.warning('当前角色无导出权限：' + roleInfo.value.note)
    return false
  }
  return true
}
function ensureSave() {
  if (!canSave.value) {
    ElMessage.warning('当前角色无保存权限：' + roleInfo.value.note)
    return false
  }
  return true
}

function openQueryExport() {
  if (!qResult.value) {
    ElMessage.warning('请先执行查询')
    return
  }
  if (!ensureExport()) return
  const rows = queryExportRows({ theme: qResult.value.theme, region: qResult.value.region, from: qResult.value.from, to: qResult.value.to, result: qResult.value })
  if (qResult.value.videoRows && qResult.value.videoRows.length) {
    const vs = sourceOf('video')
    rows.push({ k: '视频来源版本', v: vs.name + ' ' + vs.version + '（' + qResult.value.videoRows.length + ' 个点位）' })
  }
  rows.push({ k: '数据版本', v: SPATIAL_DATA_VERSION + ' · ' + ECDIS_VERSION })
  rows.push({ k: '分析人', v: roleInfo.value.label })
  exportRows.value = rows
  exportTitle.value = '时空查询结果'
  exportDlg.value = true
}

function openCompareExport() {
  if (!cResult.value) {
    ElMessage.warning('请先执行对比')
    return
  }
  if (!ensureExport()) return
  const rows = compareExportRows({ metricId: cResult.value.metric.id, region: cResult.value.region, periodAId: cResult.value.periodA.id, periodBId: cResult.value.periodB.id, result: cResult.value })
  rows.push({ k: '数据版本', v: SPATIAL_DATA_VERSION + ' · ' + ECDIS_VERSION })
  rows.push({ k: '分析人', v: roleInfo.value.label })
  exportRows.value = rows
  exportTitle.value = '历年对比结果'
  exportDlg.value = true
}

function downloadExport() {
  if (!ensureExport()) return
  const text = exportRows.value.map(function (r) { return r.k + '：' + r.v }).join('\n')
  const blob = new Blob([text], { type: 'text/plain;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = (exportTitle.value || '导出') + '-' + fmtDate(NOW).split('/').join('') + '.txt'
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
  ElMessage.success('导出件已生成，包含查询条件、时间、坐标基准与来源版本')
}

function openReport() {
  if (!cResult.value) {
    ElMessage.warning('请先执行对比')
    return
  }
  const m = cMetric.value
  reportOpinion.value = ''
  reportSnapshot.value = {
    no: nextReportNo(),
    createdAt: fmtDateTime(NOW),
    savedAt: '',
    dataVersion: SPATIAL_DATA_VERSION + ' · ' + ECDIS_VERSION,
    metric: m,
    themeName: themeName(m.theme),
    region: cResult.value.region,
    periodA: cResult.value.periodA,
    periodB: cResult.value.periodB,
    rows: cResult.value.rows.slice(),
    added: cResult.value.added.slice(),
    removed: cResult.value.removed.slice(),
    outOfCoverage: cResult.value.outOfCoverage.slice(),
    checks: cResult.value.checks,
    coveragePct: cResult.value.coveragePct,
    comparableCount: cResult.value.comparableCount,
    incomparableCount: cResult.value.incomparableCount,
    missingCount: cResult.value.missingCount,
    metaRows: reportMetaRows(m.id, cResult.value.region, cResult.value.periodA.id, cResult.value.periodB.id),
    limits: REPORT_LIMITS.slice(),
    opinion: '',
    match: m ? m.match : '',
    srcA: m ? m.srcA : '',
    srcB: m ? m.srcB : '',
    datum: DATUM
  }
  reportDlg.value = true
}

function openSaved(s) {
  reportSnapshot.value = s
  reportOpinion.value = s.opinion || ''
  reportDlg.value = true
}

function saveReport() {
  if (!ensureSave()) return
  const s = reportSnapshot.value
  if (!s) return
  if (s.savedAt) {
    ElMessage.info('该报告已保存：' + s.no)
    return
  }
  s.opinion = reportOpinion.value
  s.savedAt = fmtDateTime(NOW)
  savedReports.value = [s].concat(savedReports.value)
  reportDlg.value = false
  ElMessage.success('已保存报告快照 ' + s.no + '（本次会话内存保留；源数据更新不改写）')
}

function exportReport() {
  const s = reportSnapshot.value
  if (!s) return
  if (!ensureExport()) return
  const rows = s.metaRows.filter(function (r) {
    // 选区、匹配方法、共同覆盖在下方用更完整的形式重写，避免报告出现重复项
    return r.k !== '选区' && r.k !== '匹配方法' && r.k !== '共同覆盖'
  })
  const reg = s.region
  if (reg) {
    const rb = pathBounds(reg.path)
    rows.push({ k: '选区图（范围几何）', v: reg.name + '；面积 ' + fmtArea(reg.area, 'm2') + '；顶点 ' + reg.path.length + '；四至 ' + rb[0][1].toFixed(4) + ',' + rb[0][0].toFixed(4) + ' ~ ' + rb[1][1].toFixed(4) + ',' + rb[1][0].toFixed(4) + '；坐标基准 ' + DATUM })
  }
  rows.push({ k: '匹配方法', v: s.match })
  rows.push({ k: '共同覆盖', v: COMMON_COVERAGE.name + '；面积 ' + fmtArea(commonArea.value, 'm2') + '，占选区 ' + s.coveragePct + '%；' + COMMON_COVERAGE.note })
  s.rows.forEach(function (r) {
    rows.push({
      k: '差异 · ' + r.code + ' ' + r.name,
      v: 'A ' + r.a.text + '；B ' + r.b.text + '；差值(B−A) ' + (r.verdict.code === 'ok' ? r.diffText : r.verdict.text) + '；结论 ' + r.verdict.text
    })
  })
  s.added.forEach(function (r) { rows.push({ k: '新增 · ' + r.code + ' ' + r.name, v: '仅 B 期 ' + r.b.text + '，不按 0 参与差值' }) })
  s.removed.forEach(function (r) { rows.push({ k: '撤除 · ' + r.code + ' ' + r.name, v: '仅 A 期 ' + r.a.text + '，不按 0 参与差值' }) })
  s.outOfCoverage.forEach(function (r) { rows.push({ k: '覆盖外 · ' + r.code + ' ' + r.name, v: '仅 ' + r.coverageText + '，不计算差值' }) })
  rows.push({ k: '限制说明', v: s.limits.join(' ') })
  rows.push({ k: '未匹配对象', v: '新增 ' + s.added.length + ' 个、撤除 ' + s.removed.length + ' 个、覆盖外 ' + s.outOfCoverage.length + ' 个（均不按 0 参与差值）' })
  rows.push({ k: '分析人意见', v: reportOpinion.value || '（未填写）' })
  rows.push({ k: '保存时间', v: s.savedAt || '未保存' })
  rows.push({ k: '数据版本', v: s.dataVersion })
  exportRows.value = rows
  exportTitle.value = '对比报告 ' + s.no
  exportDlg.value = true
}

const reportAreas = computed(function () {
  const reg = (reportSnapshot.value && reportSnapshot.value.region) || queryRegion.value
  if (!reg) return []
  return [
    { type: 'polygon', path: reg.path, color: '#e6a20b', fillOpacity: 0.08, dash: '6 4', label: '选区' },
    { type: 'polygon', path: COMMON_COVERAGE.path, color: '#006fff', fillOpacity: 0.05, dash: '4 4', label: '共同覆盖' }
  ]
})
const reportMarkers = computed(function () {
  const rows = (reportSnapshot.value && reportSnapshot.value.rows) || []
  return rows.filter(function (r) { return Number.isFinite(r.lng) && Number.isFinite(r.lat) }).map(function (r) {
    return {
      lng: r.lng, lat: r.lat, name: r.code, shape: 'circle',
      tone: r.verdict.code === 'ok' ? 'ok' : 'mute'
    }
  })
})
const isSaved = computed(function () { return !!(reportSnapshot.value && reportSnapshot.value.savedAt) })

// ---------------------------------------------------------------- 入口带入 / 联动
function applyRoute() {
  const q = route.query || {}
  const objCode = q.object ? String(q.object) : ''
  const segId = q.seg ? String(q.seg) : ''
  if (!objCode && !segId) return
  mode.value = 'query'
  if (segId) {
    let r = regionOf(segId) || regionOf('RG-' + segId)
    if (!r) {
      const seg = SEGMENTS.filter(function (s) { return s.id === segId || s.code === segId || s.name === segId })[0]
      if (seg) r = regionOf('RG-' + seg.id)
    }
    if (r) {
      activeRegion.value = r
      regionId.value = r.id
      rangeName.value = r.name
      regionMode.value = 'segment'
      mapMode.value = 'select'
    }
  }
  if (objCode) {
    const o = SPATIAL_OBJECTS.filter(function (x) { return x.code === objCode || x.id === objCode || x.name === objCode })[0]
    if (o) {
      presetCode.value = o.code
      // 未带航段时按对象所属航段回退，避免对象落在默认选区之外而查不到
      if (!segId && o.segId) {
        const ro = regionOf('RG-' + o.segId)
        if (ro) {
          activeRegion.value = ro
          regionId.value = ro.id
          rangeName.value = ro.name
          regionMode.value = 'segment'
          mapMode.value = 'select'
        }
      }
    }
  }
  entryTip.value = '已从综合信息可视化展示带入' + (objCode ? '对象 ' + objCode : '') + (segId ? (objCode ? '、' : '') + '航段 ' + segId : '') +
    '；已切换为时空查询并预填对象与航段，可按需调整条件后重新查询。'
}

watch(theme, function () {
  if (mode.value === 'compare') ensureMetric()
})
// 同一路由内 query 变化（如从页面2再次带入对象）也要重新预填
watch(function () { return route.query }, function () {
  applyRoute()
  nextTick(function () { runQuery(true) })
})
watch(hourTicks, function (list) {
  if (hourIdx.value > list.length - 1) hourIdx.value = Math.max(0, list.length - 1)
})

onMounted(function () {
  applyRoute()
  initCompareCenter()
  runQuery(true)
})
</script>

<style scoped>
.sp-page { overflow: hidden; }
.sp-page .vs-head h1 { font-size: 18px; }
.entry-tip { margin: 8px 16px 0; display: flex; align-items: center; gap: 8px; }
.entry-tip .txt { flex: 1; }
.link { background: none; border: 0; padding: 0; margin-right: 10px; color: #006fff; cursor: pointer; font-size: 12px; }
.link:hover { text-decoration: underline; }
.link:disabled { color: #b3bac5; cursor: not-allowed; text-decoration: none; }
.sp-body { flex: 1; min-height: 0; display: flex; gap: 10px; padding: 10px 16px 12px; }
.cond { width: 280px; flex: none; min-height: 0; display: flex; }
.cond-panel { flex: 1; min-height: 0; display: flex; flex-direction: column; }
.cond-panel .vs-panel-head { padding: 8px 12px; }
.cond-scroll { flex: 1; min-height: 0; overflow: auto; padding: 10px 12px 14px; }
.main { flex: 1; min-width: 0; min-height: 0; display: flex; flex-direction: column; gap: 10px; }
.sec { margin-bottom: 12px; }
.sec-t { font-size: 12px; font-weight: 600; color: #45505e; margin-bottom: 6px; }
.sec-t.period-b { margin-top: 8px; }
.w100 { width: 100%; }
.role-sel { width: 118px; margin-right: 6px; }
.mode-switch { display: inline-flex; border: 1px solid #c9d2de; border-radius: 4px; overflow: hidden; margin-right: 8px; }
.mode-switch button { background: #fff; border: 0; padding: 4px 10px; font-size: 12px; color: #45505e; cursor: pointer; }
.mode-switch button + button { border-left: 1px solid #c9d2de; }
.mode-switch button.on { background: #006fff; color: #fff; }
.draw-row { display: flex; gap: 4px; margin: 8px 0 4px; }
.draw-btn { flex: 1; border: 1px solid #c9d2de; background: #fff; border-radius: 3px; font-size: 12px; padding: 3px 0; color: #45505e; cursor: pointer; }
.draw-btn.on { border-color: #006fff; color: #006fff; background: #eef5ff; }
.draw-hint { line-height: 1.5; margin-top: 4px; font-size: 11px; }
.range-name { margin-top: 6px; }
.area-box { margin-top: 8px; padding: 7px 8px; background: #f6f8fb; border: 1px solid #e2e8f0; border-radius: 4px; line-height: 1.6; font-size: 12px; }
.time-sep { text-align: center; color: #8892a0; font-size: 11px; line-height: 18px; }
.status-group { display: grid; grid-template-columns: 1fr 1fr; margin-bottom: 6px; }
.status-group :deep(.el-checkbox) { margin-right: 0; height: 24px; }
.source-sel { margin-top: 2px; }
.track-row { display: flex; align-items: center; justify-content: space-between; margin-top: 8px; }
.cond-acts { display: flex; gap: 8px; margin: 14px 0 4px; }
.cond-acts .grow { flex: 1; }
.source-sec { border-top: 1px dashed #dfe5ee; padding-top: 10px; font-size: 11px; line-height: 1.6; }
.saved-box { margin-top: 10px; border-top: 1px dashed #dfe5ee; padding-top: 8px; }
.saved-item { display: block; text-align: left; margin: 2px 0; font-size: 11px; }
.map-stage { flex: 1; min-height: 220px; position: relative; overflow: hidden; padding: 0; }
.mv-wrap { position: absolute; inset: 0; }
.map-stage .mv-wrap :deep(.mv) { position: absolute; inset: 0; }
.map-chip { z-index: 700; max-width: 320px; padding: 6px 8px; background: rgba(255,255,255,0.94); border: 1px solid #dfe5ee; border-radius: 4px; font-size: 11px; line-height: 1.6; }
.chip-line { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.map-legend { z-index: 700; padding: 7px 9px; background: rgba(255,255,255,0.95); border: 1px solid #dfe5ee; border-radius: 4px; font-size: 11px; line-height: 1.7; max-width: 250px; }
.lg-t { font-weight: 600; color: #45505e; margin-bottom: 2px; }
.lg-row { display: flex; align-items: center; gap: 5px; }
.dot { display: inline-block; width: 8px; height: 8px; border-radius: 50%; margin-right: 3px; flex: none; }
.dot.dash { width: 14px; height: 0; border-top: 2px dashed #e6a20b; border-radius: 0; }
.dot.dash.blue { border-top-color: #006fff; }
.draw-tip { z-index: 700; padding: 5px 8px; background: #fff8e6; border: 1px solid #f0d28a; border-radius: 4px; font-size: 11px; color: #7a5b00; }
.dual { position: absolute; inset: 0; display: flex; gap: 8px; padding: 8px; }
.dual .cell { flex: 1; min-width: 0; position: relative; border: 1px solid #d8dee8; border-radius: 5px; overflow: hidden; }
.cell-map { position: absolute; inset: 0; }
.cell-map :deep(.mv) { position: absolute; inset: 0; }
.map-tag { position: absolute; left: 8px; top: 8px; z-index: 650; background: rgba(255,255,255,0.94); border: 1px solid #dfe5ee; border-radius: 3px; padding: 3px 7px; font-size: 11px; font-weight: 600; color: #34404e; }
.compare-legend { max-width: 270px; }
.sync-chip { z-index: 700; display: flex; align-items: center; gap: 4px; padding: 5px 8px; background: rgba(255,255,255,0.95); border: 1px solid #dfe5ee; border-radius: 4px; font-size: 11px; }
.res { flex: 0 1 auto; max-height: 46%; min-height: 0; display: flex; flex-direction: column; overflow: hidden; }
.res.collapsed { max-height: 40px; }
.res-head { display: flex; align-items: center; gap: 8px; padding: 7px 10px; border-bottom: 1px solid #e6ebf2; flex: none; }
.res-head .t { font-weight: 600; font-size: 13px; color: #34404e; }
.res-head .sp { flex: 1; }
.res-stat { font-size: 12px; color: #45505e; }
.res-body { flex: 1; min-height: 0; overflow: auto; padding: 6px 10px 10px; }
.rtab { background: none; border: 0; border-bottom: 2px solid transparent; padding: 3px 2px; margin-right: 6px; font-size: 12px; color: #5a6573; cursor: pointer; }
.rtab.on { color: #006fff; border-bottom-color: #006fff; font-weight: 600; }
.in-res { margin: 6px 0; }
.slider-box { margin-top: 10px; border-top: 1px dashed #dfe5ee; padding-top: 8px; }
.slider-head { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.slider-head .sp { flex: 1; }
.slider-box :deep(.el-slider) { margin: 2px 12px 0; }
.slider-box :deep(.el-slider__marks-text) { font-size: 10px; white-space: nowrap; color: #7b8594; }
.hour-state { display: flex; flex-wrap: wrap; gap: 12px; font-size: 12px; margin-top: 4px; }
.slider-empty { padding: 6px 0; }
.vs-slider-wrap { display: flex; justify-content: space-between; font-size: 11px; color: #8892a0; margin: 0 12px; }
.cmp-meta { display: flex; flex-wrap: wrap; gap: 4px 16px; font-size: 11px; color: #5a6573; padding: 4px 0 6px; }
.diff-dir { font-size: 11px; margin: 4px 0 8px; }
.unmatched { margin-top: 10px; }
.trend-head { display: flex; flex-wrap: wrap; gap: 4px 14px; font-size: 12px; padding: 4px 0; }
.trend-note { margin-top: 4px; }
.check-list { display: flex; flex-direction: column; gap: 6px; padding: 4px 0 8px; }
.vs-check { display: flex; align-items: flex-start; gap: 10px; font-size: 12px; border-bottom: 1px dashed #e8edf4; padding-bottom: 5px; }
.vs-check .nm { flex: none; min-width: 148px; font-weight: 600; color: #3d4856; }
.vs-check .std { flex: 1; color: #5a6573; line-height: 1.5; }
.exp-head { margin-bottom: 6px; }
.exp-list { max-height: 52vh; overflow: auto; }
.exp-k { width: 150px; color: #5a6573; background: #f7f9fc; }
.attr-table { margin-top: 8px; }
.rep-body { max-height: 70vh; overflow: auto; padding-right: 4px; }
.rep-head { display: flex; align-items: center; gap: 8px; margin-bottom: 6px; }
.rep-sec { margin-top: 12px; }
.rep-t { font-size: 13px; font-weight: 600; color: #34404e; margin-bottom: 4px; }
.rep-checks { display: flex; flex-wrap: wrap; gap: 5px; margin-top: 5px; }
.rep-line { font-size: 12px; margin: 3px 0; display: flex; align-items: center; gap: 6px; }
.rep-limits { margin: 0; padding-left: 18px; font-size: 12px; line-height: 1.7; color: #4c5765; }
.foot-note { margin: 0 8px; }
.vs-source { margin: 6px 0; }
.cov-table { margin-bottom: 8px; }
</style>