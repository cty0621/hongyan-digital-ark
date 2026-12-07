# 部署文档

## 方案一：云服务器 + Nginx（推荐，国内访问稳定）

1. 服务器安装 Node 22+ 与 Nginx；
2. 上传 `web/dist/` 与 `server/` 至服务器（如 `/var/www/hongyan-ark/`）；
3. 服务端安装依赖并配置环境变量：

```bash
cd /var/www/hongyan-ark/server
npm install
cp .env.example .env   # 填入 PROVIDER 与 API Key（未配置时 AI 自动模拟模式）
```

4. 用 pm2 常驻代理：

```bash
npm i -g pm2
pm2 start index.js --name hongyan-ark-proxy
```

5. Nginx 配置（`/etc/nginx/conf.d/hongyan-ark.conf`）：

```nginx
server {
  listen 80;
  server_name your-domain.com;

  root /var/www/hongyan-ark/web/dist;
  index index.html;

  location /api/ {
    proxy_pass http://127.0.0.1:3000;
    proxy_set_header Host $host;
  }

  location / {
    try_files $uri $uri/ /index.html;
  }
}
```

6. `nginx -s reload` 后访问域名验收（手机 + 电脑各一遍，控制台无报错截图存档）。

## 方案二：Vercel（备选）

将仓库推至 GitHub → Vercel 导入：前端根目录 `web`、构建命令 `npm run build`、输出 `dist`；把 `server/` 的四个路由改写为 `web/api/*.js` serverless 函数后随仓库部署（健康检查同上）。国内访问需自行评估可达性。

## 上线验收清单

- [ ] 域名可访问，https 正常
- [ ] `/api/health` 返回 `{"ok":true,"mode":"remote"}`（或 mock，前端自动模拟模式）
- [ ] 手机与电脑各走一遍核心链路（首页 → 对话 → 广场 → 提交）
- [ ] 线上页面截图 + 部署过程截图存档 `docs/collab/screenshots/`
