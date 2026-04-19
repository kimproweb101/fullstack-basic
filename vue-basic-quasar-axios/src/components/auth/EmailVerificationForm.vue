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
          :readonly="readonlyEmail || isTimerRunning"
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
      v-model.trim="codeValue"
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
  readonlyEmail: { type: Boolean, default: false }, // 마이페이지용 읽기 전용 옵션 추가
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

const {
  loading: emailLoading,
  isTimerRunning,
  formattedTime,
  sendVerificationCode,
  resetTimer, // resetTimer 가져오기
} = useEmail()

const handleSendCode = async () => {
  if (isValidEmail(emailValue.value) !== true) {
    $q.notify({ type: 'warning', message: '유효한 이메일을 먼저 입력해주세요.' })
    return
  }
  await sendVerificationCode(emailValue.value)
}

defineExpose({
  resetVerification: () => {
    resetTimer()
    codeValue.value = '' // 인증번호 입력값도 초기화
  },
})
</script>
