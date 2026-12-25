import { useEffect, useRef, useState } from 'react'
import { Collapse, Input, message } from 'antd'
import { chat } from '@/api/ai'
import { useChatStore } from '@/stores/chat'
import SourceCite from '@/components/common/SourceCite.jsx'
import XiaoluoParticleAvatar from '@/components/xiaoluo/XiaoluoParticleAvatar.jsx'
import kbXiaolubu from '@/data/kb-xiaolubu.json'

const INTRO = '你好，我是小萝卜头。外面是什么样子的？你能跟我说说吗？'
const QUICK_ASKS = ['你上过学吗？', '你害怕吗？', '每天吃什么？', '你想出去吗？']

// 粒子场景里的对话面板：深色玻璃质感，逻辑与 XiaolubuChat 一致
export default function XiaolubuSceneChat({ onSpeakingChange }) {
  const [draft, setDraft] = useState('')
  const [thinking, setThinking] = useState(false)
  const scrollRef = useRef(null)
  const inputRef = useRef(null)
  const inputRowRef = useRef(null)
  const sessions = useChatStore(s => s.sessions.xiaolubu)
  const addMessage = useChatStore(s => s.addMessage)
  const clearChat = useChatStore(s => s.clear)

  useEffect(() => {
    onSpeakingChange?.(thinking)
  }, [thinking, onSpeakingChange])

  const scrollBottom = () => {
    requestAnimationFrame(() => {
      if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    })
  }

  useEffect(() => {
    // 现读状态，避免 StrictMode 下 effect 跑两次把开场白插两遍；顺便清掉历史重复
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
    const fromPreset = typeof preset === 'string'
    const question = (fromPreset ? preset : draft).trim()
    if (!question) {
      // 空输入点“发送”：不静默失灵，聚焦输入框并轻抖一下提示
      if (!thinking) {
        inputRef.current?.focus()
        const box = inputRowRef.current
        if (box) { box.classList.remove('nudge'); void box.offsetWidth; box.classList.add('nudge') }
      }
      return
    }
    if (thinking) return
    if (!fromPreset) setDraft('')
    addMessage('xiaolubu', { role: 'user', content: question })
    setThinking(true)
    scrollBottom()
    const history = sessions.slice(-8).map(m => ({ role: m.role, content: m.content }))
    try {
      const r = await chat({ mode: 'xiaolubu', question, history })
      addMessage('xiaolubu', { role: 'assistant', content: r.answer, sources: r.sources, simulated: r.simulated })
      if (r.simulated) message.info('当前为模拟模式：代理未连接或无匹配语料，已用本地语料回答')
    } catch {
      addMessage('xiaolubu', { role: 'assistant', content: '刚才走神了，没听清，你再问我一遍好不好？', sources: [] })
    } finally {
      setThinking(false)
      scrollBottom()
    }
  }

  return (
    <section className="xls-chat" aria-label="与小萝卜头对话">
      <div className="xls-chat-head">
        <XiaoluoParticleAvatar size={56} speaking={thinking} />
        <span className="xls-who">
          <b>小萝卜头 · 宋振中</b>
          <em>1941—1949 · 小萝卜头知识库 {kbXiaolubu.length} 条</em>
        </span>
        <span className={'xls-live' + (thinking ? ' on' : '')}>
          <i />{thinking ? '正在回应' : '在线'}
        </span>
      </div>

      <div className="xls-thread" ref={scrollRef}>
        {sessions.map((m, i) => (
          <div key={i} className={`xls-msg ${m.role === 'user' ? 'me' : 'him'}`}>
            <span className="xls-msg-name">{m.role === 'user' ? '你' : '小萝卜头'}</span>
            <p className="xls-bubble">{m.content}</p>
            {m.role === 'assistant' && m.sources && m.sources.length > 0 && (
              <Collapse ghost className="xls-src" items={[{ key: '1', label: '查看史料依据', children: <SourceCite source={m.sources} /> }]} />
            )}
          </div>
        ))}
        {thinking && (
          <div className="xls-typing"><span /><span /><span /></div>
        )}
      </div>

      <div className="xls-chips">
        {QUICK_ASKS.map(q => (
          <button key={q} type="button" className="xls-chip" disabled={thinking} onClick={() => send(q)}>{q}</button>
        ))}
      </div>

      <div className="xls-input" ref={inputRowRef}>
        <Input ref={inputRef} value={draft} placeholder="问问他狱中的见闻……" allowClear
               onChange={e => setDraft(e.target.value)} onPressEnter={() => send()} />
        <button type="button" className={'xls-send' + (draft.trim() ? '' : ' idle')} disabled={thinking}
                onClick={() => send()} aria-label="发送消息">{thinking ? '发送中…' : '发送'}</button>
        <button className="xls-clear" title="清空对话"
                onClick={() => { clearChat('xiaolubu'); addMessage('xiaolubu', { role: 'assistant', content: INTRO, sources: [] }) }}>清空</button>
      </div>
    </section>
  )
}
