이메일이 사라지는 에러가 발생하는데 원인 분석 및 코드 수정후 전체 코드로 응답

```vue [src/pages/user/UserProfilePage.vue]
<template>
  <div class="q-pa-md" style="max-width: 600px; margin: auto">
    <h2 class="text-h5 q-mb-lg">마이페이지</h2>

    <q-card v-if="authStore.user" class="q-mb-md">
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
            v-model="form.nickname"
            label="새 닉네임"
            outlined
            dense
            :rules="[isValidNickname]"
          />
          <EmailVerificationForm
            v-model:email="authStore.user.email"
            v-model:emailCode="form.emailCode"
          />

          <div class="row justify-between q-mt-md">
            <q-btn type="submit" color="primary" label="정보 수정" :loading="loading" />
            <q-btn color="negative" flat label="회원 탈퇴" @click="confirmDelete" />
          </div>
        </q-form>
      </q-card-section>
    </q-card>
  </div>
</template>

<script setup>
import { onMounted, reactive } from 'vue'
import { useUsers } from 'src/composables/useUsers'
import { useAuthStore } from 'src/stores/authStore'
import { isValidNickname } from 'src/validations/userValidation'
import EmailVerificationForm from 'src/components/auth/EmailVerificationForm.vue'
import { useQuasar } from 'quasar'

const { fetchMe, updateMe, removeMe, loading } = useUsers()
const authStore = useAuthStore()
const $q = useQuasar()

const form = reactive({
  nickname: '',
  emailCode: '',
})

onMounted(async () => {
  await fetchMe()
  if (authStore.user) {
    form.nickname = authStore.user.nickname || ''
  }
})

const onUpdate = async () => {
  await updateMe(form)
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

```

```vue [src/components/auth/EmailVerificationForm.vue]
<template>
  <div class="q-gutter-y-md">
    <div class="row q-col-gutter-sm items-start">
      <div class="col-8">
        <q-input
          v-model="emailValue"
          label="이메일"
          type="email"
          outlined
          dense
          :rules="[isValidEmail]"
          :readonly="isTimerRunning"
        />
      </div>
      <div class="col-4">
        <q-btn
          class="full-width"
          style="height: 40px"
          color="secondary"
          :label="isTimerRunning ? '재발송' : '인증번호 발송'"
          :loading="emailLoading"
          @click="handleSendCode"
        />
      </div>
    </div>

    <q-input
      v-if="isTimerRunning"
      v-model="codeValue"
      label="인증번호 6자리"
      outlined
      dense
      :rules="[isValidEmailCode]"
    >
      <template v-slot:append>
        <span class="text-caption text-negative text-bold">{{ formattedTime }}</span>
      </template>
    </q-input>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useEmail } from 'src/composables/useEmail'
import { isValidEmail, isValidEmailCode } from 'src/validations/authValidation'
import { useQuasar } from 'quasar'

const props = defineProps({
  email: { type: String, default: '' },
  emailCode: { type: String, default: '' },
})
const emit = defineEmits(['update:email', 'update:emailCode'])

const emailValue = computed({
  get: () => props.email,
  set: (val) => emit('update:email', val),
})
const codeValue = computed({
  get: () => props.emailCode,
  set: (val) => emit('update:emailCode', val),
})

const $q = useQuasar()

const { loading: emailLoading, isTimerRunning, formattedTime, sendVerificationCode } = useEmail()

const handleSendCode = async () => {
  if (isValidEmail(emailValue.value) !== true) {
    $q.notify({ type: 'warning', message: '유효한 이메일을 먼저 입력해주세요.' })
    return
  }
  await sendVerificationCode(emailValue.value)
}
</script>

```
