import type { ApiResponse } from '../../../api'
import type { ClinicalDocument, DocumentFilters, DocumentsData, Procedure, ProceduresData, TipoDocumento } from './types'

export const MOCK_DOCUMENT_TYPES: TipoDocumento[] = [
  { rtdId: 1, rtdCodigo: '01', rtdDescripcion: 'Soportes SOAT ECAT' },
  { rtdId: 2, rtdCodigo: '02', rtdDescripcion: 'Documento de Identidad' },
  { rtdId: 3, rtdCodigo: '03', rtdDescripcion: 'Autorización EPS' },
  { rtdId: 4, rtdCodigo: '04', rtdDescripcion: 'Consentimiento Informado' },
  { rtdId: 5, rtdCodigo: '05', rtdDescripcion: 'Orden Médica / Procedimiento' },
  { rtdId: 6, rtdCodigo: '06', rtdDescripcion: 'Resultado de Laboratorio / Imagen' },
  { rtdId: 7, rtdCodigo: '07', rtdDescripcion: 'Historia Clínica Externa' },
]

export const MOCK_PROCEDURES: Procedure[] = [
  {
    id: 1,
    code: '890201',
    name: 'Consulta de primera vez medicina general',
    description: 'Consulta médica ambulatoria de primera vez',
    studyNumber: 1001,
    serviceId: 12,
    itemType: 1,
  },
  {
    id: 2,
    code: '879111',
    name: 'Tomografía axial computarizada de cráneo',
    description: 'TAC de cráneo simple sin contraste',
    studyNumber: 1002,
    serviceId: 24,
    itemType: 2,
  },
  {
    id: 3,
    code: '881202',
    name: 'Ecocardiograma transtorácico',
    description: 'Estudio Doppler color transtorácico',
    studyNumber: 1003,
    serviceId: 18,
    itemType: 2,
  },
  {
    id: 4,
    code: '902210',
    name: 'Hemograma IV',
    description: 'Cuadro hemático automatizado completo',
    studyNumber: 1004,
    serviceId: 9,
    itemType: 3,
  },
]

export function createMockProceduresResponse(): ApiResponse<ProceduresData> {
  return {
    success: true,
    data: {
      totalCount: MOCK_PROCEDURES.length,
      procedures: MOCK_PROCEDURES,
    },
    error: null,
  }
}

export const MOCK_DOCUMENTS: ClinicalDocument[] = [
  {
    id: 101,
    medicalRecordId: 37579141,
    admissionId: 458912,
    description: 'Póliza SOAT vigente y reporte de accidente',
    documentType: { id: 1, name: 'Soportes SOAT ECAT' },
    file: {
      name: 'soporte-soat-37579141.pdf',
      extension: '.pdf',
      sizeKb: 420,
      url: 'https://example.org/docs/soporte-soat-37579141.pdf',
      isScanned: true,
    },
    registeredAt: '2026-12-10T09:30:00',
    belongsToPatient: true,
  },
  {
    id: 102,
    medicalRecordId: 37579141,
    admissionId: 458912,
    description: 'Cédula de ciudadanía ampliada al 150%',
    documentType: { id: 2, name: 'Documento de Identidad' },
    file: {
      name: 'cedula-paciente.jpg',
      extension: '.jpg',
      sizeKb: 285,
      url: 'https://example.org/docs/cedula-paciente.jpg',
      isScanned: false,
    },
    registeredAt: '2026-12-11T14:15:00',
    belongsToPatient: true,
  },
  {
    id: 103,
    medicalRecordId: 37579141,
    admissionId: 412005,
    description: 'Autorización procedimiento ambulatorio',
    documentType: { id: 3, name: 'Autorización EPS' },
    file: {
      name: 'autorizacion-eps.png',
      extension: '.png',
      sizeKb: 164,
      url: 'https://example.org/docs/autorizacion-eps.png',
      isScanned: false,
    },
    registeredAt: '2026-11-22T11:05:00',
    belongsToPatient: false,
  },
  {
    id: 104,
    medicalRecordId: 88201455,
    admissionId: 500310,
    description: 'Consentimiento informado anestesia',
    documentType: { id: 4, name: 'Consentimiento Informado' },
    file: {
      name: 'consentimiento-anestesia.pdf',
      extension: '.pdf',
      sizeKb: 512,
      url: 'https://example.org/docs/consentimiento-anestesia.pdf',
      isScanned: true,
    },
    registeredAt: '2026-12-12T16:40:00',
    belongsToPatient: true,
  },
]

export function createMockDocumentsResponse(filters: DocumentFilters): ApiResponse<DocumentsData> {
  const hc = filters.medicalRecordId.trim()
  const admission = filters.admissionId.trim()

  const filtered = MOCK_DOCUMENTS.filter((doc) => {
    if (hc && String(doc.medicalRecordId) !== hc) {
      return false
    }
    if (admission && admission !== '0' && String(doc.admissionId ?? '') !== admission) {
      return false
    }
    if (filters.scope === 'current' && !doc.belongsToPatient) {
      return false
    }
    return true
  })

  return {
    success: true,
    data: {
      totalCount: filtered.length,
      documents: filtered,
    },
    error: null,
  }
}
