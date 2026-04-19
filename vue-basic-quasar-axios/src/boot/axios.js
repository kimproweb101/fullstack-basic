// src/boot/axios.js
import { boot } from 'quasar/wrappers'
import apiClient from 'src/api/apiClient'

// Vue 인스턴스 전역에서 this.$api 로 접근할 수 있게 설정 (Options API 사용 시 유용)
// Composition API에서는 주로 import apiClient from 'src/api/apiClient' 를 직접 사용합니다.
export default boot(({ app }) => {
  app.config.globalProperties.$axios = apiClient
  app.config.globalProperties.$api = apiClient
})
