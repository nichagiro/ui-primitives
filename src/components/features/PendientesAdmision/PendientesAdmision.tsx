import { cn } from '../../../lib/cn'
import { Alert } from '../../ui/Alert'
import { Button } from '../../ui/Button'
import { Chip } from '../../ui/Chip'
import { Modal } from '../../ui/Modal'
import { PendingFiltersPanel } from './PendingFiltersPanel'
import { PendingTablePanel } from './PendingTablePanel'
import type { PendientesAdmisionProps } from './types'
import { usePendientesAdmision } from './usePendientesAdmision'

export function PendientesAdmision(props: PendientesAdmisionProps) {
  const {
    triggerLabel = 'Pendientes de Admisión',
    buttonProps,
    hideTrigger = false,
    title = 'Pendientes de Admisión',
    className,
  } = props

  const state = usePendientesAdmision(props)

  const {
    children: buttonChildren,
    colorScheme = 'danger',
    type = 'button',
    ...restButtonProps
  } = buttonProps ?? {}

  const selectedCount = state.selectedItems.length
  const confirmLabel = state.selection === 'single' ? 'Seleccionar pendiente' : 'Seleccionar pendientes'

  const modal = (
    <Modal
      open={state.isOpen}
      onClose={state.handleClose}
      title={title}
      colorScheme="primary"
      size="full"
      className="w-[min(78rem,calc(100vw-2rem))]!"
      footer={
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="text-sm text-muted-foreground">
            {selectedCount} {selectedCount === 1 ? 'pendiente seleccionado' : 'pendientes seleccionados'}
          </span>
          <div className="flex items-center gap-3">
            <Button
              type="button"
              variant="soft"
              colorScheme="danger"
              onClick={state.handleCancel}
            >
              Cancelar
            </Button>
            <Button
              type="button"
              colorScheme="danger"
              disabled={selectedCount === 0}
              onClick={state.handleConfirm}
            >
              {confirmLabel}
            </Button>
          </div>
        </div>
      }
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-end gap-2">
          <Chip variant="default" size="sm">
            {state.totalParentCount} {state.totalParentCount === 1 ? 'pendiente' : 'pendientes'}
          </Chip>
          {selectedCount > 0 && (
            <Chip variant="primary" size="sm">
              {selectedCount} {selectedCount === 1 ? 'seleccionado' : 'seleccionados'}
            </Chip>
          )}
          {state.useMock && !state.isCustomFetch && (
            <Chip variant="warning" size="sm">
              Modo mock
            </Chip>
          )}
        </div>

        {state.fetchError && (
          <Alert variant="error" title="Error al consultar pendientes" dismissible>
            {state.fetchError}
          </Alert>
        )}

        <PendingFiltersPanel
          searchQuery={state.searchQuery}
          pendingType={state.pendingType}
          pendingTypeOptions={state.pendingTypeOptions}
          loading={state.loading}
          onSearchChange={state.handleSearchChange}
          onPendingTypeChange={state.handlePendingTypeChange}
          onReload={state.handleReload}
        />

        <PendingTablePanel
          columns={state.columns}
          rows={state.tableRows}
          selection={state.selection}
          selectedKeys={state.selectedKeys}
          selectedKeysSet={state.selectedKeysSet}
          loading={state.loading}
          hasActiveFilters={state.hasActiveFilters}
          isRowHighlighted={state.isRowHighlighted}
          onSelectionChange={state.handleSelectionChange}
        />
      </div>
    </Modal>
  )

  if (hideTrigger) {
    return modal
  }

  return (
    <div className={cn('inline-block', className)}>
      <Button
        type={type}
        colorScheme={colorScheme}
        {...restButtonProps}
        onClick={state.handleOpen}
      >
        {buttonChildren ?? triggerLabel}
      </Button>

      {modal}
    </div>
  )
}
