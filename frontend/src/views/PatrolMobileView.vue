<template>
  <div class="pm-page">
    <!-- 左：演示机身（375 × 812，按规格画布渲染） -->
    <div class="pm-stage">
      <div class="pm-device">
        <div class="pm-notch"></div>
        <div class="pm-screen">
          <div class="pm-status">
            <span>10:05</span>
            <span class="r"><span>5G</span><span>▮▮▮</span><span>82%</span></span>
          </div>

          <!-- 离线状态条：离线 · 待传 N 项，可点进同步中心 -->
          <div v-if="!net.online" class="pm-offline" @click="go('sync')">
            <span>离线 · 待传 <b>{{ net.pending }}</b> 项</span>
            <span class="lnk">[ 同步 ]</span>
          </div>

          <!-- 顶部导航：返回 + 标题 + 层级路径；返回保留原任务 / 筛选 / 地图中心 -->
          <div class="pm-nav">
            <div class="pm-back" :class="{ off: !canBack }" @click="back">‹</div>
            <div class="pm-nav-main">
              <div class="pm-nav-title">{{ page.title }}</div>
              <div class="pm-nav-layer">智能巡查 › {{ tabLabel(page.tab) }} › {{ page.title }}</div>
            </div>
            <div class="pm-nav-right" @click="onMore"><el-icon><MoreFilled /></el-icon></div>
          </div>

          <div class="pm-body" :class="{ dark: darkScreens.indexOf(screen) >= 0 }">
            <!-- ============================================================ 1 任务收件箱 -->
            <template v-if="screen === 'task'">
              <div class="pm-hero">
                <div class="t"><span>分配给我</span><span class="pm-chip ghost">外业巡查人员</span></div>
                <div class="s">今天 12-02 · 最近同步 {{ net.lastSync }} · 任务按状态分组建卡</div>
                <div class="pm-hero-grid">
                  <div>待签收<b>{{ taskCount('pending') }} 条</b></div>
                  <div>进行中<b>{{ taskCount('doing') }} 条</b></div>
                  <div>待反馈<b>{{ taskCount('feedback') }} 条</b></div>
                  <div>同步队列<b>{{ net.pending }} 项</b></div>
                </div>
              </div>

              <div class="pm-seg">
                <div v-for="t in M_TASK_TABS" :key="t.key" :class="{ on: taskTab === t.key }" @click="taskTab = t.key">
                  {{ t.label }}<span class="pm-chip ghost" style="height: 16px; padding: 0 5px">{{ taskCount(t.key) }}</span>
                </div>
              </div>

              <div v-if="!taskList.length" class="pm-note info">当前状态下没有任务；切换上方状态页签或到「消息」查看新指派。</div>

              <div v-for="t in taskList" :key="t.id" class="pm-card">
                <div class="pm-card-title">
                  <span>{{ t.name }}</span>
                  <span class="pm-chip" :class="syncTone(t.sync)">{{ t.sync }}</span>
                </div>
                <div class="pm-row"><span class="k">任务号</span><span class="v pm-mono">{{ t.id }}</span></div>
                <div class="pm-row"><span class="k">航段</span><span class="v">{{ t.seg }}</span></div>
                <div class="pm-row"><span class="k">起止</span><span class="v">{{ t.time }}</span></div>
                <div class="pm-row"><span class="k">负责人</span><span class="v">{{ t.owner }}</span></div>
                <div class="pm-row"><span class="k">路线版本</span><span class="v">{{ t.routeVersion }}</span></div>
                <div class="pm-tag-row">
                  <span class="pm-chip">检查项 {{ t.items }}</span>
                  <span class="pm-chip">设备 {{ t.device }}</span>
                  <span class="pm-chip">附件 {{ t.files }}</span>
                  <span v-if="t.changed" class="pm-chip warn">版本变更 v2</span>
                </div>

                <!-- 变更卡：版本变更须先确认再执行 -->
                <div v-if="t.change && t.state === 'pending' && !t.change.acked" class="pm-note info" style="margin: 8px 0 0">
                  <div class="pm-strong" style="margin-bottom: 4px">变更卡 · 路线版本 {{ t.change.version }}</div>
                  <div class="pm-row"><span class="k">生效时间</span><span class="v">{{ t.change.effective }}</span></div>
                  <div class="pm-row"><span class="k">时段</span><span class="v">{{ t.change.oldTime }} → {{ t.change.newTime }}</span></div>
                  <div class="pm-row"><span class="k">路线</span><span class="v">{{ t.change.newRoute }}</span></div>
                  <div class="pm-row"><span class="k">检查项</span><span class="v">{{ t.change.itemDelta }}</span></div>
                  <div style="display: flex; gap: 6px; margin-top: 6px">
                    <button class="pm-btn small ghost" @click="ackChange(t)">确认新版本</button>
                    <button class="pm-btn small" @click="toast('差异对比：v1 → v2，K9+500 绕行浅点，检查项 5 → 6')">查看差异</button>
                  </div>
                </div>

                <div style="display: flex; gap: 6px; margin-top: 9px">
                  <button v-if="t.state === 'pending'" class="pm-btn primary" style="height: 44px" @click="signTask(t)">签收任务</button>
                  <button v-if="t.state === 'pending'" class="pm-btn" style="height: 44px" @click="go('detail')">任务详情</button>
                  <button v-if="t.state === 'doing'" class="pm-btn primary" style="height: 44px" @click="go('patrol')">继续执行</button>
                  <button v-if="t.state === 'doing'" class="pm-btn" style="height: 44px" @click="go('detail')">执行反馈</button>
                  <button v-if="t.state === 'feedback'" class="pm-btn primary" style="height: 44px" @click="go('detail')">补充反馈</button>
                  <button v-if="t.state === 'done'" class="pm-btn ghost" style="height: 44px" @click="go('detail')">查看记录</button>
                </div>
              </div>

              <div class="pm-note">
                状态机：待签收 → 进行中 → 待反馈 → 已完成（以任务系统完成回执为准）。任务撤回后不得继续执行，已采集材料保留不删。
              </div>
            </template>

            <!-- ============================================================ 2 现场巡查打卡与轨迹 -->
            <template v-else-if="screen === 'patrol'">
              <div class="pm-card" style="margin-bottom: 8px">
                <div class="pm-card-title">
                  <span>{{ M_TRACK.seg }}</span>
                  <span class="pm-chip ok dot">{{ M_TRACK.gps }}</span>
                </div>
                <div class="pm-row"><span class="k">当班</span><span class="v">{{ M_TRACK.shift }}</span></div>
                <div class="pm-row"><span class="k">路线版本</span><span class="v">{{ M_TRACK.routeVersion }} · 计划虚线 / 实际实线</span></div>
                <div class="pm-row"><span class="k">定位</span><span class="v">{{ M_TRACK.gpsTip }}</span></div>
              </div>

              <div class="pm-map full">
                <svg viewBox="0 0 360 300" preserveAspectRatio="xMidYMid meet">
                  <defs>
                    <pattern id="pmGrid" width="20" height="20" patternUnits="userSpaceOnUse">
                      <path d="M20 0H0V20" fill="none" stroke="#cfdeee" stroke-width="0.5" opacity="0.55" />
                    </pattern>
                  </defs>
                  <rect x="0" y="0" width="360" height="300" fill="url(#pmGrid)" />
                  <path d="M0 96 C 90 78, 190 120, 360 86" fill="none" stroke="#bcd6ea" stroke-width="10" opacity="0.55" />
                  <path d="M0 214 C 110 196, 220 236, 360 206" fill="none" stroke="#bcd6ea" stroke-width="8" opacity="0.45" />
                  <path :d="M_TRACK.plan" fill="none" stroke="#7d8ea3" stroke-width="2" stroke-dasharray="6 5" />
                  <path :d="M_TRACK.actual" fill="none" stroke="#006fff" stroke-width="2.6" stroke-linecap="round" />
                  <g v-for="c in M_TRACK.checkpoints" :key="c.no">
                    <circle :cx="c.x" :cy="c.y" :r="c.done ? 9 : 8" :fill="c.done ? '#01b27b' : '#fff'" :stroke="c.done ? '#fff' : '#006fff'" stroke-width="2" />
                    <text :x="c.x" :y="c.y + 3.4" text-anchor="middle" font-size="9" font-weight="700" :fill="c.done ? '#fff' : '#006fff'">{{ c.no }}</text>
                    <text :x="c.x + 11" :y="c.y - 7" font-size="9" fill="#33475f">{{ c.name }}</text>
                    <text :x="c.x + 11" :y="c.y + 5" font-size="8" fill="#8a99ad">{{ c.at }} {{ c.acc }}</text>
                  </g>
                  <g>
                    <circle :cx="M_TRACK.deviation.x" :cy="M_TRACK.deviation.y" r="5" fill="#e04a4a" />
                    <line :x1="M_TRACK.deviation.x" :y1="M_TRACK.deviation.y" :x2="M_TRACK.deviation.x + 34" :y2="M_TRACK.deviation.y - 16" stroke="#e04a4a" stroke-width="1" />
                    <text :x="M_TRACK.deviation.x + 36" :y="M_TRACK.deviation.y - 16" font-size="9" fill="#c0392b">{{ M_TRACK.deviation.text }}</text>
                  </g>
                  <g v-for="(g, i) in M_TRACK.lowAccuracy" :key="i">
                    <rect :x="g.x" :y="g.y" :width="g.w" height="12" fill="#fff" stroke="#f0a020" stroke-dasharray="3 3" rx="3" />
                    <text :x="g.x + g.w / 2" :y="g.y + 26" text-anchor="middle" font-size="8" fill="#a06a00">{{ g.text }}</text>
                  </g>
                  <circle cx="24" cy="268" r="6" fill="#006fff" stroke="#fff" stroke-width="2" />
                  <text x="34" y="272" font-size="9" fill="#1845a0">当前位置</text>
                </svg>
                <div class="pm-map-tag">计划 v1 · 采样 5s</div>
                <div class="pm-map-legend">
                  <span><i class="pm-keyline"></i>计划路线</span>
                  <span><i class="pm-keyline solid"></i>实际轨迹</span>
                  <span><i style="background: #01b27b"></i>已检点</span>
                  <span><i style="background: #e04a4a"></i>偏航</span>
                </div>
              </div>

              <div class="pm-card" style="margin-top: 8px">
                <div class="pm-card-title">
                  <span>巡查状态</span>
                  <span class="pm-chip blue">已检 {{ M_TRACK.next.done }} / {{ M_TRACK.next.total }}</span>
                </div>
                <div class="pm-row"><span class="k">下一检查点</span><span class="v">④ {{ M_TRACK.next.name }} · 距离 {{ M_TRACK.next.distance }}</span></div>
                <div class="pm-row"><span class="k">已检 / 应检</span><span class="v">{{ M_TRACK.next.done }} / {{ M_TRACK.next.total }}（60%）</span></div>
                <div class="pm-bar"><i style="width: 60%"></i></div>
                <div style="display: flex; gap: 6px; margin-top: 9px">
                  <button class="pm-btn" @click="toast('已暂停轨迹采集：暂停期间不生成轨迹点，恢复后继续按 5s 采样')">暂停采集</button>
                  <button class="pm-btn primary" @click="finishSheet = !finishSheet">{{ finishSheet ? '收起核对' : '结束巡查' }}</button>
                </div>
              </div>

              <!-- 到点提示卡 -->
              <div v-if="arriveCard" class="pm-card">
                <div class="pm-card-title">
                  <span>到点提示 · {{ M_TRACK.arrive.name }}</span>
                  <span class="pm-chip warn">重复到点</span>
                </div>
                <div class="pm-row"><span class="k">实际时间</span><span class="v">{{ M_TRACK.arrive.time }}</span></div>
                <div class="pm-row"><span class="k">定位精度</span><span class="v">{{ M_TRACK.arrive.acc }}</span></div>
                <div class="pm-note" style="margin: 6px 0">该点 {{ M_TRACK.arrive.lastAt }} 已检查过。重复到点先展示原记录，确认后才覆盖本次结果。</div>
                <div class="pm-label">检查结果<span class="req">*</span></div>
                <div class="pm-radio-row">
                  <div class="pm-radio" :class="{ on: checkResult === 'ok' }" @click="checkResult = 'ok'">正常</div>
                  <div class="pm-radio" :class="{ on: checkResult === 'bad' }" @click="checkResult = 'bad'">异常（转事件上报）</div>
                </div>
                <div style="display: flex; gap: 6px; margin-top: 8px">
                  <button class="pm-btn small" @click="toast('原记录（只读）：11-30 10:12 检查结果正常，备注「灯浮位置与标志清晰」')">查看原记录</button>
                  <button class="pm-btn small primary" @click="submitCheck">记录本次结果</button>
                </div>
              </div>

              <div class="pm-note">
                低精度提示：14:02 一段轨迹精度 ±28m（桥墩遮挡），该段已留断口，不计入有效轨迹长度；补录点单独标注来源。
              </div>

              <!-- 结束核对页 -->
              <div v-if="finishSheet" class="pm-card">
                <div class="pm-card-title"><span>结束巡查 · 核对</span><span class="pm-chip warn">待上传 6 项</span></div>
                <div class="pm-row"><span class="k">巡查时长</span><span class="v">{{ M_TRACK.finish.duration }}</span></div>
                <div class="pm-row"><span class="k">有效轨迹</span><span class="v">{{ M_TRACK.finish.validTrack }}</span></div>
                <div class="pm-row"><span class="k">已检 / 应检</span><span class="v">{{ M_TRACK.finish.checked }}</span></div>
                <div class="pm-divider"></div>
                <div class="pm-label">漏检点及原因<span class="req">*</span></div>
                <div v-for="m in M_TRACK.finish.missing" :key="m.no" style="margin-bottom: 6px">
                  <div class="pm-sub">④ {{ m.no }} {{ m.name }}</div>
                  <input v-model="missingReason[m.no]" class="pm-input" placeholder="请填写漏检原因（提交前必填）" />
                </div>
                <div class="pm-divider"></div>
                <div class="pm-label">待上传项</div>
                <div class="pm-tag-row" style="margin-bottom: 8px">
                  <span v-for="p in M_TRACK.finish.pending" :key="p.name" class="pm-chip warn">{{ p.name }} · {{ p.state }}</span>
                </div>
                <div class="pm-label">时间轴回看</div>
                <div class="pm-timeline" style="margin-bottom: 8px">
                  <div class="pm-timeline-item done"><div>09:01 开始巡查，计划路线 v1</div><div class="at">采集时间 09:01:12</div></div>
                  <div class="pm-timeline-item done"><div>10:41 到达 3# 检查点并录入结果</div><div class="at">采集时间 10:41:12</div></div>
                  <div class="pm-timeline-item"><div>12:40 结束巡查（待确认保存）</div><div class="at">平台接收时间 —</div></div>
                </div>
                <button class="pm-btn primary block" style="height: 48px" @click="saveLocalRecord">确认保存本地记录</button>
                <div class="pm-sub" style="margin-top: 6px">保存后状态为「待传」，联网自动同步；同步结果以服务端回执为准。</div>
              </div>

              <div class="pm-note info">
                轨迹点必带：任务号 · 人员 · 位置 · 坐标基准 · 采集时间 · 定位精度。轨迹 / 补录 / 更正三类来源分别保留，并按 5.2.1.8.3 回传管理端。
              </div>
            </template>

            <!-- ============================================================ 3 现场事件上报 -->
            <template v-else-if="screen === 'event'">
              <div class="pm-seg">
                <div :class="{ on: eventTab === 'form' }" @click="eventTab = 'form'">现场上报</div>
                <div :class="{ on: eventTab === 'ledger' }" @click="eventTab = 'ledger'">上报台账</div>
              </div>

              <template v-if="eventTab === 'form'">
                <div class="pm-hero">
                  <div class="t"><span>现场事件上报</span><span class="pm-chip ghost">草稿</span></div>
                  <div class="s">{{ M_EVENT_FORM.taskName }}<br />采集时间 {{ M_EVENT_FORM.collectAt }}</div>
                </div>

                <div class="pm-map mid">
                  <svg viewBox="0 0 360 300" preserveAspectRatio="xMidYMid meet">
                    <rect width="360" height="300" fill="#e8f0fa" />
                    <path d="M0 210 C 100 188, 230 226, 360 196" fill="none" stroke="#bcd6ea" stroke-width="12" opacity="0.6" />
                    <path d="M40 260 L 120 200 L 200 168 L 286 118" fill="none" stroke="#7d8ea3" stroke-width="2" stroke-dasharray="6 5" />
                    <circle cx="200" cy="168" r="34" fill="rgba(0,111,255,.10)" stroke="#006fff" stroke-dasharray="4 4" />
                    <circle cx="200" cy="168" r="5" fill="#006fff" stroke="#fff" stroke-width="2" />
                    <text x="212" y="164" font-size="9" fill="#0b3a78">发现点</text>
                    <text x="212" y="176" font-size="8" fill="#8a99ad">精度 8m</text>
                    <text x="18" y="288" font-size="8" fill="#8a99ad">K9+200 附近 · 东口航段</text>
                  </svg>
                  <div class="pm-map-tag">定位精度 8m</div>
                </div>

                <div class="pm-card" style="margin-top: 8px">
                  <div class="pm-card-title"><span>位置校核</span><span class="pm-chip ok">保留原定位</span></div>
                  <div class="pm-row"><span class="k">采集坐标</span><span class="v pm-mono">{{ M_EVENT_FORM.location }}</span></div>
                  <div class="pm-row"><span class="k">精度</span><span class="v">{{ M_EVENT_FORM.acc }}</span></div>
                  <div style="display: flex; gap: 6px; margin-top: 6px">
                    <button class="pm-btn small" @click="correcting = !correcting">修正位置</button>
                    <button class="pm-btn small ghost" @click="toast('已重新取点：110.4131, 20.0908（精度 6m）')">重新定位</button>
                  </div>
                  <div v-if="correcting" style="margin-top: 7px">
                    <input v-model="correctReason" class="pm-input" placeholder="修正原因（必填，保留原定位与新定位）" />
                    <div class="pm-sub" style="margin-top: 4px">修正后仍保留原始定位与修正原因，提交时一并回传。</div>
                  </div>
                </div>

                <div class="pm-card">
                  <div class="pm-form-item">
                    <div class="pm-label">关联对象<span class="req">*</span><span class="hint">自动匹配本任务对象</span></div>
                    <select v-model="evObject" class="pm-input">
                      <option v-for="o in M_EVENT_FORM.objects" :key="o.value" :value="o.value">{{ o.label }}（{{ o.type }}）</option>
                    </select>
                  </div>
                  <div class="pm-form-item">
                    <div class="pm-label">问题类别<span class="req">*</span></div>
                    <div class="pm-radio-row">
                      <div v-for="c in M_EVENT_FORM.categories" :key="c.value" class="pm-radio" :class="{ on: evCategory === c.value }" @click="evCategory = c.value">{{ c.label }}</div>
                    </div>
                  </div>
                  <div class="pm-form-item">
                    <div class="pm-label">现场描述<span class="req">*</span><span class="hint">支持语音录入</span></div>
                    <div class="pm-input-wrap">
                      <textarea v-model="evDesc" class="pm-textarea" style="padding-right: 44px"></textarea>
                      <div class="pm-mic" title="语音录入" @click="go('voice')"><el-icon><Microphone /></el-icon></div>
                    </div>
                  </div>
                  <div class="pm-form-item">
                    <div class="pm-label">影响范围<span class="req">*</span></div>
                    <div class="pm-radio-row">
                      <div v-for="s in M_EVENT_FORM.scopes" :key="s" class="pm-radio" :class="{ on: evScope === s }" @click="evScope = s">{{ s }}</div>
                    </div>
                  </div>
                  <div class="pm-form-item">
                    <div class="pm-label">已采取措施</div>
                    <input v-model="evMeasures" class="pm-input" />
                  </div>
                  <div class="pm-form-item" style="margin-bottom: 2px">
                    <div class="pm-label">照片 / 视频<span class="hint">已拍 3 张 · 本地已保存</span></div>
                    <div class="pm-thumbs">
                      <div v-for="m in M_EVENT_FORM.media" :key="m.name" class="pm-thumb">
                        <span>IMG</span>
                        <span>{{ m.name.replace('.jpg', '') }}</span>
                        <span>{{ m.size }}</span>
                      </div>
                      <div class="pm-thumb add" @click="toast('调用相机 / 相册（演示不采集真实影像）')">＋</div>
                    </div>
                  </div>
                </div>

                <div class="pm-note">
                  提交后生成采集编号（CL-…），服务端回写事件号（EV-…）；补证 / 退回 / 销号沿用原事件号，不重复派单。
                </div>
              </template>

              <template v-else>
                <div class="pm-pills">
                  <div class="pm-pill" :class="{ on: evLedgerTab === 'all' }" @click="evLedgerTab = 'all'">全部 <span class="n">{{ M_EVENTS.length }}</span></div>
                  <div class="pm-pill" :class="{ on: evLedgerTab === 'draft' }" @click="evLedgerTab = 'draft'">草稿 {{ evCount('draft') }}</div>
                  <div class="pm-pill" :class="{ on: evLedgerTab === 'pending' }" @click="evLedgerTab = 'pending'">待同步 {{ evCount('pending') }}</div>
                  <div class="pm-pill" :class="{ on: evLedgerTab === 'reported' }" @click="evLedgerTab = 'reported'">已上报 {{ evCount('reported') }}</div>
                </div>
                <div v-for="e in evLedgerList" :key="e.no" class="pm-card selectable" @click="go('classify')">
                  <div class="pm-card-title">
                    <span>{{ e.title }}</span>
                    <span class="pm-chip" :class="e.state === 'draft' ? 'ghost' : e.state === 'pending' ? 'warn' : 'blue'">{{ e.state === 'draft' ? '草稿' : e.state === 'pending' ? '待同步' : '已上报' }}</span>
                  </div>
                  <div class="pm-row"><span class="k">事件号</span><span class="v pm-mono">{{ e.no }}</span></div>
                  <div class="pm-row"><span class="k">采集时间</span><span class="v">{{ e.at }}</span></div>
                  <div class="pm-row"><span class="k">办理状态</span><span class="v">{{ e.deal }}</span></div>
                </div>
                <div class="pm-note info">台账按任务 / 时段 / 事件号查找；点任意一条可查看分类与流转结果。</div>
              </template>
            </template>

            <!-- ============================================================ 4 分类与流转结果 -->
            <template v-else-if="screen === 'classify'">
              <div class="pm-hero">
                <div class="t"><span>{{ M_CLASSIFY.title }}</span><span class="pm-chip warn">{{ M_CLASSIFY.level }}</span></div>
                <div class="s">事件号 {{ M_CLASSIFY.eventNo }} · 采集编号 {{ M_CLASSIFY.collectNo }}</div>
                <div class="pm-hero-grid">
                  <div>类别<b>{{ M_CLASSIFY.category }}</b></div>
                  <div>响应等级<b>{{ M_CLASSIFY.response }}</b></div>
                  <div>责任单位<b>{{ M_CLASSIFY.unit }}</b></div>
                  <div>处置流程<b>{{ M_CLASSIFY.flow }}</b></div>
                </div>
              </div>

              <div class="pm-card">
                <div class="pm-card-title"><span>判定依据</span><span class="pm-chip ghost">{{ M_CLASSIFY.rule }}</span></div>
                <div v-for="b in M_CLASSIFY.basis" :key="b.k" class="pm-row"><span class="k">{{ b.k }}</span><span class="v">{{ b.v }}</span></div>
                <div class="pm-note" style="margin-bottom: 0">保留三方数据：上报内容（现场）· 系统判定（规则）· 核定结果（人工），互不覆盖。</div>
              </div>

              <div class="pm-card">
                <div class="pm-card-title"><span>待人工核定</span><span class="pm-chip bad">冲突 {{ M_CLASSIFY.conflicts.length }} 项</span></div>
                <div v-for="c in M_CLASSIFY.conflicts" :key="c.field" class="pm-card" style="box-shadow: none; border: 1px solid #e9eff7; margin-bottom: 8px">
                  <div class="pm-strong" style="font-size: 12.5px; margin-bottom: 4px">冲突字段：{{ c.field }}</div>
                  <div class="pm-sub">补充事实：{{ c.fact }}</div>
                  <div class="pm-radio-row" style="margin-top: 6px">
                    <div v-for="cd in c.candidates" :key="cd" class="pm-radio" :class="{ on: resolved[c.field] === cd }" @click="resolved[c.field] = cd">{{ cd }}</div>
                  </div>
                </div>
                <button class="pm-btn primary block" style="height: 44px" @click="confirmResolve">选择归属并核定</button>
                <div class="pm-sub" style="margin-top: 6px">核定前不派单；核定结果与操作人、时间、原因一并留痕。</div>
              </div>

              <div class="pm-card">
                <div class="pm-card-title"><span>已匹配（待接收）</span><span class="pm-chip blue">{{ M_CLASSIFY.matched.state }}</span></div>
                <div class="pm-row"><span class="k">工单号</span><span class="v pm-mono">{{ M_CLASSIFY.matched.order }}</span></div>
                <div class="pm-row"><span class="k">承接单位</span><span class="v">{{ M_CLASSIFY.matched.unit }}</span></div>
                <div class="pm-row"><span class="k">匹配时间</span><span class="v">{{ M_CLASSIFY.matched.at }}</span></div>
                <button class="pm-btn small ghost" style="margin-top: 6px" @click="orderOpen = !orderOpen">{{ orderOpen ? '收起办理时间线' : '进入办理时间线' }}</button>
                <div v-if="orderOpen" class="pm-timeline" style="margin-top: 8px">
                  <div v-for="(t, i) in M_CLASSIFY.timeline" :key="i" class="pm-timeline-item" :class="{ done: i === 0 }">
                    <div>{{ t.text }}</div>
                    <div class="at">{{ t.at }} · {{ t.who }}</div>
                  </div>
                </div>
              </div>

              <div class="pm-note info">{{ M_CLASSIFY.pending }}</div>
            </template>
            <!-- ============================================================ 5 任务详情与执行反馈 -->
            <template v-else-if="screen === 'detail'">
              <div class="pm-hero">
                <div class="t"><span>{{ M_TASK_DETAIL.name }}</span><span class="pm-chip warn">待反馈</span></div>
                <div class="s">{{ M_TASK_DETAIL.id }} · {{ M_TASK_DETAIL.seg }}<br />{{ M_TASK_DETAIL.owner }} / {{ M_TASK_DETAIL.team }} · {{ M_TASK_DETAIL.device }}</div>
                <div class="pm-hero-grid">
                  <div>检查项<b>{{ checkState.length }} 项</b></div>
                  <div>实际起止<b>09:01 ~ 12:40</b></div>
                  <div>轨迹段<b>{{ M_TASK_DETAIL.trackSegments }}</b></div>
                  <div>关联事件<b>{{ M_TASK_DETAIL.events }}</b></div>
                </div>
              </div>

              <div class="pm-card">
                <div class="pm-card-title"><span>检查项逐条结果</span><span class="pm-chip ghost">✔ 正常 / ✘ 异常</span></div>
                <div v-for="c in checkState" :key="c.no" class="pm-check-row">
                  <div class="pm-card-title" style="margin-bottom: 3px">
                    <span style="font-size: 12.5px">④ {{ c.no }} {{ c.name }}</span>
                    <span style="display: flex; gap: 4px">
                      <span class="pm-chip ok" :class="{ ghost: c.result !== 'ok' }" @click="c.result = 'ok'">✔</span>
                      <span class="pm-chip bad" :class="{ ghost: c.result !== 'bad' }" @click="c.result = 'bad'">✘</span>
                    </span>
                  </div>
                  <div class="pm-sub">{{ c.note }}</div>
                </div>
                <div class="pm-note" style="margin-bottom: 6px">异常项须填写原因并附现场证据；只读项（已提交 / 已销号）不可再改。</div>
                <button class="pm-btn primary block" style="height: 48px" @click="submitFeedback">提交执行反馈</button>
              </div>

              <div class="pm-card">
                <div class="pm-card-title"><span>执行反馈</span><span class="pm-chip" :class="M_TASK_DETAIL.feedback.peer === '待回执' ? 'warn' : 'bad'">{{ M_TASK_DETAIL.feedback.peer }}</span></div>
                <div class="pm-row"><span class="k">反馈编号</span><span class="v pm-mono">{{ M_TASK_DETAIL.feedback.no }}</span></div>
                <div class="pm-row"><span class="k">提交时间</span><span class="v">{{ M_TASK_DETAIL.feedback.sentAt }}</span></div>
                <div class="pm-row"><span class="k">对方状态</span><span class="v">{{ M_TASK_DETAIL.feedback.peer }}（以管理端回执为准）</span></div>
                <div class="pm-note" style="margin-bottom: 0">退回示例：RW-20261201-006 的 FB-0021 因「3# 检查项缺少现场照片」被退回，补证沿用原反馈编号。</div>
              </div>

              <div class="pm-card">
                <div class="pm-card-title"><span>任务时间轴</span><span class="pm-chip ghost">留痕</span></div>
                <div class="pm-timeline">
                  <div v-for="(t, i) in M_TASK_DETAIL.timeline" :key="i" class="pm-timeline-item" :class="{ done: i < 5 }">
                    <div>{{ t.text }}</div>
                    <div class="at">{{ t.at }} · {{ t.who }}</div>
                  </div>
                </div>
              </div>
            </template>

            <!-- ============================================================ 6 附近设施多维检索 -->
            <template v-else-if="screen === 'nearby'">
              <div class="pm-searchbar">
                <input v-model="nearKw" class="pm-input" placeholder="搜索设施名称 / 编号" />
                <div class="pm-mic" style="position: static" title="语音搜索" @click="go('voice')"><el-icon><Microphone /></el-icon></div>
              </div>

              <div class="pm-map full">
                <svg viewBox="0 0 360 300" preserveAspectRatio="xMidYMid meet">
                  <rect width="360" height="300" fill="#e8f0fa" />
                  <path d="M0 86 C 100 66, 220 108, 360 74" fill="none" stroke="#cfe1f2" stroke-width="14" />
                  <path d="M20 286 L 96 226 L 168 192 L 240 150 L 320 104" fill="none" stroke="#9fb4c9" stroke-width="2" stroke-dasharray="6 5" />
                  <circle :cx="M_NEARBY.circle.x" :cy="M_NEARBY.circle.y" :r="M_NEARBY.circle.r" fill="rgba(0,111,255,.07)" stroke="#006fff" stroke-dasharray="5 5" />
                  <circle :cx="M_NEARBY.center.x" :cy="M_NEARBY.center.y" r="14" fill="rgba(0,111,255,.14)" />
                  <circle :cx="M_NEARBY.center.x" :cy="M_NEARBY.center.y" r="6" fill="#006fff" stroke="#fff" stroke-width="2" />
                  <text :x="M_NEARBY.center.x + 12" :y="M_NEARBY.center.y + 18" font-size="8.5" fill="#0b3a78">当前位置 · 精度 6m</text>
                  <g v-for="it in nearbyItems" :key="it.id" @click="pickNear(it)">
                    <circle :cx="it.x" :cy="it.y" :r="nearSel === it.id ? 12 : 8" :fill="nearSel === it.id ? '#006fff' : '#fff'" :stroke="nearSel === it.id ? '#fff' : '#006fff'" stroke-width="2" />
                    <text :x="it.x" :y="it.y + 3" text-anchor="middle" font-size="9" :fill="nearSel === it.id ? '#fff' : '#006fff'">{{ it.cat === '航标' ? '⚑' : it.cat === '水深点' ? '●' : it.cat === '站点' ? '▲' : '!' }}</text>
                    <text :x="it.x + 12" :y="it.y + 4" font-size="8" fill="#33475f">{{ it.dist }}</text>
                  </g>
                  <text x="14" y="20" font-size="9" fill="#5b7692">检索范围 500m · 虚线圈内</text>
                </svg>
                <div class="pm-map-btn" @click="searchArea">搜索此区域</div>
                <div class="pm-map-tag">离线资料 {{ M_NEARBY.packAt }}</div>
                <div class="pm-map-legend">
                  <span v-for="l in M_NEARBY.legend" :key="l.label">{{ l.mark }} {{ l.label }}</span>
                </div>
              </div>

              <div class="pm-card">
                <div class="pm-card-title"><span>按距离排序</span><span class="pm-chip ghost">命中 {{ nearbyItems.length }} 个</span></div>
                <div class="pm-pills" style="margin-bottom: 6px">
                  <div v-for="t in M_NEARBY.types" :key="t" class="pm-pill" :class="{ on: nearType === t }" @click="nearType = t">{{ t }}</div>
                </div>
                <div class="pm-pills" style="margin-bottom: 2px">
                  <div v-for="r in [200, 500, 1000]" :key="r" class="pm-pill" :class="{ on: nearRange === r }" @click="nearRange = r">{{ r }}m</div>
                </div>
                <div v-if="!nearbyItems.length" class="pm-note info" style="margin-top: 6px">当前条件下无结果：可清除筛选或扩大到 1000m 再检索。</div>
                <div v-for="it in nearbyItems" :key="it.id" class="pm-card selectable" :class="{ on: nearSel === it.id }" style="margin-top: 6px; box-shadow: none" @click="pickNear(it)">
                  <div class="pm-card-title">
                    <span style="font-size: 12.5px">{{ it.name }}</span>
                    <span class="pm-chip">{{ it.dist }}</span>
                  </div>
                  <div class="pm-sub">{{ it.cat }} · 最新数据时间 {{ it.at }}</div>
                </div>
              </div>

              <div class="pm-card" v-if="nearDetail">
                <div class="pm-card-title"><span>{{ nearDetail.name }}</span><span class="pm-chip blue">{{ nearDetail.cat }}</span></div>
                <div v-if="M_NEARBY.detail.id === nearDetail.id" class="pm-rows">
                  <div v-for="r in M_NEARBY.detail.rows" :key="r.k" class="pm-row"><span class="k">{{ r.k }}</span><span class="v">{{ r.v }}</span></div>
                </div>
                <div v-else class="pm-rows">
                  <div class="pm-row"><span class="k">类别</span><span class="v">{{ nearDetail.cat }}</span></div>
                  <div class="pm-row"><span class="k">距当前位置</span><span class="v">{{ nearDetail.dist }}</span></div>
                  <div class="pm-row"><span class="k">最新数据时间</span><span class="v">{{ nearDetail.at }}</span></div>
                </div>
                <div style="display: flex; gap: 6px; margin-top: 8px">
                  <button class="pm-btn small" @click="go('patrol')">关联检查记录</button>
                  <button class="pm-btn small primary" @click="go('event')">上报事件</button>
                </div>
              </div>

              <div class="pm-note">
                离线：资料包 {{ M_NEARBY.packAt }}，{{ M_NEARBY.boundary }}。{{ M_NEARBY.missing }}
              </div>
            </template>

            <!-- ============================================================ 7 巡查路径规划 -->
            <template v-else-if="screen === 'route'">
              <div class="pm-seg">
                <div :class="{ on: routeTab === 'task' }" @click="routeTab = 'task'">任务路线</div>
                <div :class="{ on: routeTab === 'saved' }" @click="routeTab = 'saved'">已存路线</div>
                <div :class="{ on: routeTab === 'plan' }" @click="routeTab = 'plan'">规划路线</div>
              </div>

              <template v-if="routeTab !== 'plan'">
                <div v-for="r in routeList" :key="r.id" class="pm-card selectable" @click="routeTab = 'plan'">
                  <div class="pm-card-title"><span>{{ r.name }}</span><span class="pm-chip">{{ r.version }}</span></div>
                  <div class="pm-row"><span class="k">航段</span><span class="v">{{ r.seg }}</span></div>
                  <div class="pm-row"><span class="k">起终点</span><span class="v">{{ r.start }} → {{ r.end }}</span></div>
                  <div class="pm-row"><span class="k">检查点</span><span class="v">{{ r.points }} 个 · 更新 {{ r.updated }}</span></div>
                  <div class="pm-row"><span class="k">绑定任务</span><span class="v pm-mono">{{ r.task }}</span></div>
                </div>
                <div class="pm-note info">实际轨迹单独保存为「记录轨迹」，不覆盖路线版本；路线变更走「申请变更」。</div>
              </template>

              <template v-else>
                <div class="pm-hero">
                  <div class="t"><span>规划路线 {{ M_ROUTE_PLAN.route }}</span><span class="pm-chip blue">绑定任务</span></div>
                  <div class="s">{{ M_ROUTE_PLAN.task }} · {{ M_ROUTE_PLAN.start }} → {{ M_ROUTE_PLAN.end }}</div>
                  <div class="pm-hero-grid">
                    <div>必检点覆盖<b>{{ M_ROUTE_PLAN.cover.planned }} / {{ M_ROUTE_PLAN.cover.need }}</b></div>
                    <div>预计距离<b>{{ M_ROUTE_PLAN.km }}</b></div>
                    <div>估算时长<b>{{ M_ROUTE_PLAN.duration }}</b></div>
                    <div>受限段<b>1 段</b></div>
                  </div>
                </div>

                <div class="pm-map mid">
                  <svg viewBox="0 0 360 300" preserveAspectRatio="xMidYMid meet">
                    <rect width="360" height="300" fill="#e8f0fa" />
                    <path d="M0 240 C 110 214, 240 252, 360 216" fill="none" stroke="#cfe1f2" stroke-width="14" />
                    <path :d="M_ROUTE_PLAN.original" fill="none" stroke="#7d8ea3" stroke-width="2" stroke-dasharray="6 5" />
                    <path :d="M_ROUTE_PLAN.candidate" fill="none" stroke="#006fff" stroke-width="2.6" />
                    <g v-for="(v, i) in M_ROUTE_PLAN.vias" :key="v.no">
                      <circle :cx="[74, 130, 242][i]" :cy="[216, 190, 112][i]" r="8" fill="#fff" stroke="#006fff" stroke-width="2" />
                      <text :x="[74, 130, 242][i]" :y="[219, 193, 115][i]" text-anchor="middle" font-size="8" font-weight="700" fill="#006fff">{{ v.no }}</text>
                    </g>
                    <circle cx="18" cy="250" r="6" fill="#01b27b" stroke="#fff" stroke-width="2" />
                    <text x="28" y="254" font-size="8.5" fill="#0a6b4c">起点</text>
                    <circle cx="300" cy="70" r="6" fill="#e04a4a" stroke="#fff" stroke-width="2" />
                    <text x="252" y="62" font-size="8.5" fill="#a02a2a">终点</text>
                    <g>
                      <rect :x="M_ROUTE_PLAN.risk.x" :y="M_ROUTE_PLAN.risk.y" width="118" height="16" rx="4" fill="rgba(240,160,32,.16)" stroke="#f0a020" stroke-dasharray="3 3" />
                      <text :x="M_ROUTE_PLAN.risk.x + 6" :y="M_ROUTE_PLAN.risk.y + 11.5" font-size="8" fill="#a06a00">{{ M_ROUTE_PLAN.risk.text }}</text>
                    </g>
                  </svg>
                  <div class="pm-map-legend">
                    <span><i class="pm-keyline"></i>原路线</span>
                    <span><i class="pm-keyline solid"></i>候选路线</span>
                    <span><i style="background: #f0a020"></i>受限段</span>
                  </div>
                </div>

                <div class="pm-card">
                  <div class="pm-card-title"><span>途经点与作业范围</span><span class="pm-chip ghost">可调序 / 删除</span></div>
                  <div class="pm-row"><span class="k">起点</span><span class="v">{{ M_ROUTE_PLAN.start }}</span></div>
                  <div v-for="(v, i) in viaList" :key="v.no" class="pm-row">
                    <span class="k">必经点 ①②③</span>
                    <span class="v" style="display: flex; align-items: center; gap: 4px">
                      <span style="flex: 1">{{ v.no }}. {{ v.name }}</span>
                      <span class="pm-chip ghost" @click="moveVia(i, -1)">↑</span>
                      <span class="pm-chip ghost" @click="moveVia(i, 1)">↓</span>
                      <span class="pm-chip ghost" @click="removeVia(i)">删</span>
                    </span>
                  </div>
                  <div class="pm-row"><span class="k">终点</span><span class="v">{{ M_ROUTE_PLAN.end }}</span></div>
                  <div class="pm-row"><span class="k">作业范围</span><span class="v">沿候选路线 200m 缓冲（含 5 个必检点）</span></div>
                  <div class="pm-row"><span class="k">预计距离</span><span class="v">{{ M_ROUTE_PLAN.km }} · {{ M_ROUTE_PLAN.speedBasis }}</span></div>
                  <div class="pm-row"><span class="k">估算时长</span><span class="v">{{ M_ROUTE_PLAN.duration }}</span></div>
                  <div class="pm-note bad" style="margin: 6px 0">
                    受限段 {{ M_ROUTE_PLAN.restricted[0].seg }}：{{ M_ROUTE_PLAN.restricted[0].reason }}
                  </div>
                  <div class="pm-divider"></div>
                  <div class="pm-label">生成前校验</div>
                  <div v-for="c in M_ROUTE_PLAN.checks" :key="c.k" class="pm-row">
                    <span class="k">{{ c.k }}</span>
                    <span class="v"><span class="pm-chip" :class="c.tone === 'ok' ? 'ok' : 'warn'">{{ c.tone === 'ok' ? '通过' : '注意' }}</span> {{ c.v }}</span>
                  </div>
                </div>

                <div style="position: sticky; bottom: 0; display: flex; gap: 6px; padding: 8px 0; background: linear-gradient(180deg, rgba(246, 249, 253, 0), #f6f9fd 45%)">
                  <button class="pm-btn" style="height: 44px" @click="genCandidate">生成候选</button>
                  <button class="pm-btn ghost" style="height: 44px" @click="toast('已另存为路线 RT-E-005（v1，仅本人可见）')">另存路线</button>
                  <button class="pm-btn primary" style="height: 44px; flex: 1" @click="applyRoute">应用至任务</button>
                </div>
                <div class="pm-note info">应用至任务需管理端确认后生成新版本；申请变更、实际轨迹均单独留痕，不覆盖历史版本。</div>
              </template>
            </template>

            <!-- ============================================================ 8 作业窗口推荐 -->
            <template v-else-if="screen === 'window'">
              <div class="pm-hero">
                <div class="t"><span>作业窗口推荐</span><span class="pm-chip warn">{{ M_WINDOWS.stale.flag }}</span></div>
                <div class="s">{{ M_WINDOWS.task }} · {{ M_WINDOWS.device }} · {{ M_WINDOWS.route }}</div>
                <div class="pm-row" style="color: #dff0ff; border-color: rgba(255, 255, 255, 0.18)">
                  <span class="v" style="display: flex; align-items: center; gap: 8px">
                    <span class="pm-step" @click="etdIdx = Math.max(0, etdIdx - 1)">‹</span>
                    <span style="flex: 1">拟出发时刻 {{ etdChoices[etdIdx] }}（12-02）</span>
                    <span class="pm-step" @click="etdIdx = Math.min(etdChoices.length - 1, etdIdx + 1)">›</span>
                  </span>
                </div>
              </div>

              <div class="pm-card">
                <div class="pm-card-title"><span>作业条件时间带</span><span class="pm-chip ghost">点击单元格看来源</span></div>
                <div class="pm-band">
                  <div class="pm-band-row head">
                    <div class="pm-band-label">时间</div>
                    <div class="pm-band-cells"><span v-for="t in M_WINDOWS.band.times" :key="t">{{ t }}</span></div>
                  </div>
                  <div v-for="row in M_WINDOWS.band.rows" :key="row.k" class="pm-band-row">
                    <div class="pm-band-label">{{ row.k }}<em>{{ row.unit }}</em></div>
                    <div class="pm-band-cells">
                      <span v-for="(v, i) in row.vals" :key="i" class="pm-cell" :class="bandTone(row, v)" @click="bandCell(row, M_WINDOWS.band.times[i], i)">{{ v }}</span>
                    </div>
                  </div>
                </div>
                <div class="pm-note bad" style="margin: 6px 0 0">{{ M_WINDOWS.band.missing }}</div>
                <div v-if="cellDetail" class="pm-note info" style="margin-bottom: 0">
                  <div class="pm-strong" style="margin-bottom: 3px">{{ cellDetail.time }} · {{ cellDetail.k }} {{ cellDetail.v }}{{ cellDetail.unit }}</div>
                  <div class="pm-row"><span class="k">阈值</span><span class="v">{{ cellDetail.limit }}</span></div>
                  <div class="pm-row"><span class="k">来源</span><span class="v">{{ cellDetail.source }}</span></div>
                  <div class="pm-row"><span class="k">实况/预报</span><span class="v">{{ cellDetail.kind }}</span></div>
                  <div class="pm-row"><span class="k">发布/有效期</span><span class="v">{{ cellDetail.issue }}</span></div>
                </div>
              </div>

              <div v-for="w in M_WINDOWS.windows" :key="w.id" class="pm-card selectable" :class="{ on: selWindow === w.id }" @click="selWindow = w.id">
                <div class="pm-card-title">
                  <span>{{ w.from }} - {{ w.to }}</span>
                  <span class="pm-chip" :class="w.level === 'ok' ? 'ok' : 'warn'">{{ w.label }}</span>
                </div>
                <div class="pm-sub" style="margin-bottom: 5px">{{ w.reason }}</div>
                <div class="pm-row"><span class="k">影响航段</span><span class="v">{{ w.seg }}</span></div>
                <div class="pm-row"><span class="k">时长 / 状态</span><span class="v">{{ w.from }} ~ {{ w.to }} · {{ w.label }}</span></div>
                <div v-if="selWindow === w.id" class="pm-note info" style="margin: 6px 0 0">
                  <div class="pm-strong" style="margin-bottom: 3px">查看依据</div>
                  <div class="pm-row"><span class="k">预计抵达</span><span class="v">{{ w.basis.eta }}</span></div>
                  <div class="pm-row"><span class="k">预报值</span><span class="v">{{ w.basis.fc }}</span></div>
                  <div class="pm-row"><span class="k">判定规则</span><span class="v">{{ w.basis.rule }}</span></div>
                </div>
              </div>

              <div class="pm-map mid">
                <svg viewBox="0 0 360 300" preserveAspectRatio="xMidYMid meet">
                  <rect width="360" height="300" fill="#e8f0fa" />
                  <path d="M0 240 C 110 214, 240 252, 360 216" fill="none" stroke="#cfe1f2" stroke-width="14" />
                  <path d="M18 250 L 74 216 L 130 190 L 186 150 L 242 112 L 300 70" fill="none" stroke="#9fb4c9" stroke-width="2" stroke-dasharray="6 5" />
                  <path :d="windowSegPath" fill="none" :stroke="windowSel.level === 'ok' ? '#01b27b' : '#f0a020'" stroke-width="7" stroke-linecap="round" opacity="0.75" />
                  <text x="14" y="22" font-size="9" fill="#33475f">高亮航段：{{ windowSel.seg }}</text>
                  <text x="14" y="36" font-size="8.5" fill="#8a99ad">窗口 {{ windowSel.from }} ~ {{ windowSel.to }} · {{ windowSel.label }}</text>
                </svg>
                <div class="pm-map-tag">要素叠加示意</div>
              </div>

              <div class="pm-note">{{ M_WINDOWS.stale.text }}：新预报到达后旧建议标记「需重新评估」，未知条件不得计为适宜。</div>

              <div style="position: sticky; bottom: 0; display: flex; gap: 6px; padding: 8px 0; background: linear-gradient(180deg, rgba(246, 249, 253, 0), #f6f9fd 45%)">
                <button class="pm-btn primary" style="height: 44px; flex: 1" @click="toast('已保存建议：推荐 10:00-11:30 适宜窗口，附依据与发布时间')">保存建议</button>
                <button class="pm-btn" style="height: 44px" @click="toast('已发起申请：调整任务 RW-20261202-003 至 10:00 出发（待外业负责人确认）')">申请调整任务</button>
              </div>
            </template>

            <!-- ============================================================ 9 消息通知中心 -->
            <template v-else-if="screen === 'message'">
              <div class="pm-seg">
                <div :class="{ on: msgTab === 'all' }" @click="msgTab = 'all'">全部</div>
                <div :class="{ on: msgTab === 'unread' }" @click="msgTab = 'unread'">未读 <span class="pm-chip bad" style="height: 16px; padding: 0 5px">{{ unreadCount }}</span></div>
              </div>

              <div class="pm-note">断网期间最后同步 {{ M_MESSAGES.lastSync }}；恢复联网后补收消息并合并本地已读状态。</div>

              <div class="pm-pills">
                <div v-for="c in M_MESSAGES.cats" :key="c" class="pm-pill" :class="{ on: msgCat === c }" @click="msgCat = c">{{ c }}</div>
              </div>

              <div v-if="!msgList.length" class="pm-note info">该筛选下没有未读消息。</div>

              <div v-for="m in msgList" :key="m.id" class="pm-card selectable" @click="openMsg(m)">
                <div class="pm-card-title">
                  <span style="display: flex; align-items: center; gap: 5px">
                    <span v-if="m.unread && readIds.indexOf(m.id) < 0" style="width: 6px; height: 6px; border-radius: 50%; background: #e04a4a; display: inline-block"></span>
                    <span style="font-size: 12.5px">{{ m.title }}</span>
                  </span>
                  <span class="pm-chip">{{ m.cat }}</span>
                </div>
                <div class="pm-sub" style="margin-bottom: 4px">{{ m.sum }}</div>
                <div class="pm-row"><span class="k">对象</span><span class="v">{{ m.obj }}</span></div>
                <div class="pm-row"><span class="k">来源 / 时间</span><span class="v">{{ m.src }} · {{ m.at }}</span></div>
                <div v-if="m.merge" class="pm-sub" style="margin-top: 3px">同日同类已合并 {{ m.merge }} 条</div>
              </div>

              <div class="pm-card">
                <div class="pm-card-title"><span>即时弹窗（示意）</span><span class="pm-chip warn">未读</span></div>
                <div class="pm-sub">类别 {{ M_MESSAGES.popup.cat }} · 对象 {{ M_MESSAGES.popup.obj }}</div>
                <div style="display: flex; gap: 6px; margin-top: 7px">
                  <button class="pm-btn small primary" @click="toast('跳转任务详情：' + M_MESSAGES.popup.obj)">{{ M_MESSAGES.popup.action }}</button>
                  <button class="pm-btn small ghost" @click="toast('稍后提醒：保留未读状态，10 分钟后再次提示')">稍后</button>
                </div>
                <div class="pm-sub" style="margin-top: 5px">按「接收人 + 消息标识」去重；已读状态与业务办理状态相互独立。</div>
              </div>

              <button class="pm-btn block" style="height: 44px" @click="markAll">当前筛选批量已读（影响 {{ msgList.length }} 条）</button>
            </template>

            <!-- ============================================================ 10 我的 / 同步中心与离线资料包 -->
            <template v-else-if="screen === 'sync'">
              <div class="pm-hero">
                <div class="t"><span>陈海涛</span><span class="pm-chip ghost">外业巡查人员</span></div>
                <div class="s">海口航标处 · 养护一班 · 授权页：任务 / 轨迹 / 事件 / 资料包</div>
                <div class="pm-hero-grid">
                  <div>待传<b>{{ net.pending }} 项</b></div>
                  <div>需处理<b>{{ syncCount('issue') }} 项</b></div>
                  <div>已同步<b>{{ syncCount('done') }} 项</b></div>
                  <div>未读消息<b>{{ unreadCount }} 条</b></div>
                </div>
              </div>

              <div class="pm-card">
                <div class="pm-card-title"><span>离线资料包</span><span class="pm-chip warn">所需 {{ M_SYNC.storage.need }} / 可用 {{ M_SYNC.storage.free }}</span></div>
                <div v-for="p in M_SYNC.packages" :key="p.name" class="pm-row">
                  <span class="k" style="width: 108px">{{ p.name }}</span>
                  <span class="v">
                    {{ p.ver }} · {{ p.at }} · {{ p.size }}
                    <span class="pm-chip" :class="p.state.indexOf('已下载') === 0 ? 'ok' : p.state.indexOf('下载中') === 0 ? 'warn' : 'ghost'">{{ p.state }}</span>
                  </span>
                </div>
                <div style="display: flex; gap: 6px; margin-top: 7px">
                  <button class="pm-btn small primary" @click="downloadPack(M_SYNC.packages[2])">继续下载</button>
                  <button class="pm-btn small" @click="toast('查看可用资料：任务与路线包 v12 / 检查点字典 v8 / 气象潮汐 v9（授权图层 72%）')">查看可用资料</button>
                </div>
                <div class="pm-sub" style="margin-top: 5px">重新登录会校验账号与本地资料权限，无权限资料保留但不展示。</div>
              </div>

              <div class="pm-offline" style="margin-bottom: 8px; border-radius: 8px" @click="startSync">
                <span>离线 · 待传 <b>{{ net.pending }}</b> 项</span>
                <span class="lnk">[ 同步 ]</span>
              </div>

              <div class="pm-seg">
                <div v-for="t in M_SYNC.tabs" :key="t.key" :class="{ on: syncTab === t.key }" @click="syncTab = t.key">
                  {{ t.label }} <span class="pm-chip ghost" style="height: 16px; padding: 0 5px">{{ syncCount(t.key) }}</span>
                </div>
              </div>

              <div v-if="!syncGroups.length" class="pm-note info">该分组暂无队列项。</div>

              <div v-for="g in syncGroups" :key="g.task" class="pm-card">
                <div class="pm-card-title"><span>{{ g.name }}</span><span class="pm-chip ghost">{{ g.task }}</span></div>
                <div v-for="it in g.items" :key="it.name" class="pm-check-row">
                  <div class="pm-card-title" style="margin-bottom: 2px">
                    <span style="font-size: 12px">{{ it.kind }} · {{ it.name }}</span>
                    <span class="pm-chip" :class="it.state === '已同步' ? 'ok' : it.state === '待传' ? 'warn' : it.state === '传输中' ? 'blue' : 'bad'">{{ it.state }}</span>
                  </div>
                  <div class="pm-bar" style="margin: 4px 0 3px"><i :style="{ width: it.pct + '%' }"></i></div>
                  <div class="pm-sub">{{ it.fail || '—' }}</div>
                  <div v-if="it.state !== '已同步'" style="margin-top: 4px">
                    <button class="pm-btn small ghost" @click="retryItem(it)">{{ retried.indexOf(it.name) >= 0 ? '已重试（等待回执）' : '单项重试' }}</button>
                  </div>
                </div>
              </div>

              <div class="pm-card">
                <div class="pm-card-title"><span>冲突处理</span><span class="pm-chip bad">版本不一致</span></div>
                <div class="pm-sub" style="margin-bottom: 4px">{{ M_SYNC.conflict.item }} · {{ M_SYNC.conflict.field }}</div>
                <div class="pm-row"><span class="k">采集时版本</span><span class="v">{{ M_SYNC.conflict.local }}</span></div>
                <div class="pm-row"><span class="k">现行版本</span><span class="v">{{ M_SYNC.conflict.remote }}</span></div>
                <div style="display: flex; gap: 6px; margin-top: 7px">
                  <button class="pm-btn small primary" @click="toast('已保留采集内容并提交核实：不覆盖现行 v3，进入人工核实队列')">保留并提交核实</button>
                  <button class="pm-btn small ghost" @click="toast('查看变更：v2 → v3 新增 4# 灯浮复核项（生效 12-02 06:00）')">查看变更</button>
                </div>
                <div class="pm-sub" style="margin-top: 5px">撤回任务 / 规则过期时保留已采集材料，不得自动删除。</div>
              </div>

              <div class="pm-card">
                <div class="pm-card-title"><span>同步日志</span><span class="pm-chip ghost">采集 / 重传 / 接收</span></div>
                <div v-for="l in M_SYNC.logs" :key="l.at" class="pm-row">
                  <span class="k" style="width: 92px">{{ l.at }}</span>
                  <span class="v">{{ l.text }}<span class="pm-mono" style="color: #8a99ad"> · {{ l.code }}</span></span>
                </div>
              </div>

              <button class="pm-btn block" style="height: 44px" @click="go('voice')">语音录入 / 语音搜索（5.2.1.9.3）</button>
            </template>

            <!-- ============================================================ 11 语音录入 -->
            <template v-else-if="screen === 'voice'">
              <div class="pm-card">
                <div class="pm-card-title"><span>语音录入</span><span class="pm-chip ghost">{{ voicePerm ? '权限已授权' : '未授权' }}</span></div>
                <div class="pm-form-item">
                  <div class="pm-label">目标字段</div>
                  <div class="pm-input" style="display: flex; align-items: center; justify-content: space-between">
                    <span>{{ M_VOICE.field }}</span>
                    <span class="pm-chip">{{ voiceStep === 'panel' ? '录音' : '校对' }}</span>
                  </div>
                </div>
                <div class="pm-form-item" style="margin-bottom: 2px">
                  <div class="pm-label">语音搜索示例<span class="hint">{{ M_VOICE.search.voiceTip }}</span></div>
                  <div class="pm-input" style="display: flex; align-items: center; justify-content: space-between">
                    <span>关键词：{{ M_VOICE.search.keyword }}</span>
                    <span class="pm-mic" style="position: static"><el-icon><Microphone /></el-icon></span>
                  </div>
                </div>
                <div v-if="!voicePerm" class="pm-note bad" style="margin-bottom: 0">
                  {{ M_VOICE.permission.text }}
                  <div style="margin-top: 6px"><button class="pm-btn small" @click="requestPerm">申请麦克风权限</button></div>
                </div>
              </div>

              <div v-if="voiceStep === 'panel'" class="pm-voice-panel">
                <div class="pm-rec" @click="stopRecord">
                  <el-icon :size="24"><Microphone /></el-icon>
                </div>
                <div class="pm-rec-status">● {{ M_VOICE.recording.status }} · {{ M_VOICE.recording.seconds }}s</div>
                <div class="pm-vol">
                  <i v-for="n in 14" :key="n" :style="{ height: (5 + ((n * 7 + M_VOICE.recording.level) % 26)) + 'px' }"></i>
                </div>
                <div class="pm-sub" style="color: #cfe3f8">音量反馈随说话变化；静音超过 3s 提示「未检测到声音」。</div>
                <div style="display: flex; gap: 8px; margin-top: 10px">
                  <button class="pm-btn" style="height: 44px; flex: 1" @click="go('event')">取消</button>
                  <button class="pm-btn primary" style="height: 44px; flex: 2" @click="stopRecord">停止录音</button>
                </div>
              </div>

              <div v-else class="pm-card">
                <div class="pm-card-title"><span>转写校对</span><span class="pm-chip ok">{{ M_VOICE.confidence }}</span></div>
                <div class="pm-label">识别结果（可编辑）<span class="hint">{{ M_VOICE.engine }}</span></div>
                <textarea v-model="transcript" class="pm-textarea" style="min-height: 96px"></textarea>
                <div class="pm-sub" style="margin-top: 4px">离线时状态为「待转写」，联网后自动转写并回填；已手工修改的字段不得被直接覆盖。</div>
                <div style="display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px">
                  <button class="pm-btn small" @click="reRecord">重录</button>
                  <button class="pm-btn small ghost" @click="go('event')">取消</button>
                  <button class="pm-btn small" @click="previewText">预览插入</button>
                  <button class="pm-btn small primary" @click="insertDesc">插入描述</button>
                  <button class="pm-btn small ghost" @click="saveNote">保存备注</button>
                </div>
                <div class="pm-note" style="margin: 8px 0 0">录音确认只写入文字，不触发提交；表单已修改时按「对照选择」处理，不直接覆盖。</div>
              </div>

              <div class="pm-note info">{{ M_VOICE.offline }}</div>
            </template>

          </div>

          <!-- 底部 Tab：任务 / 地图 / 消息 / 我的 -->
          <div class="pm-tabbar">
            <div v-for="t in M_TABS" :key="t.key" class="pm-tab" :class="{ on: page.tab === t.key }" @click="switchTab(t.key)">
              <el-icon :size="17"><component :is="ICONS[t.icon]" /></el-icon>
              <span>{{ t.label }}</span>
              <i v-if="t.key === 'message' && unreadCount" class="dot">{{ unreadCount }}</i>
            </div>
          </div>
        </div>
      </div>
      <div class="pm-stage-cap">画布 375 × 812 · 底部 Tab 常驻，点击切到任务 / 地图 / 消息 / 我的；机身内所有控件可点，右侧面板可点选 11 屏</div>
    </div>

    <!-- 右：评审索引与规范说明 -->
    <aside class="pm-side">
      <div class="pm-side-card">
        <div class="sc-title">航道智能巡查移动端（5.2.1.9）</div>
        <p class="sc-text">
          按《5.2.1.9 航道智能巡查移动端 - 页面设计规格说明》v1.0 还原：375×812 画布、4 个底部 Tab、11 屏。
          地图用内联 SVG 示意（计划=虚线 / 实际=实线 / 受限段=文字标记），不做真实瓦片加载。
        </p>
        <div class="pm-row"><span class="k">使用角色</span><span class="v">外业巡查人员（陈海涛）</span></div>
        <div class="pm-row"><span class="k">数据来源</span><span class="v">frontend/src/mock/patrol-mobile.js</span></div>
        <div class="pm-row"><span class="k">同步状态</span><span class="v">离线 · 待传 {{ net.pending }} 项</span></div>
        <div class="pm-row"><span class="k">示例数据</span><span class="v">{{ M_SAMPLE }}</span></div>
      </div>

      <div class="pm-side-card">
        <div class="sc-title">11 屏索引</div>
        <div v-for="p in M_PAGES" :key="p.key" class="pm-index-item" :class="{ on: screen === p.key }" @click="go(p.key)">
          <span class="no">{{ p.no }}</span>
          <span class="t">{{ p.title }}</span>
          <span class="tag">{{ tabLabel(p.tab) }}</span>
        </div>
      </div>

      <div class="pm-side-card">
        <div class="sc-title">全局规范</div>
        <div class="pm-keyline-item"><b>画布/触控</b>375×812、安全区、最小点击区 44×44；底部主按钮 48px 吸底</div>
        <div class="pm-keyline-item"><b>导航</b>顶部「‹ 返回」+ 标题 + 层级路径；返回保留任务、筛选、地图中心与滚动位置</div>
        <div class="pm-keyline-item"><b>线型语义</b>计划路线=虚线，实际轨迹/候选=实线，风险未覆盖=特殊线型 + 文字标记</div>
        <div class="pm-keyline-item"><b>同步文案</b>本地已保存 / 待传 / 传输中 / 部分成功 / 已同步 / 需处理</div>
        <div class="pm-keyline-item"><b>双时间</b>采集数据同时记录「采集时间」与「平台接收时间」</div>
        <div class="pm-keyline-item"><b>留痕</b>补录 / 更正 / 改派 / 核定 / 撤回 / 退回：来源 + 操作人 + 时间 + 原因</div>
      </div>

      <div class="pm-side-card">
        <div class="sc-title">数据流转</div>
        <div class="pm-flow">
          <div>任务系统 → 任务收件箱（{{ taskCount('pending') }} 待签收）</div>
          <div>签收 → 现场巡查采集 → 本地队列（{{ net.pending }} 项待传）</div>
          <div>同步 → 管理端 5.2.1.8.3 巡查记录</div>
          <div>现场事件 → 采集编号 → 事件号 → 分类结果 → 管理端派单 5.2.1.8.4</div>
          <div>路径规划 → 路线版本 → 作业窗口建议 → 消息中心</div>
          <div>语音录入 → 文字 → 表单 / 备注 / 检索关键词</div>
        </div>
      </div>

      <div class="pm-side-card">
        <div class="sc-title">演示说明</div>
        <div class="pm-keyline-item">右侧 11 屏可点选跳转；机身内「‹ 返回」按访问栈回退</div>
        <div class="pm-keyline-item">任务页可「签收任务 / 确认新版本」，巡查页可「结束巡查 → 填漏检原因 → 保存本地记录」</div>
        <div class="pm-keyline-item">事件页可切台账、语音录入（插入描述会写回现场描述）</div>
        <div class="pm-keyline-item">分类页两项冲突都选定后才能「选择归属并核定」</div>
        <div class="pm-keyline-item">消息页可单条/批量已读；同步页可切分组、单项重试、处理冲突</div>
        <div class="pm-keyline-item">本页只演示交互与状态机，不写入后端，也不产生真实回执</div>
      </div>
    </aside>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Bell, MapLocation, MoreFilled, Microphone, Tickets, User } from '@element-plus/icons-vue'
import {
  M_CLASSIFY, M_EVENT_FORM, M_EVENTS, M_MESSAGES, M_NEARBY, M_NET, M_PAGES,
  M_ROUTE_PLAN, M_ROUTES, M_SAMPLE, M_SYNC, M_TABS, M_TASK_DETAIL, M_TASK_TABS,
  M_TASKS, M_TRACK, M_VOICE, M_WINDOWS
} from '../mock/patrol-mobile'

const ICONS = { Tickets, MapLocation, Bell, User }

const TAB_ROOTS = { task: 'task', map: 'nearby', message: 'message', mine: 'sync' }
const PAGE_MAP = Object.fromEntries(M_PAGES.map((p) => [p.key, p]))
const DARK_SCREENS = ['patrol', 'nearby']

// 支持通过 ?screen=xxx 直达某一屏，便于评审截图与按屏走查
const route = useRoute()
const INITIAL = M_PAGES.some((p) => p.key === route.query.screen) ? String(route.query.screen) : 'task'
const screen = ref(INITIAL)
const history = ref([])
const page = computed(() => PAGE_MAP[screen.value] || PAGE_MAP.task)
const canBack = computed(() => history.value.length > 0)
const darkScreens = DARK_SCREENS
const tabLabel = (k) => (M_TABS.find((t) => t.key === k) || {}).label || ''

const net = ref({ ...M_NET })

function toast(message) {
  ElMessage({ message, duration: 2400, grouping: true, showClose: false })
}

function go(key) {
  if (!PAGE_MAP[key] || key === screen.value) return
  history.value.push(screen.value)
  screen.value = key
}

function back() {
  const prev = history.value.pop()
  screen.value = prev || TAB_ROOTS[page.value.tab] || 'task'
}

function switchTab(key) {
  history.value = []
  screen.value = TAB_ROOTS[key] || 'task'
}

function onMore() {
  toast('更多：本屏的导出 / 刷新 / 帮助（演示占位）')
}

/* ---------------- 任务收件箱 ---------------- */
const tasks = ref(M_TASKS.map((t) => ({ ...t, change: t.change ? { ...t.change, acked: false } : null })))
const taskTab = ref('pending')
const taskList = computed(() => tasks.value.filter((t) => t.state === taskTab.value))
const taskCount = (key) => tasks.value.filter((t) => t.state === key).length

function syncTone(s) {
  if (s === '已同步') return 'ok'
  if (s === '待传') return 'warn'
  if (s === '本地已保存') return 'blue'
  return 'ghost'
}

function ackChange(t) {
  t.change.acked = true
  t.sync = '本地已保存'
  toast('已确认路线版本 v2：生效 2026-12-01 18:00，检查项 5 → 6；确认动作留痕（操作人 / 时间）')
}

function signTask(t) {
  t.state = 'doing'
  t.sync = '本地已保存'
  taskTab.value = 'doing'
  toast('已签收 ' + t.id + '，状态「待签收 → 进行中」；离线时签收结果先入本地队列')
}

/* ---------------- 现场巡查 ---------------- */
const finishSheet = ref(false)
const arriveCard = ref(true)
const checkResult = ref('')
const missingReason = ref({})

function submitCheck() {
  if (!checkResult.value) {
    toast('请先选择检查结果：正常 / 异常')
    return
  }
  arriveCard.value = false
  toast('已记录 3# 灯浮结果（' + (checkResult.value === 'ok' ? '正常' : '异常') + '）：来源=轨迹到点，采集时间 10:41:12，精度 ±4m')
}

function saveLocalRecord() {
  const unset = M_TRACK.finish.missing.filter((m) => !missingReason.value[m.no])
  if (unset.length) {
    toast('漏检点 ' + unset.map((m) => String(m.no)).join(' / ') + ' 需填写原因后才能保存')
    return
  }
  net.value.pending += 6
  finishSheet.value = false
  toast('已生成本地记录 LN-0007（业务编号写本地持久队列）：状态「待传」，联网后自动同步')
}

/* ---------------- 现场事件上报 ---------------- */
const eventTab = ref('form')
const evLedgerTab = ref('all')
const evObject = ref(M_EVENT_FORM.object)
const evCategory = ref(M_EVENT_FORM.category)
const evDesc = ref(M_EVENT_FORM.desc)
const evScope = ref(M_EVENT_FORM.scope)
const evMeasures = ref(M_EVENT_FORM.measures)
const correcting = ref(false)
const correctReason = ref('')

const evLedgerList = computed(() => (evLedgerTab.value === 'all' ? M_EVENTS : M_EVENTS.filter((e) => e.state === evLedgerTab.value)))
const evCount = (s) => M_EVENTS.filter((e) => e.state === s).length

function submitEvent() {
  if (!evObject.value || !evCategory.value || !evScope.value || !evDesc.value.trim()) {
    toast('必填项未完成：关联对象 / 问题类别 / 现场描述 / 影响范围（校验定位到字段）')
    return
  }
  if (correcting.value && !correctReason.value.trim()) {
    toast('已开启位置修正，请填写修正原因（保留原定位）')
    return
  }
  toast('已提交上报：采集编号 CL-20261202-0011 → 状态「待同步」，服务端回写事件号后自动更新')
}

/* ---------------- 分类与流转 ---------------- */
const resolved = ref({})
const orderOpen = ref(false)

function confirmResolve() {
  const miss = M_CLASSIFY.conflicts.filter((c) => !resolved.value[c.field])
  if (miss.length) {
    toast('仍有 ' + miss.length + ' 项冲突未核定：' + miss.map((c) => c.field).join('、'))
    return
  }
  toast('已核定 2 项冲突：辖区 / 责任主体；工单 GD-0091 转为「待接收」，核定人与时间留痕')
}

/* ---------------- 任务详情与执行反馈 ---------------- */
const checkState = ref(M_TASK_DETAIL.checks.map((c) => ({ ...c })))
const feedbackSent = ref(false)

function submitFeedback() {
  const bad = checkState.value.filter((c) => c.result === 'bad' && !c.note)
  if (bad.length) {
    toast('异常检查项须填写原因与证据：' + bad.map((c) => c.no).join(' / '))
    return
  }
  feedbackSent.value = true
  toast('执行反馈 FB-0021 已提交（待回执）；反馈编号与回执状态随本地队列回传管理端')
}

/* ---------------- 附近设施 ---------------- */
const nearType = ref('全部')
const nearRange = ref(500)
const nearKw = ref('')
const nearSel = ref(M_NEARBY.selected)
const nearbyItems = computed(() => M_NEARBY.items.filter((i) => (nearType.value === '全部' ? true : i.cat === nearType.value)).filter((i) => (nearKw.value ? i.name.indexOf(nearKw.value) >= 0 : true)))
const nearDetail = computed(() => nearbyItems.value.find((i) => i.id === nearSel.value) || null)

function pickNear(it) {
  nearSel.value = it.id
}

function searchArea() {
  toast('已按当前地图中心重新检索：范围 ' + nearRange.value + 'm，' + nearType.value + '，命中 ' + nearbyItems.value.length + ' 个设施')
}

/* ---------------- 路径规划 ---------------- */
const routeTab = ref('plan')
const viaList = ref(M_ROUTE_PLAN.vias.map((v) => ({ ...v })))
const routeList = computed(() => (routeTab.value === 'saved' ? M_ROUTES.slice(1) : M_ROUTES))

function moveVia(i, d) {
  const j = i + d
  if (j < 0 || j >= viaList.value.length) return
  const arr = viaList.value
  const tmp = arr[i]
  arr[i] = arr[j]
  arr[j] = tmp
  toast('已调整必经点顺序，覆盖校核需重新计算')
}

function removeVia(i) {
  viaList.value.splice(i, 1)
  toast('已移除必经点：覆盖校核 ' + viaList.value.length + ' 个点，建议重新生成候选')
}

function genCandidate() {
  toast('已生成候选路线：12.4km / 5 个必检点全覆盖 / 绕行 K9~K9.5 受限段')
}

function applyRoute() {
  toast('已应用至任务 RW-20261202-003，生成路线版本 v3（待管理端确认后生效）')
}

/* ---------------- 作业窗口 ---------------- */
const etdChoices = ['07:30', '08:00', '08:30']
const etdIdx = ref(1)
const selWindow = ref('w1')
const cellDetail = ref(null)
const windowSel = computed(() => M_WINDOWS.windows.find((w) => w.id === selWindow.value) || M_WINDOWS.windows[0])
const windowSegPath = computed(() => (windowSel.value.level === 'ok' ? 'M18 250 L74 216 L130 190 L186 150' : 'M18 250 L74 216 L130 190 L186 150 L242 112 L300 70'))

function bandTone(row, v) {
  const n = Number(v)
  const lim = String(row.limit || '')
  if (lim.charAt(0) === '≤') return n > Number(lim.slice(1).trim()) ? 'bad' : 'ok'
  if (lim.charAt(0) === '≥') return n < Number(lim.slice(1).trim()) ? 'bad' : 'ok'
  return ''
}

function bandCell(row, time, i) {
  cellDetail.value = { time, k: row.k, v: row.vals[i], unit: row.unit, limit: row.limit, source: row.source, kind: row.kind, issue: row.issue }
}

/* ---------------- 消息中心 ---------------- */
const msgTab = ref('all')
const msgCat = ref('全部')
const readIds = ref([])
const unreadCount = computed(() => M_MESSAGES.items.filter((m) => m.unread && readIds.value.indexOf(m.id) < 0).length)
const msgList = computed(() =>
  M_MESSAGES.items
    .filter((m) => (msgCat.value === '全部' ? true : m.cat === msgCat.value))
    .filter((m) => (msgTab.value === 'all' ? true : m.unread && readIds.value.indexOf(m.id) < 0))
)

function markRead(m) {
  if (readIds.value.indexOf(m.id) < 0) readIds.value.push(m.id)
}

function markAll() {
  const n = msgList.value.filter((m) => m.unread && readIds.value.indexOf(m.id) < 0).length
  msgList.value.forEach((m) => markRead(m))
  toast('当前筛选 ' + n + ' 条已标为已读（影响条数已提示）；已读状态与办理状态相互独立')
}

function openMsg(m) {
  markRead(m)
  if (m.cat === '任务指派') go('task')
  else if (m.cat === '预警') go('nearby')
  else if (m.cat === '审核') go('detail')
  else toast('已打开：' + m.title)
}

/* ---------------- 同步中心 ---------------- */
const syncTab = ref('pending')
const retried = ref([])
const syncGroups = computed(() => M_SYNC.groups.filter((g) => g.tab === syncTab.value))
const syncCount = (key) => {
  const g = M_SYNC.groups.filter((x) => x.tab === key)
  return g.reduce((n, x) => n + x.items.length, 0)
}

function retryItem(it) {
  if (retried.value.indexOf(it.name) < 0) retried.value.push(it.name)
  toast('已重试：' + it.name + '（单项重试，不影响同组其他项）')
}

function startSync() {
  toast('开始同步：先确认任务与主记录对应关系，再挂接轨迹与附件；成功率以服务端回执为准')
}

function downloadPack(p) {
  toast('继续下载：' + p.name + '（' + p.size + '，剩余空间需先清理历史成果）')
}

/* ---------------- 语音录入 ---------------- */
const voiceStep = ref('panel')
const voicePerm = ref(M_VOICE.permission.granted)
const transcript = ref(M_VOICE.transcript)

function requestPerm() {
  voicePerm.value = true
  toast('已获得麦克风权限（演示）；拒绝时给出说明并允许改用文字')
}

function stopRecord() {
  voiceStep.value = 'review'
}

function reRecord() {
  voiceStep.value = 'panel'
}

function previewText() {
  toast('预览：' + transcript.value)
}

function insertDesc() {
  evDesc.value = evDesc.value ? evDesc.value + '；' + transcript.value : transcript.value
  eventTab.value = 'form'
  go('event')
  toast('已插入「现场描述」：只写文字，不触发提交；表单变更按对照选择处理')
}

function saveNote() {
  toast('已保存备注：文本 + 识别状态 + 引擎（' + M_VOICE.engine + '）')
}

/* 演示数据标记：模板与侧栏用，接入接口后整文件替换 */
const sampleTag = M_SAMPLE
</script>

