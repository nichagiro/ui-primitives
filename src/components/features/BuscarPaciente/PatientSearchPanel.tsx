import { SearchIcon } from '../../../lib/Icons'
import { Input } from '../../form/Input'
import { Select } from '../../form/Select'
import { Button } from '../../ui/Button'
import { Panel } from '../../ui/Panel'
import { SEARCH_BY_OPTIONS } from './helpers'
import {
  PATIENT_SEARCH_BY,
  type PatientSearchBy,
  type PatientSearchErrors,
  type PatientSearchParams,
} from './types'

type PatientSearchPanelProps = {
  params: PatientSearchParams
  errors: PatientSearchErrors
  loading: boolean
  onSearchByChange: (value: PatientSearchBy) => void
  onFieldChange: (field: 'documentNumber' | 'firstName' | 'lastName', value: string) => void
  onSearch: () => void
}

export function PatientSearchPanel({
  params,
  errors,
  loading,
  onSearchByChange,
  onFieldChange,
  onSearch,
}: PatientSearchPanelProps) {
  const isFullName = params.searchBy === PATIENT_SEARCH_BY.FULL_NAME
  const selectColClass = isFullName ? 'col-span-12 md:col-span-3' : 'col-span-12 md:col-span-4'

  return (
    <Panel colorScheme="primary" variant="soft" title="Parámetros de búsqueda">
      <form
        onSubmit={(e) => {
          e.preventDefault()
          onSearch()
        }}
        className="grid grid-cols-12 items-start gap-3"
      >
        <div className={selectColClass}>
          <Select
            label="Buscar por"
            isRequired
            colorScheme="primary"
            options={SEARCH_BY_OPTIONS}
            value={params.searchBy}
            error={errors.searchBy}
            onChange={(e) => onSearchByChange(e.target.value as PatientSearchBy)}
          />
        </div>

        {isFullName ? (
          <>
            <div className="col-span-12 md:col-span-3">
              <Input
                label="Nombre(s)"
                isRequired
                colorScheme="primary"
                type="text"
                placeholder="Digite el nombre..."
                value={params.firstName}
                error={errors.firstName}
                onChange={(e) => onFieldChange('firstName', e.target.value)}
              />
            </div>

            <div className="col-span-12 md:col-span-3">
              <Input
                label="Apellido(s)"
                isRequired
                colorScheme="primary"
                type="text"
                placeholder="Digite el apellido..."
                value={params.lastName}
                error={errors.lastName}
                onChange={(e) => onFieldChange('lastName', e.target.value)}
              />
            </div>
          </>
        ) : (
          <div className="col-span-12 md:col-span-5">
            <Input
              label="Número de documento"
              isRequired
              colorScheme="primary"
              type="text"
              placeholder="Digite el número de documento..."
              value={params.documentNumber}
              error={errors.documentNumber}
              onChange={(e) => onFieldChange('documentNumber', e.target.value)}
            />
          </div>
        )}

        <div className="col-span-12 flex items-center md:col-span-3 md:pt-2">
          <Button type="submit" colorScheme="danger" loading={loading}>
            <SearchIcon className="h-4 w-4" />
            Buscar
          </Button>
        </div>
      </form>
    </Panel>
  )
}
