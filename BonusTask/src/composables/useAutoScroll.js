import { nextTick, watch } from 'vue'

export function useAutoScroll(containerRef, watchSources) {
  async function scrollToBottom(smooth = true) {
    await nextTick()
    const el = containerRef.value
    if (!el) return
    el.scrollTo({
      top: el.scrollHeight,
      behavior: smooth ? 'smooth' : 'auto'
    })
  }

  watch(
    watchSources,
    () => {
      scrollToBottom(true)
    },
    { flush: 'post' }
  )

  return {
    scrollToBottom
  }
}
