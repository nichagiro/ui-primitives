import { useState, useCallback, useRef, useEffect, type Dispatch, type SetStateAction } from 'react'

export type UseRequestOptions<TData> = {
  initialData?: TData
  onSuccess?: (data: TData) => void
  onError?: (error: Error) => void
}

export type UseRequestReturn<TData, TParams = void> = {
  data: TData | undefined
  loading: boolean
  error: Error | null
  execute: (params: TParams, signal?: AbortSignal) => Promise<TData | undefined>
  reset: () => void
  setData: Dispatch<SetStateAction<TData | undefined>>
}

function isAbortError(err: unknown): boolean {
  return err instanceof DOMException && err.name === 'AbortError'
}

/**
 * Hook genérico para ejecutar peticiones asíncronas con estado de carga,
 * manejo de errores y cancelación automática de solicitudes previas o desmontadas.
 */
export function useRequest<TData, TParams = void>(
  executor: (params: TParams, signal: AbortSignal) => Promise<TData>,
  options: UseRequestOptions<TData> = {},
): UseRequestReturn<TData, TParams> {
  const { initialData, onSuccess, onError } = options

  const [data, setData] = useState<TData | undefined>(initialData)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<Error | null>(null)

  const executorRef = useRef(executor)
  const onSuccessRef = useRef(onSuccess)
  const onErrorRef = useRef(onError)
  const initialDataRef = useRef(initialData)
  const controllerRef = useRef<AbortController | null>(null)

  useEffect(() => {
    executorRef.current = executor
    onSuccessRef.current = onSuccess
    onErrorRef.current = onError
    initialDataRef.current = initialData
  }, [executor, onSuccess, onError, initialData])

  useEffect(() => {
    return () => {
      controllerRef.current?.abort()
    }
  }, [])

  const execute = useCallback(async (params: TParams, externalSignal?: AbortSignal): Promise<TData | undefined> => {
    controllerRef.current?.abort()
    const controller = new AbortController()
    controllerRef.current = controller

    const abortFromExternal = () => controller.abort()
    if (externalSignal) {
      if (externalSignal.aborted) {
        controller.abort()
      } else {
        externalSignal.addEventListener('abort', abortFromExternal, { once: true })
      }
    }

    setLoading(true)
    setError(null)

    try {
      const result = await executorRef.current(params, controller.signal)
      if (controller.signal.aborted) return undefined

      setData(result)
      setLoading(false)
      onSuccessRef.current?.(result)
      return result
    } catch (err) {
      if (controller.signal.aborted || isAbortError(err)) {
        return undefined
      }

      const normalizedError = err instanceof Error ? err : new Error('Error inesperado en la solicitud')
      setData(initialDataRef.current)
      setError(normalizedError)
      setLoading(false)
      onErrorRef.current?.(normalizedError)
      return undefined
    } finally {
      externalSignal?.removeEventListener('abort', abortFromExternal)
    }
  }, [])

  const reset = useCallback(() => {
    controllerRef.current?.abort()
    controllerRef.current = null
    setData(initialData)
    setLoading(false)
    setError(null)
  }, [initialData])

  return {
    data,
    loading,
    error,
    execute,
    reset,
    setData,
  }
}
