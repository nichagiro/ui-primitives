import type { SelectOption } from '../../form/Select'
import type { Column } from '../../ui/DataTable'
import {
  PATIENT_SEARCH_BY,
  type PatientRecord,
  type PatientSearchErrors,
  type PatientSearchParams,
} from './types'

export const DEFAULT_PATIENTS_SEARCH_URL = '/api/patients/finder'

export const SEARCH_BY_OPTIONS: SelectOption[] = [
  { value: PATIENT_SEARCH_BY.DOCUMENT_NUMBER, label: 'Número de documento' },
  { value: PATIENT_SEARCH_BY.FULL_NAME, label: 'Nombres y apellidos' },
]

export function getPatientRowKey(patient: PatientRecord): string | number {
  return patient.numero
}

export function getPatientFullName(patient: PatientRecord): string {
  if (patient.nombreInvertido?.trim()) {
    return patient.nombreInvertido.trim()
  }
  return [
    patient.nombre1,
    patient.nombre2,
    patient.apellido1,
    patient.apellido2,
  ]
    .filter((part): part is string => Boolean(part?.trim()))
    .join(' ')
}

export function formatPatientLabel(patient: PatientRecord): string {
  const fullName = getPatientFullName(patient)
  const docPrefix =
    patient.identificacion?.trim()
    || [patient.tipoIdentificacion, patient.numeroId].filter(Boolean).join(' ')
  return [docPrefix, fullName].filter(Boolean).join(' - ')
}

export function validateSearchParams(params: PatientSearchParams): PatientSearchErrors {
  const errors: PatientSearchErrors = {}

  if (params.searchBy === PATIENT_SEARCH_BY.DOCUMENT_NUMBER) {
    if (!params.documentNumber.trim()) {
      errors.documentNumber = 'Digite el número de documento'
    }
    return errors
  }

  const firstName = params.firstName.trim()
  const lastName = params.lastName.trim()

  if (!firstName) {
    errors.firstName = 'Digite el nombre'
  } else if (firstName.length < 3) {
    errors.firstName = 'Mínimo 3 letras'
  }

  if (!lastName) {
    errors.lastName = 'Digite el apellido'
  } else if (lastName.length < 3) {
    errors.lastName = 'Mínimo 3 letras'
  }

  return errors
}

export function hasSearchErrors(errors: PatientSearchErrors): boolean {
  return Boolean(errors.searchBy || errors.documentNumber || errors.firstName || errors.lastName)
}

export const DEFAULT_PATIENT_COLUMNS: Column<PatientRecord>[] = [
  {
    header: 'Identificación',
    key: 'identificacion',
    sortable: true,
    render: (row) => row.identificacion || `${row.tipoIdentificacion} ${row.numeroId}`.trim(),
  },
  {
    header: 'Historia / Nro.',
    key: 'numero',
    sortable: true,
  },
  {
    header: 'Nombre completo',
    sortable: true,
    sortValue: (row) => getPatientFullName(row),
    filterValue: (row) => getPatientFullName(row),
    render: (row) => <span className="font-medium text-foreground">{getPatientFullName(row)}</span>,
  },
  {
    header: 'Sexo',
    key: 'sexoCompuesto',
    sortable: true,
    render: (row) => row.sexoCompuesto || '-',
  },
  {
    header: 'Edad',
    key: 'edadCompuesta',
    sortable: true,
    sortValue: (row) => row.edad,
    render: (row) => row.edadCompuesta || '-',
  },
]
