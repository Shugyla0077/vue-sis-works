<template>
  <div class="composer-wrapper">
    <div v-if="replyTo" class="reply-banner">
      <div class="reply-banner-content">
        <span class="reply-banner-label">Ответ {{ replyTo.senderName }}</span>
        <span class="reply-banner-text">{{ replyTo.text }}</span>
      </div>
      <a-button type="text" size="small" @click="emit('cancel-reply')">
        <CloseOutlined />
      </a-button>
    </div>

    <div class="composer-bar">
      <a-popover trigger="click" placement="topLeft">
        <template #content>
          <div class="emoji-grid">
            <button
              v-for="emoji in emojis"
              :key="emoji"
              type="button"
              class="emoji-btn"
              @click="appendEmoji(emoji)"
            >
              {{ emoji }}
            </button>
          </div>
        </template>
        <a-button type="text" shape="circle" class="composer-icon-btn">
          <SmileOutlined />
        </a-button>
      </a-popover>

      <a-textarea
        :value="modelValue"
        :auto-size="{ minRows: 1, maxRows: 4 }"
        placeholder="Написать сообщение... (Enter — отправить)"
        class="composer-textarea"
        @update:value="emit('update:modelValue', $event)"
        @keydown="handleKeydown"
      />

      <a-button
        type="primary"
        shape="circle"
        size="large"
        :loading="sending"
        :disabled="!modelValue.trim()"
        @click="emit('send')"
      >
        <SendOutlined />
      </a-button>
    </div>
  </div>
</template>

<script setup>
import { SmileOutlined, SendOutlined, CloseOutlined } from '@ant-design/icons-vue'

const props = defineProps({
  modelValue: {
    type: String,
    default: ''
  },
  sending: {
    type: Boolean,
    default: false
  },
  replyTo: {
    type: Object,
    default: null
  }
})

const emit = defineEmits(['update:modelValue', 'send', 'cancel-reply'])

const emojis = ['😀', '😂', '😍', '🔥', '👍', '👏', '🚀', '🎉', '❤️', '🙏', '😎', '🤔']

function appendEmoji(emoji) {
  emit('update:modelValue', `${props.modelValue}${emoji}`)
}

function handleKeydown(event) {
  if (event.key === 'Enter' && !event.shiftKey) {
    event.preventDefault()
    if (props.modelValue.trim()) {
      emit('send')
    }
  }
}
</script>

<style scoped>
.composer-wrapper {
  background: #ffffff;
  border-top: 1px solid #e2e8f0;
  padding: 8px 16px 12px;
}

.reply-banner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-left: 3px solid #2aabee;
  background: #f8fafc;
  padding: 6px 10px;
  border-radius: 6px;
  margin-bottom: 8px;
}

.reply-banner-content {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.reply-banner-label {
  font-size: 12px;
  font-weight: 600;
  color: #2aabee;
}

.reply-banner-text {
  font-size: 12px;
  color: #64748b;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.composer-bar {
  display: flex;
  align-items: flex-end;
  gap: 10px;
}

.composer-textarea {
  flex: 1;
  border-radius: 18px;
  background: #f8fafc;
  padding: 8px 14px;
  resize: none;
}

.composer-icon-btn {
  font-size: 18px;
  color: #64748b;
}

.emoji-grid {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 4px;
}

.emoji-btn {
  border: none;
  background: transparent;
  font-size: 20px;
  cursor: pointer;
  padding: 4px;
  border-radius: 6px;
}

.emoji-btn:hover {
  background: #f1f5f9;
}
</style>
