<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { useCommonStore } from '@/stores/common'
import { useAuthStore } from '@/stores/auth'

const commonStore = useCommonStore()
const authStore = useAuthStore()

// If logged in, show logged in user. If not, show a generic welcome or the admin profile from shared data?
// Actually, standard blog behavior is to show the BLOG AUTHOR'S profile on the sidebar, NOT the logged in user's profile.
// The user.blade.php / standard blog layout usually shows the Site Owner.
// But the previous implementation (in common.js) was seemingly fetching the logged in user? 
// No, `common.js` fetched `/user` (logged in) AND `/home/shared-data`.
// The Sidebar in `public.blade.php` usually shows the "Admin/Author" profile?
// Let's check the original code again. `welcome.blade.php`.
// It shows `$admin` if available, or just static.
// For now, let's assume we want to show the SITE OWNER profile here, OR the logged in user if it's a dashboard.
// But since this is a public blog, the Left Sidebar usually introduces the BLOGGER.
// However, the previous implementation I wrote used `commonStore.user` which was the LOGGED IN user.
// If I use `authStore.user`, I am showing the logged in user's profile.
// If not logged in, `authStore.user` is null.
// Let's switch: If logged in, show "Welcome back, User". If not, show "Welcome to DevLog".

const user = computed(() => authStore.user)
const categories = computed(() => commonStore.categories)
const tags = computed(() => commonStore.tags)
</script>

<template>
  <aside class="hidden lg:block w-64 shrink-0 space-y-8">
     <!-- Profile Card -->
    <div class="bg-white dark:bg-[#1e293b] rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-slate-800 text-center">
        <div class="size-24 rounded-full bg-slate-100 dark:bg-slate-700 mx-auto mb-4 overflow-hidden">
             <!-- Avatar Placeholder -->
             <img v-if="user && user.avatar" :src="user.avatar" class="w-full h-full object-cover">
             <div v-else class="w-full h-full flex items-center justify-center text-2xl font-bold text-slate-400">
                {{ user ? user.name.charAt(0).toUpperCase() : 'G' }}
             </div>
        </div>
        <h2 class="text-lg font-bold text-slate-900 dark:text-white mb-1">
            {{ user ? user.name : 'Guest' }}
        </h2>
        <p class="text-sm text-slate-500 dark:text-slate-400 mb-4">
             {{ user ? 'Welcome back to DevLog.' : 'Join the community to interact.' }}
        </p>
        
        <RouterLink v-if="!user" to="/login" class="inline-block px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-full text-sm font-medium hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors">
            Login / Register
        </RouterLink>

        <!-- Social Links (Hardcoded for now) -->
        <div class="flex justify-center gap-3 mt-4">
             <a href="https://github.com/niuran" target="_blank" class="p-2 rounded-full bg-slate-50 dark:bg-slate-800 text-slate-500 hover:text-primary transition-colors">
                <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path fill-rule="evenodd" clip-rule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"></path></svg>
             </a>
             <a href="https://x.com/niuran1993" target="_blank" class="p-2 rounded-full bg-slate-50 dark:bg-slate-800 text-slate-500 hover:text-primary transition-colors">
                <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M8.29 20.251c7.547 0 11.675-6.253 11.675-11.675 0-.178 0-.355-.012-.53A8.348 8.348 0 0022 5.92a8.19 8.19 0 01-2.357.646 4.118 4.118 0 001.804-2.27 8.224 8.224 0 01-2.605.996 4.107 4.107 0 00-6.993 3.743 11.65 11.65 0 01-8.457-4.287 4.106 4.106 0 001.27 5.477A4.072 4.072 0 012.8 9.713v.052a4.105 4.105 0 003.292 4.022 4.095 4.095 0 01-1.853.07 4.108 4.108 0 003.834 2.85A8.233 8.233 0 012 18.407a11.616 11.616 0 006.29 1.84"></path></svg>
             </a>
        </div>
    </div>

    <!-- Categories -->
    <div v-if="categories.length > 0">
        <h3 class="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider mb-4 px-2">
            Categories
        </h3>
        <div class="space-y-1">
            <RouterLink v-for="category in categories" :key="category.id" :to="`/category/${category.slug}`"
               class="flex items-center justify-between px-3 py-2 rounded-lg text-sm text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-[#1e293b] hover:text-primary transition-all">
               <span>{{ category.name }}</span>
               <span class="text-xs px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500">
                  {{ category.posts_count }}
               </span>
            </RouterLink>
        </div>
    </div>

    <!-- Tags -->
    <div v-if="tags.length > 0">
        <h3 class="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider mb-4 px-2">
            Popular Tags
        </h3>
        <div class="flex flex-wrap gap-2 px-2">
            <RouterLink v-for="tag in tags" :key="tag.id" :to="`/tags/${tag.slug}`"
               class="px-3 py-1 rounded-full text-xs font-medium bg-white dark:bg-[#1e293b] text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-primary hover:text-primary transition-colors">
               #{{ tag.name }}
            </RouterLink>
        </div>
    </div>
  </aside>
</template>
