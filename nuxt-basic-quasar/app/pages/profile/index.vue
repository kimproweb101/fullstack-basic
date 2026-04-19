<template>
  <q-page padding style="max-width: 600px; margin: 0 auto;">
    <div class="text-h5 font-weight-bold q-mb-lg">내 정보 수정</div>

    <q-card flat bordered class="q-pa-md">
      <q-form @submit="onSubmit" class="q-gutter-y-md">
        
        <div class="row items-start q-col-gutter-sm">
          <div class="col">
            <q-input
              :model-value="currentUser.email"
              label="이메일 계정"
              outlined
              readonly
              hint="이메일은 변경할 수 없습니다."
            />
          </div>
          <div class="col-auto">
            <q-btn 
              outline 
              color="primary" 
              :label="isEmailSent ? '재전송' : '인증번호 받기'" 
              style="height: 56px;"
              :loading="isSendingEmail"
              @click="sendEmail"
            />
          </div>
        </div>

        <q-input
          v-if="isEmailSent"
          v-model="form.emailCode"
          label="인증번호 6자리"
          outlined
          lazy-rules
          maxlength="6"
          :rules="[val => !!val || '인증번호를 입력해 주세요.']"
        />

        <q-input
          v-model="form.nickname"
          label="새 닉네임"
          outlined
          lazy-rules
          :rules="[val => !val || val.length >= 2 || '닉네임은 2글자 이상이어야 합니다.']"
        />

        <q-input
          v-model="form.password"
          type="password"
          label="새 비밀번호 (변경 시에만 입력)"
          outlined
          lazy-rules
          :rules="[val => !val || val.length >= 6 || '비밀번호는 6자리 이상이어야 합니다.']"
        />

        <div class="row justify-between q-mt-xl">
          <q-btn flat color="negative" label="회원 탈퇴" @click="confirmWithdrawal" />
          <q-btn color="primary" label="정보 저장" type="submit" :loading="isSubmitting" />
        </div>
      </q-form>
    </q-card>
  </q-page>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useQuasar } from 'quasar'
import { useAuthStore } from '~/stores/auth'

// 로그인한 사람만 접근 가능하도록 미들웨어 적용
definePageMeta({ middleware: ['auth'] })

const $q = useQuasar()
const userApi = useUser()
const authApi = useAuth()
const authStore = useAuthStore()

// 현재 스토어에 있는 유저 정보
const currentUser = computed(() => authStore.user || {})

const isSendingEmail = ref(false)
const isEmailSent = ref(false)
const isSubmitting = ref(false)

const form = ref({
  nickname: '',
  password: '',
  emailCode: '' 
})

// 페이지 로드 시 최신 유저 정보를 땡겨옵니다.
onMounted(async () => {
  try {
    await userApi.getMe()
    form.value.nickname = currentUser.value.nickname || ''
  } catch (error) {
    console.error('유저 정보 로드 에러:', error)
  }
})

// 인증 이메일 발송 핸들러
const sendEmail = async () => {
  if (!currentUser.value.email) {
    $q.notify({ type: 'warning', message: '유저 이메일 정보를 불러올 수 없습니다.' })
    return
  }

  try {
    isSendingEmail.value = true
    await authApi.sendVerificationEmail(currentUser.value.email)
    isEmailSent.value = true
    $q.notify({ type: 'positive', message: '인증번호가 이메일로 발송되었습니다.' })
  } catch (error) {
    console.error(error)
    $q.notify({ type: 'negative', message: '이메일 발송에 실패했습니다.' })
  } finally {
    isSendingEmail.value = false
  }
}

// 정보 수정 폼 제출
const onSubmit = async () => {
  if (!isEmailSent.value || !form.value.emailCode) {
    $q.notify({ type: 'warning', message: '정보 수정을 위해 본인 인증(인증번호)을 진행해 주세요.' })
    return
  }

  try {
    isSubmitting.value = true
    
    const payload = {}
    if (form.value.nickname && form.value.nickname !== currentUser.value.nickname) payload.nickname = form.value.nickname
    if (form.value.password) payload.password = form.value.password
    if (form.value.emailCode) payload.emailCode = form.value.emailCode

    if (Object.keys(payload).length <= 1) { 
      $q.notify({ type: 'info', message: '변경된 정보가 없습니다.' })
      return
    }

    // 1. 정보 수정 요청
    await userApi.updateMe(payload)
    
    // 2. [핵심 수정] 수정 직후 전체 프로필 데이터를 다시 불러와서 누락된 이메일 등 스토어 동기화
    await userApi.getMe()

    $q.notify({ type: 'positive', message: '정보가 성공적으로 수정되었습니다.' })
    
    // 수정 완료 후 필드 초기화
    form.value.password = ''
    form.value.emailCode = ''
    isEmailSent.value = false // 인증 초기화
    
  } catch (error) {
    console.error(error)
    $q.notify({ type: 'negative', message: '정보 수정에 실패했습니다. 인증번호를 확인해 주세요.' })
  } finally {
    isSubmitting.value = false
  }
}

// 회원 탈퇴 확인 다이얼로그
const confirmWithdrawal = () => {
  $q.dialog({
    title: '회원 탈퇴',
    message: '정말로 탈퇴하시겠습니까? 모든 정보가 삭제되며 복구할 수 없습니다.',
    cancel: true,
    persistent: true,
    ok: { color: 'negative', label: '탈퇴하기' }
  }).onOk(async () => {
    try {
      await userApi.deleteMe()
      $q.notify({ type: 'info', message: '회원 탈퇴가 완료되었습니다. 이용해 주셔서 감사합니다.' })
    } catch (error) {
      console.error(error)
      $q.notify({ type: 'negative', message: '탈퇴 처리 중 오류가 발생했습니다.' })
    }
  })
}
</script>