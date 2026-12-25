import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

/**
 * 小萝卜头·狱中微光 —— 五幕交互故事
 *
 * 整页是一个完全离线的单文件 WebGL 体验：
 *   web/public/story/xiaoluobotou.html  ⇐  hero-standalone.html（同一份文件）
 * 这里用全屏 iframe 承载它，使其在 /story/xiaoluobotou 路由下独立运行：
 * 自己的虚拟滚动、五幕时间轴、粒子花棚与原创环境声都不会和主站样式互相影响。
 *
 * 退出：故事页里的「退出故事 → 退出故事」不再只是回到开场，
 * 而是向父页面 postMessage({ type: 'xlbt-exit' })，由这里跳回「云上研学」。
 */
const EXIT_TO = '/'
// 故事页左上角「返回页面」按钮 → 回到「跨时空对话 · 小萝卜头」
const BACK_TO = '/ai-dream/xiaoluobu'

export default function XiaoluobotouStoryView() {
  const navigate = useNavigate()

  useEffect(() => {
    const onMessage = e => {
      if (e.data && e.data.type === 'xlbt-exit') navigate(EXIT_TO)
      else if (e.data && e.data.type === 'xlbt-back') navigate(BACK_TO)
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [navigate])

  return (
    <div
      className="xlbt-story-frame-wrap"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 2000,
        background: '#000',
        overflow: 'hidden',
      }}
    >
      <iframe
        src="/story/xiaoluobotou.html?v=20261225-handonly"
        title="小萝卜头·狱中微光｜五幕交互故事"
        allow="autoplay; camera"
        style={{
          display: 'block',
          width: '100%',
          height: '100%',
          border: 0,
          background: '#000',
        }}
      />
    </div>
  )
}
