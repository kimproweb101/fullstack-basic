<template>
  <div class="q-gutter-y-sm">
    <div class="row q-col-gutter-sm items-center">
      <div class="col">
        <q-input
          :model-value="email"
          @update:model-value="(val) => $emit('update:email', val)"
          type="email"
          label="이메일"
          outlined
          dense
          :readonly="readonlyEmail || isTimerRunning"
        />
      </div>
      <div class="col-auto">
        <q-btn
          color="primary"
          :label="isTimerRunning ? '재전송' : '인증번호 받기'"
          :loading="loading"
          :disabled="!email"
          @click="handleSendCode"
        />
      </div>
    </div>

    <div class="row q-col-gutter-sm items-center" v-if="isTimerRunning">
      <div class="col">
        <q-input
          :model-value="emailCode"
          @update:model-value="(val) => $emit('update:emailCode', val)"
          type="text"
          label="인증번호 6자리"
          outlined
          dense
        >
          <template v-slot:append>
            <span class="text-caption text-negative">{{ formattedTime }}</span>
          </template>
        </q-input>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useEmail } from 'src/composables/useEmail';

const props = defineProps<{ email: string; emailCode: string; readonlyEmail?: boolean }>();
defineEmits(['update:email', 'update:emailCode']);
const { sendVerificationCode, isTimerRunning, formattedTime, loading, resetTimer } = useEmail();

const handleSendCode = async () => {
  await sendVerificationCode(props.email);
};

// 부모 컴포넌트(마이페이지 등)에서 타이머를 초기화할 수 있도록 노출
defineExpose({ resetTimer });
</script>
