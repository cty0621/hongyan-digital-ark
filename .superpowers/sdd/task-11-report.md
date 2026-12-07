# Task 11 报告：狱中八条全息手稿（Three.js）

## 实现内容

按 brief 原样实现（代码逐字照抄，未做改动）：

- `web/src/three/manuscriptScene.js`（新建）
  - `CLAUSE_ROWS`：8 条条目行区（top = 170 + i×100，height = 88），对应 800×1000 Canvas 纹理坐标。
  - `drawManuscriptTexture()`：程序化绘制做旧纸底、确定性斑点、标题「狱中八条意见」、金色装饰线与八条条目文字。
  - `createManuscriptScene(container, { onPick })`：Three.js 场景（深绿背景、CanvasTexture 纸面、260 粒金色微尘、OrbitControls 阻尼旋转/缩放）、悬浮缓动（y 位移 + z 微旋）、Raycaster 由 uv 映射到画布 Y 再映射到行号、悬停整图重绘高亮 + 光标切换、点击行号回调 `onPick(clauseIndex)`、resize 自适应与 `dispose` 清理。
- `web/src/views/digital-red/ManuscriptView.vue`（重写占位页）
  - SectionTitle + 560px 全息舞台（linen-card）+ 操作提示。
  - el-dialog 展示第 N 条名称、背景故事、SourceCite 史料来源（红岩革命历史博物馆专题），footer 按钮跳转 `/ai-dream/qa`。
  - 八条 CLAUSES 数据（名称/故事/来源），onMounted 创建场景、onBeforeUnmount 释放。

## 验证方式与结果

1. **构建**：`web && npm run build` 成功（614ms）。仅有 chunk 体积告警（ManuscriptView chunk 557.6 kB，源于 three.js 包体；项目 index/HomeView chunk 同样超限，属既有模式），无编译错误、无 API 弃用警告。
2. **运行时走查**（headless Chromium 1228，Node CDP 驱动；复用用户已在 5173 运行的 dev server，未启动/停止任何服务）：
   - 打开 `/digital-red/manuscript`：页面标题「狱中八条 · 全息手稿」正常，canvas 1096×558 存在，无 Vite 错误遮罩。
   - WebGL 探针：上下文正常，中心区 readPixels 非零像素 100%、60 种颜色（场景确实渲染，非空白）。
   - 悬停 canvas 中心（第 4 条）：截图确认条目淡红高亮带、cursor 变为 pointer。
   - 点击：el-dialog 打开，标题「第 4 条 · 注意工作作风，克服骄傲情绪」，故事与史料来源、按钮均正确显示。
   - 控制台 0 error、0 未捕获异常。
3. **截图**（docs/collab/screenshots/，均未入库，该目录整体为未跟踪）：
   - `T11-全息手稿.png`（brief 要求，默认视角）
   - `T11-全息手稿-悬停.png`（悬停高亮）
   - `T11-全息手稿-弹窗.png`（点击条目后的弹窗）

## 文件清单

- 新增：`web/src/three/manuscriptScene.js`（151 行）
- 修改：`web/src/views/digital-red/ManuscriptView.vue`（占位页重写，51 行）
- 未提交：`docs/collab/screenshots/T11-全息手稿*.png`（3 张，验证证据）

## 提交

- `a878ea9 feat: 狱中八条全息手稿（Three.js 场景与点击拾取）`（仅暂存上述 2 个文件，中文信息，无 Co-Authored-By）

## 自审发现

- brief 代码逐字核对无偏差；hover 高亮、点击映射与弹窗数据索引（中心点 → 第 4 条）经实机验证一致。
- `dispose()` 未释放 CanvasTexture / PlaneGeometry / 材质 / 微尘几何体，反复进出路由存在少量 GPU 资源滞留；因要求照抄 brief 未改动，供后续优化参考。
- 悬停换行时整张 800×1000 纹理重绘并重新分配 Canvas，仅 8 行场景，性能可接受。
- 指针拾取在弹窗打开时不受影响（el-dialog 遮罩为 DOM 层，事件不落到 canvas）。

## 问题与顾虑

- 无法在此环境实测触屏拖拽/点按（headless 桌面视口）；OrbitControls 原生支持触摸，且 pointer 事件点击路径与鼠标一致，风险低，建议 T20 真机/移动视口走查时顺带确认。
- 构建的 chunk 体积告警为既有全局问题（three.js/Element Plus），非本任务引入，未处理。
