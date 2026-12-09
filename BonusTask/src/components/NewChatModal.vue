<template>
  <AppModal
    :open="open"
    title="Новый чат"
    ok-text="Создать"
    :confirm-loading="submitting"
    @update:open="emit('update:open', $event)"
    @confirm="handleSubmit"
    @cancel="resetForm"
  >
    <a-form layout="vertical" :model="form">
      <a-form-item label="Название или имя контакта" required>
        <a-input
          v-model:value="form.title"
          placeholder="Например: Арман Касымов или Frontend Team"
        />
      </a-form-item>

      <a-form-item label="Username">
        <a-input
          v-model:value="form.username"
          placeholder="@username (необязательно)"
        />
      </a-form-item>

      <a-form-item label="Тип чата">
        <a-segmented
          v-model:value="form.type"
          block
          :options="[
            { label: 'Личный', value: 'direct' },
            { label: 'Группа', value: 'group' },
            { label: 'Канал', value: 'channel' }
          ]"
        />
      </a-form-item>

      <a-form-item label="Первое сообщение">
        <a-textarea
          v-model:value="form.initialMessage"
          :rows="2"
          placeholder="Привет! (необязательно)"
        />
      </a-form-item>

      <a-form-item>
        <a-checkbox v-model:checked="form.isPinned">
          Закрепить чат сверху
        </a-checkbox>
      </a-form-item>
    </a-form>
  </AppModal>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { message } from 'ant-design-vue'
import AppModal from './AppModal.vue'
import { useChatsStore } from '../store/chats'

defineProps({
  open: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['update:open', 'created'])
const chatsStore = useChatsStore()
const submitting = ref(false)

const form = reactive({
  title: '',
  username: '',
  type: 'direct',
  initialMessage: '',
  isPinned: false
})

function resetForm() {
  form.title = ''
  form.username = ''
  form.type = 'direct'
  form.initialMessage = ''
  form.isPinned = false
}

async function handleSubmit() {
  if (!form.title.trim()) {
    message.warning('Введите название чата или имя контакта')
    return
  }

  submitting.value = true
  try {
    const created = await chatsStore.createChat({ ...form })
    message.success(`Чат «${created.title}» создан`)
    emit('created', created)
    emit('update:open', false)
    resetForm()
  } catch (err) {
    message.error(err.message || 'Не удалось создать чат')
  } finally {
    submitting.value = false
  }
}
</script>
