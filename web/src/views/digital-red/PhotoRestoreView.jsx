import { useEffect, useState } from 'react'
import { Upload, message } from 'antd'
import { fileToImage, downloadDataUrl } from '@/utils/image'
import { restorePhoto } from '@/utils/woodcut'
import SectionTitle from '@/components/common/SectionTitle.jsx'
import StateViews from '@/components/common/StateViews.jsx'

// 内置样例：程序生成的「模糊老照片」（灰黄 + 噪点 + 划痕），无版权问题
const SAMPLES = [{ name: '狱中手稿照', seed: 1 }, { name: '白公馆旧影', seed: 2 }, { name: '歌乐山远眺', seed: 3 }]

function makeSample(seed) {
  const c = document.createElement('canvas')
  c.width = 640; c.height = 420
  const ctx = c.getContext('2d')
  ctx.fillStyle = ['#B8A98A', '#A9A18C', '#B3A694'][seed % 3]
  ctx.fillRect(0, 0, 640, 420)
  ctx.fillStyle = '#7A7263'
  ctx.beginPath(); ctx.moveTo(0, 300); ctx.lineTo(180, 150 + seed * 20); ctx.lineTo(360, 290); ctx.lineTo(500, 190 + seed * 10); ctx.lineTo(640, 300); ctx.lineTo(640, 420); ctx.lineTo(0, 420); ctx.closePath(); ctx.fill()
  ctx.fillStyle = '#5F594E'
  ctx.fillRect(240, 260, 120, 90)
  for (let i = 0; i < 9000; i++) {
    ctx.fillStyle = `rgba(${(i * 37) % 255}, ${(i * 53) % 255}, ${(i * 71) % 255}, 0.05)`
    ctx.fillRect((i * 97) % 640, (i * 61) % 420, 2, 2)
  }
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)'
  for (let i = 0; i < 26; i++) {
    ctx.beginPath()
    ctx.moveTo((i * 173) % 640, (i * 89) % 420)
    ctx.lineTo(((i * 173) % 640) + 60, ((i * 89) % 420) + 8)
    ctx.stroke()
  }
  return c.toDataURL('image/jpeg', 0.7)
}

export default function PhotoRestoreView() {
  const [original, setOriginal] = useState('')
  const [restored, setRestored] = useState('')
  const [slider, setSlider] = useState(50)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    const el = document.querySelector('.compare-before')
    if (el) el.style.setProperty('--cut', slider + '%')
  }, [slider])

  const loadSample = (s) => { setOriginal(makeSample(s.seed)); setRestored('') }

  const onFile = async (file) => {
    try {
      const im = await fileToImage(file)
      const c = document.createElement('canvas')
      c.width = im.width; c.height = im.height
      c.getContext('2d').drawImage(im, 0, 0)
      setOriginal(c.toDataURL('image/jpeg', 0.7))
      setRestored('')
    } catch { message.error('图片读取失败，换一张试试') }
  }

  const run = async () => {
    setBusy(true)
    try {
      const im = await new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.src = original })
      setRestored((await restorePhoto(im)).toDataURL('image/webp', 0.85))
      setSlider(50)
    } finally { setBusy(false) }
  }

  return (
    <div className="page-container">
      <SectionTitle title="AI 老照片修复" subtitle="上传或选择内置历史照片，拖动滑杆对比修复前后" />
      <div className="restore-toolbar linen-card">
        <Upload beforeUpload={(f) => { onFile(f); return false }} showUploadList={false} accept="image/*">
          <button className="btn btn-outline">📤 上传老照片</button>
        </Upload>
        <span className="or">或选内置照片：</span>
        {SAMPLES.map(s => (
          <button key={s.name} className="btn btn-outline" onClick={() => loadSample(s)}>{s.name}</button>
        ))}
        <button className="btn btn-primary" disabled={!original} onClick={run}>开始修复</button>
      </div>
      <div className="compare-box linen-card">
        {!original ? <StateViews type="empty" text="先上传或选择一张老照片" /> : (
          <>
            <div className="compare-stage" style={{ backgroundImage: `url(${restored || original})` }}>
              <img src={original} alt="修复前" className="compare-before" />
            </div>
            {restored && (
              <input type="range" min="0" max="100" value={slider}
                     onChange={e => setSlider(Number(e.target.value))} className="compare-slider" />
            )}
            <div className="compare-labels"><span>修复前</span><span>修复后</span></div>
            {restored && (
              <div className="result-actions">
                <button className="btn btn-primary" onClick={() => downloadDataUrl(restored, '老照片修复.webp')}>保存修复图</button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
