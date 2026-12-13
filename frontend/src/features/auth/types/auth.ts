export type UserRole = 'user' | 'admin'

export interface PublicUser {
  id: string
  name: string
  email: string
  role: UserRole
}

export interface AuthResult {
  token: string
  user: PublicUser
}

export interface AuthCredentials {
  email: string
  password: string
}

export interface RegistrationDetails extends AuthCredentials {
  name: string
}

export interface ApiEnvelope<T> {
  success: boolean
  data: T
}
