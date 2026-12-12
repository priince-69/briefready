import {
  api,
  isBackendConfigured,
  TOKEN_STORAGE_KEY,
  REFRESH_TOKEN_STORAGE_KEY,
  USER_STORAGE_KEY,
} from './api'
import type {
  AuthResponse,
  ChangePasswordPayload,
  LoginCredentials,
  RegisterPayload,
  UpdateProfilePayload,
  User,
} from '@/types/auth.types'

 

function normalizeUser(user: User): User {
  return {
    ...user,
    _id: user._id || user.id || '',
  }
}

function saveSession(
  user: User,
  token: string,
  refreshToken: string,
  rememberMe = true
): void {
  clearSession()

  const storage = rememberMe ? localStorage : sessionStorage
  storage.setItem(USER_STORAGE_KEY, JSON.stringify(normalizeUser(user)))
  storage.setItem(TOKEN_STORAGE_KEY, token)
  storage.setItem(REFRESH_TOKEN_STORAGE_KEY, refreshToken)
}


function clearSession(): void {
  localStorage.removeItem(TOKEN_STORAGE_KEY)
  localStorage.removeItem(REFRESH_TOKEN_STORAGE_KEY)
  localStorage.removeItem(USER_STORAGE_KEY)

  sessionStorage.removeItem(TOKEN_STORAGE_KEY)
  sessionStorage.removeItem(REFRESH_TOKEN_STORAGE_KEY)
  sessionStorage.removeItem(USER_STORAGE_KEY)
}

function ensureBackendConfigured(): void {
  if (!isBackendConfigured()) {
    throw new Error('Backend is not configured. Please check your VITE_API_URL.')
  }
}

export const authService = {
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    ensureBackendConfigured()

    const { data } = await api.post<AuthResponse>('/api/auth/login', {
      email: credentials.email,
      password: credentials.password,
    })

    if (!data.user || !data.token || !data.refreshToken) {
      throw new Error('Invalid authentication response from server.')
    }

    const user = normalizeUser(data.user)

    saveSession(
      user,
      data.token,
      data.refreshToken,
      credentials.rememberMe ?? true
    )

    return { ...data, user }
  },

  async register(payload: RegisterPayload): Promise<AuthResponse> {
    ensureBackendConfigured()

    const { data } = await api.post<AuthResponse>('/api/auth/register', {
      name: payload.name,
      email: payload.email,
      password: payload.password,
    })

    if (!data.user || !data.token || !data.refreshToken) {
      throw new Error('Invalid registration response from server.')
    }

    const user = normalizeUser(data.user)

    saveSession(user, data.token, data.refreshToken, true)

    return { ...data, user }
  },

  async logout(): Promise<void> {
    try {
      if (isBackendConfigured()) {
        await api.post('/api/auth/logout')
      }
    } finally {
      clearSession()
    }
  },

  async getMe(): Promise<User | null> {
    if (!isBackendConfigured()) {
      clearSession()
      return null
    }

    try {
      const { data } = await api.get<{ user?: User }>('/api/auth/me')

      if (!data.user) {
        clearSession()
        return null
      }

      const user = normalizeUser(data.user)

      const storage = localStorage.getItem(TOKEN_STORAGE_KEY)
        ? localStorage
        : sessionStorage

      storage.setItem(USER_STORAGE_KEY, JSON.stringify(user))

      return user
    } catch {
      clearSession()
      return null
    }
  },

  async updateProfile(payload: UpdateProfilePayload): Promise<User> {
    ensureBackendConfigured()

    const { data } = await api.put<{ user: User }>('/api/auth/me', payload)

    if (!data.user) {
      throw new Error('Invalid profile response from server.')
    }

    const user = normalizeUser(data.user)

    const storage = localStorage.getItem(TOKEN_STORAGE_KEY)
      ? localStorage
      : sessionStorage

    storage.setItem(USER_STORAGE_KEY, JSON.stringify(user))

    return user
  },

  async changePassword(
    payload: ChangePasswordPayload
  ): Promise<{ message: string }> {
    ensureBackendConfigured()

    const { data } = await api.put<{ message: string }>(
      '/api/auth/password',
      {
        currentPassword: payload.currentPassword,
        newPassword: payload.newPassword,
      }
    )

    clearSession()

    return data
  },
}
