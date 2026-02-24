import { defineStore } from 'pinia'
import { ref } from 'vue'
import api from '@/services/api'

export const usePaymentMethodStore = defineStore('paymentMethods', () => {
  const methods  = ref([])
  const loading  = ref(false)

  async function fetchAll() {
    loading.value = true
    try {
      const { data } = await api.get('/payment-methods')
      methods.value = data
    } finally {
      loading.value = false
    }
  }

  async function create(payload) {
    const { data } = await api.post('/payment-methods', payload)
    methods.value.push(data)
    return data
  }

  async function update(id, payload) {
    const { data } = await api.put(`/payment-methods/${id}`, payload)
    const idx = methods.value.findIndex(m => m._id === id)
    if (idx !== -1) methods.value[idx] = data
    return data
  }

  async function remove(id) {
    await api.delete(`/payment-methods/${id}`)
    methods.value = methods.value.filter(m => m._id !== id)
  }

  return { methods, loading, fetchAll, create, update, remove }
})