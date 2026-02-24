<template>
  <div class="space-y-4">
    <div class="flex items-center justify-between">
      <div>
        <h2 class="font-display font-semibold text-surface-800">Ingreso de stock</h2>
        <p class="text-sm text-surface-500">Registra compras y actualiza inventario</p>
      </div>
      <Button label="Nueva compra" icon="pi pi-plus" @click="showDialog = true" />
    </div>

    <!-- Current stock table -->
    <div class="bg-white rounded-2xl shadow-card border border-surface-100 overflow-hidden">
      <div class="p-4 border-b border-surface-100">
        <h3 class="font-semibold text-surface-700">Inventario actual</h3>
      </div>
      <DataTable :value="productStore.products" :loading="productStore.loading" striped-rows row-hover class="text-sm">
        <Column field="name" header="Producto" sortable>
          <template #body="{ data }">
            <div class="flex items-center gap-2">
              <div class="w-7 h-7 rounded-lg bg-brand-50 flex items-center justify-center shrink-0">
                <i class="pi pi-box text-brand-500 text-xs"></i>
              </div>
              <span class="font-medium">{{ data.name }}</span>
            </div>
          </template>
        </Column>
        <Column field="stock" header="Stock" sortable>
          <template #body="{ data }">
            <div class="flex items-center gap-2">
              <ProgressBar
                :value="Math.min((data.stock / 100) * 100, 100)"
                :style="{ height: '6px', width: '80px' }"
                class="flex-shrink-0"
              />
              <Tag
                :value="`${data.stock} uds`"
                :severity="data.stock > 10 ? 'success' : data.stock > 0 ? 'warn' : 'danger'"
              />
            </div>
          </template>
        </Column>
        <Column field="cost" header="Último costo" sortable>
          <template #body="{ data }">
            <span class="text-surface-600">S/ {{ data.cost?.toFixed(2) || '0.00' }}</span>
          </template>
        </Column>
        <Column field="price" header="Precio venta" sortable>
          <template #body="{ data }">
            <span class="font-semibold text-brand-600">S/ {{ data.price?.toFixed(2) }}</span>
          </template>
        </Column>
        <template #empty>
          <div class="text-center py-10 text-surface-400">
            <i class="pi pi-warehouse text-3xl mb-2"></i>
            <p>No hay productos</p>
          </div>
        </template>
      </DataTable>
    </div>
  </div>

  <!-- Stock entry dialog -->
  <Dialog v-model:visible="showDialog" modal header="Nueva compra / ingreso de stock" :style="{ width: '38rem' }">
    <div class="space-y-4 pt-2">
      <!-- Add item row -->
      <div class="flex gap-2 items-end">
        <div class="flex-1 flex flex-col gap-1">
          <label class="text-xs font-medium text-surface-600">Producto</label>
          <Select
            v-model="newItem.productId"
            :options="productStore.products"
            option-label="name"
            option-value="_id"
            placeholder="Selecciona un producto"
            filter
            fluid
          />
        </div>
        <div class="w-24 flex flex-col gap-1">
          <label class="text-xs font-medium text-surface-600">Cantidad</label>
          <InputNumber v-model="newItem.quantity" :min="1" fluid />
        </div>
        <div class="w-28 flex flex-col gap-1">
          <label class="text-xs font-medium text-surface-600">Costo/u</label>
          <InputNumber v-model="newItem.costPerUnit" mode="currency" currency="PEN" locale="es-PE" fluid />
        </div>
        <Button icon="pi pi-plus" @click="addItem" :disabled="!newItem.productId" />
      </div>

      <!-- Items list -->
      <div v-if="items.length" class="border border-surface-100 rounded-xl overflow-hidden">
        <div
          v-for="(item, idx) in items"
          :key="idx"
          class="flex items-center justify-between p-3 border-b border-surface-50 last:border-0 text-sm"
        >
          <span class="font-medium text-surface-800">{{ getProductName(item.productId) }}</span>
          <div class="flex items-center gap-4">
            <span class="text-surface-500">{{ item.quantity }} uds × S/ {{ item.costPerUnit?.toFixed(2) }}</span>
            <span class="font-semibold text-surface-800">= S/ {{ (item.quantity * item.costPerUnit).toFixed(2) }}</span>
            <Button icon="pi pi-times" text rounded size="small" severity="danger" @click="items.splice(idx, 1)" />
          </div>
        </div>
        <div class="p-3 bg-surface-50 flex justify-between items-center font-semibold">
          <span>Total compra</span>
          <span class="text-brand-600">S/ {{ totalCost.toFixed(2) }}</span>
        </div>
      </div>

      <Message v-if="!items.length" severity="info" :closable="false">
        Agrega al menos un producto para registrar la compra.
      </Message>
    </div>
    <template #footer>
      <Button label="Cancelar" text @click="showDialog = false" />
      <Button label="Registrar compra" icon="pi pi-check" :loading="saving" :disabled="!items.length" @click="saveEntry" />
    </template>
  </Dialog>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useToast } from 'primevue/usetoast'
import { useProductStore } from '@/stores/products'
import { useCashStore } from '@/stores/cash'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Button from 'primevue/button'
import Dialog from 'primevue/dialog'
import Select from 'primevue/select'
import InputNumber from 'primevue/inputnumber'
import Tag from 'primevue/tag'
import Message from 'primevue/message'
import ProgressBar from 'primevue/progressbar'

const toast        = useToast()
const productStore = useProductStore()
const cashStore    = useCashStore()

const showDialog = ref(false)
const saving     = ref(false)
const items      = ref([])
const newItem    = ref({ productId: null, quantity: 1, costPerUnit: 0 })

const totalCost = computed(() => items.value.reduce((s, i) => s + i.quantity * i.costPerUnit, 0))

function getProductName(id) {
  return productStore.products.find(p => p._id === id)?.name || id
}

function addItem() {
  if (!newItem.value.productId) return
  const existing = items.value.find(i => i.productId === newItem.value.productId)
  if (existing) {
    existing.quantity += newItem.value.quantity
  } else {
    items.value.push({ ...newItem.value })
  }
  newItem.value = { productId: null, quantity: 1, costPerUnit: 0 }
}

async function saveEntry() {
  if (!items.value.length) return
  saving.value = true
  try {
    await cashStore.createStockEntry({ items: items.value })
    toast.add({ severity: 'success', summary: 'Ingresado', detail: 'Stock actualizado correctamente', life: 3000 })
    items.value  = []
    showDialog.value = false
    await productStore.fetchAll()
  } catch (err) {
    toast.add({ severity: 'error', summary: 'Error', detail: err.response?.data?.message || 'No se pudo registrar', life: 4000 })
  } finally {
    saving.value = false
  }
}

onMounted(() => productStore.fetchAll())
</script>