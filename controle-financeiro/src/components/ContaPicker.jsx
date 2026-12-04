import { useFinance } from '../contexts/FinanceContext'

export default function ContaPicker() {
  const { contas, contaFiltro, definirContaFiltro } = useFinance()
  if (contas.length < 2) return null
  return (
    <select className="conta-picker" value={contaFiltro} onChange={(e) => definirContaFiltro(e.target.value)}
      aria-label="Filtrar por conta">
      <option value="todas">Todas as contas</option>
      {contas.map((c) => (
        <option key={c.id} value={c.id}>{c.nome}{c.arquivada ? ' (arquivada)' : ''}</option>
      ))}
    </select>
  )
}
