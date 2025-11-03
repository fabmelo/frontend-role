import { useState } from 'react'
import { isAxiosError } from 'axios'
import { useNavigate } from 'react-router-dom'
import RoleForm, { type RoleFormValues } from '../components/RoleForm'
import LoadingSpinner from '../components/LoadingSpinner'
import LoginButton from '../components/LoginButton'
// removido: import não utilizado de auth
import { createRole, type Role } from '../services/roles'
import { useToast } from '../hooks/useToast'
import { useAuth } from '../hooks/useAuth'

export default function CreateRole() {
  const navigate = useNavigate()
  const [submitting, setSubmitting] = useState(false)
  const { addToast } = useToast()
  const { user, loading } = useAuth()

  async function handleSubmit(values: RoleFormValues) {
    if (!user) {
      addToast({ type: 'error', message: 'Você precisa estar autenticado para criar um rôle.' })
      return
    }
    setSubmitting(true)
    try {
      // Cria o rôle (sem upload de imagens) para obter o ID
      const payload: Omit<Role, 'id' | 'authorId' | 'createdAt' | 'updatedAt'> = {
        title: values.title,
        state: values.state,
        city: values.city,
        distanceKm: Number(values.distanceKm),
        startTime: values.startTime,
        toleranceMin: Number(values.toleranceMin),
        meetingPoint: values.meetingPoint,
        description: values.description || undefined,
        routeMapUrl: values.routeMapUrl || undefined,
        status: 'scheduled',
      }
      const created = await createRole(payload)

      addToast({ type: 'success', message: 'Rôle criado com sucesso!' })
      navigate(`/roles/${created.id}`)
    } catch (e: unknown) {
      console.error('Erro ao criar rôle:', e)
      const message = isAxiosError(e)
        ? ((e.response?.data as { error?: string })?.error ?? e.message)
        : e instanceof Error
        ? e.message
        : 'Falha ao criar o rôle'
      addToast({ type: 'error', message })
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <section className="min-h-screen w-full p-6 flex justify-center">
        <LoadingSpinner />
      </section>
    )
  }

  if (!user) {
    return (
      <section className="min-h-screen w-full p-6">
        <h1 className="page-title">Criação de Rôle</h1>
        <p className="mb-3">Para criar um rôle, você precisa entrar com sua conta Google.</p>
        <LoginButton />
      </section>
    )
  }

  return (
    <section className="min-h-screen w-full p-6">
      <h1 className="page-title">Criar novo Rôle</h1>
      <RoleForm onSubmit={handleSubmit} submitting={submitting} submitLabel="Criar Rôle" />
    </section>
  )
}