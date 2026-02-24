import { defineStore } from 'pinia'
import { ref } from 'vue'
import api from '@/services/api'

export const useProductStore = defineStore('products', () => {
  const products = ref([])
  const loading  = ref(false)

  async function fetchAll() {
    loading.value = true
    try {
      const { data } = await api.get('/products')
      products.value = data
    } finally {
      loading.value = false
    }
  }

  async function create(payload) {
    const { data } = await api.post('/products', payload)
    products.value.unshift(data)
    return data
  }

  async function update(id, payload) {
    const { data } = await api.put(`/products/${id}`, payload)
    const idx = products.value.findIndex(p => p._id === id)
    if (idx !== -1) products.value[idx] = data
    return data
  }

  async function remove(id) {
    await api.delete(`/products/${id}`)
    products.value = products.value.filter(p => p._id !== id)
  }

  return { products, loading, fetchAll, create, update, remove }
})