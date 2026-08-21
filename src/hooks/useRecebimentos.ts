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
      .select('*')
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

  async function criar(nome: string, tipoEntrada: string, valor: number) {
    const { error } = await supabase
      .from('recebimentos')
      .insert({ nome, tipo_entrada: tipoEntrada, valor, mes, ano })
    if (error) throw new Error(error.message)
    await carregar()
  }

  async function atualizar(id: string, dados: Partial<Pick<Recebimento, 'nome' | 'tipo_entrada' | 'valor'>>) {
    const { error } = await supabase.from('recebimentos').update(dados).eq('id', id)
    if (error) throw new Error(error.message)
    await carregar()
  }

  async function excluir(id: string) {
    const { error } = await supabase.from('recebimentos').delete().eq('id', id)
    if (error) throw new Error(error.message)
    await carregar()
  }

  const total = recebimentos.reduce((soma, r) => soma + r.valor, 0)

  return { recebimentos, loading, error, criar, atualizar, excluir, total, recarregar: carregar }
}
