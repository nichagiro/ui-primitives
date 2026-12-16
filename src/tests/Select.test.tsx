import { render, screen, fireEvent } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect, vi } from 'vitest'
import { Select, type SelectOption } from '../components/form/Select'

const paises = [
  { value: 'ar', label: 'Argentina' },
  { value: 'br', label: 'Brasil' },
  { value: 'cl', label: 'Chile' },
]

const largeOptions: SelectOption[] = Array.from({ length: 5000 }, (_, i) => ({
  value: `opt-${i + 1}`,
  label: `Opción ${i + 1}`,
}))

function TestSelect(props: Record<string, unknown>) {
  return (
    <Select label="País" placeholder="Seleccioná..." {...props}>
      {paises.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
    </Select>
  )
}

describe('Select', () => {
  it('renders label', () => {
    render(<TestSelect />)
    expect(screen.getByText('País')).toBeInTheDocument()
  })

  it('renders placeholder', () => {
    render(<TestSelect />)
    expect(screen.getByText('Seleccioná...')).toBeInTheDocument()
  })

  it('shows error message', () => {
    render(<TestSelect error="Campo requerido" />)
    expect(screen.getByRole('alert')).toHaveTextContent('Campo requerido')
  })

  it('opens dropdown on click', async () => {
    const user = userEvent.setup()
    render(<TestSelect />)
    await user.click(screen.getByRole('combobox'))
    expect(screen.getByRole('listbox')).toBeInTheDocument()
    expect(screen.getByText('Argentina')).toBeInTheDocument()
  })

  it('closes dropdown on click outside', async () => {
    const user = userEvent.setup()
    render(<TestSelect />)
    await user.click(screen.getByRole('combobox'))
    expect(screen.getByRole('listbox')).toBeInTheDocument()
    await user.click(document.body)
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
  })

  it('selects an option on click', async () => {
    const user = userEvent.setup()
    render(<TestSelect />)
    await user.click(screen.getByRole('combobox'))
    await user.click(screen.getByText('Chile'))
    expect(screen.getByText('Chile')).toBeInTheDocument()
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
  })

  it('respects disabled prop', async () => {
    const user = userEvent.setup()
    render(<TestSelect disabled />)
    expect(screen.getByRole('combobox')).toBeDisabled()
    await user.click(screen.getByRole('combobox'))
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
  })

  it('displays composite JSX option text without comma artifacts', async () => {
    const user = userEvent.setup()
    const code = '01'
    const name = 'Nicolas'
    render(
      <Select label="Usuario" placeholder="Seleccioná..." searchable>
        <option value="01">{code}-{name}</option>
        <option value="02"><span>02</span>-<span>Ana</span></option>
      </Select>
    )

    await user.click(screen.getByRole('combobox'))
    await user.type(screen.getByLabelText('Buscar'), '01-Nicolas')
    const option = screen.getByRole('option', { name: '01-Nicolas' })
    await user.click(option)

    expect(screen.getByRole('combobox')).toHaveTextContent('01-Nicolas')
    expect(screen.getByRole('combobox')).not.toHaveTextContent('01,-,Nicolas')
  })

  it('supports options prop as alternative to option children', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(<Select label="País" placeholder="Seleccioná..." options={paises} onChange={onChange} />)

    await user.click(screen.getByRole('combobox'))
    await user.click(screen.getByRole('option', { name: 'Brasil' }))

    expect(screen.getByRole('combobox')).toHaveTextContent('Brasil')
    expect(onChange).toHaveBeenCalledTimes(1)
  })

  it('virtualizes 5000+ options and updates visible window on scroll', async () => {
    const user = userEvent.setup()
    render(<Select label="Registros" placeholder="Elegí..." options={largeOptions} />)

    await user.click(screen.getByRole('combobox'))
    const listbox = screen.getByRole('listbox')
    const renderedOptions = screen.getAllByRole('option')

    expect(renderedOptions.length).toBeGreaterThan(0)
    expect(renderedOptions.length).toBeLessThan(50)
    expect(screen.getByText('Opción 1')).toBeInTheDocument()
    expect(screen.queryByText('Opción 2501')).not.toBeInTheDocument()

    const scrollContainer = listbox.firstElementChild as HTMLElement
    scrollContainer.scrollTop = 36 * 2500
    fireEvent.scroll(scrollContainer)

    expect(screen.getByText('Opción 2501')).toBeInTheDocument()
    expect(screen.queryByText('Opción 1')).not.toBeInTheDocument()

    await user.click(screen.getByText('Opción 2501'))
    expect(screen.getByRole('combobox')).toHaveTextContent('Opción 2501')
  })

  it('filters across 5000 options via search', async () => {
    const user = userEvent.setup()
    render(<Select label="Registros" placeholder="Buscar..." options={largeOptions} searchable />)

    await user.click(screen.getByRole('combobox'))
    await user.type(screen.getByLabelText('Buscar'), 'Opción 4999')

    const match = screen.getByRole('option', { name: 'Opción 4999' })
    await user.click(match)
    expect(screen.getByRole('combobox')).toHaveTextContent('Opción 4999')
  })

  it('handles multiple and selectAll efficiently with 5000 options', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(
      <Select
        label="Registros"
        placeholder="Elegí..."
        options={largeOptions}
        multiple
        selectAll
        searchable
        onChange={onChange}
      />,
    )

    await user.click(screen.getByRole('combobox'))
    await user.click(screen.getByRole('option', { name: /Seleccionar todos/i }))

    expect(onChange).toHaveBeenCalledTimes(1)
    expect(onChange.mock.calls[0][0].target.value).toHaveLength(5000)
    expect(screen.getByRole('combobox')).toHaveTextContent('+4997 más')

    await user.click(screen.getByRole('option', { name: /Seleccionar todos/i }))
    expect(onChange).toHaveBeenCalledTimes(2)
    expect(onChange.mock.calls[1][0].target.value).toHaveLength(0)
  })
})
