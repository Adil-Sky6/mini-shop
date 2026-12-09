import axios from 'axios'

// Pakai || bukan ??, supaya VITE_API_URL yang kosong di .env tetap jatuh ke /api
const API_BASE_URL = import.meta.env.VITE_API_URL || '/api'

// Semua request lewat satu instance supaya baseURL dan header seragam
export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: { Accept: 'application/json' },
})
