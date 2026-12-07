# Task 2 报告：设计系统与纹理资源

## 状态

DONE_WITH_CONCERNS

- Commit：`54f70b2 feat: 设计系统 tokens 与原创纹理资源`
- 分支：master（本地，未推送）
- 变更：8 files changed, 182 insertions(+), 3 deletions(-)

## 实现内容

1. `web/src/styles/tokens.css`：全站唯一色板（新中式赛博红）、字阶、间距、圆角/阴影、动效、字体栈，以及 `@font-face` 声明。原 Task 1 占位注释已替换。
2. `web/src/styles/global.css`：全局 reset、夏布纹理底色、标题字体、链接、页面容器、石刻分隔线、夏布卡片、按钮三态、徽章、光晕呼吸动效、路由过渡、`prefers-reduced-motion` 降级。
3. `web/src/styles/element-override.css`：Element Plus 主色/辅助色/圆角/字体覆写，按钮、对话框、消息、表头样式。
4. 四个原创 SVG：
   - `web/src/assets/decor/linen.svg`（feTurbulence 夏布织纹）
   - `web/src/assets/decor/stone-line.svg`（石刻莲纹分隔线）
   - `web/src/assets/decor/red-ribbon.svg`（红飘带渐变路径）
   - `web/src/assets/decor/logo.svg`（方舟 + 红梅简形 logo）
5. 标题字体子集 `web/src/assets/fonts/NotoSerifSC-Bold.woff2`（Noto Serif SC Bold 700，SIL OFL）。
6. 自审脚本比对：上述 7 个文本/矢量文件与 brief 代码块逐字一致（`ALL MATCH`，字符数逐一相等），未改动一字。
7. `web/src/main.js` 中 Task 1 已预置三个 CSS 的 import，本任务无需改动入口。

## 字体子集执行记录

- pip：`fonttools 4.69.1`、`brotli 1.2.1`（清华镜像安装成功）。
- 字符集提取：遍历 `web/src/**/*.*` 中所有汉字，`chars: 93`。
  - 说明：当前项目仅有 Task 3 骨架欢迎页文案，字符数少是 brief 已注明的正常情况（brief 预期 N > 2000 指文案录入后的状态），后续任务需按 brief 补跑一次子集命令。
- **源字体下载路径偏离 brief（需知悉）**：
  - brief 指定 `https://cdn.jsdelivr.net/gh/notofonts/noto-cjk@main/Serif/OTF/SimplifiedChinese/NotoSerifSC-Bold.otf` 返回 **404**（noto-cjk 仓库使用 Git LFS，jsDelivr 的 GitHub 端点不提供 LFS 文件）。
  - 按指示检查备选：BootCDN 无 Noto Serif SC 字体库（库 API 404）；npmmirror `-/binary/` 根目录 99 个条目中无任何字体/noto/google 目录；`-/binary/noto-cjk/` 404。
  - 最终采用国内可用的 npm 镜像/CDN 路径，获取同一官方字体（Google Fonts 发布的 Noto Serif SC 700 static TTF，由官方 Expo Google Fonts 包分发）：
    `https://cdn.jsdelivr.net/npm/@expo-google-fonts/noto-serif-sc@0.4.4/700Bold/NotoSerifSC_700Bold.ttf`
  - 下载文件 14,806,580 字节；元数据校验：家族 `Noto Serif SC`、字重 700。
  - **后续补跑建议使用此 URL**（原 brief URL 已失效），输入为 TTF 而非 OTF，`pyftsubset` 命令其余参数不变。
- 子集命令：`pyftsubset NotoSerifSC-Bold.ttf --text-file=charset.txt --output-file=src/assets/fonts/NotoSerifSC-Bold.woff2 --flavor=woff2`
- 产物校验：`NotoSerifSC-Bold.woff2` 大小 **19,720 字节（19.3KB）**；family `Noto Serif SC` / subfamily `Bold`，94 glyphs、93 cmap 条目，字符集内 93 字全部覆盖，无缺失。
- 中间文件 `web/.fontwork/`（源 TTF、临时 JSON）与 `web/charset.txt` 已清理，未提交。

## 验证结果

### dev 启动（Step 6）

```
VITE v8.4.1  ready in 562 ms
➜  Local:   http://localhost:5173/
```

- 启动无报错，日志无 warning/error。
- HTTP 探测（dev server）：
  - `/` → 200 text/html，含 `<div id="app"></div>` 与 `/src/main.js`
  - `/src/main.js` → 200
  - `/src/styles/tokens.css` → 200（已转换为 Vite 模块，`@font-face` URL 重写为 `/src/assets/fonts/NotoSerifSC-Bold.woff2`）
  - `/src/styles/element-override.css` → 200
  - `/src/assets/fonts/NotoSerifSC-Bold.woff2` → 200 `font/woff2`，19,720 bytes
  - 四个 SVG → 均 200 `image/svg+xml`
- 说明：`global.css` 中两个小于 4KB 的 SVG 背景被 Vite 自动内联为 data URI（默认 assetsInlineLimit=4096），属预期优化；原始 SVG 文件保留在 `assets/decor/`。
- 验证后已停止 dev 服务器，Vite 残留子进程（PID 41888）已强制结束，5173 端口已释放。
- **未生成截图** `docs/collab/screenshots/T2-设计系统.png`：按控制器指示，本任务不做浏览器截图，由控制器后续统一截图。

### 生产构建（附加自审）

- `npm run build` 成功，`✓ built in 797ms`。
- 产物含 `dist/assets/NotoSerifSC-Bold-8MFMJxvD.woff2`（19.72KB），字体引用被正确重写并打包。
- 仅有既有 Element Plus 体积告警（chunk > 500KB），与本任务无关。

## 文件清单（已提交）

- `web/src/styles/tokens.css`（M）
- `web/src/styles/global.css`（M）
- `web/src/styles/element-override.css`（M）
- `web/src/assets/decor/linen.svg`（A）
- `web/src/assets/decor/stone-line.svg`（A）
- `web/src/assets/decor/red-ribbon.svg`（A）
- `web/src/assets/decor/logo.svg`（A）
- `web/src/assets/fonts/NotoSerifSC-Bold.woff2`（A，19,720 bytes）

## 自审发现

1. 7 个文件与 brief 逐字一致，无拼写/缩进偏差（脚本自动比对）。
2. 三个 CSS 已在 `main.js` 中被 import，样式生效链路完整。
3. `tokens.css` 的 `@font-face` 相对路径 `../assets/fonts/` 与文件实际位置一致，dev/build 均能正确解析。
4. `global.css` 引用的 `../assets/decor/linen.svg`、`stone-line.svg` 均存在且可访问。
5. 未修改 brief 之外的任何文件；提交仅包含暂存区指定的 styles/assets。

## 问题与顾虑

1. **字符集过小（93 字）**：woff2 仅 19.3KB，当前欢迎页标题中 `· 、 ， ……` 等标点不在子集内（brief 正则只提取汉字），会回退到系统字体；同时后续任务新增文案将缺少对应字形，标题会回退到 `Songti SC/STSong/SimSun`。**后续任务必须补跑子集命令**，建议届时把正则扩展为包含 ASCII 与标点以覆盖标题混排；否则每次新文案都需重跑。
2. **字体源与 brief 不同**：原 noto-cjk GitHub URL 因 LFS 404，改用 `@expo-google-fonts/noto-serif-sc@0.4.4` 的 NotoSerifSC_700Bold.ttf（同一官方字体、静态 700 权重，OFL 授权）。产物校验一致；后续补跑请使用报告中给出的可用 URL，不要沿用 brief 的失效 URL。
3. **截图缺失**：按控制器指示未截图，仅完成 dev 启动与控制台日志验证；视觉核对由控制器后续统一截图执行。
4. 浏览器 `F12` 控制台无法在本环境直接读取；已通过 dev 日志无报错 + 所有资源 HTTP 200 + 生产构建成功三重验证。若需要浏览器控制台级别确认，请控制器在截图时顺带检查。
