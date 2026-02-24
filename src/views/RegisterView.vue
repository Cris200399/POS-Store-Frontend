<template>
  <div class="min-h-screen bg-gradient-to-br from-brand-950 via-brand-900 to-surface-900 flex items-center justify-center p-4">
    <div class="absolute inset-0 overflow-hidden pointer-events-none">
      <div class="absolute -top-40 -right-40 w-96 h-96 bg-brand-500 rounded-full opacity-10 blur-3xl"></div>
      <div class="absolute -bottom-40 -left-40 w-96 h-96 bg-brand-400 rounded-full opacity-10 blur-3xl"></div>
    </div>

    <div class="relative w-full max-w-sm">
      <div class="bg-white rounded-3xl shadow-2xl p-8">
        <div class="text-center mb-8">
          <div class="w-14 h-14 bg-brand-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-glow">
            <i class="pi pi-user-plus text-white text-2xl"></i>
          </div>
          <h1 class="font-display font-bold text-2xl text-surface-900">Crear cuenta</h1>
          <p class="text-surface-500 text-sm mt-1">Completa los datos para registrarte</p>
        </div>

        <form @submit.prevent="handleRegister" class="space-y-4">
          <div class="flex flex-col gap-1.5">
            <label class="text-sm font-medium text-surface-700">Nombre completo</label>
            <InputText v-model="form.name" placeholder="Juan Pérez" :invalid="!!errors.name" fluid />
            <small v-if="errors.name" class="text-red-500">{{ errors.name }}</small>
          </div>

          <div class="flex flex-col gap-1.5">
            <label class="text-sm font-medium text-surface-700">Correo electrónico</label>
            <InputText v-model="form.email" type="email" placeholder="tu@correo.com" :invalid="!!errors.email" fluid />
            <small v-if="errors.email" class="text-red-500">{{ errors.email }}</small>
          </div>

          <div class="flex flex-col gap-1.5">
            <label class="text-sm font-medium text-surface-700">Contraseña</label>
            <Password v-model="form.password" placeholder="Mínimo 6 caracteres" :invalid="!!errors.password" fluid toggle-mask />
            <small v-if="errors.password" class="text-red-500">{{ errors.password }}</small>
          </div>

          <div class="flex flex-col gap-1.5">
            <label class="text-sm font-medium text-surface-700">Rol</label>
            <Select
              v-model="form.role"
              :options="roles"
              option-label="label"
              option-value="value"
              fluid
            />
          </div>

          <Message v-if="errorMsg" severity="error" :closable="false">{{ errorMsg }}</Message>

          <Button type="submit" label="Crear cuenta" icon="pi pi-check" :loading="loading" fluid class="!mt-6" />
        </form>

        <p class="text-center text-sm text-surface-500 mt-6">
          ¿Ya tienes cuenta?
          <RouterLink to="/login" class="text-brand-600 font-medium hover:underline">Iniciar sesión</RouterLink>
        </p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useToast } from 'primevue/usetoast'
import { useAuthStore } from '@/stores/auth'
import InputText from 'primevue/inputtext'
import Password from 'primevue/password'
import Button from 'primevue/button'
import Message from 'primevue/message'
import Select from 'primevue/select'

const router = useRouter()
const toast  = useToast()
const auth   = useAuthStore()

const roles = [
  { label: 'Usuario', value: 'USER' },
  { label: 'Administrador', value: 'ADMIN' }
]

const form     = ref({ name: '', email: '', password: '', role: 'USER' })
const errors   = ref({})
const errorMsg = ref('')
const loading  = ref(false)

function validate() {
  errors.value = {}
  if (!form.value.name)     errors.value.name     = 'El nombre es requerido'
  if (!form.value.email)    errors.value.email    = 'El correo es requerido'
  if (!form.value.password) errors.value.password = 'La contraseña es requerida'
  if (form.value.password?.length < 6) errors.value.password = 'Mínimo 6 caracteres'
  return Object.keys(errors.value).length === 0
}

async function handleRegister() {
  if (!validate()) return
  loading.value  = true
  errorMsg.value = ''
  try {
    await auth.register(form.value)
    toast.add({ severity: 'success', summary: 'Cuenta creada', detail: `Bienvenido, ${auth.user.name}`, life: 3000 })
    router.push('/dashboard')
  } catch (err) {
    errorMsg.value = err.response?.data?.message || 'Error al registrar usuario'
  } finally {
    loading.value = false
  }
}
</script>