import apiClient from './apiClient';

export const emailApi = {
  sendVerification: (email: string) =>
    apiClient.post<{ message: string }>('/email/send-verification', { email }),
};
