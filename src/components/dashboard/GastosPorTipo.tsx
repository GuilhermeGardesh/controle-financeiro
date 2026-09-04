import { formatCurrency } from '@/lib/utils'

export interface GastoPorTipoLinha {
  tipoId: string
  nome: string
  cor: string
  quantidade: number
  valorTotal: number
  meta?: number
}

interface GastosPorTipoProps {
  linhas: GastoPorTipoLinha[]
  notaCartao?: string
}

export function GastosPorTipo({ linhas, notaCartao }: GastosPorTipoProps) {
  const totalGeral = linhas.reduce((soma, l) => soma + l.valorTotal, 0)
  const ordenadas = [...linhas].sort((a, b) => b.valorTotal - a.valorTotal)
  const temMetas = linhas.some((l) => l.meta !== undefined)

  return (
    <div className="overflow-x-auto rounded-xl border border-border">
      {notaCartao && (
        <div className="bg-surface px-4 pt-3 text-sm font-medium text-foreground">
          Tipo de Gasto <span className="font-normal text-muted">({notaCartao})</span>
        </div>
      )}
      <table className="w-full text-sm">
        <thead className="bg-surface text-left text-muted">
          <tr>
            <th className="px-4 py-3">Tipo de Gasto</th>
            <th className="px-4 py-3 text-right">Quantidade</th>
            <th className="px-4 py-3 text-right">Valor Total</th>
            <th className="px-4 py-3 text-right">% do Total</th>
            {temMetas && <th className="px-4 py-3 text-right">Meta</th>}
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {ordenadas.length === 0 && (
            <tr>
              <td colSpan={temMetas ? 5 : 4} className="px-4 py-6 text-center text-muted">
                Nenhum gasto neste mês.
              </td>
            </tr>
          )}
          {ordenadas.map((linha) => {
            const percentualMeta = linha.meta ? (linha.valorTotal / linha.meta) * 100 : null
            return (
              <tr key={linha.tipoId} className="text-foreground">
                <td className="px-4 py-3">
                  <span className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: linha.cor }} />
                    {linha.nome}
                  </span>
                </td>
                <td className="px-4 py-3 text-right text-muted">{linha.quantidade}</td>
                <td className="px-4 py-3 text-right font-medium">{formatCurrency(linha.valorTotal)}</td>
                <td className="px-4 py-3 text-right text-muted">
                  {totalGeral > 0 ? ((linha.valorTotal / totalGeral) * 100).toFixed(1) : '0.0'}%
                </td>
                {temMetas && (
                  <td className="px-4 py-3 text-right">
                    {linha.meta ? (
                      <span
                        className={`rounded-full px-2 py-1 text-xs font-medium ${
                          percentualMeta! > 100
                            ? 'bg-red-500/10 text-red-400'
                            : percentualMeta! > 80
                              ? 'bg-amber-500/10 text-amber-400'
                              : 'bg-green-500/10 text-green-400'
                        }`}
                      >
                        {percentualMeta!.toFixed(0)}% de {formatCurrency(linha.meta)}
                      </span>
                    ) : (
                      <span className="text-muted">—</span>
                    )}
                  </td>
                )}
              </tr>
            )
          })}
        </tbody>
        <tfoot className="bg-surface-muted">
          <tr>
            <td className="px-4 py-3 font-medium text-foreground">Total</td>
            <td className="px-4 py-3 text-right font-medium text-foreground">
              {ordenadas.reduce((soma, l) => soma + l.quantidade, 0)}
            </td>
            <td className="px-4 py-3 text-right font-semibold text-foreground">
              {formatCurrency(totalGeral)}
            </td>
            <td className="px-4 py-3 text-right font-medium text-foreground">100%</td>
            {temMetas && <td></td>}
          </tr>
        </tfoot>
      </table>
    </div>
  )
}
