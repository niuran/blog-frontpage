<script setup>
import { ref, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AppLayout from '@/layouts/AppLayout.vue'
import CommentsSection from '@/components/CommentsSection.vue'
import api from '@/libs/axios'
import { useAuthStore } from '@/stores/auth'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()
const post = ref(null)
const loading = ref(true)

// Interaction Logic
const toggleLike = async () => {
    if (!authStore.isAuthenticated) return router.push('/login')
    try {
        const response = await api.post(`/posts/${post.value.slug}/like`)
        post.value.is_liked = response.data.data.liked
        post.value.likes_count = response.data.data.likes_count
    } catch (e) {
        console.error(e)
    }
}

const toggleFavorite = async () => {
    if (!authStore.isAuthenticated) return router.push('/login')
    try {
        const response = await api.post(`/posts/${post.value.slug}/favorite`)
        post.value.is_favorited = response.data.data.favorited
    } catch (e) {
        console.error(e)
    }
}


const fetchPost = async () => {
    loading.value = true
    try {
        const response = await api.get(`/posts/${route.params.slug}`)
        post.value = response.data.data
        document.title = `${post.value.title} - DevLog`
    } catch (error) {
        console.error('Error fetching post:', error)
    } finally {
        loading.value = false
    }
}

onMounted(() => {
    fetchPost()
})

watch(() => route.params.slug, () => {
    if (route.params.slug) fetchPost()
})

const formatDate = (dateString) => {
    if (!dateString) return 'Pending'
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
}
</script>

<template>
  <AppLayout>
    <div v-if="loading" class="flex justify-center py-20">
         <span class="material-symbols-outlined animate-spin text-4xl text-primary">progress_activity</span>
    </div>

    <div v-else-if="post" class="relative max-w-4xl mx-auto">
        <div class="flex gap-8 relative">
            <!-- Left Sticky Sidebar (Desktop Actions) -->
            <aside class="hidden lg:flex flex-col gap-4 sticky top-24 h-fit shrink-0 w-12 items-center">
                 <button @click="toggleLike" class="size-10 flex items-center justify-center rounded-full bg-white dark:bg-[#1e293b] border border-slate-200 dark:border-slate-800 text-slate-400 hover:text-pink-500 hover:border-pink-200 transition-all group relative">
                    <span class="material-symbols-outlined text-[24px]" :class="{'filled text-pink-500': post.is_liked}">favorite</span>
                    <span v-if="post.likes_count > 0" class="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-pink-500 px-1 text-[10px] font-bold text-white">
                        {{ post.likes_count }}
                    </span>
                 </button>
                 <button @click="toggleFavorite" class="size-10 flex items-center justify-center rounded-full bg-white dark:bg-[#1e293b] border border-slate-200 dark:border-slate-800 text-slate-400 hover:text-yellow-500 hover:border-yellow-200 transition-all group relative">
                    <span class="material-symbols-outlined text-[24px]" :class="{'filled text-yellow-500': post.is_favorited}">bookmark</span>
                 </button>
                 <a href="#comments" class="size-10 flex items-center justify-center rounded-full bg-white dark:bg-[#1e293b] border border-slate-200 dark:border-slate-800 text-slate-400 hover:text-blue-500 hover:border-blue-200 transition-all group relative">
                    <span class="material-symbols-outlined text-[24px]">mode_comment</span>
                    <span v-if="post.comments_count > 0" class="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-blue-500 px-1 text-[10px] font-bold text-white">
                        {{ post.comments_count }}
                    </span>
                 </a>
            </aside>

            <!-- Main Article Content -->
            <article class="flex-1 min-w-0">
                <!-- Header -->
                <header class="mb-8">
                     <!-- Back Button (Inside Header) -->
                    <div class="mb-4">
                        <RouterLink to="/" class="inline-flex items-center justify-center p-2 rounded-full bg-white dark:bg-[#1e293b] text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 hover:text-primary transition-colors border border-slate-200 dark:border-slate-800">
                            <span class="material-symbols-outlined text-[20px]">arrow_back</span>
                        </RouterLink>
                    </div>

                     <!-- Meta -->
                    <div class="flex items-center gap-3 text-sm text-slate-500 dark:text-slate-400 mb-4">
                        <span v-if="post.category" class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary/10 text-primary">
                            {{ post.category.name }}
                        </span>
                        <span>•</span>
                        <time>{{ formatDate(post.published_at) }}</time>
                        <span>•</span>
                        <span>{{ post.views }} views</span>
                    </div>

                    <h1 class="text-3xl md:text-4xl font-bold text-slate-900 dark:text-white leading-tight mb-6">
                        {{ post.title }}
                    </h1>

                    <!-- Author -->
                    <div class="flex items-center gap-3">
                        <div class="size-10 rounded-full bg-slate-100 dark:bg-slate-700 overflow-hidden">
                             <img v-if="post.user && post.user.avatar" :src="post.user.avatar" class="w-full h-full object-cover">
                        </div>
                        <div>
                            <div class="font-medium text-slate-900 dark:text-white">{{ post.user.name }}</div>
                            <div class="text-xs text-slate-500">Author</div>
                        </div>
                    </div>
                </header>

                <!-- Cover Image -->
                <figure v-if="post.cover_image" class="mb-10 rounded-2xl overflow-hidden shadow-sm aspect-video">
                    <img :src="post.cover_image" :alt="post.title" class="w-full h-full object-cover">
                </figure>

                <!-- Content -->
                <div class="prose prose-slate dark:prose-invert max-w-none prose-lg prose-headings:font-display prose-a:text-primary prose-img:rounded-xl mb-10"
                     v-html="post.content_html">
                </div>

                <!-- Tags -->
                <div v-if="post.tags && post.tags.length" class="flex flex-wrap gap-2 mb-10 pt-6 border-t border-slate-100 dark:border-slate-800">
                    <RouterLink v-for="tag in post.tags" :key="tag.id" :to="`/tags/${tag.slug}`"
                        class="px-3 py-1 rounded-full text-sm bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors">
                        #{{ tag.name }}
                    </RouterLink>
                </div>

                <!-- Comments -->
                <CommentsSection :post-slug="post.slug" />
            </article>
        </div>
    </div>

    <!-- Mobile Sticky Bottom Bar -->
     <div class="lg:hidden fixed bottom-0 left-0 right-0 p-4 bg-white/90 dark:bg-[#111a22]/90 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 z-40 flex items-center justify-around">
          <button @click="toggleLike" class="flex flex-col items-center gap-1 text-slate-500 hover:text-primary">
             <span class="material-symbols-outlined" :class="{'filled text-pink-500': post?.is_liked}">favorite</span>
             <span class="text-[10px]">{{ post?.likes_count || 0 }}</span>
          </button>
          <button @click="toggleFavorite" class="flex flex-col items-center gap-1 text-slate-500 hover:text-primary">
             <span class="material-symbols-outlined" :class="{'filled text-yellow-500': post?.is_favorited}">bookmark</span>
          </button>
          <a href="#comments" class="flex flex-col items-center gap-1 text-slate-500 hover:text-primary">
             <span class="material-symbols-outlined">mode_comment</span>
             <span class="text-[10px]">{{ post?.comments_count || 0 }}</span>
          </a>
         <button class="flex flex-col items-center gap-1 text-slate-500 hover:text-primary">
            <span class="material-symbols-outlined">share</span>
         </button>
    </div>
  </AppLayout>
</template>
