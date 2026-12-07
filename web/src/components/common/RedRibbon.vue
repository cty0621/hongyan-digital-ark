<template>
  <svg class="red-ribbon" :width="width" height="26" viewBox="0 0 600 90"
       preserveAspectRatio="xMidYMid meet" aria-hidden="true">
    <defs>
      <linearGradient :id="gradId" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stop-color="#A93226" />
        <stop offset="0.5" stop-color="#8B0000" />
        <stop offset="1" stop-color="#5C0000" />
      </linearGradient>
    </defs>
    <!-- 飘动：路径在两个波浪形态间循环变形（SMIL），保持命令结构一致 -->
    <path class="ribbon-path" d="M0 60 C 80 15, 150 85, 240 45 S 400 10, 470 50 S 570 55, 600 35"
          fill="none" :stroke="'url(#' + gradId + ')'" stroke-width="7" stroke-linecap="round">
      <animate v-if="!reduceMotion"
        attributeName="d"
        dur="4.5s"
        repeatCount="indefinite"
        calcMode="spline"
        keyTimes="0;0.5;1"
        keySplines="0.42 0 0.58 1;0.42 0 0.58 1"
        values="M0 60 C 80 15, 150 85, 240 45 S 400 10, 470 50 S 570 55, 600 35;
                M0 48 C 80 92, 150 12, 240 58 S 400 82, 470 28 S 570 22, 600 58;
                M0 60 C 80 15, 150 85, 240 45 S 400 10, 470 50 S 570 55, 600 35" />
    </path>
  </svg>
</template>

<script setup>
import { useId } from 'vue'
defineProps({ width: { type: Number, default: 200 } })
const gradId = useId()
// 尊重系统「减少动态效果」设置：降级为静态飘带
const reduceMotion = typeof window !== 'undefined'
  && window.matchMedia('(prefers-reduced-motion: reduce)').matches
</script>

<style scoped>
.red-ribbon { display: block; margin: 0.35rem auto; }
.ribbon-path {
  stroke-dasharray: 900; stroke-dashoffset: 900;
  /* 入场：描边渐显一次 */
  animation: draw 1.2s var(--ease-out) forwards;
}
@keyframes draw {
  to { stroke-dashoffset: 0; }
}
@media (prefers-reduced-motion: reduce) {
  .ribbon-path { stroke-dashoffset: 0; animation: none; }
}
</style>
