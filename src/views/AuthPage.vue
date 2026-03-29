<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuth } from '../composables/useAuth'

const router = useRouter()
const { persistAuth } = useAuth()

const apiBase = ref(import.meta.env.VITE_API_BASE ?? '/api')
const authTab = ref<'login' | 'register'>('login')
const authLoading = ref(false)
const authError = ref('')
const authMessage = ref('')

const loginForm = ref({ username: '', password: '' })
const registerForm = ref({ username: '', password: '' })

async function readJsonSafe(res: Response) {
  const text = await res.text()
  if (!text) return {}
  try {
    return JSON.parse(text)
  } catch {
    return {}
  }
}

async function handleLogin() {
  authError.value = ''
  authMessage.value = ''
  authLoading.value = true
  try {
    const res = await fetch(`${apiBase.value}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(loginForm.value),
    })
    const data = await readJsonSafe(res)
    if (!res.ok) {
      throw new Error(data?.message ?? 'Login failed')
    }
    persistAuth({ token: data.accessToken, username: data.username, userId: data.userId })
    authMessage.value = `Welcome ${data.username}`
    loginForm.value.password = ''
    await router.push('/calculator')
  } catch (error) {
    authError.value = error instanceof Error ? error.message : 'Login failed'
  } finally {
    authLoading.value = false
  }
}

async function handleRegister() {
  authError.value = ''
  authMessage.value = ''
  authLoading.value = true
  try {
    const res = await fetch(`${apiBase.value}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(registerForm.value),
    })
    const data = await readJsonSafe(res)
    if (!res.ok) {
      throw new Error(data?.message ?? 'Registration failed')
    }
    authMessage.value = data?.message ?? 'Account created. You can log in now.'
    authTab.value = 'login'
    registerForm.value.password = ''
  } catch (error) {
    authError.value = error instanceof Error ? error.message : 'Registration failed'
  } finally {
    authLoading.value = false
  }
}
</script>

<template>
  <section class="panel">
    <div class="panel-header">
      <h2>Secure Access</h2>
      <p>Use the backend login or create a new account.</p>
    </div>
    <div class="tab-row">
      <button
        class="tab"
        :class="authTab === 'login' ? 'is-active' : ''"
        @click="authTab = 'login'"
      >
        Login
      </button>
      <button
        class="tab"
        :class="authTab === 'register' ? 'is-active' : ''"
        @click="authTab = 'register'"
      >
        Register
      </button>
    </div>

    <form v-if="authTab === 'login'" class="form" @submit.prevent="handleLogin">
      <label class="input-label" for="loginUser">Username</label>
      <input
        id="loginUser"
        v-model="loginForm.username"
        type="text"
        autocomplete="username"
        class="text-input"
        placeholder="shadirvan"
        required
      />
      <label class="input-label" for="loginPass">Password</label>
      <input
        id="loginPass"
        v-model="loginForm.password"
        type="password"
        autocomplete="current-password"
        class="text-input"
        placeholder="test123"
        required
      />
      <button class="primary-btn" type="submit" :disabled="authLoading">
        {{ authLoading ? 'Signing in...' : 'Sign in' }}
      </button>
    </form>

    <form v-else class="form" @submit.prevent="handleRegister">
      <label class="input-label" for="registerUser">Username</label>
      <input
        id="registerUser"
        v-model="registerForm.username"
        type="text"
        autocomplete="username"
        class="text-input"
        placeholder="newuser"
        required
      />
      <label class="input-label" for="registerPass">Password</label>
      <input
        id="registerPass"
        v-model="registerForm.password"
        type="password"
        autocomplete="new-password"
        class="text-input"
        placeholder="make it strong"
        required
      />
      <button class="primary-btn" type="submit" :disabled="authLoading">
        {{ authLoading ? 'Creating account...' : 'Create account' }}
      </button>
    </form>

    <p v-if="authError" class="status error">{{ authError }}</p>
    <p v-if="authMessage" class="status success">{{ authMessage }}</p>

    <!-- <div class="base-url">
      <label for="apiBase" class="input-label">API base URL</label>
      <input
        id="apiBase"
        v-model="apiBase"
        type="text"
        class="text-input"
        placeholder="http://localhost:3000"
      />
      <p class="helper-text">Point this to the running NestJS server.</p>
    </div> -->
  </section>
</template>
