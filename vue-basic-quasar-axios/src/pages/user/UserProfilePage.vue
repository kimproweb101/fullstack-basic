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
            <q-input
              v-model.trim="form.nickname"
              label="새 닉네임"
              outlined
              dense
              :rules="[isValidNickname]"
            />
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

<script setup>
import { onMounted, reactive, ref } from 'vue'
import { useUsers } from 'src/composables/useUsers'
import { useAuthStore } from 'src/stores/authStore'
import { isValidNickname } from 'src/validations/userValidation'
import EmailVerificationForm from 'src/components/auth/EmailVerificationForm.vue'
import { useQuasar } from 'quasar'

const { fetchMe, updateMe, removeMe, loading } = useUsers()
const authStore = useAuthStore()
const $q = useQuasar()
const emailFormRef = ref(null)

// email을 form 객체 내부로 편입
const form = reactive({
  email: '',
  nickname: '',
  emailCode: '',
})

onMounted(async () => {
  await fetchMe()
  // 데이터 호출 후 form 데이터 초기화 세팅
  if (authStore.user) {
    form.email = authStore.user.email || ''
    form.nickname = authStore.user.nickname || ''
  }
})

const onUpdate = async () => {
  const { email: _email, ...updatePayload } = form

  await updateMe(updatePayload)
  // 정보 수정 성공 시, 백엔드 응답(message)으로 덮어씌워진 스토어를 원상복구하기 위해 재조회
  emailFormRef.value?.resetVerification()
  await fetchMe()
  form.emailCode = '' // 사용한 인증 코드 초기화
}

const confirmDelete = () => {
  $q.dialog({
    title: '회원 탈퇴',
    message: '정말로 탈퇴하시겠습니까? 이 작업은 되돌릴 수 없습니다.',
    cancel: true,
    persistent: true,
  }).onOk(async () => {
    await removeMe()
  })
}
</script>
