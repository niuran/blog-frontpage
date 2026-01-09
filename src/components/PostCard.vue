<script setup>
import { RouterLink } from 'vue-router'

defineProps({
  post: {
    type: Object,
    required: true
  }
})

const formatDate = (dateString) => {
    if (!dateString) return 'Pending'
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}
</script>

<template>
  <div class="group relative flex flex-col bg-white dark:bg-[#1e293b] rounded-2xl shadow-sm hover:shadow-md transition-all duration-300 border border-slate-200 dark:border-slate-800 overflow-hidden h-full hover:-translate-y-1">
    <!-- Cover Image -->
    <div class="relative h-48 w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
        <img v-if="post.cover_image" :src="post.cover_image" :alt="post.title" class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105">
        <div v-else class="w-full h-full flex items-center justify-center text-slate-400">
            <span class="material-symbols-outlined text-[48px]">image</span>
        </div>
        
        <!-- Category Badge -->
        <div v-if="post.category" class="absolute top-4 left-4">
            <RouterLink 
                :to="{ name: 'category', params: { slug: post.category.slug } }"
                class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-white/90 dark:bg-slate-900/90 text-slate-800 dark:text-slate-200 backdrop-blur-sm shadow-sm border border-slate-200 dark:border-slate-700 hover:text-primary transition-colors"
            >
                {{ post.category.name }}
            </RouterLink>
        </div>
    </div>

    <!-- Content -->
    <div class="flex-1 p-5 flex flex-col">
        <!-- Meta -->
        <div class="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-3">
            <time :dayscatitme="post.published_at">{{ formatDate(post.published_at) }}</time>
            <span>•</span>
            <div class="flex items-center gap-1">
                <span>{{ post.views }} views</span>
            </div>
        </div>

        <!-- Title -->
        <h3 class="text-lg font-bold text-slate-900 dark:text-white mb-2 line-clamp-2 leading-tight group-hover:text-primary transition-colors">
            <RouterLink :to="{ name: 'post-detail', params: { slug: post.slug } }">
                {{ post.title }}
            </RouterLink>
        </h3>

        <!-- Excerpt -->
        <p class="text-sm text-slate-600 dark:text-slate-300 line-clamp-3 mb-4 flex-1">
            {{ post.excerpt }}
        </p>

        <!-- Footer -->
        <div class="pt-4 mt-auto border-t border-slate-100 dark:border-slate-700/50 flex items-center justify-between">
             <!-- Author -->
            <div class="flex items-center gap-2">
                <div class="size-6 rounded-full bg-slate-100 dark:bg-slate-700 overflow-hidden flex-shrink-0">
                     <img v-if="post.user && post.user.avatar" :src="post.user.avatar" class="w-full h-full object-cover">
                     <div v-else class="w-full h-full flex items-center justify-center text-xs font-bold text-slate-400">
                        {{ post.user ? post.user.name.charAt(0).toUpperCase() : 'A' }}
                     </div>
                </div>
                <span class="text-xs font-medium text-slate-700 dark:text-slate-300">
                    {{ post.user ? post.user.name : 'Unknown' }}
                </span>
            </div>

            <!-- Stats -->
            <div class="flex items-center gap-3 text-slate-400">
                 <div class="flex items-center gap-1 text-xs">
                    <span class="material-symbols-outlined text-[14px]">favorite</span>
                    <span>{{ post.likes_count || 0 }}</span>
                 </div>
                 <div class="flex items-center gap-1 text-xs">
                    <span class="material-symbols-outlined text-[14px]">bookmark</span>
                    <span>{{ post.favorites_count || 0 }}</span>
                 </div>
            </div>
        </div>
    </div>
  </div>
</template>
