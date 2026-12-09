<template>
  <span class="user-avatar-wrap">
    <a-avatar :src="src" :size="size" :style="avatarStyle">
      {{ initials }}
    </a-avatar>
    <span v-if="online" class="online-indicator" :title="'В сети'" />
  </span>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  src: {
    type: String,
    default: ''
  },
  name: {
    type: String,
    default: 'U'
  },
  size: {
    type: Number,
    default: 44
  },
  online: {
    type: Boolean,
    default: false
  }
})

const initials = computed(() => {
  const parts = String(props.name || 'U')
    .trim()
    .split(/\s+/)
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
  }
  return parts[0].slice(0, 2).toUpperCase()
})

const avatarStyle = computed(() => ({
  backgroundColor: '#2aabee',
  fontWeight: 600,
  flexShrink: 0
}))
</script>

<style scoped>
.user-avatar-wrap {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.online-indicator {
  position: absolute;
  right: 1px;
  bottom: 1px;
  width: 11px;
  height: 11px;
  border-radius: 50%;
  background: #22c55e;
  border: 2px solid #ffffff;
}
</style>
