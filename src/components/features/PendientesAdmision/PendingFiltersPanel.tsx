import { Input } from '../../form/Input'
import { Select, type SelectOption } from '../../form/Select'
import { Button } from '../../ui/Button'
import { Panel } from '../../ui/Panel'

type PendingFiltersPanelProps = {
  searchQuery: string
  pendingType: string
  pendingTypeOptions: SelectOption[]
  loading: boolean
  onSearchChange: (value: string) => void
  onPendingTypeChange: (value: string) => void
  onReload: () => void
}

export function PendingFiltersPanel({
  searchQuery,
  pendingType,
  pendingTypeOptions,
  loading,
  onSearchChange,
  onPendingTypeChange,
  onReload,
}: PendingFiltersPanelProps) {
  return (
    <Panel colorScheme="primary" variant="soft" title="Filtros">
      <div className="grid grid-cols-12 items-end gap-3">
        <div className="col-span-12 md:col-span-6">
          <Input
            label="Buscar"
            colorScheme="primary"
            type="text"
            placeholder="Buscar por registro, código, descripción, entidad o especialista..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
          />
        </div>

        <div className="col-span-12 sm:col-span-7 md:col-span-4">
          <Select
            label="Tipo de pendiente"
            colorScheme="primary"
            options={pendingTypeOptions}
            value={pendingType}
            onChange={(e) => onPendingTypeChange(e.target.value)}
          />
        </div>

        <div className="col-span-12 flex items-center sm:col-span-5 md:col-span-2 md:justify-end">
          <Button
            type="button"
            variant="soft"
            colorScheme="primary"
            loading={loading}
            onClick={onReload}
          >
            Actualizar
          </Button>
        </div>
      </div>
    </Panel>
  )
}
