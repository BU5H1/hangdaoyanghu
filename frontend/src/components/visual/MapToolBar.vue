<template>
  <div class="vt" role="toolbar">
    <button
      v-for="t in tools"
      :key="t.key"
      class="vs-tool"
      :class="{ on: t.key === modelValue }"
      :disabled="t.disabled"
      :title="t.tip || t.label"
      :aria-label="t.label"
      type="button"
      @click="pick(t)"
    >
      <span class="glyph">{{ t.glyph }}</span>
    </button>
  </div>
</template>

<script setup>
// 地图工具条：竖排、固定顺序、互斥（同一时刻只有一个 .on）
// 放大/缩小是动作型工具，点完不保持选中态，由页面决定是否回落到点选。
const props = defineProps({
  tools: { type: Array, default: () => [] },
  modelValue: { type: String, default: 'select' }
})
const emit = defineEmits(['update:modelValue', 'action'])
function pick(t) {
  if (t.disabled) return
  if (t.action) emit('action', t.key)
  else emit('update:modelValue', t.key)
}
</script>

<style scoped>
.vt { display: flex; flex-direction: column; gap: 4px; padding: 5px; }
.glyph { font-size: 14px; line-height: 1; }
</style>
