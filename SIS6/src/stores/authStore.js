import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

const TOKEN_KEY = 'auth_token'
const USER_KEY = 'auth_user'

const DEMO_USERS = [
  { username: 'admin', password: '123456', name: 'Admin User', role: 'Admin' },
  { username: 'student', password: 'kbtu2026', name: 'KBTU Student', role: 'Student' }
]

function loadSavedUser() {
  try {
    const raw = localStorage.getItem(USER_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

function generateToken(user) {
  const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }))
  const payload = btoa(
    JSON.stringify({
      sub: user.username,
      name: user.name,
      role: user.role,
      iat: Date.now()
    })
  )
  const signature = btoa(`${user.username}-${Date.now()}-kbtu-sis6`)
  return `${header}.${payload}.${signature}`
}

export const useAuthStore = defineStore('authStore', () => {
  const token = ref(localStorage.getItem(TOKEN_KEY) || '')
  const user = ref(loadSavedUser())

  const isAuthenticated = computed(() => Boolean(token.value))

  function login(username, password) {
    const cleanUsername = username.trim().toLowerCase()
    const matchedUser = DEMO_USERS.find(
      u => u.username === cleanUsername && u.password === password
    )

    if (!matchedUser) {
      throw new Error('Invalid username or password')
    }

    const userData = {
      username: matchedUser.username,
      name: matchedUser.name,
      role: matchedUser.role
    }
    const newToken = generateToken(userData)

    token.value = newToken
    user.value = userData

    localStorage.setItem(TOKEN_KEY, newToken)
    localStorage.setItem(USER_KEY, JSON.stringify(userData))

    return { token: newToken, user: userData }
  }

  function logout() {
    token.value = ''
    user.value = null
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USER_KEY)
  }

  return {
    token,
    user,
    isAuthenticated,
    login,
    logout
  }
})