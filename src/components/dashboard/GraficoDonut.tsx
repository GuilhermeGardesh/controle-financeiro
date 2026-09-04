'use client'

import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import { formatCurrency } from '@/lib/utils'
import { GastoPorTipoLinha } from './GastosPorTipo'

interface GraficoDonutProps {
  dados: GastoPorTipoLinha[]
  notaCartao?: string
}

export function GraficoDonut({ dados, notaCartao }: GraficoDonutProps) {
  const dadosComValor = dados.filter((d) => d.valorTotal > 0)

  if (dadosComValor.length === 0) {
    return (
      <div className="flex h-72 items-center justify-center rounded-xl border border-border bg-surface-muted text-muted">
        Sem dados para exibir
      </div>
    )
  }

  return (
    <div className="rounded-xl border border-border bg-surface-muted p-4">
      <h3 className="mb-1 text-sm font-medium text-foreground">Distribuição por Tipo</h3>
      {notaCartao && <p className="mb-4 text-xs text-muted">({notaCartao})</p>}
      <ResponsiveContainer width="100%" height={280}>
        <PieChart>
          <Pie
            data={dadosComValor}
            dataKey="valorTotal"
            nameKey="nome"
            innerRadius={60}
            outerRadius={100}
            paddingAngle={2}
          >
            {dadosComValor.map((d) => (
              <Cell key={d.tipoId} fill={d.cor} />
            ))}
          </Pie>
          <Tooltip
            formatter={(value) => formatCurrency(Number(value))}
            contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: 8 }}
            labelStyle={{ color: '#f1f5f9' }}
          />
          <Legend wrapperStyle={{ fontSize: 12, color: '#94a3b8' }} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  )
}
