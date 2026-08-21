'use client'

import { useState, FormEvent } from 'react'
import { TipoGastoSelect } from '@/components/shared/TipoGastoSelect'
import { NOMES_MESES } from '@/lib/utils'

interface CartaoFormProps {
  mesAtual: number
  anoAtual: number
  onSubmit: (
    nome: string,
    tipoGastoId: string,
    valorParcela: number,
    qtdParcelas: number,
    mesInicio: number,
    anoInicio: number
  ) => Promise<void>
  onCancelar: () => void
}

export function CartaoForm({ mesAtual, anoAtual, onSubmit, onCancelar }: CartaoFormProps) {
  const [nome, setNome] = useState('')
  const [tipoGastoId, setTipoGastoId] = useState('')
  const [valorParcela, setValorParcela] = useState('')
  const [qtdParcelas, setQtdParcelas] = useState('1')
  const [mesInicio, setMesInicio] = useState(mesAtual)
  const [anoInicio, setAnoInicio] = useState(anoAtual)
  const [enviando, setEnviando] = useState(false)
  const [erro, setErro] = useState<string | null>(null)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setErro(null)
    setEnviando(true)
    try {
      await onSubmit(
        nome,
        tipoGastoId,
        Number(valorParcela.replace(',', '.')),
        Number(qtdParcelas),
        mesInicio,
        anoInicio
      )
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
        <label className="mb-1 block text-sm text-slate-400">Nome da compra</label>
        <input
          value={nome}
          onChange={(e) => setNome(e.target.value)}
          required
          className="w-full rounded-lg border border-slate-600 bg-slate-900 px-3 py-2 text-sm text-slate-100 focus:border-blue-500 focus:outline-none"
        />
      </div>
      <div>
        <label className="mb-1 block text-sm text-slate-400">Tipo de Gasto</label>
        <TipoGastoSelect value={tipoGastoId} onChange={setTipoGastoId} required />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-sm text-slate-400">Valor da parcela (R$)</label>
          <input
            value={valorParcela}
            onChange={(e) => setValorParcela(e.target.value)}
            required
            inputMode="decimal"
            placeholder="0,00"
            className="w-full rounded-lg border border-slate-600 bg-slate-900 px-3 py-2 text-sm text-slate-100 focus:border-blue-500 focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1 block text-sm text-slate-400">Qtd. parcelas</label>
          <input
            value={qtdParcelas}
            onChange={(e) => setQtdParcelas(e.target.value)}
            required
            type="number"
            min={1}
            className="w-full rounded-lg border border-slate-600 bg-slate-900 px-3 py-2 text-sm text-slate-100 focus:border-blue-500 focus:outline-none"
          />
        </div>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-sm text-slate-400">Mês de início</label>
          <select
            value={mesInicio}
            onChange={(e) => setMesInicio(Number(e.target.value))}
            className="w-full rounded-lg border border-slate-600 bg-slate-900 px-3 py-2 text-sm text-slate-100 focus:border-blue-500 focus:outline-none"
          >
            {NOMES_MESES.map((nomeMes, i) => (
              <option key={nomeMes} value={i + 1}>
                {nomeMes}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-sm text-slate-400">Ano de início</label>
          <input
            value={anoInicio}
            onChange={(e) => setAnoInicio(Number(e.target.value))}
            required
            type="number"
            className="w-full rounded-lg border border-slate-600 bg-slate-900 px-3 py-2 text-sm text-slate-100 focus:border-blue-500 focus:outline-none"
          />
        </div>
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
          className="rounded-lg bg-amber-500 px-4 py-2 text-sm font-medium text-white hover:bg-amber-600 disabled:opacity-50"
        >
          {enviando ? 'Salvando...' : 'Salvar'}
        </button>
      </div>
    </form>
  )
}
