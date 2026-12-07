### Task 6: 基础数据 JSON + useDataStore

**Files:**
- Create: `web/src/data/relics.json`、`intangible.json`、`works.json`、`activities.json`、`articles.json`、`corpus.json`、`web/src/stores/data.js`

**Interfaces:**
- Consumes: Task 5 图片路径
- Produces: 数据 schema（后续所有 store/页面消费）；`useDataStore`：`state { data: {relics, intangible, works, activities, articles, corpus}, loading, error }`，`action loadAll() → Promise`，`getter byId` 系列辅助。

- [ ] **Step 1: 编写 relics.json（8 件文物，完整 JSON）**

字段：`{id, name, desc, cover, model(null), source{title,url}, view_count, create_time}`。史料表述保守准确，来源均为红岩联线/红岩革命历史博物馆公开资料：

```json
[
  { "id": "r01", "name": "狱中八条意见手稿", "desc": "1949年重庆解放前夕，被关押在渣滓洞、白公馆的共产党员在狱中总结斗争经验教训，由罗广斌脱险后追记整理，形成《关于重庆组织破坏的经过和狱中情形的报告》，其中凝结为八条意见，后称「狱中八条」。", "cover": "assets/img/relics/r01.webp", "model": null, "source": { "title": "红岩革命历史博物馆「狱中八条」专题展陈", "url": "https://www.hongyan.info/" }, "view_count": 1286, "create_time": "2026-10-01" },
  { "id": "r02", "name": "江姐的针线包", "desc": "江竹筠烈士在狱中使用过的针线包。江姐在渣滓洞狱中受尽酷刑仍坚贞不屈，被难友们尊称为「江姐」。", "cover": "assets/img/relics/r02.webp", "model": null, "source": { "title": "红岩联线文物档案", "url": "https://www.hongyan.info/" }, "view_count": 2103, "create_time": "2026-10-01" },
  { "id": "r03", "name": "小萝卜头的铅笔头", "desc": "宋振中烈士（小萝卜头）在白公馆狱中学习用的短铅笔头。他在狱中长大，用草纸和铅笔头识字，牺牲时年仅8岁。", "cover": "assets/img/relics/r03.webp", "model": null, "source": { "title": "红岩革命历史博物馆馆藏介绍", "url": "https://www.hongyan.info/" }, "view_count": 3520, "create_time": "2026-10-01" },
  { "id": "r04", "name": "狱中绣制的五星红旗", "desc": "重庆解放前夕，白公馆狱中的难友得知新中国成立的消息后，凭想象绣制的一面五星红旗。", "cover": "assets/img/relics/r04.webp", "model": null, "source": { "title": "红岩联线「绣红旗」史料专题", "url": "https://www.hongyan.info/" }, "view_count": 1847, "create_time": "2026-10-01" },
  { "id": "r05", "name": "陈然《我的「自白」书》诗稿", "desc": "《挺进报》负责人陈然在狱中写下的诗篇，「对着死亡我放声大笑」等诗句广为传诵。", "cover": "assets/img/relics/r05.webp", "model": null, "source": { "title": "红岩革命历史博物馆烈士诗抄展陈", "url": "https://www.hongyan.info/" }, "view_count": 1460, "create_time": "2026-10-01" },
  { "id": "r06", "name": "白公馆监狱旧址", "desc": "原为军阀白驹的郊外别墅（香山别墅），1939年被军统设为看守所，关押过大量革命志士，小萝卜头一家即被囚于此。", "cover": "assets/img/relics/r06.webp", "model": null, "source": { "title": "全国重点文物保护单位档案（白公馆）", "url": "https://www.hongyan.info/" }, "view_count": 2650, "create_time": "2026-10-01" },
  { "id": "r07", "name": "渣滓洞监狱旧址", "desc": "原为小煤窑，因渣多煤少而得名「渣滓洞」。1943年起被用作监狱，1949年11月27日发生大屠杀，200余位烈士殉难。", "cover": "assets/img/relics/r07.webp", "model": null, "source": { "title": "全国重点文物保护单位档案（渣滓洞）", "url": "https://www.hongyan.info/" }, "view_count": 3012, "create_time": "2026-10-01" },
  { "id": "r08", "name": "地下电台零件", "desc": "抗战时期重庆地下党组织秘密电台使用的零件残件，见证隐蔽战线上的无声斗争。", "cover": "assets/img/relics/r08.webp", "model": null, "source": { "title": "红岩联线隐蔽战线史料专题", "url": "https://www.hongyan.info/" }, "view_count": 890, "create_time": "2026-10-01" }
]
```

（注意：`cover` 字段在代码中经 `import.meta.glob` 或直接改写为 `new URL('@assets/…', import.meta.url)` 不可行——统一约定：**JSON 里存相对路径字符串** `assets/img/relics/r01.webp`，页面用 `new URL('@/assets/...')` 不行则用 `import.meta.glob` 注册。实现时采用：`web/src/utils/assets.js` 导出 `const imgMap = import.meta.glob('@/assets/img/**/*.webp', { eager: true, as: 'url' })` 与 `img(path)` 函数按 `assets/img/...` 键取真实 URL。各视图用 `img(w.cover)`。此约定写入本任务产物。）

- [ ] **Step 2: 编写 intangible.json（5 项，完整 JSON）**

字段：`{id, name, category, area, level, desc, cover, red_story}`：

```json
[
  { "id": "i01", "name": "綦江农民版画", "category": "版画", "area": "重庆市綦江区", "level": "市级", "desc": "綦江农民版画以木刻刀法和乡土题材著称，构图饱满、色彩明快。传承人用刀与版，刻出《红岩》《狱中八条》等红色主题作品，让英烈形象走进乡土艺术。", "cover": "assets/img/intangible/i01.webp", "red_story": "版画刀法刚劲如革命者的风骨，黑白木刻天然适合表现狱中斗争的光影。" },
  { "id": "i02", "name": "红岩剪纸", "category": "剪纸", "area": "重庆市北碚区等", "level": "市级", "desc": "重庆民间剪纸历史悠久，红纸一剪一世界。以红梅、五角星、江姐剪影为主题的红岩剪纸，成为重庆红色文创的代表形式。", "cover": "assets/img/intangible/i02.webp", "red_story": "狱中难友用草纸剪出红星相互鼓舞，剪纸是最朴素的信念表达。" },
  { "id": "i03", "name": "荣昌夏布", "category": "夏布", "area": "重庆市荣昌区", "level": "国家级", "desc": "荣昌夏布织造技艺以苎麻为原料，绩纱、织布全手工完成，质地轻柔透气。夏布红梅挂画把红色主题与千年织造技艺结合。", "cover": "assets/img/intangible/i03.webp", "red_story": "一梭一线如革命岁月的接力，苎麻纤维的坚韧恰似红岩精神的底色。" },
  { "id": "i04", "name": "重庆竹编", "category": "竹编", "area": "重庆市秀山县等", "level": "市级", "desc": "重庆山区竹资源丰富，竹编器物与玩具承载生活智慧。竹编五角星、红船等红色主题文创让传统技艺讲起新故事。", "cover": "assets/img/intangible/i04.webp", "red_story": "革命年代，竹编器物曾用于掩护传递情报，编织物里藏着无声的战线。" },
  { "id": "i05", "name": "川剧", "category": "川剧", "area": "重庆市", "level": "国家级", "desc": "川剧是巴渝文化的名片，变脸、高腔名扬天下。川剧《江姐》以地方戏演绎红岩故事，是红色经典与非遗舞台的融合典范。", "cover": "assets/img/intangible/i05.webp", "red_story": "川剧《江姐》选段唱红了半个世纪，「红岩上红梅开」的旋律出自歌剧，也在川剧舞台上久久回荡。" }
]
```

- [ ] **Step 3: 编写 works.json（30 条）**

字段：`{id, title, cover, desc, inspiration, type('传承人'|'AI'|'手工'), category, theme, intangible_id, red_story_id, author, view_count, like_count, status('approved'), create_time}`。前 3 条完整示例，其余按表录入（cover 对应 Task 5 的 w01~w30，create_time 从 2026-09-01 起逐条 +3 天，view/like 按表给值）：

```json
[
  { "id": "w01", "title": "红梅傲雪·木刻组画", "cover": "assets/img/works/w01.webp", "desc": "以綦江木刻刀法表现歌乐山红梅凌霜，五幅一组，黑白对比强烈。", "inspiration": "取材于歌乐山红梅与《红岩》小说经典场景，致敬狱中革命者的傲骨。", "type": "传承人", "category": "版画", "theme": "红梅", "intangible_id": "i01", "red_story_id": "r07", "author": "綦江农民版画院传承人", "view_count": 1520, "like_count": 486, "status": "approved", "create_time": "2026-09-01" },
  { "id": "w02", "title": "黎明·AI 綦江风格长卷", "cover": "assets/img/works/w02.webp", "desc": "AI 按綦江版画笔意生成的红岩黎明长卷，配红岩格言。", "inspiration": "用 AI 学习版画刀法质感，描绘狱中黎明意象。", "type": "AI", "category": "版画", "theme": "黎明信仰", "intangible_id": "i01", "red_story_id": "r05", "author": "平台 AI 共创", "view_count": 980, "like_count": 312, "status": "approved", "create_time": "2026-09-04" },
  { "id": "w03", "title": "五角星剪纸（研学作品）", "cover": "assets/img/works/w03.webp", "desc": "小学生研学课上的对折剪纸五角星，刀口虽稚嫩，心意真挚。", "inspiration": "渣滓洞研学 + 剪纸体验营现场创作。", "type": "手工", "category": "剪纸", "theme": "黎明信仰", "intangible_id": "i02", "red_story_id": "r04", "author": "研学学生作品", "view_count": 640, "like_count": 205, "status": "approved", "create_time": "2026-09-07" }
]
```

其余 27 条按此表录入（主题列取值：红梅/小萝卜头/江姐/狱中八条/黎明信仰；类型 10 传承人 + 10 AI + 10 手工；作者统一用「綦江农民版画院传承人 / 平台 AI 共创 / 研学学生作品」）：

| id | title | type | category | theme | view | like |
| --- | --- | --- | --- | --- | --- | --- |
| w04 | 小萝卜头·铅笔与蝴蝶（版画） | 传承人 | 版画 | 小萝卜头 | 1102 | 351 |
| w05 | 江姐剪影系列剪纸 | 传承人 | 剪纸 | 江姐 | 1335 | 402 |
| w06 | 夏布红梅挂画 | 传承人 | 夏布 | 红梅 | 876 | 268 |
| w07 | 竹编五角星灯 | 传承人 | 竹编 | 黎明信仰 | 745 | 230 |
| w08 | 川剧脸谱·江姐造型 | 传承人 | 川剧 | 江姐 | 921 | 287 |
| w09 | 狱中八条·木刻书签组 | 传承人 | 版画 | 狱中八条 | 688 | 211 |
| w10 | 红梅窗花剪纸组 | 传承人 | 剪纸 | 红梅 | 990 | 305 |
| w11 | 苎麻织就的红星 | 传承人 | 夏布 | 黎明信仰 | 812 | 249 |
| w12 | 竹编红船 | 传承人 | 竹编 | 黎明信仰 | 703 | 220 |
| w13 | 川剧《江姐》海报风插画 | 传承人 | 川剧 | 江姐 | 1056 | 333 |
| w14 | AI 川剧脸谱·红岩少年 | AI | 川剧 | 小萝卜头 | 1150 | 378 |
| w15 | AI 剪纸风·狱中绣红旗 | AI | 剪纸 | 黎明信仰 | 1260 | 415 |
| w16 | AI 版画·铁窗外的黎明 | AI | 版画 | 黎明信仰 | 1088 | 340 |
| w17 | AI 夏布纹理·红梅诗笺 | AI | 夏布 | 红梅 | 902 | 276 |
| w18 | AI 竹编纹样·五星 | AI | 竹编 | 黎明信仰 | 764 | 235 |
| w19 | AI 川剧风·江姐头像 | AI | 川剧 | 江姐 | 1244 | 398 |
| w20 | AI 剪纸·小萝卜头与蝴蝶 | AI | 剪纸 | 小萝卜头 | 1176 | 362 |
| w21 | AI 版画·红岩格言墙 | AI | 版画 | 狱中八条 | 830 | 254 |
| w22 | AI 夏布·黎明长卷 | AI | 夏布 | 黎明信仰 | 848 | 260 |
| w23 | AI 川剧·狱中诗社群像 | AI | 川剧 | 狱中八条 | 795 | 241 |
| w24 | 手剪红梅（研学） | 手工 | 剪纸 | 红梅 | 520 | 168 |
| w25 | 手绘版画临摹·江姐 | 手工 | 版画 | 江姐 | 585 | 177 |
| w26 | 手工竹编小篮（研学） | 手工 | 竹编 | 小萝卜头 | 462 | 150 |
| w27 | 夏布扎染红星（研学） | 手工 | 夏布 | 黎明信仰 | 501 | 155 |
| w28 | 剪纸·狱中八条书签（研学） | 手工 | 剪纸 | 狱中八条 | 545 | 162 |
| w29 | 版画拓印·红梅（研学） | 手工 | 版画 | 红梅 | 610 | 189 |
| w30 | 剪纸·小萝卜头铅笔（研学） | 手工 | 剪纸 | 小萝卜头 | 572 | 171 |

- [ ] **Step 4: 编写 activities.json（6 场）**

字段：`{id, title, time, address, status('报名中'|'即将开始'|'已结束'), desc, cover, point{name, lng, lat}}`。示例：

```json
[
  { "id": "a01", "title": "渣滓洞研学 + 剪纸体验营", "time": "2026-12-20 09:00", "address": "重庆市沙坪坝区渣滓洞监狱旧址", "status": "报名中", "desc": "上午参观渣滓洞旧址、聆听红岩故事，下午体验红岩主题剪纸创作，作品可提交共创广场。", "cover": "assets/img/activities/a01.webp", "point": { "name": "渣滓洞监狱旧址", "lng": 106.4345, "lat": 29.5630 } },
  { "id": "a02", "title": "白公馆·小萝卜头故事会", "time": "2027-01-10 14:00", "address": "重庆市沙坪坝区白公馆监狱旧址", "status": "报名中", "desc": "跟随讲解员走进白公馆，听小萝卜头的故事，现场体验「跨时空对话」AI 互动。", "cover": "assets/img/activities/a02.webp", "point": { "name": "白公馆监狱旧址", "lng": 106.4290, "lat": 29.5585 } },
  { "id": "a03", "title": "綦江版画院红色主题版画研学", "time": "2027-02-15 09:30", "address": "重庆市綦江区农民版画院", "status": "即将开始", "desc": "走进版画院看传承人刻印，亲手拓印红梅主题小版画。", "cover": "assets/img/activities/a03.webp", "point": { "name": "綦江农民版画院", "lng": 106.6510, "lat": 29.0280 } },
  { "id": "a04", "title": "荣昌夏布小镇织造体验", "time": "2027-03-08 10:00", "address": "重庆市荣昌区夏布小镇", "status": "即将开始", "desc": "体验绩麻、织布工序，完成一方夏布红梅杯垫。", "cover": "assets/img/activities/a04.webp", "point": { "name": "荣昌夏布小镇", "lng": 105.5944, "lat": 29.4047 } },
  { "id": "a05", "title": "红岩联线展厅研学日", "time": "2026-11-02 09:00", "address": "重庆市渝中区红岩革命纪念馆", "status": "已结束", "desc": "参观红岩革命纪念馆基本陈列，完成研学手册打卡。", "cover": "assets/img/activities/a05.webp", "point": { "name": "红岩革命纪念馆", "lng": 106.4990, "lat": 29.5530 } },
  { "id": "a06", "title": "川剧《江姐》赏析工作坊", "time": "2026-10-18 19:30", "address": "重庆市川剧院", "status": "已结束", "desc": "观看川剧《江姐》选段，学习红岩主题川剧脸谱绘制。", "cover": "assets/img/activities/a06.webp", "point": { "name": "重庆市川剧院", "lng": 106.5510, "lat": 29.5635 } }
]
```

- [ ] **Step 5: 编写 articles.json（12 条）**

字段：`{id, title, content, source, url, publish_time, category}`。示例与剩余条目表：

```json
[
  { "id": "ar01", "title": "「狱中八条」专题展在红岩革命历史博物馆开展", "content": "展览以狱中八条意见为核心，展出相关手稿、档案与影像资料，系统回顾狱中斗争经验总结的历史脉络。", "source": "红岩革命历史博物馆", "url": "https://www.hongyan.info/", "publish_time": "2026-11-15", "category": "文物数字化动态" },
  { "id": "ar02", "title": "綦江农民版画红色主题作品巡展启动", "content": "巡展汇集綦江版画传承人创作的《红岩》《狱中八条》等主题作品，走进区县文化馆与中小学校园。", "source": "重庆市綦江区文化和旅游发展委员会", "url": "https://www.cqqj.gov.cn/", "publish_time": "2026-11-01", "category": "非遗展览" }
]
```

其余 10 条按表录入（publish_time 逐条间隔 2~4 周，category 循环取四类）：

| id | title | source | category |
| --- | --- | --- | --- |
| ar03 | 重庆推进红色研学实践教育基地建设 | 重庆市教育委员会 | 红色研学政策 |
| ar04 | 荣昌夏布织造技艺入选国家级非遗名录十五周年 | 重庆市非遗保护中心 | 非遗展览 |
| ar05 | 渣滓洞、白公馆文物数字化保护项目通过验收 | 红岩联线 | 文物数字化动态 |
| ar06 | 中小学红色研学课程「行走的红岩课」发布 | 重庆市教育委员会 | 红色研学政策 |
| ar07 | 川剧《江姐》进校园公益演出季启动 | 重庆市川剧院 | 非遗展览 |
| ar08 | 学术研讨：红岩精神与新时代青少年教育 | 红岩精神研究会 | 红岩研究资讯 |
| ar09 | 重庆剪纸传承人走进社区开展红色主题体验课 | 重庆市非遗保护中心 | 非遗展览 |
| ar10 | 数字技术赋能红色资源保护利用研讨会举办 | 红岩联线 | 红岩研究资讯 |
| ar11 | 全市中小学生红色研学实践基地名单公布 | 重庆市教育委员会 | 红色研学政策 |
| ar12 | 红岩革命历史博物馆新增数字化展项「狱中诗抄」 | 红岩革命历史博物馆 | 文物数字化动态 |

（content 字段：每条按 title 展开 1~2 句客观陈述，风格与 ar01/ar02 一致。）

- [ ] **Step 6: 编写 corpus.json（50 条语料）**

字段：`{id, patterns[], title, content, child, source{title,url}, audience('qa'|'xiaolubu'|'both')}`。`child` 仅在 audience 为 xiaolubu/both 时必填，为小萝卜头第一人称口吻的 1~2 句回答。完整示例 3 条：

```json
[
  { "id": "kb-01", "patterns": ["狱中八条", "八条意见", "狱中总结"], "title": "狱中八条", "content": "狱中八条是1949年重庆解放前夕，被关押在渣滓洞、白公馆的共产党员总结的斗争经验教训，由罗广斌脱险后追记整理，包括防止领导成员腐化、加强党内教育、重视党员特别是领导干部的生活作风等八条意见，是红岩精神的重要组成部分。", "child": "叔叔阿姨们把我抱在怀里的时候，我听他们低声说过一些很重要的话……他们说要把在牢里学到的教训都记下来，留给以后的同志们。", "source": { "title": "红岩革命历史博物馆「狱中八条」专题", "url": "https://www.hongyan.info/" }, "audience": "both" },
  { "id": "kb-02", "patterns": ["小萝卜头", "宋振中", "最小的烈士"], "title": "小萝卜头宋振中", "content": "宋振中（1941—1949），江苏邳县人，宋绮云、徐林侠之子。八个月大时随父母入狱，在狱中长大，因长期营养不良、头大身小被称为「小萝卜头」。他在狱中用小铅笔头学习识字，并利用年龄小、看守松懈的条件为狱中党组织传递消息。1949年9月6日与父母一起在重庆歌乐山松林坡被杀害，牺牲时年仅8岁，是中国年龄最小的烈士。", "child": "我叫宋振中，大家都叫我小萝卜头。我在监狱里学会写字的，用的是一截很短的铅笔头。我最想去的地方是学校，外面的学校。", "source": { "title": "红岩革命历史博物馆英烈事迹", "url": "https://www.hongyan.info/" }, "audience": "both" },
  { "id": "kb-03", "patterns": ["江姐", "江竹筠"], "title": "江竹筠烈士", "content": "江竹筠（1920—1949），四川自贡人，1939年加入中国共产党。1948年因叛徒出卖被捕，关押于渣滓洞监狱，受尽酷刑仍坚贞不屈。1949年11月14日牺牲于重庆歌乐山电台岚垭，时年29岁。", "child": "江妈妈……大家叫她江姐。她受过很多苦，可是她从来不哭。她教过我，做人要像竹子一样直。", "source": { "title": "红岩联线英烈档案", "url": "https://www.hongyan.info/" }, "audience": "both" }
]
```

其余 47 条按表录入（child 栏标「—」表示该条 audience=qa 无 child）：

| id | 主题 | patterns | audience | 来源（红岩联线/红岩革命历史博物馆/重庆市非遗保护中心官网） |
| --- | --- | --- | --- | --- |
| kb-04 | 渣滓洞 | 渣滓洞 | both | 红岩联线遗址介绍 |
| kb-05 | 白公馆 | 白公馆、香山别墅 | both | 红岩联线遗址介绍 |
| kb-06 | 11·27大屠杀 | 1127、大屠杀、殉难 | qa | 红岩革命历史博物馆专题 |
| kb-07 | 红岩精神 | 红岩精神 | both | 红岩革命历史博物馆「红岩精神」专题 |
| kb-08 | 《红岩》小说 | 红岩小说、罗广斌、杨益言 | qa | 红岩联线文学史料 |
| kb-09 | 绣红旗 | 绣红旗、五星红旗 | both | 红岩革命历史博物馆展陈 |
| kb-10 | 陈然 | 陈然、自白书 | qa | 烈士诗抄展陈 |
| kb-11 | 许晓轩 | 许晓轩 | qa | 英烈档案 |
| kb-12 | 韩子栋（疯老头） | 韩子栋、疯老头 | qa | 英烈档案 |
| kb-13 | 挺进报 | 挺进报 | qa | 红岩联线史料 |
| kb-14 | 狱中诗社 | 狱中诗社、狱中诗 | both | 烈士诗抄展陈 |
| kb-15 | 江姐遗书 | 江姐遗书、托孤信 | qa | 红岩联线文物档案 |
| kb-16 | 松林坡 | 松林坡 | qa | 红岩联线遗址介绍 |
| kb-17 | 电台岚垭 | 电台岚垭 | qa | 红岩联线遗址介绍 |
| kb-18 | 新华日报 | 新华日报 | qa | 红岩联线史料 |
| kb-19 | 中共中央南方局 | 南方局 | qa | 红岩革命历史博物馆专题 |
| kb-20 | 抗战时期重庆 | 抗战、陪都 | qa | 红岩联线史料 |
| kb-21 | 綦江农民版画 | 綦江、版画、木刻 | both | 重庆市非遗保护中心名录 |
| kb-22 | 版画技艺 | 版画怎么、木刻刀法 | both | 重庆市非遗保护中心名录 |
| kb-23 | 红岩剪纸 | 剪纸 | both | 重庆市非遗保护中心名录 |
| kb-24 | 剪纸技艺 | 剪纸怎么、对称剪 | both | 重庆市非遗保护中心名录 |
| kb-25 | 荣昌夏布 | 夏布、苎麻 | both | 重庆市非遗保护中心名录 |
| kb-26 | 夏布织造 | 夏布怎么、绩麻、织布 | both | 重庆市非遗保护中心名录 |
| kb-27 | 重庆竹编 | 竹编 | both | 重庆市非遗保护中心名录 |
| kb-28 | 竹编技艺 | 竹编怎么、编法 | both | 重庆市非遗保护中心名录 |
| kb-29 | 川剧 | 川剧 | both | 重庆市非遗保护中心名录 |
| kb-30 | 川剧变脸 | 变脸 | both | 重庆市非遗保护中心名录 |
| kb-31 | 川剧江姐 | 川剧江姐 | qa | 重庆市川剧院资料 |
| kb-32 | 非遗是什么 | 非遗、非物质文化遗产 | qa | 重庆市非遗保护中心 |
| kb-33 | 国家级市级区别 | 国家级、市级、非遗级别 | qa | 重庆市非遗保护中心 |
| kb-34 | 荣昌夏布历史 | 夏布历史 | qa | 重庆市非遗保护中心名录 |
| kb-35 | 竹编与革命 | 竹编情报、竹编传递 | both | 红岩联线史料 |
| kb-36 | 綦江红色版画 | 红色版画、红岩版画 | qa | 綦江版画院资料 |
| kb-37 | 文物会说话 | 文物、针线包 | qa | 红岩革命历史博物馆 |
| kb-38 | 铅笔头 | 铅笔、铅笔头 | both | 红岩革命历史博物馆 |
| kb-39 | 研学活动 | 研学、研学怎么 | qa | 重庆市教育委员会 |
| kb-40 | 研学路线 | 研学路线、打卡 | qa | 重庆市教育委员会 |
| kb-41 | 红岩村 | 红岩村 | qa | 红岩联线遗址介绍 |
| kb-42 | 曾家岩 | 曾家岩、周公馆 | qa | 红岩联线遗址介绍 |
| kb-43 | 桂园 | 桂园 | qa | 红岩联线遗址介绍 |
| kb-44 | 黎明前夜 | 黎明、黎明前 | both | 红岩革命历史博物馆专题 |
| kb-45 | 狱中学习 | 狱中学习、识字 | both | 红岩革命历史博物馆专题 |
| kb-46 | 狱中放风 | 放风 | both | 红岩革命历史博物馆专题 |
| kb-47 | 松林坡血案 | 松林坡、血案 | qa | 红岩联线专题 |
| kb-48 | 入党誓词 | 入党、誓词 | qa | 红岩联线史料 |
| kb-49 | 红岩英烈 | 英烈、烈士名单 | qa | 红岩联线英烈档案 |
| kb-50 | 白公馆石榴树 | 石榴树、许晓轩 | both | 红岩革命历史博物馆展陈 |

（content 每条 2~4 句客观陈述；child 按小萝卜头孩童口吻写 1~2 句，仅涉及他在狱中的所见所闻；audience=qa 的条目不写 child。全部来源链接统一 https://www.hongyan.info/ 或 https://www.cqqj.gov.cn/ 等官方站点。）

- [ ] **Step 7: 编写 utils/assets.js 与 stores/data.js**

`web/src/utils/assets.js`：

```js
// 把 JSON 里的相对路径（如 assets/img/relics/r01.webp）映射为构建后的真实 URL
const imgMap = import.meta.glob('@/assets/img/**/*.webp', { eager: true, as: 'url' })

export function img(path) {
  const key = '/src/assets/img/' + String(path).replace(/^assets\/img\//, '')
  return imgMap[key] || ''
}
```

`web/src/stores/data.js`：

```js
import { defineStore } from 'pinia'
import relics from '@/data/relics.json'
import intangible from '@/data/intangible.json'
import works from '@/data/works.json'
import activities from '@/data/activities.json'
import articles from '@/data/articles.json'
import corpus from '@/data/corpus.json'

export const useDataStore = defineStore('data', {
  state: () => ({
    relics: [], intangible: [], works: [], activities: [], articles: [], corpus: [],
    loading: false,
    error: ''
  }),
  getters: {
    relicById: (s) => (id) => s.relics.find(r => r.id === id),
    intangibleById: (s) => (id) => s.intangible.find(i => i.id === id),
    workById: (s) => (id) => s.works.find(w => w.id === id),
    articleById: (s) => (id) => s.articles.find(a => a.id === id)
  },
  actions: {
    // 模拟异步加载以驱动三态组件；静态导入本身不会失败
    async loadAll() {
      this.loading = true
      this.error = ''
      try {
        await new Promise(resolve => setTimeout(resolve, 250))
        this.relics = relics
        this.intangible = intangible
        this.works = works
        this.activities = activities
        this.articles = articles
        this.corpus = corpus
      } catch (e) {
        this.error = String(e)
      } finally {
        this.loading = false
      }
    }
  }
})
```

- [ ] **Step 8: 验证**

```bash
cd "D:\红岩·非遗数字方舟\web" && node -e "
const relics = require('./src/data/relics.json');
const corpus = require('./src/data/corpus.json');
const works = require('./src/data/works.json');
console.log('relics:', relics.length, 'corpus:', corpus.length, 'works:', works.length);
const bad = corpus.filter(c => !c.patterns || !c.source || !c.source.title);
console.log('corpus 缺失字段条目:', bad.length);
const badChild = corpus.filter(c => c.audience !== 'qa' && !c.child);
console.log('应写 child 而未写:', badChild.length);
" && npm run test
```

Expected: relics: 8、corpus: 50、works: 30，两个缺失检查均为 0；vitest 通过（暂无测试，加 `--passWithNoTests` 亦可）。

- [ ] **Step 9: 提交（须先向用户确认）**

```bash
git add web/src/data web/src/stores/data.js web/src/utils/assets.js && git commit -m "feat: 基础模拟数据（文物/非遗/作品/活动/资讯/语料）与数据仓库"
```

