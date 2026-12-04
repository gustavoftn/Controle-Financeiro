import { useMemo, useState } from 'react'
import { useFinance } from '../contexts/FinanceContext'
import { formatarMoeda } from '../lib/format'
import PageHeader from '../components/PageHeader'
import TransactionList from '../components/TransactionList'
import Icon from '../components/Icon'

export default function Lancamentos() {
  const { transacoesDoMes, categorias } = useFinance()
  const [tipo, setTipo] = useState('todos')
  const [categoria, setCategoria] = useState('')
  const [busca, setBusca] = useState('')

  const filtradas = useMemo(() => {
    const termo = busca.trim().toLowerCase()
    return transacoesDoMes.filter((t) =>
      (tipo === 'todos' || t.tipo === tipo) &&
      (!categoria || (categoria === 'sem' ? !t.categoria_id : t.categoria_id === categoria)) &&
      (!termo || t.descricao.toLowerCase().includes(termo) || t.observacao?.toLowerCase().includes(termo)),
    )
  }, [transacoesDoMes, tipo, categoria, busca])

  const total = filtradas.reduce((s, t) => s + (t.tipo === 'entrada' ? t.valor : -t.valor), 0)

  return (
    <>
      <PageHeader titulo="Lançamentos" subtitulo="Entradas e saídas do mês selecionado" />
      <section className="card">
        <div className="filtros">
          <div className="segmentado pequeno">
            {[['todos', 'Todos'], ['entrada', 'Entradas'], ['saida', 'Saídas']].map(([v, r]) => (
              <button key={v} className={tipo === v ? `ativo ${v}` : ''} onClick={() => { setTipo(v); setCategoria('') }}>{r}</button>
            ))}
          </div>
          <select value={categoria} onChange={(e) => setCategoria(e.target.value)} aria-label="Categoria">
            <option value="">Todas as categorias</option>
            <option value="sem">Sem categoria</option>
            {categorias.filter((c) => tipo === 'todos' || c.tipo === tipo).map((c) => (
              <option key={c.id} value={c.id}>{c.nome}</option>
            ))}
          </select>
          <div className="busca">
            <Icon nome="busca" tamanho={16} />
            <input placeholder="Buscar descrição…" value={busca} onChange={(e) => setBusca(e.target.value)} />
          </div>
          <div className="filtros-total">
            {filtradas.length} item(ns) · <strong className="num">{formatarMoeda(total)}</strong>
          </div>
        </div>
        <TransactionList transacoes={filtradas} />
      </section>
    </>
  )
}
