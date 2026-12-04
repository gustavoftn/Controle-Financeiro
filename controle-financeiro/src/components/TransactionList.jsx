import { useState } from 'react'
import { useFinance } from '../contexts/FinanceContext'
import { formatarData, formatarMoeda } from '../lib/format'
import Icon from './Icon'
import TransactionForm from './TransactionForm'

export default function TransactionList({ transacoes, compacto = false }) {
  const { categoriaPorId, contaPorId, contaFiltro, contas, removerTransacao, carregando } = useFinance()
  const mostrarConta = contaFiltro === 'todas' && contas.length > 1
  const [editando, setEditando] = useState(null)

  async function remover(t) {
    if (!confirm(`Excluir "${t.descricao}"?`)) return
    try {
      await removerTransacao(t.id)
    } catch (err) {
      alert(`Não foi possível excluir: ${err.message}`)
    }
  }

  if (carregando) return <p className="vazio">Carregando…</p>
  if (transacoes.length === 0) return <p className="vazio">Nenhum lançamento encontrado.</p>

  return (
    <>
      <div className="tabela-wrap">
        <table className="tabela">
          <thead>
            <tr>
              <th>Data</th>
              <th>Descrição</th>
              <th>Categoria</th>
              {mostrarConta && <th>Conta</th>}
              <th className="dir">Valor</th>
              {!compacto && <th className="dir">Ações</th>}
            </tr>
          </thead>
          <tbody>
            {transacoes.map((t) => {
              const cat = categoriaPorId[t.categoria_id]
              return (
                <tr key={t.id}>
                  <td className="num muted">{formatarData(t.data)}</td>
                  <td>
                    <div className="desc">{t.descricao}</div>
                    {!compacto && t.observacao && <div className="obs">{t.observacao}</div>}
                  </td>
                  <td>
                    {cat ? <span className="chip"><i style={{ background: cat.cor }} />{cat.nome}</span>
                      : <span className="muted">—</span>}
                  </td>
                  {mostrarConta && <td className="muted conta-col">{contaPorId[t.conta_id]?.nome ?? '—'}</td>}
                  <td className={`dir num valor-${t.tipo}`}>
                    {t.tipo === 'saida' ? '− ' : '+ '}{formatarMoeda(t.valor)}
                  </td>
                  {!compacto && (
                    <td className="dir acoes">
                      <button className="btn-icone" onClick={() => setEditando(t)} aria-label="Editar"><Icon nome="editar" /></button>
                      <button className="btn-icone perigo" onClick={() => remover(t)} aria-label="Excluir"><Icon nome="lixo" /></button>
                    </td>
                  )}
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      {editando && <TransactionForm transacao={editando} onFechar={() => setEditando(null)} />}
    </>
  )
}
