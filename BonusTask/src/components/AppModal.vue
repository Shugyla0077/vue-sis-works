<template>
  <a-modal
    :open="open"
    :title="hasHeaderSlot ? undefined : title"
    :width="width"
    :confirm-loading="confirmLoading"
    :ok-text="okText"
    :cancel-text="cancelText"
    :footer="hideFooter ? null : undefined"
    destroy-on-close
    @update:open="emit('update:open', $event)"
    @ok="emit('confirm')"
    @cancel="emit('cancel')"
  >
    <template v-if="hasHeaderSlot" #title>
      <slot name="header" />
    </template>

    <slot />

    <template v-if="$slots.footer" #footer>
      <slot name="footer" />
    </template>
  </a-modal>
</template>

<script setup>
import { computed, useSlots } from 'vue'

defineProps({
  open: {
    type: Boolean,
    default: false
  },
  title: {
    type: String,
    default: ''
  },
  width: {
    type: [Number, String],
    default: 460
  },
  confirmLoading: {
    type: Boolean,
    default: false
  },
  okText: {
    type: String,
    default: 'Сохранить'
  },
  cancelText: {
    type: String,
    default: 'Отмена'
  },
  hideFooter: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['update:open', 'confirm', 'cancel'])
const slots = useSlots()
const hasHeaderSlot = computed(() => Boolean(slots.header))
</script>
