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
          <router-link :to="item.path"
                       :aria-expanded="!!item.children.length"
                       :aria-haspopup="!!item.children.length ? 'true' : undefined">{{ item.label }}</router-link>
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

    <el-drawer v-model="open" direction="rtl" size="72%" :with-header="false" append-to-body>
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
.site-header { position: sticky; top: 0; z-index: 100; background: var(--header-bg); border-bottom: 1px solid var(--gold-soft); backdrop-filter: blur(6px); }
.header-inner { max-width: 1200px; margin: 0 auto; padding: 0 var(--sp-page); height: 64px; display: flex; align-items: center; justify-content: space-between; }
.brand { display: flex; align-items: center; gap: 10px; }
.brand-logo { width: 36px; height: 36px; }
.brand-name { font-family: var(--font-title); color: var(--red-primary); font-size: 1.15rem; white-space: nowrap; }
.nav-desktop { display: flex; gap: 4px; }
.nav-item { position: relative; }
.nav-item > a { display: block; padding: 10px 14px; color: var(--ink); border-radius: var(--radius-btn); transition: all var(--dur-fast) var(--ease-out); }
.nav-item:hover > a, .nav-item.active > a { color: var(--red-primary); background: var(--red-primary-soft); }
.submenu { display: none; position: absolute; top: 100%; left: 0; min-width: 200px; background: var(--linen-card); border: 1px solid var(--gold-soft); border-radius: var(--radius-card); box-shadow: var(--shadow-float); padding: 8px; }
.nav-item:hover .submenu { display: block; }
.nav-item:focus-within .submenu { display: block; }
.submenu-item { display: block; padding: 8px 12px; color: var(--ink); border-radius: var(--radius-btn); }
.submenu-item:hover { color: var(--red-primary); background: var(--red-primary-soft); }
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
