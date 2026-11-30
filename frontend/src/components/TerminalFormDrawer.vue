<template>
  <el-drawer :model-value="modelValue" :title="isEdit ? '编辑设备档案' : '新增外场终端'" size="520px" @update:model-value="(v) => emit('update:modelValue', v)">
    <div class="drawer-body">
      <p class="hint" style="margin: 0 0 14px">
        序列号为设备唯一标识，登记后用于绑定关系与遥测归属；投用状态与通信状态分开维护。
      </p>

      <div class="drawer-section">
        <div class="hd">设备标识</div>
        <el-form ref="formRef" :model="form" :rules="rules" label-width="96px" size="default">
          <el-form-item label="序列号" prop="sn">
            <el-input v-model="form.sn" placeholder="如 SN-2026-0512" maxlength="32" />
          </el-form-item>
          <el-form-item label="设备型号" prop="model">
            <el-select v-model="form.model" filterable style="width: 100%" placeholder="请选择型号">
              <el-option v-for="m in MODELS" :key="m.value" :label="m.label" :value="m.value" />
            </el-select>
          </el-form-item>
          <el-form-item label="固件版本">
            <el-input v-model="form.firmware" placeholder="如 v2.3.1" maxlength="20" />
          </el-form-item>
          <el-form-item label="投用状态">
            <el-select v-model="form.useStatus" style="width: 100%">
              <el-option v-for="o in DICTS.useStatus.filter((x) => x.value !== 'retired')" :key="o.value" :label="o.label" :value="o.value" />
            </el-select>
          </el-form-item>
        </el-form>
      </div>

      <div class="drawer-section">
        <div class="hd">安装信息</div>
        <el-form label-width="96px" size="default">
          <el-form-item label="安装位置">
            <el-input v-model="form.installPoint" placeholder="如 海口湾1号标 顶标" />
          </el-form-item>
          <el-form-item label="安装坐标">
            <el-input v-model="form.installCoord" placeholder="经度, 纬度，如 110.3123, 20.0456" />
          </el-form-item>
          <el-form-item label="安装方式">
            <el-select v-model="form.installMode" clearable style="width: 100%">
              <el-option v-for="m in INSTALL_MODES" :key="m" :label="m" :value="m" />
            </el-select>
          </el-form-item>
        </el-form>
      </div>

      <div class="drawer-section">
        <div class="hd">通信配置</div>
        <el-form label-width="96px" size="default">
          <el-form-item label="通信类型">
            <el-select v-model="form.commType" style="width: 100%">
              <el-option v-for="c in COMM_TYPES" :key="c" :label="c" :value="c" />
            </el-select>
          </el-form-item>
          <el-form-item label="接收通道">
            <el-select v-model="form.channel" clearable style="width: 100%" placeholder="请选择接入通道">
              <el-option v-for="c in CHANNELS" :key="c.value" :label="c.label + (c.online ? '' : '（通道离线）')" :value="c.value" />
            </el-select>
          </el-form-item>
          <el-form-item label="SIM 卡号">
            <el-input v-model="form.simNo" placeholder="20 位 ICCID" maxlength="20" />
          </el-form-item>
          <el-form-item label="上报间隔">
            <el-input-number v-model="form.reportInterval" :min="60" :max="3600" :step="60" :controls="false" style="width: 120px" />
            <span class="unit">秒</span>
          </el-form-item>
          <el-form-item label="电压阈值">
            <el-input-number v-model="form.voltageThreshold" :min="6" :max="30" :step="0.1" :precision="1" :controls="false" style="width: 120px" />
            <span class="unit">V</span>
          </el-form-item>
          <el-form-item label="备注">
            <el-input v-model="form.remark" type="textarea" :rows="2" placeholder="选填" />
          </el-form-item>
        </el-form>
      </div>

      <div v-if="isEdit" class="hint" style="margin-top: 8px">
        序列号变更会影响绑定关系与历史数据的归属，需同步核对。
      </div>
    </div>

    <template #footer>
      <el-button @click="emit('update:modelValue', false)">取消</el-button>
      <el-button type="primary" :loading="saving" @click="submit">保存</el-button>
    </template>
  </el-drawer>
</template>

<script setup>
import { computed, reactive, ref, watch } from 'vue'
import { ElMessage } from 'element-plus'
import {
  CHANNELS, COMM_TYPES, DICTS, INSTALL_MODES, MODELS,
  addTerminal, terminalBySn, updateTerminal
} from '../mock/terminals'

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  terminal: { type: Object, default: null }
})
const emit = defineEmits(['update:modelValue', 'saved'])

const formRef = ref(null)
const saving = ref(false)
const isEdit = computed(() => !!(props.terminal && props.terminal.id))

const blank = () => ({
  sn: '', model: 'HT-200', firmware: '', installPoint: '', installCoord: '',
  installMode: '顶标抱箍', useStatus: 'pending', commType: '4G', channel: 'MQTT-海口-01',
  simNo: '', reportInterval: 300, voltageThreshold: 11.5, remark: ''
})
const form = reactive(blank())

watch(
  () => [props.modelValue, props.terminal],
  () => {
    if (!props.modelValue) return
    Object.assign(form, blank())
    if (props.terminal) {
      Object.keys(form).forEach((k) => {
        if (props.terminal[k] !== undefined && props.terminal[k] !== null) form[k] = props.terminal[k]
      })
    }
  },
  { immediate: true }
)

const rules = {
  sn: [
    { required: true, message: '请输入序列号', trigger: 'blur' },
    {
      validator(rule, value, cb) {
        const hit = terminalBySn((value || '').trim())
        if (hit && hit.id !== (props.terminal && props.terminal.id)) return cb(new Error('该序列号已存在，请核对设备档案'))
        cb()
      },
      trigger: 'blur'
    }
  ],
  model: [{ required: true, message: '请选择设备型号', trigger: 'change' }]
}

function submit() {
  formRef.value.validate((ok) => {
    if (!ok) return
    saving.value = true
    setTimeout(() => {
      if (isEdit.value) {
        updateTerminal(props.terminal.id, { ...form, __note: '更新设备档案字段' })
        ElMessage.success('设备档案已保存')
      } else {
        addTerminal({ ...form })
        ElMessage.success('设备档案已保存')
      }
      saving.value = false
      emit('update:modelValue', false)
      emit('saved')
    }, 260)
  })
}
</script>

<style scoped>
.drawer-body { padding: 0 4px 72px; }
.unit { margin-left: 6px; font-size: 12px; color: #8a99ad; }
</style>
