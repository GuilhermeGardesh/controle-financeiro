'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { FaturaPagamento } from '@/types'
import { aplicarOffsetMeses } from '@/lib/utils'

function chaveOrdenacao(mes: number, ano: number) {
  return ano * 12 + mes
}

export function useFaturaCartao(mes: number, ano: number) {
  const [configs, setConfigs] = useState<FaturaPagamento[]>([])
  const [loading, setLoading] = useState(true)

  const carregar = useCallback(async () => {
    setLoading(true)
    const { data } = await supabase.from('cartao_fatura_pagamento').select('*')
    setConfigs(data ?? [])
    setLoading(false)
  }, [])

  useEffect(() => {
    carregar()
  }, [carregar])

  const { mesPagamento, anoPagamento, herdado } = useMemo(() => {
    const chaveAtual = chaveOrdenacao(mes, ano)

    const exata = configs.find((c) => c.mes === mes && c.ano === ano)
    if (exata) {
      return { mesPagamento: exata.mes_pagamento, anoPagamento: exata.ano_pagamento, herdado: false }
    }

    const anteriores = configs
      .filter((c) => chaveOrdenacao(c.mes, c.ano) < chaveAtual)
      .sort((a, b) => chaveOrdenacao(b.mes, b.ano) - chaveOrdenacao(a.mes, a.ano))

    if (anteriores.length > 0) {
      const base = anteriores[0]
      const offset = chaveOrdenacao(base.mes_pagamento, base.ano_pagamento) - chaveOrdenacao(base.mes, base.ano)
      const destino = aplicarOffsetMeses(mes, ano, offset)
      return { mesPagamento: destino.mes, anoPagamento: destino.ano, herdado: true }
    }

    return { mesPagamento: null as number | null, anoPagamento: null as number | null, herdado: false }
  }, [configs, mes, ano])

  async function definir(mesPagamento: number, anoPagamento: number) {
    const { error } = await supabase
      .from('cartao_fatura_pagamento')
      .upsert(
        { mes, ano, mes_pagamento: mesPagamento, ano_pagamento: anoPagamento },
        { onConflict: 'user_id,mes,ano' }
      )
    if (error) throw new Error(error.message)
    await carregar()
  }

  return { mesPagamento, anoPagamento, herdado, loading, definir }
}
