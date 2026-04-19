// src/api/email.api.ts
import api from './axios';

export const emailApi = {
  // 이메일 인증번호 발송 요청
  sendVerification: async (email: string) => {
    const response = await api.post('/email/send-verification', { email });
    return response.data;
  },
};