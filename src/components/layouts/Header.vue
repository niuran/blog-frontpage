<script setup>
import { ref, onMounted } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const authStore = useAuthStore()
const router = useRouter()
const isDark = ref(localStorage.theme === 'dark' || (!('theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches))

const toggleTheme = () => {
  isDark.value = !isDark.value
  updateTheme()
}

const updateTheme = () => {
    if (isDark.value) {
        document.documentElement.classList.add('dark')
        localStorage.theme = 'dark'
    } else {
        document.documentElement.classList.remove('dark')
        localStorage.theme = 'light'
    }
}

const openLang = ref(false)
const openUserMenu = ref(false)

const handleLogout = async () => {
    await authStore.logout()
    router.push('/login')
}

// Initial Theme Check
onMounted(() => {
    updateTheme()
})

const searchQuery = ref('')
const handleSearch = () => {
    if (!searchQuery.value.trim()) return
    router.push({ path: '/search', query: { q: searchQuery.value } })
}
</script>

<template>
  <header class="sticky top-0 z-50 w-full border-b border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-[#111a22]/90 backdrop-blur-sm">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="flex items-center justify-between h-16">
        <!-- Logo & Nav -->
        <div class="flex items-center gap-8">
          <RouterLink to="/" class="flex items-center gap-3 text-slate-900 dark:text-white group">
            <div class="size-8 rounded bg-primary flex items-center justify-center text-white">
              <span class="material-symbols-outlined text-[20px]">terminal</span>
            </div>
            <h1 class="text-lg font-bold tracking-tight">DevLog</h1>
          </RouterLink>

          <nav class="hidden md:flex items-center gap-6">
             <!-- Hardcoded Tools Link for now -->
            <a href="/tools" class="text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-primary dark:hover:text-primary transition-colors">
              Tools
            </a>
          </nav>
        </div>

         <!-- Right Actions -->
        <div class="flex items-center gap-4">
            <!-- Search -->
            <div class="hidden sm:flex items-center relative group">
                <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <span class="material-symbols-outlined text-[20px]">search</span>
                </div>
                <input 
                    v-model="searchQuery" 
                    @keydown.enter="handleSearch"
                    class="block w-full pl-10 pr-3 py-1.5 border border-slate-200 dark:border-slate-700 rounded-lg leading-5 bg-slate-50 dark:bg-[#243647] text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary sm:text-sm transition-all w-48 lg:w-64" 
                    placeholder="Search articles..." 
                    type="text" 
                />
            </div>

            <!-- Language Switcher -->
            <div class="relative">
                <button @click="openLang = !openLang" class="p-1 rounded-full text-slate-400 hover:text-primary focus:outline-none transition-colors">
                    <span class="text-xs font-bold uppercase">EN</span>
                </button>
                 <!-- Dropdown (simplified) -->
                 <div v-if="openLang" class="absolute right-0 mt-2 w-24 bg-white dark:bg-[#1e293b] rounded-md shadow-lg py-1 z-50 border border-slate-200 dark:border-slate-700">
                     <a href="#" class="block px-4 py-2 text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700">English</a>
                     <a href="#" class="block px-4 py-2 text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700">中文</a>
                 </div>
            </div>

             <!-- Theme Switcher -->
            <button @click="toggleTheme" class="p-1 rounded-full text-slate-400 hover:text-primary focus:outline-none transition-colors">
                 <span v-if="!isDark" class="material-symbols-outlined text-[20px]">light_mode</span>
                 <span v-else class="material-symbols-outlined text-[20px]">dark_mode</span>
            </button>
            
            <!-- Auth Login (Link to Backend) -->
            <div v-if="authStore.isAuthenticated && authStore.user" class="relative">
                <button @click="openUserMenu = !openUserMenu" class="flex items-center gap-2 focus:outline-none">
                    <img v-if="authStore.user.avatar" :src="authStore.user.avatar" class="size-8 rounded-full object-cover border border-slate-200 dark:border-slate-700">
                    <div v-else class="size-8 rounded-full bg-slate-100 dark:bg-slate-700 flex items-center justify-center text-sm font-bold text-slate-500">
                        {{ authStore.user.name.charAt(0).toUpperCase() }}
                    </div>
                </button>
                
                <div v-if="openUserMenu" class="absolute right-0 mt-2 w-48 bg-white dark:bg-[#1e293b] rounded-md shadow-lg py-1 z-50 border border-slate-200 dark:border-slate-700">
                    <div class="px-4 py-2 border-b border-slate-100 dark:border-slate-700">
                        <p class="text-sm font-bold text-slate-900 dark:text-white">{{ authStore.user.name }}</p>
                        <p class="text-xs text-slate-500 truncate">{{ authStore.user.email }}</p>
                    </div>
                     <button @click="handleLogout" class="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors">
                        Log Out
                     </button>
                </div>
            </div>
            <RouterLink v-else to="/login" class="flex items-center justify-center px-4 py-1.5 border border-transparent text-sm font-medium rounded-lg text-white bg-primary hover:bg-primary/90 focus:outline-none transition-colors">
                Login
            </RouterLink>
        </div>
      </div>
    </div>
  </header>
</template>
