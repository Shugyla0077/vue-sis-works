<template>
  <div class="message-row" :class="{ outgoing: message.isOutgoing }">
    <div class="message-bubble" :class="{ outgoing: message.isOutgoing }">
      <div
        v-if="!message.isOutgoing && showSenderName"
        class="message-sender"
      >
        {{ message.senderName }}
      </div>

      <div v-if="message.replyTo" class="reply-quote">
        <div class="reply-quote-author">{{ message.replyTo.senderName }}</div>
        <div class="reply-quote-text">{{ message.replyTo.text }}</div>
      </div>

      <div class="message-text">{{ message.text }}</div>

      <div class="message-footer">
        <span class="message-time">{{ formatMessageTime(message.createdAt) }}</span>
        <span v-if="message.isOutgoing" class="message-status">
          <ClockCircleOutlined v-if="message.status === 'sending'" />
          <CheckOutlined v-else-if="message.status === 'sent'" />
          <span v-else class="double-check">✓✓</span>
        </span>
      </div>

      <div class="message-actions">
        <a-tooltip title="Ответить">
          <a-button
            type="text"
            size="small"
            shape="circle"
            @click="emit('reply', message)"
          >
            <RollbackOutlined />
          </a-button>
        </a-tooltip>
        <a-tooltip title="Удалить">
          <a-button
            type="text"
            size="small"
            shape="circle"
            danger
            @click="emit('delete', message.id)"
          >
            <DeleteOutlined />
          </a-button>
        </a-tooltip>
      </div>
    </div>
  </div>
</template>

<script setup>
import {
  ClockCircleOutlined,
  CheckOutlined,
  RollbackOutlined,
  DeleteOutlined
} from '@ant-design/icons-vue'
import { useTimeFormat } from '../composables/useTimeFormat'

defineProps({
  message: {
    type: Object,
    required: true
  },
  showSenderName: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['reply', 'delete'])
const { formatMessageTime } = useTimeFormat()
</script>

<style scoped>
.message-row {
  display: flex;
  justify-content: flex-start;
  margin-bottom: 8px;
}

.message-row.outgoing {
  justify-content: flex-end;
}

.message-bubble {
  position: relative;
  max-width: min(72%, 520px);
  padding: 8px 12px 6px;
  border-radius: 14px 14px 14px 4px;
  background: #ffffff;
  color: #0f172a;
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.08);
  word-break: break-word;
}

.message-bubble.outgoing {
  background: #eeffde;
  border-radius: 14px 14px 4px 14px;
}

.message-sender {
  font-size: 12px;
  font-weight: 600;
  color: #2aabee;
  margin-bottom: 3px;
}

.reply-quote {
  border-left: 3px solid #2aabee;
  background: rgba(42, 171, 238, 0.08);
  border-radius: 4px;
  padding: 4px 8px;
  margin-bottom: 6px;
  font-size: 12px;
}

.reply-quote-author {
  font-weight: 600;
  color: #0284c7;
}

.reply-quote-text {
  color: #475569;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.message-text {
  font-size: 14px;
  line-height: 1.45;
  white-space: pre-wrap;
}

.message-footer {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 4px;
  margin-top: 3px;
  font-size: 11px;
  color: #64748b;
}

.message-bubble.outgoing .message-footer {
  color: #4d7c4f;
}

.double-check {
  font-size: 11px;
  letter-spacing: -2px;
  font-weight: 700;
  color: #22c55e;
}

.message-actions {
  position: absolute;
  top: 4px;
  right: -66px;
  display: flex;
  gap: 2px;
  opacity: 0;
  transition: opacity 0.15s ease;
  background: rgba(255, 255, 255, 0.9);
  border-radius: 14px;
  padding: 2px;
  box-shadow: 0 2px 8px rgba(15, 23, 42, 0.1);
}

.message-bubble.outgoing .message-actions {
  right: auto;
  left: -66px;
}

.message-bubble:hover .message-actions {
  opacity: 1;
}
</style>
