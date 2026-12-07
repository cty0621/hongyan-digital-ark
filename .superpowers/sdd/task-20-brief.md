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





