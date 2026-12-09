<template>
  <div
    class="chat-list-item"
    :class="{ active }"
    @click="emit('select', chat.id)"
  >
    <UserAvatar
      :src="chat.avatar"
      :name="chat.title"
      :online="chat.isOnline"
      :size="46"
    />

    <div class="chat-item-body">
      <div class="chat-item-top">
        <span class="chat-title">
          <TeamOutlined v-if="chat.type === 'group'" class="type-icon" />
          <NotificationOutlined v-else-if="chat.type === 'channel'" class="type-icon" />
          <span class="title-text">{{ chat.title }}</span>
          <AudioMutedOutlined v-if="chat.isMuted" class="muted-icon" />
        </span>
        <span class="chat-time">{{ formatChatListTime(chat.lastMessageAt) }}</span>
      </div>

      <div class="chat-item-bottom">
        <span v-if="isTyping" class="typing-preview">печатает...</span>
        <span v-else class="last-message">{{ chat.lastMessage || 'Нет сообщений' }}</span>

        <div class="chat-item-meta">
          <PushpinFilled v-if="chat.isPinned" class="pin-icon" />
          <a-badge
            v-if="chat.unreadCount > 0"
            :count="chat.unreadCount"
            :number-style="{
              backgroundColor: chat.isMuted ? '#94a3b8' : '#2aabee',
              boxShadow: 'none'
            }"
          />
          <a-dropdown :trigger="['click']" placement="bottomRight">
            <a-button
              type="text"
              size="small"
              class="more-btn"
              @click.stop
            >
              <MoreOutlined />
            </a-button>
            <template #overlay>
              <a-menu @click="handleMenuClick">
                <a-menu-item key="pin">
                  <PushpinOutlined /> {{ chat.isPinned ? 'Открепить' : 'Закрепить' }}
                </a-menu-item>
                <a-menu-item key="mute">
                  <AudioMutedOutlined /> {{ chat.isMuted ? 'Включить звук' : 'Без звука' }}
                </a-menu-item>
                <a-menu-item key="read" :disabled="chat.unreadCount === 0">
                  <CheckOutlined /> Отметить прочитанным
                </a-menu-item>
                <a-menu-divider />
                <a-menu-item key="delete" danger>
                  <DeleteOutlined /> Удалить чат
                </a-menu-item>
              </a-menu>
            </template>
          </a-dropdown>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import {
  PushpinFilled,
  PushpinOutlined,
  AudioMutedOutlined,
  TeamOutlined,
  NotificationOutlined,
  MoreOutlined,
  CheckOutlined,
  DeleteOutlined
} from '@ant-design/icons-vue'
import UserAvatar from './UserAvatar.vue'
import { useTimeFormat } from '../composables/useTimeFormat'

const props = defineProps({
  chat: {
    type: Object,
    required: true
  },
  active: {
    type: Boolean,
    default: false
  },
  isTyping: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['select', 'pin', 'mute', 'mark-read', 'delete'])
const { formatChatListTime } = useTimeFormat()

function handleMenuClick({ key }) {
  if (key === 'pin') emit('pin', props.chat.id)
  if (key === 'mute') emit('mute', props.chat.id)
  if (key === 'read') emit('mark-read', props.chat.id)
  if (key === 'delete') emit('delete', props.chat.id)
}
</script>

<style scoped>
.chat-list-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
  cursor: pointer;
  border-radius: 12px;
  margin: 2px 8px;
  transition: background-color 0.16s ease;
}

.chat-list-item:hover {
  background: #f1f5f9;
}

.chat-list-item.active {
  background: #2aabee;
  color: #ffffff;
}

.chat-item-body {
  flex: 1;
  min-width: 0;
}

.chat-item-top,
.chat-item-bottom {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.chat-item-bottom {
  margin-top: 3px;
}

.chat-title {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-weight: 600;
  font-size: 14px;
  min-width: 0;
}

.title-text {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.type-icon,
.muted-icon {
  font-size: 12px;
  opacity: 0.75;
  flex-shrink: 0;
}

.chat-time {
  font-size: 11px;
  color: #94a3b8;
  flex-shrink: 0;
}

.chat-list-item.active .chat-time {
  color: rgba(255, 255, 255, 0.85);
}

.last-message {
  font-size: 13px;
  color: #64748b;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.chat-list-item.active .last-message {
  color: rgba(255, 255, 255, 0.9);
}

.typing-preview {
  font-size: 13px;
  color: #2aabee;
  font-weight: 500;
}

.chat-list-item.active .typing-preview {
  color: #ffffff;
}

.chat-item-meta {
  display: flex;
  align-items: center;
  gap: 4px;
  flex-shrink: 0;
}

.pin-icon {
  font-size: 12px;
  color: #94a3b8;
}

.chat-list-item.active .pin-icon,
.chat-list-item.active .more-btn {
  color: #ffffff;
}

.more-btn {
  opacity: 0;
  transition: opacity 0.15s ease;
  padding: 0 4px;
}

.chat-list-item:hover .more-btn,
.chat-list-item.active .more-btn {
  opacity: 1;
}
</style>
