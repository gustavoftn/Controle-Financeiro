import { useState } from 'react'
import { useFinance } from '../contexts/FinanceContext'
import PageHeader from '../components/PageHeader'
import Icon from '../components/Icon'

const CORES = ['#16a34a', '#0d9488', '#2563eb', '#7c3aed', '#db2777', '#dc2626', '#ea580c', '#ca8a04', '#0891b2', '#64748b']

function FormCategoria({ tipo }) {
  const { salvarCategoria } = useFinance()
  const [nome, setNome] = useState('')
  const [cor, setCor] = useState(CORES[0])
  const [erro, setErro] = useState('')

  async function enviar(e) {
    e.preventDefault()
    if (!nome.trim()) return
    try {
      await salvarCategoria({ nome: nome.trim(), tipo, cor })
      setNome('')
      setErro('')
    } catch (err) {
      setErro(err.message)
    }
  }

  return (
    <form className="nova-categoria" onSubmit={enviar}>
      <input type="color" value={cor} onChange={(e) => setCor(e.target.value)} aria-label="Cor" list="cores-sugeridas" />
      <input placeholder="Nova categoria" value={nome} onChange={(e) => setNome(e.target.value)} maxLength={60} />
      <button className="btn btn-sec" aria-label="Adicionar"><Icon nome="mais" /></button>
      {erro && <p className="alerta erro">{erro}</p>}
    </form>
  )
}

function ItemCategoria({ categoria }) {
  const { salvarCategoria, removerCategoria, transacoes } = useFinance()
  const [editando, setEditando] = useState(false)
  const [nome, setNome] = useState(categoria.nome)
  const [cor, setCor] = useState(categoria.cor)

  async function salvar(e) {
    e.preventDefault()
    try {
      await salvarCategoria({ id: categoria.id, nome: nome.trim(), cor })
      setEditando(false)
    } catch (err) {
      alert(err.message)
    }
  }

  async function remover() {
    const usos = transacoes.filter((t) => t.categoria_id === categoria.id).length
    const aviso = usos ? `\n\nLançamentos com esta categoria ficarão como "Sem categoria".` : ''
    if (!confirm(`Excluir a categoria "${categoria.nome}"?${aviso}`)) return
    try {
      await removerCategoria(categoria.id)
    } catch (err) {
      alert(err.message)
    }
  }

  if (editando) {
    return (
      <li>
        <form className="nova-categoria" onSubmit={salvar}>
          <input type="color" value={cor} onChange={(e) => setCor(e.target.value)} aria-label="Cor" list="cores-sugeridas" />
          <input value={nome} onChange={(e) => setNome(e.target.value)} maxLength={60} autoFocus />
          <button className="btn btn-pri btn-peq">Salvar</button>
          <button type="button" className="btn btn-sec btn-peq" onClick={() => setEditando(false)}>Cancelar</button>
        </form>
      </li>
    )
  }

  return (
    <li>
      <span className="chip grande"><i style={{ background: categoria.cor }} />{categoria.nome}</span>
      <span className="acoes">
        <button className="btn-icone" onClick={() => setEditando(true)} aria-label="Editar"><Icon nome="editar" /></button>
        <button className="btn-icone perigo" onClick={remover} aria-label="Excluir"><Icon nome="lixo" /></button>
      </span>
    </li>
  )
}

export default function Categorias() {
  const { categorias } = useFinance()
  return (
    <>
      <PageHeader titulo="Categorias" subtitulo="Organize seus lançamentos" comMes={false} />
      <datalist id="cores-sugeridas">{CORES.map((c) => <option key={c} value={c} />)}</datalist>
      <div className="grade-2 igual">
        {[['entrada', 'Categorias de entrada'], ['saida', 'Categorias de saída']].map(([tipo, titulo]) => (
          <section key={tipo} className="card">
            <div className="card-topo"><h2>{titulo}</h2></div>
            <ul className="lista-categorias">
              {categorias.filter((c) => c.tipo === tipo).map((c) => <ItemCategoria key={c.id} categoria={c} />)}
            </ul>
            <FormCategoria tipo={tipo} />
          </section>
        ))}
      </div>
    </>
  )
}
