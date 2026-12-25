import { img, FALLBACK } from '@/utils/assets'
import HeroCarousel from '@/components/HeroCarousel.jsx'

// 首页滚动区背景图（用户自供，放在 assets/img/home/ 下）：缺失时用默认米白夏布底
const contentBgImg = img('assets/img/home/home-bg.webp')
const contentBgStyle = contentBgImg !== FALLBACK
  ? { backgroundImage: `url('${contentBgImg}')`, backgroundAttachment: 'fixed', backgroundSize: 'cover', backgroundPosition: 'center' }
  : {}

// 首页下滑区散文原文（逐段呈现，不做卡片化）
const paragraphs = [
  '歌乐山的松，记住了黑暗年代里赤诚不屈的坚守。红岩先烈以忠贞为骨、坚韧为志，在磨难之中选择牺牲、向着光明不懈奋斗，用生命守住救国救民的信仰。',
  '巴渝大地的手艺，同样藏着跨越岁月的坚守。重庆非遗匠人守着一针一刀、一泥一竹，以匠心为底色，以双手为载体，代代接续，留住手工技艺里独属于山城的文脉。',
  '一条是信仰之路，以热血赴家国；一条是文脉之路，以时光续薪火。二者奔赴不同，内核相通：皆是长久不变的坚守。先烈守住民族的希望，匠人守住文明的痕迹。',
  '这份跨越时空的共鸣，正是《红岩·非遗数字方舟》想要诉说的故事。我们搭建线上数字空间，将红岩人物事迹、红色史料与剪纸、蜀绣、奉节木雕、竹编、大漆漆器、荣昌陶等重庆本土非遗并置对话。不再是单向的观看聆听，而是可以对话、研学、亲手创作的沉浸式体验。',
  '在方舟之中，你可以走进红岩时空馆，聆听先烈的故事，与小萝卜头跨时空对话，溯源史料；可以步入非遗展馆，读懂每一门技艺背后沉淀的耐心与执着，看见手艺品格与红岩精神的呼应；也可以走进红忆工坊，以数字文创 DIY 的方式，把信仰与匠心化为自己的作品，在打卡收集、研学探索里，读懂“坚守”二字厚重而温柔的分量。',
  '红色精神不该封存于过往，非遗技艺也不该止于陈列。数字方舟，让两种坚守在此相逢、共生、延续。'
]

export default function HomeView() {
  return (
    <div className="home">
      {/* Hero：三张轮播（自动播放 / 前进后退 / 指示点），CTA 由轮播组件内部按张显示 */}
      <section className="hero">
        <HeroCarousel />
      </section>

      {/* 滚动区：全屏背景 + 纯散文内容 */}
      <div className="home-scroll" style={contentBgStyle}>
        <div className="page-container">
          <article className="essay-prose">
            {paragraphs.map((text, i) => (
              <p key={i} className={i === 0 ? 'essay-lead' : i === paragraphs.length - 1 ? 'essay-finale' : ''}>
                {text}
              </p>
            ))}
          </article>
        </div>
      </div>
    </div>
  )
}
