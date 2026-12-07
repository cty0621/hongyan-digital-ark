import { useState } from 'react'
import { Upload, Radio, message } from 'antd'
import { fileToImage, downloadDataUrl } from '@/utils/image'
import { woodcutify } from '@/utils/woodcut'
import SectionTitle from '@/components/common/SectionTitle.jsx'
import StateViews from '@/components/common/StateViews.jsx'

const MOTTOES = [
  '红岩上红梅开，千里冰霜脚下踩。',
  '竹签子是竹做的，共产党员的意志是钢铁。',
  '对着死亡我放声大笑，魔鬼的宫殿在笑声中动摇。',
  '为了免除下一代的苦难，我们愿把牢底坐穿。'
]

export default function AvatarView() {
  const [src, setSrc] = useState(null)
  const [result, setResult] = useState('')
  const [motto, setMotto] = useState('')
  const [busy, setBusy] = useState(false)
  const [style, setStyle] = useState('woodcut')

  const onFile = async (file) => {
    try { setSrc(await fileToImage(file)) }
    catch { message.error('图片读取失败，换一张试试') }
  }

  const run = async () => {
    setBusy(true)
    try {
      const canvas = await woodcutify(src, { levels: style === 'opera' ? 5 : 3 })
      setResult(canvas.toDataURL('image/webp', 0.85))
      setMotto(MOTTOES[canvas.width % MOTTOES.length])
    } finally { setBusy(false) }
  }

  return (
    <div className="page-container">
      <SectionTitle title="红岩风格头像" subtitle="上传自拍，转川剧脸谱 / 綦江版画风格，自动附一句红岩格言" />
      <div className="avatar-grid">
        <div className="avatar-panel linen-card">
          <Upload.Dragger beforeUpload={(f) => { onFile(f); return false }} showUploadList={false} accept="image/*">
            <div className="upload-hint">📤 上传一张自拍或人像照片</div>
          </Upload.Dragger>
          <Radio.Group value={style} onChange={e => setStyle(e.target.value)} className="style-picker"
                       optionType="button" buttonStyle="solid">
            <Radio.Button value="woodcut">綦江版画风</Radio.Button>
            <Radio.Button value="opera">川剧脸谱风</Radio.Button>
          </Radio.Group>
          <div style={{ textAlign: 'center' }}>
            <button className="btn btn-primary" disabled={!src} onClick={run}>生成头像</button>
          </div>
        </div>
        <div className="avatar-panel linen-card">
          {busy ? <StateViews type="loading" />
            : !result ? <StateViews type="empty" text="生成后的红岩风格头像会显示在这里" />
            : (
              <>
                <div className="avatar-result">
                  <img src={result} alt="红岩风格头像" className="avatar-img" />
                  <p className="motto">「{motto}」</p>
                  <p className="motto-note">格言选自《红岩》小说与歌剧台词</p>
                </div>
                <div className="result-actions">
                  <button className="btn btn-primary" onClick={() => downloadDataUrl(result, '红岩风格头像.webp')}>保存头像</button>
                </div>
              </>
            )}
        </div>
      </div>
    </div>
  )
}
