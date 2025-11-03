import { useEffect, useState } from 'react'
import { signInWithPopup, onAuthStateChanged, signOut } from 'firebase/auth'
import type { User } from 'firebase/auth'
import { auth, googleProvider } from '../services/firebase'
import Button from './ui/Button'

export default function LoginButton() {
  const [user, setUser] = useState<User | null>(auth.currentUser)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => setUser(u))
    return () => unsub()
  }, [])

  const handleSignIn = async () => {
    try {
      setLoading(true)
      await signInWithPopup(auth, googleProvider)
    } catch (err) {
      console.error('Erro ao entrar com Google:', err)
      alert('Falha no login com Google. Veja o console para detalhes.')
    } finally {
      setLoading(false)
    }
  }

  const handleSignOut = async () => {
    try {
      setLoading(true)
      await signOut(auth)
    } catch (err) {
      console.error('Erro ao sair:', err)
      alert('Falha ao sair. Veja o console para detalhes.')
    } finally {
      setLoading(false)
    }
  }

  // Removido: ação de teste de API protegida

  if (!user) {
    return (
      <Button variant="primary" onClick={handleSignIn} disabled={loading}>
        {loading ? 'Entrando...' : 'Entrar com Google'}
      </Button>
    )
  }

  return (
    <div className="flex items-center gap-3">
      <span className="text-sm">Olá, {user.displayName || user.email}</span>
      {/* Botão "Testar API" removido */}
      <Button variant="primary" onClick={handleSignOut} disabled={loading}>
        {loading ? 'Saindo...' : 'Sair'}
      </Button>
    </div>
  )
}