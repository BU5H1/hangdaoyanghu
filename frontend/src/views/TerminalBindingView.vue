<template>
  <div class="page-wrap">
    <div class="tt-head">
      <span class="bar" />
      <h3>绑定配置</h3>
      <span class="sub">任一时刻同一航标、同一终端各仅一条有效关系</span>
      <span class="sp" />
      <div class="acts">
        <el-button v-if="can('bind')" type="primary" :icon="Plus" @click="openWizard()">新建绑定</el-button>
        <el-button :icon="Refresh" @click="refreshAll">刷新</el-button>
      </div>
    </div>

    <div class="panel">
      <div class="chip-row">
        <div class="chip ok"><div class="n">{{ activeList.length }}</div><div class="l">有效关系</div></div>
        <div class="chip info"><div class="n">{{ boundBeacons }}</div><div class="l">已绑定航标</div></div>
        <div class="chip mute"><div class="n">{{ unboundTerminals.length }}</div><div class="l">未绑定终端</div></div>
        <div class="chip warn"><div class="n">{{ pendingVerify }}</div><div class="l">待核验关系</div></div>
        <div class="chip mute"><div class="n">{{ historyList.length }}</div><div class="l">历史关系</div></div>
      </div>
    </div>

    <div class="panel filter-panel">
      <el-form :inline="true" size="default" @submit.prevent>
        <el-form-item label="航标编码">
          <el-input v-model="q.beaconNo" clearable placeholder="QZHB0001" style="width: 140px" @keyup.enter="doSearch" />
        </el-form-item>
        <el-form-item label="终端序列号">
          <el-input v-model="q.terminalSn" clearable placeholder="SN-2025-0451" style="width: 168px" @keyup.enter="doSearch" />
        </el-form-item>
        <el-form-item label="点位">
          <el-input v-model="q.point" clearable placeholder="设标位置" style="width: 150px" @keyup.enter="doSearch" />
        </el-form-item>
        <el-form-item label="生效时段">
          <el-date-picker
            v-model="q.range"
            type="daterange"
            unlink-panels
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="YYYY-MM-DD"
            :shortcuts="rangeShortcuts"
            style="width: 248px"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :icon="Search" @click="doSearch">查询</el-button>
          <el-button :icon="RefreshRight" @click="doReset">重置</el-button>
        </el-form-item>
      </el-form>
    </div>

    <div class="panel" style="padding-bottom: 6px">
      <el-tabs v-model="tab">
        <el-tab-pane label="当前关系" name="active">
          <div style="padding-bottom: 12px">
            <el-table :data="filteredActive" size="default" stripe>
              <el-table-column prop="id" label="关系号" width="92" />
              <el-table-column label="航标" min-width="190">
                <template #default="{ row }">
                  <div>{{ row.beaconName }}</div>
                  <el-link type="primary" :underline="false" class="mono" @click="goBeacon(row.beaconNo)">
                    {{ row.beaconNo }}
                  </el-link>
                </template>
              </el-table-column>
              <el-table-column label="当前终端" min-width="210">
                <template #default="{ row }">
                  <div>
                    <el-link type="primary" :underline="false" class="mono" @click="goTerminal(row.terminalId)">
                      {{ row.terminalSn }}
                    </el-link>
                    <span v-if="isNanbao(terminalById(row.terminalId))" class="nb-tag">南保接入</span>
                  </div>
                  <div class="muted small">{{ termModel(row.terminalId) }} · {{ termPoint(row.terminalId) }}</div>
                </template>
              </el-table-column>
              <el-table-column label="变更类型" width="96">
                <template #default="{ row }">
                  <el-tag size="small" :type="tagType(dictTone('changeType', row.changeType))" effect="plain">
                    {{ dictLabel('changeType', row.changeType) }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="effectiveFrom" label="生效时间" width="168" />
              <el-table-column label="失效时间" width="168">
                <template #default="{ row }">
                  <span
                    v-if="row.effectiveTo"
                    class="mono planned"
                    :title="'预定失效时间：' + row.effectiveTo + '，到期自动失效并转入历史关系'"
                  >{{ row.effectiveTo }}</span>
                  <span v-else class="muted">长期有效</span>
                </template>
              </el-table-column>
              <el-table-column label="核验状态" min-width="186">
                <template #default="{ row }">
                  <el-tooltip :content="row.verifyResult || '暂无核验说明'" placement="top">
                    <el-tag size="small" :type="tagType(dictTone('verifyStatus', row.verifyStatus))" effect="light">
                      {{ dictLabel('verifyStatus', row.verifyStatus) }}
                    </el-tag>
                  </el-tooltip>
                  <div class="muted small verify-line">{{ row.channel || '未配置通道' }} · {{ capLabel(row.controlCapability) }}</div>
                </template>
              </el-table-column>
              <el-table-column label="操作" width="196" fixed="right">
                <template #default="{ row }">
                  <div class="op-cell">
                    <el-button link type="primary" @click="$router.push('/terminal-devices/' + row.terminalId)">终端详情</el-button>
                    <el-button v-if="can('bind')" link type="primary" @click="openReplace(row)">换绑</el-button>
                    <el-button v-if="can('bind')" link type="danger" @click="openUnbind(row)">解绑</el-button>
                  </div>
                </template>
              </el-table-column>
              <template #empty>
                <div class="empty-box">{{ emptyTextActive }}</div>
              </template>
            </el-table>
          </div>
        </el-tab-pane>

        <el-tab-pane label="历史关系" name="history">
          <div style="padding-bottom: 12px">
            <el-table :data="filteredHistory" size="default" stripe>
              <el-table-column prop="id" label="关系号" width="92" />
              <el-table-column label="航标" min-width="190">
                <template #default="{ row }">
                  <div>{{ row.beaconName }}</div>
                  <el-link type="primary" :underline="false" class="mono" @click="goBeacon(row.beaconNo)">
                    {{ row.beaconNo }}
                  </el-link>
                </template>
              </el-table-column>
              <el-table-column label="当前终端" min-width="190">
                <template #default="{ row }">
                  <el-link type="primary" :underline="false" class="mono" @click="goTerminal(row.terminalId)">
                    {{ row.terminalSn }}
                  </el-link>
                  <span class="muted small"> · {{ termModel(row.terminalId) }}</span>
                </template>
              </el-table-column>
              <el-table-column label="变更类型" width="96">
                <template #default="{ row }">
                  <el-tag size="small" :type="tagType(dictTone('changeType', row.changeType))" effect="plain">
                    {{ dictLabel('changeType', row.changeType) }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="effectiveFrom" label="生效时间" width="168" />
              <el-table-column label="失效时间" width="168">
                <template #default="{ row }">{{ row.effectiveTo || '—' }}</template>
              </el-table-column>
              <el-table-column label="核验状态" min-width="150">
                <template #default="{ row }">
                  <el-tooltip :content="row.verifyResult || '暂无核验说明'" placement="top">
                    <el-tag size="small" :type="tagType(dictTone('verifyStatus', row.verifyStatus))" effect="light">
                      {{ dictLabel('verifyStatus', row.verifyStatus) }}
                    </el-tag>
                  </el-tooltip>
                  <span v-if="row.autoExpired" class="muted small"> · 到期自动失效</span>
                </template>
              </el-table-column>
              <el-table-column label="操作" width="110" fixed="right">
                <template #default="{ row }">
                  <el-button link type="primary" @click="openHistory(row)">查看详情</el-button>
                </template>
              </el-table-column>
              <template #empty>
                <div class="empty-box">{{ emptyTextHistory }}</div>
              </template>
            </el-table>
          </div>
        </el-tab-pane>
      </el-tabs>
    </div>

    <!-- 三步绑定向导：选择对象 → 核对信息 → 结果 -->
    <el-dialog
      v-model="wizard"
      :title="wizardTitle"
      width="860px"
      top="6vh"
      :close-on-click-modal="false"
      destroy-on-close
    >
      <el-steps :active="step" align-center finish-status="success" style="margin-bottom: 20px">
        <el-step title="选择对象" description="终端与航标" />
        <el-step title="核对信息" description="变更与核验" />
        <el-step title="结果" description="关系生效 / 冲突" />
      </el-steps>

      <div v-if="step === 0" class="wz-body">
        <div class="wz-col">
          <div class="section-title">1. 选择终端</div>
          <div v-if="mode === 'replace' && replaceSide === 'beacon'" class="fixed-box">
            <div class="fb-title">当前终端（固定不变）</div>
            <div class="fb-main mono">{{ replaceFrom.terminalSn }}</div>
            <div class="fb-meta">{{ termModel(replaceFrom.terminalId) }} · {{ termPoint(replaceFrom.terminalId) }}</div>
          </div>
          <el-select
            v-else
            v-model="picked.terminalId"
            filterable
            placeholder="请选择候选终端（可搜序列号 / 安装点）"
            popper-class="bind-select-popper"
            style="width: 100%"
          >
            <el-option
              v-for="c in terminalCandidates"
              :key="c.t.id"
              :label="c.t.sn + ' · ' + c.t.model + ' · ' + (c.t.installPoint || '') + (c.reason ? '（' + c.reason + '）' : '')"
              :value="c.t.id"
              :disabled="!!c.reason"
            >
              <div class="opt" :class="{ blocked: !!c.reason }">
                <div class="opt-line">
                  <span class="opt-key mono">{{ c.t.sn }}</span>
                  <span class="opt-sub">{{ c.t.model }}</span>
                  <el-tag size="small" :type="tagType(dictTone('commStatus', c.t.commStatus))" effect="light">
                    {{ dictLabel('commStatus', c.t.commStatus) }}
                  </el-tag>
                  <span v-if="c.reason" class="opt-block">{{ c.reason }}</span>
                </div>
                <div class="opt-meta">
                  <span class="opt-point">{{ c.t.installPoint || '未填安装位置' }}</span>
                  <span class="opt-time">最后上报 {{ c.t.lastReport || '—' }}</span>
                </div>
              </div>
            </el-option>
          </el-select>
          <p class="hint" style="margin-top: 8px">
            <template v-if="mode === 'replace' && replaceSide === 'beacon'">
              换绑保持终端不变，只替换该终端接入的航标；原关系同时失效，历史关系保留。
            </template>
            <template v-else>
              候选显示序列号、安装点、在线状态与最后上报时间；南保接入（仅接入数据）、停用设备与已被占用的终端置灰不可提交。
            </template>
          </p>
        </div>
        <div class="wz-col">
          <div class="section-title">{{ mode === 'replace' ? '2. 选择新航标' : '2. 选择航标' }}</div>
          <div v-if="mode === 'replace' && replaceSide === 'terminal'" class="fixed-box">
            <div class="fb-title">当前航标（固定不变）</div>
            <div class="fb-main">{{ replaceFrom.beaconName }}</div>
            <div class="fb-meta mono">{{ replaceFrom.beaconNo }} · {{ beaconPoint(replaceFrom.beaconId) }}</div>
          </div>
          <el-select
            v-else
            v-model="picked.beaconId"
            filterable
            placeholder="请选择候选航标（可搜名称 / 编码）"
            popper-class="bind-select-popper"
            style="width: 100%"
          >
            <el-option
              v-for="c in beaconCandidates"
              :key="c.b.id"
              :label="c.b.name + '（' + c.b.no + '）· ' + (c.b.point || '') + (c.reason ? '（' + c.reason + '）' : '')"
              :value="c.b.id"
              :disabled="!!c.reason"
            >
              <div class="opt" :class="{ blocked: !!c.reason }">
                <div class="opt-line">
                  <span class="opt-key">{{ c.b.name }}</span>
                  <span class="opt-sub mono">{{ c.b.no }}</span>
                  <span v-if="c.reason" class="opt-block">{{ c.reason }}</span>
                </div>
                <div class="opt-meta">
                  <span class="opt-point">{{ c.b.point || '未填设标位置' }}</span>
                </div>
              </div>
            </el-option>
          </el-select>
          <p class="hint" style="margin-top: 8px">
            已归档航标（不在授权范围）与已被其他终端占用的航标置灰不可提交，仍保留在列表中便于核对冲突原因。
          </p>
        </div>
      </div>

      <div v-else-if="step === 1" class="wz-body">
        <div class="wz-col">
          <div class="section-title">{{ mode === 'replace' ? '拟绑定终端' : '终端信息' }}</div>
          <div class="kv">
            <div class="k">序列号</div><div class="v mono">{{ pickedTerminal && pickedTerminal.sn }}</div>
            <div class="k">型号 / 固件</div><div class="v">{{ pickedTerminal && pickedTerminal.model }} / {{ pickedTerminal && pickedTerminal.firmware }}</div>
            <div class="k">安装位置</div><div class="v">{{ (pickedTerminal && pickedTerminal.installPoint) || '—' }}</div>
            <div class="k">投用 / 在线</div>
            <div class="v">
              {{ dictLabel('useStatus', pickedTerminal && pickedTerminal.useStatus) }} ·
              {{ dictLabel('commStatus', pickedTerminal && pickedTerminal.commStatus) }}
            </div>
          </div>
        </div>
        <div class="wz-col">
          <div class="section-title">{{ mode === 'replace' ? '拟绑定航标' : '航标信息' }}</div>
          <div class="kv">
            <div class="k">航标名称</div><div class="v">{{ pickedBeacon && pickedBeacon.name }}</div>
            <div class="k">航标编码</div><div class="v mono">{{ pickedBeacon && pickedBeacon.no }}</div>
            <div class="k">设标位置</div><div class="v">{{ pickedBeacon && pickedBeacon.point }}</div>
            <div class="k">管理单位</div><div class="v">{{ pickedBeacon && pickedBeacon.unit }}</div>
          </div>
        </div>

        <div v-if="mode === 'replace'" class="wz-full">
          <div class="section-title">变更关系</div>
          <div class="kv">
            <div class="k">当前终端</div>
            <div class="v mono">{{ replaceFrom.terminalSn }}</div>
            <div class="k">拟替换终端</div>
            <div class="v mono">{{ replaceSide === 'terminal' ? (pickedTerminal && pickedTerminal.sn) : replaceFrom.terminalSn + '（保持不变）' }}</div>
            <div class="k">当前航标</div>
            <div class="v">{{ replaceFrom.beaconName }} <span class="muted mono">{{ replaceFrom.beaconNo }}</span></div>
            <div class="k">拟替换航标</div>
            <div class="v">{{ replaceSide === 'beacon' ? ((pickedBeacon && pickedBeacon.name) + ' ' + (pickedBeacon && pickedBeacon.no)) : replaceFrom.beaconName + '（保持不变）' }}</div>
            <div class="k">原关系处理</div>
            <div class="v">提交后关系 {{ replaceFrom.id }} 同时失效，历史关系与遥测归属记录保留</div>
          </div>
          <el-form label-width="86px" size="default" style="margin-top: 10px">
            <el-form-item label="变更原因" required>
              <el-input v-model="picked.reason" type="textarea" :rows="2" placeholder="必填，如：终端更换 / 点位调整 / 航标拆除重建" maxlength="120" />
            </el-form-item>
          </el-form>
        </div>

        <div class="wz-full">
          <div class="section-title">绑定前核验（分项呈现，不合并为「核验通过」）</div>
          <div class="verify-row">
            <div class="vk">
              <span class="vk-name">关系占用核验</span>
              <span class="vk-val">
                <el-tag size="small" :type="occupancyPass ? 'success' : 'danger'" effect="plain">{{ occupancyPass ? '通过' : '存在冲突' }}</el-tag>
                <span>{{ occupancyText }}</span>
              </span>
              <span class="vk-note">提交时会再次核验终端与航标的占用及对象状态，并发变更将阻断生效</span>
            </div>
            <div class="vk">
              <span class="vk-name">数据通道核验</span>
              <span class="vk-val">
                <el-tag size="small" :type="channelPass ? 'success' : 'warning'" effect="plain">{{ channelPass ? '通过' : '待确认' }}</el-tag>
                {{ (pickedTerminal && pickedTerminal.channel) || '未配置接收通道' }}
              </span>
              <span class="vk-note">确认终端上报将落到本航标对应的遥测归属（与关系变更结果分开记录）</span>
            </div>
            <div class="vk">
              <span class="vk-name">控制能力核验</span>
              <span class="vk-val">
                <el-tag size="small" :type="pickedTerminal && pickedTerminal.controlCapable ? 'success' : 'info'" effect="plain">
                  {{ pickedTerminal && pickedTerminal.controlCapable ? '支持' : '不支持' }}
                </el-tag>
                {{ pickedTerminal && pickedTerminal.controlCapable ? '可下发远程控制' : '仅接收遥测，无控制入口' }}
              </span>
              <span class="vk-note">控制能力与通道核验分开记录，避免以「核验通过」掩盖控制不可用</span>
            </div>
          </div>
          <el-form label-width="82px" size="default" style="margin-top: 10px">
            <el-form-item v-if="mode !== 'replace'" label="绑定原因">
              <el-input v-model="picked.reason" type="textarea" :rows="2" placeholder="如：新增终端投用，首次绑定" maxlength="120" />
            </el-form-item>
            <el-form-item label="失效时间">
              <el-date-picker
                v-model="picked.effectiveTo"
                type="datetime"
                value-format="YYYY-MM-DD HH:mm:ss"
                placeholder="留空表示长期有效"
                :disabled-date="(d) => d.getTime() < Date.now()"
                style="width: 240px"
                clearable
              />
              <span class="hint" style="margin-left: 10px">预定失效时间到期后关系自动失效并转入历史关系</span>
            </el-form-item>
          </el-form>
          <el-checkbox v-model="picked.confirmed">我已核对候选与核验信息，确认提交</el-checkbox>
        </div>
      </div>

      <div v-else-if="!failInfo" class="wz-result">
        <el-icon class="ok-icon"><CircleCheckFilled /></el-icon>
        <div class="ok-title">{{ mode === 'replace' ? '换绑已生效' : '绑定关系已生效' }}</div>
        <div class="uniq-badge">唯一有效关系</div>
        <div class="snapshot">
          <div class="kv">
            <div class="k">关系号</div><div class="v mono">{{ result && result.id }}</div>
            <div class="k">航标</div><div class="v">{{ snap.beacon.name }} <span class="muted mono">{{ snap.beacon.no }}</span></div>
            <div class="k">终端</div><div class="v mono">{{ snap.terminal.sn }} · {{ snap.terminal.model }}</div>
            <div class="k">生效时间</div><div class="v">{{ result && result.effectiveFrom }}</div>
            <div class="k">失效时间</div><div class="v">{{ (result && result.effectiveTo) || '长期有效' }}</div>
          </div>
        </div>
        <div class="result-split">
          <div class="rs-card">
            <div class="rs-title">关系变更结果</div>
            <div class="rs-line"><span class="ok-dot" />关系 {{ result && result.id }} 生效，航标与终端各仅此一条有效关系</div>
            <div v-if="mode === 'replace'" class="rs-line muted">原关系 {{ replaceFrom && replaceFrom.id }} 已失效并转入历史关系</div>
          </div>
          <div class="rs-card">
            <div class="rs-title">数据通道核验</div>
            <div class="rs-line"><span class="ok-dot" />{{ (result && result.channel) || '未配置通道' }} · 接收通道核验通过</div>
            <div class="rs-line muted">遥测归属已按新关系写入</div>
          </div>
          <div class="rs-card">
            <div class="rs-title">控制能力核验</div>
            <div class="rs-line"><span class="ok-dot" />{{ result && capLabel(result.controlCapability) }}</div>
            <div class="rs-line muted">控制入口按设备能力与授权状态开放</div>
          </div>
        </div>
      </div>

      <div v-else class="wz-result fail">
        <el-icon class="fail-icon"><CircleCloseFilled /></el-icon>
        <div class="ok-title fail-title">关系未生效</div>
        <div class="fail-step">失败环节：{{ failInfo.at }}</div>
        <div class="fail-box">
          <div class="fail-sub">冲突对象</div>
          <ul class="fail-list">
            <li v-for="(c, i) in failInfo.conflicts" :key="i">{{ c }}</li>
          </ul>
        </div>
        <div class="snapshot">
          <div class="kv">
            <div class="k">实际生效关系</div>
            <div class="v">{{ failInfo.actual }}</div>
            <div class="k">已保留记录</div>
            <div class="v">{{ failInfo.kept }}</div>
          </div>
        </div>
        <div class="hint" style="margin-top: 10px">刷新后可重新选择候选；上次提交未写入任何关系，历史关系与操作日志保持不变。</div>
      </div>

      <template #footer>
        <el-button v-if="step < 2" @click="wizard = false">取消</el-button>
        <el-button v-if="step === 0" type="primary" :disabled="!canNext" @click="step = 1">下一步</el-button>
        <el-button v-if="step === 1" @click="step = 0">上一步</el-button>
        <el-button
          v-if="step === 1"
          type="primary"
          :disabled="!picked.confirmed || (mode === 'replace' && !picked.reason.trim())"
          @click="commit"
        >
          {{ mode === 'replace' ? '确认换绑' : '确认绑定' }}
        </el-button>
        <template v-if="step === 2">
          <template v-if="failInfo">
            <el-button @click="wizard = false">关闭</el-button>
            <el-button type="primary" @click="retryAfterConflict">刷新关系并重新选择</el-button>
          </template>
          <template v-else>
            <el-button @click="resetWizard">再绑一台</el-button>
            <el-button type="primary" @click="wizard = false">完成</el-button>
          </template>
        </template>
      </template>
    </el-dialog>

    <!-- 历史关系详情 -->
    <el-dialog v-model="historyDlg" title="历史关系详情" width="620px">
      <template v-if="historyRow">
        <div class="hd-head">
          <span class="hd-id mono">{{ historyRow.id }}</span>
          <el-tag size="small" :type="tagType(dictTone('changeType', historyRow.changeType))" effect="plain">
            {{ dictLabel('changeType', historyRow.changeType) }}
          </el-tag>
          <el-tag size="small" :type="tagType(dictTone('verifyStatus', historyRow.verifyStatus))" effect="light">
            {{ dictLabel('verifyStatus', historyRow.verifyStatus) }}
          </el-tag>
        </div>
        <div class="kv hd-kv">
          <div class="k">航标</div>
          <div class="v">{{ historyRow.beaconName }} <span class="muted mono">{{ historyRow.beaconNo }}</span></div>
          <div class="k">终端</div>
          <div class="v mono">{{ historyRow.terminalSn }}</div>
          <div class="k">变更原因</div>
          <div class="v">{{ historyRow.reason || '—' }}</div>
          <div class="k">经办人</div>
          <div class="v">{{ historyRow.operator || '—' }}</div>
          <div class="k">核验结果</div>
          <div class="v">{{ historyRow.verifyResult || '—' }}</div>
          <div class="k">接收通道</div>
          <div class="v">{{ historyRow.channel || '—' }}</div>
          <div class="k">控制能力</div>
          <div class="v">{{ capLabel(historyRow.controlCapability) }}</div>
          <div class="k">审批号</div>
          <div class="v mono">{{ historyRow.approvalNo || '—' }}</div>
          <div class="k">生效时间</div>
          <div class="v">{{ historyRow.effectiveFrom || '—' }}</div>
          <div class="k">失效时间</div>
          <div class="v">{{ historyRow.effectiveTo || '—' }}</div>
          <div class="k">失效方式</div>
          <div class="v">{{ historyRow.autoExpired ? '预定失效时间到期，系统自动失效' : '人工操作失效' }}</div>
        </div>
      </template>
      <template #footer>
        <el-button @click="historyDlg = false">关闭</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="unbindDlg" title="解绑确认" width="500px">
      <template v-if="unbinding">
        <div class="hint" style="margin-bottom: 10px">
          将解除 <b>{{ unbinding.beaconName }}</b>（{{ unbinding.beaconNo }}）与终端
          <span class="mono">{{ unbinding.terminalSn }}</span> 的绑定关系。
        </div>
        <div class="ub-impact">
          <div class="ub-row"><span class="ub-k">影响航标</span><b>{{ unbinding.beaconName }}（{{ unbinding.beaconNo }}）</b></div>
          <div class="ub-row"><span class="ub-k">影响终端</span><b class="mono">{{ unbinding.terminalSn }}</b></div>
          <div class="ub-row"><span class="ub-k">遥测归属</span><b>解除后该终端上报不再归属此航标，运行监测转入无归属</b></div>
          <div class="ub-row"><span class="ub-k">历史关系</span><b>保留，失效原因、经办人与核验结果写入记录</b></div>
        </div>
        <div class="expiry-callout">
          <div class="expiry-head">
            <span class="expiry-label">关系失效时间</span>
            <span class="expiry-badge">确认后立即失效</span>
          </div>
          <div class="expiry-time">{{ unbindAt }}</div>
          <div class="expiry-sub">
            生效时间 {{ unbinding.effectiveFrom }}<span class="dot">·</span>关系号 {{ unbinding.id }}
          </div>
          <div v-if="unbinding.effectiveTo" class="expiry-sub warn">
            原预定失效 {{ unbinding.effectiveTo }}，解绑后提前至当前时刻
          </div>
          <div v-else class="expiry-sub">原为长期有效</div>
        </div>
        <el-form label-width="92px" size="default">
          <el-form-item label="解绑原因" required>
            <el-input v-model="unbindReason" type="textarea" :rows="3" placeholder="必填，如：设备更换 / 点位撤销 / 航标拆除" maxlength="120" show-word-limit />
          </el-form-item>
        </el-form>
      </template>
      <template #footer>
        <el-button @click="unbindDlg = false">取消</el-button>
        <el-button type="danger" :disabled="!unbindReason.trim()" @click="commitUnbind">确认解绑</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { CircleCheckFilled, CircleCloseFilled, Plus, Refresh, RefreshRight, Search } from '@element-plus/icons-vue'
import {
  BEACONS, BINDINGS, TERMINALS, activeBindingOf, addBinding, dictLabel, dictTone, fmtTime,
  isNanbao, refreshAll as refreshDerived, snapshotOf, sweepExpiredBindings, tagType, terminalById, unbind, useRole
} from '../mock/terminals'

const route = useRoute()
const router = useRouter()
const { can } = useRole()

const tab = ref('active')
const activeList = computed(() => BINDINGS.filter((b) => b.status === 'active'))
const historyList = computed(() =>
  BINDINGS.filter((b) => b.status !== 'active').sort((a, b) => String(b.effectiveTo).localeCompare(String(a.effectiveTo)))
)
const boundBeacons = computed(() => new Set(activeList.value.map((b) => b.beaconId)).size)
const unboundTerminals = computed(() =>
  TERMINALS.filter((t) => !isNanbao(t) && t.useStatus !== 'stopped' && !activeBindingOf(t.id))
)
const pendingVerify = computed(() => activeList.value.filter((b) => b.verifyStatus !== 'verified').length)

/* 预定失效时间到期→自动失效并转入历史（页面进入时先扫一次） */
sweepExpiredBindings()

function refreshAll() {
  const expired = sweepExpiredBindings()
  refreshDerived()
  if (expired) ElMessage.warning(expired + ' 条关系已到预定失效时间，已自动失效并转入历史关系')
  else ElMessage.success('已刷新')
}

/* ---------- 检索 ---------- */
const q = reactive({ beaconNo: '', terminalSn: '', point: '', range: [] })
const applied = ref({ beaconNo: '', terminalSn: '', point: '', from: '', to: '' })

function doSearch() {
  const r = Array.isArray(q.range) ? q.range : []
  applied.value = {
    beaconNo: String(q.beaconNo || '').trim(),
    terminalSn: String(q.terminalSn || '').trim(),
    point: String(q.point || '').trim(),
    from: r[0] || '',
    to: r[1] || ''
  }
}
function doReset() {
  Object.assign(q, { beaconNo: '', terminalSn: '', point: '', range: [] })
  doSearch()
}
function beaconById(id) {
  return BEACONS.find((b) => b.id === id) || null
}
function matchRow(b) {
  const a = applied.value
  if (a.beaconNo && !String(b.beaconNo || '').toLowerCase().includes(a.beaconNo.toLowerCase())) return false
  if (a.terminalSn && !String(b.terminalSn || '').toLowerCase().includes(a.terminalSn.toLowerCase())) return false
  if (a.point) {
    const bn = beaconById(b.beaconId)
    const p = bn ? String(bn.point || '') : ''
    if (!p.toLowerCase().includes(a.point.toLowerCase())) return false
  }
  if (a.from || a.to) {
    const start = String(b.effectiveFrom || '').slice(0, 10)
    if (a.from && start < a.from) return false
    if (a.to && start > a.to) return false
  }
  return true
}
function fmtYmd(d) {
  const p = (n) => String(n).padStart(2, '0')
  return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate())
}
const rangeShortcuts = [
  { text: '近 30 天', value: () => { const e = new Date(); const s = new Date(); s.setDate(s.getDate() - 29); return [fmtYmd(s), fmtYmd(e)] } },
  { text: '近 90 天', value: () => { const e = new Date(); const s = new Date(); s.setDate(s.getDate() - 89); return [fmtYmd(s), fmtYmd(e)] } },
  { text: '近一年', value: () => { const e = new Date(); const s = new Date(); s.setFullYear(s.getFullYear() - 1); return [fmtYmd(s), fmtYmd(e)] } },
  { text: '今年', value: () => [fmtYmd(new Date(new Date().getFullYear(), 0, 1)), fmtYmd(new Date())] }
]

const hasFilter = computed(() => {
  const a = applied.value
  return !!(a.beaconNo || a.terminalSn || a.point || a.from || a.to)
})
const emptyTextActive = computed(() => (hasFilter.value ? '没有符合条件的有效关系' : '暂无有效绑定关系'))
const emptyTextHistory = computed(() => (hasFilter.value ? '没有符合条件的历史关系' : '暂无历史关系'))
const filteredActive = computed(() => activeList.value.filter(matchRow))
const filteredHistory = computed(() => historyList.value.filter(matchRow))

function termModel(id) {
  const t = terminalById(id)
  return t ? t.model : '—'
}
function termPoint(id) {
  const t = terminalById(id)
  return (t && t.installPoint) || '未填安装位置'
}
function beaconPoint(id) {
  const b = beaconById(id)
  return (b && b.point) || '未填设标位置'
}
function goBeacon(no) {
  router.push({ path: '/biz_beacon', query: { kw: no, openDetail: '1' } })
}
function goTerminal(id) {
  if (id) router.push('/terminal-devices/' + id)
}
function capLabel(v) {
  if (!v) return '—'
  if (v === '已批准') return '支持远程控制'
  if (v === '不适用') return '不支持远程控制'
  return v
}

/* ---------- 向导 ---------- */
const wizard = ref(false)
const step = ref(0)
const mode = ref('first') // first | replace
const replaceSide = ref('beacon') // beacon：终端固定换航标；terminal：航标固定换终端
const replaceFrom = ref(null)
const result = ref(null)
const failInfo = ref(null)
const snap = ref({ beacon: {}, terminal: {} })
const picked = reactive({ terminalId: '', beaconId: '', reason: '', confirmed: false, effectiveTo: '' })

const wizardTitle = computed(() => {
  if (mode.value !== 'replace') return '新建绑定关系'
  return replaceSide.value === 'terminal' ? '更换绑定终端' : '更换绑定航标'
})
const pickedTerminal = computed(() => terminalById(picked.terminalId))
const pickedBeacon = computed(() => BEACONS.find((b) => b.id === picked.beaconId) || null)

function terminalReason(t) {
  if (isNanbao(t)) return '南保接入 · 仅接入数据，不可绑定'
  if (t.useStatus === 'stopped') return '设备已停用，不在授权范围'
  const cur = activeBindingOf(t.id)
  if (cur) return '已被「' + cur.beaconName + '」占用'
  return ''
}
function beaconReason(b) {
  if (b.archived) return '已归档，不在授权范围'
  const cur = activeList.value.find((x) => x.beaconId === b.id)
  if (cur) return '已被终端 ' + cur.terminalSn + ' 占用'
  return ''
}
const terminalCandidates = computed(() => {
  const oldId = replaceFrom.value ? replaceFrom.value.terminalId : ''
  return TERMINALS
    .filter((t) => !(replaceSide.value === 'terminal' && t.id === oldId))
    .map((t) => ({ t, reason: terminalReason(t) }))
})
const beaconCandidates = computed(() => {
  const oldId = replaceFrom.value ? replaceFrom.value.beaconId : ''
  return BEACONS
    .filter((b) => !(replaceSide.value === 'beacon' && b.id === oldId))
    .map((b) => ({ b, reason: beaconReason(b) }))
})
const canNext = computed(() => !!picked.terminalId && !!picked.beaconId)

const occupancyPass = computed(() => {
  const t = pickedTerminal.value
  const b = pickedBeacon.value
  if (!t || !b) return false
  const tCur = activeBindingOf(t.id)
  const tFree = !tCur || (replaceFrom.value && tCur.id === replaceFrom.value.id)
  const bCur = activeList.value.find((x) => x.beaconId === b.id)
  const bFree = !bCur || (replaceFrom.value && bCur.id === replaceFrom.value.id)
  return tFree && bFree && !isNanbao(t) && t.useStatus !== 'stopped' && !b.archived
})
const occupancyText = computed(() => {
  const t = pickedTerminal.value
  const b = pickedBeacon.value
  if (!t || !b) return '请选择终端与航标'
  const issues = []
  if (isNanbao(t)) issues.push('终端为南保接入，仅接入数据不可绑定')
  if (t.useStatus === 'stopped') issues.push('终端已停用，不在授权范围')
  if (b.archived) issues.push('航标已归档，不在授权范围')
  const tCur = activeBindingOf(t.id)
  if (tCur && (!replaceFrom.value || tCur.id !== replaceFrom.value.id)) issues.push('终端已被其他关系占用')
  const bCur = activeList.value.find((x) => x.beaconId === b.id)
  if (bCur && (!replaceFrom.value || bCur.id !== replaceFrom.value.id)) issues.push('航标已被其他关系占用')
  return issues.length ? issues.join('；') : '终端与航标当前均无冲突有效关系'
})
const channelPass = computed(() => !!(pickedTerminal.value && pickedTerminal.value.channel))

function openWizard() {
  resetWizard()
  if (applyRoutePreset()) return
  wizard.value = true
}
function applyRoutePreset() {
  const beaconId = String(route.query.beaconId || '')
  const beaconNo = String(route.query.beaconNo || '')
  const terminalId = String(route.query.terminalId || '')
  const byNo = beaconNo ? BEACONS.find((x) => x.no === beaconNo) : null
  if (byNo || beaconId) {
    const b = byNo || beaconById(beaconId)
    if (b && !b.archived) {
      const cur = activeList.value.find((x) => x.beaconId === b.id)
      resetWizard()
      if (cur) {
        mode.value = 'replace'
        replaceSide.value = 'terminal'
        replaceFrom.value = cur
        picked.beaconId = b.id
      } else {
        picked.beaconId = b.id
      }
      wizard.value = true
      return true
    }
  }
  if (terminalId) {
    const t = terminalById(terminalId)
    if (t) {
      const cur = activeBindingOf(t.id)
      resetWizard()
      if (cur) {
        mode.value = 'replace'
        replaceSide.value = 'beacon'
        replaceFrom.value = cur
        picked.terminalId = t.id
      } else if (!isNanbao(t) && t.useStatus !== 'stopped') {
        picked.terminalId = t.id
      }
      wizard.value = true
      return true
    }
  }
  return false
}
function openReplace(row) {
  resetWizard()
  mode.value = 'replace'
  replaceSide.value = 'beacon'
  replaceFrom.value = row
  picked.terminalId = row.terminalId
  wizard.value = true
}
function resetWizard() {
  step.value = 0
  result.value = null
  failInfo.value = null
  mode.value = 'first'
  replaceSide.value = 'beacon'
  replaceFrom.value = null
  Object.assign(picked, { terminalId: '', beaconId: '', reason: '', confirmed: false, effectiveTo: '' })
}

function buildConflicts() {
  const out = []
  const term = terminalById(picked.terminalId)
  const beacon = pickedBeacon.value
  if (!term) out.push('目标终端不存在或已被移除')
  if (!beacon) out.push('目标航标不存在或已被移除')
  if (term) {
    if (isNanbao(term)) out.push('终端 ' + term.sn + ' 为南保接入数据，仅可查看，不允许绑定')
    else if (term.useStatus === 'stopped') out.push('终端 ' + term.sn + ' 已停用，不在授权范围')
    const cur = activeBindingOf(term.id)
    if (cur && (!replaceFrom.value || cur.id !== replaceFrom.value.id)) {
      out.push('终端 ' + term.sn + ' 已被「' + cur.beaconName + '」占用（关系 ' + cur.id + '）')
    }
  }
  if (beacon) {
    if (beacon.archived) out.push('航标「' + beacon.name + '」已归档，不在授权范围')
    const bCur = activeList.value.find((x) => x.beaconId === beacon.id)
    if (bCur && (!replaceFrom.value || bCur.id !== replaceFrom.value.id)) {
      out.push('航标「' + beacon.name + '」已被终端 ' + bCur.terminalSn + ' 占用（关系 ' + bCur.id + '）')
    }
  }
  return out
}

function commit() {
  const conflicts = buildConflicts()
  if (conflicts.length) {
    failInfo.value = {
      at: '提交前占用与对象状态复核',
      conflicts,
      actual: replaceFrom.value
        ? replaceFrom.value.id + ' · ' + replaceFrom.value.beaconName + ' ↔ ' + replaceFrom.value.terminalSn + '（保持不变）'
        : '当前无生效关系，本次提交未创建任何关系',
      kept: '原关系、历史关系与操作日志均保持不变'
    }
    step.value = 2
    ElMessage.error('复核发现冲突，关系未生效')
    return
  }
  const isReplace = mode.value === 'replace'
  const operator = can('bind') ? '设备运维 · 陈工' : '系统'
  const reason = picked.reason.trim() || (isReplace ? '更换绑定' : '首次绑定')
  const b = addBinding({
    terminalId: picked.terminalId,
    beaconId: picked.beaconId,
    changeType: isReplace ? 'replace' : 'first',
    reason,
    operator,
    effectiveTo: picked.effectiveTo || ''
  })
  if (!b) {
    failInfo.value = {
      at: '关系写入',
      conflicts: ['关系写入被拒绝，目标终端或航标在提交瞬间已失效'],
      actual: replaceFrom.value ? replaceFrom.value.id + '（保持不变）' : '无生效关系',
      kept: '未写入新关系，历史关系与日志保持不变'
    }
    step.value = 2
    return
  }
  // 航标固定换终端：原关系需显式解除；终端固定换航标时 addBinding 已自动失效原关系
  if (isReplace && replaceSide.value === 'terminal' && replaceFrom.value) {
    unbind(replaceFrom.value.terminalId, '换绑终端：' + reason, operator)
  }
  result.value = b
  snap.value = snapshotOf(b)
  failInfo.value = null
  step.value = 2
  ElMessage.success(isReplace ? '换绑已生效' : '绑定关系已生效')
}
function retryAfterConflict() {
  refreshAll()
  resetWizard()
}

/* ---------- 历史详情 ---------- */
const historyDlg = ref(false)
const historyRow = ref(null)
function openHistory(row) {
  historyRow.value = row
  historyDlg.value = true
}

/* ---------- 解绑 ---------- */
const unbindDlg = ref(false)
const unbinding = ref(null)
const unbindReason = ref('')
const unbindAt = ref('')
let unbindClock = null
function stopUnbindClock() {
  if (unbindClock) { clearInterval(unbindClock); unbindClock = null }
}

function openUnbind(row) {
  unbinding.value = row
  unbindReason.value = ''
  unbindAt.value = fmtTime(Date.now())
  unbindDlg.value = true
  stopUnbindClock()
  unbindClock = setInterval(() => { unbindAt.value = fmtTime(Date.now()) }, 1000)
}
function commitUnbind() {
  if (!unbinding.value || !unbindReason.value.trim()) return
  unbind(unbinding.value.terminalId, unbindReason.value.trim(), '设备运维 · 陈工')
  ElMessage.success('解绑完成')
  stopUnbindClock()
  unbindDlg.value = false
  refreshDerived()
}
watch(unbindDlg, (open) => { if (!open) stopUnbindClock() })
onBeforeUnmount(stopUnbindClock)

onMounted(() => {
  if (route.query.beaconId || route.query.beaconNo || route.query.terminalId) applyRoutePreset()
})
</script>

<style scoped>
.filter-panel :deep(.el-form) { display: flex; align-items: center; flex-wrap: wrap; gap: 6px; }
.filter-panel :deep(.el-form-item) { margin-right: 0; margin-bottom: 0; }
.filter-panel :deep(.el-form-item__label) { padding-right: 4px; font-size: 12px; }
.filter-panel :deep(.el-input__inner) { padding-left: 8px; }
.filter-panel :deep(.el-form-item:last-child) { margin-left: auto; margin-right: 0; }
.filter-panel :deep(.el-button) { padding: 8px 9px; }
.planned { color: #b88230; }
.filter-panel :deep(.el-button .el-icon),
.filter-panel :deep(.el-input__icon) { width: 13px; height: 13px; font-size: 13px; }
.mono { font-family: Consolas, "Courier New", monospace; font-size: 12px; }
.small { font-size: 12px; }
.verify-line { margin-top: 3px; font-size: 11px; white-space: nowrap; }
.nb-tag {
  margin-left: 6px; padding: 0 5px; border-radius: 8px; font-size: 11px;
  color: #0b6fa8; background: #e8f6fd; border: 1px solid #bfe4f7;
}
.op-cell { display: flex; align-items: center; white-space: nowrap; }
.op-cell :deep(.el-button) { margin-left: 0; margin-right: 8px; }
.op-cell :deep(.el-button:last-child) { margin-right: 0; }
.fixed-box {
  border: 1px dashed #cfdcf0; background: #f7faff; border-radius: 6px;
  padding: 9px 12px; line-height: 1.5;
}
.fb-title { font-size: 12px; color: #8a99ad; }
.fb-main { font-size: 14px; font-weight: 600; color: #1f2d3d; }
.fb-meta { font-size: 12px; color: #6b7c90; }
.wz-body { display: grid; grid-template-columns: 1fr 1fr; gap: 18px 24px; min-height: 190px; }
.wz-full { grid-column: 1 / -1; border-top: 1px dashed #e9eef7; padding-top: 14px; }
.wz-col .kv { grid-template-columns: 92px minmax(0, 1fr); }
.verify-row { display: flex; flex-direction: column; gap: 8px; }
.vk { display: grid; grid-template-columns: 110px 260px minmax(0, 1fr); align-items: center; gap: 10px; font-size: 13px; }
.vk-name { color: #4a5c73; font-weight: 600; }
.vk-note { color: #8a99ad; font-size: 12px; }
.wz-result { text-align: center; padding: 8px 0 4px; }
.ok-icon { font-size: 44px; color: #01b27b; }
.fail-icon { font-size: 44px; color: #e05252; }
.ok-title { font-size: 16px; font-weight: 700; color: #1845a0; margin-top: 8px; }
.fail-title { color: #c0392b; }
.uniq-badge {
  display: inline-block; margin-top: 6px; font-size: 12px; line-height: 20px;
  padding: 0 9px; border-radius: 10px; color: #0a7a58;
  background: #e8f8f1; border: 1px solid #b9e6d4;
}
.snapshot { margin: 12px auto 0; max-width: 560px; text-align: left; background: #f7faff; border: 1px solid #e9eef7; border-radius: 6px; padding: 12px 14px; }
.snapshot .kv { grid-template-columns: 86px minmax(0, 1fr); }
.result-split { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; margin-top: 14px; text-align: left; }
.rs-card { border: 1px solid #e9eef7; border-radius: 6px; padding: 9px 11px; background: #fff; }
.rs-title { font-size: 12px; font-weight: 700; color: #1845a0; margin-bottom: 5px; }
.rs-line { font-size: 12px; color: #3d4f66; line-height: 1.65; }
.rs-line.muted { color: #8a99ad; }
.ok-dot {
  display: inline-block; width: 6px; height: 6px; border-radius: 50%;
  background: #01b27b; margin-right: 5px; vertical-align: middle;
}
.fail-step { font-size: 13px; color: #9a5b12; margin-top: 8px; }
.fail-box { margin: 10px auto 0; max-width: 620px; text-align: left; border: 1px solid #f4d7d2; background: #fff7f6; border-radius: 6px; padding: 10px 14px; }
.fail-sub { font-size: 12px; font-weight: 700; color: #b4462f; }
.fail-list { margin: 5px 0 0; padding-left: 18px; font-size: 13px; color: #7f3a2b; line-height: 1.8; }
.hd-head { display: flex; align-items: center; gap: 10px; margin-bottom: 12px; }
.hd-id { font-size: 14px; font-weight: 700; color: #1f2d3d; }
.hd-kv { grid-template-columns: 92px minmax(0, 1fr); }
.ub-impact { border: 1px solid #f1e2c8; background: #fffdf8; border-radius: 6px; padding: 9px 12px; margin-bottom: 12px; }
.ub-row { display: grid; grid-template-columns: 76px minmax(0, 1fr); gap: 10px; font-size: 12px; line-height: 1.8; color: #4a5c73; }
.ub-k { color: #9a7a44; }

/* 解绑确认：关系失效时间 */
.expiry-callout {
  background: #fffaf1; border: 1px solid #f3e0bd; border-left: 3px solid #e6a23c;
  border-radius: 6px; padding: 10px 14px 11px; margin-bottom: 14px;
}
.expiry-head { display: flex; align-items: center; gap: 10px; }
.expiry-label { font-size: 12px; color: #9a7a44; letter-spacing: .02em; }
.expiry-badge {
  font-size: 11px; line-height: 18px; padding: 0 7px; border-radius: 9px;
  color: #a86400; background: #fdf0d6; border: 1px solid #f2ddb6;
}
.expiry-time {
  font-family: Consolas, "Courier New", monospace; font-size: 22px; font-weight: 700;
  line-height: 1.35; color: #a86400; letter-spacing: .01em;
}
.expiry-sub { font-size: 12px; color: #8a99ad; line-height: 1.7; }
.expiry-sub .dot { margin: 0 5px; color: #c6d1df; }
.expiry-sub.warn { color: #b88230; }
</style>
<style>
.bind-select-popper {
  min-width: 460px;
}
.bind-select-popper .el-select-dropdown__item {
  height: auto;
  line-height: 1.45;
  padding: 7px 12px;
}
.bind-select-popper .el-select-dropdown__item.is-disabled {
  opacity: 1;
  background: #fafbfd;
}
.bind-select-popper .opt .opt-line {
  display: flex;
  align-items: center;
  gap: 8px;
}
.bind-select-popper .opt .opt-key {
  font-weight: 600;
  color: #1f2d3d;
}
.bind-select-popper .opt .opt-sub {
  color: #5b7ba3;
}
.bind-select-popper .opt .opt-meta {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-top: 2px;
  font-size: 12px;
  color: #7b8a9c;
  white-space: nowrap;
}
.bind-select-popper .opt .opt-point {
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 240px;
}
.bind-select-popper .opt .opt-time {
  margin-left: auto;
  color: #93a1b2;
}
.bind-select-popper .opt-block {
  margin-left: auto;
  font-size: 11px;
  line-height: 18px;
  padding: 0 7px;
  border-radius: 9px;
  color: #b4462f;
  background: #fff1ee;
  border: 1px solid #f6d3cd;
}
.bind-select-popper .opt.blocked .opt-key,
.bind-select-popper .opt.blocked .opt-sub { color: #9aa7b6; }
</style>
