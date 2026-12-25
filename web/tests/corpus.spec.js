import { describe, it, expect } from 'vitest'
import { scoreEntry, matchCorpus, MIN_PATTERN_LEN } from '@/utils/corpus'
import kbFangzhou from '@/data/kb-fangzhou.json'
import kbXiaolubu from '@/data/kb-xiaolubu.json'

const sample = [
  { id: 'a', patterns: ['狱中八条', '八条意见'], title: '狱中八条' },
  { id: 'b', patterns: ['江姐', '江竹筠'], title: '江姐' },
  { id: 'c', patterns: ['研学路线'], title: '研学' },
  { id: 'd', patterns: ['x'], title: '短pattern' }
]

describe('scoreEntry', () => {
  it('命中 pattern 按长度累加', () => {
    expect(scoreEntry('什么是狱中八条？', sample[0])).toBe(4)
    expect(scoreEntry('狱中八条和八条意见', sample[0])).toBe(8)
  })
  it('未命中为 0', () => {
    expect(scoreEntry('今天天气', sample[0])).toBe(0)
  })
  it('短于 MIN_PATTERN_LEN 的 pattern 不参与', () => {
    expect(MIN_PATTERN_LEN).toBe(2)
    expect(scoreEntry('xx', sample[3])).toBe(0)
  })
})

describe('matchCorpus', () => {
  it('返回按分数降序的命中项', () => {
    const r = matchCorpus('狱中八条和八条意见是什么', sample)
    expect(r[0].entry.id).toBe('a')
    expect(r[0].score).toBe(8)
  })
  it('无命中返回空数组', () => {
    expect(matchCorpus('香蕉苹果', sample)).toEqual([])
  })
  it('只检索传入的那一套知识库', () => {
    expect(matchCorpus('研学路线', sample)).toHaveLength(1)
    expect(matchCorpus('研学路线', sample.slice(0, 2))).toHaveLength(0)
  })
  it('topK 生效', () => {
    const r = matchCorpus('狱中八条和八条意见', sample, { topK: 1 })
    expect(r).toHaveLength(1)
  })
})

describe('两套知识库的数据完整性', () => {
  it('方舟知识库 62 条、小萝卜头知识库 30 条，id 各自唯一', () => {
    expect(kbFangzhou).toHaveLength(62)
    expect(kbXiaolubu).toHaveLength(30)
    expect(new Set(kbFangzhou.map(e => e.id)).size).toBe(62)
    expect(new Set(kbXiaolubu.map(e => e.id)).size).toBe(30)
  })
  it('字母前缀区分两套知识库：fz- 与 xl-', () => {
    expect(kbFangzhou.every(e => e.id.startsWith('fz-'))).toBe(true)
    expect(kbXiaolubu.every(e => e.id.startsWith('xl-'))).toBe(true)
  })
  it('每条都带标题、问法、正文与来源；小萝卜头知识库另带史实依据 basis', () => {
    for (const e of kbFangzhou) {
      expect(e.title && e.content && e.patterns.length && e.source?.title).toBeTruthy()
    }
    for (const e of kbXiaolubu) {
      expect(e.title && e.content && e.basis && e.patterns.length && e.source?.title).toBeTruthy()
    }
  })
})

describe('方舟知识库召回回归', () => {
  it('“重庆有哪些非遗”能召回重庆非遗总览，列出知识库收录的代表性项目', () => {
    const r = matchCorpus('重庆有哪些非遗', kbFangzhou)
    expect(r.length).toBeGreaterThan(0)
    expect(r[0].entry.title).toBe('重庆非遗总览')
    const content = r[0].entry.content
    ;['綦江农民版画', '红岩剪纸', '荣昌夏布', '重庆竹编', '川剧', '荣昌陶', '荣昌折扇'].forEach(name => {
      expect(content).toContain(name)
    })
  })
  it('“重庆有什么非遗”与“重庆非遗有哪些”都能命中总览而非泛泛定义', () => {
    for (const q of ['重庆有什么非遗', '重庆非遗有哪些']) {
      const r = matchCorpus(q, kbFangzhou)
      expect(r[0].entry.title).toBe('重庆非遗总览')
    }
  })
  it('“荣昌有什么非遗”能召回荣昌总览与荣昌夏布，而不是只剩“什么是非遗”', () => {
    const r = matchCorpus('我想了解荣昌有什么非遗', kbFangzhou)
    expect(r.length).toBeGreaterThan(0)
    expect(r[0].entry.title).toBe('荣昌非遗')
    expect(r[0].entry.content).toContain('荣昌陶')
    expect(r[0].entry.content).toContain('荣昌折扇')
    expect(r.map(x => x.entry.title)).toContain('荣昌夏布')
  })
  it('“红岩有哪些人物”能通过口语别名召回红岩英烈语料', () => {
    const r = matchCorpus('红岩有哪些人物', kbFangzhou)
    expect(r.map(x => x.entry.title)).toContain('红岩英烈')
  })
})

describe('小萝卜头知识库召回回归', () => {
  it('“你几岁”“你叫什么名字”命中人物口述条目', () => {
    expect(matchCorpus('你几岁', kbXiaolubu)[0].entry.title).toBe('我今年几岁')
    expect(matchCorpus('你叫什么名字', kbXiaolubu)[0].entry.title).toBe('我的名字')
  })
  it('“为什么叫小萝卜头”优先命中名字由来条目', () => {
    expect(matchCorpus('为什么叫小萝卜头', kbXiaolubu)[0].entry.title).toBe('为什么叫我小萝卜头')
  })
  it('“你上过学吗”命中想去上学条目', () => {
    expect(matchCorpus('你上过学吗', kbXiaolubu)[0].entry.title).toBe('我想去上学')
  })
  it('“你爸爸叫什么”命中爸爸妈妈条目', () => {
    expect(matchCorpus('你爸爸叫什么', kbXiaolubu)[0].entry.title).toBe('我的爸爸妈妈')
  })
  it('口语别名仍能把“坐牢”“几岁”这类问法归一', () => {
    const r = matchCorpus('你坐牢的时候怕不怕', kbXiaolubu)
    expect(r.map(x => x.entry.title)).toContain('我住的白公馆')
  })
})

describe('两套知识库互相隔离', () => {
  it('小萝卜头知识库查不到方舟知识库独有的条目', () => {
    expect(matchCorpus('研学路线', kbXiaolubu)).toEqual([])
    expect(matchCorpus('什么是非遗', kbXiaolubu)).toEqual([])
  })
  it('方舟知识库不收录小萝卜头口述条目', () => {
    expect(matchCorpus('你的外号', kbFangzhou)).toEqual([])
  })
})