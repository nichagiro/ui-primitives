import type { ReactNode } from 'react'
import type { ColorScheme } from '../../../types'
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

export type BuscarPacienteTriggerMode = 'button' | 'input'

export type BuscarPacienteInputProps = {
  label?: string
  placeholder?: string
  error?: string
  isRequired?: boolean
  disabled?: boolean
  colorScheme?: ColorScheme
  clearable?: boolean
  id?: string
  name?: string
  className?: string
}

export type BuscarPacienteTriggerContext = {
  open: () => void
  clear: () => void
  selectedPatient: PatientRecord | null
  displayValue: string
  isOpen: boolean
}

export type BuscarPacienteProps = {
  triggerMode?: BuscarPacienteTriggerMode
  triggerLabel?: ReactNode
  buttonProps?: Omit<ButtonProps, 'onClick'>
  inputProps?: BuscarPacienteInputProps
  formatSelectedLabel?: (patient: PatientRecord) => string
  renderTrigger?: (context: BuscarPacienteTriggerContext) => ReactNode

  title?: string
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  closeOnSelect?: boolean

  value?: PatientRecord | null
  defaultValue?: PatientRecord | null
  onSelect?: (patient: PatientRecord) => void
  onClear?: () => void

  documentNumber?: string
  defaultSearchBy?: PatientSearchBy
  endpoint?: string
  useMock?: boolean
  onSearch?: (params: PatientSearchParams, signal: AbortSignal) => Promise<PatientRecord[]>
  columns?: Column<PatientRecord>[]
  className?: string
}
