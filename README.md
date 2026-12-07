# 红岩·非遗数字方舟

集红岩史料数字化展示、重庆非遗体验、AI 跨时空交互、用户文创共创、线上研学导览于一体的沉浸式 Web 平台（毕业设计）。

## 启动

```bash
cd web && npm install && npm run dev   # 前端 http://localhost:5173
cd server && npm install && npm start  # AI 代理 http://localhost:3000（可选，未启动时 AI 自动模拟模式）
```

## 部署

`npm run build` 产出 `web/dist`；云服务器 Nginx 托管 dist 并将 `/api` 反代到 Node 代理。详见 `docs/deploy.md`（含 Nginx 配置样例与 Vercel 备选方案）。

## 测试

```bash
cd web && npm run test   # Vitest：33 个用例（热度/语料匹配/直方图/写诗/作品状态/AI 降级）
```

## 后台审核

访问 `/admin`，演示口令 `hongyan2026`（仅毕设演示用途，登录态存 sessionStorage）。

## 文档

- 设计规格：`docs/superpowers/specs/`
- 实施计划：`docs/superpowers/plans/`
- 部署文档：`docs/deploy.md`
- 毕业设计工作稿：`docs/collab/`（人机协同节点记录、设计说明素材、素材授权清单）
