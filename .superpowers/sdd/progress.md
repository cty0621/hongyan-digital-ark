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
