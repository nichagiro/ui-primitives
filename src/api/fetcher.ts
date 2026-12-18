import { ApiRequestError, type ApiError, type ApiResponse, type FetcherOptions, type QueryParamValue } from './types'

const DEV_ORIGIN = 'http://coimbandev05'
const LOCAL_HOSTNAMES = new Set(['localhost', '127.0.0.1', '[::1]'])

function resolveUrl(url: string): string {
  if (!url.startsWith('/') || typeof window === 'undefined') {
    return url
  }

  const { hostname, origin } = window.location
  if (LOCAL_HOSTNAMES.has(hostname)) {
    return `${DEV_ORIGIN}${url}`
  }

  if (origin && origin !== 'null') {
    return `${origin}${url}`
  }

  return url
}

function buildUrl(
  url: string,
  params?: Record<string, QueryParamValue>,
  includeEmptyQueryParams = false,
): string {
  const targetUrl = resolveUrl(url)
  if (!params) return targetUrl

  const searchParams = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && (includeEmptyQueryParams || value !== '')) {
      searchParams.set(key, String(value))
    }
  }

  const query = searchParams.toString()
  if (!query) return targetUrl
  return targetUrl.includes('?') ? `${targetUrl}&${query}` : `${targetUrl}?${query}`
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/**
 * Determina si un payload sigue el estándar `{ success, data, error }`.
 */
export function isApiResponse<T = unknown>(value: unknown): value is ApiResponse<T> {
  if (!isRecord(value)) return false
  if (typeof value.success !== 'boolean') return false
  return 'data' in value || 'error' in value
}

function extractErrorDetails(payload: unknown): { message?: string; code?: string; apiError?: ApiError } {
  if (!isRecord(payload)) return {}

  const maybeError = payload.error
  if (isRecord(maybeError) && typeof maybeError.description === 'string') {
    const apiError: ApiError = {
      code: typeof maybeError.code === 'string' ? maybeError.code : 'UNKNOWN_ERROR',
      description: maybeError.description,
      type: typeof maybeError.type === 'number' ? maybeError.type : 0,
    }
    return { message: apiError.description, code: apiError.code, apiError }
  }

  if (typeof payload.message === 'string') return { message: payload.message }
  if (typeof payload.title === 'string') return { message: payload.title }
  return {}
}

/**
 * Cliente HTTP genérico basado en `fetch` con soporte de query params,
 * JSON/FormData, cancelación por `AbortSignal` y errores tipados.
 */
export async function fetcher<TResponse, TBody = unknown>(
  url: string,
  options: FetcherOptions<TBody> = {},
): Promise<TResponse> {
  const {
    method = 'GET',
    params,
    includeEmptyQueryParams,
    body,
    headers: customHeaders,
    signal,
    credentials,
    unwrap = true,
  } = options
  const targetUrl = buildUrl(url, params, includeEmptyQueryParams)

  const headers = new Headers(customHeaders)
  let resolvedBody: BodyInit | undefined

  if (body !== undefined && body !== null) {
    if (body instanceof FormData || typeof body === 'string') {
      resolvedBody = body
    } else {
      if (!headers.has('Content-Type')) {
        headers.set('Content-Type', 'application/json')
      }
      resolvedBody = JSON.stringify(body)
    }
  }

  if (!headers.has('Accept')) {
    headers.set('Accept', 'application/json')
  }

  const response = await fetch(targetUrl, {
    method,
    headers,
    body: method === 'GET' ? undefined : resolvedBody,
    signal,
    credentials,
  })

  if (response.status === 204) {
    if (!response.ok) {
      throw new ApiRequestError(`Error HTTP ${response.status}`, { status: response.status })
    }
    return undefined as TResponse
  }

  const rawText = await response.text()
  let parsed: unknown = undefined

  if (rawText) {
    try {
      parsed = JSON.parse(rawText)
    } catch {
      if (!response.ok) {
        throw new ApiRequestError(rawText || `Error HTTP ${response.status}`, { status: response.status })
      }
      return rawText as unknown as TResponse
    }
  }

  if (!response.ok) {
    const details = extractErrorDetails(parsed)
    throw new ApiRequestError(
      details.message || response.statusText || `Error HTTP ${response.status}`,
      {
        status: response.status,
        code: details.code,
        apiError: details.apiError,
      },
    )
  }

  if (unwrap && isApiResponse<TResponse>(parsed)) {
    return unwrapApiResponse(parsed, response.status)
  }

  return parsed as TResponse
}

/**
 * Desenvuelve el estándar `{ success, data, error }` de las APIs nuevas.
 * Lanza `ApiRequestError` cuando `success` es `false`.
 */
export function unwrapApiResponse<T>(response: ApiResponse<T>, status?: number): T {
  if (response.success) {
    return response.data
  }

  throw new ApiRequestError(
    response.error?.description || 'Error en la respuesta del servicio',
    {
      status,
      code: response.error?.code,
      apiError: response.error,
    },
  )
}
