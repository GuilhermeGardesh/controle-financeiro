export interface TipoGasto {
  id: string
  nome: string
  cor: string
  ativo: boolean
  ordem: number
  created_at: string
}

export interface TipoEntrada {
  id: string
  nome: string
  cor: string
  ativo: boolean
  ordem: number
  created_at: string
}

export interface Recebimento {
  id: string
  nome: string
  tipo_entrada_id: string
  valor: number
  mes: number
  ano: number
  created_at: string
  tipo_entrada?: TipoEntrada
}

export interface GastoFixo {
  id: string
  nome: string
  tipo_gasto_id: string
  ativo: boolean
  created_at: string
}

export interface GastoFixoValor {
  id: string
  gasto_fixo_id: string
  valor: number
  mes: number
  ano: number
}

export interface GastoFixoComValor extends GastoFixo {
  valor: number
  herdado: boolean
  tipo_gasto?: TipoGasto
}

export interface CartaoCredito {
  id: string
  nome: string
  tipo_gasto_id: string
  valor_parcela: number
  qtd_parcelas: number
  mes_inicio: number
  ano_inicio: number
  created_at: string
}

export interface CartaoCreditoValor {
  id: string
  cartao_id: string
  valor: number
  mes: number
  ano: number
}

export interface CartaoComParcela extends CartaoCredito {
  valor: number
  parcelaAtual: number
  tipo_gasto?: TipoGasto
}

export interface FaturaPagamento {
  id: string
  mes: number
  ano: number
  mes_pagamento: number
  ano_pagamento: number
  created_at: string
}

export interface MetaOrcamento {
  id: string
  tipo_gasto_id: string
  valor: number
  created_at: string
}

export interface GastoGeral {
  id: string
  nome: string
  tipo_gasto_id: string
  valor: number
  mes: number
  ano: number
  created_at: string
  tipo_gasto?: TipoGasto
}
