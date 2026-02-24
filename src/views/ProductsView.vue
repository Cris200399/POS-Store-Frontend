<template>
  <div class="space-y-4">
    <div class="flex items-center justify-between">
      <IconField>
        <InputIcon class="pi pi-search" />
        <InputText v-model="search" placeholder="Buscar producto..." />
      </IconField>
      <Button label="Nuevo producto" icon="pi pi-plus" @click="openDialog()" />
    </div>

    <div class="bg-white rounded-2xl shadow-card border border-surface-100 overflow-hidden">
      <DataTable :value="filteredProducts" :loading="productStore.loading" striped-rows row-hover paginator :rows="10">
        <Column field="name" header="Nombre" sortable>
          <template #body="{ data }">
            <div class="flex items-center gap-3">
              <div class="w-8 h-8 rounded-lg bg-brand-50 flex items-center justify-center shrink-0">
                <i class="pi pi-box text-brand-500 text-xs"></i>
              </div>
              <div>
                <p class="font-medium text-surface-800">{{ data.name }}</p>
                <p class="text-xs text-surface-400 font-mono">{{ data.barcode }}</p>
              </div>
            </div>
          </template>
        </Column>
        <Column field="categoryId" header="Categoría" sortable>
          <template #body="{ data }">
            <div v-if="data.categoryId" class="flex items-center gap-1.5">
              <div
                class="w-5 h-5 rounded flex items-center justify-center"
                :style="{ backgroundColor: data.categoryId.color + '20', color: data.categoryId.color }"
              >
                <i :class="['pi', data.categoryId.icon, 'text-[10px]']"></i>
              </div>
              <span class="text-sm text-surface-700">{{ data.categoryId.name }}</span>
            </div>
            <span v-else class="text-xs text-surface-300">Sin categoría</span>
          </template>
        </Column>
        <Column field="price" header="Precio" sortable>
          <template #body="{ data }">
            <span class="font-semibold text-brand-600">S/ {{ data.price?.toFixed(2) }}</span>
          </template>
        </Column>
        <Column field="cost" header="Costo" sortable>
          <template #body="{ data }">
            <span class="text-surface-600">S/ {{ data.cost?.toFixed(2) }}</span>
          </template>
        </Column>
        <Column field="stock" header="Stock" sortable>
          <template #body="{ data }">
            <Tag :value="String(data.stock)" :severity="data.stock > 5 ? 'success' : data.stock > 0 ? 'warn' : 'danger'" />
          </template>
        </Column>
        <Column header="Acciones" style="width: 8rem">
          <template #body="{ data }">
            <div class="flex gap-1">
              <Button icon="pi pi-pencil" text rounded size="small" @click="openDialog(data)" v-tooltip="'Editar'" />
              <Button icon="pi pi-trash" text rounded size="small" severity="danger" @click="confirmDelete(data)" v-tooltip="'Eliminar'" />
            </div>
          </template>
        </Column>
        <template #empty>
          <div class="text-center py-10 text-surface-400">
            <i class="pi pi-box text-3xl mb-2"></i><p>No hay productos registrados</p>
          </div>
        </template>
      </DataTable>
    </div>
  </div>

  <!-- Dialog -->
  <Dialog v-model:visible="showDialog" modal :header="editMode ? 'Editar producto' : 'Nuevo producto'" :style="{ width: '32rem' }">
    <form @submit.prevent="saveProduct" class="space-y-4 pt-2">
      <div class="grid grid-cols-2 gap-3">
        <div class="flex flex-col gap-1.5 col-span-2">
          <label class="text-sm font-medium text-surface-700">Nombre *</label>
          <InputText v-model="form.name" placeholder="Nombre del producto" :invalid="!!errors.name" fluid />
          <small v-if="errors.name" class="text-red-500">{{ errors.name }}</small>
        </div>

        <div class="flex flex-col gap-1.5 col-span-2">
          <label class="text-sm font-medium text-surface-700">Código de barras *</label>
          <InputText v-model="form.barcode" placeholder="Ej: 7501234567890" :invalid="!!errors.barcode" fluid />
          <small v-if="errors.barcode" class="text-red-500">{{ errors.barcode }}</small>
        </div>

        <div class="flex flex-col gap-1.5">
          <label class="text-sm font-medium text-surface-700">Precio *</label>
          <InputNumber v-model="form.price" mode="currency" currency="PEN" locale="es-PE" :invalid="!!errors.price" fluid />
        </div>
        <div class="flex flex-col gap-1.5">
          <label class="text-sm font-medium text-surface-700">Costo</label>
          <InputNumber v-model="form.cost" mode="currency" currency="PEN" locale="es-PE" fluid />
        </div>

        <div class="flex flex-col gap-1.5">
          <label class="text-sm font-medium text-surface-700">Stock inicial</label>
          <InputNumber v-model="form.stock" :min="0" fluid />
        </div>

        <div class="flex flex-col gap-1.5">
          <label class="text-sm font-medium text-surface-700">Categoría</label>
          <Select
            v-model="form.categoryId"
            :options="[{ _id: null, name: 'Sin categoría' }, ...categoryStore.categories]"
            option-label="name"
            option-value="_id"
            fluid
          >
            <template #option="{ option }">
              <div class="flex items-center gap-2">
                <div
                  v-if="option._id"
                  class="w-5 h-5 rounded flex items-center justify-center"
                  :style="{ backgroundColor: option.color + '20', color: option.color }"
                >
                  <i :class="['pi', option.icon, 'text-[10px]']"></i>
                </div>
                <span>{{ option.name }}</span>
              </div>
            </template>
          </Select>
        </div>
      </div>
    </form>
    <template #footer>
      <Button label="Cancelar" text @click="showDialog = false" />
      <Button :label="editMode ? 'Guardar' : 'Crear'" icon="pi pi-check" :loading="saving" @click="saveProduct" />
    </template>
  </Dialog>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useToast } from 'primevue/usetoast'
import { useConfirm } from 'primevue/useconfirm'
import { useProductStore } from '@/stores/products'
import { useCategoryStore } from '@/stores/categories'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Button from 'primevue/button'
import Dialog from 'primevue/dialog'
import InputText from 'primevue/inputtext'
import InputNumber from 'primevue/inputnumber'
import IconField from 'primevue/iconfield'
import InputIcon from 'primevue/inputicon'
import Select from 'primevue/select'
import Tag from 'primevue/tag'

const toast         = useToast()
const confirm       = useConfirm()
const productStore  = useProductStore()
const categoryStore = useCategoryStore()

const search     = ref('')
const showDialog = ref(false)
const editMode   = ref(false)
const saving     = ref(false)
const errors     = ref({})
const editId     = ref(null)
const form       = ref({ name: '', barcode: '', price: 0, cost: 0, stock: 0, categoryId: null })

const filteredProducts = computed(() => {
  if (!search.value) return productStore.products
  return productStore.products.filter(p => p.name.toLowerCase().includes(search.value.toLowerCase()))
})

function openDialog(product = null) {
  errors.value = {}
  if (product) {
    editMode.value = true
    editId.value   = product._id
    form.value     = {
      name:       product.name,
      barcode:    product.barcode,
      price:      product.price,
      cost:       product.cost,
      stock:      product.stock,
      categoryId: product.categoryId?._id || null
    }
  } else {
    editMode.value = false
    editId.value   = null
    form.value     = { name: '', barcode: '', price: 0, cost: 0, stock: 0, categoryId: null }
  }
  showDialog.value = true
}

function validate() {
  errors.value = {}
  if (!form.value.name)    errors.value.name    = 'El nombre es requerido'
  if (!form.value.barcode) errors.value.barcode = 'El código de barras es requerido'
  if (!form.value.price || form.value.price <= 0) errors.value.price = 'El precio debe ser mayor a 0'
  return Object.keys(errors.value).length === 0
}

async function saveProduct() {
  if (!validate()) return
  saving.value = true
  try {
    if (editMode.value) {
      await productStore.update(editId.value, form.value)
      toast.add({ severity: 'success', summary: 'Actualizado', detail: 'Producto actualizado', life: 3000 })
    } else {
      await productStore.create(form.value)
      toast.add({ severity: 'success', summary: 'Creado', detail: 'Producto creado', life: 3000 })
    }
    showDialog.value = false
  } catch (err) {
    toast.add({ severity: 'error', summary: 'Error', detail: err.response?.data?.message || 'Error al guardar', life: 4000 })
  } finally {
    saving.value = false
  }
}

function confirmDelete(product) {
  confirm.require({
    message: `¿Eliminar "${product.name}"?`,
    header: 'Confirmar eliminación',
    icon: 'pi pi-trash',
    rejectLabel: 'Cancelar',
    acceptLabel: 'Eliminar',
    acceptClass: 'p-button-danger',
    accept: async () => {
      try {
        await productStore.remove(product._id)
        toast.add({ severity: 'success', summary: 'Eliminado', life: 3000 })
      } catch {
        toast.add({ severity: 'error', summary: 'Error', detail: 'No se pudo eliminar', life: 3000 })
      }
    }
  })
}

onMounted(() => {
  productStore.fetchAll()
  categoryStore.fetchAll()
})
</script>