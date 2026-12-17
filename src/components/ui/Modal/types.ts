import type { ReactNode } from 'react'
import type { ColorScheme } from '../../../types'

export type ModalSize = 'sm' | 'md' | 'lg' | 'xl' | 'full'
export type ModalVariant = 'solid' | 'soft'

export type ModalProps = {
  open: boolean
  onClose: () => void
  title?: string
  children: ReactNode
  footer?: ReactNode
  size?: ModalSize
  colorScheme?: ColorScheme
  variant?: ModalVariant
  persistent?: boolean
  className?: string
}
