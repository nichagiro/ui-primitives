import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useRequest } from '../../../hooks'
import { fetchPatients } from './api'
import {
  DEFAULT_PATIENT_COLUMNS,
  DEFAULT_PATIENTS_SEARCH_URL,
  formatPatientLabel,
  hasSearchErrors,
  validateSearchParams,
} from './helpers'
import {
  PATIENT_SEARCH_BY,
  type BuscarPacienteProps,
  type PatientRecord,
  type PatientSearchBy,
  type PatientSearchErrors,
  type PatientSearchParams,
} from './types'

export function useBuscarPaciente(props: BuscarPacienteProps) {
  const {
    defaultOpen = false,
    open: controlledOpen,
    onOpenChange,
    closeOnSelect = true,
    value: controlledValue,
    defaultValue = null,
    onSelect,
    onClear,
    documentNumber: initialDocumentNumber,
    defaultSearchBy = PATIENT_SEARCH_BY.DOCUMENT_NUMBER,
    endpoint = DEFAULT_PATIENTS_SEARCH_URL,
    useMock = true,
    onSearch,
    columns = DEFAULT_PATIENT_COLUMNS,
    formatSelectedLabel = formatPatientLabel,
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

  const [internalSelectedPatient, setInternalSelectedPatient] = useState<PatientRecord | null>(defaultValue)
  const isControlledValue = controlledValue !== undefined
  const selectedPatient = isControlledValue ? controlledValue : internalSelectedPatient

  const [pendingSelection, setPendingSelection] = useState<PatientRecord | null>(selectedPatient)
  const [hasSearched, setHasSearched] = useState(false)
  const [searchErrors, setSearchErrors] = useState<PatientSearchErrors>({})
  const [searchParams, setSearchParams] = useState<PatientSearchParams>(() => {
    const trimmedDoc = initialDocumentNumber?.trim() ?? ''
    return {
      searchBy: trimmedDoc ? PATIENT_SEARCH_BY.DOCUMENT_NUMBER : defaultSearchBy,
      documentNumber: trimmedDoc,
      firstName: '',
      lastName: '',
    }
  })

  const searchRequest = useRequest<PatientRecord[], PatientSearchParams>(
    async (params, signal) => {
      if (onSearch) {
        return onSearch(params, signal)
      }
      return fetchPatients({
        url: endpoint,
        params,
        useMock,
        signal,
      })
    },
    {
      initialData: [],
      onSuccess: () => {
        setHasSearched(true)
      },
    },
  )

  const executeSearch = searchRequest.execute
  const resetSearch = searchRequest.reset

  const autoQueriedRef = useRef(false)
  const lastMockRef = useRef<boolean | null>(null)

  useEffect(() => {
    if (!isOpen) {
      autoQueriedRef.current = false
      return
    }

    if (lastMockRef.current !== null && lastMockRef.current !== useMock) {
      autoQueriedRef.current = false
      resetSearch()
    }
    lastMockRef.current = useMock

    const trimmedDoc = initialDocumentNumber?.trim() ?? ''
    if (!autoQueriedRef.current && trimmedDoc) {
      autoQueriedRef.current = true
      void executeSearch({
        searchBy: PATIENT_SEARCH_BY.DOCUMENT_NUMBER,
        documentNumber: trimmedDoc,
        firstName: '',
        lastName: '',
      })
    }
  }, [isOpen, useMock, initialDocumentNumber, executeSearch, resetSearch])

  const patients = useMemo(
    () => searchRequest.data ?? [],
    [searchRequest.data],
  )

  const selectedRowKeys = useMemo<(string | number)[]>(
    () => (pendingSelection ? [pendingSelection.numero] : []),
    [pendingSelection],
  )

  const displayValue = useMemo(
    () => (selectedPatient ? formatSelectedLabel(selectedPatient) : ''),
    [selectedPatient, formatSelectedLabel],
  )

  const handleOpen = useCallback(() => {
    const trimmedDoc = initialDocumentNumber?.trim() ?? ''
    if (trimmedDoc) {
      setSearchParams({
        searchBy: PATIENT_SEARCH_BY.DOCUMENT_NUMBER,
        documentNumber: trimmedDoc,
        firstName: '',
        lastName: '',
      })
    }
    setSearchErrors({})
    setPendingSelection(selectedPatient)
    setIsOpen(true)
  }, [initialDocumentNumber, selectedPatient, setIsOpen])

  const handleClose = useCallback(() => {
    setPendingSelection(null)
    setSearchErrors({})
    setIsOpen(false)
  }, [setIsOpen])

  const handleCancel = useCallback(() => {
    handleClose()
  }, [handleClose])

  const handleSearchByChange = useCallback((nextSearchBy: PatientSearchBy) => {
    setSearchErrors({})
    setSearchParams((prev) => ({
      searchBy: nextSearchBy,
      documentNumber: nextSearchBy === PATIENT_SEARCH_BY.FULL_NAME ? '' : prev.documentNumber,
      firstName: nextSearchBy === PATIENT_SEARCH_BY.DOCUMENT_NUMBER ? '' : prev.firstName,
      lastName: nextSearchBy === PATIENT_SEARCH_BY.DOCUMENT_NUMBER ? '' : prev.lastName,
    }))
  }, [])

  const handleFieldChange = useCallback((field: 'documentNumber' | 'firstName' | 'lastName', value: string) => {
    setSearchParams((prev) => ({ ...prev, [field]: value }))
    setSearchErrors((prev) => (prev[field] ? { ...prev, [field]: undefined } : prev))
  }, [])

  const handleSearch = useCallback(() => {
    const errors = validateSearchParams(searchParams)
    if (hasSearchErrors(errors)) {
      setSearchErrors(errors)
      return
    }
    setSearchErrors({})
    setPendingSelection(null)
    void executeSearch(searchParams)
  }, [executeSearch, searchParams])

  const handleSelectionChange = useCallback(
    (keys: (string | number)[]) => {
      const [id] = keys
      if (id === undefined) {
        setPendingSelection(null)
        return
      }
      const match = patients.find((p) => String(p.numero) === String(id)) ?? null
      setPendingSelection(match)
    },
    [patients],
  )

  const handleConfirm = useCallback(() => {
    if (!pendingSelection) return

    if (!isControlledValue) {
      setInternalSelectedPatient(pendingSelection)
    }

    onSelect?.(pendingSelection)

    if (closeOnSelect) {
      setPendingSelection(null)
      setSearchErrors({})
      setIsOpen(false)
    }
  }, [closeOnSelect, isControlledValue, onSelect, pendingSelection, setIsOpen])

  const handleClear = useCallback(() => {
    if (!isControlledValue) {
      setInternalSelectedPatient(null)
    }
    setPendingSelection(null)
    onClear?.()
  }, [isControlledValue, onClear])

  return {
    isOpen,
    useMock,
    isCustomSearch: Boolean(onSearch),
    columns,
    selectedPatient,
    pendingSelection,
    displayValue,
    patients,
    selectedRowKeys,
    hasSearched,
    loading: searchRequest.loading,
    searchError: searchRequest.error?.message ?? null,
    searchParams,
    searchErrors,
    handleOpen,
    handleClose,
    handleCancel,
    handleSearchByChange,
    handleFieldChange,
    handleSearch,
    handleSelectionChange,
    handleConfirm,
    handleClear,
  }
}
