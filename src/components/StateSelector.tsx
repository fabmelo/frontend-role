import Select from './ui/Select'
import LoadingSpinner from './LoadingSpinner'
import { ufOptions } from '../services/ibge'

type Props = {
  states: { id: number; sigla: string; nome: string }[]
  value?: string
  onChange: (uf: string) => void
  loading?: boolean
  error?: string
}

/**
 * StateSelector
 * - Componente controlado para seleção de UF
 * - Usa o Design System Select
 */
export default function StateSelector({ states, value = '', onChange, loading, error }: Props) {
  const feedbackId = 'uf-feedback'
  if (loading) {
    return (
      <>
        <LoadingSpinner label="Carregando UFs..." />
        <Select
          id="uf-select"
          label="Estado (UF)"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          options={[{ value: '', label: 'UFs carregando…' }]}
          disabled
          error={error}
          helperText="Carregando lista de UFs…"
          feedbackId={feedbackId}
          aria-describedby={feedbackId}
          autoComplete="address-level1"
        />
      </>
    )
  }
  const options = [{ value: '', label: 'Selecione a UF' }, ...ufOptions(states)]
  return (
    <Select
      id="uf-select"
      label="Estado (UF)"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      options={options}
      error={error}
      helperText={!error ? 'Selecione a UF do ponto de encontro' : undefined}
      feedbackId={feedbackId}
      aria-describedby={feedbackId}
      autoComplete="address-level1"
    />
  )
}