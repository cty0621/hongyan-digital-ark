### Task 3: 路由与全局布局骨架

**Files:**
- Create: `web/src/router/index.js`（重写）、`web/src/components/layout/SiteHeader.vue`、`web/src/components/layout/SiteFooter.vue`、`web/src/views/NotFoundView.vue`、全部 17 个页面占位文件（路径见文件结构总览 views/ 一节）
- Modify: `web/src/App.vue`

**Interfaces:**
- Produces: 路由表（后续任务只往已建好的占位页里填内容，不改路由）；`SiteHeader`（导航数据、移动端汉堡菜单）；`SiteFooter`。

- [ ] **Step 1: 重写 web/src/router/index.js**

```js
import { createRouter, createWebHistory } from 'vue-router'

// 导航数据（两级：一级栏目 + 二级子菜单），SiteHeader 复用
export const NAV_ITEMS = [
  { path: '/', label: '首页', children: [] },
  { path: '/digital-red', label: '数字红岩', children: [
    { path: '/digital-red/manuscript', label: '狱中八条·全息手稿' },
    { path: '/digital-red', label: '文物会说话' },
    { path: '/digital-red/photo-restore', label: 'AI 老照片修复' } ] },
  { path: '/intangible', label: '非遗匠心', children: [
    { path: '/intangible', label: '非遗目录' },
    { path: '/intangible/papercut', label: '剪纸模拟器' },
    { path: '/intangible/print', label: '版画生成器' },
    { path: '/intangible/crafts', label: '夏布·竹编文创' } ] },
  { path: '/ai-dream', label: 'AI 造梦', children: [
    { path: '/ai-dream/xiaolubu', label: '跨时空对话·小萝卜头' },
    { path: '/ai-dream/qa', label: '方舟知识库问答' },
    { path: '/ai-dream/avatar', label: '红岩风格头像' },
    { path: '/ai-dream/poem', label: '狱中诗风写诗' } ] },
  { path: '/plaza', label: '共创广场', children: [] },
  { path: '/study-tour', label: '云上研学', children: [
    { path: '/study-tour/vr', label: '渣滓洞 VR 漫游' },
    { path: '/study-tour/map', label: '红色打卡地图' },
    { path: '/study-tour/activities', label: '研学活动日历' } ] },
  { path: '/archive', label: '档案资讯库', children: [] }
]

const routes = [
  { path: '/', name: 'home', component: () => import('@/views/home/HomeView.vue') },
  { path: '/digital-red', name: 'digital-red', component: () => import('@/views/digital-red/DigitalRedView.vue') },
  { path: '/digital-red/manuscript', name: 'manuscript', component: () => import('@/views/digital-red/ManuscriptView.vue') },
  { path: '/digital-red/relic/:id', name: 'relic-detail', component: () => import('@/views/digital-red/RelicDetailView.vue') },
  { path: '/digital-red/photo-restore', name: 'photo-restore', component: () => import('@/views/digital-red/PhotoRestoreView.vue') },
  { path: '/intangible', name: 'intangible', component: () => import('@/views/intangible/IntangibleView.vue') },
  { path: '/intangible/:id', name: 'intangible-detail', component: () => import('@/views/intangible/IntangibleDetailView.vue') },
  { path: '/intangible/papercut', name: 'papercut', component: () => import('@/views/intangible/PapercutView.vue') },
  { path: '/intangible/print', name: 'printmaker', component: () => import('@/views/intangible/PrintmakerView.vue') },
  { path: '/intangible/crafts', name: 'crafts', component: () => import('@/views/intangible/CraftsView.vue') },
  { path: '/ai-dream', name: 'ai-dream', component: () => import('@/views/ai-dream/XiaolubuView.vue') },
  { path: '/ai-dream/xiaolubu', name: 'xiaolubu', component: () => import('@/views/ai-dream/XiaolubuView.vue') },
  { path: '/ai-dream/qa', name: 'qa', component: () => import('@/views/ai-dream/QaView.vue') },
  { path: '/ai-dream/avatar', name: 'avatar', component: () => import('@/views/ai-dream/AvatarView.vue') },
  { path: '/ai-dream/poem', name: 'poem', component: () => import('@/views/ai-dream/PoemView.vue') },
  { path: '/plaza', name: 'plaza', component: () => import('@/views/plaza/PlazaView.vue') },
  { path: '/plaza/work/:id', name: 'work-detail', component: () => import('@/views/plaza/WorkDetailView.vue') },
  { path: '/study-tour', name: 'study-tour', component: () => import('@/views/study-tour/StudyTourView.vue') },
  { path: '/study-tour/vr', name: 'vr', component: () => import('@/views/study-tour/VrView.vue') },
  { path: '/study-tour/map', name: 'map', component: () => import('@/views/study-tour/MapView.vue') },
  { path: '/study-tour/activities', name: 'activities', component: () => import('@/views/study-tour/ActivitiesView.vue') },
  { path: '/archive', name: 'archive', component: () => import('@/views/archive/ArchiveView.vue') },
  { path: '/archive/article/:id', name: 'article-detail', component: () => import('@/views/archive/ArticleDetailView.vue') },
  { path: '/admin', name: 'admin', component: () => import('@/views/admin/AdminView.vue') },
  { path: '/:pathMatch(.*)*', name: 'not-found', component: () => import('@/views/NotFoundView.vue') }
]

const router = createRouter({ history: createWebHistory(), routes, scrollBehavior: () => ({ top: 0 }) })

export default router
```

- [ ] **Step 2: 修改 App.vue 为全局布局**

```vue
<template>
  <div class="app-shell">
    <SiteHeader />
    <main class="app-main">
      <router-view v-slot="{ Component }">
        <transition name="fade" mode="out-in">
          <component :is="Component" />
        </transition>
      </router-view>
    </main>
    <SiteFooter />
  </div>
</template>

<script setup>
import SiteHeader from '@/components/layout/SiteHeader.vue'
import SiteFooter from '@/components/layout/SiteFooter.vue'
</script>

<style scoped>
.app-shell { min-height: 100vh; display: flex; flex-direction: column; }
.app-main { flex: 1; }
</style>
```

- [ ] **Step 3: 编写 SiteHeader.vue（导航 + 移动端汉堡）**

```vue
<template>
  <header class="site-header">
    <div class="header-inner">
      <router-link to="/" class="brand">
        <img src="@/assets/decor/logo.svg" alt="方舟 logo" class="brand-logo" />
        <span class="brand-name">红岩·非遗数字方舟</span>
      </router-link>

      <nav class="nav-desktop" aria-label="主导航">
        <div v-for="item in NAV_ITEMS" :key="item.path" class="nav-item"
             :class="{ active: isActive(item) }">
          <router-link :to="item.path">{{ item.label }}</router-link>
          <div v-if="item.children.length" class="submenu">
            <router-link v-for="child in item.children" :key="child.path"
                         :to="child.path" class="submenu-item">{{ child.label }}</router-link>
          </div>
        </div>
      </nav>

      <button class="menu-toggle" aria-label="打开菜单" @click="open = true">
        <span></span><span></span><span></span>
      </button>
    </div>

    <el-drawer v-model="open" direction="rtl" size="72%" :with-header="false">
      <nav class="nav-mobile" aria-label="移动端导航">
        <router-link v-for="item in NAV_ITEMS" :key="item.path"
                     :to="item.path" class="m-item" @click="open = false">{{ item.label }}</router-link>
        <template v-for="item in NAV_ITEMS" :key="'sub-' + item.path">
          <router-link v-for="child in item.children" :key="child.path" :to="child.path"
                       class="m-item m-sub" @click="open = false">{{ child.label }}</router-link>
        </template>
      </nav>
    </el-drawer>
  </header>
</template>

<script setup>
import { ref } from 'vue'
import { useRoute } from 'vue-router'
import { NAV_ITEMS } from '@/router'

const open = ref(false)
const route = useRoute()
const isActive = (item) =>
  route.path === item.path || item.children.some(c => route.path.startsWith(c.path) && c.path !== item.path)
</script>

<style scoped>
.site-header { position: sticky; top: 0; z-index: 100; background: rgba(247, 242, 233, 0.96); border-bottom: 1px solid var(--gold-soft); backdrop-filter: blur(6px); }
.header-inner { max-width: 1200px; margin: 0 auto; padding: 0 var(--sp-page); height: 64px; display: flex; align-items: center; justify-content: space-between; }
.brand { display: flex; align-items: center; gap: 10px; }
.brand-logo { width: 36px; height: 36px; }
.brand-name { font-family: var(--font-title); color: var(--red-primary); font-size: 1.15rem; white-space: nowrap; }
.nav-desktop { display: flex; gap: 4px; }
.nav-item { position: relative; }
.nav-item > a { display: block; padding: 10px 14px; color: var(--ink); border-radius: var(--radius-btn); transition: all var(--dur-fast) var(--ease-out); }
.nav-item:hover > a, .nav-item.active > a { color: var(--red-primary); background: rgba(139, 0, 0, 0.06); }
.submenu { display: none; position: absolute; top: 100%; left: 0; min-width: 200px; background: var(--linen-card); border: 1px solid var(--gold-soft); border-radius: var(--radius-card); box-shadow: var(--shadow-float); padding: 8px; }
.nav-item:hover .submenu { display: block; }
.submenu-item { display: block; padding: 8px 12px; color: var(--ink); border-radius: var(--radius-btn); }
.submenu-item:hover { color: var(--red-primary); background: rgba(139, 0, 0, 0.06); }
.menu-toggle { display: none; width: 40px; height: 40px; border: none; background: none; cursor: pointer; flex-direction: column; justify-content: center; gap: 5px; padding: 8px; }
.menu-toggle span { display: block; height: 2px; background: var(--red-primary); border-radius: 2px; }
.nav-mobile { display: flex; flex-direction: column; }
.m-item { padding: 14px 8px; color: var(--ink); font-family: var(--font-title); border-bottom: 1px solid var(--gold-soft); }
.m-sub { font-family: var(--font-body); padding-left: 24px; font-size: var(--fs-small); color: var(--ink-secondary); }
@media (max-width: 768px) {
  .nav-desktop { display: none; }
  .menu-toggle { display: flex; }
}
</style>
```

- [ ] **Step 4: 编写 SiteFooter.vue**

```vue
<template>
  <footer class="site-footer">
    <div class="footer-inner">
      <p class="footer-slogan">以非遗为舟，载红岩精神 · 以 AI 为桥，跨时空对话</p>
      <p class="footer-links">
        <router-link to="/">首页</router-link>
        <router-link to="/plaza">共创广场</router-link>
        <router-link to="/study-tour">云上研学</router-link>
        <router-link to="/admin">管理入口</router-link>
      </p>
      <p class="footer-copy">
        红岩·非遗数字方舟 · 仅供红色研学教育传播，全部作品禁止商用<br />
        史料来源：红岩联线、红岩革命历史博物馆、重庆市非遗保护中心公开资料
      </p>
    </div>
  </footer>
</template>

<style scoped>
.site-footer { background: var(--pine-deep); color: #E8E0D0; padding: 2.5rem var(--sp-page); text-align: center; }
.footer-inner > * + * { margin-top: 0.75rem; }
.footer-slogan { font-family: var(--font-title); font-size: var(--fs-h3); color: var(--gold); }
.footer-links { display: flex; justify-content: center; gap: 1.5rem; flex-wrap: wrap; }
.footer-links a { color: #E8E0D0; opacity: 0.85; }
.footer-links a:hover { color: var(--gold); opacity: 1; }
.footer-copy { font-size: var(--fs-tiny); opacity: 0.6; }
</style>
```

- [ ] **Step 5: 编写 NotFoundView.vue 与 17 个占位页**

`web/src/views/NotFoundView.vue`：

```vue
<template>
  <div class="page-container" style="text-align:center">
    <h1 style="font-size:4rem">404</h1>
    <p style="margin:1rem 0">这一页沉入了历史的烟云，没有找到。</p>
    <router-link to="/"><button class="btn btn-primary">返回方舟首页</button></router-link>
  </div>
</template>
```

其余 17 个页面占位统一为（以 `web/src/views/home/HomeView.vue` 为例，各页替换标题文案，后续任务直接重写该文件内容）：

```vue
<template>
  <div class="page-container">
    <h1>首页｜方舟总览</h1>
    <p>建设中……</p>
  </div>
</template>
```

- [ ] **Step 6: 验证**

```bash
cd "D:\红岩·非遗数字方舟\web" && npm run dev
```

逐一访问：`/`、`/digital-red/manuscript`、`/intangible/papercut`、`/ai-dream/xiaolubu`、`/plaza`、`/study-tour/vr`、`/archive`、`/admin`、`/xyz`（404）。Expected: 全部渲染、无控制台报错、导航高亮正确；窗口缩到 375px 宽导航变汉堡菜单。截图存档 `docs/collab/screenshots/T3-路由骨架.png`。

- [ ] **Step 7: 提交（须先向用户确认）**

```bash
git add web/src/router web/src/components/layout web/src/views web/src/App.vue && git commit -m "feat: 路由骨架与全局布局（导航/页脚/404）"
```

