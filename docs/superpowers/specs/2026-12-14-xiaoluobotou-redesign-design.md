# 小萝卜头对话升级设计（吸收 little-radish-chat）

- 日期：2026-12-14
- 状态：已批准（用户确认「全套替换 + 保留注入扩充兜底 + 暖色气泡风 UI」）
- 参考仓库：https://github.com/fiona8798-ux/little-radish-chat（单文件 index.html，MIT 语境下自用参考，只借鉴人设文案与本地回复的创作思路，不复制其代码框架）

## 背景

项目已有小萝卜头对话页（`XiaolubuView.jsx` + 通用 `ChatPanel`，mode="xiaolubu"），走严格史料派路线：前端检索 24 条语料（每条含第一人称 `child` 回答），命中后调 `/api/chat`（server 代理 DeepSeek/GLM），失败或无匹配时用边界语兜底（"这个我不太明白哦"）。该兜底体验生硬。

little-radish-chat 是一个单文件 HTML 对话应用：文学派孩童口吻人设（8 条规则）、9 条动人的本地关键词回复、4 个快捷提问、手机式暖色气泡 UI、DeepSeek 直连。

**目标**：把 little-radish-chat 的人设、本地回复库与交互体验吸收进现有页面，同时保留本项目「史料可查」的立身之本——用 24 条语料为 AI 回答提供史实锚点。

## 决策记录

| 问题 | 决策 |
|---|---|
| 整合范围 | 全套替换：文学派人设 + 9 条回复 + 快捷提问，替换现有史料派实现 |
| 语料去留 | 保留注入 + 扩充兜底：语料仍注入 DeepSeek 作参考；9 条回复并入本地兜底库 |
| UI 风格 | 暖色气泡风：重做对话区为 little-radish-chat 手机气泡视觉，保留项目页头框架 |
| API 调用 | 走 server 代理 `/api/chat`（Key 在 server/.env），不前端直连 |

## 架构

### 1. 人设与回答链路

**人设 prompt**（`server/prompts.js` 的 `XIAOLUBU_SYSTEM` 重写）：采用 little-radish-chat 的 8 条规则（孩童口吻、用很小细节说话、好奇 21 世纪、可反问、每段 3-5 句、绝对禁止政治口号），追加第 9 条桥接规则：

> 如果【史料片段】里提过对方问的事，就按片段讲，不要编造片段之外的史实细节；片段没有的事，老实说不知道。

**链路**（复用现有架构）：

```
用户提问
  → 前端语料匹配（24 条 xiaolubu/both 语料，topK 3）
  → 无匹配：直接本地兜底（不调 LLM）
  → 有匹配 且 设置非 local 模式：POST /api/chat（server 注入文学人设 + 匹配语料片段）
      → 成功：显示回答 + 史料依据折叠
      → 失败（无 Key 503 / 网络 / JSON 解析失败）：本地兜底 + 模拟模式提示
```

### 2. 本地兜底库（两级匹配）

新文件 `web/src/utils/xiaolubu-fallback.js`，纯函数导出，便于单测：

- `LITERARY_REPLIES`：移植 little-radish-chat 的 9 条关键词回复（上学/怕/吃/出去/玩/妈妈/爸爸/朋友/生日）+ `default`。注意：该仓库**无 LICENSE 文件**（默认版权保留），因此文案**必须按其创作思路重写**（细节式孩童口吻、微小物象意象：冰糖、麻雀、蚂蚁等意象可换用类似细节），不得逐字照搬。快捷提问 4 个 chips 属简短功能文本，可保留或微调。
- `fallbackForXiaolubu(question, matched)`：
  1. 语料命中（`matched` 非空）→ 取 `child` 回答（优先带 child 的第一条），带 sources；
  2. 未命中 → 9 条关键词匹配（`String.includes` 关键词）；
  3. 均未命中 → `default` 回复。
  宏观历史评价/政治总结类问题仍返回边界语"这个我不太明白哦，你可以去方舟知识库问问。"：实现为关键词列表（如「评价」「总结」「意义」「精神是什么」），仅当语料未命中时判定的第一优先分支，防止孩童人设被拉进政治话题（语料已命中的正常提问不受影响）。

`web/src/api/ai.js` 的 `composeLocalAnswer` xiaolubu 分支改为调用 `fallbackForXiaolubu`；qa 分支不变。

### 3. UI（暖色手机气泡风）

新组件 `web/src/components/chat/XiaolubuChat.jsx`（独立实现，不改 `ChatPanel`——QA 页与诗页不受影响）：

- 对话区暖米色（#fcf9f4）卡片，圆角气泡：小萝卜头左白底灰字、"我"右侧深灰底米字
- 头部行：圆形"小"头像 + "小萝卜头·宋振中 / 1941-1949 · 最小的烈士" + "8岁"徽章
- 打字三点跳动动画（移植其 CSS 动效）
- 4 个快捷提问 chips（一次点击即发送）：你上过学吗？/ 你害怕吗？/ 每天吃什么？/ 你想出去吗？
- 初始消息："你好，我是小萝卜头。外面是什么样子的？你能跟我说说吗？"
- LLM 回答且带 sources → 显示"查看史料依据"折叠；本地兜底回答无 sources 不显示
- 保留现有 store（`useChatStore` mode="xiaolubu"）与模拟模式提示（`message.info`）
- 输入区沿用 antd Input + 发送/清空按钮（项目现有交互习惯）

`XiaolubuView.jsx`：保留 `SectionTitle` 页头框架，副标题改为「宋振中，狱中长大的孩子——第一人称讲述他的见闻（AI 演绎，关键史实有依据）」，内容区换用 `XiaolubuChat`。

样式：对话卡片样式以 `.xiaolubu-chat-*` 前缀追加到 `web/src/styles/components.css`（现有 chat 组件样式同文件），跟随项目 tokens（`var(--linen-card)` 等）。

### 4. 配置与部署

- `server/.env`：`PROVIDER=deepseek` + `DEEPSEEK_API_KEY=<用户提供>`（参考 `.env.example`）
- 未配 Key / 后端未启动：前端自动降级本地兜底，页面可用
- 后端启动：`cd server && npm start`（用户另行授权启动）

## 改动文件清单

| 文件 | 改动 |
|---|---|
| `server/prompts.js` | `XIAOLUBU_SYSTEM` 重写为文学版 9 条规则 |
| `web/src/utils/xiaolubu-fallback.js`（新） | 9 条文学回复 + 两级匹配纯函数 |
| `web/src/api/ai.js` | `composeLocalAnswer` xiaolubu 分支接 `fallbackForXiaolubu` |
| `web/src/components/chat/XiaolubuChat.jsx`（新） | 暖色气泡 UI + chips + 打字动画 |
| `web/src/views/ai-dream/XiaolubuView.jsx` | 换用新组件、改副标题 |
| `web/tests/xiaolubu-fallback.spec.js`（新） | 两级匹配单测（语料优先/关键词命中/default/政治边界） |

## 错误处理

| 场景 | 行为 |
|---|---|
| 后端未启动 / 未配 Key | `/api/health` 返回 mock → 前端本地兜底，模拟模式徽章 |
| 无语料匹配 | 不调 LLM，直接两级兜底 |
| LLM 返回非 JSON | server 502 → 前端 catch → 本地兜底 |
| LLM 回答不含史料时胡编 | 第 9 条桥接规则约束；仍可能溢出 → 前端无法完全校验，接受此风险（文学派与史料派的固有取舍） |

## 测试

- `web/tests/xiaolubu-fallback.spec.js`（vitest，node 环境）：
  - 语料命中返回 child 与 sources；
  - 语料未命中、文学关键词命中（如"怕"）返回对应文学回复；
  - 均未命中返回 default；
  - 政治总结类问题返回边界语；
  - 空问题返回安全回复。
- 手工验证：本地模式 + 后端 mock 模式下分别试 4 个快捷提问与自由提问。

## 边界与取舍

- 放弃：严格史料派人设与「史料依据全部可查」的严格承诺（副标题已改为「AI 演绎，关键史实有依据」）
- 不影响：QA 页（方舟知识库）仍严格史料派；诗页（PoemView）不变
- 不做：手机框模拟嵌入、语音、多轮记忆优化（现有 store 已够）
