// 红忆工坊 · 铭记珠链素材库
// 三类组件：main 先烈记忆主珠 / accent 重庆非遗隔珠 / tag 铭记尾牌
// 先烈事迹与非遗互文文案取自语料库 people.json，史实不虚构；意象仅作精神象征。

// 先烈记忆主珠（7 位红岩人物；featured 为拨珠体验中重点弹窗叙事）
export const MAIN_BEADS = [
  {
    id: 'jiangjie', slot: 'main',
    name: '江姐', fullName: '江竹筠', years: '1920—1949',
    motto: '一针一线，坚贞不屈', motif: 'plum', featured: true,
    image: '/assets/img/people/jiangjie.png',
    color: '#C23B22',
    craftName: '蜀绣',
    deeds: '1939 年加入中国共产党。1948 年因叛徒出卖被捕，关押渣滓洞，受尽酷刑仍坚贞不屈，在狱中坚持斗争，教难友识字、绣红旗。1949 年 11 月 14 日牺牲于电台岚垭，时年 29 岁。就义前留下遗言：孩子们决不要娇养，粗茶淡饭足矣。',
    spirit: '一针一线绣红旗，一腔热血守信仰。竹之直节，是为共产党人的气节；蜀绣之韧，是为匠人一世的专注。',
    intertext: '蜀绣千针万线，慢而笃定，一针不可偏。正如江姐面对酷刑不改初心，漫长煎熬中守住信仰，针脚一般沉稳坚定。',
    narration: {
      title: '红梅 · 坚贞',
      motifText: '红岩上红梅开，千里冰霜脚下踩。红梅以傲雪枝头，象征江姐历尽酷刑而不改其志的坚贞。',
      body: '江竹筠（江姐）1948 年被捕后关押渣滓洞，受尽酷刑仍坚贞不屈，在狱中教难友识字、与难友一同绣红旗。1949 年 11 月 14 日牺牲，时年 29 岁。'
    }
  },
  {
    id: 'xiaoluobotou', slot: 'main',
    name: '小萝卜头', fullName: '宋振中', years: '1941—1949',
    motto: '纯粹赤诚，向往光明', motif: 'daisy', featured: true,
    image: '/assets/img/people/xiaoluobotou.png',
    color: '#EDE3C8',
    craftName: '荣昌陶',
    deeds: '宋绮云、徐林侠之子。8 个月大时随父母入狱，因长期营养不良头大身小，被称为「小萝卜头」。在狱中用一截小铅笔头学认字，并利用年龄小、看守松懈的条件为狱中难友传递消息。1949 年 9 月 6 日与父母一同遇害，年仅 8 岁。',
    spirit: '牢房锁得住身体，锁不住一颗向往光明的童心。荣昌陶的胚土再朴实，烧出的器皿也能映出光。',
    intertext: '泥土经烈火淬炼成型。小萝卜头困于牢笼，依旧保有纯粹赤诚之心，始终向往自由与光明。',
    narration: {
      title: '雏菊 · 狱中童年',
      motifText: '雏菊纤细却向阳开放，象征牢房里长不大的童年，与那份始终向往光明的纯粹赤诚。',
      body: '宋振中（小萝卜头）8 个月大随父母入狱，在牢房中长到 8 岁。他用一截小铅笔头学认字，还为狱中难友传递消息。1949 年 9 月 6 日遇害，距新中国成立仅二十四天，是中国年龄最小的烈士。'
    }
  },
  {
    id: 'xuyunfeng', slot: 'main',
    name: '许云峰', fullName: '原型许晓轩', years: '1916—1949',
    motto: '风骨刚毅，坚如磐石', motif: 'rock', featured: false,
    image: '/assets/img/people/xuyunfeng.png',
    color: '#5A6B62',
    craftName: '奉节木雕',
    deeds: '原型许晓轩，江苏江都人，1938 年加入中国共产党，1939 年起在重庆从事地下工作。1940 年被捕，先后关押息烽集中营、白公馆，是狱中秘密党组织的核心成员。1949 年 11 月 27 日牺牲于白公馆大屠杀，时年 33 岁。',
    spirit: '风骨刚毅，坚如磐石——狱中战友共同的记忆，正是奉节木雕刀下那块不动的磐石。',
    intertext: '木雕凿去多余，留存铮铮风骨。许云峰身陷牢狱傲骨不改，千凿万刻而本心不动，风骨刚毅，坚如磐石。',
    narration: null
  },
  {
    id: 'chenggang', slot: 'main',
    name: '成岗', fullName: '原型陈然', years: '1923—1949',
    motto: '笔墨为刃，传递信念', motif: 'ink', featured: false,
    image: '/assets/img/people/chenggang.png',
    color: '#3A3632',
    craftName: '篆刻火漆',
    deeds: '原型陈然，河北香河人，《挺进报》负责人。在狱中写下《我的「自白」书》：「对着死亡我放声大笑，魔鬼的宫殿在笑声中动摇。」1949 年 10 月 28 日牺牲于大坪刑场，时年 26 岁。',
    spirit: '笔墨为刃，传递信念——一行油印小字，就是黑夜里的一盏灯；一枚火漆印鉴，就是承诺的凭证。',
    intertext: '火漆印缄，一诺千金。成岗以笔墨为刃传递信念，印鉴所封，是至死不渝的承诺。',
    narration: null
  },
  {
    id: 'shuangqiang', slot: 'main',
    name: '双枪老太婆', fullName: '原型陈联诗等', years: '小说人物',
    motto: '柔韧顽强、刚柔并济', motif: 'bamboo', featured: false,
    image: '/assets/img/people/shuangqiang.png',
    color: '#6E8B6A',
    craftName: '重庆竹编',
    deeds: '原型为华蓥山游击队多位女英雄的合体（陈联诗、邓惠中等）。小说中「双枪老太婆」智勇双全，令敌人闻风丧胆，是华蓥山游击队的精神象征，多次掩护革命同志、组织武装斗争。',
    spirit: '柔韧顽强、刚柔并济——竹可编篮，亦可成枪；最软的竹篾，编出最韧的筋骨。',
    intertext: '竹篾交错，柔韧而不易折断。如同双枪老太婆，心怀柔情，亦有抗争勇气，刚柔并济，顽强斗争。',
    narration: null
  },
  {
    id: 'huaziliang', slot: 'main',
    name: '华子良', fullName: '原型韩子栋', years: '1908—1992',
    motto: '隐忍坚守、静待曙光', motif: 'lacquer', featured: false,
    image: '/assets/img/people/huaziliang.png',
    color: '#7A4A2E',
    craftName: '大漆漆器',
    deeds: '原型韩子栋，山东阳谷人，1934 年被捕，辗转多地监狱，在白公馆装疯卖傻十五年，每日在院坝跑步锻炼身体。1947 年借买菜之机成功脱险，是白公馆越狱的传奇人物，建国后曾任贵州省政协副主席。',
    spirit: '隐忍坚守，静待曙光——大漆髹饰，七道工序一道都不能省；等待黎明，十五年一天都不能松。',
    intertext: '大漆要一遍遍沉寂等待，方能生出温润光泽。华子良长期隐忍蛰伏，默默积蓄力量，在漫长等待之中静待曙光。',
    narration: null
  },
  {
    id: 'pengsongtao', slot: 'main',
    name: '彭松涛', fullName: '原型彭咏梧', years: '1915—1948',
    motto: '热血赤诚、不屈报国', motif: 'papercut', featured: false,
    image: '/assets/img/people/pengsongtao.png',
    color: '#B23A2E',
    craftName: '重庆剪纸',
    deeds: '原型彭咏梧，重庆云阳人，1938 年加入中国共产党。1947 年组织下川东武装起义，1948 年 1 月在战斗中牺牲，敌人将其头颅悬挂示众。江竹筠得知噩耗后强忍悲痛，继续丈夫未竟的事业。',
    spirit: '热血赤诚、不屈报国——红纸一刀一剪，剪去浮华留下筋骨；镂空之处透进的光，正是他未竟的理想。',
    intertext: '剪纸一刀一镂，舍弃浮华、留住本心。彭松涛烈士于黑暗中坚守信仰，以热血镌刻理想，镂空之处即是光明。',
    narration: null
  }
]

// 重庆非遗隔珠（工艺科普 + 红色互文）
export const ACCENT_BEADS = [
  {
    id: 'embroidery', slot: 'accent',
    name: '蜀绣', area: '重庆 · 蜀绣',
    color: '#D98C8C',
    science: '蜀绣以蚕丝为线，针法严谨、针脚平齐，晕针分层晕染出花鸟人物，是中国四大名绣之一。',
    redStory: '千针万线慢而笃定，一如狱中革命者在漫长煎熬中守住信仰，一针不可偏。'
  },
  {
    id: 'pottery', slot: 'accent',
    name: '荣昌陶', area: '重庆荣昌 · 陶器',
    color: '#B07A4A',
    science: '荣昌陶取本地红泥、白泥塑形，经烧制而成，质地细腻、器形朴拙，是重庆代表性陶艺品类。',
    redStory: '泥土经烈火淬炼成型，正如困境中淬出的赤诚；朴实的胚土，也能映出光。'
  },
  {
    id: 'woodcarving', slot: 'accent',
    name: '奉节木雕', area: '重庆奉节 · 木雕',
    color: '#8A5A34',
    science: '奉节木雕循木施刀，凿去多余、留存本色，线条刚劲，常见磐石、花鸟等题材。',
    redStory: '凿去浮华留筋骨，千凿万刻本心不动，象征身陷牢狱而傲骨不改。'
  },
  {
    id: 'bamboo', slot: 'accent',
    name: '重庆竹编', area: '重庆秀山 · 竹编',
    color: '#7C9A72',
    science: '重庆山区竹资源丰富，竹篾经纬交错，可编篮、扇、玩具与器物，柔韧而不易折断。',
    redStory: '竹篾交错编出韧骨，最软的竹篾亦可成器，象征刚柔并济、顽强斗争。'
  },
  {
    id: 'lacquer', slot: 'accent',
    name: '大漆漆器', area: '重庆 · 大漆',
    color: '#5C3A24',
    science: '大漆髹饰需层层涂布、反复打磨等待，方能温润成光，工序一道都不能省。',
    redStory: '沉寂等待方成光泽，如同长期隐忍蛰伏、默默积蓄力量，静待曙光。'
  },
  {
    id: 'papercut', slot: 'accent',
    name: '重庆剪纸', area: '重庆 · 剪纸',
    color: '#C8452F',
    science: '重庆民间剪纸以红纸一剪一镂，镂空留形，常取红梅、五星、剪影等题材，是朴素的民间造型艺术。',
    redStory: '剪去浮华留本心，镂空之处透进的光，正是未竟的理想。'
  }
]

// 铭记尾牌（挂在珠链末端的纪念牌，造型复用几何体配饰工厂）
export const TAGS = [
  { id: 'plum', slot: 'tag', name: '红梅牌', symbol: '傲雪不屈', color: '#C23B22',
    story: '「红岩上红梅开，千里冰霜脚下踩。」红梅是红岩精神的标志性意象。' },
  { id: 'star', slot: 'tag', name: '红星牌', symbol: '红星闪耀', color: '#D4AF37',
    story: '狱中革命者凭记忆绣出五星，迎接心中的新中国。' },
  { id: 'book', slot: 'tag', name: '小书牌', symbol: '读书明志', color: '#7A2E1D',
    story: '小萝卜头在狱中坚持学习，用树枝作笔、大地作纸，牺牲时年仅 8 岁。' },
  { id: 'dove', slot: 'tag', name: '和平鸽牌', symbol: '和平向往', color: '#F2EDE4',
    story: '革命者奋斗的终点是和平与幸福，和平鸽寄托着对今日山河无恙的祝福。' },
  { id: 'chain', slot: 'tag', name: '锁链纹牌', symbol: '斗争岁月', color: '#8A8A8A',
    story: '锁链象征被囚禁的斗争岁月，也象征共产党人的意志是钢铁，锁链锁不住信仰。' },
  { id: 'marker', slot: 'tag', name: '地标微刻牌', symbol: '红岩足迹', color: '#B08D57',
    story: '刻下红岩地标的微缩印记，把渣滓洞、白公馆、红岩村的故事带在身边。' }
]

export const CORDS = [
  { id: 'red', name: '红绳', color: '#8B0000' },
  { id: 'brown', name: '素棕绳', color: '#8A6B4F' }
]

// 按 id 查素材（主珠 / 隔珠 / 尾牌统一索引）
export const MATERIAL_INDEX = Object.fromEntries(
  [...MAIN_BEADS, ...ACCENT_BEADS, ...TAGS].map(m => [m.id, m])
)

// 三套预设主题：一键套用整串方案
export const PRESETS = [
  {
    id: 'plum-theme', name: '红梅寄志', cord: 'red',
    plan: [
      { slot: 'main', id: 'jiangjie' }, { slot: 'accent', id: 'embroidery' },
      { slot: 'main', id: 'xiaoluobotou' }, { slot: 'accent', id: 'pottery' },
      { slot: 'main', id: 'pengsongtao' }, { slot: 'tag', id: 'plum' }
    ]
  },
  {
    id: 'youth-theme', name: '少年初心', cord: 'brown',
    plan: [
      { slot: 'main', id: 'xiaoluobotou' }, { slot: 'accent', id: 'pottery' },
      { slot: 'main', id: 'chenggang' }, { slot: 'tag', id: 'book' }
    ]
  },
  {
    id: 'spark-theme', name: '星火绵延', cord: 'red',
    plan: [
      { slot: 'main', id: 'xuyunfeng' }, { slot: 'accent', id: 'woodcarving' },
      { slot: 'main', id: 'shuangqiang' }, { slot: 'accent', id: 'bamboo' },
      { slot: 'main', id: 'huaziliang' }, { slot: 'tag', id: 'star' }
    ]
  }
]
