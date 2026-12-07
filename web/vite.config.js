import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { fileURLToPath, URL } from 'node:url'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) }
  },
  server: {
    port: 5173,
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
