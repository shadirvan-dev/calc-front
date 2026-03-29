<script setup lang="ts">
import { useRouter } from 'vue-router'
import { useAuth } from './composables/useAuth'

const router = useRouter()
const { auth, isAuthed, clearAuth } = useAuth()

function handleLogout() {
	clearAuth()
	router.push('/auth')
}
</script>

<template>
	<div class="app-shell">
		<header class="app-header">
			<div class="brand">
				
				<div>
					<p class="brand-title">Calculator</p>
					<p class="brand-subtitle">Secure math operations protected by auth.</p>
				</div>
			</div>
			<div class="header-actions">
				
				<button v-if="isAuthed" class="ghost-btn" @click="handleLogout">Logout</button>
			</div>
		</header>

		<main class="grid">
			<section class="hero">
				<h1 class="hero-title">Perform Your Basic Arithmetic Needs with Our Calculator.</h1>
				
				
				
			</section>

			<RouterView />
		</main>
	</div>
</template>