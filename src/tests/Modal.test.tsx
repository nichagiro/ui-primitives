import { render, screen } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import { Modal } from '../components/ui/Modal'

describe('Modal', () => {
  it('renders nothing when closed', () => {
    render(
      <Modal open={false} onClose={vi.fn()}>
        Content
      </Modal>,
    )
    expect(screen.queryByText('Content')).not.toBeInTheDocument()
  })

  it('renders content when open', () => {
    render(
      <Modal open={true} onClose={vi.fn()}>
        Content
      </Modal>,
    )
    expect(screen.getByText('Content')).toBeInTheDocument()
  })

  it('renders title', () => {
    render(
      <Modal open={true} onClose={vi.fn()} title="My Title">
        Content
      </Modal>,
    )
    expect(screen.getByText('My Title')).toBeInTheDocument()
  })

  it('renders footer', () => {
    render(
      <Modal open={true} onClose={vi.fn()} footer={<button>Save</button>}>
        Content
      </Modal>,
    )
    expect(screen.getByRole('button', { name: 'Save' })).toBeInTheDocument()
  })

  it('calls onClose on backdrop click', () => {
    const onClose = vi.fn()
    render(
      <Modal open={true} onClose={onClose}>
        Content
      </Modal>,
    )
    screen.getByRole('dialog').click()
    expect(onClose).toHaveBeenCalledOnce()
  })

  it('does not call onClose on content click', () => {
    const onClose = vi.fn()
    render(
      <Modal open={true} onClose={onClose}>
        <span>Content</span>
      </Modal>,
    )
    screen.getByText('Content').click()
    expect(onClose).not.toHaveBeenCalled()
  })

  it('calls onClose on ESC when not persistent', () => {
    const onClose = vi.fn()
    render(
      <Modal open={true} onClose={onClose}>
        Content
      </Modal>,
    )
    const dialog = screen.getByRole('dialog')
    dialog.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    expect(onClose).toHaveBeenCalledOnce()
  })

  it('does not call onClose on ESC when persistent', () => {
    const onClose = vi.fn()
    render(
      <Modal open={true} onClose={onClose} persistent>
        Content
      </Modal>,
    )
    const dialog = screen.getByRole('dialog')
    dialog.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    expect(onClose).not.toHaveBeenCalled()
  })

  it('does not call onClose on backdrop click when persistent', () => {
    const onClose = vi.fn()
    render(
      <Modal open={true} onClose={onClose} persistent>
        Content
      </Modal>,
    )
    screen.getByRole('dialog').click()
    expect(onClose).not.toHaveBeenCalled()
  })

  it('renders neutral header by default without colorScheme', () => {
    render(
      <Modal open={true} onClose={vi.fn()} title="My Title">
        Content
      </Modal>,
    )
    const header = screen.getByText('My Title').parentElement!
    expect(header.className).toContain('border-border')
    expect(header.className).toContain('text-foreground')
    expect(screen.getByRole('button', { name: 'Cerrar' }).className).toContain('text-muted-foreground')
  })

  it('applies primary solid header when colorScheme is primary', () => {
    render(
      <Modal open={true} onClose={vi.fn()} title="My Title" colorScheme="primary">
        Content
      </Modal>,
    )
    const header = screen.getByText('My Title').parentElement!
    expect(header.className).toContain('bg-primary')
    expect(header.className).toContain('text-primary-foreground')
    expect(screen.getByRole('button', { name: 'Cerrar' }).className).toContain('text-current')
  })

  it('applies danger solid header when colorScheme is danger', () => {
    render(
      <Modal open={true} onClose={vi.fn()} title="Delete" colorScheme="danger">
        Content
      </Modal>,
    )
    const header = screen.getByText('Delete').parentElement!
    expect(header.className).toContain('bg-danger')
    expect(header.className).toContain('text-danger-foreground')
  })

  it('applies soft header when variant is soft', () => {
    render(
      <Modal open={true} onClose={vi.fn()} title="Soft Title" colorScheme="primary" variant="soft">
        Content
      </Modal>,
    )
    const header = screen.getByText('Soft Title').parentElement!
    expect(header.className).toContain('bg-primary/10')
    expect(header.className).toContain('text-primary')
    expect(header.className).toContain('border-border')
  })

  it('uses secondary-foreground text on secondary soft header', () => {
    render(
      <Modal open={true} onClose={vi.fn()} title="Secondary Soft" colorScheme="secondary" variant="soft">
        Content
      </Modal>,
    )
    const header = screen.getByText('Secondary Soft').parentElement!
    expect(header.className).toContain('bg-secondary/20')
    expect(header.className).toContain('text-secondary-foreground')
  })

  it('keeps neutral dialog border regardless of colorScheme', () => {
    render(
      <Modal open={true} onClose={vi.fn()} title="Colored" colorScheme="success">
        Content
      </Modal>,
    )
    expect(screen.getByRole('dialog').className).toContain('border-border')
  })
})
