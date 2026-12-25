import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Collapse, Input, message } from 'antd'
import { chat } from '@/api/ai'
import { useChatStore } from '@/stores/chat'
import SourceCite from '@/components/common/SourceCite.jsx'

export default function ChatPanel({ mode, intro }) {
  const [draft, setDraft] = useState('')
  const [thinking, setThinking] = useState(false)
  const scrollRef = useRef(null)
  const sessions = useChatStore(s => s.sessions[mode])
  const addMessage = useChatStore(s => s.addMessage)
  const clearChat = useChatStore(s => s.clear)
  // 支持从其他页面带着问题跳进来，例如 /ai-dream/qa?q=「狱中八条」第一条…
  const [searchParams, setSearchParams] = useSearchParams()
  const lastAutoQuestion = useRef('')

  const placeholder = mode === 'xiaolubu'
    ? '问问小萝卜头在狱中的见闻……'
    : '输入红岩历史 / 非遗技艺问题，如：什么是狱中八条？'

  const scrollBottom = () => {
    requestAnimationFrame(() => {
      if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    })
  }

  const seededIntro = useRef(false)
  useEffect(() => {
    // StrictMode 下 effect 会跑两遍，用 ref 兜住，避免开场白被重复写入两条
    if (!seededIntro.current && !sessions.length && intro) {
      seededIntro.current = true
      addMessage(mode, { role: 'assistant', content: intro, sources: [] })
    }
    scrollBottom()
  }, [])

  useEffect(scrollBottom, [sessions.length, thinking])

  const ask = async (text) => {
    const q = String(text || '').trim()
    if (!q || thinking) return
    setDraft('')
    addMessage(mode, { role: 'user', content: q })
    setThinking(true)
    scrollBottom()
    const history = sessions.slice(-8).map(m => ({ role: m.role, content: m.content }))
    const r = await chat({ mode, question: q, history })
    addMessage(mode, { role: 'assistant', content: r.answer, sources: r.sources, simulated: r.simulated })
    setThinking(false)
    if (r.simulated) message.info('当前为模拟模式：代理未连接或无匹配语料，已用本地语料回答')
    scrollBottom()
  }

  const send = () => ask(draft)

  // 地址栏带 ?q= 时自动追问一次，并清掉参数（刷新/返回不再重复提问）
  useEffect(() => {
    const q = searchParams.get('q')
    if (!q) { lastAutoQuestion.current = ''; return }
    if (lastAutoQuestion.current === q) return
    lastAutoQuestion.current = q
    const next = new URLSearchParams(searchParams)
    next.delete('q')
    setSearchParams(next, { replace: true })
    ask(q)
  }, [searchParams])

  return (
    <div className="chat-panel">
      <div className="chat-scroll" ref={scrollRef}>
        {sessions.map((m, i) => (
          <div key={i} className={`msg-row ${m.role}`}>
            <div className={`avatar ${m.role}`}>{m.role === 'user' ? '我' : (mode === 'xiaolubu' ? '宋' : '舟')}</div>
            <div className="bubble">
              <p className="bubble-text">{m.content}</p>
              {m.role === 'assistant' && m.sources && m.sources.length > 0 && (
                mode === 'xiaolubu' ? (
                  <Collapse ghost className="source-fold" items={[{ key: '1', label: '查看史料依据', children: <SourceCite source={m.sources} /> }]} />
                ) : (
                  <SourceCite source={m.sources} />
                )
              )}
            </div>
          </div>
        ))}
        {thinking && (
          <div className="msg-row assistant">
            <div className="avatar assistant">{mode === 'xiaolubu' ? '宋' : '舟'}</div>
            <div className="bubble"><p className="bubble-text">正在思考……</p></div>
          </div>
        )}
      </div>
      <div className="chat-input-row">
        <Input value={draft} placeholder={placeholder} allowClear
               onChange={e => setDraft(e.target.value)} onPressEnter={send} />
        <button className="btn btn-primary" disabled={thinking || !draft.trim()} onClick={send}>发送</button>
        <button className="btn btn-outline" onClick={() => { clearChat(mode); addMessage(mode, { role: 'assistant', content: intro, sources: [] }) }}>清空</button>
      </div>
    </div>
  )
}