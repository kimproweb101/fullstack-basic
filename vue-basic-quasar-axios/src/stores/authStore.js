// src/stores/authStore.js
import { defineStore } from 'pinia'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: null,
    isAuthenticated: !!localStorage.getItem('accessToken'),
  }),
  actions: {
    setLogin(userData, token) {
      this.user = userData
      this.isAuthenticated = true
      if (token) localStorage.setItem('accessToken', token)
    },
    setLogout() {
      this.user = null
      this.isAuthenticated = false
      localStorage.removeItem('accessToken')
    },
    setUser(userData) {
      this.user = userData
    },
  },
})
