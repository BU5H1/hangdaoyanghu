<template>
  <el-drawer :model-value="modelValue" title="控制操作" size="460px" @update:model-value="(v) => emit('update:modelValue', v)">
    <template v-if="terminal">
      <div class="slot">
        <div class="slot-line"><span class="k">设备</span><span class="v">{{ terminal.sn }} · {{ terminal.model }}</span></div>
        <div class="slot-line"><span class="k">绑定航标</span><span class="v">{{ terminal.beaconName ? terminal.beaconName + '（' + terminal.beaconNo + '）' : '未绑定' }}</span></div>
        <div class="slot-line">
          <span class="k">接收通道</span>
          <span class="v">
            {{ terminal.channel || '—' }}
            <el-tag v-if="channelOnline" size="small" type="success" effect="plain" style="margin-left: 6px">通道在线</el-tag>
            <el-tag v-else size="small" type="danger" effect="plain" style="margin-left: 6px">通道离线</el-tag>
          </span>
        </div>
        <div class="slot-line"><span class="k">最后上报</span><span class="v">{{ terminal.lastReport || '—' }}</span></div>
      </div>

      <div class="section-title" style="margin: 16px 0 10px">选择控制动作</div>
      <el-radio-group v-model="action" class="act-list">
        <el-radio v-for="a in actions" :key="a.value" :value="a.value" class="act">
          <span class="act-name">{{ a.value }}</span>
          <span class="act-impact">{{ a.impact }}</span>
        </el-radio>
      </el-radio-group>

      <div class="section-title" style="margin: 16px 0 10px">操作原因</div>
      <el-input v-model="reason" type="textarea" :rows="3" placeholder="请说明本次远程控制的原因，将写入操作日志" maxlength="120" show-word-limit />

      <el-alert type="warning" :closable="false" show-icon style="margin-top: 14px" title="操作下发后不可撤销">
        <div class="hint">
          下发后回执状态分为「已提交 / 待核实 / 成功 / 失败」，建议在下一条遥测上报后核对灯质与终端状态。
        </div>
      </el-alert>
    </template>

    <template #footer>
      <el-button @click="emit('update:modelValue', false)">取消</el-button>
      <el-button type="primary" :disabled="!action || !reason.trim()" @click="submit">确认下发</el-button>
    </template>
  </el-drawer>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { CHANNELS, CONTROL_ACTIONS, addControlLog } from '../mock/terminals'

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  terminal: { type: Object, default: null }
})
const emit = defineEmits(['update:modelValue', 'sent'])

const action = ref('')
const reason = ref('')

const actions = computed(() => {
  const list = (props.terminal && props.terminal.controlActions) || []
  return CONTROL_ACTIONS.filter((a) => list.indexOf(a.value) >= 0)
})
const channelOnline = computed(() => {
  const c = CHANNELS.find((x) => x.value === (props.terminal && props.terminal.channel))
  return !!(c && c.online)
})

watch(
  () => props.modelValue,
  (v) => { if (v) { action.value = ''; reason.value = '' } }
)

function submit() {
  const log = addControlLog(props.terminal.id, action.value, reason.value.trim())
  ElMessage.success('操作已下发')
  emit('update:modelValue', false)
  emit('sent', log)
}
</script>

<style scoped>
.slot { background: #f7faff; border: 1px solid #e9eef7; border-radius: 6px; padding: 10px 12px; }
.slot-line { display: flex; font-size: 13px; line-height: 1.9; }
.slot-line .k { width: 76px; color: #8a99ad; flex: none; }
.slot-line .v { color: #1f2d3d; }
.act-list { display: flex; flex-direction: column; gap: 8px; width: 100%; }
.act { display: flex; align-items: flex-start; height: auto; margin: 0; padding: 8px 10px; border: 1px solid #e9eef7; border-radius: 6px; width: 100%; }
.act :deep(.el-radio__label) { display: flex; flex-direction: column; gap: 2px; }
.act-name { font-size: 13px; color: #1f2d3d; }
.act-impact { font-size: 12px; color: #8a99ad; line-height: 1.5; }
</style>
