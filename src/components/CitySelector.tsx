import Select from './ui/Select'
import LoadingSpinner from './LoadingSpinner'
import { cityOptions } from '../services/ibge'
import { useEffect } from 'react'

type Props = {
  cities: { id: number; nome: string }[]
  value?: string
  onChange: (city: string) => void
  loading?: boolean
  disabled?: boolean
  error?: string
  helperText?: string
}

/**
 * CitySelector
 * - Componente controlado para seleção de Município
 * - Usa o Design System Select
 */
export default function CitySelector({ cities, value = '', onChange, loading, disabled, error, helperText }: Props) {
  const feedbackId = 'city-feedback'
  // Defensive: if the selector is disabled for any reason, clear the city
  useEffect(() => {
    if (disabled && value) {
      onChange('')
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [disabled])

  if (loading)
    return (
      <>
        <LoadingSpinner label="Carregando cidades..." />
        <Select
          id="city-select"
          label="Cidade"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          options={[{ value: '', label: 'Cidades carregando…' }]}
          disabled
          error={error}
          helperText={helperText || 'Carregando lista de cidades da UF selecionada…'}
          feedbackId={feedbackId}
          aria-describedby={feedbackId}
          autoComplete="address-level2"
        />
      </>
    )
  const options = [{ value: '', label: 'Selecione a cidade' }, ...cityOptions(cities)]
  return (
    <Select
      id="city-select"
      label="Cidade"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      options={options}
      disabled={disabled}
      error={error}
      helperText={helperText}
      feedbackId={feedbackId}
      aria-describedby={feedbackId}
      autoComplete="address-level2"
    />
  )
}