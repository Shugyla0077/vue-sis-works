<template>
  <div class="empty-state">
    <div v-if="$slots.icon" class="empty-state-icon">
      <slot name="icon" />
    </div>
    <a-empty :description="false">
      <template v-if="$slots.icon" #image>
        <span />
      </template>
    </a-empty>
    <h3 v-if="title" class="empty-state-title">{{ title }}</h3>
    <p v-if="description" class="empty-state-desc">{{ description }}</p>
    <div v-if="$slots.action" class="empty-state-action">
      <slot name="action" />
    </div>
  </div>
</template>

<script setup>
defineProps({
  title: {
    type: String,
    default: ''
  },
  description: {
    type: String,
    default: ''
  }
})
</script>

<style scoped>
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 32px 20px;
  color: #64748b;
}

.empty-state-icon {
  font-size: 42px;
  color: #2aabee;
  margin-bottom: 10px;
}

.empty-state-title {
  margin: 0 0 6px;
  font-size: 16px;
  font-weight: 600;
  color: #1e293b;
}

.empty-state-desc {
  margin: 0;
  max-width: 300px;
  font-size: 13px;
  color: #64748b;
}

.empty-state-action {
  margin-top: 16px;
}
</style>
