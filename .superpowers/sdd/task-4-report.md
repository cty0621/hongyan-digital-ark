# Task 4 报告：公共组件套件

## 状态

DONE_WITH_CONCERNS（实现、构建、浏览器渲染与交互验证全部通过；存在 2 项源自 brief 代码的 UI 遗留问题，见「自审发现」，未擅自偏离 brief 修改）

- Commit：`d20270f feat: 公共组件套件（三态/溯源/卡片/筛选/轮播/飘带）`
- 分支：master（本地，未推送）
- 提交范围：仅 `web/src/components/common/`（7 个新文件，234 行），与 brief Step 7 的 `git add` 命令一致

## 实现内容

在 `web/src/components/common/` 新建 7 个公共组件（props/events 与 brief Interfaces 一致）：

1. `StateViews.vue`：loading（el-skeleton）/ empty / error 三态；error 态点击「重新加载」`emit('retry')`（父级 `@retry` 即 Interfaces 所述 onRetry）。
2. `SourceCite.vue`：史料来源标注行，`source` 支持单对象或数组，有 url 时渲染「查看原文 ↗」。
3. `SectionTitle.vue`：居中标题 + 红飘带装饰 + 可选副标题。
4. `RedRibbon.vue`：SVG 渐变红飘带，`width` 可配（默认 200），描边绘制动画。
5. `Marquee.vue`：轮播展区，4s 自动切换、悬停暂停、指示点点击切换，条目 `{ image, title, link, tag? }`。
6. `WorkCard.vue`：作品卡片，类型标签（传承人→匠心标杆 / AI→AI 星火 / 手工→指尖薪火）、非遗品类徽章、热度与点赞；点击 `emit('click', work)`。
   - **授权偏差**：`@/utils/heat` 属 Task 7，尚不存在。按任务要求临时内联 `heat(viewCount = 0, likeCount = 0)`，实现与 Task 7 接口逐字一致（`Math.round(Number(v) * 0.3 + Number(l) * 0.7)`），并已加注释「Task 7 完成后改为从 @/utils/heat 导入（签名保持一致）」。
7. `FilterBar.vue`：类型单选组 + 品类/主题/排序下拉 + 可选搜索框 + extra 插槽；`v-model` 通过 `update:modelValue` 整体回传；固定枚举 CATEGORIES/THEMES 照 brief。

另外按 Step 6 将 `web/src/views/home/HomeView.vue`（原 Task 3 占位页）临时改造为组件演示页，渲染全部 7 个组件并展示事件回馈与筛选模型 JSON；Task 8/9 会重写此页。

## 验证方式与结果

### 1. 构建

`cd web && npm run build`：**成功**（Vite v8.4.1，1657 modules，471ms），无 SFC 编译错误；仅有既有的主 chunk >500 kB 体积提示（Element Plus/ECharts/Three 全量注册，非本任务引入）。

### 2. dev 启动与模块编译

发现 5173 端口已有本项目的 Vite dev 服务在运行（PID 20284，非本任务启动），我另行 `npm run dev` 时被 command-lock 拒绝（退出码 1，提示已存在 dev 进程）；为避免中断既有服务，未抢占/停止它，直接复用现有服务验证（**未停止该服务**）。

对现有 dev 服务探测：

- `/` → 200；`/src/views/home/HomeView.vue` → 200；`/src/components/common/WorkCard.vue` → 200
- 编译产物无 SyntaxError / Failed to resolve；浏览器 Console 无 error / warning / Vue 异常（CDP 全程捕获为空）

### 3. 真实浏览器渲染与截图

无头 Edge（1440px 视口，CDP 实时渲染）加载首页，7 个组件全部正常渲染；实测：

- Marquee 正常态容器 1087×466（21:9 正确），3 个指示点正常；
- WorkCard 热度计算：1280/342→623、960/210→435、520/98→225，与公式一致；
- SourceCite 数组/单对象两种形态均正常；
- 无头 Edge 截图存档：`docs/collab/screenshots/T4-组件套件.png`（1440×3039，稳定态；未纳入提交，见文末）。

### 4. 交互验证（CDP 驱动真实浏览器，点击/输入后等待渲染）

| 验证项 | 结果 |
|---|---|
| 点击 StateViews error 态「重新加载」 | 演示页反馈更新为「已触发 StateViews 的 retry 事件」✔ |
| 点击 WorkCard | 反馈更新为「已点击作品『狱中八条·版画长卷』，跳转由父级处理」✔（携带 work 对象） |
| FilterBar 点击「AI 星火」 | 模型 `zone` 更新为 `AI` ✔ |
| FilterBar 搜索框输入「红梅」 | 模型 `keyword` 更新为 `红梅` ✔ |
| Marquee 点击第 3 个指示点 | active dot 变为 index 2 ✔ |
| Marquee 悬停 5s | 指示点不变（暂停自动轮播）✔ |
| Marquee 移出后 4.5s | 指示点前进（恢复自动轮播）✔ |
| 控制台 | 无 error / warning / exception ✔ |

### 5. brief 逐字比对自审

脚本提取 brief 中 7 个 ```vue 代码块与磁盘文件逐字比较：

- StateViews / SourceCite / SectionTitle / RedRibbon / Marquee / FilterBar：**6/7 与 brief 完全一致**。
- WorkCard：唯一差异为任务说明授权的 heat 临时内联（删除 `import { heat } from '@/utils/heat'`，新增等价本地函数与注释）；其余模板/样式/逻辑逐字一致。

## 文件清单

提交内（7 个新建）：

- `web/src/components/common/StateViews.vue`
- `web/src/components/common/SourceCite.vue`
- `web/src/components/common/SectionTitle.vue`
- `web/src/components/common/RedRibbon.vue`
- `web/src/components/common/Marquee.vue`
- `web/src/components/common/WorkCard.vue`
- `web/src/components/common/FilterBar.vue`

工作区未提交（按 brief 范围）：

- `web/src/views/home/HomeView.vue`（修改：临时组件演示页，Task 8/9 覆盖）
- `docs/collab/screenshots/T4-组件套件.png`（新建：验证截图）

## 自审发现

1. **Marquee 切换期间存在瞬时页面跳动（brief 代码自带，未修改）**：当前实现 `:key="item.link + '-' + current"` + `v-show` + transition-group，切换时旧图与新图同为 `display` 可见并在文档流中上下堆叠。CDP 实测：稳定态容器 1087×466，切换过渡窗口内变成 1087×932（约每 4s 出现一次，持续至过渡结束），导致下方内容下推再回弹。自动轮播、悬停暂停、指示点点击均正常，控制台无报错，故未视为阻塞；若需修复，最小改动为给 `.marquee-track { display: grid; }`、`.marquee-item { grid-area: 1 / 1; display: block; }`，使新旧图同格叠放（不改接口）。建议评审后决定是否在 Task 4 修复轮或 Task 9 首页任务一并处理。
2. **FilterBar 品类/主题下拉初始显示英文 `all`（brief 代码自带，未修改）**：Works store 默认 `category: 'all'`、`theme: 'all'`，但两个 el-select 的 options 中无 `all` 项，Element Plus 会直接回显原始值 `all`（截图中可见）。接口行为正确（清空会回传 'all'），仅显示文案不美；可在两下拉中加 `<el-option label="全部" value="all" />` 解决，属后续优化项。
3. **RedRibbon 的 SVG `linearGradient id="ribbonGrad"` 在页面上多实例时重复**：demo 与 SectionTitle 同时渲染两个 RedRibbon，DOM 中存在重复 id；因渐变定义完全相同，视觉无异常。低风险，留待后续如需多实例差异化渐变时再处理。
4. **dev 服务复用说明**：环境中已存在 5173 的 dev 进程，本次未启动新的常驻服务、也未停止既有服务；自己的启动尝试按 Vite command-lock 退出（非项目代码错误）。
5. **WorkCard 待办**：Task 7 创建 `web/src/utils/heat.js` 后，需将 WorkCard 的临时内联函数替换回 `import { heat } from '@/utils/heat'`（代码注释已标明，换算逻辑已与 Task 7 签名对齐）。

## 问题与顾虑

- 上述发现 1、2 为 brief 原样代码的 UI 瑕疵，均不阻塞功能与后续接口；按「照抄 brief」指示未擅自修改，已给出最小修复方案，供评审/任务所有方决定处理时机。
- 截图与 HomeView 演示页未纳入提交：brief Step 7 仅要求 `git add web/src/components/common`，故工作区保留这两项改动（Task 8/9 会重写 HomeView）。
- Element Plus 2.14 中 `el-radio-button` 已采用 `value` 而非旧版 `label`，实测选中态与 `update:model-value` 均正常。

## Fix Round 1

针对评审 4 项发现（P1/P2 重要、P3/P4 次要），在 `web/src/components/common/` 做最小修复，接口（props/events）与其余行为不变：

1. **P1 Marquee 切换高度瞬时翻倍（466→932px）**：`Marquee.vue` 中 transition-group 子项 key 由 `item.link + '-' + current` 改为固定的 `:key="item.link"`；`.marquee-track` 改为 `display: grid`，`.marquee-item` 增加 `grid-area: 1 / 1;`，新旧条目在同一网格单元内叠放（交叉淡入淡出），不再同时占据文档流，容器高度恒定。
2. **P2 FilterBar 下拉初始显示英文 `all`**：`FilterBar.vue` 品类、主题两个 `el-select` 内各在现有 options 之前补 `<el-option label="全部" value="all" />`，初始回显「全部」。
3. **P3 Marquee 计数依赖 DOM 查询**：`Marquee.vue` 改为 `const props = defineProps(...)`，移除 `document.querySelectorAll('.marquee-item')`，取模改用 `props.items.length`；`start()` 开头先 `clearInterval(timer)` 防重复定时器，`items` 为空时 `current` 保持 0 且不启动计时器。
4. **P4 RedRibbon 渐变 id 重复**：`RedRibbon.vue` 引入 Vue 3.5 `useId`（`const gradId = useId()`），`<linearGradient :id="gradId">`，路径描边改为 `:stroke="'url(#' + gradId + ')'"`，多实例各自唯一。

**验证**：`cd web && npm run build` 成功（Vite v8.4.1，1657 modules，1.18s，`✓ built`），无 SFC 编译错误/新警告；仅存在修复前即有的主 chunk >500 kB 体积提示（Element Plus/ECharts/Three 全量注册所致，与本轮修改无关）。

**提交**：`cda7bbe fix: 轮播切换高度跳动、筛选全部选项与渐变 id 唯一化`（仅 `web/src/components/common/` 3 个文件，18 增 6 删）。
