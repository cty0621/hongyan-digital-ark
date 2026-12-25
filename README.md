# 红岩·非遗数字方舟

红岩文化与重庆非遗融合的沉浸式 Web 平台（毕业设计）。

项目以「坚守」为共同精神内核，把红岩人物的信仰之路与重庆非遗匠人的文脉之路并置呈现：可以在首页轮播与散文中感受两种坚守的共鸣，在 3D 人物长廊与数字展厅中浏览史料与工艺，与小萝卜头跨时空对话、向方舟知识库提问，也可以在红忆工坊动手做一件数字文创，或沿着打卡地图完成一场云上研学。

## 目录

- [核心功能](#核心功能)
- [界面预览](#界面预览)
- [技术架构](#技术架构)
- [目录结构](#目录结构)
- [安装与运行指南](#安装与运行指南)
- [环境变量配置](#环境变量配置)
- [测试与构建](#测试与构建)
- [部署说明](#部署说明)
- [后台审核](#后台审核)
- [团队信息](#团队信息)
- [项目文档与数据来源](#项目文档与数据来源)

## 核心功能

网站共设七个一级栏目：**首页、数字红岩、非遗匠心、AI 造梦、共创广场、云上研学、档案资讯库**。

| 栏目 | 页面与主要体验 |
| --- | --- |
| 首页 | 三屏自动轮播：主视觉、Three.js「坚守」文字场景、红岩方舟空间交互面板（板块导览、实时热度榜、实景相机卡、主题配乐）；下方以散文化长文讲述红岩精神与非遗匠心的「坚守」共鸣 |
| 数字红岩 | **红岩人物展馆**：3D 长廊式画廊，7 位红岩人物与非遗互文画像；**狱中八条·全息手稿**：8 条可交互查看与跳转知识库追问；8 件文物详情页与史料来源标注 |
| 非遗匠心 | **重庆非遗文化数字展厅**：加载 `hall.glb` 的第一人称 3D 漫游展厅，展柜、工艺介绍与红岩精神互文弹窗，支持 `?edit=1` 布展模式；**3D 文创数字展厅**：3D 礼盒轮播、匠心工艺叙事、文创精选与盲盒图鉴（盲盒进度每次刷新重置） |
| AI 造梦 | **跨时空对话·小萝卜头**：数字之海与光柱场景、第一人称孩童口吻对话、快捷问题与「查看史料依据」折叠面板；**方舟知识库问答**：中立客观的史料助手，回答附来源；**狱中诗风 AI 写诗**：输入关键词生成七言小诗并导出诗笺 |
| 共创广场 | **红忆工坊**：以珠为链的 3D 手串 DIY「串一串红岩记忆」、以笺为信的 3D 纸雕信笺「给先烈们写一封信」，完成后解锁徽章；**共创作品墙**：30 条作品，支持分类筛选、点赞收藏、提交作品与后台审核流转 |
| 云上研学 | **小萝卜头·狱中微光**：完全离线的五幕 WebGL 交互故事；**红色打卡地图**：基于 ECharts 与重庆 GeoJSON 的 6 个红岩 / 非遗点位；**研学答题·点亮地图**：6 个点位共 24 道题，全部点亮获得「红岩讲解员」徽章（点亮进度刷新 / 重启后归零）；**研学活动日历**：6 场活动，支持状态筛选并与地图联动 |
| 档案资讯库 | 12 篇红岩与非遗资讯，按「文物数字化动态、非遗展览、红色研学政策、红岩研究资讯」分类，每篇标注发布机构与原文链接 |

数据规模：7 位红岩人物、8 件文物、5 项非遗、62 条知识语料、30 条共创作品、12 篇资讯、6 场研学活动、6 个研学点位共 24 道题。

## 界面预览

| 红岩人物展馆 | 重庆非遗文化数字展厅 |
| --- | --- |
| ![红岩人物展馆](docs/collab/screenshots/gal-gallery-1440.png) | ![重庆非遗文化数字展厅](docs/collab/screenshots/hall-orbit-lacquer.png) |
| **跨时空对话·小萝卜头** | **研学答题·点亮地图** |
| ![跨时空对话·小萝卜头](docs/collab/screenshots/xl-scene-1440b.png) | ![研学答题·点亮地图](docs/collab/screenshots/quiz-ui-1440.png) |

## 技术架构

**前端（`web/`）**

- React 18 + Vite 8 + React Router 6
- Tailwind CSS 4 + Ant Design 5
- Zustand 5（用户、聊天、作品、工坊、答题等状态）
- Three.js 0.187 + WebGL（首页「坚守」文字场景、人物长廊、3D 非遗展厅、3D 手串、纸雕信笺、五幕故事）
- ECharts 6（重庆红色打卡地图、活动与答题数据）
- Vitest 5（单元测试）

**后端（`server/`）**

- Node.js ≥ 22 + Express 4 + dotenv
- 统一代理大模型请求，API Key 只保存在服务端，不向浏览器暴露
- 默认使用 DeepSeek（OpenAI 兼容接口，`deepseek-flash`），可通过 `PROVIDER` 切换 Qwen / GLM
- 接口：`GET /api/health`、`POST /api/chat`、`POST /api/poem`；`POST /api/image` 返回 501（未开放），`POST /api/restore` 为预留接口

**AI 对话链路**

1. 前端 `web/src/api/ai.js` 先调用 `web/src/utils/corpus.js` 的 `matchCorpus()`，在本地 62 条结构化语料中按「pattern 长度计分 → 口语别名扩展 → bigram 模糊匹配」召回 Top-3 史料，并按受众隔离方舟问答与小萝卜头语料。
2. 请求经 Vite 代理（开发）或 Nginx 反向代理（生产）发送至 `server/` 的 `/api/chat`。
3. 后端按模式注入 `QA_SYSTEM` / `XIAOLUBU_SYSTEM` / `POEM_SYSTEM` 提示词并转发 DeepSeek，对 JSON 输出做解析容错、空返回重试与历史消息兼容处理；无史料召回时强制来源为空，避免模型编造出处。
4. 后端未启动、未配置 Key 或请求超时时，前端自动降级到本地语料 / 模板回复，并标记为模拟模式，保证离线演示可用。

**数据与状态**

- 静态内容：`web/src/data/*.json`（人物、文物、非遗、语料、作品、资讯、活动、题库）
- 用户状态：Zustand + 浏览器 `localStorage`（作品、手串工坊、设置等）
- 研学答题点亮进度与盲盒收集进度仅保存在内存中，刷新页面或重启后自动归零，适配现场演示

## 目录结构

```text
红岩·非遗数字方舟/
├─ web/                       # React 前端
│  ├─ src/
│  │  ├─ api/                 # AI 请求与降级
│  │  ├─ components/          # 通用组件、聊天、答题、工坊、首页轮播与方舟空间
│  │  ├─ data/                # 人物、文物、非遗、语料等 JSON 数据
│  │  ├─ router/              # 路由与两级导航配置
│  │  ├─ stores/              # Zustand 状态仓库
│  │  ├─ styles/              # 主题 tokens 与页面样式
│  │  ├─ three/               # Three.js 场景脚本
│  │  ├─ utils/               # 语料召回、写诗、热度等纯函数
│  │  └─ views/               # 各业务页面
│  ├─ public/                 # 模型、字体、独立 Three.js 子应用（人物长廊、方舟空间、五幕故事等）
│  ├─ tests/                  # Vitest 测试（11 个文件 / 66 项）
│  └─ package.json
├─ server/                    # Express AI 代理
│  ├─ providers/              # DeepSeek / Qwen 供应商适配
│  ├─ prompts.js              # 三套系统提示词
│  ├─ index.js                # 接口、超时重试与错误处理
│  └─ .env.example            # 环境变量模板（真实 .env 不进 Git）
├─ docs/                      # 设计规格、实施计划、协同记录与页面截图
└─ README.md
```

## 安装与运行指南

### 环境要求

- Node.js ≥ 22（前端与后端一致）
- npm（随 Node.js 安装）
- 现代浏览器（Chrome / Edge，支持 WebGL）

### 1. 启动后端 AI 代理（可选）

```bash
cd server
npm install
copy .env.example .env    # macOS / Linux 使用 cp .env.example .env
# 在 .env 中填写 DEEPSEEK_API_KEY
npm start                 # http://localhost:3000
```

未启动后端或未填写 Key 时，前端 AI 功能会自动使用本地模拟模式，页面仍可正常访问。

### 2. 启动前端

```bash
cd web
npm install
npm run dev               # http://localhost:5173
```

Vite 已配置 `/api` 代理到 `http://localhost:3000`，无需额外处理跨域。

### 3. 常用页面

| 页面 | 地址 |
| --- | --- |
| 首页 | `http://localhost:5173/` |
| 数字红岩（红岩人物展馆） | `http://localhost:5173/digital-red` |
| 狱中八条·全息手稿 | `http://localhost:5173/digital-red/manuscript` |
| 重庆非遗文化数字展厅 | `http://localhost:5173/intangible/hall-3d` |
| 3D 文创数字展厅 | `http://localhost:5173/intangible/papercut` |
| 跨时空对话·小萝卜头 | `http://localhost:5173/ai-dream/xiaoluobu` |
| 方舟知识库问答 | `http://localhost:5173/ai-dream/qa` |
| 狱中诗风 AI 写诗 | `http://localhost:5173/ai-dream/poem` |
| 红忆工坊 | `http://localhost:5173/plaza/workshop` |
| 3D 手串工作室 | `http://localhost:5173/plaza/workshop/bracelet` |
| 3D 纸雕信笺 | `http://localhost:5173/plaza/workshop/postcard` |
| 云上研学·小萝卜头狱中微光 | `http://localhost:5173/story/xiaoluobotou` |
| 红色打卡地图 | `http://localhost:5173/study-tour/map` |
| 研学答题·点亮地图 | `http://localhost:5173/study-tour/quiz` |
| 研学活动日历 | `http://localhost:5173/study-tour/activities` |
| 红岩档案资讯库 | `http://localhost:5173/archive` |
| 后台审核 | `http://localhost:5173/admin` |

## 环境变量配置

环境变量模板位于 `server/.env.example`，复制为 `server/.env` 后填写。`server/.env` 已在 `.gitignore` 中忽略，禁止提交到仓库。

| 变量 | 是否必填 | 说明 | 默认 / 示例 |
| --- | --- | --- | --- |
| `PROVIDER` | 否 | 文本模型供应商：`deepseek` / `qwen` / `glm` | `deepseek` |
| `DEEPSEEK_API_KEY` | 使用 DeepSeek 时必填 | DeepSeek API Key，仅保存在服务端 | 在 `.env` 中填写 |
| `DEEPSEEK_MODEL` | 否 | DeepSeek 模型名 | `deepseek-flash` |
| `DASHSCOPE_API_KEY` | 否 | 通义千问备用 Key（`PROVIDER=qwen` 时使用） | 在 `.env` 中填写 |
| `QWEN_MODEL` | 否 | 通义千问模型名 | `qwen-plus` |
| `GLM_API_KEY` | 否 | 智谱 GLM 备用 Key | 在 `.env` 中填写 |
| `PORT` | 否 | Express 代理监听端口 | `3000` |
| `ARK_API_KEY` | 否 | 火山方舟预留 Key（图片修复备用，当前前端未开放入口） | 在 `.env` 中填写 |
| `ARK_IMAGE_MODEL` | 否 | 豆包图片生成模型（备用） | `doubao-seedream-5-5-261028` |
| `RESTORE_PROVIDER` | 否 | 云端修复引擎占位：`doubao` / `wanx` / `auto` / `local` | `doubao` |
| `WANX_IMAGE_MODEL` | 否 | 通义万相图片编辑模型（备用） | `wanx2.1-imageedit` |

### 依赖清单

- 前端依赖与脚本：`web/package.json`，锁定版本：`web/package-lock.json`
- 后端依赖：`server/package.json`（`express`、`dotenv`）
- 前端无需 `.env` 文件，所有模型密钥由后端统一管理
- 安装命令：分别在 `web/` 与 `server/` 下执行 `npm install`

## 测试与构建

```bash
cd web
npm test          # Vitest：11 个测试文件，66 项测试
npm run build     # 生产构建，产物输出到 web/dist
```

测试覆盖：AI 适配与降级、语料召回与受众过滤、小萝卜头本地兜底、写诗与答题判定、热度/直方图算法、人物与非遗数据校验、工坊手串与徽章持久化、作品审核流转、答题点亮与刷新归零等。

## 部署说明

前端构建产物 `web/dist` 为纯静态文件，可托管至 Nginx、对象存储或任意静态服务器；后端 `server/` 作为独立 Node 服务运行（`npm install --omit=dev` 后 `node index.js`）。生产环境将 `/api/` 反向代理到后端端口（默认 `3000`），并为 SPA 路由配置 `try_files ... /index.html` 回退。API Key 只配置在服务器 `server/.env` 中，不要写入前端代码或提交到 Git。

## 后台审核

访问 `/admin`，演示口令 `hongyan2026`（仅毕业设计演示用途，登录态保存在 `sessionStorage`）。

## 团队信息

| 成员 | 分工 |
| --- | --- |
| 陈婷宇 | 项目负责人；选题、前端工程、Three.js 交互、模型压缩、测试打包与文档 |
| 张倩 | 视觉体验优化 |

## 项目文档与数据来源

- 设计规格：`docs/superpowers/specs/`
- 实施计划：`docs/superpowers/plans/`
- 毕业设计工作稿：`docs/collab/`（人机协同节点记录、设计说明素材、页面截图等）
- 数据与史料参考：红岩联线（<https://www.hongyan.info/>）、重庆市非遗保护中心（<https://www.cqwhysyj.cn/>）、荣昌区人民政府公开非遗清单

> 本项目为高校毕业设计作品，史料与非遗内容均来自公开资料并标注来源，仅用于教学展示与文化传播。