import { cn } from '../../../lib/cn'
import type { ColorScheme } from '../../../types'
import type { ModalSize, ModalVariant } from './types'

const sizeStyles: Record<ModalSize, string> = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-lg',
  xl: 'max-w-xl',
  full: 'max-w-[calc(100vw-2rem)]',
}

const headerSolidStyles: Record<ColorScheme, string> = {
  primary: 'bg-primary text-primary-foreground',
  secondary: 'bg-secondary text-secondary-foreground',
  success: 'bg-success text-success-foreground',
  warning: 'bg-warning text-warning-foreground',
  danger: 'bg-danger text-danger-foreground',
  info: 'bg-info text-info-foreground',
}

const headerSoftStyles: Record<ColorScheme, string> = {
  primary: 'bg-primary/10 text-primary',
  secondary: 'bg-secondary/20 text-secondary-foreground',
  success: 'bg-success/10 text-success',
  warning: 'bg-warning/10 text-warning',
  danger: 'bg-danger/10 text-danger',
  info: 'bg-info/10 text-info',
}

const modalBaseClass = 'flex fixed m-auto inset-0 max-h-[85vh] w-full flex-col overflow-hidden rounded-xl border border-border bg-card shadow-2xl'
const modalBackdropClass = 'p-0 backdrop:bg-overlay/50 backdrop:backdrop-blur-sm'
const headerBaseClass = 'flex shrink-0 items-center justify-between px-6 py-4'
const closeButtonBaseClass = 'rounded-lg p-1.5 transition-colors'

export function modalClass(size: ModalSize, className?: string) {
  return cn(modalBaseClass, modalBackdropClass, sizeStyles[size], className)
}

export function modalHeaderClass(colorScheme?: ColorScheme, variant: ModalVariant = 'solid') {
  if (!colorScheme) return cn(headerBaseClass, 'border-b border-border text-foreground')
  if (variant === 'soft') return cn(headerBaseClass, 'border-b border-border', headerSoftStyles[colorScheme])
  return cn(headerBaseClass, headerSolidStyles[colorScheme])
}

export function modalCloseButtonClass(colorScheme?: ColorScheme) {
  if (!colorScheme) return cn(closeButtonBaseClass, 'text-muted-foreground hover:bg-muted hover:text-foreground')
  return cn(closeButtonBaseClass, 'text-current opacity-80 hover:opacity-100 hover:bg-current/15')
}

export const modalTitleClass = 'text-base font-semibold'
export const modalBodyClass = 'overflow-y-auto px-6 py-4 text-sm leading-relaxed text-foreground'
export const modalFooterClass = 'flex shrink-0 items-center justify-end gap-3 px-6 pb-4 pt-0'

const STYLE_ID = 'rhf-modal-styles'

export function injectStyles() {
  if (document.getElementById(STYLE_ID)) return
  const style = document.createElement('style')
  style.id = STYLE_ID
  style.textContent = `
    dialog[open] { animation: rhf-scaleIn 200ms ease-out; }
    dialog::backdrop {
      background: rgba(0 0 0 / 0.5);
      backdrop-filter: blur(4px);
      animation: rhf-fadeIn 150ms ease-out;
    }
    @keyframes rhf-fadeIn { from { opacity: 0 } to { opacity: 1 } }
    @keyframes rhf-scaleIn { from { opacity: 0; transform: scale(0.95) } to { opacity: 1; transform: scale(1) } }
  `
  document.head.appendChild(style)
}
