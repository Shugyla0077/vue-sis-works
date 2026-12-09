import { defineStore } from 'pinia'
import { chatsActions } from '../actions/chats'

export const useChatsStore = defineStore('chats', {
  state: () => ({
    chats: [],
    activeChatId: null,
    loading: false,
    syncing: false,
    error: null,
    typingChatIds: {},
    autoReplyEnabled: true,
    lastSyncAt: null
  }),

  getters: {
    activeChat: (state) => state.chats.find((c) => c.id === state.activeChatId) || null,
    chatById: (state) => (id) => state.chats.find((c) => c.id === String(id)) || null,
    totalUnreadCount: (state) =>
      state.chats.reduce((acc, chat) => acc + (chat.unreadCount || 0), 0),
    isTypingInChat: (state) => (chatId) => Boolean(state.typingChatIds[String(chatId)])
  },

  actions: {
    async loadChats({ silent = false } = {}) {
      if (silent) {
        this.syncing = true
      } else {
        this.loading = true
      }
      this.error = null

      try {
        const res = await chatsActions.fetchChats()
        const incoming = res.data

        // Keep active chat marked as read if currently open
        this.chats = incoming.map((chat) => {
          if (chat.id === this.activeChatId && chat.unreadCount > 0) {
            return { ...chat, unreadCount: 0 }
          }
          return chat
        })
        this.lastSyncAt = new Date().toISOString()

        if (!this.activeChatId && this.chats.length > 0) {
          this.activeChatId = this.chats[0].id
        }
      } catch (err) {
        this.error = err.message || 'Не удалось загрузить чаты'
        if (!silent) throw err
      } finally {
        this.loading = false
        this.syncing = false
      }
    },

    async selectChat(chatId) {
      const id = String(chatId)
      this.activeChatId = id
      const chat = this.chatById(id)
      if (chat && chat.unreadCount > 0) {
        await this.markAsRead(id)
      }
    },

    async createChat(payload) {
      const res = await chatsActions.createChat(payload)
      this.chats.unshift(res.data)
      this.activeChatId = res.data.id
      return res.data
    },

    async togglePin(chatId) {
      const chat = this.chatById(chatId)
      if (!chat) return
      const updatedPayload = { ...chat, isPinned: !chat.isPinned }
      this.replaceChatLocally(updatedPayload)
      const res = await chatsActions.updateChat(chat.id, updatedPayload)
      this.replaceChatLocally(res.data)
    },

    async toggleMute(chatId) {
      const chat = this.chatById(chatId)
      if (!chat) return
      const updatedPayload = { ...chat, isMuted: !chat.isMuted }
      this.replaceChatLocally(updatedPayload)
      const res = await chatsActions.updateChat(chat.id, updatedPayload)
      this.replaceChatLocally(res.data)
    },

    async markAsRead(chatId) {
      const chat = this.chatById(chatId)
      if (!chat || chat.unreadCount === 0) return
      const updatedPayload = { ...chat, unreadCount: 0 }
      this.replaceChatLocally(updatedPayload)
      try {
        const res = await chatsActions.updateChat(chat.id, updatedPayload)
        this.replaceChatLocally(res.data)
      } catch {
        // Keep optimistic read state even if background update fails
      }
    },

    async deleteChat(chatId) {
      const id = String(chatId)
      await chatsActions.deleteChat(id)
      this.chats = this.chats.filter((c) => c.id !== id)
      if (this.activeChatId === id) {
        this.activeChatId = this.chats[0]?.id || null
      }
    },

    replaceChatLocally(updatedChat) {
      const idx = this.chats.findIndex((c) => c.id === String(updatedChat.id))
      if (idx !== -1) {
        this.chats.splice(idx, 1, updatedChat)
      }
    },

    setTyping(chatId, isTyping) {
      const key = String(chatId)
      if (isTyping) {
        this.typingChatIds = { ...this.typingChatIds, [key]: true }
      } else {
        const copy = { ...this.typingChatIds }
        delete copy[key]
        this.typingChatIds = copy
      }
    },

    toggleAutoReply() {
      this.autoReplyEnabled = !this.autoReplyEnabled
    }
  }
})
