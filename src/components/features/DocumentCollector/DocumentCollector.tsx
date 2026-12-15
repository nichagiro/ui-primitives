import { cn } from '../../../lib/cn'
import { Alert } from '../../ui/Alert'
import { Button } from '../../ui/Button'
import { Chip } from '../../ui/Chip'
import { Modal } from '../../ui/Modal'
import { DocumentFormPanel } from './DocumentFormPanel'
import { DocumentsTablePanel } from './DocumentsTablePanel'
import { GeneralInfoPanel } from './GeneralInfoPanel'
import {
  formColumnClass,
  modalContentClass,
  modalDialogClass,
  splitGridClass,
  tableColumnClass,
  topBarClass,
  topBarMetaClass,
} from './styles'
import type { DocumentCollectorProps } from './types'
import { useDocumentCollector } from './useDocumentCollector'

export function DocumentCollector(props: DocumentCollectorProps) {
  const {
    triggerLabel = 'Digitalizar Documentos',
    buttonProps,
    title = 'Digitalización de Documentos',
    className,
  } = props

  const state = useDocumentCollector(props)

  const {
    children: buttonChildren,
    colorScheme = 'danger',
    type = 'button',
    ...restButtonProps
  } = buttonProps ?? {}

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

      <Modal
        open={state.isOpen}
        onClose={state.handleClose}
        title={title}
        size="full"
        className={modalDialogClass}
      >
        <div className={modalContentClass}>
          <div className={topBarClass}>
            <Button
              type="button"
              size="sm"
              colorScheme="danger"
              onClick={state.handleNew}
            >
              Nuevo
            </Button>

            <div className={topBarMetaClass}>
              <Chip variant="default" size="sm">
                {state.totalCount} {state.totalCount === 1 ? 'documento' : 'documentos'}
              </Chip>
              {state.useMock && (
                <Chip variant="warning" size="sm">
                  Modo mock
                </Chip>
              )}
            </div>
          </div>

          {state.activeError && (
            <Alert variant="error" title="Error en la operación" dismissible>
              {state.activeError}
            </Alert>
          )}

          <GeneralInfoPanel
            filters={state.filters}
            loading={state.loadingDocuments}
            onFilterChange={state.updateFilterField}
            onScopeChange={state.handleScopeChange}
            onSearch={state.handleSearch}
          />

          <div className={splitGridClass}>
            <div className={tableColumnClass}>
              <DocumentsTablePanel
                documents={state.documents}
                loading={state.loadingDocuments}
                deletingId={state.deletingId}
                onDownload={state.handleDownloadDocument}
                onDelete={state.handleDeleteDocument}
              />
            </div>

            <div className={formColumnClass}>
              <DocumentFormPanel
                documentTypes={state.documentTypes}
                loadingTypes={state.loadingTypes}
                procedures={state.procedures}
                loadingProcedures={state.loadingProcedures}
                documentTypeId={state.documentTypeId}
                procedureId={state.procedureId}
                description={state.description}
                activeTab={state.activeTab}
                files={state.files}
                formErrors={state.formErrors}
                formResetKey={state.formResetKey}
                allowedFormats={state.allowedFormats}
                maxFileSize={state.maxFileSize}
                uploading={state.uploading}
                onDocumentTypeChange={state.setDocumentTypeId}
                onProcedureChange={state.setProcedureId}
                onDescriptionChange={state.setDescription}
                onTabChange={state.setActiveTab}
                onFilesChange={state.handleFilesChange}
                onSubmit={state.handleAddDocument}
              />
            </div>
          </div>
        </div>
      </Modal>
    </div>
  )
}
