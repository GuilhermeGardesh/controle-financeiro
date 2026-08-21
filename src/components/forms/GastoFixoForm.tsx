'use client'

import { useState, FormEvent } from 'react'
import * as yup from 'yup'
import { TipoGastoSelect } from '@/components/shared/TipoGastoSelect'
import { gastoFixoSchema } from '@/lib/validationSchemas'

interface GastoFixoFormProps {
  onSubmit: (nome: string, tipoGastoId: string, valorInicial: number) => Promise<void>
  onCancelar: () => void
}

type CamposErro = Partial<Record<'nome' | 'tipoGastoId' | 'valor', string>>

export function GastoFixoForm({ onSubmit, onCancelar }: GastoFixoFormProps) {
  const [nome, setNome] = useState('')
  const [tipoGastoId, setTipoGastoId] = useState('')
  const [valor, setValor] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [erros, setErros] = useState<CamposErro>({})
  const [erroGeral, setErroGeral] = useState<string | null>(null)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setErros({})
    setErroGeral(null)
    setEnviando(true)
    try {
      const dados = await gastoFixoSchema.validate(
        { nome, tipoGastoId, valor: valor.replace(',', '.') },
        { abortEarly: false }
      )
      await onSubmit(dados.nome, dados.tipoGastoId, dados.valor)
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
        <label className="mb-1 block text-sm text-muted">Nome</label>
        <input
          value={nome}
          onChange={(e) => setNome(e.target.value)}
          placeholder="Ex: Água, Luz, Internet..."
          className="w-full rounded-lg border border-border bg-input px-3 py-2 text-sm text-foreground focus:border-blue-500 focus:outline-none"
        />
        {erros.nome && <p className="mt-1 text-xs text-red-400">{erros.nome}</p>}
      </div>
      <div>
        <label className="mb-1 block text-sm text-muted">Tipo de Gasto</label>
        <TipoGastoSelect value={tipoGastoId} onChange={setTipoGastoId} />
        {erros.tipoGastoId && <p className="mt-1 text-xs text-red-400">{erros.tipoGastoId}</p>}
      </div>
      <div>
        <label className="mb-1 block text-sm text-muted">Valor inicial (R$)</label>
        <input
          value={valor}
          onChange={(e) => setValor(e.target.value)}
          inputMode="decimal"
          placeholder="0,00"
          className="w-full rounded-lg border border-border bg-input px-3 py-2 text-sm text-foreground focus:border-blue-500 focus:outline-none"
        />
        {erros.valor && <p className="mt-1 text-xs text-red-400">{erros.valor}</p>}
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
          className="rounded-lg bg-purple-500 px-4 py-2 text-sm font-medium text-white hover:bg-purple-600 disabled:opacity-50"
        >
          {enviando ? 'Salvando...' : 'Salvar'}
        </button>
      </div>
    </form>
  )
}
