'use client'

import { usePathname } from 'next/navigation'
import { SeletorMesAno } from '@/components/shared/SeletorMesAno'
import { useTheme } from '@/context/ThemeContext'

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
  const { tema, alternarTema } = useTheme()
  const titulo = Object.entries(TITULOS).find(([rota]) => pathname.startsWith(rota))?.[1] ?? ''

  return (
    <header className="flex items-center justify-between gap-3 border-b border-border bg-surface px-4 py-4 sm:px-6">
      <div className="flex items-center gap-3">
        <button
          onClick={onAbrirMenu}
          aria-label="Abrir menu"
          className="text-muted hover:text-foreground lg:hidden"
        >
          ☰
        </button>
        <h2 className="text-lg font-semibold text-foreground sm:text-xl">{titulo}</h2>
      </div>
      <div className="flex items-center gap-3">
        <button
          onClick={alternarTema}
          aria-label="Alternar tema"
          title={tema === 'dark' ? 'Mudar para tema claro' : 'Mudar para tema escuro'}
          className="rounded-lg border border-border px-3 py-2 text-sm text-muted hover:text-foreground"
        >
          {tema === 'dark' ? '☀️' : '🌙'}
        </button>
        <SeletorMesAno />
      </div>
    </header>
  )
}
