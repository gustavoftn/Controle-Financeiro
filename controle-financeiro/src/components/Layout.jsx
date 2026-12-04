import { useState } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { useFinance } from '../contexts/FinanceContext'
import Icon from './Icon'
import TransactionForm from './TransactionForm'
import LancamentoPorVoz from './LancamentoPorVoz'
import { vozSuportada } from '../lib/reconhecimentoVoz'

export default function Layout() {
  const { user, sair } = useAuth()
  const { erro, recarregar } = useFinance()
  const [novoAberto, setNovoAberto] = useState(false)
  const [vozAberta, setVozAberta] = useState(false)
  const nome = user.user_metadata?.nome || user.email

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="marca">
          <span className="marca-logo">R$</span>
          <span>Controladoria</span>
        </div>
        <nav>
          <NavLink to="/" end><Icon nome="painel" /> Painel</NavLink>
          <NavLink to="/lancamentos"><Icon nome="lista" /> Lançamentos</NavLink>
          <NavLink to="/contas"><Icon nome="banco" /> Contas</NavLink>
          <NavLink to="/categorias"><Icon nome="tag" /> Categorias</NavLink>
        </nav>
        <div className="usuario">
          <div className="avatar">{nome.charAt(0).toUpperCase()}</div>
          <div className="usuario-info">
            <strong title={nome}>{nome}</strong>
            <button className="link" onClick={sair}><Icon nome="sair" tamanho={14} /> Sair</button>
          </div>
        </div>
      </aside>

      <main className="conteudo">
        {erro && (
          <div className="alerta erro">
            Não foi possível carregar seus dados: {erro}
            <button className="btn btn-sec" onClick={recarregar}>Tentar novamente</button>
          </div>
        )}
        <Outlet context={{ abrirNovo: () => setNovoAberto(true), abrirVoz: () => setVozAberta(true), vozSuportada }} />
      </main>

      {vozSuportada && (
        <button className="fab fab-voz" onClick={() => setVozAberta(true)} aria-label="Lançar por voz">
          <Icon nome="microfone" tamanho={22} />
        </button>
      )}
      <button className="fab" onClick={() => setNovoAberto(true)} aria-label="Novo lançamento">
        <Icon nome="mais" tamanho={24} />
      </button>

      {novoAberto && <TransactionForm onFechar={() => setNovoAberto(false)} />}
      {vozAberta && <LancamentoPorVoz onFechar={() => setVozAberta(false)} />}
    </div>
  )
}
