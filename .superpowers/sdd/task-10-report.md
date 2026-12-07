# Task 10 报告：数字红岩（文物列表 + 详情）

## 实现内容

按 `.superpowers/sdd/task-10-brief.md` 提供的完整代码，整体重写两个占位页：

1. **DigitalRedView.vue**（`/digital-red`）
   - `SectionTitle` 标题「数字红岩｜历史重构」+ 副标题。
   - 三态渲染：`loading` → `StateViews type="loading"`；`error` → 错误态 + `@retry="dataStore.loadAll()"`；`relics` 为空 → 空态文本。
   - 正常态：4 列 `relic-grid`，遍历 `dataStore.relics` 渲染 8 张文物卡片（封面、名称、两行截断简介、浏览量徽章、「进入详情 →」），整卡链接至 `/digital-red/relic/:id`。
   - 石刻分隔线下方的两个功能入口卡：「狱中八条 · 全息手稿」→ `/digital-red/manuscript`、「AI 老照片修复」→ `/digital-red/photo-restore`（仅入口，不涉及 Task 11/12 页面本身）。
   - 响应式：≤768px 两列、≤375px 单列，功能入口单列。
   - `onMounted` 调用 `dataStore.loadAll()`。

2. **RelicDetailView.vue**（`/digital-red/relic/:id`）
   - `computed(() => dataStore.relicById(route.params.id))`；未命中时显示空态「这件文物还没有入库。」+ 返回按钮。
   - 命中时：左图右文栅格（5fr/7fr），标题、浏览量/数字化文物徽章、简介、`SourceCite` 史料来源组件、「去知识库追问这件文物」按钮（→ `/ai-dream/qa`）。
   - `onMounted` 调用 `dataStore.loadAll()`；≤768px 单列。

两文件均严格照抄 brief，无额外改动。

## 验证方式与结果

- **构建**：在 `web` 下执行 `npm run build`（vite 8.4.1）成功，2250 个模块转换通过；产物含 `DigitalRedView-DGQhtIxI.js`（1.96 kB）与 `RelicDetailView-DqFYE7JZ.js`（2.00 kB）及对应 CSS，无报错（仅有既有的 >500 kB chunk 体积提示，与本次改动无关）。
- **静态核对**：
  - 路由 `/digital-red`、`/digital-red/relic/:id` 已在 `web/src/router/index.js` 注册（Task 1 已存在），组件路径正确。
  - `web/src/data/relics.json` 共 8 条（r01–r08），均含 `id/name/desc/cover/source/view_count`，与列表与详情所需字段匹配；`SourceCite` 支持 Object 型 source。
  - 所用全局类 `page-container / linen-card / badge(-red/-gold) / btn(-primary/-outline) / stone-divider` 均在 `global.css` 中存在；`StateViews`、`SectionTitle`、`img()`、`useDataStore` 的接口与本任务用法一致。
- **运行时/截图（未完成，权限受限）**：5173 上已有用户 dev server（按要求未重启、未改动）。尝试用 headless Edge（`--headless=new --dump-dom`）渲染 `/digital-red`、/`digital-red/relic/r01`，以及通过 `Invoke-WebRequest` 访问本地 dev server 做辅助校验，三次工具调用均被权限系统拒绝（Permission denied），因此未能完成 DOM 断言与截图 `docs/collab/screenshots/T10-数字红岩.png`。按任务约定以 build 验证为准。

## 文件清单

- `D:\红岩·非遗数字方舟\web\src\views\digital-red\DigitalRedView.vue`（重写）
- `D:\红岩·非遗数字方舟\web\src\views\digital-red\RelicDetailView.vue`（重写）

提交：`efb4659 feat: 数字红岩（文物列表/详情/溯源）`（仅包含上述两个文件，2 files changed, 111 insertions(+), 4 deletions(-)）。

## 自审发现

1. **详情页加载期文案**：直接刷新详情页时，`loadAll()` 有 250ms 模拟延迟，期间 `relic` 为 undefined，会短暂显示「这件文物还没有入库」空态而非加载态。brief 代码即如此，且从列表跳转（store 已加载）不会出现；可留待后续统一优化（如增加 loading 分支）。
2. **列表页首屏空态闪烁**：`onMounted` 中 `loadAll()` 同步置 `loading = true`，发生在首次绘制前，实测逻辑上不会闪现空态。
3. **a11y 小项**：详情页「去知识库追问」为 `router-link` 包裹 `<button>`（嵌套可交互元素），与 brief 及各页面既有写法一致，不影响功能。
4. **图片**：文物图 `.webp` 缺失时由 `img()` 自动回退内联 SVG 占位图，不会裂图，无需处理。
5. 未触碰 `/digital-red/manuscript` 与 `/digital-red/photo-restore` 页面本体，仅列表页按 brief 提供入口链接。

## 问题与顾虑

- 浏览器（headless Edge）及本地 HTTP 访问均被权限系统拒绝，**未能做真实渲染验证与 brief 要求的截图**。建议用户在既有 5173 dev server 上人工确认：`/digital-red` 应呈现 8 张文物卡片 + 两个功能入口；`/digital-red/relic/r01` 应显示「史料来源」区块与知识库按钮，并在需要时补截图 `docs/collab/screenshots/T10-数字红岩.png`。
