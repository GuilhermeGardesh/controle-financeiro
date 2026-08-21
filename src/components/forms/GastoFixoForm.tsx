'use client'

import { useState, FormEvent } from 'react'
import { TipoGastoSelect } from '@/components/shared/TipoGastoSelect'

interface GastoFixoFormProps {
  onSubmit: (nome: string, tipoGastoId: string, valorInicial: number) => Promise<void>
  onCancelar: () => void
}

export function GastoFixoForm({ onSubmit, onCancelar }: GastoFixoFormProps) {
  const [nome, setNome] = useState('')
  const [tipoGastoId, setTipoGastoId] = useState('')
  const [valor, setValor] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [erro, setErro] = useState<string | null>(null)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setErro(null)
    setEnviando(true)
    try {
      await onSubmit(nome, tipoGastoId, Number(valor.replace(',', '.')))
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Erro ao salvar')
    } finally {
      setEnviando(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      {erro && <p className="text-sm text-red-400">{erro}</p>}
      <div>
        <label className="mb-1 block text-sm text-slate-400">Nome</label>
        <input
          value={nome}
          onChange={(e) => setNome(e.target.value)}
          required
          placeholder="Ex: Água, Luz, Internet..."
          className="w-full rounded-lg border border-slate-600 bg-slate-900 px-3 py-2 text-sm text-slate-100 focus:border-blue-500 focus:outline-none"
        />
      </div>
      <div>
        <label className="mb-1 block text-sm text-slate-400">Tipo de Gasto</label>
        <TipoGastoSelect value={tipoGastoId} onChange={setTipoGastoId} required />
      </div>
      <div>
        <label className="mb-1 block text-sm text-slate-400">Valor inicial (R$)</label>
        <input
          value={valor}
          onChange={(e) => setValor(e.target.value)}
          required
          inputMode="decimal"
          placeholder="0,00"
          className="w-full rounded-lg border border-slate-600 bg-slate-900 px-3 py-2 text-sm text-slate-100 focus:border-blue-500 focus:outline-none"
        />
      </div>
      <div className="mt-2 flex justify-end gap-3">
        <button
          type="button"
          onClick={onCancelar}
          className="rounded-lg border border-slate-600 px-4 py-2 text-sm text-slate-200 hover:bg-slate-700"
        >
          Cancelar
        </button>
        <button
          type="submit"
          disabled={enviando}
          className="rounded-lg bg-purple-500 px-4 py-2 text-sm font-medium text-white hover:bg-purple-600 disabled:opacity-50"
        >
          {enviando ? 'Salvando...' : 'Salvar'}
        </button>
      </div>
    </form>
  )
}
