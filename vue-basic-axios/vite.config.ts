import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    vue(),
    vueDevTools(),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    },
  },
  build: {
    outDir: 'dist',
    sourcemap: false, // 프로덕션에서는 소스맵 비활성화
    chunkSizeWarningLimit: 1000,
  },
  server: {
    port: 8001,      // 사용할 포트 번호 설정
    strictPort: true, // 설정한 포트가 이미 사용 중일 경우 다음 포트로 넘어가지 않고 에러 발생
    host: true,       // 외부(네트워크)에서도 접속 가능하게 설정 (Docker 환경 등에서 유용)
  },
})
