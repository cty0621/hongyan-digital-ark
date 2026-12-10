// 红忆工坊手串素材库：每个素材绑定红色故事与史料出处

export const BEADS = [
  {
    id: 'cinnabar', name: '朱砂红珠', symbol: '信仰', color: '#C23B22',
    story: '朱砂色象征红岩英烈炽热的信仰。渣滓洞狱中，革命者用米粒、棉絮传递党的消息，信仰之火从未熄灭。',
    source: { title: '红岩联线·狱中斗争史料', url: '' }
  },
  {
    id: 'wood', name: '原木珠', symbol: '质朴坚守', color: '#A9744F',
    story: '小萝卜头在狱中用树枝在地上写字学习，木质的质朴正如革命者的坚守。',
    source: { title: '红岩革命历史博物馆·小萝卜头专题', url: '' }
  },
  {
    id: 'crystal', name: '水晶珠', symbol: '光明希望', color: '#DCE8F0',
    story: '透明如水，象征黎明前的光明与希望。1949 年 11 月 30 日，重庆解放的红旗终于插上山城。',
    source: { title: '红岩联线·重庆解放史料', url: '' }
  },
  {
    id: 'ink', name: '墨色石珠', symbol: '黑暗岁月', color: '#3A3632',
    story: '深沉的墨色，铭记狱中黑暗岁月与牺牲的先烈，提醒后人珍惜来之不易的今天。',
    source: { title: '红岩联线·11·27 烈士殉难纪念专题', url: '' }
  }
]

export const CHARMS = [
  {
    id: 'plum', name: '红梅吊坠', symbol: '傲雪不屈',
    story: '「红岩上红梅开，千里冰霜脚下踩。」红梅是红岩精神的标志性意象。',
    source: { title: '歌剧《江姐》主题曲《红梅赞》', url: '' }
  },
  {
    id: 'star', name: '五角星', symbol: '红星闪耀',
    story: '狱中革命者凭记忆绣出五星，迎接心中的新中国。',
    source: { title: '红岩联线·狱中绣红旗史料', url: '' }
  },
  {
    id: 'book', name: '小书', symbol: '小萝卜头读书',
    story: '小萝卜头在狱中坚持学习，用树枝作笔、大地作纸，牺牲时年仅 8 岁。',
    source: { title: '红岩革命历史博物馆·小萝卜头专题', url: '' }
  },
  {
    id: 'chain', name: '锁链纹', symbol: '斗争岁月',
    story: '锁链象征被囚禁的斗争岁月，也象征着「共产党人的意志是钢铁」，锁链锁不住信仰。',
    source: { title: '《红岩》小说·江姐台词', url: '' }
  },
  {
    id: 'marker', name: '地标微刻', symbol: '红岩足迹',
    story: '刻下红岩地标的微缩印记，把渣滓洞、白公馆、红岩村的故事带在身边。',
    source: { title: '红岩联线·地标简介', url: '' }
  },
  {
    id: 'dove', name: '和平鸽', symbol: '和平向往',
    story: '革命者奋斗的终点是和平与幸福，和平鸽寄托着对今日山河无恙的祝福。',
    source: { title: '红岩联线·英烈遗志专题', url: '' }
  }
]

export const CORDS = [
  { id: 'red', name: '红绳', color: '#8B0000' },
  { id: 'brown', name: '素棕绳', color: '#8A6B4F' }
]

// 三套预设主题：一键套用整串方案
export const PRESETS = [
  {
    id: 'plum-theme', name: '红梅寄志', cord: 'red',
    plan: [
      { id: 'cinnabar', kind: 'bead' }, { id: 'plum', kind: 'charm' },
      { id: 'cinnabar', kind: 'bead' }, { id: 'cinnabar', kind: 'bead' },
      { id: 'cinnabar', kind: 'bead' }, { id: 'plum', kind: 'charm' },
      { id: 'cinnabar', kind: 'bead' }
    ]
  },
  {
    id: 'youth-theme', name: '少年初心', cord: 'brown',
    plan: [
      { id: 'wood', kind: 'bead' }, { id: 'wood', kind: 'bead' },
      { id: 'book', kind: 'charm' }, { id: 'wood', kind: 'bead' },
      { id: 'wood', kind: 'bead' }, { id: 'book', kind: 'charm' },
      { id: 'wood', kind: 'bead' }
    ]
  },
  {
    id: 'spark-theme', name: '星火绵延', cord: 'red',
    plan: [
      { id: 'crystal', kind: 'bead' }, { id: 'ink', kind: 'bead' },
      { id: 'star', kind: 'charm' }, { id: 'crystal', kind: 'bead' },
      { id: 'ink', kind: 'bead' }, { id: 'star', kind: 'charm' },
      { id: 'crystal', kind: 'bead' }
    ]
  }
]
