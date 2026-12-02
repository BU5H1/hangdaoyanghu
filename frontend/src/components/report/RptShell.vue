<template>
  <div class="sw-page rpt-page">
    <el-breadcrumb class="sw-crumb" separator="/">
      <el-breadcrumb-item>{{ RP_ROOT }}</el-breadcrumb-item>
      <el-breadcrumb-item>{{ RP_GROUP }}</el-breadcrumb-item>
      <el-breadcrumb-item>{{ title }}</el-breadcrumb-item>
    </el-breadcrumb>

    <div class="sw-head">
      <div>
        <h1>{{ title }}</h1>
        <p class="sub">{{ sub }}</p>
      </div>
      <div class="sp"></div>
      <span class="sw-sample">{{ SAMPLE_TAG }}</span>
      <span class="rpt-code">{{ code }}</span>
      <slot name="actions" />
      <el-tooltip :disabled="canExport" content="当前账号无导出权限（报表导出需「统计分析-导出」授权）" placement="top">
        <span>
          <el-button size="small" type="primary" :disabled="!canExport" @click="exportOpen = true">导出</el-button>
        </span>
      </el-tooltip>
    </div>

    <div class="sw-panel sw-filter rpt-filter" :class="{ 'rpt-lockable': readonly }">
      <div v-if="readonly" class="rpt-lock" title="历史版次只读"></div>
      <slot name="filters" />
      <div class="grow"></div>
      <el-button size="small" type="primary" @click="emit('query')">查询</el-button>
      <el-button size="small" @click="emit('reset')">重置</el-button>
    </div>

    <div v-if="cur" class="rpt-version">
      <span class="lab">版次</span>
      <span class="ver">{{ cur.ver }}</span>
      <span class="sep">｜</span>
      <span class="lab">业务截止</span><span>{{ cur.cutoff }}</span>
      <span class="sep">｜</span>
      <span class="lab">生成时间</span><span>{{ cur.gen }}</span>
      <span class="sep">｜</span>
      <span class="lab">报表状态</span>
      <el-tag size="small" :type="cur.status === '已生成' ? 'success' : 'info'" effect="light">{{ cur.status }}</el-tag>
      <span class="sep">｜</span>
      <span class="lab">快照</span><span class="sw-mono">{{ cur.id }}</span>
      <div class="sp"></div>
      <span class="sw-sub">历史版次</span>
      <el-select :model-value="current" size="small" style="width: 176px" @change="onPick">
        <el-option v-for="s in snapshots" :key="s.id" :value="s.id" :label="s.ver + ' · ' + s.cutoff" />
      </el-select>
      <el-button v-if="readonly" size="small" type="primary" link @click="backLatest">查看最新版</el-button>
    </div>

    <div v-if="readonly" class="sw-banner warn">
      <span class="ico">!</span>
      <div>
        当前为历史版次（{{ cur && cur.ver }}），仅供查阅，筛选条件只读镜像；{{ cur && cur.note }}
        <el-button type="primary" link size="small" @click="backLatest">回到最新版 {{ latest && latest.ver }}</el-button>
      </div>
    </div>
    <div v-else-if="cur && cur.status === '已被新版替代'" class="sw-banner bad">
      <span class="ico">!</span>
      <div>该快照已被新版替代，数字不得再用于对外报送。<el-button type="primary" link size="small" @click="backLatest">查看最新版</el-button></div>
    </div>

    <slot />

    <el-dialog v-model="exportOpen" title="导出报表" width="640px">
      <div class="rpt-export-meta">
        <div><span>报表</span><b>{{ title }}</b></div>
        <div><span>统计范围</span><b>{{ exportMeta.scope || '当前筛选范围' }}</b></div>
        <div><span>业务截止</span><b>{{ cur && cur.cutoff }}</b></div>
        <div><span>版次 / 快照</span><b>{{ cur && cur.ver }} / {{ cur && cur.id }}</b></div>
        <div><span>规则版本</span><b>{{ cur && cur.rule }}</b></div>
        <div><span>导出口径</span><b>列顺序与页面一致，表头带截止时间与统计范围</b></div>
      </div>
      <el-radio-group v-model="mode" class="rpt-export-mode">
        <el-radio-button value="current">当前表</el-radio-button>
        <el-radio-button value="book" :disabled="!exportMeta.bookLabel">{{ exportMeta.bookLabel || '全部表合册' }}</el-radio-button>
      </el-radio-group>
      <div class="sw-note">导出会写入留痕（操作人 / 时间 / 版次 / 原因）；导出内容与当前版次一致，不重新计算。</div>
      <template #footer>
        <el-button size="small" @click="exportOpen = false">取消</el-button>
        <el-button size="small" type="primary" @click="doExport">确认导出</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { RP_ROOT, RP_GROUP, SAMPLE_TAG, CALIBERS } from '../../mock/report-suite'

const props = defineProps({
  title: { type: String, required: true },
  sub: { type: String, default: '' },
  code: { type: String, default: '' },
  snapshots: { type: Array, default: () => [] },
  current: { type: String, default: '' },
  canExport: { type: Boolean, default: true },
  exportMeta: { type: Object, default: () => ({}) }
})
const emit = defineEmits(['query', 'reset', 'export', 'snapshot-change'])

const exportOpen = ref(false)
const mode = ref('current')

const cur = computed(() => props.snapshots.find((s) => s.id === props.current) || null)
const latest = computed(() => props.snapshots[0] || null)
const readonly = computed(() => !!(cur.value && cur.value.status !== '已生成'))

function onPick(id) { emit('snapshot-change', id) }
function backLatest() {
  if (latest.value) emit('snapshot-change', latest.value.id)
}
function doExport() {
  exportOpen.value = false
  emit('export', mode.value)
}
</script>
