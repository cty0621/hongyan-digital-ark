import { useEffect, useRef, useState } from 'react'
import { Switch, message } from 'antd'
import { Link, useNavigate } from 'react-router-dom'
import { useWorkshopStore } from '@/stores/workshop'
import { useWorksStore } from '@/stores/works'
import { BraceletScene } from '@/components/workshop/BraceletScene.js'
import MaterialPanel from '@/components/workshop/MaterialPanel.jsx'
import SortRail from '@/components/workshop/SortRail.jsx'
import PresetThemes from '@/components/workshop/PresetThemes.jsx'
import SectionTitle from '@/components/common/SectionTitle.jsx'
import { compressImage, downloadDataUrl } from '@/utils/image'
import { CHARMS } from '@/data/workshop-materials'

// 红链串忆：3D 手串编辑器
export default function BraceletStudio() {
  const stageRef = useRef(null)
  const sceneRef = useRef(null)
  const navigate = useNavigate()
  const [items, setItems] = useState(useWorkshopStore.getState().braceletPlan)
  const [cord, setCord] = useState(useWorkshopStore.getState().cordId)
  const [wear, setWear] = useState(false)
  const [webglFail, setWebglFail] = useState(false)

  const ws = useWorkshopStore

  useEffect(() => {
    try {
      const scene = new BraceletScene(stageRef.current)
      scene.setItems(items)
      scene.setCord(cord)
      sceneRef.current = scene
    } catch (e) {
      setWebglFail(true) // WebGL 不可用：降级提示，排序条仍可用
    }
    return () => sceneRef.current?.dispose()
  }, []) // 场景只初始化一次，后续用命令更新

  // 素材/排序变化 → 同步场景与 store
  const applyItems = (next) => {
    setItems(next)
    sceneRef.current?.setItems(next)
    ws.getState().setBraceletPlan(next)
  }

  const applyCord = (id) => {
    setCord(id)
    sceneRef.current?.setCord(id)
    ws.getState().setCord(id)
  }

  // 素材栏回调：绳单独处理（不进珠序）
  const pickItem = (item, kind) => {
    if (kind === 'cord') { applyCord(item.id); return }
    applyItems([...items, { id: item.id, kind }])
  }

  const applyPreset = (preset) => {
    applyItems(preset.plan)
    applyCord(preset.cord)
    message.success(`已套用「${preset.name}」主题`)
  }

  const toggleWear = (on) => {
    setWear(on)
    sceneRef.current?.setWearPreview(on)
  }

  // 导出：高清渲染 + 底部信息条合成
  const exportImage = async () => {
    try {
      const dataUrl = await sceneRef.current.exportImage(1400)
      const im = new Image()
      im.src = dataUrl
      await new Promise(r => { im.onload = r })
      // 合成底图 + 信息条
      const W = 1400, H = 1700
      const cv = document.createElement('canvas')
      cv.width = W; cv.height = H
      const ctx = cv.getContext('2d')
      ctx.fillStyle = '#F7F2E9'
      ctx.fillRect(0, 0, W, H)
      ctx.drawImage(im, 100, 80, 1200, 1200)
      ctx.fillStyle = '#2B2118'
      ctx.font = '600 44px "Noto Serif SC", serif'
      ctx.textAlign = 'center'
      ctx.fillText('红链串忆 · 我的红岩纪念', W / 2, 1380)
      const charmNames = items.filter(i => i.kind === 'charm').map(i => CHARMS.find(c => c.id === i.id)?.name).filter(Boolean)
      ctx.fillStyle = '#6B5B4A'
      ctx.font = '30px "Noto Serif SC", serif'
      ctx.fillText(charmNames.length ? `配饰：${[...new Set(charmNames)].join('、')}（灵感来自红岩史料）` : '灵感来自红岩史料', W / 2, 1440)
      ctx.fillStyle = '#8A7A66'
      ctx.font = '26px "Noto Serif SC", serif'
      ctx.fillText('红岩·非遗数字方舟 · 红忆工坊', W / 2, 1500)
      downloadDataUrl(cv.toDataURL('image/png'), '红链串忆-我的手串.png')
      useWorkshopStore.getState().complete('bracelet')
      navigate('/plaza/workshop', { state: { done: 'bracelet' } })
    } catch (e) {
      message.error('导出失败，请重试')
    }
  }

  // 提交共创广场：压缩导出图 → 走审核流；成功后复制作品链接
  const submitToPlaza = async () => {
    try {
      const dataUrl = await sceneRef.current.exportImage(1400)
      const { dataUrl: compressed } = await compressImage(dataUrl, { maxDim: 800 })
      const work = useWorksStore.getState().submit({
        title: '我的手串 · 红链串忆',
        cover: compressed,
        desc: items.filter(i => i.kind === 'charm').map(i => CHARMS.find(c => c.id === i.id)?.name).filter(Boolean).join('、') || '红岩主题手串',
        inspiration: '红岩史料（详见素材释义）',
        category: '文创', type: '文创', theme: '红忆工坊'
      })
      const link = window.location.origin + '/plaza/work/' + work.id
      navigator.clipboard?.writeText(link).catch(() => {})
      message.success('已提交共创广场，作品链接已复制，等待审核')
    } catch (e) { message.error('提交失败，请重试') }
  }

  return (
    <div className="page-container">
      <div className="studio-head">
        <SectionTitle title="红链串忆 · 3D 手串" subtitle="以珠为链——每一颗珠子、每一枚配饰，都对应一段红岩记忆" />
        <div className="studio-actions">
          <Link className="btn btn-ghost" to="/plaza/workshop">返回工坊</Link>
          <span className="wear-switch">佩戴视角 <Switch size="small" checked={wear} onChange={toggleWear} /></span>
          <button className="btn btn-ghost" disabled={items.length === 0 || webglFail} onClick={submitToPlaza}>提交共创广场</button>
          <button className="btn btn-primary" disabled={items.length === 0 || webglFail} onClick={exportImage}>导出成品图</button>
        </div>
      </div>
      <div className="studio-grid">
        <MaterialPanel onPick={pickItem} />
        <div className="studio-stage linen-card">
          {webglFail
            ? <div className="bracelet-stage fallback"><p>当前浏览器不支持 3D 预览。<br />你仍可以通过下方排序条与预设主题完成手串方案设计。</p></div>
            : <div ref={stageRef} className="bracelet-stage"></div>}
          <PresetThemes onApply={applyPreset} />
          <SortRail items={items} onChange={applyItems} />
        </div>
      </div>
    </div>
  )
}
