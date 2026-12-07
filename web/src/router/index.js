import { createRouter, createWebHistory } from 'vue-router'

// 导航数据（两级：一级栏目 + 二级子菜单），SiteHeader 复用
export const NAV_ITEMS = [
  { path: '/', label: '首页', children: [] },
  { path: '/digital-red', label: '数字红岩', children: [
    { path: '/digital-red/manuscript', label: '狱中八条·全息手稿' },
    { path: '/digital-red', label: '文物会说话' },
    { path: '/digital-red/photo-restore', label: 'AI 老照片修复' } ] },
  { path: '/intangible', label: '非遗匠心', children: [
    { path: '/intangible', label: '非遗目录' },
    { path: '/intangible/papercut', label: '剪纸模拟器' },
    { path: '/intangible/print', label: '版画生成器' },
    { path: '/intangible/crafts', label: '夏布·竹编文创' } ] },
  { path: '/ai-dream', label: 'AI 造梦', children: [
    { path: '/ai-dream/xiaolubu', label: '跨时空对话·小萝卜头' },
    { path: '/ai-dream/qa', label: '方舟知识库问答' },
    { path: '/ai-dream/avatar', label: '红岩风格头像' },
    { path: '/ai-dream/poem', label: '狱中诗风写诗' } ] },
  { path: '/plaza', label: '共创广场', children: [] },
  { path: '/study-tour', label: '云上研学', children: [
    { path: '/study-tour/vr', label: '渣滓洞 VR 漫游' },
    { path: '/study-tour/map', label: '红色打卡地图' },
    { path: '/study-tour/activities', label: '研学活动日历' } ] },
  { path: '/archive', label: '档案资讯库', children: [] }
]

const routes = [
  { path: '/', name: 'home', component: () => import('@/views/home/HomeView.vue') },
  { path: '/digital-red', name: 'digital-red', component: () => import('@/views/digital-red/DigitalRedView.vue') },
  { path: '/digital-red/manuscript', name: 'manuscript', component: () => import('@/views/digital-red/ManuscriptView.vue') },
  { path: '/digital-red/relic/:id', name: 'relic-detail', component: () => import('@/views/digital-red/RelicDetailView.vue') },
  { path: '/digital-red/photo-restore', name: 'photo-restore', component: () => import('@/views/digital-red/PhotoRestoreView.vue') },
  { path: '/intangible', name: 'intangible', component: () => import('@/views/intangible/IntangibleView.vue') },
  { path: '/intangible/:id', name: 'intangible-detail', component: () => import('@/views/intangible/IntangibleDetailView.vue') },
  { path: '/intangible/papercut', name: 'papercut', component: () => import('@/views/intangible/PapercutView.vue') },
  { path: '/intangible/print', name: 'printmaker', component: () => import('@/views/intangible/PrintmakerView.vue') },
  { path: '/intangible/crafts', name: 'crafts', component: () => import('@/views/intangible/CraftsView.vue') },
  { path: '/ai-dream', name: 'ai-dream', component: () => import('@/views/ai-dream/AiDreamHomeView.vue') },
  { path: '/ai-dream/xiaolubu', name: 'xiaolubu', component: () => import('@/views/ai-dream/XiaolubuView.vue') },
  { path: '/ai-dream/qa', name: 'qa', component: () => import('@/views/ai-dream/QaView.vue') },
  { path: '/ai-dream/avatar', name: 'avatar', component: () => import('@/views/ai-dream/AvatarView.vue') },
  { path: '/ai-dream/poem', name: 'poem', component: () => import('@/views/ai-dream/PoemView.vue') },
  { path: '/plaza', name: 'plaza', component: () => import('@/views/plaza/PlazaView.vue') },
  { path: '/plaza/work/:id', name: 'work-detail', component: () => import('@/views/plaza/WorkDetailView.vue') },
  { path: '/study-tour', name: 'study-tour', component: () => import('@/views/study-tour/StudyTourView.vue') },
  { path: '/study-tour/vr', name: 'vr', component: () => import('@/views/study-tour/VrView.vue') },
  { path: '/study-tour/map', name: 'map', component: () => import('@/views/study-tour/MapView.vue') },
  { path: '/study-tour/activities', name: 'activities', component: () => import('@/views/study-tour/ActivitiesView.vue') },
  { path: '/archive', name: 'archive', component: () => import('@/views/archive/ArchiveView.vue') },
  { path: '/archive/article/:id', name: 'article-detail', component: () => import('@/views/archive/ArticleDetailView.vue') },
  { path: '/admin', name: 'admin', component: () => import('@/views/admin/AdminView.vue') },
  { path: '/:pathMatch(.*)*', name: 'not-found', component: () => import('@/views/NotFoundView.vue') }
]

const router = createRouter({ history: createWebHistory(), routes, scrollBehavior: () => ({ top: 0 }) })

export default router
