import { useState, useEffect, useCallback, useMemo, useRef } from 'react'
import { useRequest } from '../../../hooks'
import { getAppOrigin, isDevelopmentEnv } from '../../../lib/env'
import {
  DEFAULT_ALLOWED_FORMATS,
  DEFAULT_DELETE_URL,
  DEFAULT_DOCUMENTS_URL,
  DEFAULT_DOCUMENT_TYPES_URL,
  DEFAULT_MAX_FILE_SIZE,
  DEFAULT_PROCEDURES_URL,
  DEFAULT_UPLOAD_URL,
  formatAllowedFormatsLabel,
  hasFilterValues,
  isAllowedFile,
  normalizeFilterValue,
} from './helpers'
import { deleteDocument, fetchDocuments, fetchDocumentTypes, fetchProcedures, uploadDocument } from './api'
import type {
  ClinicalDocument,
  DocumentCollectorProps,
  DocumentFilters,
  DocumentFormErrors,
  DocumentMode,
  DocumentScope,
  DocumentsData,
  ProceduresData,
  TipoDocumento,
} from './types'

export function useDocumentCollector(props: DocumentCollectorProps) {
  const {
    registrationNumber,
    admissionId,
    medicalRecordId,
    invoiceId,
    scope: initialScope = 'historical',
    autoSubmit = false,
    defaultOpen = false,
    open: controlledOpen,
    onOpenChange,
    endpoints,
    useMock = isDevelopmentEnv(),
    allowedFormats = DEFAULT_ALLOWED_FORMATS,
    maxFileSize = DEFAULT_MAX_FILE_SIZE,
    onDocumentsLoaded,
    onDocumentAdded,
    onDocumentDeleted,
    onDocumentDownload,
  } = props

  const [internalOpen, setInternalOpen] = useState(defaultOpen)
  const isControlledOpen = controlledOpen !== undefined
  const isOpen = isControlledOpen ? controlledOpen : internalOpen

  const setIsOpen = useCallback(
    (next: boolean) => {
      if (!isControlledOpen) {
        setInternalOpen(next)
      }
      onOpenChange?.(next)
    },
    [isControlledOpen, onOpenChange],
  )

  const [prevOpen, setPrevOpen] = useState(isOpen)
  const [filters, setFilters] = useState<DocumentFilters>(() => ({
    registrationNumber: normalizeFilterValue(registrationNumber),
    admissionId: normalizeFilterValue(admissionId),
    medicalRecordId: normalizeFilterValue(medicalRecordId),
    scope: initialScope,
  }))

  const [documentTypeId, setDocumentTypeId] = useState<string>('')
  const [procedureId, setProcedureId] = useState<string>('')
  const [description, setDescription] = useState<string>('')
  const [activeTab, setActiveTab] = useState<DocumentMode>('attach')
  const [files, setFiles] = useState<File[]>([])
  const [formErrors, setFormErrors] = useState<DocumentFormErrors>({})
  const [formResetKey, setFormResetKey] = useState(0)
  const [deletingId, setDeletingId] = useState<number | null>(null)

  if (isOpen !== prevOpen) {
    setPrevOpen(isOpen)
    setFilters({
      registrationNumber: normalizeFilterValue(registrationNumber),
      admissionId: normalizeFilterValue(admissionId),
      medicalRecordId: normalizeFilterValue(medicalRecordId),
      scope: initialScope,
    })
    if (!isOpen) {
      setDocumentTypeId('')
      setProcedureId('')
      setDescription('')
      setActiveTab('attach')
      setFiles([])
      setFormErrors({})
      setFormResetKey((k) => k + 1)
      setDeletingId(null)
    }
  }

  const origin = getAppOrigin()
  const documentTypesUrl = endpoints?.documentTypesUrl ?? `${origin}${DEFAULT_DOCUMENT_TYPES_URL}`
  const proceduresUrl = endpoints?.proceduresUrl ?? `${origin}${DEFAULT_PROCEDURES_URL}`
  const documentsUrl = endpoints?.documentsUrl ?? `${origin}${DEFAULT_DOCUMENTS_URL}`
  const uploadUrl = endpoints?.uploadUrl ?? `${origin}${DEFAULT_UPLOAD_URL}`
  const deleteUrl = endpoints?.deleteUrl ?? `${origin}${DEFAULT_DELETE_URL}`

  const documentTypesRequest = useRequest<TipoDocumento[], void>(
    async (_params, signal) => fetchDocumentTypes({ url: documentTypesUrl, useMock, signal }),
    { initialData: [] },
  )

  const proceduresRequest = useRequest<ProceduresData, void>(
    async (_params, signal) => fetchProcedures({ url: proceduresUrl, invoiceId, useMock, signal }),
    { initialData: { totalCount: 0, procedures: [] } },
  )

  const documentsRequest = useRequest<
    DocumentsData,
    Pick<DocumentFilters, 'registrationNumber' | 'admissionId' | 'medicalRecordId'>
  >(
    async (queryFilters, signal) => fetchDocuments({ url: documentsUrl, filters: queryFilters, useMock, signal }),
    {
      initialData: { totalCount: 0, documents: [] },
      onSuccess: (result) => {
        onDocumentsLoaded?.(result)
      },
    },
  )

  const uploadRequest = useRequest<ClinicalDocument, { file: File | null; docTypes: TipoDocumento[] }>(
    async ({ file, docTypes }, signal) =>
      uploadDocument({
        url: uploadUrl,
        payload: {
          registrationNumber: filters.registrationNumber,
          admissionId: filters.admissionId,
          medicalRecordId: filters.medicalRecordId,
          scope: filters.scope,
          documentTypeId: Number(documentTypeId),
          procedureId: procedureId || undefined,
          description,
          mode: activeTab,
          file,
        },
        documentTypes: docTypes,
        useMock,
        signal,
      }),
  )

  const deleteRequest = useRequest<boolean, number>(
    async (docId, signal) => {
      await deleteDocument({ url: deleteUrl, documentId: docId, useMock, signal })
      return true
    },
  )

  const wasOpenRef = useRef(false)
  const initialAutoQueriedRef = useRef(false)
  const catalogsLoadedRef = useRef(false)
  const lastLoadedMockRef = useRef<boolean | null>(null)
  const lastInvoiceIdRef = useRef<string | number | undefined>(invoiceId)

  const executeLoadTypes = documentTypesRequest.execute
  const executeLoadProcedures = proceduresRequest.execute
  const executeQueryDocs = documentsRequest.execute
  const resetTypes = documentTypesRequest.reset
  const resetProcedures = proceduresRequest.reset
  const resetDocuments = documentsRequest.reset
  const resetUpload = uploadRequest.reset
  const resetDelete = deleteRequest.reset

  useEffect(() => {
    if (!isOpen) {
      initialAutoQueriedRef.current = false
      if (wasOpenRef.current) {
        wasOpenRef.current = false
        resetDocuments()
        resetUpload()
        resetDelete()
      }
      return
    }

    wasOpenRef.current = true

    if (lastLoadedMockRef.current !== null && lastLoadedMockRef.current !== useMock) {
      catalogsLoadedRef.current = false
      initialAutoQueriedRef.current = false
      resetTypes()
      resetProcedures()
      resetDocuments()
      resetUpload()
      resetDelete()
    }
    lastLoadedMockRef.current = useMock

    if (!catalogsLoadedRef.current) {
      catalogsLoadedRef.current = true
      lastInvoiceIdRef.current = invoiceId
      void executeLoadTypes(undefined)
      void executeLoadProcedures(undefined)
    } else if (lastInvoiceIdRef.current !== invoiceId) {
      lastInvoiceIdRef.current = invoiceId
      resetProcedures()
      void executeLoadProcedures(undefined)
    }

    const initialQueryFilters = {
      registrationNumber: normalizeFilterValue(registrationNumber),
      admissionId: normalizeFilterValue(admissionId),
      medicalRecordId: normalizeFilterValue(medicalRecordId),
    }

    if (autoSubmit && !initialAutoQueriedRef.current && hasFilterValues(initialQueryFilters)) {
      initialAutoQueriedRef.current = true
      void executeQueryDocs(initialQueryFilters)
    }
  }, [
    isOpen,
    useMock,
    invoiceId,
    autoSubmit,
    registrationNumber,
    admissionId,
    medicalRecordId,
    executeLoadTypes,
    executeLoadProcedures,
    executeQueryDocs,
    resetTypes,
    resetProcedures,
    resetDocuments,
    resetUpload,
    resetDelete,
  ])

  const resetForm = useCallback(() => {
    setDocumentTypeId('')
    setProcedureId('')
    setDescription('')
    setFiles([])
    setFormErrors({})
    setFormResetKey((k) => k + 1)
  }, [])

  const handleOpen = useCallback(() => {
    setIsOpen(true)
  }, [setIsOpen])

  const handleClose = useCallback(() => {
    setIsOpen(false)
  }, [setIsOpen])

  const updateFilterField = useCallback(
    (field: 'registrationNumber' | 'admissionId' | 'medicalRecordId', value: string) => {
      setFilters((prev) => ({ ...prev, [field]: value }))
    },
    [],
  )

  const handleScopeChange = useCallback((nextScope: DocumentScope) => {
    setFilters((prev) => ({ ...prev, scope: nextScope }))
  }, [])

  const handleSearch = useCallback(() => {
    void executeQueryDocs({
      registrationNumber: filters.registrationNumber,
      admissionId: filters.admissionId,
      medicalRecordId: filters.medicalRecordId,
    })
  }, [executeQueryDocs, filters.admissionId, filters.medicalRecordId, filters.registrationNumber])

  const handleFilesChange = useCallback(
    (nextFiles: File[]) => {
      const file = nextFiles[0]
      if (file && !isAllowedFile(file, allowedFormats)) {
        setFiles([])
        setFormErrors((prev) => ({
          ...prev,
          file: `Formato no permitido. Usa: ${formatAllowedFormatsLabel(allowedFormats)}`,
        }))
        return
      }
      setFiles(nextFiles)
      setFormErrors((prev) => ({ ...prev, file: undefined }))
    },
    [allowedFormats],
  )

  const handleAddDocument = useCallback(async () => {
    const errors: DocumentFormErrors = {}
    if (!documentTypeId) {
      errors.documentTypeId = 'Seleccione un tipo de documento'
    }
    if (!description.trim()) {
      errors.description = 'Ingrese una descripción'
    }
    const selectedFile = files[0] ?? null
    if (activeTab === 'attach') {
      if (!selectedFile) {
        errors.file = 'Debe adjuntar un archivo'
      } else if (!isAllowedFile(selectedFile, allowedFormats)) {
        errors.file = `Formato no permitido. Usa: ${formatAllowedFormatsLabel(allowedFormats)}`
      }
    }

    if (errors.documentTypeId || errors.description || errors.file) {
      setFormErrors(errors)
      return
    }

    setFormErrors({})
    const created = await uploadRequest.execute({
      file: activeTab === 'attach' ? selectedFile : null,
      docTypes: documentTypesRequest.data ?? [],
    })

    if (!created) return

    documentsRequest.setData((prev) => {
      const currentDocs = prev?.documents ?? []
      return {
        totalCount: (prev?.totalCount ?? currentDocs.length) + 1,
        documents: [created, ...currentDocs],
      }
    })

    resetForm()
    onDocumentAdded?.(created)
  }, [
    activeTab,
    allowedFormats,
    description,
    documentTypeId,
    documentTypesRequest.data,
    documentsRequest,
    files,
    onDocumentAdded,
    resetForm,
    uploadRequest,
  ])

  const handleDeleteDocument = useCallback(
    async (doc: ClinicalDocument) => {
      setDeletingId(doc.id)
      const deleted = await deleteRequest.execute(doc.id)
      setDeletingId(null)

      if (!deleted) return

      documentsRequest.setData((prev) => {
        if (!prev) return prev
        const nextDocs = prev.documents.filter((d) => d.id !== doc.id)
        return {
          totalCount: Math.max(0, prev.totalCount - 1),
          documents: nextDocs,
        }
      })

      onDocumentDeleted?.(doc)
    },
    [deleteRequest, documentsRequest, onDocumentDeleted],
  )

  const handleDownloadDocument = useCallback(
    (doc: ClinicalDocument) => {
      if (onDocumentDownload) {
        onDocumentDownload(doc)
        return
      }
      if (doc.file.url) {
        window.open(doc.file.url, '_blank', 'noopener,noreferrer')
      }
    },
    [onDocumentDownload],
  )

  const documents = useMemo(() => {
    const allDocuments = documentsRequest.data?.documents ?? []
    if (filters.scope === 'current') {
      return allDocuments.filter((doc) => doc.belongsToPatient)
    }
    return allDocuments
  }, [documentsRequest.data?.documents, filters.scope])

  const totalCount =
    filters.scope === 'current'
      ? documents.length
      : (documentsRequest.data?.totalCount ?? documents.length)

  const activeError =
    documentsRequest.error?.message ||
    documentTypesRequest.error?.message ||
    proceduresRequest.error?.message ||
    uploadRequest.error?.message ||
    deleteRequest.error?.message ||
    null

  return {
    isOpen,
    useMock,
    filters,
    documents,
    totalCount,
    documentTypes: documentTypesRequest.data ?? [],
    loadingTypes: documentTypesRequest.loading,
    procedures: proceduresRequest.data?.procedures ?? [],
    loadingProcedures: proceduresRequest.loading,
    loadingDocuments: documentsRequest.loading,
    uploading: uploadRequest.loading,
    deletingId,
    activeError,
    documentTypeId,
    procedureId,
    description,
    activeTab,
    files,
    formErrors,
    formResetKey,
    allowedFormats,
    maxFileSize,
    handleOpen,
    handleClose,
    updateFilterField,
    handleScopeChange,
    handleSearch,
    resetForm,
    setDocumentTypeId: (val: string) => {
      setDocumentTypeId(val)
      setFormErrors((prev) => ({ ...prev, documentTypeId: undefined }))
    },
    setProcedureId,
    setDescription: (val: string) => {
      setDescription(val)
      setFormErrors((prev) => ({ ...prev, description: undefined }))
    },
    setActiveTab,
    handleFilesChange,
    handleAddDocument,
    handleDeleteDocument,
    handleDownloadDocument,
  }
}
