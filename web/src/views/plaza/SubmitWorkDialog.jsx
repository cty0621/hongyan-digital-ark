import { useEffect, useState } from 'react'
import { Modal, Form, Input, Radio, Select, Checkbox, Upload, message } from 'antd'
import { compressImage } from '@/utils/image'
import { useWorksStore } from '@/stores/works'

export default function SubmitWorkDialog({ open, onClose, preset = null }) {
  const submit = useWorksStore(s => s.submit)
  const [form, setForm] = useState({ title: '', type: '手工', category: '', theme: '', inspiration: '', cover: '' })
  const [agreed, setAgreed] = useState(false)

  useEffect(() => {
    if (open) {
      setForm({
        title: '', type: preset?.type || '手工', category: preset?.category || '',
        theme: preset?.theme || '', inspiration: '', cover: preset?.cover || ''
      })
      setAgreed(false)
    }
  }, [open])

  const valid = form.cover && form.title.trim() && agreed

  const onFile = async (file) => {
    try {
      const { dataUrl } = await compressImage(file, { maxDim: 1280, quality: 0.8 })
      setForm(f => ({ ...f, cover: dataUrl }))
    } catch { message.error('图片处理失败，换一张试试') }
  }

  const doSubmit = () => {
    if (!valid) return
    submit({ ...form, title: form.title.trim() })
    message.success('已提交，等待管理员审核')
    onClose()
  }

  return (
    <Modal open={open} onCancel={onClose} title="提交作品到共创广场" width={520} footer={null}>
      <Form layout="vertical">
        <Form.Item label="作品图片" required>
          <Upload beforeUpload={(f) => { onFile(f); return false }} showUploadList={false} accept="image/*">
            {form.cover
              ? <img src={form.cover} className="cover-preview" alt="预览" />
              : <div className="upload-box">📤 点击上传作品图片（自动压缩）</div>}
          </Upload>
        </Form.Item>
        <Form.Item label="作品名称" required>
          <Input value={form.title} maxLength={30} showCount placeholder="给作品起个名字"
                 onChange={e => setForm(f => ({ ...f, title: e.target.value }))} />
        </Form.Item>
        <Form.Item label="作品类型" required>
          <Radio.Group value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))}
                       optionType="button" buttonStyle="solid">
            <Radio.Button value="AI">AI 星火</Radio.Button>
            <Radio.Button value="手工">指尖薪火</Radio.Button>
            <Radio.Button value="文创">红忆工坊</Radio.Button>
          </Radio.Group>
        </Form.Item>
        <Form.Item label="非遗载体">
          <Select value={form.category || undefined} placeholder="选择品类" allowClear
                  onChange={v => setForm(f => ({ ...f, category: v || '' }))}
                  options={['版画', '剪纸', '夏布', '竹编', '川剧', '文创', '手串', '明信片'].map(c => ({ label: c, value: c }))} />
        </Form.Item>
        <Form.Item label="主题">
          <Select value={form.theme || undefined} placeholder="选择主题" allowClear
                  onChange={v => setForm(f => ({ ...f, theme: v || '' }))}
                  options={['红梅', '小萝卜头', '江姐', '狱中八条', '黎明信仰', '红忆工坊'].map(t => ({ label: t, value: t }))} />
        </Form.Item>
        <Form.Item label="创作灵感描述">
          <Input.TextArea value={form.inspiration} rows={3} maxLength={200} showCount
                          placeholder="讲讲你的创作思路、与红岩故事的联系"
                          onChange={e => setForm(f => ({ ...f, inspiration: e.target.value }))} />
        </Form.Item>
        <Form.Item required>
          <Checkbox checked={agreed} onChange={e => setAgreed(e.target.checked)}>
            我同意作品仅用于红岩研学教育传播，不用于任何商业用途，并接受平台审核
          </Checkbox>
        </Form.Item>
      </Form>
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
        <button className="btn btn-outline" onClick={onClose}>取消</button>
        <button className="btn btn-primary" disabled={!valid} onClick={doSubmit}>提交审核</button>
      </div>
    </Modal>
  )
}
