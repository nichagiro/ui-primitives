import type { KeyboardEvent } from 'react'
import { SearchIcon } from '../../../lib/Icons'
import { Input } from '../../form/Input'
import { RadioGroup } from '../../form/RadioGroup'
import { Button } from '../../ui/Button'
import { Panel } from '../../ui/Panel'
import { filterActionsRowClass, filterInputsGridClass } from './styles'
import type { DocumentFilters, DocumentScope } from './types'

type GeneralInfoPanelProps = {
  filters: DocumentFilters
  loading: boolean
  onFilterChange: (field: 'registrationNumber' | 'admissionId' | 'medicalRecordId', value: string) => void
  onScopeChange: (scope: DocumentScope) => void
  onSearch: () => void
}

const SCOPE_OPTIONS = [
  { label: 'Históricos', value: 'historical' },
  { label: 'Actuales', value: 'current' },
]

export function GeneralInfoPanel({
  filters,
  loading,
  onFilterChange,
  onScopeChange,
  onSearch,
}: GeneralInfoPanelProps) {
  function handleKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') {
      e.preventDefault()
      onSearch()
    }
  }

  return (
    <Panel title="Información General" colorScheme="primary" variant="soft">
      <div className={filterInputsGridClass}>
        <Input
          label="N° Registro"
          placeholder="Ej. 1024"
          value={filters.registrationNumber}
          onChange={(e) => onFilterChange('registrationNumber', e.target.value)}
          onKeyDown={handleKeyDown}
        />
        <Input
          label="No. Ingreso"
          placeholder="Ej. 0"
          value={filters.admissionId}
          onChange={(e) => onFilterChange('admissionId', e.target.value)}
          onKeyDown={handleKeyDown}
        />
        <Input
          label="HC Ref"
          placeholder="Ej. 37579141"
          value={filters.medicalRecordId}
          onChange={(e) => onFilterChange('medicalRecordId', e.target.value)}
          onKeyDown={handleKeyDown}
        />
      </div>

      <div className={filterActionsRowClass}>
        <RadioGroup
          name="document-collector-scope"
          label="Documentos Recolectados"
          orientation="horizontal"
          options={SCOPE_OPTIONS}
          value={filters.scope}
          onChange={(e) => onScopeChange(e.target.value as DocumentScope)}
        />
        <Button
          type="button"
          size="sm"
          colorScheme="danger"
          loading={loading}
          onClick={onSearch}
        >
          <SearchIcon className="h-4 w-4" />
          Consultar
        </Button>
      </div>
    </Panel>
  )
}
