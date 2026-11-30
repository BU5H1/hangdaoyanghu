<template>
  <el-dialog :model-value="modelValue" title="停用确认" width="480px" @update:model-value="(v) => emit('update:modelValue', v)">
    <template v-if="terminal">
      <div class="slot">
        <div class="slot-line"><span class="k">设备</span><span class="v">{{ terminal.sn }} · {{ terminal.model }}</span></div>
        <div class="slot-line"><span class="k">安装位置</span><span class="v">{{ terminal.installPoint || '—' }}</span></div>
        <div class="slot-line">
          <span class="k">当前绑定</span>
          <span class="v">{{ terminal.beaconName ? terminal.beaconName + '（' + terminal.beaconNo + '）' : '未绑定航标' }}</span>
        </div>
      </div>

      <el-alert
        v-if="activeBinding"
        type="warning"
        :closable="false"
        show-icon
        style="margin-top: 12px"
        title="该设备仍绑定航标，需先处理绑定关系"
      >
        <div class="hint warn">
          {{ '该设备仍绑定航标 ' + activeBinding.beaconName + '，请先处理绑定关系。' }}
          <span class="inline-link" @click="emit('goto-binding')">去处理绑定关系</span>
        </div>
      </el-alert>

      <p class="hint" style="margin: 12px 0 0">停用后该设备不可参与新绑定，历史关系与记录保留。</p>

      <el-form label-width="92px" size="default" style="margin-top: 12px">
        <el-form-item label="停用原因" required>
          <el-select v-model="reason" placeholder="请选择停用原因" style="width: 100%">
            <el-option v-for="r in STOP_REASONS" :key="r" :label="r" :value="r" />
          </el-select>
        </el-form-item>
        <el-form-item label="补充说明">
          <el-input v-model="note" type="textarea" :rows="2" placeholder="选填，如现场拆除 / 送厂维修等" />
        </el-form-item>
      </el-form>
    </template>

    <template #footer>
      <el-button @click="emit('update:modelValue', false)">取消</el-button>
      <el-button type="danger" :disabled="!!activeBinding || !reason" @click="confirm">确认停用</el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { activeBindingOf, STOP_REASONS, stopTerminal } from '../mock/terminals'

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  terminal: { type: Object, default: null }
})
const emit = defineEmits(['update:modelValue', 'stopped', 'goto-binding'])

const reason = ref('')
const note = ref('')
const activeBinding = computed(() => (props.terminal ? activeBindingOf(props.terminal.id) : null))

watch(
  () => props.modelValue,
  (v) => { if (v) { reason.value = ''; note.value = '' } }
)

function confirm() {
  if (!props.terminal || !reason.value) return
  stopTerminal(props.terminal.id, reason.value, note.value)
  ElMessage.success('设备已停用')
  emit('update:modelValue', false)
  emit('stopped', props.terminal)
}
</script>

<style scoped>
.slot { background: #f7faff; border: 1px solid #e9eef7; border-radius: 6px; padding: 10px 12px; }
.slot-line { display: flex; font-size: 13px; line-height: 1.9; }
.slot-line .k { width: 76px; color: #8a99ad; flex: none; }
.slot-line .v { color: #1f2d3d; }
</style>
