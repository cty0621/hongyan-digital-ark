import { createRouter, createWebHistory } from 'vue-router'
import { h } from 'vue'

// Task 3 将替换为完整路由表，此处为骨架验收用的最小欢迎页
const Welcome = {
  render: () =>
    h('div', { class: 'page-container' }, [
      h('h1', '红岩·非遗数字方舟'),
      h('p', '工程骨架已就绪，七大模块页面建设中……')
    ])
}

const router = createRouter({
  history: createWebHistory(),
  routes: [{ path: '/', component: Welcome }]
})

export default router
