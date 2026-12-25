import { useMemo, useState } from 'react'
import { Input } from 'antd'
import { writePoem } from '@/api/ai'
import { watermarkImage, downloadDataUrl } from '@/utils/image'
import { POEM_KEYWORDS } from '@/utils/poem'
import SectionTitle from '@/components/common/SectionTitle.jsx'

// 推荐关键词（点一下加入、再点一下取消）
const KWS = ['红梅', '黎明', '铁窗', '信仰', '江姐', '红旗']
const WATERMARK = '红岩·非遗数字方舟 · 仅供研学学习，禁止商用'
const SERIF = '"NotoSerifSC-Bold", "Songti SC", "STSong", "SimSun", serif'

// 把整首诗（或 AI 返回的多行文本）拆成逐句的短行
function toLines(text) {
  const raw = String(text || '').trim()
  if (!raw) return []
  const parts = raw.includes('\n') ? raw.split(/\n+/) : raw.split(/[，,；;。]/)
  return parts
    .map((s) => s.trim().replace(/^[，,；;。.\s]+|[，,；;。.\s]+$/g, ''))
    .filter(Boolean)
}

function today() {
  const d = new Date()
  const p = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}.${p(d.getMonth() + 1)}.${p(d.getDate())}`
}

export default function PoemView() {
  const [keywords, setKeywords] = useState('')
  const [poem, setPoem] = useState(null)
  const [busy, setBusy] = useState(false)

  // 已选中的词签（输入框里出现该词即视为选中）
  const activeKws = useMemo(() => KWS.filter((k) => keywords.includes(k)), [keywords])
  // 输入里没被词表识别的词：给一行提示，避免「输了词却没进诗里」
  const unknownKws = useMemo(() => {
    const toks = keywords.split(/[\s,，、;；]+/).map((s) => s.trim()).filter(Boolean)
    return toks.filter((t) => !POEM_KEYWORDS.some((k) => t.includes(k) || k.includes(t)))
  }, [keywords])

  const toggleKw = (kw) => {
    if (busy) return
    setKeywords((prev) => prev.includes(kw)
      ? prev.replace(kw, '').replace(/\s+/g, ' ').trim()
      : (prev.trim() ? `${prev.trim()} ${kw}` : kw))
  }

  const run = async () => {
    if (busy || !keywords.trim()) return
    setBusy(true)
    try {
      const res = await writePoem(keywords)
      const kws = POEM_KEYWORDS.filter((k) => keywords.includes(k))
      setPoem({
        title: res.title || '狱中诗钞',
        lines: toLines(res.poem),
        simulated: res.simulated,
        kwText: (kws.length ? kws : ['红梅']).join(' · '),
        date: today(),
      })
    } finally {
      setBusy(false)
    }
  }

  const save = async () => {
    if (!poem) return
    const W = 900
    const H = 1200
    const c = document.createElement('canvas')
    c.width = W; c.height = H
    const ctx = c.getContext('2d')

    // 纸底 + 双线边框（诗笺）
    ctx.fillStyle = '#F7F0E1'; ctx.fillRect(0, 0, W, H)
    ctx.strokeStyle = '#C9A05E'; ctx.lineWidth = 3; ctx.strokeRect(28, 28, W - 56, H - 56)
    ctx.lineWidth = 1; ctx.strokeRect(40, 40, W - 80, H - 80)

    ctx.textAlign = 'center'
    ctx.fillStyle = '#8A6A2F'; ctx.font = `24px ${SERIF}`
    ctx.fillText('红 岩 · 狱 中 诗 钞', W / 2, 108)

    ctx.fillStyle = '#8B0000'; ctx.font = `bold 54px ${SERIF}`
    ctx.fillText(poem.title, W / 2, 208)

    ctx.strokeStyle = '#C9A05E'; ctx.lineWidth = 2
    ctx.beginPath(); ctx.moveTo(W / 2 - 86, 246); ctx.lineTo(W / 2 + 86, 246); ctx.stroke()

    // 诗句（逐句居中，按句数自动缩放）
    const n = Math.max(poem.lines.length, 1)
    const fontSize = n <= 4 ? 46 : 38
    const step = n <= 4 ? 108 : 80
    const blockH = (n - 1) * step
    const startY = 310 + ((880 - 310) - blockH) / 2 + fontSize * 0.35
    ctx.fillStyle = '#2B2118'; ctx.font = `${fontSize}px ${SERIF}`
    poem.lines.forEach((l, i) => ctx.fillText(l, W / 2, startY + i * step))

    // 落款：关键词 + 日期
    ctx.textAlign = 'right'
    ctx.fillStyle = '#6B5F52'; ctx.font = `26px ${SERIF}`
    ctx.fillText(`关键词 · ${poem.kwText}`, W - 96, 1006)
    ctx.fillText(poem.date, W - 96, 1048)

    // 印章「红岩」（压在落款上方，不遮字）
    ctx.save()
    ctx.translate(W - 168, 932)
    ctx.rotate(-0.07)
    ctx.strokeStyle = '#8B0000'; ctx.lineWidth = 5; ctx.strokeRect(-36, -36, 72, 72)
    ctx.fillStyle = '#8B0000'; ctx.font = `bold 30px ${SERIF}`; ctx.textAlign = 'center'
    ctx.fillText('红', 0, -4)
    ctx.fillText('岩', 0, 30)
    ctx.restore()

    ctx.textAlign = 'center'
    ctx.fillStyle = '#8A6A2F'; ctx.font = `22px ${SERIF}`
    ctx.fillText('模仿狱中诗社文风创作 · 文学创作，非历史文献', W / 2, 1096)

    const dataUrl = await watermarkImage(c.toDataURL('image/png'), WATERMARK)
    downloadDataUrl(dataUrl, `${poem.title.replace(/\s+/g, '')}.png`)
  }

  return (
    <div className="poem-stage">
    <div className="page-container poem-page">
      <SectionTitle title="狱中诗风 AI 写诗" subtitle="输入关键词（红梅、黎明、铁窗、信仰……），生成七言小诗" />
      <div className="poem-panel linen-card">
        <Input value={keywords} placeholder="如：红梅 黎明 信仰" maxLength={30} allowClear disabled={busy}
               onChange={e => setKeywords(e.target.value)} onPressEnter={run} />
        <div className="kw-hints">
          {KWS.map(kw => (
            <button
              key={kw}
              type="button"
              className={'kw-chip' + (activeKws.includes(kw) ? ' on' : '')}
              aria-pressed={activeKws.includes(kw)}
              disabled={busy}
              onClick={() => toggleKw(kw)}
            >{kw}</button>
          ))}
        </div>
        {unknownKws.length > 0 && (
          <p className="kw-unknown">未识别「{unknownKws.join('、')}」，将用推荐词补位</p>
        )}
        <button className="btn btn-primary poem-submit" disabled={busy || !keywords.trim()} onClick={run}>
          {busy ? <><span className="poem-spin" aria-hidden="true" />推敲中……</> : '提笔写诗'}
        </button>
      </div>
      {poem && (
        <div className="poem-result linen-card">
          <div className="poem-result-head">
            <h3 className="poem-title">{poem.title}</h3>
            <span className="poem-date">{poem.date}</span>
          </div>
          <div className="poem-lines">
            {poem.lines.map((l, i) => <p key={i} className="poem-line">{l}</p>)}
          </div>
          <div className="poem-sign">
            <span>关键词 · {poem.kwText}</span>
            <span className="poem-seal" aria-hidden="true">红岩</span>
          </div>
          <p className="poem-note">
            模仿狱中诗社文风创作
            <span className={`badge ${poem.simulated ? 'badge-gold' : 'badge-green'}`}>{poem.simulated ? '本地模拟生成' : 'AI 生成'}</span>
            · 文学创作，非历史文献
          </p>
          <div className="result-actions">
            <button className="btn btn-outline" onClick={save}>保存为图片</button>
          </div>
        </div>
      )}
    </div>
    </div>
  )
}