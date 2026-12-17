import { cn } from '../../../lib/cn'
import { Alert } from '../../ui/Alert'
import { Button } from '../../ui/Button'
import { Chip } from '../../ui/Chip'
import { Modal } from '../../ui/Modal'
import { PatientResultsPanel } from './PatientResultsPanel'
import { PatientSearchPanel } from './PatientSearchPanel'
import { PatientTrigger } from './PatientTrigger'
import type { BuscarPacienteProps } from './types'
import { useBuscarPaciente } from './useBuscarPaciente'

export function BuscarPaciente(props: BuscarPacienteProps) {
  const {
    triggerMode = 'button',
    triggerLabel = 'Buscar Paciente',
    buttonProps,
    inputProps,
    renderTrigger,
    title = 'Búsqueda de Pacientes',
    className,
  } = props

  const state = useBuscarPaciente(props)

  return (
    <div className={cn(triggerMode === 'input' && !renderTrigger ? 'w-full' : 'inline-block', className)}>
      <PatientTrigger
        triggerMode={triggerMode}
        triggerLabel={triggerLabel}
        buttonProps={buttonProps}
        inputProps={inputProps}
        renderTrigger={renderTrigger}
        selectedPatient={state.selectedPatient}
        displayValue={state.displayValue}
        isOpen={state.isOpen}
        onOpen={state.handleOpen}
        onClear={state.handleClear}
      />

      <Modal
        open={state.isOpen}
        onClose={state.handleClose}
        title={title}
        colorScheme='primary'
        size="full"
        className="w-[min(64rem,calc(100vw-2rem))]!"
        footer={
          <div className="flex items-center justify-end gap-3">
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
              disabled={!state.pendingSelection}
              onClick={state.handleConfirm}
            >
              Seleccionar paciente
            </Button>
          </div>
        }
      >
        <div className="space-y-4">
          {(state.hasSearched || (state.useMock && !state.isCustomSearch)) && (
            <div className="flex flex-wrap items-center justify-end gap-2">
              {state.hasSearched && (
                <Chip variant="default" size="sm">
                  {state.patients.length} {state.patients.length === 1 ? 'resultado' : 'resultados'}
                </Chip>
              )}
              {state.useMock && !state.isCustomSearch && (
                <Chip variant="warning" size="sm">
                  Modo mock
                </Chip>
              )}
            </div>
          )}

          {state.searchError && (
            <Alert variant="error" title="Error en la búsqueda" dismissible>
              {state.searchError}
            </Alert>
          )}

          <PatientSearchPanel
            params={state.searchParams}
            errors={state.searchErrors}
            loading={state.loading}
            onSearchByChange={state.handleSearchByChange}
            onFieldChange={state.handleFieldChange}
            onSearch={state.handleSearch}
          />

          <PatientResultsPanel
            columns={state.columns}
            patients={state.patients}
            selectedRowKeys={state.selectedRowKeys}
            loading={state.loading}
            hasSearched={state.hasSearched}
            onSelectionChange={state.handleSelectionChange}
          />
        </div>
      </Modal>
    </div>
  )
}
