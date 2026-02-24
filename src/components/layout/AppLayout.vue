<template>
  <div class="flex h-screen bg-surface-50 overflow-hidden">
    <aside class="w-64 bg-white border-r border-surface-100 flex flex-col shrink-0 shadow-sm">
      <!-- Logo -->
      <div class="h-16 flex items-center px-5 border-b border-surface-100">
        <div class="flex items-center gap-2.5">
          <div class="w-8 h-8 bg-brand-600 rounded-lg flex items-center justify-center">
            <i class="pi pi-shop text-white text-sm"></i>
          </div>
          <span class="font-display font-bold text-surface-900 text-lg tracking-tight">POS Store</span>
        </div>
      </div>

      <!-- Nav -->
      <nav class="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        <p class="text-xs font-semibold text-surface-400 uppercase tracking-widest px-3 mb-2">Principal</p>

        <RouterLink to="/dashboard" class="nav-link" :class="{ active: route.name === 'Dashboard' }">
          <i class="pi pi-home text-base"></i><span>Dashboard</span>
        </RouterLink>
        <RouterLink to="/pos" class="nav-link" :class="{ active: route.name === 'POS' }">
          <i class="pi pi-desktop text-base"></i><span>Punto de Venta</span>
        </RouterLink>
        <RouterLink to="/sales" class="nav-link" :class="{ active: route.name === 'Sales' }">
          <i class="pi pi-receipt text-base"></i><span>Ventas</span>
        </RouterLink>

        <p class="text-xs font-semibold text-surface-400 uppercase tracking-widest px-3 mt-4 mb-2">Inventario</p>

        <RouterLink to="/products" class="nav-link" :class="{ active: route.name === 'Products' }">
          <i class="pi pi-box text-base"></i><span>Productos</span>
        </RouterLink>
        <RouterLink to="/stock" class="nav-link" :class="{ active: route.name === 'Stock' }">
          <i class="pi pi-warehouse text-base"></i><span>Stock / Compras</span>
        </RouterLink>

        <template v-if="auth.isAdmin">
          <p class="text-xs font-semibold text-surface-400 uppercase tracking-widest px-3 mt-4 mb-2">Administración</p>
          <RouterLink to="/categories" class="nav-link" :class="{ active: route.name === 'Categories' }">
            <i class="pi pi-tag text-base"></i><span>Categorías</span>
          </RouterLink>
          <RouterLink to="/payment-methods" class="nav-link" :class="{ active: route.name === 'PaymentMethods' }">
            <i class="pi pi-wallet text-base"></i><span>Métodos de pago</span>
          </RouterLink>
          <RouterLink to="/cash" class="nav-link" :class="{ active: route.name === 'Cash' }">
            <i class="pi pi-dollar text-base"></i><span>Caja</span>
          </RouterLink>
        </template>
      </nav>

      <!-- User footer -->
      <div class="border-t border-surface-100 p-3">
        <div class="flex items-center gap-3 px-2 py-2 rounded-xl hover:bg-surface-50 cursor-pointer group">
          <Avatar
            :label="auth.user?.name?.charAt(0).toUpperCase()"
            class="!w-8 !h-8 !text-sm font-semibold bg-brand-100 text-brand-700"
            shape="circle"
          />
          <div class="flex-1 min-w-0">
            <p class="text-sm font-medium text-surface-800 truncate">{{ auth.user?.name }}</p>
            <p class="text-xs text-surface-400 truncate">{{ auth.user?.role }}</p>
          </div>
          <Button
            icon="pi pi-sign-out"
            text rounded size="small"
            class="!text-surface-400 group-hover:!text-brand-600 !w-7 !h-7"
            @click="handleLogout"
            v-tooltip.top="'Cerrar sesión'"
          />
        </div>
      </div>
    </aside>

    <!-- Main -->
    <div class="flex-1 flex flex-col overflow-hidden">
      <header class="h-16 bg-white border-b border-surface-100 flex items-center px-6 gap-4 shrink-0">
        <h1 class="font-display font-semibold text-surface-900 text-lg">{{ pageTitle }}</h1>
        <div class="flex-1" />
        <Tag v-if="cashStore.session" value="Caja Abierta" severity="success" icon="pi pi-check-circle" class="text-xs" />
        <Tag v-else value="Caja Cerrada" severity="danger" icon="pi pi-times-circle" class="text-xs" />
      </header>

      <main class="flex-1 overflow-y-auto p-6">
        <RouterView />
      </main>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useCashStore } from '@/stores/cash'
import Avatar from 'primevue/avatar'
import Button from 'primevue/button'
import Tag from 'primevue/tag'

const route     = useRoute()
const router    = useRouter()
const auth      = useAuthStore()
const cashStore = useCashStore()

const pageTitles = {
  Dashboard:      'Dashboard',
  POS:            'Punto de Venta',
  Sales:          'Ventas',
  Products:       'Productos',
  Stock:          'Stock / Compras',
  Cash:           'Gestión de Caja',
  Categories:     'Categorías',
  PaymentMethods: 'Métodos de Pago'
}

const pageTitle = computed(() => pageTitles[route.name] || 'POS Store')

function handleLogout() {
  auth.logout()
  router.push('/login')
}

onMounted(() => cashStore.fetchOpenSession())
</script>