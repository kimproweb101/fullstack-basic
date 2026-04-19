// src/composables/useEmail.js
import { ref, computed } from 'vue'
import { useQuasar } from 'quasar'
import { emailApi } from 'src/api/emailApi'

export function useEmail() {
  const $q = useQuasar()
  const loading = ref(false)
  const timeLeft = ref(0)
  let timerInterval = null

  const isTimerRunning = computed(() => timeLeft.value > 0)
  const formattedTime = computed(() => {
    const m = Math.floor(timeLeft.value / 60)
      .toString()
      .padStart(2, '0')
    const s = (timeLeft.value % 60).toString().padStart(2, '0')
    return `${m}:${s}`
  })

  // 타이머 중지 및 초기화 함수 (추가됨)
  const resetTimer = () => {
    if (timerInterval) {
      clearInterval(timerInterval)
      timerInterval = null
    }
    timeLeft.value = 0
  }

  const startTimer = () => {
    timeLeft.value = 180 // 3분
    if (timerInterval) clearInterval(timerInterval)

    timerInterval = setInterval(() => {
      if (timeLeft.value > 0) {
        timeLeft.value--
      } else {
        resetTimer() // 시간이 다 되면 안전하게 리셋 호출
      }
    }, 1000)
  }

  const sendVerificationCode = async (email) => {
    loading.value = true
    try {
      const { data } = await emailApi.sendVerification(email)
      $q.notify({ type: 'positive', message: data.message })
      startTimer()
      return true
    } catch (error) {
      // ESLint를 위해 에러 로깅 처리
      console.error('인증 코드 발송 에러:', error)
      $q.notify({
        type: 'negative',
        message: error.response?.data?.message || '발송 실패',
      })
      return false
    } finally {
      loading.value = false
    }
  }

  return {
    loading,
    isTimerRunning,
    formattedTime,
    sendVerificationCode,
    resetTimer, // 부모 및 자식 컴포넌트에서 사용할 수 있도록 반환
  }
}
