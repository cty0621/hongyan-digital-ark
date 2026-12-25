// 红忆工坊 · 3D 手串（克隆页：赛博盘串 · 禅意）
// 原页 https://rockeymen.xyz/beads/ 的构建产物（Three.js 实时玉珠、拨珠计数、搭配主珠/隔珠/流苏、配乐音效）
// 已完整落到 public/clone-beads/，本路由承载在手串工坊导航下方，并隐藏全站页脚。
export default function BraceletStudio() {
  return (
    <iframe
      src="/clone-beads/index.html?v=20261225-soundfix"
      title="盘串 · 禅意"
      className="beads-clone-frame"
      style={{ width: '100%', height: 'calc(100vh - 64px)', border: 0, display: 'block', background: '#111f16' }}
    />
  )
}