<script setup>
import { reactive, ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { message } from 'ant-design-vue'
import { useAuthStore } from '../stores/authStore'

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()

const formState = reactive({
  username: '',
  password: ''
})

const errorMessage = ref('')

function handleLogin() {
  errorMessage.value = ''

  if (!formState.username.trim() || !formState.password) {
    errorMessage.value = 'Please enter both username and password.'
    return
  }

  try {
    authStore.login(formState.username, formState.password)
    message.success('Successfully signed in!')
    const redirectPath = route.query.redirect || '/tasks'
    router.push(redirectPath)
  } catch (err) {
    errorMessage.value = err.message
  }
}

function fillDemo(username, password) {
  formState.username = username
  formState.password = password
  errorMessage.value = ''
}
</script>

<template>
  <div class="login-wrapper">
    <a-card title="Sign In to Task Manager" class="login-card">
      <a-alert
        v-if="errorMessage"
        :message="errorMessage"
        type="error"
        show-icon
        style="margin-bottom: 16px"
      />

      <a-form :model="formState" layout="vertical" @finish="handleLogin">
        <a-form-item
          label="Username"
          name="username"
          :rules="[{ required: true, message: 'Please enter username' }]"
        >
          <a-input
            v-model:value="formState.username"
            placeholder="Enter username"
            size="large"
          />
        </a-form-item>

        <a-form-item
          label="Password"
          name="password"
          :rules="[{ required: true, message: 'Please enter password' }]"
        >
          <a-input-password
            v-model:value="formState.password"
            placeholder="Enter password"
            size="large"
          />
        </a-form-item>

        <a-button type="primary" html-type="submit" size="large" block>
          Sign In
        </a-button>
      </a-form>

      <a-divider plain>Demo Accounts</a-divider>

      <div class="demo-accounts">
        <a-button size="small" @click="fillDemo('admin', '123456')">
          admin / 123456
        </a-button>
        <a-button size="small" @click="fillDemo('student', 'kbtu2026')">
          student / kbtu2026
        </a-button>
      </div>
    </a-card>
  </div>
</template>

<style scoped>
.login-wrapper {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: calc(100vh - 140px);
}
.login-card {
  width: 100%;
  max-width: 420px;
  border-radius: 8px;
}
.demo-accounts {
  display: flex;
  justify-content: center;
  gap: 8px;
  flex-wrap: wrap;
}
</style>