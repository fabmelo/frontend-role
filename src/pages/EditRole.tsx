import { useEffect, useMemo, useState } from 'react'
import { isAxiosError } from 'axios'
import { useNavigate, useParams } from 'react-router-dom'
import RoleForm, { type RoleFormValues } from '../components/RoleForm'
import LoadingSpinner from '../components/LoadingSpinner'
import LoginButton from '../components/LoginButton'
import Button from '../components/ui/Button'
// removido: import não utilizado de auth
import { getRole, updateRole, tsToDate, type Role } from '../services/roles'
// removidos: serviços de storage e modal, já que não haverá mais gestão de imagens
import { useToast } from '../hooks/useToast'
import { useAuth } from '../hooks/useAuth'

function toDatetimeLocalValue(date?: Date): string {
  if (!date) return ''
  const pad = (n: number) => String(n).padStart(2, '0')
  const y = date.getFullYear()
  const m = pad(date.getMonth() + 1)
  const d = pad(date.getDate())
  const hh = pad(date.getHours())
  const mm = pad(date.getMinutes())
  return `${y}-${m}-${d}T${hh}:${mm}`
}

export default function EditRole() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user, loading: authLoading } = useAuth()
  const [role, setRole] = useState<Role | null>(null)
  const [loadingRole, setLoadingRole] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const { addToast } = useToast()

  useEffect(() => {
    let active = true
    async function run() {
      try {
        setLoadingRole(true)
        setError(null)
        if (!id) throw new Error('ID do rôle não informado')
        const data = await getRole(id)
        if (!active) return
        setRole(data)
      } catch (e: unknown) {
        if (!active) return
        console.error('[EditRole] getRole error:', e)
        const message = isAxiosError(e)
          ? ((e.response?.data as { error?: string })?.error ?? e.message)
          : e instanceof Error
          ? e.message
          : 'Falha ao carregar o rôle'
        setError(message)
      } finally {
        if (active) setLoadingRole(false)
      }
    }
    run()
    return () => {
      active = false
    }
  }, [id])

  const isAuthor = useMemo(() => {
    const uid = user?.uid
    return !!(uid && role && role.authorId === uid)
  }, [role, user])

  if (authLoading) {
    return (
      <section className="py-10 flex justify-center">
        <LoadingSpinner />
      </section>
    )
  }

  if (!user) {
    return (
      <section className="max-w-4xl mx-auto">
        <h2 className="text-xl font-semibold mb-3">Editar Rôle</h2>
        <p className="mb-3">Para editar um rôle, você precisa entrar com sua conta Google.</p>
        <LoginButton />
      </section>
    )
  }

  if (error) {
    return (
      <section className="max-w-4xl mx-auto">
        <h2 className="text-xl font-semibold mb-3">Erro ao carregar o Rôle</h2>
        <p className="error-text">{error}</p>
      </section>
    )
  }

  if (loadingRole) {
    return (
      <section className="py-10 flex justify-center">
        <LoadingSpinner />
      </section>
    )
  }

  if (!role) {
    return (
      <section className="max-w-4xl mx-auto">
        <h2 className="text-xl font-semibold mb-3">Rôle não encontrado</h2>
        <Button variant="outline" onClick={() => navigate('/roles')}>Voltar para lista</Button>
      </section>
    )
  }

  if (!isAuthor) {
    return (
      <section className="max-w-4xl mx-auto">
        <h2 className="text-xl font-semibold mb-3">Sem autorização</h2>
        <p className="mb-3">Você não é o autor deste rôle e, portanto, não pode editá-lo.</p>
        <Button variant="outline" onClick={() => navigate(`/roles/${role.id}`)}>Voltar para o detalhe</Button>
      </section>
    )
  }

  const initialValues: RoleFormValues = {
    title: role.title,
    state: role.state,
    city: role.city,
    distanceKm: String(role.distanceKm),
    startTime: toDatetimeLocalValue(tsToDate(role.startTime)),
    toleranceMin: String(role.toleranceMin),
    meetingPoint: role.meetingPoint,
    description: role.description || '',
    routeMapUrl: role.routeMapUrl || '',
  }

  // Gestão de imagens foi removida

  async function handleSubmit(values: RoleFormValues) {
    if (!role) return
    setSubmitting(true)
    try {
      // Monta payload de atualização (sem campo de imagens)
      const payload = {
        title: values.title,
        state: values.state,
        city: values.city,
        distanceKm: Number(values.distanceKm),
        startTime: values.startTime,
        toleranceMin: Number(values.toleranceMin),
        meetingPoint: values.meetingPoint,
        description: values.description || undefined,
        routeMapUrl: values.routeMapUrl || undefined,
      }

      // Atualiza no backend (autorização garantida pelo servidor)
      await updateRole(role.id, payload)
      addToast({ type: 'success', message: 'Rôle atualizado com sucesso!' })
      navigate(`/roles/${role.id}`)
    } catch (e: unknown) {
      console.error('Erro ao atualizar rôle:', e)
      const message = isAxiosError(e)
        ? ((e.response?.data as { error?: string })?.error ?? e.message)
        : e instanceof Error
        ? e.message
        : 'Falha ao atualizar o rôle'
      addToast({ type: 'error', message })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="min-h-screen w-full p-6">
      <h1 className="page-title">Editar Rôle</h1>
      <RoleForm initialValues={initialValues} onSubmit={handleSubmit} submitting={submitting} submitLabel="Salvar alterações" />
    </section>
  )
}