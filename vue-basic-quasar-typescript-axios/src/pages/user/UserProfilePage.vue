<template>
  <div class="q-pa-md" style="max-width: 600px; margin: auto">
    <h2 class="text-h5 q-mb-lg">마이페이지</h2>

    <template v-if="authStore.user">
      <q-card class="q-mb-md">
        <q-card-section>
          <div class="text-subtitle1"><strong>이메일:</strong> {{ authStore.user.email }}</div>
          <div class="text-subtitle1"><strong>권한:</strong> {{ authStore.user.role }}</div>
        </q-card-section>
      </q-card>

      <q-card>
        <q-card-section>
          <div class="text-h6 q-mb-md">내 정보 수정</div>
          <q-form @submit.prevent="onUpdate" class="q-gutter-md">
            <q-input v-model.trim="form.nickname" label="새 닉네임" outlined dense />

            <EmailVerificationForm
              ref="emailFormRef"
              v-model:email="form.email"
              v-model:emailCode="form.emailCode"
              :readonly-email="true"
            />

            <div class="row justify-between q-mt-md">
              <q-btn type="submit" color="primary" label="정보 수정" :loading="loading" />
              <q-btn color="negative" flat label="회원 탈퇴" @click="confirmDelete" />
            </div>
          </q-form>
        </q-card-section>
      </q-card>
    </template>
  </div>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue';
import { useQuasar } from 'quasar';
import { useUsers } from 'src/composables/useUsers';
import { useAuthStore } from 'src/stores/authStore';
import EmailVerificationForm from 'src/components/auth/EmailVerificationForm.vue';
import type { UpdateUserPayload } from 'src/types';

const { fetchMe, updateMe, removeMe, loading } = useUsers();
const authStore = useAuthStore();
const $q = useQuasar();

// 자식 컴포넌트의 메서드 호출을 위한 ref (resetTimer 등)
const emailFormRef = ref<InstanceType<typeof EmailVerificationForm> | null>(null);

const form = reactive({
  email: '',
  nickname: '',
  emailCode: '',
});

onMounted(async () => {
  await fetchMe();
  if (authStore.user) {
    form.email = authStore.user.email;
    form.nickname = authStore.user.nickname;
  }
});

const onUpdate = async () => {
  // 이메일 필드를 제외한 페이로드 생성
  const payload: UpdateUserPayload = {
    nickname: form.nickname,
    emailCode: form.emailCode,
  };

  await updateMe(payload);

  // 성공 시 타이머 리셋
  if (emailFormRef.value?.resetTimer) {
    emailFormRef.value.resetTimer();
  }
};

const confirmDelete = () => {
  $q.dialog({
    title: '회원 탈퇴',
    message: '정말로 탈퇴하시겠습니까? 모든 데이터가 삭제됩니다.',
    cancel: true,
    color: 'negative',
  }).onOk(() => {
    // ✨ async/await을 제거하고 void 연산자를 사용하여 안전하게 비동기 함수 호출
    void removeMe();
  });
};
</script>
