import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { fileURLToPath, URL } from 'node:url'
import fs from 'node:fs'
import path from 'node:path'
import { patchStoryHtml } from './tools/story-patch-core.mjs'

// 部署子路径（如 GitHub Pages 项目页 /hongyan-digital-ark/）时通过环境变量注入
const DEPLOY_BASE = (process.env.VITE_BASE || '/').replace(/\/?$/, '/')

function walkFiles(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) walkFiles(full, out)
    else out.push(full)
  }
  return out
}

/**
 * 把 public 下独立页面 / 构建后 JS 里的根绝对资源路径（/assets/... 等）
 * 补上部署子路径，避免项目页部署到 /repo/ 下后资源 404。
 */
function deployBaseRewrite(base) {
  if (base === '/') return { name: 'deploy-base-rewrite-noop' }
  const prefix = base.replace(/\/$/, '')
  const htmlRe = /([="'(])\/(assets|models|media|vendor|shelf|people-gallery\.html|wenchuang\.html|intangible|ai-dream|archive|story|clone-beads|clone-postcard)(?=[/?#"')])/g
  const jsRe = /(["'`])\/(assets|models|media|vendor|shelf|clone-beads|clone-postcard|people-gallery\.html|wenchuang\.html)(?=[/?#"'`])/g
  const storyHtmlRe = /(["'`])(\/story\/[^"'`\s]+\.html)(?=[?#"'`])/g
  const cssRe = /url\((['"]?)\/(assets|models|media)\//g
  return {
    name: 'deploy-base-rewrite',
    apply: 'build',
    closeBundle() {
      const distDir = path.resolve(process.cwd(), 'dist')
      if (!fs.existsSync(distDir)) return
      for (const file of walkFiles(distDir)) {
        const rel = path.relative(distDir, file)
        if (file.endsWith('.html') && rel !== 'index.html') {
          const src = fs.readFileSync(file, 'utf8')
          const out = src.replace(htmlRe, `$1${prefix}/$2`)
          if (out !== src) fs.writeFileSync(file, out)
        } else if (file.endsWith('.css')) {
          const src = fs.readFileSync(file, 'utf8')
          const out = src.replace(cssRe, `url($1${prefix}/$2/`)
          if (out !== src) fs.writeFileSync(file, out)
        } else if (file.endsWith('.js') && path.dirname(file) === path.join(distDir, 'assets')) {
          const src = fs.readFileSync(file, 'utf8')
          const out = src
            .replace(jsRe, `$1${prefix}/$2`)
            .replace(storyHtmlRe, `$1${prefix}$2`)
          if (out !== src) fs.writeFileSync(file, out)
        }
      }
    }
  }
}

/**
 * 故事页补丁：/story/xiaoluobotou.html 是单文件构建产物，会被反复重新导出覆盖。
 * 这里在分发时即时打补丁（dev）／构建后回写 dist（build），
 * 所以无论导出多少次，「滚 5 下到底」「退出回云上研学」都不会丢。
 */
function storyPatch() {
  const storyRel = 'story/xiaoluobotou.html'
  return {
    name: 'xlbt-story-patch',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const url = (req.url || '').split('?')[0]
        if (url !== '/story/xiaoluobotou.html') return next()
        const file = path.resolve(server.config.publicDir, storyRel)
        fs.readFile(file, 'utf8', (err, html) => {
          if (err) return next()
          const { html: out, applied } = patchStoryHtml(html)
          if (applied.some(a => a.endsWith(':miss'))) {
            server.config.logger.warn(`[xlbt-story-patch] 未命中：${applied.join(', ')}（故事页结构可能变了）`)
          }
          res.setHeader('Content-Type', 'text/html; charset=utf-8')
          res.setHeader('Cache-Control', 'no-store')
          res.end(out)
        })
      })
    },
    closeBundle() {
      const dist = path.resolve(process.cwd(), 'dist', storyRel)
      if (!fs.existsSync(dist)) return
      const src = fs.readFileSync(dist, 'utf8')
      const { html } = patchStoryHtml(src)
      if (html !== src) fs.writeFileSync(dist, html)
    }
  }
}

export default defineConfig({
  base: DEPLOY_BASE,
  plugins: [react(), tailwindcss(), storyPatch(), deployBaseRewrite(DEPLOY_BASE)],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) }
  },
  server: {
    port: 5173,
    // 同时监听 IPv4/IPv6：否则只绑 ::1 时，浏览器按 127.0.0.1 解析会直接打不开
    host: '::',
    proxy: { '/api': { target: 'http://localhost:3000', changeOrigin: true } }
  },
  test: {
    environment: 'node',
    include: ['tests/**/*.spec.js']
  },
  build: {
    rollupOptions: {
      output: {
        // 分包：Three.js / ECharts / 其余依赖，减小首屏 chunk
        manualChunks(id) {
          if (!id.includes('node_modules')) return undefined
          if (id.includes('/three/') || id.includes('examples/jsm/controls')) return 'three'
          if (id.includes('/echarts/') || id.includes('/zrender/')) return 'echarts'
          return 'vendor'
        }
      }
    }
  }
})
