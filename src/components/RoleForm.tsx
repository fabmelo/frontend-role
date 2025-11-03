import { useEffect, useState } from 'react'
import Input from './ui/Input'
import Button from './ui/Button'
import Card from './ui/Card'
import StateSelector from './StateSelector'
import CitySelector from './CitySelector'
import { useIBGE } from '../hooks/useIBGE'

export type RoleFormValues = {
  title: string
  state: string
  city: string
  distanceKm: string
  startTime: string
  toleranceMin: string
  meetingPoint: string
  description?: string
  routeMapUrl?: string
}

type Props = {
  initialValues?: Partial<RoleFormValues>
  onSubmit: (values: RoleFormValues) => Promise<void> | void
  submitting?: boolean
  submitLabel?: string
}

export default function RoleForm({ initialValues = {}, onSubmit, submitting, submitLabel = 'Criar Rôle' }: Props) {
  const [values, setValues] = useState<RoleFormValues>({
    title: initialValues.title || '',
    state: initialValues.state || '',
    city: initialValues.city || '',
    distanceKm: initialValues.distanceKm || '',
    startTime: initialValues.startTime || '',
    toleranceMin: initialValues.toleranceMin || '',
    meetingPoint: initialValues.meetingPoint || '',
    description: initialValues.description || '',
    routeMapUrl: initialValues.routeMapUrl || '',
  })
  const [error, setError] = useState<string>('')

  const ibge = useIBGE()
  // Inicializa a UF selecionada a partir dos valores iniciais, evitando dependências faltantes
  useEffect(() => {
    if (values.state && ibge.selectedUF !== values.state) {
      ibge.setSelectedUF(values.state)
    }
  }, [values.state, ibge.selectedUF, ibge])

  useEffect(() => {
    setValues((prev) => ({ ...prev, state: ibge.selectedUF, city: ibge.selectedCity }))
  }, [ibge.selectedUF, ibge.selectedCity])

  function setField<K extends keyof RoleFormValues>(key: K, val: RoleFormValues[K]) {
    setValues((prev) => ({ ...prev, [key]: val }))
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError('')
    if (!values.title || !values.state || !values.city || !values.distanceKm || !values.startTime || !values.meetingPoint) {
      setError('Preencha os campos obrigatórios.')
      return
    }
    // Validação básica de URL (quando fornecida)
    if (values.routeMapUrl) {
      try {
        // Usa o construtor URL para validar formato
        // Aceita http(s) e caminhos válidos
        // Em caso de string inválida, lançará exceção
        // Obs.: o backend aplica validação mais rigorosa (zod .url()), isto é apenas uma validação amigável
        // no cliente.
        new URL(values.routeMapUrl)
      } catch {
        setError('Informe um link de rota válido (URL).')
        return
      }
    }
    try {
      await onSubmit(values)
    } catch (e: unknown) {
      const message = e instanceof Error ? e.message : 'Falha ao enviar o formulário'
      setError(message)
    }
  }

  const cityDisabled = !ibge.selectedUF || ibge.loadingCities
  const cityHelper = ibge.loadingCities
    ? 'Carregando lista de cidades da UF selecionada…'
    : !ibge.selectedUF
    ? 'Selecione primeiro uma UF'
    : undefined

  return (
    <form onSubmit={handleSubmit} className="grid gap-4">
      <Card title="Informações básicas">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
            id="role-title"
            label="Título"
            value={values.title}
            onChange={(e) => setField('title', e.target.value)}
            required
            autoComplete="off"
            enterKeyHint="next"
            feedbackId="title-feedback"
            aria-describedby="title-feedback"
          />
          <Input
            label="Distância (km)"
            type="number"
            step="0.01"
            min={0}
            value={values.distanceKm}
            onChange={(e) => setField('distanceKm', e.target.value)}
            required
            id="role-distance"
            inputMode="decimal"
            autoComplete="off"
            enterKeyHint="next"
            helperText="Ex.: 12,5 km"
            feedbackId="distance-feedback"
            aria-describedby="distance-feedback"
          />
          <Input
            id="role-start"
            label="Data/Hora de saída"
            type="datetime-local"
            value={values.startTime}
            onChange={(e) => setField('startTime', e.target.value)}
            required
            autoComplete="off"
            enterKeyHint="next"
            feedbackId="start-feedback"
            aria-describedby="start-feedback"
          />
          <Input
            label="Tolerância (min)"
            type="number"
            step="1"
            min={0}
            max={120}
            value={values.toleranceMin}
            onChange={(e) => setField('toleranceMin', e.target.value)}
            required
            id="role-tolerance"
            inputMode="numeric"
            autoComplete="off"
            enterKeyHint="next"
            helperText="Ex.: 10 (minutos)"
            feedbackId="tolerance-feedback"
            aria-describedby="tolerance-feedback"
          />
          <Input
            id="role-meeting"
            label="Ponto de encontro"
            value={values.meetingPoint}
            onChange={(e) => setField('meetingPoint', e.target.value)}
            required
            autoComplete="address-line1"
            enterKeyHint="next"
            helperText="Ex.: Estação Central, Portão B"
            feedbackId="meeting-feedback"
            aria-describedby="meeting-feedback"
          />
          <Input
            id="role-route-url"
            label="Link da rota (opcional)"
            type="url"
            value={values.routeMapUrl}
            onChange={(e) => setField('routeMapUrl', e.target.value)}
            inputMode="url"
            autoComplete="url"
            enterKeyHint="done"
            helperText="Cole aqui o link (Google Maps, Waze, etc.)"
            feedbackId="route-feedback"
            aria-describedby="route-feedback"
          />
        </div>
      </Card>

      <Card title="Local">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <StateSelector
            states={ibge.states}
            value={ibge.selectedUF}
            onChange={(uf) => ibge.setSelectedUF(uf)}
            loading={ibge.loadingStates}
            error={ibge.error}
          />
          <CitySelector
            cities={ibge.cities}
            value={ibge.selectedCity}
            onChange={(city) => ibge.setSelectedCity(city)}
            loading={ibge.loadingCities}
            disabled={cityDisabled}
            error={ibge.error}
            helperText={cityHelper}
          />
        </div>
      </Card>

      <Card title="Descrição">
        <textarea
          className="textarea w-full"
          rows={5}
          value={values.description}
          onChange={(e) => setField('description', e.target.value)}
          placeholder="Detalhes adicionais sobre o rôle (opcional)"
        />
      </Card>

      {error && <p className="error-text">{error}</p>}
      <div className="flex gap-3">
        <Button type="submit" variant="primary" className="w-full md:w-auto" disabled={submitting}>
          {submitting ? 'Enviando…' : submitLabel}
        </Button>
      </div>
    </form>
  )
}