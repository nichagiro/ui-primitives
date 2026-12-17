import { useId, type ReactNode } from 'react'
import { CloseIcon, SearchIcon } from '../../../lib/Icons'
import { cn } from '../../../lib/cn'
import { FieldWrapper } from '../../form/FieldWrapper'
import { Button, type ButtonProps } from '../../ui/Button'
import type {
  BuscarPacienteInputProps,
  BuscarPacienteTriggerContext,
  BuscarPacienteTriggerMode,
  PatientRecord,
} from './types'

const actionButtonClass =
  'inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:cursor-not-allowed disabled:opacity-50'

type PatientTriggerProps = {
  triggerMode: BuscarPacienteTriggerMode
  triggerLabel: ReactNode
  buttonProps?: Omit<ButtonProps, 'onClick'>
  inputProps?: BuscarPacienteInputProps
  renderTrigger?: (context: BuscarPacienteTriggerContext) => ReactNode
  selectedPatient: PatientRecord | null
  displayValue: string
  isOpen: boolean
  onOpen: () => void
  onClear: () => void
}

export function PatientTrigger({
  triggerMode,
  triggerLabel,
  buttonProps,
  inputProps,
  renderTrigger,
  selectedPatient,
  displayValue,
  isOpen,
  onOpen,
  onClear,
}: PatientTriggerProps) {
  const generatedId = useId()

  if (renderTrigger) {
    return (
      <>
        {renderTrigger({
          open: onOpen,
          clear: onClear,
          selectedPatient,
          displayValue,
          isOpen,
        })}
      </>
    )
  }

  if (triggerMode === 'input') {
    const {
      label = 'Paciente',
      placeholder = 'Seleccionar paciente...',
      error,
      isRequired,
      disabled = false,
      colorScheme = 'primary',
      clearable = true,
      id,
      name,
      className,
    } = inputProps ?? {}

    const inputId = id || generatedId
    const showClear = clearable && Boolean(selectedPatient) && !disabled

    return (
      <FieldWrapper
        label={label}
        error={error}
        colorScheme={colorScheme}
        htmlFor={inputId}
        isRequired={isRequired}
      >
        <div className="flex items-center gap-1.5">
          <input
            id={inputId}
            name={name}
            type="text"
            readOnly
            disabled={disabled}
            value={displayValue}
            placeholder={placeholder}
            aria-haspopup="dialog"
            aria-expanded={isOpen}
            onClick={() => {
              if (!disabled) onOpen()
            }}
            onKeyDown={(e) => {
              if (!disabled && (e.key === 'Enter' || e.key === ' ')) {
                e.preventDefault()
                onOpen()
              }
            }}
            className={cn(
              'w-full cursor-pointer truncate bg-transparent pb-2 text-sm text-foreground outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-60',
              className,
            )}
          />
          <div className="flex shrink-0 items-center gap-0.5 pb-1.5">
            {showClear && (
              <button
                type="button"
                onClick={onClear}
                className={actionButtonClass}
                aria-label="Limpiar paciente"
                title="Limpiar paciente"
              >
                <CloseIcon className="h-4 w-4" />
              </button>
            )}
            <button
              type="button"
              disabled={disabled}
              onClick={onOpen}
              className={actionButtonClass}
              aria-label={`Buscar ${label}`}
              title="Buscar paciente"
            >
              <SearchIcon className="h-4 w-4" />
            </button>
          </div>
        </div>
      </FieldWrapper>
    )
  }

  const {
    children: buttonChildren,
    colorScheme = 'danger',
    type = 'button',
    ...restButtonProps
  } = buttonProps ?? {}

  return (
    <Button
      type={type}
      colorScheme={colorScheme}
      {...restButtonProps}
      onClick={onOpen}
    >
      {buttonChildren ?? triggerLabel}
    </Button>
  )
}
