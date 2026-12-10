# 红忆工坊 · 数字文创 DIY

《红岩·非遗数字方舟》共创广场下的文创板块。以创作为媒介，把「看历史」变成「亲手铭记历史」。

## 板块定位

手串、明信片不是单纯装饰品——每一步选择都对应一段红岩记忆，最后形成可保存、可分享的红色纪念。

## 两大 DIY 工具

| 工具 | 路由 | 技术 | 说明 |
| --- | --- | --- | --- |
| 红链串忆·3D 手串 | `/plaza/workshop/bracelet` | Three.js | 4 基础珠 + 6 主题配饰 + 2 绳，每个素材绑定红色故事与史料依据；拖拽旋转、滚轮缩放、点击聚焦、佩戴视角、3 套预设、高清 PNG 导出 |
| 红笺寄思·明信片 | `/plaza/workshop/postcard` | Canvas 2D + qrcode | 4 套地标线稿模板 / 自由手绘；红星红梅火炬印章；英烈语录（绑定史料）；溯源二维码导出 |

## 联动与闭环

- **史料联动**：所有素材释义卡内嵌「查看史料依据」折叠面板，复用全站知识库（corpus.json）与 SourceCite 组件。
- **共创闭环**：成品可提交共创广场（type=文创），走现有后台审核流，被点赞收藏；提交成功自动复制作品链接。
- **徽章**：手串 + 明信片双创作完成，解锁「红岩星火」徽章（localStorage 持久化）。
- **音频占位**：旁白/背景音乐开关已预留，音频文件放入 `web/public/assets/audio/` 即自动接入，缺失时静默禁用。

## 代码结构

```
web/src/
├── data/
│   ├── workshop-materials.js   # 手串素材库（珠/饰/绳/预设，含故事与史料）
│   └── postcard-quotes.js      # 英烈语录库
├── stores/workshop.js          # 创作状态 + 徽章（zustand + localStorage）
├── components/workshop/
│   ├── bead-models.js          # Three.js 几何体配饰工厂
│   ├── BraceletScene.js        # 3D 手串场景类（装配/旋转/聚焦/试戴/导出）
│   ├── MaterialPanel.jsx       # 素材栏（释义卡 + 史料面板）
│   ├── SortRail.jsx            # 拖拽排序条
│   ├── PresetThemes.jsx        # 预设主题
│   ├── template-art.js         # 明信片线稿模板 + 印章绘制
│   ├── PostcardCanvas.jsx      # 明信片画布（图层合成）
│   ├── QuotePicker.jsx         # 语录选择器
│   └── StampShelf.jsx          # 印章架
└── views/plaza/
    ├── WorkshopView.jsx        # 工坊主页（引导/作品墙/徽章/仪式）
    └── workshop/
        ├── BraceletStudio.jsx  # 手串编辑器页
        └── PostcardStudio.jsx  # 明信片编辑器页
```
