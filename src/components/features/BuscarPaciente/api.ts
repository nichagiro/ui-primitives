import { fetcher } from '../../../api'
import { filterMockPatients } from './mocks'
import { PATIENT_SEARCH_BY, type PatientRecord, type PatientSearchParams } from './types'

const PATIENTS_SEARCH_URL = '/WebApiSiamComunesAuth/api/buscarpacienteplus'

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
  params,
  useMock,
  signal,
}: {
  params: PatientSearchParams
  useMock: boolean
  signal?: AbortSignal
}): Promise<PatientRecord[]> {
  if (useMock) {
    await waitMock(signal)
    return filterMockPatients(params)
  }

  const queryParams = {
    nombre: params.searchBy === PATIENT_SEARCH_BY.FULL_NAME ? params.firstName.trim() : '',
    apellidos: params.searchBy === PATIENT_SEARCH_BY.FULL_NAME ? params.lastName.trim() : '',
    identificacion:
      params.searchBy === PATIENT_SEARCH_BY.DOCUMENT_NUMBER ? params.documentNumber.trim() : '',
  }

  const patients = await fetcher<PatientRecord[]>(PATIENTS_SEARCH_URL, {
    method: 'GET',
    params: queryParams,
    includeEmptyQueryParams: true,
    signal,
  })

  return Array.isArray(patients) ? patients : []
}
