'use client'

import { useState, FormEvent } from 'react'
import * as yup from 'yup'
import { TipoGastoSelect } from '@/components/shared/TipoGastoSelect'
import { NOMES_MESES } from '@/lib/utils'
import { cartaoSchema } from '@/lib/validationSchemas'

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

type CamposErro = Partial<
  Record<'nome' | 'tipoGastoId' | 'valorParcela' | 'qtdParcelas' | 'mesInicio' | 'anoInicio', string>
>

export function CartaoForm({ mesAtual, anoAtual, onSubmit, onCancelar }: CartaoFormProps) {
  const [nome, setNome] = useState('')
  const [tipoGastoId, setTipoGastoId] = useState('')
  const [valorParcela, setValorParcela] = useState('')
  const [qtdParcelas, setQtdParcelas] = useState('1')
  const [mesInicio, setMesInicio] = useState(mesAtual)
  const [anoInicio, setAnoInicio] = useState(anoAtual)
  const [enviando, setEnviando] = useState(false)
  const [erros, setErros] = useState<CamposErro>({})
  const [erroGeral, setErroGeral] = useState<string | null>(null)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setErros({})
    setErroGeral(null)
    setEnviando(true)
    try {
      const dados = await cartaoSchema.validate(
        {
          nome,
          tipoGastoId,
          valorParcela: valorParcela.replace(',', '.'),
          qtdParcelas,
          mesInicio,
          anoInicio,
        },
        { abortEarly: false }
      )
      await onSubmit(
        dados.nome,
        dados.tipoGastoId,
        dados.valorParcela,
        dados.qtdParcelas,
        dados.mesInicio,
        dados.anoInicio
      )
    } catch (err) {
      if (err instanceof yup.ValidationError) {
        const novosErros: CamposErro = {}
        err.inner.forEach((e) => {
          if (e.path) novosErros[e.path as keyof CamposErro] = e.message
        })
        setErros(novosErros)
      } else {
        setErroGeral(err instanceof Error ? err.message : 'Erro ao salvar')
      }
    } finally {
      setEnviando(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      {erroGeral && <p className="text-sm text-red-400">{erroGeral}</p>}
      <div>
        <label className="mb-1 block text-sm text-muted">Nome da compra</label>
        <input
          value={nome}
          onChange={(e) => setNome(e.target.value)}
          className="w-full rounded-lg border border-border bg-input px-3 py-2 text-sm text-foreground focus:border-blue-500 focus:outline-none"
        />
        {erros.nome && <p className="mt-1 text-xs text-red-400">{erros.nome}</p>}
      </div>
      <div>
        <label className="mb-1 block text-sm text-muted">Tipo de Gasto</label>
        <TipoGastoSelect value={tipoGastoId} onChange={setTipoGastoId} />
        {erros.tipoGastoId && <p className="mt-1 text-xs text-red-400">{erros.tipoGastoId}</p>}
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-sm text-muted">Valor da parcela (R$)</label>
          <input
            value={valorParcela}
            onChange={(e) => setValorParcela(e.target.value)}
            inputMode="decimal"
            placeholder="0,00"
            className="w-full rounded-lg border border-border bg-input px-3 py-2 text-sm text-foreground focus:border-blue-500 focus:outline-none"
          />
          {erros.valorParcela && <p className="mt-1 text-xs text-red-400">{erros.valorParcela}</p>}
        </div>
        <div>
          <label className="mb-1 block text-sm text-muted">Qtd. parcelas</label>
          <input
            value={qtdParcelas}
            onChange={(e) => setQtdParcelas(e.target.value)}
            type="number"
            min={1}
            className="w-full rounded-lg border border-border bg-input px-3 py-2 text-sm text-foreground focus:border-blue-500 focus:outline-none"
          />
          {erros.qtdParcelas && <p className="mt-1 text-xs text-red-400">{erros.qtdParcelas}</p>}
        </div>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-sm text-muted">Mês de início</label>
          <select
            value={mesInicio}
            onChange={(e) => setMesInicio(Number(e.target.value))}
            className="w-full rounded-lg border border-border bg-input px-3 py-2 text-sm text-foreground focus:border-blue-500 focus:outline-none"
          >
            {NOMES_MESES.map((nomeMes, i) => (
              <option key={nomeMes} value={i + 1}>
                {nomeMes}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-sm text-muted">Ano de início</label>
          <input
            value={anoInicio}
            onChange={(e) => setAnoInicio(Number(e.target.value))}
            type="number"
            className="w-full rounded-lg border border-border bg-input px-3 py-2 text-sm text-foreground focus:border-blue-500 focus:outline-none"
          />
          {erros.anoInicio && <p className="mt-1 text-xs text-red-400">{erros.anoInicio}</p>}
        </div>
      </div>
      <div className="mt-2 flex justify-end gap-3">
        <button
          type="button"
          onClick={onCancelar}
          className="rounded-lg border border-border px-4 py-2 text-sm text-foreground hover:bg-surface-muted"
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
