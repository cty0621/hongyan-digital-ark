<template>
  <div class="marquee" @mouseenter="stop" @mouseleave="start">
    <transition-group name="slide" tag="div" class="marquee-track">
      <router-link v-for="(item, i) in items" :key="item.link"
                   :to="item.link" class="marquee-item" v-show="i === current">
        <img :src="item.image" :alt="item.title" loading="lazy" />
        <div class="marquee-caption">
          <span class="badge badge-red">{{ item.tag || '精选' }}</span>
          <p>{{ item.title }}</p>
        </div>
      </router-link>
    </transition-group>
    <div class="marquee-dots">
      <span v-for="(item, i) in items" :key="i" class="dot"
            :class="{ on: i === current }" @click="current = i"></span>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
const props = defineProps({ items: { type: Array, default: () => [] } })
const current = ref(0)
let timer = null
const start = () => {
  clearInterval(timer)
  if (!props.items.length) {
    current.value = 0
    return
  }
  timer = setInterval(() => { current.value = (current.value + 1) % props.items.length }, 4000)
}
const stop = () => clearInterval(timer)
onMounted(start)
onBeforeUnmount(stop)
</script>

<style scoped>
.marquee { position: relative; border-radius: var(--radius-card); overflow: hidden; box-shadow: var(--shadow-float); }
.marquee-track { display: grid; }
.marquee-item { position: relative; grid-area: 1 / 1; }
.marquee-item img { width: 100%; aspect-ratio: 21 / 9; object-fit: cover; }
.marquee-caption { position: absolute; left: 0; right: 0; bottom: 0; padding: 1.5rem 2rem; background: linear-gradient(transparent, rgba(43, 33, 24, 0.75)); color: #F7F2E9; display: flex; align-items: center; gap: 0.75rem; }
.marquee-dots { position: absolute; right: 1rem; bottom: 0.75rem; display: flex; gap: 6px; }
.dot { width: 8px; height: 8px; border-radius: 50%; background: rgba(247, 242, 233, 0.5); cursor: pointer; }
.dot.on { background: var(--gold); }
.slide-enter-active, .slide-leave-active { transition: opacity var(--dur-mid) var(--ease-out); }
.slide-enter-from, .slide-leave-to { opacity: 0; }
</style>
