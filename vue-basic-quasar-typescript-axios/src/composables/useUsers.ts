import { ref } from 'vue';
import { useQuasar } from 'quasar';
import { userApi } from '../api/userApi';
import { useAuthStore } from '../stores/authStore';
import { useAuth } from './useAuth';
import type { User, UpdateUserPayload } from '../types';
import type { AxiosError } from 'axios';

export function useUsers() {
  const $q = useQuasar();
  const authStore = useAuthStore();
  const { logout } = useAuth();

  const loading = ref(false);
  const adminUserList = ref<User[]>([]);

  const fetchMe = async () => {
    loading.value = true;
    try {
      const { data } = await userApi.findMe();
      authStore.setUser(data);
    } catch (error) {
      console.error('유저 정보 조회 실패:', error);
      $q.notify({ type: 'negative', message: '유저 정보를 불러올 수 없습니다.' });
    } finally {
      loading.value = false;
    }
  };

  const updateMe = async (updateDto: UpdateUserPayload) => {
    loading.value = true;
    try {
      const { data } = await userApi.updateMe(updateDto);
      $q.notify({ type: 'positive', message: data.message || '정보가 수정되었습니다.' });
      await fetchMe();
    } catch (error) {
      const err = error as AxiosError<{ message: string }>;
      $q.notify({ type: 'negative', message: err.response?.data?.message || '수정 실패' });
    } finally {
      loading.value = false;
    }
  };

  const removeMe = async () => {
    try {
      await userApi.removeMe();
      $q.notify({ type: 'info', message: '회원 탈퇴가 완료되었습니다.' });
      await logout();
    } catch (error) {
      console.error('회원 탈퇴 실패:', error);
      $q.notify({ type: 'negative', message: '탈퇴 처리 실패' });
    }
  };

  const fetchAllUsers = async () => {
    loading.value = true;
    try {
      const { data } = await userApi.findAll();
      adminUserList.value = data;
    } catch (error) {
      console.error('유저 목록 조회 실패:', error);
      $q.notify({ type: 'negative', message: '회원 목록 조회 실패 (관리자 권한 필요)' });
    } finally {
      loading.value = false;
    }
  };

  return { loading, adminUserList, fetchMe, updateMe, removeMe, fetchAllUsers };
}
