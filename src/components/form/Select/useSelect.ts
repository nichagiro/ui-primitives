import {
  useState,
  useRef,
  useEffect,
  useCallback,
  useMemo,
  useId,
  Children,
  isValidElement,
  type ReactNode,
  type ChangeEvent,
} from 'react'
import { assignRef } from '../../../lib/assignRef'
import { calcDropdownPosition, getOptionText, type SelectDropdownPosition } from './helpers'
import type { NormalizedOption, OptionValue, SelectProps } from './types'

const SHOWN = 3
const MAX_TITLE_LABELS = 50

export type UseSelectReturn = ReturnType<typeof useSelect>

function isSameDropdownPos(a: SelectDropdownPosition | null, b: SelectDropdownPosition | null): boolean {
  if (a === b) return true
  if (!a || !b) return false
  return (
    a.top === b.top
    && a.bottom === b.bottom
    && a.left === b.left
    && a.width === b.width
    && a.maxHeight === b.maxHeight
  )
}

export function useSelect(props: SelectProps) {
  const {
    children,
    options: optionsProp,
    multiple = false,
    selectAll,
    searchable,
    loading,
    onChange,
    disabled,
    defaultValue,
    value,
    name,
    ref,
  } = props

  const [{ isOpen, highlightedIndex, searchQuery, scrollVersion }, setDropdown] = useState({
    isOpen: false,
    highlightedIndex: -1,
    searchQuery: '',
    scrollVersion: 0,
  })
  const [internalValues, setInternalValues] = useState<OptionValue[]>(() => {
    const init = value !== undefined && value !== null ? value : defaultValue
    if (init !== undefined && init !== null) {
      if (multiple) return (Array.isArray(init) ? init : [init]) as OptionValue[]
      return [init] as OptionValue[]
    }
    return []
  })
  const containerRef = useRef<HTMLDivElement>(null)
  const listboxRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const searchInputRef = useRef<HTMLInputElement>(null)
  const isEmittingRef = useRef(false)
  const [portalTarget, setPortalTarget] = useState<Element>(document.body)
  const [dropdownPos, setDropdownPos] = useState<SelectDropdownPosition | null>(null)

  const setInputRef = useCallback((el: HTMLInputElement | null) => {
    inputRef.current = el
    assignRef(ref, el as unknown as HTMLSelectElement | null)
  }, [ref])

  const currentValues = useMemo<OptionValue[]>(() => {
    if (value !== undefined && value !== null) {
      return multiple
        ? (Array.isArray(value) ? value : [value]) as OptionValue[]
        : [value] as OptionValue[]
    }
    return internalValues
  }, [value, multiple, internalValues])

  const currentValuesSet = useMemo(
    () => new Set(currentValues.map(String)),
    [currentValues],
  )

  const options = useMemo<NormalizedOption[]>(() => {
    if (optionsProp) {
      return optionsProp.map((opt) => {
        const text = opt.searchText ?? getOptionText(opt.label)
        return {
          value: opt.value,
          key: String(opt.value),
          label: opt.label,
          text,
          searchText: text.toLowerCase(),
        }
      })
    }

    const parsed: NormalizedOption[] = []
    Children.forEach(children, (child) => {
      if (isValidElement<{ value: string | number; children: ReactNode }>(child) && child.type === 'option') {
        const text = getOptionText(child.props.children)
        parsed.push({
          value: child.props.value as OptionValue,
          key: String(child.props.value),
          label: child.props.children,
          text,
          searchText: text.toLowerCase(),
        })
      }
    })
    return parsed
  }, [optionsProp, children])

  const filteredOptions = useMemo(() => {
    if (!searchQuery) return options
    const queryLower = searchQuery.toLowerCase()
    return options.filter((opt) => opt.searchText.includes(queryLower))
  }, [options, searchQuery])

  const filteredAllSelected = useMemo(
    () => filteredOptions.length > 0 && filteredOptions.every((o) => currentValuesSet.has(o.key)),
    [filteredOptions, currentValuesSet],
  )

  const showSelectAll = !!(selectAll && multiple)
  const itemCount = filteredOptions.length + (showSelectAll ? 1 : 0)

  const selectedLabels = useMemo(() => {
    if (currentValuesSet.size === 0) return []
    const labels: string[] = []
    for (const opt of options) {
      if (currentValuesSet.has(opt.key)) labels.push(opt.text)
    }
    return labels
  }, [options, currentValuesSet])

  const displayValue = useMemo(
    () => selectedLabels.slice(0, SHOWN).join(', '),
    [selectedLabels],
  )

  const triggerTitle = useMemo(() => {
    if (selectedLabels.length <= MAX_TITLE_LABELS) return selectedLabels.join(', ')
    return `${selectedLabels.slice(0, MAX_TITLE_LABELS).join(', ')} (+${selectedLabels.length - MAX_TITLE_LABELS} más)`
  }, [selectedLabels])

  function emitChange(nextValues: OptionValue[]) {
    isEmittingRef.current = true
    if (inputRef.current) inputRef.current.value = nextValues.join(',')
    isEmittingRef.current = false
    const emit = { value: multiple ? nextValues : nextValues[0], name }
    onChange?.({
      target: emit as EventTarget & HTMLSelectElement,
      currentTarget: emit as EventTarget & HTMLSelectElement,
    } as ChangeEvent<HTMLSelectElement>)
  }

  function handleOptionClick(optValue: OptionValue) {
    const optKey = String(optValue)
    const isSelected = currentValuesSet.has(optKey)
    const nextValues: OptionValue[] = multiple
      ? isSelected
        ? currentValues.filter((v) => String(v) !== optKey)
        : [...currentValues, optValue]
      : [optValue]

    setInternalValues(nextValues)
    emitChange(nextValues)

    if (!multiple) {
      setDropdown({ isOpen: false, highlightedIndex: -1, searchQuery: '', scrollVersion: 0 })
    }
  }

  function handleSelectAll() {
    let nextValues: OptionValue[]
    if (filteredAllSelected) {
      const filteredKeySet = new Set(filteredOptions.map((o) => o.key))
      nextValues = currentValues.filter((v) => !filteredKeySet.has(String(v)))
    } else {
      const seen = new Set(currentValuesSet)
      nextValues = [...currentValues]
      for (const opt of filteredOptions) {
        if (!seen.has(opt.key)) {
          seen.add(opt.key)
          nextValues.push(opt.value)
        }
      }
    }

    setInternalValues(nextValues)
    emitChange(nextValues)
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (!isOpen) {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown') {
        e.preventDefault()
        setPortalTarget(containerRef.current?.closest('dialog, [role="dialog"], [aria-modal="true"]') ?? document.body)
        setDropdownPos(calcDropdownPosition(containerRef.current))
        setDropdown({ isOpen: true, highlightedIndex: 0, searchQuery, scrollVersion: 1 })
      }
      return
    }

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault()
        setDropdown((prev) => ({
          ...prev,
          highlightedIndex: prev.highlightedIndex < itemCount - 1 ? prev.highlightedIndex + 1 : prev.highlightedIndex,
          scrollVersion: prev.scrollVersion + 1,
        }))
        break
      case 'ArrowUp':
        e.preventDefault()
        setDropdown((prev) => ({
          ...prev,
          highlightedIndex: prev.highlightedIndex > 0 ? prev.highlightedIndex - 1 : 0,
          scrollVersion: prev.scrollVersion + 1,
        }))
        break
      case 'Enter':
      case ' ':
        e.preventDefault()
        if (highlightedIndex >= 0 && highlightedIndex < itemCount) {
          if (showSelectAll && highlightedIndex === 0) {
            handleSelectAll()
          } else {
            const optIndex = showSelectAll ? highlightedIndex - 1 : highlightedIndex
            handleOptionClick(filteredOptions[optIndex].value)
          }
        }
        break
      case 'Escape':
        e.preventDefault()
        setDropdown({ isOpen: false, highlightedIndex: -1, searchQuery: '', scrollVersion: 0 })
        break
    }
  }

  function handleSearchKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setDropdown((prev) => ({
        ...prev,
        highlightedIndex: prev.highlightedIndex < itemCount - 1 ? prev.highlightedIndex + 1 : 0,
        scrollVersion: prev.scrollVersion + 1,
      }))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setDropdown((prev) => ({
        ...prev,
        highlightedIndex: prev.highlightedIndex > 0 ? prev.highlightedIndex - 1 : itemCount - 1,
        scrollVersion: prev.scrollVersion + 1,
      }))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      if (highlightedIndex >= 0 && highlightedIndex < itemCount) {
        if (showSelectAll && highlightedIndex === 0) {
          handleSelectAll()
        } else {
          const optIndex = showSelectAll ? highlightedIndex - 1 : highlightedIndex
          handleOptionClick(filteredOptions[optIndex].value)
        }
      }
    } else if (e.key === 'Escape') {
      e.preventDefault()
      setDropdown({ isOpen: false, highlightedIndex: -1, searchQuery: '', scrollVersion: 0 })
    }
  }

  function handleSearchChange(e: ChangeEvent<HTMLInputElement>) {
    setDropdown((prev) => ({ ...prev, searchQuery: e.target.value, highlightedIndex: -1 }))
  }

  const handleHighlight = useCallback((index: number) => {
    setDropdown((prev) => (prev.highlightedIndex === index ? prev : { ...prev, highlightedIndex: index }))
  }, [])

  function onTriggerClick() {
    if (!disabled) {
      if (isOpen) {
        setDropdown({ isOpen: false, highlightedIndex: -1, searchQuery: '', scrollVersion: 0 })
      } else {
        setPortalTarget(containerRef.current?.closest('dialog, [role="dialog"], [aria-modal="true"]') ?? document.body)
        setDropdownPos(calcDropdownPosition(containerRef.current))
        setDropdown((prev) => ({ ...prev, isOpen: true }))
      }
    }
  }

  useEffect(() => {
    if (isOpen && searchable) {
      searchInputRef.current?.focus({ preventScroll: true })
    }
  }, [isOpen, searchable])

  useEffect(() => {
    if (!isOpen) return
    const handleClick = (e: MouseEvent) => {
      const target = e.target as Node
      const inside = containerRef.current?.contains(target) || listboxRef.current?.contains(target)
      if (!inside) {
        setDropdown({ isOpen: false, highlightedIndex: -1, searchQuery: '', scrollVersion: 0 })
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [isOpen])

  useEffect(() => {
    if (!isOpen) return

    const handleReposition = (e?: Event) => {
      if (e?.type === 'scroll' && e.target instanceof Node && listboxRef.current?.contains(e.target)) {
        return
      }
      setDropdownPos((prev) => {
        const next = calcDropdownPosition(containerRef.current)
        return isSameDropdownPos(prev, next) ? prev : next
      })
    }

    window.addEventListener('scroll', handleReposition, { capture: true })
    window.addEventListener('resize', handleReposition)

    return () => {
      window.removeEventListener('scroll', handleReposition, { capture: true })
      window.removeEventListener('resize', handleReposition)
    }
  }, [isOpen])

  useEffect(() => {
    const dialog = portalTarget instanceof HTMLDialogElement ? portalTarget : null
    if (!isOpen || !dialog) return

    const handleClose = () => {
      setDropdown({ isOpen: false, highlightedIndex: -1, searchQuery: '', scrollVersion: 0 })
    }

    dialog.addEventListener('close', handleClose)
    return () => dialog.removeEventListener('close', handleClose)
  }, [isOpen, portalTarget])

  useEffect(() => {
    const el = inputRef.current
    if (!el) return

    let currentValue = el.value

    Object.defineProperty(el, 'value', {
      get() {
        return currentValue
      },
      set(newVal) {
        currentValue = String(newVal)
        if (isEmittingRef.current) return
        const vals = currentValue.split(',').filter(Boolean)
        if (vals.length > 0) {
          setInternalValues(vals as OptionValue[])
        }
      },
      configurable: true,
      enumerable: true,
    })

    if (currentValue) {
      const vals = currentValue.split(',').filter(Boolean)
      if (vals.length > 0) {
        setInternalValues(vals as OptionValue[])
      }
    }
  }, [])

  const generatedId = useId()
  const selectId = props.id || generatedId

  return {
    isOpen,
    searchQuery,
    highlightedIndex,
    scrollVersion,
    currentValues,
    currentValuesSet,
    displayValue,
    triggerTitle,
    selectedLabels,
    filteredOptions,
    filteredAllSelected,
    itemCount,
    showSelectAll,
    loading: !!loading,
    multiple: !!multiple,
    searchable: !!searchable,
    disabled: !!disabled,
    colorScheme: props.colorScheme ?? 'primary',
    selectId,
    containerRef,
    listboxRef,
    searchInputRef,
    setInputRef,
    dropdownPos,
    portalTarget,
    onTriggerClick,
    handleKeyDown,
    handleSearchKeyDown,
    handleSearchChange,
    handleOptionClick,
    handleSelectAll,
    handleHighlight,
  }
}
