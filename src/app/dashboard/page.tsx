'use client'

import { useMemo } from 'react'
import { useMesAno } from '@/context/MesAnoContext'
import { useRecebimentos } from '@/hooks/useRecebimentos'
import { useGastosFixos } from '@/hooks/useGastosFixos'
import { useCartao } from '@/hooks/useCartao'
import { useGastosGerais } from '@/hooks/useGastosGerais'
import { useHistoricoMensal } from '@/hooks/useHistoricoMensal'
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
  const { gastos: gastosGerais, total: totalGerais } = useGastosGerais(mes, ano)
  const { historico, loading: loadingHistorico } = useHistoricoMensal(mes, ano, 6)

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

    return Array.from(mapa.values())
  }, [gastosFixos, cartao, gastosGerais])

  return (
    <div className="flex flex-col gap-6">
      <ResumoCards
        recebimentos={totalRecebimentos}
        gastosFixos={totalFixos}
        cartao={totalCartao}
        gastosGerais={totalGerais}
      />

      <GastosPorTipo linhas={gastosPorTipo} />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <GraficoDonut dados={gastosPorTipo} />
        {!loadingHistorico && <GraficoBarras dados={historico} />}
      </div>

      {!loadingHistorico && <GraficoLinha dados={historico} />}
    </div>
  )
}
