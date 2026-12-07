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
