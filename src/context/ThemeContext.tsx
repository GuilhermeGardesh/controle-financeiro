'use client'

import { createContext, useContext, useEffect, useState, ReactNode } from 'react'

type Tema = 'dark' | 'light'

interface ThemeContextValue {
  tema: Tema
  alternarTema: () => void
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined)

const CHAVE_ARMAZENAMENTO = 'controle-financeiro:tema'

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [tema, setTema] = useState<Tema>('dark')

  useEffect(() => {
    const salvo = localStorage.getItem(CHAVE_ARMAZENAMENTO) as Tema | null
    if (salvo === 'light' || salvo === 'dark') {
      setTema(salvo)
    }
  }, [])

  useEffect(() => {
    document.documentElement.classList.toggle('light', tema === 'light')
    localStorage.setItem(CHAVE_ARMAZENAMENTO, tema)
  }, [tema])

  function alternarTema() {
    setTema((atual) => (atual === 'dark' ? 'light' : 'dark'))
  }

  return <ThemeContext.Provider value={{ tema, alternarTema }}>{children}</ThemeContext.Provider>
}

export function useTheme() {
  const context = useContext(ThemeContext)
  if (!context) {
    throw new Error('useTheme deve ser usado dentro de um ThemeProvider')
  }
  return context
}
