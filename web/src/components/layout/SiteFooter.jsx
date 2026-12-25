import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Modal } from 'antd'
import GhostFibers from '@/components/GhostFibers.jsx'

// 全站统一页尾：金色幽灵丝带（WebGL）铺满整个页尾，文字层压在上面，丝带不糊字
export default function SiteFooter() {
  const [creditsVisible, setCreditsVisible] = useState(false)

  return (
    <footer className="site-footer">
      <GhostFibers
        className="site-footer-fibers"
        glowColor="#C9A05E"
        lineColor="#E4D3B0"
        secondaryColor="#8B0000"
        brightness={1}
        glow={0.85}
        layers={3}
        waves={1.5}
        threads={72}
        scale={1.7}
        spread={1.4}
        rotation={10}
        vignette={0.05}
        grain={0.04}
        aria-hidden="true"
      />
      {/* 压光层已去掉：丝带保持原本的亮度，文字层靠 z-index 压在丝带上面 */}
      <div className="footer-inner">
        <p className="footer-slogan">以非遗为舟，载红岩精神 · 以 AI 为桥，跨时空对话</p>
        <p className="footer-links">
          <Link to="/">首页</Link>
          <Link to="/plaza">共创广场</Link>
          <Link to="/story/xiaoluobotou">云上研学</Link>
          <Link to="/admin">管理入口</Link>
          <button className="footer-link-btn" onClick={() => setCreditsVisible(true)}>素材授权说明</button>
        </p>
        <p className="footer-copy">
          仅供红色研学教育传播，全部作品禁止商用 · 史料来源：红岩联线等公开资料
        </p>
      </div>
      <Modal open={creditsVisible} onCancel={() => setCreditsVisible(false)} footer={null}
             title="素材与授权说明" width="min(520px, 92vw)">
        <ul className="credits-list">
          <li>插图与纹理：AI 生成原创插画与手绘 SVG，标注「示意图」性质，无第三方版权</li>
          <li>标题字体：Noto Serif SC（思源宋体）子集，SIL OFL 1.1 开源授权</li>
          <li>正文字体：系统字体栈</li>
          <li>重庆地图 GeoJSON：阿里 DataV 公开数据接口，已标注来源</li>
          <li>史料文字：红岩联线、红岩革命历史博物馆、重庆市非遗保护中心公开资料，逐条标注出处</li>
        </ul>
        <p className="credits-note">完整清单见项目文档「素材与授权清单」。</p>
      </Modal>
    </footer>
  )
}
