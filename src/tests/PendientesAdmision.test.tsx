import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { PendientesAdmision } from '../components/features/PendientesAdmision'
import { MOCK_PENDING_ITEMS } from '../components/features/PendientesAdmision/mocks'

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

describe('PendientesAdmision', () => {
  beforeEach(() => {
    setupDialogMocks()
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('renders trigger button with danger colorScheme by default and supports custom buttonProps', () => {
    const { rerender } = render(<PendientesAdmision useMock />)
    const defaultBtn = screen.getByRole('button', { name: 'Pendientes de Admisión' })
    expect(defaultBtn.className).toContain('bg-danger')

    rerender(
      <PendientesAdmision
        triggerLabel="Ver Pendientes"
        buttonProps={{ colorScheme: 'primary', variant: 'soft', size: 'sm' }}
      />,
    )
    const customBtn = screen.getByRole('button', { name: 'Ver Pendientes' })
    expect(customBtn.className).toContain('text-primary')
  })

  it('opens modal, loads mock rows and displays children with ↳ without child selection indicator', async () => {
    const user = userEvent.setup()

    render(<PendientesAdmision useMock patientId={10417614} />)

    await user.click(screen.getByRole('button', { name: 'Pendientes de Admisión' }))

    const dialog = screen.getByRole('dialog', { name: 'Pendientes de Admisión' })
    expect(dialog).toBeInTheDocument()

    expect(await within(dialog).findByText('ECOGRAFIA ARTICULAR DE HOMBRO')).toBeInTheDocument()
    expect(within(dialog).getByText('ESTUDIO FISIOLOGICO COMPLETO DEL SUEÑO [POLISOMNOGRAFIA]')).toBeInTheDocument()

    const parentRow = within(dialog).getByText('ECOGRAFIA ARTICULAR DE HOMBRO').closest('tr')!
    expect(parentRow.querySelector('td')?.querySelector('span')).toBeInTheDocument()

    const childCell = within(dialog).getByLabelText('Subitem')
    expect(childCell).toHaveTextContent('↳')

    const childRow = childCell.closest('tr')!
    expect(childRow.querySelector('td')?.querySelector('span')).not.toBeInTheDocument()
    expect(within(dialog).getByRole('button', { name: 'Seleccionar todo' })).toBeInTheDocument()
  })

  it('highlights overdue appointments by default and supports custom isRowHighlighted', async () => {
    const user = userEvent.setup()

    const { rerender } = render(<PendientesAdmision useMock />)
    await user.click(screen.getByRole('button', { name: 'Pendientes de Admisión' }))

    const overdueRow = (await screen.findByText('ECOGRAFIA ARTICULAR DE HOMBRO')).closest('tr')
    const futureAppointmentRow = screen.getByText('OBTURACION DENTAL CON IONOMERO DE VIDRIO').closest('tr')
    const pastPetitionChildRow = screen.getByLabelText('Subitem').closest('tr')

    expect(overdueRow?.className).toContain('bg-danger/10')
    expect(overdueRow?.className).toContain('text-danger')
    expect(futureAppointmentRow?.className).not.toContain('bg-danger/10')
    expect(pastPetitionChildRow?.className).not.toContain('bg-danger/10')

    await user.click(screen.getByRole('button', { name: 'Cancelar' }))

    rerender(
      <PendientesAdmision
        useMock
        isRowHighlighted={(item) => item.pendingType === 'Petición'}
      />,
    )
    await user.click(screen.getByRole('button', { name: 'Pendientes de Admisión' }))

    const customOverdueRow = (await screen.findByText('ECOGRAFIA ARTICULAR DE HOMBRO')).closest('tr')
    const petitionRow = screen.getByText('ESTUDIO FISIOLOGICO COMPLETO DEL SUEÑO [POLISOMNOGRAFIA]').closest('tr')

    expect(customOverdueRow?.className).not.toContain('bg-danger/10')
    expect(petitionRow?.className).toContain('bg-danger/10')
  })

  it('filters rows using built-in DataTable search', async () => {
    const user = userEvent.setup()
    render(<PendientesAdmision useMock />)

    await user.click(screen.getByRole('button', { name: 'Pendientes de Admisión' }))
    await screen.findByText('ECOGRAFIA ARTICULAR DE HOMBRO')

    const searchInput = screen.getByPlaceholderText('Buscar...')
    await user.type(searchInput, 'POLISOMNOGRAFIA')

    expect(screen.queryByText('ECOGRAFIA ARTICULAR DE HOMBRO')).not.toBeInTheDocument()
    expect(screen.getByText('ESTUDIO FISIOLOGICO COMPLETO DEL SUEÑO [POLISOMNOGRAFIA]')).toBeInTheDocument()

    await user.clear(searchInput)
    await user.type(searchInput, 'TEXTO_INEXISTENTE_XYZ')
    expect(screen.getByText('No hay pendientes registrados para este paciente')).toBeInTheDocument()
  })

  it('supports multiple selection via row click, ignores child click, and returns selected parents with children intact', async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()

    render(<PendientesAdmision useMock onSelect={onSelect} />)
    await user.click(screen.getByRole('button', { name: 'Pendientes de Admisión' }))

    const confirmBtn = screen.getByRole('button', { name: 'Seleccionar pendientes' })
    expect(confirmBtn).toBeDisabled()

    const shoulderRow = (await screen.findByText('ECOGRAFIA ARTICULAR DE HOMBRO')).closest('tr')!
    await user.click(shoulderRow)
    expect(screen.getByText('1 pendiente seleccionado')).toBeInTheDocument()

    // Click parent row with children
    const heartFailureRow = screen.getByText('CONSULTA DE CONTROL O DE SEGUIMIENTO POR ESPECIALISTA - PROGRAMA FALLA CARDIACA').closest('tr')!
    await user.click(heartFailureRow)
    expect(screen.getByText('2 pendientes seleccionados')).toBeInTheDocument()

    // Clicking child row does not toggle selection
    const childRow = screen.getByLabelText('Subitem').closest('tr')!
    await user.click(childRow)
    expect(screen.getByText('2 pendientes seleccionados')).toBeInTheDocument()

    await user.click(confirmBtn)

    expect(onSelect).toHaveBeenCalledTimes(1)
    expect(onSelect).toHaveBeenCalledWith([MOCK_PENDING_ITEMS[1], MOCK_PENDING_ITEMS[5]])
    expect(onSelect.mock.calls[0][0][1].children).toHaveLength(1)
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('supports selecting all parent items via native DataTable header action', async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()

    render(<PendientesAdmision useMock onSelect={onSelect} />)
    await user.click(screen.getByRole('button', { name: 'Pendientes de Admisión' }))
    await screen.findByText('ECOGRAFIA ARTICULAR DE HOMBRO')

    await user.click(screen.getByRole('button', { name: 'Seleccionar todo' }))
    expect(screen.getByText(`${MOCK_PENDING_ITEMS.length} pendientes seleccionados`)).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Seleccionar pendientes' }))
    expect(onSelect).toHaveBeenCalledWith(MOCK_PENDING_ITEMS)
  })

  it('supports single selection mode via DataTable native single selection', async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()

    render(<PendientesAdmision useMock selection="single" onSelect={onSelect} />)
    await user.click(screen.getByRole('button', { name: 'Pendientes de Admisión' }))

    const shoulderRow = (await screen.findByText('ECOGRAFIA ARTICULAR DE HOMBRO')).closest('tr')!
    const hipRow = screen.getByText('ECOGRAFIA ARTICULAR DE CADERA').closest('tr')!
    expect(screen.queryByRole('button', { name: 'Seleccionar todo' })).not.toBeInTheDocument()

    await user.click(shoulderRow)
    expect(screen.getByText('1 pendiente seleccionado')).toBeInTheDocument()

    await user.click(hipRow)
    expect(screen.getByText('1 pendiente seleccionado')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Seleccionar pendiente' }))
    expect(onSelect).toHaveBeenCalledTimes(1)
    expect(onSelect).toHaveBeenCalledWith([MOCK_PENDING_ITEMS[2]])
  })

  it('shows Alert on onFetch errors and fetches real ApiResponse when useMock is false', async () => {
    const user = userEvent.setup()
    const failingFetch = vi.fn().mockRejectedValue(new Error('Servicio de pendientes no disponible'))

    const { rerender } = render(
      <PendientesAdmision patientId={99} onFetch={failingFetch} />,
    )

    await user.click(screen.getByRole('button', { name: 'Pendientes de Admisión' }))

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('Servicio de pendientes no disponible')
    })

    await user.click(screen.getByRole('button', { name: 'Cancelar' }))

    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(
        JSON.stringify({
          success: true,
          data: [MOCK_PENDING_ITEMS[6]],
          error: { code: '', description: '', type: 0 },
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      ),
    )

    rerender(
      <PendientesAdmision
        useMock={false}
        patientId={10417614}
        endpoint="http://coimbandev05/siamapi/api/v1/admissions/patients/{id}/pending"
      />,
    )

    await user.click(screen.getByRole('button', { name: 'Pendientes de Admisión' }))

    await waitFor(() => {
      expect(fetchSpy).toHaveBeenCalledWith(
        'http://coimbandev05/siamapi/api/v1/admissions/patients/10417614/pending',
        expect.objectContaining({ method: 'GET' }),
      )
    })

    expect(await screen.findByText('ESTUDIO FISIOLOGICO COMPLETO DEL SUEÑO [POLISOMNOGRAFIA]')).toBeInTheDocument()
  })

  it('closes without firing onSelect on cancel', async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()

    render(<PendientesAdmision useMock onSelect={onSelect} />)
    await user.click(screen.getByRole('button', { name: 'Pendientes de Admisión' }))

    const shoulderRow = (await screen.findByText('ECOGRAFIA ARTICULAR DE HOMBRO')).closest('tr')!
    await user.click(shoulderRow)
    await user.click(screen.getByRole('button', { name: 'Cancelar' }))

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(onSelect).not.toHaveBeenCalled()
  })

  it('hides trigger button when hideTrigger is true and opens modal via controlled open prop', async () => {
    const user = userEvent.setup()
    const onOpenChange = vi.fn()
    const onSelect = vi.fn()

    const { rerender } = render(
      <PendientesAdmision
        hideTrigger
        useMock
        open={false}
        onOpenChange={onOpenChange}
        patientId={10417614}
        onSelect={onSelect}
      />,
    )

    expect(screen.queryByRole('button', { name: 'Pendientes de Admisión' })).not.toBeInTheDocument()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()

    rerender(
      <PendientesAdmision
        hideTrigger
        useMock
        open={true}
        onOpenChange={onOpenChange}
        patientId={10417614}
        onSelect={onSelect}
      />,
    )

    expect(screen.queryByRole('button', { name: 'Pendientes de Admisión' })).not.toBeInTheDocument()
    expect(screen.getByRole('dialog', { name: 'Pendientes de Admisión' })).toBeInTheDocument()

    const shoulderRow = (await screen.findByText('ECOGRAFIA ARTICULAR DE HOMBRO')).closest('tr')!
    await user.click(shoulderRow)
    await user.click(screen.getByRole('button', { name: 'Seleccionar pendientes' }))

    expect(onSelect).toHaveBeenCalledWith([MOCK_PENDING_ITEMS[1]])
    expect(onOpenChange).toHaveBeenCalledWith(false)
  })

  it('resets previous rows and errors when modal closes', async () => {
    const user = userEvent.setup()
    let callCount = 0
    const onFetch = vi.fn().mockImplementation(() => {
      callCount += 1
      if (callCount === 1) {
        return Promise.reject(new Error('Fallo temporal'))
      }
      return new Promise(() => {})
    })

    render(<PendientesAdmision patientId={10417614} onFetch={onFetch} />)

    await user.click(screen.getByRole('button', { name: 'Pendientes de Admisión' }))
    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('Fallo temporal')
    })

    await user.click(screen.getByRole('button', { name: 'Cancelar' }))
    await user.click(screen.getByRole('button', { name: 'Pendientes de Admisión' }))

    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('defaults useMock to true on localhost and false on production hostnames', async () => {
    const user = userEvent.setup()

    const { unmount } = render(<PendientesAdmision patientId={10417614} />)
    await user.click(screen.getByRole('button', { name: 'Pendientes de Admisión' }))
    expect(screen.getByText('Modo mock')).toBeInTheDocument()
    expect(await screen.findByText('ECOGRAFIA ARTICULAR DE HOMBRO')).toBeInTheDocument()
    unmount()

    vi.stubGlobal('location', new URL('https://siam.imbanaco.com.co'))
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ success: true, data: [], error: null }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    )

    render(<PendientesAdmision patientId={10417614} />)
    await user.click(screen.getByRole('button', { name: 'Pendientes de Admisión' }))
    expect(screen.queryByText('Modo mock')).not.toBeInTheDocument()
    await waitFor(() => {
      expect(fetchSpy).toHaveBeenCalledWith(
        'https://siam.imbanaco.com.co/api/v1/admissions/patients/10417614/pending',
        expect.objectContaining({ method: 'GET' }),
      )
    })
  })
})
