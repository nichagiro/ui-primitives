import { useState, useRef, useEffect, type UIEvent } from 'react'
import { CheckIcon, Spinner } from '../../../lib/Icons'
import {
  optionsScrollContainerClass,
  selectAllOptionClass,
  optionRowClass,
  optionCheckboxClass,
  optionCheckIconClass,
} from './styles'
import type { ColorScheme } from '../../../types'
import type { NormalizedOption, OptionValue } from './types'

const VIRTUALIZE_THRESHOLD = 50
const ITEM_HEIGHT = 36
const OVERSCAN = 5
const DEFAULT_VIEWPORT_HEIGHT = 240

type SelectOptionsListProps = {
  loading: boolean
  filteredOptions: NormalizedOption[]
  showSelectAll: boolean
  filteredAllSelected: boolean
  highlightedIndex: number
  scrollVersion: number
  maxHeight: number
  colorScheme: ColorScheme
  currentValuesSet: Set<string>
  multiple: boolean
  searchQuery: string
  onSelectAll: () => void
  onOptionClick: (value: OptionValue) => void
  onHighlight: (index: number) => void
}

export function SelectOptionsList({
  loading,
  filteredOptions,
  showSelectAll,
  filteredAllSelected,
  highlightedIndex,
  scrollVersion,
  maxHeight,
  colorScheme,
  currentValuesSet,
  multiple,
  searchQuery,
  onSelectAll,
  onOptionClick,
  onHighlight,
}: SelectOptionsListProps) {
  const listRef = useRef<HTMLDivElement>(null)
  const lastScrolledVersionRef = useRef(0)
  const [scrollState, setScrollState] = useState({ query: searchQuery, row: 0 })

  const isVirtualized = filteredOptions.length > VIRTUALIZE_THRESHOLD
  const viewportHeight = Math.max(ITEM_HEIGHT, maxHeight || DEFAULT_VIEWPORT_HEIGHT)

  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = 0
    }
  }, [searchQuery])

  useEffect(() => {
    if (scrollVersion === 0 || scrollVersion === lastScrolledVersionRef.current) return
    lastScrolledVersionRef.current = scrollVersion
    if (highlightedIndex < 0) return

    const container = listRef.current
    if (!container) return

    if (showSelectAll && highlightedIndex === 0) {
      container.scrollTop = 0
      return
    }

    const optIndex = showSelectAll ? highlightedIndex - 1 : highlightedIndex
    if (optIndex < 0 || optIndex >= filteredOptions.length) return

    if (isVirtualized) {
      const itemTop = optIndex * ITEM_HEIGHT
      const itemBottom = itemTop + ITEM_HEIGHT
      const viewTop = container.scrollTop
      const viewHeight = container.clientHeight || viewportHeight
      const viewBottom = viewTop + viewHeight
      if (itemTop < viewTop) {
        container.scrollTop = itemTop
      } else if (itemBottom > viewBottom) {
        container.scrollTop = itemBottom - viewHeight
      }
      return
    }

    const item = container.children[optIndex] as HTMLElement | undefined
    if (!item) return
    const itemTop = item.offsetTop
    const itemBottom = itemTop + item.offsetHeight
    const viewTop = container.scrollTop
    const viewBottom = viewTop + container.clientHeight
    if (itemTop < viewTop) {
      container.scrollTop = itemTop
    } else if (itemBottom > viewBottom) {
      container.scrollTop = itemBottom - container.clientHeight
    }
  }, [scrollVersion, highlightedIndex, showSelectAll, isVirtualized, filteredOptions.length, viewportHeight])

  if (loading) {
    return (
      <div className="flex items-center justify-center py-6">
        <Spinner className="mx-auto h-5 w-5 text-muted-foreground" />
      </div>
    )
  }

  if (filteredOptions.length === 0) {
    return (
      <p className="px-3 py-4 text-center text-sm text-muted-foreground">
        Sin resultados
      </p>
    )
  }

  function handleScroll(e: UIEvent<HTMLDivElement>) {
    if (!isVirtualized) return
    const nextRow = Math.floor(e.currentTarget.scrollTop / ITEM_HEIGHT)
    setScrollState((prev) =>
      prev.query === searchQuery && prev.row === nextRow
        ? prev
        : { query: searchQuery, row: nextRow },
    )
  }

  const rawRow = scrollState.query === searchQuery ? scrollState.row : 0
  const firstVisibleRow = Math.min(rawRow, Math.max(0, filteredOptions.length - 1))
  const visibleCount = Math.ceil(viewportHeight / ITEM_HEIGHT) + 1
  const startIndex = isVirtualized ? Math.max(0, firstVisibleRow - OVERSCAN) : 0
  const endIndex = isVirtualized
    ? Math.min(filteredOptions.length, firstVisibleRow + visibleCount + OVERSCAN)
    : filteredOptions.length

  const visibleOptions = isVirtualized
    ? filteredOptions.slice(startIndex, endIndex)
    : filteredOptions

  const totalHeight = filteredOptions.length * ITEM_HEIGHT
  const offsetY = startIndex * ITEM_HEIGHT

  const rows = visibleOptions.map((opt, localIndex) => {
    const optIndex = startIndex + localIndex
    const displayIndex = showSelectAll ? optIndex + 1 : optIndex
    const isSelected = currentValuesSet.has(opt.key)
    return (
      <div
        key={`${opt.key}-${optIndex}`}
        role="option"
        tabIndex={-1}
        aria-selected={isSelected}
        className={optionRowClass(displayIndex === highlightedIndex, isSelected, colorScheme, isVirtualized)}
        style={isVirtualized ? { height: ITEM_HEIGHT } : undefined}
        onClick={() => onOptionClick(opt.value)}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') onOptionClick(opt.value) }}
        onMouseEnter={() => onHighlight(displayIndex)}
      >
        {multiple && (
          <span className={optionCheckboxClass(isSelected, colorScheme)}>
            {isSelected && <CheckIcon className="h-3 w-3" />}
          </span>
        )}
        {isVirtualized ? <span className="truncate">{opt.label}</span> : opt.label}
      </div>
    )
  })

  return (
    <>
      {showSelectAll && (
        <div
          role="option"
          tabIndex={-1}
          aria-selected={filteredAllSelected}
          className={selectAllOptionClass(highlightedIndex === 0)}
          onClick={onSelectAll}
          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') onSelectAll() }}
          onMouseEnter={() => onHighlight(0)}
        >
          <span className={optionCheckboxClass(filteredAllSelected, colorScheme)}>
            <CheckIcon className={optionCheckIconClass(filteredAllSelected)} />
          </span>
          {`Seleccionar todos${searchQuery ? ` (${filteredOptions.length} resultados)` : ''}`}
        </div>
      )}
      <div
        ref={listRef}
        className={optionsScrollContainerClass}
        onScroll={handleScroll}
      >
        {isVirtualized ? (
          <div style={{ height: totalHeight, position: 'relative' }}>
            <div style={{ transform: `translateY(${offsetY}px)` }}>
              {rows}
            </div>
          </div>
        ) : rows}
      </div>
    </>
  )
}
