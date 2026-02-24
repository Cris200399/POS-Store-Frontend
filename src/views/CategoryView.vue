<template>
  <div class="space-y-4">
    <div class="flex items-center justify-between">
      <div>
        <h2 class="font-display font-semibold text-surface-800">Categorías</h2>
        <p class="text-sm text-surface-500">Organiza tus productos por categoría</p>
      </div>
      <Button label="Nueva categoría" icon="pi pi-plus" @click="openDialog()" />
    </div>

    <!-- Grid de categorías -->
    <div v-if="categoryStore.loading" class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
      <Skeleton v-for="i in 6" :key="i" height="6rem" border-radius="0.75rem" />
    </div>

    <div v-else class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
      <div
        v-for="cat in categoryStore.categories"
        :key="cat._id"
        class="bg-white rounded-2xl p-4 shadow-card border border-surface-100 flex items-center gap-3 group"
      >
        <div
          class="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
          :style="{ backgroundColor: cat.color + '20', color: cat.color }"
        >
          <i :class="['pi', cat.icon, 'text-lg']"></i>
        </div>
        <div class="flex-1 min-w-0">
          <p class="font-medium text-surface-800 truncate">{{ cat.name }}</p>
        </div>
        <div class="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <Button icon="pi pi-pencil" text rounded size="small" @click="openDialog(cat)" v-tooltip="'Editar'" />
          <Button icon="pi pi-trash" text rounded size="small" severity="danger" @click="confirmDelete(cat)" v-tooltip="'Eliminar'" />
        </div>
      </div>

      <div v-if="!categoryStore.categories.length" class="col-span-full text-center py-12 text-surface-400">
        <i class="pi pi-tag text-3xl mb-2"></i>
        <p>No hay categorías. ¡Crea la primera!</p>
      </div>
    </div>
  </div>

  <!-- Dialog -->
  <Dialog
    v-model:visible="showDialog"
    modal
    :header="editMode ? 'Editar categoría' : 'Nueva categoría'"
    :style="{ width: '26rem' }"
  >
    <form @submit.prevent="save" class="space-y-4 pt-2">
      <div class="flex flex-col gap-1.5">
        <label class="text-sm font-medium text-surface-700">Nombre *</label>
        <InputText v-model="form.name" placeholder="Ej: Bebidas" :invalid="!!errors.name" fluid />
        <small v-if="errors.name" class="text-red-500">{{ errors.name }}</small>
      </div>

      <div class="flex flex-col gap-1.5">
        <label class="text-sm font-medium text-surface-700">Ícono</label>
        <Select
          v-model="form.icon"
          :options="iconOptions"
          option-label="label"
          option-value="value"
          fluid
        >
          <template #option="{ option }">
            <div class="flex items-center gap-2">
              <i :class="['pi', option.value]"></i>
              <span>{{ option.label }}</span>
            </div>
          </template>
          <template #value="{ value }">
            <div class="flex items-center gap-2">
              <i :class="['pi', value]"></i>
              <span>{{ iconOptions.find(o => o.value === value)?.label || value }}</span>
            </div>
          </template>
        </Select>
      </div>

      <div class="flex flex-col gap-1.5">
        <label class="text-sm font-medium text-surface-700">Color</label>
        <div class="flex gap-2 flex-wrap">
          <button
            v-for="color in colorOptions"
            :key="color"
            type="button"
            class="w-8 h-8 rounded-lg border-2 transition-all"
            :style="{ backgroundColor: color }"
            :class="form.color === color ? 'border-surface-800 scale-110' : 'border-transparent'"
            @click="form.color = color"
          />
        </div>
      </div>

      <!-- Preview -->
      <div class="bg-surface-50 rounded-xl p-3 flex items-center gap-3">
        <div
          class="w-10 h-10 rounded-xl flex items-center justify-center"
          :style="{ backgroundColor: form.color + '20', color: form.color }"
        >
          <i :class="['pi', form.icon, 'text-lg']"></i>
        </div>
        <span class="font-medium text-surface-800">{{ form.name || 'Vista previa' }}</span>
      </div>
    </form>
    <template #footer>
      <Button label="Cancelar" text @click="showDialog = false" />
      <Button :label="editMode ? 'Guardar' : 'Crear'" icon="pi pi-check" :loading="saving" @click="save" />
    </template>
  </Dialog>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useToast } from 'primevue/usetoast'
import { useConfirm } from 'primevue/useconfirm'
import { useCategoryStore } from '@/stores/categories'
import Button from 'primevue/button'
import Dialog from 'primevue/dialog'
import InputText from 'primevue/inputtext'
import Select from 'primevue/select'
import Skeleton from 'primevue/skeleton'

const toast         = useToast()
const confirm       = useConfirm()
const categoryStore = useCategoryStore()

const showDialog = ref(false)
const editMode   = ref(false)
const saving     = ref(false)
const editId     = ref(null)
const errors     = ref({})
const form       = ref({ name: '', icon: 'pi-box', color: '#6366f1' })

const iconOptions = [
  { label: 'Caja',        value: 'pi-box' },
  { label: 'Café',        value: 'pi-coffee' },
  { label: 'Comida',      value: 'pi-star' },
  { label: 'Bebidas',     value: 'pi-glass-filled' },
  { label: 'Limpieza',    value: 'pi-sparkles' },
  { label: 'Electrónica', value: 'pi-bolt' },
  { label: 'Ropa',        value: 'pi-tag' },
  { label: 'Hogar',       value: 'pi-home' },
  { label: 'Salud',       value: 'pi-heart' },
  { label: 'Papelería',   value: 'pi-book' }
]

const colorOptions = [
  '#6366f1', '#8b5cf6', '#ec4899', '#ef4444',
  '#f97316', '#eab308', '#22c55e', '#14b8a6',
  '#0ea5e9', '#64748b'
]

function openDialog(cat = null) {
  errors.value = {}
  if (cat) {
    editMode.value = true
    editId.value   = cat._id
    form.value     = { name: cat.name, icon: cat.icon, color: cat.color }
  } else {
    editMode.value = false
    editId.value   = null
    form.value     = { name: '', icon: 'pi-box', color: '#6366f1' }
  }
  showDialog.value = true
}

function validate() {
  errors.value = {}
  if (!form.value.name) errors.value.name = 'El nombre es requerido'
  return Object.keys(errors.value).length === 0
}

async function save() {
  if (!validate()) return
  saving.value = true
  try {
    if (editMode.value) {
      await categoryStore.update(editId.value, form.value)
      toast.add({ severity: 'success', summary: 'Actualizada', detail: 'Categoría actualizada', life: 3000 })
    } else {
      await categoryStore.create(form.value)
      toast.add({ severity: 'success', summary: 'Creada', detail: 'Categoría creada', life: 3000 })
    }
    showDialog.value = false
  } catch (err) {
    toast.add({ severity: 'error', summary: 'Error', detail: err.response?.data?.message || 'Error al guardar', life: 4000 })
  } finally {
    saving.value = false
  }
}

function confirmDelete(cat) {
  confirm.require({
    message: `¿Eliminar la categoría "${cat.name}"?`,
    header: 'Confirmar',
    icon: 'pi pi-trash',
    rejectLabel: 'Cancelar',
    acceptLabel: 'Eliminar',
    acceptClass: 'p-button-danger',
    accept: async () => {
      try {
        await categoryStore.remove(cat._id)
        toast.add({ severity: 'success', summary: 'Eliminada', detail: 'Categoría eliminada', life: 3000 })
      } catch {
        toast.add({ severity: 'error', summary: 'Error', detail: 'No se pudo eliminar', life: 3000 })
      }
    }
  })
}

onMounted(() => categoryStore.fetchAll())
</script>