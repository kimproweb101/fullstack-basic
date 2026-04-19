import { boot } from 'quasar/wrappers'
import { createPinia } from 'pinia'

// Vue 앱이 마운트되기 전에 Pinia를 생성하고 주입합니다.
export default boot(({ app }) => {
  const pinia = createPinia()
  app.use(pinia)
})
