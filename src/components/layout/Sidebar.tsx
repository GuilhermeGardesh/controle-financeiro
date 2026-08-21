'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const ITENS_MENU = [
  { href: '/dashboard', label: 'Dashboard', icone: '📊' },
  { href: '/recebimentos', label: 'Recebimentos', icone: '💰' },
  { href: '/gastos-fixos', label: 'Gastos Fixos', icone: '🏠' },
  { href: '/cartao', label: 'Cartão de Crédito', icone: '💳' },
  { href: '/gastos-gerais', label: 'Gastos Gerais', icone: '🛒' },
  { href: '/tipos-gasto', label: 'Tipos de Gasto', icone: '⚙️' },
]

export function Sidebar() {
  const pathname = usePathname()

  return (
    <aside className="flex w-64 shrink-0 flex-col border-r border-slate-800 bg-slate-900 p-4">
      <div className="mb-6 px-2">
        <h1 className="text-lg font-semibold text-slate-100">Controle Financeiro</h1>
      </div>
      <nav className="flex flex-col gap-1">
        {ITENS_MENU.map((item) => {
          const ativo = pathname.startsWith(item.href)
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors ${
                ativo
                  ? 'bg-blue-500/10 text-blue-400'
                  : 'text-slate-400 hover:bg-slate-800 hover:text-slate-100'
              }`}
            >
              <span>{item.icone}</span>
              {item.label}
            </Link>
          )
        })}
      </nav>
    </aside>
  )
}
