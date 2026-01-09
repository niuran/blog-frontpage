import { defineStore } from 'pinia'
import api from '@/libs/axios'

export const useAuthStore = defineStore('auth', {
    state: () => ({
        user: null,
        token: localStorage.getItem('token') || null,
        loading: false,
        error: null,
    }),
    getters: {
        isAuthenticated: (state) => !!state.token,
    },
    actions: {
        async login(credentials) {
            this.loading = true
            this.error = null
            try {
                const response = await api.post('/login', credentials)
                const { user, token } = response.data.data

                this.token = token
                this.user = user
                localStorage.setItem('token', token)

                return true
            } catch (err) {
                this.error = err.response?.data?.message || 'Login failed'
                return false
            } finally {
                this.loading = false
            }
        },

        async register(userData) {
            this.loading = true
            this.error = null
            try {
                const response = await api.post('/register', userData)
                const { user, token } = response.data.data

                this.token = token
                this.user = user
                localStorage.setItem('token', token)

                return true
            } catch (err) {
                this.error = err.response?.data?.message || 'Registration failed'
                return false
            } finally {
                this.loading = false
            }
        },

        async logout() {
            try {
                await api.post('/logout')
            } catch (err) {
                console.error('Logout failed', err)
            } finally {
                this.token = null
                this.user = null
                localStorage.removeItem('token')
            }
        },

        async fetchUser() {
            if (!this.token) return
            try {
                const response = await api.get('/user')
                this.user = response.data
            } catch (err) {
                this.token = null
                this.user = null
                localStorage.removeItem('token')
            }
        }
    }
})
