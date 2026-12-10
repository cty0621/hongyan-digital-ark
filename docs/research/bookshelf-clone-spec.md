# 3D 文物书架克隆改造规格

- 日期：2026-12-11
- 源站：https://threeui.com/three-js/bookshelf（ThreeUI 的 Bookshelf 组件演示页）
- 源实现：MengTo/complete-shelf（单文件 index.html，Three.js r165，importmap CDN，MIT 生态）
- 目标：改造为「文物会说话 · 3D 书架」，部署到红岩项目 `web/public/shelf/index.html`（访问 /shelf/）

## 源站实现结构（侦察结论）

| 部分 | 说明 |
| --- | --- |
| 场景 | 单个 canvas#scene，Three.js 渲染：房间 + 胡桃木书架 + N 本布面精装书 |
| 数据 | `const BOOKS = [...]`，每本含 id/title/roman/discipline/note/deck/binding/format/theme/motif/motifKey/paletteLabel/color/foil/palette(9色)/width/height/depth/chapters/seed |
| 封面 | `makeCoverTexture(book)`：有图集时画封面图+阴影；无图集时程序纹理（底色+布纹噪点+双框+motif 图案+标题文字） |
| 纹理系统 | 程序生成：封面/烫金/布纹凹凸/纸页/环衬/内页/页边/书脊/封底/接触阴影（全部 Canvas 生成） |
| 交互 | 悬停（书前移+标签）、点击打开（书取出放大）、翻页（可弯曲页面分段几何）、前后切换、详情面板、房间随书变色 |
| UI | 编辑式头部（标题+索引）、音频控制、悬停标签、底部浏览条（计数+书名+上一本/打开/下一本）、详情面板、WebGL 降级书架 |
| 依赖 | three@0.165.0（jsdelivr importmap）+ OrbitControls/RoomEnvironment/RoundedBoxGeometry/RectAreaLightUniformsLib |

## 改造点清单

1. **BOOKS 数据** → 8 件文物（relics.json：r01 狱中八条手稿、r02 江姐针线包、r03 小萝卜头铅笔头、r04 狱中五星红旗、r05 陈然诗稿、r06 白公馆旧址、r07 渣滓洞旧址、r08 地下电台零件），每本配红岩主题色与暗色 wall 色
2. **封面** → 文物照片（/assets/img/relics/r0X.webp，cover 模式铺满）+ 底部暗色信息区：红岩文物序号 + 文物名 + 简介折行印上（coverNote 字段，desc 截取）
3. **封面图集加载** → COVER_ATLAS_DATA（base64）删除，改为 coverImages 数组逐本加载文物图
4. **drawWrappedCanvasText** → 按空格分词改为逐字折行（支持中文）
5. **drawMotif** → 新增 plum（红梅）/ star（五角星）两种红岩图案分支
6. **文案中文化** → 页面标题、头部、浏览条按钮、详情面板、pointer-label、fallback 提示、loading 文案；roman 字段用中文序号
7. **fallback-book**（WebGL 降级书架）→ 8 本文物静态替换
8. **接入** → DigitalRedView 加「3D 文物书架」入口（/shelf/）
9. 字体：中文用 `"Noto Serif SC", "Songti SC", serif` 栈（页面不引外部字体，用系统字体栈保证国内可用）
