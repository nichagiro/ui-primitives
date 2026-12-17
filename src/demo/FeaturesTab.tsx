import { useState } from 'react'
import { DocumentCollector } from '../components/features/DocumentCollector'
import { BuscarPaciente, type PatientRecord } from '../components/features/BuscarPaciente'

export function FeaturesTab() {
  const [selectedPatient, setSelectedPatient] = useState<PatientRecord | null>(null)

  return (
    <section className="space-y-6">
      <h2 className="text-lg font-semibold text-foreground">Componentes de Lógica Extendida</h2>

      <div className="flex flex-wrap items-center gap-4">
        <DocumentCollector
          medicalRecordId="37579141"
          admissionId="0"
          buttonProps={{ size: 'sm' }}
        />
        <DocumentCollector
          triggerLabel="Adjuntar sin filtros iniciales"
          buttonProps={{ variant: 'soft', colorScheme: 'primary', size: 'sm' }}
        />
        <BuscarPaciente
          buttonProps={{ size: 'sm' }}
          onSelect={setSelectedPatient}
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <BuscarPaciente
          triggerMode="input"
          value={selectedPatient}
          onSelect={setSelectedPatient}
          onClear={() => setSelectedPatient(null)}
          inputProps={{
            label: 'Paciente (modo Input)',
            placeholder: 'Clic o Enter para buscar paciente...',
            isRequired: true,
          }}
        />
      </div>

      {selectedPatient && (
        <pre className="overflow-x-auto rounded-lg border border-border bg-card p-3 text-xs text-foreground">
          {JSON.stringify(selectedPatient, null, 2)}
        </pre>
      )}
    </section>
  )
}
