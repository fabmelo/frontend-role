import { useIBGE } from '../hooks/useIBGE'
import StateSelector from '../components/StateSelector'
import CitySelector from '../components/CitySelector'
import { useEffect, useState } from 'react'
import type { CSSProperties, ReactElement } from 'react'
import { listRoles, tsToDate, type Role, statusToLabel } from '../services/roles'
// import LoadingSpinner from '../components/LoadingSpinner'
import RoleCard from '../components/RoleCard'
import * as ReactWindow from 'react-window'
// Tipos auxiliares para evitar dependência direta dos tipos de react-window
type ItemRenderer = (args: { index: number; style: CSSProperties }) => ReactElement
type VirtualListProps = {
  height: number
  itemCount: number
  itemSize: number
  width: number | string
  children: ItemRenderer
}
// Alguns ambientes de bundle não expõem named exports corretamente em runtime;
// usamos uma asserção para obter o componente e manter tipagem local segura.
const VirtualList = (ReactWindow as unknown as { FixedSizeList: React.ComponentType<VirtualListProps> }).FixedSizeList
import { useSearchParams } from 'react-router-dom'
import { useRef } from 'react'
import Button from '../components/ui/Button'
import Select from '../components/ui/Select'
import Input from '../components/ui/Input'
import Card from '../components/ui/Card'
import { usePWA } from '../hooks/usePWA'

export default function RoleList() {
  const { online, installed } = usePWA()
  const {
    states,
    cities,
    selectedUF,
    selectedCity,
    loadingStates,
    loadingCities,
    error,
    setSelectedUF,
    setSelectedCity,
  } = useIBGE()

  const [roles, setRoles] = useState<Role[]>([])
  const [loadingRoles, setLoadingRoles] = useState(false)
  const [rolesError, setRolesError] = useState('')
  const [searchParams, setSearchParams] = useSearchParams()
  const [order, setOrder] = useState<'asc' | 'desc'>(() => (searchParams.get('order') === 'asc' ? 'asc' : 'desc'))
  const [limit] = useState<number>(() => Number(searchParams.get('limit') || 12))
  const [status, setStatus] = useState<'scheduled' | 'canceled' | 'done' | 'all'>(() => {
    const s = searchParams.get('status')
    return s === 'scheduled' || s === 'canceled' || s === 'done' || s === 'all' ? s : 'all'
  })
  const [startFrom, setStartFrom] = useState<string>(() => searchParams.get('startFrom') || '')
  const [startTo, setStartTo] = useState<string>(() => searchParams.get('startTo') || '')
  const [cursorId, setCursorId] = useState<string | undefined>(undefined)
  const [hasMore, setHasMore] = useState<boolean>(true)
  const [loadingMore, setLoadingMore] = useState<boolean>(false)
  const [refreshKey, setRefreshKey] = useState<number>(0)

  // Live region e hápticos
  const [liveMessage, setLiveMessage] = useState<string>('')
  const [hapticsEnabled, setHapticsEnabled] = useState<boolean>(() => {
    try {
      const raw = localStorage.getItem('roleHapticsEnabled')
      return raw ? JSON.parse(raw) === true : true
    } catch {
      return true
    }
  })

  function announce(message: string, vibrate = true) {
    setLiveMessage(message)
    if (vibrate && hapticsEnabled) {
      const nv = navigator as Navigator & { vibrate?: (pattern: number | number[]) => boolean }
      try {
        nv.vibrate?.(20)
      } catch {
        void 0
      }
    }
  }

  useEffect(() => {
    try {
      localStorage.setItem('roleHapticsEnabled', JSON.stringify(hapticsEnabled))
    } catch {
      void 0
    }
  }, [hapticsEnabled])

  // Favoritos de filtros
  type FiltersSnapshot = {
    selectedUF: string
    selectedCity: string
    order: 'asc' | 'desc'
    status: 'scheduled' | 'canceled' | 'done' | 'all'
    startFrom: string
    startTo: string
    limit: number
  }

  type Favorite = { id: string; name: string; filters: FiltersSnapshot }
  const [favorites, setFavorites] = useState<Favorite[]>(() => {
    try {
      const raw = localStorage.getItem('roleFiltersFavorites')
      return raw ? (JSON.parse(raw) as Favorite[]) : []
    } catch {
      return []
    }
  })
  const [favoriteName, setFavoriteName] = useState<string>('')
  const [selectedFavoriteId, setSelectedFavoriteId] = useState<string>('')

  useEffect(() => {
    try {
      localStorage.setItem('roleFiltersFavorites', JSON.stringify(favorites))
    } catch {
      void 0
    }
  }, [favorites])

  function generateId() {
    return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
  }

  function saveCurrentFiltersAsFavorite() {
    const name = favoriteName.trim() || `${selectedUF || 'UF'}-${selectedCity || 'Cidade'} (${status})`
    const fav: Favorite = {
      id: generateId(),
      name,
      filters: { selectedUF, selectedCity, order, status, startFrom, startTo, limit },
    }
    setFavorites((prev) => [...prev, fav])
    setFavoriteName('')
    announce('Favorito salvo')
  }

  function applyFavorite(id: string) {
    const fav = favorites.find((f) => f.id === id)
    if (!fav) return
    const f = fav.filters
    setSelectedUF(f.selectedUF)
    setSelectedCity(f.selectedCity)
    setOrder(f.order)
    setStatus(f.status)
    setStartFrom(f.startFrom)
    setStartTo(f.startTo)
    announce(`Favorito aplicado: ${fav.name}`)
  }

  function removeFavorite(id: string) {
    setFavorites((prev) => prev.filter((f) => f.id !== id))
    announce('Favorito removido')
  }

  // Pull-to-refresh quando PWA instalado
  const [isPulling, setIsPulling] = useState(false)
  const [pullStartY, setPullStartY] = useState<number>(0)
  const [pullDistance, setPullDistance] = useState<number>(0)

  function onTouchStart(e: React.TouchEvent) {
    if (!installed) return
    if (window.scrollY > 0) return
    setIsPulling(true)
    setPullStartY(e.touches[0].clientY)
    setPullDistance(0)
  }

  function onTouchMove(e: React.TouchEvent) {
    if (!isPulling) return
    const delta = e.touches[0].clientY - pullStartY
    if (delta > 0) setPullDistance(Math.min(delta, 120))
  }

  function onTouchEnd() {
    if (!isPulling) return
    const threshold = 60
    if (pullDistance > threshold && window.scrollY <= 0) {
      setRefreshKey((k) => k + 1)
      announce('Lista atualizada', true)
      try {
        const nv = navigator as Navigator & { vibrate?: (pattern: number | number[]) => boolean }
        nv.vibrate?.([10, 30])
      } catch {
        void 0
      }
    }
    setIsPulling(false)
    setPullDistance(0)
  }

  // Initialize filters from URL (query params) on first render, mantendo dependências corretas
  const didInitFromURL = useRef(false)
  useEffect(() => {
    if (didInitFromURL.current) return
    didInitFromURL.current = true
    const stateQP = searchParams.get('state') || ''
    const cityQP = searchParams.get('city') || ''
    if (stateQP && stateQP !== selectedUF) setSelectedUF(stateQP)
    if (cityQP && cityQP !== selectedCity) setSelectedCity(cityQP)
  }, [searchParams, selectedUF, selectedCity, setSelectedUF, setSelectedCity])

  // Load roles when filters change (basic filtering)
  useEffect(() => {
    let active = true
    setLoadingRoles(true)
    // Update query params to persist filters and pagination
    const params: Record<string, string> = {}
    if (selectedUF) params.state = selectedUF
    if (selectedCity) params.city = selectedCity
    if (order) params.order = order
    if (limit) params.limit = String(limit)
    if (status) params.status = status
    if (startFrom) params.startFrom = startFrom
    if (startTo) params.startTo = startTo
    setSearchParams(params, { replace: true })

    listRoles({
      state: selectedUF || undefined,
      city: selectedCity || undefined,
      order,
      limit,
      status: status !== 'all' ? status : undefined,
      startFrom: startFrom || undefined,
      startTo: startTo || undefined,
    })
      .then((data) => {
        if (!active) return
        setRoles(data)
        // Cache simples em localStorage para modo offline
        try {
          const cache = { roles: data, filters: { selectedUF, selectedCity, order, limit, status, startFrom, startTo } }
          localStorage.setItem('rolesCache', JSON.stringify(cache))
        } catch (e) {
          // Falhou ao salvar cache (p.ex. quota excedida)
          if (import.meta.env.DEV) {
            console.debug('Falha ao salvar rolesCache:', e)
          }
        }
        // Update cursor and hasMore based on data length
        const last = data[data.length - 1]
        setCursorId(last ? last.id : undefined)
        setHasMore(data.length === limit)
      })
      .catch((e: unknown) => {
        if (!active) return
        const message = e instanceof Error ? e.message : 'Falha ao carregar rôles'
        setRolesError(message)
        // Se offline, tenta recuperar do cache
        if (!online) {
          try {
            const raw = localStorage.getItem('rolesCache')
            if (raw) {
              const parsed = JSON.parse(raw)
              setRoles(parsed.roles || [])
              setHasMore(false)
            }
          } catch (e) {
            if (import.meta.env.DEV) {
              console.debug('Falha ao recuperar rolesCache:', e)
            }
          }
      }
      })
      .finally(() => {
        if (!active) return
        setLoadingRoles(false)
      })
    return () => {
      active = false
    }
  }, [selectedUF, selectedCity, order, limit, status, startFrom, startTo, setSearchParams, online, refreshKey])

  // Reset roles when filters change (UF/city/order/status/date range)
  useEffect(() => {
    setRoles([])
    setCursorId(undefined)
    setHasMore(true)
  }, [selectedUF, selectedCity, order, status, startFrom, startTo])

  async function loadMore() {
    if (!hasMore || loadingMore) return
    setLoadingMore(true)
    try {
      const lastCurrent = roles.length > 0 ? roles[roles.length - 1] : undefined
      const cursorStartISO = lastCurrent ? tsToDate(lastCurrent.startTime)?.toISOString() : undefined
      const data = await listRoles({
        state: selectedUF || undefined,
        city: selectedCity || undefined,
        order,
        limit,
        status: status !== 'all' ? status : undefined,
        startFrom: startFrom || undefined,
        startTo: startTo || undefined,
        cursorId: cursorId,
        // Para paginação estável, enviar cursorStartTime quando disponível, como ISO string
        cursorStartTime: cursorStartISO,
      })
      setRoles((prev) => [...prev, ...data])
      const last = data[data.length - 1]
      setCursorId(last ? last.id : undefined)
      setHasMore(data.length === limit)
    } catch (e: unknown) {
      const message = e instanceof Error ? e.message : 'Falha ao carregar mais rôles'
      setRolesError(message)
    } finally {
      setLoadingMore(false)
    }
  }

  return (
    <section
      className="min-h-screen w-full p-6 grid gap-4"
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
    >
      <div aria-live="polite" aria-atomic="true" className="sr-only">{liveMessage}</div>
      {installed && (
        <div
          className="text-center text-xs text-gray-600 transition-all"
          style={{ height: isPulling ? Math.max(0, pullDistance / 2) : 0 }}
        >
          {isPulling ? 'Solte para atualizar…' : ''}
        </div>
      )}
<h1 className="page-title">Rôles por Estado e Cidade</h1>
      <p className="page-subtitle">Filtre usando dados oficiais do IBGE. Primeiro selecione a UF, depois a cidade.</p>

      <div className="grid gap-4 md:grid-cols-2">
        <StateSelector
          states={states}
          value={selectedUF}
          onChange={(uf) => {
            setSelectedUF(uf)
            // Auto-clear city when UF changes via user interaction
            setSelectedCity('')
          }}
          loading={loadingStates}
          error={error}
        />
        <CitySelector
          cities={cities}
          value={selectedCity}
          onChange={setSelectedCity}
          loading={loadingCities}
          disabled={!selectedUF || loadingCities}
          error={error}
          helperText={!selectedUF ? 'Selecione primeiro uma UF' : loadingCities ? 'Carregando lista de cidades da UF selecionada…' : undefined}
        />
      </div>

      {selectedUF && selectedCity && (
        <div className="text-sm text-gray-700">
          Seleção: <span className="font-medium">{selectedUF}</span> / <span className="font-medium">{selectedCity}</span>
        </div>
      )}

      {/* Controles de filtro, chips e favoritos */}
      <Card className="bg-white">
        <div className="grid gap-3 md:grid-cols-2 items-end">
          <div className="grid gap-3 md:grid-cols-[auto,1fr] items-end">
            <Button
              variant="outline"
              className="w-full md:w-auto"
              onClick={() => setOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'))}
              aria-label="Alternar ordenação"
            >
              Ordenar por horário ({order})
            </Button>
            <Select
              label="Status"
              className="w-full"
              value={status}
              onChange={(e) => setStatus(e.target.value as 'scheduled' | 'canceled' | 'done' | 'all')}
              options={[
                { value: 'all', label: 'Todos' },
                { value: 'scheduled', label: 'Agendado' },
                { value: 'done', label: 'Concluído' },
                { value: 'canceled', label: 'Cancelado' },
              ]}
            />
          </div>
          <div className="grid gap-3 md:grid-cols-2 items-end">
            <Input
              type="datetime-local"
              label="Início de"
              className="w-full"
              value={startFrom}
              onChange={(e) => setStartFrom(e.target.value)}
            />
            <Input
              type="datetime-local"
              label="Início até"
              className="w-full"
              value={startTo}
              onChange={(e) => setStartTo(e.target.value)}
            />
          </div>
          <div className="md:col-span-2">
            <Button
              variant="outline"
              className="w-full md:w-auto"
              onClick={() => {
                setSelectedUF('')
                setSelectedCity('')
                setStatus('all')
                setStartFrom('')
                setStartTo('')
                setOrder('desc')
                announce('Filtros limpos')
              }}
            >
              Limpar filtros
            </Button>
          </div>
          {/* Chips dos filtros ativos */}
          <div className="md:col-span-2 flex flex-wrap gap-2 mt-2">
            {selectedUF && (
              <Button
                variant="ghost"
                size="sm"
                className="rounded-full text-xs px-2 py-1"
                onClick={() => {
                  setSelectedUF('')
                  setSelectedCity('')
                  announce('UF removida')
                }}
                aria-label={`Remover filtro UF ${selectedUF}`}
              >
                UF: {selectedUF} ×
              </Button>
            )}
            {selectedCity && (
              <Button
                variant="ghost"
                size="sm"
                className="rounded-full text-xs px-2 py-1"
                onClick={() => {
                  setSelectedCity('')
                  announce('Cidade removida')
                }}
                aria-label={`Remover filtro Cidade ${selectedCity}`}
              >
                Cidade: {selectedCity} ×
              </Button>
            )}
            {status !== 'all' && (
              <Button
                variant="ghost"
                size="sm"
                className="rounded-full text-xs px-2 py-1"
                onClick={() => {
                  setStatus('all')
                  announce('Status removido')
                }}
                aria-label={`Remover filtro Status ${statusToLabel(status as Role['status'])}`}
              >
                Status: {statusToLabel(status as Role['status'])} ×
              </Button>
            )}
            {startFrom && (
              <Button
                variant="ghost"
                size="sm"
                className="rounded-full text-xs px-2 py-1"
                onClick={() => {
                  setStartFrom('')
                  announce('Filtro de início removido')
                }}
                aria-label={`Remover filtro Início de ${startFrom}`}
              >
                De: {startFrom} ×
              </Button>
            )}
            {startTo && (
              <Button
                variant="ghost"
                size="sm"
                className="rounded-full text-xs px-2 py-1"
                onClick={() => {
                  setStartTo('')
                  announce('Filtro de início até removido')
                }}
                aria-label={`Remover filtro Início até ${startTo}`}
              >
                Até: {startTo} ×
              </Button>
            )}
            <Button
              variant="ghost"
              size="sm"
              className="rounded-full text-xs px-2 py-1"
              onClick={() => {
                setOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'))
                announce('Ordenação alternada')
              }}
              aria-label={`Alternar ordenação (${order})`}
            >
              Ordem: {order}
            </Button>
          </div>

          {/* Favoritos de filtros */}
          <div className="md:col-span-2 grid gap-3 md:grid-cols-[2fr,auto,1fr,auto] items-end mt-2">
            <Input
              label="Nome do favorito"
              className="w-full"
              value={favoriteName}
              onChange={(e) => setFavoriteName(e.target.value)}
              placeholder="Ex.: SP/São Paulo - Concluídos"
            />
            <Button variant="primary" className="w-full md:w-auto" onClick={saveCurrentFiltersAsFavorite}>
              Salvar favorito
            </Button>
            <Select
              label="Favoritos"
              className="w-full"
              value={selectedFavoriteId}
              onChange={(e) => setSelectedFavoriteId(e.target.value)}
              options={[{ value: '', label: 'Selecione um favorito' }, ...favorites.map((f) => ({ value: f.id, label: f.name }))]}
            />
            <div className="flex gap-2">
              <Button
                variant="primary"
                className="w-full md:w-auto"
                onClick={() => selectedFavoriteId && applyFavorite(selectedFavoriteId)}
                disabled={!selectedFavoriteId}
              >
                Aplicar
              </Button>
              <Button
                variant="ghost"
                className="w-full md:w-auto"
                onClick={() => selectedFavoriteId && removeFavorite(selectedFavoriteId)}
                disabled={!selectedFavoriteId}
              >
                Remover
              </Button>
            </div>
          </div>

          <div className="md:col-span-2">
            <Button
              variant="outline"
              className="w-full md:w-auto"
              onClick={() => setHapticsEnabled((v) => !v)}
              aria-pressed={hapticsEnabled}
            >
              Hápticos: {hapticsEnabled ? 'Ativados' : 'Desativados'}
            </Button>
          </div>
        </div>
      </Card>

      <div className="mt-4">
        <h3 className="text-lg font-semibold mb-2">Rôles</h3>
        {!online && (
          <p className="text-xs text-gray-500">Modo offline: exibindo dados mais recentes do cache quando disponíveis.</p>
        )}
        {loadingRoles && (
          <div className="grid gap-4 md:grid-cols-2">
            {Array.from({ length: Math.max(6, limit) }).map((_, i) => (
              <div key={i} className="rounded-lg border p-4 animate-pulse space-y-3">
                <div className="h-4 bg-gray-200 rounded w-1/2" />
                <div className="h-3 bg-gray-200 rounded w-1/3" />
                <div className="h-24 bg-gray-200 rounded" />
                <div className="h-4 bg-gray-200 rounded w-1/4" />
              </div>
            ))}
          </div>
        )}
        {rolesError && <p className="text-red-600">{rolesError}</p>}
        {!loadingRoles && !rolesError && roles.length === 0 && (
          <p className="text-gray-600">Nenhum rôle encontrado para os filtros selecionados.</p>
        )}
        {roles.length === 0 ? (
          <div className="text-center text-sm text-gray-600 py-8">Nenhum rôle encontrado para os filtros selecionados.</div>
        ) : (
          <div>
            {/* Virtualização para listas grandes */}
            {roles.length > 30 ? (
              <VirtualList
                height={Math.min(600, roles.length * 140)}
                itemCount={roles.length}
                itemSize={140}
                width={'100%'}
              >
                {({ index, style }: { index: number; style: CSSProperties }) => (
                  <div style={style}>
                    <RoleCard role={roles[index]} />
                  </div>
                )}
              </VirtualList>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {roles.map((role) => (
                  <RoleCard key={role.id} role={role} />
                ))}
              </div>
            )}
          </div>
        )}
        {/* Cursor-based pagination */}
        <div className="flex items-center gap-2 mt-4">
          <Button
            variant="primary"
            className="w-full md:w-auto"
            onClick={() => {
              announce('Carregar mais resultados')
              loadMore()
            }}
            disabled={!hasMore || loadingMore}
          >
            {loadingMore ? 'Carregando…' : hasMore ? 'Carregar mais' : 'Não há mais resultados'}
          </Button>          
        </div>
        <div className="flex items-center gap-2 mt-4">
            <span className="text-sm text-gray-600">Exibindo {roles.length} resultados</span>
        </div>
      </div>
    </section>
  )
}