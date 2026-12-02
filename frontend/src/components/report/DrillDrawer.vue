<template>
  <el-drawer
    :model-value="modelValue"
    :size="width"
    :with-header="false"
    append-to-body
    class="rpt-drawer"
    @update:model-value="(v) => emit('update:modelValue', v)"
  >
    <div class="rpt-drill-head">
      <div>
        <div class="t">{{ title }}</div>
        <div class="s">{{ sub }}</div>
      </div>
      <div class="sp"></div>
      <el-button size="small" :disabled="!exportable" @click="emit('export')">导出当前钻取</el-button>
      <el-button size="small" text @click="emit('update:modelValue', false)">关闭</el-button>
    </div>
    <div v-if="snapshot" class="rpt-drill-ver">
      版次 <b>{{ snapshot.ver }}</b> · 业务截止 {{ snapshot.cutoff }} · 快照 {{ snapshot.id }} · 规则版本 {{ snapshot.rule }}
    </div>
    <div class="rpt-drill-body">
      <slot />
    </div>
    <div v-if="$slots.footer" class="rpt-drill-foot">
      <slot name="footer" />
    </div>
  </el-drawer>
</template>

<script setup>
defineProps({
  modelValue: { type: Boolean, default: false },
  title: { type: String, default: '明细钻取' },
  sub: { type: String, default: '' },
  snapshot: { type: Object, default: null },
  width: { type: String, default: '760px' },
  exportable: { type: Boolean, default: true }
})
const emit = defineEmits(['update:modelValue', 'export'])
</script>
