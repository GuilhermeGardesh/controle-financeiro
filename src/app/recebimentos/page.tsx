'use client'

import { useState } from 'react'
import { useMesAno } from '@/context/MesAnoContext'
import { useToast } from '@/context/ToastContext'
import { useRecebimentos } from '@/hooks/useRecebimentos'
import { Modal } from '@/components/shared/Modal'
import { ConfirmDialog } from '@/components/shared/ConfirmDialog'
import { RecebimentoForm } from '@/components/forms/RecebimentoForm'
import { formatCurrency } from '@/lib/utils'

export default function RecebimentosPage() {
  const { mes, ano } = useMesAno()
  const { mostrar } = useToast()
  const { recebimentos, loading, error, criar, excluir, total } = useRecebimentos(mes, ano)
  const [modalAberto, setModalAberto] = useState(false)
  const [idParaExcluir, setIdParaExcluir] = useState<string | null>(null)

  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-end">
        <button
          onClick={() => setModalAberto(true)}
          className="rounded-lg bg-green-500 px-4 py-2 text-sm font-medium text-white hover:bg-green-600"
        >
          + Novo Recebimento
        </button>
      </div>

      {error && <p className="text-sm text-red-400">{error}</p>}

      <div className="overflow-hidden rounded-xl border border-slate-800">
        <table className="w-full text-sm">
          <thead className="bg-slate-800 text-left text-slate-400">
            <tr>
              <th className="px-4 py-3">Nome</th>
              <th className="px-4 py-3">Tipo de Entrada</th>
              <th className="px-4 py-3 text-right">Valor</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {loading && (
              <tr>
                <td colSpan={4} className="px-4 py-6 text-center text-slate-500">
                  Carregando...
                </td>
              </tr>
            )}
            {!loading && recebimentos.length === 0 && (
              <tr>
                <td colSpan={4} className="px-4 py-6 text-center text-slate-500">
                  Nenhum recebimento neste mês.
                </td>
              </tr>
            )}
            {recebimentos.map((r) => (
              <tr key={r.id} className="text-slate-200">
                <td className="px-4 py-3">{r.nome}</td>
                <td className="px-4 py-3 text-slate-400">{r.tipo_entrada}</td>
                <td className="px-4 py-3 text-right font-medium text-green-400">
                  {formatCurrency(r.valor)}
                </td>
                <td className="px-4 py-3 text-right">
                  <button
                    onClick={() => setIdParaExcluir(r.id)}
                    className="text-slate-500 hover:text-red-400"
                  >
                    Excluir
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot className="bg-slate-800/50">
            <tr>
              <td colSpan={2} className="px-4 py-3 font-medium text-slate-300">
                Total
              </td>
              <td className="px-4 py-3 text-right font-semibold text-green-400">
                {formatCurrency(total)}
              </td>
              <td></td>
            </tr>
          </tfoot>
        </table>
      </div>

      <Modal aberto={modalAberto} onFechar={() => setModalAberto(false)} titulo="Novo Recebimento">
        <RecebimentoForm
          onSubmit={async (nome, tipoEntrada, valor) => {
            await criar(nome, tipoEntrada, valor)
            setModalAberto(false)
            mostrar('Recebimento adicionado com sucesso.')
          }}
          onCancelar={() => setModalAberto(false)}
        />
      </Modal>

      <ConfirmDialog
        aberto={idParaExcluir !== null}
        titulo="Excluir recebimento"
        mensagem="Tem certeza que deseja excluir este recebimento? Essa ação não pode ser desfeita."
        onConfirmar={async () => {
          if (idParaExcluir) {
            await excluir(idParaExcluir)
            mostrar('Recebimento excluído.')
          }
          setIdParaExcluir(null)
        }}
        onCancelar={() => setIdParaExcluir(null)}
      />
    </div>
  )
}
