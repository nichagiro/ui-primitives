import type { ReactNode } from 'react'
import type { ButtonProps } from '../../ui/Button'

export type TipoDocumento = {
  rtdId: number
  rtdCodigo: string
  rtdDescripcion: string
}

export type DocumentType = {
  id: number
  name: string
}

export type DocumentFile = {
  name: string
  extension: string
  sizeKb: number
  url: string
  isScanned: boolean
}

export type ClinicalDocument = {
  id: number
  medicalRecordId: number
  admissionId: number | null
  description: string
  documentType: DocumentType
  file: DocumentFile
  registeredAt: string
  belongsToPatient: boolean
}

export type DocumentsData = {
  totalCount: number
  documents: ClinicalDocument[]
}

export type Procedure = {
  id: number
  code: string
  name: string
  description: string
  studyNumber: number
  serviceId: number
  itemType: number
}

export type ProceduresData = {
  totalCount: number
  procedures: Procedure[]
}

export type DocumentScope = 'historical' | 'current'

export type DocumentMode = 'attach' | 'scan'

export type DocumentFilters = {
  registrationNumber: string
  admissionId: string
  medicalRecordId: string
  scope: DocumentScope
}

export type NewDocumentPayload = {
  registrationNumber: string
  admissionId: string
  medicalRecordId: string
  scope: DocumentScope
  documentTypeId: number
  procedureId?: string
  description: string
  mode: DocumentMode
  file: File | null
}

export type DocumentCollectorEndpoints = {
  documentTypesUrl?: string
  proceduresUrl?: string
  documentsUrl?: string
  uploadUrl?: string
  deleteUrl?: string
}

export type DocumentFormErrors = {
  documentTypeId?: string
  description?: string
  file?: string
}

export type DocumentCollectorProps = {
  registrationNumber?: string | number
  admissionId?: string | number
  medicalRecordId?: string | number
  invoiceId?: string | number
  scope?: DocumentScope
  autoSubmit?: boolean
  triggerLabel?: ReactNode
  buttonProps?: Omit<ButtonProps, 'onClick'>
  hideTrigger?: boolean
  title?: string
  defaultOpen?: boolean
  open?: boolean
  onOpenChange?: (open: boolean) => void
  endpoints?: DocumentCollectorEndpoints
  useMock?: boolean
  allowedFormats?: string[]
  maxFileSize?: number
  onDocumentsLoaded?: (data: DocumentsData) => void
  onDocumentAdded?: (doc: ClinicalDocument) => void
  onDocumentDeleted?: (doc: ClinicalDocument) => void
  onDocumentDownload?: (doc: ClinicalDocument) => void
  className?: string
}
