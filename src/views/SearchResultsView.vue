<script setup>
import { ref, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AppLayout from '@/layouts/AppLayout.vue'
import AppSidebarLeft from '@/components/AppSidebarLeft.vue'
import AppSidebarRight from '@/components/AppSidebarRight.vue'
import PostCard from '@/components/PostCard.vue'
import api from '@/libs/axios'

const route = useRoute()
const posts = ref([])
const loading = ref(true)
const pagination = ref({})
const searchQuery = ref('')

const fetchPosts = async (page = 1) => {
    loading.value = true
    searchQuery.value = route.query.q || ''
    
    try {
        const response = await api.get(`/posts?search=${searchQuery.value}&page=${page}`)
        posts.value = response.data.data.data
        pagination.value = {
            current_page: response.data.data.current_page,
            last_page: response.data.data.last_page,
            prev_page_url: response.data.data.prev_page_url,
            next_page_url: response.data.data.next_page_url
        }
    } catch (error) {
        console.error('Error fetching search results:', error)
    } finally {
        loading.value = false
    }
}

onMounted(() => {
    fetchPosts()
})

watch(() => route.query.q, () => {
    fetchPosts()
})
</script>

<template>
  <AppLayout>
    <div class="flex flex-col lg:flex-row gap-8 items-start">
        <!-- Left Sidebar -->
        <AppSidebarLeft />

        <!-- Main Content -->
        <main class="flex-1 w-full min-w-0">
             <!-- Header -->
             <div class="mb-6">
                <h1 class="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-2">
                    <span class="material-symbols-outlined text-primary">search</span>
                    Search Results
                </h1>
                <p class="text-slate-500 dark:text-slate-400">
                    Showing results for "<span class="text-slate-900 dark:text-white font-medium">{{ searchQuery }}</span>"
                </p>
             </div>

             <!-- Feed -->
             <div v-if="loading" class="text-center py-12">
                <span class="material-symbols-outlined animate-spin text-4xl text-primary">progress_activity</span>
             </div>

             <div v-else-if="posts.length === 0" class="text-center py-12 bg-slate-50 dark:bg-[#1e293b] rounded-2xl border border-slate-200 dark:border-slate-800">
                <span class="material-symbols-outlined text-6xl text-slate-300 dark:text-slate-600 mb-4">search_off</span>
                <h3 class="text-lg font-bold text-slate-900 dark:text-white">No results found</h3>
                <p class="text-slate-500 dark:text-slate-400 max-w-xs mx-auto mt-2">
                    We couldn't find any articles matching your search query. Try different keywords.
                </p>
             </div>

             <div v-else class="space-y-6">
                <div class="grid gap-6 sm:grid-cols-1">
                    <PostCard v-for="post in posts" :key="post.id" :post="post" />
                </div>
             </div>
             
             <!-- Pagination -->
             <div v-if="pagination.last_page > 1" class="mt-8 flex justify-center gap-2">
                 <button @click="fetchPosts(pagination.current_page - 1)" :disabled="!pagination.prev_page_url" class="px-4 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg disabled:opacity-50">
                    Previous
                 </button>
                 <span class="px-4 py-2 text-slate-500">{{ pagination.current_page }} / {{ pagination.last_page }}</span>
                 <button @click="fetchPosts(pagination.current_page + 1)" :disabled="!pagination.next_page_url" class="px-4 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg disabled:opacity-50">
                    Next
                 </button>
             </div>
        </main>

        <!-- Right Sidebar -->
        <AppSidebarRight />
    </div>
  </AppLayout>
</template>
