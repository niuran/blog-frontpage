<script setup>
import { ref, onMounted } from 'vue'
import AppLayout from '@/layouts/AppLayout.vue'
import AppSidebarLeft from '@/components/AppSidebarLeft.vue'
import AppSidebarRight from '@/components/AppSidebarRight.vue'
import PostCard from '@/components/PostCard.vue'
import api from '@/libs/axios'

const posts = ref([])
const loading = ref(true)
const pagination = ref({})

const fetchPosts = async (page = 1) => {
    loading.value = true
    try {
        const response = await api.get(`/posts?page=${page}`)
        posts.value = response.data.data.data // Laravel pagination structure
        pagination.value = {
            current_page: response.data.data.current_page,
            last_page: response.data.data.last_page,
            prev_page_url: response.data.data.prev_page_url,
            next_page_url: response.data.data.next_page_url
        }
    } catch (error) {
        console.error('Error fetching posts:', error)
    } finally {
        loading.value = false
    }
}

onMounted(() => {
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
             <div class="mb-6 flex items-center justify-between">
                <h1 class="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <span class="material-symbols-outlined text-primary">rss_feed</span>
                    Latest Articles
                </h1>
             </div>

             <!-- Feed -->
             <div v-if="loading" class="text-center py-12">
                <span class="material-symbols-outlined animate-spin text-4xl text-primary">progress_activity</span>
             </div>

             <div v-else class="space-y-6">
                <!-- Grid for desktop, stack for mobile (responsive consistency) -->
                <!-- The design was 1 column of vertical cards -->
                <div class="grid gap-6 sm:grid-cols-1">
                    <PostCard v-for="post in posts" :key="post.id" :post="post" />
                </div>
             </div>
             
             <!-- Pagination Placeholder -->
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
