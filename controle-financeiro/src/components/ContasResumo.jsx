import { Link } from 'react-router-dom'
import { useFinance } from '../contexts/FinanceContext'
import { formatarMoeda } from '../lib/format'

export default function ContasResumo() {
  const { contasAtivas, saldos, contaFiltro, definirContaFiltro } = useFinance()
  return (
    <section className="card">
      <div className="card-topo">
        <h2>Minhas contas</h2>
        <Link to="/contas" className="link">Gerenciar</Link>
      </div>
      <ul className="lista-contas">
        {contasAtivas.map((c) => {
          const saldo = saldos[c.id] ?? c.saldo_inicial
          return (
            <li key={c.id}>
              <button className={contaFiltro === c.id ? 'ativa' : ''}
                onClick={() => definirContaFiltro(contaFiltro === c.id ? 'todas' : c.id)}
                title={contaFiltro === c.id ? 'Mostrar todas as contas' : 'Filtrar por esta conta'}>
                <span className="cat-nome"><i style={{ background: c.cor }} />{c.nome}</span>
                <span className={`num ${saldo < 0 ? 'negativo' : ''}`}>{formatarMoeda(saldo)}</span>
              </button>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
