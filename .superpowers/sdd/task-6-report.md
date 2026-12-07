# Task 6 报告：基础数据 JSON + useDataStore

## 状态

DONE_WITH_CONCERNS（数据、代码与校验均完成；两处与 brief 文字表述的偏差见「问题与顾虑」，均以 brief 明细表/具体代码为准）

- 提交：`e88bbbe` `feat: 基础模拟数据（文物/非遗/作品/活动/资讯/语料）与数据仓库`
- 仅暂存并提交本任务 8 个新文件，未触碰 `HomeView.vue` 既有修改与其他未跟踪文件

## 实现内容

### 1. 六个数据 JSON（`web/src/data/`）

| 文件 | 条目 | 说明 |
| --- | --- | --- |
| `relics.json` | 8 | r01–r08，字段与 brief 完整示例一致；cover 为 `assets/img/relics/*.webp` 相对路径；source 均为 hongyan.info |
| `intangible.json` | 5 | i01–i05，含 category/area/level/desc/cover/red_story |
| `works.json` | 30 | w01–w30；view/like/type/category/theme 全按 brief 表格；create_time 自 2026-09-01 起每条 +3 天（w30=2026-11-27）；status 全部 approved；intangible_id 按品类映射、red_story_id 按主题映射（红梅→r07、小萝卜头→r03、江姐→r02、狱中八条→r01、黎明信仰→r04；w02 按 brief 固定 r05） |
| `activities.json` | 6 | a01–a06，字段与给定示例完全一致，含 point 经纬度 |
| `articles.json` | 12 | ar01–ar12；ar01/ar02 用 brief 原文；其余 10 条 content 按标题客观展开 1 句；publish_time 自 2026-11-15 起逐条向前 2~3 周（均在 2~4 周区间）；category 按表 |
| `corpus.json` | 50 | kb-01–kb-50；前 3 条用 brief 原文；其余 47 条按表录入主题、patterns、audience、来源；source 标题对应表中来源 |

### 2. `web/src/utils/assets.js`

- 用 `import.meta.glob('@/assets/img/**/*.webp', { eager: true, query: '?url', import: 'default' })` 建立图片映射。
- `img(path)` 将 `assets/img/...` 转为 `/src/assets/img/...` 键取真实 URL。
- 图片未提供时回退内联 SVG data-URI：米白底 `#F7F2E9` + 深红 `#8B0000` 简笔方舟 + 「示意图 · 图片待补充」小字，杜绝裂图。
- 使用 Vite 8 当前推荐的 `query: '?url'`（`as: 'url'` 已标注 deprecated，行为等价）。
- 额外导出 `FALLBACK` 便于后续页面/测试复用。

### 3. `web/src/stores/data.js`

- 按 brief Step 7 完整实现：扁平 state（relics/intangible/works/activities/articles/corpus + loading/error）、`loadAll()`（250ms 模拟异步）、四个 byId getter。
- 与 Task 10/13/14/18/19 brief 中的消费方式（`dataStore.relics`、`dataStore.corpus` 等扁平访问）一致。

## 校验输出摘要

### Step 8 命令（原样执行）

```
relics: 8 corpus: 50 works: 30
corpus 缺失字段条目: 0
应写 child 而未写: 0
```

### 测试

- `npm run test` → 无测试文件，退出码 1（brief 已预告）；
- `npm run test -- --passWithNoTests` → 退出码 0（当前尚无 tests 目录，Task 7 将补齐）。

### 追加自检（node 脚本，全部 0 错误）

- 各文件数量：relics 8 / intangible 5 / works 30 / activities 6 / articles 12 / corpus 50。
- works 必填 15 字段缺失 0；重复 id 0；intangible_id/red_story_id 均能命中；type/theme/status/author 规则 0 错误；create_time 严格 +3 天序列 0 错误；cover 命名 0 错误。
- articles 必填字段缺失 0，category 均在四类内，URL 均在官方域名白名单。
- activities 字段缺失 0，status 均在三种内，point 经纬度为数字。
- corpus audience 分布：both 24 / qa 26 / xiaolubu 0（与 brief 表一致）；非 qa 全部有 child，qa 全部无 child；source.title/url 齐全，URL 均在官方域名白名单。
- 全量跨文件重复 id：0。
- 六文件 JSON 均可被 Node 直接 require 解析。

### assets.js 集成验证（临时 Vite lib build，验证后已清理）

- 无图片时：`img('assets/img/relics/r01.webp')` 返回 FALLBACK（`data:image/svg+xml;utf8,%3Csvg...`）。
- 放入临时 1×1 webp 后：glob 键为 `"/src/assets/img/tmpcheck/t.webp"`，`img('assets/img/tmpcheck/t.webp')` 命中真实资源，r01 仍回退占位图。
- 临时目录 `.tmp-check/`、`src/assets/img/tmpcheck/`、`src/assets/img/.tmp-check/` 已全部删除，未进入提交。

## 文件清单（绝对路径）

- `D:\红岩·非遗数字方舟\web\src\data\relics.json`
- `D:\红岩·非遗数字方舟\web\src\data\intangible.json`
- `D:\红岩·非遗数字方舟\web\src\data\works.json`
- `D:\红岩·非遗数字方舟\web\src\data\activities.json`
- `D:\红岩·非遗数字方舟\web\src\data\articles.json`
- `D:\红岩·非遗数字方舟\web\src\data\corpus.json`
- `D:\红岩·非遗数字方舟\web\src\utils\assets.js`
- `D:\红岩·非遗数字方舟\web\src\stores\data.js`

## 自审发现

1. **patterns 覆盖**：kb-01–kb-50 全部包含 brief 表格指定 patterns；kb-06 额外增加同义 `"11·27"` 以覆盖带间隔号的提问，不影响原 `"1127"`。匹配冲突检查：`剪纸怎么`（kb-24 4 分 > kb-23 2 分）、`川剧江姐`（kb-31 4 分 > kb-29 2 分）、`非遗级别`（kb-33 4 分 > kb-32 2 分）均按预期优先。
2. **child 一致性**：24 条 both 均写第一人称 child，26 条 qa 均无 child；child 内容仅围绕狱中见闻（铅笔头、草纸、放风、石榴树、绣红旗、传消息等）与孩童式疑问，不含宏观历史评价；非遗类 both 条目的 child 均以「狱中没见过/听大人说/出去想看看」处理，未虚构狱外史实。
3. **史实保守性**：content 只使用 brief 已给细节与公认基础事实；未添加表格外的人物生卒、伤亡数字、具体日期（除 brief 示例已含的 kb-02/kb-03/kb-06 等）；石榴树用「相传」表述；韩子栋用「重要原型之一」；江姐遗书不引用原文。
4. **来源一致性**：红岩类统一 hongyan.info；非遗类统一 cqwhysyj.cn（重庆市非遗保护中心/重庆市文化和旅游研究院官网）；教育类 jw.cq.gov.cn；綦江类 cqqj.gov.cn；川剧院 ar07 指向其主管单位市文旅委 whlyw.cq.gov.cn（川剧院原 cqpw.cn 证书过期，不宜引用）。
5. **数据完整性**：works 的 intangible_id 与 red_story_id 均有效；theme 仅取五个约定值；articles 日期递减、间隔 14–21 天；activities 场地坐标与 brief 一致。

## 问题与顾虑

1. **works 类型分布与 brief 括注不一致**：brief 括注写「10 传承人 + 10 AI + 10 手工」，但明细表逐行给的是 w04–w13 共 10 传承人、w14–w23 共 10 AI、w24–w30 共 7 手工；叠加 w01/w02/w03 后实际为 **11 传承人 / 11 AI / 8 手工**。本任务以明细表为准，未擅自改行类型。若毕业设计需要三区各 10 条，后续可在不改数据表的前提下调整三条记录类型（需产品确认）。
2. **Task 5 取消后无任何图片**：`src/assets/img/` 为空，现阶段全部 cover 走 SVG 占位图；这是预期行为。用户按约定路径放入 `.webp` 后无需改代码即可生效（glob 已用临时图片验证键格式）。
3. **store 形态**：brief Interfaces 行写 `state { data: {...} }`，但 Step 7 完整代码与 Task 10/13/14/18/19 的消费方式均为扁平字段；本任务采用 Step 7 扁平实现，与后续任务一致。若后续审阅坚持嵌套形态，需要同步改 5 个后续任务消费点。
4. **官方 URL 为站级根地址**：所有 source.url 指向机构官网首页/栏目根，未编造深层文章链接；部分内容（如 ar04「十五周年」标题、ar08 研究会动态）为项目模拟资讯，非真实新闻，页面展示时应维持「模拟数据/学习研究」语境。
5. **一键脚本与 Vitest 版本**：`npm run test` 当前无测试会以码 1 退出，brief 允许加 `--passWithNoTests`；Task 7 引入测试后自然消失。
