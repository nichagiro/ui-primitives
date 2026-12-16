import type { SelectHTMLAttributes, Ref, ReactNode } from 'react'
import type { FormFieldProps } from '../FieldWrapper/types'

export type OptionValue = string | number

export type SelectOption = {
  value: OptionValue
  label: ReactNode
  searchText?: string
}

export type NormalizedOption = {
  value: OptionValue
  key: string
  label: ReactNode
  text: string
  searchText: string
}

export type SelectProps = Omit<SelectHTMLAttributes<HTMLSelectElement>, 'value'> & FormFieldProps & {
  ref?: Ref<HTMLSelectElement>
  options?: SelectOption[]
  placeholder?: string
  multiple?: boolean
  selectAll?: boolean
  searchable?: boolean
  loading?: boolean
  defaultValue?: OptionValue | OptionValue[]
  value?: OptionValue | OptionValue[]
}