import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useQuasar } from 'quasar';
import { authApi } from '../api/authApi';
import { useAuthStore } from '../stores/authStore';
import type { LoginPayload, RegisterPayload } from '../types';
import type { AxiosError } from 'axios';

export function useAuth() {
  const router = useRouter();
  const $q = useQuasar();
  const authStore = useAuthStore();
  const loading = ref(false);

  const login = async (loginDto: LoginPayload) => {
    loading.value = true;
    try {
      const { data } = await authApi.login(loginDto);
      authStore.setLogin(null, data.accessToken);
      $q.notify({ type: 'positive', message: '로그인 되었습니다.' });
      await router.push('/'); // ✨ await 추가
    } catch (error) {
      const err = error as AxiosError<{ message: string }>;
      $q.notify({
        type: 'negative',
        message: err.response?.data?.message || '로그인에 실패했습니다.',
      });
    } finally {
      loading.value = false;
    }
  };

  const register = async (registerDto: RegisterPayload) => {
    loading.value = true;
    try {
      await authApi.register(registerDto);
      $q.notify({ type: 'positive', message: '회원가입이 완료되었습니다. 로그인해주세요.' });
      await router.push('/login'); // ✨ await 추가
    } catch (error) {
      const err = error as AxiosError<{ message: string }>;
      $q.notify({ type: 'negative', message: err.response?.data?.message || '회원가입 실패' });
    } finally {
      loading.value = false;
    }
  };

  const logout = async () => {
    try {
      await authApi.logout();
    } catch (error) {
      console.error('로그아웃 API 호출 에러:', error);
    } finally {
      authStore.setLogout();
      $q.notify({ type: 'info', message: '로그아웃 되었습니다.' });
      await router.push('/login'); // ✨ await 추가
    }
  };

  return { loading, login, register, logout };
}
