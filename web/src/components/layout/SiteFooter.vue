<template>
  <footer class="site-footer">
    <div class="footer-inner">
      <p class="footer-slogan">以非遗为舟，载红岩精神 · 以 AI 为桥，跨时空对话</p>
      <p class="footer-links">
        <router-link to="/">首页</router-link>
        <router-link to="/plaza">共创广场</router-link>
        <router-link to="/study-tour">云上研学</router-link>
        <router-link to="/admin">管理入口</router-link>
        <button class="footer-link-btn" @click="creditsVisible = true">素材授权说明</button>
      </p>
      <p class="footer-copy">
        红岩·非遗数字方舟 · 仅供红色研学教育传播，全部作品禁止商用<br />
        史料来源：红岩联线、红岩革命历史博物馆、重庆市非遗保护中心公开资料
      </p>
    </div>
  </footer>

  <el-dialog v-model="creditsVisible" title="素材与授权说明" width="520px" append-to-body>
    <ul class="credits-list">
      <li>插图与纹理：AI 生成原创插画与手绘 SVG，标注「示意图」性质，无第三方版权</li>
      <li>标题字体：Noto Serif SC（思源宋体）子集，SIL OFL 1.1 开源授权</li>
      <li>正文字体：系统字体栈</li>
      <li>重庆地图 GeoJSON：阿里 DataV 公开数据接口，已标注来源</li>
      <li>史料文字：红岩联线、红岩革命历史博物馆、重庆市非遗保护中心公开资料，逐条标注出处</li>
    </ul>
    <p class="credits-note">完整清单见项目文档「素材与授权清单」。</p>
  </el-dialog>
</template>

<script setup>
import { ref } from 'vue'

const creditsVisible = ref(false)
</script>

<style scoped>
.site-footer { background: var(--pine-deep); color: var(--footer-text); padding: 2.5rem var(--sp-page); text-align: center; }
.footer-inner > * + * { margin-top: 0.75rem; }
.footer-slogan { font-family: var(--font-title); font-size: var(--fs-h3); color: var(--gold); }
.footer-links { display: flex; justify-content: center; gap: 1.5rem; flex-wrap: wrap; }
.footer-links a { color: var(--footer-text-soft); }
.footer-links a:hover { color: var(--gold); }
.footer-link-btn { background: none; border: none; color: var(--footer-text-soft); font-size: inherit; font-family: inherit; cursor: pointer; padding: 0; }
.footer-link-btn:hover { color: var(--gold); }
.footer-copy { font-size: var(--fs-tiny); color: var(--footer-text); opacity: 0.6; }
.credits-list { padding-left: 1.2em; line-height: 2; font-size: var(--fs-small); }
.credits-note { font-size: var(--fs-tiny); color: var(--ink-secondary); margin-top: 0.5rem; }
</style>
