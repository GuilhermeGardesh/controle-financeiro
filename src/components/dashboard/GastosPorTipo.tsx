import { formatCurrency } from '@/lib/utils'

export interface GastoPorTipoLinha {
  tipoId: string
  nome: string
  cor: string
  quantidade: number
  valorTotal: number
}

interface GastosPorTipoProps {
  linhas: GastoPorTipoLinha[]
}

export function GastosPorTipo({ linhas }: GastosPorTipoProps) {
  const totalGeral = linhas.reduce((soma, l) => soma + l.valorTotal, 0)
  const ordenadas = [...linhas].sort((a, b) => b.valorTotal - a.valorTotal)

  return (
    <div className="overflow-hidden rounded-xl border border-slate-800">
      <table className="w-full text-sm">
        <thead className="bg-slate-800 text-left text-slate-400">
          <tr>
            <th className="px-4 py-3">Tipo de Gasto</th>
            <th className="px-4 py-3 text-right">Quantidade</th>
            <th className="px-4 py-3 text-right">Valor Total</th>
            <th className="px-4 py-3 text-right">% do Total</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-800">
          {ordenadas.length === 0 && (
            <tr>
              <td colSpan={4} className="px-4 py-6 text-center text-slate-500">
                Nenhum gasto neste mês.
              </td>
            </tr>
          )}
          {ordenadas.map((linha) => (
            <tr key={linha.tipoId} className="text-slate-200">
              <td className="px-4 py-3">
                <span className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: linha.cor }} />
                  {linha.nome}
                </span>
              </td>
              <td className="px-4 py-3 text-right text-slate-400">{linha.quantidade}</td>
              <td className="px-4 py-3 text-right font-medium">{formatCurrency(linha.valorTotal)}</td>
              <td className="px-4 py-3 text-right text-slate-400">
                {totalGeral > 0 ? ((linha.valorTotal / totalGeral) * 100).toFixed(1) : '0.0'}%
              </td>
            </tr>
          ))}
        </tbody>
        <tfoot className="bg-slate-800/50">
          <tr>
            <td className="px-4 py-3 font-medium text-slate-300">Total</td>
            <td className="px-4 py-3 text-right font-medium text-slate-300">
              {ordenadas.reduce((soma, l) => soma + l.quantidade, 0)}
            </td>
            <td className="px-4 py-3 text-right font-semibold text-slate-100">
              {formatCurrency(totalGeral)}
            </td>
            <td className="px-4 py-3 text-right font-medium text-slate-300">100%</td>
          </tr>
        </tfoot>
      </table>
    </div>
  )
}
