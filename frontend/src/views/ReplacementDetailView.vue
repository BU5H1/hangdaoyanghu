<template>
  <div class="page-wrap" v-if="rep">
    <div class="tt-head" style="flex-wrap: wrap">
      <span class="bar"></span>
      <h3>{{ rep.title }}</h3>
      <el-tag size="small" effect="plain">{{ dLabel('REPLACE_KIND', rep.kind) }}</el-tag>
      <span class="sp"></span>
      <el-button text @click="router.push('/replacements')"><el-icon><Back /></el-icon> 返回航标更换</el-button>
    </div>

    <div class="panel" style="margin-bottom: 12px">
      <!-- 首行：更换单号 / 更换对象 / 来源 / 当前状态 -->
      <div class="sum-line">
        <div class="si">
          <span class="lb">更换单号</span>
          <span class="vl mono strong">{{ rep.id }}</span>
        </div>
        <div class="si">
          <span class="lb">更换对象</span>
          <span class="inline-link" @click="router.push('/biz_beacon')">{{ orig.beaconB ? orig.beaconB.name : '—' }}</span>
          <span class="arrow">→</span>
          <span>{{ newBeacon ? newBeacon.name : '待确定' }}</span>
        </div>
        <div class="si">
          <span class="lb">来源</span>
          <template v-if="rep.sourceId">
            <span class="inline-link" @click="gotoSource">{{ rep.source }} · {{ rep.sourceId }}</span>
          </template>
          <template v-else>{{ rep.source }}</template>
        </div>
        <div class="si">
          <span class="lb">当前状态</span>
          <el-tag size="small" :type="dTag(dTone('REPLACE_STATUS', rep.status))">{{ dLabel('REPLACE_STATUS', rep.status) }}</el-tag>
        </div>
        <div class="si"><span class="lb">作业单位</span>{{ rep.unit }}</div>
        <div class="si"><span class="lb">申请人</span>{{ rep.applicant }}</div>
        <div v-if="rep.approver" class="si"><span class="lb">审批人</span>{{ rep.approver }}</div>
        <div v-if="rep.planAt" class="si"><span class="lb">计划时间</span>{{ rep.planAt }}</div>
        <div v-if="rep.actualStart" class="si"><span class="lb">实际开始</span>{{ rep.actualStart }}</div>
        <div v-if="rep.actualEnd" class="si"><span class="lb">实际结束</span>{{ rep.actualEnd }}</div>
      </div>
      <div v-if="syncBad" class="sync-banner" :class="rep.sync.status === 'failed' ? 'bad' : 'warn'" style="margin-top: 10px">
        <div class="sb-main">
          <div class="sb-title">
            <el-tag size="small" :type="rep.sync.status === 'failed' ? 'danger' : 'warning'" effect="dark">待同步</el-tag>
            <b>{{ (rep.sync.objects || []).join('、') || '档案与绑定关系' }}</b>
          </div>
          <div class="muted sb-meta">
            失败原因：{{ rep.sync.reason || '—' }} · 上次尝试 {{ rep.sync.lastAt || '—' }} · 累计 {{ rep.sync.attempts || 1 }} 次<template v-if="rep.sync.lastBy"> · 上次复核 {{ rep.sync.lastBy }}</template>
          </div>
          <div class="muted sb-meta">授权人员复核后发起补办，补齐档案、位置与绑定关系。</div>
        </div>
        <span class="sp"></span>
        <el-button v-if="can('sync')" size="small" type="primary" plain @click="openRepairSync">复核并补办</el-button>
        <span v-else class="hint">需授权人员复核后补办</span>
      </div>
    </div>

    <!-- 7 节点进度 -->
    <div class="panel">
      <div class="progress-steps">
        <div
          v-for="(n, i) in REPLACE_NODES"
          :key="n.key"
          class="st"
          :class="{
            done: i < curIndex,
            current: i === curIndex && rep.status !== 'returned',
            returned: rep.status === 'returned' && i === curIndex
          }"
        >
          <span class="idx">{{ i + 1 }}</span>
          <span class="lb">{{ n.label }}</span>
          <span class="line" v-if="i < REPLACE_NODES.length - 1"></span>
        </div>
      </div>
      <div v-if="showReturnHint" class="hint warn">
        退回原因（{{ latestReturn.stage }} · {{ latestReturn.at }}）：{{ latestReturn.reason }}
      </div>
    </div>

    <!-- 两张航标卡 -->
    <div class="duo">
      <div class="panel obj-card">
        <div class="panel-head">
          <span class="t">原航标</span>
          <span class="sp"></span>
          <span class="muted mono">{{ orig.beaconB ? orig.beaconB.id : '—' }}</span>
        </div>
        <div class="kv">
          <span class="k">编码</span><span class="v mono">{{ orig.beaconB ? orig.beaconB.no : '—' }}</span>
          <span class="k">名称</span><span class="v">{{ orig.beaconB ? orig.beaconB.name : '—' }}</span>
          <span class="k">标体类型</span><span class="v">{{ orig.beaconB ? orig.beaconB.type : '—' }}</span>
          <span class="k">坐标</span><span class="v mono">{{ orig.beaconB ? orig.beaconB.coord : '—' }}</span>
          <span class="k">设标记录</span><span class="v">{{ origSetRecord }}</span>
          <span class="k">关联终端</span><span class="v mono">{{ origTerminal }}</span>
        </div>
      </div>
      <div class="panel obj-card">
        <div class="panel-head">
          <span class="t">新航标</span>
          <span class="sp"></span>
          <el-tag v-if="!newBeacon" size="small" type="warning" effect="plain">待建档</el-tag>
          <span v-else class="muted mono">{{ newBeacon.id }}</span>
        </div>
        <div class="kv">
          <span class="k">编码</span><span class="v mono">{{ newCodeText }}</span>
          <span class="k">名称</span><span class="v">{{ newNameText }}</span>
          <span class="k">标体类型</span><span class="v">{{ newField('type') || '待确定' }}</span>
          <span class="k">坐标</span><span class="v mono">{{ newField('coord') || '待确定' }}</span>
          <span class="k">设标记录</span><span class="v">{{ newSetRecord }}</span>
          <span class="k">关联终端</span><span class="v mono">{{ newField('terminal') || '待绑定' }}</span>
        </div>
        <div v-if="!newBeacon" class="hint" style="padding: 0 14px 12px">验收前必须补全新标对象与编码；此处数值来自建议值／申请值。</div>
      </div>
    </div>

    <!-- 四组值对比 -->
    <div class="panel">
      <div class="panel-head">
        <span class="t">值对比（建议 → 申请 → 实装 → 验收）</span>
        <span class="sp"></span>
        <span class="muted">与上一组不同以琥珀色标注</span>
      </div>
      <table class="value-compare">
        <thead>
          <tr>
            <th>字段</th>
            <th>建议值</th>
            <th>申请值</th>
            <th>实装值</th>
            <th>验收值</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="v in rep.values" :key="v.field">
            <td class="field">{{ fieldLabel(v.field) }}</td>
            <td>{{ v.suggest || '—' }}</td>
            <td :class="{ diff: isDiff(v, 'apply') }">
              {{ v.apply || '—' }}
              <div v-if="isDiff(v, 'apply') && v.note" class="hint">{{ v.note }}</div>
            </td>
            <td :class="{ diff: isDiff(v, 'actual') }">
              {{ v.actual || '—' }}
              <div v-if="isDiff(v, 'actual') && v.note" class="hint">{{ v.note }}</div>
            </td>
            <td :class="{ diff: isDiff(v, 'accept') }">{{ v.accept || '—' }}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="split-2" style="grid-template-columns: 1fr 1fr">
      <div>
        <div class="panel">
          <div class="panel-head"><span class="t">器材凭证</span></div>
          <el-table :data="rep.materials || []" size="small" border class="dense-table">
            <el-table-column prop="code" label="编码" width="108" />
            <el-table-column label="名称" min-width="130">
              <template #default="{ row }">
                <div>{{ row.name }}</div>
                <div v-if="row.spec" class="muted" style="font-size: 12px">{{ row.spec }}</div>
              </template>
            </el-table-column>
            <el-table-column prop="qty" label="数量" width="64" />
            <el-table-column prop="unit" label="单位" width="60" />
            <el-table-column label="领用" width="106">
              <template #default="{ row }">
                <el-tag size="small" :type="dTag(dTone('ISSUE_STATUS', row.issueStatus))">{{ dLabel('ISSUE_STATUS', row.issueStatus) }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column label="领用单号" width="150">
              <template #default="{ row }">
                <div>{{ row.issueNo || '—' }}</div>
                <div v-if="row.voucher" class="muted" style="font-size: 12px">{{ row.voucher }}</div>
              </template>
            </el-table-column>
            <el-table-column label="领用后库存" width="96">
              <template #default="{ row }">{{ row.stockAfter == null ? '—' : row.stockAfter }}</template>
            </el-table-column>
          </el-table>
        </div>

        <div class="panel">
          <div class="panel-head"><span class="t">旧标回收</span></div>
          <div class="kv">
            <span class="k">回收状态</span><span class="v">{{ rep.recycle.status }}</span>
            <span class="k">回收清单</span><span class="v">{{ rep.recycle.list || '—' }}</span>
            <span class="k">回收人</span><span class="v">{{ rep.recycle.operator || '—' }}</span>
            <span class="k">回收时间</span><span class="v">{{ rep.recycle.at || '—' }}</span>
            <span class="k">回收照片</span>
            <span class="v">
              <template v-if="rep.recycle.photos && rep.recycle.photos.length">
                <el-tag v-for="p in rep.recycle.photos" :key="p" size="small" style="margin-right: 4px">{{ p }}</el-tag>
              </template>
              <span v-else class="muted">—</span>
            </span>
          </div>
        </div>
      </div>

      <div>
        <div class="panel">
          <div class="panel-head"><span class="t">新标布设附件</span></div>
          <div class="kv">
            <span class="k">坐标记录</span>
            <span class="v mono">{{ coordFiles.length ? coordFiles.join('、') : '—' }}</span>
            <span class="k">现场照片</span>
            <span class="v">
              <template v-if="rep.attachments && rep.attachments.photos && rep.attachments.photos.length">
                <el-tag v-for="p in rep.attachments.photos" :key="p" size="small" style="margin-right: 4px">{{ p }}</el-tag>
              </template>
              <span v-else class="muted">—</span>
            </span>
            <span class="k">终端绑定</span><span class="v">{{ (rep.attachments && rep.attachments.terminal) || '—' }}</span>
            <span class="k">遥测核验</span><span class="v">{{ (rep.attachments && rep.attachments.verify) || '—' }}</span>
          </div>
        </div>

        <div class="panel">
          <div class="panel-head"><span class="t">操作时间线</span></div>
          <el-timeline class="op-timeline">
            <el-timeline-item v-for="(t, i) in rep.timeline" :key="i" :timestamp="t.at">
              <div><b>{{ t.action }}</b> · {{ t.operator }}</div>
              <div v-if="t.note" class="muted">{{ t.note }}</div>
            </el-timeline-item>
          </el-timeline>
        </div>
      </div>
    </div>

    <!-- 归档前后对比 -->
    <div v-if="rep.status === 'archived'" class="panel">
      <div class="panel-head"><span class="t">归档对比</span></div>
      <table class="value-compare">
        <thead>
          <tr><th>对象</th><th>编码</th><th>坐标</th><th>标体类型</th><th>关联终端</th><th>生效时间</th></tr>
        </thead>
        <tbody>
          <tr>
            <td class="field">更换前</td>
            <td>{{ orig.beaconB ? orig.beaconB.no : '—' }}</td>
            <td>{{ orig.beaconB ? orig.beaconB.coord : '—' }}</td>
            <td>{{ orig.beaconB ? orig.beaconB.type : '—' }}</td>
            <td>{{ origTerminal }}</td>
            <td>{{ origRelationAt }}</td>
          </tr>
          <tr>
            <td class="field">更换后</td>
            <td>{{ acceptRow('code') || (newBeacon ? newBeacon.no : '—') }}</td>
            <td>{{ acceptRow('coord') || (newBeacon ? newBeacon.coord : '—') }}</td>
            <td>{{ acceptRow('type') || (newBeacon ? newBeacon.type : '—') }}</td>
            <td>{{ acceptRow('terminal') || '—' }}</td>
            <td>{{ rep.nodes.archive ? rep.nodes.archive.at : '—' }}</td>
          </tr>
        </tbody>
      </table>
      <div class="hint">关系生效时间对比：原终端解绑 {{ rep.nodes.accept ? rep.nodes.accept.at : '—' }} · 新终端绑定 {{ acceptRow('terminal') || '待绑定' }} · 档案生效 {{ rep.nodes.archive ? rep.nodes.archive.at : '—' }}</div>
      <div class="lookup-row">
        <span class="muted">回查更换单：</span>
        <el-link type="primary" :underline="false" @click="lookupByBeacon(orig.beaconB && orig.beaconB.no)">按原标 {{ orig.beaconB ? orig.beaconB.no : '—' }}</el-link>
        <span class="sep">·</span>
        <el-link type="primary" :underline="false" @click="lookupByBeacon(acceptRow('code') || (newBeacon && newBeacon.no))">按新标 {{ acceptRow('code') || (newBeacon ? newBeacon.no : '—') }}</el-link>
        <template v-if="rep.source === '预警' && rep.sourceId">
          <span class="sep">·</span>
          <el-link type="primary" :underline="false" @click="lookupBySource">按关联预警 {{ rep.sourceId }}</el-link>
        </template>
      </div>
    </div>

    <!-- 退回与版本 -->
    <div class="panel">
      <div class="panel-head">
        <span class="t">退回与版本</span>
        <span class="sp"></span>
        <span class="muted">共 {{ (rep.versions || []).length }} 个版本 · 退回 {{ returnsList.length }} 次</span>
      </div>
      <div v-if="returnsList.length" class="ret-list">
        <div v-for="(t, i) in returnsList" :key="'ret' + i" class="ret-item">
          <div class="ret-head">
            <el-tag size="small" type="danger" effect="plain">{{ t.stage }}退回</el-tag>
            <span class="muted">{{ t.at }} · {{ t.by }} · 针对 v{{ t.version }}</span>
          </div>
          <div class="ret-text">{{ t.reason }}</div>
        </div>
      </div>
      <div v-else class="hint" style="padding: 0 14px 10px">暂无退回记录。</div>
      <table class="value-compare list-table">
        <thead>
          <tr><th>版本</th><th>提交时间</th><th>提交人</th><th>阶段</th><th>说明</th></tr>
        </thead>
        <tbody>
          <tr v-for="v in rep.versions" :key="'v' + v.v">
            <td class="field">v{{ v.v }}</td>
            <td>{{ v.at }}</td>
            <td>{{ v.by }}</td>
            <td>{{ dLabel('REPLACE_STATUS', v.status) }}</td>
            <td>{{ v.note || '—' }}</td>
          </tr>
        </tbody>
      </table>
      <template v-if="versionDiff.length">
        <div class="hint" style="padding: 10px 14px 6px">最新版本相对上一版本的变更</div>
        <table class="value-compare list-table">
          <thead>
            <tr><th>项目</th><th>上一版</th><th>本次提交</th></tr>
          </thead>
          <tbody>
            <tr v-for="(d, i) in versionDiff" :key="'d' + i">
              <td class="field">{{ d.label }}</td>
              <td>{{ d.from }}</td>
              <td class="diff">{{ d.to }}</td>
            </tr>
          </tbody>
        </table>
      </template>
    </div>

    <!-- 动作区 -->
    <div class="panel stage-acts">
      <template v-if="rep.status === 'pendingApprove'">
        <template v-if="can('replaceApprove')">
          <el-button type="primary" @click="openStep('approve')">审批通过</el-button>
          <el-button @click="openStep('reject')">退回</el-button>
        </template>
        <span v-else class="hint">审批由航道航标科执行</span>
      </template>
      <template v-else-if="rep.status === 'approved'">
        <el-button v-if="can('replaceApprove')" type="primary" @click="openStep('dispatch')">派工</el-button>
        <span v-else class="hint">派工由航道航标科执行</span>
      </template>
      <template v-else-if="rep.status === 'dispatched'">
        <el-button v-if="can('issue')" type="primary" @click="openStep('issue')">领用登记</el-button>
        <span v-else class="hint">领用与旧标回收登记由物资岗执行</span>
      </template>
      <template v-else-if="rep.status === 'issuing'">
        <el-button v-if="can('replaceApply')" type="primary" @click="openStep('execute')">进入执行</el-button>
      </template>
      <template v-else-if="rep.status === 'executing'">
        <el-button v-if="can('replaceApply')" type="primary" @click="openStep('fill')">执行填报</el-button>
        <el-button v-if="can('replaceApply')" @click="trySubmitAccept">提交验收</el-button>
        <span v-if="missingFill.length" class="hint">提交验收还缺：{{ missingFill.join('、') }}</span>
      </template>
      <template v-else-if="rep.status === 'toAccept'">
        <el-button v-if="can('replaceAccept')" type="primary" @click="openStep('accept')">验收</el-button>
        <span v-if="missingAccept.length" class="hint">验收前还缺：{{ missingAccept.join('、') }}</span>
        <span v-else-if="!can('replaceAccept')" class="hint">验收由航道航标科、复核人员或设备运维执行</span>
      </template>
      <template v-else-if="rep.status === 'archived'">
        <span class="hint">更换单已归档，附件版本与关系生效历史保留。</span>
      </template>
      <template v-else-if="rep.status === 'returned'">
        <el-button v-if="can('replaceApply')" type="primary" @click="openResubmit">重新提交申请</el-button>
        <span class="hint">修改申请值后重新提交，审批时可见与上一版本的差异。</span>
      </template>
      <template v-else>
        <span class="hint">当前状态无可用动作。</span>
      </template>
    </div>

    <!-- 步骤弹层 -->
    <el-dialog v-model="stepDialog" :title="stepTitle" width="600px">
      <div v-if="stepKind === 'fill'" class="notice warn" style="margin-bottom: 10px">
        <template v-if="fillRemaining.length">还缺：{{ fillRemaining.join('、') }}</template>
        <template v-else>必需项已齐，可保存后提交验收。</template>
      </div>
      <div v-else-if="stepKind === 'submitAccept'" class="notice warn" style="margin-bottom: 10px">
        <template v-if="missingFill.length">未完成执行填报，还缺：{{ missingFill.join('、') }}</template>
        <template v-else>执行填报已齐，可提交验收。</template>
      </div>
      <div v-else-if="stepKind === 'accept'" class="notice warn" style="margin-bottom: 10px">
        <template v-if="missingAccept.length">数据尚缺：{{ missingAccept.join('、') }}（补齐后方可验收通过，也可先退回）</template>
        <template v-else>数据齐备，请逐项勾选核对项后验收通过。</template>
      </div>
      <el-form label-width="104px">
        <template v-if="stepKind === 'fill'">
          <el-form-item label="新标坐标">
            <el-input v-model="stepForm.coord" placeholder="经度, 纬度，如 110.5912, 19.1420" />
          </el-form-item>
          <el-form-item label="旧标回收">
            <el-input v-model="stepForm.recycleList" placeholder="回收清单，如 旧浮标 1 座（报废）" />
          </el-form-item>
          <el-form-item label="现场照片">
            <div style="width: 100%">
              <el-tag v-for="p in stepForm.photos" :key="p" size="small" style="margin-right: 4px">{{ p }}</el-tag>
              <el-button size="small" @click="stepForm.photos.push('布设照片_' + (stepForm.photos.length + 1) + '.jpg')">添加照片</el-button>
            </div>
          </el-form-item>
          <el-form-item label="新标终端">
            <el-input v-model="stepForm.terminal" placeholder="终端序列号（未绑定或可换绑）" />
          </el-form-item>
          <el-form-item label="作业结果">
            <el-input v-model="stepForm.result" type="textarea" :rows="2" placeholder="作业结果" />
          </el-form-item>
        </template>

        <template v-else-if="stepKind === 'accept'">
          <el-form-item label="核对项">
            <el-checkbox-group v-model="stepForm.checks">
              <el-checkbox label="coord">坐标与申请值一致或已说明</el-checkbox>
              <el-checkbox label="material">物资单据齐全</el-checkbox>
              <el-checkbox label="recycle">旧标已回收登记</el-checkbox>
              <el-checkbox label="terminal">终端绑定与遥测核验</el-checkbox>
            </el-checkbox-group>
          </el-form-item>
        </template>

        <el-form-item :label="stepKind === 'approve' || stepKind === 'accept' ? '意见' : '说明'">
          <el-input v-model="stepForm.note" type="textarea" :rows="2" :placeholder="stepKind === 'reject' || stepKind === 'submitAccept' || stepKind === 'acceptReturn' ? '必填' : '选填'" />
        </el-form-item>
      </el-form>
      <div v-if="stepKind === 'accept' && stepForm.checks.length < 4" class="notice warn" style="margin-top: 6px">
        尚有 {{ 4 - stepForm.checks.length }} 项未勾选，验收通过不可用。
      </div>
      <template #footer>
        <el-button @click="stepDialog = false">取消</el-button>
        <el-button v-if="stepKind === 'accept'" type="danger" plain :disabled="!stepForm.note.trim()" @click="doAcceptReturn">验收退回</el-button>
        <el-button type="primary" :disabled="primaryDisabled" @click="doStep">{{ stepOkText }}</el-button>
      </template>
    </el-dialog>

    <!-- 同步补办（授权人员复核） -->
    <el-dialog v-model="syncDialog" title="复核并补办" width="560px">
      <div class="notice warn" style="margin-bottom: 10px">
        受影响对象：{{ (rep.sync.objects || []).join('、') || '—' }}<br />
        失败原因：{{ rep.sync.reason || '—' }} · 上次尝试 {{ rep.sync.lastAt || '—' }} · 累计 {{ rep.sync.attempts || 1 }} 次
      </div>
      <el-form label-width="96px">
        <el-form-item label="复核意见" required>
          <el-input v-model="syncNote" type="textarea" :rows="3" placeholder="说明核对结果与补办范围，如：档案编码与位置已核对，补写绑定关系" />
        </el-form-item>
      </el-form>
      <div class="hint">补办将重放档案、位置与绑定关系同步，并记录本次复核人与时间。</div>
      <template #footer>
        <el-button @click="syncDialog = false">取消</el-button>
        <el-button type="primary" @click="doRepairSync">发起补办</el-button>
      </template>
    </el-dialog>

    <!-- 重新提交申请 -->
    <el-dialog v-model="resubmitDialog" title="重新提交更换申请" width="640px">
      <div class="notice warn" style="margin-bottom: 10px">
        退回意见：{{ latestReturn ? latestReturn.reason : '—' }}（修改后提交将生成新版本并回到待审批）
      </div>
      <el-form label-width="104px">
        <el-form-item label="计划时间" required>
          <el-date-picker v-model="resubmitForm.planAt" type="date" value-format="YYYY-MM-DD" placeholder="选择日期" style="width: 100%" />
        </el-form-item>
        <el-form-item label="作业单位" required>
          <el-select v-model="resubmitForm.unit" placeholder="选择单位" style="width: 100%">
            <el-option v-for="u in UNITS" :key="u" :label="u" :value="u" />
          </el-select>
        </el-form-item>
        <el-form-item v-if="rep.kind === 'newCode'" label="拟更换对象" required>
          <el-select v-model="resubmitForm.newBeaconId" placeholder="选择新标对象" style="width: 100%">
            <el-option v-for="b in BEACONS.filter((x) => !x.archived)" :key="b.id" :label="`${b.name} ${b.no}`" :value="b.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="物资需求" required>
          <div style="width: 100%">
            <div v-for="(m, i) in resubmitForm.materials" :key="'m' + i" class="mt-row">
              <el-select v-model="m.code" placeholder="器材" style="flex: 1 1 auto">
                <el-option v-for="o in MATERIALS" :key="o.code" :label="`${o.name} ${o.spec}`" :value="o.code" />
              </el-select>
              <el-input-number v-model="m.qty" :min="1" :max="99" size="default" style="width: 96px" />
              <el-button text type="danger" :disabled="resubmitForm.materials.length <= 1" @click="resubmitForm.materials.splice(i, 1)">删除</el-button>
            </div>
            <el-button size="small" @click="resubmitForm.materials.push({ code: '', name: '', spec: '', qty: 1, unit: '件' })">添加物资</el-button>
          </div>
        </el-form-item>
        <el-form-item label="说明">
          <el-input v-model="resubmitForm.reasonNote" type="textarea" :rows="2" placeholder="本次修改说明" />
        </el-form-item>
      </el-form>
      <div v-if="resubmitMissing.length" class="notice warn" style="margin-top: 6px">还缺：{{ resubmitMissing.join('、') }}</div>
      <template #footer>
        <el-button @click="resubmitDialog = false">取消</el-button>
        <el-button type="primary" :disabled="resubmitMissing.length > 0" @click="doResubmit">提交审批</el-button>
      </template>
    </el-dialog>
  </div>

  <div v-else class="page-wrap">
    <div class="panel empty-box"><div>未找到该更换单</div></div>
  </div>
</template>

<script setup>
import { computed, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import {
  BEACONS,
  MATERIALS,
  REPLACE_KIND,
  REPLACE_NODES,
  REPLACE_STEP_INDEX,
  REPLACEMENTS,
  UNITS,
  dLabel,
  dTag,
  dTone,
  ensureReplacementMeta,
  missingReplacementAccept,
  missingReplacementFill,
  replacementById,
  replacementVersionDiff,
  repairReplacementSync,
  resubmitReplacement,
  returnReplacement,
  reviewReplacementAccept,
  saveReplacementFill,
  stepReplacement,
  submitReplacementAccept,
  useBeaconRole
} from '../mock/beacon-ops'

const route = useRoute()
const router = useRouter()
const { can } = useBeaconRole()

const rep = computed(() => {
  const hit = REPLACEMENTS.find((r) => r.id === route.params.id) || replacementById(route.params.id) || null
  return ensureReplacementMeta(hit)
})
const orig = computed(() => {
  const b = rep.value ? BEACONS.find((x) => x.id === rep.value.originalBeaconId) : null
  return { beaconB: b }
})
const valRow = (field) => (rep.value && rep.value.values ? rep.value.values.find((v) => v.field === field) || null : null)
const pickStage = (field, keys = ['accept', 'actual', 'apply', 'suggest']) => {
  const row = valRow(field)
  if (!row) return ''
  for (const k of keys) if (row[k]) return row[k]
  return ''
}
const newBeacon = computed(() => {
  if (!rep.value || !rep.value.newBeaconId) return null
  if (rep.value.newBeaconId === rep.value.originalBeaconId) return orig.value.beaconB
  const hit = BEACONS.find((x) => x.id === rep.value.newBeaconId)
  if (hit) return hit
  /* 正式编码新设：新编码尚未建档，按 实装 → 验收 → 申请 → 建议 逐级兜底展示 */
  const base = orig.value.beaconB
  return {
    id: rep.value.newBeaconId,
    no: pickStage('code'),
    name: (base ? base.name : '新标') + '（新设）',
    type: pickStage('type'),
    coord: pickStage('coord'),
    light: pickStage('light')
  }
})
const newField = (field) => {
  if (field === 'terminal') return pickStage('terminal')
  const b = newBeacon.value
  if (b) {
    const m = { code: b.no, type: b.type, coord: b.coord }
    if (m[field]) return m[field]
  }
  return pickStage(field)
}
const newCodeText = computed(() => {
  const b = newBeacon.value
  if (b && b.no) return b.no
  const apply = pickStage('code', ['apply'])
  if (apply) return apply
  const s = pickStage('code')
  return s ? s + '（建议）' : '待确定'
})
const newNameText = computed(() => (newBeacon.value && newBeacon.value.name) || '待确定')
const origSetRecord = computed(() => {
  const b = orig.value.beaconB
  if (!b) return '—'
  const seg = []
  if (b.setAt) seg.push(b.setAt)
  if (b.light) seg.push(b.light)
  if (b.range) seg.push(`射程 ${b.range}`)
  return seg.length ? seg.join(' · ') : '—'
})
/* 原标关联终端取“建议值”（建议值即更换前现状），新编码新设时申请/实装值才是新终端 */
const origTerminal = computed(() => {
  const row = valRow('terminal')
  return (row && (row.suggest || row.apply)) || pickStage('terminal') || '—'
})
/* 更换前的关系生效时间 = 原终端绑定生效时间（termAt/bindAt，退到设标日期） */
const origRelationAt = computed(() => {
  const b = orig.value.beaconB
  if (!b) return '—'
  return b.termAt || b.bindAt || (b.setAt ? `${b.setAt} 09:30:00` : '—')
})
const newSetRecord = computed(() => {
  if (!rep.value) return '—'
  const seg = []
  const light = pickStage('light') || (newBeacon.value && newBeacon.value.light) || '灯质待定'
  const at = rep.value.actualEnd || rep.value.actualStart || rep.value.planAt
  if (at) seg.push(String(at).slice(0, 10))
  if (light) seg.push(light)
  const b = newBeacon.value
  if (b && b.range) seg.push(`射程 ${b.range}`)
  if (!seg.length) return '待确定'
  const planned = ['draft', 'pendingApprove', 'approved', 'dispatched', 'issuing'].includes(rep.value.status)
  return seg.join(' · ') + (planned ? '（计划）' : '')
})

const coordFiles = computed(() => {
  const a = (rep.value && rep.value.attachments) || {}
  if (Array.isArray(a.coords)) return a.coords
  return a.coord ? [a.coord] : []
})
const curIndex = computed(() => {
  if (!rep.value) return 0
  const i = REPLACE_STEP_INDEX[rep.value.status]
  return i == null ? 0 : Math.min(6, i)
})

const syncBad = computed(() => !!rep.value && rep.value.sync && rep.value.sync.status !== 'synced')

/* ===== 退回记录 / 版本 / 缺项 ===== */
const returnsList = computed(() => (rep.value && rep.value.returns) || [])
const latestReturn = computed(() => {
  const list = returnsList.value
  if (list.length) return list[list.length - 1]
  const r = rep.value && rep.value.returned
  return r ? { reason: r.reason, at: r.at, by: r.operator, stage: '审批', version: 1 } : null
})
const showReturnHint = computed(() => {
  if (!rep.value || !latestReturn.value) return false
  if (rep.value.status === 'returned') return true
  return rep.value.status === 'executing' && latestReturn.value.stage === '验收'
})
const missingFill = computed(() => (rep.value ? missingReplacementFill(rep.value) : []))
const missingAccept = computed(() => (rep.value ? missingReplacementAccept(rep.value) : []))
const versionDiff = computed(() => (rep.value ? replacementVersionDiff(rep.value) : []))

const fillRemaining = computed(() => {
  const out = []
  if (!String(stepForm.coord || '').trim()) out.push('新标坐标')
  if (!String(stepForm.recycleList || '').trim()) out.push('旧标回收清单')
  if (stepForm.photos.length < 2) out.push('现场照片（至少 2 张）')
  if (rep.value && rep.value.kind !== 'keepIdentity' && !String(stepForm.terminal || '').trim()) out.push('新标终端')
  if (!String(stepForm.result || '').trim()) out.push('作业结果')
  return out
})

const resubmitDialog = ref(false)
const resubmitForm = reactive({ planAt: '', unit: '', newBeaconId: '', reasonNote: '', materials: [] })
const resubmitMissing = computed(() => {
  const out = []
  if (!resubmitForm.planAt) out.push('计划时间')
  if (!resubmitForm.unit) out.push('作业单位')
  if (!resubmitForm.materials.length) out.push('物资需求')
  if (rep.value && rep.value.kind === 'newCode' && !resubmitForm.newBeaconId) out.push('拟更换对象')
  if (resubmitForm.materials.some((m) => !m.code || !m.qty)) out.push('物资明细')
  return out
})

function openResubmit() {
  const r = rep.value
  if (!r) return
  resubmitForm.planAt = r.planAt || ''
  resubmitForm.unit = r.unit || ''
  resubmitForm.newBeaconId = r.newBeaconId || ''
  resubmitForm.reasonNote = r.reasonNote || ''
  resubmitForm.materials = (r.materials || []).map((m) => ({ code: m.code, name: m.name, spec: m.spec, qty: m.qty, unit: m.unit }))
  if (!resubmitForm.materials.length) resubmitForm.materials.push({ code: '', name: '', spec: '', qty: 1, unit: '件' })
  resubmitDialog.value = true
}

function doResubmit() {
  if (resubmitMissing.value.length) {
    ElMessage.warning('还缺：' + resubmitMissing.value.join('、'))
    return
  }
  const mats = resubmitForm.materials.map((m) => {
    const hit = MATERIALS.find((x) => x.code === m.code)
    return { code: m.code, name: hit ? hit.name : m.name, spec: hit ? hit.spec : m.spec, qty: m.qty, unit: hit ? hit.unit : m.unit }
  })
  const res = resubmitReplacement(rep.value.id, {
    planAt: resubmitForm.planAt,
    unit: resubmitForm.unit,
    newBeaconId: rep.value.kind === 'newCode' ? resubmitForm.newBeaconId : undefined,
    reasonNote: resubmitForm.reasonNote,
    materials: mats,
    note: resubmitForm.reasonNote || '重新提交'
  })
  if (!res.ok) {
    ElMessage.warning('还缺：' + res.missing.join('、'))
    return
  }
  resubmitDialog.value = false
  ElMessage.success('已重新提交，当前版本 v' + rep.value.versions.length)
}

function trySubmitAccept() {
  if (missingFill.value.length) {
    ElMessage.warning('未完成执行填报，还缺：' + missingFill.value.join('、'))
    openStep('fill')
    return
  }
  openStep('submitAccept')
}

function fieldLabel(f) {
  return { code: '编码', coord: '坐标', type: '标体类型', light: '灯质灯色', terminal: '关联终端' }[f] || f
}

function acceptRow(field) {
  const v = rep.value && rep.value.values ? rep.value.values.find((x) => x.field === field) : null
  return v ? v.accept || v.actual : ''
}

function isDiff(v, key) {
  if (!rep.value) return false
  const order = ['suggest', 'apply', 'actual', 'accept']
  const i = order.indexOf(key)
  if (i <= 0) return false
  const prev = v[order[i - 1]]
  return !!v[key] && !!prev && v[key] !== prev
}

function gotoSource() {
  if (rep.value.source === '预警') router.push(`/beacon-event/${rep.value.sourceId}`)
  else ElMessage.info('来源记录：' + rep.value.sourceId)
}

/* 回查：按原标/新标编码或关联预警跳到更换单列表（带筛选条件） */
function lookupByBeacon(no) {
  if (!no || no === '—') return ElMessage.info('暂无可用编码')
  router.push({ path: '/replacements', query: { beacon: no } })
}

function lookupBySource() {
  router.push({ path: '/replacements', query: { order: rep.value.sourceId } })
}

/* 补办：授权人员复核后发起 */
const syncDialog = ref(false)
const syncNote = ref('')

function openRepairSync() {
  syncNote.value = ''
  syncDialog.value = true
}

function doRepairSync() {
  if (!syncNote.value.trim()) return ElMessage.warning('请填写复核意见')
  const res = repairReplacementSync(rep.value.id, syncNote.value.trim())
  if (!res.ok) return ElMessage.warning(res.msg || '补办失败')
  syncDialog.value = false
  ElMessage.success('已复核补办，档案、位置与绑定关系已补齐')
}

const stepDialog = ref(false)
const stepKind = ref('')
const stepForm = reactive({ coord: '', recycleList: '', photos: [], terminal: '', result: '', note: '', checks: [] })

const stepTitle = computed(
  () =>
    ({
      approve: '审批更换单',
      reject: '退回更换单',
      dispatch: '派工',
      issue: '领用登记',
      execute: '进入执行',
      fill: '执行填报',
      submitAccept: '提交验收',
      accept: '验收核对'
    }[stepKind.value] || '处理')
)

const stepOkText = computed(() => ({ approve: '审批通过', reject: '确认退回', dispatch: '确认派工', issue: '确认领用', execute: '开始执行', fill: '保存填报', submitAccept: '提交验收', accept: '验收通过' }[stepKind.value] || '确认'))

const primaryDisabled = computed(() => {
  if (stepKind.value === 'accept') return stepForm.checks.length < 4 || missingAccept.value.length > 0
  if (stepKind.value === 'reject') return !stepForm.note.trim()
  return false
})

function openStep(kind) {
  stepKind.value = kind
  stepForm.coord = ''
  stepForm.recycleList = ''
  stepForm.photos = []
  stepForm.terminal = ''
  stepForm.result = ''
  stepForm.note = ''
  stepForm.checks = []
  if (kind === 'fill' && rep.value) {
    const r = rep.value
    const row = (f) => (r.values || []).find((v) => v.field === f) || {}
    stepForm.coord = row('coord').actual || ''
    stepForm.recycleList = (r.recycle && r.recycle.list) || ''
    stepForm.photos = [...(((r.attachments || {}).photos) || [])]
    stepForm.terminal = (r.attachments || {}).terminal || row('terminal').actual || ''
    stepForm.result = r.result || ''
  }
  stepDialog.value = true
}

function doStep() {
  const id = rep.value.id
  if (stepKind.value === 'approve') {
    stepReplacement(id, 'approve', { note: stepForm.note })
    ElMessage.success('审批通过，进入派工')
  } else if (stepKind.value === 'reject') {
    const res = returnReplacement(id, stepForm.note)
    if (!res.ok) {
      ElMessage.warning('还缺：' + res.missing.join('、'))
      return
    }
    ElMessage.success('已退回，意见与新版本已保留')
  } else if (stepKind.value === 'dispatch') {
    stepReplacement(id, 'dispatch', { note: stepForm.note })
    ElMessage.success('已派工')
  } else if (stepKind.value === 'issue') {
    stepReplacement(id, 'issue', { note: stepForm.note })
    ElMessage.success('领用登记完成')
  } else if (stepKind.value === 'execute') {
    stepReplacement(id, 'execute', { note: stepForm.note })
    ElMessage.success('已进入执行')
  } else if (stepKind.value === 'fill') {
    const res = saveReplacementFill(id, {
      coord: stepForm.coord,
      recycleList: stepForm.recycleList,
      photos: [...stepForm.photos],
      terminal: stepForm.terminal,
      result: stepForm.result
    })
    if (!res.ok) {
      ElMessage.warning('还缺：' + res.missing.join('、'))
      return
    }
    if (res.missing.length) ElMessage.warning('已保存，提交验收还缺：' + res.missing.join('、'))
    else ElMessage.success('执行填报已保存，必需项齐全')
  } else if (stepKind.value === 'submitAccept') {
    const res = submitReplacementAccept(id, stepForm.note)
    if (!res.ok) {
      ElMessage.warning('未完成执行填报，还缺：' + res.missing.join('、'))
      return
    }
    ElMessage.success('已提交验收，版本 v' + rep.value.versions.length)
  } else if (stepKind.value === 'accept') {
    if (!rep.value.attachments) rep.value.attachments = {}
    const term = ((rep.value.values || []).find((v) => v.field === 'terminal') || {}).actual || ''
    if (!rep.value.attachments.verify) {
      rep.value.attachments.verify = (term ? '新终端 ' + term : '终端沿用') + ' 绑定完成，遥测核验通过'
    }
    const res = reviewReplacementAccept(id, true, stepForm.note)
    if (!res.ok) {
      ElMessage.warning('数据尚缺：' + res.missing.join('、'))
      return
    }
    ElMessage.success('验收通过，档案已更新')
    stepDialog.value = false
    return
  }
  stepDialog.value = false
}

function doAcceptReturn() {
  const res = reviewReplacementAccept(rep.value.id, false, stepForm.note)
  if (!res.ok) {
    ElMessage.warning('还缺：' + res.missing.join('、'))
    return
  }
  stepDialog.value = false
  ElMessage.success('已验收退回，意见已记入退回记录')
}
</script>

<style scoped>
/* 首行：更换单号 / 更换对象 / 来源 / 当前状态 */
.sum-line { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 26px; font-size: 13px; }
.sum-line .si { display: flex; align-items: center; gap: 6px; min-height: 22px; }
.sum-line .lb { color: #8a99ad; }
.sum-line .vl { color: #1f2d3d; font-weight: 600; }
.sum-line .arrow { color: #8a99ad; }
.value-compare { width: 100%; border-collapse: collapse; font-size: 13px; }
.value-compare th, .value-compare td { border: 1px solid #e6eef9; padding: 8px 10px; text-align: left; }
.value-compare th { background: #f5f9ff; color: #1845a0; font-weight: 600; }
.value-compare td.field { background: #fafcff; color: #4a5c73; width: 120px; }
.value-compare td.diff { background: #fff7e6; color: #a1570b; }
.list-table { margin: 0 14px 12px; width: calc(100% - 28px); }
/* 同步提示条：受影响对象 / 原因 / 上次尝试 / 复核补办 */
.sb-main { flex: 1; min-width: 0; }
.sb-title { display: flex; align-items: center; gap: 8px; margin-bottom: 2px; }
.sb-meta { font-size: 12px; line-height: 1.7; }
.sync-banner .sp { flex: 0 0 auto; margin-left: auto; align-self: center; }
/* 归档对比下的回查链接 */
.lookup-row { display: flex; align-items: center; flex-wrap: wrap; gap: 6px; padding: 8px 14px 12px; font-size: 13px; }
.lookup-row .sep { color: #c8d3e3; }
.ret-list { padding: 4px 14px 6px; display: flex; flex-direction: column; gap: 8px; }
.ret-item { border-left: 3px solid #f0b4b4; background: #fff8f8; padding: 8px 10px; border-radius: 4px; display: flex; flex-direction: column; gap: 4px; font-size: 13px; }
.ret-head { display: flex; align-items: center; gap: 8px; }
.ret-text { color: #1f2d3d; }
.mt-row { display: flex; align-items: center; gap: 8px; margin-bottom: 6px; }
</style>
