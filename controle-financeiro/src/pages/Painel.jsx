import { Link } from 'react-router-dom'
import { useFinance } from '../contexts/FinanceContext'
import PageHeader from '../components/PageHeader'
import SummaryCards from '../components/SummaryCards'
import MonthlyChart from '../components/MonthlyChart'
import CategoryBreakdown from '../components/CategoryBreakdown'
import TransactionList from '../components/TransactionList'
import ContasResumo from '../components/ContasResumo'

export default function Painel() {
  const { transacoesDoMes, resumo } = useFinance()
  return (
    <>
      <PageHeader titulo="Painel" subtitulo={`${resumo.quantidade} lançamento(s) no mês`} />
      <SummaryCards />
      <div className="grade-2">
        <MonthlyChart />
        <CategoryBreakdown tipo="saida" />
      </div>
      <div className="grade-2">
        <section className="card">
          <div className="card-topo">
            <h2>Últimos lançamentos</h2>
            <Link to="/lancamentos" className="link">Ver todos</Link>
          </div>
          <TransactionList transacoes={transacoesDoMes.slice(0, 6)} compacto />
        </section>
        <ContasResumo />
      </div>
    </>
  )
}
