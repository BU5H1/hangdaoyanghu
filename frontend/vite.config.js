import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { fileURLToPath, URL } from 'node:url'

export default defineConfig({
  plugins: [vue()],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  server: {
    watch: { ignored: ['**/.*.tmpdir/**', '**/*.tmp'] },
    host: '127.0.0.1',
    port: 5173,
    // 花生壳内网穿透的外网域名：Vite 5.4.12+ 默认拦截非本地 Host，需显式放行
    allowedHosts: ['133152qr82ad5.vicp.fun', '.vicp.fun'],
    proxy: { '/api': { target: 'http://127.0.0.1:8088', changeOrigin: true } }
  }
})