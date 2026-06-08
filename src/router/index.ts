import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'landing',
    component: () => import('@/pages/LandingPage.vue'),
    meta: { public: true },
  },
  {
    path: '/lists',
    name: 'browse',
    component: () => import('@/pages/BrowsePage.vue'),
  },
  {
    path: '/lists/:slug',
    name: 'list-detail',
    component: () => import('@/pages/ListDetailPage.vue'),
    props: true,
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: () => import('@/pages/NotFoundPage.vue'),
    meta: { public: true },
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior() {
    return { top: 0 }
  },
})

router.beforeEach(async (to) => {
  const auth = useAuthStore()
  // Wait for the initial (silent) auth attempt to settle before deciding.
  await auth.ensureReady()

  if (to.meta.public) {
    // Signed-in users hitting the landing page go straight to the app.
    if (to.name === 'landing' && auth.isAuthenticated) {
      return { name: 'browse' }
    }
    return true
  }

  if (!auth.isAuthenticated) {
    return { name: 'landing' }
  }
  return true
})

export default router
