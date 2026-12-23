import { fetcher, unwrapApiResponse } from '../../../api'
import { createMockPendingResponse } from './mocks'
import type { PendingItem } from './types'

const PENDING_ADMISSIONS_URL = '/siamapi/api/v1/admissions/patients/{id}/pending'

function waitMock(signal?: AbortSignal): Promise<void> {
  const delayMs = import.meta.env.MODE === 'test' ? 0 : 160
  if (delayMs === 0) {
    if (signal?.aborted) {
      return Promise.reject(new DOMException('Aborted', 'AbortError'))
    }
    return Promise.resolve()
  }

  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException('Aborted', 'AbortError'))
      return
    }
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort)
      resolve()
    }, delayMs)
    const onAbort = () => {
      clearTimeout(timer)
      reject(new DOMException('Aborted', 'AbortError'))
    }
    signal?.addEventListener('abort', onAbort, { once: true })
  })
}

export function buildPendingEndpointUrl(url: string, patientId?: string | number): string {
  if (!url.includes('{id}')) return url

  const normalized = patientId === undefined || patientId === null ? '' : String(patientId).trim()
  if (!normalized) {
    throw new Error('Debe indicar el identificador del paciente para consultar pendientes')
  }

  return url.replaceAll('{id}', encodeURIComponent(normalized))
}

export async function fetchPendingAdmissions({
  patientId,
  useMock,
  signal,
}: {
  patientId?: string | number
  useMock: boolean
  signal?: AbortSignal
}): Promise<PendingItem[]> {
  if (useMock) {
    await waitMock(signal)
    return unwrapApiResponse(createMockPendingResponse())
  }

  const targetUrl = buildPendingEndpointUrl(PENDING_ADMISSIONS_URL, patientId)
  const items = await fetcher<PendingItem[]>(targetUrl, {
    method: 'GET',
    signal,
  })

  return Array.isArray(items) ? items : []
}
