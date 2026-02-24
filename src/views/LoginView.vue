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
            <i class="pi pi-shop text-white text-2xl"></i>
          </div>
          <h1 class="font-display font-bold text-2xl text-surface-900">POS Store</h1>
          <p class="text-surface-500 text-sm mt-1">Inicia sesión para continuar</p>
        </div>

        <form @submit.prevent="handleLogin" class="space-y-4">
          <div class="flex flex-col gap-1.5">
            <label class="text-sm font-medium text-surface-700">Correo electrónico</label>
            <InputText v-model="form.email" type="email" placeholder="tu@correo.com" :invalid="!!errors.email" fluid autocomplete="email" />
            <small v-if="errors.email" class="text-red-500">{{ errors.email }}</small>
          </div>

          <div class="flex flex-col gap-1.5">
            <label class="text-sm font-medium text-surface-700">Contraseña</label>
            <Password v-model="form.password" placeholder="••••••••" :feedback="false" :invalid="!!errors.password" fluid toggle-mask autocomplete="current-password" />
            <small v-if="errors.password" class="text-red-500">{{ errors.password }}</small>
          </div>

          <Message v-if="errorMsg" severity="error" :closable="false">{{ errorMsg }}</Message>

          <Button type="submit" label="Iniciar sesión" icon="pi pi-sign-in" :loading="loading" fluid class="!mt-6" />
        </form>

        <p class="text-center text-sm text-surface-500 mt-6">
          ¿No tienes cuenta?
          <RouterLink to="/register" class="text-brand-600 font-medium hover:underline">Registrarse</RouterLink>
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

const router = useRouter()
const toast  = useToast()
const auth   = useAuthStore()

const form     = ref({ email: '', password: '' })
const errors   = ref({})
const errorMsg = ref('')
const loading  = ref(false)

function validate() {
  errors.value = {}
  if (!form.value.email)    errors.value.email    = 'El correo es requerido'
  if (!form.value.password) errors.value.password = 'La contraseña es requerida'
  return Object.keys(errors.value).length === 0
}

async function handleLogin() {
  if (!validate()) return
  loading.value  = true
  errorMsg.value = ''
  try {
    await auth.login(form.value.email, form.value.password)
    toast.add({ severity: 'success', summary: 'Bienvenido', detail: `Hola, ${auth.user.name}`, life: 3000 })
    router.push('/dashboard')
  } catch (err) {
    errorMsg.value = err.response?.data?.message || 'Credenciales incorrectas'
  } finally {
    loading.value = false
  }
}
</script>