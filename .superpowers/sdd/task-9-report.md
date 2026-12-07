# Task 9 报告：首页｜方舟总览

## 状态：DONE_WITH_CONCERNS（功能完整、构建/渲染通过；见「问题与顾虑」中的 hero 构建修复与少量视觉备注）

## 实现内容

按 brief 实现两个文件，HomeView.vue 整体重写（原 T4 组件演示页未提交修改被完全覆盖，无演示代码残留）：

| 文件 | 内容 |
|---|---|
| `web/src/utils/echarts.js`（新增） | ECharts 模块化按需引入：Bar/Pie/Map/Scatter/EffectScatter 图表，Grid/Tooltip/Legend/Geo/VisualMap 组件，Canvas 渲染器，供 Task 18 复用 |
| `web/src/views/home/HomeView.vue`（重写） | Hero（标题/红飘带/标语/双 CTA）、方舟数据看板（el-skeleton 加载态 / StateViews 错误态 / 4 张统计卡 + ECharts 热门功能热度横向柱状图）、四大核心体验入口卡、方舟展区 Marquee（3 文物 + 3 热度最高共创作品）；375px 单列响应式 |

**与 brief 的唯一代码偏差（必要修复）**：brief 的 hero 样式直接写死了 `url('@/assets/img/home/hero.webp')`。Task 5 已取消（用户自供图片），该文件不存在，Vite 在构建期会解析 scoped CSS 的 `url()` 并直接报 ENOENT 构建失败（首次构建实测失败）。改为：

- 通过项目既有 `img('assets/img/home/hero.webp')` 解析（内部 `import.meta.glob`，图片缺失时返回内联 SVG 占位符 `FALLBACK`）；
- 与 `FALLBACK` 比较：缺失时 `heroStyle = {}`，仅保留 brief 指定的墨绿渐变底（与任务上下文「渐变底仍在」的预期一致）；图片就位后自动以「渐变遮罩 + 背景图」生效，无需再改代码；
- `.hero` 的 CSS 基线改为 `background: linear-gradient(...) center/cover`，其余所有模板/脚本逻辑与 brief 逐字一致。

## 验证方式与结果

1. **生产构建**：`npm run build` 成功（`✓ built in 1.27s`）。仅有一条 chunk >500kB 警告：HomeView 路由分包 702.78 kB（gzip 237.11 kB，来自 ECharts），非错误、不影响运行。
2. **单元测试回归**：`npm test` → 5 个 spec 文件、**26/26 用例全部通过**（634ms）。
3. **dev server**：检测到 5173 端口已有用户运行的 dev server（HTTP 200），**未重复启动**。
4. **Headless Edge 真实渲染验证**（`--headless=new --dump-dom`，虚拟时间 8s）：
   - Hero 标题「红岩·非遗数字方舟」存在；
   - 四张统计卡数值全部正确：`5 项`（非遗项目）/ `8 件`（文物）/ `11 件`（AI 共创作品）/ `2,847`（打卡人次）；
   - ECharts 已渲染出 `<canvas>`（625×320）；
   - Marquee 共 6 项（`/digital-red/relic/r01~r03` 与 `/plaza/work/w01、w05、w15`），6 个指示点，自动轮播已在推进（截图中当前项/离场项类名可见）；
   - 4 张入口卡链接分别为 `/digital-red`、`/intangible`、`/ai-dream`、`/study-tour`。
5. **375px 响应式验证**（CDP `Emulation.setDeviceMetricsOverride` 精确模拟，规避 headless `--window-size=375` 的 500px 最小窗口裁剪问题）：
   - `innerWidth=375`、`scrollWidth=375`（**无横向溢出**）；
   - `.stats` 与 `.entries` 的计算列宽均为 `343px`（单列）；
   - 整页高 3083px，footer 宽 375px，柱状图/轮播正常。
6. **截图存档**（视觉复核通过）：
   - `docs/collab/screenshots/T9-首页.png`（1440×2400，深绿 hero、深红统计数字与柱状图、入口卡、轮播占位图正常）；
   - `docs/collab/screenshots/T9-首页-375.png`（375×3083 全页，单列布局正常）。
   - 说明：首轮截图整体发白系路由 `fade` 过渡在截屏瞬间未完成（加 `--force-prefers-reduced-motion` 重拍解决）；`--window-size=375` 首轮右侧被裁系 headless 最小窗口宽 500px 的截图工具限制，非页面布局问题，已用 CDP 精确模拟复验。

## 文件清单

- `D:\红岩·非遗数字方舟\web\src\utils\echarts.js`（新增，提交）
- `D:\红岩·非遗数字方舟\web\src\views\home\HomeView.vue`（重写，提交）
- `D:\红岩·非遗数字方舟\docs\collab\screenshots\T9-首页.png`（验证截图，未提交，沿用仓库现状：截图目录整体未跟踪）
- `D:\红岩·非遗数字方舟\docs\collab\screenshots\T9-首页-375.png`（验证截图，未提交）
- 临时 CDP 脚本/浏览器 profile/DOM dump 已全部清理

提交：`b4acd21 feat: 首页（数据看板/入口/轮播）`（2 files changed, 158 insertions(+), 3 deletions(-)），按指令仅暂存 `web/src/views/home` 与 `web/src/utils/echarts.js`，未包含 progress.md、截图及其他未暂存文件。

## 自审发现

1. **hero 构建问题为 brief 的隐藏缺陷**：任务上下文判断「背景图缺失无需处理」仅在浏览器运行时成立；Vite 构建期会硬解析 scoped CSS 的 `url()` 并失败。已按项目统一的 `img()` 回退机制修复，并保留「图片到位自动生效」的能力，是最小且可维护的偏差。
2. **Marquee M10 边界**：本页初始即有 3 个作品项（worksStore 同步初始化），定时器正常启动；dataStore 250ms 后补齐 3 个文物项，`items.length` 在每次 tick 时重取，自动轮播扩展到 6 项正常（已实测轮转）。Marquee 自身对「初始为空、后填数据」仍无重启守卫（既有 M10），本页不会触发。
3. **数据口径**：AI 共创作品按 brief 使用 `worksStore.works.filter(type === 'AI')`，30 条作品中为 11 条，与 Task 6 数据核验口径一致。
4. **图表**：未加 window resize 监听（brief 未要求）；初始尺寸正确，但浏览器窗口后续缩放时图表不会自适应。可留待 T20 统一优化。
5. **代码整洁**：无未使用导入（`FALLBACK` 用于 hero 判断），无 T4 演示代码残留。

## 问题与顾虑

1. **视觉备注（未改，超出本任务范围）**：hero 上的「逛共创广场」使用全局 `.btn-outline`（深红字/边框、透明底），叠在深墨绿 hero 上对比度偏低；如需提升可后续给 hero 场景加浅色描边变体或改用 `btn` 的浅色类。属于全局样式/设计决策，brief 未涉及，未擅自修改。
2. **HomeView 分包 702.78 kB**（ECharts 按需引入后仍较大）：构建仅有警告。后续如需优化可进一步裁剪图表类型或异步加载图表模块，不影响当前交付。
3. **hero 图片、全部业务图片仍未提供**（Task 5 取消）：页面按 `img()` 占位图/渐变底正常显示；用户图片放入 `web/src/assets/img/` 对应路径后无需改代码即可生效（hero 亦然）。
4. 截图目录沿用现状未纳入提交（此前 T4 截图同样未跟踪），如后续需要归档入库可单独处理。
