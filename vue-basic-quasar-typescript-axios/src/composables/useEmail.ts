import { ref, computed } from 'vue';
import { useQuasar } from 'quasar';
import { emailApi } from '../api/emailApi';
import type { AxiosError } from 'axios';

export function useEmail() {
  const $q = useQuasar();
  const loading = ref(false);
  const timeLeft = ref(0);

  // Node 환경(setInterval)의 반환 타입을 안전하게 지정
  let timerInterval: ReturnType<typeof setInterval> | null = null;

  const isTimerRunning = computed(() => timeLeft.value > 0);
  const formattedTime = computed(() => {
    const m = Math.floor(timeLeft.value / 60)
      .toString()
      .padStart(2, '0');
    const s = (timeLeft.value % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  });

  const resetTimer = () => {
    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
    }
    timeLeft.value = 0;
  };

  const startTimer = () => {
    timeLeft.value = 180;
    if (timerInterval) clearInterval(timerInterval);

    timerInterval = setInterval(() => {
      if (timeLeft.value > 0) {
        timeLeft.value--;
      } else {
        resetTimer();
      }
    }, 1000);
  };

  const sendVerificationCode = async (email: string) => {
    loading.value = true;
    try {
      const { data } = await emailApi.sendVerification(email);
      $q.notify({ type: 'positive', message: data.message });
      startTimer();
      return true;
    } catch (error) {
      const err = error as AxiosError<{ message: string }>;
      console.error('인증 코드 발송 에러:', err);
      $q.notify({
        type: 'negative',
        message: err.response?.data?.message || '발송 실패',
      });
      return false;
    } finally {
      loading.value = false;
    }
  };

  return { loading, isTimerRunning, formattedTime, sendVerificationCode, resetTimer };
}
