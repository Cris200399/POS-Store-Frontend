<template>
  <div class="space-y-6 max-w-2xl">
    <!-- Status card -->
    <div class="bg-white rounded-2xl p-6 shadow-card border border-surface-100">
      <div class="flex items-center justify-between mb-4">
        <h2 class="font-display font-semibold text-surface-800">Estado de caja</h2>
        <Tag
          :value="cashStore.session ? 'Abierta' : 'Cerrada'"
          :severity="cashStore.session ? 'success' : 'danger'"
          :icon="cashStore.session ? 'pi pi-lock-open' : 'pi pi-lock'"
        />
      </div>

      <!-- Open session info -->
      <div v-if="cashStore.session" class="space-y-4">
        <div class="grid grid-cols-2 gap-4">
          <div class="bg-surface-50 rounded-xl p-4">
            <p class="text-xs text-surface-500 font-medium">Monto inicial</p>
            <p class="text-xl font-display font-bold text-surface-900 mt-1">
              S/ {{ cashStore.session.openingAmount?.toFixed(2) }}
            </p>
          </div>
          <div class="bg-surface-50 rounded-xl p-4">
            <p class="text-xs text-surface-500 font-medium">Abierta el</p>
            <p class="text-sm font-medium text-surface-800 mt-1">{{ formatDate(cashStore.session.createdAt) }}</p>
          </div>
        </div>
        <Button label="Cerrar caja" icon="pi pi-lock" severity="danger" outlined @click="showCloseDialog = true" fluid />
      </div>

      <!-- Open session form -->
      <div v-else class="space-y-4">
        <p class="text-sm text-surface-500">Cuenta el efectivo inicial con la calculadora de billetes y monedas.</p>

        <!-- Denomination calculator -->
        <DenominationCalculator v-model="openingDenominations" />

        <div class="bg-brand-50 rounded-xl p-4 flex justify-between items-center">
          <span class="text-sm font-medium text-brand-800">Monto a abrir</span>
          <span class="text-xl font-display font-bold text-brand-700">S/ {{ openingTotal.toFixed(2) }}</span>
        </div>

        <Button label="Abrir caja" icon="pi pi-lock-open" :loading="opening" :disabled="openingTotal <= 0" @click="handleOpen" fluid />
      </div>
    </div>
  </div>

  <!-- Close dialog -->
  <Dialog v-model:visible="showCloseDialog" modal header="Cerrar caja" :style="{ width: '32rem' }">
    <div class="space-y-4 pt-2">
      <p class="text-sm text-surface-600">Cuenta el efectivo en caja al momento del cierre.</p>

      <DenominationCalculator v-model="closingDenominations" />

      <div class="bg-surface-50 rounded-xl p-4 space-y-2">
        <div class="flex justify-between text-sm text-surface-600">
          <span>Monto inicial</span>
          <span>S/ {{ cashStore.session?.openingAmount?.toFixed(2) }}</span>
        </div>
        <div class="flex justify-between font-semibold text-surface-800 border-t border-surface-100 pt-2">
          <span>Total contado</span>
          <span>S/ {{ closingTotal.toFixed(2) }}</span>
        </div>
        <div
          class="flex justify-between font-bold"
          :class="difference >= 0 ? 'text-emerald-600' : 'text-red-500'"
        >
          <span>Diferencia</span>
          <span>{{ difference >= 0 ? '+' : '' }}S/ {{ difference.toFixed(2) }}</span>
        </div>
      </div>
    </div>
    <template #footer>
      <Button label="Cancelar" text @click="showCloseDialog = false" />
      <Button label="Cerrar caja" icon="pi pi-lock" severity="danger" :loading="closing" @click="handleClose" />
    </template>
  </Dialog>
</template>

<script setup>
import { ref, computed, onMounted, reactive } from 'vue'
import { useToast } from 'primevue/usetoast'
import { useCashStore } from '@/stores/cash'
import Button from 'primevue/button'
import Dialog from 'primevue/dialog'
import Tag from 'primevue/tag'
import DenominationCalculator from '@/components/ui/DenominationCalculator.vue'

const toast     = useToast()
const cashStore = useCashStore()

const opening         = ref(false)
const closing         = ref(false)
const showCloseDialog = ref(false)

const openingDenominations = reactive({
  bills: { 200: 0, 100: 0, 50: 0, 20: 0, 10: 0 },
  coins: { 5: 0, 2: 0, 1: 0, 0.5: 0 , 0.2: 0, 0.1: 0 }
})

const closingDenominations = reactive({
  bills: { 200: 0, 100: 0, 50: 0, 20: 0, 10: 0 },
  coins: { 5: 0, 2: 0, 1: 0, 0.5: 0 }
})

function calcTotal(den) {
  let t = 0
  for (const [val, qty] of Object.entries(den.bills)) t += Number(val) * (qty || 0)
  for (const [val, qty] of Object.entries(den.coins)) t += Number(val) * (qty || 0)
  return +t.toFixed(2)
}

const openingTotal  = computed(() => calcTotal(openingDenominations))
const closingTotal  = computed(() => calcTotal(closingDenominations))
const difference    = computed(() => +(closingTotal.value - (cashStore.session?.openingAmount || 0)).toFixed(2))

function formatDate(d) {
  return new Date(d).toLocaleDateString('es-PE', { day: '2-digit', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })
}

async function handleOpen() {
  opening.value = true
  try {
    await cashStore.openSession(openingTotal.value)
    toast.add({ severity: 'success', summary: 'Caja abierta', detail: `Monto: S/ ${openingTotal.value.toFixed(2)}`, life: 3000 })
  } catch (err) {
    toast.add({ severity: 'error', summary: 'Error', detail: err.response?.data?.message || 'No se pudo abrir', life: 4000 })
  } finally {
    opening.value = false
  }
}

async function handleClose() {
  closing.value = true
  try {
    await cashStore.closeSession(cashStore.session._id, closingDenominations)
    toast.add({ severity: 'success', summary: 'Caja cerrada', detail: `Total: S/ ${closingTotal.value.toFixed(2)}`, life: 4000 })
    showCloseDialog.value = false
  } catch (err) {
    toast.add({ severity: 'error', summary: 'Error', detail: err.response?.data?.message || 'No se pudo cerrar', life: 4000 })
  } finally {
    closing.value = false
  }
}

onMounted(() => cashStore.fetchOpenSession())
</script>