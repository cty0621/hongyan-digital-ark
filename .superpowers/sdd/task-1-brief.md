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

