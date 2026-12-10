import { Radio, Select, Input } from 'antd'

const CATEGORIES = ['版画', '剪纸', '夏布', '竹编', '川剧']
const THEMES = ['红梅', '小萝卜头', '江姐', '狱中八条', '黎明信仰']

export default function FilterBar({ modelValue, onChange, showSearch = true }) {
  const patch = (key, value) => onChange({ ...modelValue, [key]: value })
  return (
    <div className="filter-bar linen-card">
      <Radio.Group value={modelValue.zone} onChange={e => patch('zone', e.target.value)}
                   optionType="button" buttonStyle="solid">
        <Radio.Button value="all">全部</Radio.Button>
        <Radio.Button value="传承人">匠心标杆</Radio.Button>
        <Radio.Button value="AI">AI 星火</Radio.Button>
        <Radio.Button value="手工">指尖薪火</Radio.Button>
        <Radio.Button value="文创">红忆工坊</Radio.Button>
      </Radio.Group>
      <Select value={modelValue.category === 'all' ? undefined : modelValue.category}
              placeholder="非遗品类" allowClear style={{ width: 140 }}
              onChange={v => patch('category', v || 'all')}
              options={CATEGORIES.map(c => ({ label: c, value: c }))} />
      <Select value={modelValue.theme === 'all' ? undefined : modelValue.theme}
              placeholder="主题" allowClear style={{ width: 140 }}
              onChange={v => patch('theme', v || 'all')}
              options={THEMES.map(t => ({ label: t, value: t }))} />
      <Select value={modelValue.sort} style={{ width: 140 }}
              onChange={v => patch('sort', v)}
              options={[{ label: '最新发布', value: 'latest' }, { label: '热度优先', value: 'hot' }]} />
      {showSearch && (
        <Input value={modelValue.keyword} placeholder="搜索作品名称/灵感" allowClear
               style={{ width: 200 }} onChange={e => patch('keyword', e.target.value)} />
      )}
    </div>
  )
}
