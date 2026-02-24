import { defineStore } from 'pinia'
import { ref } from 'vue'
import api from '@/services/api'

export const useCategoryStore = defineStore('categories', () => {
  const categories = ref([])
  const loading    = ref(false)

  async function fetchAll() {
    loading.value = true
    try {
      const { data } = await api.get('/categories')
      categories.value = data
    } finally {
      loading.value = false
    }
  }

  async function create(payload) {
    const { data } = await api.post('/categories', payload)
    categories.value.push(data)
    return data
  }

  async function update(id, payload) {
    const { data } = await api.put(`/categories/${id}`, payload)
    const idx = categories.value.findIndex(c => c._id === id)
    if (idx !== -1) categories.value[idx] = data
    return data
  }

  async function remove(id) {
    await api.delete(`/categories/${id}`)
    categories.value = categories.value.filter(c => c._id !== id)
  }

  return { categories, loading, fetchAll, create, update, remove }
})