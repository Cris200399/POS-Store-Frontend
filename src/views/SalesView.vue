<template>
  <div class="space-y-4">
    <!-- Filters -->
    <div class="flex gap-3 flex-wrap">
      <IconField>
        <InputIcon class="pi pi-search" />
        <InputText v-model="search" placeholder="Buscar ticket..." />
      </IconField>
      <Select v-model="statusFilter" :options="statusOptions" option-label="label" option-value="value" placeholder="Estado" class="w-40" />
    </div>

    <!-- Table -->
    <div class="bg-white rounded-2xl shadow-card border border-surface-100 overflow-hidden">
      <DataTable
        :value="filteredSales"
        :loading="saleStore.loading"
        striped-rows
        row-hover
        paginator
        :rows="15"
      >
        <Column field="ticketNumber" header="Ticket" sortable>
          <template #body="{ data }">
            <span class="font-mono font-medium text-surface-800">{{ data.ticketNumber }}</span>
          </template>
        </Column>
        <Column field="total" header="Total" sortable>
          <template #body="{ data }">
            <span class="font-semibold text-brand-600">S/ {{ data.total?.toFixed(2) }}</span>
          </template>
        </Column>
        <Column field="status" header="Estado" sortable>
          <template #body="{ data }">
            <Tag
              :value="statusLabel(data.status)"
              :severity="data.status === 'active' ? 'success' : 'danger'"
            />
          </template>
        </Column>
        <Column field="createdAt" header="Fecha" sortable>
          <template #body="{ data }">
            <span class="text-surface-600 text-xs">{{ formatDate(data.createdAt) }}</span>
          </template>
        </Column>
        <Column header="Acciones" style="width: 10rem">
          <template #body="{ data }">
            <div v-if="data.status === 'active'" class="flex gap-1">
              <Button
                icon="pi pi-times"
                text
                rounded
                size="small"
                severity="danger"
                @click="openVoidDialog(data, false)"
                v-tooltip="'Anular venta'"
              />
              <Button
                icon="pi pi-copy"
                text
                rounded
                size="small"
                severity="warn"
                @click="openVoidDialog(data, true)"
                v-tooltip="'Anular y clonar'"
              />
            </div>
            <span v-else class="text-xs text-surface-400">—</span>
          </template>
        </Column>
        <template #empty>
          <div class="text-center py-10 text-surface-400">
            <i class="pi pi-receipt text-3xl mb-2"></i>
            <p>No hay ventas registradas</p>
          </div>
        </template>
      </DataTable>
    </div>
  </div>

  <!-- Void dialog -->
  <Dialog
    v-model:visible="showVoidDialog"
    modal
    :header="cloneMode ? 'Anular y clonar venta' : 'Anular venta'"
    :style="{ width: '24rem' }"
  >
    <div class="space-y-4 pt-2">
      <Message :severity="cloneMode ? 'warn' : 'error'" :closable="false">
        {{ cloneMode
          ? 'Se anulará esta venta y se creará una nueva copia editable en el POS.'
          : 'Esta acción no se puede deshacer. La venta quedará registrada como anulada.' }}
      </Message>
      <div class="flex flex-col gap-1.5">
        <label class="text-sm font-medium text-surface-700">Motivo de anulación *</label>
        <Textarea v-model="voidReason" rows="3" placeholder="Describe el motivo..." :invalid="!voidReason && voidAttempted" fluid />
        <small v-if="!voidReason && voidAttempted" class="text-red-500">El motivo es requerido</small>
      </div>
    </div>
    <template #footer>
      <Button label="Cancelar" text @click="showVoidDialog = false" />
      <Button
        :label="cloneMode ? 'Anular y clonar' : 'Anular'"
        :icon="cloneMode ? 'pi pi-copy' : 'pi pi-times'"
        :severity="cloneMode ? 'warn' : 'danger'"
        :loading="processing"
        @click="processVoid"
      />
    </template>
  </Dialog>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useToast } from 'primevue/usetoast'
import { useRouter } from 'vue-router'
import { useSaleStore } from '@/stores/sales'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Button from 'primevue/button'
import Dialog from 'primevue/dialog'
import Tag from 'primevue/tag'
import InputText from 'primevue/inputtext'
import IconField from 'primevue/iconfield'
import InputIcon from 'primevue/inputicon'
import Select from 'primevue/select'
import Textarea from 'primevue/textarea'
import Message from 'primevue/message'

const toast     = useToast()
const router    = useRouter()
const saleStore = useSaleStore()

const search       = ref('')
const statusFilter = ref(null)
const showVoidDialog = ref(false)
const voidReason   = ref('')
const voidAttempted = ref(false)
const processing   = ref(false)
const cloneMode    = ref(false)
const selectedSale = ref(null)

const statusOptions = [
  { label: 'Todos', value: null },
  { label: 'Activas', value: 'active' },
  { label: 'Anuladas', value: 'voided' }
]

const filteredSales = computed(() => {
  let list = saleStore.sales
  if (search.value) list = list.filter(s => s.ticketNumber?.toLowerCase().includes(search.value.toLowerCase()))
  if (statusFilter.value) list = list.filter(s => s.status === statusFilter.value)
  return list
})

function statusLabel(s) {
  return s === 'active' ? 'Activa' : 'Anulada'
}

function formatDate(d) {
  return new Date(d).toLocaleDateString('es-PE', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
}

function openVoidDialog(sale, isClone) {
  selectedSale.value = sale
  cloneMode.value    = isClone
  voidReason.value   = ''
  voidAttempted.value = false
  showVoidDialog.value = true
}

async function processVoid() {
  voidAttempted.value = true
  if (!voidReason.value) return
  processing.value = true
  try {
    if (cloneMode.value) {
      const clone = await saleStore.voidAndClone(selectedSale.value._id, voidReason.value)
      toast.add({ severity: 'success', summary: 'Venta anulada', detail: 'Se abrió una copia en el POS', life: 4000 })
      showVoidDialog.value = false
      // Navigate to POS with clone data
      router.push({ name: 'POS', query: { clone: JSON.stringify(clone) } })
    } else {
      await saleStore.voidSale(selectedSale.value._id, voidReason.value)
      toast.add({ severity: 'success', summary: 'Anulada', detail: 'Venta anulada correctamente', life: 3000 })
      showVoidDialog.value = false
    }
  } catch (err) {
    toast.add({ severity: 'error', summary: 'Error', detail: err.response?.data?.message || 'No se pudo procesar', life: 4000 })
  } finally {
    processing.value = false
  }
}

onMounted(() => saleStore.fetchAll())
</script>