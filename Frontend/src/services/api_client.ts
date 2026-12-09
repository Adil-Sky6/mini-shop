import axios from 'axios'

// Semua request lewat satu instance supaya baseURL dan header seragam
export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? '/api',
  headers: { Accept: 'application/json' },
})
