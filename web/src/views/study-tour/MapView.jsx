import { useEffect, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Modal } from 'antd'
import { useDataStore } from '@/stores/data'
import { useQuizStore } from '@/stores/quiz'
import echarts from '@/utils/echarts'
import chongqingGeo from '@/assets/geo/chongqing.json'
import SectionTitle from '@/components/common/SectionTitle.jsx'

// 打卡点位（id 与 quiz.json 一致，答题解锁联动）
const SITES = [
  { id: 'zhazidong', name: '渣滓洞监狱旧址', lng: 106.4345, lat: 29.5630, address: '重庆市沙坪坝区歌乐山', desc: '全国重点文物保护单位，红岩精神重要载体。' },
  { id: 'baigongguan', name: '白公馆监狱旧址', lng: 106.4290, lat: 29.5585, address: '重庆市沙坪坝区歌乐山', desc: '小萝卜头一家曾被囚禁于此。' },
  { id: 'hongyancun', name: '红岩革命纪念馆', lng: 106.4990, lat: 29.5530, address: '重庆市渝中区红岩村', desc: '中共中央南方局暨八路军驻重庆办事处旧址所在地。' },
  { id: 'qijiang', name: '綦江农民版画院', lng: 106.6510, lat: 29.0280, address: '重庆市綦江区', desc: '国家级非遗綦江农民版画的传承展示基地。' },
  { id: 'rongchang', name: '荣昌夏布小镇', lng: 105.5944, lat: 29.4047, address: '重庆市荣昌区', desc: '国家级非遗荣昌夏布织造技艺的展示与体验地。' },
  { id: 'chuanju', name: '重庆市川剧院', lng: 106.5510, lat: 29.5635, address: '重庆市渝中区', desc: '国家级非遗川剧的演出与传承基地。' }
]

export default function MapView() {
  const mapRef = useRef(null)
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [selected, setSelected] = useState(null)
  const [visible, setVisible] = useState(false)
  const dataStore = useDataStore()
  const isUnlocked = useQuizStore(s => s.isUnlocked)
  const chartRef = useRef(null)

  useEffect(() => {
    const init = async () => {
      await dataStore.loadAll()
      const chart = echarts.init(mapRef.current)
      chartRef.current = chart
      echarts.registerMap('chongqing', chongqingGeo)

      const activityPoints = dataStore.activities.map(a => ({
        name: a.point?.name || a.title, value: [a.point?.lng || 106.5, a.point?.lat || 29.5],
        address: a.address, desc: a.desc, highlight: true
      }))
      const sitePoints = SITES.map(s => ({ name: s.name, value: [s.lng, s.lat], address: s.address, desc: s.desc, highlight: false, locked: !isUnlocked(s.id) }))

      chart.setOption({
        tooltip: { formatter: p => p.name },
        geo: {
          map: 'chongqing', roam: true, itemStyle: { areaColor: '#F0E6D0', borderColor: '#8B0000' },
          emphasis: { itemStyle: { areaColor: '#E4D3B0' }, label: { show: false } }
        },
        series: [{
          type: 'scatter', coordinateSystem: 'geo',
          data: [...activityPoints, ...sitePoints],
          symbolSize: 16,
          itemStyle: {
            color: (p) => p.data?.locked ? '#B8B0A4' : (p.data?.highlight ? '#C9A05E' : '#8B0000'),
            shadowBlur: (p) => p.data?.locked ? 0 : 8,
            shadowColor: 'rgba(139,0,0,0.4)'
          },
          label: {
            show: true,
            formatter: (p) => p.data?.locked ? `🔒 ${p.name}` : p.name,
            position: 'right', color: '#2B2118', fontSize: 11
          }
        }]
      })

      chart.on('click', (params) => {
        if (params.componentType === 'series') {
          setSelected(params.data)
          setVisible(true)
        }
      })

      const target = searchParams.get('point')
      if (target) {
        const p = activityPoints.find(x => x.name === target)
        if (p) { setSelected(p); setVisible(true) }
      }
    }
    init()
    return () => chartRef.current?.dispose()
  }, [])

  return (
    <div className="page-container">
      <SectionTitle title="非遗 + 红色打卡地图" subtitle="点开点位看地址与简介，支持研学活动联动高亮" />
      <div className="map-stage linen-card">
        <div ref={mapRef} className="map-canvas"></div>
      </div>
      <Modal open={visible} onCancel={() => setVisible(false)} footer={null} width="min(520px, 92vw)"
             title={selected?.name || ''}>
        {selected && (selected.locked ? (
          <>
            <p className="point-desc">🔒 这个点位还未点亮。答对「研学答题」中该点的题目，即可在地图上点亮它。</p>
            <div style={{ marginTop: '1rem', textAlign: 'center' }}>
              <button type="button" className="btn btn-primary" onClick={() => { setVisible(false); navigate('/study-tour/quiz') }}>前往研学答题</button>
            </div>
          </>
        ) : (
          <>
            <p className="point-desc">{selected.desc}</p>
            <p className="point-addr">📍 {selected.address}</p>
            <p className="point-tip">打开地图 App 搜索「{selected.name}」即可导航前往</p>
          </>
        ))}
      </Modal>
    </div>
  )
}
