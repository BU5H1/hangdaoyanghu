<template>
  <el-dialog v-model="open" title="指标口径" width="640px" append-to-body>
    <template v-if="metric">
      <div class="rpt-cal-name">{{ metric.name }}</div>
      <table class="sw-compare rpt-cal-table">
        <tbody>
          <tr><th>分子</th><td>{{ metric.num }}</td></tr>
          <tr><th>分母</th><td>{{ metric.den }}</td></tr>
          <tr><th>计量单位</th><td>{{ metric.unit }}</td></tr>
          <tr><th>取数范围</th><td>{{ metric.scope }}</td></tr>
          <tr><th>排除项</th><td>{{ metric.exclude }}</td></tr>
          <tr><th>规则版本</th><td><span class="sw-mono">{{ metric.rule }}</span></td></tr>
          <tr><th>生效区间</th><td>{{ metric.effect }}</td></tr>
          <tr><th>最近更新</th><td>{{ metric.updated }} · 维护 {{ metric.owner }}</td></tr>
        </tbody>
      </table>
      <div class="sw-note rpt-cal-tip">口径只读；如需调整，请走「指标口径库」变更流程，本页不修改业务数据。</div>
    </template>
    <div v-else class="sw-empty">该指标未配置口径，请联系指标管理员</div>
    <template #footer>
      <el-button size="small" type="primary" @click="open = false">我知道了</el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  metric: { type: Object, default: null }
})
const emit = defineEmits(['update:modelValue'])
const open = computed({
  get: () => props.modelValue,
  set: (v) => emit('update:modelValue', v)
})
</script>
