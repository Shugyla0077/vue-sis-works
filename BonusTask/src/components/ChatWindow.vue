<template>
  <section class="chat-window">
    <template v-if="activeChat">
      <ChatHeader
        :chat="activeChat"
        :is-typing="isTyping"
        :search-query="messagesStore.searchInChatQuery"
        @back="emit('back')"
        @update:search-query="messagesStore.setSearchInChat($event)"
        @simulate-incoming="handleSimulateIncoming"
        @pin="chatsStore.togglePin(activeChat.id)"
        @mute="chatsStore.toggleMute(activeChat.id)"
        @clear="handleClearHistory"
        @delete="handleDeleteChat"
      />

      <div ref="scrollContainerRef" class="messages-area">
        <div v-if="messages.length === 0" class="messages-empty">
          <EmptyState
            :title="messagesStore.searchInChatQuery ? 'Совпадений нет' : 'Сообщений пока нет'"
            :description="
              messagesStore.searchInChatQuery
                ? 'Попробуйте другой запрос по истории чата.'
                : 'Напишите первое сообщение или нажмите «Принять входящее» сверху.'
            "
          />
        </div>

        <TransitionGroup v-else name="msg-fade" tag="div" class="messages-list">
          <MessageBubble
            v-for="msg in messages"
            :key="msg.id"
            :message="msg"
            :show-sender-name="activeChat.type === 'group'"
            @reply="messagesStore.setReplyingTo($event)"
            @delete="handleDeleteMessage($event)"
          />
        </TransitionGroup>

        <div v-if="isTyping" class="typing-bubble">
          <span>{{ activeChat.title }} печатает</span>
          <span class="dots"><i>.</i><i>.</i><i>.</i></span>
        </div>
      </div>

      <MessageInput
        v-model="draft"
        :sending="messagesStore.sending"
        :reply-to="messagesStore.replyingTo"
        @send="handleSend"
        @cancel-reply="messagesStore.clearReply()"
      />
    </template>

    <div v-else class="no-chat-selected">
      <EmptyState
        title="Выберите чат"
        description="Откройте существующий диалог слева или создайте новый чат."
      >
        <template #icon>
          <MessageOutlined />
        </template>
        <template #action>
          <a-button type="primary" @click="emit('open-new-chat')">
            Создать новый чат
          </a-button>
        </template>
      </EmptyState>
    </div>
  </section>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { message, Modal } from 'ant-design-vue'
import { MessageOutlined } from '@ant-design/icons-vue'
import { useChatsStore } from '../store/chats'
import { useMessagesStore } from '../store/messages'
import { useAutoScroll } from '../composables/useAutoScroll'
import ChatHeader from './ChatHeader.vue'
import MessageBubble from './MessageBubble.vue'
import MessageInput from './MessageInput.vue'
import EmptyState from './EmptyState.vue'

const emit = defineEmits(['back', 'open-new-chat'])

const chatsStore = useChatsStore()
const messagesStore = useMessagesStore()

const draft = ref('')
const scrollContainerRef = ref(null)

const activeChat = computed(() => chatsStore.activeChat)
const messages = computed(() => messagesStore.activeMessages)
const isTyping = computed(() =>
  activeChat.value ? chatsStore.isTypingInChat(activeChat.value.id) : false
)

useAutoScroll(scrollContainerRef, [
  () => activeChat.value?.id,
  () => messages.value.length,
  () => isTyping.value
])

watch(
  () => activeChat.value?.id,
  () => {
    messagesStore.clearReply()
    messagesStore.setSearchInChat('')
  }
)

async function handleSend() {
  if (!activeChat.value || !draft.value.trim()) return
  const textToSend = draft.value
  draft.value = ''
  try {
    await messagesStore.sendMessage(activeChat.value.id, textToSend)
  } catch (err) {
    draft.value = textToSend
    message.error(err.message || 'Не удалось отправить сообщение')
  }
}

async function handleSimulateIncoming() {
  if (!activeChat.value) return
  chatsStore.setTyping(activeChat.value.id, true)
  setTimeout(async () => {
    chatsStore.setTyping(activeChat.value.id, false)
    try {
      await messagesStore.acceptIncomingMessage(activeChat.value.id)
      message.success(`Новое сообщение от ${activeChat.value.title}`)
    } catch (err) {
      message.error(err.message || 'Ошибка при приёме сообщения')
    }
  }, 850)
}

async function handleDeleteMessage(messageId) {
  if (!activeChat.value) return
  try {
    await messagesStore.deleteMessage(activeChat.value.id, messageId)
    message.success('Сообщение удалено')
  } catch (err) {
    message.error(err.message || 'Не удалось удалить сообщение')
  }
}

function handleClearHistory() {
  if (!activeChat.value) return
  Modal.confirm({
    title: 'Очистить историю сообщений?',
    content: 'Все сообщения в этом чате будут удалены.',
    okText: 'Очистить',
    okType: 'danger',
    cancelText: 'Отмена',
    async onOk() {
      await messagesStore.clearChatHistory(activeChat.value.id)
      message.success('История очищена')
    }
  })
}

function handleDeleteChat() {
  if (!activeChat.value) return
  Modal.confirm({
    title: `Удалить чат «${activeChat.value.title}»?`,
    okText: 'Удалить',
    okType: 'danger',
    cancelText: 'Отмена',
    async onOk() {
      await chatsStore.deleteChat(activeChat.value.id)
      message.success('Чат удалён')
    }
  })
}
</script>

<style scoped>
.chat-window {
  flex: 1;
  height: 100%;
  display: flex;
  flex-direction: column;
  background: linear-gradient(135deg, #d8ebd5 0%, #c8e3ec 55%, #dce9f5 100%);
  min-width: 0;
}

.messages-area {
  flex: 1;
  overflow-y: auto;
  padding: 18px 24px;
  display: flex;
  flex-direction: column;
}

.messages-list {
  display: flex;
  flex-direction: column;
}

.messages-empty,
.no-chat-selected {
  margin: auto;
  background: rgba(255, 255, 255, 0.86);
  backdrop-filter: blur(8px);
  border-radius: 16px;
  padding: 8px 16px;
}

.typing-bubble {
  align-self: flex-start;
  background: #ffffff;
  color: #2aabee;
  padding: 6px 12px;
  border-radius: 14px;
  font-size: 13px;
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.08);
  margin-top: 4px;
}

.dots i {
  animation: blink 1.2s infinite;
  font-style: normal;
  font-weight: 700;
}

.dots i:nth-child(2) {
  animation-delay: 0.2s;
}

.dots i:nth-child(3) {
  animation-delay: 0.4s;
}

@keyframes blink {
  0%,
  80%,
  100% {
    opacity: 0.2;
  }
  40% {
    opacity: 1;
  }
}

.msg-fade-enter-active {
  transition: all 0.2s ease-out;
}

.msg-fade-enter-from {
  opacity: 0;
  transform: translateY(8px);
}
</style>
