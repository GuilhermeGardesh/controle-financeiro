'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { calcularParcelaAtual, nomeMes, ultimosNMeses } from '@/lib/utils'

export interface HistoricoMes {
  mes: number
  ano: number
  label: string
  receitas: number
  despesas: number
  saldo: number
}

function chave(mes: number, ano: number) {
  return ano * 12 + mes
}

export function useHistoricoMensal(mesAtual: number, anoAtual: number, quantidade = 6) {
  const [historico, setHistorico] = useState<HistoricoMes[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelado = false

    async function carregar() {
      setLoading(true)
      const periodos = ultimosNMeses(mesAtual, anoAtual, quantidade)
      const anos = Array.from(new Set(periodos.map((p) => p.ano)))

      const [recebimentosRes, fixosRes, fixosValoresRes, geraisRes, cartaoRes, cartaoValoresRes] =
        await Promise.all([
          supabase.from('recebimentos').select('valor, mes, ano').in('ano', anos),
          supabase.from('gastos_fixos').select('id').eq('ativo', true),
          supabase.from('gastos_fixos_valores').select('gasto_fixo_id, valor, mes, ano').in('ano', anos),
          supabase.from('gastos_gerais').select('valor, mes, ano').in('ano', anos),
          supabase.from('cartao_credito').select('id, valor_parcela, qtd_parcelas, mes_inicio, ano_inicio'),
          supabase.from('cartao_credito_valores').select('cartao_id, valor, mes, ano').in('ano', anos),
        ])

      const recebimentos = recebimentosRes.data ?? []
      const fixosIds = (fixosRes.data ?? []).map((f) => f.id)
      const fixosValores = fixosValoresRes.data ?? []
      const gerais = geraisRes.data ?? []
      const cartoes = cartaoRes.data ?? []
      const cartaoValores = cartaoValoresRes.data ?? []

      const resultado: HistoricoMes[] = periodos.map(({ mes, ano }) => {
        const receitas = recebimentos
          .filter((r) => r.mes === mes && r.ano === ano)
          .reduce((soma, r) => soma + r.valor, 0)

        const despesasFixas = fixosIds.reduce((soma, id) => {
          const doMes = fixosValores.find((v) => v.gasto_fixo_id === id && v.mes === mes && v.ano === ano)
          if (doMes) return soma + doMes.valor

          const anteriores = fixosValores
            .filter((v) => v.gasto_fixo_id === id && chave(v.mes, v.ano) < chave(mes, ano))
            .sort((a, b) => chave(b.mes, b.ano) - chave(a.mes, a.ano))

          return soma + (anteriores[0]?.valor ?? 0)
        }, 0)

        const despesasGerais = gerais
          .filter((g) => g.mes === mes && g.ano === ano)
          .reduce((soma, g) => soma + g.valor, 0)

        const despesasCartao = cartoes.reduce((soma, c) => {
          const parcelaAtual = calcularParcelaAtual(mes, ano, c.mes_inicio, c.ano_inicio)
          if (parcelaAtual < 1 || parcelaAtual > c.qtd_parcelas) return soma
          const override = cartaoValores.find((v) => v.cartao_id === c.id && v.mes === mes && v.ano === ano)
          return soma + (override ? override.valor : c.valor_parcela)
        }, 0)

        const despesas = despesasFixas + despesasGerais + despesasCartao

        return {
          mes,
          ano,
          label: `${nomeMes(mes).slice(0, 3)}/${String(ano).slice(2)}`,
          receitas,
          despesas,
          saldo: receitas - despesas,
        }
      })

      if (!cancelado) {
        setHistorico(resultado)
        setLoading(false)
      }
    }

    carregar()
    return () => {
      cancelado = true
    }
  }, [mesAtual, anoAtual, quantidade])

  return { historico, loading }
}
