import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useRequest } from '../../../hooks'
import { fetchPendingAdmissions } from './api'
import {
  DEFAULT_PENDING_ADMISSIONS_URL,
  DEFAULT_PENDING_COLUMNS,
  PENDING_TYPE_ALL,
  buildPendingTypeOptions,
  filterIndexedPendingParents,
  flattenIndexedPendingParents,
  indexPendingParents,
  isOverdueAppointment,
} from './helpers'
import type { PendientesAdmisionProps, PendingItem } from './types'

export function usePendientesAdmision(props: PendientesAdmisionProps) {
  const {
    patientId,
    defaultOpen = false,
    open: controlledOpen,
    onOpenChange,
    closeOnSelect = true,
    selection = 'multiple',
    onSelect,
    endpoint = DEFAULT_PENDING_ADMISSIONS_URL,
    useMock = true,
    onFetch,
    columns = DEFAULT_PENDING_COLUMNS,
    isRowHighlighted = isOverdueAppointment,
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
  const [searchQuery, setSearchQuery] = useState('')
  const [pendingType, setPendingType] = useState(PENDING_TYPE_ALL)
  const [selectedKeys, setSelectedKeys] = useState<string[]>([])

  if (isOpen !== prevOpen) {
    setPrevOpen(isOpen)
    if (isOpen) {
      setSearchQuery('')
      setPendingType(PENDING_TYPE_ALL)
      setSelectedKeys([])
    }
  }

  const fetchRequest = useRequest<PendingItem[], string | number | undefined>(
    async (id, signal) => {
      if (onFetch) {
        const result = await onFetch(id, signal)
        return Array.isArray(result) ? result : []
      }
      return fetchPendingAdmissions({
        url: endpoint,
        patientId: id,
        useMock,
        signal,
      })
    },
    {
      initialData: [],
      onSuccess: () => {
        setSelectedKeys([])
      },
    },
  )

  const executeFetch = fetchRequest.execute
  const resetFetch = fetchRequest.reset

  const wasOpenRef = useRef(false)
  const lastSourceKeyRef = useRef<string | null>(null)

  useEffect(() => {
    const sourceKey = `${String(patientId ?? '')}|${String(useMock)}|${endpoint}`

    if (!isOpen) {
      wasOpenRef.current = false
      if (lastSourceKeyRef.current !== null && lastSourceKeyRef.current !== sourceKey) {
        resetFetch()
      }
      lastSourceKeyRef.current = sourceKey
      return
    }

    if (!wasOpenRef.current || lastSourceKeyRef.current !== sourceKey) {
      wasOpenRef.current = true
      lastSourceKeyRef.current = sourceKey
      void executeFetch(patientId)
    }
  }, [isOpen, patientId, useMock, endpoint, executeFetch, resetFetch])

  const rawItems = useMemo(
    () => fetchRequest.data ?? [],
    [fetchRequest.data],
  )

  const indexedParents = useMemo(
    () => indexPendingParents(rawItems),
    [rawItems],
  )

  const pendingTypeOptions = useMemo(
    () => buildPendingTypeOptions(rawItems),
    [rawItems],
  )

  const filteredParents = useMemo(
    () => filterIndexedPendingParents(indexedParents, searchQuery, pendingType),
    [indexedParents, searchQuery, pendingType],
  )

  const tableRows = useMemo(
    () => flattenIndexedPendingParents(filteredParents),
    [filteredParents],
  )

  const selectedKeysSet = useMemo(
    () => new Set(selectedKeys),
    [selectedKeys],
  )

  const selectedItems = useMemo(
    () => indexedParents.filter((entry) => selectedKeysSet.has(entry.parentKey)).map((entry) => entry.item),
    [indexedParents, selectedKeysSet],
  )

  const handleOpen = useCallback(() => {
    setIsOpen(true)
  }, [setIsOpen])

  const handleClose = useCallback(() => {
    setSelectedKeys([])
    setIsOpen(false)
  }, [setIsOpen])

  const handleCancel = useCallback(() => {
    handleClose()
  }, [handleClose])

  const handleReload = useCallback(() => {
    setSelectedKeys([])
    void executeFetch(patientId)
  }, [executeFetch, patientId])

  const handleSearchChange = useCallback((value: string) => {
    setSearchQuery(value)
  }, [])

  const handlePendingTypeChange = useCallback((value: string) => {
    setPendingType(value || PENDING_TYPE_ALL)
  }, [])

  const handleSelectionChange = useCallback((keys: (string | number)[]) => {
    setSelectedKeys(keys.map(String))
  }, [])

  const handleConfirm = useCallback(() => {
    if (selectedItems.length === 0) return

    onSelect?.(selectedItems)

    if (closeOnSelect) {
      setSelectedKeys([])
      setIsOpen(false)
    }
  }, [closeOnSelect, onSelect, selectedItems, setIsOpen])

  return {
    isOpen,
    useMock,
    isCustomFetch: Boolean(onFetch),
    columns,
    selection,
    isRowHighlighted,
    loading: fetchRequest.loading,
    fetchError: fetchRequest.error?.message ?? null,
    totalParentCount: indexedParents.length,
    tableRows,
    searchQuery,
    pendingType,
    pendingTypeOptions,
    selectedKeys,
    selectedKeysSet,
    selectedItems,
    hasActiveFilters: Boolean(searchQuery.trim() || pendingType !== PENDING_TYPE_ALL),
    handleOpen,
    handleClose,
    handleCancel,
    handleReload,
    handleSearchChange,
    handlePendingTypeChange,
    handleSelectionChange,
    handleConfirm,
  }
}
