'use client'

import { useCallback, useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { TipoGasto } from '@/types'
import { TIPOS_GASTO_SEED } from '@/constants/tipos-gasto-seed'

export function useTiposGasto() {
  const [tipos, setTipos] = useState<TipoGasto[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const carregar = useCallback(async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('tipos_gasto')
      .select('*')
      .order('ordem', { ascending: true })

    if (error) {
      setError(error.message)
      setLoading(false)
      return
    }

    if (data.length === 0) {
      await supabase.from('tipos_gasto').insert(TIPOS_GASTO_SEED)
      const { data: seeded } = await supabase
        .from('tipos_gasto')
        .select('*')
        .order('ordem', { ascending: true })
      setTipos(seeded ?? [])
    } else {
      setTipos(data)
    }
    setLoading(false)
  }, [])

  useEffect(() => {
    carregar()
  }, [carregar])

  async function criar(nome: string, cor: string) {
    const ordem = tipos.length > 0 ? Math.max(...tipos.map((t) => t.ordem)) + 1 : 1
    const { error } = await supabase.from('tipos_gasto').insert({ nome, cor, ordem })
    if (error) throw new Error(error.message)
    await carregar()
  }

  async function atualizar(id: string, dados: Partial<Pick<TipoGasto, 'nome' | 'cor' | 'ativo' | 'ordem'>>) {
    const { error } = await supabase.from('tipos_gasto').update(dados).eq('id', id)
    if (error) throw new Error(error.message)
    await carregar()
  }

  async function excluir(id: string) {
    const tabelas = ['gastos_fixos', 'cartao_credito', 'gastos_gerais']
    for (const tabela of tabelas) {
      const { count } = await supabase
        .from(tabela)
        .select('id', { count: 'exact', head: true })
        .eq('tipo_gasto_id', id)
      if (count && count > 0) {
        throw new Error('Este tipo de gasto está em uso em algum lançamento e não pode ser excluído. Desative-o em vez disso.')
      }
    }
    const { error } = await supabase.from('tipos_gasto').delete().eq('id', id)
    if (error) throw new Error(error.message)
    await carregar()
  }

  return { tipos, loading, error, criar, atualizar, excluir, recarregar: carregar }
}
