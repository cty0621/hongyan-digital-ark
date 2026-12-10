import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Upload, message } from 'antd'
import { useDataStore } from '@/stores/data'
import { useWorksStore, filterWorks } from '@/stores/works'
import { rgbHistogram, histDistance } from '@/utils/histogram'
import { compressImage, loadImage } from '@/utils/image'
import { img } from '@/utils/assets'
import SectionTitle from '@/components/common/SectionTitle.jsx'
import StateViews from '@/components/common/StateViews.jsx'
import WorkCard from '@/components/common/WorkCard.jsx'
import FilterBar from '@/components/common/FilterBar.jsx'
import SubmitWorkDialog from './SubmitWorkDialog.jsx'

export default function PlazaView() {
  const navigate = useNavigate()
  const dataStore = useDataStore()
  const worksStore = useWorksStore()
  const filters = useWorksStore(s => s.filters)
  const setFilters = useWorksStore(s => s.setFilters)
  const allWorks = useWorksStore(s => s.works)
  const addView = useWorksStore(s => s.addView)
  const filtered = useMemo(() => filterWorks(allWorks, filters), [allWorks, filters])

  const [submitVisible, setSubmitVisible] = useState(false)
  const [searching, setSearching] = useState(false)
  const [imageResults, setImageResults] = useState(null)

  useEffect(() => { dataStore.loadAll() }, [])

  const displayWorks = imageResults || filtered

  const goDetail = (w) => {
    addView(w.id)
    navigate(`/plaza/work/${w.id}`)
  }

  const histogramOf = async (url) => {
    const im = await loadImage(url)
    const c = document.createElement('canvas')
    c.width = 32; c.height = 32
    c.getContext('2d').drawImage(im, 0, 0, 32, 32)
    return rgbHistogram(c.getContext('2d').getImageData(0, 0, 32, 32).data)
  }

  const onSearchImage = async (file) => {
    setSearching(true)
    setImageResults(null)
    try {
      const { dataUrl } = await compressImage(file, { maxDim: 256 })
      const target = await histogramOf(dataUrl)
      const scored = []
      for (const w of allWorks) {
        try {
          const h = await histogramOf(img(w.cover))
          scored.push({ w, d: histDistance(target, h) })
        } catch { /* 封面缺失跳过 */ }
      }
      scored.sort((a, b) => a.d - b.d)
      setImageResults(scored.slice(0, 6).map(s => s.w))
    } catch {
      message.error('图片解析失败，换一张试试')
    } finally {
      setSearching(false)
    }
  }

  return (
    <div className="page-container">
      <SectionTitle title="红岩共创广场" subtitle="匠心标杆 · AI 星火 · 指尖薪火——学习、体验、创作、沉淀" />
      <Link to="/plaza/workshop" className="workshop-banner linen-card">
        <span className="banner-text">🎨 红忆工坊 · 数字文创 DIY——串手串、写明信片，把红岩记忆做成属于你的纪念 →</span>
      </Link>
      <FilterBar modelValue={filters} onChange={setFilters} />
      <div className="image-search linen-card">
        <span className="is-label">以图搜文创：</span>
        <Upload beforeUpload={(f) => { onSearchImage(f); return false }} showUploadList={false} accept="image/*">
          <button className="btn btn-outline" disabled={searching}>📤 上传图片找相似作品</button>
        </Upload>
        {imageResults && <button className="btn btn-outline" onClick={() => setImageResults(null)}>退出搜图模式</button>}
        {searching && <span className="is-hint">正在比对颜色特征……</span>}
        {!searching && imageResults && !imageResults.length && <span className="is-hint">没有找到风格相近的作品</span>}
      </div>
      {!displayWorks.length
        ? <StateViews type="empty" text="这个筛选组合下还没有作品。" />
        : (
          <div className="works-grid">
            {displayWorks.map(w => (
              <WorkCard key={w.id} work={w} onClick={goDetail} />
            ))}
          </div>
        )}

      <button className="float-submit btn btn-primary" onClick={() => setSubmitVisible(true)}>＋ 提交作品</button>
      <SubmitWorkDialog open={submitVisible} onClose={() => setSubmitVisible(false)} />
    </div>
  )
}
