'use client'

import { useState } from 'react'
import { useMesAno } from '@/context/MesAnoContext'
import { useToast } from '@/context/ToastContext'
import { useGastosFixos } from '@/hooks/useGastosFixos'
import { Modal } from '@/components/shared/Modal'
import { ConfirmDialog } from '@/components/shared/ConfirmDialog'
import { ImportarMesModal } from '@/components/shared/ImportarMesModal'
import { IconeCsv } from '@/components/shared/IconeCsv'
import { GastoFixoForm } from '@/components/forms/GastoFixoForm'
import { formatCurrency, nomeMes } from '@/lib/utils'
import { baixarCsv, formatarNumeroCsv } from '@/lib/csv'

export default function GastosFixosPage() {
  const { mes, ano } = useMesAno()
  const { mostrar } = useToast()
  const { gastos, loading, error, criar, atualizarValor, desativar, importarDoMes, total } = useGastosFixos(mes, ano)
  const [modalAberto, setModalAberto] = useState(false)
  const [modalImportarAberto, setModalImportarAberto] = useState(false)
  const [idParaDesativar, setIdParaDesativar] = useState<string | null>(null)
  const [editandoId, setEditandoId] = useState<string | null>(null)
  const [valorEditado, setValorEditado] = useState('')

  function exportarCsv() {
    const linhas = gastos.map((g) => [
      g.nome,
      g.tipo_gasto?.nome ?? '',
      formatarNumeroCsv(g.valor),
      g.herdado ? 'Sim' : 'Não',
    ])
    linhas.push(['Total', '', formatarNumeroCsv(total), ''])
    baixarCsv(
      `gastos-fixos-${nomeMes(mes).toLowerCase()}-${ano}.csv`,
      ['Nome', 'Tipo', 'Valor', 'Herdado'],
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
    mostrar('Valor atualizado.')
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
          aria-label="Novo Gasto Fixo"
          title="Novo Gasto Fixo"
          className="rounded-lg bg-purple-500 px-4 py-2 text-sm font-medium text-white hover:bg-purple-600"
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
                  Nenhum gasto fixo cadastrado.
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
                <td className="px-4 py-3 text-right">
                  {editandoId === g.id ? (
                    <div className="flex items-center justify-end gap-2">
                      <input
                        autoFocus
                        value={valorEditado}
                        onChange={(e) => setValorEditado(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && salvarEdicao(g.id)}
                        className="w-28 rounded border border-border bg-input px-2 py-1 text-right text-sm"
                      />
                      <button
                        onClick={() => salvarEdicao(g.id)}
                        className="text-xs text-green-400 hover:underline"
                      >
                        Salvar
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => iniciarEdicao(g.id, g.valor)}
                      className={`font-medium hover:underline ${
                        g.herdado ? 'text-muted' : 'text-purple-400'
                      }`}
                      title={g.herdado ? 'Valor herdado do mês anterior — clique para editar' : undefined}
                    >
                      {formatCurrency(g.valor)}
                      {g.herdado && <span className="ml-1 text-xs">(herdado)</span>}
                    </button>
                  )}
                </td>
                <td className="px-4 py-3 text-right">
                  <button
                    onClick={() => setIdParaDesativar(g.id)}
                    className="text-muted hover:text-red-400"
                  >
                    Desativar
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
              <td className="px-4 py-3 text-right font-semibold text-purple-400">
                {formatCurrency(total)}
              </td>
              <td></td>
            </tr>
          </tfoot>
        </table>
      </div>

      <Modal aberto={modalAberto} onFechar={() => setModalAberto(false)} titulo="Novo Gasto Fixo">
        <GastoFixoForm
          onSubmit={async (nome, tipoGastoId, valorInicial) => {
            await criar(nome, tipoGastoId, valorInicial)
            setModalAberto(false)
            mostrar('Gasto fixo cadastrado com sucesso.')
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
              ? `${quantidade} valor(es) importado(s) com sucesso.`
              : 'Nenhum valor de gasto fixo encontrado nesse mês.'
          )
        }}
      />

      <ConfirmDialog
        aberto={idParaDesativar !== null}
        titulo="Desativar gasto fixo"
        mensagem="Este gasto deixará de aparecer nos meses futuros. O histórico será mantido."
        onConfirmar={async () => {
          if (idParaDesativar) {
            await desativar(idParaDesativar)
            mostrar('Gasto fixo desativado.')
          }
          setIdParaDesativar(null)
        }}
        onCancelar={() => setIdParaDesativar(null)}
      />
    </div>
  )
}
