import { defineStore } from 'pinia'
import { ref } from 'vue'
import api from '@/services/api'

export const useCashStore = defineStore('cash', () => {
  const session = ref(null)
  const loading = ref(false)

  async function fetchOpenSession() {
    loading.value = true
    try {
      const { data } = await api.get('/cash/open')
      session.value = data
    } catch {
      session.value = null
    } finally {
      loading.value = false
    }
  }

  async function openSession(openingAmount) {
    const { data } = await api.post('/cash/open', { openingAmount })
    session.value = data
    return data
  }

  async function closeSession(id, denominations) {
    const { data } = await api.post(`/cash/${id}/close`, { denominations })
    session.value = null
    return data
  }

  async function createStockEntry(payload) {
    const { data } = await api.post('/stock', payload)
    return data
  }

  return { session, loading, fetchOpenSession, openSession, closeSession, createStockEntry }
})