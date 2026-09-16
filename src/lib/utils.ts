export function formatCurrency(value: number): string {
  return value.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  })
}

export const NOMES_MESES = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
]

export function nomeMes(mes: number): string {
  return NOMES_MESES[mes - 1] ?? ''
}

export function calcularParcelaAtual(
  mesAtual: number,
  anoAtual: number,
  mesInicio: number,
  anoInicio: number
): number {
  return (anoAtual - anoInicio) * 12 + (mesAtual - mesInicio) + 1
}

export function mesAnterior(mes: number, ano: number): { mes: number; ano: number } {
  return mes === 1 ? { mes: 12, ano: ano - 1 } : { mes: mes - 1, ano }
}

export function mesSeguinte(mes: number, ano: number): { mes: number; ano: number } {
  return mes === 12 ? { mes: 1, ano: ano + 1 } : { mes: mes + 1, ano }
}

export function aplicarOffsetMeses(mes: number, ano: number, offsetMeses: number): { mes: number; ano: number } {
  const totalMeses = ano * 12 + (mes - 1) + offsetMeses
  return { mes: (((totalMeses % 12) + 12) % 12) + 1, ano: Math.floor(totalMeses / 12) }
}

export function ultimosNMeses(mesAtual: number, anoAtual: number, n: number): { mes: number; ano: number }[] {
  const lista: { mes: number; ano: number }[] = []
  let mes = mesAtual
  let ano = anoAtual
  for (let i = 0; i < n; i++) {
    lista.unshift({ mes, ano })
    const anterior = mesAnterior(mes, ano)
    mes = anterior.mes
    ano = anterior.ano
  }
  return lista
}
