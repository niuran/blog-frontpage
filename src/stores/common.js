import { defineStore } from 'pinia'
import api from '@/libs/axios'

export const useCommonStore = defineStore('common', {
    state: () => ({
        categories: [],
        tags: [],
        timeline: [],
        loading: false,
    }),
    actions: {
        async fetchSharedData() {
            this.loading = true
            try {
                const response = await api.get('/home/shared-data')
                const { categories, tags, timeline } = response.data.data
                this.categories = categories
                this.tags = tags
                this.timeline = timeline
            } catch (error) {
                console.error('Failed to fetch shared data', error)
            } finally {
                this.loading = false
            }
        },
    }
})
