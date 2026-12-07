import { createRouter, createWebHistory } from 'vue-router'

// Task 3 将替换为完整路由表，此处为骨架验收用的最小欢迎页
const Welcome = { template: '<div class="page-container"><h1>红岩·非遗数字方舟</h1><p>工程骨架已就绪，七大模块页面建设中……</p></div>' }

const router = createRouter({
  history: createWebHistory(),
  routes: [{ path: '/', component: Welcome }]
})

export default router
