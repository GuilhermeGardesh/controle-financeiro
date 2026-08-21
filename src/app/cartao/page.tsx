'use client'

import { useState } from 'react'
import { useMesAno } from '@/context/MesAnoContext'
import { useToast } from '@/context/ToastContext'
import { useCartao } from '@/hooks/useCartao'
import { Modal } from '@/components/shared/Modal'
import { ConfirmDialog } from '@/components/shared/ConfirmDialog'
import { CartaoForm } from '@/components/forms/CartaoForm'
import { formatCurrency } from '@/lib/utils'

export default function CartaoPage() {
  const { mes, ano } = useMesAno()
  const { mostrar } = useToast()
  const { compras, loading, error, criar, atualizarValor, excluir, total } = useCartao(mes, ano)
  const [modalAberto, setModalAberto] = useState(false)
  const [idParaExcluir, setIdParaExcluir] = useState<string | null>(null)
  const [editandoId, setEditandoId] = useState<string | null>(null)
  const [valorEditado, setValorEditado] = useState('')

  function iniciarEdicao(id: string, valorAtual: number) {
    setEditandoId(id)
    setValorEditado(valorAtual.toFixed(2).replace('.', ','))
  }

  async function salvarEdicao(id: string) {
    await atualizarValor(id, Number(valorEditado.replace(',', '.')))
    setEditandoId(null)
    mostrar('Valor da parcela atualizado.')
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-end">
        <button
          onClick={() => setModalAberto(true)}
          className="rounded-lg bg-amber-500 px-4 py-2 text-sm font-medium text-white hover:bg-amber-600"
        >
          + Nova Compra
        </button>
      </div>

      {error && <p className="text-sm text-red-400">{error}</p>}

      <div className="overflow-x-auto rounded-xl border border-slate-800">
        <table className="w-full text-sm">
          <thead className="bg-slate-800 text-left text-slate-400">
            <tr>
              <th className="px-4 py-3">Nome</th>
              <th className="px-4 py-3">Tipo</th>
              <th className="px-4 py-3">Parcela</th>
              <th className="px-4 py-3 text-right">Valor</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {loading && (
              <tr>
                <td colSpan={5} className="px-4 py-6 text-center text-slate-500">
                  Carregando...
                </td>
              </tr>
            )}
            {!loading && compras.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-6 text-center text-slate-500">
                  Nenhuma compra ativa neste mês.
                </td>
              </tr>
            )}
            {compras.map((c) => (
              <tr key={c.id} className="text-slate-200">
                <td className="px-4 py-3">{c.nome}</td>
                <td className="px-4 py-3">
                  <span
                    className="rounded-full px-2 py-1 text-xs"
                    style={{
                      backgroundColor: `${c.tipo_gasto?.cor}20`,
                      color: c.tipo_gasto?.cor,
                    }}
                  >
                    {c.tipo_gasto?.nome}
                  </span>
                </td>
                <td className="px-4 py-3 text-slate-400">
                  {c.parcelaAtual} de {c.qtd_parcelas}
                </td>
                <td className="px-4 py-3 text-right">
                  {editandoId === c.id ? (
                    <div className="flex items-center justify-end gap-2">
                      <input
                        autoFocus
                        value={valorEditado}
                        onChange={(e) => setValorEditado(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && salvarEdicao(c.id)}
                        className="w-28 rounded border border-slate-600 bg-slate-900 px-2 py-1 text-right text-sm"
                      />
                      <button
                        onClick={() => salvarEdicao(c.id)}
                        className="text-xs text-green-400 hover:underline"
                      >
                        Salvar
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => iniciarEdicao(c.id, c.valor)}
                      className="font-medium text-amber-400 hover:underline"
                    >
                      {formatCurrency(c.valor)}
                    </button>
                  )}
                </td>
                <td className="px-4 py-3 text-right">
                  <button
                    onClick={() => setIdParaExcluir(c.id)}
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
              <td colSpan={3} className="px-4 py-3 font-medium text-slate-300">
                Total
              </td>
              <td className="px-4 py-3 text-right font-semibold text-amber-400">
                {formatCurrency(total)}
              </td>
              <td></td>
            </tr>
          </tfoot>
        </table>
      </div>

      <Modal aberto={modalAberto} onFechar={() => setModalAberto(false)} titulo="Nova Compra">
        <CartaoForm
          mesAtual={mes}
          anoAtual={ano}
          onSubmit={async (nome, tipoGastoId, valorParcela, qtdParcelas, mesInicio, anoInicio) => {
            await criar(nome, tipoGastoId, valorParcela, qtdParcelas, mesInicio, anoInicio)
            setModalAberto(false)
            mostrar('Compra cadastrada com sucesso.')
          }}
          onCancelar={() => setModalAberto(false)}
        />
      </Modal>

      <ConfirmDialog
        aberto={idParaExcluir !== null}
        titulo="Excluir compra"
        mensagem="Tem certeza que deseja excluir esta compra? Todas as parcelas serão removidas."
        onConfirmar={async () => {
          if (idParaExcluir) {
            await excluir(idParaExcluir)
            mostrar('Compra excluída.')
          }
          setIdParaExcluir(null)
        }}
        onCancelar={() => setIdParaExcluir(null)}
      />
    </div>
  )
}
