import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  BuscarPaciente,
  PATIENT_SEARCH_BY,
} from '../components/features/BuscarPaciente'
import { MOCK_PATIENTS } from '../components/features/BuscarPaciente/mocks'

function setupDialogMocks() {
  if (!HTMLDialogElement.prototype.showModal) {
    HTMLDialogElement.prototype.showModal = function showModal() {
      this.setAttribute('open', '')
    }
  }
  if (!HTMLDialogElement.prototype.close) {
    HTMLDialogElement.prototype.close = function close() {
      this.removeAttribute('open')
      this.dispatchEvent(new Event('close'))
    }
  }
}

describe('BuscarPaciente', () => {
  beforeEach(() => {
    setupDialogMocks()
  })

  it('renders trigger button with danger colorScheme by default and supports custom buttonProps', () => {
    const { rerender } = render(<BuscarPaciente />)
    const defaultBtn = screen.getByRole('button', { name: 'Buscar Paciente' })
    expect(defaultBtn.className).toContain('bg-danger')

    rerender(
      <BuscarPaciente
        triggerLabel="Elegir Paciente"
        buttonProps={{ colorScheme: 'primary', variant: 'soft', size: 'sm' }}
      />,
    )
    const customBtn = screen.getByRole('button', { name: 'Elegir Paciente' })
    expect(customBtn.className).toContain('text-primary')
  })

  it('opens modal from default button, searches by document, selects row and returns full patient object', async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()

    render(<BuscarPaciente onSelect={onSelect} />)

    await user.click(screen.getByRole('button', { name: 'Buscar Paciente' }))
    expect(screen.getByRole('dialog', { name: 'Búsqueda de Pacientes' })).toBeInTheDocument()

    const confirmBtn = screen.getByRole('button', { name: 'Seleccionar paciente' })
    expect(confirmBtn).toBeDisabled()

    await user.type(screen.getByRole('textbox', { name: /Número de documento/i }), '1144098211')
    await user.click(screen.getByRole('button', { name: 'Buscar' }))

    const patientCell = await screen.findByText('María Fernanda Gómez Rojas')
    await user.click(patientCell)

    expect(confirmBtn).toBeEnabled()
    await user.click(confirmBtn)

    expect(onSelect).toHaveBeenCalledTimes(1)
    expect(onSelect).toHaveBeenCalledWith(MOCK_PATIENTS[2])
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('validates empty search fields and avoids calling onSearch', async () => {
    const user = userEvent.setup()
    const onSearch = vi.fn().mockResolvedValue([])

    render(<BuscarPaciente onSearch={onSearch} />)

    await user.click(screen.getByRole('button', { name: 'Buscar Paciente' }))
    await user.click(screen.getByRole('button', { name: 'Buscar' }))

    expect(screen.getByText('Digite el número de documento')).toBeInTheDocument()
    expect(onSearch).not.toHaveBeenCalled()
  })

  it('switches to full name search, clears document errors and lists multiple matches', async () => {
    const user = userEvent.setup()
    render(<BuscarPaciente />)

    await user.click(screen.getByRole('button', { name: 'Buscar Paciente' }))
    await user.click(screen.getByRole('button', { name: 'Buscar' }))
    expect(screen.getByText('Digite el número de documento')).toBeInTheDocument()

    await user.click(screen.getByRole('combobox', { name: /Buscar por/i }))
    await user.click(screen.getByRole('option', { name: 'Nombres y apellidos' }))

    expect(screen.queryByText('Digite el número de documento')).not.toBeInTheDocument()

    await user.type(screen.getByLabelText(/Nombre\(s\)/i), 'Ni')
    await user.click(screen.getByRole('button', { name: 'Buscar' }))
    expect(screen.getByText('Mínimo 3 letras')).toBeInTheDocument()
    expect(screen.getByText('Digite el apellido')).toBeInTheDocument()

    await user.type(screen.getByLabelText(/Nombre\(s\)/i), 'c')
    await user.type(screen.getByLabelText(/Apellido\(s\)/i), 'Cha')
    await user.click(screen.getByRole('button', { name: 'Buscar' }))

    expect(await screen.findByText('CC 1107512506')).toBeInTheDocument()
    expect(screen.getByText('CD 1107512506')).toBeInTheDocument()
  })

  it('prefills initial documentNumber without auto-querying until user clicks Buscar', async () => {
    const user = userEvent.setup()
    render(<BuscarPaciente documentNumber="458912" />)

    await user.click(screen.getByRole('button', { name: 'Buscar Paciente' }))

    expect(screen.getByRole('textbox', { name: /Número de documento/i })).toHaveValue('458912')
    expect(screen.queryByText('Javier Enrique Restrepo Vargas')).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Buscar' }))
    expect(await screen.findByText('Javier Enrique Restrepo Vargas')).toBeInTheDocument()
  })

  it('auto-queries on open when autoSubmit is true and initial documentNumber is provided', async () => {
    const user = userEvent.setup()
    render(<BuscarPaciente documentNumber="458912" autoSubmit />)

    await user.click(screen.getByRole('button', { name: 'Buscar Paciente' }))

    expect(screen.getByRole('textbox', { name: /Número de documento/i })).toHaveValue('458912')
    expect(await screen.findByText('Javier Enrique Restrepo Vargas')).toBeInTheDocument()
  })

  it('handles custom onSearch errors and shows Alert inside modal', async () => {
    const user = userEvent.setup()
    const onSearch = vi.fn().mockRejectedValue(new Error('Servicio de pacientes no disponible'))

    render(
      <BuscarPaciente
        defaultSearchBy={PATIENT_SEARCH_BY.FULL_NAME}
        onSearch={onSearch}
      />,
    )

    await user.click(screen.getByRole('button', { name: 'Buscar Paciente' }))
    await user.type(screen.getByLabelText(/Nombre\(s\)/i), 'Angela')
    await user.type(screen.getByLabelText(/Apellido\(s\)/i), 'Rojas')
    await user.click(screen.getByRole('button', { name: 'Buscar' }))

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('Servicio de pacientes no disponible')
    })
  })

  it('closes without firing onSelect on cancel', async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()

    render(<BuscarPaciente documentNumber="1144098211" onSelect={onSelect} />)

    await user.click(screen.getByRole('button', { name: 'Buscar Paciente' }))
    await user.click(screen.getByRole('button', { name: 'Buscar' }))
    await user.click(await screen.findByText('María Fernanda Gómez Rojas'))
    await user.click(screen.getByRole('button', { name: 'Cancelar' }))

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(onSelect).not.toHaveBeenCalled()
  })

  it('hides trigger button when hideTrigger is true and opens modal via controlled open prop', async () => {
    const user = userEvent.setup()
    const onOpenChange = vi.fn()
    const onSelect = vi.fn()

    const { rerender } = render(
      <BuscarPaciente
        hideTrigger
        open={false}
        onOpenChange={onOpenChange}
        documentNumber="1144098211"
        onSelect={onSelect}
      />,
    )

    expect(screen.queryByRole('button', { name: 'Buscar Paciente' })).not.toBeInTheDocument()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()

    rerender(
      <BuscarPaciente
        hideTrigger
        open={true}
        onOpenChange={onOpenChange}
        documentNumber="1144098211"
        onSelect={onSelect}
      />,
    )

    expect(screen.queryByRole('button', { name: 'Buscar Paciente' })).not.toBeInTheDocument()
    expect(screen.getByRole('dialog', { name: 'Búsqueda de Pacientes' })).toBeInTheDocument()
    expect(screen.getByRole('textbox', { name: /Número de documento/i })).toHaveValue('1144098211')

    await user.click(screen.getByRole('button', { name: 'Buscar' }))
    await user.click(await screen.findByText('María Fernanda Gómez Rojas'))
    await user.click(screen.getByRole('button', { name: 'Seleccionar paciente' }))

    expect(onSelect).toHaveBeenCalledWith(MOCK_PATIENTS[2])
    expect(onOpenChange).toHaveBeenCalledWith(false)
  })

  it('resets search params, results and selection when modal closes', async () => {
    const user = userEvent.setup()
    render(<BuscarPaciente />)

    await user.click(screen.getByRole('button', { name: 'Buscar Paciente' }))
    await user.type(screen.getByRole('textbox', { name: /Número de documento/i }), '1144098211')
    await user.click(screen.getByRole('button', { name: 'Buscar' }))

    expect(await screen.findByText('María Fernanda Gómez Rojas')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Cancelar' }))

    await user.click(screen.getByRole('button', { name: 'Buscar Paciente' }))

    expect(screen.getByRole('textbox', { name: /Número de documento/i })).toHaveValue('')
    expect(screen.queryByText('María Fernanda Gómez Rojas')).not.toBeInTheDocument()
  })
})
