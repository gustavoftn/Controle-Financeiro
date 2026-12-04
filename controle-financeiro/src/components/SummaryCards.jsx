import { useFinance } from '../contexts/FinanceContext'
import { formatarMoeda } from '../lib/format'
import Icon from './Icon'

export default function SummaryCards() {
  const { resumo, saldoTotal, contaFiltro } = useFinance()
  const cards = [
    { chave: 'entradas', rotulo: 'Entradas', valor: resumo.entradas, icone: 'entrada' },
    { chave: 'saidas', rotulo: 'Saídas', valor: resumo.saidas, icone: 'saida' },
    { chave: resumo.saldo >= 0 ? 'positivo' : 'negativo', rotulo: 'Resultado do mês', valor: resumo.saldo, icone: 'saldo' },
    {
      chave: saldoTotal >= 0 ? 'contas' : 'negativo',
      rotulo: contaFiltro === 'todas' ? 'Saldo nas contas' : 'Saldo da conta',
      valor: saldoTotal,
      icone: 'banco',
    },
  ]
  return (
    <section className="cards">
      {cards.map((c) => (
        <div key={c.rotulo} className={`card resumo resumo-${c.chave}`}>
          <div className="resumo-topo">
            <span>{c.rotulo}</span>
            <span className="resumo-icone"><Icon nome={c.icone} /></span>
          </div>
          <strong className="num">{formatarMoeda(c.valor)}</strong>
        </div>
      ))}
    </section>
  )
}
