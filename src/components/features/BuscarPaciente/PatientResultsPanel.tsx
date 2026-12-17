import { DataTable, type Column } from '../../ui/DataTable'
import { Panel } from '../../ui/Panel'
import { getPatientRowKey } from './helpers'
import type { PatientRecord } from './types'

type PatientResultsPanelProps = {
  columns: Column<PatientRecord>[]
  patients: PatientRecord[]
  selectedRowKeys: (string | number)[]
  loading: boolean
  hasSearched: boolean
  onSelectionChange: (selected: (string | number)[]) => void
}

export function PatientResultsPanel({
  columns,
  patients,
  selectedRowKeys,
  loading,
  hasSearched,
  onSelectionChange,
}: PatientResultsPanelProps) {
  return (
    <Panel colorScheme="primary" variant="soft" title="Resultados">
      <DataTable
        columns={columns}
        data={patients}
        keyExtractor={getPatientRowKey}
        colorScheme="primary"
        headerVariant="soft"
        pageSize={10}
        pageSizeOptions={[5, 10, 20]}
        selection="single"
        selected={selectedRowKeys}
        onSelectionChange={onSelectionChange}
        density="compact"
        loading={loading}
        searchable={false}
        emptyContent={
          hasSearched
            ? 'No se encontraron pacientes con los criterios ingresados'
            : 'Ingresa los parámetros de búsqueda y presiona Buscar'
        }
      />
    </Panel>
  )
}
