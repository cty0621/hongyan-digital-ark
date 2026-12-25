import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { message, Radio } from 'antd'
import { useWorkshopStore } from '@/stores/workshop'
import { useWorksStore } from '@/stores/works'
import { BraceletScene } from '@/components/workshop/BraceletScene.js'
import MaterialPanel from '@/components/workshop/MaterialPanel.jsx'
import SortRail from '@/components/workshop/SortRail.jsx'
import { PRESETS, MATERIAL_INDEX, CORDS } from '@/data/bracelet-materials'
import { compressImage, downloadDataUrl } from '@/utils/image'
import SectionTitle from '@/components/common/SectionTitle.jsx'

// 红忆工坊 · 铭记珠链：DIY 组装台 → 同页切换拨珠漫游体验
export default function BraceletStudio() {
  const navigate = useNavigate()
  const ws = useWorkshopStore()
  const worksStore = useWorksStore()

  const [step, setStep] = useState('studio') // studio | meditate
  const [selected, setSelected] = useState(null)
  const [narrative, setNarrative] = useState(null)
  const [preview, setPreview] = useState(null)

  const sceneRef = useRef(null)
  const stageRef = useRef(null)

  // 挂载 3D 场景（常驻，两步复用）
  useEffect(() => {
    const el = stageRef.current
    if (!el) { window.__braceletEffect = 'no-el'; return undefined }
    window.__braceletEffect = 'mounting'
    const scene = new BraceletScene(el, {
      onPick: (item) => setSelected(item),
      onBeadPassed: (item) => setNarrative(item)
    })
    sceneRef.current = scene
    window.__braceletScene = scene
    window.__braceletEffect = 'mounted'
    return () => { scene.dispose(); sceneRef.current = null; window.__braceletEffect = 'disposed' }
  }, [])

  // 珠链方案同步到 3D
  useEffect(() => {
    const items = ws.braceletPlan.map(p => ({ ...(MATERIAL_INDEX[p.id] || {}), ...p }))
    sceneRef.current?.setItems(items)
  }, [ws.braceletPlan])

  // 绳色同步
  useEffect(() => { sceneRef.current?.setCord(ws.cordId) }, [ws.cordId])

  // 切换模式后重算尺寸
  useEffect(() => {
    const t = setTimeout(() => sceneRef.current?.resize(), 60)
    return () => clearTimeout(t)
  }, [step])

  const addItem = (item) => {
    ws.setBraceletPlan([...ws.braceletPlan, { slot: item.slot, id: item.id }])
  }

  const applyPreset = (preset) => {
    ws.setBraceletPlan(preset.plan.map(p => ({ ...p })))
    ws.setCord(preset.cord)
    setSelected(null)
    message.success(`已套用预设「${preset.name}」`)
  }

  const clearPlan = () => { ws.setBraceletPlan([]); setSelected(null) }

  const exportPreview = async () => {
    if (!ws.braceletPlan.length) { message.warning('先串起至少一颗珠子，再生成预览图'); return }
    try {
      const url = await sceneRef.current.exportImage(1200)
      setPreview(url)
      return url
    } catch { message.error('预览图生成失败，请重试'); return null }
  }

  const submitToPlaza = async () => {
    if (!ws.braceletPlan.length) { message.warning('珠链还是空的，先串一颗珠子吧'); return }
    let cover = preview
    if (!cover) cover = await exportPreview()
    if (!cover) return
    try {
      const { dataUrl } = await compressImage(cover, { maxDim: 800 })
      const names = ws.braceletPlan.map(p => MATERIAL_INDEX[p.id]?.name).filter(Boolean).join(' · ')
      worksStore.submit({
        title: '我的铭记珠链',
        cover: dataUrl,
        desc: names,
        inspiration: '先烈记忆主珠 × 重庆非遗隔珠，把红岩记忆串在身边',
        category: '文创', type: '文创', theme: '红忆工坊 · 铭记珠链'
      })
      ws.complete('bracelet')
      message.success('已提交共创广场，作品等待审核')
    } catch { message.error('提交失败，请重试') }
  }

  const enterMeditate = () => {
    if (!ws.braceletPlan.length) { message.warning('先串起至少一颗珠子，再进入拨珠体验'); return }
    setNarrative(null)
    setStep('meditate')
  }

  const planMeta = ws.braceletPlan.map(p => MATERIAL_INDEX[p.id]).filter(Boolean)

  return (
    <div className={`bracelet-page ${step}`}>
      <div className="studio-head">
        <SectionTitle title="串一串红岩记忆" subtitle="以珠为链：先烈主珠铭记风骨，非遗隔珠传承手艺，尾牌寄挂心愿" />
        <div className="studio-actions">
          <Link className="btn btn-ghost" to="/plaza/workshop">返回工坊</Link>
          <Radio.Group value={ws.cordId} onChange={e => ws.setCord(e.target.value)} optionType="button" buttonStyle="solid" size="small">
            {CORDS.map(c => <Radio.Button key={c.id} value={c.id}>{c.name}</Radio.Button>)}
          </Radio.Group>
          <button className="btn btn-ghost" onClick={clearPlan}>清空珠链</button>
          <button className="btn btn-ghost" onClick={exportPreview}>生成预览图</button>
          <button className="btn btn-ghost" onClick={submitToPlaza}>提交作品墙</button>
          {step === 'studio'
            ? <button className="btn btn-primary" onClick={enterMeditate}>开始拨珠体验</button>
            : <button className="btn btn-ghost" onClick={() => setStep('studio')}>返回组装台</button>}
        </div>
      </div>

      <div className="preset-themes">
        <span className="preset-label">预设主题：</span>
        {PRESETS.map(p => (
          <button key={p.id} type="button" className="preset-btn" onClick={() => applyPreset(p)}>{p.name}</button>
        ))}
      </div>

      <div className={`studio-grid ${step === 'meditate' ? 'meditate-grid' : ''}`}>
        {step === 'studio' && (
          <MaterialPanel onPick={addItem} selected={selected} onSelect={setSelected} />
        )}

        <div className="studio-stage linen-card">
          <div className="bracelet-stage" ref={stageRef} />
          {step === 'studio' ? (
            <>
              <SortRail items={ws.braceletPlan} onChange={ws.setBraceletPlan} />
              <p className="postcard-tip">点选左侧素材入串；拖动下方珠子调换顺序，点 × 移除；点击 3D 珠子可查看事迹与非遗互文。</p>
              {preview && (
                <div className="preview-row">
                  <img className="preview-thumb" src={preview} alt="珠链预览图" />
                  <button className="btn btn-ghost" onClick={() => downloadDataUrl(preview, '铭记珠链预览.png')}>下载预览图</button>
                </div>
              )}
            </>
          ) : (
            <p className="postcard-tip meditate-tip">拖动珠子缓缓拨动，经过前方的主珠与隔珠，会浮现对应的故事与工艺。</p>
          )}
        </div>
      </div>

      {step === 'meditate' && narrative && (
        <div className="narrative-card linen-card">
          <button type="button" className="narrative-close" onClick={() => setNarrative(null)} aria-label="关闭">×</button>
          {narrative.slot === 'main' && narrative.narration && (
            <>
              <p className="narrative-motif">{narrative.narration.title}</p>
              <p className="narrative-motif-text">{narrative.narration.motifText}</p>
              <p className="narrative-body">{narrative.narration.body}</p>
              <p className="narrative-intertext"><b>非遗互文 · {narrative.craftName}：</b>{narrative.intertext}</p>
            </>
          )}
          {narrative.slot === 'main' && !narrative.narration && (
            <>
              <p className="narrative-motif">{narrative.name} · {narrative.fullName}</p>
              <p className="narrative-motto">「{narrative.motto}」</p>
              <p className="narrative-body">{narrative.deeds}</p>
              <p className="narrative-intertext"><b>非遗互文 · {narrative.craftName}：</b>{narrative.intertext}</p>
            </>
          )}
          {narrative.slot === 'accent' && (
            <>
              <p className="narrative-motif">{narrative.name} <span className="story-years">{narrative.area}</span></p>
              <p className="narrative-body">{narrative.science}</p>
              <p className="narrative-intertext"><b>红色互文：</b>{narrative.redStory}</p>
            </>
          )}
          {narrative.slot === 'tag' && (
            <>
              <p className="narrative-motif">{narrative.name} <span className="story-years">{narrative.symbol || ''}</span></p>
              <p className="narrative-body">{narrative.story}</p>
            </>
          )}
        </div>
      )}

      {step === 'meditate' && (
        <div className="meditate-counter">已串 {planMeta.length} 颗 · {planMeta.filter(m => m.slot === 'main').length} 颗主珠 · {planMeta.filter(m => m.slot === 'accent').length} 颗隔珠</div>
      )}
    </div>
  )
}
