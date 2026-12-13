# 红岩人物展馆设计（Print Gallery 风格改造）

- 日期：2026-12-14
- 状态：已批准（用户确认设计呈现）
- 参考：motdes.com 作品「Print Gallery」的演示视频（7 秒，4 帧程序化分析），资源存于 `docs/research/motdes-print-gallery/`

## 背景

`/digital-red` 页面现为 8 件文物网格 + 图文详情。毕设方案要求该页为「红岩人物展馆」：7 位红岩人物分类导航 + 非遗风格人物卡片 + 3D 书籍弹窗 + 小萝卜头【沉浸式读故事】入口。用户指定页面视觉参照 Print Gallery 的设计语言。

Print Gallery 设计语言（从演示视频帧提取，非像素级克隆）：
- 底色：暖米白纸感 `#f7eedd`；画廊卡片：米黄圆角 `#edd9b9`
- 高亮块：明黄 `#fbe260`（横贯横带 + 结尾居中大黄块）
- 文字：深紫灰 `#352f4b`；点缀：柔和粉 `#e9ada9`、链接蓝 `#377ad4`

## 页面结构（自上而下）

1. **头部 hero**：暖米白底，明黄小标签（如「红岩精神 × 巴渝非遗」）+ 深紫灰大标题「红岩人物展馆」+ 副标题「以生命坚守信仰，以一生坚守手艺——『坚守』是红岩精神与巴渝非遗的共同内核」+ 明黄小标签点缀
2. **人物分类筛选**：胶囊 chips——全部 / 江姐 / 小萝卜头 / 许云峰 / 成岗 / 双枪老太婆 / 华子良 / 彭松涛；选中态明黄底深紫灰字，未选中米黄描边；点击切换筛选（`useState`）
3. **人物卡片网格**：米黄圆角卡，桌面 3 列 / 平板 2 列 / 手机 1 列。每卡：
   - 人物画像（非遗剪纸/版画风，`/assets/img/people/<id>.png`，缺失走项目占位图回退）
   - 姓名 + 生卒年 + 一句精神寓意（如「一针一线，坚贞不屈」）
   - 匹配非遗小标签（如「蜀绣」）
   - hover：上浮 + 光影（项目 `--shadow-float`）
   - 小萝卜头卡片额外带【沉浸式读故事】角标按钮
4. **明黄「坚守」横带**：先烈的坚守 × 匠人的坚守互文区（Print Gallery 明黄横带风格，深紫灰文字）
5. **点击卡片 → 人物详情弹窗**（antd Modal，米白底）：生平 / 事迹 / 精神解读 / 匹配非遗与对应文创（方案表格数据）/ 来源引用（语料 source）；小萝卜头弹窗含【沉浸式读故事】按钮（Link 到 `/story/xiaoluobotou`，SP2 开发前该路由为占位页）
6. **页面底部**：「文物与旧址」次级入口（现有 8 件文物网格 + 详情页继续可用，feature-entries 保留狱中八条手稿入口）

## 数据设计

新建 `web/src/data/people.json`（7 条），结构：

```json
{
  "id": "jiangjie",
  "name": "江姐",
  "fullName": "江竹筠",
  "years": "1920—1949",
  "motto": "一针一线，坚贞不屈",
  "intangible": "蜀绣",
  "product": "蜀绣红梅手串、红梅折扇",
  "image": "/assets/img/people/jiangjie.png",
  "intro": "（一句话生平，约 40 字）",
  "deeds": "（事迹段，约 120 字，依据语料库）",
  "spirit": "（精神解读段，约 80 字）",
  "source": { "title": "来源标题", "url": "来源链接" }
}
```

人物清单与非遗/文创/寓意按方案表格：江姐(蜀绣)、小萝卜头(荣昌陶/梁平木版年画/重庆剪纸)、许云峰(奉节木雕/掐丝珐琅)、成岗(传统篆刻火漆)、双枪老太婆(重庆竹编)、华子良(重庆大漆工艺)、彭松涛(木版年画)。文案依据 `web/src/data/corpus.json` 既有史料与常识撰写，不虚构史实。

## 视觉 tokens（`web/src/styles/tokens.css` 追加）

```css
--yellow-accent: #fbe260;   /* 明黄高亮 */
--yellow-soft: #f4e7a8;     /* 明黄浅 */
--ink-purple: #352f4b;      /* 深紫灰文字 */
--card-cream: #edd9b9;      /* 米黄卡片 */
```

样式类以 `.people-*` 前缀追加到 `components.css` / `views.css`（按现有分工）。

## 组件与文件

| 文件 | 责任 |
|---|---|
| `web/src/data/people.json`（新） | 7 位人物数据 |
| `web/src/components/people/PersonCard.jsx`（新） | 单张人物卡片（含故事角标） |
| `web/src/components/people/PersonModal.jsx`（新） | 人物详情弹窗 |
| `web/src/views/digital-red/DigitalRedView.jsx`（改） | 页面组装：hero + 筛选 + 网格 + 黄带 + 文物区保留 |
| `web/src/utils/people.js`（新） | `filterPeople(people, category)` 纯函数 + 数据校验 |
| `web/src/styles/tokens.css`（改） | 4 个新色变量 |
| `web/src/styles/components.css` / `views.css`（改） | `.people-*` 样式 |
| `web/src/router/index.jsx`（改） | 新增占位路由 `/story/xiaoluobotou`（SP2 前为「故事页开发中」占位组件） |
| `web/src/views/story/XiaoluobotouStoryView.jsx`（新，占位） | SP2 开发前的占位页 |
| `web/tests/people.spec.js`（新） | 筛选逻辑 + 数据完整性单测 |

## 边界与取舍

- **不做**：3D 立体书籍弹窗（方案要求，但项目 3D 书架为独立静态页；弹窗先用图文 Modal，3D 书籍列为后续增强——如用户坚持可另行安排）；盲盒（SP4）
- **做**：故事入口按钮 + 占位路由（SP2 直接替换）
- 现有文物功能不破坏：底部保留入口，RelicDetailView 不动
- 人物画像素材：用户自供图片方案沿用（缺失自动回退占位图，不阻塞页面）
