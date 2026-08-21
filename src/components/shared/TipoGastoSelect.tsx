'use client'

import { useTiposGasto } from '@/hooks/useTiposGasto'

interface TipoGastoSelectProps {
  value: string
  onChange: (id: string) => void
  required?: boolean
}

export function TipoGastoSelect({ value, onChange, required }: TipoGastoSelectProps) {
  const { tipos, loading } = useTiposGasto()
  const ativos = tipos.filter((t) => t.ativo)

  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      required={required}
      disabled={loading}
      className="w-full rounded-lg border border-slate-600 bg-slate-900 px-3 py-2 text-sm text-slate-100 focus:border-blue-500 focus:outline-none"
    >
      <option value="" disabled>
        {loading ? 'Carregando...' : 'Selecione um tipo'}
      </option>
      {ativos.map((tipo) => (
        <option key={tipo.id} value={tipo.id}>
          {tipo.nome}
        </option>
      ))}
    </select>
  )
}
