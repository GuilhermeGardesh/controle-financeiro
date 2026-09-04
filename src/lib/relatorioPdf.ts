import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import { formatCurrency, nomeMes } from '@/lib/utils'
import { GastoPorTipoLinha } from '@/components/dashboard/GastosPorTipo'

interface DadosRelatorio {
  mes: number
  ano: number
  recebimentos: number
  gastosFixos: number
  cartao: number
  gastosGerais: number
  gastosPorTipo: GastoPorTipoLinha[]
  notaCartao?: string
}

export function gerarRelatorioPdf(dados: DadosRelatorio) {
  const doc = new jsPDF()
  const saldo = dados.recebimentos - (dados.gastosFixos + dados.cartao + dados.gastosGerais)

  doc.setFontSize(16)
  doc.text('Relatório Financeiro', 14, 18)
  doc.setFontSize(11)
  doc.setTextColor(100)
  doc.text(`${nomeMes(dados.mes)} de ${dados.ano}`, 14, 25)

  autoTable(doc, {
    startY: 32,
    head: [['Categoria', 'Valor']],
    body: [
      ['Recebimentos', formatCurrency(dados.recebimentos)],
      ['Gastos Fixos', formatCurrency(dados.gastosFixos)],
      ['Cartão de Crédito', formatCurrency(dados.cartao)],
      ['Gastos Gerais', formatCurrency(dados.gastosGerais)],
      ['Saldo do Mês', formatCurrency(saldo)],
    ],
    theme: 'striped',
    headStyles: { fillColor: [30, 41, 59] },
  })

  const totalGastos = dados.gastosPorTipo.reduce((soma, l) => soma + l.valorTotal, 0)
  const finalYResumo = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY

  let startYTipos = finalYResumo + 10
  if (dados.notaCartao) {
    doc.setFontSize(9)
    doc.setTextColor(120)
    doc.text(`Tipo de Gasto (${dados.notaCartao})`, 14, finalYResumo + 8)
    startYTipos = finalYResumo + 12
  }

  autoTable(doc, {
    startY: startYTipos,
    head: [['Tipo de Gasto', 'Quantidade', 'Valor Total', '% do Total']],
    body: [...dados.gastosPorTipo]
      .sort((a, b) => b.valorTotal - a.valorTotal)
      .map((linha) => [
        linha.nome,
        String(linha.quantidade),
        formatCurrency(linha.valorTotal),
        totalGastos > 0 ? `${((linha.valorTotal / totalGastos) * 100).toFixed(1)}%` : '0.0%',
      ]),
    theme: 'striped',
    headStyles: { fillColor: [30, 41, 59] },
  })

  doc.save(`relatorio-${nomeMes(dados.mes).toLowerCase()}-${dados.ano}.pdf`)
}
