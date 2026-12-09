<template>
  <div class="chat-search-filter">
    <div class="search-row">
      <a-input
        :value="search"
        placeholder="Поиск чатов и сообщений..."
        allow-clear
        class="search-input"
        @update:value="emit('update:search', $event)"
      >
        <template #prefix>
          <SearchOutlined style="color: #94a3b8" />
        </template>
      </a-input>
      <slot name="extra" />
    </div>

    <div class="filter-pills">
      <a-button
        v-for="tab in filterOptions"
        :key="tab.value"
        size="small"
        shape="round"
        :type="filter === tab.value ? 'primary' : 'text'"
        class="filter-pill"
        @click="emit('update:filter', tab.value)"
      >
        {{ tab.label }}
        <span v-if="counts[tab.value] > 0" class="pill-count">
          {{ counts[tab.value] }}
        </span>
      </a-button>
    </div>
  </div>
</template>

<script setup>
import { SearchOutlined } from '@ant-design/icons-vue'

defineProps({
  search: {
    type: String,
    default: ''
  },
  filter: {
    type: String,
    default: 'all'
  },
  counts: {
    type: Object,
    default: () => ({ all: 0, unread: 0, pinned: 0, direct: 0, group: 0 })
  }
})

const emit = defineEmits(['update:search', 'update:filter'])

const filterOptions = [
  { value: 'all', label: 'Все' },
  { value: 'unread', label: 'Непрочитанные' },
  { value: 'pinned', label: 'Закреп.' },
  { value: 'direct', label: 'Личные' },
  { value: 'group', label: 'Группы' }
]
</script>

<style scoped>
.chat-search-filter {
  padding: 10px 12px 8px;
  border-bottom: 1px solid #eef2f6;
  background: #ffffff;
}

.search-row {
  display: flex;
  align-items: center;
  gap: 8px;
}

.search-input {
  border-radius: 20px;
  background: #f1f5f9;
}

.filter-pills {
  display: flex;
  gap: 4px;
  margin-top: 8px;
  overflow-x: auto;
  padding-bottom: 2px;
  scrollbar-width: none;
}

.filter-pills::-webkit-scrollbar {
  display: none;
}

.filter-pill {
  font-size: 12px;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  flex-shrink: 0;
}

.pill-count {
  font-size: 11px;
  opacity: 0.85;
}
</style>
