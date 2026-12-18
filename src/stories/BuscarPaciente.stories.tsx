import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import {
  BuscarPaciente,
  formatPatientLabel,
  type PatientRecord,
} from '../components/features/BuscarPaciente'
import { Button } from '../components/ui/Button'
import { Chip } from '../components/ui/Chip'

const meta: Meta<typeof BuscarPaciente> = {
  title: 'Features/BuscarPaciente',
  component: BuscarPaciente,
  tags: ['autodocs'],
  argTypes: {
    useMock: { control: 'boolean' },
    autoSubmit: { control: 'boolean' },
    defaultOpen: { control: 'boolean' },
    hideTrigger: { control: 'boolean' },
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

export const WithSelectionState: Story = {
  render: () => {
    const [selected, setSelected] = useState<PatientRecord | null>(null)
    return (
      <div className="max-w-lg space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <BuscarPaciente
            useMock
            onSelect={setSelected}
          />
          {selected && (
            <Chip variant="primary" size="sm">
              {formatPatientLabel(selected)}
            </Chip>
          )}
        </div>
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
  },
}

export const WithAutoSubmit: Story = {
  args: {
    useMock: true,
    documentNumber: '1107512506',
    autoSubmit: true,
    triggerLabel: 'Buscar automáticamente (1107512506)',
  },
}

export const CustomTriggerButton: Story = {
  args: {
    useMock: true,
    triggerLabel: 'Seleccionar Paciente',
    buttonProps: {
      colorScheme: 'primary',
      variant: 'soft',
      size: 'sm',
    },
  },
}

export const ControlledWithoutTrigger: Story = {
  render: () => {
    const [open, setOpen] = useState(false)
    const [selected, setSelected] = useState<PatientRecord | null>(null)
    return (
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-3">
          <Button type="button" colorScheme="primary" size="sm" onClick={() => setOpen(true)}>
            Abrir buscador desde acción externa
          </Button>
          {selected && (
            <Chip variant="primary" size="sm">
              {formatPatientLabel(selected)}
            </Chip>
          )}
        </div>
        <BuscarPaciente
          hideTrigger
          open={open}
          onOpenChange={setOpen}
          useMock
          onSelect={setSelected}
        />
      </div>
    )
  },
}
