# Task 1 报告：答题题库数据 quiz.json

## 做了什么

1. 新建 `web/src/data/quiz.json`：按 brief 逐字转录 6 个点位 × 4 题 = 24 题，结构为
   `{ sites: [{ id, name, desc, questions: [{ q, options[4], answer, explain, source:{title,url} }] }] }`。
   点位 id 依次为 `zhazidong`、`baigongguan`、`hongyancun`、`qijiang`、`rongchang`、`chuanju`。
2. 修改 `web/src/stores/data.js`，严格按 brief 的 3 处改动：
   - `import corpus from '@/data/corpus.json'` 之后新增 `import quiz from '@/data/quiz.json'`；
   - 初始状态 `corpus: [],` 之后新增 `quiz: [],`；
   - `loadAll` 的 `set({ ... })` 中加入 `quiz`。
3. 未触碰工作区中与本任务无关的改动（`web/src/router/index.jsx`、`web/src/styles/views.css`、
   `AiDreamHomeView.jsx`、`AvatarView.jsx` 删除等），提交时仅暂存本任务两个文件。

## 测试命令与输出摘要

命令：`cd web && npm run test`（vitest run）

```
Test Files  6 passed (6)
     Tests  33 passed (33)
  Duration  1.27s
```

预期 33 例全部通过，实际一致。新数据未影响旧用例。

## Commit

- 哈希：`fc94976409aa57118537fdb2496846186fd96740`（短哈希 `fc94976`）
- message：`feat: 研学答题题库数据（6 点位 × 4 题）`
- 变更：`web/src/data/quiz.json`（新增 214 行）、`web/src/stores/data.js`（+3/-1）
- `git show --name-only` 确认提交仅含上述两个文件。

## 自审发现与处理

1. **逐字一致性**：用 Node 提取 brief 中 ```json 代码块并与 `quiz.json` 做 JSON 深度比较，
   结果 `deepEqual: true`；文件仅比代码块多一个结尾换行（10428 vs 10427 字节），内容一致。
2. **结构校验**：6 个 site、每点 4 题、共 24 题；每题 options 均为 4 项，answer 均为 0（合法范围 0-3），
   无结构异常项（`badQuestions: 0`）。
3. **点位名称与 `MapView.jsx` SITES 一致性**：6 个 name 完全一致
   （渣滓洞监狱旧址、白公馆监狱旧址、红岩革命纪念馆、綦江农民版画院、荣昌夏布小镇、重庆市川剧院）。
4. **data.js diff 复核**：`git diff` 显示改动恰为 brief 指定的 3 处，无多余修改。
5. **提交范围**：`git status` 显示无关改动仍留在工作区未暂存、未提交；提交后工作区仅剩原有未提交变更。

## 疑虑

- 綦江农民版画院在 `quiz.json` 中的 desc 为「国家级非遗綦江农民版画的传承展示基地」，
  而 `MapView.jsx` SITES 中同点位 desc 写作「市级非遗……」。brief 只要求「点位名称」一致，
  且要求 quiz.json 内容逐字使用，故未改动。若后续页面同屏展示两处 desc，可能出现表述不一致，
  建议在后续任务或修订 brief 时统一口径。
- 24 题正确答案均为选项 0（A）。这是 brief 原文设计，已逐字保留；若由 Task 2 消费展示，
  可能需要留意选题顺序/选项打乱逻辑（不属于本任务范围）。

## 后续修复：answer 分布打散（协调者指示）

按协调者指示，编写临时 Node 脚本（执行后已删除，未纳入版本库）对 `web/src/data/quiz.json` 做选项循环移位：

- 规则：每个 site 的 4 道题按题序索引 k=0/1/2/3，对 options 做向左旋转 k 位；
  新 answer = (原 answer - k + 4) % 4。
- 脚本内置断言：旋转后 `newOptions[newAnswer]` 必须仍等于旋转前的正确选项；
  6 点位 × 4 题 = 24 题全部通过。
- 结果：第 1 题保持原位（answer 0）；第 2/3/4 题 answer 分别为 3/2/1。
  说明：按「向左旋转」语义，旧索引 0 的元素新位置为 (4-k)%4，因此本轮结果与消息中
  「第 2 题移到位置 1」的表述方向相反，但与消息给出的「向左旋转 k 位 + 公式」实现方式一致；
  若本意是每题正确项恰在位置 k（0/1/2/3），应改为向左旋转 (4-k) 位，可随时调整。
- answer 分布：**0×6、1×6、2×6、3×6**（每个 site 的 answer 序列均为 0,3,2,1）。
- 校验：JSON 合法；6 site / 24 题，options 均为 4 项，answer 均在 0-3；
  `npm run test` 输出 6 个测试文件、33 例全部通过。
- 新 commit：`d7819b2`（完整哈希见 `git rev-parse HEAD`），message
  `fix: 答题选项位置打散，避免正确答案恒在首位`；仅含 `web/src/data/quiz.json`（+36/-36，
  选项与 answer 行变更，原排版保持不变）。
- 临时脚本 `.tmp-rotate-quiz.cjs` 已删除，未提交。

另：协调者已确认綦江 desc「国家级」为史实正确（綦江农民版画 2021 年列入第五批国家级非遗），
`MapView.jsx` 旧文案由后续 Task 5 统一修正，本任务不处理。

## 状态

DONE
