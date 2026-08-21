'use client'

import { useMesAno } from '@/context/MesAnoContext'
import { mesAnterior, nomeMes } from '@/lib/utils'

export function SeletorMesAno() {
  const { mes, ano, setMesAno } = useMesAno()

  function irParaAnterior() {
    const anterior = mesAnterior(mes, ano)
    setMesAno(anterior.mes, anterior.ano)
  }

  function irParaProximo() {
    const proximo = mes === 12 ? { mes: 1, ano: ano + 1 } : { mes: mes + 1, ano }
    setMesAno(proximo.mes, proximo.ano)
  }

  return (
    <div className="flex items-center gap-3 rounded-lg border border-slate-700 bg-slate-800 px-3 py-2">
      <button
        onClick={irParaAnterior}
        className="text-slate-400 hover:text-slate-100"
        aria-label="Mês anterior"
      >
        ‹
      </button>
      <span className="min-w-[140px] text-center text-sm font-medium text-slate-100">
        {nomeMes(mes)} {ano}
      </span>
      <button
        onClick={irParaProximo}
        className="text-slate-400 hover:text-slate-100"
        aria-label="Próximo mês"
      >
        ›
      </button>
    </div>
  )
}
