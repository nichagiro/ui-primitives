import type { ReactNode } from 'react'
import type { ButtonProps } from '../../ui/Button'
import type { Column } from '../../ui/DataTable'

export const PATIENT_SEARCH_BY = {
  DOCUMENT_NUMBER: 'documentNumber',
  FULL_NAME: 'fullName',
} as const

export type PatientSearchBy = (typeof PATIENT_SEARCH_BY)[keyof typeof PATIENT_SEARCH_BY]

export type PatientRecord = {
  numero: number
  tipoId: number
  tipoIdentificacion: string
  numeroId: string
  identificacion: string
  nombre1: string
  nombre2: string
  apellido1: string
  apellido2: string
  nombreInvertido: string
  sexoid: number
  sexoCompuesto: string
  edad: number
  edadCompuesta: string
  nroDeceso: string
}

export type PatientSearchParams = {
  searchBy: PatientSearchBy
  documentNumber: string
  firstName: string
  lastName: string
}

export type PatientSearchErrors = {
  searchBy?: string
  documentNumber?: string
  firstName?: string
  lastName?: string
}

export type BuscarPacienteProps = {
  triggerLabel?: ReactNode
  buttonProps?: Omit<ButtonProps, 'onClick'>
  hideTrigger?: boolean

  title?: string
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  closeOnSelect?: boolean

  onSelect?: (patient: PatientRecord) => void

  documentNumber?: string
  defaultSearchBy?: PatientSearchBy
  autoSubmit?: boolean
  endpoint?: string
  useMock?: boolean
  onSearch?: (params: PatientSearchParams, signal: AbortSignal) => Promise<PatientRecord[]>
  columns?: Column<PatientRecord>[]
  className?: string
}
