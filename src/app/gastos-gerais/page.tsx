'use client'

import { useState } from 'react'
import { useMesAno } from '@/context/MesAnoContext'
import { useToast } from '@/context/ToastContext'
import { useGastosGerais } from '@/hooks/useGastosGerais'
import { Modal } from '@/components/shared/Modal'
import { ConfirmDialog } from '@/components/shared/ConfirmDialog'
import { GastoGeralForm } from '@/components/forms/GastoGeralForm'
import { formatCurrency } from '@/lib/utils'

export default function GastosGeraisPage() {
  const { mes, ano } = useMesAno()
  const { mostrar } = useToast()
  const { gastos, loading, error, criar, excluir, total } = useGastosGerais(mes, ano)
  const [modalAberto, setModalAberto] = useState(false)
  const [idParaExcluir, setIdParaExcluir] = useState<string | null>(null)

  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-end">
        <button
          onClick={() => setModalAberto(true)}
          className="rounded-lg bg-blue-500 px-4 py-2 text-sm font-medium text-white hover:bg-blue-600"
        >
          + Novo Gasto
        </button>
      </div>

      {error && <p className="text-sm text-red-400">{error}</p>}

      <div className="overflow-x-auto rounded-xl border border-border">
        <table className="w-full text-sm">
          <thead className="bg-surface text-left text-muted">
            <tr>
              <th className="px-4 py-3">Nome</th>
              <th className="px-4 py-3">Tipo</th>
              <th className="px-4 py-3 text-right">Valor</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {loading && (
              <tr>
                <td colSpan={4} className="px-4 py-6 text-center text-muted">
                  Carregando...
                </td>
              </tr>
            )}
            {!loading && gastos.length === 0 && (
              <tr>
                <td colSpan={4} className="px-4 py-6 text-center text-muted">
                  Nenhum gasto neste mês.
                </td>
              </tr>
            )}
            {gastos.map((g) => (
              <tr key={g.id} className="text-foreground">
                <td className="px-4 py-3">{g.nome}</td>
                <td className="px-4 py-3">
                  <span
                    className="rounded-full px-2 py-1 text-xs"
                    style={{
                      backgroundColor: `${g.tipo_gasto?.cor}20`,
                      color: g.tipo_gasto?.cor,
                    }}
                  >
                    {g.tipo_gasto?.nome}
                  </span>
                </td>
                <td className="px-4 py-3 text-right font-medium text-red-400">
                  {formatCurrency(g.valor)}
                </td>
                <td className="px-4 py-3 text-right">
                  <button
                    onClick={() => setIdParaExcluir(g.id)}
                    className="text-muted hover:text-red-400"
                  >
                    Excluir
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot className="bg-surface-muted">
            <tr>
              <td colSpan={2} className="px-4 py-3 font-medium text-foreground">
                Total
              </td>
              <td className="px-4 py-3 text-right font-semibold text-red-400">
                {formatCurrency(total)}
              </td>
              <td></td>
            </tr>
          </tfoot>
        </table>
      </div>

      <Modal aberto={modalAberto} onFechar={() => setModalAberto(false)} titulo="Novo Gasto Geral">
        <GastoGeralForm
          onSubmit={async (nome, tipoGastoId, valor) => {
            await criar(nome, tipoGastoId, valor)
            setModalAberto(false)
            mostrar('Gasto adicionado com sucesso.')
          }}
          onCancelar={() => setModalAberto(false)}
        />
      </Modal>

      <ConfirmDialog
        aberto={idParaExcluir !== null}
        titulo="Excluir gasto"
        mensagem="Tem certeza que deseja excluir este gasto? Essa ação não pode ser desfeita."
        onConfirmar={async () => {
          if (idParaExcluir) {
            await excluir(idParaExcluir)
            mostrar('Gasto excluído.')
          }
          setIdParaExcluir(null)
        }}
        onCancelar={() => setIdParaExcluir(null)}
      />
    </div>
  )
}
