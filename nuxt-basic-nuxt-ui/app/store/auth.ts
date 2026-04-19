// app/store/auth.ts
export interface User {
  id: string
  email: string
  nickname: string
  role: string
}

export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(null)
  const accessToken = ref<string | null>(null)

  const isAuthenticated = computed(() => !!accessToken.value)

  const setAuth = (token: string, userData: User) => {
    accessToken.value = token
    user.value = userData
  }

  const clearAuth = () => {
    accessToken.value = null
    user.value = null
  }

  return {
    user,
    accessToken,
    isAuthenticated,
    setAuth,
    clearAuth
  }
})
