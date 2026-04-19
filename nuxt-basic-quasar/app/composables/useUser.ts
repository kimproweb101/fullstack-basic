// app/composables/useUser.ts
import { useAuthStore } from '~/stores/auth'

export const useUser = () => {
  // 에러 해결 1: Nuxt 내장 $fetch의 타입을 빌려와 $api에 강제로 지정합니다.
  const { $api } = useNuxtApp()
  const authStore = useAuthStore()

  // 1. 내 정보 조회
  const getMe = async () => {
    try {
      // 에러 해결 2: 응답받는 data의 타입을 <any>로 명시하여 unknown 에러를 방지합니다.
      const data = await $api<any>('/users/me', { method: 'GET' })
      authStore.setUser(data) // 스토어에 유저 정보 갱신
      return data
    } catch (error) {
      console.error('유저 정보 조회 실패:', error)
      throw error
    }
  }

  // 2. 내 정보 수정 (PATCH)
  const updateMe = async (form: { nickname?: string, password?: string, emailCode?: string }) => {
    // 에러 해결 2: 응답받는 data의 타입을 <any>로 명시
    const data = await $api<any>('/users/me', {
      method: 'PATCH',
      body: form
    })
    authStore.setUser(data) // 수정된 정보로 스토어 업데이트
    return data
  }

  // 3. 회원 탈퇴 (DELETE)
  const deleteMe = async () => {
    await $api('/users/me', { method: 'DELETE' })
    authStore.clearAuth()
    navigateTo('/') // 탈퇴 후 메인으로
  }

  return {
    getMe,
    updateMe,
    deleteMe
  }
}