import type { DocumentFilters } from './types'

const API_BASE_URL = 'http://coimbandev05/Siam/APIs/citas.WebApi/api/v1'

export const DEFAULT_DOCUMENT_TYPES_URL = `${API_BASE_URL}/tiposdocumentoscita`
export const DEFAULT_PROCEDURES_URL = 'https://localhost:7079/api/v1/digitalization/procedures'
export const DEFAULT_DOCUMENTS_URL = `${API_BASE_URL}/documentos`
export const DEFAULT_UPLOAD_URL = `${API_BASE_URL}/documentos`
export const DEFAULT_DELETE_URL = `${API_BASE_URL}/documentos`

export const DEFAULT_ALLOWED_FORMATS = ['image/*', '.pdf']

export const DEFAULT_MAX_FILE_SIZE = 10 * 1024 * 1024

const IMAGE_EXTENSIONS = new Set([
  '.jpg',
  '.jpeg',
  '.png',
  '.gif',
  '.webp',
  '.bmp',
  '.svg',
  '.tif',
  '.tiff',
  '.heic',
  '.heif',
  '.avif',
  '.ico',
])

export function normalizeFilterValue(value?: string | number): string {
  if (value === undefined || value === null) return ''
  return String(value).trim()
}

export function hasFilterValues(
  filters: Pick<DocumentFilters, 'registrationNumber' | 'admissionId' | 'medicalRecordId'>,
): boolean {
  return Boolean(
    filters.registrationNumber.trim() ||
    filters.admissionId.trim() ||
    filters.medicalRecordId.trim(),
  )
}

export function getFileExtension(filename: string): string {
  const dotIndex = filename.lastIndexOf('.')
  if (dotIndex < 0) return ''
  return filename.slice(dotIndex).toLowerCase()
}

export function isAllowedFile(file: File, allowedFormats: string[]): boolean {
  const ext = getFileExtension(file.name)
  const mime = file.type.toLowerCase()

  return allowedFormats.some((rawRule) => {
    const rule = rawRule.trim().toLowerCase()
    if (!rule) return false

    if (rule.endsWith('/*')) {
      const prefix = rule.slice(0, -1)
      if (mime.startsWith(prefix)) return true
      if (prefix === 'image/' && IMAGE_EXTENSIONS.has(ext)) return true
      return false
    }

    if (rule.includes('/')) {
      return mime === rule
    }

    if (rule.startsWith('.')) {
      return ext === rule
    }

    return ext === `.${rule}`
  })
}

export function formatAllowedFormatsLabel(allowedFormats: string[]): string {
  return allowedFormats
    .map((format) => (format.trim().toLowerCase() === 'image/*' ? 'Imágenes' : format.trim()))
    .join(' | ')
}

export function formatDocumentDate(isoDate: string): string {
  const parsed = new Date(isoDate)
  if (Number.isNaN(parsed.getTime())) return isoDate
  return parsed.toLocaleString('es-CO', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  })
}
