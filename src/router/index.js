import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'

const router = createRouter({
    history: createWebHistory(import.meta.env.BASE_URL),
    routes: [
        {
            path: '/',
            name: 'home',
            component: HomeView
        },
        {
            path: '/login',
            name: 'login',
            component: () => import('../views/auth/LoginView.vue')
        },
        {
            path: '/register',
            name: 'register',
            component: () => import('../views/auth/RegisterView.vue')
        },
        {
            path: '/posts/:slug',
            name: 'post-detail',
            component: () => import('../views/PostDetailView.vue')
        },
        {
            path: '/search',
            name: 'search',
            component: () => import('../views/SearchResultsView.vue')
        },
        {
            path: '/category/:slug',
            name: 'category',
            component: () => import('../views/ArchiveView.vue')
        },
        {
            path: '/tags/:slug',
            name: 'tag',
            component: () => import('../views/ArchiveView.vue')
        },
        {
            path: '/modules/:slug',
            name: 'module',
            component: () => import('../views/ModuleView.vue')
        }
    ],
    scrollBehavior(to, from, savedPosition) {
        if (savedPosition) {
            return savedPosition
        } else {
            return { top: 0 }
        }
    }
})

export default router
