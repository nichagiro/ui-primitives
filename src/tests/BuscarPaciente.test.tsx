import { useState } from 'react'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  BuscarPaciente,
  PATIENT_SEARCH_BY,
  type PatientRecord,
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

  it('reflects selected patient in input trigger mode and supports clearing', async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()
    const onClear = vi.fn()

    render(
      <BuscarPaciente
        triggerMode="input"
        inputProps={{
          label: 'Paciente',
          placeholder: 'Elegir paciente...',
          isRequired: true,
        }}
        onSelect={onSelect}
        onClear={onClear}
      />,
    )

    const triggerInput = screen.getByPlaceholderText('Elegir paciente...')
    expect(triggerInput).toHaveValue('')

    await user.click(triggerInput)
    await user.type(screen.getByRole('textbox', { name: /Número de documento/i }), '31987456')
    await user.click(screen.getByRole('button', { name: 'Buscar' }))

    await user.click(await screen.findByText('Angela Patricia Rojas Caicedo'))
    await user.click(screen.getByRole('button', { name: 'Seleccionar paciente' }))

    expect(onSelect).toHaveBeenCalledWith(MOCK_PATIENTS[5])
    expect(triggerInput).toHaveValue('CC 31987456 - Angela Patricia Rojas Caicedo')

    await user.click(screen.getByRole('button', { name: 'Limpiar paciente' }))
    expect(onClear).toHaveBeenCalledTimes(1)
    expect(triggerInput).toHaveValue('')
  })

  it('auto-queries when initial documentNumber is provided', async () => {
    const user = userEvent.setup()
    render(<BuscarPaciente documentNumber="458912" />)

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

  it('closes without firing onSelect on cancel and preserves existing selection', async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()

    function ControlledHarness() {
      const [patient, setPatient] = useState<PatientRecord | null>(MOCK_PATIENTS[0])
      return (
        <BuscarPaciente
          triggerMode="input"
          value={patient}
          onSelect={(p) => {
            setPatient(p)
            onSelect(p)
          }}
        />
      )
    }

    render(<ControlledHarness />)
    const input = screen.getByPlaceholderText('Seleccionar paciente...')
    expect(input).toHaveValue('CC 1107512506 - Nicolas Chamorro')

    await user.click(screen.getByRole('button', { name: 'Buscar Paciente' }))
    await user.click(screen.getByRole('button', { name: 'Cancelar' }))

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(onSelect).not.toHaveBeenCalled()
    expect(input).toHaveValue('CC 1107512506 - Nicolas Chamorro')
  })
})
