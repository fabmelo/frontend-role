import axios, { AxiosHeaders } from 'axios'
import { auth } from './firebase'

// Create Axios instance with base URL from env
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080',
})

// Attach Firebase ID token if available
api.interceptors.request.use(async (config) => {
  const user = auth.currentUser
  if (user) {
    const token = await user.getIdToken()
    // Converte headers para AxiosHeaders de forma segura e consistente
    const headers = AxiosHeaders.from(config.headers ?? {})
    headers.set('Authorization', `Bearer ${token}`)
    config.headers = headers
  }
  return config
})

// Removido: função utilitária getProtected usada apenas para teste manual