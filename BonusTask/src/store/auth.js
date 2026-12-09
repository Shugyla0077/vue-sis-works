import { defineStore } from 'pinia'
import { authActions } from '../actions/auth'

const USER_STORAGE_KEY = 'auth_user'

function loadSavedUser() {
  try {
    const raw = localStorage.getItem(USER_STORAGE_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export const useAuthStore = defineStore('auth', {
  state: () => ({
    token: localStorage.getItem('token'),
    user: loadSavedUser(),
    loading: false,
    error: null
  }),

  getters: {
    isAuth: (s) => !!s.token,
    displayName: (s) => s.user?.name || s.user?.username || 'Telegram User'
  },

  actions: {
    async login(data) {
      this.loading = true
      this.error = null
      try {
        const res = await authActions.login(data)
        this.token = res.data.token
        this.user = res.data.user
        localStorage.setItem('token', this.token)
        localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(this.user))
        return res.data
      } catch (err) {
        this.error = err.message || 'Ошибка входа'
        throw err
      } finally {
        this.loading = false
      }
    },

    async register(data) {
      this.loading = true
      this.error = null
      try {
        const res = await authActions.register(data)
        this.token = res.data.token
        this.user = res.data.user
        localStorage.setItem('token', this.token)
        localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(this.user))
        return res.data
      } catch (err) {
        this.error = err.message || 'Ошибка регистрации'
        throw err
      } finally {
        this.loading = false
      }
    },

    async restoreSession() {
      if (!this.token) return
      if (this.user) return
      const profile = await authActions.fetchProfileByToken(this.token)
      if (profile) {
        this.user = profile
        localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(profile))
      }
    },

    logout() {
      this.token = null
      this.user = null
      this.error = null
      localStorage.removeItem('token')
      localStorage.removeItem(USER_STORAGE_KEY)
    }
  }
})
