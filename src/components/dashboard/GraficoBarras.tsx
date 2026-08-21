'use client'

import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend, CartesianGrid } from 'recharts'
import { formatCurrency } from '@/lib/utils'
import { HistoricoMes } from '@/hooks/useHistoricoMensal'

interface GraficoBarrasProps {
  dados: HistoricoMes[]
}

export function GraficoBarras({ dados }: GraficoBarrasProps) {
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-800/50 p-4">
      <h3 className="mb-4 text-sm font-medium text-slate-300">Receitas vs Despesas (últimos meses)</h3>
      <ResponsiveContainer width="100%" height={280}>
        <BarChart data={dados}>
          <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
          <XAxis dataKey="label" stroke="#94a3b8" fontSize={12} />
          <YAxis stroke="#94a3b8" fontSize={12} tickFormatter={(v) => formatCurrency(v)} width={90} />
          <Tooltip
            formatter={(value) => formatCurrency(Number(value))}
            contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: 8 }}
            labelStyle={{ color: '#f1f5f9' }}
          />
          <Legend wrapperStyle={{ fontSize: 12, color: '#94a3b8' }} />
          <Bar dataKey="receitas" name="Receitas" fill="#22c55e" radius={[4, 4, 0, 0]} />
          <Bar dataKey="despesas" name="Despesas" fill="#ef4444" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
