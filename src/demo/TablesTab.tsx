import { useState } from 'react'
import { Button } from '../components/ui/Button'
import { Chip } from '../components/ui/Chip'
import { DataTable, type CellEditPayload, type Column, type HeaderVariant } from '../components/ui/DataTable'
import type { ColorScheme } from '../types'
import { users, columns, type User } from './mockData'

const roleOptions = [
  { value: 'Admin', label: 'Admin' },
  { value: 'Editor', label: 'Editor' },
  { value: 'Viewer', label: 'Viewer' },
  { value: 'Manager', label: 'Manager' },
  { value: 'Contributor', label: 'Contributor' },
]

const statusOptions = [
  { value: 'Activo', label: 'Activo' },
  { value: 'Inactivo', label: 'Inactivo' },
  { value: 'Pendiente', label: 'Pendiente' },
]

const statusVariant: Record<string, 'success' | 'error' | 'warning'> = {
  Activo: 'success',
  Inactivo: 'error',
  Pendiente: 'warning',
}

const editableColumns: Column<User>[] = [
  { header: 'Nombre', key: 'name', sortable: true, className: 'min-w-48', editable: { type: 'input' } },
  { header: 'Email', key: 'email', sortable: true, editable: { type: 'input', props: { type: 'email', className: "bg-purple-100" } } },
  { header: 'Rol', key: 'role', sortable: true, editable: { type: 'select', options: roleOptions } },
  { header: 'Activo', key: 'active', sortable: true, editable: { type: 'check' } },
  {
    header: 'Estado',
    key: 'status',
    editable: { type: 'select', options: statusOptions },
    render: (row) => (
      <Chip variant={statusVariant[row.status] ?? 'default'} size="sm">
        {row.status}
      </Chip>
    ),
    sortable: true,
  },
  { header: 'Departamento', key: 'department', sortable: true },
  { header: 'Ubicación', key: 'location', sortable: true },
]

type TablesTabProps = {
  onSelectedUserChange: (user: User | null) => void
  onModalOpenChange: (open: boolean) => void
}

export function TablesTab({ onSelectedUserChange, onModalOpenChange }: TablesTabProps) {
  const [multipleSelected, setMultipleSelected] = useState<(string | number)[]>([1, 3, 5, 10])
  const [singleSelected, setSingleSelected] = useState<(string | number)[]>([3])
  const [tableLoading, setTableLoading] = useState(false)
  const [headerVariant, setHeaderVariant] = useState<HeaderVariant>('soft')
  const [headerScheme, setHeaderScheme] = useState<ColorScheme>('primary')
  const [editableUsers, setEditableUsers] = useState<User[]>(() => users.map((u) => ({ ...u })))

  const disabledKeys = users.filter((u) => u.status === 'Inactivo').map((u) => u.id)

  function handleCellEdit({ updatedRow, row, columnKey, value }: CellEditPayload<User>) {
    console.log('Cell edit:', row[columnKey], '->', value)
    setEditableUsers((prev) => prev.map((u) => (u.id === updatedRow.id ? updatedRow : u)))
  }

  return (
    <>
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-semibold text-foreground">Variantes de encabezado</h2>
          <div className="flex flex-wrap items-center gap-2">
            {(['muted', 'soft', 'solid'] as const).map((variant) => (
              <Button
                key={variant}
                size="sm"
                variant={headerVariant === variant ? 'solid' : 'ghost'}
                colorScheme={headerScheme}
                onClick={() => setHeaderVariant(variant)}
              >
                {variant}
              </Button>
            ))}
            <span className="mx-1 text-border">|</span>
            {(['primary', 'secondary', 'success', 'warning', 'danger', 'info'] as const).map((scheme) => (
              <Button
                key={scheme}
                size="sm"
                variant={headerScheme === scheme ? 'soft' : 'ghost'}
                colorScheme={scheme}
                onClick={() => setHeaderScheme(scheme)}
              >
                {scheme}
              </Button>
            ))}
          </div>
        </div>
        <DataTable
          columns={columns}
          data={users.slice(0, 8)}
          keyExtractor={(u) => u.id}
          colorScheme={headerScheme}
          headerVariant={headerVariant}
          pageSize={5}
          striped
        />
      </section>

      <section>
        <h2 className="mb-4 text-lg font-semibold text-foreground">Expandible</h2>
        <DataTable
          columns={columns}
          data={users.slice(0, 50)}
          keyExtractor={(u) => u.id}
          pageSize={5}
          scrollable
          renderExpanded={(user) => (
            <div className="grid grid-cols-3 gap-4 p-3">
              <div>
                <p className="text-xs font-medium text-muted-foreground">Email</p>
                <p className="mt-0.5 text-sm text-foreground">{user.email}</p>
              </div>
              <div>
                <p className="text-xs font-medium text-muted-foreground">Rol</p>
                <p className="mt-0.5 text-sm text-foreground">{user.role}</p>
              </div>
              <div>
                <p className="text-xs font-medium text-muted-foreground">Estado</p>
                <p className="mt-0.5 text-sm text-foreground">{user.status}</p>
              </div>
            </div>
          )}
        />
      </section>

      <section>
        <DataTable
          columns={columns}
          data={[]}
          keyExtractor={(u) => u.id}
          pageSize={10}
        />
      </section>

      <section>
        <div className="mb-2 flex items-center justify-end gap-2">
          <Button colorScheme='success' size="sm" onClick={() => alert('Exportando a Excel...')}>
            Excel
          </Button>
        </div>
        <DataTable
          columns={columns}
          data={users}
          keyExtractor={(u) => u.id}
          colorScheme='danger'
          headerVariant="solid"
          pageSize={10}
          selection="multiple"
          selected={multipleSelected}
          onSelectionChange={setMultipleSelected}
        />
      </section>

      <section>
        <DataTable
          columns={columns}
          data={users}
          keyExtractor={(u) => u.id}
          pageSize={10}
        />
      </section>

      <section className="flex flex-col gap-3">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" onClick={() => setTableLoading(!tableLoading)}>
            {tableLoading ? 'Detener carga' : 'Simular carga'}
          </Button>
        </div>
        <DataTable
          columns={columns}
          data={tableLoading ? [] : users}
          striped
          selection='single'
          keyExtractor={(u) => u.id}
          selected={singleSelected}
          onSelectionChange={setSingleSelected}
          scrollable
          scrollHeight={300}
          loading={tableLoading}
        />
      </section>

      <section>
        <h2 className="mb-4 text-lg font-semibold text-foreground">Filas deshabilitadas — selección múltiple</h2>
        <DataTable
          columns={columns}
          data={users.slice(0, 15)}
          keyExtractor={(u) => u.id}
          pageSize={10}
          selection="multiple"
          disabledRows={disabledKeys}
          selected={multipleSelected}
          onSelectionChange={setMultipleSelected}
        />
      </section>

      <section>
        <h2 className="mb-4 text-lg font-semibold text-foreground">Filas deshabilitadas — selección única</h2>
        <DataTable
          columns={columns}
          data={users.slice(0, 15)}
          keyExtractor={(u) => u.id}
          pageSize={10}
          selection="single"
          disabledRows={disabledKeys}
          selected={singleSelected}
          onSelectionChange={setSingleSelected}
        />
      </section>

      <section>
        <DataTable
          columns={columns}
          data={users}
          keyExtractor={(u) => u.id}
          pageSize={5}
          density="compact"
          stickyFirst
          onRowClick={(user) => { onSelectedUserChange(user); onModalOpenChange(true) }}
        />
      </section>

      <section>
        <h2 className="mb-4 text-lg font-semibold text-foreground">Clases por fila</h2>
        <DataTable
          columns={columns}
          data={users}
          keyExtractor={(u) => u.id}
          pageSize={10}
          rowClassName={(u) =>
            u.status === 'Pendiente' ? 'bg-yellow-50' :
              u.status === 'Inactivo' ? 'bg-red-50' : 'bg-green-50'
          }
        />
      </section>

      <section>
        <div className="mb-2">
          <h2 className="text-lg font-semibold text-foreground">Edición inline</h2>
          <p className="text-sm text-muted-foreground">
            Doble-click en una celda o haz click en el lápiz que aparece al pasar el mouse.
            Input (Nombre/Email), Select (Rol) y Check (Activo) renderizan elementos nativos con el tema.
          </p>
        </div>
        <DataTable
          columns={editableColumns}
          data={editableUsers}
          keyExtractor={(u) => u.id}
          onCellEdit={handleCellEdit}
          scrollable
        />
      </section>
    </>
  )
}
