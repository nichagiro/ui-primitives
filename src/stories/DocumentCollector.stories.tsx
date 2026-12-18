import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { DocumentCollector } from '../components/features/DocumentCollector'
import { Button } from '../components/ui/Button'
import { Toaster } from '../components/ui/Toast'

const meta: Meta<typeof DocumentCollector> = {
  title: 'Features/DocumentCollector',
  component: DocumentCollector,
  tags: ['autodocs'],
  decorators: [
    (Story) => (
      <>
        <Story />
        <Toaster />
      </>
    ),
  ],
  argTypes: {
    scope: { control: 'select', options: ['historical', 'current'] },
    useMock: { control: 'boolean' },
    autoSubmit: { control: 'boolean' },
    defaultOpen: { control: 'boolean' },
    hideTrigger: { control: 'boolean' },
    triggerLabel: { control: 'text' },
    title: { control: 'text' },
  },
}

export default meta
type Story = StoryObj<typeof DocumentCollector>

export const Default: Story = {
  args: {
    useMock: true,
  },
}

export const WithInitialFilters: Story = {
  args: {
    useMock: true,
    medicalRecordId: '37579141',
    admissionId: '0',
    invoiceId: 11636477,
    triggerLabel: 'Digitalizar Documentos (HC 37579141)',
  },
}

export const WithAutoSubmit: Story = {
  args: {
    useMock: true,
    medicalRecordId: '37579141',
    admissionId: '0',
    invoiceId: 11636477,
    autoSubmit: true,
    triggerLabel: 'Consultar automáticamente (HC 37579141)',
  },
}

export const EmptyState: Story = {
  args: {
    useMock: true,
    triggerLabel: 'Digitalizar Documentos (Sin filtros)',
  },
}

export const CustomTriggerButton: Story = {
  args: {
    useMock: true,
    medicalRecordId: '37579141',
    triggerLabel: 'Abrir Recolector',
    buttonProps: {
      colorScheme: 'primary',
      variant: 'soft',
      size: 'sm',
    },
  },
}

export const WithSpecificAdmission: Story = {
  args: {
    useMock: true,
    medicalRecordId: '37579141',
    admissionId: '458912',
    triggerLabel: 'Digitalizar Documentos (Ingreso 458912)',
  },
}

export const ControlledWithoutTrigger: Story = {
  render: () => {
    const [open, setOpen] = useState(false)
    return (
      <>
        <Button type="button" colorScheme="primary" size="sm" onClick={() => setOpen(true)}>
          Abrir recolector desde acción externa
        </Button>
        <DocumentCollector
          hideTrigger
          open={open}
          onOpenChange={setOpen}
          useMock
          medicalRecordId="37579141"
          admissionId="0"
        />
      </>
    )
  },
}
