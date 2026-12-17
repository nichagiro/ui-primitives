import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import {
  PendientesAdmision,
  type PendingItem,
} from '../components/features/PendientesAdmision'
import { Button } from '../components/ui/Button'
import { Chip } from '../components/ui/Chip'

const meta: Meta<typeof PendientesAdmision> = {
  title: 'Features/PendientesAdmision',
  component: PendientesAdmision,
  tags: ['autodocs'],
  argTypes: {
    useMock: { control: 'boolean' },
    defaultOpen: { control: 'boolean' },
    hideTrigger: { control: 'boolean' },
    closeOnSelect: { control: 'boolean' },
    selection: { control: 'select', options: ['multiple', 'single'] },
    triggerLabel: { control: 'text' },
    title: { control: 'text' },
  },
}

export default meta
type Story = StoryObj<typeof PendientesAdmision>

export const Default: Story = {
  args: {
    useMock: true,
    patientId: 10417614,
  },
}

export const WithSelectionState: Story = {
  render: () => {
    const [selected, setSelected] = useState<PendingItem[]>([])
    return (
      <div className="max-w-2xl space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <PendientesAdmision
            useMock
            patientId={10417614}
            onSelect={setSelected}
          />
          {selected.length > 0 && (
            <Chip variant="primary" size="sm">
              {selected.length} {selected.length === 1 ? 'pendiente seleccionado' : 'pendientes seleccionados'}
            </Chip>
          )}
        </div>
        {selected.length > 0 && (
          <pre className="overflow-x-auto rounded-md border border-border bg-card p-3 text-xs text-foreground">
            {JSON.stringify(selected, null, 2)}
          </pre>
        )}
      </div>
    )
  },
}

export const SingleSelection: Story = {
  args: {
    useMock: true,
    patientId: 10417614,
    selection: 'single',
    triggerLabel: 'Seleccionar 1 Pendiente',
  },
}

export const CustomHighlightRule: Story = {
  args: {
    useMock: true,
    patientId: 10417614,
    triggerLabel: 'Resaltar Peticiones',
    isRowHighlighted: (item) => item.pendingType === 'Petición',
  },
}

export const CustomTriggerButton: Story = {
  args: {
    useMock: true,
    patientId: 10417614,
    triggerLabel: 'Ver Pendientes',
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
    const [selected, setSelected] = useState<PendingItem[]>([])
    return (
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-3">
          <Button type="button" colorScheme="primary" size="sm" onClick={() => setOpen(true)}>
            Abrir pendientes desde acción externa
          </Button>
          {selected.length > 0 && (
            <Chip variant="primary" size="sm">
              {selected.length} {selected.length === 1 ? 'pendiente seleccionado' : 'pendientes seleccionados'}
            </Chip>
          )}
        </div>
        <PendientesAdmision
          hideTrigger
          open={open}
          onOpenChange={setOpen}
          useMock
          patientId={10417614}
          onSelect={setSelected}
        />
      </div>
    )
  },
}
