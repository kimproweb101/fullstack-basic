// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  modules: ['@nuxt/eslint', '@nuxt/ui', '@pinia/nuxt'],

  devtools: {
    enabled: true
  },

  css: ['~/assets/css/main.css'],

  // 1. 런타임 환경 변수 설정 (앱 내에서 접근 가능)
  runtimeConfig: {
    // 서버측에서만 접근 가능한 키 (API 키 등)
    apiSecret: process.env.API_SECRET,

    // 클라이언트, 서버측 모두 접근 가능한 public 키 (API Base URL)
    public: {
      apiBase: process.env.API_BASE_URL || 'http://localhost:8080'
    }
  },

  // 2. 프록시 설정 (CORS 해결 및 API 서버 은닉)
  routeRules: {
    '/api/**': {
      proxy: process.env.API_BASE_URL + '/**'
    }
  },

  devServer: {
    port: 8004
  },

  compatibilityDate: '2025-01-15',

  eslint: {
    config: {
      stylistic: {
        commaDangle: 'never',
        braceStyle: '1tbs'
      }
    }
  }
})
