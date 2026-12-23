import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const BACKEND_URL = 'http://service.gsmsv.site:22133' // 개발 중 요청을 대신 보낼 백엔드 주소

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  // npm run dev에서만 적용: 아래 주소로 시작하는 요청을 백엔드로 대신 전달 (배포에는 영향 없음)
  server: {
    proxy: {
      '/api': { target: BACKEND_URL, changeOrigin: true },
      // 프로필 사진 파일 (/uploads/profile/파일이름.jpg)
      '/uploads': { target: BACKEND_URL, changeOrigin: true },
    },
  },
})
