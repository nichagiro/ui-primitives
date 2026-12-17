import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import {
  BuscarPaciente,
  type PatientRecord,
} from '../components/features/BuscarPaciente'
import { Button } from '../components/ui/Button'
import { Chip } from '../components/ui/Chip'

const meta: Meta<typeof BuscarPaciente> = {
  title: 'Features/BuscarPaciente',
  component: BuscarPaciente,
  tags: ['autodocs'],
  argTypes: {
    triggerMode: { control: 'select', options: ['button', 'input'] },
    useMock: { control: 'boolean' },
    defaultOpen: { control: 'boolean' },
    closeOnSelect: { control: 'boolean' },
    triggerLabel: { control: 'text' },
    title: { control: 'text' },
  },
}

export default meta
type Story = StoryObj<typeof BuscarPaciente>

export const Default: Story = {
  args: {
    useMock: true,
  },
}

export const InputTrigger: Story = {
  render: () => {
    const [selected, setSelected] = useState<PatientRecord | null>(null)
    return (
      <div className="max-w-md space-y-4">
        <BuscarPaciente
          triggerMode="input"
          value={selected}
          onSelect={setSelected}
          onClear={() => setSelected(null)}
          inputProps={{
            label: 'Paciente',
            placeholder: 'Clic o Enter para buscar paciente...',
            isRequired: true,
          }}
        />
        {selected && (
          <pre className="overflow-x-auto rounded-md border border-border bg-card p-3 text-xs text-foreground">
            {JSON.stringify(selected, null, 2)}
          </pre>
        )}
      </div>
    )
  },
}

export const WithInitialDocument: Story = {
  args: {
    useMock: true,
    documentNumber: '1107512506',
    triggerLabel: 'Buscar documento 1107512506',
    buttonProps: {
      colorScheme: 'primary',
      variant: 'soft',
    },
  },
}

export const CustomTrigger: Story = {
  render: () => (
    <BuscarPaciente
      useMock
      renderTrigger={({ open, selectedPatient, displayValue }) => (
        <div className="flex flex-wrap items-center gap-3">
          <Button type="button" colorScheme="primary" size="sm" onClick={open}>
            {selectedPatient ? 'Cambiar paciente' : 'Elegir paciente'}
          </Button>
          {selectedPatient && (
            <Chip variant="primary" size="sm">
              {displayValue}
            </Chip>
          )}
        </div>
      )}
    />
  ),
}

export const ControlledModal: Story = {
  render: () => {
    const [open, setOpen] = useState(false)
    const [patient, setPatient] = useState<PatientRecord | null>(null)
    return (
      <div className="space-y-3">
        <Button type="button" size="sm" onClick={() => setOpen(true)}>
          Abrir buscador controlado
        </Button>
        <BuscarPaciente
          open={open}
          onOpenChange={setOpen}
          value={patient}
          onSelect={setPatient}
          renderTrigger={() => null}
        />
        <p className="text-sm text-muted-foreground">
          Seleccionado: {patient ? patient.identificacion : 'ninguno'}
        </p>
      </div>
    )
  },
}
