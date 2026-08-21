'use client'

import { useCallback, useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { GastoGeral } from '@/types'

export function useGastosGerais(mes: number, ano: number) {
  const [gastos, setGastos] = useState<GastoGeral[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const carregar = useCallback(async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('gastos_gerais')
      .select('*, tipo_gasto:tipos_gasto(*)')
      .eq('mes', mes)
      .eq('ano', ano)
      .order('created_at', { ascending: true })

    if (error) setError(error.message)
    setGastos(data ?? [])
    setLoading(false)
  }, [mes, ano])

  useEffect(() => {
    carregar()
  }, [carregar])

  async function criar(nome: string, tipoGastoId: string, valor: number) {
    const { error } = await supabase
      .from('gastos_gerais')
      .insert({ nome, tipo_gasto_id: tipoGastoId, valor, mes, ano })
    if (error) throw new Error(error.message)
    await carregar()
  }

  async function atualizar(id: string, dados: Partial<Pick<GastoGeral, 'nome' | 'tipo_gasto_id' | 'valor'>>) {
    const { error } = await supabase.from('gastos_gerais').update(dados).eq('id', id)
    if (error) throw new Error(error.message)
    await carregar()
  }

  async function excluir(id: string) {
    const { error } = await supabase.from('gastos_gerais').delete().eq('id', id)
    if (error) throw new Error(error.message)
    await carregar()
  }

  async function importarDoMes(mesOrigem: number, anoOrigem: number) {
    const { data: origem, error: errOrigem } = await supabase
      .from('gastos_gerais')
      .select('nome, tipo_gasto_id, valor')
      .eq('mes', mesOrigem)
      .eq('ano', anoOrigem)

    if (errOrigem) throw new Error(errOrigem.message)
    if (!origem || origem.length === 0) return 0

    const linhas = origem.map((g) => ({ ...g, mes, ano }))
    const { error } = await supabase.from('gastos_gerais').insert(linhas)
    if (error) throw new Error(error.message)
    await carregar()
    return linhas.length
  }

  const total = gastos.reduce((soma, g) => soma + g.valor, 0)

  return { gastos, loading, error, criar, atualizar, excluir, importarDoMes, total, recarregar: carregar }
}
