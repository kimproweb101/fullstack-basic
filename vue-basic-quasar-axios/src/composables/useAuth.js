// src/composables/useAuth.js
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useQuasar } from 'quasar'
import { authApi } from 'src/api/authApi'
import { useAuthStore } from 'src/stores/authStore'

export function useAuth() {
  const router = useRouter()
  const $q = useQuasar()
  const authStore = useAuthStore()
  const loading = ref(false)

  const login = async (loginDto) => {
    loading.value = true
    try {
      const { data } = await authApi.login(loginDto)
      // 서버에서 내려주는 accessToken 저장 (쿠키는 자동 저장됨)
      authStore.setLogin(null, data.accessToken)
      $q.notify({ type: 'positive', message: '로그인 되었습니다.' })
      router.push('/')
    } catch (error) {
      $q.notify({
        type: 'negative',
        message: error.response?.data?.message || '로그인에 실패했습니다.',
      })
    } finally {
      loading.value = false
    }
  }

  const register = async (registerDto) => {
    loading.value = true
    try {
      await authApi.register(registerDto)
      $q.notify({ type: 'positive', message: '회원가입이 완료되었습니다. 로그인해주세요.' })
      router.push('/login')
    } catch (error) {
      $q.notify({ type: 'negative', message: error.response?.data?.message || '회원가입 실패' })
    } finally {
      loading.value = false
    }
  }

  const logout = async () => {
    try {
      await authApi.logout()
    } finally {
      authStore.setLogout()
      $q.notify({ type: 'info', message: '로그아웃 되었습니다.' })
      router.push('/login')
    }
  }

  return { loading, login, register, logout }
}
