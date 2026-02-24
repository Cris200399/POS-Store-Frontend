import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/LoginView.vue'),
    meta: { guest: true }
  },
  {
    path: '/register',
    name: 'Register',
    component: () => import('@/views/RegisterView.vue'),
    meta: { guest: true }
  },
  {
    path: '/',
    component: () => import('@/components/layout/AppLayout.vue'),
    meta: { requiresAuth: true },
    children: [
      { path: '', redirect: '/dashboard' },
      {
        path: 'dashboard',
        name: 'Dashboard',
        component: () => import('@/views/DashboardView.vue')
      },
      {
        path: 'pos',
        name: 'POS',
        component: () => import('@/views/PosView.vue')
      },
      {
        path: 'products',
        name: 'Products',
        component: () => import('@/views/ProductsView.vue')
      },
      {
        path: 'stock',
        name: 'Stock',
        component: () => import('@/views/StockView.vue')
      },
      {
        path: 'sales',
        name: 'Sales',
        component: () => import('@/views/SalesView.vue')
      },
      {
        path: 'categories',
        name: 'Categories',
        component: () => import('@/views/CategoryView.vue'),
        meta: { roles: ['ADMIN'] }
      },
      {
        path: 'payment-methods',
        name: 'PaymentMethods',
        component: () => import('@/views/PaymentMethodView.vue'),
        meta: { roles: ['ADMIN'] }
      },
      {
        path: 'cash',
        name: 'Cash',
        component: () => import('@/views/CashView.vue'),
        meta: { roles: ['ADMIN'] }
      }
    ]
  },
  { path: '/:pathMatch(.*)*', redirect: '/' }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to, _from, next) => {
  const auth = useAuthStore()
  if (to.meta.requiresAuth && !auth.isAuthenticated) return next({ name: 'Login' })
  if (to.meta.guest && auth.isAuthenticated)          return next({ name: 'Dashboard' })
  if (to.meta.roles && !to.meta.roles.includes(auth.user?.role)) return next({ name: 'Dashboard' })
  next()
})

export default router