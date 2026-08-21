'use client'

import { useCallback, useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { MetaOrcamento } from '@/types'

export function useMetasOrcamento() {
  const [metas, setMetas] = useState<MetaOrcamento[]>([])
  const [loading, setLoading] = useState(true)

  const carregar = useCallback(async () => {
    setLoading(true)
    const { data } = await supabase.from('metas_orcamento').select('*')
    setMetas(data ?? [])
    setLoading(false)
  }, [])

  useEffect(() => {
    carregar()
  }, [carregar])

  async function definirMeta(tipoGastoId: string, valor: number) {
    if (valor <= 0) {
      await supabase.from('metas_orcamento').delete().eq('tipo_gasto_id', tipoGastoId)
    } else {
      await supabase
        .from('metas_orcamento')
        .upsert({ tipo_gasto_id: tipoGastoId, valor }, { onConflict: 'tipo_gasto_id' })
    }
    await carregar()
  }

  return { metas, loading, definirMeta, recarregar: carregar }
}
