/**
 * IBGE Service (FrontEnd)
 * - Fetches Brazilian states (UFs) and municipalities from the official IBGE API
 * - Implements localStorage caching with TTL to reduce repeated network calls
 * - No API keys required; endpoints are public and CORS-enabled
 */

export type UF = {
  id: number
  sigla: string
  nome: string
}

export type Municipio = {
  id: number
  nome: string
}

type CacheEntry<T> = {
  data: T
  expiresAt: number // epoch ms
}

const TTL_24H = 24 * 60 * 60 * 1000
const CACHE_KEYS = {
  states: 'ibge_states_v1',
  citiesByUF: (uf: string) => `ibge_cities_${uf.toUpperCase()}_v1`,
}

function getCache<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return null
    const parsed = JSON.parse(raw) as CacheEntry<T>
    if (Date.now() > parsed.expiresAt) {
      localStorage.removeItem(key)
      return null
    }
    return parsed.data
  } catch {
    // If parsing fails, treat as cache miss
    return null
  }
}

function setCache<T>(key: string, data: T, ttlMs = TTL_24H) {
  try {
    const entry: CacheEntry<T> = { data, expiresAt: Date.now() + ttlMs }
    localStorage.setItem(key, JSON.stringify(entry))
  } catch {
    // Ignore quota errors
  }
}

/**
 * Fetch all states (UFs) ordered by name
 */
export async function fetchStates(): Promise<UF[]> {
  const cache = getCache<UF[]>(CACHE_KEYS.states)
  if (cache) return cache

  const resp = await fetch('https://servicodados.ibge.gov.br/api/v1/localidades/estados?orderBy=nome')
  if (!resp.ok) {
    throw new Error(`IBGE estados request failed: ${resp.status}`)
  }
  const data = (await resp.json()) as UF[]
  // Defensive mapping (API returns more fields, we keep only needed)
  const states = data.map((s) => ({ id: s.id, sigla: s.sigla, nome: s.nome }))
  setCache(CACHE_KEYS.states, states)
  return states
}

/**
 * Fetch municipalities by UF (sigla). The IBGE endpoint expects the state ID,
 * so we resolve the sigla -> id using the cached states list.
 */
export async function fetchCitiesByUF(ufSigla: string): Promise<Municipio[]> {
  const uf = ufSigla.toUpperCase()
  const cacheKey = CACHE_KEYS.citiesByUF(uf)
  const cache = getCache<Municipio[]>(cacheKey)
  if (cache) return cache

  const states = await fetchStates()
  const match = states.find((s) => s.sigla.toUpperCase() === uf)
  if (!match) {
    throw new Error(`UF não encontrada: ${uf}`)
  }

  const resp = await fetch(
    `https://servicodados.ibge.gov.br/api/v1/localidades/estados/${match.id}/municipios?orderBy=nome`
  )
  if (!resp.ok) {
    throw new Error(`IBGE municípios request failed: ${resp.status}`)
  }
  const data = (await resp.json()) as Municipio[]
  const cities = data.map((m) => ({ id: m.id, nome: m.nome }))
  setCache(cacheKey, cities)
  return cities
}

/**
 * Utility to build Select options from UF list
 */
export function ufOptions(states: UF[]) {
  return states.map((s) => ({ value: s.sigla, label: `${s.sigla} - ${s.nome}` }))
}

/**
 * Utility to build Select options from municipalities list
 */
export function cityOptions(cities: Municipio[]) {
  return cities.map((c) => ({ value: c.nome, label: c.nome }))
}