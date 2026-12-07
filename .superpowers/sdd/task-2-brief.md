### Task 2: 设计系统与纹理资源

**Files:**
- Create: `web/src/styles/tokens.css`、`web/src/styles/global.css`、`web/src/styles/element-override.css`、`web/src/assets/decor/linen.svg`、`web/src/assets/decor/stone-line.svg`、`web/src/assets/decor/red-ribbon.svg`、`web/src/assets/decor/logo.svg`、`web/src/assets/fonts/NotoSerifSC-Bold.woff2`

**Interfaces:**
- Produces: CSS 变量（见下），供所有页面使用；`RedRibbon.vue` 等组件（Task 4）直接引用这些 SVG 资源。

- [ ] **Step 1: 编写 tokens.css（全站唯一色板来源）**

```css
:root {
  /* 色板：新中式赛博红 */
  --red-primary: #8B0000;
  --red-deep: #5C0000;
  --red-soft: #A93226;
  --pine-deep: #244033;
  --pine-dark: #16281F;
  --linen-bg: #F7F2E9;
  --linen-card: #FCF9F2;
  --ink: #2B2118;
  --ink-secondary: #6B5F52;
  --gold: #C9A05E;
  --gold-soft: #E4D3B0;
  --success: #4E7A5A;
  --warning: #B8860B;
  --danger: #A03A3A;
  /* 字阶 */
  --fs-hero: clamp(2rem, 4.5vw, 3.25rem);
  --fs-h1: clamp(1.5rem, 3vw, 2.25rem);
  --fs-h2: clamp(1.25rem, 2.2vw, 1.625rem);
  --fs-h3: 1.125rem;
  --fs-body: 1rem;
  --fs-small: 0.875rem;
  --fs-tiny: 0.75rem;
  /* 间距 */
  --sp-page: clamp(1rem, 4vw, 4rem);
  --sp-section: clamp(2rem, 6vw, 5rem);
  --sp-card: 1.25rem;
  --gap-grid: 1.25rem;
  /* 圆角与阴影 */
  --radius-card: 10px;
  --radius-btn: 6px;
  --shadow-card: 0 2px 12px rgba(43, 33, 24, 0.08);
  --shadow-float: 0 8px 28px rgba(43, 33, 24, 0.16);
  /* 动效 */
  --ease-out: cubic-bezier(0.4, 0, 0.2, 1);
  --dur-fast: 200ms;
  --dur-mid: 300ms;
  --dur-slow: 400ms;
  /* 字体栈 */
  --font-title: 'NotoSerifSC-Bold', 'Songti SC', 'STSong', 'SimSun', serif;
  --font-body: 'Source Han Sans SC', 'PingFang SC', 'Microsoft YaHei', 'Noto Sans SC', sans-serif;
}

@font-face {
  font-family: 'NotoSerifSC-Bold';
  src: url('../assets/fonts/NotoSerifSC-Bold.woff2') format('woff2');
  font-weight: 700;
  font-display: swap;
}
```

- [ ] **Step 2: 编写 global.css**

```css
* { box-sizing: border-box; margin: 0; padding: 0; }

html { scroll-behavior: smooth; }

body {
  font-family: var(--font-body);
  color: var(--ink);
  background-color: var(--linen-bg);
  background-image: url('../assets/decor/linen.svg');
  background-size: 360px;
  line-height: 1.7;
  font-size: var(--fs-body);
}

h1, h2, h3, .serif { font-family: var(--font-title); color: var(--red-primary); }

a { color: var(--red-primary); text-decoration: none; }
a:hover { color: var(--red-soft); }

img { max-width: 100%; display: block; }

/* 页面容器：全站统一 */
.page-container { max-width: 1200px; margin: 0 auto; padding: var(--sp-section) var(--sp-page); }
.page-container > * + * { margin-top: var(--sp-section); }

/* 石刻线条分隔线 */
.stone-divider {
  height: 28px;
  background: url('../assets/decor/stone-line.svg') center / contain no-repeat;
  margin: var(--sp-section) 0;
  opacity: 0.85;
}

/* 夏布纹理卡片 */
.linen-card {
  background: var(--linen-card);
  background-image: url('../assets/decor/linen.svg');
  background-size: 300px;
  border: 1px solid var(--gold-soft);
  border-radius: var(--radius-card);
  box-shadow: var(--shadow-card);
  padding: var(--sp-card);
}

/* 按钮三态 */
.btn { display: inline-flex; align-items: center; gap: 0.5em; padding: 0.55em 1.4em; border: none; border-radius: var(--radius-btn); font-size: var(--fs-body); cursor: pointer; transition: all var(--dur-fast) var(--ease-out); font-family: var(--font-body); }
.btn-primary { background: var(--red-primary); color: #F7F2E9; }
.btn-primary:hover { background: var(--red-deep); }
.btn-outline { background: transparent; color: var(--red-primary); border: 1px solid var(--red-primary); }
.btn-outline:hover { background: rgba(139, 0, 0, 0.06); }
.btn:disabled { opacity: 0.5; cursor: not-allowed; }

/* 徽章 */
.badge { display: inline-block; padding: 0.15em 0.7em; border-radius: 999px; font-size: var(--fs-tiny); }
.badge-red { background: rgba(139, 0, 0, 0.1); color: var(--red-primary); }
.badge-gold { background: rgba(201, 160, 94, 0.18); color: #8A6A2F; }
.badge-green { background: rgba(78, 122, 90, 0.14); color: var(--success); }

/* 光晕呼吸动效 */
.glow-pulse { animation: glowPulse 8s ease-in-out infinite; }
@keyframes glowPulse {
  0%, 100% { opacity: 0.55; }
  50% { opacity: 1; }
}

/* 页面进入过渡 */
.fade-enter-active, .fade-leave-active { transition: opacity var(--dur-mid) var(--ease-out); }
.fade-enter-from, .fade-leave-to { opacity: 0; }

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; }
}
```

- [ ] **Step 3: 编写 element-override.css（Element Plus 主题覆写）**

```css
:root {
  --el-color-primary: #8B0000;
  --el-color-primary-light-3: #A93226;
  --el-color-primary-light-5: #B85A4C;
  --el-color-primary-light-7: #D3A39A;
  --el-color-primary-light-8: #E5C8C2;
  --el-color-primary-light-9: #F5E8E6;
  --el-color-primary-dark-2: #5C0000;
  --el-color-success: #4E7A5A;
  --el-color-warning: #B8860B;
  --el-color-danger: #A03A3A;
  --el-border-radius-base: 6px;
  --el-font-family: var(--font-body);
}

.el-button--primary { font-family: var(--font-body); }
.el-dialog { border-radius: var(--radius-card); }
.el-dialog__title { font-family: var(--font-title); color: var(--red-primary); }
.el-message { border-radius: var(--radius-btn); }
.el-table th { background: rgba(139, 0, 0, 0.04) !important; color: var(--red-primary); }
```

- [ ] **Step 4: 编写四个原创 SVG 资源**

`web/src/assets/decor/linen.svg`（夏布麻布纹理，feTurbulence 织纹）：

```svg
<svg xmlns="http://www.w3.org/2000/svg" width="360" height="360">
  <filter id="cloth">
    <feTurbulence type="fractalNoise" baseFrequency="0.9 0.55" numOctaves="2" seed="7" result="noise"/>
    <feColorMatrix in="noise" type="matrix" values="0 0 0 0 0.55  0 0 0 0 0.51  0 0 0 0 0.46  0 0 0 0.045 0"/>
  </filter>
  <rect width="360" height="360" filter="url(#cloth)"/>
  <g stroke="#8A7A5F" stroke-opacity="0.10" stroke-width="1">
    <line x1="0" y1="18" x2="360" y2="18"/><line x1="0" y1="54" x2="360" y2="54"/>
    <line x1="0" y1="90" x2="360" y2="90"/><line x1="0" y1="126" x2="360" y2="126"/>
    <line x1="0" y1="162" x2="360" y2="162"/><line x1="0" y1="198" x2="360" y2="198"/>
    <line x1="0" y1="234" x2="360" y2="234"/><line x1="0" y1="270" x2="360" y2="270"/>
    <line x1="0" y1="306" x2="360" y2="306"/><line x1="0" y1="342" x2="360" y2="342"/>
  </g>
</svg>
```

`web/src/assets/decor/stone-line.svg`（大足石刻线刻分隔，中为莲纹，两侧蔓草线）：

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 28">
  <g fill="none" stroke="#C9A05E" stroke-width="1.6" stroke-linecap="round">
    <path d="M0 14 H180"/>
    <path d="M480 14 H300"/>
    <path d="M240 4 c-7 0 -12 4 -12 10 s5 10 12 10 s12 -4 12 -10 s-5 -10 -12 -10"/>
    <path d="M196 14 c-8 -6 -8 -12 0 -18 M196 14 c8 -6 8 -12 0 -18" opacity="0.7"/>
    <path d="M284 14 c8 -6 8 -12 0 -18 M284 14 c-8 -6 -8 -12 0 -18" opacity="0.7"/>
  </g>
</svg>
```

`web/src/assets/decor/red-ribbon.svg`（红飘带，渐变描边路径）：

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 90">
  <defs>
    <linearGradient id="ribbonGrad" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#A93226"/>
      <stop offset="0.5" stop-color="#8B0000"/>
      <stop offset="1" stop-color="#5C0000"/>
    </linearGradient>
  </defs>
  <path d="M0 60 C 80 15, 150 85, 240 45 S 400 10, 470 50 S 570 55, 600 35"
        fill="none" stroke="url(#ribbonGrad)" stroke-width="7" stroke-linecap="round"/>
</svg>
```

`web/src/assets/decor/logo.svg`（方舟 + 红梅简形 logo）：

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <path d="M8 40 L32 16 L56 40 V50 H8 Z" fill="#8B0000"/>
  <path d="M32 16 v24" stroke="#F7F2E9" stroke-width="2.5"/>
  <path d="M20 40 v10 M44 40 v10" stroke="#244033" stroke-width="3" stroke-linecap="round"/>
  <circle cx="32" cy="10" r="3.2" fill="#C9A05E"/>
</svg>
```

- [ ] **Step 5: 生成标题字体子集（思源宋体 700）**

```bash
cd "D:\红岩·非遗数字方舟\web"
pip install fonttools brotli -i https://pypi.tuna.tsinghua.edu.cn/simple
curl -L -o /tmp/NotoSerifSC-Bold.otf "https://cdn.jsdelivr.net/gh/notofonts/noto-cjk@main/Serif/OTF/SimplifiedChinese/NotoSerifSC-Bold.otf"
# 提取 src 下所有中文汉字为字符集（含 data/*.json 文案）
python - <<'EOF'
import glob, re
chars = set()
for f in glob.glob('src/**/*.*', recursive=True):
    try: text = open(f, encoding='utf-8').read()
    except Exception: continue
    chars.update(re.findall(r'[\u4e00-\u9fff]', text))
open('charset.txt', 'w', encoding='utf-8').write(''.join(sorted(chars)))
print('chars:', len(chars))
EOF
pyftsubset /tmp/NotoSerifSC-Bold.otf --text-file=charset.txt \
  --output-file=src/assets/fonts/NotoSerifSC-Bold.woff2 --flavor=woff2
```

Expected: 输出 `chars: N`（N > 2000），生成 woff2 文件约 300~800KB。若字符集太少（任务后段文案未录入），后续任务补跑一次此命令即可。

- [ ] **Step 6: 验证**

```bash
cd "D:\红岩·非遗数字方舟\web" && npm run dev
```

浏览器打开 http://localhost:5173：页面底色为米白并带麻布纹理；`F12` 控制台无报错。截图存档 `docs/collab/screenshots/T2-设计系统.png`。

- [ ] **Step 7: 提交（须先向用户确认）**

```bash
git add web/src/styles web/src/assets && git commit -m "feat: 设计系统 tokens 与原创纹理资源"
```

