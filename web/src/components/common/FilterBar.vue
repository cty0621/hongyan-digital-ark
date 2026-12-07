<template>
  <div class="filter-bar linen-card">
    <el-radio-group :model-value="modelValue.zone" @update:model-value="patch('zone', $event)">
      <el-radio-button value="all">全部</el-radio-button>
      <el-radio-button value="传承人">匠心标杆</el-radio-button>
      <el-radio-button value="AI">AI 星火</el-radio-button>
      <el-radio-button value="手工">指尖薪火</el-radio-button>
    </el-radio-group>
    <el-select :model-value="modelValue.category" placeholder="非遗品类" clearable
               style="width: 140px" @update:model-value="patch('category', $event || 'all')">
      <el-option label="全部" value="all" />
      <el-option v-for="c in CATEGORIES" :key="c" :label="c" :value="c" />
    </el-select>
    <el-select :model-value="modelValue.theme" placeholder="主题" clearable
               style="width: 140px" @update:model-value="patch('theme', $event || 'all')">
      <el-option label="全部" value="all" />
      <el-option v-for="t in THEMES" :key="t" :label="t" :value="t" />
    </el-select>
    <el-select :model-value="modelValue.sort" style="width: 140px"
               @update:model-value="patch('sort', $event)">
      <el-option label="最新发布" value="latest" />
      <el-option label="热度优先" value="hot" />
    </el-select>
    <el-input v-if="showSearch" :model-value="modelValue.keyword" placeholder="搜索作品名称/灵感"
              clearable style="width: 200px" @update:model-value="patch('keyword', $event || '')" />
    <slot name="extra"></slot>
  </div>
</template>

<script setup>
const props = defineProps({
  modelValue: { type: Object, required: true },
  showSearch: { type: Boolean, default: true }
})
const emit = defineEmits(['update:modelValue'])
const CATEGORIES = ['版画', '剪纸', '夏布', '竹编', '川剧']
const THEMES = ['红梅', '小萝卜头', '江姐', '狱中八条', '黎明信仰']
const patch = (key, value) => emit('update:modelValue', { ...props.modelValue, [key]: value })
</script>

<style scoped>
.filter-bar { display: flex; align-items: center; gap: 0.75rem; flex-wrap: wrap; padding: 1rem var(--sp-card); margin-bottom: 1.5rem; }
@media (max-width: 768px) {
  .filter-bar { flex-direction: column; align-items: stretch; }
  .filter-bar .el-select, .filter-bar .el-input { width: 100% !important; }
}
</style>
