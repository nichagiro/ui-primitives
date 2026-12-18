import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useRequest } from '../../../hooks'
import { getAppOrigin, isDevelopmentEnv } from '../../../lib/env'
import { fetchPendingAdmissions } from './api'
import {
  DEFAULT_PENDING_ADMISSIONS_URL,
  DEFAULT_PENDING_COLUMNS,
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
    endpoint = `${getAppOrigin()}${DEFAULT_PENDING_ADMISSIONS_URL}`,
    useMock = isDevelopmentEnv(),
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
  const [selectedKeys, setSelectedKeys] = useState<string[]>([])

  if (isOpen !== prevOpen) {
    setPrevOpen(isOpen)
    setSelectedKeys([])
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
      if (wasOpenRef.current) {
        wasOpenRef.current = false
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

  const tableRows = useMemo(
    () => flattenIndexedPendingParents(indexedParents),
    [indexedParents],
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
    selectedKeys,
    selectedKeysSet,
    selectedItems,
    handleOpen,
    handleClose,
    handleCancel,
    handleSelectionChange,
    handleConfirm,
  }
}
