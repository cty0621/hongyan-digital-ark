import { lazy, Suspense } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'

// 导航数据（两级：一级栏目 + 二级子菜单），SiteHeader 复用
export const NAV_ITEMS = [
  { path: '/', label: '首页', children: [] },
  { path: '/digital-red', label: '数字红岩', children: [
    { path: '/digital-red/manuscript', label: '狱中八条·全息手稿' },
    { path: '/digital-red', label: '红岩人物展馆' } ] },
  { path: '/intangible', label: '非遗匠心', children: [
    { path: '/intangible', label: '重庆非遗文化展馆' },
    { path: '/intangible/papercut', label: '3D 文创数字展厅（文创+盲盒模块）' },
    { path: '/intangible/print', label: '版画生成器' },
    { path: '/intangible/crafts', label: '夏布·竹编文创' } ] },
  { path: '/ai-dream', label: 'AI 造梦', children: [
    { path: '/ai-dream/xiaolubu', label: '跨时空对话·小萝卜头' },
    { path: '/ai-dream/qa', label: '方舟知识库问答' },
    { path: '/ai-dream/poem', label: '狱中诗风写诗' },
    { path: '/ai-dream/photo-restore', label: 'AI 老照片修复' } ] },
  { path: '/plaza', label: '共创广场', children: [
    { path: '/plaza/workshop', label: '红忆工坊·文创' } ] },
  { path: '/study-tour', label: '云上研学', children: [
    { path: '/study-tour/vr', label: '渣滓洞 VR 漫游' },
    { path: '/study-tour/map', label: '红色打卡地图' },
    { path: '/study-tour/quiz', label: '研学答题·点亮地图' },
    { path: '/study-tour/activities', label: '研学活动日历' } ] },
  { path: '/archive', label: '档案资讯库', children: [] }
]

const HomeView = lazy(() => import('@/views/home/HomeView.jsx'))
const DigitalRedView = lazy(() => import('@/views/digital-red/DigitalRedView.jsx'))
const ManuscriptView = lazy(() => import('@/views/digital-red/ManuscriptView.jsx'))
const RelicDetailView = lazy(() => import('@/views/digital-red/RelicDetailView.jsx'))
const PhotoRestoreView = lazy(() => import('@/views/ai-dream/PhotoRestoreView.jsx'))
const IntangibleView = lazy(() => import('@/views/intangible/IntangibleView.jsx'))
const IntangibleDetailView = lazy(() => import('@/views/intangible/IntangibleDetailView.jsx'))
const PapercutView = lazy(() => import('@/views/intangible/PapercutView.jsx'))
const PrintmakerView = lazy(() => import('@/views/intangible/PrintmakerView.jsx'))
const CraftsView = lazy(() => import('@/views/intangible/CraftsView.jsx'))
const AiDreamHomeView = lazy(() => import('@/views/ai-dream/AiDreamHomeView.jsx'))
const XiaolubuView = lazy(() => import('@/views/ai-dream/XiaolubuView.jsx'))
const QaView = lazy(() => import('@/views/ai-dream/QaView.jsx'))
const PoemView = lazy(() => import('@/views/ai-dream/PoemView.jsx'))
const PlazaView = lazy(() => import('@/views/plaza/PlazaView.jsx'))
const WorkshopView = lazy(() => import('@/views/plaza/WorkshopView.jsx'))
const BraceletStudio = lazy(() => import('@/views/plaza/workshop/BraceletStudio.jsx'))
const PostcardStudio = lazy(() => import('@/views/plaza/workshop/PostcardStudio.jsx'))
const WorkDetailView = lazy(() => import('@/views/plaza/WorkDetailView.jsx'))
const StudyTourView = lazy(() => import('@/views/study-tour/StudyTourView.jsx'))
const VrView = lazy(() => import('@/views/study-tour/VrView.jsx'))
const MapView = lazy(() => import('@/views/study-tour/MapView.jsx'))
const QuizView = lazy(() => import('@/views/study-tour/QuizView.jsx'))
const ActivitiesView = lazy(() => import('@/views/study-tour/ActivitiesView.jsx'))
const ArchiveView = lazy(() => import('@/views/archive/ArchiveView.jsx'))
const ArticleDetailView = lazy(() => import('@/views/archive/ArticleDetailView.jsx'))
const AdminView = lazy(() => import('@/views/admin/AdminView.jsx'))
const NotFoundView = lazy(() => import('@/views/NotFoundView.jsx'))

const fallback = <div className="page-container"><p style={{ textAlign: 'center', padding: '3rem 0', color: 'var(--ink-secondary)' }}>页面加载中……</p></div>

export default function AppRoutes() {
  return (
    <Suspense fallback={fallback}>
      <Routes>
        <Route path="/" element={<HomeView />} />
        <Route path="/digital-red" element={<DigitalRedView />} />
        <Route path="/digital-red/manuscript" element={<ManuscriptView />} />
        <Route path="/digital-red/relic/:id" element={<RelicDetailView />} />
        <Route path="/digital-red/photo-restore" element={<Navigate to="/ai-dream/photo-restore" replace />} />
        <Route path="/intangible" element={<IntangibleView />} />
        <Route path="/intangible/:id" element={<IntangibleDetailView />} />
        <Route path="/intangible/papercut" element={<PapercutView />} />
        <Route path="/intangible/print" element={<PrintmakerView />} />
        <Route path="/intangible/crafts" element={<CraftsView />} />
        <Route path="/ai-dream" element={<AiDreamHomeView />} />
        <Route path="/ai-dream/xiaolubu" element={<XiaolubuView />} />
        <Route path="/ai-dream/qa" element={<QaView />} />
        <Route path="/ai-dream/poem" element={<PoemView />} />
        <Route path="/ai-dream/photo-restore" element={<PhotoRestoreView />} />
        <Route path="/plaza" element={<PlazaView />} />
        <Route path="/plaza/workshop" element={<WorkshopView />} />
        <Route path="/plaza/workshop/bracelet" element={<BraceletStudio />} />
        <Route path="/plaza/workshop/postcard" element={<PostcardStudio />} />
        <Route path="/plaza/work/:id" element={<WorkDetailView />} />
        <Route path="/study-tour" element={<StudyTourView />} />
        <Route path="/study-tour/vr" element={<VrView />} />
        <Route path="/study-tour/map" element={<MapView />} />
        <Route path="/study-tour/quiz" element={<QuizView />} />
        <Route path="/study-tour/activities" element={<ActivitiesView />} />
        <Route path="/archive" element={<ArchiveView />} />
        <Route path="/archive/article/:id" element={<ArticleDetailView />} />
        <Route path="/admin" element={<AdminView />} />
        <Route path="*" element={<NotFoundView />} />
      </Routes>
    </Suspense>
  )
}
