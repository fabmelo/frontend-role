import { useEffect, useMemo, useState } from 'react'
import { isAxiosError } from 'axios'
import { useNavigate, useParams } from 'react-router-dom'
import { getRole, deleteRole, tsToDate, type Role, statusToLabel } from '../services/roles'
import LoadingSpinner from '../components/LoadingSpinner'
import Badge from '../components/ui/Badge'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faLocationDot, faClock, faRoad, faUsers, faShareNodes, faMapLocationDot, faTrash, faPenToSquare } from '@fortawesome/free-solid-svg-icons'
import { auth } from '../services/firebase'
import Modal from '../components/ui/Modal'
import { useToast } from '../hooks/useToast'

export default function RoleDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [role, setRole] = useState<Role | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false)
  const { addToast } = useToast()

  useEffect(() => {
    let mounted = true
    async function run() {
      try {
        setLoading(true)
        setError(null)
        if (!id) throw new Error('ID do rôle não informado')
        const data = await getRole(id)
        if (!mounted) return
        setRole(data)
      } catch (e: unknown) {
        console.error('[RoleDetail] getRole error:', e)
        if (!mounted) return
        const message = isAxiosError(e)
          ? ((e.response?.data as { error?: string })?.error ?? e.message)
          : e instanceof Error
          ? e.message
          : 'Falha ao carregar o rôle'
        setError(message)
      } finally {
        if (mounted) setLoading(false)
      }
    }
    run()
    return () => {
      mounted = false
    }
  }, [id])

  const isAuthor = useMemo(() => {
    const uid = auth.currentUser?.uid
    return !!(uid && role && role.authorId === uid)
  }, [role])

  const whenText = useMemo(() => {
    const d = tsToDate(role?.startTime)
    return d ? d.toLocaleString() : 'Data/horário não definido'
  }, [role])

  async function handleShare() {
    if (!role) return
    const url = `${location.origin}/roles/${role.id}`
    const text = `${role.title} em ${role.city}/${role.state} - ${whenText}`
    try {
      if (navigator.share) {
        await navigator.share({ title: role.title, text, url })
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(url)
        alert('Link copiado para a área de transferência!')
      } else {
        prompt('Copie o link do rôle:', url)
      }
    } catch (e) {
      console.warn('Compartilhamento cancelado ou falhou:', e)
    }
  }

  function handleOpenMap() {
    if (!role?.routeMapUrl) return
    window.open(role.routeMapUrl, '_blank', 'noopener')
  }

  async function confirmDelete() {
    if (!role) return
    try {
      setDeleting(true)
      await deleteRole(role.id)
      addToast({ type: 'success', message: 'Rôle excluído com sucesso.' })
      navigate('/roles')
    } catch (e: unknown) {
      console.error('[RoleDetail] deleteRole error:', e)
      const message = isAxiosError(e)
        ? ((e.response?.data as { error?: string })?.error ?? e.message)
        : e instanceof Error
        ? e.message
        : 'Falha ao excluir o rôle'
      addToast({ type: 'error', message })
    } finally {
      setDeleting(false)
      setConfirmDeleteOpen(false)
    }
  }

  if (loading) {
    return (
      <section className="py-10 flex justify-center">
        <LoadingSpinner />
      </section>
    )
  }

  if (error) {
    return (
      <section className="max-w-3xl mx-auto">
        <h2 className="text-xl font-semibold mb-2">Erro ao carregar o Rôle</h2>
        <p className="text-red-600">{error}</p>
      </section>
    )
  }

  if (!role) {
    return (
      <section className="max-w-3xl mx-auto">
        <h2 className="text-xl font-semibold mb-2">Rôle não encontrado</h2>
        <p className="text-gray-600">Verifique se o link está correto ou volte para a lista.</p>
      </section>
    )
  }

  return (
    <section className="min-h-screen w-full p-6">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="page-title">{role.title}</h1>
        <Badge variant="muted" className="text-xs">{statusToLabel(role.status)}</Badge>
      </div>

      <Card>
        <div className="grid gap-3 text-gray-800">
          <div className="flex items-center gap-2">
            <FontAwesomeIcon icon={faLocationDot} className="text-brand-primary" />
            <span>
              {role.city}/{role.state}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <FontAwesomeIcon icon={faClock} className="text-brand-primary" />
            <span>{whenText}</span>
          </div>
          <div className="flex items-center gap-2">
            <FontAwesomeIcon icon={faRoad} className="text-brand-primary" />
            <span>
              {role.distanceKm} km | tolerância: {role.toleranceMin} min
            </span>
          </div>
          <div className="flex items-center gap-2">
            <FontAwesomeIcon icon={faUsers} className="text-brand-primary" />
            <span>Ponto de encontro: {role.meetingPoint}</span>
          </div>
          {role.routeMapUrl && (
            <div className="flex items-center gap-2">
              <FontAwesomeIcon icon={faMapLocationDot} className="text-brand-primary" />
              <a href={role.routeMapUrl} target="_blank" rel="noreferrer" className="text-brand-primary underline">
                Ver rota/Mapa
              </a>
            </div>
          )}
        </div>
      </Card>

      {role.description && (
        <Card title="Descrição" className="mt-4">
          <p className="whitespace-pre-line text-gray-700">{role.description}</p>
        </Card>
      )}

      {/* Seção de imagens removida conforme decisão de eliminar o campo images da UI */}

      <div className="mt-6 flex flex-wrap gap-3">
        <Button variant="outline" className="w-full sm:w-auto" onClick={handleShare} leftIcon={faShareNodes}>
          Compartilhar
        </Button>
        {role.routeMapUrl && (
          <Button variant="outline" className="w-full sm:w-auto" onClick={handleOpenMap} leftIcon={faMapLocationDot}>
            Abrir no mapa
          </Button>
        )}
        {isAuthor && (
          <Button variant="primary" className="w-full sm:w-auto" onClick={() => navigate(`/roles/${role.id}/edit`)} leftIcon={faPenToSquare}>
            Editar
          </Button>
        )}
        {isAuthor && (
          <Button
            variant="ghost"
            className="w-full sm:w-auto text-red-600 hover:text-red-700"
            onClick={() => setConfirmDeleteOpen(true)}
            leftIcon={faTrash}
            loading={deleting}
          >
            Excluir
          </Button>
        )}
      </div>

      {isAuthor && (
        <p className="mt-2 text-sm text-gray-500">Você é o autor deste rôle. Ações de edição/exclusão estão disponíveis.</p>
      )}

      <Modal
        isOpen={confirmDeleteOpen}
        title="Confirmar exclusão"
        description="Tem certeza que deseja excluir este rôle? Esta ação não pode ser desfeita."
        confirmText="Excluir"
        cancelText="Cancelar"
        confirmVariant="danger"
        onConfirm={confirmDelete}
        onCancel={() => setConfirmDeleteOpen(false)}
      />
    </section>
  )
}