'use client'

import { useMemo } from 'react'
import { useMesAno } from '@/context/MesAnoContext'
import { useRecebimentos } from '@/hooks/useRecebimentos'
import { useGastosFixos } from '@/hooks/useGastosFixos'
import { useCartao } from '@/hooks/useCartao'
import { useFaturaCartao } from '@/hooks/useFaturaCartao'
import { useGastosGerais } from '@/hooks/useGastosGerais'
import { useHistoricoMensal } from '@/hooks/useHistoricoMensal'
import { useMetasOrcamento } from '@/hooks/useMetasOrcamento'
import { gerarRelatorioPdf } from '@/lib/relatorioPdf'
import { nomeMes } from '@/lib/utils'
import { ResumoCards } from '@/components/dashboard/ResumoCards'
import { GastosPorTipo, GastoPorTipoLinha } from '@/components/dashboard/GastosPorTipo'
import { GraficoDonut } from '@/components/dashboard/GraficoDonut'
import { GraficoBarras } from '@/components/dashboard/GraficoBarras'
import { GraficoLinha } from '@/components/dashboard/GraficoLinha'

export default function DashboardPage() {
  const { mes, ano } = useMesAno()
  const { total: totalRecebimentos } = useRecebimentos(mes, ano)
  const { gastos: gastosFixos, total: totalFixos } = useGastosFixos(mes, ano)
  const { compras: cartao, total: totalCartao } = useCartao(mes, ano)
  const { mesPagamento, anoPagamento } = useFaturaCartao(mes, ano)
  const { gastos: gastosGerais, total: totalGerais } = useGastosGerais(mes, ano)
  const { historico, loading: loadingHistorico } = useHistoricoMensal(mes, ano, 6)
  const { metas } = useMetasOrcamento()

  const notaCartao =
    mesPagamento !== null && anoPagamento !== null
      ? `as informações de cartão de crédito são da fatura que será paga em ${nomeMes(mesPagamento)}${
          anoPagamento !== ano ? `/${anoPagamento}` : ''
        }`
      : undefined

  const faturaNaoDirecionada = cartao.length > 0 && mesPagamento === null

  const gastosPorTipo = useMemo<GastoPorTipoLinha[]>(() => {
    const mapa = new Map<string, GastoPorTipoLinha>()

    function adicionar(tipoId: string | undefined, nome: string | undefined, cor: string | undefined, valor: number) {
      if (!tipoId) return
      const existente = mapa.get(tipoId)
      if (existente) {
        existente.quantidade += 1
        existente.valorTotal += valor
      } else {
        mapa.set(tipoId, { tipoId, nome: nome ?? '—', cor: cor ?? '#64748b', quantidade: 1, valorTotal: valor })
      }
    }

    gastosFixos.forEach((g) => adicionar(g.tipo_gasto_id, g.tipo_gasto?.nome, g.tipo_gasto?.cor, g.valor))
    cartao.forEach((c) => adicionar(c.tipo_gasto_id, c.tipo_gasto?.nome, c.tipo_gasto?.cor, c.valor))
    gastosGerais.forEach((g) => adicionar(g.tipo_gasto_id, g.tipo_gasto?.nome, g.tipo_gasto?.cor, g.valor))

    return Array.from(mapa.values()).map((linha) => ({
      ...linha,
      meta: metas.find((m) => m.tipo_gasto_id === linha.tipoId)?.valor,
    }))
  }, [gastosFixos, cartao, gastosGerais, metas])

  const parcelasTerminando = cartao.filter((c) => c.qtd_parcelas - c.parcelaAtual <= 1)

  function exportarPdf() {
    gerarRelatorioPdf({
      mes,
      ano,
      recebimentos: totalRecebimentos,
      gastosFixos: totalFixos,
      cartao: totalCartao,
      gastosGerais: totalGerais,
      gastosPorTipo,
      notaCartao,
    })
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex justify-end">
        <button
          onClick={exportarPdf}
          className="rounded-lg border border-border px-4 py-2 text-sm text-foreground hover:bg-surface-muted"
        >
          📄 Exportar PDF
        </button>
      </div>

      {parcelasTerminando.length > 0 && (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-400">
          <span className="font-medium">Atenção: </span>
          {parcelasTerminando.map((c, i) => (
            <span key={c.id}>
              {i > 0 && ', '}
              <strong>{c.nome}</strong> ({c.parcelaAtual}/{c.qtd_parcelas})
            </span>
          ))}{' '}
          {parcelasTerminando.length === 1 ? 'está terminando' : 'estão terminando'} em breve.
        </div>
      )}

      {faturaNaoDirecionada && (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-400">
          <span className="font-medium">Atenção: </span>
          Os gastos em cartão de crédito do mês atual não foram direcionados a serem pagos em
          nenhum mês. Defina o mês de pagamento na tela de Cartão de Crédito.
        </div>
      )}

      <ResumoCards
        recebimentos={totalRecebimentos}
        gastosFixos={totalFixos}
        cartao={totalCartao}
        gastosGerais={totalGerais}
      />

      <GastosPorTipo linhas={gastosPorTipo} notaCartao={notaCartao} />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <GraficoDonut dados={gastosPorTipo} notaCartao={notaCartao} />
        {!loadingHistorico && <GraficoBarras dados={historico} />}
      </div>

      {!loadingHistorico && <GraficoLinha dados={historico} />}
    </div>
  )
}
