import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Modal } from 'antd'
import { createCertScene } from '@/three/certScene'
import SourceCite from '@/components/common/SourceCite.jsx'

const SRC = { title: '红岩革命历史博物馆「狱中八条」专题', url: 'https://www.hongyan.info/' }

// 「狱中八条」八条条目：名称与证书/手稿上的条目一一对应（顺序不可改，拾取映射依赖下标）。
// detail 为条目释义与历史背景；question 是跳转知识库时自动追问的问题。
const CLAUSES = [
  {
    no: '一',
    name: '防止领导成员腐化',
    story: '狱中同志们痛切认识到，革命队伍内部的蜕化变质是惨痛教训之一，必须警惕权力腐化。',
    detail: '八条把「防止领导成员腐化」列在首位。狱中总结认为，领导干部一旦脱离监督、生活特殊化，就容易被敌人抓住把柄。它要求领导骨干自觉接受组织和群众监督，警惕特权思想与享乐思想。',
    question: '「狱中八条」第一条「防止领导成员腐化」具体指什么？有什么历史背景？',
    source: SRC
  },
  {
    no: '二',
    name: '加强党内教育',
    story: '狱中斗争让同志们体会到，思想教育一刻不能放松，理论学习是坚定信仰的根基。',
    detail: '狱中总结指出，一些同志被捕后立场动摇，与平时缺少系统的思想教育、理论学习有关。八条提出加强党内教育并在实际斗争中锻炼党员，让坚定的理想信念来自持续的学习与磨炼，而不是一时的热情。',
    question: '「狱中八条」第二条「加强党内教育」具体指什么？有什么历史背景？',
    source: SRC
  },
  {
    no: '三',
    name: '重视党员特别是领导干部的生活作风',
    story: '生活作风无小事，狱中总结特别指出领导干部要严于律己、以身作则。',
    detail: '狱中同志们看到，经济、恋爱、生活作风上的不检点，往往成为敌人打开缺口的突破口。八条特别点名领导干部：生活作风不是个人小节，领导骨干的一言一行都被群众看在眼里，必须慎独慎微、以身作则。',
    question: '「狱中八条」第三条「重视党员特别是领导干部的生活作风」具体指什么？有什么历史背景？',
    source: SRC
  },
  {
    no: '四',
    name: '注意工作作风，克服骄傲情绪',
    story: '胜利在望时更要谦虚谨慎，骄傲情绪曾带来沉痛损失。',
    detail: '重庆地下党组织在胜利在望的形势下遭受严重破坏，狱中总结认为，骄傲轻敌、工作粗枝大叶是重要原因之一。八条提醒党员保持谦虚谨慎、密切联系群众，克服因胜利而生的骄傲情绪，把工作做细做实。',
    question: '「狱中八条」第四条「注意工作作风，克服骄傲情绪」具体指什么？有什么历史背景？',
    source: SRC
  },
  {
    no: '五',
    name: '严格组织纪律',
    story: '铁的纪律是党组织战斗力的保证，狱中斗争尤其考验纪律性。',
    detail: '狱中同志深切体会到，地下工作环境险恶，任何擅自行动、违反纪律的行为都可能使整个组织陷入危险。八条强调严格组织纪律、严守秘密工作原则：铁的纪律是党组织在极端环境中生存和战斗的保证。',
    question: '「狱中八条」第五条「严格组织纪律」具体指什么？有什么历史背景？',
    source: SRC
  },
  {
    no: '六',
    name: '提高警惕，严防奸细',
    story: '叛徒出卖导致组织破坏的教训极为深刻，狱中同志反复强调警惕性。',
    detail: '叛徒的出卖是重庆党组织遭受重大破坏的直接原因之一。狱中总结反复强调提高革命警惕、严防奸细渗透：既要相信同志，也要保持必要的警觉，不给敌人和叛徒以可乘之机。',
    question: '「狱中八条」第六条「提高警惕，严防奸细」具体指什么？有什么历史背景？',
    source: SRC
  },
  {
    no: '七',
    name: '团结一致，共同对敌',
    story: '狱中难友守望相助，团结是斗争胜利的重要法宝。',
    detail: '在渣滓洞、白公馆的牢房里，难友们互相鼓励、互通消息、守望相助。狱中总结把「团结」视为对敌斗争的重要法宝：只有内部团结一致，才能在各种考验面前形成合力，不被敌人分化瓦解。',
    question: '「狱中八条」第七条「团结一致，共同对敌」具体指什么？有什么历史背景？',
    source: SRC
  },
  {
    no: '八',
    name: '坚定革命信念，不怕牺牲',
    story: '「在烈火与热血中得到永生」——信念是狱中同志们坚持到底的力量。',
    detail: '狱中同志们深知自己未必能看到胜利，仍以「在烈火与热血中得到永生」的信念坚持斗争。八条的最后一条把理想信念放在根本位置：坚定的革命信念、不怕牺牲的精神，是共产党人经受住一切考验的力量源泉。',
    question: '「狱中八条」第八条「坚定革命信念，不怕牺牲」具体指什么？有什么历史背景？',
    source: SRC
  }
]

export default function ManuscriptView() {
  const canvasRef = useRef(null)
  const sceneRef = useRef(null)
  const [picked, setPicked] = useState(0)
  const [visible, setVisible] = useState(false)
  const clause = CLAUSES[picked]

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return undefined
    sceneRef.current = createCertScene(canvas, {
      onPick: (i) => { setPicked(i); setVisible(true) }
    })
    return () => sceneRef.current?.dispose()
  }, [])

  return (
    <div className="cert-page">
      <div className="cert-stage">
        <div className="cert-bg" aria-hidden="true"><span>狱中</span><span>八条</span></div>
        <canvas className="cert-canvas" ref={canvasRef} />
        <div className="cert-grain" aria-hidden="true" />
        <div className="cert-grain2" aria-hidden="true" />
        <div className="cert-vig" aria-hidden="true" />

        <header className="cert-topbar">
          <Link to="/digital-red" className="cert-back">← 返回数字红岩</Link>
          <span className="cert-title">狱中八条 · 全息手稿</span>
        </header>

        <div className="cert-hint">
          按住拖动旋转 · 悬停逐光 · <b>点击任一条目</b>查看背景与来源
        </div>
      </div>

      <Modal open={visible} onCancel={() => setVisible(false)} footer={null}
             title={`第 ${picked + 1} 条 · ${clause?.name || ''}`} width={560}>
        <p className="clause-detail">{clause?.detail}</p>
        <p className="clause-story clause-story-note">{clause?.story}</p>
        <SourceCite source={clause?.source} />
        <div style={{ marginTop: '1rem' }}>
          <Link
            to={`/ai-dream/qa?q=${encodeURIComponent(clause?.question || '')}`}
            onClick={() => setVisible(false)}
          >
            <button className="btn btn-primary">去知识库深入追问</button>
          </Link>
        </div>
      </Modal>
    </div>
  )
}