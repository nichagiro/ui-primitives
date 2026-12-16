import { useMemo, useState } from 'react'
import { Button } from '../components/ui/Button'
import { Check } from '../components/form/Check'
import { FileUpload } from '../components/form/FileUpload'
import { Input } from '../components/form/Input'
import { RadioGroup } from '../components/form/RadioGroup'
import { Select, type SelectOption, type OptionValue } from '../components/form/Select'
import { TextArea } from '../components/form/TextArea'
import { paises } from './mockData'
import type { UseFormRegister, UseFormHandleSubmit, UseFormReset, FormState } from 'react-hook-form'

export type FormValues = {
  nombre: string
  pais: string | number
  paises: (string | number)[]
  comentarios: string
  terms: boolean
  notificaciones: boolean
  gender: string
  fecha: string
  hora: string
  archivos: File[]
}

type FormTabProps = {
  register: UseFormRegister<FormValues>
  handleSubmit: UseFormHandleSubmit<FormValues>
  reset: UseFormReset<FormValues>
  errors: FormState<FormValues>['errors']
}

const RECORD_COUNTS = [5000, 10000, 25000] as const

export function FormTab({ register, handleSubmit, reset, errors }: FormTabProps) {
  const [recordCount, setRecordCount] = useState<number>(5000)
  const [singleLarge, setSingleLarge] = useState<OptionValue | undefined>()
  const [multiLarge, setMultiLarge] = useState<OptionValue[]>([])

  const largeOptions = useMemo<SelectOption[]>(
    () =>
      Array.from({ length: recordCount }, (_, i) => ({
        value: `reg-${i + 1}`,
        label: `Registro #${String(i + 1).padStart(5, '0')} — Paciente ejemplo ${i + 1}`,
      })),
    [recordCount],
  )

  return (
    <section>
      <h2 className="mb-4 text-lg font-semibold text-foreground">Formulario</h2>
      <form onSubmit={handleSubmit((data) => console.log(data))} className="flex w-full flex-col gap-6">
        <Input label="Nombre" placeholder="Tu nombre" {...register('nombre')} isRequired />
        <Select
          isRequired
          placeholder="Seleccioná un país"
          label="País"
          searchable
          error={errors.pais?.message as string | undefined}
          {...register('pais', { required: 'Seleccioná un país' })}
        >
          {paises.map((p) => <option key={p.value} value={p.value}>{p.value}-{p.label}</option>)}
        </Select>

        <Select
          placeholder="Elegí países"
          label="Países (multiple)"
          multiple
          searchable
          selectAll
          error={errors.paises?.message as string | undefined}
          {...register('paises', { required: 'Seleccioná un país' })}
        >
          {paises.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
        </Select>

        <Input type="date" label="Fecha" {...register('fecha')} isRequired />
        <Input type="time" label="Hora" {...register('hora')} />

        <FileUpload isRequired label="Adjuntar archivos" multiple accept=".pdf,.jpg,.png,.csv" maxSize={5 * 1024 * 1024} {...register('archivos')} />

        <TextArea isRequired label="Comentarios" placeholder="Escribí algo..." {...register('comentarios')} />

        <RadioGroup
          orientation='horizontal'
          isRequired
          label="Género"
          options={[
            { label: 'Masculino', value: 'm' },
            { label: 'Femenino', value: 'f' },
          ]}
          error={errors.gender?.message}
          {...register('gender', { required: 'Seleccioná un género' })}
        />

        <Check isRequired label="Acepto términos y condiciones" error={errors.terms?.message} {...register('terms', { required: 'Debes aceptar los términos' })} />
        <Check label="Recibir notificaciones" variant="switch" {...register('notificaciones')} />

        <div className="flex gap-2">
          <Button type="submit">Enviar</Button>
          <Button type="button" variant="soft" colorScheme="warning" onClick={() => reset()}>
            Resetear
          </Button>
        </div>
      </form>

      <div className="mt-10 space-y-6 border-t border-border pt-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold text-foreground">
              Select con muchos registros (virtualizado)
            </h3>
            <p className="text-sm text-muted-foreground">
              Prueba scroll, búsqueda y &ldquo;Seleccionar todos&rdquo; usando la prop <code>options</code>.
            </p>
          </div>
          <div className="flex gap-2">
            {RECORD_COUNTS.map((count) => (
              <Button
                key={count}
                type="button"
                size="sm"
                variant={recordCount === count ? 'solid' : 'soft'}
                onClick={() => {
                  setRecordCount(count)
                  setSingleLarge(undefined)
                  setMultiLarge([])
                }}
              >
                {count.toLocaleString()}
              </Button>
            ))}
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <div className="space-y-2">
            <Select
              key={`single-${recordCount}`}
              label={`Simple (${recordCount.toLocaleString()} opciones)`}
              placeholder="Buscar registro..."
              options={largeOptions}
              searchable
              value={singleLarge}
              onChange={(e) => setSingleLarge(e.target.value)}
            />
            <p className="text-xs text-muted-foreground">
              Seleccionado: <span className="font-medium text-foreground">{singleLarge || 'ninguno'}</span>
            </p>
          </div>

          <div className="space-y-2">
            <Select
              key={`multi-${recordCount}`}
              label={`Múltiple + Seleccionar todos (${recordCount.toLocaleString()} opciones)`}
              placeholder="Buscar y seleccionar..."
              options={largeOptions}
              multiple
              searchable
              selectAll
              value={multiLarge}
              onChange={(e) => setMultiLarge(e.target.value as unknown as OptionValue[])}
            />
            <p className="text-xs text-muted-foreground">
              Seleccionados: <span className="font-medium text-foreground">{multiLarge.length.toLocaleString()}</span> / {recordCount.toLocaleString()}
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
