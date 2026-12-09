<template>
  <div class="auth-page">
    <a-card class="auth-card" :bordered="false">
      <div class="auth-header">
        <div class="telegram-logo">
          <SendOutlined />
        </div>
        <h1>Telegram Web</h1>
        <p>Vue 3 + Pinia + Ant Design Vue + MockAPI</p>
      </div>

      <a-alert
        v-if="isMockApiConfigured"
        type="success"
        show-icon
        class="mode-alert"
        message="MockAPI.io подключён"
        :description="MOCKAPI_BASE_URL"
      />
      <a-alert
        v-else
        type="info"
        show-icon
        class="mode-alert"
        message="Локальный Demo-режим"
        description="Добавьте VITE_MOCKAPI_URL в файл .env, чтобы переключиться на ваш MockAPI.io."
      />

      <a-tabs v-model:activeKey="activeTab" centered>
        <a-tab-pane key="login" tab="Вход">
          <a-form layout="vertical" :model="loginForm" @finish="handleLogin">
            <a-form-item
              label="Username или Email"
              name="username"
              :rules="[{ required: true, message: 'Введите username или email' }]"
            >
              <a-input
                v-model:value="loginForm.username"
                size="large"
                placeholder="student"
              >
                <template #prefix>
                  <UserOutlined style="color: #94a3b8" />
                </template>
              </a-input>
            </a-form-item>

            <a-form-item
              label="Пароль"
              name="password"
              :rules="[{ required: true, message: 'Введите пароль' }]"
            >
              <a-input-password
                v-model:value="loginForm.password"
                size="large"
                placeholder="123456"
              >
                <template #prefix>
                  <LockOutlined style="color: #94a3b8" />
                </template>
              </a-input-password>
            </a-form-item>

            <a-alert
              v-if="authStore.error && activeTab === 'login'"
              type="error"
              show-icon
              :message="authStore.error"
              class="error-alert"
            />

            <a-button
              type="primary"
              html-type="submit"
              size="large"
              block
              :loading="authStore.loading"
            >
              Войти
            </a-button>

            <a-button
              type="link"
              block
              class="demo-fill-btn"
              @click="fillDemoCredentials"
            >
              Заполнить демо-данные (student / 123456)
            </a-button>
          </a-form>
        </a-tab-pane>

        <a-tab-pane key="register" tab="Регистрация">
          <a-form layout="vertical" :model="registerForm" @finish="handleRegister">
            <a-form-item
              label="Имя"
              name="name"
              :rules="[{ required: true, message: 'Введите ваше имя' }]"
            >
              <a-input
                v-model:value="registerForm.name"
                size="large"
                placeholder="Например: Айбек Нурланов"
              />
            </a-form-item>

            <a-form-item
              label="Username"
              name="username"
              :rules="[{ required: true, message: 'Введите username' }]"
            >
              <a-input
                v-model:value="registerForm.username"
                size="large"
                placeholder="aibek_dev"
              >
                <template #prefix>
                  <UserOutlined style="color: #94a3b8" />
                </template>
              </a-input>
            </a-form-item>

            <a-form-item label="Email" name="email">
              <a-input
                v-model:value="registerForm.email"
                size="large"
                placeholder="aibek@kbtu.kz"
              >
                <template #prefix>
                  <MailOutlined style="color: #94a3b8" />
                </template>
              </a-input>
            </a-form-item>

            <a-form-item
              label="Пароль"
              name="password"
              :rules="[
                { required: true, message: 'Придумайте пароль' },
                { min: 4, message: 'Минимум 4 символа' }
              ]"
            >
              <a-input-password
                v-model:value="registerForm.password"
                size="large"
                placeholder="Минимум 4 символа"
              >
                <template #prefix>
                  <LockOutlined style="color: #94a3b8" />
                </template>
              </a-input-password>
            </a-form-item>

            <a-alert
              v-if="authStore.error && activeTab === 'register'"
              type="error"
              show-icon
              :message="authStore.error"
              class="error-alert"
            />

            <a-button
              type="primary"
              html-type="submit"
              size="large"
              block
              :loading="authStore.loading"
            >
              Создать аккаунт
            </a-button>
          </a-form>
        </a-tab-pane>
      </a-tabs>
    </a-card>
  </div>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
import {
  SendOutlined,
  UserOutlined,
  LockOutlined,
  MailOutlined
} from '@ant-design/icons-vue'
import { useAuthStore } from '../store/auth'
import { isMockApiConfigured, MOCKAPI_BASE_URL } from '../actions/api'

const router = useRouter()
const authStore = useAuthStore()

const activeTab = ref('login')

const loginForm = reactive({
  username: '',
  password: ''
})

const registerForm = reactive({
  name: '',
  username: '',
  email: '',
  password: ''
})

function fillDemoCredentials() {
  loginForm.username = 'student'
  loginForm.password = '123456'
}

async function handleLogin() {
  try {
    await authStore.login({ ...loginForm })
    message.success(`Добро пожаловать, ${authStore.displayName}!`)
    router.push('/')
  } catch {
    // Error is shown in alert
  }
}

async function handleRegister() {
  try {
    await authStore.register({ ...registerForm })
    message.success('Аккаунт создан и токен сохранён!')
    router.push('/')
  } catch {
    // Error is shown in alert
  }
}
</script>

<style scoped>
.auth-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  background: linear-gradient(135deg, #e0f2fe 0%, #f0f9ff 50%, #e2e8f0 100%);
}

.auth-card {
  width: 100%;
  max-width: 420px;
  border-radius: 18px;
  box-shadow: 0 16px 40px rgba(15, 23, 42, 0.08);
}

.auth-header {
  text-align: center;
  margin-bottom: 18px;
}

.telegram-logo {
  width: 58px;
  height: 58px;
  border-radius: 50%;
  background: linear-gradient(135deg, #2aabee, #229ed9);
  color: #ffffff;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 26px;
  margin-bottom: 10px;
  box-shadow: 0 8px 20px rgba(42, 171, 238, 0.35);
}

.auth-header h1 {
  margin: 0;
  font-size: 22px;
  font-weight: 700;
  color: #0f172a;
}

.auth-header p {
  margin: 4px 0 0;
  font-size: 13px;
  color: #64748b;
}

.mode-alert {
  margin-bottom: 14px;
  word-break: break-all;
}

.error-alert {
  margin-bottom: 14px;
}

.demo-fill-btn {
  margin-top: 8px;
}
</style>
