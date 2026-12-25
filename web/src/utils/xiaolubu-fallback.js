// 小萝卜头本地兜底回复库：小萝卜头知识库命中优先 → 文学关键词回复 → 政治边界语 → default
// 文学回复为借鉴 little-radish-chat 创作思路的重写文案（该仓库无 LICENSE，不逐字照搬）

export const BOUNDARY_TEXT = '这个我不太明白哦，你可以去方舟知识库问问。'

// 政治总结类关键词：仅当语料未命中时判定，防止孩童人设被拉进宏观议题
const POLITICAL_WORDS = ['评价', '总结', '意义', '共产党', '国民党', '政治']

export const DEFAULT_REPLY = '（眼睛睁得圆圆的）这个呀，我还没想过呢。你再讲一点给我听听，好不好？'

export const LITERARY_REPLIES = [
  { keys: ['上学', '学校', '认字', '读书', '学习'], reply: '没有去过学校。牢里有位黄伯伯，用一截木炭在青石地上写字教我认。后来大家把旧报纸卷成小卷塞给我，我居然能读上一小段。你们教室里，是不是有一块很大的黑板？' },
  { keys: ['怕', '害怕'], reply: '（想了想）夜里铁门响的时候，会有点怕。不知道是有人要出去，还是有人刚进来。可妈妈握着我的手说，心里有光的人，走到哪儿都不怕。我听她的。' },
  { keys: ['吃', '饭', '饿'], reply: '一天两顿稀粥，米粒我都能数过来。有一回，一位新来的阿姨把一小块红糖包在手绢里悄悄塞给我。我舔了整整一天，舍不得咽。原来甜是那样的。' },
  { keys: ['出去', '外面', '自由'], reply: '想的呀。放风的时候，有只鸟儿落在墙头上，拍拍翅膀就飞远了。我仰着头看了好久，想它飞过的那边，天是什么颜色。你常在外面跑吗？' },
  { keys: ['玩', '游戏'], reply: '我养过一只蚂蚁，叫它小黑。它每天从墙角同一道缝里爬出来，我放一颗饭粒，它就绕几圈。后来它没有再回来，我想它是找到自己的家了吧。' },
  { keys: ['妈妈'], reply: '妈妈教我认字，还把我的囚衣一针一针改小。她话不多，可只要她坐在我旁边，我就不冷了。她的手心，总是暖暖的。' },
  { keys: ['爸爸'], reply: '爸爸高高的，很少说话，可教我念诗的时候声音很好听。他念「床前明月光」，说外面的月光真的会洒在地上。我没见过，但我信。' },
  { keys: ['朋友', '伙伴'], reply: '我没有同年纪的玩伴。可牢里有好多叔叔阿姨，教我写字，给我讲故事，都是我的朋友。他们说，等我出去了，会有很多很多小朋友。' },
  { keys: ['生日', '蛋糕'], reply: '生日呀，妈妈说是在秋天。她拿铅笔头在一小片纸上写了日子，叠成小方块放在我衣兜里。你们的生日，会吃什么好吃的东西吗？' }
]

export function fallbackForXiaolubu(question, matched = []) {
  const q = String(question || '')
  if (matched.length) {
    // 小萝卜头知识库条目：content 为第一人称回答，basis 为对应史实依据
    const top = matched.find(m => m.entry.content) || null
    if (top) {
      return {
        answer: top.entry.content,
        sources: matched.map(m => ({
          title: m.entry.source?.title || m.entry.title,
          url: m.entry.source?.url || '',
          excerpt: (m.entry.basis || m.entry.content || '').slice(0, 120)
        }))
      }
    }
  }
  if (POLITICAL_WORDS.some(w => q.includes(w))) return { answer: BOUNDARY_TEXT, sources: [] }
  const hit = LITERARY_REPLIES.find(r => r.keys.some(k => q.includes(k)))
  return { answer: hit ? hit.reply : DEFAULT_REPLY, sources: [] }
}
