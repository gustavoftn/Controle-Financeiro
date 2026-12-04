import { useFinance } from '../contexts/FinanceContext'
import { deslocarMes, mesAtual, nomeDoMes } from '../lib/format'
import Icon from './Icon'

export default function MonthPicker() {
  const { mes, definirMes } = useFinance()
  return (
    <div className="mes-picker">
      <button className="btn-icone" onClick={() => definirMes(deslocarMes(mes, -1))} aria-label="Mês anterior">
        <Icon nome="esquerda" />
      </button>
      <span className="mes-nome">{nomeDoMes(mes)}</span>
      <button className="btn-icone" onClick={() => definirMes(deslocarMes(mes, 1))} aria-label="Próximo mês">
        <Icon nome="direita" />
      </button>
      {mes !== mesAtual() && (
        <button className="btn btn-sec btn-peq" onClick={() => definirMes(mesAtual())}>Hoje</button>
      )}
    </div>
  )
}
