'use client'

import { useCallback, useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { GastoFixoComValor, GastoFixoValor } from '@/types'

function chaveOrdenacao(mes: number, ano: number) {
  return ano * 12 + mes
}

export function useGastosFixos(mes: number, ano: number) {
  const [gastos, setGastos] = useState<GastoFixoComValor[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const carregar = useCallback(async () => {
    setLoading(true)

    const { data: fixos, error: errFixos } = await supabase
      .from('gastos_fixos')
      .select('*, tipo_gasto:tipos_gasto(*)')
      .eq('ativo', true)
      .order('created_at', { ascending: true })

    if (errFixos) {
      setError(errFixos.message)
      setLoading(false)
      return
    }

    const ids = (fixos ?? []).map((f) => f.id)
    let valores: GastoFixoValor[] = []
    if (ids.length > 0) {
      const { data } = await supabase
        .from('gastos_fixos_valores')
        .select('*')
        .in('gasto_fixo_id', ids)
      valores = data ?? []
    }

    const chaveAtual = chaveOrdenacao(mes, ano)

    const combinados: GastoFixoComValor[] = (fixos ?? []).map((f) => {
      const doMesAtual = valores.find((v) => v.gasto_fixo_id === f.id && v.mes === mes && v.ano === ano)
      if (doMesAtual) {
        return { ...f, valor: doMesAtual.valor, herdado: false }
      }

      const anteriores = valores
        .filter((v) => v.gasto_fixo_id === f.id && chaveOrdenacao(v.mes, v.ano) < chaveAtual)
        .sort((a, b) => chaveOrdenacao(b.mes, b.ano) - chaveOrdenacao(a.mes, a.ano))

      if (anteriores.length > 0) {
        return { ...f, valor: anteriores[0].valor, herdado: true }
      }

      return { ...f, valor: 0, herdado: false }
    })

    setGastos(combinados)
    setLoading(false)
  }, [mes, ano])

  useEffect(() => {
    carregar()
  }, [carregar])

  async function criar(nome: string, tipoGastoId: string, valorInicial: number) {
    const { data: novo, error: errNovo } = await supabase
      .from('gastos_fixos')
      .insert({ nome, tipo_gasto_id: tipoGastoId })
      .select()
      .single()
    if (errNovo) throw new Error(errNovo.message)

    const { error: errValor } = await supabase
      .from('gastos_fixos_valores')
      .insert({ gasto_fixo_id: novo.id, valor: valorInicial, mes, ano })
    if (errValor) throw new Error(errValor.message)

    await carregar()
  }

  async function atualizarValor(gastoFixoId: string, valor: number) {
    const { error } = await supabase
      .from('gastos_fixos_valores')
      .upsert({ gasto_fixo_id: gastoFixoId, valor, mes, ano }, { onConflict: 'gasto_fixo_id,mes,ano' })
    if (error) throw new Error(error.message)
    await carregar()
  }

  async function desativar(id: string) {
    const { error } = await supabase.from('gastos_fixos').update({ ativo: false }).eq('id', id)
    if (error) throw new Error(error.message)
    await carregar()
  }

  const total = gastos.reduce((soma, g) => soma + g.valor, 0)

  return { gastos, loading, error, criar, atualizarValor, desativar, total, recarregar: carregar }
}
