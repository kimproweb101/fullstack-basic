// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  css: ['~/assets/css/main.css'],
  devtools: { enabled: true },
  modules: ['nuxt-quasar-ui', '@pinia/nuxt'],
  devServer: {
    port: 8005,
    https:false,
  },
  runtimeConfig: {
    // public 안에 넣어야 클라이언트(브라우저)에서 접근 가능합니다.
    public: {
      apiBase: process.env.NUXT_PUBLIC_API_BASE || 'http://localhost:3000'
    }
  },
  quasar: {
    plugins: [
      'Notify', // 알림 메시지 (Toast) 기능 사용
      'Dialog'  // 모달(Dialog) 기능 사용
    ],
    extras: {
      font: 'roboto-font', // Quasar 기본 폰트
      fontIcons: ['material-icons'] // 사용할 아이콘 세트 (필수)
    },
    config: {
      brand: {
        primary: '#1976D2',
        secondary: '#26A69A',
        accent: '#9C27B0',
        dark: '#1D1D1D',
        positive: '#21BA45',
        negative: '#C10015',
        info: '#31CCEC',
        warning: '#F2C037'
      }
    }
  } 
})