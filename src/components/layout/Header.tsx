'use client'

import { usePathname, useRouter } from 'next/navigation'
import { SeletorMesAno } from '@/components/shared/SeletorMesAno'
import { useTheme } from '@/context/ThemeContext'
import { supabase } from '@/lib/supabase'

const TITULOS: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/recebimentos': 'Recebimentos',
  '/gastos-fixos': 'Gastos Fixos',
  '/cartao': 'Cartão de Crédito',
  '/gastos-gerais': 'Gastos Gerais',
  '/tipos-gasto': 'Tipos de Gasto',
  '/tipos-entrada': 'Tipos de Entrada',
}

interface HeaderProps {
  onAbrirMenu: () => void
}

export function Header({ onAbrirMenu }: HeaderProps) {
  const pathname = usePathname()
  const router = useRouter()
  const { tema, alternarTema } = useTheme()
  const titulo = Object.entries(TITULOS).find(([rota]) => pathname.startsWith(rota))?.[1] ?? ''

  async function handleSair() {
    await supabase.auth.signOut()
    router.push('/login')
  }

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
          role="switch"
          aria-checked={tema === 'light'}
          aria-label="Alternar tema"
          title={tema === 'dark' ? 'Mudar para tema claro' : 'Mudar para tema escuro'}
          className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
            tema === 'light' ? 'bg-blue-500' : 'bg-gray-500'
          }`}
        >
          <span className="absolute left-1 top-1/2 -translate-y-1/2 text-[10px] leading-none">☀️</span>
          <span className="absolute right-1 top-1/2 -translate-y-1/2 text-[10px] leading-none">🌙</span>
          <span
            className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
              tema === 'light' ? 'translate-x-5' : 'translate-x-0'
            }`}
          />
        </button>
        <SeletorMesAno />
        <button
          onClick={handleSair}
          className="rounded-lg border border-border px-3 py-2 text-sm text-foreground hover:bg-surface-muted"
        >
          Sair
        </button>
      </div>
    </header>
  )
}
