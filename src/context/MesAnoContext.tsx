'use client'

import { createContext, useContext, useState, ReactNode } from 'react'

interface MesAnoContextValue {
  mes: number
  ano: number
  setMesAno: (mes: number, ano: number) => void
}

const MesAnoContext = createContext<MesAnoContextValue | undefined>(undefined)

export function MesAnoProvider({ children }: { children: ReactNode }) {
  const hoje = new Date()
  const [mes, setMes] = useState(hoje.getMonth() + 1)
  const [ano, setAno] = useState(hoje.getFullYear())

  function setMesAno(novoMes: number, novoAno: number) {
    setMes(novoMes)
    setAno(novoAno)
  }

  return (
    <MesAnoContext.Provider value={{ mes, ano, setMesAno }}>
      {children}
    </MesAnoContext.Provider>
  )
}

export function useMesAno() {
  const context = useContext(MesAnoContext)
  if (!context) {
    throw new Error('useMesAno deve ser usado dentro de um MesAnoProvider')
  }
  return context
}
