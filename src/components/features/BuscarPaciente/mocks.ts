import { PATIENT_SEARCH_BY, type PatientRecord, type PatientSearchParams } from './types'

export const MOCK_PATIENTS: PatientRecord[] = [
  {
    numero: 37579141,
    tipoId: 115,
    tipoIdentificacion: 'CC',
    numeroId: '1107512506',
    identificacion: 'CC 1107512506',
    nombre1: 'Nicolas',
    nombre2: '',
    apellido1: 'Chamorro',
    apellido2: '',
    nombreInvertido: 'Nicolas Chamorro',
    sexoid: 1,
    sexoCompuesto: 'Masculino',
    edad: 34,
    edadCompuesta: '34 Años',
    nroDeceso: '',
  },
  {
    numero: 37579133,
    tipoId: 4457,
    tipoIdentificacion: 'CD',
    numeroId: '1107512506',
    identificacion: 'CD 1107512506',
    nombre1: 'Nicolas',
    nombre2: '',
    apellido1: 'Chamorro',
    apellido2: '',
    nombreInvertido: 'Nicolas Chamorro',
    sexoid: 1,
    sexoCompuesto: 'Masculino',
    edad: 34,
    edadCompuesta: '34 Años',
    nroDeceso: '',
  },
  {
    numero: 37579205,
    tipoId: 115,
    tipoIdentificacion: 'CC',
    numeroId: '1144098211',
    identificacion: 'CC 1144098211',
    nombre1: 'María',
    nombre2: 'Fernanda',
    apellido1: 'Gómez',
    apellido2: 'Rojas',
    nombreInvertido: 'María Fernanda Gómez Rojas',
    sexoid: 2,
    sexoCompuesto: 'Femenino',
    edad: 35,
    edadCompuesta: '35 Años',
    nroDeceso: '',
  },
  {
    numero: 37580012,
    tipoId: 116,
    tipoIdentificacion: 'TI',
    numeroId: '1107845920',
    identificacion: 'TI 1107845920',
    nombre1: 'Valentina',
    nombre2: '',
    apellido1: 'Gómez',
    apellido2: 'Paredes',
    nombreInvertido: 'Valentina Gómez Paredes',
    sexoid: 2,
    sexoCompuesto: 'Femenino',
    edad: 14,
    edadCompuesta: '14 Años',
    nroDeceso: '',
  },
  {
    numero: 37581044,
    tipoId: 118,
    tipoIdentificacion: 'CE',
    numeroId: '458912',
    identificacion: 'CE 458912',
    nombre1: 'Javier',
    nombre2: 'Enrique',
    apellido1: 'Restrepo',
    apellido2: 'Vargas',
    nombreInvertido: 'Javier Enrique Restrepo Vargas',
    sexoid: 1,
    sexoCompuesto: 'Masculino',
    edad: 50,
    edadCompuesta: '50 Años',
    nroDeceso: '',
  },
  {
    numero: 37582210,
    tipoId: 115,
    tipoIdentificacion: 'CC',
    numeroId: '31987456',
    identificacion: 'CC 31987456',
    nombre1: 'Angela',
    nombre2: 'Patricia',
    apellido1: 'Rojas',
    apellido2: 'Caicedo',
    nombreInvertido: 'Angela Patricia Rojas Caicedo',
    sexoid: 2,
    sexoCompuesto: 'Femenino',
    edad: 29,
    edadCompuesta: '29 Años',
    nroDeceso: '',
  },
]

function normalizeText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
}

export function filterMockPatients(params: PatientSearchParams): PatientRecord[] {
  if (params.searchBy === PATIENT_SEARCH_BY.DOCUMENT_NUMBER) {
    const query = normalizeText(params.documentNumber)
    if (!query) return []
    return MOCK_PATIENTS.filter(
      (patient) =>
        normalizeText(patient.numeroId).includes(query)
        || normalizeText(patient.identificacion).includes(query)
        || normalizeText(String(patient.numero)).includes(query),
    )
  }

  const firstNameQuery = normalizeText(params.firstName)
  const lastNameQuery = normalizeText(params.lastName)

  return MOCK_PATIENTS.filter((patient) => {
    const fullFirstName = normalizeText([patient.nombre1, patient.nombre2].filter(Boolean).join(' '))
    const fullLastName = normalizeText([patient.apellido1, patient.apellido2].filter(Boolean).join(' '))

    const matchesFirst = !firstNameQuery || fullFirstName.includes(firstNameQuery)
    const matchesLast = !lastNameQuery || fullLastName.includes(lastNameQuery)
    return matchesFirst && matchesLast
  })
}
