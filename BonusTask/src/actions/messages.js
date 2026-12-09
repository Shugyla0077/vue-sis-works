import { chatsActions } from './chats'

export const messagesActions = {
  async saveMessageToChat(chat, newMessage, { incrementUnread = false } = {}) {
    const updatedMessages = [...(chat.messages || []), newMessage]
    const payload = {
      ...chat,
      messages: updatedMessages,
      lastMessage: newMessage.text,
      lastMessageAt: newMessage.createdAt,
      unreadCount: incrementUnread ? (chat.unreadCount || 0) + 1 : chat.unreadCount
    }
    return chatsActions.updateChat(chat.id, payload)
  },

  async removeMessageFromChat(chat, messageId) {
    const updatedMessages = (chat.messages || []).filter((m) => m.id !== messageId)
    const lastMsg = updatedMessages[updatedMessages.length - 1]
    const payload = {
      ...chat,
      messages: updatedMessages,
      lastMessage: lastMsg ? lastMsg.text : 'История очищена',
      lastMessageAt: lastMsg ? lastMsg.createdAt : chat.lastMessageAt
    }
    return chatsActions.updateChat(chat.id, payload)
  },

  async clearMessages(chat) {
    const payload = {
      ...chat,
      messages: [],
      lastMessage: 'История очищена',
      unreadCount: 0
    }
    return chatsActions.updateChat(chat.id, payload)
  }
}
