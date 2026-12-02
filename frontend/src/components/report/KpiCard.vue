<template>
  <div class="sw-kpi rpt-kpi" :class="kpi.tone">
    <div class="k">
      {{ kpi.label }}
      <el-icon v-if="metric" class="rpt-cal-btn" @click.stop="openCaliber"><InfoFilled /></el-icon>
    </div>
    <div class="v">
      {{ kpi.value }}<small v-if="kpi.unit">{{ kpi.unit }}</small>
    </div>
    <div class="f">{{ kpi.foot }}</div>
    <div v-if="kpi.denType" class="f rpt-kpi-den">分母类型：{{ kpi.denType }}</div>
  </div>
  <CaliberModal v-model="calOpen" :metric="metric" />
</template>

<script setup>
import { computed, ref } from 'vue'
import CaliberModal from './CaliberModal.vue'
import { CALIBERS } from '../../mock/report-suite'

const props = defineProps({
  kpi: { type: Object, required: true }
})
const calOpen = ref(false)
const metric = computed(() => CALIBERS[props.kpi.caliber] || null)
function openCaliber() { calOpen.value = true }
</script>
