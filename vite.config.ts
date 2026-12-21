import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  // npm run dev에서만 적용: /api 요청을 백엔드 서버로 대신 전달 (배포에는 영향 없음)
  server: {
    proxy: {
      '/api': {
        target: 'http://service.gsmsv.site:22133',
        changeOrigin: true,
      },
    },
  },
})
