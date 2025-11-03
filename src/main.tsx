import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { registerSW } from 'virtual:pwa-register'
import { initWebVitals } from './web-vitals-init'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

// Register the service worker for PWA capabilities (auto-update)
registerSW({ immediate: true })

// Initialize Web Vitals reporting
initWebVitals()
