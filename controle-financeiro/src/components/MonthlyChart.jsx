import { useState } from 'react'
import { useFinance } from '../contexts/FinanceContext'
import { formatarMoeda, nomeDoMes } from '../lib/format'

const SERIES = [
  { chave: 'entradas', rotulo: 'Entradas', cor: 'var(--cor-entrada)' },
  { chave: 'saidas', rotulo: 'Saídas', cor: 'var(--cor-saida)' },
]

const abreviarMes = (m) =>
  new Date(Number(m.slice(0, 4)), Number(m.slice(5)) - 1, 1).toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '')

export default function MonthlyChart() {
  const { historico } = useFinance()
  const [ativo, setAtivo] = useState(null)
  const maximo = Math.max(1, ...historico.flatMap((h) => [h.entradas, h.saidas]))

  return (
    <section className="card">
      <div className="card-topo">
        <h2>Evolução — últimos 6 meses</h2>
        <div className="legenda">
          {SERIES.map((s) => (
            <span key={s.chave}><i style={{ background: s.cor }} /> {s.rotulo}</span>
          ))}
        </div>
      </div>

      <div className="grafico-barras" role="img"
        aria-label="Entradas e saídas por mês. Valores detalhados disponíveis na tabela abaixo.">
        {historico.map((h) => (
          <div key={h.mes} className={`grupo ${ativo === h.mes ? 'ativo' : ''}`}
            onMouseEnter={() => setAtivo(h.mes)} onMouseLeave={() => setAtivo(null)}
            onFocus={() => setAtivo(h.mes)} onBlur={() => setAtivo(null)} tabIndex={0}>
            <div className="barras">
              {SERIES.map((s) => (
                <div key={s.chave} className="barra"
                  style={{ height: `${(h[s.chave] / maximo) * 100}%`, background: s.cor }} />
              ))}
            </div>
            <span className="eixo-x">{abreviarMes(h.mes)}</span>
            {ativo === h.mes && (
              <div className="tooltip">
                <strong>{nomeDoMes(h.mes)}</strong>
                {SERIES.map((s) => (
                  <div key={s.chave}><i style={{ background: s.cor }} /> {s.rotulo} <span className="num">{formatarMoeda(h[s.chave])}</span></div>
                ))}
                <div className="tooltip-saldo">Saldo <span className="num">{formatarMoeda(h.entradas - h.saidas)}</span></div>
              </div>
            )}
          </div>
        ))}
      </div>

      <details className="tabela-dados">
        <summary>Ver como tabela</summary>
        <table>
          <thead><tr><th>Mês</th><th>Entradas</th><th>Saídas</th><th>Saldo</th></tr></thead>
          <tbody>
            {historico.map((h) => (
              <tr key={h.mes}>
                <td>{nomeDoMes(h.mes)}</td>
                <td className="num">{formatarMoeda(h.entradas)}</td>
                <td className="num">{formatarMoeda(h.saidas)}</td>
                <td className="num">{formatarMoeda(h.entradas - h.saidas)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </section>
  )
}
