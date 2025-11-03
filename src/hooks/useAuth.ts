import { useEffect, useState } from 'react'
import { onAuthStateChanged, getIdToken, type User } from 'firebase/auth'
import { auth } from '../services/firebase'

/**
 * useAuth
 * - Centraliza estado de autenticação (usuário e carregamento)
 * - Expõe utilitário para obter o ID Token atual (com force refresh opcional)
 */
export function useAuth() {
  const [user, setUser] = useState<User | null>(auth.currentUser)
  const [loading, setLoading] = useState<boolean>(!auth.currentUser)

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u)
      setLoading(false)
    })
    return () => unsub()
  }, [])

  async function getUserIdToken(forceRefresh = false) {
    if (!auth.currentUser) return null
    try {
      const token = await getIdToken(auth.currentUser, forceRefresh)
      return token
    } catch (e) {
      console.warn('[useAuth] getUserIdToken failed', e)
      return null
    }
  }

  return { user, loading, getUserIdToken }
}