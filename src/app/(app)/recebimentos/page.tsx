'use client'

import { useState } from 'react'
import { useMesAno } from '@/context/MesAnoContext'
import { useToast } from '@/context/ToastContext'
import { useRecebimentos } from '@/hooks/useRecebimentos'
import { Modal } from '@/components/shared/Modal'
import { ConfirmDialog } from '@/components/shared/ConfirmDialog'
import { ImportarMesModal } from '@/components/shared/ImportarMesModal'
import { IconeCsv } from '@/components/shared/IconeCsv'
import { RecebimentoForm } from '@/components/forms/RecebimentoForm'
import { formatCurrency, nomeMes } from '@/lib/utils'
import { baixarCsv, formatarNumeroCsv } from '@/lib/csv'

export default function RecebimentosPage() {
  const { mes, ano } = useMesAno()
  const { mostrar } = useToast()
  const { recebimentos, loading, error, criar, excluir, importarDoMes, total } = useRecebimentos(mes, ano)
  const [modalAberto, setModalAberto] = useState(false)
  const [modalImportarAberto, setModalImportarAberto] = useState(false)
  const [idParaExcluir, setIdParaExcluir] = useState<string | null>(null)

  function exportarCsv() {
    const linhas = recebimentos.map((r) => [
      r.nome,
      r.tipo_entrada?.nome ?? '',
      formatarNumeroCsv(r.valor),
    ])
    linhas.push(['Total', '', formatarNumeroCsv(total)])
    baixarCsv(
      `recebimentos-${nomeMes(mes).toLowerCase()}-${ano}.csv`,
      ['Nome', 'Tipo de Entrada', 'Valor'],
      linhas
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-end gap-3">
        <button
          onClick={() => setModalImportarAberto(true)}
          className="rounded-lg border border-border px-4 py-2 text-sm text-foreground hover:bg-surface-muted"
        >
          Importar por mês
        </button>
        <button
          onClick={exportarCsv}
          className="flex items-center gap-2 rounded-lg border border-border px-4 py-2 text-sm text-foreground hover:bg-surface-muted"
        >
          <IconeCsv className="h-4 w-4" />
          Baixar CSV
        </button>
        <button
          onClick={() => setModalAberto(true)}
          aria-label="Novo Recebimento"
          title="Novo Recebimento"
          className="rounded-lg bg-green-500 px-4 py-2 text-sm font-medium text-white hover:bg-green-600"
        >
          +
        </button>
      </div>

      {error && <p className="text-sm text-red-400">{error}</p>}

      <div className="overflow-x-auto rounded-xl border border-border">
        <table className="w-full text-sm">
          <thead className="bg-surface text-left text-muted">
            <tr>
              <th className="px-4 py-3">Nome</th>
              <th className="px-4 py-3">Tipo de Entrada</th>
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
            {!loading && recebimentos.length === 0 && (
              <tr>
                <td colSpan={4} className="px-4 py-6 text-center text-muted">
                  Nenhum recebimento neste mês.
                </td>
              </tr>
            )}
            {recebimentos.map((r) => (
              <tr key={r.id} className="text-foreground">
                <td className="px-4 py-3">{r.nome}</td>
                <td className="px-4 py-3">
                  <span
                    className="rounded-full px-2 py-1 text-xs"
                    style={{
                      backgroundColor: `${r.tipo_entrada?.cor}20`,
                      color: r.tipo_entrada?.cor,
                    }}
                  >
                    {r.tipo_entrada?.nome}
                  </span>
                </td>
                <td className="px-4 py-3 text-right font-medium text-green-400">
                  {formatCurrency(r.valor)}
                </td>
                <td className="px-4 py-3 text-right">
                  <button
                    onClick={() => setIdParaExcluir(r.id)}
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
          onSubmit={async (nome, tipoEntradaId, valor) => {
            await criar(nome, tipoEntradaId, valor)
            setModalAberto(false)
            mostrar('Recebimento adicionado com sucesso.')
          }}
          onCancelar={() => setModalAberto(false)}
        />
      </Modal>

      <ImportarMesModal
        aberto={modalImportarAberto}
        mesAtual={mes}
        anoAtual={ano}
        onFechar={() => setModalImportarAberto(false)}
        onImportar={async (mesOrigem, anoOrigem) => {
          const quantidade = await importarDoMes(mesOrigem, anoOrigem)
          mostrar(
            quantidade
              ? `${quantidade} recebimento(s) importado(s) com sucesso.`
              : 'Nenhum recebimento encontrado nesse mês.'
          )
        }}
      />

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
