import { computed, ref } from 'vue'

type AuthState = {
    token: string
    username: string
    userId: number | null
}

const auth = ref<AuthState>({ token: '', username: '', userId: null })

const isAuthed = computed(() => Boolean(auth.value.token))

function persistAuth(nextAuth: AuthState) {
    auth.value = nextAuth
    localStorage.setItem('calc-auth', JSON.stringify(nextAuth))
}

function clearAuth() {
    auth.value = { token: '', username: '', userId: null }
    localStorage.removeItem('calc-auth')
}

function loadAuthFromStorage() {
    const cached = localStorage.getItem('calc-auth')
    if (!cached) return
    try {
        const parsed = JSON.parse(cached) as AuthState
        if (parsed?.token) auth.value = parsed
    } catch {
        localStorage.removeItem('calc-auth')
    }
}

export function useAuth() {
    return {
        auth,
        isAuthed,
        persistAuth,
        clearAuth,
        loadAuthFromStorage,
    }
}
