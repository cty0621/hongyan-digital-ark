import { useEffect, useRef, useState } from 'react'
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

  const placeholder = mode === 'xiaolubu'
    ? '问问小萝卜头在狱中的见闻……'
    : '输入红岩历史 / 非遗技艺问题，如：什么是狱中八条？'

  const scrollBottom = () => {
    requestAnimationFrame(() => {
      if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    })
  }

  useEffect(() => {
    if (!sessions.length && intro) addMessage(mode, { role: 'assistant', content: intro, sources: [] })
    scrollBottom()
  }, [])

  useEffect(scrollBottom, [sessions.length, thinking])

  const send = async () => {
    const q = draft.trim()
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
