# Task 8 报告：Pinia stores（TDD）

## 状态：DONE

## 实现内容

按 brief 的 TDD 顺序完成 4 个 Pinia store 与 works-store 测试，代码与 brief 逐字一致：

| 文件 | 内容 |
|---|---|
| `web/src/stores/works.js` | `useWorksStore`：works/filters/liked/collected/pending/auditLog 状态；`filtered`/`pendingCount` getter；`toggleLike/toggleCollect/addView/submit/approve/reject/resetFilters` actions，localStorage 持久化（`hongyan-works-state`） |
| `web/src/stores/user.js` | `useUserStore`：本地匿名 uid（`hongyan-uid`，首次生成并持久化，异常回退 `anonymous`） |
| `web/src/stores/settings.js` | `useSettingsStore`：mode/provider/resolved/mockBadge；setMode/setProvider/setResolved/setMockBadge（`hongyan-settings`） |
| `web/src/stores/chat.js` | `useChatStore`：sessions{xiaolubu,qa}；addMessage/clear，单会话上限 60 条（`hongyan-chat-sessions`） |
| `web/tests/works-store.spec.js` | 7 条用例：分区筛选、热度排序、关键词搜索、点赞去重、提交入队、审核通过、驳回记录理由（自带 localStorage 内存 stub） |

## TDD 证据

### RED（先写测试，`npm run test`）

```
 ❯ tests/works-store.spec.js (0 test)

 FAIL  tests/works-store.spec.js [ tests/works-store.spec.js ]
Error: Cannot find package '@/stores/works' imported from D:/红岩·非遗数字方舟/web/tests/works-store.spec.js
 ❯ tests/works-store.spec.js:12:1
 Test Files  1 failed | 4 passed (5)
      Tests  19 passed (19)
```

### GREEN（实现 works.js 后，单 spec）

```
 Test Files  1 passed (1)
      Tests  7 passed (7)
```

## 测试结果

- 全量 `npm run test`：**5 个 spec 全部 PASS，26 个用例全部通过**
  ```
   Test Files  5 passed (5)
        Tests  26 passed (26)
  ```
- `npm run build`：成功（`✓ built in 992ms`）。仅有既有的 chunk >500kB 警告（index 包 1033 kB，由 Element Plus 等依赖导致），非本任务引入。

## 文件清单

- `D:\红岩·非遗数字方舟\web\src\stores\works.js`（新增）
- `D:\红岩·非遗数字方舟\web\src\stores\user.js`（新增）
- `D:\红岩·非遗数字方舟\web\src\stores\settings.js`（新增）
- `D:\红岩·非遗数字方舟\web\src\stores\chat.js`（新增）
- `D:\红岩·非遗数字方舟\web\tests\works-store.spec.js`（新增）

提交：`b9d34fc feat: Pinia 状态层（作品/用户/设置/对话）与三态封装`（5 files changed, 250 insertions）

## 自审发现

1. **用例数口径偏差**：任务上下文预期「24 用例（19 + works-store 5）」，但 brief 的 spec 实际含 7 个 `it`（3+1+3），全量实为 26。以 brief 代码为准，非缺陷。
2. **提交范围调整**：brief Step 4 的 `git add` 含 `web/src/composables`，但 Task 8 的 Files 清单未列该目录，仓库中也不存在（目前无 composables 目录）；为避免 pathspec 报错，仅暂存 stores 与 tests。提交信息仍按 brief 原文（含「三态封装」），该部分若属其他任务需另行补齐。
3. **非缺陷观察（按 brief 原样保留）**：
   - `submit()` 的 id 用 `Date.now()`，同一毫秒内多次提交理论上可能撞 id；
   - `submit()` 中 `...payload` 展开在默认字段之后，调用方可覆盖 `id/status/view_count`；
   - 关键词搜索直接拼接 `title+desc+inspiration` 无分隔符，理论上存在跨字段边界误匹配。
4. **未被测试覆盖的 store**：user/settings/chat 未纳入单测，且应用暂未 import 它们（Task 9+ 才消费），因此 build 不会覆盖其运行时行为；三文件均逐字复制 brief，语法与逻辑简单，后续页面集成时应通过实际使用验证。
5. 工作区中 `web/src/views/home/HomeView.vue`、`.superpowers/sdd/progress.md` 等改动为其他任务遗留，未纳入本提交。

## 问题与顾虑

- 第 2 点的 composables/「三态封装」与 Task 8 文件清单不符，属计划文本不一致，建议在 Task 9 前确认 composables 的归属任务，避免遗漏。
- 第 3 点均为 brief 既定设计，本次遵循「照抄 brief」原则未作改动；若后续要加固，建议并入 T20 收尾项。
