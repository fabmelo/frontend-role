import { useEffect, useMemo, useState } from 'react'
import { fetchStates, fetchCitiesByUF } from '../services/ibge'
import type { UF, Municipio } from '../services/ibge'

/**
 * useIBGE
 * - Encapsula carregamento de UFs e municípios com estados de loading/erro
 * - Dispara carregamento de cidades quando uma UF é selecionada
 */
export function useIBGE() {
  const [states, setStates] = useState<UF[]>([])
  const [cities, setCities] = useState<Municipio[]>([])
  const [selectedUF, setSelectedUF] = useState<string>('')
  const [selectedCity, setSelectedCity] = useState<string>('')
  const [loadingStates, setLoadingStates] = useState<boolean>(false)
  const [loadingCities, setLoadingCities] = useState<boolean>(false)
  const [error, setError] = useState<string>('')

  // Load states once
  useEffect(() => {
    let active = true
    setLoadingStates(true)
    fetchStates()
      .then((ufs) => {
        if (!active) return
        setStates(ufs)
      })
      .catch((e) => {
        if (!active) return
        setError(e?.message || 'Falha ao carregar UFs')
      })
      .finally(() => {
        if (!active) return
        setLoadingStates(false)
      })
    return () => {
      active = false
    }
  }, [])

  // Load cities when UF changes
  useEffect(() => {
    if (!selectedUF) {
      setCities([])
      setSelectedCity('')
      return
    }
    let active = true
    setLoadingCities(true)
    fetchCitiesByUF(selectedUF)
      .then((mun) => {
        if (!active) return
        setCities(mun)
      })
      .catch((e) => {
        if (!active) return
        setError(e?.message || 'Falha ao carregar cidades')
      })
      .finally(() => {
        if (!active) return
        setLoadingCities(false)
      })
    return () => {
      active = false
    }
  }, [selectedUF])

  const stateSiglas = useMemo(() => states.map((s) => s.sigla), [states])

  return {
    // data
    states,
    cities,
    selectedUF,
    selectedCity,
    // status
    loadingStates,
    loadingCities,
    error,
    // actions
    setSelectedUF,
    setSelectedCity,
    // helpers
    stateSiglas,
  }
}