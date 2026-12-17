import { fetcher } from '../../../api'
import { filterMockPatients } from './mocks'
import { PATIENT_SEARCH_BY, type PatientRecord, type PatientSearchParams } from './types'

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

export async function fetchPatients({
  url,
  params,
  useMock,
  signal,
}: {
  url: string
  params: PatientSearchParams
  useMock: boolean
  signal?: AbortSignal
}): Promise<PatientRecord[]> {
  if (useMock) {
    await waitMock(signal)
    return filterMockPatients(params)
  }

  const queryParams =
    params.searchBy === PATIENT_SEARCH_BY.FULL_NAME
      ? {
          firstName: params.firstName.trim(),
          lastName: params.lastName.trim(),
        }
      : {
          documentNumber: params.documentNumber.trim(),
        }

  const patients = await fetcher<PatientRecord[]>(url, {
    method: 'GET',
    params: queryParams,
    signal,
  })

  return Array.isArray(patients) ? patients : []
}
