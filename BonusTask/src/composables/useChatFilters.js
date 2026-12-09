import { ref, computed, watch } from 'vue'

export function useChatFilters(chatsRef) {
  const searchQuery = ref('')
  const debouncedQuery = ref('')
  const activeFilter = ref('all')

  let debounceTimer = null
  watch(searchQuery, (val) => {
    clearTimeout(debounceTimer)
    debounceTimer = setTimeout(() => {
      debouncedQuery.value = val.trim().toLowerCase()
    }, 180)
  })

  const filterCounts = computed(() => {
    const list = chatsRef.value || []
    return {
      all: list.length,
      unread: list.filter((c) => (c.unreadCount || 0) > 0).length,
      pinned: list.filter((c) => c.isPinned).length,
      direct: list.filter((c) => c.type === 'direct').length,
      group: list.filter((c) => c.type === 'group' || c.type === 'channel').length
    }
  })

  const filteredChats = computed(() => {
    const list = chatsRef.value || []
    const q = debouncedQuery.value

    return list
      .filter((chat) => {
        if (activeFilter.value === 'unread' && !(chat.unreadCount > 0)) return false
        if (activeFilter.value === 'pinned' && !chat.isPinned) return false
        if (activeFilter.value === 'direct' && chat.type !== 'direct') return false
        if (
          activeFilter.value === 'group' &&
          chat.type !== 'group' &&
          chat.type !== 'channel'
        ) {
          return false
        }

        if (!q) return true

        const inTitle = chat.title.toLowerCase().includes(q)
        const inUsername = chat.username.toLowerCase().includes(q)
        const inLastMsg = String(chat.lastMessage || '').toLowerCase().includes(q)
        const inMessages = (chat.messages || []).some((m) =>
          String(m.text || '').toLowerCase().includes(q)
        )
        return inTitle || inUsername || inLastMsg || inMessages
      })
      .sort((a, b) => {
        if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1
        return new Date(b.lastMessageAt).getTime() - new Date(a.lastMessageAt).getTime()
      })
  })

  function resetFilters() {
    searchQuery.value = ''
    debouncedQuery.value = ''
    activeFilter.value = 'all'
  }

  return {
    searchQuery,
    activeFilter,
    filterCounts,
    filteredChats,
    resetFilters
  }
}
