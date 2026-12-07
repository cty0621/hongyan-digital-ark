<template>
  <div class="page-container">
    <SectionTitle title="渣滓洞 VR 漫游" subtitle="WASD 移动、拖拽转视角——自建示意场景，非实景拍摄" />
    <div class="vr-stage linen-card" ref="stageRef"></div>
    <div class="vr-toolbar">
      <button class="btn btn-outline" @click="speak">🔊 播放讲解</button>
      <button class="btn btn-outline" @click="speechSynthesis.cancel()">⏹ 停止</button>
      <span class="vr-hint">场景为 Three.js 白模示意，配合下方讲解文字参观</span>
    </div>
    <div class="vr-caption linen-card">
      <h3>渣滓洞 · 讲解词</h3>
      <p>{{ SCRIPT }}</p>
    </div>
  </div>
</template>

<script setup>
import { onMounted, onBeforeUnmount, ref, shallowRef } from 'vue'
import { createVrScene } from '@/three/vrScene'
import SectionTitle from '@/components/common/SectionTitle.vue'

const stageRef = ref(null)
const scene = shallowRef(null)

const SCRIPT = '渣滓洞原是一座小煤窑，因渣多煤少而得名。1943 年起，这里被用作监狱。牢房狭小阴暗，放风坝是难友们为数不多的活动空间。1949 年 11 月 27 日，大屠杀发生，两百余位烈士在此殉难。今天，我们走进这座院坝，缅怀英烈，也记住他们在狱中绣红旗、写诗、坚持学习的模样。'

function speak() {
  try {
    const u = new SpeechSynthesisUtterance(SCRIPT)
    u.lang = 'zh-CN'
    u.rate = 0.9
    speechSynthesis.cancel()
    speechSynthesis.speak(u)
  } catch { /* 无语音引擎时静默，讲解词常驻展示 */ }
}

onMounted(() => { scene.value = createVrScene(stageRef.value) })
onBeforeUnmount(() => {
  speechSynthesis.cancel()
  scene.value && scene.value.dispose()
})
</script>

<style scoped>
.vr-stage { height: 520px; overflow: hidden; padding: 0; position: relative; }
.vr-toolbar { display: flex; align-items: center; gap: 0.75rem; margin-top: 1rem; flex-wrap: wrap; }
.vr-hint { color: var(--ink-secondary); font-size: var(--fs-small); }
.vr-caption h3 { margin-bottom: 0.5rem; }
.vr-caption p { color: var(--ink-secondary); }
@media (max-width: 768px) { .vr-stage { height: 380px; } }
</style>
