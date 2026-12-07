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
    <!-- 飘动：路径在三个大幅波浪形态间循环变形（SMIL），幅度明显 -->
    <path class="ribbon-path" d="M0 60 C 80 15, 150 85, 240 45 S 400 10, 470 50 S 570 55, 600 35"
          fill="none" :stroke="'url(#' + gradId + ')'" stroke-width="9" stroke-linecap="round">
      <animate v-if="!reduceMotion"
        attributeName="d"
        dur="2.8s"
        repeatCount="indefinite"
        calcMode="spline"
        keyTimes="0;0.33;0.66;1"
        keySplines="0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1"
        values="M0 60 C 80 15, 150 85, 240 45 S 400 10, 470 50 S 570 55, 600 35;
                M0 32 C 80 88, 150 8, 240 52 S 400 84, 470 14 S 570 28, 600 60;
                M0 74 C 80 8, 150 82, 240 24 S 400 12, 470 68 S 570 78, 600 22;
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
/* 整体摆动：与路径变形叠加，飘动感更强 */
.red-ribbon { animation: ribbonSway 2.8s ease-in-out infinite alternate; transform-origin: center; }
@keyframes ribbonSway {
  from { transform: rotate(-3deg) translateY(1px); }
  to { transform: rotate(3.5deg) translateY(-2px); }
}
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
  .red-ribbon { animation: none; }
}
</style>
