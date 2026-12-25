import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { fileURLToPath, URL } from 'node:url'
import fs from 'node:fs'
import path from 'node:path'
import { patchStoryHtml } from './tools/story-patch-core.mjs'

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
  plugins: [react(), tailwindcss(), storyPatch()],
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
