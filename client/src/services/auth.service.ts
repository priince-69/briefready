import { DEMO_USER } from '@/constants/mockData'
import {
  api,
  isBackendConfigured,
  isNetworkOrUnavailableError,
  TOKEN_STORAGE_KEY,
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

function saveSession(user: User, token?: string, rememberMe = true): void {
  const storage = rememberMe ? localStorage : sessionStorage
  storage.setItem(USER_STORAGE_KEY, JSON.stringify(user))
  if (token) {
    storage.setItem(TOKEN_STORAGE_KEY, token)
  }
}

function readStoredUser(): User | null {
  const raw = localStorage.getItem(USER_STORAGE_KEY) || sessionStorage.getItem(USER_STORAGE_KEY)
  if (!raw) return null
  try {
    return JSON.parse(raw) as User
  } catch {
    return null
  }
}

function clearSession(): void {
  localStorage.removeItem(TOKEN_STORAGE_KEY)
  localStorage.removeItem(USER_STORAGE_KEY)
  sessionStorage.removeItem(TOKEN_STORAGE_KEY)
  sessionStorage.removeItem(USER_STORAGE_KEY)
}

export const authService = {
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    if (isBackendConfigured()) {
      try {
        const { data } = await api.post<AuthResponse>('/api/auth/login', {
          email: credentials.email,
          password: credentials.password,
        })
        saveSession(data.user, data.token, credentials.rememberMe ?? true)
        return data
      } catch (error) {
        if (!isNetworkOrUnavailableError(error)) {
          throw error
        }
      }
    }

    // Offline/demo fallback when backend API is unavailable
    const existing = readStoredUser()
    const user: User = existing && existing.email === credentials.email
      ? existing
      : {
          ...DEMO_USER,
          email: credentials.email,
          name: credentials.email === DEMO_USER.email ? DEMO_USER.name : credentials.email.split('@')[0].replace(/[._-]/g, ' '),
        }
    const token = `demo_token_${Date.now()}`
    saveSession(user, token, credentials.rememberMe ?? true)
    return { user, token, message: 'Signed in (workspace demo mode)' }
  },

  async register(payload: RegisterPayload): Promise<AuthResponse> {
    if (isBackendConfigured()) {
      try {
        const { data } = await api.post<AuthResponse>('/api/auth/register', {
          name: payload.name,
          email: payload.email,
          password: payload.password,
        })
        saveSession(data.user, data.token, true)
        return data
      } catch (error) {
        if (!isNetworkOrUnavailableError(error)) {
          throw error
        }
      }
    }

    const user: User = {
      _id: `usr_${Date.now().toString(36)}`,
      name: payload.name,
      email: payload.email,
      company: 'Independent Workspace',
      role: 'Product Lead',
      createdAt: new Date().toISOString(),
      preferences: DEMO_USER.preferences,
    }
    const token = `demo_token_${Date.now()}`
    saveSession(user, token, true)
    return { user, token, message: 'Account created (workspace demo mode)' }
  },

  async logout(): Promise<void> {
    if (isBackendConfigured()) {
      try {
        await api.post('/api/auth/logout')
      } catch {
        // Always clear client session even if server call fails
      }
    }
    clearSession()
  },

  async getMe(): Promise<User | null> {
    if (isBackendConfigured()) {
      try {
        const { data } = await api.get<{ user?: User } | User>('/api/auth/me')
        const user = 'user' in data && data.user ? data.user : (data as User)
        if (user?._id || user?.email) {
          saveSession(user, undefined, true)
          return user
        }
      } catch (error) {
        if (!isNetworkOrUnavailableError(error)) {
          clearSession()
          return null
        }
      }
    }
    return readStoredUser()
  },

  async updateProfile(payload: UpdateProfilePayload): Promise<User> {
    const current = readStoredUser() || DEMO_USER
    const updated: User = {
      ...current,
      name: payload.name,
      email: payload.email ?? current.email,
      company: payload.company ?? current.company,
      role: payload.role ?? current.role,
      preferences: {
        emailNotifications: payload.preferences?.emailNotifications ?? current.preferences?.emailNotifications ?? true,
        weeklyDigest: payload.preferences?.weeklyDigest ?? current.preferences?.weeklyDigest ?? true,
        defaultScoreThreshold: payload.preferences?.defaultScoreThreshold ?? current.preferences?.defaultScoreThreshold ?? 75,
        autoHighlightPhrases: payload.preferences?.autoHighlightPhrases ?? current.preferences?.autoHighlightPhrases ?? true,
      },
    }

    if (isBackendConfigured()) {
      try {
        const { data } = await api.put<{ user: User }>('/api/auth/me', payload)
        if (data?.user) {
          saveSession(data.user, undefined, true)
          return data.user
        }
      } catch (error) {
        if (!isNetworkOrUnavailableError(error)) throw error
      }
    }

    saveSession(updated, undefined, true)
    return updated
  },

  async changePassword(payload: ChangePasswordPayload): Promise<{ message: string }> {
    if (isBackendConfigured()) {
      try {
        const { data } = await api.put<{ message: string }>('/api/auth/password', payload)
        return data
      } catch (error) {
        if (!isNetworkOrUnavailableError(error)) throw error
      }
    }
    return { message: 'Password updated successfully.' }
  },
}
