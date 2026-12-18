export type ApiError = {
  code: string
  description: string
  type: number
}

export type ApiResponse<T> = {
  success: boolean
  data: T
  error?: ApiError | null
}

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'

export type QueryParamValue = string | number | boolean | null | undefined

export type FetcherOptions<TBody = unknown> = {
  method?: HttpMethod
  params?: Record<string, QueryParamValue>
  includeEmptyQueryParams?: boolean
  body?: TBody
  headers?: HeadersInit
  signal?: AbortSignal
  credentials?: RequestCredentials
  /** Desenvuelve automáticamente respuestas `{ success, data, error }` (default: true) */
  unwrap?: boolean
}

export class ApiRequestError extends Error {
  readonly status?: number
  readonly code?: string
  readonly apiError?: ApiError | null

  constructor(
    message: string,
    details?: { status?: number; code?: string; apiError?: ApiError | null },
  ) {
    super(message)
    this.name = 'ApiRequestError'
    this.status = details?.status
    this.code = details?.code
    this.apiError = details?.apiError
  }
}
