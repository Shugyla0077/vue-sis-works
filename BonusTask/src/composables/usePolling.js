import { ref, onMounted, onUnmounted } from 'vue'

export function usePolling(callback, intervalMs = 5000, { enabled = true } = {}) {
  const isPolling = ref(false)
  let timerId = null

  async function runOnce() {
    if (document.hidden) return
    try {
      await callback()
    } catch {
      // Errors during silent polling are handled in store
    }
  }

  function start() {
    if (!enabled || timerId) return
    isPolling.value = true
    timerId = setInterval(runOnce, intervalMs)
  }

  function stop() {
    if (timerId) {
      clearInterval(timerId)
      timerId = null
    }
    isPolling.value = false
  }

  onMounted(() => {
    if (enabled) start()
  })

  onUnmounted(() => {
    stop()
  })

  return {
    isPolling,
    start,
    stop,
    triggerNow: runOnce
  }
}
