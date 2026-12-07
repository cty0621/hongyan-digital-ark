<template>
  <div class="page-container">
    <SectionTitle title="跨时空对话 · 小萝卜头" subtitle="宋振中，狱中长大的孩子——第一人称讲述他的见闻（对话内容由 AI 生成，史料依据全部可查）" />
    <div class="chat-wrap linen-card">
      <ChatPanel mode="xiaolubu"
        intro="你好呀，我是小萝卜头。你想听我在白公馆里的故事吗？我可会认字了，是黄将军教我的。" />
    </div>
  </div>
</template>

<script setup>
import SectionTitle from '@/components/common/SectionTitle.vue'
import ChatPanel from '@/components/chat/ChatPanel.vue'
</script>

<style scoped>
.chat-wrap { padding: 0.5rem; }
</style>
