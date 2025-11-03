import { api } from './api'

export type WebVitalMetric = {
  name: string
  value: number
  id: string
  delta?: number
  rating?: 'good' | 'needs-improvement' | 'poor'
  navigationType?: string
  url?: string
  userAgent?: string
}

export async function reportWebVital(metric: WebVitalMetric) {
  try {
    await api.post('/api/metrics/web-vitals', metric)
  } catch (e) {
    // Non-blocking: log locally
    console.warn('Falha ao reportar Web Vital', e)
  }
}