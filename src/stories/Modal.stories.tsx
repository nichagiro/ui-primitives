import type { Meta, StoryObj } from '@storybook/react-vite'
import { Modal } from '../components/ui/Modal'
import { Button } from '../components/ui/Button'
import type { ColorScheme } from '../types'
import type { ModalVariant } from '../components/ui/Modal'
import { useState } from 'react'

const meta: Meta<typeof Modal> = {
  title: 'UI/Modal',
  component: Modal,
  tags: ['autodocs'],
  argTypes: {
    open: { control: 'boolean' },
    title: { control: 'text' },
    size: { control: 'select', options: ['sm', 'md', 'lg', 'xl', 'full'] },
    colorScheme: { control: 'select', options: ['primary', 'secondary', 'success', 'warning', 'danger', 'info'] },
    variant: { control: 'select', options: ['solid', 'soft'] },
    persistent: { control: 'boolean' },
  },
}

export default meta
type Story = StoryObj<typeof Modal>

export const Open: Story = {
  args: {
    open: true,
    title: 'Modal abierto',
    children: <p className="text-muted-foreground">Este es el contenido del modal.</p>,
    onClose: () => {},
  },
}

export const Persistent: Story = {
  args: {
    open: true,
    title: 'Modal persistente',
    persistent: true,
    children: (
      <p className="text-muted-foreground">
        Solo se cierra con el botón X. Escape y clic fuera no funcionan.
      </p>
    ),
    onClose: () => {},
  },
}

export const WithFooter: Story = {
  args: {
    open: true,
    title: 'Confirmar acción',
    children: <p className="text-muted-foreground">¿Estás seguro de querer continuar?</p>,
    footer: (
      <div className="flex justify-end gap-2">
        <Button variant="ghost">Cancelar</Button>
        <Button colorScheme="danger">Eliminar</Button>
      </div>
    ),
    onClose: () => {},
  },
}

export const Small: Story = {
  args: {
    open: true,
    title: 'Modal pequeño',
    size: 'sm',
    children: <p className="text-muted-foreground">Contenido compacto.</p>,
    onClose: () => {},
  },
}

export const Large: Story = {
  args: {
    open: true,
    title: 'Modal grande',
    size: 'lg',
    children: (
      <div className="space-y-4 text-muted-foreground">
        <p>Este modal ocupa más espacio horizontal.</p>
        <p>Ideal para formularios extensos o tablas.</p>
      </div>
    ),
    onClose: () => {},
  },
}

export const Interactive: Story = {
  render: () => {
    const [open, setOpen] = useState(false)
    return (
      <>
        <Button onClick={() => setOpen(true)}>Abrir modal</Button>
        <Modal open={open} onClose={() => setOpen(false)} title="Modal interactivo">
          <p className="text-muted-foreground">Hacé clic fuera o presioná Escape para cerrar.</p>
        </Modal>
      </>
    )
  },
}

export const InteractivePersistent: Story = {
  render: () => {
    const [open, setOpen] = useState(false)
    return (
      <>
        <Button onClick={() => setOpen(true)}>Abrir modal persistente</Button>
        <Modal open={open} onClose={() => setOpen(false)} title="Modal persistente" persistent>
          <p className="text-muted-foreground">
            Solo podés cerrarlo con el botón X.
          </p>
        </Modal>
      </>
    )
  },
}

export const PrimaryHeader: Story = {
  args: {
    open: true,
    title: 'Header Primary (solid)',
    colorScheme: 'primary',
    children: <p className="text-muted-foreground">Modal con header pintado en modo solid.</p>,
    onClose: () => {},
  },
}

export const PrimarySoftHeader: Story = {
  args: {
    open: true,
    title: 'Header Primary (soft)',
    colorScheme: 'primary',
    variant: 'soft',
    children: <p className="text-muted-foreground">Modal con header pintado en modo soft.</p>,
    onClose: () => {},
  },
}

export const DangerHeader: Story = {
  args: {
    open: true,
    title: 'Eliminar registro',
    colorScheme: 'danger',
    children: <p className="text-muted-foreground">Esta acción no se puede deshacer.</p>,
    footer: (
      <div className="flex justify-end gap-2">
        <Button variant="ghost">Cancelar</Button>
        <Button colorScheme="danger">Eliminar</Button>
      </div>
    ),
    onClose: () => {},
  },
}

export const InteractiveColorSchemes: Story = {
  render: () => {
    const [active, setActive] = useState<{ scheme: ColorScheme; variant: ModalVariant } | null>(null)
    const schemes: ColorScheme[] = ['primary', 'secondary', 'success', 'warning', 'danger', 'info']

    return (
      <div className="space-y-3">
        <div className="flex flex-wrap gap-2">
          {schemes.map((scheme) => (
            <Button key={`${scheme}-solid`} colorScheme={scheme} onClick={() => setActive({ scheme, variant: 'solid' })}>
              {scheme} (solid)
            </Button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          {schemes.map((scheme) => (
            <Button key={`${scheme}-soft`} colorScheme={scheme} variant="soft" onClick={() => setActive({ scheme, variant: 'soft' })}>
              {scheme} (soft)
            </Button>
          ))}
        </div>
        <Modal
          open={active !== null}
          onClose={() => setActive(null)}
          title={active ? `Modal ${active.scheme} (${active.variant})` : ''}
          colorScheme={active?.scheme}
          variant={active?.variant}
        >
          <p className="text-muted-foreground">
            El header adopta el colorScheme y variant seleccionados, manteniendo el cuerpo del modal neutro.
          </p>
        </Modal>
      </div>
    )
  },
}
