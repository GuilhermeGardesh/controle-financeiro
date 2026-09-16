'use client'

import { useState } from 'react'
import { useMesAno } from '@/context/MesAnoContext'
import { useToast } from '@/context/ToastContext'
import { useCartao } from '@/hooks/useCartao'
import { useFaturaCartao } from '@/hooks/useFaturaCartao'
import { Modal } from '@/components/shared/Modal'
import { ConfirmDialog } from '@/components/shared/ConfirmDialog'
import { ImportarMesModal } from '@/components/shared/ImportarMesModal'
import { IconeCsv } from '@/components/shared/IconeCsv'
import { CartaoForm } from '@/components/forms/CartaoForm'
import { formatCurrency, nomeMes, aplicarOffsetMeses } from '@/lib/utils'
import { baixarCsv, formatarNumeroCsv } from '@/lib/csv'

export default function CartaoPage() {
  const { mes, ano } = useMesAno()
  const { mostrar } = useToast()
  const { compras, loading, error, criar, atualizarValor, excluir, importarDoMes, total } = useCartao(mes, ano)
  const { mesPagamento, anoPagamento, herdado, definir: definirFatura } = useFaturaCartao(mes, ano)
  const [modalAberto, setModalAberto] = useState(false)
  const [modalImportarAberto, setModalImportarAberto] = useState(false)
  const [idParaExcluir, setIdParaExcluir] = useState<string | null>(null)
  const [editandoId, setEditandoId] = useState<string | null>(null)
  const [valorEditado, setValorEditado] = useState('')

  const opcoesFatura = [0, 1, 2, 3].map((offset) => aplicarOffsetMeses(mes, ano, offset))
  if (
    mesPagamento !== null &&
    anoPagamento !== null &&
    !opcoesFatura.some((o) => o.mes === mesPagamento && o.ano === anoPagamento)
  ) {
    opcoesFatura.unshift({ mes: mesPagamento, ano: anoPagamento })
  }

  async function selecionarFatura(valor: string) {
    if (!valor) return
    const [mesSelecionado, anoSelecionado] = valor.split('-').map(Number)
    await definirFatura(mesSelecionado, anoSelecionado)
    mostrar('Mês de pagamento da fatura definido.')
  }

  function exportarCsv() {
    const linhas = compras.map((c) => [
      c.nome,
      c.tipo_gasto?.nome ?? '',
      `${c.parcelaAtual} de ${c.qtd_parcelas}`,
      formatarNumeroCsv(c.valor),
    ])
    linhas.push(['Total', '', '', formatarNumeroCsv(total)])
    baixarCsv(
      `cartao-credito-${nomeMes(mes).toLowerCase()}-${ano}.csv`,
      ['Nome', 'Tipo', 'Parcela', 'Valor'],
      linhas
    )
  }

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
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-sm">
          <span className="text-muted">Fatura paga em:</span>
          <select
            value={mesPagamento !== null && anoPagamento !== null ? `${mesPagamento}-${anoPagamento}` : ''}
            onChange={(e) => selecionarFatura(e.target.value)}
            title={herdado ? 'Mês herdado da configuração do mês anterior — selecione para alterar' : undefined}
            className={`rounded-lg border border-border bg-input px-3 py-2 text-sm focus:border-blue-500 focus:outline-none ${
              herdado ? 'text-muted' : 'text-foreground'
            }`}
          >
            {mesPagamento === null && (
              <option value="" disabled>
                Selecionar mês
              </option>
            )}
            {opcoesFatura.map((o) => (
              <option key={`${o.mes}-${o.ano}`} value={`${o.mes}-${o.ano}`}>
                {nomeMes(o.mes)}/{o.ano}
              </option>
            ))}
          </select>
          {herdado && <span className="text-xs text-muted">(herdado)</span>}
        </div>

        <div className="flex gap-3">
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
            aria-label="Nova Compra"
            title="Nova Compra"
            className="rounded-lg bg-amber-500 px-4 py-2 text-sm font-medium text-white hover:bg-amber-600"
          >
            +
          </button>
        </div>
      </div>

      {error && <p className="text-sm text-red-400">{error}</p>}

      <div className="overflow-x-auto rounded-xl border border-border">
        <table className="w-full text-sm">
          <thead className="bg-surface text-left text-muted">
            <tr>
              <th className="px-4 py-3">Nome</th>
              <th className="px-4 py-3">Tipo</th>
              <th className="px-4 py-3">Parcela</th>
              <th className="px-4 py-3 text-right">Valor</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {loading && (
              <tr>
                <td colSpan={5} className="px-4 py-6 text-center text-muted">
                  Carregando...
                </td>
              </tr>
            )}
            {!loading && compras.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-6 text-center text-muted">
                  Nenhuma compra ativa neste mês.
                </td>
              </tr>
            )}
            {compras.map((c) => (
              <tr key={c.id} className="text-foreground">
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
                <td className="px-4 py-3 text-muted">
                  <span className="flex items-center gap-2">
                    {c.parcelaAtual} de {c.qtd_parcelas}
                    {c.qtd_parcelas - c.parcelaAtual === 0 && (
                      <span className="rounded-full bg-red-500/10 px-2 py-0.5 text-xs font-medium text-red-400">
                        Última parcela
                      </span>
                    )}
                    {c.qtd_parcelas - c.parcelaAtual === 1 && (
                      <span className="rounded-full bg-amber-500/10 px-2 py-0.5 text-xs font-medium text-amber-400">
                        Penúltima parcela
                      </span>
                    )}
                  </span>
                </td>
                <td className="px-4 py-3 text-right">
                  {editandoId === c.id ? (
                    <div className="flex items-center justify-end gap-2">
                      <input
                        autoFocus
                        value={valorEditado}
                        onChange={(e) => setValorEditado(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && salvarEdicao(c.id)}
                        className="w-28 rounded border border-border bg-input px-2 py-1 text-right text-sm"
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
              <td colSpan={3} className="px-4 py-3 font-medium text-foreground">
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

      <ImportarMesModal
        aberto={modalImportarAberto}
        mesAtual={mes}
        anoAtual={ano}
        onFechar={() => setModalImportarAberto(false)}
        onImportar={async (mesOrigem, anoOrigem) => {
          const quantidade = await importarDoMes(mesOrigem, anoOrigem)
          mostrar(
            quantidade
              ? `${quantidade} compra(s) importada(s) como nova(s) compra(s) neste mês.`
              : 'Nenhuma compra ativa encontrada nesse mês.'
          )
        }}
      />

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
