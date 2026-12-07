# Task 7 报告：utils 纯逻辑库（TDD）

## 状态：DONE

## 实现内容

按 brief 的 TDD 顺序（测试先行 → RED → 实现 → GREEN）完成 4 组纯逻辑工具与单测：

| 工具 | 导出 | 文件 |
|---|---|---|
| 热度 | `heat(viewCount, likeCount)` | `web/src/utils/heat.js` |
| 语料匹配 | `MIN_PATTERN_LEN`、`scoreEntry`、`matchCorpus` | `web/src/utils/corpus.js` |
| 颜色直方图 | `BINS`、`rgbHistogram`、`histDistance` | `web/src/utils/histogram.js` |
| 本地写诗 | `extractKeywords`、`localPoem` | `web/src/utils/poem.js` |

额外：`web/src/components/common/WorkCard.vue` 删除临时内联 `heat`，改为 `import { heat } from '@/utils/heat'`，模板调用不变（`heat(work.view_count, work.like_count)`），行为保持一致。

实现代码与 brief 中给出的代码逐字一致。

## TDD 证据

### heat

RED（`npm run test`）：

```
 FAIL  tests/heat.spec.js [ tests/heat.spec.js ]
Error: Cannot find package '@/utils/heat' imported from D:/红岩·非遗数字方舟/web/tests/heat.spec.js
 ❯ tests/heat.spec.js:2:1
 Test Files  1 failed (1)
      Tests  no tests
```

GREEN：

```
 Test Files  1 passed (1)
      Tests  3 passed (3)
```

### corpus

RED：

```
 FAIL  tests/corpus.spec.js [ tests/corpus.spec.js ]
Error: Cannot find package '@/utils/corpus' imported from D:/红岩·非遗数字方舟/web/tests/corpus.spec.js
 Test Files  1 failed | 1 passed (2)
      Tests  3 passed (3)
```

GREEN：

```
 Test Files  2 passed (2)
      Tests  10 passed (10)
```

### histogram

RED：

```
 FAIL  tests/histogram.spec.js [ tests/histogram.spec.js ]
Error: Cannot find package '@/utils/histogram' imported from D:/红岩·非遗数字方舟/web/tests/histogram.spec.js
 Test Files  1 failed | 2 passed (3)
      Tests  10 passed (10)
```

GREEN：

```
 Test Files  3 passed (3)
      Tests  14 passed (14)
```

### poem

RED：

```
 FAIL  tests/poem.spec.js [ tests/poem.spec.js ]
Error: Cannot find package '@/utils/poem' imported from D:/红岩·非遗数字方舟/web/tests/poem.spec.js
 Test Files  1 failed | 3 passed (4)
      Tests  14 passed (14)
```

GREEN（全量终跑）：

```
 Test Files  4 passed (4)
      Tests  19 passed (19)
```

## 测试结果

- `npm run test`：4 个 spec 文件全部通过，共 19 个用例（heat 3 / corpus 7 / histogram 4 / poem 5）。
- `npm run build`：构建成功（`✓ built in 1.22s`），验证 WorkCard 的 `@/utils/heat` 别名导入在应用构建中解析正常；仅有既有的 chunk 体积警告（与本次改动无关）。

## 文件清单

新增：
- `web/src/utils/heat.js`
- `web/src/utils/corpus.js`
- `web/src/utils/histogram.js`
- `web/src/utils/poem.js`
- `web/tests/heat.spec.js`
- `web/tests/corpus.spec.js`
- `web/tests/histogram.spec.js`
- `web/tests/poem.spec.js`

修改：
- `web/src/components/common/WorkCard.vue`（删除内联 heat，改为从 `@/utils/heat` 导入）

提交：`9289108 feat: 工具库（热度/语料匹配/直方图/写诗）与单元测试`（9 files changed, 185 insertions, 6 deletions）。仅暂存并提交了本任务文件；工作区中既有的 `HomeView.vue`、`progress.md` 等无关改动未纳入提交。

## 自审发现

1. 4 个实现文件的导出签名与 brief「Interfaces」完全一致，后续任务可直接依赖。
2. `heat` 内联函数与工具实现逐字相同，替换后组件行为无变化；构建验证通过。
3. 测试覆盖点核对：四舍五入边界（3,7 → 6）、空值/字符串输入、pattern 长度门槛、audiences 过滤与 topK、96 维归一化桶下标（31 / 32 / 64）、欧氏距离（0 与 √2）、关键词去重保序与回退、七言四句与含关键词，均按 Expected 通过。
4. 未修改 `vitest` 配置；`test.include: ['tests/**/*.spec.js']` 已覆盖新 spec。
5. 与 brief 的差异：brief Step 9 的 `git add` 命令仅列 `web/src/utils web/tests`，按任务上下文将 `WorkCard.vue` 一并纳入本次提交；brief 要求提交前向用户确认，按上级任务指令直接提交（中文信息、无 Co-Authored-By）。

## 问题与顾虑

无阻塞问题。唯一提示：`localPoem` 的 STYLE_B 分支依赖输入中出现「信仰」触发（brief 设计如此），已由「诗句包含输入关键词」用例覆盖。
