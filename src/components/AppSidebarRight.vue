<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { useCommonStore } from '@/stores/common'

const commonStore = useCommonStore()
const timeline = computed(() => commonStore.timeline)
</script>

<template>
  <aside class="hidden xl:block w-64 shrink-0 space-y-8">
     <div class="sticky top-24">
        <h3 class="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider mb-4 px-2">
            Timeline
        </h3>
        <div class="space-y-6 px-2 border-l border-slate-200 dark:border-slate-800 ml-2">
            <div v-for="(months, year) in timeline" :key="year" class="relative pl-6">
                <!-- Year Dot -->
                <div class="absolute -left-[5px] top-1.5 size-2.5 rounded-full border-2 border-white dark:border-[#111a22] bg-slate-300 dark:bg-slate-600"></div>
                <h4 class="text-sm font-bold text-slate-900 dark:text-white mb-2">{{ year }}</h4>
                <div class="space-y-2">
                     <div v-for="(posts, month) in months" :key="month">
                         <!-- Month Link (Placeholder route) -->
                        <span class="block text-xs font-semibold text-slate-500 mb-1">{{ month }}</span>
                        <div class="space-y-1">
                             <RouterLink v-for="post in posts" :key="post.id" :to="{ name: 'post-detail', params: { slug: post.slug } }"
                                class="block text-sm text-slate-600 dark:text-slate-400 hover:text-primary line-clamp-1 transition-colors">
                                {{ post.title }}
                             </RouterLink>
                        </div>
                     </div>
                </div>
            </div>
        </div>
     </div>
  </aside>
</template>
