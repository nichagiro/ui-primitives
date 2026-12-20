import { DataTable } from '../../ui/DataTable'
import { Panel } from '../../ui/Panel'
import { DEFAULT_PATIENT_COLUMNS, getPatientRowKey } from './helpers'
import type { PatientRecord } from './types'

type PatientResultsPanelProps = {
  patients: PatientRecord[]
  selectedRowKeys: (string | number)[]
  loading: boolean
  hasSearched: boolean
  onSelectionChange: (selected: (string | number)[]) => void
}

export function PatientResultsPanel({
  patients,
  selectedRowKeys,
  loading,
  hasSearched,
  onSelectionChange,
}: PatientResultsPanelProps) {
  return (
    <Panel colorScheme="primary" variant="soft" title="Resultados">
      <DataTable
        columns={DEFAULT_PATIENT_COLUMNS}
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
        searchable={true}
        emptyContent={
          hasSearched
            ? 'No se encontraron pacientes con los criterios ingresados'
            : 'Ingresa los parámetros de búsqueda y presiona Buscar'
        }
      />
    </Panel>
  )
}
