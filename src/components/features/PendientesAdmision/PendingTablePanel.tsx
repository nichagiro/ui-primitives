import { useMemo, type ReactNode } from 'react'
import { DataTable, type Column } from '../../ui/DataTable'
import { Panel } from '../../ui/Panel'
import { formatPendingDate } from './helpers'
import type { PendingItem, PendingSelectionMode, PendingTableRow } from './types'

type PendingTablePanelProps = {
  columns: Column<PendingItem>[]
  rows: PendingTableRow[]
  selection: PendingSelectionMode
  selectedKeys: string[]
  selectedKeysSet: Set<string>
  loading: boolean
  isRowHighlighted: (item: PendingItem) => boolean
  onSelectionChange: (selected: (string | number)[]) => void
}

function getColumnSortBase(parent: PendingItem, col: Column<PendingItem>): string | number {
  if (col.sortValue) return col.sortValue(parent)
  if (col.key) {
    const val = parent[col.key]
    return typeof val === 'string' || typeof val === 'number' ? val : String(val ?? '')
  }
  return ''
}

function renderItemCell(item: PendingItem, col: Column<PendingItem>): ReactNode {
  if (col.render) return col.render(item)
  if (col.key) return item[col.key] as ReactNode
  return null
}

export function PendingTablePanel({
  columns,
  rows,
  selection,
  selectedKeys,
  selectedKeysSet,
  loading,
  isRowHighlighted,
  onSelectionChange,
}: PendingTablePanelProps) {
  const tableColumns = useMemo<Column<PendingTableRow>[]>(
    () =>
      columns.map((col) => ({
        header: col.header,
        className: col.className,
        sortable: col.sortable,
        filterValue: (row) => {
          if (col.filterValue) return col.filterValue(row.item)
          if (col.key) {
            const val = row.item[col.key]
            if (col.key === 'date') {
              return `${String(val ?? '')} ${formatPendingDate(String(val ?? ''))}`
            }
            return String(val ?? '')
          }
          return ''
        },
        sortValue: col.sortable
          ? (row) => `${getColumnSortBase(row.parent, col)}\u0000${row.parentKey}`
          : undefined,
        render: (row) => {
          if (col.key === 'registrationNumber' && row.isChild) {
            return (
              <span className="inline-flex items-center pl-2 text-muted-foreground" aria-label="Subitem">
                ↳
              </span>
            )
          }
          return renderItemCell(row.item, col)
        },
      })),
    [columns],
  )

  const rowClassName = (row: PendingTableRow): string => {
    const highlighted = isRowHighlighted(row.item)
    const selected = selectedKeysSet.has(row.parentKey)

    if (highlighted && selected) {
      return 'bg-danger/20 text-danger font-medium'
    }
    if (highlighted) {
      return 'bg-danger/10 text-danger'
    }
    if (row.isChild) {
      return selected ? 'bg-primary/5' : 'bg-muted/40 text-muted-foreground'
    }
    return ''
  }

  return (
    <Panel colorScheme="primary" variant="soft" title="Pendientes">
      <DataTable<PendingTableRow>
        columns={tableColumns}
        data={rows}
        keyExtractor={(row) => row.rowKey}
        colorScheme="primary"
        headerVariant="soft"
        selection={selection}
        selected={selectedKeys}
        onSelectionChange={onSelectionChange}
        isRowSelectable={(row) => !row.isChild}
        density="compact"
        scrollable
        scrollHeight={420}
        rowHeight={56}
        loading={loading}
        rowClassName={rowClassName}
        emptyContent="No hay pendientes registrados para este paciente"
      />
    </Panel>
  )
}
