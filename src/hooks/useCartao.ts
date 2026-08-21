'use client'

import { useCallback, useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { CartaoComParcela, CartaoCreditoValor } from '@/types'
import { calcularParcelaAtual } from '@/lib/utils'

export function useCartao(mes: number, ano: number) {
  const [compras, setCompras] = useState<CartaoComParcela[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const carregar = useCallback(async () => {
    setLoading(true)

    const { data: todasCompras, error: errCompras } = await supabase
      .from('cartao_credito')
      .select('*, tipo_gasto:tipos_gasto(*)')
      .order('created_at', { ascending: true })

    if (errCompras) {
      setError(errCompras.message)
      setLoading(false)
      return
    }

    const ativas = (todasCompras ?? []).filter((c) => {
      const parcelaAtual = calcularParcelaAtual(mes, ano, c.mes_inicio, c.ano_inicio)
      return parcelaAtual >= 1 && parcelaAtual <= c.qtd_parcelas
    })

    const ids = ativas.map((c) => c.id)
    let valores: CartaoCreditoValor[] = []
    if (ids.length > 0) {
      const { data } = await supabase
        .from('cartao_credito_valores')
        .select('*')
        .in('cartao_id', ids)
        .eq('mes', mes)
        .eq('ano', ano)
      valores = data ?? []
    }

    const combinadas: CartaoComParcela[] = ativas.map((c) => {
      const override = valores.find((v) => v.cartao_id === c.id)
      return {
        ...c,
        valor: override ? override.valor : c.valor_parcela,
        parcelaAtual: calcularParcelaAtual(mes, ano, c.mes_inicio, c.ano_inicio),
      }
    })

    setCompras(combinadas)
    setLoading(false)
  }, [mes, ano])

  useEffect(() => {
    carregar()
  }, [carregar])

  async function criar(
    nome: string,
    tipoGastoId: string,
    valorParcela: number,
    qtdParcelas: number,
    mesInicio: number,
    anoInicio: number
  ) {
    const { error } = await supabase.from('cartao_credito').insert({
      nome,
      tipo_gasto_id: tipoGastoId,
      valor_parcela: valorParcela,
      qtd_parcelas: qtdParcelas,
      mes_inicio: mesInicio,
      ano_inicio: anoInicio,
    })
    if (error) throw new Error(error.message)
    await carregar()
  }

  async function atualizarValor(cartaoId: string, valor: number) {
    const { error } = await supabase
      .from('cartao_credito_valores')
      .upsert({ cartao_id: cartaoId, valor, mes, ano }, { onConflict: 'cartao_id,mes,ano' })
    if (error) throw new Error(error.message)
    await carregar()
  }

  async function excluir(id: string) {
    const { error } = await supabase.from('cartao_credito').delete().eq('id', id)
    if (error) throw new Error(error.message)
    await carregar()
  }

  const total = compras.reduce((soma, c) => soma + c.valor, 0)

  return { compras, loading, error, criar, atualizarValor, excluir, total, recarregar: carregar }
}
