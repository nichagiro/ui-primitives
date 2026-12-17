import type { SelectOption } from '../../form/Select'
import type { Column } from '../../ui/DataTable'
import type { PendingItem, PendingTableRow } from './types'

export const DEFAULT_PENDING_ADMISSIONS_URL = '/api/v1/admissions/patients/{id}/pending'
export const PENDING_TYPE_ALL = 'all'

export function getPendingItemKey(item: PendingItem): string {
  return `${item.pendingId}-${item.sequence}-${item.registrationNumber}-${item.cupsId}-${item.code}`
}

export function formatPendingDate(value: string): string {
  if (!value) return '-'
  const parsed = new Date(value)
  if (Number.isNaN(parsed.getTime())) return value

  const pad = (n: number) => String(n).padStart(2, '0')
  return `${pad(parsed.getDate())}/${pad(parsed.getMonth() + 1)}/${parsed.getFullYear()} ${pad(parsed.getHours())}:${pad(parsed.getMinutes())}`
}

export function isOverdueAppointment(item: PendingItem, referenceDate: Date = new Date()): boolean {
  if (item.pendingType.trim().toLowerCase() !== 'cita') return false
  const parsed = new Date(item.date)
  if (Number.isNaN(parsed.getTime())) return false
  return parsed.getTime() < referenceDate.getTime()
}

function collectPendingTypes(items: PendingItem[], target: Set<string>) {
  for (const item of items) {
    const trimmed = item.pendingType?.trim()
    if (trimmed) {
      target.add(trimmed)
    }
    if (Array.isArray(item.children) && item.children.length > 0) {
      collectPendingTypes(item.children, target)
    }
  }
}

export function buildPendingTypeOptions(items: PendingItem[]): SelectOption[] {
  const uniqueTypes = new Set<string>()
  collectPendingTypes(items, uniqueTypes)

  const sortedTypes = Array.from(uniqueTypes).sort((a, b) => a.localeCompare(b, 'es'))
  return [
    { value: PENDING_TYPE_ALL, label: 'Todos' },
    ...sortedTypes.map((type) => ({ value: type, label: type })),
  ]
}

export type IndexedPendingParent = {
  parentKey: string
  item: PendingItem
}

export function indexPendingParents(items: PendingItem[]): IndexedPendingParent[] {
  const counts = new Map<string, number>()

  return items.map((item) => {
    const baseKey = getPendingItemKey(item)
    const count = counts.get(baseKey) ?? 0
    counts.set(baseKey, count + 1)
    const parentKey = count === 0 ? baseKey : `${baseKey}#${count}`
    return { parentKey, item }
  })
}

export function matchesPendingSearch(item: PendingItem, normalizedQuery: string): boolean {
  if (!normalizedQuery) return true

  const searchableValues = [
    String(item.registrationNumber),
    item.pendingType,
    item.date,
    formatPendingDate(item.date),
    item.entityName,
    item.code,
    item.description,
    item.specialistName,
    item.origin,
  ]

  return searchableValues.some((val) => val?.toLowerCase().includes(normalizedQuery))
}

function matchesItemOrChildren(
  item: PendingItem,
  normalizedQuery: string,
  pendingType: string,
): boolean {
  const matchesType =
    pendingType === PENDING_TYPE_ALL ||
    item.pendingType.trim().toLowerCase() === pendingType.trim().toLowerCase()

  const matchesSelf = matchesType && matchesPendingSearch(item, normalizedQuery)
  if (matchesSelf) return true

  if (!Array.isArray(item.children) || item.children.length === 0) return false
  return item.children.some((child) => matchesItemOrChildren(child, normalizedQuery, pendingType))
}

export function filterIndexedPendingParents(
  indexed: IndexedPendingParent[],
  searchQuery: string,
  pendingType: string,
): IndexedPendingParent[] {
  const normalizedQuery = searchQuery.trim().toLowerCase()
  const hasTypeFilter = pendingType !== PENDING_TYPE_ALL

  if (!normalizedQuery && !hasTypeFilter) return indexed

  return indexed.filter(({ item }) => matchesItemOrChildren(item, normalizedQuery, pendingType))
}

function pushChildRows(
  rows: PendingTableRow[],
  children: PendingItem[],
  parent: PendingItem,
  parentKey: string,
  pathPrefix: string,
  depth: number,
) {
  children.forEach((child, index) => {
    const rowKey = `${pathPrefix}::${getPendingItemKey(child)}#${index}`
    rows.push({
      rowKey,
      parentKey,
      item: child,
      parent,
      isChild: true,
      depth,
    })

    if (Array.isArray(child.children) && child.children.length > 0) {
      pushChildRows(rows, child.children, parent, parentKey, rowKey, depth + 1)
    }
  })
}

export function flattenIndexedPendingParents(indexed: IndexedPendingParent[]): PendingTableRow[] {
  const rows: PendingTableRow[] = []

  for (const { parentKey, item } of indexed) {
    rows.push({
      rowKey: parentKey,
      parentKey,
      item,
      parent: item,
      isChild: false,
      depth: 0,
    })

    if (Array.isArray(item.children) && item.children.length > 0) {
      pushChildRows(rows, item.children, item, parentKey, parentKey, 1)
    }
  }

  return rows
}

export const DEFAULT_PENDING_COLUMNS: Column<PendingItem>[] = [
  {
    header: 'Nro. Registro',
    key: 'registrationNumber',
    sortable: true,
    render: (row) => <span className="whitespace-nowrap tabular-nums">{row.registrationNumber}</span>,
  },
  {
    header: 'Tipo Pendiente',
    key: 'pendingType',
    sortable: true,
    render: (row) => <span className="whitespace-nowrap">{row.pendingType}</span>,
  },
  {
    header: 'Fecha',
    key: 'date',
    sortable: true,
    render: (row) => <span className="whitespace-nowrap tabular-nums">{formatPendingDate(row.date)}</span>,
  },
  {
    header: 'Entidad',
    key: 'entityName',
    sortable: true,
    render: (row) => <span className="block max-w-[14rem] whitespace-normal">{row.entityName || '-'}</span>,
  },
  {
    header: 'Código',
    key: 'code',
    sortable: true,
    render: (row) => <span className="whitespace-nowrap font-mono text-xs">{row.code}</span>,
  },
  {
    header: 'Descripción',
    key: 'description',
    sortable: true,
    render: (row) => <span className="block min-w-[16rem] whitespace-normal">{row.description}</span>,
  },
  {
    header: 'Cantidad',
    key: 'quantity',
    sortable: true,
    className: 'text-center',
    sortValue: (row) => String(row.quantity).padStart(10, '0'),
    render: (row) => <span className="tabular-nums">{row.quantity}</span>,
  },
  {
    header: 'Especialista',
    key: 'specialistName',
    sortable: true,
    render: (row) => <span className="block max-w-[14rem] whitespace-normal">{row.specialistName || '-'}</span>,
  },
]
