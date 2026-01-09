<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import AppLayout from '@/layouts/AppLayout.vue'

const router = useRouter()
const authStore = useAuthStore()

const email = ref('')
const password = ref('')
const error = ref(null)

const handleLogin = async () => {
    error.value = null
    const success = await authStore.login({
        email: email.value,
        password: password.value
    })

    if (success) {
        router.push('/')
    } else {
        error.value = authStore.error
    }
}
</script>

<template>
  <AppLayout>
    <div class="max-w-md mx-auto bg-white dark:bg-[#1e293b] p-8 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800">
        <h1 class="text-2xl font-bold text-slate-900 dark:text-white mb-6 text-center">Log In</h1>
        
        <form @submit.prevent="handleLogin" class="space-y-6">
            <div v-if="error" class="p-4 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-sm rounded-lg">
                {{ error }}
            </div>

            <div>
                <label for="email" class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Email</label>
                <input v-model="email" type="email" id="email" required autofocus
                    class="block w-full px-4 py-2 bg-slate-50 dark:bg-[#111a22] border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:ring-primary focus:border-primary" 
                    placeholder="you@example.com">
            </div>

            <div>
                <label for="password" class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Password</label>
                <input v-model="password" type="password" id="password" required
                    class="block w-full px-4 py-2 bg-slate-50 dark:bg-[#111a22] border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:ring-primary focus:border-primary" 
                    placeholder="••••••••">
            </div>

            <button :disabled="authStore.loading" type="submit" 
                class="w-full py-2.5 rounded-lg bg-primary text-white font-medium hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2">
                <span v-if="authStore.loading" class="material-symbols-outlined animate-spin text-[20px]">progress_activity</span>
                {{ authStore.loading ? 'Logging in...' : 'Log In' }}
            </button>
        </form>

        <div class="mt-6 text-center text-sm text-slate-500">
            Don't have an account? <a href="#" class="text-primary hover:underline">Register</a>
        </div>
    </div>
  </AppLayout>
</template>
