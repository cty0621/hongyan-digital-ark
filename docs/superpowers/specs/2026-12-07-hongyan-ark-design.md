# 《红岩·非遗数字方舟》网站实现设计规格

- 日期：2026-12-07
- 依据：《红岩·非遗数字方舟-整体方案.md》、毕业设计模板（《人机协同技术文档》《设计说明》，Web 前端开发与交互设计方向）
- 已确认的关键决策：**纯前端 + 真实 AI API（经轻量代理层）**、**Vue3 + Vite + Element Plus**

## 一、总体架构

### 1.1 目录结构

```
红岩·非遗数字方舟/
├── docs/                    # 毕业设计文档（人机协同节点记录、设计说明素材）
├── web/                     # 前端：Vue3 + Vite + Element Plus + Pinia
│   ├── src/
│   │   ├── api/             # AI 服务适配层（AIService 接口）
│   │   ├── assets/          # 图片、字体、样式 tokens、SVG 纹理
│   │   ├── components/      # 公共组件
│   │   ├── data/            # 本地模拟数据 JSON
│   │   ├── router/          # 路由（7 大模块，导航 ≤ 三级）
│   │   ├── stores/          # Pinia 状态
│   │   ├── views/           # 页面视图
│   │   └── utils/
│   └── vite.config.js       # 开发环境 /api → localhost:3000 代理
├── server/                  # 轻量代理：Node.js（Express）
│   ├── index.js             # /api/chat、/api/poem、/api/image、/api/restore、/api/health
│   ├── providers/           # 供应商适配（DeepSeek / GLM / …）
│   └── .env                 # API Key（服务端保管，不上传、不打包）
└── README.md
```

### 1.2 环境拓扑

| 环境 | 运行方式 |
| --- | --- |
| 开发 | 前端 `npm run dev`（5173）+ 代理 `node server/index.js`（3000），Vite 把 `/api` 转发给代理 |
| 部署 | 云服务器：Nginx 托管前端 `dist/` + 反代 `/api` → Node 代理；或 Vercel（`api/` 目录放 serverless 函数版） |

### 1.3 数据流

1. **静态数据线**：页面 → Pinia store → 本地 JSON（文物、非遗、作品、研学、资讯），增量状态（点赞、收藏、浏览数、提交作品、对话历史、设置）经 localStorage / IndexedDB 持久化，加载时合并。
2. **AI 数据线**：AI 功能 → 前端 `AIService` → `/api/*` → 服务端代理 → 供应商 API（Key 在 `.env`）→ 统一返回 `{answer, sources}` 结构。

### 1.4 降级策略

AI 调用失败（代理未开 / 无 Key / 网络超时）时前端**自动切换**到内置「模拟适配器」——用本地语料库规则匹配回答问题，页面显示「模拟模式」角标。任何环境下演示都不断流。

## 二、数据层设计

### 2.1 本地 JSON 文件（web/src/data/，共 6 个）

| 文件 | 内容 | 关键字段 |
| --- | --- | --- |
| `relics.json` | 文物 8~10 件 | `id, name, desc, cover, model, source{title,url}, view_count, heat` |
| `intangible.json` | 非遗 5 项（綦江版画/红岩剪纸/荣昌夏布/竹编/川剧） | `id, name, category, area, level, desc, cover, red_story` |
| `works.json` | 共创作品 30+ 条，三区各 10 条左右 | `id, title, cover, desc, inspiration, type, intangible_id, red_story_id, author, view_count, like_count, status, create_time` |
| `activities.json` | 研学活动 6~8 场 | `id, title, time, address, status, desc` |
| `articles.json` | 资讯 10+ 条 | `id, title, content, source, publish_time, category` |
| `corpus.json` | 知识语料 40~60 条（RAG 模拟核心） | `id, patterns[], title, content, source{title,url}, audience` |

`corpus.json` 说明：每条语料带 `patterns`（关键词/问法）用于规则匹配，带 `source` 用于溯源展示，`audience` 字段（`qa` / `xiaolubu` / `both`）控制「小萝卜头只回答孩童视角能接触的内容，宏观问题引导去知识库」的人设边界。

### 2.2 Pinia store 划分（5 个）

| Store | 职责 |
| --- | --- |
| `useDataStore` | 启动时加载全部 JSON，供各页面取数 |
| `useWorksStore` | 作品列表：筛选、热度排序（浏览量×0.3+点赞×0.7）、搜索、点赞收藏、作品提交、待审核队列 |
| `useChatStore` | 两个对话入口的会话管理、消息历史、史料来源挂载 |
| `useSettingsStore` | AI 模式（真实/模拟/自动降级）、供应商选择 |
| `useUserStore` | 本地匿名身份（localStorage 生成 UUID），用于点赞去重 |

### 2.3 持久化策略

JSON 文件是「基础数据」，用户产生的增量存 localStorage / IndexedDB（作品大图存 IndexedDB），页面加载时合并。刷新不丢、换浏览器回到基础态。

## 三、AI 服务层设计

### 3.1 核心思路

「检索在前端、生成在后端」。语料库就是前端 `corpus.json`，规则匹配（模拟 RAG）在浏览器完成——匹配结果无论走真实 API 还是模拟模式都一致，单一数据源。

### 3.2 前端适配层

```js
class AIService {
  chat({ mode, question, history }) → { answer, sources[] }
  writePoem(keywords) → { title, poem }
  styleImage(file, style) → blob          // 版画 / 川剧脸谱
  restorePhoto(file) → blob               // 老照片修复
}
// RemoteAdapter —— fetch /api/*，20s 超时
// LocalAdapter  —— 本地语料规则匹配 + Canvas 风格化管线
```

### 3.3 统一对话流程

```
提问 → 前端对 corpus.json 做关键词/问法匹配打分
  ↓ 低于阈值 → 直接返回「暂无权威资料」，不发请求（省 token、守史实红线）
  ↓ 高于阈值 → 携带匹配的史料片段 + 入口标识 → /api/chat
代理注入对应系统提示词 → 供应商 LLM → 返回 {answer, sources}
失败/超时 → 自动切 LocalAdapter → 预写语料回答，页面显示「模拟模式」角标
```

### 3.4 两种对话人设

由代理端系统提示词控制：
- **小萝卜头**：第一人称孩童宋振中，语气纯真质朴；只回答亲身见闻；宏观历史评价类问题引导「你可以去方舟知识库问问」；无匹配史料时以孩童口吻说明不知道。
- **知识库问答**：中立客观史料助手，无角色扮演；回答正文后直接展示参考来源列表；无匹配资料说明「暂无相关权威记载」。

### 3.5 图像三件套实现策略

| 功能 | 主实现 | 可选增强 |
| --- | --- | --- |
| 版画风格生成 / 红岩头像 | Canvas 本地管线：灰度 → 阈值分层 → 木刻纹理叠加 → 红岩色板映射 | 代理 `/api/image` 接图像编辑模型 |
| 老照片修复 | Canvas 管线：去噪 → 对比度拉伸 → 划痕修复 → 暖色复原，左右对比滑块 | 同上传真实图像模型 |
| 以图搜文创 | 浏览器 Canvas 颜色直方图 + 感知哈希相似度匹配本地作品库 | 不依赖 API |

### 3.6 代理端点

`/api/chat`、`/api/poem`、`/api/image`、`/api/restore`、`/api/health`。`providers/` 下每个供应商一个适配文件，`.env` 里 `PROVIDER=deepseek` 一键切换；未配置 Key 时 `/api/health` 直接返回 `mock`，前端据此进入模拟模式，全程无需用户手动切换。

AI 写诗：本地预置格律模板 + 关键词词库的模拟版；真实模式下由 LLM 仿狱中诗社七言风格生成，同样返回 JSON。

## 四、页面与路由设计

导航两级：顶部 7 个一级栏目 + 悬浮二级菜单（符合「不超过三级」约束）。

| 一级 | 路径 | 二级页面 |
| --- | --- | --- |
| 首页｜方舟总览 | `/` | —（看板/简介/入口卡片/轮播） |
| 数字红岩 | `/digital-red` | `/digital-red/manuscript` 狱中八条全息手稿；`/digital-red/relic/:id` 文物详情；`/digital-red/photo-restore` 老照片修复 |
| 非遗匠心 | `/intangible` | `/intangible/:id` 非遗详情；`/intangible/papercut` 剪纸模拟器；`/intangible/print` 版画生成器；`/intangible/crafts` 夏布·竹编文创 |
| AI 造梦 | `/ai-dream` | `/ai-dream/xiaolubu` 小萝卜头对话；`/ai-dream/qa` 知识库问答；`/ai-dream/avatar` 红岩风格头像；`/ai-dream/poem` 狱中诗风写诗 |
| 共创广场 | `/plaza` | `/plaza/work/:id` 作品详情；提交作品用弹窗（广场悬浮按钮 + 各生成器结果弹窗双入口） |
| 云上研学 | `/study-tour` | `/study-tour/vr` 渣滓洞 VR；`/study-tour/map` 打卡地图；`/study-tour/activities` 活动日历 |
| 档案资讯库 | `/archive` | `/archive/article/:id` 资讯详情 |
| 后台审核 | `/admin` | 待审核/已通过/已驳回列表（演示口令登录） |

全局骨架：顶部导航（当前栏目高亮、移动端汉堡菜单）+ 页脚（版权声明、素材授权说明入口、管理员入口）。

公共组件：`WorkCard`（作品卡片）、`FilterBar`（筛选栏）、`SourceCite`（史料来源组件，文物详情、AI 回答、作品详情三处共用）、`StateViews`（加载中/空数据/失败三态组件套件）、`RedRibbon`（红飘带动效）、`SectionTitle`、`Marquee`（轮播）。

数据加载约定：所有页面数据走 `useDataStore` 异步加载流程，统一触发三态组件。

## 五、视觉设计系统（新中式赛博红）

### 5.1 色板（design tokens）

| Token | 色值 | 用途 |
| --- | --- | --- |
| `--red-primary` | `#8B0000` 红梅深红 | 主色：导航、按钮、标题强调、选中态 |
| `--pine-deep` | `#244033` 松林墨绿 | 辅助主色：卡片背景、数据看板、页脚 |
| `--linen-bg` | `#F7F2E9` 夏布米白 | 页面底色 |
| `--ink` | `#2B2118` 暖墨色 | 正文文字 |
| `--gold` | `#C9A05E` 石刻金 | 点缀：分隔线、图标、热度、级别徽章 |
| 语义色 | 成功 `#4E7A5A` / 警告 `#B8860B` / 危险 `#A03A3A` | 状态、驳回理由 |

### 5.2 字体

标题：思源宋体（本地托管 woff2 子集，700 字重，回退系统宋体）；正文：系统无衬线栈（思源黑体/PingFang/微软雅黑，不加载网络字体）。

### 5.3 纹理与装饰（全部原创 SVG）

- 夏布麻布底纹：SVG `feTurbulence` 噪点 + 细织纹，低透明度铺底
- 大足石刻线条：提炼的简约线刻 SVG，用作章节分隔线、卡片四角装饰、表单边框
- 红飘带：SVG 渐变路径，作 hero 与章节标题动效元素

### 5.4 Element Plus 定制

覆写 CSS 变量（`--el-color-primary: #8B0000` 及衍生色阶）；表单/弹窗/表格/日期组件用 Element Plus，hero、卡片、装饰全部自定义 CSS。

### 5.5 动效规范

飘带描边渐显 + 微波动（3s）、光晕呼吸（8s）、页面过渡 200~400ms `cubic-bezier(0.4,0,0.2,1)`；禁用弹跳/回弹；支持 `prefers-reduced-motion` 降级。

### 5.6 素材来源策略（对应毕设附录 E）

文物、非遗图片统一用 AI 生成的插画风格原创素材（标注「示意图」性质）；纹理装饰用 SVG 手绘；字体用 OFL 开源授权。不用网络盗图。

## 六、关键交互实现要点

### 6.1 狱中八条全息手稿（Three.js）

半透明手稿平面 + 加色混合 + 悬浮缓动 + 粒子微尘；raycasting 做八条条目点击热区（悬停高亮 → 点击弹窗：背景故事 + 史料来源）；OrbitControls 旋转缩放。手稿纹理用 Canvas/SVG 原创绘制。

### 6.2 剪纸模拟器（Canvas）

红梅、五角星、江姐剪影三套原创 SVG 底稿；「剪」= 全局合成 `destination-out` 擦除红纸层；**对称折叠模式**（镜像笔画）；完成后导出 PNG + 弹窗一键提交共创广场。

### 6.3 版画生成器 / 老照片修复

第 3 节的 Canvas 管线，参数可微调，输出可保存、可提交广场。

### 6.4 共创广场

- 筛选栏四维组合（分区/品类/主题/排序）+ 搜索 + 以图搜文创（32×32 RGB 直方图欧氏距离比对，返回 Top-N）
- 点赞收藏按用户 UUID 去重，热度公式即时重算
- 作品图片存 IndexedDB，提交后进待审核队列
- 详情页：大图放大、关联史料跳转、研学版导出（Canvas 合成水印「红岩·非遗数字方舟，仅供研学学习，禁止商用」）、同主题推荐
- 审核后台 `/admin`：演示口令登录（默认口令 `hongyan2026`，代码内配置，仅作毕设演示用途，登录态存 sessionStorage）→ 待审核列表 → 通过/驳回（填理由）→ 通过后出现在广场

### 6.5 渣滓洞 VR 漫游

Three.js 自建示意场景：简易几何白模还原院坝 + 牢房格局，第一人称 WASD/拖拽漫游，Web Speech API 合成讲解语音。不嵌第三方全景图（授权风险 + 外链不可控）。

### 6.6 打卡地图

ECharts + 公开 GeoJSON（阿里 DataV，附录 E 标注来源）渲染重庆地图，红色遗址与非遗点位散点标注，点击弹地址/简介/导航提示，与研学活动日历联动高亮。

### 6.7 首页数据看板

统计卡片 + 热门功能热度横向柱状图 + 轮播展区，数据初期取模拟值、后期从 stores 实时聚合。

## 七、错误处理、响应式、测试与文档联动

### 7.1 三态处理（毕设模板硬性要求）

全局 `StateViews` 组件套件（加载中骨架屏 / 空数据引导 / 失败重试按钮），所有列表页统一接入；AI 调用 20s 超时自动降级模拟模式并 Toast 提示；图片加载失败显示原创占位图；路由兜底 404 页。

### 7.2 响应式（375 / 768 / 1440 三档验收）

- 断点：导航 <768 收汉堡菜单；作品网格 4 列 → 2 列 → 1 列；图表自适应容器重绘
- 触屏适配：剪纸模拟器、3D 场景全部支持触摸事件
- 验收：三档宽度逐页截图存档

### 7.3 测试策略

- Vitest 单测覆盖纯逻辑：热度公式、筛选排序、点赞去重、语料匹配打分、直方图相似度
- 手动测试清单：每页三态核对、跨页跳转、点赞持久化、审核全流程、AI 降级链
- 性能：图片 WebP + 懒加载、路由懒加载、Three.js 按需引入；Lighthouse 目标 ≥90、LCP < 2.5s，改前改后截图存档

### 7.4 毕业设计文档联动

- `docs/` 下同步维护两份工作稿：**人机协同节点记录**（模板要求 ≥12 个节点：意图/指令原文/AI 结果/我的判断/调整/留痕）和**设计说明素材**（风格板、线框图、失败方案截图）
- 开发中每次关键迭代存档指令原文与调整过程，最后填写模板时直接取用

## 八、实施阶段划分

| 阶段 | 内容 | 预估 |
| --- | --- | --- |
| 一：基座与视觉系统 | Vite 项目脚手架、design tokens、全局样式、导航路由骨架、公共组件（StateViews/SourceCite/WorkCard…）、SVG 纹理 | 先行 |
| 二：模拟数据 | 6 个 JSON 文件录入（文物/非遗/作品/活动/资讯/语料） | 先行 |
| 三：七大页面 | 首页看板 → 数字红岩 → 非遗匠心 → AI 造梦 → 共创广场 → 云上研学 → 资讯库，逐模块实现 | 主体 |
| 四：AI 服务层 | 前端适配层（Remote/Local）+ Express 代理 + 供应商适配 | 与三并行 |
| 五：后台审核 | `/admin` 审核流 | 三之后 |
| 六：测试与打磨 | Vitest、三档截图、性能优化、404/三态核对 | 收尾 |
| 七：部署 | 构建产物 + 代理部署（云服务器或 Vercel） | 收尾 |

## 九、验收标准

1. 7 大模块 + 后台页面全部可访问，导航 ≤ 两级，无死链
2. 375 / 768 / 1440 三档宽度布局正常，移动端触屏可用
3. 所有列表页三态（加载/空/错误）表现正常，控制台无报错
4. AI 对话双模式可用；断网/无 Key 时自动降级模拟模式，演示不断流
5. 共创广场全流程：筛选 → 详情 → 点赞 → 提交 → 审核 → 展示
6. 史料来源组件覆盖文物详情、AI 回答、作品详情
7. Lighthouse ≥ 90，LCP < 2.5s
8. `docs/` 下节点记录 ≥ 12 条，指令原文、截图编号齐全
9. 部署至公网可访问
