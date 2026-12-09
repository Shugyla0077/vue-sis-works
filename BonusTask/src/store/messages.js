import { defineStore } from 'pinia'
import { messagesActions } from '../actions/messages'
import { AUTO_REPLY_BANK } from '../actions/seedData'
import { useChatsStore } from './chats'
import { useAuthStore } from './auth'

function pickAutoReply(outgoingText, chatTitle) {
  const lower = outgoingText.toLowerCase()
  if (lower.includes('привет') || lower.includes('салем') || lower.includes('hi') || lower.includes('hello')) {
    return `Привет! Рад(а) слышать 👋 Как дела с Vue 3 проектом?`
  }
  if (lower.includes('?') || lower.includes('как')) {
    return `Хороший вопрос! Давай обсудим это подробнее в чате «${chatTitle}».`
  }
  const randomIdx = Math.floor(Math.random() * AUTO_REPLY_BANK.length)
  return AUTO_REPLY_BANK[randomIdx]
}

export const useMessagesStore = defineStore('messages', {
  state: () => ({
    sending: false,
    replyingTo: null,
    searchInChatQuery: ''
  }),

  getters: {
    activeMessages() {
      const chatsStore = useChatsStore()
      const messages = chatsStore.activeChat?.messages || []
      const q = this.searchInChatQuery.trim().toLowerCase()
      if (!q) return messages
      return messages.filter(
        (m) =>
          m.text.toLowerCase().includes(q) || m.senderName.toLowerCase().includes(q)
      )
    }
  },

  actions: {
    setReplyingTo(message) {
      this.replyingTo = message
    },

    clearReply() {
      this.replyingTo = null
    },

    setSearchInChat(query) {
      this.searchInChatQuery = query
    },

    async sendMessage(chatId, rawText) {
      const text = String(rawText || '').trim()
      if (!text) return null

      const chatsStore = useChatsStore()
      const authStore = useAuthStore()
      const chat = chatsStore.chatById(chatId)
      if (!chat) return null

      this.sending = true
      const newMessage = {
        id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        text,
        senderName: authStore.displayName,
        isOutgoing: true,
        createdAt: new Date().toISOString(),
        status: 'sent',
        replyTo: this.replyingTo
          ? {
              id: this.replyingTo.id,
              senderName: this.replyingTo.senderName,
              text: this.replyingTo.text
            }
          : null
      }

      this.replyingTo = null

      // Optimistic update
      const optimisticChat = {
        ...chat,
        messages: [...chat.messages, { ...newMessage, status: 'sending' }],
        lastMessage: newMessage.text,
        lastMessageAt: newMessage.createdAt
      }
      chatsStore.replaceChatLocally(optimisticChat)

      try {
        const res = await messagesActions.saveMessageToChat(chat, {
          ...newMessage,
          status: 'read'
        })
        chatsStore.replaceChatLocally(res.data)

        // Schedule incoming reply if auto-reply is enabled and chat is not Saved Messages / Channel
        if (
          chatsStore.autoReplyEnabled &&
          chat.type !== 'channel' &&
          chat.username !== '@saved'
        ) {
          this.scheduleIncomingReply(chat.id, text)
        }

        return newMessage
      } catch (err) {
        // Rollback on failure
        chatsStore.replaceChatLocally(chat)
        throw err
      } finally {
        this.sending = false
      }
    },

    scheduleIncomingReply(chatId, triggerText) {
      const chatsStore = useChatsStore()
      const chat = chatsStore.chatById(chatId)
      if (!chat) return

      setTimeout(() => {
        chatsStore.setTyping(chatId, true)
      }, 450)

      setTimeout(async () => {
        chatsStore.setTyping(chatId, false)
        const replyText = pickAutoReply(triggerText, chat.title)
        await this.acceptIncomingMessage(chatId, replyText)
      }, 1700)
    },

    async acceptIncomingMessage(chatId, customText) {
      const chatsStore = useChatsStore()
      const chat = chatsStore.chatById(chatId)
      if (!chat) return null

      const senderName =
        chat.type === 'group' ? 'Алихан (участник)' : chat.title
      const text =
        String(customText || '').trim() ||
        AUTO_REPLY_BANK[Math.floor(Math.random() * AUTO_REPLY_BANK.length)]

      const incomingMessage = {
        id: `in-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        text,
        senderName,
        isOutgoing: false,
        createdAt: new Date().toISOString(),
        status: 'read',
        replyTo: null
      }

      const isNotActive = chatsStore.activeChatId !== chat.id
      const res = await messagesActions.saveMessageToChat(chat, incomingMessage, {
        incrementUnread: isNotActive
      })
      chatsStore.replaceChatLocally(res.data)
      return incomingMessage
    },

    async deleteMessage(chatId, messageId) {
      const chatsStore = useChatsStore()
      const chat = chatsStore.chatById(chatId)
      if (!chat) return
      const res = await messagesActions.removeMessageFromChat(chat, messageId)
      chatsStore.replaceChatLocally(res.data)
    },

    async clearChatHistory(chatId) {
      const chatsStore = useChatsStore()
      const chat = chatsStore.chatById(chatId)
      if (!chat) return
      const res = await messagesActions.clearMessages(chat)
      chatsStore.replaceChatLocally(res.data)
    }
  }
})
