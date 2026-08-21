'use client'

import { useState, FormEvent } from 'react'
import * as yup from 'yup'
import { TipoEntradaSelect } from '@/components/shared/TipoEntradaSelect'
import { recebimentoSchema } from '@/lib/validationSchemas'

interface RecebimentoFormProps {
  onSubmit: (nome: string, tipoEntradaId: string, valor: number) => Promise<void>
  onCancelar: () => void
}

type CamposErro = Partial<Record<'nome' | 'tipoEntradaId' | 'valor', string>>

export function RecebimentoForm({ onSubmit, onCancelar }: RecebimentoFormProps) {
  const [nome, setNome] = useState('')
  const [tipoEntradaId, setTipoEntradaId] = useState('')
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
      const dados = await recebimentoSchema.validate(
        { nome, tipoEntradaId, valor: valor.replace(',', '.') },
        { abortEarly: false }
      )
      await onSubmit(dados.nome, dados.tipoEntradaId, dados.valor)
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
          className="w-full rounded-lg border border-border bg-input px-3 py-2 text-sm text-foreground focus:border-blue-500 focus:outline-none"
        />
        {erros.nome && <p className="mt-1 text-xs text-red-400">{erros.nome}</p>}
      </div>
      <div>
        <label className="mb-1 block text-sm text-muted">Tipo de Entrada</label>
        <TipoEntradaSelect value={tipoEntradaId} onChange={setTipoEntradaId} />
        {erros.tipoEntradaId && <p className="mt-1 text-xs text-red-400">{erros.tipoEntradaId}</p>}
      </div>
      <div>
        <label className="mb-1 block text-sm text-muted">Valor (R$)</label>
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
          className="rounded-lg bg-green-500 px-4 py-2 text-sm font-medium text-white hover:bg-green-600 disabled:opacity-50"
        >
          {enviando ? 'Salvando...' : 'Salvar'}
        </button>
      </div>
    </form>
  )
}
