import { onCLS, onLCP, onINP, onTTFB } from 'web-vitals'
import type { Metric } from 'web-vitals'
import { reportWebVital } from './services/metrics'

function send(name: string, metric: Metric & { navigationType?: string }) {
  const payload = {
    name,
    value: metric.value,
    id: metric.id,
    delta: metric.delta,
    rating: metric.rating,
    navigationType: metric.navigationType,
    url: window.location.href,
    userAgent: navigator.userAgent,
  }
  // Log for local debugging
  console.debug('[WebVital]', payload)
  // Send to backend (non-blocking)
  reportWebVital(payload)
}

export function initWebVitals() {
  onCLS((m) => send('CLS', m))
  onLCP((m) => send('LCP', m))
  onINP((m) => send('INP', m))
  onTTFB((m) => send('TTFB', m))
}