'use client'

import { usePathname } from 'next/navigation'
import { SeletorMesAno } from '@/components/shared/SeletorMesAno'

const TITULOS: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/recebimentos': 'Recebimentos',
  '/gastos-fixos': 'Gastos Fixos',
  '/cartao': 'Cartão de Crédito',
  '/gastos-gerais': 'Gastos Gerais',
  '/tipos-gasto': 'Tipos de Gasto',
}

export function Header() {
  const pathname = usePathname()
  const titulo = Object.entries(TITULOS).find(([rota]) => pathname.startsWith(rota))?.[1] ?? ''

  return (
    <header className="flex items-center justify-between border-b border-slate-800 bg-slate-900 px-6 py-4">
      <h2 className="text-xl font-semibold text-slate-100">{titulo}</h2>
      <SeletorMesAno />
    </header>
  )
}
