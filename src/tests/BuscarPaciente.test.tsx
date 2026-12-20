import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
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

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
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

    render(<BuscarPaciente useMock onSelect={onSelect} />)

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

  it('validates empty and short (< 3 chars) search fields and avoids calling API', async () => {
    const user = userEvent.setup()
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify([]), { status: 200, headers: { 'Content-Type': 'application/json' } }),
    )

    render(<BuscarPaciente useMock={false} />)

    await user.click(screen.getByRole('button', { name: 'Buscar Paciente' }))
    await user.click(screen.getByRole('button', { name: 'Buscar' }))

    expect(screen.getByText('Digite el número de documento')).toBeInTheDocument()
    expect(fetchSpy).not.toHaveBeenCalled()

    await user.type(screen.getByRole('textbox', { name: /Número de documento/i }), '12')
    await user.click(screen.getByRole('button', { name: 'Buscar' }))

    expect(screen.getByText('Mínimo 3 caracteres')).toBeInTheDocument()
    expect(fetchSpy).not.toHaveBeenCalled()
  })

  it('switches to full name search, clears document errors and lists multiple matches', async () => {
    const user = userEvent.setup()
    render(<BuscarPaciente useMock />)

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
    render(<BuscarPaciente useMock documentNumber="458912" />)

    await user.click(screen.getByRole('button', { name: 'Buscar Paciente' }))

    expect(screen.getByRole('textbox', { name: /Número de documento/i })).toHaveValue('458912')
    expect(screen.queryByText('Javier Enrique Restrepo Vargas')).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Buscar' }))
    expect(await screen.findByText('Javier Enrique Restrepo Vargas')).toBeInTheDocument()
  })

  it('auto-queries on open when autoSubmit is true and initial documentNumber has at least 3 chars', async () => {
    const user = userEvent.setup()
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify([]), { status: 200, headers: { 'Content-Type': 'application/json' } }),
    )

    const { unmount } = render(<BuscarPaciente useMock={false} documentNumber="45" autoSubmit />)
    await user.click(screen.getByRole('button', { name: 'Buscar Paciente' }))
    expect(fetchSpy).not.toHaveBeenCalled()
    unmount()

    render(<BuscarPaciente useMock documentNumber="458912" autoSubmit />)

    await user.click(screen.getByRole('button', { name: 'Buscar Paciente' }))

    expect(screen.getByRole('textbox', { name: /Número de documento/i })).toHaveValue('458912')
    expect(await screen.findByText('Javier Enrique Restrepo Vargas')).toBeInTheDocument()
  })

  it('handles API errors and shows Alert inside modal', async () => {
    const user = userEvent.setup()
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('Servicio de pacientes no disponible'))

    render(
      <BuscarPaciente
        useMock={false}
        defaultSearchBy={PATIENT_SEARCH_BY.FULL_NAME}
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

    render(<BuscarPaciente useMock documentNumber="1144098211" onSelect={onSelect} />)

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
        useMock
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
        useMock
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
    render(<BuscarPaciente useMock />)

    await user.click(screen.getByRole('button', { name: 'Buscar Paciente' }))
    await user.type(screen.getByRole('textbox', { name: /Número de documento/i }), '1144098211')
    await user.click(screen.getByRole('button', { name: 'Buscar' }))

    expect(await screen.findByText('María Fernanda Gómez Rojas')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Cancelar' }))

    await user.click(screen.getByRole('button', { name: 'Buscar Paciente' }))

    expect(screen.getByRole('textbox', { name: /Número de documento/i })).toHaveValue('')
    expect(screen.queryByText('María Fernanda Gómez Rojas')).not.toBeInTheDocument()
  })

  it('defaults useMock to import.meta.env.DEV and allows overriding with useMock={false}', async () => {
    const user = userEvent.setup()

    const { unmount } = render(<BuscarPaciente />)
    await user.click(screen.getByRole('button', { name: 'Buscar Paciente' }))
    expect(screen.getByText('Modo mock')).toBeInTheDocument()
    unmount()

    render(<BuscarPaciente useMock={false} />)
    await user.click(screen.getByRole('button', { name: 'Buscar Paciente' }))
    expect(screen.queryByText('Modo mock')).not.toBeInTheDocument()
  })

  it('calls real buscarpacienteplus API with all three query params when useMock is false', async () => {
    const user = userEvent.setup()
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementation(async () =>
      new Response(JSON.stringify([MOCK_PATIENTS[2]]), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    )

    render(<BuscarPaciente useMock={false} />)

    await user.click(screen.getByRole('button', { name: 'Buscar Paciente' }))
    await user.type(screen.getByRole('textbox', { name: /Número de documento/i }), '1144098211')
    await user.click(screen.getByRole('button', { name: 'Buscar' }))

    await waitFor(() => {
      expect(fetchSpy).toHaveBeenCalledWith(
        'http://coimbandev05/WebApiSiamComunesAuth/api/buscarpacienteplus?nombre=&apellidos=&identificacion=1144098211',
        expect.objectContaining({ method: 'GET' }),
      )
    })
    expect(await screen.findByText('María Fernanda Gómez Rojas')).toBeInTheDocument()

    await user.click(screen.getByRole('combobox', { name: /Buscar por/i }))
    await user.click(screen.getByRole('option', { name: 'Nombres y apellidos' }))
    await user.type(screen.getByLabelText(/Nombre\(s\)/i), 'Maria')
    await user.type(screen.getByLabelText(/Apellido\(s\)/i), 'Gomez')
    await user.click(screen.getByRole('button', { name: 'Buscar' }))

    await waitFor(() => {
      expect(fetchSpy).toHaveBeenCalledWith(
        'http://coimbandev05/WebApiSiamComunesAuth/api/buscarpacienteplus?nombre=Maria&apellidos=Gomez&identificacion=',
        expect.objectContaining({ method: 'GET' }),
      )
    })
  })
})
