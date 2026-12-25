// 红色打卡地图点位（id 与 quiz.json 的 sites 一致，研学答题解锁联动）
// 研学活动日历（ActivitiesView）与打卡地图（MapView）共用这份点位表做联动
export const SITES = [
  { id: 'zhazidong', name: '渣滓洞监狱旧址', short: '渣滓洞', lng: 106.4345, lat: 29.5630, address: '重庆市沙坪坝区歌乐山', desc: '全国重点文物保护单位，红岩精神重要载体。' },
  { id: 'baigongguan', name: '白公馆监狱旧址', short: '白公馆', lng: 106.4290, lat: 29.5585, address: '重庆市沙坪坝区歌乐山', desc: '小萝卜头一家曾被囚禁于此。' },
  { id: 'hongyancun', name: '红岩革命纪念馆', short: '红岩纪念馆', lng: 106.4990, lat: 29.5530, address: '重庆市渝中区红岩村', desc: '中共中央南方局暨八路军驻重庆办事处旧址所在地。' },
  { id: 'qijiang', name: '綦江农民版画院', short: '綦江版画院', lng: 106.6510, lat: 29.0280, address: '重庆市綦江区', desc: '国家级非遗綦江农民版画的传承展示基地。' },
  { id: 'rongchang', name: '荣昌夏布小镇', short: '荣昌夏布', lng: 105.5944, lat: 29.4047, address: '重庆市荣昌区', desc: '国家级非遗荣昌夏布织造技艺的展示与体验地。' },
  { id: 'chuanju', name: '重庆市川剧院', short: '川剧院', lng: 106.5510, lat: 29.5635, address: '重庆市渝中区', desc: '国家级非遗川剧的演出与传承基地。' }
]

// 解析 "2026-12-20 09:00" 这类活动时间，避免各浏览器对 Date 字符串解析不一致
export function parseActivityTime(t) {
  const m = /^(\d{4})-(\d{1,2})-(\d{1,2})(?:[ T](\d{1,2}):(\d{2}))?/.exec(String(t || ''))
  if (!m) return null
  return { y: +m[1], m: +m[2], d: +m[3], hh: m[4] ? +m[4] : 0, mm: m[5] ? +m[5] : 0 }
}

export const pad2 = (n) => String(n).padStart(2, '0')
export const dayKeyOf = (y, m, d) => `${y}-${pad2(m)}-${pad2(d)}`

// 活动 → 地图点位（按点位名匹配 SITES；找不到时用活动自带坐标兜底）
export function siteOfActivity(activity) {
  const p = activity?.point || {}
  const site = SITES.find((s) => s.name === p.name)
  if (site) return { site, lng: p.lng ?? site.lng, lat: p.lat ?? site.lat }
  return {
    site: null,
    lng: p.lng ?? 106.5,
    lat: p.lat ?? 29.5
  }
}