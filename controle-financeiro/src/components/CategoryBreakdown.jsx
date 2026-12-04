import { useMemo } from 'react'
import { useFinance } from '../contexts/FinanceContext'
import { formatarMoeda } from '../lib/format'

const SEM_CATEGORIA = { nome: 'Sem categoria', cor: '#94a3b8' }

export default function CategoryBreakdown({ tipo = 'saida' }) {
  const { transacoesDoMes, categoriaPorId } = useFinance()

  const linhas = useMemo(() => {
    const totais = new Map()
    for (const t of transacoesDoMes) {
      if (t.tipo !== tipo) continue
      totais.set(t.categoria_id, (totais.get(t.categoria_id) ?? 0) + t.valor)
    }
    const total = [...totais.values()].reduce((s, v) => s + v, 0)
    return [...totais.entries()]
      .map(([id, valor]) => ({ id, valor, pct: total ? valor / total : 0, ...(categoriaPorId[id] ?? SEM_CATEGORIA) }))
      .sort((a, b) => b.valor - a.valor)
  }, [transacoesDoMes, categoriaPorId, tipo])

  return (
    <section className="card">
      <div className="card-topo">
        <h2>{tipo === 'saida' ? 'Saídas por categoria' : 'Entradas por categoria'}</h2>
      </div>
      {linhas.length === 0 ? (
        <p className="vazio">Nenhuma {tipo === 'saida' ? 'saída' : 'entrada'} neste mês.</p>
      ) : (
        <ul className="categorias-barras">
          {linhas.map((l) => (
            <li key={l.id ?? 'sem'} title={`${l.nome}: ${formatarMoeda(l.valor)} (${Math.round(l.pct * 100)}%)`}>
              <div className="cat-linha">
                <span className="cat-nome"><i style={{ background: l.cor }} />{l.nome}</span>
                <span className="num">{formatarMoeda(l.valor)} <small>{Math.round(l.pct * 100)}%</small></span>
              </div>
              <div className="trilha"><div style={{ width: `${l.pct * 100}%`, background: l.cor }} /></div>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
