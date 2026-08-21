'use client'

import { useState } from 'react'
import { Modal } from '@/components/shared/Modal'
import { NOMES_MESES, mesAnterior } from '@/lib/utils'

interface ImportarMesModalProps {
  aberto: boolean
  mesAtual: number
  anoAtual: number
  onFechar: () => void
  onImportar: (mes: number, ano: number) => Promise<number | void>
}

export function ImportarMesModal({ aberto, mesAtual, anoAtual, onFechar, onImportar }: ImportarMesModalProps) {
  const sugerido = mesAnterior(mesAtual, anoAtual)
  const [mes, setMes] = useState(sugerido.mes)
  const [ano, setAno] = useState(sugerido.ano)
  const [enviando, setEnviando] = useState(false)
  const [erro, setErro] = useState<string | null>(null)

  async function handleImportar() {
    setErro(null)
    setEnviando(true)
    try {
      await onImportar(mes, ano)
      onFechar()
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Erro ao importar')
    } finally {
      setEnviando(false)
    }
  }

  return (
    <Modal aberto={aberto} onFechar={onFechar} titulo="Importar por mês">
      <div className="flex flex-col gap-4">
        {erro && <p className="text-sm text-red-400">{erro}</p>}
        <p className="text-sm text-muted">
          Selecione o mês de origem. Todos os itens desse mês serão copiados para o mês atual.
        </p>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="mb-1 block text-sm text-muted">Mês</label>
            <select
              value={mes}
              onChange={(e) => setMes(Number(e.target.value))}
              className="w-full rounded-lg border border-border bg-input px-3 py-2 text-sm text-foreground focus:border-blue-500 focus:outline-none"
            >
              {NOMES_MESES.map((nome, i) => (
                <option key={nome} value={i + 1}>
                  {nome}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-sm text-muted">Ano</label>
            <input
              type="number"
              value={ano}
              onChange={(e) => setAno(Number(e.target.value))}
              className="w-full rounded-lg border border-border bg-input px-3 py-2 text-sm text-foreground focus:border-blue-500 focus:outline-none"
            />
          </div>
        </div>
        <div className="mt-2 flex justify-end gap-3">
          <button
            type="button"
            onClick={onFechar}
            className="rounded-lg border border-border px-4 py-2 text-sm text-foreground hover:bg-surface-muted"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={handleImportar}
            disabled={enviando}
            className="rounded-lg bg-blue-500 px-4 py-2 text-sm font-medium text-white hover:bg-blue-600 disabled:opacity-50"
          >
            {enviando ? 'Importando...' : 'Importar'}
          </button>
        </div>
      </div>
    </Modal>
  )
}
