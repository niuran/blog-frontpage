<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import AppLayout from '@/layouts/AppLayout.vue'

const router = useRouter()
const authStore = useAuthStore()

const name = ref('')
const email = ref('')
const password = ref('')
const passwordConfirmation = ref('')
const error = ref(null)

const handleRegister = async () => {
    error.value = null
    if (password.value !== passwordConfirmation.value) {
        error.value = 'Passwords do not match'
        return
    }

    const success = await authStore.register({
        name: name.value,
        email: email.value,
        password: password.value,
        password_confirmation: passwordConfirmation.value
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
        <h1 class="text-2xl font-bold text-slate-900 dark:text-white mb-6 text-center">Register</h1>
        
        <form @submit.prevent="handleRegister" class="space-y-6">
            <div v-if="error" class="p-4 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-sm rounded-lg">
                {{ error }}
            </div>

            <div>
                <label for="name" class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Name</label>
                <input v-model="name" type="text" id="name" required autofocus
                    class="block w-full px-4 py-2 bg-slate-50 dark:bg-[#111a22] border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:ring-primary focus:border-primary" 
                    placeholder="John Doe">
            </div>

            <div>
                <label for="email" class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Email</label>
                <input v-model="email" type="email" id="email" required
                    class="block w-full px-4 py-2 bg-slate-50 dark:bg-[#111a22] border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:ring-primary focus:border-primary" 
                    placeholder="you@example.com">
            </div>

            <div>
                <label for="password" class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Password</label>
                <input v-model="password" type="password" id="password" required
                    class="block w-full px-4 py-2 bg-slate-50 dark:bg-[#111a22] border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:ring-primary focus:border-primary" 
                    placeholder="••••••••">
            </div>

             <div>
                <label for="password_confirmation" class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Confirm Password</label>
                <input v-model="passwordConfirmation" type="password" id="password_confirmation" required
                    class="block w-full px-4 py-2 bg-slate-50 dark:bg-[#111a22] border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:ring-primary focus:border-primary" 
                    placeholder="••••••••">
            </div>

            <button :disabled="authStore.loading" type="submit" 
                class="w-full py-2.5 rounded-lg bg-primary text-white font-medium hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2">
                <span v-if="authStore.loading" class="material-symbols-outlined animate-spin text-[20px]">progress_activity</span>
                {{ authStore.loading ? 'Creating Account...' : 'Register' }}
            </button>
        </form>

        <div class="mt-6 text-center text-sm text-slate-500">
            Already have an account? <RouterLink to="/login" class="text-primary hover:underline">Log in</RouterLink>
        </div>
    </div>
  </AppLayout>
</template>
