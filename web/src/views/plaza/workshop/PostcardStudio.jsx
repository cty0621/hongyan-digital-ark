// 给先烈们写一封信
// 3D 纸雕信笺（3d-card-master 主题）通过同源静态页嵌入工坊明信片入口。
// 保留站内页头，页面内部自行处理 WebGL 翻页、拖拽侧看与键盘翻开。
export default function PostcardStudio() {
  return (
    <section className="postcard-letter-stage" aria-label="给先烈们写一封信">
      <iframe
        className="postcard-letter-frame"
        src="/clone-postcard/index.html?v=20261225-redletter7"
        title="给先烈们写一封信"
        allow="fullscreen"
        style={{
          display: 'block',
          width: '100%',
          height: 'calc(100dvh - var(--header-h, 64px) - 1px)',
          border: 0,
          background: '#f2e6d5',
        }}
      />
    </section>
  )
}