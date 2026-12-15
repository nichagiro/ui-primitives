import { fetcher, unwrapApiResponse, type ApiResponse } from '../../../api'
import { getFileExtension } from './helpers'
import { MOCK_DOCUMENT_TYPES, createMockDocumentsResponse, createMockProceduresResponse } from './mocks'
import type {
  ClinicalDocument,
  DocumentFilters,
  DocumentsData,
  NewDocumentPayload,
  ProceduresData,
  TipoDocumento,
} from './types'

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

export async function fetchDocumentTypes({
  url,
  useMock,
  signal,
}: {
  url: string
  useMock: boolean
  signal?: AbortSignal
}): Promise<TipoDocumento[]> {
  if (useMock) {
    await waitMock(signal)
    return MOCK_DOCUMENT_TYPES
  }

  return fetcher<TipoDocumento[]>(url, {
    method: 'POST',
    signal,
  })
}

export async function fetchProcedures({
  url,
  invoiceId,
  useMock,
  signal,
}: {
  url: string
  invoiceId?: string | number
  useMock: boolean
  signal?: AbortSignal
}): Promise<ProceduresData> {
  if (useMock) {
    await waitMock(signal)
    return unwrapApiResponse(createMockProceduresResponse())
  }

  const response = await fetcher<ApiResponse<ProceduresData>>(url, {
    method: 'GET',
    params: {
      InvoiceId: invoiceId,
    },
    signal,
  })

  return unwrapApiResponse(response)
}

export async function fetchDocuments({
  url,
  filters,
  useMock,
  signal,
}: {
  url: string
  filters: DocumentFilters
  useMock: boolean
  signal?: AbortSignal
}): Promise<DocumentsData> {
  if (useMock) {
    await waitMock(signal)
    return unwrapApiResponse(createMockDocumentsResponse(filters))
  }

  const response = await fetcher<ApiResponse<DocumentsData>>(url, {
    method: 'GET',
    params: {
      registrationNumber: filters.registrationNumber,
      admissionId: filters.admissionId,
      medicalRecordId: filters.medicalRecordId,
      scope: filters.scope,
    },
    signal,
  })

  return unwrapApiResponse(response)
}

export async function uploadDocument({
  url,
  payload,
  documentTypes,
  useMock,
  signal,
}: {
  url: string
  payload: NewDocumentPayload
  documentTypes: TipoDocumento[]
  useMock: boolean
  signal?: AbortSignal
}): Promise<ClinicalDocument> {
  if (useMock) {
    await waitMock(signal)
    const docType = documentTypes.find((t) => t.rtdId === payload.documentTypeId)
    const isScanned = payload.mode === 'scan'
    const fileName = payload.file?.name ?? `escaneo-${Date.now()}.pdf`
    const extension = getFileExtension(fileName) || '.pdf'
    const sizeKb = payload.file ? Math.max(1, Math.round(payload.file.size / 1024)) : 128
    const objectUrl =
      payload.file && typeof URL.createObjectURL === 'function'
        ? URL.createObjectURL(payload.file)
        : `https://example.org/docs/${encodeURIComponent(fileName)}`

    const mockResponse: ApiResponse<ClinicalDocument> = {
      success: true,
      data: {
        id: Date.now(),
        medicalRecordId: Number(payload.medicalRecordId) || 0,
        admissionId: payload.admissionId ? Number(payload.admissionId) : null,
        description: payload.description.trim(),
        documentType: {
          id: payload.documentTypeId,
          name: docType?.rtdDescripcion ?? 'Documento',
        },
        file: {
          name: fileName,
          extension,
          sizeKb,
          url: objectUrl,
          isScanned,
        },
        registeredAt: new Date().toISOString(),
        belongsToPatient: payload.scope === 'current',
      },
      error: null,
    }

    return unwrapApiResponse(mockResponse)
  }

  const formData = new FormData()
  formData.append('documentTypeId', String(payload.documentTypeId))
  formData.append('description', payload.description.trim())
  formData.append('mode', payload.mode)
  formData.append('scope', payload.scope)
  if (payload.registrationNumber) formData.append('registrationNumber', payload.registrationNumber)
  if (payload.admissionId) formData.append('admissionId', payload.admissionId)
  if (payload.medicalRecordId) formData.append('medicalRecordId', payload.medicalRecordId)
  if (payload.procedureId) formData.append('procedureId', payload.procedureId)
  if (payload.file) formData.append('file', payload.file)

  const response = await fetcher<ApiResponse<ClinicalDocument>, FormData>(url, {
    method: 'POST',
    body: formData,
    signal,
  })

  return unwrapApiResponse(response)
}

export async function deleteDocument({
  url,
  documentId,
  useMock,
  signal,
}: {
  url: string
  documentId: number
  useMock: boolean
  signal?: AbortSignal
}): Promise<void> {
  if (useMock) {
    await waitMock(signal)
    const mockResponse: ApiResponse<null> = {
      success: true,
      data: null,
      error: null,
    }
    unwrapApiResponse(mockResponse)
    return
  }

  const targetUrl = url.includes('{id}')
    ? url.replace('{id}', String(documentId))
    : `${url.replace(/\/$/, '')}/${documentId}`

  const response = await fetcher<ApiResponse<unknown>>(targetUrl, {
    method: 'DELETE',
    signal,
  })

  unwrapApiResponse(response)
}
