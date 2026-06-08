import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'
import { useAuthStore } from './stores/auth'
import './styles/global.scss'

const app = createApp(App)
app.use(createPinia())

// Initialize Google sign-in early so the router guard can resolve the initial
// (silent) auth attempt. Fire-and-forget: it settles the auth store's ready
// promise once a credential arrives or the grace period elapses.
const auth = useAuthStore()
void auth.init()

app.use(router)
app.mount('#app')
