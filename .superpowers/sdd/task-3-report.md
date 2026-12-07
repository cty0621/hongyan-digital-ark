# Task 3 报告：路由与全局布局骨架

## 状态

DONE_WITH_CONCERNS（实现与验证全部完成；仅存在低风险遗留说明，见文末）

- Commit：`ae1d5ab feat: 路由骨架与全局布局（导航/页脚/404）`
- 分支：master（本地，未推送）
- 变更：28 files changed, 318 insertions(+), 14 deletions(-)（2 改 + 26 新建）

## 实现内容

1. `web/src/router/index.js`：整体重写为完整路由表（24 条命名路由 + 通配 404），并导出 `NAV_ITEMS` 两级导航数据供 SiteHeader 复用；`scrollBehavior` 回顶。
2. `web/src/App.vue`：改为全局布局壳（SiteHeader + `<router-view>` 带 fade 过渡 + SiteFooter，flex 撑满视口）。
3. `web/src/components/layout/SiteHeader.vue`：品牌区、桌面两级悬停下拉导航、主栏目高亮、移动端汉堡 + `el-drawer` 抽屉导航。**在 brief 代码基础上为 el-drawer 增加 `append-to-body`**（见自审第 2 条）。
4. `web/src/components/layout/SiteFooter.vue`：口号、快捷链接、版权与史料来源声明。
5. `web/src/views/NotFoundView.vue`：404 页（含返回首页按钮）。
6. `web/src/views/` 下 23 个页面占位文件（24 个 .vue 合计，含 NotFound），统一模板 `<h1>栏目｜页面</h1><p>建设中……</p>`，各页仅替换标题文案，供后续任务直接重写。

## 验证方式与结果

### 1. 构建

`cd web && npm run build`：**成功**，1640 modules transformed，built in 405ms；24 个视图各自产出独立懒加载 chunk。仅有主 chunk 1,031 kB 超过 500 kB 的提示（Element Plus/ECharts/Three 全量注册所致，非本任务引入，不影响构建）。

### 2. dev 启动

`npm run dev`：Vite v8.4.1 ready in 232ms，日志无报错/警告；验证后已停止服务。

### 3. 路由可达性（curl）

对 25 个 URL（24 条路由 + `/xyz`）逐一检查，**全部返回 200**；另外请求 `App.vue`、`router/index.js`、两个 layout 组件、`NotFoundView.vue` 的 Vite 编译产物，**全部 200**（无 SFC 编译错误）。

### 4. 真实浏览器渲染（无头 Edge，逐条加载 DOM）

对全部 25 个 URL 用 headless Edge（`--dump-dom`，等待异步路由加载）加载，逐一断言页面 `<h1>` 文案命中、header/footer 渲染、导航高亮：

- 所有一级/二级页面均渲染正确，静态子页与栏目根路径高亮正确（如 `/digital-red/manuscript` → 数字红岩；`/ai-dream/qa` → AI 造梦）。
- `/xyz` 正确渲染 404（"这一页沉入了历史的烟云"）。
- `/intangible/papercut` 正确命中静态路由而非 `:id` 动态路由（验证了路由评分优先级）。
- 控制台无 Vue warning / 异常；仅 Vite HMR 连接 info 日志与 **favicon.ico 404 网络错误**（见文末遗留说明）。

### 5. 响应式与移动抽屉（CDP 驱动无头 Edge）

- 375×812 视口：`.nav-desktop` display:none、汉堡按钮 display:flex；点击汉堡后 `.el-overlay` 作为 **body 直接子节点**渲染（append-to-body 生效）、position:fixed、抽屉 270×812（72% 宽、满高），21 条抽屉链接齐全；点击抽屉内"剪纸模拟器"→ 跳转 `/intangible/papercut` 且抽屉自动关闭。
- 1280×900 视口：桌面导航 flex 显示、汉堡隐藏，品牌名与页脚口号渲染正常。
- 截图未制作：按任务指示统一延后至 T20 三档走查。

### 6. brief 逐字比对自审

- `router/index.js`、`App.vue`、`SiteFooter.vue`、`NotFoundView.vue`：与 brief 代码块 **逐字完全一致**。
- `SiteHeader.vue`：与 brief 唯一差异为 el-drawer 上新增 `append-to-body`（+15 字符），属任务说明授权的修复。
- 23 个占位页：与模板逐字一致（仅标题不同），23/23 通过。

## 文件清单

修改（2）：

- `web/src/router/index.js`（整体重写）
- `web/src/App.vue`（整体重写）

新建（26）：

- `web/src/components/layout/SiteHeader.vue`
- `web/src/components/layout/SiteFooter.vue`
- `web/src/views/NotFoundView.vue`
- `web/src/views/home/HomeView.vue`
- `web/src/views/digital-red/`：DigitalRedView.vue、ManuscriptView.vue、RelicDetailView.vue、PhotoRestoreView.vue
- `web/src/views/intangible/`：IntangibleView.vue、IntangibleDetailView.vue、PapercutView.vue、PrintmakerView.vue、CraftsView.vue
- `web/src/views/ai-dream/`：XiaolubuView.vue、QaView.vue、AvatarView.vue、PoemView.vue
- `web/src/views/plaza/`：PlazaView.vue、WorkDetailView.vue
- `web/src/views/study-tour/`：StudyTourView.vue、VrView.vue、MapView.vue、ActivitiesView.vue
- `web/src/views/archive/`：ArchiveView.vue、ArticleDetailView.vue
- `web/src/views/admin/AdminView.vue`

## 自审发现

1. **占位页数量与 brief 表述不一致（已按路由表处理）**：brief 写"17 个占位页"，但 brief 自带路由表实际引用 **23 个唯一页面组件**（文件结构总览 views/ 一节亦列出 23 个页面文件），缺少任何一个都会导致动态 import 失败。已按路由表全部创建，构建与渲染验证通过。无功能影响，仅计划文本口径问题。
2. **el-drawer 裁剪风险（已修复并验证）**：`.site-header` 的 `backdrop-filter: blur(6px)` 会为 fixed 定位后代创建包含块；Element Plus 2.14.9 的 el-drawer 默认 `append-to-body=false`（源码 Teleport disabled），抽屉 overlay 会相对 64px 高的 header 定位而被裁剪。已加 `append-to-body`，CDP 实测 overlay 挂到 body、fixed、满高，汉堡抽屉正常。
3. **动态详情路由无一级导航高亮**（按 brief 逻辑复刻）：`isActive()` 只匹配栏目根路径与 children 中列出的路径；`/digital-red/relic/:id`、`/intangible/:id`、`/plaza/work/:id`、`/archive/article/:id` 不会高亮所属栏目。与 brief 代码一致，非实现偏差；如产品上要求详情页也高亮，可在 T20 调整 isActive 为路径前缀匹配。
4. `NAV_ITEMS` 中一级栏目与其首个子项指向同一路径（如 `/digital-red` 与"文物会说话"、`/intangible` 与"非遗目录"）系 brief 设计，路由表本身无重复 path，无异常。
5. 构建主 chunk >500 kB 警告：全量 Element Plus 注册与 echarts/three 依赖所致，与路由骨架无关，后续任务无需为该项返工（除非最终性能优化另立任务）。

## 问题与顾虑（低风险，供后续统一处理）

1. **favicon.ico 404（Task 1 遗留，非本任务引入）**：`web/index.html` 未声明图标，浏览器自动请求 `/favicon.ico` 返回 404，表现为浏览器控制台一条网络错误（不影响页面渲染与功能）。建议 T20 收尾时用现有 `logo.svg` 生成 favicon 并声明 `<link rel="icon">`，使控制台完全干净。
2. 验证截图按任务指示延后至 T20（含 375px 抽屉与桌面导航三档走查）。
3. brief Step 7 原写"须先向用户确认提交"；本任务派发说明明确要求直接提交，已按派发说明执行并仅提交 Task 3 相关路径（工作区中 progress.md、计划文档改动及前序报告/review diff 未纳入本次提交）。

## Fix Round 1

（2026-12-07，review 修复）

### 修改内容

1. **P1 页脚素材授权说明入口**：`web/src/components/layout/SiteFooter.vue` 的 `.footer-links` 新增「素材授权说明」按钮，点击打开 `el-dialog`（`append-to-body`，520px）展示插图与纹理、字体、地图 GeoJSON、史料文字等授权说明；未新增路由。
2. **P2 二级菜单键盘/触屏可达**：`web/src/components/layout/SiteHeader.vue` 新增 `.nav-item:focus-within .submenu { display: block; }`，Tab 聚焦一级链接即可展开子菜单；一级链接补充 `aria-expanded` 与 `aria-haspopup`（按是否含子项取值）。
3. **P3 硬编码颜色 token 化**：`web/src/styles/tokens.css` 新增 `--red-primary-soft`、`--header-bg`、`--footer-text`、`--footer-text-soft`；SiteHeader 头部背景与两处 hover 背景、SiteFooter 全部文字色改用 tokens。grep 确认两个组件中不再残留 `#E8E0D0`、`rgba(247, 242, 233, 0.96)`、`rgba(139, 0, 0, 0.06)`。
4. **P4 404 页无效嵌套**：`web/src/views/NotFoundView.vue` 将 `btn btn-primary` 类移至 `router-link` 上，删除内层 `button` 元素。

### build 验证

`cd web && npm run build`：**成功**（exit 0），1640 modules transformed，built in 432ms；无新增警告，仅有原有的主 chunk >500 kB 体积提示（Element Plus/ECharts/Three 全量注册所致，非本次改动引入）。

### Commit

`d018a52 fix: 页脚补素材授权入口、二级菜单键盘可达、颜色改用 tokens`（4 files changed, 38 insertions(+), 9 deletions(-)；仅含 `web/src/components/layout/`、`web/src/views/NotFoundView.vue`、`web/src/styles/tokens.css`）

