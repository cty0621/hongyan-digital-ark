import { useState } from 'react'
import SourceCite from '@/components/common/SourceCite.jsx'
import { pickQuestions, isPassed } from '@/utils/quiz'

// 答题环节：抽 2 题 → 选择 → 判定 → 解析 → 全对回调 / 答错重试
export default function QuizPlay({ site, onPassed }) {
  const [round, setRound] = useState(0)          // 重试轮次（用于重抽）
  const [picked, setPicked] = useState([])       // 用户所选选项索引
  const [submitted, setSubmitted] = useState(false)

  const questions = useState(() => pickQuestions(site, 2))[0]
  const passed = submitted && isPassed(questions.map((q, i) => picked[i] === q.answer))

  const choose = (qi, oi) => {
    if (submitted) return
    setPicked(prev => { const next = [...prev]; next[qi] = oi; return next })
  }

  const submit = () => {
    if (picked.some(v => v === undefined)) return
    setSubmitted(true)
    if (isPassed(questions.map((q, i) => picked[i] === q.answer))) {
      setTimeout(() => onPassed(), 900)  // 短暂展示全对状态后回调
    }
  }

  const retry = () => { setRound(r => r + 1); setPicked([]); setSubmitted(false) }

  return (
    <div className="quiz-play" key={round}>
      <p className="quiz-rule">本点挑战随机抽取 {questions.length} 题，全部答对即可点亮地图点位。</p>
      {questions.map((q, qi) => {
        const done = submitted
        const right = picked[qi] === q.answer
        return (
          <div key={qi} className={`quiz-item${done ? (right ? ' ok' : ' bad') : ''}`}>
            <div className="quiz-item-head">
              <span className="quiz-num">{qi + 1}</span>
              <h4>{q.q}</h4>
            </div>
            <div className="quiz-options">
              {q.options.map((opt, oi) => {
                const chosen = picked[qi] === oi
                let cls = 'quiz-option'
                if (done) {
                  if (oi === q.answer) cls += ' right'
                  else if (chosen) cls += ' wrong'
                } else if (chosen) cls += ' chosen'
                return (
                  <button key={oi} type="button" className={cls} onClick={() => choose(qi, oi)}>{opt}</button>
                )
              })}
            </div>
            {done && !right && <p className="quiz-explain">正确答案：{q.options[q.answer]}。{q.explain}</p>}
            {done && right && <p className="quiz-explain ok">{q.explain}</p>}
            {done && <div className="quiz-source"><SourceCite source={q.source} /></div>}
          </div>
        )
      })}
      {!submitted
        ? <button type="button" className="btn btn-primary" disabled={picked.some(v => v === undefined)} onClick={submit}>提交答案</button>
        : (passed
            ? <p className="quiz-passed">✅ 全部答对！该点位已点亮</p>
            : <button type="button" className="btn btn-primary" onClick={retry}>查看解析后重新挑战</button>)}
    </div>
  )
}