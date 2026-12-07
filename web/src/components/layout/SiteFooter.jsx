import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Modal } from 'antd'

export default function SiteFooter() {
  const [creditsVisible, setCreditsVisible] = useState(false)
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <p className="footer-slogan">以非遗为舟，载红岩精神 · 以 AI 为桥，跨时空对话</p>
        <p className="footer-links">
          <Link to="/">首页</Link>
          <Link to="/plaza">共创广场</Link>
          <Link to="/study-tour">云上研学</Link>
          <Link to="/admin">管理入口</Link>
          <button className="footer-link-btn" onClick={() => setCreditsVisible(true)}>素材授权说明</button>
        </p>
        <p className="footer-copy">
          红岩·非遗数字方舟 · 仅供红色研学教育传播，全部作品禁止商用<br />
          史料来源：红岩联线、红岩革命历史博物馆、重庆市非遗保护中心公开资料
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
