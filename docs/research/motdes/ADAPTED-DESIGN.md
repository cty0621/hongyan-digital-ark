# 参考页提取报告与红岩适配设计

## 一、参考页（motdes.com 作品详情）交互模型

提取方式：puppeteer-core + Edge 无头浏览器（DOM 样式树 / CSS 关键帧 / 滚动行为采样 / 交互元素清单）。原始数据见同目录 JSON。

### 页面结构（detail workspace）
```
暗色 backdrop（#000 canvas + 淡入动画）
└─ detailDialog（居中，圆角 24px，阴影 0 24px 80px）
   ├─ workStage 左侧（约 62% 宽，独立纵向滚动 1029px）
   │   └─ 作品截图 3×2 网格（每张 448×376，absolute 定位，object-fit: cover）
   ├─ panelColumn 右侧（400px，独立纵向滚动 1605px）
   │   ├─ 「作品预览」小标签
   │   ├─ h1 标题逐词短语（每个词一个 inline-block span：Chocolate / Bars，28.8px/600/letterSpacing -1px）
   │   ├─ 类型标签（网页模板）
   │   ├─ 描述文本逐词短语（textPhrase 同款 span）
   │   └─ 操作按钮（复制 352×48 / 分享 130×44）
   └─ 底部「你可能还喜欢」
       └─ 6 张横向卡片（276×197）横排出视口 → 横向滚动 + 滚到底回弹动画（translate(-12px)）
```

### 设计系统
- 配色：canvas #000 / surface #111·#171717 / text #ededed·#f5f5f5 / accent 紫 #6100ff
- 字体：EraGeist（回退 PingFang/雅黑），正文 14px，标题 28.8px 600 字重
- 圆角：6 / 10 / 16 / 24 / pill(999)
- 阴影：popover 0 12px 32px / modal 0 24px 80px

### 交互清单
| 交互 | 机制 |
| --- | --- |
| 浮层入场 | backdrop 0%→opacity:1 淡入 + 内容 module-enter 淡入 |
| 标题/描述逐词浮现 | 每词 inline-block span + 父级 overflow 遮罩 + 依次 translateY 揭示（stagger） |
| 左栏截图画廊 | 网格静态展示，容器内独立滚动 |
| 底部相关作品 | 横向滚动条 + 拖拽 + 滚到头 bounce 回弹提示（keyframes: 45% translate(-12px)） |
| 预览视频 | loop muted 自动播放（autoplay=false 需交互后播放） |

## 二、红岩适配设计（首页第一屏 =「方舟工作台」）

结构与交互 100% 对齐参考页，内容与视觉全部换为红岩主题：

### 布局（桌面 ≥1024px）
```
HeroWorkspace（全宽暗色区，松林墨绿黑 #16281F 底 + 夏布纹理暗纹）
├─ 左侧 stage（62%）：精选画廊 3×2
│   6 张图 = 3 文物（狱中八条手稿/小萝卜头铅笔/狱中绣红旗）+ 3 非遗（版画/剪纸/夏布）
│   数据源：relics.json + intangible.json 的 cover 字段（img() 自动占位回退）
├─ 右侧 panel（38%）
│   ├─ 小标签「红岩 · 非遗数字方舟」
│   ├─ h1 逐词浮现：「红岩」「·」「非遗」「数字方舟」四个 span
│   ├─ 类型标签：红色教育 · 非遗美学 · AI 互动
│   ├─ 描述逐句浮现：「以非遗为舟，载红岩精神。」「以 AI 为桥，跨时空对话。」
│   └─ 两个 CTA：进入数字红岩（红梅深红实心）/ 与小萝卜头对话（描金描边）
└─ 底部横滚轮播「方舟精选」
    6 张 WorkCard（276×197 封图+标题+热度），横向滚动 + 拖拽 + 回弹提示
```

### 视觉映射
| 参考站 | 红岩版 |
| --- | --- |
| 黑 #000 / #111 | 松林墨绿黑 #16281F / #1E3328 |
| 白字 #ededed | 米白 #F7F2E9 |
| 紫 accent #6100ff | 红梅深红 #8B0000（主）+ 石刻金 #C9A05E（点缀） |
| EraGeist | 思源宋体（标题）/ 系统无衬线（正文） |
| 圆角 16/24 | 沿用 tokens --radius-card 10px，工作台容器 16px |

### 逐词浮现实现
- 每个词/句一个 span.wv，初始 transform: translateY(110%) + 父 span 包 overflow:hidden
- onMounted 后 requestAnimationFrame 逐个加 .on 类（stagger 90ms），transition: transform .6s cubic-bezier(.22,1,.36,1), opacity .4s
- prefers-reduced-motion 时直接全部显示

### 横滚轮播实现
- flex 横排 overflow-x:auto + scrollbar 隐藏 + 触屏拖拽原生
- scrollend 事件检测到右边缘 → 触发一次 bounce keyframes（translateX -12px 回弹）
- 桌面 hover 卡片上浮 + 阴影

### 响应式
- ≥1024px：双栏（62/38）+ 底部横滚
- 768~1024：双栏收窄（1fr 1fr），画廊 2 列
- <768px：单列堆叠（先画廊后面板），底部横滚保留，卡片 240px

### 数据与图片
- 全部数据走既有 stores（relics/intangible/works），零新增数据结构
- 图片用 img() 回退——用户供图后自动生效
