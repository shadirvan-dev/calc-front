import { createApp } from 'vue'
import App from './App.vue'
import './style.css'
import router from './router'
import { useAuth } from './composables/useAuth'

const app = createApp(App)
const { loadAuthFromStorage } = useAuth()
loadAuthFromStorage()
app.use(router)
app.mount('#app')
