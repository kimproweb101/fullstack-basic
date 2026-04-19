import { api } from '@/api/index'

export const emailApi = {
  sendVerification: (email: string) => {
    return api.post('/email/send-verification', { email })
  },
}
