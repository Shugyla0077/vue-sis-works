<template>
  <div class="telegram-shell" :class="{ 'mobile-chat-open': mobileChatOpen }">
    <ChatSidebar
      class="shell-sidebar"
      @select-chat="handleSelectChat"
      @open-new-chat="newChatOpen = true"
      @open-profile="profileOpen = true"
      @sync="handleManualSync"
      @logout="handleLogout"
    />

    <ChatWindow
      class="shell-window"
      @back="mobileChatOpen = false"
      @open-new-chat="newChatOpen = true"
    />

    <NewChatModal
      v-model:open="newChatOpen"
      @created="handleChatCreated"
    />

    <AppModal
      v-model:open="profileOpen"
      title="Профиль и сессия"
      hide-footer
    >
      <div class="profile-modal-body">
        <div class="profile-top">
          <UserAvatar
            :src="authStore.user?.avatar"
            :name="authStore.displayName"
            :size="56"
            online
          />
          <div>
            <div class="profile-name">{{ authStore.displayName }}</div>
            <div class="profile-sub">
              @{{ authStore.user?.username || 'user' }} • {{ authStore.user?.email || '—' }}
            </div>
          </div>
        </div>

        <a-descriptions :column="1" size="small" bordered class="profile-desc">
          <a-descriptions-item label="Режим бэкенда">
            <a-tag :color="isMockApiConfigured ? 'blue' : 'gold'">
              {{ isMockApiConfigured ? 'MockAPI.io' : 'Local Demo (localStorage)' }}
            </a-tag>
          </a-descriptions-item>
          <a-descriptions-item label="Token (localStorage)">
            <code class="token-preview">{{ shortToken }}</code>
          </a-descriptions-item>
          <a-descriptions-item label="Непрочитанных">
            {{ chatsStore.totalUnreadCount }}
          </a-descriptions-item>
        </a-descriptions>

        <div class="profile-actions">
          <a-button danger block @click="handleLogout">
            Выйти из аккаунта
          </a-button>
        </div>
      </div>
    </AppModal>
  </div>
</template>

<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
import { useAuthStore } from '../store/auth'
import { useChatsStore } from '../store/chats'
import { isMockApiConfigured } from '../actions/api'
import { usePolling } from '../composables/usePolling'
import ChatSidebar from '../components/ChatSidebar.vue'
import ChatWindow from '../components/ChatWindow.vue'
import NewChatModal from '../components/NewChatModal.vue'
import AppModal from '../components/AppModal.vue'
import UserAvatar from '../components/UserAvatar.vue'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()
const chatsStore = useChatsStore()

const newChatOpen = ref(false)
const profileOpen = ref(false)
const mobileChatOpen = ref(false)

const shortToken = computed(() => {
  const t = authStore.token || ''
  if (t.length <= 28) return t || '—'
  return `${t.slice(0, 14)}...${t.slice(-10)}`
})

onMounted(async () => {
  await authStore.restoreSession()
  try {
    await chatsStore.loadChats()
    if (route.params.id) {
      await chatsStore.selectChat(route.params.id)
      mobileChatOpen.value = true
    } else if (chatsStore.activeChatId) {
      router.replace(`/chat/${chatsStore.activeChatId}`)
    }
  } catch (err) {
    message.error(err.message || 'Ошибка загрузки чатов с MockAPI')
  }
})

watch(
  () => route.params.id,
  (newId) => {
    if (newId && String(newId) !== chatsStore.activeChatId) {
      chatsStore.selectChat(newId)
    }
  }
)

// Background polling to accept incoming messages from MockAPI across tabs/clients
usePolling(
  () => chatsStore.loadChats({ silent: true }),
  5000,
  { enabled: isMockApiConfigured }
)

async function handleSelectChat(chatId) {
  await chatsStore.selectChat(chatId)
  mobileChatOpen.value = true
  if (String(route.params.id) !== String(chatId)) {
    router.push(`/chat/${chatId}`)
  }
}

function handleChatCreated(chat) {
  mobileChatOpen.value = true
  router.push(`/chat/${chat.id}`)
}

async function handleManualSync() {
  try {
    await chatsStore.loadChats({ silent: true })
    message.success('Чаты синхронизированы')
  } catch (err) {
    message.error(err.message || 'Не удалось синхронизировать')
  }
}

function handleLogout() {
  profileOpen.value = false
  authStore.logout()
  message.info('Вы вышли из аккаунта')
  router.push('/login')
}
</script>

<style scoped>
.telegram-shell {
  display: flex;
  width: 100vw;
  height: 100vh;
  overflow: hidden;
  background: #ffffff;
}

.profile-modal-body {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.profile-top {
  display: flex;
  align-items: center;
  gap: 14px;
}

.profile-name {
  font-size: 16px;
  font-weight: 700;
  color: #0f172a;
}

.profile-sub {
  font-size: 13px;
  color: #64748b;
}

.token-preview {
  font-size: 12px;
  background: #f1f5f9;
  padding: 2px 6px;
  border-radius: 4px;
}

.profile-actions {
  margin-top: 4px;
}

@media (max-width: 768px) {
  .shell-window {
    display: none;
  }

  .telegram-shell.mobile-chat-open .shell-sidebar {
    display: none;
  }

  .telegram-shell.mobile-chat-open .shell-window {
    display: flex;
  }
}
</style>
