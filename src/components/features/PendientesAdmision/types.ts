import type { ReactNode } from 'react'
import type { ButtonProps } from '../../ui/Button'
import type { Column } from '../../ui/DataTable'

export type PendingItem = {
  id: number
  registrationNumber: number
  pendingType: string
  date: string
  cupsId: number
  code: string
  description: string
  quantity: number
  children: PendingItem[]
  doctorId: number
  specialistName: string
  entityId: number | null
  entityName: string
  parentId: number
  pendingId: number
  hasOrder: number
  origin: string
  scope: string
  sequence: number
  quotePrefix: string | null
  attentionId: number
  sessions: number
}

export type PendingSelectionMode = 'single' | 'multiple'

export type PendingTableRow = {
  rowKey: string
  parentKey: string
  item: PendingItem
  parent: PendingItem
  isChild: boolean
  depth: number
}

export type PendientesAdmisionProps = {
  patientId?: string | number

  triggerLabel?: ReactNode
  buttonProps?: Omit<ButtonProps, 'onClick'>
  hideTrigger?: boolean

  title?: string
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  closeOnSelect?: boolean

  selection?: PendingSelectionMode
  onSelect?: (items: PendingItem[]) => void

  endpoint?: string
  useMock?: boolean
  onFetch?: (patientId: string | number | undefined, signal: AbortSignal) => Promise<PendingItem[]>
  columns?: Column<PendingItem>[]
  isRowHighlighted?: (item: PendingItem) => boolean
  className?: string
}
