import { PlusIcon } from '../../../lib/Icons'
import { FileUpload } from '../../form/FileUpload'
import { Input } from '../../form/Input'
import { Select } from '../../form/Select'
import { Alert } from '../../ui/Alert'
import { Button } from '../../ui/Button'
import { Panel } from '../../ui/Panel'
import { Tabs } from '../../ui/Tabs'
import { formatAllowedFormatsLabel } from './helpers'
import { allowedExtensionsClass, formFieldsStackClass, formSubmitRowClass } from './styles'
import type { DocumentFormErrors, DocumentMode, Procedure, TipoDocumento } from './types'

type DocumentFormPanelProps = {
  documentTypes: TipoDocumento[]
  loadingTypes: boolean
  procedures: Procedure[]
  loadingProcedures: boolean
  documentTypeId: string
  procedureId: string
  description: string
  activeTab: DocumentMode
  files: File[]
  formErrors: DocumentFormErrors
  formResetKey: number
  allowedFormats: string[]
  maxFileSize: number
  uploading: boolean
  onDocumentTypeChange: (value: string) => void
  onProcedureChange: (value: string) => void
  onDescriptionChange: (value: string) => void
  onTabChange: (mode: DocumentMode) => void
  onFilesChange: (files: File[]) => void
  onSubmit: () => void
}

export function DocumentFormPanel({
  documentTypes,
  loadingTypes,
  procedures,
  loadingProcedures,
  documentTypeId,
  procedureId,
  description,
  activeTab,
  files,
  formErrors,
  formResetKey,
  allowedFormats,
  maxFileSize,
  uploading,
  onDocumentTypeChange,
  onProcedureChange,
  onDescriptionChange,
  onTabChange,
  onFilesChange,
  onSubmit,
}: DocumentFormPanelProps) {
  return (
    <Panel title="Información del Documento" colorScheme="primary" variant="soft">
      <div className={formFieldsStackClass}>
        <Select
          key={`doc-type-${formResetKey}`}
          label="Tipo Documento"
          placeholder="Seleccione..."
          isRequired
          loading={loadingTypes}
          value={documentTypeId || undefined}
          error={formErrors.documentTypeId}
          onChange={(e) => onDocumentTypeChange(String(e.target.value))}
        >
          {documentTypes.map((tipo) => (
            <option key={tipo.rtdId} value={String(tipo.rtdId)}>
              {tipo.rtdCodigo} - {tipo.rtdDescripcion}
            </option>
          ))}
        </Select>

        <Select
          key={`proc-${formResetKey}`}
          label="Procedimientos"
          placeholder="Seleccione..."
          loading={loadingProcedures}
          disabled={!loadingProcedures && procedures.length === 0}
          value={procedureId || undefined}
          onChange={(e) => onProcedureChange(String(e.target.value))}
        >
          {procedures.map((proc) => (
            <option key={proc.id} value={String(proc.id)}>
              {proc.code} - {proc.name}
            </option>
          ))}
        </Select>

        <Input
          label="Descripción"
          placeholder="Descripción del documento"
          isRequired
          value={description}
          error={formErrors.description}
          onChange={(e) => onDescriptionChange(e.target.value)}
        />

        <Tabs
          variant="cards"
          colorScheme="primary"
          value={activeTab}
          onChange={(val) => onTabChange(val as DocumentMode)}
          tabs={[
            {
              value: 'scan',
              label: 'Escaneo',
              content: (
                <Alert variant="info" title="Digitalización por escáner">
                  En modo escaneo el documento se registra como digitalizado directamente desde el dispositivo configurado.
                </Alert>
              ),
            },
            {
              value: 'attach',
              label: 'Adjuntar',
              content: (
                <div className="space-y-2">
                  <FileUpload
                    label="Archivo"
                    accept={allowedFormats.join(',')}
                    maxSize={maxFileSize}
                    files={files}
                    onFilesChange={onFilesChange}
                    error={formErrors.file}
                  />
                  <p className={allowedExtensionsClass}>
                    Formatos Permitidos: {formatAllowedFormatsLabel(allowedFormats)}
                  </p>
                </div>
              ),
            },
          ]}
        />

        <div className={formSubmitRowClass}>
          <Button
            type="button"
            colorScheme="danger"
            loading={uploading}
            onClick={onSubmit}
          >
            <PlusIcon className="h-4 w-4" />
            Adicionar
          </Button>
        </div>
      </div>
    </Panel>
  )
}
