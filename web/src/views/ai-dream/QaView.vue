<template>
  <div class="page-container">
    <SectionTitle title="方舟知识库问答" subtitle="中立客观的史料助手——所有回答附权威来源，适合写研学报告、核验史料" />
    <div class="chat-wrap linen-card">
      <ChatPanel mode="qa"
        intro="你好，我是方舟知识库助手。关于红岩历史、文物与重庆非遗，你想查什么？我会附上权威来源。" />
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
