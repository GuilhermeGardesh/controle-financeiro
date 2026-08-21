'use client'

import { useState, FormEvent } from 'react'

interface RecebimentoFormProps {
  onSubmit: (nome: string, tipoEntrada: string, valor: number) => Promise<void>
  onCancelar: () => void
}

export function RecebimentoForm({ onSubmit, onCancelar }: RecebimentoFormProps) {
  const [nome, setNome] = useState('')
  const [tipoEntrada, setTipoEntrada] = useState('')
  const [valor, setValor] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [erro, setErro] = useState<string | null>(null)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setErro(null)
    setEnviando(true)
    try {
      await onSubmit(nome, tipoEntrada, Number(valor.replace(',', '.')))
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
          className="w-full rounded-lg border border-slate-600 bg-slate-900 px-3 py-2 text-sm text-slate-100 focus:border-blue-500 focus:outline-none"
        />
      </div>
      <div>
        <label className="mb-1 block text-sm text-slate-400">Tipo de Entrada</label>
        <input
          value={tipoEntrada}
          onChange={(e) => setTipoEntrada(e.target.value)}
          required
          placeholder="Ex: Salário, Freelance..."
          className="w-full rounded-lg border border-slate-600 bg-slate-900 px-3 py-2 text-sm text-slate-100 focus:border-blue-500 focus:outline-none"
        />
      </div>
      <div>
        <label className="mb-1 block text-sm text-slate-400">Valor (R$)</label>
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
          className="rounded-lg bg-green-500 px-4 py-2 text-sm font-medium text-white hover:bg-green-600 disabled:opacity-50"
        >
          {enviando ? 'Salvando...' : 'Salvar'}
        </button>
      </div>
    </form>
  )
}
