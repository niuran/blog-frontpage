<script setup>
import { ref, onMounted, watch, computed } from 'vue'
import { useRoute } from 'vue-router'
import AppLayout from '@/layouts/AppLayout.vue'
import AppSidebarLeft from '@/components/AppSidebarLeft.vue'
import AppSidebarRight from '@/components/AppSidebarRight.vue'
import PostCard from '@/components/PostCard.vue'
import api from '@/libs/axios'

const route = useRoute()
const posts = ref([])
const loading = ref(true)
const pagination = ref({})
const title = ref('')

const isCategory = computed(() => route.name === 'category')

const fetchPosts = async (page = 1) => {
    loading.value = true
    const slug = route.params.slug
    const type = isCategory.value ? 'category' : 'tag'
    
    // Set title (optimistic, real name might need separate API or included in response)
    // For now we just capitalize slug or show "Archive"
    title.value = isCategory.value 
        ? `Category: ${slug}` 
        : `Tag: #${slug}`

    try {
        const response = await api.get(`/posts?${type}=${slug}&page=${page}`)
        posts.value = response.data.data.data
        pagination.value = {
            current_page: response.data.data.current_page,
            last_page: response.data.data.last_page,
            prev_page_url: response.data.data.prev_page_url,
            next_page_url: response.data.data.next_page_url
        }
    } catch (error) {
        console.error('Error fetching archive:', error)
    } finally {
        loading.value = false
    }
}

onMounted(() => {
    fetchPosts()
})

watch(() => route.params.slug, () => {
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
                <div class="flex items-center gap-4 mb-2">
                    <RouterLink to="/" class="p-2 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors">
                        <span class="material-symbols-outlined text-[20px]">arrow_back</span>
                    </RouterLink>
                    <h1 class="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2 capitalize">
                    <span class="material-symbols-outlined text-primary">
                        {{ isCategory ? 'folder' : 'tag' }}
                    </span>
                    {{ isCategory ? 'Category' : 'Tag' }}: <span class="text-primary">{{ route.params.slug }}</span>
                </h1>
                </div>
                <p class="text-slate-500 dark:text-slate-400">
                    Browsing all articles in {{ isCategory ? 'category' : 'tag' }} "{{ route.params.slug }}"
                </p>
             </div>

             <!-- Feed -->
             <div v-if="loading" class="text-center py-12">
                <span class="material-symbols-outlined animate-spin text-4xl text-primary">progress_activity</span>
             </div>

             <div v-else-if="posts.length === 0" class="text-center py-12 bg-slate-50 dark:bg-[#1e293b] rounded-2xl border border-slate-200 dark:border-slate-800">
                <span class="material-symbols-outlined text-6xl text-slate-300 dark:text-slate-600 mb-4">folder_off</span>
                <h3 class="text-lg font-bold text-slate-900 dark:text-white">No articles found</h3>
                <p class="text-slate-500 dark:text-slate-400 max-w-xs mx-auto mt-2">
                    There are no articles in this {{ isCategory ? 'category' : 'tag' }} yet.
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
