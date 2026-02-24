<template>
  <div class="space-y-6">
    <!-- Stat cards -->
    <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      <div v-for="stat in stats" :key="stat.label" class="stat-card">
        <div class="flex items-start justify-between">
          <div>
            <p class="text-xs font-medium text-surface-500 uppercase tracking-wider">{{ stat.label }}</p>
            <p class="mt-2 text-2xl font-display font-bold text-surface-900">{{ stat.value }}</p>
            <p class="mt-1 text-xs" :class="stat.trend > 0 ? 'text-emerald-600' : 'text-red-500'">
              <i :class="stat.trend > 0 ? 'pi pi-arrow-up' : 'pi pi-arrow-down'" class="text-[10px]"></i>
              {{ Math.abs(stat.trend) }}% vs. ayer
            </p>
          </div>
          <div class="w-10 h-10 rounded-xl flex items-center justify-center" :class="stat.bg">
            <i :class="[stat.icon, stat.color, 'text-lg']"></i>
          </div>
        </div>
      </div>
    </div>

    <!-- Chart + Recent sales -->
    <div class="grid grid-cols-1 xl:grid-cols-3 gap-4">
      <!-- Chart -->
      <div class="xl:col-span-2 bg-white rounded-2xl p-5 shadow-card border border-surface-100">
        <div class="flex items-center justify-between mb-4">
          <h2 class="font-display font-semibold text-surface-800">Ventas de la semana</h2>
          <Tag value="Esta semana" severity="secondary" />
        </div>
        <Chart type="bar" :data="chartData" :options="chartOptions" class="h-56" />
      </div>

      <!-- Recent sales -->
      <div class="bg-white rounded-2xl p-5 shadow-card border border-surface-100">
        <h2 class="font-display font-semibold text-surface-800 mb-4">Últimas ventas</h2>
        <div v-if="saleStore.loading" class="space-y-3">
          <Skeleton v-for="i in 5" :key="i" height="2.5rem" border-radius="0.75rem" />
        </div>
        <div v-else class="space-y-2">
          <div
            v-for="sale in recentSales"
            :key="sale._id"
            class="flex items-center justify-between py-2 border-b border-surface-50 last:border-0"
          >
            <div>
              <p class="text-sm font-medium text-surface-800">{{ sale.ticketNumber }}</p>
              <p class="text-xs text-surface-400">{{ formatDate(sale.createdAt) }}</p>
            </div>
            <div class="text-right">
              <p class="text-sm font-semibold text-surface-900">S/ {{ sale.total?.toFixed(2) }}</p>
              <Tag
                :value="sale.status === 'active' ? 'Activa' : 'Anulada'"
                :severity="sale.status === 'active' ? 'success' : 'danger'"
                class="text-xs"
              />
            </div>
          </div>
          <p v-if="!recentSales.length" class="text-sm text-surface-400 text-center py-4">No hay ventas aún</p>
        </div>
      </div>
    </div>

    <!-- Quick actions -->
    <div class="bg-white rounded-2xl p-5 shadow-card border border-surface-100">
      <h2 class="font-display font-semibold text-surface-800 mb-4">Accesos rápidos</h2>
      <div class="flex flex-wrap gap-3">
        <Button label="Nueva venta" icon="pi pi-plus" @click="$router.push('/pos')" />
        <Button label="Ver productos" icon="pi pi-box" outlined @click="$router.push('/products')" />
        <Button label="Ingresar stock" icon="pi pi-warehouse" outlined @click="$router.push('/stock')" />
        <Button label="Gestión de caja" icon="pi pi-wallet" outlined severity="secondary" @click="$router.push('/cash')" v-if="auth.isAdmin" />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useSaleStore } from '@/stores/sales'
import Chart from 'primevue/chart'
import Tag from 'primevue/tag'
import Button from 'primevue/button'
import Skeleton from 'primevue/skeleton'

const auth      = useAuthStore()
const saleStore = useSaleStore()

const recentSales = computed(() => saleStore.sales.slice(0, 5))

const stats = ref([
  { label: 'Ventas hoy',    value: 'S/ 0.00', trend: 0,  icon: 'pi pi-chart-line', bg: 'bg-brand-50',   color: 'text-brand-600' },
  { label: 'Transacciones', value: '0',       trend: 0,  icon: 'pi pi-receipt',    bg: 'bg-emerald-50', color: 'text-emerald-600' },
  { label: 'Productos',     value: '0',       trend: 0,  icon: 'pi pi-box',        bg: 'bg-amber-50',   color: 'text-amber-600' },
  { label: 'Anulaciones',   value: '0',       trend: 0,  icon: 'pi pi-times-circle', bg: 'bg-red-50',   color: 'text-red-500' }
])

const chartData = {
  labels: ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'],
  datasets: [{
    label: 'Ventas (S/)',
    data: [0, 0, 0, 0, 0, 0, 0],
    backgroundColor: 'rgba(99, 102, 241, 0.8)',
    borderRadius: 8,
    borderSkipped: false
  }]
}

const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: { legend: { display: false } },
  scales: {
    x: { grid: { display: false } },
    y: { grid: { color: '#f1f5f9' }, ticks: { callback: v => `S/ ${v}` } }
  }
}

function formatDate(d) {
  return new Date(d).toLocaleDateString('es-PE', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })
}

onMounted(() => {
  saleStore.fetchAll()
})
</script>