'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'

interface ItemMenu {
  href: string
  label: string
  icone: string
}

interface GrupoMenu {
  label: string
  icone: string
  itens: ItemMenu[]
}

const MENU: (ItemMenu | GrupoMenu)[] = [
  { href: '/dashboard', label: 'Dashboard', icone: '📊' },
  {
    label: 'Entradas e Saídas',
    icone: '💵',
    itens: [
      { href: '/recebimentos', label: 'Recebimentos', icone: '💰' },
      { href: '/gastos-fixos', label: 'Gastos Fixos', icone: '🏠' },
      { href: '/cartao', label: 'Cartão de Crédito', icone: '💳' },
      { href: '/gastos-gerais', label: 'Gastos Gerais', icone: '🛒' },
    ],
  },
  {
    label: 'Configurações',
    icone: '⚙️',
    itens: [
      { href: '/tipos-gasto', label: 'Tipos de Gasto', icone: '🏷️' },
      { href: '/tipos-entrada', label: 'Tipos de Entrada', icone: '🏷️' },
    ],
  },
]

function ehGrupo(item: ItemMenu | GrupoMenu): item is GrupoMenu {
  return 'itens' in item
}

interface SidebarProps {
  aberta: boolean
  onFechar: () => void
}

export function Sidebar({ aberta, onFechar }: SidebarProps) {
  const pathname = usePathname()

  const [gruposAbertos, setGruposAbertos] = useState<Record<string, boolean>>(() => {
    const iniciais: Record<string, boolean> = {}
    MENU.forEach((item) => {
      if (ehGrupo(item)) {
        iniciais[item.label] = item.itens.some((sub) => pathname.startsWith(sub.href))
      }
    })
    return iniciais
  })

  function alternarGrupo(label: string) {
    setGruposAbertos((atual) => ({ ...atual, [label]: !atual[label] }))
  }

  return (
    <aside
      className={`fixed inset-y-0 left-0 z-40 flex w-64 shrink-0 -translate-x-full flex-col border-r border-border bg-surface p-4 transition-transform duration-200 lg:static lg:translate-x-0 ${
        aberta ? 'translate-x-0' : ''
      }`}
    >
      <div className="mb-6 flex items-center justify-between px-2">
        <h1 className="text-lg font-semibold text-foreground">Controle Financeiro</h1>
        <button
          onClick={onFechar}
          aria-label="Fechar menu"
          className="text-muted hover:text-foreground lg:hidden"
        >
          ✕
        </button>
      </div>
      <nav className="flex flex-col gap-1">
        {MENU.map((item) => {
          if (!ehGrupo(item)) {
            const ativo = pathname.startsWith(item.href)
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onFechar}
                className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors ${
                  ativo
                    ? 'bg-blue-500/10 text-blue-400'
                    : 'text-muted hover:bg-surface-muted hover:text-foreground'
                }`}
              >
                <span>{item.icone}</span>
                {item.label}
              </Link>
            )
          }

          const aberto = gruposAbertos[item.label]
          const algumAtivo = item.itens.some((sub) => pathname.startsWith(sub.href))

          return (
            <div key={item.label} className="flex flex-col">
              <button
                onClick={() => alternarGrupo(item.label)}
                className={`flex items-center justify-between rounded-lg px-3 py-2 text-sm transition-colors ${
                  algumAtivo ? 'text-foreground' : 'text-muted hover:bg-surface-muted hover:text-foreground'
                }`}
              >
                <span className="flex items-center gap-3">
                  <span>{item.icone}</span>
                  {item.label}
                </span>
                <span className={`text-xs transition-transform ${aberto ? 'rotate-90' : ''}`}>›</span>
              </button>

              {aberto && (
                <div className="ml-4 mt-1 flex flex-col gap-1 border-l border-border pl-3">
                  {item.itens.map((sub) => {
                    const ativo = pathname.startsWith(sub.href)
                    return (
                      <Link
                        key={sub.href}
                        href={sub.href}
                        onClick={onFechar}
                        className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors ${
                          ativo
                            ? 'bg-blue-500/10 text-blue-400'
                            : 'text-muted hover:bg-surface-muted hover:text-foreground'
                        }`}
                      >
                        <span>{sub.icone}</span>
                        {sub.label}
                      </Link>
                    )
                  })}
                </div>
              )}
            </div>
          )
        })}
      </nav>
    </aside>
  )
}
