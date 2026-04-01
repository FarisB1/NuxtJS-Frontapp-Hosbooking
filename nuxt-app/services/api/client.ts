import { apiClient, type ApiRecord, type RequestOptions } from '~~/apiClient'

type Primitive = string | number | boolean | null | undefined
type QueryValue = Primitive | Primitive[]

export type ApiQuery = Record<string, QueryValue>

const appendQuery = (endpoint: string, query?: ApiQuery) => {
  if (!query) return endpoint

  const params = new URLSearchParams()

  for (const [key, value] of Object.entries(query)) {
    if (Array.isArray(value)) {
      for (const entry of value) {
        if (entry != null) {
          params.append(key, `${entry}`)
        }
      }
      continue
    }

    if (value != null) {
      params.set(key, `${value}`)
    }
  }

  const queryString = params.toString()
  if (!queryString) return endpoint

  return `${endpoint}${endpoint.includes('?') ? '&' : '?'}${queryString}`
}

export const apiRequest = <T = unknown>(
  endpoint: string,
  options: RequestOptions = {},
  query?: ApiQuery,
) => apiClient.request<T>(appendQuery(endpoint, query), options)

export const apiGet = <T = unknown>(endpoint: string, query?: ApiQuery, options: RequestOptions = {}) =>
  apiRequest<T>(endpoint, { ...options, method: 'GET' }, query)

export const apiPost = <T = unknown>(
  endpoint: string,
  body?: RequestOptions['body'],
  options: RequestOptions = {},
  query?: ApiQuery,
) => apiRequest<T>(endpoint, { ...options, method: 'POST', body }, query)

export const toApiMessage = (error: unknown, fallback: string) =>
  error instanceof Error ? error.message || fallback : fallback

export const asRecord = (value: unknown): ApiRecord | null =>
  typeof value === 'object' && value !== null && !Array.isArray(value) ? value as ApiRecord : null
