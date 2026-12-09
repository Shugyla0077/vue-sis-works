import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../store/auth'
import MainPage from '../views/MainPage.vue'
import LoginView from '../views/LoginView.vue'

const routes = [
  {
    path: '/login',
    name: 'login',
    component: LoginView,
    meta: { guestOnly: true }
  },
  {
    path: '/',
    name: 'home',
    component: MainPage,
    meta: { requiresAuth: true }
  },
  {
    path: '/chat/:id',
    name: 'chat',
    component: MainPage,
    meta: { requiresAuth: true }
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/'
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to) => {
  const authStore = useAuthStore()

  if (to.meta.requiresAuth && !authStore.isAuth) {
    return { name: 'login' }
  }

  if (to.meta.guestOnly && authStore.isAuth) {
    return { name: 'home' }
  }

  return true
})

export default router
