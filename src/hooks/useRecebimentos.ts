'use client'

import { useCallback, useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { Recebimento } from '@/types'

export function useRecebimentos(mes: number, ano: number) {
  const [recebimentos, setRecebimentos] = useState<Recebimento[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const carregar = useCallback(async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('recebimentos')
      .select('*, tipo_entrada:tipos_entrada(*)')
      .eq('mes', mes)
      .eq('ano', ano)
      .order('created_at', { ascending: true })

    if (error) setError(error.message)
    setRecebimentos(data ?? [])
    setLoading(false)
  }, [mes, ano])

  useEffect(() => {
    carregar()
  }, [carregar])

  async function criar(nome: string, tipoEntradaId: string, valor: number) {
    const { error } = await supabase
      .from('recebimentos')
      .insert({ nome, tipo_entrada_id: tipoEntradaId, valor, mes, ano })
    if (error) throw new Error(error.message)
    await carregar()
  }

  async function atualizar(id: string, dados: Partial<Pick<Recebimento, 'nome' | 'tipo_entrada_id' | 'valor'>>) {
    const { error } = await supabase.from('recebimentos').update(dados).eq('id', id)
    if (error) throw new Error(error.message)
    await carregar()
  }

  async function excluir(id: string) {
    const { error } = await supabase.from('recebimentos').delete().eq('id', id)
    if (error) throw new Error(error.message)
    await carregar()
  }

  async function importarDoMes(mesOrigem: number, anoOrigem: number) {
    const { data: origem, error: errOrigem } = await supabase
      .from('recebimentos')
      .select('nome, tipo_entrada_id, valor')
      .eq('mes', mesOrigem)
      .eq('ano', anoOrigem)

    if (errOrigem) throw new Error(errOrigem.message)
    if (!origem || origem.length === 0) return 0

    const linhas = origem.map((r) => ({ ...r, mes, ano }))
    const { error } = await supabase.from('recebimentos').insert(linhas)
    if (error) throw new Error(error.message)
    await carregar()
    return linhas.length
  }

  const total = recebimentos.reduce((soma, r) => soma + r.valor, 0)

  return { recebimentos, loading, error, criar, atualizar, excluir, importarDoMes, total, recarregar: carregar }
}
