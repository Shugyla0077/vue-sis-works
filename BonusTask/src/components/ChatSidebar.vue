<template>
  <aside class="chat-sidebar">
    <div class="sidebar-top">
      <a-dropdown :trigger="['click']" placement="bottomLeft">
        <a-button type="text" shape="circle" class="menu-trigger">
          <MenuOutlined />
        </a-button>
        <template #overlay>
          <a-menu @click="handleMenuAction">
            <a-menu-item key="profile">
              <UserOutlined /> Профиль ({{ authStore.displayName }})
            </a-menu-item>
            <a-menu-item key="new-chat">
              <EditOutlined /> Новый чат
            </a-menu-item>
            <a-menu-item key="auto-reply">
              <RobotOutlined />
              Автоответ: {{ chatsStore.autoReplyEnabled ? 'Вкл' : 'Выкл' }}
            </a-menu-item>
            <a-menu-item key="sync">
              <SyncOutlined :spin="chatsStore.syncing" /> Синхронизировать чаты
            </a-menu-item>
            <a-menu-divider />
            <a-menu-item key="logout" danger>
              <LogoutOutlined /> Выйти
            </a-menu-item>
          </a-menu>
        </template>
      </a-dropdown>

      <div class="brand-block">
        <span class="brand-title">Telegram</span>
        <a-tag
          :color="isMockApiConfigured ? 'blue' : 'gold'"
          class="mode-tag"
        >
          {{ isMockApiConfigured ? 'MockAPI' : 'Demo' }}
        </a-tag>
      </div>

      <a-tooltip title="Новый чат">
        <a-button
          type="primary"
          shape="circle"
          size="small"
          @click="emit('open-new-chat')"
        >
          <PlusOutlined />
        </a-button>
      </a-tooltip>
    </div>

    <ChatSearchFilter
      v-model:search="searchQuery"
      v-model:filter="activeFilter"
      :counts="filterCounts"
    >
      <template #extra>
        <a-tooltip title="Обновить список">
          <a-button
            type="text"
            size="small"
            shape="circle"
            :loading="chatsStore.syncing"
            @click="emit('sync')"
          >
            <SyncOutlined />
          </a-button>
        </a-tooltip>
      </template>
    </ChatSearchFilter>

    <div class="chat-list-scroll">
      <div v-if="chatsStore.loading" class="list-loader">
        <a-spin tip="Загрузка чатов..." />
      </div>

      <template v-else-if="filteredChats.length > 0">
        <ChatListItem
          v-for="chat in filteredChats"
          :key="chat.id"
          :chat="chat"
          :active="chat.id === chatsStore.activeChatId"
          :is-typing="chatsStore.isTypingInChat(chat.id)"
          @select="emit('select-chat', $event)"
          @pin="chatsStore.togglePin($event)"
          @mute="chatsStore.toggleMute($event)"
          @mark-read="chatsStore.markAsRead($event)"
          @delete="handleDeleteChat($event)"
        />
      </template>

      <EmptyState
        v-else
        title="Чаты не найдены"
        description="Попробуйте изменить поисковый запрос или фильтр."
      >
        <template #action>
          <a-space>
            <a-button size="small" @click="resetFilters">Сбросить фильтры</a-button>
            <a-button type="primary" size="small" @click="emit('open-new-chat')">
              Создать чат
            </a-button>
          </a-space>
        </template>
      </EmptyState>
    </div>
  </aside>
</template>

<script setup>
import { computed } from 'vue'
import { message, Modal } from 'ant-design-vue'
import {
  MenuOutlined,
  UserOutlined,
  EditOutlined,
  RobotOutlined,
  SyncOutlined,
  LogoutOutlined,
  PlusOutlined
} from '@ant-design/icons-vue'
import { useAuthStore } from '../store/auth'
import { useChatsStore } from '../store/chats'
import { isMockApiConfigured } from '../actions/api'
import { useChatFilters } from '../composables/useChatFilters'
import ChatSearchFilter from './ChatSearchFilter.vue'
import ChatListItem from './ChatListItem.vue'
import EmptyState from './EmptyState.vue'

const emit = defineEmits(['select-chat', 'open-new-chat', 'open-profile', 'sync', 'logout'])

const authStore = useAuthStore()
const chatsStore = useChatsStore()

const chatsRef = computed(() => chatsStore.chats)
const { searchQuery, activeFilter, filterCounts, filteredChats, resetFilters } =
  useChatFilters(chatsRef)

function handleMenuAction({ key }) {
  if (key === 'profile') emit('open-profile')
  if (key === 'new-chat') emit('open-new-chat')
  if (key === 'auto-reply') {
    chatsStore.toggleAutoReply()
    message.info(
      chatsStore.autoReplyEnabled
        ? 'Автоответ собеседников включён'
        : 'Автоответ собеседников выключен'
    )
  }
  if (key === 'sync') emit('sync')
  if (key === 'logout') emit('logout')
}

function handleDeleteChat(chatId) {
  Modal.confirm({
    title: 'Удалить чат?',
    content: 'Вся переписка в этом чате будет удалена.',
    okText: 'Удалить',
    okType: 'danger',
    cancelText: 'Отмена',
    async onOk() {
      await chatsStore.deleteChat(chatId)
      message.success('Чат удалён')
    }
  })
}
</script>

<style scoped>
.chat-sidebar {
  width: 340px;
  min-width: 300px;
  max-width: 380px;
  height: 100%;
  display: flex;
  flex-direction: column;
  background: #ffffff;
  border-right: 1px solid #e2e8f0;
}

.sidebar-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 14px 8px;
  gap: 8px;
}

.brand-block {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: 1;
}

.brand-title {
  font-size: 17px;
  font-weight: 700;
  color: #0f172a;
  letter-spacing: -0.2px;
}

.mode-tag {
  font-size: 11px;
  line-height: 18px;
  margin: 0;
}

.chat-list-scroll {
  flex: 1;
  overflow-y: auto;
  padding: 6px 0;
}

.list-loader {
  display: flex;
  justify-content: center;
  padding: 48px 0;
}

@media (max-width: 768px) {
  .chat-sidebar {
    width: 100%;
    max-width: none;
  }
}
</style>
