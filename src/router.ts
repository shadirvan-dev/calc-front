import { createRouter, createWebHistory } from 'vue-router'
import AuthPage from './views/AuthPage.vue'
import CalculatorPage from './views/CalculatorPage.vue'
import { useAuth } from './composables/useAuth'

const router = createRouter({
    history: createWebHistory(),
    routes: [
        { path: '/', redirect: '/auth' },
        { path: '/auth', name: 'auth', component: AuthPage },
        { path: '/calculator', name: 'calculator', component: CalculatorPage, meta: { requiresAuth: true } },
    ],
})

router.beforeEach((to) => {
    const { isAuthed } = useAuth()
    if (to.meta.requiresAuth && !isAuthed.value) {
        return { name: 'auth' }
    }
    return true
})

export default router
