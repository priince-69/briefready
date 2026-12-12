
export interface UserPreferences {
  emailNotifications: boolean
  weeklyDigest: boolean
  defaultScoreThreshold: number
  autoHighlightPhrases: boolean
}

export interface User {
  _id: string
  id?: string
  name: string
  email: string
  role?: string
  company?: string
  createdAt?: string
  preferences?: UserPreferences
}

export interface LoginCredentials {
  email: string
  password: string
  rememberMe?: boolean
}

export interface RegisterPayload {
  name: string
  email: string
  password: string
  confirmPassword: string
}

export interface UpdateProfilePayload {
  name: string
  email?: string
  company?: string
  role?: string
  preferences?: Partial<UserPreferences>
}

export interface ChangePasswordPayload {
  currentPassword: string
  newPassword: string
  confirmNewPassword: string
}

export interface AuthResponse {
  user: User
  token: string
  refreshToken: string
  message?: string
}
