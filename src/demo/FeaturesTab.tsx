import { useState } from 'react'
import { DocumentCollector } from '../components/features/DocumentCollector'
import { BuscarPaciente, type PatientRecord } from '../components/features/BuscarPaciente'
import { PendientesAdmision, type PendingItem } from '../components/features/PendientesAdmision'

export function FeaturesTab() {
  const [selectedPatient, setSelectedPatient] = useState<PatientRecord | null>(null)
  const [selectedPendings, setSelectedPendings] = useState<PendingItem[]>([])

  return (
    <section className="space-y-6">
      <h2 className="text-lg font-semibold text-foreground">Componentes de Lógica Extendida</h2>

      <div className="flex flex-wrap items-center gap-4">
        <DocumentCollector
          useMock
          medicalRecordId="37579141"
          admissionId="0"
          buttonProps={{ size: 'sm' }}
        />
        <DocumentCollector
          useMock
          buttonProps={{ children: 'Adjuntar sin filtros iniciales', variant: 'soft', colorScheme: 'primary', size: 'sm' }}
        />
        <BuscarPaciente
          useMock
          buttonProps={{ size: 'sm' }}
          onSelect={setSelectedPatient}
        />
        <PendientesAdmision
          useMock
          patientId={10417614}
          buttonProps={{ size: 'sm' }}
          onSelect={setSelectedPendings}
        />
      </div>

      {selectedPatient && (
        <pre className="overflow-x-auto rounded-lg border border-border bg-card p-3 text-xs text-foreground">
          {JSON.stringify(selectedPatient, null, 2)}
        </pre>
      )}

      {selectedPendings.length > 0 && (
        <pre className="overflow-x-auto rounded-lg border border-border bg-card p-3 text-xs text-foreground">
          {JSON.stringify(selectedPendings, null, 2)}
        </pre>
      )}
    </section>
  )
}
