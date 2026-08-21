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

  async function importarDoMes(mesOrigem: number, anoOrigem: number) {
    const { data: todasCompras, error: errCompras } = await supabase
      .from('cartao_credito')
      .select('nome, tipo_gasto_id, valor_parcela, qtd_parcelas, mes_inicio, ano_inicio')
    if (errCompras) throw new Error(errCompras.message)

    const ativasNaOrigem = (todasCompras ?? []).filter((c) => {
      const parcelaNaOrigem = calcularParcelaAtual(mesOrigem, anoOrigem, c.mes_inicio, c.ano_inicio)
      return parcelaNaOrigem >= 1 && parcelaNaOrigem <= c.qtd_parcelas
    })

    if (ativasNaOrigem.length === 0) return 0

    const linhas = ativasNaOrigem.map((c) => ({
      nome: c.nome,
      tipo_gasto_id: c.tipo_gasto_id,
      valor_parcela: c.valor_parcela,
      qtd_parcelas: c.qtd_parcelas,
      mes_inicio: mes,
      ano_inicio: ano,
    }))
    const { error } = await supabase.from('cartao_credito').insert(linhas)
    if (error) throw new Error(error.message)
    await carregar()
    return linhas.length
  }

  const total = compras.reduce((soma, c) => soma + c.valor, 0)

  return { compras, loading, error, criar, atualizarValor, excluir, importarDoMes, total, recarregar: carregar }
}
