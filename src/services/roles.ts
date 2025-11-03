import { api } from './api'

export type FirestoreTimestamp = { _seconds: number; _nanoseconds: number }

export type Role = {
  id: string
  title: string
  state: string
  city: string
  distanceKm: number
  startTime?: string | FirestoreTimestamp
  toleranceMin: number
  meetingPoint: string
  description?: string
  routeMapUrl?: string
  status?: 'scheduled' | 'canceled' | 'done'
  authorId: string
  createdAt: FirestoreTimestamp
  updatedAt: FirestoreTimestamp
}

// Labels em Português para exibição de status na UI
export const STATUS_LABELS: Record<NonNullable<Role['status']>, string> = {
  scheduled: 'Agendado',
  canceled: 'Cancelado',
  done: 'Concluído',
}

export function statusToLabel(status?: Role['status']): string {
  if (!status) return STATUS_LABELS.scheduled
  return STATUS_LABELS[status] ?? STATUS_LABELS.scheduled
}

export function tsToDate(ts?: string | FirestoreTimestamp): Date | undefined {
  if (!ts) return undefined
  if (typeof ts === 'string') {
    const d = new Date(ts)
    return isNaN(d.getTime()) ? undefined : d
  }
  const ms = ts._seconds * 1000 + Math.floor(ts._nanoseconds / 1_000_000)
  return new Date(ms)
}

export async function listRoles(params: {
  state?: string
  city?: string
  order?: 'asc' | 'desc'
  limit?: number
  page?: number
  status?: Role['status'] | 'all'
  startFrom?: string
  startTo?: string
  cursorId?: string
  cursorStartTime?: string
}) {
  const { data } = await api.get<Role[]>('/api/roles', { params })
  return data
}

export async function getRole(id: string) {
  const { data } = await api.get<Role>(`/api/roles/${id}`)
  return data
}

export async function createRole(payload: Omit<Role, 'id' | 'authorId' | 'createdAt' | 'updatedAt'>) {
  const normalized = {
    ...payload,
    // Normaliza startTime vindo de inputs "datetime-local" para ISO com sufixo Z (UTC)
    startTime:
      typeof payload.startTime === 'string' && payload.startTime
        ? normalizeStartTime(payload.startTime)
        : payload.startTime,
  }
  const { data } = await api.post<Role>('/api/roles', normalized)
  return data
}

export async function updateRole(id: string, payload: Partial<Omit<Role, 'id' | 'authorId' | 'createdAt' | 'updatedAt'>>) {
  const normalized = {
    ...payload,
    startTime:
      typeof payload.startTime === 'string' && payload.startTime
        ? normalizeStartTime(payload.startTime)
        : payload.startTime,
  }
  const { data } = await api.put<Role>(`/api/roles/${id}`, normalized)
  return data
}

export async function deleteRole(id: string) {
  await api.delete(`/api/roles/${id}`)
}

export async function listMyRoles(params?: {
  order?: 'asc' | 'desc'
  limit?: number
  page?: number
  status?: Role['status'] | 'all'
  startFrom?: string
  startTo?: string
  cursorId?: string
  cursorStartTime?: string
}) {
  const { data } = await api.get<Role[]>('/api/roles/mine', { params })
  return data
}

// Helpers
function normalizeStartTime(input: string): string {
  // Quando recebemos do input type="datetime-local", o valor é no fuso local sem sufixo Z
  // Ex.: "2025-11-01T14:30". Convertemos para UTC ISO com Z para atender ao backend (z.string().datetime()).
  const d = new Date(input)
  // Se Date não conseguir parsear, retornamos a string original para evitar corromper o payload
  return isNaN(d.getTime()) ? input : d.toISOString()
}