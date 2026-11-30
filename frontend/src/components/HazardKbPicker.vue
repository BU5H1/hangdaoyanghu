<template>
  <el-drawer
    :model-value="modelValue"
    :with-header="false"
    size="680px"
    class="hk-picker"
    @update:model-value="(v) => emit('update:modelValue', v)"
  >
    <div class="pk-head">
      <div class="pk-title">
        <span class="bar" />
        <h4>{{ step === 'fill' ? '回填检查项' : '从知识库取用条目' }}</h4>
        <el-tag size="small" effect="plain" type="info">检查端</el-tag>
      </div>
      <el-button link :icon="Close" @click="close" />
    </div>

    <div class="pk-tip">
      默认只列<strong>当前生效</strong>的适用版本；按船型、设备类别与生效时间过滤，选中后回填建议等级、判定依据与整改要求，并保存引用版本号。
    </div>

    <!-- 第一步：筛选 + 选条目 -->
    <template v-if="step === 'list'">
      <div class="pk-filter">
        <el-select v-model="filters.shipType" clearable placeholder="适用船型" size="small" style="width: 150px">
          <el-option v-for="s in SHIP_TYPES" :key="s" :label="s" :value="s" />
        </el-select>
        <el-select v-model="filters.deviceCategory" clearable placeholder="设备类别" size="small" style="width: 130px">
          <el-option v-for="d in DEVICE_CATEGORIES" :key="d" :label="d" :value="d" />
        </el-select>
        <el-date-picker
          v-model="filters.at"
          type="date"
          size="small"
          value-format="YYYY-MM-DD"
          placeholder="生效日期"
          style="width: 140px"
        />
        <el-button size="small" :icon="Refresh" @click="resetFilters">重置</el-button>
        <span class="pk-count">共 {{ list.length }} 条可用</span>
      </div>

      <div v-if="!list.length" class="pk-empty">
        <el-icon class="pk-empty-icon"><DocumentDelete /></el-icon>
        <p class="t">暂无适用条目</p>
        <p class="d">
          当前条件：{{ conditionText }}。<br />
          知识库中没有与该船型 / 设备类别匹配的生效版本，可清空条件重新查找，或回到检查记录按现场情况独立登记隐患。
        </p>
        <div class="pk-empty-actions">
          <el-button size="small" @click="clearConditions">清空条件</el-button>
          <el-button size="small" @click="backToCheck">返回检查</el-button>
          <el-button size="small" type="primary" :disabled="!perms.create" @click="goRegister">依据现场记录登记隐患</el-button>
        </div>
      </div>

      <div v-else class="pk-list">
        <div
          v-for="row in list"
          :key="row.id"
          class="pk-item"
          :class="{ active: selected && selected.id === row.id }"
          @click="select(row)"
        >
          <div class="pk-item-main">
            <div class="pk-item-top">
              <span class="code">{{ row.hazardCode }}</span>
              <span class="name">{{ row.hazardName }}</span>
              <el-tag size="small" :type="riskType(row.riskLevel)" effect="plain">{{ row.riskLevel }}</el-tag>
              <el-tag size="small" type="info" effect="plain">{{ row.version }}</el-tag>
            </div>
            <div class="pk-item-sub">
              <span>{{ row.hazardCategory }}</span>
              <span class="dot">·</span>
              <span>{{ targetText(row) }}</span>
              <span class="dot">·</span>
              <span>有效期 {{ periodText(row) }}</span>
            </div>
            <div class="pk-item-judge">{{ row.judgeCriteria || '—' }}</div>
          </div>
          <el-icon class="pk-item-arrow"><ArrowRight /></el-icon>
        </div>
      </div>
    </template>

    <!-- 第二步：回填预览 -->
    <template v-else>
      <div class="fill-card">
        <div class="fill-head">
          <span class="code">{{ selected.hazardCode }}</span>
          <span class="name">{{ selected.hazardName }}</span>
          <el-tag size="small" type="success" effect="plain">生效中 {{ selected.version }}</el-tag>
        </div>
        <div class="fill-meta">
          {{ selected.hazardCategory }} · {{ targetText(selected) }} · 有效期 {{ periodText(selected) }}
        </div>
      </div>

      <el-form label-width="96px" class="fill-form">
        <el-form-item label="建议等级">
          <el-select v-model="fill.riskLevel" style="width: 160px">
            <el-option v-for="r in RISK_LEVELS" :key="r" :label="r" :value="r" />
          </el-select>
          <span class="fill-hint">知识库建议值，可按现场情况调整</span>
        </el-form-item>
        <el-form-item label="判定依据">
          <el-input v-model="fill.judgeCriteria" type="textarea" :rows="3" />
        </el-form-item>
        <el-form-item label="整改要求">
          <el-input v-model="fill.rectifyRequirement" type="textarea" :rows="3" />
        </el-form-item>
        <el-form-item label="引用版本">
          <span class="ver-chip">{{ selected.version }}</span>
          <span class="fill-hint">保存后检查项只保留该版本的快照，条目后续修订不影响本项</span>
        </el-form-item>
      </el-form>

      <div class="fill-actions">
        <el-button @click="step = 'list'">返回列表</el-button>
        <el-button type="primary" @click="confirm">确认引用</el-button>
      </div>
    </template>
  </el-drawer>
</template>

<script setup>
import { computed, reactive, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { ArrowRight, Close, DocumentDelete, Refresh } from '@element-plus/icons-vue'
import {
  ALL_SHIPS, DEVICE_CATEGORIES, RISK_LEVELS, SHIP_TYPES,
  applicableRows, ensureLoaded, fillPayload, permissions, riskType, today
} from '../mock/hazard-kb'

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  context: { type: Object, default: () => ({}) }
})
const emit = defineEmits(['update:modelValue', 'picked'])
const router = useRouter()

const perms = permissions()
const step = ref('list')
const selected = ref(null)
const fill = reactive({ riskLevel: '中', judgeCriteria: '', rectifyRequirement: '' })
const filters = reactive({ shipType: '', deviceCategory: '', at: today() })
const tick = ref(0) // 数据变更后触发重算

const list = computed(() => {
  void tick.value
  return applicableRows({ shipType: filters.shipType, deviceCategory: filters.deviceCategory, at: filters.at })
})

const conditionText = computed(() => {
  const parts = []
  parts.push('船型 ' + (filters.shipType || '不限'))
  parts.push('设备 ' + (filters.deviceCategory || '不限'))
  parts.push('生效日期 ' + (filters.at || today()))
  return parts.join(' / ')
})

watch(
  () => props.modelValue,
  async (open) => {
    if (!open) return
    await ensureLoaded()
    step.value = 'list'
    selected.value = null
    tick.value += 1
    filters.shipType = props.context.shipType || ''
    filters.deviceCategory = props.context.deviceCategory || ''
    filters.at = props.context.at || today()
  }
)

function targetText(row) {
  const ships = []
  const devices = []
  ;(row.targets || []).forEach((t) => {
    if (ships.indexOf(t.shipType) < 0) ships.push(t.shipType)
    if (devices.indexOf(t.deviceCategory) < 0) devices.push(t.deviceCategory)
  })
  const ship = ships.indexOf(ALL_SHIPS) >= 0 ? '全部船型' : ships.slice(0, 2).join('/') + (ships.length > 2 ? ' 等' : '')
  return ship + ' · ' + devices.slice(0, 2).join('/')
}

function periodText(row) {
  return (row.effectiveFrom || '不限') + ' ~ ' + (row.effectiveTo || '长期')
}

function select(row) {
  selected.value = row
  fill.riskLevel = row.riskLevel
  fill.judgeCriteria = row.judgeCriteria || ''
  fill.rectifyRequirement = row.rectifyRequirement || ''
  step.value = 'fill'
}

function resetFilters() {
  filters.shipType = ''
  filters.deviceCategory = ''
  filters.at = today()
  tick.value += 1
}

function clearConditions() {
  filters.shipType = ''
  filters.deviceCategory = ''
  filters.at = today()
  tick.value += 1
  ElMessage.success('已清空船型 / 设备 / 时间条件')
}

function backToCheck() {
  close()
  router.push('/mro_safety_check')
}

function goRegister() {
  close()
  router.push('/mro_hazard_kb/new')
}

function close() {
  emit('update:modelValue', false)
}

function confirm() {
  if (!selected.value) return
  emit('picked', Object.assign(fillPayload(selected.value), {
    riskLevel: fill.riskLevel,
    judgeCriteria: fill.judgeCriteria,
    rectifyRequirement: fill.rectifyRequirement,
    version: selected.value.version
  }))
  close()
}
</script>

<style scoped>
.pk-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 10px;
  border-bottom: 1px solid #eef2f8;
}
.pk-title { display: flex; align-items: center; gap: 8px; }
.pk-title .bar { width: 3px; height: 15px; background: var(--brand); border-radius: 2px; }
.pk-title h4 { margin: 0; font-size: 15px; color: var(--brand-deep); }
.pk-tip {
  margin: 10px 0 12px;
  font-size: 12px;
  color: #6b7c93;
  line-height: 1.7;
  background: #f5f9ff;
  border-radius: 4px;
  padding: 8px 10px;
}
.pk-filter { display: flex; align-items: center; gap: 8px; margin-bottom: 10px; flex-wrap: wrap; }
.pk-count { margin-left: auto; font-size: 12px; color: #8a99ad; }
.pk-list { display: flex; flex-direction: column; gap: 8px; max-height: calc(100vh - 230px); overflow: auto; padding-right: 2px; }
.pk-item {
  display: flex;
  align-items: center;
  gap: 10px;
  border: 1px solid #e6edf7;
  border-radius: 6px;
  padding: 10px 12px;
  cursor: pointer;
  transition: all 0.15s;
}
.pk-item:hover { border-color: var(--brand-2); box-shadow: 0 2px 8px rgba(0, 111, 255, 0.08); }
.pk-item.active { border-color: var(--brand); background: #f5f9ff; }
.pk-item-main { flex: 1; min-width: 0; }
.pk-item-top { display: flex; align-items: center; gap: 8px; }
.pk-item-top .code { font-size: 12px; color: #8a99ad; }
.pk-item-top .name { font-weight: 600; color: #1f2d3d; font-size: 13px; }
.pk-item-sub { margin-top: 4px; font-size: 12px; color: #6b7c93; }
.pk-item-sub .dot { margin: 0 5px; color: #c3cede; }
.pk-item-judge {
  margin-top: 6px;
  font-size: 12px;
  color: #8a99ad;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.pk-item-arrow { color: #b6c4d8; }
.pk-empty { text-align: center; padding: 48px 20px; }
.pk-empty-icon { font-size: 38px; color: #c3cede; }
.pk-empty .t { margin: 10px 0 6px; font-size: 14px; font-weight: 600; color: #34495e; }
.pk-empty .d { font-size: 12px; color: #8a99ad; line-height: 1.8; }
.pk-empty-actions { margin-top: 14px; display: flex; gap: 8px; justify-content: center; }
.fill-card { border: 1px solid #e6edf7; border-radius: 6px; padding: 12px; background: #f9fbfe; }
.fill-head { display: flex; align-items: center; gap: 8px; }
.fill-head .code { font-size: 12px; color: #8a99ad; }
.fill-head .name { font-weight: 600; font-size: 14px; color: #1f2d3d; }
.fill-meta { margin-top: 6px; font-size: 12px; color: #6b7c93; }
.fill-form { margin-top: 14px; }
.fill-hint { margin-left: 10px; font-size: 12px; color: #8a99ad; }
.ver-chip {
  display: inline-block;
  padding: 1px 8px;
  border-radius: 10px;
  background: #eaf3ff;
  color: var(--brand-deep);
  font-size: 12px;
}
.fill-actions { margin-top: 14px; display: flex; justify-content: flex-end; gap: 8px; }
</style>
