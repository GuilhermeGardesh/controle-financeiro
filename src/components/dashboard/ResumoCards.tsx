import { formatCurrency } from '@/lib/utils'

interface ResumoCardsProps {
  recebimentos: number
  gastosFixos: number
  cartao: number
  gastosGerais: number
}

export function ResumoCards({ recebimentos, gastosFixos, cartao, gastosGerais }: ResumoCardsProps) {
  const saldo = recebimentos - (gastosFixos + cartao + gastosGerais)

  const cards = [
    { label: 'Recebimentos', valor: recebimentos, cor: 'text-green-400' },
    { label: 'Gastos Fixos', valor: gastosFixos, cor: 'text-purple-400' },
    { label: 'Cartão de Crédito', valor: cartao, cor: 'text-amber-400' },
    { label: 'Gastos Gerais', valor: gastosGerais, cor: 'text-blue-400' },
  ]

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
      {cards.map((card) => (
        <div key={card.label} className="rounded-xl border border-slate-800 bg-slate-800/50 p-4">
          <p className="text-sm text-slate-400">{card.label}</p>
          <p className={`mt-1 text-xl font-semibold ${card.cor}`}>{formatCurrency(card.valor)}</p>
        </div>
      ))}
      <div className="rounded-xl border border-slate-800 bg-slate-800/50 p-4">
        <p className="text-sm text-slate-400">Saldo do Mês</p>
        <p className={`mt-1 text-xl font-semibold ${saldo >= 0 ? 'text-green-400' : 'text-red-400'}`}>
          {formatCurrency(saldo)}
        </p>
      </div>
    </div>
  )
}
