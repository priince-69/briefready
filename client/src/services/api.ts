import axios, { AxiosError } from 'axios'

const API_BASE_URL = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, '') || ''

export const TOKEN_STORAGE_KEY = 'briefready_auth_token'
export const USER_STORAGE_KEY = 'briefready_auth_user'

export const api = axios.create({
  baseURL: API_BASE_URL || undefined,
  withCredentials: true,
  timeout: 20000,
  headers: {
    'Content-Type': 'application/json',
  },
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_STORAGE_KEY) || sessionStorage.getItem(TOKEN_STORAGE_KEY)
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

export function isBackendConfigured(): boolean {
  return Boolean(API_BASE_URL)
}

export function isNetworkOrUnavailableError(error: unknown): boolean {
  if (!axios.isAxiosError(error)) return false
  const axiosErr = error as AxiosError
  // Network error, CORS, connection refused, or proxy 404/502/503 when backend isn't running locally
  return !axiosErr.response || [404, 502, 503, 504].includes(axiosErr.response.status)
}

export function extractApiErrorMessage(error: unknown, fallback = 'Something went wrong. Please try again.'): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as { message?: string; error?: string; errors?: Array<{ message?: string }> } | undefined
    if (data?.message) return data.message
    if (data?.error) return data.error
    if (Array.isArray(data?.errors) && data.errors[0]?.message) return data.errors[0].message
    if (error.message) return error.message
  }
  if (error instanceof Error) return error.message
  return fallback
}
