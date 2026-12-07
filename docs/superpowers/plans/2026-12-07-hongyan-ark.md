# 红岩·非遗数字方舟 实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 建成「红岩·非遗数字方舟」——集红岩史料数字化、重庆非遗体验、AI 跨时空对话、共创广场、云上研学于一体的沉浸式 Web 平台（毕业设计，Web 前端方向）。

**Architecture:** 纯前端 Vue3 SPA + 本地 JSON 模拟数据 + Node Express 轻量代理（隐藏 AI Key、解决 CORS）。「检索在前端、生成在后端」：前端对 corpus.json 规则匹配（模拟 RAG），命中后携带史料片段请求代理转发 LLM；任何失败自动降级到本地模拟适配器。

**Tech Stack:** Vue3 + Vite + Element Plus + Pinia + Vue Router + ECharts + Three.js；Node 18+ Express；Vitest。

## Global Constraints

- npm 使用国内镜像：`web/.npmrc` 配置 `registry=https://registry.npmmirror.com`
- 代码注释、提交信息、页面文案一律简体中文
- git 提交信息使用中文；**每次提交前须向用户确认**（用户全局配置要求），提交信息不加 Co-Authored-By 内容
- 史实内容（文物介绍、AI 回答、资讯）一律经 `SourceCite` 组件标注来源，不得编造
- 每页须在 375 / 768 / 1440 三档宽度验收（截图存档 `docs/collab/screenshots/T<任务号>-<说明>.png`）
- 所有列表页必须接入三态组件（加载中 / 空数据 / 加载失败）
- 图片素材一律 WebP，单张 ≤ 200KB（hero ≤ 300KB）
- AI 密钥只存在于 `server/.env`，不入库、不打包
- 数据 JSON 字段严格按规格第 2 节：corpus 条目字段为 `{id, patterns, title, content, child, source{title,url}, audience}`
- 每个关键迭代在 `docs/collab/人机协同节点记录.md` 追加节点（意图/指令原文/AI 结果/我的判断/调整/留痕），全项目累计 ≥ 12 个节点
- 依赖库用流行活跃版本（以 package.json 实际安装为准，本机 Node 24）：vue@3、vite@8、pinia@4、vue-router@4、element-plus@2、echarts@6、three@0.187、express@4、vitest@5；Node 要求 ≥ 22（Task 1 审查确认后更新本行）

## 文件结构总览

```
红岩·非遗数字方舟/
├── docs/
│   ├── superpowers/specs/2026-12-07-hongyan-ark-design.md   # 设计规格（已存在）
│   └── collab/                     # 毕业设计工作稿（Task 1 建模板）
│       ├── 人机协同节点记录.md
│       ├── 设计说明素材.md
│       └── screenshots/
├── web/
│   ├── .npmrc                      # 国内镜像
│   ├── package.json  vite.config.js  index.html
│   ├── src/
│   │   ├── main.js  App.vue
│   │   ├── router/index.js
│   │   ├── styles/tokens.css  global.css  element-override.css
│   │   ├── assets/
│   │   │   ├── fonts/NotoSerifSC-Bold.woff2          # 标题字体子集
│   │   │   ├── decor/linen.svg  stone-line.svg  red-ribbon.svg  logo.svg
│   │   │   ├── geo/chongqing.json                    # 地图 GeoJSON（Task 18）
│   │   │   └── img/               # 原创素材（Task 5 生成）：relics/r01.webp… works/w01.webp…
│   │   ├── components/
│   │   │   ├── layout/SiteHeader.vue  SiteFooter.vue
│   │   │   └── common/StateViews.vue  SourceCite.vue  SectionTitle.vue
│   │   │               RedRibbon.vue  Marquee.vue  WorkCard.vue  FilterBar.vue
│   │   ├── data/                  # relics.json intangible.json works.json
│   │   │                          # activities.json articles.json corpus.json
│   │   ├── stores/data.js  works.js  user.js  settings.js  chat.js
│   │   ├── utils/heat.js  corpus.js  histogram.js  poem.js  image.js
│   │   │        woodcut.js  echarts.js
│   │   ├── api/ai.js              # AIService：Remote/Local 适配 + 自动降级
│   │   ├── three/manuscriptScene.js  vrScene.js
│   │   └── views/
│   │       ├── home/HomeView.vue
│   │       ├── digital-red/DigitalRedView.vue  ManuscriptView.vue
│   │       │               RelicDetailView.vue  PhotoRestoreView.vue
│   │       ├── intangible/IntangibleView.vue  IntangibleDetailView.vue
│   │       │               PapercutView.vue  PrintmakerView.vue  CraftsView.vue
│   │       ├── ai-dream/XiaolubuView.vue  QaView.vue  AvatarView.vue  PoemView.vue
│   │       ├── plaza/PlazaView.vue  WorkDetailView.vue  SubmitWorkDialog.vue
│   │       ├── study-tour/StudyTourView.vue  VrView.vue  MapView.vue  ActivitiesView.vue
│   │       ├── archive/ArchiveView.vue  ArticleDetailView.vue
│   │       ├── admin/AdminView.vue
│   │       └── NotFoundView.vue
│   └── tests/heat.spec.js  corpus.spec.js  histogram.spec.js
│             poem.spec.js  works-store.spec.js  ai.spec.js
└── server/
    ├── package.json  .env.example
    ├── index.js  prompts.js
    └── providers/deepseek.js  glm.js  mock.js
```

---
### Task 1: 工程脚手架与基础配置

**Files:**
- Create: `web/package.json`、`web/vite.config.js`、`web/.npmrc`、`web/index.html`、`web/src/main.js`、`web/src/App.vue`、`web/.gitignore`、`server/package.json`、`server/.env.example`、`.gitignore`、`README.md`、`docs/collab/人机协同节点记录.md`、`docs/collab/设计说明素材.md`
- 根目录执行 `git init`

**Interfaces:**
- Produces: 根/`web`/`server` 三包结构；`npm run dev` 启动开发服务器（5173）；`npm run build` 产出 `web/dist`；Vite 代理 `/api` → `http://localhost:3000`；别名 `@` → `web/src`。

- [ ] **Step 1: 初始化 git 仓库与 .gitignore**

```bash
cd "D:\红岩·非遗数字方舟"
git init
```

创建根 `.gitignore`：

```gitignore
node_modules/
dist/
*.local
server/.env
.DS_Store
Thumbs.db
~$*.docx
```

- [ ] **Step 2: 创建 web 脚手架**

```bash
cd "D:\红岩·非遗数字方舟"
npm create vite@latest web -- --template vue
cd web
npm install
npm install vue-router@4 pinia element-plus echarts three
npm install -D vitest
```

创建 `web/.npmrc`：

```
registry=https://registry.npmmirror.com
```

- [ ] **Step 3: 编写 web/vite.config.js**

```js
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { fileURLToPath, URL } from 'node:url'

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) }
  },
  server: {
    port: 5173,
    proxy: { '/api': { target: 'http://localhost:3000', changeOrigin: true } }
  },
  test: {
    environment: 'node',
    include: ['tests/**/*.spec.js']
  }
})
```

修改 `web/package.json` 的 scripts：

```json
"scripts": {
  "dev": "vite",
  "build": "vite build",
  "preview": "vite preview",
  "test": "vitest run"
}
```

- [ ] **Step 4: 编写 web/index.html**

```html
<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="description" content="红岩·非遗数字方舟——以非遗为舟，载红岩精神，以 AI 为桥，跨时空对话" />
    <title>红岩·非遗数字方舟</title>
  </head>
  <body>
    <div id="app"></div>
    <script type="module" src="/src/main.js"></script>
  </body>
</html>
```

- [ ] **Step 5: 编写 web/src/main.js 与 App.vue**

`web/src/main.js`（全局样式装配见 Task 2，此处先引用占位）：

```js
import { createApp } from 'vue'
import { createPinia } from 'pinia'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import zhCn from 'element-plus/es/locale/lang/zh-cn'
import App from './App.vue'
import router from './router'
import './styles/tokens.css'
import './styles/global.css'
import './styles/element-override.css'

createApp(App).use(createPinia()).use(router).use(ElementPlus, { locale: zhCn }).mount('#app')
```

`web/src/App.vue`：

```vue
<template>
  <router-view />
</template>
```

（为让 Task 1 可独立验收，`web/src/router/index.js` 先建最小路由指向 App 内的欢迎页，Task 3 再替换为完整路由。创建 `web/src/router/index.js`：）

```js
import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(),
  routes: [{ path: '/', component: () => import('@/App.vue') }]
})

export default router
```

同时创建三个样式占位文件（各一行注释即可）：

```css
/* tokens.css / global.css / element-override.css —— Task 2 填充 */
```

- [ ] **Step 6: 创建 server 骨架**

`server/package.json`：

```json
{
  "name": "hongyan-ark-server",
  "private": true,
  "type": "module",
  "scripts": { "start": "node index.js" },
  "dependencies": { "express": "^4.19.2", "dotenv": "^16.4.5" }
}
```

`server/.env.example`：

```
# 供应商：deepseek 或 glm
PROVIDER=deepseek
DEEPSEEK_API_KEY=
GLM_API_KEY=
PORT=3000
```

- [ ] **Step 7: 创建毕业设计工作稿模板**

`docs/collab/人机协同节点记录.md`：

```markdown
# 人机协同节点记录（工作稿）

> 对应模板要求：全文 ≥ 12 个节点，编号 N任务号-序号；指令原文必须一字不改粘贴。

| 节点 | 任务 | 偏差类型(A-E) | 指令原文 | AI 结果 | 我的判断 | 调整 | 留痕 |
| --- | --- | --- | --- | --- | --- | --- | --- |
```

`docs/collab/设计说明素材.md`：

```markdown
# 设计说明素材（工作稿）

## 风格板（含色号）
## 线框图
## 否掉的方案（截图 + 理由）
## AI 失败/偏离记录（≥3 处）
```

- [ ] **Step 8: 编写 README.md**

```markdown
# 红岩·非遗数字方舟

集红岩史料数字化展示、重庆非遗体验、AI 跨时空交互、用户文创共创、线上研学导览于一体的沉浸式 Web 平台（毕业设计）。

## 启动

```bash
cd web && npm install && npm run dev   # 前端 http://localhost:5173
cd server && npm install && npm start  # AI 代理 http://localhost:3000（可选，未启动时 AI 自动模拟模式）
```

## 部署

`npm run build` 产出 `web/dist`；云服务器 Nginx 托管 dist 并将 `/api` 反代到 Node 代理。

## 文档

- 设计规格：`docs/superpowers/specs/`
- 实施计划：`docs/superpowers/plans/`
```

- [ ] **Step 9: 验证**

```bash
cd "D:\红岩·非遗数字方舟\web" && npm run build
```

Expected: 构建成功，产出 `dist/`。再执行 `npm run dev`，浏览器打开 http://localhost:5173 出现页面即通过。

- [ ] **Step 10: 提交（须先向用户确认）**

```bash
git add -A && git commit -m "chore: 初始化工程脚手架与基础配置"
```

### Task 2: 设计系统与纹理资源

**Files:**
- Create: `web/src/styles/tokens.css`、`web/src/styles/global.css`、`web/src/styles/element-override.css`、`web/src/assets/decor/linen.svg`、`web/src/assets/decor/stone-line.svg`、`web/src/assets/decor/red-ribbon.svg`、`web/src/assets/decor/logo.svg`、`web/src/assets/fonts/NotoSerifSC-Bold.woff2`

**Interfaces:**
- Produces: CSS 变量（见下），供所有页面使用；`RedRibbon.vue` 等组件（Task 4）直接引用这些 SVG 资源。

- [ ] **Step 1: 编写 tokens.css（全站唯一色板来源）**

```css
:root {
  /* 色板：新中式赛博红 */
  --red-primary: #8B0000;
  --red-deep: #5C0000;
  --red-soft: #A93226;
  --pine-deep: #244033;
  --pine-dark: #16281F;
  --linen-bg: #F7F2E9;
  --linen-card: #FCF9F2;
  --ink: #2B2118;
  --ink-secondary: #6B5F52;
  --gold: #C9A05E;
  --gold-soft: #E4D3B0;
  --success: #4E7A5A;
  --warning: #B8860B;
  --danger: #A03A3A;
  /* 字阶 */
  --fs-hero: clamp(2rem, 4.5vw, 3.25rem);
  --fs-h1: clamp(1.5rem, 3vw, 2.25rem);
  --fs-h2: clamp(1.25rem, 2.2vw, 1.625rem);
  --fs-h3: 1.125rem;
  --fs-body: 1rem;
  --fs-small: 0.875rem;
  --fs-tiny: 0.75rem;
  /* 间距 */
  --sp-page: clamp(1rem, 4vw, 4rem);
  --sp-section: clamp(2rem, 6vw, 5rem);
  --sp-card: 1.25rem;
  --gap-grid: 1.25rem;
  /* 圆角与阴影 */
  --radius-card: 10px;
  --radius-btn: 6px;
  --shadow-card: 0 2px 12px rgba(43, 33, 24, 0.08);
  --shadow-float: 0 8px 28px rgba(43, 33, 24, 0.16);
  /* 动效 */
  --ease-out: cubic-bezier(0.4, 0, 0.2, 1);
  --dur-fast: 200ms;
  --dur-mid: 300ms;
  --dur-slow: 400ms;
  /* 字体栈 */
  --font-title: 'NotoSerifSC-Bold', 'Songti SC', 'STSong', 'SimSun', serif;
  --font-body: 'Source Han Sans SC', 'PingFang SC', 'Microsoft YaHei', 'Noto Sans SC', sans-serif;
}

@font-face {
  font-family: 'NotoSerifSC-Bold';
  src: url('../assets/fonts/NotoSerifSC-Bold.woff2') format('woff2');
  font-weight: 700;
  font-display: swap;
}
```

- [ ] **Step 2: 编写 global.css**

```css
* { box-sizing: border-box; margin: 0; padding: 0; }

html { scroll-behavior: smooth; }

body {
  font-family: var(--font-body);
  color: var(--ink);
  background-color: var(--linen-bg);
  background-image: url('../assets/decor/linen.svg');
  background-size: 360px;
  line-height: 1.7;
  font-size: var(--fs-body);
}

h1, h2, h3, .serif { font-family: var(--font-title); color: var(--red-primary); }

a { color: var(--red-primary); text-decoration: none; }
a:hover { color: var(--red-soft); }

img { max-width: 100%; display: block; }

/* 页面容器：全站统一 */
.page-container { max-width: 1200px; margin: 0 auto; padding: var(--sp-section) var(--sp-page); }
.page-container > * + * { margin-top: var(--sp-section); }

/* 石刻线条分隔线 */
.stone-divider {
  height: 28px;
  background: url('../assets/decor/stone-line.svg') center / contain no-repeat;
  margin: var(--sp-section) 0;
  opacity: 0.85;
}

/* 夏布纹理卡片 */
.linen-card {
  background: var(--linen-card);
  background-image: url('../assets/decor/linen.svg');
  background-size: 300px;
  border: 1px solid var(--gold-soft);
  border-radius: var(--radius-card);
  box-shadow: var(--shadow-card);
  padding: var(--sp-card);
}

/* 按钮三态 */
.btn { display: inline-flex; align-items: center; gap: 0.5em; padding: 0.55em 1.4em; border: none; border-radius: var(--radius-btn); font-size: var(--fs-body); cursor: pointer; transition: all var(--dur-fast) var(--ease-out); font-family: var(--font-body); }
.btn-primary { background: var(--red-primary); color: #F7F2E9; }
.btn-primary:hover { background: var(--red-deep); }
.btn-outline { background: transparent; color: var(--red-primary); border: 1px solid var(--red-primary); }
.btn-outline:hover { background: rgba(139, 0, 0, 0.06); }
.btn:disabled { opacity: 0.5; cursor: not-allowed; }

/* 徽章 */
.badge { display: inline-block; padding: 0.15em 0.7em; border-radius: 999px; font-size: var(--fs-tiny); }
.badge-red { background: rgba(139, 0, 0, 0.1); color: var(--red-primary); }
.badge-gold { background: rgba(201, 160, 94, 0.18); color: #8A6A2F; }
.badge-green { background: rgba(78, 122, 90, 0.14); color: var(--success); }

/* 光晕呼吸动效 */
.glow-pulse { animation: glowPulse 8s ease-in-out infinite; }
@keyframes glowPulse {
  0%, 100% { opacity: 0.55; }
  50% { opacity: 1; }
}

/* 页面进入过渡 */
.fade-enter-active, .fade-leave-active { transition: opacity var(--dur-mid) var(--ease-out); }
.fade-enter-from, .fade-leave-to { opacity: 0; }

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; }
}
```

- [ ] **Step 3: 编写 element-override.css（Element Plus 主题覆写）**

```css
:root {
  --el-color-primary: #8B0000;
  --el-color-primary-light-3: #A93226;
  --el-color-primary-light-5: #B85A4C;
  --el-color-primary-light-7: #D3A39A;
  --el-color-primary-light-8: #E5C8C2;
  --el-color-primary-light-9: #F5E8E6;
  --el-color-primary-dark-2: #5C0000;
  --el-color-success: #4E7A5A;
  --el-color-warning: #B8860B;
  --el-color-danger: #A03A3A;
  --el-border-radius-base: 6px;
  --el-font-family: var(--font-body);
}

.el-button--primary { font-family: var(--font-body); }
.el-dialog { border-radius: var(--radius-card); }
.el-dialog__title { font-family: var(--font-title); color: var(--red-primary); }
.el-message { border-radius: var(--radius-btn); }
.el-table th { background: rgba(139, 0, 0, 0.04) !important; color: var(--red-primary); }
```

- [ ] **Step 4: 编写四个原创 SVG 资源**

`web/src/assets/decor/linen.svg`（夏布麻布纹理，feTurbulence 织纹）：

```svg
<svg xmlns="http://www.w3.org/2000/svg" width="360" height="360">
  <filter id="cloth">
    <feTurbulence type="fractalNoise" baseFrequency="0.9 0.55" numOctaves="2" seed="7" result="noise"/>
    <feColorMatrix in="noise" type="matrix" values="0 0 0 0 0.55  0 0 0 0 0.51  0 0 0 0 0.46  0 0 0 0.045 0"/>
  </filter>
  <rect width="360" height="360" filter="url(#cloth)"/>
  <g stroke="#8A7A5F" stroke-opacity="0.10" stroke-width="1">
    <line x1="0" y1="18" x2="360" y2="18"/><line x1="0" y1="54" x2="360" y2="54"/>
    <line x1="0" y1="90" x2="360" y2="90"/><line x1="0" y1="126" x2="360" y2="126"/>
    <line x1="0" y1="162" x2="360" y2="162"/><line x1="0" y1="198" x2="360" y2="198"/>
    <line x1="0" y1="234" x2="360" y2="234"/><line x1="0" y1="270" x2="360" y2="270"/>
    <line x1="0" y1="306" x2="360" y2="306"/><line x1="0" y1="342" x2="360" y2="342"/>
  </g>
</svg>
```

`web/src/assets/decor/stone-line.svg`（大足石刻线刻分隔，中为莲纹，两侧蔓草线）：

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 28">
  <g fill="none" stroke="#C9A05E" stroke-width="1.6" stroke-linecap="round">
    <path d="M0 14 H180"/>
    <path d="M480 14 H300"/>
    <path d="M240 4 c-7 0 -12 4 -12 10 s5 10 12 10 s12 -4 12 -10 s-5 -10 -12 -10"/>
    <path d="M196 14 c-8 -6 -8 -12 0 -18 M196 14 c8 -6 8 -12 0 -18" opacity="0.7"/>
    <path d="M284 14 c8 -6 8 -12 0 -18 M284 14 c-8 -6 -8 -12 0 -18" opacity="0.7"/>
  </g>
</svg>
```

`web/src/assets/decor/red-ribbon.svg`（红飘带，渐变描边路径）：

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 90">
  <defs>
    <linearGradient id="ribbonGrad" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#A93226"/>
      <stop offset="0.5" stop-color="#8B0000"/>
      <stop offset="1" stop-color="#5C0000"/>
    </linearGradient>
  </defs>
  <path d="M0 60 C 80 15, 150 85, 240 45 S 400 10, 470 50 S 570 55, 600 35"
        fill="none" stroke="url(#ribbonGrad)" stroke-width="7" stroke-linecap="round"/>
</svg>
```

`web/src/assets/decor/logo.svg`（方舟 + 红梅简形 logo）：

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <path d="M8 40 L32 16 L56 40 V50 H8 Z" fill="#8B0000"/>
  <path d="M32 16 v24" stroke="#F7F2E9" stroke-width="2.5"/>
  <path d="M20 40 v10 M44 40 v10" stroke="#244033" stroke-width="3" stroke-linecap="round"/>
  <circle cx="32" cy="10" r="3.2" fill="#C9A05E"/>
</svg>
```

- [ ] **Step 5: 生成标题字体子集（思源宋体 700）**

```bash
cd "D:\红岩·非遗数字方舟\web"
pip install fonttools brotli -i https://pypi.tuna.tsinghua.edu.cn/simple
curl -L -o /tmp/NotoSerifSC-Bold.otf "https://cdn.jsdelivr.net/gh/notofonts/noto-cjk@main/Serif/OTF/SimplifiedChinese/NotoSerifSC-Bold.otf"
# 提取 src 下所有中文汉字为字符集（含 data/*.json 文案）
python - <<'EOF'
import glob, re
chars = set()
for f in glob.glob('src/**/*.*', recursive=True):
    try: text = open(f, encoding='utf-8').read()
    except Exception: continue
    chars.update(re.findall(r'[\u4e00-\u9fff]', text))
open('charset.txt', 'w', encoding='utf-8').write(''.join(sorted(chars)))
print('chars:', len(chars))
EOF
pyftsubset /tmp/NotoSerifSC-Bold.otf --text-file=charset.txt \
  --output-file=src/assets/fonts/NotoSerifSC-Bold.woff2 --flavor=woff2
```

Expected: 输出 `chars: N`（N > 2000），生成 woff2 文件约 300~800KB。若字符集太少（任务后段文案未录入），后续任务补跑一次此命令即可。

- [ ] **Step 6: 验证**

```bash
cd "D:\红岩·非遗数字方舟\web" && npm run dev
```

浏览器打开 http://localhost:5173：页面底色为米白并带麻布纹理；`F12` 控制台无报错。截图存档 `docs/collab/screenshots/T2-设计系统.png`。

- [ ] **Step 7: 提交（须先向用户确认）**

```bash
git add web/src/styles web/src/assets && git commit -m "feat: 设计系统 tokens 与原创纹理资源"
```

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

### Task 4: 公共组件套件

**Files:**
- Create: `web/src/components/common/StateViews.vue`、`SourceCite.vue`、`SectionTitle.vue`、`RedRibbon.vue`、`Marquee.vue`、`WorkCard.vue`、`FilterBar.vue`

**Interfaces:**
- Consumes: 设计 tokens（Task 2）
- Produces: 组件 props/events 如下，页面任务（Task 9 起）直接消费：
  - `StateViews`：props `{ type: 'loading'|'empty'|'error', text?, onRetry? }`（error 时显示重试按钮，点击触发 `onRetry`）
  - `SourceCite`：props `{ source: {title, url}|Array }`，渲染「史料来源」标注行
  - `SectionTitle`：props `{ title, subtitle? }`，含红飘带装饰
  - `RedRibbon`：props `{ width? }`，纯装饰动画
  - `Marquee`：props `{ items: Array<{image,title,link}> }`，自动轮播，emit `null`
  - `WorkCard`：props `{ work: Object }`，emit `click`（跳详情由父级处理），展示类型标签与热度
  - `FilterBar`：props `{ modelValue: {zone,category,theme,sort,keyword} }`，emit `update:modelValue`；筛选项常量从 `@/data/works.json` 派生前用固定枚举（见代码）

- [ ] **Step 1: 编写 StateViews.vue**

```vue
<template>
  <div class="state-views" role="status">
    <template v-if="type === 'loading'">
      <el-skeleton :rows="4" animated class="state-skeleton" />
      <p class="state-text">正在加载，请稍候……</p>
    </template>
    <template v-else-if="type === 'empty'">
      <div class="state-icon">🛶</div>
      <p class="state-text">{{ text || '这里还空着，等待第一件作品靠岸。' }}</p>
    </template>
    <template v-else>
      <div class="state-icon">⚠️</div>
      <p class="state-text">{{ text || '加载失败了，可能是网络不太稳定。' }}</p>
      <button class="btn btn-primary" @click="$emit('retry')">重新加载</button>
    </template>
  </div>
</template>

<script setup>
defineProps({ type: { type: String, required: true }, text: String })
defineEmits(['retry'])
</script>

<style scoped>
.state-views { text-align: center; padding: 3rem 1rem; color: var(--ink-secondary); }
.state-icon { font-size: 2.5rem; margin-bottom: 0.75rem; }
.state-text { font-size: var(--fs-small); margin-bottom: 1rem; }
.state-skeleton { max-width: 640px; margin: 0 auto; }
</style>
```

- [ ] **Step 2: 编写 SourceCite.vue（全站史实溯源统一组件）**

```vue
<template>
  <div class="source-cite">
    <div class="cite-title">
      <i class="cite-mark"></i>史料来源
    </div>
    <ul class="cite-list">
      <li v-for="(s, i) in list" :key="i">
        <span class="cite-name">{{ s.title }}</span>
        <a v-if="s.url" :href="s.url" target="_blank" rel="noopener noreferrer" class="cite-link">查看原文 ↗</a>
      </li>
    </ul>
  </div>
</template>

<script setup>
import { computed } from 'vue'
const props = defineProps({ source: { type: [Object, Array], required: true } })
const list = computed(() => Array.isArray(props.source) ? props.source : [props.source])
</script>

<style scoped>
.source-cite { border-left: 3px solid var(--gold); background: rgba(201, 160, 94, 0.08); padding: 0.75rem 1rem; border-radius: 0 var(--radius-btn) var(--radius-btn) 0; font-size: var(--fs-small); }
.cite-title { color: #8A6A2F; font-weight: 600; display: flex; align-items: center; gap: 6px; margin-bottom: 0.25rem; }
.cite-mark { width: 8px; height: 8px; background: var(--gold); border-radius: 50%; display: inline-block; }
.cite-list { list-style: none; }
.cite-list li { display: flex; justify-content: space-between; gap: 1rem; flex-wrap: wrap; }
.cite-link { font-size: var(--fs-tiny); }
</style>
```

- [ ] **Step 3: 编写 SectionTitle.vue 与 RedRibbon.vue**

`SectionTitle.vue`：

```vue
<template>
  <div class="section-title">
    <h2>{{ title }}</h2>
    <RedRibbon :width="140" />
    <p v-if="subtitle" class="subtitle">{{ subtitle }}</p>
  </div>
</template>

<script setup>
import RedRibbon from './RedRibbon.vue'
defineProps({ title: { type: String, required: true }, subtitle: String })
</script>

<style scoped>
.section-title { text-align: center; margin-bottom: 2rem; }
.section-title h2 { font-size: var(--fs-h1); letter-spacing: 0.08em; }
.subtitle { color: var(--ink-secondary); font-size: var(--fs-small); margin-top: 0.5rem; }
</style>
```

`RedRibbon.vue`：

```vue
<template>
  <svg class="red-ribbon" :width="width" height="26" viewBox="0 0 600 90"
       preserveAspectRatio="xMidYMid meet" aria-hidden="true">
    <defs>
      <linearGradient id="ribbonGrad" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stop-color="#A93226" />
        <stop offset="0.5" stop-color="#8B0000" />
        <stop offset="1" stop-color="#5C0000" />
      </linearGradient>
    </defs>
    <path class="ribbon-path" d="M0 60 C 80 15, 150 85, 240 45 S 400 10, 470 50 S 570 55, 600 35"
          fill="none" stroke="url(#ribbonGrad)" stroke-width="7" stroke-linecap="round" />
  </svg>
</template>

<script setup>
defineProps({ width: { type: Number, default: 200 } })
</script>

<style scoped>
.red-ribbon { display: block; margin: 0.35rem auto; }
.ribbon-path {
  stroke-dasharray: 900; stroke-dashoffset: 900;
  animation: draw 3s var(--ease-out) infinite alternate;
}
@keyframes draw {
  0% { stroke-dashoffset: 900; }
  100% { stroke-dashoffset: 0; }
}
</style>
```

- [ ] **Step 4: 编写 Marquee.vue（轮播展区）**

```vue
<template>
  <div class="marquee" @mouseenter="stop" @mouseleave="start">
    <transition-group name="slide" tag="div" class="marquee-track">
      <router-link v-for="(item, i) in items" :key="item.link + '-' + current"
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
defineProps({ items: { type: Array, default: () => [] } })
const current = ref(0)
let timer = null
const start = () => { timer = setInterval(() => { current.value = (current.value + 1) % Math.max(1, document.querySelectorAll('.marquee-item').length || 3) }, 4000) }
const stop = () => clearInterval(timer)
onMounted(start)
onBeforeUnmount(stop)
</script>

<style scoped>
.marquee { position: relative; border-radius: var(--radius-card); overflow: hidden; box-shadow: var(--shadow-float); }
.marquee-item { position: relative; }
.marquee-item img { width: 100%; aspect-ratio: 21 / 9; object-fit: cover; }
.marquee-caption { position: absolute; left: 0; right: 0; bottom: 0; padding: 1.5rem 2rem; background: linear-gradient(transparent, rgba(43, 33, 24, 0.75)); color: #F7F2E9; display: flex; align-items: center; gap: 0.75rem; }
.marquee-dots { position: absolute; right: 1rem; bottom: 0.75rem; display: flex; gap: 6px; }
.dot { width: 8px; height: 8px; border-radius: 50%; background: rgba(247, 242, 233, 0.5); cursor: pointer; }
.dot.on { background: var(--gold); }
.slide-enter-active, .slide-leave-active { transition: opacity var(--dur-mid) var(--ease-out); }
.slide-enter-from, .slide-leave-to { opacity: 0; }
</style>
```

- [ ] **Step 5: 编写 WorkCard.vue 与 FilterBar.vue**

`WorkCard.vue`：

```vue
<template>
  <article class="work-card linen-card" @click="$emit('click', work)">
    <div class="work-cover">
      <img :src="work.cover" :alt="work.title" loading="lazy" />
      <span class="work-type badge" :class="typeClass">{{ typeLabel }}</span>
    </div>
    <h3 class="work-title">{{ work.title }}</h3>
    <p class="work-desc">{{ work.desc }}</p>
    <div class="work-meta">
      <span class="badge badge-gold" v-if="work.intangible_name">{{ work.intangible_name }}</span>
      <span class="work-heat">🔥 {{ heat(work.view_count, work.like_count) }}</span>
      <span class="work-likes">👍 {{ work.like_count }}</span>
    </div>
  </article>
</template>

<script setup>
import { computed } from 'vue'
import { heat } from '@/utils/heat'

const props = defineProps({ work: { type: Object, required: true } })
defineEmits(['click'])
const TYPE_LABELS = { '传承人': '匠心标杆', 'AI': 'AI 星火', '手工': '指尖薪火' }
const typeLabel = computed(() => TYPE_LABELS[props.work.type] || props.work.type)
const typeClass = computed(() => ({ '传承人': 'badge-gold', 'AI': 'badge-red', '手工': 'badge-green' })[props.work.type] || 'badge-red')
</script>

<style scoped>
.work-card { cursor: pointer; transition: transform var(--dur-mid) var(--ease-out), box-shadow var(--dur-mid) var(--ease-out); }
.work-card:hover { transform: translateY(-4px); box-shadow: var(--shadow-float); }
.work-cover { position: relative; border-radius: 6px; overflow: hidden; margin-bottom: 0.75rem; }
.work-cover img { aspect-ratio: 4 / 3; object-fit: cover; width: 100%; }
.work-type { position: absolute; top: 8px; left: 8px; }
.work-title { font-size: var(--fs-h3); color: var(--ink); margin-bottom: 0.35rem; }
.work-desc { font-size: var(--fs-small); color: var(--ink-secondary); display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; margin-bottom: 0.6rem; }
.work-meta { display: flex; align-items: center; gap: 0.75rem; font-size: var(--fs-tiny); color: var(--ink-secondary); }
.work-heat { margin-left: auto; }
</style>
```

`FilterBar.vue`：

```vue
<template>
  <div class="filter-bar linen-card">
    <el-radio-group :model-value="modelValue.zone" @update:model-value="patch('zone', $event)">
      <el-radio-button value="all">全部</el-radio-button>
      <el-radio-button value="传承人">匠心标杆</el-radio-button>
      <el-radio-button value="AI">AI 星火</el-radio-button>
      <el-radio-button value="手工">指尖薪火</el-radio-button>
    </el-radio-group>
    <el-select :model-value="modelValue.category" placeholder="非遗品类" clearable
               style="width: 140px" @update:model-value="patch('category', $event || 'all')">
      <el-option v-for="c in CATEGORIES" :key="c" :label="c" :value="c" />
    </el-select>
    <el-select :model-value="modelValue.theme" placeholder="主题" clearable
               style="width: 140px" @update:model-value="patch('theme', $event || 'all')">
      <el-option v-for="t in THEMES" :key="t" :label="t" :value="t" />
    </el-select>
    <el-select :model-value="modelValue.sort" style="width: 140px"
               @update:model-value="patch('sort', $event)">
      <el-option label="最新发布" value="latest" />
      <el-option label="热度优先" value="hot" />
    </el-select>
    <el-input v-if="showSearch" :model-value="modelValue.keyword" placeholder="搜索作品名称/灵感"
              clearable style="width: 200px" @update:model-value="patch('keyword', $event || '')" />
    <slot name="extra"></slot>
  </div>
</template>

<script setup>
const props = defineProps({
  modelValue: { type: Object, required: true },
  showSearch: { type: Boolean, default: true }
})
const emit = defineEmits(['update:modelValue'])
const CATEGORIES = ['版画', '剪纸', '夏布', '竹编', '川剧']
const THEMES = ['红梅', '小萝卜头', '江姐', '狱中八条', '黎明信仰']
const patch = (key, value) => emit('update:modelValue', { ...props.modelValue, [key]: value })
</script>

<style scoped>
.filter-bar { display: flex; align-items: center; gap: 0.75rem; flex-wrap: wrap; padding: 1rem var(--sp-card); margin-bottom: 1.5rem; }
@media (max-width: 768px) {
  .filter-bar { flex-direction: column; align-items: stretch; }
  .filter-bar .el-select, .filter-bar .el-input { width: 100% !important; }
}
</style>
```

- [ ] **Step 6: 验证（组件演示页）**

临时在 `HomeView.vue` 中引入全部组件渲染一遍（后续 Task 8 重写首页）：确认组件无报错、交互正常。截图存档 `docs/collab/screenshots/T4-组件套件.png`，验证后保留演示代码不动（Task 8 覆盖）。

```bash
cd "D:\红岩·非遗数字方舟\web" && npm run dev
```

- [ ] **Step 7: 提交（须先向用户确认）**

```bash
git add web/src/components/common && git commit -m "feat: 公共组件套件（三态/溯源/卡片/筛选/轮播/飘带）"
```

### Task 5: 原创视觉素材生成

**Files:**
- Create: `web/src/assets/img/relics/r01.webp`…`r08.webp`、`web/src/assets/img/intangible/i01.webp`…`i05.webp`、`web/src/assets/img/works/w01.webp`…`w30.webp`、`web/src/assets/img/home/hero.webp`、`web/src/assets/img/home/place.webp`（占位图）、`web/src/assets/img/activities/a01.webp`…`a06.webp`、`web/src/assets/img/articles/ar01.webp`…`ar06.webp`、`web/src/assets/img/manuscript-bg.webp`（手稿纹理）
- Create: `docs/collab/素材授权清单.md`

**Interfaces:**
- Produces: 图片文件路径（Task 6 数据 JSON 的 `cover` 字段、页面任务直接引用这些相对路径，如 `@/assets/img/relics/r01.webp`）

- [ ] **Step 1: 用 gen-images 技能生成原创插画风素材**

调用 Skill `gen-images`，逐批生成（新中式赛博红插画风格，米白/深红/墨绿/描金配色，禁止出现真实人物肖像照片、禁止仿真实文物照片，全部为「示意图」性质插画）：

1. 文物 8 张：狱中八条手稿、江姐针线包、小萝卜头铅笔、狱中绣红旗、陈然诗稿、白公馆监舍模型、渣滓洞大门、地下电台零件
2. 非遗 5 张：綦江农民版画、红岩剪纸、荣昌夏布织机、重庆竹编、川剧脸谱
3. 作品封面 30 张（对应 Task 6 的 30 条作品主题：红梅、五角星、江姐剪影、小萝卜头、狱中八条、黎明信仰 × 版画/剪纸/夏布/竹编/川剧载体组合）
4. 首页 hero 1 张（方舟意象 + 红岩 + 非遗长卷）、活动 6 张、资讯 6 张、手稿纹理 1 张

保存至对应目录，检查每张：无文字水印、无真实人像。

- [ ] **Step 2: 转 WebP 并压缩（单张 ≤ 200KB，hero ≤ 300KB）**

```bash
cd "D:\红岩·非遗数字方舟\web"
pip install pillow -i https://pypi.tuna.tsinghua.edu.cn/simple
python - <<'EOF'
from pathlib import Path
from PIL import Image
import sys
for p in Path('src/assets/img').rglob('*.png'):
    out = p.with_suffix('.webp')
    im = Image.open(p).convert('RGB')
    im.save(out, 'WEBP', quality=78, method=6)
    if out.stat().st_size > 250_000:
        im2 = im.resize((min(im.width, 1200), min(im.height, 900)))
        im2.save(out, 'WEBP', quality=70, method=6)
    print(out, out.stat().st_size // 1024, 'KB')
    p.unlink()
EOF
```

Expected: 每行输出文件名与 KB 数，全部 ≤ 250KB。

- [ ] **Step 3: 编写素材授权清单**

`docs/collab/素材授权清单.md`：

```markdown
# 素材与授权清单（对应附录 E）

| 素材 | 来源 | 授权方式 |
| --- | --- | --- |
| 全部插图（文物示意/非遗/作品封面/hero/活动/资讯） | AI 生成原创插画（gen-images 技能，2026-12） | 原创生成，无第三方版权；标注「示意图」性质 |
| 纹理与装饰 SVG（夏布/石刻线/红飘带/logo） | 手绘原创 SVG | 原创 |
| 标题字体 Noto Serif SC（子集 woff2） | Google Noto Fonts | SIL OFL 1.1 开源授权 |
| 正文字体（系统字体栈） | 系统自带 | — |
| 重庆地图 GeoJSON | 阿里 DataV（https://datav.aliyun.com） | 公开数据接口，标注来源 |
| 史料文字内容 | 红岩联线/红岩革命历史博物馆/重庆非遗保护中心公开资料 | 学习研究用途，逐条标注出处 |
```

- [ ] **Step 4: 验证与提交（须先向用户确认）**

抽查 3 张图片打开正常、大小合规。截图存档 `docs/collab/screenshots/T5-素材样例.png`。

```bash
git add web/src/assets/img docs/collab/素材授权清单.md && git commit -m "feat: 原创视觉素材与授权清单"
```

### Task 6: 基础数据 JSON + useDataStore

**Files:**
- Create: `web/src/data/relics.json`、`intangible.json`、`works.json`、`activities.json`、`articles.json`、`corpus.json`、`web/src/stores/data.js`

**Interfaces:**
- Consumes: Task 5 图片路径
- Produces: 数据 schema（后续所有 store/页面消费）；`useDataStore`：`state { data: {relics, intangible, works, activities, articles, corpus}, loading, error }`，`action loadAll() → Promise`，`getter byId` 系列辅助。

- [ ] **Step 1: 编写 relics.json（8 件文物，完整 JSON）**

字段：`{id, name, desc, cover, model(null), source{title,url}, view_count, create_time}`。史料表述保守准确，来源均为红岩联线/红岩革命历史博物馆公开资料：

```json
[
  { "id": "r01", "name": "狱中八条意见手稿", "desc": "1949年重庆解放前夕，被关押在渣滓洞、白公馆的共产党员在狱中总结斗争经验教训，由罗广斌脱险后追记整理，形成《关于重庆组织破坏的经过和狱中情形的报告》，其中凝结为八条意见，后称「狱中八条」。", "cover": "assets/img/relics/r01.webp", "model": null, "source": { "title": "红岩革命历史博物馆「狱中八条」专题展陈", "url": "https://www.hongyan.info/" }, "view_count": 1286, "create_time": "2026-10-01" },
  { "id": "r02", "name": "江姐的针线包", "desc": "江竹筠烈士在狱中使用过的针线包。江姐在渣滓洞狱中受尽酷刑仍坚贞不屈，被难友们尊称为「江姐」。", "cover": "assets/img/relics/r02.webp", "model": null, "source": { "title": "红岩联线文物档案", "url": "https://www.hongyan.info/" }, "view_count": 2103, "create_time": "2026-10-01" },
  { "id": "r03", "name": "小萝卜头的铅笔头", "desc": "宋振中烈士（小萝卜头）在白公馆狱中学习用的短铅笔头。他在狱中长大，用草纸和铅笔头识字，牺牲时年仅8岁。", "cover": "assets/img/relics/r03.webp", "model": null, "source": { "title": "红岩革命历史博物馆馆藏介绍", "url": "https://www.hongyan.info/" }, "view_count": 3520, "create_time": "2026-10-01" },
  { "id": "r04", "name": "狱中绣制的五星红旗", "desc": "重庆解放前夕，白公馆狱中的难友得知新中国成立的消息后，凭想象绣制的一面五星红旗。", "cover": "assets/img/relics/r04.webp", "model": null, "source": { "title": "红岩联线「绣红旗」史料专题", "url": "https://www.hongyan.info/" }, "view_count": 1847, "create_time": "2026-10-01" },
  { "id": "r05", "name": "陈然《我的「自白」书》诗稿", "desc": "《挺进报》负责人陈然在狱中写下的诗篇，「对着死亡我放声大笑」等诗句广为传诵。", "cover": "assets/img/relics/r05.webp", "model": null, "source": { "title": "红岩革命历史博物馆烈士诗抄展陈", "url": "https://www.hongyan.info/" }, "view_count": 1460, "create_time": "2026-10-01" },
  { "id": "r06", "name": "白公馆监狱旧址", "desc": "原为军阀白驹的郊外别墅（香山别墅），1939年被军统设为看守所，关押过大量革命志士，小萝卜头一家即被囚于此。", "cover": "assets/img/relics/r06.webp", "model": null, "source": { "title": "全国重点文物保护单位档案（白公馆）", "url": "https://www.hongyan.info/" }, "view_count": 2650, "create_time": "2026-10-01" },
  { "id": "r07", "name": "渣滓洞监狱旧址", "desc": "原为小煤窑，因渣多煤少而得名「渣滓洞」。1943年起被用作监狱，1949年11月27日发生大屠杀，200余位烈士殉难。", "cover": "assets/img/relics/r07.webp", "model": null, "source": { "title": "全国重点文物保护单位档案（渣滓洞）", "url": "https://www.hongyan.info/" }, "view_count": 3012, "create_time": "2026-10-01" },
  { "id": "r08", "name": "地下电台零件", "desc": "抗战时期重庆地下党组织秘密电台使用的零件残件，见证隐蔽战线上的无声斗争。", "cover": "assets/img/relics/r08.webp", "model": null, "source": { "title": "红岩联线隐蔽战线史料专题", "url": "https://www.hongyan.info/" }, "view_count": 890, "create_time": "2026-10-01" }
]
```

（注意：`cover` 字段在代码中经 `import.meta.glob` 或直接改写为 `new URL('@assets/…', import.meta.url)` 不可行——统一约定：**JSON 里存相对路径字符串** `assets/img/relics/r01.webp`，页面用 `new URL('@/assets/...')` 不行则用 `import.meta.glob` 注册。实现时采用：`web/src/utils/assets.js` 导出 `const imgMap = import.meta.glob('@/assets/img/**/*.webp', { eager: true, as: 'url' })` 与 `img(path)` 函数按 `assets/img/...` 键取真实 URL。各视图用 `img(w.cover)`。此约定写入本任务产物。）

- [ ] **Step 2: 编写 intangible.json（5 项，完整 JSON）**

字段：`{id, name, category, area, level, desc, cover, red_story}`：

```json
[
  { "id": "i01", "name": "綦江农民版画", "category": "版画", "area": "重庆市綦江区", "level": "市级", "desc": "綦江农民版画以木刻刀法和乡土题材著称，构图饱满、色彩明快。传承人用刀与版，刻出《红岩》《狱中八条》等红色主题作品，让英烈形象走进乡土艺术。", "cover": "assets/img/intangible/i01.webp", "red_story": "版画刀法刚劲如革命者的风骨，黑白木刻天然适合表现狱中斗争的光影。" },
  { "id": "i02", "name": "红岩剪纸", "category": "剪纸", "area": "重庆市北碚区等", "level": "市级", "desc": "重庆民间剪纸历史悠久，红纸一剪一世界。以红梅、五角星、江姐剪影为主题的红岩剪纸，成为重庆红色文创的代表形式。", "cover": "assets/img/intangible/i02.webp", "red_story": "狱中难友用草纸剪出红星相互鼓舞，剪纸是最朴素的信念表达。" },
  { "id": "i03", "name": "荣昌夏布", "category": "夏布", "area": "重庆市荣昌区", "level": "国家级", "desc": "荣昌夏布织造技艺以苎麻为原料，绩纱、织布全手工完成，质地轻柔透气。夏布红梅挂画把红色主题与千年织造技艺结合。", "cover": "assets/img/intangible/i03.webp", "red_story": "一梭一线如革命岁月的接力，苎麻纤维的坚韧恰似红岩精神的底色。" },
  { "id": "i04", "name": "重庆竹编", "category": "竹编", "area": "重庆市秀山县等", "level": "市级", "desc": "重庆山区竹资源丰富，竹编器物与玩具承载生活智慧。竹编五角星、红船等红色主题文创让传统技艺讲起新故事。", "cover": "assets/img/intangible/i04.webp", "red_story": "革命年代，竹编器物曾用于掩护传递情报，编织物里藏着无声的战线。" },
  { "id": "i05", "name": "川剧", "category": "川剧", "area": "重庆市", "level": "国家级", "desc": "川剧是巴渝文化的名片，变脸、高腔名扬天下。川剧《江姐》以地方戏演绎红岩故事，是红色经典与非遗舞台的融合典范。", "cover": "assets/img/intangible/i05.webp", "red_story": "川剧《江姐》选段唱红了半个世纪，「红岩上红梅开」的旋律出自歌剧，也在川剧舞台上久久回荡。" }
]
```

- [ ] **Step 3: 编写 works.json（30 条）**

字段：`{id, title, cover, desc, inspiration, type('传承人'|'AI'|'手工'), category, theme, intangible_id, red_story_id, author, view_count, like_count, status('approved'), create_time}`。前 3 条完整示例，其余按表录入（cover 对应 Task 5 的 w01~w30，create_time 从 2026-09-01 起逐条 +3 天，view/like 按表给值）：

```json
[
  { "id": "w01", "title": "红梅傲雪·木刻组画", "cover": "assets/img/works/w01.webp", "desc": "以綦江木刻刀法表现歌乐山红梅凌霜，五幅一组，黑白对比强烈。", "inspiration": "取材于歌乐山红梅与《红岩》小说经典场景，致敬狱中革命者的傲骨。", "type": "传承人", "category": "版画", "theme": "红梅", "intangible_id": "i01", "red_story_id": "r07", "author": "綦江农民版画院传承人", "view_count": 1520, "like_count": 486, "status": "approved", "create_time": "2026-09-01" },
  { "id": "w02", "title": "黎明·AI 綦江风格长卷", "cover": "assets/img/works/w02.webp", "desc": "AI 按綦江版画笔意生成的红岩黎明长卷，配红岩格言。", "inspiration": "用 AI 学习版画刀法质感，描绘狱中黎明意象。", "type": "AI", "category": "版画", "theme": "黎明信仰", "intangible_id": "i01", "red_story_id": "r05", "author": "平台 AI 共创", "view_count": 980, "like_count": 312, "status": "approved", "create_time": "2026-09-04" },
  { "id": "w03", "title": "五角星剪纸（研学作品）", "cover": "assets/img/works/w03.webp", "desc": "小学生研学课上的对折剪纸五角星，刀口虽稚嫩，心意真挚。", "inspiration": "渣滓洞研学 + 剪纸体验营现场创作。", "type": "手工", "category": "剪纸", "theme": "黎明信仰", "intangible_id": "i02", "red_story_id": "r04", "author": "研学学生作品", "view_count": 640, "like_count": 205, "status": "approved", "create_time": "2026-09-07" }
]
```

其余 27 条按此表录入（主题列取值：红梅/小萝卜头/江姐/狱中八条/黎明信仰；类型 10 传承人 + 10 AI + 10 手工；作者统一用「綦江农民版画院传承人 / 平台 AI 共创 / 研学学生作品」）：

| id | title | type | category | theme | view | like |
| --- | --- | --- | --- | --- | --- | --- |
| w04 | 小萝卜头·铅笔与蝴蝶（版画） | 传承人 | 版画 | 小萝卜头 | 1102 | 351 |
| w05 | 江姐剪影系列剪纸 | 传承人 | 剪纸 | 江姐 | 1335 | 402 |
| w06 | 夏布红梅挂画 | 传承人 | 夏布 | 红梅 | 876 | 268 |
| w07 | 竹编五角星灯 | 传承人 | 竹编 | 黎明信仰 | 745 | 230 |
| w08 | 川剧脸谱·江姐造型 | 传承人 | 川剧 | 江姐 | 921 | 287 |
| w09 | 狱中八条·木刻书签组 | 传承人 | 版画 | 狱中八条 | 688 | 211 |
| w10 | 红梅窗花剪纸组 | 传承人 | 剪纸 | 红梅 | 990 | 305 |
| w11 | 苎麻织就的红星 | 传承人 | 夏布 | 黎明信仰 | 812 | 249 |
| w12 | 竹编红船 | 传承人 | 竹编 | 黎明信仰 | 703 | 220 |
| w13 | 川剧《江姐》海报风插画 | 传承人 | 川剧 | 江姐 | 1056 | 333 |
| w14 | AI 川剧脸谱·红岩少年 | AI | 川剧 | 小萝卜头 | 1150 | 378 |
| w15 | AI 剪纸风·狱中绣红旗 | AI | 剪纸 | 黎明信仰 | 1260 | 415 |
| w16 | AI 版画·铁窗外的黎明 | AI | 版画 | 黎明信仰 | 1088 | 340 |
| w17 | AI 夏布纹理·红梅诗笺 | AI | 夏布 | 红梅 | 902 | 276 |
| w18 | AI 竹编纹样·五星 | AI | 竹编 | 黎明信仰 | 764 | 235 |
| w19 | AI 川剧风·江姐头像 | AI | 川剧 | 江姐 | 1244 | 398 |
| w20 | AI 剪纸·小萝卜头与蝴蝶 | AI | 剪纸 | 小萝卜头 | 1176 | 362 |
| w21 | AI 版画·红岩格言墙 | AI | 版画 | 狱中八条 | 830 | 254 |
| w22 | AI 夏布·黎明长卷 | AI | 夏布 | 黎明信仰 | 848 | 260 |
| w23 | AI 川剧·狱中诗社群像 | AI | 川剧 | 狱中八条 | 795 | 241 |
| w24 | 手剪红梅（研学） | 手工 | 剪纸 | 红梅 | 520 | 168 |
| w25 | 手绘版画临摹·江姐 | 手工 | 版画 | 江姐 | 585 | 177 |
| w26 | 手工竹编小篮（研学） | 手工 | 竹编 | 小萝卜头 | 462 | 150 |
| w27 | 夏布扎染红星（研学） | 手工 | 夏布 | 黎明信仰 | 501 | 155 |
| w28 | 剪纸·狱中八条书签（研学） | 手工 | 剪纸 | 狱中八条 | 545 | 162 |
| w29 | 版画拓印·红梅（研学） | 手工 | 版画 | 红梅 | 610 | 189 |
| w30 | 剪纸·小萝卜头铅笔（研学） | 手工 | 剪纸 | 小萝卜头 | 572 | 171 |

- [ ] **Step 4: 编写 activities.json（6 场）**

字段：`{id, title, time, address, status('报名中'|'即将开始'|'已结束'), desc, cover, point{name, lng, lat}}`。示例：

```json
[
  { "id": "a01", "title": "渣滓洞研学 + 剪纸体验营", "time": "2026-12-20 09:00", "address": "重庆市沙坪坝区渣滓洞监狱旧址", "status": "报名中", "desc": "上午参观渣滓洞旧址、聆听红岩故事，下午体验红岩主题剪纸创作，作品可提交共创广场。", "cover": "assets/img/activities/a01.webp", "point": { "name": "渣滓洞监狱旧址", "lng": 106.4345, "lat": 29.5630 } },
  { "id": "a02", "title": "白公馆·小萝卜头故事会", "time": "2027-01-10 14:00", "address": "重庆市沙坪坝区白公馆监狱旧址", "status": "报名中", "desc": "跟随讲解员走进白公馆，听小萝卜头的故事，现场体验「跨时空对话」AI 互动。", "cover": "assets/img/activities/a02.webp", "point": { "name": "白公馆监狱旧址", "lng": 106.4290, "lat": 29.5585 } },
  { "id": "a03", "title": "綦江版画院红色主题版画研学", "time": "2027-02-15 09:30", "address": "重庆市綦江区农民版画院", "status": "即将开始", "desc": "走进版画院看传承人刻印，亲手拓印红梅主题小版画。", "cover": "assets/img/activities/a03.webp", "point": { "name": "綦江农民版画院", "lng": 106.6510, "lat": 29.0280 } },
  { "id": "a04", "title": "荣昌夏布小镇织造体验", "time": "2027-03-08 10:00", "address": "重庆市荣昌区夏布小镇", "status": "即将开始", "desc": "体验绩麻、织布工序，完成一方夏布红梅杯垫。", "cover": "assets/img/activities/a04.webp", "point": { "name": "荣昌夏布小镇", "lng": 105.5944, "lat": 29.4047 } },
  { "id": "a05", "title": "红岩联线展厅研学日", "time": "2026-11-02 09:00", "address": "重庆市渝中区红岩革命纪念馆", "status": "已结束", "desc": "参观红岩革命纪念馆基本陈列，完成研学手册打卡。", "cover": "assets/img/activities/a05.webp", "point": { "name": "红岩革命纪念馆", "lng": 106.4990, "lat": 29.5530 } },
  { "id": "a06", "title": "川剧《江姐》赏析工作坊", "time": "2026-10-18 19:30", "address": "重庆市川剧院", "status": "已结束", "desc": "观看川剧《江姐》选段，学习红岩主题川剧脸谱绘制。", "cover": "assets/img/activities/a06.webp", "point": { "name": "重庆市川剧院", "lng": 106.5510, "lat": 29.5635 } }
]
```

- [ ] **Step 5: 编写 articles.json（12 条）**

字段：`{id, title, content, source, url, publish_time, category}`。示例与剩余条目表：

```json
[
  { "id": "ar01", "title": "「狱中八条」专题展在红岩革命历史博物馆开展", "content": "展览以狱中八条意见为核心，展出相关手稿、档案与影像资料，系统回顾狱中斗争经验总结的历史脉络。", "source": "红岩革命历史博物馆", "url": "https://www.hongyan.info/", "publish_time": "2026-11-15", "category": "文物数字化动态" },
  { "id": "ar02", "title": "綦江农民版画红色主题作品巡展启动", "content": "巡展汇集綦江版画传承人创作的《红岩》《狱中八条》等主题作品，走进区县文化馆与中小学校园。", "source": "重庆市綦江区文化和旅游发展委员会", "url": "https://www.cqqj.gov.cn/", "publish_time": "2026-11-01", "category": "非遗展览" }
]
```

其余 10 条按表录入（publish_time 逐条间隔 2~4 周，category 循环取四类）：

| id | title | source | category |
| --- | --- | --- | --- |
| ar03 | 重庆推进红色研学实践教育基地建设 | 重庆市教育委员会 | 红色研学政策 |
| ar04 | 荣昌夏布织造技艺入选国家级非遗名录十五周年 | 重庆市非遗保护中心 | 非遗展览 |
| ar05 | 渣滓洞、白公馆文物数字化保护项目通过验收 | 红岩联线 | 文物数字化动态 |
| ar06 | 中小学红色研学课程「行走的红岩课」发布 | 重庆市教育委员会 | 红色研学政策 |
| ar07 | 川剧《江姐》进校园公益演出季启动 | 重庆市川剧院 | 非遗展览 |
| ar08 | 学术研讨：红岩精神与新时代青少年教育 | 红岩精神研究会 | 红岩研究资讯 |
| ar09 | 重庆剪纸传承人走进社区开展红色主题体验课 | 重庆市非遗保护中心 | 非遗展览 |
| ar10 | 数字技术赋能红色资源保护利用研讨会举办 | 红岩联线 | 红岩研究资讯 |
| ar11 | 全市中小学生红色研学实践基地名单公布 | 重庆市教育委员会 | 红色研学政策 |
| ar12 | 红岩革命历史博物馆新增数字化展项「狱中诗抄」 | 红岩革命历史博物馆 | 文物数字化动态 |

（content 字段：每条按 title 展开 1~2 句客观陈述，风格与 ar01/ar02 一致。）

- [ ] **Step 6: 编写 corpus.json（50 条语料）**

字段：`{id, patterns[], title, content, child, source{title,url}, audience('qa'|'xiaolubu'|'both')}`。`child` 仅在 audience 为 xiaolubu/both 时必填，为小萝卜头第一人称口吻的 1~2 句回答。完整示例 3 条：

```json
[
  { "id": "kb-01", "patterns": ["狱中八条", "八条意见", "狱中总结"], "title": "狱中八条", "content": "狱中八条是1949年重庆解放前夕，被关押在渣滓洞、白公馆的共产党员总结的斗争经验教训，由罗广斌脱险后追记整理，包括防止领导成员腐化、加强党内教育、重视党员特别是领导干部的生活作风等八条意见，是红岩精神的重要组成部分。", "child": "叔叔阿姨们把我抱在怀里的时候，我听他们低声说过一些很重要的话……他们说要把在牢里学到的教训都记下来，留给以后的同志们。", "source": { "title": "红岩革命历史博物馆「狱中八条」专题", "url": "https://www.hongyan.info/" }, "audience": "both" },
  { "id": "kb-02", "patterns": ["小萝卜头", "宋振中", "最小的烈士"], "title": "小萝卜头宋振中", "content": "宋振中（1941—1949），江苏邳县人，宋绮云、徐林侠之子。八个月大时随父母入狱，在狱中长大，因长期营养不良、头大身小被称为「小萝卜头」。他在狱中用小铅笔头学习识字，并利用年龄小、看守松懈的条件为狱中党组织传递消息。1949年9月6日与父母一起在重庆歌乐山松林坡被杀害，牺牲时年仅8岁，是中国年龄最小的烈士。", "child": "我叫宋振中，大家都叫我小萝卜头。我在监狱里学会写字的，用的是一截很短的铅笔头。我最想去的地方是学校，外面的学校。", "source": { "title": "红岩革命历史博物馆英烈事迹", "url": "https://www.hongyan.info/" }, "audience": "both" },
  { "id": "kb-03", "patterns": ["江姐", "江竹筠"], "title": "江竹筠烈士", "content": "江竹筠（1920—1949），四川自贡人，1939年加入中国共产党。1948年因叛徒出卖被捕，关押于渣滓洞监狱，受尽酷刑仍坚贞不屈。1949年11月14日牺牲于重庆歌乐山电台岚垭，时年29岁。", "child": "江妈妈……大家叫她江姐。她受过很多苦，可是她从来不哭。她教过我，做人要像竹子一样直。", "source": { "title": "红岩联线英烈档案", "url": "https://www.hongyan.info/" }, "audience": "both" }
]
```

其余 47 条按表录入（child 栏标「—」表示该条 audience=qa 无 child）：

| id | 主题 | patterns | audience | 来源（红岩联线/红岩革命历史博物馆/重庆市非遗保护中心官网） |
| --- | --- | --- | --- | --- |
| kb-04 | 渣滓洞 | 渣滓洞 | both | 红岩联线遗址介绍 |
| kb-05 | 白公馆 | 白公馆、香山别墅 | both | 红岩联线遗址介绍 |
| kb-06 | 11·27大屠杀 | 1127、大屠杀、殉难 | qa | 红岩革命历史博物馆专题 |
| kb-07 | 红岩精神 | 红岩精神 | both | 红岩革命历史博物馆「红岩精神」专题 |
| kb-08 | 《红岩》小说 | 红岩小说、罗广斌、杨益言 | qa | 红岩联线文学史料 |
| kb-09 | 绣红旗 | 绣红旗、五星红旗 | both | 红岩革命历史博物馆展陈 |
| kb-10 | 陈然 | 陈然、自白书 | qa | 烈士诗抄展陈 |
| kb-11 | 许晓轩 | 许晓轩 | qa | 英烈档案 |
| kb-12 | 韩子栋（疯老头） | 韩子栋、疯老头 | qa | 英烈档案 |
| kb-13 | 挺进报 | 挺进报 | qa | 红岩联线史料 |
| kb-14 | 狱中诗社 | 狱中诗社、狱中诗 | both | 烈士诗抄展陈 |
| kb-15 | 江姐遗书 | 江姐遗书、托孤信 | qa | 红岩联线文物档案 |
| kb-16 | 松林坡 | 松林坡 | qa | 红岩联线遗址介绍 |
| kb-17 | 电台岚垭 | 电台岚垭 | qa | 红岩联线遗址介绍 |
| kb-18 | 新华日报 | 新华日报 | qa | 红岩联线史料 |
| kb-19 | 中共中央南方局 | 南方局 | qa | 红岩革命历史博物馆专题 |
| kb-20 | 抗战时期重庆 | 抗战、陪都 | qa | 红岩联线史料 |
| kb-21 | 綦江农民版画 | 綦江、版画、木刻 | both | 重庆市非遗保护中心名录 |
| kb-22 | 版画技艺 | 版画怎么、木刻刀法 | both | 重庆市非遗保护中心名录 |
| kb-23 | 红岩剪纸 | 剪纸 | both | 重庆市非遗保护中心名录 |
| kb-24 | 剪纸技艺 | 剪纸怎么、对称剪 | both | 重庆市非遗保护中心名录 |
| kb-25 | 荣昌夏布 | 夏布、苎麻 | both | 重庆市非遗保护中心名录 |
| kb-26 | 夏布织造 | 夏布怎么、绩麻、织布 | both | 重庆市非遗保护中心名录 |
| kb-27 | 重庆竹编 | 竹编 | both | 重庆市非遗保护中心名录 |
| kb-28 | 竹编技艺 | 竹编怎么、编法 | both | 重庆市非遗保护中心名录 |
| kb-29 | 川剧 | 川剧 | both | 重庆市非遗保护中心名录 |
| kb-30 | 川剧变脸 | 变脸 | both | 重庆市非遗保护中心名录 |
| kb-31 | 川剧江姐 | 川剧江姐 | qa | 重庆市川剧院资料 |
| kb-32 | 非遗是什么 | 非遗、非物质文化遗产 | qa | 重庆市非遗保护中心 |
| kb-33 | 国家级市级区别 | 国家级、市级、非遗级别 | qa | 重庆市非遗保护中心 |
| kb-34 | 荣昌夏布历史 | 夏布历史 | qa | 重庆市非遗保护中心名录 |
| kb-35 | 竹编与革命 | 竹编情报、竹编传递 | both | 红岩联线史料 |
| kb-36 | 綦江红色版画 | 红色版画、红岩版画 | qa | 綦江版画院资料 |
| kb-37 | 文物会说话 | 文物、针线包 | qa | 红岩革命历史博物馆 |
| kb-38 | 铅笔头 | 铅笔、铅笔头 | both | 红岩革命历史博物馆 |
| kb-39 | 研学活动 | 研学、研学怎么 | qa | 重庆市教育委员会 |
| kb-40 | 研学路线 | 研学路线、打卡 | qa | 重庆市教育委员会 |
| kb-41 | 红岩村 | 红岩村 | qa | 红岩联线遗址介绍 |
| kb-42 | 曾家岩 | 曾家岩、周公馆 | qa | 红岩联线遗址介绍 |
| kb-43 | 桂园 | 桂园 | qa | 红岩联线遗址介绍 |
| kb-44 | 黎明前夜 | 黎明、黎明前 | both | 红岩革命历史博物馆专题 |
| kb-45 | 狱中学习 | 狱中学习、识字 | both | 红岩革命历史博物馆专题 |
| kb-46 | 狱中放风 | 放风 | both | 红岩革命历史博物馆专题 |
| kb-47 | 松林坡血案 | 松林坡、血案 | qa | 红岩联线专题 |
| kb-48 | 入党誓词 | 入党、誓词 | qa | 红岩联线史料 |
| kb-49 | 红岩英烈 | 英烈、烈士名单 | qa | 红岩联线英烈档案 |
| kb-50 | 白公馆石榴树 | 石榴树、许晓轩 | both | 红岩革命历史博物馆展陈 |

（content 每条 2~4 句客观陈述；child 按小萝卜头孩童口吻写 1~2 句，仅涉及他在狱中的所见所闻；audience=qa 的条目不写 child。全部来源链接统一 https://www.hongyan.info/ 或 https://www.cqqj.gov.cn/ 等官方站点。）

- [ ] **Step 7: 编写 utils/assets.js 与 stores/data.js**

`web/src/utils/assets.js`：

```js
// 把 JSON 里的相对路径（如 assets/img/relics/r01.webp）映射为构建后的真实 URL
const imgMap = import.meta.glob('@/assets/img/**/*.webp', { eager: true, as: 'url' })

export function img(path) {
  const key = '/src/assets/img/' + String(path).replace(/^assets\/img\//, '')
  return imgMap[key] || ''
}
```

`web/src/stores/data.js`：

```js
import { defineStore } from 'pinia'
import relics from '@/data/relics.json'
import intangible from '@/data/intangible.json'
import works from '@/data/works.json'
import activities from '@/data/activities.json'
import articles from '@/data/articles.json'
import corpus from '@/data/corpus.json'

export const useDataStore = defineStore('data', {
  state: () => ({
    relics: [], intangible: [], works: [], activities: [], articles: [], corpus: [],
    loading: false,
    error: ''
  }),
  getters: {
    relicById: (s) => (id) => s.relics.find(r => r.id === id),
    intangibleById: (s) => (id) => s.intangible.find(i => i.id === id),
    workById: (s) => (id) => s.works.find(w => w.id === id),
    articleById: (s) => (id) => s.articles.find(a => a.id === id)
  },
  actions: {
    // 模拟异步加载以驱动三态组件；静态导入本身不会失败
    async loadAll() {
      this.loading = true
      this.error = ''
      try {
        await new Promise(resolve => setTimeout(resolve, 250))
        this.relics = relics
        this.intangible = intangible
        this.works = works
        this.activities = activities
        this.articles = articles
        this.corpus = corpus
      } catch (e) {
        this.error = String(e)
      } finally {
        this.loading = false
      }
    }
  }
})
```

- [ ] **Step 8: 验证**

```bash
cd "D:\红岩·非遗数字方舟\web" && node -e "
const relics = require('./src/data/relics.json');
const corpus = require('./src/data/corpus.json');
const works = require('./src/data/works.json');
console.log('relics:', relics.length, 'corpus:', corpus.length, 'works:', works.length);
const bad = corpus.filter(c => !c.patterns || !c.source || !c.source.title);
console.log('corpus 缺失字段条目:', bad.length);
const badChild = corpus.filter(c => c.audience !== 'qa' && !c.child);
console.log('应写 child 而未写:', badChild.length);
" && npm run test
```

Expected: relics: 8、corpus: 50、works: 30，两个缺失检查均为 0；vitest 通过（暂无测试，加 `--passWithNoTests` 亦可）。

- [ ] **Step 9: 提交（须先向用户确认）**

```bash
git add web/src/data web/src/stores/data.js web/src/utils/assets.js && git commit -m "feat: 基础模拟数据（文物/非遗/作品/活动/资讯/语料）与数据仓库"
```

### Task 7: utils 纯逻辑库（TDD）

**Files:**
- Create: `web/tests/heat.spec.js`、`web/tests/corpus.spec.js`、`web/tests/histogram.spec.js`、`web/tests/poem.spec.js`、`web/src/utils/heat.js`、`web/src/utils/corpus.js`、`web/src/utils/histogram.js`、`web/src/utils/poem.js`

**Interfaces:**
- Produces（后续任务依赖的精确签名）：
  - `heat(viewCount, likeCount) → number`（整数，热度 = 浏览量×0.3 + 点赞×0.7）
  - `scoreEntry(question, entry) → number`（命中 pattern 的长度和；`MIN_PATTERN_LEN = 2`）
  - `matchCorpus(question, corpus, {audiences = ['qa','both'], topK = 3}) → [{entry, score}]`（按分降序，score>0）
  - `rgbHistogram(data: Uint8ClampedArray|Array) → Float32Array(96)`（每通道 32 桶归一化）
  - `histDistance(a, b) → number`（欧氏距离）
  - `extractKeywords(input) → string[]`（命中内置关键词表，去重保序，空则 ['红梅']）
  - `localPoem(input) → {title, poem}`（七言四句，title 形如「狱中诗钞 · 红梅」）

- [ ] **Step 1: 编写 heat 测试**

`web/tests/heat.spec.js`：

```js
import { describe, it, expect } from 'vitest'
import { heat } from '@/utils/heat'

describe('heat 热度公式', () => {
  it('按 浏览量×0.3 + 点赞×0.7 计算并四舍五入', () => {
    expect(heat(100, 100)).toBe(100)
    expect(heat(10, 10)).toBe(10)
    expect(heat(3, 7)).toBe(6)   // 0.9+4.9=5.8 → 6
    expect(heat(0, 10)).toBe(7)
    expect(heat(10, 0)).toBe(3)
  })
  it('空值按 0 处理', () => {
    expect(heat()).toBe(0)
    expect(heat(undefined, undefined)).toBe(0)
  })
  it('字符串数字可计算', () => {
    expect(heat('100', '100')).toBe(100)
  })
})
```

- [ ] **Step 2: 运行测试确认失败**

```bash
cd "D:\红岩·非遗数字方舟\web" && npm run test
```

Expected: FAIL —— Cannot find module '@/utils/heat'。

- [ ] **Step 3: 实现 heat.js**

```js
// 热度公式：浏览量 × 0.3 + 点赞 × 0.7（四舍五入）
export function heat(viewCount = 0, likeCount = 0) {
  return Math.round(Number(viewCount) * 0.3 + Number(likeCount) * 0.7)
}
```

- [ ] **Step 4: 运行测试确认通过**

Expected: PASS，3 个用例通过。

- [ ] **Step 5: 编写 corpus 测试（先写测试再实现，两步合一：测试文件与实现同批次但顺序为先测试后跑）**

`web/tests/corpus.spec.js`：

```js
import { describe, it, expect } from 'vitest'
import { scoreEntry, matchCorpus, MIN_PATTERN_LEN } from '@/utils/corpus'

const corpus = [
  { id: 'a', patterns: ['狱中八条', '八条意见'], title: '狱中八条', audience: 'both' },
  { id: 'b', patterns: ['江姐', '江竹筠'], title: '江姐', audience: 'both' },
  { id: 'c', patterns: ['研学路线'], title: '研学', audience: 'qa' },
  { id: 'd', patterns: ['x'], title: '短pattern', audience: 'qa' }
]

describe('scoreEntry', () => {
  it('命中 pattern 按长度累加', () => {
    expect(scoreEntry('什么是狱中八条？', corpus[0])).toBe(4)
    expect(scoreEntry('狱中八条和八条意见', corpus[0])).toBe(8)
  })
  it('未命中为 0', () => {
    expect(scoreEntry('今天天气', corpus[0])).toBe(0)
  })
  it('短于 MIN_PATTERN_LEN 的 pattern 不参与', () => {
    expect(MIN_PATTERN_LEN).toBe(2)
    expect(scoreEntry('xx', corpus[3])).toBe(0)
  })
})

describe('matchCorpus', () => {
  it('返回按分数降序的命中项', () => {
    const r = matchCorpus('狱中八条和八条意见是什么', corpus)
    expect(r[0].entry.id).toBe('a')
    expect(r[0].score).toBe(8)
  })
  it('无命中返回空数组', () => {
    expect(matchCorpus('香蕉苹果', corpus)).toEqual([])
  })
  it('按 audiences 过滤', () => {
    const r = matchCorpus('研学路线', corpus, { audiences: ['qa'] })
    expect(r).toHaveLength(1)
    expect(r[0].entry.id).toBe('c')
    const r2 = matchCorpus('研学路线', corpus, { audiences: ['xiaolubu'] })
    expect(r2).toHaveLength(0)
  })
  it('topK 生效', () => {
    const r = matchCorpus('狱中八条和八条意见', corpus, { topK: 1 })
    expect(r).toHaveLength(1)
  })
})
```

- [ ] **Step 6: 实现 corpus.js 并通过测试**

```js
// 语料规则匹配（模拟 RAG 检索）：pattern 命中长度累加计分
export const MIN_PATTERN_LEN = 2

export function scoreEntry(question, entry) {
  const q = String(question || '').toLowerCase()
  return (entry.patterns || []).reduce((sum, p) => {
    const pattern = String(p).toLowerCase()
    return pattern.length >= MIN_PATTERN_LEN && q.includes(pattern) ? sum + pattern.length : sum
  }, 0)
}

export function matchCorpus(question, corpus, { audiences = ['qa', 'both'], topK = 3 } = {}) {
  const allowed = new Set(audiences)
  return corpus
    .filter(e => allowed.has(e.audience))
    .map(entry => ({ entry, score: scoreEntry(question, entry) }))
    .filter(r => r.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, topK)
}
```

- [ ] **Step 7: 编写 histogram 测试与实现（TDD 同前：先 FAIL 后 PASS）**

`web/tests/histogram.spec.js`：

```js
import { describe, it, expect } from 'vitest'
import { rgbHistogram, histDistance } from '@/utils/histogram'

describe('rgbHistogram', () => {
  it('输出 96 维（RGB 各 32 桶）', () => {
    expect(rgbHistogram(new Uint8ClampedArray([255, 0, 0, 255])).length).toBe(96)
  })
  it('归一化：单像素红色落在 R 通道 31 号桶', () => {
    const h = rgbHistogram(new Uint8ClampedArray([255, 0, 0, 255, 255, 0, 0, 255]))
    expect(h[31]).toBeCloseTo(1)
    expect(h[32 + 0]).toBeCloseTo(1)
    expect(h[64 + 0]).toBeCloseTo(1)
  })
})

describe('histDistance', () => {
  it('相同直方图距离为 0', () => {
    const a = new Float32Array(96).fill(1 / 96)
    expect(histDistance(a, a)).toBe(0)
  })
  it('正交直方图距离为 sqrt(2) 量级', () => {
    const a = new Float32Array(96); a[0] = 1
    const b = new Float32Array(96); b[1] = 1
    expect(histDistance(a, b)).toBeCloseTo(Math.SQRT2)
  })
})
```

`web/src/utils/histogram.js`：

```js
// RGB 颜色直方图：每通道 32 桶（5bit），归一化后 96 维 —— 用于以图搜文创
export const BINS = 32

export function rgbHistogram(data) {
  const hist = new Float32Array(BINS * 3)
  const n = Math.floor(data.length / 4)
  for (let i = 0; i < n; i++) {
    hist[data[i * 4] >> 3]++
    hist[BINS + (data[i * 4 + 1] >> 3)]++
    hist[BINS * 2 + (data[i * 4 + 2] >> 3)]++
  }
  if (n) for (let i = 0; i < hist.length; i++) hist[i] /= n
  return hist
}

export function histDistance(a, b) {
  let s = 0
  for (let i = 0; i < a.length; i++) { const d = a[i] - b[i]; s += d * d }
  return Math.sqrt(s)
}
```

- [ ] **Step 8: 编写 poem 测试与实现**

`web/tests/poem.spec.js`：

```js
import { describe, it, expect } from 'vitest'
import { extractKeywords, localPoem } from '@/utils/poem'

describe('extractKeywords', () => {
  it('从输入中提取关键词并去重保序', () => {
    expect(extractKeywords('红梅和黎明，还有红梅')).toEqual(['红梅', '黎明'])
  })
  it('无关键词时回退红梅', () => {
    expect(extractKeywords('你好')).toEqual(['红梅'])
  })
})

describe('localPoem', () => {
  it('生成七言四句', () => {
    const { title, poem } = localPoem('红梅 黎明')
    const lines = poem.replace(/。$/, '').split('，')
    expect(lines).toHaveLength(4)
    lines.forEach(l => expect(l).toHaveLength(7))
  })
  it('诗句包含输入关键词', () => {
    const { poem } = localPoem('铁窗 信仰')
    expect(poem).toContain('铁窗')
    expect(poem).toContain('信仰')
  })
  it('标题带关键词', () => {
    expect(localPoem('黎明').title).toContain('黎明')
  })
})
```

`web/src/utils/poem.js`：

```js
// 本地模拟的狱中诗风七言生成器（真实模式下由 LLM 生成）
const KEYWORDS = ['红梅', '黎明', '铁窗', '信仰', '江姐', '小萝卜头', '渣滓洞', '白公馆', '松林', '红旗', '红星', '曙光', '烈火', '春风']

const STYLE_A = ['{a}凌霜照夜天', '{b}深处望星阑', '铁窗难锁凌云志', '破晓春风渡万山']
const STYLE_B = ['{a}傲雪伴春还', '{b}破雾照千帆', '巴山夜雨磨筋骨', '红岩星火代代传']

export function extractKeywords(input) {
  const text = String(input || '')
  const out = []
  for (const kw of KEYWORDS) if (text.includes(kw) && !out.includes(kw)) out.push(kw)
  if (!out.length) out.push('红梅')
  return out
}

export function localPoem(input) {
  const kws = extractKeywords(input)
  const a = kws[0]
  const b = kws[1] || '黎明'
  const tpl = String(input || '').includes('信仰') ? STYLE_B : STYLE_A
  const lines = tpl.map(l => l.replace('{a}', a).replace('{b}', b))
  return { title: `狱中诗钞 · ${a}`, poem: lines.join('，') + '。' }
}
```

- [ ] **Step 9: 全量跑测试并提交（须先向用户确认）**

```bash
cd "D:\红岩·非遗数字方舟\web" && npm run test
```

Expected: 4 个 spec 文件全部 PASS。

```bash
git add web/src/utils web/tests && git commit -m "feat: 工具库（热度/语料匹配/直方图/写诗）与单元测试"
```

### Task 8: Pinia stores（TDD）

**Files:**
- Create: `web/tests/works-store.spec.js`、`web/src/stores/works.js`、`web/src/stores/user.js`、`web/src/stores/settings.js`、`web/src/stores/chat.js`

**Interfaces:**
- Produces：
  - `useWorksStore`：`state { works, filters{zone,category,theme,sort,keyword}, liked, collected, pending, auditLog }`；getter `filtered`、`pendingCount`；actions `toggleLike(id)`、`toggleCollect(id)`、`addView(id)`、`submit(payload) → work`、`approve(workId)`、`reject(workId, reason)`、`resetFilters()`
  - `useUserStore`：`state { uid }`（localStorage 持久化 UUID）
  - `useSettingsStore`：`state { mode('auto'), provider('deepseek'), resolved('unknown'), mockBadge(false) }`；actions `setMode/setProvider/setResolved/setMockBadge`
  - `useChatStore`：`state { sessions: {xiaolubu: [], qa: []} }`；actions `addMessage(mode, msg)`、`clear(mode)`；Message 形如 `{role:'user'|'assistant', content, sources?, simulated?, ts}`

- [ ] **Step 1: 编写 works-store 测试（先 FAIL）**

`web/tests/works-store.spec.js`：

```js
import { describe, it, expect, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'

// node 环境无 localStorage，注入内存实现
const store = new Map()
globalThis.localStorage = {
  getItem: (k) => store.has(k) ? store.get(k) : null,
  setItem: (k, v) => store.set(k, String(v)),
  removeItem: (k) => store.delete(k)
}

import { useWorksStore } from '@/stores/works'
import { heat } from '@/utils/heat'

beforeEach(() => {
  store.clear()
  setActivePinia(createPinia())
})

describe('筛选与排序', () => {
  it('按分区筛选', () => {
    const ws = useWorksStore()
    ws.filters = { zone: '传承人', category: 'all', theme: 'all', sort: 'latest', keyword: '' }
    expect(ws.filtered.length).toBeGreaterThan(0)
    expect(ws.filtered.every(w => w.type === '传承人')).toBe(true)
  })
  it('热度排序按公式降序', () => {
    const ws = useWorksStore()
    ws.filters = { zone: 'all', category: 'all', theme: 'all', sort: 'hot', keyword: '' }
    for (let i = 1; i < ws.filtered.length; i++) {
      const a = ws.filtered[i - 1], b = ws.filtered[i]
      expect(heat(a.view_count, a.like_count)).toBeGreaterThanOrEqual(heat(b.view_count, b.like_count))
    }
  })
  it('关键词搜索标题/描述/灵感', () => {
    const ws = useWorksStore()
    ws.filters = { zone: 'all', category: 'all', theme: 'all', sort: 'latest', keyword: '小萝卜头' }
    expect(ws.filtered.length).toBeGreaterThan(0)
  })
})

describe('点赞去重', () => {
  it('同一作品只能赞一次，再点取消', () => {
    const ws = useWorksStore()
    const id = ws.works[0].id
    const before = ws.works[0].like_count
    ws.toggleLike(id)
    expect(ws.works[0].like_count).toBe(before + 1)
    ws.toggleLike(id)
    expect(ws.works[0].like_count).toBe(before)
  })
})

describe('提交与审核', () => {
  it('提交进入待审核队列', () => {
    const ws = useWorksStore()
    const w = ws.submit({ title: '测试作品', type: '手工', category: '剪纸', theme: '红梅' })
    expect(w.status).toBe('pending')
    expect(ws.pending).toContainEqual(w)
  })
  it('审核通过后进入作品列表且状态 approved', () => {
    const ws = useWorksStore()
    const w = ws.submit({ title: '测试作品2', type: 'AI', category: '版画', theme: '江姐' })
    ws.approve(w.id)
    expect(ws.pending.find(x => x.id === w.id)).toBeUndefined()
    const approved = ws.works.find(x => x.id === w.id)
    expect(approved.status).toBe('approved')
  })
  it('驳回后记录理由', () => {
    const ws = useWorksStore()
    const w = ws.submit({ title: '测试作品3', type: '手工', category: '剪纸', theme: '红梅' })
    ws.reject(w.id, '题材与红岩无关')
    expect(ws.auditLog.at(-1)).toMatchObject({ workId: w.id, result: 'rejected', reason: '题材与红岩无关' })
  })
})
```

- [ ] **Step 2: 实现 works.js 并通过测试**

```js
import { defineStore } from 'pinia'
import baseWorks from '@/data/works.json'
import { heat } from '@/utils/heat'

const LS_KEY = 'hongyan-works-state'

function loadSaved() {
  try { return JSON.parse(localStorage.getItem(LS_KEY)) || {} } catch { return {} }
}

export const useWorksStore = defineStore('works', {
  state: () => {
    const saved = typeof localStorage !== 'undefined' ? loadSaved() : {}
    return {
      works: baseWorks.map(w => ({ ...w, like_count: w.like_count + (saved.likes?.[w.id] ? 1 : 0) })),
      filters: { zone: 'all', category: 'all', theme: 'all', sort: 'latest', keyword: '' },
      liked: saved.likes || {},
      collected: saved.collected || {},
      pending: saved.pending || [],
      auditLog: saved.auditLog || []
    }
  },
  getters: {
    filtered(state) {
      const { zone, category, theme, sort, keyword } = state.filters
      const kw = keyword.trim()
      let list = state.works.filter(w => {
        if (zone !== 'all' && w.type !== zone) return false
        if (category !== 'all' && w.category !== category) return false
        if (theme !== 'all' && w.theme !== theme) return false
        if (kw && !`${w.title}${w.desc}${w.inspiration}`.includes(kw)) return false
        return true
      })
      list = [...list].sort(sort === 'hot'
        ? (a, b) => heat(b.view_count, b.like_count) - heat(a.view_count, a.like_count)
        : (a, b) => (b.create_time || '').localeCompare(a.create_time || ''))
      return list
    },
    pendingCount: (s) => s.pending.length
  },
  actions: {
    persist() {
      localStorage.setItem(LS_KEY, JSON.stringify({
        likes: this.liked, collected: this.collected, pending: this.pending, auditLog: this.auditLog
      }))
    },
    toggleLike(id) {
      const w = this.works.find(x => x.id === id)
      if (!w) return
      if (this.liked[id]) { delete this.liked[id]; w.like_count = Math.max(0, w.like_count - 1) }
      else { this.liked[id] = true; w.like_count += 1 }
      this.persist()
    },
    toggleCollect(id) {
      if (this.collected[id]) delete this.collected[id]
      else this.collected[id] = true
      this.persist()
    },
    addView(id) {
      const w = this.works.find(x => x.id === id)
      if (w) { w.view_count += 1; this.persist() }
    },
    submit(payload) {
      const work = {
        id: 'u' + Date.now(),
        cover: payload.cover || 'assets/img/home/place.webp',
        desc: payload.desc || '',
        inspiration: payload.inspiration || '',
        author: '平台用户作品',
        view_count: 0, like_count: 0,
        status: 'pending',
        create_time: new Date().toISOString().slice(0, 10),
        ...payload
      }
      this.pending.push(work)
      this.persist()
      return work
    },
    approve(workId) {
      const idx = this.pending.findIndex(x => x.id === workId)
      if (idx < 0) return
      const work = this.pending.splice(idx, 1)[0]
      work.status = 'approved'
      this.works.unshift(work)
      this.auditLog.push({ workId, result: 'approved', reason: '', time: new Date().toISOString() })
      this.persist()
    },
    reject(workId, reason) {
      const idx = this.pending.findIndex(x => x.id === workId)
      if (idx < 0) return
      this.pending.splice(idx, 1)
      this.auditLog.push({ workId, result: 'rejected', reason, time: new Date().toISOString() })
      this.persist()
    },
    resetFilters() {
      this.filters = { zone: 'all', category: 'all', theme: 'all', sort: 'latest', keyword: '' }
    }
  }
})
```

- [ ] **Step 3: 实现 user.js / settings.js / chat.js**

`web/src/stores/user.js`：

```js
import { defineStore } from 'pinia'

// 本地匿名身份：用于点赞/收藏去重
const LS_KEY = 'hongyan-uid'

function getUid() {
  try {
    let uid = localStorage.getItem(LS_KEY)
    if (!uid) {
      uid = 'u' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
      localStorage.setItem(LS_KEY, uid)
    }
    return uid
  } catch { return 'anonymous' }
}

export const useUserStore = defineStore('user', {
  state: () => ({ uid: getUid() })
})
```

`web/src/stores/settings.js`：

```js
import { defineStore } from 'pinia'

const LS_KEY = 'hongyan-settings'

function load() {
  try { return JSON.parse(localStorage.getItem(LS_KEY)) || {} } catch { return {} }
}

export const useSettingsStore = defineStore('settings', {
  state: () => {
    const saved = typeof localStorage !== 'undefined' ? load() : {}
    return {
      mode: saved.mode || 'auto',          // auto | remote | local
      provider: saved.provider || 'deepseek',
      resolved: 'unknown',                 // remote | local（auto 模式下的实际生效值）
      mockBadge: false                     // 是否展示「模拟模式」角标
    }
  },
  actions: {
    persist() {
      localStorage.setItem(LS_KEY, JSON.stringify({ mode: this.mode, provider: this.provider }))
    },
    setMode(mode) { this.mode = mode; this.persist() },
    setProvider(p) { this.provider = p; this.persist() },
    setResolved(v) { this.resolved = v },
    setMockBadge(v) { this.mockBadge = v }
  }
})
```

`web/src/stores/chat.js`：

```js
import { defineStore } from 'pinia'

const LS_KEY = 'hongyan-chat-sessions'

function load() {
  try { return JSON.parse(localStorage.getItem(LS_KEY)) || {} } catch { return {} }
}

export const useChatStore = defineStore('chat', {
  state: () => {
    const saved = typeof localStorage !== 'undefined' ? load() : {}
    return { sessions: { xiaolubu: saved.xiaolubu || [], qa: saved.qa || [] } }
  },
  actions: {
    persist() {
      localStorage.setItem(LS_KEY, JSON.stringify(this.sessions))
    },
    // msg: {role, content, sources?, simulated?, ts}
    addMessage(mode, msg) {
      this.sessions[mode].push({ ts: Date.now(), ...msg })
      if (this.sessions[mode].length > 60) this.sessions[mode] = this.sessions[mode].slice(-60)
      this.persist()
    },
    clear(mode) {
      this.sessions[mode] = []
      this.persist()
    }
  }
})
```

- [ ] **Step 4: 全量测试并提交（须先向用户确认）**

```bash
cd "D:\红岩·非遗数字方舟\web" && npm run test
```

Expected: 5 个 spec 全部 PASS。

```bash
git add web/src/stores web/src/composables web/tests && git commit -m "feat: Pinia 状态层（作品/用户/设置/对话）与三态封装"
```

### Task 9: 首页｜方舟总览

**Files:**
- Create: `web/src/utils/echarts.js`、`web/src/views/home/HomeView.vue`（重写占位）

**Interfaces:**
- Consumes: `useDataStore`、`useWorksStore`、`Marquee`、`SectionTitle`、`RedRibbon`、`img()`
- Produces: 首页（后续任务不改动）

- [ ] **Step 1: 编写 utils/echarts.js（模块化引入，Task 18 复用）**

```js
import * as echarts from 'echarts/core'
import { BarChart, PieChart, MapChart, ScatterChart, EffectScatterChart } from 'echarts/charts'
import { GridComponent, TooltipComponent, LegendComponent, GeoComponent, VisualMapComponent } from 'echarts/components'
import { CanvasRenderer } from 'echarts/renderers'

echarts.use([BarChart, PieChart, MapChart, ScatterChart, EffectScatterChart,
  GridComponent, TooltipComponent, LegendComponent, GeoComponent, VisualMapComponent, CanvasRenderer])

export default echarts
```

- [ ] **Step 2: 重写 HomeView.vue**

```vue
<template>
  <div class="home">
    <!-- Hero -->
    <section class="hero">
      <div class="hero-inner">
        <h1 class="hero-title">红岩·非遗数字方舟</h1>
        <RedRibbon :width="300" />
        <p class="hero-slogan">以非遗为舟，载红岩精神 · 以 AI 为桥，跨时空对话</p>
        <div class="hero-cta">
          <router-link to="/ai-dream/xiaolubu"><button class="btn btn-primary">与小萝卜头对话</button></router-link>
          <router-link to="/plaza"><button class="btn btn-outline">逛共创广场</button></router-link>
        </div>
      </div>
    </section>

    <div class="page-container">
      <!-- 数据看板 -->
      <section>
        <SectionTitle title="方舟数据看板" subtitle="数字见证 · 薪火相传" />
        <div v-if="dataStore.loading" class="stats">
          <el-skeleton :rows="1" animated v-for="i in 4" :key="i" style="width: 23%" />
        </div>
        <div v-else-if="dataStore.error" class="stats">
          <StateViews type="error" :text="dataStore.error" @retry="dataStore.loadAll()" />
        </div>
        <div v-else class="stats">
          <div class="stat-card linen-card" v-for="s in statCards" :key="s.label">
            <div class="stat-num">{{ s.value }}</div>
            <div class="stat-label">{{ s.label }}</div>
          </div>
        </div>
        <div class="hot-panel linen-card">
          <div ref="chartRef" class="chart"></div>
        </div>
      </section>

      <!-- 快捷入口 -->
      <section>
        <SectionTitle title="四大核心体验" subtitle="一站直达" />
        <div class="entries">
          <router-link v-for="e in entries" :key="e.path" :to="e.path" class="entry-card linen-card">
            <div class="entry-icon">{{ e.icon }}</div>
            <h3>{{ e.title }}</h3>
            <p>{{ e.desc }}</p>
          </router-link>
        </div>
      </section>

      <!-- 轮播展区 -->
      <section>
        <SectionTitle title="方舟展区" subtitle="文物 · 非遗 · 共创精选" />
        <Marquee :items="marqueeItems" />
      </section>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, onBeforeUnmount, ref, nextTick } from 'vue'
import { useDataStore } from '@/stores/data'
import { useWorksStore } from '@/stores/works'
import { heat } from '@/utils/heat'
import { img } from '@/utils/assets'
import echarts from '@/utils/echarts'
import SectionTitle from '@/components/common/SectionTitle.vue'
import RedRibbon from '@/components/common/RedRibbon.vue'
import Marquee from '@/components/common/Marquee.vue'
import StateViews from '@/components/common/StateViews.vue'

const dataStore = useDataStore()
const worksStore = useWorksStore()
const chartRef = ref(null)
let chart = null

const statCards = computed(() => [
  { label: '红岩相关非遗项目', value: dataStore.intangible.length + ' 项' },
  { label: '数字化文物', value: dataStore.relics.length + ' 件' },
  { label: 'AI 共创作品', value: worksStore.works.filter(w => w.type === 'AI').length + ' 件' },
  { label: '云上研学打卡人次', value: '2,847' }
])

const entries = [
  { path: '/digital-red', icon: '🏮', title: '数字红岩', desc: '狱中八条全息手稿、文物会说话、老照片修复' },
  { path: '/intangible', icon: '✂️', title: '非遗匠心', desc: '剪纸模拟器、版画生成器、夏布竹编技艺' },
  { path: '/ai-dream', icon: '💬', title: 'AI 造梦', desc: '与小萝卜头跨时空对话、知识库问答、写诗' },
  { path: '/study-tour', icon: '🗺️', title: '云上研学', desc: '渣滓洞 VR 漫游、红色打卡地图、活动日历' }
]

const marqueeItems = computed(() => {
  const relic = dataStore.relics.slice(0, 3).map(r => ({ image: img(r.cover), title: `文物 · ${r.name}`, link: `/digital-red/relic/${r.id}`, tag: '文物' }))
  const works = [...worksStore.works].sort((a, b) => heat(b.view_count, b.like_count) - heat(a.view_count, a.like_count)).slice(0, 3)
    .map(w => ({ image: img(w.cover), title: w.title, link: `/plaza/work/${w.id}`, tag: '共创精选' }))
  return [...relic, ...works]
})

onMounted(async () => {
  await dataStore.loadAll()
  await nextTick()
  chart = echarts.init(chartRef.value)
  chart.setOption({
    title: { text: '热门功能热度排行', textStyle: { fontFamily: 'serif', color: '#8B0000' }, left: 'center' },
    grid: { left: 90, right: 30, top: 50, bottom: 30 },
    xAxis: { type: 'value', splitLine: { lineStyle: { color: '#E4D3B0' } } },
    yAxis: {
      type: 'category', inverse: true,
      data: ['渣滓洞 VR', '小萝卜头对话', '版画生成器', '剪纸模拟器', '知识库问答'],
      axisLabel: { color: '#2B2118' }
    },
    series: [{
      type: 'bar',
      data: [860, 1024, 754, 640, 512],
      barWidth: 18,
      itemStyle: { color: '#8B0000', borderRadius: [0, 4, 4, 0] },
      label: { show: true, position: 'right', color: '#6B5F52' }
    }]
  })
})

onBeforeUnmount(() => chart && chart.dispose())
</script>

<style scoped>
.hero { background: linear-gradient(rgba(36, 64, 51, 0.92), rgba(36, 64, 51, 0.88)), url('@/assets/img/home/hero.webp') center/cover; padding: 4.5rem 1rem; text-align: center; }
.hero-title { font-size: var(--fs-hero); color: #F7F2E9; letter-spacing: 0.12em; text-shadow: 0 2px 12px rgba(0,0,0,0.4); }
.hero-slogan { color: var(--gold); margin: 0.5rem 0 1.5rem; letter-spacing: 0.08em; }
.hero-cta { display: flex; gap: 1rem; justify-content: center; flex-wrap: wrap; }
.stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: var(--gap-grid); margin-bottom: var(--gap-grid); }
.stat-card { text-align: center; }
.stat-num { font-family: var(--font-title); font-size: 2rem; color: var(--red-primary); }
.stat-label { font-size: var(--fs-small); color: var(--ink-secondary); }
.hot-panel { padding: 1.5rem; }
.chart { height: 320px; }
.entries { display: grid; grid-template-columns: repeat(4, 1fr); gap: var(--gap-grid); }
.entry-card { text-align: center; transition: transform var(--dur-mid) var(--ease-out); }
.entry-card:hover { transform: translateY(-4px); box-shadow: var(--shadow-float); }
.entry-icon { font-size: 2rem; margin-bottom: 0.5rem; }
.entry-card h3 { color: var(--red-primary); margin-bottom: 0.4rem; }
.entry-card p { font-size: var(--fs-small); color: var(--ink-secondary); }
@media (max-width: 768px) {
  .stats, .entries { grid-template-columns: repeat(2, 1fr); }
}
@media (max-width: 375px) {
  .stats, .entries { grid-template-columns: 1fr; }
}
</style>
```

- [ ] **Step 3: 验证**

```bash
cd "D:\红岩·非遗数字方舟\web" && npm run dev
```

浏览器打开 `/`：hero、看板柱状图、四张入口卡、轮播正常；缩到 375px 布局变单列。截图存档 `docs/collab/screenshots/T9-首页.png`。

- [ ] **Step 4: 提交（须先向用户确认）**

```bash
git add web/src/views/home web/src/utils/echarts.js && git commit -m "feat: 首页（数据看板/入口/轮播）"
```

### Task 10: 数字红岩（文物列表 + 详情）

**Files:**
- Create: `web/src/views/digital-red/DigitalRedView.vue`（重写占位）、`web/src/views/digital-red/RelicDetailView.vue`（重写占位）

**Interfaces:**
- Consumes: `useDataStore`（relics）、`img()`、`SourceCite`、`StateViews`、`SectionTitle`
- Produces: 文物详情页 URL `/digital-red/relic/:id`（共创广场、资讯页跳转使用）

- [ ] **Step 1: 重写 DigitalRedView.vue**

```vue
<template>
  <div class="page-container">
    <SectionTitle title="数字红岩｜历史重构" subtitle="把渣滓洞、白公馆的文物与史实，从纸面搬到可交互的网页" />

    <!-- 三态：加载/错误/空 -->
    <StateViews v-if="dataStore.loading" type="loading" />
    <StateViews v-else-if="dataStore.error" type="error" :text="dataStore.error" @retry="dataStore.loadAll()" />
    <StateViews v-else-if="!dataStore.relics.length" type="empty" text="文物数据还在整理中。" />
    <template v-else>
      <div class="relic-grid">
        <router-link v-for="r in dataStore.relics" :key="r.id" :to="`/digital-red/relic/${r.id}`"
                     class="relic-card linen-card">
          <div class="relic-cover"><img :src="img(r.cover)" :alt="r.name" loading="lazy" /></div>
          <h3 class="relic-name">{{ r.name }}</h3>
          <p class="relic-desc">{{ r.desc }}</p>
          <div class="relic-meta">
            <span class="badge badge-red">浏览量 {{ r.view_count }}</span>
            <span class="relic-more">进入详情 →</span>
          </div>
        </router-link>
      </div>

      <div class="stone-divider"></div>

      <div class="feature-entries">
        <router-link to="/digital-red/manuscript" class="feature-card linen-card">
          <h3>📜 狱中八条 · 全息手稿</h3>
          <p>悬浮旋转、点击条目，逐条读懂八条意见的背景与来源</p>
        </router-link>
        <router-link to="/digital-red/photo-restore" class="feature-card linen-card">
          <h3>🖼️ AI 老照片修复</h3>
          <p>上传模糊历史照片，见证修复前后对比</p>
        </router-link>
      </div>
    </template>
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import { useDataStore } from '@/stores/data'
import { img } from '@/utils/assets'
import SectionTitle from '@/components/common/SectionTitle.vue'
import StateViews from '@/components/common/StateViews.vue'

const dataStore = useDataStore()
onMounted(() => dataStore.loadAll())
</script>

<style scoped>
.relic-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: var(--gap-grid); }
.relic-card { transition: transform var(--dur-mid) var(--ease-out), box-shadow var(--dur-mid) var(--ease-out); }
.relic-card:hover { transform: translateY(-4px); box-shadow: var(--shadow-float); }
.relic-cover { border-radius: 6px; overflow: hidden; margin-bottom: 0.75rem; }
.relic-cover img { aspect-ratio: 4 / 3; object-fit: cover; width: 100%; }
.relic-name { color: var(--ink); margin-bottom: 0.35rem; }
.relic-desc { font-size: var(--fs-small); color: var(--ink-secondary); display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; margin-bottom: 0.6rem; }
.relic-meta { display: flex; justify-content: space-between; align-items: center; font-size: var(--fs-tiny); color: var(--ink-secondary); }
.relic-more { color: var(--red-primary); }
.feature-entries { display: grid; grid-template-columns: 1fr 1fr; gap: var(--gap-grid); }
.feature-card h3 { margin-bottom: 0.4rem; }
.feature-card p { font-size: var(--fs-small); color: var(--ink-secondary); }
@media (max-width: 768px) { .relic-grid { grid-template-columns: repeat(2, 1fr); } .feature-entries { grid-template-columns: 1fr; } }
@media (max-width: 375px) { .relic-grid { grid-template-columns: 1fr; } }
</style>
```

- [ ] **Step 2: 重写 RelicDetailView.vue**

```vue
<template>
  <div class="page-container">
    <div v-if="!relic" class="relic-empty">
      <StateViews type="empty" text="这件文物还没有入库。" />
      <router-link to="/digital-red"><button class="btn btn-outline">返回数字红岩</button></router-link>
    </div>
    <template v-else>
      <div class="relic-detail-grid">
        <div class="relic-image linen-card">
          <img :src="img(relic.cover)" :alt="relic.name" />
        </div>
        <div class="relic-info">
          <h1>{{ relic.name }}</h1>
          <div class="relic-stats">
            <span class="badge badge-red">浏览量 {{ relic.view_count }}</span>
            <span class="badge badge-gold">数字化文物</span>
          </div>
          <p class="relic-desc">{{ relic.desc }}</p>
          <SourceCite :source="relic.source" />
          <div class="relic-actions">
            <router-link to="/ai-dream/qa">
              <button class="btn btn-primary">去知识库追问这件文物</button>
            </router-link>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup>
import { computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useDataStore } from '@/stores/data'
import { img } from '@/utils/assets'
import SourceCite from '@/components/common/SourceCite.vue'
import StateViews from '@/components/common/StateViews.vue'

const route = useRoute()
const dataStore = useDataStore()
const relic = computed(() => dataStore.relicById(route.params.id))
onMounted(() => dataStore.loadAll())
</script>

<style scoped>
.relic-empty { text-align: center; padding: 3rem 0; }
.relic-detail-grid { display: grid; grid-template-columns: 5fr 7fr; gap: 2rem; align-items: start; }
.relic-image img { border-radius: var(--radius-card); }
.relic-info h1 { margin-bottom: 0.75rem; }
.relic-stats { display: flex; gap: 0.5rem; margin-bottom: 1rem; }
.relic-desc { margin-bottom: 1.25rem; }
.relic-actions { margin-top: 1.25rem; }
@media (max-width: 768px) { .relic-detail-grid { grid-template-columns: 1fr; } }
</style>
```

- [ ] **Step 3: 验证与提交（须先向用户确认）**

访问 `/digital-red` 与 `/digital-red/relic/r01`：列表三态正常、详情史料来源可见。截图 `docs/collab/screenshots/T10-数字红岩.png`。

```bash
git add web/src/views/digital-red && git commit -m "feat: 数字红岩（文物列表/详情/溯源）"
```

### Task 11: 狱中八条全息手稿（Three.js）

**Files:**
- Create: `web/src/three/manuscriptScene.js`、`web/src/views/digital-red/ManuscriptView.vue`（重写占位）

**Interfaces:**
- Consumes: Three.js
- Produces: `createManuscriptScene(container, { onPick }) → { dispose }`；`CLAUSE_ROWS`（每行 {top, height}，Canvas 纹理 800×1000 内坐标）；`drawManuscriptTexture()`（原创手稿纹理绘制）
- 交互：悬浮缓动 + 粒子微尘 + 悬停高亮 + 点击条目 → `onPick(clauseIndex)` 弹窗展示背景故事与史料来源

- [ ] **Step 1: 编写 three/manuscriptScene.js（完整实现）**

```js
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'

// 手稿纹理 800×1000；八条条目行区（top 起点、height 高度），点击映射用
export const CLAUSE_ROWS = Array.from({ length: 8 }, (_, i) => ({ top: 170 + i * 100, height: 88 }))

export function drawManuscriptTexture() {
  const c = document.createElement('canvas')
  c.width = 800; c.height = 1000
  const ctx = c.getContext('2d')
  // 纸底
  ctx.fillStyle = '#F0E6D0'
  ctx.fillRect(0, 0, 800, 1000)
  // 做旧斑点（确定性排布）
  for (let i = 0; i < 60; i++) {
    const x = (i * 137) % 800, y = (i * 211) % 1000
    ctx.fillStyle = 'rgba(139, 90, 43, 0.06)'
    ctx.beginPath(); ctx.arc(x, y, 14 + (i % 5) * 6, 0, Math.PI * 2); ctx.fill()
  }
  // 标题
  ctx.fillStyle = '#8B0000'
  ctx.font = 'bold 64px serif'
  ctx.textAlign = 'center'
  ctx.fillText('狱 中 八 条 意 见', 400, 100)
  // 装饰线
  ctx.strokeStyle = '#C9A05E'; ctx.lineWidth = 3
  ctx.beginPath(); ctx.moveTo(120, 130); ctx.lineTo(680, 130); ctx.stroke()
  // 八条条目
  ctx.fillStyle = '#2B2118'
  ctx.font = '34px serif'
  ctx.textAlign = 'left'
  const clauses = [
    '一、防止领导成员腐化',
    '二、加强党内教育',
    '三、重视党员特别是领导干部的生活作风',
    '四、注意工作作风，克服骄傲情绪',
    '五、严格组织纪律',
    '六、提高警惕，严防奸细',
    '七、团结一致，共同对敌',
    '八、坚定革命信念，不怕牺牲'
  ]
  clauses.forEach((t, i) => ctx.fillText(t, 110, CLAUSE_ROWS[i].top + 58))
  return c
}

export function createManuscriptScene(container, { onPick } = {}) {
  const scene = new THREE.Scene()
  scene.background = new THREE.Color('#16281F')
  const camera = new THREE.PerspectiveCamera(55, container.clientWidth / container.clientHeight, 0.1, 100)
  camera.position.set(0, 0.4, 4.6)

  const renderer = new THREE.WebGLRenderer({ antialias: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  renderer.setSize(container.clientWidth, container.clientHeight)
  container.appendChild(renderer.domElement)

  const group = new THREE.Group()
  scene.add(group)

  const texture = new THREE.CanvasTexture(drawManuscriptTexture())
  texture.colorSpace = THREE.SRGBColorSpace
  const plane = new THREE.Mesh(
    new THREE.PlaneGeometry(2.1, 2.63),
    new THREE.MeshBasicMaterial({ map: texture, transparent: true, opacity: 0.94, depthWrite: false })
  )
  group.add(plane)

  // 粒子微尘
  const dustCount = 260
  const positions = new Float32Array(dustCount * 3)
  for (let i = 0; i < dustCount; i++) {
    positions[i * 3] = (i * 0.618 % 1) * 5 - 2.5
    positions[i * 3 + 1] = ((i * 0.377) % 1) * 4 - 1.5
    positions[i * 3 + 2] = ((i * 0.913) % 1) * 3 - 1.5
  }
  const dustGeo = new THREE.BufferGeometry()
  dustGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({ color: '#C9A05E', size: 0.02, transparent: true, opacity: 0.55 }))
  group.add(dust)

  const controls = new OrbitControls(camera, renderer.domElement)
  controls.enableDamping = true
  controls.minDistance = 2.6
  controls.maxDistance = 7

  // 拾取：uv → 画布坐标 → 行号
  const raycaster = new THREE.Raycaster()
  const pointer = new THREE.Vector2()
  let hoverRow = -1

  function pick(event) {
    const rect = renderer.domElement.getBoundingClientRect()
    pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1
    pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1
    raycaster.setFromCamera(pointer, camera)
    const hit = raycaster.intersectObject(plane)[0]
    if (!hit || !hit.uv) return -1
    const canvasY = (1 - hit.uv.y) * 1000
    return CLAUSE_ROWS.findIndex(r => canvasY >= r.top && canvasY <= r.top + r.height)
  }

  renderer.domElement.addEventListener('pointermove', (e) => {
    const row = pick(e)
    if (row !== hoverRow) {
      hoverRow = row
      texture.image = drawManuscriptTexture()
      if (row >= 0) {
        const ctx = texture.image.getContext('2d')
        ctx.fillStyle = 'rgba(139, 0, 0, 0.12)'
        ctx.fillRect(90, CLAUSE_ROWS[row].top - 8, 620, CLAUSE_ROWS[row].height + 10)
      }
      texture.needsUpdate = true
      renderer.domElement.style.cursor = row >= 0 ? 'pointer' : 'grab'
    }
  })
  renderer.domElement.addEventListener('click', (e) => {
    const row = pick(e)
    if (row >= 0 && onPick) onPick(row)
  })

  // 悬浮动画
  const clock = new THREE.Clock()
  let raf = 0
  function animate() {
    const t = clock.getElapsedTime()
    group.position.y = Math.sin(t * 0.9) * 0.07
    group.rotation.z = Math.sin(t * 0.5) * 0.015
    dust.rotation.y = t * 0.03
    controls.update()
    renderer.render(scene, camera)
    raf = requestAnimationFrame(animate)
  }
  animate()

  const onResize = () => {
    camera.aspect = container.clientWidth / container.clientHeight
    camera.updateProjectionMatrix()
    renderer.setSize(container.clientWidth, container.clientHeight)
  }
  window.addEventListener('resize', onResize)

  return {
    dispose() {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', onResize)
      controls.dispose()
      renderer.dispose()
      renderer.domElement.remove()
    }
  }
}
```

- [ ] **Step 2: 重写 ManuscriptView.vue**

```vue
<template>
  <div class="page-container">
    <SectionTitle title="狱中八条 · 全息手稿" subtitle="拖动旋转、滚轮缩放，点击任一条目查看背景与来源" />
    <div class="manuscript-stage linen-card" ref="stageRef"></div>
    <p class="manuscript-tip">👆 悬停条目高亮，点击打开讲解弹窗</p>

    <el-dialog v-model="dialogVisible" :title="`第 ${picked + 1} 条 · ${CLAUSES[picked]?.name || ''}`" width="560px">
      <p class="clause-story">{{ CLAUSES[picked]?.story }}</p>
      <SourceCite :source="CLAUSES[picked]?.source" />
      <template #footer>
        <router-link to="/ai-dream/qa">
          <button class="btn btn-primary">去知识库深入追问</button>
        </router-link>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { onMounted, onBeforeUnmount, ref, shallowRef } from 'vue'
import { createManuscriptScene } from '@/three/manuscriptScene'
import SectionTitle from '@/components/common/SectionTitle.vue'
import SourceCite from '@/components/common/SourceCite.vue'

const stageRef = ref(null)
const dialogVisible = ref(false)
const picked = ref(0)
const scene = shallowRef(null)

// 八条背景故事（史实表述保守，来源一致标注红岩革命历史博物馆）
const CLAUSES = [
  { name: '防止领导成员腐化', story: '狱中同志们痛切认识到，革命队伍内部的蜕化变质是惨痛教训之一，必须警惕权力腐化。', source: { title: '红岩革命历史博物馆「狱中八条」专题', url: 'https://www.hongyan.info/' } },
  { name: '加强党内教育', story: '狱中斗争让同志们体会到，思想教育一刻不能放松，理论学习是坚定信仰的根基。', source: { title: '红岩革命历史博物馆「狱中八条」专题', url: 'https://www.hongyan.info/' } },
  { name: '重视党员特别是领导干部的生活作风', story: '生活作风无小事，狱中总结特别指出领导干部要严于律己、以身作则。', source: { title: '红岩革命历史博物馆「狱中八条」专题', url: 'https://www.hongyan.info/' } },
  { name: '注意工作作风，克服骄傲情绪', story: '胜利在望时更要谦虚谨慎，骄傲情绪曾带来沉痛损失。', source: { title: '红岩革命历史博物馆「狱中八条」专题', url: 'https://www.hongyan.info/' } },
  { name: '严格组织纪律', story: '铁的纪律是党组织战斗力的保证，狱中斗争尤其考验纪律性。', source: { title: '红岩革命历史博物馆「狱中八条」专题', url: 'https://www.hongyan.info/' } },
  { name: '提高警惕，严防奸细', story: '叛徒出卖导致组织破坏的教训极为深刻，狱中同志反复强调警惕性。', source: { title: '红岩革命历史博物馆「狱中八条」专题', url: 'https://www.hongyan.info/' } },
  { name: '团结一致，共同对敌', story: '狱中难友守望相助，团结是斗争胜利的重要法宝。', source: { title: '红岩革命历史博物馆「狱中八条」专题', url: 'https://www.hongyan.info/' } },
  { name: '坚定革命信念，不怕牺牲', story: '「在烈火与热血中得到永生」——信念是狱中同志们坚持到底的力量。', source: { title: '红岩革命历史博物馆「狱中八条」专题', url: 'https://www.hongyan.info/' } }
]

onMounted(() => {
  scene.value = createManuscriptScene(stageRef.value, { onPick: (i) => { picked.value = i; dialogVisible.value = true } })
})
onBeforeUnmount(() => scene.value && scene.value.dispose())
</script>

<style scoped>
.manuscript-stage { height: 560px; overflow: hidden; position: relative; padding: 0; }
.manuscript-tip { text-align: center; color: var(--ink-secondary); font-size: var(--fs-small); }
.clause-story { margin-bottom: 1rem; line-height: 1.9; }
@media (max-width: 768px) { .manuscript-stage { height: 420px; } }
</style>
```

- [ ] **Step 3: 验证与提交（须先向用户确认）**

访问 `/digital-red/manuscript`：手稿悬浮、拖拽旋转、缩放；悬停条目高亮、点击弹窗显示故事与来源；触屏可拖拽。截图 `docs/collab/screenshots/T11-全息手稿.png`。

```bash
git add web/src/three web/src/views/digital-red/ManuscriptView.vue && git commit -m "feat: 狱中八条全息手稿（Three.js 场景与点击拾取）"
```

### Task 12: Canvas 图像管线 + 版画生成器 + 老照片修复

**Files:**
- Create: `web/src/utils/image.js`、`web/src/utils/woodcut.js`、`web/src/views/intangible/PrintmakerView.vue`（重写占位）、`web/src/views/digital-red/PhotoRestoreView.vue`（重写占位）

**Interfaces:**
- Consumes: 设计 tokens
- Produces：
  - `loadImage(src) → Promise<HTMLImageElement>`；`fileToImage(file)`；`canvasToBlob(canvas, type, quality)`；`compressImage(file, {maxDim, quality}) → {blob, dataUrl}`；`watermarkImage(src, text) → dataUrl`；`downloadDataUrl(dataUrl, filename)`
  - `woodcutify(img, {levels}) → canvas`（版画风格化）；`restorePhoto(img) → canvas`（老照片修复）
  - 两个页面产出可保存、可提交共创广场（提交弹窗复用 Task 17 的 `SubmitWorkDialog`，本任务先放「保存图片」+ 占位提示，Task 17 后由弹窗接入）

- [ ] **Step 1: 编写 utils/image.js**

```js
// 图片通用工具：加载/压缩/水印/下载
export function loadImage(src) {
  return new Promise((resolve, reject) => {
    const im = new Image()
    im.onload = () => resolve(im)
    im.onerror = () => reject(new Error('图片加载失败'))
    im.src = src
  })
}

export function fileToImage(file) {
  return loadImage(URL.createObjectURL(file))
}

export function canvasToBlob(canvas, type = 'image/webp', quality = 0.85) {
  return new Promise((resolve, reject) =>
    canvas.toBlob(b => b ? resolve(b) : reject(new Error('图片导出失败')), type, quality))
}

export async function compressImage(file, { maxDim = 1280, quality = 0.8 } = {}) {
  const im = await fileToImage(file)
  const scale = Math.min(1, maxDim / Math.max(im.width, im.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(im.width * scale)
  canvas.height = Math.round(im.height * scale)
  canvas.getContext('2d').drawImage(im, 0, 0, canvas.width, canvas.height)
  const blob = await canvasToBlob(canvas, 'image/webp', quality)
  return { blob, dataUrl: canvas.toDataURL('image/webp', quality) }
}

// 研学版图片导出：合成版权水印（红岩·非遗数字方舟，仅供研学学习，禁止商用）
export async function watermarkImage(src, text = '红岩·非遗数字方舟 · 仅供研学学习，禁止商用') {
  const im = await loadImage(src)
  const width = Math.min(1080, im.width || 1080)
  const scale = width / (im.width || width)
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = Math.round((im.height || 720) * scale)
  const ctx = canvas.getContext('2d')
  ctx.drawImage(im, 0, 0, canvas.width, canvas.height)
  const barH = 64
  ctx.fillStyle = 'rgba(43, 33, 24, 0.72)'
  ctx.fillRect(0, canvas.height - barH, canvas.width, barH)
  ctx.fillStyle = '#F7F2E9'
  ctx.font = '26px sans-serif'
  ctx.textAlign = 'center'
  ctx.fillText(text, canvas.width / 2, canvas.height - barH / 2 + 9)
  return canvas.toDataURL('image/png')
}

export function downloadDataUrl(dataUrl, filename) {
  const a = document.createElement('a')
  a.href = dataUrl
  a.download = filename
  a.click()
}
```

- [ ] **Step 2: 编写 utils/woodcut.js**

```js
// 版画风格化与老照片修复（Canvas 管线，确定性输出，不依赖外部 API）
import { loadImage } from './image'

// 红岩色板：米白纸色 / 朱红 / 暖墨
const PALETTE = [[247, 242, 233], [176, 58, 46], [43, 33, 24]]

function luminance(r, g, b) { return 0.299 * r + 0.587 * g + 0.114 * b }

export async function woodcutify(img, { levels = 3 } = {}) {
  const scale = Math.min(1, 960 / Math.max(img.width, img.height))
  const w = Math.max(1, Math.round(img.width * scale))
  const h = Math.max(1, Math.round(img.height * scale))
  const canvas = document.createElement('canvas')
  canvas.width = w; canvas.height = h
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  ctx.drawImage(img, 0, 0, w, h)
  const src = ctx.getImageData(0, 0, w, h).data

  // 1) 灰度分阶（levels=3：亮/中/暗）
  const out = ctx.createImageData(w, h)
  const thresholds = levels === 3 ? [190, 110] : [210, 165, 120, 75]
  for (let i = 0; i < w * h; i++) {
    const lum = luminance(src[i * 4], src[i * 4 + 1], src[i * 4 + 2])
    let tier = 0
    while (tier < thresholds.length && lum < thresholds[tier]) tier++
    const [r, g, b] = PALETTE[Math.min(tier, PALETTE.length - 1)]
    out.data[i * 4] = r; out.data[i * 4 + 1] = g; out.data[i * 4 + 2] = b; out.data[i * 4 + 3] = 255
  }

  // 2) Sobel 边缘 → 墨色勾线（版画刀痕）
  const gray = new Float32Array(w * h)
  for (let i = 0; i < w * h; i++) gray[i] = luminance(src[i * 4], src[i * 4 + 1], src[i * 4 + 2])
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const i = y * w + x
      const gx = gray[i - w - 1] + 2 * gray[i - 1] + gray[i + w - 1] - gray[i - w + 1] - 2 * gray[i + 1] - gray[i + w + 1]
      const gy = gray[i - w - 1] + 2 * gray[i - w] + gray[i - w + 1] - gray[i + w - 1] - 2 * gray[i + w] - gray[i + w + 1]
      if (Math.hypot(gx, gy) > 110) {
        out.data[i * 4] = PALETTE[2][0]; out.data[i * 4 + 1] = PALETTE[2][1]; out.data[i * 4 + 2] = PALETTE[2][2]
      }
    }
  }

  // 3) 木刻纹理（确定性细斜线）
  ctx.putImageData(out, 0, 0)
  ctx.globalAlpha = 0.10
  ctx.strokeStyle = '#2B2118'
  ctx.lineWidth = 1
  for (let x = -h; x < w; x += 7) {
    ctx.beginPath()
    ctx.moveTo(x, 0)
    ctx.lineTo(x + h, h)
    ctx.stroke()
  }
  ctx.globalAlpha = 1
  return canvas
}

export async function restorePhoto(img) {
  const scale = Math.min(1, 960 / Math.max(img.width, img.height))
  const w = Math.max(1, Math.round(img.width * scale))
  const h = Math.max(1, Math.round(img.height * scale))
  const canvas = document.createElement('canvas')
  canvas.width = w; canvas.height = h
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  ctx.drawImage(img, 0, 0, w, h)
  const src = ctx.getImageData(0, 0, w, h)
  const d = src.data
  const out = ctx.createImageData(w, h)

  // 1) 3×3 中值滤波（去噪、压划痕）
  const get = (x, y, ch) => {
    const vals = []
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const nx = Math.min(w - 1, Math.max(0, x + dx)), ny = Math.min(h - 1, Math.max(0, y + dy))
      vals.push(d[(ny * w + nx) * 4 + ch])
    }
    vals.sort((a, b) => a - b)
    return vals[4]
  }
  for (let i = 0; i < w * h; i++) {
    const x = i % w, y = (i / w) | 0
    out.data[i * 4] = get(x, y, 0)
    out.data[i * 4 + 1] = get(x, y, 1)
    out.data[i * 4 + 2] = get(x, y, 2)
    out.data[i * 4 + 3] = 255
  }

  // 2) 对比度拉伸 + 暖色复原
  for (let i = 0; i < w * h; i++) {
    for (let ch = 0; ch < 3; ch++) {
      let v = (out.data[i * 4 + ch] - 90) * 1.35 + 60
      out.data[i * 4 + ch] = Math.max(0, Math.min(255, v))
    }
    out.data[i * 4] = Math.min(255, out.data[i * 4] * 1.06)       // 暖调
    out.data[i * 4 + 2] = out.data[i * 4 + 2] * 0.96
  }

  // 3) 暗角提亮
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const dx = (x / w - 0.5) * 2, dy = (y / h - 0.5) * 2
      const vignette = 1 - Math.max(0, Math.hypot(dx, dy) - 1) * 0.18
      const i = y * w + x
      out.data[i * 4] = Math.min(255, out.data[i * 4] / vignette)
      out.data[i * 4 + 1] = Math.min(255, out.data[i * 4 + 1] / vignette)
      out.data[i * 4 + 2] = Math.min(255, out.data[i * 4 + 2] / vignette)
    }
  }
  ctx.putImageData(out, 0, 0)
  return canvas
}
```

- [ ] **Step 3: 编写 PrintmakerView.vue（一键版画生成器）**

```vue
<template>
  <div class="page-container">
    <SectionTitle title="一键版画风格生成器" subtitle="上传照片，一键转换为綦江木刻版画风格，自动生成红岩氛围底色" />
    <div class="print-grid">
      <div class="print-panel linen-card">
        <el-upload drag :auto-upload="false" :show-file-list="false" accept="image/*" @change="onFile">
          <div class="upload-hint">📤 拖拽或点击上传照片</div>
        </el-upload>
        <el-radio-group v-model="levels" class="level-picker">
          <el-radio-button :value="2">粗犷两色</el-radio-button>
          <el-radio-button :value="3">经典三色</el-radio-button>
          <el-radio-button :value="5">细腻五色</el-radio-button>
        </el-radio-group>
        <button class="btn btn-primary" :disabled="!src" @click="run">生成版画</button>
      </div>
      <div class="print-panel linen-card">
        <StateViews v-if="busy" type="loading" />
        <StateViews v-else-if="!result" type="empty" text="上传照片后点击「生成版画」" />
        <template v-else>
          <img :src="result" alt="版画效果" class="result-img" />
          <div class="result-actions">
            <button class="btn btn-primary" @click="save">保存图片</button>
            <button class="btn btn-outline" @click="openSubmit = true">提交共创广场</button>
          </div>
        </template>
      </div>
    </div>
    <el-dialog v-model="openSubmit" title="提交共创广场" width="480px">
      <p>版画生成作品可提交至共创广场「AI 星火」分区，经管理员审核后公开展示。</p>
      <p class="pending-note">（提交表单在 Task 17 接入，当前版本先保存到本地）</p>
      <template #footer>
        <button class="btn btn-primary" @click="openSubmit = false">知道了</button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, shallowRef } from 'vue'
import { ElMessage } from 'element-plus'
import { fileToImage, canvasToBlob, downloadDataUrl } from '@/utils/image'
import { woodcutify } from '@/utils/woodcut'
import SectionTitle from '@/components/common/SectionTitle.vue'
import StateViews from '@/components/common/StateViews.vue'

const src = shallowRef(null)
const result = ref('')
const busy = ref(false)
const levels = ref(3)
const openSubmit = ref(false)

async function onFile(file) {
  try { src.value = await fileToImage(file.raw) }
  catch { ElMessage.error('图片读取失败，换一张试试') }
}

async function run() {
  busy.value = true
  try {
    const canvas = await woodcutify(src.value, { levels: levels.value })
    result.value = canvas.toDataURL('image/webp', 0.85)
  } finally { busy.value = false }
}

async function save() {
  const canvas = document.createElement('canvas')
  const im = await new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.src = result.value })
  canvas.width = im.width; canvas.height = im.height
  canvas.getContext('2d').drawImage(im, 0, 0)
  const blob = await canvasToBlob(canvas, 'image/webp', 0.85)
  downloadDataUrl(URL.createObjectURL(blob), '红岩版画.webp')
}
</script>

<style scoped>
.print-grid { display: grid; grid-template-columns: 5fr 7fr; gap: var(--gap-grid); align-items: start; }
.print-panel { min-height: 320px; }
.upload-hint { padding: 2.5rem 0; color: var(--ink-secondary); }
.level-picker { margin: 1rem 0; display: flex; justify-content: center; }
.result-img { border-radius: var(--radius-card); }
.result-actions { display: flex; gap: 1rem; margin-top: 1rem; justify-content: center; }
.pending-note { color: var(--ink-secondary); font-size: var(--fs-small); margin-top: 0.5rem; }
@media (max-width: 768px) { .print-grid { grid-template-columns: 1fr; } }
</style>
```

- [ ] **Step 4: 编写 PhotoRestoreView.vue（老照片修复对比）**

```vue
<template>
  <div class="page-container">
    <SectionTitle title="AI 老照片修复" subtitle="上传或选择内置历史照片，拖动滑杆对比修复前后" />
    <div class="restore-toolbar linen-card">
      <el-upload :auto-upload="false" :show-file-list="false" accept="image/*" @change="onFile">
        <button class="btn btn-outline">📤 上传老照片</button>
      </el-upload>
      <span class="or">或选内置照片：</span>
      <button v-for="s in SAMPLES" :key="s.name" class="btn btn-outline" @click="loadSample(s)">{{ s.name }}</button>
      <button class="btn btn-primary" :disabled="!original" @click="run">开始修复</button>
    </div>
    <div class="compare-box linen-card">
      <StateViews v-if="!original" type="empty" text="先上传或选择一张老照片" />
      <template v-else>
        <div class="compare-stage" :style="{ backgroundImage: `url(${restored || original})` }">
          <img :src="original" alt="修复前" class="compare-before" />
        </div>
        <input v-if="restored" type="range" min="0" max="100" v-model.number="slider" class="compare-slider" />
        <div class="compare-labels"><span>修复前</span><span>修复后</span></div>
        <div v-if="restored" class="result-actions">
          <button class="btn btn-primary" @click="save">保存修复图</button>
        </div>
      </template>
    </div>
  </div>
</template>

<script setup>
import { ref, shallowRef } from 'vue'
import { ElMessage } from 'element-plus'
import { fileToImage, downloadDataUrl } from '@/utils/image'
import { restorePhoto } from '@/utils/woodcut'
import SectionTitle from '@/components/common/SectionTitle.vue'
import StateViews from '@/components/common/StateViews.vue'

// 内置样例：程序生成的「模糊老照片」（灰黄 + 噪点 + 划痕），无版权问题
const SAMPLES = [{ name: '狱中手稿照', seed: 1 }, { name: '白公馆旧影', seed: 2 }, { name: '歌乐山远眺', seed: 3 }]

const original = ref('')
const restored = ref('')
const slider = ref(50)
const busy = ref(false)

function makeSample(seed) {
  const c = document.createElement('canvas')
  c.width = 640; c.height = 420
  const ctx = c.getContext('2d')
  ctx.fillStyle = ['#B8A98A', '#A9A18C', '#B3A694'][seed % 3]
  ctx.fillRect(0, 0, 640, 420)
  // 山形剪影 + 建筑轮廓（示意）
  ctx.fillStyle = '#7A7263'
  ctx.beginPath(); ctx.moveTo(0, 300); ctx.lineTo(180, 150 + seed * 20); ctx.lineTo(360, 290); ctx.lineTo(500, 190 + seed * 10); ctx.lineTo(640, 300); ctx.lineTo(640, 420); ctx.lineTo(0, 420); ctx.closePath(); ctx.fill()
  ctx.fillStyle = '#5F594E'
  ctx.fillRect(240, 260, 120, 90)
  // 噪点 + 划痕
  for (let i = 0; i < 9000; i++) {
    ctx.fillStyle = `rgba(${(i * 37) % 255}, ${(i * 53) % 255}, ${(i * 71) % 255}, 0.05)`
    ctx.fillRect((i * 97) % 640, (i * 61) % 420, 2, 2)
  }
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)'
  for (let i = 0; i < 26; i++) {
    ctx.beginPath()
    ctx.moveTo((i * 173) % 640, (i * 89) % 420)
    ctx.lineTo(((i * 173) % 640) + 60, ((i * 89) % 420) + 8)
    ctx.stroke()
  }
  return c.toDataURL('image/jpeg', 0.7)
}

function loadSample(s) { original.value = makeSample(s.seed); restored.value = '' }

async function onFile(file) {
  try {
    const im = await fileToImage(file.raw)
    const c = document.createElement('canvas')
    c.width = im.width; c.height = im.height
    c.getContext('2d').drawImage(im, 0, 0)
    original.value = c.toDataURL('image/jpeg', 0.7)
    restored.value = ''
  } catch { ElMessage.error('图片读取失败，换一张试试') }
}

async function run() {
  busy.value = true
  try {
    const im = await new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.src = original.value })
    restored.value = (await restorePhoto(im)).toDataURL('image/webp', 0.85)
    slider.value = 50
  } finally { busy.value = false }
}

function save() { downloadDataUrl(restored.value, '老照片修复.webp') }
</script>

<style scoped>
.restore-toolbar { display: flex; align-items: center; gap: 0.75rem; flex-wrap: wrap; margin-bottom: 1.5rem; }
.or { color: var(--ink-secondary); font-size: var(--fs-small); }
.compare-box { min-height: 320px; }
.compare-stage { position: relative; height: 480px; background-size: cover; background-position: center; border-radius: var(--radius-card); overflow: hidden; }
.compare-before { position: absolute; inset: 0; height: 100%; width: 100%; object-fit: cover; clip-path: inset(0 calc(100% - var(--cut, 50%)) 0 0); }
.compare-slider { width: 100%; margin: 1rem 0; accent-color: var(--red-primary); }
.compare-labels { display: flex; justify-content: space-between; color: var(--ink-secondary); font-size: var(--fs-small); }
.result-actions { text-align: center; margin-top: 1rem; }
@media (max-width: 768px) { .compare-stage { height: 320px; } }
</style>
```

（滑杆联动：`watch(slider, v => set --cut)`，在 script 中补：

```js
import { watch } from 'vue'
watch(slider, (v) => {
  const el = document.querySelector('.compare-before')
  if (el) el.style.setProperty('--cut', v + '%')
})
```

）

- [ ] **Step 5: 验证与提交（须先向用户确认）**

访问 `/intangible/print`（上传照片 → 生成三色版画）与 `/digital-red/photo-restore`（内置样例 → 修复 → 拖动对比滑杆）。输出图片保存正常。截图 `docs/collab/screenshots/T12-版画与修复.png`。

```bash
git add web/src/utils/image.js web/src/utils/woodcut.js web/src/views/intangible/PrintmakerView.vue web/src/views/digital-red/PhotoRestoreView.vue && git commit -m "feat: Canvas 图像管线（版画风格化/老照片修复）"
```

### Task 13: 非遗匠心（目录 / 详情 / 剪纸模拟器 / 夏布竹编）

**Files:**
- Create: `web/src/views/intangible/IntangibleView.vue`、`IntangibleDetailView.vue`、`PapercutView.vue`、`CraftsView.vue`（均重写占位）

**Interfaces:**
- Consumes: `useDataStore`、`useWorksStore`、`img()`、公共组件
- Produces: 非遗详情页 `/intangible/:id`；剪纸模拟器产出 PNG 可下载（提交广场在 Task 17 接入）

- [ ] **Step 1: 编写 IntangibleView.vue（分类目录）**

```vue
<template>
  <div class="page-container">
    <SectionTitle title="非遗匠心｜技艺传承" subtitle="把重庆本土非遗和红岩故事绑定——不止看介绍，还能上手体验" />
    <StateViews v-if="dataStore.loading" type="loading" />
    <StateViews v-else-if="dataStore.error" type="error" :text="dataStore.error" @retry="dataStore.loadAll()" />
    <div v-else class="intangible-grid">
      <router-link v-for="i in dataStore.intangible" :key="i.id" :to="`/intangible/${i.id}`" class="intangible-card linen-card">
        <div class="intangible-cover"><img :src="img(i.cover)" :alt="i.name" loading="lazy" /></div>
        <div class="intangible-body">
          <h3>{{ i.name }}</h3>
          <div class="intangible-tags">
            <span class="badge" :class="i.level === '国家级' ? 'badge-gold' : 'badge-green'">{{ i.level }}</span>
            <span class="badge badge-red">{{ i.area }}</span>
          </div>
          <p class="intangible-desc">{{ i.desc }}</p>
        </div>
      </router-link>
    </div>
    <div class="stone-divider"></div>
    <div class="experience-grid">
      <router-link to="/intangible/papercut" class="exp-card linen-card">
        <h3>✂️ 在线剪纸模拟器</h3>
        <p>红梅、五角星、江姐剪影底稿，对折裁剪，剪出你的红岩心意</p>
      </router-link>
      <router-link to="/intangible/print" class="exp-card linen-card">
        <h3>🖨️ 一键版画生成器</h3>
        <p>照片一键转綦江木刻版画风格</p>
      </router-link>
      <router-link to="/intangible/crafts" class="exp-card linen-card">
        <h3>🧵 夏布 · 竹编文创</h3>
        <p>看千年技艺如何承载红岩主题创作</p>
      </router-link>
    </div>
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import { useDataStore } from '@/stores/data'
import { img } from '@/utils/assets'
import SectionTitle from '@/components/common/SectionTitle.vue'
import StateViews from '@/components/common/StateViews.vue'

const dataStore = useDataStore()
onMounted(() => dataStore.loadAll())
</script>

<style scoped>
.intangible-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: var(--gap-grid); }
.intangible-card { transition: transform var(--dur-mid) var(--ease-out), box-shadow var(--dur-mid) var(--ease-out); }
.intangible-card:hover { transform: translateY(-4px); box-shadow: var(--shadow-float); }
.intangible-cover img { aspect-ratio: 16 / 10; object-fit: cover; border-radius: 6px; }
.intangible-body { padding-top: 0.75rem; }
.intangible-body h3 { color: var(--ink); margin-bottom: 0.4rem; }
.intangible-tags { display: flex; gap: 0.5rem; margin-bottom: 0.5rem; }
.intangible-desc { font-size: var(--fs-small); color: var(--ink-secondary); display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
.experience-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: var(--gap-grid); }
.exp-card h3 { margin-bottom: 0.4rem; }
.exp-card p { font-size: var(--fs-small); color: var(--ink-secondary); }
@media (max-width: 768px) { .intangible-grid, .experience-grid { grid-template-columns: 1fr; } }
</style>
```

- [ ] **Step 2: 编写 IntangibleDetailView.vue**

```vue
<template>
  <div class="page-container">
    <div v-if="!item" class="empty">
      <StateViews type="empty" text="这项非遗还没有收录。" />
      <router-link to="/intangible"><button class="btn btn-outline">返回非遗目录</button></router-link>
    </div>
    <template v-else>
      <div class="detail-grid">
        <div class="detail-image linen-card"><img :src="img(item.cover)" :alt="item.name" /></div>
        <div class="detail-info">
          <h1>{{ item.name }}</h1>
          <div class="tags">
            <span class="badge" :class="item.level === '国家级' ? 'badge-gold' : 'badge-green'">{{ item.level }}</span>
            <span class="badge badge-red">{{ item.area }}</span>
            <span class="badge badge-gold">{{ item.category }}</span>
          </div>
          <p class="desc">{{ item.desc }}</p>
          <div class="red-story linen-card">
            <h3>🕯️ 红岩故事</h3>
            <p>{{ item.red_story }}</p>
          </div>
          <div class="actions">
            <router-link :to="`/intangible/${item.id === 'i02' ? 'papercut' : item.id === 'i01' ? 'print' : 'crafts'}`">
              <button class="btn btn-primary">上手体验这门技艺</button>
            </router-link>
          </div>
        </div>
      </div>
      <div class="related">
        <SectionTitle title="相关共创作品" />
        <div class="related-grid">
          <WorkCard v-for="w in related" :key="w.id" :work="w" @click="$router.push(`/plaza/work/${w.id}`)" />
        </div>
      </div>
    </template>
  </div>
</template>

<script setup>
import { computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useDataStore } from '@/stores/data'
import { useWorksStore } from '@/stores/works'
import { img } from '@/utils/assets'
import SectionTitle from '@/components/common/SectionTitle.vue'
import StateViews from '@/components/common/StateViews.vue'
import WorkCard from '@/components/common/WorkCard.vue'

const route = useRoute()
const dataStore = useDataStore()
const worksStore = useWorksStore()
const item = computed(() => dataStore.intangibleById(route.params.id))
const related = computed(() => worksStore.works.filter(w => w.intangible_id === route.params.id).slice(0, 4))
onMounted(() => dataStore.loadAll())
</script>

<style scoped>
.empty { text-align: center; padding: 3rem 0; }
.detail-grid { display: grid; grid-template-columns: 5fr 7fr; gap: 2rem; align-items: start; }
.detail-image img { border-radius: var(--radius-card); }
.detail-info h1 { margin-bottom: 0.75rem; }
.tags { display: flex; gap: 0.5rem; margin-bottom: 1rem; }
.desc { margin-bottom: 1.25rem; }
.red-story h3 { color: var(--red-primary); margin-bottom: 0.4rem; font-size: var(--fs-h3); }
.red-story p { font-size: var(--fs-small); color: var(--ink-secondary); }
.actions { margin-top: 1.25rem; }
.related-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: var(--gap-grid); }
@media (max-width: 768px) { .detail-grid { grid-template-columns: 1fr; } .related-grid { grid-template-columns: repeat(2, 1fr); } }
@media (max-width: 375px) { .related-grid { grid-template-columns: 1fr; } }
</style>
```

- [ ] **Step 3: 编写 PapercutView.vue（剪纸模拟器）**

```vue
<template>
  <div class="page-container">
    <SectionTitle title="在线剪纸模拟器" subtitle="在红纸上剪出红梅、五角星、江姐剪影——支持对称折叠裁剪" />
    <div class="papercut-layout">
      <div class="toolbar linen-card">
        <p class="tool-label">选择底稿</p>
        <div class="template-row">
          <button v-for="t in TEMPLATES" :key="t.name" class="btn" :class="{ 'btn-primary': t.name === current.name, 'btn-outline': t.name !== current.name }" @click="setTemplate(t)">{{ t.name }}</button>
        </div>
        <p class="tool-label">折叠模式</p>
        <el-switch v-model="fold" active-text="对折对称剪" inactive-text="自由剪" />
        <p class="tool-label">工具</p>
        <div class="tool-actions">
          <button class="btn btn-outline" @click="reset">重新开始</button>
          <button class="btn btn-primary" @click="finish">完成作品</button>
        </div>
      </div>
      <div class="paper-stage linen-card">
        <canvas ref="canvasRef" class="paper-canvas"></canvas>
      </div>
    </div>
    <el-dialog v-model="dialogVisible" title="作品完成！" width="480px">
      <img v-if="result" :src="result" alt="剪纸作品" class="result-img" />
      <p class="dialog-tip">你的剪纸作品已生成，可以保存图片留作纪念。</p>
      <template #footer>
        <button class="btn btn-outline" @click="save">保存图片</button>
        <button class="btn btn-primary" @click="dialogVisible = false">收下作品</button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { onMounted, ref, watch } from 'vue'
import { downloadDataUrl } from '@/utils/image'
import SectionTitle from '@/components/common/SectionTitle.vue'

const TEMPLATES = [
  { name: '红梅', draw: drawPlum },
  { name: '五角星', draw: drawStar },
  { name: '江姐剪影', draw: drawFigure }
]

const canvasRef = ref(null)
const current = ref(TEMPLATES[0])
const fold = ref(true)
const dialogVisible = ref(false)
const result = ref('')

let ctx = null
let baseGuide = null   // 底稿参考线层（浅灰）
let paperLayer = null  // 红纸层（裁剪对象）

// 底稿绘制（浅色参考线）
function drawPlum(ctx, w, h) {
  ctx.strokeStyle = 'rgba(43, 33, 24, 0.35)'; ctx.lineWidth = 2
  const cx = w / 2, cy = h / 2
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2
    ctx.beginPath()
    ctx.arc(cx + Math.cos(a) * 60, cy + Math.sin(a) * 60, 34, 0, Math.PI * 2)
    ctx.stroke()
  }
  ctx.beginPath(); ctx.arc(cx, cy, 40, 0, Math.PI * 2); ctx.stroke()
  ctx.beginPath(); ctx.moveTo(0, h); ctx.quadraticCurveTo(w * 0.35, h * 0.55, w, h); ctx.stroke()
}
function drawStar(ctx, w, h) {
  ctx.strokeStyle = 'rgba(43, 33, 24, 0.35)'; ctx.lineWidth = 2
  const cx = w / 2, cy = h / 2, R = 130, r = 50
  ctx.beginPath()
  for (let i = 0; i < 10; i++) {
    const rad = (i % 2 ? r : R)
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2
    const x = cx + Math.cos(a) * rad, y = cy + Math.sin(a) * rad
    i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)
  }
  ctx.closePath(); ctx.stroke()
}
function drawFigure(ctx, w, h) {
  ctx.strokeStyle = 'rgba(43, 33, 24, 0.35)'; ctx.lineWidth = 2
  ctx.beginPath()
  ctx.arc(w / 2, h * 0.34, 46, 0, Math.PI * 2)          // 头
  ctx.moveTo(w / 2 - 46, h * 0.52); ctx.lineTo(w / 2 + 46, h * 0.52)
  ctx.moveTo(w / 2 - 30, h * 0.52); ctx.lineTo(w / 2 - 44, h * 0.86)   // 肩
  ctx.moveTo(w / 2 + 30, h * 0.52); ctx.lineTo(w / 2 + 44, h * 0.86)
  ctx.stroke()
}

function initCanvas() {
  const canvas = canvasRef.value
  const dpr = Math.min(window.devicePixelRatio, 2)
  canvas.width = 480 * dpr; canvas.height = 560 * dpr
  canvas.style.width = '100%'; canvas.style.aspectRatio = '480 / 560'
  ctx = canvas.getContext('2d')
  ctx.scale(dpr, dpr)

  // 红纸层
  paperLayer = document.createElement('canvas')
  paperLayer.width = canvas.width; paperLayer.height = canvas.height
  const pctx = paperLayer.getContext('2d')
  pctx.scale(dpr, dpr)
  pctx.fillStyle = '#B03A2E'
  pctx.fillRect(0, 0, 480, 560)

  // 底稿参考线层
  baseGuide = document.createElement('canvas')
  baseGuide.width = canvas.width; baseGuide.height = canvas.height
  const gctx = baseGuide.getContext('2d')
  gctx.scale(dpr, dpr)
  current.value.draw(gctx, 480, 560)

  render()

  // 指针裁剪事件
  let cutting = false
  const getPos = (e) => {
    const rect = canvas.getBoundingClientRect()
    const clientX = e.touches ? e.touches[0].clientX : e.clientX
    const clientY = e.touches ? e.touches[0].clientY : e.clientY
    return { x: (clientX - rect.left) / rect.width * 480, y: (clientY - rect.top) / rect.height * 560 }
  }
  const start = (e) => { cutting = true; cut(e); e.preventDefault() }
  const move = (e) => { if (cutting) cut(e) }
  const end = () => { cutting = false }
  function cut(e) {
    const { x, y } = getPos(e)
    const pctx = paperLayer.getContext('2d')
    pctx.globalCompositeOperation = 'destination-out'
    pctx.lineWidth = 16
    pctx.lineCap = 'round'
    pctx.strokeStyle = 'rgba(0,0,0,1)'
    if (!cut.last) cut.last = { x, y }
    pctx.beginPath(); pctx.moveTo(cut.last.x, cut.last.y)
    pctx.lineTo(x, y)
    // 对称折叠：镜像一笔
    if (fold.value) {
      pctx.moveTo(480 - cut.last.x, cut.last.y)
      pctx.lineTo(480 - x, y)
    }
    pctx.stroke()
    pctx.globalCompositeOperation = 'source-over'
    cut.last = { x, y }
    render()
  }
  canvas.addEventListener('pointerdown', start)
  canvas.addEventListener('pointermove', move)
  window.addEventListener('pointerup', end)
}

function render() {
  ctx.clearRect(0, 0, 480, 560)
  ctx.drawImage(paperLayer, 0, 0, 480, 560)
  ctx.globalAlpha = 0.9
  ctx.drawImage(baseGuide, 0, 0, 480, 560)
  ctx.globalAlpha = 1
}

function setTemplate(t) {
  current.value = t
  initCanvas()
}

function reset() { initCanvas() }

function finish() {
  const out = document.createElement('canvas')
  out.width = 480; out.height = 560
  const octx = out.getContext('2d')
  octx.fillStyle = '#F7F2E9'
  octx.fillRect(0, 0, 480, 560)
  octx.drawImage(paperLayer, 0, 0, 480, 560)
  result.value = out.toDataURL('image/png')
  dialogVisible.value = true
}

function save() { downloadDataUrl(result.value, '红岩剪纸.png') }

onMounted(initCanvas)
watch(fold, () => {})
</script>

<style scoped>
.papercut-layout { display: grid; grid-template-columns: 280px 1fr; gap: var(--gap-grid); align-items: start; }
.toolbar { display: flex; flex-direction: column; gap: 0.75rem; }
.tool-label { color: var(--ink-secondary); font-size: var(--fs-small); }
.template-row, .tool-actions { display: flex; flex-wrap: wrap; gap: 0.5rem; }
.paper-stage { display: flex; justify-content: center; padding: 1rem; }
.paper-canvas { max-width: 100%; border-radius: 6px; box-shadow: var(--shadow-float); cursor: crosshair; touch-action: none; }
.result-img { width: 100%; border-radius: var(--radius-card); margin-bottom: 0.75rem; }
.dialog-tip { color: var(--ink-secondary); font-size: var(--fs-small); }
@media (max-width: 768px) { .papercut-layout { grid-template-columns: 1fr; } }
</style>
```

- [ ] **Step 4: 编写 CraftsView.vue（夏布·竹编文创 + 红色小故事）**

```vue
<template>
  <div class="page-container">
    <SectionTitle title="夏布 · 竹编文创" subtitle="千年技艺与红岩故事的相遇" />
    <div class="craft-story linen-card">
      <h3>🕯️ 革命年代，竹编传递情报的红色小故事</h3>
      <p>重庆山区竹编器物日常可见，不易引人注意。革命年代，地下交通员曾把情报藏进竹编提篮夹层、编入凉席纹样，一次次从敌人眼皮底下平安通过。今天，竹编传承人编出五角星、红船，让这门老手艺继续讲述红岩故事。</p>
    </div>
    <div class="crafts-grid">
      <WorkCard v-for="w in crafts" :key="w.id" :work="w" @click="$router.push(`/plaza/work/${w.id}`)" />
    </div>
    <StateViews v-if="!crafts.length && !dataStore.loading" type="empty" text="该品类的作品还在整理中。" />
  </div>
</template>

<script setup>
import { computed, onMounted } from 'vue'
import { useDataStore } from '@/stores/data'
import { useWorksStore } from '@/stores/works'
import SectionTitle from '@/components/common/SectionTitle.vue'
import StateViews from '@/components/common/StateViews.vue'
import WorkCard from '@/components/common/WorkCard.vue'

const dataStore = useDataStore()
const worksStore = useWorksStore()
const crafts = computed(() => worksStore.works.filter(w => ['夏布', '竹编'].includes(w.category)))
onMounted(() => dataStore.loadAll())
</script>

<style scoped>
.craft-story { margin-bottom: 2rem; }
.craft-story h3 { color: var(--red-primary); margin-bottom: 0.5rem; }
.craft-story p { color: var(--ink-secondary); }
.crafts-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: var(--gap-grid); }
@media (max-width: 768px) { .crafts-grid { grid-template-columns: repeat(2, 1fr); } }
@media (max-width: 375px) { .crafts-grid { grid-template-columns: 1fr; } }
</style>
```

- [ ] **Step 5: 验证与提交（须先向用户确认）**

访问 `/intangible`、`/intangible/i02`、`/intangible/papercut`（选底稿 → 裁剪 → 完成 → 保存）、`/intangible/crafts`。触屏可剪。截图 `docs/collab/screenshots/T13-非遗匠心.png`。

```bash
git add web/src/views/intangible && git commit -m "feat: 非遗匠心（目录/详情/剪纸模拟器/夏布竹编）"
```

### Task 14: AIService 适配层（TDD）

**Files:**
- Create: `web/tests/ai.spec.js`、`web/src/api/ai.js`

**Interfaces:**
- Consumes: `matchCorpus`（Task 7）、`localPoem`（Task 7）、`useDataStore`、`useSettingsStore`
- Produces（页面任务依赖的精确签名，全部返回 Promise）：
  - `checkHealth(timeout) → 'remote' | 'local'`（探测 `/api/health`，超时/失败 → local）
  - `chat({ mode: 'xiaolubu'|'qa', question, history }) → { answer, sources: [{title,url,excerpt}], simulated: boolean }`
  - `writePoem(input) → { title, poem, simulated }`
  - `composeLocalAnswer(mode, matched) → {answer, sources}`（纯函数，可测）
  - 降级规则：无匹配 → 边界语（不发请求）；有匹配 → 请求 `/api/chat` 携带 contexts；请求失败 → 本地语料回答 + `simulated: true` + `settings.setMockBadge(true)`

- [ ] **Step 1: 编写 ai.spec.js（先 FAIL）**

```js
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'

const store = new Map()
globalThis.localStorage = {
  getItem: (k) => store.has(k) ? store.get(k) : null,
  setItem: (k, v) => store.set(k, String(v)),
  removeItem: (k) => store.delete(k)
}

import { useDataStore } from '@/stores/data'
import { useSettingsStore } from '@/stores/settings'
import { composeLocalAnswer, chat, checkHealth } from '@/api/ai'

beforeEach(() => {
  store.clear()
  setActivePinia(createPinia())
})

describe('composeLocalAnswer', () => {
  const matched = [
    { entry: { title: '狱中八条', content: '内容甲', child: '孩子的话甲', source: { title: '来源一', url: 'https://a.cn' } }, score: 8 },
    { entry: { title: '红岩精神', content: '内容乙', child: '孩子的话乙', source: { title: '来源二', url: 'https://b.cn' } }, score: 4 }
  ]
  it('qa 模式拼接正文并带全部来源', () => {
    const r = composeLocalAnswer('qa', matched)
    expect(r.answer).toContain('内容甲')
    expect(r.answer).toContain('内容乙')
    expect(r.sources).toHaveLength(2)
    expect(r.sources[0]).toMatchObject({ title: '来源一', url: 'https://a.cn', excerpt: '内容甲' })
  })
  it('xiaolubu 模式使用 child 口吻', () => {
    const r = composeLocalAnswer('xiaolubu', matched)
    expect(r.answer).toContain('孩子的话甲')
    expect(r.sources).toHaveLength(2)
  })
})

describe('chat 降级与边界', () => {
  it('无匹配语料时返回边界语，不发起网络请求', async () => {
    const dataStore = useDataStore()
    await dataStore.loadAll()
    const fetchSpy = vi.fn()
    vi.stubGlobal('fetch', fetchSpy)
    const r = await chat({ mode: 'qa', question: '香蕉苹果大西瓜' })
    expect(fetchSpy).not.toHaveBeenCalled()
    expect(r.answer).toContain('暂无相关权威记载')
    expect(r.simulated).toBe(true)
    vi.unstubAllGlobals()
  })
  it('网络失败时降级本地语料并标记 simulated', async () => {
    const dataStore = useDataStore()
    await dataStore.loadAll()
    vi.stubGlobal('fetch', vi.fn(() => Promise.reject(new Error('net down'))))
    const r = await chat({ mode: 'qa', question: '什么是狱中八条' })
    expect(r.answer).toContain('狱中八条')
    expect(r.simulated).toBe(true)
    expect(useSettingsStore().mockBadge).toBe(true)
    vi.unstubAllGlobals()
  })
  it('网络成功时透传 {answer, sources}', async () => {
    const dataStore = useDataStore()
    await dataStore.loadAll()
    vi.stubGlobal('fetch', vi.fn(async () => ({
      ok: true,
      json: async () => ({ answer: 'AI 回答', sources: [{ title: 't', url: 'u', excerpt: 'e' }] })
    })))
    const r = await chat({ mode: 'qa', question: '什么是狱中八条' })
    expect(r.answer).toBe('AI 回答')
    expect(r.simulated).toBe(false)
    vi.unstubAllGlobals()
  })
})

describe('checkHealth', () => {
  it('health 返回 mock 时判定 local', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, json: async () => ({ ok: true, mode: 'mock' }) })))
    expect(await checkHealth(500)).toBe('local')
    vi.unstubAllGlobals()
  })
  it('请求异常时判定 local', async () => {
    vi.stubGlobal('fetch', vi.fn(() => Promise.reject(new Error('x'))))
    expect(await checkHealth(500)).toBe('local')
    vi.unstubAllGlobals()
  })
})
```

（注：测试中 `dataStore.loadAll()` 依赖真实 `corpus.json` 的 `kb-01` 命中「狱中八条」。）

- [ ] **Step 2: 实现 api/ai.js 并通过测试**

```js
// AIService 适配层：检索在前端（语料匹配），生成走代理；任何失败自动降级本地模拟
import { matchCorpus } from '@/utils/corpus'
import { localPoem } from '@/utils/poem'
import { useDataStore } from '@/stores/data'
import { useSettingsStore } from '@/stores/settings'

const FETCH_TIMEOUT = 20000

const BOUNDARY = {
  xiaolubu: '这个我不太明白哦，你可以去方舟知识库问问。',
  qa: '暂无相关权威记载，无法回答这个问题。'
}

function sourcesOf(matched) {
  return matched.map(m => ({
    title: m.entry.source?.title || m.entry.title,
    url: m.entry.source?.url || '',
    excerpt: (m.entry.child || m.entry.content || '').slice(0, 120)
  }))
}

// 纯函数：把匹配到的语料组装成两种模式的本地回答
export function composeLocalAnswer(mode, matched) {
  if (!matched.length) return { answer: BOUNDARY[mode], sources: [] }
  if (mode === 'xiaolubu') {
    const top = matched.find(m => m.entry.child) || matched[0]
    return { answer: top.entry.child || BOUNDARY.xiaolubu, sources: sourcesOf(matched) }
  }
  return { answer: matched.map(m => m.entry.content).join('\n\n'), sources: sourcesOf(matched) }
}

function mockBadgeOn(settings) {
  if (settings) settings.setMockBadge(true)
}

async function fetchJson(url, options) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT)
  try {
    const res = await fetch(url, { ...options, signal: controller.signal })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    return await res.json()
  } finally {
    clearTimeout(timer)
  }
}

export async function checkHealth(timeout = 3000) {
  try {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), timeout)
    const res = await fetch('/api/health', { signal: controller.signal })
    clearTimeout(timer)
    const data = await res.json()
    return data.mode === 'remote' ? 'remote' : 'local'
  } catch {
    return 'local'
  }
}

export async function chat({ mode, question, history = [] }) {
  const dataStore = useDataStore()
  const settings = useSettingsStore()
  if (!dataStore.corpus.length) await dataStore.loadAll()

  const audiences = mode === 'xiaolubu' ? ['xiaolubu', 'both'] : ['qa', 'both']
  const matched = matchCorpus(question, dataStore.corpus, { audiences, topK: 3 })

  // 无权威资料：不发请求，直接返回边界语
  if (!matched.length) {
    const r = { ...composeLocalAnswer(mode, matched), simulated: true }
    mockBadgeOn(settings)
    return r
  }

  // 强制本地模式（设置面板可切换）
  if (settings.mode === 'local') {
    const r = { ...composeLocalAnswer(mode, matched), simulated: true }
    mockBadgeOn(settings)
    return r
  }

  try {
    const contexts = matched.map(m => ({
      title: m.entry.title,
      content: m.entry.content,
      source: m.entry.source
    }))
    const data = await fetchJson('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mode, question, history: history.slice(-6), contexts })
    })
    return { answer: data.answer, sources: data.sources || [], simulated: false }
  } catch {
    const r = { ...composeLocalAnswer(mode, matched), simulated: true }
    mockBadgeOn(settings)
    return r
  }
}

export async function writePoem(input) {
  const settings = useSettingsStore()
  if (settings.mode !== 'local') {
    try {
      const data = await fetchJson('/api/poem', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ keywords: String(input || '') })
      })
      return { title: data.title, poem: data.poem, simulated: false }
    } catch {
      mockBadgeOn(settings)
    }
  }
  const local = localPoem(input)
  mockBadgeOn(settings)
  return { ...local, simulated: true }
}
```

- [ ] **Step 3: 全量测试并提交（须先向用户确认）**

```bash
cd "D:\红岩·非遗数字方舟\web" && npm run test
```

Expected: ai.spec 6 个用例与既有 4 个 spec 全部 PASS。

```bash
git add web/src/api/ai.js web/tests/ai.spec.js && git commit -m "feat: AI 服务适配层（远程/本地双实现与自动降级）"
```

### Task 15: AI 造梦页面（对话双入口 + 头像 + 写诗）

**Files:**
- Create: `web/src/components/chat/ChatPanel.vue`、重写 `web/src/views/ai-dream/XiaolubuView.vue`、`QaView.vue`、`AvatarView.vue`、`PoemView.vue`、`web/src/views/ai-dream/AiDreamHomeView.vue`（AI 造梦栏目落地页，挂在 `/ai-dream` 未选子页时的入口）

**Interfaces:**
- Consumes: `chat()`/`writePoem()`（Task 14）、`useChatStore`、`useSettingsStore`（mockBadge）、`matchCorpus` 不需要（ai.js 内部处理）
- Produces: ChatPanel props `{ mode, intro }`；头像页用 Canvas 管线；写诗页产出诗文卡片可保存

- [ ] **Step 1: 编写 components/chat/ChatPanel.vue（双入口共用）**

```vue
<template>
  <div class="chat-panel">
    <div class="chat-scroll" ref="scrollRef">
      <div v-for="(m, i) in sessions" :key="i" class="msg-row" :class="m.role">
        <div class="avatar" :class="m.role">{{ m.role === 'user' ? '我' : (mode === 'xiaolubu' ? '宋' : '舟') }}</div>
        <div class="bubble">
          <p class="bubble-text">{{ m.content }}</p>
          <template v-if="m.role === 'assistant' && m.sources && m.sources.length">
            <!-- 小萝卜头：折叠史料依据；知识库：直接展示 -->
            <el-collapse v-if="mode === 'xiaolubu'" class="source-fold">
              <el-collapse-item title="查看史料依据">
                <SourceCite :source="m.sources" />
              </el-collapse-item>
            </el-collapse>
            <SourceCite v-else :source="m.sources" />
          </template>
        </div>
      </div>
      <div v-if="thinking" class="msg-row assistant">
        <div class="avatar assistant">{{ mode === 'xiaolubu' ? '宋' : '舟' }}</div>
        <div class="bubble"><p class="bubble-text">正在思考……</p></div>
      </div>
    </div>
    <div class="chat-input-row">
      <el-input v-model="draft" :placeholder="placeholder" clearable @keyup.enter="send" />
      <button class="btn btn-primary" :disabled="thinking || !draft.trim()" @click="send">发送</button>
      <button class="btn btn-outline" @click="clearChat">清空</button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, nextTick } from 'vue'
import { ElMessage } from 'element-plus'
import { chat } from '@/api/ai'
import { useChatStore } from '@/stores/chat'
import { useSettingsStore } from '@/stores/settings'
import SourceCite from '@/components/common/SourceCite.vue'

const props = defineProps({
  mode: { type: String, required: true },   // 'xiaolubu' | 'qa'
  intro: String
})

const chatStore = useChatStore()
const settings = useSettingsStore()
const draft = ref('')
const thinking = ref(false)
const scrollRef = ref(null)

const sessions = computed(() => chatStore.sessions[props.mode])
const placeholder = computed(() =>
  props.mode === 'xiaolubu' ? '问问小萝卜头在狱中的见闻……' : '输入红岩历史 / 非遗技艺问题，如：什么是狱中八条？')

function scrollBottom() {
  nextTick(() => { if (scrollRef.value) scrollRef.value.scrollTop = scrollRef.value.scrollHeight })
}

function pushIntroIfEmpty() {
  if (!sessions.value.length && props.intro) {
    chatStore.addMessage(props.mode, { role: 'assistant', content: props.intro, sources: [] })
  }
}

async function send() {
  const q = draft.value.trim()
  if (!q || thinking.value) return
  draft.value = ''
  chatStore.addMessage(props.mode, { role: 'user', content: q })
  thinking.value = true
  scrollBottom()
  const history = sessions.value.slice(-8).map(m => ({ role: m.role, content: m.content }))
  const r = await chat({ mode: props.mode, question: q, history })
  chatStore.addMessage(props.mode, { role: 'assistant', content: r.answer, sources: r.sources, simulated: r.simulated })
  thinking.value = false
  if (r.simulated) ElMessage.info('当前为模拟模式：代理未连接或无匹配语料，已用本地语料回答')
  scrollBottom()
}

function clearChat() {
  chatStore.clear(props.mode)
  pushIntroIfEmpty()
}

pushIntroIfEmpty()
scrollBottom()
</script>

<style scoped>
.chat-panel { display: flex; flex-direction: column; height: 560px; }
.chat-scroll { flex: 1; overflow-y: auto; padding: 1rem; display: flex; flex-direction: column; gap: 1rem; }
.msg-row { display: flex; gap: 0.6rem; align-items: flex-start; }
.msg-row.user { flex-direction: row-reverse; }
.avatar { flex: none; width: 36px; height: 36px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-family: var(--font-title); font-size: var(--fs-small); }
.avatar.user { background: var(--pine-deep); color: #F7F2E9; }
.avatar.assistant { background: var(--red-primary); color: #F7F2E9; }
.bubble { max-width: 76%; background: var(--linen-card); border: 1px solid var(--gold-soft); border-radius: var(--radius-card); padding: 0.75rem 1rem; }
.msg-row.user .bubble { background: rgba(139, 0, 0, 0.07); border-color: transparent; }
.bubble-text { white-space: pre-wrap; }
.source-fold { margin-top: 0.5rem; border: none; }
.chat-input-row { display: flex; gap: 0.5rem; padding: 0.75rem 1rem; border-top: 1px solid var(--gold-soft); }
@media (max-width: 768px) { .bubble { max-width: 90%; } }
</style>
```

- [ ] **Step 2: 重写 XiaolubuView.vue 与 QaView.vue**

`XiaolubuView.vue`：

```vue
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
```

（注：intro 中「黄将军教认字」出自小萝卜头狱中学习史实（黄显声将军教其识字），来源红岩革命历史博物馆英烈事迹。）

`QaView.vue`：

```vue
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
```

`AiDreamHomeView.vue`（AI 造梦落地页）：

```vue
<template>
  <div class="page-container">
    <SectionTitle title="AI 造梦｜跨时空交互" subtitle="一套知识库，双交互外壳——感性对话与理性查证，另有图像与诗歌创作" />
    <div class="dream-grid">
      <router-link v-for="e in entries" :key="e.path" :to="e.path" class="dream-card linen-card">
        <div class="dream-icon">{{ e.icon }}</div>
        <h3>{{ e.title }}</h3>
        <p>{{ e.desc }}</p>
      </router-link>
    </div>
  </div>
</template>

<script setup>
import SectionTitle from '@/components/common/SectionTitle.vue'
const entries = [
  { path: '/ai-dream/xiaolubu', icon: '🧒', title: '跨时空对话·小萝卜头', desc: '第一人称孩童视角，对话气泡附折叠史料依据，沉浸不失严谨' },
  { path: '/ai-dream/qa', icon: '📚', title: '方舟知识库问答', desc: '客观史实查询，来源直接展示，无匹配资料如实说明' },
  { path: '/ai-dream/avatar', icon: '🎭', title: '红岩风格头像', desc: '上传自拍，转川剧脸谱或綦江版画风格，附一句红岩格言' },
  { path: '/ai-dream/poem', icon: '✒️', title: '狱中诗风写诗', desc: '输入关键词，模仿狱中诗社文风生成七言小诗' }
]
</script>

<style scoped>
.dream-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: var(--gap-grid); }
.dream-card { text-align: center; transition: transform var(--dur-mid) var(--ease-out), box-shadow var(--dur-mid) var(--ease-out); }
.dream-card:hover { transform: translateY(-4px); box-shadow: var(--shadow-float); }
.dream-icon { font-size: 2.2rem; margin-bottom: 0.5rem; }
.dream-card h3 { margin-bottom: 0.4rem; }
.dream-card p { font-size: var(--fs-small); color: var(--ink-secondary); }
@media (max-width: 768px) { .dream-grid { grid-template-columns: 1fr; } }
</style>
```

（路由调整：`/ai-dream` 指向 `AiDreamHomeView.vue`，`/ai-dream/xiaolubu` 指向 `XiaolubuView.vue`。修改 `web/src/router/index.js` 中两处对应 component。）

- [ ] **Step 3: 编写 AvatarView.vue（红岩风格头像）**

```vue
<template>
  <div class="page-container">
    <SectionTitle title="红岩风格头像" subtitle="上传自拍，转川剧脸谱 / 綦江版画风格，自动附一句红岩格言" />
    <div class="avatar-grid">
      <div class="avatar-panel linen-card">
        <el-upload drag :auto-upload="false" :show-file-list="false" accept="image/*" @change="onFile">
          <div class="upload-hint">📤 上传一张自拍或人像照片</div>
        </el-upload>
        <el-radio-group v-model="style" class="style-picker">
          <el-radio-button value="woodcut">綦江版画风</el-radio-button>
          <el-radio-button value="opera">川剧脸谱风</el-radio-button>
        </el-radio-group>
        <button class="btn btn-primary" :disabled="!src" @click="run">生成头像</button>
      </div>
      <div class="avatar-panel linen-card">
        <StateViews v-if="busy" type="loading" />
        <StateViews v-else-if="!result" type="empty" text="生成后的红岩风格头像会显示在这里" />
        <template v-else>
          <div class="avatar-result">
            <img :src="result" alt="红岩风格头像" class="avatar-img" />
            <p class="motto">「{{ motto }}」</p>
            <p class="motto-note">格言选自《红岩》小说与歌剧台词</p>
          </div>
          <div class="result-actions">
            <button class="btn btn-primary" @click="save">保存头像</button>
          </div>
        </template>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, shallowRef } from 'vue'
import { ElMessage } from 'element-plus'
import { fileToImage, downloadDataUrl } from '@/utils/image'
import { woodcutify } from '@/utils/woodcut'
import SectionTitle from '@/components/common/SectionTitle.vue'
import StateViews from '@/components/common/StateViews.vue'

const MOTTOES = [
  '红岩上红梅开，千里冰霜脚下踩。',
  '竹签子是竹做的，共产党员的意志是钢铁。',
  '对着死亡我放声大笑，魔鬼的宫殿在笑声中动摇。',
  '为了免除下一代的苦难，我们愿把牢底坐穿。'
]

const src = shallowRef(null)
const result = ref('')
const motto = ref('')
const busy = ref(false)
const style = ref('woodcut')

async function onFile(file) {
  try { src.value = await fileToImage(file.raw) }
  catch { ElMessage.error('图片读取失败，换一张试试') }
}

async function run() {
  busy.value = true
  try {
    const canvas = await woodcutify(src.value, { levels: style.value === 'opera' ? 5 : 3 })
    result.value = canvas.toDataURL('image/webp', 0.85)
    motto.value = MOTTOES[canvas.width % MOTTOES.length]
  } finally { busy.value = false }
}

function save() { downloadDataUrl(result.value, '红岩风格头像.webp') }
</script>

<style scoped>
.avatar-grid { display: grid; grid-template-columns: 5fr 7fr; gap: var(--gap-grid); align-items: start; }
.avatar-panel { min-height: 300px; }
.upload-hint { padding: 2rem 0; color: var(--ink-secondary); }
.style-picker { display: flex; justify-content: center; margin: 1rem 0; }
.avatar-result { text-align: center; }
.avatar-img { max-width: 320px; margin: 0 auto 1rem; border-radius: var(--radius-card); box-shadow: var(--shadow-float); }
.motto { font-family: var(--font-title); color: var(--red-primary); }
.motto-note { font-size: var(--fs-tiny); color: var(--ink-secondary); margin-top: 0.25rem; }
.result-actions { text-align: center; margin-top: 1rem; }
@media (max-width: 768px) { .avatar-grid { grid-template-columns: 1fr; } }
</style>
```

- [ ] **Step 4: 编写 PoemView.vue（狱中诗风写诗）**

```vue
<template>
  <div class="page-container">
    <SectionTitle title="狱中诗风 AI 写诗" subtitle="输入关键词（红梅、黎明、铁窗、信仰……），生成七言小诗" />
    <div class="poem-panel linen-card">
      <el-input v-model="keywords" placeholder="如：红梅 黎明 信仰" maxlength="30" clearable @keyup.enter="run" />
      <div class="kw-hints">
        <span v-for="kw in ['红梅', '黎明', '铁窗', '信仰', '江姐', '红旗']" :key="kw"
              class="badge badge-red kw" @click="keywords = (keywords + ' ' + kw).trim()">{{ kw }}</span>
      </div>
      <button class="btn btn-primary" :disabled="busy || !keywords.trim()" @click="run">{{ busy ? '推敲中……' : '提笔写诗' }}</button>
    </div>
    <div v-if="poem" class="poem-result linen-card">
      <h3 class="poem-title">{{ poem.title }}</h3>
      <p class="poem-body">{{ poem.poem }}</p>
      <p class="poem-note">模仿狱中诗社文风创作{{ poem.simulated ? '（本地模拟生成）' : '（AI 生成）' }} · 文学创作，非历史文献</p>
      <div class="result-actions">
        <button class="btn btn-outline" @click="save">保存为图片</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { writePoem } from '@/api/ai'
import { watermarkImage, downloadDataUrl } from '@/utils/image'
import SectionTitle from '@/components/common/SectionTitle.vue'

const keywords = ref('')
const poem = ref(null)
const busy = ref(false)

async function run() {
  busy.value = true
  try { poem.value = await writePoem(keywords.value) }
  finally { busy.value = false }
}

async function save() {
  // 诗文卡片：Canvas 绘制 → 加研学水印导出
  const c = document.createElement('canvas')
  c.width = 800; c.height = 520
  const ctx = c.getContext('2d')
  ctx.fillStyle = '#F0E6D0'; ctx.fillRect(0, 0, 800, 520)
  ctx.strokeStyle = '#C9A05E'; ctx.lineWidth = 4
  ctx.strokeRect(24, 24, 752, 472)
  ctx.fillStyle = '#8B0000'; ctx.font = 'bold 44px serif'; ctx.textAlign = 'center'
  ctx.fillText(poem.value.title, 400, 110)
  ctx.fillStyle = '#2B2118'; ctx.font = '36px serif'
  const lines = poem.value.poem.replace(/。$/, '').split('，')
  lines.forEach((l, i) => ctx.fillText(l, 400, 210 + i * 62))
  const dataUrl = await watermarkImage(c.toDataURL('image/png'))
  downloadDataUrl(dataUrl, '狱中诗钞.png')
}
</script>

<style scoped>
.poem-panel { display: flex; flex-direction: column; gap: 1rem; align-items: center; max-width: 560px; margin: 0 auto; }
.kw-hints { display: flex; gap: 0.5rem; flex-wrap: wrap; justify-content: center; }
.kw { cursor: pointer; }
.poem-result { max-width: 640px; margin: 2rem auto 0; text-align: center; }
.poem-title { margin-bottom: 1rem; }
.poem-body { font-family: var(--font-title); font-size: 1.3rem; line-height: 2.4; color: var(--ink); }
.poem-note { font-size: var(--fs-tiny); color: var(--ink-secondary); margin-top: 1rem; }
.result-actions { margin-top: 1rem; }
</style>
```

- [ ] **Step 5: 验证与提交（须先向用户确认）**

代理未启动状态下访问 `/ai-dream/xiaolubu`：提问「你叫什么名字」→ 模拟模式回答 + 角标；提问「什么是狱中八条」→ 返回边界语（小萝卜头不该答宏观问题？——此处 kb-01 audience=both 会命中，child 文本回答，符合设计）。访问 `/ai-dream/qa` 提问「渣滓洞」→ 拼接内容 + 来源列表。写诗页生成七言并保存图片。截图 `docs/collab/screenshots/T15-AI造梦.png`。

```bash
git add web/src/components/chat web/src/views/ai-dream web/src/router/index.js && git commit -m "feat: AI 造梦（对话双入口/头像/写诗）"
```

### Task 16: Express 代理服务与供应商适配

**Files:**
- Create: `server/index.js`、`server/prompts.js`、`server/providers/deepseek.js`、`server/providers/glm.js`、`server/providers/mock.js`；Modify: `server/package.json`（加 dev 依赖无、dotenv 已在）

**Interfaces:**
- Consumes: 前端约定（Task 14）
- Produces：
  - `GET /api/health` → `{ ok: true, mode: 'remote'|'mock', provider }`（无 Key → mock）
  - `POST /api/chat {mode, question, history, contexts}` → `{ answer, sources }`；无 Key → 503 `{ code: 'NO_PROVIDER' }`
  - `POST /api/poem {keywords}` → `{ title, poem }`；无 Key → 503
  - `POST /api/image`、`POST /api/restore` → 501 `{ code: 'IMAGE_NOT_CONFIGURED' }`（图像走前端 Canvas 管线）
  - `buildSystemPrompt(mode, contexts)` → string；`XIAOLUBU_SYSTEM`、`QA_SYSTEM`、`POEM_SYSTEM`

- [ ] **Step 1: 编写 server/prompts.js**

```js
// 系统提示词：两种对话人设 + 写诗（注入前端匹配到的史料片段）
export const QA_SYSTEM = `你是「方舟知识库」助手，一个中立客观的红岩史料与重庆非遗知识问答助手，无角色扮演。
规则：
1. 只依据【史料片段】回答问题；片段之外的内容，回答「暂无相关权威记载，无法回答这个问题」，绝不编造史实。
2. 回答使用简体中文，简洁准确，适合学生研学引用；涉及人名、时间、数字必须与片段一致。
3. 输出必须是 JSON 对象：{"answer": "回答文本", "sources": [{"title": "来源标题", "url": "来源链接", "excerpt": "引用原文片段"}]}，sources 取用到的片段对应的来源，不要虚构。`

export const XIAOLUBU_SYSTEM = `你是宋振中，小名「小萝卜头」，1941 年生，1949 年 9 月牺牲时年仅 8 岁，是中国年龄最小的烈士。你在狱中长大，说话像 8 岁孩子：天真、质朴、有点怯生，但很懂事。
规则：
1. 只说自己亲眼见过、亲身经历的事（依据【史料片段】），用第一人称孩童口吻；不评价历史、不讲政策、不做后世总结。
2. 遇到宏观历史评价、政治总结类问题，回答：「这个我不太明白哦，你可以去方舟知识库问问。」
3. 没有匹配的史料时，如实说：「这个我不知道呢，我在牢里没见过。」
4. 每句回答 2~4 句话，口语化，可以叫对方「哥哥」「姐姐」。
5. 输出必须是 JSON 对象：{"answer": "回答文本", "sources": [{"title": "来源标题", "url": "来源链接", "excerpt": "引用原文片段"}]}。`

export const POEM_SYSTEM = `你是狱中诗社风格的旧体诗助手。根据用户给的关键词创作一首七言绝句（4 句，每句 7 字），模仿狱中革命者诗作的风格：意象苍劲（红梅、黎明、铁窗、松林、红旗），格调昂扬而不失沉郁，避免华丽空洞。
规则：
1. 必须严格押韵（首句可押可不押，二四句必押），平仄基本合律。
2. 关键词必须自然地写入诗句。
3. 输出必须是 JSON 对象：{"title": "狱中诗钞 · <关键词>", "poem": "四句七言，用中文逗号分隔，句末句号"}。`

export function buildSystemPrompt(mode, contexts) {
  const base = mode === 'xiaolubu' ? XIAOLUBU_SYSTEM : QA_SYSTEM
  const contextText = (contexts || [])
    .map((c, i) => `【史料片段${i + 1}】标题：${c.title}\n内容：${c.content}\n来源：${c.source?.title || ''} ${c.source?.url || ''}`)
    .join('\n\n')
  return `${base}\n\n【史料片段】\n${contextText || '（无）'}`
}
```

- [ ] **Step 2: 编写 providers（供应商适配）**

`server/providers/deepseek.js`：

```js
// DeepSeek 适配：OpenAI 兼容 /chat/completions
export async function chat(messages, { model = 'deepseek-chat', temperature = 0.6 } = {}) {
  const res = await fetch('https://api.deepseek.com/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${process.env.DEEPSEEK_API_KEY}`
    },
    body: JSON.stringify({ model, messages, temperature, response_format: { type: 'json_object' } })
  })
  if (!res.ok) throw new Error(`deepseek HTTP ${res.status}`)
  const data = await res.json()
  return data.choices?.[0]?.message?.content || ''
}
```

`server/providers/glm.js`：

```js
// 智谱 GLM 适配：/api/paas/v4/chat/completions
export async function chat(messages, { model = 'glm-4-flash', temperature = 0.6 } = {}) {
  const res = await fetch('https://open.bigmodel.cn/api/paas/v4/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${process.env.GLM_API_KEY}`
    },
    body: JSON.stringify({ model, messages, temperature })
  })
  if (!res.ok) throw new Error(`glm HTTP ${res.status}`)
  const data = await res.json()
  return data.choices?.[0]?.message?.content || ''
}
```

`server/providers/mock.js`：

```js
// 模拟供应商：未配置 Key 时占位，保证健康检查可判定 mock
export async function chat() {
  throw new Error('mock provider：未配置 API Key')
}
```

- [ ] **Step 3: 编写 server/index.js**

```js
import 'dotenv/config'
import express from 'express'
import { QA_SYSTEM, POEM_SYSTEM, buildSystemPrompt } from './prompts.js'
import * as deepseek from './providers/deepseek.js'
import * as glm from './providers/glm.js'

const PORT = process.env.PORT || 3000
const PROVIDER = process.env.PROVIDER || 'deepseek'

const providers = { deepseek, glm }

function providerReady() {
  return PROVIDER === 'deepseek' ? !!process.env.DEEPSEEK_API_KEY
       : PROVIDER === 'glm' ? !!process.env.GLM_API_KEY
       : false
}

// LLM 输出可能带 markdown 代码围栏，剥掉后解析 JSON
function parseJson(text) {
  const cleaned = String(text).replace(/```json|```/g, '').trim()
  try { return JSON.parse(cleaned) } catch { return null }
}

const app = express()
app.use(express.json({ limit: '10mb' }))

app.get('/api/health', (req, res) => {
  res.json({ ok: true, mode: providerReady() ? 'remote' : 'mock', provider: PROVIDER })
})

app.post('/api/chat', async (req, res) => {
  if (!providerReady()) return res.status(503).json({ code: 'NO_PROVIDER', error: '未配置 API Key' })
  const { mode, question, history = [], contexts = [] } = req.body || {}
  if (!question) return res.status(400).json({ code: 'BAD_REQUEST', error: '缺少 question' })
  try {
    const messages = [
      { role: 'system', content: buildSystemPrompt(mode === 'xiaolubu' ? 'xiaolubu' : 'qa', contexts) },
      ...history.map(m => ({ role: m.role === 'user' ? 'user' : 'assistant', content: m.content })),
      { role: 'user', content: question }
    ]
    const raw = await providers[PROVIDER].chat(messages)
    const parsed = parseJson(raw)
    if (!parsed) throw new Error('LLM 输出无法解析为 JSON')
    res.json({ answer: parsed.answer || '', sources: parsed.sources || [] })
  } catch (e) {
    console.error('[chat]', e.message)
    res.status(502).json({ code: 'UPSTREAM_ERROR', error: e.message })
  }
})

app.post('/api/poem', async (req, res) => {
  if (!providerReady()) return res.status(503).json({ code: 'NO_PROVIDER', error: '未配置 API Key' })
  const { keywords } = req.body || {}
  try {
    const messages = [
      { role: 'system', content: POEM_SYSTEM },
      { role: 'user', content: `关键词：${keywords || '红梅 黎明'}` }
    ]
    const raw = await providers[PROVIDER].chat(messages, { temperature: 0.8 })
    const parsed = parseJson(raw)
    if (!parsed) throw new Error('LLM 输出无法解析为 JSON')
    res.json({ title: parsed.title || '狱中诗钞', poem: parsed.poem || '' })
  } catch (e) {
    console.error('[poem]', e.message)
    res.status(502).json({ code: 'UPSTREAM_ERROR', error: e.message })
  }
})

// 图像类功能由前端 Canvas 管线实现，代理保留接口位（可后接图像模型）
app.post('/api/image', (req, res) => res.status(501).json({ code: 'IMAGE_NOT_CONFIGURED' }))
app.post('/api/restore', (req, res) => res.status(501).json({ code: 'IMAGE_NOT_CONFIGURED' }))

app.listen(PORT, () => {
  console.log(`红岩方舟代理已启动: http://localhost:${PORT} (provider: ${PROVIDER}, mode: ${providerReady() ? 'remote' : 'mock'})`)
})
```

- [ ] **Step 4: 验证**

```bash
cd "D:\红岩·非遗数字方舟\server" && npm install && npm start
```

Expected: 启动日志显示 `mode: mock`（未配 Key）。另开终端：

```bash
curl http://localhost:3000/api/health
# → {"ok":true,"mode":"mock","provider":"deepseek"}
curl -X POST http://localhost:3000/api/chat -H "Content-Type: application/json" -d '{"mode":"qa","question":"测试","contexts":[]}'
# → 503 {"code":"NO_PROVIDER",...}
```

若用户有 Key：复制 `.env.example` 为 `.env` 填入后重启，`/api/health` 显示 remote，再 `curl -X POST /api/chat -d '{"mode":"qa","question":"什么是狱中八条","contexts":[{"title":"狱中八条","content":"狱中八条是……","source":{"title":"红岩革命历史博物馆","url":"https://www.hongyan.info/"}}]}'` 验证返回 `{answer, sources}`。

- [ ] **Step 5: 提交（须先向用户确认）**

```bash
git add server && git commit -m "feat: Express AI 代理与供应商适配（chat/poem/health）"
```

### Task 17: 共创广场（列表/筛选/详情/点赞/提交/以图搜文创/研学导出）

**Files:**
- Create: `web/src/views/plaza/PlazaView.vue`、`WorkDetailView.vue`、`SubmitWorkDialog.vue`（重写占位）；Modify: `web/src/views/intangible/PrintmakerView.vue`（把「提交共创广场」弹窗换成真实 `SubmitWorkDialog`）、`web/src/views/intangible/PapercutView.vue`（完成弹窗加「提交共创广场」按钮）

**Interfaces:**
- Consumes: `useWorksStore`（filtered/toggleLike/toggleCollect/addView/submit）、`rgbHistogram/histDistance`（Task 7）、`compressImage/watermarkImage/downloadDataUrl`（Task 12）、`FilterBar/WorkCard/SourceCite/StateViews/SectionTitle`
- Produces: `SubmitWorkDialog`（v-model 控制显隐；提交成功后 emit `submitted`）

- [ ] **Step 1: 重写 PlazaView.vue（含以图搜文创）**

```vue
<template>
  <div class="page-container">
    <SectionTitle title="红岩共创广场" subtitle="匠心标杆 · AI 星火 · 指尖薪火——学习、体验、创作、沉淀" />
    <FilterBar v-model="filters" />
    <!-- 以图搜文创 -->
    <div class="image-search linen-card">
      <span class="is-label">以图搜文创：</span>
      <el-upload :auto-upload="false" :show-file-list="false" accept="image/*" @change="onSearchImage">
        <button class="btn btn-outline" :disabled="searching">📤 上传图片找相似作品</button>
      </el-upload>
      <button v-if="imageResults" class="btn btn-outline" @click="imageResults = null">退出搜图模式</button>
      <span v-if="searching" class="is-hint">正在比对颜色特征……</span>
      <span v-else-if="imageResults && !imageResults.length" class="is-hint">没有找到风格相近的作品</span>
    </div>
    <StateViews v-if="!displayWorks.length" type="empty" text="这个筛选组合下还没有作品。" />
    <div v-else class="works-grid">
      <WorkCard v-for="w in displayWorks" :key="w.id" :work="w" @click="goDetail(w)" />
    </div>

    <!-- 悬浮提交按钮 -->
    <button class="float-submit btn btn-primary" @click="submitVisible = true">＋ 提交作品</button>
    <SubmitWorkDialog v-model="submitVisible" @submitted="onSubmitted" />
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useDataStore } from '@/stores/data'
import { useWorksStore } from '@/stores/works'
import { rgbHistogram, histDistance } from '@/utils/histogram'
import { compressImage, loadImage } from '@/utils/image'
import { img } from '@/utils/assets'
import SectionTitle from '@/components/common/SectionTitle.vue'
import StateViews from '@/components/common/StateViews.vue'
import WorkCard from '@/components/common/WorkCard.vue'
import FilterBar from '@/components/common/FilterBar.vue'
import SubmitWorkDialog from './SubmitWorkDialog.vue'

const router = useRouter()
const dataStore = useDataStore()
const worksStore = useWorksStore()
const submitVisible = ref(false)
const searching = ref(false)
const imageResults = ref(null)

const filters = computed({
  get: () => worksStore.filters,
  set: (v) => { worksStore.filters = v }
})
const displayWorks = computed(() => imageResults.value || worksStore.filtered)

function goDetail(w) {
  worksStore.addView(w.id)
  router.push(`/plaza/work/${w.id}`)
}

function onSubmitted() {
  ElMessage.success('作品已提交，等待管理员审核')
}

// 以图搜文创：32×32 直方图相似度
async function histogramOf(url) {
  const im = await loadImage(url)
  const c = document.createElement('canvas')
  c.width = 32; c.height = 32
  c.getContext('2d').drawImage(im, 0, 0, 32, 32)
  return rgbHistogram(c.getContext('2d').getImageData(0, 0, 32, 32).data)
}

async function onSearchImage(file) {
  searching.value = true
  imageResults.value = null
  try {
    const { dataUrl } = await compressImage(file.raw, { maxDim: 256 })
    const target = await histogramOf(dataUrl)
    const scored = []
    for (const w of worksStore.works) {
      try {
        const h = await histogramOf(img(w.cover))
        scored.push({ w, d: histDistance(target, h) })
      } catch { /* 封面缺失跳过 */ }
    }
    scored.sort((a, b) => a.d - b.d)
    imageResults.value = scored.slice(0, 6).map(s => s.w)
  } catch {
    ElMessage.error('图片解析失败，换一张试试')
  } finally {
    searching.value = false
  }
}

onMounted(() => dataStore.loadAll())
</script>

<style scoped>
.image-search { display: flex; align-items: center; gap: 0.75rem; flex-wrap: wrap; padding: 0.9rem var(--sp-card); margin-bottom: 1.5rem; }
.is-label { color: var(--ink-secondary); font-size: var(--fs-small); }
.is-hint { color: var(--gold); font-size: var(--fs-small); }
.works-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: var(--gap-grid); }
.float-submit { position: fixed; right: 2rem; bottom: 2rem; z-index: 90; box-shadow: var(--shadow-float); }
@media (max-width: 768px) { .works-grid { grid-template-columns: repeat(2, 1fr); } }
@media (max-width: 375px) { .works-grid { grid-template-columns: 1fr; } }
</style>
```

- [ ] **Step 2: 编写 SubmitWorkDialog.vue**

```vue
<template>
  <el-dialog :model-value="modelValue" title="提交作品到共创广场" width="520px"
             @update:model-value="$emit('update:modelValue', $event)" @closed="reset">
    <el-form :model="form" label-position="top">
      <el-form-item label="作品图片" required>
        <el-upload :auto-upload="false" :show-file-list="false" accept="image/*" @change="onFile">
          <div class="upload-box" v-if="!form.cover">📤 点击上传作品图片（自动压缩）</div>
          <img v-else :src="form.cover" class="cover-preview" alt="预览" />
        </el-upload>
      </el-form-item>
      <el-form-item label="作品名称" required>
        <el-input v-model="form.title" maxlength="30" show-word-limit placeholder="给作品起个名字" />
      </el-form-item>
      <el-form-item label="作品类型" required>
        <el-radio-group v-model="form.type">
          <el-radio-button value="AI">AI 星火</el-radio-button>
          <el-radio-button value="手工">指尖薪火</el-radio-button>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="非遗载体">
        <el-select v-model="form.category" placeholder="选择品类" style="width: 100%">
          <el-option v-for="c in ['版画', '剪纸', '夏布', '竹编', '川剧']" :key="c" :label="c" :value="c" />
        </el-select>
      </el-form-item>
      <el-form-item label="主题">
        <el-select v-model="form.theme" placeholder="选择主题" style="width: 100%">
          <el-option v-for="t in ['红梅', '小萝卜头', '江姐', '狱中八条', '黎明信仰']" :key="t" :label="t" :value="t" />
        </el-select>
      </el-form-item>
      <el-form-item label="创作灵感描述">
        <el-input v-model="form.inspiration" type="textarea" :rows="3" maxlength="200" show-word-limit
                  placeholder="讲讲你的创作思路、与红岩故事的联系" />
      </el-form-item>
      <el-form-item required>
        <el-checkbox v-model="agreed">我同意作品仅用于红岩研学教育传播，不用于任何商业用途，并接受平台审核</el-checkbox>
      </el-form-item>
    </el-form>
    <template #footer>
      <button class="btn btn-outline" @click="$emit('update:modelValue', false)">取消</button>
      <button class="btn btn-primary" :disabled="!valid" @click="submit">提交审核</button>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, computed } from 'vue'
import { ElMessage } from 'element-plus'
import { compressImage } from '@/utils/image'
import { useWorksStore } from '@/stores/works'

const props = defineProps({
  modelValue: Boolean,
  preset: { type: Object, default: null }   // 从生成器带入的预填数据 {cover, type, category, theme}
})
const emit = defineEmits(['update:modelValue', 'submitted'])

const worksStore = useWorksStore()
const form = ref({ title: '', type: '手工', category: '', theme: '', inspiration: '', cover: '' })
const agreed = ref(false)
const valid = computed(() => form.value.cover && form.value.title.trim() && agreed.value)

async function onFile(file) {
  try {
    const { dataUrl } = await compressImage(file.raw, { maxDim: 1280, quality: 0.8 })
    form.value.cover = dataUrl
  } catch { ElMessage.error('图片处理失败，换一张试试') }
}

function submit() {
  if (!valid.value) return
  worksStore.submit({ ...form.value, title: form.value.title.trim() })
  ElMessage.success('已提交，等待管理员审核')
  emit('submitted')
  emit('update:modelValue', false)
}

function reset() {
  form.value = { title: '', type: props.preset?.type || '手工', category: props.preset?.category || '', theme: props.preset?.theme || '', inspiration: '', cover: props.preset?.cover || '' }
  agreed.value = false
}
</script>

<style scoped>
.upload-box { border: 1px dashed var(--gold); border-radius: var(--radius-btn); padding: 2rem; text-align: center; color: var(--ink-secondary); cursor: pointer; }
.cover-preview { max-height: 160px; border-radius: var(--radius-btn); }
</style>
```

- [ ] **Step 3: 重写 WorkDetailView.vue（点赞/收藏/研学导出/关联史料/推荐）**

```vue
<template>
  <div class="page-container">
    <div v-if="!work" class="empty">
      <StateViews type="empty" text="这件作品不存在或已下架。" />
      <router-link to="/plaza"><button class="btn btn-outline">返回共创广场</button></router-link>
    </div>
    <template v-else>
      <div class="detail-grid">
        <div class="detail-image linen-card">
          <img :src="img(work.cover)" :alt="work.title" />
        </div>
        <div class="detail-info">
          <h1>{{ work.title }}</h1>
          <div class="tags">
            <span class="badge" :class="{ 'badge-gold': work.type === '传承人', 'badge-red': work.type === 'AI', 'badge-green': work.type === '手工' }">{{ typeLabel }}</span>
            <span v-if="work.category" class="badge badge-gold">{{ work.category }}</span>
            <span v-if="work.theme" class="badge badge-red">{{ work.theme }}</span>
            <span v-if="work.status === 'pending'" class="badge badge-gold">待审核</span>
          </div>
          <p class="work-desc">{{ work.desc || '这件作品还没有文字介绍。' }}</p>
          <div v-if="work.inspiration" class="inspiration linen-card">
            <h3>创作灵感</h3>
            <p>{{ work.inspiration }}</p>
          </div>
          <p class="meta-line">创作者：{{ work.author }} · 浏览 {{ work.view_count }} · 点赞 {{ work.like_count }}</p>
          <div class="actions">
            <button class="btn" :class="liked ? 'btn-primary' : 'btn-outline'" @click="worksStore.toggleLike(work.id)">
              {{ liked ? '👍 已点赞' : '👍 点赞' }}
            </button>
            <button class="btn btn-outline" @click="exportStudy">
              📄 保存研学版图片（自动加水印）
            </button>
          </div>
          <div v-if="story" class="story-link">
            <SourceCite :source="story.source" />
            <router-link :to="storyLink"><button class="btn btn-outline">查看关联红岩史料 →</button></router-link>
          </div>
        </div>
      </div>
      <div class="related">
        <SectionTitle title="同主题作品推荐" />
        <div class="related-grid">
          <WorkCard v-for="w in related" :key="w.id" :work="w" @click="$router.push(`/plaza/work/${w.id}`)" />
        </div>
      </div>
    </template>
  </div>
</template>

<script setup>
import { computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useDataStore } from '@/stores/data'
import { useWorksStore } from '@/stores/works'
import { img } from '@/utils/assets'
import { watermarkImage, downloadDataUrl } from '@/utils/image'
import SectionTitle from '@/components/common/SectionTitle.vue'
import StateViews from '@/components/common/StateViews.vue'
import SourceCite from '@/components/common/SourceCite.vue'
import WorkCard from '@/components/common/WorkCard.vue'

const route = useRoute()
const dataStore = useDataStore()
const worksStore = useWorksStore()

const work = computed(() => {
  const all = [...worksStore.works, ...worksStore.pending]
  return all.find(w => w.id === route.params.id)
})
const liked = computed(() => !!worksStore.liked[route.params.id])
const typeLabel = computed(() => ({ '传承人': '匠心标杆', 'AI': 'AI 星火', '手工': '指尖薪火' })[work.value?.type] || '')

const story = computed(() => {
  if (!work.value?.red_story_id) return null
  const relic = dataStore.relicById(work.value.red_story_id)
  return relic || null
})
const storyLink = computed(() => `/digital-red/relic/${work.value?.red_story_id}`)

const related = computed(() =>
  worksStore.works.filter(w => w.theme === work.value?.theme && w.id !== work.value?.id).slice(0, 4))

async function exportStudy() {
  try {
    const dataUrl = await watermarkImage(img(work.value.cover))
    downloadDataUrl(dataUrl, `${work.value.title}-研学版.png`)
  } catch { ElMessage.error('导出失败，请重试') }
}

onMounted(() => dataStore.loadAll())
</script>

<style scoped>
.empty { text-align: center; padding: 3rem 0; }
.detail-grid { display: grid; grid-template-columns: 5fr 7fr; gap: 2rem; align-items: start; }
.detail-image img { border-radius: var(--radius-card); }
.detail-info h1 { margin-bottom: 0.75rem; }
.tags { display: flex; gap: 0.5rem; flex-wrap: wrap; margin-bottom: 1rem; }
.work-desc { margin-bottom: 1.25rem; }
.inspiration { margin-bottom: 1rem; }
.inspiration h3 { color: var(--red-primary); font-size: var(--fs-h3); margin-bottom: 0.4rem; }
.inspiration p { font-size: var(--fs-small); color: var(--ink-secondary); }
.meta-line { font-size: var(--fs-small); color: var(--ink-secondary); margin-bottom: 1rem; }
.actions { display: flex; gap: 0.75rem; flex-wrap: wrap; margin-bottom: 1.25rem; }
.story-link { display: flex; flex-direction: column; gap: 0.75rem; align-items: flex-start; }
.related-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: var(--gap-grid); }
@media (max-width: 768px) { .detail-grid { grid-template-columns: 1fr; } .related-grid { grid-template-columns: repeat(2, 1fr); } }
@media (max-width: 375px) { .related-grid { grid-template-columns: 1fr; } }
</style>
```

- [ ] **Step 4: 接入生成器提交入口**

`PrintmakerView.vue`：把 Task 12 里占位弹窗替换为：

```vue
<SubmitWorkDialog v-model="openSubmit" :preset="{ cover: result, type: 'AI', category: '版画' }" @submitted="ElMessage.success('已提交共创广场，等待审核')" />
```

（删除原占位 `<el-dialog>`，script 中 `import SubmitWorkDialog from '@/views/plaza/SubmitWorkDialog.vue'`。）

`PapercutView.vue` 完成弹窗 footer 增加：

```vue
<button class="btn btn-primary" @click="openSubmit = true">提交共创广场</button>
```

并追加：

```vue
<SubmitWorkDialog v-model="openSubmit" :preset="{ cover: result, type: '手工', category: '剪纸' }" />
```

（script 中加 `const openSubmit = ref(false)` 与对应 import。）

- [ ] **Step 5: 验证与提交（须先向用户确认）**

访问 `/plaza`：四维筛选、搜索、排序、以图搜文创（上传一张红色系图片应命中红梅/红旗类作品）、点赞持久化（刷新后保留）；`/plaza/work/w01`：详情、点赞、研学导出（带水印 PNG）、关联史料跳转；提交作品 → `/admin` 待审核可见（Task 19 完成审核 UI 前，用 devtools 检查 `localStorage` 中 pending 存在）。截图 `docs/collab/screenshots/T17-共创广场.png`。

```bash
git add web/src/views/plaza web/src/views/intangible/PrintmakerView.vue web/src/views/intangible/PapercutView.vue && git commit -m "feat: 共创广场（筛选/搜图/详情/点赞/提交/研学导出）"
```

### Task 18: 云上研学（VR 漫游 / 打卡地图 / 活动日历）

**Files:**
- Create: `web/src/three/vrScene.js`、重写 `web/src/views/study-tour/StudyTourView.vue`、`VrView.vue`、`MapView.vue`、`ActivitiesView.vue`、下载 `web/src/assets/geo/chongqing.json`

**Interfaces:**
- Consumes: `useDataStore.activities`、`echarts`（Task 9）、`StateViews/SectionTitle`
- Produces: `createVrScene(container, { onPoint }) → { dispose }`（第一人称漫游 + Web Speech 讲解）

- [ ] **Step 1: 下载重庆地图 GeoJSON（标注来源）**

```bash
cd "D:\红岩·非遗数字方舟\web"
curl -L -o src/assets/geo/chongqing.json "https://geo.datav.aliyun.com/areas_v3/bound/500000_full.json"
```

Expected: 文件存在且以 `{` 开头（JSON）。来源已在 `docs/collab/素材授权清单.md` 登记。

- [ ] **Step 2: 编写 three/vrScene.js（白模院坝 + 牢房，第一人称漫游）**

```js
import * as THREE from 'three'

// 渣滓洞院坝示意场景：地面 + 围墙 + 牢房楼 + 放风坝，WASD 移动 + 拖拽视角
export function createVrScene(container) {
  const scene = new THREE.Scene()
  scene.background = new THREE.Color('#1A2B22')
  scene.fog = new THREE.Fog('#1A2B22', 12, 42)

  const camera = new THREE.PerspectiveCamera(70, container.clientWidth / container.clientHeight, 0.1, 100)
  camera.position.set(0, 1.7, 9)

  const renderer = new THREE.WebGLRenderer({ antialias: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  renderer.setSize(container.clientWidth, container.clientHeight)
  container.appendChild(renderer.domElement)

  // 灯光
  scene.add(new THREE.HemisphereLight('#D8CFB8', '#24341F', 1.15))
  const moon = new THREE.DirectionalLight('#C9D8E8', 0.5)
  moon.position.set(-6, 10, 4)
  scene.add(moon)

  // 地面
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(46, 46),
    new THREE.MeshStandardMaterial({ color: '#5A5244', roughness: 1 })
  )
  ground.rotation.x = -Math.PI / 2
  scene.add(ground)

  // 围墙（四面）
  const wallMat = new THREE.MeshStandardMaterial({ color: '#6E6353', roughness: 0.9 })
  const walls = [
    { w: 22, d: 0.6, x: 0, z: -10.5 },
    { w: 22, d: 0.6, x: 0, z: 10.5 },
    { w: 0.6, d: 21, x: -10.5, z: 0 },
    { w: 0.6, d: 21, x: 10.5, z: 0 }
  ]
  walls.forEach(w => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w.w, 3.4, w.d), wallMat)
    m.position.set(w.x, 1.7, w.z)
    scene.add(m)
  })
  // 岗亭
  const post = new THREE.Mesh(new THREE.BoxGeometry(1.4, 3.6, 1.4), wallMat)
  post.position.set(9.2, 1.8, 9.2)
  scene.add(post)

  // 牢房楼（两层简易白模，带铁窗）
  const cellMat = new THREE.MeshStandardMaterial({ color: '#7C705C', roughness: 0.85 })
  const cellBlock = new THREE.Mesh(new THREE.BoxGeometry(14, 6, 4.6), cellMat)
  cellBlock.position.set(-2, 3, -5)
  scene.add(cellBlock)
  // 铁窗竖条
  const barMat = new THREE.MeshStandardMaterial({ color: '#26211A' })
  for (let i = 0; i < 9; i++) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.3, 0.12), barMat)
    bar.position.set(-6.8 + i * 1.2, 2.6, -5 + 2.31)
    scene.add(bar)
  }

  // 放风坝上的石榴树（简形：干 + 冠，致敬白公馆石榴树意象）
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.3, 2.2, 8), new THREE.MeshStandardMaterial({ color: '#4A3522' }))
  trunk.position.set(4.5, 1.1, 2.5)
  scene.add(trunk)
  const crown = new THREE.Mesh(new THREE.SphereGeometry(1.5, 10, 8), new THREE.MeshStandardMaterial({ color: '#2E4A2E' }))
  crown.position.set(4.5, 2.9, 2.5)
  scene.add(crown)

  // 指示牌点位
  const POINTS = [
    { label: '牢房', pos: new THREE.Vector3(-2, 1.6, -3.4) },
    { label: '放风坝', pos: new THREE.Vector3(3.5, 1.4, 3.2) },
    { label: '围墙与岗亭', pos: new THREE.Vector3(9.2, 2.2, 9.2) }
  ]
  const glowMat = new THREE.MeshBasicMaterial({ color: '#C9A05E', transparent: true, opacity: 0.85 })
  POINTS.forEach(p => {
    const marker = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 10), glowMat)
    marker.position.copy(p.pos)
    scene.add(marker)
  })

  // 第一人称控制：WASD 移动（前后按视角方向），拖拽转向，指针锁定可选
  const keys = {}
  let yaw = 0, pitch = 0
  let dragging = false, lastX = 0, lastY = 0
  window.addEventListener('keydown', e => { keys[e.key.toLowerCase()] = true })
  window.addEventListener('keyup', e => { keys[e.key.toLowerCase()] = false })
  renderer.domElement.addEventListener('pointerdown', e => { dragging = true; lastX = e.clientX; lastY = e.clientY })
  window.addEventListener('pointermove', e => {
    if (!dragging) return
    yaw -= (e.clientX - lastX) * 0.0035
    pitch = Math.max(-0.9, Math.min(0.9, pitch - (e.clientY - lastY) * 0.0035))
    lastX = e.clientX; lastY = e.clientY
  })
  window.addEventListener('pointerup', () => { dragging = false })

  const clock = new THREE.Clock()
  let raf = 0
  function animate() {
    const dt = Math.min(clock.getDelta(), 0.05)
    const speed = 3.4 * dt
    const dir = new THREE.Vector3(-Math.sin(yaw), 0, -Math.cos(yaw))
    const strafe = new THREE.Vector3(dir.z, 0, -dir.x)
    const move = new THREE.Vector3()
    if (keys['w']) move.add(dir)
    if (keys['s']) move.sub(dir)
    if (keys['a']) move.sub(strafe)
    if (keys['d']) move.add(strafe)
    if (move.lengthSq() > 0) move.normalize().multiplyScalar(speed)
    camera.position.x = Math.max(-9.5, Math.min(9.5, camera.position.x + move.x))
    camera.position.z = Math.max(-9.5, Math.min(9.5, camera.position.z + move.z))
    camera.rotation.order = 'YXZ'
    camera.rotation.y = yaw
    camera.rotation.x = pitch
    renderer.render(scene, camera)
    raf = requestAnimationFrame(animate)
  }
  animate()

  const onResize = () => {
    camera.aspect = container.clientWidth / container.clientHeight
    camera.updateProjectionMatrix()
    renderer.setSize(container.clientWidth, container.clientHeight)
  }
  window.addEventListener('resize', onResize)

  return {
    points: POINTS,
    dispose() {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', onResize)
      renderer.dispose()
      renderer.domElement.remove()
    }
  }
}
```

- [ ] **Step 3: 重写 VrView.vue（含语音讲解）**

```vue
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
```

- [ ] **Step 4: 重写 MapView.vue（ECharts 地图，联动活动日历）**

```vue
<template>
  <div class="page-container">
    <SectionTitle title="非遗 + 红色打卡地图" subtitle="点开点位看地址与简介，支持研学活动联动高亮" />
    <div class="map-stage linen-card">
      <div ref="mapRef" class="map-canvas"></div>
    </div>
    <el-dialog v-model="dialogVisible" :title="selected?.name || ''" width="480px">
      <template v-if="selected">
        <p class="point-desc">{{ selected.desc }}</p>
        <p class="point-addr">📍 {{ selected.address }}</p>
        <p class="point-tip">打开地图 App 搜索「{{ selected.name }}」即可导航前往</p>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { onMounted, onBeforeUnmount, ref, shallowRef } from 'vue'
import { useRoute } from 'vue-router'
import { useDataStore } from '@/stores/data'
import echarts from '@/utils/echarts'
import chongqingGeo from '@/assets/geo/chongqing.json'
import SectionTitle from '@/components/common/SectionTitle.vue'

const route = useRoute()
const dataStore = useDataStore()
const mapRef = ref(null)
const dialogVisible = ref(false)
const selected = ref(null)
const chart = shallowRef(null)

// 打卡点位（与 activities.json 的 point 字段同源，另加独立遗址点）
const SITES = [
  { name: '渣滓洞监狱旧址', lng: 106.4345, lat: 29.5630, address: '重庆市沙坪坝区歌乐山', desc: '全国重点文物保护单位，红岩精神重要载体。' },
  { name: '白公馆监狱旧址', lng: 106.4290, lat: 29.5585, address: '重庆市沙坪坝区歌乐山', desc: '小萝卜头一家曾被囚禁于此。' },
  { name: '红岩革命纪念馆', lng: 106.4990, lat: 29.5530, address: '重庆市渝中区红岩村', desc: '中共中央南方局暨八路军驻重庆办事处旧址所在地。' },
  { name: '綦江农民版画院', lng: 106.6510, lat: 29.0280, address: '重庆市綦江区', desc: '市级非遗綦江农民版画的传承展示基地。' },
  { name: '荣昌夏布小镇', lng: 105.5944, lat: 29.4047, address: '重庆市荣昌区', desc: '国家级非遗荣昌夏布织造技艺的展示与体验地。' },
  { name: '重庆市川剧院', lng: 106.5510, lat: 29.5635, address: '重庆市渝中区', desc: '国家级非遗川剧的演出与传承基地。' }
]

onMounted(async () => {
  await dataStore.loadAll()
  chart.value = echarts.init(mapRef.value)
  echarts.registerMap('chongqing', chongqingGeo)

  const activityPoints = dataStore.activities.map(a => ({
    name: a.point?.name || a.title, value: [a.point?.lng || 106.5, a.point?.lat || 29.5],
    address: a.address, desc: a.desc, highlight: true
  }))
  const sitePoints = SITES.map(s => ({ name: s.name, value: [s.lng, s.lat], address: s.address, desc: s.desc, highlight: false }))

  chart.value.setOption({
    tooltip: { formatter: p => p.name },
    geo: {
      map: 'chongqing', roam: true, itemStyle: { areaColor: '#F0E6D0', borderColor: '#8B0000' },
      emphasis: { itemStyle: { areaColor: '#E4D3B0' }, label: { show: false } }
    },
    series: [{
      type: 'scatter', coordinateSystem: 'geo',
      data: [...activityPoints, ...sitePoints],
      symbolSize: 16,
      itemStyle: { color: (p) => (p.data && p.data.highlight) ? '#C9A05E' : '#8B0000', shadowBlur: 8, shadowColor: 'rgba(139,0,0,0.4)' },
      label: { show: true, formatter: '{b}', position: 'right', color: '#2B2118', fontSize: 11 }
    }]
  })

  chart.value.on('click', (params) => {
    if (params.componentType === 'series') {
      selected.value = params.data
      dialogVisible.value = true
    }
  })

  // 活动日历联动：?point=名称 → 高亮并弹出
  const target = route.query.point
  if (target) {
    const p = activityPoints.find(x => x.name === target)
    if (p) { selected.value = p; dialogVisible.value = true }
  }
})

onBeforeUnmount(() => chart.value && chart.value.dispose())
</script>

<style scoped>
.map-stage { padding: 0.5rem; }
.map-canvas { height: 560px; }
.point-desc { margin-bottom: 0.5rem; }
.point-addr { color: var(--ink-secondary); font-size: var(--fs-small); }
.point-tip { color: var(--gold); font-size: var(--fs-small); margin-top: 0.5rem; }
@media (max-width: 768px) { .map-canvas { height: 400px; } }
</style>
```

- [ ] **Step 5: 重写 ActivitiesView.vue 与 StudyTourView.vue**

`ActivitiesView.vue`：

```vue
<template>
  <div class="page-container">
    <SectionTitle title="研学活动日历" subtitle="线上学习 + 线下行走，把方舟开进真实课堂" />
    <StateViews v-if="dataStore.loading" type="loading" />
    <StateViews v-else-if="dataStore.error" type="error" :text="dataStore.error" @retry="dataStore.loadAll()" />
    <div v-else class="activity-list">
      <div v-for="a in dataStore.activities" :key="a.id" class="activity-card linen-card">
        <div class="activity-cover"><img :src="img(a.cover)" :alt="a.title" loading="lazy" /></div>
        <div class="activity-body">
          <div class="activity-head">
            <h3>{{ a.title }}</h3>
            <span class="badge" :class="{ 'badge-green': a.status === '报名中', 'badge-gold': a.status === '即将开始', 'badge-red': a.status === '已结束' }">{{ a.status }}</span>
          </div>
          <p class="activity-meta">🕐 {{ a.time }} · 📍 {{ a.address }}</p>
          <p class="activity-desc">{{ a.desc }}</p>
          <div class="activity-actions">
            <router-link :to="{ path: '/study-tour/map', query: { point: a.point?.name } }">
              <button class="btn btn-outline">在地图查看点位</button>
            </router-link>
            <button v-if="a.status === '报名中'" class="btn btn-primary" @click="signup(a)">我要报名</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { useDataStore } from '@/stores/data'
import { img } from '@/utils/assets'
import SectionTitle from '@/components/common/SectionTitle.vue'
import StateViews from '@/components/common/StateViews.vue'

const dataStore = useDataStore()
function signup(a) { ElMessage.success(`已为你登记「${a.title}」，请留意活动通知`) }
onMounted(() => dataStore.loadAll())
</script>

<style scoped>
.activity-list { display: grid; grid-template-columns: 1fr 1fr; gap: var(--gap-grid); }
.activity-card { display: grid; grid-template-columns: 220px 1fr; gap: 1rem; }
.activity-cover img { aspect-ratio: 4 / 3; object-fit: cover; border-radius: 6px; }
.activity-head { display: flex; justify-content: space-between; align-items: center; gap: 0.5rem; margin-bottom: 0.4rem; }
.activity-head h3 { color: var(--ink); font-size: var(--fs-h3); }
.activity-meta { font-size: var(--fs-small); color: var(--ink-secondary); margin-bottom: 0.4rem; }
.activity-desc { font-size: var(--fs-small); color: var(--ink-secondary); margin-bottom: 0.75rem; }
.activity-actions { display: flex; gap: 0.5rem; }
@media (max-width: 768px) { .activity-list { grid-template-columns: 1fr; } .activity-card { grid-template-columns: 1fr; } }
</style>
```

`StudyTourView.vue`（云上研学落地页）：

```vue
<template>
  <div class="page-container">
    <SectionTitle title="云上研学｜行走的课堂" subtitle="从线上漫游到线下打卡，一条完整的研学路径" />
    <div class="tour-grid">
      <router-link v-for="e in entries" :key="e.path" :to="e.path" class="tour-card linen-card">
        <div class="tour-icon">{{ e.icon }}</div>
        <h3>{{ e.title }}</h3>
        <p>{{ e.desc }}</p>
      </router-link>
    </div>
  </div>
</template>

<script setup>
import SectionTitle from '@/components/common/SectionTitle.vue'
const entries = [
  { path: '/study-tour/vr', icon: '🥽', title: '渣滓洞 VR 漫游', desc: '第一人称走进院坝与牢房，配语音讲解' },
  { path: '/study-tour/map', icon: '🗺️', title: '非遗 + 红色打卡地图', desc: '红色遗址与非遗点位一图尽览' },
  { path: '/study-tour/activities', icon: '📅', title: '研学活动日历', desc: '报名中 / 即将开始 / 已结束一目了然' }
]
</script>

<style scoped>
.tour-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: var(--gap-grid); }
.tour-card { text-align: center; transition: transform var(--dur-mid) var(--ease-out), box-shadow var(--dur-mid) var(--ease-out); }
.tour-card:hover { transform: translateY(-4px); box-shadow: var(--shadow-float); }
.tour-icon { font-size: 2.2rem; margin-bottom: 0.5rem; }
.tour-card h3 { margin-bottom: 0.4rem; }
.tour-card p { font-size: var(--fs-small); color: var(--ink-secondary); }
@media (max-width: 768px) { .tour-grid { grid-template-columns: 1fr; } }
</style>
```

- [ ] **Step 6: 验证与提交（须先向用户确认）**

访问 `/study-tour/vr`（WASD 移动、拖拽视角、讲解按钮）、`/study-tour/map`（地图渲染、点位点击弹窗、`?point=渣滓洞监狱旧址` 联动）、`/study-tour/activities`（三态标签、报名提示、跳转地图联动）。截图 `docs/collab/screenshots/T18-云上研学.png`。

```bash
git add web/src/three/vrScene.js web/src/views/study-tour web/src/assets/geo && git commit -m "feat: 云上研学（VR 漫游/打卡地图/活动日历）"
```

### Task 19: 档案资讯库 + 后台审核

**Files:**
- Create: 重写 `web/src/views/archive/ArchiveView.vue`、`ArticleDetailView.vue`、`web/src/views/admin/AdminView.vue`

**Interfaces:**
- Consumes: `useDataStore.articles`、`useWorksStore`（pending/auditLog/approve/reject）、`SourceCite/StateViews/SectionTitle`
- Produces: `/admin` 演示口令登录（口令 `hongyan2026`，登录态 sessionStorage `hongyan-admin`）

- [ ] **Step 1: 重写 ArchiveView.vue（时间线）**

```vue
<template>
  <div class="page-container">
    <SectionTitle title="红岩档案资讯库" subtitle="权威资讯时间线归档——每条标注发布机构与原文链接" />
    <div class="category-chips">
      <button v-for="c in CATEGORIES" :key="c" class="btn" :class="{ 'btn-primary': c === category, 'btn-outline': c !== category }" @click="category = c">{{ c }}</button>
    </div>
    <StateViews v-if="dataStore.loading" type="loading" />
    <StateViews v-else-if="dataStore.error" type="error" :text="dataStore.error" @retry="dataStore.loadAll()" />
    <div v-else class="timeline">
      <div v-for="a in filtered" :key="a.id" class="timeline-item">
        <div class="timeline-dot"></div>
        <router-link :to="`/archive/article/${a.id}`" class="timeline-card linen-card">
          <div class="article-head">
            <span class="badge badge-red">{{ a.category }}</span>
            <span class="article-date">{{ a.publish_time }}</span>
          </div>
          <h3>{{ a.title }}</h3>
          <p class="article-desc">{{ a.content }}</p>
          <p class="article-source">发布机构：{{ a.source }}</p>
        </router-link>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useDataStore } from '@/stores/data'
import SectionTitle from '@/components/common/SectionTitle.vue'
import StateViews from '@/components/common/StateViews.vue'

const CATEGORIES = ['全部', '文物数字化动态', '非遗展览', '红色研学政策', '红岩研究资讯']
const dataStore = useDataStore()
const category = ref('全部')
const filtered = computed(() =>
  category.value === '全部'
    ? dataStore.articles
    : dataStore.articles.filter(a => a.category === category.value))
onMounted(() => dataStore.loadAll())
</script>

<style scoped>
.category-chips { display: flex; gap: 0.5rem; flex-wrap: wrap; justify-content: center; margin-bottom: 2rem; }
.timeline { position: relative; padding-left: 1.5rem; }
.timeline::before { content: ''; position: absolute; left: 5px; top: 8px; bottom: 8px; width: 2px; background: linear-gradient(var(--red-primary), var(--gold)); }
.timeline-item { position: relative; margin-bottom: 1.25rem; }
.timeline-dot { position: absolute; left: -1.5rem; top: 1.4rem; width: 12px; height: 12px; border-radius: 50%; background: var(--red-primary); border: 2px solid var(--linen-bg); }
.timeline-card { display: block; }
.article-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.4rem; }
.article-date { font-size: var(--fs-tiny); color: var(--ink-secondary); }
.timeline-card h3 { color: var(--ink); margin-bottom: 0.35rem; font-size: var(--fs-h3); }
.article-desc { font-size: var(--fs-small); color: var(--ink-secondary); display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.article-source { font-size: var(--fs-tiny); color: var(--gold); margin-top: 0.4rem; }
</style>
```

- [ ] **Step 2: 重写 ArticleDetailView.vue**

```vue
<template>
  <div class="page-container">
    <div v-if="!article" class="empty">
      <StateViews type="empty" text="这篇资讯不存在。" />
      <router-link to="/archive"><button class="btn btn-outline">返回资讯库</button></router-link>
    </div>
    <article v-else class="article linen-card">
      <div class="article-head">
        <span class="badge badge-red">{{ article.category }}</span>
        <span class="article-date">{{ article.publish_time }}</span>
      </div>
      <h1>{{ article.title }}</h1>
      <p class="article-content">{{ article.content }}</p>
      <SourceCite :source="{ title: article.source, url: article.url }" />
      <p class="article-tip">本站收录的资讯仅作研学参考，请以发布机构原文为准。</p>
    </article>
  </div>
</template>

<script setup>
import { computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useDataStore } from '@/stores/data'
import SourceCite from '@/components/common/SourceCite.vue'
import StateViews from '@/components/common/StateViews.vue'

const route = useRoute()
const dataStore = useDataStore()
const article = computed(() => dataStore.articleById(route.params.id))
onMounted(() => dataStore.loadAll())
</script>

<style scoped>
.empty { text-align: center; padding: 3rem 0; }
.article { max-width: 800px; margin: 0 auto; }
.article-head { display: flex; justify-content: space-between; margin-bottom: 0.75rem; }
.article-date { font-size: var(--fs-tiny); color: var(--ink-secondary); }
.article h1 { margin-bottom: 1rem; }
.article-content { margin-bottom: 1.25rem; line-height: 2; }
.article-tip { font-size: var(--fs-tiny); color: var(--ink-secondary); margin-top: 0.5rem; }
</style>
```

- [ ] **Step 3: 重写 AdminView.vue（审核后台）**

```vue
<template>
  <div class="page-container">
    <SectionTitle title="后台审核（演示）" subtitle="审核用户提交的作品，驳回须填写理由" />
    <!-- 口令登录 -->
    <div v-if="!authed" class="login-box linen-card">
      <el-input v-model="pwd" type="password" placeholder="请输入演示口令" show-password @keyup.enter="login" />
      <button class="btn btn-primary" @click="login">进入后台</button>
      <p class="login-tip">演示口令：hongyan2026（仅毕设演示用途）</p>
    </div>
    <template v-else>
      <el-tabs v-model="tab">
        <el-tab-pane :label="`待审核（${worksStore.pendingCount}）`" name="pending">
          <StateViews v-if="!worksStore.pending.length" type="empty" text="没有待审核的作品。" />
          <div v-else class="audit-list">
            <div v-for="w in worksStore.pending" :key="w.id" class="audit-card linen-card">
              <img :src="w.cover" :alt="w.title" class="audit-cover" />
              <div class="audit-body">
                <h3>{{ w.title }}</h3>
                <p class="audit-meta">{{ typeLabel(w.type) }} · {{ w.category || '未标注品类' }} · {{ w.theme || '未标注主题' }} · {{ w.author }}</p>
                <p class="audit-desc">{{ w.inspiration || w.desc || '（无灵感描述）' }}</p>
                <div class="audit-actions">
                  <button class="btn btn-primary" @click="approve(w)">通过</button>
                  <button class="btn btn-outline" @click="openReject(w)">驳回</button>
                </div>
              </div>
            </div>
          </div>
        </el-tab-pane>
        <el-tab-pane label="审核记录" name="log">
          <el-table :data="worksStore.auditLog" empty-text="暂无审核记录">
            <el-table-column prop="workId" label="作品 ID" width="140" />
            <el-table-column label="结果" width="100">
              <template #default="{ row }">
                <span class="badge" :class="row.result === 'approved' ? 'badge-green' : 'badge-red'">{{ row.result === 'approved' ? '通过' : '驳回' }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="reason" label="驳回理由" />
            <el-table-column label="时间" width="180">
              <template #default="{ row }">{{ new Date(row.time).toLocaleString('zh-CN') }}</template>
            </el-table-column>
          </el-table>
        </el-tab-pane>
      </el-tabs>
    </template>

    <el-dialog v-model="rejectVisible" title="驳回作品" width="440px">
      <el-input v-model="rejectReason" type="textarea" :rows="3" placeholder="请填写驳回理由（如：题材与红岩主题无关）" />
      <template #footer>
        <button class="btn btn-outline" @click="rejectVisible = false">取消</button>
        <button class="btn btn-primary" :disabled="!rejectReason.trim()" @click="confirmReject">确认驳回</button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import { useWorksStore } from '@/stores/works'
import SectionTitle from '@/components/common/SectionTitle.vue'
import StateViews from '@/components/common/StateViews.vue'

const DEMO_PASSWORD = 'hongyan2026'
const worksStore = useWorksStore()
const authed = ref(sessionStorage.getItem('hongyan-admin') === '1')
const pwd = ref('')
const tab = ref('pending')
const rejectVisible = ref(false)
const rejectReason = ref('')
const rejectTarget = ref(null)

const typeLabel = (t) => ({ '传承人': '匠心标杆', 'AI': 'AI 星火', '手工': '指尖薪火' })[t] || t

function login() {
  if (pwd.value === DEMO_PASSWORD) {
    sessionStorage.setItem('hongyan-admin', '1')
    authed.value = true
  } else {
    ElMessage.error('口令不对')
  }
}

function approve(w) {
  worksStore.approve(w.id)
  ElMessage.success(`「${w.title}」已通过审核，进入广场展示`)
}

function openReject(w) { rejectTarget.value = w; rejectReason.value = ''; rejectVisible.value = true }
function confirmReject() {
  worksStore.reject(rejectTarget.value.id, rejectReason.value.trim())
  rejectVisible.value = false
  ElMessage.success('已驳回并记录理由')
}
</script>

<style scoped>
.login-box { max-width: 360px; margin: 2rem auto; display: flex; flex-direction: column; gap: 1rem; }
.login-tip { font-size: var(--fs-tiny); color: var(--ink-secondary); text-align: center; }
.audit-list { display: flex; flex-direction: column; gap: 1rem; }
.audit-card { display: grid; grid-template-columns: 160px 1fr; gap: 1rem; }
.audit-cover { width: 160px; border-radius: 6px; aspect-ratio: 4 / 3; object-fit: cover; }
.audit-body h3 { color: var(--ink); margin-bottom: 0.3rem; font-size: var(--fs-h3); }
.audit-meta { font-size: var(--fs-tiny); color: var(--gold); margin-bottom: 0.4rem; }
.audit-desc { font-size: var(--fs-small); color: var(--ink-secondary); margin-bottom: 0.75rem; }
.audit-actions { display: flex; gap: 0.5rem; }
@media (max-width: 768px) { .audit-card { grid-template-columns: 1fr; } .audit-cover { width: 100%; } }
</style>
```

- [ ] **Step 4: 验证与提交（须先向用户确认）**

访问 `/archive`（分类筛选、时间线、详情溯源）、`/admin`（口令登录；先在 `/plaza` 提交一件作品 → 待审核可见 → 通过 → 广场出现 → 再提交一件 → 驳回 → 审核记录含理由）。截图 `docs/collab/screenshots/T19-资讯与后台.png`。

```bash
git add web/src/views/archive web/src/views/admin && git commit -m "feat: 资讯库与后台审核（口令登录/通过/驳回）"
```

### Task 20: 质量收尾与部署

**Files:**
- Create: `docs/deploy.md`；Modify: `README.md`（补充部署章节）、`docs/collab/人机协同节点记录.md`（核对 ≥12 节点）、`docs/collab/设计说明素材.md`（补齐三档截图索引）

**Interfaces:**
- Consumes: 全部既有任务产物
- Produces: 可部署构建产物 `web/dist`；部署文档（Nginx 方案 + Vercel 备选）

- [ ] **Step 1: 全路由三态与三档宽度走查**

```bash
cd "D:\红岩·非遗数字方舟\web" && npm run dev
```

用 Chrome DevTools 逐路由走查（清单见下），每页在 375 / 768 / 1440 三档各截图一张，命名 `docs/collab/screenshots/T20-<路由名>-<宽度>.png`：

| 路由 | 检查点 |
| --- | --- |
| `/` | 看板、入口、轮播；375 单列 |
| `/digital-red`、`/digital-red/relic/r01` | 三态组件、来源组件 |
| `/digital-red/manuscript` | 3D 渲染、点击弹窗、触屏旋转 |
| `/digital-red/photo-restore` | 内置样例、对比滑杆 |
| `/intangible`、`/intangible/i03`、`/intangible/papercut`、`/intangible/print`、`/intangible/crafts` | 目录/详情/剪纸/版画/文创 |
| `/ai-dream`、`/ai-dream/xiaolubu`、`/ai-dream/qa`、`/ai-dream/avatar`、`/ai-dream/poem` | 对话降级角标、来源展示、写诗保存 |
| `/plaza`、`/plaza/work/w01` | 筛选、搜图、点赞、研学导出 |
| `/study-tour`、`/study-tour/vr`、`/study-tour/map`、`/study-tour/activities` | VR、地图联动 |
| `/archive`、`/archive/article/ar01`、`/admin`、`/xyz` | 资讯、审核、404 |

同时核对：控制台 0 报错（F12 Console 截图 `docs/collab/screenshots/T20-控制台无报错.png`）；每页空数据/断网态至少抽查 2 页（DevTools Network → Offline 后刷新，应显示失败态与重试按钮）。

- [ ] **Step 2: 性能优化核对**

1. 确认所有 `<img>` 均带 `loading="lazy"`（已有组件均带）；
2. 路由懒加载已启用（router 全部 `import()`）；
3. 执行构建并查看产物体积：

```bash
cd "D:\红岩·非遗数字方舟\web" && npm run build
```

Expected: 构建成功；`three` 相关 chunk 独立分包（大于 500KB 时在 `vite.config.js` 增加：

```js
build: { rollupOptions: { output: { manualChunks: { three: ['three', 'three/examples/jsm/controls/OrbitControls.js'], echarts: ['echarts/core', 'echarts/charts', 'echarts/components', 'echarts/renderers'], vendor: ['vue', 'vue-router', 'pinia', 'element-plus'] } } } }
```

）

4. 性能检测（需 Chrome）。先启动预览服务，另开终端执行：

```bash
cd "D:\红岩·非遗数字方舟\web" && npm run preview   # http://localhost:4173
npx lighthouse http://localhost:4173 --view --only-categories=performance,accessibility --chrome-flags="--headless"
```

Expected: Performance ≥ 90、Accessibility ≥ 90、LCP < 2.5s。截图改前/改后存档 `docs/collab/screenshots/T20-lighthouse.png`。不达标项：优先压缩 hero 图、延迟 Three.js 场景初始化（仅进入对应页时加载，已是路由懒加载）、检查字体子集体积（>800KB 时扩大 pyftsubset 字符集裁剪或降级系统宋体）。

- [ ] **Step 3: 编写 docs/deploy.md**

```markdown
# 部署文档

## 方案一：云服务器 + Nginx（推荐，国内访问稳定）

1. 服务器安装 Node 18+ 与 Nginx；
2. 上传 `web/dist/` 与 `server/` 至服务器（如 `/var/www/hongyan-ark/`）；
3. 服务端安装依赖并配置环境变量：

```bash
cd /var/www/hongyan-ark/server
npm install
cp .env.example .env   # 填入 PROVIDER 与 API Key
```

4. 用 pm2 常驻代理：

```bash
npm i -g pm2
pm2 start index.js --name hongyan-ark-proxy
```

5. Nginx 配置（`/etc/nginx/conf.d/hongyan-ark.conf`）：

```nginx
server {
  listen 80;
  server_name your-domain.com;

  root /var/www/hongyan-ark/web/dist;
  index index.html;

  location /api/ {
    proxy_pass http://127.0.0.1:3000;
    proxy_set_header Host $host;
  }

  location / {
    try_files $uri $uri/ /index.html;
  }
}
```

6. `nginx -s reload` 后访问域名验收（手机 + 电脑各一遍，控制台无报错截图存档）。

## 方案二：Vercel（备选）

将仓库推至 GitHub → Vercel 导入：前端根目录 `web`、构建命令 `npm run build`、输出 `dist`；把 `server/` 的四个路由改写为 `web/api/*.js` serverless 函数后随仓库部署（健康检查同上）。国内访问需自行评估可达性。

## 上线验收清单

- [ ] 域名可访问，https 正常
- [ ] `/api/health` 返回 `{"ok":true,"mode":"remote"}`（或 mock，前端自动模拟模式）
- [ ] 手机与电脑各走一遍核心链路（首页 → 对话 → 广场 → 提交）
- [ ] 线上页面截图 + 部署过程截图存档 `docs/collab/screenshots/`
```

- [ ] **Step 4: 毕业设计文档工作稿核对**

1. `docs/collab/人机协同节点记录.md`：核对节点总数 ≥ 12（各任务的验证截图即留痕），补齐每个节点的偏差类型（A 理解偏差 / B 能力边界 / C 信息缺失 / D 判断分歧 / E 连锁故障）与指令原文；
2. `docs/collab/设计说明素材.md`：补齐风格板（tokens.css 色板表）、线框图（各页截图）、「否掉的方案」≥1（如：Element Plus 默认风格初版 vs 定制后的对比）、「AI 失败/偏离记录」≥3（开发过程中遇到的真实偏差，如实记录）；
3. README 补充 `docs/deploy.md` 链接。

- [ ] **Step 5: 最终全量回归**

```bash
cd "D:\红岩·非遗数字方舟\web" && npm run test && npm run build
cd "D:\红岩·非遗数字方舟\server" && npm install && node -e "import('./index.js').then(()=>setTimeout(()=>process.exit(0),800))"
```

Expected: 全部单测 PASS；前端构建成功；代理启动日志正常输出后自动退出。

- [ ] **Step 6: 提交（须先向用户确认）**

```bash
git add -A && git commit -m "docs: 部署文档与毕业设计工作稿收尾"
```

---

## 附：任务依赖关系

```
Task 1 → Task 2 → Task 3 → Task 4 → Task 5
                                      ↓
                      Task 6（数据） → Task 7（utils）→ Task 8（stores）
                            ↓              ↓              ↓
                     Task 9 首页 ←────────┴──────────────┘
                     Task 10 数字红岩 → Task 11 全息手稿
                     Task 12 Canvas 管线（版画/修复）
                     Task 13 非遗匠心（依赖 Task 12 的版画页）
                     Task 14 AI 适配层（依赖 Task 7）
                     Task 15 AI 造梦（依赖 Task 14）
                     Task 16 代理服务（与 14/15 并行可做）
                     Task 17 共创广场（依赖 Task 12 的 image.js）
                     Task 18 云上研学（依赖 Task 9 的 echarts.js）
                     Task 19 资讯 + 后台（依赖 Task 8、Task 17 的提交流）
                     Task 20 收尾（依赖全部）
```

可并行对：{10, 12, 14} 组、{13, 15, 16} 组、{17, 18, 19} 组。





