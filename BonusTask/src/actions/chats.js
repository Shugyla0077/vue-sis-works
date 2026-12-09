import { api, isMockApiConfigured } from './api'
import { createStarterChats } from './seedData'

const LOCAL_CHATS_KEY = 'tg_clone_demo_chats'

function normalizeMessage(msg, idx = 0) {
  return {
    id: String(msg?.id || `msg-${Date.now()}-${idx}`),
    text: String(msg?.text || ''),
    senderName: String(msg?.senderName || (msg?.isOutgoing ? 'You' : 'Contact')),
    isOutgoing: Boolean(msg?.isOutgoing),
    createdAt: msg?.createdAt || new Date().toISOString(),
    status: msg?.status || 'read',
    replyTo: msg?.replyTo || null
  }
}

export function normalizeChat(raw, idx = 0) {
  const messages = Array.isArray(raw?.messages)
    ? raw.messages.map((m, i) => normalizeMessage(m, i))
    : []
  const lastMsgObj = messages[messages.length - 1]
  const title = String(raw?.title || raw?.name || `Chat ${idx + 1}`)

  return {
    id: String(raw?.id || `chat-${Date.now()}-${idx}`),
    title,
    username: String(
      raw?.username || `@${title.toLowerCase().replace(/[^a-z0-9]+/g, '_') || 'user'}`
    ),
    avatar:
      raw?.avatar ||
      `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(
        title.slice(0, 2)
      )}&backgroundColor=2aabee`,
    type: ['direct', 'group', 'channel'].includes(raw?.type) ? raw.type : 'direct',
    isOnline: Boolean(raw?.isOnline),
    isPinned: Boolean(raw?.isPinned),
    isMuted: Boolean(raw?.isMuted),
    unreadCount: Number.isFinite(Number(raw?.unreadCount)) ? Number(raw.unreadCount) : 0,
    lastMessage: raw?.lastMessage ?? lastMsgObj?.text ?? 'Нет сообщений',
    lastMessageAt: raw?.lastMessageAt || lastMsgObj?.createdAt || new Date().toISOString(),
    messages
  }
}

function getLocalChats() {
  try {
    const raw = localStorage.getItem(LOCAL_CHATS_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed)) return parsed.map(normalizeChat)
    }
  } catch {
    // ignore corrupted cache
  }
  const seeded = createStarterChats().map((chat, i) =>
    normalizeChat({ ...chat, id: String(i + 1) }, i)
  )
  localStorage.setItem(LOCAL_CHATS_KEY, JSON.stringify(seeded))
  return seeded
}

function saveLocalChats(chats) {
  localStorage.setItem(LOCAL_CHATS_KEY, JSON.stringify(chats))
}

export const chatsActions = {
  async fetchChats() {
    if (!isMockApiConfigured) {
      return { data: getLocalChats() }
    }

    const res = await api.get('/chats')
    const rawList = Array.isArray(res.data) ? res.data : []

    if (rawList.length === 0) {
      const seeded = await this.seedStarterChats()
      return { data: seeded }
    }

    return { data: rawList.map(normalizeChat) }
  },

  async seedStarterChats() {
    const starter = createStarterChats()

    if (!isMockApiConfigured) {
      const list = starter.map((c, i) => normalizeChat({ ...c, id: String(i + 1) }, i))
      saveLocalChats(list)
      return list
    }

    const created = []
    for (const chat of starter) {
      const res = await api.post('/chats', chat)
      created.push(normalizeChat(res.data))
    }
    return created
  },

  async createChat(payload) {
    const prepared = {
      title: payload.title.trim(),
      username:
        payload.username?.trim() ||
        `@${payload.title.trim().toLowerCase().replace(/\s+/g, '_')}`,
      avatar:
        payload.avatar?.trim() ||
        `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(
          payload.title.trim().slice(0, 2)
        )}&backgroundColor=2aabee`,
      type: payload.type || 'direct',
      isOnline: payload.type !== 'channel',
      isPinned: Boolean(payload.isPinned),
      isMuted: false,
      unreadCount: 0,
      lastMessage: payload.initialMessage?.trim() || 'Чат создан',
      lastMessageAt: new Date().toISOString(),
      messages: payload.initialMessage?.trim()
        ? [
            {
              id: `msg-${Date.now()}`,
              text: payload.initialMessage.trim(),
              senderName: 'You',
              isOutgoing: true,
              createdAt: new Date().toISOString(),
              status: 'read'
            }
          ]
        : []
    }

    if (!isMockApiConfigured) {
      const chats = getLocalChats()
      const created = normalizeChat({ ...prepared, id: String(Date.now()) })
      chats.unshift(created)
      saveLocalChats(chats)
      return { data: created }
    }

    const res = await api.post('/chats', prepared)
    return { data: normalizeChat(res.data) }
  },

  async updateChat(chatId, chatData) {
    if (!isMockApiConfigured) {
      const chats = getLocalChats()
      const idx = chats.findIndex((c) => c.id === String(chatId))
      if (idx === -1) throw new Error('Чат не найден')
      const updated = normalizeChat({ ...chats[idx], ...chatData, id: String(chatId) })
      chats[idx] = updated
      saveLocalChats(chats)
      return { data: updated }
    }

    const res = await api.put(`/chats/${chatId}`, chatData)
    return { data: normalizeChat(res.data) }
  },

  async deleteChat(chatId) {
    if (!isMockApiConfigured) {
      const chats = getLocalChats().filter((c) => c.id !== String(chatId))
      saveLocalChats(chats)
      return { data: { id: String(chatId) } }
    }

    const res = await api.delete(`/chats/${chatId}`)
    return { data: res.data }
  }
}
