# 红岩·非遗数字方舟 执行进度台账

计划：docs/superpowers/plans/2026-12-07-hongyan-ark.md
开始：2026-12-07（本地 git，不连远程；提交采用批量确认制）

Task 1: complete (commits 9e2ed14..77f952c, review clean after 2 fix rounds; P1 依赖版本经所有者决策更新计划约束保留新版本)
Task 2: complete (commits 77f952c..54f70b2, review clean)
Minor 清单（T20 收尾统一处理）：
- M1 各任务验证截图延后，T20 三档走查时统一补齐（含 T2-设计系统.png）
- M2 prefers-reduced-motion 补强：加 animation-iteration-count:1 与 scroll-behavior:auto
- M3 字体子集 93 字：T20 补跑（扩展正则含 ASCII/标点；新源 URL 见 task-2-report.md）
- M4 字体目录补 OFL.txt 许可证文本（附录 E 合规）
Task 3: complete (commits 54f70b2..d018a52, review clean after 1 fix round)
新增 Minor（T20 收尾统一处理）：
- M5 favicon.ico 404（T1 遗留，index.html 未声明图标）
- M6 SiteHeader aria-expanded 静态值与实际展开状态不符
- M7 SiteFooter 授权弹窗 width=520px 窄屏溢出，建议 min(520px, 92vw)
- M8 isActive 用 startsWith 无路径段边界（未来脆弱点）
- M9 移动抽屉二级链接平铺无分组、缺显式关闭控件
Task 4: complete (commits d018a52..cda7bbe, review clean after 1 fix round)
新增 Minor：
- M10 Marquee items 动态变化边界（异步填充/清空）无守卫，Task 9 集成时加固
- M11 无障碍（Marquee 指示点/WorkCard 键盘可达）留待 T20 统一处理
Task 5: 已取消（用户决定自供图片素材）。数据与页面继续按原计划路径引用 assets/img/，图片到位后接入并登记授权清单。
Task 6: complete (commit 90487a2..e88bbbe, 数据核验通过；works 类型 11/11/8 以明细表为准；资讯为模拟演示数据)
Task 7: complete (commit e88bbbe..9289108, 19/19 tests pass 复跑确认)
Task 8: complete (commit 9289108..b9d34fc, 26/26 tests pass 复跑确认)
Task 9: complete (commit b9d34fc..b4acd21, build 通过；hero 缺图回退处理)
Task 10: complete (commit b4acd21..efb4659, build 通过；运行时走查留 T20)
Task 11: complete (commit efb4659..a878ea9, WebGL 实测通过；dispose 未释放纹理与触屏走查留 T20)
Task 12-19: complete (commits efa40df..63882b1, 33/33 tests、构建通过；子代理断粮后主会话直接实现，集中核验)
Task 20: complete（manualChunks 函数式分包、部署文档、节点工作稿 7 条真实节点、README 更新；Lighthouse 与三档走查待用户浏览器确认）

---

# 新计划：答题与文创板块（2026-12-11-workshop-quiz）

计划：docs/superpowers/plans/2026-12-11-workshop-quiz.md
开始：2026-12-11（沿用项目惯例：master 上直接执行，本地 git 不连远程，commit 按计划中文 message）

Task 1: complete (commits 95e0756..d7819b2, 主会话核对通过：结构/史实/选项打散/提交干净；审查子代理因 API 402 失败，改主会话审查)
Task 2: complete (commits d7819b2..cf801c4, 5/5 tests)
Task 3: complete (commits cf801c4..22975e6, 4/4 tests)
Task 4: complete (commits 22975e6..fe59f50, 42/42 全量通过)
Task 5: complete (commits fe59f50..3b1c594, 冒烟验证：答题解锁链路/地图渲染正常；MapView 綦江 desc 同步修正为国家级)
执行模式调整：Task 1 审查子代理因 API 402 余额不足失败 → 全部改为主会话内联执行（用户指示"快速弄完"），审查由主会话集中核验
Task 6: complete (commit 3b1c594..0751342, 3/3 tests)
Task 7: complete (commit 0751342..00dacd1)
Task 8: complete (commit 00dacd1..7a1a3f7)
Task 9: complete (commit 7a1a3f7..f5ecda3)
Task 10: complete (commit f5ecda3..942dd3f)
Task 11: complete (commit 942dd3f..e733499)
Task 12: complete (commit e733499..86a649e)
Task 13: complete (commit 86a649e..bb7d842, 冒烟：3D canvas/素材交互/预设/明信片画布全通过)
Task 14: complete (45/45 tests；9 路由全站冒烟 0 错误)
Task 15: complete (README + 答辩文案交付)
计划完成：全部 15 个任务完成（commits d7819b2..8e96621，共 16 个 commit）
最终验证：45/45 tests；9 路由冒烟 0 错误；导航子菜单与页面标题正常；手串 3D 渲染/素材交互/预设套用/明信片画布冒烟通过
最终全分支审查：主会话执行（子代理 API 402 不可用）——核对规格覆盖（答题：题库/抽题/解锁/地图联动/徽章；文创：5 区结构/元素库/史料面板/3D 预览/试戴/预设/导出/二维码/提交广场/星火徽章/音频占位/交付物）无缺口
遗留：web/src 下「红岩风格头像」删除的 4 个文件改动未提交（用户未要求提交，保持工作区原样）

---

# 3D 文物书架（克隆 threeui Bookshelf）
来源：threeui.com/three-js/bookshelf → 底层实现 MengTo/complete-shelf（jsDelivr 获取源码）
改造：8 件文物替换 BOOKS、封面印文物名+简介、文物照片封面、中文文案、红梅/五角星纹样、本地 three 0.187 vendor（CDN 被墙）、接入 /digital-red 横幅入口（/shelf/）
验证：WebGL 渲染/详情面板/中文文案/45 tests 全通过；翻页按钮 headless 时序差异待真机确认

== 计划：docs/superpowers/plans/2026-12-14-xiaoluobotou-redesign.md（开始 2026-12-14）==
Task 1: complete (commit d7f40aa..da46704, review clean; 9 条文学回复已对照 little-radish-chat 原文确认重写无逐字照搬)
Minor 清单（终审统一处理）：
- M-XL1 fallback.js 头注释判定顺序与实际不符（政治边界先于文学）
- M-XL2 POLITICAL_WORDS 宽泛词可能误伤「上学的意义」类问题（spec 既定取舍，终审确认）
- M-XL3 测试缺口：无 child 在后续条目/未断言 excerpt/语料+政治词优先/省略 matched 参数
- M-XL4 无 source 时 url:'' 空链接风险（Task 4 渲染时需过滤）
Task 2: complete (commit da46704..694c9fa, review clean; 53/53 tests pass)
新增 Minor：
- M-XL5 ai.js:62 注释「返回边界语」对 xiaolubu 模式已过时（终审处理）
Task 3: complete (commit 694c9fa..f9c75b0, review clean; 冒烟 PASS)
新增 Minor（终审处理）：
- M-XL6 prompt 规则 3（感官细节）与规则 9（禁编造）字面张力，建议规则 9 收紧为「关键史实」
- M-XL7 XIAOLUBU JSON 行缺「sources 不虚构」约束（QA_SYSTEM 有）
- M-XL8 无「只输出 JSON 不寒暄」硬约束，模型寒暄会导致 parseJson 失败降级
- M-XL9 Task3 冒烟断言 '史料片段' 被规则 9 自身文本满足，弱断言（非实现缺陷）
- 真实对话抽检（LLM 运行时遵循性）留待后端配 Key 后由用户/后续验证
Task 4: complete (commit f9c75b0..1f230c6, review clean)
新增 Minor（终审处理）：
- M-XL10 XiaolubuChat send 无 try/finally，chat 意外 reject 会永久锁 thinking（现实现不可达）
- M-XL11 StrictMode dev 双注入 INTRO（与 ChatPanel 同款，生产无影响）
- M-XL12 thinking 期间清空可用，在途回复变孤立回答
- M-XL13 根类名 .xiaolubu-chat 未带 .xl- 前缀（brief 原文，无冲突）
- M-XL14 快捷提问无条件 setDraft('') 丢弃草稿
- M-XL15 消息 key={i} 建议改 m.ts
- M-XL16 620px 固定高度窄高屏溢出 + 部分暖色硬编码 hex（brief 指定值）
Task 5: complete (commit 1f230c6..576331d, review clean; vitest 53/53 + build 通过)
浏览器走查留待用户目测（dev server HMR 已更新 /ai-dream/xiaolubu）
