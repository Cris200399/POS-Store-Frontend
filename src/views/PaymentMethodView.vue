<template>
  <div class="space-y-4">
    <div class="flex items-center justify-between">
      <div>
        <h2 class="font-display font-semibold text-surface-800">Métodos de pago</h2>
        <p class="text-sm text-surface-500">Configura los métodos aceptados en el punto de venta</p>
      </div>
      <Button label="Nuevo método" icon="pi pi-plus" @click="openDialog()" />
    </div>

    <div v-if="pmStore.loading" class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
      <Skeleton v-for="i in 6" :key="i" height="5rem" border-radius="0.75rem" />
    </div>

    <div v-else class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
      <div
        v-for="method in pmStore.methods"
        :key="method._id"
        class="bg-white rounded-2xl p-4 shadow-card border border-surface-100 flex items-center gap-3 group"
      >
        <div
          class="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
          :style="{ backgroundColor: method.color + '20', color: method.color }"
        >
          <i :class="['pi', method.icon, 'text-lg']"></i>
        </div>
        <div class="flex-1 min-w-0">
          <p class="font-medium text-surface-800 truncate">{{ method.name }}</p>
        </div>
        <div class="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <Button icon="pi pi-pencil" text rounded size="small" @click="openDialog(method)" />
          <Button icon="pi pi-trash" text rounded size="small" severity="danger" @click="confirmDelete(method)" />
        </div>
      </div>

      <div v-if="!pmStore.methods.length" class="col-span-full text-center py-12 text-surface-400">
        <i class="pi pi-wallet text-3xl mb-2"></i>
        <p>No hay métodos configurados</p>
      </div>
    </div>
  </div>

  <!-- Dialog -->
  <Dialog
    v-model:visible="showDialog"
    modal
    :header="editMode ? 'Editar método' : 'Nuevo método de pago'"
    :style="{ width: '26rem' }"
  >
    <form class="space-y-4 pt-2">
      <div class="flex flex-col gap-1.5">
        <label class="text-sm font-medium text-surface-700">Nombre *</label>
        <InputText v-model="form.name" placeholder="Ej: Yape" :invalid="!!errors.name" fluid />
        <small v-if="errors.name" class="text-red-500">{{ errors.name }}</small>
      </div>

      <div class="flex flex-col gap-1.5">
        <label class="text-sm font-medium text-surface-700">Ícono</label>
        <Select v-model="form.icon" :options="iconOptions" option-label="label" option-value="value" fluid>
          <template #option="{ option }">
            <div class="flex items-center gap-2">
              <i :class="['pi', option.value]"></i><span>{{ option.label }}</span>
            </div>
          </template>
          <template #value="{ value }">
            <div class="flex items-center gap-2">
              <i :class="['pi', value]"></i>
              <span>{{ iconOptions.find(o => o.value === value)?.label }}</span>
            </div>
          </template>
        </Select>
      </div>

      <div class="flex flex-col gap-1.5">
        <label class="text-sm font-medium text-surface-700">Color</label>
        <div class="flex gap-2 flex-wrap">
          <button
            v-for="color in colorOptions" :key="color" type="button"
            class="w-8 h-8 rounded-lg border-2 transition-all"
            :style="{ backgroundColor: color }"
            :class="form.color === color ? 'border-surface-800 scale-110' : 'border-transparent'"
            @click="form.color = color"
          />
        </div>
      </div>

      <!-- Preview -->
      <div class="bg-surface-50 rounded-xl p-3 flex items-center gap-3">
        <div class="w-10 h-10 rounded-xl flex items-center justify-center" :style="{ backgroundColor: form.color + '20', color: form.color }">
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
import { usePaymentMethodStore } from '@/stores/paymentMethods'
import Button from 'primevue/button'
import Dialog from 'primevue/dialog'
import InputText from 'primevue/inputtext'
import Select from 'primevue/select'
import Skeleton from 'primevue/skeleton'

const toast   = useToast()
const confirm = useConfirm()
const pmStore = usePaymentMethodStore()

const showDialog = ref(false)
const editMode   = ref(false)
const saving     = ref(false)
const editId     = ref(null)
const errors     = ref({})
const form       = ref({ name: '', icon: 'pi-wallet', color: '#6366f1' })

const iconOptions = [
  { label: 'Billetera', value: 'pi-wallet' },
  { label: 'Billete',   value: 'pi-money-bill' },
  { label: 'Tarjeta',   value: 'pi-credit-card' },
  { label: 'Celular',   value: 'pi-mobile' },
  { label: 'Banco',     value: 'pi-building' },
  { label: 'QR',        value: 'pi-qrcode' }
]

const colorOptions = [
  '#16a34a', '#7c3aed', '#0ea5e9', '#0284c7',
  '#dc2626', '#d97706', '#6366f1', '#ec4899',
  '#14b8a6', '#64748b'
]

function openDialog(method = null) {
  errors.value = {}
  if (method) {
    editMode.value = true
    editId.value   = method._id
    form.value     = { name: method.name, icon: method.icon, color: method.color }
  } else {
    editMode.value = false
    editId.value   = null
    form.value     = { name: '', icon: 'pi-wallet', color: '#6366f1' }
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
      await pmStore.update(editId.value, form.value)
      toast.add({ severity: 'success', summary: 'Actualizado', detail: 'Método actualizado', life: 3000 })
    } else {
      await pmStore.create(form.value)
      toast.add({ severity: 'success', summary: 'Creado', detail: 'Método creado', life: 3000 })
    }
    showDialog.value = false
  } catch (err) {
    toast.add({ severity: 'error', summary: 'Error', detail: err.response?.data?.message || 'Error al guardar', life: 4000 })
  } finally {
    saving.value = false
  }
}

function confirmDelete(method) {
  confirm.require({
    message: `¿Eliminar "${method.name}"?`,
    header: 'Confirmar',
    icon: 'pi pi-trash',
    rejectLabel: 'Cancelar',
    acceptLabel: 'Eliminar',
    acceptClass: 'p-button-danger',
    accept: async () => {
      try {
        await pmStore.remove(method._id)
        toast.add({ severity: 'success', summary: 'Eliminado', life: 3000 })
      } catch {
        toast.add({ severity: 'error', summary: 'Error', detail: 'No se pudo eliminar', life: 3000 })
      }
    }
  })
}

onMounted(() => pmStore.fetchAll())
</script>