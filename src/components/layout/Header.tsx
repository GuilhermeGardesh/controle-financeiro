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

interface HeaderProps {
  onAbrirMenu: () => void
}

export function Header({ onAbrirMenu }: HeaderProps) {
  const pathname = usePathname()
  const titulo = Object.entries(TITULOS).find(([rota]) => pathname.startsWith(rota))?.[1] ?? ''

  return (
    <header className="flex items-center justify-between gap-3 border-b border-slate-800 bg-slate-900 px-4 py-4 sm:px-6">
      <div className="flex items-center gap-3">
        <button
          onClick={onAbrirMenu}
          aria-label="Abrir menu"
          className="text-slate-400 hover:text-slate-100 lg:hidden"
        >
          ☰
        </button>
        <h2 className="text-lg font-semibold text-slate-100 sm:text-xl">{titulo}</h2>
      </div>
      <SeletorMesAno />
    </header>
  )
}
