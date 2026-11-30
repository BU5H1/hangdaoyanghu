<template>
  <div class="page-wrap">
    <div class="toolbar-title">
      <span class="bar" />
      <el-button link :icon="Back" @click="$router.push('/kb_model')">返回</el-button>
      <h3>{{ title }}</h3>
      <span class="sub">共 {{ list.length }} 个模型</span>
    </div>
    <div class="panel grid-panel">
      <div class="model-grid">
        <div v-for="(m, i) in list" :key="m.id" class="model-card">
          <div class="thumb">
            <svg viewBox="0 0 90 120" class="ico">
              <rect x="40" y="104" width="10" height="12" fill="#9aa9bd" />
              <path d="M45 8 L52 22 H38 Z" fill="#006fff" />
              <rect x="42" y="22" width="6" height="26" fill="#5b7ea8" />
              <path d="M24 54 L66 54 L58 74 L32 74 Z" fill="#f56c6c" opacity="0.85" />
              <rect x="41" y="74" width="8" height="30" fill="#5b7ea8" />
              <path d="M28 104 L62 104 L58 112 L32 112 Z" fill="#0a2a5e" />
            </svg>
          </div>
          <div class="cname">{{ m.name }}</div>
          <div class="cmeta">{{ m.type || '航标' }} · {{ m.standard || 'GB' }}</div>
        </div>
      </div>
      <el-empty v-if="!list.length" description="暂无模型" />
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import { Back } from '@element-plus/icons-vue'
import { crud } from '../api'

const route = useRoute()
const list = ref([])
const title = computed(() => {
  const k = route.params.key
  return { beacon: '航标模型博物馆', ship: '船舶模型', default: '行标博物馆' }[k] || '行标博物馆'
})

onMounted(async () => {
  try {
    const d = await crud.page('kb/model', { pageNum: 1, pageSize: 100 })
    list.value = d.records || []
  } catch (e) {
    list.value = []
  }
})
</script>

<style scoped>
.toolbar-title {
  display: flex;
  align-items: center;
  gap: 10px;
}
.grid-panel {
  padding: 18px;
}
.model-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
  gap: 16px;
}
.model-card {
  border: 1px solid #e6eefb;
  border-radius: 8px;
  padding: 14px 10px;
  text-align: center;
  transition: all 0.2s;
  background: #fff;
}
.model-card:hover {
  border-color: var(--brand);
  box-shadow: 0 6px 20px rgba(0, 111, 255, 0.12);
  transform: translateY(-2px);
}
.thumb {
  height: 120px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(180deg, #f7fbff, #eef5ff);
  border-radius: 6px;
}
.ico {
  height: 108px;
}
.cname {
  margin-top: 10px;
  font-size: 13px;
  color: #22385c;
  font-weight: 600;
}
.cmeta {
  font-size: 11px;
  color: #8aa0bf;
  margin-top: 4px;
}
</style>
