import { defineStore } from 'pinia'
import { ref } from 'vue'
import api from '@/services/api'

export const useSaleStore = defineStore('sales', () => {
  const sales   = ref([])
  const loading = ref(false)

  async function fetchAll(params = {}) {
    loading.value = true
    try {
      const { data } = await api.get('/sales', { params })
      sales.value = data
    } finally {
      loading.value = false
    }
  }

  async function createSale(payload) {
    const { data } = await api.post('/sales', payload)
    sales.value.unshift(data)
    return data
  }

  async function voidSale(id, reason) {
    const { data } = await api.post(`/sales/${id}/void`, { reason })
    const idx = sales.value.findIndex(s => s._id === id)
    if (idx !== -1) sales.value[idx] = data
    return data
  }

  async function voidAndClone(id, reason) {
    const { data } = await api.post(`/sales/${id}/void-clone`, { reason })
    return data
  }

  return { sales, loading, fetchAll, createSale, voidSale, voidAndClone }
})