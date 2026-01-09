<script setup>
import { onMounted } from 'vue'
import { useCommonStore } from '@/stores/common'
import { useAuthStore } from '@/stores/auth'
import Header from '@/components/layouts/Header.vue'
import Footer from '@/components/layouts/Footer.vue'

const commonStore = useCommonStore()
const authStore = useAuthStore()

onMounted(() => {
    commonStore.fetchSharedData()
    authStore.fetchUser()
})
</script>

<template>
  <div class="min-h-screen bg-background-light dark:bg-background-dark text-slate-900 dark:text-slate-100 font-display flex flex-col">
    <Header />

    <main class="flex-grow w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <slot />
    </main>

    <Footer />
  </div>
</template>
