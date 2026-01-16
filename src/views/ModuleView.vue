<script setup>
import { ref, onMounted, onUnmounted, watch, computed } from 'vue'
import { useRoute } from 'vue-router'
import AppLayout from '@/layouts/AppLayout.vue'
import PostCard from '@/components/PostCard.vue'
import api from '@/libs/axios'

const route = useRoute()

// State
const module = ref(null)
const categories = ref([])
const tags = ref([])
const posts = ref([])
const timeline = ref({})
const loading = ref(true)
const loadingMore = ref(false)
const hasMore = ref(true)
const currentPage = ref(1)
const showTimeline = ref(false)

// Active filters
const activeCategory = ref(null)
const activeTag = ref(null)

// Fetch module data
const fetchModule = async (page = 1, append = false) => {
    if (page === 1) loading.value = true
    else loadingMore.value = true
    
    try {
        const params = { page }
        if (activeCategory.value) params.category = activeCategory.value
        if (activeTag.value) params.tag = activeTag.value
        
        const response = await api.get(`/modules/${route.params.slug}`, { params })
        const data = response.data.data
        
        module.value = data.module
        categories.value = data.categories
        tags.value = data.tags
        timeline.value = data.timeline
        
        if (append) {
            posts.value = [...posts.value, ...data.posts.data]
        } else {
            posts.value = data.posts.data
        }
        
        hasMore.value = !!data.posts.next_page_url
        currentPage.value = data.posts.current_page
        
        document.title = `${module.value.name} - DevLog`
    } catch (error) {
        console.error('Error fetching module:', error)
    } finally {
        loading.value = false
        loadingMore.value = false
    }
}

// Infinite scroll observer
const loadMoreRef = ref(null)
let observer = null

const setupObserver = () => {
    if (observer) observer.disconnect()
    
    observer = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting && hasMore.value && !loadingMore.value) {
            fetchModule(currentPage.value + 1, true)
        }
    }, { threshold: 0.1 })
    
    if (loadMoreRef.value) {
        observer.observe(loadMoreRef.value)
    }
}

// Filter handlers
const filterByCategory = (slug) => {
    activeCategory.value = activeCategory.value === slug ? null : slug
    activeTag.value = null
    fetchModule(1)
}

const filterByTag = (slug) => {
    activeTag.value = activeTag.value === slug ? null : slug
    activeCategory.value = null
    fetchModule(1)
}

const clearFilters = () => {
    activeCategory.value = null
    activeTag.value = null
    fetchModule(1)
}

// Watch route changes
watch(() => route.params.slug, () => {
    if (route.params.slug) {
        activeCategory.value = null
        activeTag.value = null
        fetchModule(1)
    }
})

onMounted(() => {
    fetchModule(1)
    setupObserver()
})

onUnmounted(() => {
    if (observer) observer.disconnect()
})

// Format timeline month
const formatMonth = (month) => month
</script>

<template>
  <AppLayout>
    <div v-if="loading" class="flex justify-center py-20">
         <span class="material-symbols-outlined animate-spin text-4xl text-primary">progress_activity</span>
    </div>

    <div v-else-if="module" class="relative">
        <!-- Top Navigation Bar: Categories & Tags -->
        <div class="mb-6 space-y-3">
            <!-- Categories Row -->
            <div class="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-hide">
                <span class="text-xs font-medium text-slate-500 dark:text-slate-400 shrink-0">Categories:</span>
                <button 
                    v-for="cat in categories" 
                    :key="cat.id"
                    @click="filterByCategory(cat.slug)"
                    :class="[
                        'shrink-0 px-3 py-1.5 rounded-full text-sm font-medium transition-all border',
                        activeCategory === cat.slug 
                            ? 'bg-primary text-white border-primary' 
                            : 'bg-white dark:bg-[#1e293b] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-primary hover:text-primary'
                    ]"
                >
                    {{ cat.name }}
                </button>
            </div>
            
            <!-- Tags Row -->
            <div class="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-hide">
                <span class="text-xs font-medium text-slate-500 dark:text-slate-400 shrink-0">Tags:</span>
                <button 
                    v-for="tag in tags" 
                    :key="tag.id"
                    @click="filterByTag(tag.slug)"
                    :class="[
                        'shrink-0 px-3 py-1.5 rounded-full text-sm font-medium transition-all border',
                        activeTag === tag.slug 
                            ? 'bg-primary text-white border-primary' 
                            : 'bg-white dark:bg-[#1e293b] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-primary hover:text-primary'
                    ]"
                >
                    #{{ tag.name }}
                </button>
            </div>

            <!-- Active Filter Indicator -->
            <div v-if="activeCategory || activeTag" class="flex items-center gap-2">
                <span class="text-sm text-slate-500">Filtering by:</span>
                <span class="px-2 py-1 bg-primary/10 text-primary text-sm rounded">
                    {{ activeCategory ? categories.find(c => c.slug === activeCategory)?.name : '' }}
                    {{ activeTag ? '#' + tags.find(t => t.slug === activeTag)?.name : '' }}
                </span>
                <button @click="clearFilters" class="text-sm text-slate-400 hover:text-red-500">
                    <span class="material-symbols-outlined text-[16px]">close</span>
                </button>
            </div>
        </div>

        <!-- Main Content: Masonry Grid -->
        <div class="columns-1 sm:columns-2 md:columns-3 lg:columns-4 xl:columns-5 gap-4 space-y-4">
            <div v-for="post in posts" :key="post.id" class="break-inside-avoid">
                <PostCard :post="post" />
            </div>
        </div>

        <!-- Load More Trigger -->
        <div ref="loadMoreRef" class="py-8 flex justify-center">
            <span v-if="loadingMore" class="material-symbols-outlined animate-spin text-2xl text-primary">progress_activity</span>
            <span v-else-if="!hasMore && posts.length > 0" class="text-sm text-slate-400">No more posts</span>
        </div>

        <!-- Empty State -->
        <div v-if="!loading && posts.length === 0" class="text-center py-20">
            <span class="material-symbols-outlined text-6xl text-slate-300 dark:text-slate-600 mb-4">article</span>
            <p class="text-slate-500 dark:text-slate-400">No posts found in this module</p>
        </div>

        <!-- Timeline Toggle Button (Fixed Right) -->
        <button 
            @click="showTimeline = !showTimeline"
            class="fixed right-4 top-1/2 -translate-y-1/2 z-40 size-12 flex items-center justify-center rounded-full bg-white dark:bg-[#1e293b] shadow-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-primary hover:border-primary transition-all"
        >
            <span class="material-symbols-outlined">{{ showTimeline ? 'close' : 'timeline' }}</span>
        </button>

        <!-- Timeline Drawer -->
        <Transition name="slide">
            <aside 
                v-if="showTimeline"
                class="fixed right-0 top-0 h-full w-80 bg-white dark:bg-[#1e293b] shadow-2xl border-l border-slate-200 dark:border-slate-700 z-50 overflow-y-auto p-6"
            >
                <div class="flex items-center justify-between mb-6">
                    <h3 class="text-lg font-bold text-slate-900 dark:text-white">Timeline</h3>
                    <button @click="showTimeline = false" class="text-slate-400 hover:text-slate-600">
                        <span class="material-symbols-outlined">close</span>
                    </button>
                </div>
                
                <div v-for="(months, year) in timeline" :key="year" class="mb-6">
                    <h4 class="text-sm font-bold text-slate-700 dark:text-slate-300 mb-3 sticky top-0 bg-white dark:bg-[#1e293b] py-1">{{ year }}</h4>
                    <div v-for="(postsList, month) in months" :key="month" class="mb-4">
                        <h5 class="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">{{ month }}</h5>
                        <ul class="space-y-2 pl-3 border-l-2 border-slate-200 dark:border-slate-700">
                            <li v-for="post in postsList" :key="post.id">
                                <RouterLink 
                                    :to="{ name: 'post-detail', params: { slug: post.slug } }"
                                    class="text-sm text-slate-600 dark:text-slate-300 hover:text-primary line-clamp-1"
                                >
                                    {{ post.title }}
                                </RouterLink>
                            </li>
                        </ul>
                    </div>
                </div>
            </aside>
        </Transition>

        <!-- Backdrop -->
        <Transition name="fade">
            <div 
                v-if="showTimeline" 
                @click="showTimeline = false"
                class="fixed inset-0 bg-black/20 z-40"
            ></div>
        </Transition>
    </div>
  </AppLayout>
</template>

<style scoped>
.scrollbar-hide::-webkit-scrollbar {
    display: none;
}
.scrollbar-hide {
    -ms-overflow-style: none;
    scrollbar-width: none;
}

.slide-enter-active,
.slide-leave-active {
    transition: transform 0.3s ease;
}
.slide-enter-from,
.slide-leave-to {
    transform: translateX(100%);
}

.fade-enter-active,
.fade-leave-active {
    transition: opacity 0.3s ease;
}
.fade-enter-from,
.fade-leave-to {
    opacity: 0;
}
</style>
