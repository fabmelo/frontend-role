import { api } from './api'

export type MeUser = {
  uid: string
  email: string | null
  displayName: string | null
  phoneNumber: string | null
  photoURL: string | null
  emailVerified: boolean
  disabled: boolean
  customClaims: Record<string, unknown>
  providerData: Array<{ providerId: string; uid: string }>
}

export async function getMe(): Promise<MeUser> {
  const { data } = await api.get<MeUser>('/api/auth/me')
  return data
}