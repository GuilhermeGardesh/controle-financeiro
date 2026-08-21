'use client'

import { useTiposEntrada } from '@/hooks/useTiposEntrada'

interface TipoEntradaSelectProps {
  value: string
  onChange: (id: string) => void
  required?: boolean
}

export function TipoEntradaSelect({ value, onChange, required }: TipoEntradaSelectProps) {
  const { tipos, loading } = useTiposEntrada()
  const ativos = tipos.filter((t) => t.ativo)

  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      required={required}
      disabled={loading}
      className="w-full rounded-lg border border-border bg-input px-3 py-2 text-sm text-foreground focus:border-blue-500 focus:outline-none"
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
