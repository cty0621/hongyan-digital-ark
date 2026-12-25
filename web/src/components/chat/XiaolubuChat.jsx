import { useEffect, useRef, useState } from 'react'
import { Collapse, Input, message } from 'antd'
import { chat } from '@/api/ai'
import { useChatStore } from '@/stores/chat'
import SourceCite from '@/components/common/SourceCite.jsx'

const INTRO = '你好，我是小萝卜头。外面是什么样子的？你能跟我说说吗？'
const QUICK_ASKS = ['你上过学吗？', '你害怕吗？', '每天吃什么？', '你想出去吗？']

export default function XiaolubuChat() {
  const [draft, setDraft] = useState('')
  const [thinking, setThinking] = useState(false)
  const scrollRef = useRef(null)
  const sessions = useChatStore(s => s.sessions.xiaolubu)
  const addMessage = useChatStore(s => s.addMessage)
  const clearChat = useChatStore(s => s.clear)

  const scrollBottom = () => {
    requestAnimationFrame(() => {
      if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    })
  }

  useEffect(() => {
    // 用 getState() 现读，避免 StrictMode 下 effect 跑两次把开场白插两遍；
    // 同时把历史上已经重复插入的开场白清掉。
    const list = useChatStore.getState().sessions.xiaolubu
    const firstIntro = list.findIndex(m => m.role === 'assistant' && m.content === INTRO)
    const next = list.filter((m, i) => !(m.role === 'assistant' && m.content === INTRO && i !== firstIntro))
    if (!next.length) {
      addMessage('xiaolubu', { role: 'assistant', content: INTRO, sources: [] })
    } else if (next.length !== list.length) {
      useChatStore.setState(s => ({ sessions: { ...s.sessions, xiaolubu: next } }))
    }
    scrollBottom()
  }, [])

  useEffect(scrollBottom, [sessions.length, thinking])

  const send = async (preset) => {
    const question = (typeof preset === 'string' ? preset : draft).trim()
    if (!question || thinking) return
    setDraft('')
    addMessage('xiaolubu', { role: 'user', content: question })
    setThinking(true)
    scrollBottom()
    const history = sessions.slice(-8).map(m => ({ role: m.role, content: m.content }))
    const r = await chat({ mode: 'xiaolubu', question, history })
    addMessage('xiaolubu', { role: 'assistant', content: r.answer, sources: r.sources, simulated: r.simulated })
    setThinking(false)
    if (r.simulated) message.info('当前为模拟模式：代理未连接或无匹配语料，已用本地语料回答')
    scrollBottom()
  }

  return (
    <div className="xiaolubu-chat">
      <div className="xl-head">
        <div className="xl-avatar">小</div>
        <div className="xl-head-info">
          <p className="xl-head-title">小萝卜头·宋振中</p>
          <p className="xl-head-sub">1941-1949 · 最小的烈士</p>
        </div>
        <span className="xl-badge">8岁</span>
      </div>
      <div className="xl-chat-area" ref={scrollRef}>
        {sessions.map((m, i) => (
          <div key={i} className={`xl-msg ${m.role === 'user' ? 'user' : 'xiao'}`}>
            <div className="xl-name-tag">{m.role === 'user' ? '你' : '小萝卜头'}</div>
            <div className="xl-bubble-text">{m.content}</div>
            {m.role === 'assistant' && m.sources && m.sources.length > 0 && (
              <Collapse ghost className="source-fold" items={[{ key: '1', label: '查看史料依据', children: <SourceCite source={m.sources} /> }]} />
            )}
          </div>
        ))}
        {thinking && (
          <div className="xl-typing"><span></span><span></span><span></span></div>
        )}
      </div>
      <div className="xl-chips">
        {QUICK_ASKS.map(q => (
          <button key={q} type="button" className="xl-chip" disabled={thinking} onClick={() => send(q)}>{q}</button>
        ))}
      </div>
      <div className="xl-input-row">
        <Input value={draft} placeholder="问问他在狱中的见闻……" allowClear
               onChange={e => setDraft(e.target.value)} onPressEnter={() => send()} />
        <button className="btn btn-primary" disabled={thinking || !draft.trim()} onClick={() => send()}>发送</button>
        <button className="btn btn-outline" onClick={() => { clearChat('xiaolubu'); addMessage('xiaolubu', { role: 'assistant', content: INTRO, sources: [] }) }}>清空</button>
      </div>
    </div>
  )
}
