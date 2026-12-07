import { useState } from 'react'
import { Upload, Radio, message } from 'antd'
import { fileToImage, canvasToBlob, downloadDataUrl } from '@/utils/image'
import { woodcutify } from '@/utils/woodcut'
import SectionTitle from '@/components/common/SectionTitle.jsx'
import StateViews from '@/components/common/StateViews.jsx'
import SubmitWorkDialog from '@/views/plaza/SubmitWorkDialog.jsx'

export default function PrintmakerView() {
  const [src, setSrc] = useState(null)
  const [result, setResult] = useState('')
  const [busy, setBusy] = useState(false)
  const [levels, setLevels] = useState(3)
  const [openSubmit, setOpenSubmit] = useState(false)

  const onFile = async (file) => {
    try { setSrc(await fileToImage(file)) }
    catch { message.error('图片读取失败，换一张试试') }
  }

  const run = async () => {
    setBusy(true)
    try {
      const canvas = await woodcutify(src, { levels })
      setResult(canvas.toDataURL('image/webp', 0.85))
    } finally { setBusy(false) }
  }

  const save = async () => {
    const im = await new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.src = result })
    const canvas = document.createElement('canvas')
    canvas.width = im.width; canvas.height = im.height
    canvas.getContext('2d').drawImage(im, 0, 0)
    const blob = await canvasToBlob(canvas, 'image/webp', 0.85)
    downloadDataUrl(URL.createObjectURL(blob), '红岩版画.webp')
  }

  return (
    <div className="page-container">
      <SectionTitle title="一键版画风格生成器" subtitle="上传照片，一键转换为綦江木刻版画风格，自动生成红岩氛围底色" />
      <div className="print-grid">
        <div className="print-panel linen-card">
          <Upload.Dragger beforeUpload={(f) => { onFile(f); return false }} showUploadList={false} accept="image/*">
            <div className="upload-hint">📤 拖拽或点击上传照片</div>
          </Upload.Dragger>
          <Radio.Group value={levels} onChange={e => setLevels(e.target.value)} className="level-picker"
                       optionType="button" buttonStyle="solid">
            <Radio.Button value={2}>粗犷两色</Radio.Button>
            <Radio.Button value={3}>经典三色</Radio.Button>
            <Radio.Button value={5}>细腻五色</Radio.Button>
          </Radio.Group>
          <div style={{ textAlign: 'center' }}>
            <button className="btn btn-primary" disabled={!src} onClick={run}>生成版画</button>
          </div>
        </div>
        <div className="print-panel linen-card">
          {busy ? <StateViews type="loading" />
            : !result ? <StateViews type="empty" text="上传照片后点击「生成版画」" />
            : (
              <>
                <img src={result} alt="版画效果" className="result-img" />
                <div className="result-actions">
                  <button className="btn btn-primary" onClick={save}>保存图片</button>
                  <button className="btn btn-outline" onClick={() => setOpenSubmit(true)}>提交共创广场</button>
                </div>
              </>
            )}
        </div>
      </div>
      <SubmitWorkDialog open={openSubmit} onClose={() => setOpenSubmit(false)}
                        preset={{ cover: result, type: 'AI', category: '版画' }} />
    </div>
  )
}
