import { useMemo } from 'react'
import { DownloadIcon, TrashIcon } from '../../../lib/Icons'
import { Button } from '../../ui/Button'
import { Chip } from '../../ui/Chip'
import { DataTable, type Column } from '../../ui/DataTable'
import { Panel } from '../../ui/Panel'
import { formatDocumentDate } from './helpers'
import type { ClinicalDocument } from './types'

type DocumentsTablePanelProps = {
  documents: ClinicalDocument[]
  loading: boolean
  deletingId: number | null
  onDownload: (doc: ClinicalDocument) => void
  onDelete: (doc: ClinicalDocument) => void
}

export function DocumentsTablePanel({
  documents,
  loading,
  deletingId,
  onDownload,
  onDelete,
}: DocumentsTablePanelProps) {
  const columns = useMemo<Column<ClinicalDocument>[]>(
    () => [
      {
        header: 'Tipo',
        sortable: true,
        sortValue: (row) => row.documentType.name,
        filterValue: (row) => row.documentType.name,
        render: (row) => (
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-medium text-foreground">{row.documentType.name}</span>
            {row.file.isScanned && (
              <Chip variant="primary" size="sm">
                Escaneado
              </Chip>
            )}
          </div>
        ),
      },
      {
        header: 'Descripción',
        key: 'description',
        sortable: true,
      },
      {
        header: 'Fecha',
        key: 'registeredAt',
        sortable: true,
        render: (row) => (
          <span className="whitespace-nowrap text-xs text-muted-foreground">
            {formatDocumentDate(row.registeredAt)}
          </span>
        ),
      },
      {
        header: 'Acciones',
        render: (row) => (
          <div className="flex items-center gap-1">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              colorScheme="danger"
              onClick={() => onDownload(row)}
              aria-label={`Descargar ${row.file.name}`}
              title={`Descargar ${row.file.name}`}
            >
              <DownloadIcon className="h-4 w-4" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              colorScheme="danger"
              loading={deletingId === row.id}
              onClick={() => onDelete(row)}
              aria-label={`Eliminar ${row.description}`}
              title="Eliminar"
            >
              <TrashIcon className="h-4 w-4" />
            </Button>
          </div>
        ),
      },
    ],
    [deletingId, onDelete, onDownload],
  )

  return (
    <Panel title="Documentos Recolectados" colorScheme="primary" variant="soft">
      <DataTable
        columns={columns}
        data={documents}
        keyExtractor={(row) => row.id}
        colorScheme="primary"
        headerVariant="soft"
        loading={loading}
        density="compact"
        striped
        searchable
        searchPlaceholder="Buscar documento..."
        pageSize={5}
        pageSizeOptions={[5, 10, 20]}
        emptyContent="No se encontraron documentos configurados"
      />
    </Panel>
  )
}
