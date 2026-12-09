<template>
  <header class="chat-header">
    <div class="chat-header-left">
      <a-button
        type="text"
        shape="circle"
        class="mobile-back-btn"
        @click="emit('back')"
      >
        <ArrowLeftOutlined />
      </a-button>

      <UserAvatar
        :src="chat.avatar"
        :name="chat.title"
        :online="chat.isOnline"
        :size="40"
      />

      <div class="chat-header-info">
        <div class="chat-header-title">
          <span>{{ chat.title }}</span>
          <a-tag v-if="chat.type === 'group'" color="blue" class="chat-type-tag">Группа</a-tag>
          <a-tag v-else-if="chat.type === 'channel'" color="orange" class="chat-type-tag">Канал</a-tag>
        </div>
        <div class="chat-header-status" :class="{ typing: isTyping, online: chat.isOnline && !isTyping }">
          <template v-if="isTyping">печатает...</template>
          <template v-else-if="chat.type === 'group'">участники в сети • {{ chat.username }}</template>
          <template v-else-if="chat.type === 'channel'">канал • {{ chat.username }}</template>
          <template v-else-if="chat.isOnline">в сети</template>
          <template v-else>был(а) недавно</template>
        </div>
      </div>
    </div>

    <div class="chat-header-actions">
      <a-input
        v-if="showSearch"
        :value="searchQuery"
        size="small"
        allow-clear
        placeholder="Поиск в чате..."
        class="in-chat-search"
        @update:value="emit('update:searchQuery', $event)"
      />

      <a-tooltip title="Поиск в сообщениях">
        <a-button
          :type="showSearch ? 'primary' : 'text'"
          shape="circle"
          @click="toggleSearch"
        >
          <SearchOutlined />
        </a-button>
      </a-tooltip>

      <a-tooltip title="Принять входящее сообщение (демо)">
        <a-button
          type="default"
          size="small"
          shape="round"
          class="incoming-btn"
          @click="emit('simulate-incoming')"
        >
          <DownloadOutlined />
          <span class="incoming-label">Принять входящее</span>
        </a-button>
      </a-tooltip>

      <a-dropdown :trigger="['click']" placement="bottomRight">
        <a-button type="text" shape="circle">
          <MoreOutlined />
        </a-button>
        <template #overlay>
          <a-menu @click="handleMenu">
            <a-menu-item key="pin">
              <PushpinOutlined /> {{ chat.isPinned ? 'Открепить чат' : 'Закрепить чат' }}
            </a-menu-item>
            <a-menu-item key="mute">
              <AudioMutedOutlined /> {{ chat.isMuted ? 'Включить уведомления' : 'Отключить звук' }}
            </a-menu-item>
            <a-menu-divider />
            <a-menu-item key="clear" danger>
              <ClearOutlined /> Очистить историю
            </a-menu-item>
            <a-menu-item key="delete" danger>
              <DeleteOutlined /> Удалить чат
            </a-menu-item>
          </a-menu>
        </template>
      </a-dropdown>
    </div>
  </header>
</template>

<script setup>
import { ref } from 'vue'
import {
  ArrowLeftOutlined,
  SearchOutlined,
  DownloadOutlined,
  MoreOutlined,
  PushpinOutlined,
  AudioMutedOutlined,
  ClearOutlined,
  DeleteOutlined
} from '@ant-design/icons-vue'
import UserAvatar from './UserAvatar.vue'

defineProps({
  chat: {
    type: Object,
    required: true
  },
  isTyping: {
    type: Boolean,
    default: false
  },
  searchQuery: {
    type: String,
    default: ''
  }
})

const emit = defineEmits([
  'back',
  'update:searchQuery',
  'simulate-incoming',
  'pin',
  'mute',
  'clear',
  'delete'
])

const showSearch = ref(false)

function toggleSearch() {
  showSearch.value = !showSearch.value
  if (!showSearch.value) {
    emit('update:searchQuery', '')
  }
}

function handleMenu({ key }) {
  emit(key)
}
</script>

<style scoped>
.chat-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 18px;
  background: #ffffff;
  border-bottom: 1px solid #e2e8f0;
  gap: 12px;
  min-height: 62px;
}

.chat-header-left {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}

.mobile-back-btn {
  display: none;
}

.chat-header-info {
  min-width: 0;
}

.chat-header-title {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 15px;
  font-weight: 600;
  color: #0f172a;
}

.chat-type-tag {
  font-size: 11px;
  line-height: 16px;
  margin: 0;
}

.chat-header-status {
  font-size: 12px;
  color: #64748b;
}

.chat-header-status.online {
  color: #2aabee;
}

.chat-header-status.typing {
  color: #2aabee;
  font-weight: 500;
}

.chat-header-actions {
  display: flex;
  align-items: center;
  gap: 6px;
}

.in-chat-search {
  width: 170px;
  border-radius: 16px;
}

.incoming-btn {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 12px;
}

@media (max-width: 768px) {
  .mobile-back-btn {
    display: inline-flex;
  }

  .incoming-label {
    display: none;
  }
}
</style>
