<script setup>
import { ref, onMounted, computed } from 'vue'
import { useAuthStore } from '@/stores/auth'
import api from '@/libs/axios'

const props = defineProps({
    postSlug: {
        type: String,
        required: true
    }
})

const authStore = useAuthStore()
const comments = ref([])
const loading = ref(false)
const submitting = ref(false)
const newComment = ref('')
const message = ref(null)

const user = computed(() => authStore.user)
const isAuthenticated = computed(() => authStore.isAuthenticated)

const fetchComments = async () => {
    loading.value = true
    try {
        const response = await api.get(`/posts/${props.postSlug}/comments`)
        comments.value = response.data.data.data // Pagination Wrapped
    } catch (error) {
        console.error('Failed to fetch comments', error)
    } finally {
        loading.value = false
    }
}

const submitComment = async () => {
    if (!newComment.value.trim()) return

    submitting.value = true
    message.value = null
    try {
        await api.post(`/posts/${props.postSlug}/comments`, {
            content: newComment.value
        })
        message.value = { type: 'success', text: 'Comment submitted for approval.' }
        newComment.value = ''
        // reload comments? Maybe not immediately if it requires approval.
    } catch (error) {
        message.value = { type: 'error', text: error.response?.data?.message || 'Failed to submit comment.' }
    } finally {
        submitting.value = false
    }
}

const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
        month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit'
    })
}

onMounted(() => {
    fetchComments()
})
</script>

<template>
  <div id="comments" class="pt-10 border-t border-slate-200 dark:border-slate-800">
    <h3 class="text-xl font-bold text-slate-900 dark:text-white mb-8 flex items-center gap-2">
        Comments
        <span class="text-sm font-normal text-slate-500">({{ comments.length }})</span>
    </h3>

    <!-- Comment Form -->
    <div v-if="isAuthenticated" class="mb-10 bg-slate-50 dark:bg-[#1e293b] p-6 rounded-2xl">
        <div class="flex items-start gap-4">
             <div class="size-10 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden shrink-0">
                 <img v-if="user.avatar" :src="user.avatar" class="w-full h-full object-cover">
                 <div v-else class="w-full h-full flex items-center justify-center font-bold text-slate-500">
                    {{ user.name.charAt(0).toUpperCase() }}
                 </div>
             </div>
             <div class="flex-1">
                 <textarea v-model="newComment" rows="3" 
                    class="w-full bg-white dark:bg-[#111a22] border border-slate-200 dark:border-slate-700 rounded-xl p-4 text-slate-900 dark:text-white focus:ring-primary focus:border-primary resize-none"
                    placeholder="Share your thoughts..."></textarea>
                 
                 <div v-if="message" :class="{'text-green-600': message.type === 'success', 'text-red-600': message.type === 'error'}" class="mt-2 text-sm">
                    {{ message.text }}
                 </div>

                 <div class="mt-3 flex justify-end">
                     <button @click="submitComment" :disabled="submitting || !newComment.trim()"
                        class="px-5 py-2 bg-primary text-white rounded-lg font-medium hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors">
                        {{ submitting ? 'Submitting...' : 'Post Comment' }}
                     </button>
                 </div>
             </div>
        </div>
    </div>
    <div v-else class="mb-10 p-8 text-center bg-slate-50 dark:bg-[#1e293b] rounded-2xl">
        <p class="text-slate-600 dark:text-slate-400 mb-4">Log in to join the conversation.</p>
        <RouterLink to="/login" class="inline-block px-6 py-2 bg-primary text-white rounded-lg font-medium hover:bg-primary/90 transition-colors">
            Log In or Register
        </RouterLink>
    </div>

    <!-- Comments List -->
    <div class="space-y-8">
        <div v-if="loading" class="text-center py-8 text-slate-500">Loading comments...</div>
        <div v-else-if="comments.length === 0" class="text-center py-8 text-slate-500 italic">
            No comments yet. Be the first to share your thoughts!
        </div>
        
        <div v-for="comment in comments" :key="comment.id" class="flex gap-4">
             <div class="size-10 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden shrink-0">
                 <img v-if="comment.user && comment.user.avatar" :src="comment.user.avatar" class="w-full h-full object-cover">
                 <div v-else class="w-full h-full flex items-center justify-center font-bold text-slate-500">
                    {{ comment.user ? comment.user.name.charAt(0).toUpperCase() : 'U' }}
                 </div>
             </div>
             <div class="flex-1 space-y-2">
                 <div class="flex items-center justify-between">
                     <h4 class="font-bold text-slate-900 dark:text-white">{{ comment.user ? comment.user.name : 'Unknown' }}</h4>
                     <time class="text-xs text-slate-500">{{ formatDate(comment.created_at) }}</time>
                 </div>
                 <div class="text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">
                    {{ comment.content }}
                 </div>
             </div>
        </div>
    </div>
  </div>
</template>
