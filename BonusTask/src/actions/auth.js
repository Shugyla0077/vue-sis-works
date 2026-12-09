import { api, isMockApiConfigured } from './api'
import { DEFAULT_DEMO_USER } from './seedData'

const LOCAL_USERS_KEY = 'tg_clone_demo_users'

function generateToken(user) {
  const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }))
  const payload = btoa(
    JSON.stringify({
      sub: user.username,
      name: user.name,
      iat: Date.now()
    })
  )
  const rand = Math.random().toString(36).slice(2, 12)
  return `${header}.${payload}.${rand}`
}

function sanitizeUser(user) {
  if (!user) return null
  const { password, ...safe } = user
  return safe
}

function getLocalUsers() {
  try {
    const raw = localStorage.getItem(LOCAL_USERS_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed) && parsed.length > 0) return parsed
    }
  } catch {
    // ignore corrupted cache
  }
  const initial = [{ ...DEFAULT_DEMO_USER, token: generateToken(DEFAULT_DEMO_USER) }]
  localStorage.setItem(LOCAL_USERS_KEY, JSON.stringify(initial))
  return initial
}

function saveLocalUsers(users) {
  localStorage.setItem(LOCAL_USERS_KEY, JSON.stringify(users))
}

export const authActions = {
  async login({ username, password }) {
    const cleanIdentity = String(username || '').trim().toLowerCase()
    const cleanPassword = String(password || '')

    if (!cleanIdentity || !cleanPassword) {
      throw new Error('Введите логин и пароль')
    }

    if (!isMockApiConfigured) {
      const users = getLocalUsers()
      const found = users.find(
        (u) =>
          (u.username?.toLowerCase() === cleanIdentity ||
            u.email?.toLowerCase() === cleanIdentity) &&
          u.password === cleanPassword
      )
      if (!found) {
        throw new Error('Неверный логин или пароль (демо: student / 123456)')
      }
      const token = generateToken(found)
      found.token = token
      saveLocalUsers(users)
      return { data: { token, user: sanitizeUser(found) } }
    }

    // MockAPI flow: fetch /users, verify credentials, save & return server token
    let users = []
    try {
      const res = await api.get('/users')
      users = Array.isArray(res.data) ? res.data : []
    } catch (err) {
      if (err.status !== 404) throw err
    }

    let found = users.find(
      (u) =>
        (String(u.username || '').toLowerCase() === cleanIdentity ||
          String(u.email || '').toLowerCase() === cleanIdentity) &&
        String(u.password || '') === cleanPassword
    )

    // Helpful first-run UX: if MockAPI /users has no matching student account yet and user tries demo creds
    if (
      !found &&
      cleanIdentity === DEFAULT_DEMO_USER.username &&
      cleanPassword === DEFAULT_DEMO_USER.password
    ) {
      const token = generateToken(DEFAULT_DEMO_USER)
      const created = await api.post('/users', {
        name: DEFAULT_DEMO_USER.name,
        username: DEFAULT_DEMO_USER.username,
        email: DEFAULT_DEMO_USER.email,
        password: DEFAULT_DEMO_USER.password,
        avatar: DEFAULT_DEMO_USER.avatar,
        token
      })
      return { data: { token: created.data.token || token, user: sanitizeUser(created.data) } }
    }

    if (!found) {
      throw new Error('Пользователь не найден или неверный пароль')
    }

    const freshToken = generateToken(found)
    const updated = await api.put(`/users/${found.id}`, {
      ...found,
      token: freshToken
    })

    return {
      data: {
        token: updated.data?.token || freshToken,
        user: sanitizeUser(updated.data || found)
      }
    }
  },

  async register({ name, username, email, password }) {
    const cleanName = String(name || '').trim()
    const cleanUsername = String(username || '').trim().toLowerCase()
    const cleanEmail = String(email || '').trim().toLowerCase()
    const cleanPassword = String(password || '')

    if (!cleanName || !cleanUsername || !cleanPassword) {
      throw new Error('Заполните обязательные поля')
    }

    const avatar = `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(
      cleanName
    )}&backgroundColor=2aabee`
    const token = generateToken({ username: cleanUsername, name: cleanName })

    if (!isMockApiConfigured) {
      const users = getLocalUsers()
      const exists = users.some(
        (u) =>
          u.username?.toLowerCase() === cleanUsername ||
          (cleanEmail && u.email?.toLowerCase() === cleanEmail)
      )
      if (exists) {
        throw new Error('Пользователь с таким username или email уже существует')
      }
      const newUser = {
        id: `user-${Date.now()}`,
        name: cleanName,
        username: cleanUsername,
        email: cleanEmail || `${cleanUsername}@telegram.local`,
        password: cleanPassword,
        avatar,
        token
      }
      users.push(newUser)
      saveLocalUsers(users)
      return { data: { token, user: sanitizeUser(newUser) } }
    }

    let existingUsers = []
    try {
      const res = await api.get('/users')
      existingUsers = Array.isArray(res.data) ? res.data : []
    } catch (err) {
      if (err.status !== 404) throw err
    }

    const duplicate = existingUsers.find(
      (u) =>
        String(u.username || '').toLowerCase() === cleanUsername ||
        (cleanEmail && String(u.email || '').toLowerCase() === cleanEmail)
    )
    if (duplicate) {
      throw new Error('Пользователь с таким username или email уже существует')
    }

    const res = await api.post('/users', {
      name: cleanName,
      username: cleanUsername,
      email: cleanEmail || `${cleanUsername}@telegram.local`,
      password: cleanPassword,
      avatar,
      token
    })

    return {
      data: {
        token: res.data?.token || token,
        user: sanitizeUser(res.data)
      }
    }
  },

  async fetchProfileByToken(token) {
    if (!token) return null

    if (!isMockApiConfigured) {
      const users = getLocalUsers()
      const found = users.find((u) => u.token === token)
      return sanitizeUser(found)
    }

    try {
      const res = await api.get('/users')
      const users = Array.isArray(res.data) ? res.data : []
      const found = users.find((u) => u.token === token)
      return sanitizeUser(found)
    } catch {
      return null
    }
  }
}
