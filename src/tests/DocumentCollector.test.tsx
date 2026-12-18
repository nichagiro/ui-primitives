import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect, vi, afterEach } from 'vitest'
import { DocumentCollector } from '../components/features/DocumentCollector'

describe('DocumentCollector', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
    vi.restoreAllMocks()
  })

  it('renders trigger button with danger colorScheme by default and supports custom buttonProps', () => {
    const { rerender } = render(<DocumentCollector />)
    const defaultBtn = screen.getByRole('button', { name: 'Digitalizar Documentos' })
    expect(defaultBtn.className).toContain('bg-danger')

    rerender(
      <DocumentCollector
        triggerLabel="Mis Documentos"
        buttonProps={{ colorScheme: 'primary', variant: 'soft', size: 'sm' }}
      />,
    )
    const customBtn = screen.getByRole('button', { name: 'Mis Documentos' })
    expect(customBtn.className).toContain('text-primary')
  })

  it('opens modal and prefills initial filter props without auto-querying until Consultar is clicked', async () => {
    const user = userEvent.setup()
    render(<DocumentCollector useMock medicalRecordId="37579141" admissionId="0" />)

    await user.click(screen.getByRole('button', { name: 'Digitalizar Documentos' }))

    expect(screen.getByRole('dialog')).toBeInTheDocument()
    expect(screen.getByLabelText('HC Ref')).toHaveValue('37579141')
    expect(screen.getByLabelText('No. Ingreso')).toHaveValue('0')
    expect(screen.getByText('0 documentos')).toBeInTheDocument()
    expect(screen.queryByText('Póliza SOAT vigente y reporte de accidente')).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Consultar' }))

    await waitFor(() => {
      expect(screen.getByText('Póliza SOAT vigente y reporte de accidente')).toBeInTheDocument()
    })
    expect(screen.getByText('3 documentos')).toBeInTheDocument()
    expect(screen.getByRole('columnheader', { name: 'Acciones' })).toBeInTheDocument()
    expect(screen.queryByText(/420 KB/i)).not.toBeInTheDocument()
    expect(screen.queryAllByRole('checkbox')).toHaveLength(0)
    expect(screen.queryByRole('button', { name: 'Nuevo' })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Consultar' }).className).toContain('bg-danger')
    expect(screen.getByRole('button', { name: 'Adicionar' }).className).toContain('bg-danger')
  })

  it('does not auto-query when opened without initial filter values', async () => {
    const user = userEvent.setup()
    render(<DocumentCollector useMock />)

    await user.click(screen.getByRole('button', { name: 'Digitalizar Documentos' }))

    expect(await screen.findByText('No se encontraron documentos configurados')).toBeInTheDocument()
    expect(screen.getByText('0 documentos')).toBeInTheDocument()
  })

  it('auto-queries documents on open when autoSubmit is true and initial filter props are provided', async () => {
    const user = userEvent.setup()
    render(<DocumentCollector useMock medicalRecordId="37579141" admissionId="0" autoSubmit />)

    await user.click(screen.getByRole('button', { name: 'Digitalizar Documentos' }))

    expect(screen.getByLabelText('HC Ref')).toHaveValue('37579141')
    expect(screen.getByLabelText('No. Ingreso')).toHaveValue('0')

    await waitFor(() => {
      expect(screen.getByText('Póliza SOAT vigente y reporte de accidente')).toBeInTheDocument()
    })
    expect(screen.getByText('3 documentos')).toBeInTheDocument()
  })

  it('switches scope between Históricos and Actuales filtering internally without re-calling the API', async () => {
    const user = userEvent.setup()
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = String(input)
      if (url.includes('tiposdocumentoscita')) {
        return new Response(JSON.stringify([]), { status: 200 })
      }
      if (url.includes('/digitalization/procedures')) {
        return new Response(
          JSON.stringify({ success: true, data: { totalCount: 0, procedures: [] }, error: null }),
          { status: 200 },
        )
      }
      return new Response(
        JSON.stringify({
          success: true,
          data: {
            totalCount: 2,
            documents: [
              {
                id: 1,
                medicalRecordId: 37579141,
                admissionId: 458912,
                description: 'Documento actual',
                documentType: { id: 1, name: 'SOAT' },
                file: { name: 'actual.pdf', extension: '.pdf', sizeKb: 120, url: '', isScanned: false },
                registeredAt: '2026-12-10T09:30:00',
                belongsToPatient: true,
              },
              {
                id: 2,
                medicalRecordId: 37579141,
                admissionId: 412005,
                description: 'Documento histórico',
                documentType: { id: 2, name: 'EPS' },
                file: { name: 'hist.pdf', extension: '.pdf', sizeKb: 100, url: '', isScanned: false },
                registeredAt: '2026-11-20T09:30:00',
                belongsToPatient: false,
              },
            ],
          },
          error: null,
        }),
        { status: 200 },
      )
    })

    render(<DocumentCollector defaultOpen useMock={false} medicalRecordId="37579141" />)

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledTimes(2)
    })

    await user.click(screen.getByRole('button', { name: 'Consultar' }))

    await waitFor(() => {
      expect(screen.getByText('Documento histórico')).toBeInTheDocument()
    })
    expect(screen.getByText('2 documentos')).toBeInTheDocument()
    expect(fetchMock).toHaveBeenCalledTimes(3)

    await user.click(screen.getByRole('radio', { name: 'Actuales' }))

    expect(screen.queryByText('Documento histórico')).not.toBeInTheDocument()
    expect(screen.getByText('Documento actual')).toBeInTheDocument()
    expect(screen.getByText('1 documento')).toBeInTheDocument()
    expect(fetchMock).toHaveBeenCalledTimes(3)

    await user.click(screen.getByRole('radio', { name: 'Históricos' }))

    expect(screen.getByText('Documento histórico')).toBeInTheDocument()
    expect(screen.getByText('2 documentos')).toBeInTheDocument()
    expect(fetchMock).toHaveBeenCalledTimes(3)
  })

  it('validates form fields, rejects disallowed extensions, and adds a valid document', async () => {
    const user = userEvent.setup({ applyAccept: false })
    const onDocumentAdded = vi.fn()
    render(<DocumentCollector defaultOpen useMock medicalRecordId="37579141" onDocumentAdded={onDocumentAdded} />)

    await user.click(screen.getByRole('button', { name: 'Consultar' }))

    await waitFor(() => {
      expect(screen.getByText('3 documentos')).toBeInTheDocument()
    })

    await user.click(screen.getByRole('button', { name: 'Adicionar' }))
    expect(screen.getByText('Seleccione un tipo de documento')).toBeInTheDocument()
    expect(screen.getByText('Ingrese una descripción')).toBeInTheDocument()
    expect(screen.getByText('Debe adjuntar un archivo')).toBeInTheDocument()

    // Seleccionar tipo documento y procedimiento (cargados internamente)
    const docTypeTrigger = screen.getByRole('combobox', { name: /Tipo Documento/i })
    await user.click(docTypeTrigger)
    await user.click(await screen.findByRole('option', { name: /01 - Soportes SOAT ECAT/i }))

    const procTrigger = screen.getByRole('combobox', { name: /Procedimientos/i })
    await user.click(procTrigger)
    await user.click(await screen.findByRole('option', { name: /890201 - Consulta de primera vez medicina general/i }))

    // Ingresar descripción
    await user.type(screen.getByLabelText(/Descripción/i), 'Soporte SOAT nuevo')

    // Intentar formato inválido (no imagen ni PDF)
    const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement
    expect(fileInput).toHaveAttribute('accept', 'image/*,.pdf')
    const invalidFile = new File(['bad'], 'virus.exe', { type: 'application/octet-stream' })
    await user.upload(fileInput, invalidFile)
    expect(screen.getByText(/Formato no permitido/i)).toBeInTheDocument()

    // Subir imagen válida (.png) y luego PDF válido (.pdf)
    const validImage = new File(['img-content'], 'soporte.png', { type: 'image/png' })
    await user.upload(fileInput, validImage)
    expect(screen.queryByText(/Formato no permitido/i)).not.toBeInTheDocument()

    const validFile = new File(['pdf-content'], 'nuevo-soporte.pdf', { type: 'application/pdf' })
    await user.upload(fileInput, validFile)

    await user.click(screen.getByRole('button', { name: 'Adicionar' }))

    await waitFor(() => {
      expect(screen.getByText('Soporte SOAT nuevo')).toBeInTheDocument()
    })
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(screen.getByText('4 documentos')).toBeInTheDocument()
    expect(onDocumentAdded).toHaveBeenCalledTimes(1)
  })

  it('deletes a document from the table', async () => {
    const user = userEvent.setup()
    render(<DocumentCollector defaultOpen useMock medicalRecordId="37579141" admissionId="0" />)

    await user.click(screen.getByRole('button', { name: 'Consultar' }))

    await waitFor(() => {
      expect(screen.getByText('Cédula de ciudadanía ampliada al 150%')).toBeInTheDocument()
    })

    const deleteBtn = screen.getByRole('button', { name: 'Eliminar Cédula de ciudadanía ampliada al 150%' })
    await user.click(deleteBtn)

    await waitFor(() => {
      expect(screen.queryByText('Cédula de ciudadanía ampliada al 150%')).not.toBeInTheDocument()
    })
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(screen.getByText('2 documentos')).toBeInTheDocument()
  })

  it('calls real POST and GET APIs when useMock is false and surfaces ApiError', async () => {
    const user = userEvent.setup()
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
      const url = String(input)
      if (url.includes('tiposdocumentoscita')) {
        expect(init?.method).toBe('POST')
        return new Response(
          JSON.stringify([{ rtdId: 10, rtdCodigo: '10', rtdDescripcion: 'Epicrisis' }]),
          { status: 200 },
        )
      }

      if (url.includes('/digitalization/procedures')) {
        expect(init?.method).toBe('GET')
        expect(url).toBe(`${window.location.origin}/api/v1/digitalization/procedures?InvoiceId=11636477`)
        return new Response(
          JSON.stringify({
            success: true,
            data: {
              totalCount: 1,
              procedures: [
                {
                  id: 1,
                  code: '890201',
                  name: 'Consulta',
                  description: 'Consulta médica',
                  studyNumber: 1001,
                  serviceId: 10,
                  itemType: 1,
                },
              ],
            },
          }),
          { status: 200 },
        )
      }

      expect(init?.method).toBe('GET')
      return new Response(
        JSON.stringify({
          success: false,
          data: { totalCount: 0, documents: [] },
          error: { code: 'CLIN-001', description: 'Servicio de documentos no disponible', type: 1 },
        }),
        { status: 200 },
      )
    })

    render(
      <DocumentCollector
        defaultOpen
        useMock={false}
        medicalRecordId="37579141"
        invoiceId={11636477}
      />,
    )

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledTimes(2)
    })

    await user.click(screen.getByRole('button', { name: 'Consultar' }))

    await waitFor(() => {
      const dialog = screen.getByRole('dialog')
      expect(within(dialog).getByText('Servicio de documentos no disponible')).toBeInTheDocument()
    })
    expect(fetchMock).toHaveBeenCalledTimes(3)
    expect(screen.queryByText('Póliza SOAT vigente y reporte de accidente')).not.toBeInTheDocument()
  })

  it('clears previous mock data and does not show mocks when switching to real mode and API fails', async () => {
    const user = userEvent.setup()
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('Failed to fetch'))

    const { rerender } = render(
      <DocumentCollector defaultOpen useMock={true} medicalRecordId="37579141" />,
    )

    await user.click(screen.getByRole('button', { name: 'Consultar' }))

    await waitFor(() => {
      expect(screen.getByText('Póliza SOAT vigente y reporte de accidente')).toBeInTheDocument()
    })

    rerender(<DocumentCollector defaultOpen useMock={false} medicalRecordId="37579141" />)

    await user.click(screen.getByRole('button', { name: 'Consultar' }))

    await waitFor(() => {
      expect(screen.getByText('Failed to fetch')).toBeInTheDocument()
    })
    expect(screen.queryByText('Póliza SOAT vigente y reporte de accidente')).not.toBeInTheDocument()
    expect(screen.getByText('No se encontraron documentos configurados')).toBeInTheDocument()
    expect(screen.getByText('0 documentos')).toBeInTheDocument()
  })

  it('hides trigger button when hideTrigger is true and opens modal via controlled open prop', async () => {
    const user = userEvent.setup()
    const onOpenChange = vi.fn()

    const { rerender } = render(
      <DocumentCollector
        hideTrigger
        open={false}
        onOpenChange={onOpenChange}
        useMock
        medicalRecordId="37579141"
      />,
    )

    expect(screen.queryByRole('button', { name: 'Digitalizar Documentos' })).not.toBeInTheDocument()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()

    rerender(
      <DocumentCollector
        hideTrigger
        open={true}
        onOpenChange={onOpenChange}
        useMock
        medicalRecordId="37579141"
      />,
    )

    expect(screen.queryByRole('button', { name: 'Digitalizar Documentos' })).not.toBeInTheDocument()
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    expect(screen.queryByText('Póliza SOAT vigente y reporte de accidente')).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Consultar' }))
    await waitFor(() => {
      expect(screen.getByText('Póliza SOAT vigente y reporte de accidente')).toBeInTheDocument()
    })

    await user.click(screen.getByRole('button', { name: /Cerrar/i }))
    expect(onOpenChange).toHaveBeenCalledWith(false)
  })

  it('resets filters, form and queried documents when modal closes', async () => {
    const user = userEvent.setup()
    render(<DocumentCollector useMock medicalRecordId="37579141" admissionId="0" />)

    await user.click(screen.getByRole('button', { name: 'Digitalizar Documentos' }))
    await user.click(screen.getByRole('button', { name: 'Consultar' }))

    await waitFor(() => {
      expect(screen.getByText('Póliza SOAT vigente y reporte de accidente')).toBeInTheDocument()
    })

    await user.type(screen.getByLabelText('N° Registro'), '9999')
    await user.type(screen.getByLabelText(/Descripción/i), 'Borrador temporal')
    await user.click(screen.getByRole('button', { name: /Cerrar/i }))

    await user.click(screen.getByRole('button', { name: 'Digitalizar Documentos' }))

    expect(screen.getByLabelText('N° Registro')).toHaveValue('')
    expect(screen.getByLabelText('HC Ref')).toHaveValue('37579141')
    expect(screen.getByLabelText('No. Ingreso')).toHaveValue('0')
    expect(screen.getByLabelText(/Descripción/i)).toHaveValue('')
    expect(screen.getByText('0 documentos')).toBeInTheDocument()
    expect(screen.queryByText('Póliza SOAT vigente y reporte de accidente')).not.toBeInTheDocument()
  })

  it('defaults useMock to true in development and false in production', async () => {
    const user = userEvent.setup()

    vi.stubEnv('NODE_ENV', 'development')
    const { unmount } = render(<DocumentCollector />)
    await user.click(screen.getByRole('button', { name: 'Digitalizar Documentos' }))
    expect(screen.getByText('Modo mock')).toBeInTheDocument()
    unmount()

    vi.stubEnv('NODE_ENV', 'production')
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = String(input)
      if (url.includes('tiposdocumentoscita')) {
        return new Response(JSON.stringify([]), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        })
      }
      return new Response(
        JSON.stringify({ success: true, data: { totalCount: 0, procedures: [] }, error: null }),
        {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        },
      )
    })

    render(<DocumentCollector />)
    await user.click(screen.getByRole('button', { name: 'Digitalizar Documentos' }))
    expect(screen.queryByText('Modo mock')).not.toBeInTheDocument()
    await waitFor(() => {
      expect(fetchSpy).toHaveBeenCalled()
    })
  })
})
