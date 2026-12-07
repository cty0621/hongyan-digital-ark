# Task 1 报告：工程脚手架与基础配置

**Status:** DONE_WITH_CONCERNS

## 一、实现内容

按 `.superpowers/sdd/task-1-brief.md` 逐字实现，建立 根 / web / server 三包结构与 git 仓库：

1. 根目录 `git init`，创建根 `.gitignore`（内容与 brief 一致）。
2. 使用 `npm create vite@latest web -- --template vue`（非交互）创建 Vue 3 + Vite 8 脚手架；创建 `web/.npmrc`（npmmirror 镜像）。
3. 安装依赖：`vue-router@4`、`pinia`、`element-plus`、`echarts`、`three`；开发依赖 `vitest`。
4. 按 brief 原文写入 `web/vite.config.js`（端口 5173、`/api` 代理到 `http://localhost:3000`、别名 `@` → `web/src`、vitest 配置）。
5. `web/package.json` scripts 按 brief 改为 dev/build/preview/test 四项。
6. 按 brief 原文写入 `web/index.html`、`web/src/main.js`、`web/src/App.vue`、`web/src/router/index.js`，以及 3 个样式占位文件。
7. 创建 `server/package.json`、`server/.env.example`（未安装 server 依赖，brief 未要求；`server/index.js` 属后续任务）。
8. 创建 `docs/collab/人机协同节点记录.md`、`docs/collab/设计说明素材.md` 工作稿模板。
9. 创建根 `README.md`。

### 对脚手架模板的清理（非 brief 指定文件）

删除 create-vite 自动生成且已不再引用的示例文件：`web/src/components/HelloWorld.vue`、`web/src/style.css`、`web/src/assets/*`（hero.png、vite.svg、vue.svg）、`web/public/*`（favicon.svg、icons.svg）、`web/README.md`。保留 `.vscode/extensions.json`。

### 版本说明

npm 安装到的实际主版本（2026-12 最新）：Vite 8.4.x、Vitest 5.1.x、Vue 3.5.x、Vue Router 4.6.x、Pinia 4.1.x、Element Plus 2.14.x、ECharts 6.1.x、Three 0.187.x。与计划编写时的版本假设可能不同，但构建/启动均通过。

## 二、验证结果

### 1. `npm run build`（成功）

```
vite v8.4.1 building client environment for production...
✓ 1610 modules transformed.
dist/index.html                     0.55 kB │ gzip:   0.39 kB
dist/assets/index-DXTzn4Xv.css    362.37 kB │ gzip:  48.28 kB
dist/assets/index-BGYVbLYI.js   1,024.41 kB │ gzip: 331.66 kB
✓ built in 417ms
```

产物 `web/dist/` 已生成（index.html + assets），且被 `web/.gitignore` 忽略，未提交。

两条构建警告（非失败）：
- 单个 chunk > 500 kB：Element Plus 全量引入所致（按 brief 的 main.js 写法），后续可优化。
- `INEFFECTIVE_DYNAMIC_IMPORT`：`src/router/index.js` 动态 import `App.vue`，而 `main.js` 已静态导入；为 brief 原文写法，见"问题与顾虑 1"。

### 2. `npm run dev`（成功，已验证后停止）

```
VITE v8.4.1  ready in 248 ms
➜  Local:   http://127.0.0.1:5173/
```

- `GET /` → HTTP 200，标题为「红岩·非遗数字方舟」，包含 `<div id="app"></div>`。
- `GET /src/main.js`、`/src/App.vue`、`/src/router/index.js`、`/src/styles/tokens.css` → 均 200，Vite 转译无报错。
- 停止后确认 5173 端口已释放（LISTENING_AFTER=False）。

### 3. 其他检查

- `web/package.json` scripts 与 brief 完全一致（npm pkg get scripts 已核对）。
- `git check-ignore`：`web/dist`、`web/node_modules`、`server/.env` 均被忽略。
- 提交内容无 `node_modules`、`dist`、`.env`、缓存目录等垃圾文件。
- `npm run test` 脚本存在，但项目暂无测试文件（vitest 无测试时会退出非 0），本任务未要求运行。

## 三、提交

- 提交：`9e2ed14 chore: 初始化工程脚手架与基础配置`（master 分支，首次提交）
- 提交信息与 brief 一致，无 `Co-Authored-By` 或任何 AI 署名。
- 作者：`cty <cty@localhost>`（见顾虑 2）。

## 四、文件清单

新增/修改（45 个文件已提交）：

- 根：`.gitignore`、`README.md`
- web：`web/.gitignore`、`web/.npmrc`、`web/.vscode/extensions.json`、`web/index.html`、`web/package.json`、`web/package-lock.json`、`web/vite.config.js`
- web/src：`main.js`、`App.vue`、`router/index.js`、`styles/tokens.css`、`styles/global.css`、`styles/element-override.css`
- server：`package.json`、`.env.example`
- docs：`docs/collab/人机协同节点记录.md`、`docs/collab/设计说明素材.md`
- 既有项目资料：`docs/superpowers/`（计划与设计规格）、`Web前端开发与交互设计技术文档/`、`红岩·非遗数字方舟-整体方案.md`、`.superpowers/sdd/`（由 `git add -A` 一并提交）

本地 git 配置（不提交）：
- `.git/info/exclude` 增加 `%NODE_HOME%/`，用于屏蔽本机 npm 缓存异常产生的目录。

删除的脚手架示例文件（未提交）：
- `web/src/components/HelloWorld.vue`、`web/src/style.css`、`web/src/assets/{hero.png,vite.svg,vue.svg}`、`web/public/{favicon.svg,icons.svg}`、`web/README.md`

## 五、自审发现（完整性 / 质量 / 纪律）

- **完整性**：brief 列出的全部文件均已创建，且 brief 给出正文的文件逐字照抄；接口要求（三包结构、5173、`web/dist`、`/api` 代理、`@` 别名）均已落实。
- **质量**：生产构建与开发服务器均验证通过；中文路径与中文内容正常；未引入 brief 之外的业务代码。
- **纪律**：提交仅包含已暂存内容，无未暂存代码被误提交；提交信息准确；无 Co-Authored-By；dev 服务验证后已停止。

## 六、问题与顾虑

1. **Brief 路由示例为自引用且无欢迎页（按原文保留）**：`web/src/router/index.js` 将 `/` 指向 `@/App.vue`，而 `App.vue` 只有 `<router-view />`，并未如 brief 文字所述包含"欢迎页"。dev 服务器能正常启动并返回页面，但根路径实际无可视内容，且产生 `INEFFECTIVE_DYNAMIC_IMPORT` 构建警告。因任务要求逐字照抄 brief，未作修改；Task 3 替换完整路由后此问题自然消除。如希望 Task 1 独立可见，可改指向独立 Welcome 组件（需偏离 brief）。
2. **Git 身份缺失**：本机未配置全局 `user.name`/`user.email`，首次提交失败。已在本仓库设置占位身份 `cty <cty@localhost>` 以完成提交；建议用户改为真实身份：
   `git config user.name "真实姓名" && git config user.email "真实邮箱"`（后续可用 `git commit --amend --reset-author` 或重写首个提交）。
3. **用户级 npm 缓存配置异常（环境问题）**：`C:\Users\cty\.npmrc` 中 `cache = "D:\\红岩·非遗数字方舟\\web\\%NODE_HOME%\\node_cache"`，`%NODE_HOME%` 不会被 npm 展开，导致每次 npm 命令都会在仓库内生成字面量 `%NODE_HOME%` 缓存目录（本次共约 193 MB）。已删除该目录并在 `.git/info/exclude` 中忽略，但未修改用户全局配置（超出本任务范围）。建议用户修正，例如：
   `npm config set cache "D:\qq\node-v24.16.0-win-x64\node_cache"`
   否则后续任务执行 `npm install` 时该缓存目录会再次出现在仓库内（虽已本地忽略，不会误提交，但占磁盘）。
4. **构建体积警告**：Element Plus 全量引入使 JS chunk 约 1 MB；当前阶段可接受，后续如需优化可改为按需引入。
5. **版本漂移**：脚手架与依赖均为 2026-12 最新版本，尚未发现兼容问题；若设计规格依赖特定旧版本行为，请在后续任务留意。

## 七、结论

Task 1 的脚手架、配置与文档模板已按 brief 完成，构建与开发服务器验证通过并已提交。上述顾虑均为环境或 brief 自身示例问题，不影响后续任务在本产物上继续开发。

## Fix Round 1

按评审意见修复 P2「根路由空白页」与附带建议「声明 Node 版本」：

1. `web/src/router/index.js`：`/` 由自引用的动态 `import('@/App.vue')` 改为内联最小欢迎组件（含标题与「工程骨架已就绪」提示），消除空白页与 `INEFFECTIVE_DYNAMIC_IMPORT` 警告根源；Task 3 将整体替换为完整路由表。
2. `web/package.json`：顶层新增 `"engines": { "node": ">=22" }`，并执行 `npm install --package-lock-only` 同步 `web/package-lock.json`。

### 验证

- `npm run build`：成功，`✓ 1609 modules transformed`，产物 JS 1,022.60 kB（gzip 331.05 kB）/ CSS 362.37 kB，`✓ built in 436ms`。**`INEFFECTIVE_DYNAMIC_IMPORT` 警告已消失**，仅保留预期的 >500 kB chunk 体积警告。
- 构建产物 JS 已确认包含欢迎页文案「工程骨架已就绪」。
- `npm run dev` 短暂启动：`VITE v8.4.1 ready in 256 ms`，`GET http://localhost:5173/` → HTTP 200 且含 `<div id="app"></div>`；验证后已停止，5173 端口无监听（LISTENING_AFTER=False）。
- `web/package-lock.json` 根包 `engines.node` 为 `>=22`。

### 提交

- 提交：`a96eb1a fix: 修复根路由空白页并声明 Node 版本要求`（master 分支，仅含上述 3 个文件，10 insertions / 1 deletion，无 Co-Authored-By）。

## Fix Round 2

针对复审发现「runtime-only 构建下 `template` 字符串不生效、根路径仍空白」的问题：

1. `web/src/router/index.js`：Welcome 组件由 `template` 字符串改为 `h()` 渲染函数（从 `vue` 导入 `h`），纯 runtime 渲染，无需模板编译器；路由结构不变，Task 3 将整体替换。

### 验证

- `npm run build`：成功，`✓ 1609 modules transformed`，产物 `dist/assets/index-GqaBNskE.js` 1,022.61 kB（gzip 331.04 kB）、`dist/assets/index-DXTzn4Xv.css` 362.37 kB，`✓ built in 1.00s`。
- 警告检查：无 `INEFFECTIVE_DYNAMIC_IMPORT`，无 Vue 相关警告，仅剩预期的 >500 kB chunk 体积警告。
- `grep -l "工程骨架已就绪" dist/assets/*.js` → 匹配 `dist/assets/index-GqaBNskE.js`，确认欢迎文案已打包进 JS 产物（非仅 HTML 外壳）。

### 提交

- 提交：`77f952c fix: 欢迎页改用 h() 渲染函数（runtime-only 构建兼容）`（master 分支，仅含 `web/src/router/index.js`，8 insertions / 1 deletion，无 Co-Authored-By）。
