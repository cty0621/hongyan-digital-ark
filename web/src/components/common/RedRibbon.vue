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
    <path class="ribbon-path" d="M0 60 C 80 15, 150 85, 240 45 S 400 10, 470 50 S 570 55, 600 35"
          fill="none" :stroke="'url(#' + gradId + ')'" stroke-width="7" stroke-linecap="round" />
  </svg>
</template>

<script setup>
import { useId } from 'vue'
defineProps({ width: { type: Number, default: 200 } })
const gradId = useId()
</script>

<style scoped>
.red-ribbon { display: block; margin: 0.35rem auto; }
.ribbon-path {
  stroke-dasharray: 900; stroke-dashoffset: 900;
  animation: draw 3s var(--ease-out) infinite alternate;
}
@keyframes draw {
  0% { stroke-dashoffset: 900; }
  100% { stroke-dashoffset: 0; }
}
</style>
