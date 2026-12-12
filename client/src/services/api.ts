
import axios, {
  type AxiosError,
  type InternalAxiosRequestConfig,
} from 'axios'

const API_BASE_URL = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, '') || ''

export const TOKEN_STORAGE_KEY = 'briefready_auth_token'
export const REFRESH_TOKEN_STORAGE_KEY = 'briefready_refresh_token'
export const USER_STORAGE_KEY = 'briefready_auth_user'

interface RetryableRequest extends InternalAxiosRequestConfig {
  _retry?: boolean
}

interface RefreshResponse {
  token: string
  refreshToken: string
}

let refreshPromise: Promise<string> | null = null

export const api = axios.create({
  baseURL: API_BASE_URL || undefined,
  withCredentials: true,
  timeout: 20000,
  headers: {
    'Content-Type': 'application/json',
  },
})

function clearStoredSession(): void {
  localStorage.removeItem(TOKEN_STORAGE_KEY)
  localStorage.removeItem(REFRESH_TOKEN_STORAGE_KEY)
  localStorage.removeItem(USER_STORAGE_KEY)

  sessionStorage.removeItem(TOKEN_STORAGE_KEY)
  sessionStorage.removeItem(REFRESH_TOKEN_STORAGE_KEY)
  sessionStorage.removeItem(USER_STORAGE_KEY)
  window.dispatchEvent(new Event('briefready:auth-expired'))
}

api.interceptors.request.use((config) => {
  const token =
    localStorage.getItem(TOKEN_STORAGE_KEY) ||
    sessionStorage.getItem(TOKEN_STORAGE_KEY)

  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`
  }

  return config
})

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as RetryableRequest | undefined

    if (
      error.response?.status !== 401 ||
      !originalRequest ||
      originalRequest._retry ||
      originalRequest.url?.includes('/api/auth/login') ||
      originalRequest.url?.includes('/api/auth/register') ||
      originalRequest.url?.includes('/api/auth/refresh')
    ) {
      return Promise.reject(error)
    }

    originalRequest._retry = true

    const refreshToken =
      localStorage.getItem(REFRESH_TOKEN_STORAGE_KEY) ||
      sessionStorage.getItem(REFRESH_TOKEN_STORAGE_KEY)

    if (!refreshToken || !API_BASE_URL) {
      clearStoredSession()
      return Promise.reject(error)
    }

    try {
      if (!refreshPromise) {
        refreshPromise = axios
          .post<RefreshResponse>(
            `${API_BASE_URL}/api/auth/refresh`,
            { refreshToken },
            {
              withCredentials: true,
              timeout: 20000,
              headers: {
                'Content-Type': 'application/json',
              },
            }
          )
          .then(({ data }) => {
            if (!data.token || !data.refreshToken) {
              throw new Error('Invalid token refresh response.')
            }

            const storage = localStorage.getItem(REFRESH_TOKEN_STORAGE_KEY)
              ? localStorage
              : sessionStorage

            storage.setItem(TOKEN_STORAGE_KEY, data.token)
            storage.setItem(REFRESH_TOKEN_STORAGE_KEY, data.refreshToken)

            return data.token
          })
          .finally(() => {
            refreshPromise = null
          })
      }

      const newToken = await refreshPromise

      originalRequest.headers.Authorization = `Bearer ${newToken}`

      return api(originalRequest)
    } catch (refreshError) {
      clearStoredSession()
      return Promise.reject(refreshError)
    }
  }
)

export function isBackendConfigured(): boolean {
  return Boolean(API_BASE_URL)
}

export function isNetworkOrUnavailableError(error: unknown): boolean {
  if (!axios.isAxiosError(error)) return false

  const axiosErr = error as AxiosError

  return (
    !axiosErr.response ||
    [404, 502, 503, 504].includes(axiosErr.response.status)
  )
}

export function extractApiErrorMessage(
  error: unknown,
  fallback = 'Something went wrong. Please try again.'
): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as
      | {
          message?: string
          error?: string
          errors?: Array<{ message?: string }>
        }
      | undefined

    if (data?.message) return data.message
    if (data?.error) return data.error

    if (Array.isArray(data?.errors) && data.errors[0]?.message) {
      return data.errors[0].message
    }

    if (error.message) return error.message
  }

  if (error instanceof Error) return error.message

  return fallback
}
