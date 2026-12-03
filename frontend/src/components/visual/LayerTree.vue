<template>
  <div class="vs-tree" :class="{ collapsed: collapsed }">
    <div class="vs-tree-head">
      <span v-if="!collapsed">图层</span>
      <span class="sp"></span>
      <span class="fold" :title="collapsed ? '展开图层树' : '收起图层树'" @click="$emit('toggle-collapse')">{{ collapsed ? '»' : '«' }}</span>
    </div>
    <div v-if="!collapsed" class="vs-tree-body">
      <div v-for="g in groups" :key="g.id">
        <div class="vs-tree-group-head" :class="{ open: !g.closed }" @click="$emit('toggle-group', g.id)">
          <span class="arrow">▶</span>
          <span>{{ g.title }}</span>
        </div>
        <template v-if="!g.closed">
          <div
            v-for="r in g.rows"
            :key="r.id"
            class="vs-tree-row"
            :class="{ off: !r.checked }"
            :title="rowTip(r)"
            @click="$emit('toggle-row', { groupId: g.id, rowId: r.id })"
          >
            <span class="box" :class="{ on: r.checked }">{{ r.checked ? '✓' : '' }}</span>
            <span class="vs-sym"><i class="sym" :style="symStyle(r)"></i></span>
            <span class="nm">{{ r.name }}</span>
            <span v-if="r.notStackable" class="lock" title="缺少坐标参考，暂不可叠加">暂不可叠加</span>
            <span v-else-if="r.outOfScale && r.scaleRange" class="range" :title="'当前比例尺不适用，可在 ' + r.scaleRange + ' 显示'">{{ r.scaleRange }}</span>
            <span v-else-if="r.fixed" class="lock" title="底图不可关闭">固定</span>
          </div>
        </template>
      </div>
    </div>
  </div>
</template>

<script setup>
// 图层树：三组固定（底图 / 航道要素 / 业务图层），行 = 勾选框 + 符号 + 名称
// 比例尺不适用的图层行不隐藏，行尾显示可见尺度范围；缺坐标参考的行标记「暂不可叠加」。
const props = defineProps({
  groups: { type: Array, default: () => [] },
  collapsed: { type: Boolean, default: false }
})
defineEmits(['toggle-collapse', 'toggle-group', 'toggle-row'])

function symStyle(r) {
  const c = r.color || '#006fff'
  if (r.shape === 'line') return { width: '12px', height: '2px', background: c }
  if (r.shape === 'triangle') return { width: '11px', height: '11px', background: c, clipPath: 'polygon(50% 0,100% 100%,0 100%)' }
  if (r.shape === 'cross') return { width: '11px', height: '11px', background: 'linear-gradient(45deg,transparent 44%,' + c + ' 45%,' + c + ' 55%,transparent 56%),linear-gradient(-45deg,transparent 44%,' + c + ' 45%,' + c + ' 55%,transparent 56%)' }
  if (r.shape === 'area') return { width: '12px', height: '10px', background: c, opacity: 0.45, border: '1px solid ' + c }
  if (r.shape === 'sheet' || r.shape === 'tile') return { width: '12px', height: '10px', border: '1px solid ' + c, background: r.shape === 'tile' ? c + '33' : 'transparent' }
  if (r.shape === 'grid') return { width: '12px', height: '10px', background: 'repeating-linear-gradient(90deg,' + c + ' 0 1px,transparent 1px 4px),repeating-linear-gradient(0deg,' + c + ' 0 1px,transparent 1px 4px)' }
  if (r.shape === 'circle') return { width: '10px', height: '10px', borderRadius: '50%', background: c }
  return { width: '9px', height: '9px', borderRadius: '50%', background: c }
}
function rowTip(r) {
  if (r.notStackable) return '缺少' + (r.missing || []).join('、') + '，暂不可叠加'
  return r.detail || r.name
}
</script>

<style scoped>
.box {
  width: 12px; height: 12px; flex: none; border: 1px solid #c3ccd9; border-radius: 2px;
  font-size: 9px; line-height: 12px; text-align: center; color: #fff; background: #fff;
}
.box.on { background: #006fff; border-color: #006fff; }
.sym { display: inline-block; }
</style>
