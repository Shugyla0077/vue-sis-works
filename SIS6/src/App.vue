<script setup>
import { useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
import { useAuthStore } from './stores/authStore'

const router = useRouter()
const authStore = useAuthStore()

function handleLogout() {
  authStore.logout()
  message.info('You have been logged out')
  router.push({ name: 'login' })
}
</script>

<template>
  <a-layout style="min-height: 100vh">
    <a-layout-header class="header">
      <div class="logo-title">
        <span class="badge-icon">🗂️</span>
        <h2 style="margin: 0; color: #fff; font-size: 18px">
          KBTU Task Management — SIS 6
        </h2>
      </div>

      <div class="header-right">
        <div class="header-tags">
          <a-tag color="cyan">Vue 3</a-tag>
          <a-tag color="gold">Pinia Auth</a-tag>
          <a-tag color="geekblue">Protected Routes</a-tag>
        </div>

        <div v-if="authStore.isAuthenticated" class="user-controls">
          <a-tag color="green">
            {{ authStore.user?.name || authStore.user?.username }}
          </a-tag>
          <a-button danger size="small" @click="handleLogout">
            Logout
          </a-button>
        </div>
      </div>
    </a-layout-header>

    <a-layout-content class="main-content">
      <router-view />
    </a-layout-content>
  </a-layout>
</template>

<style scoped>
.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 24px;
  background: #001529;
}
.logo-title {
  display: flex;
  align-items: center;
  gap: 10px;
}
.badge-icon {
  font-size: 20px;
}
.header-right {
  display: flex;
  align-items: center;
  gap: 16px;
}
.header-tags {
  display: flex;
  gap: 6px;
}
.user-controls {
  display: flex;
  align-items: center;
  gap: 8px;
}
.main-content {
  padding: 24px;
  background: #f5f7fa;
}
</style>