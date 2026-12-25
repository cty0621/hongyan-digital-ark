import { lazy, Suspense } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
// 研学活动日历 / 红色打卡地图 改为同步加载：进入页面即完整出图，不闪「页面加载中」占位
import MapView from '@/views/study-tour/MapView.jsx'
import ActivitiesView from '@/views/study-tour/ActivitiesView.jsx'
// 红忆工坊主页同样同步加载：体积小，进入即渲染，不等懒加载 chunk
import WorkshopView from '@/views/plaza/WorkshopView.jsx'

// 导航数据（两级：一级栏目 + 二级子菜单），SiteHeader 复用
export const NAV_ITEMS = [
  { path: '/', label: '首页', children: [] },
  { path: '/digital-red', label: '数字红岩', children: [
    { path: '/digital-red/manuscript', label: '狱中八条·全息手稿' },
    { path: '/digital-red', label: '红岩人物展馆' } ] },
  { path: '/intangible/hall-3d', label: '非遗匠心', children: [
    { path: '/intangible/hall-3d', label: '重庆非遗文化数字展厅' },
    { path: '/intangible/papercut', label: '3D 文创数字展厅（文创+盲盒模块）' } ] },
  { path: '/ai-dream', label: 'AI 造梦', children: [
    { path: '/ai-dream/xiaoluobu', label: '跨时空对话·小萝卜头' },
    { path: '/ai-dream/qa', label: '方舟知识库问答' },
    { path: '/ai-dream/poem', label: '狱中诗风写诗' } ] },
  { path: '/plaza', label: '共创广场', activePrefixes: ['/plaza'], children: [] },
  { path: '/story/xiaoluobotou', label: '云上研学', activePrefixes: ['/study-tour'], children: [
    { path: '/story/xiaoluobotou', label: '小萝卜头·狱中微光' },
    { path: '/study-tour/map', label: '红色打卡地图' },
    { path: '/study-tour/quiz', label: '研学答题·点亮地图' },
    { path: '/study-tour/activities', label: '研学活动日历' } ] },
  { path: '/archive', label: '档案资讯库', children: [] }
]

const HomeView = lazy(() => import('@/views/home/HomeView.jsx'))
const DigitalRedView = lazy(() => import('@/views/digital-red/DigitalRedView.jsx'))
const ManuscriptView = lazy(() => import('@/views/digital-red/ManuscriptView.jsx'))
const RelicDetailView = lazy(() => import('@/views/digital-red/RelicDetailView.jsx'))
const IntangibleView = lazy(() => import('@/views/intangible/IntangibleView.jsx'))
const IntangibleDetailView = lazy(() => import('@/views/intangible/IntangibleDetailView.jsx'))
const PapercutView = lazy(() => import('@/views/intangible/PapercutView.jsx'))
const SpaceWalkView = lazy(() => import('@/views/intangible/SpaceWalkView.jsx'))
const PrintmakerView = lazy(() => import('@/views/intangible/PrintmakerView.jsx'))
const CraftsView = lazy(() => import('@/views/intangible/CraftsView.jsx'))
const XiaolubuView = lazy(() => import('@/views/ai-dream/XiaolubuView.jsx'))
const XiaoluobotouStoryView = lazy(() => import('@/views/story/XiaoluobotouStoryView.jsx'))
const QaView = lazy(() => import('@/views/ai-dream/QaView.jsx'))
const PoemView = lazy(() => import('@/views/ai-dream/PoemView.jsx'))
const BraceletStudio = lazy(() => import('@/views/plaza/workshop/BraceletStudio.jsx'))
const PostcardStudio = lazy(() => import('@/views/plaza/workshop/PostcardStudio.jsx'))
const WorkDetailView = lazy(() => import('@/views/plaza/WorkDetailView.jsx'))
const QuizView = lazy(() => import('@/views/study-tour/QuizView.jsx'))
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
        <Route path="/intangible" element={<Navigate to="/intangible/hall-3d" replace />} />
        <Route path="/intangible/hall-3d" element={<SpaceWalkView />} />
        <Route path="/intangible/:id" element={<IntangibleDetailView />} />
        <Route path="/intangible/papercut" element={<PapercutView />} />
        <Route path="/intangible/print" element={<PrintmakerView />} />
        <Route path="/intangible/crafts" element={<CraftsView />} />
        <Route path="/ai-dream" element={<Navigate to="/ai-dream/xiaoluobu" replace />} />
        <Route path="/ai-dream/xiaoluobu" element={<XiaolubuView />} />
        <Route path="/story/xiaoluobotou" element={<XiaoluobotouStoryView />} />
        <Route path="/ai-dream/qa" element={<QaView />} />
        <Route path="/ai-dream/poem" element={<PoemView />} />
        <Route path="/plaza" element={<Navigate to="/plaza/workshop" replace />} />
        <Route path="/plaza/workshop" element={<WorkshopView />} />
        <Route path="/plaza/workshop/bracelet" element={<BraceletStudio />} />
        <Route path="/plaza/workshop/postcard" element={<PostcardStudio />} />
        <Route path="/plaza/work/:id" element={<WorkDetailView />} />
        <Route path="/study-tour" element={<Navigate to="/story/xiaoluobotou" replace />} />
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
