<script setup>
import TaskStats from '../components/TaskStats.vue'
import TaskFilters from '../components/TaskFilters.vue'
import TaskList from '../components/TaskList.vue'
import TaskFormModal from '../components/TaskFormModal.vue'
import { useTaskActions } from '../composables/useTaskActions'

const {
  isModalOpen,
  editingTaskId,
  formState,
  openCreateModal,
  openEditModal,
  submitTaskForm,
  handleToggleStatus,
  handleDeleteTask,
  handleClearCompleted
} = useTaskActions()
</script>

<template>
  <div class="container">
    <a-page-header
      title="Task Management Workspace"
      sub-title="Protected route with Pinia Auth Store & Token Authorization"
      style="padding: 0 0 16px 0"
    />

    <TaskStats />

    <TaskFilters
      @open-create="openCreateModal"
      @clear-completed="handleClearCompleted"
    />

    <TaskList
      @toggle-status="handleToggleStatus"
      @edit-task="openEditModal"
      @delete-task="handleDeleteTask"
    />

    <TaskFormModal
      v-model:open="isModalOpen"
      :is-editing="Boolean(editingTaskId)"
      :form-state="formState"
      @submit="submitTaskForm"
    />
  </div>
</template>

<style scoped>
.container {
  max-width: 1100px;
  margin: 0 auto;
  background: #fff;
  padding: 24px;
  border-radius: 8px;
}
</style>