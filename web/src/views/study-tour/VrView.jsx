import { useEffect, useRef } from 'react'
import { createVrScene } from '@/three/vrScene'
import SectionTitle from '@/components/common/SectionTitle.jsx'

const SCRIPT = '渣滓洞原是一座小煤窑，因渣多煤少而得名。1943 年起，这里被用作监狱。牢房狭小阴暗，放风坝是难友们为数不多的活动空间。1949 年 11 月 27 日，大屠杀发生，两百余位烈士在此殉难。今天，我们走进这座院坝，缅怀英烈，也记住他们在狱中绣红旗、写诗、坚持学习的模样。'

export default function VrView() {
  const stageRef = useRef(null)
  const sceneRef = useRef(null)

  useEffect(() => {
    sceneRef.current = createVrScene(stageRef.current)
    return () => {
      try { speechSynthesis.cancel() } catch { /* ignore */ }
      sceneRef.current?.dispose()
    }
  }, [])

  const speak = () => {
    try {
      const u = new SpeechSynthesisUtterance(SCRIPT)
      u.lang = 'zh-CN'
      u.rate = 0.9
      speechSynthesis.cancel()
      speechSynthesis.speak(u)
    } catch { /* 无语音引擎时静默，讲解词常驻展示 */ }
  }

  return (
    <div className="page-container">
      <SectionTitle title="渣滓洞 VR 漫游" subtitle="WASD 移动、拖拽转视角——自建示意场景，非实景拍摄" />
      <div className="vr-stage linen-card" ref={stageRef}></div>
      <div className="vr-toolbar">
        <button className="btn btn-outline" onClick={speak}>🔊 播放讲解</button>
        <button className="btn btn-outline" onClick={() => speechSynthesis.cancel()}>⏹ 停止</button>
        <span className="vr-hint">场景为 Three.js 白模示意，配合下方讲解文字参观</span>
      </div>
      <div className="vr-caption linen-card">
        <h3>渣滓洞 · 讲解词</h3>
        <p>{SCRIPT}</p>
      </div>
    </div>
  )
}
